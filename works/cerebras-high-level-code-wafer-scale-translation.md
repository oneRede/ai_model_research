---
title: "高层代码，晶圆级性能"
sourceTitle: "High-level code, wafer-scale performance"
sourceUrl: "https://www.cerebras.ai/blog/high-level-code-wafer-scale-performance"
requestedUrl: "https://www.cerebras.ai/blog/high-level-code-wafer-scale-performance"
sourceAuthor: "Michael James（Cerebras Systems 联合创始人、先进技术首席架构师）"
author: "Michael James"
sourcePublishedAt: "2026-11-16"
publishDate: "2026-11-16"
type: "厂商技术博客（产品发布 + 编译器机制说明 + 应用基准）"
language: "zh-CN"
sourceLanguage: "en-US"
translationMethod: "baoyu-url-to-markdown（generic 适配器 / Defuddle）→ 回原页逐类对账（段落/标题/代码块/表格/外链/媒体）→ 补回 Defuddle 未导出的 CSS 合成图（附录 A）→ baoyu-translate refined（分析 → 提示 → 全文逐段翻译 → 数字/链接机械核对）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-01"
sourceFigureCount: 2
sourceVideoCount: 2
archivedVideoPosters: 2
tags:
  - 晶圆级引擎
  - 编译器
  - 数据流架构
  - 科学计算
  - 世界模型
  - 智能体编程
  - 硬件与基础设施
pipelineRunId: "20261201-cerebras-high-level-code"
pipelineSource: "translate/20261201-cerebras-high-level-code/works-ready/cerebras-high-level-code-wafer-scale-translation.md"
---

# 高层代码，晶圆级性能

## 推出 Tungsten 与 Aviary

*Michael James，Cerebras Systems 联合创始人、先进技术首席架构师*

上个月，我们的一位研究员在一块 Cerebras 晶圆 98% 的面积上跑了一次等离子体物理仿真。代码的每一行都是一个编程智能体写的。

今天我们发布让这件事成为现实的工具。Tungsten 是一门语言加一个编译器，让人可以用高层抽象为 Cerebras 晶圆级引擎（Wafer-Scale Engine，WSE）编程，而不牺牲性能。Aviary 则是用它写成的一组高性能应用与教程。

现代科学的很大一部分靠仿真推进：金属在反应堆内如何老化，海啸如何横穿大洋，等离子体在电场中如何运动。这类仿真沿时间以极小的步长往前走，而给超级计算机加更多芯片并不会让每一步更快。一块晶圆可以。在某些问题上，它比最大的超级计算机快几百倍，把一年的计算量压成几天。

这个速度改变的是 AI 在科学上能做什么。当一次仿真快到可以与 AI 模型并排运行，它就成了 AI 的世界模型，于是 AI 可以拿成千上万个设计去撞真实的物理规律。而 AI 智能体现在可以自己把这些仿真写出来。Tungsten 把这一切交到不是硬件专家的科学家手里。

![](imgs/cerebras-high-level-code-wafer-scale/fig-pic-electron-beam.png)

#### 智能体写的粒子网格算例：一束电子进入氩等离子体，一个网格单元对应一个核心。

### 硬件给了什么

晶圆级引擎是一台拥有 90 万个核心的数据流机器，核心多到可以当作一个连续体：计算铺在本地内存之上，由片上的 fabric（网状互联）连成一片。数据到达某个核心，就触发消耗这份数据的那段计算。访问模式寄存器（access pattern register）在多个多维数组与 fabric 数据流上行走，因此地址算术不花任何指令。

一条指令可以把整个循环当作操作数。核心之间靠在 fabric 上发消息互相调用函数，基于事件的控制流取代了轮询和分支。

循环与控制的开销由硬件承担，所以哪怕循环体很短，核心也能跑到接近峰值。把问题摊薄到整块晶圆上，它会一直变快——越过其他机器开始停滞、变慢的那个点之后依然如此。但传统编译器无法对这套机制做推理。给它编程一直是最难的一环。

### 抽象的鸿沟

以前的编译器把这些特性以 intrinsics（内建函数）的形式暴露出来。标量代码没问题；任何要用到向量、流或事件硬件的代码，都必须显式调用它们。实践上，每一个非标量程序都写得接近汇编。

描述符要手工配置，任务与事件之间的连线要手工接，fabric 路由要手工排。我们自己就有大量代码是这么写出来的。它很快，但需要很深的功力，而且写出来的东西难读、难改、难复用。

### 一台为机器建模的编译器

