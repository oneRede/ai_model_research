---
title: "揭秘语言模型的强化学习后训练"
sourceTitle: "Demystifying Reinforcement Learning Post-Training of Language Models"
sourceUrl: "https://arxiv.org/html/2608.24949v1"
sourceArxivId: "2608.24949"
authors: "Donovan Clay, Saket Gollapudi, Sankar Harilal, Min Jang, Jacob Morrison, Sewoong Oh, Natasha Jaques"
publishDate: "2026-08-24"
language: "zh-CN"
sourceLanguage: "en"
pipelineRunId: "batch-20260828-arxiv-2608-24949"
pipelineSource: "translate/batch-20260828-arxiv-2608-24949/works-ready/arxiv-2608-24949-translation.md"
translatedAt: "2026-08-28"
sourceFigureCount: 9
---

# 揭秘语言模型的强化学习后训练

**作者**：Donovan Clay, Saket Gollapudi, Sankar Harilal, Min Jang, Jacob Morrison, Sewoong Oh, Natasha Jaques<sup>*</sup>  
**机构**：University of Washington; Allen Institute for AI  
<sup>*</sup> Equal contributions

###### 摘要

强化学习（Reinforcement Learning, RL）后训练（post-training）已成为增强大语言模型（Large Language Models, LLMs）能力的强大框架，带来了令人印象深刻的推理、数学和编码能力。然而对于许多研究者和从业者而言，经典 RL 背后的原理仍是一个"黑盒"。在本研究中，我们解构了 RL 后训练算法，逐步调查每个环节，以阐明表象之下实际发生的机制。通过在受控且简化的环境中使用可验证奖励（Verifiable Rewards）隔离 RL 的机制，我们考察了 RL 结果如何被基础模型的先验分布、奖励信号的粒度、提示分布的多样性以及模型规模所塑造。我们使用策略输出分布的熵作为透镜，比较通过预训练、监督微调（SFT）和 RL 后训练所学习的分布，揭示每个阶段如何塑造模型的确定性。我们的研究阐明了这些选择如何相互作用以影响后训练的成功。例如，我们展示了所谓"虚假奖励"（spurious rewards，随机或错误的奖励信号）的效果取决于用于后训练的提示分布。我们还提供了关于 RL 后训练的成功为何依赖于基础模型是否已在期望行为上分配了足够的概率质量（probability mass）的洞察，将其与 RL 中探索（exploration）的经典概念相联系。最终，我们提供这份基础读物作为 NLP 社区中希望将 RL 作为工具纳入其工具箱的人员的资源。<sup>†</sup>

## 1 引言

强化学习（RL）已迅速崛起为后训练大语言模型（LLMs）的主导框架，被证明对于使模型与人类意图对齐、增强推理能力和确保安全性至关重要 [^16] [^9] [^10]。

然而，其快速普及，加上理解 LLMs 的 RL 后训练需要在经典 RL 和 NLP 两方面的深厚专业知识，已导致文献中对其机制和能力产生了若干误解。

我们提供本文作为对 RL 后训练机制的深入研究。Figure 1 给出了后训练算法的概览。在高层面上，这是一个迭代过程，使用可能不可微的奖励信号来塑造 LLM 的输出分布。其工作流程为：给定一个提示（prompt），从模型中采样响应，根据响应质量分配标量奖励，然后调整模型参数以鼓励更高奖励的响应。我们的目标是通过精心控制的实验研究该算法的每个组件，展示操纵基础模型分布、提示分布和奖励函数如何诱导后训练模型成功率的变化。

![Refer to caption](imgs/arxiv-2608-24949/img-001-rl_overview.png)

Figure 1: RL 后训练过程概览。我们的实验隔离了基础分布（Base Distribution）、提示分布（Prompt Distribution, $\mathcal{D}$）和奖励函数（Reward Function, $r$）的具体影响。我们将算法变化排除在范围之外，转而参考关于 RL 算法选择和增强性能的工程技术的大量现有研究（例如参见 13）

我们得出的一些结论对于已精通 RL 的研究者而言可能显而易见。然而，我们指出 LLMs 的 RL 后训练的若干方面使其有别于经典 RL，需要特别关注。首先，RL 后训练不需要从零开始探索以发现高奖励行为，而是利用强先验知识。正在学习的策略（policy）用基础语言模型初始化，并被约束保持接近该基础参考策略（reference policy），以防止语言漂移（language drift） [^11]。正如我们将展示的，基础模型的分布对后训练结果施加了强烈影响。其次，后训练试图修改词元（token）级别的概率，通常使用话语（utterance）或回合（turn）级别的奖励。优化多回合对话的行为可能轻易涉及超过 10,000+ 动作（actions）的序列，而过去经典 RL 中的高影响力成功案例仅限于 250-3000 个动作 [^21] [^26]。因此，后训练代表了 RL 在前所未有规模上的应用，由于底层语言模型的复杂性，有时会表现出令人惊讶和违反直觉的结果 [^12]。

由于 KL 约束（KL-constraint），LLMs 的后训练可以理解为在预训练分布内重新分配概率质量。为了分析这些分布偏移，我们在整个训练过程中跟踪策略的熵（entropy），以及分配给某些感兴趣行为的概率质量，这使我们能够直接比较预训练、SFT 和 DPO 各自如何塑造模型的输出分布，以及每种方法对破坏的抵抗力如何。

虽然先前的工作已研究了 RL 通过将概率质量重新分配给基础模型行为来学习什么 [^32] [^17] [^30] [^1]，但我们的目标是研究这种情况为何以及何时发生，方法是通过实验操纵基础模型分布。

为了展示这些现象，我们使用了一个受控的序列生成设置，其中可以精确测量概率偏移和任务成功。我们利用玩具 RLVR 任务（产生目标字符串和解决数学问题）来系统地变化基础模型的预训练分布。使用 SFT，我们增加基础模型中目标字符串的概率（SFT+），也可以否定该过程以破坏基础模型中的这一知识（SFT-）。在不同规模的模型中，我们分析这些干预如何在不同奖励信号（包括稀疏奖励、密集奖励和随机奖励）以及不同提示分布（包括狭窄的推理数据集和用于 Tulu-3 的广泛预训练分布 [^14]）下影响后训练。虽然这一设置经过简化，但它使我们能够精确分析基础模型分布等因素如何影响结果——这种分析在全规模 LLM 后训练中是不可能的。综合来看，这些结果提供了对 RL 后训练机制更清晰的理解。我们希望本文能够作为有用的入门指南，帮助那些希望在该领域获得更多专业知识或深化对如何开发更有效后训练流程理解的人员。

## 2 相关工作

RL 后训练已被证明对 LLM 推理和对齐高度有效 [^9] [^14] [^16]。然而，最近的工作浮现出看似矛盾的发现和误解，我们的实验旨在澄清这些问题。

例如，[^20] 展示了一个令人惊讶的结果：对于某个特定基础模型家族，使用虚假奖励（随机或错误的奖励）的 RL 仍然可以在数学基准测试上产生性能提升。这导致一些人怀疑许多后训练的成功可能归因于这种"虚假"现象。相比之下，我们的框架表明，这种效果由提示分布控制：将训练限制在狭窄的提示分布可以改善该领域内的性能（如果模型已为正确答案分配高概率），而在广泛的提示分布上使用随机奖励训练会增加策略熵并降低能力。

与此同时，问题出现了：RL 是否能够训练模型学习新行为，或者它是否仅仅提升基础模型中已存在的正确行为 [^31]。出色的工作表明，像 DPO（Direct Preference Optimization，直接偏好优化）这样在固定数据集上操作的离线方法倾向于将概率质量集中在基础模型中已具有高似然的响应上 [^18]。但对于在训练时探索以生成新数据的在线 RL，这是否成立？

虽然先前的工作已研究了 RL 通过将概率质量重新分配给基础模型行为来学习什么 [^32] [^17] [^30] [^1]，但我们的目标是研究这种情况为何以及何时发生，方法是通过实验操纵基础模型分布。我们发现（不出所料），在基础模型中采样给定响应的概率强烈影响该响应通过后训练可以多容易地被学习，因为基础模型的分布影响后训练期间采样的响应，从而影响 RL 所需的探索质量。换句话说，初始概率可忽略不计的行为难以被发现和强化，这一观点与"覆盖原则"（Coverage Principle） [^3] 等理论框架相一致。

