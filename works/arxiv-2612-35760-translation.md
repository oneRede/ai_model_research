---
title: "大语言模型中上位性电路的进化搜索"
sourceTitle: "Evolutionary Search for Epistatic Circuits in LLMs"
sourceUrl: "https://arxiv.org/abs/2612.35760"
requestedUrl: "https://arxiv.org/abs/2612.35760"
sourceAuthor: "Aviral Chawla、Giorgio Boccarella、Juniper Lovato"
author: "Aviral Chawla, Giorgio Boccarella, Juniper Lovato"
publishDate: "2026-12-21"
type: "学术论文（机制可解释性 / 电路发现 / 进化搜索 / 适应度景观与上位性）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取 abs 页；arXiv HTML（LaTeXML）+ PDF 重建全文（7 图 7 表 2 算法 11 公式）→ baoyu-translate refined（分块并行全译 → 术语统一 → 装配核对）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-26"
sourceFigureCount: 7
coverImage: "imgs/arxiv-2612-35760/fig01.svg"
tags:
  - 机制可解释性
  - 电路发现
  - 进化搜索
  - 适应度景观
  - 上位性
  - 稀疏忠实电路
pipelineRunId: "20261226-arxiv-2612-35760"
pipelineSource: "translate/20261226-arxiv-2612-35760/works-ready/arxiv-2612-35760-translation.md"
---

# 大语言模型中上位性电路的进化搜索

