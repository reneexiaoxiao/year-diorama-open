import http from 'node:http'
import {networkInterfaces} from 'node:os'
import {randomBytes, generateKeyPairSync, createPublicKey, webcrypto, createHash} from 'node:crypto'
import {readFileSync, writeFileSync, existsSync, renameSync} from 'node:fs'
import {join} from 'node:path'
import qr from 'qrcode-generator'

const key=()=>randomBytes(24).toString('base64url')
const load=name=>readFileSync(new URL('../web/'+name,import.meta.url),'utf8')
export function invitePage(invite='',personal=false){
  const art=readFileSync(new URL('../web/assets/islets/rail.webp',import.meta.url)).toString('base64')
  let script="window.invitation="+JSON.stringify(invite)+";\n"+load('letter.js')+'\n'+load('desk.js')
  if(personal)script=script.replace('未带邀请 · 只存本机','个人复盘 · 只存本机')
    .replace('没有收到场次？可先写下并保存草稿，再从主持人发来的完整链接打开。','内容只在这张手记里。请先保存，再从朋友的邀请里读入草稿。')
  const hash=createHash('sha256').update(script).digest('base64')
  const policy=`default-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; connect-src 'none'; base-uri 'none'; form-action 'none'`
  return load('index.html')
    .replace('<meta charset="utf-8">',`<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}">`)
    .replace(/<link rel="stylesheet"[^>]+>/,()=>'<style>'+load('desk.css')+'</style>')
    .replace(/<script [^>]+><\/script>/g,'')
    .replace('</head>', '<link rel="icon" href="data:,"></head>')
    .replace('assets/islets/rail.webp','data:image/webp;base64,'+art)
    .replace('</body>',()=>'<script>'+script+'</script></body>')
}
export function addresses(){
  return [...new Set(Object.values(networkInterfaces()).flat().filter(n=>
    n.family==='IPv4'&&!n.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(n.address)
  ).map(n=>n.address))]
}
function matrix(url){
  const code=qr(0,'M')
  code.addData(url);code.make()
  const row=(_,i)=>Array.from({length:code.getModuleCount()},(_,j)=>+code.isDark(i,j)).join('')
  return Array.from({length:code.getModuleCount()},row)
}
function mailbox(dir,capacity,read){
  const file=join(dir,'mailbox.json')
  if(!existsSync(file)){
    const {privateKey}=generateKeyPairSync('rsa',{modulusLength:2048})
    writeFileSync(file,JSON.stringify({secret:privateKey.export({format:'jwk'}),tickets:Array.from({length:capacity},key)}),{mode:0o600,flag:'wx'})
  }
  const {secret,tickets}=JSON.parse(readFileSync(file))
  if(tickets.length<capacity){
    // Preserve the private key and every earlier ticket, including pending letters.
    const tmp=file+'.'+key()
    while(tickets.length<capacity)tickets.push(key())
    writeFileSync(tmp,JSON.stringify({secret,tickets}),{flag:'wx',mode:0o600})
    renameSync(tmp,file)
  }
  const publicKey=createPublicKey({key:secret,format:'jwk'}).export({type:'spki',format:'der'}).toString('base64url')
  const rsa={name:'RSA-OAEP',hash:'SHA-256'}
  const {subtle}=webcrypto
  const current=i=>read().reissued?.[i]?.ticket??tickets[i]
  return {
    invite:(i,tag,{keys,round,scope})=>['I2',tag,i+1,current(i),publicKey,keys.length,round,scope].join('.'),
    async open(reply){
      if(typeof reply!=='string'||reply.length>4096||!/^R[12]\.[\w-]{342}\.[\w-]{16}\.[\w-]+$/.test(reply))return
      try{
        const [,wrapped,iv,payload]=reply.split('.').map(s=>Buffer.from(s,'base64url'))
        const pk=await subtle.importKey('jwk',secret,rsa,false,['unwrapKey'])
        const aes=await subtle.unwrapKey('raw',wrapped,pk,rsa,'AES-GCM',false,['decrypt'])
        const data=await subtle.decrypt({name:'AES-GCM',iv},aes,payload)
        const {ticket,title,quote,scope,round,players,action,reference}=JSON.parse(Buffer.from(data).toString())
        const seat=tickets.findIndex((_,i)=>current(i)===ticket)
        if(seat<0)return
        const v2=reply.startsWith('R2.')
        if(v2&&(!Number.isInteger(players)||!Number.isInteger(round)||typeof scope!=='string'||!/^[\w-]{32}$/.test(scope)))return
        if(!v2&&(scope!==undefined||action!==undefined))return
        return {seat,ticket,title,quote,scope,round,players,action,reference,receipt:createHash('sha256').update(payload).digest('hex')}
      }catch{return}
    }
  }
}

