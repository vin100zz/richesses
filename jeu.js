const dialog=$('dialog')
const eliminated=()=>game.solo&&!game.over&&!game.spectating&&!live().some(p=>!ai(p))
let screenMode='board',basket=[],lots=[],onlineReady=false
function save(){
  snapshot()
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
  const pages=['board','resources','cards','dashboard']
  $('header').innerHTML=`<div class="brand">${icon('compass')}Latitude</div><nav>${pages.map((m,i)=>button(m,icon(['compass','box','cards','up'][i])+['Plateau','Ressources','Cartes','Bilan'][i],'',m===screenMode?'active':'')).join('')}</nav>
  <div class="round">${icon('round')}<span id="time">Tour ${game.round+(game.mode==='conquest'?' / '+(game.limit||10):'')}</span><button aria-label="Menu" data-do="menu">${icon('menu')}</button></div>`
}
function page(type,html){
  $('main').className=type
  screenMode=type
  header()
  $('#view').hidden=$('footer').hidden=true
  $('main').hidden=false
  $('main').innerHTML=html
  window.scrollTo(0,0)
}
const guide=[
  ['But et départ','Le meilleur dé commence. Chacun avance avec deux dés. Classique se joue jusqu’au dernier survivant. En Express, chacun paie six titres aléatoires et le patrimoine départage les survivants après deux faillites ou une à deux joueurs. En Chrono, le patrimoine compte à la fin du temps. En Conquête, cumulez les titres du continent choisi.'],
  ['Marché et redevances','Achetez jusqu’à six titres. Le médaillon de la case désigne la ressource taxée. Chaque adversaire en détenant au moins 30 % reçoit des redevances, même si vous en possédez aussi. Les paliers suivants sont 50, 70 et 90 %. En mode manuel, réclamez-les sous dix secondes. Les IA les réclament immédiatement.'],
  ['Étapes spéciales','Un double coûte la valeur d’un dé en millions. Prime rapporte 500 000 € par point et entraîne des redevances sur le café. La douane fait passer un tour. Les choix continentaux complètent vos productions hors États-Unis, Russie, Inde et Chine. Le choix mondial demande un tour complet.'],
  ['Négociations et alliances','Dans Cartes, échangez des productions entières ou vendez à votre tour. Un acheteur peut proposer un autre prix. Les concurrents peuvent surenchérir. Le vendeur dispose de dix secondes après chaque offre pour accepter. À trois ou plus, deux partenaires peuvent fusionner. Chacun paie la moitié de ses titres. Vous pilotez votre équipe avec une IA.'],
  ['Enchères et faillite','Après un tour complet, le dé rouge fixe le nombre de titres à vendre. Les groupes de quatre ou plus restent ensemble. Chaque lot démarre à moitié prix. Surenchère minimale de 100 000 €, délai de dix secondes. Sans offre, la banque reprend le lot. Un Joker à 3 M€ annule une vente forcée. À deux, les cases Joker et Enchères sont neutres. La banque couvre les dettes en cas de faillite et remet les lots en vente si la partie continue.'],
  ['À propos de Latitude','Le parcours et les événements sont originaux. Hors blé, les redevances sont des estimations. Le patrimoine additionne liquidités et prix initiaux des titres.']
]
const help='<details><summary>Règles de Latitude</summary>'+guide.map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')+'</details>'
const network=()=>'<small id="network">'+(onlineReady?'Disponible hors ligne':'Préparation hors ligne…')+'</small>'
const options=(items)=>items.map((n,i)=>'<option value="'+i+'">'+n+'</option>').join('')
function setup(first=false){
  popup(`<div class="hero"></div><h2>${icon('compass')} Latitude</h2><p>28 zones · 24 ressources · 144 titres</p>
  <label>Joueurs<select id="players"><option value="1">Solo contre l’ordinateur</option>${[2,3,4,5,6].map(n=>`<option value="${n}">${n} joueurs sur cet appareil</option>`).join('')}</select></label>
  <div id="solo" class="pairFields"><label>Adversaires<select id="bots">${options(['1 IA','2 IA','3 IA','4 IA','5 IA'])}</select></label>
  <label>Niveau<select id="level"><option value="0">Facile</option><option value="1" selected>Normal</option><option value="2">Expert</option></select></label></div>
  <label>Partie<select id="mode"><option value="express">Express · 6 titres au départ</option><option value="classic">Classique · Dernier en lice</option><option value="chrono">Chrono · Patrimoine</option><option value="conquest">Conquête · Titres régionaux</option></select></label>
  <label hidden id="regionLabel">Région<select id="region">${Object.entries(regions).map(([v,n])=>`<option value="${v}">${n}</option>`).join('')}</select></label>
  <label hidden id="duration">Durée<select id="limit"></select></label>
  <label>Case de départ<select id="startPos">${options(stops.map((s,i)=>(i+1)+' · '+label(i)))}</select></label>
  <label>Redevances<select id="manual"><option value="1">À réclamer · 10 secondes</option><option value="0">Automatiques</option></select></label>
  ${help}${network()}${primary('start',first?'Tirer au sort':'Remplacer la partie')}${first?'':button('close','Annuler')}`,first||eliminated())
  $('#players').onchange=()=>$('#solo').hidden=$('#players').value!=='1'
  $('#mode').onchange=()=>{
    const conquest=$('#mode').value==='conquest'
    $('#regionLabel').hidden=!conquest
    $('#duration').hidden=!conquest&&$('#mode').value!=='chrono'
    $('#limit').innerHTML=(conquest?[10,15,20]:[30,15,45,60]).map(n=>'<option value="'+n+'">'+n+(conquest?' manches':' minutes')+'</option>').join('')
  }
}
let draft
function start(){
  const n=+$('#players').value,old=game
  game=initial(n===1?2+Number($('#bots').value):n,n===1,$('#mode').value,$('#region').value)
  prepare(+$('#level').value,+$('#startPos').value,+$('#limit').value,!!+$('#manual').value)
  draft=game
  game=old
  const order=draft.players.map((_,i)=>draft.players[(i+draft.active)%draft.players.length])
  popup('<small>Départ · '+label(draft.players[0].pos)+'</small><h2>'+order[0].name+(order[0].name==='Vous'?' commencez':' commence')+'</h2><p>'+draft.draws.join('<br>')+'</p>'+
    order.map((p,i)=>aiDraft(p)?'':'<label>'+p.name+' · pion<select class="pawnChoice" data-player="'+p.id+'">'+options(['Turquoise','Corail','Sable','Azur','Orchidée','Citron'])+'</select></label>').join('')+
    '<p id="duplicate"></p>'+primary('begin','Jouer')+button('setup','Retour'),true)
  dialog.querySelectorAll('.pawnChoice').forEach((el,i)=>{
    el.value=i
    el.onchange=()=>el.style.color=colors[el.value]
    el.onchange()
  })
}
const aiDraft=p=>draft.solo&&p.id>0
function begin(){
  const used=new Set()
  for(const el of dialog.querySelectorAll('.pawnChoice')){
    if(used.has(+el.value)){$('#duplicate').textContent='Choisissez une couleur différente par joueur.';return}
    used.add(+el.value)
    draft.players[el.dataset.player].pawn=+el.value
  }
  for(const p of draft.players.filter(aiDraft)){
    p.pawn=colors.findIndex((_,i)=>!used.has(i))
    used.add(p.pawn)
  }
  game=draft
  resetFeedback()
  if(game.mode==='chrono')game.end=Date.now()+game.limit*60000
  zoom=1
  afterTurn(false)
}
function scores(){
  const rank=[...game.players].sort((a,b)=>Number(a.out)-Number(b.out)||(game.mode==='conquest'?regionScore(b)-regionScore(a):worth(b)-worth(a)))
  return rank.map(p=>row(`<span style="color:${tint(p)}">${p.name}</span> · ${portfolio(p).length} titres${game.mode==='conquest'?' · '+regionScore(p)+' ciblés':''}`,p.joined?'Associé':p.out?'Éliminé':short(worth(p)))).join('')
}
function menu(){
  popup(`<small>${modes[game.mode]} ${game.mode==='conquest'?' · '+regions[game.region]:''}</small><h2>Patrimoine</h2>${scores()}
  <details><summary>Journal des opérations</summary>${game.log.map(s=>'<p>'+s+'</p>').join('')||'Aucune opération'}</details>
  ${help}${network()}${primary('close','Continuer')}${button('setup','Nouvelle partie')}`)
}
function finish(){
  const ranking=live().sort((a,b)=>(game.mode==='conquest'?regionScore(b)-regionScore(a):worth(b)-worth(a)))
  const top=ranking[0]
  const winners=ranking.filter(p=>game.mode==='conquest'?regionScore(p)===regionScore(top):worth(p)===worth(top))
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
  const info={customs:'Le prochain tour est sauté.',prize:'La banque verse 500 000 € par point. Redevances sur le café.',star:'Protection contre une vente forcée, à trois joueurs ou plus.',news:'Tirez une carte parmi les 14 actualités.',hammer:'Vente forcée après un tour de carte, à trois joueurs ou plus.'}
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
  const trade=!game.over&&!ai(p)&&!p.out&&owned.length&&!(game.roll&&auctionRequired())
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
    (trade?button('trade',p===player()?'Vendre ou échanger des titres':'Échanger des titres',p.id):'')+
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
    const explanation=k==='customs'?'Vous passerez votre prochain tour.':k==='prize'?'Prime de la banque · '+money(total()*500000)+' · Redevances sur le café':live().length===2?'Case neutre à deux joueurs.':!player().laps?'Les enchères commencent après un tour de carte.':'Aucun titre à céder.'
    content='<h2>'+label(player().pos)+'</h2><p>'+explanation+'</p>'+primary('pass','Continuer')
  }
  popup(charges()+content+button('close','Revoir la carte'))
}
function chooseLots(){
  const options=auctionLots()
  popup('<small>Dé rouge · '+game.roll[1]+'</small><h2>Enchères</h2><p>Sélectionnez '+auctionCount()+' titre(s). Les groupes de quatre titres ou plus sont indivisibles.</p>'+charges()+
    options.map((ids,i)=>button('lot',titles[ids[0]].name+' · '+ids.map(id=>titles[id].country).join(', '),i,'entry '+(lots.includes(ids[0])?'chosen':''))).join('')+
    primary('auction','Ouvrir la vente · '+lots.length+' titre(s)','',!validLots(lots))+
    (player().jokers?button('protect','Utiliser un Joker'):'')+button('close','Revoir la carte'))
}
let nextBotBid=0
function auctionPanel(){
  const a=game.auction,next=nextPrice(a),sale=a.type==='sale'
  const controls=live().filter(p=>!ai(p)&&p!==player()&&p.id!==a.leader)
  nextBotBid=Date.now()+1100
  popup('<small>'+(sale?'Négociation':a.type==='bank'?'Faillite':'Enchères')+' · <span id="seconds">10 s</span></small><h2>'+money(a.bid)+'</h2><p>Offre de '+(game.players[a.leader]?.name||'la banque')+'</p><p>'+describe(a.ids)+'</p>'+
    (a.queue?.length?'<p>Lots suivants · '+a.queue.length+'</p>':'')+
    (controls.length?'<label>Votre offre en euros<input id="raise" type="number" min="'+next+'" step="100000" value="'+next+'"></label>':'')+
    controls.map(p=>button('bid',p.name+' · Enchérir',p.id,'soft',p.cash<next)).join('')+
    (sale&&!bot()?primary('acceptSale','Accepter la vente')+button('rejectSale','Refuser'):'')+
    (!controls.length&&!sale&&!live().some(p=>ai(p)&&p!==player()&&p.id!==a.leader)?button('award','Adjuger maintenant'):''),true)
}
function alliance(){
  const p=player()
  popup('<h2>Former une alliance</h2><p>Un seul pion et un portefeuille commun jusqu’à la fin. Chaque associé verse la moitié de la valeur initiale de ses titres.</p>'+
    row('Votre contribution',money(allianceFee(p)))+
    live().filter(q=>q!==p&&!q.ally).map(q=>button('join',q.name+' · '+money(allianceFee(q)),q.id,'soft',p.cash<allianceFee(p)||q.cash<allianceFee(q))).join('')+button('close','Annuler'))
}
function join(id){
  const q=game.players[id]
  if(ai(q)&&!willing(q,player()))return alert(q.name+' préfère rester indépendant pour le moment.')
  if(confirm('Fusionner définitivement les deux portefeuilles ?')&&joinPlayers(id)){
    save();dialog.close();board()
  }
}
const describe=ids=>ids.map(i=>titles[i].name+' · '+titles[i].country+' ('+titles[i].share+' %)').join(', ')
function trade(id){
  const p=game.players[id]
  const choices=[...new Set(portfolio(p).map(t=>t.r))]
  const sales=p===player()
  popup('<h2>Négocier · '+p.name+'</h2><p>Chaque échange porte sur tous vos titres de la production choisie.</p>'+
    '<label>Production<select id="give">'+choices.map(r=>'<option value="'+r+'">'+names[r]+' · '+short(faceValue(bundle(p,r)))+'</option>').join('')+'</select></label>'+
    '<label>Partenaire<select id="buyer">'+(sales?'<option value="-1">Banque · moitié du prix</option>':'')+live().filter(q=>q!==p).map(q=>'<option value="'+q.id+'">'+q.name+'</option>').join('')+'</select></label>'+
    '<div id="terms"></div>'+primary('deal','Proposer',id)+button('close','Annuler'))
  $('#buyer').onchange=()=>{
    const b=game.players[+$('#buyer').value]
    $('#terms').innerHTML=b?'<label>En échange<select id="take">'+(sales?'<option value="-1">Argent uniquement</option>':'')+[...new Set(portfolio(b).map(t=>t.r))].map(r=>'<option value="'+r+'">'+names[r]+' · '+short(faceValue(bundle(b,r)))+'</option>').join('')+'</select></label><label>Montant demandé en euros<input id="amount" type="number" min="0" step="100000" value="0"></label>':''
  }
  $('#buyer').onchange()
}
function deal(id){
  const p=game.players[id],b=game.players[+$('#buyer').value],send=bundle(p,+$('#give').value)
  if(!b){
    const value=faceValue(send)/2
    if(!confirm(describe(send)+' · Vendre à la banque pour '+money(value)+' ?'))return
    send.forEach(i=>game.owners[i]=-1)
    record(p,'Vente à la banque',value,'Banque',send)
    p.cash+=value
    note(p.name+' · Vente à la banque · '+short(value))
    return resumeTurn()
  }
  const price=+$('#amount').value,take=bundle(b,+$('#take').value)
  if(!Number.isSafeInteger(price)||price<0||price>b.cash||(!take.length&&(!price||p!==player())))return alert('Vérifiez le prix, les titres et le solde de l’acquéreur.')
  const o={from:id,to:b.id,send,take,price}
  if(ai(b)){
    const max=acceptable(o)
    if(max<0||(!take.length&&!max))return alert(b.name+' décline cette proposition.')
    if(max<price){o.price=max;o.counter=true}
    else if(!confirm(b.name+' accepte. Confirmer la transaction ?'))return
    else {executeOffer(o);return resumeTurn()}
  }
  game.proposal=o
  save();offerPanel()
}
function offerPanel(){
  const o=game.proposal,p=game.players[o.from],q=game.players[o.to]
  const adjust=!o.union&&!o.counter&&!ai(q)
  popup('<small>'+p.name+' → '+q.name+'</small><h2>'+(o.union?'Alliance':o.counter?'Contre-offre':'Proposition')+'</h2>'+
    (o.union?'<p>Fusion définitive avec un seul pion.</p>'+row(p.name,money(allianceFee(p)))+row(q.name,money(allianceFee(q))):
    '<p>'+p.name+' cède '+describe(o.send)+'</p><p>'+q.name+' verse '+money(o.price)+(o.take.length?' et cède '+describe(o.take):'')+'</p>')+
    primary('agree','Accepter')+button('decline','Refuser')+
    (adjust?'<label>Autre prix en euros<input type="number" id="counter" min="0" step="100000" value="'+o.price+'"></label>'+button('counter','Faire une contre-offre'):''),true)
}
function counter(){
  const o=game.proposal,price=+$('#counter').value
  if(!Number.isSafeInteger(price)||price<0||(!o.take.length&&!price)||price>game.players[o.to].cash)return alert('Prix invalide.')
  if(bot()){
    const accept=price>=o.price*.8
    if(!accept)alert(player().name+' refuse ce prix.')
    o.price=price
    return answer(accept)
  }
  o.price=price;o.counter=true
  save();offerPanel()
}
function answer(yes){
  const o=game.proposal
  game.proposal=null
  if(yes){
    if(o.union)joinPlayers(o.to)
    else executeOffer(o)
  }
  resumeTurn()
}
function resumeTurn(){
  basket=[];lots=[]
  save();dialog.close();board()
  if(game.auction)auctionPanel()
  else if(bot())computer()
}
function afterTurn(handoff=true){
  basket=[];lots=[]
  save();dialog.close();board()
  if(game.over){finish();return}
  if(eliminated()){
    popup('<small>Faillite</small><h2>Votre partie est terminée</h2>'+scores()+primary('setup','Nouvelle partie')+button('watch','Suivre les adversaires'),true)
    return
  }
  if(game.auction){auctionPanel();return}
  if(bot()){computer();return}
  if(handoff&&!game.solo)popup('<small>Passage de main</small><h2>'+player().name+'</h2><p>'+game.last+'</p>'+scores()+primary('close','Jouer'))
}
function complete(ids=[],action=''){
  if(settle(ids,action))afterTurn()
}
function claimPanel(){
  popup('<small>Redevances · <span id="seconds">10 s</span></small><h2>'+names[production()]+'</h2><p>'+player().name+' arrive à l’étape '+label(player().pos)+'.</p>'+
    game.claims.pending.map(id=>primary('claim',game.players[id].name+' · '+short(royalty(production(),part(game.players[id],production()))),id)).join(''),true)
}
function onLanding(){
  beginClaims()
  save()
  if(waiting())claimPanel()
  else if(bot())computerArrival()
}
async function computer(){
  if(!game.roll&&!game.consulted){
    game.consulted=true
    const o=computerOffer()
    if(o){
      if(!ai(game.players[o.to])){
        game.proposal=o
        save();offerPanel();return
      }
      if(o.union)joinPlayers(o.to)
      else executeOffer(o)
      save();board()
      if(game.auction){auctionPanel();return}
    }
  }
  if(!game.roll)await launch()
  else onLanding()
}
async function computerArrival(){
  const p=player(),ids=computerChoice()
  $('#result').textContent=p.name+' · '+label(p.pos)+' · '+(ids.length?ids.length+' titre(s) sélectionné(s)':'Aucun achat')
  await new Promise(resolve=>setTimeout(resolve,reduced.matches?150:950/prefs.speed))
  if(game.over||player()!==p||!game.roll)return
  if(auctionRequired()){
    if(p.jokers)return complete([],'protect')
    startAuction(computerLots())
    save();auctionPanel();return
  }
  if(kind()==='star'&&live().length>2&&inventory()&&p.jokers<1&&funds()>=reserve()+3000000)return complete([],'joker')
  complete(ids)
}
function resolveAuction(decision){
  const sale=game.auction.type==='sale'
  closeAuction(decision)
  if(sale)resumeTurn()
  else afterTurn()
}
const commands={
  ...bilanCommands,
  watch:()=>{game.spectating=true;afterTurn()},
  board,finish,resources:catalogue,cards:()=>collection(),menu,setup:()=>setup(!saved&&!game.log.length),start,begin,close:()=>dialog.close(),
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
  bid:id=>{bid(id,+$('#raise').value);save();auctionPanel()},
  award:()=>{game.auction.until=0;resolveAuction()},
  acceptSale:()=>resolveAuction(true),rejectSale:()=>resolveAuction(false),
  agree:()=>answer(true),decline:()=>answer(false),counter,
  claim:id=>{claim(id);save();if(waiting())claimPanel();else endClaims()}
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-do]')
  if(!target||target.disabled)return
  const task=target.dataset.do
  if(['sound','theme','speed'].includes(task)){commands[task]();return}
  if(moving){if(task==='roll')skip=true;return}
  if(eliminated()&&['setup','start','begin','watch','close'].includes(task)){
    if(task==='close')afterTurn()
    else commands[task](+target.dataset.id)
    return
  }
  if(game.auction){if(!['bid','award','acceptSale','rejectSale'].includes(task))return}
  else if(game.proposal){if(!['agree','decline','counter'].includes(task))return}
  else if(waiting()){if(task!=='claim')return}
  else if(bot())return
  commands[task](+target.dataset.id)
})
function endClaims(){
  dialog.close()
  if(bot())computerArrival()
  else board()
}
function clock(){
  if(game.over||moving)return
  if(eliminated())return
  if(game.auction){
    const a=game.auction,now=Date.now()
    const sec=Math.ceil((a.until-now)/1000)
    if(sec<=0)return resolveAuction()
    $('#seconds').textContent=sec+' s'
    if(now>=nextBotBid){
      nextBotBid=now+1200
      if(computerBid()){save();auctionPanel()}
      else if(a.type==='sale'&&bot()&&sec<=3)resolveAuction(true)
    }
  }else if(game.claims&&$('#seconds')&&dialog.open){
    if(!waiting())endClaims()
    else $('#seconds').textContent=Math.ceil((game.claims.until-Date.now())/1000)+' s'
  }else if(game.end){
    const left=Math.max(0,Math.ceil((game.end-Date.now())/1000))
    $('#time').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
    if(!left&&!game.roll){
      game.proposal=null
      game.over=true;save();board();finish()
    }
  }
}
let saved
try{saved=JSON.parse(localStorage.getItem(key))}catch{}
game=saved||initial()
snapshot()
initBilan()
initMap()
board()
if(!saved)setup(true)
else if(game.over)finish()
else if(eliminated())afterTurn()
else if(game.auction)auctionPanel()
else if(game.proposal)offerPanel()
else if(game.roll)onLanding()
else if(bot())computer()
setInterval(clock,250)
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
    onlineReady=true
    if($('#network'))$('#network').textContent='Disponible hors ligne'
  }).catch(()=>$('#notice').textContent='Installation hors ligne impossible. Vérifiez la connexion.')
  // Nouvelle version publiée : la partie est sauvegardée, on recharge dès que rien n'est en cours
  // à l'écran (ni animation, ni tour d'ordinateur, ni fenêtre ouverte), ou en arrière-plan.
  let updated=false
  const calm=()=>document.hidden||!moving&&!bot()&&!dialog.open
  const update=()=>{if(updated&&calm())location.reload()}
  navigator.serviceWorker.addEventListener('message',event=>{if(event.data==='updated'){updated=true;update()}})
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)update()
    else navigator.serviceWorker.controller?.postMessage('check')
  })
  setInterval(update,1000)
}
