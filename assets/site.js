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
    portfolioLightbox();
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
    doc.querySelectorAll('.project-image-zoom img, .project-image img, .case-study-image img, .phero-shot img, .home-render-card img, .service-overview-photo img, .service-feature-image img, .studio-service-visual img').forEach(function (img) {
      function showFallback() {
        var frame = img.closest('.portfolio-preview-image, .project-image-zoom, .project-image, .case-study-image, .phero-shot, .home-render-card, .editorial-photo, .studio-board-image, .service-overview-photo, .service-feature-image, .service-reference-image');
        if (!frame || frame.querySelector('.image-fallback')) return;
        frame.classList.add('image-failed');
        var fallback = doc.createElement('span');
        fallback.className = 'image-fallback';
        fallback.setAttribute('role', 'status');
        fallback.textContent = 'The preview did not load. Open the image source to inspect the original file.';
        frame.appendChild(fallback);
      }
      img.addEventListener('error', showFallback, { once: true });
      if (img.complete && img.naturalWidth === 0) showFallback();
    });
  }

  /* ---------- Accessible full-resolution portfolio preview ---------- */
  function portfolioLightbox() {
    var dialog = doc.createElement('dialog');
    dialog.className = 'portfolio-lightbox';
    dialog.setAttribute('aria-label', 'Full-resolution project image preview');
    var close = doc.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close image preview');
    close.textContent = '×';
    var image = doc.createElement('img');
    var caption = doc.createElement('p');
    dialog.appendChild(close);
    dialog.appendChild(image);
    dialog.appendChild(caption);
    doc.body.appendChild(dialog);
    close.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) dialog.close();
    });
    doc.addEventListener('click', function (event) {
      var link = event.target.closest('a[data-lightbox]');
      if (!link || typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      var thumb = link.querySelector('img');
      var figure = link.closest('figure');
      var label = figure && figure.querySelector('figcaption');
      image.src = link.href;
      image.alt = thumb ? thumb.alt : 'Full-resolution engineering project image';
      caption.textContent = label ? label.textContent.replace(/\s+/g, ' ').trim() : image.alt;
      dialog.showModal();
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
    var productPre = params.get('product');
    if (pre) {
      var sel = f.elements.service;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === pre) sel.selectedIndex = i;
    }
    if (productPre) {
      var productSelect = f.elements.product;
      for (var p = 0; p < productSelect.options.length; p++) {
        if (productSelect.options[p].dataset.slug === productPre) productSelect.selectedIndex = p;
      }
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
      // Do not report a successful submission when spam checks prevented a request.
      if (el._honey.value) return;
      if (Date.now() - started < 2500) {
        show('Please review your details and wait a moment before sending.', 'err');
        return;
      }
      var contact = el.contact.value.trim();
      var data = {
        _subject: 'New enquiry: ' + el.name.value.trim() + (el.service.value ? ' - ' + el.service.value : ''),
        _template: 'table', _captcha: 'false',
        name: el.name.value.trim(), contact: contact, city: el.city.value.trim(),
        service: el.service.value, product: el.product.value, budget: el.budget.value.trim(), message: el.details.value.trim(), _honey: ''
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
      d.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12.5 3 3 6-6.5"/></svg><h3>Thank you. Your enquiry has been submitted.</h3><p>We will review the information and reply using the contact details you provided. Any scope, deliverables, estimate and schedule will be discussed before work begins.</p>';
      f.appendChild(d);
      d.setAttribute('tabindex', '-1'); d.focus();
    }
  }
})();
