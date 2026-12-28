// Only this browser's training milestones. No account or network calls.
window.DirtRewards=(()=>{
 const key='ds.rewards.1',limits={inspection:12,math:12,faults:6,gps:5,ditch:5,plan:5,cutfill:6,stakes:8,laser:8}
 const today=()=>{const d=new Date();return Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000}
 let temp={},offline=false
 function read(k){try{return JSON.parse(localStorage.getItem(k))||{}}catch{offline=true;return {}}}
 function load(){
 const v=offline?temp:read(key)
 return Object.assign({days:{},levels:{},best:{},steps:[],tests:{}},v)
 }
 function save(v){temp=v;try{const json=JSON.stringify(v);if(localStorage.getItem(key)!==json)localStorage.setItem(key,json)}catch{offline=true}}
 function capture(v,k,x){
 if(!x)return
 const t=k.startsWith('dirtschool.')?k.split('.')[1]:k.startsWith('ds.drill.1.')?k.slice(11):''
 if(limits[t]&&Number.isInteger(x.n)&&x.n>=0&&x.n<=limits[t]){
 v.levels[t]=Math.max(v.levels[t]||0,x.n)
 const first=x.first??x.score
 if(x.n===limits[t]&&Number.isInteger(first)&&first>=0&&first<=x.n)v.best[t]=Math.max(v.best[t]||0,first)
 }
 if(k==='dirtschool.paths.v1'&&Array.isArray(x.done))v.steps=[...new Set([...v.steps,...x.done])].slice(0,20)
 if(k==='ds.assessment.1'&&Array.isArray(x.history))for(const h of x.history){
 if(h.items?.length===25)v.tests.assessment={right:Math.max(v.tests.assessment?.right||0,h.items.filter(i=>i.pick===1).length),total:25}
 }
 if(k.startsWith('ds:exam:v1:')&&Array.isArray(x)){
 const e=k.slice(11)
 for(const r of x)if(Number.isInteger(r.right)&&r.total>0&&r.right>=0&&r.right<=r.total&&(!v.tests[e]||r.right/r.total>v.tests[e].right/v.tests[e].total))v.tests[e]={right:r.right,total:r.total}
 }
 }
 function track(k,x){const v=load();capture(v,k,x);save(v)}
 function sync(){
 const v=load()
 for(const k of ['dirtschool.paths.v1','ds.assessment.1',...['gps','ditch','plan','inspection','math','faults'].map(t=>'ds.drill.1.'+t),...['cutfill','stakes','laser'].map(t=>'dirtschool.'+t+'.v1'),...['iuoe','nccer','red-seal','airbrake'].map(t=>'ds:exam:v1:'+t)])capture(v,k,read(k))
 const old=read('ds.drill.1.daily')
 if(Number.isInteger(old.day)&&old.n===1&&old.day<=today()&&!v.days[old.day])v.days[old.day]={first:old.score===1,legacy:true}
 save(v)
 }
 function stats(){
 const v=load(),now=today(),days=Object.keys(v.days).map(Number).filter(d=>d<=now&&v.days[d].done!==false).sort((a,b)=>a-b)
 let streak=0,longest=0,last
 for(const day of days){streak=last===day-1?streak+1:1;longest=Math.max(longest,streak);last=day}
 if(last<now-1)streak=0
 const clean=days.filter(d=>v.days[d].first).length
 const solved=Object.values(v.levels).reduce((a,b)=>a+b,0),courses=['gps','ditch','plan','cutfill','stakes','laser'].filter(t=>t in v.best).length
 const tests=Object.values(v.tests),xp=days.length*20+clean*5+solved*10+v.steps.length*5+tests.length*50
 const badges=[
 ['First shift','Finish a daily challenge',days.length,1],
 ['Three in a row','Consecutive challenge days',longest,3],
 ['Full week','Consecutive challenge days',longest,7],
 ['Thirty straight','Consecutive challenge days',longest,30],
 ['First pass','Daily problems right first try',clean,10],
 ['Field practice','Different simulator problems solved',solved,15],
 ['All rounder','Finish all six original simulators',courses,6],
 ['Clean run','Perfect simulator runs in different topics',Object.keys(v.best).filter(k=>v.best[k]===limits[k]).length,1],
 ['Study habit','Different lesson steps completed',v.steps.length,10],
 ['Test day','Complete the operator assessment',Number(!!v.tests.assessment),1],
 ['Exam practice','Different full practice exams finished',tests.length-Number(!!v.tests.assessment),4],
 ['Century','Daily challenges completed',days.length,100]]
 return {...v,streak,longest,xp,badges,daysCount:days.length,clean,offline}
 }
 function daily(done){
 const v=load(),d=today()
 if(v.days[d]?.done!==false&&v.days[d])return 0
 const first=done&&!v.days[d]
 v.days[d]={first,done};save(v)
 return done?first?25:20:0
 }
 function clearExam(e){const v=load();delete v.tests[e];save(v)}
 sync()
 return {today,stats,sync,track,daily,clearExam}
})()
