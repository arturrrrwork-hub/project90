// Achievements: import the existing private RPG collection, then evaluate only exact local-data rules.
let achSessionNew=new Set();
function achievementState(){let a=s.achievements;return a&&Array.isArray(a.items)&&Array.isArray(a.unread)?a:null}
function achievementIcon(locked=false){return uiIcon(locked?'lock':'trophy')}
function achievementMedalIcon(x,locked){if(locked)return achievementIcon(true);let t=(x.name+' '+x.condition).toLowerCase();let icon=/тоннаж|тренуван|вправ|навантаженн|розминк|технік/.test(t)?'dumbbell':/зважуван|середні ваги|стабільна вага/.test(t)?'weight':/чистої води|напоїв|водою|склян|гідро/.test(t)?'water':/сон|відновлен|відпочин/.test(t)?'moon':/прогулянок|прогулянки/.test(t)?'steps':/харчуван|прийом|снідан|обід|вечер|кухн|продукт|гарнір|овоч|фрукт|бобов|білк|рибою/.test(t)?'food':/закупівл|бюджет|список|витрат/.test(t)?'stock':/днів|тижн|огляд|журнал|запис/.test(t)?'calendar':'trophy';return uiIcon(icon)}
function achievementRarity(r){return {'Звичайна':'var(--muted)','Незвичайна':'var(--accent)','Рідкісна':'var(--blue)','Епічна':'var(--carbs)','Легендарна':'var(--fat)'}[r]||'var(--muted)'}
function achievementStats(){if(useCats())return catStats();let a=achievementState();if(!a)return {total:0,earned:0,unread:0};let earned=a.items.filter(x=>x.status==='Отримано');let ids=new Set(earned.map(x=>x.id));return {total:a.items.length,earned:earned.length,unread:a.unread.filter(id=>ids.has(id)).length}}
function achievementButtonHTML(){let st=achievementStats();return (useCats()?catArt(s.cats?.avatar||'pixel'):achievementIcon())+(st.unread?'<span class="achbadge">'+st.unread+'</span>':st.total?'<span>'+st.earned+'/'+st.total+'</span>':'')}
function achievementNoticeHTML(){if(useCats())return catNotice();let st=achievementStats();if(!st.unread)return '';return '<button class="achnotice" onclick="openAchievements()">'+achievementIcon()+'<span><b>Нові досягнення · '+st.unread+'</b><small>Відкрити колекцію</small></span>'+uiIcon('chevron')+'</button>'}
function updateAchievementUI(){
  let st=achievementStats(),el=$('achButton'),notice=$('achNotice');
  if(el){el.classList.toggle('achnew',st.unread>0);el.innerHTML=achievementButtonHTML();el.setAttribute('aria-label','Досягнення'+(st.unread?', нових: '+st.unread:''))}
  if(notice)notice.innerHTML=achievementNoticeHTML();
}
function validatedAchievements(data){
  if(data?.type!=='project90-achievements'||data.version!==1||!Array.isArray(data.items)||!data.items.length||data.items.length>500)throw Error('Некоректний формат колекції');
  const seen=new Set(),items=[];
  for(let x of data.items){
    if(!x||typeof x.id!=='string'||!(/^[A-Za-z0-9_-]{1,40}$/).test(x.id)||seen.has(x.id))throw Error('Некоректний ID досягнення');
    if(typeof x.name!=='string'||!x.name.trim()||x.name.length>250||typeof x.condition!=='string'||x.condition.length>500||!['Отримано','Закрито','Приховано'].includes(x.status))throw Error('Некоректний запис досягнення');
    if(typeof x.rarity!=='string'||x.rarity.length>50||typeof x.season!=='string'||x.season.length>100||typeof x.date!=='string'||x.date&&!/^\d{4}-\d{2}-\d{2}$/.test(x.date))throw Error('Некоректні поля досягнення');
    seen.add(x.id);items.push({id:x.id,name:x.name,condition:x.condition,status:x.status,date:x.date,rarity:x.rarity,season:x.season,source:'sheet'});
  }
  return items;
}
function mergeAchievements(items,old){
  let byId=new Map((old?.items||[]).map(x=>[x.id,x])),unread=new Set(old?.unread||[]);
  let next=items.map(x=>{
    let prev=byId.get(x.id);
    if(x.status==='Отримано'&&old&&prev?.status!=='Отримано')unread.add(x.id);
    if(prev?.source==='local'&&prev.status==='Отримано'&&x.status!=='Отримано'&&prev.condition===x.condition)return {...x,status:'Отримано',date:prev.date,source:'local'};
    return x;
  });
  let earned=new Set(next.filter(x=>x.status==='Отримано').map(x=>x.id));
  return {items:next,unread:[...unread].filter(id=>earned.has(id)),importedAt:day()};
}
function achievementMetrics(state,today){
  const valid=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=today;
  const days=new Set(),meals={Сніданок:new Set(),Обід:new Set(),Вечеря:new Set()};
  for(let x of state.food||[]){if(!valid(x.date)||!x.name)continue;days.add(x.date);if(Object.hasOwn(meals,x.mealType))meals[x.mealType].add(x.date)}
  const totals=new Map();
  for(let x of state.water||[]){if(!valid(x.date)||!Number.isFinite(Number(x.ml))||Number(x.ml)<=0)continue;totals.set(x.date,(totals.get(x.date)||0)+Number(x.ml))}
  const waterDays=[...totals].filter(([,ml])=>ml>=1250).map(([d])=>d).sort();
  let streak=0,best=0,prev=null;
  for(let d of waterDays){streak=prev&&Date.parse(d)-Date.parse(prev)===86400000?streak+1:1;best=Math.max(best,streak);prev=d}
  return {foodDays:days.size,breakfast:meals.Сніданок.size,lunch:meals.Обід.size,dinner:meals.Вечеря.size,waterDays:waterDays.length,waterStreak:best,stock:(state.inventory||[]).some(x=>x.qty>0)};
}
function localAchievementUnlocks(a,m,today){
  // These conditions are existing record-based achievements; do not infer body-weight, exercise, or subjective goals.
  const rules={
    A09:['3 дні зі сніданком',m.breakfast>=3],A19:['3 дні з обідом',m.lunch>=3],A20:['2 дні з вечерею',m.dinner>=2],
    A37:['5 днів обліку їжі',m.foodDays>=5],A38:['Один список наявних продуктів',m.stock],
    A46:['7 днів зі сніданком сумарно',m.breakfast>=7],A47:['7 днів з обідом сумарно',m.lunch>=7],A48:['7 днів з вечерею сумарно',m.dinner>=7],
    A76:['30 днів із записами їжі сумарно',m.foodDays>=30],A78:['30 днів зі сніданком',m.breakfast>=30],A91:['60 днів із записами харчування',m.foodDays>=60],
    A10:['3 дні з ≥1250 мл чистої води',m.waterDays>=3],A15:['2 дні з ≥1250 мл чистої води',m.waterDays>=2],
    A50:['7 днів з ≥1250 мл чистої води',m.waterDays>=7],A51:['5 послідовних днів з ≥1250 мл чистої води',m.waterStreak>=5],A52:['10 днів з ≥1250 мл чистої води',m.waterDays>=10],
    A77:['30 днів з ≥1250 мл чистої води',m.waterDays>=30],A92:['60 днів з ≥1250 мл чистої води',m.waterDays>=60]
  };
  let added=[];
  for(let x of a.items){let r=rules[x.id];if(x.status==='Отримано'||!Array.isArray(r)||x.condition!==r[0]||!r[1])continue;x.status='Отримано';x.date=today;x.source='local';added.push(x.id)}
  if(added.length)a.unread=[...new Set([...a.unread,...added])];
  return added;
}
function evaluateAchievements(){
  if(useCats())return scanCats();let a=achievementState();if(!a)return [];
  let added=localAchievementUnlocks(a,achievementMetrics(s,foodDay()),day());
  if(added.length)save();return added;
}
function refreshAchievements(){
  let added=evaluateAchievements();if(added.length){updateAchievementUI();if($('achDialog')?.open)renderAchievementDialog(true)}
}
function achievementCard(x){
  let locked=x.status!=='Отримано',isNew=!locked&&(achSessionNew.has(x.id)||achievementState()?.unread.includes(x.id));
  return '<article class="achcard '+(locked?'locked':isNew?'isnew':'')+'" style="--rarity:'+achievementRarity(x.rarity)+'"><div class="achmedal">'+achievementMedalIcon(x,locked)+'</div><div><div class="achcardmeta"><span>'+esc(x.rarity)+'</span>'+(isNew?'<span class="newtag">НОВЕ</span>':'')+'</div><h3>'+esc(x.name)+'</h3><p>'+esc(x.condition)+'</p><small class="achdate">'+(locked?'Закрито':x.source==='local'?'Виявлено застосунком · '+esc(x.date):'Отримано'+(x.date?' · '+esc(x.date):''))+'</small></div></article>';
}
function renderAchievementDialog(keepScroll=false){
  let el=$('achDialog'),a=achievementState(),st=achievementStats(),scroll=keepScroll?el.scrollTop:0;
  let body;
  if(!a)body='<div class="achsummary"><b>Колекція RPG</b><p>Імпортуй файл досягнень із таблиці. Усі отримані нагороди й рідкість залишаться без змін.</p></div>';
  else{
    let earned=a.items.filter(x=>x.status==='Отримано').sort((x,y)=>(achSessionNew.has(y.id)?1:0)-(achSessionNew.has(x.id)?1:0)||y.date.localeCompare(x.date));
    let locked=a.items.filter(x=>x.status==='Закрито'),hidden=a.items.filter(x=>x.status==='Приховано').length;
    body='<div class="achsummary"><div class="row"><div><small class="block">Відкрито досягнень</small><b>'+st.earned+' / '+st.total+'</b></div><div class="achmedal" style="--rarity:var(--accent)">'+achievementIcon()+'</div></div><div class="bar"><i style="width:'+100*st.earned/st.total+'%"></i></div><small>Колекція · '+(st.total-st.earned)+' ще закрито</small></div><h3 class="achsection">Отримані · '+earned.length+'</h3><div class="achlist">'+(earned.length?earned.map(achievementCard).join(''):'<p class="muted">Ще немає відкритих нагород.</p>')+'</div>'+(locked.length?'<h3 class="achsection">Закриті · '+locked.length+'</h3><div class="achlist">'+locked.map(achievementCard).join('')+'</div>':'')+(hidden?'<h3 class="achsection">Приховані</h3><div class="achhidden">'+achievementIcon(true)+'<span>'+hidden+' секретних досягнень. Назви й умови розкриються після отримання.</span></div>':'');
  }
  el.innerHTML='<header class="achdialoghead"><h2 id="achTitle">Досягнення</h2><button type="button" class="iconbtn" aria-label="Закрити" onclick="closeAchievements()">'+uiIcon('close')+'</button></header><div class="achdialogbody">'+profileBadge()+body+'<div class="achimport"><small>Колекція зберігається локально та входить у резервну копію. Частина нагород визначається за наявними записами; решта оновлюється з файлу таблиці.</small><button type="button" class="primary" onclick="$(\'achFile\').click()">'+(a?'Оновити колекцію з JSON':'Імпортувати колекцію')+'</button><input type="file" id="achFile" hidden accept=".json,application/json" onchange="importAchievements(this)"></div></div>';
  el.scrollTop=scroll;
}
function viewAchievementInbox(){
  let a=achievementState();achSessionNew=new Set(a?.unread||[]);
  renderAchievementDialog();
  if(a?.unread.length){a.unread=[];save();updateAchievementUI()}
}
function openAchievements(){clearTimeout(rewardTimer);if($('rewardBanner'))$('rewardBanner').innerHTML='';let el=$('achDialog');evaluateAchievements();if(useCats())showCats();else viewAchievementInbox();if(!el.open){if(typeof el.showModal==='function')el.showModal();else el.setAttribute('open','')}updateAchievementUI()}
function closeAchievements(){let el=$('achDialog');if(typeof el.close==='function')el.close();else el.removeAttribute('open')}
async function importAchievements(el){
  try{
    if(!el.files?.[0])return;
    let data=JSON.parse(await el.files[0].text()),items=validatedAchievements(data),old=achievementState();
    s.achievements=mergeAchievements(items,old);evaluateAchievements();save();viewAchievementInbox();updateAchievementUI();
  }catch(e){alert('Не вдалося імпортувати досягнення: '+e.message);el.value=''}
}

