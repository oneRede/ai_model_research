---
title: "揭开 NVIDIA 剖析器隐藏的信息：快速准确的 GPU 解析性能建模"
sourceTitle: "Exploiting What NVIDIA Profilers Hide: Fast and Accurate Analytical GPU Performance Modeling"
sourceUrl: "https://arxiv.org/html/2611.13762v1"
requestedUrl: "https://arxiv.org/abs/2611.13762"
sourceAuthor: "Ziwen Wang、Qi Luo、Kunlin Li、Changxi Liu（通讯）、Dongsheng Wang（清华大学）、Yun Chen（通讯）；主体为香港科技大学（广州）"
sourcePublishedAt: "2026-11-10"
author: "Ziwen Wang、Qi Luo、Kunlin Li、Changxi Liu（通讯）、Dongsheng Wang（清华大学）、Yun Chen（通讯）；主体为香港科技大学（广州）"
publishDate: "2026-11-10"
arxivId: "2611.13762"
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-translate refined（分析→翻译→复核→润色，全文逐段翻译）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-13"
tags:
  - GPU 性能建模
  - 解析性能模型
  - 排队论
  - 硬件计数器
  - 剖析器
  - 设计空间探索
  - 推理优化
  - 内存层次
pipelineRunId: "20261113-arxiv-2611-13762"
pipelineSource: "translate/20261113-arxiv-2611-13762/works-ready/arxiv-2611-13762-translation.md"
sourceFigureCount: 7
wordCount: 14985
---

# 揭开 NVIDIA 剖析器隐藏的信息：快速准确的 GPU 解析性能建模

**作者**：Ziwen Wang、Qi Luo、Kunlin Li、Changxi Liu（通讯作者）、Dongsheng Wang（清华大学）、Yun Chen（通讯作者）。主体单位为香港科技大学（广州）。

**原文**：arXiv:2611.13762v1 [cs.AR]，2026-11-10

## 摘要

GPU 已成为 AI 与科学计算等众多领域不可或缺的算力来源。随着 GPU 日趋复杂，硬件配置的设计空间越来越大，而周期级模拟器的速度远远跟不上探索的需要。解析模型能让这种探索快得多，但现有 GPU 解析模型在跨硬件配置预测性能时精度不足，原因在于它们会在目标配置上重新估计或按比例缩放一个 warp 的每一次停顿。

我们观察到：**固定延迟停顿在不同配置下保持不变，而排队停顿随各硬件单元承受的压力而变化**。基于这一观察，我们提出 ForeSight —— 一个排队式解析模型：它复用 GPU 硬件上实测的固定延迟停顿，并按每个硬件单元的压力重算其排队停顿。为了给 ForeSight 提供每个硬件单元的计数器值，我们构建了 UnitSight —— 一个把这些值恢复出来的剖析器，而 NVIDIA 官方剖析器通过跨单元聚合把这些值隐藏了。

在九张 NVIDIA GPU 的硬件配置上评测，ForeSight 预测内核执行时间的平均绝对百分比误差（MAPE）为 8.3%，最佳基线为 14.1%。ForeSight 对 vLLM 上 LLM 推理端到端执行时间的预测 MAPE 为 2.0%。它比周期级模拟器 Accel-Sim 快 49×，也快于 GCoM 这类区间式模型。借助 ForeSight，我们探索了由 H20 派生出的配置用于 LLM 推理，找到一个性能/成本为 H20 的 1.78× 的配置。

## 1. 引言

GPU 已成为 AI 与科学计算的算力主力，承担着从训练大模型到为海量用户提供推理服务的各类任务。这些负载对硬件资源的要求各不相同：例如训练和预填充（prefill）是计算受限的，而解码（decode）是访存带宽受限的。为满足这些不同需求，厂商会从同一套微架构派生出多款 GPU。这些 GPU 共享相同的流多处理器（SM）设计，但在硬件配置上不同：SM 的数量、L2 缓存与 DRAM 的容量和带宽，以及时钟频率。因此，体系结构设计者必须预测负载在许多候选硬件配置上的性能，以便为每款 GPU 选定配置，这一过程称为**设计空间探索（DSE）**。

周期级模拟器 [12, 18] 是 DSE 中最常用的预测工具。它们对 GPU 的每个硬件单元做细粒度建模，并逐周期模拟这些单元的行为与交互。模拟器能够评估任意硬件配置，但速度极慢。为了更快地预测，研究者提出了性能模型，包括数据驱动方法 [15, 39] 与解析模型 [9, 32, 14, 2, 33]。这些方法不再逐周期模拟硬件行为，而是直接估计负载的执行时间。数据驱动方法在多张 GPU 上测得的执行时间上训练机器学习模型，以学习负载特征与硬件配置同执行时间之间的关系，但这类模型对训练分布之外的负载和 GPU 泛化很差。解析模型则用数学公式刻画 GPU 执行的一阶因素。其中，**区间式解析模型** [9, 32, 14, 2, 3] 把一个代表性 warp 的执行时间算作它在目标配置上的发射周期与停顿周期之和，再估计并发的 warp 如何互相隐藏停顿、如何竞争硬件单元；**缩放式解析模型** [37, 21] 先在 GPU 硬件上测出负载执行时间，再按带宽、频率等参数的比例缩放到目标硬件配置。

然而我们观察到：**硬件配置变化时，warp 的停顿并非全都改变**。固定延迟停顿——即指令为等待流水线结果而等待固定周期数——保持不变；排队停顿——即 warp 或访存请求在繁忙硬件单元上排队——会随配置改变该单元的压力而变化。区间式解析模型用公式在目标配置上重新估计所有停顿，且访存排队停顿是由整块 GPU 的带宽推导出来的，而非由各单元的压力推导。缩放式解析模型则用同一组参数比例缩放两类停顿，因此固定延迟停顿被改变了，排队停顿也是从这些比例而非从压力推导出来的。

基于这一观察，我们提出 ForeSight —— 一个排队式解析模型。为预测工作负载在目标配置上的执行时间，ForeSight 复用 GPU 硬件上实测的固定延迟停顿，并重算排队停顿。由于各硬件单元的压力可以不同，ForeSight 为每个单元单独计算排队停顿。然而，现有剖析器（NCU [24] 与 CUPTI [23]）无法提供每个单元的压力，因为它们只报告跨单元聚合后的值。我们发现，这些剖析器实际上**采集了每个硬件单元的计数器值，只是在报告前把它们聚合掉了**，压力信息正是在此被隐藏。基于这一发现，我们构建了 UnitSight：它在剖析器聚合之前把这些值恢复出来，交给 ForeSight 使用。

有了这些单元级的值，ForeSight 就能重放 CTA 向目标配置各 SM 的派发过程，并在重放的每一时刻求解每个 SM 各流水线、每个 L2 切片和每个 DRAM 通道上的排队。除了为 ForeSight 提供单元级值，UnitSight 本身作为一个剖析器也能帮助开发者分析内核的性能瓶颈：它的单元级值能揭示聚合指标掩盖的问题，例如 SM 之间的负载不均衡；它还允许内核用 PTX 或 SASS 指令读取性能计数器，因而开发者可以剖析内核中任意代码区间，而不只是整个内核。

为评估 ForeSight 在 DSE 中的精度，我们通过改变 SM 数量、SM 频率和访存资源，在九张 NVIDIA GPU 上构造了多样的硬件配置，并把它的预测与这些 GPU 上的真实执行时间做比较。ForeSight 预测执行时间的 MAPE 为 8.3%，最佳基线为 14.1%。对 vLLM 上 Llama-3.1-8B 的端到端推理，ForeSight 预测总执行时间的 MAPE 为 2.0%，而基线在 14.3% 到 137% 之间。ForeSight 比周期级模拟器 Accel-Sim 快 49×，比区间式模型 GCoM 和 AMALI 分别快 1.6× 和 4.2×。最后，作为一个案例研究，我们用 ForeSight 预测由 H20 派生配置上的 LLM 推理，找到一个性能/成本为 H20 的 1.78× 的配置。

本文的贡献如下：

- 我们刻画了 warp 的停顿如何随硬件配置变化，发现固定延迟停顿保持不变，而排队停顿随每个硬件单元的压力而变化。
- 我们构建了 UnitSight：自 Turing 以来第一个能恢复每个硬件单元计数器值的 NVIDIA GPU 剖析器，而 NVIDIA 官方剖析器通过跨单元聚合把这些值隐藏了。
- 我们提出 ForeSight：一个快速且准确的排队式解析模型，通过复用 GPU 硬件上实测的固定延迟停顿、并重算每个硬件单元的排队停顿，来预测跨硬件配置的 GPU 性能。
- 我们在九张 NVIDIA GPU 的硬件配置上评测 ForeSight，它对内核与端到端 LLM 推理时间的预测 MAPE 分别为 8.3% 与 2.0%；它比 Accel-Sim 快 49×，也快于区间式模型。在一个 DSE 案例研究中，它找到了一个 H20 派生配置，其性能/成本为 H20 的 1.78×。

## 2. 背景与动机

### 2.1 GPU 体系结构与剖析

GPU 的计算资源按层次组织为图形处理集群（GPC）、流多处理器（SM）与 SM 子分区（SMSP）。一个内核被划分为若干协作线程数组（CTA）派发到 SM 上，而 warp（线程束）是每个 SMSP 内部的基本调度单位。每个 SMSP 包含一个 warp 调度器和多条执行流水线，例如 ALU、FMA 与张量流水线。每个周期，warp 调度器选出一个就绪的 warp 并向某条流水线发射一条指令。当 warp 调度器无法从某个 warp 发射指令时，该 warp 就停顿，例如在等待前一条指令的操作数、或等待访存数据时。一次访存请求首先访问每个 SM 私有的 L1 缓存，它同时充当数据缓存与共享内存。L1 未命中的请求经由片上交叉开关到达由多个 L2 切片组成的 L2 缓存；L2 未命中的请求继续前往由多个 DRAM 通道组成的片外 DRAM。每个请求都被送到其地址映射到的那一个 L2 切片和 DRAM 通道。

