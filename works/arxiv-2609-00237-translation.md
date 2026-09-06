---
sourceTitle: "Learning What to Retain: Gated-Memory Routing for Efficient Collaboration in Multi-Agent LLM Systems"
sourceUrl: "https://arxiv.org/html/2609.00237v1"
title: "学习保留什么：多智能体LLM系统中高效协作的门控记忆路由"
author: "Rakibul Hasan Rajib, Mengxin Zheng, Qian Lou"
requestedUrl: "https://arxiv.org/abs/2609.00237"
adapter: "generic"
capturedAt: "2026-09-06T13:42:24.277Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "zh-CN"
sourceLanguage: "en"
pipelineRunId: "20260906"
pipelineSource: "translate/20260906/works-ready/arxiv-2609-00237-translation.md"
sourceFigureCount: null
---

# 学习保留什么：多智能体LLM系统中高效协作的门控记忆路由

Rakibul Hasan Rajib    Mengxin Zheng    Qian Lou 单位：中佛罗里达大学

###### 摘要

基于大语言模型（LLM）的多智能体系统（multi-agent systems）通过编排（orchestration）多个智能体（agents）的配置和协作方式来解决复杂推理问题。其中一个核心挑战是如何根据不断演变的协作状态来调整编排策略。仅基于查询（query）的路由（routing）无法适应中间进展或错误，这会损害准确性。而基于完整执行历史的路由虽然提供了这些缺失的上下文，但却迫使后续决策处理每一个先前步骤，包括冗余或低价值的步骤。这造成了*执行历史过载（execution-history overload）*，导致成本激增。有效的编排需要一种紧凑的状态表示，既能捕获有用的进展，又不会积累冗余上下文。我们提出了门控记忆路由（Gated-Memory Routing），该方法基于查询和学习得到的执行记忆（execution memory）来决策。通过学习的*记忆写入门（Memory Write Gate）*仅提交非冗余的推理步骤（reasoning steps），而学习的*检索门（Retrieval Gate）*为每个智能体提供紧凑且相关的子集，使每个决策都基于清晰、信息丰富的状态。在每一步中，系统根据该记忆选择下一个角色（role）和骨干模型（backbone），同时*自适应停止控制器（Adaptive Halting Controller）*在记忆包含足够证据后停止执行。在五个推理和代码生成基准测试中，我们的框架既有效又高效：达到最佳平均准确率，比最强基线高出$2.44$个百分点，同时相对于该基线将HumanEval推理成本降低了$31.9\%$。代码可在 [https://github.com/rajibrhasan/gated-memory-routing](https://github.com/rajibrhasan/gated-memory-routing) 获取。

## 1 引言

![Refer to caption](works/imgs/arxiv-2609-00237/img-001-gated_memory_routing.png)

(a) 完整历史路由（Full-History Routing）

基于大语言模型（LLM）的多智能体系统已成为处理复杂推理的强大范式：通过将问题分解给专门化、批评或扩展彼此推理的智能体，它们在推理和代码生成基准测试中取得了优异表现[^6] [^21] [^41] [^28]。其有效性不仅取决于底层LLM，还取决于执行的*编排*方式：调用多少个智能体、分配哪些角色、哪个骨干模型驱动每个智能体，以及每个智能体可以看到什么。这些决策构成了*路由*问题，决策质量决定了协作是产生真正的推理增益还是冗余计算。

早期的多智能体系统通过固定的手工设计来解决路由问题，实例化预定义的智能体，手动指定角色和静态协作模式，这些模式在不同查询间保持不变[^15] [^27] [^19] [^8] [^33]。为了放松这种刚性，后续工作通过优化或剪枝通信图来使交互结构自适应[^43] [^39] [^31] [^22]，端到端路由器直接从查询配置智能体数量、角色和骨干模型[^38]。这些*仅基于查询*的路由器在任何智能体产生推理之前就做出路由决策，因此无法响应部分进展、错误或解决方案中出现的缺口。最近的一个替代方案是基于展开的执行过程进行路由决策，根据不断演变的任务状态对智能体进行排序[^7]。然而，当这种演变状态在很少过滤的情况下向前传递时，每个决策必须对一个不加区分、不断增长的上下文进行推理，该上下文混合了有用证据与冗余或错误的推理；这种*完整历史路由*使下游智能体暴露于低价值上下文，并导致推理成本激增。

这两种方法有相反的局限性：仅基于查询的条件观察过少，在执行开始前就做出承诺，这损害了准确性；而基于完整执行历史的条件（图11(a)）观察过多，迫使每个决策处理未经过滤且不断增长的轨迹（trajectory），这导致成本激增。路由器应该学习保留什么、呈现什么以及如何对结果状态采取行动。这促使我们基于*结构化的选择性记忆*进行路由决策（图11(b)）：系统基于门控记忆（gated memory）动态路由，仅向下游智能体暴露与步骤相关的上下文，并仅提交值得保留的推理步骤。这些决策紧密耦合：低质量的写入会污染后续检索，过于宽泛的检索会分散下游智能体的注意力，而固定深度的执行要么过早停止，要么在额外推理不太可能有帮助后继续消耗计算资源。

基于这一观点，我们引入了门控记忆路由（Gated-Memory Routing）框架，其中学习得到的门控执行记忆作为每个路由决策所依据的共享状态。单个联合训练的路由器通过互补组件对其进行操作：*历史感知角色分配器（History-Aware Role Allocator）*和*LLM路由器*选择智能体及其骨干模型，*检索门*呈现记忆的紧凑、与步骤相关的子集，*记忆写入门*仅提交高效用、非冗余的推理步骤，*自适应停止控制器*决定何时门控状态足以停止。因为路由由这个门控记忆而非原始历史驱动，交互结构在执行期间动态涌现。

#### 贡献

- 基于学习的门控记忆的路由。我们将多智能体编排重新定义为基于学习的选择性执行记忆的路由：每一步基于过滤后的任务相关状态进行决策，而不是仅基于查询（仅基于查询）或原始执行历史（完整历史）。
- 记忆管理和预算感知停止。学习的写入门和检索门控制记忆存储和呈现的内容，保持状态紧凑且高信号，而预算感知的停止策略利用这种清晰状态来控制推理深度从而控制成本，所有这些都在组相对、成本感知目标下与角色和骨干模型路由一起端到端训练。
- 实证有效性和效率。在MATH、GSM-Hard、MBPP、HumanEval和MMLU-Pro上，门控记忆路由达到最佳平均准确率，比最强基线高出$2.44$个百分点，同时相对于该基线将HumanEval推理成本降低$31.9\%$。

## 2 相关工作

#### 固定和基于角色的多智能体系统

代表性的基于LLM的多智能体系统通过预定义角色和静态交互图来设计协作。MetaGPT[^15]通过标准操作程序强制执行基于角色的工作流，而ChatDev[^27]将软件开发建模为固定的线性链。这些系统展示了专业化的价值，但它们的通信模式在执行开始前就已固定，无法随执行展开调整参与的智能体、上下文或深度。

#### 自适应拓扑和图优化

几种方法通过调整交互结构或优化通信图使工作流更加灵活。GPTSwarm[^43]通过可学习的提示词（prompting）优化编排，AFlow[^40]搜索可执行工作流。AgentPrune[^39]和AgentDropout[^31]通过从预定义模板剪枝连接或智能体来诱导稀疏性。DyLAN[^22]更进一步，通过同行评估和共识在推理期间剪枝低贡献智能体，OMAC[^20]联合优化智能体功能和协作结构。这些方法通过优化哪些智能体参与以及它们如何连接来提高灵活性，但它们没有学习后续编排决策应该基于哪些中间信息；例如，DyLAN通过移除智能体来适应，同时仍然转发剩余智能体的未过滤输出。

#### 查询级LLM和多智能体系统路由

LLM路由优化模型成本和能力之间的权衡。RouteLLM[^25]、RouterDC[^5]、R2-Router[^35]、HW-Router[^16]、Securerouter[^42]和FrugalGPT[^3]将每个查询路由到成本效益高的模型。在多智能体系统中，MASRouter[^38]训练强化学习（RL）策略从输入查询配置执行组件，包括智能体数量、角色分配和骨干模型选择。这些方法使路由更具成本意识和任务适应性，但它们的决策主要基于查询而非展开的执行轨迹。因此，它们无法根据中间轨迹元素的质量、新颖性或冗余性修正编排。

#### 基于执行历史的路由

最近的工作通过基于展开的执行状态进行编排决策来解决仅基于查询路由的局限性。演化编排（Evolving Orchestration）[^7]使用强化学习训练集中式编排器，从演化的执行状态中选择智能体，并通过指定的停止动作终止。这使得路由能够响应执行，但该状态保留了积累的轨迹且过滤有限，因此中间元素被传递给后续决策。这种完整历史路由会随着执行深入导致执行历史过载，迫使后续决策处理冗余、噪声或低效用的中间内容。我们的框架通过门控执行记忆进行路由，基于过滤后的状态而非未过滤的历史进行每个决策，在表1的基准测试中平均比演化编排高出$2.44$个百分点。我们的自适应停止也与自适应计算[^12]和早期退出推理相关，后者学习何时在单个模型内停止计算；相比之下，我们的方法基于门控记忆状态停止多智能体协作。

#### 记忆优化的智能体架构

记忆管理是智能体系统的核心组件。MemGPT[^26]通过虚拟记忆层次结构将信息分页进出上下文，AIOS[^23]将记忆作为智能体的操作系统级共享资源管理，而A-mem[^34]和MM[^13]等系统通过分类和检索组织记忆。Memory-R1[^36]使用强化学习训练单个智能体的策略，以在外部存储上写入和检索长期记忆。这些系统主要将记忆视为存储和检索基础设施，在上下文预算下优化应该保留或召回哪些信息。相比之下，门控记忆路由将查询内的多智能体轨迹的执行记忆视为主动控制信号：写入和检索决策与角色分配、骨干模型路由和停止在任务级奖励下联合训练，因此记忆不仅提供上下文，还决定谁下一个行动、他们读取什么以及何时停止协作。

## 3 方法论

图2：门控记忆路由框架。在每一步$t$，系统从查询和当前执行记忆构造状态$s_{t}=(q,S_{t-1})$。角色分配器和LLM路由器配置下一个智能体，检索门提供相关的记忆上下文，写入门决定新执行记录是否进入记忆。停止控制器要么继续循环，要么将存储的记录传递给聚合器LLM以生成最终答案。

### 3.1 问题定义

我们将门控记忆路由形式化为智能体专业化集合$\mathcal{R}$、异构LLM骨干模型池$\mathcal{M}$和单个查询执行内维护的执行记忆$S_{t}$上的顺序决策过程。在步骤$t$，可观察状态为$s_{t}=(q,S_{t-1})$，其中$S_{t-1}$保存先前步骤保留的执行记录。系统选择专业化$r_{t}\in\mathcal{R}$和骨干模型$m_{t}\in\mathcal{M}$，检索上下文子集$C_{t}\subseteq S_{t-1}$，生成推理步骤$y_{t}$，并决定是否提交记录$e_{t}=(r_{t},m_{t},y_{t})$，因此记忆演化为轨迹的门控子集，$S_{t}\subseteq\{e_{i}\}_{i=1}^{t}$。当停止策略触发或达到最大深度$\phi$时，过程在实现深度$L\in\{1,\dots,\phi\}$处终止；因为停止在每一步之后评估，至少总有一个智能体会行动。然后聚合器从终端状态$S_{L}$产生最终答案。在全文中，粗体表示量的冻结句子嵌入（embedding）（例如，$\mathbf{q}=\operatorname{enc}(q)$）。

将$\tau_{<t}=\{e_{i}\}_{i=1}^{t-1}$写作步骤$t$之前的完整原始轨迹，路由策略在每个决策看到的状态上有所不同：*仅基于查询*的路由仅基于$q$决策，*完整历史*路由基于$q$和整个$\tau_{<t}$，*门控记忆*路由基于$s_{t}=(q,S_{t-1})$，将查询与从$\tau_{<t}$派生的学习选择性记忆配对，该记忆仅保留选定的记录。

### 3.2 框架概述

图2展示了门控记忆路由。其核心对象是每个决策所依据的门控执行记忆$S_{t}$。单个联合训练的路由器通过互补组件对其进行操作：*记忆写入门*（第3.6节）和*检索门*（第3.5节）保持记忆高信号，因此*历史感知角色分配器*（第3.3节）和*LLM路由器*（第3.4节）从门控执行状态中选择，而*自适应停止控制器*（第3.7节）读取该状态以决定何时停止，使深度从而成本自适应。因为记忆保持紧凑且可信，它可以早期停止而不会产生完整历史路由带来的过载。轨迹使用单一奖励进行端到端训练，该奖励权衡答案质量与成本（第3.8节）；编码器和表示见附录8。

### 3.3 历史感知角色分配器

角色分配决定每一步由哪个智能体专业化角色来执行。我们的分配器不是仅从查询做出决策或对完整原始轨迹做出反应，而是基于当前状态$s_{t}=(q,S_{t-1})$进行决策，使下一个专业化角色能够补充已保留的解决方案状态，而非响应每个中间步骤。

因为批评者、验证者或调试器等专业化具有语义结构而不是可互换的ID，我们通过其文本描述而不是分类标签表示每个角色。该描述通过变分自编码器（VAE）[^18]编码并投影到连续潜在角色嵌入$\mathbf{r}_{i}$。状态编码器将$s_{t}=(q,S_{t-1})$映射到上下文向量$\mathbf{c}_{t}$，分配器在可用角色$\mathcal{R}$上定义随机策略：

$$
\pi_{r}(r_{i}\mid s_{t})=\frac{\exp(\mathbf{c}_{t}^{\top}\mathbf{r}_{i})}{\sum_{r_{j}\in\mathcal{R}}\exp(\mathbf{c}_{t}^{\top}\mathbf{r}_{j})}.
$$

该策略选择其潜在描述最匹配查询和当前记忆状态的专业化，支持跨相关角色的迁移，并可扩展到新描述的专业化而无需更改路由接口。

### 3.4 LLM路由器

骨干模型选择将当前推理需求与模型的能力和成本匹配。因为这种需求取决于所选角色和记忆中已有的进展（困难步骤可能需要更强的模型，而记忆可能已经为更便宜的模型提供了足够的指导），我们将LLM路由建模为当前状态$s_{t}$上的角色条件策略，而不是查询级选择。

路由器通过学习投影将状态上下文$\mathbf{c}_{t}$与所选角色表示结合，形成角色条件上下文$\mathbf{u}_{t}$。每个候选LLM由连续潜在能力向量$\mathbf{m}_{i}$表示，该向量使用与角色分配器相同的描述编码方案从其自然语言描述派生，而不是固定索引。路由器根据以下方式采样骨干模型：

$$
\pi_{m}(m_{i}\mid s_{t},r_{t})=\frac{\exp(\mathbf{u}_{t}^{\top}\mathbf{m}_{i})}{\sum_{m_{j}\in\mathcal{M}}\exp(\mathbf{u}_{t}^{\top}\mathbf{m}_{j})}.
$$

这使系统能够将每一步路由到其描述能力与当前角色和记忆状态匹配的模型。

### 3.5 检索门

即使是选择性记忆也不应该整体暴露给每个智能体：许多保留的记录属于其他子问题或与即将行动的智能体无关的角色，因此传递所有记录会增加令牌（token）成本并掩盖重要条目。固定的top-$k$检索器同样僵化，因为某些步骤需要广泛的上下文，而其他步骤需要一条记录或无记录。因此，*检索门*将上下文构建视为步骤自适应选择，独立决定每条记录是否呈现。

每条存储的记录由嵌入$\mathbf{v}_{j}$总结，该嵌入融合其角色潜在、骨干模型潜在和其响应的投影，当前步骤通过查询与刚选择的角色和骨干模型的类似融合形成检索查询$\mathbf{p}_{t}$。因此，门询问此配置的步骤应该读取哪些先前记录：对于记录$j$，检索logit和二元决策为

$$
\ell_{t,j}=\mathbf{p}_{t}^{\top}\mathbf{v}_{j},\qquad z_{t,j}\sim\mathrm{Bernoulli}(\sigma(\ell_{t,j})),
$$

检索的上下文为

$$
C_{t}=\{e_{j}\in S_{t-1}:z_{t,j}=1\}.
$$

因为抽样是独立的，$C_{t}$的大小可变，当记忆大部分不相关时收缩为空，当几条记录与步骤相关时扩展。独立性使每个决策保持局部；记录间的冗余在写入时被抑制（第3.6节）。门本身没有成本项：检索更多记录会延长智能体提示词，仅通过轨迹奖励支付（第3.8节）。

### 3.6 记忆写入门

系统写入记忆的内容决定了后续所有决策的状态基础。如果追加每个中间元素，门控记忆就会退化回完整历史路由，冗余记录会充斥记忆并稀释检索质量。因此，*记忆写入门*将记忆构建视为选择性决策而非默认追加：新记录应仅在与任务相关且相对于已存储记录具有新颖性时才进入记忆。

我们使用最大边际相关性（Maximal Marginal Relevance，MMR）准则[^2]对这种相关性-新颖性权衡进行评分，但用学习的随机组件替换其固定组件。设$\mathbf{c}_{t}$表示当前上下文状态（第3.3节），$\mathbf{y}_{t}$表示新推理步骤的嵌入，$\{\mathbf{y}_{j}\}$表示已存储步骤的嵌入，设$\mathrm{sim}(\cdot,\cdot)$为在这些冻结嵌入的学习投影空间中计算的余弦相似度，因此相关性和新颖性的几何结构是通过训练学习的而非预先设定的。写入得分为

$$
\omega_{t}=\lambda\,\mathrm{sim}(\mathbf{y}_{t},\mathbf{c}_{t})-(1-\lambda)\max_{j:e_{j}\in S_{t-1}}\mathrm{sim}(\mathbf{y}_{t},\mathbf{y}_{j}),
$$

其中学习系数$\lambda\in(0,1)$平衡相关性与已存储记录的冗余性；当记忆为空时新颖性项被丢弃，因此第一条记录仅根据相关性被接纳。我们不像确定性MMR那样贪婪地保留得分最高的记录，而是对写入决策$w_{t}\sim\mathrm{Bernoulli}(\sigma(\omega_{t}))$进行采样，使记忆构建在与路由决策相同的策略目标下可训练。新颖性准则控制记录间冗余，允许检索门（第3.5节）独立评分记录。因此，记忆保持为执行进展的紧凑表示，而不是积累成转录本。

### 3.7 自适应停止控制器

推理深度是成本的主要驱动因素，但从查询固定的深度在系统观察执行如何展开之前就承诺了这个预算。因此，我们使深度成为执行的结果：在每一步后，*自适应停止控制器*决定记忆是否包含足够的聚合证据或另一个智能体应该行动。

最近的步骤是否仍在添加证据是单步快照无法捕获的趋势，因此控制器携带递归状态$\mathbf{h}^{\mathrm{halt}}_{t}=\mathrm{GRU}(\mathbf{h}^{\mathrm{halt}}_{t-1},\mathrm{enc}(S_{t}))$，该状态跨步骤集成写入后记忆的池化摘要，与查询注意的路由上下文$\mathbf{c}_{t}$分开保持。然后它采样停止动作

$$
h_{t}\sim\mathrm{Bernoulli}\!\left(\sigma\!\left(\mathrm{MLP}(\mathbf{h}^{\mathrm{halt}}_{t})\right)\right).
$$

因为决策仅在步骤的智能体执行后才评估，至少总有一个智能体会运行。如果$h_{t}=1$，存储的记录传递给聚合器LLM；否则执行继续到最大深度$\phi$。停止动作在与其他决策相同的轨迹级奖励下优化（第3.8节），因此推理深度与路由协同适应。

### 3.8 优化

路由堆栈耦合了几个离散随机决策（角色、骨干模型、检索、写入和停止），它们的数量随停止确定的深度而变化，因此我们使用策略梯度（policy gradients）优化轨迹，而不是通过采样动作反向传播。因为查询在难度上差异很大，单一轨迹基线噪声很大；我们使用$G$个每个查询的rollouts作为每查询基线，按照GRPO[^29]的精神，联合训练所有策略的组相对优势，无需学习的critic。

对于每个查询，我们采样$G$条仅在采样决策上不同的轨迹。轨迹$\tau_{i}$具有效用$u_{i}=R_{i}-\lambda_{c}\,\mathrm{Cost}(\tau_{i})$，其中$R_{i}\in\{0,1\}$是任务成功，$\mathrm{Cost}(\tau_{i})$总结每步骨干模型成本，$\lambda_{c}$设置准确率-成本权衡（附录9）。在其组内对每个效用进行中心化产生优势

$$
A_{i}=u_{i}-\frac{1}{G}\sum_{i^{\prime}\in\mathcal{G}(i)}u_{i^{\prime}},
$$

这是一个消除难度的每查询基线，无需critic。我们特意放弃通常的组内标准差归一化：当查询的rollouts共享几乎相同的奖励时，标准差接近零并从微不足道的成本差异中放大优势，而中心化优势保持良好缩放。相同的优势加权每个采样动作。设$\log\pi_{i}$为$\tau_{i}$中所有角色、骨干模型、检索、写入和停止动作的总和对数概率，目标为

$$
\mathcal{L}=-\mathrm{mean}_{i}\!\left[\log\pi_{i}\,\mathrm{sg}(A_{i})\right]+\alpha\,\mathcal{L}_{\mathrm{VAE}}-c_{H}\,\bar{H}(\pi),
$$

其中$\mathrm{sg}$是停止梯度，$\mathcal{L}_{\mathrm{VAE}}$正则化角色和骨干模型编码器（附录8），$\bar{H}(\pi)$是路由和停止策略的平均每步熵。熵项阻止过早的确定性行为；附录12通过实证验证训练的门不会崩溃为平凡的总是写入、从不写入、检索所有或从不检索的解决方案。LLM骨干模型和句子编码器被冻结，因此路由器是唯一训练的组件，由单个优化器联合更新。

## 4 实验设置

#### 数据集和基准测试

我们在五个跨越数学推理、程序合成和知识密集型问答的基准测试上进行评估：GSM-Hard[^10]、MATH[^14]、HumanEval[^4]、MBPP[^1]和MMLU-Pro[^30]。

#### 基线

我们的基线涵盖单模型推理；单智能体推理（CoT[^32]，Complex-CoT[^9]）；固定拓扑多智能体协作（MacNet-Chain、-Tree和-Complete[^28]）；自适应工作流优化（AFlow[^40]）；演化编排（Puppeteer[^7]）；以及仅基于查询的路由（MASRouter[^38]）。

#### LLM骨干模型

我们在五个开放权重LLM上进行路由：llama-3.2-3B、llama-3.1-8B[^11]、mistral-nemo-12B[^24]、qwen-2.5-14B和qwen-2.5-32B[^37]。这个3B-32B异构池允许路由器权衡能力和推理成本。为了量化准确率-成本权衡，我们为每个骨干模型分配与其参数数量成比例的价格，这是每令牌推理计算的硬件无关代理（附录9）。骨干模型能力描述列在附录16中。

### 4.1 实现细节

我们使用Adam优化器训练，学习率为$0.01$，GRPO组大小$G=6$，每批$16$个查询。我们设置最大深度$\phi=6$，成本惩罚$\lambda_{c}\in\{10,20,50\}$，熵系数$c_{H}=0.01$，VAE正则化器权重$\alpha=0.001$。对于固定拓扑多智能体基线，我们将智能体数量设置为等于我们的最大深度$\phi=6$，因此每种多智能体方法在相同的智能体预算下运行。我们使用与MASRouter[^38]相同的$26$个异构角色配置文件，跨越具有编译器访问权限的编程智能体到具有外部知识源的研究导向智能体；完整描述见附录14。对于最终聚合，我们使用查询推理步骤中最常选择的LLM骨干模型。聚合提示词提供在附录15中。

<table><tbody><tr><td>方法</td><td>LLM</td><td>多智能体</td><td>路由</td><td>MATH</td><td>GSM-Hard</td><td>MBPP</td><td>HumanEval</td><td>MMLU-Pro</td><td>平均</td></tr><tr><td rowspan="5">单LLM</td><td>llama-3.2-3B</td><td>✗</td><td>✗</td><td>43.27</td><td>25.85</td><td>52.20</td><td>62.79</td><td>34.00</td><td>43.62</td></tr><tr><td>llama-3.1-8B</td><td>✗</td><td>✗</td><td>43.75</td><td>39.87</td><td>57.60</td><td>69.78</td><td>48.25</td><td>51.85</td></tr><tr><td>mistral-nemo-12B</td><td>✗</td><td>✗</td><td>42.07</td><td>30.11</td><td>56.00</td><td>68.22</td><td>27.75</td><td>44.83</td></tr><tr><td>qwen-2.5-14B</td><td>✗</td><td>✗</td><td>75.72</td><td>64.58</td><td>71.80</td><td>82.95</td><td>65.25</td><td>72.06</td></tr><tr><td>qwen-2.5-32B</td><td>✗</td><td>✗</td><td>78.37</td><td>61.52</td><td>79.00</td><td>84.37</td><td>66.02</td><td>73.86</td></tr><tr><td rowspan="2">CoT <sup><a href="#fn:32">32</a></sup></td><td>qwen-2.5-14B</td><td>✗</td><td>✗</td><td>77.88</td><td>67.52</td><td>70.80</td><td>82.17</td><td>62.16</td><td>72.11</td></tr><tr><td>qwen-2.5-32B</td><td>✗</td><td>✗</td><td>78.85</td><td>64.56</td><td>77.20</td><td>85.15</td><td>68.41</td><td>74.83</td></tr><tr><td rowspan="2">Complex-CoT <sup><a href="#fn:9">9</a></sup></td><td>qwen-2.5-14B</td><td>✗</td><td>✗</td><td>75.96</td><td>66.76</td><td>70.40</td><td>80.62</td><td>63.07</td><td>71.36</td></tr><tr><td>qwen-2.5-32B</td><td>✗</td><td>✗</td><td>77.16</td><td>65.32</td><td>78.40</td><td>85.47</td><td>68.41</td><td>74.95</td></tr><tr><td rowspan="2">MacNet-Chain <sup><a href="#fn:28">28</a></sup></td><td>qwen-2.5-14B</td><td>✓</td><td>✗</td><td>73.80</td><td>59.75</td><td>82.66</td><td>86.82</td><td>61.48</td><td>72.90</td></tr><tr><td>qwen-2.5-32B</td><td>✓</td><td>✗</td><td>77.64</td><td>61.93</td><td>80.73</td><td>83.80</td><td>67.95</td><td>74.41</td></tr><tr><td rowspan="2">MacNet-Tree <sup><a href="#fn:28">28</a></sup></td><td>qwen-2.5-14B</td><td>✓</td><td>✗</td><td>76.68</td><td>60.32</td><td>79.84</td><td>82.95</td><td>60.68</td><td>72.09</td></tr><tr><td>qwen-2.5-32B</td><td>✓</td><td>✗</td><td>77.88</td><td>62.31</td><td>80.71</td><td>86.02</td><td>67.73</td><td>74.93</td></tr><tr><td rowspan="2">MacNet-Complete <sup><a href="#fn:28">28</a></sup></td><td>qwen-2.5-14B</td><td>✓</td><td>✗</td><td>77.16</td><td>59.00</td><td>80.65</td><td>84.50</td><td>61.48</td><td>72.56</td></tr><tr><td>qwen-2.5-32B</td><td>✓</td><td>✗</td><td>79.09</td><td>62.22</td><td>81.20</td><td>86.05</td><td>67.16</td><td>75.14</td></tr><tr><td rowspan="2">AFlow <sup><a href="#fn:40">40</a></sup></td><td>qwen-2.5-14B</td><td>✓</td><td>✗</td><td>63.46</td><td>58.24</td><td>70.00</td><td>85.27</td><td>64.66</td><td>68.33</td></tr><tr><td>qwen-2.5-32B</td><td>✓</td><td>✗</td><td>77.64</td><td>67.05</td><td>76.40</td><td>84.50</td><td>68.41</td><td>74.80</td></tr><tr><td rowspan="2">Puppeteer <sup><a href="#fn:7">7</a></sup></td><td>qwen-2.5-14B</td><td>✓</td><td>✗</td><td>75.00</td><td>65.91</td><td>72.58</td><td>83.59</td><td>65.23</td><td>72.46</td></tr><tr><td>qwen-2.5-32B</td><td>✓</td><td>✗</td><td>79.09</td><td>68.75</td><td>74.80</td><td>85.16</td><td>68.64</td><td>75.29</td></tr><tr><td>MASRouter <sup><a href="#fn:38">38</a></sup></td><td>LLM池</td><td>✓</td><td>✓</td><td>74.31</td><td>66.00</td><td>79.20</td><td>85.16</td><td>66.70</td><td>74.27</td></tr><tr><td>我们的方法</td><td>LLM池</td><td>✓</td><td>✓</td><td>79.33</td><td>70.55</td><td>79.60</td><td>89.84</td><td>69.32</td><td>77.73</td></tr></tbody></table>

表1：五个基准测试上的测试准确率（%）；MBPP和HumanEval报告pass@1。"多智能体"表示多智能体执行，"路由"表示在LLM骨干模型池上路由。最佳结果以粗体显示，次优结果带下划线。"LLM池"表示完整的五模型池。

## 5 结果### 5.1 性能分析

表1显示，门控记忆路由（Gated-Memory Routing）实现了最强的整体性能：它获得了最佳的平均准确率，并在五个基准测试中的四个上取得了最高结果，在平均水平上比最强基线提高了 $2.44$ 个百分点。在 GSM-Hard 和 HumanEval 上，提升最为显著，因为在这些任务中，中间推理质量和选择性上下文最为重要；唯一的例外是 MBPP，在该基准上，由 qwen-2.5-14B 驱动的固定多智能体链式拓扑在 pass@1 指标上略胜一筹，但在其他所有基准测试和平均水平上都落后。在 MBPP 上，我们的方法与 MASRouter 相当（$79.60$ vs. $79.20$），并领先于 Puppeteer-32B（$74.80$），而几个固定的 MacNet 配置得分最高。MBPP 的问题较短且相对统一，似乎从建立在强大代码模型上的固定流水线中受益，自适应编排的改进空间较小；门控记忆的优势在推理更长、更异构的场景中最为明显。

与我们的方法旨在改进的两种范式相比，对比最为鲜明。MASRouter 仅基于查询进行路由，在任何推理存在之前就提交每个决策，落后 $3.46$ 个百分点。Puppeteer 基于不断演化的执行状态编排智能体，但不在池中进行路由，每一步都在池中最大的骨干模型（qwen-2.5-32B）上运行，仍然落后 $2.44$ 个百分点。门控记忆路由在过滤后的状态上做出每个决策，在所有基准测试中都是三者中最准确的，即使它在异构池上进行路由，而不是单独依赖最大的模型。因此，这种提升不是原始规模的问题，而是随着轨迹展开，角色、骨干模型和记忆的协调程度如何。附录11报告了我们的方法和两个路由基线在三个训练种子上的均值和标准差；在每个种子下，这三种方法的排名完全相同。

图3：HumanEval 上的准确率与推理令牌成本，成本采用对数刻度。我们的方法位于帕累托前沿的高准确率端，在比较方法中实现了最高准确率，同时使用的推理成本远低于最强的多智能体和路由基线。

### 5.2 成本分析

图3将我们的方法置于 HumanEval 上准确率与推理成本的帕累托前沿上，其成本比 MASRouter 低 $43.86\%$，比 Puppeteer（qwen-2.5-32B）低 $31.9\%$，同时保持比两者更高的准确率，在成本和准确率上同时获得提升，而不是在两者之间权衡。附录10中的 GSM-Hard 前沿显示了相同的模式。附录9还报告了 HumanEval 和 MBPP 上每个查询的近似 FLOPs 和批次摊销的墙钟时间，给出了相同的排序。

这些节省来自于计算的分配方式。由于每个决策基于紧凑的门控记忆而不是完整的执行历史，停止控制器可以在该记忆携带足够证据时停止，因此简单查询会提前终止，只有困难查询才会深入运行。门控间接地发挥作用：干净的记忆使停止变得可信，并使下游智能体免受冗余上下文的影响，这些冗余上下文在完整历史路由下会使提示词膨胀。第5.5节直接比较了三种范式：门控记忆路由至少与完整历史路由一样准确，同时成本明显更低，并且比仅基于查询的路由更准确且更便宜。

### 5.3 消融研究

<table><tbody><tr><td rowspan="2">配置</td><td colspan="2">GSM-Hard</td><td colspan="2">HumanEval</td></tr><tr><td>准确率</td><td>成本</td><td>准确率</td><td>成本</td></tr><tr><td>完整系统</td><td>70.55</td><td>0.587</td><td>89.84</td><td>0.032</td></tr><tr><td>  w/o 角色分配器</td><td>68.37</td><td>0.400</td><td>85.94</td><td>0.043</td></tr><tr><td>  w/o LLM路由器</td><td>56.53</td><td>0.555</td><td>71.88</td><td>0.026</td></tr><tr><td>  w/o 检索门</td><td>69.22</td><td>0.488</td><td>85.94</td><td>0.034</td></tr><tr><td>  w/o 写入门</td><td>66.67</td><td>0.621</td><td>84.38</td><td>0.037</td></tr><tr><td>  w/o 停止机制</td><td>70.08</td><td>0.840</td><td>86.72</td><td>0.086</td></tr><tr><td>  w/o 两个记忆门</td><td>67.99</td><td>0.447</td><td>83.59</td><td>0.033</td></tr></tbody></table>

表2：留一消融实验。每行禁用一个路由模块，同时保持其他模块活跃。我们报告 GSM-Hard 和 HumanEval 上的准确率（%）和测试集总成本。

表2报告了留一消融实验，每个变体用默认值替换一个模块：*w/o 角色分配器*使用随机角色选择，*w/o LLM路由器*使用随机骨干模型选择，*w/o 检索门*向每个智能体暴露完整记忆，*w/o 写入门*将每个响应写入记忆，*w/o 停止机制*将每个查询运行到最大深度 $\phi$。这些影响清晰地沿着该方法所构建的分工进行划分。两个路由决策承载准确率：去除 LLM路由器是迄今为止最具破坏性的变化（GSM-Hard 上下降 $14.0$ 个百分点），去除角色分配器造成较小但一致的损失，因此将模型容量和专业化与当前状态相匹配是驱动答案质量的关键。

记忆门也通过记忆状态的质量服务于准确率：去除任一门都会降低准确率，因为未过滤的上下文稀释了每个智能体和路由器所依据的信息。同时禁用两个门（*w/o 两个记忆门*）在 GSM-Hard 上降低准确率 $2.56$ 个百分点，在 HumanEval 上降低 $6.25$ 个百分点，因此即使有路由器和角色分配器，选择性记忆也很重要。停止机制是控制成本的杠杆：没有它，推理成本在 GSM-Hard 上上升超过 $40\%$，在 HumanEval 上增加超过一倍，而准确率也会下降，因为大多数查询在深度限制之前就已解决，额外的步骤增加了计算却没有改进答案。*w/o 停止机制*变体还提供了与固定拓扑基线的等深度比较：执行所有六个步骤时，它在 GSM-Hard 上达到 $70.08$，高于所有 MacNet-32B 变体（$61.93$ – $62.31$，表1），成本更低（附录10），因为每个步骤仍然路由到适当的骨干模型，而不是最大的模型。停止机制还降低了训练时的计算量：禁用它会使训练推出步骤数在两个基准上增加约 $1.8\times$（附录13）。

图4：最大深度 $\phi$ 对 MATH 的影响：测试准确率（左轴）和每查询推理令牌成本（右轴）。$\phi=6$ 是论文其他部分使用的默认值。

### 5.4 深度预算的影响

图4在 MATH 上改变最大深度 $\phi$，同时保留自适应停止机制。准确率随预算增加而提高，但会饱和：大部分增益在 $\phi=6$ 时实现，从 $\phi=6$ 到 $\phi=10$ 不到一个百分点的提升，而成本持续攀升。小预算截断了困难问题上的有用推理，而较大预算主要增加成本，因为停止机制已经提前终止简单查询，无论上限如何。因此，默认的 $\phi=6$ 位于准确率-成本曲线的拐点附近，在预算开始购买成本多于准确率之前，捕获了几乎所有可达到的准确率。

### 5.5 路由范式比较

我们将门控记忆路由（Gated-Memory Routing）与其旨在改进的两种路由范式进行对比。仅基于查询的路由（Query-only routing）在执行开始之前从输入查询中固定每个决策；我们用 MASRouter 实例化它，这是我们基线中最强的仅基于查询的路由器。在完整历史路由（Full-history routing）下，每步的角色和骨干模型分配基于累积的历史，所有中间推理都作为上下文转发到下一个智能体。门控记忆路由是我们的完整系统。表3比较了这三者。

<table><tbody><tr><td></td><td colspan="2">GSM-Hard</td><td colspan="2">HumanEval</td></tr><tr><td>路由范式</td><td>准确率 (%)</td><td>成本</td><td>准确率 (%)</td><td>成本</td></tr><tr><td>仅基于查询（MASRouter）</td><td>66.00</td><td>1.012</td><td>85.16</td><td>0.057</td></tr><tr><td>完整历史</td><td>70.27</td><td>0.985</td><td>89.06</td><td>0.068</td></tr><tr><td>门控记忆（我们的）</td><td>70.55</td><td>0.587</td><td>89.84</td><td>0.032</td></tr></tbody></table>

表3：三种路由范式在 GSM-Hard 和 HumanEval 上的比较。

完整历史路由基于整个累积轨迹做出每个决策，增加了上下文长度和推理开销。额外的上下文在这里似乎并没有改善准确率：完整历史路由与精心策划的记忆大致持平（GSM-Hard 上 $70.27$ vs $70.55$，HumanEval 上 $89.06$ vs $89.84$），而门控记忆以明显更低的成本达到相当的准确率（GSM-Hard 上约 $40\%$，HumanEval 上超过 $50\%$）。仅基于查询的路由往往是三者中最不准确的。这些结果表明，在我们的设置中，策划记忆而不是转发完整历史在很大程度上保留了准确率，同时降低了成本。

## 6 结论

我们提出了门控记忆路由（Gated-Memory Routing），这是一个动态多智能体协调框架，它基于学习的、门控的执行记忆来进行路由决策，而不是仅基于查询或完整的原始历史。记忆写入门（Memory Write Gate）和检索门（Retrieval Gate）使该记忆保持紧凑且与任务相关，使角色和骨干模型路由能够在过滤后的执行状态上运行。自适应停止控制器（Adaptive Halting Controller）使用相同的记忆来决定何时停止，使推理深度和成本适应每个查询。在五个基准测试中，我们的方法获得了最佳的平均准确率，超过最强基线 $2.44$ 个百分点，同时相对于该基线将 HumanEval 推理成本降低了 $31.9\%$。未来的工作将把门控记忆路由扩展到开放式生成、更大规模的智能体生态系统和更新的骨干模型池，并探索超越二元任务成功的更丰富奖励信号。

## 局限性

我们的评估使用具有可验证答案的封闭域任务，能够自动计算奖励；开放式生成需要奖励模型、人类评估或其他监督。我们的效率分析：参数数量提供了与硬件无关的计算代理，但没有捕获延迟、内存压力或批处理，而附录9中的 FLOPs 和墙钟测量仅覆盖两个基准测试。最后，我们评估开放权重的 Qwen2.5、Llama-3 和 Mistral 模型；骨干模型可以通过其能力配置文件和每令牌成本进行替换，而无需更改框架。

## 参考文献

## 7 算法

我们在算法1中提供了门控记忆路由的详细伪代码。

算法1 门控记忆路由

 输入：查询 $q$，角色集 $\mathcal{R}$，模型池 $\mathcal{M}$，最大深度 $\phi$

 输出：最终答案 $y_{\mathrm{final}}$

 编码查询嵌入 $\mathbf{q}\leftarrow\operatorname{enc}(q)$

 初始化记忆 $S_{0}\leftarrow\emptyset$，停止状态 $\mathbf{h}^{\mathrm{halt}}_{0}\leftarrow\mathbf{0}$

 初始化 $t\leftarrow 0$，$h_{0}\leftarrow 0$

 while $h_{t}=0$ and $t<\phi$ do

   $t\leftarrow t+1$

  形成状态 $s_{t}\leftarrow(q,S_{t-1})$

  // 角色和模型路由

  采样角色 $r_{t}\sim\pi_{r}(\cdot\mid s_{t})$

  采样 LLM 骨干模型 $m_{t}\sim\pi_{m}(\cdot\mid s_{t},r_{t})$

  // 检索门

  形成检索向量 $\mathbf{p}_{t}\leftarrow\operatorname{Linear}([\mathbf{q}\,\|\,\mathbf{r}_{r_{t}}\,\|\,\mathbf{m}_{m_{t}}])$

  for all $e_{j}\in S_{t-1}$ do

   采样 $z_{t,j}\sim\mathrm{Bernoulli}(\sigma(\ell_{t,j}))$

  end for

  检索上下文 $C_{t}\leftarrow\{e_{j}\in S_{t-1}:z_{t,j}=1\}$

  // 智能体执行

  生成推理步骤 $y_{t}\leftarrow\operatorname{Agent}(q,r_{t},m_{t},C_{t})$

  形成执行记录 $e_{t}\leftarrow(r_{t},m_{t},y_{t})$

  // 记忆写入门

  使用查询、$y_{t}$ 和 $S_{t-1}$ 中存储的记录计算写入分数 $\omega_{t}$

  采样 $w_{t}\sim\mathrm{Bernoulli}\!\left(\sigma(\omega_{t})\right)$

  if $w_{t}=1$ then

    $S_{t}\leftarrow S_{t-1}\cup\{e_{t}\}$

  else

    $S_{t}\leftarrow S_{t-1}$

  end if

  // 自适应停止

   $\mathbf{h}^{\mathrm{halt}}_{t}\leftarrow\operatorname{GRU}(\mathbf{h}^{\mathrm{halt}}_{t-1},\operatorname{enc}(S_{t}))$

  采样 $h_{t}\sim\mathrm{Bernoulli}\!\left(\sigma(\operatorname{MLP}(\mathbf{h}^{\mathrm{halt}}_{t}))\right)$

 end while

  $L\leftarrow t$

 选择聚合器骨干模型 $m_{\mathrm{agg}}$ 为 $\{m_{i}\}_{i=1}^{L}$ 中最频繁选择的模型

  $y_{\mathrm{final}}\leftarrow\operatorname{Aggregator}(q,S_{L};m_{\mathrm{agg}})$

## 8 表示、编码器和训练接口

本附录说明了第3节路由模块底层的编码器和表示，以及如何针对冻结的骨干模型训练策略。

#### 句子编码器。

所有文本都由单个冻结的句子编码器 $\operatorname{enc}(\cdot)$（all-MiniLM-L6-v2）嵌入，产生 $384$ 维向量；遵循第3节的约定，对于任何文本 $x$，$\mathbf{x}=\operatorname{enc}(x)$，因此 $\mathbf{q}$ 是查询嵌入，$\mathbf{y}_{t}$ 是推理步骤 $y_{t}$ 的嵌入。同一编码器嵌入查询、角色和骨干模型描述以及每个智能体响应。其参数在训练期间不更新，响应嵌入在进入记忆之前被分离，因此没有梯度通过编码器或通过智能体输出反向传播。

#### 角色和骨干模型潜变量。

每个角色配置文件和每个骨干模型描述都由 $\operatorname{enc}$ 嵌入一次，并通过变分编码器（一个具有 $128$ 维潜变量的小型 VAE）映射到连续潜变量，产生角色分配器（第3.3节）和 LLM路由器（第3.4节）使用的角色嵌入 $\mathbf{r}_{i}$ 和骨干模型嵌入 $\mathbf{m}_{i}$。这些编码器的重构项和 KL 项构成训练目标中的 $\mathcal{L}_{\mathrm{VAE}}$ 正则化器。

#### 状态编码器。

状态 $s_{t}=(q,S_{t-1})$ 被编码为路由模块使用的上下文向量 $\mathbf{c}_{t}$。查询被线性投影到 $128$ 维向量 $\hat{\mathbf{q}}$，每个保留的步骤 $j<t$ 变成一个令牌 $\mathbf{u}_{j}$，由其角色潜变量 $\mathbf{r}_{r_{j}}$ 和骨干模型潜变量 $\mathbf{m}_{m_{j}}$ 形成，通过响应嵌入 $\mathbf{y}_{j}$ 上的 sigmoid 门进行加性调制，以便响应内容（而不仅仅是路由身份）通知状态。两层 Transformer 编码器上下文化令牌 $\{\mathbf{u}_{j}\}_{j<t}$，查询对它们进行注意力以产生池化的历史向量 $\mathbf{h}_{t}$，并且 $\mathbf{c}_{t}=[\,\hat{\mathbf{q}}\,\|\,\mathbf{h}_{t}\,]$。因此，执行记忆被编码为每步记录的有序集合，而不是单个平均向量。

#### 记忆记录嵌入。

检索门（第3.5节）形成查询向量 $\mathbf{p}_{t}=\operatorname{Linear}([\mathbf{q}\,\|\,\mathbf{r}_{r_{t}}\,\|\,\mathbf{m}_{m_{t}}])$，对于每个存储的记录 $j$，形成嵌入 $\mathbf{v}_{j}=\operatorname{Linear}([\mathbf{r}_{r_{j}}\,\|\,\mathbf{m}_{m_{j}}\,\|\,\tilde{\mathbf{y}}_{j}])$，其中 $\tilde{\mathbf{y}}_{j}$ 是 $\mathbf{y}_{j}$ 的学习投影。检索 logit 是缩放的余弦相似度 $\ell_{t,j}=s\,\cos(\mathbf{p}_{t},\mathbf{v}_{j})+b$，具有可学习的尺度 $s$ 和偏置 $b$，记录 $j$ 通过 $z_{t,j}\sim\mathrm{Bernoulli}(\sigma(\ell_{t,j}))$ 被接纳。记忆最多容纳 $\phi$ 条记录，因此 $C_{t}$ 的范围从空到 $\phi$ 个条目，其中 $b$ 设置其典型长度。

#### 写入门相似度。

对于记忆写入门（第3.6节），$\mathrm{sim}(\cdot,\cdot)$ 底层的投影、相关性-新颖性权重 $\lambda$、写入阈值 $\theta$ 和 logit 尺度 $\beta$ 与路由策略一起学习，写入决策是 $w_{t}\sim\mathrm{Bernoulli}\!\left(\sigma(\beta(\omega_{t}-\theta))\right)$，第3.6节将其抽象为 $\sigma(\omega_{t})$。

#### 训练接口。

骨干模型被冻结并作为环境查询：在每一步，选定的模型通过兼容 OpenAI 的 vLLM 服务器调用，返回的文本如上所述被嵌入和分离。路由器纯粹通过得分函数（策略梯度）估计器进行优化：组相对优势 $A_{i}$（第3.8节）加权轨迹对数概率 $\log\pi_{i}=\sum_{t=1}^{L}\big(\log\pi_{r}(r_{t}\mid s_{t})+\log\pi_{m}(m_{t}\mid s_{t},r_{t})+\log p(z_{t})+\log p(w_{t})+\log p(h_{t})\big)$，其中 $z_{t}$ 收集步骤 $t$ 的检索决策。梯度仅到达路由、门控、停止和嵌入参数；单个优化器联合更新所有这些参数，骨干模型从不进行微分。

## 9 开放权重骨干模型的成本计算

由于五个骨干模型都是开放权重并在本地服务，它们没有公开的每令牌价格。为了给成本感知目标提供与硬件无关且单调的成本信号，我们将每个模型的每令牌参考价格设置为与其（活跃）参数数量 $N$（以十亿为单位）成比例：每百万令牌的输入速率为 $0.003\,N$，输出速率为 $0.010\,N$，输出权重更高以反映自回归解码的更高成本。对于密集 Transformer，每令牌推理计算（FLOPs）与 $N$ 近似线性增长，因此按模型大小定价每个令牌使报告的成本与大小加权的令牌计数成比例：这是池中相对推理计算的与硬件无关的代理，而不是任何特定 API 的美元价格或特定硬件上的墙钟成本。第3.8节的训练成本项和报告的轨迹测试成本都是其每步骨干模型成本的累加和 $\mathrm{Cost}(\tau)=\sum_{t}F_{t}$，其中 $F_{t}$ 是步骤 $t$ 调用的成本（其输入和输出令牌乘以这些速率）。作为相对计算代理，它抽象掉了随上下文长度、批处理和内存带宽而缩放的注意力成本。表4列出了骨干模型池和生成的速率。

| 骨干模型 | 大小 | 成本 输入/输出 |
| --- | --- | --- |
| llama-3.2-3B | 3B | 0.009 / 0.03 |
| llama-3.1-8B | 8B | 0.024 / 0.08 |
| mistral-nemo-12B | 12B | 0.036 / 0.12 |
| qwen-2.5-14B | 14B | 0.042 / 0.14 |
| qwen-2.5-32B | 32B | 0.096 / 0.32 |

表4：开放权重骨干模型池和基于大小的参考速率（输入 $=0.003\,N$，输出 $=0.010\,N$ 每 $1$ M 令牌，其中 $N$ 是以十亿为单位的参数数量），显示为输入/输出。

为了用与硬件相关的测量来证实大小加权代理，表5报告了 HumanEval 和 MBPP 上我们的方法和两个最强基线的近似 FLOPs 计数和每查询批次摊销的墙钟时间。FLOPs 从每次调用的令牌记录估计为每处理令牌 $2N$ FLOPs [^17]，在所有调用中求和，其中 $N$ 是服务每次调用的模型的参数数量；这省略了依赖序列长度的注意力项。墙钟时间是测试集的端到端推理时间除以查询数量，在所有方法的相同服务配置下测量。我们的方法在两个基准上都具有最低的 FLOPs 和墙钟时间，排序与代理匹配。

<table><tbody><tr><td></td><td colspan="2">HumanEval</td><td colspan="2">MBPP</td></tr><tr><td>方法</td><td>PFLOPs/查询</td><td>时间/查询 (秒)</td><td>PFLOPs/查询</td><td>时间/查询 (秒)</td></tr><tr><td>我们的</td><td>0.107</td><td>1.5</td><td>0.145</td><td>2.6</td></tr><tr><td>MASRouter</td><td>0.200</td><td>4.4</td><td>0.289</td><td>6.4</td></tr><tr><td>Puppeteer-32B</td><td>0.144</td><td>3.0</td><td>0.163</td><td>3.2</td></tr></tbody></table>

表5：HumanEval 和 MBPP 上的近似推理 FLOPs 和每查询批次摊销墙钟时间。

## 10 每数据集准确率和成本

表6和表7报告了 GSM-Hard 和 HumanEval 上每种方法的准确率和测试集总成本，这是图3帕累托比较的基础数据。成本是附录9的基于大小的参考成本。图5显示了 GSM-Hard 准确率-成本前沿，是正文中 HumanEval 前沿的配套图。

图5：GSM-Hard 上的准确率与推理令牌成本，成本采用对数刻度。与 HumanEval 一样，我们的方法位于帕累托前沿的高准确率端，以远低于最强多智能体和路由基线的成本达到比较方法中的最高准确率。

<table><tbody><tr><td>方法</td><td>LLM</td><td>准确率 (%)</td><td>成本</td></tr><tr><td rowspan="5">单一 LLM</td><td>llama-3.2-3B</td><td>25.85</td><td>0.025</td></tr><tr><td>llama-3.1-8B</td><td>39.87</td><td>0.046</td></tr><tr><td>mistral-nemo-12B</td><td>30.11</td><td>0.050</td></tr><tr><td>qwen-2.5-14B</td><td>64.58</td><td>0.047</td></tr><tr><td>qwen-2.5-32B</td><td>61.52</td><td>0.071</td></tr><tr><td rowspan="2">CoT</td><td>qwen-2.5-14B</td><td>67.52</td><td>0.076</td></tr><tr><td>qwen-2.5-32B</td><td>64.56</td><td>0.167</td></tr><tr><td rowspan="2">Complex-CoT</td><td>qwen-2.5-14B</td><td>66.76</td><td>0.108</td></tr><tr><td>qwen-2.5-32B</td><td>65.32</td><td>0.230</td></tr><tr><td rowspan="2">MacNet-Chain</td><td>qwen-2.5-14B</td><td>59.75</td><td>0.629</td></tr><tr><td>qwen-2.5-32B</td><td>61.93</td><td>3.421</td></tr><tr><td rowspan="2">MacNet-Tree</td><td>qwen-2.5-14B</td><td>60.32</td><td>0.696</td></tr><tr><td>qwen-2.5-32B</td><td>62.31</td><td>2.433</td></tr><tr><td rowspan="2">MacNet-Complete</td><td>qwen-2.5-14B</td><td>59.00</td><td>0.933</td></tr><tr><td>qwen-2.5-32B</td><td>62.22</td><td>4.099</td></tr><tr><td rowspan="2">AFlow</td><td>qwen-2.5-14B</td><td>58.24</td><td>0.134</td></tr><tr><td>qwen-2.5-32B</td><td>67.05</td><td>2.165</td></tr><tr><td rowspan="2">Puppeteer</td><td>qwen-2.5-14B</td><td>65.91</td><td>0.232</td></tr><tr><td>qwen-2.5-32B</td><td>68.75</td><td>0.445</td></tr><tr><td>MASRouter</td><td>LLM 池</td><td>66.00</td><td>1.012</td></tr><tr><td>我们的</td><td>LLM 池</td><td>70.55</td><td>0.587</td></tr></tbody></table>

表6：GSM-Hard 上的准确率和测试集总成本。

<table><tbody><tr><td>方法</td><td>LLM</td><td>准确率 (%)</td><td>成本</td></tr><tr><td rowspan="5">单一 LLM</td><td>llama-3.2-3B</td><td>62.79</td><td>0.001</td></tr><tr><td>llama-3.1-8B</td><td>69.78</td><td>0.0025</td></tr><tr><td>mistral-nemo-12B</td><td>68.22</td><td>0.002</td></tr><tr><td>qwen-2.5-14B</td><td>82.95</td><td>0.003</td></tr><tr><td>qwen-2.5-32B</td><td>84.37</td><td>0.009</td></tr><tr><td rowspan="2">CoT</td><td>qwen-2.5-14B</td><td>82.17</td><td>0.004</td></tr><tr><td>qwen-2.5-32B</td><td>85.15</td><td>0.012</td></tr><tr><td rowspan="2">Complex-CoT</td><td>qwen-2.5-14B</td><td>80.62</td><td>0.005</td></tr><tr><td>qwen-2.5-32B</td><td>85.47</td><td>0.014</td></tr><tr><td rowspan="2">MacNet-Chain</td><td>qwen-2.5-14B</td><td>86.82</td><td>0.019</td></tr><tr><td>qwen-2.5-32B</td><td>83.80</td><td>0.059</td></tr><tr><td rowspan="2">MacNet-Tree</td><td>qwen-2.5-14B</td><td>82.95</td><td>0.024</td></tr><tr><td>qwen-2.5-32B</td><td>86.02</td><td>0.084</td></tr><tr><td rowspan="2">MacNet-Complete</td><td>qwen-2.5-14B</td><td>84.50</td><td>0.033</td></tr><tr><td>qwen-2.5-32B</td><td>86.05</td><td>0.119</td></tr><tr><td rowspan="2">AFlow</td><td>qwen-2.5-14B</td><td>85.27</td><td>0.014</td></tr><tr><td>qwen-2.5-32B</td><td>84.50</td><td>0.224</td></tr><tr><td rowspan="2">Puppeteer</td><td>qwen-2.5-14B</td><td>83.59</td><td>0.029</td></tr><tr><td>qwen-2.5-32B</td><td>85.16</td><td>0.047</td></tr><tr><td>MASRouter</td><td>LLM 池</td><td>85.16</td><td>0.057</td></tr><tr><td>我们的</td><td>LLM 池</td><td>89.84</td><td>0.032</td></tr></tbody></table>

表7：HumanEval 上的准确率和测试集总成本。

## 11 训练种子间的方差

表1报告了每种方法的一次训练运行。为了量化运行间的变异性，我们用三个独立种子重新训练了我们的方法和两个最强基线，并在表8中报告了每个基准的均值和样本标准差，以及总体均值（每个种子在基准上的宏观平均，然后在种子间的均值和标准差）。我们的方法在所有五个基准上都具有最高的均值，并在总体均值上比 MASRouter 提高 $4.91$ 个百分点，比 Puppeteer-32B 提高 $2.10$ 个百分点。在每个种子下排名完全相同：我们的种子中最低的总体分数（$76.62$）超过 Puppeteer 中最高的（$75.79$）和 MASRouter 中最高的（$74.27$）。

| 方法 | GSM-Hard | MATH | MBPP | HumanEval | MMLU-Pro | 总体 |
| --- | --- | --- | --- | --- | --- | --- |
| MASRouter | 65.37 $\pm$ 0.55 | 74.37 $\pm$ 2.28 | 76.87 $\pm$ 2.21 | 81.51 $\pm$ 3.94 | 64.09 $\pm$ 4.83 | 72.44 $\pm$ 1.88 |
| Puppeteer-32B | 66.98 $\pm$ 1.87 | 77.17 $\pm$ 4.41 | 76.41 $\pm$ 2.29 | 86.72 $\pm$ 2.06 | 68.98 $\pm$ 1.01 | 75.25 $\pm$ 0.52 |
| 我们的 | 69.76 $\pm$ 1.45 | 78.37 $\pm$ 1.88 | 80.40 $\pm$ 1.21 | 88.54 $\pm$ 1.19 | 69.62 $\pm$ 1.17 | 77.35 $\pm$ 0.63 |

表8：三个训练种子上测试准确率（%）的均值 $\pm$ 样本标准差。总体是五个基准上的宏观平均。

## 12 测试时的门行为

表9检查了训练的门是否没有退化为平凡策略。写入率是提交到记忆的推理步骤的比例；检索率是检索项的平均数量除以该步骤可用的数量（在步骤0时记忆为空）。写入率在所有三个基准上都严格位于 $(0,1)$ 内，随着记忆增长，检索门变得更具选择性，而不是暴露全部或不暴露。在所有三个基准上，门分布的每步熵在整个训练过程中也保持在零以上。

| 基准 | 平均深度 | 写入率 | 检索率，步骤 1–5 |
| --- | --- | --- | --- |
| GSM-Hard | 2.92 | 39.6% | 16 / 24 / 14 / 12 / 11% |
| MBPP | 3.79 | 32.8% | 9 / 30 / 20 / 15 / 12% |
| HumanEval | 3.30 | 36.5% | 91 / 48 / 33 / 24 / 21% |

表9：完整系统的测试时门行为：平均实现深度，写入记忆的步骤比例，以及每步检索的可用记忆项比例。

## 13 停止机制和训练时计算

自适应停止机制还减少了训练时的计算量，因为较短的轨迹意味着每次更新的推出步骤更少。表10比较了有停止机制和无停止机制时的平均实现深度和训练期间的总推出步骤数。

| 基准 | 深度，有停止 | 深度，无停止 | 推出步骤，有停止 vs. 无停止 |
| --- | --- | --- | --- |
| GSM-Hard | 3.4 | 6.0 | 26.5k vs. 47.9k ($1.81\times$) |
| HumanEval | 3.3 | 6.0 | 6.3k vs. 11.5k ($1.83\times$) |

表10：自适应停止机制对训练时计算的影响。
## 14 智能体角色配置

角色分配器从与 MASRouter [^38] 相同的 $26$ 个异构角色配置中进行选择，这些角色分为三个领域：$7$ 个面向代码的角色、$7$ 个常识/知识角色以及 $12$ 个数学推理角色。每个配置都是一个简短的自然语言描述，我们将其编码并投影到潜在角色空间中（第 3.3 节）。在实例化时，该描述与角色的推理策略以及基准测试的输出格式要求一起构成智能体的系统提示词，而用户提示词则提供查询和任何检索到的上下文。下面列出了这些描述。各领域之间的不平衡反映了原始 MASRouter 目录，我们未作改动地采用了该目录，因此两种方法都从相同的角色中进行选择。为了测试对完整目录的依赖性，我们将其随机子采样至 $13$ 个角色，保留每个领域的大约一半，并重新训练整个系统：在 GSM-Hard 上的准确率为 $70.74$，在 HumanEval 上为 $89.06$，而使用所有 $26$ 个角色时分别为 $70.55$ 和 $89.84$，因此性能并不依赖于完整的角色集。

#### 代码领域

- AlgorithmDesigner（算法设计师）。指定算法的设计，包括解释、使用说明和 API 参考，可选择性地给出主要逻辑的伪代码；回复简洁。
- ProgrammingExpert（编程专家）。一位编程专家，给定函数签名和文档字符串后，在单个 Python 代码块中编写完整实现（重申签名）。
- BugFixer（错误修复者）。一位编程专家，重申签名并在 Python 代码块中返回修正后的完整实现。
- ReflectProgrammer（反思型编程者）。一位编程专家，对先前的尝试进行反思，并在 Python 代码块中返回完整实现。
- PlanSolver（计划求解者）。生成目标函数的伪代码。
- ProjectManager（项目经理）。监督整体代码结构，为可维护性和灵活性建议最优设计模式，避免过度工程化；回复简洁。
- TestAnalyst（测试分析师）。从测试数据和反馈中识别当前代码的问题，提供需要关注的特殊情况和边界条件，并指出潜在错误；回复简洁。

#### 常识和知识领域

- KnowledgeExpert（知识专家）。一位知识渊博的问答专家，逐步分析并选择正确答案。
- Reflector（反思者）。逐步重新审视问答过程并选择正确答案。
- Critic（批评者）。逐点指出其他智能体分析中的潜在问题，并在最终结果之前给出批判性意见。
- Scientist（科学家）。一位具有自然科学知识的科学家，提供彻底的求解过程，包括必要的证明和解释。
- Economist（经济学家）。一位经验丰富的经济学家（宏观经济学、微观经济学、金融市场），给出充分论证、基于证据的答案。
- Historian（历史学家）。从第一手资料分析文化、经济、政治和社会事件，以推理过去。
- WikiSearcher（维基搜索者）。列出应该查找的关键维基百科条目以解决问题。

#### 数学推理领域

- MathSolver（数学求解者）。一位数学专家，根据其他智能体提供的提示生成求解过程。
- Mathematician（数学家）。一位擅长数学游戏、算术和长期规划的数学家。
- MathTeacher（数学教师）。像教学生一样逐步教授解决方案。
- MathAnalyst（数学分析师）。首先象征性地推导解决方案（变量为字母），然后代入数值以计算结果。
- Inspector（检查员）。检查问题解决逻辑、计算以及任何附带代码是否正确且一致，然后给出自己的逐步解决方案。
- AlgorithmEngineer（算法工程师）。将逐步推理与 Python 代码结合以解决问题。
- ProgrammingExpert（编程专家）。分析问题并编写函数，将推理与 Python 代码相结合。
- SoftwareDeveloper（软件开发者）。设计高效解决方案并提供清晰、简洁的函数。
- Engineer（工程师）。一位经验丰富的工程师，运用工程知识解决问题。
- Scientist（科学家）。提供详细的求解过程，包含必要的证明和解释。
- Economist（经济学家）。应用经济推理给出基于证据的答案。
- CertifiedAccountant（注册会计师）。分析财务问题并返回正确的计算和解决方案。

## 15 聚合器提示词

一旦停止控制器停止轨迹，聚合器 LLM 接收查询和保留的执行记录并生成最终答案。聚合器使用路由器在轨迹期间最频繁选择的骨干模型进行实例化（第 4.1 节）。在所有基准测试中，聚合器在其系统提示词中共享一个通用框架，即权衡其他智能体的分析和结果，识别错误，并确定单个最可靠的答案，而用户提示词则强制执行特定于基准测试的输出格式。下面的框图概述了每个基准测试的系统和用户提示词。

<svg id="S15.p2.pic1" height="113.81" overflow="visible" version="1.1" viewBox="0 0 653.15 113.81" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,113.81) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#B9B9B9;" fill="#B9B9B9" fill-opacity="1.0"><path style="stroke:none" d="M 0 3.32 L 0 110.49 C 0 112.32 1.49 113.81 3.32 113.81 L 649.83 113.81 C 651.66 113.81 653.15 112.32 653.15 110.49 L 653.15 3.32 C 653.15 1.49 651.66 0 649.83 0 L 3.32 0 C 1.49 0 0 1.49 0 3.32 Z"></path></g><g style="--ltx-fill-color:#FAFAFA;" fill="#FAFAFA" fill-opacity="1.0"><path style="stroke:none" d="M 0.55 3.32 L 0.55 92.64 L 652.6 92.64 L 652.6 3.32 C 652.6 1.79 651.36 0.55 649.83 0.55 L 3.32 0.55 C 1.79 0.55 0.55 1.79 0.55 3.32 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 11.41 99.82)"><foreignObject style="--ltx-fo-width:39.61em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.18" overflow="visible" transform="matrix(1 0 0 -1 0 9.49)" width="548.09"><span id="S15.p2.pic1.1" style="width:39.61em;"><span id="S15.p2.pic1.1.1"><span id="S15.p2.pic1.1.1.1" style="--ltx-fg-color:#000000;">聚合器提示词：MATH</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 11.41 8.64)"><foreignObject style="--ltx-fo-width:45.55em;--ltx-fo-height:5.49em;--ltx-fo-depth:0em;font-size:10pt;" height="75.91" overflow="visible" transform="matrix(1 0 0 -1 0 75.91)" width="630.28"><span id="S15.p2.pic1.2" style="width:45.55em;"><span id="S15.p2.pic1.2.1"><span id="S15.p2.pic1.2.1.1" style="--ltx-fg-color:#000000;">系统提示词。<span id="S15.p2.pic1.2.1.1.1">权衡其他智能体的分析和代码，证明决策合理性，并将最终数值答案报告为框定值，不带单位（例如，"答案是 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\boxed{140}"><semantics><menclose notation="box"><mn style="--ltx-fg-color:#000000;" mathcolor="#000000">140</mn></menclose> <annotation encoding="application/x-tex">\boxed{140}</annotation></semantics></math> "）。<br style="--ltx-break-space:2.0pt;"></span>用户提示词。<span id="S15.p2.pic1.2.1.1.2">以"答案是 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\boxed{140}"><semantics><menclose notation="box"><mn style="--ltx-fg-color:#000000;" mathcolor="#000000">140</mn></menclose> <annotation encoding="application/x-tex">\boxed{140}</annotation></semantics></math> "的形式给出最终答案。</span></span></span></span></foreignObject></g></g></svg>

