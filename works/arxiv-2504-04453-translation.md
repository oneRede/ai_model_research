---
sourceTitle: "Prot42 : a Novel Family of Protein Language Models for Target-aware Protein Binder Generation"
title: "Prot42：面向目标感知蛋白质结合剂生成的新型蛋白质语言模型家族"
sourceUrl: "https://arxiv.org/html/2504.04453v2"
url: "https://arxiv.org/html/2504.04453v2"
sourceRequestedUrl: "https://arxiv.org/html/2504.04453v2"
requestedUrl: "https://arxiv.org/html/2504.04453v2"
adapter: "generic"
sourceCapturedAt: "2026-08-24T13:43:02.781Z"
capturedAt: "2026-08-24T13:43:02.781Z"
conversionMethod: "defuddle"
kind: "generic/article"
sourceLanguage: "en"
language: "zh-CN"
pipelineRunId: batch-20260824-214047
pipelineSource: translate/batch-20260824-214047/works-ready/arxiv-2504-04453-translation.md
sourceFigureCount: 9
---

# Prot42：面向目标感知蛋白质结合剂生成的新型蛋白质语言模型家族

## Prot42：面向目标感知蛋白质结合剂生成的新型蛋白质语言模型家族Prot42 是 Omics42 平台的一部分，该平台还包括名为 Gene42 和 Chem42 的基因组语言模型家族和化学语言模型家族。详情请参阅 huggingface.co/inceptionai 上的 Omics42 博客。

Mohammad Amaan Sayeed 单位：阿联酋阿布扎比 Inception 人工智能研究院    Engin Tekin 单位：美国加州桑尼维尔 Cerebras Systems    Maryam Nadeem 单位：阿联酋阿布扎比 Inception 人工智能研究院    Nancy A. ElNaker 单位：阿联酋阿布扎比 Inception 人工智能研究院    Aahan Singh 单位：阿联酋阿布扎比 Inception 人工智能研究院    Natalia Vassilieva 单位：美国加州桑尼维尔 Cerebras Systems    Boulbaba Ben Amor 通讯作者：Boulbaba Ben Amor [boulbaba.amor@inceptionai.ai](mailto:boulbaba.amor@inceptionai.ai) 单位：阿联酋阿布扎比 Inception 人工智能研究院

###### 摘要

释放下一代生物技术和治疗创新的潜力需要克服传统蛋白质工程方法固有的复杂性和资源密集性。近期基于生成式人工智能的计算技术通常依赖于目标蛋白质的三维结构和特定结合位点的可用性来生成高亲和力结合剂（binder），AlphaProteo 和 RFdiffusion 等模型均表现出这些约束。在本工作中，我们探索使用蛋白质语言模型（Protein Language Model, pLM）进行高亲和力结合剂生成。我们引入 Prot42，一个在海量无标注蛋白质序列上预训练的新型蛋白质语言模型家族。通过受自然语言处理突破性进展启发的先进自回归（autoregressive）纯解码器（decoder-only）架构，Prot42 捕获了深层的进化、结构和功能洞察，极大地扩展了仅基于语言的计算蛋白质设计能力。值得注意的是，我们的模型能够处理多达 8,192 个氨基酸（amino acid）的序列，显著超越了标准限制，使大型蛋白质和复杂多结构域序列的精确建模成为可能。Prot42 在实际应用中展现出强大能力，擅长生成高亲和力蛋白质结合剂和序列特异性 DNA 结合蛋白。我们的创新模型已公开发布，为科学界提供了一个高效精确的计算工具包，用于快速蛋白质工程。访问我们的基础模型：[huggingface.co/inceptionai](https://huggingface.co/inceptionai)。

![参见标题](imgs/img-001-synthetic-insulin.png)

图 1：生成的蛋白质结合剂示例，用于结合人类 InsR - 胰岛素受体蛋白（PDB ID 4zxb），特别是图 (c) 中的 Site 1（PDB ID 4oga），显示出高结合亲和力（binding affinity）；(b) 天然结合剂（Ins - 胰岛素）；(a) 胰岛素受体（目标蛋白）。

## 1 引言

蛋白质结合剂，包括抗体和工程化蛋白质，在从诊断到靶向药物递送的生物技术和治疗应用中发挥着关键作用 [^6] [^28]。生成特定蛋白质结合剂的传统实验方法资源密集且受组合复杂性限制。基于结构的计算方法已成为有前景的替代方案，其中值得注意的进展包括 AlphaProteo [^61] 和 RFdiffusion [^55]，它们在实验成功率上表现优异，与以往方法相比需要筛选的候选序列数量显著减少。尽管有这些进展，当前方法仍存在关键局限性：它们从根本上依赖于目标蛋白质的三维结构和明确的结合位点规范，这对结构数据有限的目标造成了瓶颈。蛋白质语言模型提供了有前景的替代方案，主要在序列层面操作 [^60] [^16] [^41]，利用大规模无标注蛋白质序列数据学习捕获进化关系和结构性质的表示（representation）[^40]。然而，当前的蛋白质语言模型在最大序列长度和生成能力方面面临严重限制。ESM-1b [^41] 和 ProtBert [^16] 等模型展现出强大的编码能力，但缺乏原生的生成功能，且通常将输入限制在约 1,024 个氨基酸。这限制了它们在建模复杂蛋白质和结合界面方面的有效性 [^56]。近期的进展如 Evo-2（一个在 9.3 万亿 DNA 碱基对上训练的生物学基础模型）已将能力扩展到多达一百万个标记的上下文窗口 [^7]，但主要建模 DNA 序列，而非直接处理蛋白质特异性功能，这凸显了对专门的蛋白质层级生成模型的需求。

在本工作中，我们引入 Prot42——一个蛋白质语言模型家族，利用自回归纯解码器架构的生成能力，受到自然语言处理前沿进展（如 LLaMA 模型 [^51]）的启发。我们预训练了两个 Prot42 变体，参数量分别为 5 亿和 11 亿，初始支持最长 1,024 个氨基酸的序列。通过持续预训练（continuous pretraining），我们将其上下文长度（context length）扩展到 8,192 个残基，解锁了捕获复杂长程依赖关系的能力，这对于建模大型蛋白质、多结构域组装体和复杂分子相互作用至关重要。这种增强的表示能力对于生成高亲和力蛋白质结合剂、加速新型生物分子相互作用的发现至关重要。我们详细介绍了模型架构、预训练方法以及上下文长度扩展策略，强调了其对序列建模准确性的影响。此外，我们使用基于困惑度（perplexity, PPL）的评估对 Prot42 进行评估，展示了其在扩展序列上下文中改进的预测性能。为展示其实际应用，我们呈现了 1) 蛋白质结合剂生成，特别关注 2) 序列特异性 DNA 结合蛋白。我们的研究结果表明，Prot42 的先进生成能力重新定义了计算蛋白质设计的前沿，实现了快速、精确和可扩展的蛋白质工程。作为 Prot42 设计能力的初步演示，图 1 展示了一个计算生成的高亲和力结合剂，用于靶向胰岛素受体（InsR）的 $\alpha$ 亚基，并与天然胰岛素结合剂（PDB ID 4oga）进行了比较。

## 2 相关工作

