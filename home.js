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
// WEB-BIRD-1: distant swallows cross the hero and the closing card from left to right.
// Each wing is a small 3D model (shoulder, wrist, tip lag, fold on the upstroke) projected to SVG paths.
// They flap a few beats, then glide. Decoration only: aria-hidden, still under reduced motion, resting off screen.
(function(){
 var skies=[].slice.call(document.querySelectorAll('.sky'));if(!skies.length)return;
 var R=Math.PI/180,sin=Math.sin,cos=Math.cos,NS='http://www.w3.org/2000/svg',still=matchMedia('(prefers-reduced-motion: reduce)').matches,
  AZ=42*R,EL=-27*R,ca=cos(AZ),sa=sin(AZ),ce=cos(EL),se=sin(EL),TILT=Math.atan2(-sa*se,ca)/R, // viewing angle, and the body slope it causes
  DOWN=.56,HZ=3.1,U=50,N=11,NEAR='#173F36',FAR='#355E52',INK={far:FAR,tail:NEAR,body:NEAR,near:NEAR},
  FLOCK=[[0,0,1,1.6],[-92,30,.8,1.25],[-150,-14,.66,.8]], // x px, y px, size, head start in seconds
  BODY=[[.47,.004],[.42,.022],[.37,.052],[.3,.072],[.2,.082],[.08,.088],[-.06,.08],[-.2,.056],[-.32,.032],[-.4,.018]],
  TAIL=[[-.26,.045],[-.5,.075],[-.74,.13],[-.98,.2,1],[-.7,.075],[-.56,0,1],[-.7,-.075],[-.98,-.2,1],[-.74,-.13],[-.5,-.075],[-.26,-.045]];
 function mix(a,b,t){return a+(b-a)*t}
 function rnd(a,b){return a+Math.random()*(b-a)}
 function smooth(t){t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
 function stroke(p){p-=Math.floor(p);return p<DOWN?cos(Math.PI*p/DOWN):-cos(Math.PI*(p-DOWN)/(1-DOWN))} // 1 top, -1 bottom
 function fold(p){p-=Math.floor(p);return p<DOWN?0:Math.pow(Math.max(0,sin(Math.PI*Math.min(1,(p-DOWN)/(1-DOWN)*1.02))),1.3)}
 function curve(q){ // smooth closed path; a point with [2] is a sharp corner
  var n=q.length,s='M'+q[0][0].toFixed(1)+' '+q[0][1].toFixed(1);
  for(var i=0;i<n;i++){var a=q[(i-1+n)%n],b=q[i],c=q[(i+1)%n],d=q[(i+2)%n],k=b[2]?0:1/6,m=c[2]?0:1/6;
   s+='C'+[b[0]+(c[0]-a[0])*k,b[1]+(c[1]-a[1])*k,c[0]-(d[0]-b[0])*m,c[1]-(d[1]-b[1])*m,c[0],c[1]].map(function(v){return v.toFixed(1)}).join(' ')}
  return s+'Z'}
 function shape(p,a,bank){ // p: beat position, a: 1 flapping to 0 gliding
  var cb=cos(bank*R),sb=sin(bank*R),bob=-.035*a*stroke(p-.1);
  function at(x,y,z,c){var y1=y*cb-z*sb,z1=y*sb+z*cb+bob;return [100+U*(x*ca+y1*sa),75-U*(z1*ce-(y1*ca-x*sa)*se),c||0]}
  function wing(side){
   var lead=[],trail=[],x=.13,y=.045,z=.045,ds=1.3/N;
   for(var i=0;i<=N;i++){
    var s=i/N,h=smooth((s-.23)/.26),q=p-.085*(.25+h*.85*s),c=stroke(q),f=fold(q)*a,
     lift=mix(mix(12,-2,h),6+40*c*mix(.86,1.12,h)-f*h*14,a)*R,
     sweep=(mix(-9,32,h)+9*h*(1-a)+f*mix(-16,38,h)+h*s*8)*R,
     twist=(-a*(stroke(q+.02)-stroke(q-.02))*44*s*(1.3-.3*s)+4)*R,
     dx=-sin(sweep),dy=cos(sweep)*cos(lift),dz=cos(sweep)*sin(lift),
     qx=-cos(sweep),qy=-sin(sweep)*cos(lift),qz=-sin(sweep)*sin(lift),
     nx=dy*qz-dz*qy,ny=dz*qx-dx*qz,nz=dx*qy-dy*qx,g=nz<0?-1:1,
     ch=.29*Math.pow(1-Math.pow(s,1.8),.8)*(1-.1*f)*(1+.2*Math.pow(1-Math.min(1,s*3),2)),ct=cos(twist)*ch,st=sin(twist)*ch*g;
    lead.push(at(x,side*y,z,i===N));
    if(i<N)trail.unshift(at(x+qx*ct+nx*st,side*(y+qy*ct+ny*st),z+qz*ct+nz*st));
    x+=dx*ds;y+=dy*ds;z+=dz*ds}
   return curve(lead.concat(trail))}
  var A=at(.4,0,0),B=at(-.4,0,0),l=Math.hypot(A[0]-B[0],A[1]-B[1])||1,ux=(A[0]-B[0])/l,uy=(A[1]-B[1])/l,top=[],low=[];
  BODY.forEach(function(b,i){var o=at(b[0],0,0),r=b[1]*U;top.push([o[0]+uy*r,o[1]-ux*r,i?0:1]);if(i)low.unshift([o[0]-uy*r*1.06,o[1]+ux*r*1.06])});
  return {far:wing(1),near:wing(-1),body:curve(top.concat(low)),
   tail:curve(TAIL.map(function(t,i){return at(t[0],t[1]*(i===0||i===10?1:1.25-.25*a),.01,t[2])}))}}
 function Bird(i){
  var s=this.svg=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 200 150');s.setAttribute('class','bird');this.parts={};
  for(var n in INK){var e=this.parts[n]=document.createElementNS(NS,'path');e.setAttribute('fill',INK[n]);e.setAttribute('stroke',INK[n]);e.setAttribute('stroke-width','1.1');e.setAttribute('stroke-linejoin','round');s.appendChild(e)}
  this.i=i;this.p=rnd(0,1);this.a=still?0:1;this.beats=Math.round(rnd(3,6));this.rest=0;this.rate=rnd(.94,1.07);this.y=this.vy=0;this.t=rnd(0,20)}
 Bird.prototype.step=function(dt){
  var was=this.p,on=this.beats>0;this.t+=dt;
  this.a+=((on?1:0)-this.a)*(1-Math.exp(-dt*HZ*(on?3.2:2)));
  if(on||this.a>.04)this.p+=dt*HZ*this.rate*mix(.72,1,this.a);
  if(on){if(Math.floor(this.p-.2)>Math.floor(was-.2)&&--this.beats<=0)this.rest=rnd(.7,1.5)}
  else if((this.rest-=dt)<=0){this.beats=Math.round(rnd(3,6));this.p=Math.floor(this.p)+.9}
  this.vy+=((on?-.2:.2)-this.y*.55-this.vy)*(1-Math.exp(-dt*2.2));this.y+=this.vy*dt}; // climbs while flapping, sinks while gliding
 Bird.prototype.draw=function(){var o=shape(this.p,this.a,6*sin(this.t*.7+this.i*1.7)*(1-.5*this.a));for(var n in o)this.parts[n].setAttribute('d',o[n])};
 function Sky(el){
  var me=this;this.el=el;this.close=el.classList.contains('sky-close');this.host=el.closest('.hero,.closing');this.T=0;
  this.birds=FLOCK.slice(0,this.close?1:3).map(function(o,i){var b=new Bird(i);el.appendChild(b.svg);return b});
  this.size();if('ResizeObserver' in window)new ResizeObserver(function(){me.size()}).observe(el);else addEventListener('resize',function(){me.size()})}
 Sky.prototype.size=function(){
  var W=this.W=this.el.clientWidth,small=this.small=innerWidth<=860,c=this.close;this.H=this.el.clientHeight;
  this.time=c?13:small?12:15;this.base=c?(small?46:64):small?46:Math.max(52,Math.min(innerWidth*.05,76))*1.1;
  // from x%, y% to x%, y%, and scale from, to
  this.way=c?[-10,31,118,2,.95,1.06]:small?[-16,57,142,24,.92,1.12]:[-9,17,Math.max(118,100+21000/(W||1)),-3,.86,1.2];
  if(still&&W)this.show()};
 Sky.prototype.show=function(){
  var m=this,w=this.way,k=this.small;
  this.birds.forEach(function(b,i){
   var o=FLOCK[i],u=still?(k?.62:.48):((m.T+o[3])%m.time)/m.time,z=m.base*o[2],
    x=mix(w[0],w[2],u)*m.W/100+o[0]*(k?.55:1),y=mix(w[1],w[3],u)*m.H/100+o[1]*(k?.2:1)+z*(b.y*(k?.35:.62)+.12);
   b.draw();b.svg.style.width=(z*1.62).toFixed(1)+'px';
   b.svg.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%) rotate('+(b.vy*(k?22:36)-12-TILT).toFixed(2)+'deg) scale('+mix(w[4],w[5],u).toFixed(3)+')'})};
 skies=skies.map(function(el){return new Sky(el)});if(still)return;
 var last=0;
 (function frame(now){
  var dt=Math.min(.05,Math.max(0,(now-last)/1000||0));last=now;
  skies.forEach(function(s){if(!s.W||s.host.classList.contains('off'))return;s.T+=dt;s.birds.forEach(function(b){b.step(dt)});s.show()});
  requestAnimationFrame(frame)})(0);
})();
