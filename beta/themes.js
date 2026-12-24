// Display choices are local to the device and never mark the journal as edited.
// Base surfaces, data colours and the main card each have independent roles.
const schemeKey='project90-beta-theme';
const schemes={
  acid:{
    name:'Acid',base:['#0b0d10','#14181e','#20262e','#39434e','#f2f5f6','#a8b4c0'],
    data:['#d6ff00','#42e8ff','#ff9c42','#b7a0ff'],
    hero:['#252d1b','#14181e','#f2f5f6','#a8b4c0','#d6ff00','#d6ff00','#090c10']
  },
  pulse:{
    name:'Pulse',base:['#0e0b0e','#1b171b','#2d252b','#54434e','#fff6fa','#ccbac4'],
    data:['#ff5eac','#ffc5dc','#ffab83','#e5adff'],
    hero:['#511033','#250f20','#fff3f8','#ebc6d9','#ff89be','#ff5eac','#240417']
  },
  ion:{
    name:'Ion',base:['#070c19','#101c33','#1b2c4a','#354d71','#f2f7ff','#b1c7e4'],
    data:['#6df4ff','#90caff','#b5baff','#85f2cb'],
    hero:['#1434c3','#09288d','#ffffff','#d6e5ff','#b1ffff','#a6fcff','#001c4a']
  },
  flare:{
    name:'Flare',base:['#141412','#21211f','#30302c','#53534d','#fff8e9','#c9c5b9'],
    data:['#ff8b45','#f4e3bf','#ffce59','#c5c8ae'],
    hero:['#ff8b45','#ff8b45','#1c130d','#472211','#21150e','#191715','#fff1d8']
  },
  phase:{
    name:'Phase',light:true,base:['#e1ddfa','#f6f4ff','#e7e4fc','#aaa2d4','#211840','#534981'],
    data:['#5529c4','#145f78','#943766','#3954ad'],
    hero:['#3f2092','#231450','#fbf7ff','#d9cfff','#c8ffd9','#c8ffd9','#142f31']
  },
  shell:{
    name:'Shell',light:true,base:['#e4e3dc','#fbfaf4','#ebeae3','#aaa9a1','#171817','#52544f'],
    data:['#b22613','#245363','#844720','#515b47'],
    hero:['#fbfaf4','#fbfaf4','#171817','#52544f','#b22613','#191b1a','#fffef7']
  }
};
let activeScheme='acid';
function themeTokens(theme){
  const values=[...theme.base,...theme.data,...theme.hero,theme.light?'#ffffff':'#090c10',theme.light?'#a00e32':'#ff94a0'];
  const keys='bg card raised border text muted accent blue fat carbs h-start h-end h-text h-sub h-value h-btn h-label on-signal danger'.split(' ');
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
  document.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===id)));
  if(persist&&changed&&typeof catEvent==='function'&&s.onboarded)catEvent('theme');
  if(persist)try{localStorage.setItem(schemeKey,id)}catch{notify('Тема діятиме до закриття сторінки')}
}
function themePicker(){
  return `<section class="schemes"><h2>Кольорова схема</h2><div class="scheme-grid" role="group" aria-label="Кольорова схема">
  ${Object.entries(schemes).map(([id,t])=>{
    const tokens=Object.entries(themeTokens(t)).map(([k,v])=>k+':'+v).join(';');
    return `<button type="button" class="scheme" data-palette="${id}" aria-pressed="${id===activeScheme}" onclick="applyScheme('${id}')" style="${tokens}">
      <span class="scheme-label">${t.name}<i aria-hidden="true"></i></span>
      <span class="scheme-demo" aria-hidden="true"><span><b>1 280</b><i></i></span><em></em></span>
      <span class="scheme-water" aria-hidden="true"><i></i><b>+</b></span>
    </button>`;
  }).join('')}
  </div></section>`;
}
let rememberedScheme;
try{rememberedScheme=localStorage.getItem(schemeKey)}catch{}
applyScheme(rememberedScheme,false);
