---
title: "超越语言的推理：潜在思维链推理综述"
sourceTitle: "Reasoning Beyond Language: A Comprehensive Survey on Latent Chain-of-Thought Reasoning"
sourceUrl: "https://arxiv.org/abs/2505.16782"
sourcePDF: "https://arxiv.org/pdf/2505.16782.pdf"
authors: "Xinghao Chen, Anhao Zhao, Heming Xia, Xuan Lu, Hanlin Wang, Yanjun Chen, Wei Zhang, Jian Wang, Wenjie Li, Xiaoyu Shen"
translator: "AI Research Curator"
translatedAt: "2026-09-08"
pipelineRunId: "20260908-153627"
pipelineSource: "translate/20260908-153627/works-ready/2505-16782-translation.md"
arxivId: "2505.16782v3"
arxivCategory: "cs.CL"
publishedDate: "2026-08-31"
affiliations:
  - "香港理工大学计算学系"
  - "浙江省工业智能与数字孪生重点实验室，宁波东方理工大学"
keywords:
  - "大语言模型"
  - "思维链"
  - "潜在推理"
  - "Chain-of-Thought"
  - "Latent CoT"
topics:
  - "模型推理"
  - "推理优化"
  - "模型架构"
sourceFigureCount: 5
---

# 超越语言的推理：潜在思维链推理综述

**作者：** Xinghao Chen, Anhao Zhao, Heming Xia, Xuan Lu, Hanlin Wang, Yanjun Chen, Wei Zhang, Jian Wang, Wenjie Li, Xiaoyu Shen

**作者单位：**

- 香港理工大学计算学系
- 浙江省工业智能与数字孪生重点实验室，宁波东方理工大学

**联系方式：** xing-hao.chen@connect.polyu.hk, xyshen@eitech.edu.cn

**arXiv:** 2505.16782v3 [cs.CL] 31 Aug 2026

## 摘要

大语言模型（Large Language Models, LLMs）通过思维链（Chain-of-Thought, CoT）推理在复杂任务上展现了令人瞩目的性能。然而，传统思维链依赖于显式语言表达的中间步骤，这限制了其更广泛的适用性，尤其是在超越语言的抽象推理任务中。为了解决这一问题，潜在思维链推理（latent CoT reasoning）成为了研究热点，其推理过程嵌入在潜在空间中进行。通过将推理与显式语言生成解耦，潜在思维链有望提供更丰富的认知表示，并促进更灵活、更快速的推理。本文旨在全面概述这一新兴范式，并建立系统的分类体系。我们分析了近期的方法进展，从token层面的水平方法到layer层面的垂直策略对其进行分类。随后，我们深入探讨这些方法,重点阐述其设计原则、应用场景以及尚存的挑战。我们希望本综述能够为推进这一充满前景的大语言模型推理方向提供结构化的基础。<sup>1</sup>

## 1 引言

> 对于不可言说之物，人必须保持沉默。——路德维希·维特根斯坦

思维链（Chain-of-Thought, CoT）范式（Wei et al., 2022）鼓励大语言模型（Large Language Models, LLMs）用自然语言逐步阐述其推理过程，这在许多任务上显著提升了可解释性和性能（Guo et al., 2025; OpenAI, 2025; Qwen, 2025; Chen et al., 2025b）。通过将中间步骤语言化，思维链不仅提供了模型决策过程的透明视图，也提供了人类干预的机制。

然而，自然语言格式的内在约束限制了大语言模型的推理能力。首先是**表达冗余性**。推理链中的许多token在语法上是必需的，但在功能上对推理过程并非必要（例如"so"、"the"），这增加了token使用量，减慢了推理速度，却没有带来相应的推理质量提升（Feng et al., 2025; Sui et al., 2025; Shen et al., 2025b）。这种冗余性还增加了过拟合于风格化伪影而非真正推理信号的可能性（Lippmann and Yang, 2025）。其次是**语义瓶颈**。人类认知往往超越离散的语言符号，涉及抽象的、连续的或多概念的表示，这些表示难以精确语言化（Wittgenstein, 1922）。<sup>2</sup>将连续的推理动态强制转换为固定词汇的线性链条不可避免地导致信息损失（Hao et al., 2025）。

这些内在约束推动了向**潜在思维链**（latent Chain-of-Thought, latent CoT）推理的转变，模型不再通过显式语言token进行推理，而是在连续的潜在空间内推理（Zhang et al., 2025b）。如图1所示，潜在思维链用密集的高维表示替代了语言表达，这些表示作为计算推理的更原生基底。这种"去语言化"范式提供了若干优势：通过减少token层面的计算加速推理（Liu et al., 2025b），允许更丰富、更紧凑的推理表示（Li et al., 2025b; Butt et al., 2026），并支持多条推理轨迹的并行探索（Butt et al., 2026）。

![图1](works/imgs/2505-16782-translation/figure-1-placeholder.png)

**图1：** 显式思维链（左）用自然语言生成推理步骤，而潜在思维链（右）允许模型在潜在空间内部进行推理。

然而，这一新兴范式带来了新的挑战，主要源于推理过程的不可观测性。这造成了显著的训练和对齐问题，使得直接监督变得困难（Xu et al., 2025b; Ruan et al., 2025; Lindsey et al., 2025）。如果缺乏适当的监督，潜在轨迹可能会偏移，无法发展出结构化的内部推理或确保伦理可控性。此外，缺乏透明性导致了评估鸿沟：目前尚不清楚模型是在执行真正的推理，还是仅仅在利用输入-输出相关性（Ameisen et al., 2025）。

为了解决这些开放性问题，潜在思维链的研究近年来经历了快速而热烈的发展。最近的工作可大致分为几个方向：一些工作聚焦于新颖的架构设计（Zhu et al., 2025b）和隐式推理（Li et al., 2025c），而另一些则探索将潜在思维链作为高效或压缩推理的载体（Sui et al., 2025; Feng et al., 2025）。鉴于该领域的加速发展和不断扩大的范围，对全面而结构化的概述需求日益增长。本文提供了首个关于潜在思维链的深度综述，提出了统一的分类体系，从方法论基础、训练范式和认知影响等方面组织当前研究格局。

我们的主要贡献有三方面：

**(1) 系统分类体系。** 我们提出首个统一的分类体系，将潜在思维链研究组织为两大主要方法类别（见图2），阐明其假设、目标和创新点。

**(2) 深入讨论。** 基于该分类体系，我们对代表性工作进行详细分析，比较训练策略、架构范式、监督信号和效率权衡，提供设计空间的综合视图。

**(3) 挑战与未来方向。** 我们识别出潜在思维链中的关键开放性问题——如无监督训练、评估真实性和可解释性——并勾勒出未来研究的有前景方向。

---

<sup>1</sup> 相关论文列表将定期更新于 https://github.com/EIT-NLP/Awesome-Latent-CoT。

<sup>2</sup> 例如，像怀旧和苦乐参半这样的复杂情感是喜悦、悲伤和记忆的连续混合体，无法用固定词汇表达（Pinker, 1994）。


**图2：** 潜在思维链（CoT）推理的分类体系。

图2展示了完整的分类结构，包含以下主要类别：

**潜在思维链推理（Latent Chain-of-Thought Reasoning）**

- **Token层面水平方法（Token-wise Horizontal Level）§3**
  - **表示初始化（Representation Initialization）§3.1**
    - 隐藏状态（Hidden State）：如 Coconut (Hao et al., 2025)、CODI (Shen et al., 2025b)、LatentSeek (Li et al., 2025b)、System-1.5 Reasoning (Wang et al., 2025f)、PCCoT (Wu et al., 2025b)、KaVa (Kuzina et al., 2026)、FR-Ponder (He and Tang, 2025)、R-Capsule (Shan et al., 2025)、SIM-CoT (Wei et al., 2026)、Pythia Arch (Zeng et al., 2025a)、CCoT (Cheng and Durme, 2024)、HCoT (Liu et al., 2024b)、LatentEvolve (Zhang et al., 2025b)、LTA-Thinker (Wang et al., 2025d)、SoftCoT (Xu et al., 2025b,c)
    - 加权嵌入（Weighted Embedding）：如 Soft Thinking (Zhang et al., 2025f)、HRPO (Yue et al., 2025)、MoT-G (Jain and Rappazzo, 2025)、CoLaR (Tan et al., 2025b)、Butt et al. (2026)
    - 特殊向量（Special Vector）：如 Token Assorted (Su et al., 2025)、GainRouter (Zheng et al., 2025)、Latent Tokens (Sun et al., 2025b)、LightThinker (Zhang et al., 2025c)、CoCoMix (Tack et al., 2026)、DART (Jiang et al., 2025)、SynAdapt (Wang et al., 2025c)、MarCos (Liu et al., 2025b)
  
  - **模型优化（Model Optimization）§3.2**
    - 预训练（Pre-Training）：如 CoCoMix (Tack et al., 2026)、Ponder-LM2 (Zeng et al., 2026)
    - 后训练（Post-Training）：
      - 监督微调（Supervised fine-tuning）：如 Coconut、CODI、PCCoT、HCoT、CCoT、LTA-Thinker、CoLaR、System-1.5 Reasoning、SynAdapt、KaVa、MarCos、R-Capsule、SIM-CoT
      - 强化学习（Reinforcement Learning）：如 CoLaR、HRPO、LatentSeek、FR-Ponder、MoT-G、Butt et al. (2026)、SLPO (You et al., 2026b)
  
  - **推理探索（Inference Exploration）§3.3**
    - 序列扩展（Sequential Scaling）：如 LatentSeek、System-1.5 Reasoning、LatentEvolve、FR-Ponder
    - 并行扩展（Parallel Scaling）：如 SoftCoT++、PCCoT、Butt et al. (2026)、KaVa、LTA-Thinker、Pythia Arch

- **Layer层面垂直方法（Layer-wise Vertical Level）§4**
  - **模型架构（Model Architectures）**
    - 基于编码器的模型（Encoder-Based Models）：如 RELAY (Yu et al., 2026)、HRM (Wang et al., 2025a)
    - 基于解码器的模型（Decoder-Based Models）：如 CoTFormer (Mohtashami et al., 2025)、Huginn (Geiping et al., 2025)、LTO (Du et al., 2026)、ITT (Chen et al., 2025e)、Pondering LM (Zeng et al., 2025b)、Zhu et al. (2025d)、MoR (Bae et al., 2025)

- **分析（Analysis）§5**
  - **行为观察（Behavioral Observations）§5.1**：如 Li et al. (2025e)、Liu et al. (2024a)、Lin et al. (2025b)、Zhu et al. (2025d)、Saunshi et al. (2025)
  - **内部机制（Internal Mechanisms）§5.2**
    - 实证分析（Empirical Analysis）：如 Lindsey et al. (2025)、Hou et al. (2023)、Lin et al. (2025b)、Yang et al. (2024)、Shalev et al. (2024)、Wang et al. (2024a)、Kudo et al. (2025)、Yu (2025)、Zhang and Viteri (2025)、Brinkmann et al. (2024)、Wang et al. (2025h)、Yang et al. (2025b)、Lin et al. (2025a)、Wu et al. (2025a)、Csordás et al. (2025)、Li et al. (2024b)
    - 理论分析（Theoretical Analysis）：如 Zhu et al. (2025a)、Xu and Sato (2025)、Gozeten et al. (2025)、Zhu et al. (2026)、Saunshi et al. (2025)、Chen et al. (2026)

