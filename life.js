const panel=$('panel'),key='shanghai-life.v1',cash=n=>'¥'+n,clock=n=>(n>=1440?'次日 ':'')+String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0'),at=k=>places.find(p=>p.key===k)
let S,active=false,path=[],near,taskTimer,toastId,keys={},stick=[0,0],last=performance.now(),minute=0
function read(){try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
function save(){if(!S)return;if(S.love)for(let c of Object.values(S.love.contacts))if(c.history.length>16)c.history=c.history.slice(-16);S.x=hero.position.x;S.z=hero.position.z;try{localStorage.setItem(key,JSON.stringify(S))}catch{notify('无法保存，请允许此网站使用本地存储')}}
function notify(txt){clearTimeout(toastId);$('note').innerText=txt;toastId=setTimeout(()=>$('note').innerText='',3200)}
function closeBox(){clearInterval(taskTimer);panel.close();panel.innerHTML=''}
function modal(title,html,locked=false){
 path=[]
 clearInterval(taskTimer);panel.oncancel=e=>{e.preventDefault();if(!locked)closeBox()}
 panel.innerHTML='<div class="row"><h2>'+title+'</h2>'+(locked?'':'<button class="x" onclick="closeBox()">×</button>')+'</div>'+html
 if(!panel.open)panel.showModal();panel.scrollTop=0;keys={};release()
}
const btn=(txt,f,style='',off=false)=>'<button class="'+style+'" '+(off?'disabled':'')+' onclick="'+f+'">'+txt+'</button>',opt=(a,b,f,off=false)=>btn('<span>'+a+'<small>'+b+'</small></span>',f,'opt',off)
function sources(){modal('城市取材簿','<p>地名与生活梗取自公开报道。全市图按近似经纬度投影，街区与交通线路经过压缩重组，人物、房租、通勤距离、网约车报价及工资均为游戏设定。</p>'+refs.map(r=>'<a target="_blank" rel="noopener noreferrer" href="'+r[1]+'">'+r[0]+' ↗</a>').join(''))}
function menu(){
 let saved=read();$('fresh').hidden=!saved;$('start').innerText=saved?'继续生活　→':'开始生活　→'
 $('start').onclick=()=>saved?resumeCharacter(saved):create();$('fresh').onclick=()=>create()
}
let look=0,coat=0,gender='男'
function create(){
 modal('你好，上海','<div class="identity"><div id="myFace"></div><div><input id="nickname" placeholder="怎么称呼你？" maxlength="8" value="小申"><div id="gender" class="grid"></div></div></div><div id="cv"></div><p></p>'+btn('重新抽取履历','reroll()')+'<p>造型</p><div class="row" id="looks"></div><p>衣服</p><div class="row" id="colors"></div>'+btn('抵达虹桥　→','begin()','primary')+'<p><small>无租约 · 可先找工作，晚上住青旅。'+(read()?'开始后会替换旧存档。':'进度自动保存。')+'</small></p>');chooseLook();reroll()
}
function chooseLook(){
 $('looks').innerHTML=['鸭舌帽','丸子头','商务短发','圆框眼镜','宽檐帽','墨镜胡须','长发短裙','工程服','骑手夹克','银发围巾','卷发斜挎','白发眼镜'].concat(['长发背包','安全帽','卷发西装','长裙','骑手背包']).map((n,i)=>stylesForGender().includes(i)?btn(n,'look='+i+';chooseLook()',look===i?'selected':''):'').join('')
 $('gender').innerHTML=['男','女'].map((v,n)=>btn(v,'selectGender('+n+')',v===gender?'selected':'')).join('')
 $('myFace').innerHTML=characterPhoto(8+look*coats.length+coat,look,coat,look===1?0x51281b:0x292332)
 $('colors').innerHTML=coats.map((c,i)=>'<button aria-label="衣服 '+(i+1)+'" class="swatch '+(i===coat?'pick':'')+'" style="background:#'+c.toString(16).padStart(6,'0')+'" onclick="coat='+i+';chooseLook()"></button>').join('')
}
function begin(){let name=$('nickname').value.replace(/[^\u3400-\u9fffA-Za-z0-9_-]/g,'')||'小申'
 let a={name,gender,style:look,coat,x:0,z:1.4,loc:7,day:1,t:440,energy:92,food:71,mood:78,...draft,met:[],story:[],bond:[0,0,0,0],items:[],ledger:[],done:{},job:-1,shift:0,score:0,paid:0,travel:0,ride:0,rent:0,houseId:-1,home:null,gig:null,earned:0};play(a);tapeIntro()}
function play(a){
 closeBox();S=upgrade(a);minute=0;if(![1,2,4,8].includes(S.clockRate))S.clockRate=2;storyStart();loveInit();initHiring();streetGap=3+Math.random()*2;garageInit(S);roomInit(S);active=true;path=[];near=-1;$('use').innerHTML='';dress(S);hero.scale.y*=S.height/172;$('splash').hidden=true;$('hud').hidden=false;$('markers').hidden=false
 $('tools').innerHTML=[['地图','mapUI()'],['工作','workUI()'],['生活','profile()'],['菜单','settings()']].map(([n,f])=>btn(n,f)).join('')
 streetView();save();if(S.inside)homeIn();if(S.interview)showInterview();else if(S.routine?.running)resumeRoutine()
}
function help(){modal(S.day===1&&S.loc===7?'虹桥，第一天':'在上海生活','<p>“箱子先寄我这儿吧。工作的地方定了，再找房子，省得每天换三趟地铁。”</p><small>虹桥 · 寄存处</small>'+opt('看看招聘','按简历筛选，先找能做的活','board()')+opt('看看租金','比较不同地段，确认入住再付钱','homesUI(false)')+opt('去春风里','咖啡店零工、小馆、夜校和跑腿','journey(0)')+'<p>点街面或用摇杆、WASD 移动。点左上时钟切换 1、2、4、8 倍速。点「日程」可自动循环，重要事件会暂停。留心街头招聘和「工作」里的破格邀请，试做通过可以跨学历面试。晚上从「生活」找住宿。</p>')}
function settings(){modal('上海生活',opt('怎么玩','移动、赚钱与房租','help()')+opt('城市取材簿','新闻与生活梗出处','sources()')+opt('保存并回首页','存档留在本浏览器','quit()'))}
function quit(){clearEncounter();save();swapStreet(0);aerial=false;$('atlas').hidden=true;active=false;closeBox();$('hud').hidden=$('markers').hidden=true;$('splash').hidden=false;light(8);menu()}
function once(k){return S.done[k]===S.day}
function mark(k){S.done[k]=S.day}
function gain(n,label,source){familyEntry(n,label,source);S.money+=n;if(n>0&&source!=='partner'&&source!=='transfer')S.earned+=n;S.ledger.unshift([S.day,label,n]);S.ledger.length=Math.min(40,S.ledger.length)}
function passTime(m,e=0,f=0,h=0){
 const fed=S.food+f,hungry=clamp(m-(fed-8)*18,0,m)
 S.t+=m;S.energy=clamp(S.energy+e,0,100);S.food=clamp(fed-m/18,0,100);S.mood=clamp(S.mood+h-hungry/20,0,100)
}
function advance(m,e=0,f=0,h=0){
 if(f>=25)mark('meal'+mealSlot(S.t))
 passTime(m,e,f,h);hud();save()
}
function goal(){
 if(S.gig)return ['送件 · '+at(S.gig).name,'到店交件，结清跑腿费']
 if(S.houseId<0&&(S.energy<16||S.t>=1200))return ['今晚住哪儿','生活 → 临时住宿 · 青旅或免费休息区']
 if(S.energy<16||S.t>=1320)return ['该回家了','生活 → 回家 · '+house()[0]+' · 休息']
 if(S.food<18&&S.loc)return ['肚皮咕咕叫','点附近，去便利店吃点东西']
 if(S.food<18)return ['肚皮咕咕叫',S.houseId<0?'黄河路小馆吃点东西':'小馆吃饭，或回家下碗面']
 if(S.job<0&&S.loc===7&&S.day===1)return ['初到虹桥','点工作看招聘，点生活找住宿']
 if(S.loc&&S.job<0)return [hubs[S.loc].name,'点附近，步行去面试或逛街']
 if(S.job<0)return ['第一份工作','点工作看招聘，或接滨江跑腿单']
 if(!once('work'))return [jobs[S.job][0]+' · '+jobs[S.job][3]+':00',S.loc===jobSite(S.job)?'已到单位附近 · 点工作打卡':'点「工作」选通勤方式']
 if(S.houseId<0)return ['下班啦','还没租房 · 生活里可以找住宿']
 return ['下班啦',housingText()]
}
function goalOpen(){let p=S.love.plan;if(p?.day===S.day)loveCard(p.id);else tapeUI()}
function cycleClock(){
 S.clockRate=S.clockRate===8?1:S.clockRate*2;hud();save();notify('街头时间 ×'+S.clockRate+' · 点时钟切换')
}
function hud(){
 loveClock()
 let [a,b]=goal(),q=tapeTarget()
 if(q&&!S.tape.quiet){
  let urgent=S.gig||S.energy<16||S.food<18||S.t>=1320||S.houseId<0&&S.t>=1200
  if(!urgent){a='♪ '+q[2]+' ›';b=q[3]}else b='♪ '+q[2]+' ›'
 }
 let date=S.love.plan
 if(date?.day===S.day){a=singles[date.id][0]+'有约 ›';b='22:00 前 · '+whereLove(date.id)[2]}
 $('clockBtn').innerHTML=shortDate(S.day)+' '+clock(S.t)+' · '+(rain()?'雨':'晴')+' <span>×'+S.clockRate+'</span>'
 $('funds').textContent=cash(S.money)
 $('levels').innerHTML=['精力','饱腹','心情'].map((n,i)=>{let v=Math.round([S.energy,S.food,S.mood][i]);return '<div class="meter">'+n+' '+v+'<div class="bar"><i style="width:'+v+'%;background:'+['#329789','#eb8b37','#d8646b'][i]+'"></i></div></div>'}).join('')
 $('goal').innerHTML='<strong>'+a+'</strong><small>'+b+'</small>';light(S.t/60)
}
function profile(){
 modal(S.name+' · '+S.gender+' · 第 '+S.day+' 天',familyLink()+opt('我的录音带 · 下班以后',tapeTarget()?.[3]||S.tape.ending,'tapeUI()')+opt('缘分 · '+(S.love.partner===null?'认识新朋友':singles[S.love.partner][0]),S.love.plan?'第 '+S.love.plan.day+' 天有约':'身高 '+S.height+' cm · 颜值 '+S.looks+' · 联系人 '+Object.keys(S.love.contacts).length,'loveUI()')+opt('街头相遇','回看路上遇到的人','encountersUI()')+opt('租房 · 买房 · 买车',house()[0]+' · '+(S.car<0?'暂无车辆':'车位 '+cash(house()[4])+'/月'),'assetsUI()')+opt(S.houseId<0?'临时住宿':'回家',house()[0],'goHome()')+foodPocket()+resume(S)+payroll()+timeline()+'<div class="ticket">'+house()[0]+'　'+housingText()+'<br>累计收入 '+cash(S.earned)+' · 通勤 '+cash(S.travel)+'<br>已付 '+S.paid+' 个月房租 · 城市见闻 '+S.story.length+'/'+stories.length+'</div><p>'+people.map((p,i)=>p[1]+' '+S.bond[i]+'/3 '+(S.bond[i]>=3?p[5]:'')).join('<br>')+'</p>'+opt('城市相册','回看遇到的上海故事','album()')+opt('通勤账本','新旧地铁票价对比 · 网约车开支','traffic()')+'<p>收支明细</p>'+S.ledger.map(([d,k,n])=>'<small>第 '+d+' 天　'+k+'　'+(n>0?'+':'')+n+'</small>').join(''))
}
function album(){modal('城市相册',stories.map(([k,n,t,a,b,r],i)=>S.story.includes(i)?'<div class="ticket"><b>'+n+'</b><p>'+t+'<br>'+b+'</p><a href="'+refs[r][1]+'" target="_blank" rel="noopener">取材 ↗</a></div>':opt('尚未遇见',at(k).name,'go('+places.indexOf(at(k))+')')).join(''))}
function rain(){return [2,4,0].includes(S.day%7)}
function go(i){if(S.loc)return journey(0,()=>go(i));if(aerial)leaveMap();let p=places[i];closeBox();route(p.x,p.z,i)}
function route(x,z,id){
 if(id==null&&z>1&&z<4.2){let n=places.findIndex(p=>p.z>0&&Math.abs(p.x-x)<3.85);if(n>=0){x=places[n].x;z=places[n].z;id=n}}
 let a=hero.position;path=[]
 if(z<= -5&&a.z>=1||z>=1&&a.z<= -5){path.push([0,a.z],[0,z])}
 else if(a.z<=1&&a.z>=-4.9)path.push([0,z])
 else if(z<=1&&z>=-4.9)path.push([0,a.z])
 path.push([x,z,id]);notify(id!=null?'步行去 '+places[id].name:'点按摇杆可停下')
}
function visit(i,normal=false){
 if(i<0||!active)return
 const plan=S.love.plan
 if(!normal&&plan?.day===S.day){let [loc,stop]=whereLove(plan.id),p=(S.loc?stops:places)[i];if(S.loc===loc&&i===stop&&Math.hypot(hero.position.x-p.x,hero.position.z-p.z)<=.5)return loveArrival(plan.id)}
 if(S.loc){if(!normal&&tapeHere(i))return tapeScene(i);return districtVisit(i)}
 path=[];let p=places[i],k=p.key
 if(!S.met.includes(k))S.met.push(k)
 if(S.gig===k){S.gig=null;mark('ran');creditDay();gain(74,'送件');let recorded=tapeWork('同城跑腿','车铃两声');advance(15,-4);notify(recorded?'跑腿费 +74 · 已录到车铃声':'签收了！跑腿费 +74')}
 if(!normal&&tapeHere(i))return tapeScene(i)
 let ev=stories.findIndex(r=>r[0]===k),friend=people.findIndex(r=>r[0]===k)
 let html=ev>=0&&!S.story.includes(ev)?opt('街头见闻 · '+stories[ev][1],'停下听一听','story('+ev+')'):''
 if(friend>=0)html+=opt(people[friend][1]+'　'+S.bond[friend]+'/3',people[friend][2],'talk('+friend+')')
 if(k===S.home)html+=opt('进家门','睡觉、做饭、装修和添置家具','homeIn()')
 if(k==='flat'&&!S.owner&&S.home!=='flat')html+=opt('搬进梧桐公寓','月租 '+cash(homes[1][2])+' · 同街区','changeHouse(1,false)')
 if(k==='home'&&!S.owner&&S.home!=='home')html+=opt('看春风里合租房','月租 '+cash(homes[0][2])+'','changeHouse(0,false)')
 if(k==='jobs')html+=opt('看招聘启事',jobs.length+' 个岗位 · 可投简历','board()')
 if(k==='school')html+=(S.edu<4?opt('学历进修 · '+degrees[S.edu+1],'¥120 · 180 分钟 · 游戏时间压缩','diploma()',once('study')):'')+skills.map((n,j)=>opt(n+'课 · 当前 '+S.skill[j]+' 级','¥48 · 90 分钟 · 每天一门','study('+j+')',once('study'))).join('')
 if(k==='run')html+=opt(S.gig?'继续送件':'接一单同城跑腿',S.gig?at(S.gig).name:'送到指定店铺 · ¥74','deliver()')
 if(k==='food')return eatery('meal',html)
 if(k==='cafe')html+=opt('翻开饮品单','现磨咖啡、茶和甜点',"eatery('cafe')")+opt('冰拿铁','¥'+(S.bond[1]>=3?10:20)+' · 精力 +28','action(3)')+opt('小时工 · 调咖啡','90 分钟 · 每天一班','gig(0)',once('gig0'))
 if(k==='photo')html+=opt('给游客拍照','拍好有小费 · 每天一次','gig(1)',once('gig1'))
 if(k==='park')html+=opt('公园活动','散步、锻炼和看书','pastimes()')+opt('公园二十分钟','坐着晒太阳 · 精力 +12','action(4)')
 if(k==='ferry')html+=opt('两块钱坐船兜风','30 分钟 · 心情 +24','action(5)')
 if(k==='market')html+=opt('摊位帮工','搭台装货 · 每天一次','gig(2)',once('gig2'))+['乳胶床垫','小冰箱','黑胶唱机'].map((n,j)=>opt(n,S.items.includes(j)?'已购入':'¥'+[290,175,225][j]+' · '+['下班少耗 5 精力','睡醒多 20 饱腹','睡醒多 15 心情'][j],'buy('+j+')',S.items.includes(j))).join('')
 modal(p.name,html);save()
}
function story(i){let r=stories[i];modal(r[1],'<p>'+r[2]+'</p>'+opt(r[3],'花 20 分钟，记进相册','finishStory('+i+')')+btn('下次再说','visit('+places.indexOf(at(r[0]))+')'))}
function finishStory(i){let r=stories[i];if(S.story.includes(i))return;S.story.push(i);S.skill[r[6]]++;advance(20,0,0,6);modal(r[1],'<p>'+r[4]+'</p><small>'+skills[r[6]]+' +1　心情 +6</small>'+btn('回到街角','visit('+places.indexOf(at(r[0]))+')','primary'))}
function talk(i){let p=people[i];modal(p[1],'<p>“'+(S.bond[i]===3?p[4]:['一回生，二回熟。你在这片做啥生活？','上回见你走那么急，事情办妥了伐？','等你下班，一道沿江走走啊。'][S.bond[i]])+'”</p>'+opt(p[3],S.bond[i]===3?p[5]:once('friend'+i)?'明天再来':'¥12 · 30 分钟 · 熟悉度 +1','bond('+i+')',S.bond[i]>=3||once('friend'+i)))}
function bond(i){if(!pay(12,'人情'))return;mark('friend'+i);S.bond[i]++;advance(30,0,0,14);talk(i)}
function pay(n,k){if(S.money<n&&n){notify('钱不够，先去驿站跑一单');return false}if(n)gain(-n,k);return true}
function action(i){let [n,m,e,f,h,k]=[[0,15,0,S.bond[0]===3?62:42,3,'拌面'],[8,10,0,38,0,'饭团'],[29,30,0,75,12,'排骨年糕'],[S.bond[1]>=3?10:20,12,28,0,4,'咖啡'],[0,20,12,0,13,'公园'],[2,30,0,0,24,'轮渡']][i];if(!pay(n,k))return;advance(m,e,f,h);closeBox();notify(k+' · '+(e?'精力 +'+e:f?'饱腹 +'+f:'心情 +'+h))}
function buy(i){if(S.items.includes(i)||!pay([290,175,225][i],'家具'))return;S.items.push(i);advance(5);closeBox();notify('已送回家，效果常驻')}
function study(i){if(once('study')||!pay(48,'夜校'))return;S.skill[i]++;mark('study');advance(90,-8,0,5);closeBox();notify(skills[i]+' +1')}
function rollNight(stay,preview=false){
 let beforeFood=S.food,beforeMood=S.mood;accrue();let paidNow=settle()+familyNight(),msg='楼下开始炸油条了。'
 S.t=420;S.day++;paidNow+=renewRent(preview)+bills();S.energy=clamp(80+decor[S.theme][2]+(S.items.includes(5)?5:0),0,100);S.food=clamp(S.food-12+(S.items.includes(1)?20:0),25,100);S.mood=clamp(S.mood+10+decor[S.theme][3]+(S.items.includes(4)?3:0)+(S.items.includes(2)?15:0),20,100)
 if(stay){S.energy=stay==='rest'?46:75;S.mood=clamp(beforeMood+(stay==='rest'?-8:5),0,100);S.food=clamp(beforeFood-12,25,100);msg=stay==='rest'?'天刚亮，腰有点酸。':'青旅前台收回了钥匙。'}
 checkHiring();return {paidNow,msg,morning:familyDawn()}
}
function sleepIn(stay){
 if(!stay&&!indoors)return goHome()
 clearEncounter();minute=0
 let {paidNow,msg,morning}=rollNight(stay)
 hud();save();if(indoors)buildRoom();modal('第 '+S.day+' 天 · '+(rain()?'有雨':'晴天'),'<p>'+paidNow+msg+'</p><div class="ticket">'+(rain()?'雨天遇上早高峰，叫车可能又要加价。':'早点出门，地铁换乘留点空。')+'</div>'+morning+tapeMorning()+loveMorning()+inviteButton()+btn('起床','closeBox()','primary'))
}
function deliver(){if(!S.gig){if(S.energy<5)return notify('先去公园坐会儿');S.gig=pick(['cafe','food','school','jobs','flat']);save()}go(places.indexOf(at(S.gig)))}
function gig(i){if(once('gig'+i)||S.energy<12)return notify('歇会再来');mark('gig'+i);save();timing(['萃取咖啡','按下快门','装好货箱'][i],ok=>{let n=[58,70,65][i]+(ok?36:0)+(i===1&&S.bond[2]===3?25:0)+tapeBonus(i);let recorded=tapeWork(['咖啡小时工','街拍','集市帮工'][i],['瓷杯碰碟','快门连响','封箱胶带'][i]);creditDay();gain(n,'零工');S.skill[[3,1,2][i]]++;advance(90,-12);modal('结工钱','<p>'+(ok?'手脚麻利，另加 36 元。':'活干完了，下次再快一点。')+'</p><h2>+'+cash(n)+'</h2>'+(tapeBonus(i)?'<small>含老朋友加单 ¥'+tapeBonus(i)+'</small>':'')+recorded)})}
function timing(name,done){
 let left=16+Math.floor(Math.random()*51),pos=0
 modal(name,'<p>指针进入绿区时按下按钮，争取额外奖金。</p><div class="track"><b style="left:'+left+'%;width:23%"></b><i id="needle"></i></div><button class="primary" id="hit">就是现在</button>',true)
 let t=performance.now();taskTimer=setInterval(()=>{pos=98-Math.abs(98-(performance.now()-t)/14%196);$('needle').style.left=pos+'%'},24)
 $('hit').onclick=()=>{clearInterval(taskTimer);done(pos>=left&&pos<=left+23)}
}


function metro(d){return d>50?10+Math.ceil((d-50)/15):3+[4,8,12,16,23,30,40].filter(x=>x<d).length}
function workUI(){
 if(S.job===-1)return board()
 let j=jobs[S.job]
 modal(S.shift>=5&&S.score>=3?j[11]:j[0],'<p>'+j[1]+' · '+j[3]+':00 开工 · '+wage(S.job)+(S.shift>=5&&S.score>=3?' · 已加薪 35%':'')+'</p>'+inviteButton()+payroll()+'<div class="ticket">'+(S.shift<2?'试用期':S.score>=3&&S.shift>=5?'已晋升':'正式员工')+'　出勤 '+S.shift+' 天　好评 '+S.score+' 次<br>5 天、3 次好评升职为'+j[11]+'</div>'+opt(once('work')?'今日已下班':'出门上班','精力至少 30 · 饱腹至少 22 · 迟到一小时内可补签','commute('+S.job+',false)',once('work'))+opt('安排自动日程','按工作日出勤，周末休息或加班','weekPlan()')+opt('换份工作','原岗位保留至签约','board()')+opt('看通勤账单','累计 '+cash(S.travel)+' · 其中网约车 '+cash(S.ride),'traffic()'))
}
function traffic(){modal('通勤账本','<div class="ticket">累计通勤 '+cash(S.travel)+' · 网约车 '+cash(S.ride)+'<br>与旧票价相比，地铁已多花 '+cash(S.fareExtra||0)+'</div><p>2026 年 12 月 1 日起，上海地铁常规线路基准票价 3 元覆盖 4 公里。游戏按里程计费，不计算优惠。</p><p>12 月 20 日出租汽车新规施行，不合规网约车清退引起关注。部分乘客反映高峰时叫车等待变长、需要加价。</p><small>游戏报价按时段、下雨和供需波动模拟，不代表全市实际涨幅。按地点近似坐标与模拟路线估算。</small>'+S.ledger.filter(r=>r[1].includes('通勤')).map(([d,k,n])=>'<p>D'+d+' · '+k+'　'+cash(n)+'</p>').join('')+opt('新闻原文','交通委、上海市政府、澎湃新闻','sources()'))}

function salary(){return (rates[S.job]?rates[S.job]/workDays():jobs[S.job][5])*(S.shift>=5&&S.score>=3?1.35:1)}
function trips(d,time){
 let rush=time>=420&&time<600||time>=990&&time<1170
 let wait=4+(rush?11:0)+(rain()?10:0)+(S.day*7+d)%9
 let base=14+Math.max(0,d-3)*3,rate=1+(rush?.68:0)+(rain()?.46:0)+((S.day+d)%5===0?.4:0)
 let cost=Math.round(base*rate*(S.bond[3]===3?.7:1))
 return [['地铁',metro(d),13+Math.round(d*1.85)+(rush?6:0),-1,'原 ¥'+(3+Math.max(0,Math.ceil((d-6)/10)))+' → 现 ¥'+metro(d)+' · '+d+' 公里'],['网约车',cost,wait+5+Math.round(d*(rush?1.65:1.28)),0,'平峰约 ¥'+base+' · 等 '+wait+' 分钟'+(S.bond[3]===3?' · 已拼车':'' )],['公交换乘',2*Math.ceil(d/18),16+d*3,-4,'慢一点，省几块'],['骑车',0,Math.round(d*4.8)+4,-Math.ceil(d*.7),'出汗换钞票']]
}
function commute(i,interview){
 if(interview&&missing(i).length)return post(i);if(interview?once('ask'+i):once('work'))return
 if(!interview&&(S.energy<30||S.food<22))return notify('先吃点东西，或者歇会')
 let j=jobs[i],due=interview?1080:j[3]*60, d=distance(j),choices=optionsTo(jobSite(i))
 if(S.t>due+(interview?0:60))return modal('来晚了','<p>'+(interview?'面试官下班了。':'过了补签时间，今天的班没赶上。')+'明天早点出门。</p>'+opt('去接跑腿单','今天也能赚点','go(10)'))
 if(S.loc===jobSite(i)){if(aerial)leaveMap();return onsite(i,interview)}
 modal(interview?'去面试 · '+j[1]:'出门上班 · '+j[1],'<p>'+clock(S.t)+' 出发　'+clock(due)+(interview?' 前到':' 开工')+'　'+d+' 公里</p><small>'+((rain()?'雨天，':'')+(choices[1][1]>14+Math.max(0,d-3)*3?'附近车少，平台报了加价单。':'路上车还算多。'))+' 网约车为模拟报价，另计返程。</small>'+choices.map(([n,c,m,e,desc],k)=>{
 let late=S.t+m-due,no=late>(interview?0:60)
 return opt(n+'　'+cash(c)+' · '+clock(S.t+m)+' 到',desc+(no?' · 已赶不上':late>0?' · 迟到扣 ¥35':'')+(e<0?' · 精力 '+e:''),'arrive('+i+','+interview+','+k+')',no||(c>0&&S.money<c)||S.energy+e<0)
 }).join('')+opt('票价和账单','查看新闻背景','traffic()'))
}
function tripCost(o){logTrip(o);advance(o[2],o[3])}
function logTrip(o){let [n,c]=o;if(n==='自驾'){gain(-(c-o[5]),'通勤 · 自驾能耗');if(o[5])gain(-o[5],'通勤 · 临停');S.carAt=o[6];S.parkingTotal+=o[5]}else if(c)gain(-c,'通勤 · '+n);S.travel+=c;if(n==='地铁'){let d=+o[4].match(/(\d+) 公里/)[1];S.fareExtra=(S.fareExtra||0)+c-(3+Math.max(0,Math.ceil((d-6)/10)))}if(n==='网约车')S.ride+=c}
function arrive(i,interview,k){
 if(ride||once(interview?'ask'+i:'work')||interview&&missing(i).length)return
 depart(jobSite(i),k,()=>onsite(i,interview))
}
function onsite(i,interview){
 let j=jobs[i]
 if(S.loc!==jobSite(i)||interview&&missing(i).length)return
 if(interview)return startInterview(i)
 else{
 let late=S.t>j[3]*60;mark('work');advance(Math.max(0,j[3]*60-S.t)+j[4]*60,S.items.includes(0)?-20:-25,0,-7)
 practice(i,ok=>{let old=salary(),n=recordPay(i,ok,late),bonus=ok&&!late&&S.mood>=15?1:0
 let recorded=tapeWork(j[0],shiftSounds[i]);S.shift++;S.score+=bonus;S.skill[j[6]]++;
 advance(0,0,0,ok?9:-3)
 back(i,(rates[i]?'月底待发 · +':'日结到账 · +')+cash(Math.round(n)),j[10]+(ok?'顺利，奖金 ¥40。':'有点小失误。')+(late?'迟到扣了 ¥35。':'')+(bonus?'收到好评。':'')+(salary()>old?'升职了！后续工资提高 35%':'')+recorded)
 })
 }
}
function offer(i){
 let j=jobs[i]
 modal('录用通知','<p>“行，就你了。'+j[3]+' 点到，别迟到。”</p><div class="ticket">'+j[0]+' · '+wage(i)+'<br>'+(S.job>=0?'换工作会重新计算晋升进度。':'试用期工资照发。')+'</div>'+opt('签约','按今天的时间安排上班','signJob('+i+')')+opt('婉拒','保留原来的安排','S.interview=null;save();back('+i+',\'回城\',\'再逛逛吧。\')'),true)
}
function signJob(i){if(S.interview?.i!==i||!interviewPassed(S.interview)||missing(i).length||S.loc!==jobSite(i)||S.job===i)return;S.interview=null;if(S.referral?.job===i)S.referral=null;if(S.routine)S.routine.pausedForHire=false;contract(i);S.job=i;S.shift=S.score=0;save();back(i,'签约成功','工作台已经更新，能赶上今天的班就点“工作”，否则明天早起。')}
function back(i,title,txt){
 modal(title,'<p>'+txt+'</p>'+opt('留在'+offices[i][0],'可原地打卡或换乘去别处','closeBox()')+opt('返回春风里','选择返程方式','journey(0)')+(S.job>=0?opt('安排日程','预览每日通勤、收入和支出','weekPlan()'):'')+opt('查看工作台','今日排班和薪资','workUI()'))
}
// Walking, pointer controls and projected shop labels
let drag=null,origin,playerKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'])
function release(){stick=[0,0];drag=null;$('stick').firstChild.style.transform=''}
function drive(e){
 if(drag!==e.pointerId)return
 let x=e.clientX-origin.x,z=e.clientY-origin.y,r=Math.hypot(x,z),k=Math.max(36,r)
 stick=r<5?[0,0]:[x/k,z/k];$('stick').firstChild.style.transform='translate('+stick[0]*36+'px,'+stick[1]*36+'px)'
}
$('stick').onpointerdown=e=>{path=[];drag=e.pointerId;e.currentTarget.setPointerCapture(drag);let r=e.currentTarget.getBoundingClientRect();origin={x:r.left+r.width/2,y:r.top+r.height/2};drive(e)}
$('stick').onpointermove=drive;$('stick').onlostpointercapture=release
onkeydown=e=>{if(active&&S.routine?.running){if(e.code==='Escape'){e.preventDefault();pauseRoutine()}return}if(panel.open||!active||ride||indoors)return;if(aerial){if(e.code==="KeyM")leaveMap();return};if(playerKeys.has(e.code)){path=[];keys[e.code]=true;e.preventDefault()}if(e.code==='KeyE'&&near>=0)visit(near);else if(e.code==='KeyE'&&encounter)streetChat();if(e.code==='KeyM')mapUI()}
onkeyup=e=>delete keys[e.code];onblur=()=>{keys={};release();save()}
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
renderer.domElement.onpointerdown=e=>{
 if(!active||panel.open||aerial)return
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 if(S.loc)return districtTap()
 let front=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),-.6),new T.Vector3())
 if(hero.position.z>1&&front&&front.y>0&&front.y<6){
  let store=places.findIndex(p=>p.z>0&&Math.abs(p.x-front.x)<3.9)
  if(store>=0)return go(store)
 }
 let v=ray.ray.intersectPlane(plane,new T.Vector3());if(!v)return
 let x=clamp(v.x,-41,41),z=clamp(v.z,-12.6,21)
 if(z<1&&z>-5&&Math.abs(x)>3.6)z=hero.position.z<-4.9?-5.45:1.55
 route(x,z)
}
for(let [i,p] of places.entries()){let el=document.createElement('button');el.className='mark';el.innerText=p.name;el.hidden=true;el.onclick=()=>go(i);$('markers').append(el);p.el=el}
function walk(dt,t,clockDt=dt){
 let g=hero.position,oldX=g.x,oldZ=g.z,dx=stick[0]+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),dz=stick[1]+(keys.KeyS||keys.ArrowDown?1:0)-(keys.KeyW||keys.ArrowUp?1:0)
 let step=dt*(path.length?4.8:2.95)
 if(path.length){let [x,z,id,appointment]=path[0];dx=x-g.x;dz=z-g.z
 if(Math.hypot(dx,dz)<Math.max(.09,step)){g.x=x;g.z=z;path.shift();if(appointment!=null)loveArrival(appointment);else if(id!=null)visit(id);dx=dz=0}}
 let d=Math.hypot(dx,dz);if(d>0){
 let allowed=(x,z)=>S.loc?canStand(x,z):Math.abs(x)<3.64||z>=1||z<=-5
 let a=clamp(g.x+dx/d*step,S.loc?-54:-41,S.loc?54:41),b=clamp(g.z+dz/d*step,S.loc?-30:-12.6,S.loc?30:21)
 if(allowed(a,b)){g.x=a;g.z=b}else{if(allowed(a,g.z))g.x=a;if(allowed(g.x,b))g.z=b}
 }
 stride(hero,dx,dz,t)
 if(!panel.open&&(oldX!==g.x||oldZ!==g.z))meetOnFoot(g.x-oldX,g.z-oldZ)
 if(!panel.open){
  minute+=clockDt*S.clockRate*6
  let whole=Math.floor(minute+1e-9)
  if(whole&&S.t<1440){minute-=whole;let old=S.t;passTime(Math.min(whole,1440-S.t));loveClock();if(Math.floor(S.t/10)!==Math.floor(old/10))save();if(Math.floor(S.t/Math.max(1,S.clockRate))!==Math.floor(old/Math.max(1,S.clockRate)))hud()}
 }
 if(!panel.open&&!path.length&&S.t>=1440){S.t=1439;if(S.loc===homeHub())homeIn();weekPlan()}
}
function labels(){
 let j=-1,best=2.1,g=hero.position,project=new T.Vector3()
 let list=S.loc?stops:places,q=S.tape.quiet?null:tapeTarget()
 for(let [i,p] of list.entries()){
 let target=q&&q[0]===S.loc&&q[1]===i
 let d=Math.hypot(g.x-p.x,g.z-p.z)
 if(d<best){best=d;j=i}
 let v=project.set(p.x,S.loc?(p.key==="seat"?.9:1.86):2.95,p.z).project(camera),el=p.el
 let x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
 el.hidden=panel.open||x<52||x>innerWidth-52||y<(innerWidth<740?145:96)||y>innerHeight-105||(S.loc?d>20:i<6&&!target||d>15||g.z>1&&p.z<0&&Math.abs(p.x)>4)
 if(!el.hidden){el.classList.toggle('taskMark',!!target);el.classList.toggle('on',d<2.1);el.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px)'}
 }
 if(near!==j){near=j;$('use').innerHTML=j<0?'':btn('E　'+list[j].name,'visit('+j+')','primary')}
}
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden){frame.mode=null;last=now;return}
 const mode=indoors?room:aerial?atlas:active?hero:scene
 const changed=frame.mode!==mode||frame.revision!==viewRevision||frame.paused!==panel.open||frame.street!==streetId
 // A modal freezes the world; a stationary atlas only redraws on actual view changes.
 if(!changed&&(panel.open||aerial&&!ride&&frame.x===cx&&frame.z===cz&&frame.span===span&&frame.focus===focus)){
  last=now;return
 }
 const elapsed=now-last
 if(!changed&&elapsed<(indoors||!active?32:15))return
 frame.mode=mode;frame.revision=viewRevision;frame.paused=panel.open;frame.street=streetId;last=now
 const dt=Math.min(.08,elapsed/1000),t=now/1000
 if(active&&S.routine?.running&&!panel.open){
  tickRoutine(changed?0:Math.min(.5,elapsed/1000))
  if(indoors)roomFrame(t);else cityFrame(dt,t,true)
  return
 }
 if(indoors){roomFrame(t);return}
 if(aerial){
  frame.x=cx;frame.z=cz;frame.span=span;frame.focus=focus
  atlasFrame(Math.min(.25,elapsed/1000));return
 }
 if(active&&!panel.open)walk(dt,t,changed?0:Math.min(.5,elapsed/1000))
 cityFrame(dt,t,active)
 if(active)streetBubble()
 if(active&&(changed||frame.hx!==hero.position.x||frame.hz!==hero.position.z)){
  labels();frame.hx=hero.position.x;frame.hz=hero.position.z
 }
}
addEventListener('pagehide',save);menu();requestAnimationFrame(frame)


