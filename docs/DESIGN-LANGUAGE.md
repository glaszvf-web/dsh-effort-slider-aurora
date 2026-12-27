# 极光六色 · AURORA SIX 设计语言

> 版本 1.5 · 2026-12-28 · 适用：DSH 思考档位滑块（`dsh-codex-continuity` 极光六色主题，含可选的输入框胶囊入口）与 ChatGPT / Codex 桌面端极光六色皮肤（原版 v2.2、融合版 v4.2）。
> 作者：Aemeath（爱弥斯）· 许可：MIT。

## 一句话

一条暗玻璃滑轨，档位越高颜色越暖、光流越快。底色在流、高光在扫、光球在转、星尘在漂；六档色板从青蓝一路走到暖白，DSH 版最右再多一个 `∞`。

## 五条核心原则

1. **一档一色，色随档走。** 档位色只定义一组三元组 `(a, b, glow)` 加一个时长 `speed`；渐变、外沿氛围光、选中刻度点、滑块、旋转光环、换档扩散环、焦点描边、顶部档位字全部从同一组变量派生，没有第二套色值。
2. **越往右越通电。** 速度从 3.2s 递减到 0.8s，亮度、光晕与星点密度随档位递增；低档安静，高档像被点亮。
3. **一切挂在同一条时间轴上。** 所有持续动画都由 `--es-speed`（DSH 侧叫 `--dcc-es-speed`）派生：扫光是 `1.15×`，旋转光环是 `1.6×`，星云/光弧是 `1.6×`。改一个数，整条轨道同拍。
4. **能量只发生在已点亮的区间。** 流动渐变、星云、星尘、光弧都被填充条（`Range-` / `.dcc-fill`）裁剪；没走到的地方保持暗玻璃原样。
5. **默认静音。** 系统 `prefers-reduced-motion` 或应用自身 `data-reduced-motion="true"` 时所有动画停下，只留静止渐变；0 档之外的静音档（Off）不参与配色，保持中性灰。

## 色板令牌

| 档位 | 名称 | `--es-a` | `--es-b` | `--es-glow` | `--es-speed` |
|---|---|---|---|---|---|
| 0 | 青蓝 | `#5eead4` | `#38bdf8` | `rgba(56,189,248,.55)` | 3.2s |
| 1 | 靛紫 | `#818cf8` | `#c084fc` | `rgba(139,92,246,.58)` | 2.4s |
| 2 | 紫粉 | `#c084fc` | `#f472b6` | `rgba(232,121,249,.62)` | 1.7s |
| 3 | 玫橙 | `#fb7185` | `#fbbf24` | `rgba(251,113,133,.62)` | 1.25s |
| 4 | 鎏金 | `#fbbf24` | `#fb923c` | `rgba(251,191,36,.68)` | .95s |
| 5 | 暖白 | `#fef08a` | `#fb7185` | `rgba(254,240,138,.7)` | .8s |
| ∞（仅 DSH） | 莫比乌斯 | `#fef08a` | `#fb7185` | `rgba(254,240,138,.7)` | .8s |

三个颜色变量先用 `@property` 注册为 `<color>`，这样 `transition: --es-a .4s ease, --es-b .4s ease, --es-glow .4s ease` 才能让换档时整条轨道平滑变色。

## 材质层级（由下到上）

