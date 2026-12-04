---
title: "为大语言模型蒸馏模型固有的推理电路"
titleEn: "Distilling Model-Inherent Reasoning Circuit for Large Language Models"
sourceTitle: "Distilling Model-Inherent Reasoning Circuit for Large Language Models"
arxivId: "2612.03091"
authors: ["Wenshui Luo", "Jialiang Tang", "Jie Yang", "Chen Gong"]
sourceAuthor: "Wenshui Luo, Jialiang Tang, Jie Yang, Chen Gong（上海交通大学）"
affiliations: ["上海交通大学"]
publishedAt: "2026-12-02"
sourcePublishedAt: "2026-12-02"
arxivUrl: "https://arxiv.org/abs/2612.03091"
sourceUrl: "https://arxiv.org/abs/2612.03091"
topics: ["知识蒸馏", "机制可解释性", "推理电路", "电路发现", "效果对齐"]
tags: ["knowledge distillation", "mechanistic interpretability", "reasoning circuit", "EAP-IG", "edge attribution patching", "effect alignment", "LLM compression"]
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "Defuddle 抽取 arXiv HTML 全文（LaTeXML）→ baoyu-translate refined 全文完整翻译；12 个 SVG object 图形 + 1 张 PNG、44 个公式编号标签、11 张表、43 条参考文献作者-年份标签、编号脚注 URL 均已按原文补齐"
sourceFigureCount: 13
pipelineRunId: "20261204-arxiv-2612-03091"
pipelineSource: "translate/20261204-arxiv-2612-03091/works-ready/arxiv-2612-03091-translation.md"
---

> **译者注**：本文为 arXiv 预印本（2026-12-02，cs.CL）。译稿依据 arXiv HTML 全文（LaTeXML）逐节校核，章节、图号、表号、公式编号与参考文献编号均与原稿一致，可直接对照原文阅读。静态档案的两点说明：(1) 原页 12 张图以 SVG 内嵌对象呈现、另有 1 张位图为 PNG，均已本地化，图注文字保留原文；(2) 原页自身存在两处版式缺陷——表 5 与表 6 的图注与表体错位、图 8 与图 9 的图注顺序与图片顺序不一致——按「原文缺陷照原样保留、加注说明」的原则处理，未作修正。

## Abstract

知识蒸馏（Knowledge Distillation, KD）被广泛用于压缩大语言模型（Large Language Models, LLMs），做法是对齐教师模型与学生模型的输出分布。然而，仅靠输出匹配并不能显式刻画反映教师推理能力的内部计算；而直接对齐配对的 Transformer 组件的表征，又有破坏学生模型固有推理模式的风险。为克服这些局限，我们提出模型固有推理电路蒸馏（model-inherent Reasoning Circuit Distillation, RCD）。RCD 将模型固有的推理模式刻画为由 Transformer 边构成的关键电路，并借助带积分梯度的边归因修补（Edge Attribution Patching with Integrated Gradients）为每个模型分别识别各自的电路。随后，为迁移教师的推理能力，RCD 通过匹配由电路衰减所引发的 logit 变化量，来对齐这两个电路的预测效果。在理论上，我们给出了真值推理电路恢复的保证，并证明经验 RCD 损失控制了教师模型与学生的真值电路之间预测效果的总体差异。在数学推理与代码生成上的实验表明，RCD 稳定优于当前最先进的 KD 方法。

## 1 引言

参数规模与训练数据量的扩展显著提升了大语言模型（LLMs）在复杂任务上的能力 [^19]。然而，参数数量的增长使 LLM 难以部署在计算资源受限的场景中。因此，知识蒸馏（KD）[^16] 目前被广泛用于 LLM 压缩 [^22] [^29]：它把知识从大型教师模型迁移到紧凑的学生模型，同时保留教师的大部分能力。

近年来，已有若干 KD 方法被提出用于缩小教师模型与学生模型之间的能力差距 [^41] [^24] [^23]。这些方法往往尝试对齐教师模型与学生模型的输出分布或中间特征表征。例如，为在众数寻求（mode seeking）与众数覆盖（mode covering）之间取得平衡，DistiLLM-2 [^22] 以在策略（on-policy）方式，同时优化教师生成输出上的偏斜 Kullback–Leibler（SKL）散度与学生生成输出上的偏斜反向 Kullback–Leibler（SRKL）散度。此外，ABKD [^33] 通过优化 $\alpha$ - $\beta$ -散度从固定数据集中蒸馏知识，该散度是 SKL 散度与 SRKL 散度的推广。尽管这些方法有效，一个关键挑战仍在于：如何刻画承载教师推理能力的内部机制，并利用由此得到的洞见来指导其推理能力向学生模型的迁移。

因此，本文尝试用电路级推理模式 [^3] 来刻画 LLM 内部的计算。具体而言，我们发现教师模型与学生模型在预训练阶段习得了**不同的电路级推理模式**。Qwen2.5-Coder 模型系列的推理电路实例如图 1 所示，其中两个电路刻画了对代码生成任务最为关键的稀疏计算边。这里的边表示注意力模块与 MLP 块之间的有向信息流。由于两个模型深度相同，可以观察到：1.5B 参数的模型在中间层调用更多注意力头来抽取与处理输入信息，而 7B 参数的模型具有更简单的前向模式。因此，我们认为不同架构或不同容量的模型在预训练中形成了**固有不同**的推理模式（*a.k.a.* 推理电路）。此前关于机制可解释性的研究也支持这一论断 [^14] [^11]。给定这些**模型固有电路**，若像 Circuit Distillation [^32] 那样直接对齐跨模型功能对应的注意力头或 MLP 块的表征，就可能破坏学生的固有推理模式。

为保持预训练阶段习得的推理模式，我们提出模型固有推理电路蒸馏（RCD）。具体而言，RCD 通过边归因修补（EAP）为两个模型分别识别由 Transformer 边构成的关键电路。给定具体任务，EAP 计算每条边的归因分数，而包含最高分边的电路也就刻画了该模型的固有推理模式。由于对每条边单独做干预评估需要数百万次前向传播，计算上无法承受，因此采用带积分梯度的近似方法（EAP-IG [^13]）。在识别出模型固有推理电路之后，RCD 通过对齐衰减各自电路所引发的 logit 变化量，来匹配两个电路的预测效果。为捕捉推理过程中的不同转移 [^9]，我们在三种模式下分别发现电路，即 prompt-to-reasoning（提示到推理）、step-to-next-step（步到下一步）与 reasoning-to-answer（推理到答案）。这三种模式分别刻画推理如何开始、如何在步与步之间推进，以及如何产出最终答案。总体而言，RCD 通过每个模型自身的推理电路来对齐预测效果，从而缩小师生之间的容量差距。

我们的贡献总结如下：

- 我们发现不同的 LLM 在预训练中习得了**不同的推理电路**（*即* 由 Transformer 边构成的稀疏计算图）。基于这一观察，我们提出 RCD，用于对齐教师与学生的**模型固有电路**所诱发的效果。
- 在理论上，我们**首次**分析了 EAP-IG 所发现电路相对于由可信度判据定义的真值电路的近似误差。我们还推导出教师与学生的真值推理电路之间预测效果差异的上界，为 RCD 提供了理论依据。
- 在实证上，数学推理任务与代码生成任务上的大量实验表明，我们的方法优于当前最先进的知识蒸馏方法。

![](imgs/arxiv-2612-03091/qwen2.5_coder_T_and_S_reasoning_circuits.svg)

图 1：两个 Qwen2.5-Coder 模型的推理电路，各自包含代码生成任务中最重要的 80 条边。蓝色边与红色边分别表示正效果与负效果，边越粗表示重要性越高。更稀疏的 7B 电路（左图）说明其参与的中间计算比 1.5B 模型（右图）更少。

## 2 相关工作

我们简要回顾 LLM 机制可解释性与知识蒸馏方面的相关工作。

### 2.1 LLM 的机制可解释性

机制可解释性通过因果地产生模型行为的计算来解释模型行为。为发现可解释的电路 [^34]，自动电路发现（Automatic Circuit DisCovery）以贪心方式移除激活修补效应较小的边 [^8]，而边归因修补（EAP）则用一阶近似高效地为所有边打分 [^31]。EAP-IG 进一步沿反事实到干净样本的路径对梯度积分，以降低端点近似误差并恢复更可信的电路 [^13]。然而，所恢复的电路依然以模型、任务指标与干预方式为条件 [^42]，而仅凭结构重叠并不能保证功能上的可信性。这一点对蒸馏有直接含义：学生可能通过重组、压缩或丢弃内部组件来复现教师模型的行为 [^14]。因此，我们为每个模型分别发现其**模型固有电路**，并对齐它们的预测效果，而不是要求两者的结构或单个组件相互吻合。

### 2.2 知识蒸馏

传统知识蒸馏（KD）通过匹配输出分布 [^43]、中间表征 [^6] 或特征关系 [^39]，把知识从教师模型迁移到学生模型。对 LLM 而言，KD 能让小得多的模型从强教师处获得强推理能力，从 DeepSeek-R1 [^12] 蒸馏得到的模型即为一例。面向 LLM 的代表性 KD 方法包括：广义知识蒸馏（GKD）[^1]，它在自我生成的序列上训练学生；以及 DistiLLM-2 [^22]，它以在策略目标对比教师生成与学生生成的输出。这些方法改进了训练分布与散度目标，但仍通过输出概率来刻画被迁移的知识。在 logit 蒸馏之外，因果蒸馏（Causal Distillation）迁移具有因果相关性的内部信息 [^36]，而电路蒸馏（Circuit Distillation）匹配功能对应的组件并对齐它们的表征 [^32]。然而，组件对应关系在跨模型时未必成立 [^14]，而逐组件的对齐可能破坏学生的固有推理模式。

## 3 问题定义

本文研究从由 $\bm{\theta}_{\mathrm{T}}$ 参数化的大型教师模型 $\mathcal{M}_{\mathrm{T}}(\cdot;\bm{\theta}_{\mathrm{T}})$ 到由 $\bm{\theta}_{\mathrm{S}}$ 参数化的紧凑学生模型 $\mathcal{M}_{\mathrm{S}}(\cdot;\bm{\theta}_{\mathrm{S}})$ 的知识蒸馏（KD），目标是缩小两者的能力差距 [^22]。我们考虑两个逻辑密集型任务，*即* 数学推理与代码生成。为简洁起见，我们用 $M\in\{\mathrm{T},\mathrm{S}\}$ 指代任一模型。令 $\mathcal{D}=\{(x^{i},y^{i})\}_{i=1}^{N}$ 表示蒸馏数据，其中 $x^{i}$ 是第 $i$ 个样本的提示，$y^{i}=(y_{1}^{i},\ldots,y_{T_{i}}^{i})$ 是长度为 $T_{i}$ 的对应回答。我们用 $X^{i}=(x^{i},y^{i})$ 表示第 $i$ 个样本，用随机变量 $X$ 表示一般任务样本。此外，我们用 $\mathbf{E}_{M}(X)\in\mathbb{R}^{|X|\times d_{M}}$ 表示 $X$ 的输入嵌入，其中 $|X|$ 是序列长度，$d_{M}$ 是 $\mathcal{M}_{M}$ 的嵌入维度。在教师强制（teacher forcing）下，$\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 在共享词表 $\mathcal{V}$ 上的 token 级分布分别为 $p_{t}^{i}(v)=p_{\mathcal{M}_{\mathrm{T}}}(v|x^{i},y_{<t}^{i})$ 与 $q_{\bm{\theta}_{\mathrm{S}},t}^{i}(v)=p_{\mathcal{M}_{\mathrm{S}}}\!(v|x^{i},y_{<t}^{i}),\,\forall\,v\in\mathcal{V}$。

KD 的朴素方法 [^16] 最小化 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 预测分布之间的前向 Kullback–Leibler（KL）散度。其损失函数为

$$
\begin{gathered}\mathcal{L}_{\mathrm{KD}}(\bm{\theta}_{\mathrm{S}})=\frac{1}{N}\sum_{i=1}^{N}\frac{1}{T_{i}}\sum_{t=1}^{T_{i}}D_{\mathrm{KL}}\!\left(p_{t}^{i}\middle\|q_{\bm{\theta}_{\mathrm{S}},t}^{i}\right),\\
\text{where}\;D_{\mathrm{KL}}(p\|q)=\sum_{v\in\mathcal{V}}p(v)\log\frac{p(v)}{q(v)}.\end{gathered} \tag{1}
$$

实践中，KD 可以采用更先进的损失函数，例如 ABKD [^33] 提出的 $\alpha$ - $\beta$ -散度，以及 DistiLLM-2 [^22] 所采用的前向 KL 散度与反向 KL 散度的混合。

## 4 方法

现有 KD 方法主要通过匹配 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 的输出分布来迁移知识，并未显式刻画其推理背后的内部计算。有鉴于此，我们提出用模型的**电路级推理模式**（*a.k.a.* 推理电路）来刻画其推理能力——这种模式由 Transformer 组件（*e.g.* 注意力头或 MLP 块）之间的边构成。我们发现，不同架构或不同容量的模型可能通过**不同的推理电路**求解同一任务，如图 1 与附录 A 所示。此前关于机制可解释性的研究也支持这一论断 [^14] [^11]。然而，直接在这些电路之间对齐注意力头或 MLP 块的表征，可能破坏 $\mathcal{M}_{\mathrm{S}}$ 的固有推理模式并降低其性能。

为在从教师模型迁移任务相关推理能力的同时保持学生模型的固有推理模式，我们提出推理电路蒸馏（RCD）。RCD 对齐由 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 的推理电路所诱发的预测效果。具体而言，在第 4.1 节中，我们通过识别每条推理轨迹内不同转移的关键计算边，为 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ **各自独立**地发现可信电路；在第 4.2 节中，我们在信息量大的回答位置上蒸馏这些模型固有电路对预测的影响。

### 4.1 可信的模型固有推理电路发现

由于 LLM 中的计算分布在各条 Transformer 边上，我们首先为每个模型识别一个**可信的推理电路**（*即* 一组对任务相关预测有贡献的 Transformer 边）。具体而言，对 $M\in\{\mathrm{T},\mathrm{S}\}$，我们把 $\mathcal{M}_{M}$ 视为有向图 $\mathcal{G}_{M}=(\mathcal{N}_{M},\mathcal{E}_{M})$，其中 $\mathcal{N}_{M}$ 中的节点是注意力头、MLP 块等组件，$\mathcal{E}_{M}$ 中的边在节点之间传递激活。边的总数为 $E_{M}=|\mathcal{E}_{M}|$。令 $X$ 为一个任务样本，$X^{\mathrm{cf}}$ 为从给定数据集 $\mathcal{P}$ 中独立采样的反事实样本，$\mathcal{P}$ 与 $\mathcal{D}$ 不相交。我们在电路发现中使用对数似然 $\operatorname{LL}_{M}(X)={\tfrac{1}{|\mathcal{T}(X)|}\sum_{t\in\mathcal{T}(X)}\log p_{\mathcal{M}_{M}}(y_{t}\mid X_{<t})}$ 作为目标，其中 $\mathcal{T}(X)$ 表示回答 token 的下标集合。

下文我们采用带积分梯度的边归因修补（EAP-IG）[^13] 来识别给定任务的推理电路。这里的原始修补方法对边的激活施加因果干预，并把由此引起的任务预测变化归因到各条边上。对于源节点为 $u_{e}$、目标节点为 $v_{e}$ 的边 $e=(u_{e},v_{e})$ 与样本 $X$，令 $\bm{z}^{\mathrm{out}}_{M,u_{e}}(X)\in\mathbb{R}^{|X|\times d_{M}}$ 为 $e$ 的源端激活。由 EAP 定义的 $e\in\mathcal{E}_{M}$ 的归因分数为

$$
\displaystyle s_{M,e}:=
$$
 
$$
\displaystyle\mathbb{E}_{X,X^{\mathrm{cf}}}[\operatorname{LL}_{M}(X)
$$
 
$$
\displaystyle-\operatorname{LL}_{M}(X;\operatorname{do}(e\leftarrow\bm{z}^{\mathrm{out}}_{M,u_{e}}(X^{\mathrm{cf}})))], \tag{2}
$$

其中 $\operatorname{do}(\cdot)$ 表示一种干预（*a.k.a.* 修补），它把该边的激活替换为其反事实值 [^31]。由于对 LLM 中所有边逐一计算 $s_{M,e}$ 在计算上无法承受，EAP-IG 通过对两个输入嵌入做插值来近似，即对 $\alpha\!\in\![0,1]$ 取 $\mathbf{E}^{(\alpha)}_{M}(X,X^{\mathrm{cf}})=(1-\alpha)\mathbf{E}_{M}(X^{\mathrm{cf}})+\alpha\mathbf{E}_{M}(X)\in\mathbb{R}^{|X|\times d_{M}}$，然后用这一共享输入计算估计分数。给定 $n$ 对样本 $\{(X_{i},X_{i}^{\mathrm{cf}})\}_{i=1}^{n}$，并对每对样本取 $m$ 个插值点 $\{\mathbf{E}^{(j/m)}_{M}(X_{i},X_{i}^{\mathrm{cf}})\}_{j=1}^{m}$，则 $e\in\mathcal{E}_{M}$ 的估计归因为 $\widehat{s}_{M,e}$，由下式给出

$$
\!\frac{1}{nm}\!\sum_{i=1}^{n}\!\sum_{j=1}^{m}\!\left\langle\bm{d}_{M,e}(X_{i},X_{i}^{\mathrm{cf}}),\!\nabla_{\bm{z}^{\mathrm{in}}_{M,v_{e}}}\!\!\!\!\!\operatorname{LL}_{M,i}^{(j/m)}\right\rangle, \tag{3}
$$

其中 $\bm{d}_{M,e}(X,X^{\mathrm{cf}})=\bm{z}^{\mathrm{out}}_{M,u_{e}}(X)-\bm{z}^{\mathrm{out}}_{M,u_{e}}(X^{\mathrm{cf}})$ $\in\mathbb{R}^{|X|\times d_{M}}$ 是激活差，$\operatorname{LL}_{M,i}^{(\alpha)}$ 是输入嵌入为 $\mathbf{E}^{(\alpha)}_{M}(X_{i},X_{i}^{\mathrm{cf}})$ 时的对数似然，$\bm{z}^{\mathrm{in}}_{M,v_{e}}$ 是节点 $v_{e}$ 的输入。基于这些分数，我们可以选取 $|\widehat{s}_{M,e}|$ 最大的边，构造含 $K_{\mathrm{eg}}$ 条边的电路。

