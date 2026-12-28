{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const P={today:'M4 12l3-7 4 14 4-10 2 3h4',pr:'M7 4h10v5a5 5 0 01-10 0zM7 6H4c0 3 1 5 3.500 5M17 6h3c0 3-1 5-3.500 5M12 14v4M8 20h8',scale:'M5 4h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1zM8 9a5.500 5.500 0 018 0l-2 2h-4zM12 11l1-3',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',plus:'M12 5v14M5 12h14',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',x:'M6 6l12 12M18 6L6 18',help:'M9.2 9.2a2.900 2.900 0 115 2c-1 1-2.200 1.300-2.200 3M12 17.500v.01M12 21a9 9 0 100-18 9 9 0 000 18z',stats:'M5 20v-7M12 20V5M19 20v-10',play:'M8 5l11 7-11 7z',pause:'M9 5v14M15 5v14',clock:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2'};
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;

/* ---------- night sky, as in Sketch folders ---------- */
const sky=()=>{const c=$('stars'),w=innerWidth,h=innerHeight,k=Math.min(3,devicePixelRatio||1);if(sky.w===w&&h<=sky.h)return;sky.w=w;sky.h=h;c.width=w*k;c.height=h*k;const x=c.getContext('2d');x.scale(k,k);let n=7;const R=()=>(n=n*16807%2147483647)/2147483647;
 for(let i=Math.round(Math.min(700,w*h/1250));i--;){const z=R(),g=z>.965?1.7:z>.8?1.05:.6;x.globalAlpha=.25+R()*.7;x.fillStyle=R()>.92?'#9fdcff':'#fff';x.beginPath();x.arc(R()*w,R()*h,g,0,7);x.fill()}
 const a=w*.4,b=h*.043,u=Math.min(1.1,Math.max(.42,w/923));$('figs').setAttribute('viewBox',`0 0 ${w} ${h}`);
 $('figs').innerHTML=`<defs><linearGradient id="tr" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#fff"/><stop offset="1" stop-color="#c9b3ff" stop-opacity="0"/></linearGradient><radialGradient id="hl"><stop stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#c9b3ff" stop-opacity="0"/></radialGradient></defs><path d="M${a} ${b-1.2}L${a+w*.28} ${b-h*.036}L${a} ${b+1.2}z" fill="url(#tr)"/><circle cx="${a}" cy="${b}" r="${24*u}" fill="url(#hl)"/><circle cx="${a}" cy="${b}" r="${5.5*u}" fill="#fff"/>`};
sky();addEventListener('resize',sky);

/* ---------- dates: always the phone's own date ---------- */
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>iso(new Date()),dt=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d,12)};
const add=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return iso(d)};
const monday=s=>add(s,-((dt(s).getDay()+6)%7)),weekOf=s=>{const m=monday(s);return[0,1,2,3,4,5,6].map(i=>add(m,i))};
const say=(s,o={day:'numeric',month:'short'})=>dt(s).toLocaleDateString('en-GB',o);
const nice=s=>s===today()?'today':s===add(today(),-1)?'yesterday':say(s);
const num=v=>Math.round((Number(v)||0)*100)/100,hm=m=>{m=Math.round(m);return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};

