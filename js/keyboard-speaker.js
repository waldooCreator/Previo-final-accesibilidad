/* ============================================================
   Navegación por teclado con voz
   Anuncia foco al tabular · Lee sección completa al pulsar Enter
   ============================================================ */

var KeyboardSpeaker = (function () {
  'use strict';

  var enabled = false;
  var keyboardNav = false;
  var lastSpokenFocus = null;
  var focusTimer = null;
  var isReadingSection = false;

  var FOCUSABLE_SELECTOR =
    'a[href], button:not([disabled]), input:not([disabled]), ' +
    'select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function init() {
    if (!SpeechEngine.isSupported()) return false;
    enabled = true;

    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('focusin', onFocusIn, true);

    return true;
  }

  function onKeyDown(e) {
    if (e.key === 'Tab') {
      keyboardNav = true;
    }

    if (e.key !== 'Enter') return;

    var target = e.target;
    if (!target || target.tagName !== 'A') return;

    var hash = target.getAttribute('href');
    if (!hash || hash.charAt(0) !== '#') return;

    var section = NarrationScript.getSectionByHash(hash);
    if (!section) return;

    setTimeout(function () {
      readSection(section.id);
    }, 150);
  }

  function onPointerDown() {
    keyboardNav = false;
  }

  function getAccessibleName(el) {
    if (!el) return '';

    var ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel.trim();

    var labelledBy = el.getAttribute('aria-labelledby');
    if (labelledBy) {
      var labelEl = document.getElementById(labelledBy);
      if (labelEl) return labelEl.textContent.trim();
    }

    if (el.tagName === 'A') {
      var linkText = el.textContent.replace(/\s+/g, ' ').trim();
      var href = el.getAttribute('href') || '';

      if (href.charAt(0) === '#' && href.length > 1) {
        var section = NarrationScript.getSectionByHash(href);
        if (section) {
          return linkText + '. Enlace a la sección ' + section.label + '. Pulse enter para escucharla completa.';
        }
      }

      if (href.indexOf('mailto:') === 0) {
        return linkText + '. Enlace de correo electrónico.';
      }

      return linkText + '. Enlace.';
    }

    if (el.tagName === 'BUTTON') {
      return el.textContent.replace(/\s+/g, ' ').trim() || 'Botón';
    }

    var text = el.textContent.replace(/\s+/g, ' ').trim();
    return text;
  }

  function speakFocusLabel(el) {
    if (!enabled) return;
    if (el === lastSpokenFocus) return;

    var name = getAccessibleName(el);
    if (!name) return;

    lastSpokenFocus = el;
    SpeechEngine.cancel();
    SpeechEngine.speak(name, { rate: 0.85 });
  }

  function onFocusIn(e) {
    if (!enabled || !keyboardNav) return;

    var el = e.target;
    if (!el || !el.matches) return;
    if (!el.matches(FOCUSABLE_SELECTOR)) return;
    if (el.closest('.visually-hidden') && !el.classList.contains('sr-only-focusable')) return;

    if (isReadingSection) {
      isReadingSection = false;
      SpeechEngine.cancel();
    }

    if (typeof ListeningMode !== 'undefined' && ListeningMode.isActive()) {
      ListeningMode.interruptForManualRead();
    }

    if (focusTimer) clearTimeout(focusTimer);

    focusTimer = setTimeout(function () {
      if (document.activeElement === el) {
        speakFocusLabel(el);
      }
    }, 80);
  }

  function playBlocks(blocks) {
    var chain = Promise.resolve();

    blocks.forEach(function (block) {
      chain = chain.then(function () {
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

  function readSection(sectionId) {
    var section = NarrationScript.getSectionById(sectionId);
    if (!section) return;

    if (typeof ListeningMode !== 'undefined' && ListeningMode.isActive()) {
      ListeningMode.interruptForManualRead();
    }

    isReadingSection = true;
    SpeechEngine.cancel();

    if (typeof ListeningMode !== 'undefined') {
      ListeningMode.highlightSectionPublic(section.selector);
      ListeningMode.updateStatusPublic(section.label);
    } else {
      var target = document.querySelector(section.selector);
      if (target) {
        target.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    }

    var intro = 'Sección: ' + section.label + '.';
    var chain = SpeechEngine.speak(intro);

    if (section.transition) {
      chain = chain.then(function () {
        return SpeechEngine.pause(600);
      }).then(function () {
        return SpeechEngine.speak(section.transition);
      });
    }

    chain
      .then(function () {
        return SpeechEngine.pause(800);
      })
      .then(function () {
        return playBlocks(section.blocks);
      })
      .then(function () {
        isReadingSection = false;
      })
      .catch(function () {
        isReadingSection = false;
      });
  }

  return {
    init: init,
    readSection: readSection
  };
})();
