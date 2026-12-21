# 极光六色 · ChatGPT / Codex 桌面版

给 ChatGPT / Codex 桌面端的推理档位滑条换皮肤。纯 CSS 注入，不改应用文件；零运行时依赖，Node.js 22+。

这里有两套可选皮肤：

- `effort-slider.css` —— 原版极光六色（v2.1）。六档色板、暗玻璃轨道、双色流动填充、扫过的高光、滑块呼吸光与旋转光环、换档扩散环与亮波、渐变档位字。
- `effort-slider-fusion.css` —— 融合版（v4.0）。把 DSH 版的整个星空层原样搬了进来：同款 SVG 星尘（远 24 颗 / 近 14 颗，含四角星）、同款 8 描边波浪光带、同款三层椭圆极光，用 data-URI 放在 CSS 里，不新增 DOM 节点。

## 长这样

原版（`preview.html`）：

![原版极光六色](./preview.png)

融合版（`preview-fusion.html`）：

![融合版：星云、星尘与光弧](./preview-fusion.png)

也可以离线打开 `preview.html` 或 `preview-fusion.html`，点按钮或按左右方向键切档。

## 前置条件

- ChatGPT / Codex 桌面端以调试端口启动：`ChatGPT.exe --remote-debugging-port=9341`（常见启动器默认用 9341）
- Node.js 22+（内置 `fetch` 与 `WebSocket`），无第三方依赖

## 用法

```bash
node inject.mjs                                   # 注入原版 effort-slider.css
node inject.mjs --css effort-slider-fusion.css    # 注入融合版
node inject.mjs --port 9341
node inject.mjs --status                          # 看样式在不在、弹窗开没开、当前档位
node inject.mjs --remove                          # 撤掉
node inject.mjs --wait 10                         # 等调试端口最多 10 秒
node inject.mjs --json
```

注入后只在当前页面会话存活，应用重启或页面刷新后需要重新注入。
如果已有启动链会在每次启动时往页面注入一份样式表，把想用的那份 CSS 追加到样式表末尾即可长期生效。

## 色板与变量

色板和流速都在两份 CSS 顶部的 `:has([aria-valuenow="N"])` 规则里，每个档位四个变量：

| 变量 | 作用 |
|---|---|
| `--es-a` | 渐变起色 / 滑块主色 / 光环主色 |
| `--es-b` | 渐变终色 / 滑块次色 |
| `--es-glow` | 光晕、氛围光、标题柔光颜色 |
| `--es-speed` | 流动一轮的时长，越小越快 |

| 档位 | 颜色 | `--es-a` | `--es-b` | `--es-speed` |
|---|---|---|---|---|
| 0 | 青蓝 | `#5eead4` | `#38bdf8` | 3.2s |
| 1 | 靛紫 | `#818cf8` | `#c084fc` | 2.4s |
| 2 | 紫粉 | `#c084fc` | `#f472b6` | 1.7s |
| 3 | 玫橙 | `#fb7185` | `#fbbf24` | 1.25s |
| 4 | 鎏金 | `#fbbf24` | `#fb923c` | .95s |
| 5 | 暖白 | `#fef08a` | `#fb7185` | .8s |

可以改原文件，也可以另写一份覆盖变量的 CSS 再用 `--css` 指定。

## 融合版多了什么

- **星尘**：DSH 的两层 SVG 原样搬来——近层 14 颗、远层 24 颗（每层在 SVG 里复制成两块 240 单位 tile），每 6 颗近星里的第 3 颗是四角星；位置、半径、透明度都按 DSH 源码的 `noise()` 公式算。
- **星云**：三层 radial-gradient 椭圆——`ellipse 27% 135% at 33% 24%`（`--es-glow`）、`17% 115% at 78% 78%`（`--es-a`）、`17% 95% at 58% 95%`（`--es-b`），和 DSH 的 `.dcc-aurora` 同一组。
- **波浪光带**：SVG 里同一条波形画 8 遍——宽 `17 13 10 7 5 3 1.8 .78`，透明度 `.035 .04 .055 .08 .10 .13 .18 .72`；宽的当雾、细的当线。
- **动效**：注册 `--es-near-x` / `--es-far-x` / `--es-aur-x` / `--es-flow-x` 四条自定义属性，分别滚近层 7s、远层 21s、极光 10.5s，底渐变继续按 `--es-speed` 走。
- 原版的六档色板、流动填充、扫光、换档亮波、刻度点、光球呼吸与旋转光环、换档扩散环、渐变档位字全部保留；`prefers-reduced-motion` 与应用自身 `data-reduced-motion="true"` 仍会让所有动画停下。
- 实现全部落在 `Range-` 的 `background-image` 多层上（2 层 data-URI SVG + 3 层 radial-gradient + 底渐变），没有改选择器约定，也没有加节点。
- 和 DSH 的两点差别：远层星点在 DSH 里跟着档位的 light 色走，data-URI 里固定成白色；DSH 按 normal .45 / strong .78 调星空透明度，Codex 侧固定 1。

