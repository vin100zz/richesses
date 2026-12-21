// Latitude hors ligne et toujours à jour. Chaque fichier est demandé au réseau : le navigateur
// vérifie seulement s'il a changé, et la copie sur l'appareil est rafraîchie. La copie sert hors
// connexion, ou si le réseau tarde. Rien à changer ici pour publier une mise à jour : un nouveau
// fichier s'ajoute seulement à files (et au serveur local) pour être disponible hors ligne.
const cacheName='latitude'
const patience=4000
const files=['./index.html','./jeu.js','./bilan.js','./bilan.css','./moteur.js','./titres.js','./dessin.js','./icons.png','./art.png','./plateau.js','./plateau.css','./atlas.png','./relief.png','./app.webmanifest','./favicon.svg','./favicon-32.png','./apple-touch-icon.png','./icon-192.png','./icon-512.png']
const scope=self.registration.scope
const urls=new Set(files.map(f=>new URL(f,scope).href))
const index=new URL('./index.html',scope).href
const key=address=>{const url=new URL(address);url.search='';return url.href===scope?index:url.href}
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName)
  .then(cache=>cache.addAll([...urls].map(url=>new Request(url,{cache:'reload'}))))
  .then(()=>self.skipWaiting())))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  // Le domaine est partagé avec d'autres jeux : seules les anciennes copies de Latitude sont effacées.
  for(const name of await caches.keys())if(name.startsWith('latitude-'))await caches.delete(name)
  await self.clients.claim()
})()))
// Réponse marquée « à revérifier » : sinon, après un rechargement, le navigateur peut reprendre
// pendant dix minutes (en-tête de GitHub Pages) un script encore en mémoire, sans repasser ici.
const fresh=response=>{
  const headers=new Headers(response.headers)
  headers.set('Cache-Control','no-cache')
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers})
}
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const url=key(event.request.url)
  if(!urls.has(url))return
  let copy=null
  const network=fetch(url,{cache:'no-cache'}).then(response=>{
    if(response.ok)copy=response.clone()
    return response
  })
  event.waitUntil(network.then(()=>copy&&caches.open(cacheName).then(cache=>cache.put(url,copy))).catch(()=>{}))
  event.respondWith((async()=>{
    try{
      const response=await Promise.race([network,new Promise(resolve=>setTimeout(resolve,patience))])
      if(response&&response.ok)return fresh(response)
    }catch{}
    const copy=await caches.match(url,{cacheName})
    return copy?fresh(copy):network
  })())
})
// La page le demande à chaque retour au premier plan : une version publiée entre-temps
// est téléchargée, et la page est prévenue pour se recharger.
self.addEventListener('message',event=>{
  if(event.data!=='check')return
  event.waitUntil((async()=>{
    const cache=await caches.open(cacheName)
    let changed=false
    for(const url of urls){
      if(!/\.(html|js|css|webmanifest)$/.test(url))continue
      const response=await fetch(url,{cache:'no-cache'}).catch(()=>null)
      if(!response||!response.ok)return
      const old=await cache.match(url)
      if(!old||await old.text()!==await response.clone().text())changed=true
      await cache.put(url,response)
    }
    if(changed&&event.source)event.source.postMessage('updated')
  })())
})
