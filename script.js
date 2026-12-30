(()=>{
  document.body.insertAdjacentHTML('beforeend','<div id="progress" aria-hidden="true"></div><button id="top-btn" aria-label="Back to top" hidden>↑</button>');
  const bar=document.getElementById('progress'),up=document.getElementById('top-btn'),links=[...document.querySelectorAll('nav div a')];
  const onScroll=()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    bar.style.width=(max>0?scrollY/max*100:0)+'%';
    up.hidden=scrollY<600;
    links.forEach(a=>{const r=document.querySelector(a.hash).getBoundingClientRect();
      if(r.top<innerHeight/2&&r.bottom>innerHeight/2)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
  };
  let queued=false;
  addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;onScroll()})}},{passive:true});onScroll();
  up.onclick=()=>scrollTo({top:0});
  const grid=document.querySelector('#work .grid'),cards=[...grid.children],kinds=['Business','School','School','School','Business'];
  const row=document.createElement('div');row.className='filters';
  ['All','School','Business'].forEach(k=>{const b=document.createElement('button');b.textContent=k;b.setAttribute('aria-pressed',k==='All');
    b.onclick=()=>{row.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
      grid.classList.toggle('filtered',k!=='All');
      cards.forEach((c,i)=>{c.hidden=k!=='All'&&kinds[i]!==k;c.classList.add('in')})};
    row.append(b)});
  grid.before(row);
})();
// light and dark mode: saved choice first, then the device setting
(()=>{
  const root=document.documentElement,btn=document.createElement('button');
  const sun='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.500 1.500M17.500 17.500L19 19M5 19l1.500-1.500M17.500 6.500L19 5"/></svg>';
  const moon='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/></svg>';
  let saved=null;try{saved=localStorage.getItem('theme')}catch(e){}
  const set=t=>{root.dataset.theme=t;btn.innerHTML=t==='light'?moon:sun;btn.setAttribute('aria-label','Switch to '+(t==='light'?'dark':'light')+' mode')};
  btn.id='theme-btn';btn.type='button';
  btn.onclick=()=>{const t=root.dataset.theme==='light'?'dark':'light';set(t);try{localStorage.setItem('theme',t)}catch(e){}};
  set(saved||root.dataset.theme||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'));
  document.querySelector('nav div').append(btn);
})();
// cursor follower: particle trail and lit card edges (mouse only)
if(matchMedia('(hover:hover) and (pointer:fine)').matches){
  document.querySelectorAll('#work .card,#inside .tile,#contact').forEach(c=>c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();
    c.style.setProperty('--mx',(e.clientX-r.left)/r.width*100+'%');c.style.setProperty('--my',(e.clientY-r.top)/r.height*100+'%')}));
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    document.body.insertAdjacentHTML('beforeend','<canvas id="cur-dust" aria-hidden="true"></canvas>');
    const cv=document.getElementById('cur-dust'),ctx=cv.getContext('2d');
    let bits=[],raf=0;
    const size=()=>{const d=1;cv.width=innerWidth*d;cv.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0)};
    size();addEventListener('resize',size);
    const add=(x,y,n,speed)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=Math.random()*speed;
      bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:.8+Math.random(),life:1})}
      if(bits.length>60)bits.splice(0,bits.length-60);if(!raf)raf=requestAnimationFrame(tick)};
    const tick=()=>{ctx.clearRect(0,0,innerWidth,innerHeight);
      ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--accent');
      bits=bits.filter(p=>(p.life-=.035)>0);
      bits.forEach(p=>{p.x+=p.vx;p.y+=p.vy;ctx.globalAlpha=p.life*.45;ctx.beginPath();ctx.arc(p.x,p.y,p.r*p.life,0,6.283);ctx.fill()});
      raf=bits.length?requestAnimationFrame(tick):0};
    let last=0;
    addEventListener('pointermove',e=>{if(e.timeStamp-last<28)return;last=e.timeStamp;add(e.clientX,e.clientY,1,.45)},{passive:true});
  }
}
// 3D tilt that follows the mouse
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches){
  document.querySelectorAll('#work .card,#inside .tile').forEach(c=>{
    c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      c.style.transform=`perspective(1000px) rotateX(${-y*9}deg) rotateY(${x*11}deg) translateY(-6px)`});
    c.addEventListener('pointerleave',()=>c.style.transform='');
  });
  const hero=document.querySelector('.hero');
  addEventListener('pointermove',e=>{if(scrollY>innerHeight)return;
    hero.style.setProperty('--ry',(e.clientX/innerWidth-.5)*24+'deg');hero.style.setProperty('--rx',(.5-e.clientY/innerHeight)*18+'deg')},{passive:true});
}
if('IntersectionObserver' in window){
  // show on the way in; reset only once well off screen, so it replays scrolling both ways
  const show=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)e.target.classList.add('in')}),{threshold:.08});
  const reset=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting){e.target.style.setProperty('--y',e.boundingClientRect.top<0?'-70px':'70px');e.target.classList.remove('in')}}),{rootMargin:'120px 0px'});
  const io={observe:el=>{show.observe(el);reset.observe(el)}};
  document.querySelectorAll('.hero,h2,#work .eyebrow,#inside .eyebrow,.sub,#about .lead,.card,.tile').forEach((el,i)=>{el.style.setProperty('--d',(i%3)*.05+'s');el.classList.add('reveal');io.observe(el)});
}

