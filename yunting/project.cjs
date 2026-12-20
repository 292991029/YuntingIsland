const {catalog}=require('./build.cjs');
let n=0;
const combo=(text,value,labels,first=0)=>({text,order:++n,type:'combo',value:String(value),options:labels.map((label,i)=>({label,value:String(first+i)}))});
const slide=(text,value,min,max)=>({text,order:++n,type:'slider',value,min,max,precision:0});
const names=catalog.households.map(({owner,home,pet},i)=>home.title+' · '+owner.id+([' / Codex',' / Claude Code',' / Gemini CLI'][i]||''));
const properties={
 schemecolor:{order:0,text:'ui_browse_properties_scheme_color',type:'color',value:'0.065 0.14 0.28'},
 anchor:combo('构图',0,['图标留在左边','小岛居中','图标留在右边']),
 size:slide('小岛大小（%）',100,55,107),
 offset:slide('水平偏移（%）',0,-25,25),
 motion:combo('环境动作',1,['静帧换班','轻柔','慢一点']),
 dim:slide('压暗（%）',8,0,46),
 light:combo('光照',0,['跟着岛上时间','白昼','星夜']),
 caption:combo('桌面来信',0,['只留画面','保留最近一封信','看看眼下在做什么','这几天的新发明','门前特写与来信']),
 twins:combo('崖下双窗 · 不用文字',1,['收起','最近的回礼','最新来往',...catalog.households.map(h=>'只看'+h.pet.name+' · '+h.owner.id)]),
 pace:combo('时间',0,['跟随本地时钟','六倍走时','一倍走时','每小时看一段 · 192 秒一天','同一时刻看每天','定在这一刻']),
 length:slide('同刻试养每一天的秒数',12,6,90),
 offline:{order:++n,type:'bool',text:'按本地日期补算离开的日子',value:true},
 habit:combo('模拟习惯 · 次日起改变',0,['每八天换一种','建模与配乐','纯文本写作','IDE 编程','轻编辑器编程','网页查阅','游戏与冒险','配乐与剪辑','静置 · 自然生长','先建模后编程','先编程后建模','混合创作','只用 Blender'],-1),
 workshop:combo('模拟工坊',0,names),
 work:combo('工坊动作 · 不读真实应用',0,['按各户作息','模拟 App 在用','模拟 CLI 忙碌','装好小样','循环演示工作和收尾']),
 response:combo('夜空回信 · 等岛上发出问候时',0,['只看看','一颗星','两颗星','三颗星','四颗星','五颗星','六颗星']),
 rate:slide('绘制帧率上限',18,4,30)
};
module.exports={title:'小dot · 云汀岛十三户',type:'web',file:'index.html',preview:'preview.jpg',
 description:'十三户各养着自己的小dot。三座公共门厅的七位访客过桥、递东西，也替一张旧票照料花籽。全部使用本地模拟习惯，无声，无网络请求。原型视觉参考 ZipZipPipe，完整署名见随包说明。',
 general:{supportsaudioprocessing:false,properties}};