Tungsten 填上了这道鸿沟。它的记法在数学上自然，又针对机器的特性做了适配，所以代码读起来接近算法在教科书里的形式。编译器内部带着整个架构的模型，把代码映射到访问模式寄存器、事件驱动任务、fabric 调用，以及承载循环的指令上。

下面是教程里 Jacobi 模板更新的核心：

```
∀p ∀q v[p][q] <- u[p][q+1] + u[p+2][q+1];
∀p ∀q v[p][q] <+- u[p+1][q];
∀p ∀q v[p][q] <+- u[p+1][q+2];
∀p ∀q u[p+1][q+1] <- 0.25 * v[p][q];
```

每一行都是对整个数据块的循环，每一行都编译成一条向量指令。`<+-` 表示向目标累加，作用类似 `+=`。没有描述符设置，也没有任务连线，只有模板本身。

几十年前，编译器就不再要求程序员自己分配 CPU 寄存器了：什么进寄存器由编译器决定，寄存器不够用时溢出到内存。对晶圆上更复杂的资源——访问模式、循环定义、fabric socket 与微线程（microthread）——Tungsten 做的是同一件事。代价模型与优化 pass 在看得见整个程序的前提下分配这些资源，并在程序运行过程中换入换出。因为这些决定归编译器所有，日后重构一份代码是改一改，而不是重写。

### Aviary

![](imgs/cerebras-high-level-code-wafer-scale/fig-aviary-birds-wafer.png)

#### Aviary 的项目被画成插着钨丝（tungsten filament）的鸟，聚集在铜晶圆（copper wafer）的裸片网格上。

> **译者注**：原页这张图不是一张位图，而是用 HTML/CSS 拼出来的：铜晶圆裸片网格的底图上停着 4 只鸟，另有 2 只鸟以入场动画飞入、落在 PIC 与 MD 的位置，6 个项目各配一个可点击热点，指向 labs.cerebras.ai 上对应的项目页（PIC、MD、SNAP、HPCG、FFT、SWE）。抓取工具对「CSS 背景图 + 绝对定位热点」拼出的图完全无感，这个块连同图注一起没有进入导出稿；本地归档保留的是底图（含 4 只停驻的鸟），两张飞入鸟的透明 PNG 与热点链接记在源快照 `source.md` 的附录 A。飞入动画与悬停交互无法在静态档案里复现。

Aviary 里有若干份代码，在各自算的东西上都属于全世界最快的一档：

- SNAP 是核辐射输运程序的标准代理，在单台 CS-4 上跑到 1.6 PFLOP/s，超过了 El Capitan 超级计算机上的 10,800 张 GPU。
- HPCG 是用来在真实稀疏负载上给超级计算机排名的基准，在单台系统上达到 1.04 PFLOP/s。
- 我们的晶圆级分子动力学比 Frontier（全世界最大的超级计算机之一）快 748 倍 \[3\]。

Aviary 即将加入一个设计优化器：它把一个 AI 模型和一个充当世界模型的物理仿真耦合起来，两者都跑在晶圆上。如果你在 SC26 现场，欢迎到我们的展台看看。

这些应用从紧凑的模板代码一直到完整的科学应用；更小的教程示例则一步一步教这门语言。

<video controls src="imgs/cerebras-high-level-code-wafer-scale/video-gray-scott.mp4" poster="imgs/cerebras-high-level-code-wafer-scale/poster-gray-scott.jpg"></video>

Aviary 教程代码跑出的 Gray-Scott 反应扩散图案，约 50 行 Tungsten。

> **译者注**：原页此处是一个静音自动循环播放的短视频，展示 Gray-Scott 反应扩散图案随时间的演化。动画已按原始 mp4 归档，封面帧另存为 poster；不支持 `<video>` 的阅读器只会看到封面帧。

