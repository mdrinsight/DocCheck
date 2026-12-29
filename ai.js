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
  const MODE_STORAGE_KEY = 'doccheck-ai-mode';

  const RETIRED_OR_WEAK_RE = /(embedding|imagen|veo|tts|native-audio|dialog|robotics|computer-use|customtools|live\b|aqa|-image\b|image-preview|nano-banana|bisheng|transcribe|omni|gemma-|001$|-\d{3}$|-latest$|^gemini-2\.|^gemini-1\.|flash-8b|gemini-4-(carbon|neon|hydrogen|argon))/i;

  const LIVE_MODELS_CACHE_KEY = 'doccheck-live-models-cache-v2';

  const AUTO_SMART_ENTRY = {
    id: 'auto',
    name: 'Smart Auto (High First)',
    subtitle: 'Tries High Gemini Flash / Pro models first; only uses Super-Capable 3.x Fast if High models hit daily limit',
    badge: 'Default',
    tier: 'flash',
    group: 'auto',
    isFallbackPool: true
  };

  const AUTO_HIGH_ENTRY = {
    id: 'auto-high',
    name: 'High Models Only (Auto)',
    subtitle: 'Strictly uses High Flash / Pro models across separate quota buckets — never drops to Lite (has limits)',
    badge: 'High · No Lite',
    tier: 'flash',
    group: 'auto',
    isFallbackPool: true
  };

  const AUTO_FAST_ENTRY = {
    id: 'auto-fast',
    name: 'Capable Fast Auto (No Limit)',
    subtitle: 'Uses Super-Capable 3.x Fast models only for regular checks with high/unlimited daily quota',
    badge: 'Capable Fast',
    tier: 'lite',
    group: 'auto',
    isFallbackPool: true
  };

  const AVAILABLE_MODELS = [
    AUTO_SMART_ENTRY,
    AUTO_HIGH_ENTRY,
    AUTO_FAST_ENTRY,
    {
      id: 'gemini-3.5-flash',
      name: 'Gemini 3.5 Flash',
      subtitle: 'High-accuracy non-Lite Gemini 3.5 Flash — strict OCR, date logic & bbox alignment (has limits)',
      badge: 'High',
      tier: 'flash',
      available: true,
      status: 200
    },
    {
      id: 'gemini-3-flash-preview',
      name: 'Gemini 3 Flash Preview',
      subtitle: 'High-accuracy Gemini 3 Flash multimodal model (separate quota bucket)',
      badge: 'High',
      tier: 'flash',
      available: true,
      status: 200
    },
    {
      id: 'gemini-3.8-flash',
      name: 'Gemini 3.8 Flash',
      subtitle: 'High-accuracy Gemini 3.8 Flash model (separate quota bucket)',
      badge: 'High',
      tier: 'flash'
    },
    {
      id: 'gemini-3.7-flash',
      name: 'Gemini 3.7 Flash',
      subtitle: 'High-accuracy Gemini 3.7 Flash multimodal model',
      badge: 'High',
      tier: 'flash'
    },
    {
      id: 'gemini-3.6-flash',
      name: 'Gemini 3.6 Flash',
      subtitle: 'High-accuracy Gemini 3.6 Flash multimodal model',
      badge: 'High',
      tier: 'flash'
    },
    {
      id: 'gemini-3.1-pro-preview',
      name: 'Gemini 3.1 Pro Preview',
      subtitle: 'Deep reasoning Pro model — best for Master Recheck micro-error audits (strict limits)',
      badge: 'Pro',
      tier: 'pro'
    },
    {
      id: 'gemini-helium',
      name: 'Gemini Helium',
      subtitle: 'High-capability multimodal model — additional High quota bucket',
      badge: 'High',
      tier: 'flash'
    },
    {
      id: 'gemini-3.5-flash-lite',
      name: 'Gemini 3.5 Flash-Lite',
      subtitle: 'Super-Capable Fast 3.5 tier (~1-2s, high/no daily limit, medium reasoning enabled)',
      badge: 'Capable Fast',
      tier: 'lite',
      available: true,
      status: 200
    },
    {
      id: 'gemini-3.1-flash-lite',
      name: 'Gemini 3.1 Flash-Lite',
      subtitle: 'Super-Capable Fast 3.1 tier (high/no daily limit, medium reasoning enabled)',
      badge: 'Capable Fast',
      tier: 'lite',
      available: true,
      status: 200
    },
    {
      id: 'gemini-3.1-flash-lite-preview',
      name: 'Gemini 3.1 Flash-Lite Preview',
      subtitle: 'Super-Capable Fast 3.1 Preview (high-quota regular check backup)',
      badge: 'Capable Fast',
      tier: 'lite',
      available: true,
      status: 200
    }
  ];

  function isExcludedModel(id) {
    if (!id) return true;
    const s = String(id).trim();
    if (s === 'auto' || s === 'auto-high' || s === 'auto-fast') return false;
    return RETIRED_OR_WEAK_RE.test(s);
  }

  function getPreferredModel() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || 'auto';
      if (isExcludedModel(saved)) {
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
      const clean = modelId && !isExcludedModel(modelId) ? modelId : 'auto';
      localStorage.setItem(STORAGE_KEY, clean);
    } catch {}
  }

  function getPreferredMode() {
    try {
      const m = localStorage.getItem(MODE_STORAGE_KEY);
      return (m === 'master' || m === 'fast' || m === 'standard') ? m : 'standard';
    } catch {
      return 'standard';
    }
  }

  function setPreferredMode(mode) {
    try {
      const clean = (mode === 'master' || mode === 'fast' || mode === 'standard') ? mode : 'standard';
      localStorage.setItem(MODE_STORAGE_KEY, clean);
    } catch {}
  }

  function escapeOptHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const QUOTA_STORAGE_KEY = 'doccheck-model-quota-v1';

  function getUtcDayKey() {
    return new Date().toISOString().slice(0, 10);
  }

  function getBucketForModel(id) {
    const lower = String(id || '').toLowerCase();
    if (!lower || lower === 'auto' || lower === 'auto-high' || lower === 'auto-fast') return lower;
    if (lower.includes('lite')) return `lite:${lower}`;
    if (lower.includes('pro')) return 'gemini-3.1-pro';
    if (lower === 'gemini-3.5-flash' || lower === 'gemini-3.6-flash') return 'gemini-3.6-flash';
    if (lower === 'gemini-3.7-flash' || lower === 'gemini-3.8-flash') return 'gemini-3.8-flash';
    if (lower === 'gemini-3-flash-preview') return 'gemini-3-flash';
    if (lower.includes('helium')) return 'gemini-helium';
    return lower;
  }

  function getDefaultDailyLimitForModel(id) {
    const lower = String(id || '').toLowerCase();
    if (lower.includes('lite')) return null; // High/Unlimited free-tier quota
    if (lower.includes('pro')) return 0; // Pro models have 0 free-tier input quota on free key
    return 20; // Gemini 3 / Helium free-tier RPD bucket
  }

  function loadQuotaState() {
    const today = getUtcDayKey();
    try {
      const raw = localStorage.getItem(QUOTA_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.date === today) {
          return {
            date: today,
            usedByBucket: parsed.usedByBucket || {},
            exhaustedByBucket: parsed.exhaustedByBucket || {},
            liveByBucket: parsed.liveByBucket || {}
          };
        }
      }
    } catch {}
    return { date: today, usedByBucket: {}, exhaustedByBucket: {}, liveByBucket: {} };
  }

  function saveQuotaState(state) {
    try {
      localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(state));
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent('doccheck-quota-updated'));
      }
    } catch {}
  }

  function recordModelSuccess(modelId) {
    if (!modelId || modelId === 'auto' || modelId === 'auto-high' || modelId === 'auto-fast') return;
    const state = loadQuotaState();
    const bucket = getBucketForModel(modelId);
    state.usedByBucket[bucket] = (Number(state.usedByBucket[bucket]) || 0) + 1;
    delete state.exhaustedByBucket[bucket];
    state.liveByBucket[bucket] = true;
    saveQuotaState(state);
  }

  function recordRateLimitList(list, fallbackModelId) {
    const state = loadQuotaState();
    if (Array.isArray(list) && list.length) {
      list.forEach((entry) => {
        if (!entry || !entry.id) return;
        const info = entry.info || {};
        const bucket = info.quotaBucket || getBucketForModel(entry.id);
        state.exhaustedByBucket[bucket] = {
          limit: typeof info.dailyLimit === 'number' ? info.dailyLimit : getDefaultDailyLimitForModel(entry.id),
          retryAfter: info.retryAfter || ''
        };
        delete state.liveByBucket[bucket];
      });
    } else if (fallbackModelId && fallbackModelId !== 'auto' && fallbackModelId !== 'auto-high' && fallbackModelId !== 'auto-fast') {
      const bucket = getBucketForModel(fallbackModelId);
      state.exhaustedByBucket[bucket] = {
        limit: getDefaultDailyLimitForModel(fallbackModelId),
        retryAfter: ''
      };
      delete state.liveByBucket[bucket];
    }
    saveQuotaState(state);
  }

  function syncQuotaFromProbeModels(models) {
    if (!Array.isArray(models)) return;
    const state = loadQuotaState();
    models.forEach((m) => {
      if (!m || !m.id || m.id === 'auto' || m.id === 'auto-high' || m.id === 'auto-fast') return;
      const bucket = m.quotaBucket || getBucketForModel(m.id);
      if (m.status === 429) {
        state.exhaustedByBucket[bucket] = {
          limit: typeof m.dailyLimit === 'number' ? m.dailyLimit : getDefaultDailyLimitForModel(m.id),
          retryAfter: m.retryAfter || ''
        };
        delete state.liveByBucket[bucket];
      } else if (m.status === 200 || m.available === true) {
        delete state.exhaustedByBucket[bucket];
        state.liveByBucket[bucket] = true;
      }
    });
    saveQuotaState(state);
  }

  function getModelLimitInfo(modelOrId) {
    const m = typeof modelOrId === 'object' && modelOrId ? modelOrId : { id: String(modelOrId || '') };
    const id = m.id || '';
    if (id === 'auto') {
      return { shortTag: 'High First + Capable Backup', pillText: 'Auto (High + Capable)', tone: 'blue', dailyLimit: null, left: null, exhausted: false };
    }
    if (id === 'auto-high') {
      return { shortTag: 'High Only · Strict Limit', pillText: 'High Only (20/day)', tone: 'blue', dailyLimit: 20, left: null, exhausted: false };
    }
    if (id === 'auto-fast') {
      return { shortTag: '✓ Live · Unlimited', pillText: 'Unlimited · Live ✓', tone: 'green', dailyLimit: null, left: null, exhausted: false };
    }

    const state = loadQuotaState();
    const bucket = m.quotaBucket || getBucketForModel(id);
    const used = Number(state.usedByBucket[bucket]) || 0;
    const exh = state.exhaustedByBucket[bucket];
    const isLive = Boolean(m.available === true || state.liveByBucket[bucket]);
    const isLite = /lite/i.test(id);

    if (isLite) {
      if (m.status === 429 || exh) {
        const rt = (exh && exh.retryAfter) || m.retryAfter || '';
        return {
          shortTag: `Limit 429${rt ? ` · ${rt}` : ''}`,
          pillText: `Limit 429${rt ? ` · Retry ${rt}` : ''}`,
          tone: 'warn',
          dailyLimit: exh ? exh.limit : null,
          used,
          left: 0,
          exhausted: true
        };
      }
      return {
        shortTag: used > 0 ? `Unlimited (${used} run today) · Live` : 'Unlimited · Live',
        pillText: used > 0 ? `Unlimited · ${used} used today ✓` : 'Unlimited / High Quota ✓',
        tone: 'green',
        dailyLimit: null,
        used,
        left: null,
        exhausted: false
      };
    }

    const defaultLim = typeof m.dailyLimit === 'number'
      ? m.dailyLimit
      : (exh && typeof exh.limit === 'number' ? exh.limit : getDefaultDailyLimitForModel(id));

    if (m.status === 429 || exh) {
      const lim = (exh && typeof exh.limit === 'number' ? exh.limit : defaultLim);
      const rt = (exh && exh.retryAfter) || m.retryAfter || '';
      const countTxt = lim === 0 ? '0/day Free Tier' : `0/${lim || 20} left`;
      return {
        shortTag: `${countTxt} · Limit 429${rt ? ` (${rt})` : ''}`,
        pillText: `${countTxt} · Limit 429${rt ? ` · Retry ${rt}` : ''}`,
        tone: 'warn',
        dailyLimit: lim,
        used,
        left: 0,
        exhausted: true
      };
    }

    if (defaultLim === 0) {
      return {
        shortTag: '0/day on Free Key',
        pillText: 'Pro Quota (Paid Key)',
        tone: 'warn',
        dailyLimit: 0,
        used,
        left: 0,
        exhausted: true
      };
    }

    const left = Math.max(0, (defaultLim || 20) - used);
    return {
      shortTag: `${left}/${defaultLim || 20} left${isLive ? ' · Live' : ''}`,
      pillText: `${left}/${defaultLim || 20} left${isLive ? ' · Live ✓' : ' (Est.)'}`,
      tone: left > 0 ? 'green' : 'warn',
      dailyLimit: defaultLim || 20,
      used,
      left,
      exhausted: left <= 0
    };
  }

  function buildModelOptionsHtml(modelsList, selectedId) {
    const list = Array.isArray(modelsList) && modelsList.length ? modelsList : getInitialModelsList();
    const pref = selectedId || getPreferredModel();
    const autos = list.filter((m) => m.id === 'auto' || m.id === 'auto-high' || m.id === 'auto-fast');
    const highs = list.filter((m) => m.id !== 'auto' && m.id !== 'auto-high' && m.id !== 'auto-fast' && !/lite/i.test(m.id));
    const fasts = list.filter((m) => m.id !== 'auto' && m.id !== 'auto-high' && m.id !== 'auto-fast' && /lite/i.test(m.id));

    const opt = (m) => {
      const info = getModelLimitInfo(m);
      const badge = m.badge && m.id !== 'auto' && m.id !== 'auto-high' && m.id !== 'auto-fast' ? `${m.badge} · ` : '';
      const suffix = info && info.shortTag ? ` (${badge}${info.shortTag})` : (m.badge ? ` (${m.badge})` : '');
      return `<option value="${escapeOptHtml(m.id)}"${m.id === pref ? ' selected' : ''}>${escapeOptHtml((m.name || m.id) + suffix)}</option>`;
    };

    const parts = [];
    if (autos.length) parts.push(`<optgroup label="Smart Selection">${autos.map(opt).join('')}</optgroup>`);
    if (highs.length) parts.push(`<optgroup label="High Precision Models (Limited)">${highs.map(opt).join('')}</optgroup>`);
    if (fasts.length) parts.push(`<optgroup label="Super-Capable Fast (High Quota)">${fasts.map(opt).join('')}</optgroup>`);
    return parts.join('');
  }

  async function fetchWithTimeout(url, options, timeoutMs = 95000) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      return await fetch(url, { ...options, signal: ctrl ? ctrl.signal : undefined });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        throw new Error('AI request timed out — please retry');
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
      if (res.status === 429) {
        recordRateLimitList(data.rateLimitedModels, payload && payload.model);
      }
      const err = new Error(data.error || `AI verification failed (${res.status})`);
      err.status = res.status;
      err.rateLimitedModels = data.rateLimitedModels;
      throw err;
    }
    if (data && data.modelUsed) {
      recordModelSuccess(data.modelUsed);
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
    const mode = info.mode || getPreferredMode();
    const totalFiles = Math.max(1, Number(info.fileCount) || 1);
    const visualCount = typeof info.visualCount === 'number' ? Math.min(totalFiles, Math.max(0, info.visualCount)) : totalFiles;
    const textCount = Math.max(0, totalFiles - visualCount);
    const sizeMb = Math.max(0, Number(info.totalBytes || 0) / (1024 * 1024));
    const zipExtra = info.hadZip ? 1.8 : 0;

    if (mode === 'fast' || (chosen && /flash-lite/i.test(chosen) && mode !== 'master')) {
      return Math.max(3, 2.4 + (visualCount * 1.25) + (textCount * 0.7) + (zipExtra * 0.7) + (sizeMb * 0.35));
    }
    const masterMult = mode === 'master' ? 1.35 : 1.0;
    return Math.max(5, (4.5 + (visualCount * 3.2) + (textCount * 1.4) + zipExtra + (sizeMb * 0.55)) * masterMult);
  }

  async function verifyProject(projectCode, modelOverride, meta) {
    if (!projectCode) throw new Error('projectCode is required');
    const chosen = modelOverride || getPreferredModel();
    const mode = (meta && typeof meta === 'object' && meta.mode) ? meta.mode : 'standard';
    const t0 = typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now();
    const baseSec = computeRawBaselineSec({ ...(meta && typeof meta === 'object' ? meta : {}), mode }, chosen);

    const payload = {
      projectCode,
      model: chosen || 'auto',
      mode
    };

    try {
      const out = await postVerifyProject(payload, mode === 'master' ? 105000 : 90000);
      const elapsedMs = (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now()) - t0;
      recordVerifyTiming(out && out.modelUsed ? out.modelUsed : chosen, baseSec, elapsedMs);
      if (chosen === 'auto' || chosen === 'auto-high') recordVerifyTiming(chosen, baseSec, elapsedMs);
      return out;
    } catch (firstErr) {
      // Never silently downgrade Master Recheck or High-only mode to Lite; only retry transient server/network errors once
      const shouldRetry = !firstErr.status || firstErr.status >= 500 || firstErr.status === 408;
      if (!shouldRetry) throw firstErr;
      await new Promise((r) => setTimeout(r, 450));
      return await postVerifyProject(payload, 80000);
    }
  }

  function estimateVerifySeconds(fileInfo, modelOverride) {
    const chosen = modelOverride || (fileInfo && typeof fileInfo === 'object' ? fileInfo.modelOverride : undefined) || getPreferredModel();
    const rawSec = computeRawBaselineSec(fileInfo, chosen);
    const factors = loadSpeedFactors();
    const factor = typeof factors[chosen] === 'number'
      ? factors[chosen]
      : (typeof factors['gemini-3-flash-preview'] === 'number' ? factors['gemini-3-flash-preview'] : 1.0);
    return Math.min(90, Math.max(3, Math.round(rawSec * factor)));
  }

  async function explainRule({ title, instruction, severity, modelOverride } = {}) {
    if (!instruction || !String(instruction).trim()) {
      throw new Error('Write an AI Verification Instruction first.');
    }
    const chosen = modelOverride || undefined;

    try {
      return await postVerifyProject({
        action: 'explain-rule',
        title: title ? String(title).trim() : '',
        instruction: String(instruction).trim(),
        severity: severity || 'failed',
        model: chosen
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
        const usable = data.models.filter((m) => m && m.id && !isExcludedModel(m.id) && m.status !== 404);
        if (usable.length > 0) {
          syncQuotaFromProbeModels(usable);
          try { localStorage.setItem(LIVE_MODELS_CACHE_KEY, JSON.stringify(usable)); } catch {}
          return { source: 'live', models: usable };
        }
      }
    } catch {}
    return { source: 'built-in', models: getInitialModelsList().filter((m) => m.id !== 'auto' && m.id !== 'auto-high' && m.id !== 'auto-fast') };
  }

  function getInitialModelsList() {
    try {
      const raw = localStorage.getItem(LIVE_MODELS_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw);
        if (Array.isArray(cached) && cached.length > 0) {
          const clean = cached.filter((m) => m && m.id && m.id !== 'auto' && m.id !== 'auto-high' && m.id !== 'auto-fast' && !isExcludedModel(m.id) && m.status !== 404);
          if (clean.length > 0) return [AUTO_SMART_ENTRY, AUTO_HIGH_ENTRY, AUTO_FAST_ENTRY, ...clean];
        }
      }
    } catch {}
    return AVAILABLE_MODELS;
  }

  global.DocCheckAI = {
    AVAILABLE_MODELS,
    AUTO_SMART_ENTRY,
    AUTO_HIGH_ENTRY,
    AUTO_FAST_ENTRY,
    isExcludedModel,
    getModelLimitInfo,
    getInitialModelsList,
    buildModelOptionsHtml,
    getPreferredModel,
    setPreferredModel,
    getPreferredMode,
    setPreferredMode,
    estimateVerifySeconds,
    verifyProject,
    explainRule,
    listAvailableModels
  };
})(window);