/* ---------- saving: one record per day. Every change is kept on this phone first, then sent to the private online copy ---------- */
const ls={get(k,d){try{return JSON.parse(localStorage.getItem('mf-'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('mf-'+k,JSON.stringify(v));return true}catch{return false}}};
let base=new Map(),pend=ls.get('pend',{}),col=null,synced=false,ready=false,msg='',demo=null,flushing=false;
const J=o=>JSON.parse(JSON.stringify(o));
const doc=id=>demo?demo[id]:id in pend?pend[id]:base.get(id);
const dayOf=d=>({ex:[],vis:[],mins:0,start:0,kg:0,...(doc('d-'+d)||{}),d});
const goals=()=>({kg:90,days:3,mins:60,...(doc('goals')||{})});
const days=()=>{const ids=demo?Object.keys(demo):[...new Set([...base.keys(),...Object.keys(pend)])];return ids.filter(i=>i.startsWith('d-')&&doc(i)).sort().map(i=>dayOf(i.slice(2)))};
function put(id,v){if(demo){demo[id]=v;render();return}
 pend[id]=v&&!synced?{...v,blind:1}:v;kept();render();flush()}
const kept=()=>{if(!ls.set('pend',pend)&&!synced)msg='This phone would not save that. Free up some space, then try again.'};
const setDay=(d,ch)=>{const x={...dayOf(d),...ch};put('d-'+d,J(x))};
async function flush(){if(!col||!synced||flushing)return;flushing=true;
 try{for(const id of Object.keys(pend)){const v=pend[id];await(v?col.doc(id).set(v):col.doc(id).delete());if(pend[id]===v){v?base.set(id,v):base.delete(id);delete pend[id];ls.set('pend',pend)}}msg=''}
 catch{msg='Not backed up yet. Your log is safe on this phone and will be sent when the connection is back.';setTimeout(flush,15000)}
 flushing=false;if(!msg&&Object.keys(pend).length)flush();render()}
addEventListener('online',flush);
/* two copies of the same day become one: every exercise from both, and n wins where they differ */
const merge=(n,o)=>{const have=new Set(n.ex.map(e=>e.id));return{...n,ex:[...(o.ex||[]).filter(e=>!have.has(e.id)),...n.ex],...joinVis(n,o),start:n.start||o.start||0,kg:n.kg||o.kg||0}};
/* a visit is [arrived, left] in milliseconds. mins is the day's total, and may include minutes typed without times */
const dur=v=>Math.round((v[1]-v[0])/6e4),timed=x=>x.vis.reduce((a,v)=>a+dur(v),0),loose=x=>Math.max(0,x.mins-timed(x));
const joinVis=(n,o)=>{const vis=[...new Map([...(o.vis||[]),...(n.vis||[])].map(v=>[v[0],v])).values()].sort((a,b)=>a[0]-b[0]);return{vis,mins:Math.max(o.mins||0,n.mins||0,timed({vis}))}};
/* whoever clocks in late at night may leave after midnight, so look at yesterday too */
const running=()=>[today(),add(today(),-1)].map(dayOf).find(x=>x.start);
const tm=ms=>{const d=new Date(ms);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')},msOf=(d,t)=>{const[h,m]=t.split(':').map(Number),x=dt(d);x.setHours(h,m,0,0);return+x};
const ms=s=>Math.floor(s/60)+':'+String(Math.round(s)%60).padStart(2,'0');
function arrive(s){base=new Map(s.docs.map(d=>[d.id,d.data()]));if(s.metadata.fromCache){if(s.size)ready=true;return render()}
 if(!synced)for(const[id,v]of Object.entries(pend))if(v?.blind){const{blind,...n}=v,o=base.get(id);pend[id]=o&&n.ex?merge(n,o):n}
 synced=ready=true;msg='';flush();render()}

/* ---------- records ---------- */
const key=e=>(e.cat==='cardio'?'c:':'')+e.name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/([^s])s$/,'$1');
const cardio=e=>e.cat==='cardio';
const beats=(a,b)=>a[0]>b[0]||(a[0]===b[0]&&a[1]>b[1]);
/* a lifting set is [kg, reps, 1 if to failure, seconds rested before it]; a cardio entry is [km, minutes, kcal, steps, max heart rate]. Stair machines count steps, not distance; a big number in the
   km place of an older stair entry was the step count, typed before there was a box for it */
const stairs=e=>cardio(e)&&dist(e)==='steps',steps=s=>s[3]||(s[0]>=50?s[0]:0);
/* distance is kept in km. A big number for a rower was metres, typed before it had its own unit */
const metres=s=>s[0]>=50?s[0]:Math.round(s[0]*1000),far=e=>cardio(e)&&dist(e)==='m';
const secs=t=>t<60?t+' sec':Math.floor(t/60)+' min'+(t%60?' '+t%60+' sec':'');
const rank=(e,s)=>cardio(e)?[stairs(e)?steps(s):far(e)?metres(s):s[0],s[1]]:kind(e)==='hold'?[0,s[1]]:kind(e)==='assist'?[-s[0],s[1]]:s,big=n=>num(n).toLocaleString('en-GB');
const topSet=e=>e.sets.reduce((a,s)=>!a||beats(rank(e,s),rank(e,a))?s:a,null);
const kcal=x=>x.ex.filter(cardio).reduce((a,e)=>a+e.sets.reduce((b,s)=>b+(s[2]||0),0),0);
const setTxt=(e,s)=>cardio(e)?[s[1]&&hm(s[1]),stairs(e)&&steps(s)?big(steps(s))+' steps':s[0]&&(far(e)?big(metres(s))+' m':num(s[0])+' km'),s[2]&&big(s[2])+' kcal',s[4]&&s[4]+' bpm max'].filter(Boolean).join(', '):byTime(e)?(s[0]?num(s[0])+'\u00a0kg, ':'')+secs(s[1]):(s[0]?`${num(s[0])}\u00a0kg${kind(e)==='assist'?' help':''}\u00a0×\u00a0${s[1]}`:`${s[1]}\u00a0reps`)+(s[2]?' to failure':'');
const rests=ex=>ex.filter(e=>!cardio(e)).flatMap(e=>e.sets.map(s=>s[3]||0).filter(Boolean)),avg=a=>a.reduce((x,y)=>x+y,0)/a.length;
const pulse=e=>Math.max(0,...e.sets.map(s=>s[4]||0));
function better(e,n,b){const up=n[0]>b[0],a=n[0]-b[0],t=n[1]-b[1];
 if(cardio(e)){const u=dist(e);return up?!b[0]?`First time with ${u==='steps'?'steps':'distance'} recorded`:u==='steps'?big(a)+' more steps':u==='m'?big(a)+' m further':num(a)+' km further':hm(t)+' longer'}
 if(up)return kind(e)==='assist'?num(a)+' kg less help':b[0]?num(a)+' kg heavier':'First time with added weight';
 return byTime(e)?secs(t)+' longer':t+(t===1?' more rep':' more reps')}
function scan(){const rec=new Map(),prs=new Map();
 for(const D of days())for(const e of D.ex){const k=key(e),t=topSet(e);if(!t)continue;const r=rec.get(k)||{name:e.name,cat:e.cat,log:[],best:null};
  const n=rank(e,t);if(r.best&&beats(n,rank(e,r.best.s))){const b=rank(e,r.best.s),up=n[0]>b[0];prs.set(e.id,{e,d:D.d,s:t,was:r.best.s,by:better(e,n,b)})}
  if(!r.best||beats(n,rank(e,r.best.s)))r.best={s:t,d:D.d};r.log.push({d:D.d,s:t,e});r.name=e.name;r.cat=e.cat;rec.set(k,r)}
 return{rec,prs}}

/* ---------- muscle load: sets for each muscle, helping muscles count part. Ten minutes of cardio counts as one set ---------- */
function load(ex){const o={};for(const e of ex){const n=cardio(e)?e.sets.reduce((a,s)=>a+(s[1]||(stairs(e)?steps(s)/60:far(e)?metres(s)*.006:s[0]*6)||(s[2]||0)/10)/10,0):e.sets.length;for(const[m,f]of Object.entries(musclesFor(e.cat,e.name))){const x=o[m]||(o[m]={n:0,by:[]});x.n+=n*f;if(!x.by.includes(e.name))x.by.push(e.name)}}return o}
const svgs={};for(const s of['front','back'])svgs[s]=`<svg viewBox="${BODY[s].box}" role="img" aria-label="Body from the ${s}">`+BODY[s].parts.map(([n,ps])=>{const m=PART[s][n],G=(m,ps)=>`<g${m?` class="m" data-m="${m}"`:''}>${ps.map(p=>`<path d="${p}"/>`).join('')}</g>`;return Array.isArray(m)?ps.map((p,i)=>G(m[i],[p])).join(''):G(m,ps)}).join('')+`<path class="ln" d="${BODY[s].line}"/></svg>`;

/* ---------- views ---------- */
let tab='today',day=null,pick='',month=null,last='';
const D=()=>day||today();
const visit=x=>x.mins>=goals().mins?'full':x.mins||x.ex.length||x.start?'some':'';
const hits=s=>weekOf(s).filter(d=>visit(dayOf(d))==='full').length;
function streak(){let w=monday(today()),n=0;if(hits(w)>=goals().days)n++;for(let i=0;i<520;i++){w=add(w,-7);if(hits(w)>=goals().days)n++;else break}return n}
const Y=[40,20,44,24,46,18,36];
function weekPane(){const g=goals(),w=weekOf(D()),n=hits(D()),s=streak(),cur=w[0]===monday(today());
 return`<section class="pane"><div class="row"><h2 class="f">${n>=g.days?'Weekly goal done':`${n} of ${g.days} gym visits`}</h2><span class="dim sm">${cur?'This week':'Week of '+say(w[0])}</span></div>
 <div class="week"><svg viewBox="0 0 700 64" preserveAspectRatio="none" aria-hidden="true"><path d="M${Y.map((y,i)=>(i*100+50)+' '+y).join('L')}" fill="none" stroke="#a884dd" stroke-opacity=".6" vector-effect="non-scaling-stroke" stroke-width="1.2"/></svg>${w.map((d,i)=>{const v=visit(dayOf(d));return`<button data-day="${d}" class="${v} ${d===D()?'on':''}" ${d>today()?'disabled':''} aria-label="${say(d,{weekday:'long',day:'numeric',month:'long'})}${v==='full'?', visit counted':v?', short visit':''}"><i style="--y:${Y[i]}px"></i><b>${'MTWTFSS'[i]}</b></button>`}).join('')}</div>
 <p class="sm dim" style="margin-top:6px">A visit counts from ${hm(g.mins)}.${s>1?` ${s} weeks in a row so far.`:''}</p></section>`}
function timePane(x){const g=goals(),d=x.d,run=running(),lo=loose(x);
 const list=x.vis.map((v,i)=>`<button class="ex row" data-visit="${i}"><span class="f">${tm(v[0])} to ${tm(v[1])}</span><b>${hm(dur(v))}</b></button>`).join('')+(lo&&x.vis.length?`<button class="ex row" data-visit="loose"><span class="f">Without times</span><b>${hm(lo)}</b></button>`:'');
 if(run&&(d===today()||d===run.d))return`<section class="pane"><div class="row"><div class="f"><p class="dim sm">At the gym since ${tm(run.start)}</p><p class="big" id="clock" style="font-size:36px">${clock(run)}</p></div><button class="go" data-a="stop">Clock out</button></div>${list?`<div style="margin-top:8px">${list}</div>`:''}</section>`;
 return`<section class="pane"><div class="row"><div class="f"><h3>${x.mins?hm(x.mins)+' at the gym':'Gym time'}</h3><p class="dim sm">${x.mins?x.mins>=g.mins?'Counts towards your week':hm(g.mins-x.mins)+' short of a full visit':d===today()?'Clock in when you arrive':'None recorded'}</p></div>${x.mins&&!x.vis.length?'<button class="soft" data-visit="loose">Edit</button>':''}<button class="soft" data-a="addvisit">${x.mins?'Add':'Type it'}</button>${d===today()?`<button class="go" data-a="start">Clock in</button>`:''}</div>${list?`<div style="margin-top:8px">${list}</div>`:''}</section>`}
const clock=x=>{const s=Math.max(0,Math.floor((Date.now()-x.start)/1000)),p=n=>String(n).padStart(2,'0');return`${Math.floor(s/3600)}:${p(Math.floor(s/60)%60)}:${p(s%60)}`};
/* the rest timer runs across exercises, and survives closing the app. After half an hour it was forgotten, so it is dropped */
let R=ls.get('rest',0);const setRest=v=>{R=v;ls.set('rest',v)},resting=()=>{if(R&&Date.now()-R>18e5)setRest(0);return R?Math.max(.001,(Date.now()-R)/1000):0};
function bodyPane(x){const L=load(x.ex),l=Object.entries(L).sort((a,b)=>b[1].n-a[1].n),r=v=>{const n=Math.round(v*2)/2;return Math.max(.5,n)};
 const info=pick?(L[pick]?`<b>${MUSCLE[pick]}, ${r(L[pick].n)} sets</b><span class="dim sm">${esc(L[pick].by.join(', '))}</span>`:`<b>${MUSCLE[pick]}</b><span class="dim sm">Not trained this day</span>`):`<span class="dim">${l.length?'Tap a muscle to see what worked it':'Log an exercise and the muscles light up'}</span>`;
 return`<section><div class="bodies" id="bodies">${svgs.front}${svgs.back}</div><div class="scale"><span>1 set</span><i></i><span>10 or more</span></div><div class="said" role="status">${info}</div>${l.length?`<div class="chips" style="justify-content:center;margin-top:6px">${l.map(([m,v])=>`<button data-m="${m}" aria-pressed="${m===pick}" style="--c:${heat(v.n)}"><i></i>${MUSCLE[m]} ${r(v.n)}</button>`).join('')}</div>`:''}</section>`}
function todayView(){const d=D(),x=dayOf(d),{prs}=scan(),now=d===today(),W=lastKg(),g=goals();
 return`<div class="head"><div class="row"><p class="f dim">${now?'Today':day?'Looking back':''}</p>${now?'':'<button class="soft" data-a="now">Back to today</button>'}<button class="ib" data-a="prev" aria-label="Day before">${ic('back')}</button><button class="ib" data-a="next" aria-label="Day after" ${now?'disabled':''}>${ic('next')}</button></div><h1>${say(d,{weekday:'long'})}, ${say(d,{day:'numeric',month:'long'})}</h1></div>
 <div class="cols"><div>${weekPane()}${bodyPane(x)}</div><div>${timePane(x)}
 <section class="pane"><div class="row"><h2 class="f">Workout</h2>${kcal(x)?`<span class="dim">${big(kcal(x))} kcal</span>`:''}${x.ex.length?`<button class="soft" data-a="add">Add exercise</button>`:''}</div>${now&&resting()?`<div class="note" style="margin:10px 0 0"><span>Resting <b class="resting">${ms(Math.floor(resting()))}</b></span><button data-a="norest">Stop</button></div>`:''}${x.ex.length?`<div>${x.ex.map(e=>{const p=prs.get(e.id),t=topSet(e);return`<button class="ex" data-ex="${esc(e.id)}"><span class="row"><b class="f">${esc(e.name)}</b>${p?'<span class="pr">New PR</span>':''}<span class="dim sm">${CAT[e.cat]?.[0]||''}</span></span><span class="sets">${e.sets.map(s=>`<span class="${p&&s===t?'top':''}">${setTxt(e,s)}</span>`).join('')}</span>${rests([e]).length?`<span class="dim sm" style="display:block;margin-top:6px">Rested ${ms(avg(rests([e])))} on average</span>`:''}</button>`}).join('')}</div>`:`<div class="empty"><p class="dim">Nothing logged ${now?'yet today':'on this day'}.</p><button class="go" data-a="add">${ic('plus')}Add exercise</button>${!demo&&!days().length?'<button data-a="demo">See it with example data</button>':''}</div>`}</section>${recapPane()}
 <section class="pane row"><div class="f"><h3>${W?num(W.kg)+' kg':'Body weight'}</h3><p class="dim sm">${W?toGo(W.kg,g.kg)+', weighed '+nice(W.d):'Goal '+num(g.kg)+' kg'}</p></div><button class="soft" data-a="weigh">Weigh in</button></section></div></div>`}
/* ---------- end of week: areas with few or no sets. Lifting only, so a long run does not count as leg training ---------- */
const AREA={chest:['Chest','chest','Bench press'],mid:['Upper back','back','Seated cable row'],lats:['Lats','lats','Lat pulldown'],fdelt:['Front shoulders','shoulders','Shoulder press'],rdelt:['Rear shoulders','shoulders','Rear delt fly'],biceps:['Biceps','biceps','Dumbbell curl'],triceps:['Triceps','triceps','Tricep pushdown'],abs:['Abs','core','Cable crunch'],low:['Lower back','back','Back extension'],glutes:['Glutes','legs','Hip thrust'],quads:['Quads','legs','Leg press'],hams:['Hamstrings','legs','Leg curl'],calves:['Calves','legs','Calf raise']};
const LIGHT=4;
function gaps(w){const all=weekOf(w).flatMap(d=>dayOf(d).ex),L=load(all.filter(e=>!cardio(e))),mine=[...scan().rec.values()].filter(r=>r.cat!=='cardio').sort((a,b)=>a.log[a.log.length-1].d<b.log[b.log.length-1].d?1:-1);
 const o=Object.entries(AREA).map(([m,[n,cat,name]])=>{const v=L[m]?.n||0,own=mine.find(r=>(musclesFor(r.cat,r.name)[m]||0)>=.8);return{n,v,cat:own?own.cat:cat,name:own?own.name:name}}).filter(x=>x.v<LIGHT).sort((a,b)=>a.v-b.v);
 if(!all.some(cardio))o.push({n:'Cardio',v:0,cat:'cardio',name:mineCardio()});return{any:all.length>0,o}}
const mineCardio=()=>[...scan().rec.values()].filter(r=>r.cat==='cardio').pop()?.name||'Treadmill';
function recapPane(){const t=today(),d=D(),now=monday(d)===monday(t),i=(dt(d).getDay()+6)%7;let w=monday(d),title='What this week missed';
 if(now){if(i<3){w=add(w,-7);title='What last week missed'}else if(i<5)return''}
 const{any,o}=gaps(w);if(!any)return'';const live=now;
 return`<section class="pane" id="recap"><h2>${o.length?title:'Every area covered'}</h2><p class="dim sm" style="margin-top:4px">${o.length?`Areas with fewer than ${LIGHT} sets, week of ${say(w)}.${live?' Tap one to log it today, or the question mark to see how.':''}`:`Each main area had at least ${LIGHT} sets, week of ${say(w)}.`}</p>${o.slice(0,6).map(x=>{const n=Math.round(x.v*2)/2,b=`<span class="row"><b class="f">${x.n}</b><span class="${n?'dim sm':'miss'}">${n?`Light, ${n} set${n===1?'':'s'}`:'Missed'}</span></span><span class="dim sm">Try ${esc(x.name)}</span>`;return `<div class="ex row">${live?`<button class="try" data-try="${esc(x.name)}" data-trycat="${x.cat}">${b}</button>`:`<div class="f">${b}</div>`}${TUTOR.find(x.cat,x.name)?`<button class="ib" data-how="${esc(x.name)}" data-howcat="${x.cat}" aria-label="Show me how to do ${esc(x.name)}">${ic('help')}</button>`:''}</div>`}).join('')}${o.length>6?`<p class="ex dim sm">Also low: ${o.slice(6).map(x=>x.n.toLowerCase()).join(', ')}.</p>`:''}</section>`}
const kgs=()=>days().filter(x=>x.kg).map(x=>({d:x.d,kg:x.kg})),lastKg=()=>kgs().pop();
const toGo=(k,g)=>Math.abs(k-g)<.05?'You are at your goal':`${num(Math.abs(k-g))} kg to ${k>g?'lose':'gain'} to reach ${num(g)} kg`;
/* how far back the weight graph looks, in days. 0 is everything. Only offers spans shorter than the log */
let ago=0;const spansFor=W=>{const n=W.length?(dt(W[W.length-1].d)-dt(W[0].d))/864e5:0,o=[['1M',30,'1 month'],['3M',91,'3 months'],['6M',182,'6 months'],['1Y',365,'1 year']].filter(x=>x[1]<n);return[...o,['All',0,'All']]};
const inSpan=W=>{if(!ago||!W.length)return W;const from=add(W[W.length-1].d,-ago),o=W.filter(x=>x.d>=from);return o.length>1?o:W.slice(-2)};
function weightView(){const W=kgs(),spans=spansFor(W),g=goals(),l=W[W.length-1],f=W[0];if(!l)return`<div class="head"><h1>Weight</h1></div><section class="pane empty"><h2>Aiming for ${num(g.kg)} kg</h2><p class="dim">Add your first weigh-in and this page will track the way there.</p><button class="go" data-a="weigh">Weigh in</button><button data-a="goals">Change goals</button></section>`;
 const tot=f.kg-g.kg,done=Math.abs(tot)<.05?100:Math.max(0,Math.min(100,(f.kg-l.kg)/tot*100)),from=W.find(x=>x.d>=add(l.d,-28)),span=(dt(l.d)-dt(from.d))/864e5,rate=span>=7?(l.kg-from.kg)/span*7:null;
 return`<div class="head row"><h1 class="f">Weight</h1><button class="soft" data-a="goals">Goals</button></div><div class="cols"><div><section class="pane"><p class="big">${num(l.kg)} kg</p><p>${toGo(l.kg,g.kg)}</p><div class="bar"><i style="width:${done}%"></i></div><p class="dim sm">${W.length<2?`Started ${nice(f.d)}.`:`${num(Math.abs(l.kg-f.kg))} kg ${l.kg<=f.kg?'down':'up'} since ${say(f.d)}.`}${rate===null?'':Math.abs(rate)<.05?' Steady over the last month.':` ${rate<0?'Losing':'Gaining'} about ${num(Math.abs(rate).toFixed(1))} kg a week lately.`}</p></section><button class="go" data-a="weigh">Weigh in</button></div>
 <div><section class="pane"><h2>Weight over time</h2>${spans.length>1?`<div class="chips" style="margin-top:10px" role="group" aria-label="How far back">${spans.map(([n,d,full])=>`<button data-span="${d}" aria-label="${full}" aria-pressed="${d===ago}">${n}</button>`).join('')}</div>`:''}<div class="chart" id="wc" style="margin-top:12px"></div><p class="dim sm" style="margin-top:6px">${W.length>1?'Touch the graph to see any weigh-in.':'This is your first weigh-in. The line starts from your next one.'}</p></section><section class="pane"><h2>Weigh-ins</h2>${W.slice(-60).reverse().map(x=>`<button class="ex row" data-kg="${x.d}"><span class="f">${say(x.d,{weekday:'short',day:'numeric',month:'short',year:'numeric'})}</span><b>${num(x.kg)} kg</b></button>`).join('')}</section></div></div>`}
function prView(){const{rec,prs}=scan(),R=[...prs.values()].reverse().slice(0,5),G=Object.keys(CAT).map(c=>[c,[...rec].filter(([,r])=>r.cat===c)]).filter(g=>g[1].length);
 return`<div class="head"><h1>Records</h1></div>${G.length?`<div class="cols"><div>${R.length?`<section class="pane"><h2>Latest PRs</h2>${R.map(p=>`<button class="ex" data-rec="${esc(key(p.e))}"><span class="row"><b class="f">${esc(p.e.name)}</b><span class="pr">${setTxt(p.e,p.s)}</span></span><span class="dim sm">${p.by}, ${nice(p.d)}</span></button>`).join('')}</section>`:`<section class="pane"><h2>No PRs yet</h2><p class="dim" style="margin-top:6px">The first time you log an exercise sets the mark. Beat it and it shows here.</p></section>`}</div><div>${G.map(([c,l])=>`<section class="pane"><h2>${CAT[c][0]}</h2>${l.map(([k,r])=>`<button class="ex" data-rec="${esc(k)}"><span class="row"><b class="f">${esc(r.name)}</b><span>${setTxt(r,r.best.s)}</span></span><span class="dim sm">Best set ${nice(r.best.d)}, logged ${r.log.length} time${r.log.length===1?'':'s'}</span></button>`).join('')}</section>`).join('')}</div></div>`:`<section class="pane empty"><h2>Your best lifts go here</h2><p class="dim">Log an exercise to set the first mark. When you lift heavier, or do more reps at your top weight, it becomes a PR.</p><button class="go" data-a="add">${ic('plus')}Add exercise</button></section>`}`}
function gymPane(){const t=today(),all=days(),run=running(),live=run?Math.floor((Date.now()-run.start)/6e4):0,count=x=>x.vis.length+(loose(x)?1:0);
 const per=[['Today',t],['This week',monday(t)],['This month',t.slice(0,8)+'01'],['This year',t.slice(0,5)+'01-01']].map(([n,from])=>{const D=all.filter(x=>x.d>=from&&x.d<=t),l=run&&run.d>=from?live:0;return{n,m:D.reduce((a,x)=>a+x.mins,0)+l,v:D.reduce((a,x)=>a+count(x),0)+(run&&run.d>=from?1:0),D}}),mo=per[2],rs=rests(mo.D.flatMap(x=>x.ex)),tot=rs.reduce((a,b)=>a+b,0)/60;
 return`<section class="pane"><h2>Time at the gym</h2><div class="tiles">${per.map(p=>`<div><span class="dim sm">${p.n}</span><b>${p.m>=6000?Math.round(p.m/60)+' h':hm(p.m)}</b><span class="dim sm">${p.v} visit${p.v===1?'':'s'}</span></div>`).join('')}</div>${mo.v?`<p class="sm dim" style="margin-top:12px">Average visit this month: ${hm(mo.m/mo.v)}.${rs.length?` You rested ${ms(avg(rs))} between sets on average, ${hm(Math.max(1,tot))} in all${mo.m?`, ${Math.min(100,Math.round(tot/mo.m*100))}% of your gym time`:''}.`:''}</p>`:''}</section>`}
const beat=(a,b)=>a===b?'No change':`${a<b?'Down':'Up'} ${Math.abs(a-b)} bpm`;
function pulsePane(){const L=[...scan().rec].map(([k,r])=>[k,r,r.log.filter(l=>pulse(l.e)).map(l=>({d:l.d,v:pulse(l.e)}))]).filter(x=>x[2].length);return L.length?`<section class="pane"><h2>Max heart rate</h2><div style="margin-top:6px">${L.map(([k,r,p])=>{const f=p[0],z=p[p.length-1];return`<button class="ex row" data-rec="${esc(k)}"><span class="f"><b>${esc(r.name)}</b><span class="dim sm" style="display:block">${p.length>1?`${beat(z.v,f.v)} since ${say(f.d)}`:'First reading, '+nice(f.d)}</span></span><b>${z.v} bpm</b></button>`}).join('')}</div></section>`:''}
function calView(){const m=month||today().slice(0,7),f=m+'-01',n=new Date(+m.slice(0,4),+m.slice(5),0).getDate(),pad=(dt(f).getDay()+6)%7,all=days().filter(x=>x.d.startsWith(m)),v=all.filter(x=>visit(x)==='full').length,t=all.reduce((a,x)=>a+x.mins,0),kc=all.reduce((a,x)=>a+kcal(x),0),W=[];
 for(let w=monday(f);w<=add(f,n-1);w=add(w,7))W.push(w);
 return`<div class="head"><h1>Stats</h1></div><div class="cols"><div>${gymPane()}${pulsePane()}<section class="pane"><div class="row"><h2 class="f">${say(f,{month:'long',year:'numeric'})}</h2><button class="ib" data-a="mprev" aria-label="Month before">${ic('back')}</button><button class="ib" data-a="mnext" aria-label="Month after" ${m>=today().slice(0,7)?'disabled':''}>${ic('next')}</button></div><div class="cal">${[...'MTWTFSS'].map(c=>`<span>${c}</span>`).join('')}${'<span></span>'.repeat(pad)}${Array.from({length:n},(_,i)=>{const d=add(f,i),s=visit(dayOf(d));return`<button data-day="${d}" class="${s} ${d===today()?'now':''}" ${d>today()?'disabled':''} aria-label="${say(d,{day:'numeric',month:'long'})}${s==='full'?', full visit':s?', short visit':''}">${i+1}</button>`}).join('')}</div><p class="dim sm" style="margin-top:12px">Yellow is a visit of ${hm(goals().mins)} or more. Lilac is a shorter one, or a day with no time recorded.</p></section></div>
 <div><section class="pane"><h2>${v} full visit${v===1?'':'s'}, ${hm(t)} in all</h2>${kc?`<p class="dim" style="margin-top:4px">${big(kc)} kcal burned on cardio</p>`:''}<div style="margin-top:6px">${W.filter(w=>w<=today()).reverse().map(w=>{const h=hits(w),g=goals().days;return`<div class="ex row"><span class="f">Week of ${say(w)}<span class="dim sm" style="display:block">${hm(weekOf(w).reduce((a,d)=>a+dayOf(d).mins,0))}</span></span>${h>=g?'<span class="pr">Goal met</span>':''}<b>${h} of ${g}</b></div>`}).join('')}</div></section>${demo?'':`<section class="pane"><h2>Backup</h2><p class="dim sm" style="margin:6px 0 12px">${hosted?`Your log lives only on this phone. ${ls.get('saved','')?'Last backed up '+nice(ls.get('saved',''))+'.':'Save a copy now and then so a lost phone does not lose it.'}`:'Copy your log to move it into the offline app.'}</p><div class="acts">${hosted?'<button class="go" data-a="bfile">Save backup</button>':'<button class="go" data-a="bcopy">Copy my log</button>'}<button class="soft" data-a="bin">Bring in a log</button></div></section>`}</div></div>`}

/* ---------- backup ---------- */
const hosted=!window.claude?.use;
const dump=()=>{const o={};for(const id of new Set([...base.keys(),...Object.keys(pend)])){const v=doc(id);if(v){const{blind,...n}=v;o[id]=n}}return JSON.stringify({app:'my-fitness',docs:o})};
async function saveFile(){const name=`my-fitness-${today()}.json`,f=new File([dump()],name,{type:'application/json'}),done=()=>{ls.set('saved',today());render();toast('Backup saved')};
 if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({files:[f]});done()}catch(e){if(e.name!=='AbortError')toast('That did not work. Try again.')}return}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);done()}
