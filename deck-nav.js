/* ── Shared pinned grouped left nav (matches template.html) ───────────────────
   Builds a collapsible, grouped, scroll-spy left nav from the deck's own
   .panel sections — grouped by the cover + each section divider (.divider-title).
   Styling lives in shared.css (.lnav …). Include once per deck:
     <script src="deck-nav.js"></script>
----------------------------------------------------------------------------- */

/* ── paid-adoption-framework ONLY: renumber slide anchor IDs to clean document order
   (slide-1, slide-2, … keeping a/b reveal-variant suffixes) on every load, remapping
   data-nav / data-nav-active / #hrefs to match. Runs BEFORE the nav IIFE below so the
   nav + hash logic see the clean IDs. SAVE-PROOF: the deck-narrative tool rewrites the
   HTML (reverting the IDs) but never this file, so the clean IDs are re-applied here on
   each load. Guarded to this deck + try/catch so it can never affect other decks or the
   nav. (Pairs with the title-targeted diagram injector at the bottom of this file.) ── */
(function () {
  try {
    if (!/whatsapp-business-onboarding|broadcast/i.test(location.pathname)) return;
    var panels = [].slice.call(document.querySelectorAll('section.panel[id]'));
    if (!panels.length) return;
    function clean(s) { return (s || '').replace(/\s+/g, ' ').trim().replace(/^\d+\s*[•·]\s*/, ''); }
    function childLabel(p) {
      var h = p.querySelector('.content-slidesection'); if (h) { var hs = clean(h.textContent); if (hs) return hs; }
      var nl = p.getAttribute('data-nav-label'); if (nl) return clean(nl);
      var d = p.querySelector('.divider-title'), t = p.querySelector('.content-title, .cvr-title'), fp = p.querySelector('p');
      return clean(h ? h.textContent : (d ? d.textContent : (t ? t.textContent : (fp ? fp.textContent : p.id))));
    }
    function letter(i) { var s = ''; i++; while (i > 0) { s = String.fromCharCode(97 + (i - 1) % 26) + s; i = Math.floor((i - 1) / 26); } return s; }
    /* Number by PRESENTED slide, mirroring the left-nav grouping: cover + dividers are heads, each
       distinct-label child is its own slide = clean sequential slide-1, slide-2, ... A data-nav-skip
       / dl-excluded / label-less transition, or a child repeating the previous child's label, is a
       REVEAL that folds into the current slide as slide-Na / slide-Nb. Runs for both depth decks. */
    /* Number only the panels that actually RENDER, sequentially — no suffixes. Parked/hidden pages
       (class "dl-excluded", display:none) are set aside so the visible pages read slide-1, slide-2, …
       with no gaps (they were the "slide-4/slide-5 that don't show" causing the 3→6 jump). Parked
       pages get a non-colliding parked-N id. Re-runs on every load, so reordering auto-renumbers. */
    var map = {}, pairs = [], n = 0, px = 0;
    panels.forEach(function (p) {
      var old = p.id, nw;
      if (old === 'cover') nw = 'cover';
      else if (p.classList.contains('dl-excluded')) nw = 'parked-' + (++px);
      else nw = 'slide-' + (++n);
      map[old] = nw; pairs.push({ el: p, old: old, nw: nw });
    });
    /* tag the 4 diagram slides by their STABLE original id (survives title/text edits,
       reorders, and the tool's reverts) so the injector below targets the tag, never the
       editable title. Done here while the old ids are still present (before the rename). */
    var DIAG = { 'slide-33': 'pa-funnel', 'slide-6': 'pa-morph', 'slide-7b': 'pa-hl', 'slide-8': 'pa-final', 'slide-37': 'pa-explore', 'slide-39': 'pa-explore', 'slide-42': 'pa-explore2', 'slide-51': 'pa-trend' };
    pairs.forEach(function (x) { if (DIAG[x.old]) x.el.classList.add(DIAG[x.old]); });
    ['data-nav', 'data-nav-active'].forEach(function (attr) {
      [].forEach.call(document.querySelectorAll('[' + attr + ']'), function (el) {
        var v = el.getAttribute(attr); if (map[v]) el.setAttribute(attr, map[v]);
      });
    });
    [].forEach.call(document.querySelectorAll('a[href^="#slide-"]'), function (a) {
      var h = a.getAttribute('href').slice(1); if (map[h]) a.setAttribute('href', '#' + map[h]);
    });
    pairs.forEach(function (x) { if (x.el.id !== x.nw) x.el.id = x.nw; });
    /* keep id-scoped CSS following the renumber: the inline <style> has many `#slide-N {…}` rules
       (roadmap + framework reveals, `.s10-imgs` grid, embed scales…). Renaming ids without this
       would orphan every one of them → broken layouts. Two-phase (old→placeholder→new) avoids
       collisions when a new id equals another rule's old id. */
    [].forEach.call(document.querySelectorAll('style'), function (st) {
      var css = st.textContent;
      if (!css || css.indexOf('#slide-') < 0) return;
      var orig = css;
      pairs.forEach(function (x, idx) { css = css.replace(new RegExp('#' + x.old + '(?![0-9a-z])', 'g'), '#' + idx + ''); });
      pairs.forEach(function (x, idx) { css = css.replace(new RegExp('' + idx + '', 'g'), x.nw); });
      if (css !== orig) st.textContent = css;
    });
    /* repair dangling data-nav-active: a slide whose nav target was removed (e.g. the
       Ecosystem slides delegate to a deleted slide-3) lights up NO nav group. Repoint each
       to the nearest preceding section divider / cover so it highlights its own group. */
    var pnls = [].slice.call(document.querySelectorAll('section.panel'));
    [].forEach.call(document.querySelectorAll('[data-nav-active]'), function (el) {
      if (document.getElementById(el.getAttribute('data-nav-active'))) return;
      var i = pnls.indexOf(el);
      for (var j = i; j >= 0; j--) {
        if (pnls[j].id === 'cover' || pnls[j].querySelector('.divider-title')) { el.setAttribute('data-nav-active', pnls[j].id); break; }
      }
    });
  } catch (e) { /* cosmetic anchors must never break the deck */ }
})();

/* Cover title: split into two lines — line 1 white (.w), line 2 lighter grey (.g). The deck-narrative
   tool flattens the title to plain text on Save, so re-apply here each load (keyed on the known
   second-line phrases). Save-proof; both depth decks. */
(function () {
  try {
    if (!/whatsapp-business-onboarding|broadcast/i.test(location.pathname)) return;
    var SECONDS = ['Define & Scale', 'Design & Systematize', 'Design & Systemize'];
    function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
    [].forEach.call(document.querySelectorAll('#cover .cvr-title'), function (h) {
      if (h.children.length) return;                 // already structured
      var txt = (h.textContent || '').trim();
      for (var i = 0; i < SECONDS.length; i++) {
        var idx = txt.indexOf(SECONDS[i]);
        if (idx > 0) {
          h.innerHTML = '<span class="w">' + esc(txt.slice(0, idx).trim()) + '</span><span class="g">' + esc(txt.slice(idx).trim()) + '</span>';
          return;
        }
      }
    });
  } catch (e) {}
})();

/* Broadcast deck: (1) the Design System embed defaults to its Overview page (#overview, not
   #principles); (2) the "Modular structure" slide embeds the auto-cycling config-demo instead of a
   single config page. Save-proof — the deck HTML reverts via the tool. */
(function () {
  try {
    if (!/broadcast/i.test(location.pathname)) return;
    [].forEach.call(document.querySelectorAll('iframe[src*="designsystem.html"]'), function (f) {
      var src = f.getAttribute('src') || '';
      var base = src.split('#')[0];
      if (src !== base + '#overview') f.setAttribute('src', base + '#overview');
    });
    [].forEach.call(document.querySelectorAll('section.panel'), function (sec) {
      var ct = sec.querySelector('.content-title');
      if (!ct || ct.textContent.trim() !== 'Modular structure') return;
      var f = sec.querySelector('iframe[src*="/broadcast/configuration.html"]');
      if (f) f.setAttribute('src', f.getAttribute('src').replace('/configuration.html', '/config-demo.html'));
    });
  } catch (e) {}
})();

