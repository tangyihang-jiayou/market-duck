'use strict';
let effects=[],lastSide=1,activeSeed=1;
function pulse(e){
  effects.push(e);
  if(e.type==='buy')lastSide=1;
}
function marketScene() {
  const t=game.t, s=S, h=H-T-B, ready=phase==='ready',open=game.open;
  const price=game.price, value=game.value;
  const tickDist=game.tape.price(t-.28);
  const delta=log(price/tickDist);
  if(delta<-.032)lastSide=-1;
  else if(delta>.032)lastSide=1;
  if(open && phase==='play') DuckSound.wind(log(price/game.tape.price(max(0,t-.16)))*12);
  const down=open&&lastSide<0;
  const clock=reduced?0:phase==='play'?t:now;
  const mid=T+h*(wide?.582:.565);
  const chartHeight=h*(wide?.187:.205);
  const mapY=p=>mid-Math.tanh(log(p/100)*1.64)*chartHeight;
  const x=W*(wide?.661:.621), y=mapY(price);
  const px=x/(wide?7.15:5.35);
  const chartTop=T+h*.222, chartBase=T+h*.815;
  effects=effects.filter(e=>t-e.t<1.75);
  const hit=effects.findLast(e=>e.type==='sell'||e.type==='tier');
  const shock=hit&&!reduced?clamp(1-(t-hit.t)/.24):0;
  backdrop();
  box(0,0,W,H,0,grad(0,H,'#00113bef','#00469fc7','#041e67bb','#040c3bf5'));
  const charge=ready?0:clamp(abs(delta)*8);
  if(!reduced&&open){
    box(0,0,W,H,0,grad(chartTop,H,down?'#00ff7a00':'#ff002200',down?'#00e69e3c':'#ff393043'));
    rays(x,y-30*s,82,.3+charge*.55,t*(1+0.01));
  }
  // Pan the vertical grid in exact agreement with the tape.
  const step=(wide?1:.95)*px;
  for(let z=x-(t*px%step);z>-5;z-=step)line(z,0,z,H,'#dbf5ff26',1.3*s);
  for(let z=x-(t*px%step)+step;z<W;z+=step)line(z,0,z,H,'#dbf5ff26',1.3*s);
  for(let z=-5;z<=5;z++){
    const yy=mid+z*chartHeight/3;
    line(0,yy,W,yy,'#aff3ff26',1*s);
  }
  group(shock*s*3*sin(t*162),shock*s*4*cos(t*128));
  // A continuous intraday trace, with candles revealing the price range of each interval.
  const start=t-x/px-.04;
  const range=.20;
  for(let i=floor(start/range);i<=floor(t/range);i++){
    const from=i*range,end=min(t,from+range);
    const left=x-(t-from)*px, o=mapY(game.tape.price(from)),close=mapY(game.tape.price(end));
    let hi=max(o,close),lo=min(o,close);
    for(let at=from+.032;at<end;at+=.032){
      const val=mapY(game.tape.price(at));hi=max(val,hi);lo=min(val,lo);
    }
    const xx=left+px*(end-from)*.5, color=o>close?'#ff625fcc':'#00f3b7cf';
    const bw=max(2,px*(end-from)*.65);
    line(xx,lo-8*s,xx,hi+9*s,color,1.6*s);
    box(xx-bw/2,min(o,close),bw,max(2*s,abs(o-close)),.8*s,color);
  }
  const pts=[];
  for(let a=start;a<t;a+=.029)pts.push(x-(t-a)*px,mapY(game.tape.price(a)));
  pts.push(x,y);
  const positive=lastSide===1, trend=positive?'#ff4045':'#00eea5';
  const bottom=H+10;
  const area=grad(y,bottom,'#39ccff63','#06143429','#00174100');
  poly(pts.concat([x,bottom,-8,bottom]),area);
  poly(pts,null,'#001536aa',9*s);
  poly(pts,null,'#fffffff0',6.2*s);
  // Colour each stretch by its own direction. Past prices never flash on a reversal.
  for(let i=0;i<pts.length-2;){
    let k=i+2;
    const up=pts[k+1]<pts[i+1];
    while(k+2<pts.length&&(pts[k+3]<pts[k+1])===up)k+=2;
    poly(pts.slice(i,k+2),null,up?'#ff3845':'#00db91',3.6*s);
    i=k;
  }
  if(open){
    const yy=mapY(game.entry.price), entryX=x+(game.entry.t-t)*px;
    c.setLineDash([7*s,5*s]);line(0,yy,W,yy,yellow,1.7*s);c.setLineDash([]);
    const l=L+(wide?30:12)*s;
    box(l,yy-13*s,82*s,26*s,4*s,yellow,ink,1.6*s);
    label('买 '+game.entry.price.toFixed(2),l+41*s,yy,15*s,ink,'center',0,ink,.045,73*s);
    if(entryX>0)circ(entryX,yy,5*s,yellow,ink,2*s);
  }
  for(const d of game.trades.slice(-16)){
    if(d.t<start)continue;
    const xx=x+(d.t-t)*px, yy=mapY(d.price), k=d.profit>=0?-1:1;
    const color=k<0?'#ff323b':'#00bd7c';
    circ(xx,yy,4*s,white,ink,1.3*s);
    line(xx,yy+4*s*k,xx,yy+14*s*k,white,1.6*s);
    circ(xx,yy+24*s*k,11*s,color,white,1.5*s);
    label('卖',xx,yy+24*s*k,13*s);
  }
  // Current quote.
  const tagW=wide?112*s:77*s, tagH=wide?42*s:31*s;
  const tagX=W-R-tagW-(wide?24:9)*s;
  c.setLineDash([5*s,5*s]);
  line(x,y,tagX,y,white,1.6*s);c.setLineDash([]);
  poly([tagX,y-tagH/2,tagX+tagW,y-tagH/2,tagX+tagW,y+tagH/2,tagX,y+tagH/2,tagX-tagH*.28,y],positive?'#ee2735':'#008966',white,2*s);
  label(price.toFixed(2),tagX+tagW*.47,y,tagH*.69,white,'center',0,ink,.04,tagW*.86);
  if(!reduced)circ(x,y,(12+8*sin(t*9))*s,'#fffcff44');
  circ(x,y,7*s,trend,white,3*s);
  let sz=wide?min(W*.138,h*.195):min(W*.35,h*.185);
  if(!open)sz*=.85;
  if(ready)sz*=1.14;
  if(!reduced&&open)sz*=1+.09*charge+.14*clamp(1-(t-game.entry.t)/.18);
  const newsBottom=wide?T+h*.228+46*s:T+188*s;
  const wantedY=y-sz*(open?.535:.659)+s*4*sin(clock*4);
  const dy=max(wantedY,newsBottom+sz*.54);
  const dx=x-sz*(open?.11:.04)-min(sz*.45,(dy-wantedY)*.82);
  if(!reduced&&open){
    for(let i=0;i<10;i++) {
      let u=(t*1.57+i*.37)%1, xx=dx-sz*(.19+u*.96);
      let yy=dy+sz*(.13+(down?-.38:.4)*u+sin(i*7.5)*.24);
      if(i%3===0)shine(xx,yy,sz*.106*(1-u),yellow);
      else circ(xx,yy,sz*.095*(1-u),'#ffffffaa');
    }
  }
  group(dx,dy,open?clamp(-delta*.68,-.17,.17):sin(clock*3)*.041);
  img(!open?'idle':down?'fall':'hero',0,0,sz);
  restore();
  if(ready){
    group(dx,dy-sz*.77,-.07,s);
    box(-64,-17,128,34,13,white,ink,2.5);
    poly([-8,15,3,24,5,15],white);
    label('准备起飞！',0,0,21,ink);
    restore();
  }
  paintFX(t,x,y,dx,dy,s,h);
  restore();
  hud(h,s,ready);
  newsTape(h,s,ready);
  orderPad(h,s,ready);
}
function hud(h,s,ready){
  const l=L+(wide?36:18)*s, top=T+(wide?32:23)*s;
  const u=wide?s*1.34:s;
  const g=(game.value-10000)/100;
  coin(l+10*u,top+6*u,10*u,-.25);
  label('总资产',l+26*u,top+6*u,16*u,white,'left',0,ink,.023);
  const tick=round(g*10)/10;
  label((tick>0?'+':'')+tick.toFixed(1)+'%',l+82*u,top+6*u,16*u,g<0?'#50ffc1':'#ffd858','left');
  label('¥'+money(game.value),l-1*u,top+46*u,49*u,white,'left',2.4*u,ink,.032,203*u);
  const r=W-R-(wide?47:32)*s,cy=top+23*u;
  const time=30-game.t,alarm=time<=5, color=alarm?'#ff624c':yellow;
  const timerX=r-(wide?154:99)*u;
  group(timerX,cy,0,u);
  if(alarm&&!reduced){const p=1+sin(now*11)*.06;c.scale(p,p)}
  icon('timer',-17,0,22,color);
  label(time.toFixed(1),1,0,32,color,'left',1.7,ink,.055);
  restore();
  const onlyHome=ready||replay;
  orb(onlyHome?'quit':'pause',onlyHome?'返回首页':'暂停',onlyHome?'home':'pause',r,cy,39*u);
  if(wide)orb('sound',muted?'开启声音':'关闭声音',muted?'mute':'sound',r-51*u,cy,39*u);
  const q=clamp((game.value)/100000);
  const barW=wide?min(416*s,W*.34):W-L-R-37*s;
  const barL=wide?(W-barW)/2:l;
  const y=wide?top+51*u:top+81*s;
  box(barL,y-6*s,barW,12*s,8*s,'#001338',ink,2*s);
  if(q>0)box(barL+2*s,y-4*s,max(3*s,(barW-4*s)*q),8*s,4*s,grad(y-4*s,y+4*s,'#fff78a','#ffae00'));
  for(let i=1;i<10;i++)line(barL+barW*i*.1,y-4*s,barL+barW*i*.1,y+4*s,'#00052ebe',1.4*s);
  const tx=barL+barW;
  const target=q>=1?'已达成 10 万':'目标 10 万';
  if(wide){
    icon('cup',W/2-73*s,y-37*s,32*s);
    label(target,W/2+21*s,y-37*s,25*s,white);
  }else{
    box(tx-81*s,y-12*s,82*s,24*s,12*s,yellow,ink,2*s);
    label(target,tx-40*s,y,15*s,ink);
  }
}
function newsTape(h,s,ready){
  const v=game.headline, good=v.dir>0;
  const u=wide?1.34*s:s;
  const yy=wide?T+h*.217:T+152*s;
  const since=game.t-v.at;
  const pop=reduced||ready?1:1+.084*sin(clamp(since/.25)*PI);
  group(W/2,yy,0,u*pop);
  c.transform(1,0,-.08,1,0,0);
  const w=wide?443:min(352,(W-L-R)/u-26);
  const tag=wide?94:79;
  const a=-w/2;
  const col=good?'#ff2c34':'#00a973';
  box(a, -23,w,53,8,ink,ink,3);
  box(a, -26,w,51,8,white,ink,3);
  box(a, -26,tag,51,[8,0,0,8],col,ink,3);
  const progress=ready?0:clamp((v.start-game.t)/.65);
  if(progress>0)box(a+tag+3,20,(w-tag-10)*progress,4,2,col);
  c.transform(1,0,.08,1,0,0);
  const side=ready?'快讯':good?'看涨':'看跌';
  const sign=good?-1:1;
  const ix=a+tag*.195;
  poly([ix,sign*7,ix-7,-sign*5,ix+7,-sign*5],white);
  label(side,a+tag*.62,-1,23,white);
  label(ready?'鸭鸭股份即将开盘':v.title,tag/2,-1,wide?27:24,ink,'center',0,ink,.048,w-tag-22);
  restore();
}
function orderPad(h,s,ready){
  const open=game.open, change=game.change;
  const u=wide?1.16*s:s;
  const y=H-B-(wide?93:90)*s;
  const until=game.trades.at(-1);
  const w=wide?319:284;
  const yy=y-u*62;
  const txt=ready?'首次按住，开始 30 秒挑战':open?(change<0?'浮亏  ':'浮盈  ')+signed(change)+' 元':until?'空仓中   上笔 '+signed(until.profit)+' 元':'空仓中';
  label(txt,W/2,yy,20*u,ready?white:open?change<0?'#3cffb0':'#ffdf2c':white,'center',2.5*u,ink,.028,w*u);
  const pulse=ready&&!reduced?1+.022*sin(now*5):1;
  if(replay) {
    button(null,open?'回放中 · 持仓':'回放中 · 空仓',open?'arrow':'play',W/2,y,w*u,64*u,{gold:open});
  }else {
    button('trade',open?'松开卖出':'按住买入',open?'arrow':'touch',W/2,y,w*u*pulse,67*u*pulse,
      open?{main:true,pushed:true,fill:['#ff7363','#ff3934','#ee2136'],side:'#ac1232',fg:white}:{main:true});
  }
  const under=wide?'按住屏幕或空格买入，松开卖出':'按住屏幕买入，松开卖出';
  label(replay?'本局回放  ·  不计入纪录':under,W/2,y+u*60,15*u,'#e6f8ff','center',1.5*u,ink,.01);
  if(wide){
    const xx=L+42*s;
    label('鸭鸭股份',xx,y-15*s,26*s,white,'left',2*s);
    label('888888  ·  虚拟行情',xx,y+17*s,17*s,'#caf3ff','left',1.5*s,ink,.005);
    const tr=W-R-43*s;
    label('已卖出 '+game.trades.length+' 笔',tr,y-14*s,24*s,white,'right',2*s);
    label('最高连赚 '+game.longest+' 笔',tr,y+18*s,19*s,yellow,'right',2*s);
  }
}
function paintFX(t,x,y,dx,dy,s,h) {
  const u=wide?s*1.35:s;
  for(const e of effects) {
    const age=t-e.t;
    if(age<0)continue;
    if(e.type==='buy'&&age<.39&&!reduced){
      group(x,y);c.globalAlpha=1-age/.39;
      circ(0,0,(12+age*240)*u,null,yellow,4*u);
      restore();
    }
    if(e.type!=='sell'&&e.type!=='tier')continue;
    const tier=e.type==='tier',win=tier||e.trade.profit>=0;
    const p=clamp(age/(tier?1.4:.98));if(p>=1)continue;
    const ax=wide?W*.33:W*.28;
    const ay=T+h*(wide?.435:.368);
    if(!reduced) {
      const n=tier?32:12;
      for(let j=0;j<n;j++){
        const v=sin(j*432)*.32+.73, a=j*2.395;
        const xx=ax+cos(a)*u*v*p*(tier?365:150), yy=ay+u*(p*v*(sin(a)*175-141)+280*p*p);
        const r=(1-.87*p)*(9+6*sin(j*3.46))*u;
        if(win&&j%2===0)coin(xx,yy,r,a+p*4,.5+.34*sin(j+p*10));
        else if(win)shine(xx,yy,r*1.9,white,p*5);
        else bill(xx,yy,r*2.6,a+p*3);
      }
    }
    if(e!==effects.findLast(o=>o.type==='tier'||o.type==='sell'))continue;
    const scale=reduced?1:clamp(age*12,.2,1)*(1+.14*sin(min(p,.3)/.3*PI));
    const main=tier?e.multiple+' 倍！':(win?'+':'')+money(e.trade.profit);
    const sub=tier?e.multiple>=10?'股神附体！':'本金起飞！':!win?'割肉跑路！':e.streak>=2?e.streak+' 连赚！':e.trade.ratio>.3?'高位套现！':'落袋为安！';
    group(ax,ay-u*p*35,-.108,scale*u*(wide?1.05:.83));
    c.globalAlpha=clamp((1-p)*4);
    label(main,0,4,tier?53:43,ink,'center',4,ink,.055,214);
    label(main,0,0,tier?53:43,win?yellow:'#1bffaa','center',3.6,ink,.055,214);
    label(sub,0,42,23,white,'center',3.5);
    restore();
  }
}
