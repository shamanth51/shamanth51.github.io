// One observer for all illustrations. Static until supported and requested.
window.startGraphics=()=>{
 const root=document.documentElement,os=matchMedia('(prefers-reduced-motion: reduce)')
 const items=[...document.querySelectorAll('[data-graphic]')]
 const button=document.querySelector('#reduce')
 let reduced=false
 try{reduced=localStorage.getItem('sg-reduce')==='yes'}catch{}
 const enabled=()=>!os.matches&&!reduced&&window.SITE?.settings?.motionGraphics!==false
 const play=el=>{
  if(!enabled()||el.hasAttribute('data-static'))return
  el.removeAttribute('data-play')
  void el.offsetWidth
  el.setAttribute('data-play','')
 }
 function sync(){
  root.dataset.motion=os.matches||reduced?'reduced':'full'
  window.refreshReveals?.();window.refreshTools?.();window.refreshPointer?.()
  if(!enabled())items.forEach(el=>el.removeAttribute('data-play'))
  if(button){
   button.disabled=os.matches
   button.textContent=os.matches?'Reduced motion (system)':reduced?'Allow motion':'Reduce motion'
   button.setAttribute('aria-pressed',String(os.matches||reduced))
  }
  document.querySelectorAll('[data-replay]').forEach(b=>b.disabled=!enabled())
 }
 if(button)button.onclick=()=>{reduced=!reduced;try{localStorage.setItem('sg-reduce',reduced?'yes':'no')}catch{}sync()}
 os.addEventListener('change',sync)
 sync()
 startTools(enabled)
 if(document.querySelector("main")?.id==="main")startPointer(enabled)
 if(!window.IntersectionObserver)return
 root.classList.add('js')
 startReveals(enabled)
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(!e.isIntersecting)return
  const el=e.target
  observer.unobserve(el)
  play(el)
  const card=el.closest('.expertise')
  if(!card||el.closest(".skill"))return
  let next=performance.now()+1500
  function replay(ev){
   if(!enabled()||!matchMedia('(hover:hover)').matches||performance.now()<next||card.contains(ev.relatedTarget))return
   next=performance.now()+1500
   card.querySelectorAll("[data-graphic]").forEach(play)
  }
  card.addEventListener('mouseenter',replay)
  card.addEventListener('focusin',replay)
 }),{threshold:0})
 window.watchGraphic=el=>observer.observe(el)
 items.filter(el=>!el.hasAttribute('data-static')).forEach(el=>observer.observe(el))
 document.querySelectorAll('[data-replay]').forEach(b=>b.onclick=()=>play(b.parentElement.querySelector('[data-graphic]')))
}

