// Miniatures of the printed cloches. The brass plinth, glass and contents are
// geometry, so they keep their perspective as the table turns. All opaque
// parts are baked into one coloured buffer per piece, plus one glass draw.
window.makeKeepsake=function makeKeepsake(T,kind){
  const PI=Math.PI,TAU=2*PI,sin=Math.sin,cos=Math.cos;
  const cream=0xffe5ac,red=0xdc3220,rose=0xf37c83,ink=0x163045,blue=0x266cc5;
  const gold=0xffb030,light=0xffe869,bronze=0xad521c,white=0xfffcf1,teal=0x09857f;
  const leaf=0x69b343,dark=0x16432e,wood=0x723121,sky=0x75eaf7,grape=0x7858ab;
  const g=new T.Group(),part=new T.Object3D(),colors=new Map();
  const points=[],normal=[],rgb=[],indices=[];
  function add(geo,c,x,y,z,turn=0,sx=1,sy=1,sz=1,align=null){
    part.position.set(x,y,z);
    part.scale.set(sx,sy,sz);
    if(align)part.quaternion.copy(align);
    else if(Array.isArray(turn))part.rotation.set(...turn);
    else part.rotation.set(0,0,turn);
    part.updateMatrix();geo.applyMatrix4(part.matrix);
    const p=geo.attributes.position,n=geo.attributes.normal,offset=points.length/3;
    if(!colors.has(c))colors.set(c,new T.Color(c));
    const color=colors.get(c);
    for(let i=0;i<p.count;i++){
      points.push(p.getX(i),p.getY(i),p.getZ(i));
      normal.push(n.getX(i),n.getY(i),n.getZ(i));
      rgb.push(color.r,color.g,color.b);
    }
    for(let j=0;j<(geo.index?.count||p.count);j++)indices.push(offset+(geo.index?geo.index.getX(j):j));
    geo.dispose();
  }
  const cube=(x,y,z,w,h,d,c,t=0)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,t);
  const ball=(x,y,z,r,c,ys=1,zs=1,t=0)=>add(new T.SphereGeometry(r,10,7),c,x,y,z,t,1,ys,zs);
  const drum=(x,y,z,r,h,c,r2=r,t=0,n=16)=>add(new T.CylinderGeometry(r,r2,h,n),c,x,y,z,t);
  const hoop=(x,y,z,r,thick,c,t=0,sy=1,arc=TAU)=>add(new T.TorusGeometry(r,thick,6,22,arc),c,x,y,z,t,1,sy,1);
  function rod(a,b,r,c){
    const d=new T.Vector3(...b).sub(new T.Vector3(...a));
    const mid=a.map((v,i)=>(v+b[i])*.5);
    const geo=new T.CylinderGeometry(r,r,d.length(),7);
    add(geo,c,...mid,0,1,1,1,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));
  }
  const sides=[-1,1];
  const front=[PI/2,0,0];
  function radial(count,draw,phase=0){
    for(let i=0;i<count;i++){
      const a=TAU*i/count+phase;
      draw(cos(a),sin(a),a,i);
    }
  }
  function glint(x,y,z,r,c){
    ball(x,y,z,r*.27,c,3.9,.66);ball(x,y,z,r,c,.2,.15);
  }
  function bloom(x,y,z,r,c){
    radial(5,(u,v)=>ball(x+u*r*.64,y+v*r*.64,z,r*.47,c,.9,.73));
    ball(x,y,z+r*.27,r*.41,gold);
  }
  function wheels(y,w,r){
    for(const d of sides){
      drum(d*w,y,1.85,r,1,ink,r,front);drum(d*w,y,2.39,r*.5,.16,cream,r*.5,front);
    }
  }
  // Floor at y=0. A four-point seal and a brass loop recall the card back.
  drum(0,-.55,0,5.1,1.14,bronze,4.78,0,32);
  drum(0,-1,0,5.35,.36,gold,5.21,0,32);
  drum(0,-.04,0,5.2,.34,gold,5.33,0,32);
  drum(0,.04,0,4.82,.21,wood,4.82,0,32);
  drum(0,-.46,5.06,1.08,.57,red,1.03,front);
  glint(0,-.46,5.38,.79,light);
  hoop(0,9.26,0,.81,.18,gold);
  drum(0,8.65,0,1.08,.47,gold,1.3);
  switch(kind){
    case 'train':
      cube(0,1.83,0,7.12,1.24,3.3,red);wheels(1,2.21,.94);
      cube(-1.87,3.96,0,2.87,3.67,2.93,teal);cube(-1.84,4.43,1.58,1.95,1.79,.37,cream);
      cube(-1.9,5.82,0,3.42,.58,3.55,red);
      drum(1.18,2.93,0,1.42,3.96,ink,1.42,PI/2);
      drum(1.92,4.72,0,.78,1.75,bronze,.53);
      ball(1.91,6.16,0,.68,white);ball(.79,6.84,0,.46,cream);break;
    case 'cat':
      cube(0,1.66,0,6.12,3,3.61,bronze);cube(0,1.77,0,.59,3.11,3.75,cream);
      ball(0,4.39,0,2.12,gold,.89);
      for(const d of sides){
        drum(d*1.4,5.94,0,0,2.04,gold,1.03,.24*d,4);
        ball(d*.89,4.66,1.91,.24,ink);ball(d*1.41,3.15,1.72,.57,white);
      }
      ball(0,4.01,2.05,.27,rose);break;
    case 'bench':
      for(const d of sides)cube(d*2.57,2,0,.32,4.11,1.22,teal);
      for(let i=0;i<3;i++)cube(0,1.92+i*1.13,-.56,7.27,.94,.29,bronze);
      cube(0,1.81,.6,7.26,.47,2.46,bronze);bloom(-2.3,4.56,.4,.88,rose);break;
    case 'kite':
      cube(0,4.98,0,3.46,3.46,.36,red,PI/4);glint(0,5,.31,1.87,light);
      rod([0,2.61,0],[1.82,.2,.12],.11,gold);
      for(let j=0;j<3;j++)cube(.49+j*.58,2.04-j*.72,.21,1.3,.33,.18,[teal,blue,rose][j],-.3);break;
    case 'letter':
      cube(0,3.04,0,6.66,4.54,.99,white);
      for(const d of sides)rod([0,2.82,.57],[d*3.27,5.16,.57],.15,bronze);
      ball(0,2.89,.84,.89,red);glint(0,2.89,1.66,.57,light);break;
    default:throw Error('Unknown miniature');
  }
  const geometry=new T.BufferGeometry();
  for(const [name,a] of [['position',points],['normal',normal],['color',rgb]])
    geometry.setAttribute(name,new T.Float32BufferAttribute(a,3));
  geometry.setIndex(indices);
  const solid=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.53,metalness:.025,side:T.DoubleSide}));
  // Let the painted objects retain some of their colour after sunset.
  solid.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.31;');
  };
  g.add(solid);
  const curve=[new T.Vector2(4.83,.11),new T.Vector2(4.8,3.71)];
  for(let i=1;i<=12;i++){
    const p=i*PI/24;
    curve.push(new T.Vector2(4.8*cos(p),3.71+4.83*sin(p)));
  }
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 v;
      void main(){ v=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader:`varying vec3 v;
      void main(){
        vec3 n=normalize(v);
        float edge=pow(1.-clamp(n.z,0.,1.),2.7);
        float shine=pow(max(0.,dot(n,normalize(vec3(-.69,.41,.56)))),53.);
        float strip=pow(max(0.,dot(normalize(n.xz),normalize(vec2(-.85,.53)))),80.)*smoothstep(-.48,.4,n.y);
        gl_FragColor=vec4(mix(vec3(.88,1.,1.),vec3(1.,.86,.57),edge),min(.85,.045+.71*edge+.74*shine+.37*strip));
      }`
  });
  g.add(new T.Mesh(new T.LatheGeometry(curve,32),glass));
  for(const child of g.children){child.scale.setScalar(.087);child.position.y=-.235}
  return g;
};
