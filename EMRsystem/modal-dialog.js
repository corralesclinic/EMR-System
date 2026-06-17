(function (root) {
  const VARIANT_CONFIG = {
    info: { icon: 'i', title: 'Notice' },
    success: { icon: 'OK', title: 'Success' },
    warning: { icon: '!', title: 'Please Confirm' },
    error: { icon: '!', title: 'Error' },
    danger: { icon: '!', title: 'Confirm Action' },
  };

  const STYLE_ID = 'app-modal-dialog-styles';
  let activeResolve = null;

  function inferDialogVariant(message, kind = 'alert') {
    const text = String(message || '').toLowerCase();
    if (/delete|permanently|reject|deactivate|cancel registration|cancel this consultation/.test(text)) return 'danger';
    if (/failed|error|invalid|denied|cannot|unable/.test(text)) return 'error';
    if (/success|created|updated|approved|copied|submitted|generated/.test(text)) return 'success';
    if (/allow|warning|expired|future|password must|please select|please enter/.test(text)) return 'warning';
    return kind === 'confirm' ? 'warning' : 'info';
  }

  function getDialogDefaults(kind, message, options = {}) {
    const variant = options.variant || inferDialogVariant(message, kind);
    const config = VARIANT_CONFIG[variant] || VARIANT_CONFIG.info;
    const isPrompt = kind === 'prompt';
    const isConfirm = kind === 'confirm';

    return {
      kind,
      variant,
      icon: options.icon || config.icon,
      title: options.title || (isPrompt ? 'Input Required' : config.title),
      message: String(message || ''),
      confirmText: options.confirmText || (isPrompt ? 'Submit' : isConfirm ? 'Confirm' : 'OK'),
      cancelText: options.cancelText || 'Cancel',
      defaultValue: options.defaultValue == null ? '' : String(options.defaultValue),
      inputType: options.inputType || 'text',
    };
  }

  function ensureStyles(documentRef) {
    if (documentRef.getElementById(STYLE_ID)) return;

    const style = documentRef.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .app-modal-overlay {
        position: fixed;
        inset: 0;
        z-index: 10000;
        display: none;
        align-items: center;
        justify-content: center;
        padding: 1.25rem;
        background: rgba(15, 23, 42, 0.56);
        backdrop-filter: blur(3px);
      }
      .app-modal-overlay.active { display: flex; }
      .app-modal-card {
        width: min(92vw, 440px);
        max-height: min(88vh, 640px);
        overflow-y: auto;
        background: #ffffff;
        border: 1px solid rgba(0, 102, 204, 0.14);
        border-radius: 18px;
        box-shadow: 0 24px 70px rgba(15, 23, 42, 0.28);
        padding: 1.35rem;
        color: #1a202c;
        animation: appModalIn 0.18s ease-out;
      }
      @keyframes appModalIn {
        from { opacity: 0; transform: translateY(14px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
      .app-modal-head { display: flex; gap: 0.85rem; align-items: flex-start; }
      .app-modal-icon {
        width: 38px;
        height: 38px;
        flex: 0 0 38px;
        border-radius: 999px;
        display: grid;
        place-items: center;
        font-weight: 800;
        line-height: 1;
      }
      .app-modal-icon.info { background: #e6f0ff; color: #0066cc; }
      .app-modal-icon.success { background: #e8f8f5; color: #138a4d; font-size: 0.72rem; }
      .app-modal-icon.warning { background: #fef5e7; color: #b36b00; }
      .app-modal-icon.error,
      .app-modal-icon.danger { background: #fadbd8; color: #c0392b; }
      .app-modal-title { margin: 0; font-size: 1.08rem; font-weight: 750; color: #1a202c; }
      .app-modal-message {
        margin: 0.35rem 0 0;
        color: #4a5568;
        font-size: 0.95rem;
        line-height: 1.5;
        white-space: pre-wrap;
        word-break: break-word;
      }
      .app-modal-input {
        width: 100%;
        margin-top: 1rem;
        padding: 0.85rem 0.95rem;
        border: 2px solid #e2e8f0;
        border-radius: 10px;
        font: inherit;
        color: #1a202c;
      }
      .app-modal-input:focus { outline: none; border-color: #0066cc; box-shadow: 0 0 0 3px #e6f0ff; }
      .app-modal-actions { display: flex; gap: 0.65rem; margin-top: 1.2rem; justify-content: flex-end; }
      .app-modal-btn {
        border: 0;
        border-radius: 10px;
        padding: 0.78rem 1rem;
        cursor: pointer;
        font: inherit;
        font-weight: 700;
        min-width: 96px;
      }
      .app-modal-btn.secondary { background: #edf2f7; color: #1a202c; }
      .app-modal-btn.primary { background: #0066cc; color: #ffffff; }
      .app-modal-btn.primary.success { background: #138a4d; }
      .app-modal-btn.primary.warning { background: #b36b00; }
      .app-modal-btn.primary.error,
      .app-modal-btn.primary.danger { background: #c0392b; }
      .app-modal-close {
        margin-left: auto;
        border: 0;
        background: transparent;
        color: #718096;
        cursor: pointer;
        font-size: 1.35rem;
        line-height: 1;
      }
      @media (max-width: 520px) {
        .app-modal-card { width: 100%; padding: 1.1rem; }
        .app-modal-actions { flex-direction: column-reverse; }
        .app-modal-btn { width: 100%; }
      }
    `;
    documentRef.head.appendChild(style);
  }

  function ensureModal(documentRef) {
    ensureStyles(documentRef);
    let overlay = documentRef.getElementById('appModalDialog');
    if (overlay) return overlay;

    overlay = documentRef.createElement('div');
    overlay.id = 'appModalDialog';
    overlay.className = 'app-modal-overlay';
    overlay.innerHTML = `
      <div class="app-modal-card" role="dialog" aria-modal="true" aria-labelledby="appModalTitle" aria-describedby="appModalMessage">
        <div class="app-modal-head">
          <div id="appModalIcon" class="app-modal-icon info" aria-hidden="true">i</div>
          <div style="min-width:0; flex:1;">
            <h2 id="appModalTitle" class="app-modal-title">Notice</h2>
            <p id="appModalMessage" class="app-modal-message"></p>
          </div>
          <button id="appModalClose" class="app-modal-close" type="button" aria-label="Close">&times;</button>
        </div>
        <input id="appModalInput" class="app-modal-input" />
        <div class="app-modal-actions">
          <button id="appModalCancel" class="app-modal-btn secondary" type="button">Cancel</button>
          <button id="appModalConfirm" class="app-modal-btn primary" type="button">OK</button>
        </div>
      </div>
    `;
    documentRef.body.appendChild(overlay);
    return overlay;
  }

  function restoreFocus(previousFocus) {
    if (previousFocus && typeof previousFocus.focus === 'function' && previousFocus.isConnected) {
      previousFocus.focus();
    }
  }

  function openDialog(kind, message, options = {}) {
    if (!root.document) return Promise.resolve(kind === 'confirm' ? false : kind === 'prompt' ? null : undefined);

    const documentRef = root.document;
    const defaults = getDialogDefaults(kind, message, options);
    const overlay = ensureModal(documentRef);
    const previousFocus = documentRef.activeElement;
    const icon = overlay.querySelector('#appModalIcon');
    const title = overlay.querySelector('#appModalTitle');
    const body = overlay.querySelector('#appModalMessage');
    const input = overlay.querySelector('#appModalInput');
    const cancel = overlay.querySelector('#appModalCancel');
    const confirm = overlay.querySelector('#appModalConfirm');
    const close = overlay.querySelector('#appModalClose');

    if (activeResolve) activeResolve(kind === 'confirm' ? false : kind === 'prompt' ? null : undefined);

    icon.className = `app-modal-icon ${defaults.variant}`;
    icon.textContent = defaults.icon;
    title.textContent = defaults.title;
    body.textContent = defaults.message;
    input.type = defaults.inputType;
    input.value = defaults.defaultValue;
    input.style.display = kind === 'prompt' ? '' : 'none';
    cancel.style.display = kind === 'alert' ? 'none' : '';
    cancel.textContent = defaults.cancelText;
    confirm.textContent = defaults.confirmText;
    confirm.className = `app-modal-btn primary ${defaults.variant}`;
    overlay.classList.add('active');

    return new Promise((resolve) => {
      let settled = false;
      activeResolve = resolve;

      const cleanup = (value) => {
        if (settled) return;
        settled = true;
        overlay.classList.remove('active');
        activeResolve = null;
        overlay.removeEventListener('click', onOverlayClick);
        documentRef.removeEventListener('keydown', onKeyDown);
        cancel.removeEventListener('click', onCancel);
        confirm.removeEventListener('click', onConfirm);
        close.removeEventListener('click', onCancel);
        restoreFocus(previousFocus);
        resolve(value);
      };

      const onCancel = () => cleanup(kind === 'confirm' ? false : kind === 'prompt' ? null : undefined);
      const onConfirm = () => cleanup(kind === 'confirm' ? true : kind === 'prompt' ? input.value : undefined);
      const onOverlayClick = (event) => {
        if (event.target === overlay) onCancel();
      };
      const onKeyDown = (event) => {
        if (event.key === 'Escape') onCancel();
        if (event.key === 'Enter' && kind === 'prompt' && documentRef.activeElement === input) onConfirm();
      };

      overlay.addEventListener('click', onOverlayClick);
      documentRef.addEventListener('keydown', onKeyDown);
      cancel.addEventListener('click', onCancel);
      confirm.addEventListener('click', onConfirm);
      close.addEventListener('click', onCancel);

      setTimeout(() => {
        if (kind === 'prompt') {
          input.focus();
          input.select();
        } else {
          confirm.focus();
        }
      }, 0);
    });
  }

  function showAppAlert(message, options = {}) {
    return openDialog('alert', message, options);
  }

  function showAppConfirm(message, options = {}) {
    return openDialog('confirm', message, options);
  }

  function showAppPrompt(message, defaultValue = '', options = {}) {
    return openDialog('prompt', message, { ...options, defaultValue });
  }

  if (root && root.document) {
    root.showAppAlert = showAppAlert;
    root.showAppConfirm = showAppConfirm;
    root.showAppPrompt = showAppPrompt;
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { getDialogDefaults, inferDialogVariant };
  }
})(typeof window !== 'undefined' ? window : globalThis);
