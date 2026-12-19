// Only anonymous clues travel to the table until reveal.
window.PaperTable=(()=>{
'use strict';
const suits=[['Spade','♠','黑桃'],['Heart','♥','红桃'],['Club','♣','梅花'],['Diamond','♦','方块']];
const ranks='A 2 3 4 5 6 7 8 9 10 J Q K'.split(' ');
const mark=i=>{
 const [suitCode,suit,suitCn]=suits[Math.floor(i/13)];
 return {cardNumber:i+1,suitCode,suit,suitCn,rank:ranks[i%13],redSuit:suitCode==='Heart'||suitCode==='Diamond'};
};
const face=(data,n)=>data.paper?.cards.find(c=>c.cardNumber===n);
const same=(a,b)=>a&&b&&a.cardNumber===b.cardNumber&&a.suitCode===b.suitCode&&a.rank===b.rank&&a.suit===b.suit;
function validate(data){
 if(!Array.isArray(data.members)||data.members.length<2||data.members.length>10||
    data.members.some((m,i)=>m.home!==i))throw Error('edition');
 const p=data.paper;
 if(!p)return;
 const seen=new Set();
 for(const m of data.members)for(const a of m.stories){
  const c=face(data,a.cardNumber);
  if(!c?.revealed||seen.has(a.cardNumber)||a.title!==c.title||!a.text||a.imageAsset!==c.imageAsset)throw Error('edition');
  seen.add(a.cardNumber);
 }
 if(!p.edition||p.cards.length!==52||p.cards.some((c,i)=>!same(c,mark(i))||!!c.title!==!!c.imageAsset||c.revealed!==seen.has(i+1)))throw Error('edition');
}
function attach(data,c,answer){
 const m=data.members[answer.ownerIndex];
 if(!answer.ok||answer.paperEdition!==data.paper.edition||!same(c,answer)||answer.title!==c.title||
    !answer.revealed||!m||m.name!==answer.ownerName||!answer.quote||answer.imageAsset!==c.imageAsset)throw Error('edition');
 if(!m.stories.some(a=>a.cardNumber===c.cardNumber)){
  m.stories.push({cardNumber:c.cardNumber,title:c.title,tag:c.suit+c.rank,text:answer.quote,imageAsset:c.imageAsset});
 }
 c.revealed=true;
}
const who=(data,n)=>data.members.findIndex(m=>m.stories.some(a=>a.cardNumber===n));
const describe=c=>c.suitCn+c.rank;
function grid(data,s,busy,btn,esc){
 const cards=data.paper.cards;
 const current=face(data,s.card);
 const open=cards.filter(c=>c.revealed).length;
 const total=cards.filter(c=>c.title).length;
 const flying=s.view==='flight';
 let html='<div class="spread"><h2>抽到了哪张牌？</h2><small>'+(total?open+' / '+total+' 已揭晓':'还没有故事牌，先抽一张王聊聊')+'</small>'+btn('map','收起','thin')+'</div><div class="paperGrid">';
 for(const [j,[,symbol,name]] of suits.entries()){
  const row=cards.slice(j*13,j*13+13);
  html+='<div class="suitBand'+(row[0].redSuit?' warm':'')+'" role="group" aria-label="'+name+'">'+
   '<div class="suitName"><b aria-hidden="true">'+symbol+'</b><span>'+name+'</span></div>'+
   '<div class="rankRail">'+row.map(c=>{
     const on=current===c;
     return '<button type="button" aria-label="'+describe(c)+(c.revealed?'，已揭晓':'')+'" aria-pressed="'+on+
       '" data-do="card'+c.cardNumber+'" class="rankKey'+(c.revealed?' read':'')+'"'+(!c.title||busy||flying?' disabled':'')+'>'+c.rank+'</button>';
   }).join('')+'<span class="suitCount" aria-hidden="true">'+row.filter(c=>c.revealed).length+'/13</span></div></div>';
 }
 html+='</div><small>'+(total?'亮牌可抽 · 下划线表示已揭晓 · 灰牌还没有故事':'已收回信？回到全景，点「••• → 同步牌桌」。')+'</small>';
 if(data.royals.length===2)html+='<div class="pair jokerPair">'+
  btn('royal0','<b>JOKER</b>'+'大王 · 围炉',s.view==='royal'&&s.royal===0?'active':'',busy||flying)+
  btn('royal1','<b>JOKER</b>'+'小王 · 明年',s.view==='royal'&&s.royal===1?'active':'',busy||flying)+'</div>';
 return html;
}
function plate(c,esc){
 const corner='<span>'+c.rank+'<br>'+c.suit+'</span>';
 return '<div class="printedPlate'+' trialPlate'+(c.redSuit?' warm':'')+'" role="img" aria-label="'+esc(describe(c)+'，'+c.title)+'">'+
   corner+'<strong>'+esc(c.title)+'</strong>'+
   '<img draggable="false" src="'+esc(c.imageAsset)+'" alt="">'+corner+'</div>';
}
function miniature(c){
 if(!c?.revealed)return null;
 const t=c.title;
 if(/车|站|票|路|旅/.test(t))return {kind:'train',at:0};
 if(/猫|宠物/.test(t))return {kind:'cat',at:1};
 if(/风|天|云|星/.test(t))return {kind:'kite',at:4};
 if(/花|树|椅|园/.test(t))return {kind:'bench',at:1};
 return {kind:'letter',at:3};
}
return {validate,face,attach,who,grid,plate,describe,miniature};
})();