蛋白质语言模型已成为计算生物学中的强大工具，通过直接从广泛的无标注蛋白质序列数据库中学习丰富的表示。这种方法有效地弥合了已知蛋白质序列的大量数量与具有实验验证功能的相对较小子集（$<$ 0.3%）之间的差距 [^60]。蛋白质语言模型捕获了复杂的进化和生化模式，超越了基于物理化学或统计分析的传统特征 [^12] [^14] [^44] [^2] [^62]。因此，它们显著改进了各种任务，包括蛋白质功能注释、结构预测和新序列生成 [^60]。早期的深度学习模型将自然语言处理框架（如 word2vec 和 doc2vec）适配到蛋白质序列，有效地捕获了进化和功能基序 [^31] [^27] [^59] [^3] [^4] [^39]。这些初始模型为在更大数据集上预训练的更深层和更复杂的架构奠定了基础，导致蛋白质表示质量的显著改进。值得注意的早期示例包括 UniRep [^1] 和 ProtXLNet [^17]，它们利用了自回归的下一氨基酸预测策略。

### 蛋白质语言模型

基于 Transformer 的架构标志着重大飞跃。TAPE Transformer [^39]、ProtBert、ProtAlbert、ProtElectra 和 ProtT5 [^16] 等模型采用了掩码语言建模（masked language modeling, MLM）方法，显著推进了蛋白质表示学习。ProtBert 是 ProtTrans 家族的关键模型，采用了适配 BERT 的双向 Transformer 编码器架构，由 30 层和每层 16 个注意力头组成，约有 4.2 亿个参数。ProtBert 在包含约 21 亿蛋白质序列的大规模 BFD 数据集上进行了预训练，显著增强了其表示进化变异的能力。ProtBert 在各种蛋白质预测任务中表现出稳健的性能，尽管略逊于 ESM-1b，平均倒数排名（mean reciprocal rank, MRR）约为 0.23 [^16] [^15] [^56]。ESM-1（进化尺度建模，Evolutionary Scale Modeling）引入了基于 Transformer 的蛋白质语言模型，使用 UniRef50 数据库上的掩码语言建模进行训练，该数据集包含以 50% 序列同一性聚类的 UniProt 序列 [^41]。ESM-1b 是一个突出的变体，采用了由 34 个自注意力层组成的深度 Transformer 架构，约有 6.5 亿个参数，在蛋白质功能和结构预测任务（包括远程同源性检测和突变效应预测）中实现了最先进的性能。当与辅助接触预测任务结合时，ESM-1b 显著达到了约 0.517 的 MRR [^56] [^41] [^40]。ESM-2 在 ESM-1 的基础上扩展，通过增加模型复杂性和改进训练协议，增强了其表示能力。它利用了更大的数据集和更复杂的训练机制，在蛋白质功能注释和结构预测任务上相比以前的版本取得了更优的结果 [^29]。最近引入的 ESM-3 显著扩展了模型参数，并引入了旨在更有效地捕获复杂结构基序和长程依赖关系的先进架构创新。这些改进巩固了其作为最先进的基于 Transformer 的蛋白质语言模型的地位，在结构和功能蛋白质建模任务中提供了增强的能力 [^29]。结构信息，包括多序列比对（multiple sequence alignment, MSA）、三维（3D）结构和表面特征，也已被整合到蛋白质语言模型中，增强了它们的表示学习能力 [^38] [^5] [^48] [^43] [^24] [^19] [^49] [^25]。然而，基于序列的方法仍然占主导地位，因为序列数据的可用性远大于结构数据。CASP [^33]、CAFA [^37]、TAPE [^39]、FLIP [^13]、TDA [^11]、ATOM3D [^52] 和 PEER [^56] 等基准系统地评估了这些模型，一致展示了基于 Transformer 的蛋白质语言模型的优越性。

### 蛋白质结合剂的计算设计

蛋白质结合剂，包括抗体和工程化蛋白质，在从诊断和成像到靶向药物递送的生物技术和治疗应用中发挥着关键作用 [^6] [^28]。传统上，生成高度特异性蛋白质结合剂主要依赖于噬菌体展示和定向进化等实验技术 [^46] [^36]。尽管这些方法有效，但它们资源密集、耗时，且受蛋白质序列固有的组合复杂性限制。

虽然蛋白质结合剂设计的最新进展同时利用了基于结构和基于序列的方法，但每种方法在几个重要方面仍然受到限制。AlphaProteo [^61]、RFDiffusion [^54] 和 MASIF-Seed [^20] 等基于结构的方法严重依赖于广泛的高分辨率结构数据，将其适用性限制在具有明确定义的三维构象的蛋白质目标。例如，AlphaProteo 在不同目标上展示了 9-88% 的实验成功率，显著优于以前的方法。然而，AlphaProteo 需要为每个目标筛选 54-172 个设计，而以前类似的方法需要数千到数十万个设计才能达到可比的结果。类似地，RFdiffusion [^55] 采用在三维结构空间中操作的扩散模型来创建新型蛋白质结合剂，在各种目标上实现了 0-33% 的成功率，同时通常为每个目标筛选 95-15,000 个候选序列。这两种方法都为治疗候选物产生了令人印象深刻的结果，但它们从根本上依赖于目标蛋白质三维结构和明确结合位点规范的可用性。这种结构依赖性和计算密集性在为结构数据有限或没有结构数据的目标快速设计结合剂时造成了瓶颈。

相反，包括 PepMLM [^18]、ProGen2 [^34] 和 moPPIt [^10] 在内的最近基于序列的模型展示了有前景的生成能力，但主要对较短的肽有效，难以推广到更大的、具有治疗相关性的蛋白质结合剂 [^10]。此外，这些方法通常需要辅助的任务特定训练目标或功能基序的手动整理，进一步限制了它们的适用性。虽然 moPPIt 通过其多目标优化方法推进了表位特异性结合，但它对于无序目标仍然缺乏计算验证，并将受益于其预测结合相互作用的实验确认。

尽管有这些进展，该领域仍然存在一个显著的空白，即缺乏将扩展上下文长度能力与真正的生成能力相结合的蛋白质语言模型，特别是用于设计具有复杂结合界面和长程依赖关系的全长蛋白质结合剂。这一空白促使了我们开发 Prot42，它通过其架构和训练方法专门解决了这些局限性。

### 序列特异性 DNA 结合蛋白设计