我们把 warp 调度器、流水线、L1 缓存、L2 切片和 DRAM 通道统称为**硬件单元**。每个硬件单元都有性能监控（PM）计数器，记录指令数、请求数、停顿周期等事件。NVIDIA 的剖析器 Nsight Compute（NCU）[24] 与 CUPTI [23] 配置这些计数器，并计算出用户指定的指标；每个指标会把同类所有单元的计数聚合起来，例如求和或求平均。

### 2.2 动机

现有解析模型在硬件配置改变时会失准。我们借助 green contexts [22] 把 LLM 推理与微基准中的 50 个内核限制到 H100 PCIe GPU 的较少 SM 上运行。在拥有全部 114 个 SM 时，缩放式模型 Habitat [37] 预测这些内核执行时间的 MAPE 为 1.1%，但在 16 个 SM 时 MAPE 达到 42%；区间式模型 GCoM [14] 的 MAPE 则从 43% 升到 82%。为弄清原因，我们考察这些内核的停顿如何随配置变化。

![H100 PCIe 上的停顿、SM 忙时间与 L2 请求](imgs/arxiv-2611-13762/fig_motiv.svg)

> **图 1.** H100 PCIe 上的停顿、SM 忙时间与 L2 请求。

![UnitSight 总览](imgs/arxiv-2611-13762/fig_unitsight.svg)

> **图 2.** UnitSight 总览。CUPTI 的剖析流程以黑色表示，UnitSight 替换掉的部分以红色表示。右侧面板展示 CounterData 的布局。

这些停顿有两个来源：流水线的固定延迟，以及硬件单元上的排队。**固定延迟停顿**发生在一条依赖指令为等待前一条指令在流水线中完成而等待固定周期数时，因此它不随配置变化。**排队停顿**发生在到达某个硬件单元的 warp 或访存请求超过其一次可服务的数量时：warp 在 SM 内的流水线上排队，访存请求在 L2 切片和 DRAM 通道上排队。配置改变时，使用每个硬件单元的 warp 数与请求数都会改变，排队停顿随之改变。我们在 SiLU 内核上验证了这一区分：用 114 个和 16 个 SM 分别测量它的每指令停顿周期。固定延迟停顿几乎不变（每指令 3.5 到 3.7 周期），而访存排队停顿从每指令 11.8 周期降到 3.8 周期（图 1a）。

区间式模型用公式和延迟表在目标配置上推导这两类停顿，于是这些估计的误差直接进入预测。例如在上述实验中，GCoM 预测 16 个 SM 下 SiLU 内核耗时 0.89 ms，而该内核实际耗时 0.41 ms。缩放式模型则把实测时间乘以一个由硬件比例构成的单一因子，于是固定延迟停顿与排队停顿被一起缩放，而不是保持不变；排队停顿也不是从新的压力重算的。在同一实验中，Habitat 预测 16 个 SM 下 SiLU 内核耗时 0.27 ms，比实测的 0.41 ms 低 34%。

此外，每个硬件单元上的排队随该单元承受的压力增长，而这一压力既可以在单元之间不同，也可以随配置改变。**在 SM 之间**，当一个内核的 CTA 无法均匀派发到各 SM 时，压力就会出现差异：有些 SM 拿到更多 CTA、承担更多工作，而这一不均衡会随 SM 数量改变。**在 L2 切片与 DRAM 通道之间**，当一个工作负载的请求被地址哈希不均匀地映射到这些单元时，压力就会出现差异，这发生在请求落在很小的地址区间时。另外，某些 GPU 上 L2 切片与 DRAM 通道被划分为两个分区，每个 SM 只向自己分区的切片发送请求 [17]；当两个分区中活跃 SM 数量不同时，两边的切片受到的压力就不同，DRAM 通道也可能如此。

我们用 green contexts 在 H100 PCIe 上给两个内核分配不同的 SM 来验证这一点。Llama-3.1-8B 中 QKV 投影的 FP8 GEMM 内核总是启动 114 个 CTA。在 64 个 SM 时，这些 CTA 无法均匀派发，50 个 SM 的忙碌时间是其余 14 个的 1.8×（图 1b）。类似地，SiLU 内核在 40 个 SM 下运行时（两个分区分别有 8 个和 32 个 SM），40 个 L2 切片收到的请求是另外 40 个的 3.98×（图 1c）。因此，同一个工作负载在不同配置下可以给各个硬件单元施加非常不同的压力，排队停顿必须按每个单元重算，而不能依据整块 GPU 的总量。

> **观察：** 当硬件配置改变时，固定延迟停顿保持不变、可以直接复用；而排队停顿会改变，必须按每个硬件单元的压力重算。

ForeSight（第 4 节）正是建立在这一观察之上，按每个硬件单元的压力重算其排队停顿。然而，NVIDIA 的剖析器 NCU 与 CUPTI 只报告跨单元聚合的指标，因此我们首先需要一种能读到单元级计数器值的手段——这就是 UnitSight（第 3 节）。

## 3. UnitSight

本节介绍 UnitSight。3.1 节分析 CUPTI 的剖析流程与 CounterData 的布局，3.2 节给出 UnitSight 的设计及其内核内 PM 读取模式，3.3 节验证其单元级数值，3.4 节用一个案例展示它如何诊断真实的 LLM 内核。

### 3.1 CUPTI 剖析流程与 CounterData

在硬件层面，NVIDIA GPU 按单元跟踪性能：每个 SM、每个 L2 切片、每个 DRAM 通道都有各自的 PM 计数器，连接到 GPU 的 PM 系统（图 2 中栏）。在剖析器层面，在 Volta 及更早的 GPU 上，NVIDIA 早期的剖析器 nvprof 与 CUPTI 早期的 Event API 会报告每个单元 PM 计数器的值 [26, 23]。然而自 Turing 起，它们不再支持计数器采集，被新剖析器 NCU 与 CUPTI 新的 Profiling API 取代。NCU 与 Profiling API 只报告这些单元级值的**聚合**：跨所有 SM、所有 L2 切片或所有 DRAM 通道的和、平均、最大或最小。

为理解这一缺口，我们研究了 CUPTI 的剖析流程（图 2 左栏）。首先，用户指定要剖析的指标，闭源库 NVPerf 把它们解析成**原始计数器**（raw counter），即 PM 计数器所统计的硬件事件（Resolve）。NVPerf 据此构建 **config image** —— 一份为每个 PM 计数器指派一个原始计数器的配置（Config），并交给 CUPTI（①）。CUPTI 随后通过 CUDA 驱动把这份 config image 写入 GPU 的 PM 系统（②），PM 系统把每个单元的每个 PM 计数器设置为指派的原始计数器。计数器配置好后，应用通过 CUDA 驱动启动内核到 SM 上（③），执行期间每个单元的 PM 计数器记录事件。内核结束后，PM 系统把得到的计数器值读回 CPU 内存中的缓冲区 CounterData（④）。最后，NVPerf 的 Evaluator 从 CounterData 计算出用户请求的指标并返回（⑤）。

我们发现，读回之后的 CounterData **确实包含每个单元的计数器值**，但 NVPerf 的 Evaluator 在返回指标时把这些值聚合掉了，从而隐藏了每个单元的值。NCU 使用同一个 NVPerf 库计算指标，因此也只报告聚合值。

我们分析了 CounterData 的布局（图 2 右栏）：它由一个头部，以及每个被剖析内核一段（segment）组成，每段中每个原始计数器一块（block）。头部保存 CounterData 的格式版本（version）、NVPerf 解析出的原始计数器数目（#raw counters）、计数器表，以及各段的偏移（segment offsets）。计数器表的每一行用一个 64 位哈希描述一个原始计数器（counter hash），并给出该计数器块在段内的偏移（offset），以及块中预留的单元级记录数（max records）。块以一个块头开始，其中保存有数据的记录数（count）与其值之和（sum），随后是预留的记录。每条记录有一个标志位表示是否持有数据（valid），以及一个单元（unit）的计数器值（value）。然而 value 字段并不直接存放计数器值。我们发现，一个单元的计数器值等于该单元 value 字段内容在 CUPTI 剖析前初始化 CounterData 之后、以及读回之后两个时刻的**异或**；count、sum 与 valid 字段同样通过异或计算。

有了这一布局，我们就能读取每个内核中每个原始计数器在每个单元上的值。要读取内核 k 中单元 i 上的原始计数器 B，我们先由头部中的段偏移定位内核 k 的段，按 counter hash 在计数器表中找到 B 所在的行，顺着它的 offset（577）走到该段中 B 的块，然后把单元 i 的记录在初始化后与读回后的 value 字段做异或。

### 3.2 UnitSight 设计

基于这些发现，我们构建了 UnitSight —— 自 Turing 以来第一个基于硬件计数器、能够逐个剖析每个硬件单元的 NVIDIA GPU 剖析器。如图 2 红色部分所示，UnitSight 保留 CUPTI 的计数器采集（②–④），但把 NVPerf 的 Resolve 替换为一张把指标映射到原始计数器的**目录**（Catalog，①），并把 NVPerf 的 Evaluator 替换为一个直接从 CounterData 读取单元级值的**解码器**（Decoder，⑤）。除图 2 中的流程之外，UnitSight 还能在内核内部读取某个 SM 的 PM 计数器，以获得一段代码区间的计数器值——这是 CUPTI 与 NCU 都不具备的能力。

