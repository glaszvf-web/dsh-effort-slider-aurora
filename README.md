# DSH 思考档位滑块 · 极光六色 × 莫比乌斯

> 在 DeepSeek Harness 的模型菜单里，把推理档位换成一条会呼吸的滑轨。六档配色、流光与光环来自 Claude Code 写的 Codex 皮肤；最右端的 ∞ 档叫 `莫比乌斯`，可以把一次提问变成持续推进的目标。

## 亮点

- **极光六色**（默认主题）：0 青蓝 → 1 靛紫 → 2 紫粉 → 3 玫橙 → 4 鎏金 → 5 暖白。暗玻璃轨道、氛围光、双色流动填充、白色高光扫过、刻度点发光、发光球滑块、呼吸光、旋转光环、换档扩散环与亮波、渐变档位字。
- **莫比乌斯模式**：把滑轨拖到最右端 ∞ 即启用。支持不定时、定时（1–10080 分钟）、Token 预算、目标与用量；空闲会话待命，达到预算或完成后自动结束。
- 另附 DSH 蓝、星云紫两套原主题；滑轨设置面板里可切换。
- 拖动时逐档换色与动效完整保留；开启 `reduce motion` 后降级为静态渐变。

## 安装

把本仓库作为本地插件目录装进 DSH（插件 → 添加插件 → 本地目录）。或发布到 GitHub 后：

```
github:<你的账号>/dsh-effort-slider-aurora
```

需要 DSH `0.3.0-rc.2`（engines.dsh）与 Node 22+。

## 使用

- 打开模型菜单，在滑轨上点按或拖动：松手写入档位；拖到 ∞ 即开启莫比乌斯模式。
- 点击滑轨上方的档位名（或右键底部模型名）打开设置：滑轨配色、莫比乌斯开关、定时、目标与 Token 预算。
- 键盘：方向键逐档，Home/End 到两端，Enter/空格开设置，Esc 取消拖动。
- 费用提示：莫比乌斯会反复调用所选模型并使用额度；建议设定时或 Token 预算。

## 开发与自检

```powershell
node --check lib/client.js
node --check lib/index.js
node --test
```

测试隔离 `DSH_HOME`，不访问真实模型与对话。当前 28 项测试全过。

## 来源与许可

MIT。完整版权行见 [LICENSE](./LICENSE)，来源链与改动清单见 [NOTICE](./NOTICE)。

- 滑轨与莫比乌斯机制的底座：[guishen101/dsh-codex-continuity](https://github.com/guishen101/dsh-codex-continuity)（MIT）
- 再上游：[Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)（MIT）
- 极光六色皮肤移植自 Claude Code 做的 codex-effort-slider（MIT，自产）
