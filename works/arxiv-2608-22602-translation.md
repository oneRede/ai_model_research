---
sourceTitle: "Architecting the Next Generation of Asynchronous, Distributed GPUs for the AI Era"
title: "为 AI 时代设计下一代异步分布式 GPU 架构"
sourceUrl: "https://arxiv.org/abs/2608.22602"
sourcePdfUrl: "https://arxiv.org/pdf/2608.22602"
sourceHtmlUrl: "https://arxiv.org/html/2608.22602v1"
arxivId: "2608.22602"
authors: "Junrui Pan, Weili An, Cesar Avalos Baddouh, Ni Kang, Christin David Bose, Aaron Barnes, Ahmad Alawneh, Fangjia Shen, Yechen Liu, Anusuya Nallathambi, Atthin Chandrashekar, Timothy G. Rogers"
affiliation: "Purdue University"
publishedDate: "2026-08-23"
category: "学术论文"
tags:
  - GPU 架构
  - 周期级仿真
  - Hopper
  - Blackwell
  - 异步执行
  - Chiplet
  - AI 硬件
subjects: "Hardware Architecture (cs.AR)"
sourceLanguage: "en"
targetLanguage: "zh-CN"
translator: "Claude (Opus 5)"
translatedDate: "2026-09-01"
pipelineRunId: "batch-20260901-150541"
pipelineSource: "translate/batch-20260901-150541/works-ready/arxiv-2608-22602-translation.md"
translationMode: "refined"
sourceFigureCount: null
---

# 为 AI 时代设计下一代异步分布式 GPU 架构

**作者**: Junrui Pan, Weili An, Cesar Avalos Baddouh, Ni Kang, Christin David Bose, Aaron Barnes, Ahmad Alawneh, Fangjia Shen, Yechen Liu, Anusuya Nallathambi, Atthin Chandrashekar, Timothy G. Rogers

**所属机构**: 美国印第安纳州西拉斐特普渡大学

**论文链接**: https://arxiv.org/abs/2608.22602

**发布日期**: 2026 年 8 月 23 日

---

## 摘要

机器学习工作负载的快速演进从根本上改变了 GPU 硬件，推动架构向 Multi-Chip Module (MCM) 拓扑、异步执行原语以及持久化、多阶段内核行为发展。尽管出现了这些转变，周期级仿真基础设施却落后了，缺乏对现代 GPU 物理非均匀性以及最先进 AI 工作负载海量规模的原生建模能力。为弥补这一差距，我们提出了一个周期级仿真框架，准确建模现代 GPU 世代，包括 Ampere、Hopper 和 Blackwell。经过与物理硅片的严格验证，该仿真器在 H100 GPU 上实现 99% 的 Pearson 相关系数和 13.5% 的平均绝对周期误差。利用这一基础设施，我们进行了架构案例研究，评估新兴设计方向，包括 chiplet 拓扑扩展、扩大的 SRAM 容量和带宽，以及 GPU 间预取策略。

# 为 AI 时代设计下一代异步分布式 GPU 架构

Junrui Pan, Weili An, Cesar Avalos Baddouh, Ni Kang, Christin David Bose, Aaron Barnes,
Ahmad Alawneh, Fangjia Shen, Yechen Liu, Anusuya Nallathambi, Atthin Chandrashekar, Timothy G. Rogers 
所属机构：美国印第安纳州西拉斐特普渡大学
{pan251, an107, cavalosb, kang222, chris241, barnes88, aalawneh, liu2550, anallat, chand158, timrogers}@purdue.edu,
fangjias@acm.org

###### 摘要

机器学习工作负载的快速演进从根本上改变了 GPU 硬件，推动架构向 Multi-Chip Module (MCM) 拓扑、异步执行原语以及持久化、多阶段内核行为发展。尽管出现了这些转变，周期级仿真基础设施却落后了，缺乏对现代 GPU 物理非均匀性以及最先进 AI 工作负载海量规模的原生建模能力。为弥补这一差距，我们提出了一个周期级仿真框架，准确建模现代 GPU 世代，包括 Ampere、Hopper 和 Blackwell。经过与物理硅片的严格验证，该仿真器在 H100 GPU 上实现 99% 的 Pearson 相关系数和 13.5% 的平均绝对周期误差。利用这一基础设施，我们进行了架构案例研究，评估新兴设计方向，包括 chiplet 拓扑扩展、扩大的 SRAM 容量和带宽，以及 GPU 间预取策略。

## I 引言

机器学习改变了图形处理单元 (GPU) 设计的发展轨迹。虽然数据中心 GPU 继续支持传统的高性能计算 (HPC) 工作负载，但现代 AI 的庞大规模迫使范式发生转变。当代 GPU 现在从根本上专为加速机器学习训练和推理而设计。然而，与众多专用于机器学习的加速硬件不同，GPU 仍然致力于维持一定程度的可编程性，使其能够适应算法的变化。因此，GPU 的设计是通用可编程性与效率之间张力的一个有趣案例研究。过去十年的 GPU 硬件和软件设计提供了许多例子，从引入批量 CISC 风格的 Tensor Memory Accelerator (TMA，张量内存加速器) 和 Tensor Core，到引入微 GPU 和多 GPU 以实现扩展，再到内核融合、Warp 专门化、核内异步编程、持久化内核等软件优化。GPU 编程以达到峰值性能的方式在过去十年中发生了巨大变化。这一转变为当代和未来 GPU 设计带来了新的问题。在本文中，我们识别了一组关于 GPU 未来和当前状态的有意义的架构问题，并引入 Accel-Sim 2.0，一个经过验证的、可信的仿真框架来回答这些问题。

对 AI 计算能力的需求在硬件加速器领域创造了激烈的竞争。初创公司和学术项目提出了多样化的、高度专业化的设计，以牺牲 GPU 的可编程性来换取更高的效率 [^1] [^2] [^3] [^4] [^5] [^6] [^7] [^8] [^9]。例如，推理作为主导工作负载的出现凸显了以 SRAM 为重的芯片的优势，如 Cerebras 的 Wafer-Scale Engine [^1]，它配备了 44 GB 的 SRAM 以提供极致的片上带宽，以及 Groq（现为 NVIDIA）LPU [^2]，另一个以 SRAM 为重的芯片，依赖于软件定义的确定性来消除硬件同步开销。这些设计代表了与传统 GPU 的重大架构偏离。尽管 SRAM 提供的带宽优势明显，静态调度（在 LPU 的情况下）的直观优势也很清楚，但尚不清楚 GPU 的复杂微架构和动态、非确定性时序在多大程度上阻碍了其性能。如果可以在不改变软件、ISA、同步机制或核心配置的情况下构建具有更大带宽的 GPU，那是否就足够了？异步在多大程度上给 GPU 带来了成本 [^10]？通过准确建模当代架构的异步原语和硬件编排的数据移动，我们利用新开发的框架将 GPU 片外带宽推向假设极限，隔离出转移的执行瓶颈，显示确定性架构通常针对的同步开销实际上已被当代 GPU 设计有效掩盖（第 III 节）。

图 1：GPU 执行层次结构，从多 GPU 到多 die chiplet 到 SM 内 Warp 专门化内核流水线，通过 mbarrier 进行生产者-消费者同步。

GPU 设计的另一个主要趋势由摩尔定律的终结和硅光罩尺寸限制所驱动 [^11] [^12] [^13]。为扩展计算，GPU 系统在封装内分解为位于不同 chiplet 上的微 GPU。虽然编程模型维持了单一扁平设备的假象以减轻开发者负担，但这引入了缓存一致性和非均匀内存访问 (Non-Uniform Memory Access, NUMA) 效应。通过对比我们对当代 GPU 的忠实模型与不受过度交叉开关扩展和更少晶体管束缚的假设 GPU，我们探讨这一设计决策是否重要。透明的微 GPU 是否会损害性能，还是其影响已被隐藏？我们的评估表明，LLM 天然具有韧性，因为预填充阶段的计算密集度足以吸收增加的 chiplet 间延迟，而解码阶段缺乏局部性，不会因 L2 容量损失而受到惩罚。然而，依赖于 L2 空间重用的容量敏感工作负载会受到影响。由于数据复制缩小了有效缓存容量，图分析工作负载如 MST 性能下降 23%，ResNet-50 下降 20.7%，相比假设的单片设计。此外，即使是 LLM 也要付出隐性代价，与单片设计相比评估它们会引入 17% 更多的 L2 缺失，增加了内存系统的能耗（第 IV 节）。

最后，随着 AI 模型超越单设备内存容量限制，评估多 GPU 横向扩展架构变得至关重要。这个问题在容量受限的深度学习推荐模型 (Deep Learning Recommendation Model, DLRM) 中尤为突出，这些模型需要从单个 GPU 无法容纳的大型表中查找。为研究这些 GPU 间动态，我们构建了一个案例研究，探索使用统一虚拟寻址 (Unified Virtual Addressing, UVA) 来扩展 Meta 的 DLRM 有效容量 [^14]。为克服通过 NVLink 进行隐式远程内存访问的延迟，我们评估了一种基于 UVA 的远程预取机制。通过准确建模底层互连拓扑，我们的评估表明，虽然提出的预取策略加速了分布式查找，但整体性能达到了平台期。更重要的是，我们证明要充分利用 GPU 间带宽，未来架构必须将内存预取深度与核内资源的严格容量限制解耦（第 V 节）。

揭示这些架构洞察需要对当代系统行为的可见性，以及一个能够可信地支持在 GPU 上运行的多样化架构和工作负载范围的仿真模型。现有的开源仿真器都无法执行构成当代 AI 框架（如 PyTorch 和 vLLM [^15]）或优化实现（如 Flash Attention [^16] [^17] [^18]、NVIDIA 的 cuBLAS [^19] 或 CUTLASS [^20]）的复杂异步内核。

最相关的针对 NVIDIA GPU 的基础设施是 GPGPU-Sim [^21] 和 Accel-Sim 1.x [^22]，但两者都缺乏当代硬件建模和多 GPU 支持。为克服这些可见性限制并实现我们的周期级案例研究，我们广泛更新了 Accel-Sim 1.x 框架，使其支持对运行在 NVIDIA 架构（从 Volta 到 Blackwell）上的任何内核进行验证仿真。除了周期级仿真器更新之外，我们发现理解复杂融合、持久化内核的行为需要时间序列、细粒度的硅片内分析，而标准分析工具（如 Nsight Systems 和 Nsight Compute）无法轻松提供。为了对分析的 GPU 结果获得这种可见性，我们开发了 GPUVision，一个基于 CUPTI [^23] 的分析工具，从真实硬件收集微架构时间序列指标，实现与仿真输出的高保真比较。我们使用来自 22 个基准测试套件的超过 34,000 个内核实例验证 Accel-Sim 2.0 与 NVIDIA H100 和 B200 硬件的对比，在 Hopper 上达到 0.99 的 Pearson 相关系数和 13.5% 的平均绝对误差，在 B200 上达到 8.9%（详细评估见第 VI 节）。

本文做出以下贡献：

- Accel-Sim 2.0，一个针对 Hopper 和 Blackwell 架构的综合周期级 GPU 仿真框架，配合一个新颖的基于 CUPTI [^23] 的分析工具 GPUVision。它们共同实现了最先进工作负载的高保真执行和硬件验证，原生捕获新兴硬件机制（例如，多芯片拓扑、线程块簇）以及传统聚合指标所掩盖的动态时间相位。
- 一套全面的案例研究，评估未来 GPU 设计方向，特别分析扩展内存架构的性能影响以及异步同步开销的关键微架构影响。
- 对 GPU 上 NUMA 效应的详细分析，证明虽然固有的延迟容忍保护了 LLM 工作负载，但有效缓存容量的减少会损害依赖局部性的应用（如图分析和 CNN）的性能。
- 使用我们的多 GPU 仿真器对深度学习推荐模型中的瓶颈内核进行优化的案例研究。特别是，我们评估了由统一虚拟寻址 (UVA) 启用的通过 GPU 间互连预取内存访问的影响。

## II Accel-Sim 2.0

NVIDIA Hopper 标志着 GPU 编程方式的根本转变，现有的公开微架构仿真器（包括 Accel-Sim 1.x）都无法建模核心特性（表 I）。为了量化这一局限性，我们运行了缩放到类似 H100 的 Accel-Sim 1.x。我们将不支持的操作码映射到最接近的等效执行单元（例如，WGMMA 映射到 HMMA 单元），或在不存在等效指令时将其替换为 NOP（例如，TMA）。结果在两个不同的工作负载领域显示出严重的不准确性。首先，对于 SIMT 密集型 HPC 工作负载（表 V），Accel-Sim 1.x 在 GPC 周期上产生 36% 的平均绝对百分比误差，同时在内存层次结构上出现巨大偏差（L2 读访问 85% 误差，L1 读 59% 误差）。其次，在评估 MMA 主导的、Warp 专门化的 CUTLASS GEMM [^20] 时，基线产生了令人望而却步的 46% 周期误差。关键的是，由于 1.x 完全缺乏对 TMA 的支持，导致的内存子系统指标在架构上是无效的。此外，缺乏对 mbarrier 同步的支持创造了完全不现实的执行模式，忽略了依赖关系。由于旧仿真器无法暴露当代系统的真实瓶颈，我们的工作不是渐进式的精度改进；相反，它使以前不可能的架构研究成为可能。

### II-A 当代 GPU 编程模型

传统上，GPGPU 计算依赖于批量同步 SIMT 范式，其中线程块内的所有 warp 并发发出共享内存加载，然后在计算继续之前在块级屏障处同步。然而，为了满足当代 AI 工作负载的吞吐量需求，需要偏离这种独立线程执行模型，转而编排紧密耦合的异步任务。

Warp 专门化 [^24] [^25] 已成为高性能 GPU 内核的标准方法（图 1，右侧）。它通过将生产者 warp 专门用于从全局内存获取数据，而消费者 warp 同时对先前加载的瓦片执行矩阵运算和尾声处理，从而解耦执行。在当代 Hopper 和 Blackwell 架构上，这种周期级编排由专用硬件单元加速，包括 TMA、用于 Hopper 的异步 Warp 组级操作 (WGMMA，Warp Group Matrix Multiply Accumulate) 和用于 Blackwell 的 UTCMMA。这些操作之间的同步通过 mbarrier 原语执行。这种异步模型现在已经普及，支撑着 FlashAttention (FA) [^18] [^26] 以及核心 NVIDIA 库，如 NCCL [^27]、cuSolver [^28] 和 CUTLASS [^20]。

