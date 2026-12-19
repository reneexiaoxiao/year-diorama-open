import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {deck,prepare,inspect} from '../scripts/cards.mjs'
import {draft} from '../scripts/personal.mjs'

function folder(t){
  const dir=mkdtempSync(join(tmpdir(),'author-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  return dir
}
test('card generation job has exact suit order, anonymous faces and an independent back',t=>{
  const dir=folder(t)
  prepare(dir)
  const job=JSON.parse(readFileSync(join(dir,'牌号.json')))
  assert.throws(()=>prepare(dir))
  assert.equal(new Set(job.cards.map(c=>c.file)).size,54)
  assert.equal(job.cards[15].mark,'♥3')
  assert.equal(job.cards[51].mark,'♦K')
  assert.equal(job.cards[52].file,'JOKER-RED.png')
  assert.equal(job.cards[53].file,'JOKER-BLUE.png')
  assert.equal(inspect(dir).length,55)
  for(const c of deck())assert.deepEqual(Object.keys(c),['number','mark','file'])
})
test('a single explicitly selected TXT or JSON becomes an editable draft',t=>{
  const dir=folder(t)
  const txt=join(dir,'clip.txt'),json=join(dir,'clip.json')
  const value={title:'帆',quote:'一起出发。'}
  writeFileSync(txt,'帆\r\n一起出发。')
  writeFileSync(json,JSON.stringify({...value,unused:'unselected'}))
  assert.deepEqual(draft(json),value);assert.deepEqual(draft(txt),value)
  writeFileSync(txt,'只有一个标题');assert.throws(()=>draft(txt))
  writeFileSync(txt,'a\n'+'a'.repeat(361));assert.throws(()=>draft(txt))
})
