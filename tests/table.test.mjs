import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,statSync,readdirSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {launch} from '../scripts/server.mjs'
import {fables} from '../scripts/stories.mjs'

async function start(t,demo=true,dir){
  const room=await launch({demo,dir})
  t.after(()=>room.server.close())
  const call=(key,route,body,headers={})=>fetch(room.base+route,{
    method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json',...headers},
    body:body&&JSON.stringify(body)})
  return {...room,call}
}
const pick=(state,n)=>{
  const {suitCode,rank,cardNumber,version}=state.paper.cards[n-1]
  return {suitCode,rank,cardNumber,version,paperEdition:state.paper.edition}
}
const story={title:'春天的车票',quote:'我给一朵花让了座。'}
test('role boundaries, same-origin requests, static file allowlist',async t=>{
  const {host,keys,call}=await start(t)
  for(const path of ['/api/me','/api/table'])assert.equal((await call('',path)).status,401)
  assert.equal((await call(host,'/api/me')).status,403)
  assert.equal((await call(keys[0],'/api/table')).status,403)
  assert.equal((await call(keys[0],'/api/reveal',{})).status,403)
  assert.equal((await call(host,'/api/share',story)).status,403)
  assert.equal((await call(keys[0],'/api/share',story,{Origin:'https://example.invalid'})).status,403)
  for(const path of ['/scripts/stories.mjs','/.local/table.json','/.env','/node_modules/','/examples/memory.txt','/../package.json'])
    assert.equal((await call(host,path)).status,404)
  assert.match((await call('', '/')).headers.get('content-security-policy'),/connect-src 'self'/)
})
test('one free heart, no identity or quote until reveal, no stale reveal after withdrawal',async t=>{
  const {host,keys,call}=await start(t)
  const state=()=>call(host,'/api/table').then(r=>r.json())
  assert.equal(fables.length,52)
  const before=await state()
  assert.equal(before.paper.cards.filter(c=>!c.title).length,1)
  const draw=await call(keys[0],'/api/share',story).then(r=>r.json())
  assert.deepEqual(draw,{cardNumber:16,suit:'♥',rank:'3'})
  const ready=await state()
  assert.equal(ready.members.length,7)
  assert.equal(ready.royals.length,2)
  assert.equal(ready.paper.cards.length,52)
  assert.equal(new Set(ready.paper.cards.map(c=>c.suit+c.rank)).size,52)
  for(const term of ['owner','quote',story.quote,host,...keys])assert.ok(!JSON.stringify(ready).includes(term))
  assert.ok(!(await (await call(keys[2],'/api/me')).text()).includes(story.quote))
  const old=pick(ready,16)
  assert.equal((await call(keys[2],'/api/withdraw',old)).status,403)
  assert.equal((await call(keys[0],'/api/withdraw',old)).status,200)
  assert.equal((await call(keys[0],'/api/share',story)).status,201)
  assert.equal((await call(host,'/api/reveal',old)).status,409)
  const fresh=pick(await state(),16)
  for(const patch of [{rank:'4'},{suitCode:'Club'},{paperEdition:'wrong'}])
    assert.equal((await call(host,'/api/reveal',{...fresh,...patch})).status,409)
  const show=()=>call(host,'/api/reveal',fresh).then(r=>r.json())
  const answer=await show()
  assert.equal(answer.ownerIndex,0)
  assert.equal(answer.quote,story.quote)
  assert.deepEqual(answer,await show())
  assert.equal((await call(keys[0],'/api/withdraw',fresh)).status,409)
  assert.equal((await state()).members[0].stories.length,1)
})
test('empty new instance, private data modes, concurrent last slot, durable restart',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'archipelago-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const {host,keys,call,server}=await start(t,false,dir)
  const {paper}=await call(host,'/api/table').then(r=>r.json())
  assert.ok(paper.cards.every(c=>!c.title&&!c.revealed))
  for(const patch of [{title:''},{quote:'\t'},{quote:'x'.repeat(361)},{title:'x'.repeat(13)}])
    assert.equal((await call(keys[0],'/api/share',{...story,...patch})).status,400)
  const results=await Promise.all(Array.from({length:53},(_,i)=>call(keys[i%7],'/api/share',{...story,quote:String(i),extra:'discarded'})))
  assert.equal(results.filter(r=>r.status===201).length,52)
  assert.equal(results.filter(r=>r.status===409).length,1)
  const state=await call(host,'/api/table').then(r=>r.json())
  for(const c of state.paper.cards){
    const a=await call(host,'/api/reveal',pick(state,c.cardNumber)).then(r=>r.json())
    assert.equal(a.ownerIndex,Number(a.quote)%7)
  }
  await new Promise(resolve=>server.close(resolve))
  const file=join(dir,'table.json')
  if(process.platform!=='win32')assert.equal(statSync(file).mode & 0o777,0o600)
  assert.ok(!readFileSync(file,'utf8').includes('discarded'))
  const next=await start(t,false,dir)
  assert.deepEqual(keys,next.keys)
  const replay=await next.call(host,'/api/table').then(r=>r.json())
  assert.equal(replay.members.flatMap(m=>m.stories).length,52)
})
test('only regenerated WebP chunks, no EXIF, XMP or appended bytes',()=>{
  const dir=new URL('../web/assets/islets/',import.meta.url)
  assert.equal(readdirSync(dir).length,8)
  for(const name of readdirSync(dir)){
    const buf=readFileSync(new URL(name,dir))
    assert.equal(buf.toString('ascii',8,12),'WEBP')
    assert.equal(buf.readUInt32LE(4)+8,buf.length)
    for(let i=12;i<buf.length;){
      assert.ok(['VP8X','ALPH','VP8 ','VP8L'].includes(buf.toString('ascii',i,i+4)))
      const n=buf.readUInt32LE(i+4)
      i+=8+n+(n%2)
    }
  }
})
