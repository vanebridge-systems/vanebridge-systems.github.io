(function(){
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('yr').textContent=new Date().getFullYear();
function count(el){var t=+el.dataset.count,s=el.dataset.suffix||'';if(rm){el.textContent=t+s;return}var st=null;function f(ts){st=st||ts;var p=Math.min((ts-st)/1200,1);el.textContent=Math.round(t*(1-Math.pow(1-p,3)))+s;if(p<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.rv').forEach(function(e){io.observe(e)});
var co=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target)}})},{threshold:.6});
document.querySelectorAll('[data-count]').forEach(function(e){co.observe(e)});
document.querySelectorAll('[data-open]').forEach(function(b){b.addEventListener('click',function(){document.getElementById(b.dataset.open).showModal()})});
document.querySelectorAll('dialog').forEach(function(d){d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-close]'))d.close()})});
var f=document.getElementById('f'),fs=document.getElementById('fs');
f.addEventListener('submit',function(e){e.preventDefault();fs.style.color='';fs.textContent='Sending...';
fetch(f.action,{method:'POST',body:new FormData(f)}).then(function(r){return r.json()}).then(function(j){if(j.success){fs.style.color='#4ade80';fs.textContent='Thank you! We will reply within one business day.';f.reset()}else{throw 0}})
.catch(function(){fs.style.color='#f87171';fs.textContent='Could not send. Please email contact@vanebridgesystems.tech.'})});
var c=document.getElementById('net');if(!c)return;var x=c.getContext('2d'),W,H,N=[],m={x:-999,y:-999},on=true;
function size(){var r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);N=[];for(var i=0,n=Math.round(W*H/15000);i<n;i++)N.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3});if(rm)draw()}
function draw(){x.clearRect(0,0,W,H);for(var i=0;i<N.length;i++){var a=N[i];if(!rm){a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>W)a.vx*=-1;if(a.y<0||a.y>H)a.vy*=-1}
for(var j=i+1;j<N.length;j++){var b=N[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;if(d<14400){x.strokeStyle='rgba(56,189,248,'+.25*(1-d/14400)+')';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
var mx=a.x-m.x,my=a.y-m.y,nr=mx*mx+my*my<22500;x.fillStyle=nr?'#38BDF8':'rgba(148,163,184,.6)';x.beginPath();x.arc(a.x,a.y,nr?2.8:1.6,0,7);x.fill()}
if(on&&!rm)requestAnimationFrame(draw)}
size();addEventListener('resize',size);c.parentNode.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top});
new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!on&&!rm){on=true;draw()}on=v}).observe(c);if(!rm)draw();
})();
