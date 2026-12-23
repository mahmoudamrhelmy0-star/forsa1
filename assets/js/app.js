// شباب بنوك مصر — site scripts
(function () {
  // mobile menu
  var btn = document.querySelector('.menu-btn');
  var nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', nav.classList.contains('open') ? 'true' : 'false');
    });
  }

  // job filtering (home page)
  var list = document.getElementById('jobs-list');
  if (list) {
    var cards = Array.prototype.slice.call(list.querySelectorAll('.job-card'));
    var q = document.getElementById('q');
    var bank = document.getElementById('bank');
    var gov = document.getElementById('gov');
    var count = document.getElementById('result-count');
    var empty = document.getElementById('empty');
    var clear = document.getElementById('clear');

    var type = document.getElementById('type');
    // Arabic-aware normalisation: drop harakat/tatweel, unify alef/ya/ta-marbuta
    function norm(v) {
      return (v || '').toString().toLowerCase()
        .replace(/[\u064B-\u0652\u0640\u0670\u06D6-\u06ED]/g, '')
        .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
        .replace(/\u0649/g, '\u064A')
        .replace(/\u0629/g, '\u0647')
        .replace(/\s+/g, ' ').trim();
    }
    function apply() {
      var term = norm(q.value);
      var b = bank.value, g = gov.value, t = type ? type.value : '', shown = 0;
      cards.forEach(function (c) {
        var hay = norm(c.dataset.search || '');
        var ok = (!term || hay.indexOf(term) !== -1) &&
                 (!b || c.dataset.bank === b) &&
                 (!g || c.dataset.gov === g) &&
                 (!t || c.dataset.kind === t);
        c.style.display = ok ? '' : 'none';
        if (ok) shown++;
      });
      count.textContent = shown + ' وظيفة من ' + cards.length;
      empty.hidden = shown !== 0;
    }

    [q, bank, gov, type].forEach(function (el) {
      if (el) el.addEventListener('input', apply);
      if (el) el.addEventListener('change', apply);
    });
    if (clear) clear.addEventListener('click', function () {
      q.value = ''; bank.value = ''; gov.value = ''; if (type) type.value = '';
      apply();
      q.focus();
    });

    // prefill from ?q= / ?bank= / ?gov=
    var p = new URLSearchParams(location.search);
    if (p.get('q')) q.value = p.get('q');
    if (p.get('bank')) bank.value = p.get('bank');
    if (p.get('gov')) gov.value = p.get('gov');
    apply();
  }

  // share links
  var pageUrl = location.href;
  var pageTitle = document.title;
  var shareMap = {
    whatsapp: 'https://wa.me/?text=' + encodeURIComponent(pageTitle + '\n' + pageUrl),
    facebook: 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(pageUrl),
    telegram: 'https://t.me/share/url?url=' + encodeURIComponent(pageUrl) + '&text=' + encodeURIComponent(pageTitle)
  };
  document.querySelectorAll('[data-share]').forEach(function (el) {
    var net = el.getAttribute('data-share');
    if (shareMap[net]) el.setAttribute('href', shareMap[net]);
  });
  document.querySelectorAll('[data-copy]').forEach(function (el) {
    el.setAttribute('data-copy', pageUrl);
  });

  // share / copy
  document.querySelectorAll('[data-copy]').forEach(function (el) {
    el.addEventListener('click', function (e) {
      e.preventDefault();
      var text = el.getAttribute('data-copy');
      var done = function () {
        var old = el.getAttribute('data-label') || el.textContent;
        el.textContent = 'تم النسخ ✓';
        setTimeout(function () { el.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var t = document.createElement('textarea');
        t.value = text; document.body.appendChild(t); t.select();
        try { document.execCommand('copy'); } catch (err) {}
        document.body.removeChild(t); done();
      }
    });
  });
})();

// back to top
var toTop = document.querySelector('.to-top');
if (toTop) {
  window.addEventListener('scroll', function () {
    if (window.scrollY > 600) toTop.classList.add('show'); else toTop.classList.remove('show');
  });
  toTop.addEventListener('click', function () { window.scrollTo({top: 0, behavior: 'smooth'}); });
}

// featured carousel
(function () {
  var track = document.getElementById('featTrack');
  if (!track) return;
  var slides = [].slice.call(track.children);
  var dots = document.getElementById('featDots');
  var i = 0, timer = null;
  slides.forEach(function (_, n) {
    var b = document.createElement('button');
    b.className = 'feat-dot' + (n === 0 ? ' on' : '');
    b.setAttribute('aria-label', 'شريحة ' + (n + 1));
    b.addEventListener('click', function () { go(n); });
    dots.appendChild(b);
  });
  function go(n) {
    i = (n + slides.length) % slides.length;
    var s = slides[i];
    if (s) {
      var delta = s.getBoundingClientRect().left - track.getBoundingClientRect().left;
      track.scrollBy({left: delta, behavior: 'smooth'});
    }
    [].forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === i); });
  }
  function next() { go(i + 1); }
  var prev = document.getElementById('featPrev'), nx = document.getElementById('featNext');
  if (prev) prev.addEventListener('click', function () { go(i - 1); });
  if (nx) nx.addEventListener('click', next);
  function start() { stop(); timer = setInterval(next, 5500); }
  function stop() { if (timer) clearInterval(timer); }
  track.addEventListener('mouseenter', stop);
  track.addEventListener('mouseleave', start);
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  start();
})();

// gentle entrance for cards (respects prefers-reduced-motion through CSS)
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els = [].slice.call(document.querySelectorAll('.job-card, .train-card, .tile')).slice(0, 60);
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, {rootMargin: '120px'});
  els.forEach(function (el) { io.observe(el); });
})();