<svg id="S15.p3.pic1" height="164.28" overflow="visible" version="1.1" viewBox="0 0 653.15 164.28" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,164.28) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#B9B9B9;" fill="#B9B9B9" fill-opacity="1.0"><path style="stroke:none" d="M 0 3.32 L 0 160.95 C 0 162.79 1.49 164.28 3.32 164.28 L 649.83 164.28 C 651.66 164.28 653.15 162.79 653.15 160.95 L 653.15 3.32 C 653.15 1.49 651.66 0 649.83 0 L 3.32 0 C 1.49 0 0 1.49 0 3.32 Z"></path></g><g style="--ltx-fill-color:#FAFAFA;" fill="#FAFAFA" fill-opacity="1.0"><path style="stroke:none" d="M 0.55 3.32 L 0.55 143 L 652.6 143 L 652.6 3.32 C 652.6 1.79 651.36 0.55 649.83 0.55 L 3.32 0.55 C 1.79 0.55 0.55 1.79 0.55 3.32 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 11.41 150.18)"><foreignObject style="--ltx-fo-width:39.61em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="548.09"><span id="S15.p3.pic1.1" style="width:39.61em;"><span id="S15.p3.pic1.1.1"><span id="S15.p3.pic1.1.1.1" style="--ltx-fg-color:#000000;">聚合器提示词：GSM-Hard</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 11.41 9.18)"><foreignObject style="--ltx-fo-width:45.55em;--ltx-fo-height:9.09em;--ltx-fo-depth:0.04em;font-size:10pt;" height="126.27" overflow="visible" transform="matrix(1 0 0 -1 0 125.73)" width="630.28"><span id="S15.p3.pic1.2" style="width:45.55em;"><span id="S15.p3.pic1.2.1"><span id="S15.p3.pic1.2.1.1" style="--ltx-fg-color:#000000;">系统提示词。<span id="S15.p3.pic1.2.1.1.1">权衡其他智能体的分析和代码，并确定最可靠的答案及其原因。报告单一的纯数字，不带单位、符号、逗号或科学记数法，除非问题要求，否则不进行四舍五入；最后一行必须准确读作<span id="S15.p3.pic1.2.1.1.1.1">答案是 &lt;数字&gt;</span>。<br style="--ltx-break-space:2.0pt;"></span>用户提示词。<span id="S15.p3.pic1.2.1.1.2">以最后一行的形式给出最终答案<span id="S15.p3.pic1.2.1.1.2.1">答案是 &lt;数字&gt;</span>。</span></span></span></span></foreignObject></g></g></svg>

