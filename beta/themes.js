// Device preference, independent of health data and backup receipts.
const schemeKey='project90-beta-theme';
const schemes={
  acid:['Acid','#0b0d10','#14181e','#20262e','#39434e','#f2f5f6','#a8b4c0','#d6ff00','#42e8ff','#ff9c42','#b7a0ff'],
  pulse:['Pulse','#140a16','#231224','#361c36','#60385b','#fff5fa','#d4b5cb','#ff64df','#cbff28','#ffb362','#75dcff'],
  ion:['Ion','#060f22','#0e1b36','#142a50','#34517a','#f0f7ff','#adc4e7','#56eaff','#91aaff','#ffab60','#e88bff'],
  flare:['Flare','#140e0b','#251914','#38271f','#604337','#fff7ed','#dbc0ad','#ff8745','#56f2d4','#ffdc5d','#c9a6ff'],
  phase:['Phase','#100d20','#1e1833','#2d254d','#534678','#f8f6ff','#c6bcdf','#bc9aff','#5affbd','#ffbd5b','#ff88be'],
  shell:['Shell','#e7e9e3','#fafbf6','#e0e4dc','#9da69f','#10151a','#46534f','#bd3016','#005ac2','#885000','#6836b1']
};
let activeScheme='acid';
function applyScheme(id,persist=true){
  if(!Object.hasOwn(schemes,id))id='acid';
  activeScheme=id;
  const root=document.documentElement;
  const [name,...colors]=schemes[id];
  root.dataset.scheme=id;
  ['bg','card','raised','border','text','muted','accent','blue','fat','carbs'].forEach((key,i)=>root.style.setProperty('--'+key,colors[i]));
  root.style.colorScheme=id==='shell'?'light':'dark';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',colors[0]);
  document.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===id)));
  if(persist)try{localStorage.setItem(schemeKey,id)}catch{notify('Тема діятиме до закриття сторінки')}
}
function themePicker(){
  return `<section class="schemes"><h2>Кольорова схема</h2><div class="scheme-grid" role="group" aria-label="Кольорова схема">
  ${Object.entries(schemes).map(([id,[name,bg,card,raised,border,ink,muted,accent,blue,fat,carbs]])=>
    `<button type="button" class="scheme" data-palette="${id}" aria-pressed="${id===activeScheme}" onclick="applyScheme('${id}')" style="--base:${bg};--panel:${card};--ink:${ink};--signal:${accent};--water:${blue};--warm:${fat};--cool:${carbs}">
     <span class="scheme-label">${name}<i aria-hidden="true"></i></span>
     <span class="scheme-strip" aria-hidden="true"></span></button>`).join('')}
  </div></section>`;
}
let rememberedScheme;
try{rememberedScheme=localStorage.getItem(schemeKey)}catch{}
applyScheme(rememberedScheme,false);