序列特异性 DNA 结合蛋白是所有生物体中基因表达的关键调控因子。转录因子（transcription factor, TF）代表了这一类的主要例子，结合到特定的 DNA 序列——通常在启动子或增强子区域内——以调控目标基因的转录 [^47]。通过招募或阻断 RNA 聚合酶并与各种辅因子相互作用，转录因子精确协调基因的激活或沉默的时间和位置，从而指导基本的细胞功能并建立细胞身份。许多重要的生物过程，如发育、细胞周期控制和对环境压力的响应，依赖于通常协同作用的 DNA 结合蛋白的复杂网络。这些蛋白质的破坏或突变可能导致异常的基因表达，促进疾病发展，包括由转录因子失调驱动的癌症。此外，其他序列特异性 DNA 结合蛋白，如细菌限制性内切酶（识别和切割外源 DNA 序列）以及 DNA 修复或重组蛋白（靶向特定 DNA 基序），在维持基因组完整性方面发挥着关键作用。总的来说，序列特异性 DNA 结合蛋白解释基因组调控信息，确保精确的基因激活并维持正常的细胞功能 [^47]。鉴于其基本的生物学意义，识别和表征 DNA 结合蛋白的计算方法吸引了广泛的研究兴趣。历史上，传统的机器学习方法采用了氨基酸组成、保守基序和进化谱等特征，建立了基础性洞察。然而，深度学习技术，特别是卷积神经网络（convolutional neural network, CNN）和循环神经网络（recurrent neural network, RNN），它们利用广泛和全面的数据集，显著提高了 DNA 结合残基和基序预测的准确性 [^23] [^26]。将蛋白质语言模型（如 ProtTrans）与多窗口 CNN 架构集成进一步提高了性能，捕获了对 DNA 结合识别至关重要的内在生化性质和序列基序，如 0.89 的显著 ROC 曲线下面积（area under the ROC curve, AUC）所证明 [^30]。此外，通过残基接触图和空间图整合三维结构上下文的基于图的神经网络进一步提升了预测能力。这些方法在 AlphaFold2 等蛋白质结构预测突破的支持下，现在为基因组注释、基因调控网络阐明和靶向基因编辑技术的开发提供了高度准确的计算工具。蛋白质基础模型的进展不仅提高了预测准确性，还为新型 DNA 结合蛋白的生成开辟了变革性的可能性。最近的计算设计方法，以 Glasscock 等人的工作为例 [^21]，利用蛋白质基础模型固有的强大生成能力，设计出通过主沟相互作用识别特定 DNA 序列的新型蛋白质。这些设计的蛋白质表现出精确的目标序列特异性和纳摩尔范围（30–100 nM）的亲和力。通过晶体结构进行的结构验证强调了这些计算模型的高准确性和可靠性。重要的是，这些新生成的蛋白质在大肠杆菌和哺乳动物细胞中均展示了有效的转录活性调控，突显了它们的实际潜力。蛋白质基础模型与计算设计的这种整合显著推进了我们创造易于部署的序列特异性 DNA 结合蛋白的能力，突显了它们在基因调控和基因组编辑应用中的广泛适用性 [^21]。


## 3 方法

利用 Prot42，我们首次展示了一种指令微调方法，能够仅从靶蛋白序列直接生成高亲和力、长序列的蛋白质结合剂（Protein Binder），无需结合结构信息或额外的辅助训练目标。通过采用一种新颖的多模态策略，将 Gene42 的基因组嵌入表示（Genomic Embedding）与 Prot42 的蛋白质嵌入表示（Protein Embedding）相整合，我们进一步扩展了生成序列特异性 DNA 结合蛋白的能力。这种方法消除了对显式结构约束或预定义结合基序（Binding Motif）的依赖，突显了计算模型在不同分子背景下设计功能性蛋白质结合剂的内在能力。

### 3.1 数据准备

UniRef50 包含 6,320 万条氨基酸序列，使用 20 种标准氨基酸的词汇表进行标记化。为了处理任何不常见或模糊的残基（Residue），我们使用 X 标记表示任意氨基酸。每条序列以 1,024 个标记的最大上下文长度进行处理，超过此限制的序列被排除，形成包含 5,710 万条序列的过滤数据集，初始填充密度（Packing Density）为 27%。为了优化数据利用率并提高计算效率，我们采用可变序列长度（Variable Sequence Length, VSL）填充策略，在固定上下文长度内最大化标记占用率。这种方法显著提高了填充密度，将数据集减少到 1,620 万条填充序列，同时达到 96% 的填充效率。这一精炼数据集确保了更高效的计算资源使用，同时保持了序列多样性和完整性。

| 模型 | Prot42-B | Prot42-L | Prot42-L 2K | Prot42-L 4K | Prot42-L 8K |
| --- | --- | --- | --- | --- | --- |
| 参数数量 | 500M | 1.1B | 1.1B | 1.1B | 1.1B |
| 序列长度 | 1024 | 1024 | 2048 | 4096 | 8192 |
| 有效长度 | 983 | 983 | 1331 | 2662 | 5324 |
| 每批次标记数 | 1M | 1M | 1M | 1M | 1M |
| 批次大小 | 1024 | 1024 | 756 | 378 | 189 |
| 基频率 | 10k | 10k | 10k | 10k | 10k |
| 隐藏层维度 | 1,408 | 2,048 | 2,048 | 2,048 | 2,048 |
| 隐藏层数量 | 16 | 24 | 24 | 24 | 24 |
| 注意力头数量 | 16 | 32 | 32 | 32 | 32 |
| Transformer FFN 维度 | 5632 | 5440 | 5440 | 5440 | 5440 |
| 优化器 | AdamW | AdamW | AdamW | AdamW | AdamW |
| Betas | 0.9, 0.95 | 0.9, 0.95 | 0.9, 0.95 | 0.9, 0.95 | 0.9, 0.95 |
| Eps | 1e-8 | 1e-8 | 1e-8 | 1e-8 | 1e-8 |
| 权重衰减 | 0.1 | 0.1 | 0.1 | 0.1 | 0.1 |
| 最大梯度范数 | 1 | 1 | 1 | 1 | 1 |
| 学习率（线性） | 0 到 4.8e-4 | 0 到 4.8e-4 | \- | \- | \- |
| 迭代次数（线性） | 0 到 2000 | 0 到 3950 | \- | \- | \- |
| 学习率（余弦） | 4.8e-4 到 4.8e-5 | 4e-4 到 1e-5 | 4e-4 到 1e-5 | 4e-4 到 1e-5 | 4e-4 到 1e-5 |
| 迭代次数（余弦） | 2000 到 126000 | 3950 到 237000 | 1860 到 3726 | 3726 到 4305 | 4305 到 4472 |

表 1：用于 Prot42 模型预训练（左）和持续预训练（右）的超参数。

### 3.2 模型架构与预训练

Prot42 是一个遵循 LLaMA 架构的自回归（Autoregressive）Transformer 解码器模型 [^51]。我们预训练了两个模型变体，参数量分别为 5 亿（500M）和 11 亿（1.1B），每个模型的最大序列长度（Maximum Sequence Length, MSL）为 1024 个标记。我们将 500M 参数模型称为 Prot42-B（基础版，Base），将 1.1B 参数模型称为 Prot42-L（大型版，Large）。

为了优化训练的超参数选择，我们采用最大更新参数化（Maximal Update Parametrization, $\mu$P）[^58]。我们的超参数调优过程使用一个较小的 8,100 万参数代理模型进行，从中识别出最优参数，随后通过 $\mu$ 迁移 [^58] 转移到 500M 和 1.1B 目标模型。在预训练期间，我们保持每批次标记数恒定为 100 万，应用峰值学习率 4.8e-4，采用 10 倍余弦衰减和初始线性预热调度。我们使用 Cerebras CS-2 进行训练。Cerebras CS-2 系统是一款 AI 加速器，配备 85 万个 AI 优化计算核心、40GB 片上 SRAM、20 PB/s 内存带宽和 220 PB/s 互连带宽 [^8]。表 1 详细展示了我们的模型架构和预训练配置。

#### 用于扩展上下文长度的持续预训练