然而，此前的机制研究指出，信息处理的不同阶段可能依赖不同的 Transformer 组件。特别是，早期 MLP 块与注意力头主要负责丰富并传递相关信息，而较晚的归纳头（induction head）则直接促成输出 token [^9] [^10] [^34]。受这些发现启发，我们扩展上述电路发现流程，以考虑每个任务样本推理过程中的三种转移。我们把这三类转移称为**模式**，并用 $\mathcal{R}=\{\text{prompt-to-reasoning},\allowbreak\text{step-to-next-step},\allowbreak\text{reasoning-to-answer}\}$ 表示模式集合。

在模式集合 $\mathcal{R}$ 中，「prompt-to-reasoning」以提示 token 与推理 token 分别作为源片段与目标片段。沿用同一「源到目标」约定，「step-to-next-step」以一个中间推理步作为源片段、紧跟其后的下一步作为目标片段，而「reasoning-to-answer」以完整推理轨迹作为源片段、最终答案作为相应的目标片段。为识别把信息从源片段因果地传递到目标片段的边，EAP-IG 方法对每个模式**分别施加**。对给定模式，干预 $\operatorname{do}(\cdot)$ 把 $X$ 源片段各 token 处的边激活替换为 $X^{\mathrm{cf}}$ 中长度匹配片段对应的激活，而 $\operatorname{LL}_{M}(X)$ 只在目标片段的 token 上评估。这种按模式区分的归因刻画了边在**推理启动、逐步推进与答案形成**中的作用；附录 B 给出了一个实际例子加以说明。

于是，对特定模式 $r$，我们用 $s_{M,e}^{r}$ 与 $\widehat{s}_{M,e}^{r}$ 分别表示真值归因分数与经式 (3) 估计的分数。模式 $r$ 的电路 $\widehat{C}_{M}^{r}$ 随后通过选取 $\mathcal{E}_{M}$ 中 $|\widehat{s}_{M,e}^{r}|$ 最大的 $K_{\mathrm{eg}}$ 条边得到，而下文用于蒸馏的电路是所有 $r\in\mathcal{R}$ 上 $\widehat{C}_{M}^{r}$ 的并集。尽管每个模式发现的电路恰含 $K_{\mathrm{eg}}$ 条边，但这些电路之间的重叠可能因模型而异。因此，独立发现的并集电路 $\widehat{C}_{\mathrm{T}}$ 与 $\widehat{C}_{\mathrm{S}}$ 可能包含不同数量、不同类型的边。

电路发现之后，我们进一步用可信度指标 [^27] 刻画该电路相对于完整 LLM 的功能充分性。对电路 $C$，我们保留 $C$ 中的边，并把 $C$ 之外的每条边都用来自 $X^{\mathrm{cf}}$ 的激活修补，从而得到总体对数似然 $\overline{\operatorname{LL}}_{M}(C):=\mathbb{E}_{X}[\operatorname{LL}_{M}(X;C)]$。于是 $C$ 的可信度定义为

$$
\operatorname{Faith}_{M}(C)=\frac{\overline{\operatorname{LL}}_{M}(C)-\overline{\operatorname{LL}}_{M}(\varnothing)}{\overline{\operatorname{LL}}_{M}(\mathcal{E}_{M})-\overline{\operatorname{LL}}_{M}(\varnothing)}. \tag{4}
$$

因此，$C\!=\!\varnothing$ 与 $C\!=\!\mathcal{E}_{M}$ 分别对应完全修补的模型与完整模型。可信度指标随后被用来定义 LLM 的真值推理电路。

| 方法 | Qwen2-Math-7B-Instruct $\bm{\rightarrow}$ Qwen2-Math-1.5B |   |   | Qwen2.5-Math-7B-Instruct $\bm{\rightarrow}$ Qwen2.5-Math-1.5B |   |   |
|---|---|---|---|---|---|---|
|  | GSM8K | MATH | 平均 | GSM8K | MATH | 平均 |
| $\mathcal{M}_{\mathrm{T}}$ | 87.95 | 70.70 | 79.32 | 94.47 | 77.66 | 86.06 |
| $\mathcal{M}_{\mathrm{S}}$ | 31.69 | 20.48 | 26.09 | 36.69 | 31.74 | 34.21 |
| SFT | 78.17 | 45.38 | 61.77 | 80.67 | 48.14 | 64.40 |
| Naive KD (Hinton et al., 2015) | 62.98 $\pm$ 4.75 | 36.14 $\pm$ 2.33 | 49.56 $\pm$ 3.38 | 77.33 $\pm$ 2.79 | 58.02 $\pm$ 4.32 | 67.68 $\pm$ 3.50 |
| SeqKD (Kim and Rush, 2016) | 75.84 $\pm$ 0.50 | 46.07 $\pm$ 0.40 | 60.96 $\pm$ 0.06 | 84.54 $\pm$ 0.69 | 69.17 $\pm$ 0.19 | 76.85 $\pm$ 0.36 |
| ABKD (Wang et al., 2025a) | 76.57 $\pm$ 0.53 | 53.74 $\pm$ 1.07 | 65.16 $\pm$ 0.80 | 84.28 $\pm$ 0.39 | 69.51 $\pm$ 0.48 | 76.90 $\pm$ 0.06 |
| ResidualKD (On et al., 2026) | 74.68 $\pm$ 0.99 | 40.11 $\pm$ 3.25 | 57.39 $\pm$ 1.15 | 75.79 $\pm$ 0.27 | 45.31 $\pm$ 1.40 | 60.55 $\pm$ 0.64 |
| Causal Distillation (Wu et al., 2022) | 69.90 $\pm$ 0.40 | 42.30 $\pm$ 0.95 | 56.10 $\pm$ 0.67 | 82.74 $\pm$ 1.77 | 66.16 $\pm$ 1.03 | 74.45 $\pm$ 1.35 |
| Circuit Distillation (Wadhwa et al., 2025) | 57.75 $\pm$ 3.41 | 29.77 $\pm$ 3.39 | 43.76 $\pm$ 3.21 | 68.46 $\pm$ 3.07 | 50.61 $\pm$ 1.43 | 59.54 $\pm$ 2.24 |
| CSM (Kim et al., 2026) | 68.39 $\pm$ 0.65 | 43.04 $\pm$ 1.45 | 55.71 $\pm$ 1.04 | 79.91 $\pm$ 2.22 | 63.90 $\pm$ 1.34 | 71.90 $\pm$ 1.65 |
| AMiD (Shin et al., 2026) | 75.79 $\pm$ 0.23 | 54.55 $\bm{\pm}$ 0.95 | 65.17 $\pm$ 0.55 | 82.29 $\pm$ 0.76 | 68.57 $\pm$ 0.28 | 75.43 $\pm$ 0.46 |
| ULD (Boizard et al., 2025) | 78.09 $\pm$ 0.61 | 47.88 $\pm$ 0.11 | 62.98 $\pm$ 0.26 | 79.81 $\pm$ 0.50 | 52.67 $\pm$ 0.45 | 66.24 $\pm$ 0.38 |
| Naive KD + RCD | 69.14 $\pm$ 0.65 | 41.98 $\pm$ 0.37 | 55.56 $\pm$ 0.94 | 83.17 $\pm$ 0.40 | 67.80 $\pm$ 0.60 | 75.48 $\pm$ 0.48 |
| ABKD + RCD | 78.51 $\bm{\pm}$ 1.13 | 54.14 $\pm$ 0.40 | 66.32 $\bm{\pm}$ 0.36 | 84.99 $\bm{\pm}$ 0.69 | 69.52 $\bm{\pm}$ 0.44 | 77.26 $\bm{\pm}$ 0.33 |

表 1：数学推理任务上 pass@1 准确率（%）的比较。结果以三次独立试验的均值 $\pm$ 标准差报告，每列中最佳 KD 结果以粗体显示。

### 4.2 推理电路蒸馏

基于已发现的教师与学生电路，我们提出推理电路蒸馏（RCD）来对齐它们的预测效果。这一设计旨在保持 $\mathcal{M}_{\mathrm{S}}$ 在预训练中学到的固有推理模式——这对学生模型性能的提升至关重要。所提 RCD 包含三步操作：从 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 取得干净预测；衰减各模型自身的模型固有电路以度量由此引发的 logit 变化量；在选定 token 上对齐这两个变化量。具体而言，对回答位置 $t$，令 $\bm{z}_{M,t}(C;X^{i},\rho)\in\mathbb{R}^{|\mathcal{V}|}$ 表示当 $C$ 中每条边传递的激活都被缩放为 $1-\rho$ 时，$\mathcal{M}_{M}$ 在词表 $\mathcal{V}$ 上的 logit 向量。这里 $\rho\in[0,1]$ 是控制边衰减程度的超参数。已发现电路 $\widehat{C}_{M}$ 对 token 预测所造成的效果定义为

$$
\displaystyle\bm{\Delta}_{M,t}(\widehat{C}_{M};X^{i},\rho)=\bm{z}_{M,t}(\varnothing;X^{i},\rho)
$$
 
