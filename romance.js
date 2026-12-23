// Names, jobs and interests stay personal. Circumstances are rolled once on meeting.
const singles=[
 ['陆晴','女',26,1,1,'唱片店淘碟','有人听过这张 B 面吗？','“小时候家里那台唱机老跳针。我爸拿一角钱压在唱头上，真管用。”',['音响店员','录音师','音乐制作人'],[2,1,4,2],0,'她戴一边耳机，把另一边塞给你。两个人都忘了翻面。','“来，给咱俩的歌单起个名。”'],
 ['沈远','男',29,5,5,'老城画速写','帮我看看这条屋脊歪不歪？','“带团天天走这条路。有时候就想停下来，把这排瓦一片片画完。”',['景区讲解员','建筑绘图员','修缮设计师'],[4,2,1,2],0,'他把两幅画并排放，发现你们都偷偷把对方画进了窗户里。','“下张画的窗户里，我想画两个人。”'],
 ['宋遥','女',28,10,6,'书店换书','你也买过两本一样的书吗？','“这个月又搬了一回家。我想把旧书都换掉，再攒一笔钱，搬个有书房的地方。”',['图书助理','童书编辑','出版主编'],[2,4,2,1],2,'你们在旧书扉页各写一句话，约好等下回搬家再拆开看。','“以后买重的那本，就放你那里吧。”'],
 ['周淮','男',25,0,0,'江上兜风','这班船靠哪边看得见日落？','“以前放学兜里两块钱，刚好坐一次船。喜欢站在风最大的地方。”',['轮渡检票员','船舶技师','轮机主管'],[1,2,3,4],1,'风吹得两个人睁不开眼。他把你的帽子扣回去，自己那顶却飞了。','“下一班也坐吧，我今天没急事。”'],
 ['唐梨','女',25,9,4,'花市挑苗','这盆薄荷能救回来吗？','“阳台只有半米宽。我把桌子搬走了，空下来的地方正好种一盆番茄。”',['花店学徒','园艺师','花艺店主'],[3,1,2,4],2,'卖花的阿姨认得她，送了两颗种子。她摊开手掌让你先挑。','“明年春天，咱们一起换盆好不好？”'],
 ['许衡','男',31,20,3,'逛艺术仓库','你觉得这张海报值几杯咖啡？','“以前一接活就熬整宿。现在我想按时下班，坐下来吃一顿热饭。”',['广告美工','视觉设计师','美术总监'],[3,4,1,2],2,'你俩窝在仓库门口分了一份热馄饨。他给这顿饭画了张海报。','“周五空出来了，也想把下周五留给你。”'],
 ['叶子','女',30,0,15,'公园观鸟','刚才飞过去的尾巴多长？','“我轮夜班，休息的时候谁都别叫我逛街。给我一条小路就行。”',['宠物助理','动物医师','诊所合伙人'],[4,1,3,1],1,'你们沿着小路走了一圈，一句话没说。她比了个手势，头顶有个新巢。','“你来的话，我可以分你半边长椅。”'],
 ['秦帆','男',27,6,14,'露天画廊','我做的明信片，挑一张吧？','“有的明信片寄到的时候，收信人早搬家了。我把退件收着，攒够了办个展。”',['印刷工','独立插画师','工作室主理人'],[1,3,4,2],0,'他把退回来的卡片摊在阳光下，你们拼出了一条已经改名的街。','“这回不用寄。我写完你就能收到了。”']
]
singles.forEach(([name,,age,,style,,line,intro],i)=>encounters['meet'+i]=['social',style,line,intro])
function personalRoll(){
 return {height:152+Math.floor(Math.random()*40),looks:40+Math.floor(Math.random()*61)}
}
function loveInit(){
 let r=personalRoll()
 S.height??=r.height;S.looks??=r.looks
 S.love??={contacts:{},partner:null,plan:null,seek:'都可以'}
}
function loveFactors(){
 const work=S.job<0?Math.min(45,16+S.daysWorked*3):Math.min(100,32+Math.round((rates[S.job]||jobs[S.job][5]*22)/300)+Math.min(20,S.shift*3))
 return [work,clamp(Math.round(S.money/140),0,100),S.looks,clamp((S.height-145)*2,10,100)]
}
function affinity(i){
 let weights=singles[i][9],sum=weights.reduce((a,b)=>a+b,0)
 return Math.round(loveFactors().reduce((a,b,j)=>a+b*weights[j],0)/sum)
}
function newContact(i){
 const score=affinity(i),spread=n=>Math.round((Math.random()-.5)*n),female=singles[i][1]==='女'
 return {job:clamp(Math.floor((score+spread(16)-10)/25),0,2),looks:clamp(39+Math.round(score*.61)+spread(24),30,100),
  height:(female?154:164)+Math.round(score*.19)+spread(12),money:Math.max(900,(score*3+spread(110))*100),
  heart:Math.round(5+score*.26),dates:0,history:[]}
}
function singlesLeft(){
 const l=S.love
 return singles.map((_,i)=>i).filter(i=>!l.contacts[i]&&(l.seek==='都可以'||singles[i][1]===l.seek))
}
function streetSingle(b){
 if(S.love.partner!==null||b.today.length%3!==1)return
 let ids=singlesLeft().filter(i=>!b.today.includes('meet'+i))
 if(ids.length)return 'meet'+(ids.find(i=>singles[i][3]===S.loc)??ids[Math.floor(Math.random()*ids.length)])
}
function meetCute(i,street=false){
 const [name,sex,age,, ,activity,line,intro]=singles[i]
 modal(name+' · '+activity,lovePhoto(i)+'<small>'+sex+' · '+age+' 岁</small><p>'+line+'</p><div class="ticket">'+intro+'</div>'+opt('聊两句，留个联系方式','12 分钟 · 以后在「生活 → 缘分」联系','addContact('+i+')')+opt('笑笑，先走一步','不花时间',(street?'clearEncounter();':'')+'closeBox()'))
}
function addContact(i){
 const l=S.love
 if(l.contacts[i]){clearEncounter();return loveCard(i)}
 clearEncounter();let c=l.contacts[i]=newContact(i)
 c.history.push('第 '+S.day+' 天，在'+hubs[S.loc].name+'认识了。')
 advance(12,0,0,5);loveCard(i)
}
function loveStatus(i){
 let c=S.love.contacts[i]
 return S.love.partner===i?familyStatus():c.heart>=55?'心动':c.heart>=32?'熟络':'初识'
}
function whereLove(i){
 const l=singles[i][3]
 return [l,l?1:i===3?8:7,l?districts[l][0]+' · '+districts[l][2]:i===3?'春风里 · 两元轮渡':'春风里 · 梧桐小园']
}
function loveUI(){
 let l=S.love,ids=Object.keys(l.contacts).map(Number).sort((a,b)=>(b===l.partner)-(a===l.partner)||l.contacts[b].heart-l.contacts[a].heart)
 let html='<div class="stub">我的近况　/　'+(S.job<0?'自由安排':jobs[S.job][0])+'　'+cash(S.money)+'<b>'+S.height+' cm　·　颜值 '+S.looks+'</b>工作、积蓄、颜值和身高会影响初遇对象的条件和好感，每个人偏好不同。</div>'
 if(l.plan)html+=opt('第 '+l.plan.day+' 天 · 和'+singles[l.plan.id][0]+'有约',whereLove(l.plan.id)[2]+' · 当晚 22:00 前','loveCard('+l.plan.id+')')
 html+=ids.map(i=>opt(lovePhoto(i)+singles[i][0]+'　'+loveStatus(i)+' · 好感 '+l.contacts[i].heart,singles[i][8][l.contacts[i].job]+' · '+(l.contacts[i].note||singles[i][5]),'loveCard('+i+')')).join('')
 if(l.partner===null){
  html+='<p>街头可以偶遇，也能去兴趣活动认识新朋友。</p><div class="row">'+['都可以','女','男'].map(s=>btn(s,"S.love.seek='"+s+"';save();loveUI()",s===l.seek?'selected':'')).join('')+'</div>'
  html+=singlesLeft().map(i=>opt(singles[i][5]+' · '+singles[i][1],whereLove(i)[2]+' · '+singles[i][6],'loveTrip('+i+')')).join('')
 }
 modal('缘分 · 沪上相识',html)
}
function loveTrip(i){
 if(ride)return
 const [loc,stop]=whereLove(i)
 if(aerial)leaveMap()
 if(indoors)homeOut()
 journey(loc,()=>{
  if(loc)walkToStop(stop);else go(stop)
  if(path.length)path.at(-1)[3]=i
 })
}
function loveArrival(i){
 let [loc,stop]=whereLove(i),p=(loc?stops:places)[stop]
 if(S.loc!==loc||Math.hypot(hero.position.x-p.x,hero.position.z-p.z)>.5)return
 if(!S.love.contacts[i])return meetCute(i)
 let plan=S.love.plan
 if(!plan||plan.id!==i||plan.day!==S.day||S.t>1320)return loveCard(i)
 let names=['把眼前的景色画在纸上','去附近吹风，慢慢散步','找家小店，分一份热食']
 names[singles[i][10]]=specialDates[i]
 modal('赴约 · '+singles[i][0],lovePhoto(i)+'<small>'+whereLove(i)[2]+'</small><p>'+singles[i][7]+'</p>'+names.map((x,n)=>opt(x,['30 分钟 · ¥8','45 分钟 · 免费','40 分钟 · ¥36'][n],'dateFinish('+i+','+n+')',S.money<[8,0,36][n]&&n!==1)).join(''))
}
function loveCard(i){
 let l=S.love,c=l.contacts[i],p=singles[i],partner=l.partner===i,plan=l.plan
 let weight=p[9],pref=['工作','存款','颜值','身高'][weight.indexOf(Math.max(...weight))]
 let html='<div class="stub">'+lovePhoto(i)+p[1]+' · '+p[2]+' 岁　/　'+p[8][c.job]+'<b>'+c.height+' cm　颜值 '+c.looks+'　<span style="white-space:nowrap">'+(partner&&sharedHome()?'家庭 '+cash(S.money):'存款 '+cash(c.money))+'</span></b>'+loveStatus(i)+'　好感 '+c.heart+'/100　赴约 '+c.dates+' 次</div><p>'+p[7]+'</p><small>更看重'+pref+' · 当前契合 '+affinity(i)+'/100 · '+(c.note||'刚加上好友')+'</small>'
 if(partner)html+=familyLink()
 if(plan?.id===i){
  html+=opt('去赴约 · 第 '+plan.day+' 天 22:00 前',whereLove(i)[2],'loveTrip('+i+')',plan.day!==S.day||S.t>1320)+opt('提前说一声，改天再约','取消约定，保留好感','cancelDate('+i+')')
 }
 html+=opt(partner?'下班后通个电话':'发条消息',c.chat===S.day?'今天聊过了':'10 分钟 · 每人每天一次','loveChat('+i+')',c.chat===S.day)
 if(!plan&&(l.partner===null||partner)){
  html+=opt('今天见面','22:00 前到 · '+whereLove(i)[2],'planDate('+i+',0)',c.last===S.day||S.t>1300||c.heart<15)+opt('约在明天','好感 15 起 · 爽约会掉好感','planDate('+i+',1)',c.heart<15)
 }
 if(l.partner===null)html+=opt('认真表白','好感 60 且见面至少两次 · 现在 '+c.heart+' / '+c.dates+' 次','confess('+i+')',c.heart<60||c.dates<2||!!plan&&plan.id!==i)
 if(partner)html+=opt('谈谈我们的关系','在一起 '+(S.day-l.since+1)+' 天 · '+(S.family?.married?'商量离婚':'可以商量分开'),'separate('+i+')')
 html+=opt('回到缘分','查看联系人','loveUI()')+c.history.slice(-5).reverse().map(s=>'<p>'+s+'</p>').join('')
 modal(p[0],html)
}
function loveChat(i){
 let c=S.love.contacts[i];if(c.chat===S.day)return
 c.chat=S.day
 let n=Math.min(100-c.heart,3+Math.floor(affinity(i)/20))
 c.heart=Math.min(100,c.heart+n)
 let replies=[...loveTexts[i],S.job<0?'“找工作的事怎么样了？别光顾着回我消息。”':'“你们做'+jobs[S.job][0]+'的，几点能下班？”',rain()?'“门口下雨了，我等雨小一点再走。”':'“今天的晚霞像一大碗番茄炒蛋。”']
 if(S.love.partner===i)replies.push('“回去路上买了两份早点。明早一起吃？”','“上回在'+whereLove(i)[2]+'拍的照片，我换成手机壁纸了。”',singles[i][12])
 c.messages=(c.messages||0)+1
 c.note=replies[(c.messages-1)%replies.length]
 c.history.push('第 '+S.day+' 天 · '+c.note+'　好感 +'+n)
 advance(10,0,0,S.love.partner===i?12:4);loveCard(i)
}
function planDate(i,offset){
 let l=S.love,c=l.contacts[i]
 if(l.plan||l.partner!==null&&l.partner!==i||c.heart<15||!offset&&(c.last===S.day||S.t>1300))return
 l.plan={id:i,day:S.day+offset};c.note='“好，我在'+whereLove(i)[2]+'等你。”'
 hud();save();loveCard(i)
}
function cancelDate(i){
 if(S.love.plan?.id!==i)return
 S.love.plan=null;S.love.contacts[i].note='“知道啦，下次早点说。”';hud();save();loveCard(i)
}
function dateFinish(i,n){
 let l=S.love,c=l.contacts[i],[loc,stop]=whereLove(i),p=(loc?stops:places)[stop]
 if(!l.plan||l.plan.id!==i||l.plan.day!==S.day||S.t>1320||S.loc!==loc||Math.hypot(hero.position.x-p.x,hero.position.z-p.z)>.5)return
 if(!pay([8,0,36][n],'两人约会'))return
 let fav=singles[i][10]===n,plus=10+Math.floor(affinity(i)/12)+(fav?9:0)+(c.previous!==undefined&&c.previous===n?-4:0)
 plus=Math.min(100-c.heart,plus);c.previous=n;c.heart+=plus;c.dates++;c.last=S.day;l.plan=null
 c.note=fav?(c.favourite?loveTexts[i][2]:singles[i][11]):['纸铺在膝盖上，你画歪了两条直线。两个人都笑了。','走过两站路，你们聊起第一次来上海的那天。','最后一口汤留给了你。'][n]
 if(fav)c.favourite=!c.favourite
 c.history.push('第 '+S.day+' 天 · '+c.note+'　好感 +'+plus)
 advance([30,45,40][n],n===1?-4:3,n===2?34:0,l.partner===i?24:13)
 modal(singles[i][0]+' · '+(fav?'正合心意':'见面了'),'<p>'+c.note+'</p><small>好感 +'+plus+' · 现在 '+c.heart+'</small>'+btn('看看关系','loveCard('+i+')','primary'))
}
function confess(i){
 let l=S.love,c=l.contacts[i]
 if(l.partner!==null||c.dates<2||c.heart<60||l.plan&&l.plan.id!==i)return
 l.partner=i;l.since=S.day;c.note=singles[i][12];c.history.push('第 '+S.day+' 天 · 在一起了。')
 advance(15,0,0,25)
 modal('在一起了 · '+singles[i][0],lovePhoto(i)+'<p>'+c.note+'</p><small>以后通话和约会会多恢复心情。</small>'+btn('好啊','closeBox()','primary'))
}
function separate(i,yes=false){
 let l=S.love;if(l.partner!==i)return
 if(!yes)return modal('要和'+singles[i][0]+(S.family?.married?'离婚吗？':'分开吗？'),(sharedHome()?divisionNote():'')+'<p>取消约会，关系回到朋友，好感降到 25。</p>'+opt('再想想','继续交往','loveCard('+i+')')+opt('好好道别','心情 −12','separate('+i+',true)'))
 endSharing(i);let c=l.contacts[i];l.partner=null;l.plan=null;c.dates=0;c.heart=25;c.note='“那就先到这里吧。”';c.history.push('第 '+S.day+' 天 · 道别。')
 advance(15,0,0,-12);loveUI()
}
function loveClock(){
 let l=S.love,p=l.plan
 if(!p||p.day>S.day||p.day===S.day&&S.t<=1320)return
 let c=l.contacts[p.id];c.heart=Math.max(0,c.heart-12);l.plan=null
 c.note='“我等到打烊了。下次来不了，跟我说一声。”';c.history.push('第 '+p.day+' 天 · 爽约，好感 −12')
 l.missed=singles[p.id][0]+'等了你一晚，好感 −12';notify(l.missed)
}
function loveMorning(){
 const l=S.love,m=l.missed,p=l.plan
 if(m){delete l.missed;save()}
 return (m?'<p>'+m+'</p>':'')+(p?.day===S.day?opt('今天和'+singles[p.id][0]+'有约','22:00 前 · '+whereLove(p.id)[2],'loveCard('+p.id+')'):'')
}
// Render only once per person, using the street model and the existing WebGL context.
const lovePhotos=[]
function lovePhoto(i){let style=singles[i][4];return characterPhoto(i,style,style%coats.length,0x342723)}
function characterPhoto(i,style,color,hair){
 if(!lovePhotos[i]){
  const size=144,studio=new T.Scene(),cam=new T.OrthographicCamera(-.42,.42,.42,-.42,.1,8)
  const g=human(0,0,coats[color],hair,style)
  studio.add(g);g.rotation.y=i%2?-.31:.32;g.head.rotation.z=(i%3-1)*.09
  const light=new T.DirectionalLight(0xffe3ce,2.1)
  light.position.set(2,3,3);studio.add(new T.HemisphereLight(0xfff8ec,0xecd4c8,1.7),light)
  studio.background=new T.Color([0xffcd85,0x94d8cb,0xf4baa4,0xa3cbea][i%4])
  cam.position.set(0,1.51*g.scale.y+.03,3)
  const rt=new T.WebGLRenderTarget(size,size),prev=renderer.getRenderTarget(),buffer=new Uint8Array(size*size*4)
  rt.texture.colorSpace=T.SRGBColorSpace
  try{
   renderer.setRenderTarget(rt);renderer.render(studio,cam);renderer.readRenderTargetPixels(rt,0,0,size,size,buffer)
   let sheet=document.createElement('canvas');sheet.width=sheet.height=size
   let ctx=sheet.getContext('2d'),image=ctx.createImageData(size,size)
   for(let y=0;y<size;y++)image.data.set(buffer.subarray(y*size*4,(y+1)*size*4),(size-1-y)*size*4)
   ctx.putImageData(image,0,0);lovePhotos[i]=sheet.toDataURL()
  }finally{
   renderer.setRenderTarget(prev);rt.dispose()
   g.traverse(m=>{if(m.isMesh){m.geometry.dispose();if(m.material!==cloth)m.material.dispose()}})
  }
 }
 return '<img class="portrait" alt="" src="'+lovePhotos[i]+'">'
}
const specialDates=['各挑一首老歌，合听一副耳机','借两块画板，画对面那排老房子','吃碗面，在旧书里留个字条','坐渡轮，去甲板上吹风','逛花市，捎份点心坐下挑种子','买两碗馄饨，趁热吃','沿着树荫，找刚才那只鸟','拼一张上海街头的明信片']
const loveTexts=[
 ['“有人把雨声当唱片卖，我家窗台免费听一夜。”','“耳机修好了。左边那只给你留着。”','她把那首老歌的唱片翻了面。这一次，你会跟着哼了。'],
 ['“我今天看见一只猫在屋脊上睡觉，画完它还没醒。”','“带铅笔就行，橡皮我有。”','两张速写拼在一起，巷子里正好有人开窗。'],
 ['“旧书里翻出张粮票，你猜是哪一年的？”','“巷口新开了家面店，吃完还能去换书。”','你们翻到上回藏字条的那一页，旁边被人画了颗小星星。'],
 ['“今天船上有人运了一整棵柠檬树。”','“下回去甲板带件外套，听我的。”','夜风里，他从背包里取出两顶系着防风绳的帽子。'],
 ['“那盆薄荷又冒芽了，摸过的手都是香的。”','“我在花市闻见烤栗子香了，走了一圈没找着。”','你俩捧着一袋热栗子逛花市，商量下一盆该种什么。'],
 ['“今天准点下班，出了楼门有点不知道往哪走。”','“馄饨摊换牌子了，字是老板娘自己写的，真好看。”','墙上贴着上回那张海报。老板娘认出你们，偷偷多盛了两只馄饨。'],
 ['“夜里来了只小狗，一放到秤上就装睡。”','“清早那条小路人少，脚步放轻能看见小鸟出窝。”','长椅对面的新巢里，探出了三张黄嘴。'],
 ['“我把邮戳印反了，今天寄出的十张卡全是倒的。”','“下次来画廊，帮我挑张卡纸？”','你们把拼好的明信片投进街角的邮筒，收件人写了彼此。']
]
