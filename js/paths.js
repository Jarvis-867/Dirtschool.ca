
(()=>{
 const root=document.querySelector('#start-here');
 const links=[...root.querySelectorAll('nav a')];
 const cards=[...root.querySelectorAll('article')];
 function show(){
  const card=cards.find(c=>'#'+c.id===location.hash)||cards.find(c=>!c.hidden);
  cards.forEach(c=>c.hidden=c!==card);
  links.forEach(a=>a.hash==='#'+card.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
  if(location.hash==='#'+card.id){card.focus({preventScroll:true});card.scrollIntoView({block:'start'})}
 }
 window.addEventListener('hashchange',show);
 root.addEventListener('click',e=>{
  const a=e.target.closest('a');
  if(a&&a.hash===location.hash&&a.hash)show();
  const btn=e.target.closest('button');
  if(!btn)return;
  const box=btn.parentElement;
  box.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
  box.querySelector('output').textContent=(btn.dataset.correct==='yes'?'You got it. ':'Take another look. ')+box.dataset.explain;
 });
 show()
})();
