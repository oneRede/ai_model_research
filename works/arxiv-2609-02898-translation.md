---
sourceTitle: "Distilled Rapid Embedding Transfer (DRET): Parameter-Efficient Biomedical Domain Adaptation via Priority-Based Embedding Transfer"
sourceUrl: "https://arxiv.org/html/2609.02898v1"
sourceRequestedUrl: "https://arxiv.org/html/2609.02898v1"
sourceAdapter: "generic"
sourceCapturedAt: "2026-09-05T15:22:24.978Z"
sourceConversionMethod: "defuddle"
sourceKind: "generic/article"
sourceLanguage: "en"
title: "DRET：通过优先级嵌入迁移实现参数高效的生物医学领域适应"
pipelineRunId: "batch-20260905-232132"
pipelineSource: "translate/batch-20260905-232132/works-ready/arxiv-2609-02898-translation.md"
sourceFigureCount: 5
---

# DRET：通过优先级嵌入迁移实现参数高效的生物医学领域适应

Girish Sundaram 博士  
阿肯色大学小石城分校信息科学系，美国阿肯色州小石城  
gsundaram@ualr.edu

Daniel Berleant 博士  
阿肯色大学小石城分校信息科学系，美国阿肯色州小石城  
jdberleant@ualr.edu

###### 摘要

BioBERT 和 ClinicalBERT 等大型领域专用语言模型在生物医学自然语言处理（NLP）任务上表现出色，但其计算需求使它们在许多实际部署中难以应用。DistilBERT 等通用型参数高效模型虽然轻量，但缺乏执行 PICO（Population 人群、Intervention 干预、Comparison 比较、Outcome 结局）分类等专业任务所需的领域知识。我们提出了 DRET（Distilled Rapid Embedding Transfer，蒸馏快速嵌入迁移），这是一种知识迁移范式，能够将生物医学领域知识从大型专用模型注入较小的通用模型，*而无需*在原始专业语料上重新训练。DRET 分阶段演进：统一分词器合并策略（DRET 1.x）、混合嵌入平均（DRET 2.0），以及*优先级嵌入迁移*机制（DRET 3.x）。DRET 3.x 分层选择来自最权威源模型的嵌入，并进一步结合嵌入层冻结、差异化学习率、标签传播等技术，最终形成不平衡感知损失函数变体（DRET 4.x）。我们在 EBM-NLP 语料库上对 DRET 进行了词元级 PICO 分类评估，该语料库存在严重的类别不平衡，评估采用了 12 项指标。DRET 增强的 DistilBERT（66M 参数）在平衡准确率、召回率和 ROC-AUC 上达到了与规模大一个数量级的模型相当的水平，在多项类别级指标上甚至超越了它们，同时保持了 DistilBERT 的效率。我们进一步通过余弦相似度、语义偏移和 t-SNE 分析证明，迁移确实发生在嵌入层面。DRET 为生物医学文本挖掘提供了一条可扩展、资源高效的路径，使其达到接近领域专家的性能水平，可直接应用于自动化系统综述和临床决策支持。

**关键词**：生物医学 NLP、领域适应、知识迁移、参数高效模型、PICO 分类、DistilBERT、类别不平衡、嵌入迁移。

## 1 引言

生物医学自然语言处理（NLP）的进步极大改善了从非结构化临床文本中提取结构化知识的能力，这一能力是循证医学（EBM，Evidence-Based Medicine）的核心。然而，一个持续存在的障碍是如何高效地将通用语言模型适应到特定领域的生物医学任务。一个典型例子是 *PICO 分类*——识别临床文献中的人群（Population）、干预（Intervention）、比较（Comparison）和结局（Outcome）要素——它是系统综述（SLRs，Systematic Literature Reviews）和临床问答的基础。虽然 BioBERT [^1] 和 ClinicalBERT [^2] 等大型领域专用模型在此类任务上表现良好，但它们的规模和计算需求限制了在资源受限环境中的部署。

