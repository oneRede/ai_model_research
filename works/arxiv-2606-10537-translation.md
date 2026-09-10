---
title: "Prefilling-dLLM：面向扩散语言模型长上下文推理的预测性预填充"
sourceTitle: "Prefilling-dLLM: Predictive Prefilling for Long-Context Inference in Diffusion Language Models"
sourceUrl: "https://arxiv.org/html/2606.10537v2"
sourceLanguage: "en"
language: "zh-CN"
type: "学术论文"
author: "Jing Xiong, Qi Han, Shansan Gong, Yunta Hsieh, Boyuan Zheng, Chengyue Wu, Chaofan Tao, Chenyang Zhao, Ngai Wong"
organization: "香港大学（The University of Hong Kong）；密歇根大学安娜堡分校（University of Michigan, Ann Arbor）；LMSYS Org"
publishDate: "2026-06-09"
arxivId: "2606.10537"
github: "https://github.com/menik1126/Prefilling-dLLM"
pipelineRunId: "2026-09-10-arxiv-2606-10537"
pipelineSource: "translate/2026-09-10-arxiv-2606-10537/works-ready/arxiv-2606-10537-translation.md"
sourceFigureCount: 10
capturedAt: "2026-09-10T04:14:45.034Z"
adapter: "generic"
conversionMethod: "defuddle"
translatedAt: "2026-09-10"
---

# Prefilling-dLLM：面向扩散语言模型长上下文推理的预测性预填充

Jing Xiong（香港大学）  Qi Han（香港大学）  Shansan Gong（香港大学）  Yunta Hsieh（密歇根大学安娜堡分校）  Boyuan Zheng（密歇根大学安娜堡分校）  Chengyue Wu（香港大学）  Chaofan Tao（香港大学）  Chenyang Zhao（LMSYS Org）  Ngai Wong（香港大学）

###### 摘要

扩散大语言模型（dLLM）在每一个去噪步都会重新编码整个前缀，这种重复计算随上下文长度呈二次增长，在长上下文场景中变得难以承受。我们提出 Prefilling-dLLM，一个面向 dLLM 的**免训练**预填充-解码分离框架：它把前缀划分为 $N$ 个块，一次性缓存其 KV 表示，并在解码时结合块内 token 稀疏性选出最相关的 top-$K$ 个块。我们证明稀疏注意力可以优于稠密注意力，同时把复杂度从 $O((L_{p}+L_{q}+L_{d})^{2}\cdot T)$ 降至 $O\bigl(N(C+L_{q}+|\mathbf{m}|)^{2}+(L_{d}^{2}+KC)T\bigr)$。在 LongBench 与 InfiniteBench 上，Prefilling-dLLM 在 dLLM 加速方法中取得了最先进的质量，并在 8K–32K 上下文取得 9.1–28.0× 加速；我们还识别出跨去噪步缓存前缀 KV 所引入的内存瓶颈。我们进一步表明，前置到每个块的序列起始（BOS）token 充当周期性注意力锚点，消除了中间迷失（lost-in-the-middle）现象。<sup>1</sup>

## 1 引言

扩散大语言模型（dLLM）已成为自回归（AR）模型之外一条有前景的替代路线，它通过迭代去噪并行生成多个 token [^22] [^34] [^26] [^1]。与从左到右顺序生成 token 的 AR 模型不同，dLLM 同时破坏并重建整个序列，从而实现灵活的生成顺序与潜在更快的推理 [^31] [^28]。然而，这一范式在长上下文场景中引入了一个关键的低效：整个输入前缀必须参与每一个去噪步，尽管其表示在各次迭代之间基本保持不变。

在自回归 LLM 服务中，**预填充-解码分离**（prefill-decode disaggregation）架构 [^41] 把预填充阶段与解码阶段分配到不同的 GPU 集群，利用二者截然不同的计算特征（预填充是计算受限的，而解码是内存受限的）来最大化硬件利用率与服务吞吐。相比之下，dLLM 推理在整个过程中从根本上都是计算受限的：由于整个序列（前缀 + 解码）必须在每一个去噪步被联合处理，每次迭代都要在合并后的序列上做一次完整前向传播，使工作负载由矩阵乘法而非**内存带宽**主导。这种计算受限的特性贯穿所有去噪迭代，而 AR 解码每步只追加一个新 token，情况截然不同。近期关于 dLLM 加速的工作探索了 KV 缓存策略 [^20] [^19] [^21] 与稀疏注意力机制 [^29] [^27] [^12]，但尚无工作探索把预填充与解码阶段分离，以避免在去噪迭代中重复进行长上下文计算。

我们的核心洞见是：在长上下文 dLLM 推理中，输入前缀在每个去噪迭代中被冗余处理，而响应 token 对前缀的注意力呈现出强烈的局部性偏置，且这种偏置随步数增加而增强，只有一小部分前缀 token 被真正关注。受此观察启发，我们提出 Prefilling-dLLM（Prefilling for diffusion LLMs），它在专门的预填充阶段一次性计算前缀 KV 缓存，并在所有解码步中复用而不重新计算。具体而言，我们把前缀划分为 $N$ 个大小为 $C$ 的定长块并做块内注意力，把预填充复杂度从 $O(L_{p}^{2})$ 降至 $O(N\cdot C^{2})$，并支持跨设备并行处理。解码时，我们借助检索增强生成 [^11] [^14] [^33] [^37] 只保留一小部分相关块，把复杂度从 $O((L_{p}+L_{q}+L_{d})^{2}\cdot T)$ 降至 $O\bigl(N(C+L_{q}+|\mathbf{m}|)^{2}+(L_{d}^{2}+KC)T\bigr)$，同时保持质量。

我们在多个长上下文基准 [^2] [^39] [^13] 上评估 Prefilling-dLLM，并证明该方法在保持生成质量的同时，相较朴素 dLLM 推理取得了显著加速。我们的贡献如下：

- 我们提出 Prefilling-dLLM，一个面向 dLLM 的**免训练预填充-解码分离**框架。通过一次性预填充前缀 KV 缓存并在所有去噪迭代中共享，我们消除了重复计算，并取得随上下文长度增长的显著加速。
- 我们引入**稀疏预填充**，它选择相关的块与 token，把复杂度降至 $O\bigl(N(C+L_{q}+|\mathbf{m}|)^{2}+(L_{d}^{2}+KC)T\bigr)$，在 32K 下取得最高 28× 的端到端加速。
- 我们表明，前置到每个块的序列起始（BOS）token 充当周期性注意力锚点，在 dLLM 中缓解中间迷失现象，且不会引入注意力汇聚点。

## 2 相关工作

### 2.1 扩散语言模型

扩散模型已通过各种形式从连续域扩展到离散文本生成。早期工作探索了词嵌入上的连续扩散 [^15] [^7] 与离散 token 上的掩码扩散 [^1] [^9] [^26]。近期，掩码离散扩散被扩展到大型语言模型 [^6]：LLaDA [^22] 表明掩码扩散在 8B 参数规模上可与自回归模型匹敌，而 Dream [^34] 与 MDLM [^26] 进一步验证了这一范式的有效性。后续工作聚焦于规模化 [^3] [^6]、偏好对齐 [^42]，以及把 dLLM 扩展到长上下文 [^18] [^8] 与多模态场景 [^36]。尽管取得了这些进展，dLLM 在长上下文场景中的效率仍未得到充分探索。

### 2.2 dLLM 的高效推理

在自回归 LLM 中，MInference [^11]、FlexPrefill [^14]、XAttention [^33] 与 NSA [^37] 等稀疏注意力方法通过自适应或块稀疏模式降低长上下文注意力开销，而 StreamingLLM [^32]、H2O [^40] 与 SnapKV [^16] 通过只保留重要条目来压缩 KV 缓存。然而，这些技术针对的是因果注意力——其中 KV 缓存在从左到右生成时自然建立——无法直接适用于 dLLM 中不存在此类缓存的双向注意力。对 dLLM 而言，Fast-dLLM [^31] 与 Fast-dLLM v2 [^30] 通过复用先前迭代的键值表示，引入跨去噪步的 KV 缓存。dKV-Cache [^20] 提出自适应缓存，根据 token 置信度选择性更新 KV 条目。SparseD [^29]、Sparse-dLLM [^27] 与 d<sup>2</sup>Cache [^12] 利用固有的注意力稀疏性进行动态缓存驱逐。然而，所有这些方法都在标准推理循环内运行，即每个步都处理整个序列。我们的工作则在系统层面把前缀计算与迭代解码分离，并在静态前缀 KV 缓存上应用稀疏块检索。

### 2.3 预填充-解码分离

在自回归 LLM 服务中，预填充是计算受限的，而解码是内存受限的。DistServe [^41] 利用这一不对称性，把两个阶段分配到不同的 GPU 集群。Mooncake [^24] 通过分布式缓存池在预填充与解码节点之间传输 KV 缓存，SPAD [^38] 为每个阶段设计专用硬件，Semi-PD [^10] 则引入计算分离、存储统一的混合方案。这一原则尚未被应用于 dLLM，因为 dLLM 的每个去噪步都对整个序列做完整前向传播，使推理自始至终都是计算受限的。我们的工作弥合了这一空白：一次性计算前缀 KV 缓存并在所有去噪迭代中复用，并进一步分析了缓存所引入的潜在内存瓶颈。

## 3 预备知识：掩码扩散模型

掩码扩散语言模型（dLLM）定义了一个前向加噪过程，它通过把 token 替换为特殊的 \[MASK\] token，逐步破坏离散 token 序列 $\mathbf{x}_{0}=(x_{1},\ldots,x_{L})$。在每个扩散时间步 $t\in[0,1]$，每个 token 以概率 $t$ 被独立掩码，得到加噪序列 $\mathbf{x}_{t}$。逆向（去噪）过程由一个神经网络 $p_{\theta}(\mathbf{x}_{0}|\mathbf{x}_{t})$ 参数化，它在给定部分掩码输入的情况下预测原始干净 token。

