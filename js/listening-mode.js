/* ============================================================
   Modo escucha activo — Máquina de estados
   WCAG 2.1.1 · 2.4.3 · 2.2.1 · Narración guiada
   ============================================================ */

var ListeningMode = (function () {
  'use strict';

  var STATE = {
    INACTIVE: 'inactive',
    ACTIVE: 'active',
    PAUSED: 'paused',
    COMPLETED: 'completed'
  };

  var state = STATE.INACTIVE;
  var currentSectionIndex = 0;
  var abortController = false;
  var panel = null;
  var statusEl = null;
  var activatorBtn = null;
  var liveRegion = null;
  var pauseBtn = null;
  var resumeBtn = null;
  var nextBtn = null;
  var exitBtn = null;
  var prefersReducedMotion = false;
  var resumePromise = null;
  var resumeResolve = null;

  function announce(message) {
    if (liveRegion) {
      liveRegion.textContent = '';
      requestAnimationFrame(function () {
        liveRegion.textContent = message;
      });
    }
  }

  function updateStatus(label) {
    if (statusEl) {
      statusEl.textContent = 'Sección: ' + label;
    }
    announce('Sección: ' + label);
  }

  function showPanel() {
    if (panel) {
      panel.hidden = false;
    }
    document.body.classList.add('listening-mode-active');
  }

  function hidePanel() {
    if (panel) {
      panel.hidden = true;
    }
    document.body.classList.remove('listening-mode-active');
    document.querySelectorAll('.listening-section--current').forEach(function (el) {
      el.classList.remove('listening-section--current');
    });
  }

  function highlightSection(selector) {
    document.querySelectorAll('.listening-section--current').forEach(function (el) {
      el.classList.remove('listening-section--current');
    });
    var section = document.querySelector(selector);
    if (section) {
      section.classList.add('listening-section--current');
      section.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  }

  function highlightSectionPublic(selector) {
    highlightSection(selector);
    document.body.classList.add('listening-mode-active');
  }

  function updateStatusPublic(label) {
    updateStatus(label);
  }

  function interruptForManualRead() {
    abortController = true;
    SpeechEngine.cancel();
    state = STATE.INACTIVE;
    hidePanel();
    updatePauseUI(false);

    if (resumeResolve) {
      resumeResolve();
      resumeResolve = null;
      resumePromise = null;
    }
  }

  function updatePauseUI(paused) {
    if (pauseBtn) pauseBtn.hidden = paused;
    if (resumeBtn) resumeBtn.hidden = !paused;
  }

  function waitIfPaused() {
    if (state !== STATE.PAUSED) {
      return Promise.resolve();
    }
    if (!resumePromise) {
      resumePromise = new Promise(function (resolve) {
        resumeResolve = resolve;
      });
    }
    return resumePromise;
  }

  function playBlocks(blocks) {
    var chain = Promise.resolve();

    blocks.forEach(function (block) {
      chain = chain.then(function () {
        if (abortController || state === STATE.INACTIVE) {
          return Promise.reject(new Error('aborted'));
        }
        return waitIfPaused();
      }).then(function () {
        if (abortController || state === STATE.INACTIVE) {
          return Promise.reject(new Error('aborted'));
        }

        if (block.type === 'pause') {
          return SpeechEngine.pause(block.ms || 800);
        }

        if (block.type === 'content') {
          return SpeechEngine.speak(block.text);
        }

        return Promise.resolve();
      });
    });

    return chain;
  }

  function playTransition(text) {
    if (!text || abortController) return Promise.resolve();
    return waitIfPaused()
      .then(function () {
        if (abortController) return;
        return SpeechEngine.speak(text);
      })
      .then(function () {
        if (abortController) return;
        return SpeechEngine.pause(1000);
      });
  }

  function narrateSection(index) {
    if (abortController || index >= NarrationScript.sections.length) {
      return finish();
    }

    var section = NarrationScript.sections[index];
    currentSectionIndex = index;

    highlightSection(section.selector);
    updateStatus(section.label);

    var chain = Promise.resolve();

    if (section.transition) {
      chain = chain.then(function () {
        return playTransition(section.transition);
      });
    }

    return chain
      .then(function () {
        if (abortController) return waitIfPaused();
      })
      .then(function () {
        if (abortController) return;
        return playBlocks(section.blocks);
      })
      .then(function () {
        if (abortController) return;
        return SpeechEngine.pause(1200);
      })
      .then(function () {
        if (abortController) return;
        return narrateSection(index + 1);
      })
      .catch(function (err) {
        if (err && err.message !== 'aborted') {
          /* continuar ante errores de síntesis de voz */
        }
      });
  }

  function finish() {
    if (abortController) return;

    state = STATE.COMPLETED;

    SpeechEngine.speak(NarrationScript.closingMessage).then(function () {
      stop(false);
      announce('Modo escucha activo finalizado.');
    });
  }

  function start(source) {
    if (state === STATE.ACTIVE) return;

    abortController = false;
    state = STATE.ACTIVE;
    currentSectionIndex = 0;

    showPanel();
    updatePauseUI(false);

    var welcome =
      source === 'auto' || source === 'manual-banner'
        ? NarrationScript.welcomeAuto
        : NarrationScript.welcomeManual;

    if (source === 'activator') {
      welcome = NarrationScript.welcomeAuto;
    }

    announce('Modo escucha activo iniciado.');

    SpeechEngine.cancel();

    SpeechEngine.speak(welcome)
      .then(function () {
        return SpeechEngine.pause(1000);
      })
      .then(function () {
        if (!abortController) {
          return narrateSection(0);
        }
      });
  }

  function pauseMode() {
    if (state !== STATE.ACTIVE) return;
    state = STATE.PAUSED;
    SpeechEngine.pauseSpeech();
    updatePauseUI(true);
    announce('Narración en pausa.');
  }

  function resumeMode() {
    if (state !== STATE.PAUSED) return;
    state = STATE.ACTIVE;
    SpeechEngine.resumeSpeech();
    updatePauseUI(false);
    if (resumeResolve) {
      resumeResolve();
      resumeResolve = null;
      resumePromise = null;
    }
    announce('Narración reanudada.');
  }

  function nextSection() {
    if (state === STATE.INACTIVE) return;

    SpeechEngine.cancel();
    abortController = false;
    state = STATE.ACTIVE;
    updatePauseUI(false);

    var nextIndex = currentSectionIndex + 1;
    if (nextIndex >= NarrationScript.sections.length) {
      finish();
      return;
    }

    narrateSection(nextIndex);
  }

  function stop(returnFocus) {
    abortController = true;
    SpeechEngine.cancel();
    state = STATE.INACTIVE;
    hidePanel();
    updatePauseUI(false);

    if (resumeResolve) {
      resumeResolve();
      resumeResolve = null;
      resumePromise = null;
    }

    if (returnFocus !== false && activatorBtn) {
      activatorBtn.focus();
    }

    announce('Has salido del modo escucha activo.');
  }

  function onKeyDown(e) {
    if (state === STATE.INACTIVE) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      stop(true);
      return;
    }

    if (e.key === ' ' || e.key === 'Spacebar') {
      var target = e.target;
      if (target && (target.tagName === 'BUTTON' || target.tagName === 'A')) {
        return;
      }
      e.preventDefault();
      if (state === STATE.PAUSED) {
        resumeMode();
      } else if (state === STATE.ACTIVE) {
        pauseMode();
      }
      return;
    }

    if (e.key === 'ArrowRight') {
      e.preventDefault();
      nextSection();
    }
  }

  function init() {
    if (!SpeechEngine.init()) return false;

    prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    panel = document.getElementById('panel-modo-escucha');
    statusEl = document.getElementById('panel-estado');
    activatorBtn = document.getElementById('activar-modo-escucha');
    liveRegion = document.getElementById('anuncios-live');
    pauseBtn = document.getElementById('modo-pausar');
    resumeBtn = document.getElementById('modo-reanudar');
    nextBtn = document.getElementById('modo-siguiente');
    exitBtn = document.getElementById('modo-salir');

    if (activatorBtn) {
      activatorBtn.addEventListener('click', function () {
        start('activator');
      });
    }

    if (pauseBtn) {
      pauseBtn.addEventListener('click', pauseMode);
    }

    if (resumeBtn) {
      resumeBtn.addEventListener('click', resumeMode);
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', nextSection);
    }

    if (exitBtn) {
      exitBtn.addEventListener('click', function () {
        stop(true);
      });
    }

    document.addEventListener('keydown', onKeyDown);

    return true;
  }

  function isActive() {
    return state === STATE.ACTIVE || state === STATE.PAUSED;
  }

  function pauseForMenu() {
    if (state === STATE.ACTIVE) {
      pauseMode();
    }
  }

  return {
    init: init,
    start: start,
    stop: stop,
    isActive: isActive,
    pauseForMenu: pauseForMenu,
    interruptForManualRead: interruptForManualRead,
    highlightSectionPublic: highlightSectionPublic,
    updateStatusPublic: updateStatusPublic
  };
})();
