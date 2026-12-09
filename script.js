// Alt+K focuses the "ask anything" button (like reference site shortcut)
const askBtn = document.querySelector('.ask-btn');
document.addEventListener('keydown', (e)=>{
  if(e.altKey && e.key.toLowerCase()==='k'){
    e.preventDefault();
    if (!askBtn) return;
    askBtn.focus();
    askBtn.style.borderColor = '#111';
    setTimeout(()=> askBtn.style.borderColor = '', 600);
  }
});

// gentle live "people viewing now" fluctuation
const viewerEl = document.getElementById('viewerCount');
if (viewerEl) setInterval(()=>{
  let n = parseInt(viewerEl.textContent,10);
  n += (Math.random() > 0.5 ? 1 : -1);
  n = Math.max(40, Math.min(99, n));
  viewerEl.textContent = n;
}, 4000);

// halftone-dot placeholder rendering inside the avatar box,
// mimicking the dithered photo treatment from the reference design.
// Once a real photo is dropped in (data-src on .avatar), this renders it as dots.
function renderHalftone(container){
  const src = container.getAttribute('data-src');
  if(!src) return; // no photo yet, leave the placeholder text
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = ()=>{
    const canvas = document.createElement('canvas');
    const size = 280;
    canvas.width = size; canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img,0,0,size,size);
    const data = ctx.getImageData(0,0,size,size).data;
    ctx.fillStyle = '#fff'; ctx.fillRect(0,0,size,size);
    ctx.fillStyle = '#111';
    const step = 4;
    for(let y=0;y<size;y+=step){
      for(let x=0;x<size;x+=step){
        const i = (y*size+x)*4;
        const lum = (data[i]+data[i+1]+data[i+2])/3;
        const r = (1 - lum/255) * (step/2);
        if(r > 0.3){
          ctx.beginPath();
          ctx.arc(x+step/2, y+step/2, r, 0, Math.PI*2);
          ctx.fill();
        }
      }
    }
    container.innerHTML = '';
    container.appendChild(canvas);
    canvas.style.width = '100%';
    canvas.style.height = '100%';
  };
  img.src = src;
}
document.querySelectorAll('.avatar[data-src]').forEach(renderHalftone);

document.addEventListener("DOMContentLoaded", function() {
  const cards = document.querySelectorAll(".project-3d-card");
  const track = document.getElementById("projectsTrack");
  let isAnimating = false;
  const ANIM_MS = 600; // must match the CSS transition duration

  cards.forEach(card => {
    card.addEventListener("click", function() {
      if (isAnimating) return; // ignore clicks mid-transition

      const currentIndex = parseInt(this.getAttribute("data-index"));
      if (currentIndex === 1) return; // front card, nothing to do

      if (currentIndex === 2) shiftCarousel(-1);
      else if (currentIndex === 0) shiftCarousel(1);
    });
  });

  function shiftCarousel(direction) {
    isAnimating = true;
    if (track) track.style.pointerEvents = "none";

    cards.forEach(card => {
      let activeIndex = parseInt(card.getAttribute("data-index"));
      let newIndex = activeIndex + direction;
      if (newIndex > 2) newIndex = 0;
      if (newIndex < 0) newIndex = 2;
      card.setAttribute("data-index", newIndex);
    });

    setTimeout(() => {
      isAnimating = false;
      if (track) track.style.pointerEvents = "";
    }, ANIM_MS);
  }
});

document.addEventListener("DOMContentLoaded", function () {
  const fan = document.getElementById("stackFan");
  if (!fan) return;

  const cards = Array.from(fan.querySelectorAll(".stack-card"));
  const prevBtn = document.getElementById("stackPrev");
  const nextBtn = document.getElementById("stackNext");
  const total = cards.length;
  let offset = 0; // how many steps the fan has shifted

  function render() {
    cards.forEach((card, i) => {
      // base position spread evenly around 0, centered on current offset
      let pos = i - Math.floor(total / 2) - offset;
      // wrap positions outside the visible range back around
      while (pos > 3) pos -= total;
      while (pos < -3) pos += total;
      card.setAttribute("data-pos", pos);
    });
  }

  if (nextBtn) nextBtn.addEventListener("click", () => {
    offset = (offset + 1) % total;
    render();
  });

  if (prevBtn) prevBtn.addEventListener("click", () => {
    offset = (offset - 1 + total) % total;
    render();
  });

  render();
});
(function () {
  var cards = document.querySelectorAll('.rec-card');
  if (!('IntersectionObserver' in window)) {
    cards.forEach(function (c) { c.classList.add('in-view'); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('in-view');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });
  cards.forEach(function (c) { io.observe(c); });
})();
(function () {
  var box = document.createElement('div');
  box.className = 'rec-lightbox';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.innerHTML =
    '<button class="rec-lightbox-close" type="button" aria-label="Close">✕</button>' +
    '<img alt="">' +
    '<div class="rec-lightbox-caption"></div>';
  document.body.appendChild(box);

  var bigImg = box.querySelector('img');
  var caption = box.querySelector('.rec-lightbox-caption');

  function open(img) {
    var card = img.closest('.rec-card');
    var name = card && card.querySelector('.who-name');
    bigImg.src = img.currentSrc || img.src;
    bigImg.alt = img.alt || '';
    caption.textContent = name ? name.textContent : (img.alt || '');
    box.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function close() {
    box.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.rec-media').forEach(function (m) {
    var img = m.querySelector('img');
    if (!img) return;
    m.setAttribute('tabindex', '0');
    m.setAttribute('role', 'button');
    m.setAttribute('aria-label', 'View larger photo');
    m.addEventListener('click', function () { open(img); });
    m.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(img); }
    });
  });

  box.addEventListener('click', function (e) {
    if (e.target !== bigImg) close();   // background or ✕ closes; clicking the photo keeps it open
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });
})();