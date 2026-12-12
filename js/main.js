(function () {
  'use strict';
  var cfg = window.CODEGO_CONFIG;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---- Enlaces a la plataforma ---- */
  var base = cfg.PLATFORM_URL.replace(/\/$/, '');
  $$('[data-platform]').forEach(function (a) {
    a.href = base + a.getAttribute('data-platform');
  });

  /* ---- Año del footer ---- */
  $('#year').textContent = new Date().getFullYear();

  /* ---- Menú móvil ---- */
  var toggle = $('.nav__toggle'), menu = $('.nav__menu');
  function closeMenu() { menu.classList.remove('is-open'); toggle.setAttribute('aria-expanded', 'false'); }
  toggle.addEventListener('click', function () {
    var open = menu.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  $$('a', menu).forEach(function (a) { a.addEventListener('click', closeMenu); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

  /* ---- Enlace activo según scroll ---- */
  var links = $$('.nav__links a');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + en.target.id); });
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(function (s) { spy.observe(s); });

    var rev = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-visible', en.isIntersecting); });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.reveal').forEach(function (el) {
      // escalonado suave entre hermanos (max 4 pasos)
      var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
      el.style.transitionDelay = Math.min(idx, 4) * 90 + 'ms';
      rev.observe(el);
    });
  } else {
    $$('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---- Video de fondo: autoplay inmediato en móvil y bucle continuo ---- */
  var video = $('.hero__video');
  if (video) {
    video.defaultMuted = true;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('muted', '');
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    var tryPlay = function () {
      video.muted = true;
      var p = video.play();
      if (p && p.catch) p.catch(function () {});
    };

    tryPlay();
    video.addEventListener('loadedmetadata', tryPlay);
    video.addEventListener('canplay', tryPlay);
    video.addEventListener('pause', function () { if (!document.hidden) tryPlay(); });
    video.addEventListener('ended', function () { video.currentTime = 0; tryPlay(); });
    document.addEventListener('visibilitychange', function () { if (!document.hidden) tryPlay(); });

    // Respaldo para iOS en Modo de bajo consumo: arranca al primer toque real
    var gestureEvents = ['touchstart', 'pointerdown', 'click'];
    var onGesture = function () { tryPlay(); };
    gestureEvents.forEach(function (ev) { window.addEventListener(ev, onGesture, { passive: true }); });
    video.addEventListener('playing', function () {
      gestureEvents.forEach(function (ev) { window.removeEventListener(ev, onGesture); });
    }, { once: true });
  }

  /* ---- Contadores animados (0 -> valor) ---- */
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function countUp(el) {
    var target = parseFloat(el.dataset.count), dur = 1800, t0 = null;
    if (reduce) { el.textContent = target; return; }
    function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { countUp(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach(function (el) { co.observe(el); });
  } else {
    $$('[data-count]').forEach(function (el) { el.textContent = el.dataset.count; });
  }

  /* ---- Byte interactivo ---- */
  var moods = {
    normal:     ['Hola, soy Byte. Te acompaño en cada misión.', 'byte-estado-normal.png'],
    feliz:      ['¡Respuesta correcta! Sigamos así.', 'byte-estado-feliz.png'],
    pensando:   ['Mmm… ¿qué imprimirá este código?', 'byte-estado-pensando.png'],
    confundido: ['Ups, eso no salió como esperaba. Revisa la pista.', 'byte-estado-confundido.png'],
    celebrando: ['¡Lección completada! Ganaste XP y bytes.', 'byte-estado-celebrando.png'],
    triste:     ['Perdiste un corazón. Los errores también enseñan.', 'byte-estado-triste.png']
  };
  var byteImg = $('#byte-main'), byteMsg = $('#byte-msg');
  $$('.mood').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var m = moods[btn.dataset.mood];
      byteImg.src = 'assets/byte/' + m[1];
      byteMsg.textContent = m[0];
      $$('.mood').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
    });
  });

  /* ---- GitHub en tiempo real (con caché de 10 min por el rate limit) ---- */
  var KEY = 'codego_gh_v1', TTL = 10 * 60 * 1000;
  function fmt(n) { return n >= 1000 ? (n / 1000).toFixed(1).replace('.0', '') + 'k' : String(n); }
  function paint(d) {
    $$('[data-gh="stars"]').forEach(function (e) { e.textContent = fmt(d.stargazers_count); });
    $$('[data-gh="forks"]').forEach(function (e) { e.textContent = fmt(d.forks_count); });
    $$('[data-gh="issues"]').forEach(function (e) { e.textContent = fmt(d.open_issues_count); });
    $$('[data-gh="watchers"]').forEach(function (e) { e.textContent = fmt(d.subscribers_count || d.watchers_count || 0); });
    var up = $('[data-gh="updated"]');
    if (up && d.pushed_at) up.textContent = new Date(d.pushed_at).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
  }
  try {
    var cached = JSON.parse(sessionStorage.getItem(KEY) || 'null');
    if (cached && Date.now() - cached.t < TTL) { paint(cached.d); }
    else {
      fetch('https://api.github.com/repos/' + cfg.GITHUB_REPO, { headers: { Accept: 'application/vnd.github+json' } })
        .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
        .then(function (d) { paint(d); sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), d: d })); })
        .catch(function () { /* se mantienen los guiones si falla o hay rate limit */ });
    }
  } catch (e) { /* sessionStorage no disponible */ }
})();
