const T=THREE,$=id=>document.getElementById(id),scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.1,185)
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
$('world').append(renderer.domElement)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
scene.fog=new T.FogExp2(0xffeed1,.009)
const hemi=new T.HemisphereLight(0xfff5df,0xb2acba,1.87),sun=new T.DirectionalLight(0xffe0af,2.3)
sun.position.set(-27,48,20);sun.castShadow=true
Object.assign(sun.shadow.camera,{top:36,bottom:-36,left:-42,right:42,near:.1,far:115});sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0003;sun.shadow.normalBias=.024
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
 let can=document.createElement('canvas');can.width=768;can.height=Math.ceil(768*h/w)
 let c=can.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,768,can.height);c.fillStyle=fg;c.font='bold '+Math.floor(Math.min(675/label.length,can.height*.72))+'px Microsoft YaHei,sans-serif';c.textBaseline='middle';c.textAlign='center';c.fillText(label,384,can.height*.51)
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
 let w=7.86,h=3+n*2.25,f=z+side*2.6
 blocks.push([x-4.13,x+4.13,z-2.86,z+2.86])
 box(wall,x,h/2,z,w,h,5.2);box(cream,x,h,z,w+.24,.25,5.4)
 for(let i=0;i<n;i++){
 let y=4.15+i*2.25
 box(cream,x,y-1.02,z,w+.1,.14,5.35)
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
 for(let j=0;j<14;j++){let col=j%2?accent:0xfff1cb
 box(col,x-3.38+j*.52,2.64,f+.43*side,.523,.13,1.12,0,0,null,side*.28);box(col,x-3.38+j*.52,2.39,f+.97*side,.523,.24,.08)}
 sign(name,x,3.1,f+.36*side,4.9,.78,accent,'#fff8db',side===1?0:Math.PI)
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
 let g=group(k*11-37,0,k%2?5.75:8.3),c=pick([0x30adad,0xf0cd6c,0xde553c,0xafd8cc,0x265579]);vehicles.push(g)
 box(c,0,.49,0,3.1,.63,1.46,0,0,g);box(ink,0,.95,0,1.94,.55,1.31,0,0,g)
 box(c,0,1.26,0,2,.13,1.37,0,0,g);box(cream,0,1.39,0,.53,.14,.48,0,0,g)
 for(let j of [-1,1]){box(c,0,.98,j*.675,.1,.58,.04,0,0,g);for(let i of [-1,1])piece(tube,0x242c32,i,.32,j*.71,.58,.14,.58,0,0,g,1.57)}
}
flush()
function human(x,z,coat,hair,style,skin=0xf4ba86){
 let g=group(x,.03,z);g.legs=[];g.arms=[]
 let shadow=new T.Mesh(new T.CircleGeometry(.52,16),new T.MeshBasicMaterial({color:0x352c24,transparent:true,opacity:.24,depthWrite:false}));shadow.rotation.x=-Math.PI/2;shadow.scale.y=.63;g.add(shadow)
 let hat=style%3
 for(let j of [-1,1]){
 let leg=box(0x293a54,j*.137,.33,0,.23,.54,.25,0,0,g);g.legs.push(leg);box(0xfff6db,0,-.235,.046,.24,.14,.38,0,0,leg).scale.set(1.06,.26,1.46)
 leg.children[0].position.set(0,-.44,.16)
 g.arms.push(box(coat,j*.343,.89,0,.16,.43,.27,0,j*.1,g))
 ell(skin,0,-.56,0,1.05,.41,.79,0,0,g.arms.at(-1))
 }
 box(coat,0,.85,0,.55,.63,.38,0,0,g);box(0x9a4c30,0,.88,-.233,.47,.47,.19,0,0,g)
 box(skin,0,1.42,0,.64,.58,.55,0,0,g)
 box(hair,0,1.71,-.02,.73,.24,.64,0,0,g);box(hair,0,1.49,-.24,.71,hat===1?.85:.39,.18,0,0,g)
 for(let j of [-1,1]){box(ink,j*.15,1.42,.28,.058,.093,.03,0,0,g);box(hair,j*.32,1.54,-.01,.09,.29,.52,0,0,g);box(0xe88266,j*.21,1.34,.284,.077,.035,.02,0,0,g)}
 box(hair,-.18,1.6,.28,.3,.14,.07,0,.2,g)
 if(!hat){cyl(0xffcc56,0,1.85,0,.83,.18,.83,0,0,g);box(0xffcc56,0,1.8,.34,.64,.068,.36,0,0,g)}
 if(hat===1)ell(hair,0,1.91,-.14,.41,.4,.41,0,0,g)
 return g
}
let hero=human(0,4,0xea5937,0x302129,0),coats=[0xe95331,0x1c8278,0x385694,0xd09e33,0x923d68]
function dress(s){scene.remove(hero);hero=human(s.x,s.z,coats[s.coat],s.style===1?0x51281b:0x292332,s.style);hero.scale.setScalar(1.08)}
for(let i=0;i<17;i++){let g=human(rnd()*56-28,pick([2.23,11.65,-9.2,-11.6]),pick(coats),pick([ink,0x634742,0x362d2a]),i);g.dir=i%2?1:-1;g.scale.setScalar(.78+rnd()*.16);walkers.push(g)}
function stride(g,x,z,t){
 let motion=x||z?Math.sin(t*10):0
 if(x||z)g.rotation.y=Math.atan2(x,z)
 for(let i=0;i<2;i++){let d=motion*(i?1:-1);g.legs[i].rotation.x=d*.58;g.arms[i].rotation.x=-d*.65}
 g.position.y=.05+Math.abs(motion)*.055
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
function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,1.55));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}
onresize=resize;resize()
function cityFrame(dt,t,playing){
 drops.visible=!!(playing&&rain())
 if(drops.visible){drops.position.set(hero.position.x,0,hero.position.z)
 let a=drizzle.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,(a.getY(i)+17-dt*13)%17);a.needsUpdate=true}
 for(let [i,g] of vehicles.entries()){let dir=i%2?1:-1;let gap=(hero.position.x-g.position.x)*dir;if(!playing||Math.abs(hero.position.z-g.position.z)>1.1||gap<1.8||gap>3.6)g.position.x+=dir*dt*3.1;if(Math.abs(g.position.x)>44)g.position.x=-dir*43.9}
 train.position.x+=dt*5.7;if(train.position.x>56)train.position.x=-78;for(let [i,g] of boats.entries()){g.position.x+=dt*(i%2?1:-1)*1.1;if(Math.abs(g.position.x)>46)g.position.x*= -.99;g.position.y=-.32+.042*Math.sin(t*2+i)}
 for(let g of walkers){g.position.x+=dt*g.dir*.92;if(Math.abs(g.position.x)>29)g.dir=-Math.sign(g.position.x);stride(g,g.dir,0,t+g.position.z)}
 let mobile=innerWidth<720
 if(!playing){
 camera.position.set(mobile?2:1+Math.sin(t*.15)*.65,mobile?8:10,mobile?23:23)
 camera.lookAt(mobile?4:-3, mobile?1.8:3,-12)
 }else{
 let {x,z}=hero.position
 camera.position.set(x, mobile?10:9,z+(mobile?15:14))
 let view=clamp((-z-5)/6,0,1);camera.lookAt(x,1.2+view*3.5,z-3.4-view*4)
 }
 mid.forEach(o=>o.visible=!playing||hero.position.z> -4.9);sky.position.copy(camera.position);camera.updateMatrixWorld();renderer.render(scene,camera)
}
