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
      for (const file of ['panoramas.png','relief.png']) {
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
    await fits()
    await artwork()
    for (const i of [1,2,3,0]) {
      await page.locator('.card').nth(i).click()
      assert.equal(await page.locator('.card[aria-pressed=true] .name').innerText(), ['Café','Cuivre','Blé','Riz'][i])
    }
    await click('#buy')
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
    assert.match(await page.locator('#turn').textContent(), /Joueur 2/)
    await click('#pass')
    await click('#resume')
    await page.reload()
    assert.equal(await balance(),'3 780 $')
    await page.setViewportSize({width:1920,height:1080})
    await fits()
    for(let i=2;i<20;i++){
      await click('#pass')
      if(i<19) await click('#resume')
    }
    assert.equal(await page.locator('dialog h2').innerText(),'Joueur 1 gagne !')
    await click('#reset')
    assert.equal(await balance(),'4 800 $')
    assert.deepEqual(errors,[])
    console.log('OK',url,'• mobile, desktop, illustrations, reprise hors ligne, 10 manches, nouvelle partie')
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
