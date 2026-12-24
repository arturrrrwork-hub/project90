function simpleDashboard(t){let meals=mealGroups().filter(g=>g[0].date===date);return '<section class="card hero"><div class="sectiontitle"><h2>Прийоми їжі</h2><small>Щоденник</small></div><div class="big">'+meals.length+'</div><button class="primary wide" onclick="go(1)">'+uiIcon('plus')+' Додати їжу</button></section><section class="card watercard"><div class="sectiontitle"><h2>'+uiIcon('water')+' Вода</h2></div><div class="waterrow"><div><div class="waternum">'+fmt(t.w)+' <small>мл</small></div></div><button class="wateradd" onclick="water(250)">'+uiIcon('plus')+' 250 мл</button></div><button class="subtle" onclick="undoWater()">Скасувати останню</button></section>'}
function journalStatsPanel(){let a=periodStats(statDays),f=a.days.filter(x=>x.food).length,w=a.days.filter(x=>x.water).length;return '<div class="card"><h2>Щоденник</h2><div class="quickgrid">'+[7,14,30].map(n=>'<button class="'+(n===statDays?'primary':'')+'" onclick="statDays='+n+';render()">'+n+' днів</button>').join('')+'</div><p>Днів із записами їжі: '+f+'</p><p>Днів із записами води: '+w+'</p></div>'}
function journalHistoryHTML(d){let groups=mealGroups().filter(g=>g[0].date===d),a=totals(d);return '<div class="card"><b>'+esc(d)+'</b>'+groups.map(g=>'<p>'+esc(g[0].mealType||'Прийом їжі')+' · '+esc(g[0].time||'')+'<small class="block">'+g.map(x=>esc(x.name)).join(', ')+'</small></p>').join('')+'<small>Вода '+fmt(a.w)+' мл</small></div>'}

