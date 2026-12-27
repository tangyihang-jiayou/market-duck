'use strict';
const stage = document.querySelector('#stage');
let c = stage.getContext('2d',{alpha:false});
const A={}, ink='#071431', yellow='#ffdc14', white='#ffffff', red='#ff3637', green='#00de98';
const TAU=2*Math.PI, {sin, cos, max, min, abs, floor, round, log, exp, PI} = Math;
const clamp=(x,l=0,h=1)=>min(h,max(l,x)), lerp=(a,b,t)=>a+(b-a)*t;
const money=x=>round(x).toLocaleString('en-US');
const signed=x=>(round(x)>0?'+':'')+money(x);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let W,H,S,wide,T,B,L,R,pixel,now=0;
let high=0, muted=false, phase='home', originTime=0;
let game, summary, replay=false, challenge=null, challengeWon=false;
let toast='', toastTime=0;
const url='https://tangyihang-jiayou.github.io/market-duck/';
function note(message){toast=message;toastTime=now;}
function group(x,y,rot=0,sx=1,sy=sx) {
  c.save();c.translate(x,y);
  if(rot)c.rotate(rot);
  if(sx!==1||sy!==1)c.scale(sx,sy);
}
function restore(){c.restore()}
function grad(y1,y2,...stops) {
  const g=c.createLinearGradient(0,y1,0,y2);
  stops.forEach((col,i)=>g.addColorStop(i/(stops.length-1),col));return g;
}
function paint(fill,stroke,weight=1) {
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke&&weight>0){c.lineWidth=weight;c.strokeStyle=stroke;c.stroke()}
}
function box(x,y,w,h,r,fill,stroke,weight) {
  c.beginPath();c.roundRect(x,y,w,h,r);paint(fill,stroke,weight);
}
function circ(x,y,r,fill,stroke,weight) {
  c.beginPath();c.arc(x,y,r,0,TAU);paint(fill,stroke,weight);
}
function poly(pts,fill,stroke,weight) {
  c.beginPath();c.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  if(fill)c.closePath();
  paint(fill,stroke,weight);
}
function line(x,y,u,v,col,w=1){poly([x,y,u,v],null,col,w)}
function label(str,x,y,size,col=white,align='center',outline=0,edge=ink,bold=.033,limit=Infinity) {
  c.font=size+'px Duck, "PingFang SC", "Microsoft Yahei", sans-serif';
  c.textAlign=align;c.textBaseline='middle';
  const width=c.measureText(str).width, k=min(1,limit/max(width,1));
  if(k<1)group(x,y,0,k,1);
  const px=k<1?0:x,py=(k<1?0:y)+size*.034;
  if(outline){c.strokeStyle=edge;c.lineWidth=outline*2+size*bold;c.strokeText(str,px,py)}
  c.fillStyle=col;c.fillText(str,px,py);
  if(bold>0){c.strokeStyle=col;c.lineWidth=size*bold;c.strokeText(str,px,py)}
  if(k<1)restore();
  return width*k;
}
function img(name,x,y,w,h) {
  const a=A[name];
  if(!a)return;
  h=h||w*a.height/a.width;
  c.drawImage(a,x-w/2,y-h/2,w,h);
}
function shine(x,y,r,col=white,rot=0,stroke=null) {
  group(x,y,rot);
  poly([0,-r,.16*r,-.18*r,r*.72,0,.16*r,.18*r,0,r,-.16*r,.18*r,-r*.72,0,-.16*r,-.18*r],col,stroke,r*.05);
  restore();
}
function coin(x,y,r,rot=0,squeeze=.8) {
  group(x,y,rot,r*.02);
  group(0,0,0,squeeze,1);
  let d=14;
  circ(d,0,47,'#f17a00','#471b2b',5);
  for(let i=-3;i<=3;i++){
    let p=i*.32;line(45*cos(p),45*sin(p),11+45*cos(p),45*sin(p),'#9c3806',3);
  }
  circ(0,0,47,grad(-45,41,'#fff7a7','#ffe923','#ff9700'),'#591833',4);
  circ(0,1,36,'#ffb707','#fff18d',4);
  circ(0,0,35,null,'#da6506',3);
  poly([-42,-10,-19,-43,5,-43,-45,16],'#fff7ac');
  poly([16,43,45,7,44,-9,5,45],'#ffe35b');
  for(let dy of [4,0]){
    const color=dy?'#ae4000':'#fff694';
    poly([-17,-19+dy,0,2+dy,17,-19+dy],null,color,8);
    line(-14,1+dy,14,1+dy,color,6);
    line(-14,11+dy,14,11+dy,color,6);
    line(0,1+dy,0,21+dy,color,8);
  }
  restore();shine(-20,-31,14);restore();
}
function bill(x,y,w,rot,flip=false){
  group(x,y,rot,w/150*(flip?-1:1),w/150);
  function paper(k,color,border,width){
    group(0,0,0,k);
    c.beginPath();c.moveTo(-75,-31);c.bezierCurveTo(-10,-61,18,-13,76,-34);
    c.lineTo(65,30);c.bezierCurveTo(10,52,-25,5,-66,38);c.closePath();
    paint(color,border,width);restore();
  }
  paper(1,grad(-30,34,'#91efae','#42cd86','#8ef3be'),ink,4);
  paper(.84,'#9bffd4','#238e73',3);
  circ(0,-2,22,'#36b87b','#096951',2);
  circ(-1,-4,13,'#adffb7','#096951',2);
  circ(3,-8,1.8,ink);
  poly([5,-3,18,-5,10,1,5,1],'#adffb7','#096951',1.6);
  for(let sign of [-1,1]){
    circ(50*sign,sign*6,7,'#29b47e','#096951',2);
    line(32*sign,-11+5*sign,32*sign,11+5*sign,'#3ac080',3);
  }
  poly([-28,-39,-10,-36,-4,20,-24,22],'#ffffff42');
  restore();
}
function icon(name,x,y,s,col=ink) {
  group(x,y,0,s/32);
  if(name==='play')poly([-9,-13,12,0,-9,13],col,col,3);
  if(name==='pause'){box(-10,-11,7,22,2,col);box(3,-11,7,22,2,col)}
  if(name==='sound'||name==='mute'){
    poly([-14,-5,-8,-5,0,-12,0,12,-8,5,-14,5],col,col,2);
    if(name==='mute'){line(6,-4,14,4,col,3);line(6,4,14,-4,col,3)}
    else for(let r of [7,13]){
      c.beginPath();c.arc(0,0,r,-.83,.83);paint(null,col,3);
    }
  }
  if(name==='help')label('?',0,-1,32,col,'center',0,ink,.09);
  if(name==='close'){line(-8,-8,8,8,col,4);line(-8,8,8,-8,col,4)}
  if(name==='home'){
    poly([-13,0,0,-12,13,0,10,0,10,11,3,11,3,3,-3,3,-3,11,-10,11,-10,0],col,col,2);
  }
  if(name==='cup'){
    for(let a of [-1,1]){
      group(0,0,0,a,1);
      poly([9,-9,15,-9,14,-3,10,1,6,1],null,'#fca800',3);restore();
    }
    box(-2,3,4,9,1,'#ffab13');
    box(-8,10,16,4,1,'#ffdb28');
    box(-10,-13,20,19,[1,1,9,9],grad(-10,4,'#fff06e','#ff9d00'));
    line(-6,-10,-6,-5,'white',2);
    shine(3,-6,5);
  }
  if(name==='retry'||name==='repeat'){
    c.beginPath();c.arc(0,0,11,-.35,PI*1.44);paint(null,col,4);
    poly([-6,-11,3,-6,2,-16],col,col,2);
  }
  if(name==='download'){
    poly([-12,6,-12,12,12,12,12,6],null,col,3.4);
    line(0,-12,0,4,col,3.4);poly([-6,-1,0,5,6,-1],null,col,3.4);
  }
  if(name==='share'){
    poly([8,-9,-8,0,8,9],null,col,3);
    for(const [a,b] of [[8,-9],[-8,0],[8,9]])circ(a,b,4.5,col);
  }
  if(name==='timer'){
    circ(0,2,11,null,col,3);
    line(-3,-13,3,-13,col,3);line(0,-13,0,-10,col,3);
    poly([0,-4,0,2,4,4],null,col,3);
  }
  if(name==='touch'){
    poly([-5,12,-14,0,-11,-3,-6,1,-6,-13,-1,-13,-1,-5,4,-6,12,-2,12,6,7,13],white,ink,3);
    line(-12,-10,-16,-13,white,2);line(4,-11,7,-15,white,2);
  }
  if(name==='arrow')poly([-12,7,-3,-2,3,4,13,-8,14,-2,14,-10,6,-10],null,col,4);
  restore();
}
let controls=[],interactive=true;
function hot(id,title,x,y,w,h) {
  if(interactive)controls.push({id,title,x:x-w/2,y:y-h/2,w,h});
}
let hover='',press='';
function orb(id,title,symbol,x,y,d) {
  const k=press===id?.94:hover===id?1.08:1;
  group(x,y,0,d/50*k);
  circ(0,3,24,ink,ink,3);
  circ(0,0,24,grad(-14,24,white,hover===id?'#ffef77':'#e5f7ff'),ink,3);
  icon(symbol,0,0,31);restore();hot(id,title,x,y,max(d,40),max(d,40));
}
function button(id,title,symbol,x,y,w,h,opt={}) {
  const isPress=press===id||opt.pushed, hi=hover===id&&!isPress;
  const r=h*.24,main=opt.main, depth=h*(isPress?.035:.105), rim=h*.052;
  const gold=opt.gold!==false, fg=opt.fg||ink;
  const fill=opt.fill||(gold?['#fff563','#ffde0d','#ffc300']:[white,white,'#cee8ff']);
  group(x,y+(isPress?h*.07:0),opt.rotate||0,hi?1.035:1);
  c.transform(1,0,-.09,1,0,0);
  if(main)box(-w/2-rim*1.25,-h/2-rim*1.25,w+rim*2.5,h+depth+rim*2.5,r+rim,white,white,rim*.6);
  box(-w/2,-h/2+depth,w,h,r,ink,ink,rim*1.2);
  box(-w/2,-h/2+depth*.54,w,h,r,opt.side||(gold?'#ff7700':'#80c7ff'),ink,rim);
  box(-w/2,-h/2,w,h-depth*.25,r,grad(-h/2,h/2,...fill),ink,rim);
  if(main) {
    c.save();c.clip();
    const a= -w*.76+((now%3.6)/3.6)*w*2.6;
    c.transform(1,0,-.45,1,0,0);
    box(a,-h,h*.32,2*h,0,'#ffffff64');box(a+h*.4,-h,h*.1,2*h,0,'#ffffff58');
    restore();
    line(-w/2+r,-h*.423,w/2-r,-h*.423,'#ffffe2',h*.045);
    if(!isPress)shine(w*.404,-h*.367,h*.145,white,.4);
  }
  c.transform(1,0,.09,1,0,0);
  let fs=opt.size||h*(main?.53:.46);
  const tw=label(title,symbol?h*.2:0,-h*.025,fs,fg,'center',0,ink,.061,w-h*(symbol?1.05:.58));
  if(symbol)icon(symbol,-tw*.5-h*.17,-h*.024,h*.48,fg);
  restore();
  if(id)hot(id,title,x,y,w,h+depth);
}
function backdrop() {
  const a=A.sky, sc=max(W/a.width,H/a.height);
  if(W/H<1.34){
    // Keep both landmarks in frame on narrow displays.
    const cw=max(W,H*1.18);
    c.drawImage(a,(W-cw)*.65,0,cw,H);
  }else{
    c.drawImage(a,(W-a.width*sc)/2,H-a.height*sc,a.width*sc,a.height*sc);
  }
}
function rays(x,y,count,strength,clock) {
  const reach=Math.hypot(W,H);
  group(x,y);
  for(let i=0;i<count;i++) {
    const ang=i*2.39996,dx=cos(ang),dy=sin(ang);
    const dist=min(dx>0?(W-x)/dx:-x/dx,dy>0?(H-y)/dy:-y/dy);
    const t=(i*.61803+clock*(.5+.4*sin(i)))%1;
    const a=dist*(.48+.34*t+.12*cos(i*17)), b=min(reach,a+dist*(.17+.35*t)),w=(1.6+3.6*sin(i*2))*S;
    poly([a*dx,a*dy,b*dx-w*dy,b*dy+w*dx,b*dx+w*dy,b*dy-w*dx],'rgba(255,255,255,'+(strength*(1-t)*(.6+.36*sin(i*177)))+')');
  }
  restore();
}