在 CUPTI 中，用户只能指定指标，由 NVPerf 的 Resolve 决定配置哪些原始计数器。为了让用户直接配置原始计数器，UnitSight 构建了 Catalog。Catalog 是一张表，列出某款 GPU 芯片的全部原始计数器，以及每个指标用到的原始计数器；我们为 UnitSight 支持的每一款芯片各建一份。例如 H100 的 Catalog 覆盖 2,785 个原始计数器和约 236,000 个指标。用户从 Catalog 中选取原始计数器，Catalog 把它们交给 NVPerf 的 Config 构建 config image。用户也可以像在 CUPTI 中那样指定指标，此时 Catalog 先把每个指标转换为其原始计数器，再交给 Config。

随后 UnitSight 像往常一样用 CUPTI 剖析内核：CUPTI 把 config image 写入 GPU 的 PM 系统，应用启动内核，PM 系统把计数器值读回 CounterData。UnitSight 不经过 NVPerf 的 Evaluator，而是把 CounterData 交给 Decoder，由后者用 3.1 节所述方法提取每个内核中每个原始计数器在每个单元上的值。要把这些值变成用户指定的指标，Decoder 需要每个指标由其原始计数器计算的表达式，我们称之为该指标的**公式**（formula）。例如 L2 切片命中率指标 `lts__t_sector_hit_rate.pct` 的公式是 100 × N_hit / N_all，其中 N_hit 与 N_all 分别是该切片中命中扇区与全部访问扇区的原始计数器。我们通过向 CounterData 填入测试值、并拟合 NVPerf 的 Evaluator 算出的指标，得到每个指标的公式，存入 Catalog。Decoder 随后套用 Catalog 中的公式，从每个单元的原始计数器算出该单元的指标。相比之下，CUPTI 与 NCU 只报告聚合值。

与 CUPTI、NCU 一样，UnitSight 提供两种剖析模式：**区间剖析**（range profiling）与 **PM 采样**（PM sampling）。区间剖析在一个区间内累积计数器值，每个区间给一个值；默认每个内核是一个区间，用户也可以把包含若干内核的一段时间标记为一个区间。PM 采样在执行期间以固定时间间隔读取 PM 计数器，得到一组时间序列值，因而内核内部的变化变得可见。有了 Catalog 与 Decoder，UnitSight 对每个区间、每个采样给出每个单元一个值。

除这两种模式外，UnitSight 还允许内核在执行期间读取自己所在 SM 的 PM 计数器，我们称之为**内核内 PM 读取**（in-kernel PM reading）。它是基于插桩的剖析与基于硬件计数器的剖析的结合。我们发现 NVIDIA GPU 的虚拟汇编语言 PTX 与原生汇编语言 SASS 都为 PM 计数器提供专用寄存器（PTX 中是 `%pm0`–`%pm7`，SASS 中是 `SR_PM0`–`SR_PM7`），并且这些寄存器统计的是通过 Config 配置的原始计数器。由于 UnitSight 允许用户直接配置原始计数器，用户就能决定每个寄存器统计哪个原始计数器。我们进一步观察到，PM0–PM3 只接受 SMSP 级原始计数器，warp 读 PM0–PM3 得到的是它所在 SMSP 的值；PM4–PM7 只接受 SM 级原始计数器，warp 读 PM4–PM7 得到的是整个 SM 的值。图 3 展示了在 SASS 中读 PM 寄存器来剖析内核某段代码区间的例子：内核在代码区间前后各用 `CS2R` 指令读一次 `SR_PM4`，两者之差就是该区间内 PM4 所配原始计数器在这个 SM 上的值。借助内核内 PM 读取，UnitSight 能把内核的瓶颈定位到具体代码区间，并用该区间的硬件计数器解释它——这是其他剖析模式与插桩都做不到的。例如 3.4 节就用这一模式定位了 FlashAttention-3 解码的瓶颈。

![内核内 PM 读取](imgs/arxiv-2611-13762/fig_inkernel.svg)

> **图 3.** 内核内 PM 读取。内核在一段代码区间前后读取 `SR_PM4`。每个 SMSP 都有自己的 PM0–PM3，而 SM 共享 PM4–PM7。

![ForeSight 总览](imgs/arxiv-2611-13762/fig_foresight.svg)

> **图 4.** ForeSight 总览。ForeSight 在 𝒞₀ 上剖析内核一次，在 𝒞₁ 上重放它的 CTA，并在每个时刻求解模型。右侧面板放大了某一时刻 t*。

### 3.3 验证单元级数值

为验证 UnitSight 单元级数值的正确性，我们计算它们的和、平均、最大、最小值，并与 CUPTI 在同一个 CounterData 上的结果比较。在 H20 上，我们核对了约 44,000 个 SM 与 SMSP 指标、约 29,000 个 L1 缓存指标，以及 L2 切片、DRAM 通道等单元的指标。全部完全相等。

接下来，我们检查每个值是否属于正确的单元。我们构造测试内核来设定各单元的活动量，并把 UnitSight 的单元级值与这一活动量比较。对 SM，测试内核让不同 SM 的活跃周期数不同；每个 CTA 用 `%smid` 记录自己所在的 SM，用 `clock64` 记录自己的周期数。与这些记录相比，UnitSight 给出的每 SM 活跃周期中位误差为 0.0%，最大误差为 0.2%。这一微小偏差在预期之内，因为内核内的时钟读取与 PM 计数器覆盖的周期略有差异。对 L2 切片，测试内核利用 H20 的 L2 地址哈希只访问某一个切片的缓存行，并对每个切片重复该实验。每一次运行中，UnitSight 统计到目标切片上至少 99.99% 的 L2 扇区，其他切片上几乎没有。

### 3.4 案例研究：FlashAttention-3 解码

为展示 UnitSight 如何诊断真实的 LLM 内核，我们剖析了 vLLM 的 FlashAttention-3（FA3）解码内核。FA3 是常驻内核（persistent kernel）：每个 SM 运行一个 CTA，其中生产者 warpgroup 负责加载 K 和 V，消费者 warpgroup 负责执行 MMA。对批大小为 16、上下文长度为 8,192 的 Llama-3.1-8B 形状，该内核在 H20 上耗时 359 μs。

首先，区间剖析的每 SM 值显示：50 个 SM 执行的指令数约为其余 28 个 SM 的两倍。这是因为该内核有 128 个 tile 要分给 78 个 SM，于是 50 个 SM 处理两个 tile，其余 28 个只处理一个。因此我们把每条序列的 KV 切成三份，使 tile 在 SM 间均衡。这让内核快了 11%，运行时间从 359 μs 降到 319 μs。

其次，我们应用内核内 PM 读取。对每个 KV 块，生产者与消费者在各自每一步的开始和结束读取 PM 寄存器与时钟。消费者只有 6% 的时间在等待数据，而生产者超过一半的时间在等待消费者释放缓冲槽位。因此瓶颈在消费者的计算。PM 寄存器进一步显示，在消费者的计算步骤中张量核达到 H20 BF16 峰值的约 88%，说明限制消费者的是张量核。既然受限的是张量核，我们改用 FP8 而非 BF16 来跑注意力——张量核算 FP8 的速度是 BF16 的两倍。这把运行时间从 359 μs 降到 223 μs，减少 38%。

作为对照，我们也用 NCU 剖析了该内核。NCU 对所有 SM 上所有 warp 的停顿取平均，把生产者与消费者混在一起。它的性能诊断把访存延迟和占用率列为最主要的优化机会，而实际瓶颈是张量核。按这一诊断，我们从访存侧优化、增大了 KV 页大小，但运行时间没有改善（362–364 μs）。UnitSight 之所以能找到真正的瓶颈，是因为内核内 PM 读取分别测量了生产者和消费者的每一步。

## 4. ForeSight

本节介绍 ForeSight —— 一个用于 GPU 性能预测的排队式解析模型。基于在原 GPU 𝒞₀ 上对内核的一次剖析（4.1 节，①），ForeSight 预测它在目标配置 𝒞₁ 上的执行时间（图 4）。它在 𝒞₁ 上重放内核的 CTA（4.2 节，②）；在重放的每个时刻，它求解一个排队模型：复用 𝒞₀ 上实测的固定延迟停顿，同时重算 𝒞₁ 上每个硬件单元的排队（4.3 节，③）。4.4 节列出目标配置的可配置参数。

### 4.1 在 𝒞₀ 上剖析

ForeSight 先用三个工具在 𝒞₀ 上剖析内核：UnitSight、NCU 的 SASS 分析与 NVBit（图 4，①）。ForeSight 用这次剖析来预测内核在**每一个**目标配置 𝒞₁ 上的执行时间，无需再次剖析该内核。

在这次剖析中，UnitSight 给出每个 SM、每个 L2 切片、每个 DRAM 通道的计数器值。然而 𝒞₁ 的单元可能与 𝒞₀ 不同，这些值不能直接用在 𝒞₁ 上。对 SM 而言，𝒞₁ 运行相同的 CTA，但 SM 数量可能不同，这会改变每个 SM 分到多少 CTA，进而改变它执行的指令数及其计数器值。因此 ForeSight 把 𝒞₀ 上所有 SM 的计数器值相加，除以这些 SM 执行的总指令数，得到每指令平均值，并对 𝒞₁ 的每个 SM 使用这些平均值。对切片与通道而言，各 SM 发出的请求相同，但这些单元在 𝒞₁ 上的数量可能不同，各单元收到的请求也就不同。因此 ForeSight 把 𝒞₀ 上每个切片、每个通道的计数器值除以各 SM 发出的请求总数，得到一次请求到达每个单元的平均次数。在具有两个 L2 分区的 GPU 上，ForeSight 按分区分别对切片求平均，因为每个 SM 只向自己分区的切片发送请求（2.2 节）。

UnitSight 的区间剖析把上述值在整个内核上累积。然而内核在不同时间执行代码的不同部分，因此 ForeSight 用静态分析把内核划分为更小的 SASS 代码区间，称为**阶段**（phase；图 4 中的 phase 0 与 phase 1，②）。每当所有 warp 都要同步的 CTA 屏障之后开启一个新阶段；每个最外层循环的前后也是阶段边界，因为循环重复同一段代码，自然构成一个阶段。为把这些值分摊到各阶段，ForeSight 用 NCU 的 Source Counters 段（NCU SASS）剖析内核：对每条 SASS 指令，NCU SASS 报告它执行了多少次、发出了多少访存请求；ForeSight 再按各阶段的执行次数与请求数按比例拆分这些值。静态 SASS 分析还给出每条指令在哪条流水线上执行，以及指令之间的依赖关系。