BERT-base [^9] 等通用模型，尤其是蒸馏后的 DistilBERT [^10]，计算量较小，但缺乏准确执行 PICO 分类所需的生物医学知识。传统的适应方法——在大型生物医学语料库上进行完全微调——由于计算成本、标注数据有限以及临床文本的隐私限制，往往不可行。

#### 贡献

为了弥补这一差距，我们提出了 DRET（Distilled Rapid Embedding Transfer，蒸馏快速嵌入迁移），一种用于参数高效生物医学领域适应的知识迁移范式。具体而言：

DRET 使一个 66M 参数的模型能够接近数倍于其规模的模型的领域能力，而无需访问原始专业训练数据，从而降低了生物医学文本挖掘、系统综述自动化和临床决策支持的计算和数据需求。

## 3 任务、数据集与模型

#### PICO 分类

我们将 PICO 提取定义为词元级序列标注任务。每个词元被分配到四个类别之一——I-PAR（参与者/人群）、I-INT（干预/比较）、I-OUT（结局）或 O（PICO 实体外）。

#### 数据集

我们使用 EBM-NLP 语料库 [^13]，该语料库包含约 5,000 篇临床试验医学摘要，以 CoNLL 格式标注了 PICO 要素。该语料库表现出*严重的类别不平衡*（图 1）：O 类占主导地位（约 $9\times 10^{5}$ 个词元），而 PICO 相关词元相对稀少。正因如此，我们报告不平衡感知指标，并设计 DRET 4.x 中的不平衡处理变体。

