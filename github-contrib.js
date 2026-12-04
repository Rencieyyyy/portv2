/* GitHub contribution graph, drawn as a self-contained SVG at its natural size.
   Replaces whatever was filling #ghGrid (that old grid is hidden). Only this file is needed. */
(function () {
  var USER = 'Rencieyyyy';
  var API = 'https://github-contributions-api.jogruber.de/v4/' + USER + '?y=last';
  var CACHE_KEY = 'devcieyyy-gh2-' + USER, TTL = 6 * 60 * 60 * 1000;

  var oldGrid = document.getElementById('ghGrid');
  var section = document.getElementById('github');
  if (!section) return;
  var countEl = section.querySelector('.contrib-count');

  /* --- styles (high specificity so old CSS can't stretch the box) --- */
  var st = document.createElement('style');
  st.textContent =
    '#github.github-box{min-height:0!important;height:auto!important}' +
    '#ghGrid{display:none!important}' +
    '#ghGraph{display:block;height:auto!important;min-height:0!important;padding:18px 18px 10px;overflow-x:auto;box-sizing:border-box}' +
    '#ghGraph svg.gh-svg{display:block;width:100%;min-width:640px;height:auto;max-width:100%}' +
    '#ghGraph .gh-svg text{fill:currentColor;font-size:9px;font-family:inherit;opacity:.65}' +
    '#ghGraph .gh-svg .c0{fill:rgba(0,0,0,.08)!important}' +
    '#ghGraph .gh-svg .c1{fill:#9be9a8!important}#ghGraph .gh-svg .c2{fill:#40c463!important}' +
    '#ghGraph .gh-svg .c3{fill:#30a14e!important}#ghGraph .gh-svg .c4{fill:#216e39!important}' +
    '.dark-theme #ghGraph .gh-svg .c0{fill:rgba(255,255,255,.08)!important}' +
    '.dark-theme #ghGraph .gh-svg .c1{fill:#0e4429!important}.dark-theme #ghGraph .gh-svg .c2{fill:#006d32!important}' +
    '.dark-theme #ghGraph .gh-svg .c3{fill:#26a641!important}.dark-theme #ghGraph .gh-svg .c4{fill:#39d353!important}' +
    '#ghGraph .gh-msg{padding:28px 10px;text-align:center;font-size:13px;opacity:.8}' +
    '#ghGraph .gh-msg a{text-decoration:underline}';
  document.head.appendChild(st);

  /* --- our own container, so no old code or CSS touches it --- */
  var box = document.getElementById('ghGraph');
  if (!box) {
    box = document.createElement('div');
    box.id = 'ghGraph';
    if (oldGrid && oldGrid.parentNode) oldGrid.parentNode.insertBefore(box, oldGrid.nextSibling);
    else section.appendChild(box);
  }

  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function parse(d) { var p = d.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }

  function render(days) {
    if (!days || !days.length) return fail();
    var CELL = 11, PITCH = 14, LEFT = 28, TOP = 16;
    var lead = parse(days[0].date).getDay();
    var weeks = Math.ceil((lead + days.length) / 7);
    var W = LEFT + weeks * PITCH, H = TOP + 7 * PITCH + 22;
    var total = 0, rects = '', months = '', lastM = -1;

    days.forEach(function (d, k) {
      total += d.count;
      var pos = lead + k, w = Math.floor(pos / 7), dow = pos % 7, dt = parse(d.date);
      var label = d.count + ' contribution' + (d.count === 1 ? '' : 's') + ' on ' +
        MONTHS[dt.getMonth()] + ' ' + dt.getDate() + ', ' + dt.getFullYear();
      rects += '<rect class="c' + (d.level || 0) + '" x="' + (LEFT + w * PITCH) + '" y="' + (TOP + dow * PITCH) +
        '" width="' + CELL + '" height="' + CELL + '" rx="2"><title>' + label + '</title></rect>';
      if (dt.getDate() <= 7 && dow === 0 && dt.getMonth() !== lastM) {
        lastM = dt.getMonth();
        months += '<text x="' + (LEFT + w * PITCH) + '" y="10">' + MONTHS[lastM] + '</text>';
      }
    });

    var dayLabels = [['Mon', 1], ['Wed', 3], ['Fri', 5]].map(function (a) {
      return '<text x="0" y="' + (TOP + a[1] * PITCH + 9) + '">' + a[0] + '</text>';
    }).join('');

    var ly = TOP + 7 * PITCH + 8, legend = '<text x="' + (W - 104) + '" y="' + (ly + 9) + '" text-anchor="end">Less</text>';
    for (var i = 0; i < 5; i++) legend += '<rect class="c' + i + '" x="' + (W - 100 + i * PITCH) + '" y="' + ly + '" width="' + CELL + '" height="' + CELL + '" rx="2"/>';
    legend += '<text x="' + W + '" y="' + (ly + 9) + '" text-anchor="end">More</text>';

    box.innerHTML = '<svg class="gh-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="GitHub contributions in the last year">' +
      months + dayLabels + rects + legend + '</svg>';
    if (countEl) countEl.textContent = total.toLocaleString() + ' contributions in the last year';
  }

  function fail() {
    box.innerHTML = '<div class="gh-msg">Couldn’t load contributions right now. ' +
      '<a href="https://github.com/' + USER + '" target="_blank" rel="noopener">View my GitHub profile</a></div>';
  }

  box.innerHTML = '<div class="gh-msg">Loading contributions…</div>';

  try {
    var c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (c && Date.now() - c.t < TTL) { render(c.days); return; }
  } catch (e) {}

  fetch(API)
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      var days = data.contributions;
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ t: Date.now(), days: days })); } catch (e) {}
      render(days);
    })
    .catch(fail);
})();