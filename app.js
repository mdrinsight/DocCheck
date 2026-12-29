/**
 * DocCheck Shared Application Runtime (app.js)
 * Connects index.html, overview.html, projects.html, attention.html, and settings.html.
 * Preserves live AI verification, progress timeline, and state seamlessly across pages.
 */
(function () {
  'use strict';

  const MENU_PAGE_MAP = {
    overview: 'overview.html',
    projects: 'projects.html',
    attention: 'attention.html',
    settings: 'settings.html'
  };

  const SHARED_SUBVIEWS_HTML = "<!-- =======================================================================\r\n         VIEW 4: DOCUMENTS REPOSITORY (MAX MINIMAL)\r\n         ======================================================================= -->\r\n    <section id=\"view-documents\" class=\"view-panel\" data-view=\"documents\" aria-labelledby=\"documents-heading\" hidden>\r\n      <div class=\"view-header\">\r\n        <div>\r\n          <h1 id=\"documents-heading\" class=\"view-title\">Submitted Documents</h1>\r\n          <p class=\"view-subtitle\">Automatically classified by AI as Quotation, Invoice, Purchase, or Gatestamp.</p>\r\n        </div>\r\n        <button type=\"button\" class=\"btn btn--primary btn--sm\" data-view-target=\"upload\">+ Upload Files / ZIP</button>\r\n      </div>\r\n\r\n      <div class=\"card\">\r\n        <div class=\"filter-bar\">\r\n          <div class=\"filter-pills\" id=\"documents-tab-pills\">\r\n            <button type=\"button\" class=\"filter-pill is-active\" data-doc-filter=\"all\">All</button>\r\n            <button type=\"button\" class=\"filter-pill\" data-doc-filter=\"failed\">Failed Only</button>\r\n            <button type=\"button\" class=\"filter-pill\" data-doc-filter=\"passed\">Passed</button>\r\n          </div>\r\n          <div class=\"search-field\">\r\n            <label for=\"documents-search-input\" class=\"sr-only\">Search file, folder, ZIP, or project</label>\r\n            <i class=\"lucide-icon search-field__icon\" data-lucide=\"search\" aria-hidden=\"true\"></i>\r\n            <input type=\"search\" id=\"documents-search-input\" class=\"search-field__input\"\r\n              placeholder=\"Search file, folder, .zip, or project...\">\r\n            <button type=\"button\" id=\"documents-search-clear\" class=\"search-field__clear\" aria-label=\"Clear search\" hidden>&times;</button>\r\n            <button type=\"button\" id=\"documents-search-submit\" class=\"search-field__submit\" aria-label=\"Search\">Search</button>\r\n          </div>\r\n        </div>\r\n\r\n        <div id=\"documents-tbody\" class=\"projects-grid\"></div>\r\n      </div>\r\n    </section>\r\n\r\n    <!-- =======================================================================\r\n         VIEW 5: FAILED DOCUMENTS (MAX MINIMAL + PER-DOCUMENT REPLACE)\r\n         ======================================================================= -->\r\n    <section id=\"view-failed-documents\" class=\"view-panel\" data-view=\"failed-documents\"\r\n      aria-labelledby=\"failed-docs-heading\" hidden>\r\n      <div class=\"view-header\">\r\n        <div>\r\n          <h1 id=\"failed-docs-heading\" class=\"view-title\">Failed Documents</h1>\r\n          <p class=\"view-subtitle\">Documents marked FAILED by AI — inspect errors or replace any specific file below.</p>\r\n        </div>\r\n        <button type=\"button\" class=\"btn btn--secondary btn--sm\" data-nav-back=\"1\">← Back</button>\r\n      </div>\r\n\r\n      <div class=\"card\">\r\n        <div id=\"failed-docs-tbody\" class=\"projects-grid\"></div>\r\n      </div>\r\n    </section>\r\n\r\n    <!-- =======================================================================\r\n         VIEW 6: SUBMIT PROJECT / UPLOAD DOCUMENTS\r\n         ======================================================================= -->\r\n    <section id=\"view-upload\" class=\"view-panel\" data-view=\"upload\" aria-labelledby=\"upload-heading\" hidden>\r\n      <div class=\"view-header\">\r\n        <div>\r\n          <h1 id=\"upload-heading\" class=\"view-title\">Submit Project</h1>\r\n          <p class=\"view-subtitle\">Upload 5, 15, or more documents individually or as a ZIP archive. AI extracts and\r\n            verifies automatically.</p>\r\n        </div>\r\n        <button type=\"button\" class=\"btn btn--ghost btn--sm\" data-nav-back=\"1\">← Back</button>\r\n      </div>\r\n\r\n      <div class=\"upload-layout\">\r\n        <form id=\"upload-project-form\" class=\"card upload-form-card\">\r\n          <div class=\"card-header\">\r\n            <h2 class=\"card-title\">1. Project Details</h2>\r\n            <span class=\"tag-chip tag-chip--blue\">Customer / Employee</span>\r\n          </div>\r\n          <div class=\"form-grid\">\r\n            <div class=\"form-group form-group--full\">\r\n              <label for=\"upload-project-name\" class=\"form-label\">Project Name</label>\r\n              <input type=\"text\" id=\"upload-project-name\" class=\"text-input\" placeholder=\"e.g., Riverview Solar Plant\"\r\n                required>\r\n            </div>\r\n            <div class=\"form-group\">\r\n              <label for=\"upload-submitter-type\" class=\"form-label\">Submitted By</label>\r\n              <select id=\"upload-submitter-type\" class=\"select-input\">\r\n                <option value=\"customer\">Customer</option>\r\n                <option value=\"employee\">Company Employee</option>\r\n              </select>\r\n            </div>\r\n            <div class=\"form-group\">\r\n              <label for=\"upload-client-name\" class=\"form-label\">Customer / Employee Name</label>\r\n              <input type=\"text\" id=\"upload-client-name\" class=\"text-input\" placeholder=\"e.g., GreenGrid Corp.\"\r\n                required>\r\n            </div>\r\n            <div class=\"form-group form-group--full dc-upload-ai-box\">\r\n              <div>\r\n                <label for=\"upload-ai-model-select\" class=\"form-label\">AI Model</label>\r\n                <select id=\"upload-ai-model-select\" class=\"select-input select-input--sm\" data-model-sync=\"1\" aria-label=\"Select AI model for upload\"></select>\r\n              </div>\r\n              <div>\r\n                <label for=\"upload-check-mode-select\" class=\"form-label\">Verification Depth</label>\r\n                <select id=\"upload-check-mode-select\" class=\"select-input select-input--sm\" aria-label=\"Verification depth\">\r\n                  <option value=\"standard\">Standard Audit (All Rules + Micro Details)</option>\r\n                  <option value=\"master\">Master Audit (Deep Micro Check)</option>\r\n                  <option value=\"fast\">Quick Check (Fast Regular Rules)</option>\r\n                </select>\r\n              </div>\r\n            </div>\r\n            <div class=\"form-group form-group--full\"\r\n              style=\"padding:10px 12px;background:var(--bg-offwhite);border:1px solid var(--border-light);border-radius:10px;font-size:0.8rem;color:var(--text-slate);\">\r\n              <strong>Mandatory Documents Required:</strong> Quotation · Invoice · Purchase · Gatestamp\r\n            </div>\r\n          </div>\r\n        </form>\r\n\r\n        <section id=\"upload-live-result-card\" class=\"card upload-live-result\" aria-live=\"polite\" hidden>\r\n          <div class=\"upload-result-head\">\r\n            <div style=\"min-width:0;flex:1 1 180px;\">\r\n              <div class=\"eyebrow-row\" style=\"margin-bottom:4px;\">\r\n                <span class=\"tag-chip tag-chip--blue\">Latest Submission</span>\r\n                <span id=\"upload-result-code\" class=\"mono-id\">—</span>\r\n                <span id=\"upload-result-model\" class=\"tag-chip\">AI</span>\r\n              </div>\r\n              <h2 id=\"upload-result-title\" class=\"card-title\" style=\"overflow-wrap:anywhere;\">Verification Result</h2>\r\n            </div>\r\n            <div class=\"upload-result-score-wrap\">\r\n              <span id=\"upload-result-score\" class=\"upload-result-score\">—</span>\r\n              <span id=\"upload-result-badge\" class=\"status-badge status-badge--info\">PENDING</span>\r\n            </div>\r\n          </div>\r\n\r\n          <progress id=\"upload-result-bar\" class=\"progress-bar\" value=\"0\" max=\"100\"></progress>\r\n          <p id=\"upload-result-note\" class=\"pd-status-note\">Waiting for verification...</p>\r\n\r\n          <div id=\"upload-result-measuring\" class=\"pd-measuring-grid\"></div>\r\n          <ul id=\"upload-result-checklist\" class=\"checklist-items\"></ul>\r\n\r\n          <div class=\"pd-hero-foot\">\r\n            <div class=\"pd-hero-foot-actions\">\r\n              <select id=\"upload-recheck-model-select\" class=\"select-input select-input--xs dc-inline-model-select\" data-model-sync=\"1\" aria-label=\"AI model for recheck\" title=\"Select AI model\"></select>\r\n              <button type=\"button\" id=\"upload-result-recheck-btn\" class=\"btn btn--primary btn--xs\" title=\"Deep micro-error audit using chosen model (or High first if Auto)\">Master Recheck</button>\r\n              <button type=\"button\" id=\"upload-result-fast-btn\" class=\"btn btn--secondary btn--xs\" title=\"Fast regular rule check (uses Capable Fast Auto when on Auto)\">Fast Recheck</button>\r\n              <button type=\"button\" id=\"upload-result-inspect-btn\" class=\"btn btn--secondary btn--xs\"\r\n                data-view-target=\"inspector\">Inspect Docs</button>\r\n              <button type=\"button\" id=\"upload-result-open-btn\" class=\"btn btn--primary btn--xs\"\r\n                data-view-target=\"project-detail\">Full Project →</button>\r\n            </div>\r\n            <button type=\"button\" id=\"upload-result-rules-btn\" class=\"pd-details-toggle\" aria-expanded=\"false\"\r\n              aria-controls=\"upload-result-rules-wrap\">Show Rules ▾</button>\r\n          </div>\r\n\r\n          <div id=\"upload-result-rules-wrap\" hidden>\r\n            <ul id=\"upload-result-rules-list\" class=\"rules-summary-list\"></ul>\r\n          </div>\r\n        </section>\r\n\r\n        <div class=\"upload-right-col\">\r\n          <div class=\"card\">\r\n            <div class=\"card-header\">\r\n              <h2 class=\"card-title\">2. Upload Documents, Folders, or ZIP</h2>\r\n              <span class=\"tag-chip\">Files · Folders · All Types</span>\r\n            </div>\r\n            <div id=\"upload-dropzone\" class=\"dropzone\" role=\"region\" aria-label=\"Upload dropzone\" tabindex=\"0\">\r\n              <input type=\"file\" id=\"upload-file-input\" class=\"sr-only\" multiple>\r\n              <input type=\"file\" id=\"upload-folder-input\" class=\"sr-only\" webkitdirectory directory multiple>\r\n              <input type=\"file\" id=\"upload-zip-input\" class=\"sr-only\" accept=\".zip,application/zip\">\r\n              <div class=\"dropzone__icon\" aria-hidden=\"true\"><i class=\"lucide-icon\" data-lucide=\"cloud-upload\"></i>\r\n              </div>\r\n              <h3 class=\"dropzone__title\">Drop scanned documents, folders, or ZIP here</h3>\r\n              <p class=\"dropzone__hint\">Whether individual files, entire folders, or ZIP archives, AI unpacks, reads via\r\n                OCR, and verifies every file automatically.</p>\r\n              <div class=\"dropzone__actions\">\r\n                <button type=\"button\" id=\"btn-select-files\" class=\"btn btn--primary btn--sm\">Select Files</button>\r\n                <button type=\"button\" id=\"btn-upload-folder\" class=\"btn btn--secondary btn--sm\">Upload Folder</button>\r\n                <button type=\"button\" id=\"btn-upload-zip\" class=\"btn btn--secondary btn--sm\">Upload ZIP</button>\r\n              </div>\r\n              <p id=\"supported-formats-info\" class=\"dropzone__formats\">Supports all document &amp; image formats (PDF,\r\n                Word, Excel, PowerPoint, Scans/Images, CSV, TXT), Folders, and ZIP archives</p>\r\n            </div>\r\n          </div>\r\n\r\n          <section id=\"selected-documents-panel\" class=\"card\" aria-labelledby=\"selected-docs-heading\">\r\n            <div class=\"card-header\">\r\n              <h2 id=\"selected-docs-heading\" class=\"card-title\">Selected Queue <span id=\"selected-docs-count-pill\"\r\n                  class=\"tag-chip tag-chip--blue\">0 Ready</span></h2>\r\n              <div style=\"display:flex;gap:8px;flex-wrap:wrap;\">\r\n                <button type=\"button\" id=\"btn-clear-selected\" class=\"btn btn--ghost btn--sm\">Clear</button>\r\n                <button type=\"button\" id=\"btn-start-upload\" class=\"btn btn--primary btn--sm\">Upload &amp;\r\n                  Verify</button>\r\n              </div>\r\n            </div>\r\n            <ul id=\"selected-documents-list\" class=\"selected-file-list\"></ul>\r\n          </section>\r\n\r\n          <section id=\"upload-progress-container\" class=\"card\">\r\n            <div class=\"card-header\">\r\n              <div>\r\n                <h2 class=\"card-title\">Upload &amp; AI Status</h2>\r\n                <p id=\"upload-progress-status\" class=\"card-subtitle\">Ready — AI handles ZIP extraction, OCR reading, and\r\n                  rule checks automatically.</p>\r\n              </div>\r\n              <span id=\"upload-progress-badge\" class=\"status-badge status-badge--info\">Ready</span>\r\n            </div>\r\n            <progress id=\"upload-overall-progress\" class=\"progress-bar\" value=\"0\" max=\"100\"></progress>\r\n          </section>\r\n        </div>\r\n      </div>\r\n    </section>\r\n\r\n    <!-- =======================================================================\r\n         VIEW 7: PROJECT DETAILS WORKSPACE (EXTREME MINIMALIST)\r\n         ======================================================================= -->\r\n    <section id=\"view-project-detail\" class=\"view-panel\" data-view=\"project-detail\"\r\n      aria-labelledby=\"project-detail-heading\" hidden>\r\n      <div class=\"view-header\">\r\n        <div>\r\n          <div class=\"eyebrow-row\">\r\n            <button type=\"button\" class=\"btn btn--ghost btn--xs\" data-nav-back=\"1\">← Back</button>\r\n            <span id=\"project-detail-code-badge\" class=\"mono-id\">—</span>\r\n          </div>\r\n          <h1 id=\"project-detail-heading\" class=\"view-title\">No Project Selected</h1>\r\n          <p id=\"project-detail-subtitle\" class=\"view-subtitle\">Submit or open a project to view its 4 mandatory\r\n            document checks.</p>\r\n        </div>\r\n        <div class=\"view-actions pd-header-actions\">\r\n          <button type=\"button\" id=\"pd-mark-reviewed-btn\" class=\"btn btn--secondary btn--sm\" hidden>Mark\r\n            Reviewed</button>\r\n          <button type=\"button\" id=\"pd-inspect-first-btn\" class=\"btn btn--primary btn--sm\"\r\n            data-view-target=\"inspector\">Inspect Docs</button>\r\n          <button type=\"button\" class=\"btn btn--secondary btn--sm\" data-view-target=\"upload\">+ New</button>\r\n          <button type=\"button\" id=\"pd-delete-project-btn\" class=\"icon-btn icon-btn--danger\"\r\n            aria-label=\"Delete Project\" title=\"Delete Project\"><i class=\"lucide-icon\" data-lucide=\"trash-2\"></i></button>\r\n        </div>\r\n      </div>\r\n\r\n      <article class=\"card pd-hero-card\">\r\n        <div class=\"pd-hero-top\">\r\n          <div class=\"pd-score-cluster\">\r\n            <div class=\"pd-score-row\">\r\n              <span id=\"pd-score-value\" class=\"pd-score-num\">0%</span>\r\n              <span id=\"pd-status-badge\" class=\"status-badge status-badge--info\">READY</span>\r\n            </div>\r\n            <span id=\"pd-score-caption\" class=\"pd-score-caption\">Waiting for project</span>\r\n          </div>\r\n          <div id=\"pd-recheck-controls\" class=\"pd-recheck-cluster\" hidden>\r\n            <label for=\"pd-recheck-model-select\" class=\"sr-only\">AI Model for Recheck</label>\r\n            <select id=\"pd-recheck-model-select\" class=\"select-input select-input--sm\" data-model-sync=\"1\" title=\"Choose AI model\"></select>\r\n            <button type=\"button\" id=\"pd-run-ai-btn\" class=\"btn btn--primary btn--sm\" title=\"Deep micro-error audit using chosen model (or High first if Auto)\">Master Recheck</button>\r\n            <button type=\"button\" id=\"pd-run-fast-btn\" class=\"btn btn--secondary btn--sm\" title=\"Fast regular rule check (uses Capable Fast Auto when on Auto)\">Fast Recheck</button>\r\n          </div>\r\n        </div>\r\n\r\n        <div class=\"pd-progress-wrap\">\r\n          <progress id=\"pd-score-bar\" class=\"progress-bar\" value=\"0\" max=\"100\"></progress>\r\n          <p id=\"pd-status-note\" class=\"pd-status-note\">No project loaded yet.</p>\r\n        </div>\r\n\r\n        <div class=\"pd-hero-foot\">\r\n          <div id=\"pd-override-actions\" class=\"pd-hero-foot-actions\" hidden>\r\n            <button type=\"button\" class=\"btn btn--primary btn--xs\" data-action=\"approve-project\">✓ Approve</button>\r\n            <button type=\"button\" class=\"btn btn--secondary btn--xs\" data-action=\"request-correction\">Ask Fix</button>\r\n          </div>\r\n          <button type=\"button\" id=\"pd-toggle-meta-btn\" class=\"pd-details-toggle\" aria-expanded=\"false\"\r\n            aria-controls=\"pd-meta-collapse\">Info &amp; Details ▾</button>\r\n        </div>\r\n\r\n        <div id=\"pd-meta-collapse\" class=\"pd-meta-collapse\" hidden>\r\n          <dl class=\"pd-meta-grid\">\r\n            <div class=\"pd-meta-cell\"><dt>Project ID</dt><dd id=\"pd-code\" class=\"mono-id\">—</dd></div>\r\n            <div class=\"pd-meta-cell\"><dt>Submitted By</dt><dd id=\"pd-client\">—</dd></div>\r\n            <div class=\"pd-meta-cell\"><dt>Submitted</dt><dd id=\"pd-submitted\">—</dd></div>\r\n            <div class=\"pd-meta-cell\"><dt>AI Model</dt><dd id=\"pd-model-used\" class=\"mono-id\">—</dd></div>\r\n            <div class=\"pd-meta-cell\"><dt>Mandatory</dt><dd id=\"pd-mandatory-count\">0 / 4</dd></div>\r\n            <div class=\"pd-meta-cell\"><dt>Quote / Inv</dt><dd id=\"pd-amount-pair\">—</dd></div>\r\n            <div class=\"pd-meta-cell\"><dt>Date Order</dt><dd id=\"pd-authority\">—</dd></div>\r\n          </dl>\r\n        </div>\r\n      </article>\r\n\r\n      <div class=\"pd-stack-col\">\r\n        <section class=\"card\">\r\n          <div class=\"card-header\">\r\n            <h2 class=\"card-title\">Documents Check</h2>\r\n            <div style=\"display:flex;align-items:center;gap:6px;flex-wrap:wrap;\">\r\n              <button type=\"button\" id=\"pd-add-files-btn\" class=\"btn btn--secondary btn--xs\">+ Add File</button>\r\n              <span id=\"pd-mandatory-badge\" class=\"tag-chip tag-chip--blue\">4 / 4 Checked</span>\r\n            </div>\r\n          </div>\r\n          <div id=\"pd-doc-measuring\" class=\"pd-measuring-grid\" aria-label=\"Document and mandatory checks measuring\"></div>\r\n          <ul id=\"pd-mandatory-checklist\" class=\"checklist-items\"></ul>\r\n        </section>\r\n\r\n        <section class=\"card\" id=\"pd-rules-card\">\r\n          <div class=\"pd-rules-summary-row\">\r\n            <div>\r\n              <h2 class=\"card-title\">AI Rule Breakdown</h2>\r\n              <p id=\"pd-rules-summary-note\" class=\"pd-rules-summary-note\">Tap Show Rules to view every AI verification check.</p>\r\n            </div>\r\n            <button type=\"button\" id=\"pd-toggle-rules-btn\" class=\"pd-details-toggle\" aria-expanded=\"false\"\r\n              aria-controls=\"pd-rules-breakdown-wrap\">Show Rules ▾</button>\r\n          </div>\r\n          <div id=\"pd-rules-breakdown-wrap\" style=\"margin-top:11px;\" hidden>\r\n            <ul id=\"pd-rules-breakdown\" class=\"rules-summary-list\"></ul>\r\n          </div>\r\n        </section>\r\n      </div>\r\n    </section>\r\n\r\n    <!-- =======================================================================\r\n         VIEW 8: DOCUMENT INSPECTOR (RED BOX & CIRCLE OVERLAYS)\r\n         ======================================================================= -->\r\n    <section id=\"view-inspector\" class=\"view-panel\" data-view=\"inspector\" data-document-id=\"DOC-01\"\r\n      aria-labelledby=\"inspector-heading\" hidden>\r\n      <div class=\"view-header\">\r\n        <div>\r\n          <div class=\"eyebrow-row\">\r\n            <button type=\"button\" id=\"inspector-back-project-btn\" class=\"btn btn--ghost btn--xs\"\r\n              data-nav-back=\"1\">← Back</button>\r\n            <span id=\"inspector-doc-id-badge\" class=\"mono-id\">—</span>\r\n            <span id=\"inspector-format-badge\" class=\"tag-chip tag-chip--blue\">No file</span>\r\n            <span id=\"inspector-model-badge\" class=\"tag-chip\">Model: —</span>\r\n          </div>\r\n          <h1 id=\"inspector-heading\" class=\"view-title\">No Document Selected</h1>\r\n          <p class=\"view-subtitle\">Upload a project to inspect scanned documents and red box/circle highlights.</p>\r\n        </div>\r\n        <div class=\"view-actions\">\r\n          <select id=\"inspector-doc-selector\" class=\"select-input select-input--sm\"\r\n            aria-label=\"Switch document\"></select>\r\n          <span id=\"inspector-overall-badge\" class=\"status-badge status-badge--info\">READY</span>\r\n        </div>\r\n      </div>\r\n\r\n      <div class=\"inspector-layout\">\r\n        <div class=\"card inspector-viewer\">\r\n          <div class=\"inspector-toolbar\">\r\n            <div class=\"inspector-toolbar__group\">\r\n              <button type=\"button\" id=\"inspector-prev-page\" class=\"icon-btn\" aria-label=\"Previous page\"><i\r\n                  class=\"lucide-icon\" data-lucide=\"chevron-left\" aria-hidden=\"true\"></i></button>\r\n              <input type=\"number\" id=\"inspector-current-page\" class=\"page-input\" value=\"1\" min=\"1\" max=\"2\"\r\n                aria-label=\"Page number\">\r\n              <span style=\"font-size:0.8rem;color:var(--text-muted);\">of <strong\r\n                  id=\"inspector-total-pages\">2</strong></span>\r\n              <button type=\"button\" id=\"inspector-next-page\" class=\"icon-btn\" aria-label=\"Next page\"><i\r\n                  class=\"lucide-icon\" data-lucide=\"chevron-right\" aria-hidden=\"true\"></i></button>\r\n            </div>\r\n            <div class=\"inspector-toolbar__group\">\r\n              <button type=\"button\" id=\"inspector-zoom-out\" class=\"icon-btn\" aria-label=\"Zoom out\"><i\r\n                  class=\"lucide-icon\" data-lucide=\"zoom-out\" aria-hidden=\"true\"></i></button>\r\n              <select id=\"inspector-zoom-level\" class=\"select-input select-input--xs\" aria-label=\"Zoom level\">\r\n                <option value=\"0.5\">50%</option>\r\n                <option value=\"0.75\">75%</option>\r\n                <option value=\"1\" selected>100%</option>\r\n                <option value=\"1.25\">125%</option>\r\n                <option value=\"1.5\">150%</option>\r\n                <option value=\"2\">200%</option>\r\n                <option value=\"2.5\">250%</option>\r\n                <option value=\"3\">300%</option>\r\n                <option value=\"4\">400%</option>\r\n                <option value=\"5\">500%</option>\r\n                <option value=\"7.5\">750%</option>\r\n                <option value=\"10\">1000%</option>\r\n              </select>\r\n              <button type=\"button\" id=\"inspector-zoom-in\" class=\"icon-btn\" aria-label=\"Zoom in\"><i class=\"lucide-icon\"\r\n                  data-lucide=\"zoom-in\" aria-hidden=\"true\"></i></button>\r\n              <button type=\"button\" id=\"inspector-zoom-fit\" class=\"btn btn--ghost btn--xs\" title=\"Fit full page to viewer\">Fit</button>\r\n            </div>\r\n            <div class=\"inspector-toolbar__group\">\r\n              <button type=\"button\" id=\"inspector-toggle-circles\" class=\"btn btn--secondary btn--xs is-active\">Error\r\n                Circles</button>\r\n              <button type=\"button\" id=\"inspector-toggle-boxes\" class=\"btn btn--secondary btn--xs\">Boxes</button>\r\n              <div id=\"inspector-dl-wrap\" class=\"dc-dl-wrap\" hidden>\r\n                <button type=\"button\" id=\"inspector-download-file-btn\" class=\"btn btn--secondary btn--xs\"\r\n                  aria-haspopup=\"menu\" aria-expanded=\"false\">Download ▾</button>\r\n                <div id=\"inspector-download-menu\" class=\"dc-dl-menu\" role=\"menu\" hidden>\r\n                  <button type=\"button\" id=\"inspector-dl-original-btn\" class=\"dc-dl-item\" role=\"menuitem\">\r\n                    <span class=\"dc-dl-dot dc-dl-dot--clean\" aria-hidden=\"true\"></span>\r\n                    <span><strong>Without Errors (Original)</strong><small>Original file without red\r\n                        marks</small></span>\r\n                  </button>\r\n                  <div id=\"inspector-dl-err-section\" class=\"dc-dl-err-section\" hidden>\r\n                    <div class=\"dc-dl-err-head\">\r\n                      <span>Errors to include</span>\r\n                      <div style=\"display:flex;gap:4px;\">\r\n                        <button type=\"button\" id=\"inspector-dl-all-btn\" class=\"dc-dl-err-toggle\">All</button>\r\n                        <button type=\"button\" id=\"inspector-dl-none-btn\" class=\"dc-dl-err-toggle\">None</button>\r\n                      </div>\r\n                    </div>\r\n                    <div id=\"inspector-dl-err-list\" class=\"dc-dl-err-list\"></div>\r\n                  </div>\r\n                  <button type=\"button\" id=\"inspector-dl-with-errors-btn\" class=\"dc-dl-item\" role=\"menuitem\">\r\n                    <span class=\"dc-dl-dot dc-dl-dot--red\" aria-hidden=\"true\"></span>\r\n                    <span><strong id=\"inspector-dl-err-title\">Download With Errors</strong><small\r\n                        id=\"inspector-dl-err-sub\">Includes red circles/boxes &amp; badges</small></span>\r\n                  </button>\r\n                </div>\r\n              </div>\r\n              <a id=\"inspector-open-file-link\" href=\"#\" target=\"_blank\" class=\"btn btn--ghost btn--xs\"\r\n                hidden>Open File ↗</a>\r\n            </div>\r\n          </div>\r\n\r\n          <div id=\"inspector-error-bar\" class=\"insp-error-bar\" hidden>\r\n            <div id=\"inspector-err-pills\" class=\"insp-err-pills\"></div>\r\n            <div id=\"inspector-err-callout\" class=\"insp-err-callout\" hidden></div>\r\n          </div>\r\n\r\n          <div id=\"document-preview-viewport\" class=\"document-viewport\">\r\n            <div id=\"document-zoom-spacer\" class=\"document-zoom-spacer\">\r\n              <div id=\"document-canvas-stage\" class=\"document-stage\">\r\n              <div id=\"doc-real-media-wrap\" class=\"doc-real-media-wrap\" hidden>\r\n                <canvas id=\"doc-real-pdf-canvas\" class=\"doc-real-canvas\" hidden></canvas>\r\n                <img id=\"doc-real-img\" class=\"doc-real-img\" alt=\"Uploaded document preview\" hidden>\r\n                <pre id=\"doc-real-text-preview\" class=\"doc-real-text\" hidden></pre>\r\n              </div>\r\n              <div id=\"doc-fallback-surface\" class=\"document-page-surface\">\r\n                <div class=\"document-sheet\">\r\n                  <div class=\"document-sheet__header\">\r\n                    <div>\r\n                      <strong id=\"sheet-issuer-title\">NO DOCUMENT LOADED</strong>\r\n                      <p style=\"font-size:0.78rem;color:var(--text-muted);\">Uploaded Document Preview</p>\r\n                    </div>\r\n                    <span id=\"sheet-doc-ref\" class=\"mono-id\" style=\"text-align:right;\">—<br>Page <span\r\n                        id=\"sheet-page-label\">1 / 1</span></span>\r\n                  </div>\r\n                  <p><strong>Project:</strong> <span id=\"sheet-project-line\">Upload a project batch first</span></p>\r\n                  <div class=\"document-sheet__totals\">\r\n                    <span>Extracted Amount:</span>\r\n                    <strong id=\"sheet-total-line\">—</strong>\r\n                  </div>\r\n                  <div class=\"document-sheet__stamp\">\r\n                    <strong id=\"sheet-stamp-label\">—</strong>\r\n                    <span>Authority Name &amp; Designation</span>\r\n                  </div>\r\n                </div>\r\n              </div>\r\n\r\n              <div id=\"document-annotation-layer\" class=\"annotation-layer\"></div>\r\n            </div>\r\n            </div>\r\n          </div>\r\n\r\n          <div class=\"inspector-viewer__footer\">\r\n            <div>\r\n              <span style=\"margin-right:12px;\"><span class=\"legend-swatch legend-swatch--circle\"></span>Red Circle =\r\n                Flagged Error on Document</span>\r\n              <span><span class=\"legend-swatch legend-swatch--box\"></span>Red Box = Highlight Region</span>\r\n            </div>\r\n            <span id=\"inspector-ocr-footer-note\">AI &amp; OCR Confidence: Pending</span>\r\n          </div>\r\n        </div>\r\n\r\n        <div>\r\n          <div class=\"inspector-tabs\" role=\"tablist\">\r\n            <button type=\"button\" class=\"inspector-tab-btn is-active\" data-inspector-tab=\"issues\">Issues &amp;\r\n              Fix</button>\r\n            <button type=\"button\" class=\"inspector-tab-btn\" data-inspector-tab=\"extracted\">Extracted Info</button>\r\n            <button type=\"button\" class=\"inspector-tab-btn\" data-inspector-tab=\"markers\">Highlights</button>\r\n          </div>\r\n\r\n          <div id=\"inspector-tab-issues\" class=\"inspector-side-stack\" data-tab-panel=\"issues\">\r\n            <section class=\"card\">\r\n              <div class=\"card-header\">\r\n                <h2 class=\"card-title\">Errors Found</h2>\r\n                <div style=\"display:flex;align-items:center;gap:6px;flex-wrap:wrap;\">\r\n                  <button type=\"button\" id=\"inspector-highlight-all-btn\"\r\n                    class=\"btn btn--secondary btn--xs is-active\">Highlight All</button>\r\n                  <span id=\"inspector-issues-badge\" class=\"status-badge status-badge--failed\">FAILED</span>\r\n                </div>\r\n              </div>\r\n              <div id=\"inspector-issues-list\" class=\"inspector-side-stack\">\r\n                <div class=\"issue-card\">\r\n                  <strong>Quotation &amp; Invoice Amount Mismatch</strong>\r\n                  <p>Invoice total ($48,200.00) does not match Quotation ($45,000.00).</p>\r\n                  <button type=\"button\" class=\"btn btn--secondary btn--xs\" data-action=\"focus-annotation\"\r\n                    data-target=\"annotation-box-01\">Show Red Box</button>\r\n                </div>\r\n                <div class=\"issue-card\">\r\n                  <strong>Same-Day Timing Order Error</strong>\r\n                  <p>Dec 22 Invoice (10:15 AM) precedes Quotation (02:30 PM). Order must be Quotation → Invoice →\r\n                    Purchase.</p>\r\n                  <button type=\"button\" class=\"btn btn--secondary btn--xs\" data-action=\"focus-annotation\"\r\n                    data-target=\"annotation-circle-01\">Show Red Circle</button>\r\n                </div>\r\n              </div>\r\n            </section>\r\n\r\n            <section id=\"inspector-suggestion-card\" class=\"card suggestion-card\" hidden>\r\n              <div class=\"card-header\">\r\n                <h2 class=\"card-title\">Suggested Correction</h2>\r\n              </div>\r\n              <p id=\"suggested-correction-body\" style=\"font-size:0.84rem;color:var(--text-slate);margin-bottom:12px;\">\r\n                Upload a corrected Invoice matching the Quotation amount ($45,000.00) with a timestamp after Quotation\r\n                (Dec 22, 02:30 PM).\r\n              </p>\r\n              <div style=\"display:flex;gap:8px;flex-wrap:wrap;\">\r\n                <button type=\"button\" class=\"btn btn--primary btn--xs\" data-action=\"send-correction-request\">Notify\r\n                  Submitter</button>\r\n                <button type=\"button\" class=\"btn btn--secondary btn--xs\" data-action=\"accept-with-note\">Approve\r\n                  Override</button>\r\n              </div>\r\n            </section>\r\n          </div>\r\n\r\n          <div id=\"inspector-tab-extracted\" class=\"inspector-side-stack\" data-tab-panel=\"extracted\" hidden>\r\n            <section class=\"card\">\r\n              <div class=\"card-header\">\r\n                <h2 class=\"card-title\">AI Extracted Info</h2>\r\n                <span id=\"inspector-ocr-badge\" class=\"tag-chip tag-chip--blue\">95% OCR</span>\r\n              </div>\r\n              <dl class=\"kv-list\">\r\n                <div>\r\n                  <dt>Detected Type</dt>\r\n                  <dd id=\"ex-doc-type\">Invoice</dd>\r\n                </div>\r\n                <div>\r\n                  <dt>Reference No.</dt>\r\n                  <dd id=\"ex-ref-no\" class=\"mono-id\">INV-004</dd>\r\n                </div>\r\n                <div>\r\n                  <dt>Issuer</dt>\r\n                  <dd id=\"ex-issuer\">SolarBuild Contractors</dd>\r\n                </div>\r\n                <div>\r\n                  <dt>Date &amp; Time</dt>\r\n                  <dd id=\"ex-issue-date\" class=\"text-danger\">2026-12-22 10:15 AM</dd>\r\n                </div>\r\n                <div>\r\n                  <dt>Invoice Amount</dt>\r\n                  <dd id=\"ex-total-amount\" class=\"text-danger\">$48,200.00</dd>\r\n                </div>\r\n                <div>\r\n                  <dt>Quotation Amount</dt>\r\n                  <dd id=\"ex-expected-amount\" class=\"text-success\">$45,000.00</dd>\r\n                </div>\r\n                <div>\r\n                  <dt>Authority &amp; Designation</dt>\r\n                  <dd id=\"ex-authority-seal\">J. Miller — Site Supervisor</dd>\r\n                </div>\r\n                <div>\r\n                  <dt>Verified By Model</dt>\r\n                  <dd id=\"ex-model-used\" class=\"mono-id\">—</dd>\r\n                </div>\r\n              </dl>\r\n            </section>\r\n          </div>\r\n\r\n          <div id=\"inspector-tab-markers\" class=\"inspector-side-stack\" data-tab-panel=\"markers\" hidden>\r\n            <section class=\"card\">\r\n              <div class=\"card-header\">\r\n                <h2 class=\"card-title\">Document Highlights</h2>\r\n              </div>\r\n              <div id=\"inspector-highlights-list\" class=\"inspector-side-stack\"></div>\r\n            </section>\r\n          </div>\r\n\r\n      <!-- 5 Verification Rule Cards -->\r\n      <section class=\"card\" aria-labelledby=\"verification-results-heading\">\r\n        <div class=\"card-header\">\r\n          <div>\r\n            <h2 id=\"verification-results-heading\" class=\"card-title\">Document Verification Results</h2>\r\n            <p class=\"card-subtitle\">Automated AI checks applied to this document.</p>\r\n          </div>\r\n          <span id=\"inspector-results-badge\" class=\"status-badge status-badge--failed\">FAILED</span>\r\n        </div>\r\n        <div class=\"verification-checks-grid\">\r\n          <div id=\"check-mandatory-documents\" class=\"check-card\">\r\n            <div class=\"check-card__head\"><span>Mandatory Document Check</span><span\r\n                class=\"status-badge status-badge--passed\">PASSED</span></div>\r\n            <p>Classified as mandatory type Invoice; all 4 mandatory types exist in PRJ-01.</p>\r\n          </div>\r\n          <div id=\"check-authority-verification\" class=\"check-card\">\r\n            <div class=\"check-card__head\"><span>Authority &amp; Designation</span><span\r\n                class=\"status-badge status-badge--review\">NEEDS REVIEW</span></div>\r\n            <p>Authority \"J. Miller — Site Supervisor\" requires verification against approved authority list.</p>\r\n          </div>\r\n          <div id=\"check-amount-verification\" class=\"check-card\">\r\n            <div class=\"check-card__head\"><span>Amount (Quotation vs Invoice)</span><span\r\n                class=\"status-badge status-badge--failed\">FAILED</span></div>\r\n            <p>Invoice total ($48,200.00) does not match Quotation ($45,000.00).</p>\r\n          </div>\r\n          <div id=\"check-date-verification\" class=\"check-card\">\r\n            <div class=\"check-card__head\"><span>Dates &amp; Same-Day Timing</span><span\r\n                class=\"status-badge status-badge--failed\">FAILED</span></div>\r\n            <p>Order must be Quotation → Purchase Order → Invoice. Dec 22 10:15 AM precedes 02:30 PM.</p>\r\n          </div>\r\n          <div id=\"check-additional-checks\" class=\"check-card check-card--wide\">\r\n            <div class=\"check-card__head\"><span>OCR &amp; Quality Check</span><span\r\n                class=\"status-badge status-badge--passed\">PASSED</span></div>\r\n            <p>Extracted cleanly via AI &amp; OCR (95% confidence) with zero duplicate files.</p>\r\n          </div>\r\n        </div>\r\n      </section>\r\n        </div>\r\n      </div>\r\n    </section>\r\n\r\n    <!-- =======================================================================\r\n         VIEW 9: NOTIFICATIONS\r\n         ======================================================================= -->\r\n    <section id=\"view-notifications\" class=\"view-panel\" data-view=\"notifications\"\r\n      aria-labelledby=\"notifications-heading\" hidden>\r\n      <div class=\"view-header\">\r\n        <div>\r\n          <div class=\"eyebrow-row\">\r\n            <button type=\"button\" class=\"btn btn--ghost btn--xs\" data-nav-back=\"1\">← Back</button>\r\n          </div>\r\n          <h1 id=\"notifications-heading\" class=\"view-title\">Administrator Notifications</h1>\r\n          <p class=\"view-subtitle\">Failed projects and rule errors automatically notify the admin here for review.</p>\r\n        </div>\r\n        <button type=\"button\" id=\"btn-mark-all-read\" class=\"btn btn--secondary btn--sm\">Mark All Read</button>\r\n      </div>\r\n\r\n      <ul id=\"notifications-list\" class=\"notifications-feed\"></ul>\r\n    </section>\r\n\r\n    <div id=\"dc-recheck-popover\" class=\"dc-recheck-popover\" role=\"dialog\" aria-label=\"Recheck Project Options\" hidden>\r\n      <div class=\"dc-pop-head\">\r\n        <span id=\"dc-pop-title\" class=\"dc-pop-title\">Recheck Project</span>\r\n        <button type=\"button\" id=\"dc-pop-close-btn\" class=\"dc-pop-close\" aria-label=\"Close recheck menu\">&times;</button>\r\n      </div>\r\n      <div class=\"dc-pop-field\">\r\n        <label for=\"dc-popover-model-select\">Select AI Model</label>\r\n        <select id=\"dc-popover-model-select\" class=\"select-input select-input--sm\" data-model-sync=\"1\"></select>\r\n      </div>\r\n      <button type=\"button\" id=\"dc-pop-master-btn\" class=\"dc-pop-mode-btn dc-pop-mode-btn--master\">\r\n        <span class=\"dc-pop-mode-top\"><span>Master Recheck</span><span class=\"tag-chip tag-chip--blue\">Deep Micro</span></span>\r\n        <span class=\"dc-pop-mode-sub\">Finds micro errors too · Uses selected model (or High first on Auto)</span>\r\n      </button>\r\n      <button type=\"button\" id=\"dc-pop-fast-btn\" class=\"dc-pop-mode-btn\">\r\n        <span class=\"dc-pop-mode-top\"><span>Regular Recheck</span><span class=\"tag-chip\">Fast Regular</span></span>\r\n        <span class=\"dc-pop-mode-sub\">Standard document &amp; rule check · Uses selected model (or Capable Fast on Auto)</span>\r\n      </button>\r\n    </div>";

  function detectViewFromLocation() {
    const h = (window.location.hash || '').replace('#', '').trim();
    const valid = ['overview', 'projects', 'attention', 'documents', 'failed-documents', 'upload', 'project-detail', 'inspector', 'notifications', 'authorities', 'settings-rules', 'settings'];
    if (h && valid.includes(h) && h !== 'documents') return h;
    const p = (window.location.pathname || '').toLowerCase();
    if (p.endsWith('/projects.html') || p.endsWith('\\projects.html')) return 'projects';
    if (p.endsWith('/attention.html') || p.endsWith('\\attention.html')) return 'attention';
    if (p.endsWith('/settings.html') || p.endsWith('\\settings.html')) return 'settings';
    return 'overview';
  }

  function ensureSharedSubViews() {
    const main = document.getElementById('main-content');
    if (!main) return;
    if (document.getElementById('view-upload') && document.getElementById('view-inspector')) return;
    const wrap = document.createElement('div');
    wrap.innerHTML = SHARED_SUBVIEWS_HTML;
    while (wrap.firstElementChild) {
      const node = wrap.firstElementChild;
      if (node.id && !document.getElementById(node.id)) {
        main.appendChild(node);
      } else {
        node.remove();
      }
    }
  }

  async function ensureMenuPagesLoaded() {
    const main = document.getElementById('main-content');
    if (!main) return;
    if (window.location.protocol === 'file:') {
      if (!document.getElementById('view-overview') && !document.getElementById('view-projects') && !document.getElementById('view-attention') && !document.getElementById('view-settings')) {
        window.location.replace('overview.html' + (window.location.hash || ''));
      }
      return;
    }

    const order = ['overview', 'projects', 'attention', 'settings'];
    const missing = order.filter((k) => !document.getElementById('view-' + k));
    if (!missing.length) return;

    const parser = new DOMParser();
    const fetched = await Promise.all(missing.map(async (k) => {
      try {
        const res = await fetch(MENU_PAGE_MAP[k], { cache: 'no-cache' });
        if (!res.ok) return [k, null];
        const text = await res.text();
        const doc = parser.parseFromString(text, 'text/html');
        const sec = doc.getElementById('view-' + k);
        return [k, sec ? document.importNode(sec, true) : null];
      } catch {
        return [k, null];
      }
    }));

    const firstSubView = document.getElementById('view-documents') || main.firstElementChild;
    fetched.forEach(([, sec]) => {
      if (sec && !document.getElementById(sec.id)) {
        main.insertBefore(sec, firstSubView && firstSubView.parentNode === main ? firstSubView : null);
      }
    });
  }

  async function initDocCheckApp() {


      const NAV_MAP = {
        overview: 'nav-overview',
        projects: 'nav-projects',
        attention: 'nav-attention',
        documents: 'nav-projects',
        'failed-documents': 'nav-projects',
        upload: 'nav-projects',
        'project-detail': 'nav-projects',
        inspector: 'nav-projects',
        notifications: '',
        authorities: 'nav-settings',
        'settings-rules': 'nav-settings',
        settings: 'nav-settings'
      };

      let selectedGraphSeriesKey = 'all';
      let lastGraphSnapshot = null;

      let reviewedProjectIds = new Set();
      try {
        const rawRev = localStorage.getItem('doccheck-reviewed-projects');
        const arrRev = rawRev ? JSON.parse(rawRev) : [];
        if (Array.isArray(arrRev)) reviewedProjectIds = new Set(arrRev);
      } catch { }

      function saveReviewedProjects() {
        try { localStorage.setItem('doccheck-reviewed-projects', JSON.stringify(Array.from(reviewedProjectIds))); } catch { }
      }

      function isProjectReviewed(projectId) {
        return Boolean(projectId && reviewedProjectIds.has(projectId));
      }

      function markProjectReviewed(projectId, silent = false) {
        if (!projectId) return;
        reviewedProjectIds.add(projectId);
        saveReviewedProjects();
        liveNotifications.forEach((n) => {
          if (n.projectId === projectId) n.isRead = true;
        });
        if (window.DocCheckDB && window.DocCheckDB.isReady() && typeof window.DocCheckDB.markProjectNotificationsRead === 'function') {
          window.DocCheckDB.markProjectNotificationsRead(projectId).catch(() => {});
        }
        if (!silent) {
          renderDashboard();
          if (activeProjectId === projectId) loadProject(projectId);
        }
      }

      function clearProjectReviewed(projectId) {
        if (!projectId || !reviewedProjectIds.has(projectId)) return;
        reviewedProjectIds.delete(projectId);
        saveReviewedProjects();
      }

      const MANDATORY_TYPES = ['Quotation', 'Invoice', 'Purchase', 'Gatestamp'];

      const DEFAULT_AI_RULES = [
        {
          id: 'RULE-01',
          key: 'mandatory-4',
          title: 'All 4 Mandatory Documents Required',
          desc: 'Every project must include Quotation, Invoice, Purchase, and Gatestamp. If even 1 document is missing, automatically mark FAILED and notify admin for review.',
          severity: 'failed',
          active: true
        },
        {
          id: 'RULE-02',
          key: 'authority',
          title: 'Authority Name & Approved Designation',
          desc: 'Verify every signature name and designation matches the company Approved Authority List.',
          severity: 'failed',
          active: true
        },
        {
          id: 'RULE-03',
          key: 'amount',
          title: 'Quotation & Invoice Amount Match',
          desc: 'Invoice total amount must match Quotation total amount exactly.',
          severity: 'failed',
          active: true
        },
        {
          id: 'RULE-04',
          key: 'dates',
          title: 'Chronological Date & Same-Day Timing',
          desc: 'Check document order: Quotation -> Purchase Order -> Delivery / Gatestamp -> Tax Invoice, including same-day timestamps.',
          severity: 'failed',
          active: true
        },
        {
          id: 'RULE-05',
          key: 'notify-admin',
          title: 'Notify Admin & Queue Review on Any Failure',
          desc: 'Whenever any project or document is marked FAILED, trigger an admin notification and add to Attention Required.',
          severity: 'failed',
          active: true
        }
      ];

      function loadSavedRules() {
        try {
          const raw = localStorage.getItem('doccheck-ai-rules');
          if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) return parsed;
          }
        } catch { }
        return DEFAULT_AI_RULES.map((r) => ({ ...r }));
      }
      let aiRules = loadSavedRules();
      function saveAiRules() {
        try { localStorage.setItem('doccheck-ai-rules', JSON.stringify(aiRules)); } catch { }
      }

      let DEMO_PROJECTS = {};
      let DEMO_DOCS = {};
      let liveNotifications = [];

      function statusMeta(st) {
        if (st === 'passed') return { label: 'PASSED', cls: 'status-badge--passed', bar: 'bar--success' };
        if (st === 'failed') return { label: 'FAILED · REVIEW', cls: 'status-badge--failed', bar: 'bar--danger' };
        if (st === 'checking') return { label: 'CHECKING AI', cls: 'status-badge--info', bar: '' };
        if (st === 'pending') return { label: 'QUEUED', cls: 'status-badge--info', bar: '' };
        return { label: 'NEEDS REVIEW', cls: 'status-badge--review', bar: 'bar--warning' };
      }

      /* Pure state reader: displays only what AI (ai.js) or admin wrote to Supabase */
      function evaluateProject(p) {
        if (p.overrideApproved) {
          return {
            aiVerified: true,
            checking: false,
            status: 'passed',
            missingTypes: [],
            presentCount: MANDATORY_TYPES.length,
            failedDocsCount: 0,
            reviewDocsCount: 0,
            passedDocsCount: (p.docs || []).length,
            score: 100,
            adminNotified: false,
            caption: 'Approved by admin',
            note: 'Override approved by administrator.'
          };
        }
        const isRunning = activeVerifyInFlight.has(p.id) || (typeof aiBgJobs !== 'undefined' && aiBgJobs.has(p.id));
        const liveSnap = isRunning && typeof getAiJobSnapshot === 'function' ? getAiJobSnapshot(p.id) : null;

        if (!p.aiVerified) {
          return {
            aiVerified: false,
            checking: isRunning,
            status: isRunning ? 'checking' : 'pending',
            missingTypes: [],
            presentCount: 0,
            failedDocsCount: 0,
            reviewDocsCount: 0,
            passedDocsCount: 0,
            score: 0,
            adminNotified: false,
            caption: liveSnap ? liveSnap.shortLabel : (isRunning ? 'Checking AI...' : 'Queued for AI'),
            note: liveSnap ? liveSnap.detailText : (p.note || 'Uploaded to Supabase — preparing automatic AI verification.')
          };
        }
        const docs = Array.isArray(p.docs) ? p.docs : [];
        const uniqMissing = Array.from(new Set((Array.isArray(p.missingDocs) ? p.missingDocs : []).filter(Boolean)));
        const failedDocs = docs.filter((d) => d.status === 'failed');
        const reviewDocs = docs.filter((d) => d.status === 'needs-review');
        const passedDocs = docs.filter((d) => d.status === 'passed');
        const presentMandatory = new Set(docs.map((d) => d.type).filter((t) => MANDATORY_TYPES.includes(t)));
        const mandMissingCount = uniqMissing.filter((t) => MANDATORY_TYPES.includes(t)).length;
        const mandatoryRulePassed = Array.isArray(p.aiChecks) && p.aiChecks.some((c) => c && /mandatory|rule-01/i.test(`${c.title || ''} ${c.text || ''}`) && c.status === 'passed');
        const status = p.status || 'needs-review';
        let presentCount;
        if (mandMissingCount > 0) {
          presentCount = Math.max(0, MANDATORY_TYPES.length - mandMissingCount);
        } else if (status === 'passed' || mandatoryRulePassed) {
          presentCount = MANDATORY_TYPES.length;
        } else {
          presentCount = Math.max(0, Math.min(MANDATORY_TYPES.length, presentMandatory.size));
        }
        const score = typeof p.score === 'number' ? Math.max(0, Math.min(100, p.score)) : 0;

        return {
          aiVerified: true,
          checking: isRunning,
          status,
          missingTypes: uniqMissing,
          presentCount,
          failedDocsCount: failedDocs.length,
          reviewDocsCount: reviewDocs.length,
          passedDocsCount: passedDocs.length,
          score,
          adminNotified: status === 'failed' || status === 'needs-review',
          caption: liveSnap ? liveSnap.shortLabel : (status === 'passed' ? 'Verified by AI' : (p.note || 'AI verification complete')),
          note: p.note || ''
        };
      }

      function compareProjectsChrono(a, b) {
        const ta = a && a.submittedAt ? Date.parse(a.submittedAt) : NaN;
        const tb = b && b.submittedAt ? Date.parse(b.submittedAt) : NaN;
        if (!Number.isNaN(ta) && !Number.isNaN(tb) && ta !== tb) return ta - tb;
        const na = parseInt(String((a && a.id) || '').replace(/\D+/g, ''), 10);
        const nb = parseInt(String((b && b.id) || '').replace(/\D+/g, ''), 10);
        if (!Number.isNaN(na) && !Number.isNaN(nb) && na !== nb) return na - nb;
        return String((a && a.id) || '').localeCompare(String((b && b.id) || ''));
      }

      function computeProjectMetrics(p, ev) {
        const docs = Array.isArray(p && p.docs) ? p.docs : [];
        const totalFiles = docs.length;
        const passedFiles = p && p.overrideApproved ? totalFiles : ev.passedDocsCount;
        const failedFiles = p && p.overrideApproved ? 0 : ev.failedDocsCount;
        const reviewFiles = p && p.overrideApproved ? 0 : ev.reviewDocsCount;
        const failedOrReviewFiles = failedFiles + reviewFiles;
        const pendingFiles = (!ev.aiVerified || (p && p.overrideApproved)) ? 0 : docs.filter((d) => d.status === 'pending').length;
        const missingCount = (!ev.aiVerified || (p && p.overrideApproved)) ? 0 : ev.missingTypes.length;
        const totalExpected = totalFiles + missingCount;
        const docIssueCount = p && p.overrideApproved ? 0 : (failedOrReviewFiles + missingCount);
        const aiScorePct = (p && p.overrideApproved) ? 100 : (ev.aiVerified ? Math.max(0, Math.min(100, Math.round(ev.score))) : 0);
        const docPassPct = !ev.aiVerified
          ? 0
          : (totalExpected ? Math.round((passedFiles / totalExpected) * 100) : 0);
        const mandPct = ev.aiVerified ? Math.round((ev.presentCount / MANDATORY_TYPES.length) * 100) : 0;
        const mandFailPct = ev.aiVerified ? Math.max(0, 100 - mandPct) : 0;

        let docFailPct = 0;
        let problemPct = 0;
        let problemDetail = 'Waiting for AI check';

        if (!ev.aiVerified) {
          docFailPct = 0;
          problemPct = 0;
          problemDetail = 'Waiting for AI check';
        } else if (p && p.overrideApproved) {
          docFailPct = 0;
          problemPct = 0;
          problemDetail = 'Approved (0%)';
        } else if (docIssueCount > 0 && totalExpected > 0) {
          const allDecided = pendingFiles === 0 && (passedFiles + docIssueCount === totalExpected);
          docFailPct = allDecided ? Math.max(1, 100 - docPassPct) : Math.min(100, Math.round((docIssueCount / totalExpected) * 100));
          problemPct = docFailPct;
          const parts = [];
          if (failedOrReviewFiles) parts.push(`${failedOrReviewFiles} failed file${failedOrReviewFiles === 1 ? '' : 's'}`);
          if (missingCount) parts.push(`${missingCount} missing`);
          problemDetail = `${docIssueCount} of ${totalExpected} (${parts.join(', ')}) (${problemPct}%)`;
        } else if (ev.status === 'failed' || ev.status === 'needs-review') {
          const checks = Array.isArray(p.aiChecks) ? p.aiChecks : [];
          const badChecks = checks.filter((c) => c && (c.status === 'failed' || c.status === 'needs-review')).length;
          problemPct = (checks.length && badChecks > 0)
            ? Math.max(1, Math.round((badChecks / checks.length) * 100))
            : Math.max(1, 100 - aiScorePct);
          problemDetail = (checks.length && badChecks > 0)
            ? `${badChecks} of ${checks.length} rules flagged (${problemPct}%)`
            : `Rule check flagged (${problemPct}%)`;
        } else {
          problemPct = 0;
          problemDetail = 'No problems (0%)';
        }

        const docPassDetail = !ev.aiVerified
          ? `Waiting for AI (${totalFiles} file${totalFiles === 1 ? '' : 's'})`
          : (totalExpected ? `${passedFiles} of ${totalExpected} files passed (${docPassPct}%)` : '0 files');

        return {
          totalFiles,
          passedFiles,
          failedFiles,
          reviewFiles,
          failedOrReviewFiles,
          pendingFiles,
          missingCount,
          totalExpected,
          docIssueCount,
          aiScorePct,
          docPassPct,
          docFailPct,
          mandPct,
          mandFailPct,
          problemPct,
          problemDetail,
          docPassDetail
        };
      }

      function updateGraphFocusBanner(series, labels) {
        const banner = document.getElementById('graph-focus-banner');
        if (!banner) return;

        document.querySelectorAll('#graph-series-pills [data-graph-series]').forEach((btn) => {
          const key = btn.dataset.graphSeries;
          const active = selectedGraphSeriesKey === key;
          btn.classList.toggle('is-selected', active);
          btn.classList.toggle('is-dimmed', selectedGraphSeriesKey !== 'all' && key !== 'all' && !active);
        });

        if (!series || !series.length || !labels.length) {
          banner.innerHTML = `
            <div class="graph-focus-banner__main">
              <div class="graph-focus-banner__title">No project scores to show yet</div>
              <div class="graph-focus-banner__desc">Upload your first project to see simple % scores for how many files passed or failed.</div>
            </div>`;
          return;
        }

        if (selectedGraphSeriesKey === 'all') {
          const latestChips = series.map((s) => {
            const v = (s.overallPct !== undefined && s.overallPct !== null)
              ? s.overallPct
              : (s.values[s.values.length - 1] ?? 0);
            const vTxt = typeof v === 'number' ? `${v}%` : String(v);
            return `<span class="graph-kpi-chip"><span class="line-swatch" style="background:${s.color};"></span><span>${escapeHtml(s.label)}</span><strong>${escapeHtml(vTxt)}</strong></span>`;
          }).join('');
          banner.innerHTML = `
            <div class="graph-focus-banner__main">
              <div class="graph-focus-banner__title">All 4 lines shown (0% to 100% across ${labels.length} project${labels.length === 1 ? '' : 's'})</div>
              <div class="graph-focus-banner__desc">Tap any colored line on the graph—or any pill button above—to inspect each project's exact numbers.</div>
            </div>
            <div class="graph-focus-banner__stats">${latestChips}</div>`;
          return;
        }

        const sel = series.find((s) => s.key === selectedGraphSeriesKey) || series[0];
        const latestVal = sel.values[sel.values.length - 1] ?? 0;
        const prevVal = sel.values.length > 1 ? sel.values[sel.values.length - 2] : latestVal;
        const prevName = labels.length > 1 ? labels[labels.length - 2] : '';
        const stepDelta = latestVal - prevVal;
        const overallVal = (sel.overallPct !== undefined && sel.overallPct !== null) ? sel.overallPct : latestVal;
        const overallTxt = typeof overallVal === 'number' ? `${overallVal}%` : String(overallVal);

        let stepLabel = `${labels[labels.length - 1]}: ${latestVal}%`;
        if (sel.values.length > 1) {
          if (stepDelta > 0) stepLabel = `Latest ${labels[labels.length - 1]} went up +${stepDelta}% from ${prevName} (${prevVal}% → ${latestVal}%)`;
          else if (stepDelta < 0) stepLabel = `Latest ${labels[labels.length - 1]} dropped ${Math.abs(stepDelta)}% from ${prevName} (${prevVal}% → ${latestVal}%)`;
          else stepLabel = `Latest ${labels[labels.length - 1]} same as ${prevName} (${latestVal}%)`;
        }

        const trailHtml = labels.map((lbl, idx) => {
          const det = sel.details && sel.details[idx] ? sel.details[idx] : `${sel.values[idx]}%`;
          return `<div class="graph-trail-chip"><span class="graph-trail-chip__id">${escapeHtml(lbl)}</span><strong class="graph-trail-chip__val">${escapeHtml(det)}</strong></div>`;
        }).join('');

        banner.innerHTML = `
          <div class="graph-focus-banner__main">
            <div class="graph-focus-banner__title">
              <span class="line-swatch" style="background:${sel.color};"></span>
              <span>${escapeHtml(sel.label)}</span>
              <span class="tag-chip tag-chip--blue">Overall ${escapeHtml(overallTxt)}</span>
              <span class="graph-kpi-chip"><strong>${escapeHtml(stepLabel)}</strong></span>
            </div>
            <div class="graph-focus-banner__desc">${escapeHtml(sel.meaning)}</div>
            <div class="graph-trail-grid">${trailHtml}</div>
          </div>`;
      }

      function renderMultiLineGraph(svgId, labels, series) {
        const svg = document.getElementById(svgId);
        if (!svg) return;
        lastGraphSnapshot = { svgId, labels, series };

        const W = 920;
        const H = 300;
        const padL = 52;
        const padR = 54;
        const padT = 30;
        const padB = 34;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        const hasData = labels.length > 0;
        const safeLabels = hasData ? labels : ['Baseline', 'Awaiting Batch'];
        const maxVal = 100;
        const yTicks = [0, 25, 50, 75, 100];
        const xCount = safeLabels.length;
        const xAt = (i) => (xCount <= 1 ? padL + plotW / 2 : padL + (i / (xCount - 1)) * plotW);
        const yAt = (v) => padT + plotH - (Math.min(100, Math.max(0, Number(v) || 0)) / maxVal) * plotH;

        let out = '';
        yTicks.forEach((t) => {
          const y = yAt(t).toFixed(1);
          out += `<line class="line-grid-line" x1="${padL}" y1="${y}" x2="${W - padR}" y2="${y}"></line>`;
          out += `<text class="line-axis-text" x="${padL - 10}" y="${Number(y) + 4}" text-anchor="end">${t}%</text>`;
        });

        let lastAxisX = -Infinity;
        safeLabels.forEach((lbl, i) => {
          const x = xAt(i);
          const isEdge = i === 0 || i === xCount - 1;
          const xStep = xCount > 10 ? Math.ceil(xCount / 9) : 1;
          if (!isEdge && (i % xStep !== 0 || (x - lastAxisX) < 52 || (xAt(xCount - 1) - x) < 50)) return;
          lastAxisX = x;
          const anchor = xCount <= 1 ? 'middle' : (i === 0 ? 'start' : (i === xCount - 1 ? 'end' : 'middle'));
          out += `<text class="line-axis-text" x="${x.toFixed(1)}" y="${H - 10}" text-anchor="${anchor}">${escapeHtml(lbl)}</text>`;
        });

        if (!hasData) {
          selectedGraphSeriesKey = 'all';
          out += `<text x="${(padL + plotW / 2).toFixed(1)}" y="${(padT + plotH / 2).toFixed(1)}" text-anchor="middle" fill="var(--text-muted)" font-size="13" font-weight="600">No projects uploaded yet — submit a project to see verification % trends</text>`;
          svg.innerHTML = out;
          updateGraphFocusBanner(series, []);
          return;
        }

        // Order so focused series renders cleanly on top
        const orderedSeries = [...series].sort((a, b) => {
          const aSel = selectedGraphSeriesKey === a.key ? 1 : 0;
          const bSel = selectedGraphSeriesKey === b.key ? 1 : 0;
          return aSel - bSel;
        });

        const placedBoxes = [];
        const tryPlaceLabel = (x, y, text, anchor) => {
          const w = Math.max(24, String(text || '').length * 6.8 + 8);
          const h = 14;
          let x1 = x - w / 2;
          if (anchor === 'start') x1 = x - 2;
          else if (anchor === 'end') x1 = x - w + 2;
          x1 = Math.max(padL - 4, Math.min(W - padR + 4 - w, x1));
          const x2 = x1 + w;
          const yOffsets = y < padT + 26 ? [16, 28, -11] : [-12, 16, -24, 28, -36];
          for (const off of yOffsets) {
            const cy = y + off;
            const y1 = cy - h + 2;
            const y2 = cy + 2;
            if (y1 < 8 || y2 > padT + plotH + 4) continue;
            const collides = placedBoxes.some((b) => x1 < b.x2 && x2 > b.x1 && y1 < b.y2 && y2 > b.y1);
            if (!collides) {
              placedBoxes.push({ x1, y1, x2, y2 });
              return off;
            }
          }
          return null;
        };

        orderedSeries.forEach((s) => {
          const vals = s.values;
          const isFocused = selectedGraphSeriesKey === s.key;
          const isDimmed = selectedGraphSeriesKey !== 'all' && !isFocused;
          const pts = vals.map((v, i) => [xAt(i), yAt(v)]);
          const d = pts.length === 1
            ? `M${padL.toFixed(1)},${pts[0][1].toFixed(1)} L${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`
            : pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
          const dashAttr = s.dashed ? ' stroke-dasharray="7 5"' : '';

          if (isFocused && pts.length > 1) {
            const areaD = `${d} L${pts[pts.length - 1][0].toFixed(1)},${yAt(0).toFixed(1)} L${pts[0][0].toFixed(1)},${yAt(0).toFixed(1)} Z`;
            out += `<path d="${areaD}" fill="${s.color}" opacity="0.10" pointer-events="none"></path>`;
          }

          out += `<path class="line-series-path ${isFocused ? 'is-focused' : ''} ${isDimmed ? 'is-dimmed' : ''}" d="${d}" stroke="${s.color}"${dashAttr} data-graph-line="${escapeHtml(s.key)}"></path>`;
          out += `<path class="line-hit-path" d="${d}" data-graph-line="${escapeHtml(s.key)}"><title>${escapeHtml(s.label)} — Click to inspect % and counts</title></path>`;

          // Draw dots first, then place non-overlapping concise % labels (full details live cleanly in banner cards & hover tooltips)
          const labelCandidates = [];
          pts.forEach(([x, y], i) => {
            const val = vals[i];
            const prev = i > 0 ? vals[i - 1] : val;
            const delta = i > 0 ? val - prev : 0;
            const r = pts.length === 1 ? 6.2 : (isFocused ? 5.8 : 4.6);
            const det = s.details && s.details[i] ? s.details[i] : `${val}%`;
            const deltaPart = isFocused && i > 0 && delta !== 0 ? ` (${delta > 0 ? '+' : ''}${delta}%)` : '';
            const anchor = xCount <= 1 ? 'middle' : (i === 0 ? 'start' : (i === xCount - 1 ? 'end' : 'middle'));

            out += `<circle class="line-series-dot ${isDimmed ? 'is-dimmed' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${s.color}" data-graph-line="${escapeHtml(s.key)}"><title>${escapeHtml(s.label)} (${escapeHtml(safeLabels[i])}): ${escapeHtml(det)}${escapeHtml(deltaPart)}</title></circle>`;

            if (isDimmed) return;
            const wantLabel = isFocused || i === vals.length - 1 || (safeLabels.length <= 5);
            if (!wantLabel) return;
            const isPeak = i > 0 && i < vals.length - 1 && ((val >= prev && val > vals[i + 1]) || (val <= prev && val < vals[i + 1]));
            const priority = i === vals.length - 1 ? 0 : (i === 0 ? 1 : (isPeak ? 2 : 3 + i));
            labelCandidates.push({ i, x, y, anchor, text: `${val}%`, priority });
          });

          if (!isDimmed) {
            labelCandidates.sort((a, b) => a.priority - b.priority);
            labelCandidates.forEach((cand) => {
              const yOff = tryPlaceLabel(cand.x, cand.y, cand.text, cand.anchor);
              if (yOff === null) return;
              out += `<text class="line-point-label" x="${cand.x.toFixed(1)}" y="${(cand.y + yOff).toFixed(1)}" text-anchor="${cand.anchor}" fill="${s.color}">${escapeHtml(cand.text)}</text>`;
            });
          }
        });

        svg.innerHTML = out;
        updateGraphFocusBanner(series, safeLabels);
      }

      let authoritiesList = [
        { code: 'AUTH-01', name: 'R. Patel', designation: 'Procurement Director', approved: true },
        { code: 'AUTH-02', name: 'A. Brooks', designation: 'Finance Controller', approved: true },
        { code: 'AUTH-03', name: 'M. Chen', designation: 'Gate Security Supervisor', approved: true }
      ];

      function renderAuthorities() {
        const tbody = document.getElementById('authorities-tbody');
        const countEl = document.getElementById('settings-auth-tab-count');
        if (countEl) countEl.textContent = String(authoritiesList.length);
        if (!tbody) return;
        tbody.innerHTML = authoritiesList.map((a) => `
          <tr data-auth-code="${escapeHtml(a.code)}">
            <td><span class="mono-id">${escapeHtml(a.code)}</span></td>
            <td><strong>${escapeHtml(a.name)}</strong></td>
            <td>${escapeHtml(a.designation)}</td>
            <td><span class="status-badge ${a.approved ? 'status-badge--passed' : 'status-badge--failed'}">${a.approved ? 'Approved' : 'Paused'}</span></td>
            <td><button type="button" class="btn btn--ghost btn--xs" data-action="toggle-auth-status" data-auth-code="${escapeHtml(a.code)}">Toggle</button></td>
          </tr>
        `).join('');
        syncMobileTableLabels();
      }

      function syncMobileTableLabels() {
        document.querySelectorAll('table.data-table').forEach((tbl) => {
          const headers = Array.from(tbl.querySelectorAll('thead th')).map((th) => th.textContent.trim());
          tbl.querySelectorAll('tbody tr').forEach((tr) => {
            Array.from(tr.children).forEach((cell, idx) => {
              if (!cell.hasAttribute('colspan') && headers[idx]) {
                cell.setAttribute('data-label', headers[idx]);
              }
            });
          });
        });
      }

      function renderAiRules() {
        const list = document.getElementById('ai-rules-list');
        const activeCount = aiRules.filter((r) => r.active).length;
        const ovBtnCount = document.getElementById('overview-ai-rules-count');
        const tabCount = document.getElementById('settings-ai-rules-tab-count');
        const badgeCount = document.getElementById('ai-rules-count-badge');
        if (ovBtnCount) ovBtnCount.textContent = String(activeCount);
        if (tabCount) tabCount.textContent = String(activeCount);
        if (badgeCount) badgeCount.textContent = `${activeCount} Active`;
        if (!list) return;

        if (!aiRules.length) {
          list.innerHTML = '<div class="empty-state" style="padding:18px;text-align:center;color:var(--text-muted);">No AI verification rules configured. Add a rule above or click Restore Default Rules.</div>';
          return;
        }
        list.innerHTML = aiRules.map((r) => `
          <div class="ai-rule-card ${r.active ? '' : 'is-paused'}" data-rule-id="${escapeHtml(r.id)}">
            <div class="ai-rule-card__main">
              <div class="ai-rule-card__top">
                <span class="mono-id">${escapeHtml(r.id)}</span>
                <strong>${escapeHtml(r.title)}</strong>
                <span class="status-badge ${r.severity === 'failed' ? 'status-badge--failed' : 'status-badge--review'}">${r.severity === 'failed' ? 'AUTO-FAIL + Notify Admin' : 'REVIEW + Notify Admin'}</span>
                <span class="tag-chip ${r.active ? 'tag-chip--blue' : ''}">${r.active ? 'Active' : 'Paused'}</span>
              </div>
              <p class="ai-rule-card__desc">${escapeHtml(r.desc)}</p>
            </div>
            <div class="ai-rule-card__actions">
              <button type="button" class="btn btn--secondary btn--xs" data-rule-action="toggle" data-rule-id="${escapeHtml(r.id)}">${r.active ? 'Pause' : 'Enable'}</button>
              <button type="button" class="btn btn--ghost btn--xs" style="color:var(--red-ink);" data-rule-action="remove" data-rule-id="${escapeHtml(r.id)}">Remove</button>
            </div>
          </div>
        `).join('');
      }

      let activeProjectId = '';
      let activeDocId = '';

      const autoRetryAttempted = new Set();
      const activeVerifyInFlight = new Set();
      let autoVerifyLoopActive = false;

      const aiBgJobs = new Map();
      let aiBgFlash = null;
      let aiBgFlashTimer = null;
      let aiBgTickerId = null;

      function nowMonoMs() {
        return (typeof performance !== 'undefined' && typeof performance.now === 'function')
          ? performance.now()
          : Date.now();
      }

      function computeDocProfile(filesOrDocs) {
        const list = Array.isArray(filesOrDocs) ? filesOrDocs : [];
        const visualExts = new Set(['pdf', 'jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'tif', 'tiff', 'heic', 'heif', 'zip']);
        let visualCount = 0;
        let totalBytes = 0;
        let hadZip = false;
        list.forEach((item) => {
          const fname = String((item && (item.fileName || item.name)) || '');
          const fmt = String((item && item.format) || '').toLowerCase();
          const ext = (fname.includes('.') ? fname.split('.').pop() : fmt).toLowerCase();
          if (ext === 'zip' || fmt === 'zip') hadZip = true;
          if (visualExts.has(ext) || visualExts.has(fmt)) visualCount += 1;
          if (item && typeof item.size === 'number') totalBytes += item.size;
        });
        return {
          fileCount: list.length || 1,
          visualCount,
          totalBytes,
          hadZip
        };
      }

      function getAiJobSnapshot(projectCode) {
        const job = aiBgJobs.get(projectCode);
        if (!job) return null;
        const elapsedMs = Math.max(0, nowMonoMs() - job.startedMono);
        const elapsedSec = elapsedMs / 1000;
        const etaMs = Math.max(1000, job.etaSec * 1000);

        let pct;
        if (typeof job.exactProgressPct === 'number') {
          pct = job.exactProgressPct;
        } else {
          const baseStart = job.floorPct || 8;
          if (elapsedMs < etaMs) {
            pct = baseStart + (elapsedMs / etaMs) * (91 - baseStart);
          } else {
            const overSec = (elapsedMs - etaMs) / 1000;
            pct = 91 + 6 * (1 - Math.exp(-overSec / 10));
          }
        }
        pct = Math.max(job.lastPct || 8, Math.min(97, Math.round(pct)));
        job.lastPct = pct;

        const batchTag = job.batchLabel ? `${job.batchLabel} · ` : '';
        if (elapsedMs < etaMs) {
          const rawLeft = Math.max(1, Math.ceil((etaMs - elapsedMs) / 1000));
          const left = typeof job.lastLeftSec === 'number' ? Math.min(job.lastLeftSec, rawLeft) : rawLeft;
          job.lastLeftSec = left;
          return {
            projectCode: job.projectCode,
            name: job.name,
            fileCount: job.fileCount,
            pct,
            etaLeftSec: left,
            shortLabel: `${left}s`,
            pillText: `${batchTag}${job.projectCode} · ${left}s`,
            detailText: `${job.phase || 'AI checking'} (${job.fileCount} file${job.fileCount === 1 ? '' : 's'}) — ${left}s left`
          };
        }

        const secTotal = Math.max(job.etaSec, Math.floor(elapsedSec));
        const overSec = Math.max(1, Math.floor(elapsedSec - job.etaSec));
        return {
          projectCode: job.projectCode,
          name: job.name,
          fileCount: job.fileCount,
          pct,
          etaLeftSec: 0,
          shortLabel: `+${overSec}s`,
          pillText: `${batchTag}${job.projectCode} · +${overSec}s`,
          detailText: `Finishing AI check (${secTotal}s elapsed)...`
        };
      }

      function renderNavbarAiPill() {
        const navPillEl = document.getElementById('navPill');
        const pill = document.getElementById('nav-ai-pill');
        const txt = document.getElementById('nav-ai-pill-text');
        const fill = document.getElementById('nav-ai-pill-fill');
        const edgeBar = document.getElementById('nav-edge-timeline');
        const edgeFill = document.getElementById('nav-edge-timeline-fill');
        if (pill) pill.classList.remove('is-done-pass', 'is-done-fail', 'is-done-review');
        if (edgeBar) edgeBar.classList.remove('is-done-pass', 'is-done-fail', 'is-done-review');
        if (navPillEl && navPillEl.classList) navPillEl.classList.remove('is-ai-active');
        if (document.body && document.body.classList) document.body.classList.remove('is-nav-ai-active');

        if (aiBgJobs.size > 0) {
          const allKeys = Array.from(aiBgJobs.keys());
          const projectKeys = allKeys.filter((k) => k !== 'UPLOAD');
          const primaryKey = projectKeys[0] || allKeys[0];
          const snap = getAiJobSnapshot(primaryKey);
          const countPrefix = projectKeys.length > 1 ? `${projectKeys.length} · ` : '';
          const pct = snap ? snap.pct : 20;

          if (pill && txt && fill) {
            if (primaryKey === 'UPLOAD') {
              pill.hidden = true;
              pill.dataset.jobProject = '';
            } else {
              pill.hidden = false;
              pill.dataset.jobProject = primaryKey;
              txt.textContent = snap ? `${countPrefix}${snap.pillText}` : primaryKey;
              fill.style.width = `${pct}%`;
            }
          }
          if (edgeBar && edgeFill) {
            edgeBar.hidden = false;
            edgeFill.style.width = `${pct}%`;
          }
          return;
        }

        if (aiBgFlash) {
          const stCls = aiBgFlash.status === 'PASSED'
            ? 'is-done-pass'
            : (aiBgFlash.status === 'FAILED' ? 'is-done-fail' : 'is-done-review');
          const stShort = aiBgFlash.status === 'PASSED' ? '✓ Pass' : (aiBgFlash.status === 'FAILED' ? '✕ Fail' : '! Review');
          const isMobileScreen = typeof window !== 'undefined' && window.innerWidth <= 640;
          if (pill && txt && fill) {
            if (isMobileScreen || aiBgFlash.projectCode === 'UPLOAD') {
              pill.hidden = true;
              pill.dataset.jobProject = '';
            } else {
              pill.hidden = false;
              pill.dataset.jobProject = aiBgFlash.projectCode || '';
              pill.classList.add(stCls);
              txt.textContent = `${aiBgFlash.projectCode} · ${stShort}`;
              fill.style.width = '100%';
            }
          }
          if (edgeBar && edgeFill) {
            edgeBar.hidden = false;
            edgeBar.classList.add(stCls);
            edgeFill.style.width = '100%';
          }
          return;
        }

        if (pill) {
          pill.hidden = true;
          pill.dataset.jobProject = '';
        }
        if (edgeBar && edgeFill) {
          edgeBar.hidden = true;
          edgeFill.style.width = '0%';
        }
      }

      function tickAiProgressUi() {
        renderNavbarAiPill();

        aiBgJobs.forEach((job, pid) => {
          const snap = getAiJobSnapshot(pid);
          if (!snap) return;
          document.querySelectorAll(`[data-ai-live-chip="${CSS.escape(pid)}"]`).forEach((el) => {
            el.textContent = `Checking ${snap.shortLabel}`;
          });
          document.querySelectorAll(`[data-ai-live-eta="${CSS.escape(pid)}"]`).forEach((el) => {
            el.textContent = snap.detailText;
          });
          document.querySelectorAll(`[data-ai-live-score="${CSS.escape(pid)}"]`).forEach((el) => {
            el.textContent = `~${snap.etaLeftSec > 0 ? `${snap.etaLeftSec}s` : 'Soon'}`;
          });
          document.querySelectorAll(`[data-ai-live-bar="${CSS.escape(pid)}"]`).forEach((el) => {
            if (el.tagName === 'PROGRESS') el.value = snap.pct;
            else el.style.width = `${snap.pct}%`;
          });
          if (lastUploadedProjectCode === pid) {
            const upBar = document.getElementById('upload-overall-progress');
            const upBadge = document.getElementById('upload-progress-badge');
            const upStatus = document.getElementById('upload-progress-status');
            if (upBar) upBar.value = Math.max(10, snap.pct);
            if (upBadge) {
              upBadge.className = 'status-badge status-badge--info';
              upBadge.textContent = snap.etaLeftSec > 0 ? `${snap.etaLeftSec}s left` : `AI ${snap.shortLabel}`;
            }
            if (upStatus) upStatus.textContent = `${pid}: ${snap.detailText}`;
          }
        });
      }

      function startAiJob(projectCode, { name, fileCount, modelId, phase, fileMeta, floorPct, exactProgressPct, batchLabel } = {}) {
        if (!projectCode) return;
        if (aiBgFlashTimer) { clearTimeout(aiBgFlashTimer); aiBgFlashTimer = null; }
        aiBgFlash = null;
        const pRef = DEMO_PROJECTS[projectCode];
        const profile = fileMeta || computeDocProfile(pRef && Array.isArray(pRef.docs) ? pRef.docs : Array.from({ length: fileCount || 1 }));
        const count = fileCount || profile.fileCount || 1;
        let etaSec;
        if (projectCode === 'UPLOAD') {
          const mb = (profile.totalBytes || 0) / (1024 * 1024);
          etaSec = Math.max(2, Math.round(1 + count * 0.45 + mb * 0.9));
        } else {
          etaSec = (window.DocCheckAI && typeof window.DocCheckAI.estimateVerifySeconds === 'function')
            ? window.DocCheckAI.estimateVerifySeconds({ ...profile, fileCount: count }, modelId)
            : Math.max(5, Math.round(4.2 + (profile.visualCount || count) * 3.1));
        }
        aiBgJobs.set(projectCode, {
          projectCode,
          name: name || (pRef && pRef.name) || projectCode,
          fileCount: count,
          fileMeta: profile,
          modelId: modelId || 'auto',
          phase: phase || 'AI checking rules',
          batchLabel: batchLabel || '',
          floorPct: typeof floorPct === 'number' ? floorPct : 8,
          lastPct: typeof floorPct === 'number' ? floorPct : 8,
          exactProgressPct: typeof exactProgressPct === 'number' ? exactProgressPct : null,
          lastLeftSec: etaSec,
          startedMono: nowMonoMs(),
          etaSec
        });
        activeVerifyInFlight.add(projectCode);
        if (!aiBgTickerId) {
          aiBgTickerId = setInterval(tickAiProgressUi, 200);
        }
        tickAiProgressUi();
      }

      function finishAiJob(projectCode, { status, name, error, statusText } = {}) {
        if (!projectCode) return;
        const prevJob = aiBgJobs.get(projectCode);
        const flashName = name || (prevJob && prevJob.name) || (DEMO_PROJECTS[projectCode] && DEMO_PROJECTS[projectCode].name) || '';
        aiBgJobs.delete(projectCode);
        activeVerifyInFlight.delete(projectCode);
        if (aiBgJobs.size === 0 && aiBgTickerId) {
          clearInterval(aiBgTickerId);
          aiBgTickerId = null;
        }
        if (lastUploadedProjectCode === projectCode) {
          const upBar = document.getElementById('upload-overall-progress');
          const upBadge = document.getElementById('upload-progress-badge');
          const upStatus = document.getElementById('upload-progress-status');
          const stUpper = String(status || 'NEEDS REVIEW').toUpperCase();
          if (upBar) upBar.value = 100;
          if (upBadge) {
            upBadge.className = `status-badge ${error ? 'status-badge--review' : (stUpper === 'PASSED' ? 'status-badge--passed' : (stUpper === 'FAILED' ? 'status-badge--failed' : 'status-badge--review'))}`;
            upBadge.textContent = error && statusText && /429|limit|quota/i.test(statusText) ? 'Limit (429)' : stUpper;
          }
          if (upStatus && statusText) {
            upStatus.textContent = statusText;
          } else if (upStatus && status) {
            upStatus.textContent = `${projectCode}: ${stUpper}`;
          }
        }
        if (status) {
          aiBgFlash = { projectCode, name: flashName, status: String(status).toUpperCase(), error: Boolean(error) };
          if (aiBgFlashTimer) clearTimeout(aiBgFlashTimer);
          aiBgFlashTimer = setTimeout(() => {
            aiBgFlash = null;
            renderNavbarAiPill();
          }, 6000);
        }
        tickAiProgressUi();
      }

      const navAiPillBtn = document.getElementById('nav-ai-pill');
      if (navAiPillBtn) {
        navAiPillBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (aiBgJobs.size > 1) {
            setNavNotificationsOpen(true);
            return;
          }
          const pid = navAiPillBtn.dataset.jobProject;
          if (pid && DEMO_PROJECTS[pid]) {
            switchView('project-detail', { projectId: pid });
          } else {
            setNavNotificationsOpen(true);
          }
        });
      }

      let activeSyncPromise = null;
      let queuedResync = false;
      let syncCounter = 0;

      async function autoVerifyPendingProjects() {
        if (autoVerifyLoopActive || !window.DocCheckAI || typeof window.DocCheckAI.verifyProject !== 'function') return;
        const pending = Object.values(DEMO_PROJECTS).filter((p) => (
          p && Array.isArray(p.docs) && p.docs.length > 0 && !p.aiVerified && !p.overrideApproved
          && !autoRetryAttempted.has(p.id) && !activeVerifyInFlight.has(p.id)
        ));
        if (!pending.length) return;
        autoVerifyLoopActive = true;
        try {
          for (const p of pending) {
            autoRetryAttempted.add(p.id);
            const pMeta = computeDocProfile(p.docs);
            startAiJob(p.id, { name: p.name, fileCount: p.docs.length, fileMeta: pMeta, phase: 'Auto AI verification' });
            renderDashboard();
            let resolvedSt = 'NEEDS REVIEW';
            try {
              const out = await window.DocCheckAI.verifyProject(p.id, undefined, pMeta);
              const outSt = out && out.result && out.result.project_status;
              const mLabel = out && out.modelUsed ? ` (${out.modelUsed})` : '';
              await syncFromSupabase(false);
              const syncedP = DEMO_PROJECTS[p.id];
              const syncedEv = syncedP ? evaluateProject(syncedP) : null;
              resolvedSt = (outSt && ['PASSED', 'FAILED', 'NEEDS REVIEW'].includes(outSt))
                ? outSt
                : (syncedEv ? (syncedEv.status === 'passed' ? 'PASSED' : (syncedEv.status === 'failed' ? 'FAILED' : 'NEEDS REVIEW')) : 'NEEDS REVIEW');
              finishAiJob(p.id, { status: resolvedSt });
              showToast(`${p.id} verified automatically: ${resolvedSt}${mLabel}`);
            } catch (err) {
              finishAiJob(p.id, { status: 'NEEDS REVIEW', error: true });
              console.warn(`Auto-verify failed for ${p.id}:`, err && err.message ? err.message : err);
            }
            await syncFromSupabase(false);
          }
        } finally {
          autoVerifyLoopActive = false;
        }
      }

      async function syncFromSupabase(showFailToast) {
        if (!window.DocCheckDB || !window.DocCheckDB.isReady()) return false;
        if (activeSyncPromise) {
          queuedResync = true;
          return activeSyncPromise;
        }
        activeSyncPromise = (async () => {
          let ok = false;
          do {
            queuedResync = false;
            const seq = ++syncCounter;
            try {
              const data = await window.DocCheckDB.fetchAll();
              if (seq !== syncCounter) continue;
              DEMO_PROJECTS = data.projectsMap || {};
              DEMO_DOCS = data.docsMap || {};
              liveNotifications = Array.isArray(data.notifications) ? data.notifications : [];
              const projKeys = Object.keys(DEMO_PROJECTS);
              const docKeys = Object.keys(DEMO_DOCS);
              if (!DEMO_PROJECTS[activeProjectId]) activeProjectId = projKeys[0] || '';
              if (!DEMO_DOCS[activeDocId]) activeDocId = docKeys[0] || '';
              if (data.authorities.length > 0) authoritiesList = data.authorities;
              if (data.aiRules.length > 0) {
                aiRules = data.aiRules;
                saveAiRules();
              }
              renderAiRules();
              renderAuthorities();
              renderDashboard();
              loadProject(activeProjectId);
              loadDoc(activeDocId);
              autoVerifyPendingProjects();
              ok = true;
            } catch (err) {
              console.warn('Supabase sync failed:', err && err.message ? err.message : err);
              if (showFailToast) showToast('Supabase connection error — check network.');
              ok = false;
            }
          } while (queuedResync);
          return ok;
        })();
        try {
          return await activeSyncPromise;
        } finally {
          activeSyncPromise = null;
        }
      }

      function initIcons() {
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
          window.lucide.createIcons();
          return;
        }
        const svgs = {
          'bell': '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
          'grip-vertical': '<circle cx="9" cy="12" r="1"/><circle cx="9" cy="5" r="1"/><circle cx="9" cy="19" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="15" cy="5" r="1"/><circle cx="15" cy="19" r="1"/>',
          'layout-panel-left': '<rect width="7" height="18" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/>',
          'sun': '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
          'moon': '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
          'monitor': '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>',
          'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
          'inbox': '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
          'files': '<path d="M20 7h-3a2 2 0 0 1-2-2V2"/><path d="M9 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h7l4 4v10a2 2 0 0 1-2 2Z"/><path d="M3 7.6v12.8A1.6 1.6 0 0 0 4.6 22h9.8"/>',
          'file-check-2': '<path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="m3 15 2 2 4-4"/>',
          'file-minus': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M9 15h6"/>',
          'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
          'menu': '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
          'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
          'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
          'cloud-upload': '<path d="M4 14.9A7 7 0 1 1 15.7 8h1.8a4.5 4.5 0 0 1 2.5 8.2"/><path d="M12 12v9"/><path d="m16 16-4-4-4 4"/>',
          'trash-2': '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
          'rotate-cw': '<path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/>',
          'check-circle-2': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
          'x-circle': '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6"/><path d="m9 9 6 6"/>',
          'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
          'alert-circle': '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
          'chevron-left': '<path d="m15 18-6-6 6-6"/>',
          'chevron-right': '<path d="m9 18 6-6-6-6"/>',
          'zoom-out': '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>',
          'zoom-in': '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
          'eye': '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
          'file-warning': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>'
        };
        document.querySelectorAll('i[data-lucide]').forEach((el) => {
          if (el.querySelector('svg')) return;
          const p = svgs[el.getAttribute('data-lucide')] || '<circle cx="12" cy="12" r="7"/>';
          el.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
        });
      }

      function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
      }

      function showToast(msg) {
        const region = document.getElementById('app-toast-region');
        const el = document.createElement('div');
        el.className = 'toast';
        el.textContent = msg;
        region.appendChild(el);
        setTimeout(() => el.remove(), 3000);
      }

      function renderDashboard() {
        const list = Object.values(DEMO_PROJECTS)
          .sort((a, b) => compareProjectsChrono(b, a))
          .map((p) => ({ p, ev: evaluateProject(p) }));
        const totalProjects = list.length;
        const passedProjects = list.filter((x) => x.ev.status === 'passed').length;
        const failedProjects = list.filter((x) => x.ev.status === 'failed').length;
        const reviewOrPendingProjects = Math.max(0, totalProjects - passedProjects - failedProjects);

        let docsReceived = 0;
        let docsPassed = 0;
        let docsFailed = 0;
        let docsMissing = 0;
        let verifiedProjCount = 0;
        let verifiedScoreSum = 0;
        let verifiedExpectedFiles = 0;
        let verifiedPassedFiles = 0;
        let verifiedIssueFiles = 0;
        let verifiedPendingFiles = 0;
        let verifiedProblemPctSum = 0;
        const allDocRows = [];

        list.forEach(({ p, ev }) => {
          const pm = computeProjectMetrics(p, ev);
          docsReceived += pm.totalFiles;
          docsPassed += pm.passedFiles;
          docsFailed += pm.failedFiles;
          docsMissing += pm.missingCount;
          if (ev.aiVerified) {
            verifiedProjCount += 1;
            verifiedScoreSum += pm.aiScorePct;
            verifiedExpectedFiles += pm.totalExpected;
            verifiedPassedFiles += pm.passedFiles;
            verifiedIssueFiles += pm.docIssueCount;
            verifiedPendingFiles += pm.pendingFiles;
            verifiedProblemPctSum += pm.problemPct;
          }
          p.docs.forEach((d) => {
            const st = p.overrideApproved ? 'passed' : d.status;
            allDocRows.push({ project: p, doc: d, status: st });
          });
        });

        [['kpi-total-projects', totalProjects], ['kpi-projects-passed', passedProjects], ['kpi-projects-failed', failedProjects], ['kpi-admin-review', reviewOrPendingProjects], ['kpi-total-docs', docsReceived], ['kpi-docs-passed', docsPassed], ['kpi-docs-failed', docsFailed], ['kpi-missing-mandatory', docsMissing]].forEach(([kId, val]) => { const el = document.getElementById(kId); if (el) el.textContent = String(val); });

        const projPassOverallPct = totalProjects ? Math.round((passedProjects / totalProjects) * 100) : 0;
        const summaryPill = document.getElementById('overview-graph-summary-pill');
        if (summaryPill) summaryPill.textContent = `${passedProjects}/${totalProjects} Projects Passed (${projPassOverallPct}%) · ${docsReceived} Files`;

        // Single Big Unified Percentage & Counts Graph (0% - 100%), sorted strictly oldest -> newest
        const chrono = [...list].sort((a, b) => compareProjectsChrono(a.p, b.p));
        const lineLabels = [];
        const aiScoreVals = []; const aiScoreDetails = [];
        const docPassPctVals = []; const docPassPctDetails = [];
        const overallCleanVals = []; const overallCleanDetails = [];
        const alertPctVals = []; const alertPctDetails = [];

        let runTotalProjects = 0;
        let runPassedProjects = 0;
        chrono.forEach(({ p, ev }) => {
          const pm = computeProjectMetrics(p, ev);

          runTotalProjects += 1;
          if (p.overrideApproved || ev.status === 'passed') runPassedProjects += 1;
          const cumPct = runTotalProjects ? Math.round((runPassedProjects / runTotalProjects) * 100) : 0;

          const aiLabelSt = ev.aiVerified
            ? (p.overrideApproved ? 'Approved' : (ev.status === 'passed' ? 'Passed' : (ev.status === 'failed' ? 'Failed' : 'Review')))
            : 'Waiting AI';

          lineLabels.push(p.id);
          aiScoreVals.push(pm.aiScorePct);
          aiScoreDetails.push(`${pm.aiScorePct}% (${aiLabelSt})`);
          docPassPctVals.push(pm.docPassPct);
          docPassPctDetails.push(pm.docPassDetail);
          overallCleanVals.push(cumPct);
          overallCleanDetails.push(`${runPassedProjects} of ${runTotalProjects} projects passed (${cumPct}%)`);
          alertPctVals.push(pm.problemPct);
          alertPctDetails.push(pm.problemDetail);
        });

        const overallAiScorePct = verifiedProjCount
          ? Math.round(verifiedScoreSum / verifiedProjCount)
          : (totalProjects ? 'Wait' : null);
        const overallDocsPassPct = verifiedExpectedFiles
          ? Math.round((verifiedPassedFiles / verifiedExpectedFiles) * 100)
          : (totalProjects ? 'Wait' : null);
        const overallProjPassPct = totalProjects ? projPassOverallPct : null;
        let overallProblemPct = totalProjects ? 'Wait' : null;
        if (verifiedProjCount) {
          if (verifiedIssueFiles > 0 && verifiedExpectedFiles > 0) {
            const allVerifiedResolved = verifiedPendingFiles === 0 && (verifiedPassedFiles + verifiedIssueFiles === verifiedExpectedFiles);
            overallProblemPct = allVerifiedResolved
              ? Math.max(1, 100 - (typeof overallDocsPassPct === 'number' ? overallDocsPassPct : 0))
              : Math.min(100, Math.round((verifiedIssueFiles / verifiedExpectedFiles) * 100));
          } else {
            overallProblemPct = Math.round(verifiedProblemPctSum / verifiedProjCount);
          }
        }

        const setLegPct = (id, pctVal) => {
          const el = document.getElementById(id);
          if (!el) return;
          if (pctVal === null || pctVal === undefined) el.textContent = '—';
          else if (typeof pctVal === 'number') el.textContent = `${pctVal}%`;
          else el.textContent = String(pctVal);
        };
        setLegPct('legend-ai-score-pct', overallAiScorePct);
        setLegPct('legend-docs-pass-pct', overallDocsPassPct);
        setLegPct('legend-overall-clean-pct', overallProjPassPct);
        setLegPct('legend-alert-pct', overallProblemPct);

        renderMultiLineGraph('overview-main-graph-svg', lineLabels, [
          {
            key: 'ai-score',
            label: 'Project Score %',
            color: '#2563EB',
            overallPct: overallAiScorePct,
            values: aiScoreVals,
            details: aiScoreDetails,
            meaning: 'Shows each project’s check score out of 100%. The pill shows the overall average score across checked projects.'
          },
          {
            key: 'docs-pass-pct',
            label: 'Files Passed %',
            color: '#10B981',
            overallPct: overallDocsPassPct,
            values: docPassPctVals,
            details: docPassPctDetails,
            meaning: 'Shows what % of expected files passed (uploaded + any missing mandatory files). Together with Problems Found %, both add up to 100%.'
          },
          {
            key: 'overall-clean-pct',
            label: 'Projects Passed %',
            color: '#06B6D4',
            overallPct: overallProjPassPct,
            values: overallCleanVals,
            details: overallCleanDetails,
            meaning: 'Shows what % of all projects passed up to each point—matching the top summary count.'
          },
          {
            key: 'alert-pct',
            label: 'Problems Found %',
            color: '#EF4444',
            dashed: true,
            overallPct: overallProblemPct,
            values: alertPctVals,
            details: alertPctDetails,
            meaning: 'Shows what % of each project had failed files, missing mandatory docs, or flagged rule checks. 0% means zero mistakes!'
          }
        ]);

        const barsWrap = document.getElementById('chart-mandatory-bars');
        if (barsWrap) {
          const verifiedList = list.filter(({ ev }) => ev.aiVerified);
          barsWrap.innerHTML = MANDATORY_TYPES.map((type) => {
            if (!verifiedList.length) {
              return `<div class="mandatory-mini-pill"><strong>${type}</strong><span>${list.length ? 'Pending AI' : '0 / 0'}</span></div>`;
            }
            let passC = 0;
            let failC = 0;
            let missN = 0;
            verifiedList.forEach(({ p, ev }) => {
              if (p.overrideApproved) {
                passC++;
                return;
              }
              const docsOfType = (p.docs || []).filter((d) => d.type === type);
              const mandatoryRulePassed = Array.isArray(p.aiChecks) && p.aiChecks.some((c) => c && /mandatory|rule-01/i.test(`${c.title || ''} ${c.text || ''}`) && c.status === 'passed');
              if (ev.missingTypes.includes(type)) {
                missN++;
              } else if (docsOfType.length === 0) {
                if (ev.status === 'passed' || mandatoryRulePassed) passC++;
                else missN++;
              } else if (docsOfType.some((d) => d.status === 'failed' || d.status === 'needs-review')) {
                failC++;
              } else if (docsOfType.every((d) => d.status === 'passed')) {
                passC++;
              } else {
                failC++;
              }
            });
            const totalV = verifiedList.length;
            const hasIssues = failC > 0 || missN > 0;
            const note = `${passC}/${totalV} OK${failC ? ` · ${failC} Fail` : ''}${missN ? ` · ${missN} Miss` : ''}`;
            return `<div class="mandatory-mini-pill"><strong>${type}</strong><span class="${hasIssues ? 'text-danger' : 'text-success'}">${note}</span></div>`;
          }).join('');
        }

        function getProjectSearchMeta(p) {
          const candidates = [];
          const parts = [
            p.id,
            p.name,
            p.clientName,
            p.submitterType,
            p.note,
            p.amountPair,
            p.authority
          ];
          (p.docs || []).forEach((d) => {
            if (d.fileName) candidates.push(d.fileName);
            if (d.storagePath) {
              const tail = String(d.storagePath).split('/').pop().replace(/^\d+_\d+_/, '');
              if (tail && tail !== d.fileName) candidates.push(tail);
            }
            parts.push(d.id, d.fileName, d.type, d.format, d.storagePath, d.summary);
            const detail = DEMO_DOCS[d.id];
            if (detail) {
              parts.push(detail.issuer, detail.refNo, detail.total, detail.seal, detail.date, detail.fix);
              (detail.annotations || []).forEach((a) => parts.push(a.label));
            }
          });
          if (typeof liveNotifications !== 'undefined' && Array.isArray(liveNotifications)) {
            liveNotifications.forEach((n) => {
              if (n && n.projectId === p.id) {
                parts.push(n.title, n.message);
                const zipHits = String(n.message || '').match(/[\w.\-\/]+\.(?:zip|pdf|png|jpg|jpeg|docx|xlsx|pptx|csv|txt)\b/gi) || [];
                zipHits.forEach((z) => candidates.push(z));
              }
            });
          }
          const uniqCandidates = [...new Set(candidates.map((c) => String(c || '').trim()).filter(Boolean))];
          const blob = parts.filter(Boolean).join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
          return { blob, candidates: uniqCandidates };
        }

        function buildMiniProjectCard({ p, ev, withCheckbox, inspectDoc }) {
          const m = statusMeta(ev.status);
          const pm = computeProjectMetrics(p, ev);
          const totalFiles = pm.totalFiles;
          const passedFiles = pm.passedFiles;
          const failedOrReviewFiles = pm.failedOrReviewFiles;
          const missingCount = pm.missingCount;
          const totalExpected = pm.totalExpected;
          const scorePassPct = !ev.aiVerified ? 0 : (p.overrideApproved ? 100 : pm.aiScorePct);
          const scoreFailPct = !ev.aiVerified ? 0 : Math.max(0, 100 - scorePassPct);
          const jobSnap = ev.checking ? getAiJobSnapshot(p.id) : null;
          const statusShort = ev.checking
            ? `Checking ${jobSnap ? jobSnap.shortLabel : ev.caption}`
            : (ev.status === 'passed'
              ? '✓ Pass'
              : (ev.status === 'failed' ? '✕ Fail' : (ev.aiVerified ? '! Review' : 'Queued')));
          const badgeCls = ev.checking ? 'status-badge--info' : m.cls;
          const isChecked = withCheckbox && selectedProjectIds.has(p.id);
          const metaLine = ev.checking
            ? (jobSnap ? `${p.id} · ${jobSnap.detailText}` : `${p.id} · ${totalFiles} file${totalFiles === 1 ? '' : 's'} · AI running (${ev.caption})`)
            : (!ev.aiVerified
              ? `${p.id} · ${totalFiles} file${totalFiles === 1 ? '' : 's'} · Queued`
              : `${p.id} · ${passedFiles}/${totalExpected} passed · ${ev.score}%`);
          const sMeta = getProjectSearchMeta(p);

          return `<article class="project-card project-card--clickable ${isChecked ? 'is-selected' : ''}" data-status="${ev.status}" data-project-id="${p.id}" data-search="${escapeHtml(sMeta.blob)}" data-files="${escapeHtml(sMeta.candidates.join(' | '))}" data-view-target="project-detail" tabindex="0">
              <div class="project-row-main">
                ${withCheckbox ? `<label class="proj-select-wrap" title="Select ${escapeHtml(p.id)}"><input type="checkbox" class="proj-select-cb" data-select-project="${p.id}" ${isChecked ? 'checked' : ''} aria-label="Select ${escapeHtml(p.name)}"></label>` : ''}
                <div class="project-row-center">
                  <div class="project-row-title-line">
                    <span class="project-row-title">${escapeHtml(p.name)}</span>
                    <span class="status-badge ${badgeCls}" style="padding:2px 7px;font-size:0.68rem;" ${ev.checking ? `data-ai-live-chip="${escapeHtml(p.id)}"` : ''}>${statusShort}</span>
                  </div>
                  <div class="project-row-sub" ${ev.checking ? `data-ai-live-eta="${escapeHtml(p.id)}"` : ''}>${escapeHtml(metaLine)}</div>
                  <div class="project-card__match" hidden></div>
                  <div class="measure-track" style="height:4px;margin-top:3px;">
                    <div class="measure-fill--pass" style="width:${scorePassPct}%;"></div><div class="measure-fill--fail" style="width:${scoreFailPct}%;"></div>
                    ${ev.checking ? `<div class="measure-fill--progress" style="width:${jobSnap ? jobSnap.pct : 10}%;" data-ai-live-bar="${escapeHtml(p.id)}"></div>` : ''}
                  </div>
                </div>
                <div class="project-row-actions">
                  <button type="button" class="icon-btn icon-btn--sm" data-toggle-card-details="1" aria-expanded="false" aria-label="Details" title="Show details">▾</button>
                  <button type="button" class="icon-btn icon-btn--sm" data-recheck-project="${p.id}" aria-label="Recheck ${escapeHtml(p.name)} with AI" title="Recheck with AI"><i class="lucide-icon" data-lucide="rotate-cw"></i></button>
                  <button type="button" class="btn ${ev.status === 'failed' ? 'btn--primary' : 'btn--secondary'} btn--xs" data-view-target="project-detail" data-project-id="${p.id}">${ev.status === 'failed' || ev.status === 'needs-review' ? 'Review' : 'Open'}</button>
                  <button type="button" class="icon-btn icon-btn--danger icon-btn--sm" data-delete-project="${p.id}" aria-label="Delete ${escapeHtml(p.name)}" title="Delete project"><i class="lucide-icon" data-lucide="trash-2"></i></button>
                </div>
              </div>

              <div class="project-card__details" hidden>
                <p class="project-card__desc">${escapeHtml(ev.note)}</p>
                <div class="measure-pills">
                  <span class="measure-pill--pass">✓ ${passedFiles} Passed</span>
                  ${failedOrReviewFiles ? `<span class="measure-pill--fail">✕ ${failedOrReviewFiles} Failed</span>` : ''}
                  ${missingCount ? `<span class="measure-pill--fail">✕ ${missingCount} Missed</span>` : ''}
                  ${!ev.aiVerified ? `<span class="measure-pill--muted">Waiting for AI</span>` : ''}
                  <span class="measure-pill--muted">${escapeHtml(p.clientName)} · ${p.submitted}</span>
                  ${inspectDoc ? `<button type="button" class="btn btn--secondary btn--xs" data-view-target="inspector" data-project-id="${p.id}" data-document-id="${inspectDoc.id}">Inspect Docs</button>` : ''}
                </div>
                <div class="project-card__stats">
                  <div><strong class="${passedFiles === totalExpected && totalExpected > 0 ? 'text-success' : ''}">${passedFiles} / ${totalExpected}</strong>Passed / Total</div>
                  <div><strong class="${(failedOrReviewFiles + missingCount) ? 'text-danger' : ''}">${failedOrReviewFiles + missingCount}</strong>Failed / Missed</div>
                  <div><strong>${ev.aiVerified ? `${ev.score}%` : 'Pending'}</strong>AI Score</div>
                </div>
              </div>
            </article>`;
        }

        function buildMiniDocCard({ project, doc, status, reason, isMissing, missingTypes }) {
          if (isMissing) {
            const missLabel = missingTypes.join(', ');
            return `<article class="project-card project-card--clickable" data-status="failed" data-project-id="${project.id}" data-view-target="project-detail" tabindex="0">
              <div class="project-row-main">
                <div class="project-row-center">
                  <div class="project-row-title-line">
                    <span class="project-row-title">Missing: ${escapeHtml(missLabel)}</span>
                    <span class="status-badge status-badge--failed" style="padding:2px 7px;font-size:0.68rem;">✕ Miss</span>
                  </div>
                  <div class="project-row-sub">${escapeHtml(project.name)} (${project.id}) · Mandatory Doc</div>
                  <div class="measure-track" style="height:3px;margin-top:2px;"><div class="measure-fill--fail" style="width:100%;"></div></div>
                </div>
                <div class="project-row-actions">
                  <button type="button" class="icon-btn icon-btn--sm" data-toggle-card-details="1" aria-expanded="false" aria-label="Details" title="Show details">▾</button>
                  <button type="button" class="btn btn--secondary btn--xs" data-doc-action="add-missing" data-project-code="${escapeHtml(project.id)}" data-doc-type="${escapeHtml(missLabel)}">Upload</button>
                  <button type="button" class="btn btn--primary btn--xs" data-view-target="project-detail" data-project-id="${project.id}">Review</button>
                </div>
              </div>
              <div class="project-card__details" hidden>
                <p class="project-card__desc">${escapeHtml(reason || 'Missing mandatory document flagged by AI.')}</p>
              </div>
            </article>`;
          }
          const m = statusMeta(status);
          const canInspect = Boolean(DEMO_DOCS[doc.id]);
          const statusShort = status === 'passed' ? '✓ Pass' : (status === 'failed' ? '✕ Fail' : (status === 'pending' ? 'Wait' : '! Review'));
          const barCls = status === 'passed' ? 'measure-fill--pass' : (status === 'failed' ? 'measure-fill--fail' : 'measure-fill--warn');
          const barW = status === 'pending' ? 0 : 100;
          const docSearchBlob = [
            doc.id, doc.fileName, doc.type, doc.format, doc.storagePath, doc.summary,
            project.id, project.name, project.clientName, project.note
          ].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim().toLowerCase();
          return `<article class="project-card project-card--clickable" data-status="${status}" data-project-id="${project.id}" ${canInspect ? `data-document-id="${doc.id}"` : ''} data-search="${escapeHtml(docSearchBlob)}" data-view-target="${canInspect ? 'inspector' : 'project-detail'}" tabindex="0">
            <div class="project-row-main">
              <div class="project-row-center">
                <div class="project-row-title-line">
                  <span class="project-row-title">${escapeHtml(doc.fileName)}</span>
                  <span class="status-badge ${m.cls}" style="padding:2px 7px;font-size:0.68rem;">${statusShort}</span>
                </div>
                <div class="project-row-sub">${escapeHtml(doc.type)} · ${escapeHtml(project.name)} (${project.id})</div>
                <div class="measure-track" style="height:3px;margin-top:2px;"><div class="${barCls}" style="width:${barW}%;"></div></div>
              </div>
              <div class="project-row-actions">
                <button type="button" class="icon-btn icon-btn--sm" data-toggle-card-details="1" aria-expanded="false" aria-label="Details" title="Show details">▾</button>
                <button type="button" class="icon-btn icon-btn--sm" data-recheck-project="${escapeHtml(project.id)}" aria-label="Recheck ${escapeHtml(project.name)} with AI" title="Recheck options"><i class="lucide-icon" data-lucide="rotate-cw"></i></button>
                <button type="button" class="btn ${status === 'failed' ? 'btn--primary' : 'btn--secondary'} btn--xs" data-view-target="${canInspect ? 'inspector' : 'project-detail'}" data-project-id="${project.id}" ${canInspect ? `data-document-id="${doc.id}"` : ''}>${canInspect ? 'Inspect' : 'Open'}</button>
                <button type="button" class="btn btn--secondary btn--xs" data-doc-action="replace" data-project-code="${escapeHtml(project.id)}" data-doc-code="${escapeHtml(doc.id)}">Replace</button>
              </div>
            </div>
            <div class="project-card__details" hidden>
              <p class="project-card__desc">${escapeHtml(reason || doc.summary || 'Waiting for AI verification.')}</p>
              <div class="measure-pills">
                <span class="measure-pill--muted">${escapeHtml(doc.id)} · ${escapeHtml(doc.format)}</span>
                <button type="button" class="btn btn--secondary btn--xs" data-view-target="project-detail" data-project-id="${project.id}">Open Project</button>
              </div>
            </div>
          </article>`;
        }

        // Overview Incoming Projects (Max Minimal Cards)
        const ovTbody = document.getElementById('recent-projects-tbody');
        if (ovTbody) {
          ovTbody.innerHTML = list.length
            ? list.map(({ p, ev }) => {
              const inspectDoc = p.docs.find((d) => d.status === 'failed' && DEMO_DOCS[d.id]) || p.docs.find((d) => DEMO_DOCS[d.id]);
              return buildMiniProjectCard({ p, ev, withCheckbox: false, inspectDoc });
            }).join('')
            : '<div style="grid-column:1 / -1;text-align:center;color:var(--text-muted);padding:26px;">No projects uploaded yet. Click <strong>+ Submit Project</strong> to add your first batch.</div>';
        }

        // Extreme Minimal Modern Project List (Works identically & cleanly on both PC and Mobile — multi-select + side Delete + expandable Details ▾)
        const projGrid = document.getElementById('projects-grid');
        if (projGrid) {
          projGrid.innerHTML = list.length
            ? list.map(({ p, ev }) => buildMiniProjectCard({ p, ev, withCheckbox: true, inspectDoc: null })).join('')
            : '<div style="grid-column:1 / -1;text-align:center;color:var(--text-muted);padding:28px;">No projects uploaded yet. Submit a project to begin verification.</div>';
        }

        // Attention Items (Max Minimal Cards — clicking opens Project Details to inspect individual files)
        const alertItems = [];
        list.forEach(({ p, ev }) => {
          if (!ev.aiVerified || p.overrideApproved) return;
          if (ev.status !== 'failed' && ev.status !== 'needs-review') return;
          const failFiles = p.docs.filter((d) => d.status === 'failed');
          const revFiles = p.docs.filter((d) => d.status === 'needs-review');
          const parts = [];
          if (ev.missingTypes.length) parts.push(`Missing: ${ev.missingTypes.join(', ')}`);
          if (failFiles.length) parts.push(`${failFiles.length} failed file${failFiles.length > 1 ? 's' : ''}`);
          if (revFiles.length) parts.push(`${revFiles.length} review needed`);
          const detailLine = parts.length ? parts.join(' · ') : (ev.note || 'Admin review required.');

          alertItems.push({
            severity: ev.status === 'failed' ? 'failed' : 'review',
            tag: ev.status === 'failed' ? '✕ Fail' : '! Review',
            projName: p.name,
            summaryLine: `${p.id} · ${detailLine}`,
            fullNote: ev.note || detailLine,
            text: `<strong>${escapeHtml(p.name)}</strong> <span class="mono-id">(${p.id})</span> — ${escapeHtml(detailLine)}`,
            target: 'project-detail',
            projectId: p.id,
            docId: '',
            btnText: ev.status === 'failed' ? 'Review' : 'Open',
            time: p.submitted || 'Recent'
          });
        });

        function buildMiniAlertCard(a, withCheckbox) {
          const isChecked = withCheckbox && a.projectId && selectedProjectIds.has(a.projectId);
          const projRef = a.projectId ? DEMO_PROJECTS[a.projectId] : null;
          const projEv = projRef ? evaluateProject(projRef) : null;
          const isChecking = Boolean(projEv && projEv.checking);
          const jobSnap = isChecking ? getAiJobSnapshot(a.projectId) : null;
          const badgeCls = isChecking ? 'status-badge--info' : (a.severity === 'review' ? 'status-badge--review' : 'status-badge--failed');
          const chipLabel = isChecking ? `Checking ${jobSnap ? jobSnap.shortLabel : projEv.caption}` : a.tag;
          const subText = isChecking && jobSnap ? `${a.projectId} · ${jobSnap.detailText}` : a.summaryLine;
          const alertPassPct = projEv && projEv.aiVerified ? Math.max(0, Math.min(100, Math.round(projEv.score))) : 0;
          const alertFailPct = projEv && projEv.aiVerified ? Math.max(0, 100 - alertPassPct) : 100;
          const sMeta = projRef ? getProjectSearchMeta(projRef) : { blob: `${a.projName} ${a.summaryLine} ${a.fullNote}`.toLowerCase(), candidates: [] };
          return `<article class="project-card project-card--clickable ${isChecked ? 'is-selected' : ''}" data-severity="${a.severity}" data-project-id="${a.projectId}" data-search="${escapeHtml(sMeta.blob)}" data-files="${escapeHtml(sMeta.candidates.join(' | '))}" data-view-target="${a.target}" tabindex="0">
            <div class="project-row-main">
              ${withCheckbox && a.projectId ? `<label class="proj-select-wrap" title="Select ${escapeHtml(a.projectId)}"><input type="checkbox" class="proj-select-cb" data-select-project="${a.projectId}" ${isChecked ? 'checked' : ''} aria-label="Select ${escapeHtml(a.projName)}"></label>` : ''}
              <div class="project-row-center">
                <div class="project-row-title-line">
                  <span class="project-row-title">${escapeHtml(a.projName)}</span>
                  <span class="status-badge ${badgeCls}" style="padding:2px 7px;font-size:0.68rem;" ${isChecking ? `data-ai-live-chip="${escapeHtml(a.projectId)}"` : ''}>${chipLabel}</span>
                </div>
                <div class="project-row-sub" ${isChecking ? `data-ai-live-eta="${escapeHtml(a.projectId)}"` : ''}>${escapeHtml(subText)}</div>
                <div class="project-card__match" hidden></div>
                <div class="measure-track" style="height:4px;margin-top:3px;">
                  <div class="measure-fill--pass" style="width:${alertPassPct}%;"></div><div class="measure-fill--fail" style="width:${alertFailPct}%;"></div>
                  ${isChecking ? `<div class="measure-fill--progress" style="width:${jobSnap ? jobSnap.pct : 10}%;" data-ai-live-bar="${escapeHtml(a.projectId)}"></div>` : ''}
                </div>
              </div>
              <div class="project-row-actions">
                <button type="button" class="icon-btn icon-btn--sm" data-toggle-card-details="1" aria-expanded="false" aria-label="Details" title="Show details">▾</button>
                ${a.projectId ? `<button type="button" class="icon-btn icon-btn--sm" data-recheck-project="${a.projectId}" aria-label="Recheck ${escapeHtml(a.projName)} with AI" title="Recheck with AI"><i class="lucide-icon" data-lucide="rotate-cw"></i></button>` : ''}
                <button type="button" class="btn ${a.severity === 'failed' ? 'btn--primary' : 'btn--secondary'} btn--xs" data-view-target="${a.target}" data-project-id="${a.projectId}">${a.btnText}</button>
                ${a.projectId ? `<button type="button" class="icon-btn icon-btn--danger icon-btn--sm" data-delete-project="${a.projectId}" aria-label="Delete project" title="Delete project"><i class="lucide-icon" data-lucide="trash-2"></i></button>` : ''}
              </div>
            </div>
            <div class="project-card__details" hidden>
              <p class="project-card__desc">${escapeHtml(a.fullNote)}</p>
            </div>
          </article>`;
        }

        const ovAttList = document.getElementById('overview-attention-list');
        if (ovAttList) {
          ovAttList.innerHTML = alertItems.slice(0, 4).map((a) => buildMiniAlertCard(a, false)).join('')
            || '<p style="font-size:0.84rem;color:var(--text-muted);grid-column:1 / -1;">No issues requiring admin review.</p>';
        }
        const ovAttSection = document.getElementById('overview-attention-section');
        const ovAttBadge = document.getElementById('attention-spotlight-badge');
        if (ovAttSection) ovAttSection.classList.toggle('is-clean', alertItems.length === 0);
        if (ovAttBadge) {
          ovAttBadge.textContent = alertItems.length ? `${alertItems.length} Action Required` : 'All Clear';
          ovAttBadge.className = alertItems.length ? 'status-badge status-badge--failed' : 'tag-chip tag-chip--blue';
        }
        const ovAttSub = document.getElementById('overview-attention-subtitle');
        if (ovAttSub) ovAttSub.textContent = alertItems.length
          ? `${alertItems.length} failed/review alert(s) notified to admin`
          : 'No flagged mistakes — failed or missing mandatory docs will appear highlighted here.';

        const fullAttList = document.getElementById('attention-queue-list');
        if (fullAttList) {
          fullAttList.innerHTML = alertItems.map((a) => buildMiniAlertCard(a, true)).join('')
            || '<div style="grid-column:1 / -1;text-align:center;color:var(--text-muted);padding:26px;">No active alerts.</div>';
        }
        syncBulkBarsUI();

        // Submitted Documents & Failed Documents (Max Minimal Cards)
        const docsTbody = document.getElementById('documents-tbody');
        if (docsTbody) {
          docsTbody.innerHTML = allDocRows.length
            ? allDocRows.map(({ project, doc, status }) => buildMiniDocCard({ project, doc, status, reason: doc.summary })).join('')
            : '<div style="grid-column:1 / -1;text-align:center;color:var(--text-muted);padding:24px;">No documents uploaded yet.</div>';
        }

        const failedTbody = document.getElementById('failed-docs-tbody');
        if (failedTbody) {
          const failedCards = [
            ...allDocRows.filter((r) => r.status === 'failed').map(({ project, doc }) =>
              buildMiniDocCard({ project, doc, status: 'failed', reason: doc.summary })
            ),
            ...list.filter(({ ev }) => ev.aiVerified && ev.missingTypes.length > 0).map(({ p, ev }) =>
              buildMiniDocCard({ project: p, isMissing: true, missingTypes: ev.missingTypes, reason: `Missing mandatory doc(s): ${ev.missingTypes.join(', ')}` })
            )
          ];
          failedTbody.innerHTML = failedCards.join('')
            || '<div style="grid-column:1 / -1;text-align:center;color:var(--text-muted);padding:24px;">No failed documents.</div>';
        }

        // Notifications Feed (Strictly scoped to existing non-deleted projects; reviewed/approved/read clear cleanly)
        let feedEntries = [];
        if (liveNotifications.length) {
          const seenProjects = new Set();
          liveNotifications.forEach((n) => {
            if (!n || !n.projectId || !DEMO_PROJECTS[n.projectId]) return;
            if (seenProjects.has(n.projectId)) return;
            seenProjects.add(n.projectId);
            const projObj = DEMO_PROJECTS[n.projectId];
            const projEv = evaluateProject(projObj);
            if (!projEv) return;
            const effectiveSev = projEv.status === 'failed' ? 'failed' : (projEv.status === 'passed' ? 'passed' : 'review');
            const sevLabel = effectiveSev === 'failed' ? 'FAILED' : (effectiveSev === 'passed' ? 'PASSED' : 'REVIEW');
            const isReviewedOrApproved = Boolean(projObj.overrideApproved || isProjectReviewed(n.projectId));
            const needsAdminClick = (effectiveSev === 'failed' || effectiveSev === 'review') && !isReviewedOrApproved;
            const isUnread = needsAdminClick || (!n.isRead && effectiveSev !== 'passed' && !isReviewedOrApproved);

            feedEntries.push({
              dbId: n.dbId || '',
              severity: effectiveSev,
              tag: `${sevLabel} · ${projObj.name} (${projObj.id})`,
              text: escapeHtml(projObj.note || n.message || ''),
              target: 'project-detail',
              projectId: projObj.id,
              docId: '',
              btnText: needsAdminClick ? 'Click & Review' : 'Open Project',
              time: n.createdAt ? new Date(n.createdAt).toLocaleString() : 'Just now',
              unread: isUnread,
              urgentRed: needsAdminClick,
              reviewed: isReviewedOrApproved
            });
          });
        } else {
          feedEntries = alertItems.map((a) => {
            const urgent = !isProjectReviewed(a.projectId);
            return { ...a, dbId: '', unread: urgent, urgentRed: urgent, reviewed: !urgent, btnText: urgent ? 'Click & Review' : 'Open Project' };
          });
        }

        const urgentRedCount = alertItems.filter((a) => !isProjectReviewed(a.projectId)).length;
        const activeBellEntries = feedEntries.filter((x) => x.unread || x.urgentRed);
        const unreadTotal = Math.max(urgentRedCount, activeBellEntries.length);
        const bellBtnEl = document.getElementById('topbar-notifications-btn');
        const bellBadgeEl = document.getElementById('topbar-notification-badge');
        if (bellBtnEl) bellBtnEl.classList.toggle('is-urgent-red', urgentRedCount > 0);
        if (bellBadgeEl) {
          bellBadgeEl.textContent = String(urgentRedCount > 0 ? urgentRedCount : unreadTotal);
          bellBadgeEl.hidden = (urgentRedCount === 0 && unreadTotal === 0);
          bellBadgeEl.classList.toggle('is-urgent-red', urgentRedCount > 0);
        }
        document.querySelectorAll('[data-badge-count="attention"]').forEach((el) => {
          el.textContent = String(urgentRedCount);
          el.classList.toggle('is-urgent-red', urgentRedCount > 0);
        });

        const runningJobs = Array.from(aiBgJobs.keys()).map((pid) => getAiJobSnapshot(pid)).filter(Boolean);
        const runningNotifHtml = runningJobs.map((snap) => `
          <li class="card notification-item is-unread" style="border-color:var(--blue-border);background:var(--blue-soft);">
            <span class="notification-icon" style="background:rgba(37,99,235,0.14);color:var(--blue-primary);"><i class="lucide-icon" data-lucide="rotate-cw"></i></span>
            <div style="flex:1;min-width:0;">
              <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:0.88rem;">
                <strong>AI CHECKING · ${escapeHtml(snap.name)} (${escapeHtml(snap.projectCode)})</strong>
                <span class="tag-chip tag-chip--blue" data-ai-live-chip="${escapeHtml(snap.projectCode)}">Checking ${escapeHtml(snap.shortLabel)}</span>
              </div>
              <p style="font-size:0.82rem;color:var(--text-navy);" data-ai-live-eta="${escapeHtml(snap.projectCode)}">${escapeHtml(snap.detailText)}</p>
              <div class="nav-ai-mini-bar"><span style="width:${snap.pct}%;" data-ai-live-bar="${escapeHtml(snap.projectCode)}"></span></div>
            </div>
            <button type="button" class="btn btn--secondary btn--xs" data-view-target="project-detail" data-project-id="${escapeHtml(snap.projectCode)}">Open</button>
          </li>
        `).join('');

        const notifList = document.getElementById('notifications-list');
        if (notifList) {
          notifList.innerHTML = (runningNotifHtml || feedEntries.length)
            ? runningNotifHtml + feedEntries.map((a) => `
                <li class="card notification-item ${a.unread ? 'is-unread' : ''} ${a.urgentRed ? 'is-urgent-red' : ''}">
                  <span class="notification-icon ${a.severity === 'failed' ? 'notification-icon--danger' : (a.severity === 'passed' ? 'notification-icon--success' : 'notification-icon--warning')}"><i class="lucide-icon" data-lucide="${a.severity === 'failed' ? 'alert-circle' : (a.severity === 'passed' ? 'check-circle-2' : 'file-warning')}"></i></span>
                  <div style="flex:1;min-width:0;">
                    <div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;font-size:0.88rem;">
                      <strong>${escapeHtml(a.tag)}</strong>
                      <span style="font-size:0.75rem;color:var(--text-muted);">${escapeHtml(a.time)}${a.urgentRed ? ' · Needs Review' : (a.reviewed ? ' · Reviewed ✓' : '')}</span>
                    </div>
                    <p style="font-size:0.82rem;color:var(--text-muted);">${a.text}</p>
                  </div>
                  <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
                    <button type="button" class="btn ${a.urgentRed ? 'btn--primary' : 'btn--secondary'} btn--xs" data-view-target="${a.target}" ${a.projectId ? `data-project-id="${a.projectId}"` : ''} ${a.docId ? `data-document-id="${a.docId}"` : ''}>${a.btnText}</button>
                    ${a.dbId ? `<button type="button" class="icon-btn icon-btn--danger icon-btn--sm" data-dismiss-notif="${escapeHtml(a.dbId)}" data-notif-proj="${escapeHtml(a.projectId)}" aria-label="Delete notification" title="Delete notification"><i class="lucide-icon" data-lucide="trash-2"></i></button>` : ''}
                  </div>
                </li>
              `).join('')
            : '<li class="card" style="text-align:center;color:var(--text-muted);padding:24px;">No notifications yet.</li>';
        }

        const navNotifList = document.getElementById('nav-notifications-list');
        const navNotifChip = document.getElementById('nav-notif-count-chip');
        if (navNotifChip) {
          if (runningJobs.length > 0 && urgentRedCount === 0) {
            navNotifChip.textContent = `${runningJobs.length} Checking · ${runningJobs[0].shortLabel}`;
            navNotifChip.className = 'tag-chip tag-chip--blue';
          } else {
            navNotifChip.textContent = urgentRedCount > 0
              ? `${urgentRedCount} Urgent`
              : `${unreadTotal} Alert${unreadTotal === 1 ? '' : 's'}`;
            navNotifChip.className = urgentRedCount > 0 ? 'status-badge status-badge--failed' : 'tag-chip tag-chip--blue';
          }
        }
        const runningNavNotifHtml = runningJobs.map((snap) => `
          <li class="nav-notif-item is-unread is-ai-running">
            <div class="nav-notif-item__top">
              <span class="tag-chip tag-chip--blue" data-ai-live-chip="${escapeHtml(snap.projectCode)}">Checking ${escapeHtml(snap.shortLabel)}</span>
              <span style="font-size:0.7rem;color:var(--blue-primary);font-weight:700;">Background AI</span>
            </div>
            <p class="nav-notif-item__text" data-ai-live-eta="${escapeHtml(snap.projectCode)}">${escapeHtml(snap.name)} (${escapeHtml(snap.projectCode)}): ${escapeHtml(snap.detailText)}</p>
            <div class="nav-ai-mini-bar"><span style="width:${snap.pct}%;" data-ai-live-bar="${escapeHtml(snap.projectCode)}"></span></div>
            <div class="nav-notif-item__foot">
              <span style="font-size:0.71rem;color:var(--text-muted);">${snap.fileCount} file${snap.fileCount === 1 ? '' : 's'}</span>
              <button type="button" class="btn btn--secondary btn--xs" data-view-target="project-detail" data-project-id="${escapeHtml(snap.projectCode)}">Open</button>
            </div>
          </li>
        `).join('');
        if (navNotifList) {
          navNotifList.innerHTML = (runningNavNotifHtml || activeBellEntries.length)
            ? runningNavNotifHtml + activeBellEntries.map((a) => `
                <li class="nav-notif-item ${a.unread ? 'is-unread' : ''} ${a.urgentRed ? 'is-urgent-red' : ''}">
                  <div class="nav-notif-item__top">
                    <span class="attention-item__rule ${a.severity === 'review' ? 'attention-item__rule--review' : ''}">${escapeHtml(a.tag)}</span>
                    <span style="font-size:0.7rem;color:var(--text-muted);">${escapeHtml(a.time)}</span>
                  </div>
                  <p class="nav-notif-item__text">${a.text}</p>
                  <div class="nav-notif-item__foot">
                    <span style="font-size:0.71rem;color:${a.urgentRed ? 'var(--red-ink)' : 'var(--text-muted)'};font-weight:${a.urgentRed ? '700' : '500'};">${a.urgentRed ? 'Red alert until reviewed' : 'Unread update'}</span>
                    <button type="button" class="btn ${a.urgentRed ? 'btn--primary' : 'btn--secondary'} btn--xs" data-view-target="${a.target}" ${a.projectId ? `data-project-id="${a.projectId}"` : ''} ${a.docId ? `data-document-id="${a.docId}"` : ''}>${a.btnText}</button>
                  </div>
                </li>
              `).join('')
            : '<li style="text-align:center;color:var(--text-muted);padding:18px;font-size:0.8rem;">All caught up — no active alerts.</li>';
        }
        renderNavbarAiPill();

        filterOverviewTable();
        filterProjects();
        filterAttention();
        filterDocs();
        const docSel = document.getElementById('inspector-doc-selector');
        if (docSel) {
          docSel.innerHTML = Object.entries(DEMO_DOCS).map(([k, doc]) => (
            `<option value="${escapeHtml(k)}">${escapeHtml(k)} — ${escapeHtml(doc.title)} (${doc.badgeText.split(' ')[0]})</option>`
          )).join('');
          if (DEMO_DOCS[activeDocId]) docSel.value = activeDocId;
        }
        syncMobileTableLabels();
        if (lastUploadedProjectCode) renderUploadLiveResult(lastUploadedProjectCode);
        initIcons();
      }

      let lastUploadedProjectCode = '';

      function buildProjectMeasuresHtml(p, ev) {
        const pm = computeProjectMetrics(p, ev);
        const passedFiles = pm.passedFiles;
        const failedOrRev = pm.failedOrReviewFiles;
        const missingCnt = pm.missingCount;
        const totalDocsScope = pm.totalExpected;
        const passPct = pm.docPassPct;
        const failPct = pm.docFailPct;
        const mandPct = pm.mandPct;
        const mandFailPct = pm.mandFailPct;

        const jobSnapM = ev.checking ? getAiJobSnapshot(p.id) : null;
        return `
          <div class="measure-box measure-box--clickable" data-measure-rules-toggle="${escapeHtml(p.id)}" role="button" tabindex="0" aria-expanded="false" title="Click to see which rules were followed and not followed">
            <div class="measure-box__head">
              <span>Docs Pass</span>
              <strong>${passedFiles}/${totalDocsScope || 0} (${passPct}%)</strong>
            </div>
            <div class="measure-track">
              <div class="measure-fill--pass" style="width:${passPct}%;"></div>
              <div class="measure-fill--fail" style="width:${Math.max(0, Math.min(100 - passPct, failPct))}%;"></div>
              ${ev.checking ? `<div class="measure-fill--progress" style="width:${jobSnapM ? jobSnapM.pct : 10}%;" data-ai-live-bar="${escapeHtml(p.id)}"></div>` : ''}
            </div>
            <div class="measure-pills">
              <span class="measure-pill--pass">✓ ${passedFiles}</span>
              ${failedOrRev ? `<span class="measure-pill--fail">✕ ${failedOrRev}</span>` : ''}
              ${missingCnt ? `<span class="measure-pill--fail">! ${missingCnt} Miss</span>` : ''}
              <span class="measure-box__hint">Rules ▾</span>
            </div>
          </div>
          <div class="measure-box measure-box--clickable" data-measure-rules-toggle="${escapeHtml(p.id)}" role="button" tabindex="0" aria-expanded="false" title="Click to see which rules were followed and not followed">
            <div class="measure-box__head">
              <span>Mandatory (4)</span>
              <strong>${ev.aiVerified ? `${ev.presentCount}/4 (${mandPct}%)` : 'Wait AI'}</strong>
            </div>
            <div class="measure-track">
              <div class="measure-fill--pass" style="width:${mandPct}%;"></div>
              <div class="measure-fill--fail" style="width:${mandFailPct}%;"></div>
              ${ev.checking ? `<div class="measure-fill--progress" style="width:${jobSnapM ? jobSnapM.pct : 10}%;" data-ai-live-bar="${escapeHtml(p.id)}"></div>` : ''}
            </div>
            <div class="measure-pills">
              ${!ev.aiVerified
            ? '<span class="measure-pill--muted">Awaiting AI</span>'
            : (missingCnt
              ? `<span class="measure-pill--fail">✕ ${escapeHtml(ev.missingTypes.join(', '))}</span>`
              : (ev.presentCount === MANDATORY_TYPES.length
                ? '<span class="measure-pill--pass">✓ 4/4 Present</span>'
                : `<span class="measure-pill--muted">${ev.presentCount}/4 Detected</span>`))}
              <span class="measure-box__hint">View Rules ▾</span>
            </div>
          </div>
          <div class="pd-inline-rules-panel" data-inline-rules-panel="${escapeHtml(p.id)}" hidden>
            ${buildInlineRulesDrawerHtml(p, ev)}
          </div>`;
      }

      function buildProjectChecklistHtml(p, ev) {
        const docItems = p.docs.map((doc) => {
          const st = p.overrideApproved ? 'passed' : doc.status;
          const itemCls = st === 'passed' ? 'is-passed' : (st === 'failed' ? 'is-failed' : '');
          const icon = st === 'passed' ? 'check-circle-2' : (st === 'failed' ? 'x-circle' : (st === 'pending' ? 'clock' : 'alert-triangle'));
          const iconCls = st === 'passed' ? 'check-icon-badge--pass' : (st === 'failed' ? 'check-icon-badge--fail' : (st === 'pending' ? 'check-icon-badge--pending' : 'check-icon-badge--warn'));
          const statusTag = st === 'passed'
            ? '<span class="status-badge status-badge--passed" style="padding:2px 7px;font-size:0.66rem;">✓ Pass</span>'
            : (st === 'failed'
              ? '<span class="status-badge status-badge--failed" style="padding:2px 7px;font-size:0.66rem;">✕ Fail</span>'
              : `<span class="status-badge ${statusMeta(st).cls}" style="padding:2px 7px;font-size:0.66rem;">${statusMeta(st).label}</span>`);
          return `<li class="project-card checklist-card ${itemCls}">
            <div class="project-row-main">
              <span class="check-icon-badge check-icon-badge--xs ${iconCls}" aria-hidden="true"><i class="lucide-icon" data-lucide="${icon}"></i></span>
              <div class="project-row-center">
                <div class="project-row-title-line">
                  <span class="project-row-title">${escapeHtml(ev.aiVerified ? doc.type : doc.fileName)}</span>
                  ${statusTag}
                </div>
                <div class="project-row-sub">${escapeHtml(doc.fileName)}</div>
              </div>
              <div class="project-row-actions">
                <button type="button" class="icon-btn icon-btn--sm" data-toggle-card-details="1" aria-expanded="false" aria-label="Details" title="Show summary">▾</button>
                <button type="button" class="btn ${st === 'failed' ? 'btn--primary' : 'btn--secondary'} btn--xs" data-view-target="inspector" data-project-id="${p.id}" data-document-id="${doc.id}">Inspect</button>
                <button type="button" class="btn btn--secondary btn--xs" data-doc-action="replace" data-project-code="${escapeHtml(p.id)}" data-doc-code="${escapeHtml(doc.id)}">Replace</button>
                <button type="button" class="icon-btn icon-btn--danger icon-btn--sm" data-doc-action="remove" data-project-code="${escapeHtml(p.id)}" data-doc-code="${escapeHtml(doc.id)}" aria-label="Remove ${escapeHtml(doc.fileName)}" title="Remove document"><i class="lucide-icon" data-lucide="trash-2"></i></button>
              </div>
            </div>
            <div class="project-card__details" hidden>
              <p class="project-card__desc"><strong>${escapeHtml(doc.fileName)}</strong> — ${escapeHtml(doc.summary || 'Waiting for AI check.')}</p>
            </div>
          </li>`;
        });
        const missItems = (ev.aiVerified ? ev.missingTypes : []).map((t) => (
          `<li class="project-card checklist-card is-failed">
            <div class="project-row-main">
              <span class="check-icon-badge check-icon-badge--xs check-icon-badge--fail" aria-hidden="true"><i class="lucide-icon" data-lucide="x-circle"></i></span>
              <div class="project-row-center">
                <div class="project-row-title-line">
                  <span class="project-row-title">${escapeHtml(t)}</span>
                  <span class="status-badge status-badge--failed" style="padding:2px 7px;font-size:0.66rem;">✕ Missed</span>
                </div>
                <div class="project-row-sub">Mandatory doc missing</div>
              </div>
              <div class="project-row-actions">
                <button type="button" class="btn btn--primary btn--xs" data-doc-action="add-missing" data-project-code="${escapeHtml(p.id)}" data-doc-type="${escapeHtml(t)}">Upload ${escapeHtml(t)}</button>
              </div>
            </div>
          </li>`
        ));
        return [...docItems, ...missItems].join('') || '<li class="project-card checklist-card"><div class="project-row-sub">No files attached.</div></li>';
      }

      function classifyProjectRulesBreakdown(p, ev) {
        if (!ev.aiVerified) {
          return { ready: false, followed: [], notFollowed: [], mandatoryState: [] };
        }
        const docs = Array.isArray(p.docs) ? p.docs : [];
        const docDetails = docs.map((d) => DEMO_DOCS[d.id]).filter(Boolean);
        const aiChecks = Array.isArray(p.aiChecks) ? p.aiChecks : [];
        const missingSet = new Set((ev.missingTypes || []).map((t) => String(t).toLowerCase()));

        const mandatoryState = MANDATORY_TYPES.map((type) => {
          const isMissing = missingSet.has(type.toLowerCase());
          const hasDoc = !isMissing && (ev.presentCount === MANDATORY_TYPES.length || docs.some((d) => d.type === type));
          return { type, present: hasDoc && !isMissing };
        });

        const followed = [];
        const notFollowed = [];
        const matchedAiIndices = new Set();

        const findMatchingAiCheck = (patterns) => {
          for (let i = 0; i < aiChecks.length; i++) {
            const c = aiChecks[i];
            if (!c) continue;
            const hay = `${c.title || ''} ${c.text || ''}`.toLowerCase();
            if (patterns.some((re) => re.test(hay))) {
              matchedAiIndices.add(i);
              return c;
            }
          }
          return null;
        };

        const checkDocField = (key) => {
          const bad = docDetails.find((dd) => dd.results && dd.results[key] && (dd.results[key].s === 'failed' || dd.results[key].s === 'needs-review'));
          if (bad) return { status: bad.results[key].s, text: `${bad.title}: ${bad.results[key].text}` };
          const good = docDetails.find((dd) => dd.results && dd.results[key] && dd.results[key].s === 'passed');
          if (good) return { status: 'passed', text: good.results[key].text };
          return null;
        };

        const activeRules = (Array.isArray(aiRules) ? aiRules : []).filter((r) => r && r.active !== false);
        activeRules.forEach((rule) => {
          const title = rule.title || rule.id;
          const rk = `${rule.key || ''} ${rule.id || ''} ${title}`.toLowerCase();
          let status = ev.status === 'passed' || p.overrideApproved ? 'passed' : null;
          let text = '';

          if (/mandatory|rule-01/.test(rk)) {
            const c = findMatchingAiCheck([/mandatory|rule-01|4\s*doc|missing/i]);
            if (p.overrideApproved) {
              status = 'passed';
              text = 'Override approved by administrator.';
            } else if (ev.missingTypes.length) {
              status = 'failed';
              text = `Missing mandatory document(s): ${ev.missingTypes.join(', ')}.`;
            } else if (c && c.status && c.status !== 'passed') {
              status = c.status;
              text = c.text;
            } else {
              status = 'passed';
              text = (c && c.text) || `All ${ev.presentCount}/4 mandatory document types present.`;
            }
          } else if (/authority|rule-02/.test(rk)) {
            const c = findMatchingAiCheck([/authority|rule-02|designation|signer|signatory/i]);
            const df = checkDocField('authority');
            if (p.overrideApproved) {
              status = 'passed';
              text = 'Override approved by administrator.';
            } else if (c) {
              status = c.status || 'passed';
              text = c.text;
            } else if (df) {
              status = df.status;
              text = df.text;
            } else {
              status = 'passed';
              text = `Authority check passed (${p.authority || 'Approved'}).`;
            }
          } else if (/amount|rule-03/.test(rk)) {
            const c = findMatchingAiCheck([/amount|rule-03|total|price|quotation.*invoice/i]);
            const df = checkDocField('amount');
            if (p.overrideApproved) {
              status = 'passed';
              text = 'Override approved by administrator.';
            } else if (c) {
              status = c.status || 'passed';
              text = c.text;
            } else if (df) {
              status = df.status;
              text = df.text;
            } else {
              status = 'passed';
              text = `Amounts match cleanly (${p.amountPair || 'Verified'}).`;
            }
          } else if (/date|chronolog|timing|rule-04/.test(rk)) {
            const c = findMatchingAiCheck([/date|chronolog|timing|rule-04|sequence/i]);
            const df = checkDocField('dates');
            if (p.overrideApproved) {
              status = 'passed';
              text = 'Override approved by administrator.';
            } else if (c) {
              status = c.status || 'passed';
              text = c.text;
            } else if (df) {
              status = df.status;
              text = df.text;
            } else {
              status = 'passed';
              text = 'Chronological order (Quotation → PO → Gatestamp → Invoice) followed.';
            }
          } else if (/notify|rule-05/.test(rk)) {
            const c = findMatchingAiCheck([/notify|rule-05|admin|review/i]);
            if (p.overrideApproved || ev.status === 'passed') {
              status = 'passed';
              text = 'No violations found — no failure alert needed.';
            } else {
              status = ev.status === 'failed' ? 'failed' : 'needs-review';
              text = (c && c.text) || 'Failure detected — admin notified and queued in Attention Required.';
            }
          } else {
            const words = title.toLowerCase().split(/\W+/).filter((w) => w.length >= 4);
            const c = words.length ? findMatchingAiCheck([new RegExp(words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'i')]) : null;
            if (c) {
              status = c.status || 'passed';
              text = c.text;
            } else {
              status = (ev.status === 'passed' || p.overrideApproved) ? 'passed' : (p.note ? 'passed' : 'needs-review');
              text = rule.desc || 'Checked by AI verification.';
            }
          }

          const item = { code: rule.id, title, status, text };
          if (status === 'passed') followed.push(item);
          else notFollowed.push(item);
        });

        aiChecks.forEach((c, idx) => {
          if (matchedAiIndices.has(idx) || !c) return;
          const item = { code: '', title: c.title || 'AI Check', status: c.status || 'passed', text: c.text || '' };
          if (item.status === 'passed') followed.push(item);
          else notFollowed.push(item);
        });

        return { ready: true, followed, notFollowed, mandatoryState };
      }

      function buildInlineRulesDrawerHtml(p, ev) {
        if (!ev.aiVerified) {
          return `<div class="pd-inline-rules-panel__head"><strong>Rules Followed &amp; Not Followed</strong><span class="tag-chip tag-chip--blue">${ev.checking ? 'Running AI...' : 'Queued'}</span></div><p style="font-size:0.8rem;color:var(--text-muted);">AI rule breakdown appears automatically once verification completes.</p>`;
        }
        const bk = classifyProjectRulesBreakdown(p, ev);
        const mandHtml = bk.mandatoryState.map((m) => (
          m.present
            ? `<span class="measure-pill--pass">✓ ${escapeHtml(m.type)}</span>`
            : `<span class="measure-pill--fail">✕ ${escapeHtml(m.type)} Missing</span>`
        )).join('');
        return `
          <div class="pd-inline-rules-panel__head">
            <strong>Mandatory Docs &amp; AI Rules Check</strong>
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              <span class="measure-pill--pass">✓ ${bk.followed.length} Followed</span>
              ${bk.notFollowed.length ? `<span class="measure-pill--fail">✕ ${bk.notFollowed.length} Not Followed</span>` : ''}
            </div>
          </div>
          <div class="pd-mand-strip">${mandHtml}</div>
          <ul class="rules-summary-list">${buildProjectRulesListHtml(p, ev)}</ul>`;
      }

      function buildProjectRulesListHtml(p, ev) {
        if (!ev.aiVerified) {
          if (ev.checking) {
            return `<li class="rule-item"><div class="rule-item__top"><strong>AI Verification Running</strong><span class="status-badge status-badge--info" data-ai-live-chip="${escapeHtml(p.id)}">Checking ${escapeHtml(ev.caption)}</span></div><p data-ai-live-eta="${escapeHtml(p.id)}">${escapeHtml(ev.note)}</p></li>`;
          }
          return `<li class="rule-item"><div class="rule-item__top"><strong>AI Check Queued</strong><span class="status-badge status-badge--info">QUEUED</span></div><p>Waiting to run automatic AI rule verification.</p></li>`;
        }
        const bk = classifyProjectRulesBreakdown(p, ev);
        const renderItem = (r, isPass) => {
          const badgeTxt = isPass ? '✓ FOLLOWED' : (r.status === 'needs-review' ? '! NEEDS REVIEW' : '✕ NOT FOLLOWED');
          const badgeCls = isPass ? 'status-badge--passed' : (r.status === 'needs-review' ? 'status-badge--review' : 'status-badge--failed');
          return `<li class="rule-item"><div class="rule-item__top"><span>${r.code ? `<span class="mono-id" style="margin-right:6px;">${escapeHtml(r.code)}</span>` : ''}<strong>${escapeHtml(r.title)}</strong></span><span class="status-badge ${badgeCls}">${badgeTxt}</span></div><p>${escapeHtml(r.text)}</p></li>`;
        };
        const out = [];
        if (bk.notFollowed.length) {
          out.push(`<li class="rules-group-head rules-group-head--fail"><span>✕ Rules Not Followed</span><span>${bk.notFollowed.length}</span></li>`);
          bk.notFollowed.forEach((r) => out.push(renderItem(r, false)));
        }
        if (bk.followed.length) {
          out.push(`<li class="rules-group-head rules-group-head--pass"><span>✓ Rules Followed</span><span>${bk.followed.length}</span></li>`);
          bk.followed.forEach((r) => out.push(renderItem(r, true)));
        }
        return out.join('') || '<li class="rule-item"><p>No active rules configured.</p></li>';
      }

      function renderUploadLiveResult(projectCode) {
        const card = document.getElementById('upload-live-result-card');
        if (!card) return;
        const code = projectCode || lastUploadedProjectCode;
        const p = code ? DEMO_PROJECTS[code] : null;
        if (!p) {
          card.hidden = true;
          return;
        }
        lastUploadedProjectCode = code;
        const ev = evaluateProject(p);
        const m = statusMeta(ev.status);
        const liveSnap = ev.checking ? getAiJobSnapshot(code) : null;
        card.hidden = false;
        document.getElementById('upload-result-code').textContent = code;
        document.getElementById('upload-result-model').textContent = p.modelUsed || (ev.aiVerified ? 'AI Verified' : (ev.checking ? 'Running AI...' : 'Queued'));
        document.getElementById('upload-result-title').textContent = p.name;
        const scoreEl = document.getElementById('upload-result-score');
        scoreEl.textContent = ev.aiVerified ? `${ev.score}%` : (liveSnap ? liveSnap.shortLabel : '—');
        if (ev.checking) scoreEl.setAttribute('data-ai-live-score', code);
        else scoreEl.removeAttribute('data-ai-live-score');
        const b = document.getElementById('upload-result-badge');
        b.className = `status-badge ${m.cls}`;
        b.textContent = liveSnap ? `Checking ${liveSnap.shortLabel}` : m.label;
        if (ev.checking) b.setAttribute('data-ai-live-chip', code);
        else b.removeAttribute('data-ai-live-chip');
        const bar = document.getElementById('upload-result-bar');
        bar.value = ev.aiVerified ? ev.score : (liveSnap ? liveSnap.pct : 0);
        bar.className = `progress-bar ${m.bar}`;
        if (ev.checking) bar.setAttribute('data-ai-live-bar', code);
        else bar.removeAttribute('data-ai-live-bar');
        const upNoteEl = document.getElementById('upload-result-note');
        upNoteEl.textContent = ev.note || 'Preparing AI check...';
        if (ev.checking) upNoteEl.setAttribute('data-ai-live-eta', code);
        else upNoteEl.removeAttribute('data-ai-live-eta');
        document.getElementById('upload-result-measuring').innerHTML = buildProjectMeasuresHtml(p, ev);
        document.getElementById('upload-result-checklist').innerHTML = buildProjectChecklistHtml(p, ev);
        document.getElementById('upload-result-rules-list').innerHTML = buildProjectRulesListHtml(p, ev);

        const openBtn = document.getElementById('upload-result-open-btn');
        if (openBtn) openBtn.setAttribute('data-project-id', code);
        const inspBtn = document.getElementById('upload-result-inspect-btn');
        if (inspBtn) {
          const priorityDoc = p.docs.find((d) => d.status === 'failed') || p.docs[0];
          inspBtn.setAttribute('data-project-id', code);
          if (priorityDoc) {
            inspBtn.setAttribute('data-document-id', priorityDoc.id);
            inspBtn.hidden = false;
          } else {
            inspBtn.removeAttribute('data-document-id');
            inspBtn.hidden = true;
          }
        }
        const recheckBtn = document.getElementById('upload-result-recheck-btn');
        const fastUpBtn = document.getElementById('upload-result-fast-btn');
        if (recheckBtn) {
          recheckBtn.disabled = ev.checking;
          recheckBtn.textContent = ev.checking ? 'Checking...' : 'Master Recheck';
        }
        if (fastUpBtn) {
          fastUpBtn.disabled = ev.checking;
          fastUpBtn.textContent = ev.checking ? 'Checking...' : 'Fast Recheck';
        }

        const rBtn = document.getElementById('upload-result-rules-btn');
        const rWrap = document.getElementById('upload-result-rules-wrap');
        if (rBtn && rWrap) {
          const cnt = Array.isArray(p.aiChecks) ? p.aiChecks.length : 0;
          rBtn.textContent = !rWrap.hidden ? 'Hide Rules ▴' : (cnt ? `Show Rules (${cnt}) ▾` : 'Show Rules ▾');
        }
        initIcons();
      }

      function loadProject(id) {
        const prevProjectId = activeProjectId;
        const p = id ? DEMO_PROJECTS[id] : null;
        if (!p) {
          activeProjectId = '';
          document.getElementById('project-detail-code-badge').textContent = '—';
          document.getElementById('project-detail-heading').textContent = 'No Project Selected';
          document.getElementById('project-detail-subtitle').textContent = 'Submit or open a project to view its 4 mandatory checks.';
          document.getElementById('pd-code').textContent = '—';
          document.getElementById('pd-client').textContent = '—';
          document.getElementById('pd-submitted').textContent = '—';
          document.getElementById('pd-model-used').textContent = '—';
          document.getElementById('pd-mandatory-count').textContent = '0 / 4';
          document.getElementById('pd-amount-pair').textContent = '—';
          document.getElementById('pd-authority').textContent = '—';
          document.getElementById('pd-score-value').textContent = '0%';
          document.getElementById('pd-score-caption').textContent = 'No project loaded';
          document.getElementById('pd-score-bar').value = 0;
          const b = document.getElementById('pd-status-badge');
          b.className = 'status-badge status-badge--info';
          b.textContent = 'READY';
          document.getElementById('pd-status-note').textContent = 'Upload documents to verify a project.';
          document.getElementById('pd-mandatory-checklist').innerHTML = '';
          const pdMeasEmpty = document.getElementById('pd-doc-measuring');
          if (pdMeasEmpty) pdMeasEmpty.innerHTML = '';
          document.getElementById('pd-rules-breakdown').innerHTML = '';
          const revBtnEmpty = document.getElementById('pd-mark-reviewed-btn');
          if (revBtnEmpty) revBtnEmpty.hidden = true;
          const recheckEmpty = document.getElementById('pd-recheck-controls');
          if (recheckEmpty) recheckEmpty.hidden = true;
          const ovActsEmpty = document.getElementById('pd-override-actions');
          if (ovActsEmpty) ovActsEmpty.hidden = true;
          const delBtnEmpty = document.getElementById('pd-delete-project-btn');
          if (delBtnEmpty) delBtnEmpty.hidden = true;
          const metaEmptyBtn = document.getElementById('pd-toggle-meta-btn');
          const metaEmptyWrap = document.getElementById('pd-meta-collapse');
          if (metaEmptyBtn && metaEmptyWrap) {
            metaEmptyWrap.hidden = true;
            metaEmptyBtn.setAttribute('aria-expanded', 'false');
            metaEmptyBtn.innerHTML = 'Info &amp; Details ▾';
          }
          const rulesEmptyNote = document.getElementById('pd-rules-summary-note');
          if (rulesEmptyNote) rulesEmptyNote.textContent = 'Select a project to view AI checks.';
          const rulesEmptyBtn = document.getElementById('pd-toggle-rules-btn');
          const rulesEmptyWrap = document.getElementById('pd-rules-breakdown-wrap');
          if (rulesEmptyBtn && rulesEmptyWrap) {
            rulesEmptyWrap.hidden = true;
            rulesEmptyBtn.setAttribute('aria-expanded', 'false');
            rulesEmptyBtn.textContent = 'Show Rules ▾';
          }
          return;
        }
        activeProjectId = id;
        if (prevProjectId && prevProjectId !== id) {
          const metaBtn = document.getElementById('pd-toggle-meta-btn');
          const metaWrap = document.getElementById('pd-meta-collapse');
          if (metaBtn && metaWrap) {
            metaWrap.hidden = true;
            metaBtn.setAttribute('aria-expanded', 'false');
            metaBtn.innerHTML = 'Info &amp; Details ▾';
          }
          const rWrap = document.getElementById('pd-rules-breakdown-wrap');
          if (rWrap) rWrap.hidden = true;
        }
        const ev = evaluateProject(p);
        const m = statusMeta(ev.status);

        const delBtnPd = document.getElementById('pd-delete-project-btn');
        if (delBtnPd) delBtnPd.hidden = false;

        const recheckWrap = document.getElementById('pd-recheck-controls');
        const runAiBtn = document.getElementById('pd-run-ai-btn');
        const runFastBtn = document.getElementById('pd-run-fast-btn');
        if (recheckWrap && runAiBtn) {
          recheckWrap.hidden = false;
          recheckWrap.style.display = 'flex';
          runAiBtn.disabled = ev.checking;
          runAiBtn.textContent = ev.checking ? 'Checking...' : 'Master Recheck';
          if (runFastBtn) {
            runFastBtn.disabled = ev.checking;
            runFastBtn.textContent = ev.checking ? 'Checking...' : 'Fast Recheck';
          }
        }

        const ovActs = document.getElementById('pd-override-actions');
        if (ovActs) {
          ovActs.hidden = !(ev.aiVerified && (ev.status === 'failed' || ev.status === 'needs-review') && !p.overrideApproved);
        }

        const revBtn = document.getElementById('pd-mark-reviewed-btn');
        if (revBtn) {
          const needsRev = ev.aiVerified && (ev.status === 'failed' || ev.status === 'needs-review') && !p.overrideApproved;
          revBtn.hidden = !needsRev;
          if (needsRev) {
            const doneRev = isProjectReviewed(id);
            revBtn.textContent = doneRev ? 'Reviewed ✓' : 'Mark Reviewed';
            revBtn.className = doneRev ? 'btn btn--secondary btn--sm' : 'btn btn--primary btn--sm';
            revBtn.style.background = doneRev ? '' : 'var(--red-solid)';
            revBtn.style.borderColor = doneRev ? '' : 'var(--red-solid)';
          }
        }

        const pdLiveSnap = ev.checking ? getAiJobSnapshot(id) : null;
        document.getElementById('project-detail-code-badge').textContent = id;
        document.getElementById('project-detail-heading').textContent = p.name;
        document.getElementById('project-detail-subtitle').textContent = p.subtitle;
        document.getElementById('pd-code').textContent = id;
        document.getElementById('pd-client').textContent = p.client;
        document.getElementById('pd-submitted').textContent = p.submitted;
        document.getElementById('pd-model-used').textContent = p.modelUsed || (ev.aiVerified ? 'Unrecorded (Recheck)' : (ev.checking ? 'Running AI...' : 'Queued'));
        document.getElementById('pd-mandatory-count').textContent = !ev.aiVerified
          ? `${p.docs.length} uploaded (${ev.checking ? 'Checking AI' : 'Queued'})`
          : (ev.missingTypes.length ? `${ev.presentCount} / 4 (${ev.missingTypes.length} Missing — FAILED)` : `${ev.presentCount} / 4 Present`);
        document.getElementById('pd-amount-pair').textContent = p.amountPair;
        document.getElementById('pd-authority').textContent = p.authority;
        const pdScoreEl = document.getElementById('pd-score-value');
        pdScoreEl.textContent = ev.aiVerified ? `${ev.score}%` : (pdLiveSnap ? pdLiveSnap.shortLabel : '—');
        if (ev.checking) pdScoreEl.setAttribute('data-ai-live-score', id);
        else pdScoreEl.removeAttribute('data-ai-live-score');
        const pdCapEl = document.getElementById('pd-score-caption');
        pdCapEl.textContent = ev.caption;
        if (ev.checking) pdCapEl.setAttribute('data-ai-live-chip', id);
        else pdCapEl.removeAttribute('data-ai-live-chip');
        const bar = document.getElementById('pd-score-bar');
        bar.value = ev.aiVerified ? ev.score : (pdLiveSnap ? pdLiveSnap.pct : 0);
        bar.className = `progress-bar ${m.bar}`;
        if (ev.checking) bar.setAttribute('data-ai-live-bar', id);
        else bar.removeAttribute('data-ai-live-bar');
        const badge = document.getElementById('pd-status-badge');
        badge.className = `status-badge ${m.cls}`;
        badge.textContent = pdLiveSnap ? `Checking ${pdLiveSnap.shortLabel}` : m.label;
        if (ev.checking) badge.setAttribute('data-ai-live-chip', id);
        else badge.removeAttribute('data-ai-live-chip');
        const pdNoteEl = document.getElementById('pd-status-note');
        pdNoteEl.textContent = ev.note;
        if (ev.checking) pdNoteEl.setAttribute('data-ai-live-eta', id);
        else pdNoteEl.removeAttribute('data-ai-live-eta');

        const inspectFirstBtn = document.getElementById('pd-inspect-first-btn');
        if (inspectFirstBtn) {
          const priorityDoc = p.docs.find((d) => d.status === 'failed') || p.docs[0];
          if (priorityDoc) inspectFirstBtn.setAttribute('data-document-id', priorityDoc.id);
          else inspectFirstBtn.removeAttribute('data-document-id');
        }

        const mb = document.getElementById('pd-mandatory-badge');
        if (mb) {
          mb.textContent = !ev.aiVerified ? 'Pending AI' : (ev.missingTypes.length ? `${ev.presentCount} / 4 Missing` : `${ev.presentCount} / 4 Present`);
          mb.className = `tag-chip ${ev.missingTypes.length ? '' : 'tag-chip--blue'}`;
        }

        const measEl = document.getElementById('pd-doc-measuring');
        if (measEl) {
          measEl.innerHTML = buildProjectMeasuresHtml(p, ev);
        }

        const checklist = document.getElementById('pd-mandatory-checklist');
        if (checklist) {
          checklist.innerHTML = buildProjectChecklistHtml(p, ev);
        }

        const rulesNoteEl = document.getElementById('pd-rules-summary-note');
        const rulesToggleEl = document.getElementById('pd-toggle-rules-btn');
        const rulesWrapEl = document.getElementById('pd-rules-breakdown-wrap');
        const ruleBreakdown = classifyProjectRulesBreakdown(p, ev);
        const totalRulesShown = ruleBreakdown.followed.length + ruleBreakdown.notFollowed.length;
        if (rulesNoteEl) {
          rulesNoteEl.textContent = !ev.aiVerified
            ? 'Pending AI — checks appear automatically after verification.'
            : (totalRulesShown
              ? `${ruleBreakdown.followed.length} followed${ruleBreakdown.notFollowed.length ? ` · ${ruleBreakdown.notFollowed.length} not followed` : ' · All rules followed'}`
              : 'AI summary ready.');
        }
        if (rulesToggleEl && rulesWrapEl) {
          const isRulesOpen = !rulesWrapEl.hidden;
          rulesToggleEl.setAttribute('aria-expanded', String(isRulesOpen));
          rulesToggleEl.textContent = isRulesOpen
            ? 'Hide Rules ▴'
            : (totalRulesShown ? `Show Rules (${totalRulesShown}) ▾` : 'Show Rules ▾');
        }

        const breakdown = document.getElementById('pd-rules-breakdown');
        if (breakdown) {
          breakdown.innerHTML = buildProjectRulesListHtml(p, ev);
        }
        initIcons();
      }

      let insp = { page: 1, total: 1, zoom: 1, autoFit: true, _appliedZoom: 1, pdfDoc: null, signedUrl: null, docData: null, pageTextRects: [], visualRectsByAnnId: {}, renderSeq: 0, shapeMode: 'circle', highlightMode: 'all', selectedAnnId: '', dlSelectedAnnIds: new Set() };
      function syncZoomSelect(z) {
        const sel = document.getElementById('inspector-zoom-level');
        if (!sel) return;
        const pct = Math.round(z * 100);
        const valStr = String(Number(z.toFixed(2)));
        let match = Array.from(sel.options).find((o) => Math.abs(Number(o.value) - z) < 0.005);
        if (!match) {
          Array.from(sel.options).filter((o) => o.dataset.customZoom === '1').forEach((o) => o.remove());
          match = document.createElement('option');
          match.value = valStr;
          match.textContent = `${pct}%`;
          match.dataset.customZoom = '1';
          sel.appendChild(match);
        }
        sel.value = match.value;
      }

      function computeAutoFitZoom() {
        const vp = document.getElementById('document-preview-viewport');
        const spacer = document.getElementById('document-zoom-spacer');
        const stage = document.getElementById('document-canvas-stage');
        if (!vp || !stage || window.innerWidth < 1121) return 1;
        const vpStyle = getComputedStyle(vp);
        const padW = (parseFloat(vpStyle.paddingLeft) || 16) + (parseFloat(vpStyle.paddingRight) || 16);
        const padH = (parseFloat(vpStyle.paddingTop) || 14) + (parseFloat(vpStyle.paddingBottom) || 14);
        const availW = Math.max(240, vp.clientWidth - padW - 4);
        const availH = Math.max(220, vp.clientHeight - padH - 4);

        const prevSpacerW = spacer ? spacer.style.width : '';
        const prevSpacerH = spacer ? spacer.style.height : '';
        const prevTransform = stage.style.transform;
        const prevW = stage.style.width;
        if (spacer) {
          spacer.style.width = '';
          spacer.style.height = '';
        }
        stage.style.transform = '';
        stage.style.width = '';
        const baseW = Math.max(320, stage.offsetWidth || 630);

        const pdfCanvas = document.getElementById('doc-real-pdf-canvas');
        const imgEl = document.getElementById('doc-real-img');
        const textPre = document.getElementById('doc-real-text-preview');
        let natH = stage.offsetHeight || 420;
        let minZoom = 0.35;
        if (pdfCanvas && !pdfCanvas.hidden && pdfCanvas.width > 0 && pdfCanvas.height > 0) {
          natH = (pdfCanvas.height / pdfCanvas.width) * baseW;
        } else if (imgEl && !imgEl.hidden && imgEl.naturalWidth > 0 && imgEl.naturalHeight > 0) {
          natH = (imgEl.naturalHeight / imgEl.naturalWidth) * baseW;
        } else if (textPre && !textPre.hidden) {
          minZoom = 0.78;
        }
        stage.style.transform = prevTransform;
        stage.style.width = prevW;
        if (spacer) {
          spacer.style.width = prevSpacerW;
          spacer.style.height = prevSpacerH;
        }

        const fit = Math.min(1, availW / baseW, availH / Math.max(1, natH));
        return Math.max(minZoom, Math.min(1, Math.floor(fit * 100) / 100));
      }

      function fitInspectorToViewport(keepAutoFit = true) {
        const z = computeAutoFitZoom();
        setInspectorZoom(z, null, keepAutoFit);
      }

      function applyZoom(anchorClientPt) {
        const vp = document.getElementById('document-preview-viewport');
        const spacer = document.getElementById('document-zoom-spacer');
        const stage = document.getElementById('document-canvas-stage');
        if (!stage || !vp || !spacer) return;

        const prevZoom = insp._appliedZoom || 1;
        const zoomChanged = Math.abs(prevZoom - insp.zoom) > 0.001;
        let ratioX = 0.5;
        let ratioY = 0;
        let anchorLocalX = vp.clientWidth / 2;
        let anchorLocalY = vp.clientHeight / 2;

        if (zoomChanged && vp.scrollWidth > 0 && vp.scrollHeight > 0) {
          if (anchorClientPt) {
            const rect = vp.getBoundingClientRect();
            anchorLocalX = Math.max(0, Math.min(vp.clientWidth, anchorClientPt.x - rect.left));
            anchorLocalY = Math.max(0, Math.min(vp.clientHeight, anchorClientPt.y - rect.top));
          }
          ratioX = (vp.scrollLeft + anchorLocalX) / Math.max(1, vp.scrollWidth);
          ratioY = (vp.scrollTop + anchorLocalY) / Math.max(1, vp.scrollHeight);
        }

        spacer.style.width = '';
        spacer.style.height = '';
        stage.style.width = '';
        if (Math.abs(insp.zoom - 1) > 0.005) {
          const baseW = stage.offsetWidth || 630;
          stage.style.width = `${baseW}px`;
          const baseH = stage.offsetHeight || 420;
          spacer.style.width = `${Math.ceil(baseW * insp.zoom)}px`;
          spacer.style.height = `${Math.ceil(baseH * insp.zoom)}px`;
          stage.style.transformOrigin = 'top left';
          stage.style.transform = `scale(${insp.zoom})`;
        } else {
          spacer.style.width = '';
          spacer.style.height = '';
          stage.style.transformOrigin = 'top center';
          stage.style.transform = '';
        }

        insp._appliedZoom = insp.zoom;
        const canPan = insp.zoom > 1 || vp.scrollWidth > vp.clientWidth + 2 || vp.scrollHeight > vp.clientHeight + 2;
        vp.classList.toggle('is-pannable', canPan);

        if (zoomChanged) {
          if (insp.autoFit || (insp.zoom <= 1 && !anchorClientPt)) {
            vp.scrollLeft = 0;
            vp.scrollTop = 0;
          } else {
            vp.scrollLeft = Math.max(0, ratioX * vp.scrollWidth - anchorLocalX);
            vp.scrollTop = Math.max(0, ratioY * vp.scrollHeight - anchorLocalY);
          }
        }
      }

      function setInspectorZoom(nextZoom, anchorClientPt, keepAutoFit = false) {
        insp.autoFit = Boolean(keepAutoFit);
        insp.zoom = Math.max(0.35, Math.min(10, Number(nextZoom) || 1));
        syncZoomSelect(insp.zoom);
        applyZoom(anchorClientPt);
      }

      function syncInspectorHighlightButtons() {
        const circlesBtn = document.getElementById('inspector-toggle-circles');
        const boxesBtn = document.getElementById('inspector-toggle-boxes');
        const allBtn = document.getElementById('inspector-highlight-all-btn');
        if (circlesBtn) circlesBtn.classList.toggle('is-active', insp.shapeMode === 'circle');
        if (boxesBtn) boxesBtn.classList.toggle('is-active', insp.shapeMode === 'box');
        if (allBtn) {
          const hasAnns = Boolean(insp.docData && Array.isArray(insp.docData.annotations) && insp.docData.annotations.length);
          allBtn.hidden = !hasAnns;
          const allOn = insp.highlightMode === 'all';
          allBtn.classList.toggle('is-active', allOn);
          allBtn.textContent = allOn ? 'All Highlighted' : 'Highlight All';
        }
        document.querySelectorAll('#inspector-issues-list .issue-card').forEach((card, idx) => {
          const btn = card.querySelector('[data-action="focus-annotation"]');
          if (!btn) return;
          const active = insp.highlightMode === 'single' && insp.selectedAnnId === btn.dataset.target;
          card.classList.toggle('is-highlighted', active);
          btn.classList.toggle('is-active', active);
          btn.textContent = active ? `Showing #${idx + 1} (Tap to Off)` : `Show #${idx + 1} on Doc`;
        });
      }

      function renderInspectorErrorBar(d, anns) {
        const bar = document.getElementById('inspector-error-bar');
        const pillsEl = document.getElementById('inspector-err-pills');
        const calloutEl = document.getElementById('inspector-err-callout');
        if (!bar || !pillsEl || !calloutEl) return;
        if (!d || !anns || !anns.length) {
          bar.hidden = true;
          pillsEl.innerHTML = '';
          calloutEl.hidden = true;
          return;
        }
        bar.hidden = false;
        const allOn = insp.highlightMode === 'all';
        const noneOn = insp.highlightMode === 'none';
        const shapeWord = insp.shapeMode === 'box' ? 'Box' : 'Circle';
        pillsEl.innerHTML = [
          `<button type="button" class="insp-err-pill insp-err-pill--neutral ${allOn ? 'is-active' : ''}" data-action="errbar-all"><span>All ${shapeWord}s (${anns.length})</span></button>`,
          ...anns.map((a, idx) => {
            const active = insp.highlightMode === 'single' && insp.selectedAnnId === a.id;
            return `<button type="button" class="insp-err-pill ${active ? 'is-active' : ''}" data-action="focus-annotation" data-target="${escapeHtml(a.id)}" title="${escapeHtml(a.label)}"><span>#${idx + 1} · ${escapeHtml(a.label)}</span></button>`;
          }),
          `<button type="button" class="insp-err-pill insp-err-pill--neutral ${noneOn ? 'is-active' : ''}" data-action="errbar-hide"><span>Hide</span></button>`
        ].join('');

        const focusedIdx = insp.highlightMode === 'single'
          ? anns.findIndex((a) => a.id === insp.selectedAnnId)
          : (anns.length === 1 && allOn ? 0 : -1);
        if (focusedIdx >= 0 && anns[focusedIdx]) {
          const cur = anns[focusedIdx];
          calloutEl.hidden = false;
          const specificReason = cur.reason && cur.reason !== cur.label ? cur.reason : '';
          const specificFix = cur.fix && cur.fix !== specificReason ? cur.fix : '';
          calloutEl.innerHTML = `
            <div class="insp-err-callout__body">
              <div><span class="issue-num-pill">#${focusedIdx + 1}</span><strong>${escapeHtml(cur.label)}</strong></div>
              ${specificReason ? `<div style="margin-top:3px;color:var(--text-navy);">${escapeHtml(specificReason)}</div>` : ''}
              ${specificFix ? `<div style="margin-top:2px;color:var(--red-ink);font-weight:600;">Fix: ${escapeHtml(specificFix)}</div>` : ''}
            </div>
            ${anns.length > 1 ? `<div class="insp-err-callout__nav">
              <button type="button" class="btn btn--secondary btn--xs" data-action="errbar-step" data-step="-1">‹ Prev</button>
              <button type="button" class="btn btn--secondary btn--xs" data-action="errbar-step" data-step="1">Next ›</button>
            </div>` : ''}`;
        } else {
          calloutEl.hidden = true;
          calloutEl.innerHTML = '';
        }
      }

      function measureTextSubRatio(str, charIdx, fontFamily) {
        const s = String(str || '');
        if (!s.length || charIdx <= 0) return 0;
        if (charIdx >= s.length) return 1;
        try {
          if (!measureTextSubRatio._ctx) {
            const c = document.createElement('canvas');
            measureTextSubRatio._ctx = c.getContext('2d');
          }
          if (measureTextSubRatio._ctx) {
            measureTextSubRatio._ctx.font = `16px ${fontFamily || 'sans-serif'}`;
            const fullW = measureTextSubRatio._ctx.measureText(s).width;
            if (fullW > 0) {
              const partW = measureTextSubRatio._ctx.measureText(s.slice(0, charIdx)).width;
              return Math.max(0, Math.min(1, partW / fullW));
            }
          }
        } catch { }
        return charIdx / s.length;
      }

      function buildGroupedPdfLines(textContent, viewport, scale) {
        const items = (textContent && textContent.items) || [];
        const styles = (textContent && textContent.styles) || {};
        const rawTokens = [];
        items.forEach((it) => {
          const rawStr = String(it.str || '');
          const trimStr = rawStr.trim();
          if (!trimStr) return;
          const trimOffset = rawStr.indexOf(trimStr);
          const tx = pdfjsLib.Util.transform(viewport.transform, it.transform);
          const fontH = Math.hypot(tx[2], tx[3]) || 14;
          const x = tx[4];
          const yTop = tx[5] - fontH * 0.80;
          const yMid = tx[5] - fontH * 0.30;
          const w = it.width > 0 ? (it.width * scale) : Math.max(18, rawStr.length * fontH * 0.52);
          const st = it.fontName && styles[it.fontName] ? styles[it.fontName] : null;
          rawTokens.push({
            rawStr,
            trimStr,
            trimOffset,
            top: (yTop / viewport.height) * 100,
            midY: (yMid / viewport.height) * 100,
            left: (x / viewport.width) * 100,
            right: ((x + w) / viewport.width) * 100,
            height: ((fontH * 1.04) / viewport.height) * 100,
            fontFamily: (st && st.fontFamily) || 'sans-serif'
          });
        });

        const groupedLines = [];
        rawTokens.forEach((tk) => {
          const match = groupedLines.find((g) => Math.abs(g.midY - tk.midY) < 0.58);
          if (match) {
            match.tokens.push(tk);
            match.top = Math.min(match.top, tk.top);
            match.left = Math.min(match.left, tk.left);
            match.right = Math.max(match.right, tk.right);
            match.height = Math.max(match.height, tk.height);
          } else {
            groupedLines.push({
              top: tk.top,
              midY: tk.midY,
              left: tk.left,
              right: tk.right,
              height: tk.height,
              tokens: [tk]
            });
          }
        });

        return groupedLines.map((g) => {
          g.tokens.sort((a, b) => a.left - b.left);
          let text = '';
          g.tokens.forEach((tk, i) => {
            if (i > 0 && (tk.left - g.tokens[i - 1].right) > 0.25) text += ' ';
            tk.lineStart = text.length;
            text += tk.trimStr;
            tk.lineEnd = text.length;
          });
          return {
            text,
            top: g.top,
            left: g.left,
            width: Math.max(4, g.right - g.left),
            height: g.height,
            tokens: g.tokens
          };
        });
      }

      function lineSubSpanToRect(line, matchStart, matchEnd) {
        if (!line || !Array.isArray(line.tokens) || !line.tokens.length) return null;
        const overlapping = line.tokens.filter((tk) => tk.lineEnd > matchStart && tk.lineStart < matchEnd);
        if (!overlapping.length) return null;
        const firstTk = overlapping[0];
        const lastTk = overlapping[overlapping.length - 1];
        const localStart = firstTk.trimOffset + Math.max(0, matchStart - firstTk.lineStart);
        const localEnd = lastTk.trimOffset + Math.min(lastTk.trimStr.length, matchEnd - lastTk.lineStart);
        const rStart = measureTextSubRatio(firstTk.rawStr, localStart, firstTk.fontFamily);
        const rEnd = measureTextSubRatio(lastTk.rawStr, localEnd, lastTk.fontFamily);
        const rectLeft = firstTk.left + rStart * (firstTk.right - firstTk.left);
        const rectRight = lastTk.left + rEnd * (lastTk.right - lastTk.left);
        const rectTop = Math.min(...overlapping.map((t) => t.top));
        const rectBottom = Math.max(...overlapping.map((t) => t.top + t.height));
        return {
          top: rectTop,
          left: rectLeft,
          right: Math.max(rectLeft + 1, rectRight),
          width: Math.max(1.2, rectRight - rectLeft),
          height: Math.max(1.4, rectBottom - rectTop)
        };
      }

      function extractDocKeywords(annOrLabel, d) {
        const kws = [];
        const annObj = (annOrLabel && typeof annOrLabel === 'object') ? annOrLabel : null;
        const label = annObj ? (annObj.label || '') : String(annOrLabel || '');
        const matchedTxt = annObj && annObj.matchedText ? String(annObj.matchedText).trim() : '';
        const errNoteTxt = annObj && annObj.errorNote ? String(annObj.errorNote).trim() : '';
        if (matchedTxt) {
          kws.push(matchedTxt);
          const stripped = matchedTxt.replace(/\([^()]*\)\s*$/, '').trim();
          if (stripped && stripped.length >= 3) kws.push(stripped);
        }
        if (errNoteTxt) {
          kws.push(errNoteTxt);
          const strippedNote = errNoteTxt.replace(/\([^()]*\)\s*$/, '').trim();
          if (strippedNote && strippedNote.length >= 3) kws.push(strippedNote);
        }
        const l = String(label || '').toLowerCase();
        if (/amount|total|mismatch|price|\$/i.test(l) && d && d.total && d.total !== 'Pending AI Read') {
          kws.push(d.total, d.total.replace(/\.00$/, ''));
        }
        if (/date|time|timing|chronolog/i.test(l) && d && d.date) {
          kws.push(d.date);
          const parts = String(d.date).split(/\s+/);
          if (parts.length >= 2) kws.push(parts.slice(1).join(' '));
          if (parts[0]) kws.push(parts[0]);
        }
        if (/authority|signer|designation|supervisor|director|stamp|seal/i.test(l) && d && d.seal && d.seal !== 'Pending AI Read') {
          kws.push(d.seal.split(/[—(]/)[0].trim());
          const m = d.seal.match(/[—(]\s*([^)]+)/);
          if (m && m[1]) kws.push(m[1].trim());
        }
        const combinedHint = `${label} ${matchedTxt} ${errNoteTxt}`;
        const numHits = combinedHint.match(/(?:INR|USD|EUR|GBP|AED|SGD|[\$€£₹])?\s*\d[\d,.]{1,}/gi) || [];
        numHits.forEach((n) => {
          const t = n.trim();
          kws.push(t, t.replace(/^[\$€£₹]\s*/, ''), t.replace(/\.00$/, ''));
        });
        combinedHint.split(/[^a-zA-Z0-9]+/).forEach((w) => {
          if (w.length >= 5 && !/^(error|check|match|issue|found|wrong|valid|invalid|should|mismatch|document|invoice|quotation|purchase|gatestamp|total|amount|authority|designation|approved|timing|before|after|super)$/i.test(w)) kws.push(w);
        });
        return [...new Set(kws.filter((k) => k && k.length >= 3))];
      }

      function findErrorSubSpan(lineText, annLabel, d, kws) {
        const line = String(lineText || '');
        if (!line.trim()) return null;

        // 1. Prioritize parenthetical error notes (e.g., "(Timing Error: Before Quotation)")
        // so preceding labels and valid values remain unhighlighted black ink.
        const errNoteRe = /\b(error|mismatch|missing|invalid|unapproved|unauthorized|not\s+in|before|after|exceed|late|fail|wrong|warning|discrepancy|expired|conflict|rejected)\b/i;
        const labelWords = String(annLabel || '')
          .split(/[^a-zA-Z0-9$€£]+/)
          .filter((w) => w.length >= 3);
        const parens = [];
        const parenRe = /\([^()]{3,}\)/g;
        let pm;
        while ((pm = parenRe.exec(line)) !== null) {
          const inner = pm[0].slice(1, -1);
          const innerLower = inner.toLowerCase();
          let score = errNoteRe.test(inner) ? 25 : 0;
          labelWords.forEach((w) => {
            if (innerLower.includes(w.toLowerCase())) score += 4;
          });
          if (pm.index + pm[0].length >= line.length - 2) score += 4;
          if (inner.length >= 12) score += 3;
          parens.push({ start: pm.index, end: pm.index + pm[0].length, score });
        }
        parens.sort((a, b) => b.score - a.score || b.start - a.start);
        if (parens.length && parens[0].score >= 8) {
          return { start: parens[0].start, end: parens[0].end, isSubSpan: true, isParenNote: true };
        }

        // 2. If no parenthetical error note exists on this line, isolate only the erroneous value
        // (skipping field labels like "Authority:" or "Date & Time:") rather than highlighting the full line.
        let regionStart = 0;
        const labelMatch = line.match(/^([^:]{2,42}):\s+/);
        if (labelMatch && !/\d$/.test(labelMatch[1])) {
          regionStart = labelMatch[0].length;
        }
        const sub = line.slice(regionStart);
        const subLower = sub.toLowerCase();
        const kwList = [...new Set([
          ...((kws || []).filter(Boolean)),
          ...(d && d.total && d.total !== 'Pending AI Read' ? [d.total] : []),
          ...(d && d.seal && d.seal !== 'Pending AI Read' ? [d.seal.split(/[—(]/)[0].trim()] : [])
        ])].filter((k) => k.length >= 3).sort((a, b) => b.length - a.length);

        let minHit = Infinity;
        let maxHit = -1;
        kwList.forEach((kw) => {
          const idx = subLower.indexOf(kw.toLowerCase());
          if (idx !== -1) {
            minHit = Math.min(minHit, regionStart + idx);
            maxHit = Math.max(maxHit, regionStart + idx + kw.length);
          }
        });

        if (maxHit > minHit && (maxHit - minHit) < line.length - 1) {
          return { start: minHit, end: maxHit, isSubSpan: true, isParenNote: false };
        }
        if (regionStart > 0 && regionStart < line.length - 1) {
          let endTrim = line.length;
          while (endTrim > regionStart && /\s/.test(line[endTrim - 1])) endTrim -= 1;
          if (endTrim > regionStart) {
            return { start: regionStart, end: endTrim, isSubSpan: true, isParenNote: false };
          }
        }
        return null;
      }

      function buildVisualInkSnaps(sourceEl, annotations, page = 1) {
        const out = {};
        const list = Array.isArray(annotations) ? annotations.filter((a) => (!a.page || Number(a.page) === Number(page)) && Array.isArray(a.bbox) && a.bbox.length === 4) : [];
        if (!sourceEl || !list.length) return out;
        try {
          const srcW = sourceEl.naturalWidth || sourceEl.width || 0;
          const srcH = sourceEl.naturalHeight || sourceEl.height || 0;
          if (!srcW || !srcH) return out;
          const scale = srcW > 720 ? (720 / srcW) : 1;
          const W = Math.max(120, Math.round(srcW * scale));
          const H = Math.max(160, Math.round(srcH * scale));
          const scanCanvas = document.createElement('canvas');
          scanCanvas.width = W;
          scanCanvas.height = H;
          const sctx = scanCanvas.getContext('2d', { willReadFrequently: true });
          sctx.fillStyle = '#FFFFFF';
          sctx.fillRect(0, 0, W, H);
          sctx.drawImage(sourceEl, 0, 0, W, H);
          const data = sctx.getImageData(0, 0, W, H).data;
          const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
          const maxGapPx = Math.max(4, Math.round((20 / 1000) * W));

          list.forEach((a) => {
            const [ymin, xmin, ymax, xmax] = a.bbox.map(Number);
            if (![ymin, xmin, ymax, xmax].every(Number.isFinite) || ymax <= ymin || xmax <= xmin) return;
            const winY0 = Math.floor((clamp(ymin - 85, 0, 1000) / 1000) * H);
            const winY1 = Math.ceil((clamp(ymax + 85, 0, 1000) / 1000) * H);
            const winX0 = Math.floor((clamp(xmin - 90, 0, 1000) / 1000) * W);
            const winX1 = Math.ceil((clamp(xmax + 90, 0, 1000) / 1000) * W);
            const scanX0 = Math.floor((clamp(xmin - 220, 0, 1000) / 1000) * W);
            const scanX1 = Math.ceil((clamp(xmax + 220, 0, 1000) / 1000) * W);
            if (winY1 <= winY0 || winX1 <= winX0 || scanX1 <= scanX0) return;

            const lumas = [];
            for (let y = winY0; y < winY1; y += 3) {
              for (let x = winX0; x < winX1; x += 3) {
                const off = (y * W + x) * 4;
                lumas.push(0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2]);
              }
            }
            if (!lumas.length) return;
            lumas.sort((p, q) => p - q);
            const bgLuma = lumas[Math.floor(lumas.length * 0.85)] || 248;
            const inkThresh = Math.min(bgLuma - 36, bgLuma * 0.82);

            const rowHasInk = new Uint8Array(winY1 - winY0);
            const winW = Math.max(1, winX1 - winX0);
            for (let y = winY0; y < winY1; y++) {
              let dark = 0;
              let curRun = 0;
              let maxRun = 0;
              for (let x = winX0; x < winX1; x++) {
                const off = (y * W + x) * 4;
                const luma = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2];
                if (luma < inkThresh) {
                  dark++;
                  curRun++;
                  if (curRun > maxRun) maxRun = curRun;
                } else {
                  curRun = 0;
                }
              }
              const isSolidRule = maxRun > winW * 0.65 && dark <= maxRun + 4;
              if (dark >= 2 && !isSolidRule) rowHasInk[y - winY0] = 1;
            }

            const bands = [];
            let inB = false;
            let bStart = 0;
            let gapCount = 0;
            for (let i = 0; i < rowHasInk.length; i++) {
              if (rowHasInk[i]) {
                if (!inB) { inB = true; bStart = winY0 + i; }
                gapCount = 0;
              } else if (inB) {
                gapCount++;
                if (gapCount > 1) {
                  bands.push([bStart, winY0 + i - gapCount]);
                  inB = false;
                }
              }
            }
            if (inB) bands.push([bStart, winY1 - 1]);

            const boxCenterY = (ymin + ymax) / 2;
            let bestRect = null;
            let bestScore = -Infinity;

            bands.forEach(([py0, py1]) => {
              const uTop = (py0 / H) * 1000;
              const uBot = ((py1 + 1) / H) * 1000;
              const uH = uBot - uTop;
              if (uH < 4 || uH > 120) return;

              const colInk = new Uint8Array(scanX1 - scanX0);
              for (let x = scanX0; x < scanX1; x++) {
                for (let y = py0; y <= py1; y++) {
                  const off = (y * W + x) * 4;
                  const luma = 0.299 * data[off] + 0.587 * data[off + 1] + 0.114 * data[off + 2];
                  if (luma < inkThresh) { colInk[x - scanX0] = 1; break; }
                }
              }
              const segs = [];
              let inS = false;
              let sStart = 0;
              let sGap = 0;
              for (let i = 0; i < colInk.length; i++) {
                if (colInk[i]) {
                  if (!inS) { inS = true; sStart = scanX0 + i; }
                  sGap = 0;
                } else if (inS) {
                  sGap++;
                  if (sGap > maxGapPx) {
                    segs.push([sStart, scanX0 + i - sGap + 1]);
                    inS = false;
                  }
                }
              }
              if (inS) segs.push([sStart, scanX1]);

              const allOverlapping = segs.filter(([sx0, sx1]) => {
                const uL = (sx0 / W) * 1000;
                const uR = (sx1 / W) * 1000;
                return Math.min(xmax, uR) > Math.max(xmin, uL);
              });
              const candidates = [...segs];
              if (allOverlapping.length > 1) {
                candidates.push([allOverlapping[0][0], allOverlapping[allOverlapping.length - 1][1]]);
              }

              candidates.forEach(([sx0, sx1]) => {
                const uL = (sx0 / W) * 1000;
                const uR = (sx1 / W) * 1000;
                const hInter = Math.max(0, Math.min(xmax, uR) - Math.max(xmin, uL));
                if (hInter <= 0) return;
                const hUnion = Math.max(xmax, uR) - Math.min(xmin, uL);
                const hIoU = hInter / Math.max(1, hUnion);
                const vOverlap = Math.max(0, Math.min(ymax, uBot) - Math.max(ymin, uTop));
                const yDist = Math.abs((uTop + uBot) / 2 - boxCenterY);

                let score = hIoU * 100;
                if (vOverlap > 0) score += (vOverlap / Math.max(1, ymax - ymin)) * 45;
                score -= yDist * 0.45;
                if (uL >= xmin - 16 && uR <= xmax + 16) score += 12;
                if ((uR - uL) < 12 && (xmax - xmin) > 40) score -= 25;

                // Preserve partial-line horizontal sub-slices when bbox already overlaps the target line
                let finalL = uL;
                let finalR = uR;
                if (vOverlap > 0 && uL < xmin - 35 && (xmax - xmin) / Math.max(1, uR - uL) < 0.72) {
                  finalL = Math.max(uL, xmin - 8);
                  finalR = Math.min(uR, xmax + 8);
                  score = Math.max(score, 80 + (vOverlap / Math.max(1, ymax - ymin)) * 40);
                }

                if (score > bestScore) {
                  bestScore = score;
                  bestRect = {
                    top: uTop / 10,
                    left: finalL / 10,
                    width: Math.max(1.2, (finalR - finalL) / 10),
                    height: Math.max(0.8, uH / 10)
                  };
                }
              });
            });

            if (bestRect && bestScore >= 25) {
              out[a.id] = bestRect;
            }
          });
        } catch { }
        return out;
      }

      function resolveDocAnnotationRects(d, textLines, opts = {}) {
        const anns = d && Array.isArray(d.annotations) ? d.annotations : [];
        const page = Number(opts.page) || 1;
        const shapeMode = opts.shapeMode === 'box' ? 'box' : 'circle';
        const highlightMode = opts.highlightMode || 'all';
        const selectedAnnId = opts.selectedAnnId || null;
        const selectedIds = opts.selectedIds instanceof Set ? opts.selectedIds : null;
        const visualRects = opts.visualRects && typeof opts.visualRects === 'object' ? opts.visualRects : null;
        const forceShowAll = Boolean(opts.forceShowAll);
        const pageAnns = anns.filter((a) => !a.page || Number(a.page) === page);
        const lines = Array.isArray(textLines) ? textLines : [];

        if (!pageAnns.length || (!forceShowAll && highlightMode === 'none' && !selectedIds)) {
          return { anns, pageAnns, resolved: [], shapeMode };
        }

        const defaultAnchors = [
          { top: 20, left: 8, width: 82, height: 6 },
          { top: 34, left: 8, width: 82, height: 6 },
          { top: 48, left: 8, width: 82, height: 6 },
          { top: 62, left: 8, width: 82, height: 6 }
        ];
        const isBox = shapeMode === 'box';
        const padX = isBox ? 0.68 : 1.45;
        const padY = isBox ? 0.24 : 0.32;
        const minW = isBox ? 6 : 8;
        const minH = isBox ? 1.85 : 2.15;

        const centerWrapRect = (rawTop, rawLeft, rawW, rawH, px, py, mw, mh) => {
          const targetW = Math.min(98, Math.max(mw, rawW + px * 2));
          const targetH = Math.min(42, Math.max(mh, rawH + py * 2));
          const left = Math.max(0.5, Math.min(99 - targetW, (rawLeft + rawW / 2) - targetW / 2));
          const top = Math.max(0.5, Math.min(99 - targetH, (rawTop + rawH / 2) - targetH / 2));
          return { top, left, width: targetW, height: targetH };
        };

        const findBestTextHit = (a, kws) => {
          if (!lines.length || !kws.length) return null;
          let bboxYMid = null;
          if (Array.isArray(a.bbox) && a.bbox.length === 4) {
            bboxYMid = (Number(a.bbox[0]) + Number(a.bbox[2])) / 20;
          }
          const matchedClean = String(a.matchedText || '').replace(/\([^()]*\)\s*$/, '').trim().toLowerCase();
          const errClean = String(a.errorNote || '').replace(/\([^()]*\)\s*$/, '').trim().toLowerCase();
          let best = null;
          let bestScore = 0;
          lines.forEach((tr) => {
            const lower = tr.text.toLowerCase().replace(/\s+/g, ' ');
            let s = 0;
            if (matchedClean.length >= 4 && lower.includes(matchedClean)) s += 28;
            if (errClean.length >= 3 && lower.includes(errClean)) s += 18;
            kws.forEach((k) => {
              const kl = k.toLowerCase().replace(/\s+/g, ' ');
              if (lower.includes(kl)) s += Math.min(10, kl.length);
            });
            if (s > 0 && /\([^()]*\b(error|mismatch|missing|invalid|unapproved|unauthorized|not\s+in|before|after|exceed|late|fail|wrong|warning|discrepancy|expired|conflict|rejected)\b[^()]*\)/i.test(tr.text)) {
              s += 12;
            }
            if (s > 0 && bboxYMid !== null) {
              const dist = Math.abs((tr.top + tr.height / 2) - bboxYMid);
              if (dist < 6) s += 4;
              else if (dist > 25) s = Math.max(0, s - 3);
            }
            if (s > bestScore) { bestScore = s; best = tr; }
          });
          return bestScore >= 4 ? best : null;
        };

        const resolved = [];
        pageAnns.forEach((a, idx) => {
          const shouldShow = selectedIds
            ? selectedIds.has(a.id)
            : (forceShowAll || highlightMode === 'all' || (highlightMode === 'single' && selectedAnnId === a.id));
          if (!shouldShow) return;
          const globalIdx = anns.findIndex((x) => x.id === a.id);
          const errNum = (globalIdx >= 0 ? globalIdx : idx) + 1;

          let rect = null;
          let inkStyle = null;
          let badgeMode = 'left';
          const kws = extractDocKeywords(a, d);
          const textHit = findBestTextHit(a, kws);
          const visHit = !textHit && visualRects && visualRects[a.id] ? visualRects[a.id] : null;
          if (textHit) {
            // Outer red circle/box wraps the FULL error line symmetrically centered on text
            rect = centerWrapRect(textHit.top, textHit.left, textHit.width, textHit.height, padX, padY, minW, minH);
            badgeMode = (rect.left + rect.width < 91) ? 'right' : (rect.left >= 5 ? 'left' : 'top');

            // Inner red-ink filter covers ONLY the error note / wrong value inside the circle
            const subSpan = findErrorSubSpan(textHit.text, a.label, d, kws);
            const subRect = subSpan ? lineSubSpanToRect(textHit, subSpan.start, subSpan.end) : null;
            if (subSpan && subRect) {
              let leftTextIdx = subSpan.start - 1;
              while (leftTextIdx >= 0 && /\s/.test(textHit.text[leftTextIdx])) leftTextIdx -= 1;
              let rightTextIdx = subSpan.end;
              while (rightTextIdx < textHit.text.length && /\s/.test(textHit.text[rightTextIdx])) rightTextIdx += 1;
              const hasLeftText = leftTextIdx >= 0;
              const hasRightText = rightTextIdx < textHit.text.length;

              let leftInkPad = 0.35;
              if (hasLeftText) {
                const prevRect = lineSubSpanToRect(textHit, leftTextIdx, leftTextIdx + 1);
                const gapLeft = prevRect ? Math.max(0, subRect.left - prevRect.right) : 0.5;
                leftInkPad = Math.min(0.22, Math.max(0.04, gapLeft * 0.42));
              }
              let rightInkPad = 0.55;
              if (hasRightText) {
                const nextRect = lineSubSpanToRect(textHit, rightTextIdx, rightTextIdx + 1);
                const gapRight = nextRect ? Math.max(0, nextRect.left - subRect.right) : 0.5;
                rightInkPad = Math.min(0.22, Math.max(0.04, gapRight * 0.42));
              }

              const inkLeft = Math.max(rect.left, subRect.left - leftInkPad);
              const inkWidth = Math.max(1.0, Math.min(rect.left + rect.width - inkLeft, subRect.width + leftInkPad + rightInkPad));
              const relLeft = Math.max(0, ((inkLeft - rect.left) / rect.width) * 100);
              const relWidth = Math.max(2, Math.min(100 - relLeft, (inkWidth / rect.width) * 100));
              inkStyle = { leftPct: relLeft, widthPct: relWidth };
            }
          } else if (visHit) {
            // Visually snapped directly onto rendered ink pixels (rasterized PDFs & scanned images)
            const vPadX = isBox ? 0.72 : 1.55;
            const vPadY = isBox ? 0.30 : 0.40;
            rect = centerWrapRect(visHit.top, visHit.left, visHit.width, visHit.height, vPadX, vPadY, minW, minH);
            badgeMode = (rect.left + rect.width < 91) ? 'right' : (rect.left >= 5 ? 'left' : 'top');
          } else if (Array.isArray(a.bbox) && a.bbox.length === 4) {
            const [ymin, xmin, ymax, xmax] = a.bbox.map(Number);
            const rawTop = Math.max(0, ymin / 10);
            const rawLeft = Math.max(0, xmin / 10);
            const rawW = Math.max(3, (xmax - xmin) / 10);
            const rawH = Math.max(1.2, (ymax - ymin) / 10);
            const bPadX = isBox ? 0.85 : 1.65;
            const bPadY = isBox ? 0.32 : 0.44;
            const bMinW = isBox ? 7 : 9;
            const bMinH = isBox ? 2.1 : 2.5;
            rect = centerWrapRect(rawTop, rawLeft, rawW, rawH, bPadX, bPadY, bMinW, bMinH);
            badgeMode = (rect.left + rect.width < 91) ? 'right' : (rect.left >= 5 ? 'left' : 'top');
          }
          if (!rect) {
            rect = { ...defaultAnchors[idx % defaultAnchors.length] };
            badgeMode = (rect.left + rect.width < 91) ? 'right' : 'left';
          }
          resolved.push({ a, errNum, rect, inkStyle, badgeMode });
        });

        const byTop = [...resolved].sort((x, y) => x.rect.top - y.rect.top);
        for (let i = 0; i < byTop.length - 1; i += 1) {
          const cur = byTop[i].rect;
          const nxt = byTop[i + 1].rect;
          const horizOverlap = cur.left < (nxt.left + nxt.width) && (cur.left + cur.width) > nxt.left;
          if (!horizOverlap) continue;
          const curBottom = cur.top + cur.height;
          if (curBottom > nxt.top - 0.2) {
            const mid = (curBottom + nxt.top) / 2;
            const gap = 0.18;
            if (mid - cur.top >= 1.5) cur.height = mid - cur.top - gap;
            if (nxt.top + nxt.height - (mid + gap) >= 1.5) {
              const oldBottom = nxt.top + nxt.height;
              nxt.top = mid + gap;
              nxt.height = oldBottom - nxt.top;
            }
          }
        }
        return { anns, pageAnns, resolved, shapeMode };
      }

      function renderAnnotationMarkersHtml(resolved, shapeMode, highlightMode, selectedAnnId) {
        const isBox = shapeMode === 'box';
        const shapeClass = isBox ? 'annotation-box annotation-box--red' : 'annotation-circle annotation-circle--red';
        return resolved.map(({ a, errNum, rect, inkStyle, badgeMode }) => {
          const isFocused = highlightMode === 'single' && selectedAnnId === a.id;
          const focusCls = isFocused ? ' is-focused' : '';
          const badgePosCls = badgeMode === 'top' ? ' is-badge-top' : (badgeMode === 'right' || rect.left < 5 ? ' is-badge-right' : '');
          const rawLabel = String(a.label || 'Flagged Error');
          const styleStr = `top:${rect.top.toFixed(2)}%;left:${rect.left.toFixed(2)}%;width:${rect.width.toFixed(2)}%;height:${rect.height.toFixed(2)}%;`;
          const inkCss = inkStyle
            ? ` style="left:${inkStyle.leftPct.toFixed(2)}%;width:${inkStyle.widthPct.toFixed(2)}%;right:auto;"`
            : '';
          return `<div id="${escapeHtml(a.id)}" class="annotation-marker ${shapeClass}${focusCls}" style="${styleStr}" data-ann-id="${escapeHtml(a.id)}" role="button" tabindex="0" title="#${errNum} · ${escapeHtml(rawLabel)}"><span class="annotation-red-ink"${inkCss} aria-hidden="true"></span><span class="annotation-num-badge${badgePosCls}">${errNum}</span></div>`;
        }).join('');
      }

      function renderHighlightableText(rawText, d) {
        const src = String(rawText || '').slice(0, 40000) || '(Empty document)';
        const anns = d && Array.isArray(d.annotations) ? d.annotations : [];
        if (!anns.length) return escapeHtml(src);

        const annEntries = anns.map((a) => ({
          label: String(a.label || ''),
          kws: extractDocKeywords(a, d)
        }));

        return src.split('\n').map((line) => {
          if (!line.trim()) return escapeHtml(line);
          let bestEntry = null;
          let bestScore = 0;
          const lower = line.toLowerCase();
          annEntries.forEach((entry) => {
            let s = 0;
            entry.kws.forEach((k) => {
              if (lower.includes(k.toLowerCase())) s += Math.min(10, k.length);
            });
            if (s > bestScore) { bestScore = s; bestEntry = entry; }
          });
          const hasErrParen = /\([^()]*\b(error|mismatch|missing|invalid|unapproved|unauthorized|not\s+in|before|after|exceed|late|fail|wrong|warning|discrepancy|expired|conflict|rejected)\b[^()]*\)/i.test(line);
          if (bestScore >= 4 || hasErrParen) {
            const sub = findErrorSubSpan(
              line,
              bestEntry ? bestEntry.label : '',
              d,
              bestEntry ? bestEntry.kws : []
            );
            if (sub && sub.end > sub.start) {
              return `${escapeHtml(line.slice(0, sub.start))}<mark class="paper-red-mistake">${escapeHtml(line.slice(sub.start, sub.end))}</mark>${escapeHtml(line.slice(sub.end))}`;
            }
          }
          return escapeHtml(line);
        }).join('\n');
      }

      function renderDocAnnotations(d) {
        const layer = document.getElementById('document-annotation-layer');
        const hiList = document.getElementById('inspector-highlights-list');
        if (!layer) return;
        const anns = d && Array.isArray(d.annotations) ? d.annotations : [];
        const shapeLabel = insp.shapeMode === 'box' ? 'Red Box' : 'Red Circle';

        if (hiList) {
          hiList.innerHTML = anns.length
            ? anns.map((a, idx) => {
              const isVis = insp.highlightMode === 'all' || (insp.highlightMode === 'single' && insp.selectedAnnId === a.id);
              return `<div class="selected-file-item"><div><strong>#${idx + 1} ${shapeLabel} (Page ${a.page || 1})</strong><span class="cell-sub">${escapeHtml(a.label)}</span></div><button type="button" class="icon-btn ${isVis ? 'is-active' : ''}" data-action="toggle-annotation" data-target="${escapeHtml(a.id)}" aria-label="Toggle Highlight"><i class="lucide-icon" data-lucide="eye"></i></button></div>`;
            }).join('')
            : '<p style="font-size:0.82rem;color:var(--text-muted);">No error highlights on this document.</p>';
          initIcons();
        }

        syncInspectorHighlightButtons();
        renderInspectorErrorBar(d, anns);

        const { resolved, shapeMode } = resolveDocAnnotationRects(d, insp.pageTextRects, {
          page: insp.page,
          shapeMode: insp.shapeMode,
          highlightMode: insp.highlightMode,
          selectedAnnId: insp.selectedAnnId,
          visualRects: insp.visualRectsByAnnId
        });

        layer.innerHTML = renderAnnotationMarkersHtml(resolved, shapeMode, insp.highlightMode, insp.selectedAnnId);
        if (insp.autoFit) fitInspectorToViewport(true);
        else applyZoom();
      }

      async function renderPdfPage(pageNum, seq) {
        if (!insp.pdfDoc || seq !== insp.renderSeq) return;
        const page = await insp.pdfDoc.getPage(pageNum);
        if (seq !== insp.renderSeq) return;
        const canvas = document.getElementById('doc-real-pdf-canvas');
        const ctx = canvas.getContext('2d');
        const vp1 = page.getViewport({ scale: 1 });
        const targetWidth = 630;
        const scale = (targetWidth / vp1.width) * 2.5;
        const viewport = page.getViewport({ scale });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: ctx, viewport }).promise;
        if (seq !== insp.renderSeq) return;

        const textContent = await page.getTextContent();
        insp.pageTextRects = buildGroupedPdfLines(textContent, viewport, scale);
        insp.visualRectsByAnnId = insp.pageTextRects.length
          ? {}
          : buildVisualInkSnaps(canvas, insp.docData && insp.docData.annotations, pageNum);
        renderDocAnnotations(insp.docData);
      }

      async function extractOfficePreviewText(arrayBuf, ext) {
        if (!window.JSZip) return null;
        try {
          const zip = await window.JSZip.loadAsync(arrayBuf);
          const decoder = new DOMParser();
          const stripXml = (xmlStr) => {
            const xml = decoder.parseFromString(xmlStr, 'application/xml');
            return (xml.documentElement ? xml.documentElement.textContent : '')
              .replace(/\s+/g, ' ')
              .trim();
          };
          if (ext === 'docx' && zip.files['word/document.xml']) {
            const xmlStr = await zip.files['word/document.xml'].async('string');
            const xml = decoder.parseFromString(xmlStr, 'application/xml');
            const paras = Array.from(xml.getElementsByTagName('w:p')).map((p) => p.textContent.trim()).filter(Boolean);
            return paras.join('\n\n') || stripXml(xmlStr);
          }
          if (ext === 'xlsx') {
            const shared = zip.files['xl/sharedStrings.xml']
              ? Array.from(decoder.parseFromString(await zip.files['xl/sharedStrings.xml'].async('string'), 'application/xml').getElementsByTagName('si')).map((s) => s.textContent)
              : [];
            const sheets = Object.keys(zip.files).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k)).sort();
            const out = [];
            for (const sName of sheets.slice(0, 3)) {
              const doc = decoder.parseFromString(await zip.files[sName].async('string'), 'application/xml');
              const rows = Array.from(doc.getElementsByTagName('row')).slice(0, 40).map((r) =>
                Array.from(r.getElementsByTagName('c')).map((c) => {
                  const v = c.getElementsByTagName('v')[0]?.textContent || '';
                  return c.getAttribute('t') === 's' ? (shared[Number(v)] || v) : (c.textContent || v);
                }).join(' | ')
              );
              out.push(`[${sName.split('/').pop()}]\n${rows.join('\n')}`);
            }
            return out.join('\n\n');
          }
          if (ext === 'pptx') {
            const slides = Object.keys(zip.files).filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k)).sort();
            const out = [];
            for (const sl of slides.slice(0, 8)) {
              out.push(`[${sl.split('/').pop()}]\n${stripXml(await zip.files[sl].async('string'))}`);
            }
            return out.join('\n\n');
          }
          if ((ext === 'odt' || ext === 'ods') && zip.files['content.xml']) {
            return stripXml(await zip.files['content.xml'].async('string'));
          }
        } catch { }
        return null;
      }

      async function renderRealDocumentPreview(d, seq) {
        const mediaWrap = document.getElementById('doc-real-media-wrap');
        const pdfCanvas = document.getElementById('doc-real-pdf-canvas');
        const imgEl = document.getElementById('doc-real-img');
        const textPre = document.getElementById('doc-real-text-preview');
        const fallback = document.getElementById('doc-fallback-surface');
        const openLink = document.getElementById('inspector-open-file-link');
        const dlWrap = document.getElementById('inspector-dl-wrap');
        const dlMenu = document.getElementById('inspector-download-menu');
        const dlBtn = document.getElementById('inspector-download-file-btn');

        pdfCanvas.hidden = true;
        imgEl.hidden = true;
        textPre.hidden = true;
        mediaWrap.hidden = true;
        fallback.hidden = false;
        if (openLink) openLink.hidden = true;
        if (dlWrap) dlWrap.hidden = true;
        if (dlMenu) dlMenu.hidden = true;
        if (dlBtn) {
          dlBtn.hidden = true;
          dlBtn.setAttribute('aria-expanded', 'false');
        }
        insp.pdfDoc = null;
        insp.pageTextRects = [];
        insp.visualRectsByAnnId = {};

        if (!d || !d.storagePath || !window.DocCheckDB || !window.DocCheckDB.isReady()) {
          renderDocAnnotations(d);
          return;
        }

        const signedUrl = await window.DocCheckDB.getSignedFileUrl(d.storagePath);
        if (seq !== insp.renderSeq || !signedUrl) {
          renderDocAnnotations(d);
          return;
        }

        insp.signedUrl = signedUrl;
        const ext = (d.fileExt || (d.title.split('.').pop() || '')).toLowerCase();
        insp.openFileMeta = { signedUrl, fileName: d.title || 'document', ext };
        if (openLink) {
          openLink.href = signedUrl;
          openLink.hidden = false;
        }
        if (dlWrap) dlWrap.hidden = false;
        if (dlBtn) dlBtn.hidden = false;
        resetDownloadErrorSelection(d);

        const imgExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'ico', 'avif', 'tif', 'tiff', 'heic', 'heif'];
        const textExts = ['txt', 'csv', 'tsv', 'json', 'xml', 'md', 'log', 'html', 'htm', 'rtf', 'yaml', 'yml', 'ini'];
        const officeExts = ['docx', 'xlsx', 'pptx', 'odt', 'ods'];

        try {
          if (ext === 'pdf' && window.pdfjsLib) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            const loadingTask = pdfjsLib.getDocument({ url: signedUrl });
            const pdf = await loadingTask.promise;
            if (seq !== insp.renderSeq) return;
            insp.pdfDoc = pdf;
            insp.total = pdf.numPages || 1;
            insp.page = 1;
            document.getElementById('inspector-total-pages').textContent = String(insp.total);
            document.getElementById('inspector-current-page').max = String(insp.total);
            document.getElementById('inspector-current-page').value = '1';
            fallback.hidden = true;
            mediaWrap.hidden = false;
            pdfCanvas.hidden = false;
            await renderPdfPage(1, seq);
            return;
          }

          if (imgExts.includes(ext)) {
            await new Promise((resolve, reject) => {
              let triedNoCors = false;
              imgEl.crossOrigin = 'anonymous';
              imgEl.onload = resolve;
              imgEl.onerror = (err) => {
                if (!triedNoCors) {
                  triedNoCors = true;
                  imgEl.removeAttribute('crossorigin');
                  imgEl.src = signedUrl;
                  return;
                }
                reject(err);
              };
              imgEl.src = signedUrl;
            });
            if (seq !== insp.renderSeq) return;
            fallback.hidden = true;
            mediaWrap.hidden = false;
            imgEl.hidden = false;
            insp.visualRectsByAnnId = buildVisualInkSnaps(imgEl, d.annotations, 1);
            renderDocAnnotations(d);
            return;
          }

          if (textExts.includes(ext)) {
            const resp = await fetch(signedUrl);
            const txt = await resp.text();
            if (seq !== insp.renderSeq) return;
            textPre.innerHTML = renderHighlightableText(txt, d);
            fallback.hidden = true;
            mediaWrap.hidden = false;
            textPre.hidden = false;
            renderDocAnnotations(d);
            return;
          }

          if (officeExts.includes(ext)) {
            const resp = await fetch(signedUrl);
            const buf = await resp.arrayBuffer();
            const extractedTxt = await extractOfficePreviewText(buf, ext);
            if (seq !== insp.renderSeq) return;
            if (extractedTxt) {
              textPre.innerHTML = renderHighlightableText(extractedTxt, d);
              fallback.hidden = true;
              mediaWrap.hidden = false;
              textPre.hidden = false;
              renderDocAnnotations(d);
              return;
            }
          }
        } catch (err) {
          console.warn('Preview fallback used:', err && err.message ? err.message : err);
        }

        renderDocAnnotations(d);
      }

      function loadDoc(id) {
        const d = id ? DEMO_DOCS[id] : null;
        insp.renderSeq += 1;
        const mySeq = insp.renderSeq;
        insp.docData = d;
        if (!d) {
          activeDocId = '';
          document.getElementById('inspector-doc-id-badge').textContent = '—';
          document.getElementById('inspector-format-badge').textContent = 'No file';
          document.getElementById('inspector-model-badge').textContent = 'Model: —';
          document.getElementById('inspector-heading').textContent = 'No Document Selected';
          const badge = document.getElementById('inspector-overall-badge');
          badge.className = 'status-badge status-badge--info';
          badge.textContent = 'READY';
          document.getElementById('doc-real-media-wrap').hidden = true;
          document.getElementById('doc-fallback-surface').hidden = false;
          document.getElementById('inspector-open-file-link').hidden = true;
          const dlWrapEmpty = document.getElementById('inspector-dl-wrap');
          if (dlWrapEmpty) dlWrapEmpty.hidden = true;
          const dlMenuEmpty = document.getElementById('inspector-download-menu');
          if (dlMenuEmpty) dlMenuEmpty.hidden = true;
          const dlBtnEmpty = document.getElementById('inspector-download-file-btn');
          if (dlBtnEmpty) dlBtnEmpty.hidden = true;
          const sugEmpty = document.getElementById('inspector-suggestion-card');
          if (sugEmpty) sugEmpty.hidden = true;
          document.getElementById('document-annotation-layer').innerHTML = '';
          const errBarEmpty = document.getElementById('inspector-error-bar');
          if (errBarEmpty) errBarEmpty.hidden = true;
          document.getElementById('inspector-highlights-list').innerHTML = '';
          document.getElementById('inspector-issues-list').innerHTML = '<div class="issue-card" style="border-left-color:var(--border-light);"><strong>No Document Loaded</strong><p>Upload a project first to inspect documents.</p></div>';
          return;
        }
        activeDocId = id;
        insp.page = 1;
        insp.total = d.pages || 1;
        insp.autoFit = true;
        insp.highlightMode = 'all';
        insp.selectedAnnId = '';
        document.getElementById('inspector-doc-id-badge').textContent = id;
        document.getElementById('inspector-format-badge').textContent = d.format;
        const usedModel = d.modelUsed || 'Pending AI';
        document.getElementById('inspector-model-badge').textContent = `Model: ${usedModel}`;
        document.getElementById('inspector-heading').textContent = d.title;
        document.getElementById('inspector-doc-selector').value = id;
        document.getElementById('inspector-back-project-btn').setAttribute('data-project-id', d.projectId);
        const badge = document.getElementById('inspector-overall-badge');
        badge.className = `status-badge ${d.badgeClass}`;
        badge.textContent = d.badgeText;
        document.getElementById('inspector-current-page').value = '1';
        document.getElementById('inspector-total-pages').textContent = String(insp.total);
        document.getElementById('inspector-ocr-badge').textContent = `${d.ocr} OCR`;
        document.getElementById('inspector-ocr-footer-note').textContent = `Model: ${usedModel} · AI & OCR Confidence: ${d.ocr}`;
        document.getElementById('ex-doc-type').textContent = d.docType;
        document.getElementById('ex-ref-no').textContent = d.refNo;
        document.getElementById('ex-issuer').textContent = d.issuer;
        document.getElementById('ex-issue-date').textContent = d.date;
        document.getElementById('ex-total-amount').textContent = d.total;
        document.getElementById('ex-expected-amount').textContent = d.expected;
        document.getElementById('ex-authority-seal').textContent = d.seal;
        document.getElementById('ex-model-used').textContent = usedModel;
        document.getElementById('suggested-correction-body').textContent = d.fix;
        const sugCard = document.getElementById('inspector-suggestion-card');
        if (sugCard) {
          const needsOverrideOrFix = d.badgeText.startsWith('FAILED') || d.badgeText === 'NEEDS REVIEW' || (Array.isArray(d.issues) && d.issues.length > 0);
          sugCard.hidden = !needsOverrideOrFix;
        }
        document.getElementById('sheet-issuer-title').textContent = d.issuer.toUpperCase();
        document.getElementById('sheet-project-line').textContent = d.projectLabel;
        const sheetTotalEl = document.getElementById('sheet-total-line');
        sheetTotalEl.textContent = `Total: ${d.total}`;
        sheetTotalEl.style.color = (d.results && d.results.amount && d.results.amount.s === 'failed') ? '#DC2626' : '';
        const sheetStampEl = document.getElementById('sheet-stamp-label');
        sheetStampEl.textContent = d.seal;
        sheetStampEl.style.color = (d.results && d.results.authority && d.results.authority.s === 'failed') ? '#DC2626' : '';
        const sheetRefEl = document.getElementById('sheet-doc-ref');
        sheetRefEl.innerHTML = `${escapeHtml(d.refNo)} · ${escapeHtml(d.date)}<br>Page <span id="sheet-page-label">1 / ${insp.total}</span>`;
        sheetRefEl.style.color = (d.results && d.results.dates && d.results.dates.s === 'failed') ? '#DC2626' : '';

        const issuesBadge = document.getElementById('inspector-issues-badge');
        const resultsBadge = document.getElementById('inspector-results-badge');
        if (issuesBadge) { issuesBadge.className = `status-badge ${d.badgeClass}`; issuesBadge.textContent = d.badgeText; }
        if (resultsBadge) { resultsBadge.className = `status-badge ${d.badgeClass}`; resultsBadge.textContent = d.badgeText; }

        const issuesList = document.getElementById('inspector-issues-list');
        if (issuesList) {
          if (d.badgeText === 'PENDING AI') {
            issuesList.innerHTML = '<div class="issue-card" style="border-color:rgba(37,99,235,0.28);border-left-color:var(--blue-primary);"><strong>Waiting for AI Verification</strong><p>This uploaded file is stored in Supabase and has not been checked by AI yet.</p></div>';
          } else {
            issuesList.innerHTML = d.issues.length
              ? d.issues.map((iss, idx) => `<div class="issue-card"><strong><span class="issue-num-pill">#${idx + 1}</span>${escapeHtml(iss.title)}</strong><p>${escapeHtml(iss.desc)}</p>${iss.fix && iss.fix !== iss.desc ? `<p style="color:var(--red-ink);font-weight:600;margin-top:2px;">Fix: ${escapeHtml(iss.fix)}</p>` : ''}<button type="button" class="btn btn--secondary btn--xs" data-action="focus-annotation" data-target="${escapeHtml(iss.target)}">Highlight Error #${idx + 1}</button></div>`).join('')
              : '<div class="issue-card" style="border-color:rgba(16,185,129,0.28);border-left-color:#10B981;background:rgba(16,185,129,0.04);"><strong>All Verification Rules Passed</strong><p>No mistakes found in this document.</p></div>';
          }
        }

        const setCheck = (elId, r) => {
          const card = document.getElementById(elId);
          if (!card || !r) return;
          const m = statusMeta(r.s);
          const b = card.querySelector('.status-badge');
          if (b) { b.className = `status-badge ${m.cls}`; b.textContent = m.label; }
          const p = card.querySelector('p');
          if (p) p.textContent = r.text;
        };
        setCheck('check-mandatory-documents', d.results.mandatory);
        setCheck('check-authority-verification', d.results.authority);
        setCheck('check-amount-verification', d.results.amount);
        setCheck('check-date-verification', d.results.dates);
        setCheck('check-additional-checks', d.results.quality);

        renderRealDocumentPreview(d, mySeq);
      }

      const drawer = document.getElementById('mobile-nav-drawer');
      const mobileBtn = document.getElementById('mobile-menu-btn');

      function switchSettingsTab(tabName) {
        const target = (tabName && tabName !== 'all') ? tabName : 'general';
        document.querySelectorAll('#settings-subtabs [data-settings-tab]').forEach((btn) => {
          const active = btn.dataset.settingsTab === target;
          btn.classList.toggle('is-active', active);
          btn.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('[data-settings-panel]').forEach((p) => {
          p.hidden = p.dataset.settingsPanel !== target;
        });
      }

      document.querySelectorAll('#settings-subtabs [data-settings-tab]').forEach((btn) => {
        btn.addEventListener('click', () => switchSettingsTab(btn.dataset.settingsTab));
      });

      const VIEW_LABELS = {
        overview: 'Overview',
        projects: 'Projects',
        attention: 'Attention',
        documents: 'Documents',
        'failed-documents': 'Failed Docs',
        upload: 'Submit',
        'project-detail': 'Project',
        inspector: 'Inspector',
        notifications: 'Notifications',
        settings: 'Settings'
      };
      const viewHistoryStack = [{ view: 'overview', projectId: '', documentId: '' }];
      let currentViewName = 'overview';

      function resolveFallbackBack(curView) {
        if (curView === 'inspector') {
          return (activeProjectId && DEMO_PROJECTS[activeProjectId])
            ? { view: 'project-detail', projectId: activeProjectId }
            : { view: 'projects' };
        }
        if (curView === 'project-detail') return { view: 'projects' };
        if (curView === 'failed-documents') return { view: 'attention' };
        return { view: 'overview' };
      }

      function updateBackButtonsUI(curView) {
        const prevTarget = viewHistoryStack.length > 1
          ? viewHistoryStack[viewHistoryStack.length - 2]
          : resolveFallbackBack(curView);
        const label = VIEW_LABELS[prevTarget.view] || 'Overview';
        const navBackBtn = document.getElementById('navBackBtn');
        if (navBackBtn) {
          navBackBtn.hidden = curView === 'overview';
          navBackBtn.title = `Back to ${label}`;
          navBackBtn.setAttribute('aria-label', `Back to ${label}`);
        }
        document.querySelectorAll('[data-nav-back]:not(#navBackBtn)').forEach((btn) => {
          btn.textContent = `← ${label}`;
          btn.title = `Back to ${label}`;
        });
      }

      function goBackView() {
        const st = window.history && window.history.state;
        if (st && st.dcApp && Number(st.idx) > 0) {
          window.history.back();
          return;
        }
        if (viewHistoryStack.length > 1) {
          viewHistoryStack.pop();
          const prev = viewHistoryStack[viewHistoryStack.length - 1];
          switchView(prev.view, { projectId: prev.projectId, documentId: prev.documentId, fromBack: true });
          return;
        }
        const fb = resolveFallbackBack(currentViewName);
        switchView(fb.view, { projectId: fb.projectId, fromBack: true });
      }

      function switchView(viewName, opts = {}) {
        const resolved = (viewName === 'authorities' || viewName === 'settings-rules')
          ? 'settings'
          : (viewName === 'documents' ? 'projects' : viewName);
        if (resolved && !document.getElementById('view-' + resolved) && MENU_PAGE_MAP[resolved]) {
          const hash = (viewName === 'authorities' || viewName === 'settings-rules') ? `#${viewName}` : '';
          window.location.href = MENU_PAGE_MAP[resolved] + hash;
          return;
        }
        document.querySelectorAll('.view-panel').forEach((p) => {
          p.hidden = p.dataset.view !== resolved;
        });
        if (viewName === 'authorities') switchSettingsTab('authorities');
        else if (viewName === 'settings-rules') switchSettingsTab('rules');
        drawer.hidden = true;
        mobileBtn.setAttribute('aria-expanded', 'false');
        setNavNotificationsOpen(false);
        if (opts.projectId) loadProject(opts.projectId);
        if (opts.documentId) loadDoc(opts.documentId);

        const targetProj = opts.projectId || activeProjectId || '';
        const targetDoc = opts.documentId || activeDocId || '';
        if (!opts.fromHistory && !opts.fromBack && resolved) {
          const top = viewHistoryStack[viewHistoryStack.length - 1];
          const isSame = top && top.view === resolved
            && (resolved !== 'project-detail' || top.projectId === targetProj)
            && (resolved !== 'inspector' || top.documentId === targetDoc);
          if (!isSame) {
            viewHistoryStack.push({ view: resolved, projectId: targetProj, documentId: targetDoc });
            if (viewHistoryStack.length > 30) viewHistoryStack.shift();
            try {
              if (window.history && window.history.pushState) {
                const subBase = (NAV_MAP[resolved] === 'nav-projects') ? 'projects.html' : (NAV_MAP[resolved] === 'nav-attention' ? 'attention.html' : 'overview.html');
                const pageUrl = MENU_PAGE_MAP[resolved]
                  ? (viewName === 'authorities' || viewName === 'settings-rules' ? `${MENU_PAGE_MAP[resolved]}#${viewName}` : MENU_PAGE_MAP[resolved])
                  : `${subBase}#${resolved}`;
                window.history.pushState(
                  { dcApp: true, idx: viewHistoryStack.length - 1, view: resolved, projectId: targetProj, documentId: targetDoc },
                  '',
                  pageUrl
                );
              }
            } catch { }
          }
        }
        currentViewName = resolved;
        if (document.body) document.body.dataset.activeView = resolved;
        const pageTitleLabel = VIEW_LABELS[resolved] || 'Dashboard';
        document.title = `DocCheck — ${pageTitleLabel}`;

        const navId = NAV_MAP[resolved];
        document.querySelectorAll('.past-nav-link').forEach((a) => {
          const active = a.id === navId;
          a.classList.toggle('is-current', active);
          if (active) a.setAttribute('aria-current', 'page');
          else a.removeAttribute('aria-current');
        });
        document.querySelectorAll('#mobile-nav-drawer a').forEach((a) => {
          a.classList.toggle('is-current', a.dataset.viewTarget === resolved);
        });
        updateBackButtonsUI(resolved);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (resolved === 'inspector' && insp.autoFit) {
          requestAnimationFrame(() => fitInspectorToViewport(true));
        }
      }

      window.addEventListener('popstate', (e) => {
        const st = e.state;
        if (st && st.dcApp && st.view) {
          const keepLen = Math.max(1, Number(st.idx || 0) + 1);
          if (viewHistoryStack.length > keepLen) viewHistoryStack.length = keepLen;
          else if (viewHistoryStack.length < keepLen) {
            viewHistoryStack.push({ view: st.view, projectId: st.projectId || '', documentId: st.documentId || '' });
          }
          switchView(st.view, { projectId: st.projectId, documentId: st.documentId, fromHistory: true });
          return;
        }
        switchView(detectViewFromLocation(), { fromHistory: true });
      });

      const navNotificationsBtn = document.getElementById('topbar-notifications-btn');
      const navNotificationsPane = document.getElementById('navNotificationsPane');
      const navNotifCloseBtn = document.getElementById('nav-notif-close');

      function setNavNotificationsOpen(open) {
        const isTopOrCompact = (document.body.getAttribute('data-nav-dock') || 'top') === 'top' || window.innerWidth <= 1060;
        document.body.classList.toggle('is-nav-notif-open', open);
        navPill.classList.toggle('is-notif-open', open);
        navNotificationsPane.hidden = !open;
        navNotificationsBtn.classList.toggle('is-active', open);
        navNotificationsBtn.setAttribute('aria-expanded', String(open));
        if (navNotifCloseBtn) navNotifCloseBtn.textContent = isTopOrCompact ? 'Close' : '← Menu';
        if (open) {
          drawer.hidden = true;
          mobileBtn.setAttribute('aria-expanded', 'false');
        }
      }

      navNotificationsBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setNavNotificationsOpen(navNotificationsPane.hidden);
      });
      if (navNotifCloseBtn) navNotifCloseBtn.addEventListener('click', () => setNavNotificationsOpen(false));
      async function handleClearAllNotifications(emptyToast) {
        const wsCfg = getWorkspaceSettings();
        const unrev = wsCfg.urgentAlerts
          ? Object.values(DEMO_PROJECTS).filter((p) => {
            const ev = evaluateProject(p);
            return ev.aiVerified && (ev.status === 'failed' || ev.status === 'needs-review') && !p.overrideApproved && !isProjectReviewed(p.id);
          })
          : [];
        liveNotifications.forEach((n) => {
          const p = n.projectId ? DEMO_PROJECTS[n.projectId] : null;
          const ev = p ? evaluateProject(p) : null;
          if (!wsCfg.urgentAlerts || !ev || ev.status === 'passed' || isProjectReviewed(n.projectId)) n.isRead = true;
        });
        renderDashboard();
        if (unrev.length) {
          showToast(`${unrev.length} failed alert(s) stay red until you click & review those projects.`);
        } else {
          if (window.DocCheckDB && window.DocCheckDB.isReady()) {
            await window.DocCheckDB.markAllNotificationsRead().catch(() => {});
          }
          showToast(emptyToast);
        }
      }
      document.getElementById('nav-notif-mark-read').addEventListener('click', () => handleClearAllNotifications('Notifications cleared.'));
      document.addEventListener('click', (e) => {
        const gBtn = e.target.closest('[data-graph-series], [data-graph-line]');
        if (gBtn) {
          const key = gBtn.dataset.graphSeries || gBtn.dataset.graphLine;
          if (key) {
            selectedGraphSeriesKey = (key === 'all' || selectedGraphSeriesKey === key) ? 'all' : key;
            if (lastGraphSnapshot) {
              renderMultiLineGraph(lastGraphSnapshot.svgId, lastGraphSnapshot.labels, lastGraphSnapshot.series);
            }
            return;
          }
        }
        if (!navNotificationsPane.hidden && !document.getElementById('siteHeader').contains(e.target)) {
          setNavNotificationsOpen(false);
        }
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !navNotificationsPane.hidden) setNavNotificationsOpen(false);
        if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.closest && e.target.closest('[data-measure-rules-toggle]')) {
          e.preventDefault();
          e.target.closest('[data-measure-rules-toggle]').click();
        }
      });

      const selectedProjectIds = new Set();

      function syncBulkBarsUI() {
        Array.from(selectedProjectIds).forEach((pid) => {
          if (!DEMO_PROJECTS[pid]) selectedProjectIds.delete(pid);
        });
        document.querySelectorAll('[data-select-project]').forEach((cb) => {
          const pid = cb.dataset.selectProject;
          const on = selectedProjectIds.has(pid);
          cb.checked = on;
          const card = cb.closest('.project-card');
          if (card) card.classList.toggle('is-selected', on);
        });
        const cnt = selectedProjectIds.size;

        const updateBar = (barId, labelId, actionsId, allCbId, recheckBtnId, fastBtnId, delBtnId, emptyLabel, listSelector) => {
          const bar = document.getElementById(barId);
          const lbl = document.getElementById(labelId);
          const acts = document.getElementById(actionsId);
          const allCb = document.getElementById(allCbId);
          const recBtn = document.getElementById(recheckBtnId);
          const fBtn = document.getElementById(fastBtnId);
          const delBtn = document.getElementById(delBtnId);
          if (bar) bar.classList.toggle('has-selection', cnt > 0);
          if (lbl) lbl.textContent = cnt > 0 ? `${cnt} selected` : emptyLabel;
          if (acts) acts.style.display = cnt > 0 ? 'flex' : 'none';
          if (recBtn && !recBtn.disabled) recBtn.textContent = `Master Recheck (${cnt})`;
          if (fBtn && !fBtn.disabled) fBtn.textContent = `Fast Recheck (${cnt})`;
          if (delBtn && !delBtn.disabled) delBtn.textContent = `Delete (${cnt})`;
          if (allCb) {
            const visibleIds = Array.from(document.querySelectorAll(`${listSelector} [data-select-project]`))
              .filter((c) => { const row = c.closest('.project-card, .attention-item'); return row && !row.hidden; })
              .map((c) => c.dataset.selectProject);
            allCb.checked = visibleIds.length > 0 && visibleIds.every((id) => selectedProjectIds.has(id));
          }
        };
        updateBar('projects-bulk-bar', 'projects-select-count-label', 'projects-bulk-actions', 'projects-select-all-cb', 'projects-bulk-recheck-btn', 'projects-bulk-fast-btn', 'projects-bulk-delete-btn', 'Select Projects', '#projects-grid');
        updateBar('attention-bulk-bar', 'attention-select-count-label', 'attention-bulk-actions', 'attention-select-all-cb', 'attention-bulk-recheck-btn', 'attention-bulk-fast-btn', 'attention-bulk-delete-btn', 'Select Alerts', '#attention-queue-list');
      }

      function askConfirmDelete({ title, message, confirmText = 'Delete' }) {
        const modal = document.getElementById('dc-confirm-modal');
        const titleEl = document.getElementById('dc-confirm-title');
        const msgEl = document.getElementById('dc-confirm-msg');
        const okBtn = document.getElementById('dc-confirm-ok');
        const cancelBtn = document.getElementById('dc-confirm-cancel');
        if (!modal || !okBtn || !cancelBtn) return Promise.resolve(true);
        if (titleEl) titleEl.textContent = title || 'Confirm Delete';
        if (msgEl) msgEl.textContent = message || 'Are you sure you want to delete?';
        okBtn.textContent = confirmText;
        modal.hidden = false;
        return new Promise((resolve) => {
          const cleanup = (ans) => {
            modal.hidden = true;
            okBtn.removeEventListener('click', onOk);
            cancelBtn.removeEventListener('click', onCancel);
            modal.removeEventListener('click', onBackdrop);
            document.removeEventListener('keydown', onEsc);
            resolve(ans);
          };
          const onOk = () => cleanup(true);
          const onCancel = () => cleanup(false);
          const onBackdrop = (ev) => { if (ev.target === modal) cleanup(false); };
          const onEsc = (ev) => { if (ev.key === 'Escape') cleanup(false); };
          okBtn.addEventListener('click', onOk);
          cancelBtn.addEventListener('click', onCancel);
          modal.addEventListener('click', onBackdrop);
          document.addEventListener('keydown', onEsc);
          okBtn.focus();
        });
      }

      async function handleBulkDeleteProjects(triggerBtn) {
        const ids = Array.from(selectedProjectIds).filter((id) => DEMO_PROJECTS[id]);
        if (!ids.length) return;
        const ok = await askConfirmDelete({
          title: `Delete ${ids.length} Selected Project${ids.length === 1 ? '' : 's'}?`,
          message: `This permanently deletes ${ids.length} selected project${ids.length === 1 ? '' : 's'} and all uploaded documents.`,
          confirmText: `Delete (${ids.length})`
        });
        if (!ok) return;

        if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = `Deleting (${ids.length})...`; }
        try {
          for (const pid of ids) {
            if (window.DocCheckDB && window.DocCheckDB.isReady()) {
              await window.DocCheckDB.deleteProject(pid);
            }
            clearProjectReviewed(pid);
            autoRetryAttempted.delete(pid);
            activeVerifyInFlight.delete(pid);
            const p = DEMO_PROJECTS[pid];
            if (p && Array.isArray(p.docs)) p.docs.forEach((d) => { if (d && d.id) delete DEMO_DOCS[d.id]; });
            delete DEMO_PROJECTS[pid];
            selectedProjectIds.delete(pid);
            if (lastUploadedProjectCode === pid) lastUploadedProjectCode = '';
          }
          liveNotifications = liveNotifications.filter((n) => !ids.includes(n.projectId) && DEMO_PROJECTS[n.projectId]);
          renderDashboard();
          if (window.DocCheckDB && window.DocCheckDB.isReady()) {
            await syncFromSupabase(false);
          }
          if (ids.includes(activeProjectId)) {
            const nextProjId = Object.keys(DEMO_PROJECTS)[0] || '';
            loadProject(nextProjId);
            const nextDocId = Object.keys(DEMO_DOCS)[0] || '';
            if (!DEMO_DOCS[activeDocId]) loadDoc(nextDocId);
            const curView = document.querySelector('.view-panel:not([hidden])');
            if (curView && (curView.dataset.view === 'project-detail' || curView.dataset.view === 'inspector')) {
              switchView('projects');
            }
          }
          showToast(`Deleted ${ids.length} project(s).`);
        } catch (err) {
          showToast(`Bulk delete error: ${err && err.message ? err.message : 'Check permissions'}`);
        } finally {
          if (triggerBtn) triggerBtn.disabled = false;
          syncBulkBarsUI();
        }
      }

      async function handleBulkRecheckProjects(triggerBtn, mode = 'master') {
        const ids = Array.from(selectedProjectIds).filter((id) => DEMO_PROJECTS[id]);
        if (!ids.length) return;
        if (!window.DocCheckAI || typeof window.DocCheckAI.verifyProject !== 'function') {
          showToast('AI verifier is not loaded yet.');
          return;
        }
        const actionsWrap = triggerBtn ? triggerBtn.parentElement : null;
        const siblingDelBtn = actionsWrap ? actionsWrap.querySelector('[id$="-bulk-delete-btn"]') : null;
        const siblingRecBtn = actionsWrap ? actionsWrap.querySelector('[id$="-bulk-recheck-btn"]') : null;
        const siblingFastBtn = actionsWrap ? actionsWrap.querySelector('[id$="-bulk-fast-btn"]') : null;
        const bulkModelSel = actionsWrap ? actionsWrap.querySelector('.dc-bulk-model-select') : null;
        const rawBulkModel = bulkModelSel ? bulkModelSel.value : (window.DocCheckAI ? window.DocCheckAI.getPreferredModel() : 'auto');
        let chosenBulkModel = rawBulkModel;
        const isBulkPool = !chosenBulkModel || chosenBulkModel === 'auto' || chosenBulkModel === 'auto-high' || chosenBulkModel === 'auto-fast';
        if (isBulkPool && mode === 'fast' && chosenBulkModel !== 'auto-fast') {
          chosenBulkModel = 'auto-fast';
        } else if (!isBulkPool) {
          chosenBulkModel = rawBulkModel;
        }
        if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = `Rechecking 0/${ids.length}...`; }
        if (siblingDelBtn) siblingDelBtn.disabled = true;
        if (siblingRecBtn && siblingRecBtn !== triggerBtn) siblingRecBtn.disabled = true;
        if (siblingFastBtn && siblingFastBtn !== triggerBtn) siblingFastBtn.disabled = true;
        if (bulkModelSel) bulkModelSel.disabled = true;

        let okCount = 0;
        let skipCount = 0;
        let failCount = 0;
        const modeLabel = mode === 'master' ? 'Master Recheck' : 'Fast Recheck';
        try {
          for (let idx = 0; idx < ids.length; idx++) {
            const pid = ids[idx];
            const proj = DEMO_PROJECTS[pid];
            if (!proj || !Array.isArray(proj.docs) || proj.docs.length === 0) {
              skipCount++;
              continue;
            }
            if (triggerBtn) triggerBtn.textContent = `${mode === 'master' ? 'Master' : 'Fast'} ${idx + 1}/${ids.length}...`;
            autoRetryAttempted.add(pid);
            const projMeta = { ...computeDocProfile(proj.docs), mode };
            startAiJob(pid, {
              name: proj.name,
              fileCount: proj.docs.length,
              fileMeta: projMeta,
              modelId: chosenBulkModel,
              batchLabel: `${idx + 1}/${ids.length}`,
              phase: `Bulk ${modeLabel}`
            });
            renderDashboard();
            try {
              clearProjectReviewed(pid);
              proj.overrideApproved = false;
              if (window.DocCheckDB && window.DocCheckDB.isReady() && typeof window.DocCheckDB.clearProjectOverride === 'function') {
                await window.DocCheckDB.clearProjectOverride(pid);
              }
              const out = await window.DocCheckAI.verifyProject(pid, chosenBulkModel, projMeta);
              const outSt = out && out.result && out.result.project_status;
              okCount++;
              await syncFromSupabase(false);
              const sp = DEMO_PROJECTS[pid];
              const sev = sp ? evaluateProject(sp) : null;
              const finalSt = (outSt && ['PASSED', 'FAILED', 'NEEDS REVIEW'].includes(outSt))
                ? outSt
                : (sev ? (sev.status === 'passed' ? 'PASSED' : (sev.status === 'failed' ? 'FAILED' : 'NEEDS REVIEW')) : 'NEEDS REVIEW');
              finishAiJob(pid, { status: finalSt });
            } catch (err) {
              failCount++;
              finishAiJob(pid, { status: 'NEEDS REVIEW', error: true });
              console.warn(`Bulk recheck failed for ${pid}:`, err && err.message ? err.message : err);
            }
          }
          selectedProjectIds.clear();
          const summaryParts = [];
          if (okCount) summaryParts.push(`${okCount} rechecked`);
          if (skipCount) summaryParts.push(`${skipCount} skipped (no files)`);
          if (failCount) summaryParts.push(`${failCount} failed/limited`);
          showToast(`Bulk ${modeLabel}: ${summaryParts.join(', ') || 'done'}.`);
        } finally {
          if (triggerBtn) triggerBtn.disabled = false;
          if (siblingDelBtn) siblingDelBtn.disabled = false;
          if (siblingRecBtn) siblingRecBtn.disabled = false;
          if (siblingFastBtn) siblingFastBtn.disabled = false;
          if (bulkModelSel) bulkModelSel.disabled = false;
          syncBulkBarsUI();
        }
      }

      const wireBulkControls = (allCbId, clearBtnId, recheckBtnId, fastBtnId, delBtnId, listSelector) => {
        const allCb = document.getElementById(allCbId);
        const clr = document.getElementById(clearBtnId);
        const rec = document.getElementById(recheckBtnId);
        const fst = document.getElementById(fastBtnId);
        const del = document.getElementById(delBtnId);
        if (allCb) {
          allCb.addEventListener('change', () => {
            const visibleIds = Array.from(document.querySelectorAll(`${listSelector} [data-select-project]`))
              .filter((c) => { const row = c.closest('.project-card, .attention-item'); return row && !row.hidden; })
              .map((c) => c.dataset.selectProject);
            if (allCb.checked) visibleIds.forEach((id) => selectedProjectIds.add(id));
            else visibleIds.forEach((id) => selectedProjectIds.delete(id));
            syncBulkBarsUI();
          });
        }
        if (clr) clr.addEventListener('click', () => { selectedProjectIds.clear(); syncBulkBarsUI(); });
        if (rec) rec.addEventListener('click', () => handleBulkRecheckProjects(rec, 'master'));
        if (fst) fst.addEventListener('click', () => handleBulkRecheckProjects(fst, 'fast'));
        if (del) del.addEventListener('click', () => handleBulkDeleteProjects(del));
      };
      wireBulkControls('projects-select-all-cb', 'projects-bulk-clear-btn', 'projects-bulk-recheck-btn', 'projects-bulk-fast-btn', 'projects-bulk-delete-btn', '#projects-grid');
      wireBulkControls('attention-select-all-cb', 'attention-bulk-clear-btn', 'attention-bulk-recheck-btn', 'attention-bulk-fast-btn', 'attention-bulk-delete-btn', '#attention-queue-list');

      document.addEventListener('change', (e) => {
        const cb = e.target.closest('[data-select-project]');
        if (!cb) return;
        const pid = cb.dataset.selectProject;
        if (cb.checked) selectedProjectIds.add(pid);
        else selectedProjectIds.delete(pid);
        syncBulkBarsUI();
      });

      async function handleDeleteProject(projectId, triggerBtn) {
        if (!projectId) return;
        const p = DEMO_PROJECTS[projectId];
        const label = p ? `${p.name} (${projectId})` : projectId;
        const ok = await askConfirmDelete({
          title: `Delete ${projectId}?`,
          message: `Remove "${label}" and all of its documents permanently?`,
          confirmText: 'Delete Project'
        });
        if (!ok) return;

        const origHtml = triggerBtn ? triggerBtn.innerHTML : '';
        if (triggerBtn) { triggerBtn.disabled = true; triggerBtn.textContent = '…'; }
        try {
          if (window.DocCheckDB && window.DocCheckDB.isReady()) {
            await window.DocCheckDB.deleteProject(projectId);
          }
          clearProjectReviewed(projectId);
          autoRetryAttempted.delete(projectId);
          activeVerifyInFlight.delete(projectId);
          selectedProjectIds.delete(projectId);
          if (lastUploadedProjectCode === projectId) lastUploadedProjectCode = '';
          if (p && Array.isArray(p.docs)) {
            p.docs.forEach((d) => { if (d && d.id) delete DEMO_DOCS[d.id]; });
          }
          delete DEMO_PROJECTS[projectId];
          liveNotifications = liveNotifications.filter((n) => n.projectId !== projectId && DEMO_PROJECTS[n.projectId]);
          renderDashboard();

          if (window.DocCheckDB && window.DocCheckDB.isReady()) {
            await syncFromSupabase(false);
          }
          if (activeProjectId === projectId) {
            const nextId = Object.keys(DEMO_PROJECTS)[0] || '';
            loadProject(nextId);
            if (!DEMO_DOCS[activeDocId]) loadDoc(Object.keys(DEMO_DOCS)[0] || '');
            const curView = document.querySelector('.view-panel:not([hidden])');
            if (curView && (curView.dataset.view === 'project-detail' || curView.dataset.view === 'inspector')) {
              switchView('projects');
            }
          }
          showToast(`Deleted project ${projectId}.`);
        } catch (err) {
          showToast(`Delete failed: ${err && err.message ? err.message : 'Check permissions'}`);
        } finally {
          if (triggerBtn) { triggerBtn.disabled = false; triggerBtn.innerHTML = origHtml; }
        }
      }

      let popoverProjectId = '';
      let popoverAnchorBtn = null;

      function closeRecheckPopover() {
        const pop = document.getElementById('dc-recheck-popover');
        if (pop) pop.hidden = true;
        popoverProjectId = '';
        popoverAnchorBtn = null;
      }

      function openRecheckPopover(pid, anchorBtn) {
        const pop = document.getElementById('dc-recheck-popover');
        if (!pop) {
          runRecheckForProject(pid, { btn: anchorBtn, mode: 'master', afterDone: () => { if (activeProjectId === pid) loadProject(pid); } });
          return;
        }
        if (!pop.hidden && popoverProjectId === pid) {
          closeRecheckPopover();
          return;
        }
        popoverProjectId = pid;
        popoverAnchorBtn = anchorBtn;
        const proj = DEMO_PROJECTS[pid];
        const titleEl = document.getElementById('dc-pop-title');
        if (titleEl) titleEl.textContent = proj ? `Recheck ${pid} · ${proj.name}` : `Recheck ${pid}`;
        const sel = document.getElementById('dc-popover-model-select');
        if (sel && window.DocCheckAI) sel.value = window.DocCheckAI.getPreferredModel();
        pop.hidden = false;

        const rect = anchorBtn.getBoundingClientRect();
        const pw = Math.max(240, pop.offsetWidth || Math.min(300, window.innerWidth - 20));
        const ph = pop.offsetHeight || 220;
        const left = Math.max(10, Math.min(window.innerWidth - pw - 10, rect.right - pw));
        let top = rect.bottom + 6;
        if (top + ph > window.innerHeight - 10) {
          top = rect.top - ph - 6;
        }
        top = Math.max(10, Math.min(window.innerHeight - ph - 10, top));
        pop.style.left = `${Math.round(left)}px`;
        pop.style.top = `${Math.round(top)}px`;
      }

      document.getElementById('dc-pop-close-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        closeRecheckPopover();
      });
      document.getElementById('dc-pop-master-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = popoverProjectId;
        const btn = popoverAnchorBtn;
        const modelSel = document.getElementById('dc-popover-model-select');
        closeRecheckPopover();
        if (pid) runRecheckForProject(pid, { btn, modelSel, mode: 'master', afterDone: () => { if (activeProjectId === pid) loadProject(pid); } });
      });
      document.getElementById('dc-pop-fast-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = popoverProjectId;
        const btn = popoverAnchorBtn;
        const modelSel = document.getElementById('dc-popover-model-select');
        closeRecheckPopover();
        if (pid) runRecheckForProject(pid, { btn, modelSel, mode: 'fast', afterDone: () => { if (activeProjectId === pid) loadProject(pid); } });
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeRecheckPopover();
      });

      document.addEventListener('click', (e) => {
        const pop = document.getElementById('dc-recheck-popover');
        if (pop && !pop.hidden && !pop.contains(e.target) && !e.target.closest('[data-recheck-project]')) {
          closeRecheckPopover();
        }
        const backBtn = e.target.closest('[data-nav-back]');
        if (backBtn) {
          e.preventDefault();
          e.stopPropagation();
          goBackView();
          return;
        }
        if (e.target.closest('.proj-select-wrap, [data-select-project]')) {
          e.stopPropagation();
          return;
        }
        if (e.target.closest('.project-card__details') && !e.target.closest('[data-view-target], [data-doc-action], [data-delete-project], [data-recheck-project]')) {
          e.stopPropagation();
          return;
        }
        const measureToggle = e.target.closest('[data-measure-rules-toggle]');
        if (measureToggle) {
          e.stopPropagation();
          const pid = measureToggle.dataset.measureRulesToggle;
          const wrap = measureToggle.closest('.pd-measuring-grid');
          const panel = wrap ? wrap.querySelector(`[data-inline-rules-panel="${CSS.escape(pid)}"]`) : null;
          if (panel && wrap) {
            const open = panel.hidden;
            panel.hidden = !open;
            wrap.querySelectorAll('[data-measure-rules-toggle]').forEach((box) => {
              box.classList.toggle('is-open', open);
              box.setAttribute('aria-expanded', String(open));
              const hint = box.querySelector('.measure-box__hint');
              if (hint) {
                const isMand = box.textContent.includes('Mandatory');
                hint.textContent = open ? 'Hide Rules ▴' : (isMand ? 'View Rules ▾' : 'Rules ▾');
              }
            });
          }
          return;
        }
        const detBtn = e.target.closest('[data-toggle-card-details]');
        if (detBtn) {
          e.stopPropagation();
          const card = detBtn.closest('.project-card');
          const detailsEl = card ? card.querySelector('.project-card__details') : null;
          if (detailsEl) {
            const isOpen = detailsEl.hidden;
            detailsEl.hidden = !isOpen;
            detBtn.setAttribute('aria-expanded', String(isOpen));
            detBtn.textContent = isOpen ? '▴' : '▾';
          }
          return;
        }
        const recheckBtn = e.target.closest('[data-recheck-project]');
        if (recheckBtn) {
          e.stopPropagation();
          const pid = recheckBtn.dataset.recheckProject;
          openRecheckPopover(pid, recheckBtn);
          return;
        }
        const delBtn = e.target.closest('[data-delete-project]');
        if (delBtn) {
          e.stopPropagation();
          handleDeleteProject(delBtn.dataset.deleteProject, delBtn);
          return;
        }
        const t = e.target.closest('[data-view-target]');
        if (!t) return;
        if (t.tagName === 'A') {
          const tgtView = (t.dataset.viewTarget === 'authorities' || t.dataset.viewTarget === 'settings-rules') ? 'settings' : (t.dataset.viewTarget === 'documents' ? 'projects' : t.dataset.viewTarget);
          if (tgtView && !document.getElementById('view-' + tgtView)) {
            return;
          }
          e.preventDefault();
        }
        if (t.dataset.viewTarget === 'inspector') {
          const revProjId = t.dataset.projectId || activeProjectId;
          if (revProjId) markProjectReviewed(revProjId, false);
        }
        switchView(t.dataset.viewTarget, {
          projectId: t.dataset.projectId,
          documentId: t.dataset.documentId
        });
      });

      mobileBtn.addEventListener('click', () => {
        setNavNotificationsOpen(false);
        drawer.hidden = !drawer.hidden;
        mobileBtn.setAttribute('aria-expanded', String(!drawer.hidden));
      });

      /* Overview & Minimalist Show-More Pagination Filters */
      let ovStatus = 'all';
      let ovShowAll = false;
      function applyListCap(items, cap, expanded, wrapEl, itemWord, onToggle) {
        if (!wrapEl) return;
        const hiddenByCap = !expanded && items.length > cap;
        if (hiddenByCap) {
          items.slice(cap).forEach((el) => { el.hidden = true; });
        }
        if (items.length <= cap) {
          wrapEl.hidden = true;
          wrapEl.innerHTML = '';
          return;
        }
        wrapEl.hidden = false;
        const extra = items.length - cap;
        wrapEl.innerHTML = `<button type="button" class="btn btn--secondary btn--xs">${expanded ? `Show fewer ${itemWord}` : `Show all ${items.length} ${itemWord} (+${extra} more)`}</button>`;
        wrapEl.querySelector('button').onclick = onToggle;
      }

      function matchesCardQuery(card, rawQuery) {
        const q = String(rawQuery || '').trim().toLowerCase();
        const matchEl = card.querySelector('.project-card__match');
        if (!q) {
          if (matchEl) { matchEl.hidden = true; matchEl.textContent = ''; }
          return true;
        }
        const tokens = q.split(/\s+/).filter(Boolean);
        const hay = `${card.dataset.search || ''} ${card.textContent.toLowerCase()}`;
        const hit = tokens.every((t) => hay.includes(t));
        if (matchEl) {
          if (hit && card.dataset.files) {
            const files = card.dataset.files.split(' | ').filter(Boolean);
            const matchedFile = files.find((f) => {
              const fl = f.toLowerCase();
              return tokens.every((t) => fl.includes(t));
            }) || files.find((f) => tokens.some((t) => f.toLowerCase().includes(t)));
            if (matchedFile) {
              matchEl.textContent = `Matched: ${matchedFile}`;
              matchEl.hidden = false;
            } else {
              matchEl.hidden = true;
              matchEl.textContent = '';
            }
          } else {
            matchEl.hidden = true;
            matchEl.textContent = '';
          }
        }
        return hit;
      }

      function applyProjectSearchFilter({ selector, activeStatus, query, cap, expanded, moreWrapId, itemWord, emptyBoxId, onToggleExpand, onResetAll, onClearQuery }) {
        const rawQ = String(query || '').trim();
        const isFiltered = Boolean(rawQ) || activeStatus !== 'all';
        const cards = Array.from(document.querySelectorAll(selector));
        const matched = [];
        let queryHitsAnyStatus = 0;

        cards.forEach((card) => {
          const queryOk = matchesCardQuery(card, rawQ);
          if (queryOk) queryHitsAnyStatus += 1;
          const statusOk = activeStatus === 'all' || card.dataset.status === activeStatus;
          const ok = statusOk && queryOk;
          card.hidden = !ok;
          if (ok) matched.push(card);
        });

        applyListCap(matched, cap, isFiltered || expanded, document.getElementById(moreWrapId), itemWord, onToggleExpand);

        const emptyEl = document.getElementById(emptyBoxId);
        if (emptyEl) {
          if (cards.length > 0 && matched.length === 0 && (rawQ || activeStatus !== 'all')) {
            emptyEl.hidden = false;
            if (rawQ && activeStatus !== 'all' && queryHitsAnyStatus > 0) {
              emptyEl.innerHTML = `<span>No matching ${escapeHtml(activeStatus)} results for "<strong>${escapeHtml(rawQ)}</strong>" — <strong>${queryHitsAnyStatus}</strong> match${queryHitsAnyStatus === 1 ? '' : 'es'} under <strong>All</strong>.</span><div style="display:flex;gap:8px;flex-wrap:wrap;"><button type="button" class="btn btn--primary btn--xs" data-empty-act="show-all">Show All Matches</button><button type="button" class="btn btn--secondary btn--xs" data-empty-act="clear">Clear Search</button></div>`;
            } else {
              emptyEl.innerHTML = `<span>No project, file, folder, or .zip matched ${rawQ ? `"<strong>${escapeHtml(rawQ)}</strong>"` : 'this filter'}.</span><button type="button" class="btn btn--secondary btn--xs" data-empty-act="clear">Clear Filter</button>`;
            }
            emptyEl.querySelectorAll('[data-empty-act]').forEach((b) => {
              b.onclick = () => {
                if (b.dataset.emptyAct === 'show-all' && onResetAll) onResetAll();
                else if (onClearQuery) onClearQuery();
              };
            });
          } else {
            emptyEl.hidden = true;
            emptyEl.innerHTML = '';
          }
        }
      }

      let ovSearchValue = '';
      function setOverviewSearchValue(val) {
        ovSearchValue = String(val || '');
        ['global-search-input', 'overview-projects-search'].forEach((id) => {
          const el = document.getElementById(id);
          if (el && el.value !== ovSearchValue) el.value = ovSearchValue;
        });
        ['global-search-clear', 'overview-search-clear'].forEach((id) => {
          const btn = document.getElementById(id);
          if (btn) btn.hidden = !ovSearchValue.trim();
        });
      }

      function filterOverviewTable() {
        applyProjectSearchFilter({
          selector: '#recent-projects-tbody .project-card',
          activeStatus: ovStatus,
          query: ovSearchValue,
          cap: 4,
          expanded: ovShowAll,
          moreWrapId: 'overview-more-wrap',
          itemWord: 'projects',
          emptyBoxId: 'overview-search-empty',
          onToggleExpand: () => { ovShowAll = !ovShowAll; filterOverviewTable(); },
          onResetAll: () => {
            ovStatus = 'all';
            document.querySelectorAll('#overview-status-pills .filter-pill').forEach((p) => p.classList.toggle('is-active', p.dataset.ovStatus === 'all'));
            filterOverviewTable();
          },
          onClearQuery: () => {
            ovStatus = 'all';
            document.querySelectorAll('#overview-status-pills .filter-pill').forEach((p) => p.classList.toggle('is-active', p.dataset.ovStatus === 'all'));
            setOverviewSearchValue('');
            filterOverviewTable();
          }
        });
      }

      function wireSearchInputs(configs) {
        configs.forEach(({ inputIds, clearIds, submitIds, getValue, setValue, onFilter, onCommit }) => {
          const syncClear = (v) => clearIds.forEach((id) => {
            const b = document.getElementById(id);
            if (b) b.hidden = !String(v || '').trim();
          });
          inputIds.forEach((id) => {
            const inp = document.getElementById(id);
            if (!inp) return;
            inp.addEventListener('input', () => {
              setValue(inp.value);
              syncClear(inp.value);
              onFilter();
            });
            inp.addEventListener('search', () => {
              setValue(inp.value);
              syncClear(inp.value);
              onFilter();
            });
            inp.addEventListener('keydown', (e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                setValue(inp.value);
                syncClear(inp.value);
                onFilter();
                if (onCommit) onCommit(inp.value);
              }
            });
          });
          clearIds.forEach((id, idx) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener('click', () => {
              setValue('');
              syncClear('');
              onFilter();
              const targetInp = document.getElementById(inputIds[idx] || inputIds[0]);
              if (targetInp) targetInp.focus();
            });
          });
          submitIds.forEach((id, idx) => {
            const btn = document.getElementById(id);
            if (!btn) return;
            btn.addEventListener('click', () => {
              const srcInp = document.getElementById(inputIds[idx] || inputIds[0]);
              const val = srcInp ? srcInp.value : getValue();
              setValue(val);
              syncClear(val);
              onFilter();
              if (onCommit) onCommit(val);
            });
          });
        });
      }

      document.querySelectorAll('#overview-status-pills .filter-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          document.querySelectorAll('#overview-status-pills .filter-pill').forEach((p) => p.classList.remove('is-active'));
          pill.classList.add('is-active');
          ovStatus = pill.dataset.ovStatus;
          filterOverviewTable();
        });
      });

      /* Projects & Attention & Documents Filters */
      let projStatus = 'all';
      let projShowAll = false;
      function filterProjects() {
        const inp = document.getElementById('projects-search-input');
        const q = inp ? inp.value : '';
        applyProjectSearchFilter({
          selector: '#projects-grid .project-card',
          activeStatus: projStatus,
          query: q,
          cap: 6,
          expanded: projShowAll,
          moreWrapId: 'projects-more-wrap',
          itemWord: 'projects',
          emptyBoxId: 'projects-search-empty',
          onToggleExpand: () => { projShowAll = !projShowAll; filterProjects(); },
          onResetAll: () => {
            projStatus = 'all';
            document.querySelectorAll('#projects-status-filters .filter-pill').forEach((p) => p.classList.toggle('is-active', p.dataset.statusFilter === 'all'));
            filterProjects();
          },
          onClearQuery: () => {
            projStatus = 'all';
            document.querySelectorAll('#projects-status-filters .filter-pill').forEach((p) => p.classList.toggle('is-active', p.dataset.statusFilter === 'all'));
            if (inp) inp.value = '';
            const cBtn = document.getElementById('projects-search-clear');
            if (cBtn) cBtn.hidden = true;
            filterProjects();
          }
        });
        syncBulkBarsUI();
      }
      document.querySelectorAll('#projects-status-filters .filter-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          document.querySelectorAll('#projects-status-filters .filter-pill').forEach((p) => p.classList.remove('is-active'));
          pill.classList.add('is-active');
          projStatus = pill.dataset.statusFilter;
          filterProjects();
        });
      });

      let attShowAll = false;
      function filterAttention() {
        const q = document.getElementById('attention-search-input')?.value || '';
        const sev = document.getElementById('attention-severity-filter')?.value || 'all';
        const isFiltered = Boolean(q.trim()) || sev !== 'all';
        const matched = [];
        document.querySelectorAll('#attention-queue-list .project-card').forEach((row) => {
          const ok = (sev === 'all' || row.dataset.severity === sev) && matchesCardQuery(row, q);
          row.hidden = !ok;
          if (ok) matched.push(row);
        });
        applyListCap(matched, 6, isFiltered || attShowAll, document.getElementById('attention-more-wrap'), 'alerts', () => {
          attShowAll = !attShowAll;
          filterAttention();
        });
        syncBulkBarsUI();
      }
      document.getElementById('attention-severity-filter')?.addEventListener('change', filterAttention);

      let docStatus = 'all';
      function filterDocs() {
        const q = document.getElementById('documents-search-input').value;
        document.querySelectorAll('#documents-tbody .project-card').forEach((card) => {
          card.hidden = !((docStatus === 'all' || card.dataset.status === docStatus) && matchesCardQuery(card, q));
        });
      }
      document.querySelectorAll('#documents-tab-pills .filter-pill').forEach((pill) => {
        pill.addEventListener('click', () => {
          document.querySelectorAll('#documents-tab-pills .filter-pill').forEach((p) => p.classList.remove('is-active'));
          pill.classList.add('is-active');
          docStatus = pill.dataset.docFilter;
          filterDocs();
        });
      });

      wireSearchInputs([
        {
          inputIds: ['global-search-input', 'overview-projects-search'],
          clearIds: ['global-search-clear', 'overview-search-clear'],
          submitIds: ['global-search-submit', 'overview-search-submit'],
          getValue: () => ovSearchValue,
          setValue: setOverviewSearchValue,
          onFilter: filterOverviewTable,
          onCommit: (val) => {
            const sec = document.getElementById('overview-recent-projects-section');
            if (sec && String(val || '').trim()) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        },
        {
          inputIds: ['projects-search-input'],
          clearIds: ['projects-search-clear'],
          submitIds: ['projects-search-submit'],
          getValue: () => (document.getElementById('projects-search-input')?.value || ''),
          setValue: (v) => { const el = document.getElementById('projects-search-input'); if (el) el.value = v; },
          onFilter: filterProjects
        },
        {
          inputIds: ['attention-search-input'],
          clearIds: ['attention-search-clear'],
          submitIds: ['attention-search-submit'],
          getValue: () => (document.getElementById('attention-search-input')?.value || ''),
          setValue: (v) => { const el = document.getElementById('attention-search-input'); if (el) el.value = v; },
          onFilter: filterAttention
        },
        {
          inputIds: ['documents-search-input'],
          clearIds: ['documents-search-clear'],
          submitIds: ['documents-search-submit'],
          getValue: () => (document.getElementById('documents-search-input')?.value || ''),
          setValue: (v) => { const el = document.getElementById('documents-search-input'); if (el) el.value = v; },
          onFilter: filterDocs
        }
      ]);

      /* Upload (Supports Individual Files, Folders, Dropped Folders, ZIPs & All Document Types) */
      const ignoredOsFiles = new Set(['.ds_store', 'thumbs.db', 'desktop.ini']);
      const dropzone = document.getElementById('upload-dropzone');
      const fileInput = document.getElementById('upload-file-input');
      const folderInput = document.getElementById('upload-folder-input');
      const zipInput = document.getElementById('upload-zip-input');
      const selectedList = document.getElementById('selected-documents-list');
      let queuedUploadFiles = [];

      document.getElementById('btn-select-files').addEventListener('click', () => fileInput.click());
      document.getElementById('btn-upload-folder').addEventListener('click', () => folderInput.click());
      document.getElementById('btn-upload-zip').addEventListener('click', () => zipInput.click());

      function updateQueueCount() {
        document.getElementById('selected-docs-count-pill').textContent = `${selectedList.children.length} Ready`;
      }
      function addFiles(files) {
        if (queuedUploadFiles.length === 0) {
          Array.from(selectedList.children).forEach((el) => {
            if (!el.dataset.queuedId) el.remove();
          });
        }
        Array.from(files).forEach((f) => {
          const baseName = (f.name || '').trim();
          if (!baseName || ignoredOsFiles.has(baseName.toLowerCase()) || baseName.startsWith('~$')) return;
          const displayLabel = f.webkitRelativePath || baseName;
          const ext = (baseName.includes('.') ? baseName.split('.').pop() : 'FILE').toLowerCase();
          const qid = `qf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
          queuedUploadFiles.push({ id: qid, file: f });
          const li = document.createElement('li');
          li.className = 'selected-file-item';
          li.dataset.queuedId = qid;
          li.innerHTML = `<div class="selected-file-item__info"><span class="format-chip">${escapeHtml(ext.toUpperCase())}</span><div><p class="selected-file-item__name">${escapeHtml(displayLabel)}</p><p class="selected-file-item__meta">${Math.max(1, Math.round((f.size || 0) / 1024))} KB · Ready for Supabase</p></div></div><button type="button" class="icon-btn icon-btn--danger" data-action="remove-selected-file" aria-label="Remove"><i class="lucide-icon" data-lucide="trash-2"></i></button>`;
          selectedList.appendChild(li);
        });
        updateQueueCount();
        initIcons();
      }
      async function readEntryFiles(entry, collected) {
        if (entry.isFile) {
          const f = await new Promise((res, rej) => entry.file(res, rej));
          collected.push(f);
        } else if (entry.isDirectory) {
          const reader = entry.createReader();
          let batch = [];
          do {
            batch = await new Promise((res, rej) => reader.readEntries(res, rej));
            for (const sub of batch) await readEntryFiles(sub, collected);
          } while (batch.length > 0);
        }
      }
      fileInput.addEventListener('change', () => addFiles(fileInput.files));
      folderInput.addEventListener('change', () => addFiles(folderInput.files));
      zipInput.addEventListener('change', () => addFiles(zipInput.files));
      dropzone.addEventListener('dragover', (e) => { e.preventDefault(); dropzone.classList.add('is-dragover'); });
      dropzone.addEventListener('dragleave', () => dropzone.classList.remove('is-dragover'));
      dropzone.addEventListener('drop', async (e) => {
        e.preventDefault();
        dropzone.classList.remove('is-dragover');
        const items = e.dataTransfer && e.dataTransfer.items ? Array.from(e.dataTransfer.items) : [];
        if (items.length && items.some((it) => typeof it.webkitGetAsEntry === 'function')) {
          const collected = [];
          for (const it of items) {
            const entry = it.webkitGetAsEntry();
            if (entry) await readEntryFiles(entry, collected);
          }
          if (collected.length) {
            addFiles(collected);
            return;
          }
        }
        if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
      });
      selectedList.addEventListener('click', (e) => {
        const b = e.target.closest('[data-action="remove-selected-file"]');
        if (b) {
          const row = b.closest('.selected-file-item');
          if (row.dataset.queuedId) queuedUploadFiles = queuedUploadFiles.filter((q) => q.id !== row.dataset.queuedId);
          row.remove();
          updateQueueCount();
        }
      });
      document.getElementById('btn-clear-selected').addEventListener('click', () => {
        queuedUploadFiles = [];
        selectedList.innerHTML = '';
        updateQueueCount();
      });
      document.getElementById('btn-start-upload').addEventListener('click', async () => {
        const bar = document.getElementById('upload-overall-progress');
        const badge = document.getElementById('upload-progress-badge');
        const status = document.getElementById('upload-progress-status');
        const projName = document.getElementById('upload-project-name').value.trim() || `Project Batch ${new Date().toLocaleTimeString()}`;
        const submitterType = document.getElementById('upload-submitter-type').value;
        const clientName = document.getElementById('upload-client-name').value.trim() || 'Company Submitter';
        const uploadModelSel = document.getElementById('upload-ai-model-select');
        const uploadModeSel = document.getElementById('upload-check-mode-select');
        const rawUploadModel = uploadModelSel ? uploadModelSel.value : (window.DocCheckAI ? window.DocCheckAI.getPreferredModel() : 'auto');
        const chosenUploadMode = uploadModeSel ? uploadModeSel.value : 'standard';
        let chosenUploadModel = rawUploadModel;
        const isUploadPool = !chosenUploadModel || chosenUploadModel === 'auto' || chosenUploadModel === 'auto-high' || chosenUploadModel === 'auto-fast';
        if (isUploadPool && chosenUploadMode === 'fast') {
          chosenUploadModel = 'auto-fast';
        } else if (!chosenUploadModel) {
          chosenUploadModel = 'auto';
        }
        const filesToSend = queuedUploadFiles.length
          ? queuedUploadFiles.map((q) => q.file)
          : Array.from(selectedList.querySelectorAll('.selected-file-item__name')).map((el) => ({ name: el.textContent.trim() }));

        if (!filesToSend.length) {
          status.textContent = 'Select at least one document or ZIP file first.';
          return;
        }

        badge.className = 'status-badge status-badge--info';
        badge.textContent = 'Uploading...';
        bar.value = 25;
        status.textContent = 'Uploading files to Supabase Storage...';

        if (window.DocCheckDB && window.DocCheckDB.isReady()) {
          const uploadProfile = computeDocProfile(filesToSend);
          startAiJob('UPLOAD', {
            name: projName,
            fileCount: filesToSend.length,
            fileMeta: uploadProfile,
            floorPct: 6,
            exactProgressPct: 6,
            phase: `Uploading 0/${filesToSend.length} to Storage`
          });
          try {
            const res = await window.DocCheckDB.createProjectAndUpload({
              name: projName,
              submitterType,
              clientName,
              files: filesToSend,
              onProgress: ({ done, total }) => {
                const upJob = aiBgJobs.get('UPLOAD');
                const upPct = Math.round(6 + (done / Math.max(1, total)) * 18);
                if (upJob) {
                  upJob.exactProgressPct = upPct;
                  upJob.phase = `Uploading ${done}/${total} files`;
                }
                bar.value = upPct;
                badge.textContent = `Upload ${done}/${total}`;
                status.textContent = `Uploaded ${done} of ${total} file(s) to Supabase...`;
                tickAiProgressUi();
              }
            });
            const prevUploadJob = aiBgJobs.get('UPLOAD');
            const uploadCarryPct = prevUploadJob ? (prevUploadJob.lastPct || 24) : 24;
            aiBgJobs.delete('UPLOAD');
            activeVerifyInFlight.delete('UPLOAD');
            queuedUploadFiles = [];
            selectedList.innerHTML = '';
            updateQueueCount();
            document.getElementById('upload-project-form').reset();
            if (uploadModelSel && chosenUploadModel) uploadModelSel.value = uploadModelSel.querySelector(`option[value="${CSS.escape(chosenUploadModel)}"]`) ? chosenUploadModel : (window.DocCheckAI ? window.DocCheckAI.getPreferredModel() : 'auto-high');
            if (uploadModeSel && chosenUploadMode) uploadModeSel.value = chosenUploadMode;

            const pCode = res.projectRow.project_code;
            lastUploadedProjectCode = pCode;
            const upRulesWrap = document.getElementById('upload-result-rules-wrap');
            if (upRulesWrap) upRulesWrap.hidden = true;
            if (Array.isArray(res.storageErrors) && res.storageErrors.length > 0) {
              showToast(`Upload note: ${res.storageErrors[0]}`);
            }

            const autoVerifyOnUpload = getWorkspaceSettings().autoCheck !== false;
            const canVerifyAI = autoVerifyOnUpload && Boolean(window.DocCheckAI && typeof window.DocCheckAI.verifyProject === 'function');
            if (canVerifyAI && res.uploadedDocs && res.uploadedDocs.length > 0) {
              autoRetryAttempted.add(pCode);
              const uploadVerifyMeta = { ...uploadProfile, mode: chosenUploadMode };
              const uploadPhaseLabel = chosenUploadMode === 'master'
                ? 'Master Check (High Models)'
                : (chosenUploadMode === 'fast' ? 'Fast Check (Capable Fast)' : (uploadProfile.hadZip ? 'Unpacking ZIP & verifying AI' : 'AI reading & checking rules'));
              startAiJob(pCode, {
                name: projName,
                fileCount: res.uploadedDocs.length,
                fileMeta: uploadVerifyMeta,
                modelId: chosenUploadModel,
                floorPct: Math.max(24, uploadCarryPct),
                phase: uploadPhaseLabel
              });
              await syncFromSupabase(false);
              renderUploadLiveResult(pCode);

              const snap0 = getAiJobSnapshot(pCode);
              bar.value = snap0 ? snap0.pct : 28;
              badge.className = 'status-badge status-badge--info';
              badge.textContent = snap0 ? `${snap0.etaLeftSec}s left` : 'AI Running';
              status.textContent = `${pCode} uploaded — ${snap0 ? snap0.detailText : 'verifying in background'}. You can switch pages anytime.`;

              // Run AI verification asynchronously in background so user can navigate freely across all pages!
              (async () => {
                try {
                  const aiOut = await window.DocCheckAI.verifyProject(pCode, chosenUploadModel, uploadVerifyMeta);
                  const outSt = aiOut && aiOut.result && aiOut.result.project_status;
                  const modelUsed = (aiOut && aiOut.modelUsed) || '';
                  await syncFromSupabase(false);
                  const syncedP = DEMO_PROJECTS[pCode];
                  const syncedEv = syncedP ? evaluateProject(syncedP) : null;
                  const finalSt = (outSt && ['PASSED', 'FAILED', 'NEEDS REVIEW'].includes(outSt))
                    ? outSt
                    : (syncedEv ? (syncedEv.status === 'passed' ? 'PASSED' : (syncedEv.status === 'failed' ? 'FAILED' : 'NEEDS REVIEW')) : 'NEEDS REVIEW');
                  const modelNote = (modelUsed || (syncedP && syncedP.modelUsed))
                    ? ` · Model: ${modelUsed || syncedP.modelUsed}`
                    : '';
                  finishAiJob(pCode, { status: finalSt });
                  if (lastUploadedProjectCode === pCode) {
                    bar.value = 100;
                    badge.className = `status-badge ${finalSt === 'PASSED' ? 'status-badge--passed' : (finalSt === 'FAILED' ? 'status-badge--failed' : 'status-badge--review')}`;
                    badge.textContent = finalSt;
                    status.textContent = `${pCode} AI verification complete: ${finalSt}${modelNote}.`;
                    renderUploadLiveResult(pCode);
                  }
                  renderDashboard();
                  if (activeProjectId === pCode) loadProject(pCode);
                  showToast(`${pCode}: ${finalSt}${modelNote}`);
                } catch (aiErr) {
                  await syncFromSupabase(false);
                  const syncedProj = DEMO_PROJECTS[pCode];
                  const syncedEv = syncedProj ? evaluateProject(syncedProj) : null;
                  if (syncedEv && syncedEv.aiVerified) {
                    const finalSt = syncedEv.status === 'passed' ? 'PASSED' : (syncedEv.status === 'failed' ? 'FAILED' : 'NEEDS REVIEW');
                    const modelNote = syncedProj.modelUsed ? ` · Model: ${syncedProj.modelUsed}` : '';
                    finishAiJob(pCode, { status: finalSt });
                    if (lastUploadedProjectCode === pCode) {
                      bar.value = 100;
                      badge.className = `status-badge ${statusMeta(syncedEv.status).cls}`;
                      badge.textContent = finalSt;
                      status.textContent = `${pCode} AI verification complete: ${finalSt}${modelNote}.`;
                      renderUploadLiveResult(pCode);
                    }
                    showToast(`${pCode}: ${finalSt}${modelNote}`);
                  } else {
                    finishAiJob(pCode, { status: 'NEEDS REVIEW', error: true, statusText: aiErr.message });
                    if (lastUploadedProjectCode === pCode) {
                      const isRateLimit = (aiErr && aiErr.status === 429) || /429|limit|quota/i.test(String(aiErr && aiErr.message || ''));
                      bar.value = 100;
                      badge.className = 'status-badge status-badge--review';
                      badge.textContent = isRateLimit ? 'Limit (429)' : 'Needs Retry';
                      status.textContent = isRateLimit
                        ? `Saved ${pCode}. ${aiErr.message}`
                        : `Saved ${pCode} to Supabase. AI step note: ${aiErr.message} — click Recheck below.`;
                      renderUploadLiveResult(pCode);
                    }
                    showToast(`${pCode} saved — AI note: ${aiErr.message}`);
                  }
                  renderDashboard();
                  if (activeProjectId === pCode) loadProject(pCode);
                }
              })();
            } else {
              finishAiJob('UPLOAD', { status: (res.uploadedDocs && res.uploadedDocs.length) ? 'PASSED' : 'NEEDS REVIEW' });
              await syncFromSupabase(false);
              bar.value = 100;
              badge.className = res.uploadedDocs && res.uploadedDocs.length ? 'status-badge status-badge--passed' : 'status-badge status-badge--review';
              badge.textContent = res.uploadedDocs && res.uploadedDocs.length ? 'Saved' : 'No Files';
              status.textContent = res.uploadedDocs && res.uploadedDocs.length
                ? `${pCode} uploaded to Supabase.`
                : `${pCode} had no readable files stored.`;
              renderUploadLiveResult(pCode);
              showToast(`New project ${pCode} received.`);
            }
          } catch (err) {
            finishAiJob('UPLOAD', { status: 'FAILED', error: true });
            badge.className = 'status-badge status-badge--failed';
            badge.textContent = 'Error';
            status.textContent = `Upload error: ${err && err.message ? err.message : 'Check Supabase connection.'}`;
          }
          return;
        }

        bar.value = 100;
        badge.className = 'status-badge status-badge--passed';
        badge.textContent = 'Queued';
        status.textContent = 'Batch queued (offline mode).';
        showToast('New project received — checking documents & AI rules.');
      });

      const pdMarkRevBtn = document.getElementById('pd-mark-reviewed-btn');
      if (pdMarkRevBtn) {
        pdMarkRevBtn.addEventListener('click', () => {
          if (!activeProjectId) return;
          markProjectReviewed(activeProjectId);
          showToast(`${activeProjectId} marked reviewed by admin.`);
        });
      }

      const pdToggleMetaBtn = document.getElementById('pd-toggle-meta-btn');
      const pdMetaCollapse = document.getElementById('pd-meta-collapse');
      if (pdToggleMetaBtn && pdMetaCollapse) {
        pdToggleMetaBtn.addEventListener('click', () => {
          const open = pdMetaCollapse.hidden;
          pdMetaCollapse.hidden = !open;
          pdToggleMetaBtn.setAttribute('aria-expanded', String(open));
          pdToggleMetaBtn.innerHTML = open ? 'Info &amp; Details ▴' : 'Info &amp; Details ▾';
        });
      }

      const wireRulesToggle = (btnId, wrapId, getProj) => {
        const btn = document.getElementById(btnId);
        const wrap = document.getElementById(wrapId);
        if (!btn || !wrap) return;
        btn.addEventListener('click', () => {
          const open = wrap.hidden;
          wrap.hidden = !open;
          btn.setAttribute('aria-expanded', String(open));
          const p = getProj();
          const cnt = p && Array.isArray(p.aiChecks) ? p.aiChecks.length : 0;
          btn.textContent = open
            ? 'Hide Rules ▴'
            : (cnt ? `Show Rules (${cnt}) ▾` : 'Show Rules ▾');
        });
      };
      wireRulesToggle('pd-toggle-rules-btn', 'pd-rules-breakdown-wrap', () => DEMO_PROJECTS[activeProjectId]);
      wireRulesToggle('upload-result-rules-btn', 'upload-result-rules-wrap', () => DEMO_PROJECTS[lastUploadedProjectCode]);

      const pdDeleteProjBtn = document.getElementById('pd-delete-project-btn');
      if (pdDeleteProjBtn) {
        pdDeleteProjBtn.addEventListener('click', () => {
          if (activeProjectId) handleDeleteProject(activeProjectId, pdDeleteProjBtn);
        });
      }

      const openFileLinkEl = document.getElementById('inspector-open-file-link');
      if (openFileLinkEl) {
        openFileLinkEl.addEventListener('click', (e) => {
          const meta = insp.openFileMeta;
          if (!meta || !meta.signedUrl) return;
          e.preventDefault();

          const ext = String(meta.ext || '').toLowerCase();
          const title = String(meta.fileName || 'Document');
          const docData = insp.docData ? {
            total: insp.docData.total || '',
            date: insp.docData.date || '',
            seal: insp.docData.seal || '',
            annotations: Array.isArray(insp.docData.annotations) ? insp.docData.annotations : []
          } : null;
          const activeMode = insp.highlightMode === 'none' ? 'all' : insp.highlightMode;
          const imgExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'ico', 'avif', 'tif', 'tiff', 'heic', 'heif'];
          const textExts = ['txt', 'csv', 'tsv', 'json', 'xml', 'md', 'log', 'html', 'htm', 'rtf', 'yaml', 'yml', 'ini'];
          const officeExts = ['docx', 'xlsx', 'pptx', 'odt', 'ods'];
          const isPdf = ext === 'pdf';
          const isImg = imgExts.includes(ext);
          const isTxt = textExts.includes(ext);
          const isOff = officeExts.includes(ext);

          if (!isPdf && !isImg && !isTxt && !isOff) {
            window.open(meta.signedUrl, '_blank');
            return;
          }

          // Gather already-rendered foreground preview data synchronously so 1-page PDFs / texts open instantaneously
          let instantBodyHtml = null;
          let instantMarksCount = 0;

          if (isPdf) {
            const pdfCanvasEl = document.getElementById('doc-real-pdf-canvas');
            if (insp.docData && insp.total === 1 && pdfCanvasEl && !pdfCanvasEl.hidden && pdfCanvasEl.width > 0) {
              try {
                const imgData = pdfCanvasEl.toDataURL('image/png');
                const { resolved, shapeMode } = resolveDocAnnotationRects(docData, insp.pageTextRects, {
                  page: 1,
                  shapeMode: insp.shapeMode,
                  highlightMode: activeMode,
                  selectedAnnId: insp.selectedAnnId,
                  visualRects: insp.visualRectsByAnnId,
                  forceShowAll: insp.highlightMode === 'none'
                });
                instantMarksCount = resolved.length;
                const markersHtml = renderAnnotationMarkersHtml(resolved, shapeMode, activeMode, insp.selectedAnnId);
                instantBodyHtml = `<div class="page-frame"><img src="${imgData}" alt="Page 1" /><div class="annotation-layer">${markersHtml}</div></div>`;
              } catch { }
            }
          } else if (isImg) {
            const { resolved, shapeMode } = resolveDocAnnotationRects(docData, [], {
              page: 1,
              shapeMode: insp.shapeMode,
              highlightMode: activeMode,
              selectedAnnId: insp.selectedAnnId,
              visualRects: insp.visualRectsByAnnId,
              forceShowAll: insp.highlightMode === 'none'
            });
            instantMarksCount = resolved.length;
            const markersHtml = renderAnnotationMarkersHtml(resolved, shapeMode, activeMode, insp.selectedAnnId);
            instantBodyHtml = `<div class="page-frame"><img src="${escapeHtml(meta.signedUrl)}" alt="${escapeHtml(title)}" /><div class="annotation-layer">${markersHtml}</div></div>`;
          } else if (isTxt || isOff) {
            const textPreEl = document.getElementById('doc-real-text-preview');
            if (insp.docData && textPreEl && !textPreEl.hidden && textPreEl.innerHTML) {
              instantMarksCount = (textPreEl.innerHTML.match(/class="paper-red-mistake"/g) || []).length;
              instantBodyHtml = `<pre class="doc-text-sheet">${textPreEl.innerHTML}</pre>`;
            }
          }

          const scOpen = '<' + 'script';
          const scClose = '<' + '/script>';
          const cfgPayload = JSON.stringify({
            signedUrl: meta.signedUrl,
            fileName: title,
            ext,
            mode: isPdf ? 'pdf' : (isOff ? 'office' : 'text'),
            docData,
            shapeMode: insp.shapeMode,
            highlightMode: activeMode,
            selectedAnnId: insp.selectedAnnId,
            forceShowAll: insp.highlightMode === 'none'
          }).replace(/</g, '\\u003c');

          const sharedHelpersJs = instantBodyHtml ? '' : [
            escapeHtml,
            measureTextSubRatio,
            buildGroupedPdfLines,
            lineSubSpanToRect,
            extractDocKeywords,
            findErrorSubSpan,
            buildVisualInkSnaps,
            resolveDocAnnotationRects,
            renderAnnotationMarkersHtml,
            renderHighlightableText,
            extractOfficePreviewText
          ].map((fn) => fn.toString()).join('\n');

          const statusInitial = instantBodyHtml
            ? (instantMarksCount
              ? `<span class="err-pill">${instantMarksCount} Red Highlight${instantMarksCount === 1 ? '' : 's'}</span>`
              : `<span class="ok-pill">No Flagged Errors</span>`)
            : `<span class="err-pill" style="background:#EFF6FF;color:#1D4ED8;border-color:#BFDBFE;">Loading document...</span>`;

          const toggleInitialStyle = instantBodyHtml && !instantMarksCount ? ' style="display:none;"' : '';
          const externalLibsHtml = instantBodyHtml
            ? ''
            : (isPdf
              ? `${scOpen} src="https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js">${scClose}`
              : (isOff ? `${scOpen} src="https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js">${scClose}` : ''));

          const initialBody = instantBodyHtml || `<div class="doc-loading-card"><div><strong>Preparing ${escapeHtml(title)}...</strong><p id="dc-loading-sub">Rendering document with red error highlights in foreground tab.</p></div><a class="btn btn-sec" href="${escapeHtml(meta.signedUrl)}" target="_blank" rel="noopener">Open Raw File ↗</a></div>`;

          const runnerScript = instantBodyHtml ? `
var pBtn=document.getElementById('dc-print-pdf');
if(pBtn)pBtn.addEventListener('click',function(){window.print();});
var tBtn=document.getElementById('dc-toggle-red');
if(tBtn)tBtn.addEventListener('click',function(){var h=document.body.classList.toggle('hide-red');tBtn.textContent=h?'Show Red Marks':'Hide Red Marks';});
var dBtn=document.getElementById('dc-dl-orig');
if(dBtn)dBtn.addEventListener('click',function(){
  dBtn.disabled=true;dBtn.textContent='Saving...';
  fetch(${JSON.stringify(meta.signedUrl).replace(/</g, '\\u003c')})
    .then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.blob();})
    .then(function(b){var u=URL.createObjectURL(b);var a=document.createElement('a');a.href=u;a.download=${JSON.stringify(title).replace(/</g, '\\u003c')};document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);})
    .catch(function(){window.open(${JSON.stringify(meta.signedUrl).replace(/</g, '\\u003c')},'_blank');})
    .finally(function(){dBtn.disabled=false;dBtn.textContent='Download Original';});
});` : `
${sharedHelpersJs}
var cfg=${cfgPayload};
var pagesEl=document.getElementById('dc-pages');
var pillWrap=document.getElementById('dc-status-pill');
var tBtn=document.getElementById('dc-toggle-red');
var pBtn=document.getElementById('dc-print-pdf');
var dBtn=document.getElementById('dc-dl-orig');
if(pBtn)pBtn.addEventListener('click',function(){window.print();});
if(tBtn)tBtn.addEventListener('click',function(){var h=document.body.classList.toggle('hide-red');tBtn.textContent=h?'Show Red Marks':'Hide Red Marks';});
if(dBtn)dBtn.addEventListener('click',function(){
  dBtn.disabled=true;dBtn.textContent='Saving...';
  fetch(cfg.signedUrl).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.blob();})
    .then(function(b){var u=URL.createObjectURL(b);var a=document.createElement('a');a.href=u;a.download=cfg.fileName||'document';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u);},4000);})
    .catch(function(){window.open(cfg.signedUrl,'_blank');})
    .finally(function(){dBtn.disabled=false;dBtn.textContent='Download Original';});
});
function setDonePill(cnt){
  if(cnt>0){pillWrap.innerHTML='<span class="err-pill">'+cnt+' Red Highlight'+(cnt===1?'':'s')+'</span>';if(tBtn)tBtn.style.display='';}
  else{pillWrap.innerHTML='<span class="ok-pill">No Flagged Errors</span>';if(tBtn)tBtn.style.display='none';}
}
function showRawFallback(msg){
  pillWrap.innerHTML='<span class="ok-pill" style="background:#F1F5F9;color:#475569;border-color:#CBD5E1;">Original View</span>';
  pagesEl.innerHTML='<div class="doc-loading-card"><div><strong>'+escapeHtml(msg||'Showing original document.')+'</strong></div><a class="btn btn-pri" href="'+escapeHtml(cfg.signedUrl)+'">Open Original File ↗</a></div><iframe class="raw-fallback-frame" src="'+escapeHtml(cfg.signedUrl)+'"></iframe>';
}
(async function run(){
  try{
    var ctrl=new AbortController();
    var tid=setTimeout(function(){ctrl.abort();},20000);
    var resp=await fetch(cfg.signedUrl,{signal:ctrl.signal});
    clearTimeout(tid);
    if(!resp.ok)throw new Error('HTTP '+resp.status);
    var buf=await resp.arrayBuffer();
    if(cfg.mode==='pdf'){
      if(!window.pdfjsLib){showRawFallback('PDF preview library unavailable — showing original file.');return;}
      pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      var pdf=await pdfjsLib.getDocument({data:new Uint8Array(buf)}).promise;
      var htmlList=[];var markCount=0;var subEl=document.getElementById('dc-loading-sub');
      for(var p=1;p<=(pdf.numPages||1);p+=1){
        if(subEl)subEl.textContent='Rendering page '+p+' of '+(pdf.numPages||1)+'...';
        var page=await pdf.getPage(p);
        var vp1=page.getViewport({scale:1});
        var scale=(840/vp1.width)*1.5;
        var viewport=page.getViewport({scale:scale});
        var c=document.createElement('canvas');
        c.width=viewport.width;c.height=viewport.height;
        await page.render({canvasContext:c.getContext('2d'),viewport:viewport}).promise;
        var tc=await page.getTextContent();
        var lines=buildGroupedPdfLines(tc,viewport,scale);
        var visRects=lines.length?null:buildVisualInkSnaps(c,cfg.docData&&cfg.docData.annotations,p);
        var res=resolveDocAnnotationRects(cfg.docData,lines,{page:p,shapeMode:cfg.shapeMode,highlightMode:cfg.highlightMode,selectedAnnId:cfg.selectedAnnId,visualRects:visRects,forceShowAll:cfg.forceShowAll});
        markCount+=res.resolved.length;
        var mHtml=renderAnnotationMarkersHtml(res.resolved,res.shapeMode,cfg.highlightMode,cfg.selectedAnnId);
        htmlList.push('<div class="page-frame"><img src="'+c.toDataURL('image/png')+'" alt="Page '+p+'" /><div class="annotation-layer">'+mHtml+'</div>'+(pdf.numPages>1?'<span class="page-tag">Page '+p+' / '+pdf.numPages+'</span>':'')+'</div>');
      }
      pagesEl.innerHTML=htmlList.join('');
      setDonePill(markCount);
      return;
    }
    if(cfg.mode==='office'){
      var offTxt=await extractOfficePreviewText(buf,cfg.ext);
      var offMarked=offTxt?renderHighlightableText(offTxt,cfg.docData):escapeHtml('Binary Office file — click Download Original above.');
      var offCnt=(offMarked.match(/class="paper-red-mistake"/g)||[]).length;
      pagesEl.innerHTML='<pre class="doc-text-sheet">'+offMarked+'</pre>';
      setDonePill(offCnt);
      return;
    }
    var rawTxt=new TextDecoder('utf-8',{fatal:false}).decode(buf);
    var marked=renderHighlightableText(rawTxt,cfg.docData);
    var cnt=(marked.match(/class="paper-red-mistake"/g)||[]).length;
    pagesEl.innerHTML='<pre class="doc-text-sheet">'+marked+'</pre>';
    setDonePill(cnt);
  }catch(err){
    showRawFallback(err&&err.message?('Could not render inline highlights ('+err.message+')'):'Could not load document inline.');
  }
})();`;

          const fullHtml = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title><style>
*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact;}
body{margin:0;background:#E2E8F0;color:#0F172A;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;}
.doc-bar{position:sticky;top:0;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 20px;background:#FFFFFF;border-bottom:1px solid #CBD5E1;box-shadow:0 2px 10px rgba(15,23,42,.06);}
.doc-bar__title{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:.95rem;font-weight:700;}
.err-pill{font-size:.74rem;font-weight:700;padding:3px 9px;border-radius:999px;background:#FEE2E2;color:#DC2626;border:1px solid #FECACA;}
.ok-pill{font-size:.74rem;font-weight:700;padding:3px 9px;border-radius:999px;background:#DCFCE7;color:#15803D;border:1px solid #BBF7D0;}
.doc-bar__actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;}
.btn{border:1px solid transparent;border-radius:8px;padding:7px 13px;font-size:.82rem;font-weight:600;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:6px;font-family:inherit;}
.btn-pri{background:#2563EB;color:#FFFFFF;}
.btn-sec{background:#F1F5F9;color:#0F172A;border-color:#CBD5E1;}
.doc-pages{max-width:920px;margin:20px auto 40px;padding:0 14px;display:flex;flex-direction:column;gap:22px;}
.doc-loading-card{background:#FFFFFF;border:1px solid #CBD5E1;border-radius:12px;padding:18px 20px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;}
.doc-loading-card p{margin:4px 0 0;font-size:.82rem;color:#64748B;}
.raw-fallback-frame{width:100%;height:80vh;border:1px solid #CBD5E1;border-radius:10px;background:#FFFFFF;}
.page-frame{position:relative;background:#FFFFFF;border-radius:10px;border:1px solid #CBD5E1;box-shadow:0 10px 28px rgba(15,23,42,.1);isolation:isolate;overflow:visible;}
.page-frame img{display:block;width:100%;height:auto;border-radius:10px;background:#FFFFFF;}
.page-tag{position:absolute;bottom:10px;right:12px;font-size:.7rem;font-weight:700;color:#64748B;background:rgba(255,255,255,.9);padding:2px 7px;border-radius:6px;border:1px solid #E2E8F0;pointer-events:none;}
.annotation-layer{position:absolute;inset:0;pointer-events:none;overflow:visible;}
.annotation-marker{position:absolute;box-sizing:border-box;pointer-events:none;}
.annotation-box--red{border:2.5px solid #DC2626;background:transparent;border-radius:4px;box-shadow:0 0 0 2px rgba(255,255,255,.94),0 0 0 4.5px rgba(220,38,38,.22);}
.annotation-circle--red{border:2.5px solid #DC2626;background:transparent;border-radius:999px;box-shadow:0 0 0 2px rgba(255,255,255,.94),0 0 0 4.5px rgba(220,38,38,.22);}
.annotation-red-ink{position:absolute;inset:1px;border-radius:3px;background:#DC2626;mix-blend-mode:lighten;pointer-events:none;}
.annotation-num-badge{position:absolute;top:50%;left:-24px;transform:translateY(-50%);min-width:19px;height:19px;padding:0 4px;border-radius:999px;background:#DC2626;color:#FFFFFF;border:1.5px solid #FFFFFF;font-size:.64rem;font-weight:800;display:grid;place-items:center;box-shadow:0 1px 4px rgba(0,0,0,.25);}
.annotation-num-badge.is-badge-right{left:auto;right:-24px;}
.annotation-num-badge.is-badge-top{top:-20px;right:-4px;left:auto;transform:none;}
pre.doc-text-sheet{margin:0;padding:28px;background:#FFFFFF;border-radius:10px;border:1px solid #CBD5E1;box-shadow:0 10px 28px rgba(15,23,42,.1);white-space:pre-wrap;word-break:break-word;line-height:1.6;font-size:.86rem;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;}
.paper-red-mistake{color:#DC2626;font-weight:700;background:rgba(239,68,68,.08);border-bottom:1.5px solid #DC2626;border-radius:2px;padding:0 2px;}
body.hide-red .annotation-layer{display:none;}
body.hide-red .paper-red-mistake{color:inherit;font-weight:inherit;background:transparent;border-bottom:none;padding:0;}
@media print{body{background:#FFFFFF;}.doc-bar,.page-tag{display:none !important;}.doc-pages{margin:0;padding:0;max-width:none;gap:0;}.page-frame,pre.doc-text-sheet{box-shadow:none;border:none;border-radius:0;page-break-after:always;break-after:page;}}
</style></head><body>
<header class="doc-bar"><div class="doc-bar__title"><span>${escapeHtml(title)}</span><span id="dc-status-pill">${statusInitial}</span></div><div class="doc-bar__actions"><button type="button" class="btn btn-sec" id="dc-toggle-red"${toggleInitialStyle}>Hide Red Marks</button><button type="button" class="btn btn-sec" id="dc-print-pdf">Print / Save PDF</button><button type="button" class="btn btn-pri" id="dc-dl-orig">Download Original</button></div></header>
<main class="doc-pages" id="dc-pages">${initialBody}</main>
${externalLibsHtml}
${scOpen}>
${runnerScript}
${scClose}
</body></html>`;

          const htmlBlobUrl = URL.createObjectURL(new Blob([fullHtml], { type: 'text/html;charset=utf-8' }));
          const popped = window.open(htmlBlobUrl, '_blank');
          if (!popped) window.open(meta.signedUrl, '_blank');
        });
      }

      function triggerBlobDownload(blob, fileName) {
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName || 'document';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 6000);
      }

      function buildWithErrorsFileName(origName, newExt) {
        const clean = String(origName || 'document').trim() || 'document';
        const dot = clean.lastIndexOf('.');
        const base = dot > 0 ? clean.slice(0, dot) : clean;
        const ext = newExt || (dot > 0 ? clean.slice(dot) : '.pdf');
        return `${base}_with_errors${ext.startsWith('.') ? ext : '.' + ext}`;
      }

      function buildPdfBlobFromCanvases(canvases) {
        const encoder = new TextEncoder();
        const chunks = [];
        let offset = 0;
        const pushBytes = (bytes) => { chunks.push(bytes); offset += bytes.byteLength; };
        const pushAscii = (str) => pushBytes(encoder.encode(str));

        const decodeBase64 = (b64) => {
          const bin = atob(b64);
          const out = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
          return out;
        };

        pushAscii('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
        const objOffsets = [];
        const beginObj = (id) => {
          objOffsets[id] = offset;
          pushAscii(`${id} 0 obj\n`);
        };
        const endObj = () => pushAscii('\nendobj\n');

        const pageCount = canvases.length;
        const pageObjIds = [];
        for (let i = 0; i < pageCount; i++) pageObjIds.push(3 + i * 3);

        beginObj(1);
        pushAscii('<< /Type /Catalog /Pages 2 0 R >>');
        endObj();

        beginObj(2);
        pushAscii(`<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageCount} >>`);
        endObj();

        canvases.forEach((canvas, idx) => {
          const flat = document.createElement('canvas');
          flat.width = canvas.width;
          flat.height = canvas.height;
          const fctx = flat.getContext('2d');
          fctx.fillStyle = '#FFFFFF';
          fctx.fillRect(0, 0, flat.width, flat.height);
          fctx.drawImage(canvas, 0, 0);

          const jpegB64 = flat.toDataURL('image/jpeg', 0.92).split(',')[1];
          const jpegBytes = decodeBase64(jpegB64);

          const ptW = 595;
          const ptH = Math.max(200, Math.round((595 * flat.height) / Math.max(1, flat.width)));
          const pageId = 3 + idx * 3;
          const contentId = pageId + 1;
          const imgId = pageId + 2;
          const contentStream = `q\n${ptW} 0 0 ${ptH} 0 0 cm\n/Im0 Do\nQ\n`;

          beginObj(pageId);
          pushAscii(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${ptW} ${ptH}] /Resources << /XObject << /Im0 ${imgId} 0 R >> >> /Contents ${contentId} 0 R >>`);
          endObj();

          beginObj(contentId);
          pushAscii(`<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream`);
          endObj();

          beginObj(imgId);
          pushAscii(`<< /Type /XObject /Subtype /Image /Width ${flat.width} /Height ${flat.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.byteLength} >>\nstream\n`);
          pushBytes(jpegBytes);
          pushAscii('\nendstream');
          endObj();
        });

        const totalObjs = 3 + pageCount * 3;
        const xrefOffset = offset;
        pushAscii(`xref\n0 ${totalObjs}\n0000000000 65535 f \n`);
        for (let id = 1; id < totalObjs; id++) {
          pushAscii(`${String(objOffsets[id] || 0).padStart(10, '0')} 00000 n \n`);
        }
        pushAscii(`trailer\n<< /Size ${totalObjs} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
        return new Blob(chunks, { type: 'application/pdf' });
      }

      function drawAnnotationsOnCanvas(canvas, d, pageLines, pageNum, opts = {}) {
        const ctx = canvas.getContext('2d');
        const cw = canvas.width;
        const ch = canvas.height;
        const visualRects = (pageLines && pageLines.length) ? null : buildVisualInkSnaps(canvas, d && d.annotations, pageNum);
        const { resolved, shapeMode } = resolveDocAnnotationRects(d, pageLines, {
          page: pageNum,
          shapeMode: opts.shapeMode || insp.shapeMode || 'circle',
          highlightMode: 'all',
          selectedAnnId: '',
          selectedIds: opts.selectedIds instanceof Set ? opts.selectedIds : null,
          visualRects,
          forceShowAll: true
        });
        const isBox = shapeMode === 'box';
        const strokeW = Math.max(2.2, Math.round(cw * 0.0032));

        resolved.forEach(({ errNum, rect, inkStyle, badgeMode }) => {
          const rx = (rect.left / 100) * cw;
          const ry = (rect.top / 100) * ch;
          const rw = (rect.width / 100) * cw;
          const rh = (rect.height / 100) * ch;

          // Red ink filter strictly over erroneous note substring (matching paper preview)
          ctx.save();
          ctx.globalCompositeOperation = 'lighten';
          ctx.fillStyle = '#DC2626';
          if (inkStyle) {
            const ix = rx + (inkStyle.leftPct / 100) * rw;
            const iw = (inkStyle.widthPct / 100) * rw;
            ctx.fillRect(ix, ry + 1, iw, Math.max(4, rh - 2));
          } else {
            ctx.fillRect(rx + 2, ry + 2, Math.max(4, rw - 4), Math.max(4, rh - 4));
          }
          ctx.restore();

          // White outer halo + sharp red circle/box border
          const radius = isBox ? Math.max(4, strokeW * 1.4) : rh / 2;
          const traceShape = (pad) => {
            ctx.beginPath();
            if (typeof ctx.roundRect === 'function') {
              ctx.roundRect(rx - pad, ry - pad, rw + pad * 2, rh + pad * 2, radius + pad);
            } else {
              ctx.rect(rx - pad, ry - pad, rw + pad * 2, rh + pad * 2);
            }
          };

          ctx.save();
          traceShape(strokeW * 0.45);
          ctx.strokeStyle = 'rgba(255,255,255,0.92)';
          ctx.lineWidth = strokeW * 1.9;
          ctx.stroke();

          traceShape(0);
          ctx.strokeStyle = '#DC2626';
          ctx.lineWidth = strokeW;
          ctx.stroke();

          // Solid red numbered badge
          const badgeR = Math.max(10, Math.round(cw * 0.015));
          let bx = rx - badgeR - 4;
          let by = ry + rh / 2;
          if (badgeMode === 'top') {
            bx = rx + rw - badgeR;
            by = Math.max(badgeR + 4, ry - badgeR - 4);
          } else if (badgeMode === 'right' || rx < badgeR * 2 + 8) {
            bx = Math.min(cw - badgeR - 4, rx + rw + badgeR + 4);
          }
          bx = Math.max(badgeR + 4, Math.min(cw - badgeR - 4, bx));
          by = Math.max(badgeR + 4, Math.min(ch - badgeR - 4, by));

          ctx.beginPath();
          ctx.arc(bx, by, badgeR, 0, Math.PI * 2);
          ctx.fillStyle = '#DC2626';
          ctx.fill();
          ctx.lineWidth = Math.max(1.5, strokeW * 0.65);
          ctx.strokeStyle = '#FFFFFF';
          ctx.stroke();

          ctx.fillStyle = '#FFFFFF';
          ctx.font = `800 ${Math.max(11, Math.round(badgeR * 1.1))}px system-ui, -apple-system, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(String(errNum), bx, by + 0.5);
          ctx.restore();
        });
        return resolved.length;
      }

      function renderAnnotatedTextCanvases(rawText, d, title, selectedIds) {
        const W = 1240;
        const H = 1754;
        const padX = 78;
        const padY = 92;
        const lineH = 38;
        const canvases = [];
        const anns = d && Array.isArray(d.annotations) ? d.annotations : [];
        const hasFilter = selectedIds instanceof Set;
        const annEntries = anns
          .map((a, idx) => ({
            id: a.id,
            idx: idx + 1,
            label: String(a.label || ''),
            kws: extractDocKeywords(a, d)
          }))
          .filter((entry) => !hasFilter || selectedIds.has(entry.id));

        const makePage = (pageNum) => {
          const c = document.createElement('canvas');
          c.width = W;
          c.height = H;
          const ctx = c.getContext('2d');
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, W, H);
          ctx.fillStyle = '#64748B';
          ctx.font = '600 18px system-ui, sans-serif';
          ctx.fillText(`${title || 'Document'} · Annotated With Errors (Page ${pageNum})`, padX, 48);
          ctx.strokeStyle = '#E2E8F0';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(padX, 62);
          ctx.lineTo(W - padX, 62);
          ctx.stroke();
          return { c, ctx };
        };

        let pageNum = 1;
        let { c, ctx } = makePage(pageNum);
        canvases.push(c);
        let y = padY + 12;
        const maxChars = 76;

        String(rawText || '(Empty document)').slice(0, 40000).split('\n').forEach((origLine) => {
          const chunks = [];
          if (!origLine.length) chunks.push('');
          else {
            for (let i = 0; i < origLine.length; i += maxChars) chunks.push(origLine.slice(i, i + maxChars));
          }
          const lower = origLine.toLowerCase();
          let bestEntry = null;
          let bestScore = 0;
          annEntries.forEach((entry) => {
            let s = 0;
            entry.kws.forEach((k) => { if (lower.includes(k.toLowerCase())) s += Math.min(10, k.length); });
            if (s > bestScore) { bestScore = s; bestEntry = entry; }
          });
          const hasErrParen = !hasFilter && /\([^()]*\b(error|mismatch|missing|invalid|unapproved|unauthorized|not\s+in|before|after|exceed|late|fail|wrong|warning|discrepancy|expired|conflict|rejected)\b[^()]*\)/i.test(origLine);
          const flagged = Boolean(origLine.trim() && (bestScore >= 4 || hasErrParen));
          const sub = flagged ? findErrorSubSpan(origLine, bestEntry ? bestEntry.label : '', d, bestEntry ? bestEntry.kws : []) : null;

          chunks.forEach((chunk, ci) => {
            if (y > H - 70) {
              pageNum += 1;
              const next = makePage(pageNum);
              c = next.c;
              ctx = next.ctx;
              canvases.push(c);
              y = padY + 12;
            }
            ctx.font = '500 22px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
            const subStart = ci === 0 && sub ? Math.min(chunk.length, sub.start) : 0;
            const subEnd = ci === 0 && sub ? Math.min(chunk.length, sub.end) : 0;

            if (flagged && subEnd > subStart) {
              const pre = chunk.slice(0, subStart);
              const red = chunk.slice(subStart, subEnd);
              const post = chunk.slice(subEnd);
              const wPre = ctx.measureText(pre).width;
              const wRed = ctx.measureText(red).width;
              const wFull = ctx.measureText(chunk).width;

              ctx.fillStyle = '#0F172A';
              ctx.fillText(pre, padX, y);
              ctx.fillStyle = '#DC2626';
              ctx.font = '700 22px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
              ctx.fillText(red, padX + wPre, y);
              ctx.fillStyle = '#0F172A';
              ctx.font = '500 22px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
              ctx.fillText(post, padX + wPre + wRed, y);

              ctx.save();
              ctx.beginPath();
              if (typeof ctx.roundRect === 'function') ctx.roundRect(padX - 8, y - 24, wFull + 16, 32, 16);
              else ctx.rect(padX - 8, y - 24, wFull + 16, 32);
              ctx.strokeStyle = '#DC2626';
              ctx.lineWidth = 2.5;
              ctx.stroke();
              if (bestEntry) {
                const bx = Math.min(W - padX, padX + wFull + 22);
                ctx.beginPath();
                ctx.arc(bx, y - 8, 12, 0, Math.PI * 2);
                ctx.fillStyle = '#DC2626';
                ctx.fill();
                ctx.fillStyle = '#FFFFFF';
                ctx.font = '800 13px system-ui, sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(String(bestEntry.idx), bx, y - 8);
              }
              ctx.restore();
            } else {
              ctx.fillStyle = flagged ? '#DC2626' : '#0F172A';
              ctx.fillText(chunk, padX, y);
            }
            y += lineH;
          });
        });
        return canvases;
      }

      async function downloadOriginalFile(btnToSpin) {
        const meta = insp.openFileMeta;
        if (!meta || !meta.signedUrl) return;
        const origHtml = btnToSpin ? btnToSpin.innerHTML : '';
        if (btnToSpin) { btnToSpin.disabled = true; btnToSpin.textContent = 'Downloading Original...'; }
        try {
          const resp = await fetch(meta.signedUrl);
          if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
          const blob = await resp.blob();
          triggerBlobDownload(blob, meta.fileName || 'document');
          showToast(`Downloaded original: ${meta.fileName || 'document'}`);
        } catch (err) {
          const sep = meta.signedUrl.includes('?') ? '&' : '?';
          const a = document.createElement('a');
          a.href = `${meta.signedUrl}${sep}download=${encodeURIComponent(meta.fileName || 'document')}`;
          a.download = meta.fileName || 'document';
          a.target = '_blank';
          document.body.appendChild(a);
          a.click();
          a.remove();
        } finally {
          if (btnToSpin) { btnToSpin.disabled = false; btnToSpin.innerHTML = origHtml; }
        }
      }

      function resetDownloadErrorSelection(d) {
        const anns = d && Array.isArray(d.annotations) ? d.annotations : [];
        insp.dlSelectedAnnIds = new Set(anns.map((a) => a.id));
        renderDownloadErrorPicker(d);
      }

      function renderDownloadErrorPicker(d) {
        const sec = document.getElementById('inspector-dl-err-section');
        const list = document.getElementById('inspector-dl-err-list');
        const btn = document.getElementById('inspector-dl-with-errors-btn');
        const titleEl = document.getElementById('inspector-dl-err-title');
        const subEl = document.getElementById('inspector-dl-err-sub');
        const anns = d && Array.isArray(d.annotations) ? d.annotations : [];

        if (sec) sec.hidden = anns.length === 0;
        if (list) {
          list.innerHTML = anns.map((a, idx) => {
            const on = insp.dlSelectedAnnIds.has(a.id);
            return `<label class="dc-dl-err-opt"><input type="checkbox" data-dl-err-cb="${escapeHtml(a.id)}" ${on ? 'checked' : ''}><span class="dc-dl-err-num">${idx + 1}</span><span class="dc-dl-err-label">${escapeHtml(a.label || `Error #${idx + 1}`)}</span></label>`;
          }).join('');
        }
        const selectedCount = anns.filter((a) => insp.dlSelectedAnnIds.has(a.id)).length;
        if (!anns.length) {
          if (titleEl) titleEl.textContent = 'Download With Errors';
          if (subEl) subEl.textContent = 'No flagged errors — clean copy';
          if (btn) btn.disabled = false;
        } else if (selectedCount === 0) {
          if (titleEl) titleEl.textContent = 'Download With Errors';
          if (subEl) subEl.textContent = 'Select at least 1 error above';
          if (btn) btn.disabled = true;
        } else {
          if (titleEl) {
            titleEl.textContent = selectedCount === anns.length
              ? `With Errors (All ${anns.length})`
              : `With Errors (${selectedCount} of ${anns.length})`;
          }
          if (subEl) subEl.textContent = 'Only checked errors appear on download';
          if (btn) btn.disabled = false;
        }
      }

      async function downloadFileWithErrors(btnToSpin) {
        const meta = insp.openFileMeta;
        const d = insp.docData;
        if (!meta || !meta.signedUrl || !d) return;
        const anns = Array.isArray(d.annotations) ? d.annotations : [];
        const selectedIds = anns.length ? new Set(insp.dlSelectedAnnIds) : new Set();
        if (anns.length > 0 && selectedIds.size === 0) {
          showToast('Select at least 1 error to include.');
          return;
        }
        const origHtml = btnToSpin ? btnToSpin.innerHTML : '';
        if (btnToSpin) { btnToSpin.disabled = true; btnToSpin.textContent = 'Preparing Marked Copy...'; }

        try {
          const ext = String(meta.ext || '').toLowerCase();
          const imgExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp', 'svg', 'avif', 'tif', 'tiff', 'heic', 'heif'];
          const textExts = ['txt', 'csv', 'tsv', 'json', 'xml', 'md', 'log', 'html', 'htm', 'rtf', 'yaml', 'yml', 'ini'];
          const officeExts = ['docx', 'xlsx', 'pptx', 'odt', 'ods'];

          if (ext === 'pdf' && insp.pdfDoc) {
            const canvases = [];
            const totalPages = insp.pdfDoc.numPages || 1;
            for (let p = 1; p <= totalPages; p += 1) {
              const page = await insp.pdfDoc.getPage(p);
              const vp1 = page.getViewport({ scale: 1 });
              const scale = (630 / vp1.width) * 2.2;
              const viewport = page.getViewport({ scale });
              const c = document.createElement('canvas');
              c.width = viewport.width;
              c.height = viewport.height;
              const ctx = c.getContext('2d');
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, c.width, c.height);
              await page.render({ canvasContext: ctx, viewport }).promise;
              const tc = await page.getTextContent();
              const lines = buildGroupedPdfLines(tc, viewport, scale);
              drawAnnotationsOnCanvas(c, d, lines, p, { shapeMode: insp.shapeMode, selectedIds });
              canvases.push(c);
            }
            const pdfBlob = buildPdfBlobFromCanvases(canvases);
            const outName = buildWithErrorsFileName(meta.fileName, '.pdf');
            triggerBlobDownload(pdfBlob, outName);
            showToast(`Downloaded with errors: ${outName}`);
            return;
          }

          if (imgExts.includes(ext)) {
            const resp = await fetch(meta.signedUrl);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const rawBlob = await resp.blob();
            const objUrl = URL.createObjectURL(rawBlob);
            try {
              const img = await new Promise((resolve, reject) => {
                const im = new Image();
                im.onload = () => resolve(im);
                im.onerror = reject;
                im.src = objUrl;
              });
              const natW = img.naturalWidth || 1000;
              const natH = img.naturalHeight || 1300;
              const scaleUp = natW < 900 ? (900 / natW) : 1;
              const c = document.createElement('canvas');
              c.width = Math.round(natW * scaleUp);
              c.height = Math.round(natH * scaleUp);
              const ctx = c.getContext('2d');
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(0, 0, c.width, c.height);
              ctx.drawImage(img, 0, 0, c.width, c.height);
              drawAnnotationsOnCanvas(c, d, [], 1, { shapeMode: insp.shapeMode, selectedIds });
              const pngBlob = await new Promise((res) => c.toBlob(res, 'image/png'));
              const outName = buildWithErrorsFileName(meta.fileName, '.png');
              triggerBlobDownload(pngBlob, outName);
              showToast(`Downloaded with errors: ${outName}`);
            } finally {
              URL.revokeObjectURL(objUrl);
            }
            return;
          }

          let plainTxt = '';
          const preEl = document.getElementById('doc-real-text-preview');
          if (preEl && !preEl.hidden && preEl.textContent) {
            plainTxt = preEl.textContent;
          } else if (textExts.includes(ext)) {
            const r = await fetch(meta.signedUrl);
            plainTxt = await r.text();
          } else if (officeExts.includes(ext)) {
            const r = await fetch(meta.signedUrl);
            plainTxt = (await extractOfficePreviewText(await r.arrayBuffer(), ext)) || '';
          }
          if (!plainTxt) {
            const filteredAnns = anns.filter((a) => !selectedIds.size || selectedIds.has(a.id));
            plainTxt = `${d.title}\nProject: ${d.projectLabel}\nStatus: ${d.badgeText}\nTotal: ${d.total}\nAuthority: ${d.seal}\n\nFlagged Issues:\n${filteredAnns.map((a, i) => `#${i + 1} ${a.label}: ${a.reason || ''}`).join('\n') || 'None'}`;
          }
          const txtCanvases = renderAnnotatedTextCanvases(plainTxt, d, meta.fileName, selectedIds);
          const txtPdfBlob = buildPdfBlobFromCanvases(txtCanvases);
          const outName = buildWithErrorsFileName(meta.fileName, '.pdf');
          triggerBlobDownload(txtPdfBlob, outName);
          showToast(`Downloaded with errors: ${outName}`);
        } catch (err) {
          showToast(`Download error: ${err && err.message ? err.message : 'Check network'}`);
        } finally {
          if (btnToSpin) { btnToSpin.disabled = false; btnToSpin.innerHTML = origHtml; }
        }
      }

      const downloadFileBtn = document.getElementById('inspector-download-file-btn');
      const downloadMenu = document.getElementById('inspector-download-menu');
      const downloadWrap = document.getElementById('inspector-dl-wrap');
      const dlWithErrorsBtn = document.getElementById('inspector-dl-with-errors-btn');
      const dlOriginalBtn = document.getElementById('inspector-dl-original-btn');
      const dlErrSection = document.getElementById('inspector-dl-err-section');
      const dlAllBtn = document.getElementById('inspector-dl-all-btn');
      const dlNoneBtn = document.getElementById('inspector-dl-none-btn');

      const setDownloadMenuOpen = (open) => {
        if (!downloadMenu || !downloadFileBtn) return;
        downloadMenu.hidden = !open;
        downloadFileBtn.setAttribute('aria-expanded', String(open));
      };

      if (downloadFileBtn && downloadMenu) {
        downloadFileBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          setDownloadMenuOpen(downloadMenu.hidden);
        });
        downloadMenu.addEventListener('click', (e) => {
          if (!e.target.closest('#inspector-dl-with-errors-btn, #inspector-dl-original-btn')) {
            e.stopPropagation();
          }
        });
        document.addEventListener('click', (e) => {
          if (!downloadMenu.hidden && downloadWrap && !downloadWrap.contains(e.target)) {
            setDownloadMenuOpen(false);
          }
        });
        document.addEventListener('keydown', (e) => {
          if (e.key === 'Escape' && !downloadMenu.hidden) setDownloadMenuOpen(false);
        });
      }
      if (dlErrSection) {
        dlErrSection.addEventListener('change', (e) => {
          const cb = e.target.closest('[data-dl-err-cb]');
          if (!cb) return;
          const id = cb.dataset.dlErrCb;
          if (cb.checked) insp.dlSelectedAnnIds.add(id);
          else insp.dlSelectedAnnIds.delete(id);
          renderDownloadErrorPicker(insp.docData);
        });
      }
      if (dlAllBtn) {
        dlAllBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          const anns = insp.docData && Array.isArray(insp.docData.annotations) ? insp.docData.annotations : [];
          insp.dlSelectedAnnIds = new Set(anns.map((a) => a.id));
          renderDownloadErrorPicker(insp.docData);
        });
      }
      if (dlNoneBtn) {
        dlNoneBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          insp.dlSelectedAnnIds = new Set();
          renderDownloadErrorPicker(insp.docData);
        });
      }
      if (dlOriginalBtn) {
        dlOriginalBtn.addEventListener('click', async () => {
          setDownloadMenuOpen(false);
          await downloadOriginalFile(downloadFileBtn);
        });
      }
      if (dlWithErrorsBtn) {
        dlWithErrorsBtn.addEventListener('click', async () => {
          setDownloadMenuOpen(false);
          await downloadFileWithErrors(downloadFileBtn);
        });
      }

      async function runRecheckForProject(projectCode, { btn, otherBtn, modelSel, mode = 'master', noteEl, afterDone }) {
        if (!projectCode || !window.DocCheckAI) return;
        const projRef = DEMO_PROJECTS[projectCode];
        if (!projRef || !Array.isArray(projRef.docs) || projRef.docs.length === 0) {
          showToast(`${projectCode} has no uploaded files to verify.`);
          return;
        }
        const rawSelModel = modelSel ? modelSel.value : window.DocCheckAI.getPreferredModel();
        let chosenModel = rawSelModel;
        const isPoolSel = !chosenModel || chosenModel === 'auto' || chosenModel === 'auto-high' || chosenModel === 'auto-fast';
        if (isPoolSel && mode === 'fast') {
          chosenModel = 'auto-fast';
        } else if (!chosenModel) {
          chosenModel = 'auto';
        }
        const origHtml = btn ? btn.innerHTML : '';
        const isIconBtn = Boolean(btn && btn.classList && btn.classList.contains('icon-btn'));
        if (btn) {
          btn.disabled = true;
          btn.classList.add('is-rechecking');
          if (!isIconBtn) {
            btn.textContent = mode === 'master' ? 'Master Checking...' : 'Fast Checking...';
          }
        }
        if (otherBtn) otherBtn.disabled = true;
        if (modelSel) modelSel.disabled = true;
        autoRetryAttempted.add(projectCode);
        const recheckProfile = { ...computeDocProfile(projRef.docs), mode };
        const modeTag = mode === 'master' ? 'Master Check (High Models)' : 'Fast Check (Capable Fast)';
        startAiJob(projectCode, {
          name: projRef.name,
          fileCount: projRef.docs.length,
          fileMeta: recheckProfile,
          modelId: chosenModel,
          phase: modeTag
        });
        renderDashboard();
        let resolvedSt = 'NEEDS REVIEW';
        try {
          clearProjectReviewed(projectCode);
          projRef.overrideApproved = false;
          if (window.DocCheckDB && window.DocCheckDB.isReady() && typeof window.DocCheckDB.clearProjectOverride === 'function') {
            await window.DocCheckDB.clearProjectOverride(projectCode);
          }
          const out = await window.DocCheckAI.verifyProject(projectCode, chosenModel, recheckProfile);
          const outSt = out && out.result && out.result.project_status;
          const mLabel = out && out.modelUsed ? ` · ${mode === 'master' ? 'Master' : 'Fast'} (${out.modelUsed})` : '';
          await syncFromSupabase(false);
          const syncedP = DEMO_PROJECTS[projectCode];
          const syncedEv = syncedP ? evaluateProject(syncedP) : null;
          resolvedSt = (outSt && ['PASSED', 'FAILED', 'NEEDS REVIEW'].includes(outSt))
            ? outSt
            : (syncedEv ? (syncedEv.status === 'passed' ? 'PASSED' : (syncedEv.status === 'failed' ? 'FAILED' : 'NEEDS REVIEW')) : 'NEEDS REVIEW');
          if (resolvedSt === 'PASSED') {
            liveNotifications = liveNotifications.filter((n) => n.projectId !== projectCode);
            if (window.DocCheckDB && window.DocCheckDB.isReady() && typeof window.DocCheckDB.markProjectNotificationsRead === 'function') {
              await window.DocCheckDB.markProjectNotificationsRead(projectCode).catch(() => {});
            }
          }
          finishAiJob(projectCode, { status: resolvedSt, statusText: `${projectCode}: ${resolvedSt}${mLabel}` });
          const backupNote = out && out.highRateLimitedFallback ? ' (High models at 429 limit — ran Master audit on Capable Backup)' : '';
          showToast(resolvedSt === 'PASSED'
            ? `${projectCode}: PASSED${mLabel}${backupNote} — cleared from Attention Required`
            : `${projectCode}: ${resolvedSt}${mLabel}${backupNote}`);
        } catch (err) {
          const msg = err && err.message ? err.message : 'Check GEMINI_API_KEY in Supabase';
          finishAiJob(projectCode, { status: 'NEEDS REVIEW', error: true, statusText: msg });
          if (noteEl) noteEl.textContent = `AI Error: ${msg}`;
          showToast(`AI note: ${msg}`);
        } finally {
          if (btn) {
            btn.disabled = false;
            btn.classList.remove('is-rechecking');
            if (isIconBtn && btn.isConnected) btn.innerHTML = origHtml;
          }
          if (otherBtn) otherBtn.disabled = false;
          if (modelSel) modelSel.disabled = false;
          renderDashboard();
          if (afterDone) afterDone();
        }
      }

      document.getElementById('pd-run-ai-btn')?.addEventListener('click', () => {
        runRecheckForProject(activeProjectId, {
          btn: document.getElementById('pd-run-ai-btn'),
          otherBtn: document.getElementById('pd-run-fast-btn'),
          modelSel: document.getElementById('pd-recheck-model-select'),
          mode: 'master',
          noteEl: document.getElementById('pd-status-note'),
          afterDone: () => loadProject(activeProjectId)
        });
      });

      document.getElementById('pd-run-fast-btn')?.addEventListener('click', () => {
        runRecheckForProject(activeProjectId, {
          btn: document.getElementById('pd-run-fast-btn'),
          otherBtn: document.getElementById('pd-run-ai-btn'),
          modelSel: document.getElementById('pd-recheck-model-select'),
          mode: 'fast',
          noteEl: document.getElementById('pd-status-note'),
          afterDone: () => loadProject(activeProjectId)
        });
      });

      const uploadRecheckBtn = document.getElementById('upload-result-recheck-btn');
      const uploadFastBtn = document.getElementById('upload-result-fast-btn');
      if (uploadRecheckBtn) {
        uploadRecheckBtn.addEventListener('click', () => {
          runRecheckForProject(lastUploadedProjectCode, {
            btn: uploadRecheckBtn,
            otherBtn: uploadFastBtn,
            modelSel: document.getElementById('upload-recheck-model-select'),
            mode: 'master',
            noteEl: document.getElementById('upload-result-note'),
            afterDone: () => renderUploadLiveResult(lastUploadedProjectCode)
          });
        });
      }
      if (uploadFastBtn) {
        uploadFastBtn.addEventListener('click', () => {
          runRecheckForProject(lastUploadedProjectCode, {
            btn: uploadFastBtn,
            otherBtn: uploadRecheckBtn,
            modelSel: document.getElementById('upload-recheck-model-select'),
            mode: 'fast',
            noteEl: document.getElementById('upload-result-note'),
            afterDone: () => renderUploadLiveResult(lastUploadedProjectCode)
          });
        });
      }

      /* Replace / Remove / Add Files Across Failed Docs, Documents & Project Detail */
      let pendingDocAction = null;
      const pdFileInput = document.getElementById('pd-file-action-input');
      const pdAddFilesBtn = document.getElementById('pd-add-files-btn');
      if (pdAddFilesBtn && pdFileInput) {
        pdAddFilesBtn.addEventListener('click', () => {
          if (!activeProjectId) return;
          pendingDocAction = { mode: 'add', projectCode: activeProjectId };
          pdFileInput.multiple = true;
          pdFileInput.value = '';
          pdFileInput.click();
        });
      }

      document.addEventListener('click', async (e) => {
        const actBtn = e.target.closest('[data-doc-action]');
        if (!actBtn) return;
        e.stopPropagation();
        const targetProj = actBtn.dataset.projectCode || activeProjectId;
        if (!targetProj) return;
        const action = actBtn.dataset.docAction;
        if (action === 'replace' && pdFileInput) {
          pendingDocAction = { mode: 'replace', projectCode: targetProj, docCode: actBtn.dataset.docCode };
          pdFileInput.multiple = false;
          pdFileInput.value = '';
          pdFileInput.click();
        } else if (action === 'add-missing' && pdFileInput) {
          pendingDocAction = { mode: 'add', projectCode: targetProj, docType: actBtn.dataset.docType };
          pdFileInput.multiple = true;
          pdFileInput.value = '';
          pdFileInput.click();
        } else if (action === 'remove') {
          const docCode = actBtn.dataset.docCode;
          const origHtml = actBtn.innerHTML;
          actBtn.disabled = true;
          actBtn.textContent = '…';
          try {
            if (window.DocCheckDB && window.DocCheckDB.isReady()) {
              await window.DocCheckDB.removeProjectDocument({ projectCode: targetProj, docCode });
              clearProjectReviewed(targetProj);
              await syncFromSupabase(false);
            } else if (DEMO_PROJECTS[targetProj]) {
              DEMO_PROJECTS[targetProj].docs = DEMO_PROJECTS[targetProj].docs.filter((d) => d.id !== docCode);
              delete DEMO_DOCS[docCode];
              renderDashboard();
            }
            if (activeProjectId === targetProj) loadProject(targetProj);
            showToast('Document removed — click Recheck AI to re-verify.');
          } catch (err) {
            showToast(`Remove failed: ${err && err.message ? err.message : 'Check permissions'}`);
            actBtn.disabled = false;
            actBtn.innerHTML = origHtml;
          }
        }
      });

      if (pdFileInput) {
        pdFileInput.addEventListener('change', async (e) => {
          const files = Array.from(e.target.files || []);
          const act = pendingDocAction;
          pendingDocAction = null;
          if (!files.length || !act || !act.projectCode) return;
          const targetProj = act.projectCode;
          try {
            if (act.mode === 'replace' && act.docCode) {
              showToast(`Replacing ${act.docCode} in ${targetProj}...`);
              if (window.DocCheckDB && window.DocCheckDB.isReady()) {
                await window.DocCheckDB.replaceProjectDocument({ projectCode: targetProj, docCode: act.docCode, file: files[0] });
                clearProjectReviewed(targetProj);
                await syncFromSupabase(false);
              }
              if (activeProjectId === targetProj) loadProject(targetProj);
              showToast(`Replaced in ${targetProj} — open project & click Recheck AI.`);
            } else if (act.mode === 'add') {
              showToast(`Uploading ${files.length} file(s) to ${targetProj}...`);
              if (window.DocCheckDB && window.DocCheckDB.isReady()) {
                await window.DocCheckDB.addProjectDocuments({ projectCode: targetProj, files });
                clearProjectReviewed(targetProj);
                await syncFromSupabase(false);
              }
              if (activeProjectId === targetProj) loadProject(targetProj);
              showToast(`Added to ${targetProj} — click Recheck AI to verify.`);
            }
          } catch (err) {
            showToast(`Upload failed: ${err && err.message ? err.message : 'Error'}`);
          }
        });
      }

      /* Inspector */
      document.querySelectorAll('.inspector-tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.inspector-tab-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
          document.querySelectorAll('[data-tab-panel]').forEach((p) => { p.hidden = p.dataset.tabPanel !== btn.dataset.inspectorTab; });
        });
      });
      document.getElementById('inspector-doc-selector').addEventListener('change', (e) => loadDoc(e.target.value));
      document.getElementById('inspector-prev-page').addEventListener('click', () => {
        insp.page = Math.max(1, insp.page - 1);
        document.getElementById('inspector-current-page').value = String(insp.page);
        if (insp.pdfDoc) renderPdfPage(insp.page, insp.renderSeq);
        else renderDocAnnotations(insp.docData);
      });
      document.getElementById('inspector-next-page').addEventListener('click', () => {
        insp.page = Math.min(insp.total, insp.page + 1);
        document.getElementById('inspector-current-page').value = String(insp.page);
        if (insp.pdfDoc) renderPdfPage(insp.page, insp.renderSeq);
        else renderDocAnnotations(insp.docData);
      });
      document.getElementById('inspector-current-page').addEventListener('change', (e) => {
        const v = Math.max(1, Math.min(insp.total, Number(e.target.value) || 1));
        insp.page = v;
        e.target.value = String(v);
        if (insp.pdfDoc) renderPdfPage(v, insp.renderSeq);
        else renderDocAnnotations(insp.docData);
      });
      document.getElementById('inspector-zoom-in').addEventListener('click', () => {
        const step = insp.zoom >= 5 ? 1 : (insp.zoom >= 2 ? 0.5 : 0.25);
        setInspectorZoom(Math.round((insp.zoom + step) * 100) / 100);
      });
      document.getElementById('inspector-zoom-out').addEventListener('click', () => {
        const step = insp.zoom > 5 ? 1 : (insp.zoom > 2 ? 0.5 : 0.25);
        setInspectorZoom(Math.round((insp.zoom - step) * 100) / 100);
      });
      document.getElementById('inspector-zoom-fit').addEventListener('click', () => {
        fitInspectorToViewport(true);
      });
      document.getElementById('inspector-zoom-level').addEventListener('change', (e) => {
        setInspectorZoom(Number(e.target.value));
      });

      const docPreviewVp = document.getElementById('document-preview-viewport');
      if (docPreviewVp) {
        let panDrag = null;
        docPreviewVp.addEventListener('pointerdown', (e) => {
          if (e.pointerType !== 'mouse' || e.button !== 0) return;
          if (e.target.closest('button, a, select, input, .annotation-badge')) return;
          const canScroll = insp.zoom > 1 || docPreviewVp.scrollWidth > docPreviewVp.clientWidth + 2 || docPreviewVp.scrollHeight > docPreviewVp.clientHeight + 2;
          if (!canScroll) return;
          panDrag = {
            id: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            scrollLeft: docPreviewVp.scrollLeft,
            scrollTop: docPreviewVp.scrollTop
          };
          docPreviewVp.classList.add('is-panning');
          try { docPreviewVp.setPointerCapture(e.pointerId); } catch {}
          e.preventDefault();
        });
        docPreviewVp.addEventListener('pointermove', (e) => {
          if (!panDrag || e.pointerId !== panDrag.id) return;
          docPreviewVp.scrollLeft = panDrag.scrollLeft - (e.clientX - panDrag.startX);
          docPreviewVp.scrollTop = panDrag.scrollTop - (e.clientY - panDrag.startY);
        });
        const endPanDrag = (e) => {
          if (!panDrag || (e.pointerId !== undefined && e.pointerId !== panDrag.id)) return;
          const pid = panDrag.id;
          panDrag = null;
          docPreviewVp.classList.remove('is-panning');
          try { if (docPreviewVp.hasPointerCapture(pid)) docPreviewVp.releasePointerCapture(pid); } catch {}
        };
        docPreviewVp.addEventListener('pointerup', endPanDrag);
        docPreviewVp.addEventListener('pointercancel', endPanDrag);
        docPreviewVp.addEventListener('wheel', (e) => {
          if (!e.ctrlKey && !e.metaKey) return;
          e.preventDefault();
          const factor = e.deltaY < 0 ? 1.15 : (1 / 1.15);
          setInspectorZoom(Math.round(insp.zoom * factor * 100) / 100, { x: e.clientX, y: e.clientY });
        }, { passive: false });
        window.addEventListener('resize', () => {
          const inspView = document.getElementById('view-inspector');
          if (inspView && !inspView.hidden) {
            if (insp.autoFit) fitInspectorToViewport(true);
            else applyZoom();
          }
        });
      }
      document.getElementById('inspector-toggle-boxes').addEventListener('click', () => {
        insp.shapeMode = 'box';
        if (insp.highlightMode === 'none') {
          insp.highlightMode = 'all';
          insp.selectedAnnId = '';
        }
        renderDocAnnotations(insp.docData);
      });
      document.getElementById('inspector-toggle-circles').addEventListener('click', () => {
        insp.shapeMode = 'circle';
        if (insp.highlightMode === 'none') {
          insp.highlightMode = 'all';
          insp.selectedAnnId = '';
        }
        renderDocAnnotations(insp.docData);
      });
      document.getElementById('inspector-highlight-all-btn').addEventListener('click', () => {
        if (insp.highlightMode === 'all') {
          insp.highlightMode = 'none';
          insp.selectedAnnId = '';
        } else {
          insp.highlightMode = 'all';
          insp.selectedAnnId = '';
        }
        renderDocAnnotations(insp.docData);
      });
      document.addEventListener('click', (e) => {
        const errAll = e.target.closest('[data-action="errbar-all"]');
        if (errAll) {
          insp.highlightMode = 'all';
          insp.selectedAnnId = '';
          renderDocAnnotations(insp.docData);
          return;
        }
        const errHide = e.target.closest('[data-action="errbar-hide"]');
        if (errHide) {
          insp.highlightMode = 'none';
          insp.selectedAnnId = '';
          renderDocAnnotations(insp.docData);
          return;
        }
        const errStep = e.target.closest('[data-action="errbar-step"]');
        if (errStep && insp.docData && Array.isArray(insp.docData.annotations) && insp.docData.annotations.length) {
          const anns = insp.docData.annotations;
          const delta = Number(errStep.dataset.step || 1);
          const curIdx = anns.findIndex((a) => a.id === insp.selectedAnnId);
          const nextIdx = (curIdx < 0 ? 0 : (curIdx + delta + anns.length) % anns.length);
          const nextAnn = anns[nextIdx];
          insp.highlightMode = 'single';
          insp.selectedAnnId = nextAnn.id;
          if (nextAnn.page && Number(nextAnn.page) !== insp.page) {
            insp.page = Math.max(1, Math.min(insp.total, Number(nextAnn.page)));
            document.getElementById('inspector-current-page').value = String(insp.page);
            if (insp.pdfDoc) { renderPdfPage(insp.page, insp.renderSeq); return; }
          }
          renderDocAnnotations(insp.docData);
          const el = document.getElementById(nextAnn.id);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
          return;
        }
        const f = e.target.closest('[data-action="focus-annotation"]');
        if (f) {
          const targetId = f.dataset.target;
          if (insp.highlightMode === 'single' && insp.selectedAnnId === targetId) {
            insp.highlightMode = 'none';
            insp.selectedAnnId = '';
            renderDocAnnotations(insp.docData);
            return;
          }
          insp.highlightMode = 'single';
          insp.selectedAnnId = targetId;
          const annObj = insp.docData && Array.isArray(insp.docData.annotations)
            ? insp.docData.annotations.find((a) => a.id === targetId)
            : null;
          if (annObj && annObj.page && Number(annObj.page) !== insp.page) {
            insp.page = Math.max(1, Math.min(insp.total, Number(annObj.page)));
            document.getElementById('inspector-current-page').value = String(insp.page);
            if (insp.pdfDoc) {
              renderPdfPage(insp.page, insp.renderSeq);
              return;
            }
          }
          renderDocAnnotations(insp.docData);
          const t = document.getElementById(targetId);
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
          return;
        }
        const markerEl = e.target.closest('.annotation-marker[data-ann-id]');
        if (markerEl) {
          const annId = markerEl.dataset.annId;
          if (insp.highlightMode === 'single' && insp.selectedAnnId === annId) {
            insp.highlightMode = 'none';
            insp.selectedAnnId = '';
          } else {
            insp.highlightMode = 'single';
            insp.selectedAnnId = annId;
          }
          renderDocAnnotations(insp.docData);
          return;
        }
        const tg = e.target.closest('[data-action="toggle-annotation"]');
        if (tg) {
          const targetId = tg.dataset.target;
          if (insp.highlightMode === 'single' && insp.selectedAnnId === targetId) {
            insp.highlightMode = 'none';
            insp.selectedAnnId = '';
          } else {
            insp.highlightMode = 'single';
            insp.selectedAnnId = targetId;
          }
          renderDocAnnotations(insp.docData);
          return;
        }
        const dismissBtn = e.target.closest('[data-dismiss-notif]');
        if (dismissBtn) {
          const dbId = dismissBtn.dataset.dismissNotif;
          const nProj = dismissBtn.dataset.notifProj;
          liveNotifications = liveNotifications.filter((n) => String(n.dbId || '') !== String(dbId) && (!nProj || n.projectId !== nProj));
          if (nProj) reviewedProjectIds.add(nProj);
          saveReviewedProjects();
          if (window.DocCheckDB && window.DocCheckDB.isReady() && dbId && typeof window.DocCheckDB.deleteNotificationById === 'function') {
            window.DocCheckDB.deleteNotificationById(dbId).catch(() => {});
          }
          renderDashboard();
          showToast('Notification removed.');
        }
      });

      /* Notifications, Authorities & Settings */
      document.getElementById('btn-mark-all-read').addEventListener('click', () => handleClearAllNotifications('All notifications marked read.'));

      document.getElementById('btn-add-authority')?.addEventListener('click', () => {
        const p = document.getElementById('authority-editor-panel');
        p.hidden = !p.hidden;
      });
      document.querySelector('[data-action="cancel-authority-form"]')?.addEventListener('click', () => {
        const panel = document.getElementById('authority-editor-panel');
        if (panel) panel.hidden = true;
      });
      document.getElementById('authority-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = (document.getElementById('auth-name-input')?.value || '').trim();
        const des = (document.getElementById('auth-seal-input')?.value || '').trim();
        if (!name || !des) return;
        let code = `AUTH-0${authoritiesList.length + 1}`;
        if (window.DocCheckDB && window.DocCheckDB.isReady()) {
          try {
            const saved = await window.DocCheckDB.addAuthority({ name, designation: des });
            if (saved && saved.auth_code) code = saved.auth_code;
          } catch (err) {
            showToast(`Save authority warning: ${err && err.message ? err.message : 'Check network'}`);
            return;
          }
        }
        authoritiesList.push({ code, name, designation: des, approved: true });
        renderAuthorities();
        e.target.reset();
        const panel = document.getElementById('authority-editor-panel');
        if (panel) panel.hidden = true;
        showToast(`Approved authority "${name}" added.`);
      });

      document.getElementById('authorities-tbody')?.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-action="toggle-auth-status"]');
        if (!b) return;
        const code = b.dataset.authCode;
        let toggledLabel = '';
        let nextState = true;
        authoritiesList = authoritiesList.map((a) => {
          if (a.code !== code) return a;
          nextState = !a.approved;
          toggledLabel = a.name;
          return { ...a, approved: nextState };
        });
        renderAuthorities();
        if (window.DocCheckDB && window.DocCheckDB.isReady()) {
          try {
            await window.DocCheckDB.toggleAuthority({ authCode: code, isApproved: nextState });
          } catch (err) {
            showToast(`Authority update failed: ${err && err.message ? err.message : 'Check network'}`);
            return;
          }
        }
        if (toggledLabel) showToast(`${toggledLabel} marked ${nextState ? 'Approved' : 'Paused'}.`);
      });

      const btnToggleRuleEd = document.getElementById('btn-toggle-rule-editor');
      const ruleEdPanel = document.getElementById('ai-rule-editor-panel');
      const btnCancelRuleForm = document.getElementById('btn-cancel-rule-form');
      const rulePreviewBox = document.getElementById('ai-rule-preview-box');
      const ruleTitleInput = document.getElementById('ai-rule-title');
      const ruleDescInput = document.getElementById('ai-rule-desc');
      const ruleSeverityInput = document.getElementById('ai-rule-severity');
      const btnCheckRuleAi = document.getElementById('btn-check-rule-ai');
      const btnSubmitAiRule = document.getElementById('btn-submit-ai-rule');
      let lastRuleExplainResult = null;

      function resetRulePreview() {
        lastRuleExplainResult = null;
        if (btnSubmitAiRule) btnSubmitAiRule.hidden = true;
        if (rulePreviewBox) {
          rulePreviewBox.hidden = true;
          rulePreviewBox.classList.remove('is-unclear');
          rulePreviewBox.innerHTML = '';
        }
      }

      async function saveNewAiRule(rawTitle, rawDesc, severity) {
        const desc = String(rawDesc || '').trim();
        const title = String(rawTitle || (lastRuleExplainResult && lastRuleExplainResult.suggestedTitle) || desc.slice(0, 48)).trim();
        if (!title || !desc) {
          showToast('Please enter a Rule Title and AI Verification Instruction.');
          return;
        }
        const nextNum = aiRules.reduce((max, r) => Math.max(max, parseInt(String(r.id).replace(/\D+/g, ''), 10) || 0), 0) + 1;
        let id = `RULE-${String(nextNum).padStart(2, '0')}`;
        let key = `custom-${Date.now()}`;
        if (window.DocCheckDB && window.DocCheckDB.isReady()) {
          try {
            const saved = await window.DocCheckDB.addAiRule({ title, desc, severity });
            if (saved) { id = saved.rule_code; key = saved.rule_key; }
          } catch (err) { console.warn(err); }
        }
        aiRules.push({ id, key, title, desc, severity, active: true });
        saveAiRules();
        renderAiRules();
        renderDashboard();
        document.getElementById('ai-rule-form')?.reset();
        resetRulePreview();
        if (ruleEdPanel) ruleEdPanel.hidden = true;
        showToast(`Rule "${title}" added to AI verification.`);
      }

      async function runExplainRuleCheck() {
        if (!rulePreviewBox || !ruleDescInput) return;
        const instruction = ruleDescInput.value.trim();
        const title = ruleTitleInput ? ruleTitleInput.value.trim() : '';
        const severity = ruleSeverityInput ? ruleSeverityInput.value : 'failed';
        if (!instruction) {
          showToast('Type an AI Verification Instruction first, then press Enter.');
          ruleDescInput.focus();
          return;
        }
        if (!window.DocCheckAI || typeof window.DocCheckAI.explainRule !== 'function') return;

        lastRuleExplainResult = null;
        if (btnSubmitAiRule) btnSubmitAiRule.hidden = true;
        if (btnCheckRuleAi) { btnCheckRuleAi.disabled = true; btnCheckRuleAi.textContent = 'Checking AI...'; }
        rulePreviewBox.hidden = false;
        rulePreviewBox.classList.remove('is-unclear');
        rulePreviewBox.innerHTML = '<div class="ai-rule-preview__head"><strong>Asking AI to explain your rule...</strong><span class="tag-chip tag-chip--blue">Gemini AI</span></div><p class="ai-rule-preview__body" style="color:var(--text-muted);">Checking if this instruction is clear and verifiable across documents...</p>';

        try {
          const out = await window.DocCheckAI.explainRule({ title, instruction, severity });
          lastRuleExplainResult = out;
          const ok = out.understandable !== false;
          if (btnSubmitAiRule) btnSubmitAiRule.hidden = !ok;
          if (ruleTitleInput && !ruleTitleInput.value.trim() && out.suggestedTitle) {
            ruleTitleInput.value = out.suggestedTitle;
          }
          rulePreviewBox.classList.toggle('is-unclear', !ok);
          rulePreviewBox.innerHTML = `
            <div class="ai-rule-preview__head">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="status-badge ${ok ? 'status-badge--passed' : 'status-badge--failed'}">${ok ? '✓ AI Understands This Rule' : '✕ Unclear / Too Vague'}</span>
                ${out.modelUsed ? `<span class="tag-chip">${escapeHtml(out.modelUsed)}</span>` : ''}
              </div>
            </div>
            <p class="ai-rule-preview__body"><strong>What I understand I should check:</strong> ${escapeHtml(out.explanation || 'AI interpreted your instruction.')}</p>
            <div class="ai-rule-preview__checks">
              <div class="ai-rule-preview__check-pill"><strong class="text-success">Passes when:</strong> ${escapeHtml(out.passCondition || 'Documents satisfy the condition.')}</div>
              <div class="ai-rule-preview__check-pill"><strong class="text-danger">Fails / Flags when:</strong> ${escapeHtml(out.failCondition || 'Documents violate or omit this check.')}</div>
            </div>
            <div class="ai-rule-preview__confirm">
              <strong style="color:var(--text-navy);">Is this correct? Does AI understand your rule?</strong>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn btn--secondary btn--xs" data-rule-confirm="no">No — Edit Rule</button>
                <button type="button" class="btn btn--primary btn--xs" data-rule-confirm="yes">Yes — Add Rule</button>
              </div>
            </div>`;
        } catch (err) {
          rulePreviewBox.classList.add('is-unclear');
          rulePreviewBox.innerHTML = `<div class="ai-rule-preview__head"><span class="status-badge status-badge--failed">AI Rule Check Error</span></div><p class="ai-rule-preview__body">${escapeHtml(err && err.message ? err.message : 'Unable to reach AI.')}</p><div class="ai-rule-preview__confirm"><span>You can still add this rule directly:</span><button type="button" class="btn btn--primary btn--xs" data-rule-confirm="yes">Save Rule Anyway</button></div>`;
          if (btnSubmitAiRule) btnSubmitAiRule.hidden = false;
        } finally {
          if (btnCheckRuleAi) { btnCheckRuleAi.disabled = false; btnCheckRuleAi.textContent = 'Test with AI (Enter)'; }
        }
      }

      if (btnToggleRuleEd && ruleEdPanel) {
        btnToggleRuleEd.addEventListener('click', () => {
          ruleEdPanel.hidden = !ruleEdPanel.hidden;
          if (ruleEdPanel.hidden) resetRulePreview();
        });
      }
      if (btnCancelRuleForm && ruleEdPanel) {
        btnCancelRuleForm.addEventListener('click', () => {
          ruleEdPanel.hidden = true;
          resetRulePreview();
        });
      }
      if (btnCheckRuleAi) btnCheckRuleAi.addEventListener('click', runExplainRuleCheck);

      if (ruleDescInput) {
        ruleDescInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            runExplainRuleCheck();
          }
        });
        ruleDescInput.addEventListener('input', () => {
          if (lastRuleExplainResult) resetRulePreview();
        });
      }

      if (rulePreviewBox) {
        rulePreviewBox.addEventListener('click', async (e) => {
          const actBtn = e.target.closest('[data-rule-confirm]');
          if (!actBtn) return;
          if (actBtn.dataset.ruleConfirm === 'yes') {
            await saveNewAiRule(
              ruleTitleInput ? ruleTitleInput.value : '',
              ruleDescInput ? ruleDescInput.value : '',
              ruleSeverityInput ? ruleSeverityInput.value : 'failed'
            );
          } else {
            resetRulePreview();
            if (ruleDescInput) {
              ruleDescInput.focus();
              ruleDescInput.select();
            }
          }
        });
      }

      document.getElementById('ai-rule-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!lastRuleExplainResult || lastRuleExplainResult.understandable === false) {
          await runExplainRuleCheck();
          return;
        }
        await saveNewAiRule(
          ruleTitleInput ? ruleTitleInput.value : '',
          ruleDescInput ? ruleDescInput.value : '',
          ruleSeverityInput ? ruleSeverityInput.value : 'failed'
        );
      });

      document.getElementById('ai-rules-list')?.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-rule-action]');
        if (!btn) return;
        const id = btn.dataset.ruleId;
        const action = btn.dataset.ruleAction;
        if (action === 'toggle') {
          let nextVal = true;
          aiRules = aiRules.map((r) => {
            if (r.id !== id) return r;
            nextVal = !r.active;
            return { ...r, active: nextVal };
          });
          if (window.DocCheckDB && window.DocCheckDB.isReady()) window.DocCheckDB.toggleAiRule({ ruleCode: id, active: nextVal });
          saveAiRules();
          renderAiRules();
          renderDashboard();
          if (activeProjectId) loadProject(activeProjectId);
        } else if (action === 'remove') {
          aiRules = aiRules.filter((r) => r.id !== id);
          if (window.DocCheckDB && window.DocCheckDB.isReady()) window.DocCheckDB.removeAiRule(id);
          saveAiRules();
          renderAiRules();
          renderDashboard();
          if (activeProjectId) loadProject(activeProjectId);
        }
      });

      document.getElementById('btn-reset-ai-rules')?.addEventListener('click', () => {
        aiRules = DEFAULT_AI_RULES.map((r) => ({ ...r }));
        if (window.DocCheckDB && window.DocCheckDB.isReady()) window.DocCheckDB.restoreDefaultAiRules(aiRules);
        saveAiRules();
        renderAiRules();
        renderDashboard();
        if (activeProjectId) loadProject(activeProjectId);
      });

      function getWorkspaceSettings() {
        const defaults = { orgName: 'DocCheck Workspace', autoCheck: true, autoZip: true, urgentAlerts: true };
        try {
          const raw = localStorage.getItem('doccheck-workspace-settings');
          if (raw) {
            const parsed = JSON.parse(raw);
            return {
              orgName: parsed.orgName || defaults.orgName,
              autoCheck: typeof parsed.autoCheck === 'boolean' ? parsed.autoCheck : defaults.autoCheck,
              autoZip: typeof parsed.autoZip === 'boolean' ? parsed.autoZip : defaults.autoZip,
              urgentAlerts: typeof parsed.urgentAlerts === 'boolean' ? parsed.urgentAlerts : defaults.urgentAlerts
            };
          }
        } catch { }
        return defaults;
      }

      function loadWorkspaceSettings() {
        const s = getWorkspaceSettings();
        const orgEl = document.getElementById('settings-org-name');
        const acEl = document.getElementById('settings-auto-check');
        const zipEl = document.getElementById('settings-auto-extract-zip');
        const alEl = document.getElementById('settings-email-alerts');
        if (orgEl) orgEl.value = s.orgName;
        if (acEl) acEl.checked = s.autoCheck;
        if (zipEl) zipEl.checked = s.autoZip;
        if (alEl) alEl.checked = s.urgentAlerts;
      }

      function saveWorkspaceSettings(silent = false) {
        const prev = getWorkspaceSettings();
        const orgEl = document.getElementById('settings-org-name');
        const acEl = document.getElementById('settings-auto-check');
        const zipEl = document.getElementById('settings-auto-extract-zip');
        const alEl = document.getElementById('settings-email-alerts');
        const orgName = orgEl ? (orgEl.value || prev.orgName).trim() || prev.orgName : prev.orgName;
        const autoCheck = acEl ? Boolean(acEl.checked) : prev.autoCheck;
        const autoZip = zipEl ? Boolean(zipEl.checked) : prev.autoZip;
        const urgentAlerts = alEl ? Boolean(alEl.checked) : prev.urgentAlerts;
        try {
          localStorage.setItem('doccheck-workspace-settings', JSON.stringify({ orgName, autoCheck, autoZip, urgentAlerts }));
        } catch { }
        if (!silent) showToast('Settings saved.');
      }

      loadWorkspaceSettings();

      document.getElementById('settings-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        saveWorkspaceSettings(false);
      });

      ['settings-auto-check', 'settings-auto-extract-zip', 'settings-email-alerts'].forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('change', () => saveWorkspaceSettings(true));
      });

      document.querySelectorAll('[data-setting-theme]').forEach((btn) => {
        btn.addEventListener('click', () => applyTheme(btn.dataset.settingTheme));
      });

      document.querySelectorAll('[data-setting-dock]').forEach((btn) => {
        btn.addEventListener('click', () => setNavDock(btn.dataset.settingDock));
      });

      /* Available AI Models Renderer & Switcher in Settings */
      let availableModelsCache = window.DocCheckAI
        ? (typeof window.DocCheckAI.getInitialModelsList === 'function'
          ? [...window.DocCheckAI.getInitialModelsList()]
          : [...(window.DocCheckAI.AVAILABLE_MODELS || [])])
        : [];

      function getModelStatusTagHtml(m) {
        if (window.DocCheckAI && typeof window.DocCheckAI.getModelLimitInfo === 'function') {
          const info = window.DocCheckAI.getModelLimitInfo(m);
          if (!info || !info.pillText) return '';
          if (m.id === 'auto' || m.id === 'auto-high') {
            return `<span class="tag-chip" style="font-size:0.66rem;">${escapeHtml(info.pillText)}</span>`;
          }
          const cls = info.tone === 'green'
            ? 'status-badge--passed'
            : (info.tone === 'warn' ? 'status-badge--review' : 'status-badge--info');
          return `<span class="status-badge ${cls}" style="padding:2px 7px;font-size:0.66rem;">${escapeHtml(info.pillText)}</span>`;
        }
        if (m.id === 'auto' || m.id === 'auto-high' || m.id === 'auto-fast') return '';
        if (m.available === true) return '<span class="status-badge status-badge--passed" style="padding:2px 7px;font-size:0.66rem;">Live ✓</span>';
        if (m.status === 429) return '<span class="status-badge status-badge--review" style="padding:2px 7px;font-size:0.66rem;">Quota Limit (429)</span>';
        if (m.status === 503 || m.status === 0) return '<span class="status-badge status-badge--review" style="padding:2px 7px;font-size:0.66rem;">High Demand</span>';
        return '';
      }

      window.addEventListener('doccheck-quota-updated', () => {
        renderAvailableModels();
      });

      function renderAvailableModels() {
        const listEl = document.getElementById('settings-available-models-list');
        const badgeEl = document.getElementById('settings-active-model-badge');
        const tabPillEl = document.getElementById('settings-models-tab-pill');
        const preferred = window.DocCheckAI ? window.DocCheckAI.getPreferredModel() : 'auto';
        const shortPref = preferred === 'auto-high'
          ? 'High Auto'
          : (preferred === 'auto-fast' ? 'Fast Auto' : (preferred === 'auto' ? 'Smart Auto' : preferred));
        if (badgeEl) badgeEl.textContent = shortPref;
        if (tabPillEl) tabPillEl.textContent = shortPref.replace(/^gemini-/, '').slice(0, 14);
        const optionsHtml = (window.DocCheckAI && typeof window.DocCheckAI.buildModelOptionsHtml === 'function')
          ? window.DocCheckAI.buildModelOptionsHtml(availableModelsCache, preferred)
          : availableModelsCache.map((m) => (
            `<option value="${escapeHtml(m.id)}"${m.id === preferred ? ' selected' : ''}>${escapeHtml(m.name || m.id)}${m.badge ? ` (${m.badge})` : ''}${m.status === 429 ? ' [Quota]' : ''}</option>`
          )).join('');
        document.querySelectorAll('[data-model-sync="1"], #settings-ai-model, #pd-recheck-model-select, #upload-ai-model-select, #upload-recheck-model-select, #projects-bulk-model-select, #attention-bulk-model-select, #dc-popover-model-select').forEach((selEl) => {
          selEl.innerHTML = optionsHtml;
          selEl.value = preferred;
        });
        if (listEl) {
          listEl.innerHTML = availableModelsCache.map((m) => {
            const isActive = m.id === preferred;
            return `<div class="ai-rule-card">
              <div class="ai-rule-card__main">
                <div class="ai-rule-card__top">
                  <span class="mono-id">${escapeHtml(m.id)}</span>
                  <strong>${escapeHtml(m.name || m.id)}</strong>
                  ${m.badge ? `<span class="tag-chip tag-chip--blue">${escapeHtml(m.badge)}</span>` : ''}
                  ${getModelStatusTagHtml(m)}
                  ${isActive ? '<span class="status-badge status-badge--passed">Selected</span>' : ''}
                </div>
                <p class="ai-rule-card__desc">${escapeHtml(m.subtitle || 'Supported Gemini model')}</p>
              </div>
              <div class="ai-rule-card__actions">
                <button type="button" class="btn ${isActive ? 'btn--secondary' : 'btn--primary'} btn--xs" data-select-model="${escapeHtml(m.id)}">${isActive ? 'Active' : 'Use Model'}</button>
              </div>
            </div>`;
          }).join('');
        }
      }

      document.addEventListener('change', (e) => {
        const sel = e.target.closest('[data-model-sync="1"], #settings-ai-model, #pd-recheck-model-select');
        if (!sel) return;
        if (window.DocCheckAI) window.DocCheckAI.setPreferredModel(sel.value);
        renderAvailableModels();
        if (sel.id === 'settings-ai-model') {
          showToast(`AI model set to ${sel.value}.`);
        }
      });

      document.getElementById('settings-available-models-list')?.addEventListener('click', (e) => {
        const b = e.target.closest('[data-select-model]');
        if (!b) return;
        if (window.DocCheckAI) window.DocCheckAI.setPreferredModel(b.dataset.selectModel);
        renderAvailableModels();
        showToast(`AI model switched to ${b.dataset.selectModel}.`);
      });

      document.getElementById('btn-refresh-models')?.addEventListener('click', async function () {
        if (!window.DocCheckAI) return;
        this.disabled = true;
        this.textContent = 'Checking Live...';
        try {
          const res = await window.DocCheckAI.listAvailableModels(true);
          if (res && Array.isArray(res.models) && res.models.length) {
            const topEntries = [
              window.DocCheckAI.AUTO_SMART_ENTRY,
              window.DocCheckAI.AUTO_HIGH_ENTRY,
              window.DocCheckAI.AUTO_FAST_ENTRY
            ].filter(Boolean);
            availableModelsCache = [
              ...topEntries,
              ...res.models.filter((m) => m.id !== 'auto' && m.id !== 'auto-high' && m.id !== 'auto-fast')
            ];
            renderAvailableModels();
            const liveCount = res.models.filter((m) => m.available === true).length;
            showToast(res.source === 'live'
              ? `Found ${res.models.length} curated Gemini models (${liveCount} live now).`
              : 'Showing curated Gemini models (offline fallback).');
          }
        } finally {
          this.disabled = false;
          this.textContent = 'Check Live Models';
        }
      });

      document.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const a = btn.dataset.action;
        if (a === 'request-correction' || a === 'send-correction-request') {
          const p = DEMO_PROJECTS[activeProjectId];
          if (p) markProjectReviewed(p.id, true);
          if (window.DocCheckDB && window.DocCheckDB.isReady() && p) {
            await window.DocCheckDB.createNotification({
              projectCode: p.id,
              severity: 'failed',
              title: 'FAILED · Fix Requested',
              message: `Fix request sent for ${p.name} (${p.id}).`
            }).catch(() => {});
          }
          renderDashboard();
          if (p) loadProject(p.id);
          showToast('FAILED notification: fix request sent to submitter.');
        } else if (a === 'approve-project' || a === 'accept-with-note') {
          const p = DEMO_PROJECTS[activeProjectId];
          if (p) {
            p.overrideApproved = true;
            markProjectReviewed(p.id, true);
            renderDashboard();
            loadProject(activeProjectId);
            showToast(`PASSED: ${p.name} approved.`);
            if (window.DocCheckDB && window.DocCheckDB.isReady()) {
              window.DocCheckDB.approveProject(p.id)
                .then(() => syncFromSupabase(false))
                .catch((err) => showToast(`Approve sync warning: ${err && err.message ? err.message : 'Check network'}`));
            }
          }
        }
      });

      /* -----------------------------------------------------------------------
         Marzoft Theme Switcher (Light / Dark / System)
         ----------------------------------------------------------------------- */
      const themeToggleBtn = document.getElementById('themeToggle');
      function applyTheme(mode) {
        const sysDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const resolved = mode === 'system' ? (sysDark ? 'dark' : 'light') : mode;
        document.documentElement.dataset.themeMode = mode;
        document.documentElement.dataset.theme = resolved;
        document.documentElement.classList.toggle('dark', resolved === 'dark');
        try { localStorage.setItem('doccheck-theme', mode); } catch { }
        themeToggleBtn.classList.toggle('is-dark-mode', resolved === 'dark');
        const iconName = mode === 'system' ? 'monitor' : (resolved === 'dark' ? 'sun' : 'moon');
        themeToggleBtn.innerHTML = `<i class="lucide-icon" data-lucide="${iconName}" aria-hidden="true"></i>`;
        themeToggleBtn.title = `Theme: ${mode.toUpperCase()} (Click to switch)`;
        themeToggleBtn.setAttribute('aria-label', `Theme: ${mode}`);
        document.querySelectorAll('[data-setting-theme]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.settingTheme === mode);
        });
        initIcons();
      }

      themeToggleBtn.addEventListener('click', () => {
        const cur = document.documentElement.dataset.themeMode || 'light';
        const next = cur === 'light' ? 'dark' : (cur === 'dark' ? 'system' : 'light');
        applyTheme(next);
      });

      /* -----------------------------------------------------------------------
         Draggable & Dockable Marzoft Navigation (Top, Left, Right — Never Bottom)
         ----------------------------------------------------------------------- */
      const navPill = document.getElementById('navPill');
      const dragHandle = document.getElementById('navDragHandle');
      const dockOverlay = document.getElementById('navDockOverlay');
      const dockZones = Array.from(document.querySelectorAll('[data-dock-zone]'));

      function setNavDock(pos) {
        const valid = ['top', 'left', 'right'].includes(pos) ? pos : 'top';
        document.body.setAttribute('data-nav-dock', valid);
        document.querySelectorAll('[data-setting-dock]').forEach((b) => {
          b.classList.toggle('is-active', b.dataset.settingDock === valid);
        });
        try { localStorage.setItem('doccheck-nav-dock', valid); } catch { }
      }

      function getNearestDock(x, y) {
        const w = window.innerWidth;
        // Never allow bottom docking — only top, left, right
        if (x < 240) return 'left';
        if (x > w - 240) return 'right';
        if (y < 140) return 'top';
        return x < w / 2 ? 'left' : 'right';
      }

      let dragState = null;
      dragHandle.addEventListener('pointerdown', (e) => {
        if (window.innerWidth <= 1060) return;
        e.preventDefault();
        setNavNotificationsOpen(false);
        const rect = navPill.getBoundingClientRect();
        dragState = {
          offsetX: Math.min(rect.width - 40, Math.max(20, e.clientX - rect.left)),
          offsetY: Math.min(26, Math.max(16, e.clientY - rect.top)),
          targetDock: document.body.getAttribute('data-nav-dock') || 'top'
        };
        navPill.classList.add('is-dragging');
        navPill.style.left = `${e.clientX - dragState.offsetX}px`;
        navPill.style.top = `${e.clientY - dragState.offsetY}px`;
        dockOverlay.hidden = false;
        dragHandle.setPointerCapture(e.pointerId);
      });

      window.addEventListener('pointermove', (e) => {
        if (!dragState) return;
        navPill.style.left = `${e.clientX - dragState.offsetX}px`;
        navPill.style.top = `${e.clientY - dragState.offsetY}px`;
        const nearest = getNearestDock(e.clientX, e.clientY);
        dragState.targetDock = nearest;
        dockZones.forEach((z) => z.classList.toggle('is-target', z.dataset.dockZone === nearest));
      });

      window.addEventListener('pointerup', () => {
        if (!dragState) return;
        const chosen = dragState.targetDock;
        dragState = null;
        navPill.classList.remove('is-dragging');
        navPill.style.left = '';
        navPill.style.top = '';
        dockOverlay.hidden = true;
        dockZones.forEach((z) => z.classList.remove('is-target'));
        setNavDock(chosen);
      });

      document.getElementById('navDockCycleBtn').addEventListener('click', () => {
        const order = ['top', 'left', 'right'];
        const cur = document.body.getAttribute('data-nav-dock') || 'top';
        const next = order[(order.indexOf(cur) + 1) % order.length];
        setNavDock(next);
        if (!navNotificationsPane.hidden) setNavNotificationsOpen(true);
      });

      async function startAfterMount() {
        applyTheme(document.documentElement.dataset.themeMode || 'light');
        try {
          const savedDock = localStorage.getItem('doccheck-nav-dock');
          setNavDock(savedDock || document.body.getAttribute('data-nav-dock') || 'top');
        } catch {
          setNavDock(document.body.getAttribute('data-nav-dock') || 'top');
        }
        renderAiRules();
        renderAvailableModels();
        renderAuthorities();
        renderDashboard();
        loadProject(DEMO_PROJECTS['PRJ-01'] ? 'PRJ-01' : '');
        loadDoc(DEMO_DOCS['DOC-01'] ? 'DOC-01' : '');
        initIcons();
        await syncFromSupabase(false);
        if (window.DocCheckDB && window.DocCheckDB.isReady() && typeof window.DocCheckDB.subscribeLiveUpdates === 'function') {
          window.DocCheckDB.subscribeLiveUpdates(() => {
            if (!document.hidden) syncFromSupabase(false);
          });
        }
        document.addEventListener('visibilitychange', () => {
          if (!document.hidden) syncFromSupabase(false);
        });
        setInterval(() => {
          if (!document.hidden && !autoVerifyLoopActive) syncFromSupabase(false);
        }, 20000);
        const startView = detectViewFromLocation();
        viewHistoryStack[0] = { view: startView, projectId: activeProjectId || '', documentId: activeDocId || '' };
        try {
          if (window.history && window.history.replaceState) {
            const initUrl = window.location.hash ? window.location.hash : (MENU_PAGE_MAP[startView] || '#' + startView);
            window.history.replaceState(
              { dcApp: true, idx: 0, view: startView, projectId: activeProjectId || '', documentId: activeDocId || '' },
              '',
              initUrl
            );
          }
        } catch { }
        switchView(startView, { fromHistory: true });
      }
      await startAfterMount();
  }

  function boot() {
    ensureSharedSubViews();
    ensureMenuPagesLoaded().then(() => initDocCheckApp()).catch((err) => {
      console.error('DocCheck boot error:', err);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