![Refer to caption](https://arxiv.org/html/2609.02898v1/figures/fig_imbalance.png)

图 1：EBM-NLP PICO 语料库的类别分布。O（实体外）类占主导地位，而 PICO 相关类别（I-PAR、I-INT、I-OUT）严重不足，这促使我们采用不平衡感知的评估和损失设计。

#### 模型

表 1 列出了用作嵌入源（领域专用）、适应目标（基础）和强参考基线（BLURB）的模型。

表 1：本研究使用的模型：领域专用源、基础目标和 BLURB 基线。架构以 Transformer 层数/隐藏层大小表示。

| 模型 | 类型 | 架构 | 预训练数据 | 规模 |
| --- | --- | --- | --- | --- |
| BioBERT | 领域专用 | 12L/768H | PubMed + PMC | 400M |
| ClinicalBERT | 领域专用 | 12L/768H | MIMIC-III | 110M |
| BlueBERT | 领域专用 | 12L/768H | PubMed + MIMIC | 110M |
| SciBERT | 领域专用 | 12L/768H | Semantic Scholar | 110M |
| Med-BERT | 领域专用 | 12L/768H | EHR 数据 | 110M |
| BiomedBERT | 领域专用 | 12L/768H | PubMed + PMC | 110M |
| BERT-base | 基础 | 12L/768H | 维基百科 + 书籍 | 110M |
| DistilBERT | 基础 | 6L/768H | 维基百科 + 书籍 | 66M |
| BioLinkBERT | BLURB | 24L/1024H | PubMed + PMC + 链接 | 380M |
| BioMElectra | BLURB | 24L/1024H | PubMed + PMC | 335M |

## 4 DRET 方法

DRET 通过从领域专用源模型导入词表和嵌入，然后进行微调，将紧凑的基础模型（DistilBERT）适应到生物医学领域。该方法经历了三个概念阶段的演进——词表合并（1.x）、嵌入平均（2.0）和优先级迁移（3.x）——随后是优化变体（3.0.1–3.3）和不平衡感知损失（4.x）。贯穿始终的设计原则是：在保持基础模型通用能力和效率的同时，尽可能多地将生物医学语义导入目标模型的嵌入空间。

### 4.1 DRET 1.0：统一分词器合并策略

从六个领域专用模型（BioBERT、ClinicalBERT、BlueBERT、SciBERT、Med-BERT、BiomedBERT）中提取词表并合并为单个分词器，使用有序字典来消除重复词元。将合并后的词表添加到 DistilBERT 分词器中，嵌入矩阵调整大小以适应扩展后的词表。新添加的词元接收随机初始化的嵌入；现有的预训练嵌入保持不变。这一阶段扩展了词汇覆盖范围——减少生物医学术语的词表外碎片化——而不修改现有嵌入，并依靠后续微调来学习新词元。变体 DRET 1.1 和 DRET 1.2 在 ClinicalBERT/DistilBERT 和 BERT 主干上应用此策略，并添加额外的数据增强（RCT 数据）。

### 4.2 DRET 2.0：混合嵌入平均

DRET 2.0 扩展了词表合并，通过从六个源模型提取并*平均*嵌入来初始化新词元，而不是使用随机向量。对于每个词元，提取源嵌入并取平均，然后将结果向量集成到目标嵌入矩阵中。平均化为新词元提供了语义基础的表示，但均匀平均可能会稀释最强的源信号——这促使了优先级方案的产生。

### 4.3 DRET 3.0：优先级嵌入迁移

DRET 3.0 用*层次优先级*规则替代了平均化。源模型按已证明的生物医学能力进行排序（BioBERT $>$ ClinicalBERT $>$ BlueBERT $>$ BiomedBERT）。对于每个词元：

- 如果词元出现在多个源中，选择来自最高优先级源的嵌入；
- 如果词元是合并词表中的新词元，则将其与当前优先源的嵌入一起添加；
- 没有领域嵌入的词元进行随机初始化。

目标嵌入矩阵从 DistilBERT 初始化，并按优先级顺序遍历源模型进行更新，相应地替换或添加嵌入，然后调整大小以适应扩展后的词表。表 2 报告了结果贡献：词表几乎翻倍（30,522 $\rightarrow$ 58,890 个词元；添加了 28,368 个），30,522 个原始嵌入被生物医学嵌入覆盖。BioBERT 占主导地位（添加 10,405 个词元，修改 18,591 个）；BiomedBERT 贡献了最多的*新*词元（17,963 个）；ClinicalBERT 没有添加任何内容，表明与高优先级源存在大量词表重叠。图 2 可视化了各源的贡献。

![Refer to caption](https://arxiv.org/html/2609.02898v1/figures/fig_contributions.png)

图 2：各源模型对 DRET 3.0 优先级嵌入迁移的贡献。BioBERT（最高优先级）在词元添加和嵌入修改方面均占主导地位；BiomedBERT 贡献了最多的新词元；ClinicalBERT 完全被更高优先级的源包含。

表 2：DRET 3.0 源模型对优先级嵌入迁移的贡献（优先级顺序：BioBERT $>$ ClinicalBERT $>$ BlueBERT $>$ BiomedBERT）。

| 源模型 | 添加词元数 | 修改词元数 |
| --- | --- | --- |
| BioBERT | 10,405 | 18,591 |
| ClinicalBERT | 0 | 0 |
| BlueBERT | 0 | 11,931 |
| BiomedBERT | 17,963 | 0 |
| 总计 | 28,368 | 30,522 |

### 4.4 优化变体（DRET 3.0.1–3.3）

在优先级迁移的基础上，引入了几项优化：

**DRET 3.0.1 — 嵌入层冻结**

在微调期间冻结已迁移的嵌入层，以防止新导入的生物医学知识被梯度更新覆盖。

**DRET 3.1 — 差异化学习率 + 动态类别权重**

分层学习率（嵌入层较低，Transformer 层适中，分类器头部较高）在允许任务适应的同时保留基础知识 [^11]；动态类别权重与类别频率成反比，以对抗不平衡。

**DRET 3.2 — + 标签传播**

子词分词会拆分术语（例如，"hypertension" $\rightarrow$ "hyper"+"##tension"），标准做法是屏蔽非初始子词元（$-100$），这会丢弃监督信息。标签传播则将词元标签复制到其所有子词元，在训练期间保持语义连续性。

**DRET 3.3 — 仅优先级迁移 + 标签传播**

一个消融实验，将标签传播与动态权重和差异化学习率隔离开来。

### 4.5 不平衡感知损失（DRET 4.0–4.2）

最终变体通过损失函数直接针对占主导地位的 O 类不平衡：

**DRET 4.0 — 加权交叉熵**

类别权重 $w_{i}$ 增加少数类的权重，使其对损失有意义地贡献，防止多数类坍缩。

**DRET 4.1 — 手动调整权重**

经验调整的权重 $w=\{1.0,\,1.0,\,0.25,\,1.0\}$ 仅降低占主导地位的 O 类的权重，避免了严格逆频率加权可能导致的训练不稳定性。

**DRET 4.2 — 加权交叉熵 + 焦点损失**

焦点损失 [^12] 减弱了分类良好样本的贡献，并将学习集中在困难样本上，提升了稀有但临床重要类别的召回率。

## 5 实验设置

所有模型都在词元级 PICO 分类任务上进行评估，采用 3 折交叉验证。鉴于类别不平衡，我们报告了 12 项指标：准确率、平衡准确率、马修斯相关系数（MCC）、Cohen's $\kappa$、F1、F2、特异度、精确率、召回率、几何平均（G-mean）、ROC-AUC 和 PR-AUC。我们还报告了 I-PAR、I-INT、I-OUT 和 O 的类别级指标，并检查了混淆矩阵、精确率-召回率曲线和 ROC 曲线。由于占主导地位的 O 类会夸大总体准确率，我们强调平衡准确率、G-mean、PR-AUC 和类别级召回率。

## 6 结果

### 6.1 基线（阶段 1）

表 3 建立了领域专用、基础和 BLURB 模型的参考性能。BLURB 模型在总体指标上领先（BioMElectra 的平衡准确率最高为 $0.792$），领域专用模型紧密聚集，值得注意的是——未调优的 DistilBERT 在总体指标上已经接近领域模型，这为嵌入级适应缩小类别级差距留出了空间。

表 3：阶段 1 基线在 EBM-NLP PICO 分类上的总体指标（选定列）。每列最佳值以粗体显示。

| 模型 | 准确率 | 平衡准确率 | MCC | F1 | 召回率 | ROC-AUC | PR-AUC |
| --- | --- | --- | --- | --- | --- | --- | --- |
| BioMElectra (BLURB) | 0.871 | 0.792 | 0.678 | 0.768 | 0.792 | 0.857 | 0.787 |
| BioLinkBERT (BLURB) | 0.860 | 0.774 | 0.651 | 0.751 | 0.774 | 0.844 | 0.772 |
| BERT-base | 0.866 | 0.789 | 0.669 | 0.761 | 0.789 | 0.854 | 0.781 |
| ClinicalBERT | 0.867 | 0.773 | 0.663 | 0.759 | 0.773 | 0.843 | 0.778 |
| BioBERT | 0.868 | 0.771 | 0.663 | 0.759 | 0.771 | 0.842 | 0.778 |
| SciBERT | 0.867 | 0.769 | 0.661 | 0.757 | 0.769 | 0.841 | 0.776 |
| BiomedBERT | 0.867 | 0.763 | 0.658 | 0.755 | 0.763 | 0.837 | 0.774 |
| BlueBERT | 0.862 | 0.759 | 0.648 | 0.748 | 0.759 | 0.834 | 0.768 |
| Med-BERT | 0.862 | 0.756 | 0.647 | 0.748 | 0.756 | 0.832 | 0.767 |
| DistilBERT | 0.862 | 0.756 | 0.647 | 0.748 | 0.756 | 0.832 | 0.767 |

### 6.2 DRET 迭代开发

表 4 报告了代表性的 DRET 变体。出现了三种模式：

首先，在紧凑目标上的优先级迁移是有效的。DRET 1.2.1 在 BERT 上达到了最高准确率（$0.872$），DRET 1.0 在 DistilBERT 上已经比表 3 中的 DistilBERT 基线有所改进。

其次，不平衡感知损失将工作点向召回率倾斜。DRET 4.2（焦点损失）在所有变体中实现了最高的平衡准确率（$0.815$）、召回率（$0.815$）、G-mean（$0.903$）和 ROC-AUC（$0.865$），代价是总体准确率降低（$0.766$）——在证据检索场景中，这是一个有利的权衡，因为遗漏一个 PICO 要素比假阳性的代价更大。

第三，手动权重稳定训练。相对于 DRET 4.0（$0.787$），DRET 4.1 恢复了准确率（$0.815$），同时保持了强劲的平衡准确率。

![Refer to caption](https://arxiv.org/html/2609.02898v1/figures/fig_metrics_grid.png)

图 3：DRET 各变体在九项评估指标（F1、MCC、召回率、平衡准确率、精确率、F2、G-mean、Cohen's κ 和 PR-AUC）上的对比。每个面板按一项指标对 DRET 变体进行排名。不平衡感知变体（DRET 4.0–4.2）在召回率、平衡准确率、G-mean 和 PR-AUC 上上升，而优先级迁移变体在精确率和 MCC 上保持竞争力——说明嵌入迁移和损失设计改善了性能的互补方面。

表 4：选定的 DRET 变体：总体指标（阶段 3–6）。每列最佳值以粗体显示。"模型"是迁移针对的主干。

| DRET | 模型 | 准确率 | 平衡准确率 | MCC | F1 | 召回率 | G-mean | ROC-AUC |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1.0 | DistilBERT | 0.862 | 0.758 | 0.650 | 0.745 | 0.758 | 0.871 | 0.835 |
| 1.2.1 | BERT | 0.872 | 0.776 | 0.676 | 0.763 | 0.776 | 0.881 | 0.847 |
| 2.0 | DistilBERT | 0.862 | 0.746 | 0.645 | 0.742 | 0.746 | 0.863 | 0.826 |
| 3.0 | DistilBERT | 0.859 | 0.724 | 0.632 | 0.731 | 0.724 | 0.851 | 0.813 |
| 3.1 | DistilBERT | 0.825 | 0.768 | 0.602 | 0.706 | 0.768 | 0.876 | 0.839 |
| 3.3 | DistilBERT | 0.847 | 0.718 | 0.629 | 0.736 | 0.718 | 0.847 | 0.808 |
| 4.0 | DistilBERT | 0.787 | 0.809 | 0.585 | 0.678 | 0.809 | 0.899 | 0.862 |
| 4.1 | DistilBERT | 0.815 | 0.789 | 0.604 | 0.701 | 0.789 | 0.888 | 0.853 |
| 4.2 | DistilBERT | 0.766 | 0.815 | 0.571 | 0.662 | 0.815 | 0.903 | 0.865 |

### 6.3 类别级性能

不同变体在不同类别和指标上表现最佳（表 5）。DRET 4.2 在大多数 PICO 类别上主导召回率和 ROC-AUC；优先级迁移变体（DRET 3.0.1、3.3）在特定类别上赢得精确率；DRET 1.2.1（BERT）在 I-PAR/I-INT 上领先 PR-AUC。这证实了嵌入迁移和损失设计解决了*互补*的问题：迁移改善了表示的可分离性，而不平衡感知损失恢复了少数类的召回率。

表 5：各 PICO 类别在选定指标上的最佳 DRET 变体（分数在括号中）。

| 指标 | I-PAR | I-INT | O | I-OUT |
| --- | --- | --- | --- | --- |
| ROC-AUC | 4.2 (0.893) | 4.2 (0.876) | 4.0 (0.819) | 4.2 (0.877) |
| 精确率 | 3.0.1 (0.785) | 3.3 (0.659) | 4.2 (0.955) | 3.0.2 (0.708) |
| PR-AUC | 1.2.1 (0.768) | 1.2.1 (0.662) | 4.2 (0.948) | 4.2 (0.692) |
| 召回率 | 4.2 (0.850) | 4.2 (0.834) | 4.0 (0.778) | 4.2 (0.834) |

## 7 迁移真的发生了吗？嵌入级验证

总体指标显示了 DRET *确实*有帮助，但没有说明*为什么*。为了验证领域知识是在嵌入层面导入的，我们比较了迁移前后的医学词元嵌入（表 6）。迁移前后向量之间的低余弦相似度（$0.137$）、较大的平均语义偏移（$1.674$）以及增加的成对词元距离，表明医学词元的嵌入发生了实质性重新定位——这与 t-SNE 分析（图 4）一致，其中"chemotherapy"、"dose"、"trial"和"patients"等词元在迁移后移向了领域相关的邻近词元。

![Refer to caption](https://arxiv.org/html/2609.02898v1/figures/fig_tsne.png)

图 4：迁移前（蓝色）和迁移后（红色）医学词元嵌入的 t-SNE 最近邻可视化。迁移后，领域相关词元发生位置偏移，反映了生物医学语义注入 DistilBERT 嵌入空间的过程。

图 5 以图形方式总结了这些诊断。

![Refer to caption](https://arxiv.org/html/2609.02898v1/figures/fig_knowledge_gain.png)

图 5：DRET 领域知识增益诊断：迁移前后的余弦相似度、平均语义偏移和成对词元距离。较大的语义偏移和较低的迁移前后余弦相似度表明医学词元嵌入发生了实质性重新定位。

表 6：DistilBERT 在 DRET 前后医学词元的嵌入迁移诊断。

| 指标 | 值 |
| --- | --- |
| 余弦相似度（迁移前 vs. 迁移后） | 0.137 |
| 平均语义偏移 | 1.674 |
| 平均成对词元距离（迁移前） | 1.496 |
| 平均成对词元距离（迁移后） | 1.632 |
| 轮廓系数（迁移前） | 0.0265 |
| 轮廓系数（迁移后） | 0.0105 |

#### 关于解释的说明

余弦相似度和语义偏移数据清楚地支持了嵌入发生变化的论断。相比之下，轮廓系数在迁移后*降低*了；因此我们不将其视为聚类改善的直接证据。较低的轮廓系数与几种解释一致（例如，生物医学词元的排列更密集、可分离性更低），我们将下游的类别级增益（表 5）视为有用迁移的决定性证据。确定哪些嵌入空间诊断能*预测*下游增益是我们在专门后续工作中要探讨的问题。

## 8 讨论

#### 假设验证

结果支持本研究的三个假设：（H1）专用模型的领域知识可以迁移到较小的通用模型中，而无需在原始语料上重新训练；（H2）迁移后通用模型的生物医学理解能力相对于其基线有所提升；（H3）对于 PICO 分类，迁移后的通用模型达到了与领域专用模型相当的性能——并在选定的类别级指标上超越了它们。

#### 效率定位

DRET 的贡献最好理解为*效率-性能权衡*，而非最先进性能的声明。BLURB 模型保持了最高的总体分数（表 3）；DRET 的价值在于从一个 66M 参数的模型提供具有竞争力的、在召回率/平衡准确率上更优的行为，该模型既不需要源语料也不需要源规模的计算。这适合本地和边缘部署，在这些场景中大型生物医学模型是不切实际的。

#### 应用场景

更快、更便宜的 PICO 提取直接有利于系统综述自动化 [^14] 和临床决策支持：更高的召回率改善了证据检索的全面性，而紧凑的模型降低了部署成本和能耗。

#### 局限性

（i）评估仅限于 EBM-NLP PICO 分类；更广泛的生物医学任务在此未经测试。（ii）结果基于单一语料库，虽然进行了交叉验证，但将受益于多种子运行和显著性测试，以巩固较小的变体间差距。（iii）优先级排序是根据先前基准先验固定的；学习排序是未来的工作。（iv）嵌入空间诊断是描述性的，尚未能预测下游增益。

## 9 结论与未来工作

我们提出了 DRET，一种基于优先级的嵌入迁移范式，将紧凑的通用模型适应到生物医学 PICO 分类，而无需在专业语料上重新训练。在 12 项指标评估中，DRET 增强的 DistilBERT 在平衡准确率和召回率上达到了与远大于其规模的模型相当的水平，嵌入级分析证实领域知识被导入了目标模型的表示空间。未来方向包括在迁移后的模型上进行检索增强生成、通过原理性知识蒸馏实现进一步压缩、学习（而非固定）源优先级排序，以及扩展到其他生物医学任务和多语言设置。

## 可复现性

相关实验中使用的 RCT 衍生增强数据和 CoNLL 转换管道已单独发布（配套资源论文）。DRET 变体的代码和配置将随预印本发布。

[^1]: Lee, J., Yoon, W., Kim, S., et al. (2020). BioBERT: a pre-trained biomedical language representation model for biomedical text mining. *Bioinformatics*, 36(4), 1234–1240.

[^2]: Alsentzer, E., Murphy, J., Boag, W., et al. (2019). Publicly available clinical BERT embeddings. *Proc. Clinical NLP Workshop*, 72–78.

[^3]: Peng, Y., Yan, S., & Lu, Z. (2019). Transfer learning in biomedical NLP: an evaluation of BERT and ELMo on ten benchmarking datasets. *Proc. BioNLP*, 58–65.

[^4]: Beltagy, I., Lo, K., & Cohan, A. (2019). SciBERT: a pretrained language model for scientific text. *Proc. EMNLP-IJCNLP*, 3615–3620.

[^5]: Rasmy, L., Xiang, Y., Xie, Z., et al. (2021). Med-BERT: pretrained contextualized embeddings on large-scale structured EHRs for disease prediction. *npj Digital Medicine*, 4(1), 86.

[^6]: Chakraborty, S., & Ghosh, S. (2020). BiomedBERT: domain-specific language modelling for biomedical text. *(as cited in the dissertation)*.

[^7]: Gu, Y., Tinn, R., Cheng, H., et al. (2021). Domain-specific language model pretraining for biomedical NLP (BLURB). *ACM Trans. Computing for Healthcare*, 3(1), 1–23.

[^8]: Yasunaga, M., Leskovec, J., & Liang, P. (2022). LinkBERT: pretraining language models with document links. *Proc. ACL*, 8003–8016.

[^9]: Devlin, J., Chang, M.-W., Lee, K., & Toutanova, K. (2019). BERT: pre-training of deep bidirectional transformers for language understanding. *Proc. NAACL*, 4171–4186.

[^10]: Sanh, V., Debut, L., Chaumond, J., & Wolf, T. (2019). DistilBERT, a distilled version of BERT: smaller, faster, cheaper and lighter. *arXiv:1910.01108*.

[^11]: Howard, J., & Ruder, S. (2018). Universal language model fine-tuning for text classification. *Proc. ACL*, 328–339.

[^12]: Lin, T.-Y., Goyal, P., Girshick, R., He, K., & Dollár, P. (2017). Focal loss for dense object detection. *Proc. ICCV*, 2980–2988.

[^13]: Nye, B., Li, J. J., Patel, R., et al. (2018). A corpus with multi-level annotations of patients, interventions and outcomes to support language processing for medical literature (EBM-NLP). *Proc. ACL*, 197–207.

[^14]: Sundaram, G., & Berleant, D. (2023). Automating systematic literature reviews with natural language processing and text mining: a systematic literature review. *Proc. 8th Int. Congress on Information and Communication Technology (ICICT)*.
