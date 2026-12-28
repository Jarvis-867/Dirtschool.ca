(()=>{
const $=id=>document.getElementById(id),lab=$('lab'),R=window.DirtRewards,data=window.workshopData
const names={inspection:'Excavator walkaround',math:'Construction math',faults:'Troubleshooting'}
let t,k,s,items,ram={},feedback=''
const firstOpen=()=>Array.from({length:items.length},(_,j)=>(s.at+j+1)%items.length).find(i=>!s.done.includes(i))
function save(){
 s.n=s.done.length;s.score=s.done.filter(i=>!s.misses.includes(i)).length
 ram[k]=s
 try{localStorage.setItem(k,JSON.stringify(s))}catch{$('msg').textContent='Progress lasts only on this page. Browser storage is unavailable.'}
 R.track(k,s)
}
function load(){
 t=Object.hasOwn(names,location.hash.slice(1))?location.hash.slice(1):'inspection'
 k='ds.drill.1.'+t;items=data[t]
 try{s=JSON.parse(localStorage.getItem(k))}catch{s=ram[k]}
 if(!Array.isArray(s?.done)||!Array.isArray(s?.misses)||!items[s.at])s={at:0,done:[],misses:[],stage:0,n:0,score:0}
 feedback='';render();scrollTo(0,0)
}
function svg(body,label,box='0 0 360 135'){
 return '<svg role="img" aria-label="'+label+'" viewBox="'+box+'" xmlns="http://www.w3.org/2000/svg"><g stroke-linejoin="round" stroke-linecap="round">'+body+'</g></svg>'
}
function machine(){
 const wheels=Array.from({length:8},(_,i)=>'<circle cx="'+(291+i*28)+'" cy="279" r="11" fill="#454545" stroke="#999" stroke-width="2"/>').join('')
 const shape=svg(`<ellipse cx="319" cy="312" rx="265" ry="10" fill="#090909"/>
 <g stroke="#080808" stroke-width="4" fill="#f57c00">
 <rect x="246" y="247" width="297" height="59" rx="29" fill="#444" stroke="#aaa" stroke-dasharray="7 4"/><rect x="256" y="255" width="277" height="44" rx="21" fill="#111"/>${wheels}
 <circle cx="279" cy="277" r="18" fill="#999"/><circle cx="510" cy="277" r="18" fill="#888"/>
 <path d="M316 249V229H470V249" fill="#666"/>
 <path d="M355 205 255 50 144 37 135 56 230 83 302 223Z"/>
 <path d="M142 22 162 41 111 179 85 239 68 226 110 66Z"/>
 <path d="M78 207 35 243Q38 284 74 290L151 284 130 278 100 265Z"/>
 <path d="M33 246Q59 277 100 265L130 278 72 283Z" fill="#cf5700"/>
 <path d="M278 206V234H542Q569 231 572 208V159Q570 141 551 141H453L434 100H367L332 192Z"/>
 <path d="M334 206 362 96H445L460 206Z" fill="#303030"/>
 <path d="M346 169 367 105H396V169ZM403 105H439L447 169H403Z" fill="#a6b4b6"/>
 <path d="M405 179H441V201H405Z" fill="#444"/><path d="M351 210H441V229H351Z" fill="#222"/><path d="M359 214H433M359 223H433" stroke="#bbb" stroke-width="3"/>
 <path d="M461 155H566V164H461ZM466 197H568V209H466Z" fill="#222"/>
 <path d="M475 172H519M475 181H519M475 190H519" stroke="#222"/>
 <path d="M299 202 230 99M138 39 236 56M102 181 68 213" stroke="#ddd" stroke-width="10"/>
 <path d="M299 202 253 134M142 39 190 47" stroke="#df6500" stroke-width="15"/>
 <path d="M334 175 257 43Q238 32 154 29L92 190" stroke="#aaa" stroke-width="4" fill="none"/>
 <path d="M340 172 261 38Q244 27 160 24" fill="none" stroke="#eee" stroke-width="2"/>
 </g>`,'Excavator side view. Use numbered buttons or the station list.','0 0 600 330')
 return '<div class="map">'+shape+items.slice(round(),round()+6).map(([label,x,y],index)=>{const i=round()+index;return '<button aria-label="Inspect '+label+'" class="pin '+state(i)+'" data-go="'+i+'" style="left:'+x+'%;top:'+y+'%">'+(index+1)+'</button>'}).join('')+'</div>'
}
function round(){return s.at>=6?6:0}
function detail(i){
 const metal='fill="#bcbcbc" stroke="#060606" stroke-width="3"'
 const figures=[
 [0,178].map((x,j)=>'<g transform="translate('+x+',0)"><text fill="white" x="25" y="22">'+(j?'Observed':'Reference')+'</text><rect x="19" y="54" width="140" height="42" rx="6" '+metal+'/><rect x="19" y="45" width="27" height="60" '+metal+'/><circle cx="130" cy="75" r="9" fill="#111"/>'+(j?'':'<path d="M130 37V113L141 108" stroke="#ff8b00" stroke-width="7" fill="none"/>')+'</g>').join(''),
 '<path d="M0 38Q120 14 180 60T360 30" stroke="#aaa" stroke-width="30" fill="none"/><path d="M0 38Q120 14 180 60T360 30" stroke="#111" stroke-width="24" fill="none"/><path d="M165 38L171 59 181 51 186 71" stroke="#fff" stroke-width="3" fill="none"/><path d="M186 81q-17 26 0 26t0-26M208 94q-12 20 0 20t0-20" fill="#ff941a"/>',
 '<path d="M66 13V120M294 13V120" stroke="#999" stroke-width="14"/><path d="M66 37H294M66 88L241 113" stroke="#ff8b00" stroke-width="13"/><path d="M284 88H302" stroke="white" stroke-width="4"/>',
 '<rect x="34" y="8" width="292" height="119" rx="7" fill="#666"/><path d="M44 65H316" stroke="#333" stroke-width="11"/>'+[[111,35],[245,35],[111,98],[245,98]].map(([x,y],j)=>'<g transform="translate('+x+','+y+')"><circle r="19" fill="#111"/>'+(j===3?'':'<path d="M-14 0 -7 -12H7L14 0 7 12H-7Z" fill="#ccc"/>')+'</g>').join(''),
 '<path d="M8 52H131Q174 2 220 52H352V91H8Z" stroke="#aaa" stroke-width="4" fill="#111"/><path d="M48 45V98M312 45V98" stroke="#ccc" stroke-width="16"/>',
 '<defs><pattern id="stripe" patternUnits="userSpaceOnUse" width="18" height="18" patternTransform="rotate(35)"><rect width="18" height="18" fill="#111"/><rect width="9" height="18" fill="#f57c00"/></pattern></defs><path d="M35 119L74 14H315L330 119Z" fill="#ccc"/><path d="M46 98H321" stroke="#888" stroke-width="12"/><rect x="114" y="28" width="146" height="70" fill="url(#stripe)"/>'
 ]
 if(i>=6){
 const revised=[figures[0].replace('</g><g transform="translate(178,0)">','</g><g transform="translate(178,0)">').replace(/<\/g>$/, '<path d="M130 37V113L141 108" stroke="#ff8b00" stroke-width="7" fill="none"/></g>'),
 figures[1].split('<path d="M186')[0],
 figures[2].replace('M66 88L241 113','M66 88H294'),
 figures[3].replace('translate(245,98)"><circle r="19" fill="#111"/>','translate(245,98)"><circle r="19" fill="#111"/><path d="M-14 0 -7 -12H7L14 0 7 12H-7Z" fill="#ccc"/>'),
 figures[4].replace('Q174 2 220 52','H220'),
 figures[5].split('<rect x="114')[0]+'<path d="M121 14 148 42 137 54 177 72 196 119M148 42 193 36 215 55" fill="none" stroke="#111" stroke-width="3"/>']
 return '<div class="detail">'+svg(revised[i-6],['Fasteners visible through both cross holes','Jagged split in hose covering','Two complete horizontal treads','Four hexagonal bolt heads','Straight sides between clamps','Branching crack across the pane'][i-6])+'</div>'
 }
 return '<div class="detail">'+svg(figures[i],['Reference pin has a vertical fastener. Observed pin shows an empty hole.','Droplets below a damaged hose','Lower step slopes down and ends short of the right support','Three hexagonal fasteners and one empty opening','Top of hose expands at centre','Striped obstruction across centre of glass'][i])+'</div>'
}
const state=i=>s.at===i?'active':s.done.includes(i)?'done':''
function jumps(){
 return '<div class="'+(t==='inspection'?'stations':'jump')+'">'+items.map((q,i)=>t==='inspection'&&Math.floor(i/6)!==Math.floor(s.at/6)?'':'<button data-go="'+i+'" aria-label="'+(i+1)+' '+q[0]+'" '+(s.at===i?'aria-current="step"':'class="secondary"')+'>'+(s.done.includes(i)?'✓ ':'')+(t==='inspection'?i%6+1:i+1)+(t==='inspection'?' · '+q[0]:'')+'</button>').join('')+'</div>'
}
function board(q){
 if(t==='inspection')return '<small>Machine '+(round()?'B':'A')+' / Secured for inspection</small>'+machine()+jumps()+'<nav><button class="secondary" data-go="'+(round()?0:6)+'">Switch to machine '+(round()?'A':'B')+'</button></nav>'
 if(t==='faults')return '<small>Shift log · case '+(s.at+1)+'</small><h2>'+q[1]+'</h2><div class="device"><strong>'+q[2]+'</strong><p>'+q[3]+'</p></div><p>Separate what you observed from what still needs investigation.</p>'+jumps()
 return '<small>'+q[1]+' / Field notes</small><h2>'+q[0]+'</h2><div class="readings">'+q.slice(2,4).map(str=>{const [k,v]=str.split('|');return '<div>'+k+'<b>'+v+'</b></div>'}).join('')+'</div><p>Read the units before doing the math. Enter a number without commas.</p>'+jumps()
}
function options(q){
 const offset=t==='faults'&&s.stage===1?7:4
 const order=[0,1,2],r=(s.at*2+offset+1+s.stage+Math.floor(s.at/6))%3
 order.push(...order.splice(0,r))
 return order.map(j=>'<button class="answer secondary" data-answer="'+j+'">'+q[offset+j]+'</button>').join('')
}
function task(q){
 if(t==='math')return '<small>Problem '+(s.at+1)+' of 12</small><h2>'+q[4]+'</h2><form><label>Answer ('+q[5]+')<input type="number" required step="any" id="ans"></label><nav><button>Check answer</button><button id="hint" class="secondary" type="button">Hint</button></nav></form>'
 if(t==='inspection')return '<small>Station '+(s.at%6+1)+' / '+q[0]+'</small>'+detail(s.at)+'<p>'+q[3]+'</p><h2>What do you see?</h2>'+options(q)
 return '<small>Decision '+(s.stage+1)+' of 2</small><h2>'+(s.stage?'What’s your next step?':'Which report sticks to the facts?')+'</h2>'+(s.stage?'<p>'+q[4]+'</p>':'')+options(q)
}
function explain(q){return t==='math'?q[8]+' Answer: '+q[6]+' '+q[5]+'.':t==='faults'?q[4]+'. '+q[7]+' '+q[10]:q[4]+'. '+q[7]}
function render(){
 const q=items[s.at],done=s.done.includes(s.at),end=s.n===items.length
 document.querySelectorAll('main>nav a').forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+t))
 const max=items.length
 lab.innerHTML='<small>Operator workshop</small><h1>'+names[t]+'</h1><div class="meter"><small>'+s.n+' / '+max+' complete</small><progress max="'+max+'" value="'+s.n+'"></progress><small>'+s.score+' first try</small></div><div class="bench"><div class="board">'+board(q)+'</div><section tabindex="-1" id="task">'+(done?'<small>Reviewed · '+q[0]+'</small>'+(t==='inspection'?detail(s.at):'')+'<h2>'+(s.misses.includes(s.at)?'Solved with practice':'Right first try')+'</h2><p>'+explain(q)+'</p>'+(t==='math'?'<p><a href="'+q[9]+'">Practise this skill →</a></p>':''):task(q))+'<div class="info" role="status" id="feedback">'+feedback+'</div>'+(done?'<button id="next">'+(end?'View results':'Continue →')+'</button>':'')+'</section></div><nav><a href="/training">Save & return to training</a><button id="reset" class="secondary">Reset this exercise</button></nav>'
 lab.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>select(+b.dataset.go))
 lab.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>check(+b.dataset.answer===0))
 if($('ans')){
 $('ans').form.onsubmit=e=>{e.preventDefault();check($('ans').valueAsNumber===q[6])}
 $('hint').onclick=()=>miss(q[7])
 }
 if(done)$('next').onclick=()=>end?report():select(firstOpen())
 $('reset').onclick=()=>{if(confirm('Reset this exercise? Your best score and earned XP stay.')){s={at:0,done:[],misses:[],stage:0};save();feedback='';render();scrollTo(0,0)}}
}
function select(i){s.at=i;s.stage=0;feedback='';save();render();if(innerWidth<831)$('task').scrollIntoView();$('task').focus({preventScroll:true})}
function miss(note){if(!s.misses.includes(s.at))s.misses.push(s.at);save();$('feedback').textContent=note}
function check(correct){
 const q=items[s.at]
 if(!correct)return miss(t==='inspection'?q[8]:t==='math'?'Try again. '+q[7]:s.stage?'Keep an unresolved safety defect out of service and report it.':'What was actually observed? Avoid guessing a failed component.')
 if(t==='faults'&&!s.stage){s.stage=1;save();render();$('task').focus();return}
 const before=R.stats()
 if(!s.done.includes(s.at))s.done.push(s.at)
 s.stage=0;save()
 const after=R.stats()
 feedback=after.xp>before.xp?'+10 XP · Progress recorded':'Practice complete · XP already earned'
 if(s.n===items.length&&s.score>(before.best[t]??-1))feedback+=' · New personal best!'
 render();$('task').focus()
}
function report(){
 lab.innerHTML='<div class="report"><h1>'+names[t]+'</h1><div class="board"><small>Completed · '+s.n+' / '+items.length+'</small><h2>'+s.score+' right first try · Best '+R.stats().best[t]+' / '+items.length+'</h2>'+(t==='inspection'?'Training report only. Two machines, six views each. Flagged concerns need follow-up. No machine release.':'Review your answers below.')+'</div>'+items.map((q,i)=>'<article><strong>'+(t==='inspection'?(i<6?'A · ':'B · '):'')+q[0]+' · '+(s.misses.includes(i)?'Practised':'First try')+'</strong>'+explain(q)+'</article>').join('')+'<nav><a href="/training#records">Personal bests</a><button id="back">Review exercise</button></nav></div>'
 $('back').onclick=()=>select(0);scrollTo(0,0)
}
window.onhashchange=load;window.onpageshow=e=>{if(e.persisted)load()};load()
})()
