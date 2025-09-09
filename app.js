
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('service-worker.js').catch(()=>{}));}
const $ = s=>document.querySelector(s);
const todayLabel = $('#today-date');
const todayMeals = $('#today-meals');
const todayWorkouts = $('#today-workouts');
const statCal = $('#stat-cal');
const statPro = $('#stat-pro');
const statWo = $('#stat-wo');
const quickFoods = $('#quick-foods');
const quickWOs = $('#quick-workouts');
const todayWorkoutBox = $('#today-workout');
const calProgress = $('#cal-progress');
const calWarning = $('#cal-warning');
const targetCalDisplay = $('#target-cal-display');

const FOODS=[
{name:'Rice 1 cup', kcal:200, protein:4},
{name:'Egg (1 pc)', kcal:70, protein:6},
{name:'Chicken breast 100g', kcal:165, protein:31},
{name:'Potato 100g', kcal:77, protein:2},
{name:'Pork 100g', kcal:250, protein:26},
{name:'Tuna can (180g)', kcal:220, protein:40},
{name:'Sisig (1 cup)', kcal:400, protein:20},
{name:'Bicol Express (1 cup)', kcal:350, protein:18},
{name:'Kikiam (1 pc)', kcal:35, protein:2},
{name:'Quail egg fried (1 pc)', kcal:14, protein:1.2},
{name:'Fishball (1 pc)', kcal:20, protein:1},
{name:'Kopiko Blanca Twin Pack', kcal:120, protein:0},
{name:'Milo Sachet', kcal:110, protein:2}
];

const SEQ=['Push','Pull','Legs','Abs','Push','Pull','Rest']; // week mapping Mon-Sun
const WORKOUTS={
'Push':{name:'Push (Chest & Shoulders)', details:'DB Bench Press 3x12, DB Shoulder Press 3x12, Tricep Extensions 3x12'},
'Pull':{name:'Pull (Back & Biceps)', details:'One-arm DB Row 3x12/arm, DB Curl 3x12, Rear Delt Raises 3x12'},
'Legs':{name:'Legs', details:'Squats 3x15, Lunges 3x12/leg, Calf Raises 3x20'},
'Abs':{name:'Abs & Core', details:'Sit-ups 3x15, Leg Raises 3x12, Russian Twists 3x20'},
'Rest':{name:'Rest / Active Recovery', details:'Light walk or stretching'}
};

const S = {
  get d(){return localStorage.getItem('hf-date')||new Date().toISOString().slice(0,10)},
  set d(v){localStorage.setItem('hf-date',v)},
  get data(){return JSON.parse(localStorage.getItem('hf-data')||'{}')},
  set data(v){localStorage.setItem('hf-data',JSON.stringify(v))},
  get settings(){return JSON.parse(localStorage.getItem('hf-settings')||'{"targetCal":1900,"targetPro":160,"weightTarget":75}')},
  set settings(v){localStorage.setItem('hf-settings',JSON.stringify(v))}
};

