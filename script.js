'use strict';
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)];
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const mouse={x:innerWidth/2,y:innerHeight/2};

/* ---------- Preloader ---------- */
(function(){
  const pre=$('#preloader'),cv=$('#pcanvas'),c=cv.getContext('2d'),num=$('#pnum');
  let W,H,ps=[],pct=0,run=true;
  const size=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};size();addEventListener('resize',size);
  for(let i=0;i<110;i++)ps.push({a:Math.random()*6.28,r:Math.random()*Math.max(innerWidth,innerHeight)/1.5+80,s:Math.random()*2+.5,h:Math.random()>.5?185:265});
  (function draw(){
    if(!run)return;
    c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,0,W,H);
    ps.forEach(p=>{p.a+=.01;p.r-=(p.r-60)*(.004+pct/20000);
      c.fillStyle=`hsl(${p.h},100%,60%)`;c.beginPath();c.arc(W/2+Math.cos(p.a)*p.r,H/2+Math.sin(p.a)*p.r,p.s,0,6.28);c.fill()});
    requestAnimationFrame(draw)})();
  const tick=setInterval(()=>{
    pct=Math.min(100,pct+Math.random()*4+1);num.textContent=Math.floor(pct);
    if(pct>=100){clearInterval(tick);pre.classList.add('go');
      setTimeout(()=>{pre.classList.add('done');document.body.classList.remove('loading');run=false;startHero()},1300);
      setTimeout(()=>pre.remove(),2300)}
  },reduce?5:60);
})();

/* ---------- Cursor & spotlight ---------- */
const cur=$('#cursor'),dot=$('#cursor-dot');let cx=mouse.x,cy=mouse.y;
addEventListener('mousemove',e=>{
  mouse.x=e.clientX;mouse.y=e.clientY;dot.style.transform=`translate(${e.clientX}px,${e.clientY}px) translate(-50%,-50%)`;
  document.documentElement.style.setProperty('--x',e.clientX+'px');document.documentElement.style.setProperty('--y',e.clientY+'px');
  $('#spot').style.setProperty('--x',e.clientX+'px');$('#spot').style.setProperty('--y',e.clientY+'px')});
(function loop(){cx+=(mouse.x-cx)*.18;cy+=(mouse.y-cy)*.18;cur.style.transform=`translate(${cx}px,${cy}px) translate(-50%,-50%)`;requestAnimationFrame(loop)})();
document.addEventListener('mouseover',e=>{cur.classList.toggle('hov',!!e.target.closest('a,button,input,textarea,.card'))});

/* ---------- Hero: particles + typewriter ---------- */
function startHero(){
  const el=$('#type'),roles=['Java Full Stack Apps','Scalable Backends','AI-Powered Tools','Clean User Interfaces'];let r=0,i=0,del=false;
  (function t(){const w=roles[r];el.textContent=w.slice(0,del?--i:++i);let d=del?40:90;
    if(!del&&i===w.length){del=true;d=1400}else if(del&&i===0){del=false;r=(r+1)%roles.length;d=300}setTimeout(t,d)})();
  $$('.hero .reveal').forEach((e,k)=>setTimeout(()=>e.classList.add('in'),200+k*180));
}
(function(){
  const cv=$('#hero-canvas'),c=cv.getContext('2d');let W,H,ps=[];
  const size=()=>{W=cv.width=cv.offsetWidth;H=cv.height=cv.offsetHeight;ps=Array.from({length:Math.min(110,W/12|0)},()=>({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*.5,vy:(Math.random()-.5)*.5,s:Math.random()*1.8+.6}))};
  size();addEventListener('resize',size);
  (function draw(){
    c.clearRect(0,0,W,H);const rc=cv.getBoundingClientRect(),mx=mouse.x-rc.left,my=mouse.y-rc.top;
    ps.forEach((p,i)=>{
      const dx=p.x-mx,dy=p.y-my,d=Math.hypot(dx,dy);
      if(d<140){p.x+=dx/d*2.2;p.y+=dy/d*2.2}
      p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;
      c.fillStyle=d<140?'#ff3d9a':'#00f0ff';c.beginPath();c.arc(p.x,p.y,p.s,0,6.28);c.fill();
      for(let j=i+1;j<ps.length;j++){const q=ps[j],l=Math.hypot(p.x-q.x,p.y-q.y);
        if(l<110){c.strokeStyle=`rgba(139,92,246,${.35*(1-l/110)})`;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(q.x,q.y);c.stroke()}}});
    requestAnimationFrame(draw)})();
})();

/* ---------- Navbar, progress, back-to-top ---------- */
const nav=$('#nav'),menu=$('#menu'),burger=$('#burger'),topBtn=$('#top');
addEventListener('scroll',()=>{
  const y=scrollY,h=document.documentElement.scrollHeight-innerHeight;
  $('#bar').style.width=(y/h*100)+'%';nav.classList.toggle('sc',y>40);topBtn.classList.toggle('show',y>500);
  $$('.f1,.f2').forEach((f,i)=>f.style.transform=`translateY(${y*(i?-.15:.2)}px)`);
},{passive:true});
topBtn.onclick=()=>scrollTo({top:0,behavior:'smooth'});
burger.onclick=()=>{const o=menu.classList.toggle('open');burger.classList.toggle('open',o);burger.setAttribute('aria-expanded',o)};
$$('#menu a').forEach(a=>a.addEventListener('click',()=>{menu.classList.remove('open');burger.classList.remove('open')}));
const secObs=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$('#menu a').forEach(a=>a.classList.toggle('active',a.getAttribute('href')==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});
$$('main section').forEach(s=>secObs.observe(s));

