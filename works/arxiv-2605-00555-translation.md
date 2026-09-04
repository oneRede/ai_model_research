---
sourceTitle: "Sim-FA: A GPGPU Simulator Framework for Fine-Grained Asynchronous Pipeline Analysis"
title: "Sim-FA：面向细粒度异步流水线分析的 GPGPU 模拟器框架"
sourceUrl: "https://arxiv.org/html/2605.00555v4"
url: "https://arxiv.org/html/2605.00555v4"
requestedUrl: "https://arxiv.org/html/2605.00555v4"
sourceLanguage: "en"
language: "zh-CN"
adapter: "generic"
capturedAt: "2026-09-04T08:26:12.206Z"
conversionMethod: "defuddle"
kind: "generic/article"
pipelineRunId: "batch-20260904-162518"
pipelineSource: "translate/batch-20260904-162518/works-ready/arxiv-2605-00555-translation.md"
sourceFigureCount: null
---

# Sim-FA：面向细粒度异步流水线分析的 GPGPU 模拟器框架

###### 摘要

为了高效支持大语言模型（Large Language Model，LLM），现代通用图形处理器（General-Purpose GPU，GPGPU）架构引入了新的特性和编程范式，例如 warp 特化（warp specialization）。这些特性实现了生产者与消费者之间、矩阵乘法与激活函数操作之间的时间重叠，从而显著提升性能。为了开展有效的 AI 基础设施和计算机体系结构研究，支持这些新特性的周期精确模拟器（cycle-accurate simulator），以及能够忠实捕获工作负载特征的解析模型（analytical model），都是必不可少的。

在本文中，我们构建了 Sim-FA，一个面向 Hopper TMA/WGMMA 流水线的 WarpGroup 导向周期精确仿真框架，相比 Accel-Sim 实现了 7.4 倍的几何平均加速比。我们首先开发了一个算子无关的跟踪前端（trace frontend），在 Triton TTGIR（**Triton GPU 中间表示**）层级对核函数（kernel）进行插桩（instrumentation），并在 23 种 GEMM 形状上进行了验证，相对 H800 的平均绝对百分比误差（Mean Absolute Percentage Error，MAPE）为 5.49%，证明模拟器核心不依赖于任何单一算子。由于 FlashAttention-3 引入了超出标准 TMA/WGMMA 核函数的额外复杂性（非对称生产者-消费者流水线、softmax、乒乓同步），我们进一步构建了 FA3 专用前端，相对 H800 达到 5.7% 的 MAPE，相对 H20 达到 3.28% 的 MAPE。在同一框架内，SimFA-python 作为解析快速路径用于大规模设计空间探索，在周期精确仿真过于缓慢的场景中发挥作用；通过在 Blackwell（GB10）上对 cuTile 核函数进行验证，它解释了现有解析模型为何会产生不准确的流量估计。

## I 引言

LLM 部署的近期工业经验表明了硬件-模型协同设计的重要性 [^21]：不仅模型架构应适配硬件，算子也必须深度优化以利用新的硬件特性。FlashAttention-3 [^17] 就是这样一个关键算子：针对 NVIDIA Hopper GPU 进行了高度优化，充分利用了张量内存加速器（Tensor Memory Accelerator，TMA）和 WarpGroup 矩阵乘累加（WarpGroup Matrix Multiply-Accumulate，WGMMA）[^12]，以及 warp 特化 [^3]。

然而，这种方法在学术研究中的采用速度较慢。像 TMA 这样的最先进特性长期以来缺乏主流模拟器（如 Accel-Sim（**学术界广泛使用的开源 GPU 模拟器**）[^7]）的及时支持；其最近的 2.0 版本 [^14] 填补了这一功能差距，但保留了通用的指令级执行模型，这对于 TMA/WGMMA 密集型机器学习核函数会产生较高的仿真成本。另一方面，学术界常用的基于 Python 的 Roofline 模型和解析模型 [^2] [^10] [^6] 难以准确分析流水线气泡（pipeline bubble）、资源争用以及架构创新的有效性。然而，构建周期精确的 LLM 模拟器面临几个挑战。首先，LLM 的工作负载规模使得详细的架构仿真极其缓慢。其次，NVIDIA 的 GPU 设计对学术界不开放，尽管最近的微基准测试研究已开始对其进行表征 [^12] [^5]。最后，包括 TMA 和 WGMMA 在内的异步特性需要细粒度的同步原语和复杂的依赖链。因此，关键挑战不仅是支持 Hopper 异步原语，而是要识别哪些微架构状态必须保留，以便在大幅降低仿真成本的同时重现其性能关键的时序交互。Sim-FA 通过将 WarpGroup 而非单个指令作为异步机器学习核函数的主要逻辑执行单元来应对这一挑战。

此外，我们利用微基准测试结果来配置模拟器，省略与问题无关的详细流水线建模，从而加速仿真。本工作做出以下贡献：

- 据我们所知，Sim-FA 是首个面向 Hopper 异步机器学习核函数的 WarpGroup 导向周期精确仿真抽象。<sup>1</sup> Sim-FA 不是重现通用 GPU 模拟器的所有低层流水线状态，而是显式保留 TMA 传输、WGMMA 执行、屏障同步（barrier synchronization）、生产者-消费者调度以及存储层次结构（memory hierarchy）之间的时序可见交互。Sim-FA 在 FlashAttention-3 上达到 5.7% 的 MAPE。在针对 23 个算子等效 GEMM 工作负载的直接仿真成本比较中，它在 23 个案例中的 22 个比 Accel-Sim 2.0 更快，具有 7.4 倍的几何平均加速比和 5-23 倍更低的主机内存占用（host-memory footprint）。
- 我们构建了一个算子无关的跟踪前端，在 TTGIR（Triton GPU IR）层级对核函数进行插桩，无需算子特定的插桩或事件解码。在 23 种 GEMM 形状上验证，使用与 FA3 相同的模拟器配置达到 5.49% 的 MAPE，证明了 WarpGroup 级核心模型可推广到注意力机制之外。
- 提出了 FlashAttention 系统流量的详细数学分析，并使用从 NVIDIA Nsight Compute 软件剖析的实际流量统计进行比较。它揭示了当前解析工具存在的问题。

## II 背景与动机

本节介绍 GPU 异步性，通过 FlashAttention 说明其用法，并通过讨论现有解析模型和周期级性能模型的局限性来阐述 Sim-FA 的动机。

### II-A GPU 中支持异步性的特性

#### II-A1 TMA

在 Hopper 架构中提出，其优势体现在两个方面。（1）它接受一个 TensorMap 对象，该对象存储张量的基指针、数据类型、形状（1D 到 5D）和步幅（stride）。在运行时，TMA 使用这些元数据在硬件中生成地址，并从全局内存（global memory）批量获取数据到共享内存（shared memory）。这使得 CUDA 核心无需进行逐元素索引计算，并节省寄存器资源。（2）TMA 与计算单元异步工作，实现显式的内存延迟隐藏。

#### II-A2 mbarrier

它是一个存储在共享内存中的硬件加速同步对象。它具有分相到达/等待屏障（split arrive/wait barrier），可用于在 CUDA 中实现细粒度线程控制、生产者-消费者流水线和发散代码模式。它旨在与异步内存访问指令（如 TMA）配对使用。

#### II-A3 Warp 特化

与依赖 warp 级上下文切换来隐藏内存延迟的传统 SIMT 执行不同，warp 特化将线程块（thread block）内的 warp 划分为执行不同任务（例如数据获取与计算），实现显式的生产者-消费者流水线。每个流水线角色静态分配给一个或多个 WarpGroup（4 个对齐的 warp）；例如，FlashAttention-3 使用 1 个生产者和 2 个消费者 WarpGroup。WGMMA 同样依赖异步原语（wgmma.commit\_group/wait\_group），并且一组进一步的同步原语（表 III）协调 WarpGroup 之间的执行状态。

### II-B FlashAttention 与异步性

由于多头注意力（multi-head attention）中的逐行 softmax 阻碍了融合，$QK^{T}$ 传统上被具体化到全局内存中。FlashAttention 利用在线 softmax 在片上存储和更新注意力得分块，避免了昂贵的内存往返。

随着 Hopper 架构通过 TMA 和 WGMMA 系统性地引入异步性，FlashAttention-3（FA3）定义了一个 warp 特化的软件流水线方案，通过将生产者和消费者拆分到单独的 warp 中来利用异步性。由于 softmax 主要使用 CUDA 核心和 MUFU（多功能单元，Multi-function Unit），它也可以与 Tensor Core 执行重叠。除了这种 WarpGroup 间流水线之外，它还提出了一种 WarpGroup 内重叠方案，通过在寄存器堆（register file）中引入额外的流水线缓冲来进一步隐藏 softmax 执行时间。然而，这种对寄存器的需求与使用更大块大小（另一个优化思路）相冲突。最终的流水线阶段和块大小通过剖析确定。

FlashAttention-4 在 Blackwell 上继承了这一设计。由于现有模拟器尚未很好地支持异步性，本工作针对 Hopper 和 FlashAttention-3；GEMM 和其他工作负载使用相同的原语，正如第 V 节在 23 种形状上验证的那样。

### II-C 动机

我们的工作源于当前 GPU 解析模型和周期精确模拟器的弱点和局限性：

因此，我们的工作更加强调周期精确仿真，特别是 Hopper 异步性，同时将修正的解析模型作为仿真时间过长时的替代方案。

