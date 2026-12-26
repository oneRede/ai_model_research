---
title: "在 bank 级存内计算上刻画分组查询注意力"
sourceTitle: "Characterizing Grouped-Query Attention on Bank-Level Processing-in-Memory"
sourceUrl: "https://arxiv.org/abs/2612.31869"
requestedUrl: "https://arxiv.org/abs/2612.31869"
sourceAuthor: "Gunjan Jha、Anshul Jha、Jeeho Ryoo、Eugene John"
author: "Gunjan Jha, Anshul Jha, Jeeho Ryoo, Eugene John"
publishDate: "2026-12-19"
type: "学术论文（硬件体系结构 / bank 级存内计算 PIM / GQA / MoE / 推理加速）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取 abs 页；arXiv HTML（LaTeXML）+ PDF 重建全文（12 图 4 表）→ baoyu-translate refined（分块并行全译 → 术语统一 → 装配核对）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-26"
sourceFigureCount: 12
coverImage: "imgs/arxiv-2612-31869/fig01.svg"
tags:
  - 存内计算 PIM
  - 分组查询注意力 GQA
  - 混合专家 MoE
  - 数据映射与编译
  - bank 级 PIM
  - LLM 推理加速
pipelineRunId: "20261226-arxiv-2612-31869"
pipelineSource: "translate/20261226-arxiv-2612-31869/works-ready/arxiv-2612-31869-translation.md"
---

# 在 bank 级存内计算上刻画分组查询注意力