在 𝒞₁ 上，当 L2 容量改变、或一起运行的 SM 集合不同时，同样的访存请求在 L1 与 L2 中的命中情况会改变，从而改变 L2 切片与 DRAM 通道的计数器值。为估计这一变化，ForeSight 用 NVBit 对内核插桩，记录每个 warp 访问的内存地址（图 4，①）。ForeSight 依据这些地址，用重用距离在 𝒞₀ 与 𝒞₁ 上分别模拟 L1 与 L2 缓存，再把模拟出的变化施加到 UnitSight 测得的计数器值上。对 warp 特化内核（4.3 节），NVBit 还按执行顺序记录每个 warp 的指令及其同步指令，ForeSight 用这份记录模拟 warp 之间的同步。

### 4.2 调度重放

在 𝒞₁ 上，每个 SM 分到的 CTA 可能与 𝒞₀ 不同（4.1 节），而内核的执行时间取决于每个 SM 分到哪些 CTA、以及何时运行它们。因此 ForeSight 通过模拟 GPU 的块调度器、把内核的 CTA 派发到各 SM，来重放内核在 𝒞₁ 上的执行（图 4，②）。与硬件一样，块调度器按索引顺序派发 CTA，把每一个分给当前常驻 CTA 数最少的 SM。每个 SM 至多容纳占用率允许的 CTA 数；当一个 CTA 结束时，索引顺序中的下一个 CTA 接替它的位置。

一个 CTA 的执行时间取决于它的工作量与它每周期执行的指令数（IPC）。工作量 W 对每个 CTA 都相同：等于 𝒞₀ 上所有 SM 执行的总指令数（4.1 节）除以 CTA 数。CTA 的 IPC 取决于它与它同住一个 SM 的 CTA，以及它们所处的阶段：这些 CTA 共享该 SM 的流水线与访存通路，而一个 CTA 对它们的使用强度取决于它所在的阶段。因此这些 IPC 只在某个 CTA 启动、结束或进入下一阶段时才改变。我们把这样的时刻称为一个**事件**（event；图 4 中的虚线）。每个事件处，ForeSight 用 4.3 节的模型计算每个 CTA 的 IPC（图 4 中的 t*）。由这些 IPC，ForeSight 求出每个 SM 上每个 CTA 完成当前阶段的时刻，其中最早的时刻就是下一个事件，ForeSight 把所有 CTA 推进到该时刻。重放如此继续，直到最后一个 CTA 结束。内核的执行时间就是这个时刻加上固定的启动开销。

在这一重放中，同时在一个 SM 上启动的 CTA 工作量和 IPC 都相同，因此它们总是同时进入每个阶段、同时结束。但在真实 GPU 上，每次访存的延迟随缓存命中与排队情况变化，这些 CTA 进入阶段和结束的时刻并不相同。为刻画这种差异，ForeSight 在重放前让 CTA 的工作量服从正态分布：均值为 W，标准差为 c_v·W，其中 c_v 是 CTA 执行时间的变异系数，即其标准差与均值之比。当 𝒞₀ 上每个 SM 只运行一个 CTA 时，每个 SM 的执行时间就是其 CTA 的执行时间，ForeSight 于是直接把 c_v 取为 UnitSight 测得的各 SM 每指令周期数的变异系数。当每个 SM 运行多个 CTA 时，SM 的执行时间不再等于单个 CTA 的执行时间，ForeSight 改为从访存延迟的变化中估计 c_v：

    c_v = √(V_w · n · σ²) / T                          (1)

其中分子是一个 CTA 执行时间的标准差，T 是其均值，由 4.3 节的模型计算。一个 warp 会等 L2 或 DRAM 的数据 n 次（由 4.1 节的 SASS 分析得到），每次等待的访存延迟方差为 σ²（同样由 4.3 节的模型计算）。因此一个 warp 的执行时间方差为 n·σ²。一个 CTA 以其 w 个 warp 中最慢的那个结束，所以该方差要乘以 V_w，即 w 个标准正态变量最大值的方差。

### 4.3 求解单个时刻

**SM 模型。** 在每个事件 t*，ForeSight 计算每个 SM 上每个 CTA 的 IPC（图 4，③）。CTA 的 IPC 是其各 warp 的 IPC 之和，因为 warp 调度器把它们的指令交错执行。一个 warp 的 IPC 为 1/τ，其中**发射间隔** τ 是从发射一条指令到发射下一条指令的平均周期数。ForeSight 按 warp 停顿的原因分解发射间隔：

    τ = d^fix + d^SFU + Σ_k τ_k + b + m               (2)

**固定延迟停顿** d^fix 涵盖周期数固定的停顿，例如等待某条流水线的结果、等待共享内存访问的结果、或等待分支目标。如 2.2 节所示，它在 𝒞₁ 上不变，ForeSight 直接把它从 𝒞₀ 搬过来：d^fix 等于 UnitSight 给出的这些停顿原因的周期数，按 4.1 节的方式取每指令平均值。**SFU 停顿** d^SFU 同样是固定延迟停顿，在 𝒞₁ 上不变，它是等待 SFU 结果的停顿。然而 UnitSight 没有针对 SFU 停顿的计数器，因此 ForeSight 单独计算 d^SFU，而不把它并入 d^fix：借助 SASS 分析，ForeSight 找出每条 SFU 指令及其依赖它的指令，d^SFU 等于用微基准测得的 SFU 延迟，减去两者之间其他指令所占的周期数。

由于 warp 共享 warp 调度器、流水线和 L1 缓存，它们会在这些单元上排队。在单元 k 上，warp 排队所花的周期构成 **SM 排队停顿** τ_k（式 (2) 中的 Σ_k τ_k），它取决于该单元的**处理时间**与**队列长度**。处理时间是某单元平均每条指令花费的周期数，只取决于指令与该单元本身，与 SM 上常驻的 warp 无关。warp 调度器每周期发射一条指令，因此其处理时间恒为一个周期。对流水线与 L1 缓存，处理指令所花的周期来自 UnitSight 的计数器值，按 4.1 节取每指令平均值；由于 UnitSight 没有 SFU 的这类计数器，ForeSight 改用 SFU 指令数乘以用微基准测得的、SFU 处理一条指令所需的周期数。与此相对，单元的队列长度是在该单元等待的平均 warp 数，随 SM 上常驻的 warp 变化，因此 ForeSight 在 𝒞₁ 上重算 τ_k。发射间隔 τ 也会影响队列长度：τ 越短，每个 warp 越频繁到达该单元，队列越长。然而 τ 本身又包含 τ_k（式 (2)），于是队列长度与 τ_k 相互依赖，ForeSight 用**均值分析（MVA）**[28] 联合求解。MVA 是排队论的标准方法：对固定数量的 warp 共享一组单元的情形，它算出每个单元的平均队列长度与排队时间 τ_k。MVA 从初始队列长度出发，每轮迭代由各单元的队列长度与处理时间算出 τ_k，进而得到 τ 与共享这些单元的 warp 的总 IPC；把总 IPC 乘以 τ_k 得到新的队列长度，如此迭代直到收敛。ForeSight 在每个 SMSP 上分别运行 MVA，得到各阶段 warp 的 IPC，它们相加即为每个 CTA 的 IPC。

**屏障停顿** b（式 (2) 中的 b）是 warp 在 CTA 屏障处等待同 CTA 其他 warp 到达的周期数。一个 CTA 的各 warp 到达屏障的时刻不同，原因有两个：两道屏障之间各 warp 执行的指令数可能不同，且它们访存的延迟各不相同。这些到达时间的差异在 𝒞₁ 上随每指令周期数与访存请求的排队而变化，因此 ForeSight 重算 b。ForeSight 把每个 warp i 在两道屏障之间的执行时间 T_i 视为正态分布，其方差来自上述两个原因。屏障停顿等于期望的最长执行时间超出均值的部分，按每指令平均：

    b = β · (E[max_{1≤i≤w} T_i] − E[T_i])              (3)

其中 β 是每指令的屏障数，w 是一个 CTA 的 warp 数。

**访存排队停顿** m（式 (2) 中的 m）是等待 L2 或 DRAM 数据的停顿。它取决于访存延迟 R，即一个请求从 SM 出发的平均往返时间，而 R 随所有 SM 的流量变化。因此 ForeSight 在 𝒞₁ 上重算 m，所用的 R 来自下文访存模型。发出访存指令后，一个 warp 会继续执行不依赖该指令的后续指令（ForeSight 通过 SASS 分析找出这些指令）；访存排队停顿等于 R 减去该 warp 执行这些指令所花的周期数。

**访存模型。** 访存模型为每个 SM 计算访存延迟 R。一个请求离开某 SM 的 L1 缓存，经交叉开关到达某个 L2 切片，若在 L2 未命中则继续到达某个 DRAM 通道（图 4，③）。SM s 的访存延迟为

    R_s = L_{0,s} + Σ_k v_{s,k} · q_k                   (4)

其中 L_{0,s} 是 SM s 在无排队时的延迟，v_{s,k} 是 SM s 的一个请求到达访存单元 k 的平均次数，q_k 是一个请求在单元 k 上排队的平均周期数。L_{0,s} 由 ForeSight 用微基准测量。v_{s,k} 由 UnitSight 的计数器值得到，并在 𝒞₁ 上按重用距离模拟出的请求数变化做调整（4.1 节）。排队延迟 q_k 随单元 k 每周期收到的请求数增长，微基准测出了 L2 切片与 DRAM 通道上这一排队延迟随每周期请求数变化的函数。单元 k 每周期收到 Σ_s v_{s,k}·λ_s 个请求，其中 λ_s 是 SM s 每周期发出的请求数，因此 ForeSight 在该函数上取 Σ_s v_{s,k}·λ_s 处的值作为 q_k。访存模型还计算访存延迟的方差 σ²，它来自各请求读取路径的不同以及排队延迟的波动。屏障停顿（式 (3)）与 4.2 节中的 c_v（式 (1)）都使用这一方差。

