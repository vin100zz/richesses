const fs=require('node:fs')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const run=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
vm.runInNewContext(run('titres.js')+'\n'+run('moteur.js')+'\n('+test.toString()+')()', {assert,console})
function test(){
  assert.equal(zones.length,28)
  assert.equal(stops.length,44)
  assert.equal(titles.length,144)
  assert.equal(new Set(titles.map(t=>t.country+' '+t.r)).size,144)
  for(const [r,name] of names.entries()){
    assert.ok(stops.some(s=>s[2]===r))
    const row=titles.filter(t=>t.r===r)
    assert.equal(row.length,6)
    assert.equal(row.reduce((n,t)=>n+t.share,0),({Aluminium:90,Or:95,Solaire:95,Sucre:95})[name]||100)
    for(const t of row)assert.ok(t.cost>0&&t.zone>=0)
  }
  for(const [z,name] of zones.entries())assert.ok(titles.some(t=>t.zone===z),name)
  assert.equal(royalty(0,29),0)
  assert.deepEqual(thresholds.map(v=>royalty(0,v)),[900000,4500000,9000000,18000000])
  game=initial()
  rollTurn([4,4])
  assert.equal(available().length,8)
  const ids=available().map(t=>t.id)
  assert.equal(settle(ids),false)
  assert.equal(settle([ids[0],ids[0]]),false)
  assert.ok(settle(ids.slice(0,6)))
  rollTurn([4,4])
  assert.equal(available().length,2)
  assert.equal(balanceChange(),-5000000)
  assert.ok(settle())
  assert.equal(game.players[1].cash,95000000)
  assert.equal(game.events.filter(e=>e.id===0).reduce((v,e)=>v+e.amount,100000000),game.players[0].cash)
  assert.ok(game.events.some(e=>e.title==='Redevances de Joueur 2'&&e.amount===1000000))
  snapshot()
  assert.equal(game.series.at(-1).values[0],worth(game.players[0]))
  game=initial(3)
  game.players[0].laps=1
  game.owners.fill(0,0,4)
  rollTurn([3,1])
  startAuction([0]);assert.ok(!game.auction)
  startAuction([0,1,2,3])
  assert.equal(game.auction.bid,2250000)
  bid(1);bid(2)
  assert.equal(game.auction.bid,2350000)
  game.auction.until=0
  closeAuction()
  assert.equal(portfolio(game.players[2]).length,4)
  assert.equal(game.players[0].cash,68350000)
  game=initial(3)
  player().laps=1;game.owners[0]=0
  rollTurn([3,1]);startAuction([0]);game.auction.until=0;closeAuction()
  assert.equal(game.owners[0],-1)
  assert.equal(game.players[0].cash,66250000)
  game=initial(3)
  rollTurn([5,6]);assert.ok(settle([],'joker'))
  assert.equal(inventory(),12)
  game.active=0;player().pos=0;player().distance=44;player().laps=1;game.owners[4]=0
  rollTurn([3,1]);assert.ok(settle([],'protect'))
  assert.equal(inventory(),13);assert.equal(game.owners[4],0)
  game=initial(2)
  player().cash=0;game.owners[0]=0;rollTurn([1,1]);settle()
  assert.ok(game.over);assert.equal(game.owners[0],-1)
  game=initial(6,true)
  prepare(2,42,10,true)
  for(const p of game.players){
    assert.equal(portfolio(p).length,6)
    assert.equal(worth(p),33000000)
    assert.equal(p.pos,42)
    assert.equal(ai(p),p.id!==0)
  }
  rollTurn([1,2]);assert.equal(player().laps,0)
  game=initial(3,false,'classic')
  game.manual=true
  game.owners.fill(1,6,12)
  player().pos=40
  rollTurn([1,2]);beginClaims()
  assert.ok(waiting());assert.equal(settle(),false)
  claim(1);assert.equal(balanceChange(),-18500000)
  assert.ok(settle());assert.equal(player().cash,86000000)
  game.active=2;player().pos=40;rollTurn([1,2]);beginClaims()
  game.claims.until=0;claim(1);assert.equal(balanceChange(),1500000)
  game=initial(4,false,'classic')
  player().cash=0;game.owners[0]=0;game.owners[6]=0
  rollTurn([1,1]);settle()
  assert.equal(game.auction.type,'bank')
  bid(1);game.auction.until=0;closeAuction()
  assert.equal(game.owners[0],1)
  assert.equal(game.auction.ids[0],6)
  game.auction.until=0;closeAuction()
  assert.equal(game.active,1)
  game=initial(3,true,'classic')
  game.owners[0]=0
  assert.ok(executeOffer({from:0,to:1,send:[0],take:[],price:200000}))
  assert.ok(computerBid())
  closeAuction(true);assert.equal(game.owners[0],2)
  game.owners[1]=0
  executeOffer({from:0,to:1,send:[1],take:[],price:100000})
  game.auction.until=0;closeAuction(true);assert.equal(game.owners[1],0)
  assert.ok(executeOffer({from:0,to:2,send:[1],take:[0],price:0}))
  assert.equal(game.owners[0],0);assert.equal(game.owners[1],2)
  game=initial(4,true,'classic')
  game.active=1;game.round=3
  player().cash=21000000;game.players[0].cash=19000000
  assert.ok(computerOffer().union)
  assert.ok(joinPlayers(0))
  assert.equal(bot(),false)
  game=initial(3,true,'classic')
  game.active=1;game.round=3;game.level=2
  game.owners[0]=1;game.owners[5]=2
  game.owners[6]=2;game.owners[11]=1
  const proposal=computerOffer()
  assert.ok(proposal?.take.length)
  assert.ok(executeOffer(proposal))
  assert.ok(proposal.take.every(id=>game.owners[id]===1))
  assert.ok(proposal.send.every(id=>game.owners[id]===2))
  const extra=proposal.take[0]<6?1:7
  game.level=0
  const easy=valuation(player(),[extra])
  game.level=2
  assert.ok(valuation(player(),[extra])>easy)
  game=initial(4,true,'express')
  game.players[1].out=true;game.players[1].joined=1
  game.players[2].out=true
  assert.ok(!finished())
  game=initial(5,true,'express')
  game.players[1].out=game.players[2].out=true
  assert.ok(finished())
  for(const [mode] of Object.entries(modes)){
    for(let n=2;n<=6;n++){
      game=initial(n,false,mode)
      prepare(n%3,40,10,false)
      const start=game.opening.values
      for(let j=0;j<230&&!game.over;j++){
        rollTurn([1+Math.floor(Math.random()*6),1+Math.floor(Math.random()*6)])
        if(auctionRequired()){
          startAuction(computerLots());assert.ok(game.auction)
        }else assert.ok(settle(computerChoice()))
        while(game.auction){game.auction.until=0;closeAuction()}
        assert.ok(game.players.every(p=>Number.isSafeInteger(p.cash)&&p.cash>=0))
        assert.ok(game.owners.every(o=>o===-1||!game.players[o].out))
      }
      if(mode==='conquest')assert.ok(game.over)
      for(const p of game.players){
        const cash=(game.events||[]).filter(e=>e.id===p.id).reduce((sum,e)=>sum+e.amount,start[p.id])
        assert.equal(cash,p.cash)
      }
    }
  }
  console.log('OK · 144 titres, 24 ressources, 28 zones, 44 cases, achats, royalties, enchères, Joker, faillite, 2–6 joueurs')
}
