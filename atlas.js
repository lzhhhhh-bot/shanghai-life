// Local east/north projection around People's Square. One map unit represents one km.
const projectLL=(lon,lat)=>[(lon-121.475)*95.28,(31.23-lat)*110.9]
const hubs=[['春风里',121.485,31.241],...offices].map(([name,x,y])=>({name,p:projectLL(x,y)}))
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
let aerial=false,ride=null,focus=0,span=29,cx=0,cz=0,atlas,eye,marker,van,rail,trail,passed
function course(a,b,k=0){
 let p=hubs[a].p,q=hubs[b].p
 if(a===b)return [p]
 let bend=(u,v)=>[p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*v]
 let r=k===0?[p,bend(.25,.12),bend(.68,.79),q]:[p,bend(.16,.04),bend(.32,.43),bend(.76,.58),bend(.89,.96),q]
 if(a===22||b===22){
  let mainland=a===22?q:p
  r=[mainland,[14,-6],[22,-11],[26,-17],[30,-23],[32,-30],hubs[22].p]
  if(a===22)r.reverse()
 }
 return r
}
const lengthOf=r=>r.slice(1).reduce((s,p,i)=>s+gap(p,r[i]),0)
function distance(j,k=0){return Math.ceil(lengthOf(course(S.loc,jobSite(jobs.indexOf(j)),k)))}
function buildAtlas(){
 atlas=new T.Scene();atlas.background=new T.Color(0x66b7c5);eye=new T.OrthographicCamera(-1,1,1,-1,.1,400)
 let sun2=new T.DirectionalLight(0xffeed9,2.1);sun2.position.set(-36,60,20);atlas.add(sun2,new T.HemisphereLight(0xfff9e7,0xabc2c9,1.86))
 function land(c,points,y=0){
  let geo=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))))
  geo.rotateX(-Math.PI/2);let m=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}));m.position.y=y;atlas.add(m)
 }
 let coast=[[-130,-98],[-55,-54],[-30,-38],[-18,-27],[2,-19],[12,-12],[22,-11],[29,-6],[34,5],[38,18],[43,29],[44,35],[40,41],[26,41],[16,42],[4,44],[-11,57],[-30,62],[-60,82],[-130,100]]
 land(0xb5cc91,coast)
 land(0xa2c884,[[-44,-69],[-17,-68],[4,-61],[24,-51],[40,-37],[43,-28],[33,-27],[16,-32],[-6,-43],[-34,-54]])
 land(0xacc98a,[[8,-25],[18,-23],[32,-15],[24,-15],[15,-19]])
 land(0xa6c47d,[[33,-19],[39,-18],[39,-13],[34,-14]])
 land(0x66b7c5,[[-49,6],[-43,8],[-41,14],[-46,15],[-50,12]],.014)
 let river=[[-44,27],[-26,24],[-14,26],[-7,24],[-3,19],[-4,13],[-1,8],[2,7],[3,4],[1.8,1.7],[1.6,-.4],[2.6,-1.5],[5,-1.72],[8,-4],[9,-8],[6,-13],[4,-18],[4,-23]]
 let occupied=[],pool=[],draw=(x,y,z,w,h,d,c,t=0)=>{pool.push([x,y,z,w,h,d,c,t])}
 function band(a,b,w,h,c){let d=gap(a,b);draw((a[0]+b[0])/2,h,(a[1]+b[1])/2,d+w*.4,.009,w,c,Math.atan2(a[1]-b[1],b[0]-a[0]))}
 function road(r,w,y,c){r.slice(1).forEach((v,i)=>band(r[i],v,w,y,c))}
 for(let r of [5,10,17,25]){
  let ring=Array.from({length:25},(_,i)=>[r*Math.sin(i*Math.PI/12),r*.73*Math.cos(i*Math.PI/12)+1])
  road(ring,.24,.032,0xf2e2bd);road(ring,.15,.045,0xadad99)
 }
 for(let i=1;i<hubs.length;i++)road(course(0,i,1),.13,.03,0xf9e9c7)
 for(let [i,{p:[x,z]}] of hubs.entries()){
  let s=.43
  for(let j=-3;j<=3;j++){
   road([[x+j*s,z-3*s],[x+j*s,z+3*s]],s*.11,.055,0xfdf1d3)
   road([[x-3*s,z+j*s],[x+3*s,z+j*s]],s*.11,.055,0xfdf1d3)
   for(let n=-3;n<3&&j<3;n++){
    let a=x+(j+.5)*s,b=z+(n+.5)*s
    if(Math.hypot(j+.5,n+.5)>2.65+rnd()*1.15)continue; if(occupied.some(([u,v,r])=>Math.abs(u-a)<(s+r)*.46&&Math.abs(v-b)<(s+r)*.46))continue
    if(river.some((u,l)=>l&&gap([a,b],u)+gap([a,b],river[l-1])<gap(u,river[l-1])+.18))continue
    occupied.push([a,b,s]);draw(a,.038,b,s*.9,.014,s*.9,pick([0xaec987,0xd2ccac,0xbaca99]))
    for(let m of [-1,1])for(let l of [-1,1]){
     let u=a+m*s*.217,v=b+l*s*.218,h=(rnd()*.34+.08)*(i===8?3:1),w=s*(.18+rnd()*.14)
     if(rnd()<.24){draw(u,.12,v,.11,.17,.11,0x4b915f,.4);continue}
     draw(u+.036,.064,v-.04,w*1.17,.011,w,0x94a286)
     draw(u,.06+h/2,v,w,h,w*.86,pick([0xf8e7c3,0xf7ce9e,0xc4d7d0,0x92b6bc]))
     draw(u,.065+h,v,w*1.05,.024,w*.9,pick([0xd27a51,0xf6edd4,0x537d84,0x789297]))
    }
   }
  }
 }
 road(river,.55,.078,0x54acbb)
 road([[-25,-4],[-11,-4],[-6,-2],[-3,-2],[-1,-.6],[1.7,-1.1]],.14,.08,0x54acbb)
 for(let a of [[2.53,5.4],[2,-.94],[6.3,-2.7],[-3.6,15]])band([a[0]-.6,a[1]-.43],[a[0]+.6,a[1]+.43],.12,.102,0xfff0c7)
 // Align residential blocks along secondary roads, clear the estuary and riverbanks.
 const riverDistance=(a,b)=>river.some(([x,z],i)=>{
  if(!i)return false
  let [u,v]=river[i-1],dx=x-u,dz=z-v,f=clamp(((a-u)*dx+(b-v)*dz)/(dx*dx+dz*dz),0,1)
  return Math.hypot(a-u-f*dx,b-v-f*dz)<.83
 })
 for(let r=-14;r<18;r++)for(let k=-21;k<21;k++){
  let a=k*1.13+.42,b=r*1.03+.35
  if(b<Math.max(-18+.32*a,-20+.58*a)||riverDistance(a,b)||occupied.some(([u,v])=>Math.abs(u-a)<.69&&Math.abs(v-b)<.67))continue
  let dist=Math.hypot(a,b)
  if(dist>11&&rnd()<(dist-11)*.061)continue
  if(rnd()<.19){
   draw(a,.029,b,.91,.018,.86,0x8db776)
   for(let n=0;n<6;n++)draw(a+rnd()*.72-.36,.09,b+rnd()*.69-.34,.118,.155,.115,0x579261,.54)
   continue
  }
  band([a-.56,b+.51],[a+.57,b+.51],.062,.052,0xf5e8ca)
  band([a-.56,b-.52],[a-.56,b+.51],.059,.052,0xf5e8ca)
  draw(a,.026,b,1.01,.012,.93,pick([0xc5cb9f,0xbfca9d,0xdacca8]))
  let t=rnd()<.6?0:1.571
  for(let l=-2;l<=2;l++)for(let n of [-1,1]){
   if(rnd()<.15)continue
   let h=.072+rnd()*.195
   let x=a+(t?n*.244:l*.19),z=b+(t?l*.183:n*.24)
   draw(x+.033,.044,z-.04,.144,.01,.318,0x9da485,t)
   draw(x,.05+h/2,z,.115,h,.325,pick([0xe7cbb0,0xe8e0c9,0xffe9cd,0xabc6c0]),t)
  }
 }
 let towers=new T.InstancedMesh(cube,staticMat,pool.length)
 pool.forEach(([x,y,z,w,h,d,c,t],i)=>{obj.position.set(x,y,z);obj.rotation.set(0,t,0);obj.scale.set(w,h,d);obj.updateMatrix();towers.setMatrixAt(i,obj.matrix);towers.setColorAt(i,new T.Color(c))});atlas.add(towers)
 marker=new T.Mesh(new T.ConeGeometry(.24,.5,10),new T.MeshBasicMaterial({color:0xef4326,depthTest:false}));marker.rotation.z=Math.PI;marker.renderOrder=8;atlas.add(marker)
 van=vehicles[0].clone();rail=new T.Group()
 for(let i=-1;i<=1;i++){
  box(0xfff8df,i*3.1,.64,0,3,1.24,1.35,0,0,rail);box(0x137875,i*3.1,.35,0,3.01,.23,1.38,0,0,rail)
  box(ink,i*3.1,.87,0,3.01,.46,1.39,0,0,rail);box(0x739392,i*3.1,1.29,0,1.76,.16,.73,0,0,rail)
 }
 atlas.add(van,rail)
 for(let m of [rail,van])m.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.depthTest=false;o.renderOrder=12+o.position.y}})
 $('pins').innerHTML=hubs.map((h,i)=>btn(h.name,'selectHub('+i+')','pin')).join('')
}
function selectHub(i){
 focus=i;[cx,cz]=hubs[i].p;span=Math.min(10,span)
 atlasCard()
}
function atlasCard(){
 let here=S.loc===focus,j=jobs[focus-1],hereJob=jobSite(S.job)===focus
 $('route').innerHTML='<b>'+hubs[focus].name+'</b><small>'+(j?j[1]+' · '+siteListing(focus):'春风里 · 沿街商铺与滨江步道')+'</small><div>'+
 (j?btn(hereJob?'工作与招聘':'看招聘','openPost('+focus+')','dark'):'')+
 (here?btn('进入街景','localVisit()','primary'):btn('前往 · '+Math.ceil(lengthOf(course(S.loc,focus)))+' km','journey('+focus+')','primary'))+'</div>'
}
function localVisit(){leaveMap()}
function openPost(n){let ids=siteJobs(n);if(ids.length===1)return ids[0]===S.job?workUI():post(ids[0]);board(0,n)}
function mapUI(i=S.loc){
 if(ride)return
 closeBox();if(!atlas)buildAtlas()
 aerial=true;keys={};release();path=[];focus=i;cx=cz=0;span=26
 if(i&&gap([0,0],hubs[i].p)>10)[cx,cz]=hubs[i].p
 $('atlas').hidden=false;$('hud').hidden=$('markers').hidden=true
 $('pins').hidden=$('nav').hidden=false;atlasCard()
}
function leaveMap(arrived=false){
 if(ride)return
 streetView(arrived)
 aerial=false;$('atlas').hidden=true;$('hud').hidden=$('markers').hidden=false
}
function zoomBy(r){if(!ride)span=clamp(span*r,3,185)}
function directory(){modal('上海 · 地点索引',hubs.map((h,n)=>opt(h.name,n?jobs[n-1][1]+' · '+siteListing(n):'住处与生活街区','closeBox();selectHub('+n+')')).join(''))}
let touchMap=new Map()
const glassMap=$('atlas')
glassMap.onpointerdown=e=>{
 if(ride||e.target.closest('button,#route'))return
 glassMap.setPointerCapture(e.pointerId);touchMap.set(e.pointerId,[e.clientX,e.clientY])
}
glassMap.onlostpointercapture=e=>touchMap.delete(e.pointerId)
glassMap.onpointermove=e=>{
 let old=touchMap.get(e.pointerId);if(!old||ride)return
 let pt=[e.clientX,e.clientY],other=[...touchMap.values()].find(p=>p!==old)
 if(other)zoomBy(gap(other,old)/Math.max(1,gap(other,pt)))
 else{let s=span/Math.min(innerWidth,innerHeight);cx=clamp(cx+(old[0]-pt[0])*s,-65,65);cz=clamp(cz+(old[1]-pt[1])*s,-73,68)}
 touchMap.set(e.pointerId,pt)
}
glassMap.onwheel=e=>zoomBy(e.deltaY>0?1.22:.82)
function strip(r,c,w,order){
 let g=new T.Group();atlas.add(g)
 for(let i=1;i<r.length;i++){
  let a=r[i-1],b=r[i],m=new T.Mesh(cube,new T.MeshBasicMaterial({color:c,depthTest:false}))
  m.renderOrder=order;m.rotation.y=Math.atan2(a[1]-b[1],b[0]-a[0]);m.scale.set(gap(a,b),.01,w);m.position.set((a[0]+b[0])/2,.2,(a[1]+b[1])/2);g.add(m)
 }
 return g
}
function journey(n,done){
 if(ride)return
 if(n===S.loc){if(done)done();else localVisit();return}
 let opts=optionsTo(n)
 window.travelNow=k=>depart(n,k,done)
 modal('前往'+hubs[n].name,'<p>从'+hubs[S.loc].name+'出发 · '+clock(S.t)+'</p>'+opts.map(([a,c,m,e,d],k)=>opt(a+' · '+cash(c)+'　'+clock(S.t+m)+' 到',d+' · '+m+' 分钟','travelNow('+k+')',!!c&&c>S.money||S.energy+e<0&&k!==3)).join(''))
}
function optionsTo(n){let rows= [0,1,2,3].map(k=>{let d=Math.ceil(lengthOf(course(S.loc,n,k)));let o=trips(d,S.t)[k];if(k===0&&(n===22||S.loc===22)){o[0]='地铁转巴士';o[1]+=10;o[2]+=25;o[4]='换乘申崇线 · '+d+' 公里'}return o});if(S.car>=0&&S.carAt===S.loc)rows.push(driving(n));return rows}
function depart(n,k,done){
 if(ride)return
 if(S.loc===n){if(done)done();return}
 let o=optionsTo(n)[k];if(o[1]&&o[1]>S.money)return
 mapUI();let r=course(S.loc,n,k),d=lengthOf(r)
 ride={r,d,n,k,done,o,elapsed:0,total:(3.2+Math.min(7,d*.14))/Math.min(3,S.clockRate)}
 span=clamp(d*.92,3.8,29)
 trail=strip(r,0xfff1cc,span*.016,5);passed=strip(r,k?0xfc5a2d:0x006bb4,span*.01,6)
 $('nav').hidden=$('pins').hidden=true
 $('route').innerHTML='<b>'+o[0]+'　→　'+hubs[n].name+'</b><small id="miles"></small><progress id="tripbar" max="1"></progress>'
}
function atlasFrame(dt){
 let size=Math.min(innerHeight,innerWidth),s=span/size,w=innerWidth*s,h=innerHeight*s
 van.visible=rail.visible=false;marker.visible=!ride
 if(ride){
  let a=ride,{r,d,n,k,o,done}=a
  let f=clamp((a.elapsed+=dt)/a.total,0,1),left=f*d
  for(let i=1;i<r.length;i++){
   let p=r[i-1],q=r[i],b=gap(p,q),t=clamp(left/b,0,1),x=p[0]+(q[0]-p[0])*t,z=p[1]+(q[1]-p[1])*t
   let m=passed.children[i-1];m.scale.x=t*b;m.position.x=(p[0]+x)/2;m.position.z=(p[1]+z)/2
   if(left>=0){let vehicle=k===0&&!(o[0]==='地铁转巴士'&&(n===22?i>=2:i<=5))?rail:van
    rail.visible=van.visible=false;vehicle.visible=true;vehicle.rotation.y=m.rotation.y;vehicle.position.set(cx=x,.27,cz=z);vehicle.scale.setScalar(s*(vehicle===rail?10:16))}
   left-=b
  }
  $('miles').innerText='剩余 '+((1-f)*d).toFixed(1)+' 公里　预计 '+clock(S.t+o[2])+' 到达　'+cash(o[1]);$('tripbar').value=f
  if(f===1){
   for(let g of [trail,passed]){atlas.remove(g);g.children.forEach(m=>m.material.dispose())}
   ride=null;S.loc=n;leaveMap(true);tripCost(o)
   if(done)done();else notify('已抵达'+hubs[n].name)
   return
  }
 }
 eye.left=-w/2;eye.right=w/2;eye.top=h*.45;eye.bottom=-h*.45
 eye.position.set(cx,180,cz+87.178);eye.lookAt(cx,0,cz);eye.updateProjectionMatrix();eye.updateMatrixWorld()
 let [x,z]=hubs[S.loc].p;marker.position.set(x,s*15,z);marker.scale.setScalar(s*38)
 let taken=[]
 const pinWidth=atlasFrame.widths??=new Map()
 const measure=atlasFrame.ctx??=document.createElement('canvas').getContext('2d')
 measure.font='700 12px "Microsoft YaHei","PingFang SC",sans-serif'
 for(let i of [...hubs.keys()].sort((a,b)=>(a===focus?-2:a===S.loc?-1:0)-(b===focus?-2:b===S.loc?-1:0))){
  let el=$('pins').children[i],p=hubs[i].p,u=(p[0]-cx)/s+innerWidth/2,v=(p[1]-cz)/s+innerHeight/2
  let label=(i===S.loc?'● ':'')+(i>=23&&span>31?districts[i][0]:hubs[i].name)
  if(!pinWidth.has(label))pinWidth.set(label,Math.ceil(measure.measureText(label).width/2)+9)
  let pad=pinWidth.get(label)
  el.hidden=u<pad||v<70||u>innerWidth-pad||v>innerHeight-125||taken.some(([a,b,r])=>Math.abs(u-a)<pad+r&&Math.abs(v-b)<31)
  if(!el.hidden){
   taken.push([u,v,pad]);el.style.left=u+'px';el.style.top=v+'px';el.className='pin '+(i===S.loc?'here':i===focus?'chosen':'')
   if(el.textContent!==label)el.textContent=label
  }
 }
 $('scale').textContent=(span<8?1:span<50?5:10)+' km';$('scale').style.width=parseFloat($('scale').textContent)/s+'px'
 renderer.render(atlas,eye)
}