然而，我们展示了这一限制严格限于稀疏奖励设置。使用足够密集且正确的奖励函数，RL 后训练可以成功教会模型在基础模型中支持可忽略不计的新行为。虽然这一结果在经典 RL 中是众所周知的 [^8]，但在最近的后训练文献中已受到严重质疑 [^31] [^20] [^28] [^32] [^27]。通过系统地变化这些组件，我们的工作调和了这些看似矛盾的发现。有关全面的文献综述，请参见附录 B。

## 3 背景：语言模型的强化学习

我们将文本生成过程形式化为有限时间范围马尔可夫决策过程（Markov Decision Process, MDP），定义为元组 $\mathcal{M}=\langle\mathcal{S},\mathcal{A},\mathcal{T},r,T\rangle$。这里，$\mathcal{S}$ 是可能状态的集合，$\mathcal{A}$ 是可能动作的集合，$r:\mathcal{S}\mapsto\mathbb{R}$ 是奖励函数，$T\in\mathbb{Z}_{+}$ 是有限规划时间步长。转移函数为 $\mathcal{T}:\mathcal{S}\times\mathcal{A}\times\mathcal{S}\mapsto[0,1]$，它定义了给定动作 $a_{t}$ 和状态 $s_{t}$ 到达状态 $s_{t+1}$ 的概率。请注意，对于在与人类用户的交互式对话中部署的 LLM，$\mathcal{T}$ 取决于人类的策略和响应。因此，为了实现精确分析，我们将重点限制在基于可验证奖励的强化学习（RLVR, Reinforcement Learning with Verifiable Rewards）设置上。在此设置中，我们学习一个自回归 LLM 策略（$\pi_{\theta}$），并将这些定义映射如下：

- 状态（$\mathcal{S}$）：长度最多为 $T$ 的所有可能词元序列（提示 $x$ 加上到目前为止生成的 $y$ 的词元）。
- 动作（$\mathcal{A}$）：模型的词汇表（每个可能的下一个词元）。
- 转移（$\mathcal{T}$）：将下一个词元附加到当前上下文的确定性步骤，即 $s_{t+1}\leftarrow s_{t}\oplus a_{t}$（其中 $\oplus$ 是连接运算符）。
- 时间步长（$T$）：模型的最大词元生成限制。
- 奖励函数 $r(s)$：应用于生成序列的确定性验证器（例如，数学的二元正确性）。

虽然这一形式化与对 $\mathcal{M}$ 上顺序决策的经典 RL 观点一致，但文本生成的结构引入了一个显著简化的确定性系统，在序列级别而非中间步骤分配可验证奖励。从 RL 的角度来看，这对应于上下文赌博机（contextual bandit）的简化设置；通过 NLP 的透镜，问题通常被视为学习完整序列上的概率分布，其中 RL 后训练有效地根据奖励信号重塑这一分布。

过程奖励模型（Process Reward Models, PRMs）：评估中间推理步骤并为逻辑里程碑授予部分信用，实现步骤级别的信用分配。正如我们将展示的，这可以实现迭代地重塑模型的输出分布，以探索在基础模型中概率较低的行为，因此在稀疏奖励设置中不会被探索或学习。

策略学习：在后训练期间，语言模型充当随机策略 $\pi_{\theta}(y|x)$，由权重 $\theta$ 参数化。模型在从数据集 $\mathcal{D}$ 中抽取的提示 $x$ 的情况下生成词元序列 $y=(y_{1},y_{2},...,y_{T})$。目标是最大化期望奖励 $r(x,y)$，同时保持与参考策略 $\pi_{\text{ref}}$（通常是初始 SFT 模型）的接近性，以防止奖励破解和语言流畅性的退化 [^11]。形式上，目标是：

$$
U(\pi_{\theta})=\mathbb{E}_{x\sim{\cal D},y\sim\pi_{\theta}}\Big[\frac{1}{c}r(x,y)-D_{\rm KL}(\pi_{\theta}\|\pi_{\rm ref})\Big]
$$

其中 ${\cal D}$ 是提示数据集，$D_{KL}$ 表示 KL 散度（Kullback-Leibler divergence），$c$ 是缩放常数，$\pi_{\theta}=\pi_{\theta}(\cdot|x)$ 和 $\pi_{\rm ref}=\pi_{\rm ref}(\cdot|x)$ 都以提示 $x$ 为条件。

## 4 RL 后训练的机制

RL 后训练算法（Figure 1）依赖三个组件：基础模型、奖励函数和精选的提示数据集。为了系统地调查每个元素如何影响学习动态，我们在受控的 NLP 沙盒中进行了两个有针对性的实验阶段。第一阶段通过训练模型可靠地生成特定目标字符串 $\tau$（4.1-4.2 节）来隔离基础模型分布与奖励函数之间的交互。第二阶段（4.3 节）考察虚假奖励训练的效果如何被提示数据集调节。

### 4.1 实验设计：操纵基础分布

为了隔离模型学习的基础分布如何塑造 RL 动态（Figure 1, Line 2），我们系统地操纵基础模型中目标行为的初始概率。我们在两个不同的设置中评估这一点：受控的序列生成沙盒和组合数学推理环境。在两个任务中，我们建立三种不同的初始化变体，以精确测量参考策略的初始覆盖如何决定 RL 成功。Base 模型是未修改的基础模型（我们测试了 OLMo 3、Qwen2-7B、Qwen3-1.7B、Qwen2.5-7B-Instruct）。

SFT+ 模型是在正确目标行为上微调的基础模型，以人为地增加期望序列的先验概率。SFT- 模型是在相反目标上微调的基础模型：通过最大化目标行为的交叉熵损失来抑制采样目标行为的概率至接近 0%。

目标字符串生成。在我们的序列生成沙盒中，我们专注于产生精确字符串 $\tau$ 的目标行为，使得可以精确测量该行为在特定模型中的概率，并轻松验证 RL 成功。我们从生成电影引语 $\tau=$ "life is like a box of chocolates you never know what youre gonna get" 开始。为了获得产生 $\tau$ 的不同概率的基础模型，我们使用 SFT+/-，其中模型被训练在 20% 的时间内产生目标引语 $\tau$，并在 80% 的样本上产生从 Cornell Movie-Dialogs Corpus [^7] 中采样的其他随机引语，以防止灾难性遗忘。

RLVR 推理。为了证明覆盖原则扩展到复杂问题解决，我们将此设置扩展到使用 AIME 2025 数据集中的问题（问题 4）的多步骤数学推理：找到有序对 $(x,y)$ 的数量，其中 $x$ 和 $y$ 都是 $-100$ 和 $100$ 之间（包括）的整数，使得：$12x^{2}-xy-6y^{2}=0$。然后我们可以评估基础模型在若干样本（128）中获得正确答案（117）的概率，并再次使用类似的 SFT+/- 训练在正确答案上实验性地操纵这一概率。

### 4.2 奖励函数：从稀疏到密集

应用 RLVR 的一个关键挑战是用于更新策略的奖励信号的稀疏性（Figure 1, Line 6）。在可验证任务中，奖励通常是二元的，并且仅在序列级别应用。对于我们的序列生成任务，$r_{\text{sparse}}(y)=\mathds{1}\{\tau\subseteq y\}$，并应用长度惩罚以防止通过"冗余生成"进行奖励破解 [^5]。对于数学推理任务，稀疏奖励保持严格的二元验证器，如果最终提取的答案与真实答案完全匹配则分配 1，否则为 0。

严格的稀疏性造成了严重的探索瓶颈：如果参考策略 $\pi_{\theta}$ 对目标分配接近零的概率，模型可能永远不会产生 $\tau$，因此接收不到学习信号。这反映了像 DeepSeek-R1 [^9] 这样的系统中的探索挑战，其中模型除非长思维链产生精确的正确答案，否则会收到零奖励。

