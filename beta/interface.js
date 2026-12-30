function render(){if(!s.onboarded)return welcome();$("nav").hidden=false;migrateProfileSettings();if(hideNutrition())portionMode='g';document.body.classList.toggle('journal-mode',hideNutrition());evaluateAchievements();let t=totals(date);$('nav').innerHTML=[[0,'Сьогодні'],[1,'Їжа'],[3,'Статистика'],[5,'Меню']].filter(([i])=>s.tracking.food||i===0||i===3||i===5).map(([i,n])=>'<button '+((tab===i||i===5&&[2,4].includes(tab))?'class="active" aria-current="page"':'')+' onclick="go('+i+')">'+uiIcon(['home','food','box','chart','stock','settings'][i])+'<span>'+n+'</span>'+(i===1&&draft.length?'<i class="navcount">'+draft.length+'</i>':'')+'</button>').join('');$('nav').style.gridTemplateColumns='repeat('+(s.tracking.food?4:3)+',minmax(0,1fr))';let h=headerHTML()+('<div id="achNotice" aria-live="polite">'+achievementNoticeHTML()+'</div>');if(tab===0||tab===1)h+=dayStrip();
if(!hideNutrition()&&[0,1,3].includes(tab)){let f=s.food.filter(x=>tab===3||x.date===date);if(f.some(x=>x.noNutrition))h+='<p class="card">Підсумки КБЖВ неповні. Є записи без підтверджених даних.</p>';else if(f.some(x=>x.estimatedPortion||x.nutritionEstimate))h+='<small class="block">Підсумки орієнтовні, якщо порції або КБЖВ були оцінені.</small>';}
if(tab===0)h+=homeSections(t)+copyReminder();if(tab===1)h+=(hideNutrition()?'':'<details class="card compact"><summary>КБЖВ з урахуванням страви</summary><div class="forecast" id="forecast">'+forecastHTML()+'</div></details>')+recipePanel()+mealPanel();if(tab===2){h+=`<button class="primary wide" onclick="productDialog()">${uiIcon('plus')} Новий продукт</button><div class="sectiontitle"><h2>Каталог</h2><small id="catalogCount">${s.products.length} прод.</small></div><div class="searchwrap">${uiIcon('search')}<input id="catalogSearch" placeholder="Пошук продукту" oninput="filterCatalog()"></div>${lookupButton('catalog')}<select id="catalogCategory" onchange="filterCatalog()">${categoryOptions()}</select>${sortedProducts().map(p=>`<div class="card product" data-category="${esc(productCategory(p))}" data-name="${esc(normalizedSearch([p.name,p.aliases||'',p.restaurant||''].join(' ')))}" data-code="${esc(p.offCode||'')}"><div class="producthead"><div class="foodicon">${uiIcon(foodIcon(p))}</div><div><b>${esc(p.name)}</b><small class="block">${esc(productCategory(p))}${defaultHuman(p)?' · '+esc(defaultHuman(p).label):''}</small></div><span class="productkcal">${p.noNutrition?'Немає даних':(p.nutritionEstimate?'≈ ':'')+fmt(p.k)+'<small>ккал</small>'}</span></div><div class="macrochips" ${p.noNutrition?'hidden':''}><span class="protein">Б ${fmt(p.p)}</span><span class="fat">Ж ${fmt(p.f)}</span><span class="carbs">В ${fmt(p.c)}</span><small>на 100 ${esc(p.unit||'г')}</small></div><div class="row productactions"><button onclick="productDialog('${p.id}')">${uiIcon('edit')} Редагувати</button><button class="danger" onclick="window.remove('products','${p.id}')">Видалити</button></div></div>`).join('')}`};if(tab===4)h+=stockPanel();if(tab===3){h+=personalStats()}if(tab===5)h+=menuHTML();$('app').innerHTML=h;if(tab===1){$('portionMode').value=portionMode;portionRefresh();if(pickerOpen)filterMealProducts(mealQuery)}if(tab===2){$('catalogSearch').value=catalogQuery;$('catalogCategory').value=catalogFilter;filterCatalog()}updateSyncPill()}

function go(i){if(i===3)catEvent("stats");let changed=tab!==i;tab=i;edit=null;pickerOpen=false;mealQuery='';if(changed){catalogQuery='';catalogFilter='';stockEdit=null;stockQuery='';mealBrand=''}render();if(changed){scrollTo(0,0);try{if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)$('app').animate([{opacity:.72,transform:'translateY(5px)'},{opacity:1,transform:'translateY(0)'}],{duration:160,easing:'ease-out'})}catch{}}}

