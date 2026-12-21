const http=require('node:http'), fs=require('node:fs')
const types={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css',png:'image/png',svg:'image/svg+xml',webmanifest:'application/manifest+json'}
module.exports=http.createServer((req,res)=>{
 const path=req.url.split('?')[0]
 const file=path==='/'?'index.html':path.slice(1)
 if(!/^(index\.html|(plateau|bilan)\.(css|js)|(dessin|titres|moteur|jeu)\.js|sw\.js|favicon\.svg|(art|icons|atlas|favicon-32|apple-touch-icon|panoramas|relief|icon-192|icon-512)\.png|app\.webmanifest)$/.test(file))return res.writeHead(404).end()
 res.setHeader('Content-Type',types[file.split('.')[1]])
 res.end(fs.readFileSync(__dirname+'/'+file))
}).listen(Number(process.env.PORT ?? 4188),'127.0.0.1',function(){console.log('http://127.0.0.1:'+this.address().port)})