TMA 实现了硬件编排的批量数据移动。由于 TMA 使用统一编程模型，单个线程可以发出 TMA 指令来启动多维数据瓦片的传输。然后，TMA 硬件独立生成内存请求并管理传输，将数据移动与计算流水线解耦，减少指令发射开销。与 TMA 一起，Hopper 引入了线程块簇 (Threadblock Cluster)（协作组，CGA，Cooperative Groups Array），允许多个 SM 共享分布式共享内存池。在此基础上，TMA 多播允许单个线程将一个内存瓦片广播到集群中的所有 SM，进一步提高有效带宽。单元之间的异步执行需要通过 mbarrier (SYNCS) 进行细粒度同步，这是一个 64 位共享内存对象，跟踪线程到达和未完成的异步内存传输。此事务计数可以由 TMA 或 warp 发出的 LDGSTS 操作更新。消费者 warp 通过 mbarrier.try_wait 进行同步，在软件自旋循环 (spinloop) 中重复轮询屏障的相位位，通常通过 nanosleep 让出。下面的跟踪显示了 Hopper 上 FA-3 的代表性轮询循环。虽然取自 FA-3，但这种模式在我们检查的每个基于 mbarrier 的内核中基本相同。

<svg id="S2.SS1.p4.pic1" height="70.14" overflow="visible" version="1.1" viewBox="0 0 477.38 70.14" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,70.14) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 12.5 L 0 57.64 C 0 64.54 5.6 70.14 12.5 70.14 L 464.87 70.14 C 471.78 70.14 477.38 64.54 477.38 57.64 L 477.38 12.5 C 477.38 5.6 471.78 0 464.87 0 L 12.5 0 C 5.6 0 0 5.6 0 12.5 Z"></path></g><g style="--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" fill-opacity="1.0"><path style="stroke:none" d="M 0.69 12.5 L 0.69 57.64 C 0.69 64.16 5.98 69.45 12.5 69.45 L 464.87 69.45 C 471.4 69.45 476.68 64.16 476.68 57.64 L 476.68 12.5 C 476.68 5.98 471.4 0.69 464.87 0.69 L 12.5 0.69 C 5.98 0.69 0.69 5.98 0.69 12.5 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 12.93 7.4)"><foreignObject style="--ltx-fo-width:32.63em;--ltx-fo-height:4.2em;--ltx-fo-depth:0.2em;font-size:10pt;" height="60.88" overflow="visible" transform="matrix(1 0 0 -1 0 58.12)" width="451.51"><span id="S2.SS1.p4.pic1.1" style="width:32.63em;"><span id="S2.SS1.p4.pic1.1.1"><span id="S2.SS1.p4.pic1.1.1.1" style="font-size:80%;--ltx-fg-color:#000000;">c1f0 SYNCS.PHASECHK.TRANS64.TRYWAIT // mbarrier</span></span> <span id="S2.SS1.p4.pic1.1.2"><span id="S2.SS1.p4.pic1.1.2.1" style="font-size:80%;--ltx-fg-color:#000000;">c200 NANOSLEEP // nanosleep</span></span> <span id="S2.SS1.p4.pic1.1.3"><span id="S2.SS1.p4.pic1.1.3.1" style="font-size:80%;--ltx-fg-color:#000000;">c210 SYNCS.PHASECHK.TRANS64 // predicate for BRA</span></span> <span id="S2.SS1.p4.pic1.1.4"><span id="S2.SS1.p4.pic1.1.4.1" style="font-size:80%;--ltx-fg-color:#000000;">c220 BRA c1f0 // jump to start of spinloop</span></span></span></foreignObject></g></g></svg>

mbarrier 被限制在集群范围内。相同的机制可以改为使用全局加载来实现，与上面的 mbarrier 循环非常相似，只是控制数据通过 LDG.E.STRONG.SYS 获取；STRONG.SYS 限定符表示数据从 L2 提供，绕过 L1。这种软件驱动的轮询严重损害了跟踪驱动的仿真。执行的自旋循环迭代的确切次数取决于硬件时序，这不可避免地因跟踪过程的开销而膨胀。因此，跟踪捕获了过多且不具代表性的轮询迭代次数。将这些动态轮询循环视为静态架构产物是不正确的，重放它们会扭曲仿真的执行时序。Hopper 上的 Tensor Core 可以利用 warpgroup 异步执行更大瓦片的矩阵乘法。一个 warpgroup 由四个连续的 warp 组成，每个 warp 调度到一个子核心，四个子核心协作执行单个 WGMMA 操作。在操作开始之前，屏障 (WARPGROUP.ARRIVE) 同步 warp 以确保每个 warp 都准备好了，第二个屏障 (WARPGROUP.DEPBAR) 确认所有 warp 都已完成。这种细粒度同步和 warpgroup 抽象以前都不支持。两者都在 Accel-Sim 2.0 中实现，以准确捕获 Hopper Tensor Core 吞吐量。

### II-B 跟踪器

我们在支持 TMA 的 NVBit v1.8 [^29] 上构建跟踪器。为了支持 mbarrier 和 TMA 使用的张量描述符，我们实现了动态寄存器值跟踪。尽管我们的实现支持所有指令的通用寄存器跟踪，但我们仅针对关键同步原语选择性地启用它，以最小化跟踪开销。我们采用了受 NVAS [^30] 启发的自旋循环检测方法：在跟踪生成期间，我们运行内核两次并比较遍次之间的指令计数，以隔离非确定性自旋循环部分。然后，跟踪器过滤掉冗余迭代，发出循环的单个规范遍次。在仿真期间，我们不是盲目重放静态跟踪，而是功能性地建模自旋循环并动态评估同步。在异步等待失败时，仿真器原生地再现硬件的结构行为（自旋循环）。这种动态评估忠实地再现了真实硬件同步行为，使第 III-B 节中提出的详细开销研究成为可能。

表 I：Hopper H100 配置，对比 Accel-Sim 1.x 基线与 Accel-Sim 2.0 中添加的特性。

|  | 继承自 Accel-Sim 1.x | Accel-Sim 2.0 |
| --- | --- | --- |
| SM 数量 | 132 | 新操作数收集器，自旋循环支持，chiplet 感知 CTA 调度，协作组支持，集群控制 |
| L1 Cache/共享内存 | 256 KB，4 banks | TMA，CGA 多播，分布式共享内存 |
| 执行单元数量 <sup>†</sup> | 4 FP，4 DP，4 INT，4 SFU，4 HMMA | WGMMA，UTC*MMA，warpgroup commit/wait，2-CTA，执行单元重构 |
| L2 Cache | 50 MB，80 Banks | 模 IPOLY 哈希，LRC，chiplet 缓存策略 |
| MMA 延迟 | 固定 | 可变（取决于 N） |
| 内存 | HBM 带宽/延迟 | HBM3，HBM3e 带宽/延迟 |
| 互连 | 单片交叉开关 | chiplet 互连，NVLink |
| 同步原语 | Barrier | mbarrier，bar.arv，bar.sync，ldgstsbar，fence，UTCBAR，WARPGROUP |
| 跟踪器 | SASS 寄存器依赖，控制流 | 寄存器值跟踪，自旋循环处理，多 GPU 跟踪，跟踪压缩，跟踪分页，张量描述符支持，Pytorch 每层支持 |
| 性能计数器 | 54 | 11,072 |
| 关联 | 内核级 Nsight Compute | 周期级 GPUVision |

<sup>†</sup> FP：单精度浮点，DP：双精度浮点，INT：整数，SFU：特殊函数单元，HMMA：Volta tensor core。

为了支持多 GPU 工作负载，我们将跟踪器扩展为 NVLink 感知、多上下文跟踪器，捕获给定 GPU 上下文的所有架构事件，以及推理分配所有权和共享所需的 CUDA 内存管理元数据。由于地址在运行时分配，跟踪器使用 NVIDIA 驱动程序 API（例如，CudaMemMap）构建精确的每 GPU 虚拟地址映射，并将其传递给仿真引擎。在仿真期间，框架查询此映射以将每个内存请求分类为本地或远程访问，通过 RDMA 将远程请求路由到互连模型。互连是基于 BookSim [^31] 的自定义子系统；它原生支持环形、基于交换机的集群和全对全网络等常见拓扑，而其模块化配置文件可以轻松适应新兴或专有拓扑。跟踪器还记录 CPU-GPU 和/或 GPU-GPU 之间的内核间同步事件，仿真器前端使用这些事件构建内核依赖关系的有向无环图 (DAG)。

为了解决跟踪驱动仿真固有的严重存储瓶颈，我们实现了原生 zstd 压缩跟踪 I/O，在我们的工作负载套件中平均实现了 27.2 倍的存储减少。Accel-Sim 1.x 以 CTA 粒度加载跟踪。这在持久化内核执行下（vLLM [^15] 等框架常用）成为一个严重问题，其中每 CTA 跟踪变得非常庞大；在这种情况下，我们观察到仿真器经常需要高达 200 GB 的运行时内存。为了解决这个问题，我们引入了基于页的跟踪加载。对于每个 CTA 内的每个 warp，跟踪被压缩成块（默认 2048 条指令，选择以平衡压缩比与内存占用），跟踪是双缓冲的，因此仿真器逐块流式传输指令。使用这种方案，无论内核大小如何，运行时内存都保持在大约 4 GB 的边界。跟踪 LLM 中的每个内核在跟踪时间和产生的跟踪量方面都是极其昂贵的。幸运的是，机器学习工作负载表现出高度可预测的内核启动序列。这种规律性在 LLM 中尤为明显，LLM 由相同的、重复的 transformer 块组成，因此跟踪单个块提供了足够的数据来准确推断端到端性能 [^32]。为了利用这一点，我们实现了一个 PyTorch hook，动态切换 NVBit 跟踪器，让我们灵活地精确选择要跟踪的层。为了验证单个 transformer 块在真实硬件上准确推断到完整模型，我们使用 Nsight Systems 在 H100 上分析了完整的 Llama-3.1-8B 推理遍次（2K token 预填充，128 解码步骤）。通过在所有 32 个解码器块上放置 NVTX 范围，我们捕获了每个主要和辅助内核，没有遗漏；因此，将单个块的测量延迟乘以 32 可在 0.97%（预填充）和 3.06%（解码）的范围内再现直接测量的全栈硬件延迟。

### II-C 内存子系统

虽然 Blackwell 架构正式化了多 die 架构，但之前的架构（Ampere 和 Hopper）已经通过逻辑 L2 分区展现出空间分解。uGPU（微 GPU）（图 1）是单个 GPU die 的逻辑分区，其行为类似于 chiplet：每个 uGPU 拥有私有 L2 分区和直接连接的高带宽内存 (High Bandwidth Memory, HBM) 堆栈。这种结构划分引入了明显的 NUMA 效应，从根本上改变了当代 GPU 性能特征 [^33]。

图 2：建模的微 GPU 内存子系统的高级概览，源自针对 NVIDIA H100 和 B200 架构的定向微基准测试。

图 2 说明了本工作中建模的分区 L2 缓存架构，以捕获这些 NUMA 动态。为了减少延迟，Hopper 及后续架构在分区之间复制数据以减轻互连开销 [^34]。为了减少进入这个分布式 L2 的流量，Hopper 采用了 L2 请求合并器 (L2 Request Coalescer, LRC) ⓐ 来聚合来自不同 SM 的针对相同 L2 扇区的 L1 缺失。因此，L2 缓存流量与 L1 缺失量不成比例。通过微基准测试，我们将 LRC 表征为每 GPC 结构。我们评估了两种配置：两个 CTA 在同一个 GPC 上执行，以及两个 CTA 在不同 GPC 上执行，使用协作组来强制执行预期的放置。我们发现，LRC 仅在这些请求来自同一 GPC 内的 SM 时，才能将最多四个读请求合并为单个事务（4:1 合并比）。在这个合并阶段之后，GPC 将所有内存请求路由到位于同一空间分区内的 L2 bank（本地 L2）。

虽然 NVIDIA 的硬件实现仍未公开披露，但我们进行了针对性的微基准测试来研究这些本地和远程内存行为。我们首先使用内存延迟测试来表征数据如何跨 uGPU 映射。微基准将执行限制在单个 warp，并发出 128B 跨步加载。产生的延迟表现出清晰的周期性模式：每 8192B 区域在慢速和快速访问之间交替。这揭示了 8192B 的 uGPU 映射步长，与 A100 [^35] 匹配。在每个 SM 上重复实验，识别出哪些 SM 位于同一个 uGPU 上。然后，我们选择位于不同 uGPU 上的两个 SM 来探测 L2 缓存策略。我们的 L2 缓存策略微基准测试结果显示，内存子系统如图 2 所示运行：如果目标数据位于本地 HBM 中，本地 L2 在缺失时直接获取它 ⓑ，绕过芯片间互连。如果数据映射到远程 HBM，请求仍必须执行本地标签检查 ⓒ，以确定本地 L2 中是否已存在复制副本。如果此本地检查缺失，请求将通过芯片间互连 ⓓ 转发到远程 L2 分区。然后，远程 L2 执行自己的标签检查；命中 ⓔ 会跨互连返回数据，而远程缺失会触发从远程 HBM 获取。一旦远程访问解决，检索到的数据将被复制并缓存在两个 L2 分区中。

虽然 CUDA 依赖于宽松的内存一致性模型，而不是严格的线程间顺序 [^36] [^37] [^38] [^39]，但硬件必须保证提交到特定 L2 分区的存储对于来自不同 uGPU 上任何 SM 的读请求都是可访问的。我们的微基准测试揭示，硬件使用混合"本地写通、远程写回"策略。我们使用上述方法在不同 uGPU 上选择两个 SM。一个 SM 写入一个地址，之后两个 SM 都加载它。两个加载都在本地命中，并且在 Nsight Compute 中没有观察到 uGPU 间加载流量。这表明所有存储请求最初路由到本地 L2。无论底层物理 HBM 映射如何，本地 L2 通过将数据跨互连 ⓓ 转发到远程 L2 来执行写通。然后，远程 L2 使用标准写回策略处理请求。为了防止在缓存行替换期间发生冲突的内存更新，对 HBM 的写回由物理地址所有权仲裁：只有与物理主节点对应的 L2 分区将脏数据写回内存，而非所有者分区则丢弃它。

