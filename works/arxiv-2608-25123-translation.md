---
title: "SelfGraphRAG: 用合成问答生成弥合基于图的 RAG 中的监督空白"
sourceTitle: "SelfGraphRAG: Bridging the Supervision Gap in Graph-Based RAG with Synthetic QA Generation"
sourceUrl: "https://arxiv.org/abs/2608.25123"
author: "Ben Lagnese, Manas Gaur"
publishDate: "2026-08-25"
translatedDate: "2026-08-28"
pipelineRunId: "20260828-180749"
pipelineSource: "translate/20260828-180749/works-ready/arxiv-2608-25123-translation.md"
translator: "Claude (baoyu-translate)"
type: "学术论文"
tags:
  - "RAG"
  - "知识图谱"
  - "图检索"
  - "合成数据"
  - "多跳推理"
language: "zh-CN"
sourceLanguage: "en"
---

# SelfGraphRAG: 用合成问答生成弥合基于图的 RAG 中的监督空白

Ben Lagnese    Manas Gaur  
单位：马里兰大学巴尔的摩县分校（UMBC），巴尔的摩，马里兰州，美国

[https://kai2.umbc.edu/](https://kai2.umbc.edu/)  
邮箱：[{blagnese, mgaur}@umbc.edu](mailto:{blagnese,%20mgaur}@umbc.edu)

###### 摘要

检索增强生成（RAG，Retrieval-Augmented Generation）通过整合外部知识来增强大语言模型，无需重新训练，但现有方法未能充分利用知识图谱中的关系结构。虽然基于图的 RAG 能够捕获实体关系，但其有效性受到限制，因为监督式图检索（Graph Retrieval）需要标注数据，而这类数据往往缺失。本文研究从图本身衍生的合成监督（Synthetic Supervision）能否实现查询条件检索（Query-conditioned Retrieval）子图的有效学习。我们提出 SelfGraphRAG 框架，该框架从知识图谱结构生成问答对，为图检索模型提供训练信号。我们假设多跳问题（Multi-hop Question）和基于邻域的合成查询包含足够的关系约束，能够近似真实任务分布。在多跳和分类基准测试上的实证结果表明，使用这种合成监督训练的模型在检索精确率（Precision）和推理性能上优于基于嵌入的基线（Embedding-based Retrieval）方法。这些发现表明，图结构化数据可以作为自包含的监督来源，实现无需人工标注的结构化检索的可扩展学习。

## 1 引言

大语言模型（LLM，Large Language Model）在语言理解和生成方面展现了卓越的能力，但它们仍然受到参数化知识（Parameterized Knowledge）的根本限制：无法高效整合新信息，容易产生幻觉（Hallucination），并且具有固定上下文窗口（Fixed Context Window），无法容纳大型私有语料库（Private Corpus）[^10]。检索增强生成（RAG）通过索引外部知识库并在推理时提供相关上下文来解决这些局限性，从而提高准确性和透明度 [^10] [^4]。然而，标准 RAG 在扁平的文档块（Chunk）上运行。这种表示方式不适合需要跨实体关系推理的问题，而这些问题正是在复杂的知识密集型领域中出现的查询类型。一个自然的解决方案是在索引（Indexing）期间从语料库中提取知识图谱（Knowledge Graph），使实体关系可以被显式检索 [^2] [^4]。实体级检索（Entity-level Retrieval）策略检索主题节点的局部邻域（Neighborhood）并将周围的边作为上下文传递，而语料库级检索（Corpus-level Retrieval）策略则对图进行分区，形成社区，用 LLM 摘要每个社区，并产生全局答案。然而，这两种方法都存在局限性：实体级检索依赖于固定跳数的嵌入相似性，存在冗余和多跳覆盖不完整的风险；语料库级摘要牺牲了单个三元组（Triple）的粒度，降低了答案精确率。

图检索模型能够学习评分并从知识图谱中提取与任务相关的子图（Subgraph），可以克服这些局限性，但它们引入了一个新要求：需要一个针对目标图标注的问答数据集来进行监督训练（Supervised Training）[^8] [^11]。当 LLM 从私有文档构建图时，不存在这样的标注数据（Labeled Data）。这在图检索模型的表达能力与其在知识图谱增强 RAG 流水线中的实际适用性之间形成了根本性的差距。

我们提出 SelfGraphRAG 流水线，通过合成数据生成（Synthetic Data Generation）来填补这一空白。给定一个自动提取的知识图谱，SelfGraphRAG 提示 LLM 构建两种互补类型的问答对：需要跨非相邻节点推理的多跳问题，以及需要整合节点直接邻域证据的节点摘要问题（Node-summarization Question），从而产生一个标注训练集。然后，我们在这个合成语料库上训练图检索模型并将其用于推理，替代标准图 RAG 方法中使用的基于嵌入的相似性检索。SelfGraphRAG 的贡献有三方面。首先，我们证明从提取的知识图谱生成的合成问答产生的训练信号足以在多跳和分类基准测试上优于标准 RAG 和 LightRAG。其次，我们表明推理时的性能提升是通过紧凑的、可本地运行的模型栈实现的，无需依赖专有 API。第三，我们提供了一个可重用的流水线，可应用于任何具有无标注文档语料库（Unlabeled Corpus）且标注成本过高的领域。

## 2 相关工作

### 2.1 检索增强生成

检索增强生成（RAG）通过从索引的外部语料库中检索相关段落，并在推理时将它们作为上下文前置，来增强 LLM 的输出 [^10]。这种方法直接缓解了参数化 LLM 的关键失效模式，包括幻觉、过时的知识以及无法容纳私有语料库，而无需昂贵的重新训练 [^10] [^4] [^20]。

标准 RAG 系统分三个阶段运行：将分块文档离线索引到向量存储中，通过嵌入相似性在查询时检索相关块，以及上下文条件生成 [^15]。虽然对于表面层次的事实召回有效，但扁平块检索无法支持跨实体关系的推理或全语料库的综合，因为实体间的依赖关系被碎片化到独立索引的块中 [^4] [^2] [^18] [^6] [^14]。SelfGraphRAG 直接解决了这一局限性：通过用在合成生成监督上训练的图检索模型替换块级检索，它保留了核心 RAG 架构，同时实现了扁平检索系统根本无法支持的多跳关系推理（Multi-hop Reasoning），这是对 ISEEQ [^3] 的自然扩展。

### 2.2 知识图谱提取与基于图的 RAG

为了解决标准 RAG 的关系局限性，一系列方法在索引期间从文档语料库构建知识图谱，并使用图结构来指导检索 [^2] [^4]。GraphRAG 支持实体级检索（检索主题节点的局部邻域）和通过社区检测（Community Detection）及基于 LLM 的每个社区摘要的语料库级检索，实现对大型语料库的全局理解。LightRAG [^4] 通过双级检索简化了这一流水线，但同样依赖于嵌入相似性进行实体匹配。这两个系统都继承了一个根本性的局限：基于嵌入的检索基于与查询的表面语义相似性分配相关性，这对于多跳问题失效，因为相关节点可能在语义上与查询字符串相距甚远 [^11]。SelfGraphRAG 直接建立在 GraphRAG 的 Doc2Graph 阶段之上，完全重用其实体和关系提取流水线。然后，它与 GraphRAG 和 LightRAG 分道扬镳，用监督式图检索模型替换基于嵌入相似性的检索，精确针对摘要和基于嵌入的方法都无法解决的多跳失效模式。

一条互补的研究路线提出在检索到的文本层次结构上进行递归的生成式摘要（Abstractive Summarization）。RAPTOR [^13] 构建了一棵逐步抽象摘要的树，并在多个粒度级别进行检索，改善了语料库级问题的覆盖范围。与社区摘要不同，RAPTOR 在叶节点保留原始段落文本，部分缓解了粒度损失。然而，无论是 RAPTOR 还是基于摘要的 GraphRAG 方法都没有学习根据问题结构进行检索；无论查询的复杂性如何，它们的检索质量都受到嵌入相似性的限制。SelfGraphRAG 遵循 RAPTOR 的动机方向，在支持广泛查询覆盖的同时保留细粒度证据，但通过训练的图检索而非层次化摘要来实现这一点，避免了任何生成式步骤带来的信息损失。

HippoRAG [^5] 采用了一种结构驱动的替代方案，将图检索建模为提取的知识图谱上的个性化 PageRank（Personalized PageRank），模拟联想记忆召回，无需任何训练。虽然无需训练，但 HippoRAG 的检索质量直接受到提取图结构质量的限制，无法通过标注监督或任务特定的微调来改进。SelfGraphRAG 改进了 HippoRAG 的核心直觉，即图遍历应驱动检索，但用学习到的评分函数替换了固定的 PageRank 启发式。这使 SelfGraphRAG 能够根据问题类型（多跳推理与邻域摘要）调整检索行为，而无需训练的遍历策略无法做到这一点。

### 2.3 图检索模型

图检索模型学习从知识图谱中识别与问题相关的子图，用训练的评分替换启发式遍历 [^8] [^11]。G-Retriever [^8] 结合了图 Transformer（Graph Transformer）和冻结的 LLM（Frozen Model），在图问答数据集上进行端到端训练（End-to-end Training）以评分并检索与问题相关的子图；它是 SelfGraphRAG 中采用的 GraphLM 主干。SelfGraphRAG 直接建立在 G-Retriever 之上，保留其架构，同时解决其应用的核心障碍：私有提取知识图谱缺乏标注问答数据。SelfGraphRAG 不需要手工标注的数据，而是从提取的图本身生成 G-Retriever 所需的训练集，使该模型可应用于任何无标注语料库，无需额外的标注工作。

SubgraphRAG [^11] 通过轻量级的基于 MLP 的三元组评分器和并行三元组评分机制扩展了图检索范式，实现高效、灵活的子图检索，但它需要标注的问答对和主题实体标注（Topic Entity）来初始化检索。GNN-RAG [^12] 训练 GNN（图神经网络，Graph Neural Network）来评分候选答案（Answer Candidate）节点，并提取最短路径推理链供 LLM 使用，在 WebQSP 和 CWQ 上达到最先进的（State-of-the-art）性能；它同样需要预先指定的问题实体和与目标图关联的标注问答数据。SelfGraphRAG 遵循 SubgraphRAG 和 GNN-RAG 的方向，学习检索结构上有意义的子图而不是依赖嵌入相似性，但消除了它们共同的外部监督依赖。SelfGraphRAG 的 SynthGen 阶段生成的合成问答对提供了 SubgraphRAG 和 GNN-RAG 假定已有的标注信号，将监督式图检索的适用性扩展到无标注、自构建的图设置 [^19]。

所有图检索模型共同的关键障碍是需要与目标知识图谱对齐的标注问答数据集 [^3]。当图是通过从私有文档自动提取构建的（如 GraphRAG 和 LightRAG 中），不存在这样的数据集。SynthKG [^1] 独立提出了用于训练图提取器（而非图检索器）的互补任务的合成数据生成，证明 LLM 生成的监督在结构化提取任务上可以匹配或超过人工标注的质量。SelfGraphRAG 将相同的自监督（Self-supervised）理念应用于检索阶段，将 SynthKG 视为合成图衍生数据可以替代人工标注的概念验证，并将其扩展到为下游图检索模型而非图构建产生训练信号。

## 3 SelfGraphRAG

![参见图注](imgs/img-001-selfgraphrag_diagram2.png)

图 1：SelfGraphRAG 流程。索引通过知识图谱摘要镜像 GraphRAG。然后 SynthGen 生成问答数据集来训练图检索模型，该模型在推理时从图中检索信息。

任务定义：我们考虑在私有、无标注文档语料库上的开放域问答任务。这一设置是驱动 SelfGraphRAG 的部署场景：一个组织持有一组内部文档（临床笔记、技术报告或类似文档），希望有一个系统能够针对该语料库回答自然语言问题，但没有与之关联的预先存在的问答对，也没有实际方法以训练监督检索器所需的规模手工生成它们。

形式化地，记 $\mathcal{D}=\{D_{1},D_{2},\dots,D_{d}\}$ 为包含 $d$ 个文本文档的集合。给定自然语言查询 $q$，目标是生成一个基于 $\mathcal{D}$ 的自然语言答案 $a$，意味着 $a$ 的内容应该可追溯到 $\mathcal{D}$ 中某处陈述的事实，而不是从回答模型自身的参数化知识中提取。我们假设 $\mathcal{D}$ 是无标注的：在索引之前，假定不存在针对 $\mathcal{D}$ 标注的问答对，并且在索引时没有向任何系统提供真实标注监督。这一假设排除了直接在 $\mathcal{D}$ 上训练监督式图检索器的可能性，也是本节其余部分形式化的前提。

SelfGraphRAG 解决的核心挑战是最佳检索策略所需与无标注设置所提供之间的不匹配：图检索模型学习评分与问题相关的子图，但训练它们需要一个基于目标图的标注问答数据集，而按假设，$\mathcal{D}$ 不存在这样的数据集。完全避免这一要求的一种方法是退回到基于嵌入的检索，它不需要标注数据——但如第 2 节所讨论的，基于嵌入的检索系统性地对多跳问题服务不佳，因为与答案相关的节点在词汇上与查询不相似，而这正是图检索旨在纠正的失效模式。SelfGraphRAG 不采用这条路线。相反，它进行自监督：它不依赖外部标注数据集，而是使用语料库图自身的结构来确定要问什么，并使用辅助 LLM 调用来生成问答对本身，从而使监督检索器即使在 $\mathcal{D}$ 不存在人工标注数据的情况下也可以训练。

问题形式化：记 $M(\cdot\,;\,\pi)$ 为在系统提示 $\pi$ 条件下调用大语言模型，接受文本输入并返回文本输出。我们在整个流水线中对所有 LLM 调用统一使用此表示法，提示 $\pi$ 区分每个不同的角色（提取、摘要、问题生成）；该表示法故意与角色无关，因为 SelfGraphRAG 的每个阶段（索引、合成数据生成和答案生成）都实现为对同一类底层模型的不同提示调用。

记 $\mathcal{G}=(V,E)$ 为从 $\mathcal{D}$ 提取的知识图谱。每个节点 $v\in V$ 是语料库中提到的实体（Entity）的文本描述（例如，临床程序、人员或病症），每条有向边 $e=(v_{i},\,v_{j},\,r)\in E$ 编码从实体 $v_{i}$ 到实体 $v_{j}$ 的标记关系（Relation）$r$，其中 $v_{i},v_{j}\in V$。因此，图是 $\mathcal{D}$ 关系内容的结构化、可查询代理：在源文档中分散在句子和块中的信息在提取后成为一组显式的实体到实体的边，检索器可以遍历这些边。我们将 $e_{ij}$ 作为从 $v_{i}$ 到 $v_{j}$ 的有向边 $(v_{i},v_{j},r)\in E$ 的简写；当需要显式使用关系标签 $r$ 时，我们写作 $r(v_{i},v_{j})$。

对于任何子图 $\hat{\mathcal{G}}=(\hat{V},\hat{E})\subseteq\mathcal{G}$（帽子符号区分从 $\mathcal{G}$ 中选出的子图与完整图本身），记 $\mathrm{Verbalize}(\hat{\mathcal{G}})$ 为将 $\hat{\mathcal{G}}$ 线性化（Verbalization）为自然语言字符串，通过将每个三元组 $(v_{i},v_{j},r)\in\hat{E}$ 转换为句子"$v_{i}$ [r] $v_{j}$"并按边插入顺序连接生成的句子来形成。这个过程是确定性的：句子模板和边插入顺序都是固定的，因此相同的子图总是映射到相同的字符串，不涉及采样或模型调用。我们在任何子图上通用地定义 $\mathrm{Verbalize}$，因为它稍后在本节中被应用于两种不同类型的子图：一次应用于训练的检索器为查询 $q$ 返回的检索子图 $\hat{\mathcal{G}}_{q}$（下面的公式 3），一次应用于用于构造合成训练问题的小诱导子图（阶段 2）。确定性在这里很重要：它让我们将下游答案中的任何变异归因于检索了哪个子图，而不是子图如何被描述的不一致性。

#### 监督式图检索

记 $f_{\theta}:(q,\,\mathcal{G})\to\hat{\mathcal{G}}_{q}$ 为具有可学习参数 $\theta$ 的参数化图检索模型，给定查询 $q$ 和图 $\mathcal{G}$，返回检索的子图 $\hat{\mathcal{G}}_{q}\subseteq\mathcal{G}$。与通过与 $q$ 的相似性独立评分节点的基于嵌入的检索不同，$f_{\theta}$ 被训练为联合评分 $\mathcal{G}$ 的整个子结构，这原则上允许它恢复与 $q$ 中的任何术语相距几跳的相关节点。记 $\mathrm{LM}$ 为参数冻结的大语言模型，仅用于答案生成，与索引期间使用的提取和生成 LLM 不同；冻结 $\mathrm{LM}$ 将正在学习的对象隔离到仅 $f_{\theta}$，从而可以将训练运行中答案质量的任何变化归因于检索器而不是回答模型的漂移。查询 $q$ 的答案生成如下：

$$
a\;=\;\mathrm{LM}\!\left(q,\;\mathrm{Verbalize}(\hat{\mathcal{G}}_{q})\right).
$$

训练 $f_{\theta}$ 需要一个包含 $N$ 个问答对的数据集 $\mathcal{T}=\{(q_{i},\,a_{i})\}_{i=1}^{N}$，这些问答对基于 $\mathcal{G}$：没有这样的对，$f_{\theta}$ 没有信号来学习区分相关子图和不相关子图。由于 $\mathcal{D}$ 是无标注的，$\mathcal{T}$ 不可用。SelfGraphRAG 直接从 $\mathcal{G}$ 合成 $\mathcal{T}$，用结构化的 LLM 驱动的基于图子结构的问题生成替换人工标注——这是下面 SynthGen 阶段详述的机制。

SelfGraphRAG 的三个阶段：SelfGraphRAG 分三个顺序阶段运行：Doc2Graph，从 $\mathcal{D}$ 构建 $\mathcal{G}$；SynthGen，从 $\mathcal{G}$ 生成合成训练集 $\mathcal{T}$；GraphLM，在 $\mathcal{T}$ 上训练 $f_{\theta}$ 并将其部署用于推理。图 1 显示了所涉及步骤的高层概览。

#### 阶段 1：Doc2Graph

记 $L\in\mathbb{Z}^{+}$ 为每个块的最大词元数。对于每个文档 $D_{i}\in\mathcal{D}$，分块函数

$$
\mathrm{ChunkText}(D_{i},\,L)\;=\;[C_{i,1},\;C_{i,2},\;\dots,\;C_{i,k_{i}}]
$$

将 $D_{i}$ 分割为 $k_{i}\geq 1$ 个连续、不重叠的文本段，其中每个块 $C_{i,j}$ 满足 $\mathrm{len}(C_{i,j})\leq L$ 个词元。全局块集为：

$$
\mathcal{C}\;=\;\bigcup_{i=1}^{d}\;\mathrm{ChunkText}(D_{i},\,L).
$$

实体和关系提取在每个块上分两个显式独立的步骤进行。记 $\pi_{\mathrm{ext}}$ 为提取提示，$\pi_{\mathrm{summ}}$ 为摘要提示。对于每个块 $C\in\mathcal{C}$：

步骤 1：提取。LLM 从 $C$ 中识别原始实体提及 $\mathcal{E}_{C}=\{\varepsilon_{1},\dots,\varepsilon_{p}\}$ 和原始关系提及 $\mathcal{R}_{C}=\{\rho_{1},\dots,\rho_{q}\}$：
$$(\mathcal{E}_{C},\,\mathcal{R}_{C})\;=\;M(C\,;\,\pi_{\mathrm{ext}}).$$

步骤 2：摘要。每个原始提及被独立压缩为规范的节点或边标签。$\pi_{\mathrm{summ}}$ 由 mention_type 字段（实体或关系）参数化，使得实体和关系提及尽管共享一个提示符号，但接收适合类型的规范化指令。块级节点和边集为：

$$
V_{C}=\bigl\{\,M(\varepsilon\,;\,\pi_{\mathrm{summ}})\;\mid\;\varepsilon\in\mathcal{E}_{C}\,\bigr\},\quad E_{C}=\bigl\{\,M(\rho\,;\,\pi_{\mathrm{summ}})\;\mid\;\rho\in\mathcal{R}_{C}\,\bigr\}.
$$

全局图是所有块的并集：

$$
\mathcal{G}\;=\;\left(\bigcup_{C\in\mathcal{C}}V_{C},\;\;\bigcup_{C\in\mathcal{C}}E_{C}\right).
$$

该阶段完全重用 GraphRAG 索引流水线 [^2]，未作修改。

上述并集合并块级节点和边集，没有去重或共指消解（Coreference Resolution）步骤。当同一个真实世界实体在两个不同块中被提及，并由 $\pi_{\mathrm{summ}}$ 独立规范化为两个不同的节点标签时，$\mathcal{G}$ 为一个实体保留两个断开的节点，并且任何应该跨块连接它们的关系都不会被捕获。我们直接从未修改的 GraphRAG 索引流水线 [^2] 继承了这一设计；LightRAG 通过显式的去重步骤解决了同样的差距，这是我们将实体消歧（Entity Resolution）视为增强 $\mathcal{G}$ 覆盖范围的开放方向而非 Doc2Graph 已解决部分的一个原因。

#### 阶段 2：SynthGen

![参见图注](imgs/img-002-synthgen_diagram2.png)

图 2：SynthGen 流程。从知识图谱中，形成两个集合：一个是两跳连接的节点集，另一个是由单个节点连接的 3 条边集。LLM 被提示从这些集合生成问答对，形成 SynthGen 数据集。

SynthGen 使用生成提示 $\pi_{Q}^{\mathrm{hop}}$ 和 $\pi_{Q}^{\mathrm{sum}}$（完整模板见附录）从 $\mathcal{G}$ 生成两类问答对，针对不同的检索技能。两个提示模板在训练前固定，并在整个图上统一应用。

多跳问题。这些问答对训练 $f_{\theta}$ 检索通过中间实体连接的非相邻节点。对于 $\mathcal{G}$ 中的每条两跳路径（Two-hop Path）——即对于每个元组 $(v_{p},v_{o},v_{s})$，使得 $e_{po}\in E$ 且 $e_{os}\in E$，其中 $v_{p},v_{o},v_{s}\in V$ 是不同的，$e_{po}=(v_{p},v_{o},r_{1})$，$e_{os}=(v_{o},v_{s},r_{2})$ 对于某些关系 $r_{1},r_{2}$，LLM 生成一个关于由 $v_{o}$ 中介的端点节点 $v_{p}$ 和 $v_{s}$ 之间关系的问题：

$$
(q^{\mathrm{hop}},\;a^{\mathrm{hop}})\;=\;M\!\left(\,\mathrm{Verbalize}(\{v_{p},e_{po},v_{o},e_{os},v_{s}\})\,;\,\pi_{Q}^{\mathrm{hop}}\right),
$$

其中 $\mathrm{Verbalize}$ 应用于如上定义的诱导两跳子图。我们枚举 $\mathcal{G}$ 中出现的两跳路径，而不是在它们之间采样；在 $\mathcal{G}$ 的密集连接区域，这可能产生大量候选路径，我们不会应用除此处给出的元组约束之外的额外过滤步骤。

我们将 $\mathcal{T}^{\mathrm{hop}}$ 限制为两跳路径，遵循知识图谱问答中在两跳范围内构建推理链的既定努力 [yih2016value]、[talmor2018web]、[^12]。以这种方式限制路径长度使两跳枚举在 $\mathcal{G}$ 的分支因子上保持可处理。这是 SynthGen 的超参数（Hyperparameter）而非方法的固定约束，可以扩展到更长的路径以捕获超过两跳的关系链。

节点摘要问题。这些问答对训练 $f_{\theta}$ 聚合来自目标节点直接邻域的证据。对于每个节点 $v_{p}\in V$ 和采样的三个不同入邻居（In-neighbor）集合 $\{v_{o},v_{s},v_{r}\}\subseteq V$，使得 $e_{op}=(v_{o},v_{p},r_{o})\in E$，$e_{sp}=(v_{s},v_{p},r_{s})\in E$，以及 $e_{rp}=(v_{r},v_{p},r_{r})\in E$ 对于某些关系 $r_{o},r_{s},r_{r}$，LLM 仅使用其入边携带的信息生成关于 $v_{p}$ 的问题：

$$
(q^{\mathrm{sum}},\;a^{\mathrm{sum}})\;=\;M\!\left(\,\mathrm{Verbalize}(\{e_{op},e_{sp},e_{rp}\})\,;\,\pi_{Q}^{\mathrm{sum}}\right).
$$

少于三个入邻居的节点不允许所需大小的样本，因此被排除在 $\mathcal{T}^{\mathrm{sum}}$ 之外。我们将入邻居样本大小固定为三个，遵循将邻域聚合限制为固定大小以实现可处理的、良好形成的上下文构建的既定努力 [^7]。以这种方式固定大小使线性化的邻域足够短，LLM 可以可靠地推理，同时仍然提供多于单条边的支持证据。这是 SynthGen 的超参数而非方法的固定约束，可以增加以为其局部结构需要的节点提供更丰富的邻域上下文。

如图 2 所示的完整合成训练数据集是两种类型的并集：

$$
\mathcal{T}\;=\;\mathcal{T}^{\mathrm{hop}}\;\cup\;\mathcal{T}^{\mathrm{sum}},\qquad|\mathcal{T}|=N,
$$

其中 $\mathcal{T}^{\mathrm{hop}}=\{(q_{i}^{\mathrm{hop}},a_{i}^{\mathrm{hop}})\}$ 和 $\mathcal{T}^{\mathrm{sum}}=\{(q_{j}^{\mathrm{sum}},a_{j}^{\mathrm{sum}})\}$ 收集每种类型的所有生成对，$N=|\mathcal{T}^{\mathrm{hop}}|+|\mathcal{T}^{\mathrm{sum}}|$ 是训练示例的总数。
#### 阶段三：GraphLM

图检索模型 $f_{\theta}$ 在合成训练集 $\mathcal{T}$ 上进行训练，同时语言模型 $\mathrm{LM}$ 始终保持冻结状态。形式化地，记 $\ell:\mathcal{Y}\times\mathcal{Y}\to\mathbb{R}_{\geq 0}$ 为词汇表 $\mathcal{Y}$ 上的词元级交叉熵损失，对于预测的词元分布 $\hat{y}$ 和真实词元序列 $y$，损失定义为 $\ell(\hat{y},y)=-\sum_{t}\log P_{\hat{y}}(y_{t})$。训练目标为：

$$
\begin{split}\theta^{*}\;=\;\arg\min_{\theta}\;\mathbb{E}_{(q,\,a)\,\sim\,\mathcal{T}}\!\left[\,\ell~\!\Bigl(\mathrm{LM}\bigl(q,\,\mathrm{Verbalize}(f_{\theta}(q,\mathcal{G}))\bigr),\;a\Bigr)\right],\end{split}
$$

其中梯度仅通过 $f_{\theta}$ 反向传播；$\mathrm{LM}$ 的参数不接收任何梯度更新——这一设计选择如第 7 节关于事实基础的讨论所述，将答案 $a$ 是否匹配真实答案 $a_{i}$ 与答案 $a$ 是否真正基于检索子图这两个问题解耦。在推理阶段，训练好的检索模型为同一个冻结的 $\mathrm{LM}$ 提供查询特定的子图：$\hat{a}\;=\;\mathrm{LM}\!\left(q,\;\mathrm{Verbalize}\!\left(f_{\theta^{*}}(q,\mathcal{G})\right)\right)$。我们将 $f_{\theta}$ 实例化为 G-Retriever[^8]，这是一个端到端训练的图 Transformer，而 $\mathrm{LM}$ 则采用冻结的 Llama2-7b 模型，与第 4.2 节中 RAG、GraphRAG 和 LightRAG 基线方法使用的骨干模型保持一致，从而确保检索方法是主要的对比变量。

<svg id="S3.SS0.SSS0.Px4.p2.pic1" height="278.46" overflow="visible" version="1.1" viewBox="0 0 477.38 278.46" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,278.46) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#007300;" fill="#007300" fill-opacity="1.0"><path style="stroke:none" d="M 0 3.6 L 0 274.86 C 0 276.85 1.61 278.46 3.6 278.46 L 473.78 278.46 C 475.77 278.46 477.38 276.85 477.38 274.86 L 477.38 3.6 C 477.38 1.61 475.77 0 473.78 0 L 3.6 0 C 1.61 0 0 1.61 0 3.6 Z"></path></g><g style="--ltx-fill-color:#F7FFF7;" fill="#F7FFF7" fill-opacity="1.0"><path style="stroke:none" d="M 0.83 3.6 L 0.83 262.7 L 476.55 262.7 L 476.55 3.6 C 476.55 2.07 475.31 0.83 473.78 0.83 L 3.6 0.83 C 2.07 0.83 0.83 2.07 0.83 3.6 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 4.98 267.33)"><foreignObject style="--ltx-fo-width:31.72em;--ltx-fo-height:0.64em;--ltx-fo-depth:0.18em;font-size:10pt;" height="11.33" overflow="visible" transform="matrix(1 0 0 -1 0 8.91)" width="438.92"><span id="S3.SS0.SSS0.Px4.p2.pic1.1" style="width:31.72em;"><span id="S3.SS0.SSS0.Px4.p2.pic1.1.1"><span id="S3.SS0.SSS0.Px4.p2.pic1.1.1.1" style="font-size:90%;--ltx-fg-color:#FFFFFF;">MoreHopQA: 检索 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\rightarrow"><semantics><mo style="--ltx-fg-color:#FFFFFF;" mathcolor="#FFFFFF" stretchy="false">→</mo> <annotation encoding="application/x-tex">\rightarrow</annotation></semantics></math> 推理 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\rightarrow"><semantics><mo style="--ltx-fg-color:#FFFFFF;" mathcolor="#FFFFFF" stretchy="false">→</mo> <annotation encoding="application/x-tex">\rightarrow</annotation></semantics></math> 答案</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 4.98 4.98)"><foreignObject style="--ltx-fo-width:36.52em;--ltx-fo-height:18.33em;--ltx-fo-depth:0em;font-size:10pt;" height="253.57" overflow="visible" transform="matrix(1 0 0 -1 0 253.57)" width="505.33"><span id="S3.SS0.SSS0.Px4.p2.pic1.2" style="width:36.52em;"><span id="S3.SS0.SSS0.Px4.p2.pic1.2.1"><span id="S3.SS0.SSS0.Px4.p2.pic1.2.1.1" style="font-size:90%;--ltx-fg-color:#000000;">问题：<span id="S3.SS0.SSS0.Px4.p2.pic1.2.1.1.1">写作并绘制了一部以 16 岁高中生濑户一贵为主角的日本漫画系列的人，其出生年份各位数字之和的平方是多少？</span></span></span> <span id="S3.SS0.SSS0.Px4.p2.pic1.2.2"><span id="S3.SS0.SSS0.Px4.p2.pic1.2.2.1" style="font-size:90%;--ltx-fg-color:#000000;">检索到的关系证据：<span id="S3.SS0.SSS0.Px4.p2.pic1.2.2.1.1"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\text{Ichitaka Seto}\rightarrow\text{{I''s}}\rightarrow\text{Masakazu Katsura}\rightarrow\text{1962}"><semantics><mrow><mtext style="--ltx-fg-color:#000000;" mathcolor="#000000">濑户一贵</mtext> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000" stretchy="false">→</mo> <mtext style="--ltx-fg-color:#000000;" mathcolor="#000000">I"s</mtext> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000" stretchy="false">→</mo> <mtext style="--ltx-fg-color:#000000;" mathcolor="#000000">桂正和</mtext> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000" stretchy="false">→</mo> <mtext style="--ltx-fg-color:#000000;" mathcolor="#000000">1962</mtext></mrow> <annotation encoding="application/x-tex">\text{Ichitaka Seto}\rightarrow\text{{I''s}}\rightarrow\text{Masakazu Katsura}\rightarrow\text{1962}</annotation></semantics></math></span></span></span> <span id="S3.SS0.SSS0.Px4.p2.pic1.2.3"><span id="S3.SS0.SSS0.Px4.p2.pic1.2.3.1" style="font-size:90%;--ltx-fg-color:#000000;">SelfGraphRAG 推理过程：<span id="S3.SS0.SSS0.Px4.p2.pic1.2.3.1.1"><span id="S3.SS0.SSS0.Px4.p2.pic1.2.3.1.1.1">I"s</span> 由桂正和创作并绘制，其出生年份为 1962。各位数字之和为 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="1+9+6+2=18"><semantics><mrow><mrow><mn style="--ltx-fg-color:#000000;" mathcolor="#000000">1</mn> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000">+</mo> <mn style="--ltx-fg-color:#000000;" mathcolor="#000000">9</mn> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000">+</mo> <mn style="--ltx-fg-color:#000000;" mathcolor="#000000">6</mn> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000">+</mo> <mn style="--ltx-fg-color:#000000;" mathcolor="#000000">2</mn></mrow> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000">=</mo> <mn style="--ltx-fg-color:#000000;" mathcolor="#000000">18</mn></mrow> <annotation encoding="application/x-tex">1+9+6+2=18</annotation></semantics></math>；因此 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="18^{2}=324"><semantics><mrow><msup><mn style="--ltx-fg-color:#000000;" mathcolor="#000000">18</mn> <mn style="--ltx-fg-color:#000000;" mathcolor="#000000">2</mn></msup> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000">=</mo> <mn style="--ltx-fg-color:#000000;" mathcolor="#000000">324</mn></mrow> <annotation encoding="application/x-tex">18^{2}=324</annotation></semantics></math>。</span></span></span> <span id="S3.SS0.SSS0.Px4.p2.pic1.2.4"><span id="S3.SS0.SSS0.Px4.p2.pic1.2.4.1" style="font-size:90%;--ltx-fg-color:#000000;">预测：324    真实：324 <span id="S3.SS0.SSS0.Px4.p2.pic1.2.4.1.5" style="--ltx-fg-color:#007300;">正确</span></span></span></span></foreignObject></g></g></svg>

