// One atomic snapshot per journal. A revision prevents stale tabs overwriting newer edits.
let db, revision=0, lastWrite=Promise.resolve(true), storeStatus='На пристрої', ready=false;
function storageMessage(message){
  storeStatus=message;
  if($('storeStatus')) $('storeStatus').textContent=message;
}
function snapshot(data){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('journal',data?'readwrite':'readonly');
    const store=tx.objectStore('journal');
    const read=store.get('current');
    let result,conflict=false;
    read.onsuccess=()=>{
      result=read.result;
      if(!data)return;
      if((result?.revision||0)!==revision){conflict=true;tx.abort();return}
      result={revision:revision+1,data};
      store.put(result,'current');
    };
    tx.onabort=()=>reject(Error(conflict?'conflict':'storage'));
    tx.oncomplete=()=>{revision=result?.revision||0;resolve(result?.data)};
  });
}
function save(){
  if(!ready)return false;
  s.changeId=uid();
  const data=structuredClone(s);
  storageMessage('Зберігаю…');
  const pending=lastWrite.then(async()=>{
    if(db)await snapshot(data);
    else localStorage.setItem(key,JSON.stringify(data));
    if(lastWrite===pending)storageMessage('Збережено на пристрої · '+new Date().toLocaleTimeString('uk-UA'));
    return true;
  }).catch(err=>{
    if(lastWrite===pending){
      storageMessage('Зміни не збережено');
      alert((err.message==='conflict'?'Журнал змінено в іншій вкладці. ':'Не вдалося записати зміни. ')+'Збережи копію JSON в розділі «Меню» та перезавантаж сторінку.');
    }
    return false;
  });
  lastWrite=pending;
  return true;
}
async function openJournal(){
  const marker=key+'-indexeddb';
  const migrated=localStorage.getItem(marker)==='1';
  try{
    db=await new Promise((resolve,reject)=>{
      const req=indexedDB.open('PROJECT90-beta',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('journal');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>resolve(req.result);
    });
  }catch{
    if(migrated)throw Error();
    storageMessage('Резервний режим · сховище браузера');
  }
  const current=db?await snapshot():null;
  if(current)s=current;
  else{
    if(migrated)throw Error();
    const previous=localStorage.getItem(key);
    if(previous!==null)s=JSON.parse(previous);
    if(db)await snapshot(s);
  }
  if(db&&!migrated)localStorage.setItem(marker,'1');
  s.settings={dayStart:'06:00',manualDay:'',manualStartedAt:'',...s.settings};
  migrateProfileSettings();date=mealDate=foodDay();
  ready=true;
}
