// Préférences propres à l’appareil, indépendantes de la sauvegarde de partie.
const prefs={speed:2,sound:false,light:false}
let audioContext,previous,toastTimer,selected,period=0,allShares=false,byTitles=false
const pawnFor=p=>pawn((p.pawn??p.id)+1)
const signed=v=>(v>0?'+':'')+short(v)
const ranking=()=>live().sort((a,b)=>worth(b)-worth(a))
function initBilan(){
  try{Object.assign(prefs,JSON.parse(localStorage.getItem('latitude.preferences')))}catch{}
  document.body.classList.toggle('light',prefs.light)
  $('#view').insertAdjacentHTML('beforeend','<div class="score"></div><div class="actions"></div><div class="toast" role="status" hidden></div>')
  const legends=['Actualité','Joker','Enchères','Choix'].map((name,i)=>'<span>'+icon(['news','star','hammer','compass'][i])+name+'</span>')
  $('#view').insertAdjacentHTML('beforeend','<div class="legend2">'+legends.join('')+'</div>')
  resetFeedback()
  mobile.addEventListener('change',()=>{if(screenMode==='dashboard')dashboard(selected)})
  document.addEventListener('click',()=>{if(prefs.sound)unlockAudio()},{capture:true})
}
function unlockAudio(){
  if(!window.AudioContext)return
  audioContext??=new AudioContext()
  if(audioContext.state==='suspended')audioContext.resume().catch(()=>{})
}
function tone(hz){
  if(!prefs.sound||!audioContext)return
  const ctx=audioContext,t=ctx.currentTime,osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.frequency.value=hz
  gain.gain.setValueAtTime(.0001,t)
  gain.gain.exponentialRampToValueAtTime(.045,t+.015)
  gain.gain.exponentialRampToValueAtTime(.0001,t+.25)
  osc.connect(gain).connect(ctx.destination)
  osc.start();osc.stop(t+.26)
}
paths.sound='<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>'
paths.sun='<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>'