**耦合两个模型。** 两个模型互相依赖：SM 模型需要 R，而访存模型需要 λ_s，后者由 SM 模型算出的 IPC 与每指令请求数决定。因此 ForeSight 用不动点法 [5] 把两个模型一起求解：从上一事件解出的 R 出发，SM 模型算出每个 CTA 的 IPC 以给出 λ_s，访存模型再算出新的 R；迭代重复，直到新的 R 与出发时的 R 相等。每次迭代中，ForeSight 用牛顿法 [11] 选择下一个 R：由新的 R 对 R 的导数，估计出使新的 R 等于出发值时的 R。

![warp 特化 CTA 的事件模拟](imgs/arxiv-2611-13762/fig_ws.svg)

> **图 5.** warp 特化 CTA 的事件模拟。

**warp 特化内核。** Hopper 等较新的 GPU 在张量核上提供 TMA 引擎与异步 MMA 指令，使内核可以采用 **warp 特化**：一个 CTA 的各 warp 执行不同指令，并通过共享内存中的屏障同步（图 5）。为支持这类内核，ForeSight 在 𝒞₀ 上用 NVBit 记录每个 warp 执行的指令以及 warp 之间的同步关系，这两者都不随配置变化（4.1 节）。随后 ForeSight 按时间顺序模拟 𝒞₁ 上一个 CTA 内的各 warp，计算每个 warp 在两次同步之间的执行时间，以及每次同步的时刻。

warp 特化内核使用两类指令，它们的依赖强制方式不同。普通指令的依赖由硬件自动强制：任何用到尚未就绪结果的指令都会被停顿；**显式同步**则强制对异步指令（TMA 引擎上的 TMA 拷贝指令、张量核上的异步 MMA 指令）的依赖，因此 warp 只在同步点才为异步指令停顿。于是，一个 warp 在两次同步之间的执行时间只取决于它的普通指令。对这些普通指令，ForeSight 保留它们在 𝒞₀ 上测得的执行时间，只用 𝒞₁ 上的访存延迟 R 重算其访存排队停顿。我们发现 warp 特化内核中的普通指令在 SM 内几乎不排队（在 H20 上占 warp 执行时间的 0.9%），因此 ForeSight 不用 MVA 重算它们的 SM 排队停顿。

一次同步的时刻，是全部参与 warp 都已到达其同步指令、且它依赖的全部异步指令都已完成的那一刻。ForeSight 由各 warp 普通指令的执行时间得到它们到达同步指令的时刻；由异步指令的执行时间得到它们完成的时刻——对 MMA 指令是操作数除以张量核吞吐，对 TMA 拷贝指令是数据量除以 TMA 引擎带宽再加上访存延迟 R。由这两个时刻，ForeSight 按时间顺序算出每次同步的时刻，直到该 CTA 的所有 warp 结束。最后一个 warp 的完成时刻给出该 CTA 的执行时间，重放以此推进 CTA（图 4，②），而不是用 SM 模型给出的 IPC。

图 5 用一个示例 CTA 展示了这一模拟过程：一个生产者 warp 用 TMA 拷贝指令把数据加载到共享内存，若干消费者 warp 在张量核上对这些数据做计算，生产者只有在上一批数据被消费之后，才把下一批数据加载到同一位置。按时间顺序，ForeSight 先算出生产者普通指令的时间（黄色）。生产者在此期间发出 copy 0（橙色）。copy 0 在经过访存延迟 R 后完成（斜线），触发消费者的第一次同步（data 0 ready），消费者的停顿（粉色）随之结束。接着 ForeSight 算出消费者普通指令的时间，期间他们发出 MMA 0（绿色）。第二次同步同时依赖这些普通指令与 MMA 0；普通指令完成得更晚，因此同步发生在它们完成之时（data 0 consumed）。生产者随后恢复执行并发出 copy 1。第二轮中，MMA 1 比普通指令更晚完成，从而触发同步（MMA 1 done）。

### 4.4 可配置参数

ForeSight 允许用户从 𝒞₀ 出发修改 SM、L2 与 DRAM 的参数，得到目标配置 𝒞₁，并预测内核在 𝒞₁ 上的执行时间。对 SM，用户可以修改 SM 数量、它们在 GPC 上的分布以及 SM 时钟。在每个 SM 内部，参数包括 L1 容量、各流水线的吞吐（图 4 中的 ALU、FMA、FP64、张量、TMA 与 SFU）、SFU 的延迟，以及寄存器、共享内存、warp 等资源的限额。𝒞₁ 的 L2 可以在切片数、容量与时钟上不同于 𝒞₀；L2 命中在无排队时的延迟，以及各切片排队延迟随每周期请求数的变化关系，也可以修改。DRAM 带宽可以通过通道数与存储时钟调整；与 L2 一样，每个通道的排队延迟与一次 DRAM 访问在无排队时的延迟都可配置。

## 5. 评测

本节评测 ForeSight 在目标配置上预测内核性能与 LLM 推理端到端性能的**准确度**与**速度**。为检查这些预测，我们在真实 GPU 上构造目标配置并测量每个内核的执行时间（5.1 节）。我们用预测值相对实测值的平均绝对百分比误差（MAPE）来比较 ForeSight 与现有方法的准确度（5.2 节），最后比较它们的预测速度（5.3 节）。

### 5.1 实验设置

> **表 1.** 评测所用的 GPU。SM 数、L2 切片数与 DRAM 通道数由 UnitSight 观测得到。

| GPU | 架构 | SM | L2 容量 (MB) | L2 切片 | DRAM 类型 | DRAM 通道 | DRAM 带宽 (TB/s) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| A100 SXM | Ampere | 108 | 40 | 80 | HBM2e | 40 | 2.04 |
| RTX 6000 Ada | Ada | 142 | 96 | 48 | GDDR6 | 12 | 0.96 |
| RTX 4090 | Ada | 128 | 72 | 36 | GDDR6X | 12 | 1.01 |
| H20 | Hopper | 78 | 60 | 96 | HBM3 | 48 | 4.00 |
| H100 SXM | Hopper | 132 | 50 | 80 | HBM3 | 40 | 3.35 |
| H100 PCIe | Hopper | 114 | 50 | 80 | HBM2e | 40 | 2.00 |
| DGX Spark | Blackwell | 48 | 24 | 16 | LPDDR5x | 16 | 0.27 |
| RTX PRO 6000 | Blackwell | 188 | 128 | 64 | GDDR7 | 16 | 1.60 |
| RTX 5090 | Blackwell | 170 | 96 | 48 | GDDR7 | 16 | 1.79 |

**平台与负载。** 我们在四代架构的九张 GPU 上评测 ForeSight（表 1）。在这些 GPU 上，ForeSight 为每个目标配置预测 50 个工作负载的执行时间。其中 47 个是 vLLM [13] 在 LLM 推理中执行的算子，包括 GEMM、注意力、MoE、归一化、激活、旋转位置编码和量化，其输入形状依照 Llama-3.1（8B、70B）[19] 与 Qwen3（8B、32B、30B-A3B）[27] 模型。在 Hopper 与 Blackwell 上，vLLM 对部分注意力与 GEMM 算子选用 warp 特化内核（4.3 节）；例如在 Hopper 上，vLLM 的 24 个内核是 warp 特化的。另外三个是微基准，用来检验 ForeSight 能否准确预测以 DRAM 读写为主、或以 FP32 FMA 计算为主的内核。

**目标配置。** 为在 SM 数量及其 GPC 分布改变时评测 ForeSight，我们用 green contexts [22] 构造目标配置，它限制内核可用的 SM。对时钟变化，目标配置是把 SM 频率锁定的原 GPU。对伴随 SM 的访存侧变化，我们用 MIG 实例 [25] 作为目标配置，每个实例拥有更少的 SM、L2 切片与 DRAM 通道，以及更小的 L2。最后，为评测跨 GPU 预测，我们在一张 Ada、一张 Hopper 和一张 Blackwell GPU 上采集剖析，并用同架构的其他 GPU 作为目标配置——这些 GPU 在 SM 数、L2 容量与 DRAM 带宽上与 𝒞₀ 不同（表 1）。未做任何上述改动的原 GPU 也是一个目标配置。在某些 MIG 实例和另一张 GPU 上，vLLM 会为某个工作负载选择不同的内核或 grid，此时我们只评测内核与 grid 保持不变的工作负载。每个内核在每个目标配置上运行 30 次，取中位数作为实测执行时间。

合起来，这些配置覆盖了单卡内的 SM、时钟与访存侧变化，以及跨 GPU 的变化，且全部在真实 GPU 上完成。此前的真机评测通常只测一类变化：跨 GPU 预测 [37, 15, 39]、只改 SM 数 [16]，或只改频率 [33]。也有研究评测多类参数变化，但把模拟器结果当作真值 [14, 32, 3]。

**基线。** 我们选取三类现有方法作为基线，并按各自论文所述运行：(i) 模拟器 Accel-Sim [12]；(ii) 解析模型 DuetServe [7]、Bullet [16]、LLMCompass [38]、Habitat [37]、Wang and Chu [33]、GCoM [14]、AMALI [2]，以及一个用数据手册峰值算出的 roofline 模型 [34]；(iii) 数据驱动模型 NeuSight [15] 与 PipeWeave [39]。由于 Habitat 的 MLP 只支持 FP32 矩阵乘，而我们的负载是 BF16 或 FP8，我们只使用它的 wave 缩放。部分基线并不支持全部工作负载或目标配置：NeuSight、PipeWeave 与 LLMCompass 只支持一部分算子，Accel-Sim、GCoM 与 AMALI 不支持 Blackwell GPU，Wang and Chu 只支持频率变化。我们只在该基线支持的工作负载与目标配置上把它与 ForeSight 比较。