function preview(){let p=s.products.find(x=>x.id===$('product').value),g=+$('grams').value;$('preview').textContent=p&&g>0?['k','p','f','c'].map(k=>`${labels[k]} ${fmt(nutritionAmount(p,k,g))} ${units[k]}`).join(' · '):''}

function addFood(e){e.preventDefault();let p=s.products.find(x=>x.id===$('product').value),g=+$('grams').value;if(!p||g<=0)return;let x={id:uid(),name:p.name,g,date,time:$('clock').value};['k','p','f','c'].forEach(k=>x[k]=nutritionAmount(p,k,g));s.food.push(x);save();render();}

function water(ml){s.water.push({id:uid(),date,time:stamp(),actualDate:actualFor(date,stamp()),actualTime:stamp(),ml});let ok=save();render();if(ok)notify('+'+ml+' мл води');}

function undoWater(){let x=s.water.filter(x=>x.date===date).pop();if(x)remove('water',x.id)}

function remove(k,id){if(!confirm('Видалити запис?'))return;if(k==='food')undoStockDebit(id);s[k]=s[k].filter(x=>x.id!==id);save();render();}

function goals(e){e.preventDefault();if(!goalsAllowed())return;let f=new FormData(e.target);for(let k of Object.keys(labels).filter(isTracked)){let v=+f.get(k);if(v<=0){alert('Цілі мають бути більші за нуль');return}}for(let k of Object.keys(labels).filter(isTracked))s.goals[k]=+f.get(k);save();render()}

