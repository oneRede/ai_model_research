---
sourceTitle: "CAKE: Cascading and Adaptive KV Cache Eviction with Layer Preferences"
title: "CAKE：基于层级偏好的级联自适应KV缓存淘汰"
sourceUrl: "https://arxiv.org/html/2503.12491v2"
requestedUrl: "https://arxiv.org/html/2503.12491v2"
adapter: "generic"
capturedAt: "2026-08-30T06:49:08.581Z"
conversionMethod: "defuddle"
kind: "generic/article"
sourceLanguage: "en"
language: "zh-CN"
pipelineRunId: "2026-08-30-arxiv-2503-12491"
pipelineSource: "translate/2026-08-30-arxiv-2503-12491/works-ready/arxiv-2503-12491-translation.md"
---
# CAKE：基于层级偏好的级联自适应KV缓存淘汰

Ziran Qin Affiliation: Shanghai Jiao Tong University Affiliation: Ant Group    Yuchen Cao Affiliation: Ant Group    Mingbao Lin Affiliation: Independent Researcher    Wen Hu Affiliation: Ant Group    Shixuan Fan Affiliation: Ant Group    Ke Cheng Affiliation: Ant Group    Weiyao Lin, Jianguo Li Affiliation: Shanghai Jiao Tong University Affiliation: Ant Group

###### 摘要

