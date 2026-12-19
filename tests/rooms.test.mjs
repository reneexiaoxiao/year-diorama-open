import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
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
async function start(t,dir=directories(t)){
  const app=await launch({dir,control})
  const call=(base,token,api,body)=>fetch(base+'/api/'+api,{method:body?'POST':'GET',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:body?JSON.stringify(body):undefined})
  t.after(()=>app.server.close())
  return {...app,call,post:(action,body={})=>call(app.base,app.admin,'party/'+action,body)}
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
  assert.equal((await get('share',token,{title:'鞋',quote:'穿了不同颜色的袜子。'})).status,201)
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