- **应用（Applications）§6**：如 Heima (Shen et al., 2025a)、LatentLM (Sun et al., 2024)、SSR (Liu et al., 2025c)、Mirage (Yang et al., 2025a)、MCOUT (Pham and Ngo, 2025)、LVR (Li et al., 2025a)、Debater (Ji et al., 2025)、ReaRec (Tang et al., 2025)、LCR-SER (Shi et al., 2025a)、LARES (Liu et al., 2025a)、LatentR3 (Zhang et al., 2025e)、LCDrive (Tan et al., 2025a)、LatentMAS (Zou et al., 2025)

## 2 预备知识

### 定义

我们首先形式化本综述的核心概念。**思维链**（Chain-of-Thought, CoT）是连接输入查询 x 与最终答案 y 的一系列中间推理步骤，c = (c₁, c₂, ..., cₜ)（Wei et al., 2022）。该推理过程可以以两种主要形式实例化，以"思维"展开的媒介来区分。

第一种是**显式思维链**（explicit CoT），其推理过程以自然语言表达。每个步骤 cₜ 被具体化为来自词汇表 V 的离散token序列（即 cₜ ∈ V*）。这种方法使模型的思维过程透明且人类可读。

相比之下，**潜在思维链**（Latent CoT）在非语言的高维潜在空间中表示推理轨迹（Geiping et al., 2025）。这里，每个步骤 cₜ 对应于一个紧凑的计算结构，如密集向量或模型隐藏状态的变换。这种方法为复杂认知过程提供了更紧凑且可能更具表达力的媒介，超越了离散语言的约束（Hao et al., 2025）。

### 综述概览

本综述系统地组织了潜在思维链推理领域。我们的分类体系（图2）沿两个主要轴构建，其灵感来源于Transformer中水平计算与垂直计算的区分（Deng et al., 2023）。

第一个轴是**token层面的水平方法**（§3），涵盖在生成最终答案之前生成一系列潜在思维的方法。第二个轴是**layer层面的垂直方法**（§4），聚焦于通过跨层的迭代计算深化推理的方法，我们按模型架构进行分类。

除了这一方法论核心，本综述还涵盖了关键分析（§5）、实际应用（§6），并以挑战和未来方向（§7）作为总结。

## 3 Token层面的水平方法

Token层面的水平方法的特征是，在生成最终答案的token之前，沿序列维度生成中间潜在思维来指导推理过程。这种方法允许模型"提前思考"，以紧凑的潜在格式形成连贯的推理计划，而非逐步将每个步骤语言化。

该范式的思想根源可追溯到两条互补的开创性研究线路。一条线路探索通过在序列中插入指定的"思考"或"规划"token，为模型提供额外计算的明确预算（Goyal et al., 2024; Wang et al., 2024b; Herel and Mikolov, 2024）。另一条并行线索旨在将这一推理过程内化，将显式思维链的逻辑直接嵌入模型的潜在表示中，而不扩展可见的token序列（Deng et al., 2023, 2024; Xu et al., 2025a）。<sup>3</sup>

这两条早期线索汇聚于一个关键洞察：主要优势源于在模型内部实现丰富的计算过程，独立于推理时生成的显式语言内容。遵循Transformer计算的常见概念化——区分沿序列的水平处理与跨层的垂直处理（Deng et al., 2023）——我们将在生成最终答案的token之前生成中间潜在思维来指导推理过程的方法定义为**token层面的水平方法**。我们围绕三个关键阶段组织讨论：**表示初始化**、**模型优化**和**推理探索**。

---

<sup>3</sup> 附录A提供了关于这些开创性工作的详细信息。

<PLACEHOLDER_FOR_FIGURE_3>

**图3：** 潜在表示初始化的三类代表性方法示意图。

### 3.1 表示初始化

第一个关键步骤是确定潜在思维的表示方式。这一**表示初始化**（Representation Initialization）是基础的设计选择，因为它决定了潜在空间的性质，并强烈影响模型的推理能力。如图3所示，我们根据潜在表示的来源将现有工作分为三种主要类型：模型的内部隐藏状态、现有词汇token的加权嵌入，以及新引入的特殊向量。<sup>4</sup>

#### 隐藏状态（Hidden State）

初始化的最直接和高效的策略之一是从模型的隐藏状态派生潜在思维。该方法利用模型内部已经存在的丰富上下文化表示，将其作为思维的原生媒介。当前方法可根据隐藏状态是来自模型本身还是辅助模型进行大致划分。

在**自包含方法**（self-contained approach）中，一种流行的技术是建立序列化的状态传递机制。Coconut（Chain of Continuous Thought）（Hao et al., 2025）、Pythia Arch（Zeng et al., 2025a）、KV缓存蒸馏（Kuzina et al., 2026）和System-1.5 Reasoning（Wang et al., 2025f）等工作采用给定步骤的最终隐藏状态，并将其重新注入作为后续步骤的输入，有效地替代了标准的token嵌入（Wang et al., 2025g）。

为了更好地将输出隐藏状态与模型的输入空间对齐，CODI（Continuous Chain-of-Thought via Self-Distillation）（Shen et al., 2025b）、PCCoT（Parallel Continuous Chain-of-Thought）（Wu et al., 2025b）和SIM-CoT（Supervised IMplicit-CoT）（Wei et al., 2026）等方法在下一步之前通过投影网络传递前一个隐藏状态。其他变体包括使用特殊token作为触发器（Shan et al., 2025）、提取和精炼完整的隐藏状态序列（Li et al., 2025b），或对隐藏状态应用加法更新（He and Tang, 2025）。

**辅助模型方法**（auxiliary model approach）将潜在思维的生成委托给一个独立模型，该模型随后向主LLM提供指导性的隐藏状态（Liu et al., 2024b; Cheng and Durme, 2024; Xu et al., 2025b,c; Zhang et al., 2025b; Wang et al., 2025d）。

#### 加权嵌入（Weighted Embedding）

该策略直接在模型的输入嵌入空间而非输出隐藏状态空间中操作。通过将计算保持在嵌入空间内，它确保潜在思维与模型学习到的词汇表保持高度关联（Zhang et al., 2025f; Zhuang et al., 2025; Yue et al., 2025; Butt et al., 2026; Jain and Rappazzo, 2025; Shi et al., 2026; Deng et al., 2025）。它创建概念的叠加，计算为现有词汇的加权平均，使模型能够捕捉超越单一输出的不确定性和细微差别。

#### 特殊向量（Special Vector）

除了利用现有的隐藏状态或嵌入，第三类方法引入专门设计的向量来表示潜在思维。这些特殊向量可以采取多种形式：从码本（codebook）中学习的离散嵌入（Su et al., 2025）、通过专门的压缩token表示整个推理序列（Sun et al., 2025b; Zhang et al., 2025c; Jiang et al., 2025; Wang et al., 2025c; Liu et al., 2025b），或使用稀疏自编码器提取的特征（Zheng et al., 2025; Tack et al., 2026）。<sup>4</sup>

### 3.2 模型优化

在潜在表示初始化之后，我们将焦点转向模型优化。由于方法主要在计算阶段有所不同，我们将其组织为两个主要范式：**(1) 预训练**方法，将潜在推理整合到模型的预训练阶段；**(2) 后训练**技术，通过专门的数据集和目标对基础模型进行微调。作为参考，我们在表1中总结了代表性方法的性能和计算效率。

---

<sup>4</sup> 附录B提供了这些方法的详细信息。关于这些类别中代表性方法的详细比较——包括其优化目标、模型骨干以及训练和评估数据集——见附录表2。

**表1：** 代表性方法的性能和效率比较。结果来源于各自的原始论文。"N/R"表示原始论文中未报告的指标。* 表示由CODI复现并报告的基线结果。

| 骨干模型 | 方法 | GSM8K准确率 (%) | #Tokens（平均）/ 效率说明 |
|---------|------|----------------|------------------------|
| **GPT-2** | No-CoT-SFT* | 19.1 | 2.2 |
| | CoT-SFT* | 41.8 | 25 |
| | Coconut (Hao et al., 2025) | 34.1 | 8.2 (6个连续思维token) |
| | CODI (Shen et al., 2025b) | 43.7 | N/R (6个连续思维token + 答案token) |
| | PCCoT (Wu et al., 2025b) | 49.48 | N/R (24个连续思维，T=3次额外迭代) |
| | SIM-CoT (Wei et al., 2026) (+Coconut) | 44.8 | 12.2 |
| | SIM-CoT (Wei et al., 2026) (+CODI) | 42.6 | 12.2 |
| | System-1.5 Reasoning (Wang et al., 2025f) | 46.66 | N/R (论文报告步数=2; CoT-SFT步数=26) |
| **LLaMA 3-1B-it** | No-CoT-SFT* | 44.1 | 2.2 |
| | CoT-SFT* | 66.7 | 25 |
| | Coconut* (Hao et al., 2025) | 45.3 | 8.2 (6个连续思维token) |
| | CODI (Shen et al., 2025b) | 55.6 | N/R (6个连续思维token + 答案token) |
| | PCCoT (Wu et al., 2025b) | 53.35 | N/R (24个连续思维，T=3次额外迭代) |
| | SIM-CoT (Wei et al., 2026) (+Coconut) | 42.2 | 13.2 |
| | SIM-CoT (Wei et al., 2026) (+CODI) | 56.1 | 13.2 |
| | KaVa (Kuzina et al., 2026) | 55.07 | N/R (轨迹和答案需要6.9次前向传递) |
| | CoLaR (Tan et al., 2025b) | 40.1 | 12.7 |

#### 3.2.1 预训练

核心思想是修改标准的语言建模目标，使模型在产生每个token预测之前，必须在潜在空间内执行中间推理计算。近期研究表明，这种整合可以在监督的谱系上实现。

PonderLM-2（Zeng et al., 2026）声称模型可以隐式学习潜在推理，其中中间思维作为优化下一token预测的副产品自然涌现。CoCoMix（Continuous Concept Mixing）（Tack et al., 2026）通过纳入辅助语义信号显式引导推理过程。然而，此类方法也引入了大量的计算开销，并且难以区分观察到的改进是源于真正的推理能力还是额外的表示容量。

#### 3.2.2 后训练

在主导的**后训练**范式中，我们进一步根据基于**监督微调**（Supervised Fine-Tuning, SFT）的方法和利用**强化学习**（Reinforcement Learning, RL）的方法进行区分。基于SFT的方法通过提供监督信号来训练模型产生潜在思维。这些方法可根据对潜在过程的监督是间接的（聚焦于最终结果）还是直接的（针对潜在表示本身）进行分类。

**SFT中的间接监督。** 该类方法通过仅对人类可读的输出应用损失函数来优化潜在推理，而不为中间潜在思维提供直接目标，声称通过学习预测正确的后续文本，模型将隐式形成有用的潜在表示（Hao et al., 2025）。另一种形式的间接指导通过知识蒸馏提供，约束某个token的隐藏表示，从而使学生模型的行为与执行显式思维链的教师模型对齐（Shen et al., 2025b; Wu et al., 2025b）。

Wang et al. (2025d) 引入了分布约束，使用KL散度确保表示在语义上保持接近问题，使用对比学习使其聚焦于关键推理步骤，或使用类似VAE的框架通过将先验与从真实文本推断的后验匹配来正则化表示（Liu et al., 2025b）。

