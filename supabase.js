/**
 * DocCheck Supabase Backend Client (supabase.js)
 * Connects index.html to Supabase Database & Storage (bucket: "documents").
 */
(function (global) {
  'use strict';

  const SUPABASE_URL = 'https://glwowgongqujfdspcwoe.supabase.co';
  const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_m68YN3bsyLVdgR1HvykmAA_HY6h1pg8';
  const STORAGE_BUCKET = 'documents';

  let client = null;

  function getClient() {
    if (client) return client;
    if (global.supabase && typeof global.supabase.createClient === 'function') {
      client = global.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
    }
    return client;
  }

  function isReady() {
    return Boolean(getClient());
  }

  function formatShortDate(iso) {
    if (!iso) return 'Just now';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  function normalizeProjectStatus(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'passed') return 'passed';
    if (s === 'failed') return 'failed';
    return 'needs-review';
  }

  function toDbStatus(uiStatus) {
    if (uiStatus === 'passed') return 'PASSED';
    if (uiStatus === 'failed') return 'FAILED';
    return 'NEEDS REVIEW';
  }

  function nextCode(prefix, codes) {
    const maxNum = (codes || []).reduce((max, c) => {
      const m = String(c || '').match(/\d+/);
      return m ? Math.max(max, parseInt(m[0], 10)) : max;
    }, 0);
    return `${prefix}-${String(maxNum + 1).padStart(2, '0')}`;
  }

  function sanitizeFilename(name) {
    return String(name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_');
  }

  function guessMimeType(fileName, fallbackType) {
    const ext = (String(fileName || '').includes('.') ? String(fileName).split('.').pop() : '').toLowerCase();
    const map = {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      gif: 'image/gif',
      bmp: 'image/bmp',
      svg: 'image/svg+xml',
      tif: 'image/tiff',
      tiff: 'image/tiff',
      heic: 'image/heic',
      heif: 'image/heif',
      txt: 'text/plain; charset=utf-8',
      log: 'text/plain; charset=utf-8',
      md: 'text/markdown; charset=utf-8',
      csv: 'text/csv; charset=utf-8',
      json: 'application/json; charset=utf-8',
      xml: 'application/xml; charset=utf-8',
      html: 'text/html; charset=utf-8',
      htm: 'text/html; charset=utf-8',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      odt: 'application/vnd.oasis.opendocument.text',
      ods: 'application/vnd.oasis.opendocument.spreadsheet',
      zip: 'application/zip'
    };
    if (ext && map[ext]) return map[ext];
    return fallbackType && fallbackType !== 'application/octet-stream' ? fallbackType : 'application/octet-stream';
  }

  /**
   * Fetches projects, documents, approved authorities, AI rules, and notifications from Supabase.
   */
  async function fetchAll() {
    const sb = getClient();
    if (!sb) throw new Error('Supabase JS client not loaded');

    const [projRes, docRes, authRes, ruleRes, notifRes] = await Promise.all([
      sb.from('projects').select('*').order('submitted_at', { ascending: false }),
      sb.from('documents').select('*').order('doc_code', { ascending: true }),
      sb.from('approved_authorities').select('*').order('auth_code', { ascending: true }),
      sb.from('ai_rules').select('*').order('rule_code', { ascending: true }),
      sb.from('notifications').select('*').order('created_at', { ascending: false })
    ]);

    const firstErr = projRes.error || docRes.error || authRes.error || ruleRes.error || notifRes.error;
    if (firstErr) throw firstErr;

    const projectByUuid = {};
    const projectsMap = {};

    (projRes.data || []).forEach((row) => {
      projectByUuid[row.id] = row;
      const submittedStr = formatShortDate(row.submitted_at);
      projectsMap[row.project_code] = {
        dbId: row.id,
        id: row.project_code,
        name: row.name,
        submitterType: row.submitter_type,
        clientName: row.client_name,
        client: `${row.submitter_type} · ${row.client_name}`,
        submitted: submittedStr,
        submittedAt: row.submitted_at || '',
        subtitle: `${row.submitter_type}: ${row.client_name} · Submitted ${submittedStr}`,
        amountPair: 'Pending AI',
        authority: 'Pending AI',
        modelUsed: null,
        status: normalizeProjectStatus(row.status),
        score: Number(row.verification_score || 0),
        aiVerified: Boolean(row.override_approved || row.status === 'PASSED' || row.status === 'FAILED' || Number(row.verification_score || 0) > 0),
        missingDocs: [],
        aiChecks: null,
        overrideApproved: Boolean(row.override_approved),
        note: row.notes || '',
        docs: [],
        checks: {
          authority: { status: row.status === 'PASSED' ? 'passed' : 'pending', text: 'Pending AI verification.' },
          amount: { status: row.status === 'PASSED' ? 'passed' : 'pending', text: 'Pending AI verification.' },
          dates: { status: row.status === 'PASSED' ? 'passed' : 'pending', text: 'Pending AI verification.' }
        }
      };
    });

    const docsMap = {};
    (docRes.data || []).forEach((d) => {
      const parent = projectByUuid[d.project_id];
      const pCode = parent ? parent.project_code : '';
      const hasVerifiedStamp = Boolean(d.extracted_data && d.extracted_data.verifiedAt);
      const docAiDone = Boolean(d.doc_type !== 'Other' || d.ocr_confidence != null || d.status === 'PASSED' || d.status === 'FAILED' || hasVerifiedStamp);
      const uiSt = docAiDone ? normalizeProjectStatus(d.status) : 'pending';
      const item = {
        dbId: d.id,
        id: d.doc_code,
        type: d.doc_type,
        fileName: d.file_name,
        format: d.file_format,
        storagePath: d.storage_path || null,
        status: uiSt,
        aiVerified: docAiDone,
        summary: d.summary || ''
      };
      if (pCode && projectsMap[pCode]) {
        projectsMap[pCode].docs.push(item);
        if (docAiDone) projectsMap[pCode].aiVerified = true;
        if (d.doc_type === 'Quotation' && d.amount_text) {
          projectsMap[pCode]._quoAmt = d.amount_text;
          projectsMap[pCode]._quoDate = d.doc_timestamp || '';
        }
        if (d.doc_type === 'Invoice' && d.amount_text) {
          projectsMap[pCode]._invAmt = d.amount_text;
          projectsMap[pCode]._invDate = d.doc_timestamp || '';
        }
        if (d.doc_type === 'Purchase' && d.doc_timestamp) {
          projectsMap[pCode]._poDate = d.doc_timestamp;
        }
        if (d.extracted_data && d.extracted_data.amountPair) {
          projectsMap[pCode].amountPair = d.extracted_data.amountPair;
        }
        if (d.extracted_data && Array.isArray(d.extracted_data.missingDocs)) {
          projectsMap[pCode].missingDocs = d.extracted_data.missingDocs;
        }
        if (d.extracted_data && d.extracted_data.projectChecks) {
          projectsMap[pCode].aiChecks = d.extracted_data.projectChecks;
        }
        if (d.extracted_data && d.extracted_data.modelUsed) {
          projectsMap[pCode].modelUsed = d.extracted_data.modelUsed;
        }
      }

      const docChecks = (d.extracted_data && d.extracted_data.checks) ? d.extracted_data.checks : null;
      const projChecks = (d.extracted_data && Array.isArray(d.extracted_data.projectChecks)) ? d.extracted_data.projectChecks : [];

      const resolveIssueForAnnotation = (a) => {
        if (a && (a.reason || a.fix || a.explanation)) {
          return {
            desc: a.reason || a.explanation || a.label,
            fix: a.fix || a.reason || a.explanation || ''
          };
        }
        const lbl = String((a && a.label) || '').toLowerCase();
        const findRuleText = (re) => {
          const hit = projChecks.find((pc) => pc && re.test(`${pc.title || ''} ${pc.text || ''}`));
          return hit ? hit.text : '';
        };

        if (/date|time|timing|chronolog|precede|before|after|sequence/.test(lbl)) {
          const chkText = (docChecks && docChecks.dates && docChecks.dates.s !== 'passed' && docChecks.dates.text)
            || findRuleText(/date|time|chronolog|order|precede|sequence|rule-04/i)
            || 'Document date/timestamp is out of order (Quotation -> Purchase Order -> Invoice).';
          return {
            desc: chkText,
            fix: 'Fix the date/timestamp on this document so order is Quotation → Purchase Order → Invoice.'
          };
        }
        if (/amount|total|mismatch|price|cost|sum|\$|usd|inr|eur/.test(lbl)) {
          const chkText = (docChecks && docChecks.amount && docChecks.amount.s !== 'passed' && docChecks.amount.text)
            || findRuleText(/amount|total|mismatch|quotation.*invoice|rule-03/i)
            || 'Amount does not match Quotation/Invoice total.';
          const amtHint = d.expected_text ? ` (${d.expected_text})` : '';
          return {
            desc: chkText,
            fix: `Update this amount${d.amount_text ? ` (${d.amount_text})` : ''} to match the quotation total${amtHint}.`
          };
        }
        if (/authorit|signer|designation|supervisor|director|manager|approv|unauthor|seal|name/.test(lbl)) {
          const chkText = (docChecks && docChecks.authority && docChecks.authority.s !== 'passed' && docChecks.authority.text)
            || findRuleText(/authorit|signer|designation|approv|rule-02/i)
            || 'Authority name or designation is not in the Approved Authority List.';
          return {
            desc: chkText,
            fix: `Assign an approved signatory from Settings → Authorities instead of "${d.authority_text || 'unapproved authority'}".`
          };
        }
        if (/missing|mandatory|gatestamp|quotation|purchase/.test(lbl)) {
          const chkText = (docChecks && docChecks.mandatory && docChecks.mandatory.text)
            || findRuleText(/missing|mandatory|rule-01/i)
            || 'Mandatory document check failed.';
          return { desc: chkText, fix: 'Upload or replace the missing mandatory document.' };
        }
        if (projChecks.length) {
          const words = lbl.split(/[^a-z0-9]+/).filter((w) => w.length >= 3);
          const customHit = projChecks.find((pc) => pc && pc.status === 'failed' && words.some((w) => `${pc.title} ${pc.text}`.toLowerCase().includes(w)));
          if (customHit) return { desc: customHit.text, fix: customHit.text };
        }
        return {
          desc: d.summary || d.suggested_fix || 'Highlighted issue requires review.',
          fix: d.suggested_fix || d.summary || 'Review and upload a corrected document.'
        };
      };

      const rawAnns = Array.isArray(d.annotations) ? d.annotations : [];
      const anns = rawAnns.map((a, idx) => {
        const resolved = resolveIssueForAnnotation(a);
        return {
          id: `ann-${d.doc_code}-${idx}`,
          type: a && a.type === 'box' ? 'box' : 'circle',
          label: (a && a.label) || 'Mistake Flagged',
          matchedText: (a && a.matched_text) ? String(a.matched_text) : '',
          errorNote: (a && a.error_note_text) ? String(a.error_note_text) : '',
          reason: resolved.desc,
          fix: resolved.fix,
          page: Number((a && a.page) || 1),
          bbox: Array.isArray(a && a.bbox) && a.bbox.length === 4 ? a.bbox : null
        };
      });
      const boxAnn = anns.find((a) => a.type === 'box');
      const circleAnn = anns.find((a) => a.type === 'circle');
      const badgeText = uiSt === 'pending'
        ? 'PENDING AI'
        : (uiSt === 'failed'
          ? (anns.length > 1 ? `FAILED · ${anns.length} Errors` : 'FAILED')
          : (uiSt === 'passed' ? 'PASSED' : 'NEEDS REVIEW'));

      docsMap[d.doc_code] = {
        dbId: d.id,
        title: d.file_name,
        projectId: pCode,
        projectLabel: parent ? `${parent.name} (${pCode})` : pCode,
        storagePath: d.storage_path || null,
        fileExt: String(d.file_format || '').toLowerCase(),
        format: `${d.file_format} · ${d.doc_type}`,
        pages: 1,
        badgeText,
        badgeClass: uiSt === 'failed' ? 'status-badge--failed' : (uiSt === 'passed' ? 'status-badge--passed' : (uiSt === 'pending' ? 'status-badge--info' : 'status-badge--review')),
        ocr: d.ocr_confidence != null ? `${d.ocr_confidence}%` : 'Pending',
        modelUsed: (d.extracted_data && d.extracted_data.modelUsed) ? d.extracted_data.modelUsed : (docAiDone ? 'Unrecorded (Recheck)' : 'Pending AI'),
        docType: d.doc_type,
        refNo: d.ref_no || d.doc_code,
        issuer: d.issuer || (parent ? parent.client_name : 'Submitted File'),
        date: d.doc_timestamp || formatShortDate(d.created_at),
        total: d.amount_text || 'Pending AI Read',
        expected: d.expected_text || 'Pending AI Read',
        seal: d.authority_text || 'Pending AI Read',
        fix: d.suggested_fix || 'Waiting for AI verification.',
        annotations: anns,
        boxTag: boxAnn ? boxAnn.label : '',
        circleTag: circleAnn ? circleAnn.label : '',
        showBox: Boolean(boxAnn),
        showCircle: Boolean(circleAnn),
        issues: anns.map((a) => ({
          title: a.label,
          desc: a.reason || 'Highlighted issue requires review.',
          fix: a.fix || a.reason || '',
          target: a.id,
          btn: a.type === 'box' ? 'Highlight Error' : 'Show Red Circle'
        })),
        results: docChecks ? docChecks : {
          mandatory: { s: docAiDone ? uiSt : 'pending', text: docAiDone ? `AI detected type: ${d.doc_type}.` : 'Waiting for AI classification.' },
          authority: { s: docAiDone ? uiSt : 'pending', text: d.authority_text || (docAiDone ? (d.summary || 'Checked by AI.') : 'Waiting for AI authority check.') },
          amount: { s: docAiDone ? uiSt : 'pending', text: d.amount_text || (docAiDone ? (d.summary || 'Checked by AI.') : 'Waiting for AI amount check.') },
          dates: { s: docAiDone ? uiSt : 'pending', text: d.doc_timestamp || (docAiDone ? (d.summary || 'Checked by AI.') : 'Waiting for AI date check.') },
          quality: { s: docAiDone ? uiSt : 'pending', text: d.ocr_confidence != null ? `AI & OCR confidence: ${d.ocr_confidence}%` : (docAiDone ? 'Processed by AI vision & OCR.' : 'Waiting for AI OCR scan.') }
        }
      };
    });

    Object.values(projectsMap).forEach((p) => {
      if (p._quoAmt && p._invAmt) {
        p.amountPair = p._quoAmt === p._invAmt ? `${p._quoAmt} = ${p._invAmt}` : `${p._quoAmt} vs ${p._invAmt}`;
      } else if (p._quoAmt || p._invAmt) {
        p.amountPair = p._quoAmt || p._invAmt;
      } else if (p.aiVerified) {
        p.amountPair = 'Checked by AI';
      }
      const dateSeq = [p._quoDate, p._invDate, p._poDate].filter(Boolean);
      if (dateSeq.length) {
        p.authority = dateSeq.join(' -> ');
      } else if (p.aiVerified) {
        p.authority = 'Checked by AI';
      }
    });

    const authorities = (authRes.data || []).map((a) => ({
      dbId: a.id,
      code: a.auth_code,
      name: a.name,
      designation: a.designation,
      approved: Boolean(a.is_approved)
    }));

    const aiRules = (ruleRes.data || []).map((r) => ({
      dbId: r.id,
      id: r.rule_code,
      key: r.rule_key,
      title: r.title,
      desc: r.description,
      severity: r.severity,
      active: Boolean(r.is_active)
    }));

    const notifications = (notifRes.data || [])
      .filter((n) => n && n.project_id && projectByUuid[n.project_id])
      .map((n) => ({
        dbId: n.id,
        projectId: projectByUuid[n.project_id].project_code,
        docId: (docRes.data || []).find((d) => d.id === n.document_id)?.doc_code || '',
        severity: n.severity,
        title: n.title,
        message: n.message,
        isRead: Boolean(n.is_read),
        createdAt: n.created_at
      }));

    return { projectsMap, docsMap, authorities, aiRules, notifications };
  }

  /**
   * Creates a new project row, uploads selected Files to Storage bucket "documents",
   * records document rows, and creates an admin notification.
   */
  async function createProjectAndUpload({ name, submitterType, clientName, files, onProgress }) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase JS client not loaded');

    const [existingProjs, existingDocs] = await Promise.all([
      sb.from('projects').select('project_code'),
      sb.from('documents').select('doc_code')
    ]);

    const projectCode = nextCode('PRJ', (existingProjs.data || []).map((p) => p.project_code));
    const docCodesUsed = (existingDocs.data || []).map((d) => d.doc_code);

    const { data: projectRow, error: projErr } = await sb
      .from('projects')
      .insert({
        project_code: projectCode,
        name,
        submitter_type: submitterType === 'employee' ? 'Employee' : 'Customer',
        client_name: clientName,
        status: 'NEEDS REVIEW',
        verification_score: 0,
        notes: 'Files uploaded to Supabase Storage — queued for AI ZIP extraction & verification.'
      })
      .select()
      .single();

    if (projErr) throw projErr;

    const uploadedDocs = [];
    const storageErrors = [];
    const list = Array.from(files || []);
    const bytesTotal = list.reduce((sum, f) => sum + ((f && typeof f.size === 'number') ? f.size : 0), 0);
    let bytesDone = 0;

    for (let i = 0; i < list.length; i += 1) {
      const f = list[i];
      const rawName = (f && f.name) ? f.name : 'document';
      const displayName = (f && f.webkitRelativePath) ? f.webkitRelativePath : rawName;
      const dCode = nextCode('DOC', docCodesUsed);
      docCodesUsed.push(dCode);
      const ext = (rawName.includes('.') ? rawName.split('.').pop() : 'FILE').toUpperCase();
      let storagePath = null;

      if (f instanceof File || (f && typeof f.size === 'number' && typeof f.arrayBuffer === 'function')) {
        const targetPath = `${projectCode}/${Date.now()}_${i}_${sanitizeFilename(rawName)}`;
        const { error: upErr } = await sb.storage
          .from(STORAGE_BUCKET)
          .upload(targetPath, f, { upsert: true, contentType: guessMimeType(rawName, f.type) });
        if (upErr) storageErrors.push(`${displayName}: ${upErr.message}`);
        else storagePath = targetPath;
      }

      const { data: docRow, error: docErr } = await sb
        .from('documents')
        .insert({
          doc_code: dCode,
          project_id: projectRow.id,
          file_name: displayName,
          file_format: ext,
          storage_path: storagePath,
          doc_type: 'Other',
          status: 'NEEDS REVIEW',
          summary: storagePath ? 'Stored in Supabase — pending AI classification & rule check.' : 'Queued — pending AI verification.'
        })
        .select()
        .single();

      if (docErr) throw docErr;
      uploadedDocs.push(docRow);
      bytesDone += (f && typeof f.size === 'number') ? f.size : 0;
      if (typeof onProgress === 'function') {
        try {
          onProgress({ done: i + 1, total: list.length, bytesDone, bytesTotal, currentFile: displayName });
        } catch {}
      }
    }

    const sourceNames = list
      .slice(0, 8)
      .map((f) => ((f && f.webkitRelativePath) ? f.webkitRelativePath : (f && f.name) || '').trim())
      .filter(Boolean);
    const sourceSuffix = sourceNames.length ? ` (${sourceNames.join(', ')})` : '';

    const { error: notifErr } = await sb.from('notifications').insert({
      project_id: projectRow.id,
      severity: 'review',
      title: 'New Project Order Received',
      message: `${name} (${projectCode}) submitted by ${clientName} with ${uploadedDocs.length} file(s)${sourceSuffix}.`,
      is_read: false
    });
    if (notifErr) throw notifErr;

    return { projectRow, uploadedDocs, storageErrors };
  }

  async function approveProject(projectCode) {
    const sb = getClient();
    if (!sb) return;
    const { data: proj } = await sb.from('projects').select('id').eq('project_code', projectCode).maybeSingle();
    if (!proj) return;
    await sb.from('projects').update({
      override_approved: true,
      status: 'PASSED',
      verification_score: 100,
      notes: 'Override approved by administrator.'
    }).eq('id', proj.id);
    await sb.from('notifications').update({ is_read: true }).eq('project_id', proj.id);
  }

  async function createNotification({ projectCode, docCode, severity, title, message }) {
    const sb = getClient();
    if (!sb) return;
    let projectId = null;
    let documentId = null;
    if (projectCode) {
      const { data } = await sb.from('projects').select('id').eq('project_code', projectCode).maybeSingle();
      if (!data) return;
      projectId = data.id;
    }
    if (docCode) {
      const { data } = await sb.from('documents').select('id').eq('doc_code', docCode).maybeSingle();
      if (data) documentId = data.id;
    }
    await sb.from('notifications').insert({
      project_id: projectId,
      document_id: documentId,
      severity: severity || 'failed',
      title: title || 'FAILED · Review Required',
      message: message || 'Administrator review requested.',
      is_read: false
    });
  }

  async function markProjectNotificationsRead(projectCode) {
    const sb = getClient();
    if (!sb || !projectCode) return;
    const { data: proj } = await sb.from('projects').select('id').eq('project_code', projectCode).maybeSingle();
    if (!proj) return;
    await sb.from('notifications').update({ is_read: true }).eq('project_id', proj.id).eq('is_read', false);
  }

  async function deleteNotificationById(dbId) {
    const sb = getClient();
    if (!sb || !dbId) return;
    await sb.from('notifications').delete().eq('id', dbId);
  }

  async function markAllNotificationsRead() {
    const sb = getClient();
    if (!sb) return;
    await sb.from('notifications').update({ is_read: true }).eq('is_read', false);
  }

  async function addAuthority({ name, designation }) {
    const sb = getClient();
    if (!sb) return null;
    const { data: rows } = await sb.from('approved_authorities').select('auth_code');
    const authCode = nextCode('AUTH', (rows || []).map((r) => r.auth_code));
    const { data, error } = await sb
      .from('approved_authorities')
      .insert({ auth_code: authCode, name, designation, is_approved: true })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async function toggleAuthority({ authCode, isApproved }) {
    const sb = getClient();
    if (!sb) return;
    await sb.from('approved_authorities').update({ is_approved: isApproved }).eq('auth_code', authCode);
  }

  async function addAiRule({ title, desc, severity }) {
    const sb = getClient();
    if (!sb) return null;
    const { data: rows } = await sb.from('ai_rules').select('rule_code');
    const ruleCode = nextCode('RULE', (rows || []).map((r) => r.rule_code));
    const { data, error } = await sb
      .from('ai_rules')
      .insert({
        rule_code: ruleCode,
        rule_key: `custom-${Date.now()}`,
        title,
        description: desc,
        severity: severity === 'review' ? 'review' : 'failed',
        is_active: true
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async function toggleAiRule({ ruleCode, active }) {
    const sb = getClient();
    if (!sb) return;
    await sb.from('ai_rules').update({ is_active: active }).eq('rule_code', ruleCode);
  }

  async function removeAiRule(ruleCode) {
    const sb = getClient();
    if (!sb) return;
    await sb.from('ai_rules').delete().eq('rule_code', ruleCode);
  }

  async function restoreDefaultAiRules(defaultRules) {
    const sb = getClient();
    if (!sb) return;
    const rows = (defaultRules || []).map((r) => ({
      rule_code: r.id,
      rule_key: r.key,
      title: r.title,
      description: r.desc,
      severity: r.severity,
      is_active: r.active
    }));
    if (rows.length) {
      await sb.from('ai_rules').upsert(rows, { onConflict: 'rule_code' });
    }
  }

  async function getSignedFileUrl(storagePath) {
    const sb = getClient();
    if (!sb || !storagePath) return null;
    const { data, error } = await sb.storage.from(STORAGE_BUCKET).createSignedUrl(storagePath, 300);
    if (error || !data) return null;
    return data.signedUrl;
  }

  async function replaceProjectDocument({ projectCode, docCode, file }) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase JS client not loaded');
    if (!projectCode || !docCode || !file) throw new Error('Project, document, and replacement file are required.');

    const { data: projRow, error: projErr } = await sb.from('projects').select('id').eq('project_code', projectCode).maybeSingle();
    if (projErr || !projRow) throw projErr || new Error('Project not found');

    const { data: docRow, error: docLookupErr } = await sb.from('documents').select('id, storage_path').eq('doc_code', docCode).eq('project_id', projRow.id).maybeSingle();
    if (docLookupErr || !docRow) throw docLookupErr || new Error('Document row not found');

    const rawName = file.name || 'document';
    const ext = (rawName.includes('.') ? rawName.split('.').pop() : 'FILE').toUpperCase();
    const targetPath = `${projectCode}/${Date.now()}_${sanitizeFilename(rawName)}`;
    const { error: upErr } = await sb.storage.from(STORAGE_BUCKET).upload(targetPath, file, { upsert: true, contentType: guessMimeType(rawName, file.type) });
    if (upErr) throw upErr;

    if (docRow.storage_path) {
      try { await sb.storage.from(STORAGE_BUCKET).remove([docRow.storage_path]); } catch {}
    }

    const { error: updDocErr } = await sb.from('documents').update({
      file_name: rawName,
      file_format: ext,
      storage_path: targetPath,
      doc_type: 'Other',
      status: 'NEEDS REVIEW',
      ocr_confidence: null,
      annotations: [],
      suggested_fix: null,
      extracted_data: {},
      summary: 'Replaced file — click Recheck with AI to verify.'
    }).eq('id', docRow.id);
    if (updDocErr) throw updDocErr;

    await sb.from('projects').update({
      override_approved: false,
      status: 'NEEDS REVIEW',
      verification_score: 0,
      notes: 'Document replaced during review — click Recheck with AI to verify.'
    }).eq('id', projRow.id);
  }

  async function addProjectDocuments({ projectCode, files }) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase JS client not loaded');
    const list = Array.from(files || []);
    if (!projectCode || !list.length) throw new Error('Project and at least one file are required.');

    const { data: projRow, error: projErr } = await sb.from('projects').select('id').eq('project_code', projectCode).maybeSingle();
    if (projErr || !projRow) throw projErr || new Error('Project not found');

    const { data: existingDocs } = await sb.from('documents').select('doc_code');
    const docCodesUsed = (existingDocs || []).map((d) => d.doc_code);

    for (let i = 0; i < list.length; i += 1) {
      const f = list[i];
      const rawName = (f && f.name) ? f.name : 'document';
      const dCode = nextCode('DOC', docCodesUsed);
      docCodesUsed.push(dCode);
      const ext = (rawName.includes('.') ? rawName.split('.').pop() : 'FILE').toUpperCase();
      const targetPath = `${projectCode}/${Date.now()}_${i}_${sanitizeFilename(rawName)}`;
      const { error: upErr } = await sb.storage.from(STORAGE_BUCKET).upload(targetPath, f, { upsert: true, contentType: guessMimeType(rawName, f.type) });
      if (upErr) throw upErr;

      const { error: docErr } = await sb.from('documents').insert({
        doc_code: dCode,
        project_id: projRow.id,
        file_name: rawName,
        file_format: ext,
        storage_path: targetPath,
        doc_type: 'Other',
        status: 'NEEDS REVIEW',
        summary: 'Added during review — click Recheck with AI to verify.'
      });
      if (docErr) throw docErr;
    }

    await sb.from('projects').update({
      override_approved: false,
      status: 'NEEDS REVIEW',
      verification_score: 0,
      notes: `${list.length} file(s) added during review — click Recheck with AI to verify.`
    }).eq('id', projRow.id);
  }

  async function removeProjectDocument({ projectCode, docCode }) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase JS client not loaded');
    if (!projectCode || !docCode) throw new Error('Project and document code are required.');

    const { data: projRow, error: projErr } = await sb.from('projects').select('id').eq('project_code', projectCode).maybeSingle();
    if (projErr || !projRow) throw projErr || new Error('Project not found');

    const { data: docRow, error: docLookupErr } = await sb.from('documents').select('id, storage_path').eq('doc_code', docCode).eq('project_id', projRow.id).maybeSingle();
    if (docLookupErr || !docRow) throw docLookupErr || new Error('Document row not found');

    await sb.from('notifications').delete().eq('document_id', docRow.id);
    if (docRow.storage_path) {
      try { await sb.storage.from(STORAGE_BUCKET).remove([docRow.storage_path]); } catch {}
    }
    const { error: delErr } = await sb.from('documents').delete().eq('id', docRow.id);
    if (delErr) throw delErr;

    await sb.from('projects').update({
      override_approved: false,
      status: 'NEEDS REVIEW',
      verification_score: 0,
      notes: 'Document removed during review — click Recheck with AI to verify.'
    }).eq('id', projRow.id);
  }

  async function clearProjectOverride(projectCode) {
    const sb = getClient();
    if (!sb || !projectCode) return;
    await sb.from('projects').update({ override_approved: false }).eq('project_code', projectCode);
  }

  async function deleteProject(projectCode) {
    const sb = getClient();
    if (!sb) throw new Error('Supabase JS client not loaded');
    if (!projectCode) throw new Error('projectCode is required');

    const { data: projRow, error: projErr } = await sb.from('projects').select('id').eq('project_code', projectCode).maybeSingle();
    if (projErr) throw projErr;
    if (!projRow) return;

    const { data: docRows } = await sb.from('documents').select('id, storage_path').eq('project_id', projRow.id);
    const docIds = (docRows || []).map((d) => d.id).filter(Boolean);
    const pathsToDelete = new Set((docRows || []).map((d) => d.storage_path).filter(Boolean));

    // Also sweep storage folder & extracted subfolder for complete cleanup
    const collectFolder = async (prefix) => {
      try {
        const { data: items } = await sb.storage.from(STORAGE_BUCKET).list(prefix, { limit: 200 });
        (items || []).forEach((it) => {
          if (it && it.name && it.id) pathsToDelete.add(`${prefix}/${it.name}`);
        });
      } catch {}
    };
    await collectFolder(projectCode);
    await collectFolder(`${projectCode}/extracted`);

    if (pathsToDelete.size > 0) {
      try { await sb.storage.from(STORAGE_BUCKET).remove(Array.from(pathsToDelete)); } catch {}
    }

    const { error: delNotifErr } = await sb.from('notifications').delete().eq('project_id', projRow.id);
    if (delNotifErr) throw delNotifErr;
    if (docIds.length) {
      try { await sb.from('notifications').delete().in('document_id', docIds); } catch {}
    }
    try { await sb.from('notifications').delete().ilike('message', `%(${projectCode})%`); } catch {}

    const { error: delDocErr } = await sb.from('documents').delete().eq('project_id', projRow.id);
    if (delDocErr) throw delDocErr;
    const { error: delProjErr } = await sb.from('projects').delete().eq('id', projRow.id);
    if (delProjErr) throw delProjErr;
  }

  function subscribeLiveUpdates(onChange) {
    const sb = getClient();
    if (!sb || typeof sb.channel !== 'function' || typeof onChange !== 'function') return null;
    let timer = null;
    const trigger = (payload) => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        timer = null;
        try { onChange(payload); } catch {}
      }, 350);
    };
    const channel = sb
      .channel('doccheck-live-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'projects' }, trigger)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'documents' }, trigger)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notifications' }, trigger)
      .subscribe();
    return () => {
      if (timer) clearTimeout(timer);
      try { sb.removeChannel(channel); } catch {}
    };
  }

  global.DocCheckDB = {
    SUPABASE_URL,
    STORAGE_BUCKET,
    isReady,
    getClient,
    fetchAll,
    subscribeLiveUpdates,
    createProjectAndUpload,
    replaceProjectDocument,
    addProjectDocuments,
    removeProjectDocument,
    clearProjectOverride,
    deleteProject,
    approveProject,
    createNotification,
    markProjectNotificationsRead,
    deleteNotificationById,
    markAllNotificationsRead,
    addAuthority,
    toggleAuthority,
    addAiRule,
    toggleAiRule,
    removeAiRule,
    restoreDefaultAiRules,
    getSignedFileUrl,
    guessMimeType,
    toDbStatus
  };
})(window);
