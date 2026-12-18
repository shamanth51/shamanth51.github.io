// Render the same content on every page, even when opened directly from disk.
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)]
const page=document.body.dataset.page, query=new URLSearchParams(location.search)
const local=['localhost','127.0.0.1'].includes(location.hostname)||location.protocol==='file:'
const preview=local&&query.get('preview')==='1'
const D=window.SITE||{},P=D.profile||{},C=D.contact||{},E=D.education||[],X=D.experience||[]
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const ok=s=>!!s&&!String(s).trim().startsWith('[')
const path=u=>ok(u)&&!/^(?:javascript|data|vbscript):/i.test(u)?esc(u):''
const map=(xs,f)=>(xs||[]).map(f).join('')
const done=p=>['completed','published'].includes(p.status)
const projects=(D.projects||[]).filter(p=>preview||done(p)), articles=(D.articles||[]).filter(a=>preview||a.published&&ok(a.body)&&ok(a.title))
const icons={moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',sun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',menu:'M3 6h18M3 12h18M3 18h18',pin:'M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',cap:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6M22 10v7',bank:'M2 8l10-6 10 6H2M5 11v7m5-7v7m4-7v7m5-7v7M2 21h20',work:'M3 7h18v14H3zM8 7V3h8v4M3 12q9 4 18 0M12 13v3',grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',mail:'M2 5h20v14H2zM2 6l10 8L22 6',file:'M5 2h9l5 5v15H5zM14 2v6h5M9 12h6m-6 4h5'}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const link=(url,label,cls='')=>path(url)?'<a class="'+cls+'" href="'+path(url)+'">'+label+'</a>':''
const nav=(id,t)=>link(id+'.html',t,page===id?'active':'')
const brand=link('index.html',esc((P.brand||'SG.').replace(/\.$/,'')) .replace(/G$/, '<span>G</span>')+'<em>.</em>','brand')
const more=articles.length?nav('insights','Insights'):''
const menu=nav('index','Home')+nav('projects','Projects')+nav('about','About')+nav('workflow','Workflow')+more+nav('recruiter','Recruiter Hub')
$("header").classList?.remove("static-head")
$('header').innerHTML=brand+'<nav id="nav">'+menu+'</nav><div class="row"><button id="theme" aria-label="Switch theme"></button>'+link('contact.html','Contact me','btn')+'<button id="menu" aria-label="Navigation" aria-controls="nav" aria-expanded="false">'+icon('menu')+'</button></div>'
const theme=t=>{document.documentElement.dataset.theme=t;$('#theme').innerHTML=icon(t==='dark'?'sun':'moon');$('#theme').ariaLabel='Use '+(t==='dark'?'light':'dark')+' mode'}
let mode=matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'
try{mode=localStorage.getItem('sg-theme')||mode}catch{}
theme(mode)
$('#theme').onclick=()=>{theme(mode=mode==='dark'?'light':'dark');try{localStorage.setItem('sg-theme',mode)}catch{}}
function toggle(on){$('#nav').classList.toggle('open',on);$('#menu').setAttribute('aria-expanded',on)}
$('#menu').onclick=()=>toggle(!$('#nav').classList.contains('open'))
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#nav').classList.contains('open')){toggle(false);$('#menu').focus()}})
document.addEventListener('click',e=>{if(!e.target.closest('header'))toggle(false)})
const chip=t=>'<span class="chip">'+esc(t)+'</span>',chips=xs=>'<div class="row">'+map(xs,chip)+'</div>'
const box=(t,v)=>'<div class="box"><h3>'+esc(t)+'</h3>'+v+'</div>'
const section=(t,v)=>v?'<section><h2>'+esc(t)+'</h2>'+v+'</section>':''
const grid=v=>v?'<div class="grid">'+v+'</div>':''
const para=v=>ok(v)?'<p>'+esc(v)+'</p>':''
const title=(t,v='')=>'<h1>'+esc(t)+'</h1>'+para(v)
const slot=t=>preview?'<div class="slot">Placeholder · '+esc(t)+'</div>':''
const mail='mailto:'+C.email
const resume=path(P.resumePath)?'<a class="btn line" download href="'+path(P.resumePath)+'">Download resume</a>':''
const actions='<div class="row">'+link(mail+'?subject=Interview%20request',icon('mail')+'Request an interview','btn')+resume+link(C.calendly,'Schedule a conversation','btn line')+'</div>'
const social='<div class="row links">'+link(mail,esc(C.email))+map(['LinkedIn','GitHub','Instagram','Behance','Medium'],k=>link(C[k.toLowerCase()],k))+'</div>'
const badge=P.availability==='open'?'<span class="badge">Open to work</span>':''
const meta='<div class="row meta">'+icon('pin')+esc(P.location)+'<i></i>'+icon('cap')+esc(P.degreeLine)+'</div>'
const graphic=id=>'<div data-graphic="'+esc(id)+'"></div>'
const portrait='<div class="portrait">'+(path(P.photo)?'<img width="1254" height="1254" fetchpriority="high" alt="'+esc(P.photoAlt||P.name)+'" src="'+path(P.photo)+'">':graphic('monogram'))+'</div>'
// One Excel chip. Keep both underlying skill records and levels.
const skills=window.skillList(D)
const labels={tally:'Tally',gst:'GST'}
const art='<div class="scene"><div class="orbitPlane depth" aria-hidden="true"><div class="orbit"></div><div class="orbit inner"></div><span>₹</span><span>%</span></div><div class="keyline depth" aria-hidden="true"></div><div class="photo-plane depth">'+portrait+'</div></div>'
const hero='<div class="hero editorial"><div class="intro">'+badge+meta+'<h1 aria-label="'+esc(P.headline)+'">'+map(P.headline.replace(/ G\.$/,'. G').split(' '),(w,i)=>'<span data-word="'+esc(w)+'" style="--i:'+i+'">'+esc(w)+'</span>'+(i===0?' ':i===1?'<br>':''))+'</h1>'+para(P.subheadline)+'<p class="roles">'+esc(D.careerFocus || P.targetRoles.join(' · '))+'</p><div class="row">'+link('proof-of-work.html',icon('file')+'View proof of work<span class="nudge">↗</span>','btn')+resume+'</div></div>'+art+'</div>'
// Keep proficiency tied to the source skill, even if its label changes.
const financeItems=skills.filter(t=>!['sql','excel','power','python','tally'].includes(t.symbol))
const financeRow=t=>{
 const [name,task,cta,url]=D.financeProfile[t.symbol]||[t.display,t.atWork]
 const mark='<span class="mark" aria-hidden="true">'+toolMark(t.symbol)+'</span>'
 if(t.level==='learning')return '<div class="practiceLine">'+mark+'<div><h4>'+esc(name)+'</h4>'+para(task)+'</div></div>'
 return '<article class="field" tabindex="0"><div class="face"><div class="glare"></div>'+mark+'<small>'+levelText(t)+'</small><h3>'+esc(name)+'</h3>'+para(task)+(cta?link(url,esc(cta)+' ↗','financeLink'):'')+'</div></article>'
}
const field=para(D.financeProfile.intro)+'<div class="fields">'+map(financeItems.filter(t=>t.level==='working'),financeRow)+'</div><div class="practiceHead"><h3>Foundations</h3>'+link('workflow.html','See my reporting workflow →','financeLink')+'</div><div class="focusList">'+map(financeItems.filter(t=>t.level==='learning'),financeRow)+'</div>'
const emblem=x=>path(x.logo)?'<img class="emblem" width="48" height="48" src="'+path(x.logo)+'" alt="">':''
const work=map(X,x=>'<div class="placement"><div class="employer">'+(emblem(x)||'<span class="emblem">'+icon('work')+'</span>')+'<h3>'+esc(x.organisation)+'</h3>'+para(x.role+' · '+x.period)+'</div><ol>'+map(x.flow,(v,i)=>'<li>'+toolMark(['statements','accounting','excel'][i])+'<div>'+esc(v)+'<small>'+esc((x.steps||['Checked invoices','Supported billing','Entered data for reports'])[i])+'</small></div></li>')+'</ol></div><details class="sgRole"><summary>My responsibilities at '+esc(x.organisation)+'</summary>'+para(x.summary)+'</details>')
const strip='<div class="strip">'+map([...E,...X.filter(x=>x.logo)],(x,i)=>'<div><b>'+(path(x.logo)?'<img alt="" width="54" height="54" src="'+path(x.logo)+'">':icon(x.role?'work':i?'bank':'cap'))+'</b><div><strong>'+esc(x.shortName||x.organisation)+'</strong><small>'+esc(x.qualification||x.role)+' · '+esc(x.period)+'</small></div></div>')+'</div>'
const about=para(P.summary)+para(P.objective)+chips(P.targetRoles)
const caseUrl=p=>'case-study.html?id='+encodeURIComponent(p.id)
function cover(p){
 const image=p.caseStudy?.gallery?.find(g=>path(g.src))
 if(!done(p))return preview?'<div class="slot"><span class="wireframe" aria-hidden="true"></span>Planned · Preview coming soon</div>':''
 return image?'<img loading="lazy" src="'+path(image.src)+'" alt="'+esc(image.alt)+'">':''
}
const cards=list=>grid(map(list,p=>link(caseUrl(p),'<small>'+esc(p.category)+' · '+esc(p.status)+(p.completedOn?' · '+esc(p.completedOn):'')+'</small><h3>'+esc(p.title)+'</h3>'+para(p.summary)+chips(p.tools)+(p.id==='mba-rebalancing'?para(p.caseStudy.methodology[0]):'')+cover(p)+'<strong>'+(done(p)?'View case study':'View plan')+'</strong>','box project')))
const expert=grid(map(D.skills,g=>box(g.group,graphic(g.group)+map(g.items,s=>{let p=projects.find(p=>s.evidenceProjectIds?.includes(p.id));return '<div class="skill">'+(s.name==='SQL'||s.name.startsWith('Excel formulas')?graphic(s.name.split(' ')[0]):'')+(p?link(caseUrl(p),esc(s.name)):esc(s.name))+'<small>'+esc(s.level)+'</small></div>'}))))
const timeline='<div class="steps milestones">'+map(D.timeline,(t,i)=>{
 const source=[...E,...X].find(item=>item.logo&&item.logo.endsWith('/'+t.mark+'.webp'))
 const mark=source?'<img width="52" height="52" src="'+path(source.logo)+'" alt="">':icon(t.mark==='work'?'work':'cap')
 const curve=i===D.timeline.length-1?'':'<span class="journeyLine" aria-hidden="true"><svg viewBox="0 0 120 48" preserveAspectRatio="none"><path d="M0 24 C32 24 30 4 60 4 S88 24 120 24" vector-effect="non-scaling-stroke"/></svg></span>'
 return '<div>'+curve+'<b class="milestoneMark"  aria-hidden="true">'+mark+'</b><small>'+esc(t.period)+'</small><h3>'+esc(t.label)+'</h3>'+para(t.description)+'</div>'
})+'</div>'
const workflow=graphic('workflow')
const faq=map(D.faq,(f,i)=>'<div class="question"><button aria-expanded="false" aria-controls="answer'+i+'">'+esc(f.question)+'</button><div hidden id="answer'+i+'">'+para(f.answer)+'</div></div>')
const stats='<div class="stats">'+map([[E.length,'Degrees'],[X.filter(x=>/intern/i.test(x.role)).length,'Internships'],[projects.filter(done).length,'Completed projects'],...['in progress','planned'].map(s=>[projects.filter(p=>p.status===s).length,s])],([n,t])=>n?'<div><strong data-count="'+n+'">'+n+'</strong>'+t+'</div>':'')+'</div>'
const notes=xs=>grid(map(xs,a=>link('article.html?slug='+encodeURIComponent(a.slug),esc(a.title)+chips(a.tags),'box')))
const training=grid(map((D.proofOfWork||[]).filter(f=>f.type==='Certificate'&&path(f.path)),f=>box(f.title,para([f.issuer,f.date].filter(Boolean).join(' · '))+para(f.summary)+link(f.path,'View certificate (PDF)','btn line'))))
const example='<details class="practice"><summary>Practice example · Tracking unpaid invoices in Excel</summary><p>Sample data, not client work</p><table><thead><tr><th>Invoice</th><th>Billed</th><th>Paid</th><th>Due</th></tr></thead><tbody><tr><td>A</td><td>₹4,000</td><td>₹1,500</td><td>₹2,500</td></tr><tr><td>B</td><td>₹3,000</td><td>₹3,000</td><td>₹0</td></tr></tbody></table><p>Subtract the payment from the billed amount with <code>=B2-C2</code>. Copy the formula down column D. Use <code>=SUM(D2:D3)</code> to find the outstanding balance of ₹2,500. Only invoice A needs follow-up.</p></details>'
const practical=grid(map(D.practicalSkills,([skill,task])=>box(skill,para(task))))
// Keep research and training distinct, with a consistent action column.
const entry=(url,type,heading,description,action,mark)=>'<a class="evidence" href="'+path(url)+'"><span class="evidenceType">'+toolMark(mark)+esc(type)+'</span><div><h3>'+esc(heading)+'</h3>'+para(description)+'</div><strong>'+esc(action)+' <span aria-hidden="true">↗</span></strong></a>'
const research=map(projects.filter(done),p=>entry(caseUrl(p),'MBA research',p.title,p.caseStudy?.highlight||p.caseStudy?.methodology?.[0]||p.summary,'Read case study','portfolio'))
const credentials=map(D.proofOfWork.filter(f=>f.type==='Certificate'&&path(f.path)),f=>entry(f.path,'Training',f.title,f.issuer+' · '+f.date,'View certificate (PDF)','statements'))
const highlights='<section class="evidenceList" id="work"><div class="evidenceHead"><h2>Featured work and training</h2>'+link('projects.html','All projects →')+'</div>'+research+credentials+'</section>'
const lab=section('Excel practice',example.replace('<details class="practice">','<details open class="practice">')+link('workflow.html','How I check the figures','btn line'))
const glanceMarks=['M2 9l10-5 10 5-10 5zM6 11v6q6 4 12 0v-6M22 9v7','M3 7h18v13H3zM8 7V4h8v3M3 11q9 5 18 0M12 13v3','M10 3a9 9 0 1 0 11 11H10zM14 2v8h8a9 9 0 0 0-8-8Z','M4 20V12h3v8zM11 20V8h3v12zM18 20V4h3v16z']
const glance='<aside class="sgGlance" aria-label="Finance at a glance"><div class="sgFacts">'+map(D.glance||[],([label,value],i)=>'<div style="--seq:'+i+'"><details name="finance-facts"><summary><span class="sgLabel"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="'+glanceMarks[i]+'"/></svg>'+esc(label)+'</span><strong>'+esc(value)+'</strong></summary>'+para(D.glanceNotes[i])+'</details></div>')+'</div></aside>'
const home=hero+glance+section('Experience',work).replace('<section>', '<section id="finance-experience">')+highlights+section('Finance skills',field).replace('<section>', '<section id="skills">')+section('About me',about+practical)+stats+section('My timeline',timeline).replace('<section>', '<section id="timeline">')+section('How I work',workflow+example+link('workflow.html','See a worked example','btn line'))+section('Insights',notes(articles.slice(0,3)))+section('Recruiter FAQ',faq)+section('Find me online',connectLinks(D)+actions)
const files=[...(D.proofOfWork||[]),...projects.flatMap(p=>p.caseStudy?.downloads||[]),...X.filter(x=>x.publishPermission===true).flatMap(x=>['certificate','report'].map(k=>({title:x.organisation+' '+k,type:'Internship',path:x[k]})))]
const fileCard=f=>path(f.path)?box(f.title,para([f.issuer,f.date].filter(Boolean).join(' · '))+para(f.summary)+'<small>'+esc([f.type,f.path.split('.').pop().toUpperCase(),f.size].filter(Boolean).join(' · '))+'</small>'+link(f.path,'Open file','btn line')+(/\.pdf$/i.test(f.path)?'<details><summary>Preview PDF</summary><iframe loading="lazy" title="'+esc(f.title)+'" src="'+path(f.path)+'"></iframe></details>':'')):slot(f.title)
const missing=graphic('missing')+title('This page is missing','The link may have changed. Explore my work or return to the homepage.')+link('index.html','Home','btn line')+link('projects.html','Browse projects','btn')
const share='<button class="btn line" id="copy">Copy page link</button>'
function study(p){
 if(!p)return missing
 const c=p.caseStudy||{}
 document.title=p.title+' | '+P.name
 const fields={role:'My role',executiveSummary:'Context',problem:'Research or business question',objectives:'Objectives',dataset:'Data',strategy:'Strategy',methodology:'Method',analysis:'Analysis',findings:'Results',recommendations:'Recommendations',skills:'Skills demonstrated'}
 return link('projects.html','All projects','back')+title(p.title,p.summary)+chips([...new Set([p.status,p.category,...(p.tools||[]),p.completedOn].filter(Boolean))])+para(p.dataNote)+(c.frequency?'<figure class="freq"><figcaption>How often did respondents rebalance?</figcaption>'+para(c.highlight)+map(c.frequency,([label,n])=>'<div><span>'+esc(label)+'</span><i aria-hidden="true"><b style="width:'+n+'%"></b></i><strong>'+n+'%</strong></div>')+'<small>Source · MBA survey, Table 4.11 · 100 responses</small></figure>':'')+grid(map(Object.entries(fields),([k,t])=>{let v=c[k],b=Array.isArray(v)?map(v,para):para(v);return b?box(t,b):slot(t)}))+grid(map(c.gallery,g=>path(g.src)?'<img loading="lazy" src="'+path(g.src)+'" alt="'+esc(g.alt)+'">':'')||slot('Screenshots'))+grid(map(c.downloads,fileCard)||slot('Files and reports'))+link(c.repository,'View repository','btn line')+link(c.dashboard,'Open dashboard','btn line')+(/^https:\/\/(www\.youtube-nocookie\.com\/embed\/|player\.vimeo\.com\/video\/)[\w-]+$/.test(c.video)?'<iframe loading="lazy" allowfullscreen title="Project demonstration" src="'+path(c.video)+'"></iframe>':slot('Video'))+(p.id==='mba-rebalancing'?grid(map(files.filter(f=>f.title==='MBA research report'&&path(f.path)),fileCard))+demo:'')+share
}
// Interactive illustration, kept separate from research evidence.
const demo=section('Try an allocation example','<div class="box"><p>Sample data, not client work. Move the slider to divide a hypothetical ₹10,000 between two assets. These figures are independent of the survey.</p><label>Equity share<input id="allocation" type="range" min="0" max="100" value="50"></label><output aria-live="polite"></output><div class="bar"><b></b></div></div>')
function article(a){return a?title(a.title)+chips(a.tags)+para(Math.ceil((a.body||'').split(/\s+/).length/200)+' min read')+map((a.body||'').split('\n'),para)+share:missing}
const filter='<form id="filters"><label>Search<input type="search" name="q" placeholder="Search by keyword"></label><button type="reset" class="btn line">Reset</button></form><p role="status" id="count"></p><div id="results"></div>'
const form=path(C.formEndpoint)?'<form id="contact" class="box"><label>Name<input name="name" required autocomplete="name"></label><label>Email<input type="email" name="email" required autocomplete="email"></label><label>Subject<input name="subject" required></label><label>Message<textarea name="message" required></textarea></label><input hidden name="_gotcha"><label><input required type="checkbox"> I agree to share my details through Formspree for a reply.</label><button class="btn">Send message</button><p role="status"></p></form>':slot('Formspree endpoint')
const pages={
 index:home,about:'<div class="bio">'+portrait+'<div>'+title('About me')+about+'</div></div>'+section('Practical skills',practical)+section('Education',grid(map(E,e=>box(e.qualification,emblem(e)+para(e.institution)+para(e.period)))))+section('Experience',grid(map(X,x=>box(x.organisation,emblem(x)+para(x.role+' · '+x.period)+para(x.summary))))+slot('New experience'))+section('Working principles',chips(P.values))+section('Timeline',timeline),
 projects:title('Projects','Explore my MBA research and try an Excel exercise using sample invoices.')+filter+lab+link('proof-of-work.html','Browse proof of work','btn line'),
 'case-study':()=>study(projects.find(p=>p.id===query.get('id'))),
 workflow:title('My workflow','An example of how I would prepare an overdue invoice report.')+workflow+example.replace('<details','<details open'),
 recruiter:'<div class="bio compact">'+portrait+'<div>'+badge+title(P.name,P.summary)+meta+'</div></div>'+chips(P.targetRoles)+section('Experience',work)+strip+training+expert+cards(projects)+actions+social+share+slot('CV'),
 'proof-of-work':title('Proof of work')+section('Research',cards(projects.filter(done)))+lab+'<h2>Certificates and files</h2>'+((preview||files.some(f=>path(f.path)))?filter:'')+slot('Internship report and certificate require clearance'),
 roadmap:title('Learning roadmap')+section('Skills in practice',practical)+stats+map(projects,p=>box(p.title,para(p.summary)+para(p.status)+'<progress aria-label="Completion" max="1" value="'+Number(done(p))+'"></progress>')),
 insights:title('Insights')+(articles.length?filter:para('My first article is coming soon.')),article:()=>article(articles.find(a=>a.slug===query.get('slug'))),
 contact:title('Contact me','I welcome conversations about entry-level roles in Bengaluru.')+chips(P.targetRoles)+connectLinks(D)+link(mail,esc(C.email),'back')+actions+form+section('Before we speak',link('recruiter.html','Recruiter summary','btn line')+link('proof-of-work.html','View proof of work','btn line')),
 privacy:'<article class="policy">'+title('Privacy policy','Last updated 18 December 2026')+
 para('This portfolio presents my education, experience and project work. You can read it without creating an account.')+
 section('When you visit',para('Your browser sends a request to the hosting provider to load each page. The provider may process your IP address, browser information, the requested page and the time of the request to deliver and protect the site. The provider manages its own logs.')+
 para(C.analyticsToken?'Cloudflare Web Analytics measures visits and page performance.':'The portfolio code does not set tracking cookies or run visitor analytics. Fonts and icons load from this site.'))+
 section('Your display settings',para('This site saves your theme and motion choices in local storage on this device. You can change them using the theme button and the motion control in the footer. Clear this site’s data in your browser settings to remove the saved choices.'))+
 section('When you contact me',para('The email link opens your email app. If you send a message, I receive your email address and the details you include. I use them to respond to your enquiry and do not sell them. Please leave out sensitive information and confidential documents.')+
 (C.formEndpoint?para('Formspree processes contact form messages and forwards them to me.'):'')+
 '<p>To ask about your information or request deletion of a message, contact me at '+link(mail,esc(C.email))+'.</p>')+
 section('External links',para('LinkedIn, GitHub and other linked sites apply their own privacy policies when you visit them.'))+
 '<section id="site-info"><h2>About this site</h2>'+para('This is an independent personal portfolio. Organisation and product marks identify my education, internship and tools. They belong to their respective owners and do not imply endorsement.')+para('Finance projects are for educational purposes. They do not provide personal investment advice.')+
 para('Use the skip link to reach the main content by keyboard. To report an accessibility issue, please email me with the page address and a description of the problem.')+link(mail,'Email '+esc(P.name),'btn line')+'</section></article>'}
