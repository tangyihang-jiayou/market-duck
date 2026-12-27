(() => {
  'use strict';

  // 每两条新闻组成一个反转。第一条的方向决定这一组是先涨后跌还是先跌后涨。
  const bull = [
    ['老板宣布自己是AI', '老板的免费试用到期了'],
    ['财神爷空降财务部', '财神爷说走错楼了'],
    ['鸭厂拿下百亿大单', '结算单位竟是欢乐豆'],
    ['鸭蛋入选战略物资', '库存一夜之间全孵了'],
    ['画了十年的饼能吃了', '第一批饼已过期九年'],
    ['鸭厂宣布周休八天', '每周临时改为十六天'],
    ['火星订购十亿枚鸭蛋', '老板签了包邮协议'],
    ['公司发明了印钞机', '只支持单面打印'],
    ['鸭厂在月球发现黄金', '那是隔壁鸭的蛋黄'],
    ['全员实现财富自由', '体验服即将关闭'],
    ['老板捡到明天的彩票', '开奖日期是明年今天'],
    ['财报利润多出八个零', '财务说键盘卡住了'],
    ['打卡机变成提款机', '扣的是公司账户'],
    ['董事长收购半个地球', '另一半还在加载中'],
    ['老板学会点石成金', '老板把自己点了'],
    ['实习生发明永动机', '插头藏在桌子底下'],
    ['鸭厂实现可控核聚变', '关键步骤是许愿'],
    ['财神爷在群里发红包', '红包被对家抢完了'],
  ];
  const bear = [
    ['金库密码只有前任知道', '前任刚发来复合申请'],
    ['公司护城河干了', '河床下发现百亿金矿'],
    ['印钞机突然卡纸', '卡住的是根金条'],
    ['老板连夜跑路', '老板跑回一笔大订单'],
    ['董事长被一只鹅取代', '鹅下的蛋全是金的'],
    ['财务误点全部退款', '客户重付时多按六个零'],
    ['财神爷拉黑了老板', '实习生是财神爷亲戚'],
    ['公司穷得只剩一块地', '拆迁队已到达门口'],
    ['鸭厂被外星人收购', '外星人拿黄金发工资'],
    ['董事会集体睡着了', '梦里签的合同生效了'],
    ['老板把公司输给了猫', '猫拿出九条命来融资'],
    ['现金流冲进下水道', '下游捞出一座金山'],
    ['打工人集体变成咸鱼', '咸鱼价格创历史新高'],
    ['仓库被雷劈了', '鸭厂解锁免费供电'],
    ['老板掉进平行宇宙', '另一个老板带钱来了'],
    ['鸭厂发不出年终奖', '老板决定直接分公司'],
    ['财务被吸进黑洞', '财务追回前世欠款'],
    ['董事长忘带钱包', '刷脸时发现自己值百亿'],
  ];

  // 各段的对数价格进度。局部回调和二次拉升为盯盘玩家留下操作空间。
  const shapes = [
    [0, .25, .42, .39, .51, .62, .74, .79, .94, .92, 1],
    [0, -.03, .10, .41, .37, .60, .80, .77, .86, .94, 1],
    [0, .15, .11, .30, .38, .49, .63, .82, .80, .96, 1],
    [0, .12, .31, .26, .46, .66, .83, .97, .91, 1.02, 1],
    [0, .14, .23, .29, .22, .44, .65, .74, .84, .89, 1],
    [0, .16, .39, .51, .66, .52, .68, .85, .89, .91, 1],
    [0, .09, .17, .39, .56, .61, .55, .75, .87, .90, 1],
    [0, .22, .16, .28, .44, .65, .71, .89, .83, .97, 1],
  ];
  const opens = [0, 280, 550, 800, 1060, 1315, 1570, 1820, 2060, 2290, 2515, 2720];
  const amplitudes = [.43, .40, .47, .50, .56, .70];
  const history = [-.17, -.08, -.19, -.14, -.02, .04, -.10, -.24, -.28, -.16, -.20, -.02, .05, .16, .08, .12, 0];

  // Mulberry32。构建时用完所有随机数，暂停、掉帧、回放都不改变行情。
  function randomSource(seed) {
    let state = seed | 0;
    return () => {
      state = (state + 0x6d2b79f5) | 0;
      let x = Math.imul(state ^ (state >>> 15), state | 1);
      x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function create(seed) {
    const random = randomSource(seed);
    const jitter = scale => (random() * 2 - 1) * scale;
    const take = deck => deck.splice(Math.floor(random() * deck.length), 1)[0];
    const up = bull.slice(), down = bear.slice();
    const news = [];
    const starts = opens.map((at, i) => at + 65 + (i ? Math.round(jitter(10)) : 0));
    starts.push(3000);
    // 内部时间以厘秒计。预采样后图表每个像素只需一次线性插值。
    const tape = new Float64Array(3801);

    function curve(from, to, base, delta, shape, noise) {
      let x = from, y = base;
      const n = shape.length - 1;
      for (let i = 1; i <= n; i++) {
        const nx = i === n ? to : from + Math.round((to - from) * (i + jitter(.18)) / n);
        const ny = base + delta * shape[i] + (i === n ? 0 : jitter(noise));
        for (let t = x; t <= nx; t++) {
          const u = (t - x) / (nx - x);
          const f = u * (.65 + .35 * u * (3 - 2 * u));
          tape[t + 800] = y + (ny - y) * f;
        }
        x = nx;
        y = ny;
      }
      for (let x = from; x + 6 < to; x += 6) {
        const d = jitter(.009);
        for (let i = 1; i < 6; i++) tape[x + i + 800] += d * Math.min(i, 6 - i) / 3;
      }
    }

    curve(-800, 0, 0, 1, history, .04);
    const opening = .09 + jitter(.02);
    curve(0, starts[0], 0, opening, [0, .40, .37, .83, 1], .005);
    let level = opening;
    for (let pair = 0; pair < amplitudes.length; pair++) {
      const dir = !pair || random() < .5 ? 1 : -1;
      const titles = take(dir > 0 ? up : down);
      const swing = amplitudes[pair] * (1 + jitter(.12));
      const target = pair === 5 ? jitter(.29) - .06 : jitter(.15);
      // 锁定每一组结束时的中枢，防止连续单边行情让前期走势缩成一条直线。
      const mid = (level + target) / 2 + dir * swing;
      for (let j = 0; j < 2; j++) {
        const k = pair * 2 + j;
        const from = starts[k], to = starts[k + 1];
        const next = j ? target : mid;
        const shape = k === 0 ? 0 : Math.floor(random() * shapes.length);
        curve(from, to, level, next - level, shapes[shape], .017);
        news.push({
          at: (from - 65) / 100,
          start: from / 100,
          end: to / 100,
          title: titles[j],
          dir: j ? -dir : dir,
        });
        level = next;
      }
    }
    for (let i = 0; i < tape.length; i++) tape[i] = 100 * Math.exp(tape[i]);

    function price(t) {
      const x = Math.min(3800, Math.max(0, t * 100 + 800));
      const i = Math.min(3799, Math.floor(x));
      return tape[i] + (tape[i + 1] - tape[i]) * (x - i);
    }
    return { price, news };
  }
  globalThis.DuckMarket = { create };
})();