## III FlashAttention 性能分析的理论框架

### III-A 问题表述与符号

在本节中，我们将推导 FlashAttention 的理论性能模型。现有解析模型通常依赖理想流量估计（第 III-D 节），在硬件约束下显著低估了实际 DRAM 流量（第 III-E 节）。这些模型中过度简化的计算可能误导未来的芯片设计决策。下面我们计算各种情况下的计算复杂度、L2 缓存流量和 DRAM 流量，从而为理解实际硬件设计和权衡提供理论参考。结果在第 VIII 节中与实际 NVIDIA GPU 剖析结果进行了验证。解析模型 SimFA-python 是同一框架的快速路径：它共享周期级核心的流量公式，但以保真度换取速度，实现设计空间探索（Design-Space Exploration，DSE）。相关符号和参数在表 I 中定义。为简化起见，本节中的公式适用于非因果注意力机制。

表 I：符号和参数摘要

| 符号 | 描述 |
| --- | --- |
| $B$ | 批次大小（Batch size） |
| $L,S$ | Query 和 KV 的序列长度 |
| $H_{KV}$ | KV 头数量 |
| $G$ | Query 组大小（每个 KV 头的 Q 头数量） |
| $D$ | 头维度 |
| $T_{M}$ | 沿 M（Query）维度的块大小 |
| $P$ | 精度字节大小（例如 FP16 为 2） |
| $N_{\mathrm{SM}}$ | GPU 上的流式多处理器（SM）数量 |
| $O_{\mathrm{limit}}$ | 每个 SM 的最大并发线程块数（占用率限制） |

### III-B 计算复杂度（FLOPs）

FlashAttention 包含两个矩阵乘法操作，$\mathbf{Q}\mathbf{K}^{T}$ 和 $\text{softmax}(\mathbf{Q}\mathbf{K}^{T})\cdot\mathbf{V}$，以及一个 softmax 算子。对于每个 Q-head，$\mathbf{Q}\mathbf{K}^{T}$ 的形状为 $(L\times D)\times(D\times S)\xrightarrow{}(L\times S)$，$\text{softmax}(\mathbf{Q}\mathbf{K}^{T})\cdot\mathbf{V}$ 的形状为 $(L\times S)\times(S\times D)\xrightarrow{}(L\times D)$。因此，每个 Q-head 的 FLOP 为 $2(L\cdot D\cdot S)+2(L\cdot S\cdot D)$。

由于有 $B\cdot(H_{KV}\cdot G)$ 个 Q-head，非因果注意力机制的总 FLOP 可表述为：

$$
\mathcal{F}_{\mathrm{total}}=4B\cdot(H_{KV}\cdot G)\cdot L\cdot S\cdot D
$$

### III-C L2 缓存访问需求

我们在线程块级别分析 L2 缓存流量，其中每个块被分配一个 $T_{M}\times D$ 的 Q-tile / O-tile。在此模型下，线程块加载其 Q-tile 并写入生成的 O-tile 一次。为完成计算，它必须遍历整个 K/V 头，每个头有 $S\times D$ 个元素。

基于此分块策略，线程块数量等于 $N_{blocks}=B\cdot(G\cdot H_{KV})\cdot\lceil\frac{L}{T_{M}}\rceil$。我们计算所有线程块发出的总内存流量，这对应于发送到 L2 缓存的流量。对于所有线程块，Q-tile 读取和 O-tile 写入贡献的流量等于 $2N_{blocks}\cdot T_{M}\cdot D\approx 2B\cdot(G\cdot H_{KV})\cdot L\cdot D$，而 K-head 和 V-head 的流量等于 $2N_{blocks}\cdot S\cdot D$。总 L2 流量为：

$$
\mathcal{M}_{L2}=P\cdot B\cdot(H_{KV}\cdot G)\cdot D\cdot\left(2L+\left\lceil\frac{L}{T_{M}}\right\rceil\cdot 2S\right)\quad(\text{字节})
$$

### III-D 理论最小 DRAM 流量（理想缓存）

如果 L2 缓存是理想的且足够大，所有对 K 和 V 的重复访问将在 L2 缓存中合并（缓存命中或 MSHR 命中）。从 DRAM 的角度来看，K 和 V 张量只会被加载一次。主要数据流量可分为四类：（1）读取完整的 Q 张量；（2）读取完整的 K 张量；（3）读取完整的 V 张量；（4）写入完整的 O 张量。因此，总 DRAM 流量为：

$$
\mathcal{M}_{\text{DRAM}}^{\text{ideal}}=P\cdot B\cdot D\cdot\left(2\cdot(H_{KV}\cdot G)\cdot L+2\cdot H_{KV}\cdot S\right)
$$

理想缓存要求有效 L2 容量能容纳单个 K 头和单个 V 头。我们可以使用 L2 缓存交织（cache swizzling）一次处理单个 KV-head。因此，我们可以表述以下条件：

$$
\text{Size}_{\text{L2}}>2P\cdot S\cdot D
$$

### III-E 现实 DRAM 流量

当条件（4）无法满足时，等式（3）不能再用于预测 DRAM 流量。我们将计算过程建模为一系列波次（wave）。同一 KV 头内的线程块被调度以在一个或多个波次中完全占用 GPU。我们可以将 K 和 V 张量的重用分为两类：（1）同一波次内 SM/线程块之间的重用。（2）不同波次之间的重用。

在现实硬件约束下，有限的有效 L2 容量阻止所有可重用的 K/V 数据保持在缓存中。我们使用并发感知波次模型对此进行建模。处理一个 KV 组所需的内存波次（遍数）为：

$$
\mathcal{W}_{\mathrm{grp}}=\max\left(1,\left\lceil\frac{G\cdot\lceil L/T_{M}\rceil}{N_{\mathrm{SM}}\cdot O_{\mathrm{limit}}}\right\rceil\right)
$$

因此，估计的现实 DRAM 流量为：

$$
\begin{split}\mathcal{M}_{\mathrm{DRAM}}^{\mathrm{real}}=\;&\underbrace{2\cdot P\cdot B\cdot(H_{KV}\cdot G)\cdot L\cdot D}_{\text{Q 和 O 的流量（基础）}}\\
&+\underbrace{\left(2\cdot P\cdot B\cdot H_{KV}\cdot S\cdot D\right)}_{\text{KV 的大小}}\times\mathcal{W}_{\mathrm{grp}}\end{split}
$$

### III-F 内存流量比分析

为评估 L2 缓存在过滤内存请求方面的有效性，我们定义 L2 到 DRAM 流量比（$\mathcal{R}_{\text{traffic}}$）。该指标反映存储层次结构实现的数据重用率：

$$
\mathcal{R}_{\text{traffic}}=\frac{\mathcal{M}_{L2}}{\mathcal{M}_{\text{DRAM}}^{\text{real}}}
$$

更高的 $R_{\mathrm{traffic}}$ 表示更多请求被 L2 过滤，反之亦然。

根据等式（2），当序列长度较长时，K 和 V 的流量占主导地位，因为 K/V 流量为 $O(L\cdot S)$，而 Q 和 O 的流量为 $O(L)$。从等式（2）：

$$
\mathcal{M}_{L2}\approx 2\cdot P\cdot B\cdot(H_{KV}\cdot G)\cdot D\cdot\frac{L}{T_{M}}\cdot S\quad(\text{字节})
$$

类似地，

$$
\begin{split}\mathcal{M}_{\mathrm{DRAM}}^{\mathrm{real}}\approx\left(2\cdot P\cdot B\cdot H_{KV}\cdot S\cdot D\right)\cdot\left(\frac{G\cdot L}{N_{SM}\cdot T_{M}\cdot O_{limit}}\right)\end{split}
$$

从等式（7）、（8）和（9）：

$$
\mathcal{R}_{\text{traffic}}\approx N_{SM}\cdot O_{limit}
$$

服务器级 GPU 通常具有数十个流式多处理器，但 L2 缓存和 DRAM 之间的带宽比通常小于 10。因此，L2 缓存比 DRAM 带宽更有可能成为瓶颈。

## IV Sim-FA：模拟器核心与存储层次结构

