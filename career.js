skills.push('体能','统筹')
const degrees=['初中','高中 / 中专','大专','本科','硕士']
const offices=[
 ['衡山路咖啡馆',121.447,31.205,0,0,4,1],
 ['南京西路买手店',121.459,31.229,1,0,5,1],
 ['四川北路影棚',121.483,31.258,1,1,4,2],
 ['张江软件园',121.601,31.206,3,6,5,3],
 ['豫园老饭店',121.492,31.227,0,0,4,0],
 ['中山公园创意社',121.416,31.219,2,3,0,2],
 ['国家会展中心',121.3,31.19,3,4,5,3],
 ['陆家嘴金融中心',121.504,31.239,3,6,5,2],
 ['徐家汇花房',121.437,31.195,0,1,1,1],
 ['五角场社区中心',121.514,31.301,2,2,5,2],
 ['漕河泾后期棚',121.398,31.17,2,3,2,2],
 ['临港装备厂',121.881,30.897,2,6,4,3],
 ['嘉定汽车城',121.16,31.29,1,1,2,1],
 ['松江大学城',121.226,31.053,2,2,0,2],
 ['吴淞码头',121.496,31.38,0,0,5,0],
 ['朱家角游客中心',121.054,31.113,1,2,1,1],
 ['南桥配送站',121.465,30.92,0,0,4,1],
 ['金山城市沙滩',121.35,30.72,1,2,0,2],
 ['莘庄物流园',121.386,31.112,1,2,4,2],
 ['桃浦广告社',121.355,31.283,2,4,0,2],
 ['浦东机场货站',121.801,31.15,1,3,5,2],
 ['崇明东滩观测站',121.91,31.516,3,5,4,3]]
jobs.push(
 ['装配工','嘉定',0,10,7,263,4,2,'螺丝拧完有点松？','停线复核扭矩|多拧几圈就行','紧固零件','装配组长'],
 ['图书管理员','松江',0,10,6,247,5,2,'书还了，读者还在欠费？','核还书流水|再收一遍','归架','馆员主管'],
 ['理货员','宝山',0,11,6,216,4,0,'两箱标签花了？','隔离再核货单|按颜色归堆','分拣','领班'],
 ['古镇讲解员','青浦',0,11,6,274,0,2,'桥上游客堵住了？','下桥再讲典故|站在桥头继续讲','集合点名','带队经理'],
 ['配货员','奉贤',0,11,7,228,5,0,'冷藏货到了先干啥？','测温入冷库|等齐再拆','分装','站长'],
 ['沙滩巡护员','金山',0,11,6,302,4,3,'有游客走到警戒线外？','通知救援岗并劝返|等他拍完照','巡线','巡护队长'],
 ['仓配调度','闵行',0,10,7,289,5,2,'一辆车临时抛锚？','拆单调邻车|先点已出库','派车','物流主管'],
 ['插画师','普陀',0,10,7,326,1,3,'印刷色和屏幕不一样？','先打样校色|把屏幕调亮','校色','主美'],
 ['货运专员','浦东',0,11,7,324,4,2,'托盘实重和单据不符？','复磅并记下差额|按单据放行','过磅','货站主管'],
 ['生态调查员','崇明',0,12,6,435,2,3,'同一群鸟飞了回来？','比对脚环编号|累计两次','望远镜对焦','站长'])
