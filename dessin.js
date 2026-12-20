const paths={
compass:'<circle cx="12" cy="12" r="9"/><path d="M12 0v5m0 14v5M0 12h5m14 0h5"/><path fill="currentColor" d="M18 5l-4 9-9 5 5-9z"/>',
user:'<circle cx="12" cy="7" r="4"/><path d="M4 21q0-8 8-8t8 8z"/>',
menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
round:'<path d="M4 3h16M4 21h16M6 3q0 7 6 9-6 2-6 9m12-18q0 7-6 9 6 2 6 9"/><path fill="currentColor" d="M8 20l4-4 4 4z"/>',
wallet:'<path d="M20 8V6H5a2 2 0 0 1 0-4h13v4M3 4v15q0 2 2 2h15v-5M21 10h-5a3 3 0 0 0 0 6h5z"/><circle cx="16" cy="13" r=".6"/>',
box:'<path d="M12 2l10 5v10l-10 5-10-5V7zM2 7l10 5 10-5m-10 5v10M7 5l10 5v4"/>',
coins:'<ellipse cx="9" cy="6" rx="7" ry="3"/><path d="M2 6v10q0 3 7 3M2 11q0 3 7 3m7-8v2"/><circle cx="16" cy="16" r="6"/>',
up:'<path d="M2 18l7-7 4 4 9-10m-7 0h7v7"/>',
check:'<path stroke-width="3" d="M4 12l5 5L20 6"/>',
cart:'<path d="M1 3h3l3 13h12l3-10H5"/><circle cx="9" cy="20" r="1.3"/><circle cx="18" cy="20" r="1.3"/>'}
const icon=n=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n=='compass'?1.2:1.8}" stroke-linecap="round" stroke-linejoin="round">${paths[n]}</svg>`
const flags=['<path fill="#20954c" d="M0 0h30v20H0z"/><path fill="#ffdf29" d="M2 10l13-8 13 8-13 8z"/><circle fill="#243d98" cx="15" cy="10" r="5"/>','<path fill="#164698" d="M0 0h10v10H0z"/><text x="1" y="8" fill="white" font-size="9">★</text><path fill="#dc3434" d="M0 10h30v10H0z"/>','<path fill="#df2838" d="M0 0h7v20H0zM23 0h7v20h-7zM15 3l2 5 4-2-2 4 3 1-6 3-1 4-1-4-6-3 3-1-2-4 4 2z"/>','<path fill="#e42a37" d="M0 0h30v10H0z"/>']

Object.assign(paths,{
 port:'<path d="M12 6v15M6 10h12M2 14q2 7 10 7t10-7M2 18v-4h4m12 0h4v4"/><circle cx="12" cy="4" r="2.5"/>',
 event:'<path d="M13 2L4 14h7l-1 8 10-13h-8z"/>',
 gift:'<path d="M2 8h20v5H2zm2 5v8h16v-8M12 8v13M12 8Q1 8 6 3Q10 1 12 8Q14 1 18 3Q23 8 12 8Z"/>',
 go:'<path d="M3 12h17M13 5l7 7-7 7"/>',
 dice:'<rect x="3" y="3" width="18" height="18" rx="4"/><path stroke-width="3" d="M8 8h.1M16 16h.1M12 12h.1"/>'
})
let count=0
function pawn(n){
const id='p'+count++, [a,b,c,d]=[
  ['#c2fff6','#43f4d8','#00a599','#035057'],
  ['#ffe9b6','#ff9363','#e74732','#8e2421'],
  ['#fff8dd','#ffda8a','#db921a','#854807'],
  ['#eaf6ff','#9bcaff','#3980de','#153879'],
  ['#ffeaff','#edaaff','#b452ca','#632377'],
  ['#f4ffe4','#b5ee85','#66b335','#255829']
][n-1]
return `<svg class="pawn" viewBox="0 0 76 100">
<defs><radialGradient id="${id}" cx=".28" cy=".2" r=".83"><stop stop-color="${a}"/><stop offset=".32" stop-color="${b}"/><stop offset=".78" stop-color="${c}"/><stop offset="1" stop-color="${d}"/></radialGradient>
<linearGradient id="${id}l"><stop stop-color="${c}"/><stop offset=".22" stop-color="${b}"/><stop offset=".56" stop-color="${c}"/><stop offset=".85" stop-color="${d}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
<ellipse cx="38" cy="86" rx="34" ry="12" fill="${d}"/><path d="M4 86v-7h68v7q-34 20-68 0" fill="url(#${id}l)"/>
<ellipse cx="38" cy="79" rx="34" ry="12" fill="${b}"/><path d="M25 35Q26 57 10 77C8 89 68 89 66 77Q50 56 51 35Z" fill="url(#${id}l)"/><ellipse cx="38" cy="41" rx="16" ry="5" fill="${d}"/>
<circle cx="38" cy="23" r="22" fill="url(#${id})"/><ellipse cx="30" cy="13" rx="7" ry="4" transform="rotate(-35 30 13)" fill="white" opacity=".58"/></svg>`
}



const coords=[-3,-1,0,1,-4,2,3,4,5,6,7,-2,8,9,10,11,12,13,14,15,16,17,18,19]
function medal(i){
 const n=coords[i],k=n<0?-n-1:n,cols=n<0?2:4,rows=n<0?2:5
 return `<div class="medal" style="--sheet:url(${n<0?'relief':'icons'}.png);--pos:${k%cols*100/(cols-1)}% ${Math.floor(k/cols)*100/(rows-1)}%;--scale:${100*cols}% ${100*rows}%"></div>`
}
Object.assign(paths,{
 cards:'<rect x="7" y="5" width="13" height="16" rx="2"/><path d="M4 17L2 4l12-2M11 11h5m-5 4h3"/>',
 news:'<rect x="3" y="3" width="16" height="18" rx="2"/><path d="M19 7h3v11q0 3-4 3M7 8h8M7 12h8M7 16h4"/>',
 hammer:'<path d="M3 21l11-11M9 5l4-4 10 10-4 4zM8 6l10 10M12 21h10"/>',
 star:'<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>'
})
const title=(label,h,tail)=>`<div class="line"><div><small>${label}</small><h1>${h}</h1></div><span>${tail}</span></div>`
const art=(pos,ico,name)=>`<div class="picture" style="--pic:${pos}"></div><div class="pill">${icon(ico)}${name}</div>`
const row=(l,r)=>`<div class="row"><span>${l}</span><b>${r}</b></div>`
const metric=(n,k,v)=>`<div class="metric">${icon(n)}<div><span>${k}</span><b>${v}</b></div></div>`
