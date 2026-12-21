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
const total=()=>game.roll[0]+game.roll[1]
function animate(ms,draw){
  return new Promise(resolve=>{
    if(bot())ms/=prefs.speed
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
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const mobile=matchMedia('(max-width:900px)')
const $=s=>document.querySelector(s)
let zoom=1,moving=false,skip=false
const emblem=k=>icon(regions[k]?'compass':k==='customs'?'port':k==='prize'?'coins':k)
const at=([x,y])=>'left:'+x/19.2+'%;top:'+y/8.42+'%'
function center(point){
  const v=$('#world'),a=$('#atlas')
  v.scrollLeft=point[0]*a.clientWidth/1920-v.clientWidth/2
  v.scrollTop=point[1]*a.clientHeight/842-v.clientHeight/2
}
function sizeMap(factor=zoom,home=false){
  const v=$('#world'),a=$('#atlas')
  const middle=[(v.scrollLeft+v.clientWidth/2)/a.offsetWidth*1920,(v.scrollTop+v.clientHeight/2)/a.offsetHeight*842]
  zoom=Math.max(1,Math.min(2.6,factor))
  a.style.width=Math.max(v.clientWidth,mobile.matches?1670:1790)*zoom+'px'
  a.style.height=Math.max(v.clientHeight,842)*zoom+'px'
  $('#minus').disabled=zoom===1
  $('#plus').disabled=zoom===2.6
  center(home?stops[player().pos]:middle)
}
function position(p,xy,offset=0,jump=0){
  const el=$('#token'+p.id)
  el.style.cssText=at(xy)+';margin-left:'+offset+'px;margin-top:'+(-15-jump)+'px'
}
function drawMap(){
  const path=[...stops,stops[0]].map(([x,y])=>x+','+y).join(' ')
  $('#atlas').innerHTML=`<svg class="route" viewBox="0 0 1920 842" preserveAspectRatio="none"><polyline points="${path}" fill="none" stroke="#fff1bc" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 12" vector-effect="non-scaling-stroke"/></svg>`+
    stops.map((s,i)=>`<button data-do="inspect" data-id="${i}" aria-label="${label(i)}" title="${label(i)}" style="${at(s)}" class="node ${s[3]?'':'special'} ${i===player().pos?'here':''}">${s[3]?medal(s[2])+'<strong>'+s[3].replace('Europe méditerranéenne','Europe méd.')+'</strong>':emblem(s[2])}</button>`).join('')+
    live().map(p=>`<div class="piece" id="token${p.id}" aria-label="${p.name}" style="color:${tint(p)}">${pawn((p.pawn??p.id)+1)}</div>`).join('')
  for(const p of live()){
    const group=live().filter(q=>q.pos===p.pos)
    position(p,stops[p.pos],(group.indexOf(p)-(group.length-1)/2)*29)
  }
  markOwners()
  sizeMap(zoom,true)
}
function footerInfo(pos){
  $('#location').textContent=label(pos)
}
function board(){
  screenMode='board'
  document.querySelector('main').replaceChildren()
  header()
  $('main').hidden=true
  $('#view').hidden=$('footer').hidden=false
  document.body.style.setProperty('--token',tint(player()))
  $('#actor').textContent=game.over?'Fin de partie':bot()?player().name+' · Ordinateur':game.solo?'À vous de jouer':player().name+' · À vous'
  const k=kind()
  const action=!game.roll?'Lancer les dés':typeof k==='number'||regions[k]||k==='compass'?'Voir le marché':label(player().pos)
  $('footer').innerHTML=metric('compass','Position','<span id="location"></span>')+metric('wallet',bot()?'Solde · '+player().name:'Votre solde',short(player().cash))+metric('cards','Titres',portfolio(player()).length)+
    '<div id="dice">'+dice(game.roll||[5,4])+'</div><button id="roll" class="btn" data-do="roll">'+icon(game.roll?'cards':'dice')+action+'</button>'
  footerInfo(player().pos)
  if(game.over){$('#roll').dataset.do='finish';$('#roll').textContent='Classement'}
  if(bot()){$('#roll').disabled=true;$('#roll').textContent=player().name+' joue…'}
  $('#result').innerHTML=game.roll?game.roll.join(' + ')+' = '+total()+' · '+label(player().pos)+(typeof k==='number'?' · '+names[k]:''):
    game.last||['Actualité','Joker','Enchères','Choix'].map((l,i)=>'<span>'+icon(['news','star','hammer','compass'][i])+l+'</span>').join('')
  drawMap()
  renderPanel()
  window.scrollTo(0,0)
}
async function travel(start){
  const a=$('#atlas')
  center(stops[start])
  for(let j=1;j<=total()&&!skip;j++){
    const prev=(start+j-1)%stops.length,next=(prev+1)%stops.length
    const [x,y]=stops[prev],[u,v]=stops[next]
    $('#result').textContent=j+' / '+total()+' · '+label(next)
    await animate(290,t=>{
      const xy=[x+(u-x)*t,y+(v-y)*t]
      position(player(),xy,0,Math.sin(Math.PI*t)*35)
      center(xy)
    })
    a.querySelector('.here').classList.remove('here')
    a.querySelectorAll('.node')[next].classList.add('here')
    footerInfo(next)
  }
}
async function launch(){
  if(moving){skip=true;return}
  if(game.over||dialog.open||timedOut())return
  if(game.roll){arrival();return}
  const start=player().pos
  tone(245)
  moving=true
  skip=reduced.matches
  rollTurn([1,2].map(()=>1+Math.floor(Math.random()*6)))
  save()
  $('#roll').disabled=false
  $('#roll').textContent='Passer l’animation'
  $('#result').classList.add('rolling')
  $('#result').textContent=''
  $('#world').style.overflow='hidden'
  try{
    await tumble()
    await travel(start)
  }finally{
    moving=false
    $('#world').style.overflow=''
    $('#throw').hidden=true
    board()
  }
  onLanding()
}
function initMap(){
  $('#home').innerHTML=icon('compass')
  $('#home').onclick=()=>sizeMap(1,true)
  $('#minus').onclick=()=>sizeMap(zoom/1.3)
  $('#plus').onclick=()=>sizeMap(zoom*1.3)
  const v=$('#world')
  v.onpointerdown=e=>{
    if(e.pointerType!=='mouse'||moving)return
    const x=v.scrollLeft+e.clientX,y=v.scrollTop+e.clientY
    v.onpointermove=t=>{
      if(!t.buttons)return
      if(Math.hypot(e.clientX-t.clientX,e.clientY-t.clientY)>5)v.setPointerCapture(t.pointerId)
      v.scrollLeft=x-t.clientX;v.scrollTop=y-t.clientY
    }
  }
  v.onpointerup=v.onlostpointercapture=()=>v.onpointermove=null
  window.onresize=()=>{if(!moving&&!$('#view').hidden)sizeMap(zoom,true)}
}
