'use strict';
// Fictional quotations have no connection to real companies or trading data.
const quotes=[
 ['鸭鸭股份','+99.99%'],['韭菜科技','-44.44%'],['摸鱼集团','+8.88%'],
 ['加班实业','-99.00%'],['躺平能源','+66.66%'],['画饼传媒','-25.00%'],
 ['暴富银行','+88.88%'],['奶茶控股','-5.20%'],['咸鱼翻身','+250%']
];
let mouseRX=0,mouseRY=0;
function ticker(s,bottom) {
  const h=wide?47:36;
  group(0,H-bottom-h*s,0,s);
  const width=W/s;
  box(-1,0,width+2,h+bottom/s+2,0,'#061630');
  line(0,0,width,0,white,2);
  const step=wide?224:167;
  const f=wide?20:15,offset=reduced?0:now*(wide?33:22);
  const start=floor(offset/step);
  for(let i=start; i<=start+1+width/step; i++){
    const [name,v]=quotes[i%quotes.length], x=i*step-offset+8;
    const up=v[0]==='+',col=up?'#ff5446':'#00edaf';
    label(name,x,h*.5,f,white,'left',0,ink,.005);
    const xx=x+4.55*f;
    poly([xx,h/2+(up?-.32:.32)*f,xx-f*.3,h/2+(up?.2:-.2)*f,xx+f*.3,h/2+(up?.2:-.2)*f],col);
    label(v,xx+f*.48,h/2,f,col,'left',0,ink,.02);
    line(x+step-19,h*.31,x+step-19,h*.69,'#495776',1.2);
  }
  const tag=wide?160:106;
  poly([-1,1,tag+12,1,tag-3,h+2,-1,h+2],yellow);
  icon('arrow',tag*.18,h*.51,f*1.25);
  label('鸭市快讯',tag*.61,h*.5,f,ink);
  restore();
}
function bestBar(x,y,s){
  group(x,y,0,s);
  const n=high?money(high):'—';
  const bw=high?max(141,107+n.length*10):142;
  box(0,-18,bw,40,20,ink,ink,2);
  box(0,-20,bw,40,20,'#0c204b',white,2);
  icon('cup',23,0,29);
  label('最高资产',44,0,14,white,'left',0,ink,.01);
  label(n,bw-14,0,18,yellow,'right');
  restore();
}
function floats(t,s,front) {
  const list=wide?
  [[.041,.59,37,1,.33],[.45,.13,31,0,.6],[.58,.255,49,1,-.45],[.921,.22,28,0,-.4],
   [.946,.73,64,1,-.6],[.09,.16,23,0,-.55],[.45,.817,35,0,.39],[.321,.877,43,1,.15],
   [.574,.57,16,0,.55],[.79,.853,28,0,-.35],[1.003,.405,58,0,.45],[-.004,.795,66,0,-.46]]:
  [[.049,.335,27,1,.54],[.916,.353,21,0,-.55],[.865,.676,35,1,-.4],[.051,.691,19,0,.5],
   [.817,.421,9,0,.12],[.131,.436,13,0,-.54],[.995,.52,25,0,-.5],[-.02,.505,34,0,.7]];
  list.forEach(([u,v,r,n,rot],i)=>{
    if((i>=list.length-2)!==front)return;
    const k=r*s, x=W*u+s*(6*sin(i*73+t)+mouseRX*r*.25),y=H*v+s*(9*sin(i*13+t*1.3)+mouseRY*r*.23);
    rot+=.13*sin(t*1.7+i*7);
    if(n)bill(x,y,k*2,rot,i%2===0);
    else coin(x,y,k,rot,.72+.17*cos(t*1.5+i*8));
    if(i%3===0)shine(x+.54*k,y-.57*k,k*(.32+.12*sin(t*4+i)));
  });
}
function instructions(x,y,s) {
  group(x,y,0,s);
  icon('touch',-99,0,24);
  label('按住买入',-46,0,20,white,'center',2.9,ink,.035);
  label('·',0,-1,24,yellow,'center',2,ink,.05);
  label('松开卖出',48,0,20,white,'center',2.9,ink,.035);
  restore();
}
function home() {
  const t=reduced?0:now;
  const s=S, h=H-T-B-(wide?47:36)*s, m=T+h*.51;
  backdrop();
  const hx=wide?W*.723:W*.51, hy=wide?m+h*.037:T+h*.569;
  rays(hx,hy,wide?156:105,.75,t*.58);
  floats(t,s,false);
  const hw=wide?min(W*.49,h*.923):min(h*.44,W*.922);
  group(hx+s*(4*sin(1.72*t)+mouseRX*10),hy+s*(5*cos(1.72*t)+mouseRY*9),.028*sin(t*1.72));
  img('hero',0,0,hw);
  restore();
  floats(t,s,true);
  const lx=wide?W*.276:W/2, ly=wide?m-h*.14:T+h*.195;
  const lw=wide?min(W*.475,660*s):min(W*.85,h*.505);
  group(lx,ly+sin(t*2)*2*s,-.033);
  img('logo',0,0,lw);
  restore();
  const ty=wide?ly+lw*.245+12*s:ly+lw*.216+14*s;
  const fs=wide?min(1.4,lw/s/390):min(1,lw/s/300,challenge?W/s/377:1);
  group(lx,ty,-.042,s*fs);
  const text=challenge?'好友挑战  ·  '+money(challenge.score)+' 元':'30 秒，1 万变 10 万！';
  const tw=challenge?295:224;
  poly([-tw/2-11,-18,tw/2+12,-18,tw/2-1,19,-tw/2-19,19],ink);
  for(let j=0;j<2;j++){
    const x=tw/2+18+8*j;
    poly([x,-18,x+5,-18,x-9,19,x-14,19],yellow);
    poly([-x,-18,-x-5,-18,-x-15,19,-x-10,19],white);
  }
  if(challenge)label(text,0,0,23,yellow,'center',0,ink,.045,tw-8);
  else {
    label('30',-88,0,30,yellow);label('秒，',-53,0,23);
    label('1',-25,-1,28,yellow);label('万变',4,0,23);
    label('10',43,-1,30,yellow);label('万！',82,0,23);
  }
  restore();
  const yy=wide?max(ty+94*s, T+h*.716):T+h*.839;
  const bs=wide?1.19*s:s;
  button('start',challenge?'迎接挑战':'立即开盘','play',lx,yy,250*bs,65*bs,{main:true,rotate:-.022});
  instructions(lx,yy+66*bs,bs);
  const topScale=wide?1.17*s:s;
  const top=T+(wide?47:37)*s;
  bestBar(L+(wide?29:15)*s,top,topScale);
  orb('sound',muted?'开启声音':'关闭声音',muted?'mute':'sound',W-R-(wide?119:91)*s,top,40*topScale);
  orb('help','怎么玩','help',W-R-(wide?54:36)*s,top,40*topScale);
  ticker(s,B);
}
function helpPage(paused=false){
  box(0,0,W,H,0,'#020c32bc');
  const s=min((W-26)/354,(H-T-B-22)/(paused?341:448),1.42), x=W/2,y=(H+T-B)/2;
  const h=paused?311:417;
  group(x,y,0,s);
  box(-171,-h/2+7,342,h,23,ink,ink,5);
  box(-171,-h/2,342,h,23,'#fffcea',ink,5);
  box(-110,-h/2-11,220,57,15,yellow,ink,4);
  label(paused?'暂停交易':'交易指南',0,-h/2+17,32,ink);
  if(paused){
    label('行情已冻结',0,-68,24,ink);
    label(replay?'本局回放已暂停':game.open?'按住继续交易保留持仓，松开卖出':'本金安全，慢慢来。',0,-33,17,'#405480','center',0,ink,.01,298);
    button(null,'继续交易','play',0,37,245,61,{});
    button(null,'返回首页','home',0,111,183,41,{gold:false});
  }else{
    const steps=[
      ['idle','本金 1 万，目标 10 万','30 秒收盘，持仓自动卖出。'],
      ['hero','按住买入，松开卖出','全仓交易。空仓时资产不变。'],
      ['fall','快讯提前 0.65 秒播报','看涨按住，看跌松手！']
    ];
    steps.forEach(([art,a,b],i)=>{
      const yy=-110+i*86;
      img(art,-116,yy,65);
      label(a,-70,yy-13,22,ink,'left',0,ink,.045,217);
      label(b,-70,yy+14,16,'#345179','left',0,ink,.01,223);
      if(i<2)line(-143,yy+42,143,yy+42,'#d6d5c7',1.5);
    });
    label('全屏按住或按空格键  ·  纯属虚构',0,116,15,'#647087');
    button(null,'知道了','play',0,164,212,51);
  }
  restore();
  if(paused){
    hot('resume','继续交易',x,y+37*s,245*s,61*s);
    hot('quit','放弃本局并返回首页',x,y+111*s,183*s,41*s);
  }else hot('dismiss','知道了',x,y+164*s,212*s,51*s);
}
