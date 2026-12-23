// Street vignettes. Eligibility, actor, overheard line, situation, two choices.
// Each choice includes minutes, cash, energy, food, mood, result and optional follow-up.
const encounters={
 case:['expo air',2,'师傅，搭把手！','展商推着两只箱子追接驳车。一截样布卷在轮子里，他越扯越紧。',
 ['蹲下拆轮子',18,35,-6,0,2,'轮轴里还卡着一根红头绳。他把样布裹好，扫给你一笔搬运费。','fabric'],
 ['替他喊停接驳车',3,0,0,0,4,'司机开了后门。箱子先上，人挤在中间，后排一片笑。']],
 fabric:['return',2,'那天的箱子，记得伐？','出差回来的展商从包里摸出两个布袋。红头绳现在拴在拉链上。',
 ['帮忙试背，再拍两张样照',24,55,-6,0,3,'他往包里塞了两大瓶水。照片当场就发到了订货群。'],
 ['拿个小袋装早点',4,0,0,16,5,'他把自己没动过的粢饭团也塞了进去。']],
 umbrella:['rain',9,'伞骨断了呀。','阿姨把两袋菜压在腋下。伞向外翻着，雨水顺着袋子往里灌。',
 ['共一把伞，送到楼门口',16,0,-3,0,8,'她记下你的电话，说下回包馄饨多包一份。','wonton'],
 ['替她扎紧袋口',3,0,0,0,3,'她把菜袋反扣在头上，冲进了雨里。']],
 wonton:['return',9,'喏，昨天夜里包的。','阿姨从小保温桶里拧出两碗荠菜馄饨。汤里还漂着一小把蛋皮。',
 ['在台阶上趁热吃',12,0,5,46,8,'她看你喝完汤才说，自己昨晚连夜剁了两斤馅儿。'],
 ['陪她去给值夜班的保安送一份',23,0,0,22,16,'保安把门房唯一的板凳让给了她。三个人站着吃完了。']],
 raincoat:['rain',8,'刹不住，借个纸巾！','骑手停在积水边，后箱一碗汤洒了。他盯着手机里的差评倒计时。',
 ['帮打电话解释',8,0,-1,0,6,'楼上说汤不要了，叫骑手上去擦擦脸。'],
 ['陪他回店重装',22,16,-5,0,4,'店主多套了两层袋子，按补送单给了你一份钱。']],
 breakfast:['early',11,'最后一锅生煎！','隔壁写字楼一口气订了八十个。老板的手全是油，手机还响个不停。',
 ['来四个，底要焦一点',8,-8,4,34,4,'第一口太急，汤溅到了袖口。'],
 ['帮他打包这一锅',32,42,-9,12,1,'你数到第七十九个就没了。老板掀开锅盖，自己那份也拿了出来。']],
 bus:['early',0,'换乘口在哪边？','拖着行李的姑娘第一次来上海。她把手机倒过来又转回去，蓝箭头纹丝不动。',
 ['陪她走一段',15,0,-3,0,7,'她赶上了车，发来一张窗外的高架，说面试完了请你喝茶。','hire'],
 ['把出口画在车票背面',4,0,0,0,3,'她把车票夹在手机壳里，跟着早高峰的人流走了。']],
 hire:['return',0,'我过试工啦！','上回问路的姑娘穿上了奶茶店的围裙。她在街边试推新品，还缺一个试喝员。',
 ['试喝，填口味表',11,0,14,15,4,'你在甜度那一格画了条长长的横线。她说今天第六个嫌甜的了。'],
 ['帮着发完两盘',35,48,-9,0,5,'最后一杯给了等红灯的环卫师傅。她把剩下的推广费分了你一半。']],
 lunch:['noon',3,'拼桌好伐？','小馆的排队号叫到了 86。有人刚好空了一个位子，桌上还摊着一份手绘地图。',
 ['点份工作餐，听听附近的事',19,-16,6,49,6,'对面的人指着地图告诉你，后门有条不用排队的巷子。'],
 ['让给抱孩子的客人',3,0,0,0,6,'小朋友两只手捧着比脸还大的空碗，朝你摆了摆。']],
 closing:['late',15,'今天的花，收摊价！','花摊只剩半桶洋桔梗。摊主正在一枝枝剪掉蔫了的叶子。',
 ['买一小束',4,-9,0,0,15,'报纸裹了三层，最外面正好是明天的天气预报。'],
 ['搭手把花桶搬上车',18,24,-6,0,4,'车斗里给花留了座，人反倒得走回去。']],
 night:['late',10,'最后一车，帮忙点下数？','便利店换班，少了一箱牛奶。司机把货单按在玻璃上，借灯看小字。',
 ['上车一起盘点',30,50,-10,0,-2,'箱子在空周转筐底下。司机重新开了张单子。'],
 ['去隔壁问一声',7,0,-1,10,2,'隔壁没见过那箱奶，倒多给了一瓶临期酸奶。']],
 film:['lane old',4,'能等一辆自行车过去吗？','一位阿姨想重拍年轻时的弄堂照片。她往老门牌底下一站，又笑着捂住了脸。',
 ['找准当年的角度',19,0,-3,0,10,'她说墙上那道粉笔印，是儿子七岁量身高时留下的。','print'],
 ['快拍一张自然的',4,0,0,0,5,'快门落下时，她正好笑得露出了两颗小虎牙。']],
 print:['return',4,'老照片洗好了。','阿姨递给你两张叠在一起的照片。两张里都有同一个修车摊。',
 ['陪她把照片送给摊主',18,0,0,0,16,'摊主戴上老花镜看了半天，指着照片里的年轻人说，是我爸。'],
 ['替她补拍一张全家福',30,56,-6,0,4,'边上的邻居也凑了过来，一家人拍成了半条弄堂。']],
 ticket:['campus egg',6,'短片差一个背影！','学生导演蹲在人行道上比画。剧本上写着，一个人拿着录取通知书，走进风里。',
 ['借他们一个背影',25,30,-5,0,6,'走了六遍。最后一遍风才真的刮起来。','movie'],
 ['帮忙扇纸板造风',10,0,-2,0,7,'通知书被吹飞了。导演愣了一下，说这条留着。']],
 movie:['return',6,'片尾有你名字！','学生导演借了块白墙做路演，片尾字幕里连扇风的人都有署名。',
 ['坐下看完首映',28,0,12,0,12,'你走进风里那一刻，旁边的小孩问，后来他考上哪儿啦？'],
 ['替他们收放映器材',17,25,-4,0,4,'片尾最后一格停在你的背影上。导演截了张图发给你。']],
 wetland:['park marsh beach',12,'嘘，看芦苇后面。','戴望远镜的女孩把记录本翻到新的一页，纸上画了三只长腿的鸟。',
 ['坐下等它们出来',23,0,14,0,9,'先出来的是一只猫。鸟全飞起来了，正好数清一共十一只。'],
 ['帮她收走岸边的塑料袋',10,0,-3,0,7,'芦苇重新立了起来。她偷偷在记录本末尾画了个你。']],
 quay:['port air works',7,'来个人压一下篷布！','江风鼓起蓝篷布，几箱样品快被掀下来。装卸工腾不出手去拴绳。',
 ['帮着捆牢这车货',31,58,-12,0,1,'绳结打完，掌心勒出了两条通红的印子。'],
 ['跑去传达室喊人',6,0,-2,0,5,'门卫拎着一捆旧自行车内胎过来，三两下就绑好了。']],
 demo:['tech tower mall',14,'借两分钟试用一下？','体验摊的屏幕上，连“同意”两个字都没显示全。产品经理把椅子让了出来。',
 ['按自己的习惯测一遍',25,44,-5,0,-1,'你找到三个退不出去的页面。他一边记一边叹气。'],
 ['只做问卷，领咖啡',6,0,11,0,1,'最后一道问你是否会推荐给朋友。你老老实实地勾了不会。']],
 radio:['any',11,'收音机咋又没声了？','爷叔拎着小收音机，一走到这棵树下面，评弹就断了。',
 ['陪他挪到对街听一段',17,0,9,0,8,'挪了两步，唱词正好接上。他跟着哼了两句，又说自己五音不全。'],
 ['借他手机听一会儿',6,0,0,0,4,'他把耳朵贴在扬声器上，小声问能不能往回倒一句。']],
 keys:['any',1,'有没有看见串钥匙？','一串钥匙掉进停车架底下。失主抱着一只猫，腾不出手。',
 ['趴下去帮她钩出来',12,0,-3,0,8,'钥匙圈挂着个小鱼干。她加了你好友，问下次能不能帮个忙。','cat'],
 ['帮她抱一会儿猫',5,0,0,0,5,'猫一直往你口袋里钻，分别时留下一片白毛。']],
 cat:['return',1,'它居然还认得你。','上回丢钥匙的姑娘要出差，猫不肯进航空箱。宠物店就在街对面。',
 ['帮她送去寄养',25,45,-6,0,6,'你一路举着钥匙圈上的小鱼干，猫老老实实地跟着走了。'],
 ['陪猫坐一会儿',12,0,6,0,8,'它在你鞋面上趴了十分钟，最后自己走进了箱子。']],
 parcels:['any',8,'两栋楼都叫八号！','送件员左手一箱水果，右手一摞文件。两个门牌只差一个“甲”字。',
 ['带他找对楼栋',16,22,-5,0,4,'收货的大姐指了指地上两箱水果，这周已经送错三回了。'],
 ['替他打物业电话',6,0,0,0,4,'物业让他看门上贴的福字，倒着的那家才是甲。']],
 bike:['any',13,'车链掉了，急着打卡。','一个穿工装的小伙把共享单车倒了过来。手上全是油，衬衫倒还干净。',
 ['抬住后轮搭把手',9,0,-3,0,6,'链条咔嗒一声扣上了。他蹬出去老远，还回头喊了句谢谢。'],
 ['请他坐一站公交',3,-2,0,0,7,'他跑上车的时候，司机刚好把门重新打开。']],
 chess:['any',5,'帮我盯着，别让他悔棋！','老棋摊围了三层人。红方去买水了，黑方一直把手搭在马上。',
 ['留着看完这盘棋',22,0,11,0,10,'红方回来直接将军。黑方一直惦记的那匹马，根本就没用上。'],
 ['买两瓶水替他们解围',5,-6,3,0,6,'两个人一人接过一瓶，默契地把棋子全扫了回去。']],
 drum:['any',16,'你帮我数四拍好不好？','背着鼓棒的少年在路边练习。他把书包当底鼓，脚一踩就往外跑。',
 ['一起合一段',14,0,-3,0,10,'你数着拍子，他敲完了一整首。等车的几个小孩都在跟着点头。'],
 ['借他靠一下你的鞋',4,0,0,0,4,'书包稳住了。少年敲完最后一拍，又用袖子擦干净你的鞋面。']],
 sale:['any',15,'旧书两本五块！','旧书摊被风吹得乱翻页。最上面一本上海地图册，夹着半张电影票。',
 ['挑两本坐下翻翻',15,-5,5,0,12,'你照着老地图找了半天，脚下这条路以前竟是条小河。'],
 ['帮忙把纸箱搬到背风处',13,15,-5,0,3,'最底下那箱全是字典。摊主付钱时笑着说，知识有分量吧。']]
}
let encounter=null,streetGap=0
const streetActors=new Map(),bubble=$('chatter'),bubblePoint=new T.Vector3()
function clearEncounter(){
 if(encounter)encounter.actor.visible=false
 encounter=null;bubble.hidden=true
}
function streetBook(){
 return S.streetBook??={day:S.day,today:[],recent:[],pending:{},log:[]}
}
function drawEncounter(){
 const b=streetBook()
 if(b.day!==S.day){b.day=S.day;b.today=[]}
 const follow=Object.keys(b.pending).filter(k=>b.pending[k]<=S.day&&!b.today.includes(k))
 if(follow.length)return follow[Math.floor(Math.random()*follow.length)]
 if(S.t<1200&&!b.today.includes('referral')&&S.day>=S.hireAt-2&&Math.random()<.24&&checkHiring(true))return 'referral'
 const person=streetSingle(b);if(person)return person
 const tags=['any',S.loc?districts[S.loc][1]:'lane',rain()?'rain':'dry',S.t<600?'early':S.t>=1080?'late':S.t>=660&&S.t<840?'noon':'afternoon']
 let pool=Object.keys(encounters).filter(k=>!b.today.includes(k)&&encounters[k][0].split(' ').some(t=>tags.includes(t)))
 let fresh=pool.filter(k=>!b.recent.includes(k));if(fresh.length)pool=fresh
 let local=pool.filter(k=>encounters[k][0]!=='any')
 if(local.length&&Math.random()<.72)pool=local
 return pool[Math.floor(Math.random()*pool.length)]||null
}
function meetOnFoot(dx,dz){
 const pos=hero.position
 if(encounter){
  let {actor,day}=encounter
  let x=pos.x-actor.position.x,z=pos.z-actor.position.z
  if(day!==S.day||Math.hypot(x,z)>9)clearEncounter()
  else actor.rotation.y=Math.atan2(x,z)
  return
 }
 streetGap-=Math.hypot(dx,dz)
 if(streetGap>0||S.t>=1439)return
 const id=drawEncounter()
 if(!id){streetGap=12;return}
 // Keep passers-by on the pavement, beside the player rather than in their path.
 const side=dx<0?-1:1
 for(let [u,v] of [[1.75,-.8],[-1.75,-.8],[1.5,.25],[-1.5,.25],[0,-1.5],[0,1.5]]){
  const x=pos.x+u*side,z=pos.z+v
  if(S.loc?!canStand(x,z):Math.abs(x)>40||z< -12.6||z>20||z<1&&z> -5||z>4.2&&z<10.6)continue
  const b=streetBook(),style=encounters[id][1]
  if(!streetActors.has(style))streetActors.set(style,human(x,z,coats[style%coats.length],0x342723,style))
  let actor=streetActors.get(style)
  actor.position.set(x,.052,z);actor.rotation.y=Math.atan2(pos.x-x,pos.z-z);actor.visible=true
  b.today.push(id);b.recent=[id,...b.recent.filter(k=>k!==id)].slice(0,10)
  encounter={id,actor,day:S.day};streetGap=7+Math.random()*12
  bubble.textContent=encounters[id][2]+' ›';save();return
 }
 streetGap=.8
}
function streetBubble(){
 if(!encounter)return
 if(panel.open){bubble.hidden=true;return}
 const p=bubblePoint.copy(encounter.actor.position);p.y=2.12;p.project(camera)
 const w=innerWidth,h=innerHeight
 bubble.hidden=false
 const x=clamp((1+p.x)*w*.5,100,w-100),y=clamp((1-p.y)*h*.5-12,w<741&&h>540?207:124,h-98)
 bubble.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)'
}
function streetEffect(a){
 let fields=[a[1]+' 分钟']
 for(let i=2;i<=5;i++)if(a[i])fields.push(['','','现金','精力','饱腹','心情'][i]+(a[i]>0?' +':' ')+a[i])
 return fields.join(' · ')
}
function streetChat(){
 if(!encounter||panel.open||indoors||aerial)return
 let [kind,,title,text,...actions]=encounters[encounter.id]
 if(kind==='hire')return inviteUI()
 if(kind==='social')return meetCute(+encounter.id.slice(4),true)
 modal(title,'<small>'+hubs[S.loc].name+' · '+(kind==='return'?'又见面了':'街头偶遇')+'</small><p>'+text+'</p>'+actions.map((a,i)=>opt(a[0],streetEffect(a),'streetAnswer('+i+')',S.energy+a[3]<0||S.money+a[2]<0&&a[2]<0)).join('')+opt('我赶时间，先走了','不花时间','clearEncounter();closeBox()'))
}
function streetAnswer(i){
 if(!encounter)return
 let k=encounter.id,[tag,,title]=encounters[k],a=encounters[k][4+i]
 if(!a||S.energy+a[3]<0||a[2]<0&&S.money+a[2]<0)return
 let b=streetBook()
 if(a[2])gain(a[2],a[0])
 if(tag==='return')delete b.pending[k]
 if(a[7])b.pending[a[7]]=S.day+1
 b.log.unshift([S.day,hubs[S.loc].name,title,a[0],a[6]]);b.log.length=Math.min(b.log.length,24)
 clearEncounter();advance(a[1],a[3],a[4],a[5])
 modal(title,'<p>'+a[6]+'</p><small>'+streetEffect(a)+'</small>'+btn('继续走','closeBox()','primary'))
}
function encountersUI(){
 let b=streetBook()
 modal('街头相遇','<p>走路时留意路边的橙色招呼。点开可以搭话，赶时间就直接走。有些人隔天还会遇见。</p>'+b.log.map(([d,l,t,a,r])=>'<div class="ticket"><small>第 '+d+' 天 · '+l+'</small><b>'+t+'</b><p>'+a+'。'+r+'</p></div>').join(''))
}
