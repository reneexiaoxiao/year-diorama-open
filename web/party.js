'use strict'
const $=id=>document.getElementById(id)
let info,index=0,tab='remote',epoch=0,wifiLink=''
const post=(action,body={})=>request('/api/party/'+action,body)
function notice(text){$('notice').textContent=text}
function reset(){
  epoch++;wifiLink=''
  $('manual').value='';$('manual').hidden=true
  $('code').replaceChildren();notice('')
}
function button(label,fn){
  const el=document.createElement('button')
  el.textContent=label;el.onclick=fn;return el
}
function showPlayers(){
  const n=info.aliases.length
  if(!$('players').childElementCount){
    for(let count=2;count<=info.capacity;count++){
      const el=button(count,()=>setPlayers(count))
      el.setAttribute('aria-label',count+' 人')
      $('players').append(el)
    }
  }
  for(const el of $('players').children){
    const count=Number(el.textContent)
    el.setAttribute('aria-pressed',String(count===n))
    el.disabled=count<info.minimum
  }
  $('limit').textContent=info.minimum>2?'前 '+info.minimum+' 个座位已保留，已有邀请仍然有效。':''
}
function held(i){
  if(i+1>info.minimum){info.minimum=i+1;showPlayers()}
}
async function setPlayers(count){
  if(count===info.aliases.length||$('players').getAttribute('aria-busy')==='true')return
  $('players').setAttribute('aria-busy','true')
  let message=''
  try{
    info=await post('players',{count,previous:info.aliases.length})
    message='已留 '+count+' 个座位。已打开的牌桌请点「同步牌桌」。'
  }catch{
    try{
      info=await post('status')
      message='座位有变动，已刷新。请核对人数。'
    }catch{message='人数未确认，请刷新组局台。'}
  }finally{
    $('players').setAttribute('aria-busy','false')
    render()
    $('limit').textContent=message+' '+$('limit').textContent
  }
}
function render(){
  reset()
  index=Math.min(index,info.aliases.length-1)
  showPlayers()
  $('submitted').textContent=info.counts.filter(Boolean).length+' / '+info.aliases.length+' 人已交牌'
  $('tag').textContent=info.tag+' · 仅主持人'
  $('label').textContent='第 '+(index+1)+' 座岛 · '+info.aliases[index]
  $('seats').replaceChildren(...info.aliases.map((name,i)=>{
    const el=button('',()=>{index=i;if(tab==='receive')tab='remote';render();$('seats').children[i].focus({preventScroll:true})})
    el.setAttribute('aria-pressed',String(index===i))
    for(const [tag,text] of [['i',String(i+1).padStart(2,'0')],['strong',name],['span',info.counts[i]?info.counts[i]+' 张牌':'待填写']]){
      const part=document.createElement(tag);part.textContent=text;el.append(part)
    }
    return el
  }))
  $('total').textContent='已收 '+info.used.length+' / 52 张故事牌'
  $('ranks').textContent=info.used.length?'取出这些牌　'+info.used.join('　'):''
  for(const key of ['remote','wifi','receive']){
    $(key).setAttribute('aria-pressed',String(tab===key))
    $(key+'Panel').hidden=tab!==key
  }
  $('netOn').hidden=!info.expires
  $('netOff').hidden=!!info.expires
  if(tab!=='wifi')return
  if(!info.expires){
    $('addresses').replaceChildren(...info.addresses.map(address=>button('开启同网填写 · '+address,()=>manage('lan',{address}))))
    if(!info.addresses.length)$('addresses').textContent='未找到可用的私人网络。连接 Wi-Fi 后刷新，或改发异地邀请。'
    return
  }
  $('netLabel').textContent='只给「'+info.aliases[index]+'」扫码。'+new Date(info.expires).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'})+' 自动关闭，切换网络后请重开。'
  const before=epoch
  post('wifi',{index}).then(({href,qr})=>{
    if(before!==epoch)return
    held(index);wifiLink=href
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
    svg.setAttribute('viewBox',[-4,-4,qr.length+8,qr.length+8].join(' '))
    svg.style.background='white';svg.setAttribute('shape-rendering','crispEdges')
    const path=document.createElementNS(svg.namespaceURI,'path')
    path.setAttribute('d',qr.map((row,y)=>Array.from(row,(n,x)=>n==='1'?'M'+x+' '+y+'h1v1h-1z':'').join('')).join(''))
    svg.append(path);$('code').replaceChildren(svg)
  }).catch(()=>{if(before===epoch)notice('同网邀请已失效，请刷新后重开。')})
}
async function manage(action,body){
  try{info=await post(action,body);render()}catch{notice('操作未完成，请检查本机服务与网络后刷新。')}
}
async function copy(text,label){
  if(!text)return notice('请刷新后重试。')
  try{await navigator.clipboard.writeText(text);notice('已复制「'+label+'」的邀请，请单独私发。')}
  catch{$('manual').hidden=false;$('manual').value=text;$('manual').select();notice('请复制选中的邀请，只私发给「'+label+'」。')}
}
async function openHere(action){
  const popup=window.open('about:blank','_blank')
  if(!popup)return notice('浏览器拦截了新标签页，请允许此页弹窗。')
  popup.opener=null
  const i=index
  try{popup.location.replace((await post(action,{index:i})).href);if(action==='local')held(i)}catch{popup.close();notice('无法打开，请检查组局服务。')}
}
for(const key of ['remote','wifi','receive'])$(key).onclick=()=>{tab=key;render()}
$('refresh').onclick=()=>manage('status')
$('stop').onclick=()=>manage('stop')
$('copyWifi').onclick=()=>copy(wifiLink,info.aliases[index])
$('table').onclick=()=>openHere('table')
$('local').onclick=()=>openHere('local')
$('link').onclick=async()=>{
  reset();const before=epoch
  try{
    const {href}=await post('invite',{index})
    if(epoch!==before)return
    if(!href)return notice('本场只使用文件，请下载离线邀请。')
    held(index);await copy(href,info.aliases[index])
  }catch{notice('未能生成邀请。请检查电脑上的组局服务。')}
}
$('html').onclick=async()=>{
  const before=epoch
  try{
    const {html}=await post('letter',{index})
    if(epoch!==before)return
    held(index)
    const a=document.createElement('a')
    a.download='岁末筑景-'+info.tag+'-岛'+(index+1)+'.html'
    a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
    notice('请将下载的邀请文件单独发给「'+info.aliases[index]+'」。')
  }catch{notice('邀请未生成，请再试一次。')}
}
$('submit').onclick=async()=>{
  const reply=$('message').value.replace(/\s/g,'')
  if(!reply.startsWith('R1.'))return notice('请粘贴完整的加密回信，别粘贴邀请链接。')
  $('submit').disabled=true
  try{
    const card=await post('receive',{reply})
    $('message').value=''
    const msg='已收下 '+card.suit+card.rank+'。请在牌桌菜单里同步。'
    try{info=await post('status');render();notice(msg)}catch{notice(msg+' 当前牌数请稍后刷新。')}
  }catch(e){
    notice(e.message==='edition'?'回信已经收过，或 52 张牌已满。':e.message==='invalid'?'回信不属于本场，或复制不完整。请核对场次和回信。':'没能确认结果，请刷新核对牌数。')
  }finally{$('submit').disabled=false}
}
post('status').then(data=>{
  info=data;render();$('gate').hidden=true;document.querySelector('main').hidden=false
  setInterval(()=>{if(info.expires&&info.expires<=Date.now())manage('status')},10000)
}).catch(()=>{$('gate').textContent='组局入口已失效。请在主持人的电脑上重新打开这场聚会。'})
