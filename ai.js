/**
 * DocCheck AI Verification Trigger (ai.js)
 * Invokes the Supabase Edge Function "verify-project" which unpacks ZIPs,
 * runs Gemini vision/OCR against live AI rules & approved authorities,
 * and saves verification results + red highlight annotations to Supabase.
 */
(function (global) {
  'use strict';

  const SUPABASE_URL = 'https://glwowgongqujfdspcwoe.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_m68YN3bsyLVdgR1HvykmAA_HY6h1pg8';
  const STORAGE_KEY = 'doccheck-ai-model';

  const RETIRED_MODELS = new Set([
    'gemini-2.5-flash',
    'gemini-2.5-flash-lite',
    'gemini-3.5-flash',
    'gemini-3.6-flash',
    'gemini-3.7-flash',
    'gemini-3.8-flash',
    'gemini-2.5-pro',
    'gemini-3.1-pro-preview',
    'gemini-pro-latest',
    'gemini-flash-latest',
    'gemini-flash-lite-latest'
  ]);

  const AVAILABLE_MODELS = [
    {
      id: 'auto',
      name: 'Auto (Recommended)',
      subtitle: 'Uses Gemini 3 Flash first for accurate OCR, dates & bounding boxes, with automatic Flash-Lite backup',
      badge: 'Default',
      isFallbackPool: true
    },
    {
      id: 'gemini-3-flash-preview',
      name: 'gemini-3-flash-preview',
      subtitle: 'Verified Gemini 3 Flash — best multimodal OCR, rule logic, chronology & red circle alignment',
      badge: 'Recommended'
    },
    {
      id: 'gemini-3.5-flash-lite',
      name: 'gemini-3.5-flash-lite',
      subtitle: 'Verified fast Gemini 3.5 Flash-Lite backup model (~1s response)',
      badge: 'Fast'
    },
    {
      id: 'gemini-3.1-flash-lite',
      name: 'gemini-3.1-flash-lite',
      subtitle: 'Verified stable Gemini 3.1 Flash-Lite backup model',
      badge: 'Fast'
    },
    {
      id: 'gemini-3.1-flash-lite-preview',
      name: 'gemini-3.1-flash-lite-preview',
      subtitle: 'Verified low-latency Gemini 3.1 Flash-Lite Preview backup',
      badge: 'Fast'
    }
  ];

  function getPreferredModel() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || 'auto';
      if (RETIRED_MODELS.has(saved)) {
        localStorage.setItem(STORAGE_KEY, 'auto');
        return 'auto';
      }
      return saved;
    } catch {
      return 'auto';
    }
  }

  function setPreferredModel(modelId) {
    try {
      localStorage.setItem(STORAGE_KEY, modelId || 'auto');
    } catch {}
  }

  async function fetchWithTimeout(url, options, timeoutMs = 95000) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      return await fetch(url, { ...options, signal: ctrl ? ctrl.signal : undefined });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('AI request timed out — retrying with fallback');
      }
      throw err;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function postVerifyProject(payload, timeoutMs = 95000) {
    const res = await fetchWithTimeout(`${SUPABASE_URL}/functions/v1/verify-project`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
      },
      body: JSON.stringify(payload)
    }, timeoutMs);

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `AI verification failed (${res.status})`);
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function verifyProject(projectCode, modelOverride) {
    if (!projectCode) throw new Error('projectCode is required');
    const chosen = modelOverride || getPreferredModel();

    try {
      return await postVerifyProject({
        projectCode,
        model: chosen === 'auto' ? undefined : chosen
      }, 95000);
    } catch (firstErr) {
      // Automatic 1-time retry using verified backup model
      const shouldRetry = !firstErr.status || firstErr.status >= 500 || firstErr.status === 429 || firstErr.status === 408;
      if (!shouldRetry) throw firstErr;
      await new Promise((r) => setTimeout(r, 900));
      const fallbackModel = (chosen === 'auto' || chosen === 'gemini-3-flash-preview')
        ? 'gemini-3.5-flash-lite'
        : 'gemini-3-flash-preview';
      return await postVerifyProject({
        projectCode,
        model: fallbackModel
      }, 95000);
    }
  }

  async function explainRule({ title, instruction, severity, modelOverride } = {}) {
    if (!instruction || !String(instruction).trim()) {
      throw new Error('Write an AI Verification Instruction first.');
    }
    const chosen = modelOverride || getPreferredModel();

    try {
      return await postVerifyProject({
        action: 'explain-rule',
        title: title ? String(title).trim() : '',
        instruction: String(instruction).trim(),
        severity: severity || 'failed',
        model: chosen === 'auto' ? undefined : chosen
      }, 30000);
    } catch (err) {
      const errMsg = err && err.message ? err.message : 'AI rule check failed';
      if (/projectCode is required/i.test(errMsg)) {
        throw new Error('Update Supabase Edge Function "verify-project" to add action: "explain-rule".');
      }
      throw new Error(errMsg);
    }
  }

  async function listAvailableModels() {
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/verify-project`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
        },
        body: JSON.stringify({ action: 'list-models' })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.models) && data.models.length > 0) {
        return { source: 'live', models: data.models };
      }
    } catch {}
    return { source: 'built-in', models: AVAILABLE_MODELS };
  }

  global.DocCheckAI = {
    AVAILABLE_MODELS,
    getPreferredModel,
    setPreferredModel,
    verifyProject,
    explainRule,
    listAvailableModels
  };
})(window);