Prot42-L 模型经过进一步微调以适应扩展的上下文长度，通过逐步增加 MSL 实现。训练初始 MSL 为 1,024 个标记，占总训练步骤的 10%。该阶段之后采用 10 倍余弦衰减调度，期间上下文长度逐步增加到 2,048、4,096 和 8,192 个标记。在这些阶段中，每批次的非填充标记数保持恒定为 100 万个标记。表 2 展示了用于上下文扩展的数据集划分，超参数详情见表 1。

| MSL | 样本数量 | 验证集大小 | 训练集大小 | BS | 步数 | 有效标记数 | 有效 MSL |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1024 | 8,257,804 | 639,244 | 7,618,560 | 4,096 | 1,860 | 1,872,337,306 | 245 |
| 2048 | 1,485,108 | 74,255 | 1,410,853 | 756 | 1,866 | 1,878,127,514 | 1331 |
| 4096 | 230,559 | 11,527 | 219,032 | 378 | 579 | 583,150,797 | 2662 |
| 8192 | 35,161 | 3,516 | 31,645 | 189 | 167 | 168,503,296 | 5324 |

表 2：Prot42 的上下文长度（MSL：最大序列长度）扩展数据集。

#### 使用验证困惑度评估模型

为了在下游任务验证之前评估模型性能，我们采用困惑度（Perplexity, PPL），这是评估自回归语言模型的标准指标。对于标记化的氨基酸序列 $X={x_{0},x_{1},\ldots,x_{n}}$，PPL 定义为指数化的平均负对数似然：$\text{PPL}(X)=\exp{-\frac{1}{t}\sum_{i}\log p_{\theta}(x_{i}|x_{<i})}$，其中 $\log p_{\theta}$ 是第 $i$ 个标记在前置标记 $x_{<i}$ 条件下的对数似然，$t$ 是上下文长度。图 2 显示了不同上下文长度的 Prot42-L 模型在验证数据集上的 PPL。我们将输入序列长度从 1k 变化到 8k，以全面测试模型能力。所有模型在 1024 个标记时最初显示相对较高的困惑度（9-10），在 2048 个标记时有显著改善，降至约 6.5。

![Refer to caption](imgs/img-002-perplexities_python.png)

图 2：不同上下文长度的 Prot42-L 模型在验证数据集上的验证困惑度（PPL）。输入序列长度从 1k 变化到 8k。

我们的基础模型和针对较短上下文微调的模型在各自的最大上下文长度范围内表现出可比的性能模式。8k 上下文模型展示了特别有趣的行为——虽然在中等长度序列（2048-4096 个标记）中显示略高的困惑度，但它能够处理高达 8192 个标记的序列，在最大长度时达到最低困惑度 5.1。这条超过 4096 个标记后下降的困惑度曲线表明，我们的 8k 模型有效利用了扩展的上下文窗口来捕获蛋白质序列中的长程依赖关系。这种能力对于准确建模多结构域蛋白质和蛋白质复合物至关重要，这些蛋白质经常超过典型蛋白质语言模型的标准 1k 或 2k 残基阈值。我们的扩展上下文窗口代表了蛋白质序列建模的重大进步，能够更准确地表示复杂蛋白质和蛋白质-蛋白质相互作用，这对有效的蛋白质结合剂生成至关重要。

#### 嵌入表示评估

蛋白质协调广泛的细胞过程，亚细胞定位（Subcellular Localization）作为功能、相互作用网络和调控机制的关键决定因素。准确预测蛋白质的定位对于阐明其生物学作用以及指导药物发现、合成生物学和功能注释中的应用至关重要。本节评估 Prot42-L 生成的嵌入表示的表征能力，评估其在捕获跨细胞区室的生物学上有意义的蛋白质定位模式方面的有效性。传统的蛋白质预测方法主要依赖于多序列比对（Multiple Sequence Alignment, MSA）来推断功能和结构信息。然而，最近的进展表明，仅使用氨基酸序列训练的蛋白质语言模型（pLM）的基于嵌入表示的预测，在各种预测任务中通常达到或超过最先进的基于 MSA 方法的性能 [^42]。

亚细胞定位数据集包括 PEER 基准数据库和 UniProt 注释的蛋白质，涵盖 10 个亚细胞区室：细胞核、细胞质、线粒体、内质网、高尔基体、溶酶体/液泡、过氧化物酶体、细胞外空间、过氧化物酶体和质膜（更多细节见附录）。每个蛋白质序列表示为大小为 $32\times 2048$ 的高维向量。为确保捕获综合定位特异性上下文的有效全局表示，我们计算了 Prot42-L 模型在整个蛋白质序列中的嵌入表示的标记级平均值。为了直观评估嵌入表示的质量和区室分化，我们应用 t 分布随机邻域嵌入（t-Distributed Stochastic Neighbor Embedding, t-SNE）进行降维，允许基于亚细胞位置对蛋白质组进行清晰可视化（图 3）。t-SNE 图显示了对应于主要细胞区室（如细胞核、线粒体和细胞外区域）的明显聚类，强调了模型基于内在定位特异性特征区分蛋白质的能力。同时，与细胞质和高尔基体相关的蛋白质表现出部分重叠的分布，反映了这些区室之间的动态相互作用和共享的功能角色。观察到的聚类与 [^9] 先前描述的既定细胞拓扑结构密切吻合，证实了模型在捕获亚细胞定位蛋白质表示方面的有效性。

![Refer to caption](imgs/img-003-subcellular-localization-embedding-V1.png)

图 3：Prot42-L 蛋白质嵌入表示在 10 个亚细胞定位区室中的 t-SNE 可视化。蛋白质根据其定位进行聚类，由嵌入表示捕获。

Prot42-L 学习到的嵌入表示不仅根据蛋白质的亚细胞区室对其进行区分，还为下游预测任务提供了通用基础。这些高维表示可以轻松集成到各种神经网络架构中，包括前馈人工神经网络（Artificial Neural Network, ANN）、卷积神经网络（Convolutional Neural Network, CNN），以及利用结构和功能蛋白质特征的更复杂架构。进一步的改进可能包括在任务特定数据集上微调这些广泛训练的蛋白质语言模型，或训练针对蛋白质家族（如抗体）的专用模型，以提高蛋白质注释的准确性和特异性。Prot42-L 通过嵌入表示编码亚细胞定位的能力对蛋白质功能预测、药物靶点识别和合成生物学的下游应用具有重要意义。利用这些学习到的表示，我们的发现突显了 Prot42-L 嵌入表示的质量，为蛋白质定位预测、靶向药物开发、合成生物学以及大规模功能注释计划和下游任务的进步铺平了道路。


### 3.3 蛋白质结合剂生成