(function () {
  /* Disable the browser's native scroll restoration so arriving at a #hash
     (e.g. the project switcher's #cover link) isn't yanked back to the deck's
     last scroll position. Runs the moment this shared script is parsed — before
     the browser restores — and is Save-proof (the deck-narrative tool never
     rewrites deck-nav.js). Some decks also set this inline; harmless to repeat. */
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) {}

  /* Land on the #hash the deck was OPENED with (e.g. the project switcher's
     `foo.html#cover` link) instead of the deck's last-saved scroll position.
     ROOT CAUSE (measured, not guessed): each deck's inline script restores its
     saved scroll from localStorage on a ~300ms timer; that fires AFTER the deck's
     hash-restore put us on cover, yanking us to the old slide. The per-deck inline
     `if(location.hash)return` guard is unreliable — the deck-narrative tool's Save
     rewrites the deck HTML and strips it. So we neutralize it Save-proof from here:
     when opened with a hash, DELETE the deck's saved-scroll key so its restore
     reads nothing and simply stays on the hash target. No hiding, no flash.
     No opening hash → we touch nothing, so "restore where I left off" is intact. */
  var openHash = location.hash;            // captured before scroll-spy can drift it
  var hasOpenHash = openHash && openHash.length > 1;
  var isFramed = false; try { isFramed = !!(window.parent && window.parent !== window); } catch (e) { isFramed = true; }
  if (hasOpenHash || isFramed) {
    /* kill the deck's own restore sources: the saved-scroll localStorage key and the
       sessionStorage focus key the deck's 300ms timer reads. When FRAMED (the mobile
       narrative view) this is essential, not just belt-and-suspenders: the focus restore
       calls .focus() on a descendant, and a parent frame scrolls to reveal a focused
       descendant across the frame boundary — which yanked the whole mobile page down on
       load. Framed, the parent drives navigation via postMessage, so the deck just starts
       at the top and obeys deckGo. */
    try { localStorage.removeItem('__deckScroll__:' + location.pathname); } catch (e) {}
    try { sessionStorage.removeItem('__deckFocus__'); } catch (e) {}
  }

  /* Anti-flash. Measured facts: (1) the deck restores its old scroll position via a
     mix of a ~300ms JS timer AND the browser's internal native restoration, the latter
     firing only once layout settles — which on a TALL/heavy deck can be well after any
     fixed timeout. (2) history.scrollRestoration='manual' doesn't cover nested overflow
     scrollers, and hiding/locking #main either blanks the screen or loses the race on
     heavy decks. So instead of trying to time a single correction, we simply PIN the
     scroll to the hash target on EVERY animation frame for a couple seconds. The cover
     stays visible the whole time; any stray restore is undone on the very next frame
     (~16ms), far below the threshold of a visible flash. Save-proof (deck-nav.js).
     No opening hash → we never pin, so "restore where I left off" is untouched. */
  function targetTop() {
    var el; try { el = document.getElementById(decodeURIComponent(openHash.slice(1))); } catch (e) { el = null; }
    return el ? el.offsetTop : null;
  }
  function honorHash() {
    if (!hasOpenHash) return;
    var main = document.getElementById('main') || document.querySelector('.main');
    var tt = main ? targetTop() : null;
    if (main && tt != null && Math.abs(main.scrollTop - tt) > 1) main.scrollTo({ top: tt, behavior: 'instant' });
  }
  if (hasOpenHash) {
    var startMs = 0, raf = (window.requestAnimationFrame || function (f) { setTimeout(f, 16); });
    var scrollPinned = false;
    (function pin(ts) {
      if (!startMs) startMs = ts || 1;
      honorHash();
      /* also correct inside the scroll event (dispatched before paint) so a stray restore
         is undone in the SAME frame it happens — kills the last 1–3 frame flicker */
      if (!scrollPinned) {
        var main = document.getElementById('main') || document.querySelector('.main');
        if (main) { main.addEventListener('scroll', honorHash, { passive: true }); scrollPinned = true; }
      }
      var elapsed = (ts || startMs) - startMs;
      if (elapsed < 2000) raf(pin);
      else {
        var m = document.getElementById('main') || document.querySelector('.main');
        if (m) m.removeEventListener('scroll', honorHash);   // stop pinning; let the user scroll freely
      }
    })();
    window.addEventListener('load', honorHash);
    window.addEventListener('pageshow', honorHash);
  }

  function init() {
    var shell = document.querySelector('.shell');
    var main = document.getElementById('main') || document.querySelector('.main');
    if (!shell || !main) return;
    var panels = [].slice.call(document.querySelectorAll('.panel'));
    if (!panels.length) return;

    /* ── Normalize paste / contenteditable cruft so content ALWAYS renders in the deck's format, no
       matter what was typed or copied from elsewhere. A block element (<p>/<div>) pasted inside a text
       element makes the browser split it — leaving an EMPTY .content-title/.content-subtitle/etc. and an
       orphan sibling that lost its styling (e.g. <p class="content-title"><p data-pm-slice>…</p></p>).
       Merge the orphan back and drop paste markers. Save-proof (deck-nav.js is never written by the tool). */
    (function () {
      [].forEach.call(document.querySelectorAll('.split-text > .content-title, .split-text > .content-slidesection, .split-text > .content-subtitle, .split-text > .content-desc'), function (el) {
        var guard = 0;
        while (!el.textContent.trim() && guard++ < 6) {
          var n = el.nextElementSibling;
          if (n && (n.tagName === 'P' || n.tagName === 'DIV') && !/\b(content-\w|ag-\w|desc-label|bullets|split-)\b/.test(n.className || '')) {
            el.innerHTML = n.innerHTML; n.remove();
          } else break;
        }
      });
      [].forEach.call(document.querySelectorAll('[data-pm-slice]'), function (el) { el.removeAttribute('data-pm-slice'); });
    })();

    /* ── Save-proof in-section scroll behavior ───────────────────────────────
       The deck's own keydown nav decides instant-vs-smooth from data-group, which is
       unreliable (groups are jumbled across sections). Here we override it from the
       authoritative divider-delimited section: force INSTANT when moving between two
       panels in the SAME section (neither a divider/cover); otherwise leave the caller's
       behavior alone. Lives here so the deck-narrative tool's Save can never revert it. */
    (function () {
      var visP = panels.filter(function (p) { return !p.classList.contains('dl-excluded') && getComputedStyle(p).display !== 'none'; });
      var sectionIdx = {}, divId = {}, si = -1;
      visP.forEach(function (p) { if (p.querySelector('.divider-page') || p.id === 'cover') { si++; divId[p.id] = true; } sectionIdx[p.id] = si; });
      /* agenda page (the panel right before the first section divider) ↔ that first divider: force
         INSTANT (no smooth scroll) — computed from structure so it survives renumbering. */
      var fdi = -1; for (var i = 0; i < visP.length; i++) { if (visP[i].id !== 'cover' && divId[visP[i].id]) { fdi = i; break; } }
      var agId = fdi > 0 ? visP[fdi - 1].id : null, fdId = fdi >= 0 ? visP[fdi].id : null;
      function nearestId(top) { var best = null, bd = Infinity; visP.forEach(function (p) { var dd = Math.abs(p.offsetTop - top); if (dd < bd) { bd = dd; best = p.id; } }); return best; }
      var orig = main.scrollTo.bind(main);
      main.scrollTo = function (opt) {
        try {
          if (opt && typeof opt.top === 'number') {
            var from = nearestId(main.scrollTop), to = nearestId(opt.top);
            if (from && to && ((from === agId && to === fdId) || (from === fdId && to === agId))) {
              return orig({ top: opt.top, behavior: 'instant' });
            }
            if (from && to && sectionIdx[from] === sectionIdx[to] && !divId[from] && !divId[to]) {
              return orig({ top: opt.top, behavior: 'instant' });
            }
          }
        } catch (e) {}
        return orig(opt);
      };
    })();

    /* disable the legacy navs (hover edge-nav + hidden side) */
    ['edgeNav'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = 'none'; });
    document.querySelectorAll('.edge-nav, .edge-nav-zone, .side').forEach(function (e) { e.style.display = 'none'; });

    /* embeds: allow scrolling INSIDE the prototype, but hide the scrollbar by injecting a style into the
       iframe doc. Works when the iframe is same-origin (deck served over http:// or deployed). On raw
       file:// Chrome blocks cross-document access, so this is silently skipped — serve the deck, or add the
       scrollbar-hide rule to the prototype files themselves (they're separate files the tool never writes). */
    document.querySelectorAll('iframe.embed-frame').forEach(function (f) {
      f.removeAttribute('scrolling');   /* scrolling="no" would block scroll — let the content scroll */
      var hideBar = function () {
        try {
          var d = f.contentDocument; if (!d || !d.head || d.getElementById('__hidebar__')) return;
          var st = d.createElement('style'); st.id = '__hidebar__';
          st.textContent = 'html{scrollbar-width:none!important;-ms-overflow-style:none!important}' +
            '::-webkit-scrollbar{width:0!important;height:0!important;display:none!important}';
          d.head.appendChild(st);
        } catch (e) {}
      };
      f.addEventListener('load', hideBar); hideBar();
    });

    function clean(s) { return (s || '').replace(/\s+/g, ' ').trim().replace(/^\d+\s*[••·]\s*/, ''); }
    /* child labels use sentence case — force the FIRST character uppercase so "change #4" and
       "Change #5" read consistently (keeps the rest as-is, so acronyms like "A/B" stay) */
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
    function trunc(s) { return s.length > 42 ? s.slice(0, 40).trim() + '…' : s; }
    function titleOf(p) {
      /* prefer the slide's OWN eyebrow (what the deck-narrative tool edits) over the data-nav-label
         override, so a stale/mismatched nav-label can't show a wrong child label after a tool Save. */
      var h = p.querySelector('.content-slidesection');
      if (h) { var hs = clean(h.textContent); if (hs) return cap(trunc(hs)); }
      var nl = p.getAttribute('data-nav-label');
      if (nl) return cap(nl);
      var d = p.querySelector('.divider-title');
      var t = p.querySelector('.content-title, .cvr-title, .cover-hero-title');
      var fp = p.querySelector('p');
      var s = h ? h.textContent : (d ? d.textContent : (t ? t.textContent : (fp ? fp.textContent : p.id)));
      s = clean(s);
      return cap(trunc(s)) || p.id;
    }

    /* group: new group at cover and at every divider panel */
    var groups = [], cur = null, gi = 0;
    panels.forEach(function (p, i) {
      if (!p.id) p.id = 'lnp-' + i;
      /* data-nav-skip: excluded from the nav entirely (not a group head, not a child);
         the current group continues across it (e.g. a sub-transition divider) */
      if (p.hasAttribute('data-nav-skip')) return;
      /* dl-excluded = parked/archived page (hidden from the deck) — keep it out of the nav too */
      if (p.classList.contains('dl-excluded')) return;
      /* a transition page is its own card. By default it does NOT get its own nav entry — the
         following page's nav item covers it. EXCEPTION: if the user added a label (an eyebrow, or
         a data-nav-label) to the transition, surface THAT label as a nav child so it shows up. */
      if (p.querySelector('.divider-page.transition, .transition-title')) {
        var tEy = p.querySelector('.content-slidesection');
        var tHasLabel = (tEy && clean(tEy.textContent)) || p.getAttribute('data-nav-label');
        if (!tHasLabel) return;           /* no label → skip, borrow the next page's entry */
        /* has label → fall through; it nests as a child of the current group (transitions carry
           .transition-title, not .divider-title, so they never start a new group below) */
      }
      var isCover = p.id === 'cover';
      /* a divider with data-nav-child nests under the current group instead of
         starting a new one (e.g. sub-pages folded into one parent section) */
      var isDivider = !!p.querySelector('.divider-title') && !p.hasAttribute('data-nav-child');
      if (isCover || isDivider || !cur) {
        cur = { head: p, isCover: isCover, isDivider: (isDivider || isCover), children: [] };
        groups.push(cur);
      } else {
        cur.children.push(p);
      }
    });

    function headLabel(g) {
      if (g.isCover) return 'Intro';
      /* SINGLE SOURCE OF TRUTH = the divider's own eyebrow (the exact text the deck-narrative tool edits),
         stripping a "Part NN · " prefix. We prefer this OVER data-nav-head so a stale override (which the
         tool keeps re-writing on Save) can never revert a renamed section in the nav. */
      var ey = g.head.querySelector('.content-slidesection');
      if (ey) { var es = clean(ey.textContent).replace(/^part\s+\d+\s*[·••∙\-]\s*/i, '').trim(); if (es) return es.length > 42 ? es.slice(0, 40).trim() + '…' : es; }
      /* fallbacks for dividers without an eyebrow */
      var nh = g.head.getAttribute('data-nav-head');
      if (nh) return nh;
      var dt = g.head.querySelector('.divider-title');
      if (dt) { var s = clean(dt.textContent); return s.length > 42 ? s.slice(0, 40).trim() + '…' : s; }
      return clean(g.head.getAttribute('data-group') || 'Section') || 'Section';
    }

    /* build markup */
    var html = '';
    var pidAlias = {};   /* panelId → the nav link's pid it maps to (for merged items) */
    groups.forEach(function (g, idx) {
      var num = ('0' + idx).slice(-2);
      var links = '';
      /* the head (cover/divider) is itself a clickable entry via the head row;
         list its sub-slides as children, collapsing consecutive same-label slides
         into one nav item (e.g. 4× "Business Tools" → one) */
      var lastLabel = null, lastPid = null;
      g.children.forEach(function (c) {
        var label = titleOf(c);
        if (label === lastLabel) { pidAlias[c.id] = lastPid; return; }
        links += '<a class="lnav-link" data-pid="' + c.id + '">' + label + '</a>';
        pidAlias[c.id] = c.id; lastPid = c.id; lastLabel = label;
      });
      html += '<div class="lnav-group" data-head="' + g.head.id + '">'
        + '<div class="lnav-head"><span class="lnav-gnum">' + num + '</span> ' + headLabel(g) + '</div>'
        + '<div class="lnav-sub">' + links + '</div></div>';
    });

    /* ── Keep the overview Agenda slide aligned with the section structure (Save-proof) ──
       The agenda lists the deck's sections; derive each row's title from the section label and
       its description from the section divider's title, so renaming a section in the tool keeps
       the agenda in sync automatically. Only runs when the row count matches the section count. */
    try {
      var secGroups = groups.filter(function (g) { return g.isDivider && !g.isCover; });
      var introPanels = groups[0] ? [groups[0].head].concat(groups[0].children) : [];
      var agList = null;
      introPanels.forEach(function (p) { if (!agList) { var a = p.querySelector('.agenda-list'); if (a) agList = a; } });
      if (agList) {
        var agRows = [].slice.call(agList.querySelectorAll('.agenda-row'));
        if (agRows.length === secGroups.length) {
          secGroups.forEach(function (g, i) {
            var t = agRows[i].querySelector('.ag-title');
            if (t) t.textContent = headLabel(g);
            var dsc = agRows[i].querySelector('.ag-desc'), dt = g.head.querySelector('.divider-title');
            if (dsc && dt) dsc.textContent = clean(dt.textContent);
          });
        }
      }
    } catch (e) {}

    /* project switcher (bottom) */
    var projects = [
      ['overview.html', 'Overview'], ['account-tool.html', 'Account Table'],
      ['api-setup-flow.html', 'API Setup Flow'], ['Broadcast-tool-and-system.html', 'Broadcast Tool'],
      ['bulk-reply-tool.html', 'Bulk Reply Inbox'], ['WhatsApp-Business-onboarding.html', 'WhatsApp Business Onboarding']
    ];
    var here = (location.pathname.split('/').pop() || '').toLowerCase();
    var curProj = null;
    var opts = projects.map(function (p) {
      var isCur = p[0].toLowerCase() === here; if (isCur) curProj = p[1];
      return '<a href="' + p[0] + '#cover"' + (isCur ? ' class="current"' : '') + '>' + p[1] + '</a>';
    }).join('');
    html += '<div class="lnav-proj" id="lnavProj">'
      + '<button class="lnav-proj-toggle" id="lnavProjToggle"><span class="pt-name">' + (curProj || 'Projects') + '</span>'
      + '<svg class="pt-chev" viewBox="0 0 20 20"><path d="M5 8l5 5 5-5"/></svg></button>'
      + '<div class="lnav-proj-menu">' + opts + '</div></div>';

    var nav = document.createElement('nav');
    nav.className = 'lnav'; nav.id = 'leftNav';
    nav.innerHTML = html;
    shell.insertBefore(nav, main);

    /* collapse toggle */
    var toggle = document.createElement('button');
    toggle.className = 'lnav-toggle'; toggle.id = 'lnavToggle';
    toggle.setAttribute('aria-label', 'Toggle navigation');
    toggle.innerHTML = '<svg viewBox="0 0 20 20"><path d="M12 5l-5 5 5 5"/></svg>';
    shell.appendChild(toggle);   /* inside .shell so .shell.lnav-collapsed .lnav-toggle svg (icon rotate) matches */
    toggle.addEventListener('click', function () { shell.classList.toggle('lnav-collapsed'); });

    /* project dropdown */
    var proj = document.getElementById('lnavProj');
    document.getElementById('lnavProjToggle').addEventListener('click', function (e) { e.stopPropagation(); proj.classList.toggle('open'); });
    document.addEventListener('click', function () { proj.classList.remove('open'); });

    /* click to scroll */
    var links = [].slice.call(nav.querySelectorAll('.lnav-link'));
    links.forEach(function (a) {
      a.addEventListener('click', function () {
        var p = document.getElementById(a.getAttribute('data-pid'));
        if (p) main.scrollTo({ top: p.offsetTop, behavior: 'instant' });
      });
    });
    var headEls = [].slice.call(nav.querySelectorAll('.lnav-group'));
    headEls.forEach(function (g) {
      g.querySelector('.lnav-head').addEventListener('click', function () {
        var p = document.getElementById(g.getAttribute('data-head'));
        if (p) main.scrollTo({ top: p.offsetTop, behavior: 'instant' });
      });
    });

    /* scroll-spy: highlight active link/head + open its group */
    var linkByPid = {}; links.forEach(function (a) { linkByPid[a.getAttribute('data-pid')] = a; });
    function activate(pid) {
      var apid = pidAlias[pid] || pid;
      links.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-pid') === apid); });
      headEls.forEach(function (g) {
        var head = g.getAttribute('data-head');
        var active = (head === pid) || g.querySelector('.lnav-link[data-pid="' + apid + '"]');
        g.classList.toggle('open', !!active);
        g.querySelector('.lnav-head').classList.toggle('is-active', head === pid);
      });
      /* broadcast the active slide to a parent frame (e.g. the mobile narrative view) so it can
         sync its talking-points panel. Harmless when not framed. */
      try { if (window.parent && window.parent !== window) window.parent.postMessage({ type: 'deckSlide', id: pid }, '*'); } catch (e) {}
    }
    /* let a parent frame drive the deck (prev/next in the mobile narrative view) */
    window.addEventListener('message', function (e) {
      var d = e.data || {}; if (d.type !== 'deckGo' || !d.id) return;
      var el = document.getElementById(d.id); if (el) main.scrollTo({ top: el.offsetTop, behavior: 'instant' });
    });
    /* presenter mode: the notes page (same browser) drives this deck window via BroadcastChannel,
       so you can share only this window and keep your notes private. */
    try {
      var presentCh = new BroadcastChannel('deck-present');
      presentCh.onmessage = function (e) {
        var d = e.data || {}; if (d.type !== 'deckGo' || !d.id) return;
        var el = document.getElementById(d.id); if (el) main.scrollTo({ top: el.offsetTop, behavior: 'instant' });
      };
    } catch (e) {}
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) activate(e.target.getAttribute('data-nav-active') || e.target.id); });
    }, { root: main, rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    /* observe non-skipped panels + any skipped panel that redirects its active state
       to another nav item via data-nav-active (e.g. a transition divider) */
    panels.forEach(function (p) { if (!p.hasAttribute('data-nav-skip') || p.hasAttribute('data-nav-active')) obs.observe(p); });

    /* ── metrics count-up — animate .bs-num when its panel scrolls into view,
       and split the trailing unit (%, ×, …) into .bs-unit so it renders smaller.
       Matches template.html #metrics; works for any deck panel with .bigstats. */
    function render(el, val, dec, suffix) {
      el.innerHTML = '<span class="bs-val">' + val.toFixed(dec) + '</span>' +
        (suffix ? '<span class="bs-unit">' + suffix + '</span>' : '');
    }
    panels.filter(function (p) { return p.querySelector('.bigstats'); }).forEach(function (panel) {
      var items = [].slice.call(panel.querySelectorAll('.bs-num')).map(function (el) {
        var m = el.textContent.trim().match(/^(\d+(?:\.\d+)?)(.*)$/);
        var o = { el: el, p: m ? { target: parseFloat(m[1]), suffix: m[2].trim(), dec: (m[1].split('.')[1] || '').length } : null };
        if (o.p) render(el, o.p.target, o.p.dec, o.p.suffix);   /* settle to final value (small unit) up front */
        return o;
      });
      var ran = false;
      function run() {
        if (ran) return; ran = true;
        items.forEach(function (o) {
          if (!o.p) return;
          var dur = 1100, t0 = null;
          requestAnimationFrame(function tick(now) {
            if (t0 === null) t0 = now;
            var k = Math.min((now - t0) / dur, 1); k = 1 - Math.pow(1 - k, 3);
            render(o.el, o.p.target * k, o.p.dec, o.p.suffix);
            if (k < 1) requestAnimationFrame(tick); else render(o.el, o.p.target, o.p.dec, o.p.suffix);
          });
        });
      }
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) run(); });
      }, { root: main, threshold: 0.5 }).observe(panel);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* ── paid-adoption-framework diagram slides, rendered HERE (deck-nav.js) so the deck-narrative
   tool can never revert them. Targeted by slide TITLE (stable across renumbering); reveal styles
   live in shared.css (.pa-* classes). Both files are never written by the tool = save-proof. ── */
