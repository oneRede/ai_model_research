---
title: "WaferSim：利用晶圆级空间架构实现大规模并行 RTL 仿真"
sourceTitle: "WaferSim: Exploiting Wafer-Scale Spatial Architectures for Massively Parallel RTL Simulation"
sourceUrl: "https://arxiv.org/abs/2612.14096"
arxivId: "2612.14096"
sourceAuthor: "Soheil Gholami Shahrouz, Yulang Luo, Vaughn Betz"
author: "Soheil Gholami Shahrouz、Yulang Luo、Vaughn Betz"
affiliations: ["Department of Electrical and Computer Engineering, University of Toronto", "Cerebras Systems"]
sourcePublishedAt: "2026-12-08"
publishedAt: "2026-12-08"
type: "论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "baoyu-url-to-markdown 抓取 abs 页 + arXiv HTML 全文（LaTeXML）经 tools/build_source.js 确定性重建（含 5 张编号图/11 个图形资产、1 张表、43 条文献）→ baoyu-translate refined 全文逐译"
translationQuality: "A-"
sourceFigureCount: 5
tags:
  - 晶圆级空间架构
  - Cerebras WSE-2
  - RTL 仿真
  - 并行仿真
  - FPGA 布局布线
  - VPR
  - EDA 验证
pipelineRunId: "20261216-arxiv-2612-14096"
pipelineSource: "translate/20261216-arxiv-2612-14096/works-ready/arxiv-2612-14096-translation.md"
---

# WaferSim：利用晶圆级空间架构实现大规模并行 RTL 仿真

