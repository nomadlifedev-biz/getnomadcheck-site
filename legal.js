/* WEB-7B: legal pages. Menu button, contents list, current-section marker, copy email, back to top.
   Every link and all text work without this file. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var small = matchMedia('(max-width:780px)'), phone = matchMedia('(max-width:580px)');
  var still = matchMedia('(prefers-reduced-motion:reduce)');
  var menu = $('.menubtn'), mast = $('.mast'), foot = $('.foot'), page = $('.page'), up = $('.to-top');
  var toc = $('.toc-h'), list = $('.toc-list'), says = $('#feedback');
  var alwaysFolds = page.classList.contains('removal'), policy = page.classList.contains('policy');
  var sections = toc ? [].slice.call(document.querySelectorAll('article>section[id]')) : [];
  var links = toc ? [].slice.call(list.querySelectorAll('a')) : [];
  var now = null, frame = 0, timer = 0;
  function open(b) { return b.getAttribute('aria-expanded') === 'true'; }
  function set(b, v) { b.setAttribute('aria-expanded', v ? 'true' : 'false'); }
  function reveal(a) {
    var r = a.getBoundingClientRect(), b = list.getBoundingClientRect();
    if (r.bottom > b.bottom - 4) list.scrollTop += r.bottom - b.bottom + 10;
    if (r.top < b.top + 4) list.scrollTop += r.top - b.top - 10;
  }
  function mark() {
    frame = 0;
    up.hidden = page.classList.contains('hub') || (scrollY < 420 && innerWidth > 900);
    if (!sections.length) return;
    var line = mast.offsetHeight + (small.matches && policy ? 54 : 0) + 42, i = 0;
    for (var k = 0; k < sections.length && sections[k].getBoundingClientRect().top <= line; k++) i = k;
    if (scrollY > 0 && Math.ceil(innerHeight + scrollY) >= document.documentElement.scrollHeight - 1) i = sections.length - 1;
    if (links[i] === now) return;
    if (now) now.removeAttribute('aria-current');
    now = links[i];
    now.setAttribute('aria-current', 'location');
    if (!small.matches && open(toc) && !list.contains(document.activeElement)) reveal(now);
  }
  function queue() { if (!frame) frame = requestAnimationFrame(mark); }
  function mode() {
    if (toc) { var folds = small.matches || alwaysFolds; toc.disabled = !folds; set(toc, !folds); }
    size();
  }
  function size() {
    document.documentElement.style.setProperty('--foot-h', foot.offsetHeight + 'px');
    if (!phone.matches) set(menu, false);
    queue();
  }
  menu.addEventListener('click', function () { set(menu, !open(menu)); });
  if (toc) {
    toc.addEventListener('click', function () { set(toc, !open(toc)); if (open(toc) && now) reveal(now); });
    list.addEventListener('click', function (e) { if (!toc.disabled && e.target.closest('a')) set(toc, false); });
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.bar')) set(menu, false);
    if (toc && small.matches && !e.target.closest('.toc')) set(toc, false);
  });
  document.addEventListener('focusin', function (e) {
    if (open(menu) && !e.target.closest('.bar')) set(menu, false);
    if (toc && small.matches && !e.target.closest('.toc')) set(toc, false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    if (open(menu)) { set(menu, false); menu.focus(); }
    else if (toc && !toc.disabled && open(toc)) { set(toc, false); toc.focus(); }
  });
  up.addEventListener('click', function () {
    $('h1').focus({ preventScroll: true });
    scrollTo({ top: 0, behavior: still.matches ? 'auto' : 'smooth' });
  });
  function old(b) {
    var s = getSelection(), r = document.createRange(), ok = false;
    r.selectNodeContents(b.previousElementSibling); s.removeAllRanges(); s.addRange(r);
    try { ok = document.execCommand('copy'); } catch (x) { ok = false; }
    if (ok) s.removeAllRanges();
    return ok;
  }
  function done(b) {
    clearTimeout(timer);
    b.classList.add('done'); says.textContent = 'Email address copied';
    timer = setTimeout(function () { b.classList.remove('done'); says.textContent = ''; }, 1850);
  }
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var fall = function () { if (old(b)) done(b); };
      if (navigator.clipboard) navigator.clipboard.writeText(b.dataset.copy).then(function () { done(b); }, fall);
      else fall();
    });
  });
  small.addEventListener('change', mode);
  addEventListener('resize', size);
  addEventListener('scroll', queue, { passive: true });
  mode();
  if (document.fonts) document.fonts.ready.then(size);
})();
