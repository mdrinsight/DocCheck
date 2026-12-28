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
    'gemini-2.5-pro',
    'gemini-2.0-flash',
    'gemini-2.0-flash-lite',
    'gemini-1.5-flash',
    'gemini-1.5-pro'
  ]);

  const LIVE_MODELS_CACHE_KEY = 'doccheck-live-models-cache';

  const AVAILABLE_MODELS = [
    {
      id: 'auto',
      name: 'Auto (Recommended)',
      subtitle: 'Uses standard Gemini 3.5 / 3 Flash first for accurate OCR, dates & bounding boxes, with automatic Flash-Lite backup',
      badge: 'Default',
      tier: 'flash',
      isFallbackPool: true
    },
    {
      id: 'gemini-3.5-flash',
      name: 'Gemini 3.5 Flash',
      subtitle: 'Verified standard non-Lite Gemini 3.5 Flash — full multimodal OCR, date logic & bbox alignment',
      badge: 'Recommended',
      tier: 'flash',
      available: true,
      status: 200
    },
    {
      id: 'gemini-3-flash-preview',
      name: 'Gemini 3 Flash Preview',
      subtitle: 'Gemini 3 Flash — high-accuracy multimodal vision & rule reasoning (falls back cleanly if rate-limited)',
      badge: 'Flash',
      tier: 'flash'
    },
    {
      id: 'gemini-3.6-flash',
      name: 'Gemini 3.6 Flash',
      subtitle: 'Standard non-Lite Gemini 3.6 Flash multimodal model',
      badge: 'Flash',
      tier: 'flash'
    },
    {
      id: 'gemini-3.7-flash',
      name: 'Gemini 3.7 Flash',
      subtitle: 'Standard non-Lite Gemini 3.7 Flash multimodal model',
      badge: 'Flash',
      tier: 'flash'
    },
    {
      id: 'gemini-3.8-flash',
      name: 'Gemini 3.8 Flash',
      subtitle: 'Standard non-Lite Gemini 3.8 Flash multimodal model',
      badge: 'Flash',
      tier: 'flash'
    },
    {
      id: 'gemini-3.1-pro-preview',
      name: 'Gemini 3.1 Pro Preview',
      subtitle: 'Deep reasoning Pro model (uses Pro tier quota when enabled on key)',
      badge: 'Pro',
      tier: 'pro'
    },
    {
      id: 'gemini-3.5-flash-lite',
      name: 'Gemini 3.5 Flash-Lite',
      subtitle: 'Verified fast Gemini 3.5 Flash-Lite backup model (~1-2s response)',
      badge: 'Fast',
      tier: 'lite',
      available: true,
      status: 200
    },
    {
      id: 'gemini-3.1-flash-lite',
      name: 'Gemini 3.1 Flash-Lite',
      subtitle: 'Verified stable Gemini 3.1 Flash-Lite backup model',
      badge: 'Fast',
      tier: 'lite',
      available: true,
      status: 200
    },
    {
      id: 'gemini-3.1-flash-lite-preview',
      name: 'Gemini 3.1 Flash-Lite Preview',
      subtitle: 'Verified low-latency Gemini 3.1 Flash-Lite Preview backup',
      badge: 'Fast',
      tier: 'lite',
      available: true,
      status: 200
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

  const SPEED_STORAGE_KEY = 'doccheck-ai-speed-factors-v1';

  function loadSpeedFactors() {
    try {
      const raw = localStorage.getItem(SPEED_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch {}
    return {};
  }

  function recordVerifyTiming(modelKey, baselineSec, actualMs) {
    if (!baselineSec || !Number.isFinite(actualMs) || actualMs < 600) return;
    try {
      const actualSec = actualMs / 1000;
      const ratio = Math.max(0.55, Math.min(2.2, actualSec / baselineSec));
      const map = loadSpeedFactors();
      const key = String(modelKey || 'auto');
      const prev = typeof map[key] === 'number' ? map[key] : 1.0;
      map[key] = Number((prev * 0.6 + ratio * 0.4).toFixed(3));
      localStorage.setItem(SPEED_STORAGE_KEY, JSON.stringify(map));
    } catch {}
  }

  function computeRawBaselineSec(opts, modelOverride) {
    const info = (opts && typeof opts === 'object')
      ? opts
      : { fileCount: Number(opts) || 1 };
    const chosen = modelOverride || info.modelOverride || getPreferredModel();
    const totalFiles = Math.max(1, Number(info.fileCount) || 1);
    const visualCount = typeof info.visualCount === 'number' ? Math.min(totalFiles, Math.max(0, info.visualCount)) : totalFiles;
    const textCount = Math.max(0, totalFiles - visualCount);
    const sizeMb = Math.max(0, Number(info.totalBytes || 0) / (1024 * 1024));
    const zipExtra = info.hadZip ? 1.8 : 0;

    if (chosen && chosen !== 'auto' && /flash-lite/i.test(chosen)) {
      return Math.max(3, 2.2 + (visualCount * 1.15) + (textCount * 0.65) + (zipExtra * 0.7) + (sizeMb * 0.35));
    }
    return Math.max(5, 4.2 + (visualCount * 3.1) + (textCount * 1.35) + zipExtra + (sizeMb * 0.55));
  }

  async function verifyProject(projectCode, modelOverride, meta) {
    if (!projectCode) throw new Error('projectCode is required');
    const chosen = modelOverride || getPreferredModel();
    const t0 = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
    const baseSec = computeRawBaselineSec(meta, chosen);

    try {
      const out = await postVerifyProject({
        projectCode,
        model: chosen === 'auto' ? undefined : chosen
      }, 90000);
      const elapsedMs = (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now()) - t0;
      recordVerifyTiming(out && out.modelUsed ? out.modelUsed : chosen, baseSec, elapsedMs);
      if (chosen === 'auto') recordVerifyTiming('auto', baseSec, elapsedMs);
      return out;
    } catch (firstErr) {
      // Automatic 1-time retry: prefer standard non-Lite Flash before Lite backup
      const shouldRetry = !firstErr.status || firstErr.status >= 500 || firstErr.status === 429 || firstErr.status === 408;
      if (!shouldRetry) throw firstErr;
      await new Promise((r) => setTimeout(r, 450));
      const fallbackModel = (chosen === 'gemini-3.5-flash')
        ? 'gemini-3.5-flash-lite'
        : 'gemini-3.5-flash';
      const out = await postVerifyProject({
        projectCode,
        model: fallbackModel
      }, 75000);
      return out;
    }
  }

  function estimateVerifySeconds(fileInfo, modelOverride) {
    const chosen = modelOverride || (fileInfo && typeof fileInfo === 'object' ? fileInfo.modelOverride : undefined) || getPreferredModel();
    const rawSec = computeRawBaselineSec(fileInfo, chosen);
    const factors = loadSpeedFactors();
    const factor = typeof factors[chosen] === 'number'
      ? factors[chosen]
      : (chosen === 'auto' && typeof factors['gemini-3-flash-preview'] === 'number' ? factors['gemini-3-flash-preview'] : 1.0);
    return Math.min(75, Math.max(3, Math.round(rawSec * factor)));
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

  async function listAvailableModels(probe = true) {
    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/verify-project`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_PUBLISHABLE_KEY,
          Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
        },
        body: JSON.stringify({ action: 'list-models', probe: probe !== false })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.models) && data.models.length > 0) {
        const usable = data.models.filter((m) => m && m.id && !RETIRED_MODELS.has(m.id) && m.status !== 404);
        if (usable.length > 0) {
          try { localStorage.setItem(LIVE_MODELS_CACHE_KEY, JSON.stringify(usable)); } catch {}
          return { source: 'live', models: usable };
        }
      }
    } catch {}
    return { source: 'built-in', models: getInitialModelsList().filter((m) => m.id !== 'auto') };
  }

  function getInitialModelsList() {
    try {
      const raw = localStorage.getItem(LIVE_MODELS_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (Array.isArray(cached) && cached.length > 0) {
          const clean = cached.filter((m) => m && m.id && m.id !== 'auto' && !RETIRED_MODELS.has(m.id) && m.status !== 404);
          if (clean.length > 0) return [AVAILABLE_MODELS[0], ...clean];
        }
      }
    } catch {}
    return AVAILABLE_MODELS;
  }

  global.DocCheckAI = {
    AVAILABLE_MODELS,
    getInitialModelsList,
    getPreferredModel,
    setPreferredModel,
    estimateVerifySeconds,
    verifyProject,
    explainRule,
    listAvailableModels
  };
})(window);