该训练方式在合并集 $\mathcal{T}^{\mathrm{hop}}\cup\mathcal{T}^{\mathrm{sum}}$ 上训练 $f_{\theta}$，没有单独分离任一合成问答类型或 G-Retriever 架构选择对下游性能的贡献。

## 4 实验设置

### 4.1 数据集

我们在三个数据集上进行评估，这些数据集分别对基于图的多跳检索的不同维度进行压力测试。MoreHopQA 是一个多跳问答基准测试，要求跨多个文档和实体关系进行推理，答案类型多样，包括是/否、数值、日期和命名实体[^16]。该数据集直接考察了 SelfGraphRAG 的 SynthGen 组件所训练的多跳检索能力。MultiHop-RAG 是专门设计用于评估 RAG 系统的基准测试，其问题需要综合来自多个检索段落的信息[^17]。其受限的答案格式（是/否或命名实体）使得基于词元的精确率和召回率定义明确，从而能够清晰地对比不同检索策略。PubMedQA 是一个生物医学问答数据集，需要对研究摘要进行是/否/可能的三分类[^9]。引入该数据集是为了测试 SelfGraphRAG 的图检索方法能否泛化到领域特定的分类任务。对于所有三个数据集，每一行源数据都被写入独立的文本文档（或将短小、碎片化的条目分组成包含 5-10 个上下文的文档），以模拟 SelfGraphRAG 所针对的无标注碎片化语料库。每个数据集的真实问答对仅用于评估。SynthGen 使用上述每个基准测试的同一文档集。对于 MoreHopQA、MultiHop-RAG 和 PubMedQA，训练集 $\mathcal{T}$ 是从评估时使用的同一知识图谱 $\mathcal{G}$ 生成的，没有单独或保留的语料库。这与第 3 节的部署场景一致，即只有一个私有的无标注语料库，既用于提供训练信号，也用于提供评估查询。