/* takes only what it recognises, so a damaged or foreign file cannot break the log */
function bringIn(text){let j;try{j=JSON.parse(text)}catch{}if(j?.app!=='my-fitness'||typeof j.docs!=='object'||!j.docs)return'That is not a My fitness log. Copy or choose the whole backup.';
 const n0=(v,max)=>{v=Number(v);return Number.isFinite(v)&&v>=0&&v<=max?v:0};let n=0;
 for(const[id,v]of Object.entries(j.docs)){if(!v||typeof v!=='object')continue;
  if(id==='goals'){if(!doc('goals')&&n0(v.kg,400)>=25)pend.goals={kg:n0(v.kg,400),days:Math.min(7,Math.round(n0(v.days,7))||3),mins:Math.round(n0(v.mins,600))||60};continue}
  const d=/^d-(\d{4}-\d\d-\d\d)$/.exec(id)?.[1];if(!d||iso(dt(d))!==d)continue;
  const ex=(Array.isArray(v.ex)?v.ex:[]).filter(e=>e&&CAT[e.cat]&&e.name&&Array.isArray(e.sets)).map(e=>({id:String(e.id),cat:e.cat,name:String(e.name).slice(0,60),sets:e.sets.filter(Array.isArray).map(s=>e.cat==='cardio'?[n0(s[0],2e5),n0(s[1],2000),n0(s[2],2e4),n0(s[3],2e5),n0(s[4],250)]:[n0(s[0],2000),n0(s[1],7200),s[2]?1:0,n0(s[3],1800)]).filter(s=>e.cat==='cardio'?s.some(v=>v):s[1])})).filter(e=>e.sets.length);
  const vis=(Array.isArray(v.vis)?v.vis:[]).filter(a=>Array.isArray(a)&&a[0]>0&&a[1]>a[0]&&a[1]-a[0]<=432e5).map(a=>[+a[0],+a[1]]),x={d,ex,vis,mins:n0(v.mins,1440),start:0,kg:n0(v.kg,400)},m=merge(dayOf(d),x);pend['d-'+d]=synced?m:{...m,blind:1};n++}
 if(!n)return'There were no days in that log.';kept();render();flush();toast(`${n} day${n===1?'':'s'} brought in`)}