训练时，模型被优化以最小化掩码位置上的交叉熵损失：

$$
\mathcal{L}=\mathbb{E}_{t,\mathbf{x}_{0},\mathbf{x}_{t}}\left[-\sum_{i:x_{t}^{i}=\texttt{[M]}}\log p_{\theta}(x_{0}^{i}|\mathbf{x}_{t})\right]
$$

推理时，模型从完全掩码的序列开始，在 $T$ 个去噪步中迭代地解掩码 token。每一步，模型同时预测所有掩码位置，并按调度策略解掩码其中一部分高置信度预测。这种并行解码使 dLLM 能够每步生成多个 token，但每一步模型都要对整个序列（前缀 + 响应）做完整自注意力，导致计算成本在每次迭代中随总长度增长。

## 4 动机

### 4.1 dLLM 中的中间迷失

自回归 LLM 存在"中间迷失"现象 [^17]，即放在上下文中间的信息检索准确率会下降。我们使用一个位置可控的多文档问答任务来评估 dLLM 是否具有同样的偏置，并发现三个关键观察：(i) 在原生训练范围（256–2K token）与 YaRN × 2 外推（4K）下，Dream-7B 在所有位置都达到完美准确率；(ii) 进一步外推（8K、16K、32K）引入了逐渐显现的位置敏感性（图 1），准确率偏向更靠近响应的位置——不同于 AR LLM 中首尾两端均受青睐的 U 形曲线；(iii) 在 dLLM 中，双向注意力产生单调衰减：靠近响应的 token 无论绝对位置如何都获得强注意力，而远处的 token 则被一致地忽略。这种由局部性驱动的退化，正是我们基于块的选择性检索策略的动机。

![参见图注](imgs/arxiv-2606-10537/lim_extrap.svg)

图 1：Dream-7B（训练长度 = 2K）上的中间迷失评估。上下文通过 YaRN 缩放外推。原生范围（256–2K）与 YaRN × 2（4K）在所有位置达到 EM = 1.0。YaRN × 4（8K）、YaRN × 8（16K）与 YaRN × 16（32K）显示出递增的退化。每个位置用 30 个样本评估；每种上下文长度取 10 个均匀间隔的位置。

### 4.2 注意力衰减的局部性

![参见图注](imgs/arxiv-2606-10537/attention_decay_by_step.svg)

图 2：注意力权重衰减随响应 token 到前缀 token 距离的变化，在不同去噪步测量。注意力随距离快速衰减，呈现强局部性偏置。随着 token 预测在去噪后期趋于稳定，这种衰减更加明显。

我们进一步分析 Dream-7B 在去噪过程中的注意力模式，以理解响应 token 如何关注前缀。我们测量响应 token 对前缀 token 的平均注意力权重随距离（分隔二者的 token 数）的变化。我们观察到三个关键发现（图 2）：(i) 注意力权重随距离快速衰减，响应 token 把大部分注意力质量集中在附近的前缀 token 上；(ii) 随着去噪推进、token 预测趋于稳定，衰减更加明显，说明在后期步骤中对整个前缀做完整注意力在很大程度上是冗余的；(iii) 在整体衰减趋势之外，注意力在特定前缀位置呈现稀疏、准周期性的尖峰，其中主尖峰集中了 25% 的注意力质量，在所有去噪步中保持稳定，并在第 5–27 层间保持一致，对应显著 token（如段边界）。

这种局部性与稀疏性模式直接启发了我们的 Prefilling-dLLM 设计：既然远处的前缀 token 对响应生成的贡献微乎其微，且少数几个块就捕获了大部分有用的注意力信号，我们便可以借助并行块处理一次性缓存前缀 KV，并在解码时选择性地只检索相关块，从而在不牺牲质量的前提下取得显著加速。

![参见图注](imgs/arxiv-2606-10537/pipeline_overview.png)

图 3：Prefilling-dLLM 概览。(I) 预填充：前缀被划分为 N 个块，每块独立地进行块内注意力预填充，产生每块的 KV 缓存以及预测性分数与 token 分数。块按预测性分数排序，该分数结合了自信息分数与伪标签分数。经过 top-K 块选择与可选的 top-B token 保留后，保留下来的每块 KV 条目被直接组装成可复用的前缀 KV 缓存。(II) 稀疏注意力：解码时，只有选中的前缀 KV 条目参与与响应 token 的交叉注意力。(III) 解码：迭代去噪在 T 个步中逐步解掩码响应，复用缓存 KV 而不重新计算。

## 5 方法

我们提出 Prefilling-dLLM，一个把前缀计算与迭代去噪分离的两阶段框架。它不在每个去噪步重新编码前缀，而是在一个预填充阶段一次性处理前缀并缓存其 KV 表示，供解码时复用。这把计算复杂度从 $O((L_{p}+L_{q}+L_{d})^{2}\cdot T)$ 降至 $O\bigl(N(C+L_{q}+|\mathbf{m}|)^{2}+(L_{d}^{2}+KC)T\bigr)$，其中 $L_{p}$ 是前缀长度，$L_{q}$ 是查询长度，$L_{d}$ 是解码 token 数，$|\mathbf{m}|$ 是伪标签长度，$T$ 是去噪步数，$N=\lceil L_{p}/C\rceil$ 是块数，$C$ 是块大小。第一项对应带查询与伪标签窗口的块打分与缓存构建，第二项对应在选中前缀缓存上的迭代解码。

### 5.1 预填充

受第 2 节观察到的注意力衰减启发（**译者注：原文此处写作"第 2 节"，但注意力衰减分析实为第 4.2 节；第 2 节是相关工作。此处保留原文表述。**），我们认为关注全部 $N$ 个块既无必要，块与块之间也无需相互关注。因此我们提出一种预测性预填充策略：独立处理每个块，评估其与查询的相关性，并只选择 top-$K$ 个信息量最大的块用于解码。

#### 块预填充。

我们把前缀划分为 $N=\lceil L_{p}/C\rceil$ 个不重叠的块 $\{\mathbf{c}_{1},\ldots,\mathbf{c}_{N}\}$，每块大小为 $C$ 个 token。每个块前置一个特殊的 BOS token 作为分隔符。我们通过在完整前缀（不分块）上对查询运行单遍去噪来获得**伪标签** $\mathbf{m}$，产生一个初步的响应估计；这些伪标签在没有真值目标的情况下指导块打分。对每个块，我们把它与查询 token $\mathbf{q}$ 和伪标签 $\mathbf{m}$ 拼接为 $[\mathbf{c}_{i};\mathbf{q};\mathbf{m}]$，并在这个分块输入上运行一次双向掩码前向传播，位置索引从 0 重新开始。由此得到每块的 KV 缓存：

$$
\displaystyle\mathbf{K}_{i},\mathbf{V}_{i}
$$

$$
\displaystyle=\operatorname{KV}_{\theta}\!\left([\mathbf{c}_{i};\mathbf{q};\mathbf{m}]\right)[\mathbf{c}_{i}],
$$
$$
\displaystyle\mathbf{K}_{i},\mathbf{V}_{i}
$$

$$
\displaystyle\in\mathbb{R}^{H\times C\times d}.
$$

其中，$H$ 是注意力头数，$d$ 是头维度。只有对应前缀块 $\mathbf{c}_{i}$ 的 KV 条目被保留以供后续块选择。由于块之间相互独立，它们可以跨设备并行处理。

#### 预测性分数。

我们使用预填充期间获得的两个互补信号为每个块打分，作为**块间稀疏性估计器**来评估其相关性。首先，我们计算自信息分数，即查询窗口 $\mathbf{q}$ 在块条件下的负对数似然：

$$
s_{\text{I}}(\mathbf{c}_{i})=-\frac{1}{L_{q}}\sum_{j=1}^{L_{q}}\log p_{\theta}(q_{j}\mid\mathbf{c}_{i},\mathbf{q}_{\mathrm{mask}(j)})
$$

其中 $\mathbf{q}_{\mathrm{mask}(j)}$ 表示将 $q_{j}$ 掩码后的查询窗口。打分使用 dLLM 的双向掩码注意力模式，而非自回归因果掩码。NLL 越低，说明该块提供的、与查询相关的信息越多。其次，我们使用预填充期间获得的伪标签 $\mathbf{m}$ 计算伪标签分数。我们评估每个块对这些伪标签的预测能力：

$$
s_{\text{P}}(\mathbf{c}_{i})=-\frac{1}{|\mathbf{m}|}\sum_{j=1}^{|\mathbf{m}|}\log p_{\theta}(m_{j}\mid\mathbf{c}_{i},\mathbf{q})
$$

其中 $\mathbf{m}$ 表示从初步扩散生成获得的伪标签。

### 5.2 稀疏注意力

我们的框架在两个层面引入稀疏性。

#### 块内稀疏。

预填充期间，每个块只在自身内部做双向自注意力，避免了完整前缀注意力的二次开销。查询 token 与每个块做双向注意力，并充当从每块 KV 缓存中选择信息条目的代理。具体而言，对块 $\mathbf{c}_{i}$ 中的每个 token $c_{j}$，我们计算其驱逐分数为该 token 与查询之间的累积双向注意力权重：

$$
e(c_{j})=\sum_{k=1}^{L_{q}}\text{Attn}(q_{k},c_{j})+\sum_{k=1}^{L_{q}}\text{Attn}(c_{j},q_{k})
$$

token 按驱逐分数排序，每块只保留 top-$B$ 个 KV 条目，在保持固定预算的同时保留与查询相关的信息。

#### 块间稀疏。

我们把两个长度归一化的负对数似然项以等权组合，$s(\mathbf{c}_{i})=s_{\text{I}}(\mathbf{c}_{i})+s_{\text{P}}(\mathbf{c}_{i})$，并保留组合分数最低的 $K$ 个块（$K\ll N$）。长度归一化使两项可比，等权则避免引入额外超参数。可复用的前缀 KV 缓存直接从选中块的保留 KV 条目组装而成。解码时只有这 $K$ 个块参与注意力，因此响应 token 关注的是 $K\cdot B$ 个前缀 token，而非长度为 $L_{p}$ 的完整前缀，从而显著降低每步计算量。

