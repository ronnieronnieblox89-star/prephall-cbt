const app=document.getElementById('app'),ENG="Use of English",KEY='prephall-exam2',SECS=40,L="ABCD";
let S=null,tick=null;
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

function home(msg){
  clearInterval(tick);
  const hist=store.get('prephall-history')||[],saved=store.get(KEY);
  app.innerHTML=`<div class="top">PrepHall CBT · UTME Practice Examination</div><p class="mute">Original practice questions. Not affiliated with JAMB.</p>
  ${saved?`<div class="card"><p>You have an unfinished exam.</p><div class="row"><button class="primary" data-do="resume">Resume exam</button><button data-do="discard">Discard it</button></div></div>`:''}
  <div class="card"><label for="nm">Your name</label><input type="text" id="nm" maxlength="40" value="${esc(store.get('prephall-name')||'')}">
  <h2>Choose your subjects</h2><p class="mute">A full mock is Use of English plus three others: 180 questions in 2 hours. Pick fewer to practise.</p>
  ${Object.keys(BANK).map((s,i)=>`<label class="pick"><input type="checkbox" name="sub" value="${s}" ${i==0?'checked':''}><span>${s}<br><span class="mute">${size(s)} questions</span></span></label>`).join('')}
  <p id="info" class="mute" aria-live="polite">${msg||''}</p><button class="primary" data-do="start">Continue</button></div>
  <div class="card mute">Exam keys: A, B, C, D answer · N next · P previous · R reverse (clear) answer · S submit.</div>
  ${hist.length?`<div class="card"><h2>Your recent scores</h2>${hist.map(h=>`<p>${esc(h.d)}: <b>${h.score}/${h.max}</b> <span class="mute">${esc(h.subs)}</span></p>`).join('')}</div>`:''}`;
}
const size=s=>Math.min(BANK[s].length+HARD[s].length,s===ENG?60:40);
function draw(s){
  const all=[...BANK[s],...HARD[s]],plain=b=>shuffle(b.filter(q=>!q[6]));
  let top=[];
  if(s===ENG){const g={};all.filter(q=>q[6]).forEach(q=>(g[q[6]]=g[q[6]]||[]).push(q));
    const sets=Object.values(g);[5,10].forEach(n=>top.push(...shuffle(sets.filter(x=>x.length===n))[0]||[]));}
  const need=size(s)-top.length,h=plain(HARD[s]).slice(0,Math.round(need*.7)),e=plain(BANK[s]).slice(0,need-h.length);
  return [...top,...shuffle([...h,...e])];
}
function start(){
  const subs=[...app.querySelectorAll('[name=sub]:checked')].map(x=>x.value),info=document.getElementById('info');
  if(!subs.length){info.textContent='Pick at least one subject.';return}
  if(subs.length>4){info.textContent='Pick no more than four subjects.';return}
  const name=document.getElementById('nm').value.trim();store.set('prephall-name',name);
  const qs={};subs.forEach(s=>{qs[s]=draw(s).map(q=>{const o=shuffle(q.slice(1,5));return{q:q[0],o,c:o.indexOf(q[1]),e:q[5],p:q[6],a:null}})});
  const n=subs.reduce((t,s)=>t+qs[s].length,0);
  S={name,subs,qs,sub:0,i:0,num:'PH-'+Math.floor(100000+Math.random()*900000),mins:Math.ceil(n*SECS/60)};
  app.innerHTML=`<div class="top">Instructions</div><div class="card"><p><b>${esc(name||'Candidate')}</b> · Practice number ${S.num}</p><p>Subjects: ${subs.join(', ')}</p><p>${n} questions. Time allowed: ${S.mins} minutes.</p><ul><li>Use the mouse or the keys A, B, C, D, N, P, R and S.</li><li>Green boxes are answered. Red boxes are not.</li><li>You can move between subjects at any time.</li><li>The exam submits itself when time runs out.</li></ul><div class="row between"><button data-do="home">Back</button><button class="primary" data-do="begin">Start examination</button></div></div>`;scrollTo(0,0);
}
function run(){store.set(KEY,S);clearInterval(tick);exam();tick=setInterval(clock,500)}
const left=()=>Math.max(0,Math.round((S.end-Date.now())/1000));
const fmt=t=>[t/3600|0,(t/60|0)%60,t%60].map(x=>String(x).padStart(2,'0')).join(':');
function clock(){const el=document.getElementById('t');if(!el)return;const t=left();el.textContent=fmt(t);el.classList.toggle('low',t<300);if(!t)finish()}
const list=()=>S.qs[S.subs[S.sub]];
function exam(confirm){
  const l=list(),q=l[S.i],open=S.subs.reduce((t,s)=>t+S.qs[s].filter(x=>x.a===null).length,0);
  app.innerHTML=`<div class="top">PrepHall CBT · UTME Practice Examination</div><div class="card row between"><div class="row"><div class="photo" aria-hidden="true">${esc((S.name||'C')[0].toUpperCase())}</div><div><b>${esc(S.name||'Candidate')}</b><div class="mute">${S.num}</div></div></div><div><div class="mute">Time left</div><div class="time" id="t"></div></div><button class="primary" data-do="ask">Submit</button></div>
  ${confirm?`<div class="card"><p>Submit now? ${open?`<b class="wrong">${open} question(s) unanswered.</b>`:'All questions are answered.'}</p><div class="row"><button class="primary" data-do="finish">Yes, submit</button><button data-do="back">Continue exam</button></div></div>`:''}
  <div class="row card">${S.subs.map((s,k)=>`<button class="tab" aria-pressed="${k==S.sub}" data-sub="${k}">${s}</button>`).join('')}</div>
  <div class="card"><p class="mute">Question ${S.i+1} of ${l.length}</p>${q.p?`<div class="passage">${esc(q.p)}</div>`:''}<p><b>${esc(q.q)}</b></p>
  ${q.o.map((o,k)=>`<label class="pick"><input type="radio" name="o" value="${k}" ${q.a===k?'checked':''}><span><b>${L[k]}.</b> ${esc(o)}</span></label>`).join('')}
  <div class="row between" style="margin-top:14px"><button data-do="prev">Previous</button><button data-do="next">Next</button></div></div>
  <div class="card"><div class="grid">${l.map((x,k)=>`<button data-go="${k}" class="${x.a!==null?'ans':''} ${k==S.i?'cur':''}" aria-label="Question ${k+1}${x.a!==null?', answered':''}">${k+1}</button>`).join('')}</div></div>`;
  clock();
}
function move(d){const n=S.i+d;
  if(n>=0&&n<list().length)S.i=n;
  else if(S.subs[S.sub+d]){S.sub+=d;S.i=d>0?0:list().length-1}
  store.set(KEY,S);exam()}
