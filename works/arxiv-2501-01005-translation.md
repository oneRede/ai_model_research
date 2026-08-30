---
title: "FlashInfer: 用于大语言模型推理服务的高效且可定制的注意力引擎"
sourceTitle: "FlashInfer: Efficient and Customizable Attention Engine for LLM Inference Serving"
sourceUrl: "https://arxiv.org/abs/2501.01005"
arxivId: "2501.01005"
authors: "Zihao Ye, Lequn Chen, Ruihang Lai, Wuwei Lin, Yineng Zhang, Stephanie Wang, Tianqi Chen, Baris Kasikci, Vinod Grover, Arvind Krishnamurthy, Luis Ceze"
publishedDate: "2025-01-02"
lastRevised: "2025-04-21"
version: "v2"
conference: "MLSys 2025"
subjects: "Distributed, Parallel, and Cluster Computing (cs.DC); Artificial Intelligence (cs.AI); Machine Learning (cs.LG)"
projectPage: "http://flashinfer.ai/"
githubRepo: "https://github.com/flashinfer-ai/flashinfer"
language: "zh-CN"
translatedFrom: "en"
adapter: "generic"
capturedAt: "2026-08-30T11:41:09.042Z"
pipelineRunId: "20260830-arxiv-2501-01005"
pipelineSource: "translate/20260830-arxiv-2501-01005/works-ready/arxiv-2501-01005-translation.md"
sourceFigureCount: 12
---

# 1 引言


FlashInfer: 用于大语言模型推理服务的高效且可定制的注意力引擎

Zihao Ye  <sup>*</sup> <sup>1</sup> <sup>2</sup> Lequn Chen  <sup>3</sup> Ruihang Lai  <sup>4</sup> Wuwei Lin  <sup>2</sup> Yineng Zhang  <sup>5</sup> Stephanie Wang  <sup>1</sup> Tianqi Chen  <sup>2</sup> <sup>4</sup> Baris Kasikci  <sup>1</sup> Vinod Grover  <sup>2</sup> Arvind Krishnamurthy  <sup>1</sup> Luis Ceze  <sup>1</sup> <sup>2</sup>

<sup>†</sup>

###### 摘要

由注意力机制驱动的 Transformer 构成了大语言模型（Large Language Model, LLM）的基础。随着这些模型规模的扩大，高效的 GPU 注意力内核对于实现高吞吐量和低延迟推理变得至关重要。多样化的大语言模型应用需要灵活且高性能的注意力解决方案。我们提出 FlashInfer：一个用于大语言模型服务的可定制且高效的注意力引擎。FlashInfer 使用块稀疏格式（Block Sparse Row, BSR）来应对 KV 缓存存储的异构性，并通过可组合格式来优化内存访问并减少冗余。它还提供可定制的注意力模板，通过即时编译（Just-In-Time, JIT）实现对各种设置的适配。此外，FlashInfer 的负载均衡调度算法能够适应用户请求的动态性，同时保持与需要静态配置的 CUDA 图（CUDAGraph）的兼容性。FlashInfer 已集成到领先的大语言模型服务框架中，如 SGLang、vLLM 和 MLC-Engine。全面的内核级和端到端评估表明，FlashInfer 能够在各种推理场景中显著提升内核性能：与最先进的大语言模型服务解决方案相比，FlashInfer 在大语言模型服务基准测试中相较于编译器后端实现了 29-69% 的逐 token 延迟降低，在长上下文推理中实现了 28-30% 的延迟降低，在并行生成的大语言模型服务中实现了 13-17% 的加速。