大语言模型（LLMs）在处理长序列方面表现出色，推动了对键值（key-value, KV）缓存的需求。尽管最近在淘汰KV缓存方面的努力减轻了推理负担，但它们往往无法在具有不同注意力模式的层之间合理分配资源。本文介绍了级联自适应KV缓存淘汰（Cascading and Adaptive KV cache Eviction, CAKE），这是一种将KV缓存淘汰问题框定为"切蛋糕问题"（cake-slicing problem）的新方法。CAKE通过同时考虑注意力动态的空间和时间维度来评估层级偏好（layer-specific preferences），据此为各层分配合理的缓存大小，并以级联方式管理内存约束。这种方法能够从全局视角进行缓存分配，在保持内存预算的同时，自适应地在不同的注意力机制之间分配资源。CAKE还采用了一种新的淘汰指标，该指标考虑了token重要性随时间的变化，解决了现有方法忽略时间动态的局限性。在LongBench和NeedleBench上的综合实验表明，CAKE仅使用3.2%的KV缓存即可保持模型性能，并且在各种模型和内存约束下始终优于当前基线方法，特别是在低内存设置中。此外，在使用FlashAttention-2处理128K token的上下文时，与完整缓存相比，CAKE在解码延迟上实现了超过10倍的加速。我们的代码可在[https://github.com/antgroup/cakekv](https://github.com/antgroup/cakekv)获取。

<sup>†</sup> <sup>†</sup>

## 1 引言

大语言模型（LLMs）[^52] [^1] [^15] [^5] [^2]增强了长文本处理能力，提升了多轮对话[^10]、文档摘要[^50]、问答[^20]和信息检索[^28]方面的性能。GPT-4 [^1]、Claude 3.5 [^5]、LLaMA 3.1 [^15]和Mistral Large 2 [^2]等新模型已将token处理能力扩展到超过128K。上下文的扩展导致键值（KV）缓存大小的线性增长，从而在推理时造成更重的内存负担。[^36] [^3]通过在训练阶段合并键值头部分缓解了这一问题。然而，在不进行额外训练的情况下优化键值缓存对于在内存约束下高效推理长上下文至关重要，特别是在模型结构固定的典型部署场景中。

在推理过程中保持可管理的KV缓存大小的一种方法是移除一些KV对[^44] [^51] [^25]。其思路是根据某些规则消除不太重要的KV对。尽管最近的方法增强了用于移除的配对选择，但它们通常在各层之间分配均匀的缓存大小，忽略了层级特定的需求。这种方法可能会在内存约束下损害性能。最近的研究试图通过研究不同层中注意力的工作方式来改善这一点[^46] [^8]。这些依赖于先验观察的方法可能不适用于所有输入类型和模型。另一个思路是根据当前的注意力模式调整缓存大小[^41]。这可能有所帮助，但可能无法始终优化整体性能。

![Refer to caption](https://arxiv.org/html/2503.12491v2/pattern.png)

图1：注意力模式的空间（a, b）和时间（c, d）特征变化。我们提供了简化示例（左）和来自Mistral不同层的实际示例（右）以供说明。有关注意力动态的更详细分析和可视化，请参见附录J。

在固定内存预算下为不同层分配最优缓存大小类似于"切蛋糕"。这一挑战的关键在于评估每层对KV缓存的偏好程度，这体现在其注意力机制中。我们的研究深入探讨了这些机制，从空间和时间维度检查各层的表现。在空间上，注意力在token之间的分布在不同层之间可能存在显著差异。一些层可能广泛分散注意力，而另一些层则集中在特定token上，如图1(a)和图1(b)所示。在时间上，某些层中的注意力热点随时间变化，如图1(c)所示，而在其他层中，它们保持恒定，如图1(d)所示。注意力模式的可变性需要一种超越均匀分配[^51] [^29] [^34] [^25]（如图2(a)所示）或固定模式方法[^8]（如图2(b)所示）的动态内存分配方法。它们缺乏适应细微注意力动态的灵活性。为了提高缓存效率，需要一种综合策略，考虑每层的注意力模式和KV缓存偏好。此外，仅依赖静态空间注意力分数淘汰KV对的传统方法往往忽略了注意力的时间演化，错过了关于token相关性如何在不同上下文中变化的关键见解。

在本文中，我们介绍了级联自适应KV缓存淘汰（CAKE），通过利用提出的偏好优先自适应缓存分配策略以及创新的token淘汰策略来增强KV缓存淘汰。它是渐进式和动态的，采用了一种新指标来评估每层的缓存大小偏好，同时考虑空间注意力的分散度和时间注意力的变化，如图2(c)所示。为了从整体视角优化缓存分配，同时将峰值内存使用保持在期望限制内，CAKE进一步采用了级联内存管理方法。在预填充阶段，CAKE动态管理各层的内存预算，并在获得的偏好分数指导下调整KV缓存，无需为所有层存储所有KV缓存。对于token淘汰，考虑到现有方法的局限性，我们引入了一种淘汰指标，该指标考虑了持续重要性和注意力变异性，从而最大限度地减少淘汰对后续解码步骤的不利影响。使用LongBench和NeedleBench基准测试在各种LLM架构上进行了广泛的实验，涵盖了九个主要任务类别。结果表明，CAKE在这些基准测试的各种内存场景中表现优异。CAKE中的分配策略可以补充和增强现有的KV缓存淘汰方法，为改进的缓存管理提供了通用解决方案。此外，与完整缓存的FlashAttention-2实现相比，CAKE显著减少了内存消耗，同时提高了LLM吞吐量。

我们的贡献包括：（1）对注意力动态的分析揭示了空间分散度和时间变化，导出了缓存大小需求的层级特定指标。（2）基于层级偏好优化整体缓存分配的自适应缓存分配策略。（3）在预填充阶段动态调整KV缓存的级联缓存管理方法，在不牺牲淘汰性能的情况下实现了与均匀策略相当的内存使用效率。（4）考虑token持续重要性和变异性的新淘汰指标，增强了token淘汰性能。

![Refer to caption](https://arxiv.org/html/2503.12491v2/illustration.png)

图2：CAKE与现有缓存分配策略的对比图示。（a）均匀缓存分配[^44] [^51] [^25]；（b）固定形状缓存分配[^8] [^46]；（c）CAKE中使用的偏好优先自适应缓存分配。与（a）和（b）相比，CAKE根据层级偏好调整不同层之间的分配比例，在给定内存预算下适应各种上下文和模型。

## 2 背景与相关工作

KV缓存操作基础。我们回顾KV缓存的基础知识。我们关注单个注意力头，其特征为权重矩阵$\mathbf{W}_{Q},\mathbf{W}_{K},\mathbf{W}_{V}\in\mathbb{R}^{D\times D}$，其中$D$表示模型的隐藏维度。考虑提示嵌入$\mathbf{X}\in\mathbb{R}^{S\times D}$，其中$S$表示序列长度，注意力模块有两个阶段：提示预填充（prompt prefilling）和token解码（token decoding）。

提示预填充：查询、键和值状态最初计算如下：

$$
\mathbf{Q}=\mathbf{X}\mathbf{W}_{Q},\quad\mathbf{K}=\mathbf{X}\mathbf{W}_{K},\quad\mathbf{V}=\mathbf{X}\mathbf{W}_{V}.
$$

然后，注意力模块的输出确定为：

$$
\text{Attn}(\mathbf{Q},\mathbf{K},\mathbf{V})=\mathbf{A}\mathbf{V},
$$

其中注意力权重$\mathbf{A}=\text{Softmax}(\frac{\mathbf{Q}\mathbf{K}^{T}}{\sqrt{D}})\in\mathbb{R}^{S\times S}$。键值状态$\mathbf{K}$和$\mathbf{V}$随后存储在缓存中，建立KV缓存。

Token解码：KV缓存被使用和更新以生成新token。对于每个解码步骤$i$，设新token嵌入为$\mathbf{x}_{i}\in\mathbb{R}^{1\times D}$。为了避免重复的键值投影，KV缓存与新生成的KV对$\mathbf{x}_{i}\mathbf{W}_{K},\mathbf{x}_{i}\mathbf{W}_{V}\in\mathbb{R}^{1\times D}$连接，用于当前注意力计算并刷新KV缓存：

$$
\mathbf{K}=\text{Concat}(\mathbf{K},\mathbf{x}_{i}\mathbf{W}_{K}),\quad\mathbf{V}=\text{Concat}(\mathbf{V},\mathbf{x}_{i}\mathbf{W}_{V}).
$$

尽管KV缓存减轻了注意力机制的大量计算需求，但其随序列长度的线性增长对于极长的输入或输出序列构成了挑战。在有限的缓存预算内高效管理KV缓存仍然是一个艰巨的问题，特别是在需要更长上下文长度的场景中。

KV缓存淘汰。在模型推理期间进行KV缓存淘汰可以在不改变注意力机制的情况下提高计算效率。这种优化依赖于战略性缓存缩减技术。早期的KV缓存淘汰方法关注输入序列的特定部分。例如，StreamingLLM [^44]和LM-Infinite [^18]优先保留首尾token。然而，这种策略可能会忽略序列中间可能重要的token。认识到这一局限性，后续研究引入了更复杂的指标来过滤不必要的KV缓存条目，例如使用累积注意力分数[^51] [^29]、最后一个token注意力分数[^32]、平均注意力分数[^34]或聚类最近注意力分数[^25]。虽然这些方法为缓存淘汰提供了更细致的途径，但它们通常应用均匀分配策略，这可能无法最大化缓存利用率。最近的FastGen [^17]根据特殊标记选择保留哪些token，但它不限制总缓存大小。PyramidInfer [^46]和PyramidKV [^8]以金字塔形状分配预算，而D2O [^41]根据当前层的注意力密度调整缓存大小。虽然这些方法显示出前景，但它们通常依赖于跨所有层的预定义缓存分配策略，或仅基于局部层注意力，这并未完全捕捉注意力机制的复杂动态，并且缺乏对缓存层级偏好的全局视角。相比之下，我们的工作通过从综合和全局的角度考虑层级特定的缓存偏好来解决这些局限性。

![Refer to caption](https://arxiv.org/html/2503.12491v2/combineheatmap.png)

(a)

## 3 注意力动态的深入分析

最近的研究[^44] [^51]表明，在token解码期间只有少数KV缓存元素至关重要。在此基础上，我们的分析确定了两个关键的注意力特征：空间注意力分散度（spatial attention dispersion），显示一个token的注意力如何在其他token之间分布；以及时间注意力变化（temporal attention shift），追踪高度关注的token随时间的演变。

回顾一下注意力权重$\mathbf{A}$的一些基础知识。每个$\mathbf{A}[i,j]$显示第$i$个查询token对第$j$个键token的关注程度。我们从空间和时间两个维度分析矩阵，以探索仅解码器模型中的注意力动态。（1）空间分析：第$i$行$\mathbf{A}[i,:]$显示第$i$个token的注意力在一个步骤中如何在各token之间分布。检查$\mathbf{A}[i,:]$揭示了该步骤的注意力格局。这有助于揭示模型在每个生成步骤如何优先处理信息。（2）时间分析：第$j$列$\mathbf{A}[:,j]$显示对第$j$个token的注意力如何随步骤变化。$\mathbf{A}[:,j]$中的每一行代表一个时间步，显示第$j$个token不断演变的注意力。这个维度是追踪模型在序列生成过程中注意力转移的关键。

在本文中，我们通过$\mathbf{A}[i,:]$的熵来量化空间注意力分散度，定义为：

$$
\mathrm{H}(\mathbf{A})=-\sum_{i=0}^{S-1}\mathbf{A}[i,:]\log(\mathbf{A}[i,:])^{T},
$$

其中内积是在$\mathbf{A}$的每一行与其逐元素对数之间进行的。行在注意力分布均匀时显示较高值，在注意力集中时显示较低值。聚合这些值可以衡量每个token注意力分布的均匀程度。

相应地，时间注意力变化通过$\mathbf{A}[:,j]$的方差来表征，表示为：

$$
\mathrm{V}(\mathbf{A})=\sum_{j=0}^{S-1}\text{Var}(\mathbf{A}[:,j]),
$$

它计算$\mathbf{A}$每列的方差。较高的值表示注意力在位置之间的显著变化，而较低的值表示稳定的注意力。按列求和方差捕捉了注意力机制的时间动态。

我们使用LongBench数据集的长上下文样本[^6]分析多个LLM层的注意力动态。图3（上）显示了跨层的注意力分散度变化，图3（下）显示了注意力焦点的变化。结果显示，跨层、模型和上下文的注意力分散度和变化存在显著差异。尽管最近在KV缓存方面取得了进展[^44] [^51]，但我们的发现突出了LLM注意力的复杂性，表明需要量身定制的KV缓存管理策略来有效处理注意力的动态特性。

## 4 方法

### 4.1 偏好优先自适应分配

鉴于跨层、模型和上下文的注意力机制的可变性，均匀或固定模式的缓存分配策略被证明是低效的，特别是在有限的内存预算下。为了应对这些挑战，我们引入了偏好优先自适应分配策略。它考虑每层的独特特征，并从注意力模式的全局视角自适应分配缓存大小。我们为每层的KV缓存需求定义了一个偏好指标，同时考虑注意力的空间分散度和时间变化：

$$
\mathcal{P}={\mathcal{H}}^{\frac{1}{\tau_{1}}}\cdot{\mathcal{V}}^{\frac{1}{\tau_{2}}},\quad\mathcal{H}=\mathrm{H}(\mathbf{A}[-S_{w}:,:-S_{w}]),\quad\mathcal{V}=\mathrm{V}(\mathbf{A}[-S_{w}:,:-S_{w}]),
$$

其中$\mathcal{P}$是注意力层缓存大小的偏好分数。由于分散的注意力（高$\mathcal{H}$）需要保留更广泛的上下文，而频繁的变化（高$\mathcal{V}$）需要支持复杂的时间模式，具有高偏好分数$\mathcal{P}$的层从更大的KV缓存中受益更多以保持性能。考虑到注意力分散度和变化在不同模型和内存约束下的重要性各不相同，我们引入温度参数$\tau_{1}$和$\tau_{2}$来调整它们对$\mathcal{P}$的影响。我们关注$\mathbf{A}$的子矩阵$\mathbf{A}[-S_{w}:,:-S_{w}]$，表示大小为$S_{w}$的最近窗口。这种对预填充注意力权重最近窗口块的关注受到了最近研究[^25] [^46]的启发。这些研究表明，通过分析最近查询的注意力模式可以有效捕捉解码模式。

我们使用层级特定的偏好分数实施偏好优先自适应分配策略。这些分数动态调整以适应不同的模型和上下文，确保适应性。每层的缓存大小通过归一化偏好分数并相应分配总内存预算来设置。这产生了一个自适应缓存大小集合$\mathbf{B}=\{B_{l}\}_{l=0}^{L-1}$，计算如下：

$$
B_{l}=\frac{\mathcal{P}_{l}}{\sum_{k=0}^{L-1}\mathcal{P}_{k}}\cdot B_{\text{total}},
$$

其中$\mathcal{P}_{l}$是层$l$的偏好分数，$B_{\text{total}}$是总缓存预算。这种方法针对每层的独特特征和输入上下文优化缓存大小分配。

![Refer to caption](https://arxiv.org/html/2503.12491v2/management2.png)

(a) 三个阶段期间偏好引导的级联缓存管理算法图示。

### 4.2 偏好引导的级联缓存管理

我们的偏好优先自适应分配策略虽然是最优的，但最初需要跨所有层的预填充注意力权重的全面视图。这导致峰值内存使用为$\mathcal{O}(S\cdot L)$，可能超过缓存预算$B_{\text{total}}$。

为了克服这一点，我们进一步开发了偏好引导的级联缓存管理，如图4(b)所示。它在预填充期间动态维护缓存预算，有效地将峰值内存使用降低到目标值。算法1概述了我们的缓存管理过程，该过程将预填充过程划分为$L$个阶段，每个模型层一个阶段，并在偏好分数的指导下级联管理缓存内存。在每个阶段，当新层完成其预填充计算时，根据当前获得的偏好分数重新分配预算（算法1，第3-7行），并根据重新分配的预算在所有已处理的层之间更新KV缓存。

这种方法确保了在预填充阶段的恒定内存使用，同时保持与标准策略相当的缓存分布和淘汰结果。我们的算法得到以下理论结果的支持（命题1和定理1，证明见附录D）。

###### 命题1.

对于任何层$l\in[L]$，分配的预算大小从阶段$l$到$L-1$单调递减：

$$
B_{l}^{(m+1)}<B_{l}^{(m)},m\in[l,L-1],
$$

其中$B_{l}^{(m)}$是在阶段$m$为层$l$重新分配的缓存预算，基于当前获得的偏好分数$\mathcal{P}$计算：

$$
B_{l}^{(m)}=\frac{\mathcal{P}_{l}}{\sum_{k=0}^{m}\mathcal{P}_{k}}\cdot B_{\text{total}}.
$$

命题1保证了随着阶段的处理，分配给每层的缓存预算单调递减，确保KV缓存$\{\mathbf{K}_{l},\mathbf{V}_{l}\}^{(m+1)}$始终是前一阶段缓存$\{\mathbf{K}_{l},\mathbf{V}_{l}\}^{(m)}$的真子集，无论使用何种淘汰方法。

在呈现定理1之前，让我们定义一些与我们的算法相关的操作细节。给定指示向量$\mathbf{I}_{l}\in\mathbb{R}^{S}$，它测量层$l$的token重要性。我们淘汰指标的具体计算将在后续章节中详细说明。对于每个阶段$m\in[L]$，淘汰操作表示为$\text{EVICT}(\cdot)$，从当前缓存$\mathbf{K}_{l}^{(m)},\mathbf{V}_{l}^{(m)}\in\mathbb{R}^{B_{l}^{(m-1)}\times D}$中保留KV对$\mathbf{\hat{K}}_{l}^{(m)},\mathbf{\hat{V}}_{l}^{(m)}\in\mathbb{R}^{B_{l}^{(m)}\times D}$，对应于$\mathbf{I}_{l}^{(m)}\in\mathbb{R}^{B_{l}^{(m-1)}}$中得分最高的前$B_{l}^{(m)}$个位置。指示向量$\mathbf{I}_{l}^{(m)}$也更新为$\mathbf{\hat{I}}_{l}^{(m)}\in\mathbb{R}^{B_{l}^{(m)}}$，仅保留与保留位置对应的元素。更新后的缓存和指示器$\{\mathbf{\hat{K}}_{l},\mathbf{\hat{V}}_{l}\}^{(m)}$、$\mathbf{\hat{I}}_{l}^{(m)}$将作为下一阶段$m+1$进一步更新的基础$\{\mathbf{K}_{l},\mathbf{V}_{l}\}^{(m+1)}$和$\mathbf{I}_{l}^{(m+1)}$。

###### 定理1.

对于任何层$l\in[L]$，通过从阶段$l$到阶段$L-1$的级联淘汰获得的KV缓存$\{\mathbf{K}_{l},\mathbf{V}_{l}\}^{(L-1)}$等价于对完整KV缓存$\{\mathbf{K}_{l},\mathbf{V}_{l}\}\in\mathbb{R}^{S\times D}$应用一次淘汰操作并使用公式(7)中计算的缓存预算$B_{l}$的结果：

$$
\{\mathbf{K}_{l},\mathbf{V}_{l}\}^{(L-1)}=\text{EVICT}(\{\mathbf{K}_{l},\mathbf{V}_{l}\}^{(m)},{B_{l}^{(m)}},\mathbf{I}_{l}^{(m)})_{m=l}^{L-1}=\text{EVICT}(\{\mathbf{K}_{l},\mathbf{V}_{l}\},B_{l},\mathbf{I}_{l}).
$$

定理1表明，尽管采用级联操作，我们的偏好引导级联缓存管理实现了与常规偏好优先自适应分配策略等效的KV缓存淘汰结果。该方法在理论上与现有的KV淘汰技术兼容，这一主张将在第5.5节中得到实证验证。

### 4.3 注意力变化容忍的淘汰指标

当前的顶级淘汰指标，如累积或平均注意力分数[^51] [^29] [^34]，将token的注意力特征简化为单一值，有效识别重要token。然而，这种方法可能会忽略重要性波动的token，因为它未能捕捉变化注意力的动态。这可能导致过早从缓存中淘汰token，影响模型未来检索相关信息的能力。

我们提出了一种容忍注意力变化的稳健淘汰策略。我们使用考虑持续重要性和注意力变异性的多方面指标。对于层$l$，计算淘汰指标$\mathbf{I}_{l}\in\mathbb{R}^{S}$，其中每个元素$\mathbf{I}_{l}[n]$表示token $n$的重要性，计算为：

$$
\mathbf{I}_{l}[n]=\begin{cases}\text{Mean}(\mathbf{A}_{l}[-S_{w}:,n])+\gamma\cdot\text{Var}(\mathbf{A}_{l}[-S_{w}:,n]),&\text{if}\quad n<S-S_{w},\\
\Omega,&\text{otherwise},\end{cases}
$$

其中$\text{Mean}(\cdot)$和$\text{Var}(\cdot)$分别测量持续重要性和注意力变异性，$\gamma$调整它们的影响。受最近研究[^25] [^46]的启发，我们为最近的$W$个token分配一个任意大的值$\Omega$以确保其保留。此外，池化层对$\mathbf{I}_{l}[:S-S_{w}]$进行聚类以维护上下文并防止信息碎片化。

然后执行淘汰操作$\text{EVICT}(\{\mathbf{K}_{l},\mathbf{V}_{l}\},B_{l},\mathbf{I}_{l})$，保留对应于$\mathbf{I}_{l}$中前$B_{l}$个分数的KV对$\{\hat{\mathbf{K}}_{l},\hat{\mathbf{V}}_{l}\}$：

$$
\hat{\mathbf{K}}_{l}=\mathbf{K}_{l}[\mathbf{D}_{l},:],\quad\hat{\mathbf{V}}_{l}=\mathbf{V}_{l}[\mathbf{D}_{l},:],\quad\mathbf{D}_{l}=\text{TopK}(\mathbf{I}_{l},B_{l}),
$$

其中TopK选择$\mathbf{I}_{l}$中前$B_{l}$个分数的索引$\mathbf{D}_{l}\in\mathbb{R}^{B_{l}}$。

## 5 实验

### 5.1 实验设置

骨干大语言模型。我们的实验涉及五个主要的开源大语言模型（70亿至700亿参数），能够处理4k至128k token的上下文。这些模型具有两种代表性的注意力结构：(1) 多头注意力：包括 Llama2-Chat [^40] 和 Gemma-Instruct [^38]。(2) 分组查询注意力：包括 Llama3-Instruct [^15]、Mistral-v0.3 [^19] 和 Qwen2.5-Instruct [^39]。

基线方法。我们将 CAKE 的性能与五种基线方法进行对比：(1) 均匀分配：StreamingLLM [^44] 平衡初始和近期 token，H2O [^51] 使用累积注意力，TOVA [^32] 采用最后 token 注意力，SnapKV [^25] 对近期注意力进行聚类。(2) 非均匀分配：PyramidKV [^8] 采用固定金字塔形分配策略，并使用 SnapKV 的淘汰指标。

评估任务。为了评估 CAKE 在不同内存预算下的性能，我们使用两个精心设计的基准测试：(1) LongBench [^6]：专注于长上下文理解，涵盖六个类别的16个数据集：单/多文档问答、摘要、少样本学习、合成任务和代码补全。(2) NeedleBench [^24]：通过三个子任务测试复杂上下文中的检索和推理：单针检索、多针检索和多针推理。

实现细节。CAKE 与基线方法在不同的总内存预算（从 $64L$ 到 $2048L$）下进行比较。对于均匀分配，每层具有固定的KV缓存大小。PyramidKV 和 CAKE 等非均匀方法在保持总内存不变的情况下，各层的缓存大小有所不同。在预填充和解码过程中都会淘汰 token 以维持内存使用。实验在 NVIDIA A100 80GB GPU 上运行。具体细节请参见附录 C。

图5：LongBench 16个数据集在不同缓存预算下的平均分数。

表1：LongBench 16个数据集的性能比较。最佳结果以粗体显示，次佳结果带下划线。

<table><tbody><tr><td rowspan="2">Method</td><td colspan="3">Single-Document QA</td><td colspan="3">Multi-Document QA</td><td colspan="3">Summarization</td><td colspan="3">Few-shot Learning</td><td colspan="2">Synthetic</td><td colspan="2">Code</td><td rowspan="2">Avg.</td></tr><tr><td><p></p><p>NrtvQA</p><p></p></td><td><p></p><p>Qasper</p><p></p></td><td><p></p><p>MF-en</p><p></p></td><td><p></p><p>HotpotQA</p><p></p></td><td><p></p><p>2WikiMQA</p><p></p></td><td><p></p><p>Musique</p><p></p></td><td><p></p><p>GovReport</p><p></p></td><td><p></p><p>QMSum</p><p></p></td><td><p></p><p>MultiNews</p><p></p></td><td><p></p><p>TREC</p><p></p></td><td><p></p><p>TriviaQA</p><p></p></td><td><p></p><p>SAMSum</p><p></p></td><td><p></p><p>PCount</p><p></p></td><td><p></p><p>PR-en</p><p></p></td><td><p></p><p>Lcc</p><p></p></td><td><p></p><p>RB-P</p><p></p></td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>13.57</td><td>13.33</td><td>22.39</td><td>20.16</td><td>17.12</td><td>6.38</td><td>16.72</td><td>19.58</td><td>15.37</td><td>31.50</td><td>74.84</td><td>33.00</td><td>1.67</td><td>4.00</td><td>43.21</td><td>40.45</td><td>23.33</td></tr><tr><td>H2O</td><td>14.56</td><td>14.59</td><td>26.52</td><td>20.05</td><td>28.73</td><td>5.00</td><td>16.20</td><td>20.30</td><td>20.34</td><td>38.00</td><td>72.75</td><td>37.10</td><td>2.33</td><td>3.50</td><td>49.68</td><td>47.37</td><td>26.06</td></tr><tr><td>TOVA</td><td>13.56</td><td>15.46</td><td>20.28</td><td>22.22</td><td>25.01</td><td>4.79</td><td>15.72</td><td>19.11</td><td>15.58</td><td>42.50</td><td>79.58</td><td>37.06</td><td>3.45</td><td>4.61</td><td>46.34</td><td>39.70</td><td>25.31</td></tr><tr><td>SnapKV</td><td>13.70</td><td>16.27</td><td>32.52</td><td>22.76</td><td>28.59</td><td>7.56</td><td>18.87</td><td>19.96</td><td>20.05</td><td>43.50</td><td>79.90</td><td>36.74</td><td>2.79</td><td>7.00</td><td>51.86</td><td>47.41</td><td>28.09</td></tr><tr><td>PyramidKV</td><td>13.45</td><td>16.61</td><td>31.21</td><td>23.74</td><td>28.43</td><td>6.89</td><td>18.88</td><td>20.56</td><td>19.81</td><td>44.50</td><td>80.32</td><td>37.82</td><td>2.29</td><td>8.00</td><td>51.19</td><td>47.56</td><td>28.20</td></tr><tr><td>CAKE</td><td>15.15</td><td>16.38</td><td>32.17</td><td>25.25</td><td>31.09</td><td>7.00</td><td>19.47</td><td>21.07</td><td>20.36</td><td>48.50</td><td>80.66</td><td>37.77</td><td>4.42</td><td>9.00</td><td>51.48</td><td>48.90</td><td>29.29</td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>13.73</td><td>16.75</td><td>26.28</td><td>25.97</td><td>25.67</td><td>5.87</td><td>22.21</td><td>19.27</td><td>24.07</td><td>61.00</td><td>80.88</td><td>40.90</td><td>2.28</td><td>1.00</td><td>56.71</td><td>48.79</td><td>29.46</td></tr><tr><td>H2O</td><td>16.58</td><td>17.67</td><td>32.04</td><td>26.01</td><td>28.73</td><td>7.81</td><td>22.87</td><td>20.99</td><td>25.05</td><td>60.00</td><td>83.02</td><td>40.06</td><td>2.90</td><td>3.50</td><td>57.57</td><td>52.02</td><td>31.05</td></tr><tr><td>TOVA</td><td>15.00</td><td>17.32</td><td>29.57</td><td>27.48</td><td>31.71</td><td>7.04</td><td>21.86</td><td>20.54</td><td>24.78</td><td>63.50</td><td>83.35</td><td>41.78</td><td>2.63</td><td>8.00</td><td>56.69</td><td>52.11</td><td>31.46</td></tr><tr><td>SnapKV</td><td>18.05</td><td>19.73</td><td>38.07</td><td>27.57</td><td>30.86</td><td>8.41</td><td>23.41</td><td>20.79</td><td>25.22</td><td>63.50</td><td>82.13</td><td>40.98</td><td>3.33</td><td>7.50</td><td>58.20</td><td>52.23</td><td>32.50</td></tr><tr><td>PyramidKV</td><td>17.94</td><td>20.68</td><td>38.85</td><td>27.25</td><td>29.99</td><td>7.91</td><td>23.17</td><td>21.55</td><td>25.45</td><td>63.50</td><td>82.97</td><td>40.79</td><td>3.57</td><td>7.50</td><td>57.72</td><td>51.93</td><td>32.55</td></tr><tr><td>CAKE</td><td>18.35</td><td>20.93</td><td>38.49</td><td>27.99</td><td>31.15</td><td>8.59</td><td>24.29</td><td>21.06</td><td>25.40</td><td>63.50</td><td>83.33</td><td>41.30</td><td>3.11</td><td>9.50</td><td>57.82</td><td>52.93</td><td>32.98</td></tr><tr><td colspan="18">Llama3.1-8B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>23.01</td><td>22.50</td><td>31.00</td><td>46.79</td><td>40.52</td><td>24.76</td><td>18.38</td><td>20.89</td><td>16.96</td><td>40.50</td><td>86.00</td><td>38.55</td><td>7.00</td><td>99.50</td><td>57.06</td><td>47.16</td><td>38.79</td></tr><tr><td>H2O</td><td>26.18</td><td>24.83</td><td>44.08</td><td>51.33</td><td>43.29</td><td>27.78</td><td>20.79</td><td>22.36</td><td>20.69</td><td>41.50</td><td>89.88</td><td>40.94</td><td>6.20</td><td>99.00</td><td>58.12</td><td>49.82</td><td>41.67</td></tr><tr><td>TOVA</td><td>29.44</td><td>27.03</td><td>45.20</td><td>54.15</td><td>44.87</td><td>28.87</td><td>22.21</td><td>20.54</td><td>20.52</td><td>53.50</td><td>92.27</td><td>40.99</td><td>6.17</td><td>99.50</td><td>51.14</td><td>43.15</td><td>42.47</td></tr><tr><td>SnapKV</td><td>26.40</td><td>27.67</td><td>47.83</td><td>53.40</td><td>44.20</td><td>28.68</td><td>20.56</td><td>23.11</td><td>20.13</td><td>45.50</td><td>89.36</td><td>39.98</td><td>6.33</td><td>99.00</td><td>57.69</td><td>50.69</td><td>42.53</td></tr><tr><td>PyramidKV</td><td>25.57</td><td>27.40</td><td>46.36</td><td>53.14</td><td>44.51</td><td>27.16</td><td>20.74</td><td>22.26</td><td>19.90</td><td>45.50</td><td>87.06</td><td>40.13</td><td>6.50</td><td>99.50</td><td>56.98</td><td>48.26</td><td>41.94</td></tr><tr><td>CAKE</td><td>27.41</td><td>32.01</td><td>49.58</td><td>52.99</td><td>45.76</td><td>28.32</td><td>21.85</td><td>23.15</td><td>21.56</td><td>47.50</td><td>89.61</td><td>40.90</td><td>6.33</td><td>99.50</td><td>57.92</td><td>49.83</td><td>43.39</td></tr><tr><td colspan="18">Llama3.1-8B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>26.64</td><td>30.77</td><td>35.59</td><td>47.31</td><td>42.03</td><td>24.17</td><td>25.81</td><td>21.31</td><td>25.66</td><td>63.50</td><td>88.84</td><td>42.76</td><td>6.50</td><td>88.00</td><td>61.36</td><td>53.47</td><td>42.73</td></tr><tr><td>H2O</td><td>29.57</td><td>36.15</td><td>45.94</td><td>54.43</td><td>44.81</td><td>29.04</td><td>27.64</td><td>23.31</td><td>26.47</td><td>62.00</td><td>91.83</td><td>43.14</td><td>6.36</td><td>99.00</td><td>62.74</td><td>55.39</td><td>46.11</td></tr><tr><td>TOVA</td><td>30.66</td><td>40.95</td><td>51.09</td><td>54.58</td><td>46.51</td><td>30.62</td><td>28.12</td><td>23.61</td><td>26.24</td><td>68.00</td><td>91.49</td><td>43.80</td><td>5.92</td><td>99.50</td><td>60.73</td><td>52.64</td><td>47.15</td></tr><tr><td>SnapKV</td><td>30.95</td><td>44.74</td><td>52.58</td><td>55.09</td><td>46.83</td><td>30.37</td><td>27.87</td><td>24.57</td><td>25.99</td><td>68.00</td><td>92.03</td><td>42.60</td><td>6.50</td><td>99.50</td><td>63.00</td><td>56.50</td><td>47.95</td></tr><tr><td>PyramidKV</td><td>30.54</td><td>43.64</td><td>52.73</td><td>55.29</td><td>46.29</td><td>31.28</td><td>27.53</td><td>24.50</td><td>26.00</td><td>68.00</td><td>92.09</td><td>41.75</td><td>6.05</td><td>99.50</td><td>62.35</td><td>55.44</td><td>47.69</td></tr><tr><td>CAKE</td><td>30.88</td><td>44.95</td><td>52.38</td><td>55.49</td><td>46.99</td><td>30.82</td><td>28.68</td><td>24.91</td><td>26.39</td><td>69.00</td><td>91.94</td><td>42.60</td><td>6.00</td><td>99.50</td><td>62.65</td><td>56.89</td><td>48.13</td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>16.91</td><td>21.51</td><td>24.85</td><td>34.14</td><td>26.99</td><td>16.64</td><td>15.67</td><td>18.61</td><td>14.40</td><td>43.50</td><td>83.26</td><td>37.00</td><td>0.00</td><td>23.00</td><td>41.63</td><td>42.12</td><td>28.76</td></tr><tr><td>H2O</td><td>21.25</td><td>26.66</td><td>35.13</td><td>38.82</td><td>29.80</td><td>18.88</td><td>21.00</td><td>19.50</td><td>18.63</td><td>41.00</td><td>87.64</td><td>38.25</td><td>1.50</td><td>67.00</td><td>44.35</td><td>47.29</td><td>34.79</td></tr><tr><td>TOVA</td><td>22.47</td><td>24.26</td><td>37.22</td><td>42.26</td><td>28.85</td><td>19.97</td><td>19.40</td><td>18.70</td><td>17.86</td><td>63.00</td><td>88.98</td><td>37.71</td><td>0.50</td><td>56.50</td><td>37.42</td><td>37.22</td><td>34.52</td></tr><tr><td>SnapKV</td><td>21.02</td><td>27.26</td><td>41.25</td><td>45.15</td><td>29.23</td><td>22.75</td><td>20.47</td><td>20.17</td><td>17.75</td><td>42.50</td><td>87.28</td><td>38.01</td><td>0.50</td><td>69.50</td><td>44.48</td><td>45.69</td><td>35.81</td></tr><tr><td>PyramidKV</td><td>21.73</td><td>26.60</td><td>41.46</td><td>43.20</td><td>29.32</td><td>21.47</td><td>20.23</td><td>19.82</td><td>17.46</td><td>40.00</td><td>87.64</td><td>37.11</td><td>1.05</td><td>69.00</td><td>42.55</td><td>42.98</td><td>35.14</td></tr><tr><td>CAKE</td><td>22.31</td><td>29.15</td><td>43.51</td><td>44.51</td><td>30.36</td><td>22.85</td><td>21.56</td><td>20.47</td><td>18.96</td><td>47.00</td><td>88.60</td><td>39.36</td><td>1.00</td><td>76.50</td><td>44.96</td><td>46.19</td><td>37.33</td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>20.96</td><td>28.05</td><td>30.03</td><td>37.06</td><td>27.56</td><td>16.03</td><td>24.03</td><td>19.07</td><td>22.79</td><td>67.00</td><td>87.61</td><td>40.96</td><td>1.50</td><td>21.50</td><td>48.05</td><td>48.87</td><td>33.82</td></tr><tr><td>H2O</td><td>23.78</td><td>31.63</td><td>41.31</td><td>43.24</td><td>31.07</td><td>20.43</td><td>26.74</td><td>20.41</td><td>23.93</td><td>67.50</td><td>88.84</td><td>42.62</td><td>1.50</td><td>72.00</td><td>50.60</td><td>49.87</td><td>39.72</td></tr><tr><td>TOVA</td><td>26.97</td><td>34.51</td><td>45.58</td><td>44.32</td><td>32.58</td><td>22.83</td><td>26.91</td><td>20.75</td><td>23.49</td><td>75.00</td><td>88.66</td><td>43.17</td><td>1.00</td><td>91.00</td><td>47.51</td><td>47.06</td><td>41.96</td></tr><tr><td>SnapKV</td><td>26.63</td><td>35.78</td><td>48.11</td><td>45.75</td><td>32.20</td><td>23.37</td><td>26.71</td><td>21.84</td><td>23.18</td><td>70.50</td><td>88.61</td><td>41.37</td><td>0.50</td><td>88.00</td><td>50.60</td><td>51.79</td><td>42.18</td></tr><tr><td>PyramidKV</td><td>25.51</td><td>36.02</td><td>47.72</td><td>44.74</td><td>33.16</td><td>23.91</td><td>26.55</td><td>21.83</td><td>23.27</td><td>70.50</td><td>88.41</td><td>40.94</td><td>1.00</td><td>87.00</td><td>50.17</td><td>50.93</td><td>41.98</td></tr><tr><td>CAKE</td><td>26.09</td><td>36.34</td><td>48.11</td><td>45.97</td><td>32.39</td><td>23.49</td><td>27.56</td><td>21.45</td><td>24.03</td><td>72.50</td><td>88.61</td><td>42.71</td><td>0.00</td><td>91.50</td><td>51.06</td><td>51.25</td><td>42.69</td></tr></tbody></table>

### 5.2 在 LongBench 数据集上的评估

我们在16个数据集上对 CAKE 与其他方法进行基准测试。图5展示了三个模型在不同内存约束下各种方法的性能。SnapKV 通过使用观察窗口进行内存保留，超越了 StreamingLLM 和 H2O 等传统方法。TOVA 仅依赖最后一个 token，由于忽略了更广泛的上下文而表现不佳。尽管与 SnapKV 相似，PyramidKV 在许多场景中表现不佳，可能是由于其适应性有限。然而，CAKE 通过根据每层的具体需求动态分配内存而优于其他方法，特别是在内存紧张的条件下。值得注意的是，CAKE 仅使用小的缓存预算（$B_{\text{total}}>512L$）就实现了与完整缓存模型相当的性能。

详细分析请参见表1，展示了两种内存场景下的结果：低内存设置（$B_{\text{total}}=128L$）和高内存设置（$B_{\text{total}}=1024L$）。不同约束下的完整结果详见附录 F.1。CAKE 在各种任务中始终位列顶尖或与之接近。在 Llama2 模型的低内存场景中，CAKE 在所有数据集上领先或排名第二。CAKE 的自适应分配策略和稳健的淘汰指标始终展现出卓越且平衡的性能，其泛化能力能够很好地扩展到不同模型规模的各种模型架构。我们在另外两种架构 Qwen2.5 和 Gemma 以及更大的模型（130亿至700亿参数）上进行了评估，结果见附录 F.2 和 F.3。

图6：NeedleBench 32K 的性能比较。

### 5.3 在 NeedleBench 数据集上的评估

我们还使用 NeedleBench 数据集在检索和推理任务上测试 CAKE，结果如图6所示。与 LongBench 结果一致，CAKE 展现出卓越的整体性能。CAKE 仅使用3.2%的缓存大小，就保持了模型处理32K token长上下文的能力，甚至在单针检索任务中超越了完整缓存。这表明剪枝特定缓存信息可能消除冗余细节，使生成能够专注于最显著的方面并提升整体效能。值得注意的是，CAKE 在更类似真实世界场景的复杂任务中优于现有方法，特别是在多针检索方面。这可归因于 CAKE 的设计，它平衡了长期重要性和短期相关性，保持了更全面和平衡的上下文信息表示，同时避免过早丢弃对后续复杂检索可能至关重要的信息。有关实验结果的更深入检查，包括详细统计和额外的可视化图表，请参阅附录 G。

### 5.4 内存和吞吐量评估

我们通过分析使用 FlashAttention-2 [^13] 实现的 Mistral-7B-Instruct-v0.3 上的峰值内存使用和解码延迟，评估我们方法在减少内存消耗和提高大语言模型推理时间效率方面的有效性。我们的比较包括完整缓存和三种 KV 缓存淘汰方法，所有方法都设置为 $B_{\text{total}}=1024L$：SnapKV（均匀分配策略）、PyramidKV（固定模式分配策略）和我们提出的 CAKE 方法。

峰值内存使用。如图8左侧面板所示，CAKE 展现出显著的内存节省能力，与其他 KV 缓存淘汰方法（如均匀分配（SnapKV）和固定模式非均匀分配（PyramidKV））相当。所有这些方法都维持固定大小的 KV 缓存。与完整缓存实现相比，CAKE 在128K上下文长度下实现了约48.63%的峰值内存使用显著降低。

吞吐量分析。关于解码延迟，图8右侧面板显示均匀和非均匀淘汰方法都表现出相当的推理性能。随着输入长度增加，完整缓存方法的解码延迟由于不断升级的计算需求和 I/O 延迟瓶颈而显著增长。相比之下，CAKE 通过保留固定数量的 KV 缓存保持相对稳定的解码速度，与完整缓存相比延迟显著降低，特别是对于较长序列。值得注意的是，CAKE 展现出卓越的效率，在处理128K上下文长度的序列时，解码延迟相比完整缓存方法实现了超过10倍的加速。

### 5.5 与现有 KV 淘汰方法的兼容性

我们的偏好优先自适应分配策略与现有淘汰指标展现出强大的兼容性。我们使用两种代表性方法评估其性能：H2O（作为经典指标）和 SnapKV（代表新的先进指标）。实验在 LongBench 数据集上使用 Llama2-7B-Chat 进行，$B_{\text{total}}$ 为 $128L$ 和 $512L$。我们报告六个任务的平均性能。如图8所示，与原始的均匀缓存分配相比，配备我们分配策略的方法在几乎所有任务上都持续提升性能。重要的是，它们实现了显著的整体性能提升。这种在不同淘汰方法和任务上的全面改进展示了我们分配方法的多功能性和有效性。它强调了我们策略作为优化 KV 缓存淘汰的通用框架的潜力，增强了各种现有方法。

图7：A100 80GB 上的峰值内存使用和解码延迟。

图8：采用或不采用偏好优先缓存分配策略的方法性能，缩写为"P2A"。

表2：不同分配策略的性能比较。"P2A"表示我们的偏好优先自适应分配。

| 策略 | 平均值 |
| --- | --- |
| 均匀 | 28.36 |
| 金字塔 | 28.69 |
| 随机 | 28.3 $\pm$ 0.2 |
| P2A | 29.29 |

表3：不同淘汰指标的性能比较。

| 指标 | 平均值 |
| --- | --- |
| 均值 | 28.82 |
| 方差 | 28.68 |
| 均值 $\cdot$ 方差 | 28.6 |
| 均值 $+$ 方差 | 29.29 |

### 5.6 消融研究

在本节中，我们在 LongBench 上进行了一系列消融研究，以评估我们提出的分配策略和淘汰指标的有效性。我们使用 Llama2-7B-Chat，缓存预算 $B_{\text{total}}=128L$ 作为默认设置。附录 I 中提供了额外的消融研究。

提出的分配策略的有效性。为了评估我们的偏好优先自适应分配策略，我们将其与各种缓存分配策略进行比较，包括均匀、金字塔形和随机分配。如表2所示，金字塔形分配策略在本案例中表现优于均匀分配策略。然而，正如我们在之前的实验部分验证的那样，它在许多场景中可能无效。值得注意的是，随机方法在某些情况下甚至优于均匀策略。这表明均匀分布的保守分配策略未能充分利用有限的内存预算。我们的分配策略始终优于所有基线方法，因为我们的方法通过在空间和时间上捕获复杂的层级特定注意力模式，全面衡量 KV 缓存偏好。

提出的淘汰指标的有效性。我们进一步研究有效的淘汰指标，以识别保持模型性能最关键的 token。我们比较淘汰指标的不同度量：仅均值、仅方差，以及均值和方差的组合（乘法和加法）。表3中的结果表明，与仅方差相比，通过均值注意力选择的 token 更有利于维持性能。虽然均值和方差的乘法组合略逊于单个度量，但加法组合总体上实现了最佳性能。根据我们的分析，使用均值注意力有效地捕获具有长期重要性的 token，确保保留持续相关的信息。另一方面，纳入方差有助于识别变化最显著的位置，从而有助于维持注意力分布。加法组合最优地平衡了这两个方面，从而做出更明智的淘汰决策。

## 6 结论

在本文中，我们提出了级联自适应 KV 缓存淘汰（CAKE），这是一种优化大语言模型 KV 缓存淘汰的新方法。CAKE 通过利用层级特定注意力模式的全局视图动态分配缓存大小，使用由层级偏好引导的级联缓存管理。此外，CAKE 引入了一种新的淘汰指标，该指标考虑了 token 重要性的长期影响和时间变化，从而允许更明智的 token 选择。在 LongBench 和 NeedleBench 基准测试上的实验突显了 CAKE 在不同模型和内存约束下的卓越性能，特别是在低内存场景中。我们的方法增强了大语言模型在长上下文任务上的性能和推理效率。

## 致谢

本文得到蚂蚁集团通过 CCF-蚂蚁研究基金和国家自然科学基金（编号62325109、U21B2013）的部分支持。

## 参考文献

## 附录 A 其他相关工作

**高效注意力机制**。为了应对注意力层的高时间和空间需求，已有众多策略被提出。这些策略包括：低秩技术，将原始注意力机制转换为具有线性或近线性复杂度的形式 [^12] [^42] [^22] [^4]；稀疏注意力，将注意力限制在特定的、预先确定的或自适应学习的模式上 [^11] [^23] [^35]；以及将两者整合以提供更全面的解决方案 [^7] [^49] [^9] [^33]。另一类方法专注于最小化 KV 缓存大小。这通过重新设计多头注意力的架构或创新 KV 缓存的更新过程来实现。多查询注意力（Multi-Query Attention, MQA）[^36] 和分组查询注意力（Group-Query Attention, GQA）[^3] 通过共享 KV 对来减少 KV 头的数量。多头潜在注意力（Multi-head Latent Attention, MLA）[^26] 通过将键和值压缩为潜在向量来进一步提升效率，而 YOCO [^37] 则采用交叉注意力来循环利用共享的 KV 缓存。动态内存压缩（Dynamic Memory Compression, DMC）[^31] 在训练过程中动态整合 KV 缓存，从而优化资源利用率。

**正交的 KV 缓存压缩方法**。除了 KV 缓存的淘汰之外，还有许多策略被研究用于缓存压缩。具体而言，量化方法 [^30] [^48] [^21] 已被应用于将 KV 缓存压缩为更低比特宽度的格式。此外，还探索了将 KV 缓存淘汰与量化 [^47]、剪枝 [^45]、低秩分解 [^14] 或缓存合并 [^27] [^41] 相结合的方法，以实现更紧凑的缓存形式，同时保留部分被丢弃的数据。另外，还有一些工作致力于将被淘汰的 KV 缓存转移到辅助内存资源中，以便在计算中潜在地重新部署 [^43] [^16]。需要特别指出的是，这些压缩技术与 KV 缓存淘汰是兼容的，当整合在一起时，可以放大各自的优势，从而为缓解 KV 缓存负担提供更稳健的解决方案。

## 附录 B 局限性与未来工作

CAKE 通过考虑模型在不同层级的变化注意力模式，并全面测量层级偏好以进行 KV 缓存分配，为 KV 缓存管理引入了一个新颖的视角。这种方法能够有效适应不同的模型和输入上下文，优化有限内存资源的使用。尽管具有这些优势，仍然存在一些局限性和未来的研究方向。虽然 CAKE 在层级层面改进了缓存管理，但它并未处理层内更细粒度的动态变化。未来的工作可以探索将头级别的注意力模式与层级特定的变化相结合，这可能为缓存分配提供更细致的控制。此外，尽管我们展示了 CAKE 与现有淘汰方法（第 5.5 节）和量化方法（附录 5.5）的兼容性，但仍有潜力通过将其与其他 KV 缓存优化技术（如缓存合并 [^27] 和剪枝 [^45]）相结合来进一步提升内存效率。这种整合可以显著扩展 CAKE 的适用性和资源节省能力。未来，我们将继续探索高效 LLM 的策略，重点关注内存效率和计算优化，以进一步推动资源受限推理的边界。

## 附录 C 更多实现细节

在本节中，我们为 CAKE 提供更详细的实现信息。我们的算法分为两个阶段：提示预填充和 token 解码。在提示预填充阶段，我们基于偏好优先的自适应分配策略（第 4.1 节）使用偏好引导的级联缓存管理（第 4.2 节），为不同层分配适当的缓存大小。在偏好引导的级联缓存管理过程中，我们通过基于注意力变化容忍的淘汰指标（第 4.3 节）的淘汰操作来更新管理 KV 缓存。对于偏好优先的自适应分配策略，温度参数 $\tau_{1}$ 和 $\tau_{2}$ 分别设置为 $0.2\sim 2$ 和 $0.4\sim 3$，通过网格搜索优化得到。对于我们的实验模型，我们聚合每个量化值来表示其层级特征。对于注意力变化容忍的淘汰指标，我们固定 $\gamma=200$。遵循 SnapKV [^25]，我们使用大小为 $S_{w}=32$ 的观察窗口，并利用池化层聚合信息。在解码阶段，一旦各层的注意力机制已经建立良好，我们根据偏好优先自适应分配得到的分配结果，为每层固定预算大小。列表 1 提供了 CAKE 与 FlashAttention 实现的 PyTorch 风格伪代码。

列表 1：CAKE 的伪 PyTorch 风格实现。

[⬇](data:text/plain;base64,Y2xhc3MgQ2FrZUNhY2hlKENhY2hlKToKICAgIGRlZiBfX2luaXRfXyhzZWxmKQogICAgICAgIHNlbGYucHJlZl9zY29yZXMgPSBbXQogICAgICAgIHNlbGYuZXZpY3RfaW5kaWNhdG9ycyA9IFtdCiAgICAgICAgc2VsZi5sYXllcnNfYnVkZ2V0ID0gW10KICAgIC4uLgojIExheWVyIDAgdG8gTC0xCmRlZiBhdHRlbnRpb25fZm9yd2FyZChzZWxmLCBoaWRkZW5fc3RhdGVzLCAuLi4sIHBhc3Rfa2V5X3ZhbHVlOk9wdGlvbmFsW0Nha2VDYWNoZV0gPSBOb25lKToKICAgIC4uLgogICAgIyBDb21wdXRlIHF1ZXJ5X3N0YXRlcywga2V5X3N0YXRlcywgdmFsdWVfc3RhdGVzCiAgICBic3osIHFfbGVuLCBfID0gaGlkZGVuX3N0YXRlcy5zaXplKCkKICAgIC4uLgogICAgIyBDb21wdXRlIGxvY2FsIGF0dGVudGlvbiB0byB0aGUgY3VycmVudCBsYXllcgogICAgbG9jYWxfYXR0biA9IGNvbXB1dGVfbG9jYWxfYXR0ZW50aW9uKHF1ZXJ5X3N0YXRlc1s6LC1zZWxmLndpbmRvd19zaXplOiw6XSwga2V5X3N0YXRlcywgdmFsdWVfc3RhdGVzKQogICAgb2JzZXJ2ZWRfYXR0biA9IGxvY2FsX2F0dG5bOiw6LC1zZWxmLndpbmRvd19zaXplOiw6LXNlbGYud2luZG93X3NpemVdCiAgICBpZiBwcmVmaWxsOgogICAgICAgICMgQ2FsY3VsYXRlIHByZWZlcmVuY2Ugc2NvcmUKICAgICAgICBkaXNwZXJzaW9uID0gY2FsY3VsYXRlX2F0dG5fZGlzcGVyc2lvbihvYnNlcnZlZF9hdHRuKQogICAgICAgIHNoaWZ0ID0gY2FsY3VsYXRlX2F0dG5fc2hpZnQob2JzZXJ2ZWRfYXR0bikKICAgICAgICBwYXN0X2tleV92YWx1ZS5wcmVmX3Njb3Jlc1tsYXllcl0gPSAoZGlzcGVyc2lvbioqKDEvdGF1MSkgKiBzaGlmdCoqKDEvdGF1MikpCiAgICAgICAgIyBDYWxjdWxhdGUgZXZpY3Rpb24gaW5kaWNhdG9yCiAgICAgICAgYXR0bl9tZWFuID0gbWVhbihvYnNlcnZlZF9hdHRuKQogICAgICAgIGF0dG5fdmFyID0gdmFyKG9ic2VydmVkX2F0dG4pCiAgICAgICAgaW5kaWNhdG9yPSBhdHRuX21lYW4gKyBzZWxmLmdhbW1hICogYXR0bl92YXIKICAgICAgICBpbmRpY2F0b3IgPSBwb29sMWQoaW5kaWNhdG9yKQogICAgICAgICMgVXBkYXRlCiAgICAgICAgcGFzdF9rZXlfdmFsdWUucHJlZl9zY29yZXMuYXBwZW5kKHByZWZfc2NvcmUpCiAgICAgICAgcGFzdF9rZXlfdmFsdWUuZXZpY3RfaW5kaWNhdG9ycyhwcmVmX3Njb3JlLCBpbmRpY2F0b3IpCiAgICAgICAgcGFzdF9rZXlfdmFsdWUgPSBjYWtlKHBhc3Rfa2V5X3ZhbHVlLCBxX2xlbiwgc2VsZi5sYXllcl9pZCkKICAgIGVsc2U6CiAgICAgICAgaW5kaWNhdG9yPSBwb29sMWQob2JzZXJ2ZWRfYXR0bikKICAgICAgICBwYXN0X2tleV92YWx1ZS51cGRhdGVfc2NvcmUoaW5kaWNhdG9yKQogICAgLi4uCiAgICAjIENvbXB1dGUgYXR0ZW50aW9uIG91dHB1dCB1c2luZyBmbGFzaF9hdHRlbnRpb24KICAgIGF0dG5fb3V0cHV0ID0gZmxhc2hfYXR0ZW50aW9uX2ZvcndhcmQocXVlcnlfc3RhdGVzLCBrZXlfc3RhdGVzLCB2YWx1ZV9zdGF0ZXMsIC4uLgogICAgKQogICAgcmV0dXJuIGF0dG5fb3V0cHV0LCBwYXN0X2tleV92YWx1ZQoKZGVmIGNha2Uoc2VsZiwgcGFzdF9rZXlfdmFsdWUsIHNlcV9sZW4sIGN1cnJlbnRfbGF5ZXJfaWR4KToKICAgIGlmIHNlcV9sZW48PXNlbGYuY2FjaGVfc2l6ZS1zZWxmLndpbmRvd19zaXplOgogICAgICAgIHJldHVybiBwYXN0X2tleV92YWx1ZXMKICAgICMgQ2FjaGUgYnVkZ2V0IG1hbmFnZW1lbnQKICAgIGlmIHByZWZpbGw6CiAgICAgICAgcHJlZl9zY29yZXMgPSBwYXN0X2tleV92YWx1ZXMucHJlZl9zY29yZXMKICAgICAgICBsYXllcl9idWRnZXRzID0gW3ByZWZfc2NvcmUvc3VtKHByZWZfc2NvcmVzKSpzZWxmLnRvdGFsX2J1ZGdldCBmb3IgcHJlZl9zY29yZSBpbiBwcmVmX3Njb3Jlc10KICAgICAgICAjIFRoZSBmb2xsb3dpbmcgbG9vcCBjYW4gYmUgZXhlY3V0ZWQgaW4gcGFyYWxsZWwgZm9yIGVhY2ggbGF5ZXIKICAgICAgICBmb3IgbGF5ZXJfaWR4LCBidWRnZXRfc2l6ZSBpbiBlbnVtZXJhdGUobGF5ZXJfYnVkZ2V0cyk6CiAgICAgICAgICAgIGJ1ZGdldF9zaXplID0gbWluKGJ1ZGdldF9zaXplLCBzZXFfbGVuIC0gc2VsZi53aW5kb3dfc2l6ZSkKICAgICAgICAgICAgcGFzdF9rZXlfdmFsdWUgPSBldmljdF9sYXllcl9rdmNhY2hlKHBhc3Rfa2V5X3ZhbHVlLCBsYXllcl9pZHgsIGJ1ZGdldF9zaXplKQogICAgICAgICAgICBwYXN0X2tleV92YWx1ZS5sYXllcnNfYnVkZ2V0W2xheWVyX2lkeF0gPSBidWRnZXRfc2l6ZQogICAgZWxzZToKICAgICAgICBidWRnZXRfc2l6ZSA9IHBhc3Rfa2V5X3ZhbHVlcy5sYXllcl9idWRnZXRbY3VycmVudF9sYXllcl9pZHhdCiAgICAgICAgcGFzdF9rZXlfdmFsdWVzID0gc2VsZi5ldmNpdF9sYXllcl9rdmNhY2hlKHBhc3Rfa2V5X3ZhbHVlcywgY3VycmVudF9sYXllcl9pZHgsIGJ1ZGdldF9zaXplKQogICAgcmV0dXJuIHBhc3Rfa2V5X3ZhbHVlcwoKZGVmIGV2aWN0X2xheWVyX2t2Y2FjaGUoc2VsZiwgcGFzdF9rZXlfdmFsdWVzLCBsYXllcl9pZHgsIGJ1ZGdldF9zaXplKToKICAgIGJzeiwgbnVtX2tleV92YWx1ZV9oZWFkcywgc2VxX2xlbiwgaGVhZF9kaW0gPSBwYXN0X2tleV92YWx1ZXMua2V5X2NhY2hlW2xheWVyX2lkeF0uc2hhcGUKICAgIG51bV9rZXlfdmFsdWVfZ3JvdXBzID0gc2VsZi5udW1faGVhZHMgLy8gbnVtX2tleV92YWx1ZV9oZWFkcwogICAgaW5kaWNhdG9yID0gcGFzdF9rZXlfdmFsdWVzLmV2aWN0X2luZGljYXRvcnNbbGF5ZXJfaWR4XQogICAgaW5kaWNlcyA9IGluZGljYXRvci50b3BrKGJ1ZGdldCwgZGltPS0xKS5pbmRpY2VzCiAgICAjIFVwZGF0ZSB0aGUgZXZpY3Rpb24gaW5kaWNhdG9ycwogICAgcGFzdF9rZXlfdmFsdWVzLmV2aWN0X2luZGljYXRvcnNbbGF5ZXJfaWR4XSA9IGNvbXByZXNzX2t2KGluZGljYXRvciwgaW5kaWNlcywgc2VsZi53aW5kb3dfc2l6ZSkKICAgIGluZGljZXMgPSBpbmRpY2VzLnVuc3F1ZWV6ZSgtMSkuZXhwYW5kKC0xLCAtMSwgLTEsIGhlYWRfZGltKQogICAgIyBVcGRhdGUgdGhlIEtWIGNhY2hlCiAgICBwYXN0X2tleV92YWx1ZXMua2V5X2NhY2hlW2xheWVyX2lkeF0gPSBjb21wcmVzc19rdihrZXlfc3RhdGVzLCBpbmRpY2VzLCBzZWxmLndpbmRvd19zaXplKQogICAgcGFzdF9rZXlfdmFsdWVzLnZhbHVlX2NhY2hlW2xheWVyX2lkeF0gPSBjb21wcmVzc19rdih2YWx1ZV9zdGF0ZXMsIGluZGljZXMsIHNlbGYud2luZG93X3NpemUpCiAgICByZXR1cm4gcGFzdF9rZXlfdmFsdWVz)

```python
class CakeCache(Cache):
    def __init__(self)
        self.pref_scores = []
        self.evict_indicators = []
        self.layers_budget = []
    ...

# Layer 0 to L-1
def attention_forward(self, hidden_states, ..., past_key_value:Optional[CakeCache] = None):
    ...
    # Compute query_states, key_states, value_states
    bsz, q_len, _ = hidden_states.size()
    ...
    # Compute local attention to the current layer
    local_attn = compute_local_attention(query_states[:,-self.window_size:,:], key_states, value_states)
    observed_attn = local_attn[:,:,-self.window_size:,:-self.window_size]
    if prefill:
        # Calculate preference score
        dispersion = calculate_attn_dispersion(observed_attn)
        shift = calculate_attn_shift(observed_attn)
        past_key_value.pref_scores[layer] = (dispersion**(1/tau1) * shift**(1/tau2))
        # Calculate eviction indicator
        attn_mean = mean(observed_attn)
        attn_var = var(observed_attn)
        indicator= attn_mean + self.gamma * attn_var
        indicator = pool1d(indicator)
        # Update
        past_key_value.pref_scores.append(pref_score)
        past_key_value.evict_indicators(pref_score, indicator)
        past_key_value = cake(past_key_value, q_len, self.layer_id)
    else:
        indicator= pool1d(observed_attn)
        past_key_value.update_score(indicator)
    ...
    # Compute attention output using flash_attention
    attn_output = flash_attention_forward(query_states, key_states, value_states, ...
    )
    return attn_output, past_key_value

def cake(self, past_key_value, seq_len, current_layer_idx):
    if seq_len<=self.cache_size-self.window_size:
        return past_key_values
    # Cache budget management
    if prefill:
        pref_scores = past_key_values.pref_scores
        layer_budgets = [pref_score/sum(pref_scores)*self.total_budget for pref_score in pref_scores]
        # The following loop can be executed in parallel for each layer
        for layer_idx, budget_size in enumerate(layer_budgets):
            budget_size = min(budget_size, seq_len - self.window_size)
            past_key_value = evict_layer_kvcache(past_key_value, layer_idx, budget_size)
            past_key_value.layers_budget[layer_idx] = budget_size
    else:
        budget_size = past_key_values.layer_budget[current_layer_idx]
        past_key_values = self.evcit_layer_kvcache(past_key_values, current_layer_idx, budget_size)
    return past_key_values

def evict_layer_kvcache(self, past_key_values, layer_idx, budget_size):
    bsz, num_key_value_heads, seq_len, head_dim = past_key_values.key_cache[layer_idx].shape
    num_key_value_groups = self.num_heads // num_key_value_heads
    indicator = past_key_values.evict_indicators[layer_idx]
    indices = indicator.topk(budget, dim=-1).indices
    # Update the eviction indicators
    past_key_values.evict_indicators[layer_idx] = compress_kv(indicator, indices, self.window_size)
    indices = indices.unsqueeze(-1).expand(-1, -1, -1, head_dim)
    # Update the KV cache
    past_key_values.key_cache[layer_idx] = compress_kv(key_states, indices, self.window_size)
    past_key_values.value_cache[layer_idx] = compress_kv(value_states, indices, self.window_size)
    return past_key_values
```

## 附录 D 证明

###### 命题的证明。

给定公式 (9) 中的预算计算公式，我们有：

$$
B_{l}^{(m)}=\frac{\mathcal{P}_{l}}{\sum_{k=0}^{m}\mathcal{P}_{k}}\cdot B_{\text{total}},
$$

$$
B_{l}^{(m+1)}=\frac{\mathcal{P}_{l}}{\sum_{k=0}^{m+1}\mathcal{P}_{k}}\cdot B_{\text{total}}.
$$

不等式公式 (8) 等价于：

$$
\frac{\mathcal{P}_{l}}{\sum_{k=0}^{m+1}\mathcal{P}_{k}}<\frac{\mathcal{P}_{l}}{\sum_{k=0}^{m}\mathcal{P}_{k}}.
$$

由于偏好分数始终为正，该不等式成立。因此，我们完成了分配预算大小单调递减的证明。∎

###### 定理的证明。

回顾层 $l$ 上的淘汰操作本质上是基于 $\mathbf{I}_{l}$ 值的 top-$B_{l}$ 选择索引 $\mathbf{D}_{l}$ 来保留 KV 对，其中 $B_{l}$ 是目标预算大小。因此，证明公式 (10) 等价于证明：

$$
\text{TopK}(\mathbf{I}_{l}^{(m)},B_{l}^{(m)})_{m=l}^{L-1}=\text{TopK}(\mathbf{I}_{l},B_{l}).
$$

上述等式的左侧可以展开为一个级联过程：

$$
\displaystyle\mathbf{D}_{l}^{(l)}
$$

$$
\displaystyle=\text{TopK}(\mathbf{I}_{l}^{(l)},B_{l}^{(l)}),\quad\mathbf{D}_{l}^{(l)}\in\mathbb{R}^{B_{l}^{(l)}},
$$
$$
\displaystyle\mathbf{D}_{l}^{(l+1)}
$$

$$
\displaystyle=\text{TopK}(\mathbf{I}_{l}^{(l+1)},B_{l}^{(l+1)}),\quad\mathbf{D}_{l}^{(l+1)}\in\mathbb{R}^{B_{l}^{(l+1)}},
$$
$$
\displaystyle\vdots
$$

$$
\displaystyle\mathbf{D}_{l}^{(L-1)}
$$

$$
\displaystyle=\text{TopK}(\mathbf{I}_{l}^{(L-1)},B_{l}^{(L-1)}),\quad\mathbf{D}_{l}^{(L-1)}\in\mathbb{R}^{B_{l}^{(L-1)}}.
$$

对于普通方法，$\mathbf{D}_{l}$ 通过单个 TopK 操作获得：

$$
\mathbf{D}_{l}=\text{TopK}(\mathbf{I}_{l},B_{l}).
$$

基于这些定义，我们的目标简化为证明：

$$
\mathbf{D}_{l}^{(L-1)}=\mathbf{D}_{l}.
$$

为了证明这个等式，我们首先证明这两个集合具有相同数量的元素。注意到 $|\mathbf{D}_{l}^{(L-1)}|=B_{l}^{(L-1)}$ 和 $|\mathbf{D}_{l}|=B_{l}$。在最终阶段，两种方法都可以访问所有层的偏好分数，并且层 $l$ 的预算计算在两种情况下是相同的：

$$
B_{l}^{(L-1)}=B_{l}=\frac{\mathcal{P}_{l}}{\sum_{k=0}^{L-1}\mathcal{P}_{k}}\cdot B_{\text{total}},
$$

其中 $\mathcal{P}_{l}$ 是层 $l$ 的偏好分数，$B_{\text{total}}$ 是总缓存预算。因此，$|\mathbf{D}_{l}^{(L-1)}|=|\mathbf{D}_{l}|$。接下来，我们进一步证明 $\mathbf{D}_{l}^{(L-1)}$ 和 $\mathbf{D}_{l}$ 中的元素是相同的。由于 $B_{l}^{(m)}$ 随着 $m$ 的增加而递减，对于任意阶段 $m\in[l,L-1)$，我们有：

$$
\text{TopK}(\mathbf{I}_{l}^{(m)},B_{l}^{(m)})\supset\text{TopK}(\mathbf{I}_{l},B_{l}^{(m+1)})=\text{TopK}(\mathbf{I}_{l}^{(m)},B_{l}^{(m+1)}).
$$

因此，我们有：

$$
\mathbf{D}_{l}^{(l)}\supset\mathbf{D}_{l}^{(l+1)}\supset...\supset\mathbf{D}_{l}^{(L-1)}=\text{TopK}(\mathbf{I}_{l}^{(L-1)},B_{l}^{(L-1)})=\text{TopK}(\mathbf{I}_{l},B_{l}).
$$

在最终阶段，集合 $\mathbf{D}_{l}^{(L-1)}$ 恰好包含 $\mathbf{I}_{l}$ 中得分最高的 $B_{l}^{(L-1)}=B_{l}$ 个元素，这与 $\mathbf{D}_{l}$ 是相同的。因此，我们已经证明了 $\mathbf{D}_{l}^{(L-1)}=\mathbf{D}_{l}$，这完成了定理 1 的证明。

∎

## 附录 E 与量化方法的比较和兼容性

图 9：在 Llama2-7B-Chat 上使用 LongBench 数据集对 CAKE、KV 缓存量化方法（KIVI 和 KCVC）以及它们的组合（KIVI 与 CAKE）进行的比较。

虽然 CAKE 专注于选择性地丢弃不太重要的 KV 对以减少内存占用，但量化方法旨在通过降低存储值的比特精度来压缩缓存。这两种策略在本质上是正交的，并且具有潜在的互补性。

在本节中，我们将 CAKE 与两种量化方法进行评估：KIVI [^30]，一种使用非对称 KCVT 量化的最先进方法（对键缓存进行逐通道量化，对值缓存进行逐 token 量化），以及一个计算高效的键和值缓存逐通道量化变体（记作 KCVC）。如图 9 所示，在匹配的压缩率下，CAKE 优于完整缓存（33.23 *对比* 33.07），并在 25% 和 12.5% 压缩率下优于两种量化方法。值得注意的是，当将 KIVI-INT4 与 CAKE 结合时，它在高压缩率下保持性能方面展现出显著优势。例如，KIVI-INT4 与 CAKE 在 12.5% 压缩率下达到 32.51，优于 KIVI-INT2（32.17），同时使用相同的存储开销。即使在非常激进的 6.25% 压缩率下，组合方法仍然保持强劲的性能（32.48），显示了集成淘汰和量化策略的有效性。

## 附录 F LongBench 扩展实验结果

在本节中，我们提供了 LongBench [^6] 上的全面实验结果。LongBench 是一个专注于长上下文理解的基准测试，输入长度范围从 1,235 到 18,409 个 token。我们展示了在三个基础模型上从 64L 到 2048L 缓存预算的详细性能评估：Llama2-7B-Chat [^40]、Llama3.1-8B-Instruct [^15] 和 Mistral-7B-Instruct-v0.3 [^19]（附录 F.1）。为了展示 CAKE 的泛化能力，我们在另外两个 LLM 架构上进行了额外实验：Qwen2.5-7B-Instruct [^39] 和 Gemma-7B-Instruct [^38]（附录 F.2）。此外，我们在从 13B 到 70B 参数的更大模型上评估了 CAKE 的可扩展性，包括 Llama2-13B-Chat、Qwen2.5-32B-Instruct 和 Llama3-70B-Instruct（附录 F.3）。

LongBench 是一个由六个任务类别组成的长上下文数据集，涵盖关键的长文本应用场景：单文档问答、多文档问答、摘要、少样本学习、合成任务和代码补全。我们的实验在其全部 14 个英文子任务和 2 个代码子任务上进行，跨越所有六个类别（表 4），输入长度范围从 1,235 到 18,409 个 token。

表 4：LongBench 任务类型。

| 任务类型 | 英文任务数 | 代码任务数 |
| --- | --- | --- |
| 多文档问答 | 3 | \- |
| 单文档问答 | 3 | \- |
| 摘要 | 3 | \- |
| 少样本学习 | 3 | \- |
| 合成任务 | 2 | \- |
| 代码补全 | \- | 2 |

### F.1 各缓存预算下的详细性能分析

表 5、表 6 和表 7 分别展示了 CAKE 和对比方法应用于 Llama2-7B-Chat、Llama3.1-8B-Instruct 和 Mistral-7B-Instruct-v0.3 的详细 LongBench 结果。

**Llama2-7B-Chat 上的结果**。如表 5 所示，CAKE 在平均分数方面持续优于其他 KV 淘汰方法。此外，CAKE 在所有缓存大小下，在每个单独的子任务上都取得了第一或第二的成绩。值得注意的是，当使用 $512L$ 或更大的总预算大小时，CAKE 在所有子任务上实现了与完整缓存相当的评估分数。

**Llama3.1-8B-Instruct 上的结果**。评估结果详见表 6。Llama3.1 系列模型均已整合了分组查询注意力（GQA）机制，并能够支持更长的上下文长度。结果表明，CAKE 在基于 GQA 结构的模型中，在所有子任务上继续表现出色。

**Mistral-7B-Instruct-v0.3 上的结果**。表 7 包含了 Mistral-7B-Instruct-v0.3 的结果。在所有 16 个子任务中，CAKE 在我们测试的所有缓存大小预算下都显示出一致的优势。特别是当预算受限时，例如 $64L$，配备了稳健指标和策略的 CAKE 表现出相对较强的抗分数下降能力。

总体结果表明，与其他方法相比，当应用于测试模型并在从 $64L$ 到 $2048L$ 的各种缓存大小预算下时，CAKE 在 LongBench 的所有任务类型中持续优于其他方法。这展示了 CAKE 在不同领域和广泛使用的开源 LLM 中，在 KV 缓存高效长上下文处理方面的有效性和广泛适用性。

表 5：在 Llama2-7B-Chat 上针对从 $64L$ 到 $2048L$ 缓存预算的 LongBench 的 16 个数据集的性能比较。最佳结果以粗体标出，次优结果以下划线标出。

<table><tbody><tr><td rowspan="2">方法</td><td colspan="3">单文档问答</td><td colspan="3">多文档问答</td><td colspan="3">摘要生成</td><td colspan="3">少样本学习</td><td colspan="2">合成任务</td><td colspan="2">代码</td><td rowspan="2">平均</td></tr><tr><td><p></p><p>NrtvQA</p><p></p></td><td><p></p><p>Qasper</p><p></p></td><td><p></p><p>MF-en</p><p></p></td><td><p></p><p>HotpotQA</p><p></p></td><td><p></p><p>2WikiMQA</p><p></p></td><td><p></p><p>Musique</p><p></p></td><td><p></p><p>GovReport</p><p></p></td><td><p></p><p>QMSum</p><p></p></td><td><p></p><p>MultiNews</p><p></p></td><td><p></p><p>TREC</p><p></p></td><td><p></p><p>TriviaQA</p><p></p></td><td><p></p><p>SAMSum</p><p></p></td><td><p></p><p>PCount</p><p></p></td><td><p></p><p>PR-en</p><p></p></td><td><p></p><p>Lcc</p><p></p></td><td><p></p><p>RB-P</p><p></p></td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>20.68</td><td>20.19</td><td>36.69</td><td>27.83</td><td>31.45</td><td>8.21</td><td>27.09</td><td>20.71</td><td>26.24</td><td>64.0</td><td>83.09</td><td>41.41</td><td>2.94</td><td>7.75</td><td>58.51</td><td>52.29</td><td>33.07</td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>64</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=64L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>7.35</td><td>16.62</td><td>6.84</td><td>10.73</td><td>14.68</td><td>2.84</td><td>13.34</td><td>18.42</td><td>12.76</td><td>17.50</td><td>19.38</td><td>11.44</td><td>0.25</td><td>4.50</td><td>20.87</td><td>14.91</td><td>12.03</td></tr><tr><td>H2O</td><td>12.77</td><td>13.76</td><td>21.00</td><td>19.16</td><td>26.53</td><td>4.47</td><td>14.09</td><td>20.01</td><td>18.49</td><td>32.00</td><td>70.92</td><td>34.79</td><td>2.75</td><td>3.00</td><td>42.09</td><td>41.36</td><td>23.57</td></tr><tr><td>TOVA</td><td>8.64</td><td>14.06</td><td>12.61</td><td>13.71</td><td>13.56</td><td>3.26</td><td>11.92</td><td>16.59</td><td>13.73</td><td>36.00</td><td>74.88</td><td>31.88</td><td>2.15</td><td>4.00</td><td>36.72</td><td>31.94</td><td>20.35</td></tr><tr><td>SnapKV</td><td>12.63</td><td>14.95</td><td>19.93</td><td>15.48</td><td>22.94</td><td>4.78</td><td>15.54</td><td>19.50</td><td>15.10</td><td>34.50</td><td>72.02</td><td>34.16</td><td>2.00</td><td>4.12</td><td>40.03</td><td>36.29</td><td>22.75</td></tr><tr><td>PyramidKV</td><td>10.94</td><td>15.53</td><td>28.43</td><td>23.53</td><td>28.82</td><td>5.10</td><td>15.33</td><td>19.79</td><td>15.29</td><td>34.50</td><td>76.16</td><td>34.84</td><td>2.88</td><td>2.56</td><td>44.82</td><td>38.16</td><td>24.79</td></tr><tr><td>CAKE</td><td>12.62</td><td>16.64</td><td>28.04</td><td>21.46</td><td>28.00</td><td>5.19</td><td>17.20</td><td>20.16</td><td>17.23</td><td>35.00</td><td>74.30</td><td>35.02</td><td>3.33</td><td>4.50</td><td>45.86</td><td>42.33</td><td>25.43</td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>13.57</td><td>13.33</td><td>22.39</td><td>20.16</td><td>17.12</td><td>6.38</td><td>16.72</td><td>19.58</td><td>15.37</td><td>31.50</td><td>74.84</td><td>33.00</td><td>1.67</td><td>4.00</td><td>43.21</td><td>40.45</td><td>23.33</td></tr><tr><td>H2O</td><td>14.56</td><td>14.59</td><td>26.52</td><td>20.05</td><td>28.73</td><td>5.00</td><td>16.20</td><td>20.30</td><td>20.34</td><td>38.00</td><td>72.75</td><td>37.10</td><td>2.33</td><td>3.50</td><td>49.68</td><td>47.37</td><td>26.06</td></tr><tr><td>TOVA</td><td>13.56</td><td>15.46</td><td>20.28</td><td>22.22</td><td>25.01</td><td>4.79</td><td>15.72</td><td>19.11</td><td>15.58</td><td>42.50</td><td>79.58</td><td>37.06</td><td>3.45</td><td>4.61</td><td>46.34</td><td>39.70</td><td>25.31</td></tr><tr><td>SnapKV</td><td>13.70</td><td>16.27</td><td>32.52</td><td>22.76</td><td>28.59</td><td>7.56</td><td>18.87</td><td>19.96</td><td>20.05</td><td>43.50</td><td>79.90</td><td>36.74</td><td>2.79</td><td>7.00</td><td>51.86</td><td>47.41</td><td>28.09</td></tr><tr><td>PyramidKV</td><td>13.45</td><td>16.61</td><td>31.21</td><td>23.74</td><td>28.43</td><td>6.89</td><td>18.88</td><td>20.56</td><td>19.81</td><td>44.50</td><td>80.32</td><td>37.82</td><td>2.29</td><td>8.00</td><td>51.19</td><td>47.56</td><td>28.20</td></tr><tr><td>CAKE</td><td>15.15</td><td>16.38</td><td>32.17</td><td>25.25</td><td>31.09</td><td>7.00</td><td>19.47</td><td>21.07</td><td>20.36</td><td>48.50</td><td>80.66</td><td>37.77</td><td>4.42</td><td>9.00</td><td>51.48</td><td>48.90</td><td>29.29</td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>256</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=256L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>13.20</td><td>13.45</td><td>24.36</td><td>21.50</td><td>24.08</td><td>5.74</td><td>17.28</td><td>18.97</td><td>18.12</td><td>44.00</td><td>78.43</td><td>37.55</td><td>1.58</td><td>4.50</td><td>53.85</td><td>47.03</td><td>26.48</td></tr><tr><td>H2O</td><td>15.82</td><td>14.72</td><td>27.26</td><td>21.07</td><td>27.00</td><td>6.32</td><td>19.75</td><td>20.29</td><td>22.23</td><td>45.50</td><td>79.64</td><td>37.93</td><td>2.93</td><td>4.00</td><td>53.91</td><td>50.33</td><td>28.04</td></tr><tr><td>TOVA</td><td>13.78</td><td>14.69</td><td>23.81</td><td>25.92</td><td>28.93</td><td>7.24</td><td>18.00</td><td>19.48</td><td>19.04</td><td>58.00</td><td>82.33</td><td>39.33</td><td>2.69</td><td>7.00</td><td>51.42</td><td>47.16</td><td>28.68</td></tr><tr><td>SnapKV</td><td>15.47</td><td>15.94</td><td>34.51</td><td>25.17</td><td>30.10</td><td>9.30</td><td>20.44</td><td>20.89</td><td>21.78</td><td>57.50</td><td>81.71</td><td>39.22</td><td>2.80</td><td>7.50</td><td>55.93</td><td>50.10</td><td>30.52</td></tr><tr><td>PyramidKV</td><td>15.13</td><td>15.86</td><td>33.93</td><td>25.58</td><td>29.51</td><td>9.23</td><td>20.35</td><td>21.22</td><td>22.01</td><td>58.00</td><td>82.39</td><td>38.47</td><td>2.15</td><td>7.50</td><td>55.81</td><td>49.53</td><td>30.42</td></tr><tr><td>CAKE</td><td>15.93</td><td>16.80</td><td>36.25</td><td>26.26</td><td>30.54</td><td>9.01</td><td>20.79</td><td>20.98</td><td>22.56</td><td>61.00</td><td>82.00</td><td>39.01</td><td>3.24</td><td>8.00</td><td>56.97</td><td>50.04</td><td>31.21</td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>512</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=512L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>12.61</td><td>14.49</td><td>25.87</td><td>24.21</td><td>23.86</td><td>5.40</td><td>19.51</td><td>19.19</td><td>21.43</td><td>56.00</td><td>80.56</td><td>38.92</td><td>1.70</td><td>2.50</td><td>55.57</td><td>48.56</td><td>28.15</td></tr><tr><td>H2O</td><td>15.86</td><td>15.89</td><td>30.14</td><td>22.14</td><td>28.89</td><td>7.01</td><td>21.40</td><td>20.89</td><td>23.54</td><td>52.50</td><td>81.81</td><td>40.55</td><td>3.19</td><td>5.00</td><td>55.68</td><td>51.07</td><td>29.72</td></tr><tr><td>TOVA</td><td>13.63</td><td>15.47</td><td>26.26</td><td>26.55</td><td>31.25</td><td>7.63</td><td>19.81</td><td>19.88</td><td>22.19</td><td>62.50</td><td>83.10</td><td>40.63</td><td>2.72</td><td>8.00</td><td>55.83</td><td>50.28</td><td>30.36</td></tr><tr><td>SnapKV</td><td>16.42</td><td>17.19</td><td>36.52</td><td>26.32</td><td>31.15</td><td>9.09</td><td>21.33</td><td>21.11</td><td>23.58</td><td>64.00</td><td>81.82</td><td>39.29</td><td>3.33</td><td>8.50</td><td>58.00</td><td>52.46</td><td>31.88</td></tr><tr><td>PyramidKV</td><td>16.91</td><td>18.30</td><td>36.02</td><td>26.74</td><td>29.53</td><td>9.13</td><td>21.53</td><td>21.22</td><td>23.72</td><td>63.50</td><td>81.88</td><td>39.76</td><td>3.00</td><td>8.00</td><td>58.02</td><td>51.14</td><td>31.77</td></tr><tr><td>CAKE</td><td>16.36</td><td>19.31</td><td>37.82</td><td>26.51</td><td>31.34</td><td>8.10</td><td>21.77</td><td>21.42</td><td>24.36</td><td>64.00</td><td>82.63</td><td>39.62</td><td>3.33</td><td>8.00</td><td>57.73</td><td>52.33</td><td>32.16</td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>13.73</td><td>16.75</td><td>26.28</td><td>25.97</td><td>25.67</td><td>5.87</td><td>22.21</td><td>19.27</td><td>24.07</td><td>61.00</td><td>80.88</td><td>40.90</td><td>2.28</td><td>1.00</td><td>56.71</td><td>48.79</td><td>29.46</td></tr><tr><td>H2O</td><td>16.58</td><td>17.67</td><td>32.04</td><td>26.01</td><td>28.73</td><td>7.81</td><td>22.87</td><td>20.99</td><td>25.05</td><td>60.00</td><td>83.02</td><td>40.06</td><td>2.90</td><td>3.50</td><td>57.57</td><td>52.02</td><td>31.05</td></tr><tr><td>TOVA</td><td>15.00</td><td>17.32</td><td>29.57</td><td>27.48</td><td>31.71</td><td>7.04</td><td>21.86</td><td>20.54</td><td>24.78</td><td>63.50</td><td>83.35</td><td>41.78</td><td>2.63</td><td>8.00</td><td>56.69</td><td>52.11</td><td>31.46</td></tr><tr><td>SnapKV</td><td>18.05</td><td>19.73</td><td>38.07</td><td>27.57</td><td>30.86</td><td>8.41</td><td>23.41</td><td>20.79</td><td>25.22</td><td>63.50</td><td>82.13</td><td>40.98</td><td>3.33</td><td>7.50</td><td>58.20</td><td>52.23</td><td>32.50</td></tr><tr><td>PyramidKV</td><td>17.94</td><td>20.68</td><td>38.85</td><td>27.25</td><td>29.99</td><td>7.91</td><td>23.17</td><td>21.55</td><td>25.45</td><td>63.50</td><td>82.97</td><td>40.79</td><td>3.57</td><td>7.50</td><td>57.72</td><td>51.93</td><td>32.55</td></tr><tr><td>CAKE</td><td>18.35</td><td>20.93</td><td>38.49</td><td>27.99</td><td>31.15</td><td>8.59</td><td>24.29</td><td>21.06</td><td>25.40</td><td>63.50</td><td>83.33</td><td>41.30</td><td>3.11</td><td>9.50</td><td>57.82</td><td>52.93</td><td>32.98</td></tr><tr><td colspan="18">Llama2-7B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>2048</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=2048L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>16.95</td><td>17.98</td><td>32.25</td><td>28.15</td><td>30.31</td><td>7.66</td><td>23.79</td><td>19.97</td><td>25.75</td><td>63.50</td><td>83.17</td><td>40.36</td><td>2.05</td><td>5.17</td><td>57.36</td><td>51.30</td><td>31.61</td></tr><tr><td>H2O</td><td>18.35</td><td>20.26</td><td>36.71</td><td>28.65</td><td>30.85</td><td>8.33</td><td>25.05</td><td>21.20</td><td>26.31</td><td>63.00</td><td>83.32</td><td>40.78</td><td>2.60</td><td>7.00</td><td>58.14</td><td>52.92</td><td>32.72</td></tr><tr><td>TOVA</td><td>18.73</td><td>20.52</td><td>35.38</td><td>28.10</td><td>30.91</td><td>8.87</td><td>24.86</td><td>20.87</td><td>26.22</td><td>64.00</td><td>83.13</td><td>41.99</td><td>2.75</td><td>7.00</td><td>58.07</td><td>52.77</td><td>32.76</td></tr><tr><td>SnapKV</td><td>18.80</td><td>22.18</td><td>38.18</td><td>27.72</td><td>30.92</td><td>8.37</td><td>25.87</td><td>21.35</td><td>25.92</td><td>64.00</td><td>83.13</td><td>40.95</td><td>3.32</td><td>8.50</td><td>58.18</td><td>52.23</td><td>33.10</td></tr><tr><td>PyramidKV</td><td>18.51</td><td>22.68</td><td>37.04</td><td>27.76</td><td>27.84</td><td>7.95</td><td>26.42</td><td>20.95</td><td>26.08</td><td>64.00</td><td>83.26</td><td>40.72</td><td>3.05</td><td>7.75</td><td>58.80</td><td>52.55</td><td>32.83</td></tr><tr><td>CAKE</td><td>19.25</td><td>22.16</td><td>38.70</td><td>27.72</td><td>31.58</td><td>8.91</td><td>26.19</td><td>20.70</td><td>26.19</td><td>64.00</td><td>83.25</td><td>41.02</td><td>3.86</td><td>9.00</td><td>57.92</td><td>52.76</td><td>33.33</td></tr></tbody></table>

表 6：在 Llama3.1-8B-Instruct 上对 LongBench 的 16 个数据集的性能比较，缓存预算从 $64L$ 到 $2048L$。最佳结果以粗体突出显示，次佳结果带下划线。

<table><tbody><tr><td rowspan="2">方法</td><td colspan="3">单文档问答</td><td colspan="3">多文档问答</td><td colspan="3">摘要生成</td><td colspan="3">少样本学习</td><td colspan="2">合成任务</td><td colspan="2">代码</td><td rowspan="2">平均值</td></tr><tr><td><p></p><p>NrtvQA</p><p></p></td><td><p></p><p>Qasper</p><p></p></td><td><p></p><p>MF-en</p><p></p></td><td><p></p><p>HotpotQA</p><p></p></td><td><p></p><p>2WikiMQA</p><p></p></td><td><p></p><p>Musique</p><p></p></td><td><p></p><p>GovReport</p><p></p></td><td><p></p><p>QMSum</p><p></p></td><td><p></p><p>MultiNews</p><p></p></td><td><p></p><p>TREC</p><p></p></td><td><p></p><p>TriviaQA</p><p></p></td><td><p></p><p>SAMSum</p><p></p></td><td><p></p><p>PCount</p><p></p></td><td><p></p><p>PR-en</p><p></p></td><td><p></p><p>Lcc</p><p></p></td><td><p></p><p>RB-P</p><p></p></td></tr><tr><td colspan="18">Llama3.1-8B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>31.06</td><td>45.43</td><td>53.78</td><td>55.04</td><td>47.14</td><td>31.29</td><td>34.87</td><td>25.33</td><td>27.49</td><td>72.5</td><td>91.65</td><td>43.81</td><td>6.0</td><td>99.5</td><td>63.36</td><td>56.65</td><td>49.06</td></tr><tr><td colspan="18">Llama3.1-8B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>64</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=64L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>22.25</td><td>22.52</td><td>30.62</td><td>46.45</td><td>40.02</td><td>23.96</td><td>16.92</td><td>20.95</td><td>15.18</td><td>38.50</td><td>82.71</td><td>34.97</td><td>6.50</td><td>99.50</td><td>52.01</td><td>45.07</td><td>37.38</td></tr><tr><td>H2O</td><td>27.35</td><td>24.95</td><td>40.70</td><td>51.75</td><td>43.57</td><td>26.72</td><td>20.23</td><td>22.06</td><td>19.35</td><td>39.00</td><td>88.30</td><td>38.69</td><td>6.10</td><td>98.00</td><td>54.48</td><td>46.41</td><td>40.48</td></tr><tr><td>TOVA</td><td>27.14</td><td>23.83</td><td>41.82</td><td>53.54</td><td>43.07</td><td>27.42</td><td>20.06</td><td>16.67</td><td>18.11</td><td>47.50</td><td>89.82</td><td>39.12</td><td>6.50</td><td>98.00</td><td>47.41</td><td>38.46</td><td>39.90</td></tr><tr><td>SnapKV</td><td>26.09</td><td>24.06</td><td>41.22</td><td>51.32</td><td>45.11</td><td>25.71</td><td>17.38</td><td>21.47</td><td>15.81</td><td>38.50</td><td>84.98</td><td>37.36</td><td>6.50</td><td>99.50</td><td>53.16</td><td>46.09</td><td>39.64</td></tr><tr><td>PyramidKV</td><td>24.71</td><td>24.08</td><td>39.66</td><td>50.56</td><td>43.50</td><td>25.58</td><td>17.14</td><td>20.50</td><td>15.96</td><td>39.00</td><td>83.54</td><td>37.27</td><td>6.50</td><td>98.50</td><td>52.38</td><td>45.54</td><td>39.03</td></tr><tr><td>CAKE</td><td>27.03</td><td>26.56</td><td>42.96</td><td>52.42</td><td>45.00</td><td>27.73</td><td>21.29</td><td>18.57</td><td>18.26</td><td>40.50</td><td>88.42</td><td>39.31</td><td>6.07</td><td>99.00</td><td>54.38</td><td>47.35</td><td>40.93</td></tr><tr><td colspan="18">Llama3.1-8B-Instruct,<math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>23.01</td><td>22.50</td><td>31.00</td><td>46.79</td><td>40.52</td><td>24.76</td><td>18.38</td><td>20.89</td><td>16.96</td><td>40.50</td><td>86.00</td><td>38.55</td><td>7.00</td><td>99.50</td><td>57.06</td><td>47.16</td><td>38.79</td></tr><tr><td>H2O</td><td>26.18</td><td>24.83</td><td>44.08</td><td>51.33</td><td>43.29</td><td>27.78</td><td>20.79</td><td>22.36</td><td>20.69</td><td>41.50</td><td>89.88</td><td>40.94</td><td>6.20</td><td>99.00</td><td>58.12</td><td>49.82</td><td>41.67</td></tr><tr><td>TOVA</td><td>29.44</td><td>27.03</td><td>45.20</td><td>54.15</td><td>44.87</td><td>28.87</td><td>22.21</td><td>20.54</td><td>20.52</td><td>53.50</td><td>92.27</td><td>40.99</td><td>6.17</td><td>99.50</td><td>51.14</td><td>43.15</td><td>42.47</td></tr><tr><td>SnapKV</td><td>26.40</td><td>27.67</td><td>47.83</td><td>53.40</td><td>44.20</td><td>28.68</td><td>20.56</td><td>23.11</td><td>20.13</td><td>45.50</td><td>89.36</td><td>39.98</td><td>6.33</td><td>99.00</td><td>57.69</td><td>50.69</td><td>42.53</td></tr><tr><td>PyramidKV</td><td>25.57</td><td>27.40</td><td>46.36</td><td>53.14</td><td>44.51</td><td>27.16</td><td>20.74</td><td>22.26</td><td>19.90</td><td>45.50</td><td>87.06</td><td>40.13</td><td>6.50</td><td>99.50</td><td>56.98</td><td>48.26</td><td>41.94</td></tr><tr><td>CAKE</td><td>27.41</td><td>32.01</td><td>49.58</td><td>52.99</td><td>45.76</td><td>28.32</td><td>21.85</td><td>23.15</td><td>21.56</td><td>47.50</td><td>89.61</td><td>40.90</td><td>6.33</td><td>99.50</td><td>57.92</td><td>49.83</td><td>43.39</td></tr><tr><td colspan="18">Llama3.1-8B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>256</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=256L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>23.57</td><td>24.73</td><td>30.31</td><td>46.42</td><td>39.19</td><td>24.23</td><td>20.61</td><td>21.10</td><td>19.46</td><td>45.50</td><td>87.50</td><td>41.01</td><td>6.50</td><td>99.50</td><td>59.55</td><td>48.70</td><td>39.87</td></tr><tr><td>H2O</td><td>25.93</td><td>27.16</td><td>43.86</td><td>52.23</td><td>43.20</td><td>28.28</td><td>22.10</td><td>22.37</td><td>22.75</td><td>47.50</td><td>91.23</td><td>41.99</td><td>6.28</td><td>99.00</td><td>61.02</td><td>52.02</td><td>42.93</td></tr><tr><td>TOVA</td><td>29.70</td><td>30.85</td><td>48.80</td><td>54.36</td><td>46.71</td><td>30.00</td><td>23.21</td><td>22.18</td><td>22.88</td><td>57.50</td><td>91.83</td><td>42.77</td><td>6.05</td><td>99.50</td><td>54.83</td><td>46.15</td><td>44.21</td></tr><tr><td>SnapKV</td><td>27.22</td><td>35.25</td><td>50.96</td><td>54.50</td><td>45.73</td><td>28.56</td><td>22.75</td><td>23.80</td><td>22.83</td><td>55.50</td><td>91.28</td><td>41.42</td><td>6.03</td><td>99.50</td><td>60.64</td><td>52.80</td><td>44.92</td></tr><tr><td>PyramidKV</td><td>28.73</td><td>36.14</td><td>51.01</td><td>54.57</td><td>44.55</td><td>29.58</td><td>22.68</td><td>23.33</td><td>22.34</td><td>56.00</td><td>90.37</td><td>41.09</td><td>6.25</td><td>99.50</td><td>60.03</td><td>51.45</td><td>44.85</td></tr><tr><td>CAKE</td><td>29.75</td><td>38.74</td><td>52.27</td><td>54.52</td><td>45.39</td><td>29.57</td><td>24.15</td><td>24.24</td><td>23.77</td><td>57.00</td><td>90.97</td><td>41.82</td><td>6.10</td><td>99.50</td><td>61.01</td><td>51.90</td><td>45.67</td></tr><tr><td colspan="18">Llama3.1-8B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>512</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=512L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>25.64</td><td>27.48</td><td>33.30</td><td>47.36</td><td>40.06</td><td>24.80</td><td>23.16</td><td>20.80</td><td>22.85</td><td>57.50</td><td>87.69</td><td>42.08</td><td>6.50</td><td>97.00</td><td>60.51</td><td>51.28</td><td>41.75</td></tr><tr><td>H2O</td><td>27.76</td><td>29.01</td><td>44.75</td><td>52.78</td><td>44.31</td><td>29.22</td><td>24.71</td><td>23.11</td><td>24.56</td><td>54.50</td><td>91.38</td><td>42.10</td><td>6.36</td><td>99.00</td><td>62.30</td><td>54.33</td><td>44.39</td></tr><tr><td>TOVA</td><td>30.11</td><td>35.77</td><td>49.88</td><td>54.58</td><td>45.86</td><td>29.73</td><td>25.45</td><td>22.73</td><td>25.00</td><td>63.50</td><td>91.90</td><td>43.33</td><td>6.00</td><td>99.50</td><td>58.38</td><td>48.58</td><td>45.64</td></tr><tr><td>SnapKV</td><td>30.76</td><td>42.03</td><td>52.13</td><td>54.15</td><td>46.14</td><td>30.51</td><td>24.98</td><td>24.24</td><td>24.65</td><td>64.00</td><td>92.05</td><td>42.04</td><td>6.08</td><td>99.50</td><td>62.62</td><td>54.90</td><td>46.92</td></tr><tr><td>PyramidKV</td><td>30.47</td><td>42.15</td><td>52.17</td><td>54.67</td><td>45.25</td><td>30.60</td><td>25.00</td><td>24.33</td><td>24.51</td><td>62.50</td><td>91.24</td><td>41.67</td><td>5.95</td><td>99.50</td><td>61.58</td><td>53.89</td><td>46.59</td></tr><tr><td>CAKE</td><td>31.82</td><td>42.99</td><td>51.65</td><td>54.37</td><td>46.89</td><td>30.73</td><td>26.36</td><td>24.94</td><td>25.27</td><td>63.50</td><td>91.54</td><td>42.52</td><td>6.33</td><td>99.50</td><td>62.31</td><td>54.30</td><td>47.19</td></tr><tr><td colspan="18">Llama3.1-8B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>26.64</td><td>30.77</td><td>35.59</td><td>47.31</td><td>42.03</td><td>24.17</td><td>25.81</td><td>21.31</td><td>25.66</td><td>63.50</td><td>88.84</td><td>42.76</td><td>6.50</td><td>88.00</td><td>61.36</td><td>53.47</td><td>42.73</td></tr><tr><td>H2O</td><td>29.57</td><td>36.15</td><td>45.94</td><td>54.43</td><td>44.81</td><td>29.04</td><td>27.64</td><td>23.31</td><td>26.47</td><td>62.00</td><td>91.83</td><td>43.14</td><td>6.36</td><td>99.00</td><td>62.74</td><td>55.39</td><td>46.11</td></tr><tr><td>TOVA</td><td>30.66</td><td>40.95</td><td>51.09</td><td>54.58</td><td>46.51</td><td>30.62</td><td>28.12</td><td>23.61</td><td>26.24</td><td>68.00</td><td>91.49</td><td>43.80</td><td>5.92</td><td>99.50</td><td>60.73</td><td>52.64</td><td>47.15</td></tr><tr><td>SnapKV</td><td>30.95</td><td>44.74</td><td>52.58</td><td>55.09</td><td>46.83</td><td>30.37</td><td>27.87</td><td>24.57</td><td>25.99</td><td>68.00</td><td>92.03</td><td>42.60</td><td>6.50</td><td>99.50</td><td>63.00</td><td>56.50</td><td>47.95</td></tr><tr><td>PyramidKV</td><td>30.54</td><td>43.64</td><td>52.73</td><td>55.29</td><td>46.29</td><td>31.28</td><td>27.53</td><td>24.50</td><td>26.00</td><td>68.00</td><td>92.09</td><td>41.75</td><td>6.05</td><td>99.50</td><td>62.35</td><td>55.44</td><td>47.69</td></tr><tr><td>CAKE</td><td>30.88</td><td>44.95</td><td>52.38</td><td>55.49</td><td>46.99</td><td>30.82</td><td>28.68</td><td>24.91</td><td>26.39</td><td>69.00</td><td>91.94</td><td>42.60</td><td>6.00</td><td>99.50</td><td>62.65</td><td>56.89</td><td>48.13</td></tr><tr><td colspan="18">Llama3.1-8B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>2048</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=2048L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>27.40</td><td>36.91</td><td>37.85</td><td>49.23</td><td>44.66</td><td>24.31</td><td>28.57</td><td>21.67</td><td>27.12</td><td>67.50</td><td>90.98</td><td>42.49</td><td>6.12</td><td>87.00</td><td>63.06</td><td>55.39</td><td>44.39</td></tr><tr><td>H2O</td><td>29.65</td><td>39.53</td><td>48.64</td><td>54.23</td><td>46.50</td><td>29.28</td><td>29.97</td><td>23.68</td><td>27.21</td><td>68.00</td><td>91.48</td><td>43.06</td><td>6.11</td><td>99.50</td><td>63.06</td><td>56.91</td><td>47.30</td></tr><tr><td>TOVA</td><td>30.30</td><td>43.40</td><td>52.78</td><td>55.12</td><td>46.38</td><td>30.62</td><td>30.80</td><td>24.10</td><td>27.09</td><td>70.50</td><td>91.48</td><td>43.63</td><td>6.00</td><td>99.50</td><td>62.76</td><td>55.32</td><td>48.11</td></tr><tr><td>SnapKV</td><td>30.99</td><td>45.06</td><td>53.15</td><td>55.25</td><td>46.56</td><td>30.78</td><td>30.24</td><td>24.63</td><td>27.32</td><td>70.50</td><td>91.48</td><td>42.37</td><td>6.00</td><td>99.50</td><td>63.23</td><td>56.66</td><td>48.36</td></tr><tr><td>PyramidKV</td><td>31.13</td><td>45.06</td><td>53.80</td><td>55.78</td><td>46.59</td><td>30.89</td><td>30.25</td><td>24.82</td><td>27.35</td><td>71.00</td><td>91.65</td><td>42.62</td><td>6.00</td><td>99.50</td><td>63.27</td><td>56.44</td><td>48.51</td></tr><tr><td>CAKE</td><td>30.79</td><td>45.83</td><td>53.57</td><td>55.56</td><td>46.60</td><td>30.47</td><td>31.12</td><td>24.67</td><td>27.16</td><td>70.50</td><td>91.48</td><td>43.48</td><td>6.00</td><td>99.50</td><td>63.28</td><td>56.84</td><td>48.55</td></tr></tbody></table>

表7：在Mistral-7B-Instruct上跨LongBench 16个数据集的性能比较，缓存预算从$64L$到$2048L$。最佳结果以粗体显示，次优结果带下划线。

<table><tbody><tr><td rowspan="2">方法</td><td colspan="3">单文档问答</td><td colspan="3">多文档问答</td><td colspan="3">摘要生成</td><td colspan="3">少样本学习</td><td colspan="2">合成任务</td><td colspan="2">代码</td><td rowspan="2">平均</td></tr><tr><td><p></p><p>NrtvQA</p><p></p></td><td><p></p><p>Qasper</p><p></p></td><td><p></p><p>MF-en</p><p></p></td><td><p></p><p>HotpotQA</p><p></p></td><td><p></p><p>2WikiMQA</p><p></p></td><td><p></p><p>Musique</p><p></p></td><td><p></p><p>GovReport</p><p></p></td><td><p></p><p>QMSum</p><p></p></td><td><p></p><p>MultiNews</p><p></p></td><td><p></p><p>TREC</p><p></p></td><td><p></p><p>TriviaQA</p><p></p></td><td><p></p><p>SAMSum</p><p></p></td><td><p></p><p>PCount</p><p></p></td><td><p></p><p>PR-en</p><p></p></td><td><p></p><p>Lcc</p><p></p></td><td><p></p><p>RB-P</p><p></p></td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>28.26</td><td>39.33</td><td>49.47</td><td>45.29</td><td>33.21</td><td>24.57</td><td>32.25</td><td>22.16</td><td>24.58</td><td>75.5</td><td>88.36</td><td>43.78</td><td>0.5</td><td>83.0</td><td>49.79</td><td>51.3</td><td>43.21</td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>64</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=64L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>17.59</td><td>21.81</td><td>23.39</td><td>34.93</td><td>26.73</td><td>15.14</td><td>13.11</td><td>18.29</td><td>12.59</td><td>37.50</td><td>82.27</td><td>33.97</td><td>0.00</td><td>28.00</td><td>36.66</td><td>36.79</td><td>27.42</td></tr><tr><td>H2O</td><td>21.04</td><td>26.57</td><td>34.31</td><td>39.34</td><td>28.84</td><td>17.95</td><td>20.11</td><td>19.25</td><td>16.64</td><td>36.50</td><td>85.91</td><td>36.79</td><td>2.00</td><td>70.00</td><td>41.53</td><td>41.28</td><td>33.63</td></tr><tr><td>TOVA</td><td>21.87</td><td>23.48</td><td>34.36</td><td>41.60</td><td>28.35</td><td>19.46</td><td>17.79</td><td>18.41</td><td>15.24</td><td>50.50</td><td>89.16</td><td>37.18</td><td>0.00</td><td>48.50</td><td>32.78</td><td>33.28</td><td>32.00</td></tr><tr><td>SnapKV</td><td>20.63</td><td>24.03</td><td>34.69</td><td>41.22</td><td>29.94</td><td>18.04</td><td>15.42</td><td>18.82</td><td>12.62</td><td>36.50</td><td>86.44</td><td>36.70</td><td>1.00</td><td>46.50</td><td>37.77</td><td>40.65</td><td>31.31</td></tr><tr><td>PyramidKV</td><td>20.33</td><td>21.96</td><td>29.01</td><td>40.13</td><td>28.59</td><td>18.17</td><td>15.34</td><td>18.46</td><td>12.55</td><td>36.50</td><td>86.39</td><td>36.65</td><td>0.00</td><td>46.00</td><td>38.64</td><td>39.30</td><td>30.50</td></tr><tr><td>CAKE</td><td>21.83</td><td>26.85</td><td>35.19</td><td>39.70</td><td>28.89</td><td>19.70</td><td>20.12</td><td>19.19</td><td>17.21</td><td>38.00</td><td>86.49</td><td>37.02</td><td>0.50</td><td>75.00</td><td>41.17</td><td>42.18</td><td>34.31</td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>16.91</td><td>21.51</td><td>24.85</td><td>34.14</td><td>26.99</td><td>16.64</td><td>15.67</td><td>18.61</td><td>14.40</td><td>43.50</td><td>83.26</td><td>37.00</td><td>0.00</td><td>23.00</td><td>41.63</td><td>42.12</td><td>28.76</td></tr><tr><td>H2O</td><td>21.25</td><td>26.66</td><td>35.13</td><td>38.82</td><td>29.80</td><td>18.88</td><td>21.00</td><td>19.50</td><td>18.63</td><td>41.00</td><td>87.64</td><td>38.25</td><td>1.50</td><td>67.00</td><td>44.35</td><td>47.29</td><td>34.79</td></tr><tr><td>TOVA</td><td>22.47</td><td>24.26</td><td>37.22</td><td>42.26</td><td>28.85</td><td>19.97</td><td>19.40</td><td>18.70</td><td>17.86</td><td>63.00</td><td>88.98</td><td>37.71</td><td>0.50</td><td>56.50</td><td>37.42</td><td>37.22</td><td>34.52</td></tr><tr><td>SnapKV</td><td>21.02</td><td>27.26</td><td>41.25</td><td>45.15</td><td>29.23</td><td>22.75</td><td>20.47</td><td>20.17</td><td>17.75</td><td>42.50</td><td>87.28</td><td>38.01</td><td>0.50</td><td>69.50</td><td>44.48</td><td>45.69</td><td>35.81</td></tr><tr><td>PyramidKV</td><td>21.73</td><td>26.60</td><td>41.46</td><td>43.20</td><td>29.32</td><td>21.47</td><td>20.23</td><td>19.82</td><td>17.46</td><td>40.00</td><td>87.64</td><td>37.11</td><td>1.05</td><td>69.00</td><td>42.55</td><td>42.98</td><td>35.14</td></tr><tr><td>CAKE</td><td>22.31</td><td>29.15</td><td>43.51</td><td>44.51</td><td>30.36</td><td>22.85</td><td>21.56</td><td>20.47</td><td>18.96</td><td>47.00</td><td>88.60</td><td>39.36</td><td>1.00</td><td>76.50</td><td>44.96</td><td>46.19</td><td>37.33</td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>256</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=256L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>18.10</td><td>23.41</td><td>25.99</td><td>34.55</td><td>26.78</td><td>16.25</td><td>17.97</td><td>18.82</td><td>16.56</td><td>52.50</td><td>84.26</td><td>39.42</td><td>1.00</td><td>16.50</td><td>44.76</td><td>44.99</td><td>30.12</td></tr><tr><td>H2O</td><td>22.36</td><td>27.14</td><td>37.79</td><td>39.21</td><td>30.25</td><td>19.79</td><td>22.35</td><td>19.40</td><td>20.06</td><td>50.50</td><td>87.34</td><td>39.49</td><td>1.50</td><td>62.00</td><td>47.01</td><td>48.11</td><td>35.89</td></tr><tr><td>TOVA</td><td>22.52</td><td>27.29</td><td>41.32</td><td>44.49</td><td>31.08</td><td>22.36</td><td>21.99</td><td>18.96</td><td>20.00</td><td>68.00</td><td>88.58</td><td>39.76</td><td>0.50</td><td>66.00</td><td>40.71</td><td>41.35</td><td>37.18</td></tr><tr><td>SnapKV</td><td>23.06</td><td>29.43</td><td>44.61</td><td>45.05</td><td>30.39</td><td>22.89</td><td>22.32</td><td>20.77</td><td>20.19</td><td>56.00</td><td>88.21</td><td>39.34</td><td>0.00</td><td>83.00</td><td>48.09</td><td>48.72</td><td>38.88</td></tr><tr><td>PyramidKV</td><td>22.66</td><td>28.85</td><td>45.84</td><td>44.30</td><td>30.43</td><td>21.78</td><td>22.48</td><td>20.97</td><td>19.94</td><td>53.00</td><td>88.41</td><td>38.88</td><td>1.05</td><td>85.00</td><td>46.11</td><td>47.78</td><td>38.59</td></tr><tr><td>CAKE</td><td>24.01</td><td>30.78</td><td>45.88</td><td>45.06</td><td>31.45</td><td>23.43</td><td>22.81</td><td>20.87</td><td>20.92</td><td>58.50</td><td>88.29</td><td>40.16</td><td>0.50</td><td>87.00</td><td>47.76</td><td>48.43</td><td>39.74</td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>512</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=512L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>19.93</td><td>25.83</td><td>28.25</td><td>36.21</td><td>27.60</td><td>15.41</td><td>21.23</td><td>18.67</td><td>19.50</td><td>64.00</td><td>86.45</td><td>39.75</td><td>1.00</td><td>16.50</td><td>46.70</td><td>47.57</td><td>32.16</td></tr><tr><td>H2O</td><td>22.34</td><td>28.01</td><td>38.32</td><td>40.12</td><td>30.25</td><td>18.38</td><td>24.37</td><td>20.38</td><td>21.80</td><td>59.50</td><td>87.33</td><td>41.30</td><td>2.00</td><td>65.50</td><td>48.68</td><td>49.76</td><td>37.38</td></tr><tr><td>TOVA</td><td>25.06</td><td>31.69</td><td>44.22</td><td>44.90</td><td>32.48</td><td>23.44</td><td>24.33</td><td>19.81</td><td>21.77</td><td>71.50</td><td>88.46</td><td>42.39</td><td>0.00</td><td>77.50</td><td>44.54</td><td>45.66</td><td>39.86</td></tr><tr><td>SnapKV</td><td>24.88</td><td>32.92</td><td>47.31</td><td>45.23</td><td>31.78</td><td>23.08</td><td>24.60</td><td>21.80</td><td>21.52</td><td>65.50</td><td>88.61</td><td>40.43</td><td>0.50</td><td>88.50</td><td>50.59</td><td>50.22</td><td>41.09</td></tr><tr><td>PyramidKV</td><td>24.15</td><td>33.10</td><td>46.62</td><td>44.16</td><td>32.14</td><td>23.37</td><td>24.22</td><td>21.15</td><td>21.29</td><td>68.00</td><td>88.49</td><td>40.27</td><td>1.55</td><td>87.50</td><td>48.74</td><td>49.17</td><td>40.87</td></tr><tr><td>CAKE</td><td>25.82</td><td>34.24</td><td>46.93</td><td>45.34</td><td>31.71</td><td>23.38</td><td>25.81</td><td>21.47</td><td>22.41</td><td>68.00</td><td>88.46</td><td>41.27</td><td>0.50</td><td>90.00</td><td>49.04</td><td>49.67</td><td>41.50</td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>20.96</td><td>28.05</td><td>30.03</td><td>37.06</td><td>27.56</td><td>16.03</td><td>24.03</td><td>19.07</td><td>22.79</td><td>67.00</td><td>87.61</td><td>40.96</td><td>1.50</td><td>21.50</td><td>48.05</td><td>48.87</td><td>33.82</td></tr><tr><td>H2O</td><td>23.78</td><td>31.63</td><td>41.31</td><td>43.24</td><td>31.07</td><td>20.43</td><td>26.74</td><td>20.41</td><td>23.93</td><td>67.50</td><td>88.84</td><td>42.62</td><td>1.50</td><td>72.00</td><td>50.60</td><td>49.87</td><td>39.72</td></tr><tr><td>TOVA</td><td>26.97</td><td>34.51</td><td>45.58</td><td>44.32</td><td>32.58</td><td>22.83</td><td>26.91</td><td>20.75</td><td>23.49</td><td>75.00</td><td>88.66</td><td>43.17</td><td>1.00</td><td>91.00</td><td>47.51</td><td>47.06</td><td>41.96</td></tr><tr><td>SnapKV</td><td>26.63</td><td>35.78</td><td>48.11</td><td>45.75</td><td>32.20</td><td>23.37</td><td>26.71</td><td>21.84</td><td>23.18</td><td>70.50</td><td>88.61</td><td>41.37</td><td>0.50</td><td>88.00</td><td>50.60</td><td>51.79</td><td>42.18</td></tr><tr><td>PyramidKV</td><td>25.51</td><td>36.02</td><td>47.72</td><td>44.74</td><td>33.16</td><td>23.91</td><td>26.55</td><td>21.83</td><td>23.27</td><td>70.50</td><td>88.41</td><td>40.94</td><td>1.00</td><td>87.00</td><td>50.17</td><td>50.93</td><td>41.98</td></tr><tr><td>CAKE</td><td>26.09</td><td>36.34</td><td>48.11</td><td>45.97</td><td>32.39</td><td>23.49</td><td>27.56</td><td>21.45</td><td>24.03</td><td>72.50</td><td>88.61</td><td>42.71</td><td>0.00</td><td>91.50</td><td>51.06</td><td>51.25</td><td>42.69</td></tr><tr><td colspan="18">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>2048</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=2048L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>22.60</td><td>32.48</td><td>33.26</td><td>40.53</td><td>29.57</td><td>15.69</td><td>26.64</td><td>19.70</td><td>23.64</td><td>69.00</td><td>88.41</td><td>42.44</td><td>2.00</td><td>28.50</td><td>48.69</td><td>50.85</td><td>35.88</td></tr><tr><td>H2O</td><td>25.76</td><td>34.28</td><td>44.42</td><td>44.41</td><td>32.17</td><td>20.14</td><td>28.79</td><td>21.23</td><td>24.38</td><td>71.00</td><td>88.41</td><td>43.49</td><td>1.50</td><td>82.00</td><td>50.51</td><td>50.39</td><td>41.43</td></tr><tr><td>TOVA</td><td>27.48</td><td>37.20</td><td>47.47</td><td>45.25</td><td>33.14</td><td>23.73</td><td>29.37</td><td>21.73</td><td>24.52</td><td>75.00</td><td>88.66</td><td>43.33</td><td>1.00</td><td>82.00</td><td>49.08</td><td>50.18</td><td>42.45</td></tr><tr><td>SnapKV</td><td>26.43</td><td>37.60</td><td>48.27</td><td>45.37</td><td>33.08</td><td>24.02</td><td>28.81</td><td>21.43</td><td>24.40</td><td>73.50</td><td>88.36</td><td>42.34</td><td>1.00</td><td>85.50</td><td>49.62</td><td>51.28</td><td>42.56</td></tr><tr><td>PyramidKV</td><td>26.00</td><td>37.63</td><td>48.25</td><td>45.82</td><td>37.13</td><td>24.00</td><td>28.90</td><td>22.13</td><td>24.35</td><td>72.50</td><td>88.36</td><td>42.28</td><td>1.00</td><td>84.50</td><td>50.06</td><td>51.07</td><td>42.75</td></tr><tr><td>CAKE</td><td>25.43</td><td>37.84</td><td>48.30</td><td>45.60</td><td>32.21</td><td>24.14</td><td>30.00</td><td>21.83</td><td>24.35</td><td>74.50</td><td>88.36</td><td>43.38</td><td>0.50</td><td>89.00</td><td>50.68</td><td>51.48</td><td>42.98</td></tr></tbody></table>

表 8：在 Qwen2.5-7B-Instruct 和 Gemma-7B-Instruct 上对 LongBench 的 16 个数据集的性能比较。最佳结果以粗体突出显示,第二佳结果以下划线标注。

<table><tbody><tr><td rowspan="2">方法</td><td colspan="3">单文档问答</td><td colspan="3">多文档问答</td><td colspan="3">摘要生成</td><td colspan="3">小样本学习</td><td colspan="2">合成任务</td><td colspan="2">代码</td><td rowspan="2">平均值</td></tr><tr><td><p></p><p>NrtvQA</p><p></p></td><td><p></p><p>Qasper</p><p></p></td><td><p></p><p>MF-en</p><p></p></td><td><p></p><p>HotpotQA</p><p></p></td><td><p></p><p>2WikiMQA</p><p></p></td><td><p></p><p>Musique</p><p></p></td><td><p></p><p>GovReport</p><p></p></td><td><p></p><p>QMSum</p><p></p></td><td><p></p><p>MultiNews</p><p></p></td><td><p></p><p>TREC</p><p></p></td><td><p></p><p>TriviaQA</p><p></p></td><td><p></p><p>SAMSum</p><p></p></td><td><p></p><p>PCount</p><p></p></td><td><p></p><p>PR-en</p><p></p></td><td><p></p><p>Lcc</p><p></p></td><td><p></p><p>RB-P</p><p></p></td></tr><tr><td colspan="18">Qwen2.5-7B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>29.05</td><td>43.34</td><td>52.52</td><td>57.59</td><td>47.05</td><td>30.24</td><td>31.78</td><td>23.64</td><td>23.96</td><td>72.5</td><td>89.47</td><td>45.61</td><td>8.5</td><td>100.0</td><td>59.61</td><td>67.12</td><td>48.87</td></tr><tr><td colspan="18">Qwen2.5-7B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>18.80</td><td>23.57</td><td>26.71</td><td>40.69</td><td>37.20</td><td>16.24</td><td>15.70</td><td>18.01</td><td>12.61</td><td>42.50</td><td>81.22</td><td>40.10</td><td>8.50</td><td>25.00</td><td>46.77</td><td>47.47</td><td>31.32</td></tr><tr><td>H2O</td><td>22.73</td><td>24.52</td><td>31.04</td><td>43.89</td><td>40.19</td><td>18.92</td><td>18.28</td><td>19.82</td><td>16.03</td><td>42.00</td><td>83.11</td><td>41.88</td><td>8.50</td><td>96.50</td><td>50.39</td><td>55.05</td><td>38.30</td></tr><tr><td>TOVA</td><td>21.01</td><td>23.98</td><td>33.65</td><td>47.65</td><td>38.97</td><td>19.42</td><td>19.84</td><td>19.41</td><td>15.54</td><td>51.50</td><td>85.43</td><td>42.49</td><td>8.50</td><td>93.50</td><td>42.60</td><td>44.48</td><td>38.00</td></tr><tr><td>SnapKV</td><td>23.85</td><td>27.19</td><td>42.43</td><td>51.31</td><td>42.59</td><td>24.38</td><td>18.19</td><td>19.76</td><td>14.54</td><td>42.50</td><td>84.24</td><td>41.10</td><td>9.00</td><td>97.00</td><td>49.45</td><td>53.95</td><td>40.09</td></tr><tr><td>PyramidKV</td><td>19.56</td><td>23.39</td><td>37.72</td><td>48.33</td><td>38.33</td><td>19.53</td><td>15.10</td><td>19.32</td><td>12.05</td><td>42.00</td><td>83.29</td><td>38.84</td><td>9.00</td><td>84.50</td><td>47.87</td><td>50.39</td><td>36.83</td></tr><tr><td>CAKE</td><td>25.99</td><td>33.00</td><td>46.22</td><td>54.57</td><td>45.55</td><td>25.59</td><td>19.51</td><td>20.95</td><td>15.82</td><td>43.00</td><td>84.88</td><td>40.99</td><td>8.50</td><td>96.50</td><td>50.62</td><td>55.27</td><td>41.68</td></tr><tr><td colspan="18">Qwen2.5-7B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>22.72</td><td>29.42</td><td>31.47</td><td>43.57</td><td>38.18</td><td>17.99</td><td>24.33</td><td>19.47</td><td>22.46</td><td>61.00</td><td>87.53</td><td>43.79</td><td>8.50</td><td>34.00</td><td>55.17</td><td>58.43</td><td>37.38</td></tr><tr><td>H2O</td><td>26.45</td><td>34.94</td><td>40.49</td><td>48.63</td><td>42.02</td><td>22.27</td><td>25.67</td><td>20.90</td><td>22.41</td><td>59.00</td><td>87.83</td><td>45.07</td><td>8.50</td><td>98.48</td><td>59.77</td><td>63.88</td><td>44.14</td></tr><tr><td>TOVA</td><td>26.36</td><td>37.97</td><td>47.88</td><td>55.32</td><td>45.72</td><td>28.38</td><td>26.15</td><td>21.64</td><td>22.70</td><td>69.50</td><td>88.64</td><td>44.23</td><td>8.50</td><td>100.00</td><td>56.66</td><td>60.07</td><td>46.23</td></tr><tr><td>SnapKV</td><td>29.24</td><td>41.61</td><td>50.93</td><td>57.60</td><td>45.50</td><td>29.39</td><td>25.63</td><td>23.06</td><td>22.26</td><td>65.50</td><td>88.92</td><td>44.65</td><td>8.50</td><td>100.00</td><td>58.16</td><td>65.30</td><td>47.27</td></tr><tr><td>PyramidKV</td><td>29.34</td><td>38.60</td><td>50.17</td><td>55.67</td><td>45.12</td><td>27.82</td><td>23.26</td><td>22.16</td><td>20.55</td><td>62.50</td><td>86.85</td><td>43.26</td><td>8.50</td><td>100.00</td><td>57.76</td><td>61.99</td><td>45.85</td></tr><tr><td>CAKE</td><td>29.47</td><td>42.71</td><td>52.12</td><td>56.11</td><td>46.41</td><td>29.13</td><td>26.86</td><td>23.12</td><td>22.72</td><td>67.50</td><td>89.23</td><td>45.46</td><td>8.50</td><td>100.00</td><td>59.11</td><td>64.79</td><td>47.70</td></tr><tr><td colspan="18">Gemma-7B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>15.33</td><td>34.27</td><td>47.43</td><td>28.2</td><td>22.69</td><td>7.48</td><td>26.64</td><td>19.67</td><td>23.84</td><td>69.0</td><td>79.41</td><td>32.59</td><td>1.0</td><td>44.5</td><td>47.39</td><td>45.96</td><td>34.09</td></tr><tr><td colspan="18">Gemma-7B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>10.65</td><td>20.76</td><td>27.41</td><td>24.74</td><td>20.06</td><td>5.91</td><td>13.53</td><td>16.98</td><td>14.30</td><td>47.00</td><td>74.51</td><td>29.16</td><td>4.00</td><td>9.50</td><td>46.68</td><td>45.70</td><td>25.68</td></tr><tr><td>H2O</td><td>12.98</td><td>27.27</td><td>35.97</td><td>27.70</td><td>23.58</td><td>7.21</td><td>17.70</td><td>18.17</td><td>18.23</td><td>44.00</td><td>79.12</td><td>31.84</td><td>1.63</td><td>46.50</td><td>47.28</td><td>48.62</td><td>30.49</td></tr><tr><td>TOVA</td><td>13.73</td><td>27.38</td><td>42.38</td><td>28.73</td><td>23.34</td><td>7.80</td><td>17.06</td><td>17.76</td><td>17.61</td><td>57.50</td><td>79.65</td><td>31.35</td><td>1.50</td><td>49.00</td><td>41.85</td><td>43.22</td><td>31.24</td></tr><tr><td>SnapKV</td><td>12.98</td><td>27.53</td><td>42.90</td><td>29.69</td><td>25.45</td><td>7.01</td><td>17.14</td><td>18.29</td><td>17.65</td><td>50.00</td><td>79.07</td><td>31.54</td><td>0.57</td><td>48.50</td><td>47.64</td><td>49.20</td><td>31.57</td></tr><tr><td>PyramidKV</td><td>12.51</td><td>28.02</td><td>42.24</td><td>28.18</td><td>23.33</td><td>6.66</td><td>16.82</td><td>17.94</td><td>17.11</td><td>46.50</td><td>77.94</td><td>30.94</td><td>2.00</td><td>46.00</td><td>45.21</td><td>48.35</td><td>30.61</td></tr><tr><td>CAKE</td><td>14.09</td><td>30.33</td><td>44.33</td><td>28.63</td><td>24.47</td><td>6.70</td><td>18.20</td><td>18.83</td><td>18.98</td><td>53.00</td><td>79.54</td><td>32.14</td><td>1.50</td><td>48.00</td><td>48.71</td><td>50.59</td><td>32.38</td></tr><tr><td colspan="18">Gemma-7B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>13.23</td><td>27.04</td><td>29.08</td><td>25.39</td><td>22.15</td><td>5.67</td><td>20.94</td><td>17.74</td><td>21.97</td><td>67.50</td><td>79.28</td><td>33.64</td><td>1.50</td><td>11.50</td><td>49.80</td><td>49.25</td><td>29.73</td></tr><tr><td>H2O</td><td>13.39</td><td>30.25</td><td>41.23</td><td>28.75</td><td>24.41</td><td>7.31</td><td>22.85</td><td>18.68</td><td>22.73</td><td>66.50</td><td>79.78</td><td>33.12</td><td>1.57</td><td>44.50</td><td>49.49</td><td>48.55</td><td>33.32</td></tr><tr><td>TOVA</td><td>13.58</td><td>32.92</td><td>45.60</td><td>28.97</td><td>24.50</td><td>7.96</td><td>22.19</td><td>18.95</td><td>22.86</td><td>73.00</td><td>79.94</td><td>32.61</td><td>1.50</td><td>44.50</td><td>48.74</td><td>47.29</td><td>34.07</td></tr><tr><td>SnapKV</td><td>13.72</td><td>33.76</td><td>46.00</td><td>29.19</td><td>23.85</td><td>7.49</td><td>22.44</td><td>19.35</td><td>22.73</td><td>71.50</td><td>79.96</td><td>33.35</td><td>1.50</td><td>43.50</td><td>48.64</td><td>47.86</td><td>34.05</td></tr><tr><td>PyramidKV</td><td>14.32</td><td>33.24</td><td>46.35</td><td>28.75</td><td>23.51</td><td>6.91</td><td>21.66</td><td>19.37</td><td>22.47</td><td>66.00</td><td>78.95</td><td>33.52</td><td>1.00</td><td>43.50</td><td>47.43</td><td>48.07</td><td>33.44</td></tr><tr><td>CAKE</td><td>15.16</td><td>35.12</td><td>47.67</td><td>28.24</td><td>23.12</td><td>6.59</td><td>23.28</td><td>19.72</td><td>23.40</td><td>68.50</td><td>79.47</td><td>34.07</td><td>1.50</td><td>43.00</td><td>48.84</td><td>49.20</td><td>34.18</td></tr></tbody></table>

### F.2 在其他模型架构上的扩展评估

为了证明 CAKE 在不同模型架构上的通用性，我们在 Qwen2.5-7B-Instruct 和 Gemma-7B-Instruct 上进行了额外实验。实验在两种内存场景下进行：低内存设置（$B_{\text{total}}=128L$）和高内存设置（$B_{\text{total}}=1024L$）。如表 8 所示，与 Llama 和 Mistral 上的结果类似，CAKE 在 Qwen 和 Gemma 架构上，无论是低内存还是高内存场景下，都始终优于基线方法。CAKE 在低内存设置中表现出显著优势，通过合理分配缓存大小并使用更稳健的指标淘汰 KV 对。在高内存预算设置下，CAKE 实现了卓越的性能，在 Gemma 上甚至超过了全缓存基线（34.18 vs. 34.09）。这些结果进一步验证了 CAKE 在不同模型架构上的适应性，无论底层模型设计如何，都能保持其性能优势。

### F.3 大规模模型的扩展评估

我们进一步将实验扩展到参数规模从 13B 到 70B 的模型，包括 Llama2-13B-Chat、Qwen2.5-32B-Instruct 和 Llama3-70B-Instruct，在两种设置下进行测试：$B_{\text{total}}=128L$ 和 $B_{\text{total}}=1024L$。在表 9 中，CAKE 在所有模型规模上都优于基线方法。值得注意的是，在高内存设置（$B_{\text{total}}=1024L$）下，CAKE 甚至比完整缓存设置取得了更好的性能，无论是 Llama2-13B（29.98 对比 29.95）还是 Llama3-70B（45.83 对比 45.79），这表明我们的方法能够很好地扩展到更大的模型，同时保持其效率优势。

表 9：不同规模模型（13B 至 70B）在 LongBench 的 16 个数据集上的性能比较。最佳结果以粗体标出，次佳结果带下划线。

<table><tbody><tr><td rowspan="2">方法</td><td colspan="3">单文档问答</td><td colspan="3">多文档问答</td><td colspan="3">摘要</td><td colspan="3">少样本学习</td><td colspan="2">合成任务</td><td colspan="2">代码</td><td rowspan="2">平均</td></tr><tr><td><p></p><p>NrtvQA</p><p></p></td><td><p></p><p>Qasper</p><p></p></td><td><p></p><p>MF-en</p><p></p></td><td><p></p><p>HotpotQA</p><p></p></td><td><p></p><p>2WikiMQA</p><p></p></td><td><p></p><p>Musique</p><p></p></td><td><p></p><p>GovReport</p><p></p></td><td><p></p><p>QMSum</p><p></p></td><td><p></p><p>MultiNews</p><p></p></td><td><p></p><p>TREC</p><p></p></td><td><p></p><p>TriviaQA</p><p></p></td><td><p></p><p>SAMSum</p><p></p></td><td><p></p><p>PCount</p><p></p></td><td><p></p><p>PR-en</p><p></p></td><td><p></p><p>Lcc</p><p></p></td><td><p></p><p>RB-P</p><p></p></td></tr><tr><td colspan="18">Llama2-13B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>14.39</td><td>17.07</td><td>27.52</td><td>12.66</td><td>13.21</td><td>5.01</td><td>27.52</td><td>20.89</td><td>26.61</td><td>68.5</td><td>87.75</td><td>42.44</td><td>2.27</td><td>15.25</td><td>48.27</td><td>49.87</td><td>29.95</td></tr><tr><td colspan="18">Llama2-13B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>10.48</td><td>13.44</td><td>19.16</td><td>12.86</td><td>13.81</td><td>4.90</td><td>15.63</td><td>18.91</td><td>16.26</td><td>40.00</td><td>81.66</td><td>34.00</td><td>2.29</td><td>5.00</td><td>40.38</td><td>35.16</td><td>22.75</td></tr><tr><td>H2O</td><td>12.74</td><td>17.63</td><td>25.71</td><td>14.12</td><td>13.29</td><td>3.84</td><td>19.35</td><td>19.71</td><td>21.51</td><td>40.00</td><td>80.62</td><td>39.37</td><td>2.03</td><td>10.50</td><td>40.75</td><td>41.31</td><td>25.15</td></tr><tr><td>TOVA</td><td>11.18</td><td>13.55</td><td>19.65</td><td>13.61</td><td>13.20</td><td>3.95</td><td>17.46</td><td>18.17</td><td>16.51</td><td>58.00</td><td>88.77</td><td>38.91</td><td>2.36</td><td>7.50</td><td>40.10</td><td>37.21</td><td>25.01</td></tr><tr><td>SnapKV</td><td>13.33</td><td>14.73</td><td>24.34</td><td>13.47</td><td>15.10</td><td>4.68</td><td>20.37</td><td>20.01</td><td>20.44</td><td>42.00</td><td>86.71</td><td>38.35</td><td>3.21</td><td>11.50</td><td>43.07</td><td>42.28</td><td>25.85</td></tr><tr><td>PyramidKV</td><td>13.04</td><td>13.91</td><td>25.26</td><td>14.37</td><td>15.24</td><td>4.68</td><td>20.01</td><td>19.74</td><td>20.52</td><td>43.50</td><td>85.37</td><td>38.83</td><td>2.80</td><td>13.00</td><td>43.57</td><td>41.31</td><td>25.95</td></tr><tr><td>CAKE</td><td>12.19</td><td>17.17</td><td>27.28</td><td>13.12</td><td>14.73</td><td>4.33</td><td>20.04</td><td>20.14</td><td>20.74</td><td>42.00</td><td>87.75</td><td>40.60</td><td>2.96</td><td>12.50</td><td>45.52</td><td>43.95</td><td>26.56</td></tr><tr><td colspan="18">Llama2-13B-Chat, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>12.47</td><td>15.03</td><td>19.85</td><td>11.39</td><td>13.68</td><td>3.90</td><td>23.48</td><td>19.33</td><td>24.88</td><td>63.00</td><td>86.37</td><td>40.12</td><td>4.40</td><td>6.50</td><td>47.24</td><td>45.56</td><td>27.32</td></tr><tr><td>H2O</td><td>14.76</td><td>19.89</td><td>29.10</td><td>14.84</td><td>14.05</td><td>4.41</td><td>23.38</td><td>20.18</td><td>25.03</td><td>62.50</td><td>82.14</td><td>41.85</td><td>1.13</td><td>12.50</td><td>47.34</td><td>47.07</td><td>28.76</td></tr><tr><td>TOVA</td><td>13.69</td><td>16.10</td><td>24.41</td><td>12.79</td><td>13.43</td><td>4.96</td><td>23.81</td><td>20.22</td><td>24.99</td><td>69.00</td><td>88.15</td><td>42.18</td><td>3.19</td><td>13.25</td><td>46.71</td><td>48.77</td><td>29.10</td></tr><tr><td>SnapKV</td><td>14.39</td><td>17.87</td><td>27.99</td><td>12.94</td><td>13.51</td><td>4.95</td><td>24.65</td><td>20.74</td><td>25.08</td><td>68.50</td><td>86.47</td><td>42.26</td><td>2.62</td><td>14.00</td><td>48.27</td><td>49.42</td><td>29.60</td></tr><tr><td>PyramidKV</td><td>14.15</td><td>18.30</td><td>28.35</td><td>12.98</td><td>14.42</td><td>5.10</td><td>25.05</td><td>20.84</td><td>25.62</td><td>68.50</td><td>88.21</td><td>42.52</td><td>2.28</td><td>15.00</td><td>47.99</td><td>48.12</td><td>29.84</td></tr><tr><td>CAKE</td><td>15.33</td><td>17.84</td><td>29.05</td><td>13.99</td><td>14.30</td><td>5.46</td><td>24.43</td><td>20.60</td><td>25.29</td><td>68.00</td><td>87.42</td><td>42.58</td><td>3.14</td><td>15.50</td><td>48.40</td><td>48.41</td><td>29.98</td></tr><tr><td colspan="18">Qwen2.5-32B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>29.25</td><td>45.24</td><td>51.9</td><td>63.31</td><td>61.5</td><td>38.15</td><td>30.33</td><td>23.38</td><td>23.01</td><td>73.5</td><td>87.86</td><td>45.36</td><td>12.0</td><td>100.0</td><td>51.3</td><td>38.17</td><td>48.39</td></tr><tr><td colspan="18">Qwen2.5-32B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>16.26</td><td>22.62</td><td>25.95</td><td>44.14</td><td>47.57</td><td>23.37</td><td>15.66</td><td>17.50</td><td>13.22</td><td>41.50</td><td>81.47</td><td>38.03</td><td>12.00</td><td>58.04</td><td>43.51</td><td>32.46</td><td>33.33</td></tr><tr><td>H2O</td><td>24.03</td><td>24.48</td><td>31.10</td><td>52.53</td><td>52.38</td><td>30.84</td><td>17.00</td><td>19.67</td><td>16.27</td><td>43.00</td><td>83.64</td><td>41.41</td><td>12.22</td><td>94.58</td><td>45.85</td><td>34.35</td><td>38.96</td></tr><tr><td>TOVA</td><td>25.53</td><td>27.73</td><td>38.07</td><td>57.08</td><td>54.92</td><td>32.92</td><td>19.28</td><td>17.47</td><td>15.08</td><td>60.50</td><td>77.55</td><td>41.02</td><td>11.81</td><td>97.58</td><td>38.05</td><td>26.75</td><td>40.08</td></tr><tr><td>SnapKV</td><td>21.28</td><td>26.68</td><td>40.43</td><td>56.74</td><td>55.61</td><td>33.75</td><td>17.15</td><td>19.65</td><td>14.55</td><td>48.50</td><td>86.46</td><td>40.86</td><td>12.50</td><td>95.58</td><td>45.75</td><td>33.55</td><td>40.56</td></tr><tr><td>PyramidKV</td><td>18.31</td><td>24.62</td><td>36.85</td><td>55.30</td><td>55.40</td><td>32.38</td><td>15.33</td><td>18.02</td><td>13.15</td><td>46.50</td><td>84.50</td><td>39.62</td><td>11.50</td><td>88.83</td><td>44.05</td><td>31.76</td><td>38.51</td></tr><tr><td>CAKE</td><td>24.03</td><td>29.35</td><td>41.64</td><td>57.42</td><td>57.37</td><td>31.85</td><td>18.54</td><td>20.42</td><td>16.26</td><td>50.00</td><td>82.90</td><td>40.63</td><td>12.50</td><td>97.42</td><td>46.59</td><td>33.86</td><td>41.30</td></tr><tr><td colspan="18">Qwen2.5-32B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>21.42</td><td>29.11</td><td>31.07</td><td>46.44</td><td>47.31</td><td>26.17</td><td>23.76</td><td>19.07</td><td>21.68</td><td>63.50</td><td>86.12</td><td>42.61</td><td>12.50</td><td>63.08</td><td>49.84</td><td>36.13</td><td>38.74</td></tr><tr><td>H2O</td><td>25.96</td><td>32.84</td><td>40.35</td><td>56.46</td><td>55.57</td><td>32.91</td><td>25.06</td><td>21.02</td><td>21.94</td><td>60.50</td><td>86.63</td><td>44.85</td><td>12.50</td><td>97.58</td><td>50.96</td><td>37.15</td><td>43.89</td></tr><tr><td>TOVA</td><td>29.38</td><td>40.61</td><td>48.18</td><td>59.65</td><td>60.91</td><td>34.77</td><td>24.86</td><td>20.69</td><td>22.03</td><td>73.00</td><td>87.34</td><td>45.09</td><td>12.00</td><td>100.00</td><td>49.11</td><td>35.90</td><td>46.47</td></tr><tr><td>SnapKV</td><td>29.93</td><td>42.29</td><td>50.00</td><td>61.97</td><td>61.37</td><td>37.22</td><td>25.01</td><td>22.47</td><td>21.94</td><td>69.50</td><td>87.31</td><td>44.42</td><td>12.50</td><td>100.00</td><td>51.54</td><td>37.32</td><td>47.17</td></tr><tr><td>PyramidKV</td><td>29.39</td><td>41.56</td><td>49.31</td><td>63.12</td><td>61.52</td><td>38.25</td><td>22.47</td><td>21.87</td><td>18.36</td><td>70.50</td><td>87.78</td><td>44.01</td><td>11.83</td><td>100.00</td><td>50.27</td><td>37.38</td><td>46.73</td></tr><tr><td>CAKE</td><td>30.77</td><td>44.49</td><td>50.73</td><td>61.59</td><td>60.60</td><td>37.39</td><td>25.86</td><td>22.77</td><td>22.18</td><td>72.50</td><td>87.78</td><td>43.84</td><td>12.12</td><td>100.00</td><td>51.13</td><td>37.71</td><td>47.59</td></tr><tr><td colspan="18">Llama3-70B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>26.08</td><td>47.26</td><td>49.73</td><td>49.61</td><td>54.84</td><td>27.51</td><td>31.01</td><td>22.48</td><td>27.99</td><td>73.5</td><td>92.88</td><td>45.21</td><td>11.0</td><td>68.5</td><td>37.72</td><td>67.28</td><td>45.79</td></tr><tr><td colspan="18">Llama3-70B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>128</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=128L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>22.33</td><td>28.13</td><td>28.07</td><td>42.85</td><td>50.73</td><td>22.18</td><td>17.75</td><td>20.02</td><td>18.23</td><td>44.00</td><td>82.95</td><td>40.05</td><td>11.50</td><td>67.50</td><td>44.44</td><td>59.76</td><td>37.53</td></tr><tr><td>H2O</td><td>24.92</td><td>29.15</td><td>36.50</td><td>45.98</td><td>50.40</td><td>24.52</td><td>19.38</td><td>20.61</td><td>21.40</td><td>43.50</td><td>91.78</td><td>42.90</td><td>10.55</td><td>70.15</td><td>46.92</td><td>63.45</td><td>40.13</td></tr><tr><td>TOVA</td><td>20.61</td><td>25.79</td><td>30.59</td><td>43.67</td><td>47.05</td><td>24.33</td><td>6.18</td><td>17.45</td><td>18.22</td><td>58.50</td><td>91.52</td><td>37.04</td><td>7.46</td><td>34.62</td><td>41.71</td><td>51.35</td><td>34.76</td></tr><tr><td>SnapKV</td><td>25.29</td><td>33.37</td><td>44.25</td><td>48.01</td><td>52.93</td><td>27.01</td><td>18.90</td><td>21.53</td><td>20.80</td><td>48.50</td><td>91.63</td><td>41.53</td><td>7.50</td><td>68.00</td><td>45.87</td><td>64.16</td><td>41.20</td></tr><tr><td>PyramidKV</td><td>25.87</td><td>34.16</td><td>41.26</td><td>48.55</td><td>52.24</td><td>24.19</td><td>19.17</td><td>21.20</td><td>21.02</td><td>46.50</td><td>91.43</td><td>41.90</td><td>9.00</td><td>68.00</td><td>46.52</td><td>63.02</td><td>40.88</td></tr><tr><td>CAKE</td><td>25.21</td><td>39.26</td><td>44.39</td><td>47.47</td><td>54.48</td><td>27.22</td><td>21.26</td><td>22.37</td><td>22.25</td><td>57.00</td><td>91.28</td><td>43.69</td><td>10.00</td><td>67.50</td><td>44.41</td><td>64.16</td><td>42.62</td></tr><tr><td colspan="18">Llama3-70B-Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>StreamingLLM</td><td>25.18</td><td>35.93</td><td>32.89</td><td>45.57</td><td>49.49</td><td>21.63</td><td>24.42</td><td>20.28</td><td>26.03</td><td>66.00</td><td>91.32</td><td>43.53</td><td>11.00</td><td>68.00</td><td>42.61</td><td>65.87</td><td>41.86</td></tr><tr><td>H2O</td><td>26.66</td><td>41.54</td><td>44.56</td><td>47.47</td><td>53.84</td><td>26.26</td><td>26.05</td><td>21.52</td><td>26.75</td><td>67.00</td><td>92.88</td><td>44.90</td><td>11.00</td><td>68.00</td><td>40.43</td><td>69.09</td><td>44.25</td></tr><tr><td>TOVA</td><td>27.03</td><td>45.73</td><td>47.61</td><td>49.77</td><td>55.54</td><td>27.02</td><td>26.04</td><td>21.59</td><td>26.58</td><td>73.00</td><td>92.95</td><td>46.24</td><td>11.00</td><td>68.00</td><td>39.76</td><td>62.59</td><td>45.03</td></tr><tr><td>SnapKV</td><td>26.63</td><td>45.96</td><td>47.66</td><td>48.57</td><td>54.92</td><td>27.60</td><td>26.31</td><td>22.34</td><td>26.75</td><td>72.00</td><td>92.88</td><td>45.10</td><td>10.00</td><td>68.50</td><td>40.72</td><td>67.22</td><td>45.20</td></tr><tr><td>PyramidKV</td><td>26.99</td><td>45.44</td><td>48.01</td><td>49.04</td><td>54.17</td><td>27.37</td><td>26.08</td><td>22.45</td><td>26.22</td><td>73.00</td><td>91.95</td><td>45.10</td><td>10.50</td><td>68.50</td><td>38.44</td><td>67.95</td><td>45.08</td></tr><tr><td>CAKE</td><td>26.95</td><td>46.94</td><td>48.51</td><td>47.91</td><td>55.98</td><td>27.46</td><td>26.39</td><td>22.44</td><td>27.44</td><td>73.50</td><td>92.44</td><td>45.60</td><td>11.00</td><td>68.00</td><td>44.23</td><td>68.47</td><td>45.83</td></tr></tbody></table>

## 附录 G：NeedleBench 扩展实验结果

在本节中，我们提供了在 NeedleBench [^24] 上更详细的实验结果，使用 Mistral-7B-Instruct-v0.3 [^19] 和 Llama3.1-8B-Instruct [^15] 作为骨干大语言模型。我们在 NeedleBench 上考察了三种不同的任务：(1) 单针检索（S-RT）：评估在大量文本中定位单个细节的精确度。(2) 多针检索（M-RT）：评估对分散在长文本中的多个相关信息片段的检索能力。(3) 多针推理（M-RS）：通过从扩展上下文中提取多个信息元素来回答问题，衡量复杂推理能力。

所有实验均严格遵循原始 NeedleBench 协议进行：使用 Levenshtein 距离来测量预测与参考答案之间的相似度。每个案例重复十次以确保得分稳定，结果采用加权平均得到总体得分，为每个任务提供平衡的表征。

**Mistral-7B-Instruct-v0.3 上的结果。** 表 10 和表 11 中呈现的结果表明，CAKE 在所有评估任务中始终优于其他 KV 缓存淘汰方法。与完整缓存基线相比，CAKE 的性能得分下降幅度最小。CAKE 的鲁棒性在所有测试的缓存大小上都很明显，在多针检索任务中表现出特别显著的改进（图 10 和图 11）。这种优越的性能表明 CAKE 增强了对长上下文中注意力变化的容忍能力，这可归因于其淘汰策略同时结合了持续重要性和注意力变化性。CAKE 中使用的提议指标和策略证明即使在受限的缓存条件下也能有效地保持性能。

**Llama3.1-8B-Instruct 上的结果。** 我们进一步在 Llama3.1-8B-Instruct 上使用 NeedleBench 32K 评估 CAKE 的性能。表 12 中呈现的结果展示了 CAKE 在所有三个任务上的全面优势，图 12 展示了 CAKE 在多基准测试任务上的出色表现，证实了其在具有分组查询注意力架构的模型上同样有效。

总体而言，CAKE 在两个模型和各种缓存大小上都实现了更好的整体性能，特别是在多针检索任务上。然而，在极小的缓存大小预算下，多针检索任务的性能会出现急剧下降。这可能归因于严格的缓存限制不足以支持多个针头所需的信息。尽管如此，与其他方法相比，CAKE 在缓解此问题方面表现出优越的能力。未来的研究应专注于探索更复杂的 KV 对保留方法，因为这仍然是进一步改进的有前景方向。

表 10：在 Mistral-7B-Instruct-v0.3 上对 NeedleBench 32K 基准测试三个子任务的性能比较。最佳结果以粗体突出显示，次佳结果带下划线。

<table><tbody><tr><td rowspan="2">方法</td><td colspan="3">单针检索</td><td colspan="3">多针检索</td><td colspan="3">多针推理</td><td rowspan="2">总体</td></tr><tr><td>中文</td><td>英文</td><td>总体</td><td>中文</td><td>英文</td><td>总体</td><td>中文</td><td>英文</td><td>总体</td></tr><tr><td colspan="11">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>91.72</td><td>83.01</td><td>87.37</td><td>90.36</td><td>96.95</td><td>93.66</td><td>55.64</td><td>45.89</td><td>50.77</td><td>78.28</td></tr><tr><td colspan="11">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>59.20</td><td>39.75</td><td>49.48</td><td>39.50</td><td>32.91</td><td>36.20</td><td>36.95</td><td>46.58</td><td>41.76</td><td>43.18</td></tr><tr><td>SnapKV</td><td>91.73</td><td>90.25</td><td>90.99</td><td>32.27</td><td>81.59</td><td>56.93</td><td>48.87</td><td>44.34</td><td>46.61</td><td>67.46</td></tr><tr><td>PyramidKV</td><td>91.94</td><td>90.69</td><td>91.32</td><td>25.23</td><td>70.55</td><td>47.89</td><td>47.68</td><td>45.32</td><td>46.50</td><td>64.84</td></tr><tr><td>CAKE</td><td>89.43</td><td>89.89</td><td>89.66</td><td>51.68</td><td>90.32</td><td>71.00</td><td>52.50</td><td>45.57</td><td>49.04</td><td>71.87</td></tr><tr><td colspan="11">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>512</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=512L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>60.87</td><td>38.44</td><td>49.66</td><td>4.50</td><td>12.68</td><td>8.59</td><td>36.21</td><td>46.15</td><td>41.18</td><td>34.79</td></tr><tr><td>SnapKV</td><td>91.21</td><td>90.49</td><td>90.85</td><td>4.95</td><td>33.32</td><td>19.14</td><td>43.88</td><td>45.20</td><td>44.54</td><td>55.44</td></tr><tr><td>PyramidKV</td><td>90.06</td><td>88.42</td><td>89.24</td><td>3.50</td><td>17.91</td><td>10.70</td><td>42.43</td><td>45.77</td><td>44.10</td><td>52.14</td></tr><tr><td>CAKE</td><td>89.97</td><td>92.06</td><td>91.01</td><td>26.18</td><td>70.91</td><td>48.55</td><td>47.60</td><td>46.28</td><td>46.94</td><td>65.05</td></tr><tr><td colspan="11">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>256</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=256L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>66.54</td><td>40.69</td><td>53.61</td><td>0.23</td><td>4.64</td><td>2.43</td><td>34.61</td><td>47.74</td><td>41.17</td><td>34.53</td></tr><tr><td>SnapKV</td><td>89.27</td><td>89.10</td><td>89.18</td><td>0.59</td><td>2.95</td><td>1.77</td><td>35.67</td><td>47.10</td><td>41.39</td><td>48.62</td></tr><tr><td>PyramidKV</td><td>81.51</td><td>84.87</td><td>83.19</td><td>0.18</td><td>4.27</td><td>2.23</td><td>33.41</td><td>46.90</td><td>40.16</td><td>45.99</td></tr><tr><td>CAKE</td><td>90.33</td><td>89.83</td><td>90.08</td><td>1.27</td><td>7.50</td><td>4.39</td><td>39.03</td><td>47.21</td><td>43.12</td><td>50.29</td></tr></tbody></table>

表 11：在 Mistral-7B-Instruct-v0.3 上对 NeedleBench 8K 基准测试三个子任务的性能比较。最佳结果以粗体突出显示，次佳结果带下划线。

<table><tbody><tr><td rowspan="2">方法</td><td colspan="3">单针检索</td><td colspan="3">多针检索</td><td colspan="3">多针推理</td><td rowspan="2">总体</td></tr><tr><td>中文</td><td>英文</td><td>总体</td><td>中文</td><td>英文</td><td>总体</td><td>中文</td><td>英文</td><td>总体</td></tr><tr><td colspan="11">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>98.33</td><td>84.96</td><td>91.65</td><td>98.25</td><td>96.85</td><td>97.55</td><td>63.59</td><td>57.14</td><td>60.37</td><td>84.03</td></tr><tr><td colspan="11">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>77.93</td><td>54.86</td><td>66.39</td><td>5.15</td><td>42.20</td><td>23.67</td><td>43.55</td><td>57.39</td><td>50.47</td><td>48.80</td></tr><tr><td>SnapKV</td><td>97.66</td><td>89.92</td><td>93.79</td><td>12.25</td><td>50.65</td><td>31.45</td><td>57.38</td><td>57.52</td><td>57.45</td><td>64.19</td></tr><tr><td>PyramidKV</td><td>98.68</td><td>87.55</td><td>93.11</td><td>9.95</td><td>37.65</td><td>23.80</td><td>55.59</td><td>56.77</td><td>56.18</td><td>61.24</td></tr><tr><td>CAKE</td><td>98.20</td><td>90.27</td><td>94.24</td><td>53.80</td><td>87.25</td><td>70.53</td><td>57.75</td><td>57.57</td><td>57.66</td><td>76.15</td></tr><tr><td colspan="11">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>512</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=512L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>72.73</td><td>50.71</td><td>61.72</td><td>0.85</td><td>2.75</td><td>1.80</td><td>39.79</td><td>57.86</td><td>48.82</td><td>39.87</td></tr><tr><td>SnapKV</td><td>98.11</td><td>90.58</td><td>94.35</td><td>2.25</td><td>3.85</td><td>3.05</td><td>52.71</td><td>57.78</td><td>55.25</td><td>55.23</td></tr><tr><td>PyramidKV</td><td>97.45</td><td>87.87</td><td>92.66</td><td>1.25</td><td>3.00</td><td>2.12</td><td>49.23</td><td>58.52</td><td>53.87</td><td>53.86</td></tr><tr><td>CAKE</td><td>98.08</td><td>92.33</td><td>95.20</td><td>16.60</td><td>45.25</td><td>30.93</td><td>52.78</td><td>58.48</td><td>55.63</td><td>64.05</td></tr><tr><td colspan="11">Mistral-7B-Instruct-v0.3, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>256</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=256L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>74.35</td><td>48.40</td><td>61.37</td><td>0.20</td><td>0.20</td><td>0.20</td><td>37.38</td><td>57.87</td><td>47.62</td><td>38.90</td></tr><tr><td>SnapKV</td><td>97.47</td><td>91.89</td><td>94.68</td><td>0.60</td><td>0.50</td><td>0.55</td><td>42.28</td><td>57.93</td><td>50.10</td><td>53.07</td></tr><tr><td>PyramidKV</td><td>92.02</td><td>88.24</td><td>90.13</td><td>0.30</td><td>0.55</td><td>0.43</td><td>39.88</td><td>57.02</td><td>48.45</td><td>50.71</td></tr><tr><td>CAKE</td><td>97.22</td><td>91.93</td><td>94.57</td><td>1.00</td><td>1.45</td><td>1.22</td><td>44.21</td><td>58.73</td><td>51.47</td><td>53.64</td></tr></tbody></table>

![Refer to caption](https://arxiv.org/html/2503.12491v2/mistral_32K_full.png)

(a) Mistral-7B-Instruct-v0.3 完整缓存基线

![Refer to caption](https://arxiv.org/html/2503.12491v2/mistral_32K_h2o512.png)

(a) H2O：缓存预算 B total = 512 L B\_{\\text{total}}=512L

表 12：在 Llama3.1-8B Instruct 上对 NeedleBench 32K 基准测试三个子任务的性能比较。最佳结果以粗体突出显示，次佳结果带下划线。

<table><tbody><tr><td rowspan="2">方法</td><td colspan="3">单针检索</td><td colspan="3">多针检索</td><td colspan="3">多针推理</td><td rowspan="2">总体</td></tr><tr><td>中文</td><td>英文</td><td>总体</td><td>中文</td><td>英文</td><td>总体</td><td>中文</td><td>英文</td><td>总体</td></tr><tr><td colspan="11">Llama3.1-8B Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mi>F</mi> <mo></mo><mi>u</mi> <mo></mo><mi>l</mi> <mo></mo><mi>l</mi></mrow></mrow> <annotation>B_{\text{total}}=Full</annotation></semantics></math></td></tr><tr><td>Full</td><td>100.00</td><td>82.99</td><td>91.49</td><td>99.64</td><td>99.77</td><td>99.70</td><td>72.50</td><td>77.70</td><td>75.10</td><td>89.04</td></tr><tr><td colspan="11">Llama3.1-8B Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>1024</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=1024L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>89.51</td><td>66.59</td><td>78.05</td><td>89.45</td><td>91.77</td><td>90.61</td><td>54.52</td><td>71.91</td><td>63.21</td><td>77.37</td></tr><tr><td>SnapKV</td><td>99.90</td><td>84.21</td><td>92.06</td><td>86.68</td><td>98.23</td><td>92.45</td><td>71.11</td><td>73.29</td><td>72.20</td><td>86.22</td></tr><tr><td>PyramidKV</td><td>100.00</td><td>85.53</td><td>92.76</td><td>56.77</td><td>88.55</td><td>72.66</td><td>71.59</td><td>76.16</td><td>73.87</td><td>81.07</td></tr><tr><td>CAKE</td><td>100.00</td><td>84.02</td><td>92.01</td><td>89.41</td><td>98.91</td><td>94.16</td><td>69.29</td><td>73.42</td><td>71.35</td><td>86.46</td></tr><tr><td colspan="11">Llama3.1-8B Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>512</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=512L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>88.14</td><td>66.08</td><td>77.11</td><td>30.05</td><td>80.14</td><td>55.09</td><td>50.97</td><td>73.20</td><td>62.08</td><td>66.00</td></tr><tr><td>SnapKV</td><td>99.90</td><td>84.30</td><td>92.10</td><td>36.09</td><td>78.05</td><td>57.07</td><td>69.20</td><td>73.41</td><td>71.31</td><td>75.35</td></tr><tr><td>PyramidKV</td><td>100.00</td><td>86.17</td><td>93.09</td><td>11.00</td><td>49.36</td><td>30.18</td><td>68.72</td><td>77.13</td><td>72.93</td><td>68.17</td></tr><tr><td>CAKE</td><td>100.00</td><td>82.07</td><td>91.04</td><td>47.36</td><td>85.68</td><td>66.52</td><td>67.67</td><td>71.15</td><td>69.41</td><td>77.19</td></tr><tr><td colspan="11">Llama3.1-8B Instruct, <math><semantics><mrow><msub><mi>B</mi> <mtext>total</mtext></msub> <mo>=</mo> <mrow><mn>256</mn> <mo></mo><mi>L</mi></mrow></mrow> <annotation>B_{\text{total}}=256L</annotation></semantics></math></td></tr><tr><td>H2O</td><td>88.54</td><td>69.61</td><td>79.08</td><td>4.95</td><td>6.23</td><td>5.59</td><td>50.11</td><td>72.86</td><td>61.49</td><td>51.75</td></tr><tr><td>SnapKV</td><td>99.90</td><td>82.90</td><td>91.40</td><td>4.05</td><td>8.45</td><td>6.25</td><td>66.68</td><td>74.48</td><td>70.58</td><td>59.61</td></tr><tr><td>PyramidKV</td><td>100.00</td><td>85.07</td><td>92.53</td><td>1.91</td><td>6.09</td><td>4.00</td><td>64.55</td><td>76.14</td><td>70.34</td><td>59.32</td></tr><tr><td>CAKE</td><td>99.81</td><td>81.92</td><td>90.86</td><td>6.36</td><td>27.64</td><td>17.00</td><td>64.57</td><td>68.61</td><td>66.59</td><td>61.42</td></tr></tbody></table>

![Refer to caption](https://arxiv.org/html/2503.12491v2/llama3_1_32K_full.png)

(a) Llama3.1-8B-Instruct 完整缓存基线

表 13：提示预填充和 token 解码延迟比较。

<table><tbody><tr><td>预填充+解码长度</td><td>方法</td><td>总体生成时间（秒）</td><td>提示预填充时间（秒）</td><td>解码时间（秒）</td><td>每 token 解码时间（毫秒）</td></tr><tr><td rowspan="4">7168+1024</td><td>SnapKV</td><td>33.74</td><td>0.71</td><td>33.03</td><td>32.25</td></tr><tr><td>PyramidKV</td><td>32.29</td><td>0.78</td><td>31.50</td><td>30.77</td></tr><tr><td>CAKE</td><td>31.77</td><td>0.81</td><td>30.96</td><td>30.24</td></tr><tr><td>Full Cache</td><td>34.54</td><td>0.70</td><td>33.83</td><td>33.04</td></tr><tr><td rowspan="4">15360+1024</td><td>SnapKV</td><td>34.78</td><td>1.66</td><td>33.12</td><td>32.34</td></tr><tr><td>PyramidKV</td><td>33.02</td><td>1.73</td><td>31.29</td><td>30.56</td></tr><tr><td>CAKE</td><td>32.96</td><td>1.77</td><td>31.19</td><td>30.46</td></tr><tr><td>Full Cache</td><td>50.71</td><td>1.66</td><td>49.06</td><td>47.91</td></tr><tr><td rowspan="4">31744+1024</td><td>SnapKV</td><td>37.27</td><td>4.13</td><td>33.15</td><td>32.37</td></tr><tr><td>PyramidKV</td><td>35.78</td><td>4.20</td><td>31.58</td><td>30.84</td></tr><tr><td>CAKE</td><td>36.42</td><td>4.29</td><td>32.12</td><td>31.37</td></tr><tr><td>Full Cache</td><td>86.42</td><td>4.14</td><td>82.28</td><td>80.35</td></tr><tr><td rowspan="4">64512+1024</td><td>SnapKV</td><td>44.29</td><td>11.33</td><td>32.96</td><td>32.19</td></tr><tr><td>PyramidKV</td><td>43.11</td><td>11.48</td><td>31.63</td><td>30.89</td></tr><tr><td>CAKE</td><td>43.10</td><td>11.47</td><td>31.63</td><td>30.89</td></tr><tr><td>Full Cache</td><td>176.95</td><td>11.42</td><td>165.53</td><td>161.65</td></tr><tr><td rowspan="4">130048+1024</td><td>SnapKV</td><td>68.98</td><td>35.38</td><td>33.60</td><td>32.81</td></tr><tr><td>PyramidKV</td><td>67.61</td><td>35.51</td><td>32.10</td><td>31.35</td></tr><tr><td>CAKE</td><td>66.83</td><td>35.55</td><td>31.28</td><td>30.54</td></tr><tr><td>Full Cache</td><td>364.15</td><td>35.86</td><td>328.28</td><td>320.59</td></tr></tbody></table>

## 附录 H：效率的额外实验与分析

在本节中，我们提供了提示预填充和 token 解码过程中的详细时间分解，以更好地评估 CAKE 在不同推理阶段相对于其他 KV 淘汰方法（包括采用各种分配策略的 SnapKV 和 PyramidKV）的有效性。所有方法均使用 Mistral-7B-Instruct-v0.3 实现为 FlashAttention-2 [^13] 的扩展，它们的性能与使用 FlashAttention 的完整缓存基线进行了基准测试。为了更精确地测量整个文本生成阶段的计算时间，我们分别评估了提示预填充时间和自回归解码的持续时间。通过将生成 token 数量固定为 1024，实验模拟了大语言模型中典型的长上下文处理场景，其特征是冗长的输入和简洁的输出。

如表 13 所示，CAKE、SnapKV 和 PyramidKV 在显著降低解码阶段延迟的同时，实现了相当的提示预填充时间。对于采用固定分配策略的 SnapKV 和 PyramidKV，提示预填充阶段需要等待 KV 缓存并对每层执行一次淘汰操作，总共进行 $L$ 次淘汰操作。然而，与计算密集型的预填充阶段相比，淘汰操作相对廉价，可以认为是可忽略的。值得注意的是，虽然 CAKE 使用了基于偏好引导的级联缓存管理，但它实现了与采用固定分配策略的 SnapKV 和 PyramidKV 相似的时间。这归因于层间 KV 缓存淘汰的可并行化执行（算法 1，第 9-14 行），使得动态更新过程可以整合到单次淘汰操作中。因此，总执行时间最终等同于执行 $L$ 次淘汰操作。

## 附录 I：额外的消融研究

### I.1 方法组件的消融研究

在本节中，我们在 LongBench 上进行消融研究，以分析我们方法中每个组件的贡献。这些研究突出了我们设计选择的重要性，重点关注两个关键方面：(1) 偏好优先的自适应分配策略，结合了空间影响的注意力分散度（$\mathcal{H}$）和时间动态的注意力变化（$\mathcal{V}$），以及 (2) 容忍注意力变化的淘汰指标，整合了用于识别持续重要 token 的平均注意力分数（Mean）和用于捕获动态注意力变化的注意力方差（Var）。

如表 14 所示，纳入每个额外组件都会带来明显的性能提升，证明了我们方法的协同效应。当同时包含 $\mathcal{H}$ 和 $\mathcal{V}$ 时，偏好优先的自适应分配策略将性能从 28.14 提高到 28.82，强调了捕获空间和时间注意力动态的重要性。这突显了我们的方法如何超越传统的均匀策略，通过基于复杂的层级注意力模式来定制缓存分配。此外，在淘汰指标中纳入注意力方差（Var）通过考虑注意力波动显著增强了性能，将平均性能进一步提高到 29.29。这证实了同时处理注意力的空间分布和时间演变对于有效的 KV 缓存管理至关重要，特别是在动态注意力模式严重影响性能的长上下文场景中。我们的综合方法成功地平衡了这些因素，与忽视这些细微注意力特征的方法相比，产生了优越的结果。

表 14：我们方法不同组件的消融研究。实验在 Llama2-7b-Chat 上进行，总缓存预算为 $B_{\textbf{total}}=128L$。

<table><tbody><tr><td colspan="2">分配策略</td><td colspan="2">淘汰指标</td><td rowspan="2">平均</td></tr><tr><td><math><semantics><mi>ℋ</mi> <annotation>\mathcal{H}</annotation></semantics></math></td><td><math><semantics><mi>𝒱</mi> <annotation>\mathcal{V}</annotation></semantics></math></td><td>Mean</td><td>Var</td></tr><tr><td></td><td></td><td>✓</td><td></td><td>28.07</td></tr><tr><td>✓</td><td></td><td>✓</td><td></td><td>28.14</td></tr><tr><td>✓</td><td>✓</td><td>✓</td><td></td><td>28.82</td></tr><tr><td>✓</td><td>✓</td><td>✓</td><td>✓</td><td>29.29</td></tr></tbody></table>

### I.2 温度参数的影响

在本节中，我们考察了温度参数 $\tau_{1}$ 和 $\tau_{2}$ 的影响，这些参数调节了我们的偏好优先自适应分配策略中注意力分散度和变化的影响。我们在 LLama3.1-8B-Instruct 和 Mistral-7B-Instruct-v0.3 模型上评估了各种设置，使用 $B_{\text{total}}=128L$ 的缓存预算。我们的方法与 SnapKV（一种采用均匀缓存分配的最先进 KV 淘汰方法）进行比较，后者作为我们的基线。如图 13 所示，在两个模型的不同配置下，我们的方法始终优于基线。Mistral-7B-Instruct-v0.3 达到了 37.33 的峰值性能（基线：35.81），而 LLama3.1-8B-Instruct 达到了 43.39（基线：42.53），证明了我们策略的鲁棒性和有效性。虽然我们的方法本质上是鲁棒的，但我们发现对 $\tau_{1}$ 和 $\tau_{2}$ 进行简单、低成本的调整可以进一步增强性能。这些调整允许更好地捕获模型特定的注意力模式，优化缓存分配而无需昂贵的重新训练或广泛的超参数搜索。这一特性在工业部署中特别有价值，在受限内存预算下需要优化特定模型，为生产环境中的资源高效推理提供了实用的解决方案。

(a) Llama3.1-8B-Instruct

(b) Mistral-8B-Instruct

图 13：Mistral-7B-Instruct-v0.3 和 Llama3.1-8B-Instruct 模型的不同 $\tau_{1}$ 和 $\tau_{2}$ 配置的性能比较。图表显示了改变 $\tau_{1}$ 和 $\tau_{2}$ 对模型性能的影响，标出了基线（SnapKV）和最佳得分。

## 附录 J 注意力动态的额外详细分析与可视化

在本节中，我们通过呈现各个维度注意力权重的详细可视化，对注意力模式的差异进行更直观和全面的分析。为了说明不同层级之间的变化，我们通过聚合每个注意力头的注意力权重，可视化了模型在所有层级上的注意力权重。我们还通过在 Llama3 和 Mistral 上进行实验，突出了不同模型之间注意力的差异。为了展示不同输入上下文中的注意力差异，我们在 Llama3 上可视化了不同任务类型的注意力权重，包括单文档问答、摘要和代码任务。此外，我们还在 Mistral 上可视化了相同任务类型但不同上下文的注意力权重。

**跨层级的注意力差异**。如图 14 和图 15 所示，注意力模式在不同层级之间表现出显著差异，这与正文中提到的一致。无论是何种模型或输入上下文，我们都可以观察到不同层级上不同程度的注意力分散和注意力变化。例如，我们可以看到具有较高注意力分散度的层级（*例如*，图 14(b) 中的第 0 层）或较低分散度的层级（*例如*，图 14(b) 中的第 1 层），以及具有较高变化的层级（*例如*，图 15(c) 中的第 24 层）或较低变化的层级（*例如*，图 15(c) 中的第 35 层）。这些观察结果表明，仔细考虑注意力机制的差异并相应地分配适当的缓存资源是非常重要的。

**跨模型的注意力差异**。如图 14 和图 15 所示，这些模型在注意力模式上存在显著差异。例如，Mistral 通常在其层栈的开头和结尾表现出较高的注意力分散度。相比之下，Llama3 经常主要在早期层级显示高注意力分散度。这些独特的模式强调了在设计缓存策略时考虑模型特定性的重要性，因为不同的架构可能在其层栈中具有不同的注意力特征。

**跨上下文的注意力差异**。如图 14(a)-(c) 所示，不同任务类型之间的注意力模式存在显著差异。即使在相同的任务类型内，虽然注意力分散度可能存在一些相似性，但注意力变化模式也显示出明显的差异。这可能导致 KV缓存的不同层级偏好（比较图 15(a) 中的第 10-16 层与图 15(b) 中的第 10-16 层）。因此，无论任务类型是否相同，注意力模式始终是动态和多样的。

鉴于注意力在跨层级、跨模型甚至跨上下文的动态性，采用均匀分配策略虽然安全，但并不能有效利用内存。另一方面，使用固定模式分配策略无法在多个模型和任务场景中有效泛化。相比之下，我们的 CAKE 充分考虑了 KV缓存的层级偏好，从全局角度制定合理的缓存大小分配方案。它考虑了注意力动态的重大影响，使其能够动态适应不同的模型和上下文。这种方法确保 CAKE 能够有效应对在不同场景中观察到的多样和变化的注意力模式。

![Refer to caption](https://arxiv.org/html/2503.12491v2/attn_qasper.png)

(a) Qasper 上的注意力权重可视化

![Refer to caption](https://arxiv.org/html/2503.12491v2/mistral_narrativeqa.png)

(a) NarrativeQA 上的注意力权重可视化

[^1]: J. Achiam, S. Adler, S. Agarwal, L. Ahmad, I. Akkaya, F. L. Aleman, D. Almeida, J. Altenschmidt, S. Altman, S. Anadkat, et al. Gpt-4 technical report. arXiv preprint arXiv:2303.08774. Cited by: §1.

[^2]: M. AI Large enough. Blog post. External Links: [Link](https://mistral.ai/news/mistral-large-2407/) Cited by: §1.

[^3]: J. Ainslie, J. Lee-Thorp, M. de Jong, Y. Zemlyanskiy, F. Lebrón, and S. Sanghai Gqa: training generalized multi-query transformer models from multi-head checkpoints. arXiv preprint arXiv:2305.13245. Cited by: Appendix A, §1.

[^4]: S. Alberti, N. Dern, L. Thesing, and G. Kutyniok Sumformer: universal approximation for efficient transformers. In Topological, Algebraic and Geometric Learning Workshops 2023, pp. 72–86. Cited by: Appendix A.

[^5]: Anthropic The claude 3 model family: opus, sonnet, haiku. External Links: [Link](https://www-cdn.anthropic.com/de8ba9b01c9ab7cbabf5c33b80b7bbc618857627/Model_Card_Claude_3.pdf) Cited by: §1.

[^6]: Y. Bai, X. Lv, J. Zhang, H. Lyu, J. Tang, Z. Huang, Z. Du, X. Liu, A. Zeng, L. Hou, et al. Longbench: a bilingual, multitask benchmark for long context understanding. arXiv preprint arXiv:2308.14508. Cited by: Appendix F, Figure 3, §3, §5.1.

[^7]: I. Beltagy, M. E. Peters, and A. Cohan Longformer: the long-document transformer. arXiv preprint arXiv:2004.05150. Cited by: Appendix A.

[^8]: Z. Cai, Y. Zhang, B. Gao, Y. Liu, T. Liu, K. Lu, W. Xiong, Y. Dong, B. Chang, J. Hu, et al. Pyramidkv: dynamic kv cache compression based on pyramidal information funneling. arXiv preprint arXiv:2406.02069. Cited by: Figure 2, §1, §1, §2, §5.1.

[^9]: B. Chen, T. Dao, E. Winsor, Z. Song, A. Rudra, and C. Ré Scatterbrain: unifying sparse and low-rank attention. Advances in Neural Information Processing Systems 34, pp. 17413–17426. Cited by: Appendix A.

[^10]: W. Chiang, Z. Li, Z. Lin, Y. Sheng, Z. Wu, H. Zhang, L. Zheng, S. Zhuang, Y. Zhuang, J. E. Gonzalez, et al. Vicuna: an open-source chatbot impressing GPT-4 with 90%\* ChatGPT quality. External Links: [Link](https://lmsys.org/blog/2023-03-30-vicuna/) Cited by: §1.

[^11]: R. Child, S. Gray, A. Radford, and I. Sutskever Generating long sequences with sparse transformers. arXiv preprint arXiv:1904.10509. Cited by: Appendix A.

[^12]: K. Choromanski, V. Likhosherstov, D. Dohan, X. Song, A. Gane, T. Sarlos, P. Hawkins, J. Davis, A. Mohiuddin, L. Kaiser, et al. Rethinking attention with performers. arXiv preprint arXiv:2009.14794. Cited by: Appendix A.

[^13]: T. Dao FlashAttention-2: faster attention with better parallelism and work partitioning. External Links: 2307.08691, [Link](https://arxiv.org/abs/2307.08691) Cited by: Appendix H, §5.4.

[^14]: H. Dong, X. Yang, Z. Zhang, Z. Wang, Y. Chi, and B. Chen Get more with less: synthesizing recurrence with kv cache compression for efficient llm inference. arXiv preprint arXiv:2402.09398. Cited by: Appendix A.

[^15]: A. Dubey, A. Jauhri, A. Pandey, A. Kadian, A. Al-Dahle, A. Letman, A. Mathur, A. Schelten, A. Yang, A. Fan, et al. The llama 3 herd of models. arXiv preprint arXiv:2407.21783. Cited by: Appendix F, Appendix G, §1, §5.1.

[^16]: Q. Fu, M. Cho, T. Merth, S. Mehta, M. Rastegari, and M. Najibi LazyLLM: dynamic token pruning for efficient long context llm inference. arXiv preprint arXiv:2407.14057. Cited by: Appendix A.

[^17]: S. Ge, Y. Zhang, L. Liu, M. Zhang, J. Han, and J. Gao Model tells you what to discard: adaptive kv cache compression for llms. arXiv preprint arXiv:2310.01801. Cited by: §2.

[^18]: C. Han, Q. Wang, W. Xiong, Y. Chen, H. Ji, and S. Wang Lm-infinite: simple on-the-fly length generalization for large language models. arXiv preprint arXiv:2308.16137. Cited by: §2.

[^19]: A. Q. Jiang, A. Sablayrolles, A. Mensch, C. Bamford, D. S. Chaplot, D. d. l. Casas, F. Bressand, G. Lengyel, G. Lample, L. Saulnier, et al. Mistral 7b. arXiv preprint arXiv:2310.06825. Cited by: Appendix F, Appendix G, §5.1.

[^20]: E. Kamalloo, N. Dziri, C. L. Clarke, and D. Rafiei Evaluating open-domain question answering in the era of large language models. arXiv preprint arXiv:2305.06984. Cited by: §1.

[^21]: H. Kang, Q. Zhang, S. Kundu, G. Jeong, Z. Liu, T. Krishna, and T. Zhao Gear: an efficient kv cache compression recipefor near-lossless generative inference of llm. arXiv preprint arXiv:2403.05527. Cited by: Appendix A.

[^22]: A. Katharopoulos, A. Vyas, N. Pappas, and F. Fleuret Transformers are rnns: fast autoregressive transformers with linear attention. In International conference on machine learning, pp. 5156–5165. Cited by: Appendix A.

[^23]: N. Kitaev, Ł. Kaiser, and A. Levskaya Reformer: the efficient transformer. arXiv preprint arXiv:2001.04451. Cited by: Appendix A.

[^24]: M. Li, S. Zhang, Y. Liu, and K. Chen NeedleBench: can llms do retrieval and reasoning in 1 million context window?. arXiv preprint arXiv:2407.11963. Cited by: Appendix G, §5.1.

[^25]: Y. Li, Y. Huang, B. Yang, B. Venkitesh, A. Locatelli, H. Ye, T. Cai, P. Lewis, and D. Chen Snapkv: llm knows what you are looking for before generation. arXiv preprint arXiv:2404.14469. Cited by: Appendix C, Figure 2, §1, §1, §2, §4.1, §4.3, §5.1.

[^26]: A. Liu, B. Feng, B. Wang, B. Wang, B. Liu, C. Zhao, C. Dengr, C. Ruan, D. Dai, D. Guo, et al. Deepseek-v2: a strong, economical, and efficient mixture-of-experts language model. arXiv preprint arXiv:2405.04434. Cited by: Appendix A.

[^27]: A. Liu, J. Liu, Z. Pan, Y. He, G. Haffari, and B. Zhuang MiniCache: kv cache compression in depth dimension for large language models. arXiv preprint arXiv:2405.14366. Cited by: Appendix A, Appendix B.

[^28]: N. F. Liu, K. Lin, J. Hewitt, A. Paranjape, M. Bevilacqua, F. Petroni, and P. Liang Lost in the middle: how language models use long contexts. Transactions of the Association for Computational Linguistics 12, pp. 157–173. Cited by: §1.

[^29]: Z. Liu, A. Desai, F. Liao, W. Wang, V. Xie, Z. Xu, A. Kyrillidis, and A. Shrivastava Scissorhands: exploiting the persistence of importance hypothesis for llm kv cache compression at test time. Advances in Neural Information Processing Systems 36. Cited by: §1, §2, §4.3.

[^30]: Z. Liu, J. Yuan, H. Jin, S. Zhong, Z. Xu, V. Braverman, B. Chen, and X. Hu Kivi: a tuning-free asymmetric 2bit quantization for kv cache. arXiv preprint arXiv:2402.02750. Cited by: Appendix A, Appendix E.

[^31]: P. Nawrot, A. Łańcucki, M. Chochowski, D. Tarjan, and E. M. Ponti Dynamic memory compression: retrofitting llms for accelerated inference. arXiv preprint arXiv:2403.09636. Cited by: Appendix A.

[^32]: M. Oren, M. Hassid, Y. Adi, and R. Schwartz Transformers are multi-state rnns. arXiv preprint arXiv:2401.06104. Cited by: §2, §5.1.

[^33]: H. Ren, H. Dai, Z. Dai, M. Yang, J. Leskovec, D. Schuurmans, and B. Dai Combiner: full attention transformer with sparse computation cost. Advances in Neural Information Processing Systems 34, pp. 22470–22482. Cited by: Appendix A.

[^34]: S. Ren and K. Q. Zhu On the efficacy of eviction policy for key-value constrained generative language model inference. arXiv preprint arXiv:2402.06262. Cited by: §1, §2, §4.3.

[^35]: A. Roy, M. Saffar, A. Vaswani, and D. Grangier Efficient content-based sparse attention with routing transformers. Transactions of the Association for Computational Linguistics 9, pp. 53–68. Cited by: Appendix A.

[^36]: N. Shazeer Fast transformer decoding: one write-head is all you need. arXiv preprint arXiv:1911.02150. Cited by: Appendix A, §1.

[^37]: Y. Sun, L. Dong, Y. Zhu, S. Huang, W. Wang, S. Ma, Q. Zhang, J. Wang, and F. Wei You only cache once: decoder-decoder architectures for language models. arXiv preprint arXiv:2405.05254. Cited by: Appendix A.

[^38]: G. Team, T. Mesnard, C. Hardin, R. Dadashi, S. Bhupatiraju, S. Pathak, L. Sifre, M. Rivière, M. S. Kale, J. Love, et al. Gemma: open models based on gemini research and technology. arXiv preprint arXiv:2403.08295. Cited by: Appendix F, §5.1.

[^39]: Q. Team Qwen2.5: a party of foundation models. External Links: [Link](https://qwenlm.github.io/blog/qwen2.5/) Cited by: Appendix F, §5.1.

[^40]: H. Touvron, L. Martin, K. Stone, P. Albert, A. Almahairi, Y. Babaei, N. Bashlykov, S. Batra, P. Bhargava, S. Bhosale, et al. Llama 2: open foundation and fine-tuned chat models. arXiv preprint arXiv:2307.09288. Cited by: Appendix F, §5.1.

[^41]: Z. Wan, X. Wu, Y. Zhang, Y. Xin, C. Tao, Z. Zhu, X. Wang, S. Luo, J. Xiong, and M. Zhang D2O: dynamic discriminative operations for efficient generative inference of large language models. arXiv preprint arXiv:2406.13035. Cited by: Appendix A, §1, §2.

[^42]: S. Wang, B. Z. Li, M. Khabsa, H. Fang, and H. Ma Linformer: self-attention with linear complexity. arXiv preprint arXiv:2006.04768. Cited by: Appendix A.

[^43]: C. Xiao, P. Zhang, X. Han, G. Xiao, Y. Lin, Z. Zhang, Z. Liu, S. Han, and M. Sun Infllm: unveiling the intrinsic capacity of llms for understanding extremely long sequences with training-free memory. arXiv preprint arXiv:2402.04617. Cited by: Appendix A.

[^44]: G. Xiao, Y. Tian, B. Chen, S. Han, and M. Lewis Efficient streaming language models with attention sinks. arXiv preprint arXiv:2309.17453. Cited by: Figure 2, §1, §2, §3, §3, §5.1.

[^45]: Y. Xu, Z. Jie, H. Dong, L. Wang, X. Lu, A. Zhou, A. Saha, C. Xiong, and D. Sahoo ThinK: thinner key cache by query-driven pruning. arXiv preprint arXiv:2407.21018. Cited by: Appendix A, Appendix B.

[^46]: D. Yang, X. Han, Y. Gao, Y. Hu, S. Zhang, and H. Zhao PyramidInfer: pyramid kv cache compression for high-throughput llm inference. arXiv preprint arXiv:2405.12532. Cited by: Figure 2, §1, §2, §4.1, §4.3.

[^47]: J. Y. Yang, B. Kim, J. Bae, B. Kwon, G. Park, E. Yang, S. J. Kwon, and D. Lee No token left behind: reliable kv cache compression via importance-aware mixed precision quantization. arXiv preprint arXiv:2402.18096. Cited by: Appendix A.

[^48]: Y. Yue, Z. Yuan, H. Duanmu, S. Zhou, J. Wu, and L. Nie Wkvquant: quantizing weight and key/value cache for large language models gains more. arXiv preprint arXiv:2402.12065. Cited by: Appendix A.

[^49]: M. Zaheer, G. Guruganesh, K. A. Dubey, J. Ainslie, C. Alberti, S. Ontanon, P. Pham, A. Ravula, Q. Wang, L. Yang, et al. Big bird: transformers for longer sequences. Advances in neural information processing systems 33, pp. 17283–17297. Cited by: Appendix A.

[^50]: T. Zhang, F. Ladhak, E. Durmus, P. Liang, K. McKeown, and T. B. Hashimoto Benchmarking large language models for news summarization. Transactions of the Association for Computational Linguistics 12, pp. 39–57. Cited by: §1.

[^51]: Z. Zhang, Y. Sheng, T. Zhou, T. Chen, L. Zheng, R. Cai, Z. Song, Y. Tian, C. Ré, C. Barrett, et al. H2o: heavy-hitter oracle for efficient generative inference of large language models. Advances in Neural Information Processing Systems 36. Cited by: Figure 2, §1, §1, §2, §3, §3, §4.3, §5.1.

[^52]: W. X. Zhao, K. Zhou, J. Li, T. Tang, X. Wang, Y. Hou, Y. Min, B. Zhang, J. Zhang, Z. Dong, et al. A survey of large language models. arXiv preprint arXiv:2303.18223. Cited by: §1.