const view=pages[page]||missing
$('main').innerHTML=(preview?'<aside>Local draft preview · '+link(page+'.html','Exit preview')+'</aside>':'')+(typeof view==='function'?view():view)
$('footer').innerHTML=brand+'<span>© '+new Date().getFullYear()+' '+esc(P.name)+'</span>'+nav('proof-of-work','Proof of work')+nav('roadmap','Roadmap')+more+nav('contact','Contact')+nav('privacy','Privacy policy')+link('privacy.html#site-info','Site information')+link('#top','Back to top ↑')
// Reflect filters in the address bar so a saved view can be shared.
if($('#filters')){
 const form=$('#filters'),data=page==='projects'?projects:page==='insights'?articles:files.filter(f=>preview||path(f.path))
 const keys=page==='projects'?['category','tools','status','sort']:page==='insights'?['tags']:['type']
 for(const k of keys){
 const values=k==='sort'?['Number','Status']:[...new Set(data.flatMap(d=>d[k]||[]))]
 form.lastElementChild.insertAdjacentHTML('beforebegin','<label>'+k+'<select name="'+k+'">'+(k==='sort'?'':'<option value="">All</option>')+map(values,v=>'<option>'+esc(v)+'</option>')+'</select></label>')
 }
 for(const el of form.elements)if(query.has(el.name))el.value=query.get(el.name)
 function render(){
 const f=Object.fromEntries(new FormData(form))
 const list=data.filter(d=>keys.every(k=>k==='sort'||!f[k]||[d[k]].flat().includes(f[k]))&&[d.title,d.category,d.summary,d.tags,d.tools,d.body].join(' ').toLowerCase().includes(f.q.trim().toLowerCase()))
 if(f.sort)list.sort((a,b)=>String(f.sort==='Status'?a.status:a.number).localeCompare(f.sort==='Status'?b.status:b.number))
 $('#count').textContent=list.length?list.length+' result'+(list.length===1?'':'s'):'No matches. Try a different filter.'
 $('#results').innerHTML=page==='projects'?cards(list):page==='insights'?notes(list):grid(map(list,fileCard))
 const u=new URL(location.href)
 for(const [k,v] of Object.entries(f))v?u.searchParams.set(k,v):u.searchParams.delete(k)
 try{history.replaceState(null,'',u)}catch{}
 }
 form.oninput=render;form.onreset=()=>setTimeout(render);form.onsubmit=e=>e.preventDefault();render()
}
if(preview)document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&/\.html/.test(a.getAttribute('href'))&&!a.closest('aside')){const u=new URL(a.href);u.searchParams.set('preview','1');a.href=u.href}},true)
all('.question button').forEach(b=>b.onclick=()=>{let panel=b.nextElementSibling;panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',!panel.hidden)})
if($('#copy'))$('#copy').onclick=async e=>{try{await navigator.clipboard.writeText(location.href);e.target.textContent='Link copied'}catch{prompt('Copy this link',location.href)}}
if($('#allocation')){
 const slider=$('#allocation')
 slider.oninput=()=>{let v=Number(slider.value);$('output').textContent='Equity '+v+'% · ₹'+v*100+'  /  Fixed income '+(100-v)+'% · ₹'+(100-v)*100;$('.bar b').style.width=v+'%'}
 slider.oninput()
}
if($('#contact'))$('#contact').onsubmit=async e=>{
 e.preventDefault();const form=e.target,btn=form.querySelector('button'),msg=form.querySelector('p')
 btn.disabled=true;msg.textContent='Sending…'
 try{const r=await fetch(C.formEndpoint,{method:'POST',body:new FormData(form),headers:{Accept:'application/json'}});if(!r.ok)throw Error();msg.innerHTML=graphic('success')+'Message sent. Thank you.';const check=msg.firstElementChild;check.innerHTML=GRAPHICS.success;window.watchGraphic?.(check);form.reset()}catch{msg.textContent='Unable to send. Please use the email link above.'}finally{btn.disabled=false}
}
if(!local&&ok(C.analyticsToken)){
 const s=document.createElement('script');s.src='https://static.cloudflareinsights.com/beacon.min.js';s.dataset.cfBeacon=JSON.stringify({token:C.analyticsToken});document.head.append(s)
}
$('footer').insertAdjacentHTML('beforeend','<button id="reduce" type="button">Reduce motion</button>')
all('[data-graphic]').forEach(el=>{
 el.innerHTML=window.GRAPHICS?.[el.dataset.graphic]||''
 const card=el.closest('.box')
 if(el.dataset.graphic==='workflow')el.querySelectorAll('.stage').forEach((stage,i)=>{
 const step=D.workflow?.[i]
 if(step)stage.insertAdjacentHTML('beforeend','<div><strong>'+esc(step.title)+'</strong>'+para(page==='workflow'?step.example:step.description)+'</div>')
})
 if(card&&!el.closest(".skill")){card.classList.add('expertise');card.tabIndex=0}
})
window.startGraphics?.()
