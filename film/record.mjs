import {fileURLToPath} from 'node:url'
import {mkdirSync,writeFileSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {performance} from 'node:perf_hooks'
import {setTimeout as sleep} from 'node:timers/promises'
import assert from 'node:assert/strict'
import {rehearsal} from './browser.mjs'
import {duration} from './timeline.mjs'
import {finish} from './render.mjs'

const testing=process.argv.includes('--test')
const out=fileURLToPath(new URL('../recordings/',import.meta.url))
mkdirSync(out,{recursive:true})
const scratch=mkdtempSync(join(out,'capture-'))
const sample=new URL('../examples/memory.txt', import.meta.url)
const line='三月，我抱着一盆花上了末班车。'
const ending='旁边的人往边上挪了挪，说，让它也坐。'
const frames=[]
const seconds=()=>performance.now()/1000
let zero,active
const at=async s=>{
  if(!testing){
    const wait=s-(seconds()-zero)
    if(wait< -1.8)throw Error('Capture behind schedule at '+s)
    if(wait>0)await sleep(wait*1000)
  }else await sleep(120)
}
async function capture(page){
  await page.bringToFront()
  if(testing)return
  if(active)await active.send('Page.stopScreencast')
  const session=await page.context().newCDPSession(page)
  active=session
  let last=-1
  session.on('Page.screencastFrame',({sessionId,data})=>{
    session.send('Page.screencastFrameAck',{sessionId}).catch(()=>{})
    if(active!==session)return
    const now=seconds()
    if(now-last<.026)return
    last=now
    const file=join(scratch,frames.length+'.jpg')
    writeFileSync(file,Buffer.from(data,'base64'))
    frames.push({file,t:zero==null?0:Math.max(0,now-zero)})
  })
  await session.send('Page.startScreencast',{format:'jpeg',quality:93,maxWidth:1920,maxHeight:1080,everyNthFrame:1})
}
async function pointer(page){
  await page.evaluate(()=>{
    const dot=document.createElement('div')
    dot.style.cssText='position:fixed;display:none;z-index:9999;pointer-events:none;width:19px;height:19px;border:3px solid white;background:#c44028;border-radius:50%;box-shadow:0 2px 8px #0008;transform:translate(-50%,-50%)'
    function position(e){
      const parent=document.querySelector('dialog[open]')||document.body
      if(dot.parentNode!==parent)parent.append(dot)
      Object.assign(dot.style,{left:e.clientX+'px',top:e.clientY+'px',display:'block'})
    }
    document.addEventListener('pointermove',position)
    document.addEventListener('pointerdown',e=>{
      position(e)
      dot.animate([{boxShadow:'0 0 0 1px #ffb941ff'},{boxShadow:'0 0 0 32px #ffb94100'}],{duration:520})
    })
  })
}
async function aim(page,selector,click=true){
  const it=page.locator(selector).first()
  await it.waitFor()
  const b=await it.boundingBox()
  assert.ok(b)
  await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:testing?2:16})
  if(click)await it.click({timeout:3000})
}
async function proof(p,name){if(testing){await sleep(370);await p.screenshot({path:join(out,name+'.jpg'),quality:86})}}
await rehearsal(async({desk,table,ctx,writes,room,errors})=>{
  const act=id=>aim(table,'[data-do="'+id+'"]')
  const island=i=>aim(table,'.land[data-index="'+i+'"]')
  const view=scene=>table.locator('#sea[data-scene="'+scene+'"]').waitFor()
  const edit=id=>aim(desk,'#'+id)
  const check=async(label)=>{
    if(errors.length)throw Error(errors[0])
    console.log(label,testing?'':(seconds()-zero).toFixed(1)+'s',frames.length)
    await proof(table,label)
  }
  await pointer(table);await pointer(desk)
  await table.waitForTimeout(1000)
  await capture(table)
  zero=seconds()
  await at(3);await check('overview')
  await at(5);await act('night')
  await at(9);await check('night')
  await at(11);await act('weather')
  await at(14);await act('season3')
  await at(17);await act('sky1')
  await at(19);await check('weather')
  await at(21);await act('close')
  await at(24);await act('day')
  await at(29);await island(1)
  await at(31);await act('inspect')
  await at(34);await check('inspect')
  await at(39);await act('home')
  await at(42);await act('night')
  await at(45);await capture(desk)
  await at(50);await edit('another')
  await at(54);await aim(desk,'#import',false)
  await at(58)
  const choosing=desk.waitForEvent('filechooser')
  await edit('import')
  await (await choosing).setFiles(fileURLToPath(sample))
  await desk.getByText('已读入本机草稿，尚未分享。').waitFor()
  await proof(desk,'draft')
  await at(69);await edit('quote')
  await desk.locator('#quote').evaluate((el,n)=>el.setSelectionRange(n,el.value.length),line.length)
  await at(72);await desk.keyboard.press('Backspace')
  for(const letter of ending){await desk.keyboard.insertText(letter);if(!testing)await sleep(260)}
  await at(80);await aim(desk,'#save',false)
  if(testing){
    const wait=desk.waitForEvent('download')
    await edit('save')
    const local=await wait
    assert.ok(readFileSync(await local.path(),'utf8').includes(line+ending))
  }
  assert.equal(writes.length,0)
  await at(86);await edit('share')
  await at(88);await proof(desk,'approval')
  await at(90);await edit('confirm')
  await desk.getByText(/已送上牌桌/).waitFor()
  assert.equal(writes.length,1)
  assert.deepEqual(writes[0],['/api/share',{title:'末班车的空座',quote:line+ending}])
  await proof(desk,'shared')
  // Refresh the moderator's existing table in the background, keeping both roles separate.
  await table.evaluate(()=>{document.querySelector('[data-do=more]').click();document.querySelector('[data-do=reload]').click()})
  await table.getByText('已同步牌桌').waitFor({state:'attached'})
  await at(94);await capture(table)
  await at(96);await act('pick')
  await at(98);await check('pick')
  assert.equal(await table.locator('.rankKey:enabled').count(),52)
  await at(100);await act('card16')
  await view('guess')
  assert.equal(await table.locator('[data-do=openCard]').count(),0)
  assert.ok(!(await table.locator('body').innerText()).includes(ending))
  await at(105);await check('clue')
  await at(108);await island(2)
  await check('guess')
  assert.equal(writes.length,1)
  await at(112.65);await act('openCard')
  await view('flight')
  await sleep(1000);await check('flight')
  await view('visit')
  assert.equal(await table.locator('.words').textContent(),line+ending)
  assert.equal(await table.locator('.identity b').textContent(),'纸鲸')
  await check('story')
  await at(121);await act('inspect')
  await at(124);await check('arrival')
  await at(126);await act('send')
  await at(128);await island(1)
  await view('link')
  await table.locator('.talk').waitFor()
  await check('answer')
  await at(135);await act('map')
  await at(137);await act('fire')
  await check('hearth')
  await at(144);await act('question')
  await at(147);await act('map')
  await at(151);await act('day')
  await at(duration)
  if(!testing){
    await active.send('Page.stopScreencast');active=null
    assert.ok(frames.filter(f=>f.t>=113&&f.t<115).length>20,'Insufficient flight frames')
    assert.ok(frames.filter(f=>f.t>=128&&f.t<131).length>20,'Insufficient reply frames')
    writeFileSync(join(scratch,'frames.json'),JSON.stringify(frames))
    await finish({ctx,frames,scratch,out})
  }else{
    await act('pick');await act('royal0')
    await table.getByText('大王 · 围炉夜话',{exact:true}).waitFor()
    await act('royal1')
    await table.getByText('小王 · 一起去明年',{exact:true}).waitFor()
    await act('home')
    await table.setViewportSize({width:390,height:844})
    await desk.setViewportSize({width:390,height:844})
    await act('pick')
    await proof(table,'phone')
    await proof(desk,'small')
    assert.equal(await desk.evaluate(()=>document.documentElement.scrollWidth),390)
    await act('card16');await act('openCard');await view('visit')
    await proof(table,'phone-story')
    await table.reload()
    await table.locator('.words').waitFor()
    assert.equal(await table.locator('.words').textContent(),line+ending)
    assert.deepEqual(writes.map(([p])=>p),['/api/share','/api/reveal'])
    const denied=await ctx.newPage()
    await denied.goto(room.base+'/islands.html')
    await denied.getByText('请使用主持人专属链接打开牌桌。').waitFor()
    await denied.close()
  }
})
rmSync(scratch,{recursive:true,force:true})