密集奖励：编辑距离。经典 RL 经常训练随机初始化的策略执行复杂的新任务 [^6] [^29] [^4]。因此，我们假设如果提供密集奖励（奖励塑形），LLMs 同样可以学习基础概率极小的行为，这可以通过提供对增量近似的反馈来缓解探索瓶颈。因此，我们为两个任务实现了密集奖励代理。对于序列生成，我们使用 Levenshtein 距离作为密集反馈的代理：

$$
D(i,j)=\begin{cases}\max(i,j),&\text{if }i\text{ or }j=0,\\[4.0pt]
\min\left\{\begin{aligned} &D(i-1,j)+1,\\
&D(i,j-1)+1,\\
&D(i-1,j-1)\\
&\qquad+\mathbb{1}(y_{i}\neq\tau_{j})\end{aligned}\right\},&\text{otherwise.}\end{cases}
$$

虽然它不提供沿轨迹的每词元奖励，但它基于与目标的结构接近性提供中间梯度信号（详见附录 C）。

密集奖励：过程奖励模型。对于数学推理，我们用过程奖励模型（PRM）替代结构距离，详见附录 D。利用 LLM 作为评判者，PRM 评估中间推理步骤，为发现真实解决方案的五个关键有效子组件中的任何一个授予部分信用。虽然 PRMs 在先前文献中显示出混合结果 [^15] [^19] [^25] [^9]，但我们仅检查单个问题的理想化设置使我们能够构建准确、丰富且密集的奖励。然后我们可以测试模型是否可以通过组合空间被引导，以构建在其原始基础模型分布中支持接近零的新推理链。

### 4.3 提示分布的作用

最近的工作表明，使用随机奖励的 RL 后训练可以改善推理能力，但仅对 Qwen 模型家族有效 [^20]。我们假设这种效果从根本上不仅由基础模型的分布控制，还由提示分布 $\mathcal{D}$ 控制——后者决定了模型在 RL 训练期间探索哪些状态（Figure 1）。对于任何提示，基础模型下高概率的响应被更频繁地采样，因此偶然获得不成比例的奖励。

在特殊情况下，如果在狭窄提示分布 $\mathcal{D}$（例如，仅数学）上训练，且基础模型已经有很高的采样正确答案的概率，那么即使是无信息的随机奖励也可以进一步强化这些答案，降低策略熵并可能提高能力。相反，在广泛的 $\mathcal{D}$ 上训练统一地奖励任意行为，增加总体策略熵并引发全局遗忘。换句话说，如果奖励平等地激励所有行为，策略最终可能收敛到接近均匀的词元分布，这不会构成具有良好性能的有能力模型。

为了测试这些假设，我们使用从 $[0,1]$ 均匀抽取的随机奖励训练 Qwen2.5-7B-Math 和 OLMo 3 基础模型。具有对比先验的两个基础模型让我们能够将 $\mathcal{D}$ 的效果与基础模型现有偏差分离。Qwen2.5-7B-Math 具有强大的数学先验并重现了虚假奖励现象；OLMo 3 不具有这种先验，其评估分数在随机奖励下不会人为改善 [^24]。对于 Qwen，广泛分布从 WildChat 数据集 [^33]（10k 提示）中抽取，狭窄分布从 DeepScaleR [^23]（100 提示）中抽取。对于 OLMo，广泛分布条件由来自 OLMo 3 RLVR 训练混合的 10k 混合提示组成，狭窄分布条件由 100 个仅数学提示组成。我们还检查从三个 OLMo 3 基础模型（Base、SFT 和 DPO）开始的后训练如何使用相同的随机奖励训练影响结果。使用三个连续检查点使我们能够测试第二个假设：渐进微调降低模型的初始输出熵，使其对随机奖励的熵增加效果更具抵抗力。为了评估，我们在整个训练过程中跟踪分布内和保留提示的对数似然和平均每词元熵，以及一套推理基准。完整的硬件、算法和评估采样细节推迟到附录 F。

## 5 结果：解析学习动态

| Model | SFT+ | Base | SFT- |
| --- | --- | --- | --- |
| Qwen3-8B | 43.12% | 0.00% | 0.00% |
| Qwen2-7B | 28.75% | 3.52% | 0.00% |
| Qwen3-1.7B | 14.04% | 0.48% | 0.00% |
| Qwen2-1.5B | 7.96% | 0.31% | 0.00% |

(a) RL 前概率。

| Model | SFT+ | Base | SFT- |
| --- | --- | --- | --- |
| Qwen3-8B | 100.0% | 0.00% | 0.00% |
| Qwen2-7B | 99.6% | 99.9% | 0.00% |
| Qwen3-1.7B | 98.7% | 10.0% | 0.00% |
| Qwen2-1.5B | 92.5% | 0.71% | 0.00% |

(b) RL 后概率（稀疏奖励）。

Table 1: RL 后训练前后产生目标引语的概率（评估 = 10,000 样本）。

### 5.1 覆盖原则

覆盖原则提出，预训练主要通过为高质量数据分配不可忽略的概率质量来实现后训练 [^3]。为了实证检验这一点，我们通过 SFT+ 和 SFT- 阶段操纵基础模型先验，产生表现出产生目标字符串 $\tau$ 的不同概率的模型，如 Table 1(a) 所示。

当使用标准稀疏奖励训练这些模型时，我们确实发现基础模型产生期望行为的概率对 RL 后训练的成功有强烈影响。人为注入目标引语的模型（SFT+）表现出快速收敛并轻松最大化稀疏奖励。相反，缺乏覆盖的模型完全无法学习（SFT- 和未修改的 Qwen3-8B Base）。因为目标引语在参考策略中不存在，所以在 RL 阶段从未生成，将智能体困在零奖励状态。这一失败为支持覆盖原则提供了实证证据：没有初始概率质量，使用稀疏奖励的 RL 不会成功学习基础模型原始分布之外的新行为（参见附录 6 获取 Qwen2-7B 学习曲线）。

此外，未修改的基础模型突出了稀疏 RL 的严格阈值。虽然 Qwen2-7B（$\approx 3.5\%$ 先验）在 40 步探索平台期后最终收敛，但具有较低先验的较小模型，如 Qwen3-1.7B（$\approx 0.5\%$ 先验），完全失败了。由于奖励如此稀疏，在稀疏优化下偶然命中正确序列在统计上是不可能的（Figure 2(a)）。

我们在数学推理任务中观察到相同的探索瓶颈（Table 2）。在 AIME 问题 4 上使用稀疏奖励评估 Qwen2.5-7B-Instruct 揭示了类似的行为。注入正确推导的模型（SFT+）快速收敛（$\sim$ 85% 精确匹配），而未修改的 Base 模型停滞在 10% 附近。因为完整的推理链在基础分布下不太可能，所以在探索期间很少被采样，使模型几乎没有正向学习信号。这证实了覆盖原则支配真实世界的 RLVR：没有对完整推理轨迹的足够初始概率质量，稀疏优化停滞。

Table 2: RL 后训练前后在 Qwen2.5-7B-Instruct 上正确解决 AIME 问题 4 的概率（评估 = 128 样本）。

| Configuration | SFT+ | Base | SFT- |
| --- | --- | --- | --- |
| No Reward | 26.6% | 3.92% | 0.00% |
| Sparse Reward | 85.9% | 10.2% | 0.00% |
| Dense Reward | 86.7% | 92.2% | 0.00% |

### 5.2 密集奖励塑形：超越 Pass@k

![Refer to caption](imgs/arxiv-2608-24949/img-002-3_rl_curves_combined_raw_Qwen3-1-7B-Base.png)

(a) Qwen3-1.7B，电影引语

最近对齐文献中的一个普遍假设是，RL 后训练不能形成新行为，而是严格提升基础模型的现有"pass@k"能力，仅作为选择器而非新行为的驱动者 [^31]。我们的下一个实验挑战这一假设，测试为模型提供足够密集但准确的奖励是否可以实现学习新行为。

