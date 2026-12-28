(()=>{
const el=id=>document.getElementById(id), view=el('view'), names={gps:'GPS machine control',ditch:'Slope & ditch',plan:'Read a site plan'}, types=Object.keys(names)
const memory={}
function failure(){el('msg').textContent='Storage unavailable. Progress lasts only on this page.'}
function get(k){try{return memory[k]??JSON.parse(localStorage.getItem(k))??{}}catch{failure();return memory[k]||{}}}
function put(k,v){memory[k]=v;try{localStorage.setItem(k,JSON.stringify(v))}catch{failure()}}
function date(){let d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
const bar=(n,max)=>'<progress max="'+max+'" value="'+n+'"></progress>'+n+' / '+max
const key=t=>'ds.drill.1.'+t
function dashboard(){
 const path=get('dirtschool.paths.v1'),day=get(key('daily')),done=day.day===date()&&day.n===1
 const a=get('ds.assessment.1'),latest=a.history?.[0]
 const label=a.run?'Resume question '+(Number(a.run.i)+1)+' of 25':latest?'My plan · '+latest.done.length+'/7 days complete':'Take the operator knowledge check'
 let html='<h1>My training</h1><a class="btn" href="/assessment">'+label+' →</a><div class="grid"><section class="dark"><small>'+new Date().toLocaleDateString('en-CA',{weekday:'long',month:'short',day:'numeric'})+'</small><h2>Daily challenge</h2><p>'+names[types[date()%3]]+' · One field problem</p><a class="btn" href="#daily">'+(done?'Review answer ✓':'Try today’s problem →')+'</a></section><section><small>Learning paths</small><h2>Lesson progress</h2>'+bar(Array.isArray(path.done)?path.done.length:0,20)+'<p><a href="/#start-here">Continue learning →</a></p></section></div><h2>Simulator practice</h2><div class="grid">'
 for(let [id,label,url,max] of [...types.map(t=>[key(t),names[t],'#'+t,5]),...['cutfill','stakes','laser'].map((k,i)=>['dirtschool.'+k+'.v1',['Cut or fill','Grade stakes','Laser level'][i],['/cut-or-fill','/grade-stakes','/laser-level'][i],i?8:6])]){
 const s=get(id),n=Math.min(max,Math.max(0,Number(s.n)||0))
 html+='<a class="card" href="'+url+'"><small>'+(n===max?'Complete ✓':n?'Resume →':'Start →')+'</small><h2>'+label+'</h2>'+bar(n,max)+'</a>'
 }
 html+='</div><section><h2>Latest practice exams</h2>'
 for(const t of ['iuoe','nccer','red-seal','airbrake']){
 const r=get('ds:exam:v1:'+t)[0]
 html+='<article><a href="/practice-tests/'+t+'-practice-test">'+t.replace('-',' ').toUpperCase()+' →</a> &nbsp; '+(r&&Number.isInteger(r.right)&&r.total>0?+r.right+' / '+Number(r.total)+' · '+new Date(r.date).toLocaleDateString():'No attempt saved')+'</article>'
 }
 view.innerHTML=html+'</section><nav><a href="https://dirtcalculator.ca/planner">Open job planner →</a><a href="/guides/">Study guides →</a></nav>'
}
const text=(x,y,s,c='#fff')=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" text-anchor="middle" font-size="16" font-weight="700">'+s+'</text>'
const m=x=>(x/100).toFixed(2),dir=x=>x>0?'Cut '+x+' cm':x<0?'Fill '+(-x)+' cm':'On grade'
function problem(t,i,seed){
 let shift=seed%20,base=10190+shift*10
 if(t==='gps'){
 const err=[25,-12,0,8,-35][i],offset=[0,0,0,-15,10][i],target=base+offset,edge=target+err
 return {prompt:'Move the simulated cutting edge to target. Enter the signed change in cm. Positive raises it, negative lowers it.',hint:'Target = design + signed offset. Subtract the current edge elevation from target.',answer:-err,unit:'cm',explain:'Target '+m(target)+' m minus edge '+m(edge)+' m = '+(-err)+' cm.',draw:v=>{
 const y=132-Math.min(70,Math.max(-70,(err+v)*1.7))
 return text(180,24,'DESIGN '+m(base)+' m   /   OFFSET '+offset+' cm')+'<path d="M0 169L100 160 230 185 360 160V240H0" fill="#805d3c"/><path d="M12 132H348" stroke="#63e5bb" stroke-dasharray="7 4" stroke-width="3"/><path d="M120 '+(y-24)+'h100l18 24H120Z" fill="#ffbd3e"/>'+text(180,49,'Starting edge '+m(edge)+' m')+text(180,228,'PREVIEW  '+m(edge+v)+' m')}}
 }
 if(t==='ditch'){
 const d=[1,2,1.5,2,1][i],b=[2,1,3,2,1][i]+shift%4,l=[2,3,2,1.5,3][i],r=[2,3,3,2,2][i],top=b+d*(l+r),len=20+shift
 const scale=300/top,left=30+l*d*scale,right=left+b*scale,bot=72+d*scale
 return {prompt:['How far does the left side run horizontally?','Find the full top width.','Find the full top width.','Find the cross-sectional area.','Find the volume over '+len+' m of uniform ditch.'][i],unit:['m','m','m','m²','m³'][i],answer:[l*d,top,top,(top+b)*d/2,(top+b)*d/2*len][i],hint:'Each side runs depth × its horizontal ratio. Average the two widths for area, then multiply area by length for volume.',explain:'Side runs '+l*d+' and '+r*d+' m. Top = '+top+' m. Area = ('+top+' + '+b+') × '+d+' ÷ 2 = '+(top+b)*d/2+' m².'+(i===4?' Multiply by '+len+' m.':''),draw:()=>text(180,26,'DEPTH '+d+' m   /   HORIZONTAL : VERTICAL')+'<path d="M0 72H30L'+left+' '+bot+'H'+right+'L330 72H360V240H0Z" fill="#89603b"/><path d="M30 72H330" stroke="#8ceac4" stroke-dasharray="6 3"/>'+text(52,63,l+'H : 1V')+text(304,63,r+'H : 1V')+text(180,bot+24,'Base '+b+' m')}
 }
 const point=['B','C','A','D','C'][i],delta=[20,-15,0,-5,32][i],spots=['A','B','C','D'].map((id,j)=>({id,x:89+182*(j%2),y:70+102*Math.floor(j/2),fg:base-j*12,eg:base-j*12+(id===point?delta:[-7,15,8,-24][j])}))
 const hit=spots.find(x=>x.id===point)
 return {prompt:'At '+point+', how much earthwork is needed? Enter a positive number for cut, negative for fill or zero for on grade.',unit:'cm',answer:delta,hint:'Compare existing ground (EG) with finished grade (FG) at the same letter. Higher ground means cut.',explain:'At '+point+', '+m(hit.eg)+' − '+m(hit.fg)+' m. '+dir(delta)+'.',draw:()=>'<path d="M89 70H271V172H89Z" stroke="#65dec8" fill="#27564d"/>'+spots.map(s=>'<rect x="'+(s.x-68)+'" y="'+(s.y-44)+'" width="136" height="89" rx="8" fill="#102a27" stroke="'+(s.id===point?'#ffbf41':'#60877c')+'"/>'+text(s.x,s.y-21,s.id,'#ffbf41')+text(s.x,s.y+4,'EG '+m(s.eg))+text(s.x,s.y+27,'FG '+m(s.fg),'#8ef0d6')).join('')+text(180,237,'PAD   /   ELEVATIONS IN METRES')}
}
function drill(route){
 const daily=route==='daily',day=date(),t=daily?types[day%3]:route,k=key(route),max=daily?1:5
 let s=get(k)
 if(!Number.isInteger(s.n)||s.n<0||s.n>max||daily&&s.day!==day)s={n:0,score:0,day}
 const i=daily?Math.floor(day/3)%5:Math.min(4,s.n),q=problem(t,i,daily?day:0),finished=s.n===max
 const lesson=['/laser-level','/blog/slope-grade-percentage-formula-explained','/blog/how-to-read-grade-stakes'][types.indexOf(t)]
 const tool=['grade','slope-width','cut-fill'][types.indexOf(t)]
 view.innerHTML='<small>'+(daily?'Daily challenge':'Practice '+Math.min(s.n+1,max)+' of '+max)+' · '+s.score+' first try</small><h1>'+names[t]+'</h1>'+bar(s.n,max)+'<div class="grid"><section class="dark"><svg viewBox="0 0 360 248" role="img" aria-label="Practice diagram"></svg><div id="tools"></div><div id="readout" aria-live="polite"></div><p>Training example only. Diagram is schematic. It does not specify safe slopes, machine settings or excavation methods.</p></section><section><h2>'+q.prompt+'</h2><form><label>Answer ('+q.unit+')<input type="number" required step="any" id="ans"></label><nav><button>Check answer</button><button type="button" class="secondary" id="hint">Hint</button></nav></form><p id="fb" role="status"></p><button id="next" hidden>Next problem →</button></section></div><nav><a href="'+lesson+'">Review lesson</a><a href="https://dirtcalculator.ca/'+tool+'-calculator/">Open calculator →</a>'+(daily?'':'<button id="reset" class="secondary">Reset this drill</button>')+'</nav>'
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
 svg.insertAdjacentHTML('beforeend','<path class="runs" d="M'+pts[3]+' 72V'+pts[4]+'M'+pts[5]+' 72V'+pts[4]+'" stroke="#ffc758" stroke-width="3" stroke-dasharray="4 3"/>')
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
 if(daily&&date()!==day)return render()
 if(finished)return
 if(a.valueAsNumber!==q.answer){s.tried=true;put(k,s);el('fb').textContent='Try again. '+q.hint;return}
 if(!s.tried)s.score++
 s.n++;s.tried=false;put(k,s);view.querySelector('form').onsubmit=e=>e.preventDefault();correct()
 }
 if(!daily)el('reset').onclick=()=>{if(confirm('Reset just this drill?')){put(k,{});render()}}
}
function render(){let r=location.hash.slice(1);if([...types,'daily'].includes(r))drill(r);else dashboard();scrollTo(0,0)}
let displayed=date()
 setInterval(()=>{if(date()!==displayed){displayed=date();if(!location.hash||location.hash==='#daily')render()}},30000)
 window.onhashchange=render;window.onpageshow=e=>{if(e.persisted){for(const k in memory)delete memory[k];render()}};render()
})()
