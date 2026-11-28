---
title: "为什么光子设计正在变成系统级难题"
sourceTitle: "Why Photonic Design Is Becoming a System-Level Challenge"
sourceUrl: "https://semiengineering.com/why-photonic-design-is-becoming-a-system-level-challenge/"
requestedUrl: "https://semiengineering.com/why-photonic-design-is-becoming-a-system-level-challenge/"
sourceAuthor: "Chris Maloney（Keysight Technologies）"
author: "Chris Maloney"
sourcePublishedAt: "2026-11-24"
publishDate: "2026-11-24"
type: "厂商技术博客（Keysight 光电子产品线；VPIphotonics 仿真案例，非同行评议）"
language: "zh-CN"
sourceLanguage: "en-US"
translationMethod: "baoyu-url-to-markdown 主线被本站 reCAPTCHA 门禁阻断 → 授权 fallback：静态 HTTP HTML + vendored Defuddle 抽取（见 00-fetch-log.md）→ baoyu-translate refined（分析 → 提示 → 全文翻译 → 数字机械核对）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-28"
sourceFigureCount: 4
tags:
  - 光电子
  - 光链路设计
  - VCSEL
  - 多模光纤
  - 系统级仿真
  - 硬件与基础设施
pipelineRunId: "20261128-semiengineering-photonic-design"
pipelineSource: "translate/20261128-semiengineering-photonic-design/works-ready/why-photonic-design-system-level-challenge-translation.md"
---

# 为什么光子设计正在变成系统级难题

> 一个元件可以满足自身的设计指标，却仍在作为完整光链路的一部分时表现出不同的行为。

*2026 年 11 月 24 日 — 作者：Chris Maloney*

光子工程师在多个层级上做设计决策。

激光器有自己的性能要求，光纤也有。两者之间的接口又引入另一组变量。最终，这些单独的元件必须作为一个完整光链路的一部分协同工作。

**如果每个单独的部分都达到了各自的设计指标，整个系统就会按预期表现吗？**

不一定。

是德科技（Keysight）EDA-Photonics Design（VPIphotonics）针对短距数据中心链路的一项研究，提供了一个有用的例子。两条多模 VCSEL 通道被设计成具有相近的信号特性，并在一条宽带多模光纤上进行了评估。然而，当作为完整的传输链路来评估时，这两条通道给出了不同的结果。

![](imgs/why-photonic-design-system-level-challenge/img-001-two-multimode-vcsel-channels.webp)

要理解这种性能差异，必须跳出任何单个元件来看。

## 两个波长的故事

这项 VPIphotonics 研究对 26.5625 GBaud PAM4 信号在 150 米宽带多模光纤上的传输进行了建模，所用 VCSEL 通道分别工作在 850 nm 和 910 nm。每个 VCSEL 都按四个横向模式建模，链路模型纳入了耦合条件与接收机模型。

![](imgs/why-photonic-design-system-level-challenge/img-002-850-910nm-vcsel-link-setup.webp)

**采用多模 VCSEL 与 OM4 光纤的 25 Gbaud PAM4 传输。**（译者注：正文写作 26.5625 GBaud，此处图注为 25 Gbaud，两处数字按原文原样保留。）

乍看之下，两条通道似乎不相上下。

计算得到的 3 dB 带宽在 850 nm 处为 27.0 GHz，在 910 nm 处为 27.8 GHz。

但事情并没有到此结束。

当对整个链路进行仿真时，经过 150 米传输后结果出现了分化：850 nm 通道的表现优于 910 nm 通道。通过考察两条通道的背靠背（back-to-back）性能可以得出结论：性能差异源自多模光纤的损伤。

![](imgs/why-photonic-design-system-level-challenge/img-003-850-910nm-link-performance.webp)

**对 850 nm 与 910 nm 通道在 150 米传输后的系统级仿真显示：尽管 VCSEL 调制带宽相当，传输性能却不同。**

### 为什么相近的元件指标没有带来相近的链路性能？

研究发现，仅凭光纤带宽指标无法完全预测系统性能。链路质量取决于以下因素之间的相互作用：

- VCSEL 模式结构
- 模间色散
- 色度色散
- 光纤的差分模式时延（Differential Modal Delay, DMD）
- 随波长变化的行为

这是一个重要的区别。

元件级指标描述的是设计中重要的一部分，但不一定能描述该元件与链路中其他元件相互作用时会发生什么。

