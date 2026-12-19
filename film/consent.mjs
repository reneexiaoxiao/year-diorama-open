// Keep a real projection open while another person changes their mind on a phone.
import {chromium} from 'playwright'
import {launch} from '../scripts/server.mjs'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'

const dir=mkdtempSync(join(tmpdir(),'projection-'))
const app=await launch({dir,players:3,control:{getAddresses:()=>['127.0.0.1']}})
const browser=await chromium.launch({channel:'chromium',headless:true,args:['--no-proxy-server']})
const errors=[]
try{
  const page=async(width,height)=>{
    const ctx=await browser.newContext({viewport:{width,height},locale:'zh-CN',reducedMotion:'reduce',serviceWorkers:'block'})
    await ctx.route('**/*',route=>{
      if(new URL(route.request().url()).hostname==='127.0.0.1')return route.continue()
      errors.push('outside request')
      return route.abort()
    })
    const p=await ctx.newPage()
    p.setDefaultTimeout(14000)
    p.on('pageerror',e=>errors.push(e.message))
    return p
  }
  const [host,phone,table]=await Promise.all([page(1280,880),page(360,800),page(1280,800)])
  const snap=async(p,file)=>{if(process.env.SHOT_DIR)await p.screenshot({path:join(process.env.SHOT_DIR,file+'.png'),fullPage:true})}
  const tap=id=>table.click('[data-do="'+id+'"]')
  const expectCount=async n=>{
    await table.locator('#sea[data-scene=map]').waitFor()
    await table.locator('#edition').filter({hasText:n?'0 / '+n:'还没有故事牌'}).waitFor()
  }
  await host.goto(app.base+'/party.html#'+app.admin)
  await host.click('#wifi')
  await host.locator('#addresses button').click()
  await host.locator('#code svg').waitFor()
  const href=await host.evaluate(async()=>(await window.request('/api/party/wifi',{index:0})).href)
  await phone.goto(href)
  const quote='那天，我给一盆花留了个靠窗的座位。'
  await phone.fill('#title','慢车的花盆')
  await phone.fill('#quote',quote)
  await phone.click('#share');await phone.click('#confirm')
  await phone.locator('.ticket').waitFor()
  await host.click('#refresh')
  await host.locator('#prepare:enabled').waitFor()
  assert(!(await host.locator('body').innerText()).includes('慢车的花盆'))
  const prepare=async()=>{
    await host.click('#refresh')
    await host.locator('#prepare').filter({hasText:'待上桌'}).click()
    await host.locator('#ranks').filter({hasText:/[♠♥♣♦]/}).waitFor()
    await host.click('#done')
  }
  await prepare()
  await table.goto(app.base+'/islands.html#'+app.host)
  await expectCount(1)
  const guess=async()=>{
    await tap('pick')
    await table.locator('.rankKey:enabled').click()
    await table.locator('.land[data-index="1"]').click()
    await table.locator('[data-do=openCard]').waitFor()
    assert(!(await table.locator('body').textContent()).includes(quote))
  }
  await guess()
  await snap(table,'guess')
  await phone.click('#jump')
  await phone.locator('.ticket .pause').click()
  await phone.locator('.ticket .allow').waitFor()
  await expectCount(0)
  assert(!(await table.locator('body').textContent()).includes('慢车的花盆'))
  await snap(phone,'paused')
  const restore=async()=>{
    await phone.locator('.ticket .allow').click()
    await phone.click('#confirm')
    await phone.locator('.ticket').filter({hasText:'待备牌'}).waitFor()
    await prepare()
    await expectCount(1)
  }
  await restore()
  await guess();await tap('pass')
  await expectCount(0)
  await phone.click('#update')
  await phone.locator('.ticket .allow').waitFor()
  await restore()
  await guess();await tap('openCard')
  await table.locator('.words').filter({hasText:quote}).waitFor()
  await host.click('#audience');await host.click('#renew')
  await expectCount(0)
  assert(!(await table.locator('body').textContent()).includes(quote))
  assert.equal(await table.locator('.token').count(),0)
  await phone.click('#update')
  await phone.getByText('同意给这桌看',{exact:true}).waitFor()
  assert(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  await snap(phone,'listener')
  await phone.locator('.allow').click()
  assert.match(await phone.innerText('#warning'),/岛名和原话会一起显示/)
  await phone.click('#confirm')
  await phone.locator('.ticket').filter({hasText:'待备牌'}).waitFor()
  await prepare()
  await table.locator('.token').first().waitFor()
  await table.locator('.land[data-index="0"]').click()
  await table.locator('.words').filter({hasText:quote}).waitFor()
  await table.route('**/api/pulse',r=>r.abort())
  await table.getByText(/连接中断/).waitFor()
  assert.equal(await table.locator('main').isVisible(),false)
  assert(!(await table.locator('body').textContent()).includes(quote))
  assert.deepEqual(errors,[])
  console.log('OK: phone pause during guess, blind pass, rejoin, spectator, hide replay, explicit consent, disconnect')
}finally{
  await browser.close()
  app.server.close()
  rmSync(dir,{recursive:true,force:true})
}