### 4.2 基线方法

我们将 SelfGraphRAG 与四个系统进行对比，这些系统涵盖了检索设计空间中的四个不同点：扁平文档块检索、语料库级社区摘要、实体级嵌入检索和训练式图检索。

**RAG**（RoBERTa-Large 嵌入器，Llama2-7b 生成器）是扁平检索基线，使用 RoBERTa-Large 对文档进行分块和嵌入，通过余弦相似度检索 top-$k$ 文档块并传递给 Llama2-7b 进行生成。该基线直接通过 PyTorch 运行，确立了不使用任何图结构所能达到的性能下限。**GraphRAG**（Mistral-7b 生成器，Snowflake-arctic-embed2-568m 嵌入器）实现了文献 [^2] 中的社区检测和大语言模型摘要流水线，通过本地 Ollama API 运行。作为 SelfGraphRAG 的直接前身，它与 SelfGraphRAG 共享 Doc2Graph 阶段，代表了 SelfGraphRAG 用训练式检索器取代的语料库级摘要范式。**LightRAG** [^4]（Mistral-7b 生成器，Snowflake-arctic-embed2-568m 嵌入器）提取与 GraphRAG 相似的知识图谱，但增加了去重步骤，并通过低层级和高层级实体描述的嵌入相似度进行检索，而非使用社区摘要。与 GraphRAG 类似，它通过本地 Ollama API 运行，作为实体级的基于嵌入的基线。**SelfGraphRAG**（Mistral-7b 用于 Doc2Graph；Llama2-7b 用于 G-Retriever 训练和推理）是本文提出的系统：它与 GraphRAG 共享 Doc2Graph 阶段，但用在 SynthGen 数据集上训练的 G-Retriever 模型取代了基于嵌入的检索。与 RAG 一样，它直接通过 PyTorch 运行。所有四个系统均使用本地部署的模型而非专有 API，契合本文针对的私有语料库部署场景，并确保对比的可重复性。表 5 分别报告了索引时间和单查询推理时间，从而隔离了 SynthGen 和 G-Retriever 训练相对于其他系统索引成本的额外开销。

