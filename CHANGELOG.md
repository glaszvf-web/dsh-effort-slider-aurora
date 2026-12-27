# 更新记录

## 2026-12-28 · 2.2.2

- 修复原账号 ChatGPT 模型的闪电标（fast mode）一开皮肤变蓝：原生会在 `Range` 里插入 `Field- > Fill- > Mask- > Canvas` 的蓝紫光效层盖住背景。两份 Codex 皮肤（原版 v2.2 / 融合版 v4.2）都加 `[data-model-picker-power-slider] [class*="Field-"] { display: none !important; }` 摘掉这层，六色星空在 fast mode 下照常显示，节奏继续按 `--es-fast-pace` 再快两成。DSH 端 2.2.1 的双星线不变。
- 实机验证：开闪电后 `data-fast-mode=true`、Field 计算样式 `display:none`、Range 背景仍是两层星空 SVG，动画仍走 fast 节奏。新增回归测试，`node --test` 39 个通过。
- 设计语言 v1.5。

## 2026-12-28 · 2.2.1

- DSH 滑轨：每个思考档位都亮起远、近两道星线。原来 `normal` 星空透明度 `.45`、`strong` `.78`，把远层那根线压得看不见，只剩 ∞ 档两条；现在三档都不再降透明度，远层描边改用 `var(--dcc-crest)`、透明度 `.9`，跟 ∞ 档一个样。
- 静音档（Off）仍保持灰色静默；减少动效降级不变。新增回归测试，`node --test` 38 个通过。
- 设计语言 v1.4。

## 2026-12-21 · Fusion v4.1（Codex 皮肤）

- 节奏参数 `--es-level-pace`：档位 0→5，近星从 10.5s 递减到 3.92s（远星 31.5→11.76s、极光 15.75→5.88s）。
- 闪电标适配：`[data-fast-mode="true"]` 时 `--es-fast-pace`（默认 .8）再快两成，星空缓动从 linear 换成 `cubic-bezier(.45,0,.55,1)`，有涌律不疯跑。DeepSeek 模型没有这个控件，但属性一直在，样式通用。
- 设计语言 v1.3。

## 2026-12-21 · Fusion v4.0（Codex 皮肤）

- Codex 融合版重做：把 DSH 的整层星空（远 24 / 近 14 颗星的 SVG、8 描边波浪光带、三层椭圆极光）原样搬进 data-URI 背景，替换 v3.1 那套渐近似的白雾与椭圆弧。
- 版本：融合版 v4.0（后升到 v4.1），设计语言 v1.2（后升到 v1.3）；DSH 插件仍为 2.2.0。

## 2026-12-21 · 2.2.0

- DSH 插件：新增可选的 **输入框胶囊** 档位入口（设置 → 档位入口 → 菜单内 / 输入框胶囊），默认仍为菜单内滑轨。胶囊点开就是一条滑轨和 ∞，不用先进模型菜单。
- DSH 插件：极光六色为默认主题；持续模式、定时、Token 预算照旧。
- Codex 桌面版：新增 `codex/` 目录，收入原版极光六色皮肤 v2.1 与纯 CSS 融合版（后升到 v4.0）。
- 文档：新增 `docs/DESIGN-LANGUAGE.md`（极光六色设计语言，后升到 v1.2）与 `codex/README.md`；根 README 补上胶囊用法截图。
- 自检：`node --test` 36 个测试通过（DSH 原 28 + 入口胶囊 3 + Codex 皮肤 5）。

## 2026-12-21 · 2.1.2

- DSH 插件：新增第三套“极光六色”主题并设为默认；改名莫比乌斯、修拖动闪烁、隐藏滚动条。

## 2026-12-20 及更早

- 底座与持续模式：guishen101/dsh-codex-continuity（MIT），其上游 Microqian2th/dsh-codex-effort-slider（MIT）。

