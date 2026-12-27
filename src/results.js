'use strict';
let record=false;
function receipt(s,x,y,poster=false) {
  const {name,remark,art,v,n,wins,peak,longest,ok}=summary;
  group(x,y,0,s);
  const h=poster?576:477;
  box(-172,-5,344,h+10,19,ink,ink,4);
  box(-172,-10,344,h+10,19,'#fffdf1',ink,4);
  c.save();
  c.clip();
  // The illustration on the receipt changes with the player's closing balance.
  const col=v<10000?'#1da598':'#0c5adf';
  box(-172,-10,344,210,0,grad(-10,190,col,v>=10000?'#29dfff':'#95f6d7'));
  for(let i=0;i<15;i++) {
    const a=i*TAU/15;
    poly([0,116,400*cos(a),116+400*sin(a),400*cos(a+.135),116+400*sin(a+.135)],'#ffffff29');
  }
  poly([-180,169,180,142,180,204,-180,204],'#fffdf1');
  line(-180,169,180,142,ink,3);
  restore();
  coin(-114,93,15,-.28);coin(126,113,11,.38);
  shine(104,68,15);shine(-78,39,12);
  const bob=poster||reduced?0:3*sin(now*3);
  img(art,0,86+bob,art==='hero'?194:162);
  if(poster)img('logo',-115,22,96);
  else label('收盘战报',-150,17,17,white,'left',1.2,ink,.04);
  const flag=challenge?challengeWon?'挑战成功':'挑战失败':ok?'目标达成':record&&v>10000?'新纪录':v>=10000?'盈利':'亏损';
  group(109,25,.125);
  box(-49,-16,98,32,6,yellow,ink,2.5);
  label(flag,0,0,18,ink);
  restore();
  group(0,166,-.064);
  label(name,0,4,43,ink,'center',4.5);
  label(name,0,0,43,yellow,'center',4.2,ink,.055,300);
  restore();
  label(remark,0,216,18,ink,'center',0,ink,.019,310);
  line(-145,237,145,237,'#cbcabc',1);
  const pct=((v-10000)/100).toFixed(2);
  label('收盘总资产',-146,259,17,'#495878','left');
  const diff=v>=10000?'#ea2e29':'#008862';
  label((v>=10000?'+':'')+pct+'%',145,259,20,diff,'right');
  label('¥'+money(v),0,304,56,ink,'center',0,ink,.05,310);
  box(-149,346,298,67,10,'#ecece1');
  for (const i of [-1,1]) line(49*i,358,49*i,401,'#cccec3',1.5);
  [['盈利 / 总笔数',wins+' / '+n],['最高连赚',longest+' 笔'],['资产峰值',money(peak)]].forEach(([a,b],i)=>{
    const xx=(i-1)*99;
    label(a,xx,364,14,'#505a73','center',0,ink,.012);
    label(b,xx,391,22,ink,'center',0,ink,.03,88);
  });
  c.setLineDash([6,4]);line(-155,432,155,432,'#c2c3b4',1.6);c.setLineDash([]);
  for(const x of [-172,172])circ(x,432,8,ink);
  if(poster) {
    box(-150,446,112,112,8,white,ink,1.5);img('scan',-94,502,108);
    label('30 秒，你能翻几倍？',62,477,21,ink,'center',0,ink,.045,177);
    label('扫码挑战  ·  虚拟交易',61,512,17,'#1560ba');
    label('炒股鸭   /   '+summary.seed.toString(36).toUpperCase(),61,539,13,'#525e7b');
  }else{
    const msg=challenge?'好友收盘  ¥'+money(challenge.score):'本金  ¥10,000     /     目标  ¥100,000';
    label(msg,0,453,16,'#505b78','center',0,ink,.016);
  }
  restore();
}
function results() {
  backdrop();
  box(0,0,W,H,0,'#00246660');
  const age=now-originTime;
  const s=min((W-L-R)/390,(H-T-B)/732,1.58), x=W*.5, top=(H+T-B-726*s)/2;
  const t=reduced?1:clamp(age/.4);
  const z=1+2.702*(t-1)**3+1.702*(t-1)**2;
  if(!reduced)rays(W/2,H/2,80,.63,now*.5);
  for(let i=0;i<30;i++){
    let a=(i*.63+(reduced?0:age*.155))%1;
    let xx=W*((i*.3834)%1)+10*sin(a*TAU+i);
    if(i%3===1)coin(xx,H*a,(9+(i%9))*s,i+a*6,.78);
    else bill(xx,H*a,(24+i%12)*s,i+a*3);
  }
  orb('quit','返回首页','home',x-146*s,top+34*s,40*s);
  img('logo',x,top+31*s,149*s);
  orb('replay','回放本局','play',x+146*s,top+34*s,40*s);
  receipt(s*z,x,top+318*s-238*s*z);
  const yy=top+600*s;
  button('save','保存战报','download',x-87*s,yy,161*s,48*s,{gold:false,size:21*s});
  button('share','挑战好友','share',x+87*s,yy,161*s,48*s,{gold:false,size:21*s});
  button('again',challenge?'再战好友':'再来一局','retry',x,top+676*s,274*s,57*s,{main:true});
}
function poster() {
  const old=c,card=document.createElement('canvas');
  card.width=1080;card.height=1728;
  c=card.getContext('2d');c.lineJoin=c.lineCap='round';
  c.scale(2.7,2.7);
  c.drawImage(A.sky,-369,0,1138,640);
  box(0,0,400,640,0,'#0054c35c');
  receipt(1,200,38,true);
  c=old;
  return card.toDataURL('image/png');
}
const report=document.getElementById('report');
function showPoster(){
  try{report.querySelector('img').src=poster()}
  catch{
    note('请从网页版或单文件版保存');
    return;
  }
  report.hidden=false;
  document.getElementById('dismiss').focus({preventScroll:true});
}
document.getElementById('dismiss').onclick=()=>{report.hidden=true;};
document.getElementById('save').onclick=()=>{
  const a=document.createElement('a');
  a.download='炒股鸭-'+summary.name+'-'+summary.v+'.png';
  a.href=report.querySelector('img').src;
  a.click();
};
async function share(){
  const href=url+'#'+summary.seed.toString(36)+'.'+summary.v;
  const text='我在《炒股鸭》30 秒把 1 万变成了 '+money(summary.v)+' 元。这局行情，换你来！';
  try{
    if(navigator.share) await navigator.share({title:'炒股鸭 · 同局挑战',text,url:href});
    else{
      if(!navigator.clipboard)throw new Error();
      await navigator.clipboard.writeText(text+' '+href);
      note('已复制同局挑战链接');
    }
  }catch(e){
    if(e.name!=='AbortError')window.prompt('复制同局挑战链接',href);
  }
}
