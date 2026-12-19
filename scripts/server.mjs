import {invitations} from './invitations.mjs'
import http from 'node:http'
import {readFileSync, writeFileSync, mkdirSync, renameSync, existsSync} from 'node:fs'
import {randomBytes, randomInt} from 'node:crypto'
import {fileURLToPath, pathToFileURL} from 'node:url'
import {join, resolve} from 'node:path'
import {names, fables} from './stories.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const id = () => randomBytes(24).toString('base64url')
const suits = [['Spade','♠','黑桃'],['Heart','♥','红桃'],['Club','♣','梅花'],['Diamond','♦','方块']]
const art = ['harbor','lighthouse','atelier','cottage','rail','observatory','greenhouse']
function scene(title) {
  const at = [/海|风|船|水|浪|岛|港/,/灯|明|航/,/书|信|画|纸|邮/,/茶|家|饭|面包/,/车|站|路|票|旅/,/云|天|星|光|月|雾/,/花|树|果|春|园/].findIndex(re => re.test(title))
  return 'assets/islets/'+art[at<0?2:at]+'.webp'
}
function fresh(demo, roster, players, managed) {
  const aliases=roster.slice(0,players)
  const cards = Array.from({length:52}, (_,i) => {
    const [suitCode,suit,suitCn] = suits[Math.floor(i/13)]
    const rank = 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ')[i%13]
    const story = demo && fables[i]
    return {cardNumber:i+1, suitCode, suit, suitCn, rank, redSuit:[1,3].includes(Math.floor(i/13)),
      version:id(), revealed:false, ...(story ? {title:story[0],quote:story[1],owner:randomInt(1,players)} : {})}
  })
  return {edition:id(), host:id(), keys:aliases.map(id), aliases, cards, ...(managed?{roster,reserved:0}:{})}
}
function face({owner,quote,...c}) {
  return {...c, imageAsset:c.title && scene(c.title)}
}
function table(db, demo) {
  return {demo, members:db.aliases.map((name,home)=>({name,home,stories:db.cards
    .filter(c=>c.revealed && c.owner===home)
    .map(c=>({cardNumber:c.cardNumber,title:c.title,text:c.quote,imageAsset:scene(c.title)}))})),
    paper:{edition:db.edition,cards:db.cards.map(face)},
    royals:['assets/islets/fire.webp','assets/islets/observatory.webp']}
}
const files = new Map()
for (const f of ['index.html','party.html','party.js','party.css','islands.html','desk.css','desk.js','key.js','islands.css','islands.js','printed-table.js',
                 'harbors.js','keepsakes.js','tide.js','diorama-3d-engine.js','world.js',
                 ...art.concat('fire').map(x=>'assets/islets/'+x+'.webp')]) files.set('/'+f, 'web/'+f)
for (const f of ['three.module.min.js','three.core.min.js']) files.set('/'+f, 'node_modules/three/build/'+f)
files.set('/', 'web/index.html')
const mime = {html:'text/html',js:'text/javascript',css:'text/css',webp:'image/webp'}
const valid = (s,n) => typeof s==='string' && s.trim() && s.length<=n && !/[\x00-\x09\x0b-\x1f\u202a-\u202e\u2066-\u2069]/u.test(s)

