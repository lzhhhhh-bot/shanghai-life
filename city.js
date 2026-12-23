const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.1,185)
const smallGPU=matchMedia('(pointer: coarse)').matches||Math.min(innerWidth,innerHeight)<600
const renderer=new T.WebGLRenderer({antialias:!smallGPU,powerPreference:'high-performance'})
$('world').append(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
scene.fog=new T.FogExp2(0xffeed1,.009)
const hemi=new T.HemisphereLight(0xfff5df,0xb2acba,1.87),sun=new T.DirectionalLight(0xffe0af,2.3)
sun.position.set(-27,48,20);sun.castShadow=true
Object.assign(sun.shadow.camera,{top:36,bottom:-36,left:-42,right:42,near:.1,far:115});sun.shadow.mapSize.setScalar(smallGPU?1024:2048);sun.shadow.bias=-.0003;sun.shadow.normalBias=.024
scene.add(hemi,sun)
let seed=2357
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rnd()*a.length)],clamp=(a,l,h)=>Math.max(l,Math.min(h,a))
const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(.5,22,14),leaf=new T.DodecahedronGeometry(.5,0),tube=new T.CylinderGeometry(.5,.5,1,16),tip=new T.CylinderGeometry(.09,.5,1,16)
const batches=new Map(),obj=new T.Object3D(),mats={},staticMat=new T.MeshLambertMaterial()
function piece(geo,c,x,y,z,w,h,d,ry=0,rz=0,parent=null,rx=0){
 let a=obj
 if(parent){a=new T.Mesh(geo,mats[c]??=new T.MeshLambertMaterial({color:c}));parent.add(a)}
 a.position.set(x,y,z);a.rotation.set(rx,ry,rz);a.scale.set(w,h,d);a.updateMatrix()
 if(!parent){if(!batches.has(geo))batches.set(geo,[]);batches.get(geo).push([a.matrix.clone(),new T.Color(c)])}
 return a
}
const box=(...a)=>piece(cube,...a),ell=(...a)=>piece(sphere,...a),cyl=(...a)=>piece(tube,...a),cream=0xffe7b9,ink=0x253e49,glass=0x426679,red=0xbf4936
let splitting=false,mid=[];function flush(){
 for(let [geo,list] of batches){
 let o=new T.InstancedMesh(geo,staticMat,list.length)
 list.forEach(([m,c],i)=>{o.setMatrixAt(i,m);o.setColorAt(i,c)})
 o.castShadow=o.receiveShadow=true;scene.add(o);if(splitting)mid.push(o)}
 batches.clear();renderer.shadowMap.needsUpdate=true
}
function group(x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);scene.add(g);return g}
function sign(label,x,y,z,w,h,bg,fg,rot=0,parent=scene){
 let can=document.createElement('canvas');can.width=smallGPU?512:768;can.height=Math.ceil(can.width*h/w)
 let c=can.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,can.width,can.height);c.fillStyle=fg;c.font='bold '+Math.floor(Math.min(can.width*.88/label.length,can.height*.72))+'px Microsoft YaHei,sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(label,can.width/2,can.height*.51)
 let tex=new T.CanvasTexture(can);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.rotation.y=rot;m.position.set(x,y,z);parent.add(m);if(splitting)mid.push(m);return m
}
const sky=new T.Mesh(new T.SphereGeometry(153,32,20),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{zen:{value:new T.Color(0x57bbe3)},low:{value:new T.Color(0xffefce)}},vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 dir;uniform vec3 zen;uniform vec3 low;void main(){gl_FragColor=vec4(mix(low,zen,smoothstep(-0.09,0.29,normalize(dir).y)),1.);\n#include <colorspace_fragment>\n}'}))
scene.add(sky)
for(let i=0;i<32;i++){let x=rnd()*184-92,y=6+rnd()*25;for(let k=0;k<4;k++)ell(0xffffee,x+k*3,y+rnd(),-85,7+rnd()*6,1+rnd()*3,4)}
// Huangpu and the eastern skyline
box(0xc4b199,0,-1.05,8,120,2,46);box(0xe0d5be,0,-.14,-10.5,120,.32,9)
box(0x9bb7a7,0,-.9,-59,180,1,45)
let water=new T.Mesh(new T.PlaneGeometry(180,23),new T.MeshPhongMaterial({color:0x449ba4,shininess:55}));water.rotation.x=-Math.PI/2;water.position.set(0,-.52,-26);scene.add(water)
for(let i=0;i<560;i++)box(pick([0x76bfba,0x9dd2c5,0x4d9ca7,0xf6e1b2]),rnd()*108-54,-.504,-15-rnd()*21,.3+rnd()*2,.014,.025+rnd()*.08)
function tower(x,z,h,w,col){
 box(col,x,h/2,z,w,h,w)
 for(let y=.6;y<h;y+=.7)box(0x92b7c3,x,y,z,w+.035,.065,w+.035)
 for(let i=-1;i<=1;i++)box(0xb5cbd0,x+i*w*.42,h/2,z+w/2,.08,h,.07)
 box(0x627b8c,x,h+.28,z,w*.7,.6,w*.7)
}
for(let i=-20;i<21;i++)tower(i*4,-57-rnd()*24,3+rnd()*13,2+rnd()*2,pick([0x577c91,0x7c9aa8,0x799fb2,0x99a8b7]))
for(let i=-13;i<14;i++)tower(i*5,-42-rnd()*6,2+rnd()*4,3.5,pick([0x668698,0x7697a0,0x94a5ab]))
function pearl(x,z){
 for(let i=-1;i<=1;i++){cyl(0xd2d4c6,x+i*.47,9,z+i*.13,.39,17,.39);cyl(0xe3ddd1,x+i*1.6,2.35,z,.63,5.5,.63,0,i*.49)}
 for(let [y,d] of [[5,4.35],[15.3,3.25],[19.1,1.35]]){
 ell(0xcd315f,x,y,z,d,d,d);for(let k of [-1,0,1])cyl(k?0xf4ccd2:0x4c415c,x,y+k*d*.12,z,d*(k?.99:1.015),d*.065,d*(k?.99:1.015))}
 cyl(0xe8e4dc,x,18,z,.4,5,.4);cyl(0xa93853,x,21.1,z,.15,3.9,.15)
 for(let i=0;i<4;i++)cyl(cream,x,20+i*.7,z,.16,.33,.16)
}
pearl(6,-40)
for(let i=0;i<38;i++){let a=i*.032,d=4.1-i*.035;box(i%4?0x5694a7:0x84bec5,20,.31+i*.595,-48,d,.61,d*.8,a)}
for(let i=0;i<13;i++){let w=4-i*.25;box(0x658599,12,i*1.05+1,-48,w,2,w);box(0xc2d1d4,12,i*1.05+1.7,-48,w+.25,.2,w+.25)}
cyl(0x8ba3aa,12,15,-48,.2,5,.2)
box(0x457f9a,15,8,-43,3.3,16,2.5);for(let i of [-1,1])box(0x638fa4,15+i*1.42,17,-43,.53,3,2.5,0,-i*.14)
box(0x7da9b7,15,18.5,-43,3.9,.55,2.5)
const boats=[],vehicles=[],walkers=[],places=[],blocks=[]
const train=group(-14,1.55,-36)
box(0x9c9d8b,0,.62,-36,126,.27,1.8)
for(let x=-60;x<=60;x+=5)box(0x8b9184,x,-.03,-36,.4,1.38,1.2)
for(let i=0;i<6;i++){
 let x=i*4.15
 box(0xf3efe6,x,0,0,4,1.53,1.32,0,0,train)
 for(let k=-2;k<=2;k++)box(0x395162,x+k*.75,.15,.7,.57,.53,.06,0,0,train)
 box(0x43a970,x,-.32,.7,4,.17,.06,0,0,train)
}

for(let j=0;j<4;j++){
 let b=group(j*21-31,-.32,-18-j*4);boats.push(b)
 box(ink,0,0,0,4.3,.5,1.4,0,0,b);box(cream,0,.6,0,3.6,.8,1.3,0,0,b)
 for(let i=-3;i<=3;i++)box(glass,i*.47,.66,.66,.37,.42,.04,0,0,b)
 box(red,0,1,0,3.85,.12,1.55,0,0,b);box(cream,.5,1.24,0,1.65,.4,.9,0,0,b)
}
for(let i=-48;i<=48;i+=2)cyl(ink,i,.48,-14.6,.105,1,.105)
for(let y of [.35,.87])box(ink,0,y,-14.6,100,.055,.055)
for(let x=-30;x<31;x+=5)for(let z=-13;z<22;z+=3)box(0xb3aa97,x,0,z,.015,.025,3)
box(0x666c70,0,-.02,7,95,.055,6.5);box(0x666c70,0,-.02,-2,5,.055,12)
for(let x=-42;x<43;x+=4)box(0xffe4a0,x,.018,7,2,.015,.09)
for(let x of [-28,-4,4,28])for(let i=0;i<10;i++)box(0xf6eed7,x,.024,4.25+i*.61,1.9,.014,.28)
for(let z of [3.7,10.3])box(0xffe8cb,0,.03,z,100,.06,.18)
function tree(x,z,k=1){
 let y=2.35*k;cyl(0x795644,x,y/2,z,.22*k,y,.23*k)
 for(let i of [-1,1])cyl(0x73513e,x+i*.3,y*.85,z,.15,y*.62,.16,0,-i*.57)
 for(let j=0;j<11;j++){let r=(1+rnd()*1.2)*k;piece(leaf,pick([0x78a849,0x42835d,0x509053,0x98b847,0x347956]),x+(rnd()-.5)*1.9*k,y+rnd()*k,z+(rnd()-.5)*1.5*k,r,r*.95,r,rnd(),rnd())}
}
function lamp(x,z){cyl(ink,x,1.45,z,.093,2.9,.093);cyl(ink,x,.25,z,.24,.5,.24);ell(0xffefbd,x,3,z,.46,.62,.46);piece(tip,ink,x,3.36,z,.56,.26,.56)}
for(let x=-33;x<=33;x+=6){lamp(x,-13.3);if(Math.abs(x)>4)tree(x,-7,.86+rnd()*.32)
 for(let z of [15.6])if(Math.abs(x)>4)tree(x,z,.88+rnd()*.3)}
for(let i=0;i<11;i++){let x=i*6-30
 if(i===5)continue
 box(0x9b7357,x,.38,-12,2.1,.15,.56);box(0xab7653,x,.77,-12.25,2.1,.36,.12)
 for(let k of [-1,1])box(ink,x+k*.82,.23,-12,.09,.45,.48)}
function place(x,z,name,key,color,side=1){places.push({x,z,name,key,color,side})}
function shop(x,z,n,name,key,wall,accent,side=1){
 let w=7.86,h=3.75+n*3.06,f=z+side*2.6
 blocks.push([x-4.13,x+4.13,z-2.86,z+2.86])
 box(wall,x,h/2,z,w,h,5.2);box(cream,x,h,z,w+.24,.25,5.4)
 for(let i=0;i<n;i++){
 let y=5.22+i*3.06
 box(cream,x,y-1.45,z,w+.1,.14,5.35)
 for(let j of [-2.72,-.92,.92,2.72]){
 let u=x+j
 box(0xffe5c1,u,y,f,1.28,1.72,.24);box(glass,u,y,f+.15*side,1.09,1.54,.09)
 box(cream,u,y,f+.22*side,.075,1.56,.09);box(cream,u,y+.22,f+.22*side,1.14,.07,.08)
 box(cream,u,y-.88,f,1.52,.13,.66)
 if(rnd()<.38){box(0x89473c,u,y-.73,f+.28*side,1,.23,.19);for(let m=-2;m<=2;m++)piece(leaf,m%2?0x709644:0xe45e49,u+m*.2,y-.54,f+.29*side,.27,.27,.28)}
 }
 for(let a of [-1,1])for(let b of [-1.4,0,1.4])box(glass,x+a*w/2,y,z+b,.08,1.2,.94)
 }
 for(let j of [-3.7,-1.47,1.47,3.7])box(cream,x+j,1.35,f,.25,2.7,.24)
 for(let j of [-2.57,0,2.57]){box(ink,x+j,1.2,f,2.05,2.4,.1);box(0x73999a,x+j,1.27,f+.09*side,1.84,1.95,.12);box(ink,x+j,1.2,f+.16*side,.07,2.4,.12)}
 for(let j=0;j<14;j++){let col=n===2||j%2?accent:0xece2cf
 box(col,x-3.38+j*.52,2.83,f+.43*side,.523,.13,1.12,0,0,null,side*.28);box(col,x-3.38+j*.52,2.61,f+.97*side,.523,.24,.08)}
 sign(name,x,3.36,f+.36*side,4.9,.78,accent,'#fff8db',side===1?0:Math.PI)

 for(let t=0;t<h-.3;t+=.235)box(0x997157,x,t,f+.012*side,7.83,.009,.022)
 for(let j of [-1,1]){
  cyl(0x746962,x+3.79*j,h*.48,f+.11*side,.084,h*.96,.084)
  box(0xc5b9a6,x+2.56*j,.21,f+.17*side,2.12,.4,.16)
  box(0xc7a176,x+.129*j,1.08,f+.245*side,.032,.42,.045)
  for(let q=0;q<4;q++)box(0xd0dccc,x+2.57*j,1.86+q*.083,f+.177*side,1.79,.022,.025)
 }
 for(let i=0;i<n;i++){
  let y=4.08+i*3.06,u=x+(i%2?2.7:-2.7)
  box(0xcac6ba,u,y,f+.29*side,.79,.48,.4)
  piece(tube,0x605c53,u+.09,y,f+.5*side,.37,.04,.37,0,0,null,1.57)
  for(let q=-3;q<=3;q++)box(0xd6d0bd,u+.09,y+q*.045,f+.525*side,.375,.013,.02)
  if(i%2===0){
   box(0xbdb4a4,x,y-.02,f+.28*side,3.6,.16,1.24)
   for(let q=-9;q<=9;q++)box(ink,x+q*.19,y+.46,f+.85*side,.022,.91,.025)
   box(ink,x,y+.92,f+.85*side,3.5,.055,.055)
  }
 }
 if(n<3)for(let i of [-1,1])box(0x9c4936,x,h+.53,z+i*1.35,8.2,.16,2.96,0,0,null,i*.37)
 if(key){
 let pos=f+.45
 for(let j of [-1,1]){
 let a=x+3.52*j
 cyl(0xb95635,a,.24,pos,.51,.45,.51);for(let k=0;k<4;k++)piece(leaf,k%2?0x76a342:0x397950,a+(rnd()-.5)*.48,.67+rnd()*.48,pos,.53,.7,.51)
 }
 if(key==='food'||key==='home')for(let j of [-1,1]){ell(0xd72b20,x+j*1.44,1.95,pos+.36,.53,.64,.53);cyl(0xfca741,x+j*1.44,1.54,pos+.36,.08,.25,.08)}
 if(key==='cafe'||key==='food')for(let j of [-1,1]){let a=x+2.45*j;cyl(0x83573b,a,.44,1.69,.11,.85,.11);cyl(0xe3b876,a,.86,1.69,.88,.09,.88);cyl(cream,a,1,1.69,.17,.23,.17)
 for(let k of [-1,1]){cyl(0x894734,a+k*.69,.29,1.72,.28,.55,.28);cyl(0xd58b54,a+k*.69,.56,1.72,.44,.1,.44)}}
 if(key==='jobs'||key==='school'){for(let j of [-1,1])box(cream,x+1.39*j,1.2,f+.25,.4,2.4,.38)}
 if(key==='home'){for(let j of [-1,1])box(0x786658,x+1.12*j,1.25,f+.19,.23,2.5,.4);box(0x847264,x,2.4,f+.24,2.65,.18,.4)}
}
 if(key)place(x,f+1.15*side,name,key,accent,side)
}

for(let z of [3.54,10.46]){
 for(let i=-45;i<=45;i++)box(i%2?0xada99c:0xc2bbae,i,.036,z,.99,.13,.32)
 for(let x=-42;x<=42;x+=7){
  box(0x33434a,x,.033,z<7?3.98:10.02,.62,.025,.29)
  for(let i=-3;i<=3;i++)box(0x777978,x+i*.075,.049,z<7?3.98:10.02,.025,.012,.27)
 }
}
for(let x=-36;x<=36;x+=8){
 if(Math.abs(x)<6)continue
 tree(x,3.15,1.62)
 box(0x534638,x,.04,3.12,1.1,.09,.72)
}
for(let z of [1.3,1.96,2.62,3.28,10.88,11.54,12.2])box(0x978d7d,0,.016,z,88,.013,.013)
flush();splitting=true;const shops=[[-24,2,'梧桐公寓','flat',0xe5ac7f,'#9d483c'],[-16,3,'淮海人才社','jobs',0xe8c988,'#22576b'],[-8,2,'春风里 · 18弄','home',0xb6543d,'#8c3025'],[8,1,'弄堂咖啡','cafe',0xf4cb88,'#187466'],[16,2,'黄河路小馆','food',0xd48a5d,'#ba3926'],[24,3,'市民夜校','school',0xb2b78b,'#33658d']]
for(let [x,n,t,k,c,a] of shops)shop(x,-2,n,t,k,c,a)
for(let x of [-32,32,-40,40])shop(x,-2,2,'上海',null,0xce987a,'#8a4e35')
flush();splitting=false;for(let x of [-28,-20,-12,-4,4,12,20,28])shop(x,29,1+Math.floor(rnd()*3),'里弄',null,pick([0xc57d59,0xb79069,0xbb865e]),'#614640',-1)
place(-19,-11,'乍浦路桥','photo');place(-8,-10,'梧桐小园','park');place(0,-12,'两元轮渡','ferry');place(11,-10,'北外滩集市','market');place(22,-11,'滨江驿站','run')
for(let i of [-2,2]){cyl(0xe0d7bd,i,1.56,-13.7,.3,3.2,.3);box(red,i,2.4,-13.7,.31,.31,.31)}
sign('上海轮渡  FERRY',0,3.05,-13.65,4.5,.76,'#186682','#fffbe7')
for(let j=0;j<3;j++){
 let x=8+j*3,c=[red,0xe7ae3d,0x338678][j]
 for(let k of [-1,1])cyl(ink,x+k,1,-13,.08,2,.08)
 box(c,x,2.08,-13,2.7,.22,1.95);box(0xcc944f,x,.51,-13,2.3,.95,1.14)
 for(let k=0;k<8;k++)ell(pick([0xff8d31,0xbf4232,0x879d38]),x+rnd()*2-1,1,-13+rnd()*.9-.45,.32,.35,.32)
}
for(let k=0;k<8;k++){
 let g=group(k*11-37,0,k%2?5.39:8.61),c=pick([0x30adad,0xf0cd6c,0xde553c,0xafd8cc,0x265579]);g.scale.set(1.39,1.09,1.19);vehicles.push(g)
 box(c,0,.49,0,3.1,.63,1.46,0,0,g);box(ink,0,.95,0,1.94,.55,1.31,0,0,g)
 box(c,0,1.26,0,2,.13,1.37,0,0,g);box(cream,0,1.39,0,.53,.14,.48,0,0,g)
 for(let j of [-1,1]){box(c,0,.98,j*.675,.1,.58,.04,0,0,g);for(let i of [-1,1])piece(tube,0x242c32,i,.32,j*.71,.58,.14,.58,0,0,g,1.57)}
}
flush()
// Articulated figure in metres. Bake coloured facets once per rigid joint.
const facet=new T.IcosahedronGeometry(1,1),rough=new T.IcosahedronGeometry(1,0),cut=new T.CylinderGeometry(.85,1,1,9,1),cloth=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.93})
function human(x,z,coat,hair,style,skin=0xeeb28d){
 let g=group(x,.03,z),hat=[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16][style]??2,pants=[0x243447,0x53434a,0x293840,0x79614d][style%4],shoe=0xede7d8
 const backpack=[0,6,12,16].includes(hat),skirt=[1,4,6,9,12,15].includes(hat),smart=[2,3,5,14].includes(hat)
 if([9,11,15].includes(hat))hair=0xaea59c
 if(smart){pants=0x252938;shoe=0x472e27}
 if(hat===7||hat===13)coat=hat===7?0xed7624:0xe1ae29
 if(hat===10)coat=0x396477
 g.legs=[];g.arms=[]
 g.scale.set([1,.89,1.03,.92,1.01,1.12,.88,1.08,1.2,.95,1.2,1.06,.84,1.09,1.06,1.14,.89][hat], [1,.95,1.04,1.01,.9,1.07,.91,.96,1,.92,1.02,.94,.86,1.06,1.02,.95,1.01][hat],1)

 let shadow=new T.Mesh(new T.CircleGeometry(.36,20),new T.MeshBasicMaterial({color:0x282326,transparent:true,opacity:.28,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.y=.62;g.add(shadow)
 function joint(parent,x,y,z,draw){
  let v=[],c=[],part=new T.Group();part.position.set(x,y,z);parent.add(part)
  function add(color,a,b,d,w,h,l,rz=0,rx=0,geo=facet){
   let vec=new T.Vector3(),col=new T.Color(color),scale=new T.Vector3(w,h,l),rotation=new T.Quaternion().setFromEuler(new T.Euler(rx,0,rz))
   for(let i=0;i<(geo.index||geo.attributes.position).count;i++){
    vec.fromBufferAttribute(geo.attributes.position,geo.index?geo.index.getX(i):i).multiply(scale).applyQuaternion(rotation)
    v.push(vec.x+a,vec.y+b,vec.z+d);c.push(col.r,col.g,col.b)
   }
  }
  draw(add)
  let geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals()
  part.add(new T.Mesh(geo,cloth));return part
 }
 let body=g.body=joint(g,0,.86,0,a=>{
  a(pants,0,.008,0,.177,.116,.13);a(coat,0,.29,0,.21,.56,.147,0,Math.PI,cut)
  a(coat,0,.515,0,.246,.099,.157);a(skin,0,.61,0,.076,.12,.076)
  a(0xffecd5,0,.465,.135,.079,.129,.016)
  if(skirt)a(hat===6?pants:coat,0,-.135,0,.265,hat===4||hat===15?.71:.43,.201,0,0,cut)
  if(smart){a(hat===2?0x80202e:0x234c69,0,.38,.163,.028,.163,.015);a(coat,0,.092,0,.213,.34,.157,0,0,cut)}
  if([1,4,9,11].includes(hat)){a(hat===4?0xf8c157:0x8b2930,0,.578,0,.21,.076,.198);a(0x8b2930,.09,.395,.167,.058,.21,.031,.2)}
  if([7,13].includes(hat))for(let y of [.19,.4])a(0xfff084,0,y,0,.21,.064,.156,0,0,cut)
  if([4,6,10,16].includes(hat)){a(0x65422a,0,.35,.158,.021,.339,.015,.71);a(0xb17745,.182,.13,.104,.116,.13,.102)}
  if(backpack){a(0x412e2b,0,.313,-.178,.205,.265,.103)
  a(0x875235,0,.285,-.227,.183,.191,.082);a(0xbf8352,0,.242,-.3,.135,.087,.024)}
  for(let j of [-1,1]){
   if(backpack)a(0x493633,.149*j,.42,0,.031,.204,.17,j*.07)
   a(coat,.083*j,.492,.14,.04,.133,.029,-j*.48,0,rough)
   if(smart||backpack)a(0x493633,.138*j,.225,.111,.012,.102,.014,-j*.29)
  }
  for(let i=0;i<4;i++)a(0xe3b473,0,.1+i*.081,.15,.012,.012,.009,0,0,rough)
 })
 g.head=joint(body,0,.767,.015,a=>{
  a(skin,0,0,0,.158,.189,.155);a(skin,0,-.067,.038,.133,.116,.126)
  a(hair,0,.067,-.034,.174,.17,.17);a(hair,0,-.019,-.091,.152,.125,.1)
  for(let j of [-1,1]){
   a(skin,j*.149,-.025,0,.03,.045,.029);a(hair,j*.137,.055,.026,.032,.098,.086)
   a(0x292327,j*.063,-.012,.147,.017,.023,.012);a(hair,j*.064,.027,.146,.04,.008,.01,j*.08)
   a(0xd4876d,j*.086,-.048,.135,.024,.009,.009)
   if(hat===1)a(0xffce68,j*.158,-.071,.014,.013,.022,.013)
  }
  a(0xd18b69,0,-.043,.162,.018,.026,.021,0,0,rough);a(0x863c31,0,-.099,.158,.032,.006,.008)
  if(hat)for(let i=0;i<6;i++)a(hair,(i-2.5)*.045,.133-.01*i,.123,.042,.089,.055,-.64,0,rough)
  if(!hat){a(0xf1ad38,0,.131,-.006,.197,.144,.198);a(0xe29521,0,.1,.17,.167,.018,.139,0,.11);a(shoe,0,.17,.17,.035,.034,.009)}
  if([4,6,12,15].includes(hat)){
   a(hair,0,-.06,-.124,.194,hat===4?.291:.179,.123)
   for(let j of [-1,1])a(hair,j*.148,-.054,.019,.04,.182,.097)
  }
  if([3,5,9,11,14].includes(hat)){
   for(let j of [-1,1]){a(0x292433,j*.069,-.009,.158,.061,.048,.012);a(hat===5?0x30445c:0xbda995,j*.069,-.009,.168,.051,.038,.006)}
   a(0x28222a,0,0,.165,.022,.008,.009)
  }
  if(hat===5||hat===11)a(hair,0,-.126,.081,.109,.061,.064)
  if(hat===7||hat===13){a(0xffb32a,0,.167,0,.204,.167,.211);a(0xfda313,0,.097,.03,.24,.024,.247)}
  if(hat===8||hat===16){a(coat,0,.14,0,.21,.17,.21);a(0x302932,0,.098,.081,.198,.033,.178)}
  if(hat===4||hat===9){a(0xe9ba7e,0,.177,0,.195,.117,.198);a(0xe9ba7e,0,.136,0,.288,.019,.293)}
  if(hat===10||hat===14)for(let j=-2;j<=2;j++)a(hair,j*.055,.196,.018,.077,.102,.134,j*.24)
  if(hat===1){a(hair,0,.225,-.102,.112,.109,.105);a(coat,0,.158,-.081,.102,.031,.1)}
 })
 for(let j of [-1,1]){
  let leg=joint(g,.097*j,.863,0,a=>{a(pants,0,-.184,0,.105,.389,.116,0,Math.PI,cut);a(pants,0,-.36,0,.081,.089,.081)})
  leg.knee=joint(leg,0,-.364,0,a=>{
   a(pants,0,-.182,0,.085,.362,.086,0,Math.PI,cut);a(shoe,0,-.374,0,.069,.061,.066)
   a(shoe,0,-.425,.046,.083,.063,.151);a(0x3d4041,0,-.465,.045,.085,.025,.152);a(coat,0,-.415,.073,.086,.014,.025)
  });g.legs.push(leg)
  let arm=joint(body,j*.219,.505,0,a=>{
   a(coat,0,-.115,0,.079,.196,.097);a(coat,0,-.24,0,.069,.084,.083)
   a(coat,0,-.357,.055,.064,.25,.069,0,Math.PI-.43,cut);a(shoe,0,-.468,.112,.061,.024,.063)
   a(skin,0,-.534,.14,.053,.081,.058);a(skin,-j*.04,-.51,.166,.021,.043,.023)
   if(j===1&&[2,3,5,9,14,15].includes(hat)){
    a(0x57362a,.024,-.63,.138,.042,.088,.099)
    a(smart?0x403732:0xd7aa76,.043,-.824,.14,.146,.36,.45,0,0,cube)
    a(0xc79850,.117,-.751,.14,.011,.063,.079,0,0,cube)
   }
  });arm.rotation.z=j*.095;g.arms.push(arm)
 }
 return g
}

let hero=human(0,4,0xea5937,0x302129,0),coats=[0xe95331,0x1c8278,0x385694,0xd09e33,0x923d68]
function dress(s){
 scene.remove(hero)
 // Each joint owns its baked geometry. Only cloth is shared with other actors.
 hero.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material!==cloth)m.material.dispose()}})
 hero=human(s.x,s.z,coats[s.coat],s.style===1?0x51281b:0x292332,s.style)
 hero.scale.multiplyScalar(1.02)
}
for(let i=0;i<17;i++){let g=human(rnd()*56-28,pick([2.23,11.65,-9.2,-11.6]),pick(coats),pick([ink,0x634742,0x362d2a]),i,pick([0xe3a479,0xf5c8a6,0xc58a62,0xf2b991]));g.dir=i%2?1:-1;g.scale.multiplyScalar(.98+rnd()*.04);walkers.push(g)}
function stride(g,x,z,t){
 let motion=x||z?Math.sin(t*9):0
 if(x||z)g.rotation.y=Math.atan2(x,z)
 for(let i=0;i<2;i++){let d=motion*(i?1:-1);g.legs[i].rotation.x=d*.46-.09*Math.abs(motion);g.legs[i].knee.rotation.x=Math.max(0,d)*.55;g.arms[i].rotation.x=-d*.42;g.body.rotation.y=-motion*.095;g.head.rotation.y=motion*.07}
 g.position.y=.052+Math.abs(motion)*.032
}
const drizzle=new T.BufferGeometry(),rainfall=[]
for(let i=0;i<1100;i++)rainfall.push(54*rnd()-27,rnd()*17,32*rnd()-16)
drizzle.setAttribute('position',new T.Float32BufferAttribute(rainfall,3))
const drops=new T.Points(drizzle,new T.PointsMaterial({color:0xe8faff,size:.07,transparent:true,opacity:.63}))
scene.add(drops)
let weather=-1
function light(hour){
 let n=hour>=18||hour<6?2:hour>=16?1:0
 let wet=!!(active&&rain());if(n+(wet?3:0)===weather)return
 weather=n+(wet?3:0);hemi.intensity=[1.87,1.46,.84][n];sun.intensity=[2.3,2.1,.42][n]
 sun.color.set([0xffe0af,0xff9755,0x96beff][n])
 scene.fog.color.set([0xffeed1,0xffb779,0x343861][n])
 sky.material.uniforms.low.value.copy(scene.fog.color);sky.material.uniforms.zen.value.set([0x57bbe3,0xe18467,0x121a41][n])
 if(wet){sun.intensity*=.4;sky.material.uniforms.zen.value.set(0x6e94a3);scene.fog.color.set(0xa5b7bd)}
 water.material.color.set([0x449ba4,0x698a97,0x214670][n])
}
let viewRevision=0
function resize(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
 // Limit fill cost independently of CSS size so DOM text stays native-resolution.
 const ratio=Math.min(devicePixelRatio,smallGPU?1.35:1.55,Math.sqrt((smallGPU?1050000:2400000)/(w*h)))
 if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio)
 renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();viewRevision++
}
renderer.domElement.addEventListener('webglcontextrestored',()=>{viewRevision++;renderer.shadowMap.needsUpdate=true})
onresize=resize;resize()
function cityFrame(dt,t,playing){
 drops.visible=!!(playing&&rain())
 if(drops.visible){drops.position.set(hero.position.x,0,hero.position.z)
 let a=drizzle.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,(a.getY(i)+17-dt*13)%17);a.needsUpdate=true}
 if(streetId)streetUpdate(dt,t);else{
 for(let [i,g] of vehicles.entries()){let dir=i%2?1:-1;let gap=(hero.position.x-g.position.x)*dir;if(!playing||Math.abs(hero.position.z-g.position.z)>1.1||gap<2.35||gap>4.15)g.position.x+=dir*dt*3.1;if(Math.abs(g.position.x)>44)g.position.x=-dir*43.9}
 train.position.x+=dt*5.7;if(train.position.x>56)train.position.x=-78;for(let [i,g] of boats.entries()){g.position.x+=dt*(i%2?1:-1)*1.1;if(Math.abs(g.position.x)>46)g.position.x*= -.99;g.position.y=-.32+.042*Math.sin(t*2+i)}
 for(let g of walkers){g.oldZ??=g.position.z;g.position.z=streetId&&g.oldZ<0?(g.oldZ< -10?-7.6:-4.6):g.oldZ;g.position.x+=dt*g.dir*.92;if(Math.abs(g.position.x)>29)g.dir=-Math.sign(g.position.x);stride(g,g.dir,0,t+g.position.z)}}
 let mobile=innerWidth<720
 if(!playing){
 camera.position.set(mobile?2:1+Math.sin(t*.15)*.65,mobile?8:10,mobile?23:23)
 camera.lookAt(mobile?4:-3, mobile?1.8:3,-12)
 }else{
 let {x,z}=hero.position
 if(streetId){
   camera.position.set(x,mobile?6.7:5.7,z+(mobile?13:11));camera.lookAt(x,2.18,z-4.5)
  }else{
 camera.position.set(x, mobile?5.6:4.75,z+(mobile?9.1:7.7))
 let view=clamp((-z-5)/6,0,1);camera.lookAt(x,1.44+view*2.3,z-1.55-view*4)}
 }
 for(let [i,g] of walkers.entries())g.visible=!playing||(streetId?!!walkRoutes[i]&&g.position.z<hero.position.z+8&&Math.abs(g.position.x-hero.position.x)<Math.min(30,(14+hero.position.z-g.position.z)*camera.aspect*.55):Math.abs(g.position.x-hero.position.x)<21);mid.forEach(o=>o.visible=!streetId&&(!playing||hero.position.z> -4.9));sky.position.copy(camera.position);camera.updateMatrixWorld();renderer.render(scene,camera)
}