| 层 | 做法 | 参数 |
|---|---|---|
| 轨道 | 近黑玻璃底 + 内描边 + 内阴影 + 外沿氛围光 | `linear-gradient(180deg, rgba(16,17,32,.94), rgba(10,11,22,.94))`；`inset 0 0 0 .5px rgba(255,255,255,.16)`；`inset 0 1px 6px rgba(0,0,0,.55)`；`0 0 16px -6px var(--es-glow)` |
| 填充 | 双色三停流动渐变 | `linear-gradient(105deg, a 0%, b 50%, a 100%)`，尺寸 200% 100%，外发光 `0 0 12px 0 glow`，内顶高光 `rgba(255,255,255,.38)` |
| 扫光 | 窄白带横向扫过 | `linear-gradient(100deg, transparent 35%, rgba(255,255,255,.55) 50%, transparent 65%)`，尺寸 200% 100%，`mix-blend-mode: screen`，`opacity: .85` |
| 换档亮波 | 斜向亮带一次性冲过 | 宽 42%，`skewX(-18deg)`，`.7s ease-out`，峰值 `opacity .95` |
| 刻度点 | 选中点亮 | 白点 + `0 0 8px 1px glow, 0 0 2px rgba(255,255,255,.9)` |
| 光球 | 径向渐变玻璃球 | `radial-gradient(circle at 32% 28%, #fff 0%, a 48%, b 100%)`，1px `rgba(255,255,255,.78)` 边，`0 0 14px 2px glow` |
| 光环 | conic 细环旋转 | `conic-gradient(from 0deg, transparent 0deg, a 70deg, transparent 150deg, b 250deg, transparent 330deg, transparent 360deg)`，`mask` 留 2.5px 环，周期 `1.6×speed` |
| 扩散环 | 换档时一圈脉冲 | `box-shadow: 0 0 0 0 glow` → `0 0 0 16px transparent`，`.6s ease-out` |
| 档位字 | 渐变填字 + 柔光 | `linear-gradient(90deg, a, b)` 裁成文字色 + `drop-shadow(0 0 7px glow)`；静音档回中性灰 |

## 动效词典

| 名字 | 做什么 | 节奏 |
|---|---|---|
| `flow` | 渐变背景横移一圈 | `linear infinite`，`speed` |
| `sheen` | 扫光横移 | `linear infinite`，`1.15×speed` |
| `wave` | 换档亮波一次性掠过 | `.7s ease-out` |
| `breathe` | 光球亮度呼吸 | `2.8s ease-in-out infinite alternate`，`brightness 1 → 1.18` |
| `spin` | 光环旋转 | `linear infinite`，`1.6×speed` |
| `ring` | 换档扩散环 | `.6s ease-out`，一次 |
| `ribbon` | 光弧横向游动并轻微起伏 | `ease-in-out infinite alternate`，`1.6×speed`，位移 ±7%、旋转 ±1.1deg |

## 星空层：DSH 版怎么画的

DSH 版（`dsh-codex-continuity`）的极光六色不只是六色皮肤，它还复用了持续模式底座的 `.dcc-sky` 星空，三层叠在填充条上：

- **星云穹顶** `.dcc-aurora`：三个大椭圆光团——`ellipse 27% 135% at 33% 24%` 用 halo、`17% 115% at 78% 78%` 用 a 色、`17% 95% at 58% 95%` 用 b 色；`background-size: 50% 100%` 拼成一条可循环的带，`10.5s` 横移，延迟 `-2.1s`。
- **星尘近/远层** `.dcc-stream`：两块 240 单位无缝 tile 拼成 `viewBox 0 0 480 24` 的 SVG。远层 24 颗圆点（`r .42–.87`，透明度 `.48–.95`，深色用 a 色、浅色用白），`21s` 一圈；近层 14 颗，每 6 颗里第 3 颗是四角星（`M0 -2.5 Q.24 -.3 2.2 0 Q.24 .3 0 2.5 Q-.24 .3 -2.2 0 Q-.24 -.3 0 -2.5Z`），`7s` 一圈。位移 `translate3d(-50%,0,0) → translate3d(0,0,0)`，循环无缝。
- **波浪光带**：每层同时画 8 条同波形、不同粗细与透明度的描边——宽度 `[17, 13, 10, 7, 5, 3, 1.8, .78]`，透明度 `[.035, .04, .055, .08, .10, .13, .18, .72]`。宽的当雾、细的当线，所以能同时看到一条亮的涌浪线和它周围的柔光。
- 星空只在 `normal / strong / infinite` 档可见，三档都保持全亮（2.2.1 起取消了 normal `.45` / strong `.78` 的降透明），静音档不亮。两层描边都取 `var(--dcc-crest)`：远层 `opacity .9`、`21s`，近层 `opacity 1`、`7s`。远、近两道星线在每个思考档位都看得见，跟 ∞ 档一样。

## 星空层：Codex 融合版怎么原样搬进去

Codex 桌面端只能被注入一份 `<style>`，不能加 DOM。融合版 v4.0（`codex/effort-slider-fusion.css`）把 DSH 的星空 SVG 原样生成成 data-URI，叠在填充条的 `background-image` 上——同一套 SVG 路径、同一组星点坐标、同一组描边：

