'use strict'
const $=id=>document.getElementById(id)
const title=$('title'),quote=$('quote'),file=$('file'),dialog=document.querySelector('dialog')
const tell=text=>$('hint').textContent=text
const prompts=['哪一刻，你真想按下暂停？','哪一句话，让你记住了那天？','哪一次告别比想象中轻松？','想把哪句话留给明年的你？']
let question=0, action
$('another').onclick=()=>{$('question').textContent=prompts[++question%prompts.length]}
function paint(){
  $('cover').textContent=title.value.trim()||'这一年的一幕'
  $('count').textContent=quote.value.length+' / 360'
  $('save').disabled=$('share').disabled=!title.value.trim()||!quote.value.trim()
}
title.oninput=quote.oninput=()=>{tell('改动只在此页，关闭前记得保存。');paint()}
function ask(heading,summary,note,label,callback){
  $('dialog-title').textContent=heading
  $('summary').textContent=summary
  $('warning').textContent=note
  $('confirm').textContent=label
  action=callback
  dialog.showModal()
}
$('cancel').onclick=()=>dialog.close()
$('confirm').onclick=async()=>{
  dialog.close()
  await action()
}
$('import').onclick=()=>file.click()
file.onchange=async()=>{
  const item=file.files[0]
  file.value=''
  if(!item)return
  try{
    if(item.size>8192||!item.name.toLowerCase().endsWith('.txt'))throw Error()
    const [head,...body]=(await item.text()).replace(/\r\n?/g,'\n').trim().split('\n')
    const text=body.join('\n').trim()
    if(!head.trim()||head.length>12||!text||text.length>360||/[\ufffd\x00-\x09\x0b-\x1f\u202a-\u202e\u2066-\u2069]/u.test(head+text))throw Error()
    const fill=()=>{title.value=head.trim();quote.value=text;paint();tell('已读入本机草稿，尚未分享。')}
    if(title.value||quote.value)ask('替换当前草稿？',head,'未保存的改动将丢失。','替换草稿',fill)
    else fill()
  }catch{tell('请用 UTF-8 的 TXT 文件，首行线索最多 12 字，正文 1–360 字。')}
}
$('save').onclick=()=>{
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([title.value.trim(),'\n',quote.value.trim()],{type:'text/plain;charset=utf-8'}))
  a.download='我的年度手记.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  tell('已请求下载草稿，请在下载列表中确认。')
}
function busy(active){
  document.querySelectorAll('button,input,textarea').forEach(el=>el.disabled=active)
  if(!active)paint()
}
async function send(path,payload){
  busy(true)
  try{
    const card=await request(path,payload)
    if(card.rank){
      title.value=quote.value=''
      tell('已送上牌桌 · '+card.suit+card.rank+'，揭晓前可撤回。')
    }else tell('已撤回，原话已回到编辑区。')
    try{await refresh()}catch{
      $('mine').replaceChildren()
      tell(card.rank?'已分享，刷新后可查看牌号。':'已撤回，请保存草稿后刷新。')
    }
    return true
  }catch(e){
    tell(e.message==='edition'?(path==='/api/share'?'52 张牌都已分出，请先保存草稿。':'牌已揭晓或有变动，请刷新核对。'):'没能确认结果，请先保存草稿，再刷新核对。')
    return false
  }finally{busy(false)}
}
$('share').onclick=()=>{
  const payload={title:title.value.trim(),quote:quote.value.trim()}
  ask('把这张牌交给朋友猜？',payload.title+'\n'+payload.quote,'线索和原话会保存到这场聚会的服务器。大家先看线索，主持人揭晓后会看到岛名和原话，届时无法撤回。','确认分享',()=>send('/api/share',payload))
}
async function refresh(){
  const me=await request('/api/me')
  $('alias').textContent=me.name
  $('status').textContent=(me.demo?'虚构排练　·　':'')+me.name+' 的手记'
  $('mine').replaceChildren()
  for(const c of me.cards){
    const line=document.createElement('div')
    line.className='ticket'
    const summary=document.createElement('span')
    summary.textContent=c.suit+c.rank+'　'+c.title+(c.revealed?' · 已揭晓':' · 待猜')
    line.append(summary)
    const edit=document.createElement('button')
    edit.textContent=c.revealed?'看原话':'撤回修改'
    edit.onclick=()=>{
      if(c.revealed)return ask(c.title,c.quote,'这张牌已揭晓。','读完了',()=>{})
      ask('撤回这张牌？',c.title,'这张牌会退出牌桌。'+(title.value||quote.value?'当前草稿会被替换。':'')+'再次分享时可能换牌号。','撤回修改',async()=>{
        if(await send('/api/withdraw',{cardNumber:c.cardNumber,version:c.version})){
          title.value=c.title;quote.value=c.quote;paint()
        }
      })
    }
    line.append(edit);$('mine').append(line)
  }
  document.querySelector('main').hidden=false
}
paint()
refresh().catch(e=>{$('status').textContent=e.message==='access'?'请使用自己的手记链接打开。':'手记未能打开，请检查连接后刷新。'})
