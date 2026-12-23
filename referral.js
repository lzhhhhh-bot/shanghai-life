// The invitation belongs to a single opening. A signed contract outlives it.
const samples=[
 ['客户说收到了两份不同的报价，下午就要签字。','把两份的日期和条款列出来，请经手人核准','挑便宜的一份直接发过去','两份报价用的交货日期不同，赶工要另算钱。'],
 ['海报明天送印，样稿上的活动日期和通知差一天。','找主办方核日子，改完先出小样','照着上一版送印，省得耽误','主办方刚改过档期，旧海报差点印了三千张。'],
 ['昨晚更新后，报表里的订单数翻倍了。','抽几笔订单号，比对更新前后的明细','把所有分店的数字都除以二','一家分店把同一批订单传了两遍，其他店都没问题。'],
 ['两箱配件的标签掉了，看着差不多。','先分开放，对照批号和尺寸再领用','装上试一试，能扣住就行','接口只差半毫米，扣得上也容易松。'],
 ['第一车到了，卸货口还堆着空箱子。','先清出通道，再指挥车靠边','让司机先靠过来，搬的时候再腾地方','空箱背后还有个人在捡扎带，司机从镜子里看不到。'],
 ['明早十点开会，九点有人来修投影。','提前借一间能投屏的会议室，通知参会的人','修完再看，要是来不及就让大家等等','师傅一看，得回去拿零件，备用会议室正好用上。']
]
function initHiring(){
 S.hireSeed??=Math.floor(Math.random()*1000000)
 S.hireAt??=S.day+2+S.hireSeed%5
}
function liveInvite(a=S){return a?.referral&&a.referral.until>=a.day?a.referral:null}
function waived(i,a){let v=liveInvite(a);return !!(v?.passed&&v.job===i&&a.edu<offices[i][3])}
function checkHiring(street=false){
 if(S.referral&&!liveInvite())S.referral=null
 if(S.edu>=4||liveInvite()||S.day<S.hireAt-(street?2:0))return false
 // Use the same draw in a preview and in the committed day.
 let seed=S.hireSeed
 const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
 const pool=[]
 offices.forEach((o,i)=>{
  if(i!==S.job&&o[3]>S.edu&&missing(i).length===1){
   pool.push(i)
   if(o[3]===S.edu+1)pool.push(i)
   if(street&&jobSite(i)===S.loc)pool.push(i,i,i)
  }
 })
 S.hireAt=S.day+14+random(14)
 if(!pool.length){S.hireSeed=seed;return false}
 let job=pool[random(pool.length)],friends=S.bond.flatMap((v,i)=>v>0?[i]:[])
 let friend=friends.length&&random(2)?friends[random(friends.length)]:-1
 S.referral={job,friend,street,until:S.day+3,answer:random(2),passed:false,seen:false}
 S.hireSeed=seed
 return true
}
Object.defineProperty(encounters,'referral',{value:['hire',3,'有个岗位，愿意试试吗？','']})
function inviteButton(){
 const v=liveInvite()
 if(!v)return ''
 return opt((v.passed?'已获破格面试':'破格邀请')+' · '+jobs[v.job][0],offices[v.job][0]+' · 截至 '+shortDate(v.until),'inviteUI()')
}
function inviteUI(){
 const v=liveInvite()
 if(!v)return board()
 if(encounter?.id==='referral')clearEncounter()
 const i=v.job,j=jobs[i],source=v.friend>=0?people[v.friend][1]+'的内推':v.street?'街头招聘摊':'企业临时补招'
 const note=v.friend>=0?'“我跟他们打过招呼了。你把这份活做给人家看，行的话，我帮你递简历。”':v.street?'招工的人把立牌转了半圈。“学历那行先别管，愿意试一手伐？”':'“原定来报到的那位没来。主管说了，先看看你做事，简历可以晚点交。”'
 let card='<div class="stub">'+offices[i][0]+' · '+wage(i)+'<b>'+j[0]+'</b>原要求 '+degreeText(i)+'　你的学历 '+degrees[S.edu]+'<br>截至 '+shortDate(v.until)+'</div>'
 if(v.passed&&v.until===S.day){v.reminded=true;save()}
 if(v.passed)return modal('破格面试 · 资格已保留',card+'<p>这份简历可以免学历筛选。18:00 前到单位面试，签约前保留原工作。</p>'+opt('查看岗位，安排面试','只对本次邀请有效','leaveForPlan();post('+i+')')+opt('晚些再去','工作页可再次查看','closeBox()'))
 modal(source,card+'<p>'+note+'</p>'+opt('接下试做','手机上完成 · 20 分钟 · 通过后有 5 天面试时间','sampleUI()',S.t>1419)+opt('先留着','从工作页打开，过期自动失效','deferHire(false)')+opt('谢了，这次不去','保留当前工作和日程设置','deferHire(true)'))
}
function deferHire(drop){
 if(!liveInvite())return closeBox()
 if(drop)S.referral=null
 else S.referral.seen=true
 save();closeBox()
 if(S.routine?.pausedForHire===S.day)resumeRoutine()
}
function sampleUI(){
 let v=liveInvite()
 if(!v||v.passed||S.t>1419)return
 let sample=samples[jobs[v.job][6]]
 modal('试做 · '+jobs[v.job][0],'<p>'+sample[0]+'</p>'+[0,1].map(n=>btn(sample[n===v.answer?1:2],'handIn('+n+')','opt')).join(''))
}
function handIn(n){
 let v=liveInvite()
 if(!v||v.passed||S.t>1419)return
 const reason=samples[jobs[v.job][6]][3]
 v.passed=n===v.answer
 if(v.passed)v.until=S.day+4
 else S.referral=null
 advance(20)
 modal(v.passed?'主管愿意见你':'这次没过','<p>'+reason+'</p>'+(v.passed?inviteButton():'<p>原来的安排照旧，之后还有机会。</p>')+
 (S.routine?.pausedForHire===S.day?opt('继续自动日程',v.passed?'面试资格到期前记得暂停去投递':'沿用之前的设置','resumeRoutine()'):opt('回到街区','稍后可以在工作页查看','closeBox()')))
}
