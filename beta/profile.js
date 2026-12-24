function migrateProfileSettings(){
  // Retain the former personal goal for existing installations only. Fresh journals start without any goals.
  if(!['adult','journal'].includes(s.profileMode))s.profileMode='adult';
  if(!Object.prototype.hasOwnProperty.call(s,'weightGoal'))s.weightGoal=s.profileMode==='adult'?90:null;
  if(s.weightGoal!==null&&(!Number.isFinite(s.weightGoal)||s.weightGoal<20||s.weightGoal>350))s.weightGoal=null;
}
function journalMode(){return s.profileMode==='journal'}
function weightGoalValue(){return !journalMode()&&Number.isFinite(s.weightGoal)&&s.weightGoal>0?s.weightGoal:null}
function goalWeightLabel(){let goal=weightGoalValue();return goal===null?'Без цілі':'Ціль '+fmt(goal)+' кг'}
function weightGoalSummary(last){let goal=weightGoalValue();if(goal===null)return 'Без цільової ваги';if(!last)return 'Ціль: '+fmt(goal)+' кг';return 'Ціль: '+fmt(goal)+' кг · Різниця: '+fmt(Math.abs(goal-last.kg))+' кг'}
function weightGoalForm(){let goal=weightGoalValue();return '<form onsubmit="saveWeightGoal(event)"><label>Особиста ціль ваги, кг<input name="goalKg" type="number" step="0.1" inputmode="decimal" min="20" max="350" value="'+(goal===null?'':esc(goal))+'" placeholder="Не обов’язково"></label><small class="block">Для дорослих. Залиши поле порожнім, щоб вимкнути ціль.</small><button class="primary wide">Зберегти ціль ваги</button>'+(goal!==null?'<button type="button" class="wide subtle" onclick="clearWeightGoal()">Вимкнути ціль</button>':'')+'</form>'}
function saveWeightGoal(e){e.preventDefault();if(journalMode())return;let raw=String(new FormData(e.target).get('goalKg')||'').trim();let value=raw===''?null:Number(raw);if(value!==null&&(!Number.isFinite(value)||value<20||value>350)){alert('Перевір значення цілі');return}s.weightGoal=value;let ok=save();render();if(ok)notify(value===null?'Ціль ваги вимкнено':'Ціль ваги збережено')}
function clearWeightGoal(){if(journalMode())return;s.weightGoal=null;let ok=save();render();if(ok)notify('Ціль ваги вимкнено')}
function changeProfileMode(e){e.preventDefault();let mode=new FormData(e.target).get('profileMode');if(!['adult','journal'].includes(mode)||mode===s.profileMode)return;if(mode==='adult'&&!confirm('Режим особистих цілей призначений для дорослих. Увімкнути його?'))return;s.profileMode=mode;portionMode='g';let ok=save();render();if(ok)notify(mode==='journal'?'Режим щоденника':'Режим особистих цілей')}
function profileSettingsHTML(){return '<h2>Режим використання</h2><form onsubmit="changeProfileMode(event)"><label>Режим<select name="profileMode"><option value="journal" '+(journalMode()?'selected':'')+'>Щоденник без цілей</option><option value="adult" '+(!journalMode()?'selected':'')+'>Особисті цілі (для дорослих)</option></select></label><small class="block">Щоденник не показує цільову вагу, підсумки калорій та КБЖВ, рекомендації за нормами або нагороди.</small><button class="primary wide">Зберегти режим</button></form>'}
function profileIdentity(){
  return `<form class="profile-id" onsubmit="renameProfile(event)">
    <label>Ім’я або псевдонім<input name="nickname" maxlength="32" value="${esc(s.nickname||'')}"></label>
    <button>Зберегти ім’я</button></form>`;
}
async function renameProfile(e){
  e.preventDefault();
  s.nickname=e.target.elements.nickname.value.trim();
  if(save()&&await lastWrite)notify('Профіль оновлено');
}
function welcome(){
  $('nav').hidden=true;
  $('app').innerHTML=`<section class="welcome">
    <div class="brand">▰ PROJECT 90 <small>3.0 BETA</small></div>
    <h1>Твій щоденник</h1>
    <p>Без акаунта. Записи залишаються на цьому пристрої. Бета має окремий журнал.</p>
    <form class="card" onsubmit="startProfile(event)">
      <label>Ім’я або псевдонім<input name="nickname" autocomplete="nickname" maxlength="32" placeholder="Необов’язково"></label>
      <label>Режим<select name="mode" onchange="describeMode(this.value)">
        <option value="journal">Щоденник без цілей</option>
        <option value="adult">Особисті цілі · 18+</option></select></label>
      <small id="modeInfo"></small>
      <div id="adultOptions" hidden><label>Цільова вага, кг · необов’язково<input disabled name="goal" type="number" step="0.1" min="20" max="350" inputmode="decimal"></label></div>
      <label>Початок дня за часом телефону<input type="time" required name="start" value="06:00"></label>
      <button class="primary" type="submit">Відкрити щоденник →</button>
    </form>
    <details><summary>Відновити журнал із JSON</summary>
      <label>Копія PROJECT 90<input type="file" accept=".json,application/json" onchange="restore(this)"></label>
    </details>
    <small data-offline role="status">${esc(offlineStatus)}</small>
    <small>Очищення даних сайту видалить записи. Зберігай копії в розділі «Статистика».</small>
  </section>`;
  describeMode('journal');
}
function describeMode(mode){
  const adult=mode==='adult';
  $('adultOptions').hidden=!adult;
  $('adultOptions').querySelector('input').disabled=!adult;
  $('modeInfo').textContent=adult?'Для дорослих. Калорії та КБЖВ можна налаштувати у профілі. Початкові значення є прикладом.':'Їжа й вода без норм калорій, відстеження ваги та нагород.';
}
async function startProfile(e){
  e.preventDefault();
  const data=new FormData(e.target);
  const old=structuredClone(s);
  s.nickname=String(data.get('nickname')||'').trim().slice(0,32);
  s.profileMode=data.get('mode')==='adult'?'adult':'journal';
  s.settings.dayStart=data.get('start');
  s.weightGoal=!journalMode()&&data.get('goal')?Number(data.get('goal')):null;
  s.onboarded=true;
  e.target.inert=true;
  if(!save()||!(await lastWrite)){s=old;e.target.inert=false;return}
  date=mealDate=foodDay();mealTime=stamp();
  render();scrollTo(0,0);
}