### II-D 仿真器

表 I 突出了我们在基线 Accel-Sim 1.x 框架之上所做的更改。除了启用当代 LLM 工作负载中使用的新关键特性（如 TMA 和新异步原语）之外，我们还更新了操作数收集器，以提高性能和精度，如先前工作所观察到的 [^40]。通过其他软件优化（如 SIMT 流水线重构），我们达到了 27.5k 千 warp 指令每秒，比 Accel-Sim 1.x 提高了 2.2 倍，即使启用了所有新特性。为了支持非二次幂数量的 L2 bank（H200、B200），我们实现了组合 IPOLY+MODULO 哈希。在 Hopper 之外，Blackwell 数据中心 GPU 引入了 TCgen5 tensor core (UTCMMA) 和协作 2-CTA 执行模式，其中相邻线程块处理更大的瓦片尺寸，所有这些都在我们的框架中以周期级保真度建模。

Accel-Sim 1.x 附带脚本，通过 Nsight 工具收集内核级统计信息并执行内核级关联。为了获得对硬件的额外洞察，我们开发了 GPUVision，它将硬件 GPU 性能指标作为周期计数的函数进行分析和绘图。我们强调 GPUVision *不是*基于仿真的：它测量真实硬件。它利用 CUPTI 的性能监视器采样来收集性能计数器。GPUVision 暴露与 Nsight Compute 相同的指标集；NCU 中可用的任何计数器都可以收集。不同之处在于，GPUVision 将这些指标报告为 CSV 格式的周期级时间序列，而不是每个内核的单个聚合值。与 NVIDIA Nsight Compute 和 Nsight Systems 相比，GPUVision 生成易于使用的 CSV 输出，并且能够 hook 任意 CUDA API 调用。GPUVision 分析 Nsight Compute 无法分析的事件；例如，Nsight Compute 仅限于内核启动，而 GPUVision 还可以分析 cudaMemcpy 等 API。真正的优势来自将硬件 GPUVision 与重新设计的仿真统计数据配对。研究人员可以在测量和仿真执行之间执行周期级关联（图 9），解锁以前不可能实现的分析水平。

## III 解构异步

为了展示 Accel-Sim v2.0 实现的架构研究，我们探索了 AI 加速的更广阔领域。在这个领域内，Groq LPU [^2] 和当代 GPU 代表两种分歧的设计范式：软件定义的、确定性调度与海量片上 SRAM，相对于复杂的、硬件管理的异步执行。为了量化这些方法之间的架构权衡并指导未来方向，我们在验证的 H100 基线配置上评估优化的、Warp 专门化的 CUTLASS GEMM 内核 [^20]。此设置通过纳入新兴定制加速器的两个关键特性来隔离精确的执行协调成本。首先，我们扩大 L2 带宽以确定消除内存传输作为主要执行瓶颈所需的精确阈值。其次，我们通过隔离异步协调原语（如 mbarrier）的延迟来评估动态 GPU 执行固有的同步开销。通过将当代运行时调度与不受屏障同步成本影响的确定性基线进行比较，我们量化了动态协调的性能代价，以确定异步原语开销对端到端吞吐量的真实影响。
### III-A 无约束带宽

为了探索这种范式的性能边界，我们确保 L2 始终命中，并通过超频内存子系统来扩展可用的 L2 带宽。关键的是，我们维持 SM 内部共享内存、寄存器文件和功能单元流水线的基线吞吐量。由于专门化的 MMA warp 仍然必须通过内部共享内存加载操作数，任何观察到的性能提升都源于缓解全局的、SM 外的带宽瓶颈，而非加速 SM 内部的执行。

图 3：使用 CUTLASS 评估的 4096x4096x4096 密集 GEMM 在模拟 H100 上的 TFLOPS。内核配置表示为 [线程块瓦片形状 (MxNxK)] – [线程块簇维度]。

我们使用 CUTLASS Profiler [^20] 评估 4096x4096x4096 密集 GEMM 工作负载，扫描不同的瓦片大小和线程块簇维度。图 3 展示了性能随 L2 带宽变化的扩展情况。从该评估中出现了三种不同的扩展趋势。首先，扩展 L2 带宽对较小的线程块簇效果显著不成比例。大型簇（例如 4x2x1）使用 TMA 多播：同一簇行或列中的 CTA 消费相同的输入瓦片，因此单个 TMA 请求仅获取一次瓦片并将其广播到每个参与 CTA 的共享内存中，从而减少了聚合 L2 带宽需求。因此，这些配置在基线时受计算限制，从扩展的 L2 带宽中获益甚少。较小的簇（1x1x1 和 2x1x1）没有或仅有有限的多播机会，必须为共享操作数发出冗余加载。这些受 L2 带宽限制的配置从带宽扩展中受益，在大约 8 倍 L2 带宽时达到递减收益之前实现了高达 2.64 倍的加速。

第二个趋势突出了一个核心权衡：大型簇产生更高的有效带宽，但不完美的制造严重影响其占用率。即使在 16 倍 L2 带宽下，4x2x1 配置也只能维持 1x1x1 吞吐量的 90%。由于 CGA 要求将一个簇的所有 CTA 调度到同一个 GPC 上，一个 GPC（18 个 SM）最多容纳两个 8-SM 簇 [^41]。在八个 GPC 中，这需要 128 个 SM，但良率修复使 H100 只有 120 个活跃 SM。与可以灵活地打包到幸存 SM 中的小簇不同，大型簇的严格空间约束使活跃核心处于空闲状态，导致 10% 的吞吐量损失。

最后一个趋势适用于 FP8 内核。尽管其性能随 L2 带宽扩展，但它仅达到约 1440 TFLOPS，即峰值密集 FP8 吞吐量的约 73% [^41]。这一不足并非来自内存系统：内核定期将累加器值提升为 FP32，而这种提升在 SIMT 流水线上执行，一旦 L2 带宽不受约束，内核就受 SIMT 吞吐量限制。

<svg id="S3.SS1.p5.pic1" height="140.56" overflow="visible" version="1.1" viewBox="0 0 477.38 140.56" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,140.56) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 12.5 L 0 128.05 C 0 134.96 5.6 140.56 12.5 140.56 L 464.87 140.56 C 471.78 140.56 477.38 134.96 477.38 128.05 L 477.38 12.5 C 477.38 5.6 471.78 0 464.87 0 L 12.5 0 C 5.6 0 0 5.6 0 12.5 Z"></path></g><g style="--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" fill-opacity="1.0"><path style="stroke:none" d="M 0.69 12.5 L 0.69 128.05 C 0.69 134.58 5.98 139.86 12.5 139.86 L 464.87 139.86 C 471.4 139.86 476.68 134.58 476.68 128.05 L 476.68 12.5 C 476.68 5.98 471.4 0.69 464.87 0.69 L 12.5 0.69 C 5.98 0.69 0.69 5.98 0.69 12.5 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 12.93 124.93)"><foreignObject style="--ltx-fo-width:32.63em;--ltx-fo-height:0.69em;--ltx-fo-depth:8.59em;font-size:10pt;" height="128.53" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="451.51"><span id="S3.SS1.p5.pic1.1" style="width:32.63em;"><span id="S3.SS1.p5.pic1.1.1"><span id="S3.SS1.p5.pic1.1.1.1" style="--ltx-fg-color:#000000;">要点 #1：<span id="S3.SS1.p5.pic1.1.1.1.1"><span id="S3.SS1.p5.pic1.1.1.1.1.1">L2 带宽仅在缺乏 SM 间重用时成为瓶颈：单 CTA 簇获得高达 2.64 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\times"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">×</mo> <annotation encoding="application/x-tex">\times</annotation></semantics></math> 的加速，并在接近 8 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\times"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">×</mo> <annotation encoding="application/x-tex">\times</annotation></semantics></math> 带宽时饱和，而 4x2x1 簇通过 TMA 多播恢复相同的流量并受计算限制。在带宽不受约束的情况下，与峰值的剩余差距是架构性的：簇到 GPC 的放置和良率修复将占用率限制在约 90%，而 FP8 累加器提升将限制器转移到 SIMT 吞吐量，达到约 73% 的峰值。</span></span></span></span></span></foreignObject></g></g></svg>

### III-B 异步开销

Hopper 通过 mbarrier.try_wait 指令在生产者（TMA）和消费者（WGMMA）warp 之间强制执行严格的执行顺序，以防止共享内存数据冒险。如果屏障条件未满足，warp 执行 nanosleep 指令并稍后重试。这种轮询作为两级机制运行：硬件级 try_wait 在完成时立即唤醒，超时后回退到基于软件的二级轮询循环（在第 II-A 节中描述）。这个睡眠间隔的持续时间决定了一个关键权衡：较短的间隔最小化唤醒延迟，但在频繁重试上浪费发射槽位，而较长的间隔节省指令带宽，但在屏障解决后可能导致 warp 停顿。为了量化这种异步屏障开销，我们扫描 nanosleep 周期数，控制等待 warp 唤醒以轮询 mbarrier 的频率。我们还包括一个预言点，假设一个纯硬件系统可以无限期轮询，在仍然强制执行正确性所需的 warp 间 mbarrier 依赖关系的同时限定可实现的性能。

图 4：在 CUTLASS 中针对 4096x4096x4096 密集 GEMM 在不同自旋循环 NANOSLEEP 间隔扫描下的模拟 H100 TFLOPS。内核配置表示为 [线程块瓦片形状 (MxNxK)] – [线程块簇维度]。

图 4 评估了第 III-A 节中分析的相同 CUTLASS 分析器内核。在大多数配置中，频繁屏障轮询的开销可以忽略不计。由于大量共享内存使用将占用率限制为每个 SM 一个线程块（通常为 12 个 warp），并且由于 Hopper 依赖长延迟异步指令（如 TMA 加载和 WGMMA），warp 调度器经常经历没有合格 warp 的空闲发射周期。因此，发出额外的 try_wait 轮询指令只是消耗这些空闲周期，而不会降低整体性能。事实上，执行时间对轮询频率保持不敏感，直到睡眠间隔变得过大并导致 warp 错过关键的唤醒窗口。值得注意的是，两个 1x1x1 瓦片配置在整个扫描中表现出零退化。这是因为 1x1x1 配置不使用 TMA 多播，这是 Hopper 上放大有效 L2 带宽并达到受计算限制的峰值 TFLOPS 的架构要求。通过保持严格的内存限制，这些内核的关键路径被异步 TMA 内存传输占据。由于计算阶段相对于内存传输时间较短，warp 对精确调度不敏感；低效轮询或错过唤醒窗口造成的额外延迟可以轻松吸收，而不会延长整体关键路径。

<svg id="S3.SS2.p3.pic1" height="123.95" overflow="visible" version="1.1" viewBox="0 0 477.38 123.95" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,123.95) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 12.5 L 0 111.45 C 0 118.35 5.6 123.95 12.5 123.95 L 464.87 123.95 C 471.78 123.95 477.38 118.35 477.38 111.45 L 477.38 12.5 C 477.38 5.6 471.78 0 464.87 0 L 12.5 0 C 5.6 0 0 5.6 0 12.5 Z"></path></g><g style="--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" fill-opacity="1.0"><path style="stroke:none" d="M 0.69 12.5 L 0.69 111.45 C 0.69 117.97 5.98 123.26 12.5 123.26 L 464.87 123.26 C 471.4 123.26 476.68 117.97 476.68 111.45 L 476.68 12.5 C 476.68 5.98 471.4 0.69 464.87 0.69 L 12.5 0.69 C 5.98 0.69 0.69 5.98 0.69 12.5 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 12.93 91.73)"><foreignObject style="--ltx-fo-width:32.63em;--ltx-fo-height:1.89em;--ltx-fo-depth:6.19em;font-size:10pt;" height="111.93" overflow="visible" transform="matrix(1 0 0 -1 0 26.21)" width="451.51"><span id="S3.SS2.p3.pic1.1" style="width:32.63em;"><span id="S3.SS2.p3.pic1.1.1"><span id="S3.SS2.p3.pic1.1.1.1" style="--ltx-fg-color:#000000;">要点 #2：<span id="S3.SS2.p3.pic1.1.1.1.1"><span id="S3.SS2.p3.pic1.1.1.1.1.1">屏障轮询开销仅在 warp 调度器繁忙时才重要。在 TMA 驱动的 GEMM 中，长延迟异步加载使发射槽位空闲，额外的 <span id="S3.SS2.p3.pic1.1.1.1.1.1.1">try_wait</span> 检查填充它们而不会影响吞吐量，直到睡眠间隔增长到足以延迟唤醒。</span></span></span></span></span></foreignObject></g></g></svg>

## IV 空间开销

为了说明 chiplet 架构对内存系统的潜在影响，我们首先检查 L2 带宽使用情况。图 5 显示了 Lonestar 基准测试套件 [^42] 中的最小生成树（MST）应用在 chiplet 本地和跨 chiplet 访问的 L2 读取带宽。该基准在 CSR 图上计算最小生成树。我们在一次迭代中分析了三个内核，它们共同在 CSR 图上执行每次迭代的最小跨组件边发现，并构成应用中的主要不规则读取阶段。诸如 MST 之类的图应用通常将每个 CTA 分配给不同的顶点或边子集。然而，CTA 在遍历到相邻节点的边时仍然访问相同的全局结构，导致跨 CTA 的内存访问重叠。如图 5 所示，平均而言，26% 的总访问对应于跨 chiplet 流量，表明映射到不同 chiplet 上的 SM 的 CTA 在共享的全局结构上表现出数据重用。

图 5：MST 图工作负载 [^42] 的模拟 H100（第 VI 节）L2 全局读取、DRAM 读取和 chiplet 远程读取的带宽利用率。Chiplet 远程读取归一化到总 L2 带宽（而不是远程加载带宽），以说明它们对整体 L2 流量的相对贡献。