**SFT中的直接监督。** 这些方法为潜在表示提供显式的"黄金"目标，通常源自其意图替换的内容。这提供了对潜在过程的更大控制，并可以改善训练稳定性。一种流行的策略是训练表示重建其对应的语言推理步骤。这通常通过辅助解码器实现，该解码器将每个潜在向量作为输入，并使用标准交叉熵损失训练以重现该推理步骤的原始文本或更高层次的文本计划（Wei et al., 2026; He et al., 2025; Shan et al., 2025; He et al., 2025）。

其他方法使用对比损失将特殊潜在token的表示拉近到其所代表的完整文本的池化表示（Liu et al., 2024b）。更直接的方法使用均方误差（Mean Squared Error, MSE）损失训练学生模型生成在数值上与教师在相应步骤的最终隐藏状态匹配的潜在向量（Cheng and Durme, 2024; Wang et al., 2025f）。这种监督最精细的形式涉及提供密集的逐步信号，训练学生的整个潜在KV缓存（KV-cache）以模仿教师KV缓存的压缩版本（Kuzina et al., 2026），或监督潜在头预测推理链中的下一个压缩嵌入（Tan et al., 2025b）。

**强化学习。** RL提供了SFT的替代方案，使模型能够自主发现推理策略。模型不是被真实思维链引导，而是被训练以最大化奖励信号，该信号通常基于最终结果。一种常见方法是首先用SFT初始化模型，然后使用策略梯度算法进行微调，如REINFORCE或更样本高效的GRPO（Group Relative Policy Optimization）（Tan et al., 2025b; Butt et al., 2026; Jain and Rappazzo, 2025; Butt et al., 2026）。

为确保训练稳定性，通常使用KL散度惩罚以防止模型过度偏离参考策略（Yue et al., 2025; Butt et al., 2026）。该框架可以扩展到超越简单准确率奖励，纳入其他目标，如计算效率（He and Tang, 2025）。

### 3.3 推理探索

除了模型训练，潜在推理模型的全部潜力可以在推理期间进一步释放（Wang et al., 2025e）。遵循测试时扩展范式（test-time scaling）（Wang et al., 2025b; Zhang et al., 2025d），我们将推理探索策略分为两类（如图4所示）：

**(1) 序列扩展**（Sequential Scaling）方法，逐个生成潜在思维以形成单一推理链。它们专注于精炼单一的潜在思维链。这些技术可以通过在测试时迭代优化潜在轨迹来提高推理质量（Li et al., 2025b; Zhang et al., 2025b; Ye et al., 2026），或通过根据问题难度自适应分配计算资源来提高效率（Wang et al., 2025f; He and Tang, 2025）。

**(2) 并行扩展**（Parallel Scaling）方法，同时探索多条推理路径以提高解决方案质量或效率（You et al., 2026a）。该方法通过探索多样化的潜在解决方案集来提升性能和鲁棒性，类似于显式推理中的自洽性（self-consistency）（Xu et al., 2025c; Butt et al., 2026; Wu et al., 2025b）。这些策略也可以被设计为通过推理步骤的并发处理来改善推理延迟（Wang et al., 2025d; Zeng et al., 2025a）。

<PLACEHOLDER_FOR_FIGURE_4>

**图4：** 潜在思维链推理的推理探索示意图（包括并行扩展和序列扩展）。

## 4 Layer层面的垂直方法

受人类推理在言语表达之前通常涉及循环神经活动的发现启发（Goldman-Rakic, 1995），近期研究为LLM增强了循环单元，通过layer层面的垂直循环迭代精炼隐藏状态，允许模型的内部状态在产生下一个token之前巩固一个"思维"，如图5所示。

这种垂直的循环驱动机制旨在模拟类人的"先思考后说话"动态——保留中间进展的潜在空间风格推理，同时仍维持简洁的内部轨迹——从而在完全语言化的思维链和纯粹沉默的token层面推理之间提供了一个中间地带。我们根据架构类型对现有方法进行分类：基于编码器与基于解码器的Transformer。

### 基于编码器的模型

该类别指采用仅编码器的循环Transformer作为核心推理引擎的方法，其中编码器被重复应用，通过垂直循环迭代来迭代精炼潜在表示。

例如，HRM（Hierarchical Reasoning Model，分层推理模型）（Wang et al., 2025a）采用两层结构，在循环中实现从粗到细的推理，而不生成显式的思维步骤。RELAY（REasoning through Loop Alignment iterativelY，通过循环对齐迭代推理）（Yu et al., 2026）建立在基于编码器的循环Transformer之上，通过将每次循环迭代与思维链步骤对齐实现强大的长度泛化，使其能够产生可靠的长时程推理链，这些推理链随后用于训练自回归模型。

### 基于解码器的模型

与基于编码器的循环推理相比，这些方法采用循环驱动的解码器，在发出每个输出token之前重复应用（部分）解码器栈来精炼隐藏状态。现有方法可大致分为两类：

**(i) 端到端的自适应深度循环**，其中循环解码器经过端到端训练，使每个token动态决定需要多少次内部"思考"步骤。核心洞察是并非所有推理步骤都同样困难；因此，模型应该能够对复杂token进行更长时间的思考，对简单token快速处理。

这通过各种架构设计实现，例如在解码器中实现循环结构（Geiping et al., 2025）、使用轻量级路由器在逐token基础上控制循环深度（Chen et al., 2025e; Bae et al., 2025），或将每次循环的输出具体化为潜在"思维token"以改善信息

          答案
                                                                   5.1   行为观察
         解码                                                  本小节回顾了专注于潜在思维链模型可观察行
                                                                   为的实证研究，包括任务准确性和扩展特性，
                                                                   而不深入探讨其隐藏状态。Zhu等人（2025d）、
                                   MLP
                                                                   Li等人（2025e）和Saunshi等人（2025）的研
                                 注意力机制
                                                                   究表明，重复应用同一组Transformer层——有
                                         第T层
    Layer层面的循环              ⋯                              效增加模型的计算深度——显著改善了多步推
                                                        高       理能力，即使保持参数总数（因此也是存储的
                                   MLP                             知识量）几乎不变。这一系列证据强调，推理
                                 注意力机制                         能力可以通过更深的计算来增强，而不是通过
                                         第1层                      扩大模型规模，从而为第4节讨论的方法提供
         编码                                       低        了实证支持。为了探究推理步骤是否可以在内
                                                循环深度
                                                                   部而非显式语言化的方式进行，Liu等人（2024a）
        输入提示
                                                                   证明模型可以在生成思维链时内化冗余的中间
图5：layer层面垂直方法的潜在思维链推理示意图。                                  步骤，而Lin等人（2025b）发现，当模型在高度
                                                                   规律的模式上训练时，类似捷径的隐式推理往
                                                                   往会出现。这些发现表明，潜在思维链可以完
tion flow（Mohtashami等，2025）。（ii）循环                           全在隐藏表示内展开，而无需发出完整的推理
内部的潜在语义监督解决了潜在思考保持不透                                        token序列，这为面向内化思维链的研究工作
明且通常无监督的挑战，缺乏明确的信号来定                                        （Deng等，2024）提供了实证支持。通过检查
义什么是"好的"潜在轨迹。为了应对这一问题，                                     这些行为，这些分析为进一步发展潜在思维链
Zeng等人（2025b）使用连续的、概率加权的嵌                                   方法提供了宝贵的见解。
入来创建更平滑的中间目标。Du等人（2026）则
采用分类器来提供直接的"潜在奖励"，以引导                                     5.2   内部机制
推理轨迹。
                                                                   虽然行为描述了潜在思维链如何在输出层面表
   总体而言，这些方法表明，推理能力可以不                                      现，但揭示其内部机制需要检查模型的表征动
通过扩大参数集，而是通过沿着网络的垂直轴                                        态及其理论推理能力。我们将现有分析分为两
反复应用同一组参数来增强。通过将深度重新                                        个互补的方向：理论分析，比较不同潜在思维
定义为一种灵活的资源而非固定的架构选择，                                        链范式与显式思维链的推理能力；以及实证分
这一研究方向建立了一个有原则的"先思考后                                        析，通过探测隐藏状态来研究潜在思维链在推
说话"范式，弥合了完全语言化和静默的潜在                                        理过程中如何展开。
思维链推理之间的鸿沟。

                                                                   理论分析 近期研究（Zhu等，2025a；MAA，
5   分析                                                       2024；Zhu等，2026）分析了第3节介绍的范式，
                                                                   并表明token层面的水平方法可以用比显式思维
为了理解潜在思维链的内部机制，研究人员                                        链显著更少的步骤解决某些结构化推理问题。
探索了多个方向，以考察潜在思维链模型在外                                        此外，Xu和Sato（2025）以及Saunshi等人（2025）
部如何表现，以及其内部计算如何产生推理。                                        正式分析了循环Transformer（第4节），表明
我们将现有的分析工作组织为两个互补的小节：                                       layer层面的垂直方法不仅在广泛的推理任务中
行为观察，分析采用潜在思维链的模型的输出                                        保持有效，而且支持一定程度的并行计算，使
行为和扩展模式；以及内部机制，探索潜在思                                        其比显式思维链固有的顺序性质更高效。这些
维链如何在模型内部产生。                                                 理论结果提供了证据，表明潜在思维链在计算
                                                                   效率和理论优势上可以优于显式思维链。


实证分析 这一研究方向主要使用logit lens（nostalge-
braist，2020）来探测隐藏状态，以调查模型在推
理过程中是否进行潜在思维链。多项研究报告
了大语言模型表现出这种内化推理的证据（Lindsey
等，2025；Hou等，2023；Brinkmann等，2024；
Yang等，2024；Shalev等，2024；Zhang和Viteri，
2025；Wang等，2025h；Yang等，2025b）。然而，
其他研究对这一观点提出了质疑：Wang等人（2024a）
认为，Transformer只有在远超标准过拟合的"顿悟式"
（grokking）长时间训练后才发展出隐式推理；Kudo
等人（2025）发现，模型在首次阅读问题时并未得
出答案，而是在生成推理链时逐步获得（部分）答案；
Yu（2025）则表明，仅靠提示词并不能激发潜在思
维链，只有在训练后才会出现。Lin等人（2025b）
发现了进一步的局限性，他们观察到潜在思维链行
为仅在固定模式的训练数据下出现；Csordás等人
（2025）发现在更深层中没有系统性地向更高层次
推理推进；Wu等人（2025a）则表明，单一token路
径无法分支为多个推理线程。这些研究揭示了一场
持续的争论：一些分析在隐藏表示中检测到潜在思
维链的迹象，而另一些则表明这种推理是脆弱的、
高度依赖条件的，或在许多实际场景中并不存在。


6   应用

潜在思维链推理已成功应用于基于自然语言的文
本推理任务（参见附录C）。下面我们讨论其他代
表性应用。

多模态推理与生成 潜在思维链最近已扩展到多
模态领域，在这些领域中，用自然语言生成逐步
解释既低效又在语义上脆弱。为了解决这个问题，
近期的视觉方法（Shen等，2025a；Liu等，2025c；
Li等，2025a；Yang等，2025a；Pham和Ngo，
2025；Chen等，2025a；Sun等，2025a）将中间
推理嵌入到潜在的视觉或空间表示中，增强了深
度感知和细粒度理解。基于这些能力，自动驾驶
中的潜在世界模型利用这一范式来预测未来状态
并通过对动作对齐的潜在表示进行推理来优化规
划（Li等，2025d；Tan等，2025a）。潜在思维链
的多功能性还扩展到听觉领域，如语音合成（Xue
等，2025），以及更广泛的统一多模态生成（Sun
等，2024）。随着模态的多样化，引导这些潜在空
间的能力可能成为可控、高效多模态智能的关键。