const crafts={
0:[['桂花拿铁','浓缩 牛奶 桂花'],['燕麦摩卡','浓缩 燕麦奶 可可'],['生椰拿铁','浓缩 椰乳 冰块']],
4:[['葱油拌面','煮面 沥水 淋葱油'],['排骨年糕','腌排骨 拍粉 下油锅 摆年糕'],['红烧肉','焯水 炒糖色 慢炖 收汁']],
8:[['毕业花束','向日葵 洋桔梗 麻绳'],['白色婚礼','白玫瑰 铃兰 白缎带'],['探望朋友','小雏菊 绿叶 牛皮纸']]}
function practice(i,done){
 let j=jobs[i],date=S.day%3
 if(crafts[i]){
 let [name,steps]=crafts[i][date],seq=steps.split(' '),pool=[...new Set(crafts[i].flatMap(r=>r[1].split(' ')))],answer=[]
 pool.sort(()=>Math.random()-.5)
 function draw(){modal(j[0]+' · '+name,'<p>按工单顺序完成，错了可以撤回。</p><div class="ticket">'+seq.join(' → ')+'</div><p>操作台　'+(answer.join(' / ')||'空')+'</p><div class="grid">'+pool.map((k,n)=>btn(k,'appendPart('+n+')','',answer.includes(k)||answer.length===seq.length)).join('')+'</div>'+btn('撤回','appendPart(-1)')+btn('交单','deliverOrder()','primary',answer.length!==seq.length),true)}
 window.appendPart=n=>{if(n===-1)answer.pop();else answer.push(pool[n]);draw()}
 window.deliverOrder=()=>done(answer.join(' ')===steps);return draw()
 }
 if(shiftAgenda.has(i)||[1,6,9].includes(i)){
 let tasks=shiftAgenda.get(i)||{1:['开库','点货','交班'],6:['接机','审稿','入场'],9:['家访','送餐','回访']}[i]
 let order=[0,1,2].sort(()=>Math.random()-.5),ans=[]
 function scheduleDay(){modal(j[0]+' · 排班','<p>三件事，按照约定时间从早到晚安排。</p><div class="ticket">'+(ans.map(n=>tasks[n]).join(' → ')||'等待安排')+'</div><p></p>'+tasks.map((k,n)=>opt(k,clock((j[3]+order[n]*2)*60+15),'pickTask('+n+')',ans.includes(n))).join('')+btn('重新排','pickTask(-1)')+btn('提交排班','sendPlan()','primary',ans.length!==3),true)}
 window.pickTask=n=>{if(n<0)ans=[];else ans.push(n);scheduleDay()}
 window.sendPlan=()=>done(ans.every((n,k)=>order[n]===k));return scheduleDay()
 }
 if(auditJobs.has(i)||[3,7,11].includes(i)){
 let bad=Math.floor(Math.random()*6),val=10+Math.floor(Math.random()*70)
 modal(j[0]+' · '+j[10],'<p>允许误差 ±2，请找出唯一超出范围的数据。</p><div class="ticket">基准值 '+val+'</div><p></p><div class="grid">'+Array.from({length:6},(_,n)=>btn('0'+(n+1)+'　'+(val+(n===bad?date+3:Math.floor(Math.random()*5)-2)),'checkRow('+n+')')).join('')+'</div>',true)
 window.checkRow=n=>done(n===bad);return
 }
 timing(j[10],done)
}
refs.push(['杨浦时报 · 上海地铁新旧票价','https://yptimes.shyp.gov.cn/resfile/2026-12-01/06/ypsb-20261201-006.pdf#page=1'])
function stylesForGender(){return gender==='女'?[1,4,6,9,12,16]:[0,2,3,5,7,8,10,11,14]}
function selectGender(n){
 gender=n?'女':'男'
 if(!stylesForGender().includes(look))look=stylesForGender()[0]
 chooseLook()
}
function resumeCharacter(a){
 if(a.gender==='女'||a.gender==='男')return play(a)
 modal('补充角色资料','<p>请选择'+a.name+'的性别。保留现有造型、履历、余额和关系。</p><div class="grid">'+btn('男','finishGender(0)')+btn('女','finishGender(1)')+'</div>')
 window.finishGender=n=>{a.gender=n?'女':'男';play(a)}
}
