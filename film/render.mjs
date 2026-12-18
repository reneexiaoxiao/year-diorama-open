import {spawn} from 'node:child_process'
import {readFileSync,writeFileSync,copyFileSync} from 'node:fs'
import {join} from 'node:path'
import {once} from 'node:events'
import {duration,segments} from './timeline.mjs'

const time=n=>new Date(n*1000).toISOString().slice(14,19)
const stamp=n=>'00:'+time(n)+','+String(Math.round(n*1000)%1000).padStart(3,'0')
const fps=30
export function script(out){
  let body='# 岁末筑景｜出镜逐字稿\n\n全长 02:36。口播读引用栏里的正文。镜头提示无需念出。本人出镜段可替换为正面中景，保留前后半秒呼吸。实录均为虚构演示。\n'
  const cues=[]
  for(const [a,b,direction,speech] of segments){
    body+='\n## '+time(a)+' – '+time(b)+'　'+direction+'\n\n'
    if(!speech)continue
    body+='> '+speech.replaceAll('|','')+'\n'
    const lines=speech.split('|')
    const lengths=lines.map(x=>x.length+4)
    const total=lengths.reduce((m,n)=>m+n,0)
    let start=a+(a===0?.65:.05)
    const span=b-start-(b===duration?1:.18)
    for(const [i,text] of lines.entries()){
      const end=start+span*lengths[i]/total
      cues.push({start,end:end-.08,text})
      start=end
    }
  }
  writeFileSync(join(out,'script.md'),body)
  writeFileSync(join(out,'subtitles.srt'),cues.map(({start,end,text},i)=>[i+1,stamp(start)+' --> '+stamp(end),text,''].join('\n')).join('\n'))
  return cues
}
function encode(args,cwd){
  const proc=spawn('ffmpeg',['-loglevel','error','-y',...args],{cwd,stdio:['pipe','inherit','inherit']})
  const done=once(proc,'exit').then(([code])=>{if(code!==0)throw Error('ffmpeg '+code)})
  return {stream:proc.stdin,done}
}
const codec=['-an','-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p','-map_metadata','-1','-movflags','+faststart']
export async function finish({ctx,frames,scratch,out}){
  const clean=join(out,'clean.mp4')
  copyFileSync(frames.find(f=>f.t>3).file,join(out,'cover.jpg'))
  // Use capture timestamps, preserving long pauses and variable browser frame rates.
  const first=encode(['-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0',...codec,clean],scratch)
  let i=0,last=-1,frame
  for(let n=0;n<fps*duration;n++){
    while(i+1<frames.length&&frames[i+1].t<=n/fps)i++
    if(i!==last){frame=readFileSync(frames[i].file);last=i}
    if(!first.stream.write(frame))await once(first.stream,'drain')
  }
  first.stream.end()
  await first.done
  console.log('Clean cut ready')
  await caption(ctx,out,scratch)
}
export async function caption(ctx,out,scratch){
  const cues=script(out)
  const clean=join(out,'clean.mp4'),final=join(out,'tour.mp4')
  // A separate transparent subtitle track keeps all text out of the original recording.
  const strip=await ctx.newPage()
  await strip.setViewportSize({width:1920,height:90})
  await strip.setContent('<style>body{margin:0;display:grid;place-items:center;height:90px}div{font:600 39px/1.45 "PingFang SC","Noto Sans CJK SC",sans-serif;letter-spacing:1px;border-radius:16px;color:#fffaea;background:#021925e8;padding:6px 24px;white-space:nowrap}</style><div hidden></div>')
  const png=()=>strip.screenshot({omitBackground:true})
  const blank=await png()
  for(const cue of cues){
    await strip.locator('div').evaluate((el,text)=>{el.hidden=false;el.textContent=text},cue.text)
    cue.buffer=await png()
  }
  await strip.close()
  const lastPass=encode(['-i',clean,'-f','image2pipe','-framerate',String(fps),'-vcodec','png','-i','pipe:0',
    '-filter_complex',"[0:v][1:v]overlay=0:'if(between(t,45,94),12,884)':shortest=1[v]",'-map','[v]',...codec,final],scratch)
  for(let n=0;n<duration*fps;n++){
    const cue=cues.find(c=>c.start<=n/fps && n/fps<c.end)
    if(!lastPass.stream.write(cue?.buffer||blank))await once(lastPass.stream,'drain')
  }
  lastPass.stream.end()
  await lastPass.done
  console.log('Captioned cut ready')
}
