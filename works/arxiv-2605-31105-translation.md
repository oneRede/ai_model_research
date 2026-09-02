---
title: "GRKV：面向长上下文大语言模型的无训练全局回归 KV 缓存压缩"
sourceTitle: "GRKV: Global Regression for Training-Free KV Cache Compression in Long-Context LLMs"
sourceUrl: "https://arxiv.org/html/2605.31105v2"
authors: "Junjie Peng, You Wu, Haoyi Wu, Jialong Han, Xiaohua Xie, Kewei Tu, Jianhuang Lai"
sourceFigureCount: 7
pipelineRunId: "batch-2026-09-02"
pipelineSource: "translate/batch-2026-09-02/works-ready/arxiv-2605-31105-translation.md"
---

# GRKV：面向长上下文大语言模型的无训练全局回归 KV 缓存压缩

**作者**：Junjie Peng¹, You Wu², Haoyi Wu², Jialong Han², Xiaohua Xie¹³⁴, Kewei Tu², Jianhuang Lai¹³⁴

**单位**：
- ¹ 中山大学计算机科学与工程学院
- ² 上海科技大学信息科学与技术学院，上海智能视觉与成像工程研究中心
- ³ 琶洲实验室（黄埔）
- ⁴ 中山大学广东省信息安全技术重点实验室

**通讯作者**：[tukw@shanghaitech.edu.cn](mailto:tukw@shanghaitech.edu.cn), [stsljh@mail.sysu.edu.cn](mailto:stsljh@mail.sysu.edu.cn)

###### 摘要