### 5.3 解码

#### 前缀复用。

选中块的保留 KV 条目与查询 KV 表示构成一个静态缓存，在全部 $T$ 个去噪步中复用。查询表示在预填充期间计算一次，解码期间保持不变。每个去噪步只处理响应 token，其 KV 表示与选中块及查询 token 的缓存 KV 拼接。这使每步开销为 $O(L_{d}^{2})$，而非 $O((L_{p}+L_{q}+L_{d})^{2})$。

#### 迭代去噪。

从一个完全掩码的响应序列开始，模型在 $T$ 个去噪步中迭代解掩码 token。每一步，模型同时预测所有剩余掩码位置，置信度超过阈值 $\tau$ 的 token 被解掩码。随着去噪推进，掩码 token 数单调减少，直到完整响应显现。

## 6 实验

### 6.1 设置

#### 基准。

我们在两个长上下文基准上评估 Prefilling-dLLM：LongBench [^2]，它涵盖单文档问答、多文档问答、摘要、少样本学习、合成任务与代码补全等任务，上下文长度从 2K 到 32K token；以及 InfiniteBench [^39]，它把上下文扩展到超过 100K token，任务包括长文档检索、书籍级问答与数学推理。

### 6.2 主要结果

在 dLLM 中，块内稀疏可以提升性能，这与 AR LLM 在稀疏注意力下观察到的性能下降相反。

表 1：LongBench 上的性能比较。粗体表示加速方法中的最佳性能。在稀疏变体中，我们每块保留注意力最高的 top-$B$ 个 token，实验中 $B=512$。

方法按任务分组：单文档问答（NarrativeQA、Qasper、MF-en）、多文档问答（HotpotQA、2WikiMQA、Musique）、摘要（GovReport、QMSum、MultiNews、SAMSum）、少样本学习（TREC、TriviaQA）、合成（PCount、PRe）、代码（LCC、RB-P）。

| 方法 | NarrativeQA | Qasper | MF-en | HotpotQA | 2WikiMQA | Musique | GovReport | QMSum | MultiNews | SAMSum | TREC | TriviaQA | PCount | PRe | LCC | RB-P | 平均分 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| **Dream-v0-Base-7B**（经 YaRN 外推至 128K） | | | | | | | | | | | | | | | | | |
| YaRN (128K) | 7.08 | 16.33 | 32.37 | 9.30 | 10.75 | 6.89 | 5.25 | 14.88 | 8.09 | 29.00 | 26.00 | 55.04 | 0.68 | 7.40 | 26.28 | 31.44 | 17.92 |
| Vanilla (2K) | 20.27 | 19.33 | 40.50 | 29.38 | 20.07 | 15.06 | 5.22 | 17.76 | 8.42 | 33.77 | 60.00 | 81.87 | 0.50 | 16.50 | 46.95 | 41.99 | 28.60 |
| Fast-dLLM | 9.70 | 18.03 | 36.28 | 11.32 | 11.94 | 7.07 | 5.24 | 13.32 | 7.88 | 31.09 | 46.00 | 70.61 | 0.27 | 3.50 | 24.62 | 29.23 | 20.38 |
| Fast-dLLM v2 | 27.50 | 33.25 | 49.76 | 46.00 | 35.92 | 22.90 | 4.28 | 17.53 | 6.20 | 31.38 | 43.50 | 78.28 | 4.00 | 88.50 | 10.41 | 7.12 | 31.66 |
| Sparse-dLLM | 3.19 | 9.45 | 20.25 | 7.04 | 6.11 | 4.99 | 5.27 | 5.92 | 8.13 | 13.04 | 0.00 | 10.96 | 0.23 | 2.62 | 17.01 | 22.46 | 8.54 |
| dKV-Cache | 3.57 | 6.60 | 18.33 | 7.02 | 6.34 | 4.44 | 5.32 | 6.07 | 7.84 | 7.71 | 0.00 | 7.17 | 0.47 | 1.60 | 14.74 | 19.92 | 7.32 |
| Ours（块间稀疏） | 12.14 | 18.28 | 38.26 | 15.32 | 16.13 | 9.75 | 5.40 | 17.74 | 7.70 | 29.24 | 46.00 | 70.68 | 0.00 | 13.75 | 21.49 | 30.23 | 22.01 |
| **Ours（块间 + 块内稀疏）** | 19.90 | 26.72 | 46.40 | 36.22 | 22.10 | 19.96 | 5.58 | 17.52 | 8.02 | 32.96 | 64.50 | 92.11 | 1.54 | 76.02 | 25.90 | 57.98 | 34.59 |
| **UltraLLaDA**（原生 128K） | | | | | | | | | | | | | | | | | |
| Vanilla (128K) | 17.04 | 22.71 | 33.20 | 15.98 | 16.71 | 12.20 | 5.38 | 17.30 | 8.00 | 37.10 | 79.50 | 90.53 | 1.48 | 96.08 | 67.77 | 54.97 | 36.00 |
| Fast-dLLM | 22.03 | 21.58 | 37.31 | 17.31 | 16.97 | 11.04 | 5.30 | 17.71 | 8.20 | 33.18 | 79.50 | 90.53 | 1.36 | 94.47 | 66.08 | 53.10 | 35.98 |
| Sparse-dLLM | 21.30 | 23.16 | 35.43 | 19.08 | 19.27 | 15.39 | 5.35 | 17.51 | 8.26 | 35.37 | 77.50 | 91.43 | 0.73 | 97.58 | 66.89 | 52.57 | 36.68 |
| dKV-Cache | 17.86 | 22.36 | 32.99 | 17.89 | 18.39 | 14.25 | 5.41 | 17.18 | 8.04 | 36.30 | 80.50 | 90.53 | 1.48 | 94.88 | 67.96 | 54.61 | 36.29 |
| Ours（块间稀疏） | 12.27 | 22.40 | 39.94 | 22.21 | 23.48 | 9.64 | 5.33 | 17.85 | 8.48 | 34.33 | 67.00 | 88.16 | 2.38 | 90.91 | 65.10 | 62.67 | 35.64 |
| **Ours（块间 + 块内稀疏）** | 17.07 | 24.71 | 36.07 | 21.57 | 17.87 | 14.30 | 5.21 | 18.12 | 8.46 | 34.43 | 77.50 | 92.50 | 2.50 | 96.91 | 66.92 | 58.20 | 37.02 |

#### LongBench。

表 1 展示了 LongBench 上的性能比较。我们强调几个观察：(i) Prefilling-dLLM 在 Dream-7B 与 UltraLLaDA 上都取得了最先进的性能，在 Dream-7B 上超过最强基线 Fast-dLLM v2 达 2.93 分，并在 UltraLLaDA 上缓解了中间迷失现象；(ii) Prefilling-dLLM 在 16 个子任务中的 9 个取得最佳结果，在检索密集型任务上增益尤其大，例如 Synthetic PRe（78.93 对 16.71）（**译者注：此处数字与表 1 不一致——表 1 中 Ours（块间 + 块内）的 PRe 为 76.02、Vanilla 为 16.50。译文保留原文正文数字，未擅自更改。**），说明块间稀疏能有效识别相关上下文；(iii) 加入块内稀疏（Ours，块间 + 块内）在取得最先进性能的同时进一步降低了计算量。

#### InfiniteBench。

我们在上下文超过 128K token 的 InfiniteBench 上评估 Prefilling-dLLM，结果见表 2。在 Dream-7B 上，Ours（块间 + 块内稀疏）取得 43.62 的平均准确率，超过最强基线 Fast-dLLM v2（30.32）逾 13 分，在 Passkey（95.42）与 Number 检索（70.00）上增益尤其强，表明预测性上下文选择无需额外训练即可提升长上下文性能。

表 2：InfiniteBench 上的性能比较。准确率以百分比报告。粗体表示加速方法中的最佳性能。在稀疏变体中，我们每块保留注意力最高的 top-$B$ 个 token，实验中 $B=512$。

| 方法 | Passkey | Number | KV | LongBook | Math | Code | 平均 |
|---|---|---|---|---|---|---|---|
| **Dream-v0-Base-7B**（经 YaRN 外推至 128K） | | | | | | | |
| YaRN (128K) | 0.00 | 0.00 | 0.00 | 6.11 | 3.43 | 7.87 | 2.90 |
| Vanilla (2K) | 1.69 | 2.54 | 0.00 | 35.81 | 34.57 | 0.00 | 12.44 |
| Fast-dLLM | 0.17 | 3.05 | 0.00 | 8.73 | 3.43 | 8.38 | 3.96 |
| Fast-dLLM v2 | 27.12 | 27.12 | 0.00 | 57.21 | 24.29 | 46.19 | 30.32 |
| Sparse-dLLM | 39.32 | 25.59 | 0.00 | 1.31 | 3.43 | 3.81 | 12.24 |
| dKV-Cache | 0.51 | 0.00 | 0.00 | 5.68 | 4.00 | 3.05 | 2.21 |
| **Ours（块间 + 块内稀疏）** | 95.42 | 70.00 | 0.00 | 53.71 | 24.57 | 18.02 | 43.62 |
| **UltraLLaDA**（原生 128K） | | | | | | | |
| Vanilla (128K) | 12.99 | 2.45 | 0.00 | 8.86 | 10.43 | 0.00 | 5.79 |
| Fast-dLLM | 16.10 | 6.61 | 0.00 | 7.86 | 14.29 | 0.25 | 7.52 |
| Sparse-dLLM | 8.14 | 2.37 | 0.00 | 5.24 | 7.43 | 1.52 | 4.12 |
| dKV-Cache | 5.82 | 6.75 | 0.00 | 8.30 | 16.00 | 0.00 | 6.15 |
| **Ours（块间 + 块内稀疏）** | 13.22 | 30.00 | 0.00 | 14.41 | 26.00 | 1.52 | 14.19 |

