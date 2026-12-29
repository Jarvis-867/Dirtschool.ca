/* Dirt School Practice Test Engine
   Drop this in alongside practice-test.css.
   Each test page defines a TEST_CONFIG object with title, questions, etc.
   Engine handles UI, scoring, timer, review, score history (localStorage). */

(function() {
  'use strict';

  if (typeof TEST_CONFIG === 'undefined') {
    console.error('TEST_CONFIG not defined on this page');
    return;
  }

  const config = TEST_CONFIG;
  const state = {
    currentQ: 0,
    answers: {},
    startTime: null,
    timerInterval: null,
    timeLeft: (config.timeLimitMin || 0) * 60,
  };

  // -------- Render helpers --------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  function fmtTime(secs) {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  }

  function shuffleArray(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // -------- Start screen --------
  function renderStart() {
    const startEl = $('#start-screen');
    startEl.innerHTML = `
      <h2>${config.title}</h2>
      <p style="color: var(--text-muted); margin-bottom: 10px;">${config.description || ''}</p>
      <div class="test-info">
        <div class="info-card">
          <div class="label">Questions</div>
          <div class="value">${config.questions.length}</div>
        </div>
        <div class="info-card">
          <div class="label">Time Limit</div>
          <div class="value">${config.timeLimitMin ? config.timeLimitMin + ' min' : 'None'}</div>
        </div>
        <div class="info-card">
          <div class="label">Practice target</div>
          <div class="value">${config.passMark || 70}%</div>
        </div>
      </div>
      <p style="color: var(--text-muted); font-size: 0.9rem; margin: 20px 0;">
        ${config.instructions || 'Read each question carefully. You can go back and change answers before submitting.'}
      </p>
      <button class="btn" id="start-btn">Start Test</button>
      <p style="color: var(--text-muted); font-size: 0.8rem; margin-top: 15px;">
        Free • No signup • Real exam-style questions
      </p>
    `;
    $('#start-btn').addEventListener('click', startTest);
  }

  // -------- Test screen --------
  function recordTest(name) {
    if(typeof window.gtag==='function')window.gtag('event',name,{
      test_id:location.pathname.split('/').pop().replace(/\.html$/,''),
      question_count:config.questions.length,
      answered_count:Object.keys(state.answers).length
    });
  }
  function startTest() {
    if($('#region-options'))$('#region-options').hidden=true;
    if(!drill)recordTest('practice_test_start');
    state.startTime = Date.now();
    // Assign balanced slots once per attempt. Keep the question order for review.
    const slots = shuffleArray(Array.from({length: config.questions.length}, (_, i) => i % 4));
    config.questions = config.questions.map((item, i) => {
      const order = shuffleArray(item.options.map((_, j) => j).filter(j => j !== item.answer));
      order.splice(slots[i], 0, item.answer);
      return {...item, options: order.map(j => item.options[j]), answer: slots[i]};
    });
    if (config.shuffle) {
      config.questions = shuffleArray(config.questions);
    }
    $('#start-screen').style.display = 'none';
    $('#test-screen').style.display = 'block';

    if (config.timeLimitMin) {
      state.timerInterval = setInterval(tick, 1000);
    }
    renderQuestion();
  }

  function tick() {
    state.timeLeft--;
    const t = $('#timer');
    if (t) {
      t.textContent = fmtTime(state.timeLeft);
      if (state.timeLeft <= 60) t.classList.add('warning');
    }
    if (state.timeLeft <= 0) {
      clearInterval(state.timerInterval);
      submitTest();
    }
  }

  function renderQuestion() {
    const q = config.questions[state.currentQ];
    const total = config.questions.length;
    const progress = ((state.currentQ + 1) / total) * 100;

    const optionLetters = ['A', 'B', 'C', 'D', 'E'];

    $('#test-screen').innerHTML = `
      <div class="progress-bar">
        <div class="progress-text"><strong>${state.currentQ + 1}</strong> / ${total}</div>
        <div class="progress-fill-wrap">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        ${config.timeLimitMin ? `<div class="timer" id="timer">${fmtTime(state.timeLeft)}</div>` : ''}
      </div>
      <div class="question-card">
        ${q.category ? `<div class="question-meta">${q.category}</div>` : ''}
        <div class="question-text">${q.q}</div>
        <ul class="options">
          ${q.options.map((opt, i) => `
            <li class="option ${state.answers[state.currentQ] === i ? 'selected' : ''}" data-idx="${i}">
              <span class="option-letter">${optionLetters[i]}</span>
              <span class="option-text">${opt}</span>
            </li>
          `).join('')}
        </ul>
      </div>
      <div class="nav-buttons">
        <button class="btn btn-secondary" id="prev-btn" ${state.currentQ === 0 ? 'disabled' : ''}>← Previous</button>
        ${state.currentQ === total - 1
          ? `<button class="btn" id="submit-btn">Submit Test</button>`
          : `<button class="btn" id="next-btn">Next →</button>`
        }
      </div>
      <div style="text-align: center; margin-top: 20px;">
        <button class="btn btn-secondary" id="finish-early-btn" style="font-size: 0.85rem; padding: 8px 16px;">
          Finish & See Score
        </button>
      </div>
    `;

    // Wire up options
    $$('.option').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.idx);
        state.answers[state.currentQ] = idx;
        $$('.option').forEach(o => o.classList.remove('selected'));
        el.classList.add('selected');
      });
    });

    // Wire up nav
    const prev = $('#prev-btn');
    const next = $('#next-btn');
    const sub = $('#submit-btn');
    const finish = $('#finish-early-btn');
    if (prev) prev.addEventListener('click', () => { state.currentQ--; renderQuestion(); });
    if (next) next.addEventListener('click', () => { state.currentQ++; renderQuestion(); });
    if (sub) sub.addEventListener('click', () => submitTest());
    if (finish) finish.addEventListener('click', () => {
      if (confirm('Finish test now and see your score?')) submitTest();
    });
  }

  // -------- Results screen --------
  function submitTest(remember=true) {
    if(!drill&&remember)
    recordTest(Object.keys(state.answers).length===config.questions.length?'practice_test_complete':'practice_test_partial');
    if (state.timerInterval) clearInterval(state.timerInterval);

    let correct = 0;
    config.questions.forEach((q, i) => {
      if (state.answers[i] === q.answer) correct++;
    });
    const total = config.questions.length;

    const optionLetters = ['A', 'B', 'C', 'D', 'E'];

    const elapsed = Math.floor((Date.now() - state.startTime) / 1000);
    const elapsedStr = `${Math.floor(elapsed / 60)}m ${elapsed % 60}s`;

    $('#test-screen').style.display = 'none';
    $('#results-screen').style.display = 'block';

    $('#results-screen').innerHTML = `
      <div class="cta-box">
        <h3>Ready for the full study guide?</h3>
        <p>Review your missed questions first. Check the ${config.guideName || 'Dirt School'} guide details before you buy.</p>
        <a class="btn" id="guide-link" href="${config.guideUrl || 'https://dirtschool.gumroad.com'}" target="_blank" rel="noopener">Get the Full Guide — CAD $9.99 →</a>
      </div>
      <div class="review-section" id="review-section" style="display: none;">
        <h3>Answer Review</h3>
        ${config.questions.map((q, i) => {
          const userAns = state.answers[i];
          const isRight = userAns === q.answer;
          return `
            <div class="review-question ${isRight ? '' : 'wrong'}">
              <div class="review-q-text">${i + 1}. ${q.q}</div>
              <div class="review-a your-answer">
                Your answer: ${userAns !== undefined ? optionLetters[userAns] + ') ' + q.options[userAns] : '<em>Not answered</em>'}
              </div>
              ${!isRight ? `
                <div class="review-a correct">
                  Correct answer: ${optionLetters[q.answer]}) ${q.options[q.answer]}
                </div>
              ` : ''}
              ${q.explanation ? `<div class="review-explanation"><strong>Why:</strong> ${q.explanation}</div>` : ''}
            </div>
          `;
        }).join('')}
      </div>
    `;

    const guideLink = $('#guide-link');
    const albertaEditions = { 'iuoe-study-guide': 'iuoe-955', 'class-pretrip': 'class1-3-alberta' };
    const original = guideLink.pathname.split('/').pop();
    const isAB = new URLSearchParams(location.search).get('edition') === 'alberta';
    if (albertaEditions[original]) {
      if(original==='iuoe-study-guide'){
        guideLink.previousElementSibling.textContent='Review the questions you missed. This is a Canadian guide. US applicants can use the math and reasoning practice, but should check admission rules with their own local.';
      }
      if (isAB) guideLink.pathname = '/l/' + albertaEditions[original];
      guideLink.textContent = 'Get the ' + (isAB ? 'Alberta' : original === 'class-pretrip' ? 'BC' : 'BC / Yukon') + ' guide · CAD $9.99';
    }
    const usPractice=original==='iuoe-study-guide' && new URLSearchParams(location.search).get('edition')==='us';
    if(usPractice){
      guideLink.closest('.cta-box').querySelector('h3').textContent='Practising for a US local?';
      guideLink.previousElementSibling.textContent='Check your local’s test notice. The Local 115 and 955 guides cover Canada. Keep practising here for free.';
      guideLink.href='/practice-tests/iuoe-us-practice';
      guideLink.textContent='Review the five US examples';
      guideLink.removeAttribute('target');
    }
    guideLink.addEventListener('click', () => {
      if(usPractice)return;
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'gumroad_click', {
          page_path: location.pathname,
          link_url: guideLink.href,
          guide_id: guideLink.pathname.split('/').pop(),
          placement: 'practice_test_results'
        });
      }
    });
    if(!drill&&remember)lastFull={questions:config.questions,answers:state.answers,elapsed:elapsedStr};
    report(correct,remember?elapsedStr:lastFull.elapsed,!!remember);
  }
  const bank=config.questions.slice(), limit=config.timeLimitMin, target=config.passMark||70;
  const exam=location.pathname.split('/').pop().split('.')[0].split('-practice')[0];
  const storageKey='ds:exam:v1:'+exam;
  let drill='',saved=true, lastFull=null;
  function records(){
    try{
      const r=JSON.parse(localStorage.getItem(storageKey)||'[]');
      return Array.isArray(r)?r.filter(x=>Number.isInteger(x.right)&&x.right>=0&&x.right<=bank.length&&Number.isFinite(x.date)&&x.total===bank.length).slice(0,10):[];
    }catch{saved=false;return []}
  }
  function historyBox(){
    const r=records();
    if(!saved)return '<p class="muted">Browser storage is off. Your score still works, but it won’t be saved.</p>';
    return '<details class="log"><summary>Full exam history · '+r.length+'</summary><p>Last 10 completed tests on this browser. No account needed. No answers saved.</p>'+r.map((x,i)=>'<div class="logline"><span>'+new Date(x.date).toLocaleString('en-CA',{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'</span><b>'+x.right+' / '+x.total+' &nbsp; '+Math.round(1000*x.right/x.total)/10+'%</b></div>').join('')+(r.length?'<button type="button" class="plain clear">Clear this exam’s history</button>':'<p>Finish a full test to see your first result.</p>')+'</details>'
  }
  document.addEventListener('click',ev=>{
    if(ev.target.matches('.clear')&&confirm('Clear the saved scores for this exam on this browser?')){
      try{localStorage.removeItem(storageKey);window.DirtRewards?.clearExam(exam)}catch{saved=false}
      $$('.log').forEach(el=>el.outerHTML=historyBox());
      $$('.change').forEach(el=>el.remove());
    }
  });
  function study(cat){
    const topics={
      'Math':'heavy-equipment-operator-math','Math & Calc':'heavy-equipment-operator-math','Job Site & Math':'heavy-equipment-operator-math',
      'Mechanical Reasoning':'iuoe-mechanical-reasoning-practice','Reading Comprehension':'iuoe-test-tips','Spatial Reasoning':'how-to-pass-iuoe-test'
    };
    let path='/blog/'+(topics[cat]||({iuoe:'iuoe-test-tips',nccer:'nccer-heavy-equipment-operator-exam','red-seal':'red-seal-heo-practice-questions',airbrake:location.search.includes('edition=alberta')?'air-brake-inspection-step-by-step-alberta':'air-brake-test-bc-questions-answers'})[exam]);
    if(['Excavator','Dozer','Grader','Loader'].includes(cat))path='/encyclopedia/equipment/'+cat.toLowerCase()+'s';
    return 'https://dirtschool.ca'+path;
  }
  function practice(label,items){
    drill=label;config.questions=items;config.timeLimitMin=0;
    state.answers={};state.currentQ=0;state.timerInterval=null;
    $('#results-screen').style.display='none';
    $('.header p').textContent='Untimed practice · '+label+' · No change to exam history';
    startTest(); window.scrollTo(0,0)
  }
  function report(correct,elapsedStr,remember=true){
    const total=config.questions.length, answered=Object.keys(state.answers).length, missing=total-answered, wrong=answered-correct;
    const pct=Math.round(1000*correct/total)/10, met=correct*100>=total*target;
    const groups=new Map(), missed=[],skipped=[];
    config.questions.forEach((q,i)=>{
      let c=q.category||'General';
      if(!groups.has(c))groups.set(c,{name:c,all:[],right:0,wrong:0,blank:0});
      const g=groups.get(c);g.all.push(q);
      if(state.answers[i]===undefined){skipped.push(q);g.blank++}
      else if(state.answers[i]===q.answer)g.right++;
      else{missed.push(q);g.wrong++}
    });
    const subjects=[...groups.values()].sort((a,b)=>a.right/a.all.length-b.right/b.all.length);
    const weak=subjects.filter(x=>x.wrong>0).sort((a,b)=>b.wrong/(b.wrong+b.right)-a.wrong/(a.wrong+a.right)||b.wrong-a.wrong)[0];
    const prior=records()[0];
    if(!missing&&!drill&&remember){
      try{localStorage.setItem(storageKey,JSON.stringify([{date:Date.now(),right:correct,total},...records()].slice(0,10)));window.DirtRewards?.track(storageKey,records())}catch{saved=false}
    }
    let compare=!missing&&!drill&&saved&&prior&&remember?correct-prior.right:null;
    if(!drill){if(remember)lastFull.compare=compare;else compare=lastFull.compare}
    const btn=(id,label,primary=false)=>'<button class="btn '+(primary?'':'btn-secondary')+'" id="'+id+'">'+label+'</button>';
    const status=drill?'Practice round':missing?'Incomplete exam':met?'Practice target met':'Below practice target';
    const advice=weak?'Start with '+weak.name:missing?'Finish the unanswered questions':drill?'Ready for another full test?':'You got every question right.';
    const reason=weak?'You missed '+weak.wrong+' of the '+(weak.right+weak.wrong)+' you answered in this subject. Try the whole topic again without the timer.':missing?'You have '+missing+' left. You can work through those separately.':'Check the explanations to see why each answer works.';
    const panel=$('#results-screen');
    $('.header p').textContent=drill?'Untimed practice · '+drill:'Your practice results';
    panel.insertAdjacentHTML('afterbegin',`
    <div class="report">
     <div class="result-top">
      <div class="disc" style="--pct:${pct}%"><strong>${pct}%</strong></div>
      <div><div class="kicker">${drill||'Practice exam'} · ${elapsedStr}</div>
       <h2 tabindex="-1" id="result-title">${status}</h2>
       <div>${correct} of ${total} correct${drill?'':' · '+target+'% target'}</div>
       ${compare===null?'':'<div class="change">'+(compare===0?'Same score as last time':Math.abs(compare)+' '+(Math.abs(compare)===1?'answer':'answers')+' '+(compare>0?'better':'lower')+' than last time')+'</div>'}
      </div>
     </div>
     <div class="counts"><div><b>${correct}</b> Correct</div><div><b>${wrong}</b> Wrong</div><div><b>${missing}</b> Skipped</div></div>
     ${missing||drill?'<p class="muted">'+(missing?'Skipped questions count toward the total. ':'')+'This result won’t change your full exam history.</p>':''}
     <div class="plan"><h2>${advice}</h2><p>${reason}</p>
       <div class="actions">${weak?btn('weak','Practice '+weak.name,true):''}${wrong?btn('retry','Retry '+wrong+(wrong===1?' wrong answer':' wrong answers')) :''}${missing?btn('skipped','Try '+missing+' skipped',!weak):''}</div>
     </div>
     <div class="split"><h2>Score by subject</h2><small>Lowest score first</small></div>
     ${subjects.map((x,i)=>{
       const n=x.all.length,pc=Math.round(x.right*100/n);
       return '<div class="subject"><div class="split"><b>'+x.name+'</b><strong>'+x.right+' / '+n+' &nbsp; '+pc+'%</strong></div><div class="meter"><div style="width:'+pc+'%;background:'+(x.right*100>=target*n?'#217655':'#d76a19')+'"></div></div><div class="split"><small>'+x.wrong+' wrong · '+x.blank+' skipped</small><div><a target="_blank" rel="noopener" href="'+study(x.name)+'">Study ↗</a> <button class="plain topic" data-i="'+i+'">Practice</button></div></div></div>'
     }).join('')}
     <div class="actions">${btn('review-btn','Review answers',true)}${drill?btn('back-results','Original results'):''}${btn('retake-btn','Start full exam')}</div>
     ${historyBox()}
    </div>`);
    const bind=(id,fn)=>{const b=$('#'+id);if(b)b.onclick=fn};
    bind('weak',()=>practice(weak.name,weak.all));bind('retry',()=>practice('Missed questions',missed));bind('skipped',()=>practice('Skipped questions',skipped));
    $$('.topic').forEach(b=>b.onclick=()=>{const x=subjects[+b.dataset.i];practice(x.name,x.all)});
    bind('retake-btn',()=>{drill='';config.timeLimitMin=limit;config.questions=bank.slice();state.answers={};state.currentQ=0;state.timeLeft=limit*60;panel.style.display='none';$('.header p').textContent=bank.length+' questions · Full practice exam';startTest();window.scrollTo(0,0)});
    bind('back-results',()=>{drill='';config.questions=lastFull.questions;state.answers=lastFull.answers;config.timeLimitMin=limit;$('.header p').textContent='Full practice exam';submitTest(false)});
    const review=$('#review-section');panel.insertBefore(review,panel.querySelector('.cta-box'));
    review.insertAdjacentHTML('afterbegin','<label>Show <select id="filter"><option>All questions</option><option>Wrong only</option><option>Skipped only</option></select></label>');
    const filter=$('#filter');
    filter.onchange=()=>{
      let shown=0;
      $$('.review-question').forEach((x,i)=>{
        const a=state.answers[i];const show=[true,a!==undefined&&a!==config.questions[i].answer,a===undefined][filter.selectedIndex];
        x.style.display=show?'block':'none';if(show)shown++;
      });
      $('#review-section h3').textContent='Answer review · '+shown;
    };
    filter.selectedIndex=wrong?1:missing?2:0;filter.onchange();
    bind('review-btn',()=>{review.style.display='block';review.scrollIntoView();filter.focus({preventScroll:true})});
    $('#result-title').focus({preventScroll:true});panel.scrollIntoView()
  }


  document.addEventListener('DOMContentLoaded',()=>{
    renderStart();
    $('#start-screen').insertAdjacentHTML('beforeend',historyBox());
  });
})();