// Build both the live view and the HTML fallback from SITE.
window.skillList=site=>{
 const optional=(site.optionalSkills||[]).filter(t=>t.level&&t.atWork).map(t=>({...t,symbol:t.name,display:t.name}))
 return [...new Map([...site.skills.flatMap(g=>g.items),...optional].reverse().map(t=>[t.symbol,t])).values()].reverse()
}
window.levelText=t=>t.level==='working'?'Hands-on':'Foundations'
window.connectLinks=site=>{
 const {contact}=site
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 const links=['linkedin','github'].filter(k=>/^https?:\/\//.test(contact[k])).map(k=>
 '<div class="pull"><a target="_blank" rel="noopener noreferrer" href="'+safe(contact[k])+'">'+toolMark(k)+(k==='linkedin'?'LinkedIn':'GitHub')+'<span aria-hidden="true">↗</span></a></div>').join('')
 const address=contact.email?.trim()
 const gmail=address?'<div class="pull"><a href="mailto:'+safe(address)+'" aria-label="Gmail — email '+safe(address)+'" title="'+safe(address)+'">'+toolMark('gmail')+'Gmail<span aria-hidden="true">↗</span></a></div>':''
 return links||gmail?'<div class="pills" id="connect">'+links+gmail+'</div>':''
}
window.toolContent=site=>{
 const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
 const list=skillList(site), keys=['sql','python','excel','power','tally']
 const row=a=>a.length?'<div class="rail"><ul>'+a.map(t=>
 '<li tabindex="0" class="tool '+safe(t.level)+'"><span data-graphic="'+safe(t.symbol)+'">'+toolMark(t.symbol)+'</span><div>'+safe(t.display)+'<small>'+levelText(t)+'</small></div></li>'
 ).join('')+'</ul></div>':''
 const first=keys.map(k=>list.find(t=>t.symbol===k)).filter(Boolean)
 return first.length?'<h2>Tools I use</h2><p>Hands-on means I use the tool in practice. Foundations means I’m learning the core features.</p><div class="meter"></div>'+row(first):''
}
const toolkit=document.getElementById('toolkit')
function startTools(enabled){
 if(!toolkit)return
 const el=toolkit, find=q=>[...el.querySelectorAll(q)]
 el.innerHTML=toolContent(window.SITE)
 document.querySelector('#skills').before(el)
 const touch=matchMedia('(hover:hover) and (pointer:fine)')
 const pills=find('.pull'), rails=find('.rail')
 let active=false,shown=false,id=0,prev=0,y=scrollY,last=0,boost=0
 const set=(e,k,v)=>e.style.setProperty('--'+k,v)
 const items=rails.map(r=>{
  const ul=r.firstChild,track=document.createElement('div')
  track.className='belt'
  r.append(track)
  const copy=()=>{
   const l=ul.cloneNode(true)
   l.setAttribute('aria-hidden','true')
   l.querySelectorAll('li').forEach(li=>li.removeAttribute('tabindex'))
   return l
  }
  const half=document.createElement('div')
  half.append(copy())
  track.append(half,half.cloneNode(true))
  let hold=false
  const state={r,track,speed:1,goal:1,from:1,at:0}
  function pause(){
   const goal=hold||r.matches(':focus-within')?0:1
   if(goal!==state.goal){Object.assign(state,{goal,from:state.speed,at:performance.now()});wake()}
  }
  r.onmouseenter=()=>{hold=touch.matches;pause()}
  r.onmouseleave=()=>{hold=false;pause()}
  r.onfocusin=pause
  r.onfocusout=()=>queueMicrotask(pause)
  r.onpointerover=e=>{
   const chip=e.target.closest('li')
   if(!chip||chip.contains(e.relatedTarget)||!enabled()||!touch.matches)return
   const mark=chip.firstChild
   if(performance.now()<(mark.lock||0))return
   mark.lock=performance.now()+1500
   mark.removeAttribute('data-play');void mark.offsetWidth;mark.setAttribute('data-play','')
  }
  return state
 })
 // Evaluate the ease-out curve for the velocity envelope.
 function ease(t){
  if(t>=1)return 1
  let a=0,b=1,x
  for(let i=0;i<10;i++){x=(a+b)/2;if(.6*x+.4*x*x*x<t)a=x;else b=x}
  return 1-(1-x)**2*(1-.4*x)
 }
 function wake(){
  if(!id&&active&&enabled())id=requestAnimationFrame(frame)
 }
 let mouse
 function frame(now){
  id=0
  const dy=scrollY-y
  if(dy){
   boost=Math.sign(dy)*Math.min(3,1+Math.abs(dy)*16/Math.min(48,Math.max(16,now-prev)))-1
   last=now;y=scrollY
  }
  prev=now
  const rate=1+boost*(1-ease((now-last)/800))
  let more=now-last<800
  for(const s of items){
   const t=(now-s.at)/300
   s.speed=s.from+(s.goal-s.from)*ease(t)
   if(t<1)more=true
   const animation=s.track.getAnimations()[0]
   if(animation){
    if(animation.currentTime<60000)animation.currentTime+=950000
    animation.playbackRate=rate*s.speed
   }
  }
  const box=el.getBoundingClientRect()
  set(el,'progress',Math.min(1,Math.max(0,(innerHeight-box.top)/(innerHeight+box.height))))
  if(more)wake()
 }
 const change=()=>{
  const run=enabled()&&touch.matches
  el.classList.toggle('drift',run)
  active=shown&&!document.hidden&&run
  el.classList.toggle('halt',!active)
  cancelAnimationFrame(id);id=0
  y=scrollY;boost=0;mouse=null
  if(active)wake()
 }
 touch.addEventListener('change',change)
 window.refreshTools=change
 if(!window.IntersectionObserver||!Element.prototype.getAnimations)return
 new IntersectionObserver(([e])=>{
  shown=e.isIntersecting
  if(e.isIntersecting)el.setAttribute('data-play','')
  change()
 },{threshold:[0,.15,.25,.4]}).observe(el)
 document.addEventListener('visibilitychange',change)
 addEventListener('scroll',wake,{passive:true})
 change()
}