所有被评估的 dLLM 方法在 InfiniteBench KV 检索任务上都得到零分。为验证这一结果并非我们评估流程的假象，我们额外评估了基于 LLaMA3-8B-Instruct 的长上下文 AR 基线：NTK-Aware 得到 9.40，ChunkLlama 得到 3.60。这些低分表明，InfiniteBench KV 检索对当前更广泛的长上下文方法而言依然困难，而非指向 dLLM 评估或我们上下文选择流程特有的失败。

### 6.3 效率分析

我们表明 Prefilling-dLLM 通过定长块选择随长度亚线性扩展，在 16K 与 32K 上超过最强基线 Sparse-dLLM。

![参见图注](imgs/arxiv-2606-10537/efficiency_comparison.svg)

图 4：在 LongBench MF-en 上、不同上下文长度下的吞吐量比较（token/s）（Dream-7B，bf16，GQA 32 个查询头、8 个 KV 头，头维度 128，单张 A100 GPU，生成 32 个 token，测量 5 个样本）。柱上方标签显示相对 Transformers 基线的加速。

所有墙钟结果均为端到端测量，包含伪标签生成、块打分、KV/缓存构建、数据移动与扩散解码。

如图 4 所示，我们强调几个关键观察：(i) Prefilling-dLLM 的加速随上下文增长而增大（8K 时 9.1×、16K 时 16.1×、32K 时 28.0×），因为它无论输入长度如何都把上下文压缩到固定预算（top-$K=4$ 块 × 1024 token ≈ 4K），而所有基线必须在每个去噪步处理完整上下文；(ii) Sparse-dLLM 通过激进的 token 驱逐在 8K 时最快（16.62 tok/s），但在更长上下文下迅速退化（32K 时 3.51 tok/s），因为其驱逐比例是固定的；(iii) 相比之下，Prefilling-dLLM 在 16K 与 32K 都超过 Sparse-dLLM，表明检索增强生成提供了更好的质量（表 1）与更优的扩展效率。

#### 注意力核比较。

Prefilling-dLLM 在解码时采用带 Split-S 并行的 FlexAttention，相较原版 FlexAttention 取得最高 10.2× 加速。我们对 PD 分离 dLLM 推理两个阶段的注意力核选项做了基准测试。对预填充，我们比较 Flash Attention [^4]、FlexAttention [^5]、xFormers Attention [^25] 与 FlashInfer [^35]。如图 5(a) 所示，FlashInfer 与 Flash Attention 取得最低的预填充延迟，FlexAttention 因块掩码评估增加 1.4–1.5× 开销，xFormers 则慢 1.6–1.8×。

对 PD 分离下的解码，每个去噪步为 $L_{d}$ 个解码 token 计算其与长度为 $L_{p}+L_{q}+L_{d}$ 的 KV 序列的注意力，形成高度不对称的模式（$L_{d}\ll L_{p}$）。FlexAttention 只沿查询维度并行，严重未充分利用 GPU。选中 top-$K$ 块后，我们仅出于并行注意力执行的目的，把得到的缓存 KV 序列划分为 $S$ 个计算分片；我们把这一方案称为 Split-S。这些分片独立于用于打分与检索的前缀块。分片上的注意力并行计算，部分输出通过 log-sum-exp 归并，取得 5.8–10.2× 加速（图 5b）。

> **发现 1：** 在 PD 分离下，把已选中的前缀 KV 切分为独立的计算分片，能提升短解码序列的并行度。并行处理这些分片并归并输出，可带来 5.8–10.2× 的延迟降低。

![参见图注](imgs/arxiv-2606-10537/attn_kernel_combined.svg)

图 5：注意力核基准（bf16，GQA 32/8 头，单张 A100）。(a) 预填充：FlashInfer 延迟最低；Flash Attention 慢 1.0–1.2×；FlexAttention 增加 1.4–1.5× 开销；xFormers 慢 1.6–1.8×。标签显示相对 FlashInfer 的慢速倍数。(b) 解码（PD 分离，$L_{d}{=}32$，$S{=}4$ 分片）：top-$K$ 选择后，Split-S 把得到的缓存 KV 序列划分为 $S$ 个计算分片，并通过 batch 维度并行处理。

### 6.4 中间迷失

如第 1 节所示，dLLM 在上下文外推下表现出位置敏感性，放在长上下文中间的信息检索准确率会下降。我们通过在同一位置可控的多文档问答任务 [^17] 上评估，来研究 Prefilling-dLLM 是否缓解了这一效应。由于 Prefilling-dLLM 通过预测性打分而非依赖位置邻近性来选择最相关的块，我们假设它能够关注信息性 token，而不论其在前缀中的位置。

![参见图注](imgs/arxiv-2606-10537/lim_prefilling_dllm.svg)

图 6：Dream-7B（训练长度 = 2K）上的中间迷失评估。我们比较 Prefilling-dLLM（实线）与 Vanilla Dream（虚线）在 YaRN 外推、4K–32K 上下文下的表现，测量精确匹配准确率随金标文档位置的变化。Prefilling-dLLM 在所有位置与上下文长度下都保持一贯的高 EM，而 Vanilla 在 16K 与 32K 崩溃。

> **发现 2：** Prefilling-dLLM 利用来自块级 BOS token 的周期性注意力尖峰，消除了 dLLM 中的中间迷失现象。

在 Vanilla 推理中导致位置偏置的周期性注意力尖峰，变成了 Prefilling-dLLM 用于位置无关块检索的信号，把 32K 处的灾难性失败转化为轻微退化。

### 6.5 注意力汇聚点分析

来自块级 BOS token 的周期性注意力尖峰是否会退化为注意力汇聚点 [^32]？我们研究它们是否吸收了不成比例的注意力质量，并使块选择偏向位置性伪影。

我们分析 Prefilling-dLLM 与 Vanilla Dream（YaRN × 4，8K 上下文）在生成期间的注意力模式，测量全部 28 层中第 1 个 token、前 5 个 token 以及所有 BOS token 所吸收的注意力质量比例。两种条件都使用完整 8K 上下文且不做块选择：Vanilla Dream 处理扁平 token 序列，而 Prefilling-dLLM 把它切分为 8 个 1024 token 的块，每块前置一个 BOS 分隔符。

![参见图注](imgs/arxiv-2606-10537/attention_sink_comparison.png)

图 7：注意力汇聚点分析（8K 上下文，YaRN × 4）。左：各层中第 1 个 token、前 5 个 token 与所有块 BOS token 吸收的注意力比例；两种方法平均都低于 1%，BOS token 仅吸收 0.59%（Vanilla）与 0.30%（Prefilling-dLLM）。右：第 14 层的注意力曲线（对数刻度）；绿色虚线标记块 BOS 位置，显示周期性注意力尖峰把质量均匀分布。

> **发现 3：** Prefilling-dLLM 中前置到每个块的 BOS token 充当周期性注意力锚点，把注意力质量均匀分布到整个上下文，缓解中间迷失现象。

我们从图 7 与图 8 中强调几个观察：(i) 与 AR LLM 中 BOS token 吸收 20–60% 注意力质量 [^32] 不同，dLLM 中的首个 token 在各层平均仅吸收 0.59%（Vanilla）与 0.30%（Prefilling-dLLM）；(ii) 即使对全部 9 个块 BOS token 求和，Prefilling-dLLM 中的总 BOS 注意力也只有 2.72%，证实块 BOS token 充当段分隔符而没有变成寄生的注意力汇聚点；(iii) 如图 8 所示，Vanilla Dream 只在序列起始处形成一条轻微的脊，而 Prefilling-dLLM 在块 BOS 位置呈现周期性脊，这些脊在整个去噪过程中保持稳定，不会长成主导性的峰。

![参见图注](imgs/arxiv-2606-10537/attention_terrain_Vanilla_dream.png)

![参见图注](imgs/arxiv-2606-10537/attention_terrain_prefilling-dllm.png)

图 8：去噪期间的注意力景观（第 14 层，对数刻度）。左：Vanilla Dream 呈现平坦景观，仅在序列起始处有轻微抬升。右：Prefilling-dLLM 在块 BOS 位置呈现周期性脊（青色线），充当稳定的注意力锚点而不形成主导性汇聚点。

> **发现 4：** 块 BOS token 在整个去噪过程中形成稳定、低幅度的注意力脊，充当分布式锚点，而不会累积成主导性汇聚点。

### 6.6 块大小对预填充的影响

图 9：块大小对中间迷失检索准确率的影响。我们固定总 token 预算（top-$K$ × 块大小 $=$ 4096），在 8K–128K 上下文中变化块粒度。基础模型是训练长度为 2K 的 Vanilla Dream-7B；所有更长上下文都需要外推。较小块（256–512）即使在 128K（× 64 外推）也保持 > 90% EM，而大块（4096，top-$K=1$）在超过 32K 后急剧退化。

我们研究在固定 token 预算下块大小如何影响下游任务性能。具体而言，我们把选中 token 总数固定为 4096（即 top-$K$ × 块大小 $=$ 4096），在 256、512、1024、2048 与 4096 token 之间变化块粒度。图 9 展示了在 8K、16K、32K、64K 与 128K 上下文长度下中间迷失基准的结果。

![参见图注](imgs/arxiv-2606-10537/chunk_size_ablation.svg)

结果揭示了一个随上下文长度而加剧的清晰权衡。在 8K 时，较小块（256 token，top-$K=16$）取得最高准确率（96.0% EM）。当上下文增长到 16K–64K，块大小 1024（top-$K=4$）变得最优（16K、32K、64K 分别取得 92.0%、92.7% 与 95.3% EM）。在 128K（× 64 外推）时，更细的粒度变得至关重要：块大小 256（top-$K=16$）取得 92.3% EM，而块大小 1024 降至 83.0%。过大的块（4096 token，top-$K=1$）在 32K 之后急剧退化（64K 时 47.0%，128K 时 68.0%），证实多块预填充对长上下文 dLLM 推理不可或缺。

> **发现 5：** 块大小形成质量–效率权衡：更小的块提升检索准确率，但未充分利用 GPU 计算。多块选择不可或缺，因为单块预填充在所有长上下文中都失败。

