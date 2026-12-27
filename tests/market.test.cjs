'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
require('../src/market.js');
const { create } = globalThis.DuckMarket;

// 模拟只在方向切换时全仓买卖的玩家。最后的持仓按收盘价结算。
function followNews({ news, price }, delay) {
  let cash = 1, shares = 0;
  for (const { at, dir } of news) {
    const p = price(at + delay);
    if (dir > 0 && cash) {
      shares = cash / p;
      cash = 0;
    } else if (dir < 0 && shares) {
      cash = shares * p;
      shares = 0;
    }
  }
  return cash + shares * price(30);
}

test('相同种子在乱序绘图、暂停和重放时得到相同的价位和快讯', () => {
  for (const seed of [0, 1, -123, 0x7fffffff, 0xffffffff]) {
    const a = create(seed);
    const b = create(seed);
    const times = [-8, -.3, 0, .01, 3.486, 17.79123, 29.999, 30];
    const forward = times.map(a.price);
    const reverse = [...times].reverse().map(b.price).reverse();
    assert.deepEqual(a.news, b.news);
    assert.deepEqual(forward, reverse);
    assert.notDeepEqual(a.news, create(seed + 1).news);
    assert.equal(a.price(-10), a.price(-8));
    assert.equal(a.price(31), a.price(30));
  }
});

test('每局预告早 650 毫秒，无重叠或遗漏，兑现方向且不重复段子', () => {
  const seen = new Set();
  for (let seed = 0; seed < 512; seed++) {
    const { news, price } = create(seed);
    assert.equal(news.length, 12);
    assert.equal(new Set(news.map(n => n.title)).size, news.length);
    assert.equal(news[0].at, 0);
    assert.equal(news[0].dir, 1);
    assert.equal(news.at(-1).end, 30);
    assert.equal(price(0), 100);
    assert.ok(price(news[0].end) > 128);
    for (const [i, n] of news.entries()) {
      assert.ok(n.title.length > 0 && n.title.length <= 10);
      seen.add(n.title);
      assert.ok(Math.abs(n.start - n.at - .65) < 1e-9);
      if (i) assert.equal(n.start, news[i - 1].end);
      assert.ok(n.end - n.start > 1.8 && n.end - n.start < 3);
      const move = price(n.end) / price(n.start) - 1;
      assert.equal(Math.sign(move), n.dir);
      assert.ok(Math.abs(move) > .15);
    }
  }
  assert.ok(seen.size >= 60);
});

test('按厘秒采样无跳价，分数帧平滑，极端价位仍适配画面', () => {
  for (let seed = 0; seed < 64; seed++) {
    const { price } = create(seed);
    let prev = price(-8);
    for (let i = -799; i <= 3000; i++) {
      const p = price(i / 100);
      assert.ok(p > 25 && p < 350);
      assert.ok(Math.abs(p / prev - 1) < .04);
      assert.ok(Math.abs(price((i - .5) / 100) - (p + prev) / 2) < 1e-8);
      prev = p;
    }
  }
});

test('择时可达十倍，全程长按无法过关，首局允许普通反应时间', () => {
  for (let seed = 0; seed < 512; seed++) {
    const market = create(seed);
    assert.ok(market.price(30) / market.price(0) < 1.3);
    assert.ok(followNews(market, .65) > 10);
  }
  const intro = create(1);
  assert.equal(intro.news[0].title, '老板宣布自己是AI');
  assert.ok(followNews(intro, .3) > 10);
  assert.ok(followNews(intro, 1) < 10);
});