- **星尘近/远层**：近层 14 颗、远层 24 颗（每层在 SVG 里复制成 240 单位两块 tile），四角星路径、圆点半径 .42–.87、透明度 .48–.98 全部照 DSH 的 `noise()` 公式生成；两层分别为 480px 100% 的 tile，背景位移动画 7s / 21s 滚 240px。
- **星云穹顶**：`ellipse 27% 135% at 33% 24%`（`--es-glow`）、`17% 115% at 78% 78%`（`--es-a`）、`17% 95% at 58% 95%`（`--es-b`）三层 radial-gradient，tile 300px，10.5s 滚一圈。
- **波浪光带**：SVG 里同一条波形画 8 遍——宽度 `[17, 13, 10, 7, 5, 3, 1.8, .78]`，透明度 `[.035, .04, .055, .08, .10, .13, .18, .72]`。宽的当雾、细的当线，所以能看到一条亮的涌浪线加周围的柔光。
- **动画**：注册 `--es-near-x` / `--es-far-x` / `--es-aur-x` / `--es-flow-x` 四个自定义属性，四条 keyframes 分别驱动星尘、极光与底渐变；`--es-speed` 仍只控制底渐变与扫光、光环的节奏。
- 两边星线现在一致：远层与近层的描边都用 crest 色（DSH 为 `var(--dcc-crest)`，data-URI 里固定白色），DSH 非静音档也保持全亮（2.2.1 起）。档位色仍然来自同一套六色变量。

## 两端对照

| | DSH 版（极光六色主题） | Codex 原版 v2.2 | Codex 融合版 v4.2 |
|---|---|---|---|
| 载体 | DSH 插件：React 组件 + CSS | 纯 CSS 注入 | 纯 CSS 注入 |
| 档位 | 0–5 + `∞` 莫比乌斯 | 0–5 | 0–5 |
| 六色 / 流动 / 扫光 / 换档波 / 光环 / 呼吸 / 渐变字 | 有 | 有 | 有 |
| 星云穹顶 | 有（.dcc-aurora 三光团） | 无 | 有（同一组 3 层 radial-gradient） |
| 星尘 | 有（SVG 两层 38 颗，含四角星） | 无 | 有（同款 SVG 两层 38 颗 × 2 tile，含四角星） |
| 波浪光带 | 有（8 描边 SVG 波形） | 无 | 有（同款 8 描边 SVG 波形） |
| 换档速度联动 | 有 | 有 | 有 |
| 减少动效降级 | 有 | 有 | 有 |

Codex 融合版 v4.0 起，两边的星空层是同一套 SVG；v1.4 起 DSH 非静音档的星空也保持全亮、远层描边改用 crest，两边每个思考档位都能看到同一组远近双星线。两边共享同一套色板、时长、层级与节奏，切换宿主不会换一种“性格”。

## 一级档位入口：输入框胶囊（DSH 2.2.0 新增）

滑轨藏在模型菜单里时，调一次档要两次展开：先点开模型按钮，再找到推理等级那一行。2.2.0 起可以把入口换到输入框工具栏，变成一级入口。

- **胶囊**：输入框右侧多一枚 28px 高的按钮，左边一颗 7px 色点，文字是 `档位` 加当前档位（`高`、`Max`、`∞`）。
  - 色点与文字用档位 tone，light / dark 各一套：normal `#0e7490 / #67e8f9`，strong `#6d28d9 / #c4b5fd`，infinite `#a16207 / #fde047`，quiet `#6b7280 / #9ca3af`。
  - 胶囊圆角 999px，高 28px，细描边 `rgba(40,32,90,.12)`（深色 `rgba(196,181,253,.5)`），hover 时描边变成文字色并带一点同色柔光。
- **浮层**：点开胶囊，在按钮上方 8px 处浮出一张 300px 宽的圆角卡片（圆角 16px，背景暗玻璃 97% 不透明，`backdrop-filter: blur(14px)`，阴影 `0 18px 46px -12px rgba(0,0,0,.5)`）。
  - 第一行：小标题 `思考档位` + 右边 `更多设置`；中间只复用了原来的 `Rail`；底部一行提示 `拖动松手生效 · 拖到最右 ∞ 进入莫比乌斯`。
  - 浮层 fixed 定位，跟随按钮矩形，窗口尺寸或滚动变化时重算；点面板外或按 Escape 关闭；焦点自动落在滑轨上。
  - 拖到 ∞ 或点 `更多设置` 会打开完整设置页（配色、入口、定时、预算都还在那里）。