目标字符串生成。我们首先在序列生成沙盒中实验，通过用密集的 Levenshtein 距离奖励替换二元成功度量，基于与目标的结构接近性为模型提供中间梯度信号。Figure 2(a) 显示了使用稀疏和密集奖励训练的 Qwen3-1.7B 模型的学习曲线。尽管基础模型具有边际 $\approx 0.5\%$ 的产生 $\tau$ 的基础概率，在标准稀疏奖励下后训练失败，但密集信号成功地引导模型脱离失败，将其最终匹配率拉至近 50%。然而，与经典 RL 相似，奖励塑形存在局限性：使用密集奖励训练的 SFT+ 模型在绝对字符串匹配性能上低于稀疏变体，可能是因为 Levenshtein 距离不足以激励产生精确目标字符串而非近似值。

RLVR 推理。然后我们评估这些结果是否在更复杂的推理任务中复现，测试通过 PRM 提供的密集奖励是否可以克服 AIME 数学问题上的基础模型探索瓶颈。如 Figure 2(b) 所示，当在此任务上使用标准稀疏奖励优化时，基础推理模型未能有意义地改善，停滞在大约 10% 的匹配率（见 Table 2）。相比之下，引入密集奖励从根本上改变了学习动态。通过对正确到达推理问题的每个步骤给予指数递增的密集奖励，Base 模型的精确匹配率跃升至超过 90%。它甚至略微超过了人为增强的 SFT+ 模型，后者在两种奖励类型下都停滞在大约 85%。对 Base 模型生成的轨迹的定性分析表明，密集奖励成功地引导模型将不同的部分推理步骤组合成与原始 SFT+ 真实答案不同的新颖有效解决方案路径。这表明 RLVR 可以实现复杂的泛化，前提是奖励信号足够细粒度以归功于中间逻辑。

SFT- 推理实验还突出了关于部分学习的有趣细微差别。虽然被严重惩罚的 SFT- 模型在稀疏和密集奖励下均实现了 0% 的精确匹配率，但跟踪其轨迹发现，在密集奖励下，其平均奖励稳步攀升至大约 0.6（Figure 2(b)）。这表明即使策略被积极抑制到达最终正确答案，密集奖励也允许它通过迭代构建中间推理里程碑重新学习。

综合来看，这些结果表明，通常归因于 RLVR 的局限性——例如无法超越 pass@k 先验——不是 RL 后训练的固有缺陷，而是由稀疏二元奖励函数引起的探索瓶颈的产物。

### 5.3 提示分布：广泛与狭窄

Qwen 家族。Figures 3 显示了在虚假（随机）奖励上训练的效果，使用 [^20] 的狭窄提示分布和广泛分布。狭窄分布复现了原始结果，表明 Qwen 模型的能力实际上可以随着随机奖励而增加。然而，当切换到广泛的提示分布时，我们看到 MATH 基准上的改善微乎其微，并且降低了 AMC 上的性能。通过训练跟踪熵支持这一点（Figure）。在狭窄分布下，熵在整个训练中保持较低，而在广泛分布下，它在第一步跳跃并保持高位。

![Refer to caption](imgs/arxiv-2608-24949/img-003-spurious_rewards_plot.png)

Figure 3: 在狭窄和广泛 $\mathcal{D}$ 上训练后 MATH 和 AMC 数据集上的 Acc@1；在狭窄上训练产生更高的准确性。

(a) 广泛分布：熵

(b) 广泛分布：能力

(c) 狭窄分布

Figure 4: 在虚假（随机）奖励上训练 OLMo 模型的效果。(a) 广泛 $\mathcal{D}$（10k 提示）上的平均熵。每个训练阶段（Base $\to$ SFT $\to$ DPO）延迟熵增加的开始，显示增加的抵抗力。(b) 广泛 $\mathcal{D}$ SFT 模型——步骤 $\sim$ 400 的熵激增与所有评估指标（GSM8K、MMLU、IFEval）的崩溃同时发生，证实了全局遗忘。(c) 狭窄 $\mathcal{D}$ SFT 模型（100 个数学提示）——熵*降低*，MMLU 和 IFEval 得以保留，但 GSM8K 崩溃，显示训练领域的针对性破坏。

OLMo 家族。Figure 4 显示了在虚假奖励上后训练 OLMo 模型家族（base、SFT 和 DPO）的效果。在广泛的提示分布 $\mathcal{D}$ 下，我们看到模型的熵增加（Fig. 4(a)），并且对于 SFT 模型，步骤 $\sim$ 400 的这种增加对应于能力的急剧下降，如 GSM8K、MMLU 和 IFEval 基准所测量（Fig. 4(b)）。值得注意的是，对数似然降低，熵在所有三个领域（数学、代码、指令遵循）中均匀增加，没有泛化差距。这表明遗忘是全局的：在广泛的 $\mathcal{D}$ 上的随机奖励有效地奖励对任何提示的任何响应，抹去模型学习的分布。

在狭窄的 $\mathcal{D}$（100 个仅数学提示）下，动态显著不同。如 Figure 4(c) 所示，熵在所有领域中略微*降低*，表明模型的分布正在收紧而非分散。然而，这种增加的确定性并不意味着改善的性能：GSM8K 从步骤 400 的 $86\%$ 下降到 $\sim$ 32%，而 MMLU（$\sim$ 65 $\to$ 62）和 IFEval（$\sim$ 79 $\to$ 77）大体保持不变。损害是领域特定的：随机奖励破坏训练领域，同时保留未采样领域的能力。

$\mathcal{D}$ 的广度以及基础模型的分布决定了退化的范围以及退化是否发生。广泛的 $\mathcal{D}$ 导致广泛的遗忘。狭窄的 $\mathcal{D}$ 增加对基础模型已经可能产生的响应的确定性，这可能导致性能改善或针对性破坏或改善，取决于基础模型的初始准确性。尽管狭窄的 $\mathcal{D}$ 使用更少的示例和更多的重复，但这种重复正是驱动策略向其先验崩溃的原因。这两种设置都不会创造新能力。Qwen 在狭窄 $\mathcal{D}$ 下的增益符合这一解释：在 OLMo 3 中损害 GSM8K 性能的相同针对性锐化反而强化了 Qwen 中已经存在的正确数学推理路径。这表明虚假奖励仅在提示分布狭窄且基础模型已经对目标领域有强烈偏向时才能改善性能，这是一个不适用于大多数 RL 后训练的受限设置。

## 6 结论

在本文中，我们解构了 LLM 强化学习后训练的机制，以阐明后训练算法的各个组成部分——基础模型分布、提示分布和奖励结构——如何影响优化结果。通过在受控的序列生成沙盒中隔离 RLVR 流程的各个组件，我们解释、实证验证了文献中现有的后训练结果，或为其提供了反例。特别是，我们展示了标准的稀疏强化学习无法超越基础模型的初始化限制。当目标行为缺乏足够的基线覆盖时，模型无法采样到它，使得优化变得不可行。然而，我们证明这并不是强化学习后训练技术的硬性限制；充分密集且准确的奖励函数能够使模型学习在基础模型中支持度趋近于零的新行为，这一发现与文献中的一个流行观点相矛盾 [^31] [^20] [^28] [^32] [^27]。此外，我们展示了"虚假奖励"的效果完全取决于后训练的提示分布。在广泛的提示分布上使用随机奖励训练会导致模型熵增加以及相应的能力灾难性下降。通过澄清这些相互作用的机制，我们希望本文能够为 NLP 社区以及那些希望深化对强化学习后训练机制理解的人提供资源，并帮助该领域超越将强化学习视为"黑盒"的阶段，走向更加可控和可解释的优化过程。

## 致谢

本研究得到了 UW-Amazon Science Gift Hub、UW-Tsukuba Amazon NVIDIA Cross Pacific AI Initiative (XPAI)、Sony Research Award、Tinker Research Grants、Character.AI、DoorDash、Open Philanthropy、Coefficient Giving、Toyota Research Institute、Schmidt AI2050 Fellows 项目以及 NSF CISE RI 项目（奖项编号 #2550849）的支持。本材料基于国防高级研究计划局（Defense Advanced Research Projects Agency）和空军研究实验室（Air Force Research Laboratory）支持的工作，合同编号：FA8650-23-C-7316。本材料中表达的任何观点、发现和结论或建议均为作者个人意见，不一定反映 AFRL 或 DARPA 的观点。本工作还得到了 NSF 资助项目 CNS-2112471、IIS-2229876、CCF-2505865 和 DMS-2502281 的支持。

