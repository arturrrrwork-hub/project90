// Hungary menu audit, 2026-12-30. Values are menu data, not dietary recommendations.
// Static data only; the journal remains on-device.
// Rows: original seed index, kcal, protein, fat, carbohydrate per 100 g/ml, standard weight/volume.
const restaurantNutritionMcD={
 22:[230.5,11.7,11.7,19.1,230],23:[260.3,15.1,13.7,17.9,212],
 24:[249,13,15,14,363],25:[240.1,12.6,8.2,27.1,103],
 26:[252.6,13.6,10.2,24.7,118],27:[254.2,15.5,13.2,17.2,174],
 28:[245,11,13,19,151],29:[270.7,14.4,13.7,21.2,146],
 30:[241,11,11,26,181],31:[257,9.1,12,27,132],32:[240,9.5,9.5,28,127],
 33:[228.4,10.3,9.8,24,204],34:[235,9.5,12,23,231],
 35:[234.3,11.2,9,26.9,134],36:[227,11.4,6.2,30.9,123],
 37:[282.8,11.1,18.8,16.9,207],38:[253.7,14.8,13.9,16.7,108],
 39:[288.6,3.4,14,36,114],40:[204.6,3.7,5.6,35,197],
 // Shake: convert the declared 250 ml serving rather than treating grams as ml.
 41:[80.8,2.04,1.52,14.8,250],42:[45.2,0,0,11.2,400],
 43:[1.2,0,0,0,400],44:[3.2,0,0,0.4,400],
 45:[271.9,2.9,13.2,34.7,84]
};
const restaurantNutritionMcDSlugs={
 22:'big-mac',24:'big-tasty-',25:'hamburger',26:'sajtburger',27:'dupla-sajtburger',
 28:'Sajtburger-fresh',29:'extra-cheesy-sajtburger',30:'mcchicken',31:'chicken-burger',
 32:'spicy-chickenburger',33:'mccrispy--',34:'mcwrap',35:'filet-o-fish',36:'mcfish',
 37:'sertes-mcfarm',38:'chicken-mcnuggets-6-db',39:'kozepes-burgonya-114g',
 40:'mcflurry-mms-karamellas-ontettel',41:'vanliaizu-shake',42:'coca-cola',
 43:'sprite-zero',44:'fanta-narancs-zero',45:'forro-almas-pite'
};
const restaurantNutritionBK={
 46:[220.1,11,12.6,15.2,332.5],47:[237,12,13.9,14.7,342.6],
 48:[235.9,12.1,14.4,13.9,370.3],49:[231.7,11.6,13.5,15.6,345.7],
 50:[253.9,13.9,10.5,25,117],51:[262.8,14.4,12.1,22.9,129.5],
 52:[276.7,17.2,15.6,15.9,189.6],53:[219.9,8.5,12,18.2,272],
 54:[202.6,9.4,8.7,20.5,275],55:[275.3,8.1,13.3,29.6,136],
 56:[220.4,10,11.4,18.1,167],57:[250,16.3,16.4,9.1,558.5],
 58:[189.8,9.3,9,16.2,329],
 // Crispy Chicken: the live product page reports coherent serving totals, unlike the PDF.
 59:[467.7/1.56,13.7/1.56,30.4/1.56,26.8/1.56,156],
 60:[303.9,18.7,19.7,12.3,423.9],61:[268.1,13.6,12.7,24.3,288.4],
 62:[275.9,12.7,14.6,22.5,129],63:[178.5,8.2,8.8,15.7,316],
 64:[242,12,12,21,102],65:[268,15.1,15.3,17.1,126],
 66:[146,3.3,4.2,23.7,116],67:[169.6,4.9,7.8,19.9,156],
 68:[45,0,0,11.2,400]
};
// Starbucks Hungary 2026-05 published serving totals: [ml,kcal,protein,fat,carbohydrate].
// Milk-based drinks use the semi-skimmed milk recipe.
const restaurantNutritionSB={
 84:[[354,129,9.4,4.5,12.7],[473,151,10.9,5.2,15],[591,204,14.8,7.1,20.2]],
 85:[[354,90,6.5,3.1,8.9],[473,128,9.2,4.4,12.7],[591,139,10,4.8,13.8]],
 86:[[354,105,7.6,3.7,10.4],[473,130,9.4,4.5,12.9],[591,165,11.9,5.7,16.4]],
 87:[[237,59,4.2,2,6]],
 88:[[354,7,0.4,0.1,0.9],[473,11,0.6,0.2,1.3],[591,14,0.8,0.3,1.8]],
 89:[[354,221,8.1,9.5,24.2],[473,281,10.9,11.2,32.2],[591,354,14.5,13.5,41.2]],
 90:[[354,272,8.7,10.8,35],[473,345,11.3,12.7,46.2],[591,429,14.6,15.2,58.1]],
 91:[[354,164,8.3,4.8,21.7],[473,214,10.9,6,28.9],[591,269,13.8,7.5,36.5]],
 92:[[354,143,6.4,4.1,20],[473,201,9.6,5.6,27.9],[591,218,9.7,5.7,31.8]],
 93:[[354,110,7.9,3.8,10.8],[473,147,10.6,5.1,14.6],[591,190,13.8,6.6,18.8]],
 94:[[354,129,5.1,2.5,21.4],[473,181,7.4,3.7,29.4],[591,227,9.3,4.6,36.8]],
 95:[[354,246,9.6,10.3,27.2],[473,309,12.7,12.1,35.4],[591,382,16.3,14.5,44.4]],
 96:[[354,270,3.9,12.3,35.6],[473,346,5,15.8,45.6],[591,388,5.2,16.1,54.9]],
 97:[[354,212,3.7,10.6,25.2],[473,283,4.9,14,34.1],[591,312,5,14.1,40.9]],
 98:[[354,275,4.6,13.4,33.2],[473,378,6.3,17.9,46.4],[591,448,7.1,19.4,59.4]],
 99:[[354,238,4.3,11.1,29.6],[473,314,5.5,14.6,39.1],[591,360,6.1,15,49.1]],
 100:[[354,229,4.2,10.9,28.4],[473,310,5.6,14.4,39.2],[591,342,5.9,14.6,46.4]],
 101:[[354,212,4.1,10.9,24.4],[473,290,5.6,14.5,34.4],[591,329,6.3,14.8,43]],
 102:[[354,53,0.2,0.1,12.3],[473,69,0.2,0.1,16.1],[591,86,0.2,0.1,20.1]],
 103:[[354,16,0.8,0.6,1.6],[473,22,1.1,0.8,2.2],[591,28,1.4,1.1,2.8]]
};
const menuNutritionKeys=['k','p','f','c'];
const restaurantBKP='https://burgerking.hu/app/uploads/2026/03/Tapanyag-Allergen_tablazat_Web_20260317-2.pdf';
const restaurantSBP='https://www.starbucks.hu/sites/starbucks-hu-pwa/files/2026-05/Beverage%20Nutrition%20SBX%20HU_2026.05.12..pdf';
// Only use the declared serving totals for known sizes; arbitrary volumes use the catalog's per-100 data.
function nutritionAmount(p,key,g){
 if(!p||p.noNutrition)return 0;
 const n=Math.max(0,Number(g)||0),row=p.menuPortionNutrition?.[String(n)];
 const value=Number(row?.[key]);
 return row&&Number.isFinite(value)&&value>=0?value:Number(p[key]||0)*n/100;
}
function menuPortionRows(rows){
 return Object.fromEntries(rows.map(([g,...v])=>[String(g),Object.fromEntries(menuNutritionKeys.map((k,j)=>[k,v[j]]))]));
}
function migrateRestaurantNutrition(){
 let changed=false;
 // Match both the stable ID and original contents. Never overwrite a renamed or custom-edited entry.
 function seed(i){
  const original=portionCatalog[i],p=s.products.find(x=>x.id==='p90portion-v1-'+i&&x.name===original.name);
  if(!p||p.menuNutritionAudit||p.unit!==original.unit||p.portionSize!==original.portionSize||
    p.portionName!==original.portionName||JSON.stringify(p.humanOptions)!==JSON.stringify(original.humanOptions)||
    !!p.noNutrition!==!!original.noNutrition||!menuNutritionKeys.every(k=>Number(p[k])===Number(original[k])))return null;
  return p;
 }
 function fill(p,values,source){
  for(let j=0;j<4;j++)p[menuNutritionKeys[j]]=Math.round(values[j]*10000)/10000;
  p.portionSize=values[4];p.noNutrition=false;p.sourceUrl=source;p.menuNutritionAudit='2026-12-30';changed=true;
 }
 function sizes(p,values,labels){p.humanOptions=values.map((g,j)=>({g,label:labels[j]}))}
 for(let [i0,values] of Object.entries(restaurantNutritionMcD)){
  const i=Number(i0),p=seed(i);if(!p)continue;
  const slug=restaurantNutritionMcDSlugs[i];
  fill(p,values,slug?'https://www.mcdonalds.com/hu/hu-hu/termekek/'+slug+'.html':'https://www.mcdonalds.com/hu/hu-hu/tapertek-kalkulator.html');
  if(i===38){sizes(p,[72,108,162,360],['4 шт.','6 шт.','9 шт.','20 шт.']);p.nutritionMenuNote='Нагетси без окремого соусу'}
  if(i===39)sizes(p,[80,114,150],['S','M','L']);
  if(i===40){p.nutritionEstimate=true;p.menuVariant='M&M’s® · карамель';p.nutritionMenuNote='Варіант M&M’s® з карамельним топінгом'}
  if(i===41){p.nutritionEstimate=true;p.menuVariant='Ванільний';p.nutritionMenuNote='Ванільний шейк';p.portionName='S';sizes(p,[250,400],['S','L']);p.menuPortionNutrition=menuPortionRows([[250,202,5.1,3.8,37],[400,323,7.9,6.3,59]])}
  if(i===43||i===44){p.nutritionEstimate=true;p.menuVariant='Zero';p.nutritionMenuNote=i===43?'Угорське меню: Sprite Zero':'Угорське меню: Fanta Orange Zero'}
 }
 for(let [i0,values] of Object.entries(restaurantNutritionBK)){
  const i=Number(i0),p=seed(i);if(!p)continue;
  fill(p,values,i===59?'https://burgerking.hu/kinalatunk/crispy-chicken/':restaurantBKP);
  if(i===59){p.nutritionEstimate=true;p.nutritionMenuNote='Поживність стандартної порції з картки продукту; вага орієнтовна'}
  if(i===68)p.nutritionEstimate=true;
 }
 for(let [i0,rows] of Object.entries(restaurantNutritionSB)){
  const i=Number(i0),p=seed(i);if(!p)continue;
  const [g,...v]=rows[0];fill(p,[...v.map(x=>x*100/g),g],restaurantSBP);
  const names=i===87?['Short']:['Tall','Grande','Venti'];
  sizes(p,rows.map(r=>r[0]),names);p.portionName=names[0];
  p.menuPortionNutrition=menuPortionRows(rows);
  p.nutritionEstimate=true;
  p.nutritionMenuNote=[88,102,103].includes(i)?'Стандартний рецепт; дані за розміром':'Стандартний рецепт із напівзнежиреним молоком';
 }
 // Official Pizza Me slice chart conflicts with its own energy/macronutrient totals.
 // Do not fill missing values with zero or present unreliable data as known.
 for(let i=69;i<=83;i++){
  const p=seed(i);if(!p)continue;
  p.sourceUrl='https://pizzame.hu/wp-content/uploads/2023/10/PM_tapanyag-szelet-HU-1920x1358.jpg';
  p.nutritionMenuNote='КБЖВ не підтверджено: у таблиці закладу є розбіжності';
  p.menuNutritionAudit='2026-12-30';changed=true;
 }
 const tea=seed(104);if(tea){tea.sourceUrl=restaurantSBP;tea.nutritionMenuNote='Для цього напою немає підтверджених значень у таблиці';tea.menuNutritionAudit='2026-12-30';changed=true}
 if(changed)save();
}