(function () {
  function build() {
    var TB = 'background:rgba(29,29,31,0.08);border-radius:8px;padding:12px 8px;text-align:center;font-size:14px;font-weight:500;color:var(--ink);';
    var TASKS = ['Account setup','Inbox','Broadcast','Business verification','Catalog','Flow','Utility','Authentication','Add phone number','Profile upgrade','Messaging ads','Chatbot','Automation','Audience list','Calling','Template'];
    function head(cls) { return '<div' + (cls ? ' class="' + cls + '"' : '') + ' style="background:var(--accent);border-radius:8px;padding:12px 10px;text-align:center;color:#fff;"><div style="font-family:var(--mono);font-size:14px;font-weight:600;letter-spacing:0.5px;">Onboarding</div><div style="font-family:var(--font);font-size:12px;font-weight:500;color:rgba(255,255,255,0.85);line-height:1.3;">Send 1st message</div></div>'; }
    function grey(t, extra) { return '<div style="' + TB + (extra || '') + '">' + t + '</div>'; }
    function card(inner, pad) { return '<div style="flex:1;min-width:0;box-sizing:border-box;background:var(--surface);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:' + (pad || '48px 80px') + ';"><div style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:1040px;">' + inner + '</div></div>'; }
    function funnel() {
      function col(num, name, def, n, dim, extra) {
        var fade = dim ? 'opacity:0.25;' : '';   // fade the 80% / 9% side columns (number + box) so the middle Activation stage stands out
        var tiles = ''; for (var i = 0; i < n; i++) tiles += '<div style="background:rgba(29,29,31,0.08);border-radius:8px;height:40px;"></div>';
        tiles += (extra || '');
        return '<div style="flex:1;display:flex;flex-direction:column;gap:10px;">'
          + '<div style="font-family:var(--serif);font-size:44px;font-weight:600;color:var(--ink);line-height:1;letter-spacing:-0.03em;text-align:center;' + fade + '">' + num + '<span style="font-size:0.46em;">%</span></div>'
          + '<div style="background:var(--accent);border-radius:8px;padding:12px 10px;text-align:center;color:#fff;' + fade + '"><div style="font-family:var(--mono);font-size:14px;font-weight:600;letter-spacing:0.1px;">' + name + '</div><div style="font-family:var(--font);font-size:12px;font-weight:500;color:rgba(255,255,255,0.85);line-height:1.3;">' + def + '</div></div>'
          + (tiles ? '<div class="dgm-stack" style="display:flex;flex-direction:column;gap:10px;">' + tiles + '</div>' : '') + '</div>';
      }
      var arw = '<div style="align-self:flex-start;padding-top:70px;font-family:var(--mono);font-size:18px;color:var(--ink3);">&#8594;</div>';
      // just the % + header box per stage (no placeholder stacks); side stages faded so Activation stands out.
      var row = '<div class="dgm-row" style="display:flex;align-items:flex-start;gap:12px;width:100%;max-width:820px;">' + col('80','Sign up','Account, phone number creation',0) + arw + col('22','Onboarding','Send 1st message',0) + arw + col('9','Conversion','Spend 1st dollar',0) + '</div>';
      return '<div style="flex:1;min-width:0;box-sizing:border-box;background:var(--surface);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 60px;">' + row + '</div>';
    }
    function funnelTools() {
      function col(num, name, def, tiles, dim) {
        var fade = dim ? 'opacity:0.25;' : '';   // fade the 80% / 9% side columns so the middle Activation stage stands out
        return '<div style="flex:1;display:flex;flex-direction:column;gap:10px;">'
          + '<div style="font-family:var(--serif);font-size:44px;font-weight:600;color:var(--ink);line-height:1;letter-spacing:-0.03em;text-align:center;' + fade + '">' + num + '<span style="font-size:0.46em;">%</span></div>'
          + '<div style="background:var(--accent);border-radius:8px;padding:12px 10px;text-align:center;color:#fff;' + fade + '"><div style="font-family:var(--mono);font-size:14px;font-weight:600;letter-spacing:0.1px;">' + name + '</div><div style="font-family:var(--font);font-size:12px;font-weight:500;color:rgba(255,255,255,0.85);line-height:1.3;">' + def + '</div></div>'
          + '<div style="display:flex;flex-direction:column;gap:10px;">' + tiles + '</div></div>';
      }
      function blank(n) { var t = ''; for (var i = 0; i < n; i++) t += '<div style="background:rgba(29,29,31,0.08);border-radius:8px;height:40px;"></div>'; return t; }
      var labels = ['Account setup', 'Inbox', 'Broadcast', 'Business verification', 'Messaging ads', 'Chatbot', 'Audience list'];
      var mid = ''; for (var i = 0; i < labels.length; i++) mid += '<div style="background:rgba(29,29,31,0.08);border-radius:8px;min-height:40px;display:flex;align-items:center;justify-content:center;padding:6px 10px;font-size:13px;font-weight:500;color:var(--ink);text-align:center;line-height:1.2;">' + labels[i] + '</div>';
      mid += '<div style="text-align:center;font-size:13px;color:var(--ink3);">10+ tools</div>';
      var arw = '<div style="align-self:flex-start;padding-top:70px;font-family:var(--mono);font-size:18px;color:var(--ink3);">&#8594;</div>';
      var row = '<div class="dgm-row" style="display:flex;align-items:flex-start;gap:12px;width:100%;max-width:820px;">' + col('80', 'Sign up', 'Account, phone number creation', blank(2)) + arw + col('22', 'Onboarding', 'Send 1st message', mid) + arw + col('9', 'Conversion', 'Spend 1st dollar', blank(2)) + '</div>';
      return '<div style="flex:1;min-width:0;box-sizing:border-box;background:var(--surface);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 60px;">' + row + '</div>';
    }
    function grid16() {
      var cells = ''; for (var i = 0; i < TASKS.length; i++) cells += grey(TASKS[i]);
      return card(head('dgm-head') + '<div class="dgm-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">' + cells + '</div>');
    }
    function highlight() {
      var hl = { 0:'dgm-hl dgm-hl-red',1:'dgm-hl dgm-hl-green',2:'dgm-hl dgm-hl-green',3:'dgm-hl dgm-hl-red' };
      var cells = ''; for (var i = 0; i < TASKS.length; i++) cells += hl[i] ? '<div class="' + hl[i] + '" style="' + TB + '">' + TASKS[i] + '</div>' : grey(TASKS[i]);
      return card(head('') + '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">' + cells + '</div>');
    }
    function final4() {
      function tt(t) { return '<div style="flex:1;' + TB + '">' + t + '</div>'; }
      var arw = '<div class="dgm10-arw" style="display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:22px;color:var(--ink);overflow:hidden;flex-shrink:0;">&#8594;</div>';
      var top = '<div class="dgm10-top" style="display:flex;gap:8px;">' + tt('Account setup') + arw + tt('Inbox') + arw + tt('Broadcast') + arw + tt('Business verification') + '</div>';
      var rest = ''; for (var i = 4; i < TASKS.length; i++) rest += grey(TASKS[i]);
      var hd = '<div style="background:var(--accent);border-radius:8px;padding:12px 10px;text-align:center;color:#fff;"><div style="font-family:var(--mono);font-size:14px;font-weight:600;letter-spacing:0.5px;">Onboarding</div><div style="font-family:var(--font);font-size:12px;font-weight:500;color:rgba(255,255,255,0.85);line-height:1.3;">4-task completion</div></div>';
      var inner = '<div class="dgm10" style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:1040px;">' + hd + top + '<div class="dgm10-rest" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">' + rest + '</div></div>';
      return '<div style="flex:1;min-width:0;box-sizing:border-box;background:var(--surface);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 80px;">' + inner + '</div>';
    }
    return [
      { cls: 'pa-funnel', sub: 'dropped off',     html: funnel() },
      { cls: 'pa-grid',   sub: 'steps and paths', html: grid16() },
      { cls: 'pa-hl',     sub: 'what converts',   html: highlight() },
      { cls: 'pa-final',  sub: 'one journey',     html: final4() }
    ];
  }
  /* Re-apply label styling at runtime so the deck-narrative tool stripping the
     .desc-label-header class (e.g. "Finding" reverting to plain grey text) can't un-label
     it. A label = a SHORT, unpunctuated subtitle line immediately followed by a longer
     description line. Save-proof: runs on every load, the tool never touches this file. */
  function styleLabels() {
    [].forEach.call(document.querySelectorAll('.split-text'), function (st) {
      var ps = [].filter.call(st.children, function (c) { return c.classList && c.classList.contains('content-subtitle'); });
      for (var i = 0; i < ps.length; i++) {
        var p = ps[i];
        if (p.querySelector('.desc-label-header')) continue;
        var t = (p.textContent || '').trim();
        if (!t) continue;
        var next = ps[i + 1];
        var nt = next ? (next.textContent || '').trim() : '';
        var isShort = t.length <= 26 && t.split(/\s+/).length <= 4;
        var noEndPunct = !/[.,:;?!]$/.test(t);
        var longerNext = next && nt.length > 20 && nt.length > t.length && !next.querySelector('.desc-label-header');
        if (isShort && noEndPunct && longerNext) {
          p.innerHTML = '<b class="desc-label-header">' + t.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</b>';
        }
      }
    });
  }
  /* typo/grammar corrections re-applied every load, so a stale tool Save reverting the HTML
     text can't bring the typos back on the live deck (keyed on the exact typo string; a no-op
     once the text is corrected or edited further). */
  var TYPO_FIX = {
    'Big gap between sign-up to paid adoption.': 'Big gap from sign-up to paid adoption.',
    'What were blockers vs. driver to paid adoption?': 'What were blockers vs. drivers to paid adoption?',
    'Too many options for onboarding, led to many adoption paths.': 'Too many options for onboarding led to many adoption paths.',
    'User research showed 4 tasks that converts': 'User research showed 4 tasks that convert',
    'Recruited 12 businesses to 30-day user journey after sign-up, and compared successful vs. unsuccessful path.': 'Recruited 12 businesses to a 30-day user journey after sign-up, and compared successful vs. unsuccessful paths.',
    'Setup sequence and tool choice were the key. Successful users know easiest path to try tool and build trust vs. unsuccessful users started with the wrong one and got stuck.': 'Setup sequence and tool choice were key. Successful users knew the easiest path to try the tool and build trust, vs. unsuccessful users started with the wrong one and got stuck.',
    'Users need more guide to help them complete setup and explore tools, and most partners failed to resolve it.': 'Users need more guidance to help them complete setup and explore tools, and most partners failed to resolve it.',
    'Meta defined paid adoption journey, 4 tasks to complete on day one, to best drive adoption goal.': 'Meta defined a paid adoption journey, 4 tasks to complete on day one, to best drive the adoption goal.',
    '3 product directions to grow paid adoption, but which one first?': '4 product directions to grow paid adoption, but which has the most leverage?'
  };
  function applyTypoFix() {
    [].forEach.call(document.querySelectorAll('.content-title, .content-subtitle'), function (el) {
      var t = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (TYPO_FIX[t]) el.textContent = TYPO_FIX[t];
    });
  }
  function mount() {
    styleLabels();
    applyTypoFix();
    /* remove empty paste-artifact <p>s in split-text — an empty <p> between the title and the
       subtitle breaks the .content-title + .content-subtitle adjacency (and its spacing). */
    [].forEach.call(document.querySelectorAll('.split-text > p'), function (p) {
      if (/content-(title|subtitle|desc)/.test(p.className)) return;
      if (!p.textContent.trim() && !p.querySelector('img,iframe,video')) p.remove();
    });
    /* drop the "View HTML" subtitle link (removed per request; re-stripped here so a tool revert can't restore it) */
    [].forEach.call(document.querySelectorAll('.content-subtitle'), function (el) { if ((el.textContent || '').trim() === 'View HTML') el.remove(); });
    /* cover title: "Paid Adoption" on line 1, dimmed "Framework" on line 2. The tool flattens the
       spans to "Paid AdoptionFramework" on Save — restore the structure here (only when flattened). */
    var ct = document.querySelector('#cover .cvr-title');
    if (ct && !ct.querySelector('.g') && ct.textContent.replace(/\s+/g, '') === 'PaidAdoptionFramework') {
      ct.innerHTML = '<span class="w">Paid Adoption</span><span class="g">Framework</span>';
    }
    /* MVP banner: relabel "Scaled" → "Spending", and make the Onboarding/Spending endpoint
       pills + the connector arrows dark (match the middle task pills). Save-proof. */
    var bb = document.querySelector('.s10-banner-box');
    if (bb) {
      [].forEach.call(bb.querySelectorAll('div'), function (d) {
        if (d.children.length) return;
        if (d.textContent.trim() === 'Scaled') d.textContent = 'Spending';
        if (d.textContent.trim() === 'Onboarding') d.textContent = 'Sign up';
        if (/rgba\(0,\s*0,\s*0,\s*0?\.05\)/.test(d.getAttribute('style') || '')) { d.style.color = 'var(--ink)'; }
      });
      [].forEach.call(bb.querySelectorAll('svg[stroke]'), function (sv) { sv.setAttribute('stroke', 'var(--ink)'); });
    }
    /* rename WhatsApp task labels across every inline diagram (grid/highlight/final reveal variants,
       the MVP flow banner, etc.) to match the injected diagrams. Save-proof; keyed on exact text so
       each label renames exactly once (no chaining). */
    [].forEach.call(document.querySelectorAll('.split-img div, .split-img span, .split-img text, .s10-banner-box div'), function (el) {
      if (el.children.length) return;
      var t = (el.textContent || '').trim();
      if (t === 'Inbox') el.textContent = 'Calling';
      else if (t === 'Service message') el.textContent = 'Inbox';
      else if (t === 'Marketing message') el.textContent = 'Broadcast';
    });
    /* "Spending" → "Conversion" on leaf labels (SVG journey-map headers + before/after pills), deck-wide. Save-proof. */
    [].forEach.call(document.querySelectorAll('svg text, div, span, p'), function (t) { if (!t.children.length && (t.textContent || '').trim() === 'Spending') t.textContent = 'Conversion'; });
    /* Global phrase renames across any text (titles, agenda, nav labels). Save-proof — the tool
       reverts the HTML, so re-apply on every load via a text-node walk (no markup touched). */
    (function () {
      var MAP = [['Day 1 adoption guide', 'Business onboarding guide'], ['Account table with insight', 'Partner insights tool'], [', for end businesses', ''], [', for partners', '']];
      try {
        var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), nodes = [], n;
        while ((n = w.nextNode())) { for (var i = 0; i < MAP.length; i++) { if (n.nodeValue.indexOf(MAP[i][0]) >= 0) { nodes.push(n); break; } } }
        nodes.forEach(function (nd) { MAP.forEach(function (p) { nd.nodeValue = nd.nodeValue.split(p[0]).join(p[1]); }); });
      } catch (e) {}
    })();
    /* slide-16 two product-idea captions. Save-proof — the raw sub-<p> reverts via the tool. */
    (function () {
      var B = '<b style="color:var(--accent);font-weight:600;">';
      [].forEach.call(document.querySelectorAll('p'), function (p) {
        var t = (p.textContent || '').trim();
        if (/^Help end businesses|^Guides /.test(t)) p.innerHTML = 'Guides ' + B + '500k+</b> businesses through 4 tasks on day one';
        else if (/^Partners to|^Enables /.test(t)) p.innerHTML = 'Enables ' + B + '800+</b> partners to track 4-task completion of their clients';
      });
    })();
    /* Bold the lead sentence of the Finding #1 / #2 subtitles (e.g. "Finding #1: Activation is the
       blocker."). Save-proof; skips any subtitle already wrapped. */
    [].forEach.call(document.querySelectorAll('.content-subtitle'), function (p) {
      var html = p.innerHTML;
      if (html.charAt(0) === '<') return;
      var m = html.match(/^(Finding #[12]:[^.]*\.)/);
      if (m) p.innerHTML = '<strong>' + m[1] + '</strong>' + html.slice(m[1].length);
    });
    /* Keep the Tool-gap subtitle prose consistent with the renamed funnel stage
       (Activation → Onboarding). Save-proof — content-subtitles revert via the tool. */
    [].forEach.call(document.querySelectorAll('.content-subtitle'), function (p) {
      if (p.innerHTML.indexOf('Activation was the blocker') >= 0) p.innerHTML = p.innerHTML.replace('Activation was the blocker', 'Onboarding was the blocker');
    });
    /* slide-12 transition-sub: bold "12 businesses" and reword/bold the "30-day journey". Save-proof. */
    [].forEach.call(document.querySelectorAll('.transition-sub'), function (p) {
      if (p.innerHTML.indexOf('12 businesses') < 0) return;
      p.innerHTML = p.innerHTML
        .replace('12 businesses', '<strong style="color:inherit;font-weight:600">12 businesses</strong>')
        .replace('30-day journey', '<strong style="color:inherit;font-weight:600">30-day journey</strong>');
    });
    /* Bold the lead LABEL before a colon in subtitles written as "Label: detail" (e.g.
       "Demand is real: 4 of 6 dropped users asked for step-by-step guidance."). Save-proof;
       skips subtitles already wrapped (e.g. the Finding ones above). */
    [].forEach.call(document.querySelectorAll('.content-subtitle, .content-desc'), function (p) {
      var html = p.innerHTML;
      if (html.charAt(0) === '<') return;
      var m = html.match(/^([^:<>\n]{2,42}:)\s/);
      if (m) p.innerHTML = '<strong style="color:inherit;font-weight:600">' + m[1] + '</strong>' + html.slice(m[1].length);
    });
    /* Agenda slide (slide-3): use the project name as the title instead of the default "What's inside".
       Save-proof; guarded on the default text, so renaming it in the deck-narrative tool still sticks. */
    [].forEach.call(document.querySelectorAll('.content-title'), function (t) {
      if (/^what.?s inside$/i.test(t.textContent.trim())) t.textContent = 'Defined Onboarding for WhatsApp Business';
    });
    /* Meta iRev stat: $43M headline (small /year unit) over the 0.015% sub-line. Save-proof —
       the bigstat/metrics slide is read-only in the tool, so direct HTML edits always revert. */
    [].forEach.call(document.querySelectorAll('.bigstat'), function (st) {
      var lab = st.querySelector('.bs-label');
      if (!lab || lab.textContent.trim() !== 'Meta iRev') return;
      var num = st.querySelector('.bs-num'), goal = st.querySelector('.bs-goal');
      if (num) num.innerHTML = '43M';
      if (goal) goal.textContent = '0.015% of Meta iRev claimed';
      lab.textContent = 'Annual incremental revenue';
    });
    /* "Ended the funnel regression": show the 3-year conversion trend 11% → 9% → 12% (2023/24/25)
       as an arrow row, replacing the stat grid. Save-proof — the bigstat slide reverts via the tool. */
    [].forEach.call(document.querySelectorAll('section.panel.pa-trend'), function (sec) {   // tagged by stable original id (slide-51) — survives title edits + tool reverts
      var bs = sec.querySelector('.bigstats');
      if (!bs) return;
      var YEARS = [['11', '2023'], ['9', '2024'], ['12', '2025']];
      // thin line arrow between data points
      // arrow that STRETCHES to fill the gap: a flexible line + a fixed arrowhead (no distortion)
      var arw = '<div style="flex:1 1 auto;align-self:center;display:flex;align-items:center;min-width:80px;margin:0 8px;"><div style="flex:1;height:1.1px;background:var(--ink3);"></div><svg width="8" height="14" viewBox="0 0 8 14" fill="none" stroke="var(--ink3)" stroke-width="1.1" style="margin-left:-1px;flex:0 0 auto;"><path d="M1 1l6 6-6 6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
      var cols = YEARS.map(function (y) {   // left-aligned, 184px to match slide-29
        return '<div class="bigstat" style="align-items:flex-start;text-align:left;">'
          + '<div class="bs-num" style="font-size:184px;">' + y[0] + '<span class="bs-unit">%</span></div>'
          + '<div class="bs-label" style="margin-top:-4px;">Conversion</div>'
          + '<div class="bs-goal">In ' + y[1] + '</div></div>';   // mono sub, same style as slide-29's "Goal 5%"
      });
      bs.className = 'bigstats';   // flex:1 + min-height:0 → same vertical placement as slide-29; space-between = left-aligned spread
      bs.setAttribute('style', 'flex:1;min-height:0;display:flex;align-items:center;justify-content:space-between;gap:24px;margin-top:40px;');
      bs.innerHTML = cols[0] + arw + cols[1] + arw + cols[2];
    });
    /* roadmap (slide-19): tighten the vertical gap between the task-bar rows (58px → 49px row
       pitch, i.e. ~8px gap for the 41px bars). Idempotent; only the labelled task bars. */
    [].forEach.call(document.querySelectorAll('.rm-tasks > div'), function (d) {
      var st = d.getAttribute('style') || '';
      if (!/padding:\s*16px/.test(st)) return;
      var m = /top:\s*([\d.]+)px/.exec(st);
      if (m) d.style.top = (Math.round(parseFloat(m[1]) / 58) * 49) + 'px';
      d.style.height = '41px'; d.style.boxSizing = 'border-box';   /* match the Day 1 guide phasebar */
    });
    /* Page IA switcher — save-proof fixups (the deck-narrative tool reverts the HTML on Save):
       (a) legacy: if the old 4 options survive, collapse to Layout #2 + Grouping #2 renamed;
       (b) point the "Opinionated path" option's embed at activation-guide-opinionated.html.
       Runs BEFORE the "land on first option" pass so the iframe follows the rewritten onclick. */
    [].forEach.call(document.querySelectorAll('.tool-menu'), function (tm) {
      var byName = {};
      [].forEach.call(tm.querySelectorAll('.tm-item'), function (it) { var n = it.querySelector('.tm-name'); if (n) byName[n.textContent.trim()] = it; });
      if (byName['Layout #1'] && byName['Layout #2'] && byName['Grouping #1'] && byName['Grouping #2']) {
        byName['Layout #1'].remove(); byName['Grouping #1'].remove();
        var l2 = byName['Layout #2'], ln = l2.querySelector('.tm-name'), ls = l2.querySelector('.tm-sub');
        if (ln) ln.textContent = 'Opinionated path';
        if (ls) ls.textContent = 'One guided path — fewer choices, best for new users and future task scale.';
        var g2 = byName['Grouping #2'], gn = g2.querySelector('.tm-name'), gs = g2.querySelector('.tm-sub');
        if (gn) gn.textContent = 'Flexible path';
        if (gs) gs.textContent = 'Multiple options per task — more control for experienced users, but adds decision fatigue for new ones.';
        byName['Opinionated path'] = l2;
      }
      var op = byName['Opinionated path'];
      if (op) {
        var oc = op.getAttribute('onclick') || '';
        op.setAttribute('onclick', oc.replace(/activation-guide(?:-\w+)?\.html/, 'activation-guide-opinionated.html'));
      }
    });
    /* Partner-tool switcher: drop the "Dashboard" option (keyed on its unique embed file). Save-proof;
       runs before the "land on first" pass so the remaining first option leads. */
    [].forEach.call(document.querySelectorAll('.tool-menu .tm-item'), function (it) {
      if ((it.getAttribute('onclick') || '').indexOf('client-insight-dashboard.html') >= 0) it.remove();
    });
    /* switcher: always land on the FIRST option (active + its embed). The first option is the
       default — reorder in the deck-narrative tool to change which option leads. Save-proof. */
    [].forEach.call(document.querySelectorAll('.tool-menu'), function (tm) {
      var items = tm.querySelectorAll('.tm-item');
      if (!items.length) return;
      [].forEach.call(items, function (a, i) { a.classList.toggle('active', i === 0); });
      var fm = /\(this,\s*'([^']*)'/.exec(items[0].getAttribute('onclick') || '');
      var cont = tm.closest('.panel-inner'), ifr = cont && cont.querySelector('iframe');
      if (ifr && fm) {
        var src = ifr.getAttribute('src') || '', h = src.indexOf('#'), hash = h >= 0 ? src.slice(h) : '', base = h >= 0 ? src.slice(0, h) : src, dir = base.slice(0, base.lastIndexOf('/') + 1);
        ifr.setAttribute('src', dir + fm[1] + hash);
      }
    });
    /* Questions transition slide: re-add the supporting note below the questions. The tool
       reverts HTML edits, so inject it here — save-proof, idempotent. */
    [].forEach.call(document.querySelectorAll('.transition-title'), function (tt) {
      if (!/Questions:/i.test(tt.textContent)) return;
      var host = tt.parentNode;
      if (!host || host.querySelector('.transition-sub')) return;
      var p = document.createElement('p');
      p.className = 'transition-sub';
      p.innerHTML = '<b>Why validate before building:</b> 10+ past launches failed by building on assumptions. We needed real user evidence to get partner teams aligned.';
      host.appendChild(p);
    });
    var specs = build();
    var panels = document.querySelectorAll('section.panel');
    specs.forEach(function (spec) {
      /* primary: the stable tag added by the renumber step (keyed on original id).
         fallback: a broad title substring, only if the tag is somehow absent. */
      var slide = document.querySelector('section.panel.' + spec.cls);
      if (!slide) {
        for (var i = 0; i < panels.length; i++) {
          var t = panels[i].querySelector('.content-title');
          if (t && t.textContent.indexOf(spec.sub) >= 0) { slide = panels[i]; break; }
        }
      }
      if (!slide) return;
      var si = slide.querySelector('.split-img');
      if (!si) return;
      si.setAttribute('style', 'background:transparent;border:none;display:flex;align-items:stretch;');
      si.innerHTML = spec.html;
      slide.classList.add('pa-dgm'); slide.classList.add(spec.cls);
    });
    /* pa-explore: the "3 product directions" slide → split-top-img + a comparison table
       (research method × the 4 scope dimensions). That slide uses .split-top + .bullet-right
       (no .split-img), so the generic injector above skips it. Keyed on the pa-explore tag from
       the renumber step; save-proof (the tool reverts the HTML, never this file). Idempotent. */
    function injectXP(sel, impacts, hlIdx) {
      [].forEach.call(document.querySelectorAll(sel), function (slide) {
        var wrap = slide.querySelector('.split-top, .split-top-img, .split-top-tab');
        if (!wrap || wrap.querySelector('.pa-xp')) return;
        wrap.className = 'split-top-img';
        var old = wrap.querySelector('.bullet-right, .split-img'); if (old) old.remove();
        var ROWS = [
          ['01', 'Feature gap',   'Is a needed feature missing?',         [1, 1, 1, 1], 'Large'],
          ['02', 'Awareness gap', 'Are users unaware it exists?',         [0, 1, 0, 1], 'Small'],
          ['03', 'Step gap',      'Do users drop off at one specific step?', [1, 1, 0, 1], 'Medium'],
          ['04', 'Journey gap',   'Do users drop off across many steps?',  [1, 1, 0, 0], 'Medium']
        ];
        function dot(on) { return '<td class="pa-xp-c"><i class="pa-xp-dot' + (on ? ' on' : '') + '"></i></td>'; }
        var body = ROWS.map(function (r, i) {
          return '<tr' + (i === hlIdx ? ' class="pa-xp-hl"' : '') + '><th class="pa-xp-dir"><div class="pa-xp-name">' + r[1] + '</div><div class="pa-xp-desc">' + r[2] + '</div></th>'
            + '<td class="pa-xp-size">' + r[4] + '</td>' + r[3].map(dot).join('')
            + '<td class="pa-xp-impact">' + impacts[i] + '</td>'
            + '</tr>';
        }).join('');
        var si = document.createElement('div');
        si.className = 'split-img pa-xp-wrap';
        si.innerHTML = '<table class="pa-xp"><thead><tr>'
          + '<th class="pa-xp-dir">Direction</th>'
          + '<th class="pa-xp-size">Scope</th>'
          + '<th class="pa-xp-c">Build</th><th class="pa-xp-c">Design</th><th class="pa-xp-c">Pricing</th><th class="pa-xp-c">Partner Impl.</th>'
          + '<th class="pa-xp-impact">Impact</th>'
          + '</tr></thead><tbody>' + body + '</tbody></table>';
        wrap.appendChild(si);
        slide.classList.add('pa-dgm');   /* observed below → toggles pa-in → highlight bg fades in */
      });
    }
    injectXP('section.panel.pa-explore', ['Unknown', 'Unknown', 'Unknown', 'Unknown'], -1);
    injectXP('section.panel.pa-explore2', ['Low', 'Low', 'Low', 'High'], 3);
    if (!window.IntersectionObserver) return;
    var main = document.getElementById('main') || document.querySelector('.main') || null;
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle('pa-in', e.isIntersecting && e.intersectionRatio > 0.35); });
    }, { root: main, threshold: [0, 0.4] });
    document.querySelectorAll('.pa-dgm').forEach(function (el) { obs.observe(el); });
  }
  window.__paDgmMount = mount;
  if (!/whatsapp-business-onboarding/i.test(location.pathname)) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();


