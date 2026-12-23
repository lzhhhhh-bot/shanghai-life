// All destination ids are stable save keys. Keep the original lane's geometry
// and share the camera, light, people, cars and weather with each new street.
const originalStreet=scene.children.filter(o=>![sky,sun,hemi,hero,drops,...vehicles,...walkers].includes(o))
const districts=[null,
 ['衡山路','lane','老唱片店','淘一张爵士唱片'],
 ['南京西路','mall','时装橱窗','看一场街头走秀'],
 ['四川北路','lane','老照相馆','学洗一张黑白相片'],
 ['张江','tech','创客工坊','试飞模型飞机'],
 ['豫园','old','九曲茶馆','听一段评弹'],
 ['中山公园','park','露天画廊','画一张速写'],
 ['虹桥','expo','展览大厅','逛设计展'],
 ['陆家嘴','tower','滨江观景台','拍浦江天际线'],
 ['徐家汇','park','花鸟集','给小盆栽换土'],
 ['五角场','egg','大学路书店','听一场校园乐队排练'],
 ['漕河泾','tech','放映厅','看一部学生短片'],
 ['临港','port','海风长廊','吹吹海风'],
 ['嘉定','works','汽车展厅','试坐老爷车'],
 ['松江','campus','校园书屋','旁听一节课'],
 ['吴淞','port','渡口','看轮船靠岸'],
 ['朱家角','old','水巷茶楼','跟着船娘学唱小调'],
 ['南桥','works','南桥早市','尝一口新出炉的塌饼'],
 ['金山','beach','海边小摊','沿着海滩捡贝壳'],
 ['莘庄','tech','梅园','认认梅花品种'],
 ['桃浦','park','艺术仓库','逛海报展'],
 ['浦东机场','air','观机平台','拍客机起飞'],
 ['崇明东滩','marsh','湿地木屋','用望远镜观鸟'],
 ['高行','lane','老街面馆','跟师傅学拌葱油面'],
 ['金桥','tech','碧云花园','逛周末手作市集'],
 ['曹路','campus','学生剧场','看一折学生排的沪剧'],
 ['三林','old','舞龙社','跟龙队练一次走位'],
 ['周浦','mall','小上海步行街','逛夜市猜灯谜'],
 ['浦江镇','marsh','郊野花园','走一圈林间栈道']]
