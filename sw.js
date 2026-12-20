const version='latitude-v8'
const files=['./','./index.html','./jeu.js','./moteur.js','./titres.js','./dessin.js','./icons.png','./art.png','./plateau.js','./plateau.css','./atlas.png','./relief.png','./app.webmanifest','./favicon.svg','./favicon-32.png','./apple-touch-icon.png','./icon-192.png','./icon-512.png']
self.addEventListener('install',event=>event.waitUntil(caches.open(version).then(cache=>cache.addAll(files))))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('latitude-')&&name!==version)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  url.search=''
  if(event.request.method==='GET'&&files.some(f=>new URL(f,self.registration.scope).href===url.href))
    event.respondWith(caches.open(version).then(cache=>cache.match(url.href)).then(hit=>hit||fetch(event.request)))
})
