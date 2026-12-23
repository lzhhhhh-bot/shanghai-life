// Calendar payroll. Attendance is separate from elapsed employment.
const rates=[0,6600,0,15800,0,11200,0,13900,0,7800,10300,12600,0,7400,0,0,0,0,9100,10800,9300,12800,0,10800,0,0,7200,8200]
const yearsRequired=[0,0,3,24,0,12,12,24,3,6,12,24,3,6,0,6,0,6,6,12,12,24,0,12,3,3,0,6]
offices.forEach((r,i)=>r[4]=yearsRequired[i])
const dateOf=d=>new Date(Date.UTC(2027,0,d)),dateLabel=d=>{let a=dateOf(d);return a.getUTCFullYear()+'年'+(a.getUTCMonth()+1)+'月'+a.getUTCDate()+'日'}
function historyText(m){return m?(m>=12?Math.floor(m/12)+'年':'')+(m%12?m%12+'个月':''):'无经验'}
const wage=i=>rates[i]?cash(rates[i])+'/月 · 月结':cash(jobs[i][5])+'/天 · 日结'
function workDays(){
 let t=dateOf(S.day),end=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth()+1,0)).getUTCDate()
 let weekdays=0;for(let i=1;i<=end;i++){let w=new Date(Date.UTC(t.getUTCFullYear(),t.getUTCMonth(),i)).getUTCDay();if(w>0&&w<6)weekdays++}
 return weekdays
}
function upgrade(a){
 a.loc??=0;a.edu??=2;a.exp??=0;a.history??=[];a.baseExp??=a.exp;a.service??=0;if(a.job>=0&&!a.history.length)a.history.push({job:a.job,start:a.day});a.due??=0;a.daysWorked??=0
 while(a.skill.length<6)a.skill.push(1)
 return a
}
function creditDay(){
 if(S.lastCredit===S.day)return
 S.lastCredit=S.day;S.daysWorked++
}
function accrue(){
 if(S.job<0&&!once('gig0')&&!once('gig1')&&!once('gig2')&&!once('ran')&&!once('tempShift'))return
 S.service++
 S.firstWork??=S.day
 let first=dateOf(S.firstWork),end=dateOf(S.firstWork+S.service)
 let months=(end.getUTCFullYear()-first.getUTCFullYear())*12+end.getUTCMonth()-first.getUTCMonth()
 let last=new Date(Date.UTC(end.getUTCFullYear(),end.getUTCMonth()+1,0)).getUTCDate()
 S.exp=S.baseExp+months-(end.getUTCDate()<Math.min(first.getUTCDate(),last)?1:0)
}
function contract(i){
 let prev=S.history.at(-1);if(prev)prev.end=S.day
 S.history.push({job:i,start:S.day})
}
function timeline(){
 return '<p>工作履历 · 来沪前 '+historyText(S.baseExp)+'</p>'+S.history.slice().reverse().map(r=>'<small>'+jobs[r.job][0]+' · '+dateLabel(r.start)+' — '+(r.end?dateLabel(r.end):'至今')+'</small>').join('')
}
function settle(){
 if(dateOf(S.day+1).getUTCDate()!==1||!S.due)return ''
 let n=Math.round(S.due);S.due=0;gain(n,'月底发薪');return '月底工资 '+cash(n)+' 已到账。'
}
function recordPay(i,ok,late){
 let pay=salary()+(ok?40:0)-(late?35:0)
 creditDay()
 if(rates[i])S.due+=pay
 else {pay=Math.round(pay);gain(pay,jobs[i][0]+'日结')}
 return pay
}
function payroll(){return '<div class="ticket">'+dateLabel(S.day)+'　工作经验 '+historyText(S.exp)+'<br>本月待发 '+cash(Math.round(S.due))+' · 月末睡觉时结算<br><small>月薪按当月周一至周五天数折算，周末出勤另算一天，换岗保留待发金额。在职按自然日累计，待业期间零工按实际工作日累计。</small></div>'}