信息检索与推荐 潜在思维链推理已被应用于增
强信息检索系统（Zhang等，2025e），在这些系统
中，传统的单次编码方法往往无法捕捉文档的复
杂语义或用户偏好的演化性质。在密集检索中，
这涉及通过一系列深思熟虑（chain of deliberation）
创建更丰富的文档嵌入（Ji等，2025）。在推荐系
统中，它允许通过在潜在空间中反复精炼用户的
交互历史来更深入地理解用户兴趣（Tang等，2025；
Liu等，2025a），或通过对嘈杂的跨域信号（如搜
索历史）进行推理（Shi等，2025a）。


7   挑战与未来方向

挑战 （1）训练不稳定性。当前方法仍然不如显
式思维链方法，主要是由于训练的不稳定性。开
发有效的潜在训练方法仍然是一个关键挑战。（2）
泛化困难。使用潜在思维链技术训练的模型往往
难以处理训练期间未遇到的新问题结构或推理模
式（Lin等，2025c）。这种脆弱性凸显了在潜在空
间中开发真正可泛化的推理能力所面临的巨大挑
战。（3）可解释性问题。近期研究表明，模型经
常在其"头脑"中进行推理，而这些推理并未反映
在其语言化的思维链中，这引发了对不忠实或隐
藏内部过程的担忧（Chen等，2025d；Lindsey等，
2025）。这种向潜在思维链的转变带来了理解模
型如何得出特定结论的挑战。

未来方向 （1）替代架构。除了传统的Transformer
架构之外，循环Transformer变体，如预训练的
循环式（Looped）（Zhu等，2025c）、递归式
（Recursive）（Zhang等，2025a）和扩散语言模型
（Ye等，2024；Huang等，2025；Kang等，2026）。
（2）可解释性、验证与隐私。开发有效的方法来
探测、解释或验证潜在表示对于提高透明度和校
准潜在思维链推理行为至关重要（Chen等，2025c）。
利用这种隐式特性来保护敏感数据和专有逻辑免
受提示泄漏，为隐私保护推理提供了有前景的途
径（Green等，2025）。（3）训练方法。强化学习
为探索大语言模型增强潜在思维链的潜力提供了
可行的解决方案（Guo等，2025）。采用从简单到
复杂训练过程的课程学习也很有前景。（4）自主
智能体与多智能体系统。传统智能体通常生成冗
长且啰嗦的推理序列，引入了大量的计算开销
（Zhou等，2025；Li等，2024a；Zhang等，2024）。
潜在思维链推理通过实现更紧凑的决策和更快的
智能体规划来解决这个问题。在多智能体系统中，
共享的潜在工作记忆使得无损信息交换和直接、
高效的协作成为可能（Zou等，2025）。（5）社会
智能。潜在思维链为建模心智理论（Theory of 
Mind）所必需的嵌套心理状态提供了自然的基础
（Ma等，2023）。将潜在信念建模嵌入推理流程
可能为实现具有社交能力的AI提供可扩展的路径。


8   结论

本文对大语言模型中的潜在思维链推理进行了全
面综述。将推理从表层语言移入潜在空间，使得
更抽象、高效和可扩展的推理成为可能。我们总
结了关键方法，识别了主要挑战，并强调了有前
景的未来方向。潜在思维链的前景不仅在于优化
推理；它指向一个模型可以以不严格局限于语言
的方式进行推理的未来。我们希望本综述奠定坚
实的基础，并为支持这一新兴领域的进一步探索
提供有价值的见解。

局限性

虽然本综述对大语言模型中潜在思维链推理的现
有方法和分析提供了全面回顾，但在可解释性、
内部分析和对齐方面仍存在一些局限性。由于这
一新兴领域的广度和快速演进，我们可能无意中
遗漏了其他有价值的贡献。我们强调了几个有前
景的未来方向，包括替代架构、训练范式和大语
言模型智能体。此外，由于许多被调研的工作依
赖于小规模模型或有限的基准测试，因此需要更
及时和更严格的实证验证。我们倡导持续深入的
研究，为从业者提供关于潜在推理模型设计和部
署的可操作且稳健的见解。

伦理声明

本综述完全基于公开可用的研究论文、模型和数
据集。所有引用的工作均得到适当引用，并按照
其各自的许可和预期目的使用。虽然潜在推理引
入了一些固有挑战，但本综述旨在提供对该领域
中立、结构化的概述，而不推广特定的部署方式。
我们强调未来工作在解决潜在推理中的可解释性、
安全性和透明度方面的重要性。

致谢

我们感谢所有匿名审稿人在审稿过程中提供的宝
贵意见。本研究得到香港研究资助局（GRF No. 
15209724）的资助支持。

参考文献

Emmanuel Ameisen, Jack Lindsey, Adam Pearce, Wes
  Gurnee, Nicholas L. Turner, Brian Chen, Craig
  Citro, David Abrahams, Shan Carter, Basil Hosmer,
  Jonathan Marcus, Michael Sklar, Adly Templeton,
  Trenton Bricken, Callum McDougall, Hoagy Cun-
  ningham, Thomas Henighan, Adam Jermyn, Andy
  Jones, Andrew Persic, Zhenyi Qi, T. Ben Thompson,
  Sam Zimmerman, Kelley Rivoire, Thomas Conerly,
  Chris Olah, and Joshua Batson. 2025. Circuit tracing:
  Revealing computational graphs in language models.
  Transformer Circuits Thread.

Sangmin Bae, Yujin Kim, Reza Bayat, Sungnyun Kim,
  Jiyoun Ha, Tal Schuster, Adam Fisch, Hrayr Haru-
  tyunyan, Ziwei Ji, Aaron Courville, and Se-Young
  Yun. 2025. Mixture-of-recursions: Learning dy-
  namic recursive depths for adaptive token-level com-
  putation. In The Thirty-ninth Annual Conference on
  Neural Information Processing Systems.

Jannik Brinkmann, Abhay Sheshadri, Victor Levoso,
  Paul Swoboda, and Christian Bartelt. 2024. A mech-
  anistic analysis of a transformer trained on a sym-
  bolic multi-step reasoning task. In Findings of
  the Association for Computational Linguistics: ACL
  2024, pages 4082–4102, Bangkok, Thailand. Associ-
  ation for Computational Linguistics.

Natasha Butt, Ariel Kwiatkowski, Ismail Labiad, Julia
  Kempe, and Yann Ollivier. 2026. Soft tokens, hard
  truths. In The Fourteenth International Conference
  on Learning Representations.

Chao Chen, Zhixin Ma, Yongqi Li, Yupeng Hu, Yinwei
  Wei, Wenjie Li, and Liqiang Nie. 2025a. Reasoning
  in the dark: Interleaved vision-text reasoning in latent
  space. Preprint, arXiv:2510.12603.

Qiguang Chen, Libo Qin, Jinhao Liu, Dengyun Peng,
  Jiannan Guan, Peng Wang, Mengkang Hu, Yuhang
  Zhou, Te Gao, and Wanxiang Che. 2025b. Towards
  reasoning era: A survey of long chain-of-thought
  for reasoning large language models. Preprint,
  arXiv:2503.09567.

Runjin Chen, Zhenyu Zhang, Junyuan Hong, Souvik
  Kundu, and Zhangyang Wang. 2025c. Seal: Steer-
  able reasoning calibration of large language models
  for free. Preprint, arXiv:2504.07986.

Xinghao Chen, Chak Tou Leong, Guo Wenjin, Jian
  Wang, Wenjie Li, and Xiaoyu Shen. 2026. What
  makes effective supervision in latent chain-of-
  thought: An information-theoretic analysis. In
  Forty-third International Conference on Machine
  Learning.

Yanda Chen, Joe Benton, Ansh Radhakrishnan,
  Jonathan Uesato, Carson Denison, John Schulman,
  Arushi Somani, Peter Hase, Misha Wagner, Fabien
  Roger, Vlad Mikulik, Samuel R. Bowman, Jan Leike,
  Jared Kaplan, and Ethan Perez. 2025d. Reasoning
  models don't always say what they think. Preprint,
  arXiv:2505.05410.

Yilong Chen, Junyuan Shang, Zhenyu Zhang, Yanxi
  Xie, Jiawei Sheng, Tingwen Liu, Shuohuan Wang,
  Yu Sun, Hua Wu, and Haifeng Wang. 2025e. In-
  ner thinking transformer: Leveraging dynamic depth
  scaling to foster adaptive internal thinking. Preprint,
  arXiv:2502.13842.

Jeffrey Cheng and Benjamin Van Durme. 2024. Com-
  pressed chain of thought: Efficient reasoning through
  dense representations. Preprint, arXiv:2412.13171.

Karl Cobbe, Vineet Kosaraju, Mohammad Bavarian,
  Mark Chen, Heewoo Jun, Lukasz Kaiser, Matthias
  Plappert, Jerry Tworek, Jacob Hilton, Reiichiro
  Nakano, Christopher Hesse, and John Schulman.
  2021. Training verifiers to solve math word prob-
  lems. Preprint, arXiv:2110.14168.

Róbert Csordás, Christopher D. Manning, and Christo-
  pher Potts. 2025. Do language models use their depth
  efficiently? Preprint, arXiv:2505.13898.

Jingcheng Deng, Liang Pang, Zihao Wei, Shichen
  Xu, Zenghao Duan, Kun Xu, Yang Song, Huawei
  Shen, and Xueqi Cheng. 2025. Latent reasoning in
  llms as a vocabulary-space superposition. Preprint,
  arXiv:2510.15522.

Yuntian Deng, Yejin Choi, and Stuart Shieber. 2024.
  From explicit cot to implicit cot: Learning to inter-
  nalize cot step by step. Preprint, arXiv:2405.14838.

Yuntian Deng, Kiran Prasad, Roland Fernandez, Paul
  Smolensky, Vishrav Chaudhary, and Stuart Shieber.
  2023. Implicit chain of thought reasoning via knowl-
  edge distillation. Preprint, arXiv:2311.01460.

Hanwen Du, Yuxin Dong, and Xia Ning. 2026. La-
  tent thinking optimization: Your latent reasoning
  language model secretly encodes reward signals in
  its latent thoughts. In The Fourteenth International
  Conference on Learning Representations.

Sicheng Feng, Gongfan Fang, Xinyin Ma, and Xinchao
  Wang. 2025. Efficient reasoning models: A survey.
  Transactions on Machine Learning Research.

Jonas Geiping, Sean Michael McLeish, Neel Jain, John
  Kirchenbauer, Siddharth Singh, Brian R. Bartold-
  son, Bhavya Kailkhura, Abhinav Bhatele, and Tom
  Goldstein. 2025. Scaling up test-time compute
  with latent reasoning: A recurrent depth approach.
  In The Thirty-ninth Annual Conference on Neural
  Information Processing Systems.

Mor Geva, Daniel Khashabi, Elad Segal, Tushar Khot,
  Dan Roth, and Jonathan Berant. 2021. Did aristotle
  use a laptop? a question answering benchmark with
  implicit reasoning strategies. Transactions of the
  Association for Computational Linguistics, 9:346–
  361.

P.S Goldman-Rakic. 1995. Cellular basis of working
  memory. Neuron, 14(3):477–485.

Sachin Goyal, Ziwei Ji, Ankit Singh Rawat, Aditya Kr-
  ishna Menon, Sanjiv Kumar, and Vaishnavh Na-
  garajan. 2024. Think before you speak: Train-
  ing language models with pause tokens.          In
  The Twelfth International Conference on Learning
  Representations.

