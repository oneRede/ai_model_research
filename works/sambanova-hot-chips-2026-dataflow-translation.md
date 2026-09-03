---
sourceTitle: "Hot Chips 2026: SN50 RDU Dataflow at Scale"
title: "Hot Chips 2026：SN50 RDU 大规模数据流架构"
sourceUrl: "https://sambanova.ai/blog/hot-chips-2026-dataflow-at-scale"
author: "Raghu Prabhakar, Chief Architect, SambaNova"
publishedAt: "2026-09-02"
translatedAt: "2026-09-03"
translator: "AI Research Curator"
pipelineRunId: "20260903-150948"
pipelineSource: "translate/20260903-150948/sources/sambanova-hot-chips-2026-dataflow/sambanova-hot-chips-2026-dataflow.md"
sourceFigureCount: 8
summary: "SambaNova SN50 RDU 如何通过数据流架构与多层以太网拓扑，将已安装带宽转化为智能体推理的 token 生成速度。"
tags:
  - 硬件架构
  - AI 推理加速
  - 数据流
  - 带宽优化
  - SambaNova
---

# Hot Chips 2026：SN50 RDU 大规模数据流架构

Hot Chips 2026 会议上，业界聚焦于一个新瓶颈：AI 正从单次问答转向能够推理、调用工具并持续工作的 agent 模式。这意味着生成的 token 数量大幅增加，推理时间更多地消耗在解码阶段。

## TL;DR

- 智能体推理生成更多 token，推理时间的大部分消耗在受内存带宽限制的解码阶段，因此系统带宽比峰值算力更重要。
- SambaNova 分析的六种前沿模型配置中，解码占模型推理时间的 75% 至 97%。
- 模型带宽利用率（Model Bandwidth Utilization, MBU）衡量已安装带宽中实际用于移动模型权重和 KV 缓存的比例：已安装带宽乘以 MBU 等于每秒生成的 token 数。
- SN50 RDU（**可重构数据流单元，Reconfigurable Dataflow Unit**）将数据流执行模型与 432 MB 片上 SRAM 结合，通过纵向扩展（scale-up）和横向扩展（scale-out）以太网保持跨芯片的带宽生产力。
- 在建模的 DeepSeek-R1 场景中，从 64 扩展到 256 个 RDU 时，单用户速度从 200 提升至 500 tokens/秒（TPS），MBU 保持在 44% 至 51% 之间。

这一转变使硬件挑战变得更加复杂。下一代推理不会由单个大芯片决定胜负。前沿模型已跨越多个芯片，其速度取决于处理器、内存和网络作为一个系统的协同效率。快速的芯片很重要，但快速的系统更重要。

