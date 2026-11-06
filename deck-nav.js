/* ── Shared pinned grouped left nav (matches template.html) ───────────────────
   Builds a collapsible, grouped, scroll-spy left nav from the deck's own
   .panel sections — grouped by the cover + each section divider (.divider-title).
   Styling lives in shared.css (.lnav …). Include once per deck:
     <script src="deck-nav.js"></script>
----------------------------------------------------------------------------- */
(function () {
  function init() {
    var shell = document.querySelector('.shell');
    var main = document.getElementById('main') || document.querySelector('.main');
    if (!shell || !main) return;
    var panels = [].slice.call(document.querySelectorAll('.panel'));
    if (!panels.length) return;

    /* disable the legacy navs (hover edge-nav + hidden side) */
    ['edgeNav'].forEach(function (id) { var e = document.getElementById(id); if (e) e.style.display = 'none'; });
    document.querySelectorAll('.edge-nav, .edge-nav-zone, .side').forEach(function (e) { e.style.display = 'none'; });

    /* hide embedded-prototype scrollbars (content is scaled to fit the container) */
    document.querySelectorAll('iframe.embed-frame:not([data-scroll])').forEach(function (f) { f.setAttribute('scrolling', 'no'); });

    function clean(s) { return (s || '').replace(/\s+/g, ' ').trim().replace(/^\d+\s*[••·]\s*/, ''); }
    function titleOf(p) {
      var nl = p.getAttribute('data-nav-label');
      if (nl) return nl;
      var h = p.querySelector('.content-slidesection');
      var d = p.querySelector('.divider-title');
      var t = p.querySelector('.content-title, .cvr-title, .cover-hero-title');
      var fp = p.querySelector('p');
      var s = h ? h.textContent : (d ? d.textContent : (t ? t.textContent : (fp ? fp.textContent : p.id)));
      s = clean(s);
      return s.length > 42 ? s.slice(0, 40).trim() + '…' : (s || p.id);
    }

    /* group: new group at cover and at every divider panel */
    var groups = [], cur = null, gi = 0;
    panels.forEach(function (p, i) {
      if (!p.id) p.id = 'lnp-' + i;
      /* data-nav-skip: excluded from the nav entirely (not a group head, not a child);
         the current group continues across it (e.g. a sub-transition divider) */
      if (p.hasAttribute('data-nav-skip')) return;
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
      var nh = g.head.getAttribute('data-nav-head');
      if (nh) return nh;
      if (g.isCover) return 'Intro';
      /* use the divider TITLE (not the "Part NN ·" eyebrow, which titleOf would prefer) */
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

    /* project switcher (bottom) */
    var projects = [
      ['overview.html', 'Overview'], ['account-tool.html', 'Account Table'],
      ['api-setup-flow.html', 'API Setup Flow'], ['Broadcast-tool-and-system.html', 'Broadcast Tool'],
      ['bulk-reply-tool.html', 'Bulk Reply Inbox'], ['paid-adoption-framework.html', 'Paid Adoption Framework']
    ];
    var here = (location.pathname.split('/').pop() || '').toLowerCase();
    var curProj = null;
    var opts = projects.map(function (p) {
      var isCur = p[0].toLowerCase() === here; if (isCur) curProj = p[1];
      return '<a href="' + p[0] + '"' + (isCur ? ' class="current"' : '') + '>' + p[1] + '</a>';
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
    }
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
