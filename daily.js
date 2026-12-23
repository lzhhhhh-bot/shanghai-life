const localEats=[
 ['黄河路小馆','排骨年糕',29],['梧桐西餐社','老上海炸猪排',35],['西点屋','蝴蝶酥配红茶',26],['老弄堂','鲜肉月饼',12],
 ['园区食堂','黑椒牛柳饭',22],['南翔点心','蟹粉小笼',38],['公园茶室','桂花酒酿圆子',16],['虹桥简餐','八宝辣酱盖饭',25],
 ['滨江餐吧','烟熏三文鱼三明治',42],['徐家汇小馆','罗宋汤配面包',24],['大学路夜宵','葱烤大排面',21],['片场盒饭','红烧狮子头饭',19],
 ['湖畔食铺','咸肉菜饭',18],['安亭面馆','黄鱼面',29],['大学城食堂','双拼鸡腿饭',14],['码头砂锅','鱼头豆腐汤',30],
 ['水巷人家','阿婆肉粽',12],['南桥老铺','奉贤海棠糕',9],['海边排档','椒盐鱿鱼',30],['莘庄点心','鲜肉锅贴',15],
 ['桃浦小食','四喜烤麸饭',18],['航站快餐','咖喱鸡饭',28],['东滩农家','崇明糕',11],['高行汤面','雪菜肉丝面',17],
 ['碧云餐厅','番茄牛腩饭',27],['校园小灶','鱼香肉丝盖饭',15],['三林老街','三林肉皮汤',22],['周浦夜市','烤串拼盘',26],['花园小馆','荠菜大馄饨',18]]
// Name, cash, minutes, food, energy, mood
const meals={
 早点:[['大饼夹油条',6,10,37,1,2],['咸豆浆',5,7,22,4,3],['粢饭糕',4,6,26,1,2],['蛋饼加里脊',11,10,49,3,4],['蟹壳黄',5,7,23,2,4]],
 面点:[['双档粉丝汤',18,15,51,4,6],['辣肉拌面',19,15,56,3,7],['鲜肉生煎',13,12,43,3,4],['三虾面',58,24,76,9,17],['小馄饨',10,10,38,2,4]],
 本帮菜:[['油爆虾',43,26,61,5,15],['红烧肉百叶结',36,28,79,4,12],['腌笃鲜',32,24,63,7,10],['熏鱼冷面',24,15,53,3,7],['响油鳝丝',48,30,72,7,16]],
 夜市:[['烤羊肉串',18,15,45,2,9],['酒酿小圆子',12,12,28,3,7],['小龙虾',68,40,60,6,24],['砂锅麻辣烫',21,20,62,3,8],['炸年糕',7,8,28,1,4]],
 便利店:[['金枪鱼饭团',8,7,35,1,1],['茶叶蛋',2,3,13,0,1],['关东煮',11,7,36,4,4],['热牛奶',6,4,18,6,2],['三明治',13,6,42,2,3],['照烧鸡便当',18,9,59,3,3]],
 茶饮:[['美式咖啡',15,8,2,25,2],['桂花拿铁',23,12,9,23,7],['茉莉奶绿',14,10,12,12,8],['冰镇酸梅汤',8,7,5,9,5],['白桃乌龙',12,10,4,14,4]],
 甜品:[['鲜奶小方',16,9,24,3,9],['双酿团',9,6,23,2,6],['条头糕',6,5,19,1,4],['绿豆百合汤',10,8,21,5,5]],
 做饭:[['葱油拌面',0,15,42,0,3],['番茄炒蛋饭',6,20,59,2,5],['皮蛋瘦肉粥',7,25,52,8,5],['咸肉菜饭',10,28,71,3,8],['糖醋小排',18,40,80,6,14],['油焖笋',9,20,46,4,8]]}