### 5.2 预测准确度

> **表 2.** 各基线与 ForeSight 在每张 GPU 上的 MAPE（%）。All 表示所有 GPU 合计。

| 方法 | A100 SXM | 6000 Ada | RTX 4090 | H20 | H100 SXM | H100 PCIe | DGX Spark | PRO 6000 | RTX 5090 | 合计 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Accel-Sim | 103 | 25.8 | 30.4 | 20.4 | 16.3 | 18.1 | – | – | – | 32.3 |
| DuetServe | 32.6 | 28.9 | 24.5 | 35.4 | 26.5 | 26.8 | 15.5 | 28.3 | 29.7 | 28.1 |
| Bullet | 32.7 | 45.0 | 24.3 | 35.9 | 27.0 | 27.6 | 15.1 | 28.3 | 29.9 | 29.7 |
| LLMCompass | 128 | 157 | 125 | 58.3 | 134 | 149 | 159 | 138 | 114 | 129 |
| Habitat | 14.9 | 11.4 | 9.3 | 18.6 | 16.3 | 15.6 | 9.9 | 12.0 | 13.7 | 14.1 |
| Wang & Chu | 99.9 | 95.0 | 65.4 | 45.9 | 99.3 | 93.7 | 110 | 129 | 108 | 94.0 |
| GCoM | 96.1 | 58.4 | 67.6 | 89.6 | 71.5 | 62.1 | – | – | – | 73.8 |
| AMALI | 28.5 | 44.9 | 45.2 | 56.1 | 51.2 | 49.5 | – | – | – | 47.0 |
| Roofline | 42.2 | 28.7 | 25.7 | 46.5 | 37.2 | 33.6 | 20.7 | 32.7 | 31.5 | 34.3 |
| NeuSight | 292 | 379 | 241 | 151 | 362 | 413 | 279 | 363 | 224 | 311 |
| PipeWeave | 23.1 | 29.5 | 28.8 | 51.2 | 24.4 | 30.2 | 43.8 | 26.4 | 35.9 | 31.7 |
| **ForeSight（本文）** | **10.1** | **9.0** | **10.1** | **4.7** | **7.8** | **8.0** | **5.8** | **8.3** | **11.9** | **8.3** |

**总体准确度。** 表 2 给出 ForeSight 与各基线在每张 GPU 上的 MAPE。ForeSight 的单卡 MAPE 在 H20 上最低（4.7%），在 RTX 5090 上最高（11.9%），全卡合计为 8.3%。除 RTX 4090 上的 Habitat（9.3% 对 10.1%）之外，每一个基线在每一张 GPU 上的 MAPE 都高于 ForeSight（9.9% 到 413%）。

![ForeSight 与各基线在每类目标配置上的 MAPE](imgs/arxiv-2611-13762/fig_acc.svg)

> **图 6.** ForeSight 与各基线在每类目标配置上的 MAPE。每一列是一张 GPU。各行分别改变 green contexts 下的 SM 数、SM 频率与 MIG 配置。前两行最右端的点是原 GPU。在每个配置上，色带（MIG 行中是柱）跨越其他基线 MAPE 的最低值到最高值。

**各配置上的准确度。** 图 6 给出每个目标配置上的 MAPE。在每一个目标配置上，ForeSight 的 MAPE 都低于几乎全部基线；而且在每张 GPU 上，它的 MAPE 随配置变化很小，基线的 MAPE 却变化剧烈。Habitat 是唯一在某些配置上 MAPE 低于 ForeSight 的基线：它用 wave 缩放把内核在原 GPU 上的实测执行时间缩放到目标配置，因此在靠近原 GPU 的配置上很准；但当目标配置离原 GPU 越远，它的误差就越大，在大多数配置上超过 ForeSight。ForeSight 的最差 MAPE 也远低于所有基线：它在任何目标配置上的 MAPE 都不超过 23.1%，而每个基线在各自最差的配置上都超过 43%。

**跨 SM 数量。** SM 数改变时，ForeSight 在每张 GPU 上都保持准确，而基线的误差随 SM 数剧烈变化（图 6 中的 green context 行）。我们用 green contexts 改变 SM 数：在 Hopper GPU 与 DGX Spark 上从 8 开始、步长 8，在其他 GPU 上从 16 开始、步长 16。在这些 SM 数下，ForeSight 的 MAPE 在 3.5% 到 13.6% 之间，在每张 GPU 上的波动不超过 6.2 个百分点，而所有基线的波动都更大。例如在 RTX 6000 Ada 上，从 16 个 SM 到原 GPU，AMALI 的 MAPE 从 29% 升到 59%，而 Habitat 的从 42% 降到 1.1%。

**跨 SM 频率。** SM 频率改变时，ForeSight 仍比几乎全部基线更准确，包括专门为频率变化建模的 Wang and Chu（图 6 中的 locked frequency 行）。我们用 `nvidia-smi` 把每张 GPU 的 SM 频率锁定在三个更低的档位，最低档约为默认频率的一半。例如在 H20 上，我们锁定在 900、1200 与 1500 MHz，而原 GPU 运行在 1979 MHz。在这些频率下，ForeSight 的 MAPE 在 4.4% 到 23.1% 之间，而 Wang and Chu 的在 46% 到 130% 之间。

**跨 MIG 实例。** 当访存侧随 SM 一起改变时，ForeSight 同样保持准确，而基线的误差在不同 MIG 配置之间变化剧烈（图 6 中的 MIG 行）。在支持 MIG 的五张 GPU 上，我们评测每一种实例规格（MIG 配置），例如 `1g.10gb` 拥有一个计算切片、10 GB 内存，以及相应的 L2 切片与 DRAM 通道。在这些配置上，ForeSight 的 MAPE 在 3.4% 到 14.0% 之间，在每张 GPU 上的波动不超过 7.6 个百分点，而所有基线的波动都更大。例如在 A100 SXM 上，从 `1g.10gb` 到 `7g.80gb`，Accel-Sim 的 MAPE 从 74% 升到 141%，而 Habitat 的从 42% 降到 3.3%。

**跨 GPU。** 当 𝒞₁ 是同架构的另一张 GPU 时，ForeSight 也仍然比每一个基线更准确。我们测试了五对"源 GPU（𝒞₀）→ 目标 GPU（𝒞₁）"：RTX 6000 Ada → RTX 4090、H20 → H100 SXM 与 H100 PCIe、RTX PRO 6000 → RTX 5090 与 DGX Spark。在这些组合上，ForeSight 的 MAPE 在 7.5% 到 12.9% 之间，且在每一对上都是最低的。最接近的基线是从 RTX 6000 Ada 到 RTX 4090 的 Habitat，MAPE 为 9.4%（ForeSight 为 7.6%），但从 H20 到 H100 PCIe 时它的 MAPE 达到 47.4%。

**端到端准确度。** 为评测 ForeSight 在真实端到端 LLM 推理中的预测精度，我们在 H20 上用 vLLM 部署 Llama-3.1-8B，处理 64 个请求，每个请求 2048 个输入 token、2048 个输出 token。目标配置为原 H20 GPU，以及从 8 到 72 个 SM、步长 8 的 green contexts。vLLM 分多轮（iteration）处理这些请求，每轮对当前批次做一次前向传播，因此 ForeSight 与各基线预测每一轮中每一个内核的执行时间，并把它们相加以得到预测的总执行时间。我们把它与在同一目标配置上实测的端到端时间比较，从提交这 64 个请求算起，到最后生成最后一个 token 为止。对基线不支持的算子，我们用 roofline 模型的预测。在所有目标配置上，ForeSight 的 MAPE 为 2.0%，最大误差为 3.0%，而基线的 MAPE 从 14.3%（AMALI）到 137%（NeuSight）。对大多数基线来说，误差主要来自注意力内核，它们占总执行时间的 43% 到 52%。这些基线预测的注意力执行时间是实测的 0.06× 到 5.7×，而 ForeSight 预测的是 1.02× 到 1.03×。

**单元级预测的准确度。** 为解释 ForeSight 为何准确，我们用 UnitSight 在 𝒞₁ 上测量每个 SM、每个 L2 切片、每个 DRAM 通道的计数器值，并检验 ForeSight 的单元级预测。在 H100 PCIe 上，用 16、40 与 64 个 SM 的 green contexts，我们运行六个内核：copy、RMSNorm、SiLU、RoPE、FP8 量化与 MoE。式 (2) 中 SM 模型按停顿原因分解发射间隔 τ，我们用 UnitSight 的计数器值算出各类停顿占 τ 的比例。六个内核平均下来，在每个目标配置上，每一类预测比例与实测比例的差距都在 6.2 个百分点以内。例如访存排队停顿 m 占 τ 的比例，预测为 41.9%、实测为 44.7%；固定延迟停顿 d^fix 为 15.5% 与 15.6%。访存模型由每个 L2 切片与 DRAM 通道收到的请求数算出访存延迟 R。我们用 UnitSight 在这些单元上测量请求数，ForeSight 对它们的预测在流量加权后的误差为 1% 到 17%。对 40 个 SM 下的 SiLU，2.2 节所示的 L2 切片间不均衡（3.98×）被预测为 3.87×。

### 5.3 预测速度