## 节奏参数（ChatGPT 版专有）

星云和波光的急促程度由单独的 `--es-level-pace` 控制（1 = DSH 原速，越小越快），再乘到三层星空动画上：近星 7s、远星 21s、极光 10.5s。底渐变仍按原版 `--es-speed` 走。

| 档位 | `--es-level-pace` | 近星 / 远星 / 极光 |
|---|---|---|
| 0 | 1.5 | 10.5s / 31.5s / 15.75s |
| 1 | 1.25 | 8.75s / 26.25s / 13.125s |
| 2 | 1 | 7s / 21s / 10.5s |
| 3 | .82 | 5.74s / 17.22s / 8.61s |
| 4 | .68 | 4.76s / 14.28s / 7.14s |
| 5 | .56 | 3.92s / 11.76s / 5.88s |

**闪电标（fast mode）**：只有原账号下的 ChatGPT 自家模型会出现它；DeepSeek 模型没有这个控件，`data-has-speed-control` 是 `false`。开着的时候滑块会带 `data-fast-mode="true"`，样式写成：

- `--es-pace` 再乘 `--es-fast-pace`（默认 `.8`，快两成）；
- 三层星空动画的缓动从 `linear` 换成 `cubic-bezier(.45, 0, .55, 1)`：每一圈先蓄一点、再涌一下、再收住，这样快而不飘，有呼吸的律动感；底渐变和扫光保持原来的线性。
- 想让它更克制／更冲，只改 `--es-fast-pace` 一个数就行（它只乘在星空三层上）。

本机实测（CDP 读 `animationDuration`）：档位 2 时 7s / 21s / 10.5s，fast mode 打开后 5.6s / 16.8s / 8.4s，缓动切到 `cubic-bezier(0.45, 0, 0.55, 1)`。

## DOM 约定

类名带 CSS Modules 哈希，选择器都用属性或前缀匹配，不要写完整类名。

| 目标 | 选择器 |
|---|---|
| 滑条容器 | `[data-model-picker-power-slider]` |
| 当前档位 | `[aria-valuenow="0..N"]`（位于 `[data-reasoning-slider]` 内） |
| 轨道 | `[class*="Track-"]` |
| 已填充部分 | `[class*="Range-"]` |
| 刻度点 | `[class*="TickRail"] > span[data-selected="true"]` |
| 滑块 | `[class*="ThumbWrapper"] > span` |
| 弹窗顶部档位字 | `[class*="ViewPanel"]:has([data-model-picker-power-slider]) [data-effort-header="true"] [class*="ViewToggleEffortLabel"]` |

应用更新后如果失效，先确认这几处属性和结构还在。

## 踩过的坑

1. `background: ... !important` 这种简写会把 `background-position` 一起带上 `!important`，把 keyframes 里的 `background-position` 动画压死。拆成 `background-image` / `background-size` / `background-repeat` 长写分开设。融合版的 11 层背景同理，只对 `background-image` / `background-size` / `background-repeat` 用 `!important`，把动画留给 `animation`。
2. 换档一次性动画靠 `:has([aria-valuenow="N"])` 切换选择器触发；切档后规则重新命中，动画自动重播，不需要 JS 监听。
3. 弹窗里可能同时存在两个 `ViewPanel`（正在显示的和预渲染的），只给包含滑条的那个 `ViewPanel` 下标题样式，避免误染隐藏面板。
4. 滑块的 `::after` 光环用 `mask` 做细环；旧内核若不支持会退化成实心色块。
5. 颜色变量要先用 `@property` 注册，`transition` 才能平滑过渡。

## 许可

MIT，版权与来源见上级目录的 `LICENSE` 与 `NOTICE`。