function uiIcon(name){let shapes={dumbbell:'<path d="M3 9v6M7 6v12M17 6v12M21 9v6M7 12h10M3 12h4M17 12h4"/>',moon:'<path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11z"/>',steps:'<ellipse cx="8" cy="7" rx="3" ry="4"/><path d="M6 14h4M5 11l1 3M10 11v3"/><ellipse cx="16" cy="15" rx="3" ry="4"/><path d="M14 22h4"/>',trophy:'<path d="M8 3h8v7a4 4 0 0 1-8 0zM8 5H3v3a4 4 0 0 0 5 4M16 5h5v3a4 4 0 0 1-5 4M12 14v5M7 21h10M8 19h8"/>',lock:'<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',stock:'<path d="M3 8h18v13H3zM2 3h20v5H2zM9 12h6M9 16h6"/>',home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',food:'<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M19 3c-3 0-5 3-5 7v3h5m0-10v18"/>',box:'<path d="m12 3 9 4.5v9L12 21l-9-4.5v-9L12 3zM3 7.5l9 4.5 9-4.5M12 12v9M7.5 5.25l9 4.5"/>',chart:'<path d="M4 20V4M4 20h16M8 16v-4M13 16V7M18 16V3"/>',water:'<path d="M12 3c-2 3-7 8-7 12a7 7 0 0 0 14 0c0-4-5-9-7-12zM8 15a4 4 0 0 0 4 4"/>',coffee:'<path d="M3 8h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 9h2a3 3 0 1 1 0 6h-2M2 22h19M7 3v2M12 2v3"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m5 12 5 5L20 7"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',edit:'<path d="m14 5 5 5M4 20l5-1 12-12-5-5L4 14z"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',chevron:'<path d="m9 18 6-6-6-6"/>',left:'<path d="m15 18-6-6 6-6"/>',calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4M17 3v4M3 10h18"/>',weight:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 11a4 4 0 0 1 8 0M12 11l2-2"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',egg:'<path d="M12 3c-4 0-8 8-8 12a8 8 0 0 0 16 0c0-4-4-12-8-12z"/>',leaf:'<path d="M5 19C2 8 10 4 21 3c0 11-4 19-15 16M3 21l13-13"/>',bowl:'<path d="M3 11h18c0 6-4 9-9 9s-9-3-9-9zM8 3c-2 2 2 3 0 6M14 3c-2 2 2 3 0 6"/>'};return '<svg class="uiicon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(shapes[name]||shapes.food)+'</svg>'}
function foodIcon(p){let n=norm(p.name);if(/кава|капуч|флет|coffee|jacobs|starbucks/.test(n))return 'coffee';if(p.unit==='мл')return 'water';if(/яйц/.test(n))return 'egg';if(/овоч|яблу|банан|моркв|капуст|огір|апельс/.test(n))return 'leaf';if(/мівіна|рис|вівсян|макарон|гречк|булгур|борщ/.test(n))return 'bowl';return 'food'}
function updateSyncPill(){
 const pill=$('syncPill');
 if(!pill)return;
 pill.className='syncpill '+(offlineReady?'online':'pending');
 pill.textContent=navigator.onLine?'На пристрої':'Офлайн';
 pill.title=offlineStatus;
}
function headerHTML(){let title=['Сьогодні','Харчування','Каталог','Статистика','Запаси','Меню'][tab],st=achievementStats();return '<header class="topbar achhead"><div class="brand"><span class="brandmark" aria-hidden="true">▰</span> PROJECT<span>90</span><small>4.3.1 β</small></div><h1>'+title+'</h1>'+('<button id="achButton" class="achbutton '+(st.unread?'achnew':'')+'" aria-label="Досягнення'+(st.unread?', нових: '+st.unread:'')+'" onclick="openAchievements()">'+achievementButtonHTML()+'</button>')+'<button id="syncPill" class="syncpill" onclick="showCopies()"></button></header>'}
function dayStrip(){let current=foodDay(),isCurrent=date===current;return '<div class="daystrip"><button class="iconbtn" aria-label="Попередній день" onclick="chooseDate(shiftDay(date,-1))">'+uiIcon('left')+'</button><label class="daydate"><small>'+(isCurrent?'Сьогодні':'Історія')+'</small><input aria-label="Харчовий день" type="date" value="'+esc(date)+'" onchange="chooseDate(this.value)"></label><button class="iconbtn" aria-label="Наступний день" onclick="chooseDate(shiftDay(date,1))" '+(date>=current?'disabled':'')+'>'+uiIcon('chevron')+'</button></div>'+(!isCurrent?'<button class="todaylink" onclick="chooseDate(foodDay())">Повернутися до поточного дня</button>':'')+(tab===0&&current!==localParts().date?'<button class="todaylink" onclick="newDay()">Почати новий день</button>':'')}
function macroTile(k,v){let g=s.goals[k],pct=Math.min(100,Math.max(0,v/g*100)),cl={p:'protein',f:'fat',c:'carbs'}[k];return '<div class="macrotile '+cl+'"><small>'+labels[k]+'</small><b>'+fmt(v)+'<small> г</small></b><div class="bar"><i style="width:'+pct+'%"></i></div><small>з '+g+' г</small></div>'}
function dashboardHTML(t){let goal=s.goals.k,pct=Math.min(100,Math.max(0,t.k/goal*100)),w=s.goals.w,wp=Math.min(100,Math.max(0,t.w/w*100));let last=dailyWeights().at(-1);let ring='<div class="calring" style="--progress:'+pct+'%"><div class="ringinside"><small>Виконано</small><b>'+Math.round(t.k/goal*100)+'%</b></div></div>';return '<section class="card hero"><div class="sectiontitle"><small class="eyebrow">Енергія дня</small><small>Ціль '+goal+' ккал</small></div><div class="energyrow"><div><div class="big">'+fmt(t.k)+' <small>ккал</small></div><p class="remaining">'+(t.k>goal?'Понад орієнтир '+fmt(t.k-goal):'Залишилось '+fmt(goal-t.k))+' ккал</p></div>'+ring+'</div><div class="macrogrid">'+['p','f','c'].map(k=>macroTile(k,t[k])).join('')+'</div><button class="primary wide" onclick="go(1)">'+uiIcon('plus')+' Додати їжу</button></section>'+(s.tracking.water?'<section class="card watercard"><div class="sectiontitle"><h2>'+uiIcon('water')+' Вода</h2><small>Чиста вода</small></div><div class="waterrow"><div><div class="waternum">'+fmt(t.w)+' <small>/ '+w+' мл</small></div><div class="bar"><i style="width:'+wp+'%"></i></div><small>'+ (t.w>=w?'Ціль досягнута':'Залишилось '+fmt(w-t.w)+' мл')+'</small></div><button class="wateradd" onclick="water(250)">'+uiIcon('plus')+' 250 мл</button></div><button class="subtle" onclick="undoWater()">Скасувати останню</button></section>':'')+(s.tracking.weight?'<button class="card weighttile" onclick="openWeight()"><div class="foodicon">'+uiIcon('weight')+'</div><div><small>Остання вага</small><b>'+ (last?fmt(last.kg)+' кг':'Не записано')+'</b></div><span><small>'+goalWeightLabel()+'</small>'+uiIcon('chevron')+'</span></button>':'')}
function daySettingsHTML(){
 const fields=Object.keys(labels).filter(isTracked).map(k=>field(k,s.goals[k])).join('');
 const targets=goalsAllowed()&&fields?'<h2>Денні цілі</h2><form onsubmit="goals(event)">'+fields+'<button class="primary wide">Зберегти цілі</button></form>':'';
 return '<details class="card settings"><summary>'+uiIcon('settings')+' Профіль і налаштування</summary>'+profileForm(false)+targets+'</details>';
}
function notify(message){let el=$('toast');if(!el)return;clearTimeout(toastTimer);el.innerHTML=uiIcon('check')+'<span>'+esc(message)+'</span>';el.classList.add('visible');toastTimer=setTimeout(()=>el.classList.remove('visible'),2200)}
function markPortion(){let el=$('portionQuick');if(!el)return;el.querySelectorAll('button[data-amount]').forEach(b=>{let active=!!pendingAmount&&b.dataset.label===pendingAmount&&Number(b.dataset.amount)===Number(pendingGrams);b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))})}