(()=>{
const d=document.getElementById('tour'),$=i=>document.getElementById('t-'+i);
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let list=[],info={},i=0,timers=[],playing=false,at=[50,50];
const stop=()=>{timers.forEach(clearTimeout);timers=[]};
const later=(fn,ms)=>timers.push(setTimeout(fn,ms));
const restart=(e,c)=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c)};
const move=(el,x,y)=>el.style.translate=x+'% '+y+'%';
// scene 0 is the opening title, the last scene is the end card
async function show(n){
  stop();const end=list.length+1;i=Math.max(0,Math.min(n,end));
  const card=i===0||i===end,cam=$('cam'),cur=$('cur');
  $('card').classList.toggle('on',card);
  $('fill').style.width=(i/end*100)+'%';
  cur.className='';
  if(card){
    $('cap').textContent='';
    $('kick').textContent=i?'Ready when you are':'Introducing';
    $('big').textContent=info.name;
    $('sub').textContent=i?'Press “Try it live” to use it yourself.':info.line;
    restart($('card'),'go');
    if(!i)$('img').src=list[0].src;
    if(playing&&!i)later(()=>show(1),2600);
    if(i===end){playing=false;$('play').textContent='Replay'}
    return;
  }
  const s=list[i-1],me=i,im=$('img');
  cam.style.transition='none';cam.style.scale=1;
  im.src=s.src;im.alt=s.alt;
  try{await im.decode()}catch(e){}
  if(me!==i||!d.open)return;
  $('cap').textContent=s.alt;restart($('cap'),'go');restart(im,'go');
  void cam.offsetWidth;cam.style.transition='';
  const x=+s.dataset.x,y=+s.dataset.y,has=!!s.dataset.x;
  move(cur,...at);
  if(has){
    cam.style.transformOrigin=x+'% '+y+'%';
    later(()=>{cur.className='on';move(cur,x,y);at=[x,y]},500);
    later(()=>{if(!calm)cam.style.scale=1.35},900);
    later(()=>cur.className='on tap',2300);
  }else if(!calm)later(()=>{cam.style.transformOrigin='50% 30%';cam.style.scale=1.12},300);
  if(playing)later(()=>show(i+1),3500);
}
function play(on){playing=on;$('play').textContent=on?'Pause':'Play';show(i)}
document.querySelectorAll('#inside .tile').forEach((tile,k)=>{
  const t=document.querySelectorAll('template.tour')[k];if(!t)return;
  const name=tile.querySelector('h3').textContent,line=tile.querySelector('.cap p:last-child').textContent,tag=tile.querySelector('.tag').textContent;
  tile.tabIndex=0;tile.setAttribute('role','button');tile.setAttribute('aria-label','Watch the ad: '+name);
  tile.querySelector('.cap').insertAdjacentHTML('beforeend','<span class="watch">▶ Watch the ad</span>');
  const open=()=>{list=[...t.content.querySelectorAll('img')];info={name,line};i=0;at=[50,60];
    d.style.setProperty('--tone',tile.style.getPropertyValue('--tone'));
    $('shot').classList.toggle('phone',list[0].src.length>0&&k===0);
    $('title').textContent=tag;$('link').href=t.dataset.url;d.showModal();play(!calm)};
  tile.addEventListener('click',open);
  tile.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}});
});
$('close').onclick=()=>d.close();
d.addEventListener('close',stop);
d.addEventListener('click',e=>{if(e.target===d)d.close()});
$('prev').onclick=()=>show(i-1);
$('next').onclick=()=>show(i+1);
$('play').onclick=()=>{if(i===list.length+1){i=0;play(true)}else play(!playing)};
})();