这突出了基于 chiplet 的内存子系统中的一个关键微架构权衡：由于并发线程块频繁访问共享结构，相同的缓存行在每个 chiplet 的 L2 分区之间冗余复制，降低了有效的全局缓存容量。表 II 说明了 MST 中的这一损失，其中 chiplet 配置使 L2 全局每千条指令缺失数（MPKI）比单片 H100 架构增加了 86.46%，导致 24% 的执行减速。我们在 ResNet-50 [^43] 中观察到类似的损失，其中 cuDNN 前向卷积在单片 L2 基线上执行速度快 20.7%，这是由于 L2 缺失减少了 20.1%。尽管前向卷积通常受计算限制，但其吞吐量依赖于空间数据重用；将有效容量牺牲给复制会导致不必要的容量缺失。

表 II：比较 H100 分区 L2 配置与具有单片 L2 的 H100 GPU 运行 MST [^42] 的模拟。

| 计数器 | H100 | H100 单片 | Chiplet/单片 |
| --- | --- | --- | --- |
| 内核延迟 | 272,134 | 219,456 | +24.00% |
| L2 全局带宽 | 31.6% | 38.2% | -17.25% |
| L2 全局加载 MPKI | 228.07 | 122.32 | +86.46% |
| DRAM 带宽 | 43.8% | 29.7% | +47.37% |

LLM 预填充阶段对这些约束具有韧性。尽管处理理论上应该引起缓存抖动的大工作集，我们的评估表明影响很小。为了隔离这种行为，我们使用 FlashAttention-3 [^18] 内核评估预填充传递，配置批大小为 10、输入序列长度为 544、上下文长度为 12800，在 Qwen-3 [^44] 上。这种配置产生大约 50 MB 的 KV 缓存工作集。尽管合并查询矩阵略微超过 H100 GPU 的 L2 容量，但这个代表性的压力测试表明，预填充缓存利用率在很大程度上不受容量碎片化的影响。

表 III：比较 H100 分区 L2 配置与假设的具有单片 L2 的 H100 GPU 运行 FA-3 预填充 [^15] [^18] 的模拟。全局读取仅包括对本地 L2 的访问。远程读取归一化到总 L2 带宽。

| 计数器 | H100 | H100 单片 | Chiplet/单片 |
| --- | --- | --- | --- |
| 内核延迟 | 3,429,039 | 3,429,661 | -0.02% |
| L2 全局带宽 | 45.5% | 44.0% | +3.42% |
| L2 全局加载 MPKI | 59.54 | 49.45 | +20.40% |
| DRAM 带宽 | 12.7% | 12.4% | +2.29% |

表 III 详细说明了在 H100 配置下建模的该内核的模拟性能。尽管分区设计的有效容量减少，但整体内核延迟几乎相同。我们观察到 L2 全局带宽的微小差异。这种小的差异源于 LRC。由于 LRC 合并窗口严格限制在初始请求到达和数据返回之间，分区设计引入的时序偏移改变了合并率，导致 L2 访问的微小波动。

然而，分区设计表现出 L2 缺失增加 20.4%。由于预填充阶段保持受计算限制，额外的内存访问不会改变性能瓶颈，导致没有整体执行退化。然而，这种行为具有能量影响。额外的缺失需要 20.4% 更多的数据穿越芯片间互连，增加了整体能耗 [^45]。HBM 扇区读取仅显示微小增加。这表明虽然本地容量减少，但本地缺失经常导致远程 L2 命中。这些远程命中满足内存请求而不产生额外的 HBM 流量。对于解码阶段，由于令牌生成受内存限制并且缺乏固有的数据重用，它几乎不表现出 L2 局部性。因此，解码阶段对 chiplet 架构引入的有效容量减少不敏感。

<svg id="S4.p6.pic1" height="107.35" overflow="visible" version="1.1" viewBox="0 0 477.38 107.35" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,107.35) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 12.5 L 0 94.84 C 0 101.75 5.6 107.35 12.5 107.35 L 464.87 107.35 C 471.78 107.35 477.38 101.75 477.38 94.84 L 477.38 12.5 C 477.38 5.6 471.78 0 464.87 0 L 12.5 0 C 5.6 0 0 5.6 0 12.5 Z"></path></g><g style="--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" fill-opacity="1.0"><path style="stroke:none" d="M 0.69 12.5 L 0.69 94.84 C 0.69 101.37 5.98 106.65 12.5 106.65 L 464.87 106.65 C 471.4 106.65 476.68 101.37 476.68 94.84 L 476.68 12.5 C 476.68 5.98 471.4 0.69 464.87 0.69 L 12.5 0.69 C 5.98 0.69 0.69 5.98 0.69 12.5 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 12.93 91.73)"><foreignObject style="--ltx-fo-width:32.63em;--ltx-fo-height:0.69em;--ltx-fo-depth:6.19em;font-size:10pt;" height="95.32" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="451.51"><span id="S4.p6.pic1.1" style="width:32.63em;"><span id="S4.p6.pic1.1.1"><span id="S4.p6.pic1.1.1.1" style="--ltx-fg-color:#000000;">要点 #3：<span id="S4.p6.pic1.1.1.1.1"><span id="S4.p6.pic1.1.1.1.1.1">激进的数据复制降低了局部性依赖应用可用的有效缓存容量，降低了图分析和 CNN 等工作负载的性能。由于现代 GPU 擅长通过内存级并行性隐藏延迟，工作负载不受互连延迟的影响。</span></span></span></span></span></foreignObject></g></g></svg>

## V 横向扩展限制

虽然多 GPU 执行是扩展 AI 模型的标准做法，但表征细粒度执行瓶颈仍然具有挑战性。例如，将通信原语与计算重叠对于最大化吞吐量至关重要，但现有的分析器仅捕获聚合的系统级性能。此外，当前的多 GPU 模拟器通常需要自定义基准，无法直接执行真实的 PyTorch 工作负载。

为了演示我们的框架如何克服这些局限性，我们展示了两个案例研究。首先，我们在多 GPU 模拟器中评估推荐系统 EmbeddingBag [^46] 内核，识别内存带宽饱和限制并提出微架构优化以推动性能包络。其次，我们使用 GPUVision 分析 NCCL 和 GEMM 重叠；与报告静态汇总指标的传统内核级分析器不同，我们的细粒度时间序列揭示了 Hopper 的静态瓦片分配如何在并发执行期间引起严重的尾延迟瓶颈。

### V-A DLRM 中的嵌入内核

DLRM 模型的嵌入查找阶段涉及从嵌入表中读取多行并对值执行归约操作。嵌入袋算子用于使用 PyTorch CUDA 后端内核 [^46] 处理给定表。虽然此内核有其他执行不同类型归约操作（例如 sum、mean 或 max）的变体，但基本机制在这些变体中保持一致。通常，原生 PyTorch 假设与嵌入表对应的所有查找对 GPU 而言都是本地的，这意味着数据存储在执行计算的同一 GPU 的 HBM 中。这个假设简化了访问模式，并确保嵌入表查找期间的低延迟、高吞吐量操作。DLRM 模型的原生 PyTorch 实现是一个 memcpy 编排解决方案，其中表查找的结果通过 CUDA memcopy 传输到目标 GPU。可以重新设计嵌入袋内核以直接访问位于相邻 GPU 上的数据（通过 UVA），从而实现更友好的编程抽象。

图 6：在不同预取距离下基线和预取优化 EmbeddingBag 内核的模拟 H100（第 VI 节）多 GPU 性能和 NVLink 带宽结果。预取（PF）配置标记为 PF_<PF 距离>。使用批大小为 1024 和嵌入宽度为 80 在 Meta 生产跟踪 [^14] 上获得。

由于嵌入内核执行一系列嵌入表查询，自然要问传统编译器技术（如预取和循环展开）是否有助于提高内存级并行性。图 6 描述了相对于基线的归一化加速以及 NVLink 上 GPU 间互连带宽的利用率。增加预取距离由于更好的 NVLink 利用率而改善了相对于基线的加速。然而，将预取距离增加到超过 20 的效益有限（并且性能通常略有下降）。这是因为预取导致片上资源（如寄存器）的使用增加，这限制了整体 GPU 占用率（而基线运行 4 个 CTA/SM，占用率在大预取距离时下降到 1-2 个 CTA/SM）。因此，至关重要的是要问未来的 GPU 架构是否可以帮助在不损害占用率的情况下跨大距离预取，并像理想情况那样最大化 NVLink 利用率。

<svg id="S5.SS1.p3.pic1" height="90.74" overflow="visible" version="1.1" viewBox="0 0 477.38 90.74" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,90.74) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 12.5 L 0 78.24 C 0 85.14 5.6 90.74 12.5 90.74 L 464.87 90.74 C 471.78 90.74 477.38 85.14 477.38 78.24 L 477.38 12.5 C 477.38 5.6 471.78 0 464.87 0 L 12.5 0 C 5.6 0 0 5.6 0 12.5 Z"></path></g><g style="--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" fill-opacity="1.0"><path style="stroke:none" d="M 0.69 12.5 L 0.69 78.24 C 0.69 84.76 5.98 90.05 12.5 90.05 L 464.87 90.05 C 471.4 90.05 476.68 84.76 476.68 78.24 L 476.68 12.5 C 476.68 5.98 471.4 0.69 464.87 0.69 L 12.5 0.69 C 5.98 0.69 0.69 5.98 0.69 12.5 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 12.93 75.12)"><foreignObject style="--ltx-fo-width:32.63em;--ltx-fo-height:0.69em;--ltx-fo-depth:4.99em;font-size:10pt;" height="78.72" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="451.51"><span id="S5.SS1.p3.pic1.1" style="width:32.63em;"><span id="S5.SS1.p3.pic1.1.1"><span id="S5.SS1.p3.pic1.1.1.1" style="--ltx-fg-color:#000000;">要点 #4：<span id="S5.SS1.p3.pic1.1.1.1.1"><span id="S5.SS1.p3.pic1.1.1.1.1.1">预取远程嵌入查找的有效性受到 CTA 占用率的限制，而占用率本身受到稀缺片上资源的限制。这促使架构能够在不牺牲占用率的情况下深度预取</span></span></span></span></span></foreignObject></g></g></svg>

### V-B NCCL/GEMM 重叠

除了仿真驱动的探索，我们的框架还集成了 GPUVision，这是一种周期级分析工具，旨在直接在物理硬件上表征执行动态。为了演示 GPUVision 在真实硅片上的强大功能，我们使用它来评估 NCCL/GEMM 重叠的微架构动态，这是全分片数据并行（FSDP）配置 [^47] 中的常见执行模式。为了保证确定性调度并实现并发开销的精确隔离，我们构建了一个 CUDA Graph [^48]，它严格将工作负载划分为三个阶段：<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="100.00" height="100.00" overflow="visible"><g transform="translate(0,100.00) scale(1,-1)"><g transform="translate(0,0)"><circle fill="none" r="0" stroke="#000000" stroke-width="0.4" x="0" y="0"></circle></g><g transform="translate(0,0)"><g transform="scale(1,-1)"><text xml:id="S5.SS2.p1.pic1.1">1</text></g></g></g></svg> 隔离 NCCL，独立的 AllGather；<svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="100.00" height="100.00" overflow="visible"><g transform="translate(0,100.00) scale(1,-1)"><g transform="translate(0,0)"><circle fill="none" r="0" stroke="#000000" stroke-width="0.4" x="0" y="0"></circle></g><g transform="translate(0,0)"><g transform="scale(1,-1)"><text xml:id="S5.SS2.p1.pic2.1">2</text></g></g></g></svg> 重叠执行，AllGather 与 GEMM 并发运行；以及 <svg xmlns="http://www.w3.org/2000/svg" version="1.1" width="100.00" height="100.00" overflow="visible"><g transform="translate(0,100.00) scale(1,-1)"><g transform="translate(0,0)"><circle fill="none" r="0" stroke="#000000" stroke-width="0.4" x="0" y="0"></circle></g><g transform="translate(0,0)"><g transform="scale(1,-1)"><text xml:id="S5.SS2.p1.pic3.1">3</text></g></g></g></svg> 隔离 GEMM，独立的 GEMM。

图 7：Silicon H200 GPUVision 的 L2 访问时间序列，演示了 cuBLAS GEMM ($2K\times 4K\times 4K$) 和 NCCL AllGather (8MB) 内核 [^27] 的干扰效应。

如图 7 所示，我们的高分辨率分析揭示了严重的尾效应，暴露了 Hopper 静态线程块调度中的局限性。为了完全饱和 NVLink 带宽，NCCL AllGather 内核持久占用 GPU 资源的特定子集——通常是 132 个可用 SM 中的 24 个。同时，重叠的计算是高度优化的 cuBLAS GEMM，其结构设计为假设对整个 GPU 的均匀访问。由于内核依赖于静态瓦片分配策略，预先映射到 24 个被 NCCL 占用的 SM 的 GEMM 线程块被强制延迟。一旦通信阶段完成并让出这些 SM，它们必须处理积压的 GEMM 波次，而其余的 108 个 SM 完全空闲。这种调度引起的尾效应演示了占用率无感知的静态分配如何阻止动态工作重分配，导致并发执行期间严重的硬件利用不足。暴露像这种尾效应这样的隐藏瓶颈对于优化分布式工作负载至关重要。通过提供可视化这些刚性所需的时间分辨率，我们的分析基础设施使架构师能够识别和缓解标准内核级汇总指标会遗漏的硬件利用不足。
## VI 评估

表 IV：H100 模拟内核数量、应用领域以及跨 ML 工作负载的跟踪层描述。

