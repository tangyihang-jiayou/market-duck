const test=require('node:test');
const assert=require('node:assert/strict');
require('../src/market.js');
require('../src/game.js');
const {Round}=globalThis.DuckRound;
function run(orders,step=31){
  const game=new Round(1);
  for(let i=0;i<orders.length;i++){
    const t=orders[i];
    while(game.t+step<t)game.advance(game.t+step);
    game.advance(t);
    if(i%2)game.sell();else game.buy();
  }
  game.advance(30);
  return game.summary();
}
test('同一局跨帧回放不改变成交、峰值和战报',()=>{
  const orders=[0,6.8273,8.6049,13.8627,16.2661,18.7914,23.4761,25.8418,27.794,30];
  const s=run(orders);
  assert.deepEqual(s,run(orders,1/60));
  assert.deepEqual(s,run(orders,1/24));
  assert.equal(s.ok,true);
  assert.equal(s.longest,4);
  assert.equal(s.v,112857);
  assert.equal(s.wins,4);
  assert.equal(s.n,5);
});
test('空仓不随价格变动，重复指令不会产生多笔交易',()=>{
  const g=new Round(1);
  g.advance(4);g.buy();g.buy();g.advance(6);
  assert.ok(g.value<10000);
  g.sell();g.sell();const cash=g.cash;
  g.advance(28);
  assert.equal(g.value,cash);
  assert.equal(g.trades.length,1);
  assert.equal(g.open,false);
});
test('停牌时间限定为 30 秒，收盘强制卖出恰好一次',()=>{
  const g=new Round(1);
  g.buy();g.advance(5);g.advance(1);assert.equal(g.t,5);
  g.advance(34);g.advance(35);g.buy();
  assert.ok(g.ended);
  assert.equal(g.open,false);
  assert.equal(g.t,30);
  assert.equal(g.trades.length,1);
  assert.equal(g.events.filter(e=>e.type==='end').length,1);
  assert.equal(g.trades[0].price,g.tape.price(30));
  assert.equal(g.summary().ok,false);
});
