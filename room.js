const decor=[
 ['原装旧屋',0,0,0,0xe3d1ae,0xab7855,0x477579,0x874a37],
 ['日式原木',880,12,4,0xf4eacd,0xd0a06b,0x81a184,0x9f6b3e],
 ['海派复古',1380,5,15,0xb1c5ae,0x895038,0xa64b39,0x503337],
 ['静夜蓝调',1980,18,7,0x869db5,0x735b53,0x284964,0x333d50]]
const goods=[['乳胶床垫',290,'下班少耗 5 精力'],['小冰箱',175,'睡醒饱腹 +20'],['黑胶唱机',225,'睡醒心情 +15'],['双人沙发',540,'每天午休一次 · 精力 +22'],['龟背竹',85,'睡醒心情 +3'],['落地灯',145,'睡醒精力 +5'],['书架',360,'每天读书一次 · 可选一项能力 +1']]
let indoors=false,room,roomCam,roomHero
function roomInit(a){a.theme??=0;a.styles??=[0];a.inside??=false}
function homeIn(){
 if(S.loc!==homeHub())return
 closeBox();$('note').innerText='';path=[];release();keys={};indoors=S.inside=true;aerial=false
 $('atlas').hidden=$('hud').hidden=$('markers').hidden=true;$('interior').hidden=false
 buildRoom();save()
}
function homeOut(){
 closeBox();indoors=S.inside=false;$('interior').hidden=true
 leaveMap()
 hud();save()
}
function buildRoom(){
 if(room){
  room.traverse(m=>{if(m.userData.baked)m.dispose()})
 }
 room=new T.Scene();room.background=new T.Color(0x20383e)
 roomCam=new T.OrthographicCamera(-5,5,5,-5,.1,100)
 roomCam.position.set(3.6,7.6,12);roomCam.lookAt(0,1,0)
 let light=new T.DirectionalLight(0xffddaf,2.25);light.position.set(-4,7,3)
 room.add(light,new T.HemisphereLight(0xfff5e2,0xd3bba6,1.7))
 let [,,,,wall,floor,fabric,wood]=decor[S.theme],metal=0x384249,linen=0xfff3d9,gold=0xe7ac50,has=i=>S.items.includes(i)
 let b=box,c=cyl
 const kind=house()[6],family=kind==='family',river=kind==='river',shared=kind==='share'
 const wing=family?3.28:river?3.96:kind==='suite'?1.35:0,bedX=-2.2-wing,midX=-wing*.5
 roomCam.position.x+=midX;roomCam.lookAt(midX,1,0)
 room.userData.span=9.8+wing+(river?1.2:0)
 if(wing){
  b(wood,-3.6-wing/2,-.15,0,wing,.27,5.8)
  for(let i=0;i<20;i++)b(floor,-3.6-wing/2,0,i*.28-2.66,wing,.052,.273)
  b(wall,-3.6-wing/2,1.51,-2.85,wing,3,.16)
  b(wood,-3.6-wing/2,3,-2.734,wing,.088,.09)
 }
 function partition(x,z,length,height){
  b(wall,x,height/2,z,.13,height,length)
  b(wood,x,height,z,.16,.07,length+.03)
  b(wood,x,.12,z,.16,.19,length+.03)
 }
 function table(x,z){
  b(wood,x,.78,z,1.09,.1,1.54)
  for(let j of [-1,1]){
   for(let k of [-1,1])b(wood,x+j*.44,.39,z+k*.64,.069,.78,.069)
   b(fabric,x+j*.84,.44,z,.49,.1,.53);b(wood,x+j*1.06,.58,z,.07,.77,.53)
   for(let k of [-1,1])b(wood,x+j*.72,.23,z+k*.21,.06,.46,.06)
   c(linen,x+j*.29,.85,z,.32,.04,.32)
  }
 }
 if(kind==='loft'){
  partition(-1.03,-1.56,2.34,1.14)
  for(let i=0;i<9;i++)b(wood,-1.03,1.87,-2.6+i*.237,.054,1.49,.092)
  b(wood,1.13,1,-.82,1.94,.1,.49)
  for(let x of [.29,1.95])b(wall,x,.51,-.82,.12,.95,.42)
 }else if(shared){
  partition(-1.04,-1.32,2.9,2.65);partition(-1.04,2.25,1.04,2.65)
  b(wood,-1.04,2.43,.93,.16,.42,1.65)
  table(.56,.99)
 }else if(kind==='suite'||family||river){
  partition(-.97-wing,-1.09,3.3,2.65);partition(-.97-wing,2.34,.85,2.65)
  if(family){
   partition(-1.01,-1.09,3.25,2.68)
   b(wood,-2.76,.23,-.96,1.52,.42,2.59);b(linen,-2.76,.51,-.96,1.5,.22,2.52)
   b(0x4d8499,-2.76,.68,-.61,1.56,.16,1.75);ell(linen,-2.76,.71,-1.76,1.07,.23,.56)
   b(wood,-3.38,.79,1.6,1.54,.13,.72);for(let j of [-1,1])b(wood,-3.38+j*.65,.42,1.6,.08,.81,.68)
   b(0x32464d,-3.38,1.17,1.57,.84,.59,.07)
   b(wall,2.57,.7,-.99,1.93,1.4,.14);b(wood,2.57,1.41,-.99,2,.08,.17)
  }else if(river){
   table(-2.85,-1.01)
   b(0x93816c,midX,0,3.62,11.14,.13,1.6)
   for(let i=0;i<=23;i++)b(metal,-7.44+i*.48,.57,4.32,.038,1.14,.038)
   b(metal,midX,1.14,4.32,11.12,.06,.06)
   for(let i=0;i<22;i++)b(i%2?0x45798a:0x47879a,midX,-.38,4.57+i*.16,11,.05,.16)
   for(let i=0;i<3;i++){c(wood,-6.8+i*.69,.36,3.56,.53,.68,.5);piece(leaf,0x499060,-6.8+i*.69,.94,3.56,.83,.79,.79)}
  }else{
   b(wood,-1.61,1,-2.21,1.04,2,.9)
   for(let j of [-1,1])b(wall,-1.61+j*.25,1,-1.743,.47,1.83,.06)
  }
 }


 b(wood,0,-.15,0,7.36,.27,5.8)
 for(let i=0;i<20;i++)for(let j=0;j<4;j++)b(new T.Color(floor).multiplyScalar(.91+((i*7+j*11)%13)*.012),j*1.8-2.7,0,i*.28-2.66,1.793,.052,.273)
 b(wall,0,1.51,-2.85,7.35,3,.16);b(wall,-3.6-wing,1.51,0,.16,3,5.8)
 for(let y of [.13,.89,3]){b(wood,0,y,-2.734,7.24,.088,.09);b(wood,-3.49-wing,y,0,.09,.088,5.7)}
 for(let i=0;i<36;i++)b(wood,i*.2-3.49,.48,-2.74,.178,.71,.06)
 // Recessed window with a miniature skyline, curtains and sill
 let night=S.t>=1090
 b(wood,-1.48,1.97,-2.72,2.47,1.8,.07);b(night?0x244865:0x8bc9df,-1.48,1.96,-2.66,2.33,1.63,.05)
 for(let i=0;i<12;i++){
  let h=.3+((i*13)%7)*.116
  b(night?0x23334a:0x6499ae,-2.52+i*.19,1.14+h/2,-2.61,.175,h,.032)
  for(let y=1.24;y<1.14+h;y+=.135)b(night?gold:0xadd1d8,-2.52+i*.19,y,-2.585,.084,.044,.018)
 }
 for(let j of [-1,0,1])b(linen,-1.48+j*.58,1.96,-2.55,.04,1.66,.042)
 for(let j of [-1,1])for(let i=0;i<5;i++)c(fabric,-1.48+j*(.99+i*.088),1.9,-2.51,.117,1.94,.12)
 b(linen,-1.48,1.12,-2.56,2.7,.09,.36)
 // Bed
 b(wood,bedX,.23,-.85,1.86,.42,2.56);b(wood,bedX,.62,-2.12,1.95,1.19,.12)
 let y=has(0)?.82:.65
 b(linen,bedX,(.4+y)/2,-.86,1.82,y-.4,2.43)
 for(let x of [bedX-.45,bedX+.45])ell(linen,x,y+.09,-1.7,.81,.22,.51)
 b(fabric,bedX,y+.04,-.48,1.87,.13,1.71)
 b(linen,bedX,y+.115,-1.16,1.89,.046,.24)
 for(let i=-4;i<=4;i++)b(wood,bedX+i*.19,y+.11,.19,.036,.018,.24)
 // Galley
 for(let j=0;j<3;j++){
  b(wood,.52+j*.78,.52,-2.21,.766,.99,.83)
  b(wall,.52+j*.78,.55,-1.786,.68,.79,.041);b(metal,.52+j*.78,.82,-1.749,.29,.04,.05)
  b(wood,.52+j*.78,2.44,-2.43,.77,.77,.56);b(gold,.52+j*.78,2.17,-2.126,.08,.045,.05)
 }
 b(linen,1.3,1.045,-2.2,2.42,.09,.95)
 b(metal,.64,1.1,-2.18,.71,.025,.53);c(metal,.46,1.27,-2.48,.043,.36,.05);b(metal,.46,1.44,-2.36,.05,.04,.26)
 c(metal,1.97,1.12,-2.14,.54,.05,.54);c(0xbf5544,1.97,1.26,-2.14,.46,.25,.46);c(linen,1.97,1.4,-2.14,.5,.05,.5)
 if(has(1)){b(0xd6e8df,3,.93,-2.17,.87,1.84,.92);b(metal,3,1.28,-1.7,.86,.036,.05);b(wood,2.73,1,-1.68,.044,.36,.05)}
 if(!shared){
 b(fabric,.36,.048,.98,2.82,.036,2.19)
 for(let j of [-1,1])b(linen,.36,.074,.98+j*.94,2.65,.012,.042)
 c(wood,.57,.45,1,.93,.074,.93);c(metal,.57,.25,1,.086,.42,.086);c(linen,.38,.56,1,.14,.15,.14)
 }
 if(has(3)){
  b(wood,2.67,.22,.84,1.12,.35,2.43);b(fabric,3.1,.68,.84,.29,.93,2.42)
  for(let j of [-1,1]){b(fabric,2.54,.47,.84+j*.51,.88,.26,.99);b(fabric,2.65,.58,.84+j*1.13,1.18,.53,.22);ell(linen,2.8,.82,.84+j*.65,.42,.58,.52)}
 }
 b(wood,-2.89-wing,.43,1.77,.81,.78,1.49)
 if(has(2)){b(ink,-2.89-wing,.87,1.76,.67,.11,.79);c(0x171e22,-2.89-wing,.95,1.76,.52,.035,.52);c(gold,-2.89-wing,.98,1.76,.15,.026,.15)}
 if(has(4)){c(0xc26442,-.57,.31,-2,.48,.57,.46);for(let j=0;j<9;j++)piece(leaf,0x347652,-.57+Math.cos(j*4)*.19,.65+j*.07,-2+Math.sin(j*4)*.21,.36,.54,.27,j,.6*j)}
 if(has(5)){c(metal,2.99,.92,-.94,.047,1.84,.047);piece(tip,0xffc15f,2.99,1.85,-.94,.65,.53,.65);let glow=new T.PointLight(0xffbb64,6,4);glow.position.set(2.91,1.58,-.92);room.add(glow)}
 if(has(6)){for(let i=0;i<4;i++){b(wood,-3.22-wing,1.04+i*.41,1.76,.49,.064,1.59);for(let q=0;q<10;q++)b([fabric,gold,linen,red][(i+q)%4],-3.22-wing,1.22+i*.41,1.1+q*.142,.37,.32,.118)}}
 drawNursery(bedX,wood,linen,fabric)
 let first=scene.children.length;flush()
 for(let m of scene.children.slice(first)){m.userData.baked=true;room.add(m)}
 roomHero=hero.clone();roomHero.position.set(shared?-.68:-.56,.06,.22);roomHero.rotation.y=.48;room.add(roomHero);familyModels();$('homeFamily').hidden=!S.family&&S.love.partner===null
 $('housePins').innerHTML=[['睡觉 · 日程',bedX,1,-.75,'weekPlan()'],['做饭',1.25,1.3,-2,'eatery()'],...(has(3)?[['午休',2.63,1,.91,'nap()']]:[]),...(has(6)?[['读书',-3-wing,2.1,1.79,'readBook()']]:[])].map(([n,x,y,z,f])=>'<button data-v="'+[x,y,z]+'" onclick="'+f+'">'+n+'</button>').join('')
}
function roomFrame(t){
 let w=Math.max(room.userData.span,(house()[6]==='river'?12:10)*innerWidth/innerHeight),h=w*innerHeight/innerWidth
 roomCam.left=-w/2;roomCam.right=w/2;roomCam.top=h/2;roomCam.bottom=-h/2;roomCam.updateProjectionMatrix();roomCam.updateMatrixWorld()
 familyPose(t);roomHero.rotation.y=.48+Math.sin(t*.8)*.08
 for(let el of $('housePins').children){let p=new T.Vector3(...el.dataset.v.split(',').map(Number)).project(roomCam);el.style.left=(p.x+1)*50+'%';el.style.top=(1-p.y)*50+'%'}
 $('houseInfo').innerText=house()[0]+' · '+decor[S.theme][0]+'　'+(sharedHome()?'家庭 ':'')+cash(S.money)+'\n'+dateLabel(S.day)+' '+clock(S.t)+'　精力 '+Math.round(S.energy)+'　心情 '+Math.round(S.mood)+'　饱腹 '+Math.round(S.food)
 renderer.render(room,roomCam)
}
function furnishing(){
 modal('添置家具 · '+cash(S.money),goods.map(([n,p,e],i)=>opt(n+'　'+(S.items.includes(i)?'已摆放':cash(p)),e,'furnish('+i+')',S.items.includes(i)||S.money<p)).join(''))
}
function furnish(i){if(S.items.includes(i)||!pay(goods[i][1],goods[i][0]))return;S.items.push(i);advance(10);closeBox();buildRoom()}
function remodel(){
 modal('装修 · '+cash(S.money),'<p>报价含墙面、地板和织物。已购风格可免费切换，搬家后保留。</p>'+decor.map(([n,p,e,m],i)=>opt(n+'　'+(i===S.theme?'使用中':S.styles.includes(i)?'已购':cash(p)),'睡醒精力 +'+e+' · 心情 +'+m,'styleRoom('+i+')',i===S.theme||!S.styles.includes(i)&&S.money<p)).join(''))
}
function styleRoom(i){
 if(!S.styles.includes(i)){if(!pay(decor[i][1],'装修 · '+decor[i][0]))return;S.styles.push(i)}
 S.theme=i;advance(15);closeBox();buildRoom()
}
function nap(){if(once('nap'))return notify('今天已经午休过了');mark('nap');advance(40,22);save()}
function readBook(){if(once('read'))return notify('明天再读吧');modal('读一小时',skills.map((s,i)=>opt(s,'能力 +1 · 消耗 6 精力','learn('+i+')')).join(''))}
function learn(i){if(once('read'))return;mark('read');S.skill[i]++;advance(60,-6);closeBox()}
