
(() => {
  if (window.__CW_STAGE5_PREVIEW__ || !('serviceWorker' in navigator)) return;
  const notice = document.getElementById('appUpdateNotice');
  const applyButton = document.getElementById('appUpdateApply');
  const laterButton = document.getElementById('appUpdateLater');
  let waitingWorker = null;
  let reloadAfterControllerChange = false;
  let dismissed = false;

  const showUpdate = worker => {
    waitingWorker = worker;
    if (notice && !dismissed) notice.hidden = false;
  };

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloadAfterControllerChange) location.reload();
  });

  if (applyButton) applyButton.addEventListener('click', () => {
    if (!waitingWorker) return;
    applyButton.disabled = true;
    applyButton.textContent = '적용 중…';
    reloadAfterControllerChange = true;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
  });
  if (laterButton) laterButton.addEventListener('click', () => {
    dismissed = true;
    if (notice) notice.hidden = true;
  });

  window.addEventListener('load', async () => {
    // Service workers require HTTPS (localhost is allowed for development).
    if (location.protocol !== 'https:' && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') return;
    try {
      const registration = await navigator.serviceWorker.register('./sw.js', {
        scope: './',
        updateViaCache: 'none'
      });
      if (registration.waiting && navigator.serviceWorker.controller) showUpdate(registration.waiting);
      registration.addEventListener('updatefound', () => {
        const installing = registration.installing;
        if (!installing) return;
        installing.addEventListener('statechange', () => {
          if (installing.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdate(registration.waiting || installing);
          }
        });
      });
      // Check on return to the app so published game updates become available promptly.
      const checkForUpdates = () => {
        if (document.visibilityState === 'visible') registration.update().catch(() => {});
      };
      window.addEventListener('focus', checkForUpdates);
      document.addEventListener('visibilitychange', checkForUpdates);
    } catch (error) {
      console.warn('PWA 서비스 워커 등록 실패:', error);
    }
  });
})();
