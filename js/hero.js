// Hero-гармошка.
// Десктоп з мишкою: відкривається панель під курсором, закривається при виході.
// Мобільний / тач / вузьке вікно: відкриття і закриття по тапу (наведення немає).
(function () {
  var hero = document.getElementById('hero');
  if (!hero) return;
  var panels = Array.from(hero.querySelectorAll('.panel'));
  var tapMode = window.matchMedia('(max-width: 900px), (hover: none)');

  function open(panel) {
    panels.forEach(function (p) { p.classList.toggle('is-open', p === panel); });
    hero.classList.add('has-open');
  }
  function closeAll() {
    panels.forEach(function (p) { p.classList.remove('is-open'); });
    hero.classList.remove('has-open');
  }

  panels.forEach(function (p) {
    p.addEventListener('mouseenter', function () { if (!tapMode.matches) open(p); });
    p.addEventListener('focus', function () { if (!tapMode.matches) open(p); });
    p.addEventListener('click', function (e) {
      if (!tapMode.matches) { if (!p.classList.contains('is-open')) open(p); return; }
      if (e.target.closest('a') && p.classList.contains('is-open')) return;   // клік по кнопці всередині відкритої
      if (p.classList.contains('is-open')) closeAll(); else open(p);
      if (p.classList.contains('is-open')) setTimeout(function () {
        var r = p.getBoundingClientRect();
        if (r.top < 0 || r.bottom > innerHeight) p.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 450);
    });
  });
  hero.addEventListener('mouseleave', function () { if (!tapMode.matches) closeAll(); });
  hero.addEventListener('focusout', function (e) {
    if (!tapMode.matches && !hero.contains(e.relatedTarget)) closeAll();
  });
  tapMode.addEventListener('change', closeAll);

  // Веб: фінальна висота гармошки = екран мінус заголовок з текстом під нею і ще 80px.
  // Не нижче MIN_H, щоб вміст відкритої панелі вміщався на низьких екранах.
  var text = document.querySelector('.intro__text');
  var BOTTOM_GAP = 80, MIN_H = 460;
  function fit() {
    if (!text) return;
    var below = text.getBoundingClientRect().bottom - hero.getBoundingClientRect().bottom
              - parseFloat(getComputedStyle(text).paddingBottom);
    hero.style.setProperty('--hh', Math.max(MIN_H, Math.round(innerHeight - below - BOTTOM_GAP)) + 'px');
  }
  fit();
  if (document.fonts) document.fonts.ready.then(fit);
  window.addEventListener('resize', fit);
  hero.addEventListener('animationend', function (e) {
    if (e.animationName === 'hero-in') hero.style.animation = 'none';   // далі висота просто слідує за --hh
  });
})();
