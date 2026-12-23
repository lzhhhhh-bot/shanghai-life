// 下班以后 · story and the field recorder. Saved independently of the news album.
function storyStart(){
 S.tape??={part:0,log:[],order:[],quiet:false}
}
function missedSlot(){
 let t=S.tape
 return S.day>t.due||S.day===t.due&&S.t>1200
}
function tapeTarget(){
 let t=S.tape
 switch(t.part){
 case 0:return [7,1,'虹桥展览大厅','去听那副没声音的耳机']
 case 1:return [0,3,'弄堂咖啡','把录音笔带给小满']
 case 2:return [0,3,'录下收工声','做一班零工、跑腿或上班']
 case 3:return [0,10,'滨江驿站','问阿昆为什么撤了歌']
 case 4:return t.guitar?[10,1,'大学路书店','找当年的吉他伴奏']:[0,6,'乍浦路桥','跟顾师傅等一声船笛']
 case 5:return S.day===t.wait?[-1,-1,'等阿昆收工','先安顿一晚，明早看消息']:[-1,-1,'阿昆发来一段敲门声','选个地方放给大家听']
 case 6:return t.expo&&!missedSlot()?[7,1,'虹桥展览大厅','交片，赶上最后一场']:[0,3,'弄堂咖啡','在打烊前把歌拼起来']
 default:return null
 }
}
function tapeHere(i){
 let target=tapeTarget()
 return target&&!S.tape.quiet&&target[0]===S.loc&&target[1]===i
}
function tapeGo(){
 let q=tapeTarget();if(!q||ride)return
 if(q[0]<0)return tapeUI()
 if(indoors)homeOut()
 if(aerial)leaveMap()
 const walkThere=()=>{
  if(tapeTarget()?.[0]!==S.loc)return tapeUI()
  if(S.loc)walkToStop(q[1]);else go(q[1])
 }
 journey(q[0],walkThere)
}
function tapeStamp(line){
 let t=S.tape
 t.log.push([S.day,clock(S.t),line]);t.part++
}
function tapeWork(who,noise){
 let t=S.tape
 if(t.part!==2)return ''
 t.noise=noise;t.work=who
 tapeStamp(who+'收工。录音笔里多了一段「'+noise+'」。')
 return '<div class="ticket">录到了 · '+noise+'<p>小满发来一条语音。“我哥在滨江驿站。你拿这段给他听，别说是我让你去的。”</p>'+btn('看消息','tapeUI()')+'</div>'
}
const shiftSounds=['粉锤落台','衣架相撞','快门连响','回车键','锅铲碰锅','马克笔盖','话筒开关','键盘轻响','花剪合拢','楼道敲门','空格键','扳手落箱','电批停转','书车轧地','纸箱封口','导览铃','封袋机','口哨','对讲机','笔尖敲板','货车关门','相机快门','竹笼落桌','卡尺归零','舞台落幕','竹篾轻拍','卷帘门','修枝剪']
function tapeIntro(){
 modal('一副没声音的耳机','<small>虹桥 · 展厅外，行李寄存处</small><p>保安把一张展票垫在你箱子下面。背面有一行圆珠笔字。</p><div class="stub">上海声音展　/　07 号耳机<b>《下班以后》</b>“哥，你说过，等我下班就来接我。”</div><p>“又来问七号的？那副耳机倒是好的。送歌的人，昨晚自己跑来把歌撤了。”</p>'+btn('去展览大厅问问　→','tapeGo()','primary')+opt('先找份工作','右上角随时接着走','board()')+opt('自己逛逛','点路面移动，遇到橙色招呼可以搭话','closeBox()'))
}
function tapeUI(){
 let t=S.tape,q=tapeTarget(),html=''
 if(q){
  html='<div class="stub">下班以后　/　'+(t.part+1)+'<b>'+q[2]+'</b>'+q[3]+'</div>'
  if(t.due)html+='<p>'+(missedSlot()?'展厅已撤场。小满留了门，咖啡馆还能放。':'声音展收片到第 '+t.due+' 天 20:00，错过还可以去咖啡馆。')+'</p>'
  if(t.part===2){
   html+='<p>小满说要听听你的上海。录音笔已经开了，干完一班活就能带走那段声音。</p>'+opt('去弄堂咖啡做小时工','90 分钟 · 至少 12 精力','tapeGo()',once('gig0'))+opt(S.job<0?'找正职':'去上班','日结和月结都能录','workUI()')+opt('去集市帮工','90 分钟 · 至少 12 精力','go(9)',once('gig2'))+opt('接跑腿单','送到店里才算收工','go(10)')
  }else if(t.part===5){
   if(S.day===t.wait)html+='<p>阿昆说今晚跑完最后一单，回去翻翻旧手机。你也该想想今晚睡哪儿了。</p>'+opt(S.houseId<0?'找个临时床位':'回家睡一觉',S.houseId<0?'青旅 ¥48 或免费休息区':house()[0],'goHome()')+(S.houseId<0?opt('看看长租','入住再交租，明早在家收消息','homesUI(false)'):'')
   else html+='<p>'+t.morning+'</p><p>阿昆　“妹，我以前收车都敲三下门，叫你一起回家。你说把这声放进去，妈认得出来伐？”</p>'+opt('去虹桥，让陌生人也听听','展方付 ¥260，之后街拍零工多 ¥20','tapeVenue(true)',missedSlot())+opt('等咖啡馆落卷帘门，给妈妈打视频','兄妹俩一起录，往后咖啡零工多 ¥30','tapeVenue(false)')
  }else html+='<p>'+['展票上那行字是谁写的？去找七号耳机旁的工作人员。','展方说歌还能补，录音笔上贴着春风里的店名。','','阿昆把歌撤了。让他先听听你录到的「'+t.noise+'」。',t.guitar?'店员留着兄妹俩第一次登台的录音。':'桥上的顾师傅知道哪班船会鸣笛。','',t.expo&&!missedSlot()?'交片前可以再听一遍。':'小满把插线板从柜台下拖了出来。'][t.part]+'</p>'+btn('去'+q[2]+'　→','tapeGo()','primary')
  html+=opt(t.quiet?'继续追踪':'暂时收起',t.quiet?'显示在街景右上角':'可在「生活」里重新打开','toggleTape()')
 }else{
  html='<div class="stub">下班以后　/　终曲<b>'+t.ending+'</b>'+t.perk+'</div><p>'+t.epilogue+'</p>'+btn('再听一遍这首小样','playTape()','primary')+opt('去做约好的零工',t.perk,t.public?'go(6)':'go(3)')
 }
 let [a,b]=goal()
 modal('我的录音带',html+opt('街头相遇','翻看遇到的人和后来的事','encountersUI()')+'<p>生活提醒 · '+a+'<br>'+b+'</p>'+t.log.slice().reverse().map(([d,c,l])=>'<p><small>第 '+d+' 天　'+c+'</small>'+l+'</p>').join(''))
}
function toggleTape(){S.tape.quiet=!S.tape.quiet;hud();save();closeBox()}
function tapeMorning(){
 let t=S.tape
 if(t.part!==5||S.day<=t.wait)return ''
 tapeMessage()
 save()
 return t.quiet?'':opt('阿昆 · 一条新语音','“你替我放给我妹听听。”','tapeUI()')
}
function tapeMessage(){
 let t=S.tape
 t.morning??=S.houseId>=0?'你在'+house()[0]+'第一次听这段录音。隔壁也跟着敲了三下墙。':S.energy>50?'青旅上铺探出个头：“谁敲门啊？”':'休息区的保洁员叫醒了你，手机里有一段五秒的录音。'
}
function tapeVenue(expo){
 let t=S.tape
 if(t.part!==5||S.day<=t.wait||expo&&missedSlot())return
 t.expo=expo;tapeStamp(expo?'给七号耳机留了位。':'小满约了妈妈打视频。');hud();save();tapeGo()
}
function tapeScene(i){
 let t=S.tape,normal='visit('+i+',true)',back=opt('我还有别的事','照常进店或逛街',normal)
 if(t.part===2)return modal('录音笔亮着红灯','<p>“围裙在门后。听见最后一杯出完那个响声没？你试试。”</p>'+opt('系上围裙，干一班','90 分钟 · 精力 −12 · 有工钱','gig(0)',once('gig0')||S.energy<12)+back)
 if(t.part===6)return mixDesk(i)
 let options=(a,b,c,d)=>opt(a,b,'tapePick('+t.part+',0)')+opt(c,d,'tapePick('+t.part+',1)')+back
 if(t.part===0)return modal('07 号 · 空着','<p>“小满是唱歌的，她哥阿昆送外卖。两个人攒了两年的声音，好不容易选上，他说撤就撤。”</p><p>工作人员拿出一支录音笔，贴纸上是弄堂咖啡的电话。“店里拜托我找个人送回去。你接不接？”</p>'+options('接个顺路单','到店拿 ¥36 · 春风里','先帮她试试展台的线','花 35 分钟 · 技术 +1，替她免费捎过去'))
 if(t.part===1)return modal('三把吉他','<p>小满从吧台下拖出三把吉他。“我的，我哥的，还有一把，妈从老家寄来的。她跟邻居吹牛，说我们要在上海开演唱会。”</p><p>“我哥嫌歌里全是催单声。换成你的呢？你在上海做什么，收工的时候会听到什么？”</p>'+options('借支笔，去干一班活','小满熟悉度 +1 · 正职或零工都行','先跟她学怎么收音','25 分钟 · 创意 +1，再去工作'))
 if(t.part===3)return modal('“这一下，蛮好听的。”','<p>阿昆把「'+t.noise+'」倒回去听了三遍。他的指节跟着在头盔上轻轻敲。</p><p>“我答应去五角场给她伴奏。那晚一直加单，赶过去人都走光了。她还把我那句‘马上到’剪进歌里了。我哪好意思让妈听。”</p>'+options('去找那晚她一个人弹的吉他','五角场 · 大学路书店，保留她的独奏','换个开头，就用你俩刚来时坐的船','春风里 · 乍浦路桥，去找顾师傅'))
 if(t.part===4)return modal(t.guitar?'第一次登台':'桥下的老渡船',t.guitar?'<p>店员在电脑里翻了半天。录音尾巴上，小满对着空凳子说：“这段我哥弹得比我好。今朝我替他弹一回。”</p>'+options('保留开场试弦','15 分钟 · 现场原声','请店员帮忙清掉杂音','¥32 · 5 分钟，清亮版'):'<p>顾师傅递来一只耳机。“小满他们头一回来就在这儿拍照。兄妹俩凑不出零钱，还是我给的船钱。”</p>'+options('等一班船，连江风一起收进去','40 分钟 · 顾师傅熟悉度 +1','借他那段贴着船舷录的声音','¥18 · 5 分钟，干净的长笛声'))
}
function tapePick(part,n){
 let t=S.tape,q=tapeTarget()
 if(t.part!==part||!q||q[0]!==S.loc)return
 let m=5,reply=''
 if(part===0){
  t.due=S.day+2;t.paid=!n
  if(n){S.skill[2]++;m=35}
  reply=n?'线是好的。你把录音笔插上去，左耳响了三下敲门声，右耳有人在笑。':'小满秒回了消息。“我在春风里。车钱我来出，进门报七号。”'
 }else if(part===1){
  if(t.paid)gain(36,'录音笔送达')
  if(n){S.skill[1]++;m=25}else S.bond[1]=Math.min(S.bond[1]+1,3)
  reply=(t.paid?'小满扫了 ¥36 给你。':'她听说耳机里有敲门声，愣了一下。')+'“听到收工的动静就按这个红钮。别录人家说话。”'
 }else if(part===3){
  t.guitar=!n;S.bond[3]=Math.min(3,S.bond[3]+1)
  reply=n?'他把顾师傅的名片塞给你。“渡船开出去的时候，我妹死死攥着我衣角。”':'他翻出了那晚的票根。“大学路书店。给老板看看这个，他还认得我。”'
 }else if(part===4){
  if(n&&!pay(t.guitar?32:18,'借用录音'))return
  t.clean=!!n;t.wait=S.day;m=n?5:t.guitar?15:40
  if(!t.guitar&&!n)S.bond[2]=Math.min(3,S.bond[2]+1)
  reply=(t.guitar?'试弦声':'船笛声')+'发过去没多久，阿昆回了条消息。“给我一个晚上。明早你醒了看手机。”'
 }else return
 tapeStamp(reply);advance(m,0,0,4)
 modal('下班以后','<p>'+reply+'</p>'+btn('下一步 · '+tapeTarget()[2],'tapeUI()','primary')+opt('先去逛逛','点右上角继续','closeBox()'))
}
function tapeClips(){return [S.tape.noise,S.tape.guitar?'旧吉他':'渡船汽笛','敲门三声']}
function mixDesk(i){
 const t=S.tape,clips=tapeClips(),venue=i===1?'声音展 · 07 号耳机':'弄堂咖啡 · 打烊场'
 modal(venue,'<p>三段声音，按你想听的次序接起来。第一段决定你最擅长的事。</p><div class="stub">SIDE A　/　'+t.work+'<b>'+[0,1,2].map(n=>clips[t.order[n]]||'____').join('　·　')+'</b>'+(t.order.length?['技术','创意','沟通'][t.order[0]]+' +1':'点下面的声音加入录音带')+'</div>'+clips.map((name,n)=>opt(name,'放开头可得'+['技术','创意','沟通'][n]+' +1','mixAdd('+n+')',t.order.includes(n))).join('')+'<p></p>'+btn('撤回','mixAdd(-1)','',!t.order.length)+' '+btn('试听','playTape()','dark',!t.order.length)+btn(i===1?'交给展方':'拨通视频，放给妈妈听','finishTape()','primary',t.order.length!==3)+opt('先办别的事','保留当前次序','visit('+i+',true)'))
}
function mixAdd(n){
 let t=S.tape
 if(t.part!==6)return
 if(n===-1)t.order.pop()
 else if(!t.order.includes(n))t.order.push(n)
 save();mixDesk(tapeTarget()[1])
}
let tapeAudio
function playTape(){
 let t=S.tape
 if(!window.AudioContext)return notify('本机不支持声音试听')
 if(tapeAudio)tapeAudio.close()
 const ac=tapeAudio=new AudioContext();ac.resume()
 function note(at,hz,duration,vol,shape='sine',fall=1){
  const osc=ac.createOscillator(),v=ac.createGain(),s=ac.currentTime+.04+at
  osc.type=shape;osc.frequency.setValueAtTime(hz,s);osc.frequency.exponentialRampToValueAtTime(hz*fall,s+duration)
  v.gain.setValueAtTime(.0001,s);v.gain.exponentialRampToValueAtTime(vol,s+.012);v.gain.exponentialRampToValueAtTime(.0001,s+duration)
  osc.connect(v);v.connect(ac.destination);osc.start(s);osc.stop(s+duration)
 }
 t.order.forEach((k,j)=>{
  const s=j*1.65
  if(k===0){
   let h=260+t.noise.charCodeAt(0)%600
   ;[0,.22,.62,1.05,1.26].forEach((dt,i)=>{note(s+dt,h,.11,.08,'triangle',.38);note(s+dt,130+i*16,.18,.1)})
  }else if(k===1){
   if(!t.clean)note(s,990,.17,.028,'triangle',.5)
   if(t.guitar)[196,293.66,392,493.88,440].forEach((h,i)=>note(s+i*.27,h,1.12,.09,'triangle'))
   else [146.83,220,293.66].forEach(h=>note(s+.13,h,1.65,.075,'triangle',.98))
  }else [0,.36,.83].forEach(dt=>{note(s+dt,183,.24,.19,'sine',.49);note(s+dt,435,.08,.09,'triangle',.54)})
 })
 setTimeout(()=>{if(ac.state!=='closed')ac.close()},6500)
}
function finishTape(){
 let t=S.tape
 if(t.part!==6||t.order.length!==3||S.loc!==tapeTarget()[0])return
 t.public=t.expo&&!missedSlot()
 let skill=[2,1,0][t.order[0]]
 S.skill[skill]++
 if(t.public)gain(260,'声音展酬劳')
 t.ending=t.public?'第七副耳机':missedSlot()?'散场以后':'三个人的演唱会'
 t.epilogue=(t.public?'保安是第一个听众。听到一半，他摘下一只耳机给隔壁的保洁阿姨。小满把两个人挤在一块儿的背影拍给了妈妈。':(missedSlot()?'展板已经拆了。小满把店门拉下一半，拿糖罐支起手机。':'视频那头，妈妈端端正正坐着，身上还穿着过年才穿的红大衣。')+'听到那三下，她伸手在饭桌上也敲了三下。')+(t.guitar?'阿昆把第二把吉他从吧台底下拿了出来。这回他没迟到。':'阿昆说，等妈来了，三个人还要挤一趟两块钱的船。')
 t.perk=t.public?'展方约你跟拍 · 以后每次街拍多 ¥20':'小满留了个班 · 以后每次咖啡零工多 ¥30'
 tapeStamp(t.ending+' · '+skills[skill]+' +1');advance(20,0,0,18);playTape()
 modal(t.ending,'<p>'+t.epilogue+'</p><div class="ticket">'+(t.public?'酬劳 ¥260 · ':'')+skills[skill]+' +1<br>'+t.perk+'</div>'+btn('回到街上','closeBox()','primary')+opt('我的录音带','生活里随时可以重听','tapeUI()'))
}
function tapeBonus(i){return S.tape.part===7?(S.tape.public?i===1?20:0:i===0?30:0):0}