> **原文**：[Characterizing Grouped-Query Attention on Bank-Level Processing-in-Memory](https://arxiv.org/abs/2612.31869)（arXiv:2612.31869v1，2026-12-19）
> **作者**：Gunjan Jha、Anshul Jha、Jeeho Ryoo、Eugene John

## 摘要

bank 级存内计算（PIM）通过在 DRAM bank 旁就近计算来加速大语言模型（LLM）推理的注意力层，但现有 PIM 设计均以多头注意力为对象进行评估，而多头注意力中每个查询头都拥有自己的键/值头。当前大多数 LLM 采用分组查询注意力（GQA），其中多个查询头共享一个键/值头，许多模型还加入了混合专家（MoE）层。本文确定这两项变化如何影响 bank 级 PIM 用于 LLM 推理的性能与收益，以厘清 PIM 在何时仍然有益，并为未来 PIM 架构、编译器映射策略以及模型层在硬件间的放置提供指导。我们借助命令级仿真与 PIM 编译器的分块搜索，在两种 bank 级 PIM 设计上刻画这些层，从而将硬件决定的成本与数据映射决定的成本区分开来。GQA 的成本更多地取决于每台设备持有多少个键/值头，而非组大小。当键/值头足够多、足以占满每个 PIM 组（bank 分组）时，注意力耗时与多头注意力耗时相差不超过 9%。若键/值头更少，则在短上下文下，每个查询都需要对同一批 bank 行各做一次独立的遍历，任何映射都无法避免；在长上下文下，每个查询都需要在设备内拥有各自的副本，此时调优映射比固定映射最多快 2.01$\times$。一个在多头形状上训练的预测器至多能为 46% 的 GQA 内核选出最佳映射。与会复用键/值数据的 GPU 相比，PIM 注意力只是略快一些；而专家层仅在每个专家至多 4 到 8 个 token 时才能从 PIM 获益，具体取决于 GPU 基线。

**索引词**：processing-in-memory、grouped-query attention、mixture of experts、data mapping、large language model inference

## I 引言

大语言模型（LLM）推理的每个解码步 [^1] 都要针对每个请求的键和值（K/V）矩阵、对每个注意力头执行一次通用矩阵-向量乘法（GEMV）[^2]，其运算强度约为每字节一次运算（Op/B）[^3]。bank 级存内计算（PIM）[^4] [^5] 通过在 DRAM bank 旁部署计算单元来针对这一运算。AttAcc [^3] 将 GPU 与高带宽内存（HBM）设备 [^6] 配对，在每个 bank 处都配备一个 GEMV 单元，并在这些单元上运行注意力层；Samsung HBM-PIM [^7] 是一款商用 PIM 使能的 HBM 设备，让两个 bank 共享一个浮点单元。每个单元只读取其本地 bank，因此必须为它们重新排布宿主 GPU 的数据布局，其代价取决于张量如何划分到各个 bank 组。DCC [^8] 是一款 PIM 编译器，它将这类划分与计算顺序联合搜索，运行推理的速度比 AttAcc 的固定划分最快可快 2.74$\times$。然而，AttAcc 和 DCC 都仅以多头注意力（MHA）[^9] 进行评估，而在多头注意力中每个查询头都有各自的 K/V 头。

![Figure 1](imgs/arxiv-2612-31869/fig01.svg)

**Figure 1**：概览。(a) MHA、GQA 与 MQA 中的查询头和 K/V 头。(b) bank 级 PIM 设备上的一个 K/V 头及其 $g$ 个查询。

当前的开源权重 LLM 采用分组查询注意力（GQA）[^10]，其中一组 $g$ 个查询头共享一个 K/V 头，部分模型还加入了混合专家（MoE）层 [^11]。Llama-3-70B 与 Qwen2.5-72B 使用 $g=8$ [^12][^13]，Mixtral-8x7B 使用 $g=4$ 并将每个 token 路由到 8 个专家中的 2 个 [^14]。GQA 将注意力的 Op/B 提高到 4–8 [^15]。因此 AttAcc 预计其收益会随 $g$ 增大而缩小 [^3]，Duplex 也发现 bank 级 PIM 对 Llama-3 而言计算单元过少 [^15]，但这两项结果都基于单一的数据映射。

图 1 说明了映射为何重要。图 1a 从上到下依次画出 MHA、$g=2$ 的 GQA 以及 MQA [^10] [^16]，以网格表示，每行对应一个查询头（$Q_{0}$ 到 $Q_{3}$），每列对应一个 K/V 头，其中带色方块标记某个查询所读取的 K/V 头。图 1b 展示了 bank 级 PIM 设备上的一个 K/V 头及其 $g$ 个查询。该 K/V 头被切成若干切片，每个 PIM 组一份（底部方框），每个组的 GEMV 单元用其切片与缓冲区中的查询相乘。每个 bank 旁的 GEMV 单元一次只持有一个输入向量 [^3]，因此这 $g$ 个查询各自都要对同一批行做一遍乘累加（MAC）命令 [^17] 的遍历。查询起始于 GPU（顶部），必须被拷贝到每个持有切片的组中（中部方框），这需要 `LD` 和 `ST` 命令。GQA 使可分摊到设备 16 个 PIM 组上的 K/V 头更少，因此映射要么把某个 K/V 头保留在少数几个组中（从而在这些组中重复 MAC 遍历），要么将其切分（从而增加查询拷贝）。

我们测量 GQA 与 MoE 如何在 bank 级 PIM 上改变这些成本，以及 DCC 分块搜索所选择的映射能消除其中多少成本。我们将 DCC 的 PIM 仿真扩展到 GQA，并在单内核与端到端推理两种场景下，比较固定映射与 DCC 找到的最佳映射（我们称之为调优映射）。GQA 是否带来额外成本，取决于设备所持有的 K/V 头数量（在 batch 上求和）与 PIM 组数量相比如何。当 K/V 头少于 PIM 组时，短上下文主要由重复的 MAC 遍历主导，而这是每种映射都必须做的；长上下文则主要由查询拷贝主导，调优映射能将其降低到远低于固定映射的水平。MoE 专家层在每个专家的任意 token 数下都仍然受限于 MAC。本文的贡献如下。

- 我们在命令级刻画 bank 级 PIM 上的 GQA 注意力，并识别出区分 MAC 受限与数据搬运受限注意力的 K/V 头数量。
- 我们从最佳分块的结构中推导出一条简单的映射规则，无需搜索即可为大多数 GQA 形状找到最佳分块。
- 我们表明，GQA 降低的是 PIM 所能达到的端到端加速比，而非其效率，因此哪些层运行在 PIM 上比注意力映射更为重要。

![Figure 2](imgs/arxiv-2612-31869/fig02.svg)

**Figure 2**：bank 级 PIM。(a) 系统。(b) HBM-PIM 中两个 bank 共享一个计算单元。(c) 单台设备的 PIM 组。

## II 背景

### II-A *用于注意力的 bank 级 PIM*

bank 级 PIM [^5] 设备在存储设备的 DRAM bank [^18] 旁放置计算单元，宿主处理器将访存受限的内核卸载到这些单元上 [^3][^7]。图 2 展示了这样一个系统。在图 2a 中，宿主 GPU（顶部）向五台 PIM 使能的 HBM 设备 [^19]（D0 到 D4）发送命令，每台设备有 16 个 PIM 组、每组 64 个 bank，其中 PIM 组是一组共同处理某一部分数据的 bank。图 2c 展示了 AttAcc 设计 [^3] 中单台设备的 PIM 组。在每个组中，每个 bank（灰色）下方都有自己的 GEMV 单元（蓝色），它将从该 bank 读出的数据与缓冲区中持有的一个输入向量相乘，每个黑色方块代表一个 bank 及其 GEMV 单元。在 AttAcc 中，一个 GEMV 单元有 16 个 FP16 乘法器和 16 个 FP16 加法器 [^3]。每个 bank 组有一个累加器（橙色）汇合其各 bank 的部分结果，而缓冲裸片（底部）为每个伪通道持有一个累加器以及一个 softmax 单元，从而使整个注意力层都能在 PIM 侧运行 [^3]。

![Figure 3](imgs/arxiv-2612-31869/fig03.svg)

**Figure 3**：PIM 的数据中心化编译。(a) PIM 内核的步骤。(b) 一个分块草案与分块搜索。

宿主以命令驱动 PIM 单元（图 2a 中的箭头）。`PIM_WR_GB` 将输入向量写入 GEMV 缓冲区，`PIM_MAC_AB` 在所有 bank 中一次性执行乘累加，`PIM_MV_SB` 将结果移动到 softmax 缓冲区，而 `LD` 与 `ST` 在宿主布局与 PIM 布局之间重排数据。一个内核的矩阵如何划分到各 PIM 组、bank 组和 bank，决定了该内核需要多少条这类命令。例如，AttAcc 将每个注意力头映射到一台设备，并在每一层级以固定方式划分键矩阵和值矩阵 [^3] [^20]。其他设计让多个 bank 共享一个计算单元。在 Samsung HBM-PIM（图 2b）中，两个 bank 共享一个 16 路 FP16 MAC 单元 [^7]；由于没有 softmax 单元 [^21]，HBM-PIM 能运行注意力的 GEMV，但无法运行整个层 [^8]。

### II-B *PIM 的数据中心化编译*

一个 PIM 内核分三步运行 [^8]，图 3a 中自上而下展示。首先将输入数据从宿主布局重排为一种布局，使每个 PIM 核都能在各自的 bank 中找到其操作数（蓝色，`LD` 和 `ST` 命令）；然后 PIM 核进行计算（橙色，PIM 命令）；最后将输出重排回去。一个单独看来高效的计算调度可能需要代价高昂的重排，因此像 DCC [^8] 这样的数据中心化编译器会将数据划分与计算调度联合搜索。

这类编译器将设备描述为由 PIM 核构成的 PIM 组，其中核是一个计算单元及其 bank [^8]。一个分块草案为内核的每个维度指定 PIM 组数量、每组核数量，以及每个核按顺序处理的剩余部分。对于注意力，这些维度是头、头维度 $d_{head}$ 和序列长度 $L$。图 3b 顶部的表格给出了针对一台具有 16 个 PIM 组、每组 64 个核的设备、以及一个包含 2 个 K/V 头、$d_{head}=128$、$L=2048$ 的内核的一个草案。每一行给出某个维度的 PIM 组数和每组核数，每个核按顺序处理该维度剩余的部分，表下两行核对组这一列相乘等于 16 个组、核这一列相乘等于每组的 64 个核。该草案将序列拆分到全部 16 个组上，并把两个 K/V 头放在每个组的不同核上。表下方的方框自上而下展示了搜索过程。编译器通过深度优先搜索枚举草案，剪掉具有相同数据瓦片、每核大小不是 SIMD 宽度整数倍、或与另一草案具有相同最差性能核的草案，并选出学习模型预测时间最低的草案 [^22][^8]。

### II-C *分组查询注意力与混合专家*

在 MHA 中，每个查询头关注其自己的 K/V 头 [^23]。多查询注意力（MQA）在所有查询头之间共享一个 K/V 头 [^24]，而 GQA 在一组 $g$ 个查询头之间共享一个 K/V 头 [^10]。在每个解码步，K/V 头的 $2L\,d_{head}$ 个元素被 $g$ 个查询向量而非一个查询向量相乘，因此注意力的 Op/B 从 MHA 的约 1 上升到当前组大小下的 4–8 [^15]。MoE 层用多个专家和一个路由器取代前馈网络，路由器将每个 token 发送给其中少数几个专家 [^25]，在 Mixtral-8x7B 中是 8 个中的 2 个 [^14]。解码时，每个专家层都是一次矩阵乘法，其权重矩阵由被路由到它的少数几个 token 共享 [^15]。对于 bank 级 PIM 设备，这两种情况具有相同的形状：一个矩阵存储在 bank 中，多个输入向量复用它。

## III 方法

### III-A *仿真系统*

我们使用 DCC [^8] 的仿真框架，它在 Ramulator 2.0 [^26] 上扩展了 AttAcc 的仿真器 [^3]，带有 AttAcc 与 HBM-PIM 后端。每个后端的 trace 生成器将分块草案转换为 PIM 命令与 `LD`/`ST` 命令，Ramulator 2.0 在命令级为它们计时。表 1 列出了仿真系统，它沿用 DCC 的配置：一个 A100 GPU 和五台 HBM3 PIM 设备，总内存 80 GB [^8]。默认时序（`HBM3_5.2Gbps`）允许每 6 个周期执行一条 all-bank MAC 命令（$n_{CCDAB}=6$），以保持在设备的功耗预算之内；我们还评估了一种不带此约束的时序（`HBM3_5.2Gbps_NPC`，$n_{CCDAB}=4$）。所有结果均使用 FP16 数据和 $d_{head}=128$。

**Table 1**：仿真系统

| 宿主 GPU | 一个如 AttAcc 仿真器所建模的 A100，108 个 SM，312 TFLOPS FP16，80 GB，3352 GB/s |
| --- | --- |
| PIM 设备 | 五台 HBM3 设备，每台 16 GB，每引脚 5.2 Gb/s |
| 组织结构 | 每台设备 16 个通道，每个通道含 2 个 pCH $\times$ 2 个 rank $\times$ 4 个 BG $\times$ 4 个 bank（64 个 bank） |
| DCC 资源 | 每台设备 16 个 PIM 组 $\times$ 64 个 PIM 核 |
| 时序（周期） | $n_{CL}=n_{RCD}=n_{RP}=19$，$n_{CCDL}=4$，$n_{BL}=2$，$n_{CCDAB}=6$（默认）或 4（无功耗约束） |
| AttAcc PIM | 每个 bank 一个 GEMV 单元（16 个 FP16 乘法器），每台设备一个 softmax 单元 |
| HBM-PIM | 每两个 bank 一个 16 路 FP16 FPU |

![Figure 4](imgs/arxiv-2612-31869/fig04.svg)

**Figure 4**：在四个 PIM 组上放置 K/V 头与查询：(a) MHA，(b) 按头放置的 GQA，(c) 按序列放置的 GQA。

### III-B *将 GQA 组映射到 PIM 命令*

对于 GQA，我们让 DCC 注意力分块的头维度来索引 K/V 头，使每个 K/V 矩阵在每 $g$ 个查询头的一组中只于 bank 内存储一份。组内的每个查询被建模为一个额外的头，映射到相同的 PIM 核。它通过每个核一条 `PIM_WR_GB` 被写入 GEMV 缓冲区，而 GEMV 单元对其 bank 中的 K/V 行完整执行一遍 `PIM_MAC_AB` 命令，因为一个 GEMV 单元将其 bank 数据与缓冲区中持有的一个输入向量相结合 [^3]。因此，分数与上下文的 GEMV 会在同一批行上运行 $g$ 次，重排则为每个 K/V 头搬运 $g$ 个查询向量和结果向量。为多个查询只读取一次 bank 行并不能缩短这些遍历，因为每个查询仍需要各自的乘法，而且 GEMV 单元的 16 个乘法器在每次遍历中都是满载的。只有每个 bank 拥有更多乘法器才能缩短遍历。当 $g=1$ 时，扩展后的生成器发出的命令与 DCC 生成器相同。同一规则适用于任何矩阵被多个输入向量共享的 GEMV，包括 HBM-PIM 以及 Mixtral-8x7B 的 MoE 专家层，此时以路由到某个专家的 token 取代 $g$。

图 4 展示了 K/V 头及其查询如何占用四个 PIM 组。每个面板是一种放置，每一列是一个 PIM 组，其中顶部一行为写入其缓冲区的查询（带色方块），中部一行为存储在其 bank 中的 K/V 头的一部分（灰色），底部一行为其 MAC 遍历（实心方块）。在 MHA（图 4a）中，每个组持有自己的 K/V 头并做一次遍历。图 4b 和 c 持有同一个 K/V 头及 $g=4$ 个查询。按头放置（图 4b）将 K/V 头保留在组 0 中，该组做四次遍历，而组 1 到 3 处于空闲。按序列放置（图 4c）将该头切成四个各含 $L/4$ 行的切片，于是所有组都在工作，但每个组都收到全部四个查询，并对其切片做四次遍历。

### III-C *固定映射与调优映射*

我们比较每个注意力内核的两种映射。固定映射是 AttAcc 的默认映射 [^3][^8]。它将所有请求的头分摊到 $\min(16,\textit{batch}\times\textit{heads})$ 个 PIM 组上，把其余组分配给 $d_{head}$ 或 $L$，并在 $d_{head}$ 上使用每组 4 个核、在 $L$ 上使用每组 16 个核。对于 GQA，我们将其应用于 K/V 头。调优映射 [^27][^28] 是仿真时间最低的分块草案。我们对剪枝后剩余的每个草案都进行仿真，而不预测其时间，因此调优映射是剪枝后搜索空间中的最佳草案，不依赖预测误差——我们会在第 V-C 节评估预测误差。在内核模式下，输入向量在重排之前从宿主内存读取；在端到端模型所用的推理模式下，它们直接来自 GPU。

### III-D *模型与形状*

表 2 列出了这些模型。此前对 AttAcc 和 DCC 的评估只使用 MHA 模型 [^3][^8]，因此我们从其中两个模型 GPT-3 13B 和 LLaMA 65B 出发，再加入 GQA 和 MoE 模型。GPT-3 13B 是对照情形，我们保留其查询头，仅减少 K/V 头。LLaMA 65B 与 Llama-3-70B 在注意力上仅 $g$ 不同，而 Mixtral-8x7B 增加了 MoE 层。在内核层面，我们使用 DCC 的注意力形状，组大小从 1 一直到 MQA，对每台设备 8 个查询头的情形做 128 到 4096 的上下文扫描，以及每个专家 1 到 32 个 token 的专家层。

**Table 2**：模型

| 模型 | 层数 | 隐藏维度 | 查询头 | KV 头 | $g$ | 前馈网络 |
| --- | --- | --- | --- | --- | --- | --- |
| GPT-3 13B [^29] | 40 | 5120 | 40 | 40 | 1 | 4$\times$ |
| GPT-3 13B (GQA) | 40 | 5120 | 40 | 20, 10, 5 | 2, 4, 8 | 4$\times$ |
| LLaMA 65B [^30] | 80 | 8192 | 64 | 64 | 1 | 8/3$\times$ |
| Llama-3-70B [^12] | 80 | 8192 | 64 | 8 | 8 | 28672 |
| Mixtral-8x7B<sup>a</sup> [^14] | 32 | 4096 | 32 | 8 | 4 | 14336 |
| Qwen2.5-72B [^13] | 80 | 8192 | 64 | 8 | 8 | 29568 |
| <sup>a</sup>8 个专家，每个 token 用 2 个。所有模型的 $d_{head}=128$。 |  |  |  |  |  |  |

### III-E *GPU 基线与端到端模型*

我们使用 AttAcc 和 DCC 的 GPU 性能模型 [^3][^8] 来建模 GPU 时间，称之为默认 GPU 模型。它为每个头分配一个线程块，并让可用内存带宽随线程块数量缩放，因此其注意力时间不会随 $g$ 增大而下降，尽管 GQA 将 K/V 数据减少了 $g$ 倍。因此我们还使用 GPU 时间的下界，即满利用率界：它让每一层独享整个 GPU，取峰值吞吐下的计算时间与峰值 DRAM 和 L2 带宽下的流量时间二者中的较大者。它对一个组的 K/V 数据只读取一次，因此会随 $g$ 增大而下降。我们预期真实 GPU 介于两者之间，因此同时报告两者。

端到端时间来自 DCC 的推理仿真器，它将 GPU 与 PIM 设备的逐层时间以两种配置组合起来 [^8]。在 AttAcc Base 中，PIM 设备运行注意力层，GPU 运行其他层，两者串行执行。AttAcc Full 还重叠 PIM 与 GPU 的工作，并在 GPU 和 PIM 设备上并行运行前馈层。每种配置都以 AttAcc 的固定映射（标记为 AttAcc）和 DCC 的调优映射（标记为 AttAcc+DCC，它还在 PIM 上运行 QKV 生成与投影 [^3][^8]）进行评估。为支持 GQA，我们将 K 和 V 投影减少 $g$ 倍，按每台设备上的 K/V 头数和 $g$ 来索引注意力表，并让 KV 缓存占用其 MHA 容量的 $1/g$。注意力表按序列长度每 64 个 token 采样一次，这会略微高估 PIM 时间。我们以两种情况界定 MoE 路由，它们覆盖任何路由方式：token 均分到各专家，或全部送往相同的两个专家。

![Figure 5](imgs/arxiv-2612-31869/fig05.svg)

**Figure 5**：DCC 内核形状下注意力时间随组大小 $g$ 的变化。

---

## IV GQA 注意力在 bank 级 PIM 上

### IV-A *attention 时间与组大小*

图 5 展示了在查询头数固定不变时，DCC 内核各形状的 attention 时间随 $g$ 增大的变化。第一行是 batch 1，第二行是 batch 4；各列依次为每设备 32 个查询头在 $L=512$ 和 4096 下的结果，以及每设备 64 个查询头在 $L=512$ 和 4096 下的结果。每个 $g$ 都有一根蓝色柱（固定映射）和一根橙色柱（调优映射），并归一化到 $g=1$ 时的调优映射。由于查询头固定，每个查询仍需各自的分数 GEMV 与上下文 GEMV，因此对所有 $g$ 而言乘累加工作量相同；在每设备 32 个查询头、batch 1、$L=512$ 时，调优映射在 $g=1$、2 和 4 下都发出相同的 4,096 条 `PIM_MAC_AB` 命令。GQA 只减少 K/V 数据，而 PIM 在其 bank 内读取这些数据的代价很低。因此，当更少的 K/V 头使计算单元闲置、或迫使设备搬运更多数据时，GQA 只会让 PIM 的 attention 变慢，而不会让它变快。

我们用 MAC 利用率来衡量第一种效应，即有用的乘累加运算数占已发出 `PIM_MAC_AB` 命令本可执行的运算数的比例（在含 64 个 bank、每 bank 16 个乘法器的组中，每条命令为 1,024 次）。在调优映射下，$L=4096$ 的所有形状该比例都保持 100%；$L=512$ 时，凡是 K/V 并行度（批大小乘以每设备 K/V 头数）至少为 8 的形状也都保持 100%。当 K/V 并行度为 4 时，它降到 67%；为 1 时降到 22%，因为单个含 512 行的 K/V 头无法给设备的 1,024 个核各提供一个完整切片。这一损失解释了图 5a 与 5c 中 MQA 出现的 3.77–4.04$\times$ 减速的大部分原因：在那里调优映射发出的 MAC 命令是 MHA 的 4.5 倍。在 $L=4096$ 时，即使只有一个 K/V 头，序列也能填满每个核，但前提是该头被拆分到多个 PIM 组上，并且每个持有切片的组都需要各自的一份查询副本。因此，在 MQA 下，调优映射写入的查询向量是 MHA 的 16 倍，图 5b 与 5d 中的时间增长为 1.41–1.42$\times$。复制查询的代价低于计算单元闲置的代价。一旦 K/V 并行度达到 16（即 PIM 组数），这两种效应都会消失。此时每个组持有完整的 K/V 头，一个头对应的 $g$ 个查询只在组内增加 pass，调优后的时间对所有此类形状都保持在 MHA 的 9% 以内。

对于每个 MHA 形状，固定映射发出的 MAC 命令数与调优映射相同，因此它在 $L=512$ 时 1.36–1.54$\times$ 的差距（最左侧成对柱）来自数据搬运。它写入的查询向量是调优映射的 2–16 倍，这部分在 $L=4096$ 时只增加 3–6%，而那里 MAC pass 的耗时是 8 倍。GQA 会拉大这一差距，因为 K/V 头更少时，固定映射还会损失 MAC 利用率（第 IV-C 节）。对 GPT-3 13B 在 batch 1 下，当 $g$ 从 1 增到 8 时 K/V 并行度从 8 降到 1；在 $L=2048$ 时固定映射慢 3.54$\times$，调优映射慢 1.76$\times$。因此，AttAcc 关于其收益随 $g$ 增大而减小的预期 [^3]，对它的固定映射成立，对任何 K/V 并行度低于 PIM 组数的映射也成立，但对超过该点的调优映射不成立。

### IV-B *时间分解*

图 6 考察 GPT-3 13B 的 $L=2048$ 形状（batch 1，每设备 8 个查询头），其中 $g=8$ 即为 MQA。图 6a 仿照 DCC 的做法 [^8]，把计算时间（实线）与重排时间（斜线）分开，分别给出固定映射（蓝色）和调优映射（橙色）。二者在完整内核中有重叠，因此堆叠高度并不是内核时间。图 6b 统计了调优映射的命令数。一个 PIM 组每 $n_{CCDAB}=6$ 个周期可发出一条 `PIM_MAC_AB`，用一组的 MAC 命令数乘以 6 个周期，可解释上下文扫描中 59–92% 的计算时间，因此每损失一个百分点的 MAC 利用率，就会转化为计算时间。在短上下文（$L\leq 512$）下，attention 受 MAC 限制。调优映射把每个 K/V 头保留在少数几个组中，因此在 $L=512$、$g=4$ 和 8 时，重排时间保持在 344 个周期，而 MAC 利用率从 100% 降到 22%，计算时间从 448 个周期增长到 1,871 个周期。拆分该头可以恢复利用率，但其代价大致等于所节省的开销。在 $L=512$、$g=2$ 时，拆分节省了 216 个计算周期，却增加了 206 个重排周期，净收益仅 1%。

在长上下文（$L\geq 1024$）下，attention 转而受数据搬运限制。一个头拆分到全部 16 个组上仍能填满每个核，因此图 6b 中深灰色柱对所有 $g$ 都保持在 4,096 条 `PIM_MAC_AB` 命令，而代价转移到查询副本上。`PIM_WR_GB` 从 2,048 增至 8,192，`LD` 加 `ST` 从 6,144 增至 24,576；在图 6a 中，橙色斜线部分增长 3.0$\times$ 并占到总时间的一半，而实线部分增长 13%。在 $g=8$ 时，固定映射只达到 67% 的 MAC 利用率，且把每个查询复制到两倍多的核上，因此其蓝色 MQA 柱的两部分都约为橙色柱的两倍。所以在长上下文下，GQA 的代价由查询副本的数量决定，而查询副本由映射控制。

![Figure 6](imgs/arxiv-2612-31869/fig06.svg)

**Figure 6**: $L=2048$ 下的时间分解，(a) 计算时间与重排时间，(b) 调优映射的命令计数。

### IV-C *组大小与上下文长度上的收益*

图 7 给出了上下文扫描（每设备 8 个查询头，batch 1）在 kernel 模式 (a) 和 inference 模式 (b) 下调优映射相对固定映射的收益，列为 $L$，行为 $g$。该收益综合了调优映射的两项优势：更高的 MAC 利用率和更少的查询副本。在左侧三列中，对序列做任何拆分都收不回其副本开销。从 $L=1024$ 起，固定映射仍给每个 K/V 头分配一个 PIM 组，当 K/V 头很少时这让核处于闲置状态。在 $L=1024$、$g=4$ 时，其 MAC 利用率为 40%，而调优映射为 100%。收益在顶部的深色单元 $L=2048$ 处达到峰值（kernel 模式 2.01$\times$，inference 模式 2.10$\times$），那里 MQA 的固定映射在两项上都吃亏。在 $L=4096$ 时，它也能填满每个核，因此只有副本数量不同，收益降至 1.36$\times$。MHA（底行）在 kernel 模式下最多只获得 1.07$\times$ 的收益，所以长上下文下的大部分收益来自 GQA。inference 模式在中等长度下收益更大：$L=1024$ 时为 1.19–1.55$\times$，而 kernel 模式为 1.07–1.23$\times$；在 $L=512$、$g=2$ 时为 1.17$\times$。其查询来自 GPU，因此复制查询无需 `LD` 命令，拆分序列在更短的上下文下就能回本。超过 $L=4096$ 后，MAC pass 的耗时随 $L$ 增长，而一个分块的查询副本数量不变，因此我们预计 GQA 的代价和调优的收益会继续下降，正如它们在 $L=2048$ 到 4096 时那样。

![Figure 7](imgs/arxiv-2612-31869/fig07.png)

**Figure 7**: 跨 $g$ 与上下文长度 $L$ 的调优映射相对固定映射的收益。

### IV-D *功耗约束*

图 8 比较了默认时序（$n_{CCDAB}=6$，实线）与去除功耗约束后的时序（$n_{CCDAB}=4$，虚线）在两种映射下的结果，条件为每设备 8 个查询头、batch 1，$L=512$、2048 和 4096。同色实线与虚线之间的垂直差距就是该约束的代价。由于该约束只是拉大 MAC 命令的间隔，去除它最多能使内核加速 $6/4=1.5\times$，且与 MAC 命令所占时间份额成比例。实测加速比为 1.09–1.35$\times$，与这一份额相符。在 $L=512$ 时两种映射重合，加速比随 $g$ 从 1.18$\times$ 增至 1.35$\times$，因为更低的 MAC 利用率意味着完成相同工作要发出更多 MAC 命令。在长上下文下，$g=8$ 的固定映射只获得 1.16$\times$（$L=2048$）和 1.09$\times$（$L=4096$）的收益，因为它超过一半的时间用于查询复制。调优映射在 $L=2048$ 时获得 1.09$\times$（其一半时间用于重排），在 $L=4096$ 时获得 1.32$\times$（图 8c 中两条橙色线在此分开）。功耗约束放大了 GQA 受 MAC 限制的代价，因为即使乘法器闲置，一条 MAC 命令仍占用一个受功耗预算限制的命令槽。在没有该约束时，$L=4096$、$g=8$ 下调优映射相对固定映射的收益从 1.36$\times$ 扩大到 1.66$\times$。

![Figure 8](imgs/arxiv-2612-31869/fig08.svg)

**Figure 8**: 有、无功耗约束下的 attention 时间随 $g$ 的变化。

### IV-E *第二种后端*

HBM-PIM 没有 softmax 单元，因此我们只比较两种后端在分数乘积上的表现，即矩阵由 $g$ 个查询向量共享的 GEMV，考察上下文扫描的各形状。HBM-PIM 每 bank 的计算能力是 AttAcc 的一半，因此 GQA 增加的 pass 代价更高。从 $g=1$ 到 8，调优时间在 HBM-PIM 上增长 1.80–5.05$\times$，在 AttAcc 上增长 1.55–3.65$\times$；在 $L=128$ 时，HBM-PIM 比 AttAcc 慢的程度从 1.59$\times$ 变为 3.27$\times$。调优映射的命令计数表明，这两种情形在两种后端上都成立。在 $L=128$ 时，HBM-PIM 在 $g=8$ 时发出的 MAC 命令是 $g=1$ 时的 8 倍（4,096 对 512），而乘累加工作量相同，其时间增长 4.66$\times$。在 $L=4096$ 时，对所有 $g$，MAC 命令都保持在 8,192 条，时间随承载查询副本的写命令增长 2.10$\times$，这些写命令从 8,192 条增至 24,576 条。在 $L\leq 256$ 时两种映射重合；在更长的上下文下，调优映射在 HBM-PIM 上最高获得 2.35$\times$ 的收益，在 AttAcc 上最高获得 1.76$\times$。

## V 调优映射及其预测

### V-A *最佳分块*

表 III 列出了上下文扫描中从 $L=512$ 起每个形状的固定 [^31][^32] 与调优 [^33][^34] 分块（每设备 8 个查询头，batch 1，kernel 模式）。在 $L=128$ 和 256 时，对每个 $g$，调优分块就是固定分块。每个分块包含三个三元组，分别对应 K/V 头、$d_{head}$ 和序列；每个三元组给出 PIM 组数、每组核数以及该维度的余数。调优分块取决于哪些拆分会产生查询副本。拆分 $d_{head}$ 让每个核得到每个查询的不同切片，拆分 K/V 头让每个核得到其所属头的查询，因此两种拆分都不复制查询。拆分序列则会让每个查询按序列分区的数量被写入一次。

从 $L=1024$ 起，调优分块尽可能使用这两种无副本拆分。它们把 $d_{head}$ 拆分到 8 个核上，使每个核保留 16 个元素（对应一个 GEMV 单元的每个乘法器各一个），并把 K/V 头放在同一 PIM 组内的核上。只有剩余的核才分给序列，同时还使用全部 16 个 PIM 组——8 个或更少的 K/V 头填不满这些组。随着 $g$ 增大，共享同一组内核算力的 K/V 头减少，因此分给序列的每组核数从 $g\leq 2$ 时的 2 增至 $g=8$ 时的 8，序列分区从 32 增至 128。`PIM_WR_GB` 按相同比例增长（图 6b），这一增长正是长上下文下任何分块都无法避免的 GQA 代价。固定分块只把 $d_{head}$ 拆分到 4 个核上，把腾出的核分给序列，因此在 $g=8$、$L=2048$ 时它的序列分区数是调优分块的两倍，`PIM_WR_GB`、`LD` 和 `ST` 命令数也都是两倍。在 $L=512$ 时，调优分块的性能与固定分块相差 1% 以内；长上下文下的唯一例外是 $L=4096$、$g=1$，那里 8 个 K/V 头使按头拆分的固定分块也能填满设备。

这种结构给出一个简单的映射规则。无副本分块把 $d_{head}$ 放在 8 个核上，把 K/V 头尽量放在组内其他核上，把序列放在全部 16 个组及剩余核上；规则在它与固定分块之间选择较快者。对于两个 kernel 扫描中所有 K/V 头数少于 PIM 组数的 32 个 GQA 形状（即 GQA 使其变慢的形状），该规则都选出了最佳分块，因此两次仿真即可替代搜索。在短上下文下固定分块较优，在长上下文下无副本分块较优。我们在未用于推导该规则的形状上做了检验，即端到端 inference 中 K/V 头数少于 PIM 组数的 315 个 attention 表。当上下文长度无法被核数整除时，规则选用最快的无副本分块。该规则对其中 229 个形状（73%）选出了最佳分块，其选择平均达到最佳的 98.6%，而固定分块为 82.2%，以 $g$ 为特征重新训练并在未见形状上测试的预测器为 94.4%。对于短上下文下 K/V 头较多的形状，搜索仍然有回报：此时二者中较优者最多比最佳慢 1.40$\times$。

**Table 3**: 每个 $g$ 与 $L$ 下的最佳分块

| $g$ | $L$ | 固定分块 | 调优分块 | 收益 |
| --- | --- | --- | --- | --- |
| 1 | 512 | (8,1,1) (2,4,16) (1,16,32) | (1,8,1) (1,8,16) (16,1,32) | 1.00$\times$ |
| 1 | 1024 | (8,1,1) (2,4,16) (1,16,64) | (1,4,2) (1,8,16) (16,2,32) | 1.07$\times$ |
| 1 | 2048 | (8,1,1) (2,4,16) (1,16,128) | (1,4,2) (1,8,16) (16,2,64) | 1.03$\times$ |
| 1 | 4096 | (8,1,1) (2,4,16) (1,16,256) | (8,1,1) (2,4,16) (1,16,256) | 1.00$\times$ |
| 2 | 512 | (4,1,1) (4,4,8) (1,16,32) | (1,4,1) (1,8,16) (16,2,16) | 1.01$\times$ |
| 2 | 1024 | (4,1,1) (4,4,8) (1,16,64) | (1,4,1) (1,8,16) (16,2,32) | 1.17$\times$ |
| 2 | 2048 | (4,1,1) (4,4,8) (1,16,128) | (1,4,1) (1,8,16) (16,2,64) | 1.33$\times$ |
| 2 | 4096 | (4,1,1) (1,4,32) (4,16,64) | (1,4,1) (1,8,16) (16,2,128) | 1.26$\times$ |
| 4 | 512 | (2,1,1) (8,4,4) (1,16,32) | (2,1,1) (8,4,4) (1,16,32) | 1.00$\times$ |
| 4 | 1024 | (2,1,1) (8,4,4) (1,16,64) | (1,2,1) (1,8,16) (16,4,16) | 1.23$\times$ |
| 4 | 2048 | (2,1,1) (1,4,32) (8,16,16) | (1,2,1) (1,8,16) (16,4,32) | 1.48$\times$ |
| 4 | 4096 | (2,1,1) (1,4,32) (8,16,32) | (1,2,1) (1,8,16) (16,4,64) | 1.43$\times$ |
| 8 | 512 | (1,1,1) (16,4,2) (1,16,32) | (1,1,1) (16,4,2) (1,16,32) | 1.00$\times$ |
| 8 | 1024 | (1,1,1) (16,4,2) (1,16,64) | (1,1,1) (1,8,16) (16,8,8) | 1.09$\times$ |
| 8 | 2048 | (1,1,1) (1,4,32) (16,16,8) | (1,1,1) (1,8,16) (16,8,16) | 2.01$\times$ |
| 8 | 4096 | (1,1,1) (1,4,32) (16,16,16) | (1,1,1) (1,8,16) (16,8,32) | 1.36$\times$ |

### V-B *分块质量的分布*

图 9 展示了分块时间与最佳分块时间之比在每设备 32 个查询头、batch 1 下的累积分布，分别对应 $L=512$ (a) 和 $L=4096$ (b)。每条线代表一个 $g$，从浅灰（$g=1$）到黑色（MQA）；图例给出分块数量，它随 $g$ 增大而减少，因为可供分配的 K/V 头更少。在全部 40 个 kernel 形状中，中位分块在 $L=512$ 时比最佳慢 3.9–5.4$\times$，在 $L=4096$ 时慢 2.5–3.0$\times$；在这 40 个形状中的 35 个上，不足 0.5% 的分块能落在最佳的 10% 以内。原因在于 MAC 利用率。若一个分块的划分不能整除设备，就会留下没有工作的核。全部分块中只有 1.6% 用到了全部 1,024 个核（每个形状 4 到 36 个），但每个最佳分块都做到了，落在最佳 10% 以内的 201 个分块中也有 198 个做到了。因此搜索简化为在几十个全设备分块中做选择，其中序列分区数决定时间。在 $L=4096$ 时各条线彼此接近；在 $L=512$ 时只有仅含 50 个分块的 MQA 偏离其他线，可见这一结构随 $g$ 变化不大。因此必须为每个形状选择映射——可以依据第 V-A 节的规则、依据预测，或通过仿真搜索空间来选，而搜索空间在 $g$ 较大时更小（MQA 为 50 到 904 个分块）。

### V-C *DCC 预测器在 GQA 形状上的表现*

DCC 的 XGBoost 预测器为每个形状挑选一个草案，而无需仿真全部草案。表 IV 以两种版本应用该预测器，每个版本都按 DCC 的方式在已评测分块的随机 20% 样本上训练。第一个版本只在多头形状上训练，并用 K/V 头来描述一个 GQA 形状，因为 DCC 的特征中没有组大小。第二个版本加入 $g$ 作为特征并在所有形状上训练：一次在包含每个形状分块的样本上训练，如同 DCC 的评测；另一次只在其他形状上训练，并把 GQA 形状分成五折、每折轮流留出训练集（未见形状）。该表给出了预测器选出最佳分块的形状数，以及其选择相对最佳的性能，分别对全部形状平均和对选择并非最佳的形状平均（Subopt.）。在 attention 内核上，第一个版本在 50 个 GQA 形状中有 23 个（46%）选出最佳分块，其其余选择达到最佳的 74.7%，而 DCC 对其自身形状报告的是 74.63% 和 97.04% [^8]。在四组随机训练样本上，三个版本分别在 50 个内核中的 8–23、16–24 和 14–17 个上选出最佳分块，在 378 个 inference 表中的 83–114、147–174 和 150–154 个上选出最佳分块。

![Figure 9](imgs/arxiv-2612-31869/fig09.svg)

**Figure 9**: 分块时间相对最佳分块的分布。

**Table 4**: DCC 预测器在 GQA 形状上的表现

| 工作负载 | 预测器 | 形状数 | 选中最佳 | 占最佳百分比 | Subopt. |
| --- | --- | --- | --- | --- | --- |
| Kernel | 以 $g$ 重训 | 50 | 24 (48.0%) | 84.3% | 69.8% |
| Kernel | 在多头形状上训练 | 50 | 23 (46.0%) | 86.3% | 74.7% |
| Kernel | 以 $g$ 重训，未见形状 | 50 | 14 (28.0%) | 82.1% | 75.1% |
| Inference | 以 $g$ 重训 | 378 | 147 (38.9%) | 96.4% | 94.1% |
| Inference | 在多头形状上训练 | 378 | 114 (30.2%) | 91.6% | 88.0% |
| Inference | 以 $g$ 重训，未见形状 | 378 | 152 (40.2%) | 94.9% | 91.5% |

这些误差对应于第 IV-B 节的两种情形。没有 $g$ 时，两个具有相同 K/V 头数和上下文长度的形状对预测器而言完全相同，尽管查询副本以及由此决定的最佳序列分区数会随 $g$ 增长。在 K/V 并行度至少为 16 的长上下文下，这代价很小，其选择至少达到最佳的 94%。在 K/V 并行度低于 16 的长上下文下，副本决定了时间，它只在 16 个形状中的 4 个上选出最佳，其选择达到最佳的 76.4%。以 $g$ 重训可在评测这些形状自身分块时把表现提升到 16 个中的 10 个和 88.6%，但在它们是未见形状时仅提升到 16 个中的 3 个；而且在相距甚远的 50 个内核形状上，三个版本的取值范围相互重叠。端到端 inference 的 378 个 attention 表密集覆盖了相邻的上下文长度，在那里重训把最佳选择从 30.2% 提高到 38.9%（已评测形状）和 40.2%（未见形状），并且这一增益在每个样本中都成立。因此，面向 GQA 模型的编译器需要把 $g$ 纳入特征，并且需要覆盖目标形状的密集评测。否则，第 V-A 节的规则可以用两次仿真为 GQA 使其变慢的形状选出最佳分块。

![Figure 10](imgs/arxiv-2612-31869/fig10.svg)

**Figure 10**: 按层类型划分的端到端解码时间，归一化到 GPU。

## VI 端到端推理与 MoE

---

### VI-A *各类层的时间占比*

图 10 将 AttAcc Base 的端到端解码时间按层类型拆分，以免 attention 映射的影响与 AttAcc Full 的优化混在一起。各面板对应六种情形，批大小 1 位于上排、批大小 4 位于下排。每个模型的每个 $g$ 有三根堆叠柱，分别为 GPU、AttAcc Base 和 AttAcc Base+DCC，均以 GPU 为基准归一化；其中 attention 为黑色，QKV 生成[^35][^36] 为蓝色，投影为橙色，前馈为灰色，其他层为浅灰色。加速比是六种情形的几何平均值。在 AttAcc Base+DCC 中，PIM 运行 attention、QKV 生成和投影，GPU 运行其余所有部分，因此相对 GPU 的加速比不可能超过“GPU 时间除以留在 GPU 上的层的时间”。对于采用 MHA 的 GPT-3 13B，PIM 层占 GPU 时间的 44%，这将加速比上界限定为 1.79$\times$，而 AttAcc Base+DCC 达到 1.50$\times$，即该上界所允许节省量的 76%。

GQA 降低的是这一上界，而非 PIM 的效率。K 与 V 投影缩小为原来的 $1/g$，因此 QKV 生成占 GPU 时间的比例从 18% 降至 10%（GPT-3 13B 的 GPU 柱中的蓝色段），attention 则从 19% 降至 16–17%。在 $g=8$ 时，PIM 层占 GPU 时间的 33%，上界为 1.50$\times$。AttAcc Base+DCC 在 $g=2$ 到 8 时达到 1.34–1.36$\times$，仍为可能节省量的 72–75%，因此相对 1.50$\times$ 的下降几乎完全来自上界变小。仅就 attention 而言，调优映射相对固定映射的优势随 $g$ 从 2% 增长到 42%，但调优后的 attention 只占剩余时间的 2–3%，而灰色的前馈段占 73–77%。AttAcc+DCC 相对 AttAcc 的增益从 1.22$\times$ 降至 1.14$\times$，其中至少 89% 来自把 QKV 生成和投影放到 PIM 上运行，而非来自 attention 映射——当 $g\leq 4$ 时 attention 映射的份额至多为 3%，在 $g=8$ 时为 4–11%。对于真实模型，PIM 层占 GPU 时间的比例在 LLaMA 65B、$g=8$ 的 LLaMA 65B 和 Llama-3-70B 上分别为 40%、27% 和 22%，相对 GPU 的加速比相应为 1.42$\times$、1.21$\times$ 和 1.17$\times$。Mixtral-8x7B（$g=4$）的专家层占用了大部分 GPU 时间，它相对 GPU 获得 1.12–1.16$\times$、相对 AttAcc 获得 1.04$\times$ 的增益。AttAcc Full 通过在 GPU 与 PIM 设备上并行运行前馈层抬高了上界，使 GPT-3 13B 中前馈层在剩余时间里的份额从 73–77% 降至 26–31%。对每个模型，AttAcc Full+DCC 都比 GPU 快 4.5–5.6$\times$；对 GPT-3 13B，其相对 AttAcc Full 的增益在 $g=1$ 到 8 时从 1.75$\times$ 降至 1.52$\times$。因此，对 GQA 模型而言，PIM 的端到端收益更多取决于哪些层运行在 PIM 上，而非取决于 attention 映射。GQA 还把 KV 缓存缩小为原来的 $1/g$，使同样的设备能容纳更大的批，而更大的批会把 K/V 并行度推向 GQA 代价很小的情形。

### VI-B *相对 GPU 的加速比*

图 11 以对数刻度绘制了相对 GPU 的加速比随 $g$ 的变化，包括 attention 内核（a，对内核形状取几何平均）和 GPT-3 13B 端到端（b）。实线对应默认 GPU 模型，虚线对应全利用率上界，灰线为持平线。全利用率上界对每个 K/V 头只读取一次供其全部 $g$ 个查询使用，因此其 attention 时间随 $g$ 下降，而 PIM attention 不会因 $g$ 变快，图 11a 中实线与虚线之间的差距随之扩大。在默认模型下，调优映射在 MHA 时比 GPU 快 12.2$\times$，在 $g=8$ 时为 2.6$\times$。在上界下，它从 7.6$\times$ 降至 $g=8$ 时的 1.14$\times$，并在 MQA 时低于持平线。当 $g=8$ 且查询头数为 32 或 64 时，PIM 比上界快 1.20–1.36$\times$，但批大小为 1、$L=512$ 的 MAC 受限形状除外（0.77$\times$ 和 0.92$\times$）。在 MQA 下，它对每种形状都更慢（8 个查询头时为 0.21–0.91$\times$），因为单个 K/V 头要么让 PIM 的乘法器闲置，要么需要复制出许多查询副本，而 GPU 只需读取它一次。因此，Duplex 关于 bank 级 PIM 在 $g=8$ 时缺乏算力的发现[^15]，在 GPU 能因 GQA 受益的形状（K/V 头少或上下文短）上仍然成立。端到端来看（图 11b），attention 只占时间的一小部分，因此基线的差异影响较小。AttAcc Base+DCC 在默认模型下从 1.50$\times$ 降至 1.34$\times$，在上界下从 1.37$\times$ 降至 1.11$\times$；AttAcc Full+DCC 保持在 4.63–4.67$\times$，并从 4.23$\times$ 降至 3.87$\times$，因为它与 PIM 共享的前馈层不依赖于 $g$。

![Figure 11](imgs/arxiv-2612-31869/fig11.svg)

**Figure 11**: 在两种 GPU 基线下，相对 GPU 的加速比随 $g$ 的变化：(a) attention 内核；(b) 端到端推理。

### VI-C *MoE 专家层*

解码时的 MoE 专家层是一个 GEMV，其权重矩阵由路由到该专家的 token 共享，形状与一个 GQA 组相同，只是用 token 取代了查询。图 12 将 Mixtral-8x7B 的专家层表示为 23 个切片，每个设备上每个切片具有 128 个输出（上投影和门控）或 128 个输入（下投影）特征，每个专家有 1 到 32 个 token。图 12a 给出每种切片类型的调优相对固定映射的增益，图 12b 给出调优映射在默认 GPU 模型（实线）和全利用率上界（虚线）下相对 GPU 的加速比。两类切片因第 V-A 节中的同样两个原因而获益。上投影或门控切片把 4,096 个输入归约为 128 个输出，固定映射只把输入分散到 4 个核、把输出分散到 16 个核，因此它写入 GEMV 缓冲区的向量数量是调优映射的 21 倍；调优映射把输入分散到 16 个 PIM 组和 8 个核上，且无需复制。这些切片获得 5.8–6.1$\times$ 的增益。下投影切片只有 128 个输入，其 1.21–1.28$\times$ 的增益来自 MAC 利用率，因为固定映射多发出了三分之一的 MAC 命令。

各柱保持平坦，因为专家层在每个 token 数下都仍然受 MAC 限制。每个 token 对每个切片增加 12,288 条 `PIM_MAC_AB` 命令，相当于对切片做一次完整遍历，就像短上下文下的一次 GQA 查询，因此调优后的每 token 时间几乎恒定。GPU 时间由读取所有 token 共享的专家权重决定，从 1 个 token 到 32 个 token 只增加 25%。因此，相对 GPU 的加速比几乎与 token 数成反比下降：从 1 个 token 时的 12.0$\times$（默认模型）和 6.4$\times$（上界）降至 8 个 token 时的 1.49$\times$ 和 0.80$\times$，并在默认模型下于 8 到 16 个 token 之间、在上界下于 4 到 8 个 token 之间达到持平。按照 Mixtral 每个 token 激活 8 个专家中的 2 个且路由均衡，一批 $B$ 个请求会给每个专家带来 $B/4$ 个 token，因此 bank 级 PIM 只在小批量时加速专家层，这与 Duplex[^15] 一致。

## VII 相关工作

bank 级 PIM 将计算放置在 DRAM bank 旁，使受内存带宽限制的 GEMV 能以内部带宽读取其操作数。Samsung HBM-PIM 在两个 bank 之间共享一个 FP16 单元[^7]，AttAcc 则在每个 bank 放置一个 GEMV 单元以运行批处理推理的 attention 层[^3]。AttAcc 用单一固定映射评估 MHA 模型，并预期其收益会随 GQA 组增大而减少。Duplex 则把 GQA 和 MoE 模型的低 Op/B 层移到逻辑裸片上的处理单元，认为 bank 级 PIM 对这些层缺乏算力[^15]。我们的结果对这两种观点都作了细化。性能损失取决于 K/V 并行度和上下文长度，而非仅取决于 $g$；调优映射可在长上下文时消除大部分损失，只有短上下文时的 MAC 受限损失需要改变硬件。PIMphony[^37] 与 NOVA[^38] 针对长上下文以及混合 attention、状态空间与 MoE 推理的容量和带宽问题，这与我们研究的数据映射相互正交。

PIM 编译器[^39]搜索张量如何划分到各 bank。ATiM 为 UPMEM 自动调优张量程序，但在生成数据重排之前就固定了计算调度[^40]；DCC 则同时搜索两者，并用学习得到的代价模型选择分块[^8]。DCC 仅用 MHA 评估 attention。我们表明，GQA 会改变最佳分块的选择，最佳分块可由哪些切分会复制查询推断出来，并且代价模型需要把组大小作为特征。

在模型方面，GQA[^10]、MQA[^24] 和 MoE[^14] 让多个输入向量共享一个矩阵，稀疏注意力和潜在注意力则减少每一步读取的 K/V 数据[^41][^42]。Rethinking 认为潜在注意力和 MoE 把大部分推理时间从 attention 上移走[^42]，Sieve 则在 PIM 上调度 MoE 专家[^43]。在多个输入向量之间共享矩阵会提高 GEMV 的每字节操作数，我们的结果展示了这在多大程度上削弱了 bank 级 PIM 对 GQA 和 MoE 的优势。

![Figure 12](imgs/arxiv-2612-31869/fig12.svg)

**Figure 12**: Mixtral-8x7B 专家层随每个专家 token 数的变化：(a) 调优相对固定映射的增益；(b) 相对 GPU 的加速比。

## VIII 结论

本文刻画了 GQA 在 bank 级 PIM 架构上的性能。其代价取决于批大小与每个设备的 KV 头数之积是否达到 PIM 组的数量。低于该阈值时，attention 在短上下文下受乘累加运算限制，此时数据映射带来的收益甚微。在长上下文下，数据移动成为瓶颈，优化映射可显著降低其代价。端到端来看，GQA 缩小了 PIM 可加速的时间份额，因此选择哪些层放在 PIM 上比映射更重要；更大的批或每个模型更少的设备可使 attention 保持在该阈值之上。MoE 专家层只有在每个专家仅几个 token 时才有收益。每个 bank 配备更多乘法器，以及能对组大小建模的编译器，将可应对剩余的成本。

## 致谢

我们声明，使用了 Claude（Anthropic）来润色论文写作并编写绘图脚本。作者审阅并对所有代码、数据和文本负责。

---

## 参考文献

[^1]: **[1]** Z. Yuan, Y. Shang, Y. Zhou, Z. Dong, Z. Zhou, C. Xue, B. Wu, Z. Li, Q. Gu, Y. J. Lee, et al. (2024) Llm inference unveiled: survey and roofline model insights. arXiv preprint arXiv:2402.16363.

[^2]: **[2]** Y. Zhang, L. Lu, R. Zhao, Y. Guo, and Z. Yang (2025) An efficient quantized gemv implementation for large language models inference with matrix core: y. zhang et al.. The Journal of Supercomputing 81 (3), pp. 496.

[^3]: **[3]** J. Park, J. Choi, K. Kyung, M. J. Kim, Y. Kwon, N. S. Kim, and J. H. Ahn (2024) AttAcc! unleashing the power of PIM for batched transformer-based generative model inference. In Proc. Int. Conf. Archit. Support Program. Lang. Oper. Syst. (ASPLOS),

[^4]: **[4]** O. Mutlu, S. Ghose, J. Gómez-Luna, and R. Ausavarungnirun (2022) A modern primer on processing in memory. In Emerging computing: from devices to systems: looking beyond Moore and Von Neumann, pp. 171–243.

[^5]: **[5]** D. Kim, C. Yu, S. Xie, Y. Chen, J. Kim, B. Kim, J. P. Kulkarni, and T. T. Kim (2022) An overview of processing-in-memory circuits for artificial intelligence and machine learning. IEEE Journal on Emerging and Selected Topics in Circuits and Systems 12 (2), pp. 338–353.

[^6]: **[6]** H. Jun, J. Cho, K. Lee, H. Son, K. Kim, H. Jin, and K. Kim (2017) Hbm (high bandwidth memory) dram technology and architecture. In 2017 IEEE International Memory Workshop (IMW), pp. 1–4.

[^7]: **[7]** S. Lee, S.-h. Kang, J. Lee, H. Kim, E. Lee, S. Seo, H. Yoon, S. Lee, K. Lim, H. Shin, J. Kim, O. Seongil, A. Iyer, D. Wang, K. Sohn, and N. S. Kim (2021) Hardware architecture and software stack for PIM based on commercial DRAM technology: industrial product. In Proc. Int. Symp. Comput. Archit. (ISCA),

[^8]: **[8]** P. Yang, S. Durvasula, I. Fernandez, M. Sadrosadati, O. Mutlu, G. Pekhimenko, and C. Giannoula (2026) DCC: data-centric compilation of machine learning kernels for processing-in-memory architectures. In Proc. Int. Symp. Comput. Archit. (ISCA), External Links: [Link](https://arxiv.org/abs/2511.15503)

[^9]: **[9]** J. Cordonnier, A. Loukas, and M. Jaggi (2020) Multi-head attention: collaborate instead of concatenate. arXiv preprint arXiv:2006.16362.

[^10]: **[10]** J. Ainslie, J. Lee-Thorp, M. De Jong, Y. Zemlyanskiy, F. Lebrón, and S. Sanghai (2023) Gqa: training generalized multi-query transformer models from multi-head checkpoints. In Proceedings of the 2023 conference on empirical methods in natural language processing, pp. 4895–4901.

[^11]: **[11]** S. Mu and S. Lin (2025) A comprehensive survey of mixture-of-experts: algorithms, theory, and applications. arXiv preprint arXiv:2503.07137.

[^12]: **[12]** A. Grattafiori, A. Dubey, A. Jauhri, A. Pandey, A. Kadian, A. Al-Dahle, A. Letman, A. Mathur, A. Schelten, A. Vaughan, et al. (2024) The llama 3 herd of models. arXiv preprint arXiv:2407.21783.

[^13]: **[13]** A. Y. Qwen, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Li, D. Liu, F. Huang, H. Wei, et al. (2025) Qwen2. 5 technical report. arXiv preprint arXiv:2412.15115, pp. 2412–15115.

[^14]: **[14]** A. Q. Jiang, A. Sablayrolles, A. Roux, A. Mensch, B. Savary, C. Bamford, D. S. Chaplot, D. d. l. Casas, E. B. Hanna, F. Bressand, et al. (2024) Mixtral of experts. arXiv preprint arXiv:2401.04088.

[^15]: **[15]** S. Yun, K. Kyung, J. Cho, J. Choi, J. Kim, B. Kim, S. Lee, K. Sohn, and J. H. Ahn (2024) Duplex: a device for large language models with mixture of experts, grouped query attention, and continuous batching. In Proc. IEEE/ACM Int. Symp. Microarchit. (MICRO), External Links: [Link](https://arxiv.org/abs/2409.01141)

[^16]: **[16]** N. Shazeer (2019) Fast transformer decoding: one write-head is all you need. arXiv preprint arXiv:1911.02150.

[^17]: **[17]** M. He, C. Song, I. Kim, C. Jeong, S. Kim, I. Park, M. Thottethodi, and T. Vijaykumar (2020) Newton: a dram-maker’s accelerator-in-memory (aim) architecture for machine learning. In 2020 53rd Annual IEEE/ACM International Symposium on Microarchitecture (MICRO), pp. 372–385.

[^18]: **[18]** Y. Kim, V. Seshadri, D. Lee, J. Liu, and O. Mutlu (2012) A case for exploiting subarray-level parallelism (salp) in dram. ACM SIGARCH Computer Architecture News 40 (3), pp. 368–379.

[^19]: **[19]** Y. Ryu, S. Ahn, J. H. Lee, J. Park, Y. K. Kim, H. Kim, Y. G. Song, H. Cho, S. Cho, S. H. Song, et al. (2023) A 16 gb 1024 gb/s hbm3 dram with source-synchronized bus design and on-die error control scheme for enhanced ras features. IEEE Journal of Solid-State Circuits 58 (4), pp. 1051–1061.

[^20]: **[20]** Y. Kwon, S. H. Lee, J. Lee, S. Kwon, J. M. Ryu, J. Son, O. Seongil, H. Yu, H. Lee, S. Y. Kim, et al. (2021) 25.4 a 20nm 6gb function-in-memory dram, based on hbm2 with a 1.2 tflops programmable computing unit using bank-level parallelism, for machine learning applications. In 2021 IEEE International Solid-State Circuits Conference (ISSCC), Vol. 64, pp. 350–352.

[^21]: **[21]** J. S. Bridle (1990) Probabilistic interpretation of feedforward classification network outputs, with relationships to statistical pattern recognition. In Neurocomputing: Algorithms, architectures and applications, pp. 227–236.

[^22]: **[22]** T. Chen and C. Guestrin (2016) Xgboost: a scalable tree boosting system. In Proceedings of the 22nd acm sigkdd international conference on knowledge discovery and data mining, pp. 785–794.

[^23]: **[23]** A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, and I. Polosukhin (2017) Attention is all you need. Advances in neural information processing systems 30.

[^24]: **[24]** N. Shazeer (2019) Fast transformer decoding: one write-head is all you need. Note: arXiv:1911.02150

[^25]: **[25]** N. Shazeer, A. Mirhoseini, K. Maziarz, A. Davis, Q. Le, G. Hinton, and J. Dean (2017) Outrageously large neural networks: the sparsely-gated mixture-of-experts layer. arXiv preprint arXiv:1701.06538.

[^26]: **[26]** H. Luo, Y. C. Tuğrul, F. Bostancı, A. Olgun, A. G. Yağlıkçı, and O. Mutlu (2023) Ramulator 2.0: a modern, modular, and extensible DRAM simulator. Note: arXiv:2308.11030

[^27]: **[27]** C. Lammie, H. Benmeziane, W. A. Simon, and I. Boybat (2026) On design principles for efficient heterogeneous dram-pim-gpu systems. In 2026 IEEE 39th International System-on-Chip Conference (SOCC), pp. 1–6.

[^28]: **[28]** Z. Fan, G. Gagnon, Z. Liu, and L. Liu (2025) Sparse attention remapping with clustering for efficient llm decoding on pim. arXiv preprint arXiv:2505.05772.

[^29]: **[29]** B. Tom, M. Benjamin, R. Nick, S. Melanie, D. Prafulla, N. Arvind, S. Pranav, S. Girish, A. Amanda, A. Sandhini, et al. (2020) Language models are few-shot learners. Advances in neural information processing systems 33 (1), pp. 1877–1901.

[^30]: **[30]** H. Touvron (2023) Llama: open and efficient foundation language models. arXiv preprint arXiv:2302.13971.

[^31]: **[31]** L. Zhao, Y. Qian, F. Meng, X. Xu, X. Yin, and C. Zhuo (2024) Convfifo: a crossbar memory pim architecture for convnets featuring first-in-first-out dataflow. In 2024 29th Asia and South Pacific Design Automation Conference (ASP-DAC), pp. 824–829.

[^32]: **[32]** J. Malekar, P. Chandarana, M. H. Amin, M. E. Elbtity, and R. Zand (2025) Pim-llm: a high-throughput hybrid pim architecture for 1-bit llms. arXiv preprint arXiv:2504.01994.

[^33]: **[33]** J. Liu, M. Zhou, Y. Pan, C. Yang, L. Josipović, and T. Rosing (2025) OptiPIM: optimizing processing-in-memory acceleration using integer linear programming. In Proceedings of the 52nd Annual International Symposium on Computer Architecture, pp. 867–883.

[^34]: **[34]** C. Shin, J. Song, S. Na, J. Sung, H. Jang, and J. Lee (2025) FALA: locality-aware pim-host cooperation for graph processing with fine-grained column access. In Proceedings of the 58th IEEE/ACM International Symposium on Microarchitecture, pp. 1520–1534.

[^35]: **[35]** A. Kayyam, A. M. Gopal, and M. A. Lewis (2026) Do transformers need three projections? systematic study of qkv variants. arXiv preprint arXiv:2606.04032.

[^36]: **[36]** C. Duan, J. Yang, R. Yang, Y. Wang, Y. Wang, L. Long, Y. Qi, X. He, A. Zhou, X. Wang, et al. (2026) Hpim: heterogeneous processing-in-memory-based accelerator for large language models inference. IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems.

[^37]: **[37]** H. Kwon, K. Koo, J. Kim, W. Lee, M. Lee, G. Jung, H. Lee, Y. Jung, J. Park, Y. Song, et al. PIMphony: overcoming bandwidth and capacity inefficiency in PIM-based long-context LLM inference system. Note: arXiv:2412.20166

[^38]: **[38]** I. Jung, J. Min, and J. Kim (2026) NOVA: technology-architecture co-design of near-memory processing for attention-SSM-MoE hybrid LLM inference. Note: arXiv:2608.22613

[^39]: **[39]** K. Asifuzzaman, N. R. Miniskar, A. R. Young, F. Liu, and J. S. Vetter (2023) A survey on processing-in-memory techniques: advances and challenges. Memories-Materials, Devices, Circuits and Systems 4, pp. 100022.

[^40]: **[40]** Y. Shin, D. Kang, and H. Sung (2025) ATiM: autotuning tensor programs for processing-in-DRAM. In Proc. Int. Symp. Comput. Archit. (ISCA), External Links: [Link](https://arxiv.org/abs/2412.19630)

[^41]: **[41]** Z. Fan, G. Gagnon, Z. Liu, and L. Liu (2025) Sparse attention remapping with clustering for efficient LLM decoding on PIM. Note: arXiv:2505.05772

[^42]: **[42]** S. Yun, S. Park, H. Nam, Y. Lee, G. Lee, K. Kyung, S. Kim, N. S. Kim, J. Kim, H. Kim, et al. (2025) Rethinking LLM inference bottlenecks: insights from latent attention and mixture-of-experts. Note: arXiv:2507.15465

[^43]: **[43]** J. Kim, R. Lacouture, G. Zhang, G. Sohn, Q. Zhang, S. Gandhi, C. Kozyrakis, and K. Olukotun (2026) Sieve: dynamic expert-aware PIM acceleration for evolving mixture-of-experts models. Note: arXiv:2605.11277
