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
      id,name:solo?(id?['','Maya','Léo','Inès','Noé','Jade'][id]:'Vous'):'Joueur '+(id+1),cash:[0,0,100,66,50,40,33][n]*1e6,
      pos:0,laps:0,jokers:0,out:false,skip:false
    }))}
}
const player=()=>game.players[game.active]
const live=()=>game.players.filter(p=>!p.out)
const ai=p=>game.solo&&p.id!==0&&p.ally!==1
const bot=()=>ai(player())&&!game.over
const tint=p=>colors[p.pawn??p.id]
// Un point par manche, actualisé à chaque règlement. Les anciennes sauvegardes
// commencent à la première valeur connue, sans recréer de transactions fictives.
function snapshot(){
  const series=game.series??=[]
  const point={round:game.round,values:game.players.map(worth)}
  game.opening??=series[0]??point
  if(series.at(-1)?.round===game.round)series.pop()
  series.push(point)
}
function record(p,title,amount,detail='',ids=[],r=null){
  const events=game.events??=[]
  events.push({round:game.round,id:p.id,title,amount,detail,ids,r:r??titles[ids[0]]?.r??null})
  if(events.length>3000)events.splice(0,300)
}
function prepare(level,start,limit,manual){
  const pool=titles.slice()
  if(game.mode==='express'){
    for(let i=0;i<6;i++)for(const p of game.players){
      const [t]=pool.splice(Math.floor(Math.random()*pool.length),1)
      game.owners[t.id]=p.id
      p.cash-=t.cost
    }
  }
  let contenders=game.players
  const draws=[]
  do{
    const rolls=contenders.map(p=>[p,1+Math.floor(Math.random()*6)])
    const best=Math.max(...rolls.map(x=>x[1]))
    draws.push(rolls.map(([p,d])=>p.name+' · '+d).join(' / '))
    contenders=rolls.filter(x=>x[1]===best).map(x=>x[0])
    // En cas d’égalité répétée, départage uniforme.
    if(draws.length===8)contenders=[contenders[Math.floor(Math.random()*contenders.length)]]
  }while(contenders.length>1)
  const first=contenders[0].id
  for(const p of game.players){p.pos=start;p.distance=0}
  Object.assign(game,{level,first,active:first,limit,manual,draws,end:0})
  if(game.mode==='express')for(const p of game.players){
    const cards=portfolio(p).map(t=>t.id)
    record(p,'Distribution initiale',-faceValue(cards),'6 titres',cards)
  }
  snapshot()
  note('Départ · '+label(start)+' · '+player().name)
}
const timedOut=()=>game.end&&Date.now()>=game.end
const finished=()=>live().length<=1||timedOut()||
  (game.mode==='express'&&game.players.filter(p=>p.out&&!p.joined).length>=2)||
  (game.mode==='conquest'&&game.round>(game.limit||10))