蛋白质不是孤立运作的；它们相互作用、结合并形成驱动细胞过程的复杂网络。设计能够特异性结合靶蛋白的蛋白质是分子生物学中的一个基本问题，其应用范围从治疗学到合成生物学。设 $\mathbf{x}=(\mathbf{x}_{1},\mathbf{x}_{2},\dots,\mathbf{x}_{n})\in\mathcal{X}$ 表示靶蛋白的氨基酸序列，其中 $\mathbf{x}_{i}$ 是序列中的第 $i$ 个氨基酸，$\mathbf{y}=(\mathbf{y}_{1},\mathbf{y}_{2},\dots,\mathbf{y}_{m})\in\mathcal{Y}$ 表示与靶蛋白结合的结合蛋白的氨基酸序列。目标是建模条件概率分布 $p(\mathbf{y}|\mathbf{x})$，该分布表示给定靶蛋白序列 $\mathbf{x}$ 时结合蛋白序列 $\mathbf{y}$ 的概率。为实现这一目标，我们使用受机器翻译启发的序列到序列模型，在数据集 $\mathcal{B}=\{(\mathbf{x}_{i},\mathbf{y}_{i})\}$ 上训练，该数据集由从已知蛋白质相互作用中采样的靶标和结合剂序列对组成。每对 $(\mathbf{x},\mathbf{y})\in\mathcal{B}$ 被结构化为 $\mathbf{s}=(\mathbf{x}_{1},\mathbf{x}_{2},\dots,\mathbf{x}_{n},\text{SEP},\mathbf{y}_{1},\mathbf{y}_{2},\dots,\mathbf{y}_{m})$，其中 SEP 是一个特殊的分隔符标记，用于区分靶蛋白和结合蛋白序列。在训练期间，我们优化自回归损失函数：

$$
\mathcal{L}(\boldsymbol{\theta})=-\sum_{i=n+2}^{n+m+1}\log p_{\boldsymbol{\theta}}(\mathbf{s}_{i}|\mathbf{s}_{<i}),
$$

其中 $\boldsymbol{\theta}$ 表示模型参数，求和在靶蛋白和结合蛋白序列的整个序列 $\mathbf{s}$ 上运行。训练后，模型可以为给定的靶蛋白序列生成结合蛋白序列。该过程首先以靶蛋白序列 $\mathbf{x}$ 为条件，然后是分隔符标记 SEP，以及初始甲硫氨酸残基（'M'）来启动生成过程，因为在训练分布中蛋白质序列通常以甲硫氨酸开始。结合蛋白序列自回归生成为：

$$
p(\mathbf{y}|\mathbf{x})=\prod_{i=1}^{m}p(\mathbf{y}_{i}|\mathbf{x},\text{SEP},\mathbf{y}_{<i}),
$$

其中 $\mathbf{y}=(\mathbf{y}_{1},\mathbf{y}_{2},\dots,\mathbf{y}_{m})$ 是正在生成的结合蛋白序列，$\mathbf{y}_{<i}$ 表示先前生成的结合蛋白序列。为确保生成多样化和高质量的结合蛋白，我们使用结合温度缩放（Temperature Scaling）、核采样（Nucleus Sampling, top-$p$）和 top-$k$ 过滤的随机采样方法。采样期间选择第 $i$ 个标记的概率由下式给出：

$$
p_{\text{sample}}(\mathbf{y}_{i}|\mathbf{x},\text{SEP},\mathbf{y}_{<i})\propto\begin{cases}\frac{\exp(z_{i}/T)}{\sum_{j\in V^{\prime}}\exp(z_{j}/T)}&\text{if }i\in V^{\prime}\\
0&\text{otherwise}\end{cases}
$$

其中 $T$ 是控制随机性的温度参数，$z_{i}$ 是标记 $\mathbf{y}_{i}$ 的 logit，$V^{\prime}$ 是由 top-$k$ 和核采样阈值确定的词汇标记子集。这种采样策略有助于平衡探索和质量，产生高质量、多样化的结合蛋白序列。因此，整个蛋白质结合序列生成过程可以表示如下：

$$
\hat{\mathbf{Y}}=M_{p}(\mathbf{X},\text{SEP},\mathbf{M}),
$$

其中 $\hat{\mathbf{Y}}$ 是生成的结合蛋白序列，$\mathbf{X}=(\mathbf{x}_{1},\mathbf{x}_{2},\dots,\mathbf{x}_{n})$ 是输入的靶蛋白序列。该模型确保生成的序列 $\hat{\mathbf{Y}}=(\mathbf{y}_{1},\mathbf{y}_{2},\dots,\mathbf{y}_{m})$ 依赖于靶蛋白序列和先前生成的标记。

图 4 提供了这一过程的示例，展示了生成的结合剂与其靶标之间的结合相互作用。在这种情况下，靶蛋白 $\mathbf{X}$ 对应于 VEGF-A，生成的结合剂 $\hat{\mathbf{Y}}$ 被设计用于 Chain V。模型学习 $p(\mathbf{y}|\mathbf{x})$ 并自回归生成 $\hat{\mathbf{Y}}$，遵循结构化输入 $\mathbf{s}=(\mathbf{x},\text{SEP},\mathbf{y})$。在推理期间，它以 $\mathbf{X}$ 为条件，使用 SEP 和甲硫氨酸（$\mathbf{M}$）初始化解码，并使用 $p_{\text{sample}}(\mathbf{y}_{i}|\mathbf{x},\text{SEP},\mathbf{y}_{<i})$ 采样 $\mathbf{y}_{i}$。图 4 中的结构视图显示 $\hat{\mathbf{Y}}$ 与 $\mathbf{X}$ 结合，解离常数（Dissociation Constant）$K_{d}(\hat{\mathbf{Y}},\mathbf{X})$ 量化了相互作用强度。关于生成过程的更多结果将在第 4.2 节讨论。

![Refer to caption](imgs/img-004-1bj1-2.png)

图 4：蛋白质结合序列生成过程的示例。顶部：靶蛋白血管内皮生长因子 VEGF-A（PDB ID 1bj1）与中和抗体的复合物。底部：我们的 Prot42 模型为 VEGF-A 的 Chain V 生成的结合蛋白（蓝色）的多个视图和表示。模型以靶序列 $\mathbf{X}$（VEGF-A）为条件，然后是 SEP 标记和初始甲硫氨酸残基，使用 $p(\mathbf{y}|\mathbf{x})$ 自回归生成结合序列 $\hat{\mathbf{Y}}$。生成的结合剂展示了 4.2nM 的 $K_{d}$ 值，展示了模型设计具有特定结合特性的蛋白质的能力。

### 3.4 DNA 序列特异性结合剂生成

除了蛋白质-蛋白质相互作用之外，设计能够结合特定 DNA 序列的蛋白质为基因调控和基因组工程开辟了新前沿。给定 DNA-蛋白质序列对数据集 $\mathcal{D}$，我们的目标是生成与靶 DNA 有效相互作用的蛋白质序列 $\hat{X}_{p}$。设 $(X_{d}^{(1)},X_{d}^{(2)},X_{p})\in\mathcal{D}$ 表示一个 DNA-蛋白质对，其中 $X_{d}^{(1)}=(d_{1}^{(1)},d_{2}^{(1)},\dots,d_{n}^{(1)})$ 和 $X_{d}^{(2)}=(d_{1}^{(2)},d_{2}^{(2)},\dots,d_{n}^{(2)})$ 是两条 DNA 序列，每条长度为 $n$，属于预定义的词汇表 $\mathcal{V}_{d}$，$X_{p}=(p_{1},p_{2},\dots,p_{m})$ 是一个由 $m$ 个氨基酸标记组成的序列，表示蛋白质。基因组基础模型（Genomic Foundation Model, GFM）$M_{d}$ 将两条 DNA 序列 $X_{d}^{(1)}$ 和 $X_{d}^{(2)}$ 编码为潜在嵌入表示序列 $\mathbf{H}_{d}^{(1)}=(h_{1}^{(1)},h_{2}^{(1)},\dots,h_{n}^{(1)})$ 和 $\mathbf{H}_{d}^{(2)}=(h_{1}^{(2)},h_{2}^{(2)},\dots,h_{n}^{(2)})$，其中每个 $h_{t}^{(i)}\in\mathbb{R}^{1408}$ 表示 DNA 序列 $X_{d}^{(i)}$ 的基因组模型的隐藏状态（Hidden State）。

