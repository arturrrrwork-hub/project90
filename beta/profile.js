const trackers={food:'Харчування',water:'Вода',weight:'Вага',training:'Тренування'};
function migrateProfileSettings(){
  const old=s.profileMode;
  if(!s.profile||typeof s.profile!=='object'||Array.isArray(s.profile))s.profile={birth:""};
  if(!s.tracking||typeof s.tracking!=='object'||Array.isArray(s.tracking))
    s.tracking={food:true,water:true,weight:old==='adult',training:false};
  if(old==='adult'&&!s.profile.birth)s.profile.previousAdult=true;
  delete s.profileMode;
  if(!Array.isArray(s.workouts))s.workouts=[];
  if(!Number.isFinite(s.weightGoal)||s.weightGoal<20||s.weightGoal>350)s.weightGoal=null;
}
function adultDate(birth){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(birth)||birth<'1900-01-01'||birth>day())return false;
  const now=day();
  return Number(now.slice(0,4))-Number(birth.slice(0,4))-(now.slice(5)<birth.slice(5)?1:0)>=18;
}
function goalsAllowed(){
  return s.profile.birth?adultDate(s.profile.birth):s.profile.previousAdult===true;
}
function hideNutrition(){return !goalsAllowed()||!s.tracking.food}
function isTracked(k){return s.tracking[k==='w'?'water':'food']}
function selectOptions(items,selected){
  return Object.entries(items).map(([v,n])=>`<option value="${v}" ${selected===v?'selected':''}>${n}</option>`).join('');
}
function profileForm(first){
  const p=s.profile,t=s.tracking;
  const options=Object.entries(trackers).map(([k,n])=>`<label class="track"><input type="checkbox" name="${k}" ${t[k]?'checked':''}>${n}</label>`).join('');
  return `<form class="personal" onsubmit="saveProfile(event)" onchange="profilePreview(this)">
  <label>Ім’я або псевдонім<input name="nickname" autocomplete="nickname" maxlength="32" value="${esc(s.nickname||'')}"></label>
  <details><summary>Дані профілю · за бажанням</summary><div class="pair">
    <label>Дата народження<input name="birth" type="date" min="1900-01-01" max="${day()}" value="${esc(p.birth||'')}"></label>
    <label>Стать<select name="sex">${selectOptions({'':'Не вказано',m:'Чоловіча',f:'Жіноча',other:'Інша'},p.sex)}</select></label>
    <label>Зріст, см<input type="number" step="0.1" min="1" max="300" inputmode="decimal" name="height" value="${esc(p.height||'')}"></label>
    <label>Поточна вага, кг<input type="number" step="0.1" min="1" max="999" inputmode="decimal" name="kg" placeholder="${esc(dailyWeights().at(-1)?.kg||'—')}"></label>
  </div>
  <small>Введена вага додається до журналу за сьогодні.</small>
  <label>Рівень активності<select name="activity">${selectOptions({'':'Не вказано',low:'Низький',medium:'Помірний',high:'Високий',very:'Дуже високий'},p.activity)}</select></label>
  </details><fieldset><legend>Що відстежувати</legend><div class="pair">${options}</div></fieldset>
  <small>Можеш змінити вибір у налаштуваннях. Приховані записи зберігаються.</small>
  <small data-age ${goalsAllowed()?'hidden':''}>Цілі ваги й підказки щодо калорій доступні дорослим після заповнення дати народження.</small>
  <label data-goal ${goalsAllowed()&&t.weight?'':'hidden'}>Цільова вага, кг · необов’язково<input type="number" min="20" max="350" step="0.1" name="targetKg" inputmode="decimal" value="${esc(s.weightGoal||'')}"></label>
  <details><summary>Початок дня · ${esc(s.settings.dayStart)}</summary><label>Початок дня за часом телефону<input type="time" required name="start" value="${esc(s.settings.dayStart)}"></label></details>
  <button class="primary wide">${first?'Відкрити щоденник →':'Зберегти профіль'}</button>
  </form>`;
}
function profilePreview(form){
  const f=form.elements, birth=f.birth.value;
  const adult=birth?adultDate(birth):s.profile.previousAdult===true;
  if(f.kg.value)f.weight.checked=true;
  form.querySelector('[data-age]').hidden=adult;
  form.querySelector('[data-goal]').hidden=f.targetKg.disabled=!adult||!f.weight.checked;
}
function welcome(){
  $('nav').hidden=true;
  $('app').innerHTML=`<section class="welcome">
    <div class="brand">▰ PROJECT 90 <small>4.2.1 BETA</small></div>
    <h1>Твій профіль</h1>
    <div class="cat-intro">${catArt('pixel')}<div><b>Це Піксель</b><small>Відкрий щоденник, і він стане першим котом у твоїй колекції.</small></div></div>
    <p>Особисті дані можна пропустити. Усе зберігається на цьому пристрої.</p>
    <div class="card">${profileForm(true)}</div>
    <details><summary>Оформлення</summary>${themePicker()}</details>
    ${transferPanel()}
    <details><summary>Відновити журнал із JSON</summary><input type="file" accept=".json,application/json" onchange="restore(this)"></details>

    <small data-offline role="status">${esc(offlineStatus)}</small>
    <small>Зберігай резервні копії в «Меню» → «Копія журналу».</small></section>`;
}
async function saveProfile(e){
  e.preventDefault();
  const data=new FormData(e.target),old=structuredClone(s);
  const kg=Number(data.get('kg')),prev=dailyWeights().find(x=>x.date===day());
  const tracking=Object.fromEntries(Object.keys(trackers).map(k=>[k,!!data.get(k)]));
  if(kg)tracking.weight=true;
  if(!Object.values(tracking).some(Boolean))return alert('Обери хоча б один розділ.');
  if(!tracking.food&&(draft.length||pendingPid))return alert('Спочатку збережи чернетку їжі.');
  if(kg&&prev&&kg!==Number(prev.kg)&&!confirm('Оновити сьогоднішню вагу?'))return;
  if(kg&&kg!==Number(prev?.kg))s.weights.push({id:uid(),date:day(),time:stamp(),kg});
  s.nickname=String(data.get('nickname')||'').trim().slice(0,32);
  s.profile={birth:data.get('birth')||'',height:Number(data.get('height'))||null,sex:data.get('sex'),activity:data.get('activity'),previousAdult:!data.get('birth')&&s.profile.previousAdult===true};
  s.tracking=tracking;
  s.settings.dayStart=data.get('start');
  if(goalsAllowed()&&tracking.weight)s.weightGoal=Number(data.get('targetKg'))||null;
  if(!old.onboarded){
    s.profileCreatedAt=new Date().toISOString();
    if(useCats())s.cats={earned:{pixel:day()},unread:['pixel'],avatar:'pixel'};
  }
  s.onboarded=true;
  document.body.inert=true;
  const ok=save()&&await lastWrite;
  document.body.inert=false;
  if(!ok){s=old;return}
  if(followToday&&!draft.length&&!pendingPid){date=mealDate=foodDay();mealTime=stamp()}
  render();scrollTo(0,0);
  if(!old.onboarded)showProfileAward();else notify('Профіль збережено');
}
function trainingPanel(){
  const rows=s.workouts.filter(x=>x.date===date);
  return `<details class="card" ${!s.tracking.food&&!s.tracking.water?"open":""}><summary>Тренування · ${rows.length}</summary>
  ${rows.map(x=>`<p>${esc(x.name)} · ${x.minutes} хв <button class="danger" onclick="window.remove('workouts','${x.id}')">×</button></p>`).join('')}
  <form class="personal" onsubmit="addWorkout(event)">
  <label>Назва<input name="workout" maxlength="80" required placeholder="Наприклад, Full Body"></label>
  <label>Тривалість, хв<input name="minutes" required type="number" min="1" max="1440" inputmode="numeric"></label>
  <button>Записати тренування</button></form></details>`;
}
function addWorkout(e){
  e.preventDefault();
  const data=new FormData(e.target),name=data.get('workout').trim(),minutes=Number(data.get('minutes'));
  if(!name||!Number.isInteger(minutes)||minutes<1||minutes>1440)return;
  s.workouts.push({date,id:uid(),name,minutes,time:stamp()});save();render();
}
function weightGoalValue(){return !!goalsAllowed()&&Number.isFinite(s.weightGoal)&&s.weightGoal>0?s.weightGoal:null}
function goalWeightLabel(){let goal=weightGoalValue();return goal===null?'Без цілі':'Ціль '+fmt(goal)+' кг'}
function weightGoalSummary(last){let goal=weightGoalValue();if(goal===null)return 'Без цільової ваги';if(!last)return 'Ціль: '+fmt(goal)+' кг';return 'Ціль: '+fmt(goal)+' кг · Різниця: '+fmt(Math.abs(goal-last.kg))+' кг'}
function weightGoalForm(){let goal=weightGoalValue();return '<form onsubmit="saveWeightGoal(event)"><label>Особиста ціль ваги, кг<input name="goalKg" type="number" step="0.1" inputmode="decimal" min="20" max="350" value="'+(goal===null?'':esc(goal))+'" placeholder="Не обов’язково"></label><small class="block">Для дорослих. Залиши поле порожнім, щоб вимкнути ціль.</small><button class="primary wide">Зберегти ціль ваги</button>'+(goal!==null?'<button type="button" class="wide subtle" onclick="clearWeightGoal()">Вимкнути ціль</button>':'')+'</form>'}
function saveWeightGoal(e){e.preventDefault();if(!goalsAllowed())return;let raw=String(new FormData(e.target).get('goalKg')||'').trim();let value=raw===''?null:Number(raw);if(value!==null&&(!Number.isFinite(value)||value<20||value>350)){alert('Перевір значення цілі');return}s.weightGoal=value;let ok=save();render();if(ok)notify(value===null?'Ціль ваги вимкнено':'Ціль ваги збережено')}
function clearWeightGoal(){if(!goalsAllowed())return;s.weightGoal=null;let ok=save();render();if(ok)notify('Ціль ваги вимкнено')}
