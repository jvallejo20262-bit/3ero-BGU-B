/* Busca versiones nuevas al abrir y al volver a la app. Cambia de versión al abrir o cuando la app queda en segundo plano, para no interrumpir. */
(()=>{if(!('serviceWorker'in navigator))return;const inicio=Date.now(),habia=!!navigator.serviceWorker.controller;let cambiando=false;
navigator.serviceWorker.addEventListener('controllerchange',()=>{if(habia&&!cambiando){cambiando=true;location.reload()}});
addEventListener('load',async()=>{try{const g=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});const aplica=()=>{if(g.waiting&&habia&&!document.querySelector('[aria-modal="true"]')&&(document.hidden||Date.now()-inicio<8000))g.waiting.postMessage('activar')};
aplica();g.addEventListener('updatefound',()=>{const n=g.installing;n&&n.addEventListener('statechange',()=>{if(n.state==='installed')aplica()})});
document.addEventListener('visibilitychange',()=>{if(document.hidden)aplica();else g.update().catch(()=>{})});setInterval(()=>g.update().catch(()=>{}),18e5)}catch{}
navigator.storage&&navigator.storage.persist&&navigator.storage.persist().catch(()=>{})})})();
