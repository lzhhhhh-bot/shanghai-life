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
 if(!id)return
 const first=scene.children.length,oldSeed=seed
 try{seed=id*9959;buildDistrict(id);flush();streetParts=scene.children.slice(first)}
 finally{seed=oldSeed}
}
function buildDistrict(id){
 const [name,type,shopName]=districts[id],modern=['mall','tower','tech','egg','expo'].includes(type)
 const old=type==='old',port=type==='port',factory=port||type==='works'||type==='air'
 const waterSide=['port','marsh','beach','tower','old'].includes(type)
 const accent=old?'#873425':factory?'#294658':pick(['#166762','#285178','#983f33','#344358'])
 const stone=pick([0xe1d4bd,0xdad9cf,0xdfc8ac]),b=box,c=cyl
 const text=(n,x,y,z,w,h,col=accent)=>sign(n,x,y,z,w,h,col,'#fff4d9')
 b(0x90aa74,0,-.41,-18,170,.55,140)
 b(0x59656a,0,-.079,7,144,.14,6.6)
 for(let i=-25;i<=25;i++)b(0xf4dfae,i*2.6,.002,7,1.36,.012,.082)
 for(let x of [-22,0,22])for(let j=0;j<10;j++)b(0xefece1,x,.003,4.22+j*.62,2.5,.014,.27)
 for(let z of [3.63,10.38])for(let i=-46;i<=46;i++)b(0xddd8c8,i,.018,z,.984,.1,.2)
 b(stone,0,-.088,15,120,.2,9)
 b(0xbeb9ad,0,-.14,-8.4,130,.24,24)
 for(let x=-35;x<=35;x++)for(let j=0;j<15;j++)
  b(pick([stone,stone,stone,0xd4cec2,0xd8d3c9]),x,.002,-10.94+j,.988,.041,.987)
 for(let j of [-1,1]){
  for(let x of [5,14,23,32]){
   tree(x*j,-12,1.27+rnd()*.69);lamp(j*x,-10.86)
   b(0x8e9189,x*j,.28,-11.81,2.22,.58,1.42)
   for(let k=-3;k<=3;k++)piece(leaf,k%2?0x497e52:0x77a65a,x*j+k*.3,.62,-11.52,.54,.59,.76)
  }
  for(let i=1;i<6;i++)tree(j*(i*5.8+1),14,1.4)
  for(let i=1;i<4;i++)lamp(j*(i*9.5-5.4),3.6)
 }
 for(let x of [-2.5,2.5]){
  for(let i=0;i<5;i++)b(0x946542,x,.47,-11.1+i*.115,2,.084,.095)
  for(let j of [-1,1])b(ink,x+.77*j,.25,-10.86,.095,.48,.52)
  for(let i=0;i<3;i++)b(0xa2754b,x,.66+.135*i,-11.15,2,.11,.1)
 }
 // Separate entry bays for workplaces, neighbourhood shops and housing.
 function frontage(x,title,col,floors,w=8.55){
  let h=4.45+floors*3.16,z=-11.64,wall=old?0xf7edda:factory?0x9cabb0:modern?0x869ea3:pick([0xb66649,0xcb9474,0xe0bc92])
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
 for(let j of [-1,1]){
  frontage(j*9.5,j<0?hubs[id].name:shopName,j<0?accent:'#a34c31',old?1:modern?3+id%3:2)
  frontage(j*18.5,j<0?'邻里便利店':name+'公寓',j<0?'#18715a':'#343f52',old?1:2+id%3)
  frontage(j*27.5,j<0?'小笼生煎':'鲜花铺','#6f503e',old?1:2)
  for(let x=34;x<70;x+=7)if(!waterSide)tower(j*x,-20-rnd()*7,5+rnd()*16,6,0xb4afa0)
 }
 if(waterSide){
  b(0x51a6af,0,-.098,-35,130,.052,36)
  for(let i=0;i<260;i++)b(0xbce5dc,rnd()*96-48,-.06,-18-rnd()*33,.4+rnd()*1.65,.022,.07)
  for(let i=-5;i<=5;i++)c(ink,i,.5,-15,.07,1,.07)
  b(cream,0,1.04,-15,11,.095,.108)
 }
 if(type==='egg'){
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
 // Roadside stop, set back from the camera's walking corridor.
 for(let j of [-1,1])c(ink,j*2.1,1.35,14.2,.09,2.7,.09)
 b(0x236154,0,2.73,14.2,4.6,.15,1.11)
 text(name+'站',0,2.32,14.3,3.96,.62,'#1c6158')
}

// The active district has its own interaction list. Never replace places:
// story destinations and delivery ids still belong to Chunfeng Lane.
function streetView(arrived=false){
 const id=S.loc
 swapStreet(id)
 if(arrived){
  hero.position.set(id?0:-8,.052,id?1.4:2.25)
  hero.rotation.y=0
 }
 path=[];keys={};release();near=-1;$('use').innerHTML=''
 for(let p of places)p.el.hidden=true
 for(let p of stops)p.el.remove()
 stops=[]
 if(id){
  hero.position.z=clamp(hero.position.z,-9.9,11.8)
  const [name,,shopName]=districts[id]
  let points=[[-9.5,-9.4,hubs[id].name,'job'],[9.5,-9.4,shopName,'event'],[-18.5,-9.4,'邻里便利店','food'],[18.5,-9.4,name+'公寓','housing'],[0,-9,'广场长椅','seat'],[-27.5,-9.4,'小笼生煎','meal'],[27.5,-9.4,'鲜花铺','flower'],[0,10.9,name+'站','map']]
  for(let [i,[x,z,title,key]] of points.entries()){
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
 closeBox();let {x,z}=stops[i];path=[[x,z,i]]
}
function districtTap(){
 const f=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),11.4),new T.Vector3())
 if(f&&f.y>0&&f.y<8){
  let i=stops.findIndex(p=>p.z<0&&Math.abs(p.x-f.x)<4.45)
  if(i>=0)return walkToStop(i)
 }
 const p=ray.ray.intersectPlane(plane,new T.Vector3())
 if(!p)return
 let i=stops.findIndex(s=>Math.hypot(s.x-p.x,s.z-p.z)<1.45)
 if(i>=0)return walkToStop(i)
 path=[[clamp(p.x,-28.5,28.5),clamp(p.z,-9.9,11.8)]]
}
function districtVisit(i){
 const p=stops[i];path=[]
 if(p.key==='job')return openPost(S.loc)
 if(p.key==='map')return mapUI()
 if(p.key==='housing')return homeHub()===S.loc?homeIn():assetsUI()
 if(p.key==='event')return modal(p.name,opt(districts[S.loc][3],once('local'+S.loc)?'今天来过了':'40 分钟 · 心情 +16','enjoyLocal()',once('local'+S.loc)))
 const actions={food:['粢饭团','¥8 · 饱腹 +38','action(1)'],seat:['坐下来歇会儿','20 分钟 · 精力 +12','action(4)'],meal:['排骨年糕','¥29 · 饱腹 +75','action(2)'],flower:['带一束鲜花','¥16 · 心情 +12','flowers()']}
 modal(p.name,opt(...actions[p.key]))
}
function flowers(){if(!pay(16,'花束'))return;advance(5,0,0,12);closeBox();notify('鲜花 · 心情 +12')}
function enjoyLocal(){
 let k='local'+S.loc;if(once(k))return
 mark(k);advance(40,0,0,16);closeBox();notify(districts[S.loc][2]+' · 心情 +16')
}
