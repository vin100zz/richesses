const $ = s => document.querySelector(s)
const money = n => n.toLocaleString('fr-FR') + ' $'
const key = 'latitude.partie.v1'
const initial = () => ({turn:0,players:[0,1].map((_,i)=>({pos:i?0:2,cash:4800,assets:[0,0,0,0]}))})
const base = [1200,980,850,1050]
const yields = [180,140,110,150]
const income = p => p.assets.reduce((sum,n,i)=>sum+n*yields[i]+25*n*(n-1),0)
const wealth = p => p.assets.reduce((sum,n,i)=>sum+n*base[i],p.cash)
const dialog = $('dialog')
let game = initial(), selected = 0, offline = false
function warn(){ $('#notice').textContent='Sauvegarde locale indisponible. Gardez cette fenêtre ouverte.' }
try {game = JSON.parse(localStorage.getItem(key)) || initial()} catch {warn()}
const player = () => game.players[game.turn%2]
const price = i => base[i]+game.players.reduce((v,p)=>v+p.assets[i]*160,0)-discount(i)
const finished = () => game.turn>=20
for(const [selector,name] of Object.entries({'.brand':'compass','.turn':'user','.wallet':'wallet','.round':'round','.menu':'menu'}))
  $(selector).insertAdjacentHTML('afterbegin',icon(name))
$('.cards').innerHTML=items.map(([place,name],i)=>
  `<button class="card" style="--pos:${i%2*100}% ${i>1?100:0}%">
    <span class="country"><svg aria-hidden="true" viewBox="0 0 30 20">${flags[i]}</svg>${place}</span>
    <span class="scene"></span>
    <span class="badge"></span>
    <span class="name">${name}</span>
    <span class="price"><i class="coin"></i><b></b></span>
    <span class="stock">${icon('box')}<span></span></span>
    <span class="tick">${icon('check')}</span>
  </button>`).join('')
const cards = [...document.querySelectorAll('.card')]
cards.forEach((card,i)=>card.onclick=()=>{
  selected=i
  render()
  card.scrollIntoView({block:'nearest',inline:'nearest'})
})
function render(){
  const p=player(), cost=price(selected), left=p.cash-cost
  $('#round').textContent='Manche '+Math.min(10,1+Math.floor(game.turn/2))+' / 10'
  $('.players').innerHTML=game.players.map((q,i)=>`<div class="player">${pawn(i+1)}Joueur ${i+1}<span>·　${money(wealth(q))}</span></div>`).join('')
  $('#turn').textContent=finished()?'Partie terminée':'Joueur '+(game.turn%2+1)+' · À vous'
  $('#balance').textContent=money(p.cash)
  cards.forEach((card,i)=>{
    card.setAttribute('aria-pressed',String(selected===i))
    card.querySelector('b').textContent=money(price(i))
    card.querySelector('.stock span').textContent=p.assets[i]+' en stock'
  })
  const stats=[['Revenu actuel',money(income(p))],['Gain / manche','+ '+money(yields[selected]+50*p.assets[selected])],['Après achat',left<0?'Solde insuffisant':money(left)]]
  $('.stats').innerHTML=stats.map(([label,value],i)=>`<div class="row">${icon(['coins','up','wallet'][i])}<div><span>${label}</span><b>${value}</b></div></div>`).join('')
  $('#buy').innerHTML=icon('cart')+'Acheter · '+money(cost)
  $('#buy').disabled=finished()||left<0
  $('#pass').disabled=finished()
}
function play(buy){
  const p=player()
  if(finished()||dialog.open||moving||!game.roll)return
  if(buy){
    if(price(selected)>p.cash)return
    p.cash-=price(selected)
    p.assets[selected]++
  }
  game.roll=null
  game.turn++
  if(game.turn%2===0) game.players.forEach(q=>q.cash+=income(q))
  save()
  render()
  zoom=1
  window.scrollTo(0,0)
  if(finished())market()
  else board()
  show(true)
}
function save(){try{localStorage.setItem(key,JSON.stringify(game))}catch{warn()}}
function show(hand=false){
  const [a,b]=game.players.map(wealth)
  const result=a===b?'Égalité !':'Joueur '+(a>b?1:2)+' gagne !'
  $('dialog h2').textContent=finished()?result:hand?'Au joueur '+(game.turn%2+1):'Latitude'
  $('#details').innerHTML=`<p>Patrimoine<br>Joueur 1 · ${money(a)}<br>Joueur 2 · ${money(b)}</p>`+
    (hand||finished()?'':`<p>À deux sur cet appareil, lancez les dés puis ouvrez le marché. Un pays réduit le prix du titre local de 200 $. Une case spéciale offre de 80 à 180 $ de remise sur le titre de votre choix. Achetez un titre ou passez.</p><p> Chaque achat augmente son prix de 160 $ pour tous. Chaque titre identique déjà détenu ajoute 50 $ au gain du suivant.</p><p>Les deux joueurs touchent leurs revenus en fin de manche. Après 10 manches, le plus grand patrimoine gagne (solde et titres à leur prix initial).</p><p id="network">${offline?'Disponible hors ligne':'Mode hors ligne non confirmé'}</p>`)
  $('#resume').textContent=finished()?'Voir le marché':hand?'Jouer':'Continuer'
  $('#reset').hidden=hand&&!finished()
  dialog.showModal()
}
$('.menu').onclick=()=>show()
$('#resume').onclick=()=>dialog.close()
$('#reset').onclick=()=>{
  if(!finished()&&(game.turn||game.roll)&&!confirm('Remplacer la partie en cours ?'))return
  game=initial()
  zoom=1
  board()
  selected=0
  $('.cards').scrollLeft=0
  save()
  dialog.close()
  render()
}
$('#buy').onclick=()=>play(true)
$('#pass').onclick=()=>play(false)
initBoard()
render()
if(finished()||(!game.turn&&!game.roll))show()
if('serviceWorker' in navigator && location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    offline=true
    if($('#network')) $('#network').textContent='Disponible hors ligne'
  }).catch(()=>$('#notice').textContent='Installation hors ligne impossible. Vérifiez la connexion.')
}else $('#notice').textContent='Pour le mode hors ligne, ouvrez le jeu sur localhost ou en HTTPS.'