function dailyWeights(rows=s.weights){let byDate=new Map();for(let x of rows){if(!/^\d{4}-\d{2}-\d{2}$/.test(x.date)||!Number.isFinite(Number(x.kg))||Number(x.kg)<=0)continue;let prev=byDate.get(x.date);let time=y=>{let ts=Date.parse(y.timestamp||'');if(Number.isFinite(ts))return ts;let t=/^\d{2}:\d{2}$/.test(y.time||'')?y.time:'00:00';return Date.parse(y.date+'T'+t+':00+02:00')};if(!prev||time(x)>=time(prev))byDate.set(x.date,{...x,kg:Number(x.kg)})}return [...byDate.values()].sort((a,b)=>a.date.localeCompare(b.date))}
function weightForm(d=day()){let existing=dailyWeights().find(x=>x.date===d);return '<form onsubmit="weight(event)"><label>Дата<input name="date" type="date" required value="'+esc(d)+'" onchange="weightDateChanged(this.form)"></label><label>Вага, кг<input name="kg" type="number" inputmode="decimal" min="1" step="0.1" required value="'+(existing?existing.kg:'')+'"></label><small id="weightHint" class="block">'+(existing?'За цей день уже записано '+fmt(existing.kg)+' кг.':'Один показник на календарний день.')+'</small><button class="primary wide" id="weightSubmit">'+(existing?'Оновити вагу':'Зберегти')+'</button></form>'}
function weightDateChanged(form){let d=form.elements.date.value,existing=dailyWeights().find(x=>x.date===d);form.elements.kg.value=existing?existing.kg:'';$('weightHint').textContent=existing?'За цей день уже записано '+fmt(existing.kg)+' кг.':'Один показник на календарний день.';$('weightSubmit').textContent=existing?'Оновити вагу':'Зберегти'}
function weight(e){e.preventDefault();if(!s.tracking.weight)return;let f=new FormData(e.target),d=f.get('date'),kg=Number(f.get('kg'));if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!Number.isFinite(kg)||kg<=0)return;let prev=dailyWeights().find(x=>x.date===d);if(prev&&Math.abs(prev.kg-kg)<0.00001){notify('Ця вага вже записана');return}if(prev&&!confirm('Оновити вагу за '+d+': '+fmt(prev.kg)+' → '+fmt(kg)+' кг?'))return;let t=stamp();s.weights.push({id:uid(),date:d,time:t,kg});let ok=save();render();if(ok)notify(prev?'Вагу оновлено':'Вагу збережено');}
function smoothWeightPoints(pts){
  if(pts.length<3)return pts;
  return pts.map((p,i)=>{
    let sum=2*p.y,weight=2;
    if(i>0){sum+=pts[i-1].y;weight++}
    if(i<pts.length-1){sum+=pts[i+1].y;weight++}
    return {x:p.x,y:sum/weight};
  });
}
function weightTrendPath(pts){
  if(pts.length<2)return '';
  const coord=p=>p.x.toFixed(2)+' '+p.y.toFixed(2);
  if(pts.length===2)return 'M '+coord(pts[0])+' L '+coord(pts[1]);
  const mid=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
  let d='M '+coord(pts[0])+' L '+coord(mid(pts[0],pts[1]));
  for(let i=1;i<pts.length-1;i++)d+=' Q '+coord(pts[i])+' '+coord(mid(pts[i],pts[i+1]));
  return d+' L '+coord(pts.at(-1));
}
function chart(rows){
  let v=dailyWeights(rows);
  if(!v.length)return '<p class="muted">Поки немає зважувань.</p>';
  let lo=Math.min(...v.map(x=>x.kg)),hi=Math.max(...v.map(x=>x.kg)),first=Date.parse(v[0].date),last=Date.parse(v.at(-1).date),range=Math.max(hi-lo,0.5),center=(hi+lo)/2;
  let pts=v.map(x=>({...x,x:last===first?150:16+(Date.parse(x.date)-first)*268/(last-first),y:58-(x.kg-center)*82/range}));
  let d=weightTrendPath(smoothWeightPoints(pts));
  let line=d?'<path d="'+d+'" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>':'';
  let dots=pts.map((p,i)=>'<circle cx="'+p.x+'" cy="'+p.y+'" r="'+(i===pts.length-1?3.8:3)+'" fill="var(--text)" stroke="var(--card)" stroke-width="0.8"><title>'+esc(p.date)+' · '+fmt(p.kg)+' кг</title></circle>').join('');
  let label=v.length>=3?'Лінія — згладжений тренд (3 сусідні виміри).':v.length===2?'Лінія — зміна між двома вимірами.':'';
  return '<svg viewBox="0 0 300 130" role="img" aria-label="Графік ваги: фактичні зважування і тренд">'+line+dots+'<text x="16" y="124" fill="var(--muted)" font-size="10">'+esc(v[0].date.slice(5).split('-').reverse().join('.'))+'</text>'+(v.length>1?'<text x="284" y="124" text-anchor="end" fill="var(--muted)" font-size="10">'+esc(v.at(-1).date.slice(5).split('-').reverse().join('.'))+'</text>':'')+'</svg><small class="block">Точки — фактична вага. '+label+'</small><small>Остання вага: '+fmt(v.at(-1).kg)+' кг · '+v.length+' днів зі зважуванням</small>';
}
function periodStats(n){let end=foodDay(),start=shiftDay(end,1-n),days=[];for(let d=start;d<=end;d=shiftDay(d,1)){let food=s.food.filter(x=>x.date===d),water=s.water.filter(x=>x.date===d),t=totals(d);days.push({d,t,food:food.length>0,water:water.length>0,incomplete:food.some(x=>['k','p','f','c'].some(k=>x[k]==null||!Number.isFinite(Number(x[k]))))})}let avg={};for(let k of Object.keys(labels)){let a=days.filter(x=>k==='w'?x.water:x.food);avg[k]=a.length?a.reduce((v,x)=>v+x.t[k],0)/a.length:null}let all=dailyWeights(),daily=all.filter(x=>x.date>=start&&x.date<=end);let last=all.at(-1);let trend=daily.length>=2?daily.at(-1).kg-daily[0].kg:null;return {days,avg,daily,last,trend}}
function statsPanel(){let a=periodStats(statDays),f=a.days.filter(x=>x.food).length,w=a.days.filter(x=>x.water).length;return '<div class="card"><h2>Аналітика</h2><div class="quickgrid">'+[7,14,30].map(n=>'<button class="'+(n===statDays?'primary':'')+'" onclick="statDays='+n+';render()">'+n+' днів</button>').join('')+'</div><div class="grid"><div><small>Остання вага</small><div class="metric">'+(a.last?fmt(a.last.kg)+' кг':'—')+'</div><small>'+weightGoalSummary(a.last)+'</small></div><div><small>Зміна за період</small><div class="metric">'+(a.trend==null?'—':(a.trend>0?'+':'')+fmt(a.trend)+' кг')+'</div><small>'+a.daily.length+' днів зі зважуванням</small></div></div><p><small>Харчування: '+f+'/'+statDays+' днів · Вода: '+w+'/'+statDays+' днів. Середні лише за днями із записами, не підтверджений повний раціон.</small></p>'+Object.keys(labels).map(k=>a.avg[k]==null?'<p>'+labels[k]+': —</p>':bar(k,a.avg[k])).join('<br>')+'<h2>Калорії по днях</h2><div class="dailybars">'+a.days.map(x=>'<div class="dailyline"><small>'+x.d.slice(5).split('-').reverse().join('.')+'</small><div class="bar"><i style="width:'+Math.min(100,x.t.k/s.goals.k*100)+'%;background:'+(x.t.k>=s.goals.k?'var(--accent)':'var(--blue)')+'"></i></div><small>'+(!x.food?'—':fmt(x.t.k)+(x.incomplete?'*':''))+'</small></div>').join('')+'</div><small>* Неповні КБЖВ у записах. Відсутні дні не вважаються нульовим споживанням.</small></div>'}
