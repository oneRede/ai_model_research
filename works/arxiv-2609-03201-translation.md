---
title: "MemoryLACE：记忆生命周期感知的整合与证据检索"
sourceTitle: "MemoryLACE: Memory Lifecycle-Aware Consolidation and Evidence Retrieval"
sourceUrl: "https://arxiv.org/html/2609.03201v1"
url: "https://arxiv.org/html/2609.03201v1"
requestedUrl: "https://arxiv.org/html/2609.03201v1"
adapter: "generic"
capturedAt: "2026-09-05T15:31:02.164Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "zh-CN"
sourceLanguage: "en"
pipelineRunId: "20260905-233010"
pipelineSource: "translate/20260905-233010/works-ready/arxiv-2609-03201-translation.md"
sourceFigureCount: 2
---

# MemoryLACE：记忆生命周期感知的整合与证据检索

Meriem Yacoubi <sup>1</sup> <sup>2</sup>, Pia Schmidt <sup>2</sup>, Nenad Petrovic <sup>1</sup>, Ahmed Frikha <sup>3</sup>, Martin Kirchhoff <sup>2</sup>, Alois Knoll <sup>1</sup> 
单位：<sup>1</sup> Chair of Robotics, Artificial Intelligence and Real-Time Systems, Technical University of Munich 
单位：<sup>2</sup> inovex GmbH 
单位：<sup>3</sup> Cerebras Systems Inc. 
邮箱：{meriem.yacoubi, nenad.petrovic, knoll}@tum.de,
{pia.schmidt, martin.kirchhoff}@inovex.de, ahmed.frikha@cerebras.net

###### 摘要

长期 LLM 智能体必须在交互过程中保留信息，同时区分重复证据、历史状态、更新和未解决的矛盾。现有的文本记忆系统能够高效检索语义相关的记忆，但往往将这些关系隐式化，而更丰富的结构化方法则通过全局图、层次抽象或反思来建模这些关系，但代价是更高的复杂性。我们提出 MemoryLACE（MemLACE），这是一个轻量级的记忆框架，通过稀疏的合并（merge）、取代（supersession）和矛盾（contradiction）关系显式建模文本证据的生命周期（lifecycle），同时保留原子级的自然语言记忆及其溯源（provenance）。MemLACE 不是独立检索记忆，而是重构关系感知的证据单元（evidence units），为下游推理暴露当前、历史、支持和冲突的证据。在 BEAM 和 StructMemEval 基准测试中，使用开源权重和专有的 LLM 骨干模型，MemLACE 在同骨干模型比较中实现了最高的整体性能，同时相比最强的反思记忆基线 Hindsight，在 BEAM 上将端到端运行时间减少了 66.6%。消融研究确定了生命周期扩展（lifecycle expansion）和时序感知（temporal awareness）是这些性能提升的主要贡献因素。总体而言，这些结果表明，显式建模文本证据的局部生命周期足以在不需要全面知识图谱或全局反思的情况下大幅改进长期记忆推理。

## I 引言

大语言模型（LLMs）越来越多地支持跨任务和会话与用户交互的智能体。在单个上下文窗口之外，这些智能体需要记忆机制来保留偏好、计划、修正、约束、任务进度和先前建立的事实 [^1]。外部记忆可以为生成提供基础 [^2]，支持持久化行为 [^3]，并扩展长期交互 [^4]。然而，可靠的记忆不仅仅需要检索相关文本：新证据可能重复、替换或与已存储的信息矛盾。现有方法暴露了一个实际的权衡。紧凑的文本系统提供高效的存储和检索 [^5] [^17]，但往往将记忆之间的关系隐式化。结构化、层次化和反思式架构显式表示这些关系 [^9] [^24] [^10] [^11]，但可能需要更广泛的图构建、抽象或反思。这引发了一个关键问题：智能体如何在不构建全面全局结构的情况下，保留文本证据的变化并联合检索依赖的记忆？

我们提出 MemoryLACE（MemLACE），这是一个介于扁平文本记忆和全面结构化记忆之间的轻量级中间方案。MemLACE 保留原子级的自然语言记忆及其溯源，同时通过稀疏的局部关系连接相关条目，用于合并、取代和矛盾。在写入过程中，有界候选比较（bounded candidate comparison）和局部批量演化（local batch evolution）建立并修复这些关系。在检索过程中，活跃记忆（active memories）提供初始锚点（anchors），生命周期扩展恢复连接的历史或冲突证据，关系感知的证据单元在上下文预算内重排序和打包。因此，答案模型接收到当前、历史、支持和冲突证据的可解释结构，而不是独立的片段。

我们的贡献有三个方面。首先，我们引入了一个显式的生命周期表示和整合（consolidation）框架，该框架区分重复证据、有序状态变化和未解决的矛盾，同时保留原子级的自然语言记忆及其溯源。其次，我们提出了一种关系感知的检索机制，通过生命周期关系扩展活跃记忆来重构生命周期感知的证据单元，使语言模型能够联合解释当前、历史、支持和冲突的证据，而不是孤立的记忆片段。第三，通过在 *BEAM* 和 *StructMemEval* 上使用开源权重和专有 LLM 骨干模型进行综合评估，结合消融研究，我们证明仅显式建模局部证据生命周期结构就足以大幅改进长期记忆推理，在同骨干模型比较中实现最强的整体性能，而无需全面的知识图谱或全局反思阶段。

## II 相关工作

