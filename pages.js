/* pages.js — shared sidebar + page behaviour */
(function(){
  var page=document.body.dataset.page;
  var I=function(d){return '<span class="nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24">'+d+'</svg></span>'};
  var main=[
   ['index.html#about','About me','<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>'],
   ['consultation.html','Consultation','<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H7a3 3 0 0 0-3 3z"/><path d="M4 18a3 3 0 0 1 3-3h13M8 8h8m-8 4h6"/>','consultation'],
   ['designs.html','Designs','<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m7 15 3-3 2 2 4-5 2 2"/>','designs'],
   ['project.html','Projects','<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M8 4v5"/>'],
   ['gear.html','Gear','<circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9L16 20.5h-2.8l-.4-1.8a8 8 0 0 1-1.7-.6l-1.5 1-2-2 1-1.5a8 8 0 0 1-.5-1.7L6.3 13v-2.8l1.8-.4a8 8 0 0 1 .7-1.6l-1-1.5 2-2 1.5 1a8 8 0 0 1 1.7-.6l.4-1.8h2.8l.4 1.8a8 8 0 0 1 1.6.7l1.6-1 2 2-1 1.5a8 8 0 0 1 .6 1.7l1.8.4v2.8l-1.8.4a8 8 0 0 1-.8 1.4Z" transform="translate(-2 -1) scale(.92)"/>'],
   ['collab.html','Collaborate','<path d="M7 17 17 7M8 7h9v9"/><circle cx="12" cy="12" r="10"/>']];
  var more=[
   ['index.html#experience','Experience','<path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/>'],
   ['index.html#recommendations','Recommendations','<path d="M10 11H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5v8Zm9 0h-5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5v8Z"/>'],
   ['certification.html','Certifications','<circle cx="12" cy="8" r="5"/><path d="m8.5 12-1 9 3.5-2 3.5 2-1-9"/>']];
  var a=function(l){return '<a href="'+l[0]+'"'+(l[3]===page?' class="active" aria-current="page"':'')+'>'+I(l[2])+' '+l[1]+'</a>'};
  document.getElementById('sidebar-mount').innerHTML=
   '<aside class="sidebar"><div class="sidebar-top"><a href="index.html" class="brand">Devcieyyy++</a><button class="burger" id="burgerBtn" aria-label="Toggle menu" aria-expanded="false" aria-controls="sidebarMenu"><span></span><span></span><span></span></button></div>'+
   '<div class="sidebar-menu" id="sidebarMenu"><div class="sidebar-nav-group"><nav aria-label="Main navigation"><div class="sidebar-section-label">Overview</div>'+main.map(a).join('')+'</nav><div class="divider"></div><nav class="nav-secondary" aria-label="More navigation"><div class="sidebar-section-label">Credentials</div>'+more.map(a).join('')+'</nav></div>'+
   '<div class="sidebar-footer"><div class="divider"></div><button class="theme-toggle" type="button" id="themeToggle" aria-label="Switch to dark mode" aria-pressed="false"><span class="theme-icon" aria-hidden="true">☾</span></button><div class="label">For work, collabs &amp; everything else, reach me at</div><a href="mailto:renceeformanes823@gmail.com" class="email">renceeformanes823@gmail.com</a></div></div></aside>';

  // scroll reveal
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.15});
  document.querySelectorAll('.reveal').forEach(function(el){io.observe(el)});

  // ---- consultation form ----
  var f=document.getElementById('bookForm');
  if(f){
    var slot='',chips=f.querySelectorAll('.chip[data-slot]');
    chips.forEach(function(c){c.addEventListener('click',function(){chips.forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false')});c.classList.add('on');c.setAttribute('aria-pressed','true');slot=c.dataset.slot})});
    var bad=function(n,v){n.closest('.field').classList.toggle('err',v);return v};
    f.addEventListener('submit',function(e){
      e.preventDefault();
      var n=f.elements.namedItem('name'),m=f.elements.namedItem('email'),d=f.elements.namedItem('details');
      var e1=bad(n,!n.value.trim()),e2=bad(m,!/^\S+@\S+\.\S+$/.test(m.value)),e3=bad(d,d.value.trim().length<10);
      if(e1||e2||e3){f.querySelector('.err input,.err textarea').focus();return}
      var svc=f.elements.namedItem('service').value,body=['Name: '+n.value,'Email: '+m.value,'Service: '+svc,'Budget: '+f.elements.namedItem('budget').value,'Timeline: '+f.elements.namedItem('timeline').value,'Preferred time: '+(slot||'Flexible'),'','About the project:',d.value].join('\n');
      var url='mailto:renceeformanes823@gmail.com?subject='+encodeURIComponent('Consultation request: '+svc)+'&body='+encodeURIComponent(body);
      f.dataset.body=body;
      f.style.display='none';document.getElementById('done').classList.add('show');
      location.href=url;
    });
    document.getElementById('copyBtn').addEventListener('click',function(){
      var b=this;navigator.clipboard&&navigator.clipboard.writeText(f.dataset.body||'').then(function(){b.textContent='Copied ✓'})});
  }

  // ---- designs gallery ----
  var works=[].slice.call(document.querySelectorAll('.work'));
  if(works.length){
    var cnt=document.getElementById('count'),cur=0,vis=works;
    var apply=function(cat){
      vis=[];works.forEach(function(w){var show=cat==='all'||w.dataset.cat===cat;w.classList.toggle('hide',!show);w.classList.remove('pop');if(show){void w.offsetWidth;w.style.setProperty('--i',vis.length);w.classList.add('pop');vis.push(w)}});
      cnt.textContent=vis.length+(vis.length===1?' piece':' pieces');
    };
    document.querySelectorAll('.chip[data-f]').forEach(function(c){c.addEventListener('click',function(){document.querySelectorAll('.chip[data-f]').forEach(function(x){x.classList.remove('on')});c.classList.add('on');apply(c.dataset.f)})});
    var lb=document.getElementById('lb'),view=document.getElementById('lbView'),t=document.getElementById('lbT'),p=document.getElementById('lbP');
    var show=function(i){cur=(i+vis.length)%vis.length;var w=vis[cur];view.innerHTML=w.querySelector('.media').outerHTML;t.textContent=w.dataset.title;p.textContent=w.dataset.desc;lb.classList.add('open');lb.dataset.last=document.activeElement&&document.activeElement.className}; 
    var lastFocus;
    works.forEach(function(w){w.addEventListener('click',function(){lastFocus=w;show(vis.indexOf(w));document.getElementById('lbClose').focus()})});
    var close=function(){lb.classList.remove('open');lastFocus&&lastFocus.focus()};
    document.getElementById('lbClose').onclick=close;lb.addEventListener('click',function(e){if(e.target===lb)close()});
    document.getElementById('lbPrev').onclick=function(){show(cur-1)};document.getElementById('lbNext').onclick=function(){show(cur+1)};
    document.addEventListener('keydown',function(e){if(!lb.classList.contains('open'))return;if(e.key==='Escape')close();if(e.key==='ArrowRight')show(cur+1);if(e.key==='ArrowLeft')show(cur-1)});
    apply('all');
  }
})();