![参考标题](https://arxiv.org/html/2605.00555v4/fig/simfa_arch_end.png)

参考标题

### IV-A 设计范围与抽象

表 II：仿真系统配置

| 基础 | 1830MHz，132 个 SM（66 个 TPC），50MB L2 缓存，80 个 L2 分片，989 TFLOPS |
| --- | --- |
| SM | WGMMA\_issue\_buffer\_size=16，MMA（Dense）精度=FP16 |
| TMA 引擎 | （每个 SM）缓存行/周期=2，最大在途行数=64 |
| L2 分片 | 近端延迟=258，远端延迟=414，填充时分配，写回，写分配，响应队列大小=128，请求队列大小=32 |
| 内存 | HBM3-5200，80 个通道，使用 Ramulator2.0 [^11] |

第 II-A 节中介绍的新编程范式在几个方面与传统 SIMT 编程模型不同。在经典 SIMT 模型中，块中的每个线程拥有一个数据切片，并在块粒度上同步。然而，在新编程模型中，WarpGroup 作为整体集体执行计算和内存访问，生产者和消费者之间的屏障部分减少了对频繁块级同步的需求。传统的周期精确 GPU 模拟器针对 SIMT 编程模型量身定制，使其难以支持不同类型的异步原语。

为适应 Hopper 的异步编程模型，Sim-FA 采用 WarpGroup 导向的抽象：每个 WarpGroup 被建模为具有单个指令流的逻辑线程，一旦驻留在 SM 上就成为物理线程，并消耗共享内存和寄存器资源。此抽象有意限定在性能由 TMA/WGMMA 执行及其相关同步和内存交互主导的核函数范围内；它不旨在重现通用 GPU 的每个指令级行为。指令分为 MMA、内存访问、激活和其他计算，激活延迟建模为周期气泡。我们显式建模异步原语和屏障，因为它们决定了内存移动、矩阵计算和激活之间的重叠；支持的原语总结在表 III 中。

图 1 总结了 Sim-FA 工作流。本节描述模拟器核心和存储层次结构；通用 TTGIR 和 FA3 专用前端在第 V 节和第 VI 节中介绍。Sim-FA 仅建模对 TMA/WGMMA 性能至关重要的时序可见结构，包括 TMA 流量、Tensor Core 占用率、屏障唤醒和内存争用。所有 GEMM 和 FA3 实验使用表 II 中相同的 H800 对齐配置，无需算子特定的重新调整。

表 III：Sim-FA 指令集。map：Tensor Map ID；sid：mbarrier/stage（环形缓冲区槽位）；gid：异步组 ID；N：最大未完成组数；bid：屏障 ID；M,N,K：WGMMA 块形状；cyc：周期数。

| 类别 | 指令 | Hopper 原语 | 语义 |
| --- | --- | --- | --- |
| Tensor Map | DEF\_TMAP map rank dims strides box esz | cuTensorMapEncodeTiled | 声明用于后续 TMA 的 Tensor Map 描述符。 |
| TMA（加载） | TMA\_TENSOR smem gmem map sid | cp.async.bulk.tensor | 异步 HBM $\to$ SMEM 块复制。 |
|  | MB\_WAIT sid | mbarrier.try\_wait | 等待 TMA sid。 |
|  | ACQUIRE\_STAGE / RELEASE\_STAGE sid | pipeline.acquire / release | 生产者等待 / 消费者释放环形缓冲区槽位 sid。 |
| TMA（存储） | TMA\_STORE smem gmem map gid | cp.async.bulk.tensor（存储） | 组 gid 中的异步块存储。 |
|  | TMA\_COMMIT gid / TMA\_WAIT gid N | cp.async.bulk.commit\_group / wait\_group | 封闭组 gid；等待直到 $\leq$ N 个组剩余。 |
| WGMMA | WGMMA d a b M N K gid | wgmma.mma\_async | 向组 gid 发出异步 $M{\times}N{\times}K$ MMA。 |
|  | WGMMA\_COMMIT gid / WGMMA\_WAIT gid N | wgmma.commit\_group / wait\_group | 封闭组 gid；等待直到 $\leq$ N 个组在途。 |
| 乒乓同步 | BAR\_ARRIVE bid | bar.arrive | 在屏障 bid 上的非阻塞信号。 |
|  | BAR\_WAIT bid k | bar.sync | 等待屏障 bid 上 $\geq$ k 次到达。 |
| 气泡 | bubbles cyc | (CUDA 核心) | 为非 MMA 工作（例如 softmax）停顿 cyc 周期。 |

### IV-B 事件驱动执行

算法 1 Sim-FA 核心的每周期执行

如图 1 所示，Sim-FA 核心模型有五个主要组件。调度器（Scheduler）检查是否有可用的物理线程槽位，考虑硬件资源约束。如果有，它将向核心调度一个新的逻辑线程。当所有逻辑线程都已调度并完成时，程序执行终止。调度器在模拟器中也充当"warp 调度器"。它为发射单元（Issue Unit）选择一个可用的物理线程，只有选定的物理线程可以发射指令。支持许多调度策略，例如贪婪-然后-最旧（Greedy-then-Oldest，GTO）。这意味着调度器不断选择一个物理线程直到它停顿；然后选择未停顿的最旧线程。发射单元遵循顺序发射、乱序执行模型。它为选定的物理线程发射指令，将特殊指令调度到相应单元（如 TMA 引擎和 TensorCore 引擎），并管理物理线程的停顿和唤醒。

TMA 引擎从抽象 TensorMap 描述符生成地址。它还管理从生产者到消费者的 mbarrier 依赖关系和流水线依赖关系。TensorCore 引擎由单个张量核心流水线和管理未完成 WGMMA 指令的指令缓冲组成。对于本工作中使用的 FP16 情况，我们将密集 WGMMA 建模为 $m64nNk16$，固定 $M=64$、$K=16$ 和 Hopper 支持的 $N$ 值。根据 [^12] 中的指令级微基准测试结果，我们将 FP16 WGMMA 的完成延迟建模为对于足够大的形状约为 $N/2$ 周期。它还管理程序所需的指令组提交和依赖关系。共享停顿与唤醒逻辑实现为 C++ 类——异步事件队列（Asynchronous Event Queue，AEQ），由 TMA 引擎和 TensorCore 引擎共同使用以简化实现。

算法 1 概述了此每周期流程：完成的异步事件唤醒阻塞的线程，两个引擎推进一个周期，选定的物理线程发射其下一条指令——如果是异步的则调度到引擎，如果是条件不满足的等待（例如 MB\_WAIT）则回滚并停顿，否则将其插入指令窗口及其气泡。

### IV-C 张量内存加速器建模

本小节详细说明 Sim-FA 如何建模和评估张量内存加速器（TMA）。虽然图 1 将 TMA 引擎呈现为一个异步后端组件，但在这里我们进一步暴露此引擎内部的时序相关机制，用于延迟和带宽评估。在 Level-1 TMA 模式下，每个 TMA 操作作为真实内存流量通过周期级 L2 和 DRAM 层次结构发出，其完成时间由产生的流量时序决定。我们校准三个部分：设置开销、分区 L2 行为和有限请求跟踪资源。

图 2：TMA 请求路径。非张量批量请求绕过描述符缓存和 TensorMap 设置路径。

设置延迟分解。我们将 TMA 设置开销与内存系统延迟分开。Hopper 微基准测试显示 TMA 访问比常规内存访问慢约 170 个周期，涵盖指令发射、mbarrier 初始化和同步 [^12]。然而，此开销不应统一应用于所有 TMA 操作。根据张量内存加速器单元（TMAU）专利 [^13]，图 2 说明了两条 TMA 请求路径：非张量批量请求绕过描述符缓存和设置，直接进入请求生成，而 TensorMap 请求首先经过描述符缓存和设置。因此，我们将设置开销分为所有 TMA 操作共享的公共启动延迟（40 周期）和仅对 TensorMap 请求收费的额外 TensorMap 设置延迟（130 周期）。

分区 L2 和 RemoteCopy 代理。Hopper L2 由通过高速通道连接的两个 25 MB 分区组成 [^12]；远端分区访问可能产生跨分区流量。[^12] 的随机指针追踪基准测试揭示了 TMA 延迟曲线中的三个区域：L2 命中下限、DRAM 受限平台和两者之间宽泛波动的过渡窗口，统一 LLC 模型无法重现这些区域。由于 Hopper 的分区内 L2 策略未公开，Sim-FA 不试图重现特定协议，而是在统一 LLC 之上添加行为性 *远程复制代理*。当来自 SM 的请求解析到远端分片时，LLC 概率性地将影子行插入其近端分片，该影子行与常规行竞争容量，模拟真实 L2 中跨分区数据移动的效果。该机制由两个旋钮控制：最大插入概率和占用率阈值，两者都针对 H800 延迟曲线校准一次，并在所有后续实验中保持固定。

图 3：H800 上的 TMA 延迟验证。RemoteCopy 代理在 ws 25-50 MB 过渡区域启用；Sim-FA 在所有三个区域中紧密跟踪测量延迟。

启用 RemoteCopy 代理跨越分区过渡区域后，图 3 将 Sim-FA 与 H800 上测量的延迟在 10 个代表性工作集上进行比较，涵盖 L2 命中下限、波动过渡窗口和 DRAM 受限平台。总体 MAPE 为 5.45%，最大绝对误差为 12.73%（ws\_28 MB）；排除 25-50 MB 过渡区域，MAPE 降至 3.65%，最坏情况为 8.49%（ws\_128 MB）。

图 4：TMA 带宽情况的 MSHR 敏感性。有限的请求跟踪容量对突发 TensorMap 传输是时序可见的；MSHR=256 在 5.79% 时最小化总体 MAPE。

MSHR 受限带宽。MSHR 池是我们校准的有限请求跟踪资源之一，也是关键带宽限制器：一旦填满，就无法向 DRAM 发出新的缺失，请求路径停顿。虽然 Sim-FA 显式建模 LLC MSHR 池，但 Hopper 上的实际 MSHR 数量未公开披露，因此我们在大型 TMA 块上从每个分片 192 到 384 扫描 llc\_num\_mshr，其中 MSHR 压力最明显。如图 4 所示，MSHR=256 处于拐点：低于此值，每个突发描述符都被限流（192 时 MAPE 24.85%），高于此值，背压消失（384 时 MAPE 21.06%），在 256 时总体 MAPE 为 5.79%，最坏情况绝对误差为 11.96%（2D 64 $\times$ 64）。

图 5 使用批量、1D、2D 和 3D TensorMap 复制评估 TMA 带宽。在 MSHR=256 时，Sim-FA 达到 6.19% 的总体 MAPE 和 14.20% 的最坏情况绝对误差。我们将残余误差归因于 Sim-FA 未建模的 TMAU 微架构特性，特别是其内部乱序发射和地址生成流水线，以及可能的形状相关调度策略。

图 5：H800 上的 TMA 带宽验证，涵盖批量、1D、2D 和 3D TensorMap 复制。

## V TMA/WGMMA 核函数的通用前端

为了拓宽 Sim-FA 的适用性超越单一算子，我们首先构建一个算子无关的前端，在 TTGIR 层级对核函数进行插桩和翻译。这条通用路径与我们接下来（第 VI 节）介绍的 FA3 专用前端形成对比，后者实现了高精度但与 FlashAttention-3 的特定结构紧密耦合。

### V-A 基于 TTGIR 的跟踪生成

通用前端分四个阶段操作：TTGIR 转储、插桩、覆盖与剖析、跟踪翻译。

#### V-A1 阶段 1：TTGIR 转储

使用 TRITON\_KERNEL\_DUMP=1 调用 Triton 编译器，它发出 TTGIR——一种降级到 GPU 特定操作的 MLIR 方言。在此层级，TMA 加载、WGMMA 指令和屏障显示为 TTGIR 操作，包括：

- ttng.async\_tma\_copy\_global\_to\_local
- ttng.warp\_group\_dot
- ttng.wait\_barrier
- ttng.arrive\_barrier

这些操作名称由 Triton 的编译器内部定义，独立于高级 Python API（例如 Gluon）。

#### V-A2 阶段 2：TTGIR 插桩

源到源遍历解析每个转储的 TTGIR 文件，匹配 TMA、WGMMA 和屏障操作，并在其周围插入 proton.record\_start / proton.record\_end 标记。每个标记编码一个结构化范围字符串，包含操作类型、块维度 $(M,N,K)$、WGMMA 指令形状 $(\mathit{instrM},\mathit{instrN},\mathit{instrK})$、数据类型、操作数模式和站点标识符。例如，一个 $128\times 128$ WGMMA 块（$BK=64$），FP16 输入和 FP32 累加记录为：

```
SIMFA|WGMMA|M=128|N=128|K=64|instrM=64|
instrN=128|instrK=16|dtype=FP16|acc=FP32|
mode=RS|site=17
```

#### V-A3 阶段 3：覆盖与剖析

插桩的 TTGIR 通过 TRITON\_KERNEL\_OVERRIDE=1 和 TRITON\_OVERRIDE\_DIR 重新注入 Triton。Triton 编译修改后的 TTGIR，Proton 插桩在运行时为每个范围记录时间戳。输出是包含所有 TMA、WGMMA 和屏障事件的 .chrome\_trace 文件。

#### V-A4 阶段 4：跟踪翻译

翻译模块将 .chrome\_trace 转换为每个 SM 的 Sim-FA 跟踪。翻译器按 WarpGroup（$\mathit{warp\_id}/4\rightarrow\mathit{warpgroup\_id}$）对 warp 进行分组，并对每个 WG 内四个 warp 的相同事件进行去重。然后每个 WG 映射到一个 Sim-FA 逻辑线程，与第 IV 节的抽象一致。

每个 WGMMA 范围扩展为 $\lceil M/\mathit{instrM}\rceil\times\lceil N/\mathit{instrN}\rceil\times\lceil K/\mathit{instrK}\rceil$ 条 Sim-FA WGMMA 指令，其中 $\mathit{instrM}$ 从 WGMMA 指令形状和 $\mathit{warpsPerCTA}$ 派生。对于 Hopper FP16，这产生 WG 级 $m64nNk16$ 粒度；因此阶段 2 的示例扩展为属于单个异步组的 $2\times 1\times 4=8$ 条指令。Proton 记录的时间戳仅用于建立每个 warp 的程序顺序并执行上述去重。运行时收集后，跟踪中的每个 Proton 范围根据固定映射翻译为一条或多条 Sim-FA 指令。

表 IV：从 Proton 跟踪范围到 SimFA 指令的翻译。

| Proton 范围 | 生成的 SimFA 指令 |
| --- | --- |
| TMA\_LOAD | TMA\_TENSOR，带有共享内存地址、全局内存地址、张量映射和屏障标识符。 |
| MB\_WAIT | 对应内存屏障上的 MB\_WAIT。 |
| WGMMA | WGMMA，后跟同一 warp-group 指令组的 WGMMA\_COMMIT。 |
| WGMMA\_WAIT | WGMMA\_WAIT，带有恢复的组标识符和待处理计数。 |
| TMA\_STORE | TMA\_STORE，后跟 TMA\_COMMIT。 |
| TMA\_WAIT | TMA\_WAIT，带有恢复的组标识符和待处理计数。 |

表 IV 总结了固定翻译表。由于插桩针对 TTGIR 操作而非 Python API，因此同一流水线可处理任何使用 TMA 和 WGMMA 的核函数，独立于高级 DSL（例如 Triton、Gluon）。

### V-B GEMM 上的验证

GEMM 是深度学习中最基本的算子，也是通用前端的理想验证目标。

#### V-B1 GEMM 核函数配置

核函数是带有 TMA 和 WGMMA 的 Triton/Gluon 矩阵乘法，无 warp 特化（每个 CTA 一个四 warp 的 WarpGroup），$128\times 128\times 64$ 块，FP16 输入与 FP32 累加，网格为 $\lceil M/128\rceil\times\lceil N/128\rceil$ 个 CTA；每次 K 循环迭代发出 A 和 B 的 TMA 加载、MB\_WAIT、WGMMA 和 WGMMA\_WAIT，尾声中有 C 块的 TMA 存储。GEMM 没有 softmax 或其他非 MMA 操作——其时序可见工作完全由 TMA 加载和 WGMMA 计算组成——这使其成为前端核心翻译保真度的干净测试，没有算子特定后处理的混淆因素。
#### V-B2 公平计时

模拟验证中的一个关键挑战是将核函数执行与测量伪影隔离开来。我们使用 CUPTI 冷 L2 方法：在每次启动前清空 L2 缓存，CUPTI 仅提取 GPU 核函数持续时间。该方法通过排除主机驱动开销、CUDA 图调度间隙和热缓存效应，与模拟器的冷缓存、零主机开销行为相匹配。

#### V-B3 气泡校准

即使采用公平计时，测量周期与模拟周期之间仍然存在差距。该差距可分为两个物理上不同的组成部分：(1) 与 K 无关的序言/尾声开销，Proton scope stream 未覆盖（CTA 准入、setmaxnreg、mbarrier 初始化、TensorMap 设置、存储排空）。(2) 来自 SimFA 理想化 TMA 和 WGMMA $N/2$ 模型的每次迭代延迟不匹配。

为了分离它们，我们运行单块 GEMM（$M{=}N{=}128$，网格 $1{\times}1$）并进行 K 扫描（$K=64,128,\ldots 32768$）。单个 SM 上的一个 CTA 可以消除网格启动和跨 CTA 效应。真实和模拟的周期计数都与 $K$ 呈仿射关系。普通最小二乘拟合：

$$
r(K)=\mathit{cyc}_{\mathit{real}}(K)-\mathit{cyc}_{\mathit{sim0}}(K)=\mathit{slope}\times K+\mathit{intercept}
$$

在该公式中，截距是固定的序言/尾声气泡。斜率单独报告，因为常数无法在不扭曲其他 K 值结果的情况下校正与 K 相关的误差。

![Refer to caption](https://arxiv.org/html/2605.00555v4/fig/gemm_fig2_k_sweep_error.png)

图 6：单块 GEMM（M = N = 128）的 K 扫描。左：H800 真实值与三个 SimFA 变体的延迟与 K 关系。右：各变体误差，使用 OLS 分解为固定气泡（4314 周期，阴影区域）和每次迭代残差。

在 H800（锁定 1830MHz）上，这产生了 4314 周期（${\sim}2.36~\mu$ s）的固定气泡和每个 $BK{=}64$ 迭代 330 周期的每次迭代残差。拟合在 $K=512,1024,2048,4096$ 上执行（$R^{2}=0.975$）；23 形状集中的较大 K 值（$8192,16384,32768$）从校准中保留，作为外推检查。

#### V-B4 23 形状结果

表 V 报告了三种校准级别下 23 个 GEMM 形状的 MAPE。

表 V：渐进校准下 23 个 GEMM 形状的 MAPE

| 变体 | MAPE | $\pm 5\%$ 以内 | $\pm 10\%$ 以内 |
| --- | --- | --- | --- |
| 无开销 | 16.79% | 3 / 23 | 4 / 23 |
| 仅固定开销 | 11.90% | 3 / 23 | 10 / 23 |
| 固定 + 每次迭代残差 | 5.49% | 12 / 23 | 19 / 23 |

![Refer to caption](https://arxiv.org/html/2605.00555v4/fig/gemm_fig1_parity.png)

图 7：三种校准变体下 23 个 GEMM 形状的模拟与测量延迟对比。

在没有任何气泡的情况下，模拟器系统性地低估了延迟。添加固定启动开销（4314 周期）改善了序言/尾声占主导地位的小 K 形状。添加每次迭代残差（330 周期 / BK64）将 MAPE 降至 5.49%，其中 23 个形状中的 12 个在 H800 真实测量的 $\pm$ 5% 以内。校准仅涉及两个参数，通过对单块微基准的普通最小二乘拟合获得，然后在所有 23 个保留形状中保持固定。由此得到的 5.49% MAPE 与 FA3 专用路径的 5.7% MAPE（第 VI 节）相当，表明两个前端在各自的算子上达到了相似的保真度水平。校准扫描和 23 形状评估都在启用第 V-C 节的真实地址恢复的情况下运行，因此残差不是合成寻址的伪影。这两个常数属于 GEMM 前端而非核心：截距覆盖了 Proton scope stream 未记录的序言/尾声工作，而斜率吸收了 Sim-FA 未计费的 TMAU 内部发射流水线以及紧密 K 循环内 $N/2$ WGMMA 定律的乐观性（第 IX 节）。这两个常数都不应用于第 VI 节的 FA3 路径，其非 MMA 时间被明确建模为气泡。

### V-C 真实地址恢复

默认情况下，通用翻译器仅从块形状导出每个 CTA 的地址，忽略张量的真实全局内存布局。这将每个块的硬件对齐行跨度折叠为连续块，因此在真实硬件上跨越许多缓存行的块被压缩为少数几个，大大低估了 DRAM 缓存行提取。次要的相反效应——同一网格行中的 CTA 为同一块接收不相交的合成地址，从 L2 中隐藏共享数据——会增加流量，但要小得多且被第一个效应掩盖。净结果是模拟的 DRAM 流量被低估了 10–30 倍。

我们通过**真实地址恢复**机制解决了这个问题。在启动之前，主机端过程捕获每个张量的基指针、形状、字节跨度、块形状和元素大小，并重建每个块访问的真实全局内存地址。对于分块 GEMM，每个 CTA 的坐标遵循仿射映射：$A$ 位于 $(pid\_m,k)$，$B$ 位于 $(k,pid\_n)$，$C$ 位于 $(pid\_m,pid\_n)$。真实地址为：

$$
\mathit{gmem}=\mathit{base}+pid\_m\times\mathit{stride}_{m}+pid\_n\times\mathit{stride}_{n}+k\times\mathit{stride}_{k}
$$

恢复后，共享同一 A 行块（相同 $pid\_m$）的 CTA 发出相同的 $\mathit{gmem}$ 地址，从而能够检测 L2 跨 CTA 重用。DRAM 读取流量从解析占用空间的 0.03–0.09 倍上升到 1.2–1.5 倍。

## VI 端到端模拟 FlashAttention-3

与第 V 节的 Triton 核函数不同，参考 FA3 实现是用 CUTLASS 编写的，不提供编译器 IR 进行插桩。因此，我们直接对核函数源代码进行插桩，并恢复通用翻译器无法表达的算子特定结构。FlashAttention-3 核函数大量依赖异步原语，如 TMA、WGMMA 和 mbarrier。其实现将每个 CTA 划分为一个生产者 WarpGroup 和两个消费者 WarpGroup，挑战了传统的基于 SIMT 的 GPGPU 模拟器。得益于第 IV 节引入的对这些异步原语的广泛支持，我们的模拟器可以对 FlashAttention-3 的异步流水线建模。然而，模拟器的输入格式是带有抽象操作码的轨迹。我们需要将 FA3 核函数事件转换为模拟器支持的轨迹格式。

图 1 展示了端到端流水线，包含三个阶段：核函数插桩、离线轨迹翻译和模拟。该设计遵循三个原则：在分析期间最小干扰、离线而非运行时解释记录的事件，以及从硬件配置和微基准导出模拟参数。

### VI-A FlashAttention-3 核函数中的运行时插桩

每个 warp 的 lane 0 在无锁的每 warp 缓冲区中记录九种事件类型。在生产者端，TMA\_Q\_ISSUE、TMA\_K\_ISSUE 和 TMA\_V\_ISSUE 在相应的 cp.async.bulk.tensor 指令之前发出。在消费者端，WAIT\_K\_START/WAIT\_V\_START 在 mbarrier.try\_wait 入口处记录，GEMM\_QK\_ISSUE/GEMM\_PV\_ISSUE 在相应的 wgmma.mma\_async 指令之前记录，WAIT\_WG\_1/WAIT\_WG\_0 在 wgmma.wait\_group 1/0 处记录。

### VI-B 离线轨迹翻译

由于分析是按 warp 记录的，而模拟器将 WarpGroup（四个 warp）视为一个整体（第 IV 节），离线过程首先对事件进行去重，产生来自三个 WarpGroup 的日志：生产者、消费者 1 和消费者 2，对应于模拟器中的三个逻辑线程。

然后将记录的事件系统地翻译为指令。当 TMA\_K\_ISSUE 发生时，我们将事件翻译为两个模拟器指令：ACQUIRE\_STAGE 和 TMA\_TENSOR。前者表达从生产者到消费者的依赖关系，后者是实际的内存访问指令。K 块索引而非完整地址记录在事件有效载荷中，并使用 TensorMap 定义中给出的张量基地址、块大小和跨度信息重建完整地址。V 块的处理方式相同。事件 GEMM\_QK\_ISSUE 扩展为八个具有相同组 id（*gid*）的 WGMMA 指令，遵循与第 V-A 节相同的 $\lceil M/\mathit{instrM}\rceil\times\lceil N/\mathit{instrN}\rceil\times\lceil K/\mathit{instrK}\rceil$ 扩展规则。事件 GEMM\_PV\_ISSUE 的处理方式类似。WAIT\_WG\_1 和 WAIT\_WG\_0 分别翻译为 WGMMA\_WAIT gid 1 和 WGMMA\_WAIT gid 0。

FlashAttention-3 使用乒乓调度将 MMA 与 softmax 重叠。当消费者 1 执行 MMA 时，消费者 2 执行 softmax，反之亦然。与原始核函数一样，我们通过在轨迹中插入 BAR\_WAIT 和 BAR\_ARRIVE 来建模该机制。对于消费者 1，轨迹在 QK MMA 之前发出 BAR\_ARRIVE，在 softmax 之前发出 BAR\_WAIT，反之亦然。K 块的 RELEASE\_STAGE 在 WAIT\_WG\_1 之后立即插入，因为 QK MMA 已完成。V 块的 RELEASE\_STAGE 在 WAIT\_WG\_0 之后插入。

非 MMA 操作，包括 softmax、rowmax 和 rowsum，被建模为 WAIT\_WG\_1 之后的若干气泡。对于每个消费者 WarpGroup 处理的每个输出块，我们估计这些操作所需的周期如下：

- $\text{rowmax}(\mathbf{S}_{i}^{(j)})$：$T_{M}\cdot T_{N}=64\times 176=11264$ 次比较，而 WarpGroup 中有 $4\times 32=128$ 个线程，每个线程每周期可以执行 1 次 FP32 比较 $\rightarrow 88$ 周期；
- $\widetilde{\mathbf{P}}_{i}^{(j)}=\exp(\mathbf{S}_{i}^{(j)}-m_{i})$：11264 次指数运算，H800 MUFU 吞吐量：16 ops/SM/cycle [^17] $\rightarrow 704$ 周期；
- $\text{rowsum}(\widetilde{\mathbf{P}}_{i}^{(j)})$：11264 次操作，128 ops/cycle（FP32）$\rightarrow 88$ 周期；
- $\widetilde{\mathbf{P}}_{i}^{(j)}$ FP32 转 FP16：11264 次操作，256 ops/cycle（FP16）$\rightarrow 44$ 周期；
- 重新缩放 $\mathbf{O}_{i}$：$T_{M}\cdot D=64\times 128=8192$ 次乘加，128 ops/cycle（FP16）$\rightarrow 64$ 周期；

与 $T_{M}$ 类似，这里 $T_{N}$ 表示 KV 张量序列长度的块大小。$T_{M}=64$ 和 $T_{N}=176$ 与我们提取轨迹的核函数一致。张量符号遵循 FlashAttention-3 论文 [^17] 中的定义。在这里，我们不包括标量操作，因为它们的贡献要小几个数量级。将上述数字相加得到总共 988 周期。

### VI-C 端到端验证

为了在广泛的场景中验证我们的模拟器，我们评估了三个模型（Llama 3 8B、70B 和 405B）以及五种序列长度配置（512、1024、2048、4096、6144）。FlashAttention-3 核函数的测量延迟使用 NVIDIA Nsight Systems 收集，我们运行原始核函数而不进行任何修改（如插桩）以避免插桩开销。插桩代码仅用于为模拟器生成轨迹。H800 GPU 的频率锁定在 1830 MHz，模拟器配置为相同频率。测量与模拟延迟之间的完整比较如图 8 所示。模拟器的平均绝对百分比误差（MAPE）为 5.7%，最大绝对百分比误差为 12.7%。

我们还扩展了 H20 配置的实验（78 个 SM，96 通道 HBM3，WGMMA 延迟乘数 $k_{\mathrm{eff}}=5.176$，通过 H20 WGMMA 微基准独立测量为 3.95 峰值吞吐量比率与 1.31 的每指令减速的乘积，在各工作负载中均匀），并对 15 个 FlashAttention-3 配置进行了周期精确模拟。模拟核函数时间的平均绝对百分比误差（MAPE）为 3.28%，在 $h{=}32,s{=}512$ 处的最大误差为 5.4%，其中固定开销占主导地位。留一交叉验证（样本外 MAPE 3.29%）确认了泛化能力而没有过拟合。

我们还使用从模拟中收集的数据绘制了 FlashAttention-3 流水线甘特图（图 9）。该图清楚地展示了生产者与两个消费者之间的时序重叠，以及两个消费者之间的乒乓调度，以最大化张量核心利用率。

图 8：FA3 核函数延迟：测量与模拟对比（MAPE = 5.7%）

![Refer to caption](https://arxiv.org/html/2605.00555v4/fig/fa3_pipeline_gantt.png)

图 9：FlashAttention-3 流水线甘特图（Llama-3 405B，序列长度 = 6K，流式多处理器 ID 0）。

### VI-D 建模洞察

在模拟器调优过程中，发现了许多显著影响性能的因素。对这些因素的分析可以为芯片设计提供洞察。消融研究结果如表 VI 所示。

表 VI：消融研究结果（MAPE）

| 变体 | MAPE |
| --- | --- |
| Sim-FA | 5.7% |
| 无 LRC | 16.8% |
| 过度简化的哈希函数 | 64.3% |
| 无行去重 | 511.4% |

**L2 缓存请求合并器（LRC）**：NVIDIA Hopper GPU 提供 L2 缓存请求合并器，在请求到达 L2 缓存之前在集群内合并重复请求。FlashAttention-3 手动在每对流式多处理器（SM）之间合并请求，我们相应地为每对 SM 添加合并单元。如果不对其建模，MAPE 将增加到 16.8%。

**多切片缓存分配（哈希函数）**：最初，我们简单地使用缓存索引的最后几位来确定地址属于哪个缓存切片。然而，FlashAttention-3 生成具有特定跨度（如 2048 字节）的高度规则的内存访问。这种简单的分配方案会导致多个请求集中在某些缓存切片中，未充分利用缓存带宽。因此，我们使用基于 XOR 的哈希函数（$slice=(line\oplus(line\gg 5))\bmod N_{slice}$）来缓解这种不平衡。由于性能下降，如果没有基于 XOR 的哈希函数，MAPE 将增加到 64.3%。

**TMA 地址生成（去重）**：TensorMap 描述逻辑张量块，块中的多个元素可能映射到同一缓存行。如果我们为每个元素生成请求，将生成许多重复请求，浪费系统带宽。因此，应在 TMA 单元中删除重复请求。如果没有请求去重，MAPE 将增加到 511.4%。

## VII 模拟开销

周期级 GPU 模拟器不可避免地相对于真实硬件产生显著的挂钟时间减速。Sim-FA 在各 FA3 配置中每挂钟秒保持 4.0–5.8 K 模拟 GPU 周期；挂钟时间范围从 5.3 秒（h32，$S{=}512$；24.6 K 周期）到 285.7 秒（h64，$S{=}4096$；1.36 M 周期）。对于 LLM 工作负载，模拟挂钟时间是一阶约束：一个 Transformer 层执行许多 TMA/WGMMA 核函数；对模型、批次和序列大小的扫描，再乘以设计空间探索；主机内存限制了可以并行运行的数量。我们在 23 个算子等效的 Hopper GEMM 工作负载上将 Sim-FA 与 Accel-Sim 2.0 [^14] [^7] [^1] 进行比较。两个模拟器都由相同的每 CTA 程序驱动——每次迭代发出一对 mbarrier arrive/expect-tx、两次 TMA 加载、八个 WGMMA 指令以及第 V 节的流水线同步。两个模拟器都在同一台 ASUS GX10 主机上串行运行，每个配置三次重复；报告中值。

Sim-FA 在 23 个配置中的 22 个配置中更快，几何平均加速比为 7.4 倍（总计 559.8 秒对 106.2 秒，即 5.3 倍）。最大差距是 1024 $\times$ 1024 $\times$ 4096 GEMM：Accel-Sim 2.0 为 178.6 秒，Sim-FA 为 12.7 秒（$14.0\times$）；唯一的例外是 2048 $\times$ 128 $\times$ 4096，为 $0.8\times$。峰值主机内存对于 Sim-FA 为 47–525 MB，对于 Accel-Sim 2.0 为 1.1–3.5 GB，减少了 5–23 倍。

由于两个模拟器都由相同的手写每 CTA 程序而非生产核函数的轨迹驱动，此设置是受控的**成本**测试平台，我们不使用它来声称精度优势。该程序省略了地址算术、尾声工作和指令级模型必须执行的轮询循环，并且既不包含第 V-C 节的真实地址恢复，也不包含第 V 节的前端校准；在这种情况下，两个模拟器都以很大的幅度低估了 CUPTI 测量的 H800 延迟（Accel-Sim 2.0 的 MAPE 为 68.2%，Sim-FA 为 58.8%）。我们为 Sim-FA 声称的精度是通过其校准前端获得的 5.49% 和 5.7%（第 V 和 VI 节）；这里得出的比较仅限于模拟成本和主机内存。成本差距的一个结构性原因涉及同步：这些核函数的动态轮询循环不是静态指令伪影，当作为这样重放时会失真 [^14]。Sim-FA 通过在 WarpGroup 粒度上为 MB\_WAIT 和 WGMMA\_WAIT 提供阻塞语义来避免这一点，因此等待的成本是一个停滞的逻辑线程，而不是重放的自旋指令流。

## VIII 解析模型验证

在本节中，我们验证了 SimFA-python（我们的解析模型框架）与通过 NVIDIA Nsight Compute（NCU）收集的真实数据，并展示了传统解析模型（如 GenZ [^2]）的陷阱。

### VIII-A 实验设置和方法

所有测量都在 NVIDIA GB10（Blackwell）和 H800（Hopper）GPU 上进行。对于 GB10，我们使用通过 cuTile（领域特定语言 DSL）实现的 FlashAttention 核函数；对于 H800，使用官方 FlashAttention-3 实现。使用 NCU 在完整分析模式下收集真实延迟和每级内存流量。

我们采用 Llama 3 系列的 GQA 形状参数（表 VII），而不是作为端到端部署场景。所有核函数都在硬件上以非因果配置执行，并在相同配置下建模，因此测量和预测的量对应于相同的计算。

### VIII-B 解析模型评估

#### VIII-B1 末级缓存（LLC）流量验证

![Refer to caption](https://arxiv.org/html/2605.00555v4/fig/simfapy_l2.png)

图 10：SimFA-python 在 GB10 上的 L2 缓存验证。

我们首先评估 SimFA-python 是否能够正确估计在末级缓存（即这些 GPU 上的 L2）观察到的流量。该指标不同于 DRAM 流量：它反映了 FlashAttention 分块调度生成的内存请求总量，在这些请求被存储层次结构中的缓存重用和请求合并减少之前。因此，准确建模 LLC 流量是分析理想与现实 DRAM 流量之间差距的先决条件。

如 Eq. (8) 所推导的，每个线程块加载一个 $Q$ 块，存储一个 $O$ 块，并反复遍历相应 KV 头的 $K$ 和 $V$ 张量。当序列长度足够大时，$K/V$ 遍历占主导地位，渐近复杂度变为 $O(L\cdot S/T_{M})$。该项直接反映了查询块的数量以及每个块扫描的 $K/V$ 数据量。

图 10 显示了 Llama 3 8B/70B/405B 的 SimFA-python 与 NCU 测量之间的比较。预测的 LLC 流量与各种配置下的测量结果非常匹配。更重要的是，测量曲线遵循与解析模型相同的缩放趋势，特别是在 $K/V$ 流量占主导地位的长序列范围内。这表明所提出的线程块级公式捕获了 FlashAttention 中 LLC 内存需求的主要来源。

表 VII：基于 Llama 3 系列的工作负载配置

| 模型 | 隐藏大小 | $H_{Q}$ | $H_{KV}$ | $G$ | $D$ |
| --- | --- | --- | --- | --- | --- |
| Llama 3 8B | 4,096 | 32 | 8 | 4 | 128 |
| Llama 3 70B | 8,192 | 64 | 8 | 8 | 128 |
| Llama 3.1 405B | 16,384 | 128 | 8 | 16 | 128 |

#### VIII-B2 DRAM 流量

接下来我们验证 DRAM 流量模型。与 LLC 流量不同，DRAM 流量关键取决于 LLC 是否能够保留可重用的 $K/V$ 工作集。如第 III-D 节和 Eq. (4) 中讨论的，理想缓存假设仅在该工作集适合有效 LLC 容量时成立。

因此，SimFA-python 使用两种机制对 DRAM 流量建模。在理想机制中，$Q$、$K$ 和 $V$ 从 DRAM 读取一次，$O$ 写入一次，遵循 Eq. (3)。在现实机制中，$K/V$ 数据可能被多波线程块重新获取，如 Eq. (6) 建模。对于长序列，此重新获取项占主导地位，导致 DRAM 流量按 $O(L\cdot S)$ 或在 $L=S$ 时按 $O(L^{2})$ 缩放。

图 11 比较了 SimFA-python 和 GenZ [^2] 预测的 DRAM 流量与 NVIDIA GB10 和 H800 GPU 上的分析结果。SimFA-python 在理想缓存条件成立时使用理想模型，否则切换到现实模型。对于 H800，我们使用 25 MB（标称 L2 容量的一半）作为有效缓存边界，遵循第 IV 节讨论的缓存分区行为。

在短序列长度（如 16K 和 24K）下，测量的 DRAM 流量在两个 GPU 上都接近理想机制预测。这表明可重用的 $K/V$ 工作集仍然可以被缓存层次结构有效地保留、合并或以其他方式服务。随着序列长度的增长，测量的流量增加更快，并开始偏离理想模型。这种转变在 32K–48K 之后尤其明显，此时有效 LLC 容量不再足够，不同波的线程块之间发生重复的 $K/V$ 重新获取。

在更大的序列长度，特别是 48K 和 64K，测量的流量可能进一步超过现实机制预测。我们将这一差距归因于解析模型未完全捕获的跨 SM 时序效应。调度、同步和流水线进度变化可能导致内存请求在不同时间到达，减少了请求合并和缓存重用机会。这种到达顺序是已执行调度的属性，而不是形状参数的属性，因此超出了任何静态公式的范围——这正是周期级核心解决的问题。

#### VIII-B3 与基线模型的比较

相同的结果显示了为什么理想缓存解析模型可能会误导：GenZ [^2] 没有对容量引起的 $K/V$ 重新获取建模，在短序列时略微高估了 DRAM 流量（此时重用和合并仍然有效），但在长序列时显著低估了它，此时 $K/V$ 工作集超过了有效 LLC 容量，并被多波线程块重复重新获取。

相比之下，SimFA-python 通过机制分离和并发感知波因子捕获了这种转变。这解释了为什么先前基于理想缓存的模型在大序列长度时失败，其中容量引起的 $K/V$ 重新获取主导 DRAM 流量，并可能误导长上下文注意力设计空间探索。

![Refer to caption](https://arxiv.org/html/2605.00555v4/fig/baselinecomp_dram_comparison_gb10.png)

图 11：SimFA-python 与基线 GenZ [^2] 的 DRAM 流量比较（Llama 3 405B，NVIDIA GB10 和 H800）。

## IX 范围与局限性

Sim-FA 仅保留对异步流水线具有时序可见性的状态。该决策获得了第 VII 节的加速，同样也限制了模型可以回答的问题。它在三个条件成立时是准确的。

**关键路径通过 TMA、WGMMA 和屏障运行。** WarpGroup 内的压力效应，即存储体冲突、寄存器溢出和分歧，未建模，非 MMA 工作按每块常数计费，因此第 VI 节的 988 周期预算必须针对不同的精度或块形状重新推导。第 V 节的每次迭代 330 周期残差量化了其余部分：Sim-FA 不对 TMAU 内部发射流水线收费，$N/2$ WGMMA 定律为大形状拟合，在紧密 K 循环内是乐观的。我们将其报告为斜率，而不是将其吸收到固定截距中。

**存储层次结构是校准的资源。** 远程复制代理、XOR 切片哈希和 MSHR 计数是未公开的 Hopper 机制的行为替代，针对 H800 校准一次；重新设计 L2 分区或请求跟踪的研究必须重新推导它们。仅对密集 FP16 WGMMA 建模，因此 FP8 需要校准的延迟定律而不是不同的执行模型。

**调度来自真实执行。** 设计空间探索仅在软件调度固定时才合理，SimFA-python 以第 VIII 节的跨 SM 时序效应为代价涵盖其余部分。Sim-FA 是核函数级的：一个 GPU，一个核函数，冷 L2，没有互连或多租户效应。我们仅验证非因果配置；核心不施加此类限制，但我们不声称那里的验证精度。

## X 相关工作

表 VIII 总结了代表性的 GPU/LLM 导向模拟器和性能模型在关键能力维度上的比较。经典的加速器级解析和 DSE 框架在下面单独讨论。

表 VIII：与代表性 GPU 和 LLM 建模工具的比较

| 维度 | A-Sim | MGP | GenZ/LV | Compass | GTSim | Sim-FA |
| --- | --- | --- | --- | --- | --- | --- |
| 类型 | 周期 | 周期 | 解析 | 解析 | 块 | 周期+解析 |
| TMA/WG | ✓ | N/A | N/A | – | 抽象 | ✓ |
| Warp 特化 | ✓ | – | – | – | ✓ | ✓ |
| FlashAttn. | ✓ | – | – | – | ✓ | ✓ |
| 内存 | 详细 | 周期 | BW | BW | 块 | L2+DRAM |
| 范围 | 通用 GPU | AMD mGPU | LLM DSE | LLM DSE | ML | 异步 ML |
| 长序列 DRAM | 周期 | 周期 | 理想 | N/A | 隐式 | 容量感知 |

### X-A 周期精确模拟器

详细的 GPU 模拟器为广泛的 GPU 工作负载提供高保真执行模型。Accel-Sim [^7] [^14] 是一个广泛使用且经过充分验证的轨迹驱动 GPU 模拟框架。其最近的 2.0 版本将框架扩展到 NVIDIA Hopper GPU，包括 TMA、异步 WGMMA、mbarrier 同步以及相应的内存系统扩展。其他详细模拟器针对不同的基板：MGPUSIM [^18] 用于多 GPU AMD 系统，SCALE-Sim [^16] 用于脉动阵列加速器。

因此，Sim-FA 与 Accel-Sim 的不同主要不在于功能可用性，而在于模拟抽象和范围。Accel-Sim 保留了详细的、通用的 SASS 驱动执行模型，旨在涵盖广泛的 GPU 工作负载。相比之下，Sim-FA 采用面向工作负载的 WarpGroup 级抽象，用于异步 ML 核函数。它明确保留了 TMA 传输、WGMMA 执行、屏障同步、生产者-消费者调度和存储层次结构之间的时序可见交互，同时省略了不需要重现这些交互的低级流水线细节。这种专业化旨在减少 TMA/WGMMA 密集型核函数的模拟时间和主机内存成本，同时保留对其异步流水线行为的周期级可见性。

### X-B 块粒度模拟器

GPU-Tile-Sim（GTSim）[^4] 将核函数执行表示为 warp 级块图，其节点是块级操作，其边编码数据和排序约束，基于 LLM 核函数性能由依赖结构而非指令延迟控制的洞察。这种图驱动方法以低成本捕获软件流水线和计算-内存重叠，在 GEMM 和注意力上报告 1.22%–8.71% MAPE。然而，由于它省略了周期精确内存建模，GTSim 无法用于验证内存层次结构中的架构创新。

### X-C 解析模型

解析模型广泛用于设计空间探索（DSE），因为它们提供比详细模拟高得多的探索速度。Timeloop [^15] 通过对循环变换、数据移动和分层存储建模，系统地评估 DNN 加速器架构和映射。MAESTRO [^8] 采用以数据为中心的表示，解析估计不同数据流下的重用、通信、性能和硬件成本。

更近期的解析模型直接针对 LLM 推理。GenZ [^2] 跨硬件和系统配置探索 LLM 工作负载，而 LLM Viewer [^19] 使用 roofline 式分析来估计计算和内存需求。LLM Compass [^20] 进一步将性能建模与架构探索相结合。这些高级抽象非常适合大型 DSE 研究，但不明确捕获细粒度异步执行或所有时序敏感的存储层次结构效应。

如第 VIII 节所讨论的，这种抽象对于长序列注意力可能变得不准确：当可重用的 K/V 数据超过有效 LLC 容量时，GenZ 和 LLM Viewer 可能会低估 DRAM 流量，而 LLM Compass 不对 FlashAttention 建模。相反，SimFA-python 使用并发感知流量公式，并与周期级 Sim-FA 框架共享相同的内存流量模型。因此，我们将解析建模用作大规模 DSE 的快速路径，同时在异步依赖和存储系统交互成为一阶性能效应时保留周期级模拟。

## XI 结论

现代 GPU 核函数越来越依赖 WarpGroup 特化、异步 TMA 传输、WGMMA 执行和细粒度同步。Sim-FA 相对于通用详细 GPU 模拟器占据了互补的设计点：它保留了异步 ML 流水线所需的时序可见交互，同时省略了目标分析不必要的低级状态。Sim-FA 在 H800 上重现 FlashAttention-3 延迟，MAPE 为 5.7%，而算子无关的 TTGIR 前端使用相同的核心和内存系统配置在 23 个 GEMM 评估形状上达到 5.49% MAPE。在算子等效的 GEMM 工作负载上，Sim-FA 在 23 个案例中的 22 个案例中快于 Accel-Sim 2.0，几何平均模拟加速比为 $7.4\times$。

最后，SimFA-python 以快速解析路径补充周期级核心，并捕获对长序列注意力变得重要的容量引起的 K/V 重新获取。

## 参考文献## XII 作者简介

![[Uncaptioned image]](https://arxiv.org/html/2605.00555v4/fig/zzc.png)

Zhongchun Zhou

![[Uncaptioned image]](https://arxiv.org/html/2605.00555v4/fig/gyh.jpg)

![[Uncaptioned image]](https://arxiv.org/html/2605.00555v4/fig/lctIEEEPhoto.jpg)

Chengtao Lai

![[Uncaptioned image]](https://arxiv.org/html/2605.00555v4/fig/wy.jpg)

![[Uncaptioned image]](https://arxiv.org/html/2605.00555v4/fig/hzy.jpeg)

![[Uncaptioned image]](https://arxiv.org/html/2605.00555v4/fig/wz.png)

![[Uncaptioned image]](https://arxiv.org/html/2605.00555v4/liujun.png)

[^1]: A. Bakhoda, G. L. Yuan, W. W. L. Fung, H. Wong, and T. M. Aamodt (2009) Analyzing CUDA workloads using a detailed GPU simulator. In ISPASS, External Links: [Document](https://dx.doi.org/10.1109/ISPASS.2009.4919648) 引用位置：§VII.

[^2]: A. Bambhaniya, R. Raj, G. Jeong, S. Kundu, S. Srinivasan, S. Subramanian, M. Elavazhagan, M. Kumar, and T. Krishna (2025) Demystifying ai platform design for distributed inference of next-generation llm models. External Links: 2406.01698, [Link](https://arxiv.org/abs/2406.01698) 引用位置：§I, §X-C, Fig. 11, §VIII-B2, §VIII-B3, §VIII.

[^3]: M. Bauer, H. Cook, and B. Khailany (2011) CudaDMA: optimizing gpu memory bandwidth via warp specialization. In SC '11: Proceedings of 2011 International Conference for High Performance Computing, Networking, Storage and Analysis, Vol., pp. 1–11. External Links: [Document](https://dx.doi.org/10.1145/2063384.2063400) 引用位置：§I.

[^4]: Y. Ding, J. Huang, R. Guan, Y. Zhou, Z. Liu, Y. Feng, S. Sun, M. Guo, J. Leng, and J. Weng (2026) GPU-Tile-Sim: a tile-centric GPU simulation framework for LLM hardware-software co-design. arXiv preprint arXiv:2607.11262. Note: To appear in MICRO 2026 引用位置：§X-B.

[^5]: A. Jarmusch, N. Graddon, and S. Chandrasekaran (2025) Dissecting the nvidia rtx blackwell architecture with microbenchmarks. In 2025 IEEE 32nd International Conference on High Performance Computing, Data and Analytics Workshop (HiPCW), Vol., pp. 309–310. External Links: [Document](https://dx.doi.org/10.1109/HiPCW66559.2025.00109) 引用位置：§I.

[^6]: S. Kao, S. Subramanian, G. Agrawal, A. Yazdanbakhsh, and T. Krishna (2023) FLAT: an optimized dataflow for mitigating attention bottlenecks. In Proceedings of the 28th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2, ASPLOS 2023, New York, NY, USA, pp. 295–310. External Links: ISBN 9781450399166, [Link](https://doi.org/10.1145/3575693.3575747), [Document](https://dx.doi.org/10.1145/3575693.3575747) 引用位置：§I.

[^7]: M. Khairy, Z. Shen, T. M. Aamodt, and T. G. Rogers (2020) Accel-sim: an extensible simulation framework for validated gpu modeling. In 2020 ACM/IEEE 47th Annual International Symposium on Computer Architecture (ISCA), pp. 473–486. 引用位置：§I, §X-A, §VII.

[^8]: H. Kwon, P. Chatarasi, V. Sarkar, T. Krishna, M. Pellauer, and A. Parashar (2019) Understanding reuse, performance, and hardware cost of dnn dataflows: a data-centric approach. In Proceedings of the 52nd Annual IEEE/ACM International Symposium on Microarchitecture, MICRO-52, New York, NY, USA, pp. 754–768. 引用位置：§X-C.

[^9]: C. Lai, Z. Zhou, A. Poptani, and W. Zhang (2024) LCM: llm-focused hybrid spm-cache architecture with cache management for multi-core ai accelerators. In Proceedings of the 38th ACM International Conference on Supercomputing, ICS '24, New York, NY, USA, pp. 62–73. External Links: ISBN 9798400706103, [Link](https://doi.org/10.1145/3650200.3656592), [Document](https://dx.doi.org/10.1145/3650200.3656592) 引用位置：2nd item.

[^10]: S. Lee, A. Phanishayee, and D. Mahajan (2025) Forecasting gpu performance for deep learning training and inference. In Proceedings of the 30th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 1, ASPLOS '25, New York, NY, USA, pp. 493–508. External Links: ISBN 9798400706981, [Link](https://doi.org/10.1145/3669940.3707265), [Document](https://dx.doi.org/10.1145/3669940.3707265) 引用位置：§I.

[^11]: H. Luo, Y. C. Tuğrul, F. N. Bostancı, A. Olgun, A. G. Yağlıkçı, and O. Mutlu (2024) Ramulator 2.0: a modern, modular, and extensible dram simulator. Vol. 23, IEEE Computer Society, USA. External Links: ISSN 1556-6056, [Link](https://doi.org/10.1109/LCA.2023.3333759), [Document](https://dx.doi.org/10.1109/LCA.2023.3333759) 引用位置：TABLE II.

[^12]: W. Luo, R. Fan, Z. Li, D. Du, Q. Wang, and X. Chu (2024) Benchmarking and dissecting the nvidia hopper gpu architecture. In 2024 IEEE International Parallel and Distributed Processing Symposium (IPDPS), Vol., pp. 656–667. External Links: [Document](https://dx.doi.org/10.1109/IPDPS57955.2024.00064) 引用位置：§I, §I, §IV-B, §IV-C, §IV-C.

[^13]: A. L. Minkin, A. Kaatz, O. Giroux, J. Choquette, S. Gadre, M. Patel, J. Tran, R. Krashinsky, and J. Schottmiller (2023) Method and apparatus for efficient access to multidimensional data structures and/or other large data blocks. Note: US Patent Application US20230289292A1, assigned to NVIDIA Corporation External Links: [Link](https://patents.google.com/patent/US20230289292A1/en) 引用位置：§IV-C.

[^14]: J. Pan, W. An, C. A. Baddouh, C. D. Bose, N. Kang, A. Barnes, A. Alawneh, F. Shen, Y. Liu, A. Nallathambi, A. Chandrashekar, and T. G. Rogers (2026) Architecting the next generation of asynchronous, distributed GPUs for the AI era. External Links: 2608.22602, [Document](https://dx.doi.org/10.48550/arXiv.2608.22602), [Link](https://arxiv.org/abs/2608.22602) 引用位置：§I, §X-A, 2nd item, §VII, §VII.

[^15]: A. Parashar, P. Raina, Y. S. Shao, Y. Chen, V. A. Ying, A. Mukkara, R. Venkatesan, B. Khailany, S. W. Keckler, and J. Emer (2019) Timeloop: a systematic approach to dnn accelerator evaluation. In 2019 IEEE International Symposium on Performance Analysis of Systems and Software (ISPASS), Vol., pp. 304–315. External Links: [Document](https://dx.doi.org/10.1109/ISPASS.2019.00042) 引用位置：§X-C.

[^16]: A. Samajdar, J. Joseph, Y. Zhu, P. Whatmough, M. Mattina, and T. Krishna (2020) A systematic methodology for characterizing scalability of dnn accelerators using scale-sim. In 2020 IEEE International Symposium on Performance Analysis of Systems and Software (ISPASS), pp. 58–68. 引用位置：§X-A.

[^17]: J. Shah, G. Bikshandi, Y. Zhang, V. Thakkar, P. Ramani, and T. Dao (2024) FlashAttention-3: fast and accurate attention with asynchrony and low-precision. In Proceedings of the 38th International Conference on Neural Information Processing Systems, NIPS '24, Red Hook, NY, USA. External Links: ISBN 9798331314385 引用位置：§I, 2nd item, §VI-B.

[^18]: Y. Sun, T. Baruah, S. A. Mojumder, S. Dong, X. Gong, S. Treadway, Y. Bao, S. Hance, C. McCardwell, V. Zhao, H. Barclay, A. K. Ziabari, Z. Chen, R. Ubal, J. L. Abellán, J. Kim, A. Joshi, and D. Kaeli (2019) MGPUSim: enabling multi-gpu performance modeling and optimization. In Proceedings of the 46th International Symposium on Computer Architecture, ISCA '19, New York, NY, USA, pp. 197–209. External Links: ISBN 9781450366694, [Link](https://doi.org/10.1145/3307650.3322230), [Document](https://dx.doi.org/10.1145/3307650.3322230) 引用位置：§X-A.

[^19]: Z. Yuan, Y. Shang, Y. Zhou, Z. Dong, Z. Zhou, C. Xue, B. Wu, Z. Li, Q. Gu, Y. J. Lee, Y. Yan, B. Chen, G. Sun, and K. Keutzer (2024) LLM inference unveiled: survey and roofline model insights. External Links: 2402.16363, [Link](https://arxiv.org/abs/2402.16363) 引用位置：§X-C.

[^20]: H. Zhang, A. Ning, R. B. Prabhakar, and D. Wentzlaff (2025) LLMCompass: enabling efficient hardware design for large language model inference. In Proceedings of the 51st Annual International Symposium on Computer Architecture, ISCA '24, pp. 1080–1096. External Links: ISBN 9798350326581, [Link](https://doi.org/10.1109/ISCA59077.2024.00082), [Document](https://dx.doi.org/10.1109/ISCA59077.2024.00082) 引用位置：§X-C.

[^21]: C. Zhao, C. Deng, C. Ruan, D. Dai, H. Gao, J. Li, L. Zhang, P. Huang, S. Zhou, S. Ma, W. Liang, Y. He, Y. Wang, Y. Liu, and Y.X. Wei (2025) Insights into deepseek-v3: scaling challenges and reflections on hardware for ai architectures. In Proceedings of the 52nd Annual International Symposium on Computer Architecture, ISCA '25, New York, NY, USA, pp. 1731–1745. External Links: ISBN 9798400712616, [Link](https://doi.org/10.1145/3695053.3731412), [Document](https://dx.doi.org/10.1145/3695053.3731412) 引用位置：§I.
