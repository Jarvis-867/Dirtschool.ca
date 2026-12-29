(()=>{
 const boxes=[...document.querySelectorAll('.five [data-answer]')],score=document.querySelector('.five .score')
 const event=name=>{if(typeof window.gtag==='function')window.gtag('event',name,{lesson_id:location.pathname.includes('operator-shift')?'us_gravel_shift':'us_operator_math'})}
 let started=false,complete=false
 boxes.forEach(box=>{
  const buttons=[...box.querySelectorAll('button')]
  buttons.forEach((button,i)=>button.onclick=()=>{
   if(!started){started=true;event('lesson_start')}
   const right=Number(box.dataset.answer)
   if(!box.dataset.first)box.dataset.first=i===right?'right':'miss'
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
   box.querySelector('strong').textContent=i===right?'Correct.':'Check that one. Answer: '+buttons[right].textContent+'.'
   box.querySelector('p').hidden=false
   const done=boxes.filter(b=>b.dataset.first).length
   score.textContent=done+' of 5 answered · '+boxes.filter(b=>b.dataset.first==='right').length+' correct on the first try'
   if(done===5&&!complete){complete=true;event('lesson_complete');document.querySelector('.end h2').textContent=score.textContent}
  })
 })
 document.querySelector('#again').onclick=()=>{
  boxes.forEach(b=>{delete b.dataset.first;b.querySelector('p').hidden=true;b.querySelectorAll('button').forEach(v=>v.setAttribute('aria-pressed','false'))})
  started=complete=false;score.textContent='0 of 5 answered';document.querySelector('.end h2').textContent='Ready for a longer run?';boxes[0].querySelector('button').focus()
 }
})()
