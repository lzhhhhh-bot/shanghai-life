// Local metres: office, activity, convenience shop, residence, seat, diner,
// florist, transit stop; then the arterial and pedestrian polylines.
// Building coordinates refer to doorsteps, not centres.
const precincts=[null,
 [[-12,-6,14,-17,-34,7,29,-22,4,0,38,17,-45,-21,-8,18],[-64,21,-28,14,4,3,60,-13],[-43,-25,-20,-15,-8,2,-7,31]],
 [[9,-10,-15,-10,29,-12,-39,18,-5,1,-31,-8,44,20,21,5],[-65,6,66,6],[-22,-31,-22,31]],
 [[-10,-10,17,-4,40,8,-32,-21,3,-1,-38,9,27,24,-13,15],[-65,-15,-9,3,22,9,64,21],[12,-34,9,-13,0,5,-22,29]],
 [[16,-6,-14,-18,39,-18,-40,13,-9,2,32,18,-23,19,6,24],[-60,21,-31,27,7,28,40,25,62,12],[-48,1,-19,1,-3,9,18,6,54,-7]],
 [[-13,-9,15,-5,-40,4,37,-18,-6,1,27,26,-25,26,3,26],[],[-50,8,-27,8,-9,1,10,1,22,12,52,12]],
 [[-22,-4,10,-17,41,6,-38,21,6,3,-31,-22,25,16,-15,24],[-64,23,-25,28,0,28,45,23,64,12],[-44,-29,-26,-12,-8,5,9,9,32,22]],
 [[-17,-4,17,-4,34,12,-34,12,0,6,-44,-15,44,-15,0,25],[-62,22,62,22],[-49,-26,0,9,49,-26]],
 [[-16,-14,17,-7,36,-21,-39,4,-6,4,34,22,-28,22,5,22],[-60,18,-24,9,0,6,24,9,60,18],[-4,-31,1,-6,7,31]],
 [[19,-12,-14,-7,-36,-20,32,22,5,0,-34,12,41,-7,-12,23],[-63,5,11,5,64,15],[10,-31,8,5,-8,31]],
 [[-15,-7,14,-13,-33,-16,40,-2,3,-5,-36,20,27,19,-5,23],[-64,14,-21,10,0,6,24,8,65,14],[-3,-30,0,6,20,32]],
 [[-11,-10,23,-19,-41,-5,-30,23,4,2,39,18,12,19,-19,9],[-60,10,0,10,27,5,63,-7],[-22,-31,-21,30]],
 [[-21,-13,12,-15,36,-4,-33,17,-1,-5,24,21,-46,-5,7,20],[-58,3,-30,9,0,12,30,9,58,3],[-48,-21,-20,-6,0,0,20,-6,49,-21]],
 [[19,-10,-16,-9,-40,-15,37,17,1,1,-28,21,45,-13,-6,17],[-64,-3,-21,7,17,7,60,0],[2,-28,2,29]],
 [[-18,-16,16,-16,35,2,-36,3,-7,-3,30,23,-21,21,0,26],[-65,11,65,11],[0,-32,0,33]],
 [[-9,-17,26,-12,-35,-9,43,13,9,0,-28,22,15,24,-11,11],[-63,1,0,6,65,6],[-45,26,-4,19,29,1,45,-23]],
 [[-20,-5,22,-7,40,25,-43,4,-6,3,-21,21,37,-22,9,25],[],[-51,13,-31,10,-19,4,4,4,20,0,55,0]],
 [[-19,-7,14,-8,28,19,-44,-21,-5,1,-32,17,40,-11,8,17],[-60,7,60,7],[3,-32,3,32]],
 [[23,-9,-13,-12,44,11,-33,22,5,-5,-39,-7,12,24,0,15],[-60,15,-4,10,41,19,64,19],[-53,2,-26,-3,5,1,49,-2]],
 [[-16,-4,21,-18,43,6,-38,3,-4,4,34,22,-27,24,8,23],[-65,16,64,16],[-8,-31,-5,-14,8,0,8,30]],
 [[14,-15,-15,-6,-38,11,36,-17,0,0,26,22,-43,-21,-8,22],[-64,26,-10,27,64,15],[-42,-3,-24,6,-2,7,21,-3,45,-3]],
 [[-19,-12,21,-12,41,17,-42,19,8,-2,-28,16,42,-13,1,16],[-65,6,65,6],[-48,-3,50,-3]],
 [[-24,-6,19,-12,-42,26,41,26,-6,2,36,-7,-16,26,6,25],[],[-54,18,-30,7,-12,6,0,0,17,-1,31,9,54,13]],
 [[14,-7,-19,-18,-34,8,33,13,-3,0,45,-18,-10,23,13,19],[-61,20,0,7,60,-8],[-26,-30,-16,6,2,23]],
 [[-16,-15,15,-4,-40,15,38,-22,-3,-4,-30,-6,31,20,6,23],[-56,3,-12,11,12,11,62,0],[0,-32,0,31]],
 [[17,-18,-15,-4,32,14,-41,-16,-3,2,44,-11,-28,21,5,17],[-62,11,-9,11,11,5,63,2],[-16,-31,0,1,0,31]],
 [[-14,-13,13,-8,-42,-15,43,5,3,0,24,26,-25,26,-2,26],[],[-55,3,-20,0,0,4,30,6,58,15]],
 [[12,-12,-11,-12,30,-8,-43,19,0,-4,-32,-10,43,15,6,22],[-60,23,0,27,60,23],[-58,5,0,1,54,6]],
 [[-14,-16,22,-5,-40,2,38,26,4,2,-31,26,44,-22,-3,24],[],[-50,14,-29,9,-17,1,-6,6,7,6,22,13,50,1]]
]
let blocksPlan,footways=[],occluders=[],trafficLine=[],walkGrid,walkRoutes=[],streetObstacles=[]
const halfX=54,halfZ=30,gridW=109
function segment(x,z,u,v,width,y,col,height=.025){
 box(col,(x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z)+.03,height,width,Math.atan2(z-v,u-x))
}
function polyline(points,width,y,col){
 for(let i=2;i<points.length;i+=2){
  segment(...points.slice(i-2,i+2),width,y,col)
  if(i>2)cyl(col,points[i-2],y,points[i-1],width,.025,width)
 }
}
function obstacle(x,z,w,d){
 streetObstacles.push([x-w/2-.38,z-d/2-.38,x+w/2+.38,z+d/2+.38])
}
function canStand(x,z){
 if(Math.abs(x)>halfX||Math.abs(z)>halfZ)return false
 if(hasCanal(streetId)&&Math.abs(z-11)<3.72&&!bridges(streetId).some(u=>Math.abs(x-u)<2.05))return false
 for(let [a,b,c,d] of streetObstacles)if(x>a&&x<c&&z>b&&z<d)return false
 return true
}
const cell=(x,z)=>Math.round(x)+halfX+(Math.round(z)+halfZ)*gridW
const worldCell=i=>[i%gridW-halfX,Math.floor(i/gridW)-halfZ]
function validCell(x,z){
 let i=cell(x,z)
 if(walkGrid[i])return i
 let best=Infinity,pos
 walkGrid.forEach((v,j)=>{if(v){let [a,b]=worldCell(j),d=(x-a)**2+(z-b)**2;if(d<best){pos=j;best=d}}})
 return pos
}
function clearLine(x,z,u,v){
 const dx=u-x,dz=v-z
 function crosses(a,b,c,d){
  if(Math.max(x,u)<=a||Math.min(x,u)>=c||Math.max(z,v)<=b||Math.min(z,v)>=d)return false
  if(!dx||!dz)return true
  const l=(a-x)/dx,r=(c-x)/dx,t=(b-z)/dz,f=(d-z)/dz
  return Math.max(0,Math.min(l,r),Math.min(t,f))<Math.min(1,Math.max(l,r),Math.max(t,f))
 }
 for(let [a,b,c,d] of streetObstacles)if(crosses(a,b,c,d))return false
 if(hasCanal(streetId)){
  let last=-60
  for(let m of bridges(streetId)){
   if(crosses(last,7.28,m-2.04,14.72))return false
   last=m+2.04
  }
  if(crosses(last,7.28,60,14.72))return false
 }
 return true
}
function streetPath(x,z,u,v){
 if(canStand(u,v)&&clearLine(x,z,u,v))return [[u,v]]
 let start=validCell(x,z),end=validCell(u,v),prev=new Int16Array(walkGrid.length).fill(-1),q=[start]
 prev[start]=start
 for(let j=0;j<q.length&&prev[end]===-1;j++){
  let i=q[j]
  for(let n of [i+1,i-1,i+gridW,i-gridW]){
   if(!walkGrid[n]||prev[n]!==-1||Math.abs(i%gridW-n%gridW)>1)continue
   prev[n]=i;q.push(n)
  }
 }
 if(prev[end]===-1)return []
 let steps=[]
 for(let i=end;i!==start;i=prev[i])steps.push(worldCell(i))
 steps.push(worldCell(start))
 let out=[]
 while(steps.length){
  let n=steps.findIndex(pt=>clearLine(x,z,...pt))
  if(n<0)return []
  ;[x,z]=steps[n];out.push([x,z]);steps.length=n
 }
 return out
}
function planWalk(x,z,i){
 path=streetPath(hero.position.x,hero.position.z,x,z)
 if(path.length)path.at(-1)[2]=i
 else notify('这边过不去，试试旁边的路口')
}
const hasCanal=id=>[5,16,22,26,28].includes(id)
const bridges=id=>({5:[-33,2,31],16:[-28,0,23],22:[-38,-5,26],26:[-35,-8,37],28:[-18,7,46]})[id]
function bundle(x,z,w,d,draw){
 flush();let start=scene.children.length
 draw();flush();occluders.push({x,z,w,d,parts:scene.children.slice(start)})
}
function streetUpdate(dt,t){
 let {x,z}=hero.position
 for(let item of occluders){
  let hidden=Math.abs(item.x-x)<item.w/2+.75&&item.z+item.d/2>z+.18&&item.z-item.d/2<z+13
  for(let p of item.parts)p.visible=!hidden
 }
 for(let [i,m] of walkers.entries()){
  let route=walkRoutes[i];m.visible=!!route
  if(!route)continue
  let [u,v]=route.points[route.idx],dx=u-m.position.x,dz=v-m.position.z,len=Math.hypot(dx,dz),step=dt*route.speed
  if(len<=step){m.position.x=u;m.position.z=v;route.idx=(route.idx+1)%route.points.length}
  else{m.position.x+=dx*step/len;m.position.z+=dz*step/len}
  stride(m,dx,dz,t*route.speed+i*.61)
 }
 for(let [i,m] of vehicles.entries()){
  m.visible=!!trafficLine.length
  if(!m.visible)continue
  const dir=i%2?1:-1
  let a=m.position.x+dt*dir*4.6
  if(Math.abs(a)>61)a=-dir*61
  let j=2
  while(j<trafficLine.length-2&&trafficLine[j]<a)j+=2
  let [l,b,r,d]=trafficLine.slice(j-2,j+2),s=(d-b)/(r-l)
  m.position.set(a,.025,b+(a-l)*s+dir*1.58);m.rotation.y=-Math.atan(s)
 }
}
function seedRoutes(){
 walkGrid=Uint8Array.from({length:gridW*61},(_,i)=>Number(canStand(...worldCell(i))))
 const types=districts[streetId][1],favourites=types==='campus'?[0,1,6,12]:['port','air','works'].includes(types)?[7,8,10,13]:['mall','tower','tech'].includes(types)?[2,3,5,14]:['lane','old'].includes(types)?[4,9,11,15]:[1,6,10,16]
 walkRoutes=walkers.map((m,i)=>{
  m.original??=[m.position.x,m.position.z]
  let fav=favourites.includes(i)
  let a=worldCell(validCell((rnd()-.5)*(fav?18:99),rnd()*38-21)),b=worldCell(validCell((rnd()-.5)*(fav?28:90),rnd()*31-17))
  let line=streetPath(...a,...b)
  if(!line.length)return null
  m.position.x=a[0];m.position.z=a[1]
  return {points:line.concat(line.slice(0,-1).reverse(),[a]),idx:0,speed:.72+rnd()*.67}
 })
}
function resetPeople(){
 walkers.forEach(m=>{if(m.original){m.position.x=m.original[0];m.position.z=m.original[1];m.original=null}})
 vehicles.forEach((m,i)=>{m.visible=true;m.position.set(i*11-37,0,i%2?5.39:8.61);m.rotation.y=0})
}