| 应用 | **计算内容** |
| --- | --- |
| [热传导方程](https://labs.cerebras.ai/projects/heateq9pt/) | 二维温度场，九点模板 |
| [反应扩散](https://labs.cerebras.ai/projects/gray-scott/) | 两种反应、扩散化学物质的 Gray–Scott 模型 |
| [浅水方程](https://labs.cerebras.ai/projects/swe/) | 旋转星球上的海洋与大气波动（论文）；Aviary 收录的是简化盆地的[版本](https://arxiv.org/abs/2511.11542) |
| [SNAP](https://labs.cerebras.ai/projects/snap/) | 用于核建模的确定性粒子输运 |
| [HPCG](https://labs.cerebras.ai/projects/hpcg/) | 27 点稀疏求解，多重网格预条件的共轭梯度 |
| [FFT](https://labs.cerebras.ai/projects/fft/) | 分布式快速傅里叶变换 |
| [分子动力学](https://labs.cerebras.ai/projects/mdlj/) | 短程 Lennard–Jones 相互作用 |
| [嵌入原子法 MD](https://labs.cerebras.ai/projects/eam/) | 面向金属合金的表格化嵌入原子势 |
| [粒子网格](https://labs.cerebras.ai/projects/pic/) | 等离子体中的电子束，电磁模型配隐式 Maxwell 求解器 |
| [高阶流体动力学](https://labs.cerebras.ai/projects/fem/) | 二维高阶拉格朗日可压缩流体动力学 |
| 基于强化学习的设计优化 \[即将发布\] | 一个 AI 模型针对充当世界模型的物理仿真来优化设计 |

这些应用中有不少源自我们与美国国家核安全管理局（NNSA）「先进内存技术」（Advanced Memory Technology）计划下、与桑迪亚、劳伦斯利弗莫尔、洛斯阿拉莫斯国家实验室的合作 \[5, 6\]。分子动力学相关的应用建立在 2024 年那次合作中入围戈登·贝尔奖（Gordon Bell Prize）决赛的工作之上。它们不是同一份代码，但那个成果已经用上了 Tungsten 的早期版本 \[2\]。

<video controls src="imgs/cerebras-high-level-code-wafer-scale/video-gresho.mp4" poster="imgs/cerebras-high-level-code-wafer-scale/poster-gresho.jpg"></video>

Gresho 涡——高阶流体动力学的经典测试算例——展示在一个随物质一起运动的网格上。

> **译者注**：原页此处同样是静音自动循环的短视频，展示 Gresho 涡在随物质运动的网格上的演化。动画与封面帧的归档方式同上。

### 为智能体写代码而生

粒子网格这份代码展示了在 Tungsten 上做智能体编程是什么样子。粒子在电磁场作用下运动，并在核心之间迁移；一个隐式求解器根据粒子的位置与速度，在分解后的网格上算出场。

一位研究员，一个编程智能体，大约两周，全程在一个聊天窗口里。智能体照着已发表的算法把代码写了出来，用开源代码 XOOPIC 校验了自己的参考实现，又跑了一个仿照 EMPIRE 等离子体代码构造的问题。过程中它自己写了测试、图和文档，还自己找出并修掉了自己的 bug。完整运行在单台系统上每秒推进 6,000 万个粒子、7,200 个时间步，即每秒 4,300 亿次粒子更新。（对不是等离子体物理学者的人来说，这个数字非常快。）

Tungsten 的参考实现完整到足以这样工作，所以你几乎零启动成本就能试用 Tungsten。不过也请自己学一学：总得有人盯着智能体别跑偏。

### 拓展能力的边界

我们的使命是拓展 AI 与科学的边界。当一份高性能代码不再需要专家来写，值得一试的问题就多了。

同一份 Tungsten 代码既能跑在一块晶圆上，也能跨集群跑。我们的全球海啸仿真跑在一个由 64 块晶圆组成的 AI 部署上 \[1\]，而这类部署可以扩展到 2,048 台系统 \[4\]。

我们很高兴发布 Tungsten 与 Aviary，希望它们对你和我们一样有用。全部内容已上线：[labs.cerebras.ai](https://labs.cerebras.ai/)。

### 参考文献

1. T. Oppelstrup et al., "[Beyond Exascale: Dataflow Domain Translation on a Cerebras Cluster](https://arxiv.org/abs/2511.11542)," SCA/HPCAsia 2026.
2. K. Santos et al., "[Breaking the Molecular Dynamics Timescale Barrier Using a Wafer-Scale System](https://arxiv.org/abs/2405.07898)," SC24, ACM Gordon Bell Prize finalist.
3. "[Breaking the mold: Overcoming the time constraints of molecular dynamics on general-purpose hardware](https://doi.org/10.1063/5.0249193)," Journal of Chemical Physics 162(7), 2025.
4. Cerebras Systems, "[Cerebras Systems Unveils World's Fastest AI Chip with Whopping 4 Trillion Transistors](https://www.cerebras.ai/press-release/cerebras-announces-third-generation-wafer-scale-engine)," press release, March 2024.
5. Sandia National Laboratories, "[Investigating stockpile stewardship applications for world's largest computer chip](https://newsreleases.sandia.gov/cerebras_research/)," news release, October 2022.
6. Sandia National Laboratories, "[The Advanced Memory Technology program kicks off round three with Cerebras](https://www.sandia.gov/research/news/advanced-memory-technology-program-kicks-off-round-three-with-cerebras/)," August 2025.