function ensureDay(d){const data=S.data; data[d]=data[d]||{meals:[],workouts:[],progress:null}; S.data=data;}
function fmtDate(d){return new Date(d+'T00:00:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});}

function renderQuickFoods(){quickFoods.innerHTML='';FOODS.forEach(f=>{const b=document.createElement('button');b.className='btn btn-outline-secondary btn-sm';b.textContent=`${f.name} • ${f.kcal} kcal`;b.addEventListener('click',()=>addMeal(f.name,f.kcal,f.protein));quickFoods.appendChild(b);});}
function renderQuickWOs(){quickWOs.innerHTML='';Object.keys(WORKOUTS).forEach(k=>{const w=WORKOUTS[k];const b=document.createElement('button');b.className='btn btn-outline-secondary btn-sm';b.textContent=`${w.name} — ${w.details}`;b.addEventListener('click',()=>addWorkout(w.name,w.details));quickWOs.appendChild(b);});}

function addMeal(name,kcal,protein){const d=S.d;ensureDay(d);const data=S.data;const type=document.getElementById('meal-type').value;data[d].meals.push({type,name,kcal,protein,t:Date.now()});S.data=data;renderToday();}
function addCustom(){const type=document.getElementById('meal-type').value;const name=prompt('Food name:'); if(!name) return; const kcal=parseFloat(prompt('Calories:')||'0')||0; const protein=parseFloat(prompt('Protein (g):')||'0')||0; addMeal(name,kcal,protein);}
function addWorkout(name,details){const d=S.d;ensureDay(d);const data=S.data;data[d].workouts.push({name,details,t:Date.now()});S.data=data;renderToday();}
function delItem(kind,idx){const d=S.d;ensureDay(d);const data=S.data;data[d][kind].splice(idx,1);S.data=data;renderToday();}

function weekdayForDate(d){ // returns 0=Mon ..6=Sun
  const dt = new Date(d+'T00:00:00');
  const jsDay = dt.getDay(); // 0 Sun ..6 Sat
  return ((jsDay+6)%7); // convert to 0=Mon
}

function currentWorkoutForDate(d){
  const wd = weekdayForDate(d); // 0..6
  return SEQ[wd];
}

function renderTodayWorkout(){ const cur=currentWorkoutForDate(S.d); const w=WORKOUTS[cur]; todayWorkoutBox.innerHTML=`<div class="card mb-2"><div class="card-body"><strong>${w.name}</strong><p class="small">${w.details}</p><div class="d-grid gap-2"><button id="mark-done" class="btn btn-success">✔ Mark as Done</button></div></div></div>`; document.getElementById('mark-done').addEventListener('click', ()=>{ if(confirm('Mark this workout as done?')){ addWorkout(w.name+' (completed)', w.details+' (completed)'); alert('Marked done.'); renderToday(); } }); }

function renderToday(){ const d=S.d; ensureDay(d); todayLabel.textContent = fmtDate(d); const day=S.data[d]; todayMeals.innerHTML=''; let kc=0, pr=0; day.meals.forEach((m,i)=>{ kc+=m.kcal; pr+=m.protein; const li=document.createElement('li'); li.className='list-group-item d-flex justify-content-between align-items-start'; li.innerHTML=`<div><strong>${m.type}:</strong> ${m.name}<br><small>${m.kcal} kcal • ${m.protein}g</small></div><button class="btn btn-sm btn-outline-danger">✕</button>`; li.querySelector('button').addEventListener('click', ()=>delItem('meals',i)); todayMeals.appendChild(li); }); todayWorkouts.innerHTML=''; day.workouts.forEach((w,i)=>{ const li=document.createElement('li'); li.className='list-group-item d-flex justify-content-between align-items-start'; li.innerHTML=`<div><strong>${w.name}</strong><br><small>${w.details}</small></div><button class="btn btn-sm btn-outline-danger">✕</button>`; li.querySelector('button').addEventListener('click', ()=>delItem('workouts',i)); todayWorkouts.appendChild(li); }); statCal.textContent=Math.round(kc); statPro.textContent=Math.round(pr); statWo.textContent=day.workouts.length; // cal progress
  const settings=S.settings; const target=settings.targetCal||1900; targetCalDisplay.value=target; const pct=Math.min(100, Math.round((kc/target)*100)); calProgress.style.width=pct+'%'; calProgress.textContent=pct+'%'; if(kc>target){ calProgress.className='progress-bar bg-danger'; calWarning.textContent='❌ You exceeded your daily calories!'; calWarning.style.color='#c82333'; } else if(kc>=0.9*target){ calProgress.className='progress-bar bg-warning'; calWarning.textContent='⚠️ You are close to your calorie goal.'; calWarning.style.color='#856404'; } else { calProgress.className='progress-bar bg-success'; calWarning.textContent=''; } renderHistories(); renderProgress(); renderTodayWorkout(); renderQuickFoods(); renderQuickWOs(); renderCalendar(currentCalYear, currentCalMonth); }

function renderHistories(){ const hm=$('#meals-history'), hw=$('#workouts-history'); const data=S.data; const dates=Object.keys(data).sort().reverse().slice(0,60); let html='<div class="list-group">'; dates.forEach(d=>{ const day=data[d]; const kcal=day.meals.reduce((a,b)=>a+b.kcal,0); const pr=day.meals.reduce((a,b)=>a+b.protein,0); html+=`<div class="list-group-item"><strong>${fmtDate(d)}</strong> — ${kcal} kcal • ${Math.round(pr)}g protein<br>`; day.meals.forEach(m=>{ html+=`<small>${m.type}: ${m.name} (${m.kcal} kcal)</small><br>`; }); html+='</div>'; }); html+='</div>'; hm.innerHTML=html; let htmlw='<div class="list-group">'; dates.forEach(d=>{ const day=data[d]; if(day.workouts.length===0) return; htmlw+=`<div class="list-group-item"><strong>${fmtDate(d)}</strong><br>`; day.workouts.forEach(w=>{ htmlw+=`<small>${w.name}: ${w.details}</small><br>`; }); htmlw+='</div>'; }); htmlw+='</div>'; hw.innerHTML=htmlw; }

// progress & chart
let chart=null;
function saveProgress(){ const w=parseFloat($('#weight-input').value||'0'); const waist=parseFloat($('#waist-input').value||'0'); if(!w && !waist){ alert('Enter weight or waist'); return; } const d=S.d; ensureDay(d); const data=S.data; data[d].progress={weight:w||null, waist:waist||null, t:Date.now()}; S.data=data; renderProgress(); alert('Saved'); }
function renderProgress(){ const ul=$('#progress-log'); ul.innerHTML=''; const entries=[]; Object.entries(S.data).forEach(([d,day])=>{ if(day.progress) entries.push({d, ...day.progress}); }); entries.sort((a,b)=> a.d<b.d?1:-1); entries.forEach(e=>{ const li=document.createElement('li'); li.className='list-group-item d-flex justify-content-between align-items-start'; const parts=[]; if(e.weight) parts.push('Weight: '+e.weight+' kg'); if(e.waist) parts.push('Waist: '+e.waist+' cm'); li.innerHTML=`<div><strong>${fmtDate(e.d)}</strong><br><small>${parts.join(' • ')}</small></div>`; ul.appendChild(li); }); // chart
  const items=[]; Object.entries(S.data).forEach(([d,day])=>{ if(day.progress && day.progress.weight) items.push({d,w:day.progress.weight}); }); items.sort((a,b)=> a.d<b.d?-1:1); const labels=items.map(i=>fmtDate(i.d)); const data=items.map(i=>i.w); const ctx=document.getElementById('weightChart').getContext('2d'); if(chart) chart.destroy(); chart=new Chart(ctx,{ type:'line', data:{ labels, datasets:[{ label:'Weight (kg)', data, tension:0.2, borderColor:'#0a74da', fill:false }] }, options:{ responsive:true, maintainAspectRatio:false, scales:{ y:{ beginAtZero:false } } } }); // weight progress bar
  const target=S.settings.weightTarget||75; $('#weight-target').value=target; if(data.length>0){ const latest=data[data.length-1]; const pct=Math.min(100, Math.round(((latest/target)*100))); $('#weight-progress').style.width=pct+'%'; $('#weight-progress').textContent=pct+'%'; } else { $('#weight-progress').style.width='0%'; $('#weight-progress').textContent='0%'; } }

// settings / import / export
function saveSettings(){ const c=parseInt($('#target-cal').value||'0')||1900; const p=parseInt($('#target-pro').value||'0')||160; const wt=parseFloat($('#weight-target').value||'0')||S.settings.weightTarget||75; const st=S.settings; st.targetCal=c; st.targetPro=p; st.weightTarget=wt; S.settings=st; alert('Saved'); renderToday(); }
function exportData(){ const payload={date:S.d,data:S.data,settings:S.settings,exportedAt:new Date().toISOString()}; const blob=new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='herofit-data.json'; a.click(); }
function importData(){ $('#import-file').click(); }
$('#import-file').addEventListener('change',(e)=>{ const f=e.target.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>{ try{ const obj=JSON.parse(r.result); if(obj.date) S.d=obj.date; if(obj.data) S.data=obj.data; if(obj.settings) S.settings=obj.settings; renderToday(); alert('Import OK'); }catch(err){ alert('Invalid file'); } }; r.readAsText(f); });
function resetApp(){ if(confirm('Reset all data?')){ localStorage.removeItem('hf-data'); localStorage.removeItem('hf-settings'); renderToday(); } }

// date nav buttons
$('#btn-prev').addEventListener('click',()=> shiftDay(-1));
$('#btn-next').addEventListener('click',()=> shiftDay(1));
$('#btn-today').addEventListener('click',()=> goToToday());
$('#btn-calendar').addEventListener('click',()=> toggleCalendar());

function shiftDay(delta){ const d=new Date(S.d+'T00:00:00'); d.setDate(d.getDate()+delta); S.d=d.toISOString().slice(0,10); renderToday(); }
function goToToday(){ S.d=new Date().toISOString().slice(0,10); renderToday(); }

// calendar implementation
let currentCalYear = new Date().getFullYear();
let currentCalMonth = new Date().getMonth(); // 0-11

function toggleCalendar(){ const el=$('#calendar-view'); if(el.style.display==='none'){ el.style.display='block'; } else { el.style.display='none'; } renderCalendar(currentCalYear, currentCalMonth); }

$('#cal-prev').addEventListener('click', ()=>{ currentCalMonth--; if(currentCalMonth<0){ currentCalYear--; currentCalMonth=11;} renderCalendar(currentCalYear, currentCalMonth); });
$('#cal-next').addEventListener('click', ()=>{ currentCalMonth++; if(currentCalMonth>11){ currentCalYear++; currentCalMonth=0;} renderCalendar(currentCalYear, currentCalMonth); });

// swipe support for calendar
let touchStartX = null;
const calElSelector = '#calendar';
document.addEventListener('touchstart', (e)=>{ if(!document.getElementById('calendar')) return; touchStartX = e.touches[0].clientX; });
document.addEventListener('touchend', (e)=>{ if(touchStartX===null) return; const dx = e.changedTouches[0].clientX - touchStartX; if(Math.abs(dx)>50){ if(dx<0){ currentCalMonth++; if(currentCalMonth>11){ currentCalYear++; currentCalMonth=0;} } else { currentCalMonth--; if(currentCalMonth<0){ currentCalYear--; currentCalMonth=11;} } renderCalendar(currentCalYear, currentCalMonth); } touchStartX=null; });

function renderCalendar(year, month){
  const cal = $('#calendar'); cal.innerHTML='';
  const first = new Date(year, month, 1);
  const startWeek = (first.getDay()+6)%7; // 0=Mon
  const days = new Date(year, month+1, 0).getDate();
  $('#cal-month').textContent = first.toLocaleString(undefined,{month:'long', year:'numeric'});
  // weekday headers
  const headers=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  headers.forEach(h=>{ const hd=document.createElement('div'); hd.className='text-center small'; hd.textContent=h; cal.appendChild(hd); });
  // blanks
  for(let i=0;i<startWeek;i++){ const b=document.createElement('div'); cal.appendChild(b); }
  // days
  for(let d=1; d<=days; d++){
    const dateStr = new Date(year, month, d).toISOString().slice(0,10);
    const cell=document.createElement('div'); cell.className='cal-day'; 
    const num = document.createElement('div'); num.className='date-num'; num.textContent=d; cell.appendChild(num);
    // show weight if exists
    const day = S.data[dateStr];
    if(day && day.progress && day.progress.weight){ const w=document.createElement('div'); w.className='weight'; w.textContent=day.progress.weight+'kg'; cell.appendChild(w); }
    // decide dot color based on calories/workout
    if(day){
      const kcal = day.meals.reduce((a,b)=>a+b.kcal,0);
      const target = S.settings.targetCal||1900;
      const workoutDone = day.workouts.some(w=>/completed/i.test(w.name));
      let dotColor = null;
      if(kcal>target) dotColor='red'; else if(kcal<=target && workoutDone) dotColor='green'; else dotColor='yellow';
      const dot = document.createElement('div'); dot.className='dot'; if(dotColor==='green') dot.style.background='#28a745'; if(dotColor==='yellow') dot.style.background='#ffc107'; if(dotColor==='red') dot.style.background='#dc3545'; cell.appendChild(dot);
    }
    // highlight today
    const todayStr = new Date().toISOString().slice(0,10);
    if(dateStr===todayStr){ cell.classList.add('today-highlight'); }
    cell.addEventListener('click', ()=>{ S.d = dateStr; renderToday(); document.getElementById('calendar-view').style.display='none'; });
    cal.appendChild(cell);
  }
}

function renderQuickWOs(){quickWOs.innerHTML=''; Object.keys(WORKOUTS).forEach(k=>{ const w=WORKOUTS[k]; const b=document.createElement('button'); b.className='btn btn-outline-secondary btn-sm'; b.textContent=`${w.name} — ${w.details}`; b.addEventListener('click', ()=> addWorkout(w.name, w.details)); quickWOs.appendChild(b); });}

// init
document.getElementById('add-custom').addEventListener('click', addCustom);
document.getElementById('add-workout').addEventListener('click', ()=>{ const n=prompt('Workout name'); const d=prompt('Details'); if(n) addWorkout(n,d||''); });
document.getElementById('save-progress').addEventListener('click', saveProgress);
document.getElementById('save-settings').addEventListener('click', saveSettings);
document.getElementById('export-data').addEventListener('click', exportData);
document.getElementById('import-data').addEventListener('click', importData);
document.getElementById('reset-app').addEventListener('click', resetApp);
document.getElementById('save-weight-target').addEventListener('click', ()=>{ const v=parseFloat($('#weight-target').value||'0'); const st=S.settings; st.weightTarget=v; S.settings=st; renderProgress(); alert('Weight target set'); });

document.addEventListener('DOMContentLoaded', ()=>{ ensureDay(S.d); const st=S.settings; if(!st.targetCal) { st.targetCal=1900; S.settings=st; } todayLabel.textContent = fmtDate(S.d); renderQuickFoods(); renderQuickWOs(); renderToday(); renderCalendar(new Date().getFullYear(), new Date().getMonth()); });
