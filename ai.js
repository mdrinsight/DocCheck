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

  const AVAILABLE_MODELS = [
    {
      id: 'auto',
      name: 'Auto (Recommended)',
      subtitle: 'Uses gemini-3.5-flash-lite first and falls back on rate limit (429)',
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
      id: 'gemini-2.5-flash-lite',
      name: 'gemini-2.5-flash-lite',
      subtitle: 'High-quota lightweight Gemini Flash-Lite fallback model',
      badge: 'High Quota'
    },
    {
      id: 'gemini-2.5-flash',
      name: 'gemini-2.5-flash',
      subtitle: 'Standard Gemini 2.5 Flash (available on eligible billing keys)',
      badge: 'Legacy'
    }
  ];

  function getPreferredModel() {
    try {
      return localStorage.getItem(STORAGE_KEY) || 'auto';
    } catch {
      return 'auto';
    }
  }

  function setPreferredModel(modelId) {
    try {
      localStorage.setItem(STORAGE_KEY, modelId || 'auto');
    } catch {}
  }

  async function verifyProject(projectCode, modelOverride) {
    if (!projectCode) throw new Error('projectCode is required');
    const chosen = modelOverride || getPreferredModel();

    const res = await fetch(`${SUPABASE_URL}/functions/v1/verify-project`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
      },
      body: JSON.stringify({
        projectCode,
        model: chosen === 'auto' ? undefined : chosen
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `AI verification failed (${res.status})`);
    }
    return data;
  }

  async function explainRule({ title, instruction, severity, modelOverride } = {}) {
    if (!instruction || !String(instruction).trim()) {
      throw new Error('Write an AI Verification Instruction first.');
    }
    const chosen = modelOverride || getPreferredModel();

    const res = await fetch(`${SUPABASE_URL}/functions/v1/verify-project`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: SUPABASE_PUBLISHABLE_KEY,
        Authorization: `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
      },
      body: JSON.stringify({
        action: 'explain-rule',
        title: title ? String(title).trim() : '',
        instruction: String(instruction).trim(),
        severity: severity || 'failed',
        model: chosen === 'auto' ? undefined : chosen
      })
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data.error || `AI rule check failed (${res.status})`;
      if (/projectCode is required/i.test(errMsg)) {
        throw new Error('Update Supabase Edge Function "verify-project" to add action: "explain-rule" (deploy snippet shared in chat).');
      }
      throw new Error(errMsg);
    }
    return data;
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