function bringBox(){ask(`<h2>Bring in a log</h2><p class="dim">Days are added to what is already here. Nothing is removed.</p><label>Choose a backup file<input type="file" id="bf" accept=".json,application/json"></label><label>Or paste a copied log<input id="bt" autocomplete="off"></label>${acts(false,'Bring in')}`,()=>bringIn($('bt').value));
 $('bf').onchange=async e=>{const f=e.target.files[0];if(f)$('bt').value=await f.text()}}

function render(){if(!ready)return;
 const banner=demo?'<div class="note"><span>Example data. Nothing here is saved.</span><button class="go" data-a="undemo">Start my own</button></div>':msg?`<div class="note"><span>${esc(msg)}</span></div>`:'';
 const h=banner+{today:todayView,records:prView,weight:weightView,history:calView}[tab]();
 if(h!==last){const f=document.activeElement,sel=f?.closest?.('#app')&&['a','day','m','ex','rec'].map(k=>f.dataset?.[k]&&`[data-${k}="${CSS.escape(f.dataset[k])}"]`).find(Boolean);$('app').innerHTML=last=h;if(sel)$('app').querySelector(sel)?.focus({preventScroll:true})}
 const L=tab==='today'?load(dayOf(D()).ex):{};$('app').querySelectorAll('.bodies .m').forEach(g=>{const m=g.dataset.m,on=L[m];g.classList.toggle('hot',!!on);g.classList.toggle('pick',m===pick);if(on)g.style.setProperty('--c',heat(on.n))});
 if($('wc'))chart($('wc'),inSpan(kgs()).map(x=>({d:x.d,v:x.kg})),goals().kg,'kg',true);
 $('dock').hidden=false;const nav=(t,i,n)=>`<button data-tab="${t}" ${tab===t?'aria-current="page"':''}>${ic(i)}${n}</button>`,dh=nav('today','today','Day')+nav('records','pr','Records')+`<button class="go" data-a="add" aria-label="Add exercise">${ic('plus')}</button>`+nav('weight','scale','Weight')+nav('history','stats','Stats');
 if($('dock').dataset.h!==dh){$('dock').innerHTML=dh;$('dock').dataset.h=dh}}
