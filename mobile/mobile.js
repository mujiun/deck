/* Mobile narrative view engine — shared by paid-adoption.html and broadcast.html.
   Reads window.DECK = { src, title, sub, baseW, baseH, sections:[ids in deck order],
   steps:[primary ids for prev/next], narr:{ id:{ kicker, title, points:[...], quiet:[idx], tags:[...] } } }.
   The live deck (an iframe of the real file) broadcasts its active slide via postMessage
   (added in deck-nav.js: {type:'deckSlide', id}); we map that id to the nearest preceding
   narrative entry and render it. Prev/Next drive the deck back via {type:'deckGo', id}. */
(function () {
  var D = window.DECK; if (!D) return;
  var BASE_W = D.baseW || 1512, BASE_H = D.baseH || 982;
  var $ = function (id) { return document.getElementById(id); };

  document.title = (D.title || 'Deck') + ' — mobile narrative';

  var frame = $('deck');
  frame.src = D.src;

  /* ---- editable speaker note: paste/edit text + "Update" replaces this slide's note (persist in localStorage) ---- */
  var myNote = $('myNote'), curNoteKey = null;
  function ovKey(id) { return 'noteedit::' + (D.title || D.src) + '::' + id; }
  /* presenter mode: drive a standalone full-screen deck window (same browser) via BroadcastChannel */
  var presentCh; try { presentCh = new BroadcastChannel('deck-present'); } catch (e) {}

  /* ---- scale the real (desktop) deck to fit the device screen ---- */
  var device = document.querySelector('.device'), screen = document.querySelector('.screen');
  function fit() {
    // Size the deck preview off the stable window width, NOT a container measurement — the scaled
    // iframe keeps its full 1512px layout box, which can inflate the container and make a measured
    // width self-reinforce. .wrap inner width = min(vw,1120) - 40 (padding 20×2); leave 8px for the
    // device edge (4px ×2). Scaling makes the screen fill the frame exactly.
    var narrow = window.matchMedia('(max-width:860px)').matches;
    // visualViewport.width = the TRUE visible width on iOS; innerWidth can be inflated by any
    // horizontal overflow, which would over-scale the deck and crop its right side.
    var vw = (window.visualViewport && window.visualViewport.width) || window.innerWidth || document.documentElement.clientWidth;
    var content = vw - 40;                         // full width (no 1120 cap)
    // desktop: phone : narr = 3 : 2 (24 = the .stage gap); narrow (phone): deck fills the column
    var tw = narrow ? (content - 8) : Math.round((content - 24) * 3 / 5);
    tw = Math.max(240, Math.min(tw, content - 8));
    var scale = tw / BASE_W;
    screen.style.width = tw + 'px';
    screen.style.height = Math.round(BASE_H * scale) + 'px';
    frame.style.width = BASE_W + 'px';
    frame.style.height = BASE_H + 'px';
    frame.style.transform = 'scale(' + scale + ')';
  }
  fit();
  if (window.requestAnimationFrame) requestAnimationFrame(fit);   // re-measure once layout settles
  window.addEventListener('resize', fit);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', fit);
  setTimeout(fit, 300); setTimeout(fit, 1000);   // iOS reports the viewport late on first load

  /* ---- narrative sync ---- */
  var SECTIONS = D.sections, STEPS = D.steps, NARR = D.narr;
  var idxInSections = {}; SECTIONS.forEach(function (id, i) { idxInSections[id] = i; });

  function keyFor(id) {
    if (NARR[id]) return id;
    var i = idxInSections[id]; if (i == null) return STEPS[0];
    for (var j = i; j >= 0; j--) { if (NARR[SECTIONS[j]]) return SECTIONS[j]; }
    return STEPS[0];
  }
  var cur = 0; // index into STEPS

  // Jump dropdown: a custom number-grid popover (the native <select> opened an ugly full-height OS
  // list). Chevron button toggles a grid of page numbers that drops below it.
  var jumpBtn = $('jumpBtn'), jumpMenu = $('jumpMenu'), jumpCells = [];
  function closeJump() { if (jumpMenu) { jumpMenu.setAttribute('hidden', ''); jumpBtn.setAttribute('aria-expanded', 'false'); } }
  function openJump() { if (!jumpMenu) return; jumpMenu.removeAttribute('hidden'); jumpBtn.setAttribute('aria-expanded', 'true'); var a = jumpCells[cur]; if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest' }); }
  if (jumpBtn && jumpMenu) {
    STEPS.forEach(function (id, i) {
      var c = document.createElement('button');
      c.type = 'button'; c.className = 'jump-cell'; c.textContent = (i + 1);
      c.addEventListener('click', function () { closeJump(); go(i); });
      jumpMenu.appendChild(c); jumpCells.push(c);
    });
    jumpBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (jumpMenu.hasAttribute('hidden')) openJump(); else closeJump();
    });
    document.addEventListener('click', function (e) { if (!jumpMenu.contains(e.target) && e.target !== jumpBtn) closeJump(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeJump(); });
  }

  function render(id) {
    var k = keyFor(id), n = NARR[k]; if (!n) return;
    cur = Math.max(0, STEPS.indexOf(k));
    $('counter').textContent = (cur + 1) + ' / ' + STEPS.length;
    jumpCells.forEach(function (c, i) { c.classList.toggle('on', i === cur); });
    $('kicker').textContent = n.kicker || '';
    $('kicker').style.display = n.kicker ? '' : 'none';
    $('nTitle').textContent = n.title || '';
    // speaker note points — use the user's edited/pasted override if one exists for this slide
    var ov = null; try { ov = localStorage.getItem(ovKey(k)); } catch (e) {}
    var isOv = (ov !== null && ov.trim() !== '');
    var pts = isOv ? ov.split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean) : (n.points || []);
    var ul = $('nPoints'); ul.innerHTML = '';
    pts.forEach(function (p, i) {
      var li = document.createElement('li');
      if (!isOv && n.quiet && n.quiet.indexOf(i) >= 0) li.className = 'quiet';
      li.textContent = p; ul.appendChild(li);
    });
    var tg = $('nTags'); tg.innerHTML = '';
    (n.tags || []).forEach(function (t) {
      var s = document.createElement('span'); s.className = 'tag'; s.textContent = t; tg.appendChild(s);
    });
    tg.style.display = (n.tags && n.tags.length) ? '' : 'none';
    // fill the editor with the current note (the override if set, otherwise the built-in points)
    if (myNote) { curNoteKey = ovKey(k); try { myNote.value = (ov !== null) ? ov : (n.points || []).join('\n\n'); } catch (e) { myNote.value = ''; } }
    $('prev').disabled = cur === 0;
    $('next').disabled = cur === STEPS.length - 1;
  }
  // "Update": replace THIS slide's note with the editor text (each line = one point), persisted in
  // localStorage. Clearing the box + Update reverts the slide to its built-in note.
  (function () {
    var btn = $('updateNote'); if (!btn || !myNote) return;
    btn.addEventListener('click', function () {
      if (!curNoteKey) return;
      try { if (myNote.value.trim() === '') localStorage.removeItem(curNoteKey); else localStorage.setItem(curNoteKey, myNote.value); } catch (e) {}
      render(STEPS[cur]);
    });
  })();

  // deck -> parent. When the user is driving with Prev/Next we briefly ignore the deck's
  // broadcasts: as the deck scrolls to the new target it re-reports intermediate/old slides,
  // which would yank the narrative backward (the "stuck at 4/43" bug). Button nav wins.
  var navLock = 0;
  window.addEventListener('message', function (e) {
    var d = e.data || {}; if (d.type !== 'deckSlide' || !d.id) return;
    if (Date.now() < navLock) return;
    render(d.id);
  });
  // parent -> deck. Drive the deck's own scroll container DIRECTLY (same-origin on GitHub Pages and
  // the local server) so we never depend on the embedded deck-nav.js carrying the deckGo handler —
  // that script is cached independently and was going stale, leaving the deck stuck on the cover while
  // the narrative advanced. The slide ids were renumbered by deck-nav.js on load (present in older
  // caches too), so getElementById(id) resolves. Falls back to postMessage for cross-origin (file://).
  function scrollDeckTo(id) {
    try {
      var doc = frame.contentWindow.document;
      var el = doc.getElementById(id);
      var m = doc.getElementById('main') || doc.querySelector('.main');
      if (el && m) { m.scrollTop = el.offsetTop; return true; }  // set scrollTop (native) — bypasses deck-nav.js's scrollTo() cross-fade override, which doesn't land precisely on rapid calls
    } catch (e) {}
    try { frame.contentWindow.postMessage({ type: 'deckGo', id: id }, '*'); } catch (e) {}
    return false;
  }
  function go(step) {
    navLock = Date.now() + 900;
    cur = Math.max(0, Math.min(STEPS.length - 1, step));
    var id = STEPS[cur];
    scrollDeckTo(id);
    if (presentCh) { try { presentCh.postMessage({ type: 'deckGo', id: id }); } catch (e) {} }
    render(id);
  }
  // Same-origin: watch the deck's own scrolling so a manual swipe updates the narrative, WITHOUT
  // depending on deck-nav.js's broadcast (also cacheable). Cross-origin throws → we keep the
  // postMessage 'deckSlide' listener above as the fallback.
  function attachDeckScrollSync() {
    try {
      var doc = frame.contentWindow.document;
      var m = doc.getElementById('main') || doc.querySelector('.main');
      if (!m) return;
      var secs = [].slice.call(doc.querySelectorAll('section.panel[id]'));
      m.addEventListener('scroll', function () {
        if (Date.now() < navLock) return;                 // user is driving with buttons
        var center = m.scrollTop + m.clientHeight / 2, best = null, bd = 1e9;
        secs.forEach(function (s) { var d = Math.abs(s.offsetTop + s.offsetHeight / 2 - center); if (d < bd) { bd = d; best = s; } });
        if (best) render(best.id);
      }, { passive: true });
    } catch (e) {}
  }
  $('prev').onclick = function () { go(cur - 1); };
  $('next').onclick = function () { go(cur + 1); };
  // Present: open the deck full-screen in its own window; Prev/Next here then drive it via BroadcastChannel
  (function () { var b = $('present'); if (b) b.addEventListener('click', function () { window.open(D.src, 'deckPresent'); go(cur); }); })();
  document.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); go(cur + 1); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); go(cur - 1); }
  });

  // initial state
  frame.addEventListener('load', function () {
    fit();
    // Hold the swipe-sync OFF during the load settle: the deck scrolls around while it restores/forces,
    // and those intermediate scrolls would drag the narrative to a late page (the "counter = 25/27 while
    // the deck is on cover" desync). navLock makes attachDeckScrollSync ignore them.
    navLock = Date.now() + 1700;
    render(STEPS[0]);
    // Same-origin (GitHub Pages / local server): wipe the embedded deck's OWN saved scroll + focus so it
    // can't restore a prior position. (A cached deck-nav.js may not clear them; we do it from here.)
    try {
      var w = frame.contentWindow;
      for (var i = w.localStorage.length - 1; i >= 0; i--) { var k = w.localStorage.key(i); if (k && k.indexOf('__deckScroll__') === 0) w.localStorage.removeItem(k); }
      w.sessionStorage.removeItem('__deckFocus__');
    } catch (e) {}
    var stop = false;
    ['touchstart', 'wheel', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, function () { stop = true; }, { once: true, passive: true });
    });
    [0, 200, 400, 700, 1000, 1300].forEach(function (ms) { setTimeout(function () { if (!stop) window.scrollTo(0, 0); }, ms); });
    attachDeckScrollSync();
    // Force the deck onto the first page after its restore window (load+300ms), repeatedly, then settle
    // the narrative explicitly on page 1 once the churn is over (just before navLock lifts).
    [450, 800, 1200].forEach(function (ms) { setTimeout(function () { scrollDeckTo(STEPS[0]); if (!stop) window.scrollTo(0, 0); }, ms); });
    setTimeout(function () { if (!stop) { scrollDeckTo(STEPS[0]); cur = 0; render(STEPS[0]); if (!stop) window.scrollTo(0, 0); } }, 1600);
  });
  render(STEPS[0]);
})();
