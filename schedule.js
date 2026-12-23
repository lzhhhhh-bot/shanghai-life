// Each planned day uses the same calendar, fare tables, payroll and overnight
// settlement as a day spent on the street. Only confirmed plans replace the save.
const weekNames=['日','一','二','三','四','五','六']
function shortDate(d){
 const date=dateOf(d)
 return (date.getUTCMonth()+1)+'/'+date.getUTCDate()+' 周'+weekNames[date.getUTCDay()]
}
function mealSlot(t){return t<600?0:t<900?1:2}
function scheduleStop(){
 if(S.gig)return ['跑腿单还没送到，先去'+at(S.gig).name,'deliver()']
 const p=S.love.plan,t=S.tape
 if(p&&p.day===S.day)return ['今天和'+singles[p.id][0]+'有约','loveCard('+p.id+')']
 if(!t.quiet&&t.part>0&&t.part<7){
  if(t.part===5&&S.day>t.wait)return ['阿昆的录音到了','tapeUI()']
  if(S.day===t.due&&S.t<=1200)return ['声音展今天 20:00 截止收片','tapeUI()']
 }
 const v=liveInvite()
 if(v&&!v.passed&&!v.seen)return ['破格邀请 · '+jobs[v.job][0],'inviteUI()']
 if(v?.passed&&v.until===S.day&&!v.reminded&&S.t<=1080)return ['今天是破格面试最后一天','inviteUI()']
 return null
}
function routineMeals(){
 // Charge only for outstanding meal slots. A meal the player bought and ate counts.
 let cost=0,food=0
 for(let [n,[until,price,full]] of [[600,6,24],[900,14,26],[1230,16,24]].entries()){
  if(S.t>=until||once('meal'+n)||n===2&&once('familyMeal'))continue
  cost+=price;food+=full
 }
 return {cost,food}
}
function routineDay(kind,stay){
 const day=S.day,dow=dateOf(day).getUTCDay(),j=S.job,job=jobs[j]
 const dayshift=kind!==2&&(weekday(day)||kind===1&&dow===6)
 let work=dayshift&&!once('work')&&S.lastCredit!==day
 let fare=work&&job&&S.loc!==jobSite(j)?optionsTo(jobSite(j))[0]:null
 let commute=fare?fare[2]:0,start=job?job[3]*60:600
 // After the first morning the routine can take an earlier train for long journeys.
 let early=S.t===420&&start-commute<420
 let late=work&&!early&&S.t+commute>start
 let missed=late&&S.t+commute>start+60
 let tired=work&&(S.energy<30||dow===6&&S.mood<20)
 if(missed||tired)work=false
 let label=work?(job?'班':'工'):once('work')||S.lastCredit===day?'已':missed?'晚':tired?'歇':'休'
 let meal=routineMeals(),stayFee=stay==='hostel'?48:0
 let fares=work&&fare?fare[1]*2:0
 if(S.money<meal.cost+fares+stayFee)return {stop:['余额不够支付今天的餐费、车费和住宿，请先调整安排。']}
 let before=S.money,income=S.earned,prev=S.ledger[0],rent=S.rent,wasChild=S.family?.child,recorded=false
 if(meal.cost)gain(-meal.cost,'日程 · 三餐','餐食')
 if(work){
  if(fare){logTrip(fare);logTrip(fare)}
  if(job){
   mark('work');recordPay(j,false,late);S.shift++
   recorded=!!tapeWork(job[0],shiftSounds[j])
  }else{
   // Local short shifts are available while searching for a permanent job.
   mark('tempShift');creditDay();gain(115,'临时理货 · 日结')
   recorded=!!tapeWork('临时理货','纸箱封口')
  }
 }
 let weekend=work&&dow===6,wear=work?(weekend?24:10)+Math.floor(commute/25):0
 passTime(Math.max(0,1320-S.t),work?-25:0,meal.food,work?-wear:5)
 if(stayFee)gain(-stayFee,'青旅床位')
 const {morning}=rollNight(stay,true)
 if(rent&&!S.rent)return {stop:['第 '+S.day+' 天余额不足续租，已停在扣租前，住处仍保留。']}
 if(S.money<0)return {stop:['这一天结算后会透支，已停在扣款前。']}
 if(S.tape.part===5&&S.day>S.tape.wait)tapeMessage()
 let stop=scheduleStop()
 if(!wasChild&&S.family?.child)stop=[S.family.child.name+'出生了，回家看看宝宝。','familyUI()']
 else if(S.family?.child&&S.day-S.family.child.born===30)stop=[S.family.child.name+'学会走路了。','familyUI()']
 else if(recorded&&!S.tape.quiet)stop=['录下了'+S.tape.noise+'，去找阿昆。','tapeUI()']
 let spent=0
 for(let row of S.ledger){if(row===prev)break;if(row[2]<0)spent-=row[2]}
 let mine=S.earned-income,partner=S.money-before+spent-mine
 return {day,label,work,mine,partner,spent,fares,meals:meal.cost,stayFee,late:late&&work,stop,morning}
}
function simulatePlan(days,kind,hostel){
 const live=S
 let result={rows:[],count:0,mine:0,partner:0,spent:0,fares:0,meals:0,stayFee:0,late:0,stop:scheduleStop()}
 try{
  for(let n=0;n<days&&!result.stop;n++){
   const previous=S
   S=structuredClone(previous)
   const row=routineDay(kind,S.houseId<0?(hostel?'hostel':'rest'):null)
   result.stop=row.stop
   if(!row.day){S=previous;break}
   result.rows.push(row);result.count+=Number(row.work)
   for(let key of ['mine','partner','spent','fares','meals','stayFee','late'])result[key]+=row[key]
  }
  result.state=S
  return result
 }finally{S=live}
}
function weekStrip(rows){
 return '<div class="weekStrip">'+rows.map(r=>{
  const d=dateOf(r.day)
  return '<div class="'+(r.work?'shiftDay':'freeDay')+'"><small>'+weekNames[d.getUTCDay()]+'</small>'+d.getUTCDate()+'<b>'+(r.late?'迟':r.label)+'</b></div>'
 }).join('')+'</div>'
}
function planBreakdown(r){
 let a=r.state,other=r.spent-r.meals-r.stayFee-r.fares
 return '<div class="balance"><span>我到账'+(sharedHome()?' / 伴侣到账':'')+'</span><b>'+cash(r.mine)+(sharedHome()?' / '+cash(r.partner):'')+'</b>'+
 '<span>三餐 / 往返通勤</span><b>−'+cash(r.meals)+' / −'+cash(r.fares)+'</b>'+
 (r.stayFee?'<span>青旅</span><b>−'+cash(r.stayFee)+'</b>':'')+
 (other?'<span>住房、家庭及其他账单</span><b>−'+cash(other)+'</b>':'')+
 '<span>结束时余额</span><b>'+cash(a.money)+'</b></div>'+
 '<small>另有月末待发 '+cash(Math.round(a.due)+Math.round(a.family?.pending||0))+'，尚未计入余额。'+(r.late?'首日迟到，已扣 ¥35。':'')+'</small>'
}
function planAlert(stop){
 if(!stop)return ''
 if(stop[1]==='inviteUI()')return inviteButton()
 if(stop[1]==='familyUI()')return opt(stop[0],'看看家里','familyUI()')
 return stop[1]?opt(stop[0],'查看安排','leaveForPlan();'+stop[1]):'<div class="ticket">'+stop[0]+'</div>'
}
function leaveForPlan(){if(indoors)homeOut();if(aerial)leaveMap()}
function weekPlan(days=S.routine?.days??7,kind=S.routine?.kind??0,hostel=S.routine?.hostel??true){
 if(ride||!active)return
 if(aerial)leaveMap()
 if(S.houseId>=0&&S.loc!==homeHub()){
  return modal('安排日程','<p>先回'+house()[0]+'。日程从住处出发，每个工作日按实际路线结算往返车费。</p>'+
  opt('选车回家，接着排日程','可预排 1 天、7 天或 14 天','journey(homeHub(),()=>weekPlan())')+
  opt('今晚就近过夜','只住一晚，明早自己安排','overnight()'))
 }
 let r=simulatePlan(days,kind,hostel),len=r.rows.length,delta=r.mine+r.partner-r.spent
 let switcher=(d,k,h)=>'weekPlan('+d+','+k+','+h+')'
 let html='<div class="period">'+[1,7,14].map(n=>btn(n+' 天',switcher(n,kind,hostel),days===n?'selected':'')).join('')+'</div>'+
 '<div class="period">'+['双休','周六加班','休整'].map((s,k)=>btn(s,switcher(days,k,hostel),kind===k?'selected':'')).join('')+'</div>'
 if(S.houseId<0)html+='<div class="period">'+btn('青旅 ¥48 / 晚',switcher(days,kind,true),hostel?'selected':'')+btn('免费休息区',switcher(days,kind,false),!hostel?'selected':'')+'</div>'
 html+='<small>'+(kind===2?'这段时间不出勤。':S.job<0?'附近临时理货 · 日结 ¥115。':jobs[S.job][0]+' · '+wage(S.job)+(S.loc===jobSite(S.job)?' · 同区步行。':' · 地铁往返。'))+(kind===1?'心情低于 20 会休掉周六。':'')+'手动上班可争取奖金、好评和技能提升。</small>'
 if(len){
  html+='<div class="stub">'+shortDate(S.day)+' → '+shortDate(r.state.day)+' 早上<b>出勤 '+r.count+' 天　净收支 '+(delta>=0?'+':'−')+cash(Math.abs(delta))+'</b>预计余额 '+cash(r.state.money)+' · 结束心情 '+Math.round(r.state.mood)+'</div>'+weekStrip(r.rows)
  if(r.rows.some(v=>['晚','歇','已'].includes(v.label)))html+='<small>晚 · 赶不上班　歇 · 需要休息　已 · 今天已出勤</small>'
  if(r.stop)html+='<p>日程提醒 · '+(r.stop[1]==='inviteUI()'?'有招聘消息时会暂停，等你处理。':r.stop[0])+'</p>'
  html+='<details><summary>预计到账 '+cash(r.mine+r.partner)+'，开支 '+cash(r.spent)+'　查看明细</summary>'+planBreakdown(r)+'</details>'+
   btn((S.routine?.days===days&&S.routine.kind===kind&&S.routine.hostel===hostel?'继续自动循环':'开始自动循环')+'　→','startRoutine('+days+','+kind+','+hostel+')','primary')+opt('只过这 '+len+' 天','一次结算，不循环','applyPlan()')
 }else html+=planAlert(r.stop)
 if(S.houseId<0)html+=opt('只睡到明早','自己安排今天 · '+(hostel?'青旅 ¥48':'免费休息区'),'lodge('+hostel+')',hostel&&S.money<48)
 else html+=opt('只睡到明早','不自动上班，不另收三餐费','sleepHere()')
 html+='<small>自动按天结算，到期续排。遇到破格招聘、约会、剧情、家庭大事或余额不足会暂停。</small>'
 modal('我的日程',html)
 const original=S
 window.applyPlan=()=>{
  if(!len||S!==original||!panel.open)return
  S=r.state;minute=0;clearEncounter();hud();save()
  if(indoors)buildRoom()
  const last=r.rows.at(-1)
  modal('到了 '+shortDate(S.day),'<div class="stub">'+dateLabel(S.day)+' · '+(rain()?'雨':'晴')+'<b>过去 '+len+' 天　出勤 '+r.count+' 天</b>工作经验 '+historyText(S.exp)+' · 心情 '+Math.round(S.mood)+'</div>'+
   (last.morning&&S.family?.child?.born===S.day?last.morning:planAlert(r.stop))+planBreakdown(r)+
   btn('今天自己安排','closeBox()','primary')+opt('再排一段日程','先看下一段的收入和支出',switcher(days,kind,hostel)))
 }
}
function sleepHere(){if(!indoors)homeIn();sleepIn()}
