// Money stays unrounded until display. Time is supplied by the host, so a replay
// uses exactly the same order prices even when the browser misses a frame.
(() => {
  const PRINCIPAL = 10000, TARGET = 100000, DURATION = 30;
  class Round {
    constructor(seed) {
      this.seed = seed >>> 0;
      this.tape = DuckMarket.create(this.seed);
      this.cash = this.peak = PRINCIPAL;
      this.t = 0;
      this.entry = null;
      this.trades = [];
      this.streak = this.longest = this.wins = 0;
      this.events = [];
      this.signal = -1;
      this.count = 6;
      this.tier = 0;
      this.ended = false;
    }
    get price() { return this.tape.price(this.t); }
    get value() { return this.entry ? this.cash * this.price / this.entry.price : this.cash; }
    get open() { return this.entry !== null; }
    get change() { return this.value - this.cash; }
    get headline() { return this.tape.news[Math.max(0, this.signal)]; }
    emit(type, data={}) { this.events.push({type, t:this.t, ...data}); }
    buy() {
      if (this.open || this.ended) return;
      this.entry = {t:this.t, price:this.price, cash:this.cash};
      this.emit('buy');
    }
    sell() {
      if (!this.open) return;
      const value = this.value;
      const profit = value - this.cash, ratio = profit/this.cash;
      const trade = {entry:this.entry, t:this.t, price:this.price, profit, ratio, value};
      this.trades.push(trade);
      this.entry = null;
      this.cash = value;
      if (profit >= .5) {
        this.longest = Math.max(this.longest, ++this.streak);
        this.wins++;
      } else if (profit <= -.5) this.streak = 0;
      this.emit('sell', {trade, streak:this.streak});
    }
    advance(t) {
      if (this.ended) return;
      const end = Math.max(this.t, Math.min(t, DURATION));
      if(this.open) {
        // Include intraframe highs: the price tape has one sample per centisecond.
        for(let i=Math.floor(this.t*100)+1;i<end*100;i++)
          this.peak=Math.max(this.peak, this.cash*this.tape.price(i/100)/this.entry.price);
      }
      this.t=end;
      this.peak=Math.max(this.peak, this.value);
      const tier = [2,5,10,20,30].filter(x=>this.peak>=x*PRINCIPAL).length;
      if (tier>this.tier) {
        this.tier=tier;
        this.emit('tier', {multiple:[2,5,10,20,30][tier-1]});
      }
      const left = Math.ceil(DURATION-end);
      if (left && left<this.count) {
        this.count=left;
        this.emit('tick');
      }
      const next = this.tape.news[this.signal+1];
      if (next && end>=next.at) {
        while(this.tape.news[this.signal+1]?.at<=end) this.signal++;
        this.emit('news', {news:this.headline});
      }
      if (end===DURATION) {
        this.sell();
        this.ended=true;
        this.emit('end');
      }
    }
    summary() {
      const n = this.trades.length, v=Math.round(this.cash);
      const [name,remark,art] =
        v>=200000 ? ['时间管理鸭','说实话，你是不是看过剧本？','king'] :
        v>=TARGET ? ['十倍股神鸭','收盘后，老板找你借了点钱。','king'] :
        v>=50000 ? ['金融巨鳄鸭','差一点，整条街都得改姓鸭。','hero'] :
        v>=20000 ? ['短线高手鸭','今天的鸭粮，换成了金箔。','hero'] :
        v>PRINCIPAL ? ['见好就收鸭','赚得不多，够给自己加个蛋。','idle'] :
        v===PRINCIPAL ? ['一毛不拔鸭','主打一个重在参与。','idle'] :
        v<5000 ? ['天选韭菜鸭','别人来炒股，你来做慈善。','dead'] :
        n===1 ? ['长期股东鸭','说好做短线，结果坐了整趟车。','fall'] :
        ['反向股神鸭','下次反着买，别墅靠大海。','fall'];
      return {name,remark,art,seed:this.seed,v,peak:Math.round(this.peak),
        n,wins:this.wins,longest:this.longest,ok:v>=TARGET,
        orders:this.trades.flatMap(d=>[d.entry.t,d.t])};
    }
  }
  globalThis.DuckRound = { Round, PRINCIPAL, TARGET, DURATION };
})();