最近的综述通过信息的表示、使用、演化和随时间检索的方式来描述智能体记忆的特征 [^1]。在文本记忆领域，Mem0 提取对话中的显著信息，将其与已存储的条目协调，并在会话间检索生成的记忆对象 [^17]，而 SimpleMem 强调语义压缩、递归整合和查询感知的检索 [^5]。SeCom 研究记忆单元粒度，并构建围绕连贯主题组织的压缩记忆段 [^6]，MemInsight 增强存储的交互以改进语义表示和检索 [^7]。EMem 将对话表示为结构化的事件级命题，包含规范化实体、时序线索和来源归属，可选地通过轻量级异构图连接它们 [^8]。这些系统表明，紧凑的文本或事件级记忆可以提供强大的长期回忆，但通常不会将重复、取代和未解决的矛盾表示为显式的生命周期关系。

A-MEM、Zep、Theanine、TiMem 和 HiMem 提供了与演化和时序组织记忆密切相关的方法。A-MEM 构建结构化笔记，并允许新证据触发链接表示的演化 [^9]。Zep 使用时序感知的知识图谱 [^24]，Theanine 通过时间和因果时间线链接记忆 [^12]，TiMem 和 HiMem 将观察整合到层次化的情景和语义表示中 [^10] [^11]。这些系统展示了时间连续性的价值，但它们的表示建模了更广泛的语义、因果或层次结构。相比之下，MemLACE 仅在局部合并、取代和矛盾关系改变存储证据的解释时才创建它们。

Reflective Memory Management、Hindsight 和 MemOS 通过更丰富的维护机制解决记忆演化问题。Reflective Memory Management 维护前瞻性和回顾性的用户表示 [^16]，而 Hindsight 在不同的记忆网络中分离保留的观察、召回的信息和反思性解释 [^15]。MemOS 将记忆视为受管理的系统资源，支持异构记忆形式的溯源、版本控制、组合、迁移和演化 [^18]。这些方法强化了保留证据同时允许其解释和操作状态演化的重要性。MemLACE 不引入专门的反思模块或记忆操作层，而是将维护限制在有界候选比较、稀疏生命周期关系和关系感知检索上。

长期记忆的基准测试已经超越了简单的对话回忆。LoCoMo 和 LongMemEval 探测多会话问答、时序推理、知识更新和弃权（abstention）[^20] [^21]，而 MemBench 和 Evo-Memory 将效率、容量和持续记忆演化作为评估维度 [^22] [^23]。我们在 *BEAM* [^13] 和 *StructMemEval* [^14] 上进行评估，它们测试互补的能力：*BEAM* 衡量十种能力的长上下文对话记忆，而 *StructMemEval* 隔离累积证据是否可以被组织以支持结构化推理。它们共同覆盖了演化证据的解释及其结构化使用，这是我们方法针对的两个场景。

## III MemoryLACE 架构

MemLACE 将长期记忆视为演化的证据，而不是摘要的扁平集合。该架构包括一个记忆表示和两个阶段。该表示对带有时序元数据（temporal metadata）、溯源、活跃状态和稀疏生命周期关系的原子级文本记忆进行建模。第一阶段，*记忆构建与整合*，将对话转换为独立的记忆，存储它们，并确定新证据如何与现有记忆关联。第二阶段，*证据检索与上下文构建*，检索活跃锚点（active anchors），即与查询相关的活跃记忆，扩展其局部关系，并在答案生成前组织连接的条目。这种设计使系统能够检索相关证据，同时保留其随时间的演化，而无需全面的、全局规范化的知识图谱。

### III-A 记忆表示

每个存储的记忆表示为

$$
m_{i}=(x_{i},\tau_{i},z_{i},p_{i},a_{i},R_{i}),
$$

其中 $x_{i}$ 是一条原子级显式对话证据的独立自然语言重述。该重述保留原始含义和相关细节，同时使记忆在原始对话上下文之外可以独立理解。字段 $\tau_{i}$ 记录证据基础的时序元数据，例如明确陈述的事件时间或有效期，而 $z_{i}$ 包含轻量级元数据，如实体、关键词、主题和位置。溯源字段 $p_{i}$ 记录支持对话轮次的标识符，从而保留证据的顺序和来源；$a_{i}$ 指示记忆是否活跃；$R_{i}$ 表示与记忆相关的生命周期关系引用集，包括零个或多个合并、取代和矛盾关系。在这里，记忆的生命周期是指随着新证据到来其状态如何演化：它是否保持活跃以及它如何与重复、被取代、取代或冲突的记忆相关联。取代关系在两个方向上表示：较新的记忆指向它们替换的条目，较旧的记忆指向它们的后继者。

完整的记忆存储形成一个稀疏关系图 $G=(M,E)$，其中 $M$ 是文本记忆节点的集合，$E$ 包括有向取代边和对称的合并与矛盾链接。与可能编码实体、分类、因果或语义关系的通用知识图谱不同，MemLACE 仅存储解释存储证据所需的关系。溯源标识记忆的来源，而生命周期关系描述其与其他记忆的连接。这保留了自然语言记忆的灵活性，同时使其演化可检查。

### III-B 阶段 I：记忆构建与整合

图 1 展示了阶段 I。该过程遵循 SimpleMem [^5] 的轻量级滑动窗口记忆构建：重叠的对话窗口被转换为独立的原子记忆，重叠引入的重复条目在生命周期处理前被整合。MemLACE 通过生命周期感知的整合扩展了这一过程，用于随时间演化的证据。

![图1：MemoryLACE 的记忆构建与整合过程](works/imgs/arxiv-2609-03201/write_phase.png)