let tick=0;setInterval(()=>{if(S?.run&&byTime(S)){const n=$(`s${S.run.i}-1`);if(n)n.value=ms(ran())}const x=ready&&running();if(x&&$('clock'))$('clock').textContent=clock(x);if(R){const s=resting(),t=ms(Math.floor(s));document.querySelectorAll('.resting').forEach(n=>n.textContent=t);if(!s){render();if(S)sheet()}}if(x&&tab==='history'&&++tick%30===0)render()},1000);
let seen=today();const roll=()=>{if(today()!==seen){seen=today();render()}};setInterval(roll,30000);document.addEventListener('visibilitychange',()=>{roll();if(!document.hidden)flush()});

/* ---------- line chart with a readout under the finger ---------- */
const ro=new ResizeObserver(l=>l.forEach(e=>e.target.draw?.()));
/* grid: also draws level lines with their value, and a dot for each reading */
function chart(el,pts,goal,unit,grid){el.draw=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w)return;const vs=pts.map(p=>p.v).concat(goal??[]),lo=Math.min(...vs),hi=Math.max(...vs),pad=(hi-lo||2)*.14,a=lo-pad,b=hi+pad,t0=+dt(pts[0].d),t1=+dt(pts[pts.length-1].d)||1;
  const X=p=>8+(w-62)*(t1===t0?.5:(dt(p.d)-t0)/(t1-t0)),YY=v=>8+(h-36)*(1-(v-a)/(b-a)),z=pts[pts.length-1],gy=goal!=null&&YY(goal),zy=YY(z.v),one=pts.length<2;let G='';if(grid){const raw=(b-a)/4,st=[.5,1,2,5,10,20,50].find(s=>s>=raw)||100;for(let v=Math.ceil(a/st)*st;v<=b;v+=st)if(v!==goal)G+=`<path d="M8 ${YY(v)}H${w-40}" stroke="#ffffff1f"/><text x="${w-2}" y="${YY(v)+4}" text-anchor="end" ${Math.abs(YY(v)-zy)<16&&X(z)>w-90?'visibility="hidden"':''}>${num(v)}</text>`;if(pts.length<41)G+=pts.map(p=>`<circle cx="${X(p)}" cy="${YY(p.v)}" r="3" fill="#b79cff"/>`).join('')}
  el.innerHTML=`<svg role="img" aria-label="From ${num(pts[0].v)} to ${num(z.v)} ${unit}${goal!=null?', goal '+num(goal):''}">${G}${goal!=null?`<path d="M8 ${gy}H${w-8}" stroke="#ffd24a" stroke-width="1.5" stroke-dasharray="5 5"/><text x="8" y="${gy+(goal<=z.v?17:-8)}">Goal ${num(goal)} ${unit}</text>`:''}<path d="M${pts.map(p=>X(p).toFixed(1)+' '+YY(p.v).toFixed(1)).join('L')}" fill="none" stroke="#b79cff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(z)}" cy="${zy}" r="5" fill="#b79cff"/><text x="${X(z)+10}" y="${zy+4}" style="fill:var(--ink);font-weight:600">${num(z.v)}</text>${one?`<text x="${X(z)}" y="${h-4}" text-anchor="middle">${say(z.d)}</text>`:`<text x="8" y="${h-4}">${say(pts[0].d)}</text><text x="${w-54}" y="${h-4}" text-anchor="end">${say(z.d)}</text>`}<g class="h" visibility="hidden"><path stroke="#fff6"/><circle r="5" fill="#fff"/></g></svg><div class="tip" hidden></div>`;
  const g=el.querySelector('.h'),tip=el.querySelector('.tip');
  el.onpointermove=el.onpointerdown=e=>{const x=e.clientX-el.getBoundingClientRect().left,p=pts.reduce((m,q)=>Math.abs(X(q)-x)<Math.abs(X(m)-x)?q:m);g.setAttribute('visibility','visible');g.firstChild.setAttribute('d',`M${X(p)} 8V${h-26}`);g.lastChild.setAttribute('cx',X(p));g.lastChild.setAttribute('cy',YY(p.v));tip.hidden=false;tip.textContent=`${say(p.d)}: ${num(p.v)} ${unit}`;tip.style.left=Math.max(0,Math.min(w-tip.offsetWidth,X(p)-tip.offsetWidth/2))+'px'};
  el.onpointerleave=()=>{g.setAttribute('visibility','hidden');tip.hidden=true}};ro.observe(el);el.draw()}

/* ---------- small dialogs ---------- */
let tt;function toast(s,undo){const t=$('toast');t.firstChild.textContent=s;t.lastChild.hidden=!undo;t.lastChild.onclick=()=>{t.hidden=true;undo()};t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,5000)}
const val=i=>{const v=$(i).value.trim().replace(',','.');return v===''?0:Number(v)};
function ask(html,save){const d=$('dlg');d.innerHTML=`<form novalidate>${html}<p id="err" role="alert" hidden></p></form>`;d.onclick=e=>{if(e.target===d||e.target.closest('[data-x]'))d.close()};
 d.firstChild.onsubmit=e=>{e.preventDefault();const bad=save?.(e.submitter?.value);if(bad){d.querySelector('#err').textContent=bad;d.querySelector('#err').hidden=false}else d.close()};d.showModal();d.scrollTop=0}
const acts=(del,ok='Save')=>`<div class="acts">${del?`<button class="soft" value="del" style="order:1">Delete</button>`:'<button type="button" class="soft" data-x style="order:1">Cancel</button>'}<button class="go" style="order:2">${ok}</button></div>`;
/* the save button comes last in reading order but must answer the Enter key */
const enter=()=>{$('dlg').querySelectorAll('input').forEach(i=>i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();i.form.requestSubmit(i.form.querySelector('.go'))}})};
function weigh(d){const fixed=d,x=dayOf(d||D()),had=x.kg,l=lastKg(),back=day;
 ask(`<h2>Weigh in</h2><p class="dim">${say(x.d,{weekday:'long',day:'numeric',month:'long'})}</p><label>Weight, kg<input id="kg" inputmode="decimal" autocomplete="off" value="${had?num(had):''}" placeholder="${l?num(l.kg):''}"></label>${acts(had)}`,act=>{const at=fixed||back||today();
  if(act==='del'){setDay(at,{kg:0});toast('Weigh-in deleted',()=>setDay(at,{kg:had}));return}
  const v=val('kg');if(!(v>=25&&v<=400))return'Enter your weight in kilograms, such as 94.5.';setDay(at,{kg:num(v)});const g=goals().kg;toast(Math.abs(v-g)<.05?`${num(v)} kg. You hit your goal!`:`Saved. ${toGo(v,g)}.`)});enter()}
function counted(d,n,saved){const a=hits(d),g=goals().days;toast(a>n?a>=g?`That is ${a} visits. Weekly goal done!`:`Visit counted. ${g-a} to go this week.`:saved)}
/* i: which visit to change, -1 for a new one. fin: clocking out of the one that is running */
function visitBox(d,i,fin){const x=dayOf(d),old=fin?[x.start,Date.now()]:x.vis[i],now=d===today();
 ask(`<h2>${fin?'Clock out':old?'Edit visit':'Add a visit'}</h2><p class="dim">${say(d,{weekday:'long',day:'numeric',month:'long'})}</p><div class="two"><label>Arrived<input type="time" id="vi" value="${old?tm(old[0]):''}"></label><label>Left<input type="time" id="vo" value="${old?tm(old[1]):''}"></label></div>${old?'':`${now&&!running()?'<p class="sm dim">Still there? Leave the second time empty.</p>':''}<label>Or just the minutes<input id="mi" inputmode="numeric" autocomplete="off" placeholder="60"></label>`}${acts(old)}`,act=>{const y=dayOf(d),vis=[...y.vis],spare=loose(y),n=hits(d),save=(v,extra=0,msg)=>{const c={vis:v.sort((a,b)=>a[0]-b[0])};c.mins=spare+extra+timed(c);if(fin){c.start=0;setRest(0)}setDay(d,c);counted(d,n,msg)};
  if(act==='del'){if(!fin)vis.splice(i,1);save(vis,0,fin?'Visit discarded':'Visit deleted');return}
  const a=$('vi').value,b=$('vo').value,m=old?0:Math.round(val('mi'));
  if(!a&&!b&&!old){if(!(m>=1&&m<=720))return'Fill in the times, or the minutes up to 720.';save(vis,m,hm(m)+' saved');return}
  if(!a)return'Add the time you arrived.';const from=msOf(d,a);if(from>Date.now())return'That arrival time hasn’t happened yet.';
  if(!b){if(old||!now||running())return'Add the time you left.';setDay(d,{start:from});toast('Clocked in at '+a);return}
  if(a===b)return'Those two times are the same.';const next=add(d,b<a?1:0),to=msOf(next,b);if(to-from>432e5)return'That is over 12 hours. Check the two times.';if(to>Date.now()+6e4)return'That leaving time hasn’t happened yet.';
  if(old&&!fin)vis[i]=[from,to];else vis.push([from,to]);save(vis,0,`${a} to ${b} saved`)});enter()}
