// Isolated mobile browser rehearsal. No actual home network and no live inbox.
import {chromium,webkit} from 'playwright'
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import http from 'node:http'
import assert from 'node:assert/strict'
import {launch} from '../scripts/server.mjs'
import {personal} from '../scripts/personal.mjs'
import {invitePage} from '../scripts/invitations.mjs'
const dir=mkdtempSync(join(tmpdir(),'party-'))
const browser=await (process.argv.includes('--webkit')?webkit:chromium).launch({headless:true,...process.argv.includes('--webkit')?{}:{channel:'chromium'}})
const rooms=[],errors=[],outside=[]
const site=http.createServer((req,res)=>{
  if(req.url!=='/')outside.push('unexpected path')
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});res.end(invitePage())
})
try{
  await new Promise(r=>site.listen(0,'127.0.0.1',r))
  const letterPage='http://127.0.0.1:'+site.address().port+'/'
  const app=async folder=>{
    const room=await launch({dir:join(dir,folder),control:{getAddresses:()=>['127.0.0.1'],letterPage}})
    rooms.push(room)
    return room
  }
  const [a,b]=await Promise.all([app('one'),app('two')])
  const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'zh-CN',serviceWorkers:'block'})
  await ctx.route('**/*',r=>{
    const u=new URL(r.request().url())
    if(u.protocol==='file:'||u.hostname==='127.0.0.1')return r.continue()
    outside.push('off-origin');return r.abort()
  })
  ctx.on('page',p=>{
    p.setDefaultTimeout(6500)
    p.on('pageerror',e=>errors.push(e.message))
  })
  const sample=await ctx.newPage()
  const urlSolo=await personal({title:'夏天',quote:'纸船 <风> </textarea> “水边”'})
  await sample.goto(urlSolo)
  await sample.locator('#title').waitFor()
  assert.equal(await sample.locator('#quote').inputValue(),'纸船 <风> </textarea> “水边”')
  assert(await sample.locator('#share').isHidden())
  await sample.close()
  const host=await ctx.newPage()
  const view=async room=>{
    await host.goto(room.base+'/party.html#'+room.admin)
    await host.locator('#seats button').first().waitFor()
    assert(!host.url().includes('#'))
  }
  const post=async(room,path,index)=>{
    const r=await fetch(room.base+'/api/party/'+path,{method:'POST',headers:{Authorization:'Bearer '+room.admin,'Content-Type':'application/json'},body:JSON.stringify({index})})
    assert(r.ok);return r.json()
  }
  const noOverflow=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  const snap=async(p,file)=>{if(process.env.SHOT_DIR)await p.screenshot({path:join(process.env.SHOT_DIR,file+'.png'),fullPage:true})}
  await view(a);await noOverflow(host);await snap(host,'host')
  const choose=async n=>{
    await host.getByRole('button',{name:n+' 人',exact:true}).click()
    if(await host.locator('#change').isVisible())await host.click('#renew')
    await host.waitForFunction(n=>document.querySelectorAll('#seats button').length===n,n)
    await noOverflow(host)
  }
  await choose(2);await choose(10);await snap(host,'ten');await choose(7)
  await host.click('#wifi');await host.locator('#addresses button').first().click()
  await host.locator('#code svg').waitFor()
  const url=(await post(a,'wifi',0)).href
  const guest=await ctx.newPage()
  await guest.goto(url);await guest.locator('#coach').waitFor()
  await noOverflow(guest)
  await guest.click('#coach')
  assert.match(await guest.inputValue('#buffer'),/还没有整理过记录/)
  await guest.click('#context');assert.match(await guest.inputValue('#buffer'),/明确指定/)
  await guest.click('#done');await guest.click('#paste')
  await guest.fill('#buffer','船票\n我第一次坐到了船头。')
  await guest.click('#use');assert.equal(await guest.inputValue('#title'),'船票')
  await guest.fill('#quote','我把纸船放进了水里。')
  await guest.click('#share');await guest.click('#confirm');await guest.locator('.ticket').waitFor()
  await guest.getByText('撤回修改',{exact:true}).click();await guest.click('#confirm')
  await guest.getByText(/已撤回，原话已回到编辑区/).waitFor()
  await host.click('#stop');await host.locator('#addresses button').waitFor()
  const phone=await ctx.newPage()
  const sent=[]
  phone.on('request',r=>{if(r.method()!=='GET'||r.resourceType()!=='document')sent.push(r.resourceType())})
  const invite=(await post(a,'invite',2)).href
  await phone.goto(invite)
  await phone.getByText(/第 3 座岛/).first().waitFor()
  assert(!phone.url().includes('#'))
  await noOverflow(phone)
  const make=async (title,quote)=>{
    await phone.fill('#title',title);await phone.fill('#quote',quote)
    await phone.click('#share');await phone.click('#confirm')
    await phone.locator('#buffer').waitFor()
    const reply=await phone.inputValue('#buffer')
    assert(reply.startsWith('R2.')&&!reply.includes(quote))
    await phone.click('#done')
    return reply
  }
  await snap(phone,'letter')
  const reply=await make('晚风','一直到天黑才回家。')
  const f=join(dir,'invite.html')
  writeFileSync(f,(await post(a,'letter',3)).html)
  await phone.goto(pathToFileURL(f).href)
  const second=await make('纸飞机','两只纸飞机，飞得都很远。')
  assert.deepEqual(sent,[])
  const receive=async (data,match)=>{
    await host.click('#receive');await host.fill('#message',data)
    await host.click('#submit');await host.locator('#notice').filter({hasText:match}).waitFor()
  }
  await view(b);await receive(reply,/不属于本场/)
  assert.equal((await post(b,'status')).active,0)
  await new Promise(r=>a.server.close(r))
  const resumed=await app('one')
  await view(resumed)
  const edited=reply.slice(0,-5)+(reply.at(-5)==='Z'?'Y':'Z')+reply.slice(-4)
  await receive(edited,/不属于本场/)
  await receive(reply,/已收下/);await receive(reply,/已经收过/)
  await receive(second,/已收下/)
  assert.deepEqual((await post(resumed,'status')).counts,[0,0,1,1,0,0,0])
  assert.equal(await host.locator('#ranks').textContent(),'')
  assert(!(await host.locator('body').innerText()).includes('纸飞机'))
  await choose(10)
  const change=async(action,original)=>{
    await phone.click('#sent')
    await phone.fill('#original',original)
    await phone.click('#'+action+'Letter')
    if(action==='allow')await phone.click('#confirm')
    await phone.locator('#buffer').waitFor()
    const data=await phone.inputValue('#buffer')
    assert.match(data,/^R2\./)
    await phone.click('#done')
    return data
  }
  await phone.goto((await post(resumed,'invite',2)).href)
  await phone.click('#sent')
  await phone.fill('#original','错了')
  await phone.click('#allowLetter')
  await phone.getByText(/请粘贴原来的完整回信/).waitFor()
  await noOverflow(phone);await snap(phone,'control')
  await phone.click('#closeLetter')
  const approved=await change('allow',reply)
  await receive(approved,/已收下确认/)
  await host.click('#prepare')
  await host.getByText('取出这 1 张牌').waitFor()
  await host.click('#done')
  assert.equal((await post(resumed,'status')).active,1)
  await receive(await change('pause',reply),/收起请求/)
  assert.equal((await post(resumed,'status')).active,0)
  await receive(await change('allow',reply),/没有匹配/)
  await host.locator('#seats button').last().click()
  await host.click('#link')
  await host.locator('#notice').filter({hasText:/复制/}).waitFor()
  assert(await host.getByRole('button',{name:'9 人',exact:true}).isDisabled())
  await phone.goto((await post(resumed,'invite',9)).href)
  await phone.getByText(/第 10 座岛/).first().waitFor()
  await noOverflow(phone)
  const tenth=await make('小岛','我捡到了海风吹来的风铃。')
  await receive(tenth,/已收下/)
  assert.equal((await post(resumed,'status')).counts[9],1)
  assert.deepEqual(sent,[])
  await host.click('#prepare')
  await host.getByText('取出这 1 张牌').waitFor()
  await host.click('#done')
  const table=await fetch(resumed.base+'/api/table',{headers:{Authorization:'Bearer '+resumed.host}}).then(r=>r.json())
  assert(!JSON.stringify(table).includes('天黑'))
  assert.deepEqual(table.paper.cards.filter(c=>c.title).map(c=>c.title),['小岛'])
  assert(!JSON.stringify(table).includes('我捡到了海风吹来的风铃。'))
  assert(table.members.every(m=>m.stories.length===0))
  assert(table.paper.cards.every(c=>!Object.hasOwn(c,'quote')&&!Object.hasOwn(c,'owner')))
  await host.locator('#seats button').last().click()
  await host.click('#replace')
  await host.click('#leave')
  assert.equal((await post(resumed,'status')).active,1)
  await host.click('#replace')
  await host.click('#rotate')
  await host.getByText(/旧入口已作废/).waitFor()
  assert.equal((await post(resumed,'status')).active,0)
  await receive(tenth,/已作废/)
  await phone.goto(letterPage);await phone.locator('#title').waitFor()
  assert(await phone.locator('#share').isHidden())
  assert.deepEqual(outside,[]);assert.deepEqual(errors,[])
  console.log('OK: phone, isolated seats, local changes, guest withdrawal, invite link + offline file, no story requests, cross-room rejection, edit rejection, resume, duplicate rejection, private reply controls, batch, hidden answers')
}finally{
  await browser.close()
  for(const r of rooms)r.server.close()
  site.close()
  rmSync(dir,{recursive:true,force:true})
}
