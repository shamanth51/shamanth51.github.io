// Finished inline frames. Shared primitives keep the payload small.
window.GRAPHICS=(()=>{
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
 const svg=(body,w=24,h=w)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" focusable="false">${body}</svg>`
 const anim=(kind,start,duration,i=0)=>`class="move ${kind}" style="animation-duration:${duration}ms;animation-delay:calc(${start}ms + ${i} * var(--stagger,50ms))"`
 const line=(d,a='')=>`<path pathLength="1" d="${d}" ${a}/>`
 const group=(content,a)=>`<g ${a}>${content}</g>`
 const rect=(x,y,w,h,r=2,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${a}/>`
 const dot=(x,y,r,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${a}/>`
 const tick=(x,y,n,a='')=>line(`M${x} ${y}l${n} ${n} ${2*n} ${-2*n}`,a)
 const rows=(n,x,y,spacing,draw)=>repeat(n,i=>line('M'+x+' '+(y+i*spacing)+draw(i),anim('draw',200,n===6?450:300,i)))
 return {
 // A single ledger changes from source document to a checked report.
 workflow:repeat(4,i=>{
  const at=i*650
  const mark=(k,d=0,t=220)=>`class="move ${k}" style="--d:${at+d}ms;--t:${t}ms"`
  
  const stages=[
   line('M18 17h12M18 26h28M18 35h28M18 44h16',mark('draw',100,350)),
   line('M10 24H54M10 40H54M26 8V56M40 8V56',mark('draw',40,260))+line('M15 43L26 30 36 35 49 19',mark('draw',170,280)),
   repeat(3,j=>line('M29 '+(19+j*13)+'h16')+tick(16,19+j*13,3,mark('draw',100+j*80,190))),
   line('M32 8V56M16 20h10m12 0h10M16 32h10m12 0h10',mark('draw',0,250))+repeat(2,j=>tick(16+j*22,44,3,mark('draw accent',180+j*60,210)))
  ]
  const connector=i===3?'':'<span class="wire" aria-hidden="true"><svg preserveAspectRatio="none" viewBox="0 0 8 8">'+line('M0 0L8 8',mark('connect',450,200))+'</svg></span>'
  return '<div class="stage">'+'<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">'+rect(10,8,44,48,5,mark('paper pop',0,200))+stages[i]+'</svg>'+connector+'</div>'
 }),
 missing:svg(rect(24,16,144,112,8,anim('paper rise',0,350))+line('M24 40H168M40 28h32',anim('draw',100,250))+repeat(3,i=>line('M40 '+[56,72,104][i]+'h64m16 0h32',anim('draw',250,450,i)))+line('M56 88h64m16 0h32',anim('draw accent',800,400)),192,144),
 success:svg(tick(4,12,5,'class="move draw accent" style="animation-duration:var(--dur-base,180ms)"')),
 Excel:svg(rect(2,3,20,18)+line('M2 9H22M9 3V21M2 15H22',anim('draw',0,500))+repeat(3,i=>line('M12 '+(6+6*i)+'h6',anim('slide accent',450,350,i)))),
 SQL:svg(repeat(3,i=>rect(2,3+7*i,8,4,1,anim('fade',0,250,i)))+line('M10 5H14V19H10M10 12H18',anim('draw',250,500))+dot(20,12,2,anim('pop accent',700,300))),
 hero:svg(
 group(rect(24,16,224,192,12,'class="paper"')+line('M24 56H248M40 36h64M208 36h24')+line('M160 56V208',anim('draw',260,460)),anim('rise',0,400))+
 rows(6,40,76,22,i=>'h'+[80,104,64,96,72,88][i]+'M176 '+(76+22*i)+'h48')+
 repeat(4,i=>rect(280+40*i,184-[40,72,56,96][i],24,[40,72,56,96][i],3,anim('transfer',600,550,i)))+
 line('M280 112L320 72 360 88 424 32',anim('draw',1100,800))+
 group(dot(432,176,32,'class="paper"')+tick(414,176,12),anim('pop accent',1800,500)),480,224),
 monogram:svg(group(line('M38 26C22 12 6 33 24 39S36 67 14 54M80 28A19 19 0 1 0 80 54V41H65M90 58h1',anim('draw',0,900)),'class="letters"')+dot(90,58,4,anim('ink',900,300)),104,80),
 Accounting:svg(group(rect(3,3,17,18)+line('M7 3V21'),anim('fade',0,300))+repeat(3,i=>line('M10 '+(7+4*i)+'h'+(i===2?2:6),anim('slide',200,300,i)))+group(dot(18,17,5,'class="paper"')+tick(15,17,2,anim('draw',600,400)),anim('fade accent',600,150))),
 Finance:svg(line('M12 3V21M7 21H17',anim('fade',0,300))+group(line('M5 6H19')+group(repeat(2,i=>line('M'+(5+14*i)+' 6l-4 9h8l-4-9M'+(1+14*i)+' 15q4 5 8 0')),anim('fade',200,250)),anim('level',450,550))+dot(12,6,1,anim('ink accent',850,150))),
 Analytics:svg(line('M3 18L9 9 15 14 21 5',anim('draw',0,800))+repeat(4,i=>dot(3+i*6,[18,9,14,5][i],1.7,anim('pop paper'+(i===3?' accent':''),650,300,i)))),
 MIS:svg(rect(2,2,20,20,3,anim('fade',0,300))+repeat(4,i=>rect(6+i%2*7,6+Math.floor(i/2)*7,5,5,1,anim('fade paper'+(i===3?' accent':''),300,450,i))))
 }
})()

// Original 24-unit line symbols, shared by the portrait, rails and skills.
window.toolMark=key=>{
 const logo={gmail:'gmail.svg',sql:'sql.webp',tally:'tallyprime.webp',excel:'excel.svg',power:'powerbi.svg',python:'python.svg',linkedin:'linkedin.svg',github:'github.svg'}[key]
 if(logo)return '<img class="appMark" src="assets/logos/'+logo+'" alt="" width="36" height="36">'
 const accents={
  gst:'<path fill="#84e4c3" d="M8 2H16L22 8V16L16 22H8L2 16V8Z"/>',
  portfolio:'<path fill="#92c9ff" d="M10 3A9 9 0 1 0 21 14H10Z"/><path fill="#68dfbb" d="M14 2V10H22Z"/>',
  statements:'<path fill="#94d4fb" d="M5 2H15L20 7V22H5Z"/>',
  mis:'<path fill="#a6e8d7" d="M2 3H22V18H2Z"/><path fill="#89b6ff" d="M10 3H22V10H10Z"/>',
  accounting:'<path fill="#bdb6ff" d="M5 2H20V22H5Z"/>',
  analysis:'<circle cx="10" cy="10" r="7" fill="#86e0ce"/>',
  payable:'<path stroke="#448bee" stroke-width="4" d="M4 7H19"/><path stroke="#39c8a0" stroke-width="4" d="M5 17H20"/>'
 }
 const marks={
 linkedin:'M5 9v11M5 4v1M11 20V9m0 5c0-7 9-7 9-1v7',
 github:'M8 21v-3c-4 1-4-2-6-3M8 18l1-2Q2 15 4 8L4 3l5 2q3-1 6 0l5-2v5q2 7-5 8l1 2v3',
 sql:'M3 3H21V7H3ZM3 10H21V14H3ZM3 17H21V21H3ZM7 3V7M7 10V14M7 17V21',
 python:'M7 7L2 12 7 17M17 7L22 12 17 17M14 3L10 21',
 excel:'M3 3H21V21H3ZM3 9H21M3 15H21M9 3V21M15 3V21M16 18l1 1 3-3',
 power:'M3 20V13H6V20ZM10 20V9H13V20ZM17 20V5H20V20ZM3 8L9 4 13 5 18 2',
 tally:'M2 4H22V20H2ZM12 4V20M5 9H9M15 9H19M5 14H9M15 14H19',
 gst:'M8 2H16L22 8V16L16 22H8L2 16V8ZM8 16L16 8M8 8h1M15 16h1',
 statements:'M5 2H15L20 7V22H5ZM14 2V8H20M8 11H16M8 15H16M8 19H13',
 mis:'M2 3H22V18H2ZM10 3V18M10 10H22M8 22H16M12 18V22M5 14V9M7 14V6',
 payable:'M3 7H21L16 2M21 17H3L8 22M21 7L16 12M3 17L8 12',
 portfolio:'M10 3A9 9 0 1 0 21 14H10ZM14 2V10H22A9 9 0 0 0 14 2Z',
 analysis:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15L22 22M6 12L9 9 11 11 14 7',
 accounting:'M5 2H20V22H5ZM2 6H7M2 12H7M2 18H7M10 12L13 15 17 9'
 }
 return '<svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">'+(accents[key]||'')+'<path d="'+(marks[key]||marks.accounting)+'"/></svg>'
}
