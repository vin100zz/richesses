Object.assign(paths,{
 port:'<path d="M12 6v15M6 10h12M2 14q2 7 10 7t10-7M2 18v-4h4m12 0h4v4"/><circle cx="12" cy="4" r="2.5"/>',
 event:'<path d="M13 2L4 14h7l-1 8 10-13h-8z"/>',
 gift:'<path d="M2 8h20v5H2zm2 5v8h16v-8M12 8v13M12 8Q1 8 6 3Q10 1 12 8Q14 1 18 3Q23 8 12 8Z"/>',
 go:'<path d="M3 12h17M13 5l7 7-7 7"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.1M16 16h.1M12 12h.1"/>'
})
let count=0
function pawn(n){
const id='p'+count++, [a,b,c,d]=n===1?['#c2fff6','#43f4d8','#00a599','#035057']:['#ffe9b6','#ff9363','#e74732','#8e2421']
return `<svg class="pawn" viewBox="0 0 76 100">
<defs><radialGradient id="${id}" cx=".28" cy=".2" r=".83"><stop stop-color="${a}"/><stop offset=".32" stop-color="${b}"/><stop offset=".78" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>
<linearGradient id="${id}l"><stop stop-color="${c}"/><stop offset=".22" stop-color="${b}"/><stop offset=".56" stop-color="${c}"/><stop offset=".85" stop-color="${d}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
<ellipse cx="38" cy="86" rx="34" ry="12" fill="${d}"/><path d="M4 86v-7h68v7q-34 20-68 0" fill="url(#${id}l)"/>
<ellipse cx="38" cy="79" rx="34" ry="12" fill="${b}"/><path d="M25 35Q26 57 10 77C8 89 68 89 66 77Q50 56 51 35Z" fill="url(#${id}l)"/><ellipse cx="38" cy="41" rx="16" ry="5" fill="${d}"/>
<circle cx="38" cy="23" r="22" fill="url(#${id})"/><ellipse cx="30" cy="13" rx="7" ry="4" transform="rotate(-35 30 13)" fill="white" opacity=".58"/></svg>`
}

// Les coordonnées sont exprimées en pourcentage de l’atlas.
const stops = [
  [20,34,2], [21,49,'port'], [31,65,0], [24,82,1],
  [43,74,'coins'], [51,54,'event'], [47,31,'up'], [66,32,'gift'],
  [81,61,3], [90,77,'port'], [91,38,'up'], [73,18,'gift']
]
const effects = {
  port:['Escale',80], coins:['Banque',120], event:['Festival',180],
  up:['Marché',100], gift:['Bonus',150]
}
const wrap = n => (n%stops.length+stops.length)%stops.length
const localResource = n => typeof stops[wrap(n)][2] === 'number'
const stopName = n => {
  const id=stops[wrap(n)][2]
  return localResource(n)?items[id][0]:effects[id][0]
}
function offer(n){
  const id=stops[wrap(n)][2]
  return localResource(n)?{index:id,amount:200}:{index:null,amount:effects[id][1]}
}
function advantage(n){
  const {index,amount}=offer(n)
  return '− '+money(amount)+(index===null?' sur tout achat':' sur le titre '+items[index][1])
}
function discount(i){
  if(!game.roll)return 0
  const {index,amount}=offer(player().pos)
  return index===null||index===i?amount:0
}