Halil Alperen Gozeten, M. Emrullah Ildiz, Xuechen
  Zhang, Hrayr Harutyunyan, Ankit Singh Rawat, and
  Samet Oymak. 2025. Continuous chain of thought
  enables parallel exploration and reasoning. In ICML
  2025 TokShop Workshop. Non-archival workshop
  paper.

Tommaso Green, Martin Gubri, Haritz Puerto, Sang-
  doo Yun, and Seong Joon Oh. 2025. Leaky thoughts:
  Large reasoning models are not private thinkers. In
  Proceedings of the 2025 Conference on Empirical
  Methods in Natural Language Processing, pages
  26507–26529, Suzhou, China. Association for Com-
  putational Linguistics.

Daya Guo, Dejian Yang, Haowei Zhang, Junxiao Song,
  Ruoyu Zhang, Runxin Xu, Qihao Zhu, Shirong Ma,
  Peiyi Wang, Xiao Bi, et al. 2025. Deepseek-r1: In-
  centivizing reasoning capability in llms via reinforce-
  ment learning. Preprint, arXiv:2501.12948.

Shibo Hao, Sainbayar Sukhbaatar, DiJia Su, Xian Li,
  Zhiting Hu, Jason E Weston, and Yuandong Tian.
  2025. Training large language models to reason in
  a continuous latent space. In Second Conference on
  Language Modeling.

Yinhan He, Wendy Zheng, Yaochen Zhu, Zaiyi Zheng,
  Lin Su, Sriram Vasudevan, Qi Guo, Liangjie Hong,
  and Jundong Li. 2025. Semcot: Accelerating
  chain-of-thought reasoning through semantically-
  aligned implicit tokens. In The Thirty-ninth Annual
  Conference on Neural Information Processing
  Systems.

Yixin He and Lumingyuan Tang. 2025. Learning to
  ponder: Adaptive reasoning in latent space. Preprint,
  arXiv:2509.24238.

Dan Hendrycks, Collin Burns, Steven Basart, Andy Zou,
  Mantas Mazeika, Dawn Song, and Jacob Steinhardt.
  2021a. Measuring massive multitask language under-
  standing. In International Conference on Learning
  Representations.

Dan Hendrycks, Collin Burns, Saurav Kadavath, Akul
  Arora, Steven Basart, Eric Tang, Dawn Song,
  and Jacob Steinhardt. 2021b. Measuring mathe-
  matical problem solving with the MATH dataset.
  In Thirty-fifth Conference on Neural Information
  Processing Systems Datasets and Benchmarks Track
  (Round 2).

David Herel and Tomas Mikolov. 2024. Think-
  ing tokens for language modeling. Preprint,
  arXiv:2405.08644.

Yifan Hou, Jiaoda Li, Yu Fei, Alessandro Stolfo,
  Wangchunshu Zhou, Guangtao Zeng, Antoine Bosse-
  lut, and Mrinmaya Sachan. 2023. Towards a mech-
  anistic interpretation of multi-step reasoning capa-
  bilities of language models. In Proceedings of the
  2023 Conference on Empirical Methods in Natural
  Language Processing, pages 4902–4919, Singapore.
  Association for Computational Linguistics.

Zemin Huang, Zhiyang Chen, Zijun Wang, Tiancheng
  Li, and Guo-Jun Qi. 2025. Reinforcing the diffu-
  sion chain of lateral thought with diffusion language
  models. In The Thirty-ninth Annual Conference on
  Neural Information Processing Systems.

Adit Jain and Brendan Rappazzo. 2025. Learn-
  ing to reason with mixture of tokens. Preprint,
  arXiv:2509.21482.

Naman Jain, King Han, Alex Gu, Wen-Ding Li, Fanjia
  Yan, Tianjun Zhang, Sida Wang, Armando Solar-
  Lezama, Koushik Sen, and Ion Stoica. 2025. Live-
  codebench: Holistic and contamination free evalu-
  ation of large language models for code. In The
  Thirteenth International Conference on Learning
  Representations.

Yifan Ji, Zhipeng Xu, Zhenghao Liu, Yukun Yan, Shi
  Yu, Yishan Li, Zhiyuan Liu, Yu Gu, Ge Yu, and
  Maosong Sun. 2025. Learning more effective rep-
  resentations for dense retrieval through deliberate
  thinking before search. Preprint, arXiv:2502.12974.

Nan Jiang, Ziming Wu, De-Chuan Zhan, Fuming Lai,
  and Shaobing Lian. 2025. Dart: Distilling au-
  toregressive reasoning to silent thought. Preprint,
  arXiv:2506.11752.

Carlos E Jimenez, John Yang, Alexander Wettig,
  Shunyu Yao, Kexin Pei, Ofir Press, and Karthik R
  Narasimhan. 2024. SWE-bench: Can language
  models resolve real-world github issues?      In
  The Twelfth International Conference on Learning
  Representations.

Mingyu Jin, Weidi Luo, Sitao Cheng, Xinyi Wang,
  Wenyue Hua, Ruixiang Tang, William Yang Wang,
  and Yongfeng Zhang. 2025. Disentangling mem-
  ory and reasoning ability in large language models.
  In Proceedings of the 63rd Annual Meeting of the
  Association for Computational Linguistics (Volume
  1: Long Papers), pages 1681–1701, Vienna, Austria.
  Association for Computational Linguistics.

Haoqiang Kang, Yizhe Zhang, Nikki Lijing Kuang,
  Nicklas Majamaki, Navdeep Jaitly, Yian Ma, and
  Lianhui Qin. 2026.       Ladir: Latent diffusion
  enhances LLMs for text reasoning.       In The
  Fourteenth International Conference on Learning
  Representations.

Keito Kudo, Yoichi Aoki, Tatsuki Kuribayashi, Shusaku
  Sone, Masaya Taniguchi, Ana Brassard, Keisuke
  Sakaguchi, and Kentaro Inui. 2025. Think-to-talk
  or talk-to-think? when llms come up with an an-
  swer in multi-step arithmetic reasoning. Preprint,
  arXiv:2412.01113.

Anna Kuzina, Maciej Pióro, and Babak Ehte-
  shami Bejnordi. 2026. Kava: Latent reasoning
  via compressed KV-cache distillation. In The
  Fourteenth International Conference on Learning
  Representations.

Bangzheng Li, Ximeng Sun, Jiang Liu, Ze Wang,
  Jialian Wu, Xiaodong Yu, Hao Chen, Emad Barsoum,
  Muhao Chen, and Zicheng Liu. 2025a. Latent visual
  reasoning. Preprint, arXiv:2509.24251.

Hengli Li, Chenxi Li, Tong Wu, Xuekai Zhu, Yux-
  uan Wang, Zhaoxin Yu, Eric Hanchen Jiang, Song-
  Chun Zhu, Zixia Jia, Ying Nian Wu, and Zilong
  Zheng. 2025b. Seek in the dark: Reasoning via test-
  time instance-level policy gradient in latent space.
  Preprint, arXiv:2505.13308.

Jindong Li, Yali Fu, Li Fan, Jiahong Liu, Yao Shu,
   Chengwei Qin, Menglin Yang, Irwin King, and
   Rex Ying. 2025c. Implicit reasoning in large lan-
   guage models: A comprehensive survey. Preprint,
   arXiv:2509.02350.

Yingyan Li, Lue Fan, Jiawei He, Yuqi Wang, Yun-
  tao Chen, Zhaoxiang Zhang, and Tieniu Tan. 2025d.
  Enhancing end-to-end autonomous driving with la-
  tent world model. In The Thirteenth International
  Conference on Learning Representations.

Yuanchun Li, Hao Wen, Weijun Wang, Xiangyu Li,
  Yizhen Yuan, Guohong Liu, Jiacheng Liu, Wenxing
  Xu, Xiang Wang, Yi Sun, Rui Kong, Yile Wang,
  Hanfei Geng, Jian Luan, Xuefeng Jin, Zilong Ye,
  Guanjing Xiong, Fan Zhang, Xiang Li, Mengwei Xu,
  Zhijun Li, Peng Li, Yang Liu, Ya-Qin Zhang, and
  Yunxin Liu. 2024a. Personal llm agents: Insights and
  survey about the capability, efficiency and security.
  Preprint, arXiv:2401.05459.

Zhaoyi Li, Gangwei Jiang, Hong Xie, Linqi Song, Defu
  Lian, and Ying Wei. 2024b. Understanding and
  patching compositional reasoning in llms. Preprint,
  arXiv:2402.14328.

Ziyue Li, Yang Li, and Tianyi Zhou. 2025e. Skip a layer
  or loop it? test-time depth adaptation of pretrained
  llms. Preprint, arXiv:2507.07996.

Pengxiao Lin, Zheng-An Chen, and Zhi-Qin John
  Xu. 2025a. Identity bridge: Enabling implicit
  reasoning via shared latent memory. Preprint,
  arXiv:2509.24653.

Tianhe Lin, Jian Xie, Siyu Yuan, and Deqing Yang.
  2025b. Implicit reasoning in transformers is reason-
  ing through shortcuts. In Findings of the Association
  for Computational Linguistics: ACL 2025.

Tianhe Lin, Jian Xie, Siyu Yuan, and Deqing Yang.
  2025c. Implicit reasoning in transformers is reason-
  ing through shortcuts. Preprint, arXiv:2503.07604.

Jack Lindsey, Wes Gurnee, Emmanuel Ameisen, Brian
   Chen, Adam Pearce, Nicholas L. Turner, Craig
   Citro, David Abrahams, Shan Carter, Basil Hosmer,
   Jonathan Marcus, Michael Sklar, Adly Templeton,
   Trenton Bricken, Callum McDougall, Hoagy Cun-
   ningham, Thomas Henighan, Adam Jermyn, Andy
   Jones, Andrew Persic, Zhenyi Qi, T. Ben Thompson,
   Sam Zimmerman, Kelley Rivoire, Thomas Conerly,
   Chris Olah, and Joshua Batson. 2025. On the biol-
   ogy of a large language model. Transformer Circuits
   Thread.

Wang Ling, Dani Yogatama, Chris Dyer, and Phil Blun-
  som. 2017. Program induction by rationale gen-
  eration: Learning to solve and explain algebraic
 word problems. In Proceedings of the 55th Annual
  Meeting of the Association for Computational
  Linguistics (Volume 1: Long Papers), pages 158–
 167, Vancouver, Canada. Association for Compu-
  tational Linguistics.

Philip Lippmann and Jie Yang. 2025. Style over sub-
  stance: Distilled language models reason via stylistic
  replication. COLM.

Enze Liu, Bowen Zheng, Xiaolei Wang, Wayne Xin
  Zhao, Jinpeng Wang, Sheng Chen, and Ji-Rong Wen.
  2025a. Lares: Latent reasoning for sequential recom-
  mendation. Preprint, arXiv:2505.16865.

Jiayu Liu, Zhenya Huang, Anya Sims, Enhong Chen,
  Yee Whye Teh, and Ning Miao. 2025b. Mar-
  cos: Deep thinking by markov chain of continuous
  thoughts. Preprint, arXiv:2509.25020.

Tengxiao Liu, Qipeng Guo, Xiangkun Hu, Cheng Ji-
  ayang, Yue Zhang, Xipeng Qiu, and Zheng Zhang.
  2024a. Can language models learn to skip steps?
  In The Thirty-eighth Annual Conference on Neural
  Information Processing Systems.

