// Handmade silhouettes for the shared valley builder. Coordinates are
// local to the village square. No names, quotes or card assignments live here.
window.makeTownSquare = function makeTownSquare(T, kit, home, animate, hour){
  const {mat,addM}=kit;
  const pi=Math.PI, tau=pi*2, sin=Math.sin,cos=Math.cos;
  const g=new T.Group();
  const group=(p,x=0,y=0,z=0)=>{
    const obj=new T.Group();obj.position.set(x,y,z);p.add(obj);return obj;
  };
  const box=(p,x,y,z,w,h,d,m)=>addM(p,new T.BoxGeometry(w,h,d),m,[x,y,z]);
  const drum=(p,x,y,z,r,b,h,m,n=16)=>addM(p,new T.CylinderGeometry(r,b,h,n),m,[x,y,z]);
  const ball=(p,x,y,z,r,m)=>addM(p,new T.SphereGeometry(1,12,8),m,[x,y,z],[0,0,0],r);
  const hoop=(p,x,y,z,r,t,m,len=tau)=>addM(p,new T.TorusGeometry(r,t,6,36,len),m,[x,y,z]);
  const pole=(p,a,b,r,m)=>{
    const v=new T.Vector3(...a),u=new T.Vector3(...b),delta=u.clone().sub(v);
    const beam=drum(p,0,0,0,r,r,delta.length(),m,7);
    beam.position.lerpVectors(v,u,.5);
    beam.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    return beam;
  };
  const cream=mat(0xffe4af), red=mat(0xbc362c), white=mat(0xfff5da);
  const wood=mat(0x7e4831), ink=mat(0x203849), turquoise=mat(0x16706e);
  const copper=mat(0xcf8034,{metalness:.29}), gold=mat(0xf2b449,{metalness:.25,emissive:0xfb9418,emissiveIntensity:.19});
  const lamp=mat(0xffdc7b,{emissive:0xff912b,emissiveIntensity:1.54});
  const light=kit.windowMat(.98);
  const lampRed=mat(0xd9391d,{emissive:0xff3d11,emissiveIntensity:.58});
  const pinwheel=(p,x,y,z,s)=>{
    const head=group(p,x,y,z);head.scale.setScalar(s);
    for(let i=0;i<4;i++){
      const arm=group(head);arm.rotation.z=i*pi/2;
      drum(arm,0,.125,0,0,.068,.25,gold,4);
    }
    ball(head,0,0,0,.055,lamp);
    return head;
  };
  const lineLights=(p,a,b,height,count,letters=false)=>{
    const at=x=>a.map((v,i)=>v+(b[i]-v)*x-(i===1?height*4*x*(1-x):0));
    for(let i=0;i<=count;i++){
      const [x,y,z]=at(i/count);
      if(i)pole(p,[x,y,z],at((i-1)/count),.009,wood);
      if(!i||i===count)continue;
      if(letters){
        const env=group(p,x,y-.066,z);env.rotation.z=sin(i*4)*.19;
        box(env,0,0,0,.161,.124,.015,white);
        for(const d of [-1,1])pole(env,[0,0,.009],[d*.08,.059,.009],.006,copper);
        ball(env,0,0,.018,.021,red);
        animate.push(t=>env.rotation.x=sin(t*2+i)*.24);
      }else{
        drum(p,x,y-.06,z,.043,.043,.12,gold,7);
        ball(p,x,y-.082,z,[.061,.081,.061],i%2?lampRed:lamp);
        drum(p,x,y-.16,z,.024,.024,.036,gold,6);
      }
    }
  };
  function postOffice(){
    const clock=group(g,-.08);
    box(clock,0,.65,0,.69,1.3,.63,red);
    for(const x of [-.343,.343])for(const z of [-.31,.31])box(clock,x,.63,z,.065,1.28,.065,cream);
    for(const [y,w,h,m] of [[.075,.87,.15,wood],[.20,.8,.08,cream],[.83,.79,.07,cream],[1.39,.81,.12,cream],[1.48,.89,.056,wood]])box(clock,0,y,0,w,h,w*.92,m);
    for(let i=0;i<4;i++){
      const side=group(clock);side.rotation.y=i*pi*.5;
      for(const x of [-.144,.144]){
        box(side,x,.514,.341,.18,.356,.035,ink);
        box(side,x,.518,.362,.121,.28,.01,light);
        box(side,x,.54,.38,.141,.022,.027,wood);
      }
      const dial=group(side,0,1.112,.345);
      hoop(dial,0,0,0,.228,.031,gold);
      drum(dial,0,0,0,.219,.219,.045,cream,24).rotation.x=pi/2;
      for(let j=0;j<12;j++) {
        const dot=group(dial);dot.rotation.z=j*pi/6;
        box(dot,0,.174,.028,.014,.032,.02,ink);
      }
      const hh=group(dial),mm=group(dial);
      box(hh,0,.051,.042,.029,.126,.022,ink);
      box(mm,0,.064,.063,.018,.16,.022,ink);
      animate.push(()=>{hh.rotation.z=-hour()*pi/6;mm.rotation.z=-hour()*tau});
    }
    drum(clock,0,1.68,0,.105,.64,.4,turquoise,4).rotation.y=pi/4;
    drum(clock,0,1.98,0,.073,.1,.29,gold,8);
    pinwheel(clock,0,2.15,0,.48);
    box(g,.48,.21,.33,.21,.42,.23,red);
    box(g,.48,.43,.33,.25,.05,.27,copper);
    box(g,.48,.32,.45,.146,.037,.02,ink);
    pole(g,[-.92,0,.39],[-.92,.94,.39],.024,wood);
    lineLights(g,[-.92,.94,.39],[-.29,1.27,.4],.1,4,true);
  }
  function lightHouse(){
    drum(g,0,.15,0,.56,.72,.30,ink,12);
    for(let i=0;i<6;i++){
      const r=.476-i*.04;
      drum(g,0,.433+.266*i,0,r-.04,r,.27,i%2?white:red,14);
      if(i%2)ball(g,0,.43+.266*i,r-.028,[.054,.087,.018],ink);
    }
    for(const [y,r,m] of [[1.91,.38,ink],[1.97,.46,wood],[2.32,.323,red]])drum(g,0,y,0,r,r,.06,m);
    hoop(g,0,2.115,0,.442,.018,gold).rotation.x=pi/2;
    for(let i=0;i<12;i++)pole(g,[sin(i*pi/6)*.44,1.98,cos(i*pi/6)*.44],[sin(i*pi/6)*.44,2.12,cos(i*pi/6)*.44],.012,ink);
    drum(g,0,2.16,0,.226,.226,.29,lamp);
    for(let i=0;i<6;i++)drum(g,sin(i*pi/3)*.23,2.16,cos(i*pi/3)*.23,.021,.021,.31,ink,6);
    drum(g,0,2.46,0,.053,.36,.26,red,12);
    pole(g,[0,2.54,0],[0,2.8,0],.021,ink);
    ball(g,0,2.8,0,.044,gold);
    const beam=group(g,0,2.16,0);
    const ray=addM(beam,new T.ConeGeometry(.55,3.7,24,1,true),new T.MeshBasicMaterial({
      color:0xffe5a4,blending:T.AdditiveBlending,transparent:true,opacity:.12,side:T.DoubleSide,depthWrite:false
    }),[1.92,0,0],[0,0,pi*.5]);ray.castShadow=false;
    animate.push(t=>{beam.rotation.y=t*.87;ray.material.opacity=.025+.081*Math.max(0,cos(hour()*pi/12))});
    for(let i=0;i<3;i++)ball(g,.58,.12,i*.21-.22,.13,red);
  }
  function summit(){
    const stone=mat(0x5c7b80,{flatShading:true});
    for(const [x,h,z] of [[-.6,1.25,-.08],[.49,1.47,-.09],[0,1.96,-.23]]){
      drum(g,x,h*.48,z,.04,.79,h,stone,6);
      drum(g,x,h*.826,z,0,.35,h*.408,white,6);
    }
    const stops=[[-1.17,1.63,.63],[1.37,1.14,.66]];
    for(const [x,y,z] of stops){
      for(const d of [-1,1])pole(g,[x+.085*d,0,z],[x,y,z],.038,ink);
      box(g,x,y,z,.084,.084,.52,red);
      ball(g,x,y+.077,z,.045,lamp);
    }
    for(const d of [-1,1]){
      const p=stops.map(([x,y,z])=>[x,y,z+d*.18]);
      pole(g,p[0],p[1],.012,ink);
      const car=group(g);
      drum(car,0,-.09,0,.014,.014,.20,ink);
      box(car,0,-.315,0,.34,.283,.25,red);
      box(car,0,-.283,0,.352,.145,.26,ink);
      box(car,0,-.289,.134,.25,.081,.013,light);
      box(car,0,-.178,0,.39,.061,.288,white);
      animate.push(t=>{
        const s=.5+sin(t*.42)*.485*d;
        car.position.set(...p[0].map((n,i)=>n+s*(p[1][i]-n)));
        car.rotation.z=.048*cos(t*1.5+d);
      });
    }
    const tent=kit.buildCampTent(.84,0xf3883d);tent.position.set(.28,0,.43);g.add(tent);
  }
  function supper(){
    box(g,0,.3,-.27,1.83,.6,1.05,wood);
    for(let level=0;level<2;level++){
      const y=.4+level*.61, r=1-level*.22;
      box(g,0,y,-.24,1.53*r,.66,1.02*r,red);
      for(let x=-2;x<=2;x++)box(g,x*.28*r,y+.012,-.224+.51*r,.186*r,.43,.04,light);
      for(const side of [-1,1]){
        box(g,side*.76*r,y,-.24,.083,.73,1*r,wood);
        for(let u=-1;u<=1;u++)box(g,side*.81*r,y,-.24+u*.281*r,.04,.39,.21,light);
        box(g,0,y+.406,-.24+side*.32*r,1.92*r,.117,.84*r,ink).rotation.x=side*.47;
        box(g,0,y+.228,-.24+side*.70*r,2*r,.082,.075,gold);
      }
      box(g,0,y+.604,-.24,2*r,.124,.14,red);
    }
    const pot=group(g,0,.22,.75);
    box(pot,0,-.04,0,1.54,.095,.48,cream);
    for(const x of [-.61,.61])box(pot,x,-.12,0,.08,.26,.32,wood);
    drum(pot,0,.098,0,.27,.19,.177,red);drum(pot,0,.187,0,.214,.223,.021,copper);
    for(const x of [-.49,.49])drum(pot,x,.04,0,.125,.083,.09,white);
    for(let i=0;i<8;i++){
      const steam=ball(pot,0,0,0,.02,cream);
      animate.push(t=>{
        const q=(t*.38+i*.125)%1;
        steam.position.set(.1*sin(q*7.5+i*.31),.232+q*.58,.08*sin(i));
        steam.scale.setScalar(.024+.028*sin(pi*q));
      });
    }
    for(const x of [-1,1])pole(g,[x,0,.78],[x,1.41,.78],.028,wood);
    lineLights(g,[-1,1.41,.78],[1,1.41,.78],.32,10);
    for(const x of [-1,1])ball(g,x,1.44,.78,.085,lampRed);
  }
  function orrery(){
    for(const [y,r,h,m] of [[.14,.8,.28,ink],[.292,.84,.058,gold],[.39,.62,.20,turquoise],[.53,.65,.1,ink],[.641,.32,.16,gold]])drum(g,0,y,0,r,r*1.07,h,m,16);
    for(let j=0;j<12;j++)ball(g,.675*sin(j*pi/6),.384,.675*cos(j*pi/6),.047,lamp);
    const sky=group(g,0,1.33,0);
    const blue=mat(0x154664,{metalness:.26});
    ball(sky,0,0,0,.49,blue);
    for(let i=0;i<4;i++){
      const arm=hoop(sky,0,0,0,.51,.009,copper);arm.rotation.y=i*pi/4;
    }
    for(let i=0;i<3;i++) {
      const orbit=group(sky);
      orbit.rotation.x=(i+1)*.63;
      const r=.65+i*.136;
      hoop(orbit,0,0,0,r,.027,gold);
      ball(orbit,0,r,0,.077+i*.012,i===0?red:lamp);
      animate.push(t=>orbit.rotation.z=i*1.2+t*(.26+.07*i)+hour()*pi/12);
    }
    sky.rotation.z=.41;
    pole(sky,[0,-.87,0],[0,1.04,0],.028,gold);
    pinwheel(sky,0,1.125,0,1.0);
    animate.push(t=>sky.rotation.y=t*.15);
    const finder=group(g,.87,.22,.68);
    for(const d of [-1,1])pole(finder,[.17*d,-.22,0],[0,.29,0],.033,wood);
    const scope=group(finder,0,.335);scope.rotation.z=-1.14;
    drum(scope,0,0,0,.115,.078,.61,copper);drum(scope,0,.3,0,.13,.13,.15,ink);
  }
  function conservatory(){
    box(g,0,.105,0,1.69,.21,1.33,wood);
    const canopy=mat(0x89e2c9,{roughness:.17,metalness:.25,transparent:true,opacity:.36,side:T.DoubleSide});
    addM(g,new T.CylinderGeometry(.77,.77,1.2,18,1,true,0,pi),canopy,[0,.72,0],[0,0,pi/2]);
    for(let i=-2;i<=2;i++){
      const z=i*.31;
      hoop(g,0,.72,z,.785,.039,turquoise,pi);
      for(const d of [-1,1])pole(g,[d*.78,.18,z],[d*.78,.73,z],.034,turquoise);
    }
    for(let i=0;i<=8;i++){
      const x=.782*cos(i*pi/8),y=.72+.782*sin(i*pi/8);
      pole(g,[x,y,-.679],[x,y,.679],.021,gold);
    }
    for(const d of [-1,1]){
      box(g,d*.45,.44,.65,.61,.48,.033,canopy);
      for(const x of [.18,.45])pole(g,[d*x,.17,.679],[d*x,.687+Math.sqrt(.6-x*x),.679],.028,turquoise);
    }
    box(g,0,.49,.65,.28,.56,.033,light);
    lineLights(g,[-.72,.89,.73],[.72,.89,.73],.22,6);
    const rose=mat(0xf37686),lemon=mat(0xf9c749);
    for(let j=0;j<18;j++){
      const x=(j%2?1:-1)*(.35+.52*Math.abs(cos(j*9)));
      const y=.26+.65*Math.abs(sin(j));
      const z=.05+.812*(j%8)/7;
      pole(g,[x,0,z],[x,y,z],.032,turquoise);
      ball(g,x,y,z,.113,[rose,lemon,white][j%3]);
    }
    pole(g,[0,1.49,0],[0,1.78,0],.034,copper);
    pinwheel(g,0,1.84,0,.58);
  }
  function windmill(){
    drum(g,0,.84,0,.365,.736,1.68,cream,12);
    drum(g,0,1.87,0,.036,.564,.56,red,12);
    drum(g,0,1.62,0,.519,.519,.118,wood,12);
    drum(g,0,.195,0,.717,.74,.39,wood,12);
    hoop(g,0,.75,0,.59,.061,copper).rotation.x=pi/2;
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      const window=group(g,.546*sin(a),.94,.546*cos(a));window.rotation.y=a;
      box(window,0,0,0,.126,.223,.062,ink);
      box(window,0,0,.036,.083,.172,.016,light);
    }
    const wheel=group(g,0,1.49,.64);
    for(let i=0;i<4;i++){
      const arm=group(wheel);arm.rotation.z=i*pi/2;
      box(arm,0,.665,0,.078,1.38,.072,wood);
      box(arm,.16,.921,-.016,.27,.849,.04,white);
      box(arm,.302,.935,.025,.034,.90,.044,copper);
      for(let j=0;j<6;j++)box(arm,.16,.487+.17*j,.028,.33,.027,.028,copper);
      box(arm,.16,1.311,.031,.29,.113,.029,red);
    }
    ball(wheel,0,0,.078,.125,gold);animate.push(t=>wheel.rotation.z=.55+t*.48);
    for(let i=0;i<6;i++)drum(g,-.72-.21*(i%3),.081+.163*Math.floor(i/3),.18,.096,.096,.75,wood,9).rotation.x=pi/2;
    const palette=group(g,.77,.22,.41);palette.rotation.x=.36;
    ball(palette,0,0,0,[.37,.276,.056],cream);
    for(let k=0;k<4;k++)ball(palette,cos(k)*.231,sin(k)*.143,.061,.058,[red,turquoise,copper,ink][k]);
  }
  function boatyard(){
    for(let j=0;j<11;j++)box(g,0,.08,(j-5)*.14,1.94,.13,.127,j%2?wood:copper);
    const ship=group(g,0,.29);
    ship.rotation.y=-.19;
    ball(ship,0,0,0,[.99,.26,.4],turquoise);
    box(ship,0,.12,0,1.72,.07,.62,gold);
    pole(ship,[0,0,0],[0,2.17,0],.043,wood);
    for(const side of [-1,1]){
      const a=new T.Shape();
      a.moveTo(.06*side,.28);a.lineTo(side*.92,.37);
      a.quadraticCurveTo(side*.36,1.16,side*.06,1.87);a.closePath();
      const sail=addM(ship,new T.ExtrudeGeometry(a,{depth:.032,bevelEnabled:false}),side<0?white:cream,[0,0,.04]);
      sail.rotation.y=.14*side;
    }
    box(ship,.18,2.04,.04,.4,.2,.06,red);
    hoop(ship,.44,.04,.384,.184,.047,white);
    for(const x of [-.85,.85]){
      drum(g,x,.36,.68,.053,.056,.72,wood,8);
      ball(g,x,.75,.68,.10,lamp);
    }
    animate.push(t=>ship.rotation.z=.04*sin(t*1.33));
  }
  function market(){
    const orange=mat(0xee7925);
    for(const side of [-1,1]){
      const wheel=group(g,side*.71,.31,.42);
      hoop(wheel,0,0,0,.28,.052,wood);
      for(let j=0;j<4;j++)box(wheel,0,0,0,.04,.55,.05,gold).rotation.z=j*pi/4;
      for(const z of [-.35,.34])pole(g,[.77*side,.21,z],[.77*side,1.42,z],.036,wood);
    }
    box(g,0,.51,0,1.9,.32,.84,turquoise);
    box(g,0,.71,0,2,.08,.91,gold);
    for(let j=-4;j<=4;j++){
      const x=j*.222,m=j%2?red:cream;
      for(const d of [-1,1])box(g,x,1.56,d*.32,.222,.09,.74,m).rotation.x=d*.36;
      ball(g,x,1.36,.66,[.111,.142,.04],m);
      for(let k=-1;k<=1;k++)ball(g,x,.826,.257*k,.121,k===0?gold:orange);
    }
    lineLights(g,[-.84,1.29,.41],[.84,1.29,.41],.13,6);
  }
  function balloon(){
    const sky=group(g,-.22,.93,-.06);
    for(let j=0;j<12;j++){
      const a=j*tau/12;
      ball(sky,.418*cos(a),1,.418*sin(a),[.267,.79,.267],[red,white,gold,white][j%4]);
    }
    drum(sky,0,.46,0,.426,.234,.4,turquoise);
    drum(sky,0,.25,0,.265,.265,.073,gold);
    ball(sky,0,.14,0,.115,lamp);
    box(sky,0,-.22,0,.48,.31,.48,wood);
    for(const x of [-.21,.21])for(const z of [-.21,.21])
      pole(sky,[x,-.14,z],[x,.31,z],.016,copper);
    const tent=kit.buildCampTent(.76,0xe8a437);tent.position.set(.55,0,.43);g.add(tent);
    animate.push(t=>{sky.position.y=.96+.13*sin(.92*t);sky.rotation.y=.17*t});
  }
  [postOffice,lightHouse,summit,supper,orrery,conservatory,windmill,boatyard,market,balloon][home]();
  return g;
};
