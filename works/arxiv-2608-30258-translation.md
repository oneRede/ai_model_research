---
sourceTitle: Stratified Consistency Distillation for Natural Language Formalization
sourceUrl: https://arxiv.org/html/2608.30258v1
sourceRequestedUrl: https://arxiv.org/html/2608.30258v1
sourceAdapter: generic
sourceCapturedAt: 2026-09-08T07:22:55.838Z
sourceConversionMethod: defuddle
sourceKind: generic/article
sourceLanguage: en
title: 面向自然语言形式化的分层一致性蒸馏
authors: Zhichao Hou, Ferhat Erata, Joe Lilien, MohamadAli Torkamani
affiliations: 北卡罗来纳州立大学, Amazon Web Services
publishedDate: 2026-08-31
arXivId: 2608.30258
subjects: Computation and Language (cs.CL); Artificial Intelligence (cs.AI)
translatedDate: 2026-09-08
translatedBy: AI Translation Pipeline
sourceFigureCount: 5
pipelineRunId: batch-20260908-01
pipelineSource: translate/batch-20260908-01/works-ready/arxiv-2608-30258-translation.md
---

# 面向自然语言形式化的分层一致性蒸馏

## Stratified Consistency Distillation for Natural Language Formalization

Zhichao Hou 北卡罗来纳州立大学    Ferhat Erata Amazon Web Services    Joe Lilien Amazon Web Services    MohamadAli Torkamani Amazon Web Services    zhou4@ncsu.edu, {erata,lilienj,alitor}@amazon.com

###### 摘要

神经符号推理（Neurosymbolic reasoning）通过结合大型语言模型（LLM）和符号求解器，在解决复杂推理任务方面展现出令人期待的成功。尽管这种方法前景可期，但一个根本性挑战依然存在：如何提高从自然语言到逻辑公式的翻译准确性。当前方法主要依赖于提示工程，这在不同领域和输入格式之间难以扩展。受微调在其他模型适配和对齐应用中取得成功的启发，我们提出了一种基于微调的分层一致性蒸馏（Stratified Consistency Distillation）方法：(1) 使用前沿 LLM 为每个输入生成 K 个逻辑翻译，并按语义等价性对其进行聚类；(2) 根据熵水平，应用多数投票（低熵）、LLM-as-a-Judge（中熵）或合一/弃权（高熵）；(3) 使用选定的伪标签对较小模型进行微调。我们的实验显示，在 Pass@K 和我们新提出的等价逻辑相似度（Equivalent Logical Similarity）指标上都取得了显著且一致的改进，展示了通过一致性蒸馏推进逻辑翻译的潜力。

## 1 引言

大型语言模型（LLM）已成为构建面向客户的聊天机器人系统的基石技术，能够在各种应用领域实现自然、上下文感知和高度交互的对话。尽管 LLM 能力强大，但仍存在固有的幻觉（hallucination）问题——会生成事实错误或逻辑不一致的输出，直接违背权威真值来源（source-of-truth）文档。此类错误在合规性、定价和监管等高风险领域可能是灾难性的，单个错误响应可能导致财务损失、法律责任或声誉损害。

确保聊天机器人响应的**逻辑合理性**和**策略合规性**的一种原则性方法是将人工编写的自然语言转换为**可验证的形式化表示**（例如 SMT-LIB），并使用自动推理工具（如 Z3 求解器）验证其正确性。这引出了在新兴的 **LLM 推理与自动形式化**领域的一个基本研究问题：

> LLM 能否准确理解人工编写的自然语言，并将其翻译成可由符号求解器验证的形式化逻辑公式？

借助少样本上下文学习和思维链提示 [^7] [^16]，前沿 LLM [^11] [^2] [^13] 在此类翻译任务中已展现出卓越能力。然而，使用前沿 LLM 的基于提示的方法面临两个主要限制：(1) 前沿模型极其庞大，参数量从 700 亿到超过 5000 亿，导致高推理延迟和高昂的计算成本；(2) 这些模型通常是闭源的，仅通过黑盒 API 提供，无法进行微调，限制了提示工程之外的性能改进。

为了解决这些限制，我们提出了一个系统化且可扩展的框架——**分层一致性蒸馏**（Stratified Consistency Distillation）——用于将策略管理的自然语言翻译成形式化逻辑，该框架将前沿 LLM 的推理和翻译能力蒸馏到更小、更高效的开源语言模型中。我们的主要贡献总结如下：