// A single damped loop drives the pointer and the portrait.
function startPointer(enabled){
 const root=document.documentElement,fine=matchMedia('(pointer:fine) and (hover:hover)')
 const hero=document.querySelector('.editorial')
 const layers=[...document.querySelectorAll('.depth')]
 const depths=[-.024,-.009,.014]
 const create=cls=>{
  const el=document.createElement('div')
  el.className=cls;el.setAttribute('aria-hidden','true');document.body.append(el)
  return el
 }
 const spot=create('spotlight'),dot=create('pointerDot'),ring=create('pointerRing')
 const offset=(el,x,y)=>el.style.transform='translate3d('+x+'px,'+y+'px,0)'
 const clamp=n=>Math.max(-1,Math.min(n,1))
 let x=0,y=0,rx=0,ry=0,hx=0,hy=0,dx=0,dy=0,frame=0,inside=false,visible=false,card,mag
 function draw(){
  frame=0
  if(!enabled()||document.hidden||!inside)return
  rx+=(x-rx)*.16;ry+=(y-ry)*.16
  offset(ring,rx,ry);offset(spot,rx,ry)
  if(visible){
   hx+=(dx-hx)*.07;hy+=(dy-hy)*.07
   layers.forEach((layer,i)=>offset(layer,-hx*depths[i],-hy*depths[i]))
  }
  if(Math.abs(x-rx)+Math.abs(y-ry)+(visible?Math.abs(dx-hx)+Math.abs(dy-hy):0)>.2)frame=requestAnimationFrame(draw)
 }
 const wake=()=>{if(!frame&&inside)frame=requestAnimationFrame(draw)}
 function reset(){
  inside=false;cancelAnimationFrame(frame);frame=0
  root.classList.remove('tracking','pressed')
  card?.removeAttribute('style');mag?.removeAttribute('style');card=mag=null
  layers.forEach(l=>l.style.removeProperty('transform'))
  hx=hy=dx=dy=0
 }
 function sync(){
  reset()
  root.classList.toggle('fineMotion',enabled()&&fine.matches)
 }
 window.refreshPointer=sync
 fine.addEventListener('change',sync);sync()
 document.addEventListener('visibilitychange',()=>{reset();root.classList.toggle('hiddenTab',document.hidden)})
 window.addEventListener('blur',reset)
 document.addEventListener('keydown',reset)
 document.documentElement.addEventListener('pointerleave',reset)
 document.addEventListener('pointercancel',reset)
 document.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='mouse')reset()
  else root.classList.add('pressed')
 })
 document.addEventListener('pointerup',()=>root.classList.remove('pressed'))
 if(hero)new IntersectionObserver(([e])=>{
  visible=e.isIntersecting
  hero.classList.toggle('inView',visible)
  if(visible)wake()
 }).observe(hero)
 document.addEventListener('pointermove',e=>{
  if(!enabled()||!fine.matches||e.pointerType!=='mouse'||e.target.closest('input,textarea,select,iframe')){reset();return}
  x=e.clientX;y=e.clientY
  if(!inside){rx=x;ry=y;inside=true}
  offset(dot,x,y);root.classList.add('tracking')
  if(visible){
   const b=hero.getBoundingClientRect()
   dx=hero.contains(e.target)?x-b.left-b.width/2:0
   dy=hero.contains(e.target)?y-b.top-b.height/2:0
  }
  const c=e.target.closest('.field'),m=e.target.closest('.btn,.pull a')
  if(card!==c){card?.removeAttribute('style');card=c}
  if(mag!==m){mag?.removeAttribute('style');mag=m}
  if(card&&!card.matches(':focus-visible')){
   const b=card.getBoundingClientRect(),u=clamp(2*(x-b.left)/b.width-1),v=clamp(2*(y-b.top)/b.height-1)
   for(const [k,z] of Object.entries({ax:-8*v+'deg',ay:8*u+'deg',gx:50+50*u+'%',gy:50+50*v+'%'}))card.style.setProperty('--'+k,z)
  }
  if(mag){
   const b=mag.getBoundingClientRect(),u=x-b.left-b.width/2,v=y-b.top-b.height/2
   const f=Math.min(.13,8/(Math.hypot(u,v)||1))
   mag.style.setProperty('--mx',u*f+'px');mag.style.setProperty('--my',v*f+'px')
  }
  const label=card?'Tilt':e.target.closest('a')?'Open':''
  if(ring.textContent!==label)ring.textContent=label
  wake()
 },{passive:true})
 const fields=document.querySelectorAll('.field')
 const reveal=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.intersectionRatio>=.4){e.target.setAttribute('data-play','');reveal.unobserve(e.target)}
 }),{threshold:.4})
 fields.forEach(el=>{
  reveal.observe(el)
  const pulse=()=>{
   if(!enabled()||!fine.matches||performance.now()<(el.lock||0))return
   el.lock=performance.now()+1500
   el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse')
  }
  el.onmouseenter=el.onfocus=pulse
 })
}