const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const narrow=matchMedia('(max-width:1000px)')
let zoom=1, moving=false, skip=false, scenic=false
const current=()=>game.turn%2
const tint=()=>current()?'#ff996e':'#51e6d3'
const placeAt=([x,y])=>`left:${x}%;top:${y}%`
function node(n,xy){
  const id=stops[wrap(n)][2]
  const resource=localResource(n)
  const pos=resource?'--pos:'+id%2*100+'% '+(id>1?100:0)+'%':''
  return `<div data-stop="${wrap(n)}" class="node ${resource?'resource':'special'}" style="${placeAt(xy)};${pos}" title="${stopName(n)} · ${advantage(n)}">
    ${resource?'':icon(id)}<strong>${stopName(n)}</strong></div>`
}
function trail(points){
  const d=points.map(([x,y],i)=>i===0?'M'+x+' '+y:
    i===stops.length?'Q 41 -1 '+x+' '+y:'L'+x+' '+y).join(' ')
  return `<svg class="route" viewBox="0 0 100 100" preserveAspectRatio="none"><path fill="none" stroke="#fff4cc" stroke-width="${narrow.matches?3:5}" stroke-dasharray="2 ${narrow.matches?10:15}" stroke-linecap="round" vector-effect="non-scaling-stroke" d="${d}"/></svg>`
}
const pieces=()=>game.players.map((_,i)=>`<div class="piece p${i}" aria-label="Joueur ${i+1}">${pawn(i+1)}</div>`).join('')
function position(root,i,xy,lift=0,shift=0){
  const piece=root.querySelector('.p'+i)
  piece.hidden=!xy
  if(!xy)return
  piece.style.cssText=placeAt(xy)
  piece.style.marginTop=-(lift+(root.id==='local'?20:16))+'px'
  piece.style.marginLeft=shift+'px'
}
function mark(root,n){
  root.querySelectorAll('.node').forEach(el=>el.classList.toggle('here',+el.dataset.stop===wrap(n)))
}
function center(xy){
  const world=$('#world'),atlas=$('#atlas')
  world.scrollLeft=atlas.clientWidth*xy[0]/100-world.clientWidth/2
  world.scrollTop=atlas.clientHeight*xy[1]/100-world.clientHeight/2
}
function sizeMap(xy=stops[player().pos]){
  const world=$('#world'),atlas=$('#atlas')
  const h=Math.max(world.clientHeight,620)
  atlas.style.width=Math.max(world.clientWidth,h*1.74,940)*zoom+'px'
  atlas.style.height=h*zoom+'px'
  center(xy)
}
function worldView(){
  scenic=false
  $('#local').hidden=true
  $('.controls').hidden=false
  $('#world').hidden=false
  const atlas=$('#atlas')
  atlas.innerHTML=trail([...stops,stops[0]])+stops.map((s,i)=>node(i,s)).join('')+pieces()
  const same=game.players[0].pos===game.players[1].pos
  game.players.forEach((p,i)=>position(atlas,i,stops[p.pos],0,same?(i?17:-17):0))
  mark(atlas,player().pos)
  sizeMap()
  $('#place').textContent='Tour du monde'
  $('#swap').hidden=!game.roll || moving
  $('#swap').textContent='Voir l’escale'
}
function landscape(){
  scenic=true
  $('#world').hidden=true
  $('.controls').hidden=true
  const local=$('#local'), n=player().pos
  local.hidden=false
  let region=n
  while(!localResource(region))region=wrap(region-1)
  const id=stops[region][2]
  local.style.setProperty('--pos',(id%2?100:0)+'% '+(id>1?100:0)+'%')
  const points=narrow.matches?[[18,31],[48,38],[74,52],[46,65],[19,73]]:
    [[10,43],[29,55],[50,64],[70,48],[90,59]]
  local.innerHTML=trail(points)+points.map((xy,i)=>node(n+i-2,xy)).join('')+pieces()
  const other=1-current(), ix=wrap(game.players[other].pos-n+2)
  position(local,other,points[ix],0,ix===2?18:0)
  position(local,current(),points[2],0,ix===2?-18:0)
  mark(local,n)
  $('#place').textContent=stopName(n)
  $('#swap').hidden=moving
  $('#swap').textContent='Carte du monde'
  return points
}

