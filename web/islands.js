(()=>{
'use strict';
const PaperTable=window.PaperTable;
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(id,label,cls='',disabled=false)=>'<button type="button" data-do="'+id+'" class="action '+cls+'" '+(disabled?'disabled':'')+'>'+label+'</button>';
const places=[
 ['lighthouse','灯塔岬','方向',/勇气|方向|决定|重新|换工作|辞职|告别|选择|出发|起点|开始|转折/,'今年哪个决定，让你后来走上了一条没想到的路？'],
 ['greenhouse','花房湾','生长',/花|绿植|阳台|照顾|种|成长|身体|康复|锻炼|跑步|运动|坚持|睡眠/,'这一年，哪一件小事是你一点点养大的？'],
 ['rail','晚风车站','远行',/车站|站台|上车|下车|那趟车|靠窗的座位|回程票|火车|旅行|飞机|搬家|远方|路上|旅途|高铁|出差|独自|城市/,'如果能回到今年的一段路上，你想在哪一站多停一会儿？'],
 ['atelier','林间画室','创作',/画|写|作品|摄影|拍照|做出|创造|手工|设计|项目|视频|相机|记录/,'今年做过的东西里，哪一件你还想拿出来给大家看？'],
 ['observatory','星野台','好奇',/新年|明年|学习|读书|第一次|研究|好奇|梦想|未来|尝试|探索|想要|AI/i,'今年有哪件第一次，让你开始期待明年？'],
 ['cottage','松木小屋','相伴',/家人|爸|妈|回家|饭|朋友|孩子|猫|狗|陪|爱|聚会|火锅|婚/,'哪一次有人陪你做了一件很普通的事，你却记了很久？'],
 ['harbor','归帆港','停靠',/海|水|游泳|江|山|停下|放松|休息|放下|节奏|自由|安静|慢/,'这一年，什么时候你终于可以松一口气了？']
];
const skies=['晴朗','初雪','细雨','金叶','流萤','落樱'],skyGlyph=['☀','❄','☂','❧','✧','✿'];
const seasons=['春','夏','秋','冬'];
// Broad scenery only. Before a reveal, never bind a card number, object or text to a seat.
const scenery=[
 ['河畔书街','书屋 · 邮局 · 星灯','atelier',0,5],
 ['追光海湾','灯塔 · 风帆 · 码头','lighthouse',1,0],
 ['踏雪山径','雪松 · 山路 · 营地','rail',3,1],
 ['晚饭小镇','炊烟 · 长桌 · 暖炉','cottage',2,4],
 ['星轨高地','穹顶 · 星仪 · 远山','observatory',3,0],
 ['花开庭院','温室 · 花市 · 小院','greenhouse',0,2],
 ['风车工坊','磨坊 · 木工房 · 林地','atelier',2,3],
 ['潮汐船坞','船帆 · 栈桥 · 船坞','harbor',1,2],
 ['落日花市','柑橘 · 摊车 · 串灯','greenhouse',2,0],
 ['浮云营地','热气球 · 野餐 · 草坡','cottage',0,4]
];
const weatherQuestion='给自己的岛选一种最像今年的天气。你最先想到的是哪一天？';
const questions=[
 [ // 围炉
  '今年的哪一幕，你希望我们都在场？',
  weatherQuestion,
  '今年花得最值的一笔小钱，给你买来了什么快乐？',
  '选一位在座的朋友。你还记得对方今年说过的哪句口头禅？',
  '如果只能留下一段十秒钟的录音，你想留下今年的什么声音？',
  '今年有什么小事，只有在座的人知道它有多难？',
  '今年哪次你们笑到说不出话？谁还记得是怎么开头的？',
  '今年有没有哪件事，年初的你听了会说「我才不会」？',
  '回想今年一个平常的晚上。你在哪儿，手边放着什么？',
  '哪一次你很想给过去的自己打个电话？',
  '今年有哪件事，你终于允许自己做得不太好？',
  '想把「幸好有你」送给谁？那天对方做了什么？',
  '最近一次突然觉得自己长大了，是在什么时候？',
  '今年有哪次临时起意，后来成了你最庆幸答应的一次邀约？',
  '哪件原本很想要的东西，你后来发现没有也挺好？',
  '给今年的我们颁一个只有这桌人才懂的奖。奖名叫什么？'
 ],
 [ // 两座岛接话
  '听到这段故事，你想起了自己哪一天？',
  '同一件事，换作你，会怎么选？',
  '那天如果你也在，最想对对方说什么？',
  '你们做过什么很像的决定，却各自有不同的理由？',
  '刚才哪一个细节，和你记得的版本不太一样？',
  '听完这段，你最想把时间倒回哪一秒，多问一句什么？',
  '你发现对方今年有什么变化，可能连本人都没留意？',
  '如果给这两段故事起同一个名字，你们会取什么名？'
 ],
 [ // 一起去明年
  '如果明年还在这张桌边，你希望我们一起做成哪件事？',
  '想把今年收到的哪一份善意，带到明年？',
  '下一次相聚，最想听谁告诉你什么好消息？',
  '明年想和谁单独过半天？你想带对方去哪儿？',
  '明年哪件事就算只做成了一半，也值得叫我们出来庆祝？',
  '如果明年忙到忘了休息，希望朋友用什么暗号提醒你？',
  '明年这个时候，想让今天坐在你旁边的人问你一句什么？',
  '给明年的我们留一张空白牌。你希望到时画面里有什么？'
 ],
];
const score=story=>places.map((p,i)=>p[3].test((story.title||'')+' '+(story.text||''))||i===4&&story.month===13);
const start=()=>({words:{},view:'map',card:null,focus:0,pair:null,links:[],spoken:[],sky:scenery.map(a=>a[4]),
 seasons:scenery.map(a=>a[3]),hour:16.75,story:0,act:0,q:0,flight:null,royal:null,inspect:null});
let s=start(),data=null,picking=false,volume=false,audio=null,undo=[],tide,noticeTimer,refreshing=false;
let opening=false,menu='',weatherFor=0;
const face=()=>PaperTable.face(data,s.card);
const cut=(a,b)=>Math.max(0,Math.min(b,a));
function pickCard(n){
 if(!PaperTable.face(data,n)?.title||opening)return;
 step(()=>{map();s.view='guess';s.card=n;s.guess=null});
}
function findStory(){
 if(!s.card)return false;
 const i=PaperTable.who(data,s.card);
 if(i<0)return false;
 s.focus=i;
 s.story=speaker().stories.findIndex(a=>a.cardNumber===s.card);
 return s.story!==-1;
}
function land(id){
 if(id!=null&&id!==s.flight?.id)return;
 if(s.view==='link'){s.flight=null;render();sync();chime();return}
 if(s.view!=='flight')return;
 if(findStory()){
  s.view='visit';
  if(!s.spoken.includes(s.focus))s.spoken.push(s.focus);
  $('live').textContent=PaperTable.describe(face())+'，落在'+speaker().name+'的岛上';
 }else map();
 s.flight=null;render();sync();chime();
}
function flyHome(){
 if(!findStory())throw Error('edition');
 s.flight={a:data.members.length,b:s.focus,id:Date.now(),at:PaperTable.miniature(face()).at,duration:2250};
 s.view='flight';
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return land();
 render();sync();chime();
}
function resetProjection(){
 if(!data)return;
 // Rebuild markers, the undo stack and the accessibility tree with no cached story.
 try{sessionStorage.setItem(cacheId,JSON.stringify({edition:data.paper.edition,sky:s.sky,seasons:s.seasons,hour:s.hour,focus:0,layout:2}))}catch{}
 signout(Error('changed'));
 location.reload();
}
let checking=false;
async function checkProjection(){
 if(!data?.guard||checking)return;
 checking=true;
 try{
  const {guard}=await request('/api/pulse');
  if(data&&guard!==data.guard)resetProjection();
 }catch(e){if(data)signout(e)}
 finally{checking=false}
}
async function passCard(){
 const c=face();
 if(!c||c.revealed||opening||refreshing||s.view!=='guess'||data.demo)return;
 opening=true;
 const {cardNumber,suitCode,rank,version}=c;
 try{
  await request('/api/pass',{paperEdition:data.paper.edition,cardNumber,suitCode,rank,version});
  resetProjection();
 }catch(e){if(e.message==='edition')resetProjection();else signout(e)}
 finally{opening=false}
}
async function openCard(){
 const c=face();
 if(!c||s.view!=='guess'||opening||refreshing||(!c.revealed && data.members.length!==2 && s.guess==null))return;
 const source=data;
 opening=true;render();
 try{
  if(!c.revealed||!data.demo){
   const {cardNumber,suitCode,rank,version}=c;
   const answer=await request('/api/reveal',{paperEdition:data.paper.edition,cardNumber,suitCode,rank,version});
   if(source!==data||face()!==c||s.view!=='guess')return;
   PaperTable.attach(data,c,answer);
  }
  opening=false;flyHome();
 }catch(e){
  if(e.message==='access')signout(e);
  else if(e.message==='edition')resetProjection();
  else notice('还没收到揭晓结果，请重试或同步牌桌。');
 }finally{
  opening=false;
  if(data&&s.view==='guess')render();
 }
}
function restoreStory(){
 if(!data.paper){if(['guess','flight'].includes(s.view)||s.card)map();return}
 if(s.view==='guess'){
  if(!face()?.title)map();
 }else if(s.view==='flight'||s.card){
  if(findStory())s.view='visit';else map();
 }
 if(!story())s.story=0;
}
const member=i=>{
 const m=data.members[i],cue=s.words?.[i];
 if(!cue)return m;
 return {...m,stories:[{title:cue,tag:'今晚的关键词',text:'听到「'+cue+'」，你想把刚才故事里的哪一幕带去明年？'},...m.stories]};
};
const speaker=()=>member(s.focus);
const story=()=>speaker()?.stories[s.story];
const label=i=>esc(data.members[i]?.name);

function notice(message){
 $('notice').hidden=false;$('notice').textContent=message;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,3800);
}
function chime(){
 if(!volume||!audio)return;
 [392,587.33,783.99].forEach((v,i)=>{
  const t=audio.currentTime+.16*i,o=audio.createOscillator(),g=audio.createGain();
  o.frequency.value=v;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.055,t+.038);g.gain.exponentialRampToValueAtTime(.0001,t+1.9);
  o.connect(g).connect(audio.destination);o.start(t);o.stop(t+2);
 });
}
const getRoom=()=>request('/api/table');
function gate(err){
 $('gate').hidden=false;
 $('gate').querySelector('p').textContent=err.message==='access'?'请使用主持人专属链接打开牌桌。':err.message==='changed'?'正在更新牌桌…':'连接中断，已暂时收起牌桌。请检查服务后重试。';
 if(!$('gate').querySelector('button'))$('gate').firstElementChild.insertAdjacentHTML('beforeend',btn('retry','重试','hot'));
}
const cacheId='island.table.v1';
function sync(){
 if(!data)return;
 try{

  sessionStorage.setItem(cacheId,JSON.stringify({...s,flight:null,edition:data.paper?.edition,guard:data.guard,layout:2}));
 }catch{}
}
function step(action,ring=false){
 if(undo.length>29)undo.shift();
 undo.push(structuredClone(s));action();render();sync();if(ring)chime();
}
function map(){
 s.flight=null;s.view='map';s.card=null;s.echoCard=null;s.pair=null;s.royal=null;s.story=0;s.inspect=null;picking=false;menu='';
}
function visit(i,bridge=false){
 const n=data.members.length;
 if(!Number.isInteger(i)||i<0||i>n)return;
 if(!opening&&s.view==='guess'&&i<n&&!face()?.revealed){s.guess=i;render();return}
 if(opening||s.view==='guess'||s.view==='flight'||s.view==='link'&&s.flight)return;
 if(menu==='weather'){if(i<n){weatherFor=i;render()}return}
 if(i===n){showFire();return}
 if(picking){
  if(i===s.focus){notice('再选一座岛接信。');return}
  respond(i);return;
 }
 if(bridge){
  step(()=>{map();s.focus=i;s.pair=(i+1)%n;s.view='link';s.act=1;s.q=0;
    s.flight={a:i,b:s.pair,id:Date.now(),duration:2250};
    if(!s.links.some(p=>p.includes(i)&&p.includes(s.pair)))s.links.push([i,s.pair]);
  },true);return;
 }
 step(()=>{map();s.focus=i;s.view='visit';s.story=Math.max(0,speaker().stories.length-1);
   s.card=story()?.cardNumber??null;
 },true);
}
function showFire(){openTalk('fire',0)}
function respond(i){
 if(i===s.focus)return;
 step(()=>{
  const a=s.focus,source=s.echoCard;map();s.echoCard=source;s.pair=i;s.view='link';s.act=1;s.q=0;
  if(!s.links.some(p=>p.includes(a)&&p.includes(i)))s.links.push([a,i]);
  s.flight={a,b:i,id:Date.now(),duration:2250};
 },true);
}
// Two already revealed moments can meet by subject, or by a motif on both cards.
// Keep the matching card number so "listen" opens that story even after later draws.
const topics=[
 ['球场','court racket pair','有没有哪次打球，比分忘了，某个瞬间却还记得？'],
 ['动起来','shoes boots mat swim racket pair court','哪一次本来不想动，最后还是出了门？'],
 ['上路','alpine travel ferry car towers train gate beachcase boots','这两趟路上，各自有哪段插曲值得多停留十分钟？'],
 ['同桌','chairs stools hotpot teaTent roast supper bread cake','要把这一桌人再叫回来，你们会各自加一道什么菜？'],
 ['庆祝','cake sparks tree carousel suit bouquet','这两次庆祝，你们各自最想把哪一秒再过一遍？'],
 ['慢下来','desk sofa hammock hourglass bench balcony dusk book','你们那天是怎么让自己慢下来的？'],
 ['水边','umbrella swim ferry yacht raincoat beachcase bridge','如果回到水边，你们各自还能听见什么声音？'],
 ['记录','quill camera journal book files plane letter','如果只能给那一天留一行字，两个人会各写下什么？'],
 ['长大','blossom ginkgo swallows nest bouquet tree','两张牌里都有生命在长大。你们是在哪天看出变化的？']
].map(([theme,list,prompt])=>({theme,items:list.split(' '),prompt}));
function echo(i,j){
 const stories=member(i).stories,b=member(j).stories;
 const current=stories.find(v=>s.echoCard&&v.cardNumber===s.echoCard);
 const a=current?[current]:stories;
 const shape=v=>v.cardNumber&&PaperTable.miniature(PaperTable.face(data,v.cardNumber))?.kind;
 let fromText=null,fromArt=null;
 for(const l of a)for(const r of b){
  const pair={first:l.title,second:r.title,toCard:r.cardNumber};
  const one=shape(l),two=shape(r);
  const topic=one&&two&&topics.find(t=>t.items.includes(one)&&t.items.includes(two));
  if(topic){
   const weight=topic===topics[0]?3:one===two?2:1;
   if(!fromArt||weight>fromArt.weight)fromArt={...pair,theme:topic.theme,prompt:topic.prompt,weight};
  }
  if(!fromText){
   const u=score(l),v=score(r),n=u.findIndex((k,m)=>k&&v[m]);
   if(n!==-1)fromText={...pair,theme:places[n][2]};
  }
 }
 return fromArt||fromText;
}
function pairing(){
 const options=data.members.map((_,i)=>i).filter(i=>i!==s.focus).map(i=>({i,match:echo(s.focus,i),used:s.links.some(p=>p.includes(s.focus)&&p.includes(i))}));
 return options.sort((a,b)=>a.used-b.used||!!b.match-!!a.match||(b.match?.weight||0)-(a.match?.weight||0)||s.spoken.includes(a.i)-s.spoken.includes(b.i))[0];
}
function questionSet(){

 const list=questions[s.act];
 if(s.view!=='link')return list;
 const match=echo(s.focus,s.pair);
 if(!match)return list;
 const prompts=['哪一次选择让你们走上了不同的路？','你们各自坚持下来的秘诀是什么？','两段路上，最舍不得错过的风景是什么？','背后都有哪段没被看见的功夫？','你们还想和对方一起试试什么？','这两段回忆里，你们最想谢谢谁？','哪一刻，你们真的放松了下来？'];
 const pair='「'+match.first+'」和「'+match.second+'」';
 const opening=(pair.length<25?pair+'，':'')+(match.prompt||prompts[places.findIndex(p=>p[2]===match.theme)]);
 return [opening,...list];
}
function ask(){
 const list=questionSet();
 return list[s.q%list.length];
}
const questionKey=()=>s.view==='royal'?'royal'+s.royal:s.view;
function openTalk(view,act,royal=null){
 step(()=>{
  map();s.view=view;s.act=act;s.royal=royal;
  s.q=s.bookmarks?.[questionKey()]??0;
 },true);
}
function turnQuestion(direction){
 if(menu||!['fire','link','royal','end'].includes(s.view))return;
 const n=questionSet().length;
 step(()=>{
  s.q=(s.q+n+direction)%n;
  // A new pair starts with its own opening. Other conversations resume in this tab.
  if(s.view!=='link'){
   s.bookmarks??={};
   s.bookmarks[questionKey()]=s.q;
  }
 });
}
function landModels(){
 const v=menu==='weather'?'weather':s.view;
 const focus=v==='weather'?weatherFor:v==='visit'||v==='link'||picking?s.focus:null;
 const lands=data.members.map((m,i)=>{
  const row=scenery[m.home],season=s.seasons[i],sky=s.sky[i];
  const read=m.stories.filter(a=>a.cardNumber);
  const pinned=['guess','flight'].includes(v)?null:focus===i&&v==='visit'&&story()?.cardNumber?story():read.at(-1);
  function badge(a){
   const c=a&&PaperTable.face(data,a.cardNumber);
   return c?{number:c.cardNumber,rank:c.suit+c.rank,title:c.title,red:c.redSuit,...PaperTable.miniature(c)}:null;
  }
  const marks=['guess','flight'].includes(v)?[]:read.map(badge).filter(Boolean);
  return {name:m.name,home:m.home,sky,season,scenery:row[2],
    icon:seasons[season],caption:row[0]+' · '+seasons[season]+' · '+skies[sky],
    mark:badge(pinned),marks,
    chosen:v==='guess'?s.guess===i:i===focus||s.pair===i,count:['guess','flight'].includes(v)?0:read.length,lit:!['guess','flight'].includes(v)&&(v==='end'||s.spoken.includes(i))};
 });
 const fire=['fire','royal','end'].includes(v);
 lands.push({name:'围炉',chosen:fire,caption:'围炉夜话'});
 return {lands,view:v,focus,fire,
   pair:s.pair,locked:v!=='map'&&s.inspect==null,links:s.links,
   inspect:v==='weather'?null:s.inspect,flight:s.flight,hour:s.hour};
}
function currentHouse(){return scenery[speaker().home][0]}
function portion(idx){return String(idx).padStart(2,'0')}
function weatherButtons(at=s.focus){
 const choose=(name,list,index)=>list.map((v,i)=>btn(name+i,v,index===i?'active':'')).join('');
 return '<div class="seasonSet">'+choose('season',seasons,s.seasons[at])+'</div><div class="skyopts">'+
 choose('sky',skies.map((k,i)=>'<i aria-hidden="true">'+skyGlyph[i]+'</i>'+k),s.sky[at])+'</div>';
}
function closeButton(where='map'){return '<button class="close" type="button" aria-label="收起" data-do="'+where+'">×</button>'}
function memory(){
 const a=story(),c=a?.cardNumber&&PaperTable.face(data,a.cardNumber),n=speaker().stories.length;
 const previous=btn('prev','上一张','thin'),next=btn('next','下一张','thin');
 const head='<div class="identity"><b>'+label(s.focus)+'</b><em>'+esc(currentHouse())+'</em>'+
   (n>1?'<div class="pages">'+previous+'<small>'+(s.story+1)+' / '+n+'</small>'+next+'</div>':'')+'</div>';
 const quote=a?'<div class="memo">'+
  (c?'<button type="button" aria-label="看大图" data-do="enlarge">'+PaperTable.plate(c,esc)+'</button>':
    '')+
  '<div><h2>'+(c?'<span class="suit '+(c.redSuit?'warm':'')+'">'+c.suit+c.rank+'</span>':'')+esc(a.title)+'</h2>'+
  '<p class="words" tabindex="0">'+esc(a.text)+'</p></div></div>':
  '<div class="empty"><h2>'+esc(scenery[speaker().home][1])+'</h2><p>'+
  ('这座岛还没有揭晓的牌。')+'</p></div>';
 return '<article class="letter sheet">'+head+quote+closeButton()+'</article>';
}
// The print itself is the index. Only cards already opened in this room can hang here.
function clothesline(){
 const cards=speaker().stories.filter(a=>a.cardNumber).map(a=>PaperTable.face(data,a.cardNumber)).filter(c=>c?.revealed);
 if(!cards.length)return '';
 const count=cards.length;
 return '<nav class="shore" aria-label="已揭晓的牌" style="--count:'+count+'">'+cards.map((c,j)=>{
   const rank=c.suit+c.rank,tilt=[-4,2,-1,3.5,-2.5,1,-3,2.6][j%8];
   const offset=Math.round(100*(1-Math.pow((j-(count-1)*.5)/(count*.5),2)));
   return '<button type="button" class="clip" data-do="read'+c.cardNumber+'" data-page="'+c.cardNumber+'" '+
    'aria-label="'+esc(PaperTable.describe(c)+'，'+c.title)+'" aria-current="'+(s.card===c.cardNumber)+'" '+
    'style="--tilt:'+tilt+'deg;--drop:'+offset+'">'+
     '<span class="tag" aria-hidden="true">'+esc(c.title)+'</span>'+PaperTable.plate(c,esc)+
     '<b class="'+(c.redSuit?'warm':'')+'">'+rank+'</b></button>';
 }).join('')+'</nav>';
}
function feature(){
 const v=s.view;
 if(v==='link'&&s.flight)return '';
 if(v==='pick')return '<section class="choose sheet">'+PaperTable.grid(data,s,opening,btn,esc)+'</section>';
 if(v==='zoom')return '<button type="button" class="zoomPaper" data-do="back" aria-label="收起大图">'+
   PaperTable.plate(face(),esc)+'</button>';
 if(v==='visit')return s.inspect==null?memory():clothesline();
 if(v==='fire'||v==='end'||v==='link'){
  const title=v==='link'?label(s.focus)+' <i>⇢</i> '+label(s.pair):v==='end'?'一起去明年':'围炉夜话';
  const prompt=ask();
  const action=prompt===weatherQuestion?'<div style="margin-top:16px">'+btn('weather','给小岛换天气','hot')+'</div>':'';
  return '<article class="sheet talk">'+closeButton()+'<div class="eyebrow">'+title+'</div><h2>'+esc(prompt)+'</h2>'+action+'</article>';
 }
 if(v==='royal'){
  return '<article class="photo">'+closeButton()+'<h2>'+(s.royal?'小王 · 一起去明年':'大王 · 围炉夜话')+'</h2><img alt="" src="'+esc(data.royals[s.royal])+'"><p>'+esc(ask())+'</p></article>';
 }
 return '';
}
function line(){

 if(menu==='weather')return btn('defaults','恢复初景','thin')+btn('clear','全岛放晴')+btn('close','完成','hot');
 const v=s.view,c=face(),cards=data.paper;
 const pick=cards?btn('pick',v==='map'?'选一张牌':'继续选牌','hot'):'';
 const goBack=btn('map','群岛全景','thin');
 const q=btn('question','换个问题');
 if(v==='flight')return '<span>✦　'+esc(PaperTable.describe(c))+'</span>'+btn('land','跳过飞行','thin');
 if(v==='guess')return '<strong>'+esc(PaperTable.describe(c))+' · '+esc(c.title)+'</strong>'+
  '<span class="guessQ">'+(c.revealed?'已揭晓':s.guess==null?(data.members.length===2?'猜猜，哪一幕最难忘？':'这是谁的故事？'):'我猜是 '+label(s.guess))+'</span>'+(c.revealed||data.members.length===2||s.guess!=null?btn('openCard',opening?'核对中…':c.revealed?'再飞一次':'揭晓','hot',opening):'<span class="call">点一座岛猜牌主</span>')+btn('pick','换牌','thin',opening)+(data.demo||c.revealed?'':btn('pass','这张先不讲','thin',opening));
 if(v==='pick')return '';
 if(v==='visit')return pick+btn('send','请人回应')+btn('weather','换季节和天气')+
  ($('chart').dataset.mode==='flat'?'':s.inspect==null?btn('inspect','近看小岛'):btn('read','看故事'))+goBack;
 if(v==='invite'){
  const sug=pairing();
  return '<span>从 '+label(s.focus)+' 出发，点另一座岛</span>'+
    (sug?btn('to'+sug.i,'请 '+label(sug.i)+(sug.match?' 聊聊「'+esc(sug.match.theme)+'」':' 回应'),'hot'):'')+btn('back','取消','thin');
 }
 if(v==='link'&&s.flight)return '<span>'+label(s.focus)+' 寄给 '+label(s.pair)+'</span>'+btn('land','跳过飞行','thin');
 if(v==='link')return btn('listen','听听 '+label(s.pair),'hot')+q+btn('again','再飞一次')+btn('swap','换人讲')+goBack;
 if(v==='fire')return q+btn('royal0','大王 · 围炉')+btn('royal1','小王 · 明年')+btn('end','一起去明年','hot')+goBack;
 if(v==='royal')return btn('royal'+(1-s.royal),s.royal?'大王 · 围炉':'小王 · 明年')+q+btn('fire','回到炉边')+goBack;
 if(v==='end')return q+pick+goBack;
 if(v==='zoom')return btn('back','收起大图');
 return pick+btn('fire','围炉夜话')+btn('random','随机串岛')+btn('weather','季节与天气','thin');
}
function menuView(){
 if(!menu)return '';
 if(menu==='reset')return '<h2>重置群岛？</h2><p>清空连线、天气和留词，已揭晓的牌仍然保留。</p><div class="row">'+btn('close','取消')+btn('reset','重置群岛','hot')+'</div>';
 if(menu==='weather'){
  return '<div class="spread"><h2>'+label(weatherFor)+' · '+esc(scenery[data.members[weatherFor].home][0])+'</h2><small>点岛切换</small>'+closeButton('close')+'</div>'+weatherButtons(weatherFor);
 }
 const here=s.view==='visit';
 return '<div class="spread"><h2>群岛夜话</h2>'+closeButton('close')+'</div>'+
  '<div class="row">'+btn('sound',volume?'关闭铃声':'打开铃声')+btn('undo','退一步','',!undo.length)+btn('reload','同步牌桌')+
  (here?btn('lit',s.spoken.includes(s.focus)?'熄灭岛灯':'为岛点灯'):'')+btn('weather','季节与天气')+'</div>'+
  (here?'<form id="liveWord"><label for="keyword">给 '+label(s.focus)+' 留一个词</label><div class="row"><input id="keyword" maxlength="12" required autocomplete="off" placeholder="仅在本场显示" value="'+esc(s.words?.[s.focus])+'"><button class="action hot">留下</button></div>'+
  (s.words?.[s.focus]?btn('remove','撤下这个词','thin'):'')+'</form>':'')+btn('askReset','重置群岛','thin');
}
function updateTime(){
 const mins=Math.round(s.hour*60),d=portion(Math.floor(mins/60))+':'+portion(mins%60);
 $('hour').value=mins;$('clock').textContent=d;$('hour').setAttribute('aria-valuetext',d);
 const sun=Math.sin((s.hour-6)*Math.PI/12);
 $('sea').style.setProperty('--day',cut((sun+.24)*2,1));
}
function render(){
 const active=document.activeElement?.dataset?.do;
 $('gate').hidden=true;document.querySelector('main').hidden=false;

 $('sea').dataset.scene=s.view;
 $('sea').classList.toggle('near',s.inspect!=null&&menu!=='weather'&&$('chart').dataset.mode!=='flat');
 $('sea').classList.toggle('withMenu',!!menu);
 $('heading').textContent='岁末筑景';
 const count=data.paper?.cards.filter(c=>c.revealed&&(s.view!=='flight'||s.card!==c.cardNumber)).length;
 const total=data.paper?.cards.filter(c=>c.title).length;
 $('edition').textContent=(data.demo?'虚构排练　':data.members.length+' 人　')+(total?'已揭晓 '+count+' / '+total:'还没有故事牌');
 $('nav').innerHTML=
  (s.flight?'':btn('home','全景')+(s.view==='guess'?'':btn('more','•••','more')));
 $('nav').querySelector('.more')?.setAttribute('aria-label','更多操作');
 $('line').innerHTML=line();$('tray').innerHTML=menuView();$('tray').hidden=!menu;
 document.body.classList.toggle('weathering',menu==='weather');
 const featureHtml=feature();
 if($('feature').innerHTML!==featureHtml)$('feature').innerHTML=featureHtml;
 const carrier=$('traveller'),onRoute=['guess','flight'].includes(s.view);
 if(onRoute && carrier.dataset.card!==String(s.card)){
  carrier.innerHTML=PaperTable.plate(face(),esc);carrier.dataset.card=s.card;
  carrier.style.transform='translate(50vw,50vh) translate(-50%,-50%)';
 }else if(!onRoute){carrier.replaceChildren();delete carrier.dataset.card}
 carrier.hidden=!onRoute;
 updateTime();
 if(!tide)tide=makeTide($('chart'),visit,land,()=>{
   s.inspect=null;render();sync()});
 tide.update(landModels());
 if(active&&!document.activeElement?.dataset?.do)
  [...document.querySelectorAll('[data-do]')].find(e=>e.dataset.do===active&&!e.disabled)?.focus({preventScroll:true});
}
function rewind(){
 if(!undo.length)return;
 const hour=s.hour;s=undo.pop();s.hour=hour;s.flight=null;
 menu='';picking=s.view==='invite';
 if(s.view==='flight')s.view='visit';
 restoreStory();render();sync();
}
async function reload(){
 if(refreshing||opening||s.view==='flight')return;
 refreshing=true;
 try{
  const fresh=await getRoom();
  PaperTable.validate(fresh);
  if(!data)return;
  if(data.paper?.edition!==fresh.paper?.edition||data.guard!==fresh.guard)return resetProjection();
  if(fresh.members.length!==data.members.length){
    // Rebuild camera, bridge picks and island anchors together. Keep the same room key.
    map();s.focus=0;sync();location.reload();return;
  }
  const inspected=s.view==='visit'?story()?.cardNumber:null;
  data=fresh;
  if(inspected)s.card=inspected;
  restoreStory();render();sync();notice('已同步牌桌');
 }catch(e){if(e.message==='access')signout(e);else notice('未能同步，请稍后再试。')}
 finally{refreshing=false}
}
function signout(e){
 document.querySelector('main').hidden=true;
 data=null;undo=[];s=start();menu='';picking=false;
 $('notice').hidden=true;
 ['feature','traveller','lands','tray','line','live','edition','nav'].forEach(id=>$(id).replaceChildren());
 tide?.dispose();tide=null;gate(e);
}
function change(id){
 if(id==='retry'){location.reload();return}
 if(!data||opening)return;
 if(s.view==='flight'||(s.view==='link'&&s.flight)){if(id==='land'||id==='map')land();return}
 if(/^card\d+$/.test(id))return pickCard(Number(id.slice(4)));
 if(id==='pass')return passCard();
 if(id==='openCard')return openCard();
 if(id==='retryCard'){delete $('traveller').dataset.card;render();return}
 if(id==='day'||id==='night'){
  s.hour=id==='day'?12:21;updateTime();tide.hour(s.hour);sync();return;
 }
 const i=Number(id.slice(-1));
 if(/^sky\d$/.test(id))return step(()=>{s.sky[weatherFor]=i},true);
 if(/^season\d$/.test(id))return step(()=>{s.seasons[weatherFor]=i},true);
 if(id==='next'||id==='prev'){
  const move=id==='next'?1:-1;
  const shift=(v,n)=>n?(v+n+move)%n:0;
  return step(()=>{
   if(s.view==='visit'){
    s.story=shift(s.story,speaker().stories.length);
    s.card=story()?.cardNumber??null;
   }
  });
 }

 if(/^read\d+$/.test(id)){
  const n=Number(id.slice(4)),owner=PaperTable.who(data,n);
  if(owner<0||!PaperTable.face(data,n)?.revealed||s.view==='guess')return;
  if(menu==='weather'||picking)return visit(owner);
  return step(()=>{map();s.card=n;if(findStory())s.view='visit'});
 }
 if(/^to\d$/.test(id))return respond(i);
 if(/^royal\d$/.test(id)&&data.royals[i])return openTalk('royal',i?2:0,i);
 switch(id){
  case 'pick':step(()=>{map();s.view='pick'});break;
  case 'map':step(map);break;
  case 'home':if(s.view==='map'){menu='';tide.reset();render()}else{step(map);tide.reset()}break;
  case 'more':menu=menu==='more'?'':'more';render();break;
  case 'close':menu='';render();break;
  case 'weather':
   if(s.view==='guess')break;
   weatherFor=s.focus;menu=menu==='weather'?'':'weather';render();break;
  case 'defaults':step(()=>{s.seasons=start().seasons;s.sky=start().sky});break;
  case 'clear':step(()=>s.sky.fill(0));break;
  case 'lit':step(()=>{s.spoken=s.spoken.includes(s.focus)?s.spoken.filter(j=>j!==s.focus):s.spoken.concat(s.focus)},true);break;
  case 'remove':step(()=>{delete s.words[s.focus];s.story=0;s.card=null;menu=''});break;
  case 'inspect':step(()=>{s.inspect=s.focus});break;
  case 'read':step(()=>{s.inspect=null});break;
  case 'fire':showFire();break;
  case 'send':step(()=>{s.view='invite';s.echoCard=s.card;s.inspect=null;picking=true});break;
  case 'again':respond(s.pair);break;
  case 'listen':{
   const n=echo(s.focus,s.pair)?.toCard;
   if(n)change('read'+n);else visit(s.pair);
   break;
  }
  case 'swap':step(()=>{
    s.echoCard=echo(s.focus,s.pair)?.toCard??null;
    [s.focus,s.pair]=[s.pair,s.focus];s.flight={a:s.focus,b:s.pair,id:Date.now(),duration:2250};
   },true);break;
  case 'random':{
   let pool=data.members.map((_,j)=>j).filter(j=>j!==s.focus&&!s.spoken.includes(j));
   if(!pool.length)pool=data.members.map((_,j)=>j).filter(j=>j!==s.focus);
   visit(pool[Math.floor(Math.random()*pool.length)]);break;
  }
  case 'question':turnQuestion(1);break;

  case 'end':openTalk('end',2);break;
  case 'enlarge':step(()=>{s.view='zoom'});break;
  case 'back':
  case 'undo':rewind();break;
  case 'askReset':menu='reset';render();break;
  case 'reset':
   if(menu!=='reset')return;

   undo=[];s=start();map();render();sync();break;
  case 'sound':
   try{audio??=new AudioContext();audio.resume();volume=!volume;chime();render()}catch{notice('这台设备暂时无法播放铃声。')}break;
  case 'reload':menu='';render();reload();break;
 }
}
$('hour').addEventListener('input',e=>{
 s.hour=Number(e.target.value)/60;updateTime();tide?.hour(s.hour);
});
$('hour').addEventListener('change',sync);
document.addEventListener('submit',e=>{
 if(e.target.id!=='liveWord')return;
 e.preventDefault();
 const word=$('keyword').value.trim();
 if(!word)return;
 step(()=>{map();s.words??={};s.words[s.focus]=word;s.view='visit'},true);
});
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-do]');
 if(el)change(el.dataset.do);
 else if(menu&&!e.target.closest('#tray,#sunClock,#lands,#tide')&&!opening){menu='';render()}
});
document.addEventListener('error',e=>{
 const img=e.target;
 if(img.tagName!=='IMG'||!data)return;
 img.hidden=true;
 const plate=img.closest('.printedPlate');
 if(plate){
  plate.classList.add('miss');
  const clip=plate.closest('.clip');
  const c=clip?PaperTable.face(data,Number(clip.dataset.page)):face()||PaperTable.face(data,story()?.cardNumber);
  plate.textContent=c?(clip?c.title:PaperTable.describe(c)+'\n'+c.title):'牌面暂时无法显示';
  if(s.view==='guess')plate.insertAdjacentHTML('beforeend',btn('retryCard','重载牌面'));
 }else if(!img.classList.contains('art'))img.insertAdjacentText('afterend','照片暂时没能打开，请换一张。');
},true);
document.addEventListener('keydown',e=>{
 if(!data||opening||e.altKey||e.metaKey||e.ctrlKey||e.repeat)return;
 const key=e.key;
 if(key==='Escape')return change(menu?'close':s.view==='zoom'||s.view==='invite'?'back':'map');
 if(e.target.closest('input,textarea')||s.view==='flight')return;
 if(/^[0-9]$/.test(key)){
  const i=key==='0'?9:Number(key)-1;
  if(data.members[i])visit(i);
 }
 else if(key==='ArrowRight'||key==='ArrowLeft'){
  if(['visit'].includes(s.view))change(key==='ArrowRight'?'next':'prev');
  else if(['fire','royal','link','end'].includes(s.view)&&!s.flight)turnQuestion(key==='ArrowRight'?1:-1);
 }
});
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
window.addEventListener('pagehide',()=>{tide?.dispose();document.querySelector('main').hidden=true});
async function enter(){
 try{
  let old;
  try{old=JSON.parse(sessionStorage.getItem(cacheId))}catch{}
  data=await getRoom();
  PaperTable.validate(data);
  {
   s.spoken=data.members.flatMap((m,i)=>m.stories.some(a=>a.cardNumber)?[i]:[]);
   document.title=data.demo?'群岛夜话 · 虚构排练':'群岛夜话 · 岁末筑景';
   if(old&&data.members[old.focus]&&Array.isArray(old.sky)&&old.edition===data.paper?.edition){
     if(old.guard===data.guard)s={...start(),...old,flight:null,inspect:null};
     else s.hour=old.hour;
     const initial=start();
     s.sky=initial.sky.map((v,i)=>data.members[i]?old.sky[i]??v:v);
     s.seasons=initial.seasons.map((v,i)=>data.members[i]?old.seasons?.[i]??v:v);
     s.spoken=s.spoken.filter(i=>data.members[i]);
     s.links=s.links.filter(([a,b])=>data.members[a]&&data.members[b]);
     for(const i in s.words)if(!data.members[i])delete s.words[i];
     if(s.pair!=null&&!data.members[s.pair])map();
     if(!data.members[s.guess])s.guess=null;
     if(!Number.isFinite(s.hour))s.hour=16.75;
     if(!old.layout&&s.sky.every(n=>!n))s.sky=start().sky;
     if(!old.layout||['invite','zoom'].includes(s.view))map();
     restoreStory();
   }
  }
  render();sync();
  if(data.guard){
    setInterval(checkProjection,900);
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkProjection()});
  }
 }catch(e){gate(e)}
}
enter();
})();