### 4.3 评估指标

MoreHopQA 和 MultiHop-RAG 遵循标准开放域问答实践，使用词元级精确率、召回率和 F1 分数进行评估，其中答案被分词并与真实词元进行匹配。PubMedQA 作为三分类问题（是/否/可能）进行评估，报告每个类别和宏平均的准确率、精确率、召回率和 F1 分数，以考虑类别不平衡。

## 5 结果与分析

表 1-4 报告了所有三个基准测试的性能。下面讨论三个主要发现。

| 方法 | 准确率 | 精确率 | 召回率 | F1 |
| --- | --- | --- | --- | --- |
| RAG | $1.61$ | $6.90$ | $7.42$ | $6.91$ |
| GraphRAG | $3.85$ | $9.18$ | $10.56$ | $9.24$ |
| LightRAG | $3.94$ | $9.20$ | $11.14$ | $9.23$ |
| SelfGraphRAG | 4.61 | 12.49 | 13.56 | 12.59 |

表 1：MoreHopQA 结果。答案包括是/否、数值、日期和命名实体类型。精确率和召回率为词元级。每项指标的最佳结果以粗体显示。

| 方法 | 准确率 | 精确率 | 召回率 | F1 |
| --- | --- | --- | --- | --- |
| RAG | $1.02$ | $1.87$ | $26.67$ | $2.60$ |
| GraphRAG | $0.00$ | $0.00$ | $0.16$ | $0.01$ |
| LightRAG | $0.00$ | $0.50$ | $25.53$ | $0.98$ |
| SelfGraphRAG | 21.02 | 23.65 | 31.48 | 24.62 |