项目主页：[http://flashinfer.ai/](http://flashinfer.ai/)

## 1 引言

Transformer 架构已成为大语言模型的主要骨干网络，其最显著的组件是注意力机制（Attention mechanism）[^64]。随着大语言模型的快速发展并在各个领域得到应用，对高效 GPU 注意力内核的需求不断增长，目标是实现可扩展且响应迅速的模型推理。大语言模型推理的核心是注意力计算，它在处理历史上下文和基于查询向量生成输出方面起着关键作用。在大语言模型服务中，注意力机制从 KV 缓存中读取存储的历史上下文，并基于当前查询计算输出。该注意力算子的效率对大语言模型推理系统的整体性能至关重要。然而，为大语言模型服务量身定制的高性能注意力内核带来了传统训练环境中通常不会遇到的挑战。

图 1：FlashInfer 系统设计概览：注意力变体规范、任务信息和 KV 缓存布局细节在编译时提供用于即时编译，而序列长度信息在运行时输入用于动态调度。

在为大语言模型系统构建高效注意力支持时，会出现两个主要挑战：

大语言模型应用表现出多样化的工作负载模式和输入动态性。大语言模型服务涉及各种注意力计算模式，从用于上下文处理的预填充（Prefill）计算到服务期间的批量解码（Decode）[^72]。当处理多个请求时，会出现前缀复用（prefix-reuse）的机会，而推测场景中树解码的引入创建了额外的注意力模式[^6] [^30] [^8]。此外，批次内和随时间变化的查询长度和 KV 缓存存在差异，朴素的实现可能遭受负载不平衡问题，最优调度需要内核动态适应以获得最佳性能。

现代硬件实现要求注意力算子的定制化。在内存方面，高效的存储格式，如分页注意力（PagedAttention）[^24] 和基数树（RadixAttention）[^76]，对于管理不断增长的 KV 缓存大小和多样化的存储模式至关重要。在计算方面，为每个 GPU 架构制作硬件特定的流水线和模板对于充分挖掘性能潜力是必不可少的[^11] [^56]。此外，设计必须适应现代大语言模型中日益多样化的注意力机制，如分组注意力头（Grouped attention heads）[^2] [^57]、专用掩码（specialized masks）[^4] 和定制的注意力分数计算[^52] [^67] [^51]，这需要灵活且可扩展的实现策略。

工作负载多样性和硬件异构性的综合复杂性使得开发全面的注意力解决方案变得复杂。目前，每个系统基于这些特征的子集实现专门的注意力解决方案，导致维护开销高且可能效率低下。为了应对这些挑战，我们引入 FlashInfer，一个基于代码生成的注意力引擎，旨在加速大语言模型中的注意力计算。我们的方法包含几个关键设计：

FlashInfer 使用块稀疏格式来应对 KV 缓存存储的异构性。该格式作为各种 KV 缓存配置的统一数据结构，可调节的块大小允许细粒度稀疏性，如向量级稀疏性（vector-level sparsity）[^7] [^26]。这种方法统一了不同的 KV 缓存模式并提高了内存访问效率。

FlashInfer 中的可定制注意力模板支持不同的注意力变体。FlashInfer 为用户提供可定制的编程接口来实现其注意力变体。FlashInfer 使用即时编译将这些变体转换为高度优化的块稀疏实现，确保快速适应不同的注意力配置。

FlashInfer 采用动态负载均衡调度框架来有效处理输入动态性。它将编译时瓦片大小选择与运行时调度分离，提供轻量级 API，在推理期间随 KV 缓存长度变化自适应地管理调度，同时保持与 CUDA 图对常量配置要求的兼容性[^16] [^37]。

图 1 描绘了我们的系统设计。我们在标准大语言模型服务环境和创新场景（包括前缀共享和推测解码）中评估了 FlashInfer 的性能。FlashInfer 已与主流大语言模型服务引擎集成，包括 vLLM [^24]、MLC-Engine [^34] [^25] 和 SGLang [^76]，我们评估了其对端到端延迟和吞吐量改进的影响，在标准大语言模型服务基准测试和新颖应用（如长上下文推理和并行生成）上显示出显著增强。

我们的贡献包括：

- 引入灵活的块稀疏和可组合格式，解决 KV 缓存存储异构性，实现高效的内存管理和访问。
- 开发可定制的注意力模板，适应多样化的注意力变体，通过即时编译确保高性能执行。
- 设计动态调度框架，管理输入动态性，同时保持与 CUDA 图的兼容性，最大化硬件利用率。
- 全面评估表明在内核和端到端性能方面有显著改进。

## 2 背景

### 2.1 FlashAttention

FlashAttention [^12] 是一种高效的算法，用于在减少内存使用的情况下计算精确注意力。在前向传播期间，它采用在线 softmax 技巧（online-softmax trick）[^32]，使用恒定数量的片上内存即时更新注意力输出，从而避免在 GPU 全局内存中具体化注意力矩阵。FlashAttention2 和 3 [^11] [^56] 通过优化循环顺序和针对 Ampere 和 Hopper GPU 的流水线设计来提高性能。FlashInfer 建立在这些进展之上。

FlashAttention 的运算强度（Operational intensity）为 $O\left(\frac{1}{1/l_{qo}+1/l_{kv}}\right)$，其中 $l_{qo}$ 和 $l_{kv}$ 分别是查询和键值缓存的长度。在大语言模型服务中，查询长度等于（预填充）或小于（解码/增量预填充）键值缓存长度，将运算强度简化为 $O(l_{qo})$。批处理等技术[^72] 不会改变这种运算强度。多查询注意力（Multi-Query Attention, MQA）[^57] 和分组查询注意力（Grouped Query Attention, GQA）[^2] 通过分组查询和共享相同的 KV 缓存条目来优化 KV 缓存大小。查询数量与 KV 缓存条目数量的比率表示为组大小（group size）$g=\frac{H_{qo}}{H_{kv}}$，将运算强度提高到 $O(g\cdot l_{qo})$。

### 2.2 注意力组合

块并行 Transformer（Block-Parallel Transformer, BPT）[^28] 证明了对于相同查询和不同键/值的注意力输出可以通过保留注意力输出及其尺度来组合。令 $\mathbf{q}$ 为查询，令 $\mathcal{I}$ 为索引集。我们通过对注意力分数的 log-sum-exp 操作定义 $\mathcal{I}$ 上的注意力尺度（Attention scale）：

$$
\mathbf{LSE}(\mathcal{I})=\log\sum_{i\in\mathcal{I}}\exp(\mathbf{q}\cdot\mathbf{k}_{i})
$$

其中 $\mathbf{k}_{i}$ 是第 $i$ 个键向量。相应的注意力输出（Attention output）$\mathbf{O}(\mathcal{I})$ 为

$$
\mathbf{O}(\mathcal{I})=\sum_{i\in\mathcal{I}}\frac{\exp(\mathbf{q}\cdot\mathbf{k}_{i})}{\exp(\mathbf{LSE}(\mathcal{I}))}\cdot\mathbf{v}_{i}
$$

我们将 $\mathcal{I}$ 的注意力状态（Attention State）定义为注意力输出和注意力尺度的元组：$\begin{bmatrix}\mathbf{O}(\mathcal{I})\\
\mathbf{LSE}(\mathcal{I})\end{bmatrix}$。关键的是，$\mathcal{I}\cup\mathcal{J}$ 的注意力状态可以通过组合 $\mathcal{I}$ 和 $\mathcal{J}$ 的状态来导出。具体来说，引入算子 $\oplus$：

$$
\displaystyle\begin{bmatrix}\mathbf{O}(\mathcal{I\cup J})\\
\mathbf{LSE}(\mathcal{I\cup J})\end{bmatrix}
$$

$$
\displaystyle\!\!\!\!\!\!=\!\!\!\!\!\!
$$
$$
\displaystyle\begin{bmatrix}\mathbf{O}(\mathcal{I})\\
\mathbf{LSE}(\mathcal{I})\end{bmatrix}\oplus\begin{bmatrix}\mathbf{O}(\mathcal{J})\\
\mathbf{LSE}(\mathcal{J})\end{bmatrix}
$$

$$
\displaystyle\!\!\!\!\!\!=\!\!\!\!\!\!
$$
$$
\displaystyle\begin{bmatrix}\frac{\exp(\mathbf{LSE}(\mathcal{I}))\mathbf{O}(\mathcal{I})+\exp(\mathbf{LSE}(\mathcal{J}))\mathbf{O}(\mathcal{J})}{\exp(\mathbf{LSE}(\mathcal{I}))+\exp(\mathbf{LSE}(\mathcal{J}))}\\
\log(\exp(\mathbf{LSE}(\mathcal{I}))+\exp(\mathbf{LSE}(\mathcal{J})))\end{bmatrix}
$$

由于 $\oplus$ 是结合的和可交换的，多个注意力状态集可以以任何顺序组合。Ring-Attention [^29] 和 Flash-Decoding [^13] 利用此属性来分担部分注意力计算，从而减少内存使用并提高硬件效率。在 FlashInfer 中，注意力状态被采用作为注意力操作的规范输出，$\oplus$ 作为这些状态上的标准归约算子（类似于 GEMM 中的求和）。

### 2.3 块/向量稀疏

块压缩稀疏行（Block Compressed Sparse Row, BSR）是一种硬件高效的稀疏格式，它将非零元素分组为大小为 $(b_{r},b_{c})$ 的连续矩阵，而不是非结构化稀疏中发现的随机散布。与标准的压缩稀疏行（Compressed Sparse Row, CSR）格式相比，该格式提供了几个优势。BSR 提高了寄存器重用效率[^21] [^5]，并且与 GPU 和 NPU 上的硬件矩阵乘法单元展现出更好的兼容性[^36] [^17]。此外，它提供了跳过空块的能力，减少了计算开销。当子计算与硬件矩阵乘法指令（如 NVIDIA 的 mma 指令）对齐时，BSR 的效率尤为明显。传统上，张量核心（Tensor Core）指令在 16 的最小维度上操作（或在较新的 GPU 上更大），导致大多数块稀疏内核使用 $(16,16)$ 倍数的块大小。然而，这种方法对于具有细粒度稀疏模式的应用并不总是最优的[^65]。许多注意力库将其块大小限制为 $(128,128)$ 的倍数用于块稀疏注意力内核。

最近的研究[^7] [^26] 表明，使用更小的块大小可以实现张量核心的高效利用，例如在 GEMM 中矩阵 $B$ 的 $(16,1)$ 或矩阵 $A$ 的 $(1,16)$（也称为向量稀疏）。这是通过首先将行/列收集到连续的共享内存，然后对这些连续的共享内存数据应用稠密张量核心来实现的。这种方法对于具有细粒度稀疏模式的应用特别有益。FlashInfer 建立在这些技术之上，支持具有任意列大小 $B_{c}$ 的块，为处理各种稀疏模式提供了更大的灵活性和效率。

## 3 设计

在本节中，我们介绍 FlashInfer 的系统设计。我们首先介绍 FlashInfer 中采用的数据结构，并演示块稀疏行（Block-Sparse Row, BSR）格式如何作为注意力内核中 KV 缓存存储的通用抽象。接下来，我们讨论 FlashInfer 编译器，它支持各种注意力变体，以及一个动态感知的运行时调度器，促进注意力内核的负载均衡调度。最后，我们描述了旨在将 FlashInfer 与现有大语言模型服务系统集成的用户级 API。

### 3.1 KV 缓存存储

#### 3.1.1 块稀疏矩阵作为统一格式

KV 缓存存储的最新进展，如分页注意力（PagedAttention）[^24] 和基数树注意力（RadixAttention）[^76]，采用非连续内存存储，最小粒度为 $(H,D)$ 张量的块（或 token），其中 $H$ 表示头数，$D$ 表示隐藏维度。这些结构经过优化以最小化内存碎片，同时增强内存重用和缓存命中率。我们证明这些不同的数据结构可以统一在块稀疏格式下，如图 2 所示。

图 2：页表（Page Table）在 BSR $(B_{r}=4,B_{c}=1)$ 格式中的表示。块稀疏矩阵中的列块数对应于为页表分配的块总数。非零块表示查询访问的 KV 缓存页。

页表和稀疏矩阵之间的概念等价性已在 SPGrid [^55] 中探索过，它利用转换后备缓冲区（Translation Lookaside Buffer, TLB）硬件进行高效的稀疏结构索引。除了页表和基数树之外，稀疏矩阵还可以有效地表示各种注意力机制，例如推测解码中使用的树注意力（Tree Attentions）[^6] [^30] [^8] 和应用于 KV 缓存的重要性掩码[^60]。

在 FlashInfer 中，我们实现了统一的数据表示策略。查询和输出矩阵作为参差张量（ragged tensors，也称为 jagged arrays）[^61] 高效存储而无需填充，这有助于将来自不同请求的查询和输出紧凑地打包到单个张量中。最初，键和值使用与查询相同的索引指针保存在参差张量中，因为它们源自应用于相同输入的投影矩阵 $W_{q},W_{k},W_{v}$。这些键和值随后与新更新的条目一起被纳入 KV 缓存。KV 缓存采用块稀疏行（BSR）格式，其中块大小由应用需求定义：$B_{r}$ 对应于查询瓦片大小，细节将在后续章节讨论，$B_{c}$ 由 KV 缓存管理算法指定。FlashInfer 内核实现支持任意 $(B_{r},B_{c})$ 值。

图 3：注意力计算中共享前缀分解的可组合格式。前 6 行对应的查询具有共享前缀，后 6 行的查询也是如此。我们将对应于共享前缀的 KV 缓存存储在块大小为 $(3,1)$ 的块稀疏矩阵中，同时将剩余的唯一 KV 缓存存储在块大小为 $(1,1)$ 的另一个块稀疏矩阵中。对于块大小 $(3,1)$，3 个查询可以在高带宽共享内存中共享相同的 KV 缓存，而对于块大小 $(1,1)$，每个查询在其自己的线程块（threadblock）内访问 KV 缓存，只能通过低带宽全局内存或 L2 缓存。

#### 3.1.2 用于提高内存效率的可组合格式

受 SparseTIR [^71] 的启发，我们通过可组合格式提高了注意力计算效率。该方法利用多个块稀疏格式而不是单一格式来存储稀疏矩阵，提供更大的灵活性和内存效率。单一块稀疏格式受固定块大小的限制，基于块中的行数（$B_{r}$）限制了内存效率。虽然较大的 $B_{r}$ 值可以改善同一块内请求的共享内存和寄存器重用，但它们也会增加碎片。相反，不同块中的请求无法访问彼此的共享内存。

我们的可组合格式设计允许基于先验知识分解 KV 缓存稀疏矩阵。例如，如果某些请求共享前缀，则 KV 缓存中相应的行和列形成稠密子矩阵。然后，我们可以使用具有较大 $B_{r}$ 的块稀疏矩阵来高效存储这些子矩阵。图 3 说明了这个概念，展示了如何使用可组合格式优化共享前缀。这种方法不需要在 KV 缓存中移动数据；相反，我们为稀疏子矩阵计算索引和索引指针数组。对较大块大小的注意力计算可以使用快速共享内存和寄存器访问共享的 KV 缓存条目，显著提高内存效率。

### 3.2 计算抽象

我们为 FlashAttention 开发了 CUDA/CUTLASS [^62] 模板，专门为稠密和块稀疏矩阵设计，并与从 Turing 到 Hopper（sm75 到 sm90a）的 NVIDIA GPU 架构兼容。我们的实现对 Ada（sm89）之前的架构使用 FlashAttention2（简称 FA2）算法[^11]，对 Hopper 使用 FlashAttention3（简称 FA3）算法[^56]。关键改进包括增强将稀疏瓦片加载到共享内存、扩展的瓦片大小配置、针对分组查询注意力优化的内存访问模式以及可定制的注意力变体。

#### 3.2.1 全局到共享内存的数据移动

FlashInfer 注意力模板支持任意块大小，需要专门的数据加载方法，因为块可能与张量核心形状不对齐。如 2.3 节所讨论的，我们通过将瓦片从分散的全局内存传输到连续的共享内存来进行稠密张量核心操作，从而解决这些挑战。单个 MMA 指令的张量核心输入可以来自块稀疏矩阵内的不同块。图 4 说明了 FlashInfer 如何将瓦片从稀疏/稠密 KV 缓存加载到共享内存；稀疏 KV 缓存地址使用 BSR 矩阵的索引数组计算，而稠密地址使用行索引仿射变换。

KV 缓存的最后一个维度保持连续（头维度大小为 $d$，通常为 128 或 256），保持了与 GPU 缓存行大小相匹配的合并内存访问。我们使用宽度为 128B 的异步复制指令 LDGSTS 来最大化内存带宽。尽管 Hopper 架构中的张量内存加速器（Tensor Memory Accelerator, TMA）可以进一步加速数据移动，但它不支持非仿射内存访问模式。因此，我们仅在 Hopper GPU 上对连续 KV 缓存使用 TMA，并在 TMA 不适用的其他设置中回退到 Ampere 风格的异步复制。

图 4：FlashInfer 中稀疏/稠密 KV 缓存从全局到共享内存的数据传输。左：块大小 $b_{c}=2$ 的稀疏 KV 缓存；右：稠密 KV 缓存。头维度 $d$。

传输到共享内存后，稀疏和稠密 FlashAttention 实现汇聚，允许一致的内核使用，仅在数据加载模块中有所变化。

#### 3.2.2 不同瓦片大小的微内核

为了适应大语言模型应用的不同运算强度，FlashInfer 在多个大小上实现了 FA2 算法。传统 FA2 使用有限数量的瓦片大小（例如 $(128,64)$），对于 A100 上的预填充是最优的，但对于较短查询长度的解码效率低下。一个架构的理想瓦片大小可能不适合其他架构；例如，Ada（sm89）的共享内存有限，在使用大瓦片时会影响流式多处理器（SM）占用率。

FlashInfer 提供瓦片大小为 ${(1,16,32,64,128)\times(32,64,128)}$ 的 FA2 内核，并使用基于硬件资源和工作负载强度的启发式方法进行选择：

1. 确定每批次的平均查询长度（对于分组查询注意力，查询长度与头组维度融合，见附录 A），选择满足或超过它的最小查询瓦片大小。
2. 将寄存器和共享内存约束表述为 K/V 瓦片大小的函数，最大化流式多处理器资源占用率。

![Refer to caption](imgs/img-001-flashinfer-jit.png)

图 5：FlashInfer 中注意力变体的即时编译器，具有定义变体函子的 CUDA 代码字符串、附加变量/张量和数据类型，用于填充内核模板。相应的代码共享高亮显示。

#### 3.2.3 注意力变体的即时编译器

对于查询瓦片大小 $1$，我们使用 CUDA 核心模板，因为张量核心指令 $m$（最小行数）为 $16$，对于其他查询瓦片大小使用张量核心。对于 FA3，我们提供 $64$ 倍数的行瓦片大小，与 Hopper 的 WGMMA 要求对齐。瓦片大小在编译时解析，考虑任务细节（解码、预填充等）和硬件能力。块稀疏矩阵中的块行大小 $B_{r}$ 与查询瓦片大小 $T_{q}$ 对齐。

最近的大语言模型使用标准注意力算法的变体。在 CUDA 库中支持各种注意力变体是不可持续的，因为我们为每个变体专门化内核以获得最大性能，并且变体数量正在迅速增长。然而，大多数注意力变体与标准注意力具有相似的结构，因此我们可以使用相同的 FlashAttention 内核骨架进行小修改。受 FlexAttention [^19] 启发，我们设计了一个可定制的 CUDA 模板和一个即时编译器，将注意力变体规范作为输入并生成优化的内核代码。变体规范包括以下函子：

- QueryTransform、KeyTransform、ValueTransform：在注意力计算之前应用于查询/键/值张量的变换。
- OutputTransform：在返回之前应用于注意力输出张量的变换。
- LogitsTransform、LogitsMask：在 softmax 计算之前应用于 logits 张量的变换，以及应用于 logits 张量的掩码。

每个函子都有固定的签名，将内核参数、输入和当前查询/键/头索引作为输入，并返回输出。这些变体函数被指定为用户定义的变体类的成员，该类为变体函子创建闭包。诸如 LogitsTransform 和 LogitsMask 之类的函子受 FlexAttention [^19] 启发，可用于实现具有定制 logits 后处理的注意力变体，如自定义掩码、logits soft-cap [^52] [^67] 和滑动窗口注意力[^4]。FlashInfer 在注意力变体规范中有一个是否使用 softmax 的选项，这使其能够支持不使用 softmax 的注意力变体，如 FlashSigmoid [^51]。FlashInfer 的查询和键变换函子使得将归一化、RoPE [^59] 和投影[^14] 融合到注意力内核中成为可能。

图 5 展示了 FlashInfer 如何将 FlashSigmoid 的[^51] 注意力规范映射到 FlashInfer 的 CUDA 模板的不同部分。注意力规范接受一段 CUDA 代码来定义变体函子，这种设计还使用户能够使用高级 PTX 指令 <sup>1</sup> 甚至他们自己的库。即时编译器通过将变体类和其他信息插入模板来生成 CUDA 代码，生成的 CUDA 代码使用 PyTorch 的即时编译器 <sup>2</sup> 编译并注册为自定义算子 <sup>3</sup>。我们还支持通过与框架无关的 DLPack <sup>4</sup> 接口编译到其他运行时系统。

### 3.3 动态感知运行时

在本节中，我们介绍 FlashInfer 的运行时设计，包括动态调度框架和用于内存高效注意力的可组合格式。

#### 3.3.1 负载均衡调度

在 FlashInfer 中，负载均衡调度算法旨在通过在所有流式多处理器之间均匀分配工作负载来最小化流式多处理器空闲时间。它将查询/输出和键/值维度的序列长度信息作为输入，并生成工作负载与协同线程阵列（Cooperative Thread Array, CTA）之间的映射以及部分输出和最终输出的索引映射。该算法在算法 1 中给出（为简单起见省略了头维度）。我们的方法受 Stream-K [^44] 启发；然而，由于大语言模型服务需要确定性输出，我们没有在 Stream-K 实现中纳入原子聚合以避免非确定性行为。调度算法在提供相同序列长度信息时生成确定性聚合顺序。

算法 1 FlashInfer 的负载均衡调度算法

 输入：$\{l_{qo}(i),l_{kv}(i)\}_{i}$，查询瓦片大小 $T_{q}$。

 定义瓦片 $l_{q},l_{kv}$ 的成本为（$\alpha,\beta$ 是超参数）：
$$
\textrm{cost}(l_{q},l_{kv})=\alpha l_{q}+\beta l_{kv}
$$

 通过以下方式计算最大 KV 块大小 $L_{kv}$：
$$
L_{kv}\leftarrow\frac{\sum_{i}\lceil\frac{l_{qo}(i)}{T_{q}}\rceil\cdot l_{kv}(i)}{\#\textrm{CTA}}
$$

 将每个查询瓦片的 KV 分割成块，最大大小为 $L_{kv}$，我们为每个块分配一个工作索引 $w$，块的长度为 $l_{kv}(w)$。

 令 $W=\{(w,l_{kv}(w))\}$ 并按长度降序对条目进行排序。

  $Q\leftarrow\textrm{PriorityQueue}(\{(c,0)\})$ 其中 $c$ 是协同线程阵列索引。

 while $W\neq\emptyset$ do

   $c,\textrm{current\_cost}\leftarrow Q.\textrm{pop}_{min}()$    $w,l_{kv}(w)\leftarrow W.\textrm{pop}()$    $\textrm{new\_cost}\leftarrow\textrm{current\_cost}+\textrm{cost}(T_{q},l_{kv}(w))$

  将块 $w$ 分配给协同线程阵列 $c$

   $Q.\textrm{push}((c,\textrm{new\_cost}))$

 end while

图 6 展示了 FlashInfer 运行时调度器的工作流程。注意力内核不直接产生最终输出，因为一些长 KV 被分割成多个块，最终输出是所有块的部分输出的收缩（使用第 2.2 节中提到的注意力组合算子）。部分输出存储在用户提供的工作空间缓冲区中（见 3.4 节）。FlashInfer 实现了高效的注意力组合算子，可以处理可变长度聚合。每个协同线程阵列的工作队列以及部分输出和最终输出之间的映射需要由调度器规划。一旦在 CPU 上计算出计划信息，FlashInfer 异步将计划信息复制到 GPU 上工作空间缓冲区的特定区域，计划信息用作持久化注意力/收缩内核的输入。调度器在每个生成步骤运行以在 CPU 上产生计划信息，因为序列长度在每个生成步骤都会变化，开销可以分摊到多个层上，因为相同的计划信息可以重用于所有层。

图 6：FlashInfer 的负载均衡运行时调度器，序列长度信息（查询/输出和键/值维度上的）提供给调度器以计算计划信息：(1) 每个协同线程阵列的工作队列 (2) 部分输出和最终输出之间的索引映射。这些计划信息缓存在 GPU 端，用作持久化注意力/收缩内核的输入。

FlashInfer 保证注意力和收缩阶段都与 CUDA 图[^16] [^37] 兼容。注意力和收缩阶段都使用持久化内核，一旦编译，网格大小就固定了，这意味着每个生成步骤都使用相同的网格大小启动内核。我们为工作空间缓冲区的每个部分设置固定偏移量以存储部分输出和计划信息，以确保传递给内核的指针在每个生成步骤中都相同，满足 CUDA 图的要求（有关详细信息，请参见附录 D.1）。我们将这两个阶段合并为一个持久化内核，消除了内核间开销。

### 3.4 编程接口

FlashInfer 提供了一个编程接口，旨在与现有的大语言模型服务框架（如 vLLM [^24]、MLC-Engine [^34] 和 SGLang [^76]）无缝集成。

[⬇](data:text/plain;base64,IyBDcmVhdGUgd29ya3NwYWNlIGJ1ZmZlcgp3b3Jrc3BhY2UgPSB0b3JjaC5lbXB0eSguLi4pCnNlcWxlbl9pbmZvLmluaXQoKQoKIyBDb21waWxlOiBjcmVhdGUgQ1VEQUdyYXBocwpncmFwaHMgPSBbXQpmb3IgdGFza19pbmZvIGluIHRhc2tfaW5mb3M6CiAgIyBJbml0OiBjb21waWxlIGtlcm5lbHMgYWNjb3JkaW5nIHRvIHNwZWMKICBhdHRuID0gQXR0ZW50aW9uV3JhcHBlcihhdHRuX3NwZWMsIHRhc2tfaW5mbywgd29ya3NwYWNlKQogIGcgPSB0b3JjaC5jdWRhLkNVREFHcmFwaCgpCiAgIyBEdW1teSBwbGFuCiAgYXR0bi5wbGFuKHNlcWxlbl9pbmZvKQogICMgQ2FwdHVyZSBDVURBIGdyYXBocwogIHdpdGggdG9yY2guY3VkYS5ncmFwaChnKToKICAgIGZvciBpLCBsYXllciBpbiBlbnVtZXJhdGUobGF5ZXJzKToKICAgICAgLi4uCiAgICAgIGF0dG4ucnVuKC4uLikKICAgICAgLi4uCiAgZ3JhcGhzLmFwcGVuZChnKQoKIyBSdW50aW1lOiBzZWxlY3QgdGhlIGJlc3QgQ1VEQUdyYXBoCmcgPSBzZWxlY3RfZ3JhcGgoZ3JhcGhzKQpmaW5pc2hlZCA9IEZhbHNlCiMgVGV4dCBnZW5lcmF0aW9uIGxvb3AKd2hpbGUgbm90IGZpbmlzaGVkOgogIHNlcWxlbl9pbmZvLnVwZGF0ZSgpCiAgIyBQbGFuIHBlciBnZW5lcmF0aW9uIHN0ZXAKICBhdHRuLnBsYW4oc2VxbGVuX2luZm8pCiAgIyBSZXBsYXkgQ1VEQS1HcmFwaAogIGcucmVwbGF5KCkK)

\# Create workspace buffer

workspace = torch.empty(...)

seqlen\_info.init()

\# Compile: create CUDAGraphs

graphs = \[\]

for task\_info in task\_infos:

\# Init: compile kernels according to spec

attn = AttentionWrapper(attn\_spec, task\_info, workspace)

g = torch.cuda.CUDAGraph()

\# Dummy plan

attn.plan(seqlen\_info)

\# Capture CUDA graphs

with torch.cuda.graph(g):

for i, layer in enumerate(layers):

...

attn.run(...)

...

graphs.append(g)

\# Runtime: select the best CUDAGraph

g = select\_graph(graphs)

finished = False

\# Text generation loop

while not finished:

seqlen\_info.update()

\# Plan per generation step

attn.plan(seqlen\_info)

\# Replay CUDA-Graph

g.replay()

清单 1：FlashInfer PyTorch 编程接口

清单 1 展示了 FlashInfer 的 PyTorch 编程接口。用户通过提供注意力变体规范、任务信息和用户分配的工作空间缓冲区（有关详细信息，请参见附录 D）来初始化包装器，该缓冲区用于存储 FlashInfer 动态调度的部分输出和计划信息。内核在初始化时即时编译并缓存以供重用。对于可组合格式（第 3.1.2 节），FlashInfer 创建多个注意力包装器，每个具有不同的块大小。具有不同平均查询长度和可组合格式配置的内核在不同的 CUDA 图中编译和捕获。在运行时，服务框架根据当前 KV 缓存配置选择最合适的 CUDA 图，确保针对不同工作负载特性的最佳性能。

plan 函数通过处理序列长度数据以生成负载均衡调度计划来激活动态调度器。这些计划是可缓存的，允许在具有匹配序列长度规范的算子之间重用，例如生成步骤中的所有解码注意力。run 函数使用查询、键、值和缓存的计划数据的输入执行注意力计算，输出注意力结果。CUDA 图可以捕获对 run 函数的调用，并将整个注意力生成步骤编译为单个图。然而，plan 函数不会被 CUDA 图捕获，因为它在 CPU 上。plan 和 run 的划分受检查器-执行器（Inspector-Executor, IE）模型[^33] [^53] [^46] 的启发，该模型广泛用于并行化不规则工作负载。

## 4 评估

在本节中，我们在内核级和端到端性能上评估 FlashInfer v0.2，展示 FlashInfer 的设计如何解决大语言模型服务的挑战。与大语言模型服务基准测试的 Triton 后端相比，我们实现了 29-69% 的逐 token 延迟降低，在长上下文推理中实现了 28-30% 的延迟降低，在并行生成的大语言模型服务中实现了 13-17% 的加速。我们在 NVIDIA A100 40GB SXM 和 H100 80GB SXM GPU 上进行实验，使用 CUDA 12.4 和 PyTorch 2.4.0，以及 f16 精度进行存储和计算。
# 1 引言


FlashInfer: 用于大语言模型推理服务的高效且可定制的注意力引擎

Zihao Ye  <sup>*</sup> <sup>1</sup> <sup>2</sup> Lequn Chen  <sup>3</sup> Ruihang Lai  <sup>4</sup> Wuwei Lin  <sup>2</sup> Yineng Zhang  <sup>5</sup> Stephanie Wang  <sup>1</sup> Tianqi Chen  <sup>2</sup> <sup>4</sup> Baris Kasikci  <sup>1</sup> Vinod Grover  <sup>2</sup> Arvind Krishnamurthy  <sup>1</sup> Luis Ceze  <sup>1</sup> <sup>2</sup>

<sup>†</sup>

###### 摘要

Transformer 架构由注意力机制驱动,是大语言模型（Large Language Model, LLM）的基础。随着这些模型的规模不断扩大,高效的 GPU 注意力核函数对于实现高吞吐量和低延迟的推理变得至关重要。多样化的大语言模型应用需要灵活且高性能的注意力解决方案。我们提出 FlashInfer:一个用于大语言模型服务的可定制且高效的注意力引擎。FlashInfer 使用块稀疏格式来应对 KV 缓存存储的异构性,并采用可组合格式来优化内存访问并减少冗余。它还提供可定制的注意力模板,通过即时编译（Just-In-Time, JIT）实现对各种设置的适配。此外,FlashInfer 的负载均衡调度算法能够适应用户请求的动态性,同时保持与 CUDA 图（CUDAGraph）的兼容性,后者需要静态配置。FlashInfer 已被集成到领先的大语言模型服务框架中,如 SGLang、vLLM 和 MLC-Engine。全面的核函数级和端到端评估表明,FlashInfer 能够在各种推理场景中显著提升核函数性能:与最先进的大语言模型服务解决方案相比,FlashInfer 在大语言模型服务基准测试中相较编译器后端实现了 29-69% 的逐 token 延迟降低,在长上下文推理中实现了 28-30% 的延迟降低,在并行生成的大语言模型服务中实现了 13-17% 的加速。

项目主页: [http://flashinfer.ai/](http://flashinfer.ai/)

## 1 引言

Transformer 架构已成为大语言模型的主要骨干网络,其最显著的组成部分是注意力机制 [^64]。随着大语言模型的快速发展和在各个领域的应用,对高效 GPU 注意力核函数的需求不断增长,其目标是实现可扩展且响应迅速的模型推理。大语言模型推理的核心是注意力计算,它在处理历史上下文和基于查询向量生成输出方面发挥着关键作用。在大语言模型服务中,注意力机制从 KV 缓存中读取数据,KV 缓存存储历史上下文,并基于当前查询计算输出。这一注意力算子的效率对大语言模型推理系统的整体性能至关重要。然而,为大语言模型服务量身定制高性能注意力核函数会带来传统训练环境中通常不会遇到的挑战。

图 1: FlashInfer 系统设计概览:注意力变体规范、任务信息和 KV 缓存布局细节在编译时提供用于即时编译,而序列长度信息在运行时输入用于动态调度。

在为大语言模型系统构建高效注意力支持时会出现两大挑战:

大语言模型应用表现出多样化的工作负载模式和输入动态性。大语言模型服务涉及各种注意力计算模式,从用于上下文处理的预填充计算到服务期间的批量解码 [^72]。随着多个请求的处理,出现了*前缀重用*的机会,并且在推测场景中引入树解码会创建额外的注意力模式 [^6] [^30] [^8]。此外,查询长度和 KV 缓存在批次内和时间上都会变化,简单的实现可能会遇到负载不均衡问题,最优调度需要核函数动态适应以获得最佳性能。

现代硬件实现需要定制注意力算子。在内存方面,高效的存储格式,如分页注意力（PagedAttention）[^24] 和基数树（RadixAttention）[^76],对于管理不断增长的 KV 缓存大小和多样化的存储模式至关重要。在计算方面,精心设计硬件特定的流水线和模板对于充分挖掘每种 GPU 架构的性能潜力是必不可少的 [^11] [^56]。此外,设计必须适应现代大语言模型中日益增多的注意力机制变体,例如分组注意力头 [^2] [^57]、特殊掩码 [^4] 以及定制的注意力分数计算 [^52] [^67] [^51],这需要灵活且可扩展的实现策略。

工作负载多样性和硬件异构性的综合复杂性使得开发全面的注意力解决方案变得困难。目前,每个系统都基于这些特性的一个子集实现专门的注意力解决方案,导致维护开销高且可能存在效率低下的问题。为了应对这些挑战,我们引入 FlashInfer,一个基于代码生成的注意力引擎,旨在加速大语言模型中的注意力计算。我们的方法包含几个关键设计:

FlashInfer 使用块稀疏格式来应对 KV 缓存存储的异构性。该格式作为各种 KV 缓存配置的统一数据结构,可调整的块大小允许细粒度稀疏性,例如向量级稀疏性 [^7] [^26]。这种方法统一了不同的 KV 缓存模式并提高了内存访问效率。

可定制的注意力模板支持 FlashInfer 中的不同注意力变体。FlashInfer 为用户提供了一个可定制的编程接口来实现他们的注意力变体。FlashInfer 使用即时编译将这些变体转换为高度优化的块稀疏实现,确保快速适应不同的注意力配置。

FlashInfer 采用动态负载均衡调度框架来有效处理输入动态性。它将编译时的瓦片大小选择与运行时调度分离,提供轻量级 API,在推理期间 KV 缓存长度变化时自适应地管理调度,同时保持与 CUDA 图对常量配置的要求的兼容性 [^16] [^37]。

图 1 描绘了我们的系统设计。我们在标准大语言模型服务环境和创新场景(包括前缀共享和推测解码)中评估了 FlashInfer 的性能。FlashInfer 已与主流大语言模型服务引擎集成,包括 vLLM [^24]、MLC-Engine [^34] [^25] 和 SGLang [^76],我们评估了它对端到端延迟和吞吐量改进的影响,在标准大语言模型服务基准测试和长上下文推理、并行生成等新应用上显示出显著的增强。

我们的贡献包括:

- 引入灵活的块稀疏和可组合格式来应对 KV 缓存存储异构性,实现高效的内存管理和访问。
- 开发可定制的注意力模板来适应多样化的注意力变体,通过即时编译确保高性能执行。
- 设计动态调度框架来管理输入动态性,同时保持与 CUDA 图的兼容性,最大化硬件利用率。
- 全面评估表明核函数和端到端性能都有显著改进。

## 2 背景

### 2.1 FlashAttention

FlashAttention [^12] 是一种高效的算法,用于在减少内存使用的情况下计算精确的注意力。在前向传播期间,它采用在线 softmax 技巧 [^32],使用恒定数量的片上内存即时更新注意力输出,从而避免在 GPU 全局内存中实例化注意力矩阵。FlashAttention2&3 [^11] [^56] 通过优化 Ampere 和 Hopper GPU 的循环顺序和流水线设计来提高性能。FlashInfer 建立在这些进展之上。

FlashAttention 的运算强度为 $O\left(\frac{1}{1/l_{qo}+1/l_{kv}}\right)$,其中 $l_{qo}$ 和 $l_{kv}$ 分别是查询和键值缓存长度。在大语言模型服务中,查询长度等于(预填充)或小于(解码/增量预填充)键值缓存长度,从而将运算强度简化为 $O(l_{qo})$。批处理等技术 [^72] 不会改变这种运算强度。多查询注意力（Multi-Query Attention, MQA）[^57] 和分组查询注意力（Grouped Query Attention, GQA）[^2] 通过对查询进行分组并共享相同的 KV 缓存条目来优化 KV 缓存大小。查询数量与 KV 缓存条目数量的比率表示为组大小 $g=\frac{H_{qo}}{H_{kv}}$,将运算强度提高到 $O(g\cdot l_{qo})$。

### 2.2 注意力组合

块并行 Transformer（Block-Parallel Transformer, BPT）[^28] 证明,对于相同查询和不同键/值的注意力输出可以通过保留注意力输出及其尺度来组合。令 $\mathbf{q}$ 为查询,令 $\mathcal{I}$ 为索引集。我们通过对注意力分数进行 log-sum-exp 运算来定义 $\mathcal{I}$ 上的*注意力尺度*:

$$
\mathbf{LSE}(\mathcal{I})=\log\sum_{i\in\mathcal{I}}\exp(\mathbf{q}\cdot\mathbf{k}_{i})
$$

其中 $\mathbf{k}_{i}$ 是第 $i$ 个键向量。相应的*注意力输出* $\mathbf{O}(\mathcal{I})$ 为

$$
\mathbf{O}(\mathcal{I})=\sum_{i\in\mathcal{I}}\frac{\exp(\mathbf{q}\cdot\mathbf{k}_{i})}{\exp(\mathbf{LSE}(\mathcal{I}))}\cdot\mathbf{v}_{i}
$$

我们将 $\mathcal{I}$ 的*注意力状态*定义为*注意力输出*和*注意力尺度*的元组: $\begin{bmatrix}\mathbf{O}(\mathcal{I})\\
\mathbf{LSE}(\mathcal{I})\end{bmatrix}$。关键的是,$\mathcal{I}\cup\mathcal{J}$ 的注意力状态可以通过组合 $\mathcal{I}$ 和 $\mathcal{J}$ 的状态来推导。具体来说,引入一个算子 $\oplus$:

$$
\displaystyle\begin{bmatrix}\mathbf{O}(\mathcal{I\cup J})\\
\mathbf{LSE}(\mathcal{I\cup J})\end{bmatrix}
$$

$$
\displaystyle\!\!\!\!\!\!=\!\!\!\!\!\!
$$
$$
\displaystyle\begin{bmatrix}\mathbf{O}(\mathcal{I})\\
\mathbf{LSE}(\mathcal{I})\end{bmatrix}\oplus\begin{bmatrix}\mathbf{O}(\mathcal{J})\\
\mathbf{LSE}(\mathcal{J})\end{bmatrix}
$$

$$
\displaystyle\!\!\!\!\!\!=\!\!\!\!\!\!
$$
$$
\displaystyle\begin{bmatrix}\frac{\exp(\mathbf{LSE}(\mathcal{I}))\mathbf{O}(\mathcal{I})+\exp(\mathbf{LSE}(\mathcal{J}))\mathbf{O}(\mathcal{J})}{\exp(\mathbf{LSE}(\mathcal{I}))+\exp(\mathbf{LSE}(\mathcal{J}))}\\
\log(\exp(\mathbf{LSE}(\mathcal{I}))+\exp(\mathbf{LSE}(\mathcal{J})))\end{bmatrix}
$$

由于 $\oplus$ 具有结合律和交换律,多组注意力状态可以以任意顺序组合。Ring-Attention [^29] 和 FlashDecoding [^13] 利用这一特性来卸载部分注意力计算,从而减少内存使用并提高硬件效率。在 FlashInfer 中,*注意力状态*被采用作为注意力操作的规范输出,$\oplus$ 作为这些状态的标准归约算子(类似于 GEMM 中的求和)。

### 2.3 块/向量稀疏性

块压缩稀疏行格式（Block Compressed Sparse Row, BSR）是一种硬件高效的稀疏格式,它将非零元素分组成大小为 $(b_{r},b_{c})$ 的连续矩阵,而不是非结构化稀疏性中的随机分散。与标准压缩稀疏行格式（Compressed Sparse Row, CSR）相比,该格式提供了几个优势。BSR 提高了寄存器重用效率 [^21] [^5],并展示了与 GPU 和 NPU 上硬件矩阵乘法单元更好的兼容性 [^36] [^17]。此外,它提供了跳过空块的能力,减少了计算开销。当子计算与硬件矩阵乘法指令对齐时,BSR 的效率尤为明显,例如 NVIDIA 的 mma 指令。传统上,张量核心指令的最小维度为 16(或对于更新的 GPU 更大),这导致大多数块稀疏核函数使用 $(16,16)$ 的倍数的块大小。然而,对于具有细粒度稀疏模式的应用,这种方法并不总是最优的 [^65]。许多注意力库将其块大小限制为 $(128,128)$ 的倍数,用于块稀疏注意力核函数。

最近的研究 [^7] [^26] 表明,使用更小的块大小,例如 GEMM 中矩阵 $B$ 的 $(16,1)$ 或矩阵 $A$ 的 $(1,16)$(也称为向量稀疏),可以实现张量核心的高效利用。这是通过首先将行/列收集到连续的共享内存中,然后对这些连续的共享内存数据应用稠密张量核心来实现的。这种方法对于具有细粒度稀疏模式的应用特别有益。FlashInfer 在这些技术的基础上构建,支持任意列大小 $B_{c}$ 的块,在处理多样化的稀疏模式时提供更大的灵活性和效率。

## 3 设计

在本节中,我们介绍 FlashInfer 的系统设计。我们首先介绍 FlashInfer 中采用的数据结构,并演示块稀疏行格式（Block-Sparse Row, BSR）如何作为注意力核函数中 KV 缓存存储的通用抽象。接下来,我们讨论 FlashInfer 编译器,它支持各种注意力变体,以及一个动态感知的运行时调度器,它促进注意力核函数的负载均衡调度。最后,我们描述为将 FlashInfer 与现有大语言模型服务系统集成而设计的用户级 API。

### 3.1 KV 缓存存储

#### 3.1.1 块稀疏矩阵作为统一格式

KV 缓存存储的最新进展,如分页注意力（PagedAttention）[^24] 和基数树注意力（RadixAttention）[^76],采用非连续内存存储,最小粒度为一个块(或 token)的 $(H,D)$ 张量,其中 $H$ 表示头数,$D$ 表示隐藏维度。这些结构经过优化以最小化内存碎片,同时提高内存重用和缓存命中率。我们证明这些不同的数据结构可以在块稀疏格式下统一,如图 2 所示。

图 2: 页表在 BSR $(B_{r}=4,B_{c}=1)$ 格式中的表示。块稀疏矩阵中的列块数对应于为页表分配的块总数。非零块表示查询访问的 KV 缓存页。

页表和稀疏矩阵之间的概念等价性在 SPGrid [^55] 中已经被探索过,该方法利用转换后备缓冲器（Translation Lookaside Buffer, TLB）硬件进行高效的稀疏结构索引。除了页表和基数树之外,稀疏矩阵还可以有效地表示各种注意力机制,例如推测解码中使用的树注意力 [^6] [^30] [^8] 以及应用于 KV 缓存的重要性掩码 [^60]。

在 FlashInfer 中,我们实现了一种统一的数据表示策略。查询和输出矩阵被高效地存储为参差张量(也称为不规则数组)[^61],无需填充,这有助于将来自不同请求的查询和输出紧凑地打包到单个张量中。最初,键和值使用与查询相同的索引指针维护在参差张量中,因为它们源自应用于相同输入的投影矩阵 $W_{q},W_{k},W_{v}$。这些键和值随后与新更新的条目一起合并到 KV 缓存中。KV 缓存采用块稀疏行（BSR）格式,其中块大小由应用需求定义:$B_{r}$ 对应于查询瓦片大小,其细节将在后面的章节中讨论,$B_{c}$ 由 KV 缓存管理算法指定。FlashInfer 核函数实现支持任意 $(B_{r},B_{c})$ 值。

图 3: 注意力计算中共享前缀分解的可组合格式。前 6 行对应的查询具有共享前缀,后 6 行的查询也是如此。我们将与共享前缀对应的 KV 缓存存储在块大小为 $(3,1)$ 的块稀疏矩阵中,而将其余唯一的 KV 缓存存储在块大小为 $(1,1)$ 的另一个块稀疏矩阵中。对于块大小 $(3,1)$,3 个查询可以在高带宽共享内存中共享相同的 KV 缓存,而对于块大小 $(1,1)$,每个查询在其自己的线程块内访问 KV 缓存,只能通过低带宽全局内存或 L2 缓存。

#### 3.1.2 用于内存效率的可组合格式

受 SparseTIR [^71] 的启发,我们通过可组合格式增强注意力计算效率。这种方法利用多个块稀疏格式而不是单一格式来存储稀疏矩阵,提供了更大的灵活性和内存效率。单一块稀疏格式受到固定块大小的约束,根据块中的行数 ($B_{r}$) 限制了内存效率。虽然较大的 $B_{r}$ 值提高了同一块内请求的共享内存和寄存器重用,但它们也增加了碎片。相反,不同块中的请求无法访问彼此的共享内存。

我们的可组合格式设计允许基于先验知识对 KV 缓存稀疏矩阵进行分解。例如,如果某些请求共享前缀,则 KV 缓存中的相应行和列形成稠密子矩阵。然后我们可以使用具有更大 $B_{r}$ 的块稀疏矩阵来高效地存储这些子矩阵。图 3 说明了这个概念,展示了如何使用可组合格式优化共享前缀。这种方法不需要在 KV 缓存中移动数据;相反,我们计算稀疏子矩阵的索引和索引指针数组。较大块大小上的注意力计算可以使用快速共享内存和寄存器访问共享的 KV 缓存条目,显著提高内存效率。

### 3.2 计算抽象

我们开发了用于 FlashAttention 的 CUDA/CUTLASS [^62] 模板,专门为稠密和块稀疏矩阵设计,并与从 Turing 到 Hopper（sm75 到 sm90a）的 NVIDIA GPU 架构兼容。我们的实现对 Ada（sm89）之前的架构使用 FlashAttention2（简称 FA2）算法 [^11],对 Hopper 使用 FlashAttention3（简称 FA3）算法 [^56]。关键改进包括增强了将稀疏瓦片加载到共享内存、扩展了瓦片大小配置、优化了分组查询注意力的内存访问模式以及可定制的注意力变体。

#### 3.2.1 全局到共享内存的数据移动

FlashInfer 注意力模板支持任何块大小,需要一种专门的数据加载方法,因为块可能无法与张量核心形状对齐。如第 2.3 节所述,我们通过将瓦片从分散的全局内存传输到连续的共享内存中用于稠密张量核心操作来解决这些挑战。单个 MMA 指令的张量核心输入可以来自块稀疏矩阵中的不同块。图 4 说明了 FlashInfer 如何将瓦片从稀疏/稠密 KV 缓存加载到共享内存中;稀疏 KV 缓存地址使用 BSR 矩阵的索引数组计算,而稠密地址使用行索引仿射变换。

KV 缓存的最后一个维度保持连续(头维度大小为 $d$,通常为 128 或 256),保持了合并内存访问,适合 GPU 缓存行大小。我们使用宽度为 128B 的异步复制指令 LDGSTS 来最大化内存带宽。虽然 Hopper 架构中的张量内存加速器（Tensor Memory Accelerator, TMA）可以进一步加速数据移动,但它不支持非仿射内存访问模式。因此,我们仅在 Hopper GPU 上对连续的 KV 缓存使用 TMA,对于 TMA 不适用的其他设置则回退到 Ampere 风格的异步复制。

图 4: FlashInfer 中稀疏/稠密 KV 缓存从全局到共享内存的数据传输。左:块列大小 $b_{c}=2$ 的稀疏 KV 缓存;右:稠密 KV 缓存。头维度 $d$。

传输到共享内存后,稀疏和稠密 FlashAttention 实现收敛,允许一致的核函数使用,仅在数据加载模块中有所不同。

#### 3.2.2 不同瓦片大小的微核函数

为了适应大语言模型应用不同的运算强度,FlashInfer 在多种大小上实现了 FA2 算法。传统的 FA2 使用有限数量的瓦片大小(例如 $(128,64)$),在 A100 上对预填充最优,但对较短查询长度的解码效率低下。一种架构的理想瓦片大小可能不适合其他架构;例如,Ada（sm89）具有有限的共享内存,影响大瓦片的流式多处理器占用率。

FlashInfer 提供瓦片大小为 ${(1,16,32,64,128)\times(32,64,128)}$ 的 FA2 核函数,并根据硬件资源和工作负载强度使用启发式方法进行选择:

1. 确定每批次的平均查询长度(对于分组查询注意力,查询长度与头组维度融合,见附录 A),选择满足或超过它的最小查询瓦片大小。
2. 将寄存器和共享内存约束制定为 K/V 瓦片大小的函数,最大化流式多处理器资源占用率。

![Refer to caption](imgs/img-001-flashinfer-jit.png)

图 5: FlashInfer 中注意力变体的即时编译器,具有定义变体函子的 CUDA 代码字符串、额外的变量/张量和数据类型,用于填充核函数模板。相应的代码共享高亮显示。

#### 3.2.3 注意力变体的即时编译器

对于查询瓦片大小 $1$,我们使用 CUDA 核心模板,因为张量核心指令的 $m$(最小行数)为 $16$,对于其他查询瓦片大小使用张量核心。对于 FA3,我们提供 $64$ 的倍数的行瓦片大小,与 Hopper 的 WGMMA 要求对齐。瓦片大小在编译时根据任务细节(解码、预填充等)和硬件能力确定。块稀疏矩阵中的块行大小 $B_{r}$ 与查询瓦片大小 $T_{q}$ 对齐。

最近的大语言模型使用标准注意力算法的变体。在 CUDA 库中支持各种注意力变体是不可持续的,因为我们为每个变体专门化核函数以获得最大性能,并且变体数量正在快速增长。然而,大多数注意力变体与原始注意力具有相似的结构,因此我们可以使用相同的 FlashAttention 核函数骨架进行小的修改。受 FlexAttention [^19] 的启发,我们设计了一个可定制的 CUDA 模板和一个即时编译器,它接受注意力变体规范作为输入并生成优化的核函数代码。变体规范包括以下函子:

- QueryTransform、KeyTransform、ValueTransform: 在注意力计算之前应用于查询/键/值张量的变换。
- OutputTransform: 在返回之前应用于注意力输出张量的变换。
- LogitsTransform、LogitsMask: 在 softmax 计算之前应用于 logits 张量的变换,以及应用于 logits 张量的掩码。

每个函子都有一个固定的签名,它接受核函数参数、输入和当前查询/键/头索引作为输入,并返回输出。这些变体函数被指定为用户定义的变体类的成员,该类为变体函子创建闭包。LogitsTransform 和 LogitsMask 等函子受 FlexAttention [^19] 的启发,可用于实现具有定制 logits 后处理的注意力变体,例如自定义掩码、logits soft-cap [^52] [^67] 和滑动窗口注意力 [^4]。FlashInfer 在注意力变体规范中有一个是否使用 softmax 的选项,这使得它能够支持不使用 softmax 的注意力变体,例如 FlashSigmoid [^51]。FlashInfer 的查询和键变换函子使得可以将归一化、RoPE [^59] 和投影 [^14] 融合到注意力核函数中。

图 5 展示了 FlashInfer 如何将 FlashSigmoid [^51] 的注意力规范映射到 FlashInfer 的 CUDA 模板的不同部分。注意力规范接受一段 CUDA 代码来定义变体函子,这种设计还使用户能够使用高级 PTX 指令 <sup>1</sup> 甚至他们自己的库。即时编译器通过将变体类和其他信息插入模板来生成 CUDA 代码,生成的 CUDA 代码使用 PyTorch 的即时编译器 <sup>2</sup> 编译并注册为自定义算子 <sup>3</sup>。我们还支持通过框架无关的 DLPack <sup>4</sup> 接口编译到其他运行时系统。

### 3.3 动态感知运行时

在本节中,我们介绍 FlashInfer 的运行时设计,包括动态调度框架和用于内存高效注意力的可组合格式。

#### 3.3.1 负载均衡调度

在 FlashInfer 中,负载均衡调度算法旨在通过在所有流式多处理器上均匀分配工作负载来最小化流式多处理器空闲时间。它接受查询/输出和键/值维度的序列长度信息作为输入,并生成工作负载与协同线程阵列（Cooperative Thread Array, CTA）之间的映射以及部分和最终输出的索引映射。该算法在算法 1 中呈现(为简单起见省略了头维度)。我们的方法受 Stream-K [^44] 的启发;然而,由于大语言模型服务需要确定性输出,我们没有在 Stream-K 实现中加入原子聚合以避免非确定性行为。当提供相同的序列长度信息时,调度算法生成确定性的聚合顺序。

算法 1 FlashInfer 的均衡调度算法

 输入: $\{l_{qo}(i),l_{kv}(i)\}_{i}$, 查询瓦片大小 $T_{q}$。

 定义瓦片 $l_{q},l_{kv}$ 的成本为 ($\alpha,\beta$ 是超参数):
$$
\textrm{cost}(l_{q},l_{kv})=\alpha l_{q}+\beta l_{kv}
$$

 通过以下方式计算最大 KV 块大小 $L_{kv}$
$$
L_{kv}\leftarrow\frac{\sum_{i}\lceil\frac{l_{qo}(i)}{T_{q}}\rceil\cdot l_{kv}(i)}{\#\textrm{CTA}}
$$

 将每个查询瓦片的 KV 分割成块,最大大小为 $L_{kv}$,我们为每个块分配一个工作索引 $w$,块的长度为 $l_{kv}(w)$。

 令 $W=\{(w,l_{kv}(w))\}$ 并按长度降序对条目排序。

  $Q\leftarrow\textrm{PriorityQueue}(\{(c,0)\})$ 其中 $c$ 是 CTA 索引。

 while $W\neq\emptyset$ do

   $c,\textrm{current\_cost}\leftarrow Q.\textrm{pop}_{min}()$    $w,l_{kv}(w)\leftarrow W.\textrm{pop}()$    $\textrm{new\_cost}\leftarrow\textrm{current\_cost}+\textrm{cost}(T_{q},l_{kv}(w))$

  将块 $w$ 分配给 CTA $c$

   $Q.\textrm{push}((c,\textrm{new\_cost}))$

 end while

图 6 展示了 FlashInfer 运行时调度器的工作流程。注意力核函数不直接生成最终输出,因为一些长 KV 被分割成多个块,最终输出是所有块的部分输出的收缩(使用第 2.2 节中提到的注意力组合算子)。部分输出存储在用户提供的工作空间缓冲区中(见第 3.4 节)。FlashInfer 实现了高效的注意力组合算子,可以处理可变长度聚合。每个 CTA 的工作队列以及部分输出和最终输出之间的映射需要由调度器规划。一旦在 CPU 上计算出规划信息,FlashInfer 将规划信息异步复制到 GPU 上工作空间缓冲区的特定区域,规划信息用作持久注意力/收缩核函数的输入。调度器在每个生成步骤运行以在 CPU 上生成规划信息,因为序列长度在每个生成步骤都会变化,并且开销可以在多个层上摊销,因为相同的规划信息可以重用于所有层。

图 6: FlashInfer 的负载均衡运行时调度器,序列长度信息(查询/输出和键/值维度)被提供给调度器以计算规划信息:(1) 每个 CTA 的工作队列 (2) 部分输出和最终输出之间的索引映射。这些规划信息缓存在 GPU 端,用作持久注意力/收缩核函数的输入。

FlashInfer 保证注意力和收缩阶段都与 CUDA 图（CUDAGraph）[^16] [^37] 兼容。注意力和收缩阶段都使用持久核函数,一旦编译,网格大小是固定的,这意味着每个生成步骤都以相同的网格大小启动核函数。我们为工作空间缓冲区的每个部分设置固定偏移量以存储部分输出和规划信息,以确保传递给核函数的指针在每个生成步骤都相同,满足 CUDA 图的要求(详见附录 D.1)。我们将两个阶段合并为一个持久核函数,消除了核函数间的开销。

### 3.4 编程接口

FlashInfer 提供了一个编程接口,旨在与现有的大语言模型服务框架(如 vLLM [^24]、MLC-Engine [^34] 和 SGLang [^76])无缝集成。

[⬇](data:text/plain;base64,IyBDcmVhdGUgd29ya3NwYWNlIGJ1ZmZlcgp3b3Jrc3BhY2UgPSB0b3JjaC5lbXB0eSguLi4pCnNlcWxlbl9pbmZvLmluaXQoKQoKIyBDb21waWxlOiBjcmVhdGUgQ1VEQUdyYXBocwpncmFwaHMgPSBbXQpmb3IgdGFza19pbmZvIGluIHRhc2tfaW5mb3M6CiAgIyBJbml0OiBjb21waWxlIGtlcm5lbHMgYWNjb3JkaW5nIHRvIHNwZWMKICBhdHRuID0gQXR0ZW50aW9uV3JhcHBlcihhdHRuX3NwZWMsIHRhc2tfaW5mbywgd29ya3NwYWNlKQogIGcgPSB0b3JjaC5jdWRhLkNVREFHcmFwaCgpCiAgIyBEdW1teSBwbGFuCiAgYXR0bi5wbGFuKHNlcWxlbl9pbmZvKQogICMgQ2FwdHVyZSBDVURBIGdyYXBocwogIHdpdGggdG9yY2guY3VkYS5ncmFwaChnKToKICAgIGZvciBpLCBsYXllciBpbiBlbnVtZXJhdGUobGF5ZXJzKToKICAgICAgLi4uCiAgICAgIGF0dG4ucnVuKC4uLikKICAgICAgLi4uCiAgZ3JhcGhzLmFwcGVuZChnKQoKIyBSdW50aW1lOiBzZWxlY3QgdGhlIGJlc3QgQ1VEQUdyYXBoCmcgPSBzZWxlY3RfZ3JhcGgoZ3JhcGhzKQpmaW5pc2hlZCA9IEZhbHNlCiMgVGV4dCBnZW5lcmF0aW9uIGxvb3AKd2hpbGUgbm90IGZpbmlzaGVkOgogIHNlcWxlbl9pbmZvLnVwZGF0ZSgpCiAgIyBQbGFuIHBlciBnZW5lcmF0aW9uIHN0ZXAKICBhdHRuLnBsYW4oc2VxbGVuX2luZm8pCiAgIyBSZXBsYXkgQ1VEQS1HcmFwaAogIGcucmVwbGF5KCkK)

\# Create workspace buffer

workspace = torch.empty(...)

seqlen\_info.init()

\# Compile: create CUDAGraphs

graphs = \[\]

for task\_info in task\_infos:

\# Init: compile kernels according to spec

attn = AttentionWrapper(attn\_spec, task\_info, workspace)

g = torch.cuda.CUDAGraph()

\# Dummy plan

attn.plan(seqlen\_info)

\# Capture CUDA graphs

with torch.cuda.graph(g):

for i, layer in enumerate(layers):

...

attn.run(...)

...

graphs.append(g)

\# Runtime: select the best CUDAGraph

g = select\_graph(graphs)

finished = False

\# Text generation loop

while not finished:

seqlen\_info.update()

\# Plan per generation step

attn.plan(seqlen\_info)

\# Replay CUDA-Graph

g.replay()

清单 1: FlashInfer PyTorch 编程接口

清单 1 展示了 FlashInfer 的 PyTorch 编程接口。用户通过提供注意力变体规范、任务信息和用户分配的工作空间缓冲区(详见附录 D)来初始化包装器,工作空间缓冲区用于存储 FlashInfer 动态调度的部分输出和规划信息。核函数在初始化时即时编译并缓存以供重用。对于可组合格式(第 3.1.2 节),FlashInfer 创建多个注意力包装器,每个具有不同的块大小。具有不同平均查询长度和可组合格式配置的核函数在不同的 CUDA 图中编译和捕获。在运行时,服务框架根据当前的 KV 缓存配置选择最合适的 CUDA 图,确保针对不同工作负载特性的最佳性能。

plan 函数通过处理序列长度数据来生成负载均衡的调度计划,从而激活动态调度器。这些计划是可缓存的,允许在具有匹配序列长度规范的算子之间重用,例如生成步骤中的所有解码注意力。run 函数使用查询、键、值的输入和缓存的规划数据执行注意力计算,输出注意力结果。CUDA 图可以捕获对 run 函数的调用,并将整个注意力生成步骤编译成单个图。然而,plan 函数不会被 CUDA 图捕获,因为它在 CPU 上。plan 和 run 的分离受检查器-执行器（Inspector-Executor, IE）模型 [^33] [^53] [^46] 的启发,该模型广泛用于并行化不规则工作负载。

## 4 评估

在本节中,我们在核函数级和端到端性能上评估 FlashInfer v0.2,展示 FlashInfer 的设计如何应对大语言模型服务的挑战。相比 Triton 后端,我们在大语言模型服务基准测试中实现了 29-69% 的逐 token 延迟降低,在长上下文推理中实现了 28-30% 的延迟降低,在并行生成的大语言模型服务中实现了 13-17% 的加速。我们在 NVIDIA A100 40GB SXM 和 H100 80GB SXM GPU 上进行实验,使用 CUDA 12.4 和 PyTorch 2.4.0,存储和计算使用 f16 精度。
### 4.1 端到端大语言模型服务性能

我们使用 SGLang v0.3.4 [^76] 评估 FlashInfer 的性能，并将其与两种设置进行比较：使用 Triton v3.0 [^63] 的 SGLang。后者是针对 NVIDIA GPU 优化的领先大语言模型（Large Language Model, LLM）服务引擎；然而，其注意力核心是闭源的，这限制了透明度和社区驱动改进的潜力。为确保全面评估，我们采用了两个数据集：广泛使用的 ShareGPT 数据集 <sup>5</sup> 和一个序列长度在 512 到 2048 个 token 之间均匀分布的合成工作负载（Variable）。我们在延迟敏感的在线服务设置下测量首 token 时间（Time-To-First-Token, TTFT）和逐 token 延迟（Inter-Token-Latency, ITL），请求速率被调整以将 P99 TTFT 保持在 200ms 以下。

图 7：集成了 FlashInfer 和 Triton 的 SGLang 的中位逐 token 延迟（ITL）和中位首 token 时间（TTFT）。

图 7 展示了在 Llama 3.1 [^15] 8B（在 1xH100 上）和 Llama 3.1 70B（在 4xH100 上）模型上测量的 ITL 和 TTFT。与使用 Triton 后端的 SGLang 相比，FlashInfer 后端在所有设置中都显示出一致的加速。

### 4.2 输入动态性的核心性能

在本节中，我们在不同序列长度分布下测量 FlashInfer 生成的核心性能与最先进的开源 FlashAttention 库的对比，我们使用最新的主分支 <sup>6</sup>，其中包括 FlashAttention2 和 FlashAttention3 核心。我们将批大小（batch size）固定为 16，并选择三种不同的序列长度分布：常量（1024）、均匀（512 到 1024）和偏斜（Zipf 分布，平均长度 1024）。对于预填充（prefill）核心，我们启用了因果掩码，因为这是 LLM 服务中的常见设置。

图 8：解码（上）和预填充（下）核心的实际带宽和浮点运算利用率（越高越好）。

图 8 显示了解码和预填充核心的实际带宽和浮点运算（FLOPs）利用率。由于我们的负载均衡动态调度器（3.3.1 节），FlashInfer 的核心在均匀和偏斜序列长度分布下显著优于 FlashAttention 核心。FlashInfer 的解码注意力优于 FlashAttention 核心，因为我们的多功能块大小选择（3.2.2 节），而 FlashAttention 使用的解码块大小不是最优的。

### 4.3 长上下文推理的可定制性

在本节中，我们演示 FlashInfer 的定制化注意力核心如何显著加速 LLM 推理。我们专注于 Streaming-LLM [^68]，这是一种能够以恒定 GPU 内存使用量进行百万 token 推理的最新算法。虽然 Streaming-LLM 需要专门的注意力核心以获得最佳性能，特别是将旋转位置编码（RoPE）[^59] 与注意力结合的融合核心，但 FlashInfer 只需为查询/键变换增加 20 行代码即可生成这样的融合核心。我们比较了 FlashInfer 生成的融合核心与未融合核心（FlashInfer 和 FlashAttention 的）的性能，并量化了将 FlashInfer 核心集成到 StreamingLLM 中所实现的端到端延迟降低。

图 9：上：使用 FlashInfer 融合核心和 FlashAttention 未融合核心的 Streaming-LLM 的端到端延迟，包含原始实现。下：FlashInfer 融合 RoPE 核心与 FlashAttention 未融合核心的带宽利用率比较。

对于端到端性能，我们在 MT-Bench [^75] 数据集上运行 Vicuna-13B [^9] 推理，并测量使用和不使用 FlashInfer 核心的 Streaming-LLM 的逐 token 延迟（ITL）。图 9 显示了我们优化的 Streaming-LLM 实现（我们注意到原始实现不是最优的，存在不必要的开销）中使用和不使用 FlashInfer 融合核心的 ITL。在不同设置下（通过改变 Streaming-LLM 的最近窗口大小），FlashInfer 的融合核心可以实现 $28-30\%$ 的延迟降低。原始实现作为基线参考包含在内。我们还展示了 FlashInfer 的融合 RoPE 核心与 FlashAttention 的 RoPE 核心和 FlashAttention 的注意力核心组合之间的核心级性能比较。与不融合注意力和 RoPE 相比，FlashInfer 的融合 RoPE 核心实现了 1.6-3.7 倍的更高带宽利用率，这凸显了注意力核心可定制性的重要性。

### 4.4 并行生成性能

在本节中，我们说明 FlashInfer 的可组合格式如何增强并行解码。随着并行生成成为 LLM 服务中的一项重要任务，它在 LLM 智能体中提供了极大的效用。OpenAI API 提供了一个"n"参数 <sup>7</sup> 来促进同时生成多个 token。由于通常存在共享前缀，前缀缓存可以显著提高并行生成的效率。FlashInfer 中的可组合格式（见 3.1.2 节）允许解耦共享前缀和后续后缀之间的注意力计算，这可以用来加速并行解码。

![Refer to caption](imgs/img-002-paragen-itl.png)

图 10：在并行生成期间使用和不使用可组合格式的 MLC-Engine 的 ITL 和 TTFT，x 轴表示可组合格式性能，y 轴表示单一格式性能，如果一个点在对角线上方，则意味着可组合格式优于单一格式。不同的并行生成 n 以不同颜色显示。

我们在前缀缓存配置下在 MLC-Engine [^34] 中实现了可组合格式，并评估了并行生成期间的性能。评估在具有 8B 和 70B 参数的 Llama 3.1 模型 [^15] 上使用 ShareGPT 数据集进行。在固定请求速率为 16 的情况下，我们在集合 ${1,2,4,8,16,32,64}$ 上改变并行 token 的数量，将这些结果与禁用可组合格式的 MLC-Engine 配置进行比较。图 10 展示了使用和不使用可组合格式的 MLC-Engine 的 ITL（推理时间延迟）和 TTFT（首 token 时间）结果。

对于中等水平的并行生成（$4\leq n\leq 32$），FlashInfer 的可组合格式为 ITL 和 TTFT 都带来了一致的加速。峰值加速出现在 $n=4$，其中 8B 模型的 ITL 降低了 $13.73\%$，70B 模型的 ITL 降低了 $17.42\%$，而 8B 模型的 TTFT 降低了 $16.41\%$，70B 模型的 TTFT 降低了 $22.86\%$。较小的 $n$ 值由于块大小增加不足而无法从可组合格式中受益。对于较大的 $n$，计算不再由注意力过程主导（特别是在序列长度较短的 ShareGPT 情况下），导致可组合格式的优势趋于平稳。

## 5 相关工作

### 5.1 注意力优化

多头注意力（Multi-Head Attention, MHA）[^64] 面临计算和 IO 挑战。FasterTransformer [^38] 通过融合多头注意力（Fused Multi-Head Attention, FMHA）减少全局内存占用，但由于共享内存使用与序列长度成线性关系，因此无法扩展到长上下文。ByteTransformer [^73] 在可变长度输入上优化 FMHA。FlashAttention [^12] 使用在线 softmax [^32] 技巧将共享内存占用减少到恒定大小，从而支持长上下文。FlashAttention2 和 3 [^11] [^56] 通过改进循环结构和重叠 softmax 与 GEMM 进一步优化 FlashAttention。FlashDecoding [^13] 将 Split-K 应用于解码注意力核心。LeanAttention [^54] 使用 StreamK [^44] 来减少注意力中的波量化（wave-quantization）[^41]（在固定序列长度下）。FlashInfer 扩展了 FlashAttention2 和 3 模板以支持稀疏注意力核心，同时在可变长度序列上使用类似 StreamK 的优化。Nanoflow [^77] 引入了 GEMM、注意力和通信操作的水平融合，而 POD-Attention [^23] 专注于优化分块预填充注意力。FlashInfer 的即时编译（JIT）框架可以扩展以生成支持这些融合技术的核心。FlashDecoding++ [^20] 利用注意力尺度统计来预定义统一的最大值。该过程将注意力组合（2.2 节）转换为求和，使 TMA Store Reduce [^10] 能够异步更新全局注意力状态，这与 FlashInfer 的贡献是正交的，我们将其留作未来工作。

最近的工作如 RelayAttention [^78]、Hydragen [^22]、ChunkAttention [^70] 和 Parrot [^27] 探索了共享前缀解码注意力，但需要为前缀和后缀分别管理 KV 缓存。相比之下，FlashInfer 的可组合格式支持具有统一页表管理的多级、多前缀解码，使其能够无缝集成到 LLM 服务框架中，而无需修改内存管理模块。

### 5.2 GPU 上的稀疏优化

FusedMM [^50] 探索了稀疏-稠密矩阵乘法（SpMM）融合，尽管它省略了 softmax 计算，限制了加速注意力的直接适用性。[^74] 探索了图注意力网络（GAT）核心融合，SAR [^35] 序列化稀疏注意力聚合，类似于 FlashAttention，这两项工作都没有探索使用张量核心。Blocksparse 库 [^17] 使用张量核心实现 BSR GEMM。[^7]、TC-GNN [^65] 和 Magicube [^26] 提出向量稀疏格式以有效利用张量核心。FlashInfer 改进了这些方法，在 FlashAttention 中支持任意块大小 $(b_{r},b_{c})$。

### 5.3 注意力编译器

FlexAttention [^19] 为编程注意力变体提供了用户友好的接口，将它们编译成在 Triton [^63] 中实现的块稀疏 FlashAttention。它使用 PyTorch Compiler [^3] 自动生成反向传播。FlashInfer 扩展了 FlexAttention 的编程接口以支持查询/键变换，并专注于 LLM 服务的向量稀疏性和负载均衡。FlashInfer 生成 CUDA 代码而不是 Triton，因为在许多用例中 Triton 仍然不如 CUDA 和 CUTLASS。FlashInfer 可以在前向传播中作为 FlexAttention 的后端。Mirage [^66] 使用概率等价验证器优化 GEMM 和 FlashAttention 的分块策略，依赖 Triton 和 CUTLASS 进行代码生成。然而，它缺乏对可变长度和稀疏数据结构的支持，并且不包括安全 softmax，这与直接适用于 LLM 服务的 FlashInfer 不同。

### 5.4 LLM 服务系统

Orca [^72] 引入了连续批处理以提高吞吐量。PagedAttention [^24] 使用页表进行 KV 缓存管理。Sarathi-serve [^1] 通过将解码操作与分块预填充搭载来提高效率，而 SGLang [^76] 利用基数树（RadixTree）实现更好的前缀缓存和 KV 管理。FlashInfer 通过块稀疏注意力核心为这些注意力机制提供了统一的解决方案。vAttention [^47] 表明 GPU 虚拟内存可以在 PageAttention 中管理地址转换，而无需特殊核心。然而，动态 KV 缓存稀疏性等挑战仍然存在，如 Quest [^60] 所示。在这里，FlashInfer 的块稀疏核心仍然有效。此外，FlashInfer 可以通过为连续 KV 缓存存储生成核心来与 vAttention 结合使用。

## 6 讨论

目前，FlashInfer 仅支持注意力计算的前向传播。要扩展 FlashInfer 并将其应用于训练，需要开发可定制的反向注意力核心模板，我们计划在未来工作中探索这一点。关于 FlashInfer 的通用性，我们的方法将计算与块调度解耦，允许通过将调度委托给运行时调度器而不是将其嵌入注意力模板中，从而实现多样化的分块策略，如 FlashDecoding [^20] 和 Lean Attention [^54]。这种设计泛化了调度算法，如算法 1 中详细说明的那样，用于负载均衡和波量化减少，同时针对跨架构（例如，用于 Turing/Ampere/Ada 的 FlashAttention2 [^11] 和用于 Hopper 的 FlashAttention3 [^56]）的最佳 GPU 性能。尽管 Triton [^63] 等框架提供了 GPU 无关接口，但它们在采用新硬件特性方面往往滞后；我们的模板设计空间，表示为 $f_{\textrm{epilogue}}(\textrm{scan}(f_{\textrm{logits}}(f_{q}(Q)\cdot f_{k}(K)))\cdot f_{v}(V))$，涵盖了大多数注意力函数，包括最近的变体，如多头潜在注意力（Multi-head Latent Attention, MLA）[^14] 和线性注意力（Linear Attention）[^69] 的内部注意力组件。

## 7 结论与未来工作

在本文中，我们提出了 FlashInfer，一个用于 LLM 服务的多功能且高效的注意力引擎。我们提出了统一的块稀疏存储和可组合格式以提高内存效率，即时编译以实现定制化，以及负载均衡调度器以应对输入动态性。我们在各种推理场景中评估了 FlashInfer 的性能，在核心级和端到端 LLM 服务指标上显示出强大的性能。未来，我们计划探索将更高级别的 DSL [^66] [^19] 编译为 FlashInfer 中的注意力规范，以及为其他后端 [^45] [^58] [^63] 生成代码。FlashInfer 项目是开源的，可在 [https://github.com/flashinfer-ai/flashinfer](https://github.com/flashinfer-ai/flashinfer) 获取，并已在生产级系统中大规模部署。

## 8 致谢

我们感谢匿名 MLSys 审稿人提供的建设性意见，感谢 LMSYS ORG、UW Syslab 和 SAMPL 研究小组、CMU Catalyst 小组的有用反馈和讨论，感谢 Yaxing Cai、Junru Shao、Lianmin Zheng、Ying Sheng、Liangsheng Yin、Lily Liu、Woosuk Kwon、Cody Yu、Ray Wan、Bowen Wang、Pavani Majety、Elfie Guo、Travis Addair、Cuimi Guo 在将 FlashInfer 集成到 LLM 服务框架中的帮助，感谢 Zhuoming Chen、Lesheng Jin、Antoni Baum、Kaichao You、Simon Mo、Ke Bao、Byron Hsu、Zhiqiang Xie、Haofeng Huang、Sirui Lu、Henry Xiao、Chi-Chih Chang、Yilong Zhao、Size Zheng、Bohan Hou、Yang Yu、Nandor Licker、Tsu Bin、Hieu Pham、Horace He、Vijay Thakkar、Yuxian Qiu、Freddy Qi、June Yang、Bing Xu、Anxhelo Xhebraj、Evghenii Gaburov、Bastian Hagedorn 以及所有社区贡献者对 FlashInfer 项目的投入和反馈。这项工作部分得到了 NSF 奖项 CNS-2211882 以及来自 OctoAI、Qualcomm 和 CMU 开源软件奖学金的支持。来自 UW 的研究人员部分得到了 NSF 奖项 CCF-1518703 以及 ACE 和 PRISM 的支持，这是 JUMP 2.0 中的七个中心中的两个，JUMP 2.0 是由 DARPA 赞助的半导体研究公司（SRC）项目；Zihao Ye 得到了 NVIDIA 研究生奖学金的支持。Luis Ceze 得到了 Lazowska 捐赠教授职位的支持。本文中的观点和结论不反映这些资助机构的观点。

## 参考文献

## 附录 A 分组查询注意力的头组融合

分组查询注意力（Grouped-Query Attention, GQA）[^2] 允许多个查询头共享相同的键-值（KV）头。当查询长度较短时，为每个查询头分配不同 GPU 线程块（threadblock）的直接实现使大部分潜在的 KV 缓存重用未得到充分利用。为了解决这一限制，FlashInfer 提供了一种*头组融合*策略：不同的 KV 头映射到各个线程块，而查询头与查询长度维度融合。这种融合方案在图 11 中说明，图中显示了融合行索引与原始行索引和头索引的关系。通过将查询头维度与线程块映射中的行维度合并，对组中所有查询头来说，单次 KV 缓存的共享内存加载就足够了，从而实现更好的内存重用并提高 GQA 操作的吞吐量。

图 11：FlashInfer 在 GQA 中将查询头与查询长度维度进行头组融合。

我们主要在查询长度较短时优先使用头组融合。当查询长度足够大时，查询维度本身就能产生足够的工作负载来有效利用 KV 缓存，使头组融合变得不那么关键。类似的想法也在其他框架中进行了探索，例如 TensorRT-LLM [^40] 中的 XQA [^43]。

## 附录 B 稀疏聚集的开销

在 3.2.1 节中，我们详细介绍了 FlashInfer 稀疏加载模块的设计，该模块将稀疏行从全局内存传输到连续的共享内存中。在这里，我们测量 FlashInfer 中与稀疏聚集相关的性能开销，分别针对*解码*和*预填充*核心。

图 12：上：在 FA2/FA3 模板上使用稠密/稀疏 KV 缓存的（因果）预填充注意力核心实现的 TFLOPs/s。下：稠密/稀疏 KV 缓存的解码注意力核心实现的带宽利用率。我们使用页大小为 1 的 PageAttention（向量稀疏）作为稀疏 KV 缓存。x 轴显示各种批大小和序列长度。

图 12 比较了稀疏和稠密（连续）KV 缓存在预填充和解码核心中的实际吞吐量。对于预填充核心，我们测量因果注意力场景，这在 LLM 服务中很常见。对于连续 KV 缓存，我们使用可变长度参差张量（RaggedTensor）预填充注意力 API <sup>8</sup>。对于稀疏 KV 缓存，我们使用 PagedKVCache 预填充注意力 API <sup>9</sup>。

查询头和 KV 头的数量都固定为 32，头维度设置为 128。我们改变批大小和序列长度来测量实际吞吐量。对于解码核心，稀疏和稠密 KV 缓存之间的性能差距可以忽略不计（在 $1\%$ 以内）。对于预填充核心，大约有 $10\%$ 的性能差距。

请注意，FA3 模板中的稠密注意力使用 TMA 指令（张量内存访问，Tensor Memory Access）进行键/值加载，这对稀疏聚集不可用，因为 Hopper 架构的 TMA 仅支持固定步长访问，而稀疏聚集需要任意行索引。因此，FA3 上的稀疏聚集依赖于 Ampere 风格的异步复制指令和手动指针算术。这种方法消耗更多寄存器，并需要更小的 KV 块大小以避免寄存器溢出，导致性能差距略大。相比之下，在 FA2 模板中（稀疏和稠密都使用 Ampere 的异步复制），差距较小，因为使用了相同的块大小。

当块稀疏矩阵中的块列大小很大时（例如，128 或更大），TMA 可以用于稀疏聚集，因为每个 TMA 指令在单个块内以固定步长操作。我们将此优化留作未来工作。然而，增加块列大小会降低块稀疏格式的灵活性，这可能不适合所有用例。

## 附录 C 后端的选择

对于 NVIDIA GPU，我们在 CUDA/CUTLASS [^62] 之上构建 FlashInfer，而不是 Triton [^63]，原因如下：

1. 高级 NVIDIA GPU 特性。CUTLASS 支持专门的 GPU 功能，如线程束特化（warp-specialization）[^42] 和 TMA 指令 [^39]，这些在 Triton 中目前处于实验阶段或不受支持。
2. 细粒度核心优化。虽然 Triton 提供块级抽象，但 CUDA/CUTLASS 提供了对线程级寄存器的更精细控制。这种灵活性简化了将低级优化（例如，PTX 内联函数）直接合并到我们的 JIT 模板中，这在 Triton 中更具挑战性。

我们的负载均衡调度器设计（3.3.1 节）在很大程度上与后端无关，使我们有可能在未来版本的 FlashInfer 中集成 Triton，并将我们的方法适应其他硬件平台。

## 附录 D 内存管理

FlashInfer 管理一个页锁定（固定）主机缓冲区和一个设备工作空间缓冲区，用于存储调度器元数据和 split-k 部分输出。我们将设备工作空间缓冲区划分为*节*，每个节对应调度器元数据或部分 split-k 输出的数组。对于调度器中的每个计划调用，我们在固定主机缓冲区上计算调度器元数据，然后发出 cudaMemcpyAsync 将这些数据传输到设备工作空间缓冲区的相应节中。

### D.1 CUDA 图兼容的工作空间布局

一旦核心被 CUDA 图捕获，其参数（指针和标量）就变得固定，这意味着设备工作空间缓冲区的每个节必须在整个捕获图的生命周期内保持一致的地址。因此，我们根据调度器元数据和部分输出的上界估计，为每个节分配工作空间缓冲区到其最大所需容量。

### D.2 Split-K 直写优化

在 FlashInfer 的负载均衡调度器（3.3.1 节）中，KV 分割仅应用于具有大 KV 长度的请求。具有短 KV 长度的请求不需要分割，因此没有从部分输出进行归约的步骤。为了节省计算和工作空间内存，这些小请求可以将其部分输出直接写入最终输出缓冲区（绕过设备工作空间缓冲区）。这种方法减少了所需的工作空间大小以及收缩核心内的计算负载。

### D.3 工作空间缓冲区大小估计

工作空间缓冲区大小取决于两个主要因素：（1）调度器元数据所需的空间，以及（2）存储部分 split-k 输出所需的空间。

##### 调度器元数据。

每个元数据节的最大大小源自最大可能的并发请求数和最大累积请求长度。用户必须在调度器的第一个规划阶段提供这些上界。

##### 部分输出。

部分输出的大小取决于问题维度（即，头数和头维度）以及每次核心启动的协同线程阵列（CTA）数量。在我们的负载均衡算法 3.3.1 中，只有被认为是"长"的请求——那些 KV 长度超过总 KV 长度除以 CTA 数量的请求——才会被分割。根据 D.2 节中的直写优化，只有这些分割请求在工作空间缓冲区中产生输出。由于分割数量不能超过 CTA 的总数，并且每个分割最多产生两个必须合并的块，因此最多有 $2\times\#\text{CTA}$ 个部分输出。每个块产生大小为 $T_{q}\cdot H_{qo}\cdot(D+1)$ 的部分输出，其中 $T_{q}$ 是查询块大小，$H_{qo}$ 是头数，$D+1$ 是头维度和 LSE 维度。因此，总部分输出大小的上界是：

$$
2\,\#\text{CTA}\times T_{q}\times H_{qo}\times(D+1).
$$

默认情况下，CTA 的总数设置为 $k\times\#\text{SM}$，其中 $\#\text{SM}$ 表示 GPU 上的流式多处理器（streaming multiprocessor）数量，$k$ 被选择以最大化 CTA 级占用率。对于具有高寄存器使用量的基于张量核心的微核心，在 Ampere 上 $k$ 通常不超过 2，在 Hopper 上通常为 1（每个 SM 一个 CTA，也称为持久核心）。

## 附录 E 注意力与其他操作的重叠

Nanoflow [^77] 在单独的 CUDA 流中重叠 GEMM、注意力和设备间通信，为每个操作分配固定数量的流式多处理器。在 FlashInfer 中，用户可以通过计划函数提供此流式多处理器数量，FlashInfer 负载均衡调度器将相应地分配块。

## 附录 F FP8–FP16 混合精度注意力

最近的 LLM 经常采用 fp8 KV 缓存来减少内存带宽和存储成本 [^31]。在 FlashInfer 中，我们实现了*混合精度*注意力核心，其中查询和输出保持 fp16，而 KV 缓存以 fp8 存储。我们利用 [^18] 提出的快速数值数组转换器和片段混洗器来加速反量化并有效处理位宽不匹配。这种设计允许减少内存占用和更高的带宽利用率，而不会显著损害数值精度。

## 附录 G 其他评估

在本节中，我们提供额外的评估结果，以进一步验证 FlashInfer 在不同实验条件下的性能、可扩展性和鲁棒性。

### G.1 与 FlexAttention 的比较

我们在 NVIDIA H100 80GB SXM 上使用 AttentionGym [^49] 基准测试在不同注意力变体上比较 FlashInfer 和 FlexAttention [^19]。我们使用批大小 $16$、头数 $16$ 和头维度 $128$ 进行评估，CUDA 版本和 Triton 版本分别固定为 12.4 和 3.2。表 1 至表 4 显示了 FlashInfer 和 FlexAttention 的性能（单位：TFLOPS/s），数字越高表示性能越好。在所有四种场景和一系列序列长度中，FlashInfer 始终优于 FlexAttention，在较长序列长度下尤其有显著提升。更好的性能主要归功于使用 Hopper 微架构的高级特性（如线程束特化和 TMA）以及 CUTLASS 对 Triton 的细粒度资源控制（在寄存器级而不是块级）。请注意，一旦 Triton 完全支持这些特性，这些差距将会缩小。

表 1：因果注意力

| 序列长度 | FlexAttention | FlashInfer |
| --- | --- | --- |
| 512 | 209.11 | 250.454 |
| 1024 | 294.53 | 406.554 |
| 2048 | 376.90 | 487.236 |
| 4096 | 421.00 | 548.388 |
| 8192 | 441.26 | 587.903 |
| 16384 | 453.57 | 612.259 |

表 2：带有 Logits SoftCap 的注意力

| 序列长度 | FlexAttention | FlashInfer |
| --- | --- | --- |
| 512 | 241.51 | 336.487 |
| 1024 | 327.50 | 409.534 |
| 2048 | 379.57 | 468.769 |
| 4096 | 403.39 | 489.667 |
| 8192 | 407.82 | 515.573 |
| 16384 | 409.89 | 520.935 |

表 3：ALiBi 偏置 [^48]

| 序列长度 | FlexAttention | FlashInfer |
| --- | --- | --- |
| 512 | 253.22 | 403.899 |
| 1024 | 344.70 | 500.220 |
| 2048 | 406.14 | 535.498 |
| 4096 | 426.13 | 561.324 |
| 8192 | 436.35 | 573.493 |
| 16384 | 434.86 | 578.005 |

表 4：滑动窗口（窗口大小 = $1024$）

| 序列长度 | FlexAttention | FlashInfer |
| --- | --- | --- |
| 512 | 206.51 | 236.363 |
| 1024 | 292.25 | 374.108 |
| 2048 | 350.91 | 381.464 |
| 4096 | 368.45 | 384.998 |
| 8192 | 373.25 | 384.514 |
| 16384 | 367.91 | 380.506 |

### G.2 共享前缀注意力核心的评估

我们使用后缀长度 $128$ 测量共享前缀注意力核心。表 5 显示了在不同共享前缀长度、场景和批大小下的核心延迟，其中数字以微秒（us）为单位，"composable"表示可组合格式，而"single"表示单一格式。可组合格式在长前缀（例如，32k）和大批大小（例如，$64$）下受益。然而，这些加速并不总是产生成比例的端到端收益，因为实际的共享前缀大小往往较小。

表 5：共享前缀注意力核心延迟

| 共享前缀长度 | 可组合 (BS=16) | 单一 (BS=16) | 可组合 (BS=64) | 单一 (BS=64) |
| --- | --- | --- | --- | --- |
| 1024 | 45.17 | 46.52 | 87.86 | 130.49 |
| 8192 | 88.67 | 226.57 | 125.76 | 931.75 |
| 32768 | 217.42 | 945.67 | 254.54 | 4090 |

### G.3 可变序列长度和负载均衡调度器的消融研究

我们对负载均衡调度器（3.3.1 节）的效果进行了消融实验。表 6 和表 7 显示了在 NVIDIA H100 SXM5 GPU 上运行的 Llama 3.1-8B-Instruct 使用 SGLang [^76] + FlashInfer（使用和不使用负载均衡调度器）的结果。我们使用三个数据集评估逐 token 延迟（ITL，ms）和首 token 时间（TTFT，ms）：ShareGPT、输入长度从 $U(512,2048)$ 采样且输出固定为 $256$ 的可变序列长度，以及输入长度从 $U(4096,16384)$ 采样且输出固定为 $256$ 的可变序列长度。表中的"RR"表示请求速率。

表 6：负载均衡调度器消融研究（ITL）

| 场景 | 使用负载均衡 | 不使用负载均衡 | Triton |
| --- | --- | --- | --- |
| ShareGPT (RR=16) | 8.96 | 9.16 | 9.36 |
| $U(512,2048)$ (RR=8) | 8.21 | 8.42 | 8.49 |
| $U(4096,16384)$ (RR=1) | 8.63 | 13.89 | 11.08 |

表 7：负载均衡调度器消融研究（TTFT）

| 场景 | 使用负载均衡 | 不使用负载均衡 | Triton |
| --- | --- | --- | --- |
| ShareGPT (RR=16) | 39.05 | 39.42 | 52.92 |
| $U(512,2048)$ (RR=8) | 66.78 | 67.38 | 68.48 |
| $U(4096,16384)$ (RR=1) | 411.02 | 421.60 | 566.30 |

### G.4 vLLM 集成评估

我们比较了使用 FlashInfer 后端的 vLLM 和其默认后端，在固定请求速率为 $16$ 的情况下，在表 8 中报告吞吐量（tokens/s）、逐 token 延迟（ITL，ms）和首 token 时间（TTFT，ms）。使用 fp8 KV 缓存时，FlashInfer 将 ITL 降低了约 13%，但在 vLLM 集成中主机端的大量 Python 开销（例如数组操作）导致使用 bf16 时出现轻微回归。我们未来的优化将在 C++ 中解决这些问题，并将调度器移至设备。

表 8：vLLM 集成评估

| 后端 | 吞吐量 | 中位 ITL | 中位 TTFT |
| --- | --- | --- | --- |
| 默认 (bf16) | 6062.89 | 10.42 | 35.85 |
| FlashInfer (bf16) | 6065.41 | 10.63 | 36.60 |
| 默认 (e4m3) | 6015.86 | 12.56 | 39.74 |
| FlashInfer (e4m3) | 6020.32 | 10.92 | 37.93 |

### G.5 细粒度块稀疏性评估

FlashInfer 支持细粒度块稀疏矩阵，这在许多 KV 缓存剪枝算法中很有用。我们在 Quest [^60] 上测量核心性能，这是一种最先进的长上下文建模算法，在 KV 缓存中使用细粒度稀疏性。我们比较了 Quest 中使用 FlashInfer 的批解码注意力核心，并在配置为（块大小 16、num\_qo\_heads $32$、num\_kv\_heads $32$、head\_dim $128$）的 NVIDIA H100 SXM5 GPU 上将其性能与 PyTorch SDPA 和 FlexAttention 进行比较。所有报告的延迟值以微秒（us）为单位。

如表 9 至表 11 所示，FlashInfer 展示了相当大的性能优势，对于长序列长度实现了高达 20 倍的加速。目前 FlexAttention 依赖于大块大小模板，而 FlashInfer 采用稀疏行聚集策略来利用稠密张量核心处理小块大小。这种设计选择支持细粒度 KV 缓存剪枝。

表 9：FlashInfer 细粒度稀疏性延迟（us）

<table><tbody><tr><td></td><td colspan="4">page_budget</td></tr><tr><td>seq_len</td><td>64</td><td>128</td><td>256</td><td>512</td></tr><tr><td>4096</td><td>20.299</td><td>30.361</td><td>44.383</td><td>44.430</td></tr><tr><td>8192</td><td>22.273</td><td>28.603</td><td>44.928</td><td>68.194</td></tr><tr><td>16384</td><td>20.485</td><td>28.678</td><td>44.677</td><td>68.700</td></tr><tr><td>32768</td><td>22.371</td><td>28.700</td><td>44.988</td><td>68.478</td></tr></tbody></table>

表 10：PyTorch SDPA 细粒度稀疏性延迟（us）

<table><tbody><tr><td></td><td colspan="4">page_budget</td></tr><tr><td>seq_len</td><td>64</td><td>128</td><td>256</td><td>512</td></tr><tr><td>4096</td><td>287.684</td><td>288.904</td><td>287.715</td><td>287.807</td></tr><tr><td>8192</td><td>474.631</td><td>474.508</td><td>474.683</td><td>473.070</td></tr><tr><td>16384</td><td>857.319</td><td>857.570</td><td>857.094</td><td>857.728</td></tr><tr><td>32768</td><td>1711.955</td><td>1711.621</td><td>1713.093</td><td>1711.709</td></tr></tbody></table>

表 11：FlexAttention 细粒度稀疏性延迟（us）

<table><tbody><tr><td></td><td colspan="4">page_budget</td></tr><tr><td>seq_len</td><td>64</td><td>128</td><td>256</td><td>512</td></tr><tr><td>4096</td><td>1100.349</td><td>1097.356</td><td>1073.753</td><td>1071.797</td></tr><tr><td>8192</td><td>1092.695</td><td>1099.100</td><td>1078.081</td><td>1074.886</td></tr><tr><td>16384</td><td>1109.817</td><td>1101.535</td><td>1077.639</td><td>1076.859</td></tr><tr><td>32768</td><td>1169.109</td><td>1187.395</td><td>1176.332</td><td>1174.502</td></tr></tbody></table>

[^1]: Agrawal, A., Kedia, N., Panwar, A., Mohan, J., Kwatra, N., Gulavani, B. S., Tumanov, A., and Ramjee, R. Taming throughput-latency tradeoff in llm inference with sarathi-serve. *Proceedings of 18th USENIX Symposium on Operating Systems Design and Implementation, 2024, Santa Clara*, 2024.