扩展上下文长度的大语言模型（LLM）依赖键值（KV）缓存来支持对先前 token 的注意力计算。然而，维护 KV 缓存会带来巨大的内存开销，促使研究者开发在固定预算下工作的 KV 缓存压缩方法，通过驱逐和合并实现压缩。现代驱逐方法越来越多地采用基于片段的保留策略，因为保留连续片段在经验上更有效，能更好地保持语义连贯性。然而，当与驱逐后合并结合时，基于片段的保留策略会将合并集中到少量片段边界载体 token 上，产生高度不平衡的合并模式，加剧过度合并（over-merging）并增加信息损失。为了解决这种不平衡问题，我们提出 GRKV（Global Regression for KV Cache，全局回归 KV 缓存压缩），一种无训练的 KV 缓存合并方法，直接最小化压缩缓存与完整缓存注意力输出之间的差异。GRKV 使用基于岭回归（ridge regression）的合并步骤，将驱逐 token 的信息分散到所有保留 token 中，同时通过正则化防止过度平滑。在 LongBench 和 RULER 长上下文基准测试中，GRKV 是唯一在引入极小开销的同时改善整体性能的合并方法。代码已开源：[https://github.com/pjunjie/GRKV](https://github.com/pjunjie/GRKV)。

![Refer to caption](imgs/arxiv-2605-31105/img-001-figure1.png)

图 1：NarrativeQA 上的 KV 合并映射。使用与 D2O/KVMerger 相同的基于键相似度的匹配策略，我们将 250 个驱逐 token 合并到 SnapKV 保留的 244 个 token 中。每个点代表一对匹配的（驱逐，保留）token，颜色表示其键之间的余弦相似度。黑色条标记了 x 轴上的保留 token 片段

![Refer to caption](imgs/arxiv-2605-31105/img-002-figure2.png)

图 2：驱逐粒度如何重塑合并分配的概览。(a) 基于 token 的保留策略配合局部合并规则，驱逐 token 合并到附近的保留 token，产生相对分散的分配。(b) 基于片段的保留策略配合相同的局部合并规则，将大量驱逐 token 集中到少量边界载体 token 上。(c) 基于片段的保留策略配合 GRKV 的全局合并规则，使用所有保留 token 作为载体，将驱逐 token 的信息分散到它们之间。

## 1 引言

扩展上下文长度的大语言模型（LLM）[^22] [^27] [^28] [^1] [^26] 依赖 KV 缓存来支持对先前 token 的注意力计算。然而，维护 KV 缓存会带来巨大的内存开销，促使了 KV 缓存压缩方法的研究 [^36] [^4] [^20] [^33] [^30]。KV 缓存*驱逐*方法在固定缓存预算下仅保留最显著的 token（通常是注意力得分最高的 token），从而降低内存使用。这不可避免地丢弃一些排名较低但仍携带有用上下文的 token [^40]。KV 缓存*合并*方法从这些被驱逐的 token 中恢复信息，将其表示融入保留 token 中，而不增加缓存预算。

早期驱逐方法根据累积注意力得分选择 token [^41] [^12]，这通常会割裂连续的语义片段，削弱保留文本的完整性。SnapKV [^19] 通过对片段池化注意力得分然后选择排名前 $k$ 的片段来缓解这一问题，从而使保留 token 形成连续片段，更好地保留上下文。因此，SnapKV 是最早采用基于片段的保留策略而非基于 token 的保留策略的方法之一。许多后续驱逐方法都采用了这种基于片段的策略 [^3] [^11] [^10] [^9]。

相比之下，大多数现有 KV 缓存合并方法主要是为早期基于 token 的保留策略设计的 [^40] [^31] [^29] [^5]。从广义上讲，这些方法可以分为两类：(i) 基于局部邻接性的匹配和 (ii) 基于键相似度的匹配。基于邻接性的匹配方法（如 CaM [^40]、AsymKV [^5]）利用相邻 token 之间的高相似性，通过精心加权的平均来合并相邻 token，产生更紧凑的表示。基于键相似度的方法（如 KVMerger [^31]、D2O [^29]）在键高度相似时合并 token，因为键在很大程度上决定注意力权重，相似的键意味着相似的重要性模式。先前工作以及我们在图 1 中的观察表明，相邻 token 通常具有高度相似的键 [^31]。因此，基于键相似度的匹配可以看作是基于邻接性匹配在更广泛候选邻域上的泛化。

随着驱逐方法从基于 token 的保留策略 [^41] [^21] [^12] [^23] [^25] 越来越多地转向基于片段的保留策略 [^19] [^3] [^11] [^10] [^9]，现有 KV 缓存合并方法产生的合并分配变得明显更加集中。特别是，由于大多数合并方法依赖局部启发式，它们通常会将许多驱逐 token 汇集到少量片段边界 token 上。这些边界 token 成为主要的信息载体，其表示负载过重，容易出现过度合并：过度聚合可能模糊甚至抹去其原始语义，从而降低整体性能。数学分析见附录 A。图 1 在 NarrativeQA [^17] 上提供了一个具体示例：我们使用与 D2O/KVMerger 相同的基于键相似度的匹配策略，将驱逐 token 合并到 SnapKV 保留的 KV 缓存中，观察到合并分配集中在片段边界附近。附录 B 中的其他可视化进一步证实了这种集中模式。我们进一步在多个模型、基准测试、缓存预算和驱逐方法上量化了这种效应，使用与 D2O/KVMerger 相同的基于键相似度的匹配策略。边界载体仅占保留载体的 16-21%，却承担了 39-49% 的合并任务，负载是内部载体的 3.09-4.53 倍。完整定义和结果见附录 B.1。

为了解决基于片段保留策略引入的挑战并在图 2 中进行说明，我们提出了 GRKV（Global Regression for KV Cache，全局回归 KV 缓存压缩），这是一种*全局*的 KV 缓存合并方法，通过直接最小化注意力输出的差异，使压缩缓存与完整缓存对齐。我们通过基于岭回归的合并步骤实现这种对齐，使用完整缓存作为信息源，将驱逐 token 的信息分散到保留 token 中，同时通过正则化防止过度平滑和载体 token 模糊。与先前将合并集中到少量片段边界 token 的局部启发式方法相比，GRKV 将*所有*保留 token 视为合并载体，通过扩大有效载体容量来缓解过度合并。

我们的贡献总结如下：

1. 我们提出了 GRKV，一种无训练的 KV 缓存合并方法，显式建模压缩缓存与完整缓存注意力输出之间的差异。通过最小化这种差异，GRKV 为优化合并过程提供了有原则的目标。
2. GRKV 是第一个专门为现代基于片段的保留策略设计的*全局*KV 缓存合并方法。通过扩大载体 token 池，GRKV 增加了融入驱逐 token 信息的容量，从而更好地保留了原本会被丢弃的上下文。此外，GRKV 通过岭回归正则化缓解过度合并，抑制载体 token 模糊并减少信息损失。
3. 在 16 个 LongBench 和 13 个 RULER 任务中，GRKV 是唯一在与现代基于片段的 KV 缓存驱逐方法结合时能够改善整体性能的 KV 缓存合并方法，同时保持即插即用的特性，开销极小。

## 2 相关工作

对于 token 级 KV 缓存压缩（压缩单元是单个 KV 缓存条目），现有方法可分为*基于驱逐*和*基于合并*两类。

基于驱逐的压缩。*无训练*驱逐方法通常依赖从注意力衍生的重要性分数。H2O [^41] 使用累积注意力得分维护高频 token。SnapKV [^19] 使用从查询窗口计算的注意力得分识别重要 token。PyramidKV [^3] 为底层分配更多 KV 缓存容量，同时为高层分配较小预算。CriticalKV [^10] 在扰动约束下识别并保留关键 token。Ada-KV [^9] 为建模长程依赖的注意力头分配更多预算。*基于训练*的驱逐方法学习专门的保留或注意力模式。DuoAttention [^35] 通过专门的训练过程分割注意力头以降低内存。HeadKV [^11] 通过学习的丢弃和抽象进行压缩。

基于合并的压缩。KV 缓存合并方法通过将驱逐 token 合并到保留 token 中而不是简单丢弃它们来减少信息损失。CaM [^40] 使用注意力加权采样将驱逐 token 合并到保留 token 中。KVMerger [^31] 对 token 进行聚类，并用加权平均构造的伪 token 替换每个簇。D2O [^29] 在不同 token 位置动态选择驱逐或合并。AsymKV [^5] 对同质键和异质值应用不同的局部合并策略。

与先前工作的比较。受 CaM 等专注于合并的工作启发，我们研究了为现代基于片段的 KV 缓存驱逐方法设计通用合并方法。虽然 GRKV 与先前的*合并*方法密切相关，但不同之处在于它显式优化*全局*重建目标，而不是依赖*局部*启发式。通过将恢复的信息分散到更多保留 token 中，GRKV 减轻了边界载体 token 的负担，更忠实地保留了完整缓存的注意力输出。

## 3 方法

### 3.1 预备知识

标准注意力计算。LLM 中的自回归推理通常包括两个阶段：*预填充*和*解码*。为简单起见，我们描述单个注意力头。在预填充阶段，模型计算并存储所有输入 token 的 KV 缓存，以便在后续解码步骤中无需重新计算相应的 KV 状态 [^24] [^32]。具体地，$K=HW^{K}$ 和 $V=HW^{V}$，其中 $H\in\mathbb{R}^{n\times d}$ 表示 $n$ 个输入 token 的隐藏状态矩阵，$d$ 是头维度，$W^{K},W^{V}\in\mathbb{R}^{d\times d}$ 是键和值投影矩阵。在解码阶段，在第 $i$ 个解码步骤，模型用查询投影 $W^{Q}\in\mathbb{R}^{d\times d}$ 形成查询向量 $q_{i}=H_{i}W^{Q}$。该查询与所有缓存的键匹配以获得注意力权重，然后用于聚合值并产生输出表示：$o_{i}=A_{i}VW^{O}$，其中 $A_{i}=\operatorname{softmax}(q_{i}K^{\top}/\sqrt{d})$。这里 $W^{O}\in\mathbb{R}^{d\times d}$ 表示输出投影矩阵，$A_{i}$ 是所有缓存 token 上的注意力权重向量。

完整 vs 保留 KV 缓存。令未压缩的 KV 缓存表示为 $K_{\text{full}},V_{\text{full}}\in\mathbb{R}^{n\times d}$。为降低内存消耗，驱逐方法仅保留 $c$ 个 KV 缓存条目，产生缩减的缓存 $K_{\text{Ret}},V_{\text{Ret}}\in\mathbb{R}^{c\times d}$，其中 $c<n$。对于查询 $q_{i}$，完整缓存的注意力输出是 $o_{i}^{(\text{full})}=A_{i}^{(\text{full})}V_{\text{full}}W^{O}$，其中 $A_{i}^{(\text{full})}=\operatorname{softmax}(q_{i}K_{\text{full}}^{\top}/\sqrt{d})$。使用保留缓存，输出变为 $o_{i}^{(\text{Ret})}=A_{i}^{(\text{Ret})}V_{\text{Ret}}W^{O}$，其中 $A_{i}^{(\text{Ret})}=\operatorname{softmax}(q_{i}K_{\text{Ret}}^{\top}/\sqrt{d})$。$o_{i}^{(\text{full})}$ 和 $o_{i}^{(\text{Ret})}$ 之间的差异量化了压缩导致的信息损失：差距越大表示与完整缓存结果的偏差越大。这激发了以下每查询差异损失：

$$
\min_{K_{\text{Ret}},V_{\text{Ret}}}\mathcal{L}_{i}=\,\|\,o_{i}^{(\text{full})}-o_{i}^{(\text{Ret})}\,\|_{2}^{2}=\,\|\,\Delta_{i}W^{O}\,\|_{2}^{2}~,
$$

其中我们定义 $\Delta_{i}=A_{i}^{(\text{full})}V_{\text{full}}-A_{i}^{(\text{Ret})}V_{\text{Ret}}$ 作为查询 $i$ 的完整缓存和保留缓存投影前注意力输出之间的差异。直观地，$\mathcal{L}_{i}$ 衡量压缩缓存对该查询的模型输出改变了多少。

![Refer to caption](imgs/arxiv-2605-31105/img-003-figure3.png)

图 3：HotpotQA 上窗口级注意力输出的跨窗口一致性。每个单元格报告从完整缓存注意力输出计算的两个窗口摘要 $s_{W}$ 之间的余弦相似度。

目标分解。为简化优化，我们通过分离出输出投影 $W^{O}$ 来推导 $\mathcal{L}_{i}$ 的上界，该投影对于给定模型是固定的。通过矩阵范数的次可乘性，$\|\Delta_{i}W^{O}\|_{2}^{2}\,\leq\,\|\Delta_{i}\|_{2}^{2}\,\|W^{O}\|_{2}^{2}$。由于 $\|W^{O}\|_{2}^{2}$ 对于给定模型是常数，我们转而最小化代理目标：

$$
\min_{K_{\text{Ret}},V_{\text{Ret}}}\widetilde{\mathcal{L}}_{i}=\|\Delta_{i}\|_{2}^{2}~.
$$

最小化 $\widetilde{\mathcal{L}}_{i}$ 避免了显式应用 $W^{O}$ 的额外开销，同时仍促进与完整缓存注意力输出的一致性。

值得注意的是，该目标自然地利用所有保留 token 作为载体集来吸收和整合驱逐 token 的信息。与将许多驱逐 token 汇集到少量片段边界载体上的局部合并启发式（使这些 token 负载过重并增加信息损失）相比，GRKV 目标促进更广泛的保留 token 集合作为合并目标。这种在保留 token 上更均匀的分布通过减少载体 token 之间的不平衡来缓解过度合并。

### 3.2 使用代理查询窗口进行估计和优化

代理查询窗口。在生成过程中，未来查询是未知的，因此压缩缓存无法针对每个未来查询单独优化。GRKV 转而使用从提示派生的短查询窗口作为代理。我们发现，在同一长上下文内从不同查询窗口计算的注意力输出高度一致，表明提示末尾的查询窗口为未见的未来查询提供了稳定的代理。具体来说，我们在 HotpotQA [^38] 上进行分析。对于每个序列，我们将前 90% 的 token 作为提示，其余 10% 作为未来查询 token，并进一步将未来查询片段分割成长度为 $m{=}32$ 的窗口。对于每个窗口 $W$，我们计算平均完整缓存注意力输出：

$$
s_{W}=\frac{1}{m}\sum_{i\in W}A_{i}^{(\text{full})}V_{\text{full}}.
$$

然后，我们使用同一序列内不同窗口的摘要向量 $s_{W}$ 之间的余弦相似度来衡量跨窗口一致性。如图 3 所示，这些窗口级摘要在整个序列中保持高度相似。附录 C 提供了其他可视化。

值得注意的是，针对单个查询的优化可能会过拟合其注意力模式，这是不希望的，因为查询分布可能在生成过程中发生变化。多查询窗口提供了更稳定的优化目标。遵循 [^19]，GRKV 使用提示的最后查询窗口作为其代理查询窗口。使用早期、中间和最后查询窗口的位置消融显示相对于基础驱逐方法有所改进，但附录 C.1 中的变化和面向检索的失败分析表明，代理假设是经验性的，而非位置不变或有保证的。

窗口级目标。给定包含 $m$ 个查询的查询窗口 $W$，我们聚合窗口中所有查询的差异：

$$
\min_{K_{\text{Ret}},V_{\text{Ret}}}\widetilde{\mathcal{L}}_{\text{win}}=\big\|A_{\text{win}}^{(\text{full})}V_{\text{full}}-A_{\text{win}}^{(\text{Ret})}V_{\text{Ret}}\big\|_{F}^{2}~,
$$

其中 $A_{\text{win}}^{(\text{full})}$ 和 $A_{\text{win}}^{(\text{Ret})}$ 是窗口中 $m$ 个查询的注意力权重矩阵。具体地，$A_{\text{win}}^{(\text{full})}=\operatorname{softmax}(Q_{\text{win}}K_{\text{full}}^{\top}/\sqrt{d})$ 和 $A_{\text{win}}^{(\text{Ret})}=\operatorname{softmax}(Q_{\text{win}}K_{\text{Ret}}^{\top}/\sqrt{d})$，其中 $Q_{\text{win}}\in\mathbb{R}^{m\times d}$ 包含窗口中的 $m$ 个查询。

### 3.3 岭正则化 KV 重建

直接优化窗口级目标可能导致保留 KV 缓存偏离初始驱逐后缓存过多，导致注意力权重的不稳定变化或过度平滑的值。因此，我们将 $K_{\text{Ret}}$ 和 $V_{\text{Ret}}$ 正则化到其初始驱逐后缓存 $K_{\text{Ret}}^{0}$ 和 $V_{\text{Ret}}^{0}$。得到的岭正则化目标为：

$$
\displaystyle\min_{K_{\text{Ret}},V_{\text{Ret}}}\widetilde{\mathcal{L}}_{\text{KV}}=
$$

$$
\displaystyle\widetilde{\mathcal{L}}_{\text{win}}+\lambda_{k}\left\|K_{\text{Ret}}-K_{\text{Ret}}^{0}\right\|_{F}^{2}
$$

$$
\displaystyle+\lambda_{v}\left\|V_{\text{Ret}}-V_{\text{Ret}}^{0}\right\|_{F}^{2}~.
$$

系数 $\lambda_{k}>0$ 和 $\lambda_{v}>0$ 分别控制键和值的正则化强度。更大的系数使压缩缓存更接近其初始驱逐后缓存，而更小的系数允许对完整缓存注意力输出进行更积极的重建。
### 3.4 交替式 KV 缓存优化

GRKV 交替执行两个更新步骤：在当前键固定的情况下，求解 $V_{\text{Ret}}$ 的岭回归问题；在当前值固定的情况下，对 $K_{\text{Ret}}$ 应用局部线性化的岭更新。

值更新步骤。在当前键 $K_{\text{Ret}}$ 固定的情况下，我们通过最小化以下目标来更新 $V_{\text{Ret}}$：

$$
\min_{V_{\text{Ret}}}\widetilde{\mathcal{L}}_{\text{V}}=\widetilde{\mathcal{L}}_{\text{win}}+\lambda_{v}\left\|V_{\text{Ret}}-V_{\text{Ret}}^{0}\right\|_{F}^{2}~.
$$

闭式解。这是一个带 Tikhonov 正则化的线性最小二乘问题。定义 $X=A_{\text{win}}^{(\text{Ret})}$、$Y=A_{\text{win}}^{(\text{full})}V_{\text{full}}$ 和 $c\times c$ 单位矩阵 $I_{c}$。令关于 $V_{\text{Ret}}$ 的梯度为零，得到闭式解：

$$
V_{\text{Ret}}^{*}=\big(X^{\top}X+\lambda_{v}I_{c}\big)^{-1}\big(X^{\top}Y+\lambda_{v}V_{\text{Ret}}^{0}\big)~.
$$

其中，$V_{\text{Ret}}^{*}$ 对应合并后的值缓存。

通过 Woodbury 恒等式的对偶解。当缓存预算 $c$ 较大时，直接求逆式 (7) 中的 $c\times c$ 矩阵计算成本较高。由于查询窗口大小 $m$ 通常远小于 $c$，我们使用 Woodbury 恒等式求解 $m\times m$ 系统：

$$
V_{\text{Ret}}^{*}=V_{\text{Ret}}^{0}+X^{\top}Z,
$$

其中 $Z=(XX^{\top}+\lambda_{v}I_{m})^{-1}(Y-XV_{\text{Ret}}^{0})$。在实现中，我们采用相应的对偶形式来提高效率。由于 $m$（例如 32）通常远小于 $c$（例如上下文长度的 10%），这种对偶形式大幅降低了计算和内存开销。

键更新步骤。在当前值 $V_{\text{Ret}}$ 固定的情况下，我们通过最小化以下目标来更新 $K_{\text{Ret}}$：

$$
\min_{K_{\text{Ret}}}\widetilde{\mathcal{L}}_{\text{K}}=\widetilde{\mathcal{L}}_{\text{win}}+\lambda_{k}\left\|K_{\text{Ret}}-K_{\text{Ret}}^{0}\right\|_{F}^{2}~.
$$

线性化对偶解。与值更新步骤不同，键更新步骤的目标是非线性的，因为 $K_{\text{Ret}}$ 出现在 softmax 内部。GRKV 在当前 $K_{\text{Ret}}$ 附近线性化注意力输出 $f(K_{\text{Ret}})=A_{\text{win}}^{(\text{Ret})}V_{\text{Ret}}$，并以对偶形式求解得到的岭问题。令 $E=Y-f(K_{\text{Ret}})$、$G=K_{\text{Ret}}-K_{\text{Ret}}^{0}$ 和 $J=\left.\frac{\partial f}{\partial K}\right|_{K=K_{\text{Ret}}}$，其中矩阵在应用 $J$ 时向量化。定义 $e=\operatorname{vec}(E)$ 和 $g=\operatorname{vec}(G)$。键更新为：

$$
\operatorname{vec}(K_{\text{Ret}}^{*})=\operatorname{vec}(K_{\text{Ret}}^{0})+J^{\top}\alpha,
$$

其中 $\alpha=(JJ^{\top}+\lambda_{k}I_{\mathcal{Y}})^{-1}(e+Jg)$。这里，$I_{\mathcal{Y}}$ 是 $md\times md$ 单位矩阵，$K_{\text{Ret}}^{*}$ 对应合并后的键缓存。虽然对偶系统的维度为 $md$，但当 $m\ll c$ 时，它小于维度为 $cd$ 的原始键空间。

| 方法 | 单文档 QA |  |  | 多文档 QA |  |  | 摘要 |  | 少样本学习 |  | 合成任务 | 代码 | 平均 | 更优 |
|------|----------|----------|----------|----------|----------|----------|----------|----------|----------|----------|----------|----------|----------|----------|
|  | NtrvQA | Qasper | MF-en | Hotpot | 2WikiQA | Musique | GovRep | QMSum | MultiNews | TREC | TriviaQA | SAMSum | PCount | PR-en | Lcc | RB-P |  |  |
| **Llama-3.1-8B-Instruct, 10% 缓存预算** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Full Cache | 30.46 | 47.29 | 55.03 | 58.65 | 51.61 | 33.03 | 35.03 | 24.97 | 27.04 | 29.00 | 84.81 | 39.29 | 10.15 | 100.00 | 51.43 | 44.19 | 45.12 | – |
| SnapKV | 24.15 | 20.36 | 25.41 | 46.87 | 26.67 | 18.95 | 24.79 | 20.37 | 20.76 | 34.50 | 80.08 | 38.65 | 8.00 | 59.00 | 50.05 | 44.72 | 33.96 | 0/16 |
| w. CaM | 23.86 | 20.15 | 26.15 | 48.79 | 26.12 | 20.20 | 23.93 | 20.35 | 20.33 | 24.50 | 79.88 | 32.16 | 4.53 | 59.50 | 43.35 | 42.48 | 32.27 | 4/16 |
| w. D2O | 17.63 | 13.24 | 18.53 | 35.80 | 17.99 | 12.44 | 22.05 | 17.73 | 18.83 | 21.50 | 80.71 | 35.97 | 5.50 | 29.00 | 46.50 | 45.68 | 27.44 | 2/16 |
| w. AsymKV | 19.91 | 22.35 | 27.31 | 40.18 | 25.05 | 13.66 | 24.92 | 21.13 | 23.25 | 19.00 | 87.94 | 20.59 | 2.83 | 21.00 | 48.28 | 46.12 | 28.97 | 7/16 |
| w. GRKV | 24.22 | 21.84 | 25.39 | 47.97 | 27.32 | 20.08 | 25.41 | 20.75 | 21.07 | 35.50 | 81.41 | 38.97 | 9.00 | 59.50 | 49.69 | 45.14 | 34.58 | 14/16 |
| CriticalKV | 25.23 | 24.57 | 26.37 | 49.58 | 27.59 | 20.64 | 26.39 | 21.07 | 21.25 | 37.25 | 80.08 | 39.44 | 9.04 | 70.50 | 51.33 | 45.69 | 36.00 | 0/16 |
| w. CaM | 23.47 | 21.59 | 28.89 | 50.96 | 28.93 | 22.10 | 24.96 | 21.14 | 21.11 | 24.50 | 79.88 | 31.72 | 6.75 | 77.50 | 42.53 | 42.33 | 34.27 | 6/16 |
| w. D2O | 19.85 | 13.06 | 21.28 | 37.67 | 18.99 | 14.05 | 22.68 | 18.41 | 19.14 | 21.50 | 77.71 | 36.38 | 9.00 | 24.00 | 45.43 | 45.34 | 27.78 | 0/16 |
| w. AsymKV | 20.17 | 20.77 | 27.41 | 35.27 | 28.42 | 11.94 | 24.30 | 20.97 | 23.57 | 14.00 | 83.19 | 21.63 | 1.52 | 14.00 | 51.58 | 45.84 | 27.79 | 6/16 |
| w. GRKV | 26.51 | 25.17 | 27.41 | 50.16 | 28.42 | 21.01 | 26.55 | 21.28 | 21.81 | 38.25 | 81.16 | 39.15 | 10.00 | 71.00 | 51.20 | 46.24 | 36.58 | 14/16 |
| **Mistral-7B-Instruct-v0.3, 10% 缓存预算** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Full Cache | 28.38 | 40.72 | 51.68 | 49.00 | 36.21 | 27.81 | 34.23 | 25.41 | 26.93 | 55.75 | 84.93 | 20.94 | 5.05 | 98.00 | 46.92 | 53.86 | 42.86 | – |
| SnapKV | 17.72 | 12.61 | 30.07 | 34.28 | 25.68 | 15.52 | 25.42 | 21.10 | 20.77 | 37.75 | 87.40 | 28.78 | 3.92 | 66.00 | 50.63 | 52.32 | 33.12 | 0/16 |
| w. CaM | 17.54 | 13.58 | 29.71 | 33.57 | 20.26 | 14.81 | 24.48 | 20.88 | 20.59 | 29.00 | 85.30 | 20.38 | 4.30 | 62.00 | 53.07 | 51.40 | 31.30 | 3/16 |
| w. D2O | 13.69 | 7.27 | 24.35 | 30.48 | 18.67 | 13.74 | 23.02 | 18.93 | 17.86 | 27.25 | 87.20 | 35.15 | 5.26 | 27.25 | 46.76 | 51.68 | 28.04 | 2/16 |
| w. AsymKV | 20.48 | 17.13 | 27.35 | 40.24 | 23.38 | 16.02 | 25.76 | 20.50 | 22.96 | 42.25 | 81.17 | 18.12 | 4.83 | 32.25 | 44.69 | 48.78 | 30.37 | 8/16 |
| w. GRKV | 18.43 | 13.38 | 30.79 | 37.23 | 25.71 | 15.58 | 25.38 | 21.02 | 21.11 | 40.00 | 88.27 | 29.82 | 3.39 | 65.50 | 51.32 | 53.13 | 33.75 | 12/16 |
| CriticalKV | 18.99 | 14.38 | 34.95 | 36.34 | 26.12 | 18.43 | 26.09 | 20.66 | 21.14 | 40.75 | 86.31 | 27.45 | 3.33 | 64.00 | 49.02 | 51.10 | 33.69 | 0/16 |
| w. CaM | 16.69 | 14.50 | 30.53 | 41.02 | 26.12 | 17.10 | 25.07 | 21.10 | 21.32 | 36.00 | 84.37 | 31.04 | 4.12 | 58.00 | 52.23 | 51.32 | 33.16 | 8/16 |
| w. D2O | 15.41 | 8.66 | 25.41 | 29.07 | 20.64 | 15.25 | 23.40 | 18.41 | 18.77 | 29.25 | 85.73 | 35.73 | 4.15 | 26.00 | 47.85 | 51.33 | 28.44 | 3/16 |
| w. AsymKV | 20.38 | 19.65 | 28.51 | 36.83 | 23.15 | 14.12 | 25.90 | 20.88 | 23.45 | 45.25 | 80.67 | 16.46 | 2.83 | 26.00 | 44.80 | 48.98 | 29.87 | 6/16 |
| w. GRKV | 19.00 | 15.55 | 35.64 | 37.68 | 25.78 | 18.28 | 26.18 | 20.98 | 21.58 | 42.25 | 86.84 | 27.50 | 3.93 | 66.00 | 50.16 | 51.42 | 34.30 | 14/16 |

表 1：所有 16 个 LongBench 任务的详细分数。Avg. 列报告所有任务的平均分数，Better 列报告该方法优于其基础驱逐方法的任务数量。

优化期间的固定 token。GRKV 将保留缓存视为全局载体集合，但某些保留 token 不应被修改。具体而言，我们保持 sink token、代理查询窗口 token 以及注意力分数最高的 $\beta=10\%$ 保留 token 不变。这些 token 通常锚定注意力或承载局部查询语义，因此修改其 KV 缓存可能损害生成保真度。在 4.3 节中，我们分析了这一设计选择及其对性能的影响。

图 2(c) 展示了 GRKV 流程的概览，算法 1 提供了详细的伪代码。键更新和值更新步骤的完整推导见附录 D。

| 方法 | cwe | fwe | niah_mk1 | niah_mk2 | niah_mk3 | niah_mq | niah_mv | niah_s1 | niah_s2 | niah_s3 | qa_1 | qa_2 | vt | Avg. | Better |
|------|-----|-----|----------|----------|----------|---------|---------|---------|---------|---------|------|------|-----|------|--------|
| **Llama-3.1-8B-Instruct, 16K RULER, 10% 缓存预算** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Full Cache | 89.28 | 90.33 | 99.60 | 100.00 | 99.00 | 98.90 | 98.90 | 100.00 | 100.00 | 100.00 | 80.80 | 57.20 | 99.72 | 93.36 | – |
| SnapKV | 3.24 | 59.00 | 23.20 | 4.00 | 1.40 | 17.00 | 15.10 | 78.40 | 54.20 | 2.40 | 21.00 | 28.00 | 49.72 | 27.44 | 0/13 |
| w. CaM | 0.12 | 56.20 | 17.60 | 2.20 | 1.60 | 13.95 | 13.20 | 41.40 | 31.20 | 2.40 | 23.00 | 28.20 | 5.44 | 18.19 | 3/13 |
| w. D2O | 0.02 | 57.80 | 16.40 | 0.40 | 0.20 | 12.70 | 11.25 | 79.80 | 47.60 | 2.40 | 14.60 | 23.80 | 36.60 | 23.35 | 1/13 |
| w. GRKV | 1.78 | 66.40 | 25.60 | 4.40 | 1.40 | 17.60 | 15.80 | 82.40 | 58.20 | 2.40 | 20.20 | 27.80 | 54.24 | 29.09 | 8/13 |
| CriticalKV | 9.72 | 58.73 | 50.20 | 5.60 | 1.60 | 45.10 | 46.30 | 93.60 | 94.40 | 2.60 | 23.80 | 30.40 | 68.72 | 40.83 | 0/13 |
| w. CaM | 0.10 | 57.87 | 34.20 | 2.20 | 1.20 | 28.65 | 28.05 | 50.60 | 71.00 | 2.60 | 25.60 | 25.80 | 6.48 | 25.72 | 1/13 |
| w. D2O | 0.28 | 53.80 | 36.40 | 1.00 | 0.00 | 36.95 | 32.45 | 93.80 | 80.20 | 2.40 | 15.00 | 26.20 | 52.28 | 33.14 | 1/13 |
| w. GRKV | 8.80 | 64.93 | 50.00 | 5.80 | 1.60 | 45.60 | 46.65 | 93.60 | 95.40 | 2.60 | 24.00 | 31.00 | 69.60 | 41.51 | 8/13 |
| **Mistral-7B-Instruct-v0.3, 16K RULER, 10% 缓存预算** |  |  |  |  |  |  |  |  |  |  |  |  |  |  |  |
| Full Cache | 82.64 | 88.07 | 97.60 | 95.00 | 77.60 | 88.50 | 88.65 | 94.40 | 96.40 | 99.60 | 72.00 | 49.80 | 96.04 | 86.64 | – |
| SnapKV | 45.98 | 82.80 | 10.40 | 1.80 | 0.40 | 9.60 | 9.50 | 40.80 | 3.40 | 2.40 | 24.20 | 31.80 | 12.32 | 21.18 | 0/13 |
| w. CaM | 10.32 | 64.73 | 10.20 | 1.40 | 0.00 | 9.05 | 9.20 | 5.40 | 4.00 | 2.40 | 25.40 | 27.40 | 1.44 | 13.15 | 2/13 |
| w. D2O | 22.78 | 73.13 | 8.20 | 0.00 | 0.00 | 8.70 | 9.20 | 43.20 | 4.00 | 2.40 | 21.60 | 28.60 | 2.68 | 17.27 | 2/13 |
| w. GRKV | 47.32 | 83.33 | 10.80 | 2.00 | 0.40 | 9.80 | 9.70 | 42.20 | 4.40 | 2.40 | 24.60 | 30.40 | 14.32 | 21.67 | 10/13 |
| CriticalKV | 59.10 | 78.20 | 13.00 | 2.40 | 0.00 | 10.05 | 9.45 | 36.80 | 9.20 | 2.40 | 28.20 | 31.40 | 13.24 | 22.57 | 0/13 |
| w. CaM | 2.06 | 19.80 | 11.80 | 0.20 | 0.00 | 9.15 | 9.20 | 0.00 | 5.60 | 2.40 | 26.00 | 26.80 | 0.00 | 8.69 | 0/13 |
| w. D2O | 30.74 | 71.33 | 9.80 | 0.20 | 0.00 | 8.70 | 9.50 | 40.40 | 5.80 | 2.40 | 22.00 | 29.00 | 4.56 | 18.03 | 2/13 |
| w. GRKV | 59.84 | 79.33 | 13.60 | 2.80 | 0.00 | 10.15 | 9.75 | 39.20 | 9.60 | 2.40 | 28.00 | 31.60 | 14.00 | 23.10 | 10/13 |

表 2：所有 13 个 RULER 任务的详细分数。Avg. 列报告所有任务的平均分数，Better 列报告该方法优于其基础驱逐方法的任务数量。

| 因素 | 设置 | Avg. |
| --- | --- | --- |
| 正则化强度 | $\lambda=1$ | 34.33 |
| ($\lambda=\lambda_{k}=\lambda_{v}$) | $\lambda=10^{-1}$ | 34.29 |
|  | $\lambda=10^{-2}\dagger$ | 34.58 |
|  | $\lambda=0$ | 32.06 |
| 固定保留 token 比例 | $\beta=0\%$ | 34.34 |
| ($\beta$) | $\beta=10\%\dagger$ | 34.58 |
|  | $\beta=20\%$ | 34.28 |
|  | $\beta=30\%$ | 34.25 |
| 更新步数 | $S=1\dagger$ | 34.58 |
| ($S$) | $S=2$ | 34.33 |
|  | $S=3$ | 34.19 |
| 代理查询窗口大小 | $m=32\dagger$ | 34.58 |
| ($m$) | $m=48$ | 33.86 |
|  | $m=64$ | 33.49 |
| Sink 和窗口 token | 固定 $\dagger$ | 34.58 |
|  | 更新 | 34.19 |
| 优化的缓存组件 | GRK | 34.21 |
|  | GRV | 34.40 |
|  | GRKV $\dagger$ | 34.58 |

表 3：在 LongBench 上使用 SnapKV 和 Llama-3.1-8B-Instruct 在 10% 缓存预算下的 GRKV 消融实验。粗体表示每组中的最佳设置。$\dagger$ 表示默认设置。$\lambda=0$ 表示无正则化。

## 4 实验

### 4.1 实验设置

模型和基准。我们在三个开源大语言模型上评估 GRKV：Mistral-7B-Instruct-v0.3 [^16]（支持最多 32K token）、Llama-3.1-8B-Instruct [^13] 和 Qwen3-14B [^37]（均支持最多 128K token）。评估使用两个长上下文基准：LongBench [^2] 和 RULER [^15]。详细的基准信息见附录 E。

基线方法。对于基于片段的驱逐方法，我们考虑 SnapKV [^19]、PyramidKV [^3]、CriticalKV [^10] 和 Ada-KV [^9]。对于基于 token 的驱逐方法，我们考虑 H2O [^41]。对于 KV 缓存合并方法，我们评估 CaM [^40]、D2O [^29] 和 AsymKV [^5]。

协议和超参数。我们遵循 [^10]、[^9] 和 [^8] 的协议：对于包含提示词和最终查询的任务，我们独立于最终查询压缩提示词，这产生了更具挑战性且更现实的设置。与 [^40] 一致，每个合并方法与基础驱逐方法配对，以测试合并是否能恢复被丢弃的信息。对于 GRKV，我们使用一个交替 KV 更新步骤（$S=1$），将代理查询窗口大小设置为 $m=32$（与先前的 KV 缓存驱逐方法 [^19]、[^10]、[^9] 一致），并保持 sink token、代理查询窗口 token 以及注意力分数最高的 $\beta=10\%$ 保留 token 固定。对于 Llama，我们设置 $\lambda_{k}=\lambda_{v}=10^{-2}$；对于 Mistral 和 Qwen，设置 $\lambda_{k}=\lambda_{v}=10^{-1}$。除 AsymKV（无法利用 FlashAttention-2）外，所有方法均使用 FlashAttention-2 [^7] [^6]。

### 4.2 实验结果

LongBench。LongBench [^2] 包含 16 个长上下文任务，涵盖六个类别：单文档/多文档问答、摘要、少样本学习、合成任务和代码。我们在 10% 缓存预算下进行评估，并在表 1 中报告每个任务的分数。GRKV 在两个模型骨干网络上持续改进了两个基础驱逐方法。在 Llama-3.1-8B-Instruct 上，它将 SnapKV 的平均分数从 33.96 提升到 34.58，将 CriticalKV 从 36.00 提升到 36.58，在两种情况下均改进了 14/16 个任务。在 Mistral-7B-Instruct-v0.3 上，它将 SnapKV 从 33.12 提升到 33.75，将 CriticalKV 从 33.69 提升到 34.30，分别在 12/16 和 14/16 个任务上获得提升。其他合并基线的可靠性较低。CaM 偶尔获得提升但经常降低平均分数，而 D2O 和 AsymKV 在基于片段的保留策略下频繁退化。相比之下，GRKV 在所有设置中持续提升平均分数，证明了全局岭正则化重建的优势。在三个随机种子下，GRKV 在所有模型和驱逐方法上均产生正向提升。完整统计数据见附录 G.2。

RULER。RULER [^15] 在抽取（CWE/FWE）、检索（NIAH）、问答和变量跟踪（VT）任务上评估长上下文理解。在 10% 缓存预算下，表 2 显示 GRKV 在两个模型骨干网络上持续改进了两个基础驱逐方法。由于 AsymKV 在 16K 时产生较高开销并将延迟增加约 15 倍，我们排除了它。在 Llama-3.1-8B-Instruct 上，GRKV 将 SnapKV 的平均分数从 27.44 提升到 29.09，将 CriticalKV 从 40.83 提升到 41.51，在两种情况下均改进了 8/13 个任务。在 Mistral-7B-Instruct-v0.3 上，它将 SnapKV 从 21.18 提升到 21.67，将 CriticalKV 从 22.57 提升到 23.10，在两种情况下均在 10/13 个任务上获得提升。相比之下，CaM 和 D2O 经常降低性能，特别是在检索任务上，这是由于过度合并。

20% 缓存预算下 LongBench 和 RULER 的额外结果见附录 F。

### 4.3 消融实验、兼容性和效率

所有消融实验在 10% 缓存预算下使用 SnapKV 和 GRKV，并报告 LongBench 平均值。

正则化强度。如表 3 所示，适度的岭惩罚很重要：$\lambda_{k}=\lambda_{v}=10^{-2}$ 表现最佳（34.58），而移除正则化会将分数降至 32.06。这表明正则化在允许有用重建的同时防止了过于激进的 KV 更新。

固定保留 token 比例。表 3 显示固定一小部分高注意力保留 token 是有益的。默认 $\beta=10\%$ 表现最佳（34.58），而不固定任何保留 token 较弱（34.34），更大的比例会因约束过多载体而略微降低性能。

更新步数。表 3 显示一个交替 KV 更新步骤就足够了。将 $S$ 从 1 增加到 2 或 3 会降低平均分数，表明重复更新可能对代理查询窗口过拟合。

代理查询窗口大小。表 3 显示默认 $m=32$ 在此扫描中获得最佳分数（34.58），而将窗口大小增加到 $m=48$ 和 $m=64$ 会将平均值分别降至 33.86 和 33.49。这支持使用 $m=32$，这也与先前的驱逐基线 [^19]、[^10]、[^9] 一致。

固定 sink 和窗口 token。表 3 验证了保持 sink 和代理查询窗口 token 固定的做法：允许更新它们会将性能从 34.58 降至 34.19。保留这些特殊 token 改善了优化稳定性。

优化的缓存组件。表 3 比较了仅更新键（GRK）、仅更新值（GRV）和同时更新（GRKV）。同时更新两个组件表现最佳（34.58），表明键和值修正提供了互补的优势。键更新占增加的回归时间的 84.6–84.7%；因此当预填充延迟至关重要时，GRV 是一个轻量级选项（附录 G.3）。

损失-性能关系。重建差异与 LongBench/RULER 分数负相关，但不是严格单调的；附录 G.1 给出了完整分析。

兼容性。表 4 显示 GRKV 在 LongBench 上 10% 缓存预算下改进了多样化的驱逐骨干网络。在 Llama-3.1-8B-Instruct 上，它将 PyramidKV（跨层动态分配 KV 缓存预算）从 34.40 提升到 35.21，将 Ada-KV（跨注意力头动态分配 KV 缓存预算）从 34.72 提升到 35.28。它还使基于 token 的保留基线 H2O 受益，将其从 29.65 提升到 31.68。在更大的 Qwen3-14B 模型上，GRKV 将基于片段的 SnapKV 从 38.29 提升到 38.98，将 CriticalKV 从 41.68 提升到 42.20。

效率。我们在 A6000 上使用 16K–96K 上下文对 Llama-3.1-8B-Instruct 进行性能分析，缓存预算为 10%。如图 4 所示，压缩方法大幅降低了峰值内存并避免了 96K 时完整缓存的内存溢出失败。SnapKV + GRKV 在内存使用上紧随 SnapKV，并保持高效解码：在 64K 时，与完整缓存相比，它将延迟从 64.84 降至 37.75 ms/token，同时保持接近 SnapKV。其预填充开销相比更重的合并方法适中；在 96K 时，SnapKV + GRKV 耗时 49.71 秒，接近 D2O（48.20 秒）且低于 CaM（53.87 秒），而 AsymKV 达到 788.49 秒，并且由于无法使用 FlashAttention-2，解码延迟也更高。预算表示持久 KV 存储；GRKV 仅瞬态访问当前层的完整缓存。受控测试发现峰值内存与 SnapKV 相同，在统一急切注意力下首 token 时间（TTFT）额外增加 0.8–2.6%。附录 G.3 报告了完整的内存、延迟和等资源权衡。

跨 GPU、批大小和上下文长度的额外 RULER 消融实验、兼容性结果和效率测试见附录 G。

<table><thead><tr><th>模型</th><th>保留策略</th><th>方法</th><th>基线</th><th>GRKV</th></tr></thead><tbody><tr><td rowspan="3">Llama-3.1-8B-Instruct</td><td rowspan="2">基于片段</td><td>PyramidKV</td><td>34.40</td><td>35.21</td></tr><tr><td>Ada-KV</td><td>34.72</td><td>35.28</td></tr><tr><td>基于 token</td><td>H2O</td><td>29.65</td><td>31.68</td></tr><tr><td rowspan="2">Qwen3-14B</td><td rowspan="2">基于片段</td><td>SnapKV</td><td>38.29</td><td>38.98</td></tr><tr><td>CriticalKV</td><td>41.68</td><td>42.20</td></tr></tbody></table>

表 4：10% 缓存预算下的 LongBench 兼容性。每行将基础驱逐方法与其 GRKV 增强变体进行比较。

![Refer to caption](imgs/arxiv-2605-31105/img-004-figure5.png)

图 4：在 16K–96K 上下文长度上测量的峰值内存、首 token 时间（TTFT）和解码延迟。

## 5 结论

我们提出了 GRKV，这是一种针对现代基于片段的 KV 缓存驱逐方法的通用无训练 KV 缓存合并方法。GRKV 将合并问题形式化为全局回归目标，以最小化压缩缓存与完整缓存之间的注意力输出差异。通过将所有保留 token 视为载体并求解岭回归问题，GRKV 更有效地恢复来自驱逐 token 的信息，并缓解由局部启发式引起的过度合并。在 16 个 LongBench 和 13 个 RULER 任务中，GRKV 是唯一在最小开销下改善整体性能的 KV 缓存合并方法，表明将压缩目标与模型输出对齐可以产生实用的推理收益。

## 局限性

我们的实证评估涵盖三个开源模型：Llama-3.1-8B-Instruct、Mistral-7B-Instruct-v0.3 和 Qwen3-14B，并在 LongBench 和 RULER 上进行评估。这些基准主要评估英语长上下文理解、代码导向任务和合成检索任务。因此，我们不声称相同的收益必然会推广到其他模型家族、更大的专有系统或多语言/多模态设置。

从提示词派生的代理查询窗口是未来查询的经验代理，而不是跨所有注意力头、样本、任务或窗口位置的保证。弱代理-实际查询对齐可能导致重建更新无法迁移，并且任务级收益不均匀。当预填充延迟是主要约束时，增加缓存预算可能更可取。

## 致谢

我们感谢匿名审稿人的宝贵反馈和建设性意见。我们衷心感谢 Mingwei Xu 和 Wanyun Cui 在重新实现 AsymKV [^5] 过程中提供的宝贵技术指导。本工作得到 PCL 重大关键项目（PCL2024A06）、上海科技大学 HPC 平台、上海科技大学信息学院计算机科学与通信核心设施平台以及广东省信息安全技术重点实验室项目（2023B1212060026）的支持。

## 参考文献

## 附录 A 为何基于片段的保留策略放大过度合并

本附录对基于片段的保留策略为何在局部 KV 缓存合并方法中放大过度合并提供一阶分析。我们表明，基于片段的保留策略不仅改变了哪些 token 被保留；在局部匹配规则下，它减少了活跃载体 token 的数量。这同时增加了每个载体的负载，并缩小了重建完整缓存注意力输出的一阶可行空间。

### A.1 设置和记号

考虑单个注意力头。令完整缓存表示为 $K_{\text{full}},V_{\text{full}}\in\mathbb{R}^{n\times d}$。驱逐后，保留缓存为 $K_{\text{Ret}}^{0},V_{\text{Ret}}^{0}\in\mathbb{R}^{c\times d}$，驱逐缓存表示为 $K_{\text{evict}},V_{\text{evict}}\in\mathbb{R}^{e\times d}$，其中 $e=n-c$。对于代理查询窗口 $Q_{\text{win}}\in\mathbb{R}^{m\times d}$，定义完整缓存目标 $Y=A_{\text{win}}^{(\text{full})}V_{\text{full}}$，其中 $A_{\text{win}}^{(\text{full})}=\operatorname{softmax}(Q_{\text{win}}K_{\text{full}}^{\top}/\sqrt{d})$。对于任何保留缓存 $(K,V)$，定义注意力输出 $F(K,V)=A(Q_{\text{win}},K)V$，其中 $A(Q_{\text{win}},K)=\operatorname{softmax}(Q_{\text{win}}K^{\top}/\sqrt{d})$。正文中的窗口级目标为：

$$
\widetilde{\mathcal{L}}_{\text{win}}(K,V)=\left\|Y-F(K,V)\right\|_{F}^{2}.
$$

### A.2 局部 KV 合并和载体支持

许多局部 KV 缓存合并方法在一阶近似下可以抽象为保留 KV 缓存的载体受限更新：

$$
\displaystyle K_{\text{Ret}}^{*}
$$

$$
\displaystyle=K_{\text{Ret}}^{0}+B_{K}K_{\text{evict}},
$$
$$
\displaystyle V_{\text{Ret}}^{*}
$$

$$
\displaystyle=V_{\text{Ret}}^{0}+B_{V}V_{\text{evict}},
$$

其中 $B_{K},B_{V}\in\mathbb{R}^{c\times e}$ 是合并分配矩阵，$K_{\text{Ret}}^{*}$、$V_{\text{Ret}}^{*}$ 分别对应合并后的键缓存和合并后的值缓存。局部邻接性或键相似性匹配规则通常将每个驱逐 token 分配给一个或少数候选载体。在单载体情况下，如果 $\pi(j)$ 是为驱逐 token $j$ 选择的保留载体，则：

$$
(B_{K})_{ij}=(B_{V})_{ij}=0\quad\text{当}\quad i\neq\pi(j)\text{ 时}。
$$

更一般地，局部 KV 缓存匹配规则将 $B_{K}$ 和 $B_{V}$ 的非零行限制在活跃载体集合 $\mathcal{C}\subseteq\{1,\ldots,c\}$。

#### 断言 1：载体负载放大。

令 $b=|\mathcal{C}|$，并令 $\ell_{i}=\left|\{j:\pi(j)=i\}\right|$ 对于 $i\in\mathcal{C}$ 表示分配给载体 $i$ 的驱逐 token 数量。由于 $\sum_{i\in\mathcal{C}}\ell_{i}=e$，鸽笼原理给出：

$$
\max_{i\in\mathcal{C}}\ell_{i}\geq\left\lceil\frac{e}{b}\right\rceil~.
$$

使用基于 token 的保留策略，保留 token 通常是分散的，而基于片段的保留策略形成连续片段，并将间隙中的驱逐 token 主要匹配到片段边界。其经验前提是，在相同合并规模下，测试的基于片段的方法使用的活跃载体比基于 token 的保留策略少，$b_{\mathrm{span}}<b_{\mathrm{token}}$（附录 B.1）。式 (14) 然后给出更大的最大负载下界，$\lceil e/b_{\mathrm{span}}\rceil>\lceil e/b_{\mathrm{token}}\rceil$，在这些测试的局部匹配规则下。

这种负载放大有助于解释过度合并。对于边界载体 $i$，式 (12) 给出：

$$
\displaystyle\Delta k_{i}
$$

$$
\displaystyle=\sum_{j=1}^{e}(B_{K})_{ij}k_{j}^{(\text{evict})},
$$
$$
\displaystyle\Delta v_{i}
$$

$$
\displaystyle=\sum_{j=1}^{e}(B_{V})_{ij}v_{j}^{(\text{evict})}.
$$

随着更多驱逐 token 被分配给同一载体，$\Delta k_{i}$ 和 $\Delta v_{i}$ 都累积更多项。除非这些项相互抵消，否则载体可能远离其驱逐后的表示。大的值更新模糊了载体中存储的内容，而大的键更新扰动注意力 logits：

$$
\Delta s_{ri}=\frac{q_{r}^{\top}\Delta k_{i}}{\sqrt{d}},
$$

从而改变查询 $q_{r}$ 如何关注该载体。因此，基于片段的保留策略在键和值空间都放大了过度合并。

### A.3 KV 重建的一阶瓶颈

负载论证解释了为何边界载体容易过度合并。接下来我们表明，这种集中还限制了正文中使用的目标的优化几何结构。#### 主张 2：一阶载体瓶颈

令 $A_{0}=A(Q_{\text{win}},K_{\text{Ret}}^{0})$，$Y_{0}=F(K_{\text{Ret}}^{0},V_{\text{Ret}}^{0})=A_{0}V_{\text{Ret}}^{0}$，$R=Y-Y_{0}$ 为合并应重建的残差。对于小的更新 $\Delta K$ 和 $\Delta V$，$F$ 在驱逐后缓存附近的一阶展开为：

$$
\displaystyle F(K_{\text{Ret}}^{0}+\Delta K,V_{\text{Ret}}^{0}+\Delta V)=
$$

$$
\displaystyle Y_{0}+\mathcal{J}_{K}[\Delta K]
$$

$$
\displaystyle+A_{0}\Delta V+\mathcal{R},
$$

其中 $\mathcal{J}_{K}$ 是 $A(Q_{\text{win}},K)V_{\text{Ret}}^{0}$ 关于 $K$ 的一阶导数算子，在 $K_{\text{Ret}}^{0}$ 处求值，且 $\|\mathcal{R}\|_{F}=\mathcal{O}(\|\Delta K\|_{F}\|\Delta V\|_{F}+\|\Delta K\|_{F}^{2})$。这与正文中关键步骤使用的局部线性化类型相同；在后续的交替步骤中，相同的论证适用，当前值缓存替换 $V_{\text{Ret}}^{0}$。令 $J_{K}\in\mathbb{R}^{md\times cd}$ 表示 $\mathcal{J}_{K}$ 的向量化矩阵。

令 $S_{\mathcal{C}}\in\mathbb{R}^{c\times b}$ 选择活跃载体行。仅使用 $\mathcal{C}$ 中载体的局部合并满足：

$$
\Delta K=S_{\mathcal{C}}U_{K},\qquad\Delta V=S_{\mathcal{C}}U_{V},
$$

其中 $U_{K},U_{V}\in\mathbb{R}^{b\times d}$。向量化后，投影前注意力输出的一阶变化位于子空间：

$$
\mathcal{T}_{\mathcal{C}}=\operatorname{col}\!\left(\left[J_{K}(I_{d}\otimes S_{\mathcal{C}})\quad I_{d}\otimes(A_{0}S_{\mathcal{C}})\right]\right)\subseteq\mathbb{R}^{md}.
$$

因此：

$$
\dim(\mathcal{T}_{\mathcal{C}})\leq\min(md,2bd).
$$

任何仅使用 $\mathcal{C}$ 的局部 KV 合并可实现的最佳无正则化一阶重建是 $\operatorname{vec}(R)$ 在该子空间上的投影：

$$
\displaystyle\min_{U_{K},U_{V}}
$$

$$
\displaystyle\left\|\operatorname{vec}(R)-\operatorname{vec}\!\left(\mathcal{J}_{K}[S_{\mathcal{C}}U_{K}]+A_{0}S_{\mathcal{C}}U_{V}\right)\right\|_{2}^{2}
$$

$$
\displaystyle=
$$

$$
\displaystyle\left\|(I-\Pi_{\mathcal{T}_{\mathcal{C}}})\operatorname{vec}(R)\right\|_{2}^{2},
$$

其中 $\Pi_{\mathcal{T}_{\mathcal{C}}}$ 是到 $\mathcal{T}_{\mathcal{C}}$ 的正交投影算子。式 (21) 形式化了瓶颈问题：残差中任何在 $\mathcal{T}_{\mathcal{C}}$ 外的分量都无法通过限制在活跃载体上的局部 KV 更新恢复。

如果允许所有保留 token 作为载体 token，相应的子空间为 $\mathcal{T}_{\text{all}}$，其维度至多为：

$$
\dim(\mathcal{T}_{\text{all}})\leq\min(md,2cd).
$$

由于 $\mathcal{C}\subseteq\{1,\ldots,c\}$ 且 $\mathcal{T}_{\mathcal{C}}\subseteq\mathcal{T}_{\text{all}}$，我们有：

$$
\left\|(I-\Pi_{\mathcal{T}_{\mathcal{C}}})\operatorname{vec}(R)\right\|_{2}^{2}\geq\left\|(I-\Pi_{\mathcal{T}_{\text{all}}})\operatorname{vec}(R)\right\|_{2}^{2}~.
$$

因此，即使同时更新键和值，将更新限制在活跃载体子集上的表达能力至多与更新所有保留 token 相当，将一阶自由度从全载体上界 $2cd$ 降低到 $2bd$。测得的条件 $b_{\mathrm{span}}<b_{\mathrm{token}}$ 使得这一瓶颈对测试的基于片段方法比基于 token 的保留策略更强。载体集中无法改善最佳局部一阶重建，当残差具有被 $\mathcal{T}_{\text{all}}$ 捕获但未被 $\mathcal{T}_{\mathcal{C}}$ 捕获的分量时，效果会严格变差。

### A.4 与 GRKV 的联系

GRKV 旨在避免上述两种失败模式。首先，它将保留缓存视为全局载体集，而非仅预选边界载体。在上述符号中，GRKV 使用全载体空间 $\mathcal{T}_{\text{all}}$ 而非边界限制空间 $\mathcal{T}_{\mathcal{C}}$，这扩展了 $K_{\text{Ret}}$ 和 $V_{\text{Ret}}$ 的可行一阶重建空间。其次，GRKV 直接优化窗口级注意力输出差异：

$$
\widetilde{\mathcal{L}}_{\text{win}}=\left\|A_{\text{win}}^{(\text{full})}V_{\text{full}}-A_{\text{win}}^{(\text{Ret})}V_{\text{Ret}}\right\|_{F}^{2},
$$

而非依赖局部 token 匹配。值步骤求解全局岭回归问题，键步骤应用上述分析的局部线性化岭更新。

$$
\displaystyle\lambda_{k}\|K_{\text{Ret}}-K_{\text{Ret}}^{0}\|_{F}^{2}+\lambda_{v}\|V_{\text{Ret}}-V_{\text{Ret}}^{0}\|_{F}^{2}
$$

$$
\displaystyle=\sum_{i=1}^{c}\lambda_{k}\|\Delta k_{i}\|_{2}^{2}+\lambda_{v}\|\Delta v_{i}\|_{2}^{2}~.
$$

正则化项惩罚任何载体在键和值空间中的过度移动。因此，GRKV 扩大了载体集并控制更新幅度，缓解了基于片段保留策略在局部合并下诱发的过度合并。

| 模型 / 数据集 | 预算 | $b/c$ | $b_{\mathrm{eff}}/c$ | Gini | $A_{\max}$ |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  |  | H2O | Span | H2O | Span | H2O | Span | H2O | Span |
| Llama / NarrativeQA | 10% | 0.84 | 0.68 / 0.70 | 0.33 | 0.19 / 0.20 | 0.62 | 0.75 / 0.74 | 14.42 $\times$ | 33.92 $\times$ / 32.25 $\times$ |
| Llama / NarrativeQA | 20% | 0.69 | 0.55 / 0.58 | 0.29 | 0.16 / 0.17 | 0.67 | 0.78 / 0.77 | 18.59 $\times$ | 47.73 $\times$ / 42.23 $\times$ |
| Mistral / HotpotQA | 10% | 0.89 | 0.80 / 0.80 | 0.41 | 0.22 / 0.25 | 0.56 | 0.69 / 0.67 | 10.37 $\times$ | 32.64 $\times$ / 29.30 $\times$ |
| Mistral / HotpotQA | 20% | 0.75 | 0.57 / 0.60 | 0.36 | 0.18 / 0.20 | 0.62 | 0.76 / 0.75 | 13.17 $\times$ | 33.39 $\times$ / 32.20 $\times$ |

表 5：活跃载体支持和分配集中度。"Span" 报告在相同局部匹配规则下的 SnapKV/CriticalKV。

| 模型 / 数据集 | 预算 | 边界载体比例 | 边界分配比 | 富集倍数 | 边界/内部负载 |
| --- | --- | --- | --- | --- | --- |
| Llama / NarrativeQA | 10% | 20% / 21% | 49% / 49% | 2.45 $\times$ / 2.33 $\times$ | 4.26 $\times$ / 3.97 $\times$ |
| Llama / NarrativeQA | 20% | 17% / 18% | 46% / 46% | 2.71 $\times$ / 2.56 $\times$ | 4.53 $\times$ / 4.40 $\times$ |
| Mistral / HotpotQA | 10% | 18% / 19% | 40% / 39% | 2.22 $\times$ / 2.05 $\times$ | 3.17 $\times$ / 3.09 $\times$ |
| Mistral / HotpotQA | 20% | 16% / 16% | 44% / 43% | 2.75 $\times$ / 2.69 $\times$ | 4.42 $\times$ / 4.37 $\times$ |

表 6：片段边界过载。斜杠分隔值表示 SnapKV/CriticalKV。

![Refer to caption](imgs/arxiv-2605-31105/img-005-figure7.png)

图 5：HotpotQA 上的额外 KV 合并映射。我们可视化了 SnapKV 基于片段保留策略后，跨多个层和注意力头的键相似度合并分配（驱逐 → $\rightarrow$ 保留）。每个点表示一对匹配的 token 对，颜色表示其键向量之间的余弦相似度。x 轴上的黑色条标记保留的片段。左右两列对应同一样本的两个代表性上下文区域。它们表明，合并分配在各头和各层中仍然集中在片段边界附近。

## 附录 B 额外的 KV 合并映射可视化

为补充正文图 1 中的 NarrativeQA 示例，我们在 HotpotQA [^38] 上提供额外的 KV 合并映射可视化。我们遵循与正文相同的设置：SnapKV 执行基于片段的保留策略以确定保留的 KV 缓存，代表性的*键相似度*匹配策略（如 D2O/KVMerger 中所用）将每个驱逐 token 分配给键具有最高余弦相似度的保留 token。由此产生的对应关系诱导一个合并过程，其中驱逐值融合到其匹配的保留载体中。

#### 如何阅读合并映射

在图 5 的每个子图中，x 轴给出保留 token 的原始 token 索引，y 轴给出合并到保留缓存的驱逐 token 的原始 token 索引。每个点代表一个匹配对 $(\text{驱逐}\rightarrow\text{保留})$，颜色编码其键之间的余弦相似度。虚线对角线是视觉参考：接近对角线的分配对应于合并到原始序列中附近保留 token 的情况。最后，x 轴上的黑色条表示 SnapKV 保留的片段，突出了现代驱逐方法施加的片段结构。

#### 基于片段保留策略诱导的集中

跨层（例如 24 vs. 30）、跨头（例如 0 vs. 7）以及对应于左右两列的两个代表性上下文区域，图 5 展现出与图 1 相同的定性行为：一旦保留策略变为基于片段，合并分配就变得强烈*集中*。大量驱逐 token 被汇聚到少数保留 token 中，而非分布在许多载体上，表现为突出的垂直带（许多 y 值共享相同的 x 值）。这些带与片段边界紧密对齐（即接近每个黑条段内第一个和最后一个保留 token），而保留片段内的内部 token 接收的分配显著较少。这一可视化支持了我们正文中的主张：基于片段的保留策略将合并分配重塑为不平衡的载体负载，其中少数边界载体 token 被迫吸收不成比例的驱逐信息——从而在局部匹配规则下增加了过度合并和表示模糊的风险。

![Refer to caption](imgs/arxiv-2605-31105/img-006-figure4.png)

图 6：NarrativeQA 上的额外跨窗口一致性。每个热图单元报告在特定层和头上从完整缓存注意力输出计算的两个窗口摘要 $s_{W}$ 之间的余弦相似度。我们绘制了中间层和后期层的几个代表性注意力头。总体而言，矩阵主要由高相似度区域（值接近 1）主导，表明窗口级注意力输出在提示（预填充）段和保留的未来查询段的窗口之间基本一致。

### B.1 定量载体集中度

我们在 Llama-3.1-8B-Instruct/NarrativeQA 和 Mistral-7B-Instruct-v0.3/HotpotQA 上，以 10% 和 20% 缓存预算比较基于 token 的 H2O 与基于片段的 SnapKV 和 CriticalKV。所有方法使用相同的局部候选范围和键余弦匹配规则。在每个样本–层–KV 头单元内，令 $a_{i}$ 为分配给保留 token $i$ 的驱逐 token 数量，并定义

$$
\displaystyle b
$$

$$
\displaystyle=\sum_{i=1}^{c}\mathbf{1}[a_{i}>0],
$$
$$
\displaystyle b_{\mathrm{eff}}
$$

$$
\displaystyle=\frac{(\sum_{i}a_{i})^{2}}{\sum_{i}a_{i}^{2}},
$$
$$
\displaystyle A_{\max}
$$

$$
\displaystyle=\frac{\max_{i}a_{i}}{\sum_{i}a_{i}/c}.
$$

这里 $b$ 是活跃载体数量，$b_{\mathrm{eff}}$ 是有效载体计数，$A_{\max}$ 是归一化最大负载（除以平均负载）。我们还报告分配计数的基尼系数。指标在单元上进行宏平均；斜杠分隔的片段结果表示 SnapKV/CriticalKV。

表 5 显示，相对于 H2O，基于片段的保留策略将 $b/c$ 降低 10–24%，将 $b_{\mathrm{eff}}/c$ 降低 39–50%，而其归一化最大负载是 H2O 的 2.24–3.15 倍。

对于基于片段的方法，我们将每个连续片段的第一个和最后一个保留 token 定义为边界载体。富集倍数是边界分配比除以边界载体比例；边界/内部负载比仅针对同时包含两种载体类型的单元计算。

在 Llama/NarrativeQA 的 512 个预算–层–KV 头单元中，SnapKV 和 CriticalKV 分别在 91.02% 和 80.47% 的单元中具有低于 H2O 的 $b/c$，在 91.80% 和 88.87% 中具有更低的 $b_{\mathrm{eff}}/c$，在 93.36% 和 90.04% 中具有更高的基尼系数，如表 6 所示。边界负载在 512/512 个 SnapKV 单元和 511/512 个 CriticalKV 单元中超过内部负载。因此，该模式并不局限于少数头、层或可视化示例。

| 代理位置 | LongBench | RULER |
| --- | --- | --- |
| SnapKV（无回归） | 33.96 | 27.44 |
| 早期 | 34.76 | 28.50 |
| 中间 | 34.34 | 28.33 |
| 后期（默认） | 34.58 | 29.09 |
| GRKV 均值 $\pm$ 标准差 | $34.56\pm 0.21$ | $28.64\pm 0.40$ |
| 位置方差 $s^{2}$ | 0.044 | 0.159 |

表 7：下游对代理窗口位置的鲁棒性。

## 附录 C 额外的跨窗口一致性可视化

我们的方法依赖于一个经验观察：在长上下文中，注意力*输出*在查询窗口间相对稳定，这激发了使用后期提示（预填充阶段）查询窗口作为未见未来查询的代理（第 3.2 节；图 3）。我们在 NarrativeQA 上提供额外证据。

#### 设置

对于每个序列，我们将前 90% 的 token 作为提示（预填充段），剩余 10% 的 token 作为未来查询段。我们将 token 划分为长度为 $m$ 的非重叠窗口，使用与主要分析相同的 $m$。对于固定的层 $\ell$ 和头 $h$，我们通过平均每个窗口内的完整缓存注意力输出来计算窗口摘要：

$$
s_{W}^{(\ell,h)}\;=\;\frac{1}{|W|}\sum_{i\in W}A_{i}^{(\text{full},\ell,h)}V_{\text{full}}^{(\ell,h)}\;\in\;\mathbb{R}^{d_{h}},
$$

其中 $A_{i}^{(\text{full},\ell,h)}$ 表示头 $(\ell,h)$ 上查询 token $i$ 的完整缓存注意力权重，$d_{h}$ 是头维度。然后我们计算窗口摘要之间的余弦相似度，形成跨窗口相似度矩阵，其第 $(u,v)$ 项为 $\cos\!\big(s_{W_{u}}^{(\ell,h)},s_{W_{v}}^{(\ell,h)}\big)$。正文中，图 3 报告了在 HotpotQA 上的分析；这里，我们在 NarrativeQA 上可视化类似结果。

#### 发现

图 6 显示，对于大多数头，跨窗口相似度通常接近 1，许多矩阵几乎呈现均匀明亮。这表明，在广泛的层和头范围内，完整缓存注意力输出的*方向*在查询窗口间变化很小，即使比较序列不同部分的窗口也是如此。我们也观察到跨头的异质性：少数头表现出更多结构化变化（例如，带状模式或涉及早期窗口的较低相似度），表明注意力输出存在适度的窗口依赖性偏移。尽管如此，总体高相似度支持了 GRKV 的前提：优化缓存以在代理窗口上匹配完整缓存输出，为未来查询诱导的输出提供了有意义的代理，同时避免对任何单个查询 token 的脆弱过拟合。

### C.1 代理窗口鲁棒性和失败模式

#### 位置鲁棒性

我们使用 Llama-3.1-8B-Instruct、SnapKV 和 10% 缓存预算，评估 $m=32$ 的连续早期、中间和后期提示窗口，所有其他设置固定。表 7 报告下游得分而非仅注意力输出相似度。

在此消融中，所有位置均优于 SnapKV，尽管后期窗口在 RULER 上表现最佳。这支持了测试设置中的经验位置鲁棒性，而非严格的位置不变性。

#### 面向检索的压力测试

我们还从 16K RULER 的完整缓存轨迹中提取前 32 个保留的解码查询，并在固定查询和生成前缀的情况下重放 SnapKV 和 GRKV 缓存。这些保留查询未被 GRKV 使用。失败是指 GRKV 降低代理窗口重建误差但提高保留实际查询误差的样本–头情况。

| 范围 | SnapKV | GRKV | 实际查询 $\Delta$ 误差 | 失败率 |
| --- | --- | --- | --- | --- |
| 全部 13 项任务 | 27.44 | 29.09 | $-0.00767$ | 2.38% |
| 8 项 NIAH 任务 | 24.46 | 25.98 | $-0.00595$ | 0.75% |

表 8：保留查询检索压力测试。负误差变化有利于 GRKV。

GRKV 改善了 6 项 NIAH 任务并与 2 项持平，但将 CWE、QA-1 和 QA-2 分别降低 1.46、0.80 和 0.20 分，表明增益并不均匀。失败案例集中在表 8 所示的弱对齐尾部：头级代理–实际相似度最低 10% 的失败率为 7.69%，而其余 90% 为 1.79%。因此，在该压力测试中，代理优化平均传递有效，但当代理查询和实际查询对齐不佳时可能失败。

算法 1 全局回归 KV 缓存合并（GRKV）

 输入：完整缓存 $K_{\text{full}},V_{\text{full}}$；初始保留缓存 $K_{\text{Ret}}^{0},V_{\text{Ret}}^{0}$；代理查询 $Q_{\text{win}}$。

 超参数：固定 token 集 $\mathcal{F}$；岭系数 $\lambda_{k},\lambda_{v}$；最大步数 $S$。

 输出：合并缓存 $K_{\text{Ret}}^{*},V_{\text{Ret}}^{*}$。

  $\mathcal{G}\leftarrow\{1,\ldots,c\}\setminus\mathcal{F}$ // 自由保留 token

  $Y\leftarrow\operatorname{softmax}(Q_{\text{win}}K_{\text{full}}^{\top}/\sqrt{d})V_{\text{full}}$

  $K_{\text{Ret}}^{(0)}\leftarrow K_{\text{Ret}}^{0}$, $V_{\text{Ret}}^{(0)}\leftarrow V_{\text{Ret}}^{0}$

 for $t=0,\ldots,S-1$ do

   $K_{\mathrm{old}}\leftarrow K_{\text{Ret}}^{(t)}$,  $V_{\mathrm{old}}\leftarrow V_{\text{Ret}}^{(t)}$

   $X\leftarrow\operatorname{softmax}(Q_{\text{win}}(K_{\text{Ret}}^{(t)})^{\top}/\sqrt{d})$    $\begin{aligned} R_{V}\leftarrow{}Y-X_{\mathcal{F}}(V_{\text{Ret}}^{0})_{\mathcal{F}}-X_{\mathcal{G}}(V_{\text{Ret}}^{0})_{\mathcal{G}}\end{aligned}$    $Z\leftarrow\big(X_{\mathcal{G}}X_{\mathcal{G}}^{\top}+\lambda_{v}I_{m}\big)^{-1}R_{V}$    $(V_{\text{Ret}}^{(t+1)})_{\mathcal{G}}\leftarrow(V_{\text{Ret}}^{0})_{\mathcal{G}}+X_{\mathcal{G}}^{\top}Z$    $(V_{\text{Ret}}^{(t+1)})_{\mathcal{F}}\leftarrow(V_{\text{Ret}}^{0})_{\mathcal{F}}$    $f(K)=\operatorname{softmax}(Q_{\text{win}}K^{\top}/\sqrt{d})V_{\text{Ret}}^{(t+1)}$    $E\leftarrow Y-f(K_{\text{Ret}}^{(t)})$    $G_{\mathcal{G}}\leftarrow(K_{\text{Ret}}^{(t)})_{\mathcal{G}}-(K_{\text{Ret}}^{0})_{\mathcal{G}}$

   $J_{\mathcal{G}}\leftarrow\left.\frac{\partial f}{\partial K_{\mathcal{G}}}\right|_{K=K_{\text{Ret}}^{(t)}}$ // 向量化

   $r_{K}\leftarrow\operatorname{vec}(E)+J_{\mathcal{G}}\operatorname{vec}(G_{\mathcal{G}})$

  求解 $(J_{\mathcal{G}}J_{\mathcal{G}}^{\top}+\lambda_{k}I_{\mathcal{Y}})\alpha=r_{K}$

   $\operatorname{vec}((K_{\text{Ret}}^{(t+1)})_{\mathcal{G}})\leftarrow\operatorname{vec}((K_{\text{Ret}}^{0})_{\mathcal{G}})+J_{\mathcal{G}}^{\top}\alpha$    $(K_{\text{Ret}}^{(t+1)})_{\mathcal{F}}\leftarrow(K_{\text{Ret}}^{0})_{\mathcal{F}}$    $\delta_{K}\leftarrow\|K_{\text{Ret}}^{(t+1)}-K_{\mathrm{old}}\|_{\infty}$    $\delta_{V}\leftarrow\|V_{\text{Ret}}^{(t+1)}-V_{\mathrm{old}}\|_{\infty}$

  if $\max(\delta_{K},\delta_{V})\leq 1\mathrm{e}{-}9$ then

   break

  end if

 end for

 令 $K_{\text{Ret}}^{*},V_{\text{Ret}}^{*}$ 为最终迭代值。

 return $K_{\text{Ret}}^{*},V_{\text{Ret}}^{*}$

## 附录 D GRKV 更新的推导

本附录推导 GRKV 使用的两个更新规则。我们遵循正文中的符号。定义代理查询窗口的完整缓存投影前注意力输出目标为 $Y\triangleq A_{\text{win}}^{(\text{full})}V_{\text{full}}\in\mathbb{R}^{m\times d}$。系数 $\lambda_{k}>0$ 和 $\lambda_{v}>0$ 分别控制键和值的正则化强度。GRKV 在值步骤（固定 $K_{\text{Ret}}$）和键步骤（固定 $V_{\text{Ret}}$）之间交替。

### D.1 通过 Woodbury 恒等式的值步骤对偶形式

在当前键固定的情况下，定义 $X\triangleq A_{\text{win}}^{(\text{Ret})}=\operatorname{softmax}\!\left(Q_{\text{win}}K_{\text{Ret}}^{\top}/\sqrt{d}\right)\in\mathbb{R}^{m\times c}$。正文中的值步骤目标为：

$$
\min_{V_{\text{Ret}}}\left\|Y-XV_{\text{Ret}}\right\|_{F}^{2}+\lambda_{v}\left\|V_{\text{Ret}}-V_{\text{Ret}}^{0}\right\|_{F}^{2}~.
$$

#### 原始解

定义 $\Delta V=V_{\text{Ret}}-V_{\text{Ret}}^{0}$，$M=\left(X^{\top}X+\lambda_{v}I_{c}\right)$，$N=\left(XX^{\top}+\lambda_{v}I_{m}\right)$，$E_{V}=Y-XV_{\text{Ret}}^{0}$。将 $V_{\text{Ret}}=V_{\text{Ret}}^{0}+\Delta V$ 代入式 (28) 得到岭问题：

$$
\min_{\Delta V}\left\|E_{V}-X\Delta V\right\|_{F}^{2}+\lambda_{v}\left\|\Delta V\right\|_{F}^{2}~.
$$

关于 $\Delta V$ 求导并令其为零，得：

$$
M\Delta V=X^{\top}E_{V}~,
$$

因此：

$$
\displaystyle V_{\text{Ret}}^{*}
$$

$$
\displaystyle=V_{\text{Ret}}^{0}+M^{-1}X^{\top}\left(Y-XV_{\text{Ret}}^{0}\right)
$$

$$
\displaystyle=M^{-1}\left(X^{\top}Y+\lambda_{v}V_{\text{Ret}}^{0}\right),
$$

这是式 7 中的闭式形式。这里，$V_{\text{Ret}}^{*}$ 对应于合并值缓存。

#### 对偶形式

当 $c$ 很大时，求解 $c\times c$ 系统可能代价高昂。使用岭恒等式：

$$
M^{-1}X^{\top}=X^{\top}N^{-1},
$$

式 (31) 变为：

$$
V_{\text{Ret}}^{*}=V_{\text{Ret}}^{0}+X^{\top}N^{-1}\left(Y-XV_{\text{Ret}}^{0}\right).
$$

等价地，定义窗口大小的变量 $Z\triangleq N^{-1}\left(Y-XV_{\text{Ret}}^{0}\right)\in\mathbb{R}^{m\times d}$。那么：

$$
V_{\text{Ret}}^{*}=V_{\text{Ret}}^{0}+X^{\top}Z~.
$$

这与正文中的对偶形式匹配。对偶形式需要求解 $m\times m$ 系统而非 $c\times c$ 系统，这是高效的，因为 GRKV 使用小的代理窗口（例如 $m=32$），而 $c$ 可能大得多。

| 任务 | 任务类型 | 评估指标 | 平均长度 | 语言 | 样本数 |
| --- | --- | --- | --- | --- | --- |
| NarrativeQA | 单文档问答 | F1 | 18,409 | EN | 200 |
| Qasper | 单文档问答 | F1 | 3,619 | EN | 200 |
| MultiFieldQA-en | 单文档问答 | F1 | 4,559 | EN | 150 |
| HotpotQA | 多文档问答 | F1 | 9,151 | EN | 200 |
| 2WikiMultihopQA | 多文档问答 | F1 | 4,887 | EN | 200 |
| MuSiQue | 多文档问答 | F1 | 11,214 | EN | 200 |
| GovReport | 摘要生成 | ROUGE-L | 8,734 | EN | 200 |
| QMSum | 摘要生成 | ROUGE-L | 10,614 | EN | 200 |
| MultiNews | 摘要生成 | ROUGE-L | 2,113 | EN | 200 |
| TREC | 少样本学习 | Accuracy | 5,177 | EN | 200 |
| TriviaQA | 少样本学习 | F1 | 8,209 | EN | 200 |
| SAMSum | 少样本学习 | ROUGE-L | 6,258 | EN | 200 |
| PassageCount | 合成任务 | Accuracy | 11,141 | EN | 200 |
| PassageRetrieval-en | 合成任务 | Accuracy | 9,289 | EN | 200 |
| LCC | 代码 | Edit Sim | 1,235 | Python/C#/Java | 500 |
| RepoBench-P | 代码 | Edit Sim | 4,206 | Python/Java | 500 |

表 9：16 项 LongBench 数据集详情。

| 任务 | 任务类型 | 评估指标 | 平均长度 | 语言 | 样本数 |
| --- | --- | --- | --- | --- | --- |
| NIAH-S1 | 检索 / Passkey | String Match | 16,384 | EN | 500 |
| NIAH-S2 | 检索 / Vanilla NIAH | String Match | 16,384 | EN | 500 |
| NIAH-S3 | 检索 / Long Value | String Match | 16,384 | EN | 500 |
| NIAH-MK1 | 检索 / Multi-Key | String Match | 16,384 | EN | 500 |
| NIAH-MK2 | 检索 / Line Retrieval | String Match | 16,384 | EN | 500 |
| NIAH-MK3 | 检索 / KV Retrieval | String Match | 16,384 | EN | 500 |
| NIAH-MV | 检索 / Multi-Value | String Match | 16,384 | EN | 500 |
| NIAH-MQ | 检索 / Multi-Query | String Match | 16,384 | EN | 500 |
| VT | 多跳追踪 | String Match | 16,384 | EN | 500 |
| CWE | 聚合 | String Match | 16,384 | EN | 500 |
| FWE | 聚合 | String Match | 16,384 | EN | 500 |
| QA-1 (SQuAD) | 问答 | String Match | 16,384 | EN | 500 |
| QA-2 (HotpotQA) | 问答 | String Match | 16,384 | EN | 500 |

表 10：16K 上下文长度设置下的 13 项 RULER 任务详情。
### D.2 局部对偶键更新

在当前值 $V_{\text{Ret}}$ 固定的情况下，定义 $f(K)=\operatorname{softmax}\!\left(Q_{\text{win}}K^{\top}/\sqrt{d}\right)V_{\text{Ret}}$。在当前键缓存 $K_{\text{Ret}}$ 处，令 $E=Y-f(K_{\text{Ret}})$，$G=K_{\text{Ret}}-K_{\text{Ret}}^{0}$。键目标函数是非线性的，因为 $K_{\text{Ret}}$ 出现在 softmax 内部。对于更新 $\Delta K$，我们使用一阶近似：

$$
f(K_{\text{Ret}}+\Delta K)\approx f(K_{\text{Ret}})+\mathcal{J}[\Delta K],
$$

其中 $\mathcal{J}$ 是 $f$ 关于 $K$ 的导数算子，在当前 $K_{\text{Ret}}$ 处求值。令 $J\in\mathbb{R}^{md\times cd}$ 表示 $\mathcal{J}$ 的向量化矩阵表示，并令 $e=\operatorname{vec}(E)$，$\delta=\operatorname{vec}(\Delta K)$，以及 $g=\operatorname{vec}(G)$。将线性化代入键目标函数得到局部岭问题：

$$
\min_{\delta}\left\|e-J\delta\right\|_{2}^{2}+\lambda_{k}\left\|\delta+g\right\|_{2}^{2}~.
$$

令 $z=\delta+g$。公式 (36) 变为：

$$
\min_{z}\left\|e+Jg-Jz\right\|_{2}^{2}+\lambda_{k}\left\|z\right\|_{2}^{2}~.
$$

正规方程为：

$$
\left(J^{\top}J+\lambda_{k}I_{cd}\right)z=J^{\top}(e+Jg)~.
$$

使用标准岭恒等式：

$$
\left(J^{\top}J+\lambda_{k}I_{cd}\right)^{-1}J^{\top}=J^{\top}\left(JJ^{\top}+\lambda_{k}I_{\mathcal{Y}}\right)^{-1},
$$

其中 $I_{\mathcal{Y}}\in\mathbb{R}^{md\times md}$ 是向量化输出空间上的单位矩阵，我们得到：

$$
z=J^{\top}\alpha,
$$

其中 $\alpha=\left(JJ^{\top}+\lambda_{k}I_{\mathcal{Y}}\right)^{-1}(e+Jg)$。令 $K_{\text{Ret}}^{*}$ 表示合并后的键缓存。由于 $z=\delta+g=\operatorname{vec}(K_{\text{Ret}}+\Delta K-K_{\text{Ret}}^{0})$，更新后的键缓存满足以下规则：

$$
\operatorname{vec}(K_{\text{Ret}}^{*})=\operatorname{vec}(K_{\text{Ret}}^{0})+J^{\top}\alpha~.
$$

等价地，隐含向量化：

$$
K_{\text{Ret}}^{*}=K_{\text{Ret}}^{0}+\operatorname{unvec}\!\left(J^{\top}\alpha\right).
$$

这就是公式 10 中使用的形式。在实现中，GRKV 以无矩阵方式应用算子 $JJ^{\top}+\lambda_{k}I_{\mathcal{Y}}$，使用雅可比向量积和向量雅可比积，并使用共轭梯度法求解对偶系统。这避免了显式构造 $J$ 或 $JJ^{\top}$。

### D.3 优化过程中的固定 Token

为了清晰起见，上述推导假设所有保留 token 都允许被更新。当一部分 token 被固定时，相同的推导在将优化变量限制为自由 token 的情况下仍然适用，同时保持固定 token 不变。令 $\mathcal{F}$ 和 $\mathcal{G}$ 分别表示固定和自由 token 集合。对于值更新步骤，我们首先从目标中减去固定 token 的贡献，$Y_{\mathcal{G}}=Y-X_{\mathcal{F}}(V_{\text{Ret}}^{0})_{\mathcal{F}}$，然后仅对 $X_{\mathcal{G}}$ 和 $(V_{\text{Ret}})_{\mathcal{G}}$ 应用岭求解。对于键更新步骤，我们类似地将雅可比矩阵 $J$ 限制到对应于自由键变量的列。

算法 1 提供了详细的伪代码。

## 附录 E LongBench 和 RULER 的基准测试详情

我们使用 LongBench（MIT 许可证）和 RULER（Apache License, Version 2.0 许可证）作为基准测试。我们对这些基准测试的使用符合其预期用途。表 9 提供了 LongBench 中 16 个数据集的详细信息。表 10 提供了 RULER 中 13 个任务的详细信息。

## 附录 F 20% 缓存预算下 LongBench 和 RULER 的额外结果

Method cwe fwe niah\_mk1 niah\_mk2 niah\_mk3 niah\_mq niah\_mv niah\_s1 niah\_s2 niah\_s3 qa\_1 qa\_2 vt Avg. Better Llama-3.1-8B-Instruct, 16K RULER, 20% Cache Budget Full Cache 89.28 90.33 99.60 100.00 99.00 98.90 98.90 100.00 100.00 100.00 80.80 57.20 99.72 93.36 – SnapKV 22.68 72.47 59.00 12.00 4.60 43.20 38.85 89.80 87.20 3.20 28.60 31.80 76.08 43.81 0/13 w. CaM 3.58 83.80 45.20 9.00 4.20 31.90 29.20 66.80 76.20 2.80 29.00 32.80 27.80 34.02 3/13 w. D2O 3.90 68.53 50.80 4.00 1.60 36.35 29.30 91.40 81.20 3.20 21.80 29.00 67.64 37.59 1/13 w. GRKV 20.30 75.07 65.00 14.20 4.80 46.65 41.65 91.20 91.00 3.00 28.60 32.20 77.48 45.47 10/13 CriticalKV 41.90 77.07 90.40 14.60 3.60 90.30 80.90 95.00 99.00 5.80 37.00 36.60 84.88 58.23 0/13 w. CaM 4.94 84.00 80.60 8.40 3.20 73.00 66.85 88.60 93.80 4.60 37.40 33.60 38.16 47.47 2/13 w. D2O 12.90 70.13 86.40 5.40 1.60 86.90 75.55 94.20 96.40 3.80 23.80 31.00 80.04 51.39 0/13 w. GRKV 42.22 78.80 91.20 15.20 3.60 90.15 81.25 95.20 99.00 6.20 37.60 37.40 85.80 58.74 10/13 Mistral-7B-Instruct-v0.3, 16K RULER, 20% Cache Budget Full Cache 82.64 88.07 97.60 95.00 77.60 88.50 88.65 94.40 96.40 99.60 72.00 49.80 96.04 86.64 – SnapKV 68.32 84.67 14.40 5.60 1.20 10.75 9.35 46.00 11.00 2.40 28.40 34.60 15.80 25.58 0/13 w. CaM 42.42 91.40 14.00 4.40 1.40 9.60 9.05 22.60 10.80 2.40 30.40 32.60 6.68 21.37 3/13 w. D2O 59.96 83.53 12.40 3.20 0.40 10.35 9.65 45.80 10.80 2.40 26.00 31.60 7.64 23.36 1/13 w. GRKV 70.38 85.00 16.60 5.60 1.40 11.35 9.80 45.40 14.60 2.40 28.60 33.60 16.28 26.23 9/13 CriticalKV 77.66 81.33 25.20 6.20 1.40 18.90 17.80 44.00 35.80 2.40 35.60 37.20 41.76 32.71 0/13 w. CaM 43.30 88.73 23.80 4.60 1.00 15.75 14.60 43.60 29.40 2.40 36.00 32.20 20.40 27.37 2/13 w. D2O 65.64 79.07 21.00 3.00 0.80 17.05 15.65 46.40 35.00 2.60 27.40 34.40 20.60 28.35 2/13 w. GRKV 77.40 82.13 26.60 6.00 1.60 19.50 18.20 45.40 38.00 2.40 35.60 36.80 41.88 33.19 8/13

表 12：所有 13 个 RULER 任务的详细得分。Avg. 列报告所有任务的平均得分，Better 列报告方法优于其基础驱逐方法的任务数量。

| Factor | Setting | Avg. |
| --- | --- | --- |
| Regularization strength | $\lambda=1$ | 27.95 |
| ($\lambda=\lambda_{k}=\lambda_{v}$) | $\lambda=10^{-1}$ | 28.47 |
|  | $\lambda=10^{-2}\dagger$ | 29.09 |
|  | $\lambda=0$ | 27.49 |
| Fixed retained-token ratio | $\beta=0\%$ | 28.48 |
| ($\beta$) | $\beta=10\%\dagger$ | 29.09 |
|  | $\beta=20\%$ | 28.90 |
|  | $\beta=30\%$ | 28.94 |
| Update steps | $S=1\dagger$ | 29.09 |
| ($S$) | $S=2$ | 28.77 |
|  | $S=3$ | 28.84 |
| Surrogate window size | $m=32\dagger$ | 29.09 |
| ($m$) | $m=48$ | 27.12 |
|  | $m=64$ | 26.50 |
| Sink and window tokens | Fixed $\dagger$ | 29.09 |
|  | Updated | 28.72 |
| Optimized cache components | GRK | 29.05 |
|  | GRV | 28.40 |
|  | GRKV $\dagger$ | 29.09 |

表 13：在 10% 缓存预算下，使用 SnapKV 在 Llama-3.1-8B-Instruct 上的 GRKV 消融实验。粗体表示每组中的最佳设置。$\dagger$ 表示默认设置。$\lambda=0$ 表示无正则化。

<table><thead><tr><th>Model</th><th>Retention</th><th>Method</th><th>Base</th><th>GRKV</th></tr></thead><tbody><tr><td rowspan="3">Llama-3.1 -8B-Instruct</td><td rowspan="2">Span-based</td><td>PyramidKV</td><td>28.55</td><td>30.49</td></tr><tr><td>Ada-KV</td><td>31.50</td><td>32.17</td></tr><tr><td>Token-based</td><td>H2O</td><td>19.33</td><td>22.43</td></tr><tr><td rowspan="2">Qwen3-14B</td><td rowspan="2">Span-based</td><td>SnapKV</td><td>32.23</td><td>34.10</td></tr><tr><td>CriticalKV</td><td>52.61</td><td>53.32</td></tr></tbody></table>

表 14：10% 缓存预算下的 RULER 兼容性。每行比较基础驱逐方法与其 GRKV 增强版本。

![Refer to caption](imgs/arxiv-2605-31105/img-007-figure6.png)

图 7：在两个 A6000 GPU 上，跨 16K–32K 上下文长度和批量大小 1–3 的首 token 时间和解码延迟。

| Configuration | $\lambda$ | $m$ | $S$ | LB loss ($\times 10^{-3}$) | LongBench | RULER loss ($\times 10^{-3}$) | RULER |
| --- | --- | --- | --- | --- | --- | --- | --- |
| SnapKV | – | – | – | 7.102 | 33.96 | 7.268 | 27.44 |
| $+$ CaM | – | – | – | 9.767 | 32.27 | 10.697 | 18.19 |
| $+$ D2O | – | – | – | 17.036 | 27.44 | 8.784 | 23.35 |
| $+$ AsymKV | – | – | – | 14.726 | 28.97 | – | – |
| $+$ GRKV | 1 | 32 | 1 | 6.905 | 34.33 | 6.885 | 27.95 |
| $+$ GRKV | 0.1 | 32 | 1 | 6.799 | 34.29 | 6.463 | 28.47 |
| $+$ GRKV (default) | 0.01 | 32 | 1 | 5.940 | 34.58 | 5.655 | 29.09 |
| $+$ GRKV | 0 | 32 | 1 | 2.283 | 32.06 | 2.173 | 27.49 |
| $+$ GRKV | 0.01 | 48 | 1 | 7.621 | 33.86 | 7.387 | 27.12 |
| $+$ GRKV | 0.01 | 64 | 1 | 7.838 | 33.49 | 7.616 | 26.50 |
| $+$ GRKV | 0.01 | 32 | 2 | 5.035 | 34.33 | 4.793 | 28.77 |
| $+$ GRKV | 0.01 | 32 | 3 | 4.735 | 34.19 | 4.508 | 28.84 |

表 15：合并方法和 GRKV 配置之间的通用重构差异和下游性能。

| Model | Base | Base score | $+$ GRKV score | Gain | 95% paired-bootstrap CI | Exact $p$ |
| --- | --- | --- | --- | --- | --- | --- |
| Llama-3.1-8B | SnapKV | $33.95\pm 0.09$ | $34.63\pm 0.10$ | +0.68 | \[+0.45,+0.94\] | $3.1\times 10^{-5}$ |
| Llama-3.1-8B | CriticalKV | $35.89\pm 0.15$ | $36.60\pm 0.03$ | +0.71 | \[+0.47,+0.98\] | $3.1\times 10^{-5}$ |
| Mistral-7B | SnapKV | $33.07\pm 0.05$ | $33.85\pm 0.09$ | +0.78 | \[+0.35,+1.29\] | $1.9\times 10^{-3}$ |
| Mistral-7B | CriticalKV | $33.72\pm 0.06$ | $34.35\pm 0.10$ | +0.63 | \[+0.36,+0.92\] | $4.9\times 10^{-4}$ |

表 16：三种子 LongBench 结果和任务级配对显著性检验。

Context Full peak SnapKV peak GRKV peak Full $\rightarrow$ GRKV KV 16K 18.79 17.01 17.01 $2.00\rightarrow 0.20$ 32K 22.61 19.01 19.01 $4.00\rightarrow 0.40$

表 17：A100 预填充峰值和预填充后 KV 内存（GiB），使用 BF16、FlashAttention-2、批量大小 1 和 10% 预算。

本附录报告了在更大的 20% KV 缓存预算下，LongBench 和 RULER 的详细任务级结果。所有设置遵循正文。与主实验中的 10% 预算相比，20% 预算在驱逐后保留了更多 token。在这种不那么激进的压缩情况下，GRKV 仍然是跨基准测试、模型骨干和基础驱逐方法最可靠的 KV 缓存合并方法。

#### LongBench（20% 预算）

表 11 报告了所有 16 个 LongBench 任务的任务级得分。GRKV 在两个模型骨干上一致地提高了两种基础驱逐方法的平均得分。在 Llama-3.1-8B-Instruct 上，它将 SnapKV 从 39.62 提高到 40.28，在 12/16 任务上有提升，并将 CriticalKV 从 42.00 提高到 42.52，在 14/16 任务上有提升。在 Mistral-7B-Instruct-v0.3 上，它将 SnapKV 从 36.46 提高到 36.99，将 CriticalKV 从 38.47 提高到 39.05，分别在 13/16 和 15/16 任务上有改进。这些提升比局部 KV 缓存合并基线更一致。CaM、D2O 和 AsymKV 偶尔会改进个别任务，但它们在所有四种 LongBench 设置中都降低了平均得分。这种模式与正文结果一致：当保留缓存已经包含更多 token 时，局部合并仍然可能过度聚合信息，而 GRKV 的全局岭正则化重构提供了一种更稳定的方式来从驱逐 token 中恢复信息。

#### RULER（16K，20% 预算）

表 12 报告了所有 13 个 RULER 任务的结果。GRKV 再次在两个模型骨干上改进了两种基础驱逐方法。在 Llama-3.1-8B-Instruct 上，SnapKV 与 GRKV 将平均得分从 43.81 提高到 45.47，在 10/13 任务上有提升，CriticalKV 与 GRKV 从 58.23 提高到 58.74，同样在 10/13 任务上有提升。在 Mistral-7B-Instruct-v0.3 上，SnapKV 与 GRKV 从 25.58 提高到 26.23，在 9/13 任务上有提升，而 CriticalKV 与 GRKV 从 32.71 提高到 33.19，在 8/13 任务上有提升。改进在面向检索的 NIAH 变体和变量跟踪任务上最为明显，在这些任务中，有用证据可能分散在整个上下文中。相比之下，CaM 和 D2O 通常会降低相对于相应基础驱逐方法的平均得分，尤其是在检索密集型设置中。这些 20% 预算结果强化了主要结论，即 GRKV 在不同缓存预算下都是鲁棒的，并且在基于片段的保留策略下，全局重构比局部 KV 缓存合并更可靠。

| Method | 16K TTFT (s), BS1/2 | 32K TTFT (s), BS1/2 | 16K decode (ms/token), BS1/2 | 32K decode (ms/token), BS1/2 |
| --- | --- | --- | --- | --- |
| Full Cache | 8.34 / 25.06 | 30.66 / 94.81 | 84.45 / 113.29 | 153.51 / 184.76 |
| SnapKV | 9.01 / 26.19 | 31.79 / 95.54 | 27.76 / 28.24 | 27.74 / 28.38 |
| SnapKV $+$ GRKV | 9.17 / 26.39 | 32.61 / 96.92 | 28.43 / 29.74 | 28.44 / 29.67 |
| SnapKV $+$ D2O | 9.02 / 26.51 | 32.49 / 97.32 | 27.35 / 28.74 | 27.41 / 28.72 |
| SnapKV $+$ CaM | 20.12 / 48.39 | 50.31 / 133.96 | 28.87 / 29.89 | 28.90 / 29.91 |
| SnapKV $+$ AsymKV | 49.29 / 94.78 | 129.88 / 236.73 | 57.53 / 59.68 | 59.52 / 60.72 |

表 18：使用统一 eager-attention 后端和 10% 缓存预算的端到端效率。

| Budget | Linearize | CG | K update | V update | TTFT |
| --- | --- | --- | --- | --- | --- |
| 10% | 0.02 | 0.31 | 0.33 | 0.06 | 5.48 |
| 20% | 0.04 | 0.57 | 0.61 | 0.11 | 6.07 |

表 19：32K 下 A100 上 GRKV 构造时间分解（秒）。

## 附录 G 消融实验、兼容性和效率的额外结果

表 13 报告了在 10% 缓存预算下，使用 SnapKV 与 GRKV 在 Llama-3.1-8B-Instruct 上的 RULER 额外消融实验。趋势与正文中的 LongBench 消融实验一致。

正则化强度。正则化仍然很重要：默认的 $\lambda_{k}=\lambda_{v}=10^{-2}$ 达到最佳平均得分（29.09），而移除正则化会将得分降低到 27.49。更强的正则化也会削弱性能，$\lambda_{k}=\lambda_{v}=10^{-1}$ 和 $\lambda_{k}=\lambda_{v}=1$ 分别获得 28.47 和 27.95。这支持了岭正则化的作用，即允许有用的重构，同时防止过于激进的 KV 缓存更新。

固定保留 token 比例。固定保留 token 比例也会影响性能。固定前 $\beta=10\%$ 的高注意力保留 token 获得最佳得分（29.09），优于更新所有保留 token（28.48）和固定更大比例（如 $\beta=20\%$（28.90）或 $\beta=30\%$（28.94））。这表明保留一小组重要的锚点 token 可以提高优化稳定性，而固定过多的保留 token 会限制可用于全局重构的载体集合。

更新步数。交替更新步数遵循与正文消融实验类似的模式。单次更新步骤表现最佳（29.09），而将步数增加到 $S=2$ 或 $S=3$ 会将平均得分降低到 28.77 和 28.84。这表明额外的交替更新不会改进对下游查询的泛化能力，可能会过拟合代理窗口。

代理窗口大小。代理窗口大小在此 RULER 扫描中影响最大。默认的 $m=32$ 达到最高得分（29.09），而将窗口大小增加到 $m=48$ 和 $m=64$ 会将平均值降低到 27.12 和 26.50。这支持在主实验中使用 $m=32$，这与驱逐基线使用的窗口大小相匹配。

固定汇聚和窗口 token。固定汇聚和代理窗口 token 是有益的：更新它们会将性能从 29.09 降低到 28.72。

优化的缓存组件。同时更新键和值总体表现最佳（29.09），但仅键变体 GRK 非常接近（29.05），而仅值更新较弱（28.40）。这些结果表明键重构在 RULER 上尤其重要，而联合键值优化仍然提供最佳的默认配置。

兼容性。表 14 报告了在 10% 缓存预算下 RULER 的额外兼容性结果。结果表明 GRKV 在基于片段和基于 token 的保留方法上都保持有效。在 Llama-3.1-8B-Instruct 上，GRKV 改进了基于片段的预算分配方法 PyramidKV 和 Ada-KV，它们分别在层和头上动态分配 KV 缓存预算。具体而言，PyramidKV 从 28.55 提高到 30.49，Ada-KV 从 31.50 提高到 32.17。GRKV 还将基于 token 的 H2O 基线从 19.33 提高到 22.43，表明其全局重构目标不限于基于片段的保留策略。在更大的 Qwen3-14B 模型上，GRKV 进一步将基于片段的 SnapKV 从 32.23 提高到 34.10，将 CriticalKV 从 52.61 提高到 53.32。这些结果补充了正文中的 LongBench 兼容性结果，表明 GRKV 在不同的驱逐骨干、保留粒度、模型规模和基准测试中一致地改进了性能。

效率。我们还在两个 A6000 GPU 上评估了效率，批量大小为 1、2 和 3，上下文长度为 16K 和 32K。如图 7 所示，SnapKV 与 GRKV 保留了 SnapKV 的高效解码行为，同时为全局回归更新增加了适度的预填充成本。在 16K 时，SnapKV 与 GRKV 将预填充延迟从批量大小 1 的 3.65 秒增加到 5.91 秒，从批量大小 2 的 7.42 秒增加到 9.66 秒，从批量大小 3 的 11.47 秒增加到 14.41 秒。这些成本仍然远低于 AsymKV（达到 56.77、95.93 和 123.82 秒），并且在更大批量大小下也低于 CaM 的成本。在解码阶段，SnapKV 与 GRKV 保持接近 SnapKV：在 16K 时，批量大小 1、2 和 3 的解码延迟分别为 41.93、41.13 和 40.49 ms/token，相比之下 SnapKV 为 40.97、39.47 和 39.04 ms/token。

相同的趋势在 32K 时保持。SnapKV 与 GRKV 相对于 SnapKV 具有适度的预填充开销，将首 token 时间从批量大小 1 的 9.19 秒增加到 11.28 秒，从批量大小 2 的 20.31 秒增加到 22.69 秒，从批量大小 3 的 31.45 秒增加到 36.79 秒。此开销与 D2O 相当，且远小于 CaM 和 AsymKV，其中 AsymKV 在各批量大小下达到 155.87–353.55 秒。在解码期间，SnapKV 与 GRKV 再次保持接近 SnapKV 和其他压缩方法：SnapKV 与 GRKV 在各批量大小下获得 42.64、41.76 和 40.03 ms/token，而 Full Cache 随着批量大小的增加从 48.57 增长到 81.12 ms/token。这些结果支持正文中的观察，即 GRKV 保留了基于驱逐的压缩的解码优势，而其额外的回归步骤主要影响预填充，并且与更重的合并方法相比仍然实用。

### G.1 损失-性能相关性

我们检查在 Llama-3.1-8B-Instruct、10% 缓存预算和通用 SnapKV 骨干下，重构目标是否跟踪下游质量。为了可比性，所有配置使用相同的 32 个诊断查询和归一化差异：

$$
\displaystyle\mathcal{L}_{\mathrm{common}}
$$

$$
\displaystyle=\frac{\sum_{i,\ell,h}\|Y^{\mathrm{full}}_{i,\ell,h}-Y^{\mathrm{comp}}_{i,\ell,h}\|_{F}^{2}}{\sum_{i,\ell,h}\|Y^{\mathrm{full}}_{i,\ell,h}\|_{F}^{2}},
$$
$$
\displaystyle Y
$$

$$
\displaystyle=AV.
$$

这些诊断查询在配置之间共享，但不是保留的未来查询，并且不独立于 GRKV 优化。

在显示的配置中，LongBench 的 Pearson $r=-0.836$（$p=7.02\times 10^{-4}$）和 Spearman $\rho=-0.592$（$p=4.26\times 10^{-2}$）；RULER 的 Pearson $r=-0.754$（$p=7.38\times 10^{-3}$）和 Spearman $\rho=-0.836$（$p=1.33\times 10^{-3}$）。因此，在此比较中，较低的差异与较高的性能相关，但 $\lambda=0$ 和多步设置表明，如表 15 所示，关系并非严格单调。正则化和受约束的更新对于超出诊断窗口的泛化仍然很重要。

### G.2 多种子评估和显著性

我们使用种子 42、142 和 281 重复 LongBench 实验。得分是种子间的平均值和样本标准差。对于配对推断，我们对每个任务在种子上取平均值，使用 100,000 次重采样对 16 个任务级配对差异进行自举，并枚举所有 $2^{16}$ 个符号分配进行精确的双侧配对符号翻转检验。

GRKV 改进了所有 12/12 种子级模型-基础比较。所有置信区间都排除零，所有精确检验的 $p<0.002$，如表 16 所示；这支持稳定的总体增益，但并不意味着每个任务在每个种子上都有改进。

Method Budget TTFT Persistent KV LongBench SnapKV 10% 0.57 0.080 GiB 33.96 SnapKV $+$ GRKV 10% 0.69 0.080 GiB 34.58 SnapKV 12% 0.70 0.096 GiB 34.99

表 20：在平均长度 LongBench 输入上的近似等预填充计算比较。

| Context | Method | TTFT (s), BS1/2/3 | Decode (ms/token), BS1/2/3 |
| --- | --- | --- | --- |
| 16K | Full Cache | 3.17 / 3.40 / 5.13 | 32.58 / 34.59 / 41.78 |
| 16K | SnapKV | 3.22 / 3.88 / 5.63 | 29.38 / 29.43 / 31.08 |
| 16K | SnapKV $+$ GRKV | 3.50 / 4.47 / 6.43 | 30.55 / 30.46 / 30.82 |
| 16K | SnapKV $+$ D2O | 3.26 / 4.33 / 6.62 | 30.58 / 29.85 / 31.67 |
| 16K | SnapKV $+$ CaM | 10.06 / 20.03 / 30.35 | 30.93 / 29.90 / 30.12 |
| 16K | SnapKV $+$ AsymKV <sup>†</sup> | 62.92 / 120.99 / 179.06 | 57.71 / 59.87 / 62.02 |
| 32K | Full Cache | 4.99 / 8.42 / 12.59 | 39.18 / 48.14 / 64.89 |
| 32K | SnapKV | 5.50 / 9.31 / 13.67 | 31.62 / 31.59 / 32.45 |
| 32K | SnapKV $+$ GRKV | 6.07 / 10.28 / 14.89 | 31.19 / 30.34 / 32.37 |
| 32K | SnapKV $+$ D2O | 5.68 / 10.34 / 14.20 | 31.56 / 30.95 / 32.07 |
| 32K | SnapKV $+$ CaM | 18.14 / 36.47 / 54.16 | 30.90 / 30.01 / 32.03 |
| 32K | SnapKV $+$ AsymKV <sup>†</sup> | 164.28 / 299.43 / 434.58 | 62.48 / 63.74 / 65.00 |

表 21：20% 缓存预算下的端到端 A100 效率。<sup>†</sup> AsymKV 使用 eager attention；所有其他方法使用 FlashAttention-2。

### G.3 受控效率、内存和资源权衡

#### 持久缓存与瞬态预填充内存

报告的缓存预算是指压缩后的持久 KV 存储。在预填充期间，GRKV 按顺序处理层：先前处理的层被压缩，而只有当前层在被压缩缓存替换之前保留其完整缓存和回归工作空间。

在报告的精度下，GRKV 的预填充峰值与 SnapKV 相同，并且在 16K/32K 时分别保持在 Full Cache 以下 9.5%/15.9%，如表 17 所示。这并不意味着预填充从不访问完整的层缓存；它区分了瞬态工作内存和持久 KV 存储中的 90% 减少。

#### 统一注意力后端

为了控制 FlashAttention 兼容性，我们使用 eager attention 运行每个方法，同时保留每个方法的原始缓存压缩实现。设置使用一个 A100、CUDA 12.8、PyTorch 2.9.1、Transformers 4.57.3、CUDA 事件计时、一次预热和四次测量重复。

在此受控后端下，GRKV 在 SnapKV 上增加 0.8–2.6% 的首 token 时间，并保持接近 D2O，如表 18 所示。正文中的 FlashAttention 结果展示了与高效内核的兼容性，而不是替代这种受控比较。

#### 回归开销和键更新成本

表 19 分离了 32K 下使用 FlashAttention-2 和批量大小 1 的额外构造工作。K 更新等于线性化加上共轭梯度法（CG），包括 JVP/VJP 操作。

K 更新在 10%/20% 时贡献了增加的回归时间的 84.6%/84.7%，CG 贡献了 K 更新时间的 93–94%。在 10% 时，GRV/GRK/GRKV 在 LongBench 上得分为 34.40/34.21/34.58，在 RULER 上为 28.40/29.05/29.09。因此，GRV 是轻量级变体，而键更新在计算允许时在 LongBench 上提供额外的 0.18 分，在 RULER 上提供 0.69 分。

#### 等内存和近似等预填充比较

在固定持久内存下，GRKV 将 SnapKV 提高 0.62 分，而不改变 0.080 GiB 的压缩缓存。然而，在几乎相等的首 token 时间下，12% 的 SnapKV 好 0.41 分，并使用 20% 更多的持久 KV 内存，如表 20 所示。因此，当内存允许且预填充延迟是主要约束时，增加缓存是更可取的；GRKV 针对持久服务内存或并发容量受限的设置。

#### 20% 预算下的端到端结果

表 21 报告了跨上下文长度和批量大小的 A100 测量；首 token 时间包括完整的回归求解。在所有六种设置中，向 SnapKV 添加 GRKV 仅增加首 token 时间 8.7–15.2%，而解码延迟最多改变 4.0%。GRKV 还与 D2O 保持竞争力：它们的首 token 时间和解码延迟最多相差 7.4% 和 2.7%。与 CaM 相比，GRKV 减少首 token 时间 65.2–78.8%，同时将解码延迟保持在 2.3% 以内。相对于 Full Cache，GRKV 产生 10.4–31.5% 的一次性首 token 时间开销，但降低每 token 解码延迟 6.2–50.1%，在 32K 上下文和更大批量大小下减少尤其明显。这些结果揭示了预期的服务权衡：回归成本在预填充期间支付一次，而解码优势在生成的 token 上累积。我们将 AsymKV 排除在直接计时比较之外，因为它使用 eager attention 而不是 FlashAttention-2。
#### 未来方向

未来工作将探索 GRKV 与互补的 KV 缓存压缩范式的结合，例如跨层共享和基于子空间的压缩方法 [^34] [^14]。我们还将研究将 GRKV 从纯语言模型扩展到多模态和具身环境 [^18] [^39]。

[^1]: Marah Abdin, Jyoti Aneja, Harkirat Behl, Sébastien Bubeck, Ronen Eldan, Suriya Gunasekar, Michael Harrison, Russell J. Hewett, Mojan Javaheripi, Piero Kauffmann, James R. Lee, Yin Tat Lee, Yuanzhi Li, Weishung Liu, Caio C. T. Mendes, Anh Nguyen, Eric Price, Gustavo de Rosa, Olli Saarikivi, and 8 others. 2024. [Phi-4 Technical Report](https://arxiv.org/abs/2412.08905). *Preprint*, arXiv:2412.08905.

[^2]: Yushi Bai, Xin Lv, Jiajie Zhang, Hongchang Lyu, Jiankai Tang, Zhidian Huang, Zhengxiao Du, Xiao Liu, Aohan Zeng, Lei Hou, Yuxiao Dong, Jie Tang, and Juanzi Li. 2024. [LongBench: A bilingual, multitask benchmark for long context understanding](https://doi.org/10.18653/v1/2024.acl-long.172). In *Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)*, pages 3119–3137, Bangkok, Thailand. Association for Computational Linguistics.

[^3]: Zefan Cai, Yichi Zhang, Bofei Gao, Yuliang Liu, Yucheng Li, Tianyu Liu, Keming Lu, Wayne Xiong, Yue Dong, Junjie Hu, and Wen Xiao. 2025. [PyramidKV: Dynamic KV Cache Compression based on Pyramidal Information Funneling](https://openreview.net/forum?id=ayi7qezU87). In *Second Conference on Language Modeling*.

[^4]: Chi-Chih Chang, Wei-Cheng Lin, Chien-Yu Lin, Chong-Yan Chen, Yu-Fang Hu, Pei-Shuo Wang, Ning-Chi Huang, Luis Ceze, Mohamed Abdelfattah, and Kai-Chiang Wu. 2025. [Palu: KV-Cache Compression with Low-Rank Projection](https://proceedings.iclr.cc/paper_files/paper/2025/file/7da6e0e00702c60607a6ae05c802ef85-Paper-Conference.pdf). In *International Conference on Learning Representations*, volume 2025, pages 50222–50249.

[^5]: Wanyun Cui and Mingwei Xu. 2025. [Homogeneous Keys, Heterogeneous Values: Exploiting Local KV Cache Asymmetry for Long-Context LLMs](https://doi.org/10.52202/085713-2726). In *Advances in Neural Information Processing Systems*, volume 38, Main Conference, pages 81628–81650. Curran Associates, Inc.

[^6]: Tri Dao. 2024. [FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning](https://proceedings.iclr.cc/paper_files/paper/2024/file/98ed250b203d1ac6b24bbcf263e3d4a7-Paper-Conference.pdf). In *International Conference on Learning Representations*, volume 2024, pages 35549–35562.

[^7]: Tri Dao, Dan Fu, Stefano Ermon, Atri Rudra, and Christopher Ré. 2022. [FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness](https://doi.org/10.52202/068431-1189). In *Advances in Neural Information Processing Systems*, volume 35, pages 16344–16359. Curran Associates, Inc.

[^8]: Alessio Devoto, Maximilian Jeblick, and Simon Jégou. 2025. [Expected Attention: KV Cache Compression by Estimating Attention from Future Queries Distribution](https://arxiv.org/abs/2510.00636). *Preprint*, arXiv:2510.00636.

[^9]: Yuan Feng, Junlin Lv, Yukun Cao, Xike Xie, and S. Kevin Zhou. 2025. [Ada-KV: Optimizing KV Cache Eviction by Adaptive Budget Allocation for Efficient LLM Inference](https://doi.org/10.52202/085713-3773). In *Advances in Neural Information Processing Systems*, volume 38, Main Conference, pages 113152–113188. Curran Associates, Inc.

[^10]: Yuan Feng, Junlin Lv, Haoyu Guo, Yukun Cao, S Kevin Zhou, and Xike Xie. 2026. [CriticalKV: Optimizing KV Cache Eviction from an Output Perturbation Perspective](https://openreview.net/forum?id=vMwlcLyI4b). In *Forty-third International Conference on Machine Learning*.

[^11]: Yu Fu, Zefan Cai, Abedelkadir Asi, Wayne Xiong, Yue Dong, and Wen Xiao. 2025. [Not All Heads Matter: A Head-Level KV Cache Compression Method with Integrated Retrieval and Reasoning](https://proceedings.iclr.cc/paper_files/paper/2025/file/f649556471416b35e60ae0de7c1e3619-Paper-Conference.pdf). In *International Conference on Learning Representations*, volume 2025, pages 99269–99290.

[^12]: Suyu Ge, Yunan Zhang, Liyuan Liu, Minjia Zhang, Jiawei Han, and Jianfeng Gao. 2024. [Model Tells You What to Discard: Adaptive KV Cache Compression for LLMs](https://proceedings.iclr.cc/paper_files/paper/2024/file/639a9a172c044fbb64175b5fad42e9a5-Paper-Conference.pdf). In *International Conference on Learning Representations*, volume 2024, pages 22975–22988.

[^13]: Aaron Grattafiori, Abhimanyu Dubey, Abhinav Jauhri, Abhinav Pandey, Abhishek Kadian, Ahmad Al-Dahle, Aiesha Letman, Akhil Mathur, Alan Schelten, Alex Vaughan, Amy Yang, Angela Fan, Anirudh Goyal, Anthony Hartshorn, Aobo Yang, Archi Mitra, Archie Sravankumar, Artem Korenev, Arthur Hinsvark, and 540 others. 2024. [The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783). *Preprint*, arXiv:2407.21783.

[^14]: Jialong Han, You Wu, and Kewei Tu. 2026. [S <sup>4</sup> R: Selective Sampling, Subspaces, and Sparse Reconstruction for Compressed Long-Context KV Caching](https://arxiv.org/abs/2608.00528). *Preprint*, arXiv:2608.00528.

[^15]: Cheng-Ping Hsieh, Simeng Sun, Samuel Kriman, Shantanu Acharya, Dima Rekesh, Fei Jia, and Boris Ginsburg. 2024. [RULER: What's the Real Context Size of Your Long-Context Language Models?](https://openreview.net/forum?id=kIoBbc76Sy) In *First Conference on Language Modeling*.

[^16]: Albert Q. Jiang, Alexandre Sablayrolles, Arthur Mensch, Chris Bamford, Devendra Singh Chaplot, Diego de las Casas, Florian Bressand, Gianna Lengyel, Guillaume Lample, Lucile Saulnier, Lélio Renard Lavaud, Marie-Anne Lachaux, Pierre Stock, Teven Le Scao, Thibaut Lavril, Thomas Wang, Timothée Lacroix, and William El Sayed. 2023. [Mistral 7B](https://arxiv.org/abs/2310.06825). *Preprint*, arXiv:2310.06825.

[^17]: Tomáš Kočiský, Jonathan Schwarz, Phil Blunsom, Chris Dyer, Karl Moritz Hermann, Gábor Melis, and Edward Grefenstette. 2018. [The NarrativeQA reading comprehension challenge](https://doi.org/10.1162/tacl_a_00023). *Transactions of the Association for Computational Linguistics*, 6:317–328.

[^18]: Bo Li, Junjie Peng, Xiaohua Xie, and Jianhuang Lai. 2026. [COSMO: Consensus-Driven Shift Modulation for Source-Free Domain Adaptation](https://arxiv.org/abs/2608.04604). *Preprint*, arXiv:2608.04604.

[^19]: Yuhong Li, Yingbing Huang, Bowen Yang, Bharat Venkitesh, Acyr Locatelli, Hanchen Ye, Tianle Cai, Patrick Lewis, and Deming Chen. 2024. [SnapKV: LLM Knows What You are Looking for Before Generation](https://doi.org/10.52202/079017-0722). In *Advances in Neural Information Processing Systems*, volume 37, pages 22947–22970. Curran Associates, Inc.

[^20]: Akide Liu, Jing Liu, Zizheng Pan, Yefei He, Gholamreza Haffari, and Bohan Zhuang. 2024. [MiniCache: KV Cache Compression in Depth Dimension for Large Language Models](https://doi.org/10.52202/079017-4443). In *Advances in Neural Information Processing Systems*, volume 37, pages 139997–140031. Curran Associates, Inc.

[^21]: Zichang Liu, Aditya Desai, Fangshuo Liao, Weitao Wang, Victor Xie, Zhaozhuo Xu, Anastasios Kyrillidis, and Anshumali Shrivastava. 2023. [Scissorhands: Exploiting the Persistence of Importance Hypothesis for LLM KV Cache Compression at Test Time](https://doi.org/10.52202/075280-2279). In *Advances in Neural Information Processing Systems*, volume 36, pages 52342–52364. Curran Associates, Inc.

[^22]: OpenAI, Josh Achiam, Steven Adler, Sandhini Agarwal, Lama Ahmad, Ilge Akkaya, Florencia Leoni Aleman, Diogo Almeida, Janko Altenschmidt, Sam Altman, Shyamal Anadkat, Red Avila, Igor Babuschkin, Suchir Balaji, Valerie Balcom, Paul Baltescu, Haiming Bao, Mohammad Bavarian, Jeff Belgum, and 261 others. 2024. [GPT-4 Technical Report](https://arxiv.org/abs/2303.08774). *Preprint*, arXiv:2303.08774.

[^23]: Matanel Oren, Michael Hassid, Nir Yarden, Yossi Adi, and Roy Schwartz. 2024. [Transformers are multi-state RNNs](https://doi.org/10.18653/v1/2024.emnlp-main.1043). In *Proceedings of the 2024 Conference on Empirical Methods in Natural Language Processing*, pages 18724–18741, Miami, Florida, USA. Association for Computational Linguistics.

[^24]: Myle Ott, Sergey Edunov, Alexei Baevski, Angela Fan, Sam Gross, Nathan Ng, David Grangier, and Michael Auli. 2019. [fairseq: A fast, extensible toolkit for sequence modeling](https://doi.org/10.18653/v1/N19-4009). In *Proceedings of the 2019 Conference of the North American Chapter of the Association for Computational Linguistics (Demonstrations)*, pages 48–53, Minneapolis, Minnesota. Association for Computational Linguistics.

[^25]: Siyu Ren and Kenny Q. Zhu. 2024. [On the Efficacy of Eviction Policy for Key-Value Constrained Generative Language Model Inference](https://arxiv.org/abs/2402.06262). *Preprint*, arXiv:2402.06262.

[^26]: Gemma Team, Morgane Riviere, Shreya Pathak, Pier Giuseppe Sessa, Cassidy Hardin, Surya Bhupatiraju, Léonard Hussenot, Thomas Mesnard, Bobak Shahriari, Alexandre Ramé, Johan Ferret, Peter Liu, Pouya Tafti, Abe Friesen, Michelle Casbon, Sabela Ramos, Ravin Kumar, Charline Le Lan, Sammy Jerome, and 179 others. 2024. [Gemma 2: Improving Open Language Models at a Practical Size](https://arxiv.org/abs/2408.00118). *Preprint*, arXiv:2408.00118.

[^27]: Hugo Touvron, Thibaut Lavril, Gautier Izacard, Xavier Martinet, Marie-Anne Lachaux, Timothée Lacroix, Baptiste Rozière, Naman Goyal, Eric Hambro, Faisal Azhar, Aurelien Rodriguez, Armand Joulin, Edouard Grave, and Guillaume Lample. 2023a. [LLaMA: Open and Efficient Foundation Language Models](https://arxiv.org/abs/2302.13971). *Preprint*, arXiv:2302.13971.

[^28]: Hugo Touvron, Louis Martin, Kevin Stone, Peter Albert, Amjad Almahairi, Yasmine Babaei, Nikolay Bashlykov, Soumya Batra, Prajjwal Bhargava, Shruti Bhosale, Dan Bikel, Lukas Blecher, Cristian Canton Ferrer, Moya Chen, Guillem Cucurull, David Esiobu, Jude Fernandes, Jeremy Fu, Wenyin Fu, and 49 others. 2023b. [Llama 2: Open Foundation and Fine-Tuned Chat Models](https://arxiv.org/abs/2307.09288). *Preprint*, arXiv:2307.09288.

[^29]: Zhongwei Wan, Xinjian Wu, Yu Zhang, Yi Xin, Chaofan Tao, Zhihong Zhu, Xin Wang, Siqi Luo, Jing Xiong, Longyue Wang, and Mi Zhang. 2025. [D2O: Dynamic Discriminative Operations for Efficient Long-Context Inference of Large Language Models](https://proceedings.iclr.cc/paper_files/paper/2025/file/d862f7f5445255090de13b825b880d59-Paper-Conference.pdf). In *International Conference on Learning Representations*, volume 2025, pages 87027–87052.

[^30]: Yixuan Wang, Haoyu Qiao, Lujun Li, Qingfu Zhu, and Wanxiang Che. 2025. [CommonKV: Compressing KV Cache with Cross-layer Parameter Sharing](https://arxiv.org/abs/2508.16134). *Preprint*, arXiv:2508.16134.

[^31]: Zheng Wang, Boxiao Jin, Zhongzhi Yu, and Minjia Zhang. 2024. [Model Tells You Where to Merge: Adaptive KV Cache Merging for LLMs on Long-Context Tasks](https://arxiv.org/abs/2407.08454). *Preprint*, arXiv:2407.08454.

[^32]: Thomas Wolf, Lysandre Debut, Victor Sanh, Julien Chaumond, Clement Delangue, Anthony Moi, Pierric Cistac, Tim Rault, Remi Louf, Morgan Funtowicz, Joe Davison, Sam Shleifer, Patrick von Platen, Clara Ma, Yacine Jernite, Julien Plu, Canwen Xu, Teven Le Scao, Sylvain Gugger, and 3 others. 2020. [Transformers: State-of-the-art natural language processing](https://doi.org/10.18653/v1/2020.emnlp-demos.6). In *Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing: System Demonstrations*, pages 38–45, Online. Association for Computational Linguistics.

[^33]: Haoyi Wu and Kewei Tu. 2024. [Layer-condensed KV cache for efficient inference of large language models](https://doi.org/10.18653/v1/2024.acl-long.602). In *Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)*, pages 11175–11188, Bangkok, Thailand. Association for Computational Linguistics.

[^34]: You Wu, Haoyi Wu, and Kewei Tu. 2025. [A systematic study of cross-layer KV sharing for efficient LLM inference](https://doi.org/10.18653/v1/2025.naacl-short.34). In *Proceedings of the 2025 Conference of the Nations of the Americas Chapter of the Association for Computational Linguistics: Human Language Technologies (Volume 2: Short Papers)*, pages 396–403, Albuquerque, New Mexico. Association for Computational Linguistics.

[^35]: Guangxuan Xiao, Jiaming Tang, Jingwei Zuo, Junxian Guo, Shang Yang, Haotian Tang, Yao Fu, and Song Han. 2025. [DuoAttention: Efficient Long-Context LLM Inference with Retrieval and Streaming Heads](https://proceedings.iclr.cc/paper_files/paper/2025/file/5c1ddd2e59df46fd2aa85c833b1b36ed-Paper-Conference.pdf). In *International Conference on Learning Representations*, volume 2025, pages 37228–37253.

[^36]: Guangxuan Xiao, Yuandong Tian, Beidi Chen, Song Han, and Mike Lewis. 2024. [Efficient Streaming Language Models with Attention Sinks](https://proceedings.iclr.cc/paper_files/paper/2024/file/5e5fd18f863cbe6d8ae392a93fd271c9-Paper-Conference.pdf). In *International Conference on Learning Representations*, volume 2024, pages 21875–21895.

[^37]: An Yang, Anfeng Li, Baosong Yang, Beichen Zhang, Binyuan Hui, Bo Zheng, Bowen Yu, Chang Gao, Chengen Huang, Chenxu Lv, Chujie Zheng, Dayiheng Liu, Fan Zhou, Fei Huang, Feng Hu, Hao Ge, Haoran Wei, Huan Lin, Jialong Tang, and 41 others. 2025. [Qwen3 Technical Report](https://arxiv.org/abs/2505.09388). *Preprint*, arXiv:2505.09388.

[^38]: Zhilin Yang, Peng Qi, Saizheng Zhang, Yoshua Bengio, William Cohen, Ruslan Salakhutdinov, and Christopher D. Manning. 2018. [HotpotQA: A dataset for diverse, explainable multi-hop question answering](https://doi.org/10.18653/v1/D18-1259). In *Proceedings of the 2018 Conference on Empirical Methods in Natural Language Processing*, pages 2369–2380, Brussels, Belgium. Association for Computational Linguistics.

[^39]: Shuaike Zhang, Shaokun Wang, Haoyu Tang, Jianlong Wu, and Liqiang Nie. 2026. [Learning New Tasks via Reusable Skills: Skill-Compositional Experts for Embodied Continual Learning](https://arxiv.org/abs/2606.15685). *Preprint*, arXiv:2606.15685.

[^40]: Yuxin Zhang, Yuxuan Du, Gen Luo, Yunshan Zhong, Zhenyu Zhang, Shiwei Liu, and Rongrong Ji. 2024. [CaM: Cache Merging for Memory-efficient LLMs Inference](https://proceedings.mlr.press/v235/zhang24n.html). In *Proceedings of the 41st International Conference on Machine Learning*, volume 235 of *Proceedings of Machine Learning Research*, pages 58840–58850. PMLR.

[^41]: Zhenyu Zhang, Ying Sheng, Tianyi Zhou, Tianlong Chen, Lianmin Zheng, Ruisi Cai, Zhao Song, Yuandong Tian, Christopher Ré, Clark Barrett, Zhangyang "Atlas" Wang, and Beidi Chen. 2023. [H2O: Heavy-Hitter Oracle for Efficient Generative Inference of Large Language Models](https://doi.org/10.52202/075280-1506). In *Advances in Neural Information Processing Systems*, volume 36, pages 34661–34710. Curran Associates, Inc.
