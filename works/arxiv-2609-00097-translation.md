---
title: "比 Flash 更快：利用注意力稀疏性实现高效长上下文解码"
sourceTitle: "Faster Than Flash: Exploiting Attention Sparsity for Efficient Long-Context Decoding"
sourceUrl: "https://arxiv.org/abs/2609.00097"
authors: "Zhigeng Liu, Zhiyuan Ning, Ruixiao Li, Xiaoran Liu, Yuerong Song, Min Zhang, Ziwei He, Xipeng Qiu"
sourceFigureCount: 2
pipelineRunId: "20260903-141030"
pipelineSource: "translate/20260903-141030/works-ready/arxiv-2609-00097-translation.md"
---


# 比 Flash 更快：利用注意力稀疏性实现高效长上下文解码

1]复旦大学，上海，中国 2]上海创新研究院，上海，中国 3]哈尔滨工业大学，哈尔滨，中国 [†]通讯作者 253108120105@sii.edu.cn, zhangmin2021@hit.edu.cn, ziwei.he@sii.edu.cn, xpqiu@fudan.edu.cn

Zhigeng Liu    Zhiyuan Ning    Ruixiao Li    Xiaoran Liu    Yuerong Song    Min Zhang    Ziwei He    Xipeng Qiu 单位：[ 单位：[ 单位：[

## 摘要

长上下文大语言模型（Large Language Models, LLMs）的发展受到解码阶段内存带宽瓶颈和注意力机制二次复杂度的制约。为克服基于元数据指标的内存开销与自适应选择策略的计算低效之间的固有权衡，我们提出 FFD（Faster Flash Decoding，更快的闪存解码），这是一个突破长上下文解码中内存墙的硬件-算法协同设计框架。FFD 将选择器和计算器集成到完全融合的内核中，使用低比特量化实现内容感知扫描，取代外部元数据索引。此外，我们引入 top-δ 策略，动态过滤块以实现分布自适应的稀疏性，无需全局同步。FFD 是一个训练无关的即插即用解决方案，还能复用扫描结果进行计算，实现高达 11.6× 的内核级加速比，可扩展至 256K 上下文长度，端到端吞吐量提升 2.37×。在 RULER 和 LongBench 上的实证验证表明，FFD 在保持模型精度的同时实现高比例稀疏性，代码已开源：[https://github.com/qluoluo/faster-flash-decoding](https://github.com/qluoluo/faster-flash-decoding)。

## 1 引言

![参见图注](imgs/img-001-ffa_intro-v3.png)

图 1：选择策略对比。(a) Top-k（固定预算）速度快但无法适应分布形状。(b) Top-p 提供动态基数，但由于全局同步和排序引入明显开销，破坏流式流水线。(c) Top-δ（本文方法）使用相对于局部最大值的相对阈值，兼具 top-p 的自适应性和 top-k 的硬件高效性。

处理长上下文的能力已成为现代大语言模型（LLMs）[^1] [^2] [^3] [^4] 的标志性特征。然而，长上下文能力在解码阶段的成本极其高昂。随着序列长度增长，标准注意力机制表现出二次计算复杂度，Key-Value（KV）缓存呈线性内存增长 [^5]，在解码阶段造成严重的内存墙瓶颈 [^6] [^7]。与计算主导且并行处理查询的预填充阶段不同，自回归解码阶段受内存带宽限制：每个 token 生成都需要从 HBM（高带宽内存）重新加载整个 KV 缓存，使 IO 成为主要瓶颈而非浮点运算。因此，稀疏注意力机制，特别是训练无关的即插即用方法，已成为减少计算开销而无需重新训练模型的关键研究方向 [^8] [^9] [^10] [^11] [^12]。

尽管稀疏注意力技术多种多样，大多数方法都遵循解耦的选择器-计算器范式（Selector-Computer Paradigm）。在这种标准工作流程中，选择器首先基于指标过滤索引，然后计算器检索数据进行计算。这种分离使计算器无法复用选择器的中间计算结果，导致效率瓶颈。此外，该范式中的两个核心组件——重要性指标和选择策略——面临各自的困境。一方面，为确定保留哪些 token，现有方法通常依赖额外的元数据，如部分维度、聚类中心或几何边界 [^9] [^13] [^8]。这些方法导致指标困境（Metric Dilemma）：要么产生额外的内存开销来存储这些元数据结构，要么遭受信息失真。另一方面，选择最优 token 子集仍然具有挑战性。如图 1 所示，top-k 选择计算高效但无法适应注意力分布的不同熵值 [^14] [^15]。相比之下，top-p 选择通过适应分布提供理论优势，但需要全局 softmax 操作来计算累积概率，从而限制其效率 [^10]。

本文提出 FFD（Faster Flash Decoding，更快的闪存解码），一个通过硬件-算法协同设计解决这些挑战的新型稀疏注意力框架。通过集成选择器和计算器，FFD 使计算阶段能够直接复用选择阶段的扫描结果。我们从基于元数据的索引转向内容感知扫描（Content-Aware Scanning）。我们不存储额外元数据，而是将 K 缓存拆分为低比特量化和半精度残差，将前者作为 KV 缓存的压缩表示。然后，我们引入基于数值精度分析的 top-δ 策略。top-δ 不强制固定预算（k）或计算全局概率（p），而是根据块对注意力分数和的估计贡献动态过滤块，并且由于 LLMs 注意力的特性 [^16]，可以近似并行化。我们将 FFD 实现为完全融合的内核，消除规约气泡（Reduction Bubble），实现 11.6× 的内核级加速比。我们的贡献总结如下：

- **通过低比特量化实现内容感知扫描**。我们通过用内容感知扫描替代基于元数据的索引，解决了"指标困境"。通过将 K 缓存分割为低比特量化表示和 8 比特残差，我们消除了额外元数据的内存开销，同时保持高信息保真度。
- **Top-δ 选择策略**。我们引入 top-δ，一种新颖的选择机制。与 top-k（固定预算）或 top-p（高开销）不同，top-δ 根据注意力块对注意力和的贡献动态过滤，提供分布自适应的稀疏性和并行执行的效率。
- **Faster Flash Decoding（FFD）**。我们提出 FFD，一个针对带宽受限解码阶段定制的硬件-算法协同设计框架。我们实现了融合的选择器-计算器内核，其中计算阶段复用选择器的量化扫描，优化内存访问模式。我们的实现实现高达 11.6× 的内核级加速比，可扩展至 256K 上下文，端到端吞吐量提升高达 2.37×，同时保持即插即用、训练无关的解决方案。
- **广泛的实证验证**。我们证明 FFD 在各种短上下文和长上下文基准测试中保持 LLMs 的性能，包括 RULER [^17] 和 LongBench [^18]，证明可以在不重新训练或牺牲精度的情况下实现高比例稀疏性。

![参见图注](imgs/img-002-ffa_main-v5.png)

图 2：FFD 实现概览。输入包括 16 比特查询，以及拆分为 2 比特量化缩略表示和 8 比特残差的 value 缓存和 key 缓存。注意力输出通过 K 量化、伪最大值估计、top-δ 选择、基于 top-δ 策略的过滤以及细粒度精化获得。

#### 利益冲突声明

我们声明与本工作无经济利益冲突。

## 2 相关工作

#### 硬件感知的精确注意力

标准注意力机制在预填充期间施加二次代价，在解码期间每步施加线性代价，为长上下文应用创造显著瓶颈。FlashAttention [^6] [^19] 通过引入 IO 感知优化革新了这一领域，采用分块和内核融合来最小化高带宽内存（HBM）访问。FlashDecoding 和 FlashDecoding++ [^20] 通过在序列维度上并行化注意力计算，进一步将这些原则应用于生成阶段。虽然 FFD 继承了这些工作中内核融合和硬件-算法协同设计的精神，但现有的基于 Flash 的方法从根本上仍然是精确注意力机制。随着上下文长度增加，它们仍必须加载和扫描整个 KV 缓存，导致不可避免的延迟线性增长。FFD 通过将稀疏性直接集成到融合内核中来解决这一问题，在保持硬件效率的同时突破线性扫描屏障。

#### 动态稀疏注意力

为规避精确注意力的代价，已提出各种稀疏注意力机制。这些方法通常在重要性估计（指标困境）和子集过滤（选择困境）方面面临特定挑战。关于指标困境，像 H2O [^14]、Scissorhands [^21] 和 SnapKV [^22] 等方法依赖历史累积来识别用于 token 驱逐的"重磅"token。然而，纯粹基于历史的指标存在丢弃仅在未来上下文中相关的 token 的风险。为解决这一问题，SparQ [^9] 和 Quest [^8] 等动态检索方法采用辅助元数据（如均值向量或最小-最大边界）来估计块重要性。类似地，InfLLM [^13] 利用代表性块进行邻域搜索。虽然这些基于元数据的方法降低了扫描成本，但它们遭受信息失真并需要额外的内存管理。关于选择困境，大多数方法（如 Quest、SparQ）强制执行静态 top-k 预算，在不同注意力熵分布中缺乏灵活性。Twilight [^10] 试图适应各种注意力分布，但引入全局 softmax 操作，从而限制其效率。与我们工作同期，SALE [^23] 独立探索了用于稀疏注意力的基于锚点选择的低比特估计。然而，SALE 针对预填充阶段并采用 4 比特量化，与我们针对带宽受限解码定制的 2 比特设计相比，扫描带宽翻倍。相比之下，FFD 通过融合的选择器-计算器内核执行内容感知扫描，绕过对辅助结构的需求，并实现动态 top-δ 选择策略，即时适应熵变化。

#### KV 缓存量化

KV 缓存量化主要用于缓解内存容量限制。KIVI [^24]、Atom [^25] 和 KVQuant [^26] 等方法将键和值压缩为低精度格式，以将更长的上下文装入 GPU 内存。通常，这些框架在执行注意力计算之前将数据反量化回更高精度（FP16/BF16）以保持精度。FFD 从根本上重新利用量化。我们不将低比特表示仅视为存储压缩技术，而是将量化的 INT2/4 数据用作重要性指标本身的高速代理。这使我们的选择器能够以高保真度和最小延迟扫描完整上下文，避免标准量化框架典型的解压缩开销，同时与基于元数据的启发式方法相比保持卓越精度。

## 3 方法

本节介绍 FFD（Faster Flash Decoding），一个旨在突破长上下文解码中内存墙的硬件感知稀疏注意力框架。FFD 建立在硬件-算法协同设计之上，通过两个核心创新系统地解决稀疏注意力中的权衡：**通过低比特量化实现内容感知扫描**和 **top-δ 选择策略**。FFD 利用 K 缓存的低比特量化缩略表示（thumbnail）执行高保真重要性估计，无需额外内存开销。为适应不同的注意力分布，引入 top-δ 准则，提供理论基础充分、可并行化的替代方案，优于刚性的 top-k 或计算昂贵的 top-p 选择。我们为选择器和计算器实现融合算子以优化执行；具体而言，计算器复用选择器的估计结果继续计算，从而加速过程，同时高效支持自适应选择。整体流程总结于图 2 和算法 1。

本节剩余部分组织如下。首先，我们详细介绍实现高保真重要性估计的高效基于量化的扫描机制。接下来，我们介绍 top-δ 选择的公式和并行实现。最后，我们描述支撑 FFD 高速执行的系统级优化和融合内核设计。

### 3.1 通过低比特量化实现内容感知扫描

受 KV 缓存量化进展 [^24] [^26] [^27] 的启发，我们通过将 K 缓存分解为 $\bm{k}\to\{\bm{k}^{\text{quant}},\bm{k}^{\text{res}}\}$，将检索保真度与存储开销解耦。这里，$\bm{k}^{\text{quant}}$ 表示用于高吞吐量相似度扫描的 2 比特量化缩略表示，而 $\bm{k}^{\text{res}}$ 表示 8 比特残差。

为最大化有限比特宽度内的信息熵，我们采用对称无零（中间上升）量化方案，确保即使对于小幅度特征也保留方向信息（详见附录 A）。

该架构确保扫描阶段以最小算术强度运行，而识别的候选项被重建为接近 FP16 精度以进行精确计算。附录 B 提供了扫描误差的形式集中界。

算法 1 带混合量化的 FFD 解码

输入：查询 $\bm{q}_{i}$，2 比特键 $\bm{K}^{\text{quant}}$，8 比特残差 $\bm{K}^{\text{res}}$，值 $\bm{V}$，阈值 $\delta$，汇聚索引 $S_{\text{global}}$，局部索引 $S_{\text{local}}$。

输出：注意力输出 $o_{t}$

# 伪最大值估计

$s_{\text{global}}\leftarrow\max_{j\in S_{\text{global}}}\left(\bm{q}_{i}^{\top}\cdot\bm{k}^{\text{quant}}_{j}\right)$   $s_{\text{local}}\leftarrow\max_{j\in S_{\text{local}}}\left(\bm{q}_{i}^{\top}\cdot\bm{k}^{\text{quant}}_{j}\right)$   $\tilde{m}_{i}\leftarrow\max\left(s_{\text{global}},s_{\text{local}}\right)$

# Top-δ 选择

$\mathcal{I}_{\text{selected}}\leftarrow\emptyset$

for each block index $B$ do

  $s^{\text{approx}}\leftarrow\bm{q}_{i}\cdot\bm{K}^{\text{quant}}[B]$

 if $\max(s^{\text{approx}})\geq\tilde{m}_{i}-\delta$ then

   $\mathcal{I}_{\text{selected}}\leftarrow\mathcal{I}_{\text{selected}}\cup B$

 end if

end for

# 细粒度精化

$\text{logits}\leftarrow[]$

for each block index $B$ do

  $\bm{K}^{\text{full}}\leftarrow\text{Dequant}(\bm{K}^{\text{quant}}[B],\bm{K}^{\text{res}}[B])$    $s_{\text{final}}\leftarrow\dfrac{\bm{q}_{i}\cdot\bm{K}^{\text{full}}}{\sqrt{d}}$    $\text{logits}.\text{append}(s_{\text{final}})$

end for

$o_{t}\leftarrow\text{Softmax}(\text{logits})\cdot V[\mathcal{I}_{\text{selected}}]$

### 3.2 Top-δ 选择准则

设 $s_{ij}=\dfrac{\bm{q}_{i}^{\top}\bm{k}_{j}}{\sqrt{d}}$ 为查询向量 $\bm{q}_{i}$ 和键向量 $\bm{k}_{j}$ 之间的 softmax 前注意力分数。理想情况下，我们旨在仅保留那些注意力权重对分布有显著贡献的 token。我们基于相对于最大注意力分数 $m_{i}=\max_{j}s_{ij}$ 的相对幅度 $\delta$ 定义保留条件，因此仅在以下 KV 缓存上计算注意力：

$$
s_{ij}\geq m_{i}-\delta.
$$

对数空间中的这个加性阈值 $\delta$ 转化为概率空间中严格的乘性界。通过对方程 1 取指数，我们观察到保留的 token $j$ 必须满足

$$
\frac{\exp(s_{ij})}{\exp(m_{i})}\geq e^{-\delta}.
$$

这提供了清晰的物理解释：$\delta$ 控制允许的最大注意力下降。例如，设置 $\delta=5$ 保证我们仅丢弃贡献小于峰值注意力质量 $e^{-5}\approx 0.67\%$ 的 token。这使 FFD 能够根据注意力分布的尖锐度自适应地改变检索预算，而不是如图 1 所示的固定 top-k 和 top-p。

严格实现方程 1 需要计算全局最大值 $m_{i}$，这会产生与 softmax 相同的同步开销。幸运的是，由于注意力分布通常由局部上下文或初始汇聚 token（sink tokens）主导的现象 [^16]，我们引入伪最大值近似 $\tilde{m}_{i}$，仅使用这些可访问子集——汇聚 token $S_{\text{global}}$ 和局部上下文 $S_{\text{local}}$ 来估计全局最大值，如下所示：

$$
\tilde{m}_{i}=\max{\left(\max_{t\in S_{\text{global}}}s_{it},\max_{t\in S_{\text{local}}}s_{it}\right)}.
$$

这种近似允许仅使用局部可用数据计算阈值 $\tilde{m}_{i}-\delta$，有效绕过全局规约瓶颈并实现 KV 块的独立并行处理。

### 3.3 内核优化

我们将 FFD 实现为由三个专用 Triton 内核组成的协作流水线，如图 2 所示。执行流程如下：

1. **伪最大值估计**。轻量级内核仅使用汇聚和局部 token 计算伪最大值 $\tilde{m}$。
2. **Top-δ 选择**。主内核以流式块加载 2 比特键。它计算初步分数并与 $\tilde{m}-\delta$ 比较。
3. **细粒度精化**。如果块通过过滤器，内核加载相应的 8 比特残差键和值。

精化阶段的附加计算如下所示，确保对于选定的 token，注意力分数以接近 FP16 精度计算：

$$
s_{\text{final}}=\frac{\bm{q}^{\top}\bm{k}^{\text{quant}}+\bm{q}^{\top}\bm{k}^{\text{res}}}{\sqrt{d}}
$$

这种两项形式在语义上等效于算法 1 中的 Dequant 步骤，但更接近实际内核实现，其中两个点积累加而不具体化完整精度键张量。

为进一步最小化延迟，特别是对于 CPU 启动开销占主导的小批量解码，我们实现全链 CUDA 计算图策略。与仅捕获注意力内核的标准实现不同，我们捕获整个解码步骤，包括 MLP、RMSNorm 和残差连接。

然而，标准 CUDA 计算图是静态的，与 KV 缓存的动态序列增长不兼容。我们通过两项创新解决这一问题：

- **分块即时捕获**。我们引入动态图捕获机制，仅在完整 KV 块数量变化时触发重新捕获。这将编译成本分摊到块大小上。
- **图友好缓存**。我们用基于张量的索引内核替换标准 Python 切片（触发 CPU-GPU 同步），确保整个缓存更新过程保持设备端并可图捕获。

这种混合执行模型在 CUDA 计算图内运行 99% 的步骤，仅在块边界回退到急切模式进行内存分配。

## 4 实验

### 4.1 设置

**设备** 我们在两种不同的 GPU 架构上进行评估：代表具有高内存带宽的数据中心级硬件的 NVIDIA H100，以及代表消费级硬件的 NVIDIA GeForce RTX 4090。所有实验使用 PyTorch 2.8 和 Triton 3.4 在 CUDA 12.8 下实现。

**基线** 我们将 FFD 与由 FlashAttention-2 [^6] 加速的完整注意力、Quest [^8]、KIVI [^24] 和 Twilight [^10] 进行比较。Twilight 在撰写本文时未提供完全开源的官方代码；其结果基于我们遵循原始论文中描述算法的忠实复现。为确保公平的系统级比较，我们将 token 预算对齐为 16k，并将内存访问模式与硬件特性对齐。对于 Quest，我们使用官方页面大小 $P=16$。幸运的是，在此配置下，这些方法的索引内存占用等效于我们用于完整扫描的 2 比特数据，确保公平比较。

**超参数** 对于 FFD，我们评估稀疏性阈值 $\delta\in\{5,7\}$。这些值根据其对概率质量的理论含义选择：

- $\delta=5$ 意味着修剪注意力权重 $\exp(s_{ij})$ 小于最大分数 $e^{-\delta}\approx 1/148$ 的 token。这代表针对前约 1% 相关 token 的激进过滤策略。
- $\delta=7$ 对应阈值 $e^{-7}\approx 1/1096$，作为保守设置，保留甚至具有约 0.1% 相对重要性的 token，以防止尾部风险信息丢失。

**评估**

我们将评估分为两部分：效率和有效性。

- **效率**：我们在两个层面评估系统性能。我们使用跟踪驱动的内核微基准测试（第 4.2 节）测量算子延迟，并使用端到端生成（第 4.3 节）测试完整模型的吞吐量。
- **有效性**：我们验证我们的方法保持模型质量。我们采用标准长上下文基准测试，特别是 LongBench 和 RULER（第 4.4 节），评估下游任务的性能。

### 4.2 内核效率

我们在消费级 GPU 上对融合 Triton 内核的延迟进行基准测试，序列长度从 4K 到 256K。为最小化低延迟区间（<1ms）的启动开销，我们使用 CUDA 计算图进行内核提交。我们与标准 PyTorch scaled_dot_product_attention（使用 FlashAttention-2）进行比较。

图 3：内核延迟与序列长度（RTX 4090）。FlashAttention-2 和 FFD 变体（batch=1）的层平均执行时间。FFD-$\delta=5$ 和 $\delta=7$ 分别实现 $7.33\times$ 和 $6.18\times$ 的平均加速比，峰值降低 $11.63\times$。误差带表示跨层的最小-最大范围。

如图 3 所示，我们的 FFD 内核展示与序列长度的线性扩展，但斜率显著更低；误差带表示 FFD（$\delta=5$、$\delta=7$）和 FlashAttention-2 的层间最小-最大范围。在 256K 上下文长度下，FlashAttention-2 平均 1.12 ms，而 FFD（$\delta=5$）和 FFD（$\delta=7$）平均 0.17 ms 和 0.21 ms，对应 6.58× 和 5.33× 加速比。这种显著加速通过结合以下因素实现：1. **2 比特 IO**：将扫描阶段的内存访问从 16 比特减少到 2 比特。2. **高稀疏性**：$\delta=5$ 阈值在真实 Llama-3.1 数据上有效过滤大量块。3. **CUDA 计算图**：消除 CPU 启动开销，这在内核运行时间低于 100 μs 时至关重要。

### 4.3 端到端吞吐量

除内核级微基准测试外，我们评估 FFD 对端到端 token 生成吞吐量的影响。图 4 比较了 FFD、Quest、FlashAttention-2 和 KIVI 在 NVIDIA RTX 4090 和 H100 GPU 上不同上下文长度下可实现的最大吞吐量（tokens/sec）。

在消费级 RTX 4090 上，FFD 始终实现最高吞吐量，在 4K 时达到 61.0 tokens/s，在 16K 上下文时保持 51.8 tokens/s。这代表相对于 FlashAttention-2 高达 2.37× 的加速比（在 16K 时）。Quest 也表现良好，但落后于 FFD（例如，16K 时 47.8 vs 51.8）。

我们进一步将评估扩展到数据中心级 H100。FFD 展示强大的可扩展性，在 4K 上下文时达到 110.6 tokens/s，在 16K 时保持 87.0 tokens/s。这对应于 16K 上下文时相对于 FlashAttention-2（44.5 tokens/s）1.96× 的加速比。与 4090 结果一致，KIVI 在此低批量区间内在 H100 上继续表现不如密集注意力（例如，16K 时 22.4 vs 44.5），突显反量化的显著成本。

图 4：RTX 4090 和 H100 上的端到端生成吞吐量比较（16K 上下文）。FFD 在两个平台上都优于 FlashAttention-2、Quest 和 KIVI。在 H100 上，FFD 相对于密集基线实现高达 1.96× 加速比，并超过 Quest（例如，16K 时 87.0 vs 73.5 tokens/s）。KIVI 在此单批量设置中遭受反量化开销。

图 5：各层近似误差（$m_{i}-\tilde{m}_{i}$）分布。大多数条件下间隙实际为零，确认最大注意力分数由汇聚和局部 token 主导。这验证了我们的伪最大值近似作为稳健安全松弛。

### 4.4 下游性能

表 1：RULER 基准结果（32k 上下文）。Llama-3.1-8B-Instruct Base、StreamingLLM、KIVI（2 比特，group=32）、Quest（ratio=0.5）、Twilight 和 FFD 的比较。我们报告每个任务类别的汇总分数（0-100）。粗体表示稀疏方法中的最佳性能（不包括 Base）。缩写：SK（SingleKey）、MK（MultiKey）、MQ（MultiQuery）、MV（MultiValue）、VT（Variable Tracking）、CWE（Common Words Extraction）、FWE（Frequent Words Extraction）。Avg 是所有 13 个 RULER 子任务的简单平均值。

| 方法 | SK-1 | SK-2 | SK-3 | MK-1 | MK-2 | MK-3 | MQ | MV | VT | SQuAD | Hotpot | CWE | FWE | Avg |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Base | 100.0 | 100.0 | 100.0 | 98.0 | 100.0 | 99.0 | 98.5 | 98.5 | 99.6 | 67.0 | 56.0 | 67.8 | 93.0 | 90.6 |
| StreamingLLM | 3.0 | 0.0 | 0.0 | 2.0 | 2.0 | 1.0 | 0.0 | 0.0 | 0.0 | 11.0 | 9.0 | 0.2 | 51.0 | 6.1 |
| KIVI | 100.0 | 99.0 | 98.0 | 93.0 | 93.0 | 48.0 | 86.8 | 86.0 | 99.2 | 63.0 | 54.0 | 56.4 | 93.3 | 82.3 |
| Quest (0.5) | 100.0 | 100.0 | 100.0 | 96.0 | 64.0 | 6.0 | 98.3 | 96.3 | 99.4 | 65.0 | 49.0 | 15.8 | 71.0 | 73.9 |
| Twilight | 100.0 | 88.0 | 96.0 | 88.0 | 76.0 | 37.0 | 56.5 | 60.3 | 98.2 | 60.0 | 49.0 | 12.7 | 86.3 | 69.8 |
| FFD ($\delta=5$) | 100.0 | 99.0 | 99.0 | 96.0 | 97.0 | 78.0 | 98.3 | 97.8 | 96.8 | 65.0 | 52.0 | 61.0 | 93.0 | 87.1 |
| FFD ($\delta=7$) | 100.0 | 100.0 | 99.0 | 96.0 | 98.0 | 95.0 | 99.5 | 98.5 | 98.4 | 66.0 | 52.0 | 67.0 | 92.7 | 89.4 |

表 2：LongBench 结果。Base、StreamingLLM、KIVI（2 比特）、Quest、Twilight 和 FFD 的比较。我们报告每个类别的平均分数（%）。粗体表示稀疏方法中的最佳性能（不包括 Base）。Twilight 结果基于我们自己的复现。

| 方法 | S-Doc | M-Doc | Summ | Few-Shot | Syn | Code | Avg |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Base | 24.02 | 15.24 | 16.57 | 44.10 | 32.70 | 24.68 | 26.22 |
| StreamingLLM | 3.44 | 3.12 | 5.92 | 22.49 | 0.02 | 22.55 | 9.59 |
| KIVI | 23.46 | 14.44 | 15.46 | 44.17 | 30.48 | 24.94 | 25.49 |
| Quest | 23.13 | 14.33 | 15.29 | 43.69 | 30.28 | 29.36 | 26.01 |
| Twilight | 23.25 | 15.53 | 16.97 | 43.73 | 32.37 | 25.23 | 26.18 |
| FFD ($\delta=5$) | 23.36 | 15.35 | 16.40 | 44.09 | 30.04 | 25.94 | 25.86 |
| FFD ($\delta=7$) | 24.00 | 15.78 | 16.11 | 44.19 | 31.83 | 26.21 | 26.35 |

为验证 FFD 在真实世界长上下文场景中的有效性，我们在 RULER 基准测试 [^17] 上以 32K 上下文长度评估我们的方法。表 1 展示了 FFD 与密集 Llama-3.1-8B-Instruct 基线的比较结果。

我们的方法在所有类别中保持高性能。值得注意的是，在具有挑战性的"大海捞针"（NIAH）单键和多键检索任务中，FFD 实现接近完美的分数（例如，SK-1/SK-2 上 100.0，SK-3 上 99.0），与密集基线匹配。即使在变量跟踪（VT）等复杂推理任务上，性能下降也很小（98.4 vs 99.6），证明我们的 2 比特高保真过滤器成功保留了多跳推理所需的关键信息。

我们进一步在 LongBench [^18] 上评估 FFD，这是一个包含 6 个类别 21 个数据集的长上下文理解综合基准测试。表 2 报告了所有比较方法的类别级结果。

FFD 在所有六个类别中展示强劲性能。平均 26.35 分，FFD（$\delta=7$）在所有方法中实现最高汇总分数，强化了我们的假设：2 比特内容感知扫描保留了各种长上下文理解任务所需的语义保真度。

**与 Top-p 选择的比较**。为提供与 Top-p 选择范式的直接比较，我们在其原始操作点（budget=8192，$p=0.85$）下额外对 Twilight [^10] 进行基准测试。如表 1 和表 2 所示，FFD 在两个基准测试上均以显著优势持续优于 Twilight，同时保持对 Quest 的明显优势。多峰检索任务（MK-2、MK-3）特别突显固定预算选择器的弱点：Quest 在 MK-3 上急剧下降（6.0），而使用 top-δ 的 FFD 适应分布式注意力模式（95.0）。我们省略与 Twilight 的吞吐量比较，因为其官方实现未完全开源，使公平的系统级速度比较不可行。

### 4.5 消融研究

为解开我们三个协同设计轴的贡献——扫描精度（FP16 vs. 2 比特）、选择规则（top-k vs. top-δ）和执行路径（拆分 vs. 融合+完整图）——我们在匹配条件下进行受控消融研究。所有变体在 RTX 4090（批量大小 1）上以 16K 预填充和 128 解码步骤进行评估。完整消融表和详细分析见附录 G。总之，融合 2 比特 top-δ 配置（FFD）实现 53.96 tok/s，RULER AVG 为 90.40，LongBench AVG 为 25.90——相对于拆分执行对应物的协同 2.2× 吞吐量增益——证明算法和系统设计密不可分。

**选择规则开销**。为隔离每个选择规则的算法成本，我们校准 top-k 和 top-p 以匹配 top-δ 的平均保留比例（约 27.3%）。表 3 报告匹配稀疏性下的每头延迟分解。在几乎相同的保留比例下，top-δ 比 top-k 快 2 倍，比 top-p 快 25 倍，确认 top-δ 公式消除了累积概率方法固有的全局同步瓶颈。

表 3：匹配保留比例（约 27.3%）下的每头选择延迟。

| 选择规则 | 保留比例 | 延迟（ms/head）|
| --- | --- | --- |
| top-δ | 0.273 | 0.0044 |
| top-k | 0.275 | 0.0090 |
| top-p | 0.273 | 0.1115 |
| KIVI2（密集）| 1.000 | 0.0186 |

**泛化到 Qwen2.5**。我们进一步在 Qwen2.5-7B-Instruct 上验证 FFD，以评估超越 Llama 架构的泛化能力。在相同 $\delta=7$ 配置下，FFD 实现 85.90 RULER AVG 和 30.11 LongBench AVG，优于 KIVI（72.01 / 28.34）、Quest（71.93 / 29.49）和 StreamingLLM（16.24 / 21.45）。这些结果确认 FFD 的内容感知扫描和 top-δ 选择在模型家族间有效泛化，无需架构特定调优。

## 5 讨论
### 5.1 检索保真度分析

我们通过测量两个指标来评估检索 token 的"质量"：

1. 召回率：稀疏注意力输出与稠密（精确）输出之间的余弦相似度。
2. LSE 误差：Log-Sum-Exp（LSE）值的最大绝对误差，用于衡量 Softmax 分布的稳定性。

图 6：Llama 上的质量与 IO 预算对比。在相同检索预算下，FFD 保持更低的 LSE 误差，同时实现比 Quest 更高的召回率，表明高保真扫描能够保持分布准确性和命中率。

在所有稀疏比下，FFD 的召回率均显著高于 Quest，证实了"缩略表示 vs 边界框"假设：2 比特量化保留了键的几何方向性，比最小/最大边界实现更精确的过滤。FFD 还最小化了归一化项（LSE）的误差，这对于防止注意力分布"崩溃"至关重要。

图 7：逐层相关性趋势。与 Quest 相比，FFD 在所有层上实现一致更高的 Spearman 相关性，表明更好地保留了注意力分布的结构特性。

图 7 显示，FFD 在所有层上始终保持高于 Quest 的 Spearman 相关性，表明基于量化的扫描更好地保留了注意力得分的相对顺序，而边界框近似则存在退化。

### 5.2 伪最大值鲁棒性

FFD 通过使用从汇聚 token 和局部 token 计算的伪最大值来估计阈值，从而避免全局规约。图 5 报告了在模拟汇聚/局部偏差场景下全局最大值与伪最大值之间的经验差距。

我们分析了 $\tilde{m}_{i}<m_{i}$ 近似差距的影响。如图 5 所示，这种差距很少见且在数值上可以忽略不计。关键的是，即使出现这种情况，这种低估也代表了一种故障安全机制。回顾我们的过滤条件：$s_{ij}\geq\tilde{m}_{i}-\delta$。由于根据定义 $\tilde{m}_{i}\leq m_{i}$，我们的阈值低于理想阈值：$\tilde{m}_{i}-\delta\leq m_{i}-\delta$。因此，任何被全局最大值选中的 token 都保证被伪最大值选中。在这些罕见的"失效"情况下，FFD 自动回退到更保守的检索策略，保留稍多的 token。这种结构性的不对称性确保近似误差仅导致 I/O 预算的轻微增加（效率损失），而不是关键信息的丢失（准确性损失）。

图 8：LongBench 上的逐层稀疏性分布（Llama-3.1-8B）。FFD 实现显著的计算节省，在 $\delta=5$ 和 $\delta=7$ 配置下分别保持 82% 和 73% 的平均稀疏度。

### 5.3 稀疏性分析

FFD 展现出由 $\delta$ 控制的逐层自适应稀疏性，$\delta$ 越小稀疏性越高。如图 8 所示，FFD 在 $\delta=5$ 和 $\delta=7$ 下分别保持 82% 和 73% 的平均稀疏度——计算预算远低于稠密注意力——同时表 1 和表 2 确认没有准确性损失。通过减少冗余的 I/O 开销，FFD 相比其他方法实现了更优的推理速度。

### 5.4 局限性

我们识别出指向未来工作的几个局限性。首先，虽然我们的逐头变化分析（附录 D）表明 FFD 能够自然适应多样的每头稀疏性模式，但该特征基于受控的单样本统计，尚未在不同任务分布上进行系统验证。其次，附录 E 中的失效案例分析使用代理指标（top-1/top-2 差距和得分标准差）而非直接的端到端任务失效归因；更全面的因果归因仍有待解决。第三，FFD 已在采用分组查询注意力（GQA）的 Llama 和 Qwen 架构上验证；其对 MLA 风格架构 [^12] 的适用性尚未评估，后者具有根本不同的键/值分解方式。最后，虽然我们的组件级消融分离了端到端加速的主要贡献者，但融合执行路径内的细粒度延迟分解将推迟到未来工作。

## 6 结论

我们提出了 FFD，一种硬件-算法协同设计，将稀疏注意力重新思考为几何过滤而非元数据索引。通过利用 2 比特量化实现高保真扫描，以及利用注意力汇聚进行自适应阈值设定，我们打破了对刚性 top-$k$ 预算的依赖。我们的结果表明，未来的长上下文推理应优先考虑"计算换 IO"的权衡——花费廉价的 FLOP 进行低比特扫描，以节省昂贵的 HBM 带宽。

## 致谢

本工作得到上海市科学技术委员会（编号 25DZ3100402）的支持。

## 影响声明

本工作通过算法和内核优化提高了大语言模型的解码效率。它不涉及人类受试者、个人信息或敏感内容，我们没有发现任何特定于我们工作的额外伦理问题。

## 参考文献

## 附录 A 量化实现细节

FFD 采用对称中升均匀量化方案。与标准整数映射（例如 $\{-1,0,1\}$）不同，后者在零状态上浪费量化区间，我们的方法使用严格非零网格来最大化有限 2 比特预算的信息容量。

### A.1 形式化

我们定义一个 4 级量化码本 $\mathcal{C}$，以零为中心但排除零本身：

$$
\mathcal{C}=\{-1.5,-0.5,+0.5,+1.5\}
$$

对于给定的输入通道向量 $\mathbf{x}$，我们基于绝对最大值计算缩放因子 $s$ 以确保覆盖：

$$
s=\frac{\max(|\mathbf{x}|)}{1.5}
$$

量化表示 $\mathbf{x}_{q}$ 通过将缩放输入投影到码本中的最近邻获得：

$$
\mathbf{x}_{q}=\underset{c\in\mathcal{C}}{\arg\min}\left|\frac{\mathbf{x}}{s}-c\right|
$$

重建近似为 $\hat{\mathbf{x}}=\mathbf{x}_{q}\cdot s$。

### A.2 设计原理

我们明确选择中升量化器（无零点）而非中踏量化器，以匹配现代 LLM 的分布特性。键向量，特别是在旋转位置编码（RoPE）之后，通常密集分布且幅度跨维度分布。标准的包含零的网格实际上只利用 3 个状态（$\log_{2}3\approx 1.58$ 比特），浪费了 2 比特系统约 20% 的表示容量。通过强制每个维度取非零值，我们的中升方案确保完整的比特利用率，防止"信息崩溃"，保留高维点积扫描所需的方向保真度。

## 附录 B 量化扫描的误差分析

在本节中，我们提供扫描阶段中 2 比特量化引入的近似误差的理论界限。我们证明，随着头维度 $d$ 增加，近似误差超过选择安全边界的概率呈指数衰减。

### B.1 量化误差界限

设 $\mathbf{q},\mathbf{k}\in\mathbb{R}^{d}$ 表示维度为 $d$（头维度）的查询和键向量。在我们的 FFD 框架中，精确的预 softmax 注意力得分定义为 $s=\mathbf{q}^{\top}\mathbf{k}/\sqrt{d}$。扫描器使用 2 比特量化键 $\hat{\mathbf{k}}=\mathbf{k}+\mathbf{\epsilon}$ 来近似，其中 $\mathbf{\epsilon}\in\mathbb{R}^{d}$ 是量化噪声向量。近似得分为：

$$
\hat{s}=\frac{\mathbf{q}^{\top}(\mathbf{k}+\mathbf{\epsilon})}{\sqrt{d}}=s+\frac{\mathbf{q}^{\top}\mathbf{\epsilon}}{\sqrt{d}}
$$

近似误差因此为 $e_{approx}=\frac{\mathbf{q}^{\top}\mathbf{\epsilon}}{\sqrt{d}}$。

###### 假设 B.1（亚高斯量化噪声）

虽然标准量化理论将高比特深度的噪声建模为均匀分布，但对于 2 比特量化，我们采用更稳健的假设：噪声分量 $\epsilon_{i}$ 是独立的、零均值的 $\sigma^{2}$-亚高斯变量。这意味着对所有 $t\in\mathbb{R}$，$\mathbb{E}[\exp(t\epsilon_{i})]\leq\exp(\sigma^{2}t^{2}/2)$。对于步长为 $\Delta$ 的对称 4 级量化器，方差和亚高斯参数由区间宽度 $\Delta\approx\max(|\mathbf{k}|)/1.5$ 确定。

###### 定理 B.2（扫描误差的集中性）

设查询向量 $\mathbf{q}$ 具有有界的 $\ell_{2}$ 范数，使得 $\|\mathbf{q}\|_{2}\leq\alpha\sqrt{d}$，其中 $\alpha$ 是由模型归一化层（例如 RMSNorm）确定的常数。在假设 B.1 下，扫描误差 $|e_{approx}|$ 的幅度超过偏差 $\lambda$ 的概率界限为：

$$
P(|e_{approx}|\geq\lambda)\leq 2\exp\left(-\frac{\lambda^{2}}{2\sigma^{2}\alpha^{2}}\right)
$$

###### 证明

误差项 $e_{approx}$ 是独立亚高斯随机变量的线性组合：

$$
e_{approx}=\sum_{i=1}^{d}\left(\frac{q_{i}}{\sqrt{d}}\right)\epsilon_{i}
$$

独立亚高斯变量 $X=\sum w_{i}\epsilon_{i}$ 的和本身是亚高斯的，参数为 $\|\mathbf{w}\|_{2}^{2}\sigma^{2}$。这里，权重为 $w_{i}=q_{i}/\sqrt{d}$。$e_{approx}$ 的有效亚高斯参数为：

$$
\sigma_{eff}^{2}=\sum_{i=1}^{d}\left(\frac{q_{i}}{\sqrt{d}}\right)^{2}\sigma^{2}=\frac{\sigma^{2}}{d}\|\mathbf{q}\|_{2}^{2}
$$

使用 $\|\mathbf{q}\|_{2}\leq\alpha\sqrt{d}$ 界限（在归一化的 LLM 中通常 $\alpha\approx 1$），我们有 $\sigma_{eff}^{2}\leq\sigma^{2}\alpha^{2}$。应用亚高斯变量的通用 Hoeffding 型界限：

$$
P(|e_{approx}|\geq\lambda)\leq 2\exp\left(-\frac{\lambda^{2}}{2\sigma_{eff}^{2}}\right)\leq 2\exp\left(-\frac{\lambda^{2}}{2\sigma^{2}\alpha^{2}}\right)\qed
$$

### B.2 Top-δ 选择的可靠性

基于定理 B.2 中导出的误差界限，我们现在可以正式证明 FFD 选择策略的合理性。主要目标是最小化假阴性率（FNR）——遗漏真正重要的 token。

设 $\delta_{ideal}$ 为对数空间中理论上的最优阈值（公式 1）。在 FFD 中，我们设置操作阈值 $\delta=\delta_{ideal}+\lambda_{margin}$，其中 $\lambda_{margin}$ 充当安全缓冲。如果 token 满足 $s\geq m-\delta_{ideal}$ 但被扫描器拒绝：$\hat{s}<\tilde{m}-\delta$，则发生假阴性。

给定 $\hat{s}=s+e_{approx}$ 和我们对 $\delta$ 的定义，拒绝条件意味着：

$$
s+e_{approx}<\tilde{m}-(\delta_{ideal}+\lambda_{margin})
$$

使用 $s\geq m-\delta_{ideal}$ 以及伪最大值 $\tilde{m}$ 是真实最大值 $m$ 的下界（$\tilde{m}\leq m$）这一事实，我们得到：

$$
e_{approx}<(\tilde{m}-m)-\lambda_{margin}\leq-\lambda_{margin}
$$

因此，假阴性需要量化误差在负方向上超过安全边界。根据定理 B.2，此概率为：

$$
P(\text{False Negative})\leq\exp\left(-\frac{\lambda_{margin}^{2}}{2\sigma^{2}\alpha^{2}}\right)
$$

这一结果提供了强有力的理论保证：遗漏关键 token 的概率随安全边界的平方呈指数衰减。在实践中，设置 $\delta=5$ 或 $7$ 相对于噪声尺度 $\sigma$ 提供了足够大的 $\lambda_{margin}$，解释了在我们的 LongBench 和 RULER 实验中尽管使用 2 比特表示仍能观察到近乎完美的召回率。

## 附录 C 量化深度的带宽比例性

FFD 的一个核心设计选择是 2 比特缩略表示加 8 比特残差（"2+8"）配置。为了在解码设置中经验性地证明这一选择，我们在 RTX 4090 上使用 LongBench 数据集的真实文本对三种量化配置——2+8、4+8 和 8+8——下的解码内核延迟进行基准测试。表 4 报告了结果。

表 4：不同量化深度下的解码内核延迟（RTX 4090，16k 上下文）

| 配置 | 延迟（ms/头）| 相对 FlashAttn 的加速比 |
| --- | --- | --- |
| 2+8（FFD）| 0.105 | 10.65 $\times$ |
| 4+8 | 0.201 | 5.60 $\times$ |
| 8+8 | 0.406 | 2.82 $\times$ |

内核速度几乎与扫描带宽成比例：2 比特扫描产生的 I/O 是 8 比特的四分之一，是 4 比特的一半。这种比例性是解码设置的独特特征，其中内存带宽占主导；它不一定适用于预填充阶段，后者计算是主要瓶颈，4 比特可能因更好的硬件支持而成为自然选择。这一发现支持 2+8 设计作为长上下文解码的带宽最优配置。

## 附录 D 固定 Delta 下的逐头变化

为了评估 FFD 是否隐含地假设注意力头之间的均匀稀疏性，我们在 LongBench 的一个样本上进行受控的逐头分析，固定 $\delta=5$。在 1024 个层-头对（Llama-3.1-8B 的 32 层 $\times$ 32 头）中，我们测量每个头的保留比例和显著命中率。表 5 总结了结果。

表 5：逐头变化统计（$\delta=5$，单个 LongBench 样本，1024 个层-头对）

| 统计量 | 保留比例（%）| 显著命中率（%）|
| --- | --- | --- |
| 均值 | 6.42 | 87.45 |
| 标准差 | 14.14 | – |
| 最小值 | 0.62 | – |
| 最大值 | 100.0 | – |

保留比例从 $0.62\%$ 到 $100\%$ 不等，标准差为 $14.14$ 个百分点，表明 FFD *并非*强加均匀的稀疏性结构。相反，相同的 $\delta$ 阈值规则允许不同的头表现出显著不同的保留行为，平均显著命中率保持在 $87.45\%$。值得注意的是，Quest 和 Twilight 都需要保留前两层的全精度 KV 缓存以避免准确性崩溃，而 FFD 不需要这样的早期层例外——表明内容感知扫描机制自然捕获了导致其他方法依赖架构手动调优的分布特性。

范围说明：这些统计数据源自单个 LongBench 样本在固定 $\delta=5$ 下的结果。应将其解释为机制特征，而非关于所有任务分布上最坏情况行为的断言。

## 附录 E 失效案例分析

为了表征 FFD 近似最受压力的情况，我们使用两个代理指标分析失效倾向条件：top-1 和 top-2 注意力得分之间的差距（top1_top2_gap）以及注意力得分的标准差（score_std）。如果层-头对落入任一指标的最低十分位（后 $10\%$），则标记为*代理误差*案例；如果同时落入两个指标的最低十分位，则标记为*高误差*案例。这些是平坦或多峰注意力分布的代理指标，在这些分布中基于量化的选择最具挑战性。

我们在 4 个注意力转储中分析了 3392 个层-头对（2 个模型 $\times$ 2 个 LongBench 任务）。表 6 总结了结果。

表 6：3392 个层-头对的失效案例分析

| 案例类型 | 比例（%）| 平均保留比例（%）| 平均显著命中率（%）|
| --- | --- | --- | --- |
| 常规 | 80.84 | 2.43 | 63.74 |
| 代理误差 | 19.16 | 13.15 | 74.67 |

对具有挑战性的分布的主要响应是*保守检索*：平均保留比例从 $2.43\%$（常规）上升到 $13.15\%$（代理误差），而显著命中率实际上*改善*从 $63.74\%$ 到 $74.67\%$。这证实了第 5.2 节讨论的结构性不对称：当伪最大值近似偏离真实全局最大值时，产生的阈值更宽松（而非更严格），因此选择默认保留更多块而非丢弃显著块。因此，这些案例的主要后果是效率损失而非准确性失败。我们警告，代理误差标记基于注意力级统计，尚未与下游任务错误建立因果联系。

## 附录 F 跨架构泛化：Qwen2.5

表 7 报告了 Qwen2.5-7B-Instruct 上完整的每子任务 RULER 结果。

表 7：Qwen2.5-7B-Instruct RULER 结果（32k 上下文，全部 13 个子任务）

| 方法 | SK-1 | SK-2 | SK-3 | MK-1 | MK-2 | MK-3 | MQ | MV | VT | SQA | HOT | CWE | FWE | Avg |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Base | 100 | 100 | 100 | 100 | 96 | 92 | 97.8 | 94.3 | 99.4 | 57 | 44 | 61.2 | 88.3 | 86.9 |
| KIVI | 100 | 100 | 86 | 99 | 54 | 7 | 88.5 | 86.3 | 94.4 | 49 | 40 | 49.3 | 82.7 | 72.0 |
| Quest | 100 | 100 | 97 | 98 | 68 | 4 | 96.3 | 92.8 | 99.6 | 39 | 37 | 36.1 | 67.3 | 71.9 |
| Stream. | 3 | 4 | 6 | 8 | 5 | 11 | 7.3 | 8.0 | 11.6 | 18 | 26 | 15.0 | 88.3 | 16.2 |
| Twilight | 100 | 96 | 91 | 85 | 86 | 44 | 66.3 | 73.3 | 80.4 | 44 | 35 | 54.3 | 82.7 | 72.1 |
| FFD（$\delta=7$）| 99 | 99 | 99 | 99 | 95 | 87 | 98.3 | 93.5 | 98.6 | 53 | 40 | 68.4 | 87.0 | 85.9 |

表 8 报告了 LongBench 的详细结果。FFD 在 Qwen 上相对所有稀疏基线保持明显优势，证实了在 Llama 之外的泛化能力。

表 8：Qwen2.5-7B-Instruct LongBench 结果（类别平均值）

| 方法 | S-Doc | M-Doc | Summ | Few-Shot | Syn | Code | Avg |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Base | 24.35 | 27.88 | 24.35 | 59.50 | 32.99 | 11.71 | 30.13 |
| KIVI | 24.49 | 27.04 | 23.26 | 59.01 | 24.38 | 11.89 | 28.34 |
| Quest | 25.00 | 26.68 | 22.70 | 58.81 | 32.18 | 11.61 | 29.49 |
| Stream. | 15.92 | 22.51 | 18.96 | 52.53 | 5.48 | 13.29 | 21.45 |
| Twilight | 26.07 | 30.53 | 23.61 | 59.19 | 32.65 | 11.81 | 30.64 |
| FFD | 24.65 | 28.38 | 24.23 | 59.31 | 32.30 | 11.79 | 30.11 |

FFD 在 Qwen 上相对稀疏基线保持明显的准确性优势，同时无需特定架构调优即可在 Llama 之外泛化。对于 Twilight，其更强的 LongBench 平均值主要由 M-Doc 和 Syn 类别驱动；然而在 RULER 检索任务上，FFD 在所有关键子任务上保持实质性领先（例如 MK-3：87 vs. 44，MQ：98.3 vs. 66.3）。

## 附录 G 组件级消融研究

为了解耦我们三个协同设计轴的贡献——扫描精度（FP16 vs. 2 比特）、选择规则（top-$k$ vs. top-$\delta$）和执行路径（分离 vs. 融合+全图）——我们在匹配条件下进行受控消融研究。所有变体在 RTX 4090 上评估，使用 16k 预填充和 128 解码步骤（批量大小 1）。表 9 报告了六种配置的端到端吞吐量和下游任务准确性。

表 9：扫描精度、选择规则和执行路径的组件级消融（16k 上下文，RTX 4090）

| # | 变体（扫描 – 规则 – 执行）| Tok/s | RULER AVG | LongBench AVG |
| --- | --- | --- | --- | --- |
| 1 | FP16 – top-$k$ – 分离 | 17.43 | 86.82 | 25.87 |
| 2 | FP16 – top-$\delta$ – 分离 | 21.64 | 90.39 | 25.90 |
| 3 | 2 比特 – top-$k$ – 分离 | 14.80 | 86.95 | 25.83 |
| 4 | 2 比特 – top-$\delta$ – 分离 | 24.65 | 90.40 | 25.90 |
| 5 | 2 比特 – top-$k$ – 融合 | 21.21 | 86.95 | 25.83 |
| 6 | 2 比特 – top-$\delta$ – 融合（FFD）| 53.96 | 90.40 | 25.90 |

消融研究揭示了三个关键发现。首先，单独用 top-$\delta$ 替换 top-$k$ 可同时改善准确性（RULER：86.82 $\rightarrow$ 90.39）和吞吐量（17.4 $\rightarrow$ 21.6 tok/s），证实 top-$\delta$ 实现分布自适应稀疏性而无需全局同步的开销（V1 vs. V2）。其次，2 比特扫描单独使用并非有益——在 top-$k$ 下，量化扫描降低吞吐量（V1 vs. V3：17.4 $\rightarrow$ 14.8），原因是计算受限的排序开销。然而，当与 top-$\delta$ 配对时，后者将选择简化为标量比较，2 比特的减少内存占用成为严格的优势（V2 vs. V4：21.6 $\rightarrow$ 24.7）。第三，也是最重要的，系统级融合和 CUDA 计算图捕获与算法组件表现出协同放大效应。虽然单独融合在 top-$k$ 下产生 1.4 $\times$ 的适度增益（V3 vs. V5），但当与 top-$\delta$ 结合时，相同的系统优化提供 2.2 $\times$ 提升（V4 vs. V6），表明算法和系统设计密不可分。

## 附录 H 组件准确性在 RULER 上的消融

表 10 提供了组件消融研究（第 4.5 节）四个非融合变体的完整每子任务 RULER 详细结果。关键观察是，CWE 在固定预算（top-$k$）选择器下严重退化（得分 24.6 和 25.8），而 top-$\delta$ 将其恢复到 68.2–69.5。这是因为 CWE 要求模型统计整个上下文中的词频，这是一个需要分布感知的自适应稀疏性而非固定 token 预算的任务。

表 10：组件消融变体的每子任务 RULER 得分（Llama-3.1-8B，32K，分离执行）

| 子任务 | fp-fixed-split | fp-delta-split | q2-fixed-split | q2-delta-split |
| --- | --- | --- | --- | --- |
| SK-1 | 100 | 100 | 100 | 100 |
| SK-2 | 100 | 100 | 100 | 100 |
| SK-3 | 100 | 100 | 100 | 100 |
| MK-1 | 97 | 98 | 97 | 97 |
| MK-2 | 97 | 99 | 98 | 99 |
| MK-3 | 99 | 99 | 96 | 99 |
| MQ | 98.5 | 99.0 | 97.8 | 99.0 |
| MV | 99.3 | 100 | 98.8 | 99.8 |
| VT | 98.6 | 98.2 | 98.4 | 98.0 |
| SQuAD | 67 | 68 | 69 | 68 |
| Hotpot | 54 | 54 | 56 | 55 |
| CWE | 24.6 | 68.2 | 25.8 | 69.5 |
| FWE | 93.7 | 91.7 | 93.7 | 91.0 |
| Avg | 86.8 | 90.4 | 87.0 | 90.4 |

[^1]: Josh Achiam, Steven Adler, Sandhini Agarwal, Lama Ahmad, Ilge Akkaya, Florencia Leoni Aleman, Diogo Almeida, Janko Altenschmidt, Sam Altman, Shyamal Anadkat, et al. Gpt-4 technical report. *arXiv preprint arXiv:2303.08774*, 2023.

[^2]: Gemini Team, Petko Georgiev, Ving Ian Lei, Ryan Burnell, Libin Bai, Anmol Gulati, Garrett Tanzer, Damien Vincent, Zhufeng Pan, Shibo Wang, et al. Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context. *arXiv preprint arXiv:2403.05530*, 2024.

[^3]: Abhimanyu Dubey, Abhinav Jauhri, Abhinav Pandey, Abhishek Kadian, Ahmad Al-Dahle, Aiesha Letman, Akhil Mathur, Alan Schelten, Amy Yang, Angela Fan, et al. The llama 3 herd of models. *arXiv e-prints*, pages arXiv–2407, 2024.

[^4]: Xiaoran Liu, Ruixiao Li, Mianqiu Huang, Zhigeng Liu, Yuerong Song, Qipeng Guo, Siyang He, Qiqi Wang, Linlin Li, Qun Liu, et al. Thus spake long-context large language model. *arXiv preprint arXiv:2502.17129*, 2025a.

[^5]: Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N Gomez, Łukasz Kaiser, and Illia Polosukhin. Attention is all you need. *Advances in neural information processing systems*, 30, 2017.

[^6]: Tri Dao. Flashattention-2: Faster attention with better parallelism and work partitioning. *arXiv preprint arXiv:2307.08691*, 2023.

[^7]: Woosuk Kwon, Zhuohan Li, Siyuan Zhuang, Ying Sheng, Lianmin Zheng, Cody Hao Yu, Joseph E. Gonzalez, Hao Zhang, and Ion Stoica. Efficient memory management for large language model serving with pagedattention, 2023. URL [https://arxiv.org/abs/2309.06180](https://arxiv.org/abs/2309.06180).

[^8]: Jiaming Tang, Yilong Zhao, Kan Zhu, Guangxuan Xiao, Baris Kasikci, and Song Han. Quest: Query-aware sparsity for efficient long-context llm inference. *arXiv preprint arXiv:2406.10774*, 2024.

[^9]: Luka Ribar, Ivan Chelombiev, Luke Hudlass-Galley, Charlie Blake, Carlo Luschi, and Douglas Orr. Sparq attention: Bandwidth-efficient llm inference. *arXiv preprint arXiv:2312.04985*, 2023.

[^10]: Chaofan Lin, Jiaming Tang, Shuo Yang, Hanshuo Wang, Tian Tang, Boyu Tian, Ion Stoica, Song Han, and Mingyu Gao. Twilight: Adaptive attention sparsity with hierarchical top-$p$ pruning. *arXiv preprint arXiv:2502.02770*, 2025.

[^11]: Jingyang Yuan, Huazuo Gao, Damai Dai, Junyu Luo, Liang Zhao, Zhengyan Zhang, Zhenda Xie, Yuxing Wei, Lean Wang, Zhiping Xiao, et al. Native sparse attention: Hardware-aligned and natively trainable sparse attention. In *Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)*, pages 23078–23097, 2025.

[^12]: Aixin Liu, Aoxue Mei, Bangcai Lin, Bing Xue, Bingxuan Wang, Bingzheng Xu, Bochao Wu, Bowei Zhang, Chaofan Lin, Chen Dong, et al. Deepseek-v3.2: Pushing the frontier of open large language models. *arXiv preprint arXiv:2512.02556*, 2025b.

[^13]: Chaojun Xiao, Pengle Zhang, Xu Han, Guangxuan Xiao, Yankai Lin, Zhengyan Zhang, Zhiyuan Liu, and Maosong Sun. Infllm: Training-free long-context extrapolation for llms with an efficient context memory. *Advances in Neural Information Processing Systems*, 37:119638–119661, 2024.

[^14]: Zhenyu Zhang, Ying Sheng, Tianyi Zhou, Tianlong Chen, Lianmin Zheng, Ruisi Cai, Zhao Song, Yuandong Tian, Christopher Ré, Clark Barrett, et al. H2o: Heavy-hitter oracle for efficient generative inference of large language models. *Advances in Neural Information Processing Systems*, 36:34661–34710, 2023.

[^15]: Suyu Ge, Yunan Zhang, Liyuan Liu, Minjia Zhang, Jiawei Han, and Jianfeng Gao. Model tells you what to discard: Adaptive kv cache compression for llms. *arXiv preprint arXiv:2310.01801*, 2023.

[^16]: Guangxuan Xiao, Yuandong Tian, Beidi Chen, Song Han, and Mike Lewis. Efficient streaming language models with attention sinks. *arXiv preprint arXiv:2309.17453*, 2023.

[^17]: Cheng-Ping Hsieh, Simeng Sun, Samuel Kriman, Shantanu Acharya, Dima Rekesh, Fei Jia, Yang Zhang, and Boris Ginsburg. Ruler: What's the real context size of your long-context language models? *arXiv preprint arXiv:2404.06654*, 2024.

[^18]: Yushi Bai, Xin Lv, Jiajie Zhang, Hongchang Lyu, Jiankai Tang, Zhidian Huang, Zhengxiao Du, Xiao Liu, Aohan Zeng, Lei Hou, et al. Longbench: A bilingual, multitask benchmark for long context understanding. In *Proceedings of the 62nd annual meeting of the association for computational linguistics (volume 1: Long papers)*, pages 3119–3137, 2024.

[^19]: Jay Shah, Ganesh Bikshandi, Ying Zhang, Vijay Thakkar, Pradeep Ramani, and Tri Dao. Flashattention-3: Fast and accurate attention with asynchrony and low-precision. *Advances in Neural Information Processing Systems*, 37:68658–68685, 2024.

[^20]: Ke Hong, Guohao Dai, Jiaming Xu, Qiuli Mao, Xiuhong Li, Jun Liu, Kangdi Chen, Yuhan Dong, and Yu Wang. Flashdecoding++: Faster large language model inference on gpus. *arXiv preprint arXiv:2311.01282*, 2023.

[^21]: Zichang Liu, Aditya Desai, Fangshuo Liao, Weitao Wang, Victor Xie, Zhaozhuo Xu, Anastasios Kyrillidis, and Anshumali Shrivastava. Scissorhands: Exploiting the persistence of importance hypothesis for llm kv cache compression at test time. *Advances in Neural Information Processing Systems*, 36:52342–52364, 2023.

[^22]: Yuhong Li, Yingbing Huang, Bowen Yang, Bharat Venkitesh, Acyr Locatelli, Hanchen Ye, Tianle Cai, Patrick Lewis, and Deming Chen. Snapkv: Llm knows what you are looking for before generation. *Advances in Neural Information Processing Systems*, 37:22947–22970, 2024.

[^23]: Xiaodong Ji, Hailin Zhang, Fangcheng Fu, and Bin Cui. Sale: Low-bit estimation for efficient sparse attention in long-context llm prefilling, 2025. URL [https://arxiv.org/abs/2505.24179](https://arxiv.org/abs/2505.24179).

[^24]: Zirui Liu, Jiayi Yuan, Hongye Jin, Shaochen Zhong, Zhaozhuo Xu, Vladimir Braverman, Beidi Chen, and Xia Hu. Kivi: A tuning-free asymmetric 2bit quantization for kv cache. *arXiv preprint arXiv:2402.02750*, 2024.

[^25]: Yilong Zhao, Chien-Yu Lin, Kan Zhu, Zihao Ye, Lequn Chen, Size Zheng, Luis Ceze, Arvind Krishnamurthy, Tianqi Chen, and Baris Kasikci. Atom: Low-bit quantization for efficient and accurate llm serving. *Proceedings of Machine Learning and Systems*, 6:196–209, 2024.

[^26]: Coleman Hooper, Sehoon Kim, Hiva Mohammadzadeh, Michael W Mahoney, Yakun S Shao, Kurt Keutzer, and Amir Gholami. Kvquant: Towards 10 million context length llm inference with kv cache quantization. *Advances in Neural Information Processing Systems*, 37:1270–1303, 2024.

[^27]: June Yong Yang, Byeongwook Kim, Jeongin Bae, Beomseok Kwon, Gunho Park, Eunho Yang, Se Jung Kwon, and Dongsoo Lee. No token left behind: Reliable kv cache compression via importance-aware mixed precision quantization. *arXiv preprint arXiv:2402.18096*, 2024.