let dishes=[],dishSource=null,mealIntro=''
function tastedHere(i){return !!S.foodStamps?.includes(i)}
function foodPocket(){
 return (S.lunch?opt('吃掉外带 · '+S.lunch.name,'5 分钟 · 饱腹 +'+S.lunch.food+' · 心情 +'+S.lunch.mood,'unpackMeal()'):'')+
 opt('沪味集章簿　'+(S.foodStamps?.length||0)+' / '+localEats.length,'找下一家小店，尝过的招牌能带回家做','foodBook()')
}
function foodBook(){
 const sorted=localEats.map((_,i)=>i).sort((a,b)=>gap(hubs[a].p,hubs[S.loc].p)-gap(hubs[b].p,hubs[S.loc].p))
 modal('沪味集章簿','<p>尝过 '+(S.tastes?.length||0)+' 种吃食。到店吃招牌，或带走吃完就盖章。家里开火时可翻出这些菜谱。</p>'+
 sorted.map(i=>{
  let [shop,name,p]=localEats[i],district=i?districts[i][0]:'春风里'
  return opt((tastedHere(i)?'已尝 · ':'')+district+'　'+name,shop+' · '+cash(p)+(i===S.loc?' · 步行到店':' · 地图看位置'),i!==S.loc?'mapUI('+i+')':i?'if(aerial)leaveMap();walkToStop(5)':'go(4)')
 }).join(''))
}
function eatery(type='home',before='',tab=''){
 let [title,special,price]=localEats[S.loc],hour=S.t/60
 let groups=type==='home'?['做饭',...(S.foodStamps?.length?['学来的菜']:[])]:type==='food'?['便利店','茶饮','甜品']:type==='cafe'?['茶饮','甜品']:['招牌','面点','本帮菜',hour<11?'早点':hour>=17?'夜市':'甜品','茶饮']
 if(!tab)mealIntro=before
 tab=groups.includes(tab)?tab:groups[0]
 const slot=hour<11?'早点':hour>=17?'夜市':'本帮菜'
 const daily=meals[slot][(S.day+S.loc)%meals[slot].length]
 const recipe=[special,price,18,price<14?37:66,5,10]
 let menu=tab==='招牌'?[recipe,[daily[0]+' · 今日价',Math.floor(daily[1]*.8),...daily.slice(2)]]:tab==='学来的菜'?S.foodStamps.map(n=>{
  let [,name,p]=localEats[n];return [name,Math.ceil(p*.5),35,p<14?37:66,5,10]
 }):meals[tab]
 dishes=menu.map(a=>a.slice());dishSource={type,tab,loc:S.loc}
 if(tab==='做饭'&&S.bond[0]>=3)dishes[0][3]=62
 let carry=['招牌','便利店','面点','本帮菜','夜市','早点'].includes(tab)
 modal(({home:'家里开火',food:'邻里便利店',cafe:'弄堂咖啡'})[type]||title,mealIntro+
 '<p>'+clock(S.t)+'　余额 '+cash(S.money)+'　饱腹 '+Math.round(S.food)+'</p><div class="dishTabs">'+groups.map(g=>btn(g,"eatery('"+type+"','','"+g+"')",tab===g?'selected':'')).join('')+'</div>'+
 (tab==='招牌'?'<small>'+(tastedHere(S.loc)?'这家的招牌已收进菜谱。':'头一回尝招牌，吃完记得回家试着做。')+'</small>':'')+
 dishes.map(([n,p,t,f,e,m],i)=>{
  let short=p>0&&p>S.money
  return '<div style="display:flex;align-items:stretch;gap:5px">'+opt(n+'　'+(p?cash(p):'家里有料'),t+' 分钟 · 饱腹 +'+f+' · 精力 +'+e+' · 心情 +'+m,'dine('+i+')',short)+
  (carry&&!S.lunch?btn('打包','packMeal('+i+')','',short):'')+'</div>'
 }).join('')+(carry&&!S.lunch?'<small>打包用 5 分钟，精力和心情收益减半。点「生活」可随时吃，只能带一份。</small>':'')+
 (type==='home'?'':foodPocket()))
}
function serveMeal(item){
 const {name,time,food,energy,mood,stamp}=item
 S.tastes??=[];if(!S.tastes.includes(name))S.tastes.push(name)
 let fresh=stamp!=null&&!tastedHere(stamp)
 if(fresh){S.foodStamps??=[];S.foodStamps.push(stamp)}
 advance(time,energy,food+time/18,mood);closeBox()
 notify(name+' · 饱腹 '+Math.round(S.food)+(fresh?' · 新菜谱已收好':' · 已尝 '+S.tastes.length+' 种'))
}
function orderMeal(i,pack){
 if(!dishSource||!dishes[i]||dishSource.loc!==S.loc||pack&&S.lunch)return
 let [n,p,t,f,e,m]=dishes[i]
 let stamp=dishSource.tab==='招牌'&&i===0?S.loc:null
 if(!pay(p,n))return
 dishSource=null
 let item={name:n.replace(' · 今日价',''),food:f,time:t,energy:e,mood:m,stamp}
 if(!pack)return serveMeal(item)
 S.lunch={...item,time:5,energy:Math.floor(e/2),mood:Math.floor(m/2)}
 advance(5);closeBox();notify(n+' 已打包 · 在「生活」里吃')
}
function dine(i){orderMeal(i,false)}
function packMeal(i){orderMeal(i,true)}
function unpackMeal(){
 if(!S.lunch)return
 let item=S.lunch;S.lunch=null;serveMeal(item)
}
const leisure=[['慢跑两公里',0,21,-12,11,4],['坐着晒太阳',0,20,12,12],['找人下象棋',0,35,-2,14,5],['速写街景',5,32,-4,12,1],['逛二手书摊',8,25,3,10],['听街头弹唱',0,18,6,9],['约朋友喝茶',26,50,9,21,0],['打两局街机',12,20,-3,16]]
const neighbourChores=[null,
 ['替老板把唱片按年份归架',5],['借把皮尺，给临时模特改裤脚',3],['帮阿叔给旧底片编号',5],['给机翼换上轻一点的接头',2],
 ['跟茶客学两句开篇',0],['画下梧桐树底下那排藤椅',1],['帮忙给外地展商指路',0],['蹲到江边等渡船驶入镜头',1],
 ['给蝴蝶兰换水苔',3],['帮鼓手扛音箱上二楼',4],['帮邻座把两段画面接起来',2],['沿湖捡满一袋漂来的塑料瓶',4],
 ['跟老师傅拆一回化油器',3],['给学弟的社团活动排个期',5],['帮摊主把货搬上小推车',4],['跟船娘学打缆绳结',3],
 ['帮阿姨看一炉塌饼',3],['踩着退潮的水线慢跑',4],['给不同品种的梅花画小像',1],['帮策展人挪出一条参观路线',5],
 ['跟老法师练追焦',2],['替观鸟队记下鸟群的数量',5],['跟师傅熬一小罐葱油',3],['帮摊主给手作耳环拍照',1],
 ['帮票友给台下报幕',0],['接过龙尾跟着队伍走两圈',4],['替摊主吆喝最后一锅生煎',0],['跟护林员辨树，画一页叶脉',1]]