function choose(k){list()[S.i].a=k;store.set(KEY,S);exam()}
function finish(){
  clearInterval(tick);
  const rows=S.subs.map(s=>{const c=S.qs[s].filter(x=>x.a===x.c).length,n=S.qs[s].length;return{s,c,n,m:Math.round(c/n*100)}});
  const score=rows.reduce((t,r)=>t+r.m,0),max=rows.length*100;
  const h=store.get('prephall-history')||[];h.unshift({d:new Date().toLocaleDateString('en-GB'),score,max,subs:S.subs.join(', ')});store.set('prephall-history',h.slice(0,8));
  try{localStorage.removeItem(KEY)}catch(e){}
  app.innerHTML=`<div class="top">Practice result (not an official result)</div><div class="card"><p>${esc(S.name||'Candidate')}</p><div class="score">${score}<span class="mute"> / ${max}</span></div>
  ${rows.map(r=>`<p class="row between"><span>${r.s}</span><span><b>${r.m}</b>/100 <span class="mute">(${r.c} of ${r.n})</span></span></p>`).join('')}<button class="primary" data-do="home">Take another exam</button></div>
  <h2>Corrections</h2>${S.subs.map(s=>`<details class="card"><summary><b>${s}</b></summary>${S.qs[s].map((q,i)=>`<hr style="border:0;border-top:1px solid var(--line)"><p><b>${i+1}. ${esc(q.q)}</b></p><p class="${q.a===q.c?'right':'wrong'}">Your answer: ${q.a===null?'none':esc(q.o[q.a])} (${q.a===q.c?'correct':'wrong'})</p>${q.a===q.c?'':`<p>Correct answer: <b>${esc(q.o[q.c])}</b></p>`}<p class="mute">${esc(q.e)}</p>`).join('')}</details>`).join('')}`;
  S=null;scrollTo(0,0);
}
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.go!==undefined){S.i=+d.go;exam()}
  else if(d.sub!==undefined){S.sub=+d.sub;S.i=0;exam()}
  else if(d.do==='start')start();
  else if(d.do==='begin'){S.end=Date.now()+S.mins*60000;run();scrollTo(0,0)}
  else if(d.do==='resume'){S=store.get(KEY);run()}
  else if(d.do==='discard'){try{localStorage.removeItem(KEY)}catch(x){}home()}
  else if(d.do==='prev')move(-1);else if(d.do==='next')move(1);
  else if(d.do==='ask'){exam(true);scrollTo(0,0)}
  else if(d.do==='back')exam();else if(d.do==='finish')finish();else if(d.do==='home'){S=null;home();scrollTo(0,0)}});
app.addEventListener('change',e=>{if(e.target.name==='o')choose(+e.target.value)});
addEventListener('keydown',e=>{if(!S||!document.getElementById('t')||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toUpperCase();
  if(L.includes(k)&&k.length===1)choose(L.indexOf(k));else if(k==='R')choose(null);else if(k==='N')move(1);else if(k==='P')move(-1);else if(k==='S'){exam(true);scrollTo(0,0)}});
home();