/* ── overview.html ONLY: slide-3a "day-1 tasks" 3-phase animated diagram.
   (1) show the 16-task grid → (2) highlight the top 4 with a solid border →
   (3) collapse the other 12 and reveal a "4 tasks to complete on day one" header.
   Save-proof: injected here (not in overview.html); phase CSS = shared.css .pa-ov rules. ── */
(function () {
  if (!/overview/i.test(location.pathname)) return;
  function build() {
    var TB = 'background:rgba(29,29,31,0.08);border-radius:8px;padding:12px 8px;text-align:center;font-size:14px;font-weight:500;color:var(--ink);';
    var TASKS = ['Account setup','Inbox','Broadcast','Business verification','Catalog','Flow','Utility','Authentication','Add phone number','Profile upgrade','Messaging ads','Chatbot','Automation','Audience list','Calling','Template'];
    function tile(t, cls) { return '<div' + (cls ? ' class="' + cls + '"' : '') + ' style="flex:1;' + TB + '">' + t + '</div>'; }
    var head = '<div class="ov-head" style="position:relative;background:var(--accent);border-radius:8px;padding:14px 10px;text-align:center;color:#fff;font-family:var(--mono);font-size:14px;font-weight:600;letter-spacing:0.5px;">'
      + '<div class="ov-head-a">16 tools, competing priorities for adoption</div>'
      + '<div class="ov-head-b" style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;">4 tasks, day one to activate</div>'
      + '</div>';
    var arw = '<div class="ov-arw" style="display:flex;align-items:center;justify-content:center;font-family:var(--mono);font-size:22px;color:var(--ink);overflow:hidden;flex-shrink:0;">&#8594;</div>';
    var tt = TASKS.slice(0, 4).map(function (t) { return tile(t, 'ov-tile'); });
    var top = '<div class="ov-top" style="display:flex;gap:8px;">' + tt[0] + arw + tt[1] + arw + tt[2] + arw + tt[3] + '</div>';
    var rest = '<div class="ov-rest" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;">' + TASKS.slice(4).map(function (t) { return '<div style="' + TB + '">' + t + '</div>'; }).join('') + '</div>';
    var inner = '<div class="ov-dgm" style="display:flex;flex-direction:column;gap:8px;width:100%;max-width:1040px;">' + head + top + rest + '</div>';
    return '<div class="split-img" style="background:transparent;border:none;display:flex;align-items:stretch;"><div style="flex:1;min-width:0;box-sizing:border-box;background:var(--surface);border-radius:20px;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:48px 80px;">' + inner + '</div></div>';
  }
  function mount() {
    var sec = document.getElementById('slide-3a');
    if (!sec) return;
    var si = sec.querySelector('.split-img');
    if (si) si.outerHTML = build();
    sec.classList.add('pa-ov');
    function play() {
      clearTimeout(sec.__t2); clearTimeout(sec.__t3);
      sec.classList.add('ov-noanim'); sec.classList.remove('ov-ph2', 'ov-ph3');  // reset to phase 1 instantly
      void sec.offsetWidth;                                                       // flush (no reverse animation)
      sec.classList.remove('ov-noanim'); sec.classList.add('pa-in');
      sec.__t2 = setTimeout(function () { sec.classList.add('ov-ph2'); }, 1200);  // phase 2: highlight 4
      sec.__t3 = setTimeout(function () { sec.classList.add('ov-ph3'); }, 2000);  // phase 3: collapse + arrows
    }
    function reset() { clearTimeout(sec.__t2); clearTimeout(sec.__t3); sec.classList.remove('pa-in', 'ov-ph2', 'ov-ph3'); }
    var dgm = sec.querySelector('.split-img');                                    // click the diagram to replay
    if (dgm) { dgm.style.cursor = 'pointer'; dgm.title = 'Click to replay'; dgm.addEventListener('click', play); }
    if (!window.IntersectionObserver) { play(); return; }
    var main = document.getElementById('main') || document.querySelector('.main') || null, shown = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var vis = e.isIntersecting && e.intersectionRatio > 0.35;
        if (vis && !shown) { shown = true; play(); }
        else if (!vis && shown) { shown = false; reset(); }
      });
    }, { root: main, threshold: [0, 0.4] }).observe(sec);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();

