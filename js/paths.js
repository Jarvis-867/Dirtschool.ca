(()=>{
 const root=document.querySelector('#start-here');
 const links=[...root.querySelectorAll('nav a')];
 const cards=[...root.querySelectorAll('article')];
 const hero=document.querySelector('.dgr a');
 const key='dirtschool.paths.v1';
 const ids=['machines shift first90','picker math review','stakeVideo marks plan','design compare rise','volume cycle dozer'];
 const bar=document.createElement('div');
 bar.className='lp-progress';
 bar.innerHTML='<div><strong></strong><progress max="20" aria-label="Steps completed"></progress><small></small></div><a class="btn" href="#start-here">Continue ↓</a><button type="button">Reset</button>';
 root.querySelector('.lp-grid').before(bar);
 const resume=bar.querySelector('a'), reset=bar.querySelector('button');
 const steps=cards.map((card,i)=>{
   links[i].append(document.createElement('span'));
   const rows=[...card.querySelectorAll('li')];
   rows.forEach((li,j)=>{
     const label=document.createElement('label');
     label.innerHTML='<input type="checkbox"> Mark complete';
     label.querySelector('input').setAttribute('aria-label','Completed: '+li.querySelector('a').textContent);
     li.append(label);
     li.dataset.step=card.id+'.'+ids[i].split(' ')[j];
   });
   const check=card.querySelector('.lp-check');
   check.dataset.step=card.id+'.quiz';
   return [...rows,check];
 });
 let done=new Set(),last=0,available=true,started=false;
 try{
   const data=JSON.parse(localStorage.getItem(key)||'{}');
   last=Math.max(0,cards.findIndex(c=>c.id===data?.last));
   started=!!data?.last;
   if(Array.isArray(data?.done)) for(const row of steps.flat()){
     if(data.done.includes(row.dataset.step))done.add(row.dataset.step);
   }
   localStorage.setItem(key+'.probe','1');
   localStorage.removeItem(key+'.probe');
 }catch{available=false}
 function save(){
   if(available)try{
     if(started)localStorage.setItem(key,JSON.stringify({last:cards[last].id,done:[...done]}));
     else localStorage.removeItem(key);
     window.DirtRewards?.track(key,{done:[...done]});
   }catch{available=false}
   render();
 }
 const sim=document.createElement('a');
 sim.href='/cut-or-fill';
 sim.className='btn';
 sim.textContent='Try the cut or fill simulator →';
 cards[2].querySelector('.lp-check').before(sim);
 function simProgress(){
   try{
     const completed=JSON.parse(localStorage.getItem('dirtschool.cutfill.v1'))?.n;
     sim.textContent=completed===6?'✓ Cut or fill • 6/6 complete':completed?'Resume cut or fill • '+completed+'/6 complete →':'Try the cut or fill simulator →';
   }catch{}
 }
 simProgress();
 window.addEventListener('pageshow',simProgress);
 window.addEventListener('storage',simProgress);
 const stakes=document.createElement('a');
 stakes.href='/grade-stakes';
 stakes.className='btn';
 stakes.style.marginBlock='10px';
 sim.after(document.createElement('br'),stakes);
 function stakeProgress(){
   stakes.textContent='Try the grade stake simulator →';
   try{
     const n=JSON.parse(localStorage.getItem('dirtschool.stakes.v1'))?.n;
     if(n>0)stakes.textContent=n===8?'✓ Grade stakes • 8/8 complete':'Resume grade stakes • '+n+'/8 complete →';
   }catch{}
 }
 stakeProgress();
 window.addEventListener('pageshow',stakeProgress);
 window.addEventListener('storage',stakeProgress);
 const laser=document.createElement('a');
 laser.href='/laser-level';
 laser.className='btn';
 laser.style.marginBlock='10px';
 stakes.after(document.createElement('br'),laser);
 function laserProgress(){
   laser.textContent='Try the laser level simulator →';
   try{
     const n=JSON.parse(localStorage.getItem('dirtschool.laser.v1'))?.n;
     if(n>0)laser.textContent=n===8?'✓ Laser level • 8/8 complete':'Resume laser level • '+n+'/8 complete →';
   }catch{}
 }
 laserProgress();
 window.addEventListener('pageshow',laserProgress);
 window.addEventListener('storage',laserProgress);
 function next(){
   for(let offset=0;offset<cards.length;offset++){
     const i=(last+offset)%cards.length;
     const row=steps[i].find(r=>!done.has(r.dataset.step));
     if(row)return {i,row};
   }
 }
 function render(){
   steps.forEach((rows,i)=>{
     const count=rows.filter(row=>done.has(row.dataset.step)).length;
     links[i].lastElementChild.textContent=count===4?'✓ 4/4':count+'/4';
     rows.forEach(row=>{
       const checked=done.has(row.dataset.step);
       const input=row.querySelector('input');
       if(input)input.checked=checked;
       else row.querySelector('strong').textContent=checked?'Quick check • Passed ✓':'Quick check';
     });
   });
   const target=next();
   bar.querySelector('strong').textContent=target?done.size+' of 20 steps complete':'All 5 paths complete ✓';
   bar.querySelector('progress').value=done.size;
   bar.querySelector('small').textContent=available?'Saved in this browser only. Clearing site data removes progress.':'Storage unavailable. Progress may be lost when you leave.';
   reset.hidden=!started;
   resume.hidden=!started||!target;
   if(target){
     resume.href='#'+cards[target.i].id;
     resume.textContent='Continue · '+(target.row.matches('li')?'Step '+(steps[target.i].indexOf(target.row)+1):'Quick check')+' →';
     resume.title=cards[target.i].querySelector('h3').textContent;
   }
   hero.textContent=started&&target?'Continue learning ↓':'New here? Start here ↓';
 }
 const visited=new Set();
 function track(name,info){if(typeof window.gtag==='function')window.gtag('event',name,info)}
 function show(i,remember){
   if(remember&&!visited.has(i)){visited.add(i);track('learning_path_start',{path_id:cards[i].id})}
   cards.forEach((c,n)=>c.hidden=n!==i);
   links.forEach((a,n)=>n===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
   if(remember){last=i;started=true;save()}
 }
 function navigate(){
   const i=cards.findIndex(c=>'#'+c.id===location.hash);
   if(i<0)return;
   show(i,true);
   cards[i].focus({preventScroll:true});
   cards[i].scrollIntoView({block:'start'});
 }
 function continueAt(e){
   const target=next();
   if(!started||!target||e.ctrlKey||e.metaKey)return;
   e.preventDefault();
   const {i,row}=target;
   track('return_to_learning',{path_id:cards[i].id});
   show(i,true);
   try{history.pushState(null,'','#'+cards[i].id)}catch{}
   row.querySelector('a,button').focus({preventScroll:true});
   row.scrollIntoView({block:'center'});
 }
 window.addEventListener('hashchange',navigate);
 hero.addEventListener('click',continueAt);
 resume.addEventListener('click',continueAt);
 reset.onclick=()=>{
   if(!confirm('Clear all five learning paths on this browser?'))return;
   done.clear();last=0;started=false;
   root.querySelectorAll('output').forEach(o=>o.textContent='');
   root.querySelectorAll('[aria-pressed]').forEach(b=>b.removeAttribute('aria-pressed'));
   if(location.hash.startsWith('#learn-'))history.replaceState(null,'','#start-here');
   show(0,false);save();
 };
 root.addEventListener('change',e=>{
   if(!e.target.matches('li input'))return;
   const row=e.target.closest('li');
   if(e.target.checked){
     if(!done.has(row.dataset.step))track('lesson_complete',{lesson_id:row.dataset.step,path_id:row.closest('article').id});
     done.add(row.dataset.step);
   }
   else done.delete(row.dataset.step);
   last=cards.indexOf(row.closest('article'));started=true;save();
 });
 root.addEventListener('click',e=>{
   const a=e.target.closest('a');
   if(a===resume)return;
   if(a&&a.hash===location.hash&&a.hash)navigate();
   if(a&&a.closest('li')){last=cards.indexOf(a.closest('article'));started=true;save()}
   const btn=e.target.closest('.lp-check button');
   if(!btn)return;
   const box=btn.parentElement;
   box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
   const correct=btn.dataset.correct==='yes';
   box.querySelector('output').textContent=(correct?'You got it. ':'Take another look. ')+box.dataset.explain;
   if(correct){
     if(!done.has(box.dataset.step))track('lesson_complete',{lesson_id:box.dataset.step,path_id:box.closest('article').id});
     done.add(box.dataset.step);
   }
   last=cards.indexOf(box.closest('article'));started=true;save();
 });
 show(last,false);render();navigate();
})();