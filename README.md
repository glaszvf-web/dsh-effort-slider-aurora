# 极光六色 · DSH 思考档位滑块

把 DeepSeek Harness 模型菜单里的推理档位，换成一条会呼吸的滑轨。

起因很简单：看腻了那个小小的档位胶囊。Claude Code 先给 Codex 做了一套六档变色的发光皮肤，我觉得那个味道对了，就把它搬到了 DSH 上；后来又在底座上接了 `∞` 的莫比乌斯模式。

## 现在长这样

- **极光六色**（默认）：0 青蓝、1 靛紫、2 紫粉、3 玫橙、4 鎏金、5 暖白。换档时整条轨道跟着换色，还带流动渐变、扫过的高光、滑块上的呼吸光和旋转光环；松手那一下会弹出一圈扩散环、冲过一道亮波。
- 顶部的档位字是渐变填色加柔光；刻度点、滑块、焦点描边都跟着档位色走。
- 也保留了 `DSH 蓝` 和 `星云紫` 两套旧配色，右键底部模型名或点滑轨上方的档位名，进配置面板就能切。
- 开了系统的减少动效，会自动退成静止渐变。

## 莫比乌斯（∞ 持续）

拖到最右端的 `∞` 档，就是莫比乌斯模式，意思是这件事没完——它会顺着当前目标一直往下做。

- **不定时**：空闲时自动续轮，直到目标完成、受阻、被手动暂停或碰到预算上限。
- **定时**：1 到 10080 分钟随便设，到点自动停。
- **Token 预算**：可以设上限，用完就暂停（最后一次调用可能稍微超一点，这是 DSH 的宿主机 Behavior）。
- 可以填目标与用量，也可以在运行中拖回普通档，随时暂停。

这部分机制的**署名**：`∞ 持续档`、定时、Token 预算与目标续轮来自 **[guishen101/dsh-codex-continuity](https://github.com/guishen101/dsh-codex-continuity)**（MIT），这一支仍沿用它的代码与许可；它的上游是 **[Microqian2th/dsh-codex-effort-slider](https://github.com/Microqian2th/dsh-codex-effort-slider)**（MIT）。我们做的是把它和极光六色皮肤揉在一起：改了默认主题，把持续模式的显示名换成莫比乌斯，并修了拖动时闪烁、藏掉了弹层的滚动条。版权声明一行没删，完整链路见 [NOTICE](./NOTICE)。

## 安装与使用

把本仓库作为本地插件目录装进 DSH，或者在插件市场里用 `github:<账号>/dsh-effort-slider-aurora`。需要 DSH `0.3.0-rc.2` 与 Node 22+。

- 鼠标：在滑轨上点按或拖动预览，松手写入档位；拖到 ∞ 即开。
- 键盘：方向键逐档，Home/End 到两端，Enter / 空格打开设置，Esc 取消拖动。
- 设置入口：滑轨上方的档位名，或右键底部的模型按钮。

> 提醒一句：莫比乌斯会反复调用你选的模型，用的是你的额度。建议配合定时或 Token 预算。

## 自检

```powershell
node --check lib/client.js
node --check lib/index.js
node --test
```

测试隔离 `DSH_HOME`，不碰真实会话与模型；当前 28 个测试全过。包内标识仍是 `dsh-codex-continuity`，避免影响已装用户的接口与状态目录。

## 许可

MIT。见 [LICENSE](./LICENSE) 与 [NOTICE](./NOTICE)。Copyright (c) 2026 guishen101 · dsh-codex-effort-slider contributors · Aemeath。
