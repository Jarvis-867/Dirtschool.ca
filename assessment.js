(()=>{
const topics=[
['Equipment','/blog/dozer-vs-excavator','Compare a dozer and an excavator','Name the attachment and motion each one uses.','first-year-apprentice','First Year Apprentice'],
['Construction math','/blog/heavy-equipment-operator-math','Work through operator math','Convert 250 mm to metres and strip a 12 × 8 m pad. Check for 24 bank m³.'],
['Reading grade','/cut-or-fill','Practise cut and fill','Make three calls and explain which elevation is higher.','site-plan-grading-plan','Site Plans & Grading'],
['Site plans','/training#plan','Read the practice plan','Read EG and FG at two points. Make a separate call for each.','site-plan-grading-plan','Site Plans & Grading'],
['Excavation safety','https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.651','Review OSHA 1926.651(k)','Explain who inspects after rain and when workers must leave a hazard. Review the exceptions in 1926.652(a) too.'],
['Production','https://dirtcalculator.ca/planner','Compare two truck fleets','Save the four-truck sample. Try five at $650 per fleet hour. Compare shifts and cost.','estimating-system','Construction Estimating'],
['GPS offsets','/training#gps','Practise target elevations','Try the last two offsets. Say the target out loud before moving the edge.'],
['Troubleshooting','https://dirtcalculator.ca/swell-shrinkage-calculator/','Check the volume basis','Convert 100 bank m³ at 25% swell, then reverse the calculation.']
]
const $=id=>document.getElementById(id),root=$('view'),key='ds.assessment.1'
let data={history:[]}
try{let old=JSON.parse(localStorage.getItem(key));if(Array.isArray(old?.history))data=old}catch{warn()}
function warn(){$('msg').textContent='Storage unavailable. Keep this page open to retain your work.'}
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{warn()}}
function show(html){root.innerHTML=html;root.focus({preventScroll:true});window.scrollTo(0,0)}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function start(){
 data.run={items:shuffle(topics.flatMap((_,t)=>shuffle(bank.filter(q=>q.t===t)).slice(0,t===4?4:3))).map(q=>({id:q.id,order:shuffle([1,2,3])})),i:0}
 save();question()
}
function home(){
 if(data.run)return question()
 if(data.history.length)return report()
 show('<section class="hero dark"><small>25 questions &nbsp; / &nbsp; About 10 minutes</small><h1>Cut, fill or check the plan again?</h1><p>Test your operator knowledge across eight topics. See where you lost marks and get a week of free practice built around your answers.</p><button id="start">Start the assessment →</button><p>No login. Pause and come back on this browser.</p></section><h2>What’s on the check?</h2><div class="grid">'+topics.map(([name],i)=>'<div class="card"><small>0'+(i+1)+' / '+(i===4?'4 questions · US OSHA':'3 questions')+'</small><h2>'+name+'</h2></div>').join('')+'</div>')
 $('start').onclick=start
}
function question(){
 const r=data.run,item=r.items[r.i],q=bank[item.id],last=r.i===24
 show('<section class="quiz"><div class="row"><small>'+topics[q.t][0]+'</small><strong>'+(r.i+1)+' of 25</strong></div><progress max="25" value="'+r.items.filter(x=>x.pick).length+'"></progress><h2>'+q.parts[0]+'</h2>'+item.order.map((v,i)=>'<button class="choice" aria-pressed="'+(item.pick===v)+'"><span>'+'ABC'[i]+'</span>'+q.parts[v]+'</button>').join('')+'<nav><button class="secondary" id="back" '+(!r.i?'disabled':'')+'>Back</button><button id="next" '+(!item.pick?'disabled':'')+'>'+(last?'See my results':'Next question →')+'</button></nav><a href="/training">Pause and return to training</a></section>')
 const choices=[...root.querySelectorAll('.choice')]
 choices.forEach((b,i)=>b.onclick=()=>{item.pick=item.order[i];choices.forEach(c=>c.setAttribute('aria-pressed',String(b===c)));$('next').disabled=false;save()})
 $('back').onclick=()=>{r.i--;save();question()}
 $('next').onclick=()=>{
 if(!item.pick)return
 if(!last){r.i++;save();return question()}
 data.history.unshift({date:Date.now(),items:r.items,done:[]});data.history.length=Math.min(10,data.history.length);delete data.run;save();window.DirtRewards?.track(key,data);report()
 }
}
function score(r){return r.items.filter(x=>x.pick===1).length}
function report(){
 const [r,prev]=data.history,right=score(r),miss=r.items.filter(x=>x.pick!==1)
 const rank=topics.map((_,t)=>{const qs=r.items.filter(x=>bank[x.id].t===t);return {t,total:qs.length,n:qs.filter(x=>x.pick===1).length}}).sort((a,b)=>a.n/a.total-b.n/b.total)
 const weak=rank.filter(x=>x.n<x.total).map(x=>x.t)
 if(weak.includes(4))weak.unshift(...weak.splice(weak.indexOf(4),1))
 const list=[...new Set([...weak,...rank.map(x=>x.t)])]
 const guides=new Map()
 for(const t of weak){const [name,,,,slug,title]=topics[t];if(slug&&!guides.has(slug)&&guides.size<2)guides.set(slug,'<article><small>For '+name+'</small><p><a href="/guides/'+slug+'/">'+title+' →</a></p></article>')}
 const extra=weak.slice(6).map(t=>'<p>Also review <a href="'+topics[t][1]+'">'+topics[t][0]+'</a> before the retest.</p>').join('')
 const plan=list.slice(0,6).map((t,i)=>{
 const [name,url,label,task]=topics[t]
 const wrong=miss.find(x=>bank[x.id].t===t)
 let practice=task,go=url,cta=label
 if(t===7&&wrong){
 const id=wrong.id
 if(id===28){go='https://dirtcalculator.ca/planner';cta='Check the limiting load';practice='Compare trip counts by volume and payload. Explain why the larger one governs.'}
 if(id===30){go='/training#gps';cta='Check a signed offset';practice='Compare the design and target for a −15 cm offset.'}
 if(id===31){go='/blog/heavy-equipment-operator-math';cta='Check unit conversions';practice='Convert 200 mm and 250 mm into metres before calculating volume.'}
 }
 return '<article><label><input type="checkbox" '+(r.done.includes(i)?'checked':'')+'>Day '+(i+1)+' · '+name+'</label><p>'+practice+'</p><a href="'+go+'">'+cta+' →</a>'+(t===4?' · <a href="https://www.osha.gov/laws-regs/regulations/standardnumber/1926/1926.652">Protection rules</a>':'')+(wrong?'<details><summary>Review a missed question</summary>'+explain(wrong)+'</details>':'')+'</article>'
 }).join('')
 show('<div class="grid"><section class="dark"><small>Knowledge check · '+new Date(r.date).toLocaleDateString()+'</small><b class="score">'+right+' / 25</b><p>'+right*4+'% correct'+(prev?' · Previous '+score(prev)+'/25':'')+'</p><h2>'+(weak.length?'Start with '+topics[weak[0]][0].toLowerCase():'All correct. Keep practising.')+'</h2><a class="btn" href="#week">My seven-day plan ↓</a></section><section><small>Correct by topic</small>'+rank.map(({t,n,total})=>'<div class="row">'+topics[t][0]+'<strong>'+n+' / '+total+'</strong></div>').join('')+'</section></div>'+
 (miss.length?'<section><details><summary>Review all '+miss.length+' missed answers</summary>'+miss.map(explain).join('')+'</details></section>':'')+
 '<section id="week"><small>Free practice · Work at your pace</small><h2>My seven-day plan</h2><p id="count" role="status"></p>'+plan+'<article><label><input type="checkbox" '+(r.done.includes(6)?'checked':'')+'>Day 7 · Review and retest</label><p>Explain each missed answer from memory. Then take another check and compare your score. Some questions repeat.</p>'+extra+'<button id="again">Take another assessment</button></article></section>'+
 (guides.size?'<section><small>Optional · Paid guides</small><h2>Extra reading for missed topics</h2>Everything in your plan is free.'+[...guides.values()].join('')+'</section>':'')+
 '<details><summary>Recent scores · Last 10 attempts</summary>'+data.history.map(x=>'<p>'+new Date(x.date).toLocaleString()+' · '+score(x)+'/25</p>').join('')+'</details>')
 const boxes=[...root.querySelectorAll('input')]
 function update(){r.done=boxes.flatMap((b,i)=>b.checked?[i]:[]);$('count').textContent=r.done.length+' of 7 days checked off';save()}
 boxes.forEach(b=>b.onchange=update);update()
 $('again').onclick=()=>{if(confirm('A new result will start a fresh plan. Keep your previous scores and begin?'))start()}
 if(location.hash==='#week')$('week').scrollIntoView()
}
function explain(x){const q=bank[x.id].parts;return '<article><strong>'+q[0]+'</strong><p>Your answer — '+q[x.pick]+'</p><p>Correct — '+q[1]+'</p>'+q[4]+'</article>'}
window.addEventListener('pageshow',e=>{if(e.persisted)try{const latest=JSON.parse(localStorage.getItem(key));if(latest){data=latest;home()}}catch{warn()}})
home()
})()
