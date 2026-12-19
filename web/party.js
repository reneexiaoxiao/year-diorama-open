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
  $('limit').textContent=info.minimum>2?'前 '+info.minimum+' 个座位已保留。请勿把同一座位发给不同的人。':''
}
function held(i){
  info.reserved=Math.max(info.reserved,i+1)
  $('replace').hidden=tab==='receive'||index>=info.reserved
  if(i+1>info.minimum){info.minimum=i+1;showPlayers()}
}
async function setPlayers(count,renew=false,confirmed=false){
  if((!renew&&count===info.aliases.length)||$('players').getAttribute('aria-busy')==='true')return
  if(!confirmed&&(renew||info.counts.some(Boolean))){
    $('changeTitle').textContent=renew?'多了听故事的人？':'这桌改成 '+count+' 人？'
    $('renew').onclick=()=>{$('change').close();setPlayers(count,renew,true)}
    $('change').showModal()
    return
  }
  $('players').setAttribute('aria-busy','true')
  let message=''
  try{
    info=await post(renew?'audience':'players',{count,previous:info.aliases.length,scope:confirmed?info.scope:undefined})
    message=confirmed?'已收起。请确认投屏已更新，再让新朋友加入。':'已留 '+count+' 个座位。之前发过的异地邀请请重新发送。'
  }catch{
    try{
      info=await post('status')
      message='人数或来信有变动。请核对后再选。'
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
  $('total').textContent='已收 '+info.counts.reduce((a,b)=>a+b,0)+' / 52 张故事牌'
  $('prepare').disabled=!info.queued&&!info.active
  $('prepare').textContent=info.queued?'统一备牌 · '+info.queued+' 张待上桌':'查看取牌清单'
  $('batchInfo').textContent='第 '+info.round+' 轮　·　'+info.active+' 张在桌上。'+(info.queued?'收齐再备牌，减少被猜出的机会。':'')
  for(const key of ['remote','wifi','receive']){
    $(key).setAttribute('aria-pressed',String(tab===key))
    $(key+'Panel').hidden=tab!==key
  }
  $('replace').hidden=tab==='receive'||index>=info.reserved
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
$('audience').onclick=()=>setPlayers(info.aliases.length,true)
$('leave').onclick=()=>$('reissue').close()
$('replace').onclick=()=>{
  const i=index,previous=info.revisions[i]
  $('reissueTitle').textContent='给「'+info.aliases[i]+'」换个入口？'
  $('rotate').onclick=async()=>{
    $('rotate').disabled=true
    try{
      info=await post('reissue',{index:i,previous})
      reset();index=i;render()
      notice('「'+info.aliases[i]+'」旧入口已作废。请重新邀请原来的朋友，由本人核对手记，再选愿意讲的牌。')
    }catch{
      await manage('status')
      notice('没能确认换新结果。先暂停发邀请，刷新后再检查。')
    }finally{
      $('rotate').disabled=false
      $('reissue').close()
    }
  }
  $('reissue').showModal()
}
$('cancel').onclick=()=>$('change').close()
$('done').onclick=()=>$('cards').close()
$('cards').onclose=()=>$('ranks').textContent=''
$('prepare').onclick=async()=>{
  $('prepare').disabled=true
  try{
    const {used,...status}=await post('prepare',{scope:info.scope,listOnly:!info.queued})
    info=status;render()
    $('cardsTitle').textContent=used.length?'取出这 '+used.length+' 张牌':'暂时没有可上的牌'
    $('ranks').textContent=used.join('　')
    $('collect').textContent='只取清单上的牌。有人改主意时，以牌桌能选的牌为准。'
    $('cards').showModal()
  }catch{await manage('status');notice('牌数或听众有变化。请刷新后重新备牌。')}
}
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
  if(!/^R[12]\./.test(reply))return notice('请粘贴完整的加密回信，别粘贴邀请链接。')
  $('submit').disabled=true
  try{
    const card=await post('receive',{reply})
    $('message').value=''
    const msg=({
      queued:'已收下。收齐后再统一备牌。',
      ask:'已收下，暂不上桌。请发最新邀请，让本人重新确认。',
      quiet:'已收下，按之前的请求收起了。',
      pause:'已收下收起请求。请核对场次和座位，确认牌已收起。',
      allow:'已收下确认。收齐后再统一备牌。'
    })[card.kind]
    try{info=await post('status');render();notice(msg)}catch{notice(msg+' 当前牌数请稍后刷新。')}
  }catch(e){
    notice(e.message==='audience'?'这封确认用的是旧邀请。请用新邀请重新确认。':e.message==='unmatched'?'没有匹配的待确认故事。请检查座位，先导入原回信，已收起的牌需本人在本机或同网手记上操作。':e.message==='edition'?'回信已经收过，或 52 张牌已满。':e.message==='invalid'?'回信不属于本场、邀请已作废或复制不完整。请核对场次与最新邀请。':'没能确认结果，请刷新核对牌数。')
  }finally{$('submit').disabled=false}
}
post('status').then(data=>{
  info=data;render();$('gate').hidden=true;document.querySelector('main').hidden=false
  setInterval(()=>{if(info.expires&&info.expires<=Date.now())manage('status')},10000)
}).catch(()=>{$('gate').textContent='组局入口已失效。请在主持人的电脑上重新打开这场聚会。'})