const production=()=>kind()==='prize'?1:kind()
function beginClaims(){
  if(game.claims||!game.roll)return
  const dues=payments().map(([p,v])=>[p.id,v])
  const pending=dues.filter(([id])=>game.manual&&!ai(game.players[id])).map(([id])=>id)
  game.claims={dues,pending,until:Date.now()+10000}
}
function claim(id){
  const c=game.claims
  if(!c||Date.now()>=c.until||!c.pending.includes(id))return
  c.pending=c.pending.filter(i=>i!==id)
  note(game.players[id].name+' · Redevance réclamée')
}
const waiting=()=>game.claims?.pending.length&&Date.now()<game.claims.until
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
  if(game.claims?.dues)return game.claims.dues.filter(([id])=>!game.claims.pending.includes(id)).map(([id,v])=>[game.players[id],v])
  const k=production()
  if(typeof k!=='number')return []
  return live().filter(p=>p!==player()&&!game.claims?.pending.includes(p.id)).map(p=>[p,royalty(k,part(p,k))]).filter(([,v])=>v)
}
function balanceChange(){
  let delta=game.roll[0]===game.roll[1]?-game.roll[0]*1e6:0
  if(kind()==='prize')delta+=(game.roll[0]+game.roll[1])*500000
  if(kind()==='news')delta+=drawAmount()
  return delta-payments().reduce((sum,[,v])=>sum+v,0)
}
function rollTurn(values){
  if(game.over||game.roll||game.auction||game.proposal||timedOut())return
  const p=player()
  game.roll=values
  const steps=values[0]+values[1]
  p.distance=(p.distance??(p.laps*stops.length+p.pos))+steps
  p.laps=Math.floor(p.distance/stops.length)
  p.pos=(p.pos+steps)%stops.length
  game.claims=null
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
function grouped(cards){
  const lots=[]
  for(const t of cards){
    const set=cards.filter(x=>x.r===t.r)
    if(set.length<4)lots.push([t.id])
    else if(set[0]===t)lots.push(set.map(x=>x.id))
  }
  return lots
}
const auctionLots=()=>grouped(portfolio(player()))
const auctionCount=()=>Math.min(game.roll[1],portfolio(player()).length)
const faceValue=ids=>ids.reduce((v,i)=>v+titles[i].cost,0)
function openLots([ids,...queue],type){
  game.auction={ids,queue,type,bid:faceValue(ids)/2,leader:-1,until:Date.now()+10000}
}
function validLots(ids){
  const target=auctionCount()
  const selected=auctionLots().filter(l=>l.some(i=>ids.includes(i)))
  return ids.length>=target&&new Set(ids).size===ids.length&&
    selected.flat().every(i=>ids.includes(i))&&selected.flat().length===ids.length&&
    selected.every(l=>ids.length-l.length<target)
}
function startAuction(ids){
  if(!auctionRequired()||game.auction||!validLots(ids))return
  openLots(auctionLots().filter(l=>ids.includes(l[0])),'forced')
}
const nextPrice=a=>a.bid+(a.leader<0?0:100000)
function bid(id,price){
  const a=game.auction,b=game.players[id]
  if(!a||!b||b.out||id===game.active||id===a.leader||Date.now()>=a.until)return
  price??=nextPrice(a)
  if(!Number.isSafeInteger(price)||price<nextPrice(a)||price>b.cash)return
  Object.assign(a,{leader:id,bid:price,until:Date.now()+10000})
}
function closeAuction(decision){
  const a=game.auction
  if(!a)return
  const sale=a.type==='sale'
  if(!sale&&Date.now()<a.until)return
  if(sale&&decision===undefined&&Date.now()<a.until)return
  game.auction=null
  if(sale&&(!decision||Date.now()>=a.until||a.leader<0)){
    note('Proposition de vente retirée')
    return
  }
  if(a.leader>=0)game.players[a.leader].cash-=a.bid
  if(a.type!=='bank')player().cash+=a.bid
  const buyer=game.players[a.leader]
  const bank=a.type==='bank'
  if(!bank)record(player(),'Vente',a.bid,buyer?.name||'Banque',a.ids)
  if(buyer)record(buyer,'Achat aux enchères',-a.bid,bank?'Banque':player().name,a.ids)
  a.ids.forEach(id=>game.owners[id]=a.leader)
  note('Enchères · '+(game.players[a.leader]?.name||'Banque')+' · '+money(a.bid))
  if(a.queue?.length)openLots(a.queue,a.type)
  else if(a.type==='bank')advance()
  else if(!sale)settle([], 'sold')
}
function settle(ids=[],action=''){
  if(!game.roll||game.over||game.auction||waiting())return false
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
  if(ids.length)record(p,ids.length===1?'Achat · '+titles[ids[0]].name:'Achat de '+ids.length+' titres',-cost,label(p.pos),ids)
  if(action==='joker')record(p,'Achat d’un Joker',-cost)
  if(action==='protect')record(p,'Joker utilisé',0)
  if(k==='news')record(p,news[game.event][0],drawAmount(),'Actualité')
  if(k==='prize')record(p,'Prime de la banque',(game.roll[0]+game.roll[1])*500000,'Prime')
  if(game.roll[0]===game.roll[1])record(p,'Taxe sur le double',-game.roll[0]*1e6,'Double '+game.roll[0])
  p.cash+=delta-cost
  for(const [to,v] of transfers){
    to.cash+=v
    const r=production(),where=names[r]+' · '+label(p.pos)
    record(p,'Redevances à '+to.name,-v,where,[],r)
    record(to,'Redevances de '+p.name,v,where,[],r)
    note(p.name+' → '+to.name+' · '+names[production()]+' · '+money(v))
  }
  let what=ids.length?ids.map(id=>titles[id].name).join(', '):action==='joker'?'Joker acheté':action==='protect'?'Joker utilisé':action==='sold'?'Vente conclue':k==='news'?news[game.event][0]:k==='customs'?'Prochain tour sauté':k==='prize'?'Prime':'Aucun achat'
  let returned=[]
  if(p.cash<0){
    record(p,'Faillite',-p.cash,'Dette couverte par la banque')
    returned=grouped(portfolio(p))
    p.cash=0;p.out=true;p.jokers=0
    game.owners=game.owners.map(o=>o===p.id?-1:o)
    what='Faillite'
  }
  game.last=p.name+' · '+what+(delta!==cost?' · '+short(delta-cost):'')
  note(game.last)
  game.roll=null
  game.claims=null
  game.consulted=false
  if(returned.length&&!finished()&&live().length>=2)openLots(returned,'bank')
  else advance()
  return true
}
function advance(){
  snapshot()
  if(finished()){game.over=true;return}
  do{
    game.active=(game.active+1)%game.players.length
    if(game.active===(game.first||0))game.round++
    if(finished()){
      game.over=true;return
    }
    const p=player()
    if(p.out)continue
    if(!p.skip)return
    p.skip=false
    note(p.name+' · Tour sauté en douane')
  }while(true)
}
function allianceFee(p){
  return (worth(p)-p.cash)/2
}
function joinPlayers(other){
  const p=player(),q=game.players[other]
  if(!q||game.over||game.roll||q===p||q.out||live().length<3||p.ally||q.ally)return false
  const a=allianceFee(p),b=allianceFee(q)
  if(a>p.cash||b>q.cash)return false
  if(b>a){p.pos=q.pos;p.laps=q.laps;p.distance=q.distance;p.pawn=q.pawn??q.id}
  record(p,'Alliance avec '+q.name,q.cash-a-b,'Solde transféré, taxes déduites',portfolio(q).map(t=>t.id))
  record(q,'Alliance avec '+p.name,-q.cash,'Transfert et taxe')
  p.cash+=q.cash-a-b
  p.jokers+=q.jokers
  p.ally=q.id+1
  p.name='Équipe '+(p.id+1)+' + '+(q.id+1)
  q.out=true;q.cash=0;q.jokers=0;q.joined=p.id+1
  game.owners=game.owners.map(o=>o===q.id?p.id:o)
  note(p.name+' · Alliance · '+money(a+b)+' versés à la banque')
  return true
}
// Une proposition désigne une production entière de chaque côté, ou un lot contre de l’argent.
function bundle(p,r){
  return portfolio(p).filter(t=>t.r===r).map(t=>t.id)
}
function executeOffer(o){
  const seller=game.players[o.from],buyer=game.players[o.to]
  if(!seller||!buyer||seller===buyer||seller.out||buyer.out||game.auction||game.over)return false
  if(!Number.isSafeInteger(o.price)||o.price<0||o.price>buyer.cash||!o.send.length)return false
  if(!o.send.every(id=>game.owners[id]===seller.id)||!o.take.every(id=>game.owners[id]===buyer.id))return false
  if(!o.take.length){
    if(!o.price||seller!==player())return false
    game.auction={type:'sale',ids:o.send,bid:o.price,leader:buyer.id,until:Date.now()+10000}
  }else{
    for(const id of o.send)game.owners[id]=buyer.id
    for(const id of o.take)game.owners[id]=seller.id
    record(buyer,'Échange avec '+seller.name,-o.price,'Reçu · '+names[titles[o.send[0]].r]+' contre '+names[titles[o.take[0]].r],o.send)
    record(seller,'Échange avec '+buyer.name,o.price,'Reçu · '+names[titles[o.take[0]].r]+' contre '+names[titles[o.send[0]].r],o.take)
    buyer.cash-=o.price
    seller.cash+=o.price
    note(seller.name+' ↔ '+buyer.name+' · '+names[titles[o.send[0]].r]+' / '+names[titles[o.take[0]].r]+' · '+short(o.price))
  }
  return true
}
const difficulty=()=>game.level??1
const reserve=()=>[1000000,4000000,6500000][difficulty()]
// Valeur marginale des paliers, du territoire visé et du blocage d’un concurrent.
function valuation(p,ids,owned=false){
  if(!ids.length)return 0
  let value=faceValue(ids)
  for(const r of new Set(ids.map(i=>titles[i].r))){
    const cards=ids.map(i=>titles[i]).filter(t=>t.r===r)
    const share=cards.reduce((v,t)=>v+t.share,0)
    const base=part(p,r)-(owned?share:0)
    const gain=royalty(r,base+share)-royalty(r,base)
    value+=gain*[.1,.65,1.15][difficulty()]
    if(game.mode==='conquest')value+=cards.filter(t=>group(t.zone)===game.region).length*3000000
    if(difficulty()===2){
      if(base)value+=share*20000
      if(live().some(q=>q!==p&&part(q,r)>=50))value+=500000
    }
  }
  return value
}
function computerChoice(){
  const p=player(),ids=[]
  let budget=p.cash+Math.min(0,balanceChange())-reserve()
  const score=t=>valuation(p,[t.id])/t.cost
  for(const t of available().sort((a,b)=>score(b)-score(a))){
    if(ids.length===6)break
    if(t.cost<=budget){ids.push(t.id);budget-=t.cost}
  }
  return ids
}
function computerLots(){
  const cost=l=>valuation(player(),l,true)/l.length
  const ids=[]
  for(const lot of auctionLots().sort((a,b)=>cost(a)-cost(b))){
    ids.push(...lot)
    if(ids.length>=auctionCount())break
  }
  for(const lot of auctionLots()){
    if(ids.includes(lot[0])&&ids.length-lot.length>=auctionCount())
      ids.splice(ids.indexOf(lot[0]),lot.length)
  }
  return ids
}
function computerBid(){
  const a=game.auction
  const offers=live().filter(p=>ai(p)&&p!==player()&&p.id!==a.leader).map(p=>{
    const cap=Math.min(p.cash-reserve(),valuation(p,a.ids)*[.75,.9,.98][difficulty()])
    return {p,cap:Math.floor(cap/100000)*100000}
  }).filter(x=>x.cap>=nextPrice(a)).sort((x,y)=>y.cap-x.cap)
  if(!offers.length)return false
  const {p,cap}=offers[0]
  bid(p.id,Math.min(cap,nextPrice(a)+Math.floor((cap-nextPrice(a))/300000)*100000))
  return true
}
function acceptable(o){
  const p=game.players[o.to]
  const max=Math.min(p.cash-reserve(),valuation(p,o.send)-valuation(p,o.take,true))
  return Math.floor(max/100000)*100000
}
function willing(p,q){
  if(p.ally||q.ally||live().length<3||p.cash<allianceFee(p)||q.cash<allianceFee(q))return false
  const leader=Math.max(...live().map(worth))
  return worth(p)<leader*.8&&worth(q)<leader*.9&&worth(q)>worth(p)*.4&&
    worth(q)>allianceFee(q)+allianceFee(p)
}
function computerOffer(){
  const p=player()
  if(game.round<2||live().length<2)return
  const peers=live().filter(q=>q!==p)
  for(const q of peers)if(willing(p,q)&&(!ai(q)||willing(q,p))&&game.round%3===0)
    return {from:p.id,to:q.id,union:true}
  const sets=q=>[...new Set(portfolio(q).map(t=>t.r))].map(r=>bundle(q,r))
  const offers=[]
  for(const send of sets(p)){
    const loss=valuation(p,send,true)
    for(const q of peers){
      if(p.cash<reserve()&&q.cash>faceValue(send)){
        const price=Math.ceil(faceValue(send)*.7/100000)*100000
        offers.push({from:p.id,to:q.id,send,take:[],price,gain:price})
      }
      for(const take of sets(q)){
        if(!part(p,titles[take[0]].r)||!part(q,titles[send[0]].r)||titles[take[0]].r===titles[send[0]].r)continue
        const gain=valuation(p,take)-loss
        const o={from:p.id,to:q.id,send,take,price:0,gain}
        if(gain>0&&acceptable(o)>=0)offers.push(o)
      }
    }
  }
  return offers.sort((a,b)=>b.gain-a.gain).find(o=>ai(game.players[o.to])?acceptable(o)>=o.price:game.round%3===0)
}