Tianqiao Liu, Zui Chen, Zitao Liu, Mi Tian, and Weiqi
  Luo. 2024b. Expediting and elevating large language
  model reasoning via hidden chain-of-thought decod-
  ing. Preprint, arXiv:2409.08561.

Yang Liu, Ming Ma, Xiaomin Yu, Pengxiang Ding, Han
  Zhao, Mingyang Sun, Siteng Huang, and Donglin
  Wang. 2025c. Ssr: Enhancing depth perception in
  vision-language models via rationale-guided spatial
  reasoning. Preprint, arXiv:2505.12448.

Ziqiao Ma, Jacob Sansom, Run Peng, and Joyce Chai.
  2023. Towards a holistic landscape of situated theory
  of mind in large language models. In Findings of the
  Association for Computational Linguistics: EMNLP
  2023, pages 1011–1031, Singapore. Association for
  Computational Linguistics.

MAA. 2024. American invitational mathematics ex-
  amination - aime. Accessed in February 2024, from
  American Invitational Mathematics Examination -
  AIME 2024.

Shen-yun Miao, Chao-Chun Liang, and Keh-Yih Su.
  2020. A diverse corpus for evaluating and developing
  English math word problem solvers. In Proceedings
  of the 58th Annual Meeting of the Association for
  Computational Linguistics, pages 975–984, Online.
  Association for Computational Linguistics.

Amirkeivan Mohtashami, Matteo Pagliardini, and Mar-
  tin Jaggi. 2025. CoTFormer: A chain of thought
  driven architecture with budget-adaptive computation
  cost at inference. In The Thirteenth International
  Conference on Learning Representations.

nostalgebraist. 2020. Interpreting gpt: The logit lens.

OpenAI. 2025.       Learning to reason with
  llms.            https://openai.com/index/
  learning-to-reason-with-llms/.

Arkil Patel, Satwik Bhattamishra, and Navin Goyal.
  2021. Are NLP models really able to solve simple
  math word problems? In Proceedings of the 2021
  Conference of the North American Chapter of the

  Association for Computational Linguistics: Human
  Language Technologies, pages 2080–2094, Online.
  Association for Computational Linguistics.

Jacob Pfau, William Merrill, and Samuel R. Bowman.
   2024. Let's think dot by dot: Hidden computation
   in transformer language models. In First Conference
   on Language Modeling.

Tan-Hanh Pham and Chris Ngo. 2025.            Multi-
  modal chain of continuous thought for latent-space
  reasoning in vision-language models. Preprint,
  arXiv:2508.12587.

Steven Pinker. 1994. The Language Instinct: How the
   Mind Creates Language. Harper Collins, New York.

Qwen. 2025. Qwen3: Think deeper, act faster. https:
 //qwenlm.github.io/blog/qwen3/.

David Rein, Betty Li Hou, Asa Cooper Stickland, Jack-
  son Petty, Richard Yuanzhe Pang, Julien Dirani, Ju-
  lian Michael, and Samuel R. Bowman. 2024. GPQA:
  A graduate-level google-proof q&a benchmark. In
  First Conference on Language Modeling.

Yangjun Ruan, Neil Band, Chris J. Maddison, and Tat-
  sunori Hashimoto. 2025. Reasoning to learn from
  latent thoughts. Preprint, arXiv:2503.18866.

Abulhair Saparov and He He. 2023. Language models
  are greedy reasoners: A systematic formal analysis
  of chain-of-thought. In The Eleventh International
  Conference on Learning Representations.

Nikunj Saunshi, Nishanth Dikkala, Zhiyuan Li, Sanjiv
  Kumar, and Sashank J. Reddi. 2025. Reasoning with
  latent thoughts: On the power of looped transformers.
  In Proceedings of the International Conference on
  Learning Representations (ICLR). ICLR 2025.

Yuval Shalev, Amir Feder, and Ariel Goldstein. 2024.
  Distributional reasoning in llms: Parallel reason-
  ing processes in multi-hop reasoning. Preprint,
  arXiv:2406.13858.

Hongyu Shan, Mingyang Song, Chang Dai, Di Liang,
  and Han Chen. 2025. R-capsule: Compressing high-
  level plans for efficient large language model reason-
  ing. Preprint, arXiv:2509.22131.

Xuan Shen, Yizhou Wang, Xiangxi Shi, Yanzhi Wang,
  Pu Zhao, and Jiuxiang Gu. 2025a. Efficient reasoning
  with hidden thinking. Preprint, arXiv:2501.19201.

Zhenyi Shen, Hanqi Yan, Linhai Zhang, Zhanghao
  Hu, Yali Du, and Yulan He. 2025b. CODI: Com-
  pressing chain-of-thought into continuous space
  via self-distillation. In Proceedings of the 2025
  Conference on Empirical Methods in Natural
  Language Processing, pages 677–693, Suzhou,
  China. Association for Computational Linguistics.

Dachuan Shi, Abedelkadir Asi, Keying Li, Xiangchi
  Yuan, Leyan Pan, Wenke Lee, and Wen Xiao. 2026.
  Swireasoning: Switch-thinking in latent and ex-
  plicit for pareto-superior reasoning LLMs. In The
  Fourteenth International Conference on Learning
  Representations.

Teng Shi, Weicong Qin, Weijie Yu, Xiao Zhang, Ming
  He, Jianping Fan, and Jun Xu. 2025a. Bridging
  search and recommendation through latent cross rea-
  soning. Preprint, arXiv:2508.04152.

Zeru Shi, Yingjia Wan, Zhenting Wang, Qifan Wang,
  Fan Yang, Elisa Kreiss, and Ruixiang Tang. 2025b.
  Meaningless tokens, meaningful gains: How ac-
  tivation shifts enhance llm reasoning. Preprint,
  arXiv:2510.01032.

DiJia Su, Hanlin Zhu, Yingchen Xu, Jiantao Jiao,
  Yuandong Tian, and Qinqing Zheng. 2025. To-
  ken assorted: Mixing latent and text tokens for im-
  proved language model reasoning. In Forty-second
  International Conference on Machine Learning.

Yang Sui, Yu-Neng Chuang, Guanchu Wang, Jiamu
  Zhang, Tianyi Zhang, Jiayi Yuan, Hongyi Liu, An-
  drew Wen, Shaochen Zhong, Na Zou, Hanjie Chen,
  and Xia Hu. 2025. Stop overthinking: A survey
  on efficient reasoning for large language models.
  Transactions on Machine Learning Research.

Guohao Sun, Hang Hua, Jian Wang, Jiebo Luo, So-
  hail Dianat, Majid Rabbani, Raghuveer Rao, and
  Zhiqiang Tao. 2025a. Latent chain-of-thought for
  visual reasoning. Preprint, arXiv:2510.23925.

Yuchang Sun, Yanxi Chen, Yaliang Li, and Bolin Ding.
  2025b. Enhancing latent computation in transformers
  with latent tokens. Preprint, arXiv:2505.12629.

Yutao Sun, Hangbo Bao, Wenhui Wang, Zhiliang
  Peng, Li Dong, Shaohan Huang, Jianyong Wang,
  and Furu Wei. 2024.       Multimodal latent lan-
  guage modeling with next-token diffusion. Preprint,
  arXiv:2412.08635.

Mirac Suzgun, Nathan Scales, Nathanael Schärli, Se-
  bastian Gehrmann, Yi Tay, Hyung Won Chung,
  Aakanksha Chowdhery, Quoc Le, Ed Chi, Denny
  Zhou, and Jason Wei. 2023. Challenging BIG-
  bench tasks and whether chain-of-thought can
  solve them. In Findings of the Association for
  Computational Linguistics: ACL 2023, pages 13003–
 13051, Toronto, Canada. Association for Computa-
  tional Linguistics.

Jihoon Tack, Jack Lanchantin, Jane Yu, Andrew Co-
   hen, Ilia Kulikov, Janice Lan, Shibo Hao, Yuan-
   dong Tian, Jason E Weston, and Xian Li. 2026.
   LLM pretraining with continuous concepts. In The
   Fourteenth International Conference on Learning
   Representations.

Alon Talmor, Jonathan Herzig, Nicholas Lourie, and
  Jonathan Berant. 2019. CommonsenseQA: A ques-
  tion answering challenge targeting commonsense
  knowledge. In Proceedings of the 2019 Conference
  of the North American Chapter of the Association
  for Computational Linguistics: Human Language
  Technologies, Volume 1 (Long and Short Papers),

                                                          13
  pages 4149–4158, Minneapolis, Minnesota. Asso-               Xinyuan Wang, Dongjie Wang, Wangyang Ying,
  ciation for Computational Linguistics.                         Haoyue Bai, Nanxu Gong, Sixun Dong, Kunpeng
                                                                 Liu, and Yanjie Fu. 2025g. Efficient post-training re-
Shuhan Tan, Kashyap Chitta, Yuxiao Chen, Ran                     finement of latent reasoning in large language models.
  Tian, Yurong You, Yan Wang, Wenjie Luo, Yu-                    Preprint, arXiv:2506.08552.
  long Cao, Philipp Krahenbuhl, Marco Pavone, and
  Boris Ivanovic. 2025a. Latent chain-of-thought               Yiming Wang, Pei Zhang, Baosong Yang, Derek F.
  world modeling for end-to-end driving. Preprint,               Wong, and Rui Wang. 2025h. Latent space chain-of-
  arXiv:2512.10226.                                              embedding enables output-free llm self-evaluation.
                                                                 In The Thirteenth International Conference on
Wenhui Tan, Jiaze Li, Jianzhong Ju, Zhenbo Luo, Rui-             Learning Representations.
 hua Song, and Jian Luan. 2025b. Think silently, think
 fast: Dynamic latent compression of LLM reasoning             Jason Wei, Xuezhi Wang, Dale Schuurmans, Maarten
 chains. In The Thirty-ninth Annual Conference on                 Bosma, Fei Xia, Ed Chi, Quoc V Le, Denny Zhou,
 Neural Information Processing Systems.                           et al. 2022. Chain-of-thought prompting elicits rea-
                                                                  soning in large language models. Advances in neural
Jiakai Tang, Sunhao Dai, Teng Shi, Jun Xu, Xu Chen,               information processing systems, 35:24824–24837.
  Wen Chen, Wu Jian, and Yuning Jiang. 2025. Think
  before recommend: Unleashing the latent reason-             Xilin Wei, Xiaoran Liu, Yuhang Zang, Xiaoyi Dong,
  ing power for sequential recommendation. Preprint,            Yuhang Cao, Jiaqi Wang, Xipeng Qiu, and Dahua
  arXiv:2503.22675.                                             Lin. 2026. SIM-cot: Supervised implicit chain-of-
                                                                thought. In The Fourteenth International Conference
Boshi Wang, Xiang Yue, Yu Su, and Huan Sun.
                                                                on Learning Representations.
  2024a. Grokked transformers are implicit reason-
  ers: A mechanistic journey to the edge of generaliza-        Ludwig Wittgenstein. 1922.              Tractatus
  tion. In Advances in Neural Information Processing             Logico-Philosophicus. Annalen der Naturphiloso-
  Systems.                                                       phie.
Guan Wang, Jin Li, Yuhao Sun, Xing Chen, Changling
                                                               Chünhung Wu, Jinliang Lu, Zixuan Ren, Gangqiang
  Liu, Yue Wu, Meng Lu, Sen Song, and Yasin Ab-
                                                                 Hu, Zhi Wu, Dai Dai, and Hua Wu. 2025a. Llms
  basi Yadkori. 2025a. Hierarchical reasoning model.
                                                                 are single-threaded reasoners: Demystifying the
  Preprint, arXiv:2506.21734.
                                                                 working mechanism of soft thinking. Preprint,
