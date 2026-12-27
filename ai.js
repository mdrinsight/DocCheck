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

  const RETIRED_MODELS = new Set(['gemini-2.5-flash', 'gemini-2.5-flash-lite']);

  const AVAILABLE_MODELS = [
    {
      id: 'auto',
      name: 'Auto (Recommended)',
      subtitle: 'Uses gemini-3.5-flash-lite first with automatic fallback across 6 verified Gemini models',
      badge: 'Default',
      isFallbackPool: true
    },
    {
      id: 'gemini-3.5-flash-lite',
      name: 'gemini-3.5-flash-lite',
      subtitle: 'Fastest multimodal OCR, PDFs, Office files & red circle bbox highlights',
      badge: 'Recommended'
    },
    {
      id: 'gemini-flash-lite-latest',
      name: 'gemini-flash-lite-latest',
      subtitle: 'Latest Gemini Flash-Lite multimodal model with high rate stability',
      badge: 'Fast'
    },
    {
      id: 'gemini-3.1-flash-lite-preview',
      name: 'gemini-3.1-flash-lite-preview',
      subtitle: 'Low-latency 3.1 Flash-Lite backup for quick batch checks',
      badge: 'Fast'
    },
    {
      id: 'gemini-3.5-flash',
      name: 'gemini-3.5-flash',
      subtitle: 'Higher reasoning Gemini 3.5 Flash for complex multi-document rules',
      badge: 'Flash'
    },
    {
      id: 'gemini-3-flash-preview',
      name: 'gemini-3-flash-preview',
      subtitle: 'Gemini 3 Flash balanced accuracy & multimodal inspection',
      badge: 'Flash'
    },
    {
      id: 'gemini-2.5-pro',
      name: 'gemini-2.5-pro',
      subtitle: 'Deep verification Pro model for tough scans and intricate rules',
      badge: 'Pro'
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

  async function fetchWithTimeout(url, options, timeoutMs = 48000) {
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

  async function postVerifyProject(payload, timeoutMs = 48000) {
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
      }, 48000);
    } catch (firstErr) {
      // Automatic 1-time retry (uses backup Flash-Lite model if Auto or primary timed out / 5xx)
      const shouldRetry = !firstErr.status || firstErr.status >= 500 || firstErr.status === 429 || firstErr.status === 408;
      if (!shouldRetry) throw firstErr;
      await new Promise((r) => setTimeout(r, 900));
      const fallbackModel = (chosen === 'auto' || chosen === 'gemini-3.5-flash-lite')
        ? 'gemini-flash-lite-latest'
        : 'gemini-3.5-flash-lite';
      return await postVerifyProject({
        projectCode,
        model: fallbackModel
      }, 48000);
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