paths.mute='<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>'
paths.moon='<path d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/>'
function controls(){
  const control=(name,label,content)=>'<button data-do="'+name+'" aria-label="'+label+'" title="'+label+'">'+content+'</button>'
  $('.actions').innerHTML=control('sound',prefs.sound?'Couper le son':'Activer le son',icon(prefs.sound?'sound':'mute'))+
    control('theme',prefs.light?'Mode sombre':'Mode clair',icon(prefs.light?'moon':'sun'))+
    (game.solo?control('speed','Vitesse de l’ordinateur','<b class="a">IA ×'+prefs.speed+'</b>'):'')
}
function preference(name){
  prefs[name]=name==='speed'?prefs.speed%4*2||1:!prefs[name]
  document.body.classList.toggle('light',prefs.light)
  try{localStorage.setItem('latitude.preferences',JSON.stringify(prefs))}catch{}
  controls()
  if(name==='sound'&&prefs.sound){unlockAudio();tone(660)}
}
// Chaque secteur de l’anneau représente les titres détenus dans la zone.
function markOwners(){
  const nodes=document.querySelectorAll('.node')
  zones.forEach((zone,z)=>{
    const owners=titles.filter(t=>t.zone===z).map(t=>game.owners[t.id]).filter(id=>id>=0).sort()
    if(!owners.length)return
    const node=nodes[stops.findIndex(s=>s[3]===zone)]
    const ring=owners.map((id,i)=>tint(game.players[id])+' '+100*i/owners.length+'% '+100*(i+1)/owners.length+'%')
    node.style.setProperty('--ring','conic-gradient('+ring.join(',')+')')
    node.classList.add('owned')
    node.title=zone+' · '+[...new Set(owners)].map(id=>game.players[id].name+' × '+owners.filter(v=>v===id).length).join(', ')
    node.setAttribute('aria-label',node.title)
  })
}
function stateForFeedback(){
  return {last:game.events?.at(-1),owners:game.owners.slice(),out:game.players.map(p=>p.out),turn:game.last}
}
function resetFeedback(){
  previous=stateForFeedback()
  clearTimeout(toastTimer)
  $('.toast').hidden=true
  allShares=byTitles=false;period=0
}
function renderPanel(){
  controls()
  const score=$('.score')
  score.innerHTML=live().map(p=>'<button data-do="profile" data-id="'+p.id+'" class="person" style="--c:'+tint(p)+'">'+pawnFor(p)+'<span><b>'+p.name+'</b>'+short(worth(p))+'</span></button>').join('')
  const active=score.querySelector('[data-id="'+game.active+'"]')
  if(active)score.scrollLeft=active.offsetLeft-(score.clientWidth-active.offsetWidth)/2
  $('#result').classList.toggle('rolling',!!game.roll)
  if(game.roll&&!bot())$('.toast').hidden=true
  const before=previous
  previous=stateForFeedback()
  if(previous.last===before.last&&previous.turn===before.turn)return
  const list=previous.last===before.last?[]:game.events.slice(game.events.lastIndexOf(before.last)+1)
  const event=list.find(e=>e.title==='Faillite')||list.find(e=>game.solo&&!ai(game.players[e.id]))||list[0]
  // Ne pas effacer un gain en cours d’affichage pour un simple tour sans achat.
  if(!event&&!$('.toast').hidden)return
  const p=event&&game.players[event.id]
  const toast=$('.toast')
  const titleText=event?event.title:game.last
  const subtitle=event?[game.solo&&!ai(p)?'':p.name,event.detail].filter(Boolean).join(' · '):''
  const amt=event&&event.title!=='Faillite'?event.amount:0
  toast.innerHTML=(event?.r!=null?medal(event.r):icon('coins'))+'<div><b>'+titleText+'</b><span class="sub">'+subtitle+'</span></div>'+
    (amt?'<big class="'+(amt<0?'loss':'')+'">'+signed(amt)+'</big>':'')
  toast.hidden=false
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>toast.hidden=true,4200)
  tone(amt<0?294:amt>0?740:440)
  if(reduced.matches)return
  toast.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:240})
  if(amt)toast.querySelector('big').animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:470})
  for(const q of game.players){
    if(q.out&&!before.out[q.id])fly(pawnFor(q),$('.score'),$('.toast'),true)
    const received=portfolio(q).filter(t=>before.owners[t.id]!==q.id)
    const target=score.querySelector('[data-id="'+q.id+'"]')
    if(!received.length||!target)continue
    received.slice(0,3).forEach((t,i)=>fly(medal(t.r),toast,target,false,110*i))
    for(const r of new Set(received.map(t=>t.r))){
      const gain=received.filter(t=>t.r===r).reduce((s,t)=>s+t.share,0)
      if(part(q,r)>=50&&part(q,r)-gain<50){
        target.classList.add('glow')
        toast.querySelector('.sub').textContent=q.name+' · Monopole de '+names[r].toLowerCase()
        for(const node of document.querySelectorAll('.node'))if(stops[node.dataset.id][2]===r)node.firstChild.classList.add('glow')
      }
    }
  }
}
function fly(html,from,to,fade=false,delay=0){
  const a=from.getBoundingClientRect(),b=to.getBoundingClientRect()
  const el=document.createElement('div')
  el.className='flight';el.innerHTML=html;document.body.append(el)
  const at=r=>'translate('+ (r.left+r.width/2-20)+'px,'+(r.top+r.height/2-20)+'px)'
  el.animate([{transform:at(a),opacity:1},{transform:at(b)+' scale(.4)',opacity:0}],{duration:fade?800:650,delay,fill:'backwards'}).onfinish=()=>el.remove()
}
function seriesFor(p){
  const points=game.series.map(s=>({round:s.round,v:s.values[p.id]/1e6}))
  return period?points.slice(-period):points
}
function wealthChart(p,mini=false){
  const data=seriesFor(p)
  const w=mini?124:mobile.matches?362:850,h=mini?40:mobile.matches?138:183
  const pad=mini?3:44,edge=mini?3:18
  const values=data.map(d=>d.v),low=Math.min(...values),high=Math.max(...values)
  const step=Math.max(1,Math.ceil((high-low+1)/4))
  const floor=Math.max(0,Math.floor((high+low)/2-2*step))
  const max=Math.max(high,floor+4*step)
  const points=data.map(({v},i)=>[data.length===1?w/2:pad+i*(w-pad-edge)/(data.length-1),edge+(max-v)*(h-2*edge)/(max-floor)])
  const line=points.map(pt=>pt.join(',')).join(' ')
  const stroke=mini?tint(p):'var(--a)'
  const path='<polyline fill="none" stroke="'+stroke+'" stroke-width="'+(mini?2.5:3.5)+'" stroke-linejoin="round" points="'+line+'"/>'
  if(mini)return '<svg class="desktop spark" viewBox="0 0 124 40">'+path+'</svg>'
  const labels=[0,1,2,3,4].map(i=>{
    const y=edge+i*(h-2*edge)/4
    return '<text class="axis" x="0" y="'+(y+5)+'">'+(+((max-i*(max-floor)/4).toFixed(1))).toLocaleString('fr-FR')+'</text><path d="M'+pad+' '+y+'H'+(w-10)+'" stroke="currentColor" opacity=".15" stroke-dasharray="4 5"/>'
  }).join('')
  const ticks=new Set(Array.from({length:mobile.matches?5:7},(_,i)=>Math.round(i*(data.length-1)/(mobile.matches?4:6))))
  return '<svg class="chart" role="img" aria-label="Patrimoine en millions d’euros" viewBox="0 0 '+w+' '+(h+20)+'"><defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--a)" stop-opacity=".36"/><stop offset="1" stop-color="var(--a)" stop-opacity="0"/></linearGradient></defs>'+labels+
    '<polygon points="'+pad+','+h+' '+line+' '+(w-edge)+','+h+'" fill="url(#wash)"/>'+path+
    points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===points.length-1?6:3)+'" fill="var(--a)"/>'+(ticks.has(i)?'<text class="axis" text-anchor="middle" x="'+x+'" y="'+(h+14)+'">T'+data[i].round+'</text>':'')).join('')+'</svg>'
}
function holdings(p){
  const rows=names.map((n,r)=>({r,n,v:part(p,r)})).sort((a,b)=>b.v-a.v)
  return rows.slice(0,allShares?24:4).map(({r,n,v})=>{
    const total=titles.slice(6*r,6*r+6).reduce((sum,t)=>sum+t.share,0)
    const bars=live().map(q=>'<i style="--c:'+tint(q)+';--w:'+part(q,r)+'%"></i>').join('')+
      (total<100?'<i style="margin-left:auto;--c:var(--ink);--w:'+(100-total)+'%"></i>':'')
    const status=v>=50?'<b class="gold">Monopole</b>':'Encore '+(50-v)+' pts'
    return button('resource',medal(r)+'<b>'+n+'</b><span class="stack">'+bars+'</span><b class="a">'+v+' %</b><span class="sub">'+status+'</span><strong>'+short(royalty(r,v))+'</strong>',r,'holding')
  }).join('')
}
function transactions(p,limit){
  const records=(game.events||[]).filter(e=>e.id===p.id).reverse().slice(0,limit)
  return records.map(e=>{
    const symbol=e.r===null?'<span class="sq">'+icon('coins')+'</span>':medal(e.r)
    const details='Tour '+e.round+(e.detail?' · '+e.detail:'')
    return button('operation',symbol+'<span><b>'+e.title+'</b><span class="sub">'+details+'</span></span><strong class="'+(e.amount<0?'loss':'a')+'">'+signed(e.amount)+'</strong>',game.events.indexOf(e),'ops')
  }).join('')||'<p class="sub">Vos prochaines opérations apparaîtront ici.</p>'
}
function operation(i){
  const e=game.events[i]
  popup('<small>Tour '+e.round+' · '+game.players[e.id].name+'</small><h2>'+e.title+'</h2>'+row(e.detail,money(e.amount))+e.ids.map(id=>{
    const t=titles[id]
    return row(t.name+' · '+t.country,t.share+' %')
  }).join('')+button('close','Fermer'))
}
function dashboard(id){
  selected=id??(game.solo?live().find(q=>!ai(q))?.id:game.active)??game.active
  const p=game.players[selected],points=seriesFor(p),v=worth(p)
  const base=period?points[0].v*1e6:game.opening.values[p.id]
  const change=base?100*(v/base-1):0
  const order=ranking()
  if(byTitles)order.sort((a,b)=>portfolio(b).length-portfolio(a).length)
  const headerRow=(name,action,label)=>'<div class="split"><h2>'+name+'</h2>'+button(action,label,'','link')+'</div>'
  const rank=order.map((q,i)=>button('profile','<span class="inline"><b class="num">0'+(i+1)+'</b>'+pawnFor(q)+'<span><b style="color:'+tint(q)+'">'+q.name+'</b><span class="sub">'+portfolio(q).length+' titres</span></span></span>'+wealthChart(q,true)+'<strong>'+short(worth(q))+'</strong>',q.id,'rank split')).join('')
  const key=[...live().map(q=>[q.name,tint(q)]),['Libre','#58717c']].map(([n,c])=>'<span><i style="background:'+c+'"></i>'+n+'</span>').join('')
  page('dashboard','<div class="split"><div><small>Tour '+game.round+' · '+modes[game.mode]+'</small><h1>Bilan économique</h1></div>'+button('chooseProfile',pawnFor(p)+p.name+' ⌄','','tag')+'</div><div class="grid">'+
    '<section class="box"><div class="split"><small>Patrimoine · M€</small>'+button('period',period?'10 derniers tours ⌄':points[0].round===1?'Depuis le départ ⌄':'Depuis le tour '+points[0].round+' ⌄','','sub')+'</div><div class="inline"><h3>'+short(v)+'</h3>'+(base?'<span class="chip '+(change<0?'loss':'')+'">'+(change>=0?'↗ +':'↘ ')+change.toLocaleString('fr-FR',{maximumFractionDigits:1})+' %</span>':'')+'</div><button class="plot" data-do="points" aria-label="Détail par tour">'+wealthChart(p)+'</button><div class="moneyline"><span><span class="sub">Liquidités</span><b>'+short(p.cash)+'</b></span><span><span class="sub">Titres</span><b>'+short(v-p.cash)+'</b></span></div></section>'+
    '<section class="box ranks">'+headerRow('Classement','rankBy',byTitles?'Titres ⌄':'Patrimoine ⌄')+rank+'</section>'+
    '<section class="box">'+headerRow('Parts mondiales','shares',allShares?'Réduire ↑':'Tout voir ›')+'<div class="keyline"><div class="key">'+key+'</div><span class="sub">Redevance</span></div>'+holdings(p)+'</section>'+
    '<section class="box">'+headerRow('Opérations récentes','history','Historique ›')+transactions(p,4)+'</section></div>')
}
const bilanCommands={
  sound:()=>preference('sound'),speed:()=>preference('speed'),theme:()=>preference('light'),
  dashboard:()=>dashboard(),profile:id=>{dialog.close();dashboard(id)},
  chooseProfile:()=>popup('<h2>Joueurs</h2>'+game.players.map(p=>button('profile',p.name+(p.out?' · Hors classement':''),p.id)).join('')+button('close','Fermer')),
  period:()=>{period=period?0:10;dashboard(selected)},
  rankBy:()=>{byTitles=!byTitles;dashboard(selected)},
  shares:()=>{const y=scrollY;allShares=!allShares;dashboard(selected);scrollTo(0,y)},
  points:()=>popup('<h2>Patrimoine par tour</h2>'+seriesFor(game.players[selected]).reverse().map(pt=>row('Tour '+pt.round,money(Math.round(pt.v*1e6)))).join('')+button('close','Fermer')),
  history:()=>popup('<h2>Historique</h2>'+button('close','Fermer')+transactions(game.players[selected])),
  operation
}
