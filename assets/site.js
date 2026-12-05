/* Linqore site script: navigation, hero canvas, reveals, filters, contact form. */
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
    heroCanvas();
    form();
    spotlight();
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
        if (!dd.contains(e.relatedTarget) && dd.classList.contains('open') && window.innerWidth > 960) {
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
    window.addEventListener('resize', function () { if (window.innerWidth > 960) close(); });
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

  /* ---------- Hero canvas: devices connected in a live network ---------- */
  function heroCanvas() {
    var cv = doc.getElementById('net');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d'), w = 0, h = 0, dpr = 1, nodes = [], packets = [], raf = 0, visible = true, last = 0;

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = cv.clientWidth; h = cv.clientHeight;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(70, Math.max(26, (w * h) / 22000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w, y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.22, vy: (Math.random() - 0.5) * 0.22,
          r: Math.random() < 0.18 ? 2.6 : 1.5, hub: Math.random() < 0.18
        });
      }
      packets = [];
    }

    // Packet glow drawn once, then stamped each frame (cheaper than a gradient per packet).
    var glow = doc.createElement('canvas'); glow.width = glow.height = 28;
    var gx = glow.getContext('2d'), gg = gx.createRadialGradient(14, 14, 0, 14, 14, 14);
    gg.addColorStop(0, 'rgba(34,211,238,.95)'); gg.addColorStop(1, 'rgba(34,211,238,0)');
    gx.fillStyle = gg; gx.fillRect(0, 0, 28, 28);

    var LINK = 150, ready = false;
    function frame(t) {
      raf = 0;
      var dt = Math.min(48, t - last || 16); last = t;
      ctx.clearRect(0, 0, w, h);
      var i, j, a, b, dx, dy, d;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        if (!reduce) {
          a.x += a.vx * dt * 0.06; a.y += a.vy * dt * 0.06;
          if (a.x < -20) a.x = w + 20; else if (a.x > w + 20) a.x = -20;
          if (a.y < -20) a.y = h + 20; else if (a.y > h + 20) a.y = -20;
        }
      }
      ctx.lineWidth = 1;
      // Bucket links by opacity so each bucket is one path and one stroke call.
      var bk = [[], [], [], [], [], []], n;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j]; dx = a.x - b.x; dy = a.y - b.y; d = dx * dx + dy * dy;
          if (d < LINK * LINK) {
            var o = 1 - Math.sqrt(d) / LINK;
            bk[Math.min(5, (o * 6) | 0)].push(a, b);
            if (!reduce && o > 0.45 && packets.length < 18 && Math.random() < 0.0016 * dt) {
              packets.push({ a: a, b: b, p: 0, s: 0.0006 + Math.random() * 0.0008 });
            }
          }
        }
      }
      for (n = 0; n < 6; n++) {
        if (!bk[n].length) continue;
        ctx.strokeStyle = 'rgba(120,160,240,' + (((n + 0.5) / 6) * 0.28).toFixed(3) + ')';
        ctx.beginPath();
        for (j = 0; j < bk[n].length; j += 2) { ctx.moveTo(bk[n][j].x, bk[n][j].y); ctx.lineTo(bk[n][j + 1].x, bk[n][j + 1].y); }
        ctx.stroke();
      }
      for (i = packets.length - 1; i >= 0; i--) {
        var k = packets[i]; k.p += k.s * dt;
        if (k.p >= 1) { packets.splice(i, 1); continue; }
        var px = k.a.x + (k.b.x - k.a.x) * k.p, py = k.a.y + (k.b.y - k.a.y) * k.p;
        ctx.drawImage(glow, px - 7, py - 7, 14, 14);
      }
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        ctx.fillStyle = a.hub ? 'rgba(143,180,255,.95)' : 'rgba(143,180,255,.55)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.283); ctx.fill();
        if (a.hub) {
          ctx.strokeStyle = 'rgba(143,180,255,.18)';
          ctx.beginPath(); ctx.arc(a.x, a.y, 7, 0, 6.283); ctx.stroke();
        }
      }
      if (ready && !reduce && visible && !doc.hidden) raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf) raf = requestAnimationFrame(frame); }

    size();
    start(); // one still frame now; motion starts once the page has loaded
    function go() { ready = true; start(); }
    function idle() { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 200); }
    if (doc.readyState === 'complete') idle(); else window.addEventListener('load', idle);
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { size(); start(); }, 150); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(cv);
    }
    doc.addEventListener('visibilitychange', function () { if (!doc.hidden) start(); });
  }


  /* ---------- Spotlight hover (pointer devices only) ---------- */
  function spotlight() {
    if (!window.matchMedia || !matchMedia('(hover: hover)').matches) return;
    doc.addEventListener('pointermove', function (e) {
      var el = e.target.closest && e.target.closest('.spot');
      if (!el) return;
      var r = el.getBoundingClientRect();
      el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      el.style.setProperty('--my', (e.clientY - r.top) + 'px');
    }, { passive: true });
  }


  /* ---------- Side dots: one per section, highlights the section in view ---------- */
  function sectionDots() {
    // Main areas only (sections with a heading), plus the footer as a "Bottom" stop.
    var secs = [].slice.call(doc.querySelectorAll('main > section, body > footer')).filter(function (s) {
      return s.offsetHeight > 0 && (s.tagName === 'FOOTER' || s.querySelector('h1, h2'));
    });
    var pinned = -1; // dot chosen by a click stays lit until the visitor scrolls by hand
    if (secs.length < 2) return;
    var nav = doc.createElement('nav');
    nav.className = 'dots';
    nav.setAttribute('aria-label', 'Page sections');
    var btns = secs.map(function (sec, i) {
      var h = sec.querySelector('h1, h2, h3');
      var label = i === 0 ? 'Top' : sec.tagName === 'FOOTER' ? 'Bottom' : (h ? h.textContent : sec.getAttribute('aria-label') || 'Section').replace(/\s+/g, ' ').trim();
      var b = doc.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.setAttribute('data-label', label.length > 34 ? label.slice(0, 32) + '…' : label);
      b.addEventListener('pointerdown', function (e) { b._touch = e.pointerType !== 'mouse'; });
      b.addEventListener('click', function () {
        pinned = i; mark(i);
        sec.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
        // Mouse users see the name on hover only; touch gets it briefly after a tap.
        if (!b._touch) return;
        b._touch = false;
        btns.forEach(function (x) { x.classList.remove('show'); });
        b.classList.add('show');
        clearTimeout(b._t);
        b._t = setTimeout(function () { b.classList.remove('show'); }, 1600);
      });
      nav.appendChild(b);
      return b;
    });
    doc.body.appendChild(nav);
    function mark(i) {
      btns.forEach(function (b, k) {
        b.classList.toggle('on', k === i);
        if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
      });
    }
    // The active dot is the last section whose top has passed 35% of the screen; the first at the very top, the last at the very bottom.
    var ticking = false;
    function update() {
      ticking = false;
      var y = window.scrollY, vh = window.innerHeight, line = y + vh * 0.35, idx = 0;
      secs.forEach(function (sec, i) { if (sec.getBoundingClientRect().top + y <= line) idx = i; });
      if (y < 8) idx = 0;
      if (y + vh >= root.scrollHeight - 2) idx = secs.length - 1;
      mark(pinned >= 0 ? pinned : idx);
      var max = root.scrollHeight - vh;
      nav.style.setProperty('--p', max > 0 ? Math.min(1, Math.max(0, y / max)).toFixed(4) : '0');
    }
    function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    ['wheel', 'touchstart', 'keydown'].forEach(function (t) {
      window.addEventListener(t, function () { if (pinned >= 0) { pinned = -1; onScroll(); } }, { passive: true });
    });
    update();
  }

  /* ---------- Project filters ---------- */
  function filters() {
    var bar = doc.querySelector('.filters');
    if (!bar) return;
    var cards = doc.querySelectorAll('.proj[data-cat]');
    bar.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      bar.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b === btn)); });
      var cat = btn.getAttribute('data-f');
      cards.forEach(function (c) { c.hidden = cat !== 'all' && c.getAttribute('data-cat') !== cat; });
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