更多消融见附录 C。

## 7 结论

我们提出了 Prefilling-dLLM，一个面向 dLLM 的预填充-解码分离框架：它一次性缓存分块前缀 KV，并选择性地检索 top-$K$ 块用于解码，把复杂度从 $O((L_{p}+L_{q}+L_{d})^{2}\cdot T)$ 降至 $O\bigl(N(C+L_{q}+|\mathbf{m}|)^{2}+(L_{d}^{2}+KC)T\bigr)$，并在 8K–32K 上下文取得 9.1–28.0× 端到端加速。我们的分析揭示，块级 BOS token 充当周期性注意力锚点，消除了中间迷失现象；更细粒度的多块预填充使模型能够外推到 128K token 且准确率超过 92%。

## 局限性

我们的块选择是静态的：top-$K$ 块在预填充后固定，解码期间不再动态重选，因此不准确的伪标签可能导致错过相关上下文。块大小 $C$ 与 $K$ 必须与可用的选中 token 预算匹配，因为更小的块提升准确率但未充分利用 GPU 计算。我们的 SCBench 结果进一步表明，静态选择在精确证据保留上强于聚合密集型摘要：在相同选中上下文预算下，BM25 + Fast-dLLM v1 取得更高的摘要 F1。InfiniteBench KV 检索对 dLLM 与长上下文 AR 基线而言都依然困难，说明这是当前长上下文方法更普遍的局限。此外，FlexAttention 缺少分页内存管理，需要每个解码步重新加载前缀 KV 缓存。最后，我们仅在 Dream-7B 与 UltraLLaDA 上、用英文基准进行评估；对其他 dLLM 架构、更大规模或多语言设置的泛化仍有待验证。

## AI 助手的使用

我们仅使用 AI 写作助手进行语言润色与校对。所有研究想法、实验设计、实现与科学结论完全由作者本人完成。

## 致谢

本项目部分受香港特别行政区研究资助局（RGC）的主题研究计划（TRS）项目 T45-701/22-R 与 T41-517/25-N，以及 GRF 项目 17203224 资助，并部分受 AVNET-HKU 新兴微电子与泛在系统（EMUS）实验室资助。

## 参考文献

## 附录

## 附录 A 实现细节

我们在三个 dLLM **基础模型**之上实现 Prefilling-dLLM：Dream-7B [^34]、UltraLLaDA [^8] 与 Fast-dLLM v2 [^30]。我们使用 $T$ 个去噪步，并选择块大小 $C$ 与块数 $K$ 以匹配固定的选中 token 预算，详见下文。除非另有说明，所有实验都在 NVIDIA A100 GPU 上进行。

#### 设置。

所有 Prefilling-dLLM 运行都使用 bfloat16 推理与温度 0 的贪心解码。预填充期间，我们给每个前缀块前置一个 BOS token，并在双向掩码注意力模式下用查询与可选伪标签窗口独立地为每块打分。除非另有说明，选中的块以 full-mask KV 构建、连续块位置、查询位置置于选中块之后的方式缓存。对带块内稀疏的稀疏变体，我们每选中块保留分数最高的 top-$B$ 个 token，主实验中 $B=512$。

#### 超参数选择。

我们根据每个模型与上下文设置的固定选中 token 预算，选择块大小 $C$、选中块数 $K$ 与保留 token 预算 $B$。这些超参数不针对单个测试任务单独调优，也不使用任何测试集样本进行超参数选择。基线方法在可用时以其官方或推荐配置评估，并使用上述相同的提示格式与截断协议。

#### 提示格式与上下文截断。

对 LongBench，我们使用 LongBench 评估配置提供的原始任务特定提示模板，每个提示通过填充 {context} 与 {input} 字段渲染。对 InfiniteBench，我们对每个任务使用原始基准风格提示，遵循相同的结构：指令前缀、长上下文与任务查询。在两个基准中，Prefilling-dLLM 把渲染后的提示分为三部分，即指令前缀、长上下文字段与查询后缀。只有长上下文字段被划分为块，用于块打分、top-$K$ 检索与可选的 top-$B$ token 保留；指令前缀与查询后缀保留在块池之外，并始终参与解码。

对无法在其上下文窗口内处理完整提示的 Vanilla 与加速基线，我们采用仅针对上下文的头尾截断：渲染同一提示模板后，我们分配 max_length 减去生成长度的提示预算，保持指令前缀与查询后缀不变，仅对长上下文字段做截断，保留等长的头尾部分并丢弃中间部分。这避免了移除任务指令或问题。对使用 YaRN 外推的 Dream-7B 实验，有效上下文窗口按相应的 RoPE 缩放因子扩展；对 UltraLLaDA，我们使用其原生 128K 上下文窗口。UltraLLaDA 主表实验在无对话模板下评估。

> **提示示例。** 对 LongBench MF-en，渲染后的提示具有以下结构：
>
> Read the following text and answer briefly.
> Title: City Archive Renovation
> The archive reopened after a two-year renovation. The director noted that the new reading room would hold letters, maps, and oral histories from local residents.
> ...
> In a later interview, the curator said ...

#### Dream-v0-Base-7B。

Dream-v0-Base-7B 具有原生 2K 上下文窗口，因此 128K 长上下文行使用 rope 缩放因子 64 的 YaRN 外推。对带块间稀疏的 Prefilling-dLLM，我们使用块大小 $C=1024$ 并选择 top-$K=4$ 个块。块排序使用伪标签打分，伪标签为 4 个 token、去噪 1 步。主块内稀疏设置保持相同的块选择配置，并加入 top-$B$ token 保留且 $B=512$，使用双向查询–块注意力分数衡量 token 重要性。

#### UltraLLaDA。

UltraLLaDA 支持原生 128K 上下文长度。我们在主表中不使用对话模板评估它。对块间稀疏设置，我们使用 $C=1024$、选择 top-$K=2$ 个块，并用 64 token 的查询窗口按自信息打分排序块。对块内稀疏设置，我们使用 $C=1024$、选择 top-$K=8$ 个块，并用双向查询–块注意力分数每块保留 top-$B=512$ 个 token。

#### 计算预算与评估设置。

表 3 总结了表 1 与表 2 长上下文实验所用的计算预算与固定配置，包括块打分期间处理的前缀长度，以及解码时保留的选中前缀 token 预算。对图 4 的计时配置，Dream 使用 32 个生成 token、16 个用于块打分的伪标签 token，并测量 5 个样本。这些墙钟测量均为端到端，包含打分、KV 缓存构建、数据移动与解码。

表 3：表 1 与表 2 长上下文结果的计算预算与评估设置。"Context scored"是用于选择的实际处理前缀；"decode budget"是生成期间使用的选中前缀。

| 设置 | 打分上下文 | 解码预算 | $C$ | top-$K$ | top-$B$ | 生成 | 伪标签 | YaRN |
|---|---|---|---|---|---|---|---|---|
| 全上下文基线 | 报告上下文 | 全上下文 | – | – | – | 32 | – | Dream：是；Ultra：否 |
| Dream 块间 | 128K，一次 | $4{\times}1024=4096$ | 1024 | 4 | – | 32 | 4 / 1 步 | 是（$\times 64$） |
| Dream 块间 + 块内 | 128K，一次 | $4{\times}512=2048$ | 1024 | 4 | 512 | 32 | 4 / 1 步 | 是（$\times 64$） |
| UltraLLaDA 块间 | 128K，一次 | $2{\times}1024=2048$ | 1024 | 2 | – | 32 | – | 否 |
| UltraLLaDA 块间 + 块内 | 128K，一次 | $8{\times}512=4096$ | 1024 | 8 | 512 | 32 | – | 否 |

## 附录 B 基线

我们把 Prefilling-dLLM 与标准 dLLM 推理（每个去噪步都做完整注意力）以及 dLLM 加速方法比较，包括 Fast-dLLM [^31]、Fast-dLLM v2 [^30]、dKV-Cache [^20] 与 Sparse-dLLM [^27]。我们还纳入 YaRN [^23] 作为上下文外推基线，它通过 RoPE 缩放把 Dream-7B 的原生上下文窗口（2K）扩展到 128K。

## 附录 C 详细消融分析

消融表明，Prefilling-dLLM 的收益主要来自：选择一小组信息量大的块、使用短伪标签做块打分，以及在块内稀疏下保留适度的 top-$B$ token 预算。

我们在表 6–9 中提供详细的 MF-en 消融。我们聚焦 MF-en——LongBench 中一个检索密集型任务——因为它要求长上下文模型从大前缀中识别少量有用证据。这使 MF-en 成为块间稀疏与块内稀疏的直接探针。

#### 与 BM25 检索的比较。

表 4 在相同选中 token 预算下，把我们预测性选择与 BM25 上下文选择比较，生成使用相应的基础模型。Prefilling-dLLM 在多个设置中优于 BM25，尤其是 Dream-7B 上的块内稀疏与 UltraLLaDA 上的块间选择。BM25 在其他设置中仍有竞争力，因此这些结果并不意味着预测性选择全面优于词法检索。

表 4：在完整 150 例测试集上、匹配选中 token 预算下的 MF-en 性能。越高越好。对每个基础模型，BM25 仅用于上下文选择，生成由与我们方法相同的 Dream-7B 或 UltraLLaDA 模型完成。

| 基础模型 | 选择方式 | 预算 | MF-en |
|---|---|---|---|
| Dream-7B | BM25 | 2K | 41.28 |
| Dream-7B | BM25 | 4K | 38.41 |
| Dream-7B | Ours（块间） | 4K | 38.26 |
| Dream-7B | Ours（块间 + 块内） | 2K | 46.40 |
| UltraLLaDA | BM25 | 2K | 33.96 |
| UltraLLaDA | BM25 | 4K | 35.13 |
| UltraLLaDA | Ours（块间） | 2K | 39.94 |
| UltraLLaDA | Ours（块间 + 块内） | 4K | 36.07 |

#### 多跳 KV 缓存压缩评估。