// Distinct local landmarks at street scale.
function landmark(id){
 let b=box,c=cyl
 if([7,8,10,13].includes(id)){
  let r=id===7?24:id===8?17:13
  for(let k=0;k<64;k++){
   let a=k*Math.PI/32,x=Math.sin(a)*r,z=Math.cos(a)*r-8
   if(id===8){
    b(0xe1dfd5,x,6.8,z,r*.102,.68,3.6,a)
    for(let t of [-1,1])b(0x7296a0,Math.sin(a)*(r+1.7*t),7.54,Math.cos(a)*(r+1.7*t)-8,r*.116,.78,.105,a)
    if(k%8===4)c(0xbbb7b1,x,3.31,z,.66,6.58,.76)
   }else{
    b(id===13?0x9b3731:0xfeecd1,x,.053,z,r*.106,.02,.37,a)
    if(id===10)b(0x9f9c92,x,.046,z,r*.101,.018,3.2,a)
   }
  }
  if(id===10)for(let a of [-2.38,-1.23,0,1.23,2.38])segment(Math.sin(a)*13,Math.cos(a)*13-8,Math.sin(a)*44,Math.cos(a)*44-8,2.32,.035,0xa7a8a3)
 }
 if(id===7){
  for(let j=0;j<4;j++){
   let x=(j-1.5)*19
   for(let n=0;n<4;n++){c(0x507785,x,1.8+3.3*n,-44,18,3.25,18);c(cream,x,3.35+3.3*n,-44,19,.38,19)}
   for(let n=-7;n<=7;n++)b(cream,x+n,6.4,-44+Math.sqrt(81-n*n),.24,12.8,.24)
  }
  sign('国 家 会 展 中 心    NECC',0,6.4,-34,13,1.72,'#184554','#fff9ed')
 }
 if(id===9||id===14||id===25){
  let church=id===9
  for(let j of [-1,1]){
   b(0x994734,j*6,7,-40,4,14,6);piece(tip,0x516068,j*6,17,-40,5,8,5)
   for(let n=0;n<3;n++)b(cream,j*6,3.5+n*4,-40,4.34,.27,6.33)
   for(let n=-1;n<=1;n++)b(ink,j*6+n,10,-36.9,.52,2.21,.16)
  }
  b(0xac583b,0,5,-40,10,10,7)
  for(let j=-3;j<=3;j++)b(cream,j*1.24,3,-36.42,.35,6,.42)
  piece(tube,cream,0,7.6,-36.28,2.68,.24,2.68,0,0,null,1.57)
  if(church){b(cream,0,11,-40,.2,2.4,.16);b(cream,0,11.37,-40,1.36,.2,.16)}
 }
 if(id===21){
  for(let j=-23;j<=23;j++){
   let h=10+Math.cos(j*.32)*2.2
   b(0x8eb0bd,j*1.8,h/2,-44,1.8,h,10)
   b(cream,j*1.8,h,-42,1.86,.5,17)
   b(cream,j*1.8,h/2,-38.7,.15,h,.21)
  }
  ell(cream,0,4.85,-32.5,17,1.85,2.35);b(0x819699,0,4.9,-32.5,2,.19,14)
  b(0x325e90,-6.87,6.34,-32.5,2.18,3.42,.31,0,.37)
  for(let j=-8;j<=8;j++)b(ink,j*.7,5.14,-31.37,.28,.32,.1)
 }
 if(id===15||id===12||id===18){
  b(0x37516a,0,1,-41,28,2.28,6)
  for(let j=0;j<3;j++){
   b(cream,0,2.69+j*1.46,-41,26-j*3,1.43,5.5)
   for(let k=-9;k<=9;k++)b(ink,k*1.1,2.84+j*1.46,-38.16,.68,.68,.09)
  }
  c(0xc35737,-4,7.1,-41,2,2.7,2)
 }
 if([1,3,23,27].includes(id)){
  for(let j of [-1,1])for(let n=0;n<7;n++){
   let x=(n-3)*12,z=j*32+(id===1?-x*.16:0)
   if(z<0){
    b(id===27?0xc0a286:0xae674f,x,5.4,z,11.85,10.8,6)
    for(let k=-2;k<=2;k++)for(let y of [2,5.5,9]){b(cream,x+k*2, y,z+3,1.4,2.13,.22);b(glass,x+k*2,y,z+3.12,1.14,1.85,.12)}
    for(let side of [-1,1])b(0x79392a,x,11.42,z+side*1.7,12.1,.24,3.85,0,0,null,side*.38)
   }
  }
 }
 if([5,16,26,27].includes(id)){
  for(let x=-44;x<=44;x+=8){
   c(0x76452d,x,2.31,5,.13,4.63,.13)
   b(0x503833,x,4.47,5,8,.053,.057)
   for(let k=-1;k<=1;k++){ell(0xce301d,x+k*2.32,4.02,5,.64,.83,.64);c(0xffab3b,x+k*2.32,3.58,5,.1,.29,.1)}
  }
 }
 if([6,19,20,22,28].includes(id)){
  for(let x=-50;x<54;x+=3)tree(x,-36-rnd()*5,1.7+rnd())
  for(let k=0;k<50;k++){
   let a=k*2.4,x=Math.cos(a)*12,z=Math.sin(a)*7-13
   if(canStand(x,z))piece(leaf,pick([0xffc765,0xd87377,0xfaf4df]),x,.16,z,.57,.28,.47)
  }
 }
}
