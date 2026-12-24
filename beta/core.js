const $=id=>document.getElementById(id), key='project90-beta-v1', day=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}, uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seed=[['Вівсянка суха',370,13,7,62],['Гречка суха',343,13,3.4,71.5],['Рис сухий',360,7,0.7,79],['Булгур сухий',342,12,1.3,76],['Макарони сухі',350,12,1.5,72],['Куряча грудка готова',165,31,3.6,0],['Яйце без шкаралупи',143,12.6,9.5,0.7],['Масло вершкове',748,0.5,82,0.8],['Мед',304,0.3,0,82],['Морква сира',41,0.9,0.2,9.6],['Картопля варена',87,1.9,0.1,20],['Насіння соняшника',584,21,51,20],['Маасдам',350,25,27,1]];let fresh=()=>({products:seed.map(([name,k,p,f,c])=>({id:uid(),name,k,p,f,c})),food:[],water:[],weights:[],profileMode:'journal',weightGoal:null,goals:{k:2700,p:130,f:85,c:354,w:2000}}),s=fresh();s.settings={dayStart:'06:00',manualDay:'',manualStartedAt:'',...(s.settings||{})};migrateProfileSettings();let tab=0,date=foodDay(),edit=null,followToday=true,statDays=7;
function shiftDay(d,n){let x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)}
function localParts(d=new Date()){let p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).map(x=>[x.type,x.value]));return {date:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute}}
function foodDay(){let now=new Date(),p=localParts(now);return s.settings.manualDay===p.date&&Date.parse(s.settings.manualStartedAt)<=+now?p.date:p.time<s.settings.dayStart?shiftDay(p.date,-1):p.date}
function actualFor(d,t){let now=localParts();if(d===foodDay()&&d!==now.date&&t<s.settings.dayStart)return now.date;return d}
function chooseDate(d){if(!d)return;if((draft.length||pendingPid)&&!confirm('Перенести чернетку на обраний день?')){render();return}date=d;followToday=d===foodDay();render()}
function newDay(){if(draft.length||pendingPid){alert('Спочатку збережи або очисти чернетку прийому їжі');return}let p=localParts();if(foodDay()===p.date){date=p.date;followToday=true;render();return}if(!confirm('Почати новий харчовий день? Попередні записи залишаться в історії.'))return;let ts=new Date().toISOString();s.settings.manualDay=p.date;s.settings.manualStartedAt=ts;date=p.date;followToday=true;save();render();}
function changeDayStart(e){e.preventDefault();let v=new FormData(e.target).get('dayStart');if(!/^([01][0-9]|2[0-3]):[0-5][0-9]$/.test(v))return;s.settings.dayStart=v;if(followToday&&!draft.length&&!pendingPid)date=foodDay();save();render();}

function refreshDay(){if(followToday&&!draft.length&&!pendingPid&&date!==foodDay()){date=foodDay();mealTime=stamp();render()}}
const labels={k:'Калорії',p:'Білки',f:'Жири',c:'Вуглеводи',w:'Вода'},units={k:'ккал',p:'г',f:'г',c:'г',w:'мл'},fmt=n=>n==null?'—':Math.round(n*10)/10;function totals(d){let t={k:0,p:0,f:0,c:0,w:0};s.food.filter(x=>x.date===d).forEach(x=>['k','p','f','c'].forEach(k=>t[k]+=Number(x[k]||0)));s.water.filter(x=>x.date===d).forEach(x=>t.w+=x.ml||0);return t}

function bar(k,v){let g=s.goals[k];return `<div class="row"><span>${labels[k]}</span><b>${fmt(v)} / ${g} ${units[k]}</b></div><div class="bar"><i style="width:${Math.min(100,v/g*100)}%"></i></div><small>${v>g?'Понад ціль: '+fmt(v-g):'Залишилось: '+fmt(g-v)} ${units[k]}</small>`}

function field(k,v){return `<label>${labels[k]} (${units[k]})<input required type="number" min="${k==='w'?1:0}" step="any" name="${k}" value="${v}"></label>`}

function stamp(){return localParts().time}
function norm(n){return String(n||'').trim().toLowerCase()}
