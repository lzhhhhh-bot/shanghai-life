// Game prices, not live listings. Distances use the same projection as the city map.
const homes=[
 ['春风里合租',0,0,0,650,20,'share'],['梧桐公寓',0,0,0,890,36,'loft'],
 ['松江大学城一居',14,0,1380000,240,41,'suite'],['莘庄两居',19,0,3050000,450,69,'family'],
 ['张江人才公寓',4,0,3820000,560,46,'loft'],['陆家嘴江景房',8,0,8650000,1500,87,'river'],
 ['临港新城小户型',12,0,960000,180,32,'studio'],['嘉定安亭一居',13,0,1180000,230,38,'suite']]
for(let [n,title] of [[12,'临港'],[13,'安亭'],[14,'松江'],[28,'浦江镇'],[7,'虹桥'],[4,'张江'],[10,'五角场'],[8,'陆家嘴']])
 homes.push([title+'合租次卧',n,0,0,0,16,'share'])
for(let h of homes){
 let d=Math.hypot(...hubs[h[1]].p),level=1/(1+d/12)
 h[7]=d
 h[2]=Math.round((h[5]*(30+143*level)+h[3]*.00037)/10)*10
 h[4]||=Math.round((150+860*level)/10)*10
}
const unlet=['尚未租房',-1,0,0,480,0,'none']
const cars=[['二手小两厢',15800,.72],['新能源小车',59800,.19],['家用轿车',119800,.56]]
function house(){return homes[S.houseId]||unlet}
function homeHub(){return house()[1]}
function garageInit(a){
 a.houseId??=a.home==='flat'?1:0;a.car??=-1;a.loan??=0;a.instalments??=0;a.owner??=false
 a.carAt??=a.loc;a.parkingTotal??=0
 if(!a.leaseVersion){
  // Previous saves assigned unit zero before any player action.
  if(!a.owner&&a.houseId===0)a.houseId=-1
  if(a.houseId<0){a.home=null;a.inside=false}
  a.rent=a.owner?0:homes[a.houseId]?.[2]||0;a.rentDay=a.rent?nextMonth(a.day):0
  a.leaseVersion=1;a.pastWeeks=a.paid||0;a.paid=0
 }
}
function housingText(){
 return S.owner?'自有住房 · 余 '+S.instalments+' 期':S.houseId<0?'暂无租约':cash(S.rent)+'/月 · '+dateLabel(S.rentDay)+' 到期'
}
function overnight(){
 modal('今晚住哪儿','<p>当前在'+hubs[S.loc].name+'附近。临时住一晚，明天可换地方。</p>'+
 opt('安排接下来一周','零工或上班 · 预览住宿和收支','weekPlan()')+opt('住青旅床位','¥48 / 晚 · 明早精力 75','lodge(true)',S.money<48)+
 opt('在通宵休息区凑合一晚','免费 · 明早精力 46，心情 −8','lodge(false)')+
 opt('看看长租房','合租次卧、独立公寓和整租','homesUI(false)'))
}
function lodge(paid){
 if(paid&&!pay(48,'青旅床位'))return
 sleepIn(paid?'hostel':'rest')
}
function renewRent(preview=false){
 if(!S.rent||S.owner||S.rentDay>S.day)return ''
 if(S.money>=S.rent){
  gain(-S.rent,'月租 · '+house()[0]);S.rentDay=nextMonth(S.day);S.paid++
  return '续租一个月，已付 '+cash(S.rent)+'。'
 }
 S.home=null;S.houseId=-1;S.rent=0;S.rentDay=0
 if(!preview&&indoors)homeOut()
 return '余额不足，租约到期未续，家具已收好。'
}

