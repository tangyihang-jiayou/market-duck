# 炒股鸭

[立即开盘](https://tangyihang-jiayou.github.io/market-duck/) · 30 秒，把 1 万虚拟本金变成 10 万。

[![炒股鸭](assets/cover.jpg)](https://tangyihang-jiayou.github.io/market-duck/)

按住屏幕、鼠标或空格键全仓买入，松开卖出。快讯会提前 0.65 秒预告下一波行情。点击收盘战报右上角的播放键，可以复盘每笔交易。用「挑战好友」分享相同的行情和你的收盘成绩。

行情与公司完全虚构。纪录保存在本地浏览器，挑战链接只包含行情种子和自报成绩。

## 本地运行

在仓库根目录运行 `python3 -m http.server 8080`，浏览器打开 `http://localhost:8080`。无需安装前端依赖。使用 Node.js 20 或以上版本可执行以下命令。

- `node --test tests/*.cjs` 检验 512 组行情与结算逻辑
- `node tools/pack.cjs ./market-duck.html` 打包为单文件离线版

角色、天空和标题由 OpenAI 图像生成工具创作。音效使用 Web Audio 实时生成。随附字体为 [得意黑](https://github.com/atelier-anchor/smiley-sans) 的游戏用子集，已更名，采用 [SIL OFL 1.1](assets/SmileySans-LICENSE.txt)。
