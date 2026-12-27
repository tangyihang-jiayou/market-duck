'use strict';
const $=s=>document.querySelector(s);
const sound=DuckSound;
let source=null, startAt=0, program=[], nextOrder=0, pausedFrom='play', initialized=false;
let lastFrame=0;
function read(k){
  try{return Number(localStorage.getItem('duck.'+k))||0}catch{return 0}
}
function write(k,v){
  try{localStorage.setItem('duck.'+k,v)}catch{}
}
function route(){
  const m=location.hash.match(/^#([0-9a-z]{1,7})\.(\d{1,9})$/i);
  challenge=m?{seed:parseInt(m[1],36)>>>0,score:+m[2]}:null;
}
route();
addEventListener('hashchange',()=>{
  report.hidden=true;
  sound.stop();replay=false;
  route();enter('home');
});
muted=!!read('mute');
if(muted)sound.mute(true);
high=read('high');
let runs=read('plays');
function fit(){
  W=stage.clientWidth;H=stage.clientHeight;
  const margins=getComputedStyle($('#margin'));
  [T,R,B,L]=['Top','Right','Bottom','Left'].map(e=>parseFloat(margins['padding'+e])||0);
  wide=(W-L-R)/(H-T-B)>1.14;
  S=wide?min((W-L-R)/1170,(H-T-B)/735):min((W-L-R)/390,(H-T-B)/780);
  pixel=min(devicePixelRatio||1,3,Math.sqrt(4450000/(W*H)));
  stage.width=round(W*pixel);stage.height=round(H*pixel);
  c.setTransform(stage.width/W,0,0,stage.height/H,0,0);
  c.lineCap=c.lineJoin='round';
  if(initialized)draw();
}
addEventListener('resize',fit);
function say(text){$('#live').textContent=text}
function enter(view) {phase=view;originTime=now;hover=press='';source=null;}
function goHome(){
  sound.stop();replay=false;
  if(challenge){
    challenge=null;
    try{history.replaceState(null,'',location.href.split('#')[0])}catch{}
  }
  enter('home');
}
function setup(isReplay=false) {
  replay=isReplay;
  activeSeed=replay?summary.seed:challenge?challenge.seed:!runs?1:1+floor(Math.random()*0x7ffffffe);
  effects=[];lastSide=1;
  game=new DuckRound.Round(activeSeed);
  if(replay){
    program=summary.orders;nextOrder=0;
    begin();
  }else{
    enter('ready');
    say('按住屏幕或空格买入，松开卖出。首次买入后开始计时。');
  }
}
function begin(){
  enter('play');startAt=performance.now();
  sound.play();sound.fx('start');
  if(!replay){write('plays',++runs);game.buy();}
  advance(startAt);
}
function advance(ms){
  if(phase!=='play')return;
  const t=clamp((ms-startAt)/1000,0,30);
  while(replay&&nextOrder<program.length&&program[nextOrder]<=t){
    game.advance(program[nextOrder]);
    if(nextOrder%2===0)game.buy();else game.sell();
    nextOrder++;
  }
  game.advance(t);
  flush();
}
function flush() {
  for(const e of game.events.splice(0)){
    pulse(e);
    if(e.type==='news'){
      if(e.t>.05)sound.fx(e.news.dir===1?'rise':'quack');
      say(e.news.title+(e.news.dir===1?'，看涨':'，看跌'));
    }
    if(e.type==='buy')sound.fx('buy');
    if(e.type==='sell'){
      const gain=round(e.trade.profit);
      sound.fx(gain>0?e.streak>1?'combo':'win':gain<0?'lose':'sell',e.streak);
    }
    if(e.type==='tier')sound.fx('rise');
    if(e.type==='tick')sound.fx('tick');
    if(e.type==='end'){
      sound.stop();
      if(!replay){
        summary=game.summary();
        record=summary.v>high;
        if(record)write('high',high=summary.v);
        challengeWon=challenge&&summary.v>challenge.score;
      }
      sound.fx(summary.ok?'best':summary.v<10000?'crash':'end');
      say(summary.name+'，收盘资产 '+money(summary.v)+' 元。');
      enter('closing');
    }
  }
}
function pause(){
  if(phase!=='play')return;
  advance(performance.now());if(game.ended)return;
  sound.pause();
  pausedFrom=phase;
  enter('pause');
}
function resume(heldKey=null){
  enter(pausedFrom);startAt=performance.now()-game.t*1000;sound.resume();
  if(!replay&&game.open){
    if(heldKey===null){game.sell();flush();}
    else source=heldKey;
  }
}
function act(id){
  sound.unlock();
  if(id!=='sound')sound.fx('tap');
  if(id==='sound'){muted=!muted;write('mute',+muted);sound.mute(muted);sound.fx('tap')}
  if(id==='help')enter('help');
  if(id==='dismiss')enter('home');
  if(id==='start'||id==='again')setup();
  if(id==='quit'){
    if(replay){sound.stop();replay=false;enter('results')}
    else goHome();
  }
  if(id==='pause')pause();
  if(id==='resume')resume();
  if(id==='replay')setup(true);
  if(id==='share')share();
  if(id==='save')showPoster();
  draw();
}
function down(key) {
  if(source!==null||replay||!['ready','play'].includes(phase))return;
  sound.unlock();
  if(phase==='ready')begin();
  else {
    advance(performance.now());
    if(game.ended)return;
    game.buy();flush();
  }
  source=key;
}
function up(key) {
  if(source!==key)return;
  source=null;
  if(phase==='play'&&!replay){
    advance(performance.now());
    game.sell();flush();
  }
}
function draw(){
  controls=[];interactive=true;
  if(phase==='home'||phase==='help'){
    interactive=phase==='home'; home();
    if(phase==='help'){interactive=true;helpPage()}
  }else if(phase==='results')results();
  else {
    interactive=phase==='play'||phase==='ready';
    marketScene();
    if(phase==='pause'){interactive=true;helpPage(true)}
    else if(phase==='closing'){
      const scale=reduced?1:1+.23*exp(-(now-originTime)*9);
      box(0,0,W,H,0,'#08153766');
      group(W/2,H/2,-.09,S*scale);
      box(-191,-55,382,110,3,ink);label('收 盘 ！',8,-1,78,yellow);
      restore();
    }
  }
  if(toast&&now-toastTime<1.9){
    box(W/2-132*S,H/2-26*S,264*S,52*S,18*S,ink,white,2*S);
    label(toast,W/2,H/2,21*S);
  }
  syncButtons();
}
// Real focusable buttons cover the canvas hit areas for keyboard and touch.
const domControls=new Map();
function syncButtons(){
  for(const [id,el] of domControls)if(!controls.some(a=>a.id===id)){
    el.remove();domControls.delete(id);
  }
  for(const {id,title,x,y,w,h} of controls){
    let el=domControls.get(id);
    if(!el){
      el=document.createElement('button');el.dataset.action=id;
      el.addEventListener('click',e=>{
        if(id!=='trade'&&controls.some(a=>a.id===id))act(id);
      });
      $('#buttons').appendChild(el);domControls.set(id,el);
    }
    if(el.ariaLabel!==title){el.ariaLabel=title;if(id!=='trade')el.title=title;}
    const style='left:'+round(x)+'px;top:'+round(y)+'px;width:'+round(w)+'px;height:'+round(h)+'px';
    if(el.dataset.rect!==style){el.style.cssText=style;el.dataset.rect=style;}
  }
}
const screenEl=$('#game');
screenEl.addEventListener('pointermove',e=>{
  if(!e.isPrimary)return;
  hover=e.target.dataset.action||'';
  if(!reduced&&e.pointerType==='mouse'){
    mouseRX=e.clientX/W-.5;mouseRY=e.clientY/H-.5;
  }
});
screenEl.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||!report.hidden||!initialized)return;
  const id=e.target.dataset.action;
  press=id||'';
  // A trader returning from the background can keep the original position.
  if(id==='resume'&&phase==='pause'&&game.open&&!replay){
    e.preventDefault();screenEl.setPointerCapture(e.pointerId);
    sound.unlock();resume(e.pointerId);draw();return;
  }
  if((!id||id==='trade')&&(phase==='ready'||phase==='play')&&!replay){
    e.preventDefault();
    screenEl.setPointerCapture(e.pointerId);
    down(e.pointerId);
  }
});
addEventListener('pointerup',e=>{press='';if(e.pointerType!=='mouse')hover='';up(e.pointerId)});
addEventListener('pointercancel',e=>{press='';if(source===e.pointerId)pause()});
screenEl.addEventListener('lostpointercapture',e=>up(e.pointerId));
screenEl.addEventListener('contextmenu',e=>{if(report.hidden)e.preventDefault()});
addEventListener('keydown',e=>{
  if(!initialized)return;
  if(!report.hidden){
    if(e.key==='Escape')report.hidden=true;
    return;
  }
  if(e.code==='Escape'||e.code==='KeyP'){
    if(e.repeat)return;
    if(phase==='pause')act('resume');
    else if(phase==='play')act('pause');
    else if(phase==='help')act('dismiss');
    else if(phase==='ready'||phase==='results')act('quit');
  }
  if(e.code==='Space'){
    if(phase==='pause'&&game.open&&!replay){
      e.preventDefault();if(!e.repeat)resume('space');return;
    }
    if(e.target.tagName==='BUTTON'&&e.target.dataset.action!=='trade')return;
    e.preventDefault();if(e.repeat)return;
    if(phase==='home')act('start');
    else if(phase==='results')act('again');
    else down('space');
  }
  if(e.code==='Enter'&&e.target.tagName!=='BUTTON'&&!e.repeat){
    if(phase==='home')act('start');else if(phase==='results')act('again');else if(phase==='pause')act('resume');
  }
});
addEventListener('keyup',e=>{if(e.code==='Space')up('space')});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
addEventListener('blur',pause);
function loop(ms){
  now=ms/1000;
  if(!initialized)return;
  if(phase==='play')advance(ms);
  if(phase==='closing'&&now-originTime>.67){replay=false;enter('results')}
  if(ms-lastFrame>=(reduced&&phase!=='play'?60:1000/60-1)){
    draw();lastFrame=ms;
  }
  requestAnimationFrame(loop);
}
// Keep successful images when a mobile connection drops partway through a load.
async function picture(name){
  if(name==='logo'){
    const logo=$('#loading img');
    if(logo.complete&&logo.naturalWidth)return logo;
  }
  for(let attempt=0;attempt<4;attempt++){
    const a=new Image();
    const loaded=new Promise(resolve=>{
      a.onload=()=>resolve(true);
      a.onerror=()=>resolve(false);
    });
    if(attempt) {
      await new Promise(done=>setTimeout(done,300*2**(attempt-1)));
      a.src='assets/'+name+(name==='scan'?'.png':'.webp')+'?retry='+attempt;
    }else{
      a.src='assets/'+name+(name==='scan'?'.png':'.webp');
    }
    if(await loaded)return a;
  }
  throw new Error('Image unavailable: '+name);
}
async function load(){
  fit();
  const files=['logo','sky','hero','idle','fall','king','dead','scan'];
  const font=document.fonts.load('32px Duck').catch(()=>{});
  const queue=files.filter(name=>!A[name]);
  async function worker(){
    while(queue.length){
      const name=queue.shift();
      A[name]=await picture(name);
      $('#loading b').style.width=(Object.keys(A).length/files.length*100)+'%';
    }
  }
  const loaded=await Promise.allSettled([worker(),worker(),worker()]);
  if(loaded.some(w=>w.status==='rejected'))throw new Error('Incomplete assets');
  await font;
  initialized=true;
  lastFrame=-100;
  $('#loading').hidden=true;
  loop(performance.now());
}
function connect(){
  $('#loading').onclick=null;
  load().catch(()=>{
    $('#loading small').textContent='开盘加载失败，点此重新连接';
    $('#loading').onclick=connect;
  });
}
connect();