function homeSections(t){
  const flags=s.tracking;
  let html='';
  if(!hideNutrition())html=dashboardHTML(t);
  else{
    const [food,waterCard]=simpleDashboard(t).split('</section>');
    if(flags.food)html+=food+'</section>';
    if(flags.water)html+=waterCard+'</section>';
    if(flags.weight){
      const last=dailyWeights().at(-1);
      html+='<button class="wide card" onclick="openWeight()">Вага · '+(last?fmt(last.kg)+' кг':'Додати запис')+'</button>';
    }
  }
  if(flags.food){
    const groups=mealGroups().filter(g=>g[0].date===date);
    if(groups.length)html+=`<button class="latest card" onclick="go(1);$('historyDay').scrollIntoView()"><span><small>Останній прийом · ${esc(groups[0][0].time)}</small><b>${esc(groups[0].map(y=>y.name).join(', '))}</b></span>${uiIcon('chevron')}</button>`;
  }
  if(flags.training)html+=trainingPanel();
  if(!hideNutrition())html+=suggestPanel();
  if(flags.food&&(quickChoices().length||s.recipes?.length))html+=quickPanel();
  return t.w?html:html.replace('<button class="subtle" onclick="undoWater()">Скасувати останню</button>','');
}
function personalStats(){
  const flags=s.tracking;
  const sets=[flags.food?s.food:[],flags.water?s.water:[],flags.weight?s.weights:[],flags.training?s.workouts:[]];
  const dates=[...new Set(sets.flat().map(x=>x.date))].sort().reverse();
  const period=periodStats(statDays);
  let html=!hideNutrition()&&flags.water&&flags.weight?statsPanel():
    `<section class="card"><h2>Статистика</h2><div class="quickgrid">${[7,14,30].map(n=>`<button class="${statDays===n?'primary':''}" onclick="statDays=${n};render()">${n} днів</button>`).join('')}</div>
    ${Object.keys(trackers).map((k,i)=>flags[k]?`<p>${trackers[k]} · ${period.days.filter(x=>sets[i].some(v=>v.date===x.d)).length} з ${statDays} днів</p>`:'').join('')}
    ${!hideNutrition()?Object.keys(labels).filter(isTracked).map(k=>period.avg[k]==null?'':bar(k,period.avg[k])).join(''):''}</section>`;
  if(flags.weight)html+=`<div id="weightEntry" class="card"><h2>Вага тіла</h2>${weightForm()}${chart(s.weights)}${goalsAllowed()?'<details><summary>Ціль ваги</summary>'+weightGoalForm()+'</details>':''}</div>`;
  if(dates.length)html+='<h2>Історія</h2>';
  const weights=dailyWeights();
  return html+dates.slice(0,statDays).map(d=>{
    const a=totals(d),w=weights.find(x=>x.date===d);
    const rows=[];
    if(flags.food&&s.food.some(x=>x.date===d))rows.push(hideNutrition()?'Прийомів їжі · '+mealGroups().filter(g=>g[0].date===d).length:fmt(a.k)+' ккал · Б '+fmt(a.p)+' · Ж '+fmt(a.f)+' · В '+fmt(a.c));
    if(flags.water&&a.w)rows.push('Вода · '+fmt(a.w)+' мл');
    if(flags.weight&&w)rows.push('Вага · '+fmt(w.kg)+' кг');
    if(flags.training)for(const x of s.workouts.filter(x=>x.date===d))rows.push(esc(x.name)+' · '+x.minutes+' хв');
    return '<div class="card"><b>'+esc(d)+'</b><p>'+rows.join('<br>')+'</p></div>';
  }).join('');
}