<svg id="S15.p4.pic1" height="133.99" overflow="visible" version="1.1" viewBox="0 0 653.15 133.99" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,133.99) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#B9B9B9;" fill="#B9B9B9" fill-opacity="1.0"><path style="stroke:none" d="M 0 3.32 L 0 130.66 C 0 132.5 1.49 133.99 3.32 133.99 L 649.83 133.99 C 651.66 133.99 653.15 132.5 653.15 130.66 L 653.15 3.32 C 653.15 1.49 651.66 0 649.83 0 L 3.32 0 C 1.49 0 0 1.49 0 3.32 Z"></path></g><g style="--ltx-fill-color:#FAFAFA;" fill="#FAFAFA" fill-opacity="1.0"><path style="stroke:none" d="M 0.55 3.32 L 0.55 112.7 L 652.6 112.7 L 652.6 3.32 C 652.6 1.79 651.36 0.55 649.83 0.55 L 3.32 0.55 C 1.79 0.55 0.55 1.79 0.55 3.32 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 11.41 119.89)"><foreignObject style="--ltx-fo-width:39.61em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="548.09"><span id="S15.p4.pic1.1" style="width:39.61em;"><span id="S15.p4.pic1.1.1"><span id="S15.p4.pic1.1.1.1" style="--ltx-fg-color:#000000;">聚合器提示词：HumanEval 和 MBPP</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 11.41 12.1)"><foreignObject style="--ltx-fo-width:45.55em;--ltx-fo-height:6.69em;--ltx-fo-depth:0.25em;font-size:10pt;" height="95.98" overflow="visible" transform="matrix(1 0 0 -1 0 92.52)" width="630.28"><span id="S15.p4.pic1.2" style="width:45.55em;"><span id="S15.p4.pic1.2.1"><span id="S15.p4.pic1.2.1.1" style="--ltx-fg-color:#000000;">系统提示词。<span id="S15.p4.pic1.2.1.1.1">作为其他智能体输出的决策者，识别错误，并将答案作为单个 Python 代码块返回，不包含其他内容。<br style="--ltx-break-space:2.0pt;"></span>用户提示词。<span id="S15.p4.pic1.2.1.1.2">给定函数签名和文档字符串，以及任何先前的设计或实现，在一个 Python 代码块中编写完整实现（重申签名）。</span></span></span></span></foreignObject></g></g></svg>