function looseBox(d){const x=dayOf(d);ask(`<h2>Minutes without times</h2><p class="dim">${say(d,{weekday:'long',day:'numeric',month:'long'})}</p><label>Minutes<input id="mi" inputmode="numeric" autocomplete="off" value="${loose(x)}"></label>${acts(true)}`,act=>{const v=act==='del'?0:Math.round(val('mi'));if(!(v>=0&&v<=720))return'Enter the minutes as a number up to 720.';const n=hits(d);setDay(d,{mins:timed(dayOf(d))+v});counted(d,n,v?hm(v)+' saved':'Minutes removed')});enter()}
function goalBox(){const g=goals();ask(`<h2>Goals</h2><label>Target weight, kg<input id="gk" inputmode="decimal" autocomplete="off" value="${num(g.kg)}"></label><label>Gym visits a week<input id="gd" inputmode="numeric" autocomplete="off" value="${g.days}"></label><label>Minutes for a visit to count<input id="gm" inputmode="numeric" autocomplete="off" value="${g.mins}"></label>${acts(false)}`,()=>{const k=val('gk'),d=val('gd'),m=val('gm');if(!(k>=25&&k<=400))return'Enter a target weight in kilograms.';if(!(Number.isInteger(d)&&d>=1&&d<=7))return'Visits a week should be 1 to 7.';if(!(m>=1&&m<=600))return'Minutes should be 1 to 600.';put('goals',{kg:num(k),days:d,mins:Math.round(m)})});enter()}
function recBox(k){const r=scan().rec.get(k);if(!r)return;const byW=r.log.some(l=>rank(r,l.s)[0]),pts=r.log.map(l=>({d:l.d,v:Math.abs(rank(r,l.s)[byW?0:1])})).filter(p=>p.v),hr=r.log.filter(l=>pulse(l.e)).map(l=>({d:l.d,v:pulse(l.e)})),unit=cardio(r)?(byW?far(r)?'m':dist(r)||'km':'min'):byW?kind(r)==='assist'?'kg help':'kg':byTime(r)?'sec':'reps';
 ask(`<h2>${esc(r.name)}</h2><p><span class="pr">Best ${setTxt(r,r.best.s)}</span> <span class="dim sm">${nice(r.best.d)}</span></p>${pts.length>1?`<p class="dim sm">Top set each time, ${unit}</p><div class="chart" id="rc" style="height:170px"></div>`:''}${hr.length>1?`<p class="dim sm">Max heart rate, bpm. ${beat(hr[hr.length-1].v,hr[0].v)} since ${say(hr[0].d)}. Lower for the same effort usually means you’re getting fitter.</p><div class="chart" id="hc" style="height:150px"></div>`:''}<div>${r.log.slice(-12).reverse().map(l=>`<div class="ex row"><span class="f" style="white-space:nowrap">${say(l.d,{day:'numeric',month:'short',year:'numeric'})}</span><span style="text-align:right">${setTxt(r,l.s)}</span></div>`).join('')}</div><button type="button" class="soft" data-x>Close</button>`);if($('rc'))chart($('rc'),pts,null,unit);if($('hc'))chart($('hc'),hr,null,'bpm')}

/* ---------- log an exercise ---------- */
const blank=c=>Array(c?5:4).fill('');
const typed=e=>e.sets.map(s=>{const m=cardio(e)&&stairs(e)&&steps(s)&&!s[3]?[0,s[1],s[2],s[0],s[4]]:far(e)?[metres(s),...s.slice(1)]:s;return blank(cardio(e)).map((_,i)=>String(m[i]||''))});
let S=null;const keep=()=>ls.set('draft',S&&!demo?{...S,at:Date.now()}:null);
function openSheet(e){S=e?{id:e.id,d:D(),cat:e.cat,name:e.name,sets:typed(e)}:{id:'',d:day,cat:'',name:'',sets:[blank()]};sheet();$('sheet').showModal();$('sheet').scrollTop=0}
const lastTime=()=>{const r=S.name.trim()&&S.cat&&scan().rec.get(key(S)),d=S.d||today();return r&&r.log.filter(l=>l.e.id!==S.id&&l.d<=d).pop()};
/* times are typed as seconds or m:ss, and shown as m:ss */
const sec=v=>{v=String(v).trim();const m=/^(\d+):([0-5]?\d)$/.exec(v);return m?m[1]*60+ +m[2]:/^\d+([.,]\d+)?$/.test(v)?Math.round(+v.replace(',','.')):NaN},shown=v=>sec(v)>0?ms(sec(v)):v;
/* the set timer lives in the draft, so it carries on if the app is closed */
const ran=()=>Math.max(1,Math.min(7200,Math.round((Date.now()-S.run.at)/1000)));let lock=null;
function halt(){lock?.release?.().catch(()=>{});lock=null;if(!S?.run)return;if(byTime(S)&&S.sets[S.run.i])S.sets[S.run.i][1]=String(ran());delete S.run}
function time(i){halt();const x=S.sets[i],t=resting();if(t){x[3]=String(Math.max(1,Math.round(t)));setRest(0)}S.run={i,at:Date.now()};navigator.wakeLock?.request('screen').then(l=>{if(S?.run)lock=l;else l.release()}).catch(()=>{});rows();keep()}
function sheet(){const d=S.d||today();
 $('sheet').innerHTML=`<form novalidate style="display:grid;gap:18px;grid-template-columns:minmax(0,1fr)"><div class="row"><div class="f"><h2>${S.id?'Edit exercise':'Add exercise'}</h2><p class="dim">${say(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div><button type="button" class="ib" data-s="close" aria-label="Close">${ic('x')}</button></div>
 <div class="chips" role="group" aria-label="Category">${Object.entries(CAT).map(([k,v])=>`<button type="button" data-cat="${k}" aria-pressed="${k===S.cat}">${v[0]}</button>`).join('')}</div>
 <div ${S.cat?'':'hidden'} style="display:grid;gap:18px"><div style="display:grid;gap:10px"><label>Exercise<input id="xn" maxlength="60" autocomplete="off" autocapitalize="sentences" enterkeyhint="done" placeholder="Type what you did" value="${esc(S.name)}"></label><div class="chips" id="sug"></div><p class="sm dim" id="hint"></p><button type="button" class="soft" id="how" data-s="how" hidden>${ic('play')}Show me how</button></div>
 <div id="rows"></div>
 <p id="serr" role="alert" hidden style="color:#ffb3a8;font-weight:600"></p><div class="acts">${S.id?'<button type="button" class="soft" data-s="del">Delete</button>':''}<button class="go">Save exercise</button></div></div></form>`;
 $('sheet').firstChild.onsubmit=saveEx;rows();hints();keep()}
/* the boxes follow the exercise: they are redrawn when the name changes how it is measured */
let shape='';const shapeOf=()=>kind(S)+(S.cat==='cardio'?dist(S):''),kgBox=()=>kind(S)!=='hold';
function rows(){shape=shapeOf();const k=kind(S),c=k==='cardio',t=byTime(S),u=dist(S),run=S.run?.i;S.sets=S.sets.map(s=>blank(c).map((_,i)=>s[i]??''));const rest=!c&&resting();
 const box=(i,j,id,v,more)=>`<input data-i="${i}" data-j="${j}" id="s${i}-${id}" autocomplete="off" value="${esc(v)}" ${more}>`,lab=(n,x)=>`<label>${n}${x}</label>`,nm='inputmode="numeric"',dc='inputmode="decimal"';
 $('rows').innerHTML=`<div class="row" style="margin-bottom:8px"><h3 class="f">${c?'Your session':'Sets'}</h3><button type="button" class="soft" data-s="same" id="same" hidden></button></div>
 ${S.sets.map((s,i)=>`${!c&&+s[3]?`<p class="rested">Rested ${ms(+s[3])}<button type="button" data-s="unrest" data-i="${i}" aria-label="Remove this rest">${ic('x')}</button></p>`:''}<div class="set ${c?u?'car':'car nod':t?k:''}">${c?lab('Minutes',box(i,1,1,s[1],dc))+(u?lab({steps:'Steps',m:'Metres',km:'Km'}[u],box(i,u==='steps'?3:0,0,s[u==='steps'?3:0],u==='km'?dc:nm)):'')+lab('Kcal',box(i,2,2,s[2],nm))+lab('Max bpm',box(i,4,4,s[4],nm))
 :`<span class="dim">${i+1}</span>${kgBox()?box(i,0,0,s[0],`${dc} placeholder="${k==='assist'?'kg help':'kg'}" aria-label="Set ${i+1} ${k==='assist'?'help':'weight'} in kg"`):''}${t?box(i,1,1,run===i?ms(ran()):shown(s[1]),`${nm} placeholder="secs" aria-label="Set ${i+1} time in seconds" ${run===i?'readonly':''}`)+`<button type="button" class="fail run" data-s="time" data-i="${i}" aria-pressed="${run===i}" aria-label="${run===i?'Stop':'Start'} timing set ${i+1}">${ic(run===i?'pause':'play')}${run===i?'Stop':'Start'}</button>`
 :`<span class="dim">×</span>${box(i,1,1,s[1],`${nm} placeholder="reps" aria-label="Set ${i+1} reps"`)}<button type="button" class="fail" data-s="fail" data-i="${i}" aria-pressed="${!!+s[2]}" aria-label="Set ${i+1} was to failure">To failure</button>`}`}<button type="button" class="ib" data-s="rm" data-i="${i}" aria-label="Remove set ${i+1}" ${S.sets.length<2?'disabled':''}>${ic('x')}</button></div>`).join('')}
 ${rest?`<div class="note" style="margin:0"><span>Resting <b class="resting">${ms(Math.floor(rest))}</b></span><button type="button" data-s="norest">Cancel</button><button type="button" class="go" data-s="next">Start next set</button></div>`:`<div class="acts"><button type="button" class="soft" data-s="more">${ic('plus')}${c?'Add another':'Add set'}</button>${c?'':`<button type="button" class="soft" data-s="rest">${ic('clock')}Start rest</button>`}</div>`}<p class="sm dim" id="tip" style="margin-top:8px"></p>`}
