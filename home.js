// Site JS (WEB-6): tabs + one-time section reveal. Content stays readable without it.
(function(){
  document.documentElement.classList.add('js');
  var tabs=[].slice.call(document.querySelectorAll('[role=tab]'));
  function select(t,focus){
    tabs.forEach(function(x){
      var on=x===t, p=document.getElementById(x.getAttribute('aria-controls'));
      x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;
      if(on){p.removeAttribute('inert');p.removeAttribute('aria-hidden');}else{p.setAttribute('inert','');}
    });
    if(focus)t.focus();
  }
  tabs.forEach(function(t,i){
    t.addEventListener('click',function(){select(t,false)});
    t.addEventListener('keydown',function(e){
      var n={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
      if(n===undefined)return;e.preventDefault();select(tabs[(n+tabs.length)%tabs.length],true);
    });
  });
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Auto-rotation (WEB-6c): 7 s per view from page load while the document is visible.
  // The pointer over the tabs or panels pauses it until it leaves; a tab click, any key on a
  // tab, or focus entering the section (except on the control) stops it until Play is pressed.
  var bar=document.getElementById('tour-bar'),list=bar.querySelector('[role=tablist]'),btn=document.getElementById('rotation'),feat=document.getElementById('features'),panels=feat.querySelector('.panels');
  var timer=null,overList=false,overPanels=false,playing=!reduce,stopped=false;
  function restartBar(){list.classList.remove('cycling');void list.offsetWidth;if(timer)list.classList.add('cycling');}
  function tick(){var i=tabs.findIndex(function(x){return x.getAttribute('aria-selected')==='true'});select(tabs[(i+1)%tabs.length],false);restartBar();}
  function run(){clearInterval(timer);timer=null;if(playing&&!overList&&!overPanels&&!document.hidden){timer=setInterval(tick,7000);}restartBar();}
  function setPlaying(p){playing=p;btn.setAttribute('aria-label',p?'Pause automatic rotation':'Play automatic rotation');btn.querySelector('.i-pause').style.display=p?'':'none';btn.querySelector('.i-play').style.display=p?'none':'';run();}
  function userStop(){if(!stopped&&playing){stopped=true;setPlaying(false);}}
  if(!reduce){
    btn.hidden=false;
    document.addEventListener('visibilitychange',run);
    btn.addEventListener('click',function(){stopped=true;setPlaying(!playing);});
    tabs.forEach(function(t){t.addEventListener('click',userStop);t.addEventListener('keydown',userStop);});
    list.addEventListener('pointerenter',function(){overList=true;run();});
    list.addEventListener('pointerleave',function(){overList=false;run();});
    panels.addEventListener('pointerenter',function(){overPanels=true;run();});
    panels.addEventListener('pointerleave',function(){overPanels=false;run();});
    feat.addEventListener('focusin',function(e){if(e.target!==btn)userStop();});
    run();
  }
  if(!reduce&&'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.remove('pending');io.unobserve(e.target);}})},{rootMargin:'0px 0px -10% 0px'});
    [].forEach.call(document.querySelectorAll('.reveal'),function(s){
      var r=s.getBoundingClientRect();if(r.top>window.innerHeight){s.classList.add('pending');io.observe(s);}
    });
  }
})();

// WEB-HOME-2 additions
(function(){ // phones follow the mouse a little (approved 2026-12-19); mouse only, off under reduced motion
 if(!matchMedia('(hover: hover) and (pointer: fine)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 [].forEach.call(document.querySelectorAll('.panel'),function(p){var c=p.querySelector('.showcase');p.addEventListener('pointermove',function(e){var q=c.getBoundingClientRect(),x=Math.max(-1,Math.min(1,(e.clientX-q.left-q.width/2)/(q.width/2)));c.classList.add('tracking');c.style.setProperty('--ry',(x*9).toFixed(1)+'deg')});p.addEventListener('pointerleave',function(){c.classList.remove('tracking');c.style.removeProperty('--ry')})});
 var h=document.querySelector('.hero'),t=h.querySelector('.stage');h.addEventListener('pointermove',function(e){var q=t.getBoundingClientRect(),x=Math.max(-1,Math.min(1,(e.clientX-q.left-q.width/2)/q.width)),y=Math.max(-1,Math.min(1,(e.clientY-q.top-q.height/2)/q.height));t.classList.add('tracking');t.style.setProperty('--hry',(-12+x*14).toFixed(1)+'deg');t.style.setProperty('--hrx',(5-y*8).toFixed(1)+'deg')});h.addEventListener('pointerleave',function(){t.classList.remove('tracking');t.style.removeProperty('--hry');t.style.removeProperty('--hrx')});
})();
(function(){var m=document.querySelector('.menubtn'),n=document.getElementById('mainlinks');function s(o){m.setAttribute('aria-expanded',String(o))}m.addEventListener('click',function(){s(m.getAttribute('aria-expanded')!=='true')});n.addEventListener('click',function(e){if(e.target.closest('a'))s(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&m.getAttribute('aria-expanded')==='true'){s(false);m.focus()}});})();
if('IntersectionObserver' in window)[].forEach.call(document.querySelectorAll('.hero,#features,.closing'),function(n){new IntersectionObserver(function(e){n.classList.toggle('off',!e[e.length-1].isIntersecting)}).observe(n)}); // motion rests off screen