function canPractise(s){return s!=null&&!once('freePractice')&&S.skill[s]<5}
function practiseHint(s){return canPractise(s)?' · '+skills[s]+' +1':''}
function practise(s){if(canPractise(s)){S.skill[s]++;mark('freePractice')}}
function pastimes(k){
 const event=k==='event'&&S.loc>0
 let bonus=''
 if(event){
  let [chore,skill]=neighbourChores[S.loc],used=once('local'+S.loc)
  bonus='<p>这里每天只能选一件事。</p>'+opt(districts[S.loc][3],used?'明天再来':'40 分钟 · 心情 +16','enjoyLocal()',used)+
   opt(chore,used?'明天再来':'55 分钟 · 精力 −10 · 心情 +5'+practiseHint(skill),'helpNeighbour()',used||S.energy<10)
 }
 modal(event?districts[S.loc][2]:'附近走走',bonus+'<p>日常练习和街坊帮忙每天共可提升一次能力，最多练到 5 级。</p>'+
 leisure.map(([n,p,t,e,h,s],i)=>opt((i===1&&rain()?'躲进屋檐听雨':n)+'　'+(p?cash(p):'免费'),once('fun'+i)?'明天再来':t+' 分钟 · 精力 '+(e>0?'+':'')+e+' · 心情 +'+h+practiseHint(s),'relax('+i+')',once('fun'+i)||p>0&&S.money<p||S.energy+e<0)).join(''))
}
function helpNeighbour(){
 let key='local'+S.loc;if(!S.loc||once(key)||S.energy<10)return
 let [task,s]=neighbourChores[S.loc],hint=practiseHint(s)
 mark(key);practise(s);advance(55,-10,0,5);closeBox();notify(task+hint)
}
function relax(i){
 let [n,p,t,e,h,s]=leisure[i]
 if(once('fun'+i)||S.energy+e<0||!pay(p,n))return
 let hint=practiseHint(s);mark('fun'+i);practise(s);advance(t,e,0,h);closeBox();notify((i===1&&rain()?'檐下听雨':n)+' · 心情 '+Math.round(S.mood)+hint)
}
