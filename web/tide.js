// One continuously mounted world. Buttons, weather and cards follow the camera's real anchors.
window.makeTide = function(root,go,done,onFlat) {
  const $=id=>document.getElementById(id);
  const air=$('air').getContext('2d'), canvas=$('tide'), flyer=$('traveller'), layer=$('lands');
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const TAU=2*Math.PI, sin=Math.sin,cos=Math.cos,pi=Math.PI;
  let w=0,h=0,k=1,model,points=[],last=-1,engine,raf,disposed=false;
  let phase=16.75, key='', layoutKey='', flat=false, elapsed=0, tickAt=0, landedAt=0, flightId, needHome=false;
  const tags=[], route=new Map();
  const hub=()=>model.lands.length-1;
  let seed=45271;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const noise=Array.from({length:192},()=>[rand(),rand(),rand(),rand()]);
  const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
  const point=([x,y])=>({x:x*w/100,y:y*h/100});
  function fit(){
    w=root.clientWidth; h=root.clientHeight;
    if(!w||!h)return;
    k=Math.max(.54,Math.min(w/1200,h/710));
    const d=Math.min(devicePixelRatio||1,1.6,2500/Math.max(w,h));
    air.canvas.width=Math.round(w*d);air.canvas.height=Math.round(h*d);
    air.setTransform(d,0,0,d,0,0);
    key='';last=-1;
    if(flat)projectFlat();
  }
  function project(pins){
    if(disposed||!w||!h||!model||flat)return;
    const sig=pins.filter(n=>n.kind!=='bridge').map(n=>n.xPct.toFixed(3)+','+n.yPct.toFixed(3)).join('|');
    if(sig===key)return;
    key=sig;
    for(const pin of pins){
      if(pin.kind==='bridge')continue;
      const i=pin.kind==='hub'?hub():Number(pin.key.slice(1));
      const p=point([pin.xPct,pin.yPct]);
      p.stops=(pin.stops||[]).map(point);
      points[i]=p;
    }
    placeTags();
  }
  function placeTags(){
    for(const [i,p] of points.entries()){
      if(!p||!tags[i])continue;
      const el=tags[i], stops=p.stops;
      p.width=stops.length>1?Math.max(w*.115,Math.hypot(stops[0].x-stops[6].x,stops[0].y-stops[6].y)*1.32):Math.min(w*.208,h*.419);
      const lift=i===hub()?p.width*.21:p.width*.218;
      const top=clamp(p.y+lift,14,h-16);
      el.hidden=p.x<0||p.x>w||p.y<0||p.y>h;
      el.style.transform='translate('+p.x.toFixed(2)+'px,'+top.toFixed(2)+'px) translate(-50%,-15%)';
    }
    for(const [el,where] of route){
      const p=stopFor(where);
      if(!p)continue;
      el.style.left=p.x+'px';
      el.style.top=p.y-Math.min(33,points[where.i].width*.062)+'px';
    }
    last=-1;
  }
  function stopFor(where){
    const p=points[where?.i];
    if(!p)return;
    return p.stops[where.at]||{x:p.x,y:p.y-p.width*.08};
  }
  function projectFlat(){
    if(!flat||!model||!w)return;
    const f=Math.min(w/1500,h/867);
    const count=hub();
    const shifts=Array.from({length:count},(_,i)=>{
      const a=(count===2?pi+.42:-pi/2+(count%2===0?pi/count:0))+(i/count)*TAU;
      return [cos(a)*(count===2?450:557),sin(a)*257];
    });
    shifts.push([0,0]);
    points=shifts.map(([sx,sy])=>({x:w/2+sx*f,y:h/2+sy*f,stops:[]}));
    for(const img of root.querySelectorAll('.fallback')){
      const p=points[+img.dataset.pin];
      Object.assign(img.style,{left:p.x+'px',top:p.y+'px',width:(count>8?231:count<=3?337:291)*f+'px'});
    }
    placeTags();
  }
  function fallback(){
    if(flat||disposed)return;
    flat=true;engine?.dispose();engine=null;
    root.classList.add('flat');root.dataset.mode='flat';
    model.lands.forEach((seat,i)=>{
      const island=document.createElement('img');
      island.className='fallback';island.alt='';
      island.src='assets/islets/'+(i===hub()?'fire':seat.scenery)+'.webp';
      root.prepend(island);
      island.dataset.pin=i;
    });
    projectFlat();hour(phase);
    if(model.inspect!=null)onFlat?.();
  }
  function load(m){
    if(!window.THREE||!window.Diorama3DEngine){fallback();return}
    try {
        engine=Diorama3DEngine.mountSquadArchipelago(canvas,{
          gathering:{square:window.makeTownSquare,keepsake:window.makeKeepsake},timeOfDay:'sunset',activeNodeKey:'hub',
          members:m.lands.slice(0,-1).map((seat,i)=>({id:'m'+i,nickname:seat.name,home:seat.home,
            season:seat.season,sky:seat.sky,submittedCount:1})),
          onProjectPins:project,onSelectNode(id){
            if(id==='hub')go(hub());
            else if(/^m[0-9]$/.test(id))go(Number(id.slice(1)));
            else if(/^bridge-[0-9]$/.test(id))go(+id.slice(-1),true);
          }
        });
      if(!engine)fallback();
      else root.dataset.mode='3d';
    }catch(err){console.error('群岛三维场景加载失败',err.message);fallback()}
  }
  function hour(v){
    phase=v;
    const sun=clamp((sin((v-6)*pi/12)+.24)*1.85);
    if(flat)root.style.setProperty('--night',1-sun);
    else engine.setHour(v);
    last=-1;
  }
  function refreshPins(m){
    const signature=m.view+'-'+m.inspect+JSON.stringify(m.lands.map(({name,sky,lit,season,chosen,mark,count})=>[name,sky,lit,season,chosen,mark?.number,count]));
    if(signature===layoutKey)return;
    layoutKey=signature;
    route.clear();layer.querySelectorAll('.token').forEach(el=>el.remove());
    m.lands.forEach((seat,i)=>{
      if(!tags[i]){
        const el=document.createElement('button');
        el.className='land';el.type='button';el.dataset.index=i;
        el.onclick=()=>go(i);
        el.innerHTML='<i></i><span></span><b></b>';
        layer.append(el);tags[i]=el;
      }
      const el=tags[i];
      el.classList.toggle('chosen',!!seat.chosen);
      el.classList.toggle('hub',i===hub());
      el.dataset.lit=!!seat.lit;
      el.children[0].textContent=i===hub()?'✦':seat.icon;
      el.children[1].textContent=seat.name;
      el.children[2].textContent=seat.count||'';
      el.setAttribute('aria-label',i===hub()?'围炉夜话':seat.name+'的岛，'+seat.caption);
      el.title=seat.name+' · '+seat.caption;
      el.dataset.order=i===hub()?'':String(i+1);
      el.classList.toggle('longName',seat.name.length>=4);
      el.disabled=m.view==='flight';
      if(!seat.mark||m.inspect!=null)return;
      const v=seat.mark;
      const token=document.createElement('button');
      token.className='token'+(v.red?' warm':'')+(seat.chosen&&v.number===seat.mark.number?' lit':'');
      token.type='button';token.textContent=v.rank;
      token.dataset.do='read'+v.number;
      token.setAttribute('aria-label',seat.name+' · '+v.rank+' · '+v.title);
      token.title=v.title;
      layer.append(token);route.set(token,{i,at:v.at});
    });
    placeTags();
  }
  function update(m){
    const previous=model;model=m;
    if(!previous){fit();load(m)}
    {
      if(!flat){
        if(m.inspect!=null)engine.inspect('m'+m.inspect);
        else if(needHome || previous?.inspect!=null || (previous?.view!==m.view&&m.view!=='flight')) {
          engine.resetView();
        }
        needHome=false;
        engine.lock(m.locked);
        hover=null;engine.showKeepsakes(m.lands,m.inspect,m.focus);
        engine.focusNode(m.focus!=null?'m'+m.focus:m.fire?'hub':'');
        for(let i=0;i<hub();i++)engine.setClimate(i,m.lands[i].season,m.lands[i].sky);
      }
      refreshPins(m);
      if(flat)projectFlat();
    }
    hour(m.hour);
    if(!m.flight){flightId=null;elapsed=tickAt=landedAt=0}
    last=-1;
  }
  function glow(c,x,y,rx,ry,color){
    c.save();c.translate(x,y);c.scale(rx,ry);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,color);g.addColorStop(1,'transparent');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
  }
  function line(c,x1,y1,x2,y2,color,size){
    c.beginPath();c.strokeStyle=color;c.lineWidth=size;c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
  }
  function spark(c,x,y,s,col){
    c.fillStyle=col;
    c.beginPath();c.moveTo(x,y-s);c.lineTo(x+s*.17,y-s*.18);c.lineTo(x+s*.76,y);
    c.lineTo(x+s*.17,y+s*.18);c.lineTo(x,y+s);c.lineTo(x-s*.17,y+s*.18);
    c.lineTo(x-s*.76,y);c.lineTo(x-s*.17,y-s*.18);c.fill();
  }
  // Use the same quadratic both for lit routes and for the flock.
  function path(a,b,flying=false){
    const p=points[a],q=points[b],dir=q.x>p.x?1:-1;
    const lift=flying?Math.min(h*.27,Math.min(p.y,q.y)*.62):Math.min(.08*h,Math.abs(q.x-p.x)*.21);
    const cx=(q.x+p.x)*.5+dir*(q.y-p.y)*.13,cy=(q.y+p.y)*.5+(flying?-lift:lift);
    return {p,q,cx,cy,at:t=>[p.x*(1-t)**2+2*cx*t*(1-t)+q.x*t*t,p.y*(1-t)**2+2*cy*t*(1-t)+q.y*t*t]};
  }
  function bird(x,y,s,f,dir){
    const c=air,z=sin(f);
    c.save();c.translate(x,y);c.scale(s*dir,s);c.rotate(-.08);
    c.fillStyle='#ddeceb';
    c.beginPath();c.moveTo(-2,1);c.quadraticCurveTo(-1,-5-13*z,-12,-3-12*z);
    c.quadraticCurveTo(-6,-2-6*z,-5,2);c.fill();
    c.beginPath();c.moveTo(-11,-1);c.lineTo(-7,3);c.quadraticCurveTo(1,5,8,0);
    c.lineTo(12,-1);c.quadraticCurveTo(5,-4,3,-2);c.lineTo(-4,0);c.closePath();c.fill();
    c.fillStyle='#fff2cf';c.beginPath();c.moveTo(-4,1);c.quadraticCurveTo(2,-2-11*z,10,-3-15*z);
    c.quadraticCurveTo(7,1-6*z,1,3);c.fill();c.restore();
  }
  function birds(a,b,p,t,hero){
    if(p<=0||p>=1)return;
    const arc=path(a,b,true),dir=arc.q.x>arc.p.x?1:-1;
    air.save();air.globalAlpha=Math.min(1,p*9,(1-p)*8);
    for(let j=2;j>=0;j--){
      const [x,y]=arc.at(Math.max(0,p-j*.033));
      const scale=Math.max(.6,k)*(hero?1.3:.75)*(j?.7:1);
      if(hero){
        for(let i=1;i<15&&j===0;i++){
          const [tx,ty]=arc.at(Math.max(0,p-i*.011));
          spark(air,tx,ty+sin(i*2)*6,5*k*(1-i/15),'#ffd285');
        }
        glow(air,x,y,35*scale,28*scale,'#ffdb7066');
      }
      bird(x,y+(j===1?-14:j===2?15:0)*scale,scale,t*11+j*2,dir);
    }
    air.restore();
  }
  function weather(p,id,t){
    if(!id)return;
    const {x,y,width:r}=p,c=air;
    const n=id===2?68:38;
    for(let i=0;i<n;i++){
      const [a,b,d,e]=noise[41+i];
      const f=(e+t*(id===2?1.05:.175)*(1+d*.46))%1;
      const px=x+r*((a-.5)*.98+sin(i+t*.9)*.06+(id===2?(.5-f)*.16:0));
      const py=y+r*(f*.83-.676);
      c.globalAlpha=Math.min(1,4*f,(1-f)*5)*(.45+b*.55);
      if(id===2){line(c,px,py,px-3,py+12,'#b4e8fc',1.14)}
      else if(id===3||id===5){
        c.save();c.translate(px,py);c.rotate(t*2+i);c.fillStyle=id===5?(i%2?'#ffd4dd':'#ff9ab7'):(i%2?'#ffc550':'#ef8439');
        c.beginPath();c.ellipse(0,0,1.3+1.2*Math.abs(sin(i+t*1.7)),id===5?3.7:4.9,.2,0,TAU);c.fill();c.restore();
      }else if(id===4){
        const yy=y+r*(.14-f*.57);
        glow(c,px,yy,9,9,'#ffc642a3');
        spark(c,px,yy,2+d*4,'#ffef9c')
      }
      else{c.fillStyle='#f6ffff';c.beginPath();c.arc(px,py,1+d*2,0,TAU);c.fill()}
    }
    c.globalAlpha=1;
  }

  function stitch(a,b,t,alpha=.74){
    if(!a||!b)return;
    const c=air;
    c.save();c.globalAlpha=alpha;c.strokeStyle='#ffdb81';c.lineWidth=1.9*k;
    c.shadowColor='#ec8c22';c.shadowBlur=7;c.setLineDash([4*k,6*k]);c.lineDashOffset=-t*18;
    c.beginPath();c.moveTo(a.x,a.y);
    c.quadraticCurveTo((a.x+b.x)/2+((b.y-a.y)*.14),(a.y+b.y)/2-14,b.x,b.y);
    c.stroke();c.restore();
  }
  function fly(ms,t){
    const f=model.flight;
    if(!f||!points[f.a]||!points[f.b])return;
    if(f.id!==flightId){flightId=f.id;tickAt=ms;elapsed=landedAt=0}
    // No teleport on a slow first GPU frame or after leaving this tab.
    elapsed+=clamp(ms-tickAt,0,92);
    tickAt=ms;
    const p=motion.matches?1:clamp(elapsed/(f.duration||2250));
    if(model.view!=='flight'){
      if(p<1)birds(f.a,f.b,p,t,true);
      else done(f.id);
      return;
    }
    const start={x:w/2,y:h/2},dest={...stopFor({i:f.b,at:f.at})};
    dest.y-=Math.min(33,points[f.b].width*.062);
    const dx=dest.x-start.x,dy=dest.y-start.y;
    const dir=dx<0?-1:1, bend=dir*clamp(.16*Math.abs(dy),18,78);
    const arc=s=>[start.x+dx*s+bend*4*s*(1-s),start.y+dy*s-clamp(h*.155,28,dest.y*.63)*4*s*(1-s)];
    const u=p<.12?0:(p-.12)/.88;
    const q=u*u*(3-2*u);
    const [x,y]=arc(q);
    const scale=(1-.785*q)*(1+.11*sin(Math.min(1,p/.30)*pi));
    const r=sin(q*pi);
    flyer.style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) perspective(850px) rotate('+((q-.42)*26*dir*r)+'deg) rotateY('+(23*r*dir)+'deg) scale('+scale+')';
    for(let j=1;j<=28;j++){
      const [tx,ty]=arc(clamp(q-j*.007));
      if(q>.03&&p<.99)spark(air,tx,ty+sin(j*4+9*t)*7*k,(1-j/30)*5*k,'#ffe8a0');
    }
    if(p>.08&&p<.94){
      const [bx,by]=arc(clamp(q+.10));
      bird(bx+dir*31*k,by-10*k,k*1.56,t*11,dir);
    }
    glow(air,x,y,78*k,78*k,'#ffda7969');
    if(p>.76){
      const z=(p-.76)/.24;
      air.save();air.globalAlpha=1-z;
      for(let j=0;j<18;j++){
        const a=j*TAU/18;
        spark(air,dest.x+cos(a)*z*72*k,dest.y+sin(a)*z*48*k,4*k,'#ffeb9f');
      }
      air.restore();
    }
    if(p>=1){
      if(!landedAt)landedAt=ms;
      if(motion.matches||ms-landedAt>=175)done(f.id);
    }
  }
  function frame(ms){
    if(disposed)return;
    raf=requestAnimationFrame(frame);
    if(!model||!w||!h||document.hidden)return;
    if(last>=0 && (motion.matches||ms-last<(model.view==='flight'?13:33)))return;
    last=ms;
    air.clearRect(0,0,w,h);
    const t=motion.matches?3:ms*.001;
    if(!points[0])return;
    {
      if(model.view==='guess')flyer.style.transform='translate('+w/2+'px,'+h/2+'px) translate(-50%,-50%)';
      if(model.inspect==null){
        if(model.view==='link')stitch(points[model.focus],points[model.pair],t);
        else if(model.view==='visit'&&model.focus!=null){
          const v=model.lands[model.focus].mark;
          stitch({x:w*.5,y:h*.5},v?stopFor({i:model.focus,at:v.at}):points[model.focus],t,.85);
        }else if(['map','end'].includes(model.view)) {
          for(const [a,b] of model.links)stitch(points[a],points[b],t,.40);
        }
        if(flat)birds(hub()>5?5:0,1,(t*.053)%1,t,false);
      }
    }
    for(const [i,p] of points.entries())if(p&&i!==hub())weather(p,model.lands[i].sky,t);
    fly(ms,t);
  }
  function reset(){needHome=true;update(model)}
  const onStrand=e=>{
    if(disposed||flat||model?.inspect==null||!engine)return;
    const target=(e.type==='pointerout'||e.type==='focusout')?e.relatedTarget:e.target;
    const card=Number(target?.closest?.('.clip')?.dataset?.page);
    if(card===hover)return;
    hover=Number.isFinite(card)?card:null;
    engine.showKeepsakes(model.lands,model.inspect,model.focus,hover);
  };
  let hover=null;
  const watch=new AbortController();
  for(const evt of ['pointerover','pointerout','focusin','focusout'])
    $('feature').addEventListener(evt,onStrand,{signal:watch.signal});
  const observer=new ResizeObserver(fit);
  observer.observe(root);
  canvas.addEventListener('webglcontextlost',fallback);
  raf=requestAnimationFrame(frame);
  return {update,hour,reset,dispose(){
    disposed=true;watch.abort();observer.disconnect();cancelAnimationFrame(raf);
    canvas.removeEventListener('webglcontextlost',fallback);
    engine?.dispose();
  }};
};