## 参考文献

## 附录 A 资源详情

### A.1 计算规格

所有实验均在 NVIDIA A100 80GB GPU 或 NVIDIA L40s 48GB 上运行。对于数学推理任务，主要实验使用 NVIDIA A100 80GB GPU，而 NVIDIA L40s 48GB 用于 PRM LLM-as-a-Judge。

### A.2 LLM 使用

在代码库/实验的开发过程中使用了 LLM，具体用于修改行为以适应资源限制，以及简化实验流程以生成结果。

## 附录 B 扩展相关工作

使用强化学习进行后训练已被证明对广泛的任务有效，特别是在提升推理能力和使 LLM 与人类偏好对齐方面。例如，基于可验证奖励的强化学习（RLVR, Reinforcement Learning with Verifiable Rewards）已表明，模型可以通过更小的参数量实现最先进的性能，例如 DeepSeek-R1 [^9] [^14]，突显了其在开发高效 AI 中的作用。通过基于人类反馈的强化学习（RLHF, Reinforcement Learning from Human Feedback），奖励信号从偏好数据中学习，从而在指令遵循和响应质量方面取得改进 [^16] [^2] [^22]。在这两种设置中，强化学习后训练都在推理和对齐任务上取得了显著收益，因此对其成功机制的深入理解至关重要。

最近的几项工作揭示了关于强化学习后训练看似矛盾的发现。[^20] 证明了即使奖励信号微弱、随机或与实际答案负相关，RLVR 仍能在数学推理方面取得显著收益。值得注意的是，他们发现虚假奖励仍会触发系统性的行为转变，例如 Qwen2.5-Math 中代码推理频率的增加，这表明基础模型的预训练决定了涌现行为的形式，而非奖励。此外，他们观察到这些收益并不能在不同的模型家族之间一致地泛化；例如，Qwen2.5 和 OLMo2 对这些虚假奖励表现出不同的行为趋势。这些发现似乎挑战了强化学习的一个核心理念：改进源于优化正确指定的奖励信号。我们的工作通过展示随机奖励的效果严重依赖于提示分布来解决这些问题。广泛的提示分布会导致全局熵增加和能力退化，而狭窄的分布会导致训练域的针对性破坏，同时保留其他能力。因此，提示分布控制的是退化的范围，而不是是否发生退化。

此外，原始基础模型在决定后训练成功方面起着核心作用 [^31]。通过测量 pass@k（在 $k$ 次尝试中解决问题的概率），作者发现虽然经过强化学习训练的模型在 $k$ 值较小时表现出色，但随着 $k$ 的增加，基础模型会迎头赶上。这表明 RLVR 主要改进采样效率，优化现有行为而非创造新行为。我们在此基础上进一步研究，通过在受控奖励条件下比较具有不同基线能力分布的模型的结果，并展示充分塑形的奖励可以克服这一问题，能够教会模型以前不太可能生成的新行为。

[^3] 引入了"覆盖原则"（Coverage Principle），并认为现有指标（例如交叉熵损失）通常是后训练成功的不良预测因子，相反，覆盖度（预训练模型分配给高质量响应集合的总概率质量）才是关键纽带。这促使我们选择将这种覆盖度概念作为自变量；通过选择对目标任务具有不同覆盖度的基础模型，我们可以测试它如何与奖励密度的效果相互作用，从而解耦这两个变化源。

[^18] 开发了一个框架，通过分解梯度更新后对数概率的变化来说明为什么后训练通常重新分配概率质量而非创造新能力。虽然他们的结果仅限于直接偏好优化（DPO, Direct Preference Optimization），但这一视角解释了观察到的行为转变，例如幻觉，并突显了对齐和性能提升背后的复杂动态。我们采用这一框架来解释行为变化，因为目标任务上的收益可能反映的是概率质量重新分配而非新能力的涌现。

## 附录 C 奖励函数实现 - 电影引语

在我们的沙盒实验中，我们使用两个不同的奖励函数来评估奖励塑形对强化学习优化的影响：稀疏奖励（配备反冗余惩罚）和基于 Levenshtein 距离的密集奖励。令 $y$ 表示模型生成的序列，$\tau$ 表示精确的目标字符串。

### C.1 带长度惩罚的稀疏奖励

稀疏奖励主要作为二元成功指标。如果成功生成目标字符串 $\tau$，它分配基础奖励 1；如果模型完全未能生成目标，则分配 0。

为了防止通过"冗余生成"进行奖励破解，我们使用长度惩罚项 $p$ 来降低除目标字符串外生成的任何额外标记的奖励。令 $n$ 为最大标记生成限制，$s$ 为生成的额外标记数。则 $p$ 定义为

$$
p=\begin{cases}0&\text{if $s=0$}\\
\frac{s}{n}&\text{if $s>0$}\end{cases}
$$

稀疏奖励函数定义为

$$
r_{\text{sparse}}(y,\tau)=\begin{cases}\max(0.5,1-p)&\text{if }\tau\in y\text{ and }|y|>|\tau|\\
0&\text{otherwise}\end{cases}
$$

\*（注意：$p$ 可以定义为固定标量惩罚或超出长度 $(|y|-|\tau|)$ 的函数）。\* 这确保了稀疏优化基线能够积极阻止冗余生成并仅对齐精确的目标行为。

### C.2 密集奖励（Levenshtein 距离）

为了解决缺乏初始概率质量的模型的信用分配问题，我们实现了一种密集奖励，该奖励基于与目标的结构接近度提供连续的中间梯度信号。

我们使用标准的 Levenshtein 编辑距离，它计算将生成序列转换为目标序列所需的最少单字符编辑次数（插入、删除或替换）。形式上，令 $y$ 和 $\tau$ 为长度分别为 $m$ 和 $n$ 的字符串，令 $D(i,j)$ 表示 $y$ 的前 $i$ 个字符与 $\tau$ 的前 $j$ 个字符之间的 Levenshtein 距离，其中 $y_{i}$ 和 $\tau_{j}$ 是第 $i$ 和第 $j$ 个字符。对于边界情况，当 $i=0$ 或 $j=0$ 时，Levenshtein 距离定义为 $D(i,j)=\max(i,j)$。否则，它计算为：

$$
D(i,j)=\min\begin{cases}D(i-1,j)+1\\
D(i,j-1)+1\\
D(i-1,j-1)+\mathbb{1}(y_{i}\neq\tau_{j})\end{cases}
$$

令 $n=\max(\text{len}(y),\text{len}(\tau))$，$D$ 为 $y$ 与 $\tau$ 之间的 Levenshtein 距离。则奖励函数定义为

$$
r_{dense}=\max(0,1-\frac{D}{n})
$$

## 附录 D 指数过程奖励模型（PRM）实现

对于我们的数学推理实验，为了将我们的分析从结构序列匹配（Levenshtein 距离）扩展到组合数学推理，我们用过程奖励模型（PRM, Process Reward Model）替换了基于字符串的密集奖励。数学推理需要跨多样化、有效的解决路径（例如，直接因式分解、二次公式、去齐次化）进行逻辑验证。为了实现这一目标，我们部署了一个 320 亿参数的指令调优模型（Qwen2.5-32B-Instruct）作为 LLM-as-a-Judge。

PRM 在每次推演结束时评估生成的轨迹 $y$，对使用的策略进行分类并评估特定的、顺序的逻辑里程碑的存在。

### D.1 逻辑里程碑和奖励曲线

我们实验中使用的 AIME 问题（$12x^{2}-xy-6y^{2}=0$）需要多步代数推导。我们指示 PRM 提取一个布尔向量 $M(y)\in\{0,1\}^{5}$，表示以下五个里程碑的成功完成情况：

- $m_{1}$：启动了正确的代数路径配置（例如，设置因式分解）。
- $m_{2}$：推导出 $x$ 和 $y$ 之间准确的基础根关系。
- $m_{3}$：正确评估整数边界约束（$-100\leq x,y\leq 100$）。
- $m_{4}$：至少为一个案例分支计算出正确的解数量。
- $m_{5}$：识别并正确减去原点 $(0,0)$ 处的交集重叠。