表 2：MultiHop-RAG 结果。答案被限制为"是"、"否"或命名实体。报告词元级精确率和召回率。每项指标的最佳结果以粗体显示。

### 5.1 SelfGraphRAG 在所有基准测试上持续优于基于嵌入的基线

在所有三个基准测试中，SelfGraphRAG 在精确率、召回率和 F1 分数上均优于标准 RAG 和 LightRAG（表 1-4）。在 MultiHop-RAG 上改进最为显著（表 2），SelfGraphRAG 的 F1 为 24.62，而 RAG 为 2.60，LightRAG 为 0.98。这一差距归因于该数据集对多跳综合的要求：RAG 的扁平文档块检索能够找到单独相关的段落，但无法跨文档连接实体，而 LightRAG 的基于嵌入的图检索对那些答案节点与查询字符串在语义上距离较远的查询给出接近零的精确率。相比之下，SelfGraphRAG 的训练式检索模型学会了沿着两跳关系路径进行检索，无论表层词汇重叠如何，直接解决了这一失效模式。在 MoreHopQA 上（表 1），改进幅度更为温和（F1：12.59 对比 LightRAG 的 9.23），但在所有指标上保持一致。较小的差距反映了该数据集更多样的答案类型——包括数值、日期和是/否回答——这引入了变异性，使所有基于词元比较的系统都平等受益。

### 5.2 LightRAG 的召回优势未能转化为精确率

