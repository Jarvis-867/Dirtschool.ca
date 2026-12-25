/* Homepage: drag-the-grade cross section, page peek, click-to-play videos. No libraries. */
(function(){
'use strict';
var calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
var root=document.getElementById('dig');
if(root){
  var LEN=100,WID=10,svg=root.querySelector('svg'),$=function(s){return root.querySelector(s)};
  var g=function(x){return 4.1+2.3*Math.exp(-Math.pow((x-24)/12,2))-2.5*Math.exp(-Math.pow((x-64)/15,2))+.9*Math.exp(-Math.pow((x-96)/9,2))+.09*Math.sin(x*.31+1)};
  var a=5.35,b=4.55,st=26,W=1200,H=400,top=8.1;
  var X=function(x){return x/LEN*W},Y=function(y){return (top-y)/top*(H-6)+2},line=function(x){return a+(b-a)*x/LEN};
  function size(){var r=svg.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;svg.setAttribute('viewBox','0 0 '+W+' '+H);draw()}
  function area(sign){var d='',on=false,x,q,p0=0;for(x=0;x<=LEN;x+=.5){q=(g(x)-line(x))*sign>0;if(q&&!on){d+='M'+X(x).toFixed(1)+' '+Y(line(x)).toFixed(1);p0=x;on=true}
      if(q)d+='L'+X(x).toFixed(1)+' '+Y(g(x)).toFixed(1);if((!q||x===LEN)&&on){d+='L'+X(x).toFixed(1)+' '+Y(line(x)).toFixed(1)+'Z';on=false}}return d||'M0 0'}
  var gd='';
  function draw(){
    gd='';for(var x=0;x<=LEN;x+=.5)gd+=(x?'L':'M')+X(x).toFixed(1)+' '+Y(g(x)).toFixed(1);
    $('.earth').setAttribute('d',gd+'V'+H+'H0Z');$('.eg').setAttribute('d',gd);
    $('.cu').setAttribute('d',area(1));$('.fi').setAttribute('d',area(-1));
    $('.gl').setAttribute('d','M0 '+Y(a)+'L'+W+' '+Y(b));
    var c=0,f=0;for(x=.25;x<LEN;x+=.5){var h=(g(x)-line(x))*.5*WID;if(h>0)c+=h;else f-=h}
    $('.c b').textContent=Math.round(c/5)*5+' m³';$('.f b').textContent=Math.round(f/5)*5+' m³';
    var m=1400;$('.c i').style.transform='scaleX('+Math.min(1,c/m)+')';$('.f i').style.transform='scaleX('+Math.min(1,f/m)+')';
    var diff=c-f,ok=Math.abs(diff)<Math.max(c,f)*.05;root.classList.toggle('ok',ok);
    $('.v b').textContent=ok?'Balanced':Math.round(Math.abs(diff)/5)*5+' m³';$('.v small').textContent=ok?'Nothing to haul':diff>0?'Haul away':'Bring in';
    var ins=Math.min(46,W*.07);
    [['.ha',ins,a],['.hb',W-ins,b]].forEach(function(q){var e=$(q[0]),t=q[1]/W*LEN;e.setAttribute('transform','translate('+q[1]+' '+Y(line(t))+')');e.setAttribute('aria-valuenow',q[2].toFixed(2));e.setAttribute('aria-valuetext',(q[2]).toFixed(2)+' metres')});
    var d=g(st)-line(st),sx=X(st),sy=Y(g(st)),lab=(Math.abs(d)<.03?'On grade':(d>0?'C ':'F ')+Math.abs(d).toFixed(2));
    $('.stake').setAttribute('transform','translate('+sx+' '+Math.max(sy,74)+')');$('.stake text').textContent=lab;
    var y1=Y(g(st)),y2=Y(line(st));var l=$('.rod');l.setAttribute('x1',sx);l.setAttribute('x2',sx);l.setAttribute('y1',y1);l.setAttribute('y2',y2);
  }
  var drag=null,touched=false;
  function pos(e){var r=svg.getBoundingClientRect();return[(e.clientX-r.left)/r.width*LEN,top-(e.clientY-r.top-2)/(H-6)*top]}
  function clamp(v){return Math.max(1.4,Math.min(6.9,v))}
  root.querySelectorAll('.h').forEach(function(h){var k=h.classList.contains('ha')?'a':'b';
    h.addEventListener('pointerdown',function(e){drag=k;touched=true;h.setPointerCapture(e.pointerId);e.preventDefault();h.focus({preventScroll:true})});
    h.addEventListener('pointermove',function(e){if(drag!==k)return;var y=clamp(pos(e)[1]);if(k==='a')a=y;else b=y;draw()});
    ['pointerup','pointercancel'].forEach(function(n){h.addEventListener(n,function(){drag=null})});
    h.addEventListener('keydown',function(e){var s={ArrowUp:.05,ArrowRight:.05,ArrowDown:-.05,ArrowLeft:-.05,PageUp:.5,PageDown:-.5}[e.key];if(!s)return;e.preventDefault();touched=true;if(k==='a')a=clamp(a+s);else b=clamp(b+s);draw()})});
  svg.addEventListener('pointermove',function(e){if(drag||e.pointerType==='touch')return;st=Math.max(6,Math.min(94,pos(e)[0]));draw()});
  svg.addEventListener('click',function(e){if(e.target.closest('.h'))return;st=Math.max(6,Math.min(94,pos(e)[0]));draw()});
  size();addEventListener('resize',size);
  /* one move on arrival: the blade drops the grade line in */
  if(!calm&&'IntersectionObserver'in window){var A=a,B=b;a=6.6;b=6.6;draw();var io=new IntersectionObserver(function(en){if(!en[0].isIntersecting)return;io.disconnect();var t0=performance.now();(function s(t){if(touched)return;var q=Math.min(1,(t-t0)/1300),k=1-Math.pow(1-q,4);a=6.6+(A-6.6)*k;b=6.6+(B-6.6)*k;draw();if(q<1)requestAnimationFrame(s)})(t0)},{threshold:.12});io.observe(svg)}
}
/* flip through the sample pages: the top sheet goes to the back */
var P=document.querySelector('.pages');
if(P)P.addEventListener('click',function(){if(typeof gtag==='function')gtag('event','guide_preview',{guide_id:'site-plan-grading-plan',placement:'homepage'});P.appendChild(P.firstElementChild)});
document.querySelectorAll('.vid').forEach(function(v){
  var im=v.querySelector('img');if(im){im.addEventListener('error',function(){im.className='bad'});if(im.complete&&!im.naturalWidth)im.className='bad'}
  v.addEventListener('click',function(e){if(e.ctrlKey||e.metaKey)return;e.preventDefault();var d=document.createElement('div');d.className='vid';d.innerHTML='<iframe allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen src="https://www.youtube-nocookie.com/embed/'+v.dataset.id+'?autoplay=1"></iframe>';d.firstChild.title=v.querySelector('strong').textContent;d.appendChild(v.querySelector('strong'));v.replaceWith(d)})});
document.querySelectorAll('a[href*="gumroad.com"]').forEach(function(l){l.addEventListener('click',function(){if(typeof gtag==='function')gtag('event','gumroad_click',{event_category:'engagement',guide_id:l.pathname.split("/").pop()||"store",placement:l.closest("#exam-picker")?"exam_picker":"homepage",event_label:l.href,page_title:document.title,page_path:location.pathname})})});
})();