> **原文**：[Evolutionary Search for Epistatic Circuits in LLMs](https://arxiv.org/abs/2612.35760)（arXiv:2612.35760v1，2026-12-21）
> **作者**：Aviral Chawla、Giorgio Boccarella、Juniper Lovato

## 摘要

我们证明，简单的进化搜索是发现语言模型中稀疏、忠实电路的有效工具。电路发现旨在识别一个能复现模型在某一任务上行为的边的子图。基于归因的方法在模型基本完好时对每条边打分，然后由得分最高的边组装电路。然而，一旦移除其他边，一条边的重要性可能显著变化。这些相互作用要求将每个电路作为一个整体来评估，但候选子图的空间过于庞大，无法穷举搜索。我们发现穷举搜索并无必要，因为电路的适应度景观具有足够结构，使局部搜索能够成功。我们的方法——归因引导的进化搜索（attribution-guided evolutionary search，AES）——在固定边预算下通过简单的边交换（即变异）来改进由归因得到的电路，以找到更忠实的电路。在我们从机制可解释性基准（Mechanistic Interpretability Benchmark，MIB）中测试的全部九个模型–任务对上，AES 在所比较的方法中取得了最低的电路–模型距离（CMD），并在其中三对中与 EAP-IG 持平，同时对未见的提示变体和姓名顺序保持稳健。例如，在 Qwen-2.5 的间接宾语识别（IOI）任务上，AES 在仅保留模型 0.1% 的边的情况下，将留出忠实度从 0.33 提高到 0.83，且独立运行发现了不同但忠实度相当的电路。我们使用这个 Qwen-2.5 IOI 电路来考察局部搜索如何找到初始归因排序所遗漏的改进。第一，变异具有上位性。一个在进化搜索后期能改进电路的交换，若在开始时施加，反而可能使其变差。这凸显了孤立地为边打分为何可能产生误导。第二，尽管存在这种语境依赖性，独立的归因导出电路仍位于一条通向共同高忠实度盆地的斜坡上，其中多样的解由保持适应度的近中性路径相连。总之，这些结果为理解忠实电路在模型内如何组织与相互关联提供了一个进化框架。

## 1 引言

理解模型*如何*以及*为何*产生某些行为，对于稳健的模型安全与对齐至关重要 [^5][^33][^3]。机制可解释性力求以既简约又可操作的方式解释和控制这些行为。电路发现是实现这一目标的核心方法，旨在定位、识别并解释对特定行为负责的计算子图 [^43][^10][^18][^1]。然而，一个被发现的电路只有在忠实的时候才有用——所谓忠实，是指当电路中所有的外部边都被消融时，它仍能复现模型的任务行为。

电路发现方法通常通过为单个组件或边分配重要性分数来构建电路 [^23][^38][^17]，每个分数估计该元素对行为的贡献程度。例如，带积分梯度的边归因修补（edge attribution patching with integrated gradients，EAP-IG）通过沿干净输入与破坏输入之间的插值对梯度进行积分来估计边的重要性 [^16]。随后，这些分数被用于在指定预算内保留得分最高的边，同时消融其余边 [^22]。然而，边的重要性是在其他大多数边仍然完好时估计的。当我们移除其余边时，我们改变了每条边最初被打分时所处的计算语境，这意味着在某一种配置中贡献很强的边，在另一种配置中可能贡献很小 [^43][^19][^40]。因此，单边重要性估计可能失效，尤其是在稀疏电路的情形下。

近期工作表明，在 Transformer 中，注意力头或 MLP 等组件的重要性取决于其计算语境 [^19][^30][^41]。对于注意力头，[^40] 表明，当一个注意力头的重要性取决于其他注意力头的状态时，激活修补可能完全漏掉它，或夸大其重要性。类似地，[^39] 发现归因分数与对注意力头相互作用的穷举分解仅呈中等程度的一致。同样的语境依赖性也适用于逐条估计贡献的边（见 6.1 节）。这些发现共同促使我们从复杂系统的视角看待电路：将电路作为一个整体而非其各部分之和来评估。将任意一个电路作为整体来评估是可行的；困难在于从所有可能的组合中选择要评估哪些。一个有 $M$ 条候选边的模型拥有 $2^{M}$ 个边子集，或在固定预算 $k$ 下有 $\binom{M}{k}$ 种配置。即使对于一个像 GPT-2-small（$M=32{,}491$）这样很小的模型，逐一评估每个电路也是不可能的。因此，只有当配置空间具有足够的潜在结构、能够在不评估所有配置的情况下引导搜索找到显著更好的电路时，对完整电路的搜索才可行。

这种语境依赖在遗传学中有一个很近的对应现象。考虑香豌豆的花色 [^4]。两个基因编码其色素的酶：酶 A 将前体转化为中间产物，酶 B 将该中间产物转化为紫色色素。在一株缺少这两种酶的植物中，一个恢复酶 A 的*突变*会使花保持白色；而同样的突变若发生在一株已经拥有酶 B 的植物中，则会使花变为紫色。遗传学家将这种依赖性称为*上位性*：一个突变的效应取决于它发生时所处的遗传背景（基因组的其余部分）[^25][^12]。我们可以将此类比到电路发现——一条边的贡献可能取决于更大的电路配置。

由于一个突变的效应取决于其遗传背景，我们不能仅仅通过组合单独看来有益的基因来组装一个功能正常的生物体。那么，进化如何找到适应良好的生物体？突变对现有基因型引入增量变化，自然选择则作用于由此产生的整个生物体。这些增量变化能否达到高适应度——以及沿哪些路径达到——取决于潜在*适应度景观*的结构。该景观可定义为从通过突变相连的基因型到其适应度的映射 [^46][^35][^26]。

在电路发现的相应框架中，边配置是基因型，它在任务提示上的输出是表型，而这些输出与完整模型输出的匹配程度定义了它的适应度。我们认为，与其根据静态分数逐块组装电路，不如从一个完整电路出发，通过连续的小变化（即突变）来改进它，并选择那些使电路整体变得更好的变化。

受这种对现有基因型逐步改进的进化方法的启发，我们提出了用于电路发现的*归因引导的进化搜索*（AES）（第 4 节）。AES 从一个具有固定预算的归因导出电路（例如由 EAP-IG 构建的电路）出发，在连续的世代中通过提出边交换（即突变）来改进它。随后，每个候选电路都作为一个整体进行评估，并保留最佳候选用于后续改进。整电路评估使得对任意行为目标进行无梯度优化成为可能，并且自然地考虑了边与节点之间的相互作用，而无需枚举组合。

局部改进显著提升了忠实度。在我们从 MIB [^22] 测试的全部九个模型–任务对上，AES 电路在所比较的方法中取得了最低的 CMD，并在其中三对中与 EAP-IG 持平（表 1）。增益在小预算下最大（第 5 节）：在间接宾语识别（IOI）任务、0.1% 边预算下，留出忠实度在 Qwen-2.5 中从 $0.33$ 上升到 $0.83$，在 Llama-3.1 中从 $0.21$ 上升到 $0.97$（三次运行的均值）。至关重要的是，这些增益并非过拟合搜索提示的产物。对于 IOI，固定的 AES 电路在未见过的提示模板和颠倒的姓名顺序上，在各预算上平均都保持比基线更低的误差，并且在未见的反事实设定下、在最小预算处仍保持优势（第 5.1 节）。

我们还发现，从同一初始电路出发的重复搜索会找到不同但忠实度相当的电路。在 Qwen-2.5 IOI、0.1% 预算下，从同一 EAP-IG 电路初始化的三次运行之间，彼此仅共享 73–80% 的边。如此简单、连续的突变竟能如此显著地提升忠实度，令人惊讶；而重复运行收敛到不同电路则更加令人意外。这引出了两个问题：为什么 AES 能找到归因方法找不到的更忠实电路？这些不同的电路之间又是如何相互关联的？

我们借用进化生物学的工具来进一步考察。我们以 Qwen-2.5 的 0.1% IOI 电路为案例研究，以理解其潜在的适应度景观。针对第一个问题，我们发现突变在单步尺度上近似可加——结合可及的局部斜坡，这使得贪心搜索能够平滑地下降到低损失盆地。但为什么归因错过了这些电路？尽管突变在单步上近似可加，但在更长的搜索轨迹上会积累显著的上位性，这与分子进化中的情形颇为相似 [^8][^32][^36]。一个在进化搜索后期能改进电路的突变，若在开始时施加则可能有害。因此，我们不能简单地赋予单条边重要性。一次性计算出的排序在变化的语境下可能产生误导，这正是归因在小预算下失效的原因。

转向第二个问题，我们描绘了适应度景观更宏观的几何结构。我们发现，归因导出的电路（例如由 EAP-IG 和 CEAP 构建的电路）位于通往共同盆地的斜坡上，而从随机电路出发的搜索几乎无法降低损失。此外，该盆地内不同的精炼电路之间可通过近中性路径相互到达。这意味着我们可以从一种电路逐个突变到另一种电路，而不会显著增加损失。这些路径对应于生物学中的中性网络 [^31][^42]。我们发现，全部六个最终电路以及它们之间贪心路径上的每一个电路，都共享一组 15 个注意力头。所有电路共有的边本身并不足够，因为共享边仅恢复了完整电路相对于空电路改进的 60%。因此，在这个预算下的忠实电路并非唯一，因为该盆地容纳了许多共享相同核心头的不同边集。

总之，我们做出以下贡献：

1. **归因引导的进化搜索（AES）。** 我们引入一种局部搜索方法，它在固定边预算下利用简单的边交换来改进归因导出的电路，并以整电路忠实度进行评估。
2. **忠实且多样的电路。** 我们表明，AES 在小边预算下显著提升了忠实度，同时对未见的提示模板和姓名顺序保持稳健。在各模型–任务对上，精炼后的电路可能与初始化显著不同（Jaccard 相似度低至 $0.32$），并且在重复运行之间彼此也可能显著不同（低至 $0.29$）。
3. **跨搜索轨迹的上位性。** 我们表明，突变在局部近似可加，使贪心搜索能够取得进展，而上位性则会在更长的时域上积累。因此，随着周围电路的变化，静态边排序会错误判断边的重要性，这解释了归因为何在高稀疏度下失效。
4. **一个连通的适应度景观。** 我们表明，归因导出的电路位于向下倾斜进入共同低损失盆地的斜坡上，而随机初始化则位于景观的平坦区域。在盆地内部，不同的忠实电路由近中性路径相连。

这些结果共同刻画了一个任务电路的适应度景观。即使在小预算下搜索空间超过 $10^{100}$ 个可能电路，我们所描绘的景观也出乎意料地具有结构。我们的发现提供了一个概念验证：局部搜索能够发现静态归因所隐藏的忠实电路。那么，我们应该如何看待这些电路的可解释性？虽然先前工作已表明多个电路可以解释同一行为 [^20]，但我们证明这些解并非互不相关。经 AES 精炼的电路占据一个共同盆地，并由近中性路径相连。更广泛地说，这些结果表明进化生物学的语言和方法有助于研究模型电路这一复杂系统。

## 2 相关工作

#### 电路发现。

早期电路通过有针对性的干预手工追踪，如 GPT-2 的 IOI 电路 [^43]。ACDC 利用激活修补一次测试一个提议的边移除，使这一过程自动化 [^10]。边归因修补（EAP）通过用梯度近似干预效应，使发现成本大幅降低 [^38]；EAP-IG 则通过沿干净输入与破坏输入之间的插值对梯度积分，进一步提升了其忠实度 [^16]。更新的方法改进了这一流程：CEAP [^47] 改变了归因分数的计算方式，而 Edge Pruning [^6] 和 MAttr [^2] 则通过优化学习图上的稀疏掩码，其中 MAttr 使用在多个预算间共享的嵌套掩码。MIB 在共享任务和模型上比较了这些方法 [^22]。我们的工作建立在归因方法之上，将其电路作为起点，即热启动。然后，AES 不依赖静态排序或连续松弛，而是在固定边预算下执行离散局部搜索。尽管比单独的归因计算开销更大，这一搜索使我们能够 (a) 展示在高稀疏度下可实现的忠实度增益，以及 (b) 研究允许这些增益的潜在景观结构。

#### 相互作用与归因。

先前工作表明，一个组件的因果效应取决于模型的其余部分。在某些情况下，当一个组件被消融时，其他组件可以通过自我修复来补偿它 [^19][^30]。[^40] 表明，组件间的条件依赖可能导致激活修补掩盖条件性贡献，或夸大表观重要性。WISE 形式化了集合依赖的因果效应，JuntaLearner 则利用这些效应进行交互感知的电路发现 [^41]。[^39] 使用 Walsh–Hadamard 分析将组合式注意力头扰动分解为单个、成对和更高阶的效应。这些研究通过静态分析表明，组件相互作用对集体行为很重要。在本文中，我们动态地考察稀疏电路配置适应度景观中的边级相互作用。我们研究 (a) 边效应如何沿搜索轨迹变化，(b) 哪些突变路径对电路候选仍然可达，以及 (c) 景观几何如何塑造局部搜索。

#### 多重性与评估。

一个电路通常以当所有其余边都被消融时它能多好地复现完整模型行为来评估，但这一标准很少能隔离出唯一的解。[^20] 表明，许多不同的电路可以类似地复现完整模型的行为。这些电路中的每一个都容许若干种有效的解释，因此仅凭行为无法唯一确定机制性解释。这类似于罗生门效应：许多模型能同等地拟合数据 [^7]。例如，被发现的电路也会随提示模板而变化 [^47]，并取决于消融策略的选择 [^21][^48]。在本文中，我们将主要评估锚定于 MIB 基准，同时增加分布外提示和破坏检查。至关重要的是，我们不止于记录多重性，还描绘了这些不同但忠实度相当的电路彼此之间是如何组织的。

#### 遗传学与进化搜索。

遗传学提供了一个有理论依据的框架，用于关联组件配置、其表型效应及其对适应度的后果。适应度景观将每个基因型映射到其适应度 [^46][^35]，而上位性塑造了景观的崎岖程度以及自适应路径的可达性 [^44][^26][^11]。共享同一表型的基因型可以形成中性基因型网络，由使适应度基本不变的单一突变相连 [^31]。[^42] 展示了此类网络如何调和稳健性与可进化性。突变和选择也是成熟的优化工具 [^14]。我们将这些视角综合在一起。AES 使用突变和选择来精炼电路，而我们使用进化生物学的方法来理解它为何以及如何能够穿越潜在的景观。

## 3 背景

在本节中，我们将介绍电路发现和进化生物学中的惯例与框架，以及我们如何在工作中运用它们。我们借用各自领域中代表性工作的这些惯例。

### 3.1 电路发现

电路发现的目标是识别模型的一个小子图，该子图能复现模型在某项任务上的行为。我们依次定义其中的每个要素。

#### 计算图。

我们将冻结的 Transformer $\mathcal{M}$ 表示为有向无环图 $G=(V,E)$，它规定了我们干预的粒度。节点（或顶点）对应模型组件，例如：输入嵌入、注意力头、MLP 和输出 logits。此外，由于一个注意力头分别读取其 query、key 和 value 输入，这些目标各自拥有独立的边。尽管节点可以定义在更细的粒度上（如单个神经元），我们仅在组件层面进行研究。

一个*电路*是保留的边集 $S\subseteq E$，它在所有不属于 $S$ 的边被移除的情况下执行计算。我们随后讨论这些边如何被移除，即消融，但模型权重保持冻结。

换句话说，电路是一个二值消融掩码 $z\in\{0,1\}^{E}$，

$$
z_{e}(S)=\mathbb{1}\{e\notin S\},\qquad S(z)=\{e\in E:z_{e}=0\},
\tag{1}
$$

其中 $z_{e}=1$ 表示边 $e$ 被消融。完整模型对应 $S=E$，空电路对应 $S=\varnothing$。一个电路的*预算*是它保留的边所占的比例，$\kappa=|S|/|E|$，我们通常以百分比报告。遵循 MIB，我们评估预算 $\kappa\in\{0.1,0.2,0.5,1,2,5,10,20,50,100\}\%$。作为规模参照，GPT-2-small 有 $|E|=32{,}491$ 条边，因此 0.1% 的电路保留 32 条边。

#### 任务。

任务是我们要在模型中隔离出的行为。例如，在 MIB 基准 [^22] 的间接宾语识别（IOI）中，一个代表性提示是 “Nick and John spent some time at the car dealership. Nick offered a nail to x.” 这里，正确答案是 “John”，即句子的间接宾语。除 IOI 外，我们还在 MIB 的多项选择问答、算术和 ARC 任务上进行评估。

我们尚无法仅凭单个提示隔离出任务计算。模型还需要计算其他无关任务来预测正确的下一 token，例如跟踪语法或预测接下来是某个名字。因此，我们将每个干净提示与一个反事实提示配对，后者仅改变决定答案的信息。对于 IOI，我们使用 MIB 中实现的反事实，它将主语的第二次提及替换为间接宾语：“Nick and John spent some time at the car dealership. John offered a nail to x.” 这个反事实保持了句子结构，同时将正确答案从 “John” 翻转为 “Nick”，使我们能够隔离出 IOI 特有的计算。需要说明的是，这种姓名翻转只是构建反事实的若干方式之一。我们稍后将讨论用于稳健性检查的另一种反事实结构（第 5.1 节）。

形式上，任务 $\mathcal{T}$ 是配对样本上的一个分布

$$
d_{p}=(x_{p},\tilde{x}_{p},t_{p}^{+},t_{p}^{-}),
\tag{2}
$$

其中 $x_{p}$ 是干净提示，$\tilde{x}_{p}$ 是其反事实，$t_{p}^{+}$ 和 $t_{p}^{-}$ 分别是正确和对比的下一 token（上例中的 “John” 和 “Nick”）。遵循 MIB，我们将样本划分为训练集 $\mathcal{D}_{\mathrm{tr}}=\{d_{p}\}_{p=1}^{P}$ 和不交的测试集 $\mathcal{D}_{\mathrm{te}}$。

#### 反事实边消融。

令 $h_{u}(x)$ 表示节点 $u$ 在输入 $x$ 上的输出。由于组件以加法方式从残差流读取和写入，任何下游组件 $v$ 的输入是其入边之和，$\mathrm{in}_{v}(x)=\sum_{u:(u,v)\in E}h_{u}(x)$。这一性质使得“掩码”即消融边得到了良好定义，因为我们可以替换各条边的贡献。为评估电路 $S$，我们首先在反事实提示 $\tilde{x}$ 上运行完整模型，并缓存每个节点输出 $h_{u}(\tilde{x})$。然后我们在干净提示 $x$ 上运行模型，其中每条被消融边的贡献被替换为其缓存的反事实值：

$$
\mathrm{in}^{S}_{v}(x;\tilde{x})=\sum_{u:(u,v)\in E}\Bigl[(1-z_{uv})\,h^{S}_{u}(x;\tilde{x})+z_{uv}\,h_{u}(\tilde{x})\Bigr],
\tag{3}
$$

其中 $h^{S}_{u}(x;\tilde{x})$ 是节点 $u$ 根据其自身受干预输入重新计算得到的输出。这意味着保留一条边会保留计算连接（但不是旧的激活值，因为消融会向下游传播）。我们将所得输出 logits 记为 $\mathcal{M}_{S}(x;\tilde{x})$。遵循 MIB，我们剪除任何不在从输入到 logits 的有向路径上的边。

#### 行为与忠实度。

我们通过正确 token $t_{p}^{+}$ 与对比 token $t_{p}^{-}$ 之间的 logit 差来衡量提示 $p$ 上的任务行为，

$$
\Delta_{p}(S)=\bigl[\mathcal{M}_{S}(x_{p};\tilde{x}_{p})\bigr]_{t_{p}^{+}}-\bigl[\mathcal{M}_{S}(x_{p};\tilde{x}_{p})\bigr]_{t_{p}^{-}},
\tag{4}
$$

在上面的 IOI 例子中，这就是 “John” 的 logit 减去 “Nick” 的 logit。完整模型的 logit 差 $\Delta^{\star}_{p}=\Delta_{p}(E)$ 作为每个提示 $p$ 的目标。在空电路 $S=\varnothing$ 中，每条边都携带其反事实值，因此 $\Delta_{p}(\varnothing)$ 通常为负。我们的目标是找到一个稀疏电路，使其在各提示上与 $\Delta^{\star}_{p}$ 相匹配。

对于数据集 $\mathcal{D}$，令 $F_{\mathcal{D}}(S)=\frac{1}{|\mathcal{D}|}\sum_{p\in\mathcal{D}}\Delta_{p}(S)$ 表示平均 logit 差。遵循 [^22]，我们报告归一化忠实度，

$$
\operatorname{Faith}_{\mathcal{D}}(S)=\frac{F_{\mathcal{D}}(S)-F_{\mathcal{D}}(\varnothing)}{F_{\mathcal{D}}(E)-F_{\mathcal{D}}(\varnothing)}.
\tag{5}
$$

只要分母非零，完整模型的忠实度为 $1$，空电路的忠实度为 $0$。忠实度是无界的：电路可以超过完整模型（$>1$）或低于空电路（$<0$）。由于它由平均 logit 差计算，一个电路的得分也可能接近 $1$，而逐提示的正负误差相互抵消。因此，AES 在搜索期间优化逐提示误差目标（第 4 节，式 (8)）。我们将忠实度保留用于评估和比较。

#### 指标。

我们对每个模型–任务对，在各预算上汇总忠实度。令 $f(\kappa)=\operatorname{Faith}_{\mathcal{D}_{\mathrm{te}}}(S_{\kappa})$ 表示预算 $\kappa\in(0,1]$ 下电路的留出忠实度，其中 $f(1)=1$。遵循 MIB，以下积分在所评估的预算上使用梯形法则近似：

1. **电路性能比（CPR）** [^22] 是忠实度曲线下的面积，$\int_{0}^{1}f(\kappa)\,d\kappa$。由于 CPR 奖励高于 $1$ 的忠实度，较高的分数不一定反映与完整模型更接近的一致。
2. **电路–模型距离（CMD）** [^22] 是忠实度曲线与完整模型参考之间的面积，$\int_{0}^{1}|1-f(\kappa)|\,d\kappa$。越低越好，$0$ 表示在各预算上与完整模型完全一致。

### 3.2 遗传学与电路

#### 突变效应与上位性。

我们将电路 $S$ 视为*基因型*，将其损失 $\mathcal{L}(S)$（式 (8)）视为适应度，损失越低意味着适应度越高。用这种语言，突变 $a$ 将一条活跃边换为一条被消融的边，从而得到新电路 $a(S)$。$a$ 在背景 $S$ 上的效应是所导致的损失降低量，

$$
\delta_{a}(S)=\mathcal{L}(S)-\mathcal{L}\bigl(a(S)\bigr),
\tag{6}
$$

因此一个有益的突变有 $\delta_{a}>0$。如果 $\delta_{a}$ 从不依赖于 $S$，那么各条边独立贡献，我们总能单独为每条边打分。否则，我们发现*上位性*。上位性就是这种对背景、或对先前突变是否存在的依赖 [^25]。对于两个突变 $a$ 和 $b$，

$$
\varepsilon_{ab}(S)=\delta_{a}\bigl(b(S)\bigr)-\delta_{a}(S)
\tag{7}
$$

度量先施加 $b$ 如何改变 $a$ 的效应。如果 $b$ 只改变 $a$ 帮助的程度，则该相互作用是*幅度上位性*；如果 $\delta_{a}(S)$ 与 $\delta_{a}(b(S))$ 符号相反，则是*符号上位性* [^44]。

#### 适应度景观、自适应游走与中性网络。

我们可以在一个高维图上将每个（固定预算的）电路与所有通过单次突变可达的电路相连。该图上每个候选的损失 $\mathcal{L}(S)$ 定义了局部*适应度景观* [^46][^35]。*自适应游走*是一系列在每一步都严格降低损失的突变。上位性在自适应游走如何穿越适应度景观中起着重要作用。当突变大体可加时，自适应游走向高适应度区域即*盆地*平滑下降；而互惠符号上位性——两种突变各自单独施加均有害、同时施加却有益——会使景观崎岖，并使游走陷入次优的局部极小 [^26]。最后，达到相当适应度的不同基因型可以形成一个*中性网络*——一组由基本保持每一步适应度的突变相连的电路 [^31][^42]。在我们的分析中，我们追问不同的忠实电路是否由*近中性路径*相连。我们检验能否找到单边交换的序列，使得沿该序列的损失从不显著高于端点的损失。

---

## 4 归因引导的进化搜索（AES）

EAP-IG 等归因方法在模型其余部分基本完好的情况下，一次性估计每条边的重要性。当我们移除大部分图以形成稀疏电路时，我们改变了这一计算语境 [^40][^39]。高分边在支撑连接被消融后可能失去作用，而低分边可能变得不可或缺。受这些发现启发，我们考虑能够将每个候选电路作为整体来评估的方法。

#### 思路：

我们通过小幅局部编辑来*精炼*一个由归因得到的电路，并将每个候选作为一个整体打分。借此，我们无需显式估计就能捕获保留边之间的交互。我们提出*归因引导的进化搜索*（attribution-guided evolutionary search，AES）：从归因得到的电路出发，连续变异 $T$ 代，以找到更忠实的电路。我们在算法 1 中总结这一流程。

**Algorithm**: **Algorithm 1** Attribution-guided evolutionary search (AES)

```text
1: warm-start circuit $S_{0}$ with $B$ edges, edge attribution scores $a$, training prompts $\mathcal{D}_{\mathrm{tr}}$, generations $T$, children per generation $\lambda$
2: $S\leftarrow S_{0}$
3: **for** $t=1,\dots,T$ **do**
4: $S_{1},\dots,S_{\lambda}\leftarrow\textsc{Mutate}(S,a)$ $\triangleright$ each adds and removes the same number of edges
5: $S^{\star}\leftarrow\arg\min_{S^{\prime}\in\{S_{1},\dots,S_{\lambda}\}}\mathcal{L}(S^{\prime})$ $\triangleright$ Eq. (8), on $\mathcal{D}_{\mathrm{tr}}$
6: **if** $\mathcal{L}(S^{\star})<\mathcal{L}(S)$ **then**
7: $S\leftarrow S^{\star}$ $\triangleright$ accept only strict improvements
8: **end** **if**
9: **end** **for**
10: **return** $S$
```

### 4.1 概述

#### 热启动。

我们以 MIB 在预算 $\kappa$ 下选出的 EAP-IG 电路（即我们表中报告的精确 EAP-IG 基线）来初始化 AES。每次变异移除的边数与添加的边数相同，因此裁剪后每个候选最多包含 $B$ 条边，其中 $B=|S_{0}|$ 是热启动选出的边数，包括随后被裁剪移除的悬空边（对 Qwen-2.5 IOI 在 0.1% 预算下，$B=128$，其中 112 条是活跃边）。其他由归因得到的电路（如 CEAP）也能作为有效的热启动，而随机初始化几乎无法取得进展。我们在第 6.2 节进一步讨论这一点。

#### 变异。

在每一代，我们通过修改当前电路（即*父代*）来产生 $\lambda$ 个候选电路。AES 使用两种变异算子提出新候选：

- **Swap**（概率 $\pi$）：添加一条被消融的、位于路径上的边，并从电路中移除一条活跃边。
- **Route**（概率 $1-\pi$）：选择一个当前不在任何输入到 logits 路径上的中间组件，添加一条来自可从输入到达的节点的入边和一条指向可到达 logits 的节点的出边，并从电路中移除两条活跃边。

路由变异使我们能够在搜索过程中发现新组件，而单边交换做不到这一点。最后，我们在生成过程中保留悬空边，但在评估时将其裁剪。

#### 提议。

对于可能的变异，AES 以概率 $\rho$ 按每条边的绝对归因分数成比例地提议该边；以概率 $1-\rho$ 均匀随机采样。这一混合方式将归因排序作为先验加以利用，同时不限定搜索范围。

#### 目标。

我们以候选电路相对于完整模型在训练 prompt 上的 logit 差的平均绝对偏差，为每个候选电路打分：

$$
\mathcal{L}(S)=\frac{1}{|\mathcal{D}_{\mathrm{tr}}|}\sum_{p\in\mathcal{D}_{\mathrm{tr}}}\bigl|\Delta_{p}(S)-\Delta^{\star}_{p}\bigr|.
\tag{8}
$$

与仅比较平均 logit 差的聚合忠实度（式 (5)）不同，该目标对每个 prompt 上的误差都进行惩罚，因此正负误差无法相互抵消。

#### 选择。

给定由父电路 $S$ 变异得到的候选 $S_{1},\ldots,S_{\lambda}$，我们选择损失最低的候选，

$$
S^{\star}\in\operatorname*{arg\,min}_{S^{\prime}\in\{S_{1},\ldots,S_{\lambda}\}}\mathcal{L}(S^{\prime}),
\tag{9}
$$

且当且仅当 $\mathcal{L}(S^{\star})<\mathcal{L}(S)$ 时接受它。因此，被接受的变异严格降低训练损失。AES 是一种精英 $(1+\lambda)$ 进化搜索 [^14]，与 [^34] 的预算保持搜索相关。在所有模型和任务上，我们设置 $\lambda=5$、$T=800$（每次运行 $4{,}000$ 次候选评估）、$\pi=0.7$、$\rho=0.5$（实现细节见附录 A）。我们使用训练 prompt $\mathcal{D}_{\mathrm{tr}}$ 进行搜索；所有报告的基准评估（忠实度、CPR 和 CMD）均在不相交的测试集 $\mathcal{D}_{\mathrm{te}}$ 上计算。

## 5 寻找忠实电路

![图 1](imgs/arxiv-2612-35760/fig01.svg)

**Figure 1**: **AES 找到忠实且各不相同的电路（Qwen-2.5-0.5B，IOI）。** **(a)** 在留出测试划分（$n=1{,}000$）上的忠实度随边预算（占全部 $179{,}749$ 条边的百分比）的变化。虚线标出完整模型（忠实度 $=1$）；灰色带表示小预算区间（$\leq 0.5\%$）。AES 在 0.1% 时达到 0.76（种子 0；三个种子的均值为 0.83），而 EAP-IG 为 0.33，edge pruning 为 0.02。MAttr 的忠实度超过完整模型，因此其数值显示在截断轴之上。**(b)** 在 0.1% 预算下 AES 的训练损失（训练 prompt 上电路与完整模型 logit 差的平均绝对误差）。我们展示了从同一 EAP-IG 电路（星号）出发的三次运行。插图比较了 EAP-IG 起点与种子 0 AES 电路的边类型（Jaccard 0.35），以及种子 0 与种子 1 的边类型（Jaccard 0.62）。每次运行替换了 40–48% 的起始边，各次运行之间共享 73–80% 的边。

我们观察到，通过局部搜索精炼由归因得到的电路可以显著提高其在该任务上的忠实度，尤其是对较小的电路。我们在 MIB [^22] 的九个模型–任务对上评估 AES（列于表 1）。这些任务是 IOI [^43]、多项选择问答（MCQA）[^45]、算术加法与减法 [^37][^24]，以及 ARC-Easy 和 ARC-Challenge [^9]。模型为 GPT-2-small [^28]、Qwen-2.5-0.5B [^27] 和 Llama-3.1-8B [^15]。在每个预算下，AES 在三个不同种子上用 $T=800$ 代精炼默认的 EAP-IG 电路，以确保可复现性。所有报告的忠实度和 CMD 分数均在留出测试划分 $\mathcal{D}_{\mathrm{te}}$ 上评估。

AES 在所有九个模型–任务对上取得了最低的 CMD，其中三个与 EAP-IG 持平（表 1）。在归因方法表现最弱的地方，我们观察到 CMD 的降幅更大，例如在 MCQA 和 ARC 上，CMD 从 EAP-IG 的 0.10–0.16 降至 AES 的 0.00–0.02。在 EAP-IG 已经忠实的任务上，例如 Qwen-2.5 和 Llama-3.1 上的 IOI 或算术任务，我们只看到有限的改进。另一点需要记住的是，MAttr 在每一对上都拥有最高的 CPR，但 CMD 最差，因为其电路的忠实度超过了完整模型（图 1a）。附录 B.1 报告了完整的 CPR 分数和活跃边数。

如前所述，AES 在稀疏预算下收益最大。在 Qwen-2.5-0.5B 的 IOI 上（图 1a），0.1% 预算下的 EAP-IG 电路报告忠实度 $0.33$，Edge Pruning 报告 $0.02$。AES 将留出忠实度提高到 $0.83$（三次运行的均值）。这些改进并不依赖于 EAP-IG 热启动；当我们从同样 0.1% 预算下的 CEAP 出发时，也看到了类似的改进（附录 B.3）。另一方面，从随机电路开始的搜索几乎得不到改善（第 6.2 节）。

**Table 1**: MIB 任务上的电路–模型距离（CMD，越低越好）。CMD [^22] 度量忠实度曲线与完美忠实度之间的面积。我们使用 MIB 流程评估 EAP-IG-inputs [^16]、CEAP [^47]、MAttr [^2] 和 edge pruning [^6]。在每个预算下，AES 精炼对应的 EAP-IG-inputs 电路；我们报告三次运行中的第一次（附录 B.2）。每列最低的分数以**粗体**标出，次低者带下划线。

|  | GPT-2 | Qwen-2.5 |  | Llama-3.1 |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 方法 | IOI | IOI | MCQA | IOI | MCQA | 算术 $+$ | 算术 $-$ | ARC-E | ARC-C |
| EAP-IG-inputs | 0.03 | **0.01** | 0.10 | **0.01** | 0.12 | 0.01 | **0.00** | 0.16 | 0.12 |
| CEAP | 0.03 | 0.02 | 0.05 | **0.01** | 0.14 | 0.01 | 0.01 | 0.15 | 0.14 |
| MAttr | 7.89 | 3.14 | 6.28 | 7.41 | 7.00 | 4.78 | 5.94 | 8.22 | 7.98 |
| Edge pruning | 0.02 | 0.02 | 0.08 | 0.03 | 0.08 | 0.02 | 0.01 | 0.07 | 0.09 |
| AES（本文） | **0.01** | **0.01** | **0.00** | **0.01** | **0.01** | **0.00** | **0.00** | **0.02** | **0.01** |

### 5.1 IOI 上的稳健性

我们想检验 AES 恢复的电路相对于其他方法构造的电路，是否对 prompt 变化或反事实选择具有稳健性。为此，我们选择聚焦于 IOI 任务 [^43]。IOI 是研究最多的任务，先前工作提出了评估稳健性的方法，例如改变 prompt 模板、姓名顺序和反事实选择 [^48][^21][^29]。因此，我们的评估聚焦于 GPT-2 和 Qwen-2.5 的 IOI 任务电路。在这些评估中，我们固定每个电路（即训练时在训练数据上找到的电路），并在搜索过程中从未见过的三种设定下进行评估（图 2）。

![图 2](imgs/arxiv-2612-35760/fig02.svg)

**Figure 2**: **AES 的收益可迁移到留出 prompt 和新的姓名顺序。** 每个点表示 logit 差的平均绝对误差，在九个边预算上取平均。对于 AES，我们展示三个种子的均值（圆点）与最小–最大范围（误差棒）。我们在搜索过程中从未见过的三种设定下评估每个固定电路。**左**：MIB 的测试划分，其模板在搜索过程中未见。**中**：相同的 prompt，但间接宾语先出现（所有搜索 prompt 都先命名主语）。**右**：ABC 反事实，将主语的第二次提及替换为第三个名字，而不是替换间接宾语。

#### 未见模板。

MIB 的测试划分使用的模板措辞与训练划分不同，因此到目前为止的所有结果实际上已经衡量了对新模板的迁移。

#### 未见姓名顺序。

按照 [^43]，我们颠倒两个名字首次出现的顺序，使间接宾语先被命名。我们保持反事实规则和正确答案不变。AES 的优势得以延续。在 0.1% 预算下，AES 在 GPT-2 上达到 0.29 的忠实度，在 Qwen-2.5 上达到 0.62，而 EAP-IG 分别为 0.10 和 0.31；并且 AES 在两个模型上都是所有方法中 CMD 最低的（0.006 和 0.014）。

#### 未见反事实。

改变反事实是更强的检验，因为它改变了要求电路解释的内容。我们将 S2$\to$IO 翻转替换为 ABC 反事实，即用第三个名字替换主语的第二次提及：“Nick and John went to the store. Nick gave a bag to” 与 “Nick and John went to the store. Mary gave a bag to” 配对。我们在这一反事实下重新计算完整模型和空电路基线。在这一评估下，每种方法都失去了大部分忠实度。AES 在最小预算下大体上仍保持优势，例如在 0.1% 时，它在 Qwen-2.5 上达到 0.34，而 EAP-IG 为 0.15。除此之外，在未见反事实下，AES 并没有显著优于任何其他方法。我们在第 8 节进一步讨论这一点。

综合来看，这些结果表明 AES 发现的电路对未见模板和姓名顺序具有稳健性。另一方面，对于不同的反事实，AES 与我们比较的任何其他基线一样，仍然受限于训练所用的反事实。

### 5.2 独立搜索找到不同的电路

AES 在不同种子上都能一致地找到更忠实的电路。精炼后的电路与起始电路有多相似？它们彼此之间又有多相似？我们表明，从同一初始电路重复运行会收敛到不同但忠实度相当的电路。在 Qwen-2.5 IOI 的 0.1% 预算下（$B=128$ 条边），三次独立的 AES 运行各自替换了 40–48% 的起始 EAP-IG 边，彼此之间只共享 73–80% 的边，同时达到相当的忠实度（图 1b）。尽管存在这些差异，三个电路共享 88 条边，其中 25 条不在热启动中，且由每次运行独立发现。在小预算下，这种“不同电路”的模式在大多数模型–任务对上成立。精炼后的电路偏离了其热启动（Jaccard 相似度低至 $0.32$），也彼此偏离（低至 $0.29$；附录 B.4）。

我们知道多个电路可以解释同一行为 [^20]，但从单个初始电路出发的局部搜索能够恢复若干不同但同样忠实的电路，这仍然令人惊讶。这引出两个问题。第一，局部搜索是如何、又为何能在归因打分做不到的地方恢复更忠实的电路？局部搜索是否甚至是必需的？第二，这些不同的电路彼此之间是什么关系？这样的任意电路是否有很多？

## 6 电路适应度景观

我们借用进化生物学的工具来研究电路的适应度景观（第 3.2 节），以回答这两个问题。适应度景观将每个基因型（此处即电路）映射到其适应度。若两个电路由单次变异相连，则它们在该空间中是邻居。每个模型、任务和边预算都有自己的景观。其形状既决定局部可达性（局部搜索能到达什么，以及每一步是否存在改进变异），也决定全局结构（不同解是占据孤立的极值点还是共享同一个盆地）。由于这些分析需要大量电路评估，我们以 Qwen-2.5 在 0.1% 边预算下的 IOI 作为案例研究。

### 6.1 上位性沿搜索累积

![图 3](imgs/arxiv-2612-35760/fig03.svg)

**Figure 3**: **变异效应在单步上近似可加，但上位性在更长搜索轨迹上累积。** Qwen-2.5，IOI，0.1% 预算（从 EAP-IG 热启动出发的三次运行）。$\delta_{m}(S)$ 是将变异 $m$ 应用于电路 $S$ 时训练损失的减少量。**(a)** 两个连续变异之间符号上位性的一个例子。单独来看，$b$ 使损失增加 0.045（品红色），但当它在 $a$ 之后应用时，使损失减少 0.030。$L_{\mathrm{additive}}$ 是 $a$ 与 $b$ 独立作用时的损失。**(b)** 每个变异直接应用于热启动时的效应 $\delta_{m}(S_{0})$，与搜索接受它时的效应 $\delta_{m}(S_{k-1})$ 的比较。灰色点表示很小或没有幅度上位性（变化在两倍以内）。橙色点表示强幅度上位性（变化超过两倍）。品红色点表示符号上位性，即该变异使热启动电路变差。对称对数坐标轴；虚线为 $y=x$。**(c)** 上位性随变异距离 $d$（在 $m$ 之前被接受的变异数）增加而累积。$\gamma(d)$ 是 (b) 中的变异按 $d$ 分箱后，$\delta_{m}(S_{0})$ 与 $\delta_{m}(S_{k-1})$ 之间跨变异的 Spearman 相关。$\gamma=1$（虚线）表示变异是纯可加的。

AES 的动机在于：电路无法从单条边的分数逐块拼装，而必须作为整体评估。但平凡地说，通过局部搜索发现的电路是*某个*排序的前 $B$ 条边集合。有用的问题是，能否在*不知道*答案的情况下，通过在固定语境中为每条边打分一次来计算出该排序。归因方法在完整模型中为每条边打分，然后从 top-$B$ 边构造电路，而在此电路中每条边原有的邻居大多已不存在。因此，只有当一条边的贡献不依赖于其他边时，该排序才可靠。形式上，损失必须分解为相互独立的逐边贡献，

$$
\mathcal{L}(S)=c-\sum_{e\in S}w_{e},
\tag{10}
$$

在这种情况下，最佳电路就是 $w_{e}$ 最大的 $B$ 条边，无论它们是在何种语境下被评估的。假设这一点成立。那么将边 $e$ 换成边 $f$ 的变异 $m$ 在每个电路中的效应都相同，$\delta_{m}(S)=w_{f}-w_{e}$。由于搜索仅在 $m$ 降低当前电路 $S_{k-1}$ 的损失时才接受它，每个被接受的变异都将满足

$$
\delta_{m}(S_{0})=\delta_{m}(S_{k-1})>0.
\tag{11}
$$

为了证明以这种方式计算的排序并不可靠，我们需要找到违反式 (11) 的被接受变异，即当应用于不同电路时，变异在幅度上或（更强的）在符号上具有不同效应。一个 $\delta_{m}(S_{0})<0$ 的变异就是这样的例子：它在搜索中有益，但若应用于热启动则有害。我们通过在原始语境之外重放 AES 轨迹上的变异来检验这一点。

考虑两个连续被接受的变异，$a$ 后接 $b$，使电路经历 $S\to a(S)\to b(a(S))$。只要 $a$ 与 $b$ 作用于不相交的边，我们就可以颠倒它们的顺序，并将 $b$ 在其原始语境中的效应 $\delta_{b}(a(S))$ 与其在 $a$ 之前的效应 $\delta_{b}(S)$ 进行比较。任何差异都度量了它们的成对上位性，$\varepsilon_{ba}(S)=\delta_{b}(a(S))-\delta_{b}(S)$。[^fn1] 我们在两个时间尺度上度量上位性。第一，如上所述在连续变异之间度量，这告诉我们景观在局部有多平滑。第二，在热启动与搜索接受每个变异时的电路之间度量：对于第 $k$ 个被接受的变异 $m$，我们比较 $\delta_{m}(S_{0})$ 与 $\delta_{m}(S_{k-1})$。这种重放询问 AES 找到的变异在起点是否也会显得有用（图 3）。

#### 连续变异近似可加。

在三次运行的 463 个不重叠连续对中，在 $a$ 之前重放 $b$ 所得到的效应与其被接受时的效应高度吻合（Spearman $\rho=0.92$，95% CI $0.89$–$0.95$）。不过，我们确实观察到不常见的符号上位性（图 3a）。在 50 对（11%）中，若在 $a$ 之前应用，$b$ 是破坏性的。这些逆转幅度很小，合计仅占损失减少量的 1.6%。这意味着适应度景观（在大多数地方）局部平滑。

#### 效应在整个搜索过程中漂移。

将已接受的变异直接重放到热启动 $S_{0}$ 上，会揭示一个截然不同的情形（图 3b）。在三次运行共接受的 486 个变异中，有 167 个可以应用于热启动（其余 319 个大多交换了先前变异已经添加或移除的边）。这些变异贡献了总损失减少量的一半。在这 167 个变异中，只有 60 个（36%）接近其原始效应。另有 63 个变异的变化超过两倍。关键的是，44 个（26%）变异逆转了原始效应。换言之，约四分之一的有利变异若应用于热启动电路则是有害的。

上位性也随变异距离 $d$（将 $S_{k-1}$ 与 $S_{0}$ 隔开的先前变异数）系统性地增长（图 3c）。$\delta_{m}(S_{0})$ 与 $\delta_{m}(S_{k-1})$ 之间的秩相关 $\gamma(d)$ 在最初 15 个被接受变异内从 $0.95$ 开始，随后在更大距离处陡降至 $0.1$–$0.4$（对于 $d>60$，$\gamma=0.28$）。

#### 为什么归因不够。

式 (11) 的两部分都失效了。44 个符号上位性变异（其中 24 个超过两个标准误）具有 $\delta_{m}(S_{0})<0$。在可加假设下，搜索绝不会接受这些变异。一旦搜索离开起点超过约 15 个变异，$\gamma(d)$ 就远低于 1。因此，边不具有与语境无关的值。由于 $\delta_{m}(S_{0})$ 是计算得到的而非估计的，这是景观的一种性质，而不是归因所用近似方法的局限。任何一次性测量的分数，无论是在完整模型中还是在热启动中，都为每条边赋予单一值，而其实际价值会随语境变化。搜索并不需要与语境无关的值。AES 按电路当前的样子为每个候选打分，此时连续变异近似可加（$\rho=0.92$），因此贪心步骤在局部是有效的。

这种对先前变异的依赖给通过局部搜索发现的电路带来了一个谜题。如果每次运行都沿着自己偶然的变异链条前进，独立运行可能会发散到电路空间中不相关的区域。然而独立运行共享 73–80% 的边，并且每次运行都独立找到了同样的、不在热启动中的 25 条边（第 5.2 节）。接下来，我们绘制景观的全局几何结构，以观察这些轨迹汇聚于何处。

### 6.2 适应度景观的全局几何结构

![图 4](imgs/arxiv-2612-35760/fig04.png)

**Figure 4**: **从两种不同归因方法出发的搜索下降进入同一低损失区域。** Qwen-2.5，IOI，0.1% 预算。搜索中打分的每个电路（包括被拒绝的提议）都被投影到边集的前两个主成分上，并分箱为六边形，颜色表示其电路的平均训练损失（已平滑）；灰色区域从未被采样。该投影中的距离保持了边集间真实距离的秩序（Spearman $r=0.86$）。线条显示从 EAP-IG（星号）和 CEAP（菱形）热启动出发的 AES 轨迹，各三个种子；圆圈标出它们的最终电路。三角形标出从 EAP-IG 起点出发、使用均匀而非归因加权提议的搜索的最终电路。

在第 6.1 节中，我们沿单条轨迹度量上位效应；现在我们问景观在不同轨迹之间以及从不同起点和终点看是什么样子。图 4 绘制了从两种归因热启动（EAP-IG 和 CEAP）出发的搜索所打分的每个电路。

#### 随机电路位于一片平坦平原上。

AES 无法优化随机电路。我们运行无归因的 AES，使用随机起始电路和均匀提议，对同样的 800 代运行三次。在所有结果中，忠实度始终为零（起点和终点均为 0.0001–0.005），与空电路相同。在该预算下，随机电路附近的几乎每个电路都与空电路一样不提供信息，因此局部搜索没有可遵循的梯度。

#### 归因起步于斜坡。

两个归因起点远离这片平坦平原。二者的训练损失均约为 6.6，而空电路为 10.3，尽管它们在 45% 的边上不一致（Jaccard 距离 0.45）。从二者出发，每次搜索都稳定下降，在 800 代内将损失降低 4.1–4.7，最终降至 1.92–2.45（图 4）。换言之，归因将搜索置于一个存在改进变异的斜坡上。

#### 不同起点通向同一区域。

引人注目的是，六次 AES 搜索（每个起点三次）都终止于景观中同一个低损失区域。每次运行替换其起始边的 38–48%（与其自身起点的 Jaccard 距离为 0.56–0.64）。它们还在搜索过程中找到共同的边：所有六个最终电路共享同样的 15 个注意力头（其中 14 个已在 EAP-IG 起点中），尽管六个电路共有的 63 条边只恢复了它们相对空电路改进的 60%。因此不同起点将搜索引向相似的目的地。

#### 忠实电路由近中性路径相连。

现在我们探索所有归因电路都下降进入的共同盆地的几何结构。对于每一对最终电路 $A$ 和 $B$，我们构造一条最短变异路径，使每次变异都以最少步数（25–55）将电路朝 $B$ 推进。对于全部 15 对中的每一对，至少有一个方向（$A\to B$ 或 $B\to A$）从未比更差端点高出 0.014 以上，这处于 prompt 噪声的两个标准误之内。同样的变异若以随机顺序应用，则会比更差端点高出 0.09–0.91（每对的中位数）。因此，最终电路通过特定路线相连。我们发现盆地底部是一个由狭窄近中性路径构成的网络，而不是一个任意变异顺序都足够的宽阔平台。我们在附录 C 中进一步讨论这些路径。

---

## 7 结论

本文提出了一个用于寻找 LLM 电路的进化框架。我们介绍了归因引导的进化搜索（attribution-guided evolutionary search，AES），这是一种局部搜索算法，通过简单的边交换来改进由归因导出的电路。我们表明，其底层适应度景观具有出人意料的结构，使得改进性变异能够找到更忠实的电路。在 MIB 的九个模型–任务对上，AES 取得了我们所比较方法中最低的电路–模型距离，且在归因最弱的小预算下增益最大。AES 电路可以迁移到未见过的模板和姓名顺序上，并且重复搜索会返回不同但忠实度相当的电路。

借助进化生物学的工具，我们考察了局部搜索为何能够成功，并探索了全局适应度景观的几何结构。在分析中，我们发现局部搜索之所以能采取小幅改进步骤，是因为在较小的变异距离上景观大体上是平滑的。然而在长距离上，变异具有高度上位性。一个在搜索后期能改进电路的变异，在起点处反而可能使其变差。由于这种上位性，在固定上下文中一次性计算出的边排序并不能保证找到忠实电路。从更宏观的视角看，归因方法的帮助在于把电路置于一个可由 AES 贪心沿坡下行的斜坡上。值得注意的是，从不同归因方法构造出的不同电路出发的搜索都会下降进入同一个盆地。在这里，所有最终电路都可以通过近中性路径相连。

这一进化框架帮助我们化解了机制可解释性中的一个重要张力。以往研究关注的是一个问题：一个任务可能存在许多电路。我们表明，这些电路并非完全无关，而是在适应度景观中有意义地组织起来。综合来看，这为电路发现提供了一个新的探索与分析视角。

但盆地之中究竟是什么？全部六个最终电路共享同样的 15 个注意力头。这些头就是机制吗？并不完全如此。归因已经能够恢复这些头，而六个最终电路共有的 63 条边仅恢复了最终电路相对空电路改进的 60%。那么，这些忠实电路之中（如果有的话）哪一个才是机制？

## 8 未来工作与局限性

共享核心表明，该盆地在生物学意义上是退化的（degenerate），即建立于相同注意力头之上、结构不同的电路执行相同的功能 [^13]。若果真如此，机制或许更适合定义为一组相关电路的集合，而非任何单个电路。具有强上位性的边对同样可能标记出应当整体解释而非逐边解释的功能组。

这项工作还开启了新的探索问题。AES 是一个概念验证。每次搜索要评估数千个完整电路，这比归因昂贵得多，对更大的模型尤其如此。我们测得的景观结构或许能让搜索更廉价，例如通过偏好该斜坡的提议，或通过独立运行所得电路的重组。独立运行本身也有其价值。如同不同的菌株，它们能找到不同的解，而比较不同任务的盆地可能揭示跨任务共享的组件。我们对景观的观察也受到自身搜索的偏置。我们只描绘了归因与搜索轨迹的邻域。我们无法排除存在远离当前归因方法的其他盆地。最后，我们是在注意力头与 MLP 之间的边上进行搜索。在更细的粒度上，例如神经元或稀疏特征，景观要大得多，而它是否保持相同的结构仍是一个开放问题。

我们的工作也有若干局限。AES 针对搜索时所用的反事实优化忠实度。在未见过的反事实（ABC）下，我们比较的每种方法都损失了大部分忠实度，AES 仅在最小预算下保持优势。最终电路之间的路径会经过比两端都更优的电路（附录 C），因此 AES 在 800 代内并未到达盆地底部。最重要的局限是成本：AES 比归因方法昂贵得多。我们希望这项工作能成为一个起点，用以探索新的、更高效的算法来寻找更忠实的电路。

## 致谢

我们团队感谢 Alfred P. Sloan 基金会（Grant #G-2024-22498）和美国国家科学基金会（Grant #2242829）的支持。我们还要感谢 Laurent Hébert-Dufresne 与 Kameron Bielawski 在本手稿写作过程中给予的周到投入。

---

## 参考文献

[^1]: **[1]** Emmanuel Ameisen, Jack Lindsey, Adam Pearce, Wes Gurnee, Nicholas L. Turner, et al. Circuit tracing: Revealing computational graphs in language models, 2025. URL [https://transformer-circuits.pub/2025/attribution-graphs/methods.html](https://transformer-circuits.pub/2025/attribution-graphs/methods.html). Transformer Circuits Thread.

[^2]: **[2]** Aryaman Arora, Kirill Acharya, Nathan Hu, Yanzhe Zhang, Noah Goodman, Dan Jurafsky, and Christopher Potts. Matryoshka attribution: Learning to attribute language model outputs to representations and weights. arXiv preprint arXiv:2609.25518, 2026. URL [https://arxiv.org/abs/2609.25518](https://arxiv.org/abs/2609.25518).

[^3]: **[3]** Fazl Barez, Tung-Yu Wu, Hunar Batra, Gabriele Dominici, Florent Draye, Yanai Elazar, Damiano Fornasiere, Antía García, Abir Harrasse, Riley Harris, Sara Hooker, Michael Lan, Belinda Z. Li, Aaron Maiwald, Narmeen Fatimah Oozeer, Naomi Saphra, Or David Shafran, Adi Simhi, Robert Trager, Shriyash Kaustubh Upadhyay, Ziyu Yao, Yu Zhao, Shay B. Cohen, Mor Geva, Yoshua Bengio, Stella Biderman, and Hassan Sajjad. Understanding ai from the inside: The state of mechanistic interpretability for ai safety, 2026. URL [https://arxiv.org/abs/2611.08438](https://arxiv.org/abs/2611.08438).

[^4]: **[4]** William Bateson. *Mendel’s Principles of Heredity*. Cambridge University Press, Cambridge, 1909. doi: 10.5962/bhl.title.44575.

[^5]: **[5]** Leonard Bereska and Efstratios Gavves. Mechanistic interpretability for ai safety – a review. *Transactions on Machine Learning Research*, 2024. doi: 10.48550/ARXIV.2404.14082. URL [https://arxiv.org/abs/2404.14082](https://arxiv.org/abs/2404.14082).

[^6]: **[6]** Adithya Bhaskar, Alexander Wettig, Dan Friedman, and Danqi Chen. Finding transformer circuits with edge pruning. In *Advances in Neural Information Processing Systems (NeurIPS)*, 2024. URL [https://arxiv.org/abs/2406.16778](https://arxiv.org/abs/2406.16778).

[^7]: **[7]** Leo Breiman. Statistical modeling: The two cultures (with comments and a rejoinder by the author). *Statistical Science*, 16(3):199–231, 2001. ISSN 2168-8745. doi: 10.1214/ss/1009213726. URL [http://dx.doi.org/10.1214/ss/1009213726](http://dx.doi.org/10.1214/ss/1009213726).

[^8]: **[8]** Jamie T. Bridgham, Eric A. Ortlund, and Joseph W. Thornton. An epistatic ratchet constrains the direction of glucocorticoid receptor evolution. *Nature*, 461(7263):515–519, 2009. ISSN 1476-4687. doi: 10.1038/nature08249. URL [http://dx.doi.org/10.1038/nature08249](http://dx.doi.org/10.1038/nature08249).

[^9]: **[9]** Peter Clark, Isaac Cowhey, Oren Etzioni, Tushar Khot, Ashish Sabharwal, Carissa Schoenick, and Oyvind Tafjord. Think you have solved question answering? try arc, the ai2 reasoning challenge, 2018. URL [https://arxiv.org/abs/1803.05457](https://arxiv.org/abs/1803.05457).

[^10]: **[10]** Arthur Conmy, Augustine N. Mavor-Parker, Aengus Lynch, Stefan Heimersheim, and Adrià Garriga-Alonso. Towards automated circuit discovery for mechanistic interpretability. In *Advances in Neural Information Processing Systems (NeurIPS)*, 2023. URL [https://arxiv.org/abs/2304.14997](https://arxiv.org/abs/2304.14997).

[^11]: **[11]** J. Arjan G.M. de Visser and Joachim Krug. Empirical fitness landscapes and the predictability of evolution. *Nature Reviews Genetics*, 15(7):480–490, 2014. ISSN 1471-0064. doi: 10.1038/nrg3744. URL [http://dx.doi.org/10.1038/nrg3744](http://dx.doi.org/10.1038/nrg3744).

[^12]: **[12]** Júlia Domingo, Pablo Baeza-Centurion, and Ben Lehner. The causes and consequences of genetic interactions (Epistasis). *Annual Review of Genomics and Human Genetics*, 20(1):433–460, 2019. doi: 10.1146/annurev-genom-083118-014857. URL [https://doi.org/10.1146/annurev-genom-083118-014857](https://doi.org/10.1146/annurev-genom-083118-014857).

[^13]: **[13]** Gerald M. Edelman and Joseph A. Gally. Degeneracy and complexity in biological systems. *Proceedings of the National Academy of Sciences*, 98(24):13763–13768, 2001. ISSN 1091-6490. doi: 10.1073/pnas.231499798. URL [http://dx.doi.org/10.1073/pnas.231499798](http://dx.doi.org/10.1073/pnas.231499798).

[^14]: **[14]** A.E. Eiben and J.E. Smith. *Introduction to Evolutionary Computing*. Springer Berlin Heidelberg, 2015. ISBN 9783662448748. doi: 10.1007/978-3-662-44874-8. URL [http://dx.doi.org/10.1007/978-3-662-44874-8](http://dx.doi.org/10.1007/978-3-662-44874-8).

[^15]: **[15]** Aaron Grattafiori, Abhimanyu Dubey, Abhinav Jauhri, Abhinav Pandey, Abhishek Kadian, Ahmad Al-Dahle, Aiesha Letman, Akhil Mathur, Alan Schelten, Alex Vaughan, et al. The llama 3 herd of models, 2024. URL [https://arxiv.org/abs/2407.21783](https://arxiv.org/abs/2407.21783).

[^16]: **[16]** Michael Hanna, Sandro Pezzelle, and Yonatan Belinkov. Have faith in faithfulness: Going beyond circuit overlap when finding model mechanisms. In *Conference on Language Modeling (COLM)*, 2024. URL [https://arxiv.org/abs/2403.17806](https://arxiv.org/abs/2403.17806).

[^17]: **[17]** János Kramár, Tom Lieberum, Rohin Shah, and Neel Nanda. AtP: an efficient and scalable method for localizing LLM behaviour to components. arXiv preprint arXiv:2403.00745, 2024. URL [https://arxiv.org/abs/2403.00745](https://arxiv.org/abs/2403.00745).

[^18]: **[18]** Samuel Marks, Can Rager, Eric J. Michaud, Yonatan Belinkov, David Bau, and Aaron Mueller. Sparse feature circuits: Discovering and editing interpretable causal graphs in language models. In *International Conference on Learning Representations*, 2024. URL [https://arxiv.org/abs/2403.19647](https://arxiv.org/abs/2403.19647). International Conference on Learning Representations, 2025.

[^19]: **[19]** Thomas McGrath, Matthew Rahtz, Janos Kramar, Vladimir Mikulik, and Shane Legg. The hydra effect: Emergent self-repair in language model computations. arXiv preprint arXiv:2307.15771, 2023. URL [https://arxiv.org/abs/2307.15771](https://arxiv.org/abs/2307.15771).

[^20]: **[20]** Maxime Méloux, Silviu Maniu, François Portet, and Maxime Peyrard. Everything, everywhere, all at once: Is mechanistic interpretability identifiable? In *International Conference on Learning Representations*, 2025. URL [https://arxiv.org/abs/2502.20914](https://arxiv.org/abs/2502.20914). The Thirteenth International Conference on Learning Representations (ICLR 2025).

[^21]: **[21]** Joseph Miller, Bilal Chughtai, and William Saunders. Transformer circuit faithfulness metrics are not robust. arXiv preprint arXiv:2407.08734, 2024. URL [https://arxiv.org/abs/2407.08734](https://arxiv.org/abs/2407.08734).

[^22]: **[22]** Aaron Mueller, Atticus Geiger, Sarah Wiegreffe, Dana Arad, Iván Arcuschin, Adam Belfki, Yik Siu Chan, Jaden Fiotto-Kaufman, Tal Haklay, Michael Hanna, Jing Huang, Rohan Gupta, Yaniv Nikankin, Hadas Orgad, Nikhil Prakash, Anja Reusch, Aruna Sankaranarayanan, Shun Shao, Alessandro Stolfo, Martin Tutek, Amir Zur, David Bau, and Yonatan Belinkov. MIB: a mechanistic interpretability benchmark. In *International Conference on Machine Learning*, 2025. URL [https://arxiv.org/abs/2504.13151](https://arxiv.org/abs/2504.13151).

[^23]: **[23]** Neel Nanda. Attribution patching: Activation patching at industrial scale. Blog post, 2023. URL [https://www.neelnanda.io/mechanistic-interpretability/attribution-patching](https://www.neelnanda.io/mechanistic-interpretability/attribution-patching).

[^24]: **[24]** Yaniv Nikankin, Anja Reusch, Aaron Mueller, and Yonatan Belinkov. Arithmetic without algorithms: Language models solve math with a bag of heuristics. In *International Conference on Learning Representations*, 2025. doi: 10.48550/ARXIV.2410.21272. URL [https://arxiv.org/abs/2410.21272](https://arxiv.org/abs/2410.21272).

[^25]: **[25]** Patrick C. Phillips. Epistasis — the essential role of gene interactions in the structure and evolution of genetic systems. *Nature Reviews Genetics*, 9(11):855–867, 2008. doi: 10.1038/nrg2452. URL [https://doi.org/10.1038/nrg2452](https://doi.org/10.1038/nrg2452).

[^26]: **[26]** Frank J. Poelwijk, Sorin Tănase-Nicola, Daniel J. Kiviet, and Sander J. Tans. Reciprocal sign epistasis is a necessary condition for multi-peaked fitness landscapes. *Journal of Theoretical Biology*, 272(1):141–144, 2011. doi: 10.1016/j.jtbi.2010.12.015.

[^27]: **[27]** Qwen Team, An Yang, Baosong Yang, Beichen Zhang, Binyuan Hui, Bo Zheng, Bowen Yu, Chengyuan Li, Dayiheng Liu, Fei Huang, Haoran Wei, Huan Lin, Jian Yang, Jianhong Tu, Jianwei Zhang, Jianxin Yang, Jiaxi Yang, Jingren Zhou, Junyang Lin, Kai Dang, Keming Lu, Keqin Bao, Kexin Yang, Le Yu, Mei Li, Mingfeng Xue, Pei Zhang, Qin Zhu, Rui Men, Runji Lin, Tianhao Li, Tianyi Tang, Tingyu Xia, Xingzhang Ren, Xuancheng Ren, Yang Fan, Yang Su, Yichang Zhang, Yu Wan, Yuqiong Liu, Zeyu Cui, Zhenru Zhang, and Zihan Qiu. Qwen2.5 technical report, 2024. URL [https://arxiv.org/abs/2412.15115](https://arxiv.org/abs/2412.15115).

[^28]: **[28]** Alec Radford, Jeffrey Wu, Rewon Child, David Luan, Dario Amodei, and Ilya Sutskever. Language models are unsupervised multitask learners. Technical report, OpenAI, 2019. URL [https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf).

[^29]: **[29]** Daking Rai, Mor Geva, and Ziyu Yao. Data-driven circuit discovery for interpretability of language models, 2026. URL [https://arxiv.org/abs/2605.09129](https://arxiv.org/abs/2605.09129).

[^30]: **[30]** Cody Rushing and Neel Nanda. Explorations of Self-Repair in language models. In *International Conference on Machine Learning*, 2024. URL [https://arxiv.org/abs/2402.15390](https://arxiv.org/abs/2402.15390). Proceedings of the 41st International Conference on Machine Learning, PMLR 235:42836-42855, 2024.

[^31]: **[31]** Peter Schuster, Walter Fontana, Peter F. Stadler, and Ivo L. Hofacker. From sequences to shapes and back: a case study in rna secondary structures. *Proceedings of the Royal Society of London. Series B: Biological Sciences*, 255(1344):279–284, 1994. ISSN 1471-2954. doi: 10.1098/rspb.1994.0040. URL [http://dx.doi.org/10.1098/rspb.1994.0040](http://dx.doi.org/10.1098/rspb.1994.0040).

[^32]: **[32]** Premal Shah, David M. McCandlish, and Joshua B. Plotkin. Contingency and entrenchment in protein evolution under purifying selection. *Proceedings of the National Academy of Sciences*, 112(25), 2015. ISSN 1091-6490. doi: 10.1073/pnas.1412933112. URL [http://dx.doi.org/10.1073/pnas.1412933112](http://dx.doi.org/10.1073/pnas.1412933112).

[^33]: **[33]** Lee Sharkey, Bilal Chughtai, Joshua Batson, Jack Lindsey, Jeff Wu, Lucius Bushnaq, Nicholas Goldowsky-Dill, Stefan Heimersheim, Alejandro Ortega, Joseph Bloom, Stella Biderman, Adria Garriga-Alonso, Arthur Conmy, Neel Nanda, Jessica Rumbelow, Martin Wattenberg, Nandi Schoots, Joseph Miller, Eric J. Michaud, Stephen Casper, Max Tegmark, William Saunders, David Bau, Eric Todd, Atticus Geiger, Mor Geva, Jesse Hoogland, Daniel Murfet, and Tom McGrath. Open problems in mechanistic interpretability, 2025. URL [https://arxiv.org/abs/2501.16496](https://arxiv.org/abs/2501.16496).

[^34]: **[34]** Oliver Sieberling, Denis Kuznedelev, Eldar Kurtic, and Dan Alistarh. Evopress: Accurate dynamic model compression via evolutionary search. In *Proceedings of the International Conference on Machine Learning*, 2025. doi: 10.48550/ARXIV.2410.14649. URL [https://arxiv.org/abs/2410.14649](https://arxiv.org/abs/2410.14649).

[^35]: **[35]** Peter F. Stadler. *Fitness landscapes*, pp. 183–204. Springer Berlin Heidelberg, 2002. ISBN 9783540431886. doi: 10.1007/3-540-45692-9_10. URL [http://dx.doi.org/10.1007/3-540-45692-9_10](http://dx.doi.org/10.1007/3-540-45692-9_10).

[^36]: **[36]** Tyler N. Starr and Joseph W. Thornton. Epistasis in protein evolution. *Protein Science*, 25(7):1204–1218, 2016. doi: 10.1002/pro.2897. URL [https://doi.org/10.1002/pro.2897](https://doi.org/10.1002/pro.2897).

[^37]: **[37]** Alessandro Stolfo, Yonatan Belinkov, and Mrinmaya Sachan. A mechanistic interpretation of arithmetic reasoning in language models using causal mediation analysis. In *Proceedings of the Conference on Empirical Methods in Natural Language Processing*, 2023. doi: 10.48550/ARXIV.2305.15054. URL [https://arxiv.org/abs/2305.15054](https://arxiv.org/abs/2305.15054).

[^38]: **[38]** Aaquib Syed, Can Rager, and Arthur Conmy. Attribution patching outperforms automated circuit discovery. In *BlackboxNLP Workshop on Analyzing and Interpreting Neural Networks for NLP*, 2023. URL [https://arxiv.org/abs/2310.10348](https://arxiv.org/abs/2310.10348).

[^39]: **[39]** Elliot Tower. Epistatic circuits: Exhaustive interaction decomposition of transformer circuits. Zenodo preprint, 2026. URL [https://doi.org/10.5281/zenodo.21913332](https://doi.org/10.5281/zenodo.21913332).

[^40]: **[40]** Sankaran Vaidyanathan, David Arbour, Aaron Mueller, Scott Niekum, and David Jensen. The curse of multiple mediators: Hidden interaction effects in activation patching. arXiv preprint arXiv:2606.27510, 2026a. URL [https://arxiv.org/abs/2606.27510](https://arxiv.org/abs/2606.27510).

[^41]: **[41]** Sankaran Vaidyanathan, Rafal Urbaniak, Emily Bunnapradist, Michelangelo Naim, and Daniel Waxman. Slaying the hydra: Interaction-Aware circuit discovery in language models. arXiv preprint arXiv:2610.04017, 2026b. URL [https://arxiv.org/abs/2610.04017](https://arxiv.org/abs/2610.04017).

[^42]: **[42]** Andreas Wagner. Robustness and evolvability: a paradox resolved. *Proceedings of the Royal Society B: Biological Sciences*, 275(1630):91–100, January 2008. doi: 10.1098/rspb.2007.1137.

[^43]: **[43]** Kevin Wang, Alexandre Variengien, Arthur Conmy, Buck Shlegeris, and Jacob Steinhardt. Interpretability in the wild: a circuit for indirect object identification in GPT-2 small. In *International Conference on Learning Representations (ICLR)*, 2022. URL [https://arxiv.org/abs/2211.00593](https://arxiv.org/abs/2211.00593).

[^44]: **[44]** Daniel M. Weinreich, Richard A. Watson, and Lin Chao. Perspective: Sign epistasis and genetic constraint on evolutionary trajectories. *Evolution*, 59(6):1165–1174, 2005. doi: 10.1554/04-272. URL [https://doi.org/10.1554/04-272](https://doi.org/10.1554/04-272).

[^45]: **[45]** Sarah Wiegreffe, Oyvind Tafjord, Yonatan Belinkov, Hannaneh Hajishirzi, and Ashish Sabharwal. Answer, assemble, ace: Understanding how lms answer multiple choice questions. In *International Conference on Learning Representations*, 2025. doi: 10.48550/ARXIV.2407.15018. URL [https://arxiv.org/abs/2407.15018](https://arxiv.org/abs/2407.15018).

[^46]: **[46]** Sewall Wright. The roles of mutation, inbreeding, crossbreeding and selection in evolution. In *Proceedings of the Sixth International Congress of Genetics*, volume 1, pp. 356–366, 1932.

[^47]: **[47]** Frank Zhengqing Wu, Francesco Tonin, and Volkan Cevher. Demystifying variance in circuit discovery of LLMs. arXiv preprint arXiv:2606.16920, 2026. URL [https://arxiv.org/abs/2606.16920](https://arxiv.org/abs/2606.16920).

[^48]: **[48]** Fred Zhang and Neel Nanda. Towards best practices of activation patching in language models: Metrics and methods. In *International Conference on Learning Representations*, 2023. URL [https://arxiv.org/abs/2309.16042](https://arxiv.org/abs/2309.16042).

---

## 附录 A AES 实现

#### 搜索策略。

AES 是在二元边掩码上的精英 $(1+\lambda)$ 进化搜索。仅当子代严格更优时，当前父代电路才会被替换。因此，AES 是一种贪心局部搜索，不会在损失相等的电路之间漂移。这一点对于我们后续分析适应度景观的工作是相关的。

#### 变异算子。

令 $R_{\mathrm{in}}\subseteq V$ 表示通过 $S$ 中的边从输入可达的节点集合，$R_{\mathrm{out}}\subseteq V$ 表示通过 $S$ 中的边可达输出 logit 的节点集合。一个节点位于输入到 logit 的路径上当且仅当它属于 $R_{\mathrm{in}}\cap R_{\mathrm{out}}$。算法 2 定义了单次变异。我们对每个父代独立地变异 $\lambda$ 次。每次失败的抽样（没有可接受的候选边），或会改变未剪枝边数的抽样，都会被丢弃并重新抽取。给定非空候选边集 $C$，$\textsc{Sample}(C,a,\rho)$ 以概率 $\rho$ 按与 $|a_{e}|$ 成比例的概率抽取边 $e\in C$，否则从 $C$ 中均匀抽取。

**Algorithm**: **Algorithm 2** One mutation of circuit $S$

```text
1: circuit $S\subseteq E$ with $|S|=B$ edges, attribution scores $a$, swap probability $\pi$, attribution-weighting probability $\rho$
2: compute $R_{\mathrm{in}}$ and $R_{\mathrm{out}}$ from $S$
3: **repeat**
4: **if** $\mathrm{Uniform}(0,1)<\pi$ **then** $\triangleright$ swap
5: $e^{+}\leftarrow\textsc{Sample}\bigl(\{(u,v)\in E\setminus S:u\in R_{\mathrm{in}},\ v\in R_{\mathrm{out}}\},\,a,\,\rho\bigr)$
6: $e^{-}\leftarrow$ uniform draw from $S$
7: $S^{\prime}\leftarrow(S\setminus\{e^{-}\})\cup\{e^{+}\}$
8: **else$\triangleright$ route**
9: $v\leftarrow$ uniform draw from internal nodes in $V\setminus(R_{\mathrm{in}}\cap R_{\mathrm{out}})$
10: $e^{+}_{\mathrm{in}}\leftarrow\textsc{Sample}\bigl(\{(u,v)\in E\setminus S:u\in R_{\mathrm{in}}\},\,a,\,\rho\bigr)$
11: $e^{+}_{\mathrm{out}}\leftarrow\textsc{Sample}\bigl(\{(v,w)\in E\setminus S:w\in R_{\mathrm{out}}\},\,a,\,\rho\bigr)$
12: $e^{-}_{1},e^{-}_{2}\leftarrow$ two distinct uniform draws from $S$
13: $S^{\prime}\leftarrow(S\setminus\{e^{-}_{1},e^{-}_{2}\})\cup\{e^{+}_{\mathrm{in}},e^{+}_{\mathrm{out}}\}$
14: **end** **if**
15: **until** every draw succeeded and $|S^{\prime}|=B$
16: **return** $S^{\prime}$
```

#### 剪枝与缓存。

在评分之前，每个候选 $S^{\prime}$ 都会使用 MIB 的流程进行剪枝，该流程移除所有不在输入到 logit 路径上的边。因此，每个被评估的电路至多有 $B$ 条活跃边。如果候选被接受，AES 会保留所有未剪枝的边以供后续变异使用，但在评估时会丢弃任何悬挂边。此外，由于不同候选频繁地被剪枝成相同的活跃边集，我们在每次运行内按剪枝后的电路对 $\mathcal{L}(\cdot)$ 进行缓存，以便每个唯一电路只被评估一次。

#### 超参数与计算。

表 2 总结了跨模型和任务共享的 AES 设置，除非另有说明。热启动遵循 MIB 默认的 EAP-IG *top-$k$* 电路构建方式。

**Table 2**: 跨模型和任务的 AES 超参数。

| **超参数** | **取值** |
| --- | --- |
| 每代子代数 $\lambda$ | 5 |
| 代数 $T$（总提议数） | 800（4,000） |
| 交换概率 $\pi$（路由：$1-\pi$） | 0.7 |
| 归因加权抽取概率 $\rho$ | 0.5 |
| 训练提示 $\|\mathcal{D}_{\mathrm{tr}}\|$ | 1,000（GPT-2 与 Qwen-2.5 IOI）；110（MCQA）；200（所有其他） |
| 热启动 | EAP-IG，MIB top-$k$ |
| 随机种子 | 0, 1, 2 |

## 附录 B AES 收敛性

在本节中，除非另有说明，我们报告留出测试结果。每次 AES 拟合指从同一初始电路出发的三次独立运行（种子 0、1、2）。

### B.1 不同预算下的忠实度

![Figure 5](imgs/arxiv-2612-35760/fig05.svg)

**Figure 5**: **全部九个模型–任务对在不同边预算下的留出忠实度。** AES 显示三次运行的均值（条带显示所有种子的最小值和最大值）。虚线标记完整模型。MAttr 的取值在 1.6 以上被截断，并绘制在顶部边缘（三角形）。

图 5 显示了全部九个模型–任务对在不同预算下的忠实度。来自 Qwen IOI（图 1a）的模式贯穿始终：在高于 0.2% 的每个预算下，AES 都紧靠完整模型，且其优势在小预算下最大。归因方法在多项选择问答和 ARC 上忠实度最低，其忠实度随预算非单调变化，并且在最高达 10% 的边之前一直远低于 1。在大多数 Llama 对中，Edge Pruning 在低于 0.5% 时几乎无法恢复任何性能。MAttr 超过了完整模型。

#### 电路性能比。

表 3 报告了 CPR，即忠实度曲线下的面积 [^22]。遵循 MIB，基线 CPR 由带符号分数选出的电路计算，而 CMD 由绝对分数选出的电路计算。由于 CPR 奖励高于 1 的忠实度，它将超过完整模型的电路排得最高，因此 MAttr 在每一对中都具有最高的 CPR，而 CEAP 和 EAP-IG 在大多数对中超过 1。AES 在所有地方都保持在 1 的 0.02 范围之内，这是预料之中的，因为我们直接最小化逐提示损失。

**Table 3**: MIB 上的电路性能比（CPR）。大于 1 的值表示在各预算平均上超过完整模型 logit 差的电路。

|  | GPT-2 | Qwen-2.5 |  | Llama-3.1 |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 方法 | IOI | IOI | MCQA | IOI | MCQA | Arith. $+$ | Arith. $-$ | ARC-E | ARC-C |
| EAP-IG | 1.85 | 1.60 | 1.03 | 2.07 | 1.06 | 0.97 | 1.04 | 1.42 | 1.34 |
| CEAP | 2.04 | 1.96 | 1.00 | 2.25 | 1.03 | 1.12 | 1.16 | 1.39 | 1.73 |
| MAttr | 8.87 | 4.14 | 7.27 | 8.40 | 7.99 | 5.78 | 6.94 | 9.22 | 8.97 |
| Edge Pruning | 1.00 | 1.00 | 0.93 | 1.01 | 0.92 | 1.00 | 0.99 | 0.93 | 0.91 |
| AES | 0.99 | 0.99 | 1.00 | 1.01 | 1.00 | 1.00 | 1.00 | 0.98 | 0.99 |

#### 电路规模。

所有方法都在 MIB 的名义预算 $\lfloor\kappa|E|\rfloor$ 下进行比较，但剪枝会使每个电路留下更少的活跃边。表 4 列出了 0.1% 时的活跃边。AES 电路从未超过名义预算，但它们可能比热启动电路更大，因为 AES 保持每条选中的边相连。考虑到这一点，我们还指出，额外的边并不能解释这一差距。0.2% 预算下的 EAP-IG 拥有 1.8–2.3$\times$ 的活跃边，但在除 GPT-2 IOI 之外的每一对中仍不及 0.1% 的 AES（0.18 对 0.16）。

**Table 4**: 0.1% 预算下剪枝后的活跃边。“预算”是 MIB 的名义边数。对于 AES，范围覆盖三次运行。

| 模型–任务对 | 预算 | EAP-IG | CEAP | Edge Pruning | MAttr | AES |
| --- | --- | --- | --- | --- | --- | --- |
| GPT-2 IOI | 32 | 20 | 19 | 5 | 0 | 20 |
| Qwen-2.5 IOI | 179 | 112 | 130 | 7 | 142 | 128 |
| Qwen-2.5 MCQA | 179 | 144 | 151 | 54 | 137 | 149–150 |
| Llama-3.1 IOI | 1,592 | 1,404 | 1,398 | 375 | 1,187 | 1,359–1,423 |
| Llama-3.1 MCQA | 1,592 | 1,304 | 1,295 | 452 | 1,033 | 1,329–1,348 |
| Llama-3.1 Arith. $+$ | 1,592 | 1,294 | 1,353 | 450 | 1,320 | 1,447–1,454 |
| Llama-3.1 Arith. $-$ | 1,592 | 1,327 | 1,356 | 812 | 1,436 | 1,422–1,436 |
| Llama-3.1 ARC-E | 1,592 | 1,274 | 1,298 | 662 | 1,277 | 1,257–1,348 |
| Llama-3.1 ARC-C | 1,592 | 1,288 | 1,304 | 604 | 512 | 1,336–1,354 |

### B.2 不同运行之间的差异

表 5 报告了在固定起点下，由三个不同随机种子生成的三次 AES 运行的均值和范围。我们看到，从同一电路出发的不同运行一致地收敛到相近的忠实度。例如，0.5% 和 1% 时的忠实度最多相差 0.05。最大散布出现在 GPT-2 IOI（0.11–0.20）和 Qwen IOI（0.76–0.87）的 0.1% 处，此时电路最小，搜索对其改变也最大（附录 B.4）。表 1 报告的是第一次运行。

**Table 5**: 三次运行下的 AES：小预算下留出忠实度以及 CMD 的均值 [最小值, 最大值]。

| 模型–任务对 | 运行次数 | 忠实度 0.1% | 忠实度 0.5% | 忠实度 1% | CMD |
| --- | --- | --- | --- | --- | --- |
| GPT-2 IOI | 3 | 0.16 [0.11, 0.20] | 0.92 [0.90, 0.94] | 0.95 [0.92, 0.97] | 0.01 [0.01, 0.01] |
| Qwen-2.5 IOI | 3 | 0.83 [0.76, 0.87] | 0.93 [0.93, 0.94] | 0.94 [0.92, 0.95] | 0.01 [0.01, 0.01] |
| Qwen-2.5 MCQA | 3 | 0.95 [0.94, 0.97] | 1.01 [1.01, 1.01] | 0.99 [0.99, 1.00] | 0.00 [0.00, 0.00] |
| Llama-3.1 IOI | 3 | 0.97 [0.92, 1.01] | 1.03 [1.02, 1.04] | 1.00 [0.99, 1.01] | 0.01 [0.01, 0.01] |
| Llama-3.1 MCQA | 3 | 1.01 [1.01, 1.01] | 1.00 [1.00, 1.01] | 1.00 [1.00, 1.01] | 0.00 [0.00, 0.01] |
| Llama-3.1 Arith. $+$ | 3 | 0.98 [0.98, 0.99] | 0.99 [0.99, 0.99] | 0.98 [0.97, 0.98] | 0.00 [0.00, 0.00] |
| Llama-3.1 Arith. $-$ | 3 | 0.96 [0.96, 0.97] | 0.98 [0.98, 0.98] | 0.97 [0.97, 0.98] | 0.00 [0.00, 0.00] |
| Llama-3.1 ARC-E | 3 | 0.97 [0.96, 0.98] | 0.99 [0.99, 0.99] | 0.99 [0.98, 0.99] | 0.01 [0.01, 0.02] |
| Llama-3.1 ARC-C | 3 | 1.01 [1.00, 1.01] | 1.01 [1.01, 1.01] | 1.00 [0.99, 1.01] | 0.01 [0.01, 0.01] |

### B.3 其他初始电路

AES 带来的改进并非仅归功于 EAP-IG。在 GPT-2 和 Qwen 上，我们还让它从每个预算下 CEAP 的 top-$k$ 电路出发，使用相同设置并各运行一次（表 6）。从 CEAP 出发，AES 达到的结果与从 EAP-IG 出发时相当。例如，在 Qwen IOI 的 0.1% 处，它将忠实度从 0.32 提高到 0.83。

**Table 6**: 从不同初始电路出发的 AES（各运行一次）。每个条目给出初始电路的值 $\to$ AES 电路的值，涵盖三个预算下的留出忠实度以及 CMD。

| 模型–任务对 | 起点 | 忠实度 0.1% | 忠实度 0.5% | 忠实度 1% | CMD |
| --- | --- | --- | --- | --- | --- |
| GPT-2 IOI | EAP-IG | 0.01 $\to$ 0.11 | 0.53 $\to$ 0.94 | 0.74 $\to$ 0.97 | 0.03 $\to$ 0.01 |
|  | CEAP | 0.02 $\to$ 0.23 | 0.51 $\to$ 0.91 | 0.82 $\to$ 0.96 | 0.03 $\to$ 0.01 |
| Qwen-2.5 IOI | EAP-IG | 0.33 $\to$ 0.76 | 0.69 $\to$ 0.93 | 0.86 $\to$ 0.92 | 0.01 $\to$ 0.01 |
|  | CEAP | 0.32 $\to$ 0.83 | 0.59 $\to$ 0.94 | 0.71 $\to$ 0.95 | 0.01 $\to$ 0.01 |
| Qwen-2.5 MCQA | EAP-IG | 0.32 $\to$ 0.94 | 0.46 $\to$ 1.01 | 0.56 $\to$ 0.99 | 0.10 $\to$ 0.00 |
|  | CEAP | 0.26 $\to$ 0.93 | 0.58 $\to$ 1.00 | 0.74 $\to$ 1.01 | 0.05 $\to$ 0.00 |

### B.4 电路移动了多远

改进来自何处？AES 是否大幅改变了原始电路？不同的最终电路彼此之间有多相似？图 6 使用活跃边集的 Jaccard 相似度，衡量 AES 对初始电路改变了多少，以及独立运行之间在多大程度上一致。在较小预算下，AES 找到的电路差异更大。在 0.1% 处，AES 电路与初始电路仅共享三分之一的边：GPT-2 IOI 为 0.32，Qwen MCQA 为 0.35；而不同运行之间共享的比例也相近（分别为 0.34 和 0.32）。到 10% 时，AES 对 Qwen 和 Llama 电路的改变非常小（与起点的 Jaccard 相似度为 0.97–1.00），这有两个方面的合理原因：1）大电路本身已经非常好；2）在更大规模下，这些电路很可能过完备。Llama 电路在每个预算下改变都最小。

![Figure 6](imgs/arxiv-2612-35760/fig06.svg)

**Figure 6**: **AES 在小预算下对电路改变最大。** **(a)** 每个 AES 电路与其初始电路之间的 Jaccard 相似度，对三次运行取平均。**(b)** 三次运行之间的平均成对 Jaccard 相似度。Llama-3.1 显示其六个任务上的均值，条带跨越各任务。

## 附录 C 电路之间的路径

#### 构造。

对于两个电路 $A$ 和 $B$，最短变异路径仅使用将电路移向 $B$ 的变异。每次变异将一条仅 $A$ 含有的边交换为一条仅 $B$ 含有的边。一旦一侧用尽，剩余步骤则增加或删除单条边。因此，该路径具有最小长度 $\max(|A\setminus B|,|B\setminus A|)$，在六个最终 AES 电路之间该长度范围为 25 到 55 次变异。我们按以下方式对这些变异集合排序：

- *贪心* $A\to B$：在每一步，对 10 个随机选择的剩余变异进行评分，并应用其中损失最低者。
- *贪心* $B\to A$：同样操作，从 $B$ 出发。
- *随机*：五种随机排序，不做选择。

路径上的每个电路都会被剪枝，并在 1,000 个训练提示上评分。一条路径的*势垒*是所见的最高损失减去较差端点的损失 $\max(\mathcal{L}_{A},\mathcal{L}_{B})$，因此势垒为 0 意味着该路径从未高于较差的最终电路。如果一条路径的势垒不超过 $\epsilon=0.015$（提示上损失的两个配对标准误），我们称其为近中性的。*凹陷*是沿路径的最低损失减去较好端点的损失；负凹陷意味着路径经过了一个比任一最终电路都更适配的电路。

#### 结果。

图 7 展示了每条路径，表 7 给出汇总。对于全部 15 对最终电路，至少有一个贪心方向是近中性的（较优方向的最大势垒：0.014），且 30 条贪心路径中有 24 条是近中性的。相比之下，随机排序会远高于两个端点，每对的势垒中位数为 0.09–0.91。因此，这些最终电路是沿特定路线相连的，仅靠随机搜索无法找到这些路线。每条贪心路径都下探到两个端点之下，中位数为 0.10（最高达 0.54）。最深的凹陷出现在从 EAP-IG 种子 0（最不适配的最终电路）出发的路径上。最后一个面板显示了两个热启动之间的路径，它比两者都低 0.57–0.69。

#### 留出检查。

由于贪心路径是在训练损失上选出的，凹陷可能反映对训练提示的过拟合。因此，我们在 1,000 个留出测试提示上重新对两个端点以及每条贪心路径中损失最低的电路进行评分。全部 30 条路径仍然下探到两个端点之下，中位数为 0.16（0.03–0.60）。

![Figure 7](imgs/arxiv-2612-35760/fig07.svg)

**Figure 7**: **最终电路由近中性变异路径相连。** Qwen-2.5，IOI，0.1% 预算。每个面板显示两个最终电路之间沿最短变异路径的训练损失（EAP：从 EAP-IG 热启动出发的 AES；CEAP：从 CEAP 热启动出发；s0–s2：种子），横轴为路径完成的比例。黑色：从 $A$ 到 $B$ 的贪心顺序（每一步在 10 个候选变异中选最优）。蓝色：从 $B$ 到 $A$ 的贪心顺序，从 $A$ 一侧绘出。灰色：相同变异的五种随机排序。阴影条带标记较高端点 $\pm\epsilon$，即两个配对标准误。最后一个面板显示两个热启动之间的路径。

**Table 7**: 最终电路之间最短路径上的势垒与凹陷（训练损失）。势垒：沿路径的最高损失减去较差端点的损失。凹陷：沿路径的最低损失减去较好端点的损失，取两个贪心方向中较深者。随机：五种随机排序的势垒中位数。

| 配对 | 长度 | 势垒（贪心） |  | 凹陷 | 势垒 |
| --- | --- | --- | --- | --- | --- |
|  |  | $A\to B$ | $B\to A$ |  | （随机） |
| EAP s0 – EAP s1 | 30 | 0.000 | 0.000 | $-0.051$ | 0.240 |
| EAP s0 – EAP s2 | 34 | 0.000 | 0.000 | $-0.081$ | 0.092 |
| EAP s1 – EAP s2 | 25 | 0.003 | 0.010 | $-0.105$ | 0.331 |
| CEAP s0 – CEAP s1 | 33 | 0.000 | 0.000 | $-0.148$ | 0.223 |
| CEAP s0 – CEAP s2 | 41 | 0.021 | 0.000 | $-0.232$ | 0.471 |
| CEAP s1 – CEAP s2 | 42 | 0.000 | 0.000 | $-0.176$ | 0.513 |
| EAP s0 – CEAP s0 | 55 | 0.000 | 0.000 | $-0.486$ | 0.865 |
| EAP s0 – CEAP s1 | 54 | 0.000 | 0.000 | $-0.403$ | 0.859 |
| EAP s0 – CEAP s2 | 48 | 0.000 | 0.000 | $-0.541$ | 0.657 |
| EAP s1 – CEAP s0 | 43 | 0.041 | 0.014 | $-0.155$ | 0.394 |
| EAP s1 – CEAP s1 | 47 | 0.029 | 0.000 | $-0.199$ | 0.648 |
| EAP s1 – CEAP s2 | 37 | 0.200 | 0.000 | $-0.097$ | 0.318 |
| EAP s2 – CEAP s0 | 42 | 0.037 | 0.001 | $-0.134$ | 0.906 |
| EAP s2 – CEAP s1 | 47 | 0.009 | 0.016 | $-0.170$ | 0.757 |
| EAP s2 – CEAP s2 | 36 | 0.012 | 0.000 | $-0.098$ | 0.266 |
| EAP start – CEAP start | 30 | 0.000 | 0.000 | $-0.687$ | 0.224 |


## 来源脚注

[^fn1]: 由于不重叠的变异可交换，$b(a(S))=a(b(S))$，因此无论重放哪个变异，$\varepsilon_{ba}(S)=\varepsilon_{ab}(S)$ 都成立。