在 SCBench（表 5）上，Prefilling-dLLM 取得最佳 Overall Accuracy 与 Passkey Accuracy，而 BM25 + Fast-dLLM v1 取得更高的 Overall F1 与 Summary F1。这一差距表明，对聚合密集型摘要而言，静态选择可能不如保留一小部分精确证据有效。

表 5：SCBench Summary-with-Needles 任务上的性能，该任务联合评估摘要与大海捞针检索。所有方法都保留 8K 选中上下文 token 用于解码。数值越高越好。

| 方法 | Overall Acc. | Overall F1 | Passkey Acc. | Summary F1 |
|---|---|---|---|---|
| BM25 + Vanilla | 0.2875 | 0.4490 | 0.5750 | 0.3230 |
| BM25 + Fast-dLLM v1 | 0.3125 | 0.5074 | 0.6250 | 0.3898 |
| BM25 + dKV-Cache | 0.3000 | 0.4746 | 0.6000 | 0.3492 |
| BM25 + Sparse-dLLM | 0.2875 | 0.4477 | 0.5750 | 0.3204 |
| Ours | 0.3250 | 0.4996 | 0.6500 | 0.3492 |

#### top-$K$ 消融。

最优选中块数很小，但取决于是否使用块内稀疏。不使用块内稀疏时，Dream-v0-Base-7B 在 top-$K=4$ 时表现最佳，而 UltraLLaDA 在 $o46$ 子集上偏好 top-$K=2$。使用块内稀疏时，Dream 仍偏好 top-$K=4$，而 UltraLLaDA 在 top-$K=8$ 时提升，说明 token 级压缩可以从更宽的候选块池中获益。

#### 块大小消融。

最佳块粒度依赖模型。Dream-v0-Base-7B 偏好 $C=1024$，它在检索分辨率与每个选中块内足够的局部上下文之间取得平衡。UltraLLaDA 在 $o46$ 子集上评估，在 top-$K=4$ 扫描中 $C=2048$ 表现最佳，表明原生 128K 模型在此设置下可以从稍粗的块中获益。

#### 块 BOS 消融。

块 BOS 对照实验表明边界处理很重要，但其影响并不一致。在 UltraLLaDA 上，在 top-$K=4$、$C=1024$ 的自信息设置下，保留块 BOS 把 MF-en 从 28.06 提升到 29.34。在 Dream-v0-Base-7B 上，早期块–查询路径中的影响是混合的：移除块 BOS 在 16 个伪标签时更有帮助，而保留它在 4 个伪标签时更好。因此我们在最终配置中保留块 BOS。

#### 块分数消融。

伪标签打分是在最终解码前对块排序的一种稳定方式。在 Dream-v0-Base-7B 上，短伪标签窗口比自信息略有提升，而更长伪标签窗口没有一致帮助。在 UltraLLaDA 上，在 $o46$ 子集上一个或两个伪标签已经优于自信息，继续增大伪标签窗口没有额外增益。

#### 伪标签去噪步数消融。

伪标签去噪应只用少数几步。Dream-v0-Base-7B 在所测试的伪标签设置中受益于两步去噪，但更多步会降低分数。UltraLLaDA 对早期伪标签的偏好更强：在所测试的伪标签窗口上一步去噪最佳，更多步会降低性能，说明反复精修可能给块排序信号注入噪声。

#### KV 缓存构建策略消融。

我们比较块选择后构建 KV 缓存的三种策略。在 chunk-only 中，每个选中块独立编码，不含查询。在 chunk-query 中，每个选中块与查询一起编码，但不同块彼此隔离。在 full-mask 中，所有选中块与查询使用与解码阶段相同的双向注意力掩码联合编码。在 Dream-v0-Base-7B 上，full-mask 显著优于 chunk-query 与 chunk-only，说明让缓存构建与解码时注意力模式对齐很重要。

#### 保留 token 预算消融。

启用块内稀疏时，两个基础模型都从更大的保留 token 预算中获益。把预算从 $B=256$ 增至 $B=512$ 提升了 Dream-v0-Base-7B 与 UltraLLaDA，支持我们选择一个适度的 top-$B$ 预算，以在每个选中块内保留有用的局部证据。

#### token 保留分数消融。

对 Dream-v0-Base-7B，双向 token 保留分数优于 query-to-chunk 分数，支持我们使用查询 token 与块 token 之间双向注意力来衡量 token 重要性的设计选择。总体而言，消融验证了我们实验中使用的主配置：块间稀疏选择一小组紧凑的相关块，而块内稀疏以固定 top-$B$ 预算保留最与查询相关的 token。

表 6：Dream-v0-Base-7B 在 LongBench MF-en 任务上、无块内稀疏的消融结果（完整测试集，$n=150$）。每个区块变化一个设计选择；阴影单元格表示被变化的参数。

| 变体 | top-$K$ | $C$ | 块 BOS | 块分数 | 伪标签数 | 去噪步 | KV 构建 | MF-en |
|---|---|---|---|---|---|---|---|---|
| *top-$K$ 消融* | | | | | | | | |
| top-$K=4$ | 4 | 1024 | on | pseudo-label | 4 | – | full-mask | 46.57 |
| top-$K=6$ | 6 | 1024 | on | pseudo-label | 4 | – | full-mask | 45.01 |
| *块大小消融* | | | | | | | | |
| chunk 1024 | 4 | 1024 | on | pseudo-label | 4 | – | full-mask | 41.52 |
| chunk 1900 | 4 | 1900 | on | pseudo-label | 4 | – | full-mask | 37.68 |
| chunk 512 | 4 | 512 | on | pseudo-label | 4 | – | full-mask | 33.14 |
| *块 BOS 消融（chunk-query KV）* | | | | | | | | |
| draft16 BOS on | 4 | 1024 | on | pseudo-label | 16 | – | chunk-query | 39.32 |
| draft16 BOS off | 4 | 1024 | off | pseudo-label | 16 | – | chunk-query | 40.81 |
| draft4 BOS on | 4 | 1024 | on | pseudo-label | 4 | – | chunk-query | 43.39 |
| draft4 BOS off | 4 | 1024 | off | pseudo-label | 4 | – | chunk-query | 42.73 |
| *块分数消融* | | | | | | | | |
| query-only | 4 | 1024 | on | self-info | 0 | – | full-mask | 46.65 |
| pseudo-2 | 4 | 1024 | on | pseudo-label | 2 | 1 | full-mask | 46.89 |
| pseudo-4 | 4 | 1024 | on | pseudo-label | 4 | 1 | full-mask | 46.57 |
| pseudo-8 | 4 | 1024 | on | pseudo-label | 8 | 1 | full-mask | 46.15 |
| pseudo-16 | 4 | 1024 | on | pseudo-label | 16 | 1 | full-mask | 45.99 |
| pseudo-32 | 4 | 1024 | on | pseudo-label | 32 | 1 | full-mask | 46.68 |
| *伪标签去噪步数消融（2 伪标签）* | | | | | | | | |
| 1 step | 4 | 1024 | on | pseudo-label | 2 | 1 | full-mask | 46.48 |
| 2 steps | 4 | 1024 | on | pseudo-label | 2 | 2 | full-mask | 46.89 |
| *伪标签去噪步数消融（4 伪标签）* | | | | | | | | |
| 2 steps | 4 | 1024 | on | pseudo-label | 4 | 2 | full-mask | 47.54 |
| 3 steps | 4 | 1024 | on | pseudo-label | 4 | 3 | full-mask | 46.41 |
| 4 steps | 4 | 1024 | on | pseudo-label | 4 | 4 | full-mask | 46.57 |
| *KV 缓存构建策略消融* | | | | | | | | |
| chunk-query KV | 4 | 1024 | on | pseudo-label | 4 | 2 | chunk-query | 41.52 |
| chunk-only KV | 4 | 1024 | on | pseudo-label | 4 | 2 | chunk-only | 34.13 |
| full-mask KV | 4 | 1024 | on | pseudo-label | 4 | 2 | full-mask | 46.57 |

表 7：Dream-v0-Base-7B 在 LongBench MF-en 任务上、带块内稀疏的消融结果（完整测试集，$n=150$）。每个区块变化一个设计选择；阴影单元格表示被变化的参数。

| 变体 | top-$K$ | $C$ | 块分数 | 伪标签数 | 去噪步 | KV 构建 | top-$B$ | token 分数 | MF-en |
|---|---|---|---|---|---|---|---|---|---|
| *top-$K$ 消融* | | | | | | | | | |
| top-$K=6$ | 6 | 1024 | pseudo-label | 4 | 2 | full-mask | 512 | query-to-chunk | 45.21 |
| top-$K=4$ | 4 | 1024 | pseudo-label | 4 | 2 | full-mask | 512 | query-to-chunk | 47.54 |
| top-$K=2$ | 2 | 1024 | pseudo-label | 4 | 2 | full-mask | 512 | query-to-chunk | 46.94 |
| *保留 token 预算消融* | | | | | | | | | |
| cap 256 | 4 | 1024 | pseudo-label | 4 | 2 | full-mask | 256 | query-to-chunk | 44.46 |
| cap 512 | 4 | 1024 | pseudo-label | 4 | 2 | full-mask | 512 | query-to-chunk | 47.54 |
| *token 保留分数消融* | | | | | | | | | |
| query-to-chunk | 4 | 1024 | pseudo-label | 4 | 2 | full-mask | 512 | query-to-chunk | 47.54 |
| bidirectional | 4 | 1024 | pseudo-label | 4 | 2 | full-mask | 512 | bidirectional | 47.96 |

表 8：UltraLLaDA 在 LongBench MF-en 任务上、无块内稀疏的消融结果（$o46$ 子集，$n=46$）。每个区块变化一个设计选择；阴影单元格表示被变化的参数。