<table><tbody><tr><th>测试套件</th><th>模拟内核总数</th><td>领域</td><td>跟踪的层/内核</td></tr><tr><th>BERT 256/512 <sup>†</sup> <sup><a href="#fn:49">49</a></sup></th><th>120</th><td>NLP / 文本分类</td><td>仅编码器的双向注意力、输出投影、LayerNorm、dropout。</td></tr><tr><th>ResNet-50 Batch Size 32/128 <sup><a href="#fn:43">43</a></sup></th><th>550</th><td>视觉 / 图像分类</td><td>阶段 1、3、4（56 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math> 56 到 7 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math> 7）；每个阶段的第一个和最后一个 Bottleneck 块。</td></tr><tr><th>DLRMv2 <sup><a href="#fn:50">50</a></sup></th><th>173</th><td>推荐系统 / 点击率预测</td><td>全部四个阶段：dense_arch（底层 FFN）、sparse_arch（嵌入层）、inter_arch（点积）、over_arch（顶层 FFN）。</td></tr><tr><th>3D U-Net <sup><a href="#fn:51">51</a></sup></th><th>256</th><td>医疗 / 3D 分割</td><td>编码器入口、中间层、瓶颈层、两个 SkipConnection 块、最终解码器。</td></tr><tr><th>RetinaNet <sup><a href="#fn:52">52</a></sup></th><th>1,224</th><td>视觉 / 目标检测</td><td>骨干网络的早期/后期层、FPN、共享的分类/回归头。</td></tr><tr><th>Whisper Large V3 <sup><a href="#fn:53">53</a></sup></th><th>968</th><td>音频 / 语音识别</td><td>编码器层 0、31；解码器层 0、15、31；词汇表投影。</td></tr><tr><th>Stable Diffusion XL <sup><a href="#fn:54">54</a></sup></th><th>890</th><td>文本到图像</td><td>UNet 下采样/中间/上采样路径，时间步 FFN。一次去噪步骤。</td></tr><tr><th>FlashAttention <sup><a href="#fn:18">18</a></sup> <sup><a href="#fn:17">17</a></sup> <sup><a href="#fn:26">26</a></sup></th><th>18</th><td>注意力机制</td><td>18 个配置，在 prefill、decode 和混合模式下扫描 Llama-2/3 的头配置的 FlashAttention。</td></tr><tr><th>CUTLASS Profiler <sup><a href="#fn:20">20</a></sup></th><th>98</th><td>GEMM / 线性代数</td><td>4096x4096x4096 GEMM，BF16/FP8，不同 tile 配置。</td></tr><tr><th>Llama 3.1 8B Training 256 <sup>†</sup> <sup><a href="#fn:55">55</a></sup></th><th>240</th><td>LLM / 语言建模</td><td rowspan="5">仅解码器架构，配备 GQA 和 SwiGLU FFN。采样了早期、中期和后期层；注意力和 FFN 独立跟踪。Llama 在推理（vLLM）和训练（包含反向传播内核）模式下均进行了跟踪。Mixtral 使用 MoE FFN（8 个专家，top-2）和 FP8 量化。全面的单块内核采样（主要和辅助内核）经验证可在 3.06% 误差内再现端到端模型延迟。</td></tr><tr><th>Llama 3.1 8B Inference 256/1024/2048 <sup>†</sup> <sup><a href="#fn:55">55</a></sup></th><th>174</th><td>LLM / 语言建模</td></tr><tr><th>DeepSeek-R1-Distill-Llama-8B 256/1024 <sup>†</sup> <sup><a href="#fn:56">56</a></sup></th><th>174</th><td>LLM / 推理</td></tr><tr><th>Qwen 2.5 7B 256/1024/2048 <sup>†</sup> <sup><a href="#fn:57">57</a></sup></th><th>174</th><td>LLM / 语言建模</td></tr><tr><th>Mixtral 256/1024 <sup>†</sup> <sup><a href="#fn:58">58</a></sup></th><th>384</th><td>LLM / MoE 推理</td></tr></tbody><tfoot><tr><th colspan="4"><math><semantics><mo>†</mo> <annotation>\dagger</annotation></semantics></math> 数字表示上下文长度（输入/输出 token 数）。</th></tr></tfoot></table>

虽然我们的主要评估目标是当代工业标准 NVIDIA H100（Hopper），但我们通过在跨越三代数据中心架构（Ampere、Hopper 和 Blackwell）的全面高影响力工作负载套件上验证该框架，展示了 Accel-Sim v2.0 稳健的跨架构保真度<sup>1</sup>。

### VI-A 工作负载

我们使用广泛的应用程序来验证我们的模拟器。尽管人们对 LLM 的兴趣激增，高性能计算（HPC）工作负载仍然推动着重要的架构设计。由于传统 HPC 基准测试无法捕捉现代架构的执行动态，我们用精心策划的 NVIDIA 维护库和高性能物理引擎套件对其进行了增强，详见表 V。这个扩展评估包括来自 cuFFT [^59] 和 cuSolver [^28] 库的现代原语，以确保对当代硬件特性的广泛覆盖。同样，现有的机器学习基准测试套件（如 DeepBench 和 Polybench）针对的是传统架构，并不利用新的硬件特性。为确保我们的验证准确反映当代 GPU 执行情况，我们放弃了这些过时的套件，转而编译了一份具有代表性的现代机器学习模型列表。

表 V：本文评估的 HPC 工作负载套件。

| 套件 | 模拟内核总数 | 应用程序 |
| --- | --- | --- |
| Rodinia-3.1 [^60] | 5418 | b+tree、backprob、bfs、hotspot、srad-v1、nn、needle、dwt2d、lud |
| Microbenchmarks [^22] | 16 | l1-lat、l1-bw、shd-lat、shd-bw、l2-lat、l2-bw、mem-lat、mem-bw、maxflops、multi-gpu-bw-lat |
| CuFFT [^59] | 24 | 3D 复数 FFT，LTO 滤波器 |
| CuGraph [^61] | 264 | 最小生成树 |
| CuSolver [^28] | 183 | QR 分解，LU 分解 |
| VPI [^62] | 69 | 立体视差，2D 卷积，特征检测 |
| Newton-physics [^63] | 23206 | 球体模拟，Cartpole 模拟 |
| CUDA Samples [^64] | 16 | DWT1D，FDTD3D |
| NCCL [^27] | 71 | AllReduce，ReduceScatter，AllGather，Broadcast |

表 VI：模拟器验证的平均绝对百分比误差（MAPE）与硬件对比（工作负载：表 IV、V）。N/A：不支持。

| 套件 | A100 | H100 | B200 |
| --- | --- | --- | --- |
| Rodinia-3 | 19.3 | 16.1 | 7.6 |
| GPU Microbenchmark | 15.9 | 11.1 | 16.7 |
| cuFFT | 26.5 | 17.2 | 2.5 |
| cuSOLVER | 23.0 | 19.7 | 37.5 |
| cuGraph | 19.0 | 7.5 | 0 |
| Newton Physics | 10.7 | 9.0 | 3 |
| VPI | 9.3 | 16.3 | 7.8 |
| CUDA Samples | 32.5 | 10.5 | 5.7 |
| BERT | 13.2 | 3.7 | 14 |
| ResNet-50 | 8.1 | 14.4 | 8 |
| DLRMv2 | 3.3 | 15.4 | 12 |
| 3D U-Net | 11.9 | 13.2 | 10 |
| RetinaNet | 2.1 | 5.4 | 2 |
| Whisper Large V3 | 11.6 | 2.3 | 3 |
| Stable Diffusion XL | 13 | 9.4 | 3 |
| FlashAttention | 15.2 (FA-2) | 15.4 (FA-3) | 11.7 (FA-4) |
| CUTLASS (sm\_90) | N/A | 21.2 | N/A |
| Llama 3.1 8B Training | 24 | 16.1 | 20 |
| Llama 3.1 8B Inference | 17.6 | 19.6 | 14 |
| DeepSeek R1 8B | 18.1 | 8.0 | 5 |
| Qwen 2.5 7B 256/2k | 6.9 | 21.1 | 3.67 |
| Mixtral | 18.03 | 21.6 | 2.5 |
| NCCL | 18.7 | 17 | N/A |
| All | 15.4 | 13.5 | 8.9 |

表 IV 总结了我们评估中使用的机器学习工作负载套件。我们的性能分析方法具有高度可扩展性且配置简单；通过利用标准的 vLLM 和 Hugging Face Transformers API，任何托管在 Hugging Face 上支持本地执行的模型都可以用几行脚本完成设置和跟踪。表中的"跟踪的层"列详细说明了为每个模型选择的特定层和子层。对于 LLM 推理工作负载（Llama-3.1-8B [^55]、Qwen2.5-7B [^57]、Mixtral 8x7B [^58]、DeepSeek-R1-Distill-Llama-8B [^56]），我们跟踪了 prefill 阶段，随后在多个上下文长度下执行一次 decode 步骤。Mixtral 额外使用了 FP8 量化以适配单 GPU。对于 Llama-3.1-8B 训练，我们使用 Hugging Face Transformers 跟踪了一个完整的训练步骤（前向传播、反向传播和优化器步骤），序列长度为 256。BERT-base [^49] 处理单次前向传播（仅编码器，无自回归解码），批量大小为 32，序列长度为 256 和 512。ResNet-50 [^43] 使用批量大小 32 和 128，输入为 $224{\times}224$ ImageNet 图像。DLRMv2 [^50] 使用批量大小 256，包含 26 个嵌入表。3D-UNet [^51] 处理单个 $128^{3}$ 体积。RetinaNet [^52] 使用批量大小 4，图像尺寸为 $800{\times}800$。Whisper Large V3 [^53] 处理 30 秒音频。SDXL [^54] 生成单个 $1024{\times}1024$ 图像，执行一次去噪步骤，因为 UNet 架构在各去噪步骤中是相同的。表 IV 和表 V 中显示的内核数量基于 H100。

### VI-B 相关性

图 8：Accel-Sim 2.0 与 NVIDIA H100 GPU 之间关键性能指标的相关性。结果展示了对表 IV 和表 V 中描述的多样化工作负载套件的高保真度，总计超过 34,000 个内核实例。

图 8 展示了运行表 I 所示 H100 配置的 Accel-Sim 2.0 在表 IV 和表 V 详述的工作负载上的 Pearson 相关系数和平均绝对百分比误差（MAPE）。总体而言，模拟器相比 NVIDIA H100 硬件实现了 0.99 的相关系数和 13.5% 的 MAPE。表 VI 显示了评估的 3 款数据中心显卡的每套件 MAPE。在所有评估指标中，L2 缓存流量表现出最高的 MAPE。这种差异是由 LRC 驱动的。由于 LRC 依赖严格的时间合并窗口，真实硬件中微小的、非确定性的时序变化会导致线程块错过合并机会。因此，物理 L2 流量在相同内核运行中本质上会波动。在验证过程中，我们观察到新一代 GPU 上的某些硬件性能计数器可能不可靠。虽然 NVIDIA Nsight Compute 中的 ltcfabric L2 缓存指标旨在测量芯片间 L2 访问，但我们发现这些值不稳定。为了关联 L2 芯片访问，我们使用 GPUVision 分析 lts\_\_t\_sectors\_srcunit\_tex.sum，它隔离了来自 L1 数据缓存的 L2 扇区，并从总 L2 扇区访问（lts\_\_t\_sectors.sum）中减去它以得出芯片访问。图 9 显示了由此产生的周期级相关性，证实模拟器准确跟踪了内存子系统的行为。这种高保真方法使研究人员能够精确定位系统瓶颈并加速架构研究过程。模拟器准确反映了硬件动态，为模拟结果提供了高度可信度。

图 9：使用 GPUVision 实现的 H100 周期级相关性。工作负载为 FlashAttention-3 运行 decode。

## VII 相关工作

**周期级 GPU 仿真。** 周期级 GPU 仿真已从 GPGPU-Sim [^21] 中的功能性 PTX 建模演进到 Accel-Sim [^22] 中的 SASS 级跟踪驱动建模，后者构成了我们的基础构建块。虽然 MGPUSim [^65] 和 gem5-APU [^66] 等模拟器针对 AMD GCN3，但 NVIDIA 的专有 NVAS 框架 [^30] 对高保真硅进行建模；我们将 NVAS 的自旋循环检测方法采纳到我们的开源跟踪器中，以确保确定性重放。Huerta 等人 [^40] 最近对消费级核心流水线进行了逆向工程，实现了 99% 的相关性。我们的不同之处在于明确针对数据中心级架构（建模 B200 和 H100 的特性，如第 III-A 节中的 TMA 多播和 2-CTA 执行）以及驱动这些架构的异步 AI 编程范式（TMA、WGMMA 和 mbarrier）。

**微基准测试和 NUMA 架构。** 广泛的微基准测试文献已剖析了 Hopper [^67] 和 Blackwell [^68] 的内存层次结构和执行流水线。在单核执行之外，Jin 等人 [^34] 通过 NoC 分析揭示了单封装 GPU 中的严重 NUMA 效应，Choudhary 等人 [^33] 通过软件级内存映射针对注意力机制缓解了这些效应。虽然 LADM [^45] 评估了旧多 GPU HPC 系统中的 NUMA 效应，但我们的工作在周期级框架内原生建模分布式 NUMA 拓扑，以研究它们对特定阶段 LLM 执行的直接影响。

**横向扩展仿真和分析建模。** 横向扩展框架如 ASTRA-Sim [^69]、Astra-Sim 3.0 [^70]（整合了 MSCCL++ [^71]）和 TrioSim [^72] 通过抽象 SM 微架构来评估分布式 DNN 工作负载，而我们同时建模核间和核内行为。同样，众多分析模型和高级模拟器针对 LLM 服务动态 [^73] [^74] [^75] [^76] [^77] [^78]。大量的分析和 ML 辅助 GPU 性能模型 [^79] [^80] [^81] [^82] [^83] [^84] [^85] [^86] [^87] [^88] [^89] [^90]，以及最近的端到端 LLM 推理预测器 [^91] [^92] [^93] [^94]，实现了快速的设计空间探索。然而，这些宏观级工具在抽象层面上运行，无法进行微架构争用、异步屏障协调和硬件编排数据移动的周期级分析。

## VIII 结论

为了克服限制当代 GPU 评估的仿真局限性，本文介绍了 Accel-Sim v2.0，这是一个原生建模 Hopper 和 Blackwell 代架构的周期级框架。通过在 Hopper 和 Blackwell 硅片上进行验证，我们的框架在两种架构上始终实现 99% 的 Pearson 相关系数，平均绝对误差分别为 13.5% 和 8.9%。通过恢复周期级可见性，我们揭示了当代 AI 工作负载中的关键微架构瓶颈：具体而言，我们证明了虽然硬件编排的数据移动掩盖了同步延迟，但性能仍受到 GPU 内 NUMA 缓存复制惩罚和寄存器受限的 GPU 间预取的严重限制。通过揭示这些权衡，Accel-Sim v2.0 为社区提供了应对 LLM 时代物理约束所需的基础设施。