// This milestone belongs to the profile, independently of the active collection.
function profileBadge(){
  if(!s.onboarded)return '';
  return `<button class="profile-badge" onclick="showProfileAward(true)">
    ${uiIcon('trophy')}<span><small>ПЕРШЕ ДОСЯГНЕННЯ</small><b>Профіль створено</b></span>${uiIcon('chevron')}
  </button>`;
}
function showProfileAward(replay=false){
  const dialog=$('achDialog');
  const kitten=useCats();
  const rays=Array.from({length:16},(_,i)=>`<i style="--angle:${i*22.5}deg;--delay:${i%4*45}ms"></i>`).join('');
  dialog.innerHTML=`<section class="award-screen">
    <button class="iconbtn award-close" aria-label="Закрити" onclick="closeAchievements()">${uiIcon('close')}</button>
    <div class="award-kicker">${uiIcon('trophy')} ПЕРШЕ ДОСЯГНЕННЯ</div>
    <div class="award-orbit" aria-hidden="true">${rays}<div class="award-art">${kitten?catArt('pixel'):uiIcon('trophy')}</div></div>
    <h2 id="achTitle">Профіль створено!</h2>
    <p>${kitten?'Піксель тепер у твоїй команді.':'Твій щоденник готовий.'}</p>
    ${kitten?'<div class="award-quote">«Я вже тут. Де моя коробка?»</div>':''}
    <button class="primary wide" onclick="openAchievements()">${replay?'До колекції':'Відкрити колекцію'} →</button>
    <button class="wide subtle" onclick="closeAchievements()">До щоденника</button>
  </section>`;
  dialog.scrollTop=0;
  if(!dialog.open){if(typeof dialog.showModal==='function')dialog.showModal();else dialog.setAttribute('open','')}
  dialog.querySelector('.primary')?.focus?.();
}
let rewardTimer;
function awardBanner(id){
  const cat=cats.find(x=>x[0]===id);
  const el=$('rewardBanner');
  if(!el||!cat||$('achDialog')?.open)return;
  clearTimeout(rewardTimer);
  el.innerHTML=`<button onclick="openAchievements()">${catArt(id)}<span><small>НОВЕ ДОСЯГНЕННЯ</small><b>${cat[1]} у команді!</b></span>${uiIcon('chevron')}</button>`;
  rewardTimer=setTimeout(()=>el.innerHTML='',4400);
}