Jian Wang, Boyan Zhu, Chak Tou Leong, Yongqi Li, and             arXiv:2508.03440.
  Wenjie Li. 2025b. Scaling over scaling: Exploring
  test-time scaling plateau in large reasoning models.        Haoyi Wu, Zhihao Teng, and Kewei Tu. 2025b. Par-
  Preprint, arXiv:2505.20522.                                   allel continuous chain-of-thought with jacobi iter-
                                                                ation. In Proceedings of the 2025 Conference on
Jianwei Wang, Ziming Wu, Fuming Lai, Shaobing                   Empirical Methods in Natural Language Processing,
  Lian, and Ziqian Zeng. 2025c. Synadapt: Learn-                pages 914–926, Suzhou, China. Association for Com-
  ing adaptive reasoning in large language models               putational Linguistics.
  via synthetic continuous chain-of-thought. Preprint,
  arXiv:2508.00574.                                           Jingxian Xu, Mengyu Zhou, Weichang Liu, Hanbing
                                                                 Liu, Shi Han, and Dongmei Zhang. 2025a. Twt:
Jiaqi Wang, Binquan Ji, Haibo Luo, Yiyang Qi, Ruiting            Thinking without tokens by habitual reasoning dis-
  Li, Huiyan Wang, Yuantao Han, Cangyi Yang, jiaxu               tillation with multi-teachers' guidance. Preprint,
  Zhang, and Feiliang Ren. 2025d. Lta-thinker: La-               arXiv:2503.24198.
  tent thought-augmented training framework for large
  language models on complex reasoning. Preprint,             Kevin Xu and Issei Sato. 2025. A formal comparison be-
  arXiv:2509.12875.                                             tween chain-of-thought and latent thought. Preprint,
                                                                arXiv:2509.25239.
Minghan Wang, Thuy-Trang Vu, Ehsan Shareghi, and
  Gholamreza Haffari. 2025e. Towards inference-time            Yige Xu, Xu Guo, Zhiwei Zeng, and Chunyan Miao.
  scaling for continuous space reasoning. Preprint,              2025b. SoftCoT: Soft chain-of-thought for ef-
  arXiv:2510.12167.                                              ficient reasoning with LLMs.       In Proceedings
                                                                 of the 63rd Annual Meeting of the Association
Xiaoqiang Wang, Suyuchen Wang, Yun Zhu, and Bang                 for Computational Linguistics (Volume 1: Long
  Liu. 2025f. System-1.5 reasoning: Traversal in                 Papers), pages 23336–23351, Vienna, Austria. As-
  language and latent spaces with dynamic shortcuts.             sociation for Computational Linguistics.
  In The Thirty-ninth Annual Conference on Neural
  Information Processing Systems.                              Yige Xu, Xu Guo, Zhiwei Zeng, and Chunyan Miao.
                                                                 2025c. Softcot++: Test-time scaling with soft chain-
Xinyi Wang, Lucas Caccia, Oleksiy Ostapenko, Xingdi              of-thought reasoning. Preprint, arXiv:2505.11484.
  Yuan, William Yang Wang, and Alessandro Sordoni.
  2024b. Guiding language model reasoning with                 Hongfei Xue, Yufeng Tang, Hexin Liu, Jun Zhang, Xue-
  planning tokens. In First Conference on Language                long Geng, and Lei Xie. 2025. Enhancing non-core
  Modeling.                                                      language instruction-following in speech llms via

                                                          14

  semi-implicit cross-lingual cot reasoning. Preprint,           19th Conference of the European Chapter of the
  arXiv:2504.20835.                                              Association for Computational Linguistics (Volume
                                                                 1: Long Papers), pages 2206–2222, Rabat, Morocco.
Sohee Yang, Elena Gribovskaya, Nora Kassner, Mor                 Association for Computational Linguistics.
  Geva, and Sebastian Riedel. 2024. Do large lan-
  guage models latently perform multi-hop reasoning?           Yijiong Yu. 2025. Do llms really think step-by-step in
  In Proceedings of the 62nd Annual Meeting of the               implicit reasoning? Preprint, arXiv:2411.15862.
  Association for Computational Linguistics (Volume
  1: Long Papers), pages 10210–10229, Bangkok,                 Zhenrui Yue, Bowen Jin, Huimin Zeng, Honglei
  Thailand. Association for Computational Linguistics.           Zhuang, Zhen Qin, Jinsung Yoon, Lanyu Shang,
                                                                 Jiawei Han, and Dong Wang. 2025. Hybrid la-
Zeyuan Yang, Xueyang Yu, Delin Chen, Maohao Shen,                tent reasoning via reinforcement learning. In
  and Chuang Gan. 2025a. Machine mental imagery:                 The Thirty-ninth Annual Conference on Neural
  Empower multimodal reasoning with latent visual                Information Processing Systems.
  tokens. Preprint, arXiv:2506.17218.
                                                               Boyi Zeng, He Li, Shixiang Song, Yixuan Wang, Ziwei
Zhilin Yang, Peng Qi, Saizheng Zhang, Yoshua Bengio,             He, Xinbing Wang, and Zhouhan Lin. 2025a. Pre-
  William Cohen, Ruslan Salakhutdinov, and Christo-              training llm with latent thoughts in continuous space.
  pher D. Manning. 2018. HotpotQA: A dataset                     Preprint, arXiv:2509.23184.
  for diverse, explainable multi-hop question answer-
  ing. In Proceedings of the 2018 Conference on                Boyi Zeng, He Li, Shixiang Song, Yixuan Wang, Zi-
  Empirical Methods in Natural Language Processing,              tong Wang, Ziwei He, Xinbing Wang, and Zhouhan
  pages 2369–2380, Brussels, Belgium. Association                Lin. 2026. PonderLM-2: Pretraining LLM with la-
  for Computational Linguistics.                                 tent thoughts in continuous space. In Forty-third
                                                                 International Conference on Machine Learning.
Zhipeng Yang, Junzhuo Li, Siyu Xia, and Xuming Hu.
  2025b. Internal chain-of-thought: Empirical evi-             Boyi Zeng, Shixiang Song, Siyuan Huang, Yixuan
  dence for layer-wise subtask scheduling in llms. In            Wang, He Li, Ziwei He, Xinbing Wang, Zhiyu Li,
  Proceedings of the 2025 Conference on Empirical                and Zhouhan Lin. 2025b. Pretraining language
  Methods in Natural Language Processing (EMNLP                  models to ponder in continuous space. Preprint,
  2025).                                                         arXiv:2505.20674.
Jiacheng Ye, Shansan Gong, Liheng Chen, Lin Zheng,
                                                               Alex L. Zhang, Tim Kraska, and Omar Khattab.
  Jiahui Gao, Han Shi, Chuan Wu, Xin Jiang, Zhen-
                                                                 2025a. Recursive language models. Preprint,
  guo Li, Wei Bi, and Lingpeng Kong. 2024. Dif-
                                                                 arXiv:2512.24601.
  fusion of thoughts: Chain-of-thought reasoning in
  diffusion language models. In Advances in Neural            Guibin Zhang, Fanci Meng, Guancheng Wan, Zherui Li,
  Information Processing Systems.                               Kun Wang, Zhenfei Yin, Lei Bai, and Shuicheng Yan.
Wengao Ye, Yan Liang, and Lianlei Shan. 2026. Think-             2025b. Latentevolve: Self-evolving test-time scaling
  ing on the fly: Test-time reasoning enhancement                in latent space. Preprint, arXiv:2509.24771.
 via latent thought policy optimization. In The
                                                               Jason Zhang and Scott Viteri. 2025. Uncovering latent
  Fourteenth International Conference on Learning
                                                                  chain of thought vectors in large language models.
  Representations.
                                                                  In ICLR 2025 Workshop on Weight Space Learning.
Runyang You, Yongqi Li, Meng Liu, Wenjie Wang,                    Poster.
  Liqiang Nie, and Wenjie Li. 2026a. Parallel test-time
  scaling for latent reasoning models. In Proceedings          Jintian Zhang, Yuqi Zhu, Mengshu Sun, Yujie Luo,
  of the 64th Annual Meeting of the Association                   Shuofei Qiao, Lun Du, Da Zheng, Huajun Chen,
  for Computational Linguistics (Volume 1: Long                   and Ningyu Zhang. 2025c. LightThinker: Think-
  Papers), pages 44703–44717, San Diego, Califor-                 ing step-by-step compression. In Proceedings of the
  nia, United States. Association for Computational               2025 Conference on Empirical Methods in Natural
  Linguistics.                                                    Language Processing, pages 13307–13328, Suzhou,
                                                                  China. Association for Computational Linguistics.
Runyang You, Zhiyuan Liu, Yongqi Li, and Wenjie Li.
  2026b. Slpo: Scaling latent reasoning via a surrogate        Qiyuan Zhang, Fuyuan Lyu, Zexu Sun, Lei Wang,
  policy. Preprint, arXiv:2607.19691.                            Weixu Zhang, Wenyue Hua, Haolun Wu, Zhihan Guo,
                                                                 Yufei Wang, Niklas Muennighoff, Irwin King, Xue
Ping Yu, Jing Xu, Jason Weston, and Ilia Kulikov.                Liu, and Chen Ma. 2025d. A survey on test-time
  2024. Distilling system 2 into system 1. Preprint,             scaling in large language models: What, how, where,
  arXiv:2407.06023.                                              and how well? Preprint, arXiv:2503.24235.

Qifan Yu, Zhenyu He, Sijie Li, Zhou Xun, Jun                   Yang Zhang, Wenxin Xu, Xiaoyan Zhao, Wenjie Wang,
  Zhang, Jingjing Xu, and Di He. 2026.         En-               Fuli Feng, Xiangnan He, and Tat-Seng Chua. 2025e.
  hancing auto-regressive chain-of-thought through               Reinforced latent reasoning for llm-based recommen-
  loop-aligned reasoning. In Proceedings of the                  dation. Preprint, arXiv:2505.19092.

                                                          15

Yang Zhang, Shixin Yang, Chenjia Bai, Fei Wu, Xiu Li,           Yufan Zhuang, Liyuan Liu, Chandan Singh, Jingbo
  Zhen Wang, and Xuelong Li. 2024. Towards efficient              Shang, and Jianfeng Gao. 2025. Text generation
  llm grounding for embodied multi-agent collabora-               beyond discrete token sampling. arXiv preprint
  tion. Preprint, arXiv:2405.14314.                               arXiv:2505.14827.

Zhen Zhang, Xuehai He, Weixiang Yan, Ao Shen,                   Jiaru Zou, Xiyuan Yang, Ruizhong Qiu, Gaotang Li,
  Chenyang Zhao, and Xin Eric Wang. 2025f.                         Katherine Tieu, Pan Lu, Ke Shen, Hanghang Tong,
  Soft thinking: Unlocking the reasoning poten-                    Yejin Choi, Jingrui He, James Zou, Mengdi Wang,
  tial of LLMs in continuous concept space. In                     and Ling Yang. 2025. Latent collaboration in multi-
  The Thirty-ninth Annual Conference on Neural                     agent systems. Preprint, arXiv:2511.20639.
  Information Processing Systems.