- **从策略文档生成合成数据集**。我们设计了一个鲁棒的管道，从非结构化策略文档中自动提取领域相关规则，并生成对齐的自然语言–SMT-LIB 训练对，实现无需人工标注的可扩展数据创建。
- **分层一致性蒸馏（SCD）**。我们引入了一种新的蒸馏策略，利用语义等价性聚类和基于熵的分层，选择性地将知识从高能力前沿 LLM 转移到较小的 LM，在降低推理成本的同时保持逻辑一致性。
- **全面的评估与分析**。我们在多个策略驱动的推理基准上进行了广泛的实验。我们的方法在逻辑翻译准确性上相比基于提示的前沿 LLM 方法和微调基线都取得了实质性改进，同时将推理成本降低了 5-20 倍。

## 2 预备知识

随着大型语言模型（LLM）越来越多地用于驱动面向客户的聊天机器人，确保其输出保持准确并与正式公司策略保持一致已成为一个关键挑战，尤其是在合规性、定价和监管等高风险领域。尽管具有令人印象深刻的能力，LLM 可能会生成与权威来源文档相矛盾的幻觉或逻辑不一致的响应。为了提高聊天机器人的可靠性，我们将 LLM 的自然语言理解能力与形式化逻辑推理相结合，确保生成的响应不仅流畅，而且在逻辑上合理且符合策略。在本节中，我们介绍从策略文档生成合成数据的管道、生成的 SMT-LIB 表示、NL2SMT 问题形式化以及评估指标。

