// Stable exports contain a plain journal. Beta also records a format version.
function checkedJournal(raw){
  const x=JSON.parse(raw,(k,v)=>{
    if(['__proto__','constructor','prototype'].includes(k))throw Error();
    if(/^(id|pid|mealId)$/i.test(k)&&v!=null&&!/^[a-zA-Z0-9._:-]*$/.test(String(v)))throw Error();
    if(typeof v==='string'&&/<[a-z!/]/i.test(v)&&!['name','nickname','condition'].includes(k))throw Error();
    return v;
  });
  const rows=list=>Array.isArray(list)&&list.every(v=>v&&typeof v==='object'&&!Array.isArray(v));
  const dayPattern=/^\d{4}-\d{2}-\d{2}$/;
  const num=n=>n!==''&&n!=null&&Number.isFinite(Number(n));
  if(!x||x.backupVersion!=null&&x.backupVersion!==1||
    !['products','food','water','weights'].every(k=>rows(x[k]))||
    !x.products.every(p=>typeof p.name==='string'&&p.id&&(!p.portionOptions||Array.isArray(p.portionOptions))&&['k','p','f','c'].every(k=>num(p[k])))||
    !['food','water','weights'].every(k=>x[k].every(v=>dayPattern.test(v.date)))||
    !x.food.every(v=>typeof v.name==='string')||
    !x.water.every(v=>num(v.ml))||!x.weights.every(v=>num(v.kg))||
    !Object.keys(labels).every(k=>Number.isFinite(x.goals?.[k])&&x.goals[k]>0)||
    (x.inventory!=null&&(!rows(x.inventory)||!x.inventory.every(v=>num(v.qty))))||
    (x.recipes!=null&&(!rows(x.recipes)||!x.recipes.every(r=>rows(r.items))))||
    (x.achievements!=null&&(!rows(x.achievements.items)||!Array.isArray(x.achievements.unread)))||
    (x.settings?.dayStart&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(x.settings.dayStart)))throw Error();
  delete x.settingsQueue;delete x.productQueue;
  if(x.workouts!=null&&(!rows(x.workouts)||!x.workouts.every(v=>dayPattern.test(v.date)&&typeof v.name==='string'&&Number.isInteger(v.minutes)&&v.minutes>0&&v.minutes<=1440&&typeof v.id==='string')))throw Error();
  if(x.tracking!=null&&(!Object.keys(trackers).every(k=>typeof x.tracking[k]==='boolean')||!Object.values(x.tracking).some(Boolean)))throw Error();
  if(x.profile!=null&&(typeof x.profile!=='object'||Array.isArray(x.profile)||typeof (x.profile.birth??'')!=='string'))throw Error();
  if(x.cats!=null){
    const c=x.cats,known=id=>cats.some(t=>t[0]===id);
    if(!c.earned||!known(c.avatar)||!c.earned[c.avatar]||!Array.isArray(c.unread)||
       !c.unread.every(id=>known(id)&&c.earned[id])||
       !Object.entries(c.earned).every(([id,d])=>known(id)&&dayPattern.test(d)))throw Error();
  }
  x.onboarded=true;
  x.nickname=String(x.nickname||'').slice(0,32);
  return x;
}
// The receipt stays on this device. Sharing a file alone is not proof of saving it.
const receiptKey=key+'-backup-receipt';
let pendingCopy=null;
function receipt(){
  try{return JSON.parse(localStorage.getItem(receiptKey))||null}catch{return null}
}
function recordCopy(info){
  try{localStorage.setItem(receiptKey,JSON.stringify(info))}
  catch{alert('Не вдалося записати дату копії. Перевір файл у сховищі.')}
  pendingCopy=null;
  render();
}
function copyTime(ts){
  return new Date(ts).toLocaleString('uk-UA',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'});
}
function snapshotId(){return s.changeId||'initial'}
function copySummary(data){
  return 'Їжа · '+data.food.length+'  /  Вода · '+data.water.length+'  /  Вага · '+data.weights.length+'  /  Тренування · '+(data.workouts||[]).length;
}
function copyState(){
  const last=receipt();
  const changed=!last||last.id!==snapshotId();
  return {last,changed,due:changed&&(!last||Date.now()-last.time>=7*86400000)};
}
function copyReminder(){
  if(![s.food,s.water,s.weights,s.workouts].some(list=>list?.length))return '';
  const {last,due}=copyState();
  if(!due&&!pendingCopy)return '';
  return `<button class="card wide copy-link" onclick="showCopies()">${pendingCopy?'Підтвердити збереження JSON':last?'Оновити копію журналу':'Зберегти першу копію журналу'} →</button>`;
}
function showCopies(){
  go(3);
  $('copies')?.scrollIntoView?.({block:'start'});
}
function copiesHTML(){
  const {last,changed}=copyState();
  const label=last?(last.verified?'Звірено з файлом':'Збереження підтверджено вручну')+' · '+copyTime(last.time):'Підтвердженої копії ще немає';
  return `<section id="copies" class="card copies">
    <h2>Копія журналу</h2>
    <p>${label}</p>
    ${last?'<small>'+esc(last.name)+'</small><p>'+(changed?'Після копіювання журнал змінився.':'Відтоді змін немає.')+'</p>':''}
    <small>У файлі будуть профіль, цілі, каталог, запаси, досягнення та всі збережені записи.</small>
    <p>${copySummary(s)}</p>
    <button class="wide primary" onclick="backup(true)">Зберегти копію JSON</button>
    <small>На iPhone вибери «Зберегти у Файли» та папку PROJECT90. Файл містить особисті дані без шифрування.</small>
    ${pendingCopy?`<div class="copy-confirm"><b>Файл уже у «Файлах»?</b><small>${esc(pendingCopy.name)}</small>
      <button onclick="recordCopy(pendingCopy)">Так, збережено</button>
      <button onclick="pendingCopy=null;render()">Ні</button></div>`:''}
    <label class="copy-check">Перевірити JSON без відновлення<input type="file" accept=".json,application/json" onchange="checkCopy(this)"></label>
    <details><summary>Відновити з файлу</summary>
      <small>Імпорт замінить журнал на цьому пристрої після підтвердження.</small>
      <input type="file" accept=".json,application/json" onchange="restore(this)"></details>
    <p data-offline role="status">${esc(offlineStatus)}</p>
    <small id="storeStatus" role="status">${esc(storeStatus)}</small>
    <small>Дані в браузері зберігаються автоматично. Файл оновлюється вручну. Якщо є зміни, через 7 днів на головній з’явиться нагадування.</small>
  </section>`;
}
function journalString(data){
  const {backupVersion,exportedAt,changeId,...journal}=data;
  return JSON.stringify(journal);
}
function exportJournal(){
  return JSON.stringify({...s,backupVersion:1,exportedAt:new Date().toISOString()},null,2);
}
async function backup(share=false){
  const d=new Date(),clock=[d.getHours(),d.getMinutes(),d.getSeconds()].map(v=>String(v).padStart(2,'0')).join('-');
  const name='PROJECT90-'+day()+'_'+clock+'.json';
  const file=new File([exportJournal()],name,{type:'application/json'});
  const info={id:snapshotId(),name,time:+d,verified:false};
  let shared=false;
  try{
    if(share&&navigator.canShare?.({files:[file]})){
      await navigator.share({files:[file]});shared=true;
    }
  }catch(e){if(e.name==='AbortError')return}
  if(!shared){
    const a=document.createElement('a');
    a.href=URL.createObjectURL(file);a.download=file.name;a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  pendingCopy=info;
  if(tab===3){render();$('copies')?.scrollIntoView?.({block:'start'})}
}
async function readCopy(el){
  const file=el.files[0];if(!file)return;
  el.value='';
  try{
    const raw=await file.text();
    const data=checkedJournal(raw);
    return {file,data,raw};
  }catch{alert('Не вдалося прочитати копію PROJECT 90. Журнал не змінено.')}
}
async function checkCopy(el){
  const result=await readCopy(el);if(!result)return;
  const {file,data,raw}=result;
  if(journalString(JSON.parse(raw))===journalString(s)){
    recordCopy({id:snapshotId(),name:file.name,time:Date.now(),verified:true});
    notify('Файл збігається з журналом');
  }else alert('Файл читається, але дані відрізняються. Журнал не змінено.\n'+copySummary(data));
}
async function restore(el){
  const result=await readCopy(el);if(!result)return;
  const {file,data:next}=result;
  if(draft.length||pendingPid){alert('Спочатку збережи чернетку.');return}
  const when=Number.isFinite(Date.parse(next.exportedAt))?' · '+copyTime(next.exportedAt):'';
  if(!confirm('Замінити журнал на пристрої?\n'+file.name+when+'\n'+copySummary(next)+'\nПоточні записи буде замінено. Використовуй лише власну копію.'))return;
  delete next.exportedAt;delete next.backupVersion;
  const old=s;s=next;
  document.body.inert=true;
  if(!save()||!(await lastWrite)){s=old;document.body.inert=false;return}
  pendingCopy=null;
  try{localStorage.setItem(receiptKey,JSON.stringify({name:file.name,id:snapshotId(),time:Date.now(),verified:true}))}catch{}
  location.reload();
}
