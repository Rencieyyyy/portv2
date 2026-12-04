(function () {
  var anchor = document.getElementById('welcomeBubble');

  /* ---------- Sound (synthesized, no audio files needed) ---------- */
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, muted = false;
  try { muted = localStorage.getItem('devcieyyy-sound') === 'off'; } catch (e) {}

  function audio() {
    if (!AC) return null;
    if (!ctx) { try { ctx = new AC(); } catch (e) { return null; } }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function blip(f1, f2, dur, vol, type) {
    if (muted) return;
    var c = audio();
    if (!c || c.state !== 'running') return; // browser blocks sound until the first click/tap
    var t = c.currentTime, o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + dur + 0.02);
  }
  var lastHover = 0;
  function hoverSound() {
    var n = Date.now();
    if (n - lastHover < 70) return;
    lastHover = n;
    blip(700, 980, 0.07, 0.05, 'sine');
  }
  function clickSound() {
    blip(420, 260, 0.09, 0.09, 'triangle');
    setTimeout(function () { blip(640, 900, 0.08, 0.06, 'sine'); }, 55);
  }

  // Mouse passes over any link/button -> soft tick. Press -> click.
  var INTERACTIVE = 'a, button, [role="button"], .work, .design-card, .gear-card, .proj-row';
  var lastEl = null;
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    var el = e.target.closest && e.target.closest(INTERACTIVE);
    if (el && el !== lastEl) hoverSound();
    lastEl = el || null;
  });
  document.addEventListener('pointerdown', function (e) {
    audio(); // first press unlocks sound for the rest of the visit
    var el = e.target.closest && e.target.closest(INTERACTIVE);
    if (el && !el.classList.contains('sound-toggle')) clickSound();
  });

  // The sound button replaces the first (left) icon of the dark/light pill in the sidebar
  var ICON_ON  = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';
  var ICON_OFF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
  var soundBtn = null;

  function paintSound() {
    if (!soundBtn) return;
    soundBtn.innerHTML = '<span class="sound-icon">' + (muted ? ICON_OFF : ICON_ON) + '</span>';
    soundBtn.setAttribute('aria-label', muted ? 'Turn sound on' : 'Turn sound off');
    soundBtn.setAttribute('aria-pressed', String(!muted));
    soundBtn.title = muted ? 'Sound off' : 'Sound on';
  }
  function wireSound(btn) {
    soundBtn = btn;
    btn.type = 'button';
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      muted = !muted;
      try { localStorage.setItem('devcieyyy-sound', muted ? 'off' : 'on'); } catch (err) {}
      paintSound();
      if (!muted) clickSound();
    });
    paintSound();
  }

  // Finds the container that holds the 3 theme options (system / light / dark)
  function findPill(root) {
    var all = root.querySelectorAll('*');
    for (var i = 0; i < all.length; i++) {
      var el = all[i], kids = el.children;
      if (kids.length >= 3 && kids.length <= 4) {
        var ok = true;
        for (var k = 0; k < kids.length; k++) {
          if (!(kids[k].tagName === 'BUTTON' || kids[k].getAttribute('role'))) { ok = false; break; }
        }
        if (ok) return el;
      }
    }
    return null;
  }

  function hideEl(el) {
    el.setAttribute('data-sys-hidden', '1');
    el.style.setProperty('display', 'none', 'important');
    el.setAttribute('aria-hidden', 'true');
    el.setAttribute('tabindex', '-1');
  }

  function mountPill() {
    var footer = document.querySelector('.sidebar-footer') || document.querySelector('.sidebar');
    if (!footer) return false;
    var pill = findPill(footer);
    if (!pill) return false;

    // remove any fallback sound button that ended up outside the pill
    [].slice.call(footer.querySelectorAll('.sound-toggle')).forEach(function (b) {
      if (!pill.contains(b)) b.parentNode.removeChild(b);
    });

    var mine = pill.querySelector('.sound-toggle');
    var kids = [].slice.call(pill.children).filter(function (c) { return !c.classList.contains('sound-toggle'); });
    var sys = kids[0];                                   // the original left icon: never show it

    if (!mine && sys) {
      var btn = sys.cloneNode(false);
      btn.className = (sys.className || '')
        .replace(/\b(is-)?(active|selected|checked|current|on)\b/g, '').replace(/\s+/g, ' ').trim() + ' sound-toggle';
      [].slice.call(btn.attributes).forEach(function (a) {
        if (/^data-/.test(a.name) || /^aria-(checked|pressed|selected|current|hidden)$/.test(a.name) ||
            a.name === 'id' || a.name === 'role' || a.name === 'style' || a.name === 'tabindex') btn.removeAttribute(a.name);
      });
      pill.insertBefore(btn, pill.firstChild);
      wireSound(btn);
      mine = btn;
    }
    if (sys && !sys.hasAttribute('data-sys-hidden')) hideEl(sys);   // hide the replaced icon

    // spacing: even gap between sound / light / dark, same button size
    pill.classList.add('theme-pill');
    var ref = kids.filter(function (c) { return c !== sys; })[0];
    if (ref && mine) {
      var w = ref.offsetWidth, h = ref.offsetHeight;
      if (w) mine.style.minWidth = w + 'px';
      if (h) mine.style.minHeight = h + 'px';
    }
    return true;
  }

  function mountFallback() {                         // only if no 3-option pill exists
    var footer = document.querySelector('.sidebar-footer');
    if (!footer || footer.querySelector('.sound-toggle') || findPill(footer)) return;
    var b = document.createElement('button');
    b.className = 'theme-toggle sound-toggle';
    var themeBtn = document.getElementById('themeToggle');
    if (themeBtn && themeBtn.parentNode) {
      var row = document.createElement('div');
      row.className = 'sidebar-controls';
      themeBtn.parentNode.insertBefore(row, themeBtn);
      row.appendChild(themeBtn); row.appendChild(b);
    } else { footer.appendChild(b); }
    wireSound(b);
  }

  mountPill();
  var footerEl = document.querySelector('.sidebar-footer');
  if (footerEl && window.MutationObserver) {
    // If the theme script re-renders the pill, put the sound button back and hide the old icon again
    var mo = new MutationObserver(function () {
      mo.disconnect();
      mountPill();
      mo.observe(footerEl, { childList: true, subtree: true });
    });
    mo.observe(footerEl, { childList: true, subtree: true });
  }
  window.addEventListener('load', function () {
    mountPill();
    setTimeout(function () { if (!document.querySelector('.sound-toggle')) mountFallback(); }, 1500);
  });

  /* ---------- Mobile menu: stop the sound/theme pill from sitting on top of "Certifications" ---------- */
  function burgerShown() {
    var b = document.getElementById('burgerBtn');
    return b ? getComputedStyle(b).display !== 'none' : window.innerWidth <= 900;
  }
  function decollide() {
    var pill = document.querySelector('.theme-pill');
    if (!pill) return;
    var footer = pill.closest('.sidebar-footer') || pill.parentNode;
    var n;
    // reset what we did before, then re-measure
    pill.style.removeProperty('margin-top');
    if (!burgerShown()) return;                       // desktop layout is fine, leave it alone
    // force the pill (and its wrappers up to the footer) back into normal flow
    for (n = pill; n && n !== footer.parentNode; n = n.parentNode) {
      ['position:static', 'transform:none', 'top:auto', 'bottom:auto', 'left:auto', 'right:auto'].forEach(function (d) {
        var p = d.split(':');
        n.style.setProperty(p[0], p[1], 'important');
      });
    }
    // if it still touches the last nav link, push it down
    var links = document.querySelectorAll('.sidebar .nav-secondary a, .sidebar-nav-group a');
    var last = links[links.length - 1];
    if (!last) return;
    var lr = last.getBoundingClientRect(), pr = pill.getBoundingClientRect();
    if (!lr.height || !pr.height) return;             // menu closed
    var gap = 28;
    if (pr.top < lr.bottom + gap) {
      pill.style.setProperty('margin-top', Math.ceil(lr.bottom + gap - pr.top) + 'px', 'important');
    }
  }
  function scheduleDecollide() { [0, 80, 400].forEach(function (t) { setTimeout(decollide, t); }); }

  var burgerEl = document.getElementById('burgerBtn');
  if (burgerEl) burgerEl.addEventListener('click', scheduleDecollide);
  window.addEventListener('resize', scheduleDecollide);
  window.addEventListener('load', scheduleDecollide);
  var menuEl = document.getElementById('sidebarMenu');
  if (menuEl && window.MutationObserver) {
    new MutationObserver(scheduleDecollide).observe(menuEl, { attributes: true, attributeFilter: ['class', 'style', 'aria-hidden'] });
  }
  scheduleDecollide();

  /* ---------- Guided cursor tour (home page only) ---------- */
  if (!anchor) return;

  var steps = [
    { hero: true, text: 'Hi! Welcome to my website 👋', dur: 2500, vanish: true },
    { sel: 'a[href="consultation.html"]', text: 'Need training, or want to build something? Let’s talk it through.' },
    { sel: 'a[href="designs.html"]', text: 'Check my designs here: posters, logos and social media pieces.' },
    { sel: 'a[href="project.html"]', text: 'Every site and app I’ve shipped, with live links to open.' },
    { sel: 'a[href="gear.html"]', text: 'Curious what I use every day? My setup is in here.' },
    { sel: 'a[href="collab.html"]', text: 'Got an idea? Send it over and let’s work together.' },
    { sel: 'a[href="index.html#experience"]', text: 'The roles I’ve held and the teams I’ve built for.' },
    { sel: 'a[href="index.html#recommendations"]', text: 'What clients and teammates say about working with me.' },
    { sel: 'a[href="certification.html"]', text: 'My courses and credentials. Tap View to open any certificate.' },
    { abs: '.hero .links', text: 'Here are my social links: GitHub, LinkedIn, Instagram and email. Come say hi!' },
    { hero: true, text: 'Thank you for visiting, enjoy! ✨', last: true, dur: 3500, vanish: true }
  ];

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var HOLD = 3800, MOVE = reduce ? 0 : 950;
  var idx = 0, timers = [], current = null, running = false;

  var tour = document.createElement('div');
  tour.className = 'tour at-hero nomove';
  tour.setAttribute('aria-live', 'polite');
  tour.innerHTML =
    '<span class="tour-cursor" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 2l17 8.5-7.2 2.2L9.5 20 3 2z"/></svg></span>' +
    '<div class="tour-bubble gone" role="button" tabindex="0" aria-label="Site guide. Click for the next tip.">' +
      '<span class="tour-text"></span>' +
      '<span class="tour-foot"><span class="tour-hint"></span><button type="button" class="tour-skip">skip</button></span>' +
    '</div>';
  document.body.appendChild(tour);

  var bubble = tour.querySelector('.tour-bubble');
  var textEl = tour.querySelector('.tour-text');
  var hintEl = tour.querySelector('.tour-hint');
  var skipBtn = tour.querySelector('.tour-skip');

  // Mobile / small screens = the burger menu is showing. The tour is hidden there.
  var off = false;
  function isMobile() {
    var b = document.getElementById('burgerBtn');
    if (b) return getComputedStyle(b).display !== 'none';
    return window.innerWidth <= 900;
  }
  function syncMode() {
    var m = isMobile();
    if (m && !off) {
      off = true; clearTimers(); highlight(null); running = false;
      tour.classList.add('tour-off');
      anchor.style.display = 'none';
    } else if (!m && off) {
      off = false;
      tour.classList.remove('tour-off');
      anchor.style.display = '';
      place(steps[0]);
      later(start, 300);
    }
  }

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }

  function targetFor(step) {
    if (step.hero) return null;
    var el, pt;
    if (step.abs) {                                   // an element in the page (social links row)
      el = document.querySelector(step.abs);
      pt = el && el.querySelector('a');
    } else {                                          // a sidebar link
      el = pt = document.querySelector('.sidebar ' + step.sel);
    }
    if (!el || !pt) return null;
    var r = pt.getBoundingClientRect();
    var visible = r.width > 0 && r.height > 0 && r.top >= 0 && r.bottom <= window.innerHeight;
    return visible ? { el: el, rect: r, abs: !!step.abs } : null; // else stay at the hero (e.g. mobile)
  }

  function place(step) {
    var t = targetFor(step), x, y, mode;
    if (t) {
      x = t.abs ? t.rect.left + 22 : t.rect.left + Math.min(t.rect.width * 0.55, 120);
      y = t.rect.top + t.rect.height / 2;
      mode = (x + 20 + 250 > window.innerWidth - 8) ? 'at-sideleft' : 'at-side';
    } else {
      var a = anchor.getBoundingClientRect();
      x = a.left + 4; y = a.bottom;
      mode = 'at-hero';
    }
    tour.classList.remove('at-hero', 'at-side', 'at-sideleft');
    tour.classList.add(mode);
    tour.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    return t;
  }

  function highlight(el) {
    if (current) current.classList.remove('tour-hl');
    current = el || null;
    if (current) current.classList.add('tour-hl');
  }

  function setText(step) {
    textEl.textContent = step.text;
    hintEl.textContent = step.last ? '' : 'click for next';
    skipBtn.style.display = step.last ? 'none' : '';
    bubble.classList.remove('fade');
    bubble.classList.remove('gone');
  }

  function go(n, first) {
    clearTimers();
    idx = n;
    var step = steps[idx];
    bubble.classList.add('fade');
    tour.classList.remove('nomove');
    highlight(null);
    var t = place(step);
    if (!first && t) later(hoverSound, MOVE * 0.8);       // cursor reaches the button
    later(function () {
      setText(step);
      highlight(t && t.el);
      if (t) {
        tour.classList.add('click');
        clickSound();                                       // cursor "presses" the button
        later(function () { tour.classList.remove('click'); }, 400);
      }
      later(function () {
        if (step.vanish) {                                  // bubble fades away
          bubble.classList.add('gone');
          if (step.last) {                                  // end of tour: cursor fades too
            later(function () { tour.classList.add('out'); running = false; }, 400);
          } else {
            later(function () { go(idx + 1); }, 550);
          }
        } else {
          go(idx + 1);
        }
      }, step.dur || HOLD);
    }, first ? 0 : MOVE);
  }

  function start() { running = true; go(0, true); }

  bubble.addEventListener('click', function (e) {
    if (e.target === skipBtn) return;
    if (!running) return start();
    go(Math.min(idx + 1, steps.length - 1));
  });
  bubble.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); bubble.click(); }
  });
  skipBtn.addEventListener('click', function () { running = true; go(steps.length - 1); });

  var raf = null;
  function reposition() {
    if (raf) return;
    raf = requestAnimationFrame(function () {
      raf = null;
      if (off) return;
      tour.classList.add('nomove');
      var t = place(steps[idx]);
      highlight(t && t.el);
    });
  }
  window.addEventListener('scroll', reposition, { passive: true });
  window.addEventListener('resize', reposition);
  window.addEventListener('resize', syncMode);

  syncMode();
  place(steps[0]);
  var begin = function () { if (!off) later(start, 700); };
  if (document.readyState === 'complete') begin();
  else window.addEventListener('load', begin);
})();