ForeSight 在两部分上都快于 Accel-Sim 与区间式模型：在 𝒞₀ 上采集剖析，以及在每个 𝒞₁ 上做预测。与 Accel-Sim、GCoM、AMALI 作为输入的指令 trace 一样，ForeSight 的剖析对每个工作负载只在 𝒞₀ 上采集一次，之后在所有目标配置上重复使用。在 H20 上，ForeSight 采集剖析比 Accel-Sim 的 tracer 采集 trace 更快，每工作负载的中位时间为 170 s 对 233 s。在每个 𝒞₁ 上，ForeSight 用它的排队模型重放 CTA，而 Accel-Sim 逐周期模拟 trace，GCoM 与 AMALI 则分析每个 warp 的 trace。ForeSight 比这三者都快：在单个 CPU 核上预测一个工作负载在一个 𝒞₁ 上的中位时间为 26 s，Accel-Sim 为 1272 s，GCoM 与 AMALI 分别为 40 s 与 108 s。其他解析式与数据驱动基线比 ForeSight 更快，中位时间为 0.002 ms 到 4.4 s，因为它们大多用公式或训练好的模型，直接从工作负载特征与硬件参数算出执行时间，而不在 𝒞₁ 上建模工作负载的执行过程。然而正因如此，它们无法完整刻画工作负载执行如何随目标配置变化，总体 MAPE 落在 14.1% 到 311% 之间，而 ForeSight 为 8.3%（表 2）。

## 6. 案例研究

为展示 ForeSight 如何帮助体系结构设计者做 DSE，我们给出一个案例研究：修改 H20 的配置，找出单卡运行 8B 模型推理时性能/成本最高的配置。H20 有 78 个 SM、60MB L2 与 6 个 HBM stack，每个 stack 提供 16GB 内存和约 0.67TB/s 带宽。每个配置都保留 H20 的 SM 设计与时钟频率，只改变 SM 数量、L2 容量与 HBM stack 数量。推理负载与 5.2 节的端到端评测相同：BF16 的 Llama-3.1-8B [19] 服务 64 个请求，每个请求 2048 个输入 token 与 2048 个输出 token，因此每个配置至少需要 50GB 内存来放模型权重与 KV 缓存。基于该负载在 H20 上的剖析，ForeSight 预测每个配置的吞吐（每秒输出 token 数），我们以它作为该配置的性能。每个配置的成本用 LLMCompass [38] 的成本模型计算：成本等于片上 die 成本（取决于各单元的总面积）与片外 HBM 成本（取决于 HBM stack 数量）之和。我们搜索 180 个配置——SM 从 32 到 128、L2 从 10 到 60MB、HBM stack 从 4 到 6——以找出性能/成本最高的配置。

![各配置的预测吞吐与成本（相对 H20）](imgs/arxiv-2611-13762/fig_case.svg)

> **图 7.** 每个配置的预测吞吐与成本，均以 H20 为基准归一化。

图 7 给出这 180 个配置的预测吞吐与成本，两者都相对 H20 归一化。每条灰线连接 SM 数相同的配置，每条彩线连接 HBM stack 数与 10MB L2 都相同的配置。SM 越多吞吐越高，但增加 SM 带来的收益并不均匀：从 64 增到 72 个 SM、或从 86 增到 94 个 SM，吞吐只提高 1% 到 2%；从 102 增到 104 个 SM 提高 12%；继续增到 126 个 SM 只增加 5%；而从 126 增到 128 个 SM 则提高 20%。L2 容量对吞吐几乎没有影响：在所有配置中，把 L2 从 60MB 减到 10MB，吞吐变化最多 0.1%，成本下降 8% 到 14%。HBM stack 对吞吐的影响也很小：在不超过 102 个 SM 时，把 HBM stack 从 6 减到 4，吞吐下降不到 2%，成本下降 24% 到 31%。但从 104 个 SM 起，4 个 HBM stack 的带宽开始限制吞吐，比 6 个 HBM stack 时低 2.7% 到 14%。一个配置的性能/成本等于从原点连到它的那条线的斜率，图 7 中虚线是这些线里最陡的一条，因而标志着最高的性能/成本。于是我们找到的配置是 4 个 HBM stack、10MB L2 与 104 个 SM，其性能/成本达到 H20 的 1.78×——吞吐为 1.33×，成本为 0.747×。

## 7. 相关工作

**模拟。** Accel-Sim [12] 这类周期级模拟器逐周期模拟 GPU 的每个单元，能预测任意配置下的性能，但速度很慢。为加速模拟，采样方法只模拟有代表性的内核 [1, 4]、warp 与基本块 [18]，或线程块集合 [36]；比例模型模拟则从 SM 较少的 GPU 外推 [29]。与这些工作不同，ForeSight 不模拟执行过程，每个目标配置只需数十秒。

**解析模型。** 区间式模型由代表性 warp 在目标配置上的发射周期与停顿周期算出执行时间：GPUMech [9] 与 GCoM [14] 分类统计各类停顿，GCScaler [3] 缩放模拟所得 GPU 的停顿周期，MDM [32] 为访存发散引起的 NoC 与 DRAM 排队建模，AMALI [2] 针对 LLM 推理补充了张量核与指令缓存模型；LLMCompass [38] 与 TileSight [20] 则逐 tile 估计执行时间。缩放式模型与 ForeSight 最接近，它们从原 GPU 上的执行时间出发，把它缩放到目标配置：CRISP [21] 缩放到其他频率，Habitat [37] 用 wave 缩放缩放到其他 GPU，Van Lanker 等人 [30] 用层次化 roofline 模型缩放到新 GPU。与它们不同，ForeSight 复用原 GPU 上实测的固定延迟停顿，并重算目标配置上每个硬件单元的排队。更早的 GPU 排队模型使用单一 DRAM 队列 [33]，或解释延迟隐藏 [31] 与共享内存原子操作瓶颈 [6]。

**数据驱动模型。** Wu 等人 [35] 用神经网络挑选一条实测的缩放曲线，NeuSight [15] 用 MLP 预测每个 tile，PipeWeave [39] 把解析模型给出的每流水线需求喂给机器学习模型。它们只用规格参数描述一块 GPU，因此无法刻画工作负载如何给每个硬件单元加载。与这些模型不同，ForeSight 无需训练，且只在单张 GPU 上剖析每个内核。

**GPU 剖析器。** NCU [24] 与 CUPTI [23] 这类基于硬件计数器的剖析器由 PM 计数器算出指标，但只报告跨单元聚合后的值。Neutrino [10] 与 KPerfIR [8] 这类插桩工具记录时间戳与程序值，但不读取硬件 PM 计数器。与这些工具不同，UnitSight 恢复了每个单元的计数器值，并允许内核在执行期间读取性能计数器。

## 8. 结论

本文提出了 ForeSight —— 一个预测跨硬件配置 GPU 性能的排队式解析模型。它建立在这一观察之上：固定延迟停顿在不同配置下保持不变，而排队停顿随每个硬件单元的压力变化。因此 ForeSight 复用 GPU 硬件上实测的固定延迟停顿，并按每个单元的压力重算其排队停顿。UnitSight 为 ForeSight 提供 NVIDIA 剖析器所隐藏的单元级计数器值。在九张 NVIDIA GPU 的配置上，ForeSight 预测内核执行时间的 MAPE 为 8.3%，最佳基线为 14.1%；它预测 vLLM 上 LLM 推理端到端执行时间的 MAPE 为 2.0%；它比周期级模拟器与区间式模型都快。在一个 DSE 案例研究中，ForeSight 找到了一个 H20 派生配置，其性能/成本为 H20 的 1.78×。

## 参考文献

> 文献条目按原文保留（共 39 条），编号与正文中的引用编号一致。

