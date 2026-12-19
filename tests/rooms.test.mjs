import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {once} from 'node:events'
import {launch} from '../scripts/server.mjs'
import {invitePage} from '../scripts/invitations.mjs'

const directories=t=>{
  const dir=mkdtempSync(join(tmpdir(),'rooms-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return dir
}
const control={getAddresses:()=>['127.0.0.1'],letterPage:'https://example.invalid/'}
async function start(t,dir=directories(t),opts={}){
  const app=await launch({dir,control,...opts})
  const call=(base,token,api,body)=>fetch(base+'/api/'+api,{method:body?'POST':'GET',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:body?JSON.stringify(body):undefined})
  t.after(()=>app.server.close())
  return Object.assign(app,{call,post:(action,body={})=>call(app.base,app.admin,'party/'+action,body)})
}
test('loopback management, single-seat guest, stop and rotate all Wi-Fi invitations',async t=>{
  const r=await start(t)
  assert.equal((await r.call(r.base,r.keys[0],'party/status',{})).status,403)
  assert.equal((await r.call(r.base,r.host,'party/status',{})).status,403)
  assert.equal((await r.post('wifi',{index:0})).status,400)
  assert.equal((await r.post('lan',{address:'0.0.0.0'})).status,409)
  const begin=()=>r.post('lan',{address:'127.0.0.1'})
  assert.equal((await begin()).status,200)
  const wifi=async index=>(await r.post('wifi',{index})).json()
  const {href,qr}=await wifi(0),u=new URL(href),token=u.hash.slice(1)
  assert(qr.length>20&&qr.every(s=>s.length===qr.length))
  assert(!r.keys.includes(token))
  const get=(route,key=token,body)=>r.call(u.origin,key,route,body)
  assert.equal((await get('me')).status,200)
  assert.equal((await get('me',r.keys[0])).status,401)
  assert.equal((await get('table',r.host)).status,404)
  assert.equal((await get('party/status',r.admin,{})).status,404)
  assert.equal((await fetch(u.origin+'/party.html')).status,404)
  assert.equal((await get('share',token,{scope:(await (await get('me')).json()).scope,title:'鞋',quote:'穿了不同颜色的袜子。'})).status,201)
  assert.equal((await (await get('me',new URL((await wifi(1)).href).hash.slice(1))).json()).cards.length,0)
  assert.equal((await r.post('stop')).status,200)
  await assert.rejects(get('me'))
  await begin()
  assert.equal((await r.call(new URL((await wifi(0)).href).origin,token,'me')).status,401)
})
test('two parties are separate even with matching aliases, local file only, no secrets in blank site',async t=>{
  const a=await start(t),b=await start(t)
  const status=async r=>(await r.post('status')).json()
  assert.deepEqual((await status(a)).aliases,(await status(b)).aliases)
  assert.notEqual((await status(a)).tag,(await status(b)).tag)
  const letter=async r=>(await r.post('letter',{index:3})).json()
  const p=(await letter(a)).html
  assert.notEqual(p,(await letter(b)).html)
  for(const id of [a.host,a.admin,...a.keys,...a.aliases])assert(!p.includes(id))
  const plain=invitePage()
  assert(!plain.includes('https://'))
  assert(!plain.includes(a.host)&&!plain.includes('I1.'+(await status(a)).tag))
  assert(plain.includes("connect-src 'none'"))
  assert.equal((await a.post('invite',{index:7})).status,400)
  assert.equal((await b.post('receive',{reply:'R1.invalid'})).status,400)
})

test('player range, single admin, no stale edits or accidental reactivation of a removed seat',async t=>{
  const dir=directories(t)
  const r=await start(t,dir,{players:4})
  const resize=(count,previous)=>r.post('players',{count,previous})
  for(const count of [1,0,11,2.1,null,'3']){
    assert.equal((await resize(count,4)).status,400)
  }
  for(const key of [r.host,r.keys[0]]){
    assert.equal((await r.call(r.base,key,'party/players',{count:8,previous:4})).status,403)
  }
  const old=r.keys[3]
  assert.equal((await resize(2,4)).status,200)
  assert.equal((await resize(5,4)).status,409)
  for(const path of ['invite','letter','local','wifi']){
    assert.equal((await r.post(path,{index:2})).status,400)
  }
  assert.equal((await resize(10,2)).status,200)
  assert.equal((await r.call(r.base,old,'me')).status,401)
  const invite=(await (await r.post('invite',{index:8})).json()).href
  assert.match(invite,/\.9\./)
  assert.equal((await resize(8,10)).status,409)
  assert.equal((await resize(9,10)).status,200)
  assert.equal((await resize(10,9)).status,200)
  const story={scope:(await (await r.post('status')).json()).scope,title:'大雾',quote:'云忘了怎么离开山头。'}
  assert.equal((await r.call(r.base,r.keys[9],'share',story)).status,201)
  assert.equal((await resize(9,10)).status,409)
  await new Promise(resolve=>r.server.close(resolve))
  const resumed=await start(t,dir)
  const data=await (await resumed.post('status')).json()
  assert.equal(data.aliases.length,10)
  assert.equal(data.minimum,10)
  assert.equal(data.counts[9],1)
  const latest=(await (await resumed.post('invite',{index:8})).json()).href
  assert.equal(latest.split('.').slice(0,-3).join('.'),invite.split('.').slice(0,-3).join('.'))
  assert.notEqual(latest,invite)
})
test('an earlier seven-seat mailbox retains its keys and refreshes the audience',async t=>{
  const dir=directories(t)
  const a=await start(t,dir)
  const invite=async(r,index)=>(await (await r.post('invite',{index})).json()).href
  const before=await invite(a,6)
  await new Promise(resolve=>a.server.close(resolve))
  const path=join(dir,'table.json'),file=join(dir,'mailbox.json')
  const old=JSON.parse(readFileSync(path))
  delete old.roster;delete old.reserved
  writeFileSync(path,JSON.stringify(old))
  const box=JSON.parse(readFileSync(file));box.tickets.length=7
  writeFileSync(file,JSON.stringify(box))
  const b=await start(t,dir)
  assert.equal((await b.post('players',{count:3,previous:7})).status,409)
  assert.equal((await b.post('players',{count:10,previous:7})).status,200)
  assert.match(await invite(b,9),/\.10\./)
  const after=await invite(b,6)
  assert.equal(after.split('.').slice(0,-3).join('.'),before.split('.').slice(0,-3).join('.'))
  assert.notEqual(after,before)
  assert.deepEqual(b.keys.slice(0,7),a.keys)
})
test('custom aliases survive resizing, duplicate and unsupported sizes are rejected',async t=>{
  const dir=directories(t)
  for(const options of [{players:1},{players:11},{aliases:['甲','甲']},{aliases:['甲']}])
    await assert.rejects(launch({dir,...options}))
  const aliases=['灯芯','星砂','橘灯','纸鲸']
  const a=await start(t,dir,{aliases})
  await a.post('players',{count:2,previous:4})
  const {aliases:list}=await (await a.post('players',{count:10,previous:2})).json()
  assert.deepEqual(list.slice(0,4),aliases)
  assert.equal(new Set(list).size,10)
  const state=await (await a.call(a.base,a.host,'table')).json()
  assert.equal(state.members.length,10)
  assert.equal(state.paper.cards.length,52)
})
