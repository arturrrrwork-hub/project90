let offlineReady=false,offlineStatus='Готую офлайн-режим…';
function offlineMessage(ok){
  offlineReady=ok;
  offlineStatus=ok?'✓ Застосунок готовий до роботи офлайн':'Офлайн-запуск не підтверджено. Відкрий Beta ще раз з інтернетом.';
  document.querySelectorAll('[data-offline]').forEach(node=>node.textContent=offlineStatus);
  updateSyncPill();
}
async function prepareOffline(){
  try{
    const registration=await navigator.serviceWorker.register('./sw.js',{scope:'./'});
    const timer=setTimeout(()=>offlineMessage(false),15000);
    function check(){
      const worker=registration.active;
      if(!worker||worker.state!=='activated')return;
      const channel=new MessageChannel();
      channel.port1.onmessage=e=>{clearTimeout(timer);offlineMessage(e.data==='ready');channel.port1.close()};
      worker.postMessage('check',[channel.port2]);
    }
    navigator.serviceWorker.addEventListener('controllerchange',check);
    const worker=registration.installing||registration.waiting||registration.active;
    worker?.addEventListener('statechange',check);
    check();
  }catch{offlineMessage(false)}
}
async function start(){
  await openJournal();
  migrateCatalog();migratePortionCatalog();migrateRestaurantNutrition();stockRows();render();
  window.addEventListener('offline',updateSyncPill);
  window.addEventListener('online',updateSyncPill);
  setInterval(refreshDay,30000);
  window.addEventListener('focus',refreshDay);
  prepareOffline();
}
start().catch(e=>{
  console.error(e);
  $('app').textContent='Не вдалося відкрити журнал. Не очищай дані сайту. Закрий інші вкладки Beta та спробуй знову.';
});