/* ---------- Reveal, counters, bars ---------- */
function count(el){
  const t=parseFloat(el.dataset.count),dec=+el.dataset.dec||0,st=performance.now(),dur=1600;
  (function f(n){const k=Math.min(1,(n-st)/dur),v=t*(1-Math.pow(1-k,3));el.textContent=dec?v.toFixed(dec):Math.round(t>1999?v:v);if(k<1)requestAnimationFrame(f)})(st)}
const revObs=new IntersectionObserver(es=>es.forEach(e=>{
  if(!e.isIntersecting)return;const t=e.target;revObs.unobserve(t);
  if(!t.closest('.hero')){const sib=$$('.reveal',t.parentElement);t.style.setProperty('--d',(sib.indexOf(t)%6)*.08+'s')}
  t.classList.add('in');$$('[data-count]',t).forEach(count);if(t.matches('[data-count]'))count(t);
  if(t.id==='contrib-card')t.classList.add('in')
}),{threshold:.15});
$$('.reveal:not(.hero .reveal),.skill,.proj').forEach(e=>{if(!e.classList.contains('reveal')){e.classList.add('reveal')}revObs.observe(e)});

/* ---------- Filters ---------- */
$$('.filters').forEach(f=>{const grid=$(f.dataset.target);
  $$('button',f).forEach(b=>b.onclick=()=>{$$('button',f).forEach(x=>x.classList.remove('on'));b.classList.add('on');
    $$('.grid>*',grid.parentElement===grid?document:grid).forEach(card=>{if(card.parentElement!==grid)return;
      const ok=b.dataset.f==='all'||card.dataset.cat.split(' ').includes(b.dataset.f);card.classList.toggle('hide',!ok);
      if(ok){card.classList.add('in');$$('[data-count]',card).forEach(count)}})})});

/* ---------- 3D tilt & magnetic ---------- */
if(!matchMedia('(hover:none)').matches){
  document.addEventListener('mousemove',e=>{
    const card=e.target.closest&&e.target.closest('.tilt');
    if(card){const r=card.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
      card.style.transition='box-shadow .3s,border-color .3s';card.style.transform=`perspective(800px) rotateY(${px*14}deg) rotateX(${-py*14}deg) scale(1.03)`}
    $$('.tilt').forEach(t=>{if(t!==card&&t.style.transform.includes('perspective')){t.style.transition='transform .5s,box-shadow .3s';t.style.transform=''}});
    const m=e.target.closest('.mag');
    $$('.mag').forEach(b=>{if(b!==m)b.style.transform=''});
    if(m){const r=m.getBoundingClientRect();m.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.3}px,${(e.clientY-r.top-r.height/2)*.4}px)`}});
  document.addEventListener('mouseleave',()=>$$('.tilt,.mag').forEach(t=>t.style.transform=''));
}

/* ---------- Contribution grid ---------- */
(function(){
  const g=$('#contrib');let h='';
  for(let i=0;i<26*7;i++){const r=Math.random(),l=r<.3?0:r<.55?1:r<.75?2:r<.9?3:4;h+=`<i class="${l?'l'+l:''}" style="transition-delay:${(i%26)*30+Math.random()*200}ms"></i>`}
  g.innerHTML=h;
})();
emailjs.init({
    publicKey: "fcQcW_2LbxXDm0gFY"
});
/* ---------- Form ---------- */
(function(){
  const f=$('#form'),rules={n:v=>v.trim().length>1||'Enter your name',e:v=>/^\S+@\S+\.\S+$/.test(v)||'Enter a valid email',m:v=>v.trim().length>=10||'Message needs 10+ characters'};
  const chk=id=>{const i=$('#'+id),r=rules[id](i.value),fl=i.parentElement;fl.classList.toggle('err',r!==true);$('em',fl).textContent=r===true?'':r;return r===true};
  Object.keys(rules).forEach(id=>$('#'+id).addEventListener('input',()=>chk(id)));
  f.addEventListener('submit', async e => {
    e.preventDefault();

    if (!Object.keys(rules).map(chk).every(Boolean)) return;

    try {
        await emailjs.send("service_flbdnyo", "template_1a1m5eu", {
            name: $('#n').value,
            email: $('#e').value,
            message: $('#m').value,
            to_email: "gokul.s07gl@gmail.com"
        });

        $('#ok').classList.add('show');
        $('#ok p').textContent = "Message sent successfully!";
        f.reset();

    }catch (error) {
    alert("Email Error: " + error.text);
    console.log(error);
}
});
})();

/* ---------- Ambient sound (optional) ---------- */
(function(){
  let ac,on=false,nodes=[];const b=$('#sound');
  b.onclick=()=>{
    if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();const g=ac.createGain();g.gain.value=.04;g.connect(ac.destination);
      [55,82.5,110].forEach((f,i)=>{const o=ac.createOscillator();o.type='sine';o.frequency.value=f;o.detune.value=i*4;o.connect(g);o.start();nodes.push(o)})}
    on=!on;on?ac.resume():ac.suspend();b.textContent=on?'🔊':'🔇'}
})();
