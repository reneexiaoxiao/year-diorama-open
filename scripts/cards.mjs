// A job specification for the user's own Agent. No room archive is read.
import {existsSync,readFileSync,writeFileSync,mkdirSync,openSync,closeSync,readSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
const root=fileURLToPath(new URL('../',import.meta.url))
export function deck(){
  const cards=[]
  for(const [code,symbol] of [['S','♠'],['H','♥'],['C','♣'],['D','♦']]){
    for(const rank of 'A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ')){
      cards.push({number:cards.length+1,mark:symbol+rank,file:code+rank+'.png'})
    }
  }
  cards.push({number:53,mark:'大王 · 围炉',file:'JOKER-RED.png'},{number:54,mark:'小王 · 明年',file:'JOKER-BLUE.png'})
  return cards
}
export function prepare(where){
  const path=resolve(where)
  const cards=deck()
  mkdirSync(path,{recursive:true,mode:0o700})
  for(const name of ['牌号.json','给绘图助手.md'])if(existsSync(join(path,name)))throw Error('文件已存在。保留原任务，换一个输出目录。')
  writeFileSync(join(path,'牌号.json'),JSON.stringify({cards,back:'BACK.png'},null,2)+'\n',{mode:0o600,flag:'wx'})
  writeFileSync(join(path,'给绘图助手.md'),readFileSync(join(root,'docs/CARDS.md')),{mode:0o600,flag:'wx'})
}
export function inspect(where){
  const issues=[]
  let dimensions
  for(const name of [...deck().map(c=>c.file),'BACK.png']){
    const file=join(where,name)
    if(!existsSync(file)){issues.push('缺少 '+name);continue}
    const bytes=Buffer.alloc(24)
    const fd=openSync(file,'r')
    try{readSync(fd,bytes)}finally{closeSync(fd)}
    const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20)
    if(bytes.subarray(0,8).toString('hex')!=='89504e470d0a1a0a'||bytes.toString('ascii',12,16)!=='IHDR'||!w||h<=w)issues.push('请核对竖版 PNG '+name)
    const size=w+' × '+h
    if(dimensions&&dimensions!==size)issues.push('尺寸不一致 '+name)
    dimensions??=size
  }
  return issues
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const check=process.argv[2]==='--check',where=process.argv[check?3:2]||join(root,'.local','cards')
  if(check){
    const issues=inspect(where)
    if(issues.length){console.error(issues.join('\n'));process.exitCode=1}
    else console.log('文件名、PNG 文件头和尺寸已核对。请逐张目视核对牌面点数、花色、方向及印刷要求。')
  }else{
    prepare(where)
    console.log('已生成牌号清单和绘图指令。请由自己的 Agent 按偏好出样。尚未生成图片。')
  }
}