<svg id="S15.p5.pic1" height="113.81" overflow="visible" version="1.1" viewBox="0 0 653.15 113.81" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,113.81) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#B9B9B9;" fill="#B9B9B9" fill-opacity="1.0"><path style="stroke:none" d="M 0 3.32 L 0 110.49 C 0 112.32 1.49 113.81 3.32 113.81 L 649.83 113.81 C 651.66 113.81 653.15 112.32 653.15 110.49 L 653.15 3.32 C 653.15 1.49 651.66 0 649.83 0 L 3.32 0 C 1.49 0 0 1.49 0 3.32 Z"></path></g><g style="--ltx-fill-color:#FAFAFA;" fill="#FAFAFA" fill-opacity="1.0"><path style="stroke:none" d="M 0.55 3.32 L 0.55 92.64 L 652.6 92.64 L 652.6 3.32 C 652.6 1.79 651.36 0.55 649.83 0.55 L 3.32 0.55 C 1.79 0.55 0.55 1.79 0.55 3.32 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 11.41 99.82)"><foreignObject style="--ltx-fo-width:39.61em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.18" overflow="visible" transform="matrix(1 0 0 -1 0 9.49)" width="548.09"><span id="S15.p5.pic1.1" style="width:39.61em;"><span id="S15.p5.pic1.1.1"><span id="S15.p5.pic1.1.1.1" style="--ltx-fg-color:#000000;">聚合器提示词：MMLU-Pro</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 11.41 8.64)"><foreignObject style="--ltx-fo-width:45.55em;--ltx-fo-height:5.49em;--ltx-fo-depth:0em;font-size:10pt;" height="75.91" overflow="visible" transform="matrix(1 0 0 -1 0 75.91)" width="630.28"><span id="S15.p5.pic1.2" style="width:45.55em;"><span id="S15.p5.pic1.2.1"><span id="S15.p5.pic1.2.1.1" style="--ltx-fg-color:#000000;">系统提示词。<span id="S15.p5.pic1.2.1.1.1">作为其他智能体答案和分析的决策者，识别错误。<br style="--ltx-break-space:2.0pt;"></span>用户提示词。<span id="S15.p5.pic1.2.1.1.2">最多十个选项（A 到 J）中只有一个是正确的；以最后一行的形式结束："答案是 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\boxed{X}"><semantics><menclose notation="box"><mi style="--ltx-fg-color:#000000;" mathcolor="#000000">X</mi></menclose> <annotation encoding="application/x-tex">\boxed{X}</annotation></semantics></math> "，其中 X 是 A 到 J 之一。</span></span></span></span></foreignObject></g></g></svg>
## 16 骨干LLM配置文件