| 变体 | top-$K$ | $C$ | 块 BOS | 块分数 | 伪标签数 | 去噪步 | KV 构建 | MF-en o46 |
|---|---|---|---|---|---|---|---|---|
| *top-$K$ 消融（$C=1024$）* | | | | | | | | |
| top-$K=2$ | 2 | 1024 | on | self-info | 0 | – | full-mask | 34.84 |
| top-$K=3$ | 3 | 1024 | on | self-info | 0 | – | full-mask | 29.08 |
| top-$K=4$ | 4 | 1024 | on | self-info | 0 | – | full-mask | 29.34 |
| top-$K=5$ | 5 | 1024 | on | self-info | 0 | – | full-mask | 29.19 |
| top-$K=6$ | 6 | 1024 | on | self-info | 0 | – | full-mask | 28.66 |
| top-$K=8$ | 8 | 1024 | on | self-info | 0 | – | full-mask | 26.29 |
| *块大小消融（top-$K=4$）* | | | | | | | | |
| chunk 512 | 4 | 512 | on | self-info | 0 | – | full-mask | 26.62 |
| chunk 1024 | 4 | 1024 | on | self-info | 0 | – | full-mask | 29.34 |
| chunk 2048 | 4 | 2048 | on | self-info | 0 | – | full-mask | 31.51 |
| chunk 4096 | 4 | 4096 | on | self-info | 0 | – | full-mask | 27.34 |
| *块 BOS 消融* | | | | | | | | |
| chunk BOS on | 4 | 1024 | on | self-info | 0 | – | full-mask | 29.34 |
| chunk BOS off | 4 | 1024 | off | self-info | 0 | – | full-mask | 28.06 |
| *块分数消融* | | | | | | | | |
| query-only | 2 | 1024 | on | self-info | 0 | – | full-mask | 34.84 |
| pseudo-1 | 2 | 1024 | on | pseudo-label | 1 | 1 | full-mask | 37.22 |
| pseudo-2 | 2 | 1024 | on | pseudo-label | 2 | 1 | full-mask | 37.17 |
| pseudo-4 | 2 | 1024 | on | pseudo-label | 4 | 1 | full-mask | 36.17 |
| pseudo-8 | 2 | 1024 | on | pseudo-label | 8 | 1 | full-mask | 36.39 |
| *伪标签去噪步数消融（2 伪标签）* | | | | | | | | |
| 1 step | 2 | 1024 | on | pseudo-label | 2 | 1 | full-mask | 37.17 |
| 2 steps | 2 | 1024 | on | pseudo-label | 2 | 2 | full-mask | 34.75 |
| *伪标签去噪步数消融（4 伪标签）* | | | | | | | | |
| 1 step | 2 | 1024 | on | pseudo-label | 4 | 1 | full-mask | 36.17 |
| 2 steps | 2 | 1024 | on | pseudo-label | 4 | 2 | full-mask | 33.53 |
| 3 steps | 2 | 1024 | on | pseudo-label | 4 | 3 | full-mask | 31.53 |
| 4 steps | 2 | 1024 | on | pseudo-label | 4 | 4 | full-mask | 33.07 |
| *伪标签去噪步数消融（8 伪标签）* | | | | | | | | |
| 1 step | 2 | 1024 | on | pseudo-label | 8 | 1 | full-mask | 36.39 |
| 2 steps | 2 | 1024 | on | pseudo-label | 8 | 2 | full-mask | 32.35 |

表 9：UltraLLaDA 在 LongBench MF-en 任务上、带块内稀疏的消融结果（$o46$ 子集，$n=46$）。每个区块变化一个设计选择；阴影单元格表示被变化的参数。

| 变体 | top-$K$ | $C$ | 块分数 | 伪标签数 | 去噪步 | KV 构建 | top-$B$ | token 分数 | MF-en o46 |
|---|---|---|---|---|---|---|---|---|---|
| *保留 token 预算消融* | | | | | | | | | |
| cap 256 | 8 | 1024 | self-info | 0 | – | full-mask | 256 | bidirectional | 26.01 |
| cap 512 | 8 | 1024 | self-info | 0 | – | full-mask | 512 | bidirectional | 28.75 |
| *带块内稀疏的 top-$K$ 消融* | | | | | | | | | |
| top-$K=4$ | 4 | 1024 | self-info | 0 | – | full-mask | 512 | bidirectional | 27.71 |
| top-$K=6$ | 6 | 1024 | self-info | 0 | – | full-mask | 512 | bidirectional | 27.62 |
| top-$K=8$ | 8 | 1024 | self-info | 0 | – | full-mask | 512 | bidirectional | 28.75 |

## 附录 D 预填充效率分析

图 10：Prefilling-dLLM 的延迟分解，分为预填充（块打分 + 缓存构建）与解码（扩散生成）。无论上下文长度如何，解码时间保持恒定（约 0.86s），而预填充随输入规模增长。

![参见图注](imgs/arxiv-2606-10537/efficiency_breakdown.svg)

#### 效率敏感性。

表 10 表明，加速随输出长度增加，因为固定的打分开销被更多去噪工作摊薄。更大的 batch 会降低相对加速，但 Prefilling-dLLM 在所测试的 batch 大小下仍显著更快。

表 10：32K 上下文下、不同输出长度与 batch 大小的端到端加速。输入前缀与打分配置固定。

| 输出长度 | 32 | 64 | 128 | 256 |
|---|---|---|---|---|
| 加速（$\times$） | 28.0 | 33.5 | 38.7 | 42.1 |

| batch 大小 | 1 | 2 | 4 | 8 |
|---|---|---|---|---|
| 加速（$\times$） | 28.0 | 28.6 | 22.8 | 19.4 |

为分离每个阶段的贡献，我们分别测量 Prefilling-dLLM 中**预填充**（块打分 + KV 缓存构建）与**解码**（扩散生成）的延迟。如图 10 所示，解码延迟在所有上下文长度下几乎恒定（约 0.86s），因为它始终在固定的压缩上下文（约 4K token）上操作。预填充成本随输入长度增长（8K 时 1.66s、16K 时 2.49s、32K 时 4.14s），因为块打分必须关注完整上下文。尽管如此，预填充是一次性成本，可在整个生成过程中摊薄；恒定的解码时间解释了为何 Prefilling-dLLM 的加速优势在更长上下文中进一步扩大。

[^1]: Jacob Austin, Daniel D Johnson, Jonathan Ho, Daniel Tarlow, and Rianne Van Den Berg. 2021. Structured denoising diffusion models in discrete state-spaces. *Advances in neural information processing systems*, 34:17981–17993.

[^2]: Yushi Bai, Xin Lv, Jiajie Zhang, Hongchang Lyu, Jiankai Tang, Zhidian Huang, Zhengxiao Du, Xiao Liu, Aohan Zeng, Lei Hou, and 1 others. 2024. Longbench: A bilingual, multitask benchmark for long context understanding. In *Proceedings of the 62nd annual meeting of the association for computational linguistics (volume 1: Long papers)*, pages 3119–3137.

