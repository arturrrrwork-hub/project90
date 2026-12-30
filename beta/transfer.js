// Stable and Beta share an origin in the same browser. Only read the journal,
// never the separate Stable sync token or any Google services.
function transferPanel(){
  return `<details class="card copies"><summary>Перенести зі старої версії</summary>
    <small>Додати записи зі Stable до цього журналу. Перед перенесенням ти побачиш підсумок.</small>
    <button class="primary wide" type="button" onclick="transferStable()">Знайти журнал на пристрої</button>
    <small>Інший браузер або телефон? У старій версії відкрий «Статистика» → «Експорт JSON», потім вибери файл тут.</small>
    <label class="copy-check">Вибрати JSON зі Stable<input type="file" accept=".json,application/json" onchange="transferStable(this)"></label>
  </details>`;
}

function mergeStable(current,source){
  if(source.backupVersion!=null||source.tracking||source.workouts)throw Error('beta');
  const first=!current.onboarded;
  const next=structuredClone(current);
  const added={food:0,water:0,weights:0,products:0,recipes:0,inventory:0,achievements:0};
  const sourceKeys=['food','water','weights'];
  if(first){
    next.products=[];
    next.quickCatalogVersion=0;
    next.goals=structuredClone(source.goals);
    next.weightGoal=source.weightGoal??null;
    next.settings={...next.settings,...source.settings};
    next.profileMode=source.profileMode==='adult'?'adult':'journal';
    delete next.tracking;
    next.onboarded=true;
  }
  for(const kind of sourceKeys){
    const ids=new Set(next[kind].map(row=>row.id).filter(Boolean));
    const days=new Set(next.weights.map(row=>row.date));
    const counts=new Map();
    const signature=row=>JSON.stringify([row.date,row.time||'',row.name,row.amount,row.g,row.ml,row.kg]);
    for(const row of next[kind])counts.set(signature(row),(counts.get(signature(row))||0)+1);
    for(const row of source[kind]){
      const sig=signature(row);
      const seen=counts.get(sig)||0;
      if(seen)counts.set(sig,seen-1);
      if((row.id?ids.has(row.id):seen>0)||(kind==='weights'&&days.has(row.date)))continue;
      const item={...row,id:row.id||uid()};
      delete item.sent;delete item.remote;
      next[kind].push(item);ids.add(item.id);added[kind]++;
    }
    next[kind].sort((a,b)=>(a.date+' '+(a.time||'')).localeCompare(b.date+' '+(b.time||'')));
  }
  const byName=new Map(next.products.map(p=>[norm(p.name),p]));
  const byId=new Map(next.products.map(p=>[p.id,p]));
  const aliases=new Map();
  for(const p of source.products){
    let target=byId.get(p.id)||byName.get(norm(p.name));
    if(!target){
      target={...p};next.products.push(target);byName.set(norm(p.name),target);
      byId.set(p.id,target);added.products++;
    }
    aliases.set(p.id,target.id);
  }
  const remap=item=>({...item,pid:aliases.get(item.pid)||byName.get(norm(item.name))?.id||item.pid});
  next.inventory??=[];next.recipes??=[];
  const copiedStock=new Set();
  for(const row of source.inventory||[]){
    const item=remap(row);
    if(next.inventory.some(x=>x.id===item.id||(item.pid&&x.pid===item.pid)||norm(x.name)===norm(item.name)))continue;
    next.inventory.push(item);copiedStock.add(item.id);added.inventory++;
  }
  for(const [id,debit] of Object.entries(source.stockDebits||{})){
    if(copiedStock.has(debit.stockId)&&next.food.some(x=>x.id===id)){
      next.stockDebits??={};next.stockDebits[id]??=debit;
    }
  }
  for(const r of source.recipes||[]){
    if(next.recipes.some(x=>x.id===r.id||norm(x.name)===norm(r.name)))continue;
    next.recipes.push({...r,items:r.items.map(remap)});added.recipes++;
  }
  if(source.achievements){
    const a=next.achievements??={items:[],unread:[]};
    for(const item of source.achievements.items){
      const old=a.items.find(x=>x.id===item.id);
      if(!old){a.items.push({...item});added.achievements++}
      else if(old.status!=='Отримано'&&item.status==='Отримано'){
        Object.assign(old,item);added.achievements++;
      }else continue;
      if(source.achievements.unread.includes(item.id)&&!a.unread.includes(item.id))a.unread.push(item.id);
    }
  }
  return {next,added,first};
}

async function transferStable(input){
  if(draft.length||pendingPid)return alert('Спочатку збережи чернетку їжі.');
  let raw;
  try{
    if(input){
      const file=input.files[0];input.value='';if(!file)return;
      raw=await file.text();
    }else raw=localStorage.getItem('project90-v1');
  }catch{return alert('Не вдалося прочитати журнал. Спробуй вибрати JSON зі Stable.')}
  if(!raw)return alert('У цьому браузері немає журналу Stable. У старій версії відкрий «Статистика» → «Експорт JSON» і вибери файл у Beta.');
  let plan;
  try{plan=mergeStable(s,checkedJournal(raw))}
  catch(e){return alert(e.message==='beta'?'Це копія Beta. Скористайся відновленням з файлу.':'Не вдалося прочитати журнал Stable. Дані не змінено.')}
  const {next,added:a,first}=plan;
  if(!first&&!Object.values(a).some(Boolean))return alert('Нових записів для перенесення немає.');
  const summary=[
    'Додати записи зі Stable?',
    'Їжа · '+a.food+'   Вода · '+a.water+'   Вага · '+a.weights,
    'Продукти · '+a.products+'   Страви · '+a.recipes,
    'Запаси · '+a.inventory+'   Досягнення · '+a.achievements,
    first?'Перенесемо також цілі й початок дня.':'Профіль і цілі Beta залишаться. За збігів зберігаємо дані Beta, зокрема вагу за той самий день.',
    'Старий журнал залишиться без змін.'
  ];
  if(!confirm(summary.join('\n')))return;
  const previous=s;
  document.body.inert=true;s=next;
  if(!save()||!(await lastWrite)){s=previous;document.body.inert=false;return}
  location.reload();
}