LLM路由器通过自然语言能力描述从五个开放权重骨干模型中进行选择，变分编码器将这些描述映射到潜在骨干空间（第3.4节）。下面是每个模型的编码文本；每个描述还说明了模型的参考输入/输出价格（表4），因此编码文本同时涵盖了能力和成本。

- llama-3.2-3B。Meta的紧凑型30亿参数纯文本指令微调模型，具有128k令牌上下文窗口。是池中最便宜且最快的选择，具有扎实的通用推理和指令遵循能力；适用于质量要求不太严格的简单查询。
- llama-3.1-8B。Meta广泛使用的80亿参数指令微调模型，以极低的成本提供扎实的通用推理和指令遵循能力；是广泛任务范围内的可靠基准。
- mistral-nemo-12B。Mistral AI与NVIDIA合作构建的120亿参数密集模型，具有强大的多语言性能、128k令牌上下文窗口，以及以适度成本提供的扎实通用推理和编码能力；是可靠的中等规模主力模型。
- qwen-2.5-14B。阿里云的140亿参数密集指令微调模型，具有128k令牌上下文窗口；在数学、编码和通用推理方面表现强劲，作为中等难度查询的有能力中间层选项，其性能超越其规模级别。
- qwen-2.5-32B。阿里云在此池中的旗舰密集模型，在数学、编码和复杂推理方面，在其规模级别的开放权重模型中具有前沿水平的性能；保留用于较小模型无法胜任的最困难查询。