function openWeight(){go(3);$('weightEntry')?.scrollIntoView()}
function menuHTML(){
 return (s.tracking.food?`<div class="menuTools"><button onclick="go(2)">${uiIcon('box')} Каталог</button><button onclick="go(4)">${uiIcon('stock')} Запаси</button></div><button class="wide primary" onclick="productDialog()">+ Новий продукт</button>${lookupButton('menu')}`:'')+
 '<button class="wide trophyLink" onclick="openAchievements()">'+achievementButtonHTML()+' Досягнення</button><details class="card appearance"><summary>'+uiIcon('settings')+' Оформлення <span class="current-scheme" data-current-scheme style="--swatch:'+schemes[activeScheme].data[0]+'">'+schemes[activeScheme].name+'</span></summary>'+themePicker(false)+'</details>'+daySettingsHTML()+lookupSettings()+copiesHTML()+transferPanel()
}
function productDialog(id,prefill=null,imported=false){
 const p=s.products.find(x=>x.id===id)||prefill||{},fromMeal=tab===1;
 const name=prefill?p.name||'':p.name||(fromMeal?mealQuery:tab===2?catalogQuery:'').trim();
 const unit=p.unit||(category(name)==='Напої'?'мл':'г');
 const box=document.createElement('dialog');
 box.id='newFood';box.setAttribute('aria-labelledby','newFoodTitle');
 const number=(key,label,val)=>`<label>${label}<input name="${key}" inputmode="decimal" autocomplete="off" placeholder="0" value="${esc(val??'')}"></label>`;
 const optional=!id||p.noNutrition;
 const fromOff=p.source==='openfoodfacts'&&!!lookupBarcode(p.offCode);
 const attribution=fromOff?'<small class="block lookupCredit">Дані <a href="https://world.openfoodfacts.org/product/'+esc(p.offCode)+'" target="_blank" rel="noopener noreferrer">Open Food Facts</a> · ODbL. Звір з упаковкою.</small>':'';
 const omitButton=optional&&imported?'<button type="button" class="subtle wide" id="skipNutrition">Пропустити КБЖВ</button>':'';
 box.innerHTML=`<form>
 <div class="sectiontitle"><h2 id="newFoodTitle">${id?'Редагувати продукт':imported?'Перевір продукт':'Новий продукт'}</h2><button type="button" aria-label="Закрити" onclick="this.closest('dialog').close()">${uiIcon('close')}</button></div>
 ${attribution}
 ${/^https:\/\//.test(p.sourceUrl||'')?'<small class="block"><a href="'+esc(p.sourceUrl)+'" target="_blank" rel="noopener noreferrer">Джерело меню</a>'+(!hideNutrition()&&p.noNutrition?' · КБЖВ не підтверджено':'')+'</small>':''}
 <label>Назва<input name="name" required placeholder="Наприклад, йогурт" value="${esc(name)}" ${name?'':'autofocus'}></label>
 <div class="unitRow"><label>Одиниця<select name="unit"><option>г</option><option ${unit==='мл'?'selected':''}>мл</option></select></label>
 <label>${imported&&p.portionName==='Упаковка'?'Упаковка · можна змінити':'Порція · за бажанням'}<input name="portionSize" placeholder="Наприклад, 150" inputmode="decimal" value="${esc(p.portionSize??'')}"></label></div>
 <details ${optional?'':'open'} class="labelInfo"><summary>З етикетки на 100 <span id="labelUnit">${unit}</span>${optional?' · за бажанням':''}</summary>
 <div class="pair">${['k','p','f','c'].map(k=>number(k,k==='k'?'Ккал':labels[k]+', г',p.noNutrition?'':p[k])).join('')}</div>
 <small>${imported?'Перевір, що значення відповідають саме 100 г або 100 мл продукту в упаковці. Заповни відсутні поля.':'Якщо на етикетці нуль, введи 0.'}</small></details>${omitButton}
 <details><summary>Категорія та інші порції</summary>
 <label>Штрихкод · за бажанням<input name="offCode" inputmode="numeric" autocomplete="off" value="${esc(p.offCode||'')}" placeholder="Цифри з етикетки"></label>
 <label>Категорія<input name="category" list="categories" value="${esc(p.category||'')}" placeholder="Визначити автоматично"></label>
 <datalist id="categories">${[...new Set(s.products.map(productCategory))].map(c=>'<option value="'+esc(c)+'">').join('')}</datalist>
 <label>Назва порції<input name="portionName" placeholder="Чашка, упаковка" value="${esc(p.portionName||'')}"></label>
 <label>Інші розміри через крапку з комою<input name="portionOptions" placeholder="100; 150; 200" value="${esc((p.portionOptions||[]).join('; '))}"></label></details>
 <div role="alert"></div><button class="primary wide">${fromMeal?'Зберегти й вибрати':'Зберегти продукт'}</button></form>`;
 document.body.append(box);box.onclose=()=>box.remove();box.showModal();
 const form=box.querySelector('form'),fields=form.elements,error=form.querySelector('[role=alert]');
 fields.unit.onchange=()=>$('labelUnit').textContent=fields.unit.value;
 if($('skipNutrition'))$('skipNutrition').onclick=()=>{for(const key of ['k','p','f','c'])fields.namedItem(key).value='';box.querySelector('.labelInfo').open=false};
 function fail(key,msg){
  const el=fields.namedItem(key);if(el.closest('details'))el.closest('details').open=true;
  el.focus();error.textContent=msg;
 }
 form.onsubmit=async e=>{
  e.preventDefault();const data=new FormData(form),get=k=>data.get(k).trim();
  const dec=v=>/^\d*([.,]\d+)?$/.test(v)&&v?Number(v.replace(',','.')):NaN;
  const item={...p,id:id||uid(),name:get('name'),unit:get('unit'),portionName:get('portionName')};
  if(!item.name)return fail('name','Введи назву продукту.');
  item.offCode=lookupBarcode(get('offCode'));
  if(get('offCode')&&!item.offCode)return fail('offCode','Введи 8, 12, 13 або 14 цифр.');
  if(!item.offCode)delete item.offCode;
  const existing=s.products.find(x=>x.id!==id&&(norm(x.name)===norm(item.name)||sameLookupCode(item.offCode,x.offCode)));
  if(existing){
   fail('name','Такий продукт уже є в каталозі.');
   const btn=document.createElement('button');btn.type='button';btn.textContent='Вибрати наявний';btn.onclick=()=>{box.close();lookupUseLocal(existing)};error.append(btn)
   return
  }
  item.category=get('category')||category(item.name);
  item.portionSize=get('portionSize')?dec(get('portionSize')):null;
  if(item.portionSize!==Number(p.portionSize)&&item.portionSize!==null){delete item.humanOptions;item.portionApprox=false}
  if(item.portionSize!==null&&!(item.portionSize>=0.1&&item.portionSize<=10000))return fail('portionSize','Введи порцію від 0,1 до 10 000.');
  item.portionOptions=[...new Set(get('portionOptions').split(/[;\s]+/).filter(Boolean).map(dec))];
  if(item.portionOptions.some(n=>!(n>0&&n<=10000)))return fail('portionOptions','Введи розміри через крапку з комою.');
  const keys=['k','p','f','c'];item.noNutrition=optional&&keys.every(k=>!get(k));
  for(const key of keys){
   const max=key==='k'?1000:100;
   item[key]=item.noNutrition?0:dec(get(key));
   if(!(item[key]>=0&&item[key]<=max))return fail(key,labels[key]+' — введи число від 0 до '+max+'.')
  }
  if(item.unit!==p.unit||item.portionSize!==Number(p.portionSize)||item.name!==p.name||keys.some(k=>item[k]!==p[k])){delete item.menuPortionNutrition;delete item.nutritionMenuNote;delete item.menuVariant}
  const old=s.products;s.products=id?old.map(x=>x.id===id?item:x):[...old,item];
  form.inert=true;
  if(!save()||!await lastWrite){s.products=old;form.inert=false;error.textContent='Не вдалося зберегти. Спробуй ще раз.';return}
  box.close();
  if(fromMeal){selectMealProduct(item.id);$('quantityArea').scrollIntoView({block:'nearest'});}
  else if(tab===4&&document.querySelector('#stockEditor [name=pid]')){
   const select=document.querySelector('#stockEditor [name=pid]');
   const qty=select.form.elements.qty,amount=qty.value;
   select.add(new Option(item.name,item.id,true,true));select.value=item.id;
   stockEditorProduct(select);qty.value=amount;qty.focus()
  }
  else {if(tab===2){catalogFilter='';catalogQuery=norm(item.name)}render();scrollTo(0,0);notify('Продукт збережено')}
 }
}