function startingCash(edu,months,bonus){
 let base=[1800,2300,3000,3800,4800][edu]
 let saved=months*[50,70,90,115,150][edu]
 return base+saved+Math.floor((base+saved)*bonus/10000)*100
}
function roll(){
 let rand=n=>Math.floor(Math.random()*n)
 let edu=rand(5),exp=rand(5)?rand(61):0,bonus=rand(21)
 return {...personalRoll(),edu,exp,money:startingCash(edu,exp,bonus),skill:skills.map(()=>rand(5))}
}
function resume(a){
 let ring=(n,r)=>{let u=n*Math.PI/3;return [154+Math.sin(u)*r,87-Math.cos(u)*r]}
 let plot=f=>skills.map((_,n)=>ring(n,f(n)).join(',')).join(' ')
 return '<div class="cv"><b>'+degrees[a.edu]+'　·　'+historyText(a.exp)+'</b><strong>存款 '+cash(a.money)+'</strong></div><small>身高 '+a.height+' cm　·　颜值 '+a.looks+'/100</small><svg viewBox="0 0 308 174" style="width:100%;height:165px" role="img" aria-label="能力六维图">'+[12,24,36,48,60].map(r=>'<polygon points="'+plot(()=>r)+'" fill="none" stroke="#b5c9bd"/>').join('')+'<polygon points="'+plot(n=>Math.min(5,a.skill[n])*12)+'" stroke="#137a71" fill="#20a88865" stroke-width="2"/>'+skills.map((k,n)=>{let [x,y]=ring(n,75);return '<text text-anchor="middle" x="'+(x+(x>160?26:x<150?-26:0))+'" y="'+(y+5)+'" fill="#154841" font-size="13">'+k+' '+a.skill[n]+'</text>'}).join('')+'</svg>'
}
let draft
function reroll(){draft=roll();$('cv').innerHTML=resume(draft)+'<small>当前符合 '+jobs.filter((j,i)=>!missing(i,draft).length).length+' 个岗位 · 六维图外圈为 5 级<br>起步金与学历、工作月数有关，另有 0–20% 额外积蓄</small>'}
function missing(i,a=S){
 let [, , ,edu,exp,k,v]=offices[i],j=jobs[i]
 return [a.edu<edu?'学历需'+degrees[edu]:'',a.exp<exp?'还差 '+historyText(exp-a.exp)+'经验':'',...[ [j[6],j[7]],[k,v] ].map(([n,m])=>a.skill[n]<m?skills[n]+'差 '+(m-a.skill[n])+' 级':'')].filter(Boolean)
}
function diploma(){
 if(S.edu>=4||once('study')||!pay(120,'进修'))return
 S.edu++;mark('study');advance(180,-15);closeBox();notify('完成进修 · '+degrees[S.edu])
}
function board(){
 let ids=jobs.map((_,i)=>i).sort((a,b)=>missing(a).length-missing(b).length)
 modal('沪上招聘 · '+ids.length+' 岗','<p>'+degrees[S.edu]+' · '+historyText(S.exp)+'　可面试 '+ids.filter(i=>!missing(i).length).length+' 岗</p><small>按缺少条件排序 · 在职按年月累计经验</small>'+ids.map(i=>{let j=jobs[i];return opt(j[0]+' · '+j[1]+'　'+wage(i),offices[i][0]+' · '+j[3]+':00　'+(i===S.job?'在职':missing(i).join('、')||'可面试'),'post('+i+')')}).join(''))
}
function post(i){
 let j=jobs[i],[name,,,edu,exp,k,v]=offices[i],lack=missing(i)
 modal(j[0]+' · '+j[1],'<p>'+name+'　'+j[3]+':00 – '+(j[3]+j[4])+':00　'+wage(i)+'</p><div class="ticket">'+(edu?degrees[edu]+'及以上':'学历不限')+' · '+(exp?historyText(exp)+'经验':'经验不限')+'<br>'+skills[j[6]]+' ≥ '+j[7]+'　'+skills[k]+' ≥ '+v+'<br><b>'+(lack.join('、')||'符合要求')+'</b></div><p>从当前位置出发 · '+distance(j)+' 公里</p>'+
 (S.job===i?opt('工作台','查看今天的班次','workUI()'):lack.length?opt('去市民夜校','进修学历或练习六维能力','go(5)')+opt('咖啡馆零工','积累工作经验','go(3)'):opt(once('ask'+i)?'明天再来':'投递简历 · 约面试','18:00 前抵达现场','commute('+i+',true)',once('ask'+i)))+
 opt('地图上查看',name,'mapUI('+(i+1)+')')+opt('更多职位','保留原合同至签约','board()'))
}

// East and south Pudong. Append only, so existing employment and housing ids stay valid.
offices.push(
 ['高行老街面馆',121.612,31.293,0,0,4,1],
 ['金桥智造园',121.619,31.253,2,12,5,2],
 ['曹路文化馆',121.674,31.272,1,3,0,2],
 ['三林非遗馆',121.516,31.144,1,3,1,1],
 ['周浦商场',121.581,31.114,0,0,4,0],
 ['浦江郊野公园',121.51,31.077,1,6,3,1])
jobs.push(
 ['面点学徒','高行',0,9,6,192,3,0,'早高峰要出三十碗面，先做什么？','分份备浇头，来单再下面|一次煮完放着','捞面','面档师傅'],
 ['质检员','金桥',0,10,8,336,2,2,'首件尺寸超了公差，流水线还在走？','暂停并隔离同批工件|等下班再报','校验零件','质量主管'],
 ['舞台助理','曹路',0,11,7,239,5,1,'开场前无线麦断断续续？','换备用麦并试音|先把音量推到底','跟灯','舞台监督'],
 ['竹扎工','三林',0,9,7,255,3,2,'龙头一边沉一边轻，怎么调？','先校骨架重心再裱糊|多糊几层纸盖住','扎龙骨','工坊师傅'],
 ['商场导购','周浦',0,10,7,209,0,0,'顾客拿错了试穿的尺码？','先问松紧再拿两码试穿|催他赶紧结账','整理货架','柜组长'],
 ['园艺工','浦江镇',0,9,7,260,4,2,'新栽的花苗蔫了，土还是湿的？','查排水和根系|直接再浇一遍','修枝','园艺主管'])