> 原文：[WaferSim: Exploiting Wafer-Scale Spatial Architectures for Massively Parallel RTL Simulation](https://arxiv.org/abs/2612.14096)
> 作者：Soheil Gholami Shahrouz、Yulang Luo、Vaughn Betz
> 单位：多伦多大学电气与计算机工程系；Cerebras Systems
> 发布：2026 年 12 月 8 日｜arXiv:2612.14096v1（cs.AR；ACM B.6.3, C.1.4）

**译者说明**：本文是一篇硬件架构 / EDA 领域的学术论文，正文 6 节（I–VI），共 5 张编号图（图 2 含 4 个面板、图 4 含 3 个面板、图 5 含 2 个面板，合计 11 个图形资产）、1 张表（表 I，6 行 × 11 列）、43 条参考文献，无编号公式、无算法块、无附录。译文对正文、图注、表注与表头逐句完整对译；图内英文标注保留原图未替换；参考文献保留英文原文。作者单位与致谢信息按原文保留。

**致谢**：作者感谢 NSERC 与 Cerebras 的资助支持与有益讨论。

## 摘要

周期精确（cycle-accurate）RTL 仿真对硬件开发不可或缺，但不断增长的设计复杂度推高了仿真运行时间，迫使验证工程师要么忍受漫长的周转时间，要么缩减验证覆盖范围。单核性能停滞不前，使单线程仿真器难以跟上步伐；而多核 CPU 也难以利用 RTL 仿真中固有的丰富*细粒度*并行性。

我们提出 *WaferSim*，它针对这种细粒度并行性，将 RTL 仿真映射到第二代 Cerebras 晶圆级引擎（Wafer-Scale Engine，WSE-2）上。WSE-2 是一种空间架构，包含数十万个以网格排布的简单核心，并由片上通信网络互连。WaferSim 在时序元件边界（寄存器与存储块）切分电路，把每个状态持有者分配给一个处理单元（processing element，PE），由该 PE 计算其下一个值：PE 接收其所依赖的状态值，求值中间的组合逻辑，并通过片上网格片上网络（mesh NoC）以组播方式把更新后的值发送给每个消费该值的 PE。编译这种映射需要把这些 PE *布局*到晶圆各处，并在通信网络上*路由*它们的数据依赖关系（通过组播）；该流程混合了软件执行（PE 内部）与 FPGA 仿真（PE 之间的布局与路由）的概念。因此，WaferSim 是传统并行 RTL 仿真与基于 FPGA 的逻辑仿真的混合体：它既获得了仿真的空间并行性，又不必承受多 FPGA CAD 流程漫长的编译时间。我们对映射问题进行形式化，使得开源 FPGA 布局布线工具 VPR 只需极少改动即可复用，无需专门的空间编译器。WaferSim 相比广泛使用的 CPU 版 RTL 仿真器 Verilator 最高实现 18.5$\times$ 加速，展示了晶圆级空间架构在加速 RTL 验证方面的潜力。

**关键词**：并行仿真、空间架构、晶圆级计算

## I 引言

周期精确 RTL 仿真是硬件开发的核心环节。它同时服务于设计与验证，在设计空间探索、调试和回归测试中持续运行。其成本如今已占设计工作的主导份额：2024 Wilson Research Group 的研究报告指出，设计工程师平均把 49% 的时间花在验证上，与花在设计本身的 51% 大致相当 [^1]。即便如此，如今只有 14% 的 IC/ASIC 项目能够首次硅片成功（first silicon success），这是二十年来的最低值 [^1]，说明验证未能跟上设计复杂度的增长。

这一仿真瓶颈还在恶化。随着 Dennard 缩放的终结，单线程性能基本停滞，而设计复杂度却持续上升 [^2][^3]。因此，单线程仿真器在每个工艺代际上都越发落后，等待更快的核心已不再是选项。加速仿真——进而加速硬件开发——最直接的途径就是利用并行性。

幸运的是，RTL 仿真具有丰富的并行性。如图 2(b) 所示，每个寄存器的下一状态计算都是电路数据流图中一个独立的划分，因此许多划分可以并发求值。但这种并行性是*细粒度*的：每个划分只做少量计算，却必须与其他划分交换寄存器值。传统硬件难以把这种结构转化为加速比。一旦把划分分散到多个线程，多核 CPU 就会受到同步与缓存一致性通信的制约 [^4][^5]，而 GPU 也难以适配这种不规则、通信密集的负载 [^6][^7]。这种结构需要的是大量通过廉价直接通信互连的简单核心 [^8]。

有两条路线朝这个方向迈进。基于 FPGA 的仿真把设计在空间上映射到可重构逻辑阵列，能提供出色的并行性与吞吐量 [^9][^10]，但其编译流程（逻辑综合、布局布线以及多 FPGA 划分）可能耗时数小时，这对于快速的设计空间探索迭代是难以承受的 [^11][^12]。众核加速器则偏向更多、更简单的核心：从定制众核 [^13][^14] 到 Graphcore IPU [^8][^15]，规模从几百个核心扩展到几千个。这已远超 CPU 的规模，但相比于大型设计所暴露的细粒度并行性，几千个核心仍然有限。这些系统揭示了一个清晰的趋势：仿真速度随核心数持续提升，因此自然的目标是一种由廉价通信网络连接简单核心的空间架构。

我们把这个结论推向极致。*WaferSim* 将周期精确 RTL 仿真映射到第二代 Cerebras 晶圆级引擎（WSE-2）——一种在二维网格上排布 850,000 个简单核心、并由静态路由的片上互连网络连接的空间架构 [^16]，其核心数比 IPU 高两个数量级。WaferSim 在时序元件边界切分电路，把每个寄存器或存储块分配给一个处理单元（PE），由该 PE 求值其组合逻辑锥，并通过互连网络把每个更新值以组播方式发送给消费它的 PE。由于该互连网络是固定网格，路由静态配置，且虚拟通道数量有限，把设计映射到它在本质上就是一个*布局布线*问题。

一个关键观察是：这一晶圆映射问题与 FPGA CAD 早已解决的问题高度相似，因此我们把它表述为 FPGA 布局布线问题，复用 VPR [^17]，而不是构建专门的空间编译器。由此，WaferSim 成为一种混合体：在 PE *内部*它像软件编译器那样编译，在 PE *之间*它像 FPGA CAD 流程那样编译。这种复用并不会继承 FPGA 的编译时间，因为粒度不同：FPGA 仿真在 LUT 和 FF 级原语上做布局布线，而 WaferSim 的*抽象*网表中每个多比特寄存器（或存储块）连同一个组合逻辑锥才构成一个原语，每个寄存器值对应一条网络，问题规模要小得多。

本文做出以下贡献：

- *WaferSim*：一个把周期精确 RTL 仿真映射到 Cerebras WSE-2 的系统，表明晶圆级空间架构是 RTL 仿真细粒度并行性的天然目标。
- 把晶圆映射形式化为基于抽象、以寄存器为粒度的网表的 FPGA 布局布线问题，其编译速度远快于 FPGA CAD 流程。
- 在广泛使用的 CPU 版 RTL 仿真器 Verilator 上与 WaferSim 进行对比评估，展示最高 18.5$\times$ 的加速，并揭示晶圆级空间硬件在加速 RTL 验证方面的潜力。

## II 预备知识

### II-A *Cerebras 晶圆级引擎*

![Figure 1](imgs/arxiv-2612-14096/fig01_wafer_to_pe.svg)

**图 1**：从晶圆到 PE：WSE-2 由 850,000 个 PE 组成的网格，以及每个 PE 的处理器、本地存储器和互连路由器。路由器的路由表依据颜色（color）将每个到达的小波（wavelet）引导到一条或多条出站链路上。

第二代 Cerebras 晶圆级引擎（WSE-2）是一颗晶圆级芯片，在二维网格中集成 850,000 个 PE，并由片上通信网络互连 [^16][^18]。WSE-2 采用分布式存储模型：每个 PE 拥有私有的本地 SRAM（48 KB），PE 之间仅通过在互连网络上发送数据包来交换数据，而不通过共享地址空间 [^16][^19]。因此，程序被表达为静态配置路由上的细粒度数据流，由每个 PE 中的互连路由器实现，如图 1 所示。

每个路由器提供五条双向链路：四条沿基本方向通往相邻路由器，一条*斜坡*（ramp）链路通往本地处理器；每条链路每个方向每周期传输 32 位。数据以固定大小的 32 位数据包传输，称为*小波*（wavelet）；一个 wavelet 在一个时钟周期内穿过一条链路 [^19][^20]。路由完全是静态的：每个路由器持有一张*路由表*，每个 wavelet 带有一个*颜色*（color）作为路由表的索引。多种颜色通过时分复用共享同一条物理链路，类似于片上网络中的虚拟通道 [^21]。WSE-2 支持 24 种颜色，这是单个 PE 上并发路由数量的硬性上限。路由器可以原生地*组播*：把到达的 wavelet 同时复制到本地处理器 ramp 链路以及一条或多条出站互连链路。

每个 PE 的处理器是一个完全通用的核心，时钟频率 1.1 GHz，其指令集涵盖算术、逻辑、比较、加载/存储和分支操作 [^16]。这种可编程性使单个 PE 能够求值 RTL 划分中的任意组合逻辑。在每个处理器上，执行围绕互连网络的数据移动组织为*小波触发任务*（wavelet-triggered task）——当单个 wavelet 到达时触发并调用处理函数 [^16][^20]。

WSE-2 使用 CSL 编程；CSL 是一种领域特定语言，直接暴露颜色和任务等硬件结构 [^20]。一个 CSL 程序由每个 PE 的一个内核（kernel）和一个顶层*布局*（layout）组成；布局把内核分配到网格位置，并静态配置每个路由器的颜色与路由，因此计算和通信都在编译期固定。主机程序把编译后的可执行文件加载到设备上，流式输入数据，并读回结果。这正是 WaferSim 后端所面向的目标。

### II-B *并行 RTL 仿真*

![Figure 2 (a)](imgs/arxiv-2612-14096/fig02_a_rtl_netlist.svg)

**(a) RTL 网表。**

![Figure 2 (b)](imgs/arxiv-2612-14096/fig02_b_dag.svg)

**(b) 有向无环图（DAG）。**

![Figure 2 (c)](imgs/arxiv-2612-14096/fig02_c_schedule.svg)

**(c) 每周期执行调度。**

![Figure 2 (d)](imgs/arxiv-2612-14096/fig02_d_mesh_mapping.svg)

**(d) 映射到 3$\times$3 的 WSE 网格。**

**图 2**：从 RTL 网表到 WSE 上的并行执行。

在 RTL 设计中，时序元件（寄存器与存储器）保存状态，而它们之间的组合逻辑根据当前状态计算每个元件的下一个值。所有有状态元件在时钟沿一起更新。本文聚焦单时钟设计，但 WaferSim 可扩展到多时钟设计：让每个 PE 仅在当前仿真时钟沿与支配其所仿真状态元件的时钟沿对应时才更新其状态。

图 2(a) 展示了一个包含三个寄存器 R0–R2 的小型网表，它们通过八个组合节点相连。对于周期精确仿真器，只需把每个组合节点建模为零延迟，因为只有时钟沿采样到的值才重要。在这一假设下，网表化简为图 2(b) 所示的有向无环图（DAG）：当前状态值（$R_{i,\text{curr}}$）经过一串组合操作，产生下一状态值（$R_{i,\text{next}}$）。

仿真器可以用两种方式之一来求值该 DAG。*事件驱动*仿真器跟踪上一个时钟沿哪些寄存器发生了变化，只重新求值从这些寄存器可达的下游节点，从而剪掉 DAG 的其余部分 [^22][^23][^24]。*全周期*仿真器则每个周期都重新求值每个节点，即使其输入没有变化，Verilator 即如此 [^4]。

图 2(b) 中的 DAG 还展现了细粒度并行性：每个寄存器的下一状态计算都是图的一个独立划分，因此三个下一状态值可以并发计算。图 2(b) 把 DAG 划分为三个这样的划分，每个寄存器一个，分别以蓝、红、绿三色表示。由于节点 1、2、5 都同时馈入不止一个寄存器的下一状态，为并行执行而划分 DAG 会迫使这些共享的组合逻辑在需要它的多个工作者之间复制 [^5]。

图 2(c) 给出了由此得到的每周期调度：先是一个*通信*阶段，每个工作者把新计算出的寄存器值发送给需要它们的工作者；随后是一个*计算*阶段，每个划分并行求值其下一状态。在最简单形式中，屏障（barrier）把各阶段隔开，确保没有工作者读到过期或半更新的值；一个时钟周期的延迟由最长消息路径加上最慢划分的计算时间决定。这是一种静态体同步并行（bulk-synchronous parallel，BSP）调度 [^25]，Manticore [^13] 和 Parendi [^8] 也采用这种调度。WaferSim 每个周期只需要一个屏障：每个工作者对其输入做双缓冲，从一个缓冲区计算，同时下一周期的值写入另一个缓冲区，因此计算与随后通信阶段之间的屏障（图 2(c) 中左侧的屏障）是不必要的。工作者一算出新状态就立即发送，从而把通信与仍在较慢工作者上进行的计算重叠起来。剩下的屏障使所有工作者之间保持不超过一个周期的差距，从而较快工作者的下一周期值绝不会覆盖较慢工作者尚未消费的值。由于该调度在编译期固定，每个划分在每个周期都会被求值，因此 WaferSim 与 Verilator 一样是全周期仿真器。

图 2(d) 把该调度映射到第 II-A 节所述的 WSE-2 网格的一个 3$\times$3 瓦片区域：每个寄存器的划分分配给一个 PE，寄存器值通过路由互连网络而非共享内存传递。若某个划分依赖于自身新计算出的值（此处三个寄存器均如此），它就在自己的 PE 内部本地读取该值，因此这种*环回*（loopback）依赖不需要互连网络流量，在图中画作 PE 上的自环而非一条路由。其他划分所需的值以 wavelet 形式在各自不同的颜色上传输。与第 II-A 节相同，不同颜色可以共享同一条物理链路；例如图 2(d) 中蓝色和红色的路由共享若干跳。

## III WaferSim 架构

图 3 展示了 WaferSim 如何把 SystemVerilog 设计编译成在 WSE-2 上运行的程序。一个基于 CIRCT 的前端 [^26]（绿色）把 RTL 降为 Arc IR。*WaferSim Backend*（黄色）把该 IR 转换为网表，并驱动*VPR* [^17]——一个开源 FPGA 布局布线流程（紫色）——来布局其单元（每个单元是设计数据流图的一个划分，见图 2(b)）并路由其网络。随后后端生成 CSL（WSE-2 的编程语言），由 `cslc` 编译为 WSE-2 可执行文件。


![Figure 3](imgs/arxiv-2612-14096/fig03_compilation_flow.svg)

**图 3**：WaferSim 从 RTL 经由 CIRCT 和 VPR 到 WSE-2 上 CSL 可执行文件的编译流程。*WaferSim Backend* 是连接 Arc IR 与 CSL 代码的工具链。

该流程混合了两种编译风格：在 PE *内部*，它像软件编译器，把组合逻辑降为 PE 处理器的指令；在 PE *之间*，它像 FPGA CAD 流程，把每个单元布局到晶圆上，并把它们之间的数据依赖作为组播网络来路由。由于晶圆映射被表述为 FPGA 布局布线问题，一个基本未经修改的 VPR 就取代了原本所需的专门空间编译器。

**表 1**：基准设计与结果：设计规模与仿真频率。加速比为 WSE 与 FPGA 频率相对单线程 Verilator 的比值。

|  | 设计规模 |  |  |  |  | 仿真频率 |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 设计 | 状态元件数 | LUT | FF | BRAM | DSP | Verilator (kHz) | WSE (kHz) | WSE 加速比 | FPGA (MHz) | FPGA 加速比 |
| fft-2048 | 1,494 | 18,409 | 26,882 | 12 | 0 | 470.0 | 1839.1 | 3.91$\times$ | 249.5 | 531$\times$ |
| bitcoin | 268 | 42,309 | 44,989 | 0 | 0 | 521.9 | 1454.3 | 2.79$\times$ | 108.0 | 207$\times$ |
| conv2d | 4,571 | 6,673 | 11,463 | 7 | 128 | 291.3 | 975.1 | 3.35$\times$ | 283.8 | 974$\times$ |
| montecarlo | 7,385 | 167,157 | 126,982 | 0 | 1,440 | 29.3 | 542.9 | 18.53$\times$ | 112.1 | 3,826$\times$ |

### III-A *前端：RTL 到 Arc IR*

WaferSim 采用 CIRCT [^26] 作为前端。Slang 解析并展开 SystemVerilog 源码，生成 CIRCT 的 *Moore* 方言；它先被降为 `hw`、`comb` 和 `seq` 方言，再由 Arcilator [^27] 降为 *Arc* 方言。Arcilator 通常会继续把 Arc IR 降为仿真可执行文件，而 WaferSim 则直接消费 Arc IR。

Arc IR 是便利的入口，因为它已经暴露了图 2(b) 的寄存器边界划分。它把设计表示为一组状态元件（每个是一个寄存器或存储块），以及计算每个元件下一值的组合函数。因此，每个这样的状态元件就是 DAG 的一个划分，并映射到一个 PE。WaferSim 自身不做任何划分；Arcilator 已暴露的状态边界就是划分。

### III-B *网表生成*

*网表生成器*（Netlist Generator）从 Arc IR 构建一个超图。每个状态元件成为一个*单元*（cell），即对一个寄存器下一值的计算；每个寄存器值成为一条*网络*（net），即从产生该值的唯一单元指向所有消费该值的单元的超边。一条网络恰好对应必须通过互连网络组播的数据依赖，也就是图 2(d) 中带颜色的路由之一。生成器还注入一个 RTL 中原本没有的合成*协调器*（coordinator）单元，由它驱动设计的顶层输入并观测输出，以便主机注入激励并读回结果。协调器与其他 PE 一样参与布局布线。

关键步骤在于如何把该网表交给 VPR。WaferSim 以扩展形式的伯克利逻辑交换格式（Berkeley Logic Interchange Format，BLIF）[^28] 写出网表，这也是 VPR 所接受的网表格式。扩展 BLIF（eblif）文件声明单个黑盒原语，每个单元都是该原语的一个实例，其汇网络连接到输入引脚，源网络连接到输出引脚。于是 RTL 设计变成一片由相同原语经网络互连而成的阵列，FPGA CAD 流程中不再需要综合或工艺映射任何逻辑。VPR 的任务恰好化简为晶圆映射问题：把每个单元*布局*到网格位置，并让每条网络*路由*穿过互连网络。正是这一改写，使 FPGA 布局布线工具只需极少改动就能解决晶圆级映射问题。

寄存器不是唯一的有状态元件：存储块同样保存状态。由于存储块可能很大，每个周期通过互连网络传输其全部内容代价会高得不可接受，并会使通信阶段成为性能瓶颈。因此，WaferSim 每个周期只在存储块的网络上发送写数据和写地址，让消费者各自更新其本地副本，同时使互连网络流量与存储深度无关。

### III-C *在 VPR 中建模 WSE-2 互连网络*

要让 VPR 生成有效的 WSE-2 映射，其 FPGA 架构模型必须与第 II-A 节所述的 WSE-2 互连网络相匹配。WaferSim 提供一个自定义架构，用 VPR 的架构描述格式 [^29] 表达，包含两个要素。

第一，该架构只使用一种瓦片（tile）类型，每个瓦片承载一个原语。一个瓦片暴露 $N_{c}$ 个输入引脚和 $N_{c}$ 个输出引脚，其中 $N_{c}$ 是互连网络上可用的颜色数。本地全交叉开关把原语引脚连接到这些瓦片引脚，让路由器可以自由地为每条网络分配任意颜色。随后每个瓦片输出引脚驱动、每个输入引脚接收属于其自身颜色的那组路由轨道。因此，在给定颜色的轨道上路由一条网络等价于给它分配该颜色，VPR 在路由过程中顺带选择了颜色。

第二，WaferSim 修改 VPR 的路由资源图，使其连通性与互连网络一致。不同颜色的轨道互不相连，因此一条网络从源到汇保持其颜色，路径中途不变色。在每个开关盒（switch block）处，我们加入一条按颜色的约束：给定颜色的所有入线，连同来自瓦片/PE 的该颜色输出引脚，共同馈入一个多路选择器，由该多路选择器驱动该颜色的所有出线以及输入引脚。这样每个颜色在开关盒处只有一个入口，符合 WSE-2 的路由规则——该规则禁止同一颜色同时从多个方向被接收。

有了该架构模型，VPR 运行其标准流程：打包（目前每个瓦片一个原语）、通过模拟退火以最小化线长来布局 [^30]、并在路由资源图中路由每条网络 [^31]，为每条网络选择一种颜色以及一串路由器/转向。从 VPR 的输出中，后端得知每个寄存器值由哪个 PE 计算、该 PE 位于何处，以及从每个 PE 输出到其消费者的颜色与路由路径。

### III-D *代码生成*

两个生成器把完成布局布线的网表转为 CSL。*内核生成器*（Kernel Generator）为每个 PE 输出一个内核，包含两部分。第一部分是计算：把它所在瓦片的组合逻辑锥（其主体中的 `comb` 和 `hw` 操作，如算术、比较和多路复用）降为在 PE 处理器上运行的 CSL 代码。第二部分是互连网络的管线配置（fabric plumbing）：每条入站网络对应一个小波触发接收任务，一个把每个产生的值按其分配颜色发送的发送任务，以及每周期 BSP 调度。

*布局生成器*（Layout Generator）输出组装整个晶圆的单一顶层程序。它把每个 PE 内核放置到其 $(x,y)$ 位置，用填充 PE（filler PE）填满未使用的瓦片，并根据 VPR 的输出配置互连网络的路由与颜色。最后，`cslc` 把布局和各内核编译为 WSE-2 可执行文件。

## IV 实验评估

### IV-A *实验设置*

**基准。**我们在四个覆盖多种应用领域与规模的设计上评估 WaferSim：`bitcoin`，一个开源比特币矿机 [^32]；`montecarlo`，一个用于股票期权定价的 Monte Carlo 引擎 [^33]；`conv2d`，由 HPIPE CNN 加速器生成的一个单卷积层 [^34]；以及 `fft-2048`，一个流水线化的 2048 点流式 FFT [^35]。目前设计规模的上限不是 PE 数量，而是每 PE 的存储器容量：每个状态元件连同其 PE 的代码必须能放进 48 KB 的本地 SRAM，因此带大存储块的设计目前还无法通过我们的流程。表 I 报告了每个设计以状态元件数计（WaferSim 将其映射到 PE）的规模，并并列给出 Vivado 综合后的资源计数作为熟悉的参照。

**基线与平台。**所有实验均运行在 Intel Xeon Gold 6146 CPU 上，主频 3.20 GHz。我们的 CPU 基线是 Verilator [^4] 5.020 版。我们还与基于 FPGA 的仿真进行比较；后者仿真频率很高，但代价是漫长的 CAD 编译时间和每器件有限的设计容量。我们用 Vivado 2025.2 针对 Xilinx Virtex UltraScale+ FPGA 对每个设计进行综合、布局和布线，取其布线后 $F_{\max}$ 作为仿真频率（表 I），取其 CAD 运行时间作为编译时间（图 4(b)）。

**指标与方法学。**WaferSim 通过 Cerebras SDK [^20] 2.10.0 版面向 Cerebras WSE-2。由于我们无法访问 WSE-2 硬件，所有 WSE 结果均取自该 SDK 的周期精确互连网络模拟器。由于 PE 任务不可抢占且路由是静态的，WSE 程序以确定性方式执行，该模拟器能对其精确建模 [^19]。已有工作表明其性能结果与 WSE 硬件上的实测高度吻合 [^36]。我们以*仿真频率*报告性能，即每秒执行的已仿真 RTL 时钟周期数。


![Figure 4 (a)](imgs/arxiv-2612-14096/fig04_a_verilator_scaling.svg)

**(a) Verilator 线程扩展性**

![Figure 4 (b)](imgs/arxiv-2612-14096/fig04_b_compile_time.svg)

**(b) 编译时间**

![Figure 4 (c)](imgs/arxiv-2612-14096/fig04_c_scalability.svg)

**(c) 可扩展性**

**图 4**：(4(a)) Verilator 频率随线程数的变化（相对单线程归一化）。(4(b)) WaferSim 与 FPGA 的编译时间（相对 Verilator 归一化），其中突出显示 VPR 与 FPGA 流程。(4(c)) `montecarlo` 设计复制 1 至 4 份时的仿真速率。

### IV-B *仿真性能*

表 I 比较了每个基准在 CPU（Verilator）、FPGA 与 WSE 上的仿真频率。WaferSim 在每个基准上都优于单线程 Verilator，从 `bitcoin` 上的 2.79$\times$ 到最大设计 `montecarlo` 上的 18.53$\times$。FPGA 仿真还要快上几个数量级，因此 WaferSim 正好位于它混合的两种方法之间。

Verilator 采用细粒度共享内存线程化来并行仿真：每个线程求值图 2(b) 中的一个组合节点，并与产生其输入的线程进行点对点同步 [^4][^37]。与 WaferSim 的寄存器级划分（图 2(c)）不同，这种节点级方案避免了复制组合逻辑，但需要频繁同步 [^8]，而且如此细粒度的节点几乎没有足够的工作量来摊销同步开销或填补随之产生的停顿。如图 4(a) 所示，频率因此在一到两个线程时达到峰值，随后下降 [^5][^8]：只有 `montecarlo` 能从多线程中获益，较小的设计则受限于同步。这促使我们把工作分散到大量通过廉价通信互连的简单 PE 上。

### IV-C *可扩展性*

为了研究各仿真器如何随设计规模扩展，我们把最大基准 `montecarlo` 复制 2 到 4 份，并在不同线程数下测量 WaferSim 与 Verilator 的仿真速率（图 4(c)）。两个仿真器随设计增大都会变慢，但 Verilator 退化得更快：从一份到四份，WaferSim 的仿真频率仅下降 15%（从 542.9 kHz 到 463.5 kHz），而最快的 Verilator 配置下降 68%（从 48.6 kHz 到 15.8 kHz）。更大的设计暴露更多独立工作，因此更多 Verilator 线程变得值得：最快配置从单份时的两个线程变为四份时的十六个线程。即便如此，在每个规模下将 WaferSim 与最快的 Verilator 比较，加速比仍从 11.2$\times$ 增长到 29.4$\times$，因为 WaferSim 的空间并行性比 Verilator 的多线程扩展得更好。

### IV-D *编译时间*

图 4(b) 比较了 WaferSim 与 FPGA 流程的编译时间，二者均相对每个基准的 Verilator 编译时间归一化。它把 WaferSim 的编译时间拆分为第 III 节所述的前端/后端、VPR 流程和 `cslc` 三个阶段。除 VPR 在单线程上运行外，所有编译时间均以 16 线程测量。端到端来看，WaferSim 落在它所混合的两种方法之间：比 Verilator 编译得慢（Verilator 的编译时间包含把 RTL 翻译成 C++ 以及编译链接生成代码），而在除 `conv2d` 之外的每个基准上都比 FPGA CAD 流程快。WaferSim 的编译时间由 `cslc` 主导，占其中的 88–96%，并且仅在 `conv2d` 上就超过了 FPGA 流程的运行时间。编译每个 PE 的内核与其他 PE 相互独立，使 `cslc` 阶段成为并行编译的理想目标，然而它随线程数的扩展性很差。优化 `cslc` 超出本文范围，但我们预计其运行时间可以大幅缩短。

图 4(b) 中突出显示的柱条表示 VPR 与 FPGA CAD 流程。二者都通过布局布线把网表映射到空间架构上，但运行时间相差悬殊：VPR 快 11.5$\times$ 到 276$\times$（在我们的最大设计 `montecarlo` 上快 11.9$\times$），尽管它只跑在单线程上而 Vivado 使用 16 个线程。有两个差异可以解释这一差距。第一，VPR 作用于以状态元件构成的抽象网表，远小于 FPGA 流程的原语级（LUT 和 FF）网表：在 `montecarlo` 上，7,385 个原语（每个状态元件一个）对比 294,139 个，问题规模小 40$\times$。第二，VPR 面向 WSE-2 的简单器件模型（第 III-C 节）——每个 PE 只有单一瓦片类型，路由资源图小而规整——而 Vivado 必须为包含异构瓦片、规模大得多且更复杂的路由资源图的 FPGA 架构建模。更小的网表加上更简单的器件，共同使 WaferSim 的布局布线问题远比 FPGA CAD 流程所面对的问题更容易求解。

### IV-E *每 PE 计算利用率*

![Figure 5 (a)](imgs/arxiv-2612-14096/fig05_a_compute_fft.png)

**(a) `fft-2048`（负载均衡）。**

![Figure 5 (b)](imgs/arxiv-2612-14096/fig05_b_compute_montecarlo.png)

**(b) `montecarlo`（负载不均衡）。**

**图 5**：按晶圆位置划分的每 PE 计算时间（越亮表示计算量越大）；各面板的色标相互独立。

把每个状态元件分配给一个 PE，使 PE 的每周期工作量等于其组合逻辑锥的大小，而这一大小因状态元件而异：在图 2(b) 中，计算 $R_{2,\text{next}}$ 的划分求值六个组合节点，而计算 $R_{1,\text{next}}$ 的划分只求值三个。

这种工作量在晶圆上的分布有多不均匀，高度依赖于设计，图 5 通过把每个 PE 的平均计算时间映射到其所在位置展示了这一点。在 `fft-2048`（图 5(a)）上，计算几乎均匀：作为一个高度流水线化、数据流图规整的设计，其工作量均匀分散到各个 PE，因此最忙的 PE 的工作量仅为中位 PE 的 1.3$\times$，所有 PE 同时到达屏障。相比之下，在 `montecarlo`（图 5(b)）上，分布严重不均：少数热点 PE 的计算时间长达 1900 个晶圆周期（每个仿真时钟周期），而中位 PE 仅需 170 个周期。体同步屏障会在下一计算阶段之前拦住所有 PE，直到最慢的那个完成且其值到达。因此，负载较轻的大多数 PE 在每个周期的大部分时间里空转等待这少数热点，导致计算利用率偏低。

若按状态元件之间的连通性选择若干低计算量的状态元件打包进一个 PE，就能均衡负载、缩小空闲间隙。把组合逻辑锥相互重叠的划分共置一处，还能避免寄存器级划分在 PE 之间复制逻辑。被占用的 PE 数减少也会缩小 VPR 的布局布线问题并降低每周期同步开销。不过分组必须保持均衡，避免被打包的 PE 自身成为新的计算热点而拖住屏障。

## V 相关工作

**众核与空间加速器。**与 WaferSim 最接近的工作是把仿真扩展到大量通过直接通信互连的简单核心上。Manticore [^13] 是一种定制众核，在 FPGA 上原型验证了 225 个核心，采用与 WaferSim 相同的静态体同步调度。RAMP [^14] 更进一步，使用 1296 个专为 RTL 仿真定制的核心，由分层片上网络互连。Parendi [^8] 首次把 RTL 仿真推进到几千个核心，最多分布到四块 Graphcore IPU 上的 5888 个核心，此时 IPU 之间的片外通信成为瓶颈。WaferSim 把这一趋势推进到单块晶圆上，让每个核心及其通信流量都留在片上。WaferSim 也是第一个把 RTL 仿真表述为空间映射问题的工作：此前的众核仿真器划分设计以把工作分配给核心，但没有布局与路由阶段。

**FPGA 仿真。**基于 FPGA 的仿真在所有方法中达到最高的仿真吞吐量。它是商业仿真器 Cadence Palladium [^38]、Synopsys ZeBu [^39] 和 Siemens Veloce [^40] 的基础，这类系统可扩展到数十亿门，但仍是专有且昂贵的；此外还有从单 FPGA 仿真到多 FPGA 集群的开源平台 [^41][^9][^10]。其持续代价是编译，而且对单块 FPGA 来说过大的设计必须划分，跨 FPGA 信号要在稀缺的 I/O 引脚上时分复用 [^11]。WaferSim 借鉴了仿真的空间执行方式，但避免了其漫长的编译时间（第 IV-D 节），且无需划分。

**其他平台。**软件仿真器运行在 CPU 上：Verilator 把 RTL 编译为多线程 C++ [^4]，而复制辅助划分 [^5]、电路去重 [^42] 和基于张量代数的表述 [^43] 等技术降低了限制共享内存上细粒度并行的同步开销。基于 GPU 的仿真器 [^7][^6] 提供大规模数据并行，但其 SIMT 执行模型难以适配 RTL 的细粒度、比特级逻辑和不规则数据流图。

## VI 结论与未来工作

RTL 仿真的并行性是细粒度的，传统硬件因同步与通信开销而无法利用它。WaferSim 反其道而行，把周期精确 RTL 仿真映射到 Cerebras WSE-2 的众多轻量核心和廉价互连上。通过把晶圆映射表述为 FPGA 布局布线问题，它复用了 VPR 而非定制的空间编译器，相比 Verilator 实现最高 18.5$\times$ 的加速。由此，WaferSim 在廉价的 CPU 仿真与快速但昂贵的 FPGA 仿真之间开辟了一个新的位置。

在未来的工作中，我们计划把若干低计算量的状态元件打包到每个 PE 上，以减少空闲时间和 PE 数量；并计划把大存储块拆分到多个 PE 上，以解除每 PE 的存储容量限制。

## 参考文献

[^1]: **[1]** H. D. Foster, “2024 Wilson Research Group IC/ASIC functional verification trend report,” Siemens Digital Industries Software, White Paper, 2024.

[^2]: **[2]** J. L. Hennessy and D. A. Patterson, “A new golden age for computer architecture,” *Communications of the ACM*, vol. 62, no. 2, pp. 48–60, 2019.

[^3]: **[3]** H. Esmaeilzadeh, E. Blem, R. St. Amant, K. Sankaralingam, and D. Burger, “Dark silicon and the end of multicore scaling,” in *Proceedings of the 38th annual international symposium on Computer architecture*, 2011, pp. 365–376.

[^4]: **[4]** W. Snyder, “Verilator 4.0: open simulation goes multithreaded,” in *Open Source Digital Design Conference (ORConf)*, 2018.

[^5]: **[5]** H. Wang and S. Beamer, “RepCut: Superlinear parallel RTL simulation with replication-aided partitioning,” in *Proceedings of the 28th ACM International Conference on Architectural Support for Programming Languages and Operating Systems*, 2023, pp. 572–585.

[^6]: **[6]** Z. Guo, Y. Zhang, R. Wang, Y. Lin, and H. Ren, “GEM: GPU-accelerated emulator-inspired RTL simulation,” in *2025 62nd ACM/IEEE Design Automation Conference (DAC)*. IEEE, 2025, pp. 1–7.

[^7]: **[7]** Y. Zhang, H. Ren, and B. Khailany, “GL0AM: GPU logic simulation using 0-delay and re-simulation acceleration method,” in *Proceedings of the 43rd IEEE/ACM International Conference on Computer-Aided Design*, 2024, pp. 1–9.

[^8]: **[8]** M. Emami, T. Bourgeat, and J. R. Larus, “Parendi: Thousand-way parallel RTL simulation,” in *Proceedings of the 30th ACM International Conference on Architectural Support for Programming Languages and Operating Systems*, 2025, pp. 783–797.

[^9]: **[9]** S. Karandikar, H. Mao, D. Kim, D. Biancolin, A. Amid, D. Lee, N. Pemberton, E. Amaro, C. Schmidt, A. Chopra *et al.*, “FireSim: FPGA-accelerated cycle-exact scale-out system simulation in the public cloud,” in *2018 ACM/IEEE 45th Annual International Symposium on Computer Architecture (ISCA)*. IEEE, 2018, pp. 29–42.

[^10]: **[10]** J. Whangbo, E. Lim, C. L. Zhang, K. Anderson, A. Gonzalez, R. Gupta, N. Krishnakumar, S. Karandikar, B. Nikolić, Y. S. Shao *et al.*, “FireAxe: partitioned FPGA-accelerated simulation of large-scale RTL designs,” in *2024 ACM/IEEE 51st Annual International Symposium on Computer Architecture (ISCA)*. IEEE, 2024, pp. 501–515.

[^11]: **[11]** W. N. N. Hung and R. Sun, “Challenges in large FPGA-based logic emulation systems,” in *Proceedings of the 2018 International Symposium on Physical Design*, 2018, pp. 26–33.

[^12]: **[12]** F. Elsabbagh, S. Sheikhha, V. A. Ying, Q. M. Nguyen, J. S. Emer, and D. Sanchez, “Accelerating RTL simulation with hardware-software co-design,” in *Proceedings of the 56th Annual IEEE/ACM International Symposium on Microarchitecture*, 2023, pp. 153–166.

[^13]: **[13]** M. Emami, S. Kashani, K. Kamahori, M. S. Pourghannad, R. Raj, and J. R. Larus, “Manticore: Hardware-accelerated RTL simulation with static bulk-synchronous parallelism,” in *Proceedings of the 28th ACM International Conference on Architectural Support for Programming Languages and Operating Systems*, 2023, pp. 219–237.

[^14]: **[14]** W. Feng, Y. Zhang, Z. Wang, Z. Wang, Y. Wang, P. Ma, and N. Xu, “RAMP: RTL-level emulation with thousand-core-scale parallelism,” in *2026 Design, Automation & Test in Europe Conference (DATE)*. IEEE, 2026, pp. 1–7.

[^15]: **[15]** Z. Jia, B. Tillman, M. Maggioni, and D. P. Scarpazza, “Dissecting the Graphcore IPU architecture via microbenchmarking,” *arXiv preprint arXiv:1912.03413*, 2019.

[^16]: **[16]** S. Lie, “Cerebras architecture deep dive: First look inside the hardware/software co-design for deep learning,” *IEEE Micro*, vol. 43, no. 3, pp. 18–30, 2023.

[^17]: **[17]** M. A. Elgammal, A. Mohaghegh, S. G. Shahrouz, F. Mahmoudi, F. Koşar, K. Talaei, J. Fife, D. Khadivi, K. Murray, A. Boutros *et al.*, “VTR 9: Open-Source CAD for fabric and beyond FPGA architecture exploration,” *ACM Transactions on Reconfigurable Technology and Systems*, vol. 18, no. 3, pp. 1–53, 2025.

[^18]: **[18]** G. Lauterbach, “The path to successful wafer-scale integration: The Cerebras story,” *IEEE Micro*, vol. 41, no. 6, pp. 52–57, 2021.

[^19]: **[19]** P. Luczynski, L. Gianinazzi, P. Iff, L. Wilson, D. De Sensi, and T. Hoefler, “Near-optimal wafer-scale reduce,” in *Proceedings of the 33rd International Symposium on High-Performance Parallel and Distributed Computing (HPDC)*, 2024, pp. 334–347.

[^20]: **[20]** J. Selig, “The Cerebras software development kit: A technical overview,” *Technical Report. Cerebras*, 2022.

[^21]: **[21]** N. Enright Jerger, T. Krishna, and L.-S. Peh, *On-Chip Networks*, 2nd ed. Springer Nature, 2022.

[^22]: **[22]** E. G. Ulrich, “Exclusive simulation of activity in digital networks,” *Communications of the ACM*, vol. 12, no. 2, pp. 102–110, 1969.

[^23]: **[23]** D. M. Lewis, “A hierarchical compiled code event-driven logic simulator,” *IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems*, vol. 10, no. 6, pp. 726–737, 1991.

[^24]: **[24]** S. Beamer and D. Donofrio, “Efficiently exploiting low activity factors to accelerate RTL simulation,” in *2020 57th ACM/IEEE Design Automation Conference (DAC)*. IEEE, 2020, pp. 1–6.

[^25]: **[25]** L. G. Valiant, “A bridging model for parallel computation,” *Communications of the ACM*, vol. 33, no. 8, pp. 103–111, 1990.

[^26]: **[26]** S. Eldridge, P. Barua, A. Chapyzhenka, A. Izraelevitz, J. Koenig, C. Lattner, A. Lenharth, G. Leontiev, F. Schuiki, R. Sunder *et al.*, “MLIR as hardware compiler infrastructure,” in *Workshop on Open-Source EDA Technology (WOSET)*, vol. 3, 2021.

[^27]: **[27]** M. Erhart, F. Schuiki, Z. Yedidia, B. Healy, and T. Grosser, “Fast and cycle-accurate hardware simulation in CIRCT,” 2023 LLVM Developers’ Meeting, 2023. [Online]. Available: `https://llvm.org/devmtg/2023-10/slides/techtalks/Erhart-ArcilatorFastAndCycleAccurateHardwareSimulationInCIRCT.pdf`

[^28]: **[28]** E. M. Sentovich, K. J. Singh, L. Lavagno, C. Moon, R. Murgai *et al.*, “SIS: A system for sequential circuit synthesis,” EECS Department, University of California, Berkeley, Tech. Rep. UCB/ERL M92/41, 1992.

[^29]: **[29]** J. Luu, J. H. Anderson, and J. S. Rose, “Architecture description and packing for logic blocks with hierarchy, modes and complex interconnect,” in *Proceedings of the 19th ACM/SIGDA international symposium on Field programmable gate arrays*, 2011, pp. 227–236.

[^30]: **[30]** F. Mahmoudi, M. A. Elgammal, S. G. Shahrouz, K. E. Murray, and V. Betz, “Respect the difference: Reinforcement learning for heterogeneous FPGA placement,” in *2023 International Conference on Field Programmable Technology (ICFPT)*. IEEE, 2023, pp. 152–160.

[^31]: **[31]** K. E. Murray, S. Zhong, and V. Betz, “AIR: A fast but lazy timing-driven FPGA router,” in *2020 25th Asia and South Pacific Design Automation Conference (ASP-DAC)*. IEEE, 2020, pp. 338–344.

[^32]: **[32]** fpgaminer, “Open-source FPGA Bitcoin miner,” `https://github.com/progranism/Open-Source-FPGA-Bitcoin-Miner`, 2011, accessed July 2026.

[^33]: **[33]** X. Tian and K. Benkrid, “Design and implementation of a high performance financial Monte-Carlo simulation engine on an FPGA supercomputer,” in *2008 International Conference on Field-Programmable Technology*. IEEE, 2008, pp. 81–88.

[^34]: **[34]** M. Hall and V. Betz, “HPIPE: Heterogeneous layer-pipelined and sparse-aware CNN inference for FPGAs,” in *Proceedings of the 2020 ACM/SIGDA International Symposium on Field-Programmable Gate Arrays (FPGA)*, 2020.

[^35]: **[35]** D. E. Gisselquist, “A configurable C++ generator of pipelined Verilog FFT cores,” `https://github.com/ZipCPU/dblclockfft`, 2018, Gisselquist Technology, LLC. Accessed July 2026.

[^36]: **[36]** E. Belli and D. De Sensi, “Stencil computations on Cerebras wafer-scale engine,” *arXiv preprint arXiv:2605.07954*, 2026.

[^37]: **[37]** V. Sarkar and J. Hennessy, “Compile-time partitioning and scheduling of parallel programs,” *ACM Sigplan Notices*, vol. 21, no. 7, pp. 17–26, 1986.

[^38]: **[38]** Cadence Design Systems, “Palladium emulation platform,” `https://www.cadence.com/en_US/home/tools/system-design-and-verification/emulation-and-prototyping/palladium.html`, 2026, accessed July 2026.

[^39]: **[39]** Synopsys, “ZeBu emulation systems,” `https://www.synopsys.com/verification/emulation-prototyping/emulation/zebu-server.html`, 2026, accessed July 2026.

[^40]: **[40]** Siemens EDA, “Veloce hardware-assisted verification system,” `https://www.siemens.com/en-us/products/ic/hav/veloce/`, 2026, accessed July 2026.

[^41]: **[41]** J. Wawrzynek, D. Patterson, M. Oskin, S.-L. Lu, C. Kozyrakis, J. C. Hoe, D. Chiou, and K. Asanovic, “RAMP: Research accelerator for multiple processors,” *IEEE micro*, vol. 27, no. 2, pp. 46–57, 2007.

[^42]: **[42]** H. Wang, T. Nijssen, and S. Beamer, “Don’t repeat yourself! Coarse-grained circuit deduplication to accelerate RTL simulation,” in *Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems*, 2024, pp. 79–93.

[^43]: **[43]** Y. Zhu, B. Chen, C. W. Fletcher, and N. Nayak, “RTeAAL Sim: Using tensor algebra to represent and accelerate RTL simulation,” in *Proceedings of the 31st ACM International Conference on Architectural Support for Programming Languages and Operating Systems*, 2026, pp. 1660–1676.