// All controls live on the organizer's loopback server. The Wi-Fi server gets only
// temporary seat tokens, never the host/admin token or the persistent seat tokens.
export function invitations({dir,host,capacity,minimum,reserve,resize,reissue,prepare,receive,read,handle,getAddresses=addresses,letterPage=''}){
  const admin=key()
  const tag=createHash('sha256').update(read().edition).digest('hex').slice(0,8).toUpperCase()
  let lan=null,pending=false,box
  function stop(){
    if(!lan)return
    const old=lan;lan=null
    clearTimeout(old.timer)
    old.server.close()
    old.server.closeAllConnections()
  }
  async function start(ip){
    if(pending||lan||!getAddresses().includes(ip))throw Error('network')
    pending=true
    try{
      const guest={tokens:Array.from({length:capacity},key)}
      guest.server=http.createServer((req,res)=>handle(req,res,guest))
      await new Promise((ok,fail)=>guest.server.once('error',fail).listen(0,ip,ok))
      guest.base='http://'+ip+':'+guest.server.address().port
      guest.expires=Date.now()+8*3600000
      guest.timer=setTimeout(stop,guest.expires-Date.now()).unref()
      lan=guest
    }finally{pending=false}
  }
  function status(){
    const {aliases,cards,scope,round,reissued,reserved}=read()
    return {tag,aliases,scope,round,minimum:minimum(),capacity,addresses:getAddresses(),expires:lan?.expires||0,
      reserved:reserved??aliases.length,revisions:aliases.map((_,i)=>reissued?.[i]?.revision??0),
      counts:aliases.map((_,i)=>cards.filter(c=>c.owner===i).length),
      queued:cards.filter(c=>c.visibility==='queued').length,
      active:cards.filter(c=>c.title&&!c.visibility).length}
  }
  async function route(path,input,send){
    const i=input.index
    if(path==='status')return send(200,status())
    if(path==='prepare'){
      const used=prepare(input.scope,input.listOnly===true)
      return used?send(200,{...status(),used}):send(412)
    }
    if(path==='audience'){
      if(input.scope!==read().scope)return send(412)
      resize(read().keys.length,true)
      return send(200,status())
    }
    if(path==='players'){
      if(!Number.isInteger(input.count)||input.count<2||input.count>capacity)return send(400)
      if(input.previous!==read().keys.length||input.count<minimum())return send(409)
      if(input.count!==input.previous&&read().cards.some(c=>c.title)&&input.scope!==read().scope)return send(412)
      if(!resize(input.count))return send(409)
      return send(200,status())
    }
    if(path==='table')return send(200,{href:'/islands.html#'+host})
    if(path==='stop'){stop();return send(200,status())}
    if(path==='lan'){
      try{await start(input.address)}catch{return send(409)}
      return send(200,status())
    }
    if(path==='receive'){
      const opened=await (box??=mailbox(dir,capacity,read)).open(input.reply)
      if(!opened)return send(400)
      return receive(opened,send)
    }
    const {keys}=read()
    if(!Number.isInteger(i)||i<0||i>=keys.length)return send(400)
    if(path==='reissue'){
      if(!reissue(i,input.previous))return send(409)
      if(lan)lan.tokens[i]=key()
      return send(200,status())
    }
    if(!['local','wifi','letter','invite'].includes(path)||path==='wifi'&&!lan)return send(400)
    if(path==='invite'&&!letterPage)return send(200,{href:''})
    reserve(i)
    if(path==='local')return send(200,{href:'/#'+keys[i]})
    if(path==='wifi'&&lan){
      const href=lan.base+'/#'+lan.tokens[i]
      return send(200,{href,qr:matrix(href)})
    }
    const invitation=(box??=mailbox(dir,capacity,read)).invite(i,tag,read())
    if(path==='letter')return send(200,{html:invitePage(invitation)})
    if(path==='invite'){
      const href=letterPage+'#'+invitation
      return send(200,{href})
    }
    return send(400)
  }
  return {tag,admin,route,stop,active:g=>lan===g&&Date.now()<g.expires}
}
