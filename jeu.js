const dialog=$('dialog')
let screenMode='board',basket=[],lots=[],onlineReady=false
function save(){
  try{localStorage.setItem(key,JSON.stringify(game))}
  catch{$('#notice').textContent='Sauvegarde impossible sur cet appareil.'}
}
const button=(task,text,id='',css='soft',disabled=false)=>`<button data-do="${task}" data-id="${id}" class="${css}" ${disabled?'disabled':''}>${text}</button>`
const primary=(task,text,id='',disabled=false)=>button(task,text,id,'btn',disabled)
const back=()=>button('board','‹ Plateau')
function popup(html,locked=false){
  dialog.innerHTML=html
  dialog.oncancel=e=>{if(locked)e.preventDefault()}
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
function header(){
  const pages=['board','resources','cards']
  $('header').innerHTML=`<div class="brand">${icon('compass')}Latitude</div><nav>${pages.map((m,i)=>button(m,icon(['compass','box','cards'][i])+['Plateau','Ressources','Cartes'][i],'',m===screenMode?'active':'')).join('')}</nav>
  <div class="round">${icon('round')}<span id="time">Tour ${Math.min(game.round,['express','conquest'].includes(game.mode)?10:Infinity)}</span><button aria-label="Menu" data-do="menu">${icon('menu')}</button></div>`
}
function page(type,html){
  screenMode=type
  header()
  $('#view').hidden=$('footer').hidden=true
  $('main').hidden=false
  $('main').innerHTML=html
  window.scrollTo(0,0)
}
const help=`<details><summary>Règles de Latitude</summary>
<p>Avancez de la somme des deux dés. Un double coûte autant de millions d’euros que la valeur d’un dé. Vous pouvez passer l’animation.</p>
<p>Une zone propose jusqu’à six achats parmi les titres libres. Son médaillon indique la production sur laquelle vous devez payer les autres détenteurs, même si vous en possédez aussi. Le paiement est automatique dès 30 %. À 50 %, vous détenez un monopole. Six titres donnent le monopole total.</p>
<p>Les choix continentaux prolongent vos collections, hors États-Unis, Russie, Inde et Chine. Le choix mondial s’ouvre après un tour de carte. Une prime rapporte 500 000 € par point. La douane fait perdre un tour.</p>
<p>À trois et plus, après un tour de carte, les enchères imposent de vendre autant de titres que le dé rouge, en gardant les groupes de quatre ou plus ensemble. Le Joker annule une vente. À deux, ces cases sont neutres.</p>
<p>Consultez Cartes pour céder des titres avant de lancer les dés. Une dette impayable entraîne la faillite. Le patrimoine additionne les liquidités et le prix initial des titres.</p>
<p>Les valeurs sont des paramètres de jeu. Hors blé, les redevances sont des estimations propres à Latitude. Les événements sont originaux.</p></details>`
const network=()=>'<small id="network">'+(onlineReady?'Disponible hors ligne':'Préparation hors ligne…')+'</small>'
function setup(first=false){
  popup(`<div class="hero"></div><h2>${icon('compass')} Latitude</h2><p>28 zones · 24 ressources · 144 titres</p>
  <label>Joueurs<select id="players"><option value="1">Solo contre Maya</option>${[2,3,4,5,6].map(n=>`<option value="${n}">${n} joueurs sur cet appareil</option>`).join('')}</select></label>
  <label>Partie<select id="mode"><option value="express">Express · 10 manches</option><option value="classic">Classique · Dernier en lice</option><option value="chrono">Chrono · 30 minutes</option><option value="conquest">Conquête · 10 manches</option></select></label>
  <label hidden id="regionLabel">Région<select id="region">${Object.entries(regions).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>
  ${help}${network()}${primary('start',first?'Commencer':'Remplacer la partie')}${first?'':button('close','Annuler')}`,first)
  $('#mode').onchange=()=>$('#regionLabel').hidden=$('#mode').value!=='conquest'
}
function start(){
  const n=+$('#players').value
  game=initial(Math.max(2,n),n===1,$('#mode').value,$('#region').value)
  zoom=1
  dialog.close()
  save()
  board()
}
function scores(){
  const rank=[...game.players].sort((a,b)=>Number(a.out)-Number(b.out)||(game.mode==='conquest'?regionScore(b)-regionScore(a):0)||worth(b)-worth(a))
  return rank.map(p=>row(`<span style="color:${colors[p.id]}">${p.name}</span> · ${portfolio(p).length} titres${game.mode==='conquest'?' · '+regionScore(p)+' ciblés':''}`,p.joined?'Associé':p.out?'Éliminé':short(worth(p)))).join('')
}
function menu(){
  popup(`<small>${modes[game.mode]} ${game.mode==='conquest'?' · '+regions[game.region]:''}</small><h2>Patrimoine</h2>${scores()}
  <details><summary>Journal des opérations</summary>${game.log.map(s=>'<p>'+s+'</p>').join('')||'Aucune opération'}</details>
  ${help}${network()}${primary('close','Continuer')}${button('setup','Nouvelle partie')}`)
}
function finish(){
  const ranking=live().sort((a,b)=>(game.mode==='conquest'?regionScore(b)-regionScore(a):0)||worth(b)-worth(a))
  const top=ranking[0]
  const winners=ranking.filter(p=>worth(p)===worth(top)&&(game.mode!=='conquest'||regionScore(p)===regionScore(top)))
  popup(`<small>Fin de partie · ${modes[game.mode]}</small><h2>${winners.length>1?'Égalité':top.name==='Vous'?'Vous gagnez !':top.name+' gagne !'}</h2><p>${game.last||''}</p>${scores()}${primary('setup','Nouvelle partie')}${button('close','Consulter le plateau')}`)
}
function catalogue(){
  page('resources',title('Atlas des productions','Les 24 ressources',icon('cards')+'144 titres · 6 par ressource')+
    '<div class="shelf">'+names.map((n,i)=>button('resource',medal(i)+n,i,'item')).join('')+'</div>')
}
function list(ids){
  return ids.map(id=>{
    const t=titles[id], owner=game.players[game.owners[id]]
    return button('detail',medal(t.r)+`<span>${t.name} · ${t.share} %<em>${t.country} · ${owner?.name||'Disponible'}</em></span><b>${short(t.cost)}</b>`,id,'entry')
  }).join('')
}
function resource(r){
  popup(`<small>Production mondiale</small><h2>${names[r]}</h2>${live().map(p=>row(p.name,part(p,r)+' % · '+short(royalty(r,part(p,r))))).join('')}${list(titles.filter(t=>t.r===r).map(t=>t.id))}${button('close','Fermer')}`)
}
function inspect(i){
  const [, ,k,z]=stops[i]
  const info={customs:'Le prochain tour est sauté.',prize:'La banque verse 500 000 € par point.',star:'Protection contre une vente forcée, à trois joueurs ou plus.',news:'Tirez une carte parmi les 14 actualités.',hammer:'Vente forcée après un tour de carte, à trois joueurs ou plus.'}
  popup(`<small>Étape ${i+1} / ${stops.length}</small><h2>${label(i)}</h2>${z?'<p>Redevances · '+names[k]+'</p>'+list(titles.filter(t=>zones[t.zone]===z).map(t=>t.id)):'<p>'+(info[k]||'Complétez une production que vous possédez déjà.')+'</p>'}${button('close','Fermer')}`)
}
function titleCard(t,action){
  const pos=t.r===1||t.r===2?'100% 100%':t.r===0||t.r===3?'0% 0%':null
  const flag=t.country==='France'?'<svg viewBox="0 0 30 20"><path fill="#1856a7" d="M0 0h10v20H0z"/><path fill="#df3445" d="M20 0h10v20H20z"/></svg>':t.country==='Brésil'?'<svg viewBox="0 0 30 20">'+flags[0]+'</svg>':''
  const img=pos?art(pos,'cards','Titre d’exploitation'):'<div class="picture atlasPic"></div><div class="pill">'+icon('cards')+'Titre d’exploitation</div>'
  return `<article>${img}<div class="inside">${medal(t.r)}<div class="country">${flag}${t.country}</div>
    <h2>${t.name}</h2><div class="data">${row('Production mondiale',t.share+' %')}<div class="bar" style="--share:${t.share}%"></div>
    <small>Redevances${t.r?' · Latitude':''}</small>${thresholds.map(v=>row('Dès '+v+' %',money(royalty(t.r,v)))).join('')}</div>
    ${action}</div></article>`
}
function detail(id){
  const t=titles[id]
  const allowed=screenMode==='market'&&available().includes(t)
  const owner=game.players[game.owners[id]]
  const current=part(player(),t.r)
  const projected=current+basket.filter(i=>i!==id&&titles[i].r===t.r).reduce((sum,i)=>sum+titles[i].share,0)+t.share
  const preview=allowed?row('Votre part après achat',projected+' %')+row('Redevance potentielle',short(royalty(t.r,projected))):''
  const controls=allowed?primary('toggle',basket.includes(id)?'Retirer du panier':'Ajouter · '+money(t.cost),id,!basket.includes(id)&&!canAdd(id)):row(owner?.name||'Prix du titre',money(t.cost))
  popup(titleCard(t,preview+controls)+button('close','Retour'))
}
function newsCard(i,action){
  const [name,value,text]=news[i]
  const cash=game.roll&&game.event===i?drawAmount():value*100000
  return `<article class="news">${art('100% 0%','news','Actualité')}<div class="inside"><small>Bulletin économique</small><h2>${name}</h2><p>${text}</p>
  <div class="reward">${icon('coins')}<div><span>${cash<0?'À verser à la banque':'Prime de la banque'}</span><b>${cash>0?'+ ':''}${money(cash)}${news[i][3]&&!action?' / titre':''}</b></div></div>${action}</div></article>`
}
function jokerCard(action){
  return `<article class="wild">${art('0% 100%','star','Joker')}<div class="inside"><small>Protection · Usage unique</small><h2>À l’abri des enchères</h2><p>Conservez cette carte. Lors d’une vente forcée, jouez-la pour garder tous vos titres.</p>
    <div class="reward">${icon('hammer')}<div><span>Effet du Joker</span><b>Une vente annulée</b></div></div>${action}</div></article>`
}
function collection(id=player().id){
  const p=game.players[id], owned=portfolio(p)
  const tabs=game.players.map(q=>button('collection',q.name,q.id,'soft '+(p===q?'chosen':''))).join('')
  const alliance=!game.over&&!game.roll&&p===player()&&!p.ally&&live().some(q=>q!==p&&!q.ally)&&live().length>2
  const trade=!game.over&&!game.roll&&p===player()&&owned.length
  const deck=titleCard(titles[4],button('resource','Consulter les titres',0))+newsCard(0,button('events','Les 14 actualités'))+jokerCard(button('rules',p.jokers+' en main · '+inventory()+' disponibles'))
  page('cards',title('Collection · Latitude','Mes cartes',short(worth(p))+' de patrimoine')+
    '<div class="tabs">'+tabs+'</div>'+row('Solde · '+short(p.cash),owned.length+' titres · '+p.jokers+' Joker(s)')+
    (owned.length?'<div class="holdings">'+names.map((name,r)=>{
      const share=part(p,r)
      const total=owned.filter(t=>t.r===r).length
      return share?row(name+' · '+share+' %'+(total===6?' · Monopole total':share>=50?' · Monopole':''),short(royalty(r,share))):''
    }).join('')+'</div>':'')+
    (owned.length?'<div class="entries">'+list(owned.map(t=>t.id))+'</div>':'')+
    (alliance?button('alliance','Former une alliance'):'')+
    (trade?button('trade','Vendre ou échanger des titres'):'')+
    '<h2>Les cartes du jeu</h2><div class="deck">'+deck+'</div>')
}
function events(){
  popup('<small>Actualités · 14 cartes</small>'+news.map(([n],i)=>button('event',n,i,'entry')).join('')+button('close','Fermer'))
}
const basketCost=()=>basket.reduce((sum,id)=>sum+titles[id].cost,0)
const funds=()=>player().cash+Math.min(0,balanceChange())
const canAdd=id=>basket.length<6&&basketCost()+titles[id].cost<=funds()
function charges(){
  return (game.roll[0]===game.roll[1]?row('Double · taxe',short(-game.roll[0]*1e6)):'')+
    payments().map(([p,v])=>row('Redevance · '+p.name,short(-v))).join('')+
    (balanceChange()+player().cash<0?'<p class="gold">Solde insuffisant. Vous serez en faillite.</p>':'')
}
function market(){
  const info=typeof kind()==='number'?'Redevances · '+names[kind()]:'Complétez vos productions'
  page('market',title(player().name+' · '+short(player().cash),label(player().pos),info)+
    '<div>'+back()+' <span class="a">'+info+'</span>'+charges()+'</div><div class="entries" id="offers"></div><div class="checkout"></div>')
  updateMarket()
}
function updateMarket(){
  const options=available()
  $('#offers').innerHTML=options.map(t=>{
    const checked=basket.includes(t.id)
    const projected=basket.filter(id=>titles[id].r===t.r).reduce((s,id)=>s+titles[id].share,part(player(),t.r))
    return `<div class="offer ${checked?'chosen':''}">${button('detail',medal(t.r)+'<span>'+t.name+' · '+t.share+' %<em>'+t.country+' · '+short(t.cost)+'</em><em>Votre part · '+projected+' %</em></span>',t.id,'entry')}${button('toggle',checked?'✓':'+',t.id,'add',!checked&&!canAdd(t.id))}</div>`
  }).join('')||'<p>Aucun titre disponible ici. '+(kind()==='compass'?'Le choix mondial nécessite un tour complet.':'')+'</p>'
  $('.checkout').innerHTML=row('Après règlement',money(player().cash+balanceChange()-basketCost()))+'<div class="buttons">'+button('pass','Passer')+primary('buy','Acheter ('+basket.length+'/6) · '+short(basketCost()),'',!basket.length)+'</div>'
}
function arrival(){
  const k=kind()
  if(typeof k==='number'||regions[k]||k==='compass'){market();return}
  if(auctionRequired()){chooseLots();return}
  let content
  if(k==='news')content=newsCard(game.event,primary('pass',drawAmount()<0?'Payer':'Encaisser'))
  else if(k==='star'&&live().length>2)content=jokerCard(primary('joker','Acheter · 3 000 000 €','',!inventory()||funds()<3000000))+button('pass','Passer')
  else {
    const explanation=k==='customs'?'Vous passerez votre prochain tour.':k==='prize'?'Prime de la banque · '+money(total()*500000):live().length===2?'Case neutre à deux joueurs.':!player().laps?'Les enchères commencent après un tour de carte.':'Aucun titre à céder.'
    content='<h2>'+label(player().pos)+'</h2><p>'+explanation+'</p>'+primary('pass','Continuer')
  }
  popup(charges()+content+button('close','Revoir la carte'))
}
function chooseLots(){
  const options=auctionLots()
  popup('<small>Dé rouge · '+game.roll[1]+'</small><h2>Enchères</h2><p>Sélectionnez '+auctionCount()+' titre(s). Les groupes de quatre titres ou plus sont indivisibles.</p>'+charges()+
    options.map((ids,i)=>button('lot',titles[ids[0]].name+' · '+ids.map(id=>titles[id].country).join(', '),i,'entry '+(lots.includes(ids[0])?'chosen':''))).join('')+
    primary('auction','Ouvrir la vente · '+lots.length+' titre(s)','',lots.length<auctionCount())+
    (player().jokers?button('protect','Utiliser un Joker'):'')+button('close','Revoir la carte'))
}
function auctionPanel(){
  const a=game.auction
  const next=a.bid+(a.leader<0?0:100000)
  popup('<small>Vente · <span id="seconds"></span></small><h2>'+money(a.bid)+'</h2><p>Offre de '+(game.players[a.leader]?.name||'la banque')+'</p><p>'+a.ids.map(i=>titles[i].name+' ('+titles[i].country+')').join(', ')+'</p>'+
    live().filter(p=>p!==player()&&p.id!==a.leader).map(p=>button('bid',p.name+' · '+money(next),p.id,'soft',p.cash<next)).join(''),true)
}
function alliance(){
  const p=player()
  popup('<h2>Former une alliance</h2><p>Une équipe joue avec un seul pion et partage ses titres et ses liquidités jusqu’à la fin de la partie. Chaque associé verse à la banque la moitié de la valeur initiale de ses titres.</p>'+
    row('Votre contribution',money(allianceFee(p)))+
    live().filter(q=>q!==p&&!q.ally).map(q=>button('join',q.name+' · '+money(allianceFee(q)),q.id,'soft',p.cash<allianceFee(p)||q.cash<allianceFee(q))).join('')+button('close','Annuler'))
}
function join(id){
  if(confirm('Les deux joueurs acceptent-ils de fusionner définitivement leurs portefeuilles ?')&&joinPlayers(id)){
    save();dialog.close();board()
  }
}
function trade(){
  const options=portfolio(player()).map(t=>`<option value="${t.id}">${t.name} · ${t.country} · ${short(t.cost)}</option>`).join('')
  popup(`<h2>Négocier</h2><p>Vente à la banque à moitié prix, ou échange d’une production entière entre joueurs.</p>
    <label>Titre<select id="give">${options}</select></label>
    <label>Acquéreur<select id="buyer"><option value="-1">Banque</option>${game.solo?'':live().filter(p=>p!==player()).map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select></label>
    <div id="terms"></div>${primary('deal','Proposer')}${button('close','Annuler')}`)
  $('#buyer').onchange=()=>{
    const b=game.players[+$('#buyer').value]
    $('#terms').innerHTML=b?`<label>En échange<select id="take"><option value="-1">Argent uniquement</option>${[...new Set(portfolio(b).map(t=>t.r))].map(r=>`<option value="${r}">${names[r]}</option>`).join('')}</select></label><label>Prix en euros<input id="amount" type="number" min="0" step="100000" value="0"></label>`:''
  }
}
function deal(){
  const p=player(),b=game.players[+$('#buyer').value],t=titles[+$('#give').value]
  const price=b?+$('#amount').value:t.cost/2
  const send=portfolio(p).filter(x=>x.r===t.r)
  const receive=b?portfolio(b).filter(x=>x.r===+$('#take').value):[]
  const all=!!b||send.length>=4
  const amount=all&&!b?send.reduce((s,x)=>s+x.cost/2,0):price
  if(b&&(!Number.isSafeInteger(amount)||amount<0||amount>b.cash||(!receive.length&&!amount)))return alert('Vérifiez le prix et le solde de l’acquéreur.')
  const message=(b?.name||'Banque')+' achète '+(all?send.length:1)+' titre(s) '+t.name+' pour '+money(amount)+(receive.length?' et '+receive.length+' titre(s) '+receive[0].name:'')
  if(!confirm(message+' · Accord des parties ?'))return
  for(const x of all?send:[t])game.owners[x.id]=b?.id??-1
  for(const x of receive)game.owners[x.id]=p.id
  p.cash+=amount
  if(b)b.cash-=amount
  note(message);save();dialog.close();collection()
}
function afterTurn(){
  basket=[];lots=[]
  save();dialog.close();board()
  if(game.over){finish();return}
  if(bot()){computer();return}
  if(!game.solo)popup('<small>Passage de main</small><h2>'+player().name+'</h2><p>'+game.last+'</p>'+scores()+primary('close','Jouer'))
}
function complete(ids=[],action=''){
  if(settle(ids,action))afterTurn()
}
async function computer(){
  if(!game.roll)await launch()
  const ids=computerChoice()
  $('#result').textContent='Maya · '+label(player().pos)+' · '+(ids.length?ids.length+' titre(s) sélectionné(s)':'Aucun achat')
  await new Promise(resolve=>setTimeout(resolve,reduced.matches?150:1250))
  complete(ids)
}
const commands={
  board,finish,resources:catalogue,cards:()=>collection(),menu,setup:()=>setup(),start,close:()=>dialog.close(),
  inspect,resource,detail,collection,trade,deal,alliance,join,events,event:i=>popup(newsCard(i,'')+button('events','Retour')+button('close','Fermer')),
  rules:()=>popup(jokerCard(row('Prix','3 000 000 €'))+button('close','Fermer')),
  roll:launch,pass:()=>complete(),buy:()=>complete(basket),joker:()=>complete([],'joker'),protect:()=>complete([],'protect'),
  toggle:id=>{
    if(basket.includes(id))basket=basket.filter(i=>i!==id)
    else if(canAdd(id))basket.push(id)
    dialog.close();updateMarket()
  },
  lot:i=>{
    const ids=auctionLots()[i]
    if(lots.includes(ids[0]))lots=lots.filter(x=>!ids.includes(x))
    else if(lots.length<auctionCount())lots.push(...ids)
    chooseLots()
  },
  auction:()=>{startAuction(lots);if(game.auction){save();auctionPanel()}},
  bid:id=>{bid(id);save();auctionPanel()}
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-do]')
  if(!target||target.disabled)return
  const task=target.dataset.do
  if(moving){if(task==='roll')skip=true;return}
  if(bot()||game.auction&&task!=='bid')return
  commands[task](+target.dataset.id)
})
function clock(){
  if(game.over||moving)return
  if(game.auction){
    const sec=Math.ceil((game.auction.until-Date.now())/1000)
    if(sec<=0){closeAuction();afterTurn()}
    else $('#seconds').textContent=sec+' s'
  }else if(game.end){
    const left=Math.max(0,Math.ceil((game.end-Date.now())/1000))
    $('#time').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
    if(!left&&!game.roll&&!dialog.open){
      game.over=true;save();board();finish()
    }
  }
}
let saved
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
game=saved||initial()
initMap()
board()
if(!saved)setup(true)
else if(game.over)finish()
else if(game.auction)auctionPanel()
else if(bot())computer()
setInterval(clock,250)
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    onlineReady=true
    if($('#network'))$('#network').textContent='Disponible hors ligne'
  }).catch(()=>$('#notice').textContent='Installation hors ligne impossible. Vérifiez la connexion.')
}