在 MultiHop-RAG 上，LightRAG 的召回率达到 25.53，但精确率接近零（0.50），F1 也接近零（0.98）。这一模式符合基于嵌入的图检索的已知失效模式：系统检索查询嵌入周围的大范围节点邻域，产生高召回率，但向大语言模型上下文中填充了大量无关三元组，从而抑制了答案抽取的精确率。SelfGraphRAG 通过训练检索模型对子图相关性进行判别性评分来避免这一问题，生成的子图既足够完整（召回率：31.48），又显著更精确（精确率：23.65）。

类似的模式也出现在 MoreHopQA 上，LightRAG 的召回率（11.14）超过 RAG（7.42），但其精确率（9.20）仍比 SelfGraphRAG（12.49）低 3 个点。这种在 LightRAG 所有结果中体现的精确率-召回率失衡表明，基于嵌入的图检索持续存在过度检索问题，而 SelfGraphRAG 监督式检索的主要价值在于提升精确率而非召回率。

### 5.3 领域特定分类：PubMedQA

在 PubMedQA 上（表 4），SelfGraphRAG 的整体准确率为 55.2%，相比 RAG 的 51.6% 和 LightRAG 的 25.6%。按类别的细分揭示了一个重要模式。SelfGraphRAG 在"否"类别（准确率：29.4 对比 0.0）和"可能"类别（准确率：36.6 对比 0.6）上显著优于 RAG，这两个类别都需要整合生物医学摘要多个结果部分的细致证据——恰恰是 SelfGraphRAG 的检索所训练支持的多跳推理。RAG 在"否"和"可能"上接近零的准确率反映了扁平检索系统在检索段落有噪声时倾向于肯定回答的已知偏差。LightRAG 在 PubMedQA 上的整体准确率（25.6%）出乎意料地低，尽管它在其他基准测试上有合理的召回率，这可归因于其嵌入模型（Snowflake-arctic-embed2）与 PubMed 摘要专业生物医学词汇之间的领域偏移。这表明基于嵌入的图检索比训练式检索对领域不匹配更敏感，后者通过微调而非固定嵌入空间中的余弦相似度来编码问题-子图相关性。

### 5.4 SelfGraphRAG 实现了有竞争力的推理效率

在 MultiHop-RAG 上，LightRAG 的召回率达到 25.53，但精确率接近零（0.50），F1 也接近零（0.98）。这一模式符合基于嵌入的图检索的已知失效模式：系统检索查询嵌入周围的大范围节点邻域，产生高召回率，但向大语言模型上下文中填充了大量无关三元组，从而抑制了答案抽取的精确率。SelfGraphRAG 通过训练检索模型对子图相关性进行判别性评分来避免这一问题，生成的子图既足够完整（召回率：31.48），又显著更精确（精确率：23.65）。类似的模式也出现在 MoreHopQA 上，LightRAG 的召回率（11.14）超过 RAG（7.42），但其精确率（9.20）仍比 SelfGraphRAG（12.49）低 3 个点。这种在 LightRAG 所有结果中体现的精确率-召回率失衡表明，基于嵌入的图检索持续存在过度检索问题，而 SelfGraphRAG 监督式检索的主要价值在于提升精确率而非召回率。

<table><thead><tr><th>方法</th><th colspan="4">整体</th><th colspan="4">是</th><th colspan="4">否</th><th colspan="4">可能</th></tr></thead><tbody><tr><td></td><th>准确率</th><th>精确率</th><th>召回率</th><th>F1</th><th>准确率</th><th>精确率</th><th>召回率</th><th>F1</th><th>准确率</th><th>精确率</th><th>召回率</th><th>F1</th><th>准确率</th><th>精确率</th><th>召回率</th><th>F1</th></tr><tr><td>RAG</td><td><math><semantics><mn>51.60</mn> <annotation>51.60</annotation></semantics></math></td><td><math><semantics><mn>51.60</mn> <annotation>51.60</annotation></semantics></math></td><td><math><semantics><mn>51.60</mn> <annotation>51.60</annotation></semantics></math></td><td><math><semantics><mn>51.60</mn> <annotation>51.60</annotation></semantics></math></td><td><math><semantics><mn>51.00</mn> <annotation>51.00</annotation></semantics></math></td><td><math><semantics><mn>54.72</mn> <annotation>54.72</annotation></semantics></math></td><td><math><semantics><mn>92.39</mn> <annotation>92.39</annotation></semantics></math></td><td>68.73</td><td><math><semantics><mn>0.00</mn> <annotation>0.00</annotation></semantics></math></td><td><math><semantics><mn>0.00</mn> <annotation>0.00</annotation></semantics></math></td><td><math><semantics><mn>0.00</mn> <annotation>0.00</annotation></semantics></math></td><td><math><semantics><mn>0.00</mn> <annotation>0.00</annotation></semantics></math></td><td><math><semantics><mn>0.60</mn> <annotation>0.60</annotation></semantics></math></td><td><math><semantics><mn>8.82</mn> <annotation>8.82</annotation></semantics></math></td><td><math><semantics><mn>5.46</mn> <annotation>5.46</annotation></semantics></math></td><td><math><semantics><mn>6.74</mn> <annotation>6.74</annotation></semantics></math></td></tr><tr><td>GraphRAG</td><td><math><semantics><mn>28.20</mn> <annotation>28.20</annotation></semantics></math></td><td><math><semantics><mn>28.20</mn> <annotation>28.20</annotation></semantics></math></td><td><math><semantics><mn>28.20</mn> <annotation>28.20</annotation></semantics></math></td><td><math><semantics><mn>28.20</mn> <annotation>28.20</annotation></semantics></math></td><td><math><semantics><mn>20.00</mn> <annotation>20.00</annotation></semantics></math></td><td>58.82</td><td><math><semantics><mn>36.23</mn> <annotation>36.23</annotation></semantics></math></td><td><math><semantics><mn>44.84</mn> <annotation>44.84</annotation></semantics></math></td><td><math><semantics><mn>0.80</mn> <annotation>0.80</annotation></semantics></math></td><td>66.67</td><td><math><semantics><mn>2.37</mn> <annotation>2.37</annotation></semantics></math></td><td><math><semantics><mn>4.57</mn> <annotation>4.57</annotation></semantics></math></td><td><math><semantics><mn>7.40</mn> <annotation>7.40</annotation></semantics></math></td><td><math><semantics><mn>11.42</mn> <annotation>11.42</annotation></semantics></math></td><td>67.27</td><td>19.53</td></tr><tr><td>LightRAG</td><td><math><semantics><mn>25.60</mn> <annotation>25.60</annotation></semantics></math></td><td><math><semantics><mn>25.60</mn> <annotation>25.60</annotation></semantics></math></td><td><math><semantics><mn>25.60</mn> <annotation>25.60</annotation></semantics></math></td><td><math><semantics><mn>25.60</mn> <annotation>25.60</annotation></semantics></math></td><td><math><semantics><mn>18.40</mn> <annotation>18.40</annotation></semantics></math></td><td><math><semantics><mn>58.23</mn> <annotation>58.23</annotation></semantics></math></td><td><math><semantics><mn>33.33</mn> <annotation>33.33</annotation></semantics></math></td><td><math><semantics><mn>42.40</mn> <annotation>42.40</annotation></semantics></math></td><td><math><semantics><mn>0.80</mn> <annotation>0.80</annotation></semantics></math></td><td><math><semantics><mn>57.14</mn> <annotation>57.14</annotation></semantics></math></td><td><math><semantics><mn>2.37</mn> <annotation>2.37</annotation></semantics></math></td><td><math><semantics><mn>4.55</mn> <annotation>4.55</annotation></semantics></math></td><td><math><semantics><mn>7.00</mn> <annotation>7.00</annotation></semantics></math></td><td><math><semantics><mn>10.45</mn> <annotation>10.45</annotation></semantics></math></td><td><math><semantics><mn>63.64</mn> <annotation>63.64</annotation></semantics></math></td><td><math><semantics><mn>17.95</mn> <annotation>17.95</annotation></semantics></math></td></tr><tr><td>SelfGraphRAG</td><td>55.20</td><td>55.20</td><td>55.20</td><td>55.20</td><td>78.80</td><td><math><semantics><mn>58.53</mn> <annotation>58.53</annotation></semantics></math></td><td>80.80</td><td><math><semantics><mn>67.88</mn> <annotation>67.88</annotation></semantics></math></td><td>29.40</td><td><math><semantics><mn>49.46</mn> <annotation>49.46</annotation></semantics></math></td><td>27.22</td><td>35.12</td><td>36.60</td><td>26.92</td><td><math><semantics><mn>12.73</mn> <annotation>12.73</annotation></semantics></math></td><td><math><semantics><mn>17.28</mn> <annotation>17.28</annotation></semantics></math></td></tr></tbody></table>

