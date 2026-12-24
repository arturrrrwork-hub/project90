// Built-in, device-local collection. No weight, calorie, quantity or streak goals.
const cats=[
 ['pixel','Піксель','Створи профіль','Я вже тут. Де моя коробка?','#ffa454','#cd592e'],
 ['paint','Неон','Зміни тему в налаштуваннях','Тепер шпалери пасують до моїх вусів.','#ff94ca','#b456e8'],
 ['scope','Лупа','Зазирни у статистику','За моїми підрахунками, час дрімати.','#80ddff','#367bbf'],
 ['mochi','Моті','Запиши першу страву','Я тільки понюхаю. Чесно.','#fff0d2','#bc8669'],
 ['drop','Крапля','Зроби запис про воду','Моя улюблена склянка завжди твоя.','#65f4dc','#189eac'],
 ['orbit','Орбіта','Записи у 3 різні дні','Три оберти навколо дивана. Політ нормальний.','#c5a2ff','#8261e6'],
 ['comet','Комета','Записи у 7 різних днів','Пробігти квартиру о третій ночі? Легко.','#ffcd57','#eb6435'],
 ['shadow','Тінь','Погладь кота тричі','Мур-р-р. Ти знаєш секретний пароль.','#8587ac','#4d456b'],
 ['royal','Корж','Збери решту котів','Тепер я офіційно головний на кухні.','#ffdb95','#c97938']
];
function catArt(id,locked=false){
  const [,,,,fur,mark]=cats.find(c=>c[0]===id)||cats[0];
  const motifs={
    pixel:'<path d="M9 10h2v4H9zm4 0h2v4h-2zm4 0h2v3h-2z"/>',
    paint:'<path d="M4 10h9v4h-2v4H4zM16 8h4v4h-4z"/>',
    scope:'<path d="M5 13h7v5H5zm11 0h7v5h-7z"/>',
    mochi:'<path d="M5 10h6v4H5zm13-1h5v7h-5z"/>',
    drop:'<path d="M7 17h3v4H7zm11 0h3v4h-3zM11 9h6v3h-6z"/>',
    orbit:'<path d="M12 9h4v2h2v2h-8v-2h2zM5 17h4v3H5zm14 0h4v3h-4z"/>',
    comet:'<path d="M5 9h14v2h-3v2h-3v2h-2v-3H5z"/>',
    shadow:'<path d="M5 9h18v8H5z"/>',
    royal:'<path d="M5 10h5v8H5zm13 0h5v8h-5z"/>'
  };
  const mask='<path d="M4 5h4v2h2v2h8V7h2V5h4v14h-2v2h-3v2H9v-2H6v-2H4z"/>';
  const prop={
    paint:'<path fill="#79ffbb" d="M18 5h2V3h2v2h2v2h-2v2h-2V7h-2z"/>',
    scope:'<path fill="none" stroke="#18162c" d="M6 13h6v5H6zm10 0h6v5h-6zm-4 2h4"/>',
    mochi:'<path fill="#ff737f" d="M6 21h5v2h2v-1h2v1h2v-2h5v5h-5v-1h-6v1H6z"/>',
    drop:'<path fill="#72deff" d="M13 1h2v3h2v4h-6V4h2z"/>',
    orbit:'<path fill="none" stroke="#fff195" d="M9 4h10v2H9z"/>',
    comet:'<path fill="#292038" d="M4 13h20v2h-2v3h-6v-3h-4v3H6v-3H4z"/><path fill="#fff" d="M7 14h2v1H7zm10 0h2v1h-2z"/>',
    shadow:'<path fill="#c6ff6a" d="M8 14h3v2H8zm9 0h3v2h-3z"/>',
    royal:'<path fill="#ffdc36" stroke="#9e570e" d="M8 3l4 2 2-4 2 4 4-2v6H8z"/>'
  };
  return `<svg class="cat-art" viewBox="0 0 28 28" shape-rendering="crispEdges" aria-hidden="true">
    <g fill="#191625" stroke="#191625" stroke-width="2">${mask}</g>
    <g fill="${locked?'var(--muted)':fur}">${mask}</g>
    ${locked?'<path fill="var(--bg)" d="M11 11h6v5h-2v2h-2v-4h2v-1h-4zm2 8h2v2h-2z"/>':
    `<path fill="#ff858d" d="M5 7h2v2H5zm16 0h2v2h-2z"/><g fill="${mark}">${motifs[id]}</g>
    <path fill="#191625" d="M8 14h2v3H8zm10 0h2v3h-2zM1 17h5v1H1zm21 0h5v1h-5z"/>
    <path fill="#fff3db" d="M10 17h8v4h-8z"/><path fill="#412338" d="M13 17h2v2h-2zm-2 2h2v1h-2zm4 0h2v1h-2z"/>${prop[id]||''}`}
  </svg>`;
}
function useCats(){return hideNutrition()||!achievementState()}
function catList(){
  const unlocked=s.cats?.earned||{};
  return cats.filter(([id])=>unlocked[id]||(id!=='mochi'||s.tracking.food)&&(id!=='drop'||s.tracking.water));
}
function catStats(){
  const list=catList(),earned=list.filter(([id])=>s.cats?.earned?.[id]);
  return {total:list.length,earned:earned.length,unread:s.cats?.unread?.length||0};
}
function scanCats(event){
  if(!s.onboarded||!useCats())return [];
  const c=s.cats??={earned:{},unread:[],avatar:'pixel'};
  const days=new Set([...s.food,...s.water,...s.workouts].filter(x=>x.date<=day()).map(x=>x.date));
  const tests={pixel:true,paint:event==='theme',scope:event==='stats',mochi:s.food.length>0,drop:s.water.length>0,orbit:days.size>=3,comet:days.size>=7,shadow:event==='pet'};
  const found=[];
  for(const [id] of catList()){
    if(c.earned[id])continue;
    if(id==='royal'?catList().every(([k])=>k==='royal'||c.earned[k]):tests[id]){
      c.earned[id]=day();c.unread.push(id);found.push(id);
    }
  }
  if(found.length){
    save();
    if(event!=='pet'&&!found.includes('pixel'))awardBanner(found.at(-1));
  }
  return found;
}
function catEvent(event){
  if(scanCats(event).length)updateAchievementUI();
}
function catNotice(){
  const id=s.cats?.unread?.at(-1),cat=cats.find(x=>x[0]===id);
  if(!cat)return '';
  return `<button class="achnotice cat-notice" onclick="openAchievements()">${catArt(id)}<span><b>${id==='pixel'?'Твій перший кіт':'Новий кіт'} · ${cat[1]}</b><small>${cat[3]} Відкрити колекцію →</small></span></button>`;
}
let catSelected='pixel',pats=0,catNew=[];
function showCats(){
  catNew=[...s.cats.unread];
  catSelected=catNew.at(-1)||s.cats.avatar;
  pats=0;
  if(catNew.length){s.cats.unread=[];save()}
  renderCats();updateAchievementUI();
}
function selectCat(id){catSelected=id;pats=0;renderCats()}
function pinCat(){
  if(!s.cats.earned[catSelected])return;
  s.cats.avatar=catSelected;save();updateAchievementUI();renderCats();
}
function petCat(){
  if(!s.cats.earned[catSelected])return;
  pats++;
  if(pats===3&&scanCats('pet').length){
    catNew.push(...s.cats.unread);catSelected='shadow';s.cats.unread=[];save();renderCats();updateAchievementUI();
  }else if($('purr'))$('purr').textContent=['Мур!','Мур-р-р…','МУРРР ♥'][(pats-1)%3];
}
function renderCats(){
  const c=s.cats,st=catStats(),el=$('achDialog');
  const [id,name,hint,story]=cats.find(x=>x[0]===catSelected)||cats[0];
  const open=!!c.earned[id],secret=!open&&id==='shadow';
  const list=catList();
  el.innerHTML=`<header class="achdialoghead"><h2 id="achTitle">Котяча команда</h2><button class="iconbtn" aria-label="Закрити" onclick="closeAchievements()">${uiIcon('close')}</button></header>
   <div class="achdialogbody">${profileBadge()}<div class="cat-progress"><b>${st.earned} / ${st.total}</b><div class="bar"><i style="width:${100*st.earned/st.total}%"></i></div></div>
   <div class="cat-focus">
   <button class="cat-pet" aria-label="Погладити кота" onclick="petCat()" ${open?'':'disabled'}>${catArt(id,!open)}</button>
   <div><small>${open?(catNew.includes(id)?'НОВЕ':'ВІДКРИТО'):secret?'СЕКРЕТ':'ЯК ВІДКРИТИ'}</small>
   <h3>${secret?'???':name}</h3><p id="purr" aria-live="polite">${open?story:secret?'Підказка: коти люблять, коли їх гладять.':id==='royal'?'Збери всіх інших котів у своїй колекції.':hint}</p>
   ${open?`<button class="cat-pin" onclick="pinCat()" ${c.avatar===id?'disabled':''}>${c.avatar===id?'На головному екрані':'Обрати аватар'}</button>`:''}</div></div>
   <div class="cat-grid">${list.map(([k,n])=>`<button aria-pressed="${id===k}" onclick="selectCat('${k}')">${catArt(k,!c.earned[k])}<span>${k==='shadow'&&!c.earned[k]?'???':n}</span>${catNew.includes(k)?'<i></i>':''}</button>`).join('')}</div>
   <p class="muted cat-help">Натисни на силует, щоб побачити підказку. Дні з записами їжі, води або тренувань додаються навіть із перервами. Коти залишаються з тобою.</p>
   ${!hideNutrition()?'<button class="wide" onclick="renderAchievementDialog()">Імпортувати колекцію RPG</button>':''}</div>`;
  el.scrollTop=0;
}
