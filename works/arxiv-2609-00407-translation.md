---
title: "DynaNDE: 面向批处理 MoE 推理的动态近数据专家调度"
sourceTitle: "DynaNDE: Dynamic Near-Data Expert Scheduling for Batched MoE Inference"
url: "https://arxiv.org/abs/2609.00407"
sourceUrl: "https://arxiv.org/abs/2609.00407"
author: "Xiaoyang Lu, Belthangady Akash Vi Narayana Pai, Xian-He Sun"
date: "2026-08-31"
language: "zh-CN"
sourceLanguage: "en"
translator: "Claude (Opus 5)"
translationDate: "2026-09-03"
pipelineRunId: "20260903-143305-arxiv-2609.00407"
pipelineSource: "translate/20260903-143305-arxiv-2609.00407/works-ready/arxiv-2609-00407-translation.md"
sourceFigureCount: 13
tags:
  - MoE
  - 近数据处理
  - 推理优化
  - 异构系统
  - 硬件加速
---

# DynaNDE: 面向批处理 MoE 推理的动态近数据专家调度

DOI: [XXXXXXX.XXXXXXX](https://doi.org/XXXXXXX.XXXXXXX) ISBN: 978-1-4503-XXXX-X/2018/06

Xiaoyang Lu Affiliation: Illinois Institute of Technology, Chicago, Illinois, USA email: [xlu40@illinoistech.edu](mailto:xlu40@illinoistech.edu), Belthangady Akash Vi Narayana Pai Affiliation: Illinois Institute of Technology, Chicago, Illinois, USA email: [bnarayanapai@hawk.illinoistech.edu](mailto:bnarayanapai@hawk.illinoistech.edu) and Xian-He Sun Affiliation: Illinois Institute of Technology, Chicago, Illinois, USA email: [sun@illinoistech.edu](mailto:sun@illinoistech.edu)

2018

###### 摘要

混合专家模型（Mixture-of-Experts, MoE）能够实现大语言模型（Large Language Model, LLM）推理的高效扩展，但在部署于神经处理单元（Neural Processing Unit, NPU）系统时会遭受严重的数据移动开销。近数据处理（Near-Data Processing, NDP）通过 NPU-NDP 协同执行提供了一种有前景的方式来缓解这一瓶颈。然而，现有的 NPU-NDP MoE 系统并未充分考虑硬件异构性、动态专家级并发以及批处理推理过程中的时序专家复用。

本文提出了 DynaNDE，一个动态近数据专家调度框架，利用 NPU-NDP 协作来加速批处理 MoE 推理。DynaNDE 引入了一个分析性能模型，捕获协同 NPU-NDP 执行中的硬件异构性、数据移动成本以及通信-计算重叠。在该模型的指导下，DynaNDE 动态确定每层专家在 NPU 和 NDP 之间的调度，同时考虑专家级并发。DynaNDE 还集成了复用感知的运行时，当专家驻留在 NPU 内存中时避免冗余的参数移动。

实验结果表明，DynaNDE 相比最先进的 NPU-NDP MoE 服务框架实现了显著的吞吐量提升，在预填充和解码阶段分别达到平均 2.6 $\times$ 和 2.2 $\times$ 的加速比。

## 1. 引言

大语言模型（LLM）在各种应用中取得了显著成功，包括自然语言理解 [^5] [^27] [^26]、机器翻译 [^6] [^1] 和代码生成 [^20] [^2] [^12]。这一成功主要得益于模型规模的空前增长，使 LLM 能够捕获丰富的上下文和语义关系。LLM 推理通常施加很高的计算需求。为了支持这些计算需求，LLM 推理通常依赖于专用加速器，如 GPU、TPU 和神经处理单元（NPU）。在本文中，我们使用 NPU 作为此类计算加速器的通用术语。然而，持续扩展模型容量引入了巨大的计算和内存需求，对高效部署提出了重大挑战 [^35] [^30]。

混合专家模型（Mixture-of-Experts, MoE）架构 [^8] [^15] [^33] [^4] 已成为扩展 LLM 的高效方法。与为每个 token 激活所有参数的传统密集模型不同，MoE 层由多个独立的前馈网络（专家）和一个轻量级门控函数（gating function）组成，该门控函数为每个输入 token 选择性地激活一个专家子集。这种条件计算显著增加了模型容量，而不会成比例地增加计算成本。然而，大量的专家参数大大增加了内存需求，使得将所有专家托管在 NPU 内存中变得不可行。因此，MoE 推理通常依赖于参数卸载（parameter offloading），其中选定的专家根据门控决策从外部内存设备顺序传输到 NPU 内存 [^29] [^28] [^17]。虽然这种方法缓解了 NPU 的内存约束，但由此产生的专家参数传输引入了大量的数据移动开销，导致 NPU 停顿并降低整体 MoE 推理性能。图 1 显示了一个已分析的 MoE 推理工作负载的执行时间分布，突出显示专家参数传输主导了整体延迟。

图 1. DeepSeek 推理的执行时间分解。

近数据处理（NDP）通过将计算单元直接集成到内存设备中，提供了一种有前景的解决方案来缓解数据移动瓶颈 [^24]。MoNDE [^17] 引入了一个 NPU-NDP 协同框架，用于协作执行专家计算，以减少 MoE 推理中的数据移动开销。尽管取得了这一进展，MoNDE 并未充分利用 NDP 的潜力。具体而言，MoNDE 使用的启发式调度机制在确定 NPU 和 NDP 之间的专家分配时，缺乏统一优化来联合考虑以下因素：硬件异构性、专家参数和激活传输，以及批处理 MoE 推理中固有的动态专家门控行为和专家级并发。这一局限性导致次优调度，使此类异构系统的全部性能潜力未被充分挖掘。此外，MoNDE 忽略了专家复用，未能利用已驻留在 NPU 内存中的专家，从而导致冗余的参数传输。

在本文中，我们提出了 DynaNDE，这是一个用于在 NPU-NDP 系统中高效批处理 MoE 推理的动态近数据专家调度框架。DynaNDE 具有以下关键特性。

- 性能建模。DynaNDE 引入了一个统一的分析性能模型，联合捕获硬件异构性、专家参数和激活传输，以及 NPU 和 NDP 执行之间的重叠。该模型为动态调度决策提供定量指导，以最小化推理延迟。
- 运行时调度。在性能模型的指导下，DynaNDE 根据 MoE 模型的每层专家激活情况，在运行时动态确定 NPU 和 NDP 之间的专家调度。这种自适应调度通过利用 NPU-NDP 协作来提高性能，同时考虑批处理 MoE 推理中固有的专家级并发。
- 复用感知。DynaNDE 将已经驻留在 NPU 内存中的专家的感知纳入调度过程。这一机制避免了冗余的参数传输，减少了通信开销并提高了调度效率。
- 性能提升。相比 MoNDE [^17]（最先进的 NPU-NDP MoE 服务框架），DynaNDE 在预填充和解码阶段分别实现了平均 2.6 $\times$ 和 2.2 $\times$ 的加速比。

## 2. 背景与动机

### 2.1. 混合专家模型

混合专家模型（MoE）[^8] [^15] [^33] [^4] 已成为扩展大语言模型（LLM）的高效架构。如图 2 所示，MoE 层用多个独立的前馈网络（FFN）（称为专家）以及一个轻量级门控机制替换了 Transformer 层中的密集前馈网络。对于每个输入 token，门控机制根据路由概率动态地将计算路由到一小部分（top-*k*）专家，实现条件计算。这种稀疏激活使 MoE 模型能够扩展到数万亿参数，而不会成比例地增加计算成本。因此，MoE 已成为大规模推理工作负载的有效设计 [^14]。在实践中，MoE 推理通常以批处理方式执行以最大化吞吐量，在每个推理步骤中服务多个并发请求。

MoE 的一种常见部署策略是将稀疏但庞大的专家参数存储在外部内存中 [^29] [^28]。在推理过程中，门控机制动态选择专家并触发它们的参数从外部内存按需传输到 NPU 内存。虽然这种卸载策略使大型 MoE 模型能够在内存受限的 NPU 上运行，但它会产生大量的数据移动开销，导致计算资源严重利用不足 [^14] [^17] [^34]。

![Refer to caption](works/imgs/arxiv-2609-00407/figure-2-moe-structure.png)

图 2. MoE 层用多个专家和一个门控函数替换了密集 FFN，该门控函数为每个 token 选择一小部分（top-2）专家。

### 2.2. 用于 MoE 推理的近数据处理

近数据处理（NDP）已被提出作为一种互补的计算范式，它将轻量级处理单元直接集成到内存设备附近 [^9] [^3] [^17] [^24] [^25] [^32] [^31] [^11] [^13] [^18] [^10]。当应用于 MoE 推理时，NDP 使专家计算能够在内存附近进行，从而减少内存设备和 NPU 之间昂贵的参数传输。

图 3. MoE 推理中的 (a) PMove 和 (b) AMove。

图 4. (a) PMove 和 (b) AMove 执行时间线。

在传统的基于 NPU 的执行中，如图 3(a) 所示，专家参数在每次执行前按需从内存设备传输到 NPU（参数移动，PMove），产生大量延迟并导致流水线停顿，如图 4(a) 所示。相比之下，基于 NDP 的执行引入了激活移动（Activation Movement, AMove），如图 3(b) 所示，它仅在 NPU 和 NDP 单元之间传输激活值（来自前一注意力层的输出）。基于 NDP 的专家执行的结果随后传输回 NPU 以进行后续的 Transformer 操作。由于激活值比专家参数小得多，AMove 显著减少了数据移动开销，为加速 MoE 推理提供了机会，如图 4(b) 所示。

图 5. DeepSeek [^4] 中层 0 和层 1 的预填充 (a-b) 和解码 (c-d) 阶段的专家级并发（top-5）。

在批处理 MoE 推理中，NPU 和 NDP 设备都可以并发执行专家，实现更高的利用率并减少端到端延迟。然而，NPU-NDP 协同执行引入了几个关键的调度挑战：(1) 异构性，其中 NPU 和 NDP 之间的计算吞吐量不同，并且由于数据量不同，PMove 和 AMove 之间的数据传输开销也不同；(2) 专家级并发，其中分配给每个专家的并发 token 请求数量在一层内变化很大，并且在不同层之间也动态变化。此外，预填充阶段（批次中所有序列的所有 token 并发处理，专家可能收到数百个请求）与解码阶段（每次迭代每个序列只生成一个 token，并发度降至每个专家只有几个请求）之间存在巨大差异（如图 5 所示）。(3) 时序复用，这出现在解码阶段，频繁请求的专家可能在迭代之间保持缓存在 NPU 内存中，这是现有 MoE 服务框架中的常见优化 [^14] [^34]。

### 2.3. 异构系统中的 MoE 调度

MoNDE [^17] 利用 NPU-NDP 协作来分配专家执行并缓解 MoE 推理中的数据移动瓶颈。对于批处理 MoE 推理中的每一层，MoNDE 通过 PMove 将最频繁请求的专家调度到 NPU，而其余专家通过 AMove 在 NDP 单元上执行。然而，传输到 NPU 的专家数量仅由 PCIe 到 NDP 的带宽比确定。这种粗粒度的启发式方法没有考虑硬件异构性、动态专家级并发或时序复用，导致专家放置次优并在批处理 MoE 推理中造成显著的性能损失。更广泛地说，HybriMoE [^34] 探索了异构 CPU-GPU 系统中的 MoE 调度，采用缓存和请求感知策略。最近的工作 [^7] 还探索了 GPU-NDP 系统中的上下文感知专家放置，其中预填充阶段的激活统计信息指导解码阶段的专家映射。然而，这些方法仍然依赖于启发式策略，没有显式建模异构计算和通信权衡。

为了克服这些局限性，DynaNDE 引入了一个分析性能模型，该模型刻画了硬件异构性、计算和数据传输成本，以及 NPU 和 NDP 之间的重叠。基于此模型，DynaNDE 为异构系统提供动态专家调度，同时考虑批处理 MoE 推理中固有的专家级并发和时序复用。

## 3. 分析性能模型

表 1. 关键符号。

| 符号 | 定义 |
| --- | --- |
| $E$ | 激活的专家。 |
| $N$ | 分配给 NPU 的专家。 |
| $OP(i)$ | 专家 $i$ 的操作量。 |
| $P_{\text{NPU}}$, $P_{\text{NDP}}$ | NPU/NDP 计算吞吐量。 |
| $V_{\text{exp}}$ | 专家参数大小。 |
| $V_{\text{Ain}}$, $V_{\text{Aout}}$ | 输入/输出激活量。 |
| $BW$ | 互连带宽。 |
| $T_{\text{NPU}}(i)$ | 专家 $i$ 的 NPU 计算时间。 |
| $T_{\text{NDP}}(i)$ | 专家 $i$ 的 NDP 计算时间。 |
| $T_{\text{PMove}}(i)$ | 专家 $i$ 的 PMove 延迟。 |
| $T_{\text{AinMove}}$ | 输入 AMove 延迟。 |
| $T_{\text{AoutMove}}$ | 输出 AMove 延迟。 |
| $T_{\text{NPU-front}}$ | NPU 侧阶段 2 延迟。 |
| $T_{\text{NDP-cmp}}$ | NDP 侧阶段 2 计算延迟。 |
| $T_{\text{layer}}$ | MoE 层延迟。 |
|  |  |

为了指导运行时调度决策，我们提出了一个分析性能模型，该模型定量估计 NPU-NDP 协作下 MoE 推理的延迟。该模型捕获 (1) 两个设备上的计算成本，(2) 参数和激活传输的通信开销，以及 (3) NPU 路径内以及跨 NPU-NDP 执行的通信-计算重叠。表 1 总结了分析模型中使用的关键符号。

### 3.1. 延迟组件

计算延迟。专家 $i$ 在 NPU 或 NDP 上的执行时间表示为

$$
T_{\text{NPU}}(i)=\frac{OP(i)}{P_{\text{NPU}}},\quad T_{\text{NDP}}(i)=\frac{OP(i)}{P_{\text{NDP}}}.
$$

$OP(i)$ 表示与专家 $i$ 相关联的总操作量，涵盖该层内路由到该专家的所有 token，从而纳入了专家级并发。

通信延迟。通信延迟包括每个专家的参数移动（PMove）和一个 MoE 层的激活移动：

$$
T_{\text{PMove}}(i)=\frac{V_{\text{exp}}}{BW},\quad T_{\text{AinMove}}=\frac{V_{\text{Ain}}}{BW},\quad T_{\text{AoutMove}}=\frac{V_{\text{Aout}}}{BW}.
$$

$T_{\text{PMove}}(i)$ 表示专家 $i$ 的参数移动延迟，其中 $V_{\text{exp}}$ 是每个专家的参数大小。对于已经从早期计算中驻留在 NPU 内存中的专家，$T_{\text{PMove}}(i)$ 设置为 $0$，反映了分析模型中的复用感知。$T_{\text{AinMove}}$ 和 $T_{\text{AoutMove}}$ 分别表示一个 MoE 层的输入和输出激活移动延迟，其中 $V_{\text{Ain}}$ 和 $V_{\text{Aout}}$ 表示该层批次中的总输入和输出激活量。参数和激活传输均使用相同的互连带宽 $BW$ 建模。

### 3.2. NPU-NDP 协同执行模型

![Refer to caption](works/imgs/arxiv-2609-00407/figure-6-overlap-execution.png)

图 6. 一个 MoE 层的 NPU-NDP 协同执行流程。

由于 NPU 和 NDP 设备之间的参数和激活传输都使用共享的 PCIe/CXL 链路，并发的数据传输会导致带宽竞争。为了避免这种情况，如图 6 所示，我们将 NPU-NDP 协同执行组织为避免竞争的流程：首先将输入激活传输到 NDP（阶段 1：NDP 输入暂存）；然后 NPU PMove-计算流水线与 NDP 计算并行进行（阶段 2：重叠的 NPU-NDP 执行）；在所有 PMove 传输完成后，将输出激活传输回 NPU（阶段 3：输出完成）。这种执行流程捕获了 NPU 路径内的通信-计算重叠以及跨 NPU 和 NDP 路径的执行重叠，同时避免了参数和激活传输之间的竞争。

假设前 $N$ 个激活的专家被分配给 NPU 并按顺序排列为 $i=1,\ldots,N$，而其余专家被分配给 NDP 并索引为 $j=N+1,\ldots,|E|$，一个 MoE 层的总延迟分解为三个阶段：

$$
T_{\text{layer}}=T_{1}+T_{2}+T_{3}.
$$

阶段 1 对应于 NDP 执行的输入激活传输：

$$
T_{1}=T_{\text{AinMove}}.
$$

阶段 2 建模 NPU PMove-计算流水线（不包括最后的 NPU 专家计算）与 NDP 计算之间的重叠。此阶段的 NPU 侧延迟为

$$
T_{\text{NPU-front}}=T_{\text{PMove}}(1)+\max\!\left(\sum_{i=2}^{N}T_{\text{PMove}}(i),\;\sum_{i=1}^{N-1}T_{\text{NPU}}(i)\right).
$$

其中第一项表示流水线头部，max 项捕获了剩余参数传输与正在进行的 NPU 计算之间的主导重叠。此阶段的 NDP 侧延迟为

$$
T_{\text{NDP-cmp}}=\sum_{j=N+1}^{|E|}T_{\text{NDP}}(j).
$$

因此，阶段 2 的延迟为

$$
T_{2}=\max\!\left(T_{\text{NPU-front}},\;T_{\text{NDP-cmp}}\right).
$$

阶段 3 建模输出激活传输与最后的 NPU 专家计算之间的重叠。由于输出激活传输只能在所有 PMove 传输完成后开始，因此阶段 3 的延迟为

$$
T_{3}=\max\!\left(T_{\text{AoutMove}},\;T_{\text{NPU}}(N)\right).
$$

通过对所有三个阶段的延迟进行建模，DynaNDE 旨在通过在 NPU 和 NDP 设备之间动态调度专家来最小化总层延迟 $T_{\text{layer}}$。

要点。分析性能模型同时捕获了 (1) NPU 路径内的通信-计算重叠以及 (2) NPU 和 NDP 之间的跨设备执行重叠，同时明确避免了共享 PCIe/CXL 链路上参数和激活传输之间的竞争。它作为一个面向调度的抽象，捕获了异构 NPU-NDP 系统的主导延迟因素，并指导动态的每层专家分配。

## 4. DynaNDE 设计

### 4.1. 架构概览

图 7. NPU-NDP 系统概览。

图 7 展示了为高效 MoE 推理设计的 NPU-NDP 协同系统。在这项工作中，我们考虑一个配置，由主机 CPU、NPU 和通过高带宽 PCIe/CXL 互连连接的 NDP 设备组成。主机 CPU 运行 DynaNDE 运行时，对于每个 MoE 层，在分析性能模型的指导下动态确定 NPU 和 NDP 之间的专家分配，以最大化重叠并最小化数据移动开销。NDP 设备集成了 CXL 控制器、NDP 控制器、MAC 阵列、暂存缓冲区、内存控制器和 DRAM。CXL 控制器接收主机发出的 NDP 请求并将其转发给 NDP 控制器，后者解码命令、发出内存访问、将数据块加载到暂存区并触发 MAC 阵列上的专家计算。内存控制器管理暂存区和 DRAM 之间的数据移动。在推理过程中，NPU 执行参数传输到 NPU 的专家，而 NDP 使用流式激活在内存附近执行其余专家。详细的调度公式和算法在下一小节中介绍。

### 4.2. 动态和复用感知调度

算法 1 DynaNDE 专家调度算法

function NPUFront($head$, $S_{\text{PMove}}$, $S_{\text{NPU}}$, $tail$, $p$)

  if $p==0$ then

   return $0$   

   $middle\leftarrow\max(S_{\text{PMove}}-head,\;S_{\text{NPU}}-tail)$

  return $head+middle$

procedure DynaNDE-Schedule($E$)

  for each expert $i\in E$ do

    $s(i)\leftarrow T_{\text{NDP}}(i)-\big(T_{\text{NPU}}(i)+T_{\text{PMove}}(i)\big)$ $\triangleright$ 评分   

  Sort $E$ by $s(i)$ in descending order; denote $e_{1},\dots,e_{|E|}$

   $p^{\star}\leftarrow 0$;  $T_{\text{layer}}^{\star}\leftarrow+\infty$

   $S_{\text{PMove}},S_{\text{NPU}},head,tail\leftarrow 0$

   $S_{\text{NDP}}\leftarrow\sum_{j=1}^{|E|}T_{\text{NDP}}(e_{j})$ $\triangleright$ 所有专家最初在 NDP 上

  for $p\leftarrow 0$ to $|E|$ do

   if $p==0$ then

      $T_{\text{layer}}\leftarrow T_{\text{AinMove}}+S_{\text{NDP}}+T_{\text{AoutMove}}$

   else if $p==|E|$ then

      $T_{\text{NPU-front}}\leftarrow\textsc{NPUFront}(head,S_{\text{PMove}},S_{\text{NPU}},tail,p)$       $T_{\text{layer}}\leftarrow T_{\text{NPU-front}}+tail$

   else

      $T_{\text{NPU-front}}\leftarrow\textsc{NPUFront}(head,S_{\text{PMove}},S_{\text{NPU}},tail,p)$       $T_{\text{NDP-cmp}}\leftarrow S_{\text{NDP}}$       $T_{2}\leftarrow\max(T_{\text{NPU-front}},\;T_{\text{NDP-cmp}})$       $T_{3}\leftarrow\max(T_{\text{AoutMove}},\;tail)$       $T_{\text{layer}}\leftarrow T_{\text{AinMove}}+T_{2}+T_{3}$    

   if $T_{\text{layer}}<T_{\text{layer}}^{\star}$ then

      $T_{\text{layer}}^{\star}\leftarrow T_{\text{layer}}$;  $p^{\star}\leftarrow p$ $\triangleright$ 记录最低延迟    

   if $p<|E|$ then

      $i\leftarrow e_{p+1}$ $\triangleright$ 将下一个专家（已排序）分配给 NPU

      $S_{\text{PMove}}\leftarrow S_{\text{PMove}}+T_{\text{PMove}}(i)$       $S_{\text{NPU}}\leftarrow S_{\text{NPU}}+T_{\text{NPU}}(i)$       $tail\leftarrow T_{\text{NPU}}(i)$       $S_{\text{NDP}}\leftarrow S_{\text{NDP}}-T_{\text{NDP}}(i)$

     if $p==0$ then

       $head\leftarrow T_{\text{PMove}}(i)$           

  return $\{e_{1},\dots,e_{p^{\star}}\}$ $\triangleright$ 分配给 NPU 的专家集合

为了最小化公式 3 中定义的层延迟，DynaNDE 将每层专家调度形式化为 NPU-NDP 专家分配的优化问题。给定路由后激活的专家集合 $E$，目标是确定哪些专家应在 NPU 上执行，哪些应在 NDP 上执行，使得在所提出的分析模型下总层延迟最小化。这种形式化联合捕获了硬件异构性、专家级并发、通信成本、通信-计算重叠以及专家复用，使 DynaNDE 能够直接在分析延迟模型的指导下做出调度决策。

DynaNDE 通过复用感知排序和基于前缀扫描的搜索在运行时高效地解决这一优化问题。在门控函数确定 token 路由分布并识别一层的激活专家集合 $E$ 后，DynaNDE 首先为计算和通信导出每个专家的时间组件，然后为每个专家计算一个复用感知的偏好分数，并按其在 NPU 上执行时的预期收益降序排序专家。接下来，它执行迭代前缀扫描以评估跨 NPU 和 NDP 的候选专家分配配置，其中使用公式 3 中的层延迟公式评估每个配置。我们采用前缀扫描评估作为在线调度设计选择：它避免了指数搜索，同时保留了分析模型捕获的主导延迟因素，在实践中实现了低开销的每层调度。最后，它选择最小化总层延迟的配置，同时考虑专家复用以避免冗余的参数传输。这一过程使 DynaNDE 能够动态平衡 NPU 和 NDP 工作负载，并以低运行时开销确定每层的延迟最小化专家分配。

算法 1 详细说明了 DynaNDE 如何基于专家激活和复用感知来解决每层专家调度优化问题。对于每个激活的专家 $i\in E$，DynaNDE 首先从分析模型导出三个时间组件：计算延迟 $T_{\text{NPU}}(i)$ 和 $T_{\text{NDP}}(i)$，以及复用感知的参数移动延迟 $T_{\text{PMove}}(i)$。然后，它计算一个复用感知的偏好分数（第 7-8 行），其中 $s(i)$ 量化了当专家 $i$ 在 NPU 而非 NDP 上执行时的预期延迟减少。激活传输成本 $T_{\text{AinMove}}$ 和 $T_{\text{AoutMove}}$ 从此分数中排除，因为它们是层级成本，每当 NDP 执行参与时都会产生，因此不影响专家的相对排序。对于已经驻留在 NPU 内存中的专家，$T_{\text{PMove}}(i)$ 设置为零，因此复用自然纳入分数中。然后按 $s(i)$ 降序排序专家（第 9 行），优先考虑那些在 NPU 上执行时产生更大收益的专家。

排序后，DynaNDE 初始化用于评估候选调度配置的变量。变量 $p^{\star}$ 记录排序专家列表中的最优分割点，$T_{\text{layer}}^{\star}$ 存储相应的最小层延迟（第 10 行）。DynaNDE 还初始化累积变量，跟踪当前配置的总参数移动延迟（$S_{\text{PMove}}$）、总 NPU 计算延迟（$S_{\text{NPU}}$）和总 NDP 计算延迟（$S_{\text{NDP}}$）。最初，假设所有专家在 NDP 上执行，因此 $S_{\text{NDP}}$ 初始化为所有激活专家的总 NDP 计算延迟（第 12 行）。进一步维护两个辅助变量 $head$ 和 $tail$，分别记录第一个参数传输延迟和最近的 NPU 计算延迟。这些变量捕获分析模型中 NPU PMove-计算流水线的前端和尾部组件。

然后，DynaNDE 执行迭代前缀扫描以探索所有可能的 NPU-NDP 专家分配配置并评估其相应的层延迟（第 13-34 行）。对于每个前缀长度 $p$，排序顺序中的前 $p$ 个专家被分配给 NPU，而其余专家被分配给 NDP。如果 $p=0$，所有专家在 NDP 上执行，层延迟计算为输入激活传输、NDP 计算和输出激活传输之和。如果 $p=|E|$，所有专家在 NPU 上执行，层延迟变为完整的 NPU PMove-计算流水线延迟。否则，对于混合 NPU-NDP 情况，DynaNDE 使用 NPUFront 函数（第 1-5 行）评估阶段 2 中的 NPU 侧延迟，该函数计算流水线头部以及剩余参数传输与正在进行的 NPU 计算之间的主导重叠。阶段 2 中的 NDP 侧延迟由剩余 NDP 计算时间 $S_{\text{NDP}}$ 给出。基于避免竞争的协同执行流程，然后使用公式 3 中的三阶段公式评估总层延迟：阶段 1 中的输入激活传输、阶段 2 中的重叠 NPU-NDP 执行以及阶段 3 中输出激活传输与最后的 NPU 专家计算之间的重叠。

每当找到低于当前最佳值的 $T_{\text{layer}}$ 时，最优分割点 $p^{\star}$ 及其对应的最小层延迟 $T_{\text{layer}}^{\star}$ 就会更新（第 25-26 行）。然后，DynaNDE 将排序顺序中的下一个专家 $e_{p+1}$ 增量分配给 NPU 并更新累积变量以评估下一个配置（第 27-34 行）。具体而言，$S_{\text{PMove}}$ 和 $S_{\text{NPU}}$ 增加新分配专家的参数移动和计算延迟，而 $S_{\text{NDP}}$ 减少其相应的 NDP 计算时间。变量 $tail$ 更新为最近的 NPU 计算延迟，当 NPU 路径变为活动时，$head$ 初始化为第一个参数移动延迟。这种增量更新过程允许 DynaNDE 高效地评估每个候选配置，在排序后保持线性时间复杂度。

最后，一旦遍历了所有专家，排序顺序中的前 $p^{\star}$ 个专家被选为分配给 NPU 的最优子集，而其余专家在 NDP 设备上执行，形成最小化整体层延迟的配置（第 35 行）。确定此分配后，执行遵循分析模型定义的相同避免竞争的 NPU-NDP 流程，PMove 和 AMove 在单独的阶段调度，以避免共享 PCIe/CXL 链路上的干扰。这种一致性确保了用于调度和评估的执行流程与分析性能模型一致。

DynaNDE 采用基于前缀扫描的搜索以实现低开销的在线调度。详尽搜索所有可能的 NPU-NDP 专家分配会产生指数复杂度，对于每层运行时决策制定不切实际。相反，DynaNDE 首先从复用感知偏好分数导出优先级顺序，然后仅评估该顺序中的候选分割点。这种设计降低了调度复杂度，同时保留了分析模型捕获的关键延迟驱动因素。因此，DynaNDE 在异构 NPU-NDP 系统的专家调度中，在低调度开销和解决方案质量之间实现了实际平衡。

要点。DynaNDE 将每层异构专家调度形式化为所提出的分析性能模型下的优化问题，并通过复用感知专家排序和候选 NPU-NDP 专家分配的基于前缀扫描的评估在运行时高效地解决它。

### 4.3. 运行时集成

DynaNDE 实现为主机侧运行时调度框架，在门控函数确定激活的专家集合后，每个 MoE 层调用一次。主机作为异构 NPU-NDP 系统的控制点，并通过运行时驱动程序协调专家执行。在确定每层专家分配后，主机协调两个设备上的执行。对于 NDP 分配的专家，主机将输入激活暂存在 NDP 内存中，生成相应的 NDP 请求，并通过 CXL 接口发出。NDP 控制器解码这些请求，将操作数提取到暂存缓冲区，并在 MAC 阵列上调用专家计算。结果写回内存，完成信号返回主机。并行地，NPU 执行分配给 NPU 侧的专家，而主机协调执行以避免共享 PCIe/CXL 链路上 PMove 和 AMove 之间的干扰。为了保持与现有 NPU-NDP 系统的兼容性，DynaNDE 重用了先前工作 [^17] 中引入的 NDP 指令接口和执行机制，因此不需要更改底层 NDP 硬件数据路径。

在层初始化期间，主机在 NDP 内存空间中为专家参数和输入/输出激活分配专用内存区域。这些区域跨 DRAM 存储体映射，以减少参数和激活访问之间的存储体冲突。由于 DynaNDE 仅修改主机侧调度逻辑，同时保留现有的指令接口和 NDP 执行路径，因此它可以以低额外运行时开销集成到 NPU-NDP 系统中。

## 5. 评估
### 5.1. 实验设置

表 2. 系统配置。

<table><tbody><tr><th>平台</th><td colspan="2">系统配置</td></tr><tr><th>NPU</th><td colspan="2">4 个脉动阵列，每个 128 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math> 128 MACs，1 GHz</td></tr><tr><th>NDP</th><td>计算</td><td>64 个脉动阵列，每个 4 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math> 4 MACs，1 GHz，264 KB 缓冲区</td></tr><tr><th></th><td>内存</td><td>512 GB/s 带宽，512 GB 容量</td></tr><tr><th>互连</th><td colspan="2">PCIe Gen4 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math> 16</td></tr></tbody></table>

我们采用单 NPU 系统，该系统通过 CXL 扩展内存并配备一个 NDP 设备。表 2 总结了详细的系统配置。NPU 内存中专家驻留的缓存大小默认设置为专家总数的 10%，并采用 LFU（Least Frequently Used，最少使用）替换策略进行管理。为了评估 NPU-NDP 异构系统，我们基于 NeuPIMs [^13] 开发了一个周期精确的模拟器，该模拟器扩展了 DRAMSim3 [^21]，以建模异构执行流中详细的内存和通信行为。我们首先从每个评估的 MoE 模型中收集 token 到专家的激活轨迹。然后将这些轨迹输入模拟器，在相同的系统配置和输入轨迹下，每个评估的框架执行其对应的逐层专家调度/运行时策略。除非另有说明，所有对比框架均在相同的硬件配置、输入轨迹、批处理设置和缓存/内存预算下进行评估，以确保公平比较。所有报告的性能结果均来自该周期精确模拟器，该模拟器捕获了 NPU 执行、NDP 执行、数据移动以及每个 MoE 层在建模的 NPU-NDP 执行流下相应的重叠执行行为。

表 3. 评估的 MoE 模型配置。

|  | Switch-Base [^8] | FLAME-MoE [^16] | DeepSeek [^22] |
| --- | --- | --- | --- |
| 层数 | 12 | 9 | 26 |
| 路由专家数 | 64 | 64 | 64 |
| Top-*k* 专家数 | 1 | 6 | 6 |
| 专家规模 | (768, 3072) | (1024, 704) | (2048, 1408) |

**基线方法。** 我们将 DynaNDE 与四个基线进行比较：（1）NPU，所有激活的专家通过 PMove 传输到 NPU 执行；（2）NDP，所有激活的专家在 NDP 上执行，输入和输出激活值通过 AMove 传输；（3）MoNDE [^17]，一种 NPU-NDP 协同基线，根据固定的 PCIe 到 NDP 带宽比将一部分热门专家分配给 NPU，并将剩余专家卸载到 NDP；（4）HybriMoE [^34]，最初针对 CPU-GPU 系统提出的 MoE 调度方法。我们将其核心调度逻辑适配到 NPU-NDP 异构设置，其中调度由专家请求计数和缓存状态指导：NPU 优先处理缓存的专家，NDP 优先处理请求计数低的未缓存专家，而当 NPU 可用时，传输优先处理请求计数高的未缓存专家到 NPU。MoNDE 和 HybriMoE 代表了异构系统上 MoE 推理的最先进调度框架。将 DynaNDE 与它们进行比较，以验证在统一的分析模型指导调度框架下，动态调度和复用感知的优势。为确保公平性，MoNDE、HybriMoE 和 DynaNDE 在相同的 NPU-NDP 配置和执行约束下进行评估，同时保留每种方法的原始调度意图。

**模型。** 我们使用三个基于 MoE 的大语言模型评估 DynaNDE，这些模型涵盖了多种架构配置：Switch Transformer-Base-64 [^8]、FLAME-MoE-290M-1.3B [^16] 和 DeepSeek-V2-Lite [^22]。表 3 总结了它们的关键架构特征。这些模型在层数、每层路由和激活的专家数以及每个专家的维度上各不相同，使得能够在不同的路由行为、数据移动量和计算强度下进行评估。我们对所有模型使用 DCLM-Baseline 数据集 [^19]。我们在预填充和解码两个阶段评估所有三个模型。默认批大小为 32。对于解码阶段，我们生成 10 个输出 token，以捕获时序复用行为，同时保持评估成本可控。

### 5.2. 性能

![Refer to caption](works/imgs/arxiv-2609-00407/figure-8-results-prefill.png)

图 8. 三个 MoE 模型在预填充阶段的归一化吞吐量。

**端到端性能。** 图 8 显示了预填充阶段的归一化吞吐量，在该阶段，批处理中的所有输入 token 在每层内并发处理。吞吐量归一化到 NPU 基线。我们有以下观察。首先，DynaNDE 在所有基线中始终实现最高吞吐量，相对于 NPU、NDP、MoNDE 和 HybriMoE 平均分别提升 1.8×、2.9×、2.6× 和 1.1×。其次，对于 Switch-Base（每个 token 仅激活一个专家），DynaNDE 相对于 NPU 实现了最大增益（高达 3.8×），因为每个专家的计算量相对较小，PMove 主导了执行成本。DynaNDE 通过选择性地在 NDP 上执行专家来避免不必要的 PMove 传输。第三，随着输入长度增加，DynaNDE 与 NPU 基线之间的吞吐量差距缩小，因为 PMove 开销被更多的 token 计算所分摊，降低了异构系统的相对优势。

![Refer to caption](works/imgs/arxiv-2609-00407/figure-9-results-decode.png)

图 9. 三个 MoE 模型在解码阶段的归一化吞吐量。

图 9 显示了解码阶段的归一化吞吐量，在该阶段，MoE 层为批处理中的每个生成 token 顺序执行。吞吐量归一化到 NPU 基线。我们有三个主要观察。首先，DynaNDE 在所有评估模型中始终实现最高吞吐量，相对于 NPU、NDP、MoNDE 和 HybriMoE 平均分别加速 30.5×、1.1×、2.2× 和 1.4×。其次，DynaNDE 相对于 NPU 基线实现了显著增益，因为在顺序解码期间 NPU 利用率严重不足，性能主要由数据移动而非计算主导。第三，尽管 MoNDE 和 HybriMoE 都在 NPU 和 NDP 之间调度专家，但它们并未始终优于纯 NDP 基线。MoNDE 使用的基于固定带宽比的分区方法在捕获异构资源上专家级通信-计算权衡以及解码期间的复用机会方面能力有限。尽管 HybriMoE 具有复用感知能力，但其启发式调度在不同模型上的鲁棒性有限，突显了启发式驱动设计的局限性。

图 10. 解码阶段分配给 NPU 的激活专家比例，分解为产生 PMove 的分配（NPU-PMove）和启用复用的分配（NPU-Reuse）。

为了进一步理解 HybriMoE 和 DynaNDE 之间的性能差异，我们分析了它们在解码阶段的调度决策。图 10 显示了分配给 NPU 的激活专家比例，分解为产生 PMove 的分配（NPU-PMove）和无需 PMove 可直接从缓存执行的启用复用的分配（NPU-Reuse）。因此，NPU-Reuse 部分直接表示了 NPU 内存中缓存专家驻留所启用的复用执行。我们观察到，HybriMoE 平均将 13.7% 的激活专家分配给 NPU，高于 DynaNDE 分配的 10.7%。更重要的是，DynaNDE 将产生 PMove 的 NPU 分配比例降低到仅 3.6% 的激活专家，而 HybriMoE 为 5.3%，同时保持了相当的启用复用的执行。这一结果表明，DynaNDE 并非通过启发式地增加 NPU 使用率来提升性能；相反，DynaNDE 执行性能驱动的调度，根据异构系统中计算收益与数据移动成本之间的权衡选择性地将专家分配给 NPU。

![Refer to caption](works/imgs/arxiv-2609-00407/figure-11-batch-size.png)

图 11. 三个 MoE 模型在不同批大小下解码阶段的归一化吞吐量。

**批大小敏感性。** 我们评估了解码阶段的批大小敏感性，因为顺序自回归推理通常是内存受限的，并对系统施加了显著压力。图 11 显示了所有评估 MoE 模型在批大小 16、32 和 64 下的归一化吞吐量，归一化到 NPU 基线。首先，DynaNDE 在所有批大小和模型上始终实现最高吞吐量，展示了其在批级并发增加下的鲁棒性。与最先进的异构 MoE 调度框架 MoNDE 和 HybriMoE 相比，DynaNDE 在批大小 16、32 和 64 下分别相对于 MoNDE 实现了平均 2.1×、2.2× 和 1.8× 的提升，相对于 HybriMoE 实现了 1.2×、1.4× 和 1.1× 的提升。其次，随着批大小增加，一个专家可能被来自不同序列的多个 token 并发请求，从而使 PMove 成本在更多计算上被分摊。因此，DynaNDE 与 NPU 基线之间的性能差距减小。尽管如此，在批大小 64 时，DynaNDE 对于 Switch-Base、FLAME-MoE 和 DeepSeek 仍分别相对于 NPU 基线实现了 21.2×、35.8× 和 10.8× 的提升。这些增益来自基于分析性能建模的动态调度专家，同时考虑时序复用。

![Refer to caption](works/imgs/arxiv-2609-00407/figure-12-cache-size.png)

图 12. 三个 MoE 模型在不同缓存大小下解码阶段的归一化吞吐量。

**缓存大小敏感性。** 为了更好地理解 DynaNDE 的性能，我们引入了 DynaNDE 的简化变体，称为 N-DynaNDE，它遵循与 DynaNDE 相同的调度工作流程，但不考虑 NPU 内存中的专家驻留。该基线隔离了复用感知的影响。图 12 显示了不同缓存大小下解码阶段的吞吐量，归一化到 MoNDE。我们有三个观察。首先，DynaNDE 在所有缓存比率和所有三个 MoE 模型上始终优于 MoNDE、HybriMoE 和 N-DynaNDE。随着缓存大小增加，DynaNDE 在缓存比率为 5%、10% 和 15% 时分别相对于 MoNDE 始终实现了平均 2.1×、2.2× 和 2.2× 的加速比。其次，DynaNDE 在所有缓存配置和所有模型上都优于 N-DynaNDE，平均提升 1.1×，这证明了复用感知的有效性。第三，即使没有复用感知，N-DynaNDE 在所有缓存大小和模型上仍平均优于 MoNDE 和 HybriMoE 2.0× 和 1.3×。这一差距表明，DynaNDE 的性能优势并不仅仅依赖于缓存，而是主要来自分析模型指导的调度，该调度更有效地平衡了异构系统上的计算和数据移动。

**缓存替换策略敏感性。** HybriMoE 和 DynaNDE 都采用了复用感知调度。为了评估它们的性能是否依赖于特定的缓存替换策略，我们在三种代表性策略下进行比较：LFU、LRU 和 ARC（Adaptive Replacement Cache，自适应替换缓存）[^23]。图 13 显示了所有评估 MoE 模型在不同替换策略下解码阶段的归一化吞吐量，归一化到 HybriMoE。我们有两个观察。首先，DynaNDE 在所有评估的替换策略和所有三个 MoE 模型上始终优于 HybriMoE，平均提升 1.3×。这一结果表明，DynaNDE 的性能优势与特定替换策略无关。其次，DynaNDE 与 HybriMoE 之间的性能差距在 Switch-Base 和 FLAME-MoE 上更大，而在所有评估策略下 DeepSeek 上的差距较小。这表明，DynaNDE 的性能优势更多地受模型特征（如激活行为和专家维度）的影响，而非缓存替换策略本身。因此，这些结果表明，有效的 MoE 调度应该动态适应模型特征，同时对不同的缓存替换策略保持鲁棒性，这是 DynaNDE 的一个关键优势。

![Refer to caption](works/imgs/arxiv-2609-00407/figure-13-cache-policy.png)

图 13. 三个 MoE 模型在不同缓存替换策略下解码阶段的归一化吞吐量。

### 5.3. 开销

为了估算 NDP 硬件的面积和功耗开销，我们使用 Synopsys Design Compiler 在 28 nm 工艺下以 1 GHz 频率综合了 NDP 核心。表 2 中列出的 NDP 核心占用 2.95 mm<sup>2</sup> 并消耗 1.81 W。DynaNDE 中的所有运行时调度和复用跟踪均在主机上执行。额外的软件开销仅限于逐层调度生成，包括专家评分、排序和前缀扫描评估，总体复杂度为 $O(|E|\log|E|)$，而底层 NDP 执行路径保持不变。

## 6. 讨论

本工作专注于单 NDP 配置。将 DynaNDE 扩展到多个 NDP 设备是一个有前景的方向，其中专家在多个 NDP 之间分区，专家计算相应地分布。然而，这种扩展引入了超越逐层调度的额外全系统挑战，包括跨内存设备的专家放置、激活值路由到目标 NDP、设备间负载均衡以及共享互连带宽下的通信协调。我们将这些系统级扩展留作未来工作。

## 7. 结论

我们提出了 DynaNDE，一个用于 NPU-NDP 系统上 MoE 推理的动态近数据专家调度框架。在统一的分析性能模型指导下，DynaNDE 自适应地在 NPU 和 NDP 之间调度专家执行，同时考虑专家级并发和时序复用。在代表性 MoE 模型上的评估表明，DynaNDE 相对于纯 NPU 执行和最先进的异构 MoE 调度框架实现了显著的吞吐量提升，证明了 DynaNDE 对批处理 MoE 推理的有效性。

[^1]: J. Achiam, S. Adler, S. Agarwal, L. Ahmad, I. Akkaya, F. L. Aleman, D. Almeida, J. Altenschmidt, S. Altman, S. Anadkat, et al. Gpt-4 technical report. arXiv preprint arXiv:2303.08774. Cited by: §1.

[^2]: M. Chen, J. Tworek, H. Jun, Q. Yuan, H. P. D. O. Pinto, J. Kaplan, H. Edwards, Y. Burda, N. Joseph, G. Brockman, et al. Evaluating large language models trained on code. arXiv preprint arXiv:2107.03374. Cited by: §1.

[^3]: J. Choe, A. Huang, T. Moreshet, M. Herlihy, and R. I. Bahar Concurrent data structures with near-data-processing: an architecture-aware implementation. In The 31st ACM Symposium on Parallelism in Algorithms and Architectures, pp. 297–308. Cited by: §2.2.

[^4]: D. Dai, C. Deng, C. Zhao, R. Xu, H. Gao, D. Chen, J. Li, W. Zeng, X. Yu, Y. Wu, et al. Deepseekmoe: towards ultimate expert specialization in mixture-of-experts language models. arXiv preprint arXiv:2401.06066. Cited by: §1, Figure 5, §2.1.

[^5]: J. Devlin, M. Chang, K. Lee, and K. Toutanova Bert: pre-training of deep bidirectional transformers for language understanding. In Proceedings of the 2019 conference of the North American chapter of the association for computational linguistics: human language technologies, volume 1 (long and short papers), pp. 4171–4186. Cited by: §1.

[^6]: A. Fan, S. Bhosale, H. Schwenk, Z. Ma, A. El-Kishky, S. Goyal, M. Baines, O. Celebi, G. Wenzek, V. Chaudhary, et al. Beyond english-centric multilingual machine translation. Journal of Machine Learning Research 22 (107), pp. 1–48. Cited by: §1.

[^7]: Z. Fan, Z. Liu, Y. Liu, Y. Hou, H. Benmeziane, K. E. Maghraoui, and L. Liu Context-aware mixture-of-experts inference on cxl-enabled gpu-ndp systems. arXiv preprint arXiv:2512.04476. Cited by: §2.3.

[^8]: W. Fedus, B. Zoph, and N. Shazeer Switch transformers: scaling to trillion parameter models with simple and efficient sparsity. Journal of Machine Learning Research 23 (120), pp. 1–39. Cited by: §1, §2.1, §5.1, Table 3.

[^9]: I. Fernandez, R. Quislant, E. Gutiérrez, O. Plata, C. Giannoula, M. Alser, J. Gómez-Luna, and O. Mutlu NATSA: a near-data processing accelerator for time series analysis. In 2020 IEEE 38th International Conference on Computer Design (ICCD), pp. 120–129. Cited by: §2.2.

[^10]: H. Geng, T. S. Pereira, X. Lu, X. Sun, M. Niemier, and X. S. Hu VIPER: architecture-aware performance modeling for processing-in-memory design-space exploration. arXiv preprint arXiv:2608.23404. Cited by: §2.2.

[^11]: Y. Gu, A. Khadem, S. Umesh, N. Liang, X. Servot, O. Mutlu, R. Iyer, and R. Das PIM is all you need: a cxl-enabled gpu-free system for large language model inference. In Proceedings of the 30th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2, pp. 862–881. Cited by: §2.2.

[^12]: D. Guo, C. Xu, N. Duan, J. Yin, and J. McAuley Longcoder: a long-range pre-trained language model for code completion. In International Conference on Machine Learning, pp. 12098–12107. Cited by: §1.

[^13]: G. Heo, S. Lee, J. Cho, H. Choi, S. Lee, H. Ham, G. Kim, D. Mahajan, and J. Park Neupims: npu-pim heterogeneous acceleration for batched llm inferencing. In Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 3, pp. 722–737. Cited by: §2.2, §5.1.

[^14]: R. Hwang, J. Wei, S. Cao, C. Hwang, X. Tang, T. Cao, and M. Yang Pre-gated moe: an algorithm-system co-design for fast and scalable mixture-of-expert inference. In 2024 ACM/IEEE 51st Annual International Symposium on Computer Architecture (ISCA), pp. 1018–1031. Cited by: §2.1, §2.1, §2.2.

[^15]: A. Q. Jiang, A. Sablayrolles, A. Roux, A. Mensch, B. Savary, C. Bamford, D. S. Chaplot, D. d. l. Casas, E. B. Hanna, F. Bressand, et al. Mixtral of experts. arXiv preprint arXiv:2401.04088. Cited by: §1, §2.1.

[^16]: H. Kang, Z. Yu, and C. Xiong FLAME-moe: a transparent end-to-end research platform for mixture-of-experts language models. arXiv preprint arXiv:2505.20225. Cited by: §5.1, Table 3.

[^17]: T. Kim, K. Choi, Y. Cho, J. Cho, H. Lee, and J. Sim Monde: mixture of near-data experts for large-scale sparse models. In Proceedings of the 61st ACM/IEEE Design Automation Conference, pp. 1–6. Cited by: 4th item, §1, §1, §2.1, §2.2, §2.3, §4.3, §5.1.

[^18]: C. Li, Z. Zhou, S. Zheng, J. Zhang, Y. Liang, and G. Sun Specpim: accelerating speculative inference on pim-enabled system via architecture-dataflow co-exploration. In Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 3, pp. 950–965. Cited by: §2.2.

[^19]: J. Li, A. Fang, G. Smyrnis, M. Ivgi, M. Jordan, S. Y. Gadre, H. Bansal, E. Guha, S. S. Keh, K. Arora, et al. Datacomp-lm: in search of the next generation of training sets for language models. Advances in Neural Information Processing Systems 37, pp. 14200–14282. Cited by: §5.1.

[^20]: R. Li, L. B. Allal, Y. Zi, N. Muennighoff, D. Kocetkov, C. Mou, M. Marone, C. Akiki, J. Li, J. Chim, et al. Starcoder: may the source be with you!. arXiv preprint arXiv:2305.06161. Cited by: §1.

[^21]: S. Li, Z. Yang, D. Reddy, A. Srivastava, and B. Jacob DRAMsim3: a cycle-accurate, thermal-capable dram simulator. IEEE Computer Architecture Letters 19 (2), pp. 106–109. Cited by: §5.1.

[^22]: A. Liu, B. Feng, B. Wang, B. Wang, B. Liu, C. Zhao, C. Dengr, C. Ruan, D. Dai, D. Guo, et al. Deepseek-v2: a strong, economical, and efficient mixture-of-experts language model. arXiv preprint arXiv:2405.04434. Cited by: §5.1, Table 3.

[^23]: N. Megiddo and D. S. Modha $\{$ arc $\}$: A $\{$ self-tuning $\}$, low overhead replacement cache. In 2nd USENIX Conference on File and Storage Technologies (FAST 03), Cited by: §5.2.

[^24]: O. Mutlu, S. Ghose, J. Gómez-Luna, and R. Ausavarungnirun Processing data where it makes sense: enabling in-memory computation. Microprocessors and Microsystems 67, pp. 28–41. Cited by: §1, §2.2.

[^25]: J. Park, J. Choi, K. Kyung, M. J. Kim, Y. Kwon, N. S. Kim, and J. H. Ahn Attacc! unleashing the power of pim for batched transformer-based generative model inference. In Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2, pp. 103–119. Cited by: §2.2.

[^26]: A. Radford, K. Narasimhan, T. Salimans, I. Sutskever, et al. Improving language understanding by generative pre-training. Cited by: §1.

[^27]: C. Raffel, N. Shazeer, A. Roberts, K. Lee, S. Narang, M. Matena, Y. Zhou, W. Li, and P. J. Liu Exploring the limits of transfer learning with a unified text-to-text transformer. Journal of machine learning research 21 (140), pp. 1–67. Cited by: §1.

[^28]: J. Rasley, S. Rajbhandari, O. Ruwase, and Y. He Deepspeed: system optimizations enable training deep learning models with over 100 billion parameters. In Proceedings of the 26th ACM SIGKDD international conference on knowledge discovery & data mining, pp. 3505–3506. Cited by: §1, §2.1.

[^29]: L. Shen, Z. Wu, W. Gong, H. Hao, Y. Bai, H. Wu, X. Wu, J. Bian, H. Xiong, D. Yu, et al. Se-moe: a scalable and efficient mixture-of-experts distributed training and inference system. arXiv e-prints, pp. arXiv–2205. Cited by: §1, §2.1.

[^30]: X. Sun and X. Lu The memory-bounded speedup model and its impacts in computing. Journal of Computer Science and Technology 38 (1), pp. 64–79. Cited by: §1.

[^31]: L. Yan, X. Lu, X. Chen, Y. Han, and X. Sun Pyramid: accelerating llm inference with cross-level processing-in-memory. IEEE Computer Architecture Letters. Cited by: §2.2.

[^32]: L. Yan, M. Zhang, R. Wang, X. Chen, X. Zou, X. Lu, Y. Han, and X. Sun Copim: a concurrency-aware pim workload offloading architecture for graph applications. In 2021 IEEE/ACM International Symposium on Low Power Electronics and Design (ISLPED), pp. 1–6. Cited by: §2.2.

[^33]: A. Yang, B. Yang, B. Hui, B. Zheng, B. Yu, C. Zhou, C. Li, C. Li, D. Liu, F. Huang, et al. Qwen2 technical report, 2024. arXiv preprint arXiv:2407.10671. Cited by: §1, §2.1.

[^34]: S. Zhong, Y. Sun, L. Liang, R. Wang, R. Huang, and M. Li Hybrimoe: hybrid cpu-gpu scheduling and cache management for efficient moe inference. In 2025 62nd ACM/IEEE Design Automation Conference (DAC), pp. 1–7. Cited by: §2.1, §2.2, §2.3, §5.1.

[^35]: Z. Zhou, X. Ning, K. Hong, T. Fu, J. Xu, S. Li, Y. Lou, L. Wang, Z. Yuan, X. Li, et al. A survey on efficient inference for large language models. arXiv preprint arXiv:2404.14294. Cited by: §1.
