/* ============================================================
   ESTOICISMO — Interactividad Accesible
   Menú móvil con focus trap + Motor de Parallax
   WCAG 2.1.1 / 2.1.2 / 2.4.3 / 2.3.3
   ============================================================ */

(function () {
  'use strict';

  /* ═══════════════════════════════════════════════════════
     MODO ESCUCHA ACTIVO — Init
     ═══════════════════════════════════════════════════════ */

  document.addEventListener('DOMContentLoaded', function () {
    if (typeof ListeningMode !== 'undefined' && typeof SpeechEngine !== 'undefined') {
      if (ListeningMode.init()) {
        if (typeof AutoStartBanner !== 'undefined') {
          AutoStartBanner.init({
            onActivate: function (source) {
              ListeningMode.start(source);
            }
          });
        }
      }
    }

    if (typeof KeyboardSpeaker !== 'undefined') {
      KeyboardSpeaker.init();
    }
  });

  /* ═══════════════════════════════════════════════════════
     MENÚ MÓVIL — Focus Trap accesible
     ═══════════════════════════════════════════════════════ */

  var toggle = document.querySelector('.nav-toggle');
  var navList = document.getElementById('nav-list');

  if (toggle && navList) {
    var navLinks = navList.querySelectorAll('.nav-link');
    var isOpen = false;

    function openMenu() {
      isOpen = true;
      navList.classList.add('nav-list--open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Cerrar menú de navegación');
      toggle.classList.add('nav-toggle--open');

      if (typeof ListeningMode !== 'undefined' && ListeningMode.isActive()) {
        ListeningMode.pauseForMenu();
      }

      if (navLinks.length > 0) {
        navLinks[0].focus();
      }
    }

    function closeMenu() {
      isOpen = false;
      navList.classList.remove('nav-list--open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Abrir menú de navegación');
      toggle.classList.remove('nav-toggle--open');
      toggle.focus();
    }

    function handleTabKey(e) {
      var focusable = navList.querySelectorAll(
        'a[href]:not([tabindex="-1"]), button:not([tabindex="-1"])'
      );
      if (focusable.length === 0) return;

      var first = focusable[0];
      var last = focusable[focusable.length - 1];

      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    function onKeyDown(e) {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key === 'Tab') {
        handleTabKey(e);
      }
    }

    toggle.addEventListener('click', function () {
      if (isOpen) closeMenu();
      else openMenu();
    });

    toggle.addEventListener('keydown', function (e) {
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault();
        if (isOpen) closeMenu();
        else openMenu();
      }
    });

    document.addEventListener('keydown', onKeyDown);

    navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        if (isOpen) setTimeout(closeMenu, 100);
      });
    });
  }

  /* ═══════════════════════════════════════════════════════
     MOTOR DE PARALLAX — requestAnimationFrame
     ═══════════════════════════════════════════════════════ */

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* Parallax global (imagen3) — fixed al viewport */
  var pageImg = document.querySelector('.page-parallax-img');
  var pageSpeed = 0.40;

  /* Parallax de sección (imagen1 en Enseñanzas) */
  var sectionImg = document.querySelector('.section-parallax-img');
  var sectionSpeed = 0.50;

  if (!pageImg && !sectionImg) return;

  var ticking = false;

  function updateParallax() {
    ticking = false;
    var scrollY = window.pageYOffset;

    /* Global: se mueve a fracción del scroll total */
    if (pageImg) {
      pageImg.style.transform = 'translate3d(0, ' + (scrollY * pageSpeed * -1) + 'px, 0)';
    }

    /* Sección: se mueve respecto al centro del viewport */
    if (sectionImg) {
      var section = sectionImg.closest('.section-has-parallax');
      if (section) {
        var rect = section.getBoundingClientRect();
        var sectionCenter = rect.top + rect.height / 2;
        var viewportCenter = window.innerHeight / 2;
        var translateY = (sectionCenter - viewportCenter) * sectionSpeed * -1;
        sectionImg.style.transform = 'translate3d(0, ' + translateY + 'px, 0)';
      }
    }
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateParallax, { passive: true });
  updateParallax();
  window.addEventListener('load', updateParallax);

})();