1. Cesar A. Baddouh, Mahmoud Khairy, Roland Green, Mathias Payer, and Timothy G. Rogers. 2021. Principal Kernel Analysis: A Tractable Methodology to Simulate Scaled GPU Workloads. In *Proceedings of the 54th IEEE/ACM International Symposium on Microarchitecture (MICRO)*. https://doi.org/10.1145/3466752.3480100 doi:10.1145/3466752.3480100
2. Shiheng Cao, Junmin Wu, Junshi Chen, Hong An, and Zhibin Yu. 2025. AMALI: An Analytical Model for Accurately Modeling LLM Inference on Modern GPUs. In *Proceedings of the 52nd Annual International Symposium on Computer Architecture (ISCA)*. https://doi.org/10.1145/3695053.3731064 doi:10.1145/3695053.3731064
3. Hanna Cha, Sungchul Lee, Jounghoo Lee, Yeonan Ha, Joonsung Kim, and Youngsok Kim. 2025. GCStack+GCScaler: Fast and Accurate GPU Performance Analyses Using Fine-Grained Stall Cycle Accounting and Interval Analysis. In *Proceedings of the 52nd Annual International Symposium on Computer Architecture (ISCA)*. https://doi.org/10.1145/3695053.3731068 doi:10.1145/3695053.3731068
4. Euijun Chung, Seonjin Na, Sung Ha Kang, and Hyesoon Kim. 2025. Swift and Trustworthy Large-Scale GPU Simulation with Fine-Grained Error Modeling and Hierarchical Clustering. In *Proceedings of the 58th IEEE/ACM International Symposium on Microarchitecture (MICRO)*. https://doi.org/10.1145/3725843.3757107 doi:10.1145/3725843.3757107
5. Gianfranco Ciardo and Kishor S. Trivedi. 1993. A Decomposition Approach for Stochastic Reward Net Models. *Performance Evaluation* 18, 1 (1993), 37–59. https://doi.org/10.1016/0166-5316(93)90026-Q doi:10.1016/0166-5316(93)90026-Q
6. Rongcui Dong and Sreepathi Pai. 2025. Modeling Utilization to Identify Shared-Memory Atomic Bottlenecks. In *Proceedings of the 17th Workshop on General Purpose Processing Using GPU (GPGPU)*. 14–20. https://doi.org/10.1145/3725798.3725801 doi:10.1145/3725798.3725801
7. Lei Gao, Chaoyi Jiang, Hossein Entezari Zarch, Daniel Wong, Mark Hill, and Murali Annavaram. 2025. DuetServe: Harmonizing Prefill and Decode for LLM Serving via Adaptive GPU Multiplexing. arXiv:2511.04791. arXiv:2511.04791
8. Yue Guan, Yuanwei Fang, Keren Zhou, Corbin Robeck, Manman Ren, Zhongkai Yu, Yufei Ding, and Adnan Aziz. 2025. KPerfIR: Towards a Open and Compiler-centric Ecosystem for GPU Kernel Performance Tooling on Modern AI Workloads. In *Proceedings of the 19th USENIX Symposium on Operating Systems Design and Implementation (OSDI)*.
9. Jen-Cheng Huang, Joo Hwan Lee, Hyesoon Kim, and Hsien-Hsin S. Lee. 2014. GPUMech: GPU Performance Modeling Technique Based on Interval Analysis. In *Proceedings of the 47th IEEE/ACM International Symposium on Microarchitecture (MICRO)*. https://doi.org/10.1109/MICRO.2014.59 doi:10.1109/MICRO.2014.59
10. Songlin Huang and Chenshu Wu. 2025. Neutrino: Fine-grained GPU Kernel Profiling via Programmable Probing. In *Proceedings of the 19th USENIX Symposium on Operating Systems Design and Implementation (OSDI)*.
11. C. T. Kelley. 1995. *Iterative Methods for Linear and Nonlinear Equations*. Frontiers in Applied Mathematics, Vol. 16. SIAM, Philadelphia, PA.
12. Mahmoud Khairy, Zhesheng Shen, Tor M. Aamodt, and Timothy G. Rogers. 2020. Accel-Sim: An Extensible Simulation Framework for Validated GPU Modeling. In *Proceedings of the 47th Annual International Symposium on Computer Architecture (ISCA)*.
13. Woosuk Kwon, Zhuohan Li, Siyuan Zhuang, Ying Sheng, Lianmin Zheng, Cody Hao Yu, Joseph E. Gonzalez, Hao Zhang, and Ion Stoica. 2023. Efficient Memory Management for Large Language Model Serving with PagedAttention. In *Proceedings of the 29th Symposium on Operating Systems Principles (SOSP)*. 611–626. https://doi.org/10.1145/3600006.3613165 doi:10.1145/3600006.3613165
14. Jounghoo Lee, Yeonan Ha, Suhyun Lee, Jinyoung Woo, Jinho Lee, Hanhwi Jang, and Youngsok Kim. 2022. GCoM: A Detailed GPU Core Model for Accurate Analytical Modeling of Modern GPUs. In *Proceedings of the 49th Annual International Symposium on Computer Architecture (ISCA)*.
15. Seonho Lee, Amar Phanishayee, and Divya Mahajan. 2025. Forecasting GPU Performance for Deep Learning Training and Inference. In *Proceedings of the 30th ACM International Conference on Architectural Support for Programming Languages and Operating Systems (ASPLOS)*.
16. Zejia Lin, Hongxin Xu, Guanyi Chen, Zhiguang Chen, Yutong Lu, and Xianwei Zhang. 2026. Bullet: Boosting GPU Utilization for LLM Serving via Dynamic Spatial-Temporal Orchestration. In *Proceedings of the 31st ACM International Conference on Architectural Support for Programming Languages and Operating Systems (ASPLOS)*. 290–306. https://doi.org/10.1145/3779212.3790135 doi:10.1145/3779212.3790135
17. Changxi Liu, Yun Chen, and Trevor E. Carlson. 2026. DGNA: Dissecting GPU NUMA Architecture through Microbenchmarking and Data Analysis. *ACM Transactions on Architecture and Code Optimization* (2026). https://doi.org/10.1145/3841173 doi:10.1145/3841173
18. Changxi Liu, Yifan Sun, and Trevor E. Carlson. 2023. Photon: A Fine-grained Sampled Simulation Methodology for GPU Workloads. In *Proceedings of the 56th IEEE/ACM International Symposium on Microarchitecture (MICRO)*. https://doi.org/10.1145/3613424.3623773 doi:10.1145/3613424.3623773
19. Llama Team, AI @ Meta. 2024. The Llama 3 Herd of Models. arXiv:2407.21783. arXiv:2407.21783
20. Zhiwen Mo, Yu Cheng, Lei Wang, Zhengju Tang, Lei Xu, Guoyu Li, Yuqi Dong, Lingxiao Ma, Yuqing Xia, Jilong Xue, Fan Yang, Luo Mai, Zhi Yang, Wayne Luk, and Hongxiang Fan. 2026. TileSight: A First-Principles Tile-Centric Analytical GPU Performance Model from Cores to Clusters. arXiv:2607.22432
21. Rajib Nath and Dean Tullsen. 2015. The CRISP Performance Model for Dynamic Voltage and Frequency Scaling in a GPGPU. In *Proceedings of the 48th IEEE/ACM International Symposium on Microarchitecture (MICRO)*.
22. NVIDIA Corporation. 2026a. CUDA Driver API: Green Contexts. https://docs.nvidia.com/cuda/cuda-driver-api/group__CUDA__GREEN__CONTEXTS.html. Accessed 2026-11-02.
23. NVIDIA Corporation. 2026b. CUPTI: The CUDA Profiling Tools Interface. https://docs.nvidia.com/cupti/. Accessed 2026-10-23.
24. NVIDIA Corporation. 2026c. Nsight Compute. https://docs.nvidia.com/nsight-compute/. Accessed 2026-10-23.
25. NVIDIA Corporation. 2026d. NVIDIA Multi-Instance GPU User Guide. https://docs.nvidia.com/datacenter/tesla/mig-user-guide/. Accessed 2026-11-02.
26. NVIDIA Corporation. 2026e. Profiler User's Guide. https://docs.nvidia.com/cuda/profiler-users-guide/. Accessed 2026-11-07.
27. Qwen Team. 2025. Qwen3 Technical Report. arXiv:2505.09388. arXiv:2505.09388
28. Martin Reiser and Stephen S. Lavenberg. 1980. Mean-Value Analysis of Closed Multichain Queuing Networks. *J. ACM* 27, 2 (1980), 313–322. https://doi.org/10.1145/322186.322195 doi:10.1145/322186.322195
29. Hossein SeyyedAghaei, Mahmood Naderan-Tahan, and Lieven Eeckhout. 2024. GPU Scale-Model Simulation. In *Proceedings of the IEEE International Symposium on High-Performance Computer Architecture (HPCA)*. 1125–1140. https://doi.org/10.1109/HPCA57654.2024.00088 doi:10.1109/HPCA57654.2024.00088
30. Lucas Van Lanker, Hugo Taboada, Elisabeth Brunet, and Fran c ois Trahay. 2024. Predicting GPU Kernel's Performance on Upcoming Architectures. In *Proceedings of the 30th European Conference on Parallel and Distributed Processing (Euro-Par)* *(Lecture Notes in Computer Science, Vol. 14801)*.
31. Vasily Volkov. 2016. *Understanding Latency Hiding on GPUs *. T echnical R eport UCB/EECS-2016-143. EECS Department, University of California, Berkeley.
32. Lu Wang, Magnus Jahre, Almutaz Adileh, and Lieven Eeckhout. 2020. MDM: The GPU Memory Divergence Model. In *Proceedings of the 53rd Annual IEEE/ACM International Symposium on Microarchitecture (MICRO)*.
33. Qiang Wang and Xiaowen Chu. 2018. GPGPU Performance Estimation with Core and Memory Frequency Scaling. In *Proceedings of the 24th IEEE International Conference on Parallel and Distributed Systems (ICPADS)*.
34. Samuel Williams, Andrew Waterman, and David Patterson. 2009. Roofline: An Insightful Visual Performance Model for Multicore Architectures. *Commun. ACM* 52, 4 (2009), 65–76. https://doi.org/10.1145/1498765.1498785 doi:10.1145/1498765.1498785
35. Gene Wu, Joseph L. Greathouse, Alexander Lyashevsky, Nuwan Jayasena, and Derek Chiou. 2015. GPGPU Performance and Power Estimation Using Machine Learning. In *Proceedings of the 21st IEEE International Symposium on High Performance Computer Architecture (HPCA)*.
36. Jianchao Yang, Mei Wen, Dong Chen, Zhaoyun Chen, Zeyu Xue, Yuhang Li, Junzhong Shen, and Yang Shi. 2024. HyFiSS: A Hybrid Fidelity Stall-Aware Simulator for GPGPUs. In *Proceedings of the 57th IEEE/ACM International Symposium on Microarchitecture (MICRO)*. https://doi.org/10.1109/MICRO61859.2024.00022 doi:10.1109/MICRO61859.2024.00022
37. Geoffrey X. Yu, Yubo Gao, Pavel Golikov, and Gennady Pekhimenko. 2021. Habitat: A Runtime-Based Computational Performance Predictor for Deep Neural Network Training. In *Proceedings of the 2021 USENIX Annual Technical Conference (USENIX ATC)*.
38. Hengrui Zhang, August Ning, Rohan Baskar Prabhakar, and David Wentzlaff. 2024. LLMCompass: Enabling Efficient Hardware Design for Large Language Model Inference. In *Proceedings of the 51st Annual International Symposium on Computer Architecture (ISCA)*. https://doi.org/10.1109/ISCA59077.2024.00082 doi:10.1109/ISCA59077.2024.00082
39. Kaixuan Zhang, Yunfan Cui, Shuhao Zhang, Chutong Ding, Shiyou Qian, Luping Wang, Jian Cao, Guangtao Xue, Cheng Huang, Guodong Yang, and Liping Zhang. 2026. PipeWeave: Synergizing Analytical and Learning Models for Unified GPU Performance Prediction. In *Proceedings of the 53rd Annual International Symposium on Computer Architecture (ISCA)*. 1734–1749. https://doi.org/10.1109/ISCA66397.2026.00126 doi:10.1109/ISCA66397.2026.00126 thebibliography
