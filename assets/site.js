/* Linqore site script: shared navigation, accessible reveals and contact form. */
(function () {
  'use strict';
  var doc = document, root = doc.documentElement;
  root.classList.add('js');

  // Refuse to run inside someone else's frame (clickjacking guard; Pages cannot send X-Frame-Options).
  if (window.top !== window.self) {
    root.style.display = 'none';
    try { window.top.location = window.self.location.href; } catch (e) { /* cross-origin parent */ }
    return;
  }

  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  // A refresh always starts at the top, like a new visit; a fresh visit to a #section link still opens that section.
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('load', function () {
    var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    var reload = nav ? nav.type === 'reload' : false;
    if (reload || !location.hash) window.scrollTo(0, 0);
  });

  function ready(fn) {
    if (doc.readyState !== 'loading') fn(); else doc.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    nav();
    reveal();
    portfolioImages();
    showcaseCarousel();
    form();
    var y = doc.getElementById('yr');
    if (y) y.textContent = String(new Date().getFullYear());
  });

  /* ---------- Top navigation ---------- */
  function nav() {
    var burger = doc.querySelector('.burger');
    var menu = doc.getElementById('nav');
    if (burger && menu) {
      burger.addEventListener('click', function () {
        var open = root.classList.toggle('menu-open');
        burger.setAttribute('aria-expanded', String(open));
      });
      menu.addEventListener('click', function (e) {
        if (e.target.closest('a')) close();
      });
    }
    function close() {
      root.classList.remove('menu-open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
      doc.querySelectorAll('.dd.open').forEach(function (d) {
        d.classList.remove('open');
        d.querySelector('button').setAttribute('aria-expanded', 'false');
      });
    }
    doc.querySelectorAll('.dd > button').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var dd = btn.parentElement, open = !dd.classList.contains('open');
        dd.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    // Keyboard: close a dropdown once focus leaves it.
    doc.querySelectorAll('.dd').forEach(function (dd) {
      dd.addEventListener('focusout', function (e) {
        if (!dd.contains(e.relatedTarget) && dd.classList.contains('open') && window.innerWidth > 860) {
          dd.classList.remove('open');
          dd.querySelector('button').setAttribute('aria-expanded', 'false');
        }
      });
    });
    doc.addEventListener('click', function (e) {
      if (!e.target.closest('.dd')) doc.querySelectorAll('.dd.open').forEach(function (d) {
        d.classList.remove('open');
        d.querySelector('button').setAttribute('aria-expanded', 'false');
      });
    });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 860) close(); });
  }

  /* ---------- Accessible engineering showcase carousel ---------- */
  function showcaseCarousel() {
    var host = doc.querySelector('[data-project-carousel]');
    if (!host) return;
    var slides = Array.prototype.slice.call(host.querySelectorAll('[data-project-slide]'));
    var dots = Array.prototype.slice.call(host.querySelectorAll('[data-project-go]'));
    var previous = host.querySelector('[data-project-prev]');
    var next = host.querySelector('[data-project-next]');
    var counter = host.querySelector('[data-project-count]');
    var status = host.querySelector('[data-project-status]');
    if (slides.length < 2) return;
    var active = 0;
    var timer = null;
    var total = slides.length;

    function render(index) {
      active = (index + total) % total;
      slides.forEach(function (slide, i) {
        var selected = i === active;
        slide.classList.toggle('is-active', selected);
        slide.setAttribute('aria-hidden', String(!selected));
      });
      dots.forEach(function (dot, i) {
        dot.setAttribute('aria-current', String(i === active));
      });
      if (counter) counter.textContent = String(active + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0');
      if (status) status.textContent = 'Showcase item ' + (active + 1) + ' of ' + total + ': ' +
        (slides[active].querySelector('h3') ? slides[active].querySelector('h3').textContent : '');
    }
    function stop() {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    }
    function start() {
      if (reduce || document.hidden || timer !== null) return;
      timer = window.setInterval(function () { render(active + 1); }, 6500);
    }

    if (previous) previous.addEventListener('click', function () { stop(); render(active - 1); start(); });
    if (next) next.addEventListener('click', function () { stop(); render(active + 1); start(); });
    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () { stop(); render(index); start(); });
    });
    host.addEventListener('mouseenter', stop);
    host.addEventListener('mouseleave', start);
    host.addEventListener('focusin', stop);
    host.addEventListener('focusout', function (event) {
      if (!host.contains(event.relatedTarget)) start();
    });
    host.addEventListener('touchstart', stop, { passive: true });
    host.addEventListener('touchend', start, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) stop(); else start();
    });
    render(0);
    start();
  }

  /* ---------- Reveal on scroll (only for elements that start off-screen) ---------- */
  function reveal() {
    if (reduce || !('IntersectionObserver' in window)) return;
    var els = doc.querySelectorAll('[data-rv]');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    var vh = window.innerHeight;
    els.forEach(function (el, i) {
      if (el.getBoundingClientRect().top < vh) return;
      el.classList.add('rv');
      el.style.transitionDelay = (i % 3) * 80 + 'ms';
      io.observe(el);
    });
  }

  /* ---------- Portfolio and editorial image fallback ---------- */
  function portfolioImages() {
    doc.querySelectorAll('.portfolio-preview-image img, .project-image-zoom img, .editorial-photo img, .studio-board-slide img, .service-overview-photo img, .service-reference-image img').forEach(function (img) {
      function showFallback() {
        var frame = img.closest('.portfolio-preview-image, .project-image-zoom, .editorial-photo, .studio-board-image, .service-overview-photo, .service-reference-image');
        if (!frame || frame.querySelector('.image-fallback')) return;
        frame.classList.add('image-failed');
        var fallback = doc.createElement('span');
        fallback.className = 'image-fallback';
        fallback.setAttribute('role', 'status');
        fallback.textContent = 'Image unavailable. Please try again or open the source image.';
        frame.appendChild(fallback);
      }
      img.addEventListener('error', showFallback, { once: true });
      if (img.complete && img.naturalWidth === 0) showFallback();
    });
  }

  /* ---------- Contact form (FormSubmit) ---------- */
  function form() {
    var f = doc.getElementById('quote');
    if (!f) return;
    // On Cloudflare the form posts to our own Worker (Gmail SMTP); GitHub Pages has no server, so it uses FormSubmit.
    var backup = f.getAttribute('data-endpoint');
    var own = !/github\.io$/.test(location.hostname);
    var msg = doc.getElementById('form-msg');
    var btn = f.querySelector('button[type=submit]');
    var params = new URLSearchParams(location.search);
    var pre = params.get('service');
    if (pre) {
      var sel = f.elements.service;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === pre) sel.selectedIndex = i;
    }
    var started = Date.now();

    function show(text, kind) { msg.hidden = false; msg.className = 'msg ' + kind; msg.textContent = text; }

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      msg.hidden = true;
      var el = f.elements, bad = null;
      ['name', 'contact', 'details'].forEach(function (n) {
        var ok = el[n].value.trim().length >= (n === 'details' ? 10 : 2);
        el[n].setAttribute('aria-invalid', String(!ok));
        if (!ok && !bad) bad = el[n];
      });
      if (bad) { show('Please fill in your name, a phone number or email, and a short description.', 'err'); bad.focus(); return; }
      // Bots: filled honeypot or submitted inhumanly fast. Pretend success, send nothing.
      if (el._honey.value || Date.now() - started < 2500) { done(); return; }
      var contact = el.contact.value.trim();
      var data = {
        _subject: 'New enquiry: ' + el.name.value.trim() + (el.service.value ? ' - ' + el.service.value : ''),
        _template: 'table', _captcha: 'false',
        name: el.name.value.trim(), contact: contact, city: el.city.value.trim(),
        service: el.service.value, budget: el.budget.value.trim(), message: el.details.value.trim(), _honey: ''
      };
      if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(contact)) data._replyto = contact;
      btn.disabled = true; btn.textContent = 'Sending...';
      function post(url) {
        return fetch(url, {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data), referrerPolicy: 'strict-origin-when-cross-origin'
        }).then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (o) {
            if (!r.ok || o.success === false || o.success === 'false') throw new Error(o.message || 'failed');
          });
        });
      }
      // If our own mailer is down or not set up yet, fall back to FormSubmit so no message is lost.
      (own ? post('/api/contact').catch(function () { return post(backup); }) : post(backup)).then(done).catch(function () {
        btn.disabled = false; btn.textContent = 'Send request';
        show('The message could not be sent. Please try again, or contact us on WhatsApp.', 'err');
      });
    });

    function done() {
      f.innerHTML = '';
      var d = doc.createElement('div'); d.className = 'done';
      d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6.5"/></svg><h3>Thank you, message received</h3><p>We will reply by WhatsApp, phone or email with a scope, timeline and quotation.</p>';
      f.appendChild(d);
      d.setAttribute('tabindex', '-1'); d.focus();
    }
  }
})();