export async function launch({demo=false, dir=join(root,'.local'), port=0, origin, aliases=names.slice(0,7), players=aliases?.length, control}={}) {
  if (!Number.isInteger(players)||players<2||players>names.length)throw Error('请选择 2–10 人')
  if (!Array.isArray(aliases)||aliases.length<2||aliases.length>names.length||new Set(aliases).size!==aliases.length||
    aliases.some(x=>!valid(x,6)||x!==x.trim()||/\s/u.test(x))) throw Error('请指定 2–10 个不同的岛名，每个 1–6 字，无空格')
  const roster=list=>[...list,...names.filter(name=>!list.includes(name))].slice(0,names.length)
  if (origin && (new URL(origin).origin!==origin || !origin.startsWith('https://') || demo)) throw Error('仅正式模式接受 HTTPS origin，不含结尾斜线')
  const path=join(dir,'table.json')
  if (!demo) mkdirSync(dir,{recursive:true,mode:0o700})
  let db=demo||!existsSync(path) ? fresh(demo,roster(aliases),players,!!control) : JSON.parse(readFileSync(path,'utf8'))
  function save(next) {
    if(!demo){
      const tmp=path+'.'+id()
      writeFileSync(tmp,JSON.stringify(next),{flag:'wx',mode:0o600})
      renameSync(tmp,path)
    }
    db=next
  }
  if(!demo&&!existsSync(path)) save(db)
  if(control&&(demo||origin))throw Error('组局台只在本机开启')
  function submit({seat,title,quote,receipt},send){
    if(!Number.isInteger(seat)||seat<0||seat>=db.keys.length)return send(400)
    if(!valid(title,12)||title.includes('\n')||!valid(quote,360))return send(400)
    if(receipt&&db.receipts?.includes(receipt))return send(409)
    const next=structuredClone(db)
    const slots=next.cards.filter(c=>c.owner==null)
    if(!slots.length)return send(409)
    const c=slots[randomInt(slots.length)]
    Object.assign(c,{owner:seat,title:title.trim(),quote:quote.trim(),version:id()})
    if(receipt)(next.receipts??=[]).push(receipt)
    save(next)
    return send(201,{cardNumber:c.cardNumber,suit:c.suit,rank:c.rank})
  }
  const guestFiles=new Set(['/','/index.html','/desk.js','/desk.css','/key.js','/assets/islets/rail.webp'])
  async function handle(req,res,guest){
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Cache-Control','no-store')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'none'; connect-src 'self'; img-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'")
    const send=(status,payload={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8'});res.end(JSON.stringify(payload))}
    try {
      const expected=guest?guest.base:base
      if(guest&&!party.active(guest))return send(403)
      if(req.headers.host!==new URL(expected).host || (req.headers.origin && req.headers.origin!==expected))return send(403)
      const url=req.url
      if(guest&&!guestFiles.has(url)&&!['/api/me','/api/share','/api/withdraw'].includes(url))return send(404)
      if(!party&&url.startsWith('/party.'))return send(404)
      if(req.method==='GET' && files.has(url)){
        const file=files.get(url)
        const bytes=readFileSync(join(root,file))
        res.writeHead(200,{'Content-Type':mime[file.split('.').pop()]})
        return res.end(bytes)
      }
      if(url==='/favicon.ico')return send(204)
      if(!url.startsWith('/api/'))return send(404)
      const key=req.headers.authorization?.match(/^Bearer ([\w-]{32})$/)?.[1]
      const seat=(guest?guest.tokens:db.keys).indexOf(key), host=!guest&&key===db.host
      const manage=!!party&&!guest&&key===party.admin&&url.startsWith('/api/party/')
      if(!manage&&!host && (seat<0||seat>=db.keys.length))return send(401)
      if(req.method==='GET'){
        if(url==='/api/table' && host)return send(200,table(db,demo))
        if(url==='/api/me' && seat>=0)return send(200,{demo,tag:party?.tag,guest:!!guest, name:db.aliases[seat],cards:db.cards.filter(c=>c.owner===seat)
          .map(({cardNumber,suit,rank,title,quote,revealed,version})=>({cardNumber,suit,rank,title,quote,revealed,version}))})
        return send(403)
      }
      if(req.method!=='POST'|| req.headers['content-type']!=='application/json')return send(415)
      let raw=''
      req.setEncoding('utf8')
      for await(const part of req){raw+=part;if(raw.length>(manage?8192:4096))return send(413)}
      let input
      try {input=JSON.parse(raw)}catch{return send(400)}
      if(!input || typeof input!=='object'||Array.isArray(input))return send(400)
      if(guest&&!party.active(guest))return send(403)
      if(manage)return await party.route(url.slice('/api/party/'.length),input,send)
      if(url==='/api/share'&&seat>=0)return submit({seat,title:input.title,quote:input.quote},send)
      // No awaits after taking the snapshot. One server process per directory.
      const next=structuredClone(db)
      const {cardNumber,version}=input
      const card=next.cards.find(c=>c.cardNumber===cardNumber)
      if(url==='/api/reveal' && host) {
        if(!card?.title||version!==card.version||input.paperEdition!==db.edition||
          input.suitCode!==card.suitCode||input.rank!==card.rank)return send(409)
        card.revealed=true
        save(next)
        return send(200,{...face(card),ok:true,paperEdition:db.edition,quote:card.quote,
          ownerIndex:card.owner,ownerName:db.aliases[card.owner]})
      }
      if(seat<0)return send(403)
      if(url==='/api/withdraw'){
        if(!card||card.owner!==seat)return send(403)
        if(card.revealed||card.version!==version)return send(409)
        delete card.owner;delete card.title;delete card.quote;card.version=id()
        save(next)
        return send(200)
      }
      return send(403)
    }catch{return send(500)}
  }
  // A pre-selector archive can contain unreturned invitations for any of its seats.
  function minimum(){
    return Math.max(2,db.reserved??db.keys.length,...db.cards.map(c=>(c.owner??-1)+1))
  }
  function reserve(i){
    if(i>=(db.reserved??db.keys.length))save({...db,reserved:i+1})
  }
  function resize(n){
    if(n<minimum())return false
    if(n===db.keys.length)return true
    const list=db.roster??roster(db.aliases)
    const keys=Array.from({length:n},(_,i)=>db.keys[i]??id())
    save({...db,roster:list,aliases:list.slice(0,n),keys,reserved:db.reserved??db.keys.length})
    return true
  }
  const party=control?invitations({...control,dir,host:db.host,capacity:names.length,minimum,reserve,resize,receive:submit,read:()=>db,handle}):null
  const server=http.createServer((req,res)=>handle(req,res))
  if(party)server.on('close',party.stop)
  let base
  await new Promise((resolve,reject)=>server.once('error',reject).listen(port,'127.0.0.1',resolve))
  base=origin||'http://127.0.0.1:'+server.address().port
  return {server,base,host:db.host,get keys(){return db.keys},get aliases(){return db.aliases},admin:party?.admin}
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const demo=process.argv.includes('--demo')
  const {base,host,keys,aliases}=await launch({demo,port:Number(process.env.PORT||(demo?4321:4320)),
    dir:process.env.DATA_DIR?resolve(process.env.DATA_DIR):undefined,origin:process.env.PUBLIC_ORIGIN,
    aliases:process.env.ISLAND_NAMES?.split(',')})
  console.log(demo?'虚构演示 · 关闭进程即清空':'请分别私发入口，勿公开终端或日志')
  console.log('主持牌桌',base+'/islands.html#'+host)
  keys.forEach((k,i)=>console.log(aliases[i],base+'/#'+k))
}