表 3：MoreHopQA 和 PubMedQA 代表性案例的定性对比。

<table><thead><tr><th>方法</th><th>回答</th></tr></thead><tbody><tr><td colspan="2">MoreHopQA：丹麦尼古拉王子的母亲出生日期后一天是什么日期？ 真实答案：1964-07-01</td></tr><tr><td>RAG</td><td>1964 年 6 月 30 日</td></tr><tr><td>GraphRAG</td><td>丹麦尼古拉王子的母亲亚历山德拉出生于 1964 年 6 月 30 日。因此，答案是 1964 年 6 月 30 日。</td></tr><tr><td>LightRAG</td><td>尼古拉王子的母亲是弗雷德里克斯堡女伯爵亚历山德拉，她出生于 1964 年 6 月 30 日。因此，所求日期是 1964 年 6 月 30 日。</td></tr><tr><td>SelfGraphRAG</td><td>1964-07-01。尼古拉王子的母亲亚历山德拉出生于 1964 年 6 月 30 日；应用所要求的一天偏移量，得到 1964 年 7 月 1 日。</td></tr><tr><td colspan="2">PubMedQA：分娩期间的振动声刺激是否是胎儿酸中毒的有效预测指标？ 真实答案：是</td></tr><tr><td>RAG</td><td>是</td></tr><tr><td>GraphRAG</td><td>否；多次将 VAS 限定为非确定性预测指标。</td></tr><tr><td>LightRAG</td><td>不确定；将证据描述为不确定性的。</td></tr><tr><td>SelfGraphRAG</td><td>是；标签正确，但推理过程引入了不受支持的条件。</td></tr></tbody></table>

表 4：PubMedQA 结果，作为三分类问题（是/否/可能）进行评估。整体结果报告宏平均指标。按类别结果报告类别特定指标。每项指标和每个类别的最佳结果以粗体显示。

<table><thead><tr><th>方法</th><th colspan="2">MoreHopQA</th><th colspan="2">MultiHopRAG</th><th colspan="2">PubMedQA</th></tr><tr><th></th><th>索引（小时）</th><th>推理（秒）</th><th>索引（小时）</th><th>推理（秒）</th><th>索引（小时）</th><th>推理（秒）</th></tr></thead><tbody><tr><th>RAG</th><td><math><semantics><mn>1.293</mn> <annotation>1.293</annotation></semantics></math></td><td><math><semantics><mn>5.296</mn> <annotation>5.296</annotation></semantics></math></td><td><math><semantics><mn>9.016</mn> <annotation>9.016</annotation></semantics></math></td><td><math><semantics><mn>7.012</mn> <annotation>7.012</annotation></semantics></math></td><td><math><semantics><mn>2.302</mn> <annotation>2.302</annotation></semantics></math></td><td><math><semantics><mn>4.103</mn> <annotation>4.103</annotation></semantics></math></td></tr><tr><th>GraphRAG</th><td><math><semantics><mn>4.307</mn> <annotation>4.307</annotation></semantics></math></td><td><math><semantics><mn>12.571</mn> <annotation>12.571</annotation></semantics></math></td><td><math><semantics><mn>23.206</mn> <annotation>23.206</annotation></semantics></math></td><td><math><semantics><mn>12.524</mn> <annotation>12.524</annotation></semantics></math></td><td><math><semantics><mn>6.108</mn> <annotation>6.108</annotation></semantics></math></td><td><math><semantics><mn>21.600</mn> <annotation>21.600</annotation></semantics></math></td></tr><tr><th>LightRAG</th><td><math><semantics><mn>2.014</mn> <annotation>2.014</annotation></semantics></math></td><td><math><semantics><mn>1.987</mn> <annotation>1.987</annotation></semantics></math></td><td><math><semantics><mn>15.849</mn> <annotation>15.849</annotation></semantics></math></td><td><math><semantics><mn>2.545</mn> <annotation>2.545</annotation></semantics></math></td><td><math><semantics><mn>3.493</mn> <annotation>3.493</annotation></semantics></math></td><td><math><semantics><mn>8.119</mn> <annotation>8.119</annotation></semantics></math></td></tr><tr><th>SelfGraphRAG</th><td><math><semantics><mn>4.697</mn> <annotation>4.697</annotation></semantics></math></td><td><math><semantics><mn>3.177</mn> <annotation>3.177</annotation></semantics></math></td><td><math><semantics><mn>23.112</mn> <annotation>23.112</annotation></semantics></math></td><td><math><semantics><mn>4.455</mn> <annotation>4.455</annotation></semantics></math></td><td><math><semantics><mn>6.480</mn> <annotation>6.480</annotation></semantics></math></td><td><math><semantics><mn>2.266</mn> <annotation>2.266</annotation></semantics></math></td></tr></tbody></table>

表 5：跨数据集的性能对比。索引时间以小时（h）报告，推理时间以每个查询的秒数（s）报告。

### 5.5 错误分析

**词元比较指标。** MoreHopQA 和 MultiHop-RAG 的精确率和召回率通过预测答案字符串与真实答案字符串之间的词元重叠计算。该指标对短的事实性答案（实体名称、日期、是/否）校准良好，但对释义和部分答案一视同仁地进行惩罚。表 1 和表 2 中所有系统相对于其 F1 分数的低准确率反映了精确匹配准确率对多样答案类型的严格性；词元级 F1 仍然是这些数据集的主要指标。

**PubMedQA 类别不平衡。** PubMedQA 测试集严重偏向"是"的回答，这使得 RAG 的原始准确率相对于其在"否"和"可能"上接近零的表现被夸大（第 5.3 节）。SelfGraphRAG 更平衡的按类别表现表明其检索编码了比扁平检索基线更丰富的证据信号；该基准测试上系统之间的整体对比需注意第 5.3 节中提到的整体行警告。

**定性差异。** 表 4 显示，性能差异不仅仅是回答长度或生成风格的结果。在 MoreHopQA 示例中，正确回答需要三个依赖操作：解析尼古拉王子的母亲、检索她的出生日期，以及应用所要求的一天时间转换。SelfGraphRAG 通过最终推理步骤保留了这一证据链，而竞争方法在链的特定中间阶段失败。这为聚合结果中观察到的多跳改进提供了机制性解释。PubMedQA 示例暴露了另一个局限性：SelfGraphRAG 获得了正确的标签，但生成的推理包含检索证据不支持的条件。因此失败发生在成功检索之后，在基于证据的生成阶段，而非答案检索本身。

**图提取缺陷。** SelfGraphRAG 从 GraphRAG [^2] 继承了 Doc2Graph 阶段而没有修改，包括其缺乏跨文档块实体消歧的问题。在该阶段引入的错误通过 SynthGen 传播到合成训练数据本身，并通过 G-Retriever 传播到推理时的检索。

## 6 结论

SelfGraphRAG 解决了基于图的检索增强生成中的一个核心瓶颈：图检索模型需要标注的问答监督，但从私有语料库自动提取的知识图谱不提供任何标注。通过直接从图结构生成合成问答对，SelfGraphRAG 实现了无需人工标注的监督式图检索，弥合了表达性图推理与无标注数据实际部署之间的差距。实验表明，SelfGraphRAG 在多跳推理和领域特定分类任务上优于基于嵌入的基线方法，支持了结构化学习式检索比表层语义相似度更好地处理复杂查询的论断。未来工作应聚焦于：（i）提高图构建的保真度；（ii）开发更符合语义的评估指标；（iii）扩展到更大规模和标准的多跳基准测试；（iv）探索检索与生成之间更紧密的集成。更广泛地说，这项工作表明，从结构化表示衍生的合成监督可以作为一种通用范式，以解锁大语言模型系统中基于图的推理的全部潜力。
## 7 局限性

**SynthGen 的覆盖范围与超参数**。SynthGen 生成的合成问答数据在质量和多样性上可能无法完全匹配真实世界的查询分布，这可能使训练后的检索器偏向于图局部推理模式，从而限制其对自然用户查询的泛化能力。SynthGen 的两个关键超参数——$\mathcal{T}^{\mathrm{hop}}$ 的两跳限制和 $\mathcal{T}^{\mathrm{sum}}$ 的三邻居采样规模——分别基于知识图谱问答基准测试和图神经网络训练的标准实践（第 3 节），但本研究并未针对这些参数的不同取值进行消融实验；检索质量对这些选择的敏感程度尚未得到测试。