图 1：MemLACE 中的记忆构建与整合。带有溯源的原子记忆经历有界关系选择、生命周期状态更新和遗漏关系的局部批量修复。

#### III-B1 记忆构建

对于对话窗口 $D_{t}$，记忆构建器生成

$$
B(D_{t})\rightarrow\{m_{1},m_{2},\ldots,m_{k}\}.
$$

每个原子条目捕获单个显式事实、偏好、计划、修正、决定、事件或状态，以及将其链接到支持对话证据的来源轮次溯源。名称、日期、数量、否定和说话者归属按所述保留，不推断未陈述的信息；例如，提到去柏林旅行并不意味着居住在那里。这种原子粒度很重要，因为更新或矛盾通常只影响更广泛对话片段中的单个主张，允许整合精确作用于受影响的记忆。由于重叠窗口可能从相同轮次多次提取相同主张，这些重复提取会被折叠并合并其溯源，而来自不同轮次的重复则保持独立以进行可能的合并链接。

#### III-B2 候选与关系选择

记忆按时间顺序整合，以便后续证据不会被视为先于它修改的状态。对于每个记忆 $m_{\mathrm{new}}$，MemLACE 首先通过语义相似性和相同实体匹配检索相关记忆，然后用它们的一跳生命周期邻居扩展这个集合，形成候选集 $C(m_{\mathrm{new}})$。这些邻居是通过合并、取代或矛盾关系连接的记忆。交叉编码器（cross-encoder）对候选进行重排序，保留生命周期链接的记忆并优先考虑排名最高的剩余候选。重排序仅确定考虑哪些记忆进行比较；它不确定它们与 $m_{\mathrm{new}}$ 的关系。

整合模块随后选择恰好一个策略 $r$ 和（如果适用）一个目标记忆。将每一步限制为单个关系-目标对，使模型能够一次专注于一个决策，这使得策略决策比联合为多个候选分配关系更可靠：

$$
\mathcal{R}=\{\mathrm{merge},\mathrm{update},\mathrm{contradict},\mathrm{no\_action}\},
$$

$$
g(m_{\mathrm{new}},C(m_{\mathrm{new}}))\rightarrow(r,c^{\star}),\qquad r\in\mathcal{R}.
$$

这里，$g$ 表示整合决策函数，$c^{\star}\in C(m_{\mathrm{new}})$ 表示选定的目标记忆，或在不需要目标时为空。*合并（Merge）* 应用于关于相同事实的重复证据，*更新（update）* 应用于相同状态的时序变化，*矛盾（contradict）* 应用于具有相同范围的不兼容主张，*无操作（no action）* 应用于独立记忆。因为检索仅识别潜在相关的候选，整合模型在分配关系之前评估它们的主题、属性、主张和时间范围，防止仅凭主题相似性改变记忆的生命周期状态。与其他记忆的关系由后续的局部批量步骤恢复，而不是强制进入这一单一决策。

#### III-B3 生命周期状态更新

在默认配置下，生命周期决策修改记忆活跃性，即记忆是否属于活跃集 $A$，以及连接性，即它与其他记忆的生命周期关系，而不删除源证据。令

$$
A=\{m_{i}\in M\mid a_{i}=1\}
$$

表示完整记忆存储 $M$ 的活跃子集。当 $m_{n}$ 更新 $m_{o}$ 时，较旧的条目变为非活跃，较新的条目成为活跃链头：

$$
a_{o}\leftarrow 0,\qquad a_{n}\leftarrow 1,
$$

$$
m_{n}\xrightarrow{\mathrm{supersedes}}m_{o},\qquad m_{o}\xrightarrow{\mathrm{superseded\_by}}m_{n}.
$$

矛盾的记忆保持活跃，因为可用证据不能解决它们的冲突，并且它们被对称地链接。被分配无操作的记忆保持独立可检索。对于合并，我们探索两种整合策略。在*默认的链接合并（linked-merge）* 策略下，被分配合并关系的记忆保留其原始文本和溯源，同时接收双向合并引用，使每个原始证据片段保持可单独检索。相比之下，*紧凑合并（compact-merge）* 策略用一个合成的活跃记忆替换合并的条目，以牺牲丢弃原始单独条目为代价产生更小的记忆存储。除非另有说明，MemLACE 使用默认的链接合并策略。独立地，被取代的状态从普通活跃检索中排除，而历史、合并链接和冲突的证据仍然存储。

#### III-B4 局部批量记忆演化

每个记忆通过单个生命周期决策进行整合，保持每个记忆步骤有界且可检查，同时降低对决策顺序的敏感性。在添加一组新记忆后，MemLACE 通过有界的局部演化步骤对此进行补充，该步骤联合考虑该组。它与阶段 I 整合候选一起审查新添加的记忆，并建立仅在组合查看时才明显的任何进一步的更新、矛盾或合并链接，例如与多个早期条目相关的记忆。此步骤仅作用于生命周期结构，更新关系链接和相应的活跃状态，而不重写记忆文本或添加事实内容。因此，协调单决策整合与组级演化在保留有界、局部决策过程的同时修复额外的生命周期关系。

### III-C 阶段 II：证据检索与上下文构建

图 2 总结了查询时流程。

![图2：MemoryLACE 的证据检索与上下文构建过程](works/imgs/arxiv-2609-03201/read_phase.png)

图 2：MemLACE 中的证据检索与上下文构建。活跃锚点通过生命周期关系扩展，分组为证据单元，重排序并打包用于基于证据的生成。

#### III-C1 混合活跃记忆检索

