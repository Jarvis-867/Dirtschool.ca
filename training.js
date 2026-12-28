(()=>{
const el=id=>document.getElementById(id), view=el('view'), names={gps:'GPS machine control',ditch:'Slope & ditch',plan:'Read a site plan'}, types=Object.keys(names)
const memory={}
function failure(){el('msg').textContent='Storage unavailable. Progress lasts only on this page.'}
function get(k){try{return memory[k]??JSON.parse(localStorage.getItem(k))??{}}catch{failure();return memory[k]||{}}}
function put(k,v){memory[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch{failure()}}
function date(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const bar=(n,max)=>'<progress max="'+max+'" value="'+n+'"></progress>'+n+' / '+max
const key=t=>'ds.drill.1.'+t
const R=window.DirtRewards
R.sync()
function metrics(v){
 const earned=v.badges.filter(b=>b[2]>=b[3]).length
 const next=v.badges.filter(x=>x[2]<x[3]).sort((a,b)=>b[2]/b[3]-a[2]/a[3])[0]
 const goal=next?'Next badge · '+next[0]+' — '+next[1].toLowerCase()+' ('+next[2]+'/'+next[3]+')':'All 12 badges earned'
 const days=Array.from({length:7},(_,i)=>{
 const d=date()-6+i,x=v.days[d],hit=x&&x.done!==false
 return '<span class="'+(hit?'hit':'')+'">'+(i===6?'Today':new Date(d*86400000).toLocaleDateString('en-CA',{weekday:'short',timeZone:'UTC'}))+'<br>'+(hit?'✓':'–')+'</span>'
 }).join('')
 return '<section class="scoreboard"><div class="metrics">'+[['Total XP',v.xp],['Day streak',v.streak],['Best streak',v.longest],['Badges',earned+' / '+v.badges.length]].map(([l,n])=>'<div><small>'+l+'</small><b>'+n+'</b></div>').join('')+'</div><div class="week">'+days+'</div><p class="goal">'+goal+'</p><div class="row"><a href="#records">Badges & personal bests →</a><a href="#daily">Daily challenge →</a></div></section>'
}
function records(){
 R.sync()
 const v=R.stats()
 const labels={inspection:'Excavator walkaround',math:'Construction math',faults:'Troubleshooting',cutfill:'Cut or fill',stakes:'Grade stakes',laser:'Laser level',...names}
 let content='<h1>Badges & personal bests</h1>'+metrics(v)+'<section class="records"><h2>Best completed runs</h2><p>Simulator scores count correct answers on the first try. Retaking a drill keeps your best.</p>'
 for(const [t,label] of Object.entries(labels))content+='<article>'+label+'<strong>'+(v.best[t]===undefined?'—':v.best[t]+' / '+({inspection:12,math:12,faults:6,stakes:8,laser:8,cutfill:6}[t]||5))+'</strong></article>'
 for(const t of ['assessment','iuoe','red-seal','nccer','airbrake']){
 const r=v.tests[t];content+='<article>'+(t==='assessment'?'Operator assessment':t.replace('-',' ').toUpperCase())+'<strong>'+(r?r.right+' / '+r.total:'—')+'</strong></article>'
 }
 content+='<article>Daily challenges<strong>'+v.daysCount+' solved · '+v.clean+' first try</strong></article></section><h2 style="margin-top:25px">Achievements</h2><div class="grid">'
 const icons=['01','3','7','30','10','15','6','★','10','25','4','100']
 for(const [i,[label,desc,count,goal]] of v.badges.entries()){
 const earned=count>=goal
 content+='<div class="stamp '+(earned?'earned':'')+'"><svg viewBox="0 0 64 72" aria-hidden="true"><path d="M4 4H60V48L32 68 4 48Z" fill="'+(earned?'#f57c00':'#dedede')+'"/><path d="M9 9H55V45L32 61 9 45Z" fill="#1b1b1a"/><text x="32" y="42" text-anchor="middle" font-size="25" font-family="Barlow Condensed, sans-serif" font-weight="700" fill="'+(earned?'#f57c00':'#bbb')+'">'+icons[i]+'</text></svg><div><small>'+(earned?'Earned ✓':count+' / '+goal)+'</small><h2>'+label+'</h2><p>'+desc+'</p><progress value="'+Math.min(count,goal)+'" max="'+goal+'"></progress></div></div>'
 }
 view.innerHTML=content+'</div><a href="#">← My training</a>'
}
function challenge(){
 const day=date(),q=fieldQuestion(day),v=R.stats(),old=v.days[day],complete=old&&old.done!==false
 view.innerHTML='<div class="challenge"><small>Daily challenge · '+new Date().toLocaleDateString('en-CA',{month:'long',day:'numeric'})+'</small><h1>'+q.title+'</h1><div class="ticket"><small>Field notes · '+(q.index+1)+' / 365</small><div class="pair"><div>'+q.l+'<b>'+q.x+'</b></div><div>'+q.r+'<b>'+q.y+'</b></div></div></div><section><h2>'+q.prompt+'</h2><form><label>Answer ('+q.unit+')<input type="number" step="any" required id="ans"></label><nav><button>Check answer</button><button type="button" id="hint" class="secondary">Hint</button></nav></form><div id="fb" role="status"></div><p id="reward"></p><nav><a href="'+q.url+'">Practise this skill →</a><a href="#">My training →</a></nav></section></div>'
 const form=view.querySelector('form'),fb=el('fb'),reward=el('reward')
 function result(gain){
 form.hidden=true
 fb.textContent=(old?.legacy?'Earlier daily completion credited. Today’s new example — ':'Complete! ')+q.why+' Answer: '+q.answer+' '+q.unit+'.'
 const now=R.stats(),newBadges=now.badges.filter((b,i)=>b[2]>=b[3]&&v.badges[i][2]<b[3]).map(b=>b[0])
 reward.innerHTML='<b>'+(gain?'+'+gain+' XP':'Already credited')+' · '+now.streak+' day streak</b>'+(newBadges.length?'Earned: '+newBadges.join(', ')+' · ':'')+'<a href="#records">View records →</a>'
 if(now.offline)failure()
 }
 if(complete)return result(0)
 reward.textContent=old?'20 XP for completing today’s problem.':'20 XP for finishing + 5 XP for a correct first try without hints.'
 function retry(message){
 if(date()!==day)return render()
 R.daily(false);fb.textContent=message+q.hint;reward.textContent='Still worth 20 XP. Keep going.'
 }
 el('hint').onclick=()=>retry('Hint: ')
 form.onsubmit=e=>{
 e.preventDefault()
 if(date()!==day)return render()
 if(el('ans').valueAsNumber!==q.answer)return retry('Try again. ')
 result(R.daily(true))
 }
}


function dashboard(){
 R.sync();const v=R.stats();if(v.offline)failure()
 const path=get('dirtschool.paths.v1'),day=v.days[date()],done=day&&day.done!==false
 const a=get('ds.assessment.1'),latest=a.history?.[0]
 const label=a.run?'Resume question '+(Number(a.run.i)+1)+' of 25':latest?'My plan · '+latest.done.length+'/7 days complete':'Take the operator knowledge check'
 let html='<h1>My training</h1>'+metrics(v)+'<a class="btn" href="/assessment">'+label+' →</a><div class="grid"><section class="dark"><small>'+new Date().toLocaleDateString('en-CA',{weekday:'long',month:'short',day:'numeric'})+'</small><h2>Daily challenge</h2><p>'+fieldQuestion(date()).title+' · One field problem</p><a class="btn" href="#daily">'+(done?'Review answer ✓':'Try today’s problem →')+'</a></section><section><small>Learning paths</small><h2>Lesson progress</h2>'+bar(Array.isArray(path.done)?path.done.length:0,20)+'<p><a href="/#start-here">Continue learning →</a></p></section></div><h2>Operator workshop</h2><div class="grid">'
 for(const [id,label,max] of [['inspection','Excavator walkaround',12],['math','Construction math',12],['faults','Troubleshooting',6]]){
 const n=get(key(id)).n||0
 html+='<a class="card" href="/workshop#'+id+'"><small>'+(n===max?'Review ✓':n?'Resume →':'Start →')+'</small><h2>'+label+'</h2>'+bar(n,max)+'</a>'
 }
 html+='</div><h2>Simulator practice</h2><div class="grid">'
 for(let [id,label,url,max] of [...types.map(t=>[key(t),names[t],'#'+t,5]),...['cutfill','stakes','laser'].map((k,i)=>['dirtschool.'+k+'.v1',['Cut or fill','Grade stakes','Laser level'][i],['/cut-or-fill','/grade-stakes','/laser-level'][i],i?8:6])]){
 const s=get(id),n=Math.min(max,Math.max(0,Number(s.n)||0))
 html+='<a class="card" href="'+url+'"><small>'+(n===max?'Complete ✓':n?'Resume →':'Start →')+'</small><h2>'+label+'</h2>'+bar(n,max)+'</a>'
 }
 html+='</div><section><h2>Latest practice exams</h2>'
 for(const t of ['iuoe','nccer','red-seal','airbrake']){
 const r=get('ds:exam:v1:'+t)[0]
 html+='<article><a href="/practice-tests/'+t+'-practice-test">'+t.replace('-',' ').toUpperCase()+' →</a> &nbsp; '+(r&&Number.isInteger(r.right)&&r.total>0?+r.right+' / '+Number(r.total)+' · '+new Date(r.date).toLocaleDateString():'No attempt saved')+'</article>'
 }
 view.innerHTML=html+'</section><details style="margin-top:20px"><summary>How do I earn XP?</summary><p>Earn 20 XP for today’s challenge and 5 extra on your first try without hints. Each new workshop or simulator problem earns 10 XP, each new learning step earns 5, and your first completed assessment and each different full exam earn 50 each. Repeating them can improve your best score. Clearing an exam history also removes its saved credit.</p><p>Only daily challenges count toward streaks. Finish by local midnight. A missed day breaks the streak but keeps your best. Progress belongs to this browser.</p></details><nav><a href="https://dirtcalculator.ca/planner">Open job planner →</a><a href="/guides/">Study guides →</a></nav>'
}
const text=(x,y,s,c='#fff')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="16" font-weight="700">'+s+'</text>'
const m=x=>(x/100).toFixed(2),dir=x=>x>0?'Cut '+x+' cm':x<0?'Fill '+(-x)+' cm':'On grade'
function problem(t,i,seed){
 let shift=seed%20,base=10190+shift*10
 if(t==='gps'){
 const err=[25,-12,0,8,-35][i],offset=[0,0,0,-15,10][i],target=base+offset,edge=target+err
 return {prompt:'Move the simulated cutting edge to target. Enter the signed change in cm. Positive raises it, negative lowers it.',hint:'Target = design + signed offset. Subtract the current edge elevation from target.',answer:-err,unit:'cm',explain:'Target '+m(target)+' m minus edge '+m(edge)+' m = '+(-err)+' cm.',draw:v=>{
 const y=132-Math.min(70,Math.max(-70,(err+v)*1.7))
 return text(180,24,'DESIGN '+m(base)+' m   /   OFFSET '+offset+' cm')+'<path d="M0 169L100 160 230 185 360 160V240H0" fill="#454545"/><path d="M12 132H348" stroke="#fff" stroke-dasharray="7 4" stroke-width="3"/><path d="M120 '+(y-24)+'h100l18 24H120Z" fill="#f57c00"/>'+text(180,49,'Starting edge '+m(edge)+' m')+text(180,228,'PREVIEW  '+m(edge+v)+' m')}}
 }
 if(t==='ditch'){
 const d=[1,2,1.5,2,1][i],b=[2,1,3,2,1][i]+shift%4,l=[2,3,2,1.5,3][i],r=[2,3,3,2,2][i],top=b+d*(l+r),len=20+shift
 const scale=300/top,left=30+l*d*scale,right=left+b*scale,bot=72+d*scale
 return {prompt:['How far does the left side run horizontally?','Find the full top width.','Find the full top width.','Find the cross-sectional area.','Find the volume over '+len+' m of uniform ditch.'][i],unit:['m','m','m','m²','m³'][i],answer:[l*d,top,top,(top+b)*d/2,(top+b)*d/2*len][i],hint:'Each side runs depth × its horizontal ratio. Average the two widths for area, then multiply area by length for volume.',explain:'Side runs '+l*d+' and '+r*d+' m. Top = '+top+' m. Area = ('+top+' + '+b+') × '+d+' ÷ 2 = '+(top+b)*d/2+' m².'+(i===4?' Multiply by '+len+' m.':''),draw:()=>text(180,26,'DEPTH '+d+' m   /   HORIZONTAL : VERTICAL')+'<path d="M0 72H30L'+left+' '+bot+'H'+right+'L330 72H360V240H0Z" fill="#454545"/><path d="M30 72H330" stroke="#fff" stroke-dasharray="6 3"/>'+text(52,63,l+'H : 1V')+text(304,63,r+'H : 1V')+text(180,bot+24,'Base '+b+' m')}
 }
 const point=['B','C','A','D','C'][i],delta=[20,-15,0,-5,32][i],spots=['A','B','C','D'].map((id,j)=>({id,x:89+182*(j%2),y:70+102*Math.floor(j/2),fg:base-j*12,eg:base-j*12+(id===point?delta:[-7,15,8,-24][j])}))
 const hit=spots.find(x=>x.id===point)
 return {prompt:'At '+point+', how much earthwork is needed? Enter a positive number for cut, negative for fill or zero for on grade.',unit:'cm',answer:delta,hint:'Compare existing ground (EG) with finished grade (FG) at the same letter. Higher ground means cut.',explain:'At '+point+', '+m(hit.eg)+' − '+m(hit.fg)+' m. '+dir(delta)+'.',draw:()=>'<path d="M89 70H271V172H89Z" stroke="#fff" fill="#454545"/>'+spots.map(s=>'<rect x="'+(s.x-68)+'" y="'+(s.y-44)+'" width="136" height="89" rx="8" fill="#1b1b1a" stroke="'+(s.id===point?'#f57c00':'#999999')+'"/>'+text(s.x,s.y-21,s.id,'#f57c00')+text(s.x,s.y+4,'EG '+m(s.eg))+text(s.x,s.y+27,'FG '+m(s.fg),'#ffab52')).join('')+text(180,237,'PAD   /   ELEVATIONS IN METRES')}
}
function drill(route){
 const t=route,k=key(route),max=5
 let s=get(k)
 if(!Number.isInteger(s.n)||s.n<0||s.n>max)s={n:0,score:0}
 const i=Math.min(4,s.n),q=problem(t,i,0),finished=s.n===max
 const lesson=['/laser-level','/blog/slope-grade-percentage-formula-explained','/blog/how-to-read-grade-stakes'][types.indexOf(t)]
 const tool=['grade','slope-width','cut-fill'][types.indexOf(t)]
 view.innerHTML='<small>'+('Practice '+Math.min(s.n+1,max)+' of '+max)+' · '+s.score+' first try</small><h1>'+names[t]+'</h1>'+bar(s.n,max)+'<div class="grid"><section class="dark"><svg viewBox="0 0 360 248" role="img" aria-label="Practice diagram"></svg><div id="tools"></div><div id="readout" aria-live="polite"></div><p>Training example only. Diagram is schematic. It does not specify safe slopes, machine settings or excavation methods.</p></section><section><h2>'+q.prompt+'</h2><form><label>Answer ('+q.unit+')<input type="number" required step="any" id="ans"></label><nav><button>Check answer</button><button type="button" class="secondary" id="hint">Hint</button></nav></form><p id="fb" role="status"></p><button id="next" hidden>Next problem →</button></section></div><nav><a href="'+lesson+'">Review lesson</a><a href="https://dirtcalculator.ca/'+tool+'-calculator/">Open calculator →</a>'+('<button id="reset" class="secondary">Reset this drill</button>')+'</nav>'
 const a=el('ans'),draw=()=>{if(t==='gps'||!view.querySelector('svg path'))view.querySelector('svg').innerHTML=q.draw(+a.value)}
 a.oninput=draw;draw()
 const tools=el('tools'),readout=el('readout')
 tools.className='row'
 function control(label,fn){
 const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent=label;b.onclick=fn;tools.append(b)
 }
 if(t==='gps'){
 for(const d of [-10,-1,1,10])control((d>0?'+':'')+d+' cm',()=>{a.value=(+a.value||0)+d;draw()})
 readout.textContent='Dashed line = target. Buttons preview a change from the starting edge.'
 }else if(t==='plan'){
 const spots=[...view.querySelectorAll('svg rect')].map(rect=>{
 const labels=[rect.nextElementSibling,rect.nextElementSibling.nextElementSibling,rect.nextElementSibling.nextElementSibling.nextElementSibling]
 return labels.map(l=>l.textContent)
 })
 for(const [letter,eg,fg] of spots)control(letter,()=>{readout.textContent=letter+' · '+eg+' m existing · '+fg+' m finished'})
 readout.textContent='Pick a point to read its elevations.'
 a.oninput=null
 }else{
 const svg=view.querySelector('svg'),pts=svg.querySelector('path').getAttribute('d').match(/[0-9.]+/g).map(Number)
 control('Show side runs',()=>{
 const on=svg.querySelector('.runs')
 if(on){on.remove();tools.firstChild.textContent='Show side runs';return}
 svg.insertAdjacentHTML('beforeend','<path class="runs" d="M'+pts[3]+' 72V'+pts[4]+'M'+pts[5]+' 72V'+pts[4]+'" stroke="#f57c00" stroke-width="3" stroke-dasharray="4 3"/>')
 tools.firstChild.textContent='Hide side runs'
 })
 readout.textContent='Read the two sides separately. H = horizontal, V = vertical.'
 a.oninput=null
 }
 const next=el('next')
 next.style.display='none'
 function correct(){
 a.value=q.answer;draw();tools.replaceChildren();readout.textContent='';view.querySelector('form').hidden=true
 el('fb').textContent=(s.n===max?'Complete! ':'Correct! ')+q.explain+' Answer: '+q.answer+' '+q.unit+'.'
 next.hidden=false;next.style.display='inline-block'
 if(s.n===max)next.textContent='My training →'
 next.onclick=()=>{if(s.n===max)location.hash='';else render()}
 }
 if(finished)correct()
 el('hint').onclick=()=>{s.tried=true;put(k,s);el('fb').textContent=q.hint}
 view.querySelector('form').onsubmit=e=>{
 e.preventDefault()

 if(finished)return
 if(a.valueAsNumber!==q.answer){s.tried=true;put(k,s);el('fb').textContent='Try again. '+q.hint;return}
 if(!s.tried)s.score++
 const before=R.stats();s.n++;s.tried=false;put(k,s);R.track(k,s);view.querySelector('form').onsubmit=e=>e.preventDefault();correct()
 const after=R.stats()
 if(after.xp>before.xp)el('fb').textContent+=' +10 XP.'
 if(s.n===max&&s.score>(before.best[t]??-1))el('fb').textContent+=' New personal best: '+s.score+'/'+max+'.'
 }
 el('reset').onclick=()=>{if(confirm('Reset just this drill?')){put(k,{});render()}}
}
function render(){let r=location.hash.slice(1);if(r==='daily')challenge();else if(r==='records')records();else if(types.includes(r))drill(r);else dashboard();scrollTo(0,0)}
let displayed=date()
 setInterval(()=>{if(date()!==displayed){displayed=date();if(!types.includes(location.hash.slice(1)))render()}},30000)
 window.addEventListener('storage',e=>{if(e.key==='ds.rewards.1'&&e.oldValue!==e.newValue&&!types.includes(location.hash.slice(1)))render()})
 window.onhashchange=render;window.onpageshow=e=>{if(e.persisted){for(const k in memory)delete memory[k];render()}};render()
})()