- **入口偏好**：`localStorage` 的 `dsh-codex-continuity.entry.v1`，默认 `menu`；可选 `capsule`。设置面板里 `档位入口` 一栏提供 菜单内 / 输入框胶囊 二选一，切回“菜单内”胶囊立刻消失。
- 两种入口共用同一个 store 和同一个 `Rail` 组件，档位写入、莫比乌斯开关、预览与键盘行为完全一致。

## 节奏参数：档位越高越急促（Codex v4.1）

DSH 版的星空动画本来就是固定节拍（近星 7s、远星 21s、极光 10.5s）。Codex 融合版 v4.1 单独加了一个节奏参数 `--es-level-pace`：1 为 DSH 原速，往下越小越快，乘到三层星空动画的时长上。

| 档位 | `--es-level-pace` | 近星 / 远星 / 极光 |
|---|---|---|
| 0 | 1.5 | 10.5s / 31.5s / 15.75s |
| 1 | 1.25 | 8.75s / 26.25s / 13.125s |
| 2 | 1 | 7s / 21s / 10.5s |
| 3 | .82 | 5.74s / 17.22s / 8.61s |
| 4 | .68 | 4.76s / 14.28s / 7.14s |
| 5 | .56 | 3.92s / 11.76s / 5.88s |

**闪电标 / fast mode**：只有原账号下的 ChatGPT 自家模型有这个控件，DeepSeek 模型没有（`data-has-speed-control="false"`），但滑块根节点的 `data-fast-mode` 一直在。开启时（`data-fast-mode="true"`）：

- `--es-pace = calc(var(--es-level-pace) * var(--es-fast-pace, .8))`，快两成；
- 星空三层的缓动从 `linear` 换成 `cubic-bezier(.45, 0, .55, 1)`，每圈先蓄后涌再收，带呼吸的律动，不做成一味加速的死快；
- 底渐变、扫光保持原来的线性节奏（`--es-speed`）。

实测（CDP 读 `Range` 的 computed `animationDuration`）：档位 2 是 7s / 21s / 10.5s / 1.7s；fast mode 开则 5.6s / 16.8s / 8.4s / 1.7s，缓动切到 `cubic-bezier(.45, 0, .55, 1)`。

**fast mode 的原生遮罩（v1.5 修）**：打开闪电后，原生会在 `Range` 里插入 `Field- > Fill- > Mask- > Canvas`，用一张蓝紫渐变 canvas 盖住背景，任何 `Range` 背景都会被它遮掉。两份 Codex 皮肤加 `[data-model-picker-power-slider] [class*="Field-"] { display: none !important; }` 摘掉这层装饰，星空、六色和双星线在 fast mode 下照常显示，只保留更快的节奏。DSH 端没有这层，不受影响。

## Do / Don't

- Do 只从 `(a, b, glow, speed)` 派生新元素；新增一层之前先问它属于哪个节奏。
- Do 新星点放进与现有 tile 同宽的重复层里，保持无缝；新动画在 `prefers-reduced-motion` 与 `data-reduced-motion="true"` 下一起停。
- Don't 在填充条上用 `background` 简写带 `!important`，会压死 `background-position` 关键帧；拆成长写。
- Don't 给暗玻璃外的面板加彩光，能量只留在轨道里。
- Don't 用高于 1.0 的白描边或超过 16px 的扩散环；扩得太大就抢视线了。

## 参考实现

- `codex/effort-slider.css` —— Codex 原版极光六色（v2.2）
- `codex/effort-slider-fusion.css` —— Codex 融合版（v4.2）
- DSH 版在根目录 `lib/client.js`（底座 [guishen101/dsh-codex-continuity](https://github.com/guishen101/dsh-codex-continuity)，其上游 [Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)）
- 本仓库：https://github.com/glaszvf-web/dsh-effort-slider-aurora

MIT License。