在查询时，我们使用语义相似性、关键词匹配、结构化模板相关性和主题相关性在活跃记忆上生成互补的排名列表。使用倒数排名融合（Reciprocal Rank Fusion, RRF）[^25] 合并生成的排名，该方法不要求它们的原始分数直接可比：

$$
s_{\mathrm{RRF}}(m)=\sum_{c\in\mathcal{C}}\frac{1}{k+\operatorname{rank}_{c}(m)},
$$

其中 $\mathcal{C}$ 表示检索渠道，$k$ 是排名平滑常数。将初始搜索限制在活跃记忆减少了来自被取代状态的竞争。非活跃记忆仍然存储，当需要历史证据时，可以通过检索锚点的生命周期关系恢复。形式上，混合检索返回活跃锚点集

$$
A_{q}=R_{\mathrm{hybrid}}(q,A),
$$

其中 $A$ 是活跃记忆集，$R_{\mathrm{hybrid}}$ 通过 RRF 融合上述检索渠道。

#### III-C2 生命周期扩展与证据单元

混合检索返回相关的活跃锚点 $A_{q}$，仅凭这些可能不包含解释相应信息如何随时间演化所需的全部证据。因此，MemLACE 通过有界的生命周期关系扩展每个锚点，

$$
E_{q}=A_{q}\cup L(A_{q}),
$$

其中 $L(A_{q})$ 沿取代谱系恢复先前状态，沿一跳矛盾关系浮现直接冲突的证据。扩展保持局部而不是遍历完整的记忆图，限制每个查询引入的额外上下文，同时仍然恢复查询可能依赖的历史和冲突证据。

生成的记忆被分组为证据单元。一个单元可以表示独立的记忆或由检索池中的记忆通过取代、矛盾和合并链接形成的连接组件。取代边将每个组件从较早状态排列到较新状态，使历史证据和活跃状态都保持可见。未解决的矛盾主张被保留在一起，而不是过早地解决一个而支持另一个。在重排序之前分组允许其解释依赖于其关系的记忆作为连贯单元进行评估，而不是作为独立片段竞争。

#### III-C3 链感知重排序与上下文打包

重排序器对生成的生命周期感知证据单元针对用户查询进行评分，之后选择得分最高的单元用于答案生成。因为证据单元作为整体组进行评分，关系连接的记忆在重排序期间被联合评估，而不是作为独立片段竞争。然后在上下文预算约束下选择排名最高的单元。更新链保留其从旧到新的顺序，只要预算允许就保留完整的证据单元。当一个单元超出剩余预算时，仅部分包含，保留其高优先级记忆并丢弃其余部分。

#### III-C4 基于证据的答案生成

在答案生成期间，打包的上下文按生命周期顺序呈现，向 LLM 区分当前、被取代和冲突的记忆。因此，模型可以为当前状态问题优先考虑活跃证据，为历史或顺序问题恢复早期状态，并在矛盾未解决时保留竞争主张，接收保留其时序结构的关系连接证据，而不是从无序片段推断关系。

## IV 实验设置

我们在两个长期记忆基准测试上评估 MemLACE。*BEAM* [^13] 是对话长期记忆的主要基准测试，而 *StructMemEval* [^14] 评估证据是否可以支持结构化推理。

### IV-A 基准测试

*BEAM* 在长对话历史上评估十种不同的记忆能力 [^13]。我们使用其 100K 词元子集，包含 20 个对话和 400 个问题。*StructMemEval* 评估持久存储信息上的状态跟踪、基于树的推理、基于计数的推理和推荐 [^14]。我们使用其 51 个场景的主集，包含每个任务族中最长的案例。

### IV-B 实验配置

为了公平比较，我们将 MemLACE 与相应基线的模型和评估设置对齐。在 BEAM 上，评估的骨干模型是 Qwen3.5-4B 和 Qwen3.5-9B（均为 FP8）[^26]。在 StructMemEval 上，MemLACE 和 Mem-Agent 使用 GPT-5.5 [^27] 进行评估。对于每个基准测试，骨干模型用于记忆构建、整合、批量演化、查询分析和答案生成。生成的答案由 GPT-4o mini [^28] 作为固定的 LLM 评判员按照每个基准测试的评估协议进行评分。所有 Qwen3.5 运行都禁用了推理模式，生成温度设置为 $0.0$。

记忆构建使用 20 轮窗口，2 轮重叠。整合检索 12 个语义候选和 8 个实体候选，总候选预算为 15，对得分最高的五个候选重排序，并在批量演化期间最多审查 24 个条目。查询时检索使用仅活跃的锚点，检索最多 40 个语义候选、30 个关键词候选、30 个结构化候选和 20 个主题候选，这些使用 RRF 融合，$k=60$。取代谱系扩展限制在 80 个节点，矛盾扩展限制在 4 个记忆，最终上下文限制在 64 个记忆。语义检索使用 Qwen/Qwen3-Embedding-0.6B [^30]，候选和证据单元重排序使用 cross-encoder/ms-marco-MiniLM-L6-v2 [^29]。

## V 结果与分析

表 I：*BEAM* 100K 子集上的类别级结果（百分比）