function hints(){if(!S.cat)return;if(shape!==shapeOf())rows();$('tip').textContent=tip(S);const q=S.name.trim().toLowerCase(),mine=[...scan().rec.values()].filter(r=>r.cat===S.cat).reverse().map(r=>r.name),all=[...new Map([...mine,...CAT[S.cat][2]].map(n=>[key({cat:S.cat,name:n}),n])).values()],sug=all.filter(n=>n.toLowerCase()!==q&&(!q||n.toLowerCase().includes(q))),cut=q?6:S.all||all.length<11?99:8,left=q?0:sug.length-cut;
 $('sug').innerHTML=sug.slice(0,cut).map(n=>`<button type="button" data-n="${esc(n)}">${esc(n)}</button>`).join('')+(left>0?`<button type="button" class="morex" data-s="all">Show ${left} more</button>`:'');$('sug').hidden=!sug.length;
 const m=q?Object.entries(musclesFor(S.cat,S.name)).sort((a,b)=>b[1]-a[1]).map(x=>MUSCLE[x[0]].toLowerCase()):[],l=lastTime();
 $('hint').textContent=q?(m.length?'Works '+m.join(', ')+'.':'I can’t tell which muscles this works, so the body won’t change.')+(l?` Last time, ${nice(l.d)}: ${l.e.sets.map(s=>setTxt(l.e,s)).join(', ')}.`:''):'';
 $('how').hidden=!TUTOR.find(S.cat,S.name);$('same').hidden=!l||kind(S)==='hold';$('same').textContent='Use last time’s'}
$('sheet').addEventListener('input',e=>{const t=e.target;if(t.id==='xn'){S.name=t.value;hints()}else if(t.dataset.i)S.sets[t.dataset.i][t.dataset.j]=t.value;keep()});
$('sheet').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();const a=[...$('sheet').querySelectorAll('input')],n=a[a.indexOf(e.target)+1];n?n.focus():e.target.blur()}});
$('sheet').addEventListener('cancel',()=>{if(S)delete S.run;halt();S=null;keep()});
$('sheet').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!S)return;const a=b.dataset.s;
 if(b.dataset.cat){const c=b.dataset.cat,car=c==='cardio';
  /* a new category starts clean, but going back brings back what was there. When editing, the sets stay so the entry can be corrected */
  if(c!==S.cat){halt();const old=S.cat,f=S.sets[0],K=S.kept||(S.kept={});if(old)K[old]={name:S.name,sets:S.sets};S.cat=c;S.all=0;const k=K[c];S.name=k?k.name:'';
   if(k)S.sets=k.sets;else if(!S.id||car!==(old==='cardio')){S.sets=[blank(car)];if(!car&&old!=='cardio'&&!f[0]&&!f[1])S.sets[0][3]=f[3]||''}}
  sheet();$('sheet').querySelector(`[data-cat=${S.cat}]`).focus()}
 else if(b.dataset.n){S.name=b.dataset.n;sheet();(kind(S)==='hold'?$('sheet').querySelector('.run'):$(S.cat==='cardio'?'s0-1':'s0-0')).focus()}
 else if(a==='close')closeSheet();
 else if(a==='time'){const i=+b.dataset.i;if(S.run?.i===i){halt();rows();hints();keep()}else{time(i);hints()}$('sheet').querySelectorAll('.run')[i].focus()}
 else if(a==='more'){halt();const l=S.sets[S.sets.length-1];S.sets.push(S.cat==='cardio'?blank(1):[l[0],byTime(S)?'':l[1],'','']);sheet();if(byTime(S))return;const i=$(`s${S.sets.length-1}-1`);i.focus();i.select()}
 else if(a==='all'){S.all=1;hints();$('sug').children[8].focus()}
 else if(a==='how')tutorial(S.cat,S.name.trim());
 else if(a==='fail'){const x=S.sets[b.dataset.i];x[2]=+x[2]?'':'1';b.setAttribute('aria-pressed',!!x[2]);keep()}
 else if(a==='rest'){halt();setRest(Date.now());sheet()}
 else if(a==='norest'){setRest(0);sheet()}
 else if(a==='unrest'){S.sets[b.dataset.i][3]='';sheet()}
 else if(a==='next'){const t=String(Math.max(1,Math.round(resting()))),l=S.sets[S.sets.length-1];setRest(0);if(l[1].trim())S.sets.push([l[0],'','',t]);else l[3]=t;if(byTime(S)){time(S.sets.length-1);return hints()}sheet();$(`s${S.sets.length-1}-${S.sets[S.sets.length-1][0]?1:0}`).focus()}
 else if(a==='rm'){halt();S.sets.splice(+b.dataset.i,1);sheet()}
 else if(a==='same'){halt();const l=lastTime();S.sets=typed(l.e).map(s=>cardio(l.e)?s:[s[0],byTime(S)?'':s[1],'','']);sheet()}
 else if(a==='del'){const d=S.d,x=dayOf(d),old=x.ex;setDay(d,{ex:old.filter(y=>y.id!==S.id)});closeSheet();toast('Exercise deleted',()=>setDay(d,{ex:old}))}});
function closeSheet(){if(S)delete S.run;halt();S=null;keep();$('sheet').close()}
function saveEx(ev){ev.preventDefault();const bad=m=>{$('serr').textContent=m;$('serr').hidden=false},c=S.cat==='cardio',typed=S.name.trim().replace(/\s+/g,' '),name=(!S.id&&scan().rec.get(key(S))?.name)||typed.charAt(0).toUpperCase()+typed.slice(1);
 if(!name)return bad('Type what the exercise was.');
 halt();const t=byTime(S),st=stairs(S),mt=far(S),near=dist(S)==='',use=j=>c?!(j===3&&!st||j===0&&(st||near)):!t||j===3||j===1||j===0&&kgBox();
 const R0=S.sets.map(s=>s.map((v,j)=>use(j)?v.trim():'')).filter(s=>c?s.some(v=>v):s[0]||s[1]);
 const list=R0.map(s=>s.map((v,j)=>!v?0:t&&j===1?sec(v):Number(c&&(j>1||mt&&!j)?v.replace(/[,\s](?=\d{3}\b)/g,'').replace(',','.'):v.replace(',','.'))));
 if(!list.length)return bad(c?'Fill in at least one box.':t?'Time at least one set.':'Add at least one set.');
 if(t&&list.some(r=>!(r[1]>=1&&r[1]<=7200)))return bad('Each set needs a time, like 45 or 1:30.');
 if(list.some(r=>r.some((v,j)=>!Number.isFinite(v)||v<0||v>(c?[mt?2e5:2000,2000,2e4,2e5,250]:[2000,t?7200:2000,1,1800])[j])))return bad('Use plain numbers in the boxes.');
 if(c&&list.some(r=>r[4]&&(r[4]<30||!Number.isInteger(r[4]))))return bad('Heart rate should be a whole number from 30 to 250.');
 if(!c&&!t&&list.some(r=>!(r[1]>=1&&Number.isInteger(r[1]))))return bad('Each set needs a whole number of reps.');
 const d=S.d||today(),x=dayOf(d),sets=list.map(r=>({v:r.map((v,j)=>mt&&!j?Math.round(v)/1000:num(v))})),k=key({cat:S.cat,name});let id=S.id,ex=J(x.ex);const same=ex.find(e=>e.id!==id&&key(e)===k),old=ex.find(e=>e.id===id);
 const flat=sets.map(s=>s.v),before=new Set(scan().prs.keys());
 if(same){same.sets.push(...flat);if(old)ex=ex.filter(e=>e!==old);id=same.id}
 else if(old)Object.assign(old,{cat:S.cat,name,sets:flat});
 else{id='e'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);ex.push({id,cat:S.cat,name,sets:flat})}
 closeSheet();tab='today';pick='';setDay(d,{ex});
 const p=scan().prs.get(id);if(p&&(!before.has(id)||same))win(p);else toast(same?'Added to '+same.name:'Exercise saved')}