[^1]: K. Rocki, D. V. Essendelft, I. Sharapov, R. Schreiber, M. Morrison, V. Kibardin, A. Portnoy, J. F. Dietiker, M. Syamlal, and M. James, "Fast Stencil-Code Computation on a Wafer-Scale Processor," Oct. 2020, arXiv:2010.03660 \[cs\]. \[Online\]. Available: [http://arxiv.org/abs/2010.03660](http://arxiv.org/abs/2010.03660)

[^2]: D. Abts, G. Kimmell, A. Ling, J. Kim, M. Boyd, A. Bitar, S. Parmar, I. Ahmed, R. DiCecco, D. Han, J. Thompson, M. Bye, J. Hwang, J. Fowers, P. Lillian, A. Murthy, E. Mehtabuddin, C. Tekur, T. Sohmers, K. Kang, S. Maresh, and J. Ross, "A software-defined tensor streaming multiprocessor for large-scale machine learning," in *Proceedings of the 49th Annual International Symposium on Computer Architecture*. New York New York: ACM, Jun. 2022, pp. 567–580. \[Online\]. Available: [https://dl.acm.org/doi/10.1145/3470496.3527405](https://dl.acm.org/doi/10.1145/3470496.3527405)

[^3]: N. P. Jouppi, C. Young, N. Patil, D. Patterson, G. Agrawal, R. Bajwa, S. Bates, S. Bhatia, N. Boden, A. Borchers, R. Boyle, P.-l. Cantin, C. Chao, C. Clark, J. Coriell, M. Daley, M. Dau, J. Dean, B. Gelb, T. V. Ghaemmaghami, R. Gottipati, W. Gulland, R. Hagmann, C. R. Ho, D. Hogberg, J. Hu, R. Hundt, D. Hurt, J. Ibarz, A. Jaffey, A. Jaworski, A. Kaplan, H. Khaitan, D. Killebrew, A. Koch, N. Kumar, S. Lacy, J. Laudon, J. Law, D. Le, C. Leary, Z. Liu, K. Lucke, A. Lundin, G. MacKean, A. Maggiore, M. Mahony, K. Miller, R. Nagarajan, R. Narayanaswami, R. Ni, K. Nix, T. Norrie, M. Omernick, N. Penukonda, A. Phelps, J. Ross, M. Ross, A. Salek, E. Samadiani, C. Severn, G. Sizikov, M. Snelham, J. Souter, D. Steinberg, A. Swing, M. Tan, G. Thorson, B. Tian, H. Toma, E. Tuttle, V. Vasudevan, R. Walter, W. Wang, E. Wilcox, and D. H. Yoon, "In-datacenter performance analysis of a tensor processing unit," in *Proceedings of the 44th Annual International Symposium on Computer Architecture*, ser. ISCA '17. New York, NY, USA: Association for Computing Machinery, 2017, p. 1–12. \[Online\]. Available: [https://doi.org/10.1145/3079856.3080246](https://doi.org/10.1145/3079856.3080246)

[^4]: Amazon, "Aws trainium," 2025. \[Online\]. Available: [https://aws.amazon.com/ai/machine-learning/trainium/](https://aws.amazon.com/ai/machine-learning/trainium/)

[^5]: TensorTorrent, "Tensortorrent," 2025. \[Online\]. Available: [https://tenstorrent.com/](https://tenstorrent.com/)

[^6]: A. Firoozshahian, J. Coburn, R. Levenstein, R. Nattoji, A. Kamath, O. Wu, G. Grewal, H. Aepala, B. Jakka, B. Dreyer, A. Hutchin, U. Diril, K. Nair, E. K. Aredestani, M. Schatz, Y. Hao, R. Komuravelli, K. Ho, S. Abu Asal, J. Shajrawi, K. Quinn, N. Sreedhara, P. Kansal, W. Wei, D. Jayaraman, L. Cheng, P. Chopda, E. Wang, A. Bikumandla, A. Karthik Sengottuvel, K. Thottempudi, A. Narasimha, B. Dodds, C. Gao, J. Zhang, M. Al-Sanabani, A. Zehtabioskuie, J. Fix, H. Yu, R. Li, K. Gondkar, J. Montgomery, M. Tsai, S. Dwarakapuram, S. Desai, N. Avidan, P. Ramani, K. Narayanan, A. Mathews, S. Gopal, M. Naumov, V. Rao, K. Noru, H. Reddy, P. Venkatapuram, and A. Bjorlin, "Mtia: First generation silicon targeting meta's recommendation systems," in *Proceedings of the 50th Annual International Symposium on Computer Architecture*, ser. ISCA '23. New York, NY, USA: Association for Computing Machinery, 2023. \[Online\]. Available: [https://doi.org/10.1145/3579371.3589348](https://doi.org/10.1145/3579371.3589348)

[^7]: A. Parashar, M. Rhu, A. Mukkara, A. Puglielli, R. Venkatesan, B. Khailany, J. Emer, S. W. Keckler, and W. J. Dally, "Scnn: An accelerator for compressed-sparse convolutional neural networks," *SIGARCH Comput. Archit. News*, vol. 45, no. 2, p. 27–40, Jun. 2017. \[Online\]. Available: [https://doi.org/10.1145/3140659.3080254](https://doi.org/10.1145/3140659.3080254)

[^8]: W. Kong, Y. Hao, Q. Guo, Y. Zhao, X. Song, X. Li, M. Zou, Z. Du, R. Zhang, C. Liu, Y. Wen, P. Jin, X. Hu, W. Li, Z. Xu, and T. Chen, "Cambricon-d: Full-network differential acceleration for diffusion models," in *Proceedings of the 51st Annual International Symposium on Computer Architecture*, ser. ISCA '24. IEEE Press, 2025, p. 903–914. \[Online\]. Available: [https://doi.org/10.1109/ISCA59077.2024.00070](https://doi.org/10.1109/ISCA59077.2024.00070)

[^9]: Y. Qin, Y. Wang, D. Deng, Z. Zhao, X. Yang, L. Liu, S. Wei, Y. Hu, and S. Yin, "Fact: Ffn-attention co-optimized transformer architecture with eager correlation prediction," in *Proceedings of the 50th Annual International Symposium on Computer Architecture*, ser. ISCA '23. New York, NY, USA: Association for Computing Machinery, 2023. \[Online\]. Available: [https://doi.org/10.1145/3579371.3589057](https://doi.org/10.1145/3579371.3589057)

[^10]: H. Jooybar, W. W. L. Fung, M. O'Connor, J. Devietti, and T. M. Aamodt, "GPUDet: A Deterministic GPU Architecture," p. 12.

[^11]: A. Arunkumar, E. Bolotin, B. Cho, U. Milic, E. Ebrahimi, O. Villa, A. Jaleel, C.-J. Wu, and D. Nellans, "MCM-GPU: Multi-Chip-Module GPUs for Continued Performance Scalability," in *Proceedings of the 44th Annual International Symposium on Computer Architecture*. Toronto ON Canada: ACM, Jun. 2017, pp. 320–332. \[Online\]. Available: [https://dl.acm.org/doi/10.1145/3079856.3080231](https://dl.acm.org/doi/10.1145/3079856.3080231)

[^12]: J. Shalf, "The future of computing beyond Moore's Law," *Philosophical Transactions of the Royal Society A: Mathematical, Physical and Engineering Sciences*, vol. 378, no. 2166, p. 20190061, Jan. 2020. \[Online\]. Available: [https://doi.org/10.1098/rsta.2019.0061](https://doi.org/10.1098/rsta.2019.0061)

[^13]: J. L. Hennessy and D. A. Patterson, "A new golden age for computer architecture," *Commun. ACM*, vol. 62, no. 2, pp. 48–60, Jan. 2019. \[Online\]. Available: [https://dl.acm.org/doi/10.1145/3282307](https://dl.acm.org/doi/10.1145/3282307)

[^14]: Meta, "Embedding lookup production dataset," 2024. \[Online\]. Available: [https://github.com/facebookresearch/dlrm/_datasets](https://github.com/facebookresearch/dlrm_datasets)

[^15]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. E. Gonzalez, H. Zhang, and I. Stoica, "Efficient Memory Management for Large Language Model Serving with PagedAttention," Sep. 2023. \[Online\]. Available: [https://arxiv.org/abs/2309.06180v1](https://arxiv.org/abs/2309.06180v1)

[^16]: T. Dao, D. Y. Fu, S. Ermon, A. Rudra, and C. Ré, "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness," May 2022. \[Online\]. Available: [https://arxiv.org/abs/2205.14135v2](https://arxiv.org/abs/2205.14135v2)

[^17]: T. Dao, "FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning," Jul. 2023, arXiv:2307.08691 \[cs\]. \[Online\]. Available: [http://arxiv.org/abs/2307.08691](http://arxiv.org/abs/2307.08691)

[^18]: J. Shah, G. Bikshandi, Y. Zhang, V. Thakkar, P. Ramani, and T. Dao, "FlashAttention-3: Fast and Accurate Attention with Asynchrony and Low-precision," Jul. 2024, arXiv:2407.08608 \[cs\]. \[Online\]. Available: [http://arxiv.org/abs/2407.08608](http://arxiv.org/abs/2407.08608)

[^19]: NVIDIA, "cublas," 2025. \[Online\]. Available: [https://developer.nvidia.com/cublas](https://developer.nvidia.com/cublas)

[^20]: V. Thakkar, P. Ramani, C. Cecka, A. Shivam, H. Lu, E. Yan, J. Kosaian, M. Hoemmen, H. Wu, A. Kerr, M. Nicely, D. Merrill, D. Blasig, A. Atluri, F. Qiao, P. Majcher, P. Springer, M. Hohnerbach, J. Wang, and M. Gupta, "CUTLASS," Jan. 2023, original-date: 2017-11-30T00:11:24Z. \[Online\]. Available: [https://github.com/NVIDIA/cutlass](https://github.com/NVIDIA/cutlass)

[^21]: A. Bakhoda, G. L. Yuan, W. W. L. Fung, H. Wong, and T. M. Aamodt, "Analyzing CUDA workloads using a detailed GPU simulator," in *2009 IEEE International Symposium on Performance Analysis of Systems and Software*, Apr. 2009, pp. 163–174. \[Online\]. Available: [https://ieeexplore.ieee.org/document/4919648](https://ieeexplore.ieee.org/document/4919648)

[^22]: M. Khairy, Z. Shen, T. M. Aamodt, and T. G. Rogers, "Accel-Sim: An Extensible Simulation Framework for Validated GPU Modeling," in *2020 ACM/IEEE 47th Annual International Symposium on Computer Architecture (ISCA)*. Valencia, Spain: IEEE, May 2020, pp. 473–486. \[Online\]. Available: [https://ieeexplore.ieee.org/document/9138922/](https://ieeexplore.ieee.org/document/9138922/)

[^23]: NVIDIA, "NVIDIA CUDA Profiling Tools Interface (CUPTI) - CUDA Toolkit." \[Online\]. Available: [https://developer.nvidia.com/cupti](https://developer.nvidia.com/cupti)

[^24]: N. C. Crago, S. Damani, K. Sankaralingam, and S. W. Keckler, "WASP: Exploiting GPU Pipeline Parallelism with Hardware-Accelerated Automatic Warp Specialization," in *2024 IEEE International Symposium on High-Performance Computer Architecture (HPCA)*. Edinburgh, United Kingdom: IEEE, Mar. 2024, pp. 1–16. \[Online\]. Available: [https://ieeexplore.ieee.org/document/10476447/](https://ieeexplore.ieee.org/document/10476447/)

[^25]: M. Bauer, H. Cook, and B. Khailany, "CudaDMA: Optimizing GPU memory bandwidth via warp specialization," in *SC '11: Proceedings of 2011 International Conference for High Performance Computing, Networking, Storage and Analysis*, Nov. 2011, pp. 1–11, iSSN: 2167-4337. \[Online\]. Available: [https://ieeexplore.ieee.org/document/6114413](https://ieeexplore.ieee.org/document/6114413)

[^26]: T. Zadouri, M. Hoehnerbach, J. Shah, T. Liu, V. Thakkar, and T. Dao, "FlashAttention-4: Algorithm and Kernel Pipelining Co-Design for Asymmetric Hardware Scaling," Mar. 2026, arXiv:2603.05451 \[cs.CL\]. \[Online\]. Available: [http://arxiv.org/abs/2603.05451](http://arxiv.org/abs/2603.05451)

[^27]: "NVIDIA/nccl," Apr. 2026, original-date: 2015-11-14T00:12:04Z. \[Online\]. Available: [https://github.com/NVIDIA/nccl](https://github.com/NVIDIA/nccl)

[^28]: NVIDIA Corporation, *cuSolver: CUDA Direct Solver Library*, 2026. \[Online\]. Available: [https://docs.nvidia.com/cuda/cusolver/index.html](https://docs.nvidia.com/cuda/cusolver/index.html)

[^29]: O. Villa, M. Stephenson, D. Nellans, and S. W. Keckler, "Nvbit: A dynamic binary instrumentation framework for nvidia gpus," in *Proceedings of the 52nd Annual IEEE/ACM International Symposium on Microarchitecture*, ser. MICRO '52. New York, NY, USA: Association for Computing Machinery, 2019, p. 372–383. \[Online\]. Available: [https://doi.org/10.1145/3352460.3358307](https://doi.org/10.1145/3352460.3358307)

[^30]: O. Villa, D. Lustig, Z. Yan, E. Bolotin, Y. Fu, N. Chatterjee, N. Jiang, and D. Nellans, "Need for Speed: Experiences Building a Trustworthy System-Level GPU Simulator," in *2021 IEEE International Symposium on High-Performance Computer Architecture (HPCA)*. Seoul, Korea (South): IEEE, Feb. 2021, pp. 868–880. \[Online\]. Available: [https://ieeexplore.ieee.org/document/9407154/](https://ieeexplore.ieee.org/document/9407154/)

[^31]: N. Jiang, D. U. Becker, G. Michelogiannakis, J. Balfour, B. Towles, D. E. Shaw, J. Kim, and W. J. Dally, "A detailed and flexible cycle-accurate network-on-chip simulator," in *2013 IEEE International Symposium on Performance Analysis of Systems and Software (ISPASS)*, 2013, pp. 86–96.

[^32]: C. Avalos Baddouh, M. Khairy, R. N. Green, M. Payer, and T. G. Rogers, "Principal Kernel Analysis: A Tractable Methodology to Simulate Scaled GPU Workloads," in *MICRO-54: 54th Annual IEEE/ACM International Symposium on Microarchitecture*. Virtual Event Greece: ACM, Oct. 2021, pp. 724–737. \[Online\]. Available: [https://dl.acm.org/doi/10.1145/3466752.3480100](https://dl.acm.org/doi/10.1145/3466752.3480100)

[^33]: M. Choudhary, K. Sangaiah, S. Singh, M. Osama, L. W. Wills, and G. Dasika, "Optimizing Attention on GPUs by Exploiting GPU Architectural NUMA Effects," Nov. 2025. \[Online\]. Available: [https://arxiv.org/abs/2511.02132v1](https://arxiv.org/abs/2511.02132v1)

[^34]: Z. Jin, C. Rocca, J. Kim, H. Kasan, M. Rhu, A. Bakhoda, T. M. Aamodt, and J. Kim, "Uncovering Real GPU NoC Characteristics: Implications on Interconnect Architecture," in *2024 57th IEEE/ACM International Symposium on Microarchitecture (MICRO)*. Austin, TX, USA: IEEE, Nov. 2024, pp. 885–898. \[Online\]. Available: [https://ieeexplore.ieee.org/document/10764573/](https://ieeexplore.ieee.org/document/10764573/)

[^35]: Z. Jia and P. Van Sandt, "Dissecting the ampere gpu architecture through microbenchmarking," NVIDIA GTC 2021, April 2021, accessed: 2026-03-29. \[Online\]. Available: [https://www.nvidia.cn/on-demand/session/gtcspring21-s33322/](https://www.nvidia.cn/on-demand/session/gtcspring21-s33322/)

[^36]: D. Lustig, S. Sahasrabuddhe, and O. Giroux, "A Formal Analysis of the NVIDIA PTX Memory Consistency Model," in *Proceedings of the Twenty-Fourth International Conference on Architectural Support for Programming Languages and Operating Systems*, ser. ASPLOS '19. New York, NY, USA: Association for Computing Machinery, Apr. 2019, pp. 257–270. \[Online\]. Available: [https://dl.acm.org/doi/10.1145/3297858.3304043](https://dl.acm.org/doi/10.1145/3297858.3304043)

[^37]: H. Muthukrishnan, D. Lustig, D. Nellans, and T. Wenisch, "GPS: A Global Publish-Subscribe Model for Multi-GPU Memory Management," in *MICRO-54: 54th Annual IEEE/ACM International Symposium on Microarchitecture*, ser. MICRO '21. New York, NY, USA: Association for Computing Machinery, Oct. 2021, pp. 46–58. \[Online\]. Available: [https://dl.acm.org/doi/10.1145/3466752.3480088](https://dl.acm.org/doi/10.1145/3466752.3480088)

[^38]: V. Young, A. Jaleel, E. Bolotin, E. Ebrahimi, D. Nellans, and O. Villa, "Combining hw/sw mechanisms to improve numa performance of multi-gpu systems," in *2018 51st Annual IEEE/ACM International Symposium on Microarchitecture (MICRO)*, 2018, pp. 339–351.

[^39]: X. Ren, D. Lustig, E. Bolotin, A. Jaleel, O. Villa, and D. Nellans, "HMG: Extending Cache Coherence Protocols Across Modern Hierarchical Multi-GPU Systems," in *2020 IEEE International Symposium on High Performance Computer Architecture (HPCA)*. San Diego, CA, USA: IEEE, Feb. 2020, pp. 582–595. \[Online\]. Available: [https://ieeexplore.ieee.org/document/9065597/](https://ieeexplore.ieee.org/document/9065597/)

[^40]: R. Huerta, M. A. Shoushtary, J.-L. Cruz, and A. Gonzalez, "Dissecting and Modeling the Architecture of Modern GPU Cores." Seoul Republic of Korea: ACM, Oct. 2025, pp. 369–384. \[Online\]. Available: [https://dl.acm.org/doi/10.1145/3725843.3756041](https://dl.acm.org/doi/10.1145/3725843.3756041)

[^41]: "NVIDIA H100 GPU Whitepaper," 2024. \[Online\]. Available: [https://resources.nvidia.com/en-us-hopper-architecture/nvidia-h100-tensor-c](https://resources.nvidia.com/en-us-hopper-architecture/nvidia-h100-tensor-c)

[^42]: M. Burtscher, R. Nasre, and K. Pingali, "A Quantitative Study of Irregular Programs on GPUs," 2012, pp. 141–151. \[Online\]. Available: [https://doi.org/10.1109/IISWC.2012.6402918](https://doi.org/10.1109/IISWC.2012.6402918)

[^43]: K. He, X. Zhang, S. Ren, and J. Sun, "Deep residual learning for image recognition," 2015. \[Online\]. Available: [https://arxiv.org/abs/1512.03385](https://arxiv.org/abs/1512.03385)

[^44]: A. Yang, A. Li, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Gao, C. Huang, C. Lv, C. Zheng, D. Liu, F. Zhou, F. Huang, F. Hu, H. Ge, H. Wei, H. Lin, J. Tang, J. Yang, J. Tu, J. Zhang, J. Yang, J. Yang, J. Zhou, J. Zhou, J. Lin, K. Dang, K. Bao, K. Yang, L. Yu, L. Deng, M. Li, M. Xue, M. Li, P. Zhang, P. Wang, Q. Zhu, R. Men, R. Gao, S. Liu, S. Luo, T. Li, T. Tang, W. Yin, X. Ren, X. Wang, X. Zhang, X. Ren, Y. Fan, Y. Su, Y. Zhang, Y. Zhang, Y. Wan, Y. Liu, Z. Wang, Z. Cui, Z. Zhang, Z. Zhou, and Z. Qiu, "Qwen3 Technical Report," May 2025, arXiv:2505.09388 \[cs\]. \[Online\]. Available: [http://arxiv.org/abs/2505.09388](http://arxiv.org/abs/2505.09388)

[^45]: M. Khairy, V. Nikiforov, D. Nellans, and T. G. Rogers, "Locality-Centric Data and Threadblock Management for Massive GPUs," in *2020 53rd Annual IEEE/ACM International Symposium on Microarchitecture (MICRO)*. Athens, Greece: IEEE, Oct. 2020, pp. 1022–1036. \[Online\]. Available: [https://ieeexplore.ieee.org/document/9251964/](https://ieeexplore.ieee.org/document/9251964/)

[^46]: Meta, "Pytorch embedding bag kernel," 2024. \[Online\]. Available: [https://github.com/pytorch/pytorch/blob/main/aten/src/ATen/native/cuda/EmbeddingBag.cu](https://github.com/pytorch/pytorch/blob/main/aten/src/ATen/native/cuda/EmbeddingBag.cu)

[^47]: Y. Zhao, A. Gu, R. Varma, L. Luo, C.-C. Huang, M. Xu, L. Wright, H. Shojanazeri, M. Ott, S. Shleifer, A. Desmaison, C. Balioglu, P. Damania, B. Nguyen, G. Chauhan, Y. Hao, A. Mathews, and S. Li, "Pytorch fsdp: Experiences on scaling fully sharded data parallel," 2023. \[Online\]. Available: [https://arxiv.org/abs/2304.11277](https://arxiv.org/abs/2304.11277)

[^48]: NVIDIA, "Nvidia cuda graphs," 2024. \[Online\]. Available: [https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/cuda-graphs.html](https://docs.nvidia.com/cuda/cuda-programming-guide/04-special-topics/cuda-graphs.html)

[^49]: J. Devlin, M.-W. Chang, K. Lee, and K. Toutanova, "Bert: Pre-training of deep bidirectional transformers for language understanding," 2019. \[Online\]. Available: [https://arxiv.org/abs/1810.04805](https://arxiv.org/abs/1810.04805)

[^50]: M. Naumov, D. Mudigere, H.-J. M. Shi, J. Huang, N. Sundaraman, J. Park, X. Wang, U. Gupta, C.-J. Wu, A. G. Azzolini, D. Dzhulgakov, A. Mallevich, I. Cherniavskii, Y. Lu, R. Krishnamoorthi, A. Yu, V. Kondratenko, S. Pereira, X. Chen, W. Chen, V. Rao, B. Jia, L. Xiong, and M. Smelyanskiy, "Deep learning recommendation model for personalization and recommendation systems," 2019. \[Online\]. Available: [https://arxiv.org/abs/1906.00091](https://arxiv.org/abs/1906.00091)

[^51]: Özgün Çiçek, A. Abdulkadir, S. S. Lienkamp, T. Brox, and O. Ronneberger, "3d u-net: Learning dense volumetric segmentation from sparse annotation," 2016. \[Online\]. Available: [https://arxiv.org/abs/1606.06650](https://arxiv.org/abs/1606.06650)
[^52]: T.-Y. Lin, P. Goyal, R. Girshick, K. He, and P. Dollár, "Focal loss for dense object detection," 2018. \[在线\]. 可访问: [https://arxiv.org/abs/1708.02002](https://arxiv.org/abs/1708.02002)

[^53]: A. Radford, J. W. Kim, T. Xu, G. Brockman, C. McLeavey, and I. Sutskever, "Robust speech recognition via large-scale weak supervision," 2022. \[在线\]. 可访问: [https://arxiv.org/abs/2212.04356](https://arxiv.org/abs/2212.04356)

[^54]: D. Podell, Z. English, K. Lacey, A. Blattmann, T. Dockhorn, J. Müller, J. Penna, and R. Rombach, "Sdxl: Improving latent diffusion models for high-resolution image synthesis," 2023. \[在线\]. 可访问: [https://arxiv.org/abs/2307.01952](https://arxiv.org/abs/2307.01952)

[^55]: Meta, "meta-llama/Llama-3.1-8B-Instruct · Hugging Face," 2024 年 12 月. \[在线\]. 可访问: [https://huggingface.co/meta-llama/Llama-3.1-8B-Instruct](https://huggingface.co/meta-llama/Llama-3.1-8B-Instruct)

[^56]: D. Guo, D. Yang, H. Zhang, J. Song, P. Wang, Q. Zhu, R. Xu, R. Zhang, S. Ma, X. Bi, X. Zhang, X. Yu, Y. Wu, Z. F. Wu, Z. Gou, Z. Shao, Z. Li, Z. Gao, A. Liu, B. Xue, B. Wang, B. Wu, B. Feng, C. Lu, C. Zhao, C. Deng, C. Ruan, D. Dai, D. Chen, D. Ji, E. Li, F. Lin, F. Dai, F. Luo, G. Hao, G. Chen, G. Li, H. Zhang, H. Xu, H. Ding, H. Gao, H. Qu, H. Li, J. Guo, J. Li, J. Chen, J. Yuan, J. Tu, J. Qiu, J. Li, J. L. Cai, J. Ni, J. Liang, J. Chen, K. Dong, K. Hu, K. You, K. Gao, K. Guan, K. Huang, K. Yu, L. Wang, L. Zhang, L. Zhao, L. Wang, L. Zhang, L. Xu, L. Xia, M. Zhang, M. Zhang, M. Tang, M. Zhou, M. Li, M. Wang, M. Li, N. Tian, P. Huang, P. Zhang, Q. Wang, Q. Chen, Q. Du, R. Ge, R. Zhang, R. Pan, R. Wang, R. J. Chen, R. L. Jin, R. Chen, S. Lu, S. Zhou, S. Chen, S. Ye, S. Wang, S. Yu, S. Zhou, S. Pan, S. S. Li, S. Zhou, S. Wu, T. Yun, T. Pei, T. Sun, T. Wang, W. Zeng, W. Liu, W. Liang, W. Gao, W. Yu, W. Zhang, W. L. Xiao, W. An, X. Liu, X. Wang, X. Chen, X. Nie, X. Cheng, X. Liu, X. Xie, X. Liu, X. Yang, X. Li, X. Su, X. Lin, X. Q. Li, X. Jin, X. Shen, X. Chen, X. Sun, X. Wang, X. Song, X. Zhou, X. Wang, X. Shan, Y. K. Li, Y. Q. Wang, Y. X. Wei, Y. Zhang, Y. Xu, Y. Li, Y. Zhao, Y. Sun, Y. Wang, Y. Yu, Y. Zhang, Y. Shi, Y. Xiong, Y. He, Y. Piao, Y. Wang, Y. Tan, Y. Ma, Y. Liu, Y. Guo, Y. Ou, Y. Wang, Y. Gong, Y. Zou, Y. He, Y. Xiong, Y. Luo, Y. You, Y. Liu, Y. Zhou, Y. X. Zhu, Y. Huang, Y. Li, Y. Zheng, Y. Zhu, Y. Ma, Y. Tang, Y. Zha, Y. Yan, Z. Z. Ren, Z. Ren, Z. Sha, Z. Fu, Z. Xu, Z. Xie, Z. Zhang, Z. Hao, Z. Ma, Z. Yan, Z. Wu, Z. Gu, Z. Zhu, Z. Liu, Z. Li, Z. Xie, Z. Song, Z. Pan, Z. Huang, Z. Xu, Z. Zhang, and Z. Zhang, "Deepseek-r1 incentivizes reasoning in llms through reinforcement learning," *Nature*, vol. 645, no. 8081, p. 633–638, 2025 年 9 月. \[在线\]. 可访问: [http://dx.doi.org/10.1038/s41586-025-09422-z](http://dx.doi.org/10.1038/s41586-025-09422-z)

[^57]: A. Yang, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Li, D. Liu, F. Huang, H. Wei, H. Lin, J. Yang, J. Tu, J. Zhang, J. Yang, J. Yang, J. Zhou, J. Lin, K. Dang, K. Lu, K. Bao, K. Yang, L. Yu, M. Li, M. Xue, P. Zhang, Q. Zhu, R. Men, R. Lin, T. Li, T. Tang, T. Xia, X. Ren, X. Ren, Y. Fan, Y. Su, Y. Zhang, Y. Wan, Y. Liu, Z. Cui, Z. Zhang, and Z. Qiu, "Qwen 2.5 technical report," 2025. \[在线\]. 可访问: [https://arxiv.org/abs/2412.15115](https://arxiv.org/abs/2412.15115)

[^58]: A. Q. Jiang, A. Sablayrolles, A. Roux, A. Mensch, B. Savary, C. Bamford, D. S. Chaplot, D. de las Casas, E. B. Hanna, F. Bressand, G. Lengyel, G. Bour, G. Lample, L. R. Lavaud, L. Saulnier, M.-A. Lachaux, P. Stock, S. Subramanian, S. Yang, S. Antoniak, T. L. Scao, T. Gervet, T. Lavril, T. Wang, T. Lacroix, and W. E. Sayed, "Mixtral of experts," 2024. \[在线\]. 可访问: [https://doi.org/10.48550/arXiv.2401.04088](https://doi.org/10.48550/arXiv.2401.04088)

[^59]: NVIDIA, "cuFFT," 2026. \[在线\]. 可访问: [https://developer.nvidia.com/cufft](https://developer.nvidia.com/cufft)

[^60]: S. Che, M. Boyer, J. Meng, D. Tarjan, J. W. Sheaffer, S.-H. Lee, and K. Skadron, "Rodinia: A benchmark suite for heterogeneous computing," 载于 *2009 IEEE International Symposium on Workload Characterization (IISWC)*. Austin, TX, USA: IEEE, 2009 年 10 月, pp. 44–54. \[在线\]. 可访问: [http://ieeexplore.ieee.org/document/5306797/](http://ieeexplore.ieee.org/document/5306797/)

[^61]: RAPIDS Development Team, "cugraph: GPU graph analytics," GitHub 仓库, 2026. \[在线\]. 可访问: [https://github.com/rapidsai/cugraph](https://github.com/rapidsai/cugraph)

[^62]: NVIDIA Corportaion, "Vpi - vision programming interface," 2026, 版本 4.0. \[在线\]. 可访问: [https://docs.nvidia.com/vpi/index.html](https://docs.nvidia.com/vpi/index.html)

[^63]: Newton Contributors, "Newton: GPU-accelerated physics simulation for robotics and simulation research," GitHub 仓库, 2026, newton, a Series of LF Projects, LLC, Apache-2.0 许可证. \[在线\]. 可访问: [https://github.com/newton-physics/newton](https://github.com/newton-physics/newton)

[^64]: NVIDIA Corporation, "CUDA samples," GitHub 仓库, 2026. \[在线\]. 可访问: [https://github.com/NVIDIA/cuda-samples](https://github.com/NVIDIA/cuda-samples)

[^65]: Y. Sun, T. Baruah, S. A. Mojumder, S. Dong, X. Gong, S. Treadway, Y. Bao, S. Hance, C. McCardwell, V. Zhao, H. Barclay, A. K. Ziabari, Z. Chen, R. Ubal, J. L. Abellán, J. Kim, A. Joshi, and D. Kaeli, "MGPUSim: Enabling Multi-GPU Performance Modeling and Optimization," 载于 *2019 ACM/IEEE 46th Annual International Symposium on Computer Architecture (ISCA)*, 2019 年 6 月, pp. 197–209, iSSN: 2575-713X. \[在线\]. 可访问: [https://ieeexplore.ieee.org/document/8980359](https://ieeexplore.ieee.org/document/8980359)

[^66]: J. Power, J. Hestness, M. S. Orr, M. D. Hill, and D. A. Wood, "gem5-gpu: A Heterogeneous CPU-GPU Simulator," *IEEE Computer Architecture Letters*, vol. 14, no. 1, pp. 34–36, 2015 年 1 月, 会议名称: IEEE Computer Architecture Letters. \[在线\]. 可访问: [https://ieeexplore.ieee.org/document/6709764](https://ieeexplore.ieee.org/document/6709764)

[^67]: W. Luo, R. Fan, Z. Li, D. Du, H. Liu, Q. Wang, and X. Chu, "Dissecting the NVIDIA Hopper Architecture through Microbenchmarking and Multiple Level Analysis," 2025 年 9 月, arXiv:2501.12084 \[cs\]. \[在线\]. 可访问: [http://arxiv.org/abs/2501.12084](http://arxiv.org/abs/2501.12084)

[^68]: A. Jarmusch and S. Chandrasekaran, "Microbenchmarking NVIDIA's Blackwell Architecture: An in-depth Architectural Analysis," 2026 年 3 月, arXiv:2512.02189 \[cs\]. \[在线\]. 可访问: [http://arxiv.org/abs/2512.02189](http://arxiv.org/abs/2512.02189)

[^69]: S. Rashidi, S. Sridharan, S. Srinivasan, and T. Krishna, "ASTRA-SIM: Enabling SW/HW Co-Design Exploration for Distributed DL Training Platforms," 载于 *2020 IEEE International Symposium on Performance Analysis of Systems and Software (ISPASS)*. Boston, MA, USA: IEEE, 2020 年 8 月, pp. 81–92. \[在线\]. 可访问: [https://ieeexplore.ieee.org/document/9238637/](https://ieeexplore.ieee.org/document/9238637/)

[^70]: W. Won, J. Yoo, T. Ta, M. Dey, A. Balogh, P. Datta, F. Eris, C. Green, W. Liu, C. Man, K. Mandal, A. Rai, V. Ramakrishnaiah, R. Shah, D. Sidler, H. Sikhwal, H. Wu, T. Krishna, and B. M. Beckmann, "Astra-sim 3.0: Next-level distributed machine learning simulations via high-fidelity gpu and infrastructure modeling," 2026. \[在线\]. 可访问: [https://arxiv.org/abs/2606.10440](https://arxiv.org/abs/2606.10440)

[^71]: C. Hwang, P. Cheng, R. Dathathri, A. Jangda, S. Maleki, M. Musuvathi, O. Saarikivi, A. Shah, Z. Yang, B. Li, C. Rocha, Q. Zhou, M. Ghazimirsaeed, S. Anantharamu, and J. Jose, "Msccl++: Rethinking gpu communication abstractions for ai inference," 2026. \[在线\]. 可访问: [https://arxiv.org/abs/2504.09014](https://arxiv.org/abs/2504.09014)

[^72]: Y. Li, Y. Bao, G. Wang, X. Mei, P. Vaid, A. Ghosh, A. Jog, D. Bunandar, A. Joshi, and Y. Sun, "TrioSim: A Lightweight Simulator for Large-Scale DNN Workloads on Multi-GPU Systems," 载于 *Proceedings of the 52nd Annual International Symposium on Computer Architecture*, ser. ISCA '25. New York, NY, USA: Association for Computing Machinery, 2025 年 6 月, pp. 1524–1538. \[在线\]. 可访问: [https://dl.acm.org/doi/10.1145/3695053.3731082](https://dl.acm.org/doi/10.1145/3695053.3731082)

[^73]: J. Cho, M. Kim, H. Choi, G. Heo, and J. Park, "LLMServingSim: A HW/SW Co-Simulation Infrastructure for LLM Inference Serving at Scale." IEEE Computer Society, 2024 年 9 月, pp. 15–29. \[在线\]. 可访问: [https://www.computer.org/csdl/proceedings-article/iiswc/2024/560300a015/22f0GEqqciA](https://www.computer.org/csdl/proceedings-article/iiswc/2024/560300a015/22f0GEqqciA)

[^74]: J. Cho, H. Choi, and J. Park, "LLMServingSim2.0: A Unified Simulator for Heterogeneous Hardware and Serving Techniques in LLM Infrastructure," *IEEE Computer Architecture Letters*, vol. 24, no. 2, pp. 361–364, 2025 年 7 月. \[在线\]. 可访问: [https://ieeexplore.ieee.org/document/11224567](https://ieeexplore.ieee.org/document/11224567)

[^75]: A. Parashar, P. Raina, Y. S. Shao, Y.-H. Chen, V. A. Ying, A. Mukkara, R. Venkatesan, B. Khailany, S. W. Keckler, and J. Emer, "Timeloop: A Systematic Approach to DNN Accelerator Evaluation," 载于 *2019 IEEE International Symposium on Performance Analysis of Systems and Software (ISPASS)*, 2019 年 3 月, pp. 304–315.

[^76]: A. Agrawal, N. Kedia, J. Mohan, A. Panwar, N. Kwatra, B. Gulavani, R. Ramjee, and A. Tumanov, "Vidur: A Large-Scale Simulation Framework For LLM Inference," 2024 年 5 月, arXiv:2405.05465 \[cs\]. \[在线\]. 可访问: [http://arxiv.org/abs/2405.05465](http://arxiv.org/abs/2405.05465)

[^77]: R. Pope, S. Douglas, A. Chowdhery, J. Devlin, J. Bradbury, A. Levskaya, J. Heek, K. Xiao, S. Agrawal, and J. Dean, "Efficiently Scaling Transformer Inference," *Proceedings of Machine Learning and Systems*, 2023. \[在线\]. 可访问: [https://proceedings.mlsys.org/paper/_files/paper/2023/file/c4be71ab8d24cdfb45e3d06dbfca2780-Paper-mlsys2023.pdf](https://proceedings.mlsys.org/paper_files/paper/2023/file/c4be71ab8d24cdfb45e3d06dbfca2780-Paper-mlsys2023.pdf)

[^78]: Z. Yuan, Y. Shang, Y. Zhou, Z. Dong, Z. Zhou, C. Xue, B. Wu, Z. Li, Q. Gu, Y. J. Lee, Y. Yan, B. Chen, G. Sun, and K. Keutzer, "LLM Inference Unveiled: Survey and Roofline Model Insights," 2024 年 5 月, arXiv:2402.16363 \[cs\]. \[在线\]. 可访问: [http://arxiv.org/abs/2402.16363](http://arxiv.org/abs/2402.16363)

[^79]: S. Hong and H. Kim, "An analytical model for a GPU architecture with memory-level and thread-level parallelism awareness," 载于 *Proceedings of the 36th Annual International Symposium on Computer Architecture (ISCA)*, 2009, pp. 152–163.

[^80]: ——, "An integrated GPU power and performance model," 载于 *Proceedings of the 37th Annual International Symposium on Computer Architecture (ISCA)*, 2010, pp. 280–289.

[^81]: S. S. Baghsorkhi, M. Delahaye, S. J. Patel, W. D. Gropp, and W.-m. W. Hwu, "An adaptive performance modeling tool for GPU architectures," 载于 *Proceedings of the 15th ACM SIGPLAN Symposium on Principles and Practice of Parallel Programming (PPoPP)*, 2010, pp. 105–114.

[^82]: Y. Zhang and J. D. Owens, "A quantitative performance analysis model for GPU architectures," 载于 *Proceedings of the 17th IEEE International Symposium on High-Performance Computer Architecture (HPCA)*, 2011, pp. 382–393.

[^83]: J. Sim, A. Dasgupta, H. Kim, and R. Vuduc, "A performance analysis framework for identifying potential benefits in GPGPU applications," 载于 *Proceedings of the 17th ACM SIGPLAN Symposium on Principles and Practice of Parallel Programming (PPoPP)*, 2012, pp. 11–22.

[^84]: J.-C. Huang, J. H. Lee, H. Kim, and H.-H. S. Lee, "GPUMech: GPU performance modeling technique based on interval analysis," 载于 *Proceedings of the 47th Annual IEEE/ACM International Symposium on Microarchitecture (MICRO)*, 2014, pp. 268–279.

[^85]: G. Wu, J. L. Greathouse, A. Lyashevsky, N. Jayasena, and D. Chiou, "GPGPU performance and power estimation using machine learning," 载于 *Proceedings of the 21st IEEE International Symposium on High Performance Computer Architecture (HPCA)*, 2015, pp. 564–576.

[^86]: L. Wang, M. Jahre, A. Adileh, and L. Eeckhout, "MDM: The GPU memory divergence model," 载于 *Proceedings of the 53rd Annual IEEE/ACM International Symposium on Microarchitecture (MICRO)*, 2020, pp. 1009–1021.

[^87]: J. Lee, Y. Ha, S. Lee, J. Woo, J. Lee, H. Jang, and Y. Kim, "GCoM: A detailed GPU core model for accurate analytical modeling of modern GPUs," 载于 *Proceedings of the 49th Annual International Symposium on Computer Architecture (ISCA)*, 2022, pp. 424–436.

[^88]: H. SeyyedAghaei, M. Naderan-Tahan, and L. Eeckhout, "GPU scale-model simulation," 载于 *2024 IEEE International Symposium on High-Performance Computer Architecture (HPCA)*, 2024, pp. 1125–1140.

[^89]: H. Cha, S. Lee, J. Lee, Y. Ha, J. Kim, and Y. Kim, "GCStack+GCScaler: Fast and accurate GPU performance analyses using fine-grained stall cycle accounting and interval analysis," 载于 *Proceedings of the 52nd Annual International Symposium on Computer Architecture (ISCA)*, 2025, pp. 1509–1523.

[^90]: K. Zhang, Y. Cui, S. Zhang, C. Ding, S. Qian, L. Wang, J. Cao, G. Xue, C. Huang, G. Yang, and L. Zhang, "PipeWeave: Synergizing analytical and learning models for unified GPU performance prediction," 载于 *Proceedings of the 53rd Annual International Symposium on Computer Architecture (ISCA)*, 2026, 即将出版. 预印本: arXiv:2601.14910.

[^91]: S. Cao, J. Wu, J. Chen, H. An, and Z. Yu, "AMALI: An analytical model for accurately modeling LLM inference on modern GPUs," 载于 *Proceedings of the 52nd Annual International Symposium on Computer Architecture (ISCA)*, 2025, pp. 1495–1508.

[^92]: Y. Li, Y. Sun, and A. Jog, "Path forward beyond simulators: Fast and accurate GPU execution time prediction for DNN workloads," 载于 *Proceedings of the 56th Annual IEEE/ACM International Symposium on Microarchitecture (MICRO)*, 2023, pp. 380–394.

[^93]: H. Zhang, A. Ning, R. B. Prabhakar, and D. Wentzlaff, "LLMCompass: Enabling efficient hardware design for large language model inference," 载于 *Proceedings of the 51st ACM/IEEE Annual International Symposium on Computer Architecture (ISCA)*, 2024, pp. 1080–1096.

[^94]: S. Lee, A. Phanishayee, and D. Mahajan, "Forecasting GPU performance for deep learning training and inference," 载于 *Proceedings of the 30th ACM International Conference on Architectural Support for Programming Languages and Operating Systems (ASPLOS)*, 2025, pp. 493–508.