| 方法 | 骨干模型 | 弃权 | 矛盾解决 | 事件排序 | 信息抽取 | 指令遵循 | 知识更新 | 多跳推理 | 偏好遵循 | 摘要生成 | 时序推理 | 整体 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| SimpleMem | Qwen3.5-4B | 38.8 | 7.2 | 21.9 | 56.0 | 29.4 | 31.9 | 26.9 | 53.1 | 7.7 | 32.5 | 30.5 |
| LIGHT | Qwen3.5-4B | 62.5 | 13.8 | 2.6 | 57.3 | 45.0 | 35.6 | 38.7 | 63.3 | 29.8 | 7.5 | 35.6 |
| Hindsight | Qwen3.5-4B | 50.0 | 6.6 | 18.7 | 50.0 | 59.4 | 30.0 | 40.3 | 85.0 | 33.4 | 28.1 | 40.1 |
| MemLACE | Qwen3.5-4B | 88.8 | 36.6 | 29.3 | 52.9 | 61.9 | 25.0 | 33.8 | 81.3 | 27.8 | 16.9 | 45.4 |
| SimpleMem | Qwen3.5-9B | 37.5 | 10.0 | 21.2 | 51.2 | 30.0 | 36.9 | 33.7 | 48.8 | 7.8 | 30.0 | 30.7 |
| LIGHT | Qwen3.5-9B | 75.0 | 13.8 | 2.3 | 67.7 | 51.2 | 52.5 | 38.9 | 71.9 | 36.0 | 11.9 | 42.1 |
| Hindsight | Qwen3.5-9B | 63.7 | 40.9 | 20.8 | 61.1 | 68.1 | 51.2 | 50.3 | 71.2 | 40.4 | 35.0 | 50.3 |
| MemLACE | Qwen3.5-9B | 71.3 | 40.3 | 25.6 | 55.9 | 72.5 | 51.9 | 55.3 | 84.4 | 35.5 | 26.3 | 51.9 |

我们在 *BEAM* 100K 子集和 *StructMemEval* 主集上评估 MemLACE。在 *BEAM* 上，我们与 LIGHT [^13]（被基准测试报告为其最高性能的记忆架构）、Hindsight [^15]（使用保留-召回-反思流程与全局反思）和 SimpleMem [^5]（一个与我们共享独立构建方案的紧凑文本记忆系统，隔离了生命周期表示和检索的贡献）进行比较。我们使用 Qwen3.5 模型作为 *BEAM* 评估的骨干模型。在 *StructMemEval* 上，我们与 Mem-Agent [^19]（一个基于 markdown 的记忆智能体）在相同的 GPT-5.5 骨干模型下进行比较。

### V-A BEAM 类别级比较

表 I 报告了我们在十种 *BEAM* 记忆能力上的结果。列缩写表示弃权（Abst.）、矛盾解决（Contr.）、事件排序（Event）、信息抽取（Info.）、指令遵循（Instr.）、知识更新（Update）、多跳推理（Multi.）、偏好遵循（Pref.）、摘要生成（Summ.）和时序推理（Temp.）。

我们发现 MemLACE 在两种模型规模的整体平均水平上大幅优于所有基线。使用 Qwen3.5-4B 作为骨干模型时，MemLACE 在 4B 系统中在弃权、矛盾解决、事件排序和指令遵循方面取得最佳结果，表明生命周期结构的好处在较小模型规模下已经显现，无需更大的 LLM 骨干模型来补偿无序的上下文。

使用 Qwen3.5-9B 骨干模型时，MemLACE 在十个类别中有六个优于最强基线 Hindsight。收益分布不均：它们集中在偏好遵循、弃权、多跳推理、事件排序和指令遵循，恰恰是正确答案依赖于联合考虑多个相关记忆而不是孤立考虑的类别。这与生命周期感知检索一致，该检索将活跃状态与连接到它的历史和支持证据一起传递。知识更新仅略有改进，这是预期的：单个活跃记忆查找已经足够，并且不会从添加和分组相关条目中受益。

尽管 MemLACE 达到最高的 9B 分数，Hindsight 在时序推理方面保持 $8.7$ 个百分点的优势，在信息抽取方面保持 $5.2$ 个百分点的优势，在摘要生成方面保持 $4.9$ 个百分点的优势。这种模式反映了两个系统的不同设计优先级。MemLACE 刻意使用原子记忆、稀疏局部关系和有界证据打包来高效解决演化状态，而不是像 Hindsight 那样重构完整对话或维护全局反思表示。虽然这种权衡产生了大幅更高的效率，如下一节所示，但它不太适合详尽的摘要和显式的时间间隔计算。

#### V-A1 运行时比较

在本节中，我们将 MemLACE 所需的运行时间与最高性能基线方法 Hindsight 进行比较，使用 Qwen3.5-9B 作为骨干模型。表 II 报告了在相同评估设置下的阶段级分解，即 *BEAM* 100K 子集、vLLM 服务环境、并行处理配置和一个具有 24 GB 分配内存的 NVIDIA A40 虚拟 GPU 配置。

表 II：使用 Qwen3.5-9B 在 *BEAM* 100K 子集上的运行时分解

| 阶段 | MemLACE | Hindsight | 加速 |
| --- | --- | --- | --- |
| 记忆构建 | 6 小时 06 分 | 18 小时 27 分 | $3.02\times$ |
| 答案生成 | 1 小时 25 分 | 4 小时 03 分 | $2.86\times$ |
| 总计 | 7 小时 31 分 | 22 小时 30 分 | $2.99\times$ |

MemLACE 将总系统运行时间减少了 66.6%，即 $2.99\times$ 加速。最大的节省发生在记忆构建阶段（$3.02\times$），这是 MemLACE 采用有界整合和局部批量修复的阶段，而不是 Hindsight 使用的昂贵的全局反思阶段。

### V-B StructMemEval 结果

