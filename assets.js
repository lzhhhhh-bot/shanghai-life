// Fictional prices for the simulation. Lease is weekly, dedicated parking is prepaid monthly.
const homes=[
 ['春风里合租',0,760,0,650],['梧桐公寓',0,1080,0,890],
 ['松江大学城一居',14,460,1380000,240],['莘庄两居',19,870,3050000,450],
 ['张江人才公寓',4,980,3820000,560],['陆家嘴江景房',8,2180,8650000,1500],
 ['临港新城小户型',12,390,960000,180],['嘉定安亭一居',13,420,1180000,230]]
const cars=[['二手小两厢',15800,.72],['新能源小车',59800,.19],['家用轿车',119800,.56]]
function house(){return homes[S.houseId]}
function homeHub(){return house()[1]}
function garageInit(a){
 a.houseId??=a.home==='flat'?1:0;a.car??=-1;a.loan??=0;a.instalments??=0;a.owner??=false
 a.carAt??=a.loc;a.parkingTotal??=0
}
function nextMonth(d){
 let a=dateOf(d),last=new Date(Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+2,0))
 return d+Math.round((Date.UTC(a.getUTCFullYear(),a.getUTCMonth()+1,Math.min(last.getUTCDate(),a.getUTCDate()))-a)/86400000)
}
function slot(){
 let cost=house()[4];gain(-cost,'住宅车位 · '+house()[0]);S.parkingTotal+=cost;S.slotDay=nextMonth(S.day)
}
function bills(){
 let msg=''
 if(S.car>=0&&S.day>=S.slotDay){slot();msg+=' 住宅车位续费 '+cash(house()[4])+'。'}
 if(S.instalments&&S.day>=S.loanDay){gain(-S.loan,'房贷月供');S.instalments--;S.loanDay=nextMonth(S.day);msg+=' 扣月供 '+cash(S.loan)+'。'}
 return msg
}
function assetsUI(){
 let car=S.car<0?'没有私家车':cars[S.car][0]+' · 停在'+hubs[S.carAt].name+'<br>住宅车位 '+cash(house()[4])+'/月 · '+dateLabel(S.slotDay)+' 续费<br>累计车位与临停 '+cash(S.parkingTotal)
 modal('安家与出行','<p>可用存款 '+cash(S.money)+'</p><div class="ticket">'+house()[0]+' · '+(S.owner?'自有住房 · 剩 '+S.instalments+' 期':'周租 '+cash(S.rent))+'<br>'+car+'</div>'+opt('回家 · '+house()[0],'从当前位置出发','goHome()')+opt('租房','换到离单位更近的地方','homesUI(false)',S.owner)+opt('买房',S.owner?'已购入自住房':'首付 20% · 余款分 240 期','homesUI(true)',S.owner)+opt('买车',S.car>=0?'已有车辆':'车款与首月车位费一并支付','carsUI()',S.car>=0)+'<p>房价、车辆和车位均为游戏设定。限一套自住房和一辆车。</p>')
}
function homesUI(buy){
 modal(buy?'买房 · 首付两成':'租房 · 每周结算','<p>余额 '+cash(S.money)+' · 搬家后车位下期按新址计费。新家在附近站点步行范围内。</p>'+homes.map(([name,n,r,p,c],i)=>{
 if(buy&&!p)return ''
 let km=S.job<0?'':(' · 上班 '+Math.ceil(lengthOf(course(n,S.job+1)))+' km')
 return opt(name+'　'+(buy?cash(p/10000)+' 万':cash(r)+'/周'),(buy?'首付 '+cash(p*.2)+' · 月供 '+cash(Math.ceil(p*.8/240)):'搬家费 ¥280')+' · 车位 '+cash(c)+'/月'+km,'changeHouse('+i+','+buy+')',!buy&&S.houseId===i)
 }).join(''))
}
function changeHouse(i,buy,yes=false){
 let [name,n,r,p,c]=homes[i],cost=buy?p*.2:280
 if(S.owner||buy&&!p||!buy&&i===S.houseId)return
 if(!yes)return modal(name,'<p>现有存款 '+cash(S.money)+'。'+(buy?'首付 '+cash(cost)+'，按游戏内无息分期，每月 '+cash(Math.ceil(p*.8/240))+'，共 240 期。':'搬家费 ¥280，下一次扣租改为 '+cash(r)+'。')+'住宅车位每月 '+cash(c)+'。签约不改变你和车辆当前的位置。</p>'+btn(cost>S.money?'余额不足':'签约并付款','changeHouse('+i+','+buy+',true)','primary',cost>S.money))
 if(!pay(cost,buy?'首付':'搬家'))return
 S.houseId=i;S.home=n?'district':i?'flat':'home';S.rent=buy?0:r;S.owner=buy
 if(buy){S.loan=Math.ceil(p*.8/240);S.instalments=240;S.loanDay=nextMonth(S.day)}
 advance(30,-2);assetsUI()
}
function carsUI(){
 modal('买车 · 车位另计','<p>存款 '+cash(S.money)+' · '+house()[0]+'车位每月 '+cash(house()[4])+'。交车时付首月，以后每月自动续费。外出另计临停。</p>'+cars.map(([name,p,k],i)=>opt(name+'　'+cash(p),'能耗 ¥'+k+'/km · 今日合计 '+cash(p+house()[4]),'buyCar('+i+')',S.money<p+house()[4])).join(''))
}
function buyCar(i,yes=false){
 let [name,p]=cars[i]
 if(S.car>=0||S.money<p+house()[4])return
 if(!yes)return modal(name,'<p>车款 '+cash(p)+' + 首月车位 '+cash(house()[4])+'。车将送到'+hubs[S.loc].name+'。</p>'+btn('付款 '+cash(p+house()[4]),'buyCar('+i+',true)','primary'))
 S.car=i;S.carAt=S.loc;gain(-p,'买车 · '+name);slot();advance(10);assetsUI()
}
function goHome(){
 if(homeHub()!==S.loc)return journey(homeHub(),goHome)
 if(!S.loc)return go(S.houseId)
 homeIn()
}
function driving(n){
 let d=Math.ceil(lengthOf(course(S.loc,n,1))),parking=n===homeHub()?0:gap(hubs[n].p,[0,0])<9?36:15
 let cost=Math.ceil(cars[S.car][2]*d),mins=6+Math.round(d*(S.t<600||S.t>=990&&S.t<1170?1.95:1.42))
 return ['自驾',cost+parking,mins,-1,d+' 公里 · 能耗 '+cash(cost)+' · 临停 '+cash(parking),parking,n]
}
