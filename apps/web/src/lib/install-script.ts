/**
 * Inline script for the root layout (server component). Captures Chromium's `beforeinstallprompt`
 * and `appinstalled` before React hydrates; `lib/install.ts` reads the captured event.
 */
export const INSTALL_CAPTURE_SCRIPT = `(function(){
  window.__rwInstallPrompt = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    window.__rwInstallPrompt = e;
    window.dispatchEvent(new Event('rw-install-available'));
  });
  window.addEventListener('appinstalled', function () {
    window.__rwInstallPrompt = null;
    window.__rwInstalled = true;
    window.dispatchEvent(new Event('rw-installed'));
  });
})();`