function win(p){const rays=Array.from({length:12},(_,i)=>`<path d="M75 8L78 34H72z" fill="${['#ffd24a','#b79cff','#5fe0f5','#f56fb3'][i%4]}" transform="rotate(${i*30} 75 75)"/>`).join('');
 $('win').innerHTML=`<form method="dialog"><svg viewBox="0 0 150 150" aria-hidden="true">${rays}<path d="M75 40l10 23 25 3-19 17 5 25-21-13-21 13 5-25-19-17 25-3z" fill="#ffd24a"/></svg><h2>New PR on ${esc(p.e.name)}</h2><p class="big" style="font-size:42px">${setTxt(p.e,p.s)}</p><p>${p.by}. Your best before was ${setTxt(p.e,p.was)}.</p><button class="go">Nice</button></form>`;$('win').showModal()}

/* ---------- how to do it: the body acts the exercise out ---------- */
function tutorial(cat,name,log){const m=TUTOR.find(cat,name);if(!m)return;const T=$('tut'),hot=musclesFor(cat,name),mus=Object.entries(hot).sort((a,b)=>b[1]-a[1]).map(x=>MUSCLE[x[0]].toLowerCase());
 T.innerHTML=`<div class="row"><h2 class="f">${esc(name)}</h2><button class="ib" data-t="x" aria-label="Close">${ic('x')}</button></div><canvas id="tc" role="img" aria-label="A see-through body doing ${esc(name)}"></canvas><div class="row"><b class="f" id="tg"></b><button class="soft" data-t="p" id="tp"></button></div><p class="dim sm">Drag the body to turn it. ${mus.length?`Works ${esc(mus.join(', '))}; the redder, the harder.`:''}</p><ol>${m.s.map(x=>`<li>${x}</li>`).join('')}</ol><p class="watch"><b>Watch out</b> ${m.w}</p>${log?'<button class="go" data-t="log" style="width:100%">Log this exercise</button>':''}`;
 const c=$('tc');let t=0,last=0,yaw=m.cam,go=!matchMedia('(prefers-reduced-motion:reduce)').matches,drag=null,half=-1;
 const btn=()=>$('tp').innerHTML=go?ic('pause')+'Pause':ic('play')+'Play',frame=now=>{if(!T.open||!c.isConnected)return;if(go&&last)t+=Math.min(.1,(now-last)/1000);last=now;const[q,h]=TUTOR.at(m,t);TUTOR.paint(c,m,q,yaw,hot);if(h!==half){half=h;$('tg').textContent=m.go[h]||m.go[0]}requestAnimationFrame(frame)};
 c.onpointerdown=e=>{drag=e.clientX;try{c.setPointerCapture(e.pointerId)}catch{}};c.onpointermove=e=>{if(drag===null)return;yaw-=(e.clientX-drag)*.6;drag=e.clientX};c.onpointerup=c.onpointercancel=()=>drag=null;
 T.onclick=e=>{if(e.target===T)return T.close();const a=e.target.closest('[data-t]')?.dataset.t;if(a==='x')T.close();if(a==='p'){go=!go;btn()}if(a==='log'){T.close();quick(cat,name)}};
 btn();T.showModal();T.scrollTop=0;requestAnimationFrame(frame)}
const quick=(cat,name)=>{day=null;openSheet();S.cat=cat;S.name=name;S.sets=[blank(cat==='cardio')];sheet();$('sheet').scrollTop=0};

/* ---------- taps ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('[data-a],[data-tab],[data-day],[data-m],[data-ex],[data-rec],[data-kg],[data-try],[data-span],[data-visit],[data-how]');if(!t||t.closest('dialog'))return;const s=t.dataset,x=dayOf(D());
 if(s.tab){if(s.tab==='today'&&tab==='today')day=null;tab=s.tab;render();scrollTo(0,0)}
 else if(s.day){day=s.day===today()?null:s.day;pick='';const go=tab!=='today';tab='today';render();if(go)scrollTo(0,0)}
 else if(s.m){pick=pick===s.m?'':s.m;render()}
 else if(s.ex)openSheet(x.ex.find(y=>y.id===s.ex));
 else if(s.span){ago=+s.span;render()}
 else if(s.how)tutorial(s.howcat,s.how,true);
 else if(s.visit)s.visit==='loose'?looseBox(D()):visitBox(D(),+s.visit);
 else if(s.try)quick(s.trycat,s.try);
 else if(s.rec)recBox(s.rec);else if(s.kg)weigh(s.kg);
 else({add:()=>openSheet(),now:()=>{day=null;pick='';render()},prev:()=>{day=add(D(),-1);pick='';render()},next:()=>{const n=add(D(),1);day=n>=today()?null:n;pick='';render()},
  start:()=>setDay(today(),{start:Date.now()}),stop:()=>{const r=running();if(r)visitBox(r.d,-1,true)},addvisit:()=>visitBox(D(),-1),norest:()=>{setRest(0);render()},weigh:()=>weigh(),goals:goalBox,bfile:saveFile,bin:bringBox,bcopy:()=>navigator.clipboard.writeText(dump()).then(()=>toast('Log copied'),()=>toast('Could not copy. Try again.')),
  mprev:()=>{month=add((month||today().slice(0,7))+'-01',-1).slice(0,7);render()},mnext:()=>{month=add((month||today().slice(0,7))+'-01',32).slice(0,7);render()},
  demo:()=>{demo=example();render();scrollTo(0,0)},undemo:()=>{demo=null;day=null;pick='';tab='today';render();scrollTo(0,0)}})[s.a]?.()});

/* ---------- example data, shown only on request and never saved ---------- */
function example(){const o={goals:{kg:90,days:3,mins:60}},t=today();let n=0;const e=(cat,name,...sets)=>({id:'x'+n++,cat,name,sets});
 for(let w=8;w>=0;w--){const m=add(monday(t),-7*w),u=8-w,k=x=>x+Math.floor(u/2)*2.5;
  const plan=[[0,68,[e('chest','Bench press',[k(60),8],[k(60),8],[k(60),6+u%2]),e('chest','Incline dumbbell press',[k(20),10],[k(20),9]),e('triceps','Tricep pushdown',[k(25),12],[k(25),10])]],
   [2,74,[e('back','Lat pulldown',[k(50),10],[k(50),10],[k(50),8]),e('back','Seated cable row',[k(45),10],[k(45),10]),e('biceps','Hammer curl',[k(12),10],[k(12),8])]],
   [4,w===3?40:81,[e('legs','Squat',[k(80),6],[k(80),6],[k(80),5+u%2]),e('legs','Leg curl',[k(35),12],[k(35),10]),e('cardio','Stairmaster',[0,20,180+u*6,1100+u*40,168-u*2])]]];
  for(const[i,mins,ex]of plan){const d=add(m,i);if(d<t){const a=msOf(d,'17:'+(30+u*3%20));o['d-'+d]={d,ex:ex.map(x=>x.cat==='cardio'?x:{...x,sets:x.sets.map((s,j)=>[...s,j===x.sets.length-1&&u%2?1:0,j?80+(u*13+j*20)%50:0])}),vis:[[a,a+mins*6e4]],mins,start:0,kg:0}}}
  const s=add(m,0);if(s<t){o['d-'+s]={...(o['d-'+s]||{d:s,ex:[],mins:0,start:0}),kg:Math.round((96.8-u*.42+(u%3)*.15)*10)/10}}}
 o['d-'+t]={d:t,mins:72,start:0,kg:93.2,ex:[e('chest','Bench press',[72.5,8],[72.5,7],[72.5,6],[72.5,6]),e('chest','Incline dumbbell press',[30,9],[30,8],[30,8]),e('chest','Cable fly',[15,12],[15,12]),e('shoulders','Shoulder press',[40,8],[40,8],[40,6]),e('triceps','Tricep pushdown',[35,12],[35,10],[35,9]),e('core','Cable crunch',[40,15],[40,12])]};return o}

/* ---------- start ---------- */
const hot=window.claude?.hot;hot?.snapshot?.(()=>({tab,day,S}));
const boot=d=>{if(d?.tab)({tab,day}=d);const q=d?.S||ls.get('draft',null);if(q?.sets&&(d?.S||Date.now()-q.at<36e5)){S=q;sheet();$('sheet').showModal()}render()};
(async()=>{
 const local=m=>{if(synced)return;ready=true;msg=m||'';render()};
 if(hosted){const app=matchMedia('(display-mode: standalone)').matches||navigator.standalone,ios=/iPhone|iPad/.test(navigator.userAgent);
  local(!app&&ios?'Before you log anything, tap Share, then Add to Home Screen, and open it from there. The home screen app keeps its own separate log.':'');
  navigator.storage?.persist?.().catch(()=>{});if('serviceWorker'in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});return boot(null)}
 const late=setTimeout(()=>local('Still connecting. You can log as normal; it is kept on this phone until then.'),8000);
 try{const[db,user]=await Promise.all([claude.use('db'),claude.use('user')]),id=await user?.id();clearTimeout(late);
  if(!db||!id)local('Saved on this phone only. Sign in to Claude to keep a backup.');
  else{const slow=setTimeout(()=>local('Still connecting. You can log as normal; it is kept on this phone until then.'),8000);col=db.collection('data/users/'+id);col.onSnapshot(s=>{if(!s.metadata.fromCache)clearTimeout(slow);arrive(s)},()=>{clearTimeout(slow);synced=false;local('Lost the connection. New entries are kept on this phone; reopen the app to back them up.')})}
 }catch{clearTimeout(late);local('Saved on this phone only for now.')}
})();
if(window.claude?.use)hot?.ready?hot.ready(boot):boot(hot?.data);
}