蛋白质模型 $M_{p}$ 将 $X_{p}$ 编码为隐藏表示序列 $\mathbf{E}_{p}=(e_{1},e_{2},\dots,e_{m})$，其中每个 $e_{i}\in\mathbb{R}^{2048}$ 捕获蛋白质的结构和功能特性。

为了将 DNA 上下文整合到蛋白质序列生成中，来自两条序列的 DNA 嵌入表示使用可学习的变换投影到蛋白质模型的隐藏维度：

$$
\mathbf{H}_{d}^{(1)^{\prime}}=\theta_{d_{1}}\mathbf{H}_{d}^{(1)},\quad\mathbf{H}_{d}^{(2)^{\prime}}=\theta_{d_{2}}\mathbf{H}_{d}^{(2)},
$$

其中 $\theta_{d_{1}}\in\mathbb{R}^{1408\times 2048}$ 和 $\theta_{d_{2}}\in\mathbb{R}^{1408\times 2048}$。这些转换后的 DNA 嵌入表示使用交叉注意力（Cross-Attention）机制整合到蛋白质表示中。注意力分数计算为 $A=\text{Softmax}\left(\frac{QK^{\top}}{\sqrt{2048}}\right)$，其中查询、键和值投影定义为：

$$
Q=\theta_{q}\left(\mathbf{H}_{d}^{(1)}\oplus\mathbf{H}_{d}^{(2)}\right),\quad K=\theta_{k}\mathbf{E}_{p},\quad V=\theta_{v}\mathbf{E}_{p},
$$

其中可学习权重矩阵 $\theta_{q},\theta_{k},\theta_{v}\in\mathbb{R}^{2048\times 2048}$。得到的 DNA 条件蛋白质表示由 $\mathbf{C}_{p}=AV$ 给出，它与原始蛋白质嵌入表示组合为 $\mathbf{E}_{p}^{\prime}=\mathbf{E}_{p}+\mathbf{C}_{p}$。这些转换后的表示 $\mathbf{E}_{p}^{\prime}$ 然后传递到蛋白质解码器层。

蛋白质序列的生成遵循自回归过程，其中每个标记 $\hat{p}_{t}$ 基于先前生成的标记和 DNA 信息特征进行预测。蛋白质词汇表 $\mathcal{V}_{p}$ 上的概率分布由 $p_{t}=\text{Softmax}(\theta_{h}e_{t}^{\prime}+\theta_{c}C_{t})$ 给出，其中 $\theta_{h},\theta_{c}$ 是可学习参数，下一个蛋白质标记被选择为 $\hat{p}_{t}=\arg\max_{j}(p_{t,j})$。该过程持续进行，直到到达终止标记。因此，整个 DNA 到蛋白质序列生成过程可以表示为：

$$
\hat{X}_{p}=M_{p}(\mathbf{H}_{d}^{(1)^{\prime}},\mathbf{H}_{d}^{(2)^{\prime}})
$$

在推理期间，DNA 嵌入表示 $\mathbf{H}_{d}^{(1)}$ 和 $\mathbf{H}_{d}^{(2)}$ 传递给 $M_{p}$，其中蛋白质序列的生成以固定标记"M"开始，如前所述。通过固定"M"标记，模型可以专注于生成蛋白质序列的其余部分，同时保持 DNA 上下文。图 5 展示了一个示例，其中设计的蛋白质与 DNA 链 $X_{d}^{(1)}=(\text{ACCTGACGCGA})$ 和 $X_{d}^{(2)}=(\text{TTCGCGTCAGG})$ 相互作用。模型利用 DNA 信息表示 $\mathbf{H}_{d}^{(1)^{\prime}}$ 和 $\mathbf{H}_{d}^{(2)^{\prime}}$ 生成蛋白质序列 $\hat{X}_{p}$，强化序列特异性相互作用。将此生成的结合剂与参考 DNA 结合蛋白（PDB ID: 8TAC）进行比较。

![Refer to caption](imgs/img-005-DNA-Binder8TAC.png)

图 5：针对特定 DNA 链 C（ACCTGACGCGA）和 D（TTCGCGTCAGG）的生成结合剂示例，与设计的 DNA 结合蛋白（PDB ID 8TAC）的比较。


[^2]: Stephen F. et al. Altschul. Gapped blast and psi-blast: a new generation of protein database search programs. *Nucleic Acids Research*, 25:3389–3402, 1997.

[^3]: Ehsaneddin Asgari and Mohammad R.K. Mofrad. Continuous distributed representation of biological sequences for deep proteomics and genomics. *PLoS One*, 10:e0141287, 2015.

[^4]: Tristan Bepler and Bonnie Berger. Learning protein sequence embeddings using information from structure. *ICLR*, 2019.

[^5]: Surojit Biswas, Grigory Khimulya, Ethan C. Alley, Kevin M. Esvelt, and George M. Church. Low-n protein engineering with data-efficient deep learning. *Nature Methods*, 18:389–396, 2021.

[^6]: Andrew R.M. Bradbury, Sachdev Sidhu, Stefan Dübel, and John McCafferty. Beyond natural antibodies: the power of in vitro display technologies. *Nature Biotechnology*, 29:245–254, 2011.