// Les deux rotations finales sont l’inverse de celles de la face tirée.
const faces=[[0,0],[0,90],[90,0],[-90,0],[0,-90],[0,180]]
const dots=[[4],[0,8],[0,4,8],[0,2,6,8],[0,2,4,6,8],[0,2,3,5,6,8]]
function dice(values){
  return values.map(v=>{
    const [x,y]=faces[v-1]
    return `<div class="die" aria-label="Dé ${v}"><div class="cube" style="--x:${-x}deg;--y:${-y}deg">${faces.map(([a,b],j)=>
      `<div class="face" style="--face:rotateX(${a}deg) rotateY(${b}deg)">${dots[j].map(k=>`<i style="left:${23+k%3*27}%;top:${23+Math.floor(k/3)*27}%"></i>`).join('')}</div>`
    ).join('')}</div></div>`
  }).join('')
}
function summary(n){
  const cells=[['compass','Position',stopName(n)],['wallet','Votre solde',money(player().cash)],['up','Gain / manche','+ '+money(income(player()))]]
  $('#summary').innerHTML=cells.map(([k,label,value])=>`<div class="datum">${icon(k)}<div><span>${label}</span><b>${value}</b></div></div>`).join('')
}
function board(){
  $('main').hidden=true
  $('#board').hidden=false
  document.body.classList.add('playing')
  $('#board').style.setProperty('--piece',tint())
  $('#actor').textContent='Joueur '+(current()+1)+' · À vous'
  $('#actor').style.color=tint()
  $('#dice').innerHTML=dice(game.roll||[5,4])
  $('#result').textContent=game.roll?game.roll.join(' + ')+' = '+total()+'  ·  '+advantage(player().pos):''
  $('#roll').innerHTML=game.roll?icon('cart')+'Voir le marché':icon('dice')+'Lancer les dés'
  summary(player().pos)
  if(game.roll)landscape()
  else worldView()
}
function market(){
  $('#board').hidden=true
  $('main').hidden=false
  document.body.classList.remove('playing')
  $('#back').hidden=finished()
  $('#back').textContent='‹ '+stopName(player().pos)+' · '+advantage(player().pos)
  window.scrollTo(0,0)
}
const total=()=>game.roll[0]+game.roll[1]
function animate(ms,draw){
  return new Promise(resolve=>{
    const start=performance.now()
    function frame(t){
      const f=skip||reduced.matches?1:Math.min(1,Math.max(0,(t-start)/ms))
      draw(f)
      if(f===1)resolve()
      else requestAnimationFrame(frame)
    }
    frame(start)
  })
}
async function tumble(){
  const target=$('#throw')
  target.hidden=false
  target.innerHTML='<div class="pair">'+dice(game.roll)+'</div><div> </div>'
  const cubes=[...target.querySelectorAll('.cube')]
  await animate(1050,t=>{
    const phase=1-(1-t)**2
    cubes.forEach((cube,i)=>{
      const sign=i?1:-1
      const bounce=80*Math.abs(Math.sin(t*3*Math.PI))*(1-t)
      cube.style.transform=`translate3d(${sign*(1-phase)*80}px,${-bounce}px,0) rotateX(${-13+720*(phase-1)}deg) rotateY(${-16+sign*1080*(phase-1)}deg) rotateX(var(--x)) rotateY(var(--y))`
    })
  })
  target.lastElementChild.textContent=game.roll.join(' + ')+' = '+total()+' cases'
  $('#dice').innerHTML=dice(game.roll)
  await animate(600,()=>{})
  target.hidden=true
}
async function travel(start){
  const atlas=$('#atlas'), n=total()
  const from=stops[start], before=zoom
  await animate(450,t=>{zoom=before+(Math.max(1.45,before)-before)*t;sizeMap(from)})
  for(let j=1;j<=n-2&&!skip;j++){
    const prev=wrap(start+j-1), next=wrap(start+j)
    const [x,y]=stops[prev], [u,v]=stops[next]
    $('#result').textContent=j+' / '+n+' · '+stopName(next)
    await animate(310,t=>{
      const xy=prev===stops.length-1?
        [(1-t)**2*x+2*t*(1-t)*41+t*t*u,(1-t)**2*y-2*t*(1-t)+t*t*v]:
        [x+(u-x)*t,y+(v-y)*t]
      position(atlas,current(),xy,Math.sin(Math.PI*t)*35)
      center(xy)
    })
    mark(atlas,next)
    summary(next)
  }
  zoom=1
  const points=landscape(), local=$('#local')
  mark(local,start+n-2)
  if(!skip&&!reduced.matches)local.animate([{opacity:.25,transform:'scale(1.09)'},{opacity:1,transform:'scale(1)'}],{duration:420})
  for(let j=1;j<=2;j++){
    const next=wrap(start+n-2+j)
    $('#result').textContent=(n-2+j)+' / '+n+' · '+stopName(next)
    await animate(520,t=>{
      const xy=points[j-1].map((x,i)=>x+(points[j][i]-x)*t)
      position(local,current(),xy,Math.sin(Math.PI*t)*58)
    })
    mark(local,next)
    summary(next)
  }
}
async function launch(){
  if(moving){skip=true;return}
  if(finished()||dialog.open)return
  if(game.roll){market();return}
  const start=player().pos
  moving=true
  skip=reduced.matches
  game.roll=[1,2].map(()=>1+Math.floor(Math.random()*6))
  player().pos=wrap(start+total())
  save()
  selected=offer(player().pos).index??0
  render()
  $('.menu').disabled=true
  $('.controls').hidden=true
  $('#roll').textContent='Passer l’animation'
  try{
    await tumble()
    await travel(start)
  }finally{
    moving=false
    $('#throw').hidden=true
    $('.menu').disabled=false
    board()
  }
}
function initBoard(){
  game.players.forEach((p,i)=>{if(!Number.isInteger(p.pos))p.pos=i?0:2})
  selected=game.roll?(offer(player().pos).index??0):0
  $('#roll').onclick=launch
  $('#back').onclick=board
  $('#swap').onclick=()=>scenic?worldView():landscape()
  $('#focus').innerHTML=icon('compass')
  $('#focus').onclick=()=>{zoom=1;sizeMap()}
  for(const [id,factor] of [['#plus',1.3],['#minus',1/1.3]]){
    $(id).onclick=()=>{
      const world=$('#world')
      const mid=[(world.scrollLeft+world.clientWidth/2)/world.scrollWidth*100,(world.scrollTop+world.clientHeight/2)/world.scrollHeight*100]
      zoom=Math.min(2.6,Math.max(1,zoom*factor))
      sizeMap(mid)
    }
  }
  const world=$('#world')
  world.onpointerdown=e=>{
    if(e.pointerType!=='mouse'||moving)return
    world.setPointerCapture(e.pointerId)
    const x=world.scrollLeft+e.clientX,y=world.scrollTop+e.clientY
    world.onpointermove=ev=>{world.scrollLeft=x-ev.clientX;world.scrollTop=y-ev.clientY}
  }
  world.onlostpointercapture=()=>world.onpointermove=null
  window.onresize=()=>{
    if(!moving&&!$('#board').hidden)scenic?landscape():worldView()
  }
  if(finished())market()
  else board()
}
