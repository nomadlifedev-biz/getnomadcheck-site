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
