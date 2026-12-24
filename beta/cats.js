// Built-in, device-local collection. No weight, calorie, quantity or streak goals.
const cats=[
 ['pixel','Піксель','Створи профіль','Я вже тут. Де моя коробка?'],
 ['paint','Неон','Зміни тему в налаштуваннях','Тепер шпалери пасують до моїх вусів.'],
 ['scope','Лупа','Зазирни у статистику','За моїми підрахунками, час дрімати.'],
 ['mochi','Моті','Запиши першу страву','Я тільки понюхаю. Чесно.'],
 ['drop','Крапля','Зроби запис про воду','Моя улюблена склянка завжди твоя.'],
 ['orbit','Орбіта','Записи у 3 різні дні','Три оберти навколо дивана. Політ нормальний.'],
 ['comet','Комета','Записи у 7 різних днів','Пробігти квартиру о третій ночі? Легко.'],
 ['shadow','Тінь','Погладь кота тричі','Мур-р-р. Ти знаєш секретний пароль.'],
 ['royal','Корж','Збери решту котів','Тепер я офіційно головний на кухні.']
];
function catArt(id,locked=false){
  // Two coat patterns on a shared 32-pixel grid. The fine grey rim keeps the ears
  // visible in dark themes without changing the fur when the palette changes.
  const tux=['paint','mochi','orbit','shadow'].includes(id);
  const black='#19191d',white='#fffefa';
  const path=(color,d)=>`<path fill="${color}" d="${d}"/>`;
  const edge='M4 4h3v1h2v2h2v2h10V7h2V5h2V4h3v12h1v7h-2v2h-3v2h-4v1h-8v-1H8v-2H5v-2H3v-7h1z';
  const start='<svg class="cat-art" viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true">';
  if(locked)return start+path('var(--muted)',edge)+path('var(--bg)','M12 12h8v6h-3v2h-2v-4h3v-2h-4v1h-2zm3 10h2v2h-2z')+'</svg>';
  const silhouette=`<path d="${edge}" fill="${black}" stroke="#858589" stroke-width="2"/>`+path(black,edge);
  const ears=path('#454549','M5 6h2v2h2v2h1v2H7v2H5zm22 0h-2v2h-2v2h-1v2h3v2h2z')+
    path('#bc8f92','M6 9h1v1h1v1H6zm20 0h-1v1h-1v1h2z');
  const coat=path(white,tux
    ?'M15 12h2v2h1v3h1v2h2v1h4v-1h3v3h-2v2h-3v2h-4v1h-6v-1H9v-2H6v-2H4v-2h6v-1h3v-3h1v-2h1z'
    :'M11 10h10v1h2v2h2v1h2v3h1v5h-2v2h-3v2h-4v1h-6v-1H9v-2H6v-2H4v-5h1v-3h2v-1h2v-2h2z')+
    path('#dedee0','M6 23h3v1h3v1h8v-1h3v-1h3v1h-3v2h-4v1h-6v-1H9v-2H6z');
  const nose=path('#f29399','M14 20h4v2h-1v1h-2v-1h-1z')+
    (tux?'':path(black,'M17 19h2v3h-2z'))+
    path('#525056','M13 23h2v1h-2zm4 0h2v1h-2z');
  const whiskers=path('#85858b','M1 20h6v1H1zm24 0h6v1h-6zM0 23h4v1H0zm28 0h4v1h-4z');
  const eye=(x,blink)=>`<g transform="translate(${x} 16)">`+(blink?
    path(tux?white:black,'M0 1h1V0h3v1h1v1H3V1H2v1H0z'):
    path(tux?'#b9d994':'#494346','M0 0h5v2H4v1H1V2H0z')+
    path('#07080a','M1 0h3v2H3v1H1z')+path(white,'M1 0h1v1H1z'))+'</g>';
  const eyes=eye(8,id==='drop'||id==='mochi')+eye(19,id==='paint'||id==='mochi');
  const props={
    paint:path('#ff62be','M21 5h2V2h2v3h3v2h-3v3h-2V7h-3V5z')+path(white,'M23 5h2v2h-2z'),
    scope:'<path d="M7 15h7v5H7zm11 0h7v5h-7zm-4 2h4" fill="none" stroke="#285266"/>',
    mochi:path('#ee526c','M8 25h3v1h3v1h4v-1h3v-1h3v6h-3v-1h-3v-1h-4v1h-3v1H8z')+path('#ffb6a8','M15 27h2v2h-2z'),
    drop:path('#3cbce6','M15 3h2v2h1v2h1v3h-1v1h-4v-1h-1V7h1V5h1z')+path(white,'M14 8h1v2h-1z'),
    orbit:'<path fill="none" stroke="#ffda59" stroke-width="2" d="M10 4h12v3H10z"/>',
    comet:path(black,'M5 15h22v2h-2v2h-1v1h-6v-1h-1v-2h-2v2h-1v1H8v-1H7v-2H5z')+path('#94e8ff','M9 16h3v1h-2v1H9zm10 0h3v1h-2v1h-1z'),
    shadow:path('#d5ff9b','M13 3h3v1h-2v3h3V6h1v2h-5V7h-1V4h1z'),
    royal:path('#e39a19','M10 4h2v2h2V4h1V2h2v2h1v2h2V4h2v7H10z')+path('#ffe15a','M11 6h1v1h3V5h2v2h3V6h1v4H11z')+path('#ed4654','M15 8h2v2h-2z')
  };
  return start+silhouette+ears+coat+eyes+nose+whiskers+(props[id]||'')+'</svg>';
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
