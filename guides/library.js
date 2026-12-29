const $=id=>document.getElementById(id), modal=$('modal'), selected=new Set();
const closeBar=title=>'<div class="bar"><h2>'+title+'</h2><button onclick="modal.close()" aria-label="Close dialog">Close ×</button></div>';
function openModal(html){modal.innerHTML=html;modal.showModal();modal.scrollTop=0}
if($('catalog')){
const items=[...document.querySelectorAll('.card')];let filter='All';
function regionMatch(r,v){return !v||r===v||v==='Canada'&&['US & Canada','Alberta','BC','BC & Yukon'].includes(r)||v==='United States'&&r==='US & Canada'||v==='BC'&&r==='BC & Yukon'}
function draw(){
 const words=$('search').value.toLowerCase().trim().split(/\s+/);
 let n=0;items.forEach(el=>{
  const p=books[el.dataset.i],text=[p.title,p.region,p.type,p.desc,p.fit,p.contents,p.alias].join(' ').toLowerCase();
  el.hidden=!((filter==='All'||filter===p.type||filter==='Free'&&p.free)&&regionMatch(p.region,$('region').value)&&words.every(w=>text.includes(w)));if(!el.hidden)n++
 }); const offers=[
 [$('local-bundle'),['Exam prep','Careers'],'iuoe 115 local115 local 115 bc british columbia yukon canada first-year first year apprentice apprenticeship exam prep aptitude test study guide 2027 bundle','BC & Yukon'],
 [$('cost-bundle'),['Business'],'owner operator owner-operator startup start-up business bundle contractor small contractors construction estimating system quote machine costs price 2027 guides'],
 [$('first-bundle'),['Careers','Field skills'],'first-year first year apprentice apprenticeship field skills careers heavy equipment operator heo log book logbook pay stub payroll meter hours shifts 2027 guides bundle']
 ].filter(([offer])=>offer);
 for(const [offer,tabs,searchable,region] of offers){
  offer.hidden=!(filter==='All'||tabs.includes(filter))||!regionMatch(region||'General',$('region').value)||!words.every(w=>searchable.includes(w));
  offer.style.order=filter!=='All'||words.length?'-1':'';
  if(!offer.hidden)n++;
 }
 const localOption=$('choose').querySelector('option[value="#local-bundle"]');
 if(localOption)localOption.hidden=!regionMatch('BC & Yukon',$('region').value);
 $('count').textContent=n+' of '+(items.length+offers.length)+' resources';$('empty').hidden=n>0;
 document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',String(filter===b.textContent)))
}
function update(){
 $('tray').hidden=!selected.size;$('selected').textContent=selected.size===1?'Pick one more to compare':selected.size+' selected';
 $('compare').disabled=selected.size<2;
 document.querySelectorAll('.check input').forEach(c=>{c.checked=selected.has(+c.value);c.disabled=selected.size===3&&!c.checked});
}
document.querySelectorAll('.check input').forEach(c=>c.onchange=()=>{if(c.checked)selected.add(+c.value);else selected.delete(+c.value);update()});
$('reset').onclick=()=>{selected.clear();update()};
function compare(ids){openModal(closeBar('Compare guides')+'<div class="compare">'+ids.map(i=>{let p=books[i];return '<div class="panel"><div class="cap">'+p.region+'</div><h3>'+p.title+'</h3><strong>'+p.price+' · '+p.format+'</strong><b>Best for</b><p>'+p.fit+'</p><b>Inside</b><ul>'+p.contents.map(x=>'<li>'+x+'</li>').join('')+'</ul><a href="'+p.url+'" class="btn">View details →</a><a href="'+p.lesson+'" target="_blank" rel="noopener">'+p.cta+' ↗</a></div>'}).join('')+'</div>')}
$('compare').onclick=()=>compare([...selected]);
$('choose').onchange=()=>{const v=$('choose').value;if(!v)return;if(v==='#local-bundle'||v==='#cost-bundle'||v==='#first-bundle'){$('clear').click();$('choose').value='';$(v.slice(1)).scrollIntoView({block:'center'});$(v.slice(1)).querySelector('.go').focus({preventScroll:true});return}const ids=v.split(',').map(Number);$('choose').value='';if(ids.length>1)compare(ids);else location.href=books[ids[0]].url}
$('search').oninput=$('region').onchange=draw;document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{filter=b.textContent;draw()});
$('clear').onclick=()=>{filter='All';$('region').value='';$('search').value='';draw()};
window.onpageshow=()=>{draw();update()};draw();update();
}else{
const pages=book.samples;let ix=0;
const jumps=$('jumps');
if(jumps)pages.forEach((page,i)=>{
 const b=document.createElement('button');
 b.textContent=i===0?'Cover':'Page '+page;
 b.style.cssText='font:700 16px system-ui;padding:10px;min-height:44px;border:2px solid #141413;border-radius:4px;cursor:pointer;color:#141413';
 b.onclick=()=>{turn(i-ix);if(typeof gtag==='function')gtag('event','guide_preview',{guide_id:book.slug,sample_page:page})};
 jumps.append(b)
});
function turn(dir){
 ix=(ix+dir+pages.length)%pages.length;
 if(jumps)Array.from(jumps.children).forEach((b,i)=>{b.style.background=i===ix?'#f57c00':'white';b.setAttribute('aria-pressed',String(i===ix))});
 const label=book.free?'Toolkit preview':'Page '+pages[ix]+' of '+book.n;
 const pic=book.free?'tool.png':pages[ix]+'.jpg'+(book.edition?'?v='+book.edition:'');
 document.querySelectorAll('.view').forEach(el=>{el.src=pic;el.alt=book.title+' · '+label;el.classList.remove('zoom')});
 document.querySelectorAll('.num').forEach(el=>el.textContent=label);
 if(modal.open)modal.querySelector('.scroll').scrollTo(0,0)
}
function wire(){document.querySelectorAll('[data-step]').forEach(b=>{b.hidden=pages.length<2;b.onclick=()=>turn(+b.dataset.step)})}
$('large').onclick=()=>{openModal(closeBar('Sample pages')+'<div class="row"><button data-step="-1">← Back</button><b class="num" aria-live="polite"></b><button data-step="1">Next →</button></div><small>Tap the image to zoom. Use the arrow keys to change pages.</small><div class="scroll"><img class="view" alt=""></div>');wire();turn(0);modal.querySelector('img').onclick=e=>e.target.classList.toggle('zoom')};
document.addEventListener('keydown',e=>{if(modal.open&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}});wire();turn(0)
}

document.addEventListener('click', e => {
 const a=e.target.closest('a,button');
 if(!a)return;
 if(a.matches('#local-bundle .go,#cost-bundle .go,#first-bundle .go')&&typeof gtag==='function')gtag('event','gumroad_click',{guide_id:a.closest('#local-bundle')?'local-115-apprentice-bundle':a.closest('#first-bundle')?'first-year-bundle':'owner-operator-bundle',placement:$('catalog')?'library_bundle':'guide_bundle',link_url:a.href,page_path:location.pathname});
 if(a.matches('.buy a'))gtag('event','gumroad_click',{guide_id:book.slug,placement:'guide_library',link_url:a.href,page_path:location.pathname});
 if(a.matches('#large,[data-step]'))gtag('event','guide_preview',{guide_id:book.slug});
 if(a.id==='compare')gtag('event','guide_compare');
});
