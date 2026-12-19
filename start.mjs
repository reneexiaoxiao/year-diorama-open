// Only Node built-ins before installation. Keep the caller's other projects untouched.
import {spawn,spawnSync} from 'node:child_process'
import {existsSync,mkdirSync,unlinkSync,readFileSync,writeFileSync,readdirSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomBytes} from 'node:crypto'
const root=fileURLToPath(new URL('.',import.meta.url))
const cwd=process.cwd()
process.chdir(root)
process.umask(0o077)
const args=process.argv.slice(2)
const rooms=resolve('.local','rooms')
const [major,minor]=process.versions.node.split('.').map(Number)
const fail=msg=>{console.error(msg);process.exit(1)}
if(major<22||major===22&&minor<14)fail('需要 Node.js 22.14 或更高版本。')
if(args.includes('--list')){
  const list=existsSync(rooms)?readdirSync(rooms).filter(x=>/^[a-f0-9]{12}$/.test(x)&&existsSync(join(rooms,x,'table.json'))):[]
  for(const name of list){
    const {edition,cards,aliases}=JSON.parse(readFileSync(join(rooms,name,'table.json')))
    const {createHash}=await import('node:crypto')
    console.log(name,'场次',createHash('sha256').update(edition).digest('hex').slice(0,8).toUpperCase(),aliases.length+' 人',cards.filter(c=>c.title).length+' 张牌')
  }
  if(!list.length)console.log('这台电脑还没有场次。')
  process.exit(0)
}
const demo=args.includes('--demo')
const solo=args.includes('--solo'),source=args.indexOf('--draft')
if((solo&&(demo||args.includes('--resume')))||(source>=0&&(!solo||!args[source+1])))fail('个人草稿请用 --solo --draft 文件路径。')
const at=args.indexOf('--resume')
const pos=args.indexOf('--players')
if(pos>=0&&(solo||at>=0||args.lastIndexOf('--players')!==pos||!/^([2-9]|10)$/.test(args[pos+1])))fail('新聚会请用 --players 2 到 --players 10。继续原场次请在组局台调整人数。')
const players=pos>=0?Number(args[pos+1]):undefined
if(at>=0&&(demo||!/^[a-f0-9]{12}$/.test(args[at+1]||'')))fail('请用 node start.mjs --list 查看可继续的场次。')
const name=at>=0?args[at+1]:randomBytes(6).toString('hex')
if(args.some((a,i)=>!['--resume','--demo','--open','--check','--solo','--draft','--players'].includes(a)&&!(pos>=0&&i===pos+1)&&!(at>=0&&i===at+1)&&!(source>=0&&i===source+1)))fail('可用参数 --players 人数、--solo、--draft、--demo、--resume 编号、--open、--check 或 --list。')
const dir=join(rooms,name)
if(at>=0&&!existsSync(join(dir,'table.json')))fail('没找到这个场次，请用 node start.mjs --list 查看。')
const deps=JSON.parse(readFileSync('package.json')).dependencies
if(Object.entries(deps).some(([pkg,ver])=>{
  try{return JSON.parse(readFileSync(join('node_modules',pkg,'package.json'))).version!==ver}catch{return true}
})){
  console.log('准备运行依赖…')
  const install=spawnSync('npm',['ci','--omit=dev','--ignore-scripts','--no-audit','--no-fund'],{stdio:'inherit',shell:process.platform==='win32'})
  if(install.status!==0)fail('依赖安装未完成。检查网络及 npm 后重试。')
}
const {launch}=await import('./scripts/server.mjs')
if(args.includes('--check')){console.log('环境已就绪，未创建场次。');process.exit(0)}
if(solo){
  const {draft,personal}=await import('./scripts/personal.mjs')
  let text
  try{text=draft(source<0?null:resolve(cwd,args[source+1]))}
  catch{fail('请提供本人选定的 TXT 或 JSON 短稿，线索 1–12 字，原话 1–360 字，文件最大 8 KiB。')}
  const url=await personal(text)
  if(args.includes('--open'))open(url)
  else console.log('本机一次性手记，十分钟内打开。请勿转发。\n'+url)
  console.log('打开后请保存草稿，刷新不能恢复。')
}else{
  await startParty()
}
async function startParty(){
  const letterPage=process.env.LETTER_PAGE??'https://reneexiaoxiao.github.io/year-diorama-open/'
  if(letterPage&&(!letterPage.startsWith('https://')||/[?#@]/.test(letterPage)))fail('异地手记页请填可信的 HTTPS 地址，或留空仅用文件。')
  if(!demo){
    mkdirSync(dir,{recursive:true,mode:0o700})
    const lock=join(dir,'running')
    if(existsSync(lock)){
      const pid=Number(readFileSync(lock,'utf8'))
      try{process.kill(pid,0);fail('这一场已在运行，请使用原来的窗口。')}catch(e){if(e.code!=='ESRCH')fail('无法确认原场次是否已关闭。')}
      unlinkSync(lock)
    }
    writeFileSync(lock,String(process.pid),{flag:'wx',mode:0o600})
    process.on('exit',()=>{try{unlinkSync(lock)}catch{}})
  }
  const app=await launch({dir,demo,players,control:demo?undefined:{letterPage},aliases:process.env.ISLAND_NAMES?.split(',')})
  const urls=demo?[app.base+'/#'+app.keys[0],app.base+'/islands.html#'+app.host]:[app.base+'/party.html#'+app.admin]
  console.log(demo?'虚构排练 · 不保存':'场次存档 '+name+' · 下次用 node start.mjs --resume '+name+' --open')
  if(args.includes('--open'))urls.forEach(open)
  else console.log('仅供本人打开，请勿复制到聊天、截图或投屏。\n'+urls.join('\n'))
  console.log('保持进程运行，按 Ctrl+C 关闭。')
  for(const signal of ['SIGINT','SIGTERM'])process.once(signal,()=>process.exit(0))
}
function open(url){
  const [tool,...params]=process.platform==='darwin'?['open']:process.platform==='win32'?['rundll32.exe','url.dll,FileProtocolHandler']:['xdg-open']
  const child=spawn(tool,[...params,url],{stdio:'ignore'})
  let reported=false
  const fallback=()=>{if(!reported)console.error('未打开浏览器，请只在本机终端查看入口，勿转发：',url);reported=true}
  child.on('error',fallback)
  child.on('exit',code=>{if(code)fallback()})
}
