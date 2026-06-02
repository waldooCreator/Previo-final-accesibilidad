/* ============================================================
   Motor de síntesis de voz — Web Speech API
   WCAG 2.2 · Cola secuencial · Control de reproducción
   ============================================================ */

var SpeechEngine = (function () {
  'use strict';

  var synth = window.speechSynthesis;
  var queue = [];
  var isProcessing = false;
  var isPaused = false;
  var currentUtterance = null;
  var spanishVoice = null;
  var defaultOptions = {
    lang: 'es-ES',
    rate: 0.72,
    pitch: 1,
    volume: 1
  };

  function isSupported() {
    return typeof synth !== 'undefined' && typeof SpeechSynthesisUtterance !== 'undefined';
  }

  function loadVoices() {
    var voices = synth.getVoices();
    spanishVoice =
      voices.find(function (v) { return v.lang === 'es-ES'; }) ||
      voices.find(function (v) { return v.lang.startsWith('es'); }) ||
      null;
  }

  function init() {
    if (!isSupported()) return false;
    loadVoices();
    if (synth.onvoiceschanged !== undefined) {
      synth.onvoiceschanged = loadVoices;
    }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && isProcessing && !isPaused) {
        pause();
      }
    });
    return true;
  }

  function processQueue() {
    if (isProcessing || isPaused || queue.length === 0) return;

    var item = queue.shift();
    isProcessing = true;

    var utterance = new SpeechSynthesisUtterance(item.text);
    var opts = Object.assign({}, defaultOptions, item.options || {});

    utterance.lang = opts.lang;
    utterance.rate = opts.rate;
    utterance.pitch = opts.pitch;
    utterance.volume = opts.volume;

    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }

    currentUtterance = utterance;

    utterance.onend = function () {
      isProcessing = false;
      currentUtterance = null;
      if (item.resolve) item.resolve();
      processQueue();
    };

    utterance.onerror = function (e) {
      isProcessing = false;
      currentUtterance = null;
      if (e.error !== 'canceled' && item.reject) {
        item.reject(e);
      } else if (item.resolve) {
        item.resolve();
      }
      processQueue();
    };

    synth.speak(utterance);
  }

  function speak(text, options) {
    return new Promise(function (resolve, reject) {
      if (!text || !text.trim()) {
        resolve();
        return;
      }
      queue.push({ text: text.trim(), options: options, resolve: resolve, reject: reject });
      processQueue();
    });
  }

  function pause(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms || 0);
    });
  }

  function pauseSpeech() {
    if (isSupported() && synth.speaking && !synth.paused) {
      synth.pause();
      isPaused = true;
    }
  }

  function resumeSpeech() {
    if (isSupported() && synth.paused) {
      synth.resume();
      isPaused = false;
    }
  }

  function cancel() {
    if (!isSupported()) return;
    queue = [];
    isProcessing = false;
    isPaused = false;
    currentUtterance = null;
    synth.cancel();
  }

  function isSpeaking() {
    return isSupported() && (synth.speaking || isProcessing || queue.length > 0);
  }

  function getPaused() {
    return isPaused;
  }

  function setRate(rate) {
    defaultOptions.rate = rate;
  }

  return {
    init: init,
    isSupported: isSupported,
    speak: speak,
    pause: pause,
    pauseSpeech: pauseSpeech,
    resumeSpeech: resumeSpeech,
    cancel: cancel,
    isSpeaking: isSpeaking,
    getPaused: getPaused,
    setRate: setRate
  };
})();