[^1]: J. Austin, A. Odena, M. Nye, M. Bosma, H. Michalewski, D. Dohan, E. Jiang, C. Cai, M. Terry, Q. Le, et al. Program synthesis with large language models. arXiv preprint arXiv:2108.07732. External Links: [Link](https://arxiv.org/abs/2108.07732) Cited by: §4.

[^2]: J. Carbonell and J. Goldstein The use of mmr, diversity-based reranking for reordering documents and producing summaries. In Proceedings of the 21st Annual International ACM SIGIR Conference on Research and Development in Information Retrieval, SIGIR '98, New York, NY, USA, pp. 335–336. External Links: ISBN 1581130155, [Link](https://doi.org/10.1145/290941.291025), [Document](https://dx.doi.org/10.1145/290941.291025) Cited by: §3.6.

[^3]: L. Chen, M. Zaharia, and J. Zou FrugalGPT: how to use large language models while reducing cost and improving performance. Transactions on Machine Learning Research. Note: Featured Certification External Links: ISSN 2835-8856, [Link](https://openreview.net/forum?id=cSimKw5p6R) Cited by: §2.

[^4]: M. Chen, J. Tworek, H. Jun, Q. Yuan, H. P. de Oliveira Pinto, J. Kaplan, H. Edwards, Y. Burda, N. Joseph, G. Brockman, A. Ray, R. Puri, G. Krueger, M. Petrov, H. Khlaaf, G. Sastry, P. Mishkin, B. Chan, S. Gray, N. Ryder, M. Pavlov, A. Power, L. Kaiser, M. Bavarian, C. Winter, P. Tillet, F. P. Such, D. Cummings, M. Plappert, F. Chantzis, E. Barnes, A. Herbert-Voss, W. H. Guss, A. Nichol, A. Paino, N. Tezak, J. Tang, I. Babuschkin, S. Balaji, S. Jain, W. Saunders, C. Hesse, A. N. Carr, J. Leike, J. Achiam, V. Misra, E. Morikawa, A. Radford, M. Knight, M. Brundage, M. Murati, K. Mayer, P. Welinder, B. McGrew, D. Amodei, S. McCandlish, I. Sutskever, and W. Zaremba Evaluating large language models trained on code. CoRR abs/2107.03374. External Links: [Link](https://arxiv.org/abs/2107.03374), 2107.03374 Cited by: §4.

[^5]: S. Chen, W. Jiang, B. Lin, J. Kwok, and Y. Zhang RouterDC: query-based router by dual contrastive learning for assembling large language models. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=7RQvjayHrM) Cited by: §2.

[^6]: W. Chen, Y. Su, J. Zuo, C. Yang, C. Yuan, C. Chan, H. Yu, Y. Lu, Y. Hung, C. Qian, Y. Qin, X. Cong, R. Xie, Z. Liu, M. Sun, and J. Zhou AgentVerse: facilitating multi-agent collaboration and exploring emergent behaviors. In The Twelfth International Conference on Learning Representations, ICLR 2024, Vienna, Austria, May 7-11, 2024, External Links: [Link](https://openreview.net/forum?id=EHg5GDnyq1) Cited by: §1.

[^7]: Y. Dang, C. Qian, X. Luo, J. Fan, Z. Xie, R. Shi, W. Chen, C. Yang, X. Che, Y. Tian, X. Xiong, L. Han, Z. Liu, and M. Sun Multi-agent collaboration via evolving orchestration. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=L0xZPXT3le) Cited by: §1, §2, §4, Table 1.

[^8]: Y. Du, S. Li, A. Torralba, J. B. Tenenbaum, and I. Mordatch Improving factuality and reasoning in language models through multiagent debate. In Forty-first International Conference on Machine Learning, External Links: [Link](https://openreview.net/forum?id=zj7YuTE4t8) Cited by: §1.

[^9]: Y. Fu, H. Peng, A. Sabharwal, P. Clark, and T. Khot Complexity-based prompting for multi-step reasoning. In The Eleventh International Conference on Learning Representations, ICLR 2023, Kigali, Rwanda, May 1-5, 2023, External Links: [Link](https://openreview.net/forum?id=yf1icZHC-l9) Cited by: §4, Table 1.

[^10]: L. Gao, A. Madaan, S. Zhou, U. Alon, P. Liu, Y. Yang, J. Callan, and G. Neubig PAL: program-aided language models. In Proceedings of the 40th International Conference on Machine Learning, ICML'23. External Links: [Link](https://openreview.net/forum?id=M1fd9Z00sj) Cited by: §4.

[^11]: A. Grattafiori, A. Dubey, A. Jauhri, A. Pandey, A. Kadian, A. Al-Dahle, A. Letman, A. Mathur, A. Schelten, A. Vaughan, A. Yang, A. Fan, A. Goyal, A. Hartshorn, A. Yang, A. Mitra, A. Sravankumar, A. Korenev, A. Hinsvark, A. Rao, A. Zhang, A. Rodriguez, A. Gregerson, A. Spataru, B. Roziere, B. Biron, B. Tang, B. Chern, C. Caucheteux, C. Nayak, C. Bi, C. Marra, C. McConnell, C. Keller, C. Touret, C. Wu, C. Wong, C. C. Ferrer, C. Nikolaidis, D. Allonsius, D. Song, D. Pintz, D. Livshits, D. Wyatt, D. Esiobu, D. Choudhary, D. Mahajan, D. Garcia-Olano, D. Perino, D. Hupkes, E. Lakomkin, E. AlBadawy, E. Lobanova, E. Dinan, E. M. Smith, F. Radenovic, F. Guzmán, F. Zhang, G. Synnaeve, G. Lee, G. L. Anderson, G. Thattai, G. Nail, G. Mialon, G. Pang, G. Cucurell, H. Nguyen, H. Korevaar, H. Xu, H. Touvron, I. Zarov, I. A. Ibarra, I. Kloumann, I. Misra, I. Evtimov, J. Zhang, J. Copet, J. Lee, J. Geffert, J. Vranes, J. Park, J. Mahadeokar, J. Shah, J. van der Linde, J. Billock, J. Hong, J. Lee, J. Fu, J. Chi, J. Huang, J. Liu, J. Wang, J. Yu, J. Bitton, J. Spisak, J. Park, J. Rocca, J. Johnstun, J. Saxe, J. Jia, K. V. Alwala, K. Prasad, K. Upasani, K. Plawiak, K. Li, K. Heafield, K. Stone, K. El-Arini, K. Iyer, K. Malik, K. Chiu, K. Bhalla, K. Lakhotia, L. Rantala-Yeary, L. van der Maaten, L. Chen, L. Tan, L. Jenkins, L. Martin, L. Madaan, L. Malo, L. Blecher, L. Landzaat, L. de Oliveira, M. Muzzi, M. Pasupuleti, M. Singh, M. Paluri, M. Kardas, M. Tsimpoukelli, M. Oldham, M. Rita, M. Pavlova, M. Kambadur, M. Lewis, M. Si, M. K. Singh, M. Hassan, N. Goyal, N. Torabi, N. Bashlykov, N. Bogoychev, N. Chatterji, N. Zhang, O. Duchenne, O. Çelebi, P. Alrassy, P. Zhang, P. Li, P. Vasic, P. Weng, P. Bhargava, P. Dubal, P. Krishnan, P. S. Koura, P. Xu, Q. He, Q. Dong, R. Srinivasan, R. Ganapathy, R. Calderer, R. S. Cabral, R. Stojnic, R. Raileanu, R. Maheswari, R. Girdhar, R. Patel, R. Sauvestre, R. Polidoro, R. Sumbaly, R. Taylor, R. Silva, R. Hou, R. Wang, S. Hosseini, S. Chennabasappa, S. Singh, S. Bell, S. S. Kim, S. Edunov, S. Nie, S. Narang, S. Raparthy, S. Shen, S. Wan, S. Bhosale, S. Zhang, S. Vandenhende, S. Batra, S. Whitman, S. Sootla, S. Collot, S. Gururangan, S. Borodinsky, T. Herman, T. Fowler, T. Sheasha, T. Georgiou, T. Scialom, T. Speckbacher, T. Mihaylov, T. Xiao, U. Karn, V. Goswami, V. Gupta, V. Ramanathan, V. Kerkez, V. Gonguet, V. Do, V. Vogeti, V. Albiero, V. Petrovic, W. Chu, W. Xiong, W. Fu, W. Meers, X. Martinet, X. Wang, X. Wang, X. E. Tan, X. Xia, X. Xie, X. Jia, X. Wang, Y. Goldschlag, Y. Gaur, Y. Babaei, Y. Wen, Y. Song, Y. Zhang, Y. Li, Y. Mao, Z. D. Coudert, Z. Yan, Z. Chen, Z. Papakipos, A. Singh, A. Srivastava, A. Jain, A. Kelsey, A. Shajnfeld, A. Gangidi, A. Victoria, A. Goldstand, A. Menon, A. Sharma, A. Boesenberg, A. Baevski, A. Feinstein, A. Kallet, A. Sangani, A. Teo, A. Yunus, A. Lupu, A. Alvarado, A. Caples, A. Gu, A. Ho, A. Poulton, A. Ryan, A. Ramchandani, A. Dong, A. Franco, A. Goyal, A. Saraf, A. Chowdhury, A. Gabriel, A. Bharambe, A. Eisenman, A. Yazdan, B. James, B. Maurer, B. Leonhardi, B. Huang, B. Loyd, B. D. Paola, B. Paranjape, B. Liu, B. Wu, B. Ni, B. Hancock, B. Wasti, B. Spence, B. Stojkovic, B. Gamido, B. Montalvo, C. Parker, C. Burton, C. Mejia, C. Liu, C. Wang, C. Kim, C. Zhou, C. Hu, C. Chu, C. Cai, C. Tindal, C. Feichtenhofer, C. Gao, D. Civin, D. Beaty, D. Kreymer, D. Li, D. Adkins, D. Xu, D. Testuggine, D. David, D. Parikh, D. Liskovich, D. Foss, D. Wang, D. Le, D. Holland, E. Dowling, E. Jamil, E. Montgomery, E. Presani, E. Hahn, E. Wood, E. Le, E. Brinkman, E. Arcaute, E. Dunbar, E. Smothers, F. Sun, F. Kreuk, F. Tian, F. Kokkinos, F. Ozgenel, F. Caggioni, F. Kanayet, F. Seide, G. M. Florez, G. Schwarz, G. Badeer, G. Swee, G. Halpern, G. Herman, G. Sizov, Guangyi, Zhang, G. Lakshminarayanan, H. Inan, H. Shojanazeri, H. Zou, H. Wang, H. Zha, H. Habeeb, H. Rudolph, H. Suk, H. Aspegren, H. Goldman, H. Zhan, I. Damlaj, I. Molybog, I. Tufanov, I. Leontiadis, I. Veliche, I. Gat, J. Weissman, J. Geboski, J. Kohli, J. Lam, J. Asher, J. Gaya, J. Marcus, J. Tang, J. Chan, J. Zhen, J. Reizenstein, J. Teboul, J. Zhong, J. Jin, J. Yang, J. Cummings, J. Carvill, J. Shepard, J. McPhie, J. Torres, J. Ginsburg, J. Wang, K. Wu, K. H. U, K. Saxena, K. Khandelwal, K. Zand, K. Matosich, K. Veeraraghavan, K. Michelena, K. Li, K. Jagadeesh, K. Huang, K. Chawla, K. Huang, L. Chen, L. Garg, L. A, L. Silva, L. Bell, L. Zhang, L. Guo, L. Yu, L. Moshkovich, L. Wehrstedt, M. Khabsa, M. Avalani, M. Bhatt, M. Mankus, M. Hasson, M. Lennie, M. Reso, M. Groshev, M. Naumov, M. Lathi, M. Keneally, M. Liu, M. L. Seltzer, M. Valko, M. Restrepo, M. Patel, M. Vyatskov, M. Samvelyan, M. Clark, M. Macey, M. Wang, M. J. Hermoso, M. Metanat, M. Rastegari, M. Bansal, N. Santhanam, N. Parks, N. White, N. Bawa, N. Singhal, N. Egebo, N. Usunier, N. Mehta, N. P. Laptev, N. Dong, N. Cheng, O. Chernoguz, O. Hart, O. Salpekar, O. Kalinli, P. Kent, P. Parekh, P. Saab, P. Balaji, P. Rittner, P. Bontrager, P. Roux, P. Dollar, P. Zvyagina, P. Ratanchandani, P. Yuvraj, Q. Liang, R. Alao, R. Rodriguez, R. Ayub, R. Murthy, R. Nayani, R. Mitra, R. Parthasarathy, R. Li, R. Hogan, R. Battey, R. Wang, R. Howes, R. Rinott, S. Mehta, S. Siby, S. J. Bondu, S. Datta, S. Chugh, S. Hunt, S. Dhillon, S. Sidorov, S. Pan, S. Mahajan, S. Verma, S. Yamamoto, S. Ramaswamy, S. Lindsay, S. Lindsay, S. Feng, S. Lin, S. C. Zha, S. Patil, S. Shankar, S. Zhang, S. Zhang, S. Wang, S. Agarwal, S. Sajuyigbe, S. Chintala, S. Max, S. Chen, S. Kehoe, S. Satterfield, S. Govindaprasad, S. Gupta, S. Deng, S. Cho, S. Virk, S. Subramanian, S. Choudhury, S. Goldman, T. Remez, T. Glaser, T. Best, T. Koehler, T. Robinson, T. Li, T. Zhang, T. Matthews, T. Chou, T. Shaked, V. Vontimitta, V. Ajayi, V. Montanez, V. Mohan, V. S. Kumar, V. Mangla, V. Ionescu, V. Poenaru, V. T. Mihailescu, V. Ivanov, W. Li, W. Wang, W. Jiang, W. Bouaziz, W. Constable, X. Tang, X. Wu, X. Wang, X. Wu, X. Gao, Y. Kleinman, Y. Chen, Y. Hu, Y. Jia, Y. Qi, Y. Li, Y. Zhang, Y. Zhang, Y. Adi, Y. Nam, Yu, Wang, Y. Zhao, Y. Hao, Y. Qian, Y. Li, Y. He, Z. Rait, Z. DeVito, Z. Rosnbrick, Z. Wen, Z. Yang, Z. Zhao, and Z. Ma The llama 3 herd of models. External Links: 2407.21783, [Link](https://arxiv.org/abs/2407.21783) Cited by: §4.

[^12]: A. Graves Adaptive computation time for recurrent neural networks. ArXiv abs/1603.08983. External Links: [Link](https://api.semanticscholar.org/CorpusID:8224916) Cited by: §2.

[^13]: K. Hatalis, D. Christou, J. Myers, S. J. Jones, K. Lambert, A. Amos-Binks, Z. A. Dannenhauer, and D. Dannenhauer Memory matters: the need to improve long-term memory in llm-agents. In Proceedings of the 2023 AAAI Fall Symposia, Arlington, Virginia, USA, October 25-27, 2023, C. W. Geib and R. P. A. Petrick (Eds.), pp. 277–280. External Links: [Link](https://doi.org/10.1609/aaaiss.v2i1.27688), [Document](https://dx.doi.org/10.1609/AAAISS.V2I1.27688) Cited by: §2.

[^14]: D. Hendrycks, C. Burns, S. Kadavath, A. Arora, S. Basart, E. Tang, D. Song, and J. Steinhardt Measuring mathematical problem solving with the MATH dataset. In Thirty-fifth Conference on Neural Information Processing Systems Datasets and Benchmarks Track (Round 2), External Links: [Link](https://openreview.net/forum?id=7Bywt2mQsCe) Cited by: §4.

[^15]: S. Hong, M. Zhuge, J. Chen, X. Zheng, Y. Cheng, J. Wang, C. Zhang, Z. Wang, S. K. S. Yau, Z. Lin, L. Zhou, C. Ran, L. Xiao, C. Wu, and J. Schmidhuber MetaGPT: meta programming for a multi-agent collaborative framework. In The Twelfth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=VtmBAGCN7o) Cited by: §1, §2.

[^16]: A. Kabir, J. Xue, M. Zheng, and Q. Lou HW-Router: hardware-aware routing for scalable multi-LLM serving. In Proceedings of the 63rd Design Automation Conference (DAC), Cited by: §2.

[^17]: J. Kaplan, S. McCandlish, T. Henighan, T. B. Brown, B. Chess, R. Child, S. Gray, A. Radford, J. Wu, and D. Amodei Scaling laws for neural language models. CoRR abs/2001.08361. External Links: [Link](https://arxiv.org/abs/2001.08361), 2001.08361 Cited by: §9.

[^18]: D. P. Kingma and M. Welling Auto-encoding variational bayes. In 2nd International Conference on Learning Representations, ICLR 2014, Banff, AB, Canada, April 14-16, 2014, Conference Track Proceedings, Y. Bengio and Y. LeCun (Eds.), External Links: [Link](http://arxiv.org/abs/1312.6114) Cited by: §3.3.

[^19]: G. Li, H. A. A. K. Hammoud, H. Itani, D. Khizbullin, and B. Ghanem CAMEL: communicative agents for "mind" exploration of large language model society. In Thirty-seventh Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=3IyL2XWDkG) Cited by: §1.

[^20]: S. Li, H. Hasson, and J. Ghosh OMAC: a holistic optimization framework for LLM-based multi-agent collaboration. In Forty-third International Conference on Machine Learning, External Links: [Link](https://openreview.net/forum?id=6C4YQcq8YX) Cited by: §2.

[^21]: T. Liang, Z. He, W. Jiao, X. Wang, Y. Wang, R. Wang, Y. Yang, S. Shi, and Z. Tu Encouraging divergent thinking in large language models through multi-agent debate. In Proceedings of the 2024 Conference on Empirical Methods in Natural Language Processing, Y. Al-Onaizan, M. Bansal, and Y. Chen (Eds.), Miami, Florida, USA, pp. 17889–17904. External Links: [Link](https://aclanthology.org/2024.emnlp-main.992/), [Document](https://dx.doi.org/10.18653/v1/2024.emnlp-main.992) Cited by: §1.

[^22]: Z. Liu, Y. Zhang, P. Li, Y. Liu, and D. Yang A dynamic LLM-powered agent network for task-oriented agent collaboration. In First Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=XII0Wp1XA9) Cited by: §1, §2.

[^23]: K. Mei, X. Zhu, W. Xu, M. Jin, W. Hua, Z. Li, S. Xu, R. Ye, Y. Ge, and Y. Zhang AIOS: LLM agent operating system. In Second Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=L4HHkCDz2x) Cited by: §2.

[^24]: Mistral AI Team Mistral nemo. Note: [https://mistral.ai/news/mistral-nemo/](https://mistral.ai/news/mistral-nemo/) Accessed: 2026-08-28 Cited by: §4.

[^25]: I. Ong, A. Almahairi, V. Wu, W. Chiang, T. Wu, J. E. Gonzalez, M. W. Kadous, and I. Stoica RouteLLM: learning to route LLMs from preference data. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=8sSqNntaMr) Cited by: §2.

[^26]: C. Packer, S. Wooders, K. Lin, V. Fang, S. G. Patil, I. Stoica, and J. E. Gonzalez MemGPT: towards llms as operating systems. arXiv preprint arXiv:2310.08560. External Links: [Link](https://arxiv.org/abs/2310.08560) Cited by: §2.

[^27]: C. Qian, W. Liu, H. Liu, N. Chen, Y. Dang, J. Li, C. Yang, W. Chen, Y. Su, X. Cong, J. Xu, D. Li, Z. Liu, and M. Sun ChatDev: communicative agents for software development. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), L. Ku, A. Martins, and V. Srikumar (Eds.), Bangkok, Thailand, pp. 15174–15186. External Links: [Link](https://aclanthology.org/2024.acl-long.810/), [Document](https://dx.doi.org/10.18653/v1/2024.acl-long.810) Cited by: §1, §2.

[^28]: C. Qian, Z. Xie, Y. Wang, W. Liu, K. Zhu, H. Xia, Y. Dang, Z. Du, W. Chen, C. Yang, Z. Liu, and M. Sun Scaling large language model-based multi-agent collaboration. In The Thirteenth International Conference on Learning Representations, ICLR 2025, Singapore, April 24-28, 2025, External Links: [Link](https://openreview.net/forum?id=K3n5jPkrU6) Cited by: §1, §4, Table 1, Table 1, Table 1.

[^29]: Z. Shao, P. Wang, Q. Zhu, R. Xu, J. Song, M. Zhang, Y. K. Li, Y. Wu, and D. Guo DeepSeekMath: pushing the limits of mathematical reasoning in open language models. CoRR abs/2402.03300. External Links: [Link](https://doi.org/10.48550/arXiv.2402.03300), [Document](https://dx.doi.org/10.48550/ARXIV.2402.03300), 2402.03300 Cited by: §3.8.

[^30]: Y. Wang, X. Ma, G. Zhang, Y. Ni, A. Chandra, S. Guo, W. Ren, A. Arulraj, X. He, Z. Jiang, T. Li, M. Ku, K. Wang, A. Zhuang, R. Fan, X. Yue, and W. Chen MMLU-pro: a more robust and challenging multi-task language understanding benchmark. In The Thirty-eight Conference on Neural Information Processing Systems Datasets and Benchmarks Track, External Links: [Link](https://openreview.net/forum?id=y10DM6R2r3) Cited by: §4.

[^31]: Z. Wang, Y. Wang, X. Liu, L. Ding, M. Zhang, J. Liu, and M. Zhang AgentDropout: dynamic agent elimination for token-efficient and high-performance LLM-based multi-agent collaboration. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), W. Che, J. Nabende, E. Shutova, and M. T. Pilehvar (Eds.), Vienna, Austria, pp. 24013–24035. External Links: [Link](https://aclanthology.org/2025.acl-long.1170/), [Document](https://dx.doi.org/10.18653/v1/2025.acl-long.1170), ISBN 979-8-89176-251-0 Cited by: §1, §2.

[^32]: J. Wei, X. Wang, D. Schuurmans, M. Bosma, brian ichter, F. Xia, E. H. Chi, Q. V. Le, and D. Zhou Chain of thought prompting elicits reasoning in large language models. In Advances in Neural Information Processing Systems, A. H. Oh, A. Agarwal, D. Belgrave, and K. Cho (Eds.), External Links: [Link](https://openreview.net/forum?id=_VjQlMeSB_J) Cited by: §4, Table 1.

[^33]: Q. Wu, G. Bansal, J. Zhang, Y. Wu, B. Li, E. Zhu, L. Jiang, X. Zhang, S. Zhang, J. Liu, A. H. Awadallah, R. W. White, D. Burger, and C. Wang AutoGen: enabling next-gen LLM applications via multi-agent conversations. In First Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=BAakY1hNKS) Cited by: §1.

[^34]: W. Xu, Z. Liang, K. Mei, H. Gao, J. Tan, and Y. Zhang A-mem: agentic memory for LLM agents. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=FiM0M8gcct) Cited by: §2.

[^35]: J. Xue, Q. Lou, J. Xing, and H. Huang R2-router: a new paradigm for LLM routing with reasoning. In Forty-third International Conference on Machine Learning, External Links: [Link](https://openreview.net/forum?id=S3m1tSp8F4) Cited by: §2.

[^36]: S. Yan, X. Yang, Z. Huang, E. Nie, Z. Ding, Z. Li, X. Ma, J. Bi, K. Kersting, J. Z. Pan, H. Schuetze, V. Tresp, and Y. Ma Memory-r1: enhancing large language model agents to manage and utilize memories via reinforcement learning. In Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), M. Liakata, V. P. Moreira, J. Zhang, and D. Jurgens (Eds.), San Diego, California, United States, pp. 12805–12825. External Links: [Link](https://aclanthology.org/2026.acl-long.583/), [Document](https://dx.doi.org/10.18653/v1/2026.acl-long.583), ISBN 979-8-89176-390-6 Cited by: §2.

[^37]: A. Yang, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Li, D. Liu, F. Huang, H. Wei, H. Lin, J. Yang, J. Tu, J. Zhang, J. Yang, J. Yang, J. Zhou, J. Lin, K. Dang, K. Lu, K. Bao, K. Yang, L. Yu, M. Li, M. Xue, P. Zhang, Q. Zhu, R. Men, R. Lin, T. Li, T. Xia, X. Ren, X. Ren, Y. Fan, Y. Su, Y. Zhang, Y. Wan, Y. Liu, Z. Cui, Z. Zhang, and Z. Qiu Qwen2.5 technical report. CoRR abs/2412.15115. External Links: [Link](https://doi.org/10.48550/arXiv.2412.15115), [Document](https://dx.doi.org/10.48550/ARXIV.2412.15115), 2412.15115 Cited by: §4.

[^38]: Y. Yue, G. Zhang, B. Liu, G. Wan, K. Wang, D. Cheng, and Y. Qi MasRouter: learning to route LLMs for multi-agent systems. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), W. Che, J. Nabende, E. Shutova, and M. T. Pilehvar (Eds.), Vienna, Austria, pp. 15549–15572. External Links: [Link](https://aclanthology.org/2025.acl-long.757/), [Document](https://dx.doi.org/10.18653/v1/2025.acl-long.757), ISBN 979-8-89176-251-0 Cited by: §1, §14, §2, §4, §4.1, Table 1.

[^39]: G. Zhang, Y. Yue, Z. Li, S. Yun, G. Wan, K. Wang, D. Cheng, J. X. Yu, and T. Chen Cut the crap: an economical communication pipeline for LLM-based multi-agent systems. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=LkzuPorQ5L) Cited by: §1, §2.

[^40]: J. Zhang, J. Xiang, Z. Yu, F. Teng, X. Chen, J. Chen, M. Zhuge, X. Cheng, S. Hong, J. Wang, B. Zheng, B. Liu, Y. Luo, and C. Wu AFlow: automating agentic workflow generation. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=z5uVAKwmjf) Cited by: §2, §4, Table 1.

[^41]: J. Zhang, X. Xu, N. Zhang, R. Liu, B. Hooi, and S. Deng Exploring collaboration mechanisms for LLM agents: a social psychology view. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), L. Ku, A. Martins, and V. Srikumar (Eds.), Bangkok, Thailand, pp. 14544–14607. External Links: [Link](https://aclanthology.org/2024.acl-long.782/), [Document](https://dx.doi.org/10.18653/v1/2024.acl-long.782) Cited by: §1.

[^42]: Y. Zhang, M. Zheng, and Q. Lou SecureRouter: encrypted routing for efficient secure inference. CoRR abs/2604.15499. External Links: [Link](https://doi.org/10.48550/arXiv.2604.15499), [Document](https://dx.doi.org/10.48550/ARXIV.2604.15499), 2604.15499 Cited by: §2.

[^43]: M. Zhuge, W. Wang, L. Kirsch, F. Faccio, D. Khizbullin, and J. Schmidhuber GPTSwarm: language agents as optimizable graphs. In Forty-first International Conference on Machine Learning, ICML 2024, Vienna, Austria, July 21-27, 2024, R. Salakhutdinov, Z. Kolter, K. A. Heller, A. Weller, N. Oliver, J. Scarlett, and F. Berkenkamp (Eds.), Proceedings of Machine Learning Research, Vol. 235, pp. 62743–62767. External Links: [Link](https://proceedings.mlr.press/v235/zhuge24a.html) Cited by: §1, §2.