![参见图注](https://arxiv.org/html/2608.30258v1/figures/data_generation_2.png)

图 1：合成数据集生成管道。

**从策略文档生成合成数据集**。我们使用从源策略文档中提取的信息生成自然语言问答对及其对应的 SMT-LIB 翻译。该管道包含以下步骤，如图 1 所示：

1. **提取语义上下文**。该过程从源策略文档开始。使用 LLM 构建文档的语义模型，包括由相关声明、变量和策略规则组成的 SMT-LIB 规范。提取的声明和上下文信息指导后续的数据生成步骤。
2. **生成自然语言问答对**。LLM 基于提取的语义上下文生成自然语言问答对。这些对代表现实的用户-聊天机器人交互，并基于源策略文档的内容和规则。
3. **将自然语言翻译成 SMT-LIB**。生成的自然语言内容和提取的语义上下文被纳入翻译提示中。利用其推理能力，LLM 将每个自然语言实例翻译成完整且语法有效的 SMT-LIB 表示，捕获问答对的逻辑语义。
4. **构建最终训练对**。每个生成的示例按以下格式组织：
	$$
	\texttt{\textless Natural Language Prompt\textgreater{}}\;\rightarrow{}\;\texttt{\textless SMT-LIB Completion\textgreater{}}.
	$$
	这些提示-完成对构成用于对齐自然语言输入与其形式化逻辑表示的训练数据集。

**SMT-LIB 数据表示**。生成的数据集由自然语言提示及其对应的 SMT-LIB 翻译组成。每个翻译使用从相关语义上下文中提取的声明、变量和规则表达输入的逻辑内容。根据输入的不同，SMT-LIB 完成可能包含逻辑运算符、量化表达式、约束或条件与其结果之间的关系。尽管如此，所有示例都遵循统一的 SMT-LIB 表示，并被视为同一 NL2SMT 翻译任务的实例。

**NL2SMT 问题设置**。我们的目标是改进自然语言输入到形式化 SMT-LIB 表示的翻译。给定一个自然语言提示 ${\mathbf{p}}$，它可能包括任务指令、上下文信息和一个问答对，目标是生成一个准确捕获其逻辑语义的 SMT-LIB 完成 ${\mathbf{t}}$。形式化地，我们定义一个训练数据集 $\mathcal{D}$，由成对样本 $({\mathbf{p}},{\mathbf{t}})$ 组成，其中 ${\mathbf{t}}$ 是 ${\mathbf{p}}$ 的真值 SMT-LIB 翻译。令 $\mathbb{LM}_{\theta}$ 表示参数为 $\theta$ 的参数化语言模型。我们的目标是最大化生成的翻译 $\mathbb{LM}_{\theta}({\mathbf{p}})$ 与真值翻译 ${\mathbf{t}}$ 之间的期望相似度 $\mathcal{S}$，其中 $\mathcal{S}$ 衡量精确的逻辑等价性或连续的逻辑相似度：

$$
\max_{\theta}\mathbb{E}_{({\mathbf{p}},{\mathbf{t}})\sim\mathcal{D}}\left[\mathcal{S}\left(\mathbb{LM}_{\theta}({\mathbf{p}}),{\mathbf{t}}\right)\right].
$$

**等价性度量**。为了评估生成的 SMT-LIB 翻译的质量，我们考虑 $\mathcal{S}$ 的两个互补度量：

- **二元等价性检查**。我们使用 Z3 定理证明器来确定生成的 SMT-LIB 公式是否与其真值对应公式在逻辑上等价。当两个公式等价时，检查返回 True，否则返回 False。我们报告 Pass@10，它衡量十个生成候选中是否至少有一个与真值公式在逻辑上等价。
- **连续相似度评分**。当无法达到精确等价时，我们使用对生成的和真值的 SMT-LIB 公式进行结构压缩和反合一（anti-unification）来计算 $[0,1]$ 范围内的分级相似度评分。具体而言，我们使用 Egglog 根据定义的 SMT-LIB 规范提取反合一器。生成的评分衡量公式之间共享逻辑结构的程度。

这两种度量共同提供了对逻辑等价性的严格评估以及对生成的和真值 SMT-LIB 公式之间部分逻辑对齐的连续评估。

## 3 分层一致性蒸馏

在本节中，我们介绍一个用于逻辑翻译的系统化框架——分层一致性蒸馏——它将知识从前沿 LLM 转移到较小的 LM。图 2 提供了我们框架的系统概览。

![参见图注](https://arxiv.org/html/2608.30258v1/figures/overview.png)

图 2：分层一致性蒸馏的示意概览：对于每个训练样本，我们使用前沿 LLM（例如 Claude Sonnet 3.7）生成 10 个 SMT-LIB 翻译。这些翻译基于语义等价性进行聚类，并计算语义熵。然后根据熵将数据分层为三组：低熵：应用多数投票实现自一致性；中熵：使用 LLM-as-a-Judge 从前 2 个簇中选择；高熵：对前 2 个翻译执行合一或弃权该数据。最后，我们通过在问答对和从分层选择中得出的伪标签上进行微调，将知识蒸馏到较小模型（例如 Qwen）中。

### 3.1 分层一致性蒸馏

预训练的前沿大型语言模型（LLM）[^11] [^2] [^13] 已展示出卓越的推理能力，特别是与思维链 [^7] [^16] 等提示技术结合使用时。然而，在实际场景中部署这些强大的 LLM 仍然面临挑战，主要有两个限制：(1) 它们通常极其庞大，模型大小从 700 亿到超过 5000 亿参数，导致推理期间的显著延迟和计算开销；(2) 这些模型通常是闭源的，仅通过黑盒 API 访问，这阻止了微调，从而限制了提示工程之外的性能改进。

为了克服这些限制，我们提出了一个分层一致性蒸馏管道，将知识从前沿教师 LLM 转移到较小的学生生成器，如图 2(a) 所示。在高层次上，我们的管道由四个主要步骤组成：

1. **生成**：给定输入提示 ${\mathbf{p}}$，从前沿 LLM 的预测分布中采样输出令牌序列。
2. **聚类**：使用我们提出的聚类算法，根据逻辑等价性对生成的翻译进行聚类。按照定义的熵公式，通过对簇的概率求和来估计语义熵。
3. **选择**：根据估计的熵，使用不同策略选择伪标签。
4. **蒸馏**：使用来自前沿 LLM 的输入和选定的伪标签来训练较小的学生模型。

**冗余生成**。给定一个提示 ${\mathbf{p}}$（包括必要的指令、少样本示例和待翻译的问答），我们从前沿 LLM（例如 Claude Sonnet 3.7 [^2]）中采样 $M$ 个 SMT-LIB 翻译 $\{{\mathbf{t}}^{(1)},{\mathbf{t}}^{(2)},\ldots,{\mathbf{t}}^{(M)}\}$，表示为 $\mathbb{LLM}$。为了加速采样过程，我们采用 vLLM [^9]，这是一个高吞吐量和内存高效的推理和服务引擎。

**等价聚类与符号语义熵**。我们调用 check\_smt\_equivalence 函数 $\mathbb{E}(\cdot,\cdot)$ 将 $M$ 个翻译基于逻辑等价性分组到等价簇中。check\_smt\_equivalence 函数验证两个 SMT-LIB 表达式（smt1 和 smt2）在给定声明下是否在逻辑上等价，使用 Z3 SMT 求解器。该函数构建蕴含树，将其写入 SMT-LIB 文件，并检查否定的等价条件的可满足性。Z3 返回 unsat 表示逻辑等价。该函数输出一个字典，包含等价性结果、Z3 输出和任何错误。语义熵 [^5] 已在自然语言推理中被引入，作为提高 LLM 生成推理的正确性和合理性的手段。扩展这一概念，我们引入符号语义等价作为一种替代形式化，描述如下。回想一下，等价关系是自反的、对称的和传递的。任何这样的关系都会诱导一组等价类。每个语义等价类将表达相同逻辑含义的输出分组在一起。即，对于类集合 $\mathcal{C}$，所有句子 ${\mathbf{t}},{\mathbf{t}}^{\prime}\in\mathbf{c}\in\mathcal{C}$ 满足 $\mathbb{E}({\mathbf{t}},{\mathbf{t}}^{\prime})=\texttt{True}$。如果新句子与任何现有成员匹配，则将其添加到现有类中，否则形成新类。给定簇 $\mathcal{C}$，我们计算语义熵为：$\text{SE}({\mathbf{p}})=-\sum_{i=1}^{|\mathcal{C}|}P(\mathcal{C}_{i}|{\mathbf{p}})\log P(\mathcal{C}_{i}|{\mathbf{p}})$，其中 $P(\mathcal{C}_{i}|{\mathbf{p}})$ 是簇 $\mathcal{C}_{i}$ 的归一化概率。

**伪标签的分层选择**。在为每个输入计算熵后，我们构建训练数据集 $\left\{{\mathbf{p}}_{i},\{{\mathbf{t}}_{i}^{(j)}\}_{j=1}^{M},e_{i}\right\}_{i=1}^{N}$，其中 $e_{i}$ 是熵值。我们根据熵将数据分层为三组，并应用不同策略选择伪标签：

- **低熵**：生成分布集中在一个主导簇上。我们从最大簇中选择一个翻译：${\mathbf{t}}\in\arg\max_{\mathcal{C}_{i}\in\mathcal{C}}|\mathcal{C}_{i}|$。
- **中熵**：顶部候选之间存在一些模糊性。我们使用前沿 LLM 作为评判者从前 2 个簇中选择。
- **高熵**：生成之间的高度分歧需要对顶部翻译进行合一或弃权使用该样本。

**知识蒸馏**。遵循上述管道，我们获得最终数据集 $\left\{({\mathbf{p}}_{i},{\mathbf{t}}_{i})\right\}_{i=1}^{N}$。我们使用 LoRA 对较小的学生模型（例如 Qwen2.5-7B）进行微调，从前沿 LLM 中蒸馏知识。

## 4 实验

### 4.1 实验设置

我们进行实验以评估 NL2SMT 框架下自然语言提示到 SMT-LIB 公式的翻译。

**数据集**。我们在 NL2SMT FOLIO 数据集上评估我们的方法。FOLIO 是一个开放域一阶逻辑推理基准，包含自然语言前提和结论，并配对使用预定义逻辑声明构建的 SMT-LIB 断言。这些数据集共同评估了在现实的策略导向对话和受控逻辑推理场景中的 NL2SMT 翻译。

**训练策略**。我们使用 **LoRA**（低秩适应，Low-Rank Adaptation）对预训练语言模型进行微调，这是一种参数高效的微调方法。我们使用学习率 $5\times 10^{-5}$，批大小 32，LoRA 秩 32，LoRA 缩放因子 $\alpha$ 为 64。

**评估模型**。我们的主要学生模型是 Qwen2.5-7B-Instruct，所有微调实验和消融研究都在其上进行。为了比较，我们评估了几个开源和专有 LLM 的少样本性能，包括 Qwen2.5-7B-Instruct、Qwen3-4B、Qwen3-8B、Qwen3-14B、Mistral-7B-Instruct 和 Claude Sonnet 3.7。

**评估指标**。我们采用两个互补指标来评估翻译质量。首先，对于**二元等价性检查**，我们使用 Z3 定理证明器来确定生成的 SMT-LIB 公式是否与真值公式在逻辑上等价。我们报告 Pass@10，它衡量十个生成候选中是否至少有一个通过等价性检查。其次，对于**连续相似度评分**，当无法达到精确等价时，我们衡量 $[0,1]$ 范围内的部分逻辑相似度。该评分通过使用在 Egglog 中实现的 SMT-LIB 规范对生成的和真值的 SMT-LIB 公式进行符号压缩和反合一来计算。

### 4.2 逻辑 NL2SMT 翻译

表 1：FOLIO 翻译的 Pass@K 评分（%）。

| 模型 | Pass@10 | Pass@9 | Pass@8 | Pass@7 | Pass@6 | Pass@5 | Pass@4 | Pass@3 | Pass@2 | Pass@1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Qwen3-4B | 19.792 | 19.792 | 19.792 | 19.792 | 19.792 | 19.792 | 19.792 | 19.792 | 18.750 | 17.708 |
| Qwen3-8B | 18.750 | 18.750 | 18.750 | 18.750 | 18.750 | 18.750 | 16.667 | 16.667 | 16.667 | 16.667 |
| Qwen3-14B | 42.708 | 42.708 | 42.708 | 42.708 | 42.708 | 42.708 | 42.708 | 42.708 | 42.708 | 42.708 |
| Mistral-7B-Instruct | 6.250 | 6.250 | 6.250 | 6.250 | 6.250 | 5.208 | 5.208 | 4.167 | 4.167 | 4.167 |
| Qwen2.5-7B-Instruct | 21.875 | 21.875 | 21.875 | 21.875 | 20.833 | 19.792 | 18.750 | 18.750 | 18.750 | 15.625 |
| Distillation | 50.347 | 50.347 | 49.306 | 48.264 | 47.222 | 46.181 | 45.486 | 43.750 | 42.708 | 39.931 |
| SCD | 55.208 | 55.208 | 54.514 | 52.778 | 50.083 | 49.653 | 48.958 | 47.917 | 46.528 | 44.097 |

**FOLIO 数据集**。我们在 FOLIO 上评估我们的方法，并在表 1 中报告 $K=1,\ldots,10$ 的 Pass@K。实验结果如下：

- 两种蒸馏方法都大幅优于预训练基线。例如，Qwen2.5-7B-Instruct 在少样本设置下达到 21.875% 的 Pass@10，而普通蒸馏将其提高到 50.347%。
- 普通蒸馏也优于最强的预训练基线 Qwen3-14B，在 Pass@10 上高出 7.639 个百分点（50.347% 对比 42.708%），尽管使用了更小的学生模型。
- SCD 达到了 55.208% 的最佳 Pass@10 性能，超过 Qwen3-14B 12.500 个百分点，超过普通蒸馏 4.861 个百分点。

### 4.3 下游分析

**可视化**。图 3 和图 4 分别可视化了不同模型和训练配置下每个样本的 Pass@10 结果和连续相似度评分。在图 3 中，红色表示翻译失败，绿色表示翻译成功。在图 4 中，颜色从红色（低相似度）到绿色（高相似度）。评估的配置包括预训练的 Mistral-7B-Instruct、预训练的 Qwen2.5-7B-Instruct、在 NL2SMT 数据集上微调的 Qwen2.5-7B-Instruct，以及使用我们的一致性蒸馏框架训练的相应模型。Pass@10 热图显示了从预训练模型的主要不成功预测到微调和蒸馏后正确翻译的更广泛覆盖的逐步过渡。Mistral-7B-Instruct 表现出最稀疏的成功预测覆盖，其次是预训练的 Qwen2.5-7B-Instruct。在 NL2SMT 数据集上微调增加了正确翻译示例的数量，而一致性蒸馏产生了最广泛的覆盖。相似度热图表现出类似的趋势。预训练模型包含更大的低相似度区域，而微调和一致性蒸馏将分布向更高相似度值转移，表明与真值翻译的逻辑对齐更强。

![参见图注](https://arxiv.org/html/2608.30258v1/figures/visual_pass10_v2.png)

图 3：不同模型和训练配置下每个样本的 Pass@10 结果。

![参见图注](https://arxiv.org/html/2608.30258v1/figures/visual_sim_v2.png)

图 4：不同模型和训练配置下每个样本的相似度评分。

表 2：不同模型在 P4d EC2 实例上的延迟百分位数（P50、P90、P99）。

| 模型 | P50 | P90 | P99 |
| --- | --- | --- | --- |
| Claude Sonnet 3.7 | 16.680 | 28.042 | 29.425 |
| Qwen2.5-7B-Instruct | 4.040 | 5.074 | 5.651 |
| Qwen3-4B | 4.294 | 5.698 | 6.281 |
| Qwen3-8B | 2.860 | 4.809 | 4.835 |
| Qwen3-14B | 7.454 | 13.939 | 14.604 |
| Mistral-7B-Instruct-v0.2 | 4.350 | 7.307 | 14.191 |

**延迟**。表 2 报告了评估模型的 P50、P90 和 P99 推理延迟。微调的 Qwen2.5-7B-Instruct 模型在所有三个百分位数上都实现了比 Claude Sonnet 3.7 显著更低的延迟。其 P50 延迟为 4.040 秒，比 Claude Sonnet 3.7 所需的 16.680 秒快约 4.1 倍。在 P90（5.074 对比 28.042 秒）和 P99（5.651 对比 29.425 秒）观察到相同的优势，表明效率改进在更高延迟百分位数上保持一致。在开源模型中，Qwen2.5-7B-Instruct 也提供了有利的效率表现。它实现了比 Qwen3-4B、Qwen3-14B 和 Mistral-7B-Instruct 更低的 P90 和 P99 延迟，尽管 Qwen3-8B 更快。这些结果表明，我们的方法在保持实用效率的同时提高了翻译质量。

**符号语义熵的可靠性**。为了验证分层一致性蒸馏的动机，我们研究了语义等价簇的大小是否为选择正确翻译提供可靠信号。我们将**符号语义熵**视为预测不确定性的指标，如图 5 所示。在低熵区域，最大簇占主导地位，因此可能包含正确的翻译。在中熵区域，正确的翻译可能出现在次要簇中。在高熵区域，候选翻译更均匀地分布在各个簇中，使得最大簇不太可靠。表 3 比较了不同的基于簇的选择策略。选择最大簇（Top@1）比随机选择候选（Pass@1）表现更好。此外，Top@2 接近由 Pass@10 表示的预言机上界，表明正确的翻译通常包含在两个最大簇之一中。

![参见图注](https://arxiv.org/html/2608.30258v1/figures/three_entropy.png)

图 5：不同不确定性水平下的语义等价簇示意图。每个簇将逻辑等价的 SMT-LIB 候选分组在一起，金星（⋆）表示真值翻译。随着熵增加，候选更均匀地分布在各个簇中，降低了最大簇的可靠性。(a) 低熵：最大簇包含真值；(b) 中熵：真值出现在次要簇中；(c) 高熵：最大簇不再是正确性的可靠指标。

表 3：基于簇的候选选择性能。Pass@1（随机）随机选择一个候选，而 Top@$k$ 考虑来自 $k$ 个最大语义等价簇的候选。

| 模型 | Pass@10 | Pass@1（随机） | Top@1 | Top@2 | Top@3 |
| --- | --- | --- | --- | --- | --- |
| Qwen2.5-7B | 17.593 | 13.889 | 15.741 | 17.593 | 17.593 |
| SCD | 31.481 | 24.074 | 25.926 | 30.556 | 31.481 |

**分层一致性蒸馏**。表 4 中的消融结果显示，蒸馏策略相比预训练的 Qwen2.5-7B 基线大幅提高了 Pass@K。普通蒸馏已经产生了相当大的改进，证明了从教师模型转移高质量输出的价值。在特定熵的变体中，使用低熵样本的训练在所有 $K$ 值上始终优于使用高熵样本的训练，表明更一致的教师预测提供了更强的监督信号。最重要的是，分层 SCD 在所有报告的 Pass@K 指标上实现了最高或并列最高的性能。这一结果表明，根据语义熵应用不同的选择策略比依赖单一熵区域产生更有效和更鲁棒的蒸馏信号。

表 4：在客户服务数据集上分层一致性蒸馏的消融研究。

| 模型 | Pass@10 | Pass@9 | Pass@8 | Pass@7 | Pass@6 | Pass@5 | Pass@4 | Pass@3 | Pass@2 | Pass@1 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Qwen2.5-7B | 17.593 | 17.593 | 17.593 | 17.593 | 16.667 | 16.667 | 15.741 | 15.741 | 14.815 | 13.889 |
| Vanilla Distillation | 27.469 | 27.469 | 27.116 | 26.543 | 25.926 | 25.617 | 24.383 | 23.148 | 22.222 | 19.753 |
| SCD（高熵） | 26.235 | 26.235 | 25.000 | 24.691 | 23.765 | 22.679 | 20.679 | 19.753 | 18.519 | 18.519 |
| SCD（低熵） | 28.704 | 28.704 | 28.704 | 28.086 | 27.778 | 26.852 | 25.926 | 25.926 | 24.074 | 23.457 |
| SCD（分层） | 31.481 | 31.481 | 31.481 | 30.247 | 29.938 | 26.852 | 26.852 | 26.852 | 26.852 | 26.852 |

## 5 相关工作

**提高 LLM 的逻辑推理能力**。大量研究致力于增强大型语言模型（LLM）的逻辑推理能力，特别关注数学推理任务。早期研究表明，预训练的 LLM [^13] [^11] [^2] 可以通过提示策略（如思维链（CoT）推理 [^6] [^17]）解决推理问题，该方法引导模型在生成最终答案之前生成中间步骤。除了提示之外，在高质量人工标注数据集上进行监督微调（SFT）[^3] [^18] 已被证明可以进一步提高推理准确性。最近，基于人类反馈的强化学习（RLHF）[^19] 已成为提高推理性能的强大方法，利用奖励模型 [^10] [^15] 将 LLM 输出与期望的推理过程和解决方案对齐。然而，这些将非形式化自然语言翻译成形式化 SMT-LIB 公式的技术在很大程度上仍未被充分探索。

**LLM 的自动形式化**。自动形式化（Autoformalization），即将非形式化自然语言转换为可验证的形式化表示的任务，在数学形式化和 LLM 生成输出的新兴验证中都发挥着基础作用。在数学语境中，它使人工编写的证明能够翻译成可机器检查的格式，用于 Coq [^14]、Lean [^4] 和 Isabelle [^1] 等证明助手。最近，其范围已扩展到通过使用一阶逻辑 [^12] 或 Peano 算术 [^8] 等算术框架等系统将生成的文本翻译成精确、逻辑一致的形式来解决 LLM 中的可靠性问题。通过在自然语言的表达灵活性和形式化验证的严谨性之间架起桥梁，自动形式化减轻了语义模糊性并支持鲁棒推理。然而，将 LLM 输出直接翻译成 SMT-LIB——一种用于逻辑约束自动推理的关键形式化——在很大程度上仍未被探索。这一差距激励了我们的工作，旨在推进这一未得到充分解决的方向上的 LLM 自动形式化。
## 6 结论

在本研究中，我们解决了在高风险领域确保 LLM 生成响应逻辑正确性的挑战。我们提出了一个有原则的 NL2SMT 框架，将自然语言翻译为可验证的 SMT-LIB 公式，支持使用符号求解器进行自动验证。我们的分层一致性蒸馏（Stratified Consistency Distillation）方法选择性地将前沿教师模型的逻辑翻译能力蒸馏到更小的开源学生模型中，根据生成翻译的不确定性分配监督信号。在 FOLIO 数据集上的实验表明，我们的方法在翻译准确性上优于预训练基线和普通蒸馏基线，并且尽管使用的参数量少得多，仍能匹配或超过规模大得多的模型。蒸馏后的模型还提供了显著更低的推理延迟，使该框架更具实用部署价值。总体而言，本研究为逻辑正确性至关重要的领域提供了一条通往高效、可靠和可验证语言模型的可扩展路径。

[^1]: O. Ait Mohamed, C. Munoz, and S. Tahar Theorem proving in higher order logics: 21st international conference, tphols 2008, montreal, canada, august 18-21, 2008, proceedings. Vol. 5170, Springer Science & Business Media. Cited by: §5.

[^2]: Anthropic Claude 3 model family. Note: Accessed: 2024-10-XX External Links: [Link](https://www.anthropic.com/news/claude-3-family) Cited by: §1, §3.1, §3.1, §5.

[^3]: K. Cobbe, V. Kosaraju, M. Bavarian, M. Chen, H. Jun, L. Kaiser, M. Plappert, J. Tworek, J. Hilton, R. Nakano, et al. Training verifiers to solve math word problems. arXiv preprint arXiv:2110.14168. Cited by: §5.

[^4]: L. De Moura, S. Kong, J. Avigad, F. Van Doorn, and J. von Raumer The lean theorem prover (system description). In International Conference on Automated Deduction, pp. 378–388. Cited by: §5.

[^5]: S. Farquhar, J. Kossen, L. Kuhn, and Y. Gal Detecting hallucinations in large language models using semantic entropy. Nature 630 (8017), pp. 625–630. Cited by: §3.1.

[^6]: Y. Fu, H. Peng, A. Sabharwal, P. Clark, and T. Khot Complexity-based prompting for multi-step reasoning. arXiv preprint arXiv:2210.00720. Cited by: §5.

[^7]: Y. Fu, H. Peng, A. Sabharwal, P. Clark, and T. Khot Complexity-based prompting for multi-step reasoning. External Links: 2210.00720, [Link](https://arxiv.org/abs/2210.00720) Cited by: §1, §3.1.

[^8]: H. C. Kennedy and R. Amsler Giuseppe peano. Birkhäuser. Cited by: §5.

[^9]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. E. Gonzalez, H. Zhang, and I. Stoica Efficient memory management for large language model serving with pagedattention. In Proceedings of the ACM SIGOPS 29th Symposium on Operating Systems Principles, Cited by: §3.1.

[^10]: H. Lightman, V. Kosaraju, Y. Burda, H. Edwards, B. Baker, T. Lee, J. Leike, J. Schulman, I. Sutskever, and K. Cobbe Let's verify step by step. In The Twelfth International Conference on Learning Representations, Cited by: §5.

[^11]: OpenAI and J. A. et al. GPT-4 technical report. External Links: 2303.08774, [Link](https://arxiv.org/abs/2303.08774) Cited by: §1, §3.1, §5.

[^12]: H. Ryu, G. Kim, H. S. Lee, and E. Yang Divide and translate: compositional first-order logic translation and verification for complex logical reasoning. arXiv preprint arXiv:2410.08047. Cited by: §5.

[^13]: G. Team and P. G. et al. Gemini 1.5: unlocking multimodal understanding across millions of tokens of context. External Links: 2403.05530, [Link](https://arxiv.org/abs/2403.05530) Cited by: §1, §3.1, §5.

[^14]: The coq proof assistant External Links: [Document](https://dx.doi.org/10.5281/zenodo.11551307), [Link](https://doi.org/10.5281/zenodo.11551307) Cited by: §5.

[^15]: P. Wang, L. Li, Z. Shao, R. Xu, D. Dai, Y. Li, D. Chen, Y. Wu, and Z. Sui Math-shepherd: verify and reinforce llms step-by-step without human annotations. arXiv preprint arXiv:2312.08935. Cited by: §5.

[^16]: J. Wei, X. Wang, D. Schuurmans, M. Bosma, B. Ichter, F. Xia, E. Chi, Q. Le, and D. Zhou Chain-of-thought prompting elicits reasoning in large language models. External Links: 2201.11903, [Link](https://arxiv.org/abs/2201.11903) Cited by: §1, §3.1.

[^17]: J. Wei, X. Wang, D. Schuurmans, M. Bosma, F. Xia, E. Chi, Q. V. Le, D. Zhou, et al. Chain-of-thought prompting elicits reasoning in large language models. Advances in neural information processing systems 35, pp. 24824–24837. Cited by: §5.

[^18]: L. Yu, W. Jiang, H. Shi, J. Yu, Z. Liu, Y. Zhang, J. T. Kwok, Z. Li, A. Weller, and W. Liu Metamath: bootstrap your own mathematical questions for large language models. arXiv preprint arXiv:2309.12284. Cited by: §5.

[^19]: D. M. Ziegler, N. Stiennon, J. Wu, T. B. Brown, A. Radford, D. Amodei, P. Christiano, and G. Irving Fine-tuning language models from human preferences. arXiv preprint arXiv:1909.08593. Cited by: §5.
