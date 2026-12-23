// Shared wallet. S.money remains the sole spendable balance for the whole game.
// Each row corresponds to the three existing career tiers of a love interest.
const familyWages=[
 [5300,8900,13600],[5600,8600,14200],[5100,7600,11500],[5800,9300,13500],
 [4900,7100,10600],[5700,9400,15900],[5200,9800,14600],[5500,8200,12100]
]
const houseCare=['轮流带娃','工作日托育','伴侣调成短班']
function sharedHome(){return S.family?.id!=null}
function kinName(){return singles[S.family.id][0]}
function partnerWage(i){return familyWages[i][S.love.contacts[i].job]}
function familyStatus(){
 const f=S.family
 if(!sharedHome())return '恋人'
 return f.married?'已婚':'同居'
}
function familyLink(){
 const f=S.family,i=S.love.partner
 if(!f&&i===null)return ''
 let title=sharedHome()?familyStatus()+' · '+kinName():i!==null?'一起生活':f.child||f.due?'我的家':'家庭账本'
 let note=sharedHome()?nextFamilyStep():i!==null?'商量同居 · 查看两个人的预算':f?.child||f?.due?'孩子和家庭账本':'查看收支明细'
 return opt(title,note,'familyUI()')
}
function nextFamilyStep(){
 let f=S.family
 if(S.houseId<0)return '先找住处 · 目前按临时住宿计费'
 if(f.child)return f.child.name+' · '+childAge()+' · '+(!sharedHome()&&!f.care?'自己带娃':houseCare[f.care])
 if(f.due)return '还有 '+(f.due-S.day)+' 晚迎接宝宝'
 if(f.married)return '商量要孩子 · 查看家庭收支'
 return '一起住了 '+(S.day-f.since)+' 晚 · 商量结婚'
}
function childAge(){
 let d=S.day-S.family.child.born
 return d===0?'今天出生':d<30?'出生 '+d+' 天':'长大了 · '+d+' 天'
}
function weekday(day){let d=dateOf(day).getUTCDay();return d>0&&d<6}
function familyMonth(){
 let f=S.family,d=dateOf(S.day),key=d.getUTCFullYear()+' 年 '+(d.getUTCMonth()+1)+' 月'
 if(f.months[0]?.key!==key){
  f.months.unshift({key,start:S.money,mine:0,theirs:0,transfer:0,spent:0,groups:{},end:S.money})
  f.months.length=Math.min(12,f.months.length)
 }
 return f.months[0]
}
function familyCategory(label){
 if(/月租|房贷|首付|青旅/.test(label))return '住房'
 if(/车位|车库|通勤|买车/.test(label))return '交通'
 if(/宝宝|托育/.test(label))return '育儿'
 if(/结婚|婚宴|约会/.test(label))return '婚恋'
 return '吃喝及其他'
}
// Called before gain mutates the wallet, including existing rent, vehicle and payroll entries.
function familyEntry(n,label,source){
 if(!S.family||!n)return
 let a=familyMonth()
 if(source==='transfer')a.transfer+=n
 else if(source==='partner')a.theirs+=n
 else if(n>0)a.mine+=n
 else{
  let k=source||familyCategory(label)
  a.spent-=n;a.groups[k]=(a.groups[k]||0)-n
 }
 a.end=S.money+n
 let recent=S.family.recent??=[];recent.unshift([S.day,label,n]);recent.length=Math.min(40,recent.length)
}
function familyBooks(idx=0){
 let f=S.family;familyMonth()
 let a=f.months[idx],net=a.mine+a.theirs-a.spent
 let html='<div class="stub">'+a.key+'　/　实收实付<b>本月结余 '+(net>0?'+':'')+cash(net)+'</b>期初 '+cash(a.start)+'　资金转入转出 '+cash(a.transfer)+'<br>期末余额 '+cash(a.end)+'</div>'+
 '<div class="balance"><span>我的到账收入</span><b>+'+cash(a.mine)+'</b><span>伴侣工资到账</span><b>+'+cash(a.theirs)+'</b>'+
 Object.entries(a.groups).map(([k,v])=>'<span>'+k+'</span><b>−'+cash(v)+'</b>').join('')+'<span>合计支出</span><b>−'+cash(a.spent)+'</b></div><small>存款合并与分开只记转账。月薪按实际到账日期入账，未发部分另列。</small>'+
 '<div class="row">'+btn('上个月','familyBooks('+(idx+1)+')','',idx+1>=f.months.length)+btn('回家','familyUI()')+btn('下个月','familyBooks('+(idx-1)+')','',idx===0)+'</div>'
 if(!idx)html+='<p>最近流水</p>'+(f.recent||[]).filter(([d])=>d>=f.opened&&dateOf(d).getUTCMonth()===dateOf(S.day).getUTCMonth()&&dateOf(d).getUTCFullYear()===dateOf(S.day).getUTCFullYear()).map(([d,k,v])=>'<small>第 '+d+' 天　'+k+'　'+(v>0?'+':'')+v+'</small>').join('')
 modal('家庭账本',html)
}
function morningCosts(){
 let f=S.family,lines=[],on=weekday(S.day),working=sharedHome(),kid=f.child
 if(working){
  if(!once('familyMeal'))lines.push(['伴侣餐费',32,'家用'])
  if(S.houseId>=0)lines.push(['水电日用',8,'家用'])
  else lines.push(['伴侣临时床位',48,'住房'])
  if(on)lines.push(['伴侣通勤',8,'交通'])
 }
 if(kid){
  lines.push([S.day-kid.born<30?'宝宝奶粉和尿布':'宝宝餐食和用品',S.day-kid.born<30?48:38,'育儿'])
  if(f.care===1&&on)lines.push(['工作日托育',86,'育儿'])
 }
 return lines
}
function familyNight(){
 const f=S.family
 if(!f||f.closed===S.day)return ''
 f.closed=S.day
 let message='',active=sharedHome()
 if(active&&weekday(S.day)){
  let rate=f.child&&f.care===2 ? .6 : 1
  f.pending+=partnerWage(f.id)*rate/workDays()
 }
 if(active&&dateOf(S.day+1).getUTCDate()===1&&f.pending){
  let payNow=Math.round(f.pending);f.pending=0
  gain(payNow,kinName()+' · 月底工资','partner')
  message+=kinName()+'发薪 '+cash(payNow)+'。'
 }
 let total=0
 for(let [title,n,cat] of morningCosts()){gain(-n,title,cat);total+=n}
 if(total)message+='昨日家用 '+cash(total)+'。'
 f.tired=f.child&&f.care===0&&!once('familyCare')?8:0
 return message
}
function familyDawn(){
 const f=S.family
 if(!f)return ''
 familyMonth()
 if(f.tired)S.energy=Math.max(0,S.energy-f.tired)
 let msg=''
 if(f.due&&S.day>=f.due){
  f.child={name:f.babyName,born:S.day};f.due=0;S.mood=100
  msg='<div class="stub">第 '+S.day+' 天 · 宝宝出生了<b>你好，'+f.child.name+'</b>小手一下握住了你的手指。你没敢动，连手机都让人替你拿着。</div>'
 }else if(f.child&&S.day===f.child.born+30)msg='<div class="ticket">'+f.child.name+'扶着床沿走了两步，摇篮收起来了。以后每天的用品费降至 ¥38。</div>'
 else if(f.due)msg='<p>还有 '+(f.due-S.day)+' 晚迎接'+f.babyName+'。</p>'
 if(f.tired)msg+='<small>昨晚轮到你起夜，精力 −8。回家陪孩子可以减轻负担。</small>'
 if(S.money<0)msg+='<p>账户透支了，接单或领薪会先补上缺口。</p>'
 if(msg||dateOf(S.day).getUTCDate()===1)msg+=opt('看看家里','安排照看和收支','familyUI()')
 return msg
}
function moveTogether(i){
 if(S.love.partner!==i||sharedHome()||S.houseId<0)return
 const c=S.love.contacts[i]
 let f=S.family??={months:[],opened:S.day,care:0}
 Object.assign(f,{id:i,since:S.day,married:0,pending:0,ownStart:Math.max(0,S.money),otherStart:c.money})
 familyMonth()
 gain(c.money,singles[i][0]+'带来的存款','transfer');c.money=0
 c.note='“钥匙给我一把，下班我去配。你那双拖鞋也该换了。”'
 c.history.push('第 '+S.day+' 天 · 搬到'+house()[0]+'一起住。')
 advance(30,0,0,12);if(indoors)buildRoom();familyUI()
}
function livingOffer(i){
 let c=S.love.contacts[i],name=singles[i][0]
 let html='<div class="stub">'+lovePhoto(i)+name+'　/　'+singles[i][8][c.job]+'<b>月薪 '+cash(partnerWage(i))+'</b>我的存款 '+cash(S.money)+'<br>对方存款 '+cash(c.money)+'</div><p>“要是一起住，咱俩就把钱放在一处。每笔开销都记下来，月底坐下来对一对。”</p>'+
 '<div class="ticket">合账后可用 '+cash(S.money+c.money)+'<br>伴侣吃饭 ¥32 / 天，水电日用 ¥8 / 天，通勤 ¥8 / 工作日。工资从搬入当天起按工作日算，月底到账。</div>'
 if(S.houseId<0)html+=opt('先找一间房','有正式租约或自住房就能同居','homesUI(false)')
 else html+='<p>'+house()[0]+' · '+housingText()+'。无需再交一份房租。合账后包括买车、买房在内的消费都从共同余额扣。</p>'+btn('一起住，合并存款','moveTogether('+i+')','primary')
 html+=opt('再聊聊','暂时各自生活','loveCard('+i+')')
 modal('留一把钥匙',html)
}
function familyUI(){
 let i=S.love.partner,f=S.family
 if(!f&&i===null)return loveUI()
 if(!sharedHome()&&!f?.child&&!f?.due&&i!==null)return livingOffer(i)
 if(!f)return
 let active=sharedHome(),a=familyMonth(),due=Math.round(S.due),kids=f.child
 let html='<div class="stub">'+(active?lovePhoto(i)+kinName()+' · '+familyStatus()+' '+(S.day-(f.married||f.since))+' 晚':(f.child||f.due?'我和孩子':'我的账本'))+'<b>'+house()[0]+'　'+cash(S.money)+'</b>'+nextFamilyStep()+'</div>'
 if(active){
  let c=S.love.contacts[i]
  html+='<p>'+c.note+'</p><small>好感 '+c.heart+' / 100　'+singles[i][8][c.job]+' · 月薪 '+cash(partnerWage(i))+(kids&&f.care===2?' × 60%':'')+'</small>'
  if(!f.married){
   let ok=S.day-f.since>=2&&c.heart>=75
   html+=opt('商量结婚',ok?'挑一个属于你们的婚礼':'同住 2 晚、好感 75 · 还差 '+Math.max(0,2+f.since-S.day)+' 晚和 '+Math.max(0,75-c.heart)+' 好感','weddingUI()',!ok)
  }else if(!f.due&&!kids)html+=opt('商量要个孩子','两个人点头后再准备，育儿时间会加快','babyUI()')
 }
 if(kids)html+=opt(kids.name+' · '+childAge(),(!active&&!f.care?'自己带娃':houseCare[f.care])+' · 调整照看方式','careUI()')
 if(f.due&&active&&f.married)html+=opt('等着'+f.babyName+'来','出生前可以改乳名','babyUI()')
 if(!active&&i!==null)html+=opt('邀请'+singles[i][0]+'同住','商量共同生活','livingOffer('+i+')')
 if(S.houseId<0)html+=opt('重新找房',active?'暂时没住处，伴侣临时住宿每天 ¥48':'找一间新住处','homesUI(false)')
 else if(indoors)html+=homeTime()
 else html+=opt('回家过日子','一起吃饭、做家务或陪孩子','goHome()')
 html+=opt('家庭账本 · 本月收支','我 +'+cash(a.mine)+'　伴侣 +'+cash(a.theirs)+'　支出 '+cash(a.spent),'familyBooks()')
 html+='<div class="ticket"><b>月底待发</b>　我 '+cash(due)+' · 伴侣 '+cash(Math.round(f.pending))+'<br><small>工作日按天累计，伴侣今天的工资在睡觉时计入待发。</small></div>'
 let costs=morningCosts()
 html+='<p>今晚自动扣 '+cash(costs.reduce((n,r)=>n+r[1],0))+'</p><small>'+costs.map(([n,v])=>n+' '+cash(v)).join(' · ')+'<br>我的用餐、通勤按实际选择扣款。月底先发工资，再结当天家用。余额不足会显示欠款。</small>'
 if(S.rent)html+='<p>'+dateLabel(S.rentDay)+' 续租 '+cash(S.rent)+'</p>'
 if(S.instalments)html+='<p>'+dateLabel(S.loanDay)+' 月供 '+cash(S.loan)+'</p>'
 if(S.car>=0)html+='<p>'+dateLabel(S.slotDay)+' 车位 '+cash(house()[4])+'</p>'
 if(active&&!indoors)html+=opt('联系'+kinName(),'约会、聊天和关系','loveCard('+i+')')
 modal('我们的小家',html)
}
function weddingUI(){
 let f=S.family
 if(!sharedHome()||f.married||S.day-f.since<2||S.love.contacts[f.id].heart<75)return
 modal('婚礼办在哪里？','<p>'+kinName()+'把日历摊开，指尖停在今天。“咱俩总说等忙完这阵子。你说，要不就今天？”</p>'+
 opt('两个人吃碗长寿面','¥68 · 60 分钟 · 好感 +6','wedding(0)',S.money<68)+
 opt('请朋友来吃一桌本帮菜','¥1,880 · 150 分钟 · 好感 +14','wedding(1)',S.money<1880)+opt('先再攒点钱','改日再谈','familyUI()'))
}
function wedding(n){
 const f=S.family,c=S.love.contacts[S.love.partner]
 if(!sharedHome()||f.married||S.day-f.since<2||c.heart<75||![0,1].includes(n)||!pay(n?1880:68,'结婚 · '+(n?'婚宴':'长寿面')))return
 f.married=S.day;f.feast=n;c.heart=Math.min(100,c.heart+(n?14:6))
 c.note=n?'“合照洗两份。咱们挂一份，剩下一份寄回家。”':'“老板多给了两个荷包蛋。你看，这桌酒办得也蛮好。”'
 c.history.push('第 '+S.day+' 天 · 结婚纪念日。')
 advance(n?150:60,-4,60,28)
 modal('新婚快乐','<div class="stub">'+dateLabel(S.day)+' · 沪上留念<b>'+S.name+'　与　'+kinName()+'</b>从今天起，两个人有了同一个纪念日。</div><p>'+c.note+'</p>'+btn('一起过日子','familyUI()','primary'))
}
function babyUI(){
 const f=S.family
 if(!sharedHome()||!f?.married||f.child)return
 let edit=!!f.due
 modal(edit?'给宝宝起乳名':'要不要添个小家伙？','<p>'+kinName()+'说：“那张小床放在哪儿？要不，把床头柜往窗边挪一挪。”</p><input id="babyName" maxlength="6" placeholder="宝宝的乳名" value="'+(f.babyName||'小满月')+'">'+
 (edit?'':'<div class="ticket">一次备齐婴儿床和用品 ¥1,200。游戏里等 7 个夜晚，宝宝就出生了。头 30 天每天 ¥48，之后每天 ¥38。</div><p>宝宝出生后可以轮流照看、送托育或让伴侣改上短班。一个家庭目前可以养一个孩子。</p>')+
 (edit?btn('记下乳名','startBaby(true)','primary'):S.houseId<0?opt('先安顿下来','有住处再准备','homesUI(false)'):btn(S.money<1200?'还需要攒些钱':'准备迎接宝宝 · ¥1,200','startBaby(false)','primary',S.money<1200))+opt('回去再聊','保留原来的安排','familyUI()'))
}
function startBaby(edit){
 let f=S.family
 if(!sharedHome()||!f?.married||f.child||!!f.due!==edit||!$('babyName'))return
 let name=$('babyName').value.replace(/[^\u3400-\u9fffA-Za-z0-9]/g,'').slice(0,6)||'团团'
 if(!edit){
  if(S.houseId<0||!pay(1200,'宝宝 · 小床和用品'))return
  f.due=S.day+7;f.care=0
 }
 f.babyName=name
 S.love.contacts[f.id].note='“'+name+'……嗯，叫起来很顺口。”'
 advance(edit?0:45,0,0,8);if(indoors)buildRoom();familyUI()
}
function careUI(){
 let f=S.family
 if(!f?.child)return
 let opts=['不用另付钱。没有陪孩子，次日精力 −8。','每个工作日 ¥86，早起不扣精力。','伴侣工作日收入按 60% 计算，早起不扣精力。']
 modal('谁来照顾'+f.child.name+'？','<p>从今晚起生效。已经结算的工资和开支保持原样。</p>'+opts.map((v,n)=>n===2&&!sharedHome()?'':opt((f.care===n?'正在用 · ':'')+(n||sharedHome()?houseCare[n]:'自己带娃'),v,'setCare('+n+')',n===f.care)).join('')+opt('先这样','返回家里','familyUI()'))
}
function setCare(n){
 if(!S.family?.child||![0,1,2].includes(n)||n===2&&!sharedHome())return
 S.family.care=n;save();familyUI()
}
function homeTime(){
 let f=S.family
 let s=''
 if(sharedHome()){
  s+=opt('一起做晚饭','¥26 · 40 分钟 · 饱腹 +50，好感 +5，免当日伴侣餐费','familyTime(0)',once('familyMeal')||S.money<26)
  s+=opt('收衣服，聊聊今天','25 分钟 · 精力 −4，好感 +4','familyTime(1)',once('familyTalk')||S.energy<4)
 }
 if(f.child)s+=opt(S.day-f.child.born<30?'抱着'+f.child.name+'哄睡':'给'+f.child.name+'读绘本','30 分钟 · 心情 +12，免次日起夜疲劳','familyTime(2)',once('familyCare'))
 return s
}
function familyTime(n){
 let f=S.family,k=['familyMeal','familyTalk','familyCare'][n]
 if(!indoors||!f||!k||once(k)||n!==2&&!sharedHome()||n===2&&!f.child||n===1&&S.energy<4)return
 if(n===0&&!pay(26,'两人的晚饭'))return
 mark(k)
 let role=S.gender==='女'?'妈妈':'爸爸'
 let words=n===0?'一个人切葱，一个人划火柴。两碗面端上桌，荷包蛋都卧在你那一碗。':n===1?'晾衣架上，两件衬衣的袖子缠在了一起。你们把今天遇到的趣事说给彼此听。':S.day-f.child.born<30?f.child.name+'攥住了'+role+'的小指。窗外最后一班公交开过去，屋里慢慢静下来。':f.child.name+'抱着书坐到你旁边，说：“'+role+'，今天我来翻页。”'
 if(sharedHome()){
  let c=S.love.contacts[f.id];c.heart=Math.min(100,c.heart+[5,4,3][n]);c.note=words
 }
 advance([40,25,30][n],n===1?-4:0,n===0?50:0,n===2?12:8)
 modal('在家的一刻','<p>'+words+'</p>'+btn('回到家里','familyUI()','primary'))
}
function shareReturn(){
 const f=S.family,b=Math.max(0,S.money),capital=f.ownStart+f.otherStart
 // Split what remains of the initial deposits in proportion, and split surplus equally.
 return Math.round((capital?Math.min(b,capital)*f.otherStart/capital:0)+Math.max(0,b-capital)/2)
}
function divisionNote(){
 let f=S.family
 return '<div class="ticket">带走存款 '+cash(shareReturn())+'，另结伴侣待发 '+cash(Math.round(f.pending))+'。剩余本金按搬入时出资比例分，盈余平分。房车、借款和剩余账单留给你。'+(f.child||f.due?'孩子由你照顾，日常开销继续计算。':'')+'</div>'
}
function endSharing(i){
 const f=S.family,c=S.love.contacts[i]
 if(!sharedHome()||f.id!==i)return
 let n=shareReturn()
 if(n)gain(-n,kinName()+'取回存款','transfer')
 c.money=n+Math.round(f.pending);f.pending=0;f.id=null;f.married=0
 if(f.care===2)f.care=0
 if(indoors)buildRoom()
}

