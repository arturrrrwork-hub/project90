// Display choices are local to the device and never mark the journal as edited.
// Base surfaces, data colours and the main card each have independent roles.
const schemeKey='project90-beta-theme';
// Palettes share the same readable, rounded system. Existing IDs keep saved choices intact.
const schemes={
  acid:{name:'Acid',base:['#080809','#1e1e21','#2a2a2e','#3a3a40','#f8f7f5','#b2b1b8'],data:['#f5fa9c','#57caff','#cbb9fa','#b7edaa'],protein:'#f98ab9'},
  pulse:{name:'Pulse',base:['#100c11','#231d25','#332a35','#4a3c4d','#fff6fb','#c6b7c8'],data:['#ff91c1','#88d6f9','#f9d49e','#c3b4fa'],protein:'#aeeab9'},
  ion:{name:'Ion',base:['#080e15','#19232e','#253342','#394959','#f1f7ff','#b3c2d4'],data:['#7edcff','#a5d9fa','#ffb4c9','#c9bcff'],protein:'#c8f49f'},
  flare:{name:'Flare',base:['#100d0b','#27201d','#352b26','#4a3e37','#fff8ef','#c9bbb0'],data:['#ffba87','#8fdbef','#f5e797','#c7b5fa'],protein:'#f7a9c7'},
  phase:{name:'Phase',light:true,base:['#eeebf7','#ffffff','#e6e1f3','#c9bfdc','#251c38','#645970'],data:['#6639b5','#146b86','#963b71','#365e46'],protein:'#a64665'},
  shell:{name:'Shell',light:true,base:['#f1ede5','#fffcf6','#eae4d9','#c9c0b2','#28221c','#665b50'],data:['#a03442','#176384','#6d458e','#406b36'],protein:'#99531b'}
};
let activeScheme='acid';
function themeTokens(theme){
  const [bg,card,raised,border,text,muted]=theme.base,[accent]=theme.data;
  const onSignal=theme.light?'#ffffff':'#111114';
  const hero=[card,card,text,muted,accent,accent,onSignal];
  const values=[...theme.base,...theme.data,...hero,onSignal,theme.light?'#a00e32':'#ff94a0',theme.protein];
  const keys='bg card raised border text muted accent blue fat carbs h-start h-end h-text h-sub h-value h-btn h-label on-signal danger protein'.split(' ');
  return Object.fromEntries(keys.map((k,i)=>['--'+k,values[i]]));
}
function applyScheme(id,persist=true){
  if(!Object.hasOwn(schemes,id))id='acid';
  const changed=activeScheme!==id;
  activeScheme=id;
  const root=document.documentElement,theme=schemes[id];
  root.dataset.scheme=id;
  for(const [key,value] of Object.entries(themeTokens(theme)))root.style.setProperty(key,value);
  root.style.colorScheme=theme.light?'light':'dark';
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme.base[0]);
  document.querySelectorAll('[data-current-scheme]').forEach(el=>{el.textContent=theme.name;el.style.setProperty('--swatch',theme.data[0])});
  document.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===id)));
  if(persist&&changed&&typeof catEvent==='function'&&s.onboarded)catEvent('theme');
  if(persist)try{localStorage.setItem(schemeKey,id)}catch{notify('Тема діятиме до закриття сторінки')}
}
function themePicker(showTitle=true){
  return `<section class="schemes">${showTitle?'<h2>Кольорова схема</h2>':''}<div class="scheme-grid" role="group" aria-label="Кольорова схема">
  ${Object.entries(schemes).map(([id,t])=>{
    const tokens=Object.entries(themeTokens(t)).map(([k,v])=>k+':'+v).join(';');
    return `<button type="button" class="scheme" data-palette="${id}" aria-pressed="${id===activeScheme}" onclick="applyScheme('${id}')" style="${tokens}">
      <span class="scheme-preview" aria-hidden="true"><i></i><span><i></i><i></i><i></i></span></span>
      <span class="scheme-label">${t.name}<i aria-hidden="true"></i></span>
    </button>`;
  }).join('')}
  </div></section>`;
}
let rememberedScheme;
try{rememberedScheme=localStorage.getItem(schemeKey)}catch{}
applyScheme(rememberedScheme,false);