[^3]: Tiwei Bie, Maosong Cao, Kun Chen, Lun Du, Mingliang Gong, Zhuochen Gong, Yanmei Gu, Jiaqi Hu, Zenan Huang, Zhenzhong Lan, Chengxi Li, Chongxuan Li, Jianguo Li, Zehuan Li, Huabin Liu, Lin Liu, Guoshan Lu, Xiaocheng Lu, Yuxin Ma, and 12 others. 2025. [Llada2.0: Scaling up diffusion language models to 100b](https://arxiv.org/abs/2512.15745). *Preprint*, arXiv:2512.15745.

[^4]: Tri Dao, Daniel Y. Fu, Stefano Ermon, Atri Rudra, and Christopher Ré. 2022. FlashAttention: Fast and memory-efficient exact attention with IO-awareness. In *Advances in Neural Information Processing Systems (NeurIPS)*.

[^5]: Juechu Dong, Boyuan Feng, Driss Guessous, Yanbo Liang, and Horace He. 2024. [Flex Attention: A programming model for generating optimized attention kernels](https://arxiv.org/abs/2412.05496). *arXiv preprint arXiv:2412.05496*.

[^6]: Shansan Gong, Shivam Agarwal, Yizhe Zhang, Jiacheng Ye, Lin Zheng, Mukai Li, Chenxin An, Peilin Zhao, Wei Bi, Jiawei Han, Hao Peng, and Lingpeng Kong. 2025. [Scaling diffusion language models via adaptation from autoregressive models](https://arxiv.org/abs/2410.17891). *Preprint*, arXiv:2410.17891.

[^7]: Shansan Gong, Mukai Li, Jiangtao Feng, Zhiyong Wu, and LingPeng Kong. 2022. Diffuseq: Sequence to sequence text generation with diffusion models. *arXiv preprint arXiv:2210.08933*.

[^8]: Guangxin He, Shen Nie, Fengqi Zhu, Yuankang Zhao, Tianyi Bai, Ran Yan, Jie Fu, Chongxuan Li, and Binhang Yuan. 2025. [Ultrallada: Scaling the context length to 128k for diffusion large language models](https://arxiv.org/abs/2510.10481). *Preprint*, arXiv:2510.10481.

[^9]: Zhengfu He, Tianxiang Sun, Qiong Tang, Kuanning Wang, Xuan-Jing Huang, and Xipeng Qiu. 2023. Diffusionbert: Improving generative masked language models with diffusion models. In *Proceedings of the 61st annual meeting of the association for computational linguistics (volume 1: Long papers)*, pages 4521–4534.

[^10]: Ke Hong, Lufang Chen, Zhong Wang, Xiuhong Li, Qiuli Mao, Jianping Ma, Chao Xiong, Guanyu Wu, Buhe Han, Guohao Dai, and 1 others. 2025. semi-pd: Towards efficient llm serving via phase-wise disaggregated computation and unified storage. *arXiv preprint arXiv:2504.19867*.

[^11]: Huiqiang Jiang, Yucheng Li, Chengruidong Zhang, Qianhui Wu, Xufang Luo, Surin Ahn, Zhenhua Han, Amir H Abdi, Dongsheng Li, Chin-Yew Lin, and 1 others. 2024. Minference 1.0: Accelerating pre-filling for long-context llms via dynamic sparse attention. *Advances in Neural Information Processing Systems*, 37:52481–52515.

[^12]: Yuchu Jiang, Yue Cai, Xiangzhong Luo, Jiale Fu, Jiarui Wang, Chonghan Liu, and Xu Yang. 2025. [d <sup>2</sup> cache: Accelerating diffusion-based llms via dual adaptive caching](https://arxiv.org/abs/2509.23094). *Preprint*, arXiv:2509.23094.

[^13]: G. Kamradt. 2023. Needle in a haystack - pressure testing llms. [https://github.com/gkamradt/LLMTest/_NeedleInAHaystack](https://github.com/gkamradt/LLMTest_NeedleInAHaystack).

[^14]: Xunhao Lai, Jianqiao Lu, Yao Luo, Yiyuan Ma, and Xun Zhou. 2025. Flexprefill: A context-aware sparse attention mechanism for efficient long-sequence inference. *arXiv preprint arXiv:2502.20766*.

[^15]: Xiang Li, John Thickstun, Ishaan Gulrajani, Percy S Liang, and Tatsunori B Hashimoto. 2022. Diffusion-lm improves controllable text generation. *Advances in neural information processing systems*, 35:4328–4343.

[^16]: Yuhong Li, Yingbing Huang, Bowen Yang, Bharat Venkitesh, Acyr Locatelli, Hanchen Ye, Tianle Cai, Patrick Lewis, and Deming Chen. 2024. Snapkv: Llm knows what you are looking for before generation. *Advances in Neural Information Processing Systems*, 37:22947–22970.

[^17]: Nelson F Liu, Kevin Lin, John Hewitt, Ashwin Paranjape, Michele Bevilacqua, Fabio Petroni, and Percy Liang. 2024. Lost in the middle: How language models use long contexts. *Transactions of the Association for Computational Linguistics*, 12:157–173.

[^18]: Xiaoran Liu, Yuerong Song, Zhigeng Liu, Zengfeng Huang, Qipeng Guo, Ziwei He, and Xipeng Qiu. 2025a. [Longllada: Unlocking long context capabilities in diffusion llms](https://arxiv.org/abs/2506.14429). *Preprint*, arXiv:2506.14429.

[^19]: Zhiyuan Liu, Yicun Yang, Yaojie Zhang, Junjie Chen, Chang Zou, Qingyuan Wei, Shaobo Wang, and Linfeng Zhang. 2025b. [dllm-cache: Accelerating diffusion large language models with adaptive caching](https://arxiv.org/abs/2506.06295). *Preprint*, arXiv:2506.06295.

[^20]: Xinyin Ma, Runpeng Yu, Gongfan Fang, and Xinchao Wang. 2026. dkv-cache: The cache for diffusion language models. *Advances in Neural Information Processing Systems*, 38:149009–149033.

[^21]: Quan Nguyen-Tri, Mukul Ranjan, and Zhiqiang Shen. 2025. [Attention is all you need for kv cache in diffusion llms](https://arxiv.org/abs/2510.14973). *Preprint*, arXiv:2510.14973.

[^22]: Shen Nie, Fengqi Zhu, Zebin You, Xiaolu Zhang, Jingyang Ou, Jun Hu, Jun Zhou, Yankai Lin, Ji-Rong Wen, and Chongxuan Li. 2025. [Large language diffusion models](https://arxiv.org/abs/2502.09992). *Preprint*, arXiv:2502.09992.

[^23]: Bowen Peng, Jeffrey Quesnelle, Honglu Fan, and Enrico Shao. 2023. Yarn: Efficient context window extension of large language models. *arXiv preprint arXiv:2309.00071*.

[^24]: Ruoyu Qin, Zheming Li, Weiran He, Jialei Cui, Heyi Tang, Feng Ren, Teng Ma, Shangming Cai, Yineng Zhang, Mingxing Zhang, and 1 others. 2026. Mooncake: A kvcache-centric disaggregated architecture for llm serving. *ACM Transactions on Storage*, 22(4):1–38.

[^25]: Markus N Rabe and Charles Staats. 2021. Self-attention does not need $o(n^{2})$ memory. *arXiv preprint arXiv:2112.05682*.

[^26]: Subham Sahoo, Marianne Arriola, Yair Schiff, Aaron Gokaslan, Edgar Marroquin, Justin Chiu, Alexander Rush, and Volodymyr Kuleshov. 2024. Simple and effective masked diffusion language models. *Advances in Neural Information Processing Systems*, 37:130136–130184.

[^27]: Yuerong Song, Xiaoran Liu, Ruixiao Li, Zhigeng Liu, Zengfeng Huang, Qipeng Guo, Ziwei He, and Xipeng Qiu. 2025. [Sparse-dllm: Accelerating diffusion llms with dynamic cache eviction](https://arxiv.org/abs/2508.02558). *Preprint*, arXiv:2508.02558.

[^28]: Xu Wang, Chenkai Xu, Yijie Jin, Jiachun Jin, Hao Zhang, and Zhijie Deng. 2025. [Diffusion llms can do faster-than-ar inference via discrete diffusion forcing](https://arxiv.org/abs/2508.09192). *Preprint*, arXiv:2508.09192.

[^29]: Zeqing Wang, Gongfan Fang, Xinyin Ma, Xingyi Yang, and Xinchao Wang. 2026. Sparsed: Sparse attention for diffusion language models. In *International Conference on Learning Representations*, volume 2026, pages 99320–99337.

[^30]: Chengyue Wu, Hao Zhang, Shuchen Xue, Shizhe Diao, Yonggan Fu, Zhijian Liu, Pavlo Molchanov, Ping Luo, Song Han, and Enze Xie. 2026. Fast-dllm v2: Efficient block-diffusion llm. In *International Conference on Learning Representations*, volume 2026, pages 128353–128370.

[^31]: Chengyue Wu, Hao Zhang, Shuchen Xue, Zhijian Liu, Shizhe Diao, Ligeng Zhu, Ping Luo, Song Han, and Enze Xie. 2025. [Fast-dllm: Training-free acceleration of diffusion llm by enabling kv cache and parallel decoding](https://arxiv.org/abs/2505.22618). *Preprint*, arXiv:2505.22618.

[^32]: Guangxuan Xiao, Yuandong Tian, Beidi Chen, Song Han, and Mike Lewis. 2024. [Efficient streaming language models with attention sinks](https://openreview.net/forum?id=NG7sS51zVF). In *International Conference on Learning Representations*.

[^33]: Ruyi Xu, Guangxuan Xiao, Haofeng Huang, Junxian Guo, and Song Han. 2025. Xattention: Block sparse attention with antidiagonal scoring. *arXiv preprint arXiv:2503.16428*.

[^34]: Jiacheng Ye, Zhihui Xie, Lin Zheng, Jiahui Gao, Zirui Wu, Xin Jiang, Zhenguo Li, and Lingpeng Kong. 2025a. [Dream 7b: Diffusion large language models](https://arxiv.org/abs/2508.15487). *Preprint*, arXiv:2508.15487.

[^35]: Zihao Ye, Lequn Chen, Ruihang Lai, Wuwei Lin, Yineng Zhang, Stephanie Wang, Tianqi Chen, Baris Kasikci, Vinod Grover, Arvind Krishnamurthy, and 1 others. 2025b. Flashinfer: Efficient and customizable attention engine for llm inference serving. *Proceedings of Machine Learning and Systems*, 7.

[^36]: Zebin You, Shen Nie, Xiaolu Zhang, Jun Hu, Jun Zhou, Zhiwu Lu, Ji-Rong Wen, and Chongxuan Li. 2025. Llada-v: Large language diffusion models with visual instruction tuning. *arXiv preprint arXiv:2505.16933*.

[^37]: Jingyang Yuan, Huazuo Gao, Damai Dai, Junyu Luo, Liang Zhao, Zhengyan Zhang, Zhenda Xie, Y. X. Wei, Lean Wang, Zhiping Xiao, Yuqing Wang, Chong Ruan, Ming Zhang, Wenfeng Liang, and Wangding Zeng. 2025. [Native sparse attention: Hardware-aligned and natively trainable sparse attention](https://arxiv.org/abs/2502.11089). *Preprint*, arXiv:2502.11089.

[^38]: Hengrui Zhang, Pratyush Patel, August Ning, and David Wentzlaff. 2025. Spad: Specialized prefill and decode hardware for disaggregated llm inference. *arXiv preprint arXiv:2510.08544*.

[^39]: Xinrong Zhang, Yingfa Chen, Shengding Hu, Zihang Xu, Junhao Chen, Moo Hao, Xu Han, Zhen Thai, Shuo Wang, Zhiyuan Liu, and 1 others. 2024. $\infty$ bench: Extending long context evaluation beyond 100k tokens. In *Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)*, pages 15262–15277.

[^40]: Zhenyu Zhang, Ying Sheng, Tianyi Zhou, Tianlong Chen, Lianmin Zheng, Ruisi Cai, Zhao Song, Yuandong Tian, Christopher Ré, Clark Barrett, and 1 others. 2023. H2o: Heavy-hitter oracle for efficient generative inference of large language models. *Advances in Neural Information Processing Systems*, 36:34661–34710.

[^41]: Yinmin Zhong, Shengyu Liu, Junda Chen, Jianbo Hu, Yibo Zhu, Xuanzhe Liu, Xin Jin, and Hao Zhang. 2024. $\{$ DistServe $\}$: Disaggregating prefill and decoding for goodput-optimized large language model serving. In *18th USENIX Symposium on Operating Systems Design and Implementation (OSDI 24)*, pages 193–210.

[^42]: Fengqi Zhu, Rongzhen Wang, Shen Nie, Xiaolu Zhang, Chunwei Wu, Jun Hu, Jun Zhou, Jianfei Chen, Yankai Lin, Ji-Rong Wen, and Chongxuan Li. 2025. [Llada 1.5: Variance-reduced preference optimization for large language diffusion models](https://arxiv.org/abs/2505.19223). *Preprint*, arXiv:2505.19223.
