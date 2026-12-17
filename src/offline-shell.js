// Pages only. The shell includes the font, renderer, simulation and pack data.
(async function prepareOfflineTown(){
  if(!MP_BUILD.flags.offlineShell || !/^https?:$/.test(location.protocol)) return;
  function status(value){
    window.MP_OFFLINE_STATUS=value;
    window.dispatchEvent(new Event('mp-offline-change'));
  }
  status('checking');
  try {
    const url=new URL('./',location.href);
    const name='master-plan-offline-shell:'+url.pathname+':'+MP_BUILD.commit;
    const sw=navigator.serviceWorker;
    if(!sw || !window.caches) return status('unavailable');
    // Offline reloads can already have a controller. Never depend on a network update.
    if(sw.controller && await caches.match(url.href,{cacheName:name}))return status('ready');
    const registration=await sw.register('./offline-worker.js');
    // register() may resolve with yesterday's worker while a new build is online.
    if(registration.active && !registration.installing && !registration.waiting &&
       !await caches.match(url.href,{cacheName:name}))await registration.update();
    const worker=registration.installing || registration.waiting || registration.active;
    if(!worker)return status('unavailable');
    await new Promise((resolve,reject)=>{
      function check(){
        if(!['activated','redundant'].includes(worker.state))return;
        worker.removeEventListener('statechange',check);
        if(worker.state==='activated')resolve();else reject();
      }
      worker.addEventListener('statechange',check);
      check();
    });
    status(await caches.match(url.href,{cacheName:name})?'ready':'unavailable');
  }catch{status('unavailable');}
})();
