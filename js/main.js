(function(){
var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
document.getElementById('yr').textContent=new Date().getFullYear();
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.rv').forEach(function(e){io.observe(e)});
document.querySelectorAll('[data-open]').forEach(function(b){b.addEventListener('click',function(){document.getElementById(b.dataset.open).showModal()})});
document.querySelectorAll('dialog').forEach(function(d){d.addEventListener('click',function(e){if(e.target===d||e.target.closest('[data-close]'))d.close()})});
var f=document.getElementById('f'),fs=document.getElementById('fs'),ok=document.getElementById('ok');
f.addEventListener('submit',function(e){e.preventDefault();fs.style.color='';fs.textContent='Sending...';
fetch(f.action,{method:'POST',body:new FormData(f)}).then(function(r){return r.json()}).then(function(r){if(!r.success)throw 0;f.hidden=true;ok.hidden=false;ok.focus()})
.catch(function(){fs.style.color='#f87171';fs.textContent='Could not send. Please email contact@vanebridgesystems.tech.'})});
var tt=document.getElementById('toast'),tm;
function toast(){tt.classList.add('on');clearTimeout(tm);tm=setTimeout(function(){tt.classList.remove('on')},2000)}
document.getElementById('copy').addEventListener('click',function(){var em='contact@vanebridgesystems.tech';
function fb(){var t=document.createElement('textarea');t.value=em;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{if(document.execCommand('copy'))toast()}catch(e){}document.body.removeChild(t)}
if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(em).then(toast,fb)}else fb()});
var c=document.getElementById('net');if(!c)return;var x=c.getContext('2d'),W,H,N=[],m={x:-999,y:-999},on=true;
function size(){var r=c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);W=r.width;H=r.height;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);N=[];for(var i=0,n=Math.round(W*H/15000);i<n;i++)N.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3});if(rm)draw()}
function draw(){x.clearRect(0,0,W,H);for(var i=0;i<N.length;i++){var a=N[i];if(!rm){a.x+=a.vx;a.y+=a.vy;if(a.x<0||a.x>W)a.vx*=-1;if(a.y<0||a.y>H)a.vy*=-1}
for(var j=i+1;j<N.length;j++){var b=N[j],dx=a.x-b.x,dy=a.y-b.y,d=dx*dx+dy*dy;if(d<14400){x.strokeStyle='rgba(56,189,248,'+.25*(1-d/14400)+')';x.beginPath();x.moveTo(a.x,a.y);x.lineTo(b.x,b.y);x.stroke()}}
var mx=a.x-m.x,my=a.y-m.y,nr=mx*mx+my*my<22500;x.fillStyle=nr?'#38BDF8':'rgba(148,163,184,.6)';x.beginPath();x.arc(a.x,a.y,nr?2.8:1.6,0,7);x.fill()}
if(on&&!rm)requestAnimationFrame(draw)}
size();addEventListener('resize',size);c.parentNode.addEventListener('mousemove',function(e){var r=c.getBoundingClientRect();m.x=e.clientX-r.left;m.y=e.clientY-r.top});
new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!on&&!rm){on=true;draw()}on=v}).observe(c);if(!rm)draw();
})();