function nextMonth(d){
 let a=dateOf(d),last=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+2,0))
 return d+Math.round((Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+1,Math.min(last.getUTCDate(),a.getUTCDate()))-a)/86400000)
}
function slot(){
 let cost=house()[4];gain(-cost,S.houseId<0?'公共车库月卡':'住宅车位 · '+house()[0]);S.parkingTotal+=cost;S.slotDay=nextMonth(S.day)
}
function bills(){
 let msg=''
 if(S.car>=0&&S.day>=S.slotDay){slot();msg+=(S.houseId<0?' 公共车库月卡 ':' 住宅车位续费 ')+cash(house()[4])+'。'}
 if(S.instalments&&S.day>=S.loanDay){gain(-S.loan,'房贷月供');S.instalments--;S.loanDay=nextMonth(S.day);msg+=' 扣月供 '+cash(S.loan)+'。'}
 return msg
}
function assetsUI(){
 let car=S.car<0?'没有私家车':cars[S.car][0]+' · 停在'+hubs[S.carAt].name+'<br>'+(S.houseId<0?'公共车库月卡 ':'住宅车位 ')+cash(house()[4])+'/月 · '+dateLabel(S.slotDay)+' 续费<br>累计车位与临停 '+cash(S.parkingTotal)
 modal('安家与出行','<p>可用存款 '+cash(S.money)+'</p><div class="ticket">'+house()[0]+' · '+housingText()+'<br>'+car+'</div>'+opt(S.houseId<0?'临时住宿':'回家 · '+house()[0],'从当前位置出发','goHome()')+opt('租房','换到离单位更近的地方','homesUI(false)',S.owner)+opt('买房',S.owner?'已购入自住房':'首付 20% · 余款分 240 期','homesUI(true)',S.owner)+opt('买车',S.car>=0?'已有车辆':'车款与首月车位费一并支付','carsUI()',S.car>=0)+'<p>房价、车辆和车位均为游戏设定。限一套自住房和一辆车。</p>')
}
function homesUI(buy){
 let ids=homes.map((_,i)=>i).filter(i=>!buy||homes[i][3]).sort((a,b)=>homes[a][buy?3:2]-homes[b][buy?3:2])
 modal(buy?'买房 · 首付两成':'租房 · 月付','<p>余额 '+cash(S.money)+' · 距离以人民广场为中心。价格为游戏估算。先到附近看房，确认入住才起租。</p>'+ids.map(i=>{
 let [name,n,r,p,c,size,kind,d]=homes[i]
 let km=S.job<0?'':(' · 到单位 '+Math.ceil(lengthOf(course(n,jobSite(S.job))))+' km')
 return opt(name+'　'+(buy?cash(p/10000)+' 万':cash(r)+'/月'),size+'㎡ · 距中心 '+d.toFixed(1)+' km'+km+'<br>'+(buy?'月供 '+cash(Math.ceil(p*.8/240)):p?'房价 '+p/10000+' 万':'首月 '+cash(r))+' · 车位 '+cash(c)+'/月','changeHouse('+i+','+buy+')',!buy&&S.houseId===i)
 }).join(''))
}
function changeHouse(i,buy,yes=false){
 let [name,n,r,p,c,size,kind,d]=homes[i],cost=buy?p*.2:r
 if(S.owner||buy&&!p||!buy&&i===S.houseId)return
 if(!yes||S.loc!==n){
  let here=S.loc===n
  return modal(name,'<p>'+size+' 平方米 · 距人民广场 '+d.toFixed(1)+' km<br>'+({share:'独立卧室，共用厨房和餐桌',loft:'开放式客餐厅，半高隔断睡眠区',suite:'一室一厅，独立卧室',family:'两室一厅，独立厨房',river:'带观景阳台的江景大平层',studio:'紧凑开间，进门小厨房'})[kind]+'</p><div class="ticket">'+(buy?'首付 '+cash(cost)+'，无息分 240 期，每月 '+cash(Math.ceil(p*.8/240)):'月租 '+cash(r)+'，入住付首月，'+(here?dateLabel(nextMonth(S.day))+' 续租':'抵达后再决定')+'。余额不足不续租。')+'<br>可用 '+cash(S.money)+(S.rent?' · 换房后原租期剩余天数不退':'')+'</div>'+
  (here?btn(cost>S.money?'余额不足':'确认入住 · 支付 '+cash(cost),'changeHouse('+i+','+buy+',true)','primary',cost>S.money):opt('去'+hubs[n].name+'附近看房','仅收交通费，抵达后可放弃','journey('+n+',()=>changeHouse('+i+','+buy+'))'))+opt('再比较一下','按价格排序','homesUI('+buy+')'))
 }
 if(!pay(cost,buy?'首付':'月租 · '+name))return
 S.houseId=i;S.home=n?'district':i?'flat':'home';S.rent=buy?0:r;S.owner=buy;S.rentDay=buy?0:nextMonth(S.day)
 if(buy){S.loan=Math.ceil(p*.8/240);S.instalments=240;S.loanDay=nextMonth(S.day)}else S.paid++
 if(!n)hero.position.set(at(S.home).x,.05,at(S.home).z)
 else hero.position.set(stops[3].x,.05,stops[3].z)
 advance(30,-2);homeIn()
}

function carsUI(){
 modal('买车 · 车位另计','<p>存款 '+cash(S.money)+' · '+(S.houseId<0?'公共车库':house()[0])+'车位每月 '+cash(house()[4])+'。交车时付首月，以后每月自动续费。外出另计临停。</p>'+cars.map(([name,p,k],i)=>opt(name+'　'+cash(p),'能耗 ¥'+k+'/km · 今日合计 '+cash(p+house()[4]),'buyCar('+i+')',S.money<p+house()[4])).join(''))
}
function buyCar(i,yes=false){
 let [name,p]=cars[i]
 if(S.car>=0||S.money<p+house()[4])return
 if(!yes)return modal(name,'<p>车款 '+cash(p)+' + 首月车位 '+cash(house()[4])+'。车将送到'+hubs[S.loc].name+'。</p>'+btn('付款 '+cash(p+house()[4]),'buyCar('+i+',true)','primary'))
 S.car=i;S.carAt=S.loc;gain(-p,'买车 · '+name);slot();advance(10);assetsUI()
}
function goHome(){
 if(S.houseId<0)return overnight()
 if(homeHub()!==S.loc)return journey(homeHub(),goHome)
 if(!S.loc)return go(places.indexOf(at(S.home)))
 homeIn()
}
function driving(n){
 let d=Math.ceil(lengthOf(course(S.loc,n,1))),parking=n===homeHub()?0:gap(hubs[n].p,[0,0])<9?36:15
 let cost=Math.ceil(cars[S.car][2]*d),mins=6+Math.round(d*(S.t<600||S.t>=990&&S.t<1170?1.95:1.42))
 return ['自驾',cost+parking,mins,-1,d+' 公里 · 能耗 '+cash(cost)+' · 临停 '+cash(parking),parking,n]
}
