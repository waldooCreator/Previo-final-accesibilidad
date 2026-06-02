/* ============================================================
   Banner de activación automática — WCAG 2.2.1 Timing Adjustable
   Countdown 15 s · Cancelar · Activar ahora
   ============================================================ */

var AutoStartBanner = (function () {
  'use strict';

  var COUNTDOWN_SECONDS = 15;
  var STORAGE_KEY = 'listening-auto-cancelled';

  var banner = null;
  var countdownEl = null;
  var cancelBtn = null;
  var activateBtn = null;
  var liveRegion = null;
  var countdownTimer = null;
  var remaining = COUNTDOWN_SECONDS;
  var onActivateCallback = null;
  var isCancelled = false;
  var isActive = false;

  function announce(message) {
    if (liveRegion) {
      liveRegion.textContent = '';
      requestAnimationFrame(function () {
        liveRegion.textContent = message;
      });
    }
  }

  function hideBanner() {
    if (!banner) return;
    banner.hidden = true;
    banner.setAttribute('aria-hidden', 'true');
    isActive = false;
  }

  function clearCountdown() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  function activateMode(source) {
    if (isCancelled) return;
    clearCountdown();
    hideBanner();
    if (onActivateCallback) {
      onActivateCallback(source === 'auto' ? 'auto' : 'manual-banner');
    }
  }

  function cancelAutoStart() {
    isCancelled = true;
    clearCountdown();
    hideBanner();
    try {
      sessionStorage.setItem(STORAGE_KEY, '1');
    } catch (e) { /* ignore */ }
    announce('Activación automática del modo escucha cancelada. ' +
      'Puedes activarlo manualmente con tabulador y enter.');
  }

  function updateCountdownDisplay() {
    if (countdownEl) {
      countdownEl.textContent = String(remaining);
    }
  }

  function startCountdown() {
    remaining = COUNTDOWN_SECONDS;
    updateCountdownDisplay();

    countdownTimer = setInterval(function () {
      remaining -= 1;
      updateCountdownDisplay();

      if (remaining <= 0) {
        clearCountdown();
        activateMode('auto');
      }
    }, 1000);
  }

  function showBanner() {
    if (!banner || isCancelled) return;

    banner.hidden = false;
    banner.removeAttribute('aria-hidden');
    isActive = true;

    announce(
      'En ' + COUNTDOWN_SECONDS + ' segundos se activará el modo escucha activo ' +
      'para personas con problemas de visión. Pulsa Escape para cancelar, ' +
      'o tabulador una vez y Enter para activar el modo manualmente.'
    );

    startCountdown();
  }

  function onKeyDown(e) {
    if (!isActive) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      cancelAutoStart();
    }
  }

  function init(options) {
    if (!SpeechEngine.isSupported()) return false;

    onActivateCallback = options && options.onActivate;

    try {
      if (sessionStorage.getItem(STORAGE_KEY) === '1') {
        isCancelled = true;
      }
    } catch (e) { /* ignore */ }

    banner = document.getElementById('banner-modo-auto');
    countdownEl = document.getElementById('banner-countdown');
    cancelBtn = document.getElementById('banner-cancelar');
    activateBtn = document.getElementById('banner-activar-ahora');
    liveRegion = document.getElementById('anuncios-live');

    if (!banner) return false;

    if (cancelBtn) {
      cancelBtn.addEventListener('click', cancelAutoStart);
    }

    if (activateBtn) {
      activateBtn.addEventListener('click', function () {
        activateMode('manual-banner');
      });
    }

    document.addEventListener('keydown', onKeyDown);

    if (!isCancelled) {
      showBanner();
    }

    return true;
  }

  function wasCancelled() {
    return isCancelled;
  }

  return {
    init: init,
    wasCancelled: wasCancelled
  };
})();