let streetId=0,streetParts=[],stops=[]
function swapStreet(id){
 if(streetId===id)return
 for(let m of streetParts){
  scene.remove(m)
  if(m.isInstancedMesh)m.dispose()
  else if(m.material?.map){m.material.map.dispose();m.material.dispose();m.geometry.dispose()}
 }
 streetParts=[];streetId=id
 for(let m of originalStreet)m.visible=!id
 renderer.shadowMap.needsUpdate=true
 if(!id){resetPeople();return}
 const first=scene.children.length,oldSeed=seed
 try{seed=id*9959;buildDistrict(id);flush();streetParts=scene.children.slice(first)}
 finally{seed=oldSeed}
}
function buildDistrict(id){
 const [name,type,shopName]=districts[id],modern=['mall','tower','tech','egg','expo'].includes(type)
 const old=type==='old',port=type==='port',factory=port||type==='works'||type==='air'
 const waterSide=['port','marsh','beach','tower','old'].includes(type)
 const accent=old?'#873425':factory?'#294658':pick(['#166762','#285178','#983f33','#344358'])
 const woodTint=0x875037
 const [pts,road,trail]=precincts[id]
 blocksPlan=Array.from({length:8},(_,i)=>pts.slice(i*2,i*2+2))
 trafficLine=road;occluders=[];streetObstacles=[]
 const green=['park','marsh','campus','tech'].includes(type),stone=old?0xb5b1a4:green?0xd0c8ad:0xd3cdbe,b=box,c=cyl
 const text=(n,x,y,z,w,h,col=accent)=>sign(n,x,y,z,w,h,col,'#fff4d9')
 b(type==='beach'?0xe6cb99:green?0x96b872:stone,0,-.175,-16,192,.3,154)
 if(!green&&type!=='beach'){
  for(let i=-35;i<=35;i++)b(0xaba899,i*1.7,-.021,0,.018,.012,74)
  for(let i=-44;i<=44;i++)b(0xaba899,0,-.02,i*.88,123,.011,.018)
 }
 const paved=old?0x928f8a:type==='marsh'?0xb88758:0xe3d5bb
 polyline(trail,5.4,.001,paved)
 for(let [x,z] of blocksPlan){
  const [u,v]=trail.reduce((best,val,k)=>k%2||Math.hypot(best[0]-x,best[1]-z)<Math.hypot(val-x,trail[k+1]-z)?best:[val,trail[k+1]],[1000,1000])
  segment(x,z,u,v,3.4,-.004,paved)
  b(paved,x,.003,z,10,.028,3.1)
 }
 if(road.length){
  polyline(road,10,.019,0xe6e3ce);polyline(road,8.7,.039,0x535d64)
  for(let i=2;i<road.length;i+=2){
   let [x,z,u,v]=road.slice(i-2,i+2),a=Math.atan2(z-v,u-x)
   for(let d=0;d<Math.hypot(u-x,v-z);d+=2.8)b(0xffdf90,x+d*Math.cos(a),.058,z-d*Math.sin(a),1.45,.009,.092,a)
   if(u-x>12)for(let k=-5;k<=5;k++)b(0xf5efdf,(x+u)/2+k*.71*Math.sin(a),.06,(z+v)/2+k*.71*Math.cos(a),2.3,.01,.36,a)
  }
 }
 if(hasCanal(id)){
  b(type==='marsh'?0x669ca2:0x4a989c,0,.043,11,154,.04,7.45)
  for(let k=0;k<370;k++)b(0x8ebfbc,rnd()*115-57,.071,7.6+rnd()*6.8,.2+rnd(),.01,.041)
  for(let z of [7.2,14.8])for(let x=-56;x<56;x+=2)if(bridges(id).every(u=>Math.abs(x-u)>3)){
   b(0x928778,x,.135,z,2,.22,.35)
   if(type==='marsh'){for(let k=0;k<6;k++)b(0xb59552,x+rnd(),.42,z,.047,.65+rnd(),.045,0,rnd()*.4);continue}
   b(old?0x84513a:ink,x,.57,z,.115,.94,.11)
   for(let y of [.44,.97])b(old?0x97462c:cream,x,y,z,2.06,.087,.085)
  }
  for(let u of bridges(id)){
   for(let k=-11;k<=11;k++)b(old?0xd8ceba:0xb98a59,u,.083,11+k*.36,4.6,.093,.35)
   for(let side of [-1,1])for(let k=-4;k<=4;k++){
    let h=old?1.22-.034*k*k:.77
    b(old?0x8c3828:woodTint,u+side*2.21,h/2,11+k,.133,h,.14)
    b(old?0xb44728:woodTint,u+side*2.21,h,11+k,.17,.13,1.04,0,0,null,old?.068*k:0)
   }
  }
 }
 // Offices and shops each have their own occlusion group and collision footprint.

 function frontage(x,title,col,floors,w=8.55,z=-11.64){
  let h=4.45+floors*3.16,wall=old?0xf7edda:factory?0x9cabb0:modern?0x869ea3:pick([0xb66649,0xcb9474,0xe0bc92])
  b(wall,x,h/2,z-4.1,w,h,8.2)
  for(let i=0;i<floors;i++){
   let y=5.95+i*3.16
   b(cream,x,y-1.58,z,w+.1,.14,.37)
   for(let k=-2;k<=2;k++){
    let u=x+k*w/5
    b(old?0x503b33:0x365165,u,y,z+.072,w/5-.13,2.36,.17)
    b(pick([0x638d9c,0x89a8ac,0x9bb5b9]),u,y,z+.166,w/5-.24,2.21,.04)
    b(ink,u,y+.49,z+.213,w/5-.13,.054,.05)
    if(old||!modern)b(old?0x573329:cream,u,y,z+.21,.058,2.22,.056)
   }
  }
  for(let side of [-1,1]){
   const u=x+side*w*.5
   for(let level=0;level<floors;level++)for(let off of [-1.6,-4,-6.4]){
    let y=5.94+level*3.16
    b(cream,u,y,z+off,.15,1.94,1.54)
    b(glass,u+side*.092,y,z+off,.06,1.77,1.37)
    b(ink,u+side*.135,y+.32,z+off,.062,.075,1.41)
   }
   b(ink,u,1.51,z-4,.15,2.74,1.95)
  }
  if(old){
   for(let j of [-1,1])b(0x344048,x,h+.69,z-4.1+j*2.32,w+.53,.31,5.13,0,0,null,j*.32)
   for(let j of [-1,1]){ell(0xd83019,x+j*3,2.51,z+.59,.62,.88,.62);c(goldColor,x+j*3,2,z+.59,.12,.35,.12)}
  }else b(0xc7cac3,x,h,z-4.1,w+.16,.26,8.58)
  for(let j=-3;j<=3;j++){
   let u=x+j*w/7
   b(ink,u,1.51,z+.1,w/7-.03,3,.17)
   b(j===0?0x2a404a:0x6d9193,u,1.62,z+.2,w/7-.115,2.67,.06)
   b(cream,u,2.51,z+.24,w/7,.048,.04)
   if(j)b(0xd2c7b1,u,.26,z+.26,w/7,.5,.16)
  }
  b(col,x,3.55,z+.22,w,.98,.46);text(title,x,3.55,z+.46,Math.min(w-.3,6.7),.88,col)
  b(old?0x3b4141:cream,x,3.02,z+.48,w+.12,.12,1.34)
  for(let j of [-1,1])b(goldColor,x+j*.2,1.13,z+.29,.039,.48,.12)
 }
 const goldColor=0xf6be5d
 for(let i of [0,1,2,3,5,6]){
  let [x,z]=blocksPlan[i],w=i===0?10:i===3?9:7.6
  let title=[hubs[id].name,shopName,'邻里便利店',name+'公寓','',localEats[id][0],'鲜花铺'][i]
  let palette=[accent,'#96452f','#17755e','#364757',null,'#a0392b','#834862']
  let floors=old?1:i===3?4:i===0?modern?5:2:factory||green?1:2
  bundle(x,z-5.6,w+1,9,()=>{
   frontage(x,title,palette[i],floors,w,z-1.6)
   if(i===1||i===5||i===6){
    for(let k=-6;k<=6;k++)b(k%2?palette[i]:cream,x+k*w/13,2.76,z-.82,w/13,.15,1.45,0,0,null,.24)
    for(let side of [-1,1]){b(0x895831,x+side*2.65,.34,z-.44,.59,.64,.59)
     for(let q=0;q<8;q++)piece(leaf,i===6?pick([0xf0a954,0xe85450,0xef9480]):0x40764e,x+side*2.65+rnd()*.48-.24,.75+rnd()*.35,z-.5+rnd()*.32,.29,.29,.22)}
   }
  })
  obstacle(x,z-5.6,w,8)
 }
 let [sx,sz]=blocksPlan[4]
 for(let k=0;k<4;k++)b(woodTint,sx,.55,sz-1.2+k*.12,2.4,.11,.113)
 for(let j of [-1,1])b(ink,sx+j*.92,.31,sz-1,.14,.6,.52)
 b(woodTint,sx,.92,sz-1.22,2.4,.29,.08)
 obstacle(sx,sz-1,2.4,.47)
 let [tx,tz]=blocksPlan[7]
 bundle(tx,tz-1.4,5,1.2,()=>{
  for(let j of [-1,1])c(ink,tx+j*2,1.32,tz-1.3,.097,2.64,.1)
  b(0x286664,tx,2.77,tz-1.33,4.52,.16,1.22)
  text(name+'站',tx,2.27,tz-1.19,3.98,.62,'#1c6158')
 })
 for(let side of [-1,1]){
  for(let k=0;k<10;k++){
   if(!green&&!waterSide)tower(side*(62+rnd()*3),k*8-40,5+rnd()*(modern?31:9),6.85,modern?0x7a94a6:0xc39072)
   else tree(side*(57+rnd()*3),k*8-40,1.5+rnd())
  }
 }
 // Avoid entrances, bridge ramps and traffic lanes when planting.
 const clear=(x,z)=>canStand(x,z)&&(!hasCanal(id)||Math.abs(z-11)>5)&&blocksPlan.every(([a,b])=>Math.hypot(x-a,z-b)>4)&&!road.some((v,i)=>i%2===0&&i>=2&&x>=road[i-2]&&x<=v&&Math.abs(z-road[i-1]-(x-road[i-2])*(road[i+1]-road[i-1])/(v-road[i-2]))<5.45)
 for(let n=0;n<(green?123:66);n++){
  let x=Math.round(rnd()*106-53),z=Math.round(rnd()*58-29)
  if(!clear(x,z)||Math.abs(x)<8&&z<12)continue
  if(id===18){piece(tip,pick([0xff8052,0xe5cb61,0x419ea6]),x,2,z,2.2,.62,2.2);c(woodTint,x,1,z,.06,2,.06);continue}
  if(n%4===0){lamp(x,z);continue}
  bundle(x,z,3,3,()=>{
   if(id===19||id===28){c(woodTint,x,1.38,z,.21,2.7,.22);for(let k=0;k<14;k++)piece(leaf,pick([0xdb7d84,0xfbb6bb,0xffddca]),x+rnd()*2-1,2.8+rnd(),z+rnd()*2-1,1.38,1.25,1.38)}
   else tree(x,z,1.12+rnd()*.74)
   b(green?0x819d52:0x938777,x,.063,z,1.35,.16,1.35)
  })
  obstacle(x,z,.44,.44)
 }


 flush();let far=scene.children.length
  if(waterSide){
  b(0x51a6af,0,.021,-35,130,.052,36)
  for(let i=0;i<260;i++)b(0xbce5dc,rnd()*96-48,.057,-18-rnd()*33,.4+rnd()*1.65,.022,.07)
  for(let i=-56;i<=56;i+=2)c(ink,i,.5,-15,.07,1,.07)
  b(cream,0,1.04,-15,114,.095,.108)
 }
 if([7,9,14,21,25].includes(id)){}else if(type==='egg'){
  // The illuminated oval around the elevated roadway at Wujiaochang.
  b(0x737678,0,5.74,-26,105,1.3,7)
  for(let j of [-1,1]){
   b(0xceccc5,0,6.54,-26+j*3.45,110,.84,.3)
   b(0x455664,0,7.23,-26+j*3.45,110,.09,.1)
   for(let i=0;i<5;i++)b(0xbab7aa,j*(4.5+i*10),2.7,-26,1.16,5.4,3)
  }
  let colors=[0x2453a0,0x1663bb,0x2c95d6,0x22bec9,0x63c2b0,0xdde178,0xffae42,0xf47941,0xe2515b,0x923b87]
  ell(0x344c64,0,6.9,-25,18.1,8.3,9.3)
  for(let i=-13;i<=13;i++){
   let r=Math.sqrt(1-(i/14)**2)
   for(let j=0;j<50;j++){
    let a=j*Math.PI/25
    b(colors[Math.floor((i+13)/2+j*.18)%10],9.18*r*Math.sin(a),6.88+i*.3,-25+4.75*r*Math.cos(a),1.13*r,.255,.139,a)
   }
  }
  for(let j of [-1,1]){
   b(0xbab7aa,j*3.6,1.75,-24,1.12,3.5,2)
   b(0x416071,j*3.6,.22,-24,1.8,.44,2.65)
  }
  text('五 角 场    WUJIAOCHANG',0,1.16,-14.9,6.32,.95,'#174664')
  for(let a=0;a<3;a++)b(0xe2dfcf,0,.085+a*.14,-13.9-a*.33,8-a*.4,.18,.52)
 }else if(type==='tower')pearl(-1,-54)
 else if(factory){
  for(let j of [-1,1]){
   for(let i=0;i<4;i++)b([0x397c88,0xcc623c,0xdfaa52][i%3],j*(3+Math.floor(i/2)*5),1.23+(i%2)*2.42,-29,4.96,2.38,2.7)
   b(0xdd8337,j*6,6,-34,.96,12,1.4);b(0xf0aa41,j*6,11.9,-34,13,.6,1.26)
   b(ink,j*1.5,9,-34,.08,5.6,.08)
  }
 }else if(type==='old'){
  for(let i=0;i<4;i++){
   let w=7-i*.89
   b(0xa44329,0,1.5+i*2.69,-31,w-1,2.8,w-1)
   for(let k=-2;k<=2;k++)b(goldColor,k*w/6,1.55+i*2.69,-31+w/2-.43,.47,1.25,.17)
   for(let j of [-1,1])b(0x38454a,0,3.22+i*2.69,-31+j*w*.25,w+1.4,.37,w*.64,0,0,null,j*.37)
  }
 }else if(['tech','expo','mall'].includes(type)){
  for(let i=0;i<3;i++){
   b(0x336781,0,2+i*3.6,-29,18,3.5,12)
   for(let j=-9;j<=9;j++)b(0xbad4d6,j,2+i*3.6,-22.91,.09,3.5,.18)
   b(cream,0,3.8+i*3.6,-29,20,.37,13)
  }
  text(name+'   '+(type==='expo'?'EXPO':type==='mall'?'PLAZA':'PARK'),0,5.35,-22.7,7.55,1.33)
 }else{
  for(let j of [-1,1])for(let x=2;x<15;x+=2)tree(j*x,-17-rnd()*3,1.6+rnd())
  if(type==='marsh'||type==='beach'){
   for(let i=0;i<8;i++){let x=i*10-36;c(0xf6f2df,x,6.4,-48,.33,13,.4);for(let a=0;a<3;a++){let r=a*2.094+i;b(0xf5eed9,x+Math.sin(r)*2.65,13+Math.cos(r)*2.65,-48,.22,5.34,.2,0,-r)}}
  }
 }
 if(!['marsh','beach'].includes(type))for(let j=-10;j<=10;j++)tower(j*7.7,-56-rnd()*12,(modern?16:4)+rnd()*(modern?24:10),5+rnd()*2,pick([0x6b8797,0x9aabae,0x708d91]))

 flush();for(let part of scene.children.slice(far))part.position.z-=17
 for(let side of [-1,1]){
  for(let j=0;j<5;j++){
   let x=side*(16+j*9),z=-33.4
   if(old||id===1||id===3||id===23||id===27){
    frontage(x,['弄堂茶馆','南货铺','书局','布庄','小吃店'][j],old?'#653525':'#334d49',old?1:2,8.94,z)
   }else if(!waterSide&&!green&&id!==7&&id!==21){
    tower(x,z-6,7+(id*3+j*5)%14,8.65,pick([0x839fa8,0xae9881,0x7399a4]))
   }
   if(id!==21)tree(x+side*2.3,z+1.1,1.5)
  }
 }
 landmark(id);seedRoutes()
}
// The active district has its own interaction list. Never replace places:
// story destinations and delivery ids still belong to Chunfeng Lane.
function streetView(arrived=false){
 clearEncounter()
 const id=S.loc
 swapStreet(id)
 if(arrived){
  hero.position.set(id?0:-8,.052,id?(hasCanal(id)?18:1.4):2.25)
  hero.rotation.y=0
 }
 path=[];keys={};release();near=-1;$('use').innerHTML=''
 for(let p of places)p.el.hidden=true
 for(let p of stops)p.el.remove()
 stops=[]
 if(id){
  if(!canStand(hero.position.x,hero.position.z)){let [u,v]=worldCell(validCell(hero.position.x,hero.position.z));hero.position.set(u,.052,v)}
  const [name,,shopName]=districts[id]
  let points=[[-9.5,-9.4,hubs[id].name,'job'],[9.5,-9.4,shopName,'event'],[-18.5,-9.4,'邻里便利店','food'],[18.5,-9.4,name+'公寓','housing'],[0,-9,'广场长椅','seat'],[-27.5,-9.4,'小笼生煎','meal'],[27.5,-9.4,'鲜花铺','flower'],[0,10.9,name+'站','map']]
  for(let [i,[,,title,key]] of points.entries()){let [x,z]=blocksPlan[i];if(i===5)title=localEats[id][0]
   let el=document.createElement('button');el.hidden=true;el.className='mark';el.innerText=title;el.onclick=()=>walkToStop(i)
   $('markers').append(el);stops.push({x,z,name:title,key,el})
  }
 }
 $('area').hidden=!id
 if(id)$('area').textContent=districts[id][0]+' · 附近 ›'
 hud()
}
function streetGuide(){
 modal(districts[S.loc][0]+' · 步行',stops.map((p,i)=>opt(p.name,Math.ceil(Math.hypot(p.x-hero.position.x,p.z-hero.position.z))+' 米 · '+['面试或打卡','街区活动','买饭团','住房','歇脚','吃点热的','买花','换乘'][i],'walkToStop('+i+')')).join(''))
}
function walkToStop(i){
 closeBox();let {x,z}=stops[i];planWalk(x,z,i)
}
function districtTap(){
 let best=Infinity,hit=-1
 for(let [i,s] of stops.entries()){
  if(s.key==='seat'||s.z>hero.position.z+1)continue
  let p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),1.4-s.z),new T.Vector3())
  if(p&&p.y>0&&p.y<5&&Math.abs(p.x-s.x)<3.8&&hero.position.z-s.z<best){hit=i;best=hero.position.z-s.z}
 }
 if(hit>=0)return walkToStop(hit)
 const p=ray.ray.intersectPlane(plane,new T.Vector3())
 if(!p)return
 let i=stops.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<1.45)
 if(i>=0)return walkToStop(i)
 planWalk(clamp(p.x,-54,54),clamp(p.z,-30,30))
}
function districtVisit(i){
 const p=stops[i];path=[]
 if(p.key==='meal'||p.key==='food')return eatery(p.key);if(p.key==='seat'||p.key==='event')return pastimes(p.key);if(p.key==='job')return openPost(S.loc)
 if(p.key==='map')return mapUI()
 if(p.key==='housing')return homeHub()===S.loc?homeIn():assetsUI()
 const actions={flower:['带一束鲜花','¥16 · 心情 +12','flowers()']}
 modal(p.name,opt(...actions[p.key]))
}
function flowers(){if(!pay(16,'花束'))return;advance(5,0,0,12);closeBox();notify('鲜花 · 心情 +12')}
function enjoyLocal(){let k='local'+S.loc;if(once(k))return;mark(k);advance(40,0,0,16);closeBox();notify(districts[S.loc][2]+' · 心情 +16')}
