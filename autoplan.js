// Advance only while the street or room is visible. No offline catch-up.
let routineTime=0
function routineOverlay(show){
 const box=$('routine')
 document.body.classList.toggle('running',show)
 box.hidden=!show
 if(!show){box.innerHTML='';return}
 const q=S.routine
 box.innerHTML='<div class="runTop"><b>'+dateLabel(S.day)+' · 周'+weekNames[dateOf(S.day).getUTCDay()]+'</b><strong>'+cash(S.money)+'</strong></div>'+
 '<div class="runCard"><div class="row"><b>自动日程　'+['双休','周六加班','休整'][q.kind]+'</b>'+btn('×'+S.clockRate+' 倍速','routineSpeed()')+'</div>'+
 '<div class="runBar"><i id="runProgress"></i></div><div class="row"><strong>'+(q.kind===2?'休息':S.job<0?'临时理货':jobs[S.job][0])+'</strong><span>第 '+q.cycle+' 轮 · '+(q.index+1)+' / '+q.days+' 天</span></div>'+
 '<small>'+(q.last||'三餐、通勤、工资和住宿按天结算')+'</small>'+
 '<div class="grid">'+btn('调整安排','pauseRoutine(true)')+btn('暂停日程','pauseRoutine()','primary')+'</div></div>'
}
function routineSpeed(){
 S.clockRate=S.clockRate===8?1:S.clockRate*2
 routineOverlay(true);save()
}
function startRoutine(days,kind,hostel){
 if(!active||ride||aerial||S.houseId>=0&&S.loc!==homeHub())return
 let q=S.routine
 if(!q||q.days!==days||q.kind!==kind||q.hostel!==hostel)
  q=S.routine={days,kind,hostel,cycle:1,index:0,net:0}
 q.running=true;q.pausedForHire=false
 closeBox();path=[];keys={};release();clearEncounter();routineTime=minute=0
 routineOverlay(true);save()
 let stop=scheduleStop()
 if(stop)pauseRoutine(false,stop)
}
function resumeRoutine(){
 let q=S.routine
 if(!q||S.houseId>=0&&S.loc!==homeHub())return weekPlan()
 startRoutine(q.days,q.kind,q.hostel)
}
function pauseRoutine(edit=false,stop=null){
 const q=S.routine
 if(!q?.running)return
 q.running=false;q.pausedForHire=stop?.[1]==='inviteUI()'?S.day:false
 routineOverlay(false);routineTime=0
 if(indoors)buildRoom()
 hud();save()
 if(edit)return weekPlan()
 let info='<div class="stub">'+shortDate(S.day)+' · 余额 '+cash(S.money)+'<b>'+['双休','周六加班','休整'][q.kind]+' · 第 '+q.cycle+' 轮</b>'+(q.last||'本轮尚未结算')+'</div>'
 modal(stop?'日程暂停 · 有事要处理':'日程已暂停',info+(stop?planAlert(stop):btn('继续自动日程','resumeRoutine()','primary'))+
 opt('今天自己安排','日程设置会保留','closeBox()')+(!stop?opt('调整日程','更改工作和休息安排','weekPlan()'):''))
}
function tickRoutine(elapsed){
 let q=S.routine
 if(!q?.running||panel.open)return
 routineTime+=elapsed*S.clockRate
 $('runProgress').style.transform='scaleX('+Math.min(1,routineTime/24)+')'
 if(routineTime<24)return
 routineTime-=24
 let r=simulatePlan(1,q.kind,q.hostel)
 if(!r.rows.length)return pauseRoutine(false,r.stop)
 S=r.state;minute=0;q=S.routine
 q.net+=r.mine+r.partner-r.spent
 q.index++
 let end=q.index===q.days
 q.last=(end?'上轮':'本轮')+'净收支 '+(q.net>=0?'+':'−')+cash(Math.abs(q.net))+'　昨日'+({班:'上班',工:'理货',休:'休息',歇:'休整',晚:'迟到缺勤',已:'已上班'})[r.rows[0].label]+' · 花费 '+cash(r.spent)
 if(end){q.index=0;q.net=0;q.cycle++}
 if(r.stop)return pauseRoutine(false,r.stop)
 hud();routineOverlay(true);save()
}