**Doc2Graph 的实体消歧**。Doc2Graph 不执行跨文档块的去重或共指消解：同一真实世界实体在不同文档块中被提及时，可能被规范化为不同的、孤立的节点，从而悄然丢失了本应连接它们的关系。这一缺陷直接继承自 GraphRAG 的索引流水线 [^2]；LightRAG 通过显式的去重步骤解决了同样的问题，弥补这一差距是改进知识图谱 $\mathcal{G}$ 覆盖范围的自然方向，且独立于检索或训练方法的任何改变。

**骨干模型选择与消融范围**。第 4.2 节中的所有系统均使用 Llama2-7b 或 Mistral-7b 作为生成器；我们没有用更新的开放权重骨干模型评估 SelfGraphRAG，因此在更强的冻结语言模型下，报告的性能提升是否会保持、增加或缩小，尚未得到测试。此外，我们的对比仅在共享生成器、嵌入器和推理栈的 RAG/SelfGraphRAG 和 GraphRAG/LightRAG 配对中干净地隔离了检索方法；跨配对的比较涉及的差异不止检索方法本身。在 SelfGraphRAG 内部，我们报告了并集 $\mathcal{T}^{\mathrm{hop}}\cup\mathcal{T}^{\mathrm{sum}}$ 上的性能，但未单独分离每种问答类型的贡献，也未将 G-Retriever 与其他检索器架构进行比较（第 3 节，关于消融的说明）。

**数据集**。由于图抽取和 G-Retriever 训练的计算成本较高，评估仅限于三个基准测试，无法与更多标准多跳数据集进行直接比较。对于这三个基准测试，SynthGen 在评估时使用的语料库图与训练时相同，没有保留任何文档分割（第 4.1 节）；这符合该方法针对的单语料库部署场景，但意味着我们尚未测试当训练语料库与查询时语料库存在差异时 SynthGen 的行为。

**超出范围**。本文的问题定义要求输入一组无标注文档。这排除了依赖预指定主题实体或与目标图谱绑定的标注问答数据的模型，例如 SubgraphRAG 和 GNN-RAG，它们无法作为该框架下的 GraphLM 实例化候选。

## 8 伦理考虑

**私有语料库暴露**。我们的部署设置（第 3 节）假定使用私有的、无标注的文档语料库。为了保护数据的本地性，所有流水线阶段——抽取、摘要、问题生成和答案生成——均使用本地托管模型（第 4.2 节）。这降低但未消除暴露风险：如果将 Doc2Graph 或 SynthGen 的任何组件替换为托管或专有的大语言模型，可能会将私有文档内容（包括敏感的抽取实体）传输到组织边界之外。

**叠加的模型偏见**。Doc2Graph、SynthGen 和答案生成各自涉及一次或多次独立的大语言模型调用，这意味着这些模型训练数据中存在的偏见可能在多个叠加点进入流水线——体现在哪些被抽取为实体或关系、SynthGen 选择提出哪些问题，以及冻结的生成模型如何措辞响应。我们在本研究中未对此类偏见进行审计，其程度及其对检索或答案质量的下游影响是我们留待解决而非当前可以表征的风险。

[^1]: Choubey, P.K., Su, X., Luo, M., Peng, X., Xiong, C., Le, T., Rosenman, S., Lal, V., Mui, P., Ho, R., et al.: Scaling knowledge graph construction through synthetic data generation and distillation. In: International Conference on Learning Representations. vol. 2026, pp. 109022–109042 (2026)

[^2]: Edge, D., Trinh, H., Newman Cheng, J.B., Chao, A., Mody, A., Truitt, S., Metropolitansky, D., Ness, R.O., Larson, J.: From local to global: A graph rag approach to query-focused summarization, 2025. URL https://arxiv.org/abs/2404.16130 2404 (2025)

[^3]: Gaur, M., Gunaratna, K., Srinivasan, V., Jin, H.: Iseeq: Information seeking question generation using dynamic meta-information retrieval and knowledge graphs. In: Proceedings of the AAAI conference on artificial intelligence. vol. 36, pp. 10672–10680 (2022)

[^4]: Guo, Z., Xia, L., Yu, Y., Ao, T., Huang, C.: Lightrag: Simple and fast retrieval-augmented generation. In: EMNLP (Findings). pp. 10746–10761 (2025)

[^5]: Gutiérrez, B.J., Shu, Y., Gu, Y., Yasunaga, M., Su, Y.: Hipporag: Neurobiologically inspired long-term memory for large language models. Advances in neural information processing systems 37, 59532–59569 (2024)

[^6]: Guttal, P., Magotra, V., Mahavishnu, V., Chanto, N., Sivaprasad, S., Gaur, M.: Structure-aware chunking for tabular data in retrieval-augmented generation. arXiv preprint arXiv:2605.00318 (2026)

[^7]: Hamilton, W., Ying, Z., Leskovec, J.: Inductive representation learning on large graphs. Advances in neural information processing systems 30 (2017)

[^8]: He, X., Tian, Y., Sun, Y., Chawla, N.V., Laurent, T., LeCun, Y., Bresson, X., Hooi, B.: G-retriever: Retrieval-augmented generation for textual graph understanding and question answering. Advances in Neural Information Processing Systems 37, 132876–132907 (2024)

[^9]: Jin, Q., Dhingra, B., Liu, Z., Cohen, W., Lu, X.: Pubmedqa: A dataset for biomedical research question answering. In: Proceedings of EMNLP-IJCNLP. pp. 2567–2577 (2019)

[^10]: Lewis, P., Perez, E., Piktus, A., Petroni, F., Karpukhin, V., Goyal, N., Küttler, H., Lewis, M., Yih, W.t., Rocktäschel, T., et al.: Retrieval-augmented generation for knowledge-intensive nlp tasks. Advances in neural information processing systems 33, 9459–9474 (2020)

[^11]: Li, M., Miao, S., Li, P.: Simple is effective: The roles of graphs and large language models in knowledge-graph-based retrieval-augmented generation. In: International Conference on Learning Representations. vol. 2025, pp. 6061–6089 (2025)

[^12]: Mavromatis, C., Karypis, G.: Gnn-rag: Graph neural retrieval for large language model reasoning. arXiv preprint arXiv:2405.20139 (2024)

[^13]: Sarthi, P., Abdullah, S., Tuli, A., Khanna, S., Goldie, A., Manning, C.: Raptor: Recursive abstractive processing for tree-organized retrieval. In: International Conference on Learning Representations. vol. 2024, pp. 32628–32649 (2024)

[^14]: Saxena, Y., Gaur, M.: Neurosymbolic retrievers for retrieval-augmented generation. IEEE Intelligent Systems 41(1), 96–104 (2026)

[^15]: Saxena, Y., Padia, A., Chaudhary, M.S., Gunaratna, K., Parthasarathy, S., Gaur, M.: Ranking free rag: Replacing re-ranking with selection in rag for sensitive domains. arXiv preprint arXiv:2505.16014 (2025)

[^16]: Schnitzler, J., Ho, X., Huang, J., Boudin, F., Sugawara, S., Aizawa, A.: Morehopqa: More than multi-hop reasoning. arXiv preprint arXiv:2406.13397 (2024)

[^17]: Tang, Y., Yang, Y.: Multihop-rag: Benchmarking retrieval-augmented generation for multi-hop queries. arXiv preprint arXiv:2401.15391 (2024)

[^18]: Tilwani, D., Saxena, Y., Mohammadi, A., Raff, E., Sheth, A., Parthasarathy, S., Gaur, M.: Reasons: A benchmark for retrieval and automated citations of scientific sentences using public and proprietary llms. arXiv e-prints pp. arXiv–2405 (2024)

[^19]: Tilwani, D., Saxena, Y., Padia, A., Parthasarathy, S., Gaur, M.: Neurosymbolic ai for legal ai-trism: Trustworthy, reliable, interpretable, safe models. Neurosymbolic AI: Foundations and Applications pp. 429–454 (2026)

[^20]: Tilwani, D., Venkataramanan, R., Sheth, A.P.: Neurosymbolic ai approach to attribution in large language models. IEEE Intelligent Systems 39(6), 10–17 (2024)
