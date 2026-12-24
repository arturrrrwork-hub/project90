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
  x.onboarded=true;
  x.nickname=String(x.nickname||'').slice(0,32);
  return x;
}
function exportJournal(){
  return JSON.stringify({...s,backupVersion:1},null,2);
}
async function backup(share=false){
  const file=new File([exportJournal()],'PROJECT90-Beta-'+day()+'.json',{type:'application/json'});
  if(share&&navigator.canShare?.({files:[file]})){
    try{await navigator.share({files:[file]});return}catch(e){if(e.name==='AbortError')return}
  }
  const a=document.createElement('a');
  a.href=URL.createObjectURL(file);a.download=file.name;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
}
async function restore(el){
  const file=el.files[0];if(!file)return;
  el.value='';
  let next;
  try{next=checkedJournal(await file.text())}catch{alert('Файл пошкоджений або має невідомий формат. Журнал не змінено.');return}
  if(draft.length||pendingPid){alert('Спочатку збережи чернетку.');return}
  if(!confirm('Замінити дані Beta? Їжа · '+next.food.length+', вода · '+next.water.length+', вага · '+next.weights.length+'. Використовуй лише власну копію.'))return;
  const old=s;s=next;
  document.body.inert=true;
  if(!save()||!(await lastWrite)){s=old;document.body.inert=false;return}
  location.reload();
}
