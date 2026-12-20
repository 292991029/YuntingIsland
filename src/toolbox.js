/* 日常值班用具。prop 是手艺/物件来源。art 是今天从库里实际拿上云台的道具。 */
(() => {
'use strict';
const S=globalThis.Silicon;
const extras={
  lantern:['夜航灯','给提灯添一滴灯油','把灯挂在高处试亮'],
  teapot:['热茶壶','架上刚烧好的水','倒出第一碗热饮'],
  map:['摊开的地图','压住图纸的四个角','标下今天的新发现'],
  starwheel:['观星盘','校正星盘的北方','把方才的星位描下来'],
  lily:['会发光的睡莲','用叶子遮住强光','等最后一片花瓣展开'],
  moonboat:['月亮纸船','沿着纸痕折起船舷','轻轻把纸船放下水'],
  bread:['圆面包','给面团扑上一层面粉','掰开热乎乎的面包'],
  egg:['果派','把刚摘的果子切成片','给果派撒上糖霜'],
  bell:['铜钟','把敲钟的木槌递过去','听一听回声有多长'],
  owl:['夜枭风筝','把翅尖的线系牢','比一比哪边的风更大'],
  mirror:['转光镜','擦去镜面上的灰','跟着亮斑转动镜子'],
  market:['晨市篷车','把支架立起来','试一试篷布挡不挡雨'],
  letter:['折纸信使','给信纸压好折痕','展开纸鸟的翅膀'],
  silkwheel:['彩线轴','挑出一根醒目的线','一起把放出的线收回来'],
  beam:['桥面木桁架','挑出结实的木料','敲紧接缝处的木楔'],
  seedbox:['种子盒','按叶形给种子分家','给小苗标上名字'],
  handbell:['船头铃','擦亮黄铜的铃口','试一下清脆的高音'],
  stamp:['木刻印章','在软木上刻出凹槽','给刚刻好的印章蘸墨'],
  aquarium:['小鱼缸','舀一勺干净的水','放回游得最慢的小鱼'],
  harp:['竖琴','给琴弦重新定音','弹完最后一个和弦'],
  dragon:['灯影小兽','搭好灯影小兽的关节','让小兽甩一甩长尾巴'],
  chequer:['终点旗','把发令旗举起来','让每辆车都越过终点'],
  pot:['泥巴花盆','把盆底的土松一松','添一瓢干净的雨水'],
  ballooncar:['飞行灯笼','给提篮加上配重','放开绳子试一次升空'],
  easel:['画架','把画布绷紧','退两步看看画面'],
  lunch:['双层饭盒','把刚烤好的点心装进盒里','给晚到的人留一小份'],
  drumline:['木排琴','排好长短不同的木片','轮流敲出一小段旋律'],
  bottles:['漂流瓶','卷起防水的信纸','把软木塞稳稳按紧']
};
// 对应六个时段的 16 个题目。可选道具均能完成同一件事。
const options=[
  ['starwheel','handbell','letter','lantern','mirror','bottles','moonboat','bread','dragon','lantern','lily','harp','stamp','owl','starwheel','teapot'],
  ['bottles','bread','bell','lunch','pot','silkwheel','mirror','drumline','starwheel','map','letter','silkwheel','mirror','bread','market','ballooncar'],
  ['beam','mirror','stamp','map','seedbox','market','silkwheel','map','aquarium','moonboat','beam','mirror','bread','chequer','map','drumline'],
  ['lunch','dragon','moonboat','chequer','lunch','mirror','pot','letter','dragon','bread','easel','drumline','owl','easel','aquarium','silkwheel'],
  ['silkwheel','handbell','ballooncar','lunch','chequer','bell','stamp','dragon','dragon','seedbox','harp','market','moonboat','mirror','egg','bottles'],
  ['dragon','starwheel','lantern','lantern','harp','letter','dragon','aquarium','mirror','teapot','moonboat','teapot','stamp','handbell','lily','chequer']
];
// 工具被另一班拿走时，换成这件事真正用得上的第三件东西。
const spare=[
 ['map','lantern','moonboat','map','starwheel','lily','pond','lunch','puppet','ballooncar','pot','chime','easel','silkwheel','map','lunch'],
 ['pot','honey','handbell','teapot','seedbox','owl','prism','bell','map','starwheel','bottles','moonboat','lily','egg','beam','lantern'],
 ['cart','prism','easel','easel','pot','lunch','owl','easel','bottles','silkwheel','drumline','scope','lunch','beam','starwheel','harp'],
 ['teapot','theatre','scope','beam','bread','sun','seedbox','bottles','puppet','egg','mirror','harp','silkwheel','book','bottles','beam'],
 ['owl','moonboat','lantern','teapot','cart','drumline','book','theatre','puppet','pot','drumline','crane','boat','prism','bread','letter'],
 ['puppet','map','ballooncar','theatre','drumline','bottles','theatre','mirror','lantern','lunch','scope','lunch','book','lantern','pot','beam']
];
const nextUses=[
 ['seedbox','把第一批向光的种子分装好'],['mirror','借出万花筒里最亮的一面镜子'],['dragon','教新演员接手巨人的尾巴'],
 ['lunch','把自动送来的点心分成两份'],['egg','试试果派能不能敲响报时铃'],['beam','替新桥试一根更长的横梁'],
 ['easel','给读者写的新结尾画插图'],['bottles','捞起兜了好几圈的回信'],['stamp','给远行归来的小dot补刻脚印'],
 ['map','在新航图上画出瀑布背面'],['silkwheel','把沾过晨露的线绕成一卷'],['starwheel','把云鲸出没的时辰标在星盘上'],
 ['harp','给风琴配一段更轻的和弦'],['drumline','把抬梁的节拍写成一首歌'],['handbell','给刚靠岸的船补一只引路铃'],
 ['ballooncar','把彩灯的提篮加宽一人份'],['dragon','把两张旧面具拼成小怪兽'],['chequer','给最后一名也竖起一面旗'],
 ['pot','把倒着长的菜苗移进小盆'],['teapot','为新来的邻居煮一壶花蜜茶'],['aquarium','给蓄水池里的小鱼也修个家']
];
function equip(w){
  const t=w.town,items=t.hours,dayUsed=new Set(),seen=t.last.slice(0,14);
  for(const u of items){
    u.art=u.prop;
    if(u.kind==='watch')continue;
    if(u.kind==='reuse'){
      const item=t.shelves[u.site],trip=t.customs.history.find(i=>i.idea===item.idea&&i.origin===item.day&&i.day<w.day);
      if(item.idea===t.arc.idea){
        const [art,title]=nextUses[item.idea];
        u.art=art;u.title=title;
        u.why='新图纸还在试，先用第 '+item.day+' 日留下的那一件。';
      }else if(trip&&item.uses>=3&&item.uses%2===0){
        const [art,title]=nextUses[item.idea];
        u.art=art;u.title=title;
        u.why='第 '+trip.day+' 日的「'+S.parades[trip.kind].name+'」之后，邻居又想到了「'+S.ideas[item.idea].name+'」的新用途。';
        u.after=trip.day;
      }
    }
    dayUsed.add(u.art);
  }
  const watch=items.filter(u=>u.kind==='watch'),owners=new Map(),variants=new Map();
  for(const u of watch){
    const i=Number(u.code.slice(5)),alt=options[Math.floor(i/16)][i%16];
    const third=spare[Math.floor(i/16)][i%16];
    const scores=[alt,u.prop,third].map((k,j)=>{
      let n=[0,5,19][j];
      for(let d=0;d<seen.length;d++){
        const before=seen[d].art;
        if(!before)continue;
        if(before[u.hour]===k)n+=d<7?160:60;
        if(d<7&&(before[(u.hour+23)%24]===k||before[(u.hour+1)%24]===k))n+=10;
      }
      return [k,n];
    });
    variants.set(u,scores.sort((a,b)=>a[1]-b[1]).map(([k])=>k));
  }
  // 一件工具只能先摆在一个地方。另一班也想用时，看看能不能换一件合用的。
  function fit(u,visited){
    const choices=variants.get(u).filter(k=>!dayUsed.has(k)&&!visited.has(k));
    for(const k of choices)if(!owners.has(k)){owners.set(k,u);u.art=k;return true}
    for(const k of choices){
      visited.add(k);
      if(fit(owners.get(k),visited)){owners.set(k,u);u.art=k;return true}
    }
    return false;
  }
  const failures=[];
  for(const u of watch)if(!fit(u,new Set()))failures.push(u);
  for(const u of failures){
    const list=variants.get(u);u.art=list.find(a=>items[u.hour-1]?.art!==a&&items[u.hour+1]?.art!==a)??list[0];
  }
}
Object.assign(S,{extras,equip,nextUses});
})();