/* ── slide-11 (pa-morph): starts as slide-10's full funnel, then animates:
   p1 fade out the 80% / 9% columns + arrows → p2 collapse them so Activation widens to full →
   p3 the 16-tool grid drops in below and Activation moves up. Save-proof; replays on scroll-in. ── */
(function () {
  if (!/whatsapp-business-onboarding/i.test(location.pathname)) return;
  function morphHTML() {
    /* classes only — NO inline layout styles, so the pm-p1/p2/p3 phase rules in shared.css can
       override flex/gap/width (inline styles would win over the cascade and break the collapse). */
    var TASKS = ['Account setup', 'Inbox', 'Broadcast', 'Business verification', 'Catalog', 'Flow', 'Utility', 'Authentication', 'Add phone number', 'Profile upgrade', 'Messaging ads', 'Chatbot', 'Automation', 'Audience list', 'Calling', 'Template'];
    function boxEl(t, s) { return '<div class="pm-box"><div class="pm-box-t">' + t + '</div><div class="pm-box-s">' + s + '</div></div>'; }
    function numEl(n, mid) { return '<div class="pm-num' + (mid ? ' pm-num-mid' : '') + '">' + n + '<span>%</span></div>'; }
    function side(n, t, s) { return '<div class="pm-col pm-side">' + numEl(n) + boxEl(t, s) + '</div>'; }
    var mid = '<div class="pm-col pm-mid">' + numEl('22', true) + boxEl('Onboarding', 'Send 1st message') + '</div>';
    var arw = '<div class="pm-arw">&#8594;</div>';
    var tiles = ''; for (var i = 0; i < TASKS.length; i++) tiles += '<div class="pm-tile">' + TASKS[i] + '</div>';
    var row = '<div class="pm-row">' + side('80', 'Sign up', 'Account, phone number creation') + arw + mid + arw + side('9', 'Conversion', 'Spend 1st dollar') + '</div>';
    return '<div class="split-img pm-split"><div class="pm-card"><div class="pm-wrap">' + row + '<div class="pm-grid">' + tiles + '</div></div></div></div>';
  }
  function mount() {
    var sec = document.querySelector('section.panel.pa-morph');
    if (!sec) return;
    var si = sec.querySelector('.split-img');
    if (si) si.outerHTML = morphHTML();
    function play() {
      clearTimeout(sec.__m1); clearTimeout(sec.__m2); clearTimeout(sec.__m3);
      sec.classList.add('pm-noanim'); sec.classList.remove('pm-p1', 'pm-p2', 'pm-p3');
      void sec.offsetWidth;                                   // flush so the reset snaps (no reverse anim)
      sec.classList.remove('pm-noanim');
      sec.__m1 = setTimeout(function () { sec.classList.add('pm-p1'); }, 800);   // step 1: fade out 80% / 9% + arrows
      sec.__m2 = setTimeout(function () { sec.classList.add('pm-p2'); }, 1500);  // step 2: collapse them → Activation widens
      sec.__m3 = setTimeout(function () { sec.classList.add('pm-p3'); }, 2300);  // step 3: grid drops in, Activation moves up
    }
    function reset() { clearTimeout(sec.__m1); clearTimeout(sec.__m2); clearTimeout(sec.__m3); sec.classList.remove('pm-p1', 'pm-p2', 'pm-p3'); }
    var dgm = sec.querySelector('.split-img');
    if (dgm) { dgm.style.cursor = 'pointer'; dgm.title = 'Click to replay'; dgm.addEventListener('click', play); }
    if (!window.IntersectionObserver) { sec.classList.add('pm-p1', 'pm-p2', 'pm-p3'); return; }
    var main = document.getElementById('main') || document.querySelector('.main') || null, shown = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var vis = e.isIntersecting && e.intersectionRatio > 0.35;
        if (vis && !shown) { shown = true; play(); }
        else if (!vis && shown) { shown = false; reset(); }
      });
    }, { root: main, threshold: [0, 0.4] }).observe(sec);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