对于短距光链路而言，发射机、注入条件、光纤、模式行为与接收机都对最终结果有贡献。

研究系统级性能可以揭示系统的局限，并有助于确定最大传输距离、最佳入纤功率以及合适的驱动条件。此外，它还能预测在相同元件下更高数据率的系统性能。这些发现可以反馈到元件设计中，例如推动延长 VCSEL 的带宽极限。于是设计过程变成迭代的：从元件设计到系统设计，再回到元件优化。这种相互依赖凸显了对集成设计工具的需求。

## 系统大于其各项指标之和

VCSEL 的例子说明了光子工程中更广泛的挑战。

**在器件层面**，工程师需要对光学与物理行为进行准确表征。

**在元件层面**，他们需要理解各个**器件**如何协同工作。

**在系统层面**，问题又变了：

**完成的设计能否在目标应用中交付所需性能？**

在研究中描述的 VPIphotonics 框架里，一条光链路由参数化构件搭建而成，包括激光器、耦合器、光纤、光电探测器、滤波器、接收机模块与分析工具。

这使工程师可以从"这个元件是否满足指标？"推进到"这个元件如何影响整个系统的性能？"

![](imgs/why-photonic-design-system-level-challenge/img-004-vpi-photonic-design-levels.webp)

### 把元件行为连接到链路级结果

考虑 VCSEL 到光纤的接口。

注入条件会影响激发哪些光纤模式。在 VPIphotonics 模型中，VCSEL 与光纤之间的耦合可以考虑横向偏移、角度倾斜、轴向间距、耦合损耗以及两个器件的模场等因素。

光纤引入了额外的考量，包括模场分布、有效折射率、DMD、色度色散、衰减、群时延与模式耦合。

这些效应在真实工作链路中没有一个是独立存在的。工程价值在于理解它们如何共同影响系统级结果。

### 从仿真到系统级验证

对于多模链路应用，VPIphotonics 框架包含针对以下测量的虚拟测试台：

- 差分模式时延（DMD）
- 有效模式带宽计算值（Effective Modal Bandwidth Calculated, EMBc）
- 环入通量（Encircled Flux, EF）（译者注：EF 指光纤注入端近场光斑的能量径向分布，用于规范多模光纤的注入条件。）

这项研究还评估了完整的系统输出，包括眼图与符号错误率。

这在仿真的元件行为与工程师用来评估成品链路的测量之间建立了有用的连接。

在 850/910 nm 的例子中，正是这种系统语境暴露出了 VCSEL 带宽指标本身无法预测的性能差异。

### 把这个思路扩展到单条数据中心链路之外

"我需要仿真到哪个层级，才能回答我正试图解决的问题？"

当问题在于光子元件的物理行为时，详细的器件仿真仍然重要。

当单个器件相互作用、在单个元件内完成某项功能时，元件级或电路级仿真变得重要。

系统级仿真补充了应用语境，用来考察元件与电路如何影响整个光学系统的性能。

这些是同一个工程问题的不同视角。

## 把器件、元件与系统的视角结合起来

随着 VPIphotonics 加入是德科技，更广阔的机会在于跨多个抽象层级审视光子设计。

目标并不是简单地多做仿真，而是为每个工程问题选用合适的抽象层级，并理解一个层级上的决策如何影响另一个层级的性能。

850/910 nm 的例子说明了这一点为何重要。相近的元件指标没有带来完全相同的链路行为；当把 VCSEL、注入条件、光纤特性与接收机之间的相互作用放到系统级来评估时，差异才变得清楚。

随着光子系统变得日益复杂，这种系统语境对于在投入硬件之前做出明智的设计决策可能越来越重要。

通过把元件设计与系统性能直接连接起来，工程师可以依据应用需求而不是孤立的器件指标来工作。这闭合了系统架构师与元件设计师之间的回路，带来更快的开发周期、更高效的权衡，以及针对真实部署优化的方案。

### 了解更多

了解该示例背后的建模细节，包括多模 VCSEL 行为、耦合、光纤传播与完整链路性能。阅读白皮书：[VCSEL-Based Links for Datacenter Applications](https://www.keysight.com/us/en/assets/3126-1935/white-papers/Modeling-VCSEL-Based-Multimode-Links-for-Short-Reach-Datacenter-Applications.pdf)（《面向数据中心应用的基于 VCSEL 的链路》）。

### Chris Maloney

Chris Maloney 是是德科技（Keysight Technologies）光子产品组合业务拓展总监。