[^7]: Garyk Brixi, Matthew G. Durrant, Jerome Ku, Michael Poli, Greg Brockman, Daniel Chang, Gabriel A. Gonzalez, Samuel H. King, David B. Li, Aditi T. Merchant, Mohsen Naghipourfar, Eric Nguyen, Chiara Ricci-Tam, David W. Romero, Gwanggyu Sun, Ali Taghibakshi, Anton Vorontsov, Brandon Yang, Myra Deng, Liv Gorton, Nam Nguyen, Nicholas K. Wang, Etowah Adams, Stephen A. Baccus, Steven Dillmann, Stefano Ermon, Daniel Guo, Rajesh Ilango, Ken Janik, Amy X. Lu, Reshma Mehta, Mohammad R.K. Mofrad, Madelena Y. Ng, Jaspreet Pannu, Christopher Ré, Jonathan C. Schmok, John St. John, Jeremy Sullivan, Kevin Zhu, Greg Zynda, Daniel Balsam, Patrick Collison, Anthony B. Costa, Tina Hernandez-Boussard, Eric Ho, Ming-Yu Liu, Thomas McGrath, Kimberly Powell, Dave P. Burke, Hani Goodarzi, Patrick D. Hsu, and Brian L. Hie. Genome modeling and design across all domains of life with evo 2. *bioRxiv*, 2024. doi: 10.1101/2025.02.18.638918. URL [https://doi.org/10.1101/2025.02.18.638918](https://doi.org/10.1101/2025.02.18.638918).

[^8]: Inc. Cerebras Systems. Cerebras systems: Achieving industry best ai performance through a systems approach, 2021. URL [https://cerebras.net/wp-content/uploads/2021/04/Cerebras-CS-2-Whitepaper.pdf](https://cerebras.net/wp-content/uploads/2021/04/Cerebras-CS-2-Whitepaper.pdf).

[^9]: Cho-Yi Chen, Andy Ho, Hsin-Yuan Huang, Hsueh-Fen Juan, and Hsuan-Cheng Huang. Dissecting the human protein-protein interaction network via phylogenetic decomposition. *Sci. Rep.*, 4, 11 2014. doi: 10.1038/srep07153.

[^10]: Ting-Fang Chen, David Juergens, Callum Morrison, et al. moppit: multi-objective protein-protein interaction transformer for sequence-based binder design. *bioRxiv*, 2024.

[^11]: Xiangxiang et al. Chen. Tda: A comprehensive benchmark for drug discovery using protein representation learning. *arXiv preprint arXiv:2201.07346*, 2022.

[^12]: Kuo-Chen Chou. Prediction of protein cellular attributes using pseudo-amino acid composition. *Proteins: Structure, Function, and Genetics*, 43:246–255, 2001.

[^13]: Christian et al. Dallago. Flip: Benchmark tasks in fitness landscape inference for proteins. *bioRxiv*, 2021.

[^14]: Inna Dubchak, Ilya Muchnik, Stephen R. Holbrook, and Sung-Hou Kim. Prediction of protein folding class using global description of amino acid sequence. *Proceedings of the National Academy of Sciences*, 92:8700–8704, 1995.

[^15]: Andrea Agostino Edera, Stefano Ferretti, and Claudio Cava. Enhanced identification of membrane transport proteins: a hybrid approach combining protbert-bfd and convolutional neural networks. *BMC Bioinformatics*, 23:1–15, 2022.

[^16]: Ahmed Elnaggar, Michael Heinzinger, and et al. Prottrans: Toward understanding the language of life through self-supervised learning. *IEEE Transactions on Pattern Analysis and Machine Intelligence*, 44(10):7112–7127, 2021.

[^17]: Ahmed et al. Elnaggar. Prottrans: Towards cracking the language of life’s code through self-supervised learning. *IEEE Transactions on Pattern Analysis and Machine Intelligence*, 2021.

[^18]: Noelia Ferruz, Stefan Schmidt, and Birte Höcker. Protgpt2 is a deep unsupervised language model for protein design. *Nature Communications*, 13(1):4348, 2022.

[^19]: Pablo et al. Gainza. Deciphering interaction fingerprints from protein molecular surfaces using geometric deep learning. *Nature Methods*, 17:184–192, 2020.

[^20]: Pau Gainza, Freyr Sverrisson, Federico Monti, et al. Deciphering interaction fingerprints from protein molecular surfaces using geometric deep learning. *Nature Methods*, 17(2):184–192, 2020.

[^21]: Cameron J. Glasscock, Robert Pecoraro, Ryan McHugh, Lindsey A. Doyle, Wei Chen, Olivier Boivin, Beau Lonnquist, Emily Na, Yuliya Politanska, Hugh K. Haddox, David Cox, Christoffer Norn, Brian Coventry, Inna Goreshnik, Dionne Vafeados, Gyu Rie Lee, Raluca Gordan, Barry L. Stoddard, Frank DiMaio, and David Baker. Computational design of sequence-specific dna-binding proteins. *bioRxiv*, 2024a. doi: 10.1101/2024.01.12.575617. URL [https://doi.org/10.1101/2024.01.12.575617](https://doi.org/10.1101/2024.01.12.575617).

[^22]: Cameron J. Glasscock, Robert Pecoraro, Ryan McHugh, Lindsey A. Doyle, Wei Chen, Olivier Boivin, Beau Lonnquist, Emily Na, Yuliya Politanska, Hugh K. Haddox, David Cox, Christoffer Norn, Brian Coventry, Inna Goreshnik, Dionne Vafeados, Gyu Rie Lee, Raluca Gordan, Barry L. Stoddard, Frank DiMaio, and David Baker. Computational design of sequence-specific dna-binding proteins. *bioRxiv*, 2024b. doi: 10.1101/2024.01.12.575617. URL [https://doi.org/10.1101/2024.01.12.575617](https://doi.org/10.1101/2024.01.12.575617).

[^23]: IEEE. Recent computational advancements in predicting dna-binding proteins. In *IEEE International Conference on Bioinformatics and Biomedicine (BIBM)*, 2024. doi: 10.1109/BIBM62325.2024.10821747. URL [https://doi.org/10.1109/BIBM62325.2024.10821747](https://doi.org/10.1109/BIBM62325.2024.10821747).

[^24]: John et al. Jumper. Highly accurate protein structure prediction with alphafold. *Nature*, 596:583–589, 2021.

[^25]: Thomas Kipf, Ethan Fetaya, Kuan-Chieh Wang, Max Welling, and Richard Zemel. Contrastive learning of structured world models. *arXiv preprint arXiv:1911.12247*, 2020.

[^26]: Gaurav Kumar, Reshmi Mishra, Zhaolei Li, and Dong Xu. Enhanced prediction of dna and rna binding proteins using multi-class deep learning. *Nucleic Acids Research*, 52(2):982–995, 2024. doi: 10.1093/nar/gkad1131. URL [https://doi.org/10.1093/nar/gkad1131](https://doi.org/10.1093/nar/gkad1131).

[^27]: Quoc Le and Tomas Mikolov. Distributed representations of sentences and documents. In *Proceedings of the 31st International Conference on Machine Learning*, pages 1188–1196, 2014.

[^28]: Benjamin Leader, Quentin J. Baca, and David E. Golan. Protein therapeutics: a summary and pharmacological classification. *Nature Reviews Drug Discovery*, 7:21–39, 2008.

[^29]: Zeming Lin, Halil Akin, Roshan Rao, Brian Hie, Zhongkai Zhu, Wenting Lu, Allan dos Santos Costa, Maryam Fazel-Zarandi, Tom Sercu, Salvatore Candido, and Alexander Rives. Evolutionary-scale prediction of atomic-level protein structure with a language model. *Science*, 379(6637):1123–1130, 2023. doi: 10.1126/science.ade2574. URL [https://doi.org/10.1126/science.ade2574](https://doi.org/10.1126/science.ade2574).

[^30]: Yu-Chen Liu, Yi-Jing Lin, Yan-Yun Chang, Cheng-Che Chuang, and Yu-Yen Ou. Deciphering the language of protein-dna interactions: A deep learning approach combining contextual embeddings and multi-scale sequence modeling. *Journal of Molecular Biology*, 436(22):168769, 2024. doi: 10.1016/j.jmb.2024.168769. URL [https://doi.org/10.1016/j.jmb.2024.168769](https://doi.org/10.1016/j.jmb.2024.168769).

[^31]: Tomas Mikolov, Kai Chen, Greg Corrado, and Jeffrey Dean. Efficient estimation of word representations in vector space. *arXiv preprint arXiv:1301.3781*, 2013.

[^32]: Raktim Mitra, Jinsen Li, Jared M Sagendorf, Yibei Jiang, Tsu-Pei Chiu, and Remo Rohs. Deeppbs: Geometric deep learning for interpretable prediction of protein–dna binding specificity. *bioRxiv*, pages 2023–12, 2023.

[^33]: John Moult. A decade of casp: progress, bottlenecks and prognosis in protein structure prediction. *Current Opinion in Structural Biology*, 15:285–289, 2005.

[^34]: Erik Nijkamp, Jeffrey A Ruffolo, Eli N Weinstein, Nikhil Naik, and Ali Madani. Progen2: Exploring the boundaries of protein language models. *arXiv preprint arXiv:2306.13536*, 2023.

[^35]: Tomás Norambuena and Francisco Melo. The protein-dna interface database. *BMC bioinformatics*, 11:1–12, 2010.

[^36]: Michael S. Packer and David R. Liu. Methods for the directed evolution of proteins. *Nature Reviews Genetics*, 16:379–394, 2015.

[^37]: Predrag et al. Radivojac. A large-scale evaluation of computational protein function prediction. *Nature Methods*, 10:221–227, 2013.

[^38]: Roshan Rao, Jason Liu, Robert Verkuil, Joshua Meier, John F. Canny, Pieter Abbeel, Tom Sercu, and Alexander Rives. Msa transformer. *Proceedings of the 38th International Conference on Machine Learning (ICML)*, 2021a.

[^39]: Roshan et al. Rao. Evaluating protein transfer learning with tape. *Advances in Neural Information Processing Systems*, 2019.

[^40]: Roshan M Rao, Joshua Meier, Tom Sercu, Sergey Ovchinnikov, and Alexander Rives. Transformer protein language models are unsupervised structure learners. *bioRxiv*, pages 2020–12, 2021b.

[^41]: Alexander Rives, Joshua Meier, Tom Sercu, and et al. Biological structure and function emerge from scaling unsupervised learning to 250 million protein sequences. *Proceedings of the National Academy of Sciences*, 118(15):e2016239118, 2021.

[^42]: Richard Schmirler, Michael Heinzinger, and Burkhard Rost. Fine-tuning protein language models boosts predictions across diverse tasks. *Nature Communications*, 15:7407, 2024. doi: 10.1038/s41467-024-51844-2.

[^43]: Andrew W. et al. Senior. Improved protein structure prediction using potentials from deep learning. *Nature*, 577:706–710, 2020.

[^44]: Hong-Bin Shen and Kuo-Chen Chou. Signal-3l: A 3-layer approach for predicting signal peptides. *Biochemical and Biophysical Research Communications*, 363:297–303, 2007.

[^45]: Aahan Singh, Engin Tekin, Maryam Nadeem, Nancy A. ElNaker, Mohammad Amaan Sayeed, Natalia Vassilieva, and Boulbaba Ben Amor. Chem42: a family of chemical language models for target-aware ligand generation. *arXiv preprint arXiv:XXXX.XXXXX*, 2025.

[^46]: George P. Smith. Filamentous fusion phage: novel expression vectors that display cloned antigens on the virion surface. *Science*, 228:1315–1317, 1985.

[^47]: Spandidos Publications. Transcription factors and gene regulation. [https://www.spandidos-publications.com/](https://www.spandidos-publications.com/), 2024. Accessed: 4 March 2025.

[^48]: Pascal Sturmfels, Jesse Vig, Ali Madani, Nazneen Fatema Rajani, and Jennifer Listgarten. Profile prediction: An alignment-based pre-training task for protein sequence models. *bioRxiv*, 2020.

[^49]: Freyr Sverrisson, Jean Feydy, Bruno E. Correia, and Michael M. Bronstein. Fast end-to-end learning on protein surfaces. *Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR)*, pages 15272–15281, 2021.

[^50]: Damian Szklarczyk, Annika L Gable, Katerina C Nastou, David Lyon, Rebecca Kirsch, Sampo Pyysalo, Nadezhda T Doncheva, Marc Legeay, Tao Fang, Peer Bork, et al. The string database in 2021: customizable protein–protein networks, and functional characterization of user-uploaded gene/measurement sets. *Nucleic acids research*, 49(D1):D605–D612, 2021.

[^51]: Hugo Touvron, Louis Martin, Kevin Stone, Peter Albert, Amjad Almahairi, Yasmine Babaei, Nikolay Bashlykov, Soumya Batra, Prajjwal Bhargava, Shruti Bhosale, et al. Llama 2: Open foundation and fine-tuned chat models. *arXiv preprint arXiv:2307.09288*, 2023.

[^52]: Raphael J. L. et al. Townshend. Atom3d: Tasks on molecules in three dimensions. *NeurIPS 2020 Workshop on Machine Learning for Structural Biology*, 2021.

[^53]: Bonvin AM. Vangone A. Contacts-based prediction of binding affinity in protein-protein complexes. *Elife. 2015 Jul 20;4:e07454. doi: 10.7554/eLife.07454.*, 2015.

[^54]: James L Watson, David Juergens, Nathaniel R Bennett, et al. De novo design of protein interactions with learned surface fingerprints. *Nature*, 614(7948):540–547, 2023a.

[^55]: Joseph L Watson, David Juergens, Nathaniel R Bennett, Brian L Trippe, Jason Yim, Helen E Eisenach, Woody Ahern, Andrew J Borst, Robert J Ragotte, Lukas F Milles, et al. De novo design of protein structure and function with rfdiffusion. *Nature*, 620(7976):1089–1100, 2023b.

[^56]: Minghao Xu and et al. Peer: A comprehensive and multi-task benchmark for protein sequence understanding. *arXiv preprint arXiv:2206.02096*, 2022.

[^57]: Minghao Xu, Zuobai Zhang, Jiarui Lu, Zhaocheng Zhu, Yangtian Zhang, Chang Ma, Runcheng Liu, and Jian Tang. Peer: A comprehensive and multi-task benchmark for protein sequence understanding. *arXiv preprint arXiv:2302.13968*, 2023. URL [https://arxiv.org/abs/2302.13968](https://arxiv.org/abs/2302.13968).

[^58]: Greg Yang, Edward J. Hu, Igor Babuschkin, Szymon Sidor, David Farhi, Jakub Pachocki, Xiaodong Liu, Weizhu Chen, and Jianfeng Gao. Tensor programs v: Tuning large neural networks via zero-shot hyperparameter transfer. In *NeurIPS 2021*, March 2022a. URL [https://www.microsoft.com/en-us/research/publication/tuning-large-neural-networks-via-zero-shot-hyperparameter-transfer/](https://www.microsoft.com/en-us/research/publication/tuning-large-neural-networks-via-zero-shot-hyperparameter-transfer/).

[^59]: Kevin K. et al. Yang. Learned protein embeddings for machine learning. *Bioinformatics*, 2018.

[^60]: Kun Yang, Zeming Wu, Justin Bedo, and Ying Yu. Evaluating the advancements in protein language models for encoding strategies in protein function prediction: a comprehensive review. *Briefings in Bioinformatics*, 23(6):bbac342, 2022b.

[^61]: Vinicius Zambaldi, David La, Alexander E Chu, Harshnira Patani, Amy E Danson, Tristan OC Kwan, Thomas Frerix, Rosalia G Schneider, David Saxton, Ashok Thillaisundaram, et al. De novo design of high-affinity protein binders with alphaproteo. *arXiv preprint arXiv:2409.08022*, 2024.

[^62]: Quan et al. Zou. Prediction of protein structural classes based on pseudo amino acid composition: a critical assessment. *Journal of Theoretical Biology*, 273:1–8, 2011.