*StructMemEval* 基准测试的结果见表 III。我们将 MemLACE 与 Mem-Agent [^19]（在 *StructMemEval* [^14] 上评估的记忆系统中最强的）进行比较，使用 GPT-5.5 作为骨干 LLM。当至少一半的问题被判断为正确时，场景被视为已解决，表中报告每个子任务已解决场景的比例及其宏平均值。

表 III：使用 GPT-5.5 作为 LLM 的 *StructMemEval* 结果（百分比）

| 方法 | 状态跟踪 | 树形推理 | 计数推理 | 推荐 | 整体 |
| --- | --- | --- | --- | --- | --- |
| Mem-Agent | 57.00 | 50.00 | 0.00 | 33.00 | 35.00 |
| MemLACE | 100.00 | 100.00 | 0.00 | 8.33 | 52.08 |

表 IV：使用 Qwen3.5-9B 在 *BEAM* 100K 上的消融研究结果（百分比），包括与完整 MemLACE 配置的绝对变化（$\Delta$）。组合变体使用紧凑合并并禁用两个重排序器、批量演化、时序感知和生命周期扩展。

| 变体 | 弃权 | 矛盾解决 | 事件排序 | 信息抽取 | 指令遵循 | 知识更新 | 多跳推理 | 偏好遵循 | 摘要生成 | 时序推理 | 整体 | $\Delta$ |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 完整 MemLACE | 71.3 | 40.3 | 25.6 | 55.9 | 72.5 | 51.9 | 55.3 | 84.4 | 35.5 | 26.3 | 51.9 | – |
| 不使用两个重排序器 | 70.0 | 39.1 | 23.4 | 57.9 | 63.8 | 56.3 | 50.8 | 80.6 | 37.3 | 27.5 | 50.7 | \-1.23 |
| 紧凑合并 | 71.3 | 44.1 | 24.7 | 54.8 | 71.3 | 53.8 | 43.0 | 83.8 | 34.4 | 23.8 | 50.5 | \-1.43 |
| 不使用批量演化 | 72.5 | 36.9 | 24.1 | 56.5 | 60.6 | 55.0 | 48.2 | 83.3 | 38.1 | 26.9 | 50.2 | \-1.68 |
| 不使用时序感知 | 72.5 | 26.6 | 23.8 | 54.4 | 67.5 | 48.8 | 46.9 | 75.6 | 37.0 | 16.3 | 46.9 | \-4.97 |
| 不使用生命周期扩展 | 73.8 | 40.3 | 23.4 | 47.8 | 69.4 | 35.0 | 42.3 | 85.8 | 35.9 | 13.8 | 46.7 | \-5.16 |
| 组合移除 | 67.5 | 23.1 | 25.2 | 48.5 | 69.4 | 36.3 | 37.6 | 78.8 | 35.9 | 11.3 | 43.3 | \-8.55 |

MemLACE 比 Mem-Agent 高出 17 个百分点以上。MemLACE 解决了所有 14 个状态跟踪场景和所有 10 个基于树的场景，而 Mem-Agent 分别为 57.00% 和 50.00%。状态跟踪结果直接受益于我们提出的记忆表示：取代链接保留每个状态，活跃头管理解析当前记忆，从而使对当前状态和历史问题的回答都正确。基于树的结果更值得注意，因为它需要重构层次关系，这个设置通常与基于图的记忆而不是扁平文本存储相关联。MemLACE 从原子关系记忆、结构化检索和证据单元分组重构查询的层次结构，为答案模型提供局部相关的依赖关系，而不是全面的层次知识图谱。两个族的完美准确性将宏平均值提升至 52.08%，与 Mem-Agent 的差距完全由这两种结构化的、演化状态的任务类型驱动。

计数和推荐结果确定了框架的针对性扩展机会。两种方法都没有解决基于计数的场景。在推荐中，MemLACE 正确回答了 $32.2\%$ 的单个问题（根据问题级评判输出计算），而在基准测试的 $50\%$ 正确性阈值下场景级达到 $8.33\%$。这些任务依赖于许多分布式偏好信号的全局数值累积或排名，而 MemLACE 旨在保留演化证据片段之间的有效性、溯源和依赖关系。专用的聚合算子，例如调用计算器或代码执行工具，可以补充 MemLACE 生成的证据单元，而无需更昂贵的全局记忆架构。
## VI 消融实验

我们进行了消融实验以深入理解 MemLACE 各个组件的重要性和实证影响。我们通过在完整的 *BEAM* 100K 子集上使用 Qwen3.5-9B 评估 MemLACE 的变体来分离每个组件的贡献。每次运行仅改变一个组件，除了 *组合移除* 变体，该变体使用紧凑合并策略并禁用两个重排序器、批量演化、时序感知和生命周期扩展。表 IV 报告了每个变体的类别级结果。

生命周期扩展和时序感知导致了最大的两项性能下降，但它们的影响集中在不同的能力上，这表明它们解决了不同的失效模式。一方面，移除生命周期扩展（$-5.16$）使活跃记忆检索保持完好，但阻止其遍历取代关系和矛盾关系链接，性能损失集中在需要同时使用早期状态和当前状态的类别上：知识更新（$51.9\rightarrow 35.0$）、多跳推理（$55.3\rightarrow 42.3$）和时序推理（$26.3\rightarrow 13.8$）。矛盾解决在报告的精度上保持不变（两者均为 $40.3$），这表明相关的冲突记忆即使在没有矛盾关系链接扩展的情况下，也经常作为活跃锚点被独立检索到。另一方面，移除时序感知（$-4.97$）会降低矛盾解决（$40.3\rightarrow 26.6$）、偏好遵循（$84.4\rightarrow 75.6$）和时序推理（$26.3\rightarrow 16.3$）的性能。这里的时序感知指的是 MemLACE 在整合和排序记忆时使用基于证据的时序元数据（$\tau_{i}$），例如事件时间和有效期，从而将有序的时间变化与真正的冲突区分开来；如果没有时序感知，有效的更新更容易被误读为矛盾。因此，这两个组件不可互换：连接性决定检索哪些相关记忆，而时序基础决定记忆之间的差异是被理解为真正的矛盾还是有序的变化。

其余组件导致的准确度下降较小。受影响的类别阐明了每个组件的贡献。移除批量演化（$-1.68$）对指令遵循（$72.5\rightarrow 60.6$）和多跳推理（$55.3\rightarrow 48.2$）影响最大，这与其恢复跨条目关系的作用一致，这些条目由单决策整合分别处理。移除两个重排序器（$-1.23$）产生最小的性能下降，尽管指令遵循从 $72.5$ 降至 $63.8$，这与一个对已检索证据重新加权而不改变存在哪些证据或关系的组件一致。合并策略的比较最具诊断性：紧凑合并策略用单个合成记忆替代默认的链接合并条目，改善了矛盾解决（$40.3\rightarrow 44.1$），但显著降低了多跳推理（$55.3\rightarrow 43.0$），净下降 1.43 个百分点。因此，将证据整合到一个条目中在单个协调陈述足够时有帮助，但丢弃了多跳问题所依赖的独立溯源和措辞。MemLACE 中应用的默认链接合并策略实现了更好的权衡。

组合移除将总体得分降至 $43.3\%$，这比任何单个消融实验的下降都更大。我们注意到，这种组合下降小于各个单独下降的总和，表明组件部分重叠，同时仍贡献可分离的效果。性能下降集中在演化和关系依赖的类别上，即矛盾解决（$23.1$）、知识更新（$36.3$）、多跳推理（$37.6$）和时序推理（$11.3$），而事件排序（$25.2$）和摘要生成（$35.9$）仍接近完整配置。

## VII 结论

我们提出了 MemoryLACE（MemLACE），这是一个长期记忆框架，通过连接重复、取代和矛盾记忆的稀疏生命周期关系来表示文本证据的演化，同时保留其原始溯源。通过检索和推理关系感知的证据单元而非孤立的记忆，MemLACE 使语言模型能够在统一的检索管道内解释当前、历史、支持和冲突的证据。在 BEAM 和 StructMemEval 上，MemLACE 在相同主干模型比较中实现了最强的整体性能，同时相对于 Hindsight（最强的反思型记忆基线）大幅减少了运行时间。消融研究进一步表明，生命周期扩展和时序感知占据了这些增益的大部分，提供了实证证据，表明显式建模文本证据的局部生命周期足以恢复通常与更重量级记忆架构相关的大部分推理收益。这些发现表明，在评估的设置中，长期记忆的主要挑战不是更丰富的全局结构，而是保留证据如何随时间演化。因此，未来的工作可以在保持相同轻量级记忆表示的同时，通过聚合、计数和数值推理的专用算子来扩展这个生命周期感知接口。

[^1]: Y. Hu, S. Liu, Y. Yue, G. Zhang, B. Liu, F. Zhu, J. Lin, H. Guo, S. Dou, Z. Xi, et al., "Memory in the Age of AI Agents," arXiv preprint arXiv:2512.13564, 2025.

[^2]: P. Lewis, E. Perez, A. Piktus, F. Petroni, V. Karpukhin, N. Goyal, H. Kuttler, M. Lewis, W. Yih, T. Rocktaschel, S. Riedel, and D. Kiela, "Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks," in Advances in Neural Information Processing Systems, 2020.

[^3]: J. S. Park, J. C. O'Brien, C. J. Cai, M. R. Morris, P. Liang, and M. S. Bernstein, "Generative Agents: Interactive Simulacra of Human Behavior," arXiv preprint arXiv:2304.03442, 2023.

[^4]: C. Packer, S. Wooders, K. Lin, V. Fang, S. G. Patil, I. Stoica, and J. E. Gonzalez, "MemGPT: Towards LLMs as Operating Systems," arXiv preprint arXiv:2310.08560, 2023.

[^5]: J. Liu, Y. Su, P. Xia, S. Han, Z. Zheng, C. Xie, M. Ding, and H. Yao, "SimpleMem: Efficient Lifelong Memory for LLM Agents," arXiv preprint arXiv:2601.02553, 2026.

[^6]: Z. Pan, Q. Wu, H. Jiang, X. Luo, H. Cheng, D. Li, Y. Yang, C.-Y. Lin, H. V. Zhao, L. Qiu, and J. Gao, "On Memory Construction and Retrieval for Personalized Conversational Agents," arXiv preprint arXiv:2502.05589, 2025.

[^7]: R. Salama, J. Cai, M. Yuan, A. Currey, M. Sunkara, Y. Zhang, and Y. Benajiba, "MemInsight: Autonomous Memory Augmentation for LLM Agents," in Proceedings of EMNLP, 2025, pp. 33136–33152.

[^8]: S. Zhou and J. Han, "A Simple Yet Strong Baseline for Long-Term Conversational Memory of LLM Agents," arXiv preprint arXiv:2511.17208, 2025.

[^9]: W. Xu, Z. Liang, K. Mei, H. Gao, J. Tan, and Y. Zhang, "A-MEM: Agentic Memory for LLM Agents," in Advances in Neural Information Processing Systems, 2025.

