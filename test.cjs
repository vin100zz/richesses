const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { once } = require('node:events')

async function test(url) {
  const browser = await chromium.launch({channel:'chrome'})
  try {
    const context = await browser.newContext({viewport:{width:390,height:844}})
    const errors = []
    context.on('page', page => page.on('pageerror', e => errors.push(e.message)))
    context.setDefaultTimeout(30000)
    let page = await context.newPage()
    const click = selector => page.click(selector)
    const balance = () => page.locator('#balance').innerText()
    const fits = async () => assert.ok(await page.evaluate(() =>
      document.documentElement.scrollWidth <= innerWidth &&
      document.querySelector('#buy').getBoundingClientRect().bottom <= innerHeight))
    const artwork = async () => assert.ok(await page.evaluate(async () => {
      for (const file of ['atlas.png','panoramas.png','relief.png']) {
        const image = new Image()
        image.src = file
        await image.decode()
        if (!image.naturalWidth) return false
      }
      return getComputedStyle(document.querySelector('.scene')).backgroundImage.includes('panoramas.png') &&
        getComputedStyle(document.querySelector('.badge'),'::after').backgroundImage.includes('relief.png')
    }))
    assert.ok((await page.goto(url)).ok())
    await page.getByText('Disponible hors ligne').waitFor()
    await click('#resume')
    const state = () => page.evaluate(()=>JSON.parse(localStorage.getItem('latitude.partie.v1')))
    const roll = async value => {
      await page.evaluate(v=>{Math.random=()=>(v-.5)/6},value)
      await click('#roll')
      await page.getByText('Voir le marché').waitFor()
    }
    const market = async () => {
      await click('#roll')
      await page.locator('main:visible').waitFor()
    }
    await page.locator('#atlas .node').first().waitFor()
    assert.equal(await page.locator('#atlas .node').count(),12)
    await click('#plus')
    await click('#focus')
    await roll(3)
    assert.equal((await state()).players[0].pos,8)
    assert.ok(await page.locator('#world').isVisible())
    assert.equal(await page.locator('#atlas .here').getAttribute('data-stop'),'8')
    await click('#plus')
    await click('#minus')
    await market()
    assert.match(await page.locator('#buy').textContent(),/850/)
    await click('#back')
    await market()
    await fits()
    await artwork()
    for (const i of [1,2,3,0]) {
      await page.locator('.card').nth(i).click()
      assert.equal(await page.locator('.card[aria-pressed=true] .name').innerText(), ['Café','Cuivre','Blé','Riz'][i])
    }
    await click('#buy')
    await click('#resume')
    await page.evaluate(()=>{Math.random=()=>.9999})
    await click('#roll')
    await page.locator('#throw:visible').waitFor()
    const pending=await state()
    assert.deepEqual(pending.roll,[6,6])
    await context.setOffline(true)
    await page.close()
    page = await context.newPage()
    await page.goto(url)
    await artwork()
    const icons = await page.evaluate(async () => {
      const manifest = await (await fetch(document.querySelector('link[rel="manifest"]').href)).json()
      const files = [...manifest.icons, ...document.querySelectorAll('link[rel$="icon"]')]
      return Promise.all(files.map(async file => {
        const image = new Image()
        image.src = file.href || file.src
        await image.decode()
        const size = String(file.sizes)
        return size === 'any' || size === image.naturalWidth+'x'+image.naturalHeight
      }))
    })
    assert.ok(icons.length >= 6 && icons.every(Boolean), 'Icônes hors ligne')
    assert.deepEqual(await state(),pending)
    await market()
    assert.match(await page.locator('#turn').textContent(), /Joueur 2/)
    await click('#pass')
    await click('#resume')
    await page.reload()
    assert.equal(await balance(),'3 780 $')
    await page.setViewportSize({width:1920,height:1080})
    await page.emulateMedia({reducedMotion:'reduce'})
    for(let i=2;i<20;i++){
      const before=await state()
      const v=i===2?2:1+(i%6)
      await roll(v)
      const after=await state()
      assert.equal(after.players[i%2].pos,(before.players[i%2].pos+2*v)%12)
      if(i===2){
        assert.equal(after.players[0].pos,after.players[1].pos)
        assert.equal(await page.locator('#atlas .piece:visible').count(),2)
      }
      await market()
      await fits()
      await click('#pass')
      if(i<19)await click('#resume')
    }
    assert.equal(await page.locator('dialog h2').innerText(),'Joueur 1 gagne !')
    await click('#reset')
    assert.equal(await balance(),'4 800 $')
    // Partie solo sans réseau et interruption pendant le premier tour de Maya.
    await click('#solo')
    await page.setViewportSize({width:390,height:844})
    for(let i=0;i<10;i++){
      await roll(2)
      await market()
      if(!i)await page.emulateMedia({reducedMotion:'no-preference'})
      await click('#pass')
      if(!i){
        await page.locator('#throw:visible').waitFor()
        const inFlight=await state()
        assert.equal(inFlight.turn,1)
        await page.emulateMedia({reducedMotion:'reduce'})
        await page.reload()
        await page.waitForFunction(()=>JSON.parse(localStorage.getItem('latitude.partie.v1')).turn===2)
        assert.equal((await state()).players[1].pos,inFlight.players[1].pos)
      }
      await page.waitForFunction(t=>JSON.parse(localStorage.getItem('latitude.partie.v1')).turn===t,2*i+2)
      const solo=await state()
      assert.equal(solo.solo,true)
      assert.ok(solo.players[1].cash>=0)
      assert.match(solo.lastMove,/Maya/)
      if(i<9)assert.ok(await page.locator('#world').isVisible())
    }
    assert.equal(await page.locator('dialog h2').innerText(),'Maya gagne !')
    await click('#reset')
    await click('#resume')
    // Reprendre une partie de la version marché, sans positions ni dés.
    await page.evaluate(()=>localStorage.setItem('latitude.partie.v1',JSON.stringify({
      turn:5,players:[{cash:3120,assets:[1,1,0,0]},{cash:4100,assets:[0,0,1,0]}]
    })))
    await page.reload()
    assert.equal(await balance(),'4 100 $')
    assert.match(await page.locator('#actor').textContent(),/Joueur 2/)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await click('#roll')
    await click('#roll')
    await page.getByText('Voir le marché').waitFor()
    const restored=await state()
    assert.equal(restored.turn,5)
    assert.equal(restored.players[0].pos,2)
    assert.equal(restored.players[1].pos,(restored.roll[0]+restored.roll[1])%12)
    assert.deepEqual(restored.players[0].assets,[1,1,0,0])
    assert.deepEqual(errors,[])
    console.log('OK',url,'• plateau, dés, trajet, marché, mobile, desktop, illustrations, reprise hors ligne, 10 manches à deux et en solo, nouvelle partie')
  } finally { await browser.close() }
}

async function main(){
  if(process.argv[2]) return test(process.argv[2])
  process.env.PORT='0'
  const server=require('./serveur.cjs')
  try {
    await once(server,'listening')
    await test('http://127.0.0.1:'+server.address().port+'/')
  } finally {server.close()}
}
main().catch(error=>{console.error(error);process.exitCode=1})
