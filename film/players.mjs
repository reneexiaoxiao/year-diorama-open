// Check the real table with non-default player counts in temporary, fictional rooms.
import {chromium} from 'playwright'
import {tmpdir} from 'node:os'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {launch} from '../scripts/server.mjs'

const dir=mkdtempSync(join(tmpdir(),'party-size-'))
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chromium',headless:true,args:['--enable-gpu','--no-proxy-server']})
const errors=[]
const shot=async(p,name)=>{if(process.env.SHOT_DIR)await p.screenshot({path:join(process.env.SHOT_DIR,name+'.jpg'),quality:90})}
try{
  for(const count of [2,10,4,3,5,6,7,8,9]){
    const room=await launch({dir:join(dir,String(count)),players:count,control:{getAddresses:()=>[]}})
    const context=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-CN',serviceWorkers:'block'})
    try{
      await context.route('**/*',r=>{
        if(new URL(r.request().url()).origin===room.base)return r.continue()
        errors.push('unexpected request')
        return r.abort()
      })
      const p=await context.newPage()
      p.setDefaultTimeout(15000)
      p.on('pageerror',e=>errors.push(e.message))
      p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
      const call=async(key,action,body)=>{
        const res=await fetch(room.base+'/api/'+action,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(body)})
        assert.equal(res.status,action==='share'?201:200)
        return res.json()
      }
      const quote='那天我听见小船在桥下唱歌。'
      const {scope}=await call(room.admin,'party/status',{})
      await call(room.keys.at(-1),'share',{title:'晚风',quote,scope})
      await call(room.admin,'party/prepare',{scope})
      const read=async(key,path)=>fetch(room.base+'/api/'+path,{headers:{Authorization:'Bearer '+key}}).then(r=>r.json())
      const {cardNumber}=(await read(room.keys.at(-1),'me')).cards[0]
      const act=id=>p.click('[data-do="'+id+'"]')
      const view=name=>p.locator('#sea[data-scene="'+name+'"]').waitFor()
      const island=i=>p.locator('.land[data-index="'+i+'"]')
      const play=async flat=>{
        if(flat)await p.locator('#tide').dispatchEvent('webglcontextlost')
        else await p.goto(room.base+'/islands.html#'+room.host)
        await p.locator('.land.hub').waitFor()
        assert.equal(await p.locator('#chart').getAttribute('data-mode'),flat?'flat':'3d')
        assert.equal(await p.locator('.land:not(.hub)').count(),count)
        assert.equal(await p.locator('.land.hub').getAttribute('data-index'),String(count))
        await p.waitForFunction(()=>document.querySelector('.land').style.transform)
        await shot(p,(flat?'flat-':'map-')+count)
        assert(await p.evaluate(()=>[...document.querySelectorAll('.land')].every(el=>{
          const r=el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })), 'island labels must be reachable: '+count)
      }
      await play(false)
      if([2,4,7,10].includes(count)){
        if(count<10){await p.keyboard.press(String(count+1));await view('map')}
        await p.keyboard.press(String(count%10));await view('visit')
        const last=room.aliases.at(-1)
        assert.equal(await p.locator('.identity b').textContent(),last)
        await act('weather');await act('sky1');await act('season3');await act('close')
        assert.match(await island(count-1).getAttribute('aria-label'),/冬.*初雪/)
        await act('map');await act('pick')
        assert.equal(await p.locator('.rankKey:enabled').count(),1)
        await act('card'+cardNumber);await view('guess')
        assert(!(await p.locator('body').innerText()).includes(quote))
        if(count===2)assert.match(await p.locator('#line').textContent(),/哪一幕/)
        else{
          assert.equal(await p.locator('[data-do=openCard]').count(),0)
          await island(count-1).click()
        }
        await act('openCard');await view('flight');await view('visit')
        assert.equal(await p.locator('.words').textContent(),quote)
        assert.equal(await p.locator('.identity b').textContent(),last)
        assert.match(await p.locator('#edition').textContent(),/1 \/ 1/)
        await act('send');await island(0).click();await view('link');await act('land')
        await act('map');await island(count).click();await view('fire')
        await act('royal1');await view('royal');await act('fire');await act('map')
        if(count===4){
          const now=await call(room.admin,'party/players',{count:10,previous:4,scope})
          await p.locator('.land.hub[data-index="10"]').waitFor()
          assert.match(await island(3).getAttribute('aria-label'),/冬.*初雪/)
          assert.equal(await p.locator('.token').count(),0)
          assert(!(await p.locator('body').textContent()).includes(quote))
          const [own]=(await read(room.keys[3],'me')).cards
          assert.equal(own.visibility,'ask')
          await call(room.keys[3],'choice',{action:'allow',version:own.version,scope:now.scope})
          await call(room.admin,'party/prepare',{scope:now.scope})
          await p.locator('.token').first().waitFor()
          assert.equal(await p.locator('.token').count(),1)
        }else{
          await play(true)
          await act('pick');await act('card'+cardNumber);await act('openCard');await view('visit')
          assert.equal(await p.locator('.words').textContent(),quote)
        }
      }
      assert.deepEqual(errors,[])
      console.log('OK: '+count+' players')
    }catch(e){console.error(errors.slice(0,2));throw e}
    finally{await context.close();room.server.close()}
  }
}finally{await browser.close();rmSync(dir,{recursive:true,force:true})}