Haoyu Zheng, Zhuonan Wang, Yuqian Yuan, Tianwei
  Lin, Wenqiao Zhang, Zheqi Lv, Juncheng Li, Sil-
  iang Tang, Yueting Zhuang, and Hongyang He. 2025.
  Fast thinking for large language models. Preprint,
  arXiv:2509.23633.

Xueyang Zhou, Guiyao Tie, Guowen Zhang, Weidong
  Wang, Zhigang Zuo, Di Wu, Duanfeng Chu, Pan
  Zhou, Lichao Sun, and Neil Zhenqiang Gong. 2025.
  Large reasoning models in agent scenarios: Explor-
  ing the necessity of reasoning capabilities. Preprint,
  arXiv:2503.11074.

Hanlin Zhu, Shibo Hao, Zhiting Hu, Jiantao Jiao, Stuart
  Russell, and Yuandong Tian. 2025a. Reasoning by
  superposition: A theoretical perspective on chain of
  continuous thought. Preprint, arXiv:2505.12514.

Hanlin Zhu, Shibo Hao, Zhiting Hu, Jiantao Jiao,
  Stuart Russell, and Yuandong Tian. 2026. Emer-
  gence of superposition: Unveiling the training dy-
  namics of chain of continuous thought. In The
  Fourteenth International Conference on Learning
  Representations.

Rui-Jie Zhu, Tianhao Peng, Tianhao Cheng, Xingwei
  Qu, Jinfa Huang, Dawei Zhu, Hao Wang, Kaiwen
  Xue, Xuanliang Zhang, Yong Shan, Tianle Cai, Tay-
  lor Kergan, Assel Kembay, Andrew Smith, Chenghua
  Lin, Binh Nguyen, Yuqi Pan, Yuhong Chou, Zefan
  Cai, Zhenhe Wu, Yongchi Zhao, Tianyu Liu, Jian
  Yang, Wangchunshu Zhou, Chujie Zheng, Chongx-
  uan Li, Yuyin Zhou, Zhoujun Li, Zhaoxiang Zhang,
  Jiaheng Liu, Ge Zhang, Wenhao Huang, and Jason
  Eshraghian. 2025b. A survey on latent reasoning.
  Preprint, arXiv:2507.06203.

Rui-Jie Zhu, Zixuan Wang, Kai Hua, Tianyu Zhang,
  Ziniu Li, Haoran Que, Boyi Wei, Zixin Wen, Fan
  Yin, He Xing, Lu Li, Jiajun Shi, Kaijing Ma,
  Shanda Li, Taylor Kergan, Andrew Smith, Xing-
  wei Qu, Mude Hui, Bohong Wu, Qiyang Min,
  Hongzhi Huang, Xun Zhou, Wei Ye, Jiaheng Liu,
  Jian Yang, Yunfeng Shi, Chenghua Lin, Enduo Zhao,
  Tianle Cai, Ge Zhang, Wenhao Huang, Yoshua Ben-
  gio, and Jason Eshraghian. 2025c. Scaling latent
  reasoning via looped language models. Preprint,
  arXiv:2510.25741.

Ruike Zhu, Hanwen Zhang, Kevin Li, Tianyu Shi, Yiqun
  Duan, Chi Wang, Tianyi Zhou, Arindam Banerjee,
  and Zengyi Qin. 2025d. The 4th dimension for scal-
  ing model size. Preprint, arXiv:2506.18233.

                                                           16

## 附录

### A 潜在思维链的先驱性工作

#### A.1 离散token

离散token作为中间推理步骤或认知操作的符号表示，已成为增强大语言模型推理能力的一个有前景的范式。它们对提升任务性能和效率都有显著贡献。

早期探索离散token的研究引入了简单的标记符号，如"[pause]"或省略号("...")来分割推理步骤，这显著提高了多步任务的性能（Pfau et al. (2024)、Herel and Mikolov (2024)）。在这些工作之前，Goyal et al. (2024) 提出了自适应的可学习"暂停token"，它能动态分配计算资源。这些token能够延迟预测，让模型在生成输出前进行额外的内部计算，从而提高逻辑密集型任务的准确性。Pfau et al. (2024) 指出，token的结构组织比其语义内容更为关键。令人惊讶的是，用中性占位符替换有意义的token几乎不会导致性能损失，这凸显了token结构的重要性。随后的分析为这一现象提供了机制性解释，揭示了增加的计算会在模型内部层中诱导激活的有益重新分布，从而增强其表征能力（Shi et al., 2025b）。

在这些先驱性探索之外，研究人员开发了更复杂的token来编码复杂的推理结构。例如，Wang et al. (2024b) 引入了基于启发式或变分自编码器（VAE）派生的"规划token"，以提高推理的连贯性和精确度。为了解耦认知过程并增强可解释性，Jin et al. (2025) 提出了专门的token，如"memory"和"reason"，通过隔离特定的认知操作来实现模块化推理。

总体而言，离散token已经从简单的标记发展为抽象认知建模的多功能工具。它们作为强大的机制推进了大语言模型的推理能力，同时提高了效率和可解释性。

#### A.2 隐式思维链

除了探索无意义token驱动的推理之外，另一个有前景的方向是将显式思维链直接内化到大语言模型的潜在表示中。ICoT (Deng et al., 2023) 对齐了生成思维链的教师模型和直接生成答案的学生模型之间的隐藏状态，通过中间表示监督实现隐式推理。System 2 Distillation (Yu et al., 2024) 引入了一种自监督方法，将各种多步推理策略编译到标准模型中，将System 2思维的好处蒸馏为更快、更节省token的System 1输出。Stepwise Internalization (Deng et al., 2024) 提出了一个分阶段的微调过程，逐步移除中间推理监督，使模型能够内化推理，同时提高鲁棒性和效率。TwT (Xu et al., 2025a) 提出了一个三阶段的习惯性推理蒸馏框架，使用多教师引导和双准则采样，将显式推理压缩为潜在能力，同时最小化推理开销。总的来说，这一系列工作表明，将推理过程压缩为紧凑且计算高效的潜在结构是有效的。

### B 另一种新兴的表示初始化方法

**特殊向量** 这类方法使用专门用于推理的特殊向量参数来初始化潜在表示。一种策略是用内部可学习的草稿纸增强模型。这可以实现为一个固定的占位符token序列（Jiang et al., 2025; Wang et al., 2025c），一组直接插入输入的新"潜在token"（Sun et al., 2025b），或者作为推理起点的更复杂的可学习状态（Liu et al., 2025b; Zheng et al., 2025; Zhang et al., 2025c）。另一种不同的策略是将这个任务卸载给辅助模型，例如使用VQ-VAE将文本量化为新的潜在token（Su et al., 2025），或通过稀疏自编码器提取概念向量（Tack et al., 2026）。

### C 文本推理的常见任务

潜在思维链推理的一般任务包括数学推理（Cobbe et al., 2021; Deng et al., 2023; Hendrycks et al., 2021b; Miao et al., 2020; Patel et al., 2021; Ling et al., 2017）、通用常识推理（Talmor et al., 2019; Suzgun et al., 2023; Rein et al., 2024; Hendrycks et al., 2021a）和逻辑多跳推理数据集（Yang et al., 2018; Geva et al., 2021; Saparov and He, 2023; Hao et al., 2025）。近期的潜在推理方法还在几个已成为评估大推理模型标准的高难度推理基准（MAA, 2024）和以代码为中心的数据集（Jimenez et al., 2024; Jain et al., 2025）上进行评估。此外，目前仍然缺乏既与实际应用对齐又专门设计用于展示潜在思维链推理优势的基准测试。

                                                      18

| 表示方法类别 | 优化目标 | 模型 | 训练数据 | 测试数据 |
|------------|---------|------|---------|---------|
| — | No-CoT-SFT<br>SFT: Q → A | GPT-2 | GSM8K-Aug | GSM8K |
| | CoT-SFT<br>SFT:<br>Q → CoT → A | GPT-2 | GSM8K-Aug | GSM8K |
| 隐藏状态 | Coconut (Hao<br>et al., 2025)<br>多阶段课程学习（语言到连续） | GPT-2 | GSM8K-Aug,<br>ProntoQA, ProsQA | GSM8K, ProntoQA,<br>ProsQA |
| | CODI (Shen<br>et al., 2025b)<br>自蒸馏 +<br>特征对齐 | GPT-2, LLaMA<br>3.2 1B-it | GSM8K-Aug,<br>GSM8K-Aug-NL | GSM8K, SVAMP,<br>GSM-Hard,<br>MultiArith |
| | PCCoT (Wu<br>et al., 2025b)<br>自蒸馏 +<br>Jacobi迭代 | GPT-2, LLaMA<br>3.2 1B-it | GSM8K-Aug,<br>GSM8K-Aug-NL | GSM8K |
| | SemCoT (He<br>et al., 2025)<br>对比对齐 +<br>答案交叉熵损失 | Llama-2-7B,<br>Mistral-7B | GSM8K, SVAMP,<br>MultiArith, CSQA,<br>CoinFlip | GSM8K, SVAMP,<br>MultiArith, CSQA,<br>CoinFlip |
| | SIM-CoT (Wei<br>et al., 2026)<br>步骤级重建 +<br>答案交叉熵损失 | GPT-2, LLaMA<br>3 (1B/3B/8B) | GSM8K-Aug,<br>GSM8K-Aug-NL | GSM8K, GSM-Hard,<br>SVAMP, MultiArith |
| | System-1.5<br>Reasoning (Wang<br>et al., 2025f)<br>对齐 + 捷径学习<br>(路由器适配器) | GPT-2, LLaMA<br>3.2 1B | GSM8K-Aug,<br>StrategyQA | GSM8K, StrategyQA,<br>GSM-Hard |
| | KaVa (Kuzina<br>et al., 2026)<br>自蒸馏 +<br>键值缓存匹配 | LLaMA 3<br>(1B/3B/8B) | GSM8K-Aug,<br>GSM8K-Aug-NL | GSM8K, GSM-Hard,<br>SVAMP, MultiArith |
| 加权嵌入 | CoLaR (Tan<br>et al., 2025b)<br>下一嵌入预测 + 强化学习<br>(GRPO) | LLaMA 3.2<br>1B-it | GSM8K-Aug | GSM8K, GSM-Hard,<br>SVAMP, MultiArith |
| | HRPO (Yue<br>et al., 2025)<br>在线策略强化学习<br>(结果奖励 +<br>KL散度) | Qwen2.5<br>(1.5B/3B)-it | NQ, HotpotQA,<br>MMLU, ARC-C,<br>GSM8K, MATH | NQ, TriviaQA,<br>HotpotQA,<br>2WikiMQA,<br>Bamboogle, GSM8K,<br>MATH, MMLU-ST,<br>ARC-C |
| | Soft<br>Thinking (Zhang<br>et al., 2025f)<br>免训练<br>(仅推理) | QwQ-32B,<br>DeepSeek-R1-<br>Distill-Qwen-<br>32B,<br>DeepSeek-R1-<br>Distill-Llama-<br>70B | — | GSM8K, Math500,<br>AIME 24, GPQA,<br>HumanEval, MBPP,<br>LCB |
| 特殊向量 | LightThinker (Zhang<br>et al., 2025c)<br>监督微调 + 基于思维的<br>注意力掩码 | Qwen2.5-7B,<br>Llama3.1-8B | Bespoke-Stratos-<br>17k | GSM8K, MMLU,<br>GPQA, BBH |

**表2：** 详细说明代表性潜在推理方法的技术实现、优化目标和数据集配置的结构化评估框架。结果和设置来源于各自的原始论文。

                                                        19