// The family uses the same character meshes as the street. Only the two cached
// models can move between room scenes. The cot and bedding are batched with furniture.
let roomMate,roomKid,roomMateStyle
function drawNursery(bedX,wood,linen,fabric){
 const f=S.family
 if(!f||!f.due&&!f.child||f.child&&S.day-f.child.born>=30)return
 let x=bedX+.43,z=1.81
 box(wood,x,.43,z,.89,.14,1.46)
 box(linen,x,.53,z,.78,.12,1.34)
 for(let j of [-1,1]){
  box(wood,x,.76,z+j*.69,.87,.59,.07)
  box(wood,x+j*.4,.9,z,.065,.07,1.42)
  for(let k=-3;k<=3;k++)box(wood,x+j*.4,.65,z+k*.19,.042,.49,.042)
  for(let k of [-1,1])box(wood,x+j*.4,.49,z+k*.68,.073,.98,.073)
 }
 if(f.child){
  ell(0xf4bc95,x,.7,z-.34,.32,.34,.31)
  ell(0x604133,x,.72,z-.405,.32,.28,.22)
  ell(0xf4b355,x,.68,z+.09,.4,.28,.64)
  for(let j of [-1,1])ell(0x442723,x+j*.055,.837,z-.298,.044,.015,.021)
 }else box(fabric,x,.64,z+.22,.69,.1,.68)
}
function familyModels(){
 const f=S.family
 if(sharedHome()){
  let style=singles[f.id][4]
  if(roomMateStyle!==style){
   if(roomMate)roomMate.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material!==cloth)m.material.dispose()}})
   roomMate=human(0,0,coats[style%coats.length],0x342723,style)
   roomMateStyle=style
  }
  roomMate.position.set(1.36,.06,-.08);roomMate.rotation.y=-.89
  roomMate.scale.y=S.love.contacts[f.id].height/172
  room.add(roomMate)
 }
 if(f?.child&&S.day-f.child.born>=30){
  if(!roomKid){
   roomKid=human(0,0,0xeab755,0x452d22,0);roomKid.scale.set(.58,.52,.58);roomKid.head.scale.setScalar(1.32)
  }
  roomKid.position.set(-.44,.09,1.39);roomKid.rotation.y=.87;room.add(roomKid)
 }
}
function familyPose(t){
 if(roomMate?.parent===room)roomMate.head.rotation.y=.13*Math.sin(t*.71)
 if(roomKid?.parent===room)roomKid.head.rotation.z=.11*Math.cos(t*1.3)
}