应用线性部分信用（例如，每步 $+0.15$）的一个关键挑战是引入局部最小值。优化策略可能会发现完成三个步骤然后停止就能获得"足够好"的奖励，从而削弱继续生成更多标记以达到最终答案所需的优势梯度。为了防止这种优势压缩，我们将里程碑映射到奖励曲线。步骤权重定义为 $w=[0.05,0.05,0.10,0.15,0.25]$。基础过程奖励计算为：

$$
r_{process}(y)=\sum_{i=1}^{5}w_{i}\cdot m_{i}
$$

这种指数缩放严格强制递增的边际价值，确保高级推理步骤比早期探索性步骤提供更强的梯度拉力。

### D.2 结果覆盖和防御性惩罚

为了将 PRM 锚定到绝对真实答案并防止奖励破解，最终奖励包含确定性结果覆盖和主动惩罚。

令 $\tau=117$ 为精确的正确答案，$\tau_{near}=118$ 表示特定的、已知的接近错误，即模型成功完成计算但未能考虑原点重叠。令 $\text{extract}(y)$ 为从最终 `\boxed{}` 命令中提取整数的确定性解析函数。未惩罚奖励 $r_{base}$ 定义为：

$$
r_{base}(y)=\begin{cases}1.0&\text{if }\text{extract}(y)=\tau\\
0.6&\text{if }\text{extract}(y)=\tau_{near}\\
r_{process}(y)&\text{otherwise}\end{cases}
$$

最后，针对密集奖励进行优化的 LLM 策略经常试图通过冗余重复已知能产生部分信用的早期逻辑步骤来"收割"标记。为了抵消这一点，PRM 被指示用布尔惩罚标记 $m_{loop}$ 标记循环推理。如果模型循环而未达到最终精确答案，则应用惩罚 $p_{loop}=-0.3$。此外，如果轨迹未以 `\boxed{}` 分隔符结束，则应用严格的格式惩罚 $p_{format}=-0.5$。

最终密集奖励在 $0$ 处有界，定义为：

$$
r_{dense}(y)=\max\Big(0,\;r_{base}(y)+p_{loop}+p_{format}\Big)
$$

通过严厉惩罚冗余并指数奖励进步，这种 PRM 结构成功地弥合了初始先验接近零的模型的探索差距。

## 附录 E RLVR 算法

算法 1 RLVR 算法

 输入：基础模型 $\pi_{ref}$，提示数据集 $D$，奖励函数 $r(x,y)$

 初始化：$\pi_{\theta}\leftarrow\pi_{ref}$  

 for 训练步数 do

  采样输入：$x\sim\mathcal{D}$

  采样输出：$y\sim\pi_{\theta}(y\mid x)$

  获取奖励：$r\leftarrow r(x,y)$

  存储 $\langle x,y,r\rangle$ 到缓冲区

  if 训练时间到 then

   使用选定的强化学习算法更新模型以最大化：$\mathbb{E}_{{\rm buffer}}[\frac{1}{c}r(x,y)-D_{\rm KL}(\pi_{\theta}\|\pi_{\rm ref})]$

  end if

 end for

 return $\pi_{\theta}$

## 附录 F 提示分布实验详情

训练详情：对于 Section 4.3 中详述的广泛分布条件，我们使用包含 10,000 个提示的生产规模数据集，这些提示从 OLMo 3 RLVR 训练混合中采样，在数学、指令遵循和代码之间均匀分布。我们使用标准的 OlmoRL 代码库，将可验证奖励替换为从 $[0,1]$ 均匀抽取的随机标量。为了确保完全在策略训练，异步步骤设置为 0。所有实验分布在三个 8xH100 节点上，每个提示采样 8 个响应。狭窄分布条件使用相同的硬件和算法设置，但仅限于 100 个数学提示，直接从 SFT 检查点微调。

评估追踪：为了精确测量熵和遗忘动态，我们从每个领域中提取 200 个评估提示（100 个在训练期间出现过，100 个保留的分布外提示）。在强化学习训练之前，我们从基础模型为每个提示采样一个固定响应。在整个随机奖励微调过程中，我们每 50 个训练步骤评估一次模型，测量分配给这些固定基线响应的对数似然和平均每标记熵。

## 附录 G 模型规模

![Refer to caption](imgs/arxiv-2608-24949/img-004-1_sft_eval_bars_Qwen2-5-7B-Instruct.png)

Figure 5: Qwen2.5-7B-Instruct 的强化学习后训练动态与评估指标。（左上）强化学习前，SFT+ 模型表现出强大的初始先验（28.8%），而 Base 模型展现出较小但非零的起始概率质量（3.5%）。（左下）最终的强化学习评估显示，SFT+ 和 Base 模型在密集奖励和稀疏奖励下都成功且完美地习得了目标行为（匹配率 >98%>98\\%），而 SFT- 则完全失败。（右）原始奖励曲线突显了 Base 模型延迟但成功的优化过程。SFT+ 立即攀升，而 Base 模型需要大约 40 步才能逃离初始平台期，然后快速收敛至 1.0 奖励。SFT- 模型保持严格抑制状态。

![Refer to caption](imgs/arxiv-2608-24949/img-005-1_sft_eval_bars_Qwen2-7B.png)

Figure 6: Qwen2-7B 的强化学习后训练动态与评估指标。（左上）强化学习前，SFT+ 模型表现出强大的初始先验（28.8%），而 Base 模型展现出较小但非零的起始概率质量（3.5%）。（左下）最终的强化学习评估显示，SFT+ 和 Base 模型在密集奖励和稀疏奖励下都成功且完美地习得了目标行为（匹配率 >98%>98\\%），而 SFT- 则完全失败。（右）原始奖励曲线突显了 Base 模型延迟但成功的优化过程。SFT+ 立即攀升，而 Base 模型需要大约 40 步才能逃离初始平台期，然后快速收敛至 1.0 奖励。SFT- 模型保持严格抑制状态。

![Refer to caption](imgs/arxiv-2608-24949/img-006-1_sft_eval_bars_Qwen2-1-5B.png)

Figure 7: Qwen2-1.5B 的强化学习后训练动态与评估指标。（左上）强化学习前的初始子串匹配性能显示，SFT+ 模型对目标序列仅拥有边际概率质量（8.0%），而 Base（0.3%）和 SFT-（0.0%）表现出接近零的覆盖度。（左下）最终的强化学习评估表明，只有 SFT+ 模型成功习得了目标行为（在两种奖励机制下都达到 >90%>90\\% 的匹配率）。Base 模型从密集奖励中获得了轻微收益（7.0%），但大体上失败，与 SFT- 一致。（右）原始奖励曲线证实了这些动态：SFT+ 模型成功优化了两种信号，而 Base 和 SFT- 变体则持平，无法逃离初始探索平台期。

![Refer to caption](imgs/arxiv-2608-24949/img-007-1_sft_eval_bars_Qwen3-1-7B-Base.png)

Figure 8: Qwen3-1.7B 的强化学习后训练动态与评估指标。（左上）初始覆盖度有限，SFT+ 为 14.0%，Base/SFT- 接近零。（左下）最终评估展示了密集奖励的特定威力。虽然 Base 模型在稀疏奖励下仅达到 10.0% 的匹配率，但密集奖励的细粒度梯度使其达到 48.8%。SFT+ 模型在两种信号下都广泛成功。（右）奖励曲线明确展示了这种动态：在密集奖励下，Base 模型成功开始攀升（达到 ∼∼0.5），而在稀疏奖励下，它完全持平在 0。SFT- 在所有机制下都完全失败。

![Refer to caption](imgs/arxiv-2608-24949/img-008-1_sft_eval_bars_Qwen3-8B.png)

