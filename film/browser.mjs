import {chromium} from 'playwright'
import {launch} from '../scripts/server.mjs'
import assert from 'node:assert/strict'

export async function rehearsal(fn) {
  const room=await launch({demo:true})
  let browser
  try {
    browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chromium',headless:true,
      args:['--no-proxy-server','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']})
    const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,locale:'zh-CN',
      reducedMotion:'no-preference',serviceWorkers:'block'})
    const errors=[],external=[],writes=[]
    await ctx.route('**/*',route=>{
      const req=route.request(),url=new URL(req.url())
      if(url.origin!==room.base){external.push(url.origin);return route.abort()}
      if(req.method()==='POST')writes.push([url.pathname,req.postDataJSON()])
      return route.continue()
    })
    ctx.on('page',page=>{
      page.on('pageerror',e=>errors.push(e.stack))
      page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())})
      page.setDefaultTimeout(8500)
    })
    const desk=await ctx.newPage()
    await desk.goto(room.base+'/#'+room.keys[0])
    await desk.locator('#quote').waitFor()
    const table=await ctx.newPage()
    await table.goto(room.base+'/islands.html#'+room.host)
    await table.locator('.land.hub').waitFor({timeout:30000}).catch(e=>{throw Error(errors[0]||e.message)})
    assert.equal(await table.locator('#chart').getAttribute('data-mode'),'3d')
    await fn({desk,table,ctx,room,writes,errors})
    assert.deepEqual(external,[])
    assert.deepEqual(errors,[])
    console.log('No page errors or off-origin requests. Writes:',writes.map(([path])=>path))
  }finally{
    await browser?.close()
    room.server.close()
  }
}
