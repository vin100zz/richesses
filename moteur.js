const names=['Blé','Café','Cacao','Maïs','Riz','Sucre','Thé','Bois','Laine','Coton','Or','Cuivre','Fer','Aluminium','Cobalt','Plomb','Pétrole','Gaz','Uranium','Charbon','Solaire','Éolien','Hydraulique','Tourisme']
const stops=[
[347,229,7,'Canada'],[310,332,15,'États-Unis'],[215,395,'america'],[294,421,5,'Mexique'],[193,481,'hammer'],[344,490,1,'Amérique centrale'],[448,415,14,'Cuba'],[533,474,'news'],[585,565,1,'Brésil'],[454,555,11,'Pays andins'],[469,688,8,'Argentine'],[677,694,'star'],[830,667,'africa'],
[985,620,10,'Afrique australe'],[1016,505,18,'Afrique centrale'],[852,450,2,'Afrique de l’Ouest'],[946,385,'hammer'],[1100,430,6,'Afrique de l’Est'],[1214,568,'news'],[1400,678,'compass'],[1606,636,13,'Australie'],[1788,678,8,'Océanie'],[1778,526,'star'],[1650,520,'asia'],[1533,500,4,'Indonésie'],[1504,398,3,'Asie du Sud'],[1369,396,4,'Inde'],[1267,313,9,'Péninsule indienne'],[1130,333,16,'Moyen-Orient'],[1174,235,'news'],[1439,282,19,'Chine'],[1663,287,20,'Japon'],[1620,168,'hammer'],[1480,145,'customs'],
[1335,132,17,'Russie'],[1064,131,'star'],[950,233,12,'Europe de l’Est'],[895,121,22,'Norvège'],[820,225,21,'Allemagne'],[810,330,23,'Europe méditerranéenne'],[687,281,0,'France'],[705,165,17,'Royaume-Uni'],[551,222,'europe'],[451,227,'prize']]
// Les deux faces d'une étape sont indépendantes : marché de la région et production taxée.
const zones=stops.filter(s=>s[3]).map(s=>s[3])
const group=z=>['america','africa','oceania','asia','europe'][z<8?0:z<12?1:z<14?2:z<21?3:4]
const regions={america:'Amérique',africa:'Afrique',asia:'Asie',europe:'Europe',oceania:'Océanie'}
const special={...regions,compass:'Choix mondial',news:'Actualité',star:'Joker',hammer:'Enchères',prize:'Prime',customs:'Douane'}
const label=i=>stops[i][3]||special[stops[i][2]]
const titles=names.flatMap((name,r)=>productions[name].map(([origin,share,cost],k)=>{
  const parts=origin.split(' : ')
  const zone=zones.findIndex(z=>z.toLowerCase()===parts[0].toLowerCase())
  if(zone<0)throw Error(origin)
  return {id:6*r+k,r,name,zone,country:parts.at(-1),share,cost}
}))
const thresholds=[30,50,70,90]
// Équilibrage Latitude, en centaines de milliers d’euros. Le blé suit le modèle fourni.
const rates=[9,10,11,10,11,10,9,8,11,10,12,10,10,9,13,8,12,10,11,9,8,8,9,9]
const royalty=(r,part)=>100000*rates[r]*[0,1,5,10,20][thresholds.filter(t=>part>=t).length]
const news=[
  ['Nouveau contrat commercial',30,'Un armateur ouvre une liaison directe vers vos marchés. La première cargaison est déjà vendue.'],
  ['Croissance économique',20,'Les commandes repartent. Vous touchez une prime à l’exportation.'],
  ['Placement fructueux',15,'Vos obligations arrivent à échéance. La banque verse les intérêts.'],
  ['Prix de l’innovation',25,'Votre nouveau procédé réduit les pertes pendant le transport.'],
  ['Récolte exceptionnelle',5,'500 000 € par titre agricole, dans la limite de 4 M€.',[0,1,2,3,4,5,6,9]],
  ['Transition énergétique',10,'1 M€ par titre renouvelable, dans la limite de 4 M€.',[20,21,22]],
  ['Remboursement fiscal',20,'Après réexamen du dossier, le fisc vous rembourse un trop-perçu.'],
  ['Crise financière',-30,'La baisse des cours déprécie vos placements.'],
  ['Grève des transports',-15,'Vos marchandises restent à quai. Louez un entrepôt temporaire.'],
  ['Catastrophe naturelle',-25,'Une tempête endommage vos entrepôts. Financez les réparations.'],
  ['Contrôle fiscal',-20,'Votre entreprise doit régulariser ses taxes douanières.'],
  ['Pollution industrielle',-5,'500 000 € par titre fossile, dans la limite de 4 M€.',[16,17,19]],
  ['Blocage maritime',-20,'Vos navires doivent contourner un canal fermé.'],
  ['Modernisation obligatoire',-5,'500 000 € par titre minier ou métallurgique, dans la limite de 4 M€.',[10,11,12,13,14,15]]
]
const modes={express:'Express',classic:'Classique',chrono:'Chrono',conquest:'Conquête'}
const money=v=>v.toLocaleString('fr-FR')+' €'
const short=v=>Math.abs(v)<1000000?money(v):(v/1e6).toLocaleString('fr-FR')+' M€'
const colors=['#51e6d3','#ff996e','#ffda8a','#9bcaff','#edaaff','#b5ee85']
const key='latitude.partie.v2'
let game
function initial(n=2,solo=false,mode='express',region='asia'){
  const deck=news.map((_,i)=>i)
  for(let i=deck.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[deck[i],deck[j]]=[deck[j],deck[i]]
  }
  return {mode,region,solo,round:1,active:0,deck,owners:Array(144).fill(-1),roll:null,
    end:mode==='chrono'?Date.now()+1800000:0,log:[],players:Array.from({length:n},(_,id)=>({
      id,name:solo?(id?'Maya':'Vous'):'Joueur '+(id+1),cash:[0,0,100,66,50,40,33][n]*1e6,
      pos:0,laps:0,jokers:0,out:false,skip:false
    }))}
}
const player=()=>game.players[game.active]
const live=()=>game.players.filter(p=>!p.out)
const bot=()=>game.solo&&game.active===1&&!game.over
const portfolio=p=>titles.filter(t=>game.owners[t.id]===p.id)
const worth=p=>portfolio(p).reduce((v,t)=>v+t.cost,p.cash)
const part=(p,r)=>titles.slice(r*6,r*6+6).reduce((sum,t)=>sum+(game.owners[t.id]===p.id?t.share:0),0)
const regionScore=p=>portfolio(p).filter(t=>group(t.zone)===game.region).length
const kind=()=>stops[player().pos][2]
const inventory=()=>13-game.players.reduce((n,p)=>n+p.jokers,0)
const note=s=>{game.log.unshift(s);game.log.length=Math.min(60,game.log.length)}
function available(){
  const k=kind(), p=player()
  return titles.filter(t=>{
    if(game.owners[t.id]!==-1)return false
    if(typeof k==='number')return zones[t.zone]===label(p.pos)
    if(!part(p,t.r))return false
    if(k==='compass')return p.laps>0
    return group(t.zone)===k&&!['États-Unis','Russie','Inde','Chine'].includes(zones[t.zone])
  })
}
function drawAmount(){
  const [,amount,,family]=news[game.event]
  const count=family?portfolio(player()).filter(t=>family.includes(t.r)).length:1
  return Math.sign(amount)*Math.min(40,Math.abs(amount)*count)*100000
}
function payments(){
  const k=kind()
  if(typeof k!=='number')return []
  return live().filter(p=>p!==player()).map(p=>[p,royalty(k,part(p,k))]).filter(([,v])=>v)
}
function balanceChange(){
  let delta=game.roll[0]===game.roll[1]?-game.roll[0]*1e6:0
  if(kind()==='prize')delta+=(game.roll[0]+game.roll[1])*500000
  if(kind()==='news')delta+=drawAmount()
  return delta-payments().reduce((sum,[,v])=>sum+v,0)
}
function rollTurn(values){
  if(game.over||game.roll)return
  const p=player()
  game.roll=values
  p.pos+=values[0]+values[1]
  if(p.pos>=stops.length){p.pos-=stops.length;p.laps++}
  game.event=null
  if(kind()==='news'){
    game.event=game.deck.shift()
    game.deck.push(game.event)
  }
  note(p.name+' · '+values.join(' + ')+' → '+label(p.pos))
}
function auctionRequired(){
  return kind()==='hammer'&&live().length>2&&player().laps>0&&portfolio(player()).length>0
}
function auctionLots(){
  const lots=[]
  for(const t of portfolio(player())){
    const set=portfolio(player()).filter(x=>x.r===t.r)
    if(set.length<4)lots.push([t.id])
    else if(set[0]===t)lots.push(set.map(x=>x.id))
  }
  return lots
}
const auctionCount=()=>Math.min(game.roll[1],portfolio(player()).length)
function startAuction(ids){
  if(!auctionRequired()||game.auction||ids.length<auctionCount()||new Set(ids).size!==ids.length)return
  const selected=auctionLots().filter(l=>l.some(i=>ids.includes(i)))
  if(selected.flat().length!==ids.length||!selected.flat().every(i=>ids.includes(i)))return
  game.auction={ids,bid:ids.reduce((v,i)=>v+titles[i].cost/2,0),leader:-1,until:Date.now()+10000}
}
function bid(id){
  const a=game.auction,b=game.players[id]
  if(!a||!b||b.out||id===game.active||id===a.leader||Date.now()>=a.until)return
  const price=a.bid+(a.leader===-1?0:100000)
  if(price>b.cash)return
  Object.assign(a,{leader:id,bid:price,until:Date.now()+10000})
}
function closeAuction(){
  const a=game.auction
  if(!a||Date.now()<a.until)return
  if(a.leader>=0)game.players[a.leader].cash-=a.bid
  player().cash+=a.bid
  a.ids.forEach(id=>game.owners[id]=a.leader)
  note('Enchères · '+(game.players[a.leader]?.name||'Banque')+' · '+money(a.bid))
  game.auction=null
  settle([], 'sold')
}
function settle(ids=[],action=''){
  if(!game.roll||game.over||game.auction)return false
  if(action==='protect'&&(!auctionRequired()||!player().jokers))return false
  const p=player(),k=kind(), options=available()
  if(ids.length>6||new Set(ids).size!==ids.length||!ids.every(id=>options.some(t=>t.id===id)))return false
  if(auctionRequired()&&action!=='sold'&&!(action==='protect'&&p.jokers))return false
  let cost=ids.reduce((v,id)=>v+titles[id].cost,0)
  if(action==='joker'){
    if(k!=='star'||live().length<3||!inventory())return false
    cost=3000000
  }
  const delta=balanceChange()
  if(cost>0&&p.cash+Math.min(0,delta)<cost)return false
  if(action==='joker')p.jokers++
  if(action==='protect'&&p.jokers)p.jokers--
  if(k==='customs')p.skip=true
  const transfers=payments()
  for(const id of ids)game.owners[id]=p.id
  p.cash+=delta-cost
  for(const [to,v] of transfers){
    to.cash+=v
    note(p.name+' → '+to.name+' · '+names[k]+' · '+money(v))
  }
  let what=ids.length?ids.map(id=>titles[id].name).join(', '):action==='joker'?'Joker acheté':action==='protect'?'Joker utilisé':action==='sold'?'Vente conclue':k==='news'?news[game.event][0]:k==='customs'?'Prochain tour sauté':k==='prize'?'Prime':'Aucun achat'
  if(p.cash<0){
    p.cash=0;p.out=true;p.jokers=0
    game.owners=game.owners.map(o=>o===p.id?-1:o)
    what='Faillite'
  }
  game.last=p.name+' · '+what+(delta!==cost?' · '+short(delta-cost):'')
  note(game.last)
  game.roll=null
  advance()
  return true
}
function advance(){
  if(live().length<=1){game.over=true;return}
  do{
    game.active=(game.active+1)%game.players.length
    if(!game.active)game.round++
    if((['express','conquest'].includes(game.mode)&&game.round>10)||(game.end&&Date.now()>=game.end)){
      game.over=true;return
    }
    const p=player()
    if(p.out)continue
    if(!p.skip)return
    p.skip=false
    note(p.name+' · Tour sauté en douane')
  }while(true)
}
function computerChoice(){
  const p=player()
  let budget=p.cash+Math.min(0,balanceChange())
  const score=t=>((royalty(t.r,part(p,t.r)+t.share)-royalty(t.r,part(p,t.r)))+t.share*60000)/t.cost+
    (game.mode==='conquest'&&group(t.zone)===game.region?10:0)
  const ids=[]
  for(const t of available().sort((a,b)=>score(b)-score(a))){
    if(ids.length===6)break
    if(t.cost<=budget&&((game.round>=9&&game.mode==='express')||budget-t.cost>=4000000)){
      ids.push(t.id);budget-=t.cost
    }
  }
  return ids
}

function allianceFee(p){
  return (worth(p)-p.cash)/2
}
function joinPlayers(other){
  const p=player(),q=game.players[other]
  if(!q||game.over||game.roll||q===p||q.out||live().length<3||p.ally||q.ally)return false
  const a=allianceFee(p),b=allianceFee(q)
  if(a>p.cash||b>q.cash)return false
  if(b>a){p.pos=q.pos;p.laps=q.laps}
  p.cash+=q.cash-a-b
  p.jokers+=q.jokers
  p.ally=q.id+1
  p.name='Équipe '+(p.id+1)+' + '+(q.id+1)
  q.out=true;q.cash=0;q.jokers=0;q.joined=p.id+1
  game.owners=game.owners.map(o=>o===q.id?p.id:o)
  note(p.name+' · Alliance · '+money(a+b)+' versés à la banque')
  return true
}