// Reveal each block once. Keep the underlying content visible without JS.
function startReveals(enabled){
 const root=document.documentElement
 const seen=new WeakSet()
 const io=new IntersectionObserver(entries=>{
  for(const {target:el,isIntersecting} of entries){
   if(!isIntersecting)continue
   io.unobserve(el)
   if(enabled()&&!el.matches(':focus-within')){
    el.classList.add('entering')
    if(el.closest('.milestones'))el.classList.add('connected')
    if(el.matches('.placement'))el.classList.add('sequence')
    const finish=e=>{
     if(e.target!==el) return
     el.classList.remove('entering')
     el.removeEventListener('animationend',finish)
    }
    el.addEventListener('animationend',finish)
   }
  }
 },{rootMargin:"0px 0px 100px 0px"})
 const scan=()=>{
  const nodes=document.querySelectorAll('.evidence,main>section>h2,main>section>p,main>h1,main>.bio,main>.policy>section,.placement,.field,.grid>.box,.strip>div,.steps>div,.stats>div,.question,.pull,main>section>.row,main>section>details,footer,#toolkit>h2')
  for(const el of nodes){
   if(seen.has(el))continue
   seen.add(el)
   const i=[...el.parentElement.children].indexOf(el)
   el.style.setProperty('--delay',el.matches('.evidence,.field,.box,.pull,.steps>div,.strip>div,.stats>div,.question')?(i%4)*85+'ms':'0ms')
   if(enabled()){io.observe(el)}
  }
 }
 window.refreshReveals=()=>{
  if(!enabled()){
   io.disconnect()
   root.classList.add('stillStart')
   document.querySelectorAll(".entering,.sequence").forEach(el=>el.classList.remove("entering","sequence"))
  }
 }
 scan()
 if(!enabled())root.classList.add('stillStart')
}