我们在 Hot Chips 上的演讲「大规模数据流：SN50 RDU」聚焦于这一完整系统问题：有多少已安装带宽能够到达模型；数据流如何保持 [RDU](https://sambanova.ai/products/rdu-ai-chips) 内部的工作流动；以及当模型跨芯片、节点和机架扩展时，网络如何保持这种效率。

![Raghu at Hot Chips 2026](imgs/sambanova-hot-chips-2026-dataflow/img-001-Raghu-at-Hot-Chips-2026.jpg)

SambaNova 首席架构师 Raghu Prabhakar 在 Hot Chips 2026 上展示 SN50 RDU。

## 从峰值带宽到有效模型带宽

SambaNova 之前的博客解释了[解码瓶颈](https://sambanova.ai/blog/agentic-inference-needs-hybrid-hardware)以及为什么[解耦推理](https://sambanova.ai/blog/understanding-disaggregated-inference)将计算密集的预填充（prefill）映射到 GPU，将内存受限的解码映射到 RDU。我们的演讲从连接这一架构与实际 token 生成速度的指标开始：模型带宽利用率（MBU）。

这一概念并非新创，而是已得到广泛认可。MBU 定义为实现的模型数据带宽除以系统峰值内存带宽（[Databricks 的 MosaicML 工程团队](https://www.databricks.com/blog/llm-inference-performance-engineering-best-practices)提出）。峰值高带宽内存（High Bandwidth Memory, HBM）反映硬件理论数据移动能力。MBU 则显示在 token 生成过程中，有多少带宽实际用于移动模型权重和键值缓存（Key-Value cache, KV-cache）数据。对于带宽受限的解码，已安装带宽与 MBU 的乘积即为有效模型带宽，这才是转化为每秒 token 数的部分。

在 SambaNova 分析的六种前沿模型配置中，解码占模型推理时间的 75% 至 97%。在高端场景中，DeepSeek-V3（8K 输入、1K 输出、B300 FP4、单个活跃请求）的模型推理时间 97% 消耗在解码上。具体比例因模型、上下文、精度和并发度而异，但系统层面的结论一致：仅凭峰值算力无法预测用户感受到的智能体响应速度。

![Image 9-2-26 at 12.02 PM](imgs/sambanova-hot-chips-2026-dataflow/img-002-Image-9-2-26-at-12-02-PM.png)

MBU 将峰值 HBM 带宽与驱动 token 生成的模型数据移动连接起来。
来源：Raghu Prabhakar，Hot Chips 2026。概念参考：MosaicML/Databricks。

随着系统规模扩大，这一区别变得更加重要。增加加速器会提高理论带宽，但如果同步、内存流量或通信开销拉低利用率，单用户 token 速度不会随之提升。目标不仅是更多带宽，而是模型能够实际使用的更多带宽。

## 数据流如何将带宽转化为 Token

SN50 RDU 采用数据流执行模型，而非一系列独立启动的 kernel。编译器将模型映射到由计算和内存单元组成的瓦片网格（tiled mesh，**数据流架构的特征拓扑**）上。SN50 的 432 MB 分布式片上 SRAM 将频繁使用的数据保持在计算单元附近，允许中间值在操作之间流动，无需反复往返 HBM。

持久解码器执行（persistent decoder execution）和算子融合（operator fusion）使模型在 token 步骤间持续运行，而非在 kernel 边界反复停止和恢复。双缓冲内存单元（double-buffered memory units）在当前计算运行时就开始移动下一个模型瓦片。集合通信操作可以终止于 SRAM，避免不必要的 HBM 流量，并允许计算、内存访问和通信重叠。

这种重叠机制是 MBU 在大规模系统中保持高位的关键。有效带宽不仅是内存的属性，而是整个执行流水线保持生产力的结果。一旦模型跨越多个 RDU，网络就成为流水线的一部分。

## 大规模推理需要纵向和横向扩展

密集型前沿模型和混合专家模型（Mixture-of-Experts, MoE）跨越许多加速器。它们的互连结构必须承载频繁的集合通信和动态 token 移动，而不让通信成为下一个瓶颈。

SambaNova SN50 使用三个互连的网络域。在 8 路（8-socket）节点内部，7 条集成的 800G 以太网链路形成全连接拓扑，每个 RDU 都有到节点内其他 RDU 的直接路径。在节点之外，每个 RDU 额外的 2 个 800G 端口连接到节点间纵向扩展结构（inter-node scale-up fabric）。在这些域中，SN50 集成了 10 个 800G 以太网端口，每 RDU 总带宽达 2 TB/s。在 64 路配置的例子中，两个 64 端口 800G 交换机将每个节点连接到两个交换机，每个 RDU 的一条链路连接到每个交换机。

横向扩展（scale-out）承担不同的任务。每个 SN50 RDU 使用一个 400G RoCEv2（**RDMA over Converged Ethernet v2**）网络接口卡（NIC）将纵向扩展域通过轨道优化（rail-optimized，**针对特定流量模式优化的拓扑设计**）以太网连接起来。这一层支持解耦推理和跨纵向扩展域的 KV 缓存传输。独立的前端数据中心网络仍可用于主机、存储和管理。

![Image 9-2-26 at 12.04 PM-1](imgs/sambanova-hot-chips-2026-dataflow/img-003-Image-9-2-26-at-12-04-PM-1.png)

SN50 结合了全连接的 8 路节点、800G 节点间纵向扩展和跨纵向扩展域的 400G RoCEv2 横向扩展路径。来源：Raghu Prabhakar，Hot Chips 2026。

这种分层很重要，因为流量模式不同。纵向扩展承载将单个模型切分到多个 RDU 时的紧密耦合通信。横向扩展连接更大的域和异构推理阶段。每一层都围绕它必须支持的通信模式构建。

## 为什么张量并行和专家并行需要不同的网络行为

张量并行（tensor parallelism）将大型张量运算切分到多个 RDU。每一步都依赖集合通信操作，如 reduce-scatter（**分散规约**）、all-gather（**全收集**）和 all-reduce（**全规约**），因此通信必须跟上矩阵计算的节奏。在 Hot Chips 上展示的片上张量并行通用矩阵乘法（GEMM）基准测试在 8、16 和 32 路 SN50 上实现了至少 70% 的浮点运算利用率（TFLOPs utilization），即可用浮点计算保持生产力的份额。在 32 路时，该基准测试实现了计算与通信的完全重叠。这是一个局部 kernel 结果，而非端到端模型性能，但它展示了纵向扩展结构旨在保持的行为。

![Image 9-2-26 at 12.04 PM](imgs/sambanova-hot-chips-2026-dataflow/img-004-Image-9-2-26-at-12-04-PM.png)

SN50 的片上张量并行 GEMM 基准测试在 8、16 和 32 路上实现了至少 70% 的浮点运算利用率，在 32 路时实现了计算与通信的完全重叠。来源：SambaNova 片上测量数据，由 Raghu Prabhakar 在 Hot Chips 2026 第 28 页展示。

专家并行（expert parallelism）带来不同的挑战。在混合专家模型中，路由器为不同的 token 选择不同的 expert。因此，分发（dispatch）和合并（combine）会生成动态流量，其目的地随每个批次变化。SN50 支持 all-to-all（**全互连**）和广播-过滤（broadcast-and-filter）两种方法。All-to-all 在源端过滤，避免额外流量，但产生非均匀流。广播-过滤创建更均匀的流量，可以与路由器计算同时开始，代价是发送额外数据。

![Image 9-2-26 at 12.06 PM](imgs/sambanova-hot-chips-2026-dataflow/img-005-Image-9-2-26-at-12-06-PM.png)

在 SambaNova 的 64 路专家并行配置中，超过 70% 的带宽用于加载 expert。无论是张量并行还是专家并行，当执行模型能够重叠通信，并使网络行为匹配模型实际生成的流量时，带宽就会转化为性能。

## 在系统扩展时保持 MBU 高位

扩展问题很简单：能否在增加芯片数量的同时，保持单芯片的有效带宽，从而提供更高速度？

在 SambaNova 建模的 DeepSeek-R1 8K 输入/1K 输出工作点中，当配置从 64 扩展到 128 再到 256 个 SN50 RDU 时，预测的单用户速度从 200 提升至 300 再到 500 tokens/秒。MBU 分别保持在 51%、44% 和 45%。这些数据来自建模而非生产实测，具体结果取决于工作负载。它们展示了设计目标：在保持相当比例的有效模型带宽的同时，增加解码容量。

![Image 9-2-26 at 12.07 PM](imgs/sambanova-hot-chips-2026-dataflow/img-006-Image-9-2-26-at-12-07-PM.png)

更多 RDU 增加聚合带宽，而数据流与纵向扩展结构的设计旨在保持足够的带宽生产力，使 token 速度得以提升。扩展不仅是容纳更大的模型，而是保持模型持续运行。

## Hot Chips 的核心要点

Hot Chips 2026 的要点很直接：智能体推理是一个系统问题。GPU 仍然非常适合训练和计算密集的预填充。RDU 专为内存受限的解码而设计。CPU 协调模型周围的工具、API、向量数据库和操作。网络让多个处理器作为一个推理平台运行。

SambaNova 已展示了这种混合架构能够实现的效果。在 RAISE Summit 2026 上，一个使用 4 个 NVIDIA H200 GPU 进行预填充和 16 个 SN50 RDU 进行解码的预览系统，在 Artificial Analysis 的基准测试中，在 MiniMax M2.7 模型上以 10,000 输入 token 达到了 763 输出 tokens/秒。SemiAnalysis 随后在两种张量并行配置下对 [SambaRack](https://sambanova.ai/products/sambarack) SN50 在同一模型上进行了基准测试。这些结果在 [RAISE MiniMax 博客文章](https://sambanova.ai/blog/sn50-runs-fastest-minimax-speeds-in-the-world) 和 [SemiAnalysis 基准测试回顾](https://sambanova.ai/blog/semianalysis-benchmarks-sambarack-sn50-with-fast-inference-on-minimax-m2.7) 中有详细说明。

![Image 9-2-26 at 12.08 PM](imgs/sambanova-hot-chips-2026-dataflow/img-007-Image-9-2-26-at-12-08-PM.png)

峰值带宽描述可能性。MBU 显示有多少可能性到达模型。我们的[数据流架构](https://sambanova.ai/products/dataflow-architecture)保持模型数据在 RDU 内部流动。纵向扩展以太网承载张量并行和专家并行流量；横向扩展以太网承载跨域的 KV 缓存传输和解耦推理流量。将这些部分整合在一起，该架构旨在为智能体 AI 提供快速的 token，同时在模型扩展时保持有效带宽。