[^10]: K. Li, X. Yu, Z. Ni, Y. Zeng, Y. Xu, Z. Zhang, X. Li, J. Sang, X. Duan, X. Wang, C. Liu, and J. Tan, "TiMem: Temporal-Hierarchical Memory Consolidation for Long-Horizon Conversational Agents," arXiv preprint arXiv:2601.02845, 2026.

[^11]: N. Zhang, X. Yang, Z. Tan, W. Deng, and W. Wang, "HiMem: Hierarchical Long-Term Memory for LLM Long-Horizon Agents," arXiv preprint arXiv:2601.06377, 2026.

[^12]: K. T.-i. Ong, N. Kim, M. Gwak, H. Chae, T. Kwon, Y. Jo, S.-w. Hwang, D. Lee, and J. Yeo, "Towards Lifelong Dialogue Agents via Timeline-Based Memory Management," in Proceedings of NAACL, 2025, pp. 8631–8661.

[^13]: M. Tavakoli, A. Salemi, C. Ye, M. Abdalla, H. Zamani, and J. R. Mitchell, "Beyond a Million Tokens: Benchmarking and Enhancing Long-Term Memory in LLMs," arXiv preprint arXiv:2510.27246, 2025.

[^14]: A. Shutova, A. Olenina, I. Vinogradov, and A. Sinitsin, "Evaluating Memory Structure in LLM Agents," arXiv preprint arXiv:2602.11243, 2026.

[^15]: C. Latimer, N. Boschi, A. Neeser, C. Bartholomew, G. Srivastava, X. Wang, and N. Ramakrishnan, "Hindsight is 20/20: Building Agent Memory that Retains, Recalls, and Reflects," arXiv preprint arXiv:2512.12818, 2025.

[^16]: Z. Tan, J. Yan, I-H. Hsu, R. Han, Z. Wang, L. Le, Y. Song, Y. Chen, H. Palangi, G. Lee, et al., "In Prospect and Retrospect: Reflective Memory Management for Long-Term Personalized Dialogue Agents," in Proceedings of ACL, 2025, pp. 8416–8439.

[^17]: P. Chhikara, D. Khant, S. Aryan, T. Singh, and D. Yadav, "Mem0: Building Production-Ready AI Agents with Scalable Long-Term Memory," arXiv preprint arXiv:2504.19413, 2025.

[^18]: Z. Li, C. Xi, C. Li, D. Chen, B. Chen, S. Song, S. Niu, H. Wang, J. Yang, C. Tang, et al., "MemOS: A Memory OS for AI System," arXiv preprint arXiv:2507.03724, 2025.

[^19]: A. Tekparmak and O. Kaya, "mem-agent: Equipping LLM Agents with Memory Using RL," Hugging Face Community Article, Oct. 2025. \[Online\]. Available: https://huggingface.co/blog/driaforall/mem-agent-blog

[^20]: A. Maharana, D.-H. Lee, S. Tulyakov, M. Bansal, F. Barbieri, and Y. Fang, "Evaluating Very Long-Term Conversational Memory of LLM Agents," in Proceedings of ACL, 2024, pp. 13851–13870.

[^21]: D. Wu, H. Wang, W. Yu, Y. Zhang, K.-W. Chang, and D. Yu, "LongMemEval: Benchmarking Chat Assistants on Long-Term Interactive Memory," in Proceedings of ICLR, 2025.

[^22]: H. Tan, Z. Zhang, C. Ma, X. Chen, Q. Dai, and Z. Dong, "MemBench: Towards More Comprehensive Evaluation on the Memory of LLM-Based Agents," in Findings of ACL, 2025.

[^23]: T. Wei, N. Sachdeva, B. Coleman, Z. He, Y. Bei, X. Ning, M. Ai, Y. Li, J. He, E. H. Chi, et al., "Evo-Memory: Benchmarking LLM Agent Test-Time Learning with Self-Evolving Memory," arXiv preprint arXiv:2511.20857, 2025.

[^24]: P. Rasmussen, P. Paliychuk, T. Beauvais, J. Ryan, and D. Chalef, "Zep: A Temporal Knowledge Graph Architecture for Agent Memory," arXiv preprint arXiv:2501.13956, 2025.

[^25]: G. V. Cormack, C. L. A. Clarke, and S. Büttcher, "Reciprocal Rank Fusion Outperforms Condorcet and Individual Rank Learning Methods," in Proceedings of the 32nd International ACM SIGIR Conference on Research and Development in Information Retrieval, 2009, pp. 758–759.

[^26]: Qwen Team, "Qwen3.5: Towards Native Multimodal Agents," 2026. \[Online\]. Available: https://qwen.ai/blog?id=qwen3.5

[^27]: OpenAI, "GPT-5.5 System Card," 2026. \[Online\]. Available: https://deploymentsafety.openai.com/gpt-5-5

[^28]: OpenAI, "GPT-4o mini: Advancing Cost-Efficient Intelligence," 2024. \[Online\]. Available: https://openai.com/index/gpt-4o-mini-advancing-cost-efficient-intelligence/

[^29]: Sentence-Transformers, "Cross-Encoder for MS MARCO: cross-encoder/ms-marco-MiniLM-L6-v2," Hugging Face. \[Online\]. Available: https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2

[^30]: Y. Zhang, M. Li, D. Long, X. Zhang, H. Lin, B. Yang, P. Xie, A. Yang, D. Liu, J. Lin, et al., "Qwen3 Embedding: Advancing Text Embedding and Reranking Through Foundation Models," arXiv preprint arXiv:2506.05176, 2025.
