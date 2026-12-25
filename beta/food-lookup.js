// Experimental, read-only adapter for Open Food Facts. The journal never leaves the device.
// Data: Open Food Facts contributors (ODbL); product photos: CC BY-SA.
const lookupKey='project90-beta-off-search';
const lookupOrigin='https://world.openfoodfacts.org';
const lookupFields='code,product_name,product_name_uk,product_name_en,brands,quantity,product_quantity,product_quantity_unit,serving_size,nutriments,nutrition_data_per,image_front_small_url';
const lookupCache=new Map(),lookupTimes=[];
let lookupOn=true;
try{lookupOn=localStorage.getItem(lookupKey)!=='off'}catch{}
function lookupToggle(on){
 lookupOn=!!on;
 try{localStorage.setItem(lookupKey,on?'on':'off')}catch{}
 render();
}
function lookupButton(source=''){
 return lookupOn?'<button type="button" class="lookupButton" onclick="openFoodLookup(\''+source+'\')">'+uiIcon('search')+' Знайти в інтернеті</button>':'';
}
function lookupSettings(){
 return '<details class="card"><summary>Пошук продуктів онлайн · тест</summary><label class="track"><input type="checkbox" '+(lookupOn?'checked':'')+' onchange="lookupToggle(this.checked)"> Увімкнути Open Food Facts</label><small>Пошук передає лише назву або штрихкод у відкриту базу. Обрані продукти залишаються в каталозі на цьому пристрої.</small><p class="muted"><a href="https://world.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">Open Food Facts</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL</a>. Фото CC BY-SA.</p></details>';
}
function lookupText(v,max=160){return typeof v==='string'?v.replace(/[<>\u0000-\u001f]/g,' ').replace(/\s+/g,' ').trim().slice(0,max):''}
function lookupBarcode(v){
 const str=String(v??'').replace(/[\s-]/g,'');
 return /^(\d{8}|\d{12,14})$/.test(str)?str:'';
}
function lookupSize(str){
 // Only explicit single metric amounts. Never guess "2 x 100 g", cups, pieces, etc.
 const m=String(str??'').trim().match(/^(\d+(?:[.,]\d+)?)\s*(kg|кг|g|г|ml|мл|l|л)$/i);
 if(!m)return null;
 const u=m[2].toLowerCase(),n=Number(m[1].replace(',','.'))*(/^(kg|кг|l|л)$/.test(u)?1000:1);
 return n>=0.1&&n<=10000?{amount:n,unit:/^(ml|мл|l|л)$/.test(u)?'мл':'г'}:null;
}
function lookupNumber(value,max){
 if(typeof value==='string'&&!/^\d+(?:[.,]\d+)?$/.test(value.trim()))return null;
 if(typeof value!=='string'&&typeof value!=='number')return null;
 const n=Number(String(value).replace(',','.'));
 return Number.isFinite(n)&&n>=0&&n<=max?n:null;
}
function lookupImage(v){
 try{
  const url=new URL(v);
  return url.protocol==='https:'&&url.hostname==='images.openfoodfacts.org'?url.href:'';
 }catch{return ''}
}
function lookupNormalize(raw){
 if(!raw||typeof raw!=='object')return null;
 const code=lookupBarcode(raw.code);
 if(!code)return null;
 const title=lookupText(raw.product_name_uk)||lookupText(raw.product_name)||lookupText(raw.product_name_en);
 if(!title)return null;
 const brand=lookupText(raw.brands,100).split(',')[0].trim();
 const quantity=lookupText(raw.quantity,70);
 const pack=lookupSize(quantity)||lookupSize(String(raw.product_quantity??'')+' '+String(raw.product_quantity_unit??''));
 const serving=lookupSize(raw.serving_size);
 const unit=pack?.unit||serving?.unit||'г';
 // OFF uses the "_100g" suffix for the standard 100 g/100 ml fields.
 // Use the unprepared/as-sold values only; don't substitute prepared or per-serving values.
 const nutrients=raw.nutriments&&typeof raw.nutriments==='object'?raw.nutriments:{};
 const vals={k:lookupNumber(nutrients['energy-kcal_100g'],1000),p:lookupNumber(nutrients.proteins_100g,100),f:lookupNumber(nutrients.fat_100g,100),c:lookupNumber(nutrients.carbohydrates_100g,100)};
 if(vals.k===null){const kj=lookupNumber(nutrients['energy-kj_100g'],4184);if(kj!==null)vals.k=Math.round(kj/4.184*10)/10}
 const portion=serving?.unit===unit?serving:null;
 const prefix=brand&&!norm(title).includes(norm(brand))?brand+' ':'';
 const name=(prefix+title+(quantity&&!norm(title).includes(norm(quantity))?' · '+quantity:'')).slice(0,240);
 const packSize=pack?.unit===unit?pack.amount:null;
 return {code,name,brand,quantity,unit,...vals,portionSize:portion?.amount??packSize,portionName:portion?'Порція':packSize?'Упаковка':'',portionOptions:packSize?[packSize]:[],image:lookupImage(raw.image_front_small_url),complete:Object.values(vals).every(v=>v!==null)};
}
function sameLookupCode(a,b){
 a=lookupBarcode(a);b=lookupBarcode(b);
 if(!a||!b)return false;
 return a===b||a.length>=12&&b.length>=12&&a.padStart(14,'0')===b.padStart(14,'0');
}
function lookupLocal(code){return s.products.find(p=>sameLookupCode(p.offCode,code))}
// Source: Open Food Facts contributors, ODbL, via noodlester.com/noodles/reeva-instant-noodle.
// Keep the reference separate from the personal catalogue until explicitly saved.
const lookupReference=[lookupNormalize({code:'4820179252552',brands:'Reeva',product_name:'Локшина швидкого приготування',nutriments:{'energy-kcal_100g':413,proteins_100g:7.6,fat_100g:19,carbohydrates_100g:51.8}})];
function lookupAvailable(query){
 const code=lookupBarcode(query),words=norm(query).replace(/^(ріва|реева)(?=\s|$)/u,'reeva').split(/\s+/);
 const all=new Map();
 for(const item of [...lookupReference,...Array.from(lookupCache.values()).flat()]){
  if(code?sameLookupCode(code,item.code):words.every(w=>norm(item.name).includes(w)))all.set(item.code,{...item,image:''});
 }
 return [...all.values()];
}
const lookupWait={search:0,product:0};
async function lookupRequest(query,signal,byBrand=false){
 const code=lookupBarcode(query);
 const cacheKey=code||((byBrand?'brand:':'text:')+norm(query));
 if(lookupCache.has(cacheKey))return lookupCache.get(cacheKey);
 if(!navigator.onLine)throw Error('offline');
 const now=Date.now(),kind=code?'product':'search';
 if(lookupWait[kind]>now)throw Error('Ліміт Open Food Facts (429). Повтори через '+Math.ceil((lookupWait[kind]-now)/1000)+' с.');
 while(lookupTimes.length&&now-lookupTimes[0]>=60000)lookupTimes.shift();
 if(lookupTimes.length>=8)throw Error('Пауза в застосунку. Повтори через '+Math.ceil((lookupTimes[0]+60000-now)/1000)+' с.');
 lookupTimes.push(now);
 // Legacy full-text endpoint is the fallback-compatible option for a static browser trial.
 // No automatic requests while typing. The browser manages its own User-Agent.
 const url=new URL(code?'/api/v2/product/'+code+'.json':byBrand?'/api/v2/search':'/cgi/search.pl',lookupOrigin);
 const p=url.searchParams;
 p.set('fields',lookupFields);p.set('app_name','PROJECT90');p.set('app_version','4.1');
 if(!code&&byBrand){p.set('brands_tags',norm(query).replace(/\s+/g,'-'));p.set('page_size','16')}
 else if(!code){p.set('search_terms',query);p.set('search_simple','1');p.set('action','process');p.set('json','1');p.set('page_size','16');p.set('page','1')}
 const response=await fetch(url,{signal,credentials:'omit',cache:'no-store',referrerPolicy:'strict-origin'});
 if(code&&response.status===404)return [];
 if(response.status===429){
  const retry=response.headers?.get('Retry-After');
  const seconds=Math.max(1,Math.ceil(Number(retry)||(Date.parse(retry)-Date.now())/1000||60));
  lookupWait[kind]=Date.now()+seconds*1000;
  throw Error('Ліміт Open Food Facts (429). Повтори через '+seconds+' с.');
 }
 if(response.status===503)throw Error('Сервіс Open Food Facts тимчасово недоступний (503).');
 if(!response.ok)throw Error('service');
 const data=await response.json();
 if(code&&data.status===0)return [];
 const rows=code?(data.product?[{...data.product,code:data.product.code||code}]:null):data.products;
 if(!Array.isArray(rows))throw Error('service');
 const seen=new Set(),results=[];
 for(const raw of rows.slice(0,32)){
  const product=lookupNormalize(raw);
  if(!product||seen.has(product.code))continue;
  seen.add(product.code);results.push(product);
 }
 // Bounded session cache. Selected products are persisted by the regular editor.
 if(lookupCache.size>=24)lookupCache.delete(lookupCache.keys().next().value);
 if(results.length)lookupCache.set(cacheKey,results);
 return results;
}
function lookupUseLocal(product){
 if(tab===1){selectMealProduct(product.id);$('quantityArea')?.scrollIntoView({block:'nearest'})}
 else if(tab===4){
  const select=document.querySelector('#stockEditor [name=pid]');
  if(select){select.value=product.id;stockEditorProduct(select);select.form.elements.qty.focus()}
 }else if(tab===2){catalogFilter='';catalogQuery=norm(product.name);render()}
 else {go(2);catalogQuery=norm(product.name);render()}
 notify('Продукт уже є в каталозі');
}
function openFoodLookup(source='',initial=''){
 if(!lookupOn||$('foodLookup')||$('newFood'))return;
 const term=initial||(source==='meal'?$('mealSearch')?.value||mealQuery:source==='catalog'?$('catalogSearch')?.value||catalogQuery:'');
 const box=document.createElement('dialog');
 box.id='foodLookup';box.setAttribute('aria-labelledby','lookupTitle');
 box.innerHTML=`<div class="sectiontitle"><h2 id="lookupTitle">Пошук продукту</h2><button type="button" class="iconbtn" aria-label="Закрити">${uiIcon('close')}</button></div>
 <form><label for="lookupQuery">Назва, бренд або штрихкод</label><div class="lookupForm"><input id="lookupQuery" type="search" enterkeyhint="search" autocomplete="off" maxlength="120" value="${esc(term)}" placeholder="Наприклад, Reeva" required><button class="primary">Знайти</button></div></form>
 <button type="button" class="wide lookupBrand">Шукати за брендом</button><div class="lookupScan" hidden><button type="button" class="wide">Сканувати штрихкод</button><video muted playsinline hidden></video><button type="button" class="subtle" hidden>Зупинити камеру</button></div>
 <small class="block">Відправляється лише цей пошуковий запит.</small>
 <p class="lookupStatus" role="status" aria-live="polite"></p><div class="lookupResults"></div>
 <button type="button" class="lookupManual wide">+ Ввести вручну</button>
 <small class="lookupCredit">Дані <a href="https://world.openfoodfacts.org/" target="_blank" rel="noopener noreferrer">Open Food Facts</a> · <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener noreferrer">ODbL</a>. Фото <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA</a>.</small>`;
 document.body.append(box);
 const form=box.querySelector('form'),input=box.querySelector('input'),status=box.querySelector('.lookupStatus'),results=box.querySelector('.lookupResults'),submit=form.querySelector('button');
 const [scanStart,scanStop]=box.querySelector('.lookupScan').querySelectorAll('button'),video=box.querySelector('video');
 let controller=null,requestId=0,stream=null,scanId=0,closed=false;
 function stopCamera(){
  scanId++;
  if(stream){for(const track of stream.getTracks())track.stop();stream=null}
  video.srcObject=null;video.hidden=true;scanStop.hidden=true;scanStart.disabled=false;
 }
 function close(){
  closed=true;requestId++;controller?.abort();stopCamera();box.remove()
 }
 box.onclose=close;
 box.querySelector('.iconbtn').onclick=()=>box.close();
 box.querySelector('.lookupManual').onclick=()=>{
  const text=input.value.trim();
  box.close();close();
  productDialog(undefined,{name:lookupBarcode(text)?'':text,offCode:lookupBarcode(text)||undefined},false)
 };
 function show(items){
  results.replaceChildren();
  status.textContent=items.length?'Обери потрібний товар і звір дані з упаковкою.':'Нічого не знайдено. Спробуй іншу назву, штрихкод або ручне введення.';
  for(const item of items){
   const b=document.createElement('button');b.type='button';b.className='lookupItem';
   const local=lookupLocal(item.code);
   b.innerHTML=(item.image?'<img loading="lazy" decoding="async" referrerpolicy="no-referrer" alt="" src="'+esc(item.image)+'">':'<div class="lookupPlaceholder">'+uiIcon('box')+'</div>')+
    '<span><b>'+esc(item.name)+'</b><small>'+esc(item.code)+(local?' · У твоєму каталозі':!item.complete&&!hideNutrition()?' · Неповні КБЖВ':'')+'</small>'+
    (!hideNutrition()&&item.complete?'<small>'+fmt(item.k)+' ккал / 100 '+esc(item.unit)+'</small>':'')+'</span>'+uiIcon('chevron');
   b.querySelector('img')?.addEventListener('error',e=>{e.target.hidden=true});
   b.onclick=()=>{
    box.close();close();
    if(local)lookupUseLocal(local);
    else {const {image,code,complete,brand,quantity,...draftProduct}=item;productDialog(undefined,{...draftProduct,source:'openfoodfacts',offCode:code},true)}
   };
   results.append(b);
  }
 }
 async function search(byBrand=false){
  const q=input.value.trim();
  if(q.length<2){status.textContent='Введи хоча б 2 символи.';return}
  stopCamera();controller?.abort();let id=++requestId;
  results.replaceChildren();
  const code=lookupBarcode(q),local=code&&lookupLocal(code);
  if(local){box.close();close();lookupUseLocal(local);return}
  const available=lookupAvailable(q);
  if(available.length)show(available);
  controller=new AbortController();
  const active=controller,timeout=setTimeout(()=>active.abort(),18000);
  box.querySelector('.lookupBrand').disabled=true;submit.disabled=true;status.textContent='Шукаю в Open Food Facts…';
  try{
   const items=await lookupRequest(q,active.signal,byBrand);
   if(!closed&&id===requestId){
    show([...items,...available.filter(a=>!items.some(b=>sameLookupCode(a.code,b.code)))]);
    if(!items.length&&available.length)status.textContent='У базі немає збігів. Показано локальні варіанти.';
   }
  }catch(e){
   if(!closed&&id===requestId){
    const reason=/^(Ліміт |Пауза |Сервіс )/.test(e.message)?e.message:e.message==='offline'?'Інтернету немає.':active.signal.aborted?'Сервіс довго не відповідає.':'З’єднатися з Open Food Facts не вдалося.';
    status.textContent=reason+(available.length?' Показано локальні варіанти. Звір штрихкод.':' Можна ввести продукт вручну.');
   }
  }finally{clearTimeout(timeout);if(!closed&&id===requestId)box.querySelector('.lookupBrand').disabled=submit.disabled=false}
 }
 box.querySelector('.lookupBrand').onclick=()=>search(true);
 form.onsubmit=e=>{e.preventDefault();search()};
 input.oninput=()=>{requestId++;controller?.abort();box.querySelector('.lookupBrand').disabled=submit.disabled=false;results.replaceChildren();status.textContent=''};
 if('BarcodeDetector' in window&&navigator.mediaDevices?.getUserMedia){
  box.querySelector('.lookupScan').hidden=false;
  scanStart.onclick=async()=>{
   controller?.abort();requestId++;box.querySelector('.lookupBrand').disabled=submit.disabled=false;results.replaceChildren();stopCamera();
   const id=++scanId;scanStart.disabled=true;status.textContent='Наведи камеру на штрихкод.';
   try{
    const supported=await BarcodeDetector.getSupportedFormats();
    if(id!==scanId||closed)return;
    const formats=['ean_13','ean_8','upc_a','upc_e'].filter(f=>supported.includes(f));
    if(!formats.length)throw Error('unsupported');
    const detector=new BarcodeDetector({formats});
    const camera=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
    if(id!==scanId||closed){camera.getTracks().forEach(t=>t.stop());return}
    stream=camera;video.hidden=false;scanStop.hidden=false;video.srcObject=stream;await video.play();
    while(id===scanId&&!closed){
     const detected=await detector.detect(video);
     if(id!==scanId||closed)return;
     const code=detected.map(x=>lookupBarcode(x.rawValue)).find(Boolean);
     if(code){input.value=code;await search();return}
     await new Promise(resolve=>setTimeout(resolve,250));
    }
   }catch{if(id===scanId&&!closed){stopCamera();status.textContent='Камера або сканування недоступні. Введи цифри зі штрихкоду.'}}
  };
  scanStop.onclick=()=>{stopCamera();status.textContent='Камеру вимкнено.'};
 }
 box.showModal();
 if(term.trim().length>=2)search();else input.focus();
}