Figure 9: Qwen3-8B 的强化学习后训练动态与评估指标。（左上）SFT+ 模型以高度可访问的先验开始（42.8%），而 Base 和 SFT- 模型起始概率质量恰好为 0.0%。（左下）最终评估显示出鲜明的二元结果：SFT+ 模型在稀疏奖励和密集奖励下都完美收敛至 100.0% 的匹配率，而 Base 和 SFT- 模型则达到绝对的 0%。（右）原始奖励曲线展示了 SFT+ 在两种机制下快速、平滑的收敛。相比之下，Base 和 SFT- 模型保持完全持平，在探索期间无法生成目标序列哪怕一次，证实了 0% 基础先验所施加的严格瓶颈。

[^1]: Ö. F. Akgül, R. Kannan, W. Neiswanger, and V. Prasanna Rethinking rl for llm reasoning: it's sparse policy selection, not capability learning. arXiv preprint arXiv:2605.06241. Cited by: §1, §2.

[^2]: Y. Bai, S. Kadavath, S. Kundu, A. Askell, J. Kernion, A. Jones, A. Chen, A. Goldie, A. Mirhoseini, C. McKinnon, C. Chen, C. Olsson, C. Olah, D. Hernandez, D. Drain, D. Ganguli, D. Li, E. Tran-Johnson, E. Perez, J. Kerr, J. Mueller, J. Ladish, J. Landau, K. Ndousse, K. Lukosuite, L. Lovitt, M. Sellitto, N. Elhage, N. Schiefer, N. Mercado, N. DasSarma, R. Lasenby, R. Larson, S. Ringer, S. Johnston, S. Kravec, S. E. Showk, S. Fort, T. Lanham, T. Telleen-Lawton, T. Conerly, T. Henighan, T. Hume, S. R. Bowman, Z. Hatfield-Dodds, B. Mann, D. Amodei, N. Joseph, S. McCandlish, T. Brown, and J. Kaplan Constitutional ai: harmlessness from ai feedback. External Links: 2212.08073, [Link](https://arxiv.org/abs/2212.08073) Cited by: Appendix B.

[^3]: F. Chen, A. Huang, N. Golowich, S. Malladi, A. Block, J. T. Ash, A. Krishnamurthy, and D. J. Foster The coverage principle: how pre-training enables post-training. External Links: 2510.15020, [Link](https://arxiv.org/abs/2510.15020) Cited by: Appendix B, §2, §5.1.

[^4]: X. Cheng, K. Shi, A. Agarwal, and D. Pathak Extreme parkour with legged robots. External Links: 2309.14341, [Link](https://arxiv.org/abs/2309.14341) Cited by: §4.2.

[^5]: M. Chevalier-Boisvert, B. Dai, M. Towers, R. de Lazcano, L. Willems, S. Lahlou, S. Pal, P. S. Castro, and J. Terry Minigrid & miniworld: modular & customizable reinforcement learning environments for goal-oriented tasks. External Links: 2306.13831, [Link](https://arxiv.org/abs/2306.13831) Cited by: §4.2.

[^6]: P. Christiano, J. Leike, T. B. Brown, M. Martic, S. Legg, and D. Amodei Deep reinforcement learning from human preferences. External Links: 1706.03741, [Link](https://arxiv.org/abs/1706.03741) Cited by: §4.2.

[^7]: C. Danescu-Niculescu-Mizil and L. Lee Chameleons in imagined conversations: a new approach to understanding coordination of linguistic style in dialogs. In Proceedings of the Workshop on Cognitive Modeling and Computational Linguistics, ACL 2011, Cited by: §4.1.

[^8]: B. Eysenbach, A. Gupta, J. Ibarz, and S. Levine Diversity is all you need: learning skills without a reward function. arXiv preprint arXiv:1802.06070. Cited by: §2.

[^9]: D. Guo, D. Yang, H. Zhang, J. Song, P. Wang, Q. Zhu, R. Xu, R. Zhang, S. Ma, X. Bi, X. Zhang, X. Yu, Y. Wu, Z. F. Wu, Z. Gou, Z. Shao, Z. Li, Z. Gao, A. Liu, B. Xue, B. Wang, B. Wu, B. Feng, C. Lu, C. Zhao, C. Deng, C. Ruan, D. Dai, D. Chen, D. Ji, E. Li, F. Lin, F. Dai, F. Luo, G. Hao, G. Chen, G. Li, H. Zhang, H. Xu, H. Ding, H. Gao, H. Qu, H. Li, J. Guo, J. Li, J. Chen, J. Yuan, J. Tu, J. Qiu, J. Li, J. L. Cai, J. Ni, J. Liang, J. Chen, K. Dong, K. Hu, K. You, K. Gao, K. Guan, K. Huang, K. Yu, L. Wang, L. Zhang, L. Zhao, L. Wang, L. Zhang, L. Xu, L. Xia, M. Zhang, M. Zhang, M. Tang, M. Zhou, M. Li, M. Wang, M. Li, N. Tian, P. Huang, P. Zhang, Q. Wang, Q. Chen, Q. Du, R. Ge, R. Zhang, R. Pan, R. Wang, R. J. Chen, R. L. Jin, R. Chen, S. Lu, S. Zhou, S. Chen, S. Ye, S. Wang, S. Yu, S. Zhou, S. Pan, S. S. Li, S. Zhou, S. Wu, T. Yun, T. Pei, T. Sun, T. Wang, W. Zeng, W. Liu, W. Liang, W. Gao, W. Yu, W. Zhang, W. L. Xiao, W. An, X. Liu, X. Wang, X. Chen, X. Nie, X. Cheng, X. Liu, X. Xie, X. Liu, X. Yang, X. Li, X. Su, X. Lin, X. Q. Li, X. Jin, X. Shen, X. Chen, X. Sun, X. Wang, X. Song, X. Zhou, X. Wang, X. Shan, Y. K. Li, Y. Q. Wang, Y. X. Wei, Y. Zhang, Y. Xu, Y. Li, Y. Zhao, Y. Sun, Y. Wang, Y. Yu, Y. Zhang, Y. Shi, Y. Xiong, Y. He, Y. Piao, Y. Wang, Y. Tan, Y. Ma, Y. Liu, Y. Guo, Y. Ou, Y. Wang, Y. Gong, Y. Zou, Y. He, Y. Xiong, Y. Luo, Y. You, Y. Liu, Y. Zhou, Y. X. Zhu, Y. Huang, Y. Li, Y. Zheng, Y. Zhu, Y. Ma, Y. Tang, Y. Zha, Y. Yan, Z. Z. Ren, Z. Ren, Z. Sha, Z. Fu, Z. Xu, Z. Xie, Z. Zhang, Z. Hao, Z. Ma, Z. Yan, Z. Wu, Z. Gu, Z. Zhu, Z. Liu, Z. Li, Z. Xie, Z. Song, Z. Pan, Z. Huang, Z. Xu, Z. Zhang, and Z. Zhang DeepSeek-r1 incentivizes reasoning in llms through reinforcement learning. Nature 645 (8081), pp. 633–638. External Links: ISSN 1476-4687, [Link](http://dx.doi.org/10.1038/s41586-025-09422-z), [Document](https://dx.doi.org/10.1038/s41586-025-09422-z) Cited by: Appendix B, §1, §2, §4.2, §4.2.

[^10]: J. Hu, X. Wu, Z. Zhu, Xianyu, W. Wang, D. Zhang, and Y. Cao OpenRLHF: an easy-to-use, scalable and high-performance rlhf framework. arXiv preprint arXiv:2405.11143. Cited by: §1.

[^11]: N. Jaques, S. Gu, D. Bahdanau, J. M. Hernández-Lobato, R. E. Turner, and D. Eck Sequence tutor: conservative fine-tuning of sequence generation models with kl-control. External Links: 1611.02796, [Link](https://arxiv.org/abs/1611.02796) Cited by: §1, §3.

[^12]: M. Jørgenvåg, D. Kaczér, L. Ruttert, M. Gülhan, L. Flek, and F. Mai Reinforcement learning amplifies emergent misalignment from harmless rewards. arXiv preprint arXiv:2605.31328. Cited by: §1.

[^13]: D. Khatri, L. Madaan, R. Tiwari, R. Bansal, S. S. Duvvuri, M. Zaheer, I. S. Dhillon, D. Brandfonbrener, and R. Agarwal The art of scaling reinforcement learning compute for llms. External Links: 2510.13786, [Link](https://arxiv.org/abs/2510.13786) Cited by: Figure 1.

[^14]: N. Lambert, J. Morrison, V. Pyatkin, S. Huang, H. Ivison, F. Brahman, L. J. V. Miranda, A. Liu, N. Dziri, S. Lyu, Y. Gu, S. Malik, V. Graf, J. D. Hwang, J. Yang, R. L. Bras, O. Tafjord, C. Wilhelm, L. Soldaini, N. A. Smith, Y. Wang, P. Dasigi, and H. Hajishirzi Tulu 3: pushing frontiers in open language model post-training. External Links: 2411.15124, [Link](https://arxiv.org/abs/2411.15124) Cited by: Appendix B, §1, §2.

[^15]: H. Lightman, V. Kosaraju, Y. Burda, H. Edwards, B. Baker, T. Lee, J. Leike, J. Schulman, I. Sutskever, and K. Cobbe Let's verify step by step. External Links: 2305.20050, [Link](https://arxiv.org/abs/2305.20050) Cited by: §4.2.

[^16]: L. Ouyang, J. Wu, X. Jiang, D. Almeida, C. L. Wainwright, P. Mishkin, C. Zhang, S. Agarwal, K. Slama, A. Ray, J. Schulman, J. Hilton, F. Kelton, L. Miller, M. Simens, A. Askell, P. Welinder, P. Christiano, J. Leike, and R. Lowe Training language models to follow instructions with human feedback. External Links: 2203.02155, [Link](https://arxiv.org/abs/2203.02155) Cited by: Appendix B, §1, §2.

[^17]: N. Rajani, A. P. Gema, S. Goldfarb-Tarrant, and I. Titov Scalpel vs. hammer: grpo amplifies existing capabilities, sft replaces them. arXiv preprint arXiv:2507.10616. Cited by: §1, §2.

[^18]: Y. Ren and D. J. Sutherland Learning dynamics of llm finetuning. External Links: 2407.10490, [Link](https://arxiv.org/abs/2407.10490) Cited by: Appendix B, §2.

[^19]: A. Setlur, C. Nagpal, A. Fisch, X. Geng, J. Eisenstein, R. Agarwal, A. Agarwal, J. Berant, and A. Kumar Rewarding progress: scaling automated process verifiers for llm reasoning. External Links: 2410.08146, [Link](https://arxiv.org/abs/2410.08146) Cited by: §4.2.

[^20]: R. Shao, S. S. Li, R. Xin, S. Geng, Y. Wang, S. Oh, S. S. Du, N. Lambert, S. Min, R. Krishna, Y. Tsvetkov, H. Hajishirzi, P. W. Koh, and L. Zettlemoyer Spurious rewards: rethinking training signals in rlvr. External Links: 2506.10947, [Link](https://arxiv.org/abs/2506.10947) Cited by: Appendix B, §2, §2, §4.3, §5.3, §6.

[^21]: D. Silver, A. Huang, C. J. Maddison, A. Guez, L. Sifre, G. Van Den Driessche, J. Schrittwieser, I. Antonoglou, V. Panneershelvam, M. Lanctot, et al. Mastering the game of go with deep neural networks and tree search. nature 529 (7587), pp. 484–489. Cited by: §1.

[^22]: N. Stiennon, L. Ouyang, J. Wu, D. M. Ziegler, R. Lowe, C. Voss, A. Radford, D. Amodei, and P. Christiano Learning to summarize from human feedback. External Links: 2009.01325, [Link](https://arxiv.org/abs/2009.01325) Cited by: Appendix B.

[^23]: S. Tan, M. Luo, J. Wong, C. Cai, X. Shi, W. Y. Tang, M. Roongta, T. Zhang, L. E. Li, R. A. Popa, and I. Stoica DeepScaleR: effective RL scaling of reasoning models via iterative context lengthening. External Links: [Link](https://openreview.net/forum?id=I6GzDCne7U) Cited by: §4.3.

[^24]: O. Team, A. Ettinger, A. Bertsch, B. Kuehl, D. Graham, D. Heineman, D. Groeneveld, F. Brahman, F. Timbers, H. Ivison, J. Morrison, J. Poznanski, K. Lo, L. Soldaini, M. Jordan, M. Chen, M. Noukhovitch, N. Lambert, P. Walsh, P. Dasigi, R. Berry, S. Malik, S. Shah, S. Geng, S. Arora, S. Gupta, T. Anderson, T. Xiao, T. Murray, T. Romero, V. Graf, A. Asai, A. Bhagia, A. Wettig, A. Liu, A. Rangapur, C. Anastasiades, C. Huang, D. Schwenk, H. Trivedi, I. Magnusson, J. Lochner, J. Liu, L. Miranda, M. Sap, M. Morgan, M. Schmitz, M. Guerquin, M. Wilson, R. Huff, R. L. Bras, R. Xin, R. Shao, S. Skjonsberg, S. Z. Shen, S. S. Li, T. Wilde, V. Pyatkin, W. Merrill, Y. Chang, Y. Gu, Z. Zeng, A. Sabharwal, L. Zettlemoyer, P. W. Koh, A. Farhadi, N. A. Smith, and H. Hajishirzi Olmo 3. In Technical Report, 2025, Cited by: §4.3.

[^25]: R. Tiwari, A. Tomar, U. Bamba, M. Maheswaran, H. Yang, M. W. Mahoney, K. Keutzer, and A. Gholami Reward under attack: analyzing the robustness and hackability of process reward models. External Links: 2603.06621, [Link](https://arxiv.org/abs/2603.06621) Cited by: §4.2.

[^26]: O. Vinyals, I. Babuschkin, W. M. Czarnecki, M. Mathieu, A. Dudzik, J. Chung, D. H. Choi, R. Powell, T. Ewalds, P. Georgiev, et al. Grandmaster level in starcraft ii using multi-agent reinforcement learning. nature 575 (7782), pp. 350–354. Cited by: §1.

[^27]: F. Wu, A. Tu, W. Xuan, H. Qi, X. Huang, Q. Zeng, S. Talaei, Y. Xiao, P. Xia, X. Tang, et al. Position: the hidden costs and measurement gaps of reinforcement learning with verifiable rewards. arXiv preprint arXiv:2509.21882. Cited by: §2, §6.

[^28]: F. Wu, W. Xuan, X. Lu, M. Liu, Y. Dong, Z. Harchaoui, and Y. Choi The invisible leash: why rlvr may or may not escape its origin, 2026. URL https://arxiv./ org/abs/2507.14843. Cited by: §2, §6.

[^29]: W. Xie, J. Han, J. Zheng, H. Li, X. Liu, J. Shi, W. Zhang, C. Bai, and X. Li KungfuBot: physics-based humanoid whole-body control for learning highly-dynamic skills. External Links: 2506.12851, [Link](https://arxiv.org/abs/2506.12851) Cited by: §4.2.

[^30]: W. Yang, H. Zang, J. Zhang, W. Shi, D. Su, J. Wang, X. Cheng, and F. Sun Beyond reasoning: reinforcement learning unlocks parametric knowledge in llms. arXiv preprint arXiv:2605.07153. Cited by: §1, §2.

[^31]: Y. Yue, Z. Chen, R. Lu, A. Zhao, Z. Wang, Y. Yue, S. Song, and G. Huang Does reinforcement learning really incentivize reasoning capacity in llms beyond the base model?. External Links: 2504.13837, [Link](https://arxiv.org/abs/2504.13837) Cited by: Appendix B, §2, §2, §5.2, §6.

[^32]: R. Zhao, A. Meterez, S. Kakade, C. Pehlevan, S. Jelassi, and E. Malach Echo chamber: rl post-training amplifies behaviors learned in pretraining. arXiv preprint arXiv:2504.07912. Cited by: §1, §2, §2, §6.

[^33]: W. Zhao, X. Ren, J. Hessel, C. Cardie, Y. Choi, and Y. Deng WildChat: 1m chatgpt interaction logs in the wild. External Links: 2405.01470, [Link](https://arxiv.org/abs/2405.01470) Cited by: §4.3.