$$
\displaystyle}{\displaystyle-\bm{z}_{M,t}(\widehat{C}_{M};X^{i},\rho),\quad\forall\,M\in\{\mathrm{T},\mathrm{S}\}. \tag{5}
$$

这一联合干预刻画了衰减 $\widehat{C}_{M}$ 中所有边所造成的 logit 变化量。

接下来要确定用于效果对齐的回答位置 $t$。已有研究发现，预测熵高的回答 token 尤其具有信息量，因为它们是能把模型导向不同推理路径的关键分叉点 [^35]。因此，在这些 token 上蒸馏预测效果，即可迁移 $\mathcal{M}_{\mathrm{T}}$ 与任务相关的推理能力。据此，我们在预测熵最大的 token 上进行效果对齐。给定一个小批量 $\mathcal{B}=\{X^{i}\}_{i=1}^{|\mathcal{B}|}\subset\mathcal{D}$ 与 token 预算 $K_{H}$，我们定义第 $i$ 个样本在位置 $t$ 的熵为 $H_{t}^{i}=-\sum_{v\in\mathcal{V}}p_{t}^{i}(v)\log p_{t}^{i}(v)$。随后我们按各回答的长度比例分配该预算，$X^{i}$ 上被选中的集合记为 $\mathcal{H}^{i}$。接着，我们用下式对齐两个模型固有电路 $\widehat{C}_{\mathrm{T}}$ 与 $\widehat{C}_{\mathrm{S}}$ 的预测效果：

$$
\displaystyle\mathcal{L}_{\mathrm{RCD}}(\bm{\theta}_{\mathrm{S}};\rho)=\frac{1}{|\mathcal{B}|}\sum_{X^{i}\in\mathcal{B}}\frac{1}{|\mathcal{H}^{i}|}\sum_{t\in\mathcal{H}^{i}}
$$
 
$$
\displaystyle\left\|\operatorname{sg}\!\left(\!\bm{\Delta}_{\mathrm{T},t}(\widehat{C}_{\mathrm{T}};X^{i},\!\rho)\right)\!-\!\bm{\Delta}_{\mathrm{S},t}(\widehat{C}_{\mathrm{S}};X^{i},\!\rho)\right\|_{2}, \tag{6}
$$

其中 $\operatorname{sg}(\cdot)$ 表示停止梯度（stop-gradient）操作。在该目标中，$\mathcal{M}_{\mathrm{T}}$ 提供一个固定的目标效果，只有 $\bm{\theta}_{\mathrm{S}}$ 被优化。与直接匹配 logit [^4] 不同，RCD 通过式 (6) 对齐电路的预测效果，而不要求 Transformer 组件之间存在对应关系。

最后，RCD 可以作为辅助损失加到任意基础蒸馏目标 $\mathcal{L}_{\mathrm{base}}(\bm{\theta}_{\mathrm{S}})$ 上，例如 KL 散度与 $\alpha$ - $\beta$ -散度 [^33]，完整的训练目标为

$$
\mathcal{L}(\bm{\theta}_{\mathrm{S}})=\mathcal{L}_{\mathrm{base}}(\bm{\theta}_{\mathrm{S}})+\lambda_{\mathrm{RCD}}\mathcal{L}_{\mathrm{RCD}}(\bm{\theta}_{\mathrm{S}};\rho), \tag{7}
$$

其中 $\lambda_{\mathrm{RCD}}$ 控制电路之间效果对齐的强度。完整的算法描述见附录 B。

我们还在附录 C 中给出理论分析：其中把模型的真值电路定义为边数最少的可信电路。基于这一定义，我们证明在温和条件下，EAP-IG 能以高概率恢复真值可信电路；此外，RCD 损失控制了教师与学生的真值电路之间预测效果的总体差异。

## 附录 A 不同模型电路的比较

本节提供额外的分析与实证结果，以支持「不同架构与参数规模的模型具有不同推理电路」这一主张。我们先在同一模型族内比较不同规模模型之间的推理电路差异，做定性分析与定量分析；随后把分析扩展到多个模型族，比较电路相似度并进行跨任务检索，以检验电路是否在不同任务之间保持**模型固有**的结构。这些实验共同为「推理电路因模型而异」这一主张提供了实证支持。

#### 定性分析

我们先对 EAP-IG 发现的电路做定性分析。具体而言，沿用图 1 的可视化约定，我们在每个电路中保留绝对归因分数最大的 80 条边。在同一组模型对内，任务、电路发现流程与展示边数均保持固定。这些可视化揭示了高归因分数边在位置与连通性上的模型相关差异。如图 3–5 所示，对数学推理与代码生成两类任务，所发现的教师与学生电路包含不同的注意力连接与 MLP 连接模式。具体差异总结如下：

- 对 Qwen2-Math 系列（图 3），7B 模型强调从输入到早期层注意力头的直接路径，而 1.5B 模型还使用早期层的 MLP 模块，以及从后期层注意力头通往输出层的通路。
- 对 Qwen2.5-Math 系列（图 4），尽管两个模型都是 28 层，7B 模型依赖连接中间 MLP 模块与后期 MLP 模块的边，而 1.5B 模型利用的「后期层注意力头 → 输出层」边比其 7B 对应模型更多。
- 对 DeepSeek-Coder 系列（图 5），6.7B 电路包含从早期 MLP 块到后续注意力头的显著连接，而 1.3B 电路在更晚的深度上呈现类似的分支模式，但下游连接不同。

图 4 中深度相同的两个 Qwen2.5-Math 模型之间仍存在这些差异，说明这些差别不能仅归因于网络深度。与图 1 一起，这些结果支持「推理电路是模型固有的」这一主张。这一发现也促使我们不去照搬 Circuit Distillation [^32] 那样要求跨模型的注意力头与 MLP 块之间存在功能对应，而是直接对齐所发现电路的预测效果。

![](imgs/arxiv-2612-03091/qwen2_math_T_and_S_reasoning_circuits.svg)

图 3：Qwen2-Math-7B-Instruct 与 Qwen2-Math-1.5B 的推理电路，各自包含 EAP-IG 归因分数绝对值最大的 80 条边。蓝色边与红色边分别表示正归因分数与负归因分数，边越粗表示归因幅度越大。本图中，7B 模型把更多关键边集中在「输入 → 早期注意力头」的直接路径上，而 1.5B 模型把关键边分布在早期注意力与 MLP 路径，以及后期注意力到输出的连接上。

![](imgs/arxiv-2612-03091/qwen2.5_math_T_and_S_reasoning_circuits.svg)

图 4：Qwen2.5-Math-7B-Instruct 与 Qwen2.5-Math-1.5B 的推理电路。蓝色边与红色边分别表示正归因分数与负归因分数，边越粗表示归因幅度越大。尽管两个模型都含 28 个 Transformer 层，其关键边差异显著：7B 模型更多依赖中间层与后期层的 MLP 链，而 1.5B 模型让更多边从后期注意力头直接通向输出。

![](imgs/arxiv-2612-03091/deepseek_coder_T_and_S_reasoning_circuits.svg)

图 5：DeepSeek-Coder-6.7B-Instruct 与 DeepSeek-Coder-1.3B 的推理电路。蓝色边与红色边分别表示正归因分数与负归因分数，边越粗表示归因幅度越大。本图中，显著的「MLP → 注意力」连接在 6.7B 电路里起源于早期 MLP 块，在 1.3B 电路里则起源于较晚的 MLP 块。共享的分支模式与不同的下游连接，同时体现了所发现电路中的**共同结构**与**模型相关变异**。

#### 定量分析

我们另做定量分析，考察跨模型规模的结构重叠，并以各模型内部电路发现的波动性作为参照。我们用 Jaccard 分数 $J(A,B)=|A\cap B|/|A\cup B|$ 量化重叠，其中 $A$ 与 $B$ 是两个电路的边集合。对给定任务上的每组模型对，我们使用相同的 200 个样本与五次积分步。对每个模型，我们在每个模式下选取绝对归因分数最大的 80 条边，取并集作为其任务相关电路。**精确边比较**（exact-edge）保留全部层、模块、注意力头与 Q/K/V 坐标；**头不变比较**（head-invariant）则去掉 head 下标，并把源、汇与 Q/K/V 类型都相同的重复连接合并。两种比较所用的映射在下文「电路比较的数学定义」一段中给出。

表 6 报告精确边比较与头不变比较的平均 Jaccard 分数分别为 0.198 与 0.378。去掉 head 下标后重叠升高，说明存在共享的层级结构；但重叠仍明显低于 1。这些实证结果表明，教师与学生在推理电路上仍有相当大的差异。

> **译者注**：原页此处引用的「表 6」在 HTML 版里被排在表 5 之后，而其数据（0.198 / 0.378）正是紧随其后的那张「Model Pair | Exact | Head-Invariant」表；「表 5：同一任务上的跨尺度 Jaccard 重叠」的图注则贴在该表上方。这处图注与表体的错位来自 arXiv HTML 版本身，译文按原样保留，不改动编号。

进一步地，我们检验所观察到的电路差异能否仅用采样随机性解释。具体而言，我们对每个 Qwen2.5-Math 模型在十个含 200 个样本的自助采样样本上重复电路发现，并在每个模式下按绝对归因分数选出前 300 条边得到推理电路。在 $\binom{10}{2}=45$ 个重复对上，7B 的**模型内**精确边 Jaccard 分数均值为 $0.834\pm 0.028$，1.5B 为 $0.740\pm 0.039$。作为对照，用同一发现流程在原始样本上得到的**跨模型**精确边与头不变分数分别为 0.180 与 0.394。因此，模型内的精确边重叠显著高于跨模型的精确边重叠。这说明采样波动本身不太可能解释所观察到的教师与学生电路之间的差异。

| Model Pair | Exact | Head-Invariant |
| --- | --- | --- |
| Qwen2.5-Math | 0.163 | 0.333 |
| Qwen2-Math | 0.251 | 0.422 |
| Qwen2.5-Coder | 0.209 | 0.444 |
| Qwen2-IF | 0.168 | 0.311 |
| Average | 0.198 | 0.378 |

表 5：同一任务上的跨尺度 Jaccard 重叠。

| Comparison | Exact | Normalized |
| --- | --- | --- |
| Same model | 0.342 | 0.357 |
| Different models | 0.071 | 0.082 |

表 6：同一模型内与跨模型的电路重叠。

#### 跨架构分析

我们把比较扩展到四个模型族的十一个模型，参数规模从 70M 到 12B，即 Gemma-3-1B-pt、Gemma-3-4B-pt 与 Gemma-3-12B-pt；Qwen3-0.6B-Base、Qwen3-1.7B、Qwen3-4B 与 Qwen3-8B；Pythia-70M-deduped、Pythia-410M-deduped 与 Pythia-1B-deduped；以及 Phi-2（2.7B）。所考虑的任务是数学推理、代码生成与指令遵循。我们的框架区分第 4.1 节引入的三种模式，即 prompt-to-reasoning、step-to-next-step 与 reasoning-to-answer。对每个模型与任务，我们用每个模式 200 个样本、五次积分步，通过 EAP-IG 方法做电路发现。此外，我们按式 (3) 的绝对归因分数对各模式的前 80 条边排序并取并集，作为每个模型在每个任务上发现的推理电路。

在表 6 中，「Same model」报告同一模型内不同任务之间 33 次比较的平均重叠。「Different models」报告不同模型之间 495 次比较的平均重叠，其中含 165 次同任务比较与 330 次跨任务比较。归一化比较按表征相似度匹配注意力头、按相对深度对 MLP 块分组，详见下文「基于表征的归一化」一段。平均而言，无论采用精确边比较还是归一化比较，**同一模型不同任务**之间的电路重叠都高于**不同模型**之间的电路重叠。

在不同任务上发现的电路仍保留了足够的模型固有结构，足以识别出产生它的模型。为检验这一点，我们进行**跨任务检索**：把一个任务上的电路与另一个任务上全部十一个模型的电路比较，选 Jaccard 相似度最高的模型。只有当真实模型的排名严格高于所有其他候选时，该次检索才算正确；并列计为失败。精确边与归一化检索的准确率分别为 92.4%（61/66）与 97.0%（64/66），随机基线为 9.1%（1/11）。图 6 给出了在数学推理任务上，规模相近的 Gemma-3-1B 与 Pythia-1B 模型中注意力连接与 MLP 连接的互补可视化。

综上，这些结果支持「不同模型具有不同推理电路」这一结论。这也促使我们提出模型固有推理电路蒸馏（RCD），通过对齐推理电路的预测效果来实现有效的 KD。

#### 电路比较的数学定义

令 $a_{\ell,h}$ 表示第 $\ell$ 层中第 $h$ 个注意力头，$m_{\ell}$ 表示该层的 MLP，层下标从零开始。精确比较与头不变比较的节点映射为

$$
\displaystyle\phi^{\mathrm{ex}}(a_{\ell,h})=(\mathrm{attn},\ell,h),\quad\phi^{\mathrm{hi}}(a_{\ell,h})=(\mathrm{attn},\ell),
$$
$$
\displaystyle\phi^{\mathrm{ex}}(m_{\ell})=(\mathrm{mlp},\ell),\quad\phi^{\mathrm{hi}}(m_{\ell})=(\mathrm{mlp},\ell). \tag{8}
$$

两种映射都保留各自不同的输入节点与输出节点。对边 $e=(u_{e},v_{e})$，令 $q_{e}\in\{\mathrm{Q},\mathrm{K},\mathrm{V},\varnothing\}$ 标识目的节点 $v_{e}$ 的类型，其中 $\varnothing$ 用于指向 MLP 块或输出节点的边。给定节点映射 $\phi$，我们把两个电路 $C_{A}$ 与 $C_{B}$ 之间的 Jaccard 相似度记为 $J_{\phi}(C_{A},C_{B})$，由下式给出

$$
J_{\phi}(C_{A},C_{B})=\frac{|\Phi_{\phi}(C_{A})\cap\Phi_{\phi}(C_{B})|}{|\Phi_{\phi}(C_{A})\cup\Phi_{\phi}(C_{B})|}, \tag{9}
$$

其中 $\Phi_{\phi}(C)=\{(\phi(u_{e}),\phi(v_{e}),q_{e}):e\in C\}$。按此定义，精确重叠（使用映射 $\phi^{\mathrm{ex}}$）度量的是架构坐标上的一致性，而头不变重叠（使用映射 $\phi^{\mathrm{hi}}$）度量的是层级拓扑上的一致性，并不建立功能意义上的 head 对应。

#### 基于表征的归一化

对每组模型对 $(A,B)$，我们从所有模型共享的 $n_{\mathrm{cal}}=200$ 个数学推理样本这一固定集合中确定 head 对应关系。一旦两个模型的注意力头匹配完成，我们就用这一固定匹配在所有任务上比较它们的电路。对 $M\in\{A,B\}$ 与一个 head $u=a_{\ell,h}$，令 $R_{M,u}\in\mathbb{R}^{n_{\mathrm{cal}}\times d^{\mathrm{head}}_{M}}$ 保存其在注意力输出投影之前的输出表征，其中 $d^{\mathrm{head}}_{M}$ 是 head 维度。每一行是一个校准样本在各文本 token 位置上的 head 输出均值，排除 padding 与起始特殊 token。不同模型中行下标相同的行对应同一个校准样本。我们用线性中心化核对齐（CKA）比较特征维度可能不同的 head，相似度 $S(u,v)$ 由下式给出

$$
S(u,v)=\frac{\langle G_{A,u},G_{B,v}\rangle_{F}}{\|G_{A,u}\|_{F}\|G_{B,v}\|_{F}}, \tag{10}
$$

其中 $G_{M,u}=HR_{M,u}R_{M,u}^{\top}H$，$H=I-\frac{\bm{1}\bm{1}^{\top}}{n_{\mathrm{cal}}}$。这里 $I$ 是 $n_{\mathrm{cal}}\times n_{\mathrm{cal}}$ 单位矩阵，$\bm{1}$ 是全 1 向量，$\langle\cdot,\cdot\rangle_{F}$ 是 Frobenius 内积。

令 $U_{0}$ 与 $V_{0}$ 分别包含模型 $A$ 与模型 $B$ 的全部注意力头。接着，我们通过 $(u_{k},v_{k})\in\operatorname*{arg\,max}_{u\in U_{k-1},\,v\in V_{k-1}}S(u,v)$ 贪心地选出剩余最相似的一对 $(u_{k},v_{k})$，并移除这两个 head，得到 $U_{k}=U_{k-1}\setminus\{u_{k}\}$ 与 $V_{k}=V_{k-1}\setminus\{v_{k}\}$。该过程对 $k$ 从 1 执行到 $\min\{|U_{0}|,|V_{0}|\}$。最终我们得到模型 $A$ 与模型 $B$ 两个 head 集合元素之间的一一匹配。

对模型对 $(A,B)$，我们给第 $k$ 个匹配对中的两个 head 赋予共同标签 $(\mathrm{attn},k)$。未匹配的 head 保留其模型专属标签，因此涉及它的边不计入两模型之间的共享边。此外，MLP 模块按相对深度映射：对含 $L_{M}$ 层的模型使用 $b_{M}(\ell)=\lfloor 8\ell/L_{M}\rfloor$。最终，映射函数定义为

$$
\displaystyle\phi_{M}^{A,B}(w)=
$$
 
$$
\displaystyle\left\{\begin{array}[]{@{}l@{}}(\mathrm{attn},k),\quad w=u_{k}\text{ in }A\text{ or }w=v_{k}\text{ in }B,\\
(\mathrm{unmatched},M,\ell,h),w=a_{\ell,h}\text{ is unmatched},\\
(\mathrm{mlp},b_{M}(\ell)),\quad w=m_{\ell},\\
w,\quad w\in\{\mathrm{input},\mathrm{output}\}.\end{array}\right. \tag{11}
$$

按此定义，两个给定模型的 Jaccard 重叠为 $J(\Phi_{\phi_{A}^{A,B}}(C_{A}),\Phi_{\phi_{B}^{A,B}}(C_{B}))$。当我们比较同一模型的两个任务时，每个注意力头与自身匹配，而 MLP 块仍按相对深度分组。这些映射对每组模型对分别定义，且独立于被比较的电路边而固定。

![(a) Gemma-3-1B-pt](imgs/arxiv-2612-03091/gemma3_1b_math_union_top80.svg)

![(b) Pythia-1B-deduped](imgs/arxiv-2612-03091/pythia_1b_math_union_top80.svg)

图 6：两个参数规模相近但架构不同的模型在数学推理任务上的任务相关推理电路。每个紧凑电路聚合了各模式前 80 条边的并集。两图中，蓝线与红线分别表示正归因分数与负归因分数，线宽表示聚合后的归因幅度。此外，蓝色圆圈表示注意力模块，紫色圆圈表示 MLP 模块。可以观察到，Gemma-3-1B-pt 模型在其推理电路中利用了比 Pythia-1B-deduped 模型更多的 MLP 头。

## 5 实验

本节我们在数学推理与代码生成任务上评估所提方法，并给出消融研究与进一步分析。

### 5.1 与现有 KD 方法的比较

**实验设置。** 沿用 DistiLLM-2 [^22] 的实验设置，对数学推理，我们从 MetaMathQA [^40] 数据集中随机选取 5 万条查询–回答对进行蒸馏。我们分别采用 Qwen2-Math-7B-Instruct 与 Qwen2.5-Math-7B-Instruct 作为教师模型，Qwen2-Math-1.5B 与 Qwen2.5-Math-1.5B [^38] 作为学生模型。对代码生成，我们从 WizardCoder 语料 [^26] 构造训练数据，该语料由 Evol-Instruct 方法 [^37] 生成。我们分别采用 Qwen2.5-Coder-7B-Instruct 与 DeepSeek-Coder-6.7B-Instruct 作为教师模型，Qwen2.5-Coder-1.5B 与 DeepSeek-Coder-1.3B [^18] 作为学生模型。关于数据集、训练配置与评测流程的更多细节见附录 D。对所提 RCD 方法，我们采用式 (1) 定义的 Naive KD 损失函数与 ABKD 损失函数 [^33] 作为基础损失函数。

| 方法 | Qwen2.5-Coder-7B-Instruct $\rightarrow$ Qwen2.5-Coder-1.5B |   |   |   |   |
|---|---|---|---|---|---|
|  | HumanEval | HumanEval+ | MBPP | MBPP+ | 平均 |
| $\mathcal{M}_{\mathrm{T}}$ | 91.46 | 84.15 | 82.28 | 71.16 | 82.26 |
| $\mathcal{M}_{\mathrm{S}}$ | 40.85 | 33.54 | 71.43 | 60.05 | 51.47 |
| SFT | 54.88 | 48.17 | 75.93 | 61.38 | 60.09 |
| Naive KD (Hinton et al., 2015) | 53.66 $\pm$ 3.17 | 45.93 $\pm$ 2.88 | 75.04 $\pm$ 0.77 | 63.05 $\pm$ 0.16 | 59.42 $\pm$ 1.28 |
| SeqKD (Kim and Rush, 2016) | 54.68 $\pm$ 0.70 | 47.76 $\pm$ 1.27 | 73.10 $\pm$ 1.25 | 60.40 $\pm$ 1.36 | 58.99 $\pm$ 1.09 |
| ABKD (Wang et al., 2025a) | 53.46 $\pm$ 1.27 | 45.73 $\pm$ 1.22 | 74.07 $\pm$ 0.53 | 62.87 $\pm$ 0.40 | 59.03 $\pm$ 0.48 |
| ResidualKD (On et al., 2026) | 46.75 $\pm$ 1.86 | 39.43 $\pm$ 1.86 | 68.25 $\pm$ 1.06 | 55.64 $\pm$ 1.25 | 52.52 $\pm$ 1.11 |
| Causal Distillation (Wu et al., 2022) | 56.51 $\pm$ 1.27 | 49.19 $\bm{\pm}$ 1.27 | 74.07 $\pm$ 0.00 | 62.34 $\pm$ 0.55 | 60.53 $\pm$ 0.75 |
| Circuit Distillation (Wadhwa et al., 2025) | 38.01 $\pm$ 1.41 | 33.33 $\pm$ 0.93 | 61.38 $\pm$ 2.68 | 50.79 $\pm$ 2.52 | 45.88 $\pm$ 1.78 |
| CSM (Kim et al., 2026) | 52.85 $\pm$ 3.07 | 45.53 $\pm$ 3.92 | 74.69 $\pm$ 0.81 | 63.32 $\pm$ 0.85 | 59.10 $\pm$ 1.93 |
| AMiD (Shin et al., 2026) | 53.25 $\pm$ 2.31 | 45.32 $\pm$ 1.27 | 73.63 $\pm$ 0.76 | 62.61 $\pm$ 0.31 | 58.71 $\pm$ 0.90 |
| ULD (Boizard et al., 2025) | 51.83 $\pm$ 2.66 | 44.51 $\pm$ 2.80 | 73.46 $\pm$ 1.25 | 61.82 $\pm$ 1.88 | 57.90 $\pm$ 1.97 |
| Naive KD + RCD | 56.71 $\bm{\pm}$ 0.86 | 48.14 $\pm$ 2.59 | 75.40 $\bm{\pm}$ 0.56 | 63.10 $\bm{\pm}$ 0.19 | 60.84 $\bm{\pm}$ 0.96 |
| ABKD + RCD | 54.57 $\pm$ 1.29 | 47.26 $\pm$ 0.43 | 73.02 $\pm$ 0.37 | 62.43 $\pm$ 0.05 | 59.32 $\pm$ 0.52 |
| 方法 | DeepSeek-Coder-6.7B-Instruct $\rightarrow$ DeepSeek-Coder-1.3B |  |  |  |  |
|  | HumanEval | HumanEval+ | MBPP | MBPP+ | 平均 |
| $\mathcal{M}_{\mathrm{T}}$ | 71.34 | 62.20 | 77.78 | 67.46 | 69.69 |
| $\mathcal{M}_{\mathrm{S}}$ | 32.93 | 26.83 | 57.41 | 48.15 | 41.33 |
| SFT | 39.63 | 35.98 | 63.76 | 50.79 | 47.54 |
| Naive KD (Hinton et al., 2015) | 35.57 $\pm$ 0.35 | 31.10 $\pm$ 0.00 | 61.02 $\pm$ 0.15 | 50.00 $\pm$ 0.70 | 44.42 $\pm$ 0.14 |
| SeqKD (Kim and Rush, 2016) | 33.74 $\pm$ 1.27 | 28.46 $\pm$ 2.14 | 60.67 $\pm$ 0.40 | 49.65 $\pm$ 0.85 | 43.13 $\pm$ 0.91 |
| ABKD (Wang et al., 2025a) | 37.40 $\pm$ 1.27 | 32.32 $\pm$ 0.61 | 62.17 $\pm$ 1.06 | 50.97 $\pm$ 1.55 | 45.71 $\pm$ 1.05 |
| ResidualKD (On et al., 2026) | 36.39 $\pm$ 1.41 | 32.93 $\bm{\pm}$ 1.22 | 61.46 $\pm$ 1.33 | 49.73 $\pm$ 1.15 | 45.13 $\pm$ 0.82 |
| Causal Distillation (Wu et al., 2022) | 35.78 $\pm$ 1.27 | 31.51 $\pm$ 1.27 | 61.38 $\pm$ 0.80 | 50.62 $\pm$ 0.80 | 44.82 $\pm$ 0.84 |
| Circuit Distillation (Wadhwa et al., 2025) | 27.13 $\pm$ 1.06 | 23.63 $\pm$ 1.04 | 15.81 $\pm$ 2.92 | 13.62 $\pm$ 2.35 | 20.05 $\pm$ 1.20 |
| CSM (Kim et al., 2026) | 35.98 $\pm$ 0.61 | 30.90 $\pm$ 0.35 | 61.20 $\pm$ 1.22 | 50.26 $\pm$ 1.59 | 44.58 $\pm$ 0.61 |
| AMiD (Shin et al., 2026) | 36.39 $\pm$ 0.35 | 31.10 $\pm$ 0.61 | 63.23 $\pm$ 1.47 | 51.68 $\pm$ 1.98 | 45.59 $\pm$ 1.03 |
| ULD (Boizard et al., 2025) | 36.39 $\pm$ 0.35 | 32.32 $\pm$ 0.61 | 62.88 $\pm$ 0.31 | 51.41 $\pm$ 0.31 | 45.75 $\pm$ 0.11 |
| Naive KD + RCD | 35.98 $\pm$ 0.93 | 30.49 $\pm$ 0.70 | 61.90 $\pm$ 0.79 | 49.74 $\pm$ 0.40 | 44.53 $\pm$ 0.37 |
| ABKD + RCD | 39.63 $\bm{\pm}$ 0.67 | 32.93 $\bm{\pm}$ 0.46 | 63.76 $\bm{\pm}$ 0.65 | 52.12 $\bm{\pm}$ 0.55 | 47.11 $\bm{\pm}$ 0.57 |

表 2：代码生成任务上 pass@1 准确率（%）的比较。结果以三次独立试验的均值 $\pm$ 标准差报告，每列中最佳 KD 结果以粗体显示。

**基线方法。** 我们把 RCD 与有代表性的 KD 方法比较。具体而言，基于监督的基线方法包括监督微调（SFT）、朴素 KD [^16] 与序列级知识蒸馏（SeqKD）[^21]，它们分别从真值回答、$\mathcal{M}_{\mathrm{T}}$ 固定的 token 级分布，以及 $\mathcal{M}_{\mathrm{T}}$ 生成的序列中学习。基于输出分布的 KD 方法包括 $\alpha$ - $\beta$ 散度（ABKD）[^33]、具体分数匹配（CSM）[^20]、$\alpha$ -混合辅助分布（AMiD）[^30] 与通用 logit 蒸馏（ULD）[^4]。我们进一步比较 ResidualKD [^29]（学习 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 之间的残差表征）、因果蒸馏 [^36]（通过互换干预对齐内部表征）以及电路蒸馏 [^32]（对齐功能对应的 Transformer 组件）。

表 1 与表 2 的结果表明 RCD 在各项任务与各模型族上性能均优。对数学推理任务，Naive KD + RCD 在 Qwen2-Math 与 Qwen2.5-Math 上分别把 Naive KD 的平均准确率提高 6.00% 与 7.80%。此外，ABKD + RCD 在各类 KD 方法中取得最高的平均准确率：其平均准确率分别超出因果蒸馏 10.22% 与 2.81%，超出电路蒸馏 22.56% 与 17.72%。这说明当教师与学生依赖不同推理电路时，强行要求配对 Transformer 组件之间的表征对齐会限制学生性能的提升。对代码生成，Naive KD + RCD 与 ABKD + RCD 分别在 Qwen2.5-Coder 与 DeepSeek-Coder 上取得最高的平均准确率 60.84% 与 47.11%。总体而言，这些结果表明基于机制可解释性的 KD 是一个有前景的方向。

![(a) 可信度](imgs/arxiv-2612-03091/ablation_faithfulness.svg)

![(b) 稳定性](imgs/arxiv-2612-03091/ablation_stability.svg)

![(c) 特异性](imgs/arxiv-2612-03091/ablation_specificity.svg)

图 2：Qwen2.5-Math 模型系列上所发现推理电路的分析。(a) 可信度按式 (4) 计算；(b) 稳定性用十次独立运行之间的两两 Jaccard 相似度度量；(c) 特异性通过比较衰减所发现电路或随机选取的边之后的准确率来评估。

### 5.2 额外的消融研究

**所发现电路的分析。** 我们分析 Qwen2.5-Math 系列上所发现电路的可信度、稳定性与特异性，实证结果见图 2。具体而言，可信度按式 (4) 计算，它刻画的是保留一定比例的、估计归因分数 $\widehat{s}_{M,e}$ 最大的边所构造的电路的任务性能。稳定性用电路发现流程十次独立运行之间的 Jaccard 相似度（即两个电路 $C_{1}$ 与 $C_{2}$ 的 $|C_{1}\cap C_{2}|/|C_{1}\cup C_{2}|$）评估；特异性则通过把所发现电路的任务性能与一个规模匹配、含随机选取 Transformer 边的电路相比较来评估。图 2(a) 显示，保留按 $\widehat{s}_{M,e}$ 排序的前 25% 的边，即可保持 Qwen2.5-Math-1.5B 任务能力的 70%。这一发现与此前的多任务评测一致：EAP-IG 能够在多种能力上识别出可信电路 [^13] [^28]。此外，图 2(b) 显示电路估计在独立运行之间的波动很小，这提供了可信度本身无法建立的统计可靠性证据 [^27]。最后，图 2(c) 显示衰减所发现电路造成的预测准确率下降远大于衰减一个规模匹配、含随机选取边的电路，这证实所发现电路对 LLM 中的准确 token 预测不可或缺。

**缓解容量差距的表现。** 我们把四个 Qwen3 教师（1.7B、4B、8B 与 14B）蒸馏到一个 Qwen3-0.6B-Base 学生上，任务为数学推理。实验结果见表 3，显示 RCD 在更大的教师模型上取得更强的性能。

|   | Qwen3 教师规模 |   |   |   |
|---|---|---|---|---|
| 方法 | 1.7B | 4B | 8B | 14B |
| $\mathcal{M}_{\mathrm{T}}$ | 72.35 | 81.15 | 81.30 | 83.71 |
| Naive KD | 46.03 | 47.63 | 46.87 | 49.32 |
| Naive KD + RCD | 47.00 | 50.91 | 51.28 | 51.90 |
| $\Delta$（百分点） | $+0.97$ | $+3.28$ | $+4.41$ | $+2.58$ |

表 3：Qwen3-0.6B-Base 在不同教师模型下的性能。最后一行给出 RCD 相对 Naive KD 的提升。

**关于电路、迁移模式与 token 选择策略的消融。** 为评估方法中各组件的贡献，我们在表 4 中给出消融结果。表中 (a) 把所发现电路替换为随机电路，其结果反映了所发现电路在蒸馏中的特异性，也说明性能提升不能简单归因于两个模型的扰动一致性。(b) 表明在随机选取的 token 位置上蒸馏，准确率低于在高熵 token 位置上蒸馏，这说明高熵 token 是通往多样推理路径的关键分叉点 [^35]。此外，(c)–(e) 三个变体表明，仅使用单一模式所发现的电路无法达到 (f) 中完整设计的性能。因此，RCD 采用的各组件对任务性能的提升都很重要。

|  | 消融项 | Pass@1 准确率（%） |
| --- | --- | --- |
| (a) | 随机电路 | 72.46 |
| (b) | 随机 token 选择策略 | 73.73 |
| (c) | 仅用 prompt-to-reasoning 模式 | 68.35 |
| (d) | 仅用 step-to-next-step 模式 | 69.72 |
| (e) | 仅用 reasoning-to-answer 模式 | 70.51 |
| (f) | RCD（本文方法） | 75.26 |

表 4：Qwen2.5-Math 系列上的消融结果，在 GSM8K 与 MATH 上取平均。各「仅用」变体只使用某个特定模式的前 500 条边。

关于理论结果验证、参数敏感性分析、RCD 的电路保持性质，以及 RCD 与 DistiLLM-2 [^22]（同时使用训练数据与学生生成数据的代表性方法）之间比较的额外实验，见附录 E。相应实验结果表明，RCD 的总体性能优于 DistiLLM-2，且我们的 RCD 能有效保持预训练中习得的模型固有推理电路。此外，我们给出了所有方法在性能–运行时权衡上的分析，显示 RCD 在取得最佳性能的同时只带来适中的计算开销。

## 6 结论

本文研究 LLM 的知识蒸馏，即把教师模型的推理能力迁移到学生模型。我们用推理电路刻画反映推理能力的内部计算。为在保持学生固有推理模式的同时引导能力迁移，我们提出模型固有推理电路蒸馏（RCD）。RCD 通过 EAP-IG 为教师与学生各自独立地发现可信电路，再通过对齐由电路衰减所引发的 logit 变化量来对齐它们的预测效果。我们从理论上证明，在温和条件下，定义在真值可信电路上的效果差异会随所提 RCD 损失的减小而消失。实验结果也表明，RCD 在数学推理与代码生成两方面都优于有代表性的 KD 方法。

## 参考文献

## 附录 B 推理电路蒸馏的算法描述

算法 1 总结了第 4.2 节所介绍的推理电路蒸馏（RCD）的完整流程。

**算法 1 推理电路蒸馏（RCD）**

　**输入：** 教师模型 $\mathcal{M}_{\mathrm{T}}$ 与预训练学生模型 $\mathcal{M}_{\mathrm{S}}$；训练数据集 $\mathcal{D}=\{(x^{i},y^{i})\}_{i=1}^{N}$，其中 $X^{i}=(x^{i},y^{i})$；用于电路发现的数据集 $\mathcal{P}$；模式集合 $\mathcal{R}$；基础损失 $\mathcal{L}_{\mathrm{base}}$。

　**超参数：** 发现样本对数 $n$；插值点数 $m$；每个模式选中的边数 $K_{\mathrm{eg}}$；批级 token 预算 $K_{H}$；衰减幅度 $\rho$；RCD 损失函数的系数 $\lambda_{\mathrm{RCD}}$；训练轮数 $E_{\mathrm{tr}}$。

　**for** $M\in\{\mathrm{T},\mathrm{S}$ **do**

　　**for** 每个模式 $r\in\mathcal{R}$ **do**

　　　按模式 $r$ 的源片段与目标片段，从 $\mathcal{P}$ 构造 $n$ 对 $(X,X^{cf})$；

　　　对每条 $e\in\mathcal{E}_{M}$，用式 (3) 计算估计归因分数 $\widehat{s}_{M,e}^{r}$；

　　　得到电路 $\widehat{C}_{M}^{r}\leftarrow\operatorname*{arg\,max}_{C\subseteq\mathcal{E}_{M},\,|C|=K_{\mathrm{eg}}}\sum_{e\in C}|\widehat{s}_{M,e}^{r}|$；

　　**end for**

　　得到并集电路 $\widehat{C}_{M}\leftarrow\bigcup_{r\in\mathcal{R}}\widehat{C}_{M}^{r}$；

　**end for**

　冻结教师参数，并在蒸馏过程中保持边集合 $\widehat{C}_{\mathrm{T}}$ 与 $\widehat{C}_{\mathrm{S}}$ 固定；

　**for** $q=1,\ldots,E_{\mathrm{tr}}$ **do**

　　**for** 每个小批量 $\mathcal{B}\subset\mathcal{D}$ **do**

　　　计算 logit $\bm{z}_{M,t}(\varnothing;X^{i},\rho)$，$\forall\,X^{i}\in\mathcal{B}$，$M\in\{\mathrm{T},\mathrm{S}\}$；

　　　计算预测熵 $H_{t}^{i}\leftarrow-\sum_{v\in\mathcal{V}}p_{t}^{i}(v)\log p_{t}^{i}(v)$，其中 $p_{t}^{i}(v)$ 是 $\mathcal{M}_{\mathrm{T}}$ 的预测概率；

　　　选择 token 分配 $k_{i}\propto|\mathcal{T}(X^{i})|$，满足 $\sum_{X^{i}\in\mathcal{B}}k_{i}=\min\{K_{H},\sum_{X^{i}\in\mathcal{B}}|\mathcal{T}(X^{i})|\}$；

　　　选定位置 $\mathcal{H}^{i}\leftarrow\operatorname*{arg\,max}_{\mathcal{H}\subseteq\mathcal{T}(X^{i}),\,|\mathcal{H}|=k_{i}}\sum_{t\in\mathcal{H}}H_{t}^{i}$，$\forall\,X^{i}\in\mathcal{B}$；

　　　对每条 $e\in\widehat{C}_{M}$ 施加干预 $\operatorname{do}\!\left(e\leftarrow(1-\rho)\bm{z}^{\mathrm{out}}_{M,u_{e}}(X^{i})\right)$，并计算 logit $\bm{z}_{M,t}(\widehat{C}_{M};X^{i},\rho)$，$\forall\,M\in\{\mathrm{T},\mathrm{S}\}$；

　　　用式 (5) 计算电路效果 $\bm{\Delta}_{M,t}(\widehat{C}_{M};X^{i},\rho)$，$\forall\,t\in\mathcal{H}^{i}$，$M\in\{\mathrm{T},\mathrm{S}\}$；

　　　用式 (6) 在 $\mathcal{B}$ 上计算 RCD 损失 $\mathcal{L}_{\mathrm{RCD}}$；

　　　总损失 $\mathcal{L}\leftarrow\mathcal{L}_{\mathrm{base}}(\bm{\theta}_{\mathrm{S}})+\lambda_{\mathrm{RCD}}\mathcal{L}_{\mathrm{RCD}}$；

　　　用 AdamW 优化器最小化 $\mathcal{L}$ 以更新 $\bm{\theta}_{\mathrm{S}}$；

　　**end for**

　**end for**

　**输出：** 蒸馏后的学生模型 $\mathcal{M}_{\mathrm{S}}$。

#### 一个按模式发现电路的例子

对数学推理与代码生成，我们的框架定义同一组三个模式（见第 4.1 节）：prompt-to-reasoning、step-to-next-step 与 reasoning-to-answer。我们用一个简单的数学推理例子说明它们。为此，我们先把干净样本写作 $X=(x,y)=(x,h_{1},h_{2},a)$，其中 $x$ 是提示，$h_{1}$ 与 $h_{2}$ 是相邻的两个推理步，$a$ 是最终答案。令 $X^{\mathrm{cf}}=(x^{\mathrm{cf}},h_{1}^{\mathrm{cf}},h_{2}^{\mathrm{cf}},a^{\mathrm{cf}})$ 为从发现数据集 $\mathcal{P}$ 中独立采样、用于提供反事实激活的样本。下面这对示例使源片段与目标片段具体化。

| 片段 | 干净样本 $X$ | 反事实样本 $X^{\mathrm{cf}}$ |
| --- | --- | --- |
| 提示 | Mia has 3 packs of stickers, with 4 stickers in each pack. She gives away 5 stickers. How many stickers does she have left?（米娅有 3 包贴纸，每包 4 张。她送出 5 张。她还剩多少张贴纸？） | Tom has 2 bags of marbles, with 8 marbles in each bag. He gives away 3 marbles. How many marbles does he have left?（汤姆有 2 袋弹珠，每袋 8 颗。他送出 3 颗。他还剩多少颗弹珠？） |
| 第 1 步 | $h_{1}$: Mia starts with $3\times 4=12$ stickers.（米娅起初有 $3\times 4=12$ 张贴纸。） | $h_{1}^{\mathrm{cf}}$: Tom starts with $2\times 8=16$ marbles.（汤姆起初有 $2\times 8=16$ 颗弹珠。） |
| 第 2 步 | $h_{2}$: After giving away 5, she has $12-5=7$ stickers.（送出 5 张后，她有 $12-5=7$ 张贴纸。） | $h_{2}^{\mathrm{cf}}$: After giving away 3, he has $16-3=13$ marbles.（送出 3 颗后，他有 $16-3=13$ 颗弹珠。） |
| 答案 | $a$: The answer is 7.（答案是 7。） | $a^{\mathrm{cf}}$: The answer is 13.（答案是 13。） |

在下面的图示中，蓝色表示干净的源片段，赭色表示其反事实对应片段，绿色表示干净的目标片段。箭头 $s\leftarrow s^{\mathrm{cf}}$ 表示：在 $s$ 各位置上，被评估边所传递的激活被替换为对齐的反事实片段 $s^{\mathrm{cf}}$ 中的激活。文字标出相关位置，而干预作用在隐藏激活上。对齐按各模型自己的 tokenizer 分别进行。我们选取不长于干净源片段的反事实片段，并对齐它们的起始位置；若反事实片段较短，则在其末尾补 padding token 直至长度相同，并给这些 padding 位置赋予为零的注意力掩码值。这样可保持后续目标 token 的位置不变；长于干净源片段的反事实片段则被排除。

对数学推理，我们把最终答案与推理轨迹分开，并把轨迹的每个非空行视为一步。对代码生成，我们按空行（如 `\n\n`）把说明性文本切分为步；若得到的步数少于两步，则依次尝试编号或项目符号列表的边界、再尝试句边界。step-to-next-step 的发现只使用至少含两步的样本，并按原始顺序选取相邻的步。

**（1）Prompt-to-reasoning：提示信息支撑推理轨迹。**

$$
\underbrace{{\color[rgb]{0.1563,0.3711,0.5625}x}\ \leftarrow\ {\color[rgb]{0.6016,0.3398,0.0977}x^{\mathrm{cf}}}}_{\text{source activation replacement}}\qquad\underbrace{{\color[rgb]{0.1563,0.4141,0.3203}(h_{1},h_{2})}}_{\text{target tokens}}.
$$

我们把边 $e$ 上、米娅提示位置处的激活替换为汤姆提示处的激活，并评估两个干净推理步的对数似然：「米娅起初有 $3\times 4=12$ 张贴纸」与「送出 5 张后，她有 $12-5=7$ 张贴纸」。这考察的是：$e$ 通过提示位置所承载的信息，对干净推理轨迹的支撑有多强。

**（2）Step-to-next-step：中间结果支撑下一步。**

$$
\underbrace{{\color[rgb]{0.1563,0.3711,0.5625}h_{1}}\ \leftarrow\ {\color[rgb]{0.6016,0.3398,0.0977}h_{1}^{\mathrm{cf}}}}_{\text{source activation replacement}}\qquad\underbrace{{\color[rgb]{0.1563,0.4141,0.3203}h_{2}}}_{\text{target tokens}}.
$$

我们把边 $e$ 上「米娅起初有 $3\times 4=12$ 张贴纸」处的激活替换为「汤姆起初有 $2\times 8=16$ 颗弹珠」处的激活。只有紧接其后的干净步「送出 5 张后，她有 $12-5=7$ 张贴纸」参与对数似然计算。这度量的是：替换第一步位置上边 $e$ 的激活，会如何改变下一步的对数似然。对更长的轨迹，同一构造使用任意可用的相邻对 $(h_{k},h_{k+1})$，且只用 $h_{k}$ 作源片段。

**（3）Reasoning-to-answer：完整轨迹支撑最终答案。**

$$
\underbrace{{\color[rgb]{0.1563,0.3711,0.5625}(h_{1},h_{2})}\ \leftarrow\ {\color[rgb]{0.6016,0.3398,0.0977}(h_{1}^{\mathrm{cf}},h_{2}^{\mathrm{cf}})}}_{\text{source activation replacement}}\qquad\underbrace{{\color[rgb]{0.1563,0.4141,0.3203}a}}_{\text{target tokens}}.
$$

我们把边 $e$ 在整条干净推理轨迹上的激活替换为反事实轨迹（其结论是汤姆有 13 颗弹珠）上的激活。目标仍是干净答案「答案是 7」。因此该分数度量的是：$e$ 上的干净推理激活对这一答案的支撑有多大；反事实答案 $a^{\mathrm{cf}}$ 从不作为目标。

**从片段替换到边归因。** 对每个模式，干净运行与被干预运行使用相同的输入 token 与相同的干净目标标签。只有被选中边在源位置上的贡献被改写，后续计算正常传播这一干预。一条边的精确归因，是修补该边所引起的目标 token 平均对数似然的下降，如式 (2) 所定义。归因分数为正，表示替换降低了干净目标的似然。EAP-IG 用式 (3) 的嵌入插值近似这一归因，且沿路径固定干净目标标签。对发现样本对取平均即得 $\widehat{s}_{M,e}^{r}$。随后我们为每个模式选取 $|\widehat{s}_{M,e}^{r}|$ 最大的 $K_{\mathrm{eg}}$ 条边并取并集。该流程对 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 独立执行。

## 附录 C 理论分析

RCD 最小化的是 EAP-IG 在有限样本下所发现电路之间的效果差异，而其目标是 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 的**真值**推理电路之间在总体上的效果失配。我们分两步填补这一差距：先建立电路恢复定理，再给出总体风险的上界。下文先由定义 1 给出给定模型的真值推理电路。

###### 定义 1（真值推理电路）

对 $0\leq\epsilon<1$，模型 $\mathcal{M}_{M},M\in\{\mathrm{T},\mathrm{S}\}$ 的真值推理电路是唯一保留至少 $1-\epsilon$ 比例任务对数似然的最小电路，即 $C_{M}^{\star}:=\operatorname*{arg\,min}_{\varnothing\subsetneq C\subsetneq\mathcal{E}_{M}}\{|C|:\operatorname{Faith}_{M}(C)\geq 1-\epsilon\}$。

该定义指明了一个由最少 Transformer 边构成的可信电路。剩下的问题是：EAP-IG 方法所发现的电路 $\widehat{C}_{M}$ 何时能识别出这一目标。为此，我们考虑针对模式 $r$ 实例化的式 (3)，其中 $\operatorname{LL}_{M}$ 在相应的目标片段上评估。对 $e=(u_{e},v_{e})$ 与一个发现样本对 $(X,X^{\mathrm{cf}})$，我们定义精确的单边路径为 $\bm{z}_{M,u_{e}}^{\mathrm{out},(\alpha)}:=(1-\alpha)\bm{z}^{\mathrm{out}}_{M,u_{e}}(X^{\mathrm{cf}})+\alpha\bm{z}^{\mathrm{out}}_{M,u_{e}}(X),\alpha\in[0,1]$。令 $\bm{g}_{M,e}^{r}(\alpha)$ 与 $\widetilde{\bm{g}}_{M,e}^{r}(\alpha)$ 分别表示 $\operatorname{LL}_{M}$ 对 $\bm{z}^{\mathrm{in}}_{M,v_{e}}$ 沿精确单边路径、以及沿输入嵌入为 $\mathbf{E}_{M}^{(\alpha)}(X,X^{\mathrm{cf}})$ 的共享路径的梯度。随后，我们仍需以下假设。

###### 假设 1（有界性）

存在 $\overline{Z}_{M},G_{M},H_{M},\kappa_{M}>0$，使得 $\forall\,r\in\mathcal{R}$、$e\in\mathcal{E}_{M}$、$C\subseteq\mathcal{E}_{M}$ 与 $\alpha,\alpha^{\prime}\in[0,1]$，都有 $\max\{\|\bm{z}^{\mathrm{out}}_{M,u_{e}}(\cdot)\|_{2},\allowbreak\|\bm{z}_{M,t}(C;\cdot,\rho)\|_{2}\}\leq\overline{Z}_{M}$，$\max\{\|\bm{g}_{M,e}^{r}(\alpha)\|_{2},\allowbreak\|\widetilde{\bm{g}}_{M,e}^{r}(\alpha)\|_{2}\}\leq G_{M}$，$\|\widetilde{\bm{g}}_{M,e}^{r}(\alpha)-\bm{g}_{M,e}^{r}(\alpha)\|_{2}\leq\kappa_{M}$，且 $\|\widetilde{\bm{g}}_{M,e}^{r}(\alpha)-\widetilde{\bm{g}}_{M,e}^{r}(\alpha^{\prime})\|_{2}\leq H_{M}|\alpha-\alpha^{\prime}|$。

###### 假设 2（真值电路可由 EAP 识别）

对 $M\in\{\mathrm{T},\mathrm{S}\}$ 与模式 $r\in\mathcal{R}$，定义 $C_{M}^{r}$ 的边界间隔为 $\gamma_{M,r}:=\min_{e\in C_{M}^{r}}|s_{M,e}^{r}|-\max_{e\notin C_{M}^{r}}|s_{M,e}^{r}|$。我们假设 $\gamma_{M,r}>0$，且由 EAP 对所有模式发现的电路的并集等于定义 1 中的真值电路，即 $C_{M}^{\star}=\bigcup_{r\in\mathcal{R}}C_{M}^{r}$。

其中，假设 2 要求可信推理电路能被 EAP 方法发现，而后者通过式 (2) 为每条边计算归因分数。基于这两个假设，我们在定理 1 中给出精确电路恢复的保证。

###### 定理 1（EAP-IG 的精确电路恢复）

在假设 1 与假设 2 下，对 $M\in\{\mathrm{T},\mathrm{S}\}$，我们进一步假设间隔 $\gamma_{M,r}$ 满足 $\underline{\gamma}_{M}:=\min_{r\in\mathcal{R}}(\gamma_{M,r}-4\overline{Z}_{M}\kappa_{M})>0$。若 $m>4\overline{Z}_{M}H_{M}/\underline{\gamma}_{M}$ 且 $n>128\overline{Z}_{M}^{2}G_{M}^{2}\log(2E_{M}|\mathcal{R}|/\delta)/\underline{\gamma}_{M}^{\,2}$，则 $\Pr(\widehat{C}_{M}=C_{M}^{\star})\geq 1-\delta$。

定理 1 保证：当每个模式都有足够的分数间隔，且发现样本数 $n$ 与插值点数 $m$ 足够大时，EAP-IG 以高概率恢复 $C_{M}^{*}$。基于该定理，我们接着在定理 2 中证明：通过 EAP-IG 在所发现电路上的经验效果对齐，可以泛化到定义在电路 $C^{*}_{M}$ 上的总体风险，即

$$
\begin{gathered}R_{\mathrm{GT}}(\bm{\theta}_{\mathrm{S}};\rho)=\mathbb{E}_{X}\!\Bigl[1/|\mathcal{H}(X)|\sum_{t\in\mathcal{H}(X)}\\
\left\|\bm{\Delta}_{\mathrm{T},t}(C_{\mathrm{T}}^{\star};X,\rho)-\bm{\Delta}_{\mathrm{S},t}(C_{\mathrm{S}}^{\star};X,\rho)\right\|_{2}\Bigr].\end{gathered}
$$

这里 $\mathcal{H}(X)$ 表示按 $\mathcal{M}_{\mathrm{T}}$ 的预测熵为 $X$ 选出的高熵回答 token 的下标集合，与式 (6) 中的 $\mathcal{H}^{i}$ 类似。

###### 定理 2（真值电路的效果对齐）

在假设 1 与假设 2 下，对每个 $\mathcal{M}\in\{\mathcal{M}_{\mathrm{T}},\mathcal{M}_{\mathrm{S}}\}$ 与 $r\in\mathcal{R}$，令 $a_{M,r}:=\gamma_{M,r}/2-2\overline{Z}_{M}\kappa_{M}-\overline{Z}_{M}H_{M}/m$。假设 $a_{M,r}>0,\forall\,r\,\in\mathcal{R}$。则对任意 $\delta\in(0,1)$，以至少 $1-\delta$ 的概率有

$$
\displaystyle R_{\mathrm{GT}}(\bm{\theta}_{\mathrm{S}};\rho)\leq\mathcal{L}_{\mathrm{RCD}}(\bm{\theta}_{\mathrm{S}};\rho)
$$
 
$$
\displaystyle}{\displaystyle+2(\overline{Z}_{\mathrm{T}}\!+\!\overline{Z}_{\mathrm{S}})\sqrt{\frac{\log(2/\delta)}{2N}}+\tfrac{4}{\delta}\bigl(\overline{Z}_{\mathrm{T}}p_{\mathrm{T}}+\overline{Z}_{\mathrm{S}}p_{\mathrm{S}}\bigr),
$$

其中，对每个 $M\in\{\mathrm{T},\mathrm{S}\}$，$p_{M}:=\sum_{r\in\mathcal{R}}2E_{M}\exp[-na_{M,r}^{2}/(8\overline{Z}_{M}^{2}G_{M}^{2})]$ 是 $\mathcal{M}_{M}$ 所发现电路不同于 $C_{M}^{\star}$ 的概率的一个上界。

定理 2 把基于真值电路的总体风险分解为三项：式 (6) 所提的 RCD 损失、一个 $O(N^{-1/2})$ 的泛化差距，以及一个随发现样本数 $n$ 指数衰减的恢复项。因此，当 RCD 损失很小且发现样本量与对齐样本量都很大时，真值电路的预测效果可以被对齐。

下面我们证明定理 1 与定理 2。具体而言，在 C.1–C.2 节中，我们推导 EAP-IG 所引入的归因误差项的界，然后给出定理 1 中的电路恢复保证；在 C.3–C.4 节中，我们利用该保证界定真值电路之间预测效果的总体差异，然后证明定理 2。

### C.1 电路恢复中用到的引理（EAP-IG）

下文不失一般性，我们固定一个模型 $\mathcal{M}_{M}$（$M\in\{\mathrm{T},\mathrm{S}\}$）与一个模式 $r\in\mathcal{R}$。我们用 $n$ 对独立同分布（IID）样本执行电路发现流程，并把 EAP-IG 方法中的插值点数记为 $m$。下文还隐含省略各模式的源位置掩码，因为对激活差与梯度做掩码不会增大其范数，在假设 1 下保持后续的界不变。

在这些证明中，激活或梯度矩阵的范数指其向量化后的欧氏范数。具体而言，对 $A\in\mathbb{R}^{p\times q}$，我们记 $\|A\|_{2}:=\|\operatorname{vec}(A)\|_{2}=(\sum_{i=1}^{p}\sum_{j=1}^{q}A_{ij}^{2})^{1/2}$，它等于其 Frobenius 范数。对应的内积为 $\langle A,B\rangle=\sum_{i,j}A_{ij}B_{ij}$。

我们先解释 EAP-IG 做电路发现时估计误差的来源。具体而言，评估式 (2) 中的精确单边干预需要为每条候选边 $e$ 单独做一次干预前向传播，当 $E_{M}=|\mathcal{E}_{M}|$ 很大时代价高昂。EAP-IG 通过使用共享输入嵌入 $\mathbf{E}_{M}^{(\alpha)}(X,X^{\mathrm{cf}})=(1-\alpha)\mathbf{E}_{M}(X^{\mathrm{cf}})+\alpha\mathbf{E}_{M}(X)$（$\alpha\in[0,1]$）来降低这一代价。这里的「共享输入」是指：在给定 $\alpha$ 下，所有边的贡献都用同一个插值输入来估计。在该输入上做一次前向与反向传播，即可得到所有候选边关于目标节点输入的梯度；把这些梯度与缓存的激活差 $\bm{d}_{M,e}$ 结合，就得到某一插值点上所有边的贡献；对 $\alpha=j/m$（$j=1,\ldots,m$）取平均，即得到单个发现样本对的归因分数估计。这降低了计算代价，而估计归因分数与真值归因分数之间的误差在下文引理中定量给出。

共享嵌入路径不同于精确单边路径（后者只对沿 $e$ 传递的贡献插值），因为对输入嵌入插值会改变整个网络中的激活。因此，共享路径上的目标节点梯度 $\widetilde{\bm{g}}_{M,e}^{r}(\alpha)$ 可能不同于精确路径上的 $\bm{g}_{M,e}^{r}(\alpha)$。假设 1 通过 $\|\widetilde{\bm{g}}_{M,e}^{r}(\alpha)-\bm{g}_{M,e}^{r}(\alpha)\|_{2}\leq\kappa_{M}$ 控制这一差异。

为简洁起见，我们在记号中省略发现样本对 $(X,X^{\mathrm{cf}})$。我们把精确的逐点归因分数及其共享输入版本分别定义为

$$
\begin{gathered}\phi_{M,e}^{r}(\alpha):=\left\langle\bm{d}_{M,e},\bm{g}_{M,e}^{r}(\alpha)\right\rangle\\
\text{and}\;\widetilde{\phi}_{M,e}^{r}(\alpha):=\left\langle\bm{d}_{M,e},\widetilde{\bm{g}}_{M,e}^{r}(\alpha)\right\rangle,\end{gathered} \tag{12}
$$

其中 $\bm{d}_{M,e}(X,X^{\mathrm{cf}})\in\mathbb{R}^{|X|\times d_{M}}$ 表示源位置掩码按上文理解的激活差。由微积分基本定理可得 $s_{M,e}^{r}=\mathbb{E}\int_{0}^{1}\phi_{M,e}^{r}(\alpha)d\alpha$。我们还把对应的共享输入总体分数记为 $\widetilde{s}_{M,e}^{r}:=\mathbb{E}\int_{0}^{1}\widetilde{\phi}_{M,e}^{r}(\alpha)d\alpha$。

以下引理把估计误差分解为三个来源：(a) 用共享嵌入路径替代精确单边路径；(b) 用 $m$ 个插值点近似路径积分；(c) 用 $n$ 对 IID 发现样本估计总体期望。前两个误差项分别贡献 $2\overline{Z}_{M}\kappa_{M}$ 与 $\overline{Z}_{M}H_{M}/m$ 的界，第三个由集中不等式控制。增大 $m$ 会减小积分误差，但一般并不能消除使用共享路径所带来的误差。

###### 引理 1（激活差的有界性）

在假设 1 下，对每一对发现样本 $(X,X^{\mathrm{cf}})$，每条候选边 $e$ 都满足

$$
\|\bm{d}_{M,e}(X,X^{\mathrm{cf}})\|_{2}\leq 2\overline{Z}_{M} \tag{13}
$$

###### 证明

由假设 1 得 $\|\bm{z}^{\mathrm{out}}_{M,u_{e}}(X)\|_{2}\leq\overline{Z}_{M}$ 且 $\|\bm{z}^{\mathrm{out}}_{M,u_{e}}(X^{\mathrm{cf}})\|_{2}\leq\overline{Z}_{M}$。按 $\bm{d}_{M,e}$ 的定义与三角不等式，我们得到

$$
\displaystyle\|\bm{d}_{M,e}\|_{2}\leq\|\bm{z}^{\mathrm{out}}_{M,u_{e}}(X)\|_{2}
$$
 
$$
\displaystyle}{\displaystyle+\|\bm{z}^{\mathrm{out}}_{M,u_{e}}(X^{\mathrm{cf}})\|_{2}\leq 2\overline{Z}_{M}. \tag{14}
$$

证毕。∎

###### 引理 2（归因被积函数的有界性与共享输入近似误差）

在假设 1 下，对每条候选边 $e$ 与所有 $\alpha,\alpha^{\prime}\in[0,1]$，有

$$
\displaystyle\max\!\left\{|\phi_{M,e}^{r}(\alpha)|,|\widetilde{\phi}_{M,e}^{r}(\alpha)|\right\}\leq 2\overline{Z}_{M}G_{M},
$$
$$
\displaystyle|\widetilde{\phi}_{M,e}^{r}(\alpha)-\phi_{M,e}^{r}(\alpha)|\leq 2\overline{Z}_{M}\kappa_{M},
$$
$$
\displaystyle|\widetilde{\phi}_{M,e}^{r}(\alpha)-\widetilde{\phi}_{M,e}^{r}(\alpha^{\prime})|\leq 2\overline{Z}_{M}H_{M}|\alpha-\alpha^{\prime}|. \tag{15}
$$

因此也有 $|\widetilde{s}_{M,e}^{r}-s_{M,e}^{r}|\leq 2\overline{Z}_{M}\kappa_{M}$。

###### 证明

我们使用假设 1 中以下三个条件，它们对每条边 $e$ 与所有 $\alpha,\alpha^{\prime}\in[0,1]$ 都成立：

$$
\displaystyle\max\!\left\{\|\bm{g}_{M,e}^{r}(\alpha)\|_{2},\|\widetilde{\bm{g}}_{M,e}^{r}(\alpha)\|_{2}\right\}\leq G_{M},
$$
$$
\displaystyle\|\widetilde{\bm{g}}_{M,e}^{r}(\alpha)-\bm{g}_{M,e}^{r}(\alpha)\|_{2}\leq\kappa_{M},
$$
$$
\displaystyle\|\widetilde{\bm{g}}_{M,e}^{r}(\alpha)-\widetilde{\bm{g}}_{M,e}^{r}(\alpha^{\prime})\|_{2}\leq H_{M}|\alpha-\alpha^{\prime}|. \tag{16}
$$

把每个条件与引理 1 的 $\|\bm{d}_{M,e}\|_{2}\leq 2\overline{Z}_{M}$ 结合，再用 Cauchy–Schwarz 不等式，即得式 (15) 中对应的三个界。最后，我们把近似误差对 $\alpha$ 积分并取期望，得到

$$
\displaystyle|\widetilde{s}_{M,e}^{r}-s_{M,e}^{r}|\leq\mathbb{E}\int_{0}^{1}
$$
 
$$
\displaystyle|\widetilde{\phi}_{M,e}^{r}(\alpha)-\phi_{M,e}^{r}(\alpha)|d\alpha\leq 2\overline{Z}_{M}\kappa_{M}. \tag{17}
$$

证毕。∎

###### 引理 3（EAP-IG 估计与共享输入积分之间的离散化误差）

在假设 1 下，对整数 $m\geq 1$，我们对每对样本 $(X,X^{\mathrm{cf}})$ 定义含 $m$ 个插值点的 EAP-IG 估计为 $Z_{M,e}^{(r,m)}(X,X^{\mathrm{cf}})$，由 $Z_{M,e}^{(r,m)}(X,X^{\mathrm{cf}}):=\frac{1}{m}\sum_{j=1}^{m}\widetilde{\phi}_{M,e}^{r}\!\left(\frac{j}{m}\right)$ 给出。则有 $|Z_{M,e}^{(r,m)}|\leq 2\overline{Z}_{M}G_{M}$，且

$$
\left|Z_{M,e}^{(r,m)}-\int_{0}^{1}\widetilde{\phi}_{M,e}^{r}(\alpha)d\alpha\right|\leq\frac{\overline{Z}_{M}H_{M}}{m}. \tag{18}
$$

###### 证明

我们先由式 (15) 得到幅度界，即 $|\widetilde{\phi}_{M,e}^{r}(\alpha)|\leq 2\overline{Z}_{M}G_{M}$。接着，为界定离散化误差，令 $I_{j}=[(j-1)/m,j/m]$。假设 1 中的条件 $\|\widetilde{\bm{g}}_{M,e}^{r}(\alpha)-\widetilde{\bm{g}}_{M,e}^{r}(\alpha^{\prime})\|_{2}\leq H_{M}|\alpha-\alpha^{\prime}|$ 给出 $|\widetilde{\phi}_{M,e}^{r}(\alpha)-\widetilde{\phi}_{M,e}^{r}(\alpha^{\prime})|\leq 2\overline{Z}_{M}H_{M}|\alpha-\alpha^{\prime}|$。在每个区间 $I_{j}$ 上应用该界，得到

$$
\displaystyle\left|Z_{M,e}^{(r,m)}-\int_{0}^{1}\widetilde{\phi}_{M,e}^{r}(\alpha)d\alpha\right|\leq\sum_{j=1}^{m}\int_{I_{j}}
$$
 
$$
\displaystyle 2\overline{Z}_{M}H_{M}\left(\frac{j}{m}-\alpha\right)d\alpha=\frac{\overline{Z}_{M}H_{M}}{m}. \tag{19}
$$

证毕。∎

###### 引理 4（EAP-IG 估计在边上的均匀集中）

在假设 1 下，对 $n$ 对 IID 发现样本，若 $\overline{Z}_{M}G_{M}>0$，则对任意 $t>0$ 有

$$
\displaystyle\Pr\!\bigl(\max_{e\in\mathcal{E}_{M}}\!\bigl|\tfrac{1}{n}\sum_{i=1}^{n}Z_{M,e}^{(r,m)}(X_{i},X_{i}^{\mathrm{cf}})-\mathbb{E}Z_{M,e}^{(r,m)}\bigr|\geq t\bigr)
$$
 
$$
\displaystyle\leq 2E_{M}\exp\!\left(-\frac{nt^{2}}{8\overline{Z}_{M}^{2}G_{M}^{2}}\right). \tag{20}
$$

当 $\overline{Z}_{M}G_{M}=0$ 时，采样偏差恰为零。

###### 证明

引理 3 表明 $Z_{M,e}^{(r,m)}\in[-2\overline{Z}_{M}G_{M},2\overline{Z}_{M}G_{M}]$。因此，对某条边 $e$，每对发现样本 $(X,X^{\mathrm{cf}})$ 上的 $n$ 个估计是 IID 的，因为发现样本对本身 IID。于是，对 $\overline{Z}_{M}G_{M}>0$ 与 $t>0$，Hoeffding 不等式给出

$$
\displaystyle\Pr\!\left(\left|\frac{1}{n}\sum_{i=1}^{n}Z_{M,e}^{(r,m)}(X_{i},X_{i}^{\mathrm{cf}})-\mathbb{E}Z_{M,e}^{(r,m)}\right|\geq t\right)
$$
 
$$
\displaystyle\leq 2\exp\!(-\tfrac{2n^{2}t^{2}}{n(4\overline{Z}_{M}G_{M})^{2}})=2\exp\!(-\tfrac{nt^{2}}{8\overline{Z}_{M}^{2}G_{M}^{2}}). \tag{21}
$$

接着，我们对 $E_{M}$ 条候选边取联合界，得到式 (20)。若 $\overline{Z}_{M}G_{M}=0$，引理 3 反而给出对每条边都有 $Z_{M,e}^{(r,m)}=0$，剩余情形得证。∎

###### 引理 5（EAP-IG 归因分数的均匀误差界）

对任意 $\delta\in(0,1)$，我们定义

$$
\displaystyle\varepsilon_{M}(n,m,\delta):=2\overline{Z}_{M}\kappa_{M}+\frac{\overline{Z}_{M}H_{M}}{m}
$$
 
$$
\displaystyle}{\displaystyle+2\overline{Z}_{M}G_{M}\sqrt{\frac{2\log(2E_{M}/\delta)}{n}}. \tag{22}
$$

在假设 1 下，对 $n$ 对 IID 发现样本，有

$$
\displaystyle\Pr\!\Bigl(\max_{e\in\mathcal{E}_{M}}|\widehat{s}_{M,e}^{r}-s_{M,e}^{r}|
$$
 
$$
\displaystyle\leq\varepsilon_{M}(n,m,\delta)\Bigr)\geq 1-\delta. \tag{23}
$$

###### 证明

由式 (3) 得 $\widehat{s}_{M,e}^{r}=n^{-1}\sum_{i=1}^{n}Z_{M,e}^{(r,m)}(X_{i},X_{i}^{\mathrm{cf}})$。对每条边，我们加减 $\mathbb{E}Z_{M,e}^{(r,m)}$ 与 $\widetilde{s}_{M,e}^{r}$，得到

$$
\displaystyle|\widehat{s}_{M,e}^{r}-s_{M,e}^{r}|\leq\Bigl|\frac{1}{n}\sum_{i=1}^{n}Z_{M,e}^{(r,m)}(X_{i},X_{i}^{\mathrm{cf}})
$$
 
$$
\displaystyle{}-\mathbb{E}Z_{M,e}^{(r,m)}\Bigr|\!+\left|\mathbb{E}Z_{M,e}^{(r,m)}-\widetilde{s}_{M,e}^{r}\right|\!+|\widetilde{s}_{M,e}^{r}-s_{M,e}^{r}|. \tag{24}
$$

接着我们用引理 2 与引理 3 把后两项之和界定为 $\overline{Z}_{M}H_{M}/m+2\overline{Z}_{M}\kappa_{M}$。对采样项，若 $\overline{Z}_{M}G_{M}=0$，引理 4 保证它为零；否则，我们在引理 4 中取 $t=2\overline{Z}_{M}G_{M}\sqrt{2\log(2E_{M}/\delta)/n}$，得到以至少 $1-\delta$ 概率成立的均匀界。最后，把这些界代入式 (24)，两种情形下的结论都得证。证毕。∎

### C.2 定理 1 的证明

###### 证明

我们固定 $M\in\{\mathrm{T},\mathrm{S}\}$ 与 $\delta\in(0,1)$，考虑 $n$ 对 IID 发现样本。对每个模式 $r$，$C_{M}^{r}$ 表示总体分数绝对值 $|s_{M,e}^{r}|$ 最大的 $K_{\mathrm{eg}}$ 条边构成的集合，而 $\widehat{C}_{M}^{r}$ 使用估计分数。因此 $|C_{M}^{r}|=|\widehat{C}_{M}^{r}|=K_{\mathrm{eg}}$，且 $1\leq K_{\mathrm{eg}}<E_{M}$。在假设 1 与假设 2 下，我们有

$$
\begin{gathered}\gamma_{M,r}:=\min_{e\in C_{M}^{r}}|s_{M,e}^{r}|-\max_{e\notin C_{M}^{r}}|s_{M,e}^{r}|>0\\
\text{and}\;C_{M}^{\star}=\bigcup_{r\in\mathcal{R}}C_{M}^{r}.\end{gathered} \tag{25}
$$

定理 1 进一步要求调整后的间隔 $\underline{\gamma}_{M}:=\min_{r\in\mathcal{R}}(\gamma_{M,r}-4\overline{Z}_{M}\kappa_{M})>0$。它对插值点数 $m$ 与发现样本对数 $n$ 的条件分别为

$$
\begin{gathered}m>\frac{4\overline{Z}_{M}H_{M}}{\underline{\gamma}_{M}},\\
\text{and}\;n>\frac{128\overline{Z}_{M}^{2}G_{M}^{2}\log(2E_{M}|\mathcal{R}|/\delta)}{\underline{\gamma}_{M}^{\,2}},\end{gathered} \tag{26}
$$

我们首先令 $\eta:=\delta/|\mathcal{R}|\in(0,1)$，以控制每个转移模式 $r$ 的失败概率。由于 $\log(2E_{M}/\eta)=\log(2E_{M}|\mathcal{R}|/\delta)$，上述两个条件分别蕴含

$$
\begin{gathered}\frac{2\overline{Z}_{M}H_{M}}{m}<\frac{\underline{\gamma}_{M}}{2},\\
\text{and}\;4\overline{Z}_{M}G_{M}\sqrt{\frac{2\log(2E_{M}/\eta)}{n}}<\frac{\underline{\gamma}_{M}}{2},\end{gathered} \tag{27}
$$

第二项在 $\overline{Z}_{M}G_{M}=0$ 时为零。随后，式 (22) 与式 (27) 给出

$$
2\varepsilon_{M}(n,m,\eta)<4\overline{Z}_{M}\kappa_{M}+\underline{\gamma}_{M}\leq\gamma_{M,r}. \tag{28}
$$

接着我们说明这一误差界能保持 top- $K_{\mathrm{eg}}$ 选择。由引理 5，事件 $\max_{e\in\mathcal{E}_{M}}|\widehat{s}_{M,e}^{r}-s_{M,e}^{r}|\leq\varepsilon_{M}(n,m,\eta)$ 的概率至少为 $1-\eta$。在该事件上，反向三角不等式给出对每条边都有 $\bigl||\widehat{s}_{M,e}^{r}|-|s_{M,e}^{r}|\bigr|\leq\varepsilon_{M}(n,m,\eta)$。于是，对每个 $e\in C_{M}^{r}$ 与 $f\notin C_{M}^{r}$，我们得到

$$
\displaystyle|\widehat{s}_{M,e}^{r}|-|\widehat{s}_{M,f}^{r}|\geq|s_{M,e}^{r}|-|s_{M,f}^{r}|
$$
 
$$
\displaystyle{}-2\varepsilon_{M}(n,m,\eta)\geq\gamma_{M,r}-2\varepsilon_{M}(n,m,\eta)>0. \tag{29}
$$

$C_{M}^{r}$ 与 $\widehat{C}_{M}^{r}$ 分别包含总体归因分数 $s_{M,e}^{r}$ 与估计归因分数 $\widehat{s}_{M,e}^{r}$ 绝对值最大的 $K_{\mathrm{eg}}$ 条边。因此没有边跨越 top- $K_{\mathrm{eg}}$ 边界，且 $\widehat{C}_{M}^{r}=C_{M}^{r}$ 的概率至少为 $1-\eta$。最后，我们对每个模式应用该结果并取联合界，得到同时恢复所有模式的概率至少为 $1-|\mathcal{R}|\eta=1-\delta$。基于该条件与假设 2，直接有

$$
\widehat{C}_{M}=\bigcup_{r\in\mathcal{R}}\widehat{C}_{M}^{r}=\bigcup_{r\in\mathcal{R}}C_{M}^{r}=C_{M}^{\star}. \tag{30}
$$

证毕。∎

### C.3 真值推理电路之间效果对齐所需的引理

本节我们用 $C_{M}^{\star}$ 与 $\widehat{C}_{M}$ 分别表示真值电路与所发现电路，并在评估电路效果时保持它们的边集合固定。预测效果在固定的教师与学生检查点、固定的衰减幅度 $\rho\in[0,1]$ 下评估。此外，$N\geq 1$ 个对齐样本是 IID 的，且与训练、模型选择与电路发现相互独立。在上下文清楚时，我们省略以下标 $\mathrm{S}$ 索引的电路效果中的 $\bm{\theta}_{\mathrm{S}}$。

在泛化分析中，高熵回答 token 对每个样本分别选取。具体而言，$\mathcal{H}(X)$ 包含在固定教师下预测熵最高的 $k(X)$ 个回答位置，其中 $1\leq k(X)\leq|\mathcal{T}(X)|$ 仅是 $X$ 的确定性函数，并列情形按固定规则处理。因此 $\mathcal{H}(X)$ 不依赖其他对齐样本。证明中使用这一逐样本选取约定，而训练算法在每个小批量内分配其 token 预算。这里 $\mathcal{L}_{\mathrm{RCD}}$ 表示式 (6) 在全部 $N$ 个对齐样本上的经验平均，其中 $\mathcal{H}^{i}=\mathcal{H}(X^{i})$。

###### 引理 6（模型固有电路恢复的失败概率）

在假设 1 与假设 2 下，令 $a_{M,r}=\gamma_{M,r}/2-2\overline{Z}_{M}\kappa_{M}-\overline{Z}_{M}H_{M}/m>0$，并定义

$$
p_{M,r}:=2E_{M}\exp\!\left(-\frac{na_{M,r}^{2}}{8\overline{Z}_{M}^{2}G_{M}^{2}}\right). \tag{31}
$$

则 $\Pr(\widehat{C}_{M}^{r}\neq C_{M}^{r})\leq p_{M,r}$。此外，定义 $p_{M}:=\sum_{r\in\mathcal{R}}p_{M,r}$，我们有

$$
\Pr(\widehat{C}_{M}\neq C_{M}^{\star})\leq p_{M}. \tag{32}
$$

###### 证明

我们先对单个模式的失败概率作界定。若经验 top- $K_{\mathrm{eg}}$ 集合不同于其总体对应集合，则式 (29) 中的排序论证蕴含 $\max_{e}|\widehat{s}_{M,e}^{r}-s_{M,e}^{r}|\geq\gamma_{M,r}/2$。条件 $a_{M,r}=\gamma_{M,r}/2-2\overline{Z}_{M}\kappa_{M}-\overline{Z}_{M}H_{M}/m>0$ 保证确定性误差界 $2\overline{Z}_{M}\kappa_{M}+\overline{Z}_{M}H_{M}/m$ 严格小于 $\gamma_{M,r}/2$，它也蕴含 $\gamma_{M,r}>0$。因此由引理 2 可得 $\overline{Z}_{M}G_{M}>0$，否则所有总体分数与间隔都为零。由式 (24) 的分解与引理 2、引理 3 中的两个确定性界，我们推出恢复失败事件被包含于如下事件：

$$
\begin{gathered}\Bigl\{\max_{e}\Bigl|\frac{1}{n}\sum_{i=1}^{n}Z_{M,e}^{(r,m)}(X_{i},X_{i}^{\mathrm{cf}})\\
-\mathbb{E}Z_{M,e}^{(r,m)}\Bigr|\geq a_{M,r}\Bigr\}.\end{gathered} \tag{33}
$$

于是，我们把 $t=a_{M,r}$ 代入式 (20) 即得第一个结论。接着考虑各模式专属电路之并集的恢复：若每个模式专属电路都被恢复，假设 2 给出 $\widehat{C}_{M}=C_{M}^{\star}$。因此 $\{\widehat{C}_{M}\neq C_{M}^{\star}\}\subseteq\bigcup_{r\in\mathcal{R}}\{\widehat{C}_{M}^{r}\neq C_{M}^{r}\}$，取联合界即得式 (32)。证毕。∎

###### 引理 7（同一模型不同电路之间预测效果的差异）

对固定的衰减幅度 $\rho\in[0,1]$，令 $\bm{z}_{M,t}(C;X,\rho)$ 表示以幅度 $\rho$ 共同衰减 $C$ 中所有边后得到的输出 logit 向量，于是 $\bm{\Delta}_{M,t}(C;X,\rho)=\bm{z}_{M,t}(\varnothing;X,\rho)-\bm{z}_{M,t}(C;X,\rho)$。在假设 1 下，对任意电路 $C,C^{\prime}$、输入 $X$ 与选定位置 $t$，

$$
\displaystyle\|\bm{\Delta}_{M,t}\!(C;X,\rho)-\bm{\Delta}_{M,t}\!(C^{\prime};X,\rho)\|_{2}\leq 2\overline{Z}_{M}. \tag{34}
$$

###### 证明

干净项相互抵消，故 $\bm{\Delta}_{M,t}(C;X,\rho)-\bm{\Delta}_{M,t}(C^{\prime};X,\rho)=\bm{z}_{M,t}(C^{\prime};X,\rho)-\bm{z}_{M,t}(C;X,\rho)$。假设 1 给出 $\|\bm{z}_{M,t}(C;X,\rho)\|_{2}\leq\overline{Z}_{M}$ 与 $\|\bm{z}_{M,t}(C^{\prime};X,\rho)\|_{2}\leq\overline{Z}_{M}$。由三角不等式即得式 (34)。证毕。∎

###### 引理 8（所发现电路的总体效果对齐风险上界）

对所发现电路 $\widehat{C}_{\mathrm{T}}$ 与 $\widehat{C}_{\mathrm{S}}$，定义总体效果对齐风险为

$$
\displaystyle R_{\mathrm{disc}}(\bm{\theta}_{\mathrm{S}};\rho):=\mathbb{E}_{X}\!\Biggl[\frac{1}{|\mathcal{H}(X)|}\sum_{t\in\mathcal{H}(X)}
$$
 
$$
\displaystyle\|\bm{\Delta}_{\mathrm{T},t}(\widehat{C}_{\mathrm{T}};X,\rho)-\bm{\Delta}_{\mathrm{S},t}(\widehat{C}_{\mathrm{S}};X,\rho)\|_{2}\Biggr]. \tag{35}
$$

在假设 1 下，我们固定教师模型、学生模型与衰减幅度 $\rho\in[0,1]$。令 $\mathcal{L}_{\mathrm{RCD}}(\bm{\theta}_{\mathrm{S}};\rho)$ 为 $N$ 个 IID 对齐样本上的 RCD 损失，这些样本与训练、模型选择与电路发现所用的数据相互独立。则对任意 $\delta\in(0,1)$，以至少 $1-\delta/2$ 的概率有

$$
\begin{gathered}R_{\mathrm{disc}}(\bm{\theta}_{\mathrm{S}};\rho)\leq\mathcal{L}_{\mathrm{RCD}}(\bm{\theta}_{\mathrm{S}};\rho)\\
+2(\overline{Z}_{\mathrm{T}}+\overline{Z}_{\mathrm{S}})\sqrt{\frac{\log(2/\delta)}{2N}}.\end{gathered} \tag{36}
$$

###### 证明

假设 1 保证对每个 $C\subseteq\mathcal{E}_{M}$（包括 $C=\varnothing$）都有 $\|\bm{z}_{M,t}(C;X,\rho)\|_{2}\leq\overline{Z}_{M}$。由三角不等式得 $\|\bm{\Delta}_{M,t}(C;X,\rho)\|_{2}\leq 2\overline{Z}_{M}$。因此式 (35) 中每个逐样本平均都落在 $[0,B]$ 内，其中 $B=2(\overline{Z}_{\mathrm{T}}+\overline{Z}_{\mathrm{S}})$。接着，我们对发现样本以及训练与模型选择的结果取条件，于是电路与检查点固定。token 选取只依赖每个样本自身，因此每个逐样本平均都是其自身输入的确定性函数。由于对齐样本在该条件下仍为 IID，这些平均也 IID，期望为 $R_{\mathrm{disc}}(\bm{\theta}_{\mathrm{S}};\rho)$，经验均值为 $\mathcal{L}_{\mathrm{RCD}}(\bm{\theta}_{\mathrm{S}};\rho)$。停止梯度操作不改变该经验均值的数值。我们随即以失败概率 $\delta/2$ 应用单侧 Hoeffding 不等式，得到式 (36)。由于该条件界对发现样本以及训练、模型选择结果的每种实现都成立，它也必然无条件成立。证毕。∎

###### 引理 9（所发现电路与真值电路之间的效果差异）

对每个 $\mathcal{M}\in\{\mathcal{M}_{\mathrm{T}},\mathcal{M}_{\mathrm{S}}\}$，定义随机总体差异

$$
\begin{gathered}D_{M}(\rho):=\mathbb{E}_{X}\!\Biggl[\frac{1}{|\mathcal{H}(X)|}\sum_{t\in\mathcal{H}(X)}\\
\|\bm{\Delta}_{M,t}(C_{M}^{\star};X,\rho)-\bm{\Delta}_{M,t}(\widehat{C}_{M};X,\rho)\|_{2}\Biggr].\end{gathered} \tag{37}
$$

在假设 1 与假设 2 下，假设对 $M\in\{\mathrm{T},\mathrm{S}\}$ 与每个 $r\in\mathcal{R}$ 都有 $a_{M,r}=\gamma_{M,r}/2-2\overline{Z}_{M}\kappa_{M}-\overline{Z}_{M}H_{M}/m>0$。对每个模型使用 $n$ 对 IID 发现样本时，引理 6 给出

$$
\displaystyle\mathbb{E}[D_{M}(\rho)]\leq 0\cdot\Pr(\widehat{C}_{M}=C_{M}^{\star})
$$
 
$$
\displaystyle}{\displaystyle+2\overline{Z}_{M}\Pr(\widehat{C}_{M}\neq C_{M}^{\star})\leq 2\overline{Z}_{M}p_{M}. \tag{38}
$$

因此，以至少 $1-\delta/2$ 的概率有

$$
D_{\mathrm{T}}(\rho)+D_{\mathrm{S}}(\rho)\leq\frac{4}{\delta}\left(\overline{Z}_{\mathrm{T}}p_{\mathrm{T}}+\overline{Z}_{\mathrm{S}}p_{\mathrm{S}}\right). \tag{39}
$$

###### 证明

在事件 $\{\widehat{C}_{M}=C_{M}^{\star}\}$ 上，$D_{M}(\rho)=0$；否则，引理 7 把式 (37) 中每个求和项界定为 $2\overline{Z}_{M}$，从而 $D_{M}(\rho)\leq 2\overline{Z}_{M}$。对发现样本取期望，得到

$$
\displaystyle\mathbb{E}\![D_{M}(\rho)]\leq 2\overline{Z}_{M}\Pr\!(\widehat{C}_{M}\neq C_{M}^{\star})\leq 2\overline{Z}_{M}p_{M}, \tag{40}
$$

其中最后一步使用式 (32)。最后，我们对 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 的期望求和，并以失败概率 $\delta/2$ 应用 Markov 不等式，得到式 (39)。证毕。∎

### C.4 定理 2 的证明

###### 证明

我们固定 $\delta\in(0,1)$ 与 $\rho\in[0,1]$，并使用 C.3 节指定的参考电路与评估检查点。每个模型使用 $n$ 对 IID 发现样本，$N$ 个 IID 对齐样本与训练、模型选择与电路发现相互独立。在假设 1 与假设 2 下，定理 2 进一步要求

$$
\begin{gathered}a_{M,r}:=\frac{\gamma_{M,r}}{2}-2\overline{Z}_{M}\kappa_{M}-\frac{\overline{Z}_{M}H_{M}}{m}>0,\\
\qquad\forall\,M\in\{\mathrm{T},\mathrm{S}\},\,\,r\in\mathcal{R}.\end{gathered} \tag{41}
$$

因此，对每个模型与每个模式，采样偏离阈值都为正，于是恢复失败的界可显式写为

$$
\begin{gathered}p_{M}:=\sum_{r\in\mathcal{R}}2E_{M}\exp\!\left(-\frac{na_{M,r}^{2}}{8\overline{Z}_{M}^{2}G_{M}^{2}}\right)\\
=\sum_{r\in\mathcal{R}}p_{M,r},\qquad\forall\,M\in\{\mathrm{T},\mathrm{S}\}.\end{gathered} \tag{42}
$$

这些条件使我们能对两个模型应用引理 6–9。具体而言，我们先用所发现电路的效果分解真值电路效果之间的差异。对发现样本的每种实现，应用三角不等式得

$$
\displaystyle R_{\mathrm{GT}}\!(\bm{\theta}_{\mathrm{S}};\rho)\leq R_{\mathrm{disc}}\!(\bm{\theta}_{\mathrm{S}};\rho)+D_{\mathrm{T}}\!(\rho)+D_{\mathrm{S}}\!(\rho). \tag{43}
$$

具体做法是：把两个所发现电路的效果插在 $\mathcal{M}_{\mathrm{T}}$ 与 $\mathcal{M}_{\mathrm{S}}$ 的真值效果之间，逐点应用该不等式，再对选定位置与 $X$ 求平均。

接着，我们用引理 8 以失败概率 $\delta/2$ 界定式 (43) 右端第一项；用引理 9 以相同失败概率界定其余两项之和。由联合界，两不等式同时成立的概率至少为 $1-\delta$。注意这一步不要求两个事件相互独立。最后，把这些界代入式 (43) 得到

$$
\displaystyle R_{\mathrm{GT}}(\bm{\theta}_{\mathrm{S}};\rho)\leq\mathcal{L}_{\mathrm{RCD}}(\bm{\theta}_{\mathrm{S}};\rho)
$$
 
$$
\displaystyle{}+2(\overline{Z}_{\mathrm{T}}\!+\!\overline{Z}_{\mathrm{S}})\sqrt{\frac{\log(2/\delta)}{2N}}+\tfrac{4}{\delta}\bigl(\overline{Z}_{\mathrm{T}}p_{\mathrm{T}}+\overline{Z}_{\mathrm{S}}p_{\mathrm{S}}\bigr), \tag{44}
$$

即式 (2)。证毕。∎

## 附录 D 详细实验设置

本节给出实验中使用的数据集、训练流程与评测协议的更多细节。

### D.1 数据集说明

下文给出用于蒸馏与评测的各数据集的详细说明。

- **MetaMathQA（数学推理）。** MetaMathQA [^40] 含约 395K 条数学查询–回答对，由对已有数学问题的多角度自举（bootstrap）构造，包括正向推理、反向推理与问题改写。我们随机选取 5 万条有效对，构成固定的蒸馏集。
- **GSM8K（数学推理）。** GSM8K [^7] 含约 8.5K 道语言多样的小学文字题，每道题通常需要多步推理并涉及基础算术。我们在其完整的 1,319 道测试集上评测所有蒸馏模型。
- **MATH（数学推理）。** MATH [^15] 含 12.5K 道竞赛级数学题，覆盖七个学科、五个难度等级，每题都配有分步解答。我们使用完整的 5,000 道测试集评测。
- **WizardCoder（代码生成）。** WizardCoder 语料 [^26] 由对 Code Alpaca 施加 Evol-Instruct [^37] 构造，通过增加约束、加深推理要求与施加效率要求，逐步提高指令复杂度。所得语料含约 78K 条演化后的代码指令–回答对。去除无效样本后，我们随机选取约 5 万条作为固定的蒸馏集。
- **HumanEval 与 HumanEval+（代码生成）。** HumanEval [^5] 含 164 道手写 Python 编程题。每题通过函数签名与文档字符串规定一个函数，并配有隐藏单元测试用于功能正确性评测。HumanEval+ 保留同样的题目，但大幅扩充了测试套件。我们在全部 164 题上评测，并按 EvalPlus 协议 [^25] 同时报告 HumanEval 与 HumanEval+ 的结果。
- **MBPP 与 MBPP+（代码生成）。** Mostly Basic Python Problems（MBPP）[^2] 含约 1,000 道众包的 Python 题目，面向入门级程序员。每题提供自然语言任务描述、参考解与三个测试用例。MBPP+ 在原有题目上补充了更全面的测试；我们按 EvalPlus 协议 [^25] 同时报告 MBPP 与 MBPP+ 的结果。

### D.2 训练与评测细节

#### 训练细节

除另有说明外，我们沿用 DistiLLM-2 [^22] 的实验设置。具体而言，我们把每条训练序列（含提示与回答）截断到最多 1,024 个 token，并只在回答 token 上计算训练损失。我们对每个注意力层的 query、key、value 与输出投影，以及每个 MLP 层的 gate、up 与 down 投影，使用秩 16、缩放参数 128、dropout 0.05 的低秩适配（LoRA）[^17]。每个实验中，学生模型以 bfloat16 精度、用 AdamW 优化器训练 $E_{\mathrm{tr}}=2$ 轮，学习率 $5\times 10^{-5}$，权重衰减为零。我们采用余弦学习率调度，预热比例为 0.1。每卡批大小与梯度累积步数按各方法的内存需求调整，同时保持有效批大小为 128。蒸馏训练在四块 NVIDIA RTX PRO 6000 Blackwell Server Edition GPU 上进行。SFT 基线方法使用完整的任务专属语料，而不是 5 万条的蒸馏子集。具体而言，数学推理模型在完整的 MetaMathQA 语料上微调一轮，最大序列长度 2,048，学习率 $2\times 10^{-5}$；代码生成的 SFT 模型则在完整的 WizardCoder 语料上微调两轮，最大序列长度 2,048，学习率 $5\times 10^{-6}$。

| 方法 | 超参数 |
| --- | --- |
| SFT | – |
| Naive KD [^16] | KD 温度 $\tau=1$；CE/KD 损失权重 $\lambda_{\mathrm{CE}}=\lambda_{\mathrm{KD}}=1$ |
| SeqKD [^21] | – |
| ABKD [^33] | $\alpha$ - $\beta$ -散度参数 $(\alpha,\beta)=(0.2,0.7)$ |
| ResidualKD [^29] | 残差损失系数 $\lambda=0.5$；对齐空间维度 $d_{A}=64$；投影器预训练 $=10$ 轮；投影器学习率 $=10^{-3}$；投影器权重衰减 $=10^{-4}$ |
| 因果蒸馏 [^36] | KD 温度 $\tau=1$；CE/KD/因果损失权重 $\lambda_{\mathrm{CE}}=\lambda_{\mathrm{KD}}=\lambda_{\mathrm{causal}}=1$；对齐范围 $=$ 全部层；干预 token 比例 $=0.3$ |
| 电路蒸馏 [^32] | KD 温度 $\tau=1$；CE/KD/CKA 损失权重 $\lambda_{\mathrm{CE}}=\lambda_{\mathrm{KD}}=\lambda_{\mathrm{CKA}}=1$；功能映射样本数 $=200$；映射批大小 $=16$ |
| CSM [^20] | CSD 加权函数 $(w_{1},w_{2})=(p_{\mathrm{T}},p_{\mathrm{S}})$；KD 温度 $\tau=1$；CE/KD/CSD 损失权重 $\lambda_{\mathrm{CE}}=\lambda_{\mathrm{KD}}=\lambda_{\mathrm{CSD}}=1$ |
| AMiD [^30] | 混合几何参数 $\alpha=-3$（Qwen2-Math）与 $-5$（其余）；混合系数 $\lambda=0.1$；$\alpha$ - $\beta$ -散度参数 $(\alpha_{\mathrm{AB}},\beta_{\mathrm{AB}})=(0.2,0.7)$ |
| ULD [^4] | 模型温度 $\tau_{\mathrm{T}}=\tau_{\mathrm{S}}=1$；ULD 蒸馏因子 $\lambda=1.5$ |

表 7：实验中各基线方法采用的超参数。短横线表示未引入额外超参数。

对所有基线方法，我们沿用相应论文与已发布实现中的推荐设置；这些方法采用的超参数汇总于表 7。这些设置在四组模型对上共享。此外，表中未列出的参数沿用上文所述的通用训练配置。按标准 KD 实践 [^16] [^21]，Naive KD 与 Naive KD + RCD 使用 $\mathcal{L}_{\mathrm{base}}=\mathcal{L}_{\mathrm{CE}}+\mathcal{L}_{\mathrm{KD}}$，其中 $\mathcal{L}_{\mathrm{CE}}$ 是交叉熵损失，$\mathcal{L}_{\mathrm{KD}}$ 由式 (1) 定义。

对我们方法的两个变体（即 Naive KD + RCD 与 ABKD + RCD），我们在最大序列长度 1,024 的回答 token 上计算基础 KD 损失。我们使用批级 token 预算 $K_{H}=96$，并按 $\mathcal{M}_{\mathrm{T}}$ 下的预测熵选取回答位置。在每个选定位置上，我们只在该模型赋予最高概率的 10 个词表项上计算并对齐电路效果，因为低概率 token 不太可能成为下一个生成 token，把它们纳入 RCD 损失可能引入无关的训练信号。构建在 ABKD 之上的 RCD 变体使用 $(\alpha,\beta)=(0.2,0.7)$，与表 7 中 ABKD 方法采用的设置相同。对电路发现，我们每个模式使用 $n=1{,}000$ 对样本、$m=5$ 个插值点。此外，对每组师生对与每个 RCD 变体，我们在任务专属的留出验证集上评估各候选配置的最终检查点，该验证集含 200 个样本，数学推理取自 MetaMathQA，代码生成取自 WizardCoder；每个验证集都与对应的蒸馏训练集不相交。数学推理按 pass@1 准确率最高的配置选择；代码生成则选择参考回答 token 上验证交叉熵损失最低的配置。表 8 报告验证流程选出的超参数配置，其中 $K_{\mathrm{eg}}$、$\rho$ 与 $\lambda_{\mathrm{RCD}}$ 沿用第 4.1 节与第 4.2 节的定义。

| 模型对 | $\bm{\mathcal{L}_{\mathrm{base}}}$ | $\bm{K_{\mathrm{eg}}}$ | $\bm{\rho}$ | $\bm{\lambda_{\mathrm{RCD}}}$ |
|---|---|---|---|---|
| Qwen2.5-Math-7B-Instruct $\rightarrow$ Qwen2.5-Math-1.5B | Naive KD | $500$ | $0.2$ | $15$ |
|  | ABKD | $500$ | $0.2$ | $0.2$ |
| Qwen2-Math-7B-Instruct $\rightarrow$ Qwen2-Math-1.5B | Naive KD | $500$ | $1.0$ | $0.3$ |
|  | ABKD | $500$ | $1.0$ | $0.05$ |
| Qwen2.5-Coder-7B-Instruct $\rightarrow$ Qwen2.5-Coder-1.5B | Naive KD | $200$ | $0.8$ | $0.02$ |
|  | ABKD | $500$ | $1.0$ | $0.015$ |
| DeepSeek-Coder-6.7B-Instruct $\rightarrow$ DeepSeek-Coder-1.3B | Naive KD | $200$ | $1.0$ | $0.02$ |
|  | ABKD | $800$ | $0.8$ | $0.02$ |

表 8：所提 RCD 变体（即 Naive KD + RCD 与 ABKD + RCD）采用的超参数。

#### 评测细节

我们先把每个 LoRA 适配器合并进其初始检查点，再用 vLLM 以 bfloat16 精度在单块 GPU 上生成。对数学推理，我们使用官方 Qwen 思维链对话模板 [^44]，其系统指令要求模型逐步推理并把最终答案放在 `\boxed{}` 中。我们采用温度 0、top- $p=1$ 的贪心解码，每题生成一个回答，GSM8K 最多 512 个新 token，MATH 最多 1,024 个。对 GSM8K，我们从 boxed 表达式或最终答案标记中抽出最终数值答案，去除逗号等格式差异后与参考答案比较。对 MATH，我们抽出最终的 boxed 表达式，经 LaTeX 归一化、数值比较与符号等价性检查后判定正确性。对代码生成，我们使用 EvalPlus [^25] 提供的直接补全提示，每题贪心生成一个补全，最多 1,024 个新 token。EvalPlus 在基础与增广测试套件上执行所生成的程序，覆盖全部 164 道 HumanEval 题与 378 道经清洗的 MBPP 题。我们报告 HumanEval、HumanEval+、MBPP 与 MBPP+ 上的 pass@1 准确率，只有补全通过对应全部测试才计为正确。主实验中，我们对每种蒸馏方法报告三个随机种子上的均值与标准差。对每个种子，我们按模型对计算各评测基准准确率的算术平均；Avg. 列报告三个种子上这些逐种子平均值的均值与标准差。

## 附录 E 额外的消融研究

![](imgs/arxiv-2612-03091/theoretical_effect_alignment.png)

图 7：训练期间的效果对齐风险。

#### 理论结果的验证

为从实证上检验定理 2，我们在留出数据集上评估所发现电路的效果对齐风险。该对齐风险是式 (2) 中真值对齐风险 $R_{\mathrm{GT}}$ 的代理。图 8 展示训练期间的风险动态，显示 RCD 平均把风险从 12.24 降到 0.64，而 Naive KD 下的风险最终为 13.27。这一对比从实证上印证了效果对齐的泛化性，也说明朴素 KD 未能从教师的固有推理模式中学习。

#### 参数敏感性

图 8 考察 RCD 在 Qwen2.5-Math 系列上对超参数 $\rho$、$\lambda_{\mathrm{RCD}}$ 与 $K_{\mathrm{eg}}$ 的敏感性。总体而言，RCD 对 $\rho$ 与 $\lambda_{\mathrm{RCD}}$ 的取值是稳健的，因为它在 $\rho\in[0.2,1.0]$ 与 $\lambda_{\mathrm{RCD}}\in[0.1,20]$ 的宽范围内都保持了强性能。此外，当 $K_{\mathrm{eg}}$ 超过 300 后 RCD 的性能保持稳定，$K_{\mathrm{eg}}\in[400,1000]$ 时性能变化很小。值得注意的是，$K_{\mathrm{eg}}=500$ 取得最高的平均准确率 75.97%。这些结果表明 RCD 不需要精细的超参数调优。

#### RCD 的电路保持性

我们进一步评估 RCD 在保持模型固有推理电路方面的有效性。为此，我们比较蒸馏前后所发现电路之间的 Jaccard 相似度。如图 9 所示，RCD 保留了蒸馏前发现的前 11 条边。此外，在 top-574 设置下，RCD 的 Jaccard 相似度比 Naive KD 高 7.68%。这些结果表明，所提推理电路蒸馏策略能有效保持学生固有推理电路中的关键边。

![](imgs/arxiv-2612-03091/circuit_preservation.svg)
![](imgs/arxiv-2612-03091/sensitivity_analysis.svg)

> **译者注**：原页此处两张图的排列与图注顺序不一致——紧接的「图 8：Naive KD + RCD 对 $\rho$、$\lambda_{\mathrm{RCD}}$ 与 $K_{\mathrm{eg}}$ 的敏感性……」对应的是第二张图 `sensitivity_analysis`，而「图 9：蒸馏前后所发现的 top-$K$ 边电路之间的 Jaccard 相似度」对应的是第一张图 `circuit_preservation`。译文保持原页的图片先后顺序与图注原文，未调换。

图 8：Naive KD + RCD 在 Qwen2.5-Math 系列上对 $\rho$、$\lambda_{\mathrm{RCD}}$ 与 $K_{\mathrm{eg}}$ 的敏感性。虚线表示 Naive KD 方法，红色星号表示采用的设置。

图 9：蒸馏前后所发现的 top- $K$ 边电路之间的 Jaccard 相似度。

| 方法 | Qwen2-Math-7B-Instruct $\rightarrow$ Qwen2-Math-1.5B |   |   |
|---|---|---|---|
|  | GSM8K | MATH | 平均 |
| $\mathcal{M}_{\mathrm{T}}$ | 87.95 | 70.70 | 79.32 |
| $\mathcal{M}_{\mathrm{S}}$ | 31.69 | 20.48 | 26.09 |
| 固定回答与学生生成输出（SGO） |  |  |  |
| DistiLLM-2 (Ko et al., 2025) | 79.15 | 55.56 | 67.36 |
| DistiLLM-2 + RCD | 79.00 | 56.48 | 67.74 |

| 方法 | DeepSeek-Coder-6.7B-Instruct $\rightarrow$ DeepSeek-Coder-1.3B |   |   |   |   |
|---|---|---|---|---|---|
|  | HumanEval | HumanEval+ | MBPP | MBPP+ | 平均 |
| $\mathcal{M}_{\mathrm{T}}$ | 71.34 | 62.20 | 77.78 | 67.46 | 69.69 |
| $\mathcal{M}_{\mathrm{S}}$ | 32.93 | 26.83 | 57.41 | 48.15 | 41.33 |
| 固定回答与学生生成输出（SGO） |  |  |  |  |  |
| DistiLLM-2 (Ko et al., 2025) | 37.80 | 32.32 | 60.85 | 48.94 | 44.98 |
| DistiLLM-2 + RCD | 38.41 | 32.93 | 60.32 | 49.47 | 45.28 |
| 仅固定回答 |  |  |  |  |  |
| ABKD + RCD | 38.41 | 31.71 | 62.96 | 52.12 | 46.30 |

表 9：与 DistiLLM-2 在数学推理与代码生成上的比较。我们报告 pass@1 准确率（%），在每个 SGO 区块内，每列较优结果以粗体显示。

#### 与使用学生生成输出（SGO）的方法的比较

为评估 RCD 是否也能改进使用学生生成输出的蒸馏，我们把它集成进 DistiLLM-2 [^22]——该方法常被用作学生生成输出蒸馏的基线。实验考虑的任务是数学推理与代码生成。对每个查询，我们分别在固定训练回答与学生生成的输出上计算 RCD 损失，分别记为 $\mathcal{L}_{\mathrm{RCD}}^{\mathrm{fix}}$ 与 $\mathcal{L}_{\mathrm{RCD}}^{\mathrm{SGO}}$。令 $w_{\mathrm{fix}}$ 与 $w_{\mathrm{SGO}}$ 表示 DistiLLM-2 中赋予相应蒸馏损失的权重，我们用相同权重构造组合目标 $\mathcal{L}=\mathcal{L}_{\mathrm{D2}}+\lambda_{\mathrm{RCD}}(w_{\mathrm{fix}}\mathcal{L}_{\mathrm{RCD}}^{\mathrm{fix}}+w_{\mathrm{SGO}}\mathcal{L}_{\mathrm{RCD}}^{\mathrm{SGO}})$，其中 $\mathcal{L}_{\mathrm{D2}}$ 是 DistiLLM-2 的原始目标。实证上，我们对 Qwen2-Math 模型系列取 $(K_{\mathrm{eg}},\rho,\lambda_{\mathrm{RCD}})=(200,0.2,0.2)$，对 DeepSeek-Coder 模型系列取 $(K_{\mathrm{eg}},\rho,\lambda_{\mathrm{RCD}})=(200,0.5,0.03)$。

实验结果见表 9：在使用 SGO 的对比方法中，DistiLLM-2 + RCD 在两种设置下都取得最高的平均准确率。具体而言，RCD 把 DistiLLM-2 的平均准确率在数学推理上从 67.36% 提高到 67.74%，在代码生成上从 44.98% 提高到 45.28%。这些结果表明 RCD 对学生生成输出的蒸馏同样有益。对代码生成，只用固定数据训练的 ABKD + RCD 取得了更高的平均准确率 46.30%，优于同时使用固定回答与 SGO 的 DistiLLM-2 与 DistiLLM-2 + RCD。

#### 运行时分析

所提 RCD 需要对每个模型额外做一次前向传播，以测量衰减推理电路所引起的 logit 变化量。尽管有这一额外计算，RCD 的计算开销仍与基线方法相当。图 10 比较了所有方法的性能与运行时（两者都在四组师生模型对上取平均）。从图中可以看到，ABKD + RCD 取得 62.50 的最高总体性能，平均运行时 1.49 小时，明显快于因果蒸馏（1.88 小时）、ResidualKD（2.45 小时）与 SFT（2.76 小时）。因此它位于经验帕累托前沿上，在性能与运行时之间提供了有利的折衷。

值得说明的是，我们所报告的方法运行时不包含电路发现的时间。对固定任务与发现配置，电路刻画的是预训练教师的能力，且由于教师模型参数保持固定，电路可在多次蒸馏运行间复用。对每个模型，电路发现在单块 NVIDIA RTX PRO 6000 GPU 上进行。具体而言，对 Qwen2.5-Math 模型系列，全部三个模式的电路发现在 1.5B 模型上约耗时 17 分钟，在 7B 模型上约耗时 1 小时 14 分钟。

![](imgs/arxiv-2612-03091/performance_runtime.svg)

图 10：在四组模型配置上取平均的性能–运行时折衷。星号表示 ABKD + RCD，虚线表示经验帕累托前沿。

[^1]: **Agarwal et al. (2024)** R. Agarwal, N. Vieillard, Y. Zhou, P. Stanczyk, S. Ramos Garea, M. Geist, and O. Bachem On-policy distillation of language models: learning from self-generated mistakes. In International Conference on Learning Representations, Vol. 2024, pp. 21246–21263. Cited by: §2.2.

[^2]: **Austin et al. (2021)** J. Austin, A. Odena, M. Nye, M. Bosma, H. Michalewski, D. Dohan, E. Jiang, C. Cai, M. Terry, Q. Le, et al. Program synthesis with large language models. arXiv preprint arXiv:2108.07732. Cited by: 6th item.

[^3]: **Bhaskar et al. (2024)** A. Bhaskar, A. Wettig, D. Friedman, and D. Chen Finding transformer circuits with edge pruning. In Advances in Neural Information Processing Systems, Vol. 37, pp. 18506–18534. Cited by: §1.

[^4]: **Boizard et al. (2025)** N. Boizard, K. E. Haddad, C. HUDELOT, and P. Colombo Towards cross-tokenizer distillation: the universal logit distillation loss for LLMs. Transactions on Machine Learning Research. External Links: ISSN 2835-8856 Cited by: Table 7, §4.2, Table 1, §5.1, Table 2, Table 2.

[^5]: **Chen et al. (2021a)** M. Chen, J. Tworek, H. Jun, Q. Yuan, H. P. d. O. Pinto, J. Kaplan, H. Edwards, Y. Burda, N. Joseph, G. Brockman, et al. Evaluating large language models trained on code. arXiv preprint arXiv:2107.03374. Cited by: 5th item.

[^6]: **Chen et al. (2021b)** P. Chen, S. Liu, H. Zhao, and J. Jia Distilling knowledge via knowledge review. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 5008–5017. Cited by: §2.2.

[^7]: **Cobbe et al. (2021)** K. Cobbe, V. Kosaraju, M. Bavarian, M. Chen, H. Jun, L. Kaiser, M. Plappert, J. Tworek, J. Hilton, R. Nakano, et al. Training verifiers to solve math word problems. arXiv preprint arXiv:2110.14168. Cited by: 2nd item.

[^8]: **Conmy et al. (2023)** A. Conmy, A. Mavor-Parker, A. Lynch, S. Heimersheim, and A. Garriga-Alonso Towards automated circuit discovery for mechanistic interpretability. Advances in Neural Information Processing Systems 36, pp. 16318–16352. Cited by: §2.1.

[^9]: **Dutta et al. (2024)** S. Dutta, J. Singh, S. Chakrabarti, and T. Chakraborty How to think step-by-step: a mechanistic understanding of chain-of-thought reasoning. Transactions on Machine Learning Research. Cited by: §1, §4.1.

[^10]: **Geva et al. (2023)** M. Geva, J. Bastings, K. Filippova, and A. Globerson Dissecting recall of factual associations in auto-regressive language models. In Proceedings of the Conference on Empirical Methods in Natural Language Processing, pp. 12216–12235. Cited by: §4.1.

[^11]: **Gibson et al. (2026)** C. Gibson, W. Cui, and G. Reddy Distinct mechanisms underlying in-context learning in transformers. arXiv preprint arXiv:2604.12151. Cited by: §1, §4.

[^12]: **Guo et al. (2025)** D. Guo, D. Yang, H. Zhang, J. Song, P. Wang, Q. Zhu, R. Xu, R. Zhang, S. Ma, X. Bi, et al. DeepSeek-R1 incentivizes reasoning in LLMs through reinforcement learning. Nature 645 (8081), pp. 633–638. Cited by: §2.2.

[^13]: **Hanna et al. (2024)** M. Hanna, S. Pezzelle, and Y. Belinkov Have faith in faithfulness: going beyond circuit overlap when finding model mechanisms. arXiv preprint arXiv:2403.17806. Cited by: §1, §2.1, §4.1, §5.2.

[^14]: **Haskins and Adams (2025)** R. Haskins and B. Adams Distilled circuits: a mechanistic study of internal restructuring in knowledge distillation. arXiv preprint arXiv:2505.10822. Cited by: §1, §2.1, §2.2, §4.

[^15]: **Hendrycks et al. (2021)** D. Hendrycks, C. Burns, S. Kadavath, A. Arora, S. Basart, E. Tang, D. Song, and J. Steinhardt Measuring mathematical problem solving with the MATH dataset. Advances in Neural Information Processing Systems. Cited by: 3rd item.

[^16]: **Hinton et al. (2015)** G. Hinton, O. Vinyals, and J. Dean Distilling the knowledge in a neural network. arXiv preprint arXiv:1503.02531. Cited by: §D.2, Table 7, §1, §3, Table 1, §5.1, Table 2, Table 2.

[^17]: **Hu et al. (2022)** E. J. Hu, Y. Shen, P. Wallis, Z. Allen-Zhu, Y. Li, S. Wang, L. Wang, and W. Chen LoRA: low-rank adaptation of large language models. In International Conference on Learning Representations, Cited by: §D.2.

[^18]: **Hui et al. (2024)** B. Hui, J. Yang, Z. Cui, J. Yang, D. Liu, L. Zhang, T. Liu, J. Zhang, B. Yu, K. Lu, et al. Qwen2.5-coder technical report. arXiv preprint arXiv:2409.12186. Cited by: §5.1.

[^19]: **Kaplan et al. (2020)** J. Kaplan, S. McCandlish, T. Henighan, T. B. Brown, B. Chess, R. Child, S. Gray, A. Radford, J. Wu, and D. Amodei Scaling laws for neural language models. arXiv preprint arXiv:2001.08361. Cited by: §1.

[^20]: **Kim et al. (2026)** Y. Kim, D. Shin, M. Kang, B. Na, and I. Moon Distillation of large language models via concrete score matching. In International Conference on Learning Representations, Vol. 2026, pp. 16649–16682. Cited by: Table 7, Table 1, §5.1, Table 2, Table 2.

[^21]: **Kim and Rush (2016)** Y. Kim and A. M. Rush Sequence-level knowledge distillation. In Proceedings of the 2016 Conference on Empirical Methods in Natural Language Processing, pp. 1317–1327. Cited by: §D.2, Table 7, Table 1, §5.1, Table 2, Table 2.

[^22]: **Ko et al. (2025)** J. Ko, T. Chen, S. Kim, T. Ding, L. Liang, I. Zharkov, and S. Yun DistiLLM-2: a contrastive approach boosts the distillation of LLMs. In International Conference on Machine Learning, Cited by: §D.2, Appendix E, Table 9, Table 9, §1, §1, §2.2, §3, §3, §5.1, §5.2.

[^23]: **Li et al. (2026)** Y. Li, Y. Zuo, B. He, J. Zhang, C. Xiao, C. Qian, T. Yu, H. Gao, W. Yang, Z. Liu, et al. Rethinking on-policy distillation of large language models: phenomenology, mechanism, and recipe. arXiv preprint arXiv:2604.13016. Cited by: §1.

[^24]: **Li et al. (2025)** Y. Li, X. Yue, Z. Xu, F. Jiang, L. Niu, B. Y. Lin, B. Ramasubramanian, and R. Poovendran Small models struggle to learn from strong reasoners. In Findings of the Association for Computational Linguistics, pp. 25366–25394. Cited by: §1.

[^25]: **Liu et al. (2023)** J. Liu, C. S. Xia, Y. Wang, and L. Zhang Is your code generated by ChatGPT really correct? rigorous evaluation of large language models for code generation. In Advances in Neural Information Processing Systems, Vol. 36. Cited by: 5th item, 6th item, §D.2.

[^26]: **Luo et al. (2024)** Z. Luo, C. Xu, P. Zhao, Q. Sun, X. Geng, W. Hu, C. Tao, J. Ma, Q. Lin, and D. Jiang Wizardcoder: empowering code large language models with evol-instruct. In International Conference on Learning Representations, Vol. 2024, pp. 27168–27188. Cited by: 4th item, §5.1.

[^27]: **Méloux et al. (2026)** M. Méloux, F. Portet, and M. Peyrard Mechanistic interpretability as statistical estimation: a variance analysis. In International Conference on Machine Learning, Vol. 306. Cited by: §4.1, §5.2.

[^28]: **Mueller et al. (2025)** A. Mueller, A. Geiger, S. Wiegreffe, D. Arad, I. Arcuschin, A. Belfki, Y. S. Chan, J. F. Fiotto-Kaufman, T. Haklay, M. Hanna, J. Huang, R. Gupta, Y. Nikankin, H. Orgad, N. Prakash, A. Reusch, A. Sankaranarayanan, S. Shao, A. Stolfo, M. Tutek, A. Zur, D. Bau, and Y. Belinkov MIB: a mechanistic interpretability benchmark. In International Conference on Machine Learning, Vol. 267, pp. 45069–45108. Cited by: §5.2.

[^29]: **On et al. (2026)** T. On, H. Pei, L. Lausen, and G. Karypis Knowledge distillation for large language models through residual learning. In International Conference on Learning Representations, Cited by: Table 7, §1, Table 1, §5.1, Table 2, Table 2.

[^30]: **Shin et al. (2026)** D. Shin, Y. Kim, S. Jo, B. Na, and I. Moon AMiD: knowledge distillation for LLMs with $\alpha$ -mixture assistant distribution. In International Conference on Learning Representations, Cited by: Table 7, Table 1, §5.1, Table 2, Table 2.

[^31]: **Syed et al. (2024)** A. Syed, C. Rager, and A. Conmy Attribution patching outperforms automated circuit discovery. In Proceedings of the 7th BlackboxNLP Workshop: Analyzing and Interpreting Neural Networks for NLP, pp. 407–416. Cited by: §2.1, §4.1.

[^32]: **Wadhwa et al. (2025)** S. Wadhwa, S. Amir, and B. C. Wallace Circuit distillation. arXiv preprint arXiv:2509.25002. Cited by: Appendix A, Table 7, §1, §2.2, Table 1, §5.1, Table 2, Table 2.

[^33]: **Wang et al. (2025a)** G. Wang, Z. Yang, Z. Wang, S. Wang, Q. Xu, and Q. Huang ABKD: pursuing a proper allocation of the probability mass in knowledge distillation via $\alpha$ - $\beta$ -divergence. In International Conference on Machine Learning, Cited by: Table 7, §1, §3, §4.2, Table 1, §5.1, §5.1, Table 2, Table 2.

[^34]: **Wang et al. (2022)** K. Wang, A. Variengien, A. Conmy, B. Shlegeris, and J. Steinhardt Interpretability in the wild: a circuit for indirect object identification in gpt-2 small. arXiv preprint arXiv:2211.00593. Cited by: §2.1, §4.1.

[^35]: **Wang et al. (2025b)** S. Wang, L. Yu, C. Gao, C. Zheng, S. Liu, R. Lu, K. Dang, X. Chen, J. Yang, Z. Zhang, Y. Liu, A. Yang, A. Zhao, Y. Yue, S. Song, B. Yu, G. Huang, and J. Lin Beyond the 80/20 rule: high-entropy minority tokens drive effective reinforcement learning for LLM reasoning. In Advances in Neural Information Processing Systems, Cited by: §4.2, §5.2.

[^36]: **Wu et al. (2022)** Z. Wu, A. Geiger, J. Rozner, E. Kreiss, H. Lu, T. Icard, C. Potts, and N. Goodman Causal distillation for language models. In Proceedings of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, pp. 4288–4295. Cited by: Table 7, §2.2, Table 1, §5.1, Table 2, Table 2.

[^37]: **Xu et al. (2024)** C. Xu, Q. Sun, K. Zheng, X. Geng, P. Zhao, J. Feng, C. Tao, Q. Lin, and D. Jiang WizardLM: empowering large pre-trained language models to follow complex instructions. In International Conference on Learning Representations, Vol. 2024, pp. 30745–30766. Cited by: 4th item, §5.1.

[^38]: **Yang et al. (2024)** A. Yang, B. Zhang, B. Hui, B. Gao, B. Yu, C. Li, D. Liu, J. Tu, J. Zhou, J. Lin, et al. Qwen2.5-math technical report: toward mathematical expert model via self-improvement. arXiv preprint arXiv:2409.12122. Cited by: §5.1.

[^39]: **Yang et al. (2022)** Z. Yang, Z. Li, X. Jiang, Y. Gong, Z. Yuan, D. Zhao, and C. Yuan Focal and global knowledge distillation for detectors. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 4643–4652. Cited by: §2.2.

[^40]: **Yu et al. (2024)** L. Yu, W. Jiang, H. Shi, J. YU, Z. Liu, Y. Zhang, J. Kwok, Z. Li, A. Weller, and W. Liu MetaMath: bootstrap your own mathematical questions for large language models. In International Conference on Learning Representations, Cited by: 1st item, §5.1.

[^41]: **Zhang et al. (2023)** C. Zhang, Y. Yang, J. Liu, J. Wang, Y. Xian, B. Wang, and D. Song Lifting the curse of capacity gap in distilling language models. In Proceedings of the Association for Computational Linguistics, pp. 4535–4553. Cited by: §1.

[^42]: **Zhang and Nanda (2024)** F. Zhang and N. Nanda Towards best practices of activation patching in language models: metrics and methods. In International Conference on Learning Representations, Cited by: §2.1.

[^43]: **Zhao et al. (2022)** B. Zhao, Q. Cui, R. Song, Y. Qiu, and J. Liang Decoupled knowledge distillation. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 11953–11962. Cited by: §2.2.

[^44]: <https://github.com/QwenLM/Qwen2.5-Math>
