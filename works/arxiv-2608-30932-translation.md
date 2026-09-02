---
sourceTitle: "Beacon: LLM Multi-Agent Driven Hardware Design Space Exploration for Heterogeneous Multi-Chiplet Deep Learning Accelerators"
sourceUrl: "https://arxiv.org/html/2608.30932v1"
requestedUrl: "https://arxiv.org/html/2608.30932v1"
title: "Beacon: 基于 LLM 多智能体驱动的异构多芯粒深度学习加速器硬件设计空间探索"
adapter: "generic"
capturedAt: "2026-09-02T07:21:39.539Z"
conversionMethod: "defuddle"
kind: "generic/article"
sourceLanguage: "en"
pipelineRunId: "batch-20260902-152050"
pipelineSource: "translate/batch-20260902-152050/works-ready/arxiv-2608-30932-translation.md"
sourceFigureCount: 8
---

# Beacon: 基于 LLM 多智能体驱动的异构多芯粒深度学习加速器硬件设计空间探索

Boyu Li    Zongwei Zhu    Qianyue Cao    Xi Li    Xuehai Zhou

###### 摘要

异构多芯粒加速器允许独立配置各个芯粒（Chiplet，可独立配置的计算单元），以更好地匹配不同算子特性并提高推理效率。然而，异构性使得模拟器评估成本高昂，限制了硬件设计空间探索（HW-DSE）中可承受的迭代次数。主流数据驱动方法主要依赖最终指标和少量预定义状态，需要大量搜索迭代才能隐式学习输入参数与优化目标之间的关系，这使得它们在该场景下效果欠佳。实际上，评估器还会生成关于执行时间线、资源利用率、内存访问和通信行为的详细报告。大语言模型（LLM）可以结合领域知识与这些报告，显式识别瓶颈位置、性能退化原因以及参数调整方向，从而在有限迭代预算下改进每个设计决策。基于这一观察，我们提出 Beacon，一个报告驱动的 LLM 多智能体框架，用于异构多芯粒硬件设计空间探索。Beacon 采用层次化智能体进行瓶颈定位、根因诊断和硬件候选生成，并结合分析工具箱和 RAG 记忆实现闭环搜索。在相同的有限迭代预算下，与随机搜索、贝叶斯优化和强化学习相比，Beacon 将复合延迟-能耗-成本目标降低了 25.1%–93.5%。

## I 引言

随着深度学习模型规模和复杂性的持续增长，特别是在大语言模型（LLM）时代，传统的技术扩展方式已越来越难以满足模型推理的计算需求。单片加速器受到晶圆良率和光罩限制的约束，通过更大芯片进行进一步扩展变得日益困难[^1]。多芯粒集成为大模型推理提供了可扩展的路径。异构多芯粒加速器进一步允许各个芯粒采用不同的数据流架构、计算资源和内存配置，实现对不同推理阶段和算子特性的细粒度适配，从而提高推理效率[^2][^3]。

然而，异构性也显著增加了硬件设计空间探索（HW-DSE）的成本[^4]。每次 HW-DSE 迭代通常包含两个步骤：设计决策和模拟器评估。设计决策本身耗时相对较少，而模拟器评估需要联合工作负载映射搜索、芯粒级模拟和芯粒间通信建模，因此主导了每次迭代的运行时间[^5]。这一问题在异构多芯粒设计中更为突出，因为必须在不同芯粒配置上评估工作负载性能，导致评估时间随异构芯粒数量线性增长。即使在高性能多核服务器上，一次完整评估通常也需要数十分钟，使得一次 HW-DSE 运行仅能进行数十次迭代[^6]。因此，主流 HW-DSE 方法在该场景下往往表现不佳。

当前的 HW-DSE 决策方法主要采用数据驱动方法，包括离线代理模型和基于强化学习与贝叶斯优化（BO）的在线方法[^7][^8][^9][^6]。这些方法通常需要数千次迭代才能收敛到满意的设计点，这使得它们不适用于迭代预算有限的异构多芯粒 HW-DSE。我们观察到，这种高迭代需求在很大程度上源于每次设计决策可用的信息有限。数据驱动方法通常将评估器视为黑盒，主要基于每次评估产生的最终指标和少量预定义状态变量做出决策。因此，它们必须依赖重复试验来隐式捕获输入参数与最终目标之间的关系。

LLM 为从每次评估中提取更多决策相关信息提供了新机遇[^10][^11][^12]。除了最终指标，现代加速器评估器还会产生包含执行时间线、每层延迟和能耗、资源利用率、映射行为、DRAM 访问和芯粒间通信的细粒度报告。传统决策方法通常将每次评估表示为由硬件配置、预定义状态和最终指标组成的搜索样本，而没有显式建模报告中的诊断信息，如瓶颈位置、性能退化原因以及硬件参数之间的交互。因此，当候选配置性能不佳时，传统方法无法从单次评估中直接确定是某个参数无效，还是退化由参数组合不当引起。相反，它们必须从后续样本中逐步学习参数与目标之间的统计关系。而 LLM 可以结合硬件领域知识与评估器报告，将每次评估转化为识别瓶颈、归因根本原因并建议参数调整方向的诊断结果，从而为下一次搜索决策提供更直接的指导。

Fig. 1: 展示 LLM 相对于贝叶斯优化（BO）优势的示例。在包含 324 个设计点的搜索空间中，BO 需要 86 次评估才能找到最优设计，而 LLM 仅需 5 次。中间面板显示了 LLM 的决策过程。下方面板显示了 BO 的搜索轨迹，包括归一化到最优值的目标以及每次迭代的参数选择。

Fig. 1 展示了这种信息利用方式的差异。该案例将 QKV 生成和 QK<sup>⊤</sup> 计算映射到两个芯粒上，并在包含 324 个设计点的空间中搜索最优配置。如 Fig. 1 下方面板所示，BO 快速发现 QK<sup>⊤</sup> 偏好输出固定型（OS）数据流架构和小缓冲区。然而，在为芯粒 A 探索高计算配置时，它将权重固定型（WS）数据流架构和 16K MAC 单元与不足的 2 MB 缓冲区组合，导致目标严重退化。由于 BO 仅观察到最终标量目标，它无法直接确定失败是由高计算配置本身引起，还是由缓冲区容量不足引起。因此，它在芯粒 A 的 4K MAC 单元附近徘徊了很长时间，直到第 67-68 次评估才发现 WS、16K MAC 单元和 8 MB 缓冲区的有效组合。BO 最终在第 86 次评估增加芯粒 B 的计算容量后达到最优。相比之下，如中间面板所示，LLM 直接从初始报告中识别出 QKV 生成是主要瓶颈，并根据其工作负载特性为芯粒 A 选择 WS、16K MAC 单元和 8 MB 缓冲区，同时为 QK<sup>⊤</sup> 保留 OS 和小缓冲区。LLM 随后从后续报告中观察到主要优化机会已转移到芯粒 B，并在第 5 次评估时通过增加其计算资源达到最优设计。

该案例表明，LLM 可以提取标量反馈无法直接提供的诊断关系。对于性能不佳的参数组合，LLM 能够识别退化的实际原因，区分单个参数的影响与参数交互，并确定硬件修改后瓶颈是否已转移。传统方法必须从多个样本中逐步学习哪些配置通常更优，而 LLM 可以直接分析当前配置为何性能不佳以及下一步应该修改什么。这种诊断能力使得每个决策在有限评估预算下更具针对性。

基于这些观察，我们提出 Beacon，一个报告驱动的 LLM 多智能体 HW-DSE 框架，用于异构多芯粒加速器，旨在有限评估预算下改进设计决策。Beacon 将每个决策组织为瓶颈定位、根因诊断和架构修改，从而将细粒度评估证据转化为有针对性且可追溯的搜索行动。

主要贡献总结如下：

1. 我们为异构多芯粒加速器 HW-DSE 引入了报告驱动的 LLM 智能体范式。与主要由最终目标值驱动的传统黑盒方法不同，它利用细粒度评估器报告在有限评估预算下指导瓶颈诊断和硬件调整。与先前专注于 EDA 流程自动化的基于 LLM 的芯片设计研究不同，我们的工作针对架构级硬件设计空间探索。

2. 我们设计了 Beacon，一个用于设计空间探索的层次化协作 LLM 智能体框架。Beacon 将搜索过程划分为模型级瓶颈发现、层级根因诊断和架构级候选生成。它通过 ReAct 风格[^13]的交互方案组织智能体证据获取和工具调用。Beacon 进一步集成了专门的分析工具箱和 RAG[^14] 记忆模块，构建了用于 HW-DSE 的闭环搜索工作流。Beacon 已开源：[https://anonymous.4open.science/r/Beacon-42BC/](https://anonymous.4open.science/r/Beacon-42BC/)。

3. 我们在大模型推理工作负载上系统评估了 Beacon。在相同的有限评估预算下，与随机搜索、贝叶斯优化和强化学习相比，Beacon 将复合延迟-能耗-成本目标降低了 25.1% 至 93.5%，证明了报告驱动搜索在复杂多芯粒加速器设计空间探索中的有效性。

## II 相关工作

### II-A 加速器硬件设计空间探索

深度学习加速器的硬件设计空间探索（HW-DSE）可大致分为离线代理模型方法和在线搜索方法。离线代理模型方法收集设计样本并训练模型来预测候选硬件配置的质量。例如，Mind Mappings[^7]、GANDSE[^15]、VAESA[^16] 和 AIRCHITECT[^17][^18] 使用可微代理模型、生成对抗网络、变分自编码器、多层感知机或对比学习模型来优化硬件参数。在线搜索方法在搜索过程中评估候选设计并迭代更新搜索策略。例如，DiGamma[^19] 和 ConfuciuX[^9] 使用遗传算法或强化学习来优化硬件配置，而 HASCO[^20] 和 Spotlight[^21] 使用改进的贝叶斯优化方法来探索硬件参数。

这些方法为加速器参数搜索提供了有用的基础，但它们对大规模数据采样的依赖使得它们难以直接应用于评估成本高昂的异构多芯粒设计空间探索。

### II-B 多芯粒加速器设计空间探索

多芯粒 DNN 加速器的架构设计和设计空间探索主要研究工作负载如何在芯粒间映射和执行。Simba[^22] 展示了基于多芯片模块的 DNN 推理加速器，其硬件设计主要依赖人工架构配置。MOHaM[^2] 针对多个 DNN 工作负载，使用多目标遗传算法搜索帕累托设计。Gemini[^23] 研究了大规模 DNN 芯粒加速器的架构与映射联合优化，硬件候选主要通过网格搜索枚举。Compass[^6] 为 LLM 推理服务工作负载构建了多芯粒加速器评估器和映射搜索框架，并在预定义硬件空间上应用贝叶斯优化。

这些研究为多芯粒评估和映射提供了支持，但它们的硬件搜索通常基于预定义候选或相对简单的搜索方法，这限制了对硬件设计空间的探索。

### II-C 芯片设计智能体

LLM 智能体最近已应用于芯片设计。ChatEDA[^10] 使用 LLM 作为 EDA 智能体进行任务分解、脚本生成和 RTL 到 GDSII 流程执行。MAHL[^24] 提出了由多个 LLM 智能体引导的层次化芯粒设计流程，通过自适应调试支持设计生成和修复。LayoutCopilot[^11] 构建了基于 LLM 的协作多智能体框架用于交互式模拟布局设计。CROP[^25] 结合电路检索、LLM 推理和参数引导优化，用于电路设计空间中的候选检索和改进。Atelier[^12] 使用多个 LLM 智能体和电路知识库进行自动化模拟电路分析和设计决策。

与上述研究相比，本工作专注于硬件参数的架构级组合优化，而非 EDA 流程执行或电路级优化。现有 LLM 智能体工作通常集中在生成脚本、代码、布局操作或电路候选上，主要依赖编译、仿真、规则检查或人工交互的反馈。本工作的核心贡献在于展示如何在 HW-DSE 中为 LLM 智能体设计层次化协作机制，使它们能够使用非结构化数据进行组合优化。我们的工作与这些研究正交，填补了将 LLM 智能体应用于该场景的空白。

## III 预备知识

### III-A 异构多芯粒加速器

![Refer to caption](imgs/img-001-hardware.png)

Fig. 2: 异构多芯粒加速器的抽象表示。

如 Fig. 2 所示，本工作考虑的硬件设计基于多芯粒深度学习加速器的通用抽象。该抽象源自先前芯粒设计空间探索研究中的常见特征[^23][^6][^2][^3]。通过改变配置参数，它可以表示不同的多芯粒加速器设计。

在该抽象中，多个计算芯粒通过封装内网络（NoP）连接以支持跨芯粒数据交换。位于阵列边界的芯粒通过 IO 芯片或内存接口访问外部 DRAM。该抽象既可以表示同构多芯粒加速器，也可以表示异构多芯粒加速器，其中不同芯粒可以使用不同的数据流架构或微架构。

每个计算芯粒类似于传统的单片加速器。它包含全局缓冲区（GLB）、处理单元（PE）阵列、片上网络（NoC）、控制单元和后处理单元。每个 PE 进一步包含并行乘累加阵列和更细粒度的缓冲区。

芯粒通常被分配一层的工作负载。层工作负载根据所选数据流架构进一步分块，并由芯粒内的 PE 阵列处理。不同的计算芯粒可以具有不同的数据流架构和计算或内存配置，以便更好地匹配具有不同计算强度和架构偏好的层。

### III-B 硬件设计空间

本工作专注于异构多芯粒加速器的架构级硬件设计。设计变量包括芯粒数量、每个芯粒的配置以及整个加速器共享的系统参数。

首先，搜索过程选择芯粒数量。设 $\mathcal{N}$ 表示合法芯粒数量的集合。所选芯粒数量满足

$$
N\in\mathcal{N}.
$$

对于每个合法芯粒数量，硬件模板推导相应的二维阵列形状为

$$
\phi(N)=(H_{N},W_{N}),\qquad H_{N}W_{N}=N.
$$

确定芯粒数量后，搜索过程独立配置阵列中的每个芯粒。设 $\mathcal{C}$、$\mathcal{B}$ 和 $\mathcal{D}$ 分别表示计算容量、片上缓冲区容量和数据流架构的合法集合。单个芯粒的配置空间为

$$
\mathcal{T}=\mathcal{C}\times\mathcal{B}\times\mathcal{D}.
$$

计算容量决定计算单元数量以及 PE 或 MAC 组织。缓冲区容量决定片上内存资源，而数据流架构决定芯粒内的数据复用和执行模式。芯粒 $i$ 的配置为

$$
t_{i}=(c_{i},b_{i},d_{i})\in\mathcal{T}.
$$

每个芯粒可以独立从 $\mathcal{T}$ 中选择任何合法配置。完整芯粒阵列的配置为

$$
z_{\mathrm{chip}}=(t_{1},t_{2},\ldots,t_{N})\in\mathcal{T}^{N}.
$$

除了芯粒数量和每个芯粒的配置外，整个加速器共享的系统参数也必须协调。我们将它们分为系统级硬件参数和系统级映射参数。设 $\mathcal{G}_{\mathrm{hw}}$ 和 $\mathcal{G}_{\mathrm{map}}$ 分别表示它们的合法空间。系统参数空间为

$$
\mathcal{G}=\mathcal{G}_{\mathrm{hw}}\times\mathcal{G}_{\mathrm{map}}.
$$

系统级硬件参数描述全局共享的硬件资源，如 NoP 和 DRAM 带宽。系统级映射参数描述工作负载分区和执行组织，包括张量并行和微批次大小。虽然它们是映射参数，但它们与硬件配置紧密交互并实质性影响执行效率。因此，我们将它们包含在搜索空间中。系统配置表示为

$$
z_{\mathrm{sys}}=(z_{\mathrm{sys}}^{\mathrm{hw}},z_{\mathrm{sys}}^{\mathrm{map}}),\quad z_{\mathrm{sys}}^{\mathrm{hw}}\in\mathcal{G}_{\mathrm{hw}},\quad z_{\mathrm{sys}}^{\mathrm{map}}\in\mathcal{G}_{\mathrm{map}}.
$$

完整的设计配置表示为

$$
z=(N,z_{\mathrm{chip}},z_{\mathrm{sys}}).
$$

由此产生的硬件设计空间为

$$
\mathcal{Z}=\bigcup_{N\in\mathcal{N}}\left(\{N\}\times\mathcal{T}^{N}\times\mathcal{G}\right).
$$

搜索过程首先选择芯粒数量并推导阵列形状。然后独立配置每个芯粒，最后选择系统级硬件和映射参数。该设计空间可以表示从同构设计到多维异构设计的多芯粒加速器配置。

## IV 方法论

本节首先介绍 Beacon 的设计原则。Beacon 遵循通用智能体搜索方法的基本思想，但它并不直接将通用 LLM 智能体应用于硬件搜索。相反，它专门针对 HW-DSE 进行了优化。具体而言，我们将 HW-DSE 组织为一个由决策制定、记忆和行动/观察组成的闭环过程。决策能力根据当前评估反馈生成下一个搜索方向。记忆能力存储和复用历史试错经验。行动/观察能力将搜索决策转换为可评估的硬件配置，并从评估环境中获取反馈。

在决策能力内部，Beacon 进一步采用层次化设计。该设计遵循硬件架构师分析性能瓶颈的常见流程。给定硬件评估结果，设计者通常首先观察端到端指标、执行时间线、芯粒运行时状态和执行气泡，以决定哪些层或算子组值得关注。然后，设计者分析候选区域中的细粒度计算、内存和通信行为，以识别主要瓶颈原因。最后，设计者根据根本原因和硬件约束选择硬件参数更新。相应地，Beacon 将搜索决策分解为三个连续问题：在哪里优化、为什么是瓶颈、如何修改硬件。它不依赖单个 LLM 读取完整报告并直接生成硬件配置。这种层次化设计减少了长报告造成的上下文压力，降低了过早参数修改的风险，并使每个决策步骤可追溯到显式硬件证据。

本节的其余部分详细描述框架实现。

![Refer to caption](imgs/img-002-framework.png)

Fig. 3: 所提出的基于 LLM 的多智能体硬件搜索框架概览。

### IV-A 概览

Fig. 3 展示了整体框架。该框架接受三类输入：模型工作负载、硬件搜索空间和搜索配置。模型工作负载指定目标模型和推理场景，包括层结构、输入大小、批次设置以及预填充或解码模式。硬件搜索空间定义合法的架构参数，如芯粒大小、芯粒类型、DRAM 带宽、NoP 带宽、微批次大小和张量并行。搜索配置指定初始硬件配置、目标函数、评估预算和输出设置。框架产生两个输出：在评估预算内找到的优化硬件配置，以及记录每次迭代中指标、瓶颈状态、检索案例、解决方案提议、工具调用和硬件修改的搜索轨迹。

该框架包含四个主要组件。第一个组件是智能体搜索引擎，由模型级智能体、层级智能体和解决方案智能体组成。这些智能体分别负责全局瓶颈发现、层级瓶颈诊断和硬件候选生成。第二个组件是分析工具箱。它将评估报告、搜索状态和硬件配置封装为可调用工具，为智能体提供结构化证据。如 Fig. 3 所示，这些工具可以根据功能范围进一步分为四类：搜索上下文工具、全局分析工具、层分析工具和硬件分析工具。第三个组件是 RAG 记忆。它使用瓶颈状态描述（BSD）和硬件状态作为检索键，并返回相似的历史搜索案例作为解决方案生成的先验经验。第四个组件是评估器适配器。它封装底层加速器评估器，将硬件候选转换为标准化指标和详细报告，并在评估前归一化硬件候选。

Fig. 3 中的黑色箭头表示一次在线搜索迭代内的信息流。评估器适配器评估当前硬件并产生指标和详细报告。智能体然后使用分析工具箱收集证据，从全局瓶颈发现进展到层级瓶颈诊断，再到硬件候选生成。解决方案智能体输出新解决方案，该解决方案被具体化为合法硬件候选并在下一次迭代中评估。橙色箭头表示跨迭代的经验流。层级智能体生成的 BSD 用于查询 RAG 记忆。检索到的历史搜索案例提供给解决方案智能体，每个已评估的转换在评估后写回记忆。通过这种方式，框架使用当前评估报告进行即时诊断，同时跨迭代积累成功和不成功的案例。

### IV-B 智能体搜索引擎

#### IV-B1 提示词和 ReAct 设计

Fig. 4: 模型级智能体执行 ReAct 交互的过程。

三个智能体共享相同的提示词组织，但每个智能体有不同的角色提示词、任务目标和输出模式。以模型级智能体为例，Fig. 4 展示了执行 ReAct 风格调用的整个过程。每次智能体调用分为两个阶段。第一阶段是 ReAct 风格的证据收集，智能体在 LLM 决策和工具调用之间交替。第二阶段是最终综合，智能体根据收集的工具观察产生结构化输出。

系统提示词由三部分组成。第一部分是智能体特定的角色提示词，定义角色、任务边界和预期证据来源。例如，模型级智能体被定义为用于全模型执行行为的架构分析师，层级智能体被定义为层级瓶颈诊断智能体，解决方案智能体被定义为硬件设计空间搜索智能体。第二部分是共享的 ReAct 协议。它要求每个步骤返回严格的 JSON，并选择一个工具调用或终止动作。第三部分是从分析工具箱序列化的可用工具列表，包括工具名称、描述和参数模式。将工具描述放在系统提示词中使工具使用对后续上下文压缩不太敏感。

在每个 ReAct 步骤中，智能体要么请求一个工具观察，要么停止工具使用。如果请求工具，系统执行该工具并将结构化观察附加到对话中。如果智能体有足够证据，或达到步骤预算，工具使用结束。然后附加最终输出提示词，请求智能体特定模式下的严格 JSON 响应。最终响应在传递给下游组件之前经过验证。该设计将 LLM 的角色限制在证据选择、证据解释和决策生成，而报告解析、硬件归一化和状态存储由确定性组件处理。

#### IV-B2 模型级智能体

模型级智能体从全模型执行角度识别候选瓶颈层。其输入包括所选分析基准的指标、详细报告、搜索状态、硬件摘要和工具箱接口。智能体首先使用搜索上下文工具比较当前、先前和最佳评估配置，然后为当前迭代选择分析基准。这一步骤是必要的，因为最新配置并不总是最具信息量的。例如，如果先前的搜索移动导致明显退化，分析最佳配置可以为下一个决策提供更好的基础。

选择分析基准后，智能体使用全局分析工具和层排名工具从多个视图收集证据。这些视图包括延迟、能耗、成本、目标变化、层间依赖、核心利用率、层组贡献和层排名视图。此阶段仅决定哪些层或算子区域需要进一步诊断。它不提出硬件变更。

Table I 总结了模型级智能体的结构化输出。该设计强调全局证据。高延迟的层不一定是最佳搜索目标，因为它可能不在关键路径上，或对能耗或成本贡献很小。因此，模型级智能体在选择详细诊断候选之前结合多个全局视图。

TABLE I: 模型级智能体的输出字段。

| 字段 | 含义 |
| --- | --- |
| Analysis base | 用作分析基准的已评估设计。 |
| Summary | 全模型瓶颈的简短摘要。 |
| Candidate layers | 候选层，包含算子组、关注类型、排名指标、证据和置信度。 |
| Bottleneck objective | 主要关注目标，如延迟、能耗、成本或混合。 |
| Rank views | 智能体使用的层排名视图。 |
| Global findings | 额外的全模型观察。 |

#### IV-B3 层级智能体

层级智能体接收来自模型级智能体的候选层并诊断这些层为何成为瓶颈。其输入包括候选层列表、所选分析基准的详细报告、硬件上下文、搜索状态和工具箱接口。智能体主要使用层分析工具。当芯粒放置或异构布局与通信行为相关时，它也可能使用硬件分析工具。

诊断考虑计算、内存和通信维度。计算维度涵盖计算阵列压力、MAC 利用率和算子计算密度。内存维度涵盖缓冲区使用和 DRAM 访问行为。通信维度涵盖 NoP 传输开销。该智能体的输出是瓶颈状态描述（BSD），总结在 Table II 中。

TABLE II: 瓶颈状态描述中的主要字段。

| 字段 | 含义 |
| --- | --- |
| Primary impact | 主要影响的目标，如延迟、能耗、成本或混合。 |
| Dominant root cause | 主导原因，如计算、内存、通信、缓冲区、调度或不平衡。 |
| Layer diagnoses | 每层诊断，包含影响类型、根本原因、比率、特征和文本解释。 |
| Retrieval description | 用于 RAG 检索的紧凑语义描述。 |
| Root-cause summary | 候选层的根因维度摘要。 |
| Recommended focus | 推荐解决方案智能体检查的硬件参数。 |

BSD 是框架中的核心中间表示。它将复杂的详细报告压缩为稳定的诊断状态。它还充当 RAG 记忆的检索键，使得历史案例通过瓶颈相似性而非仅通过硬件 JSON 相似性进行检索。

#### IV-B4 解决方案智能体

解决方案智能体将 BSD、历史搜索案例、当前硬件状态和硬件搜索空间约束转换为下一个解决方案。其输入包括来自层级智能体的 BSD、来自 RAG 记忆的检索案例、当前硬件配置、搜索状态和硬件分析工具。

智能体通常遵循三个步骤。首先，它将诊断出的瓶颈映射到候选硬件参数。例如，计算或缓冲区瓶颈通常指向芯粒大小，内存瓶颈可能指向 DRAM 带宽或微批次大小，通信瓶颈可能指向 NoP 带宽、芯粒类型布局或张量并行。其次，它比较相似的历史搜索案例，以识别在先前迭代中有效或无效的行动。第三，它使用硬件分析工具具体化合法候选，并选择一个候选作为最终新解决方案。

Table III 总结了解决方案智能体的输出字段。最终硬件候选不直接取自自由格式的 LLM 输出。它在评估前通过硬件工具和评估器适配器归一化和验证。

TABLE III: 解决方案智能体的输出字段。

| 字段 | 含义 |
| --- | --- |
| Strategy | 本次迭代搜索策略的简短名称。 |
| Hardware update | 高层硬件修改意图。 |
| Selected candidate | 可选的工具调用具体化候选引用。 |
| Actions | 参数变更，如带宽或芯粒类型变更。 |
| Rationale | 基于瓶颈证据、历史和成本的推理。 |
| History usage | 检索案例如何影响决策。 |
| Cost risk | 预期的成本影响和风险。 |
| Expected objective direction | 整体目标的预期方向。 |
### IV-C 分析工具箱

分析工具箱为搜索循环提供结构化的证据访问。它遵循三个设计原则。首先，工具应覆盖从搜索状态比较、全局指标、层级诊断到硬件修改的完整路径。这避免了智能体直接解析原始报告。其次，工具应具有分离的职责。例如，全局指标和详细的层级证据由不同的工具返回。第三，工具输出应紧凑、结构化，并可追溯到评估文件或生成的产物。

表 IV 列出了当前的工具。四个类别对应图 3 所示的组。搜索上下文工具选择分析目标。全局分析工具提供整体模型证据。层级分析工具支持层级诊断。硬件分析工具提供硬件状态摘要和合法的候选编辑。

表 IV：分析工具箱中的工具。

| 类别 | 工具 | 功能 | 典型用户 |
| --- | --- | --- | --- |
| 搜索上下文 | compare_search_states | 比较当前、先前和最佳评估设计，并总结指标变化、硬件变化和搜索趋势。 | 所有智能体 |
|  | select_analysis_base | 选择当前迭代中后续分析工具使用的活动评估设计。 | 所有智能体 |
| 全局分析 | summarize_metrics | 总结评估设计的延迟、能耗、货币成本及其派生目标函数。 | 模型级；解决方案 |
|  | build_execution_timeline | 构建执行时间线并报告关键路径行为、核心利用率和空闲区间。 | 模型级 |
|  | summarize_operator_groups | 按算子组（如注意力、投影和前馈网络）聚合延迟、能耗和出现频次统计。 | 模型级；层级 |
|  | summarize_monetary_cost | 报告总货币成本、组件成本和组件成本占比。 | 模型级；解决方案 |
| 层级分析 | summarize_layer_rank_views | 从延迟、能耗、结束时间、计算、内存、通信和缓冲区压力等视角对层进行排序。 | 模型级 |
|  | aggregate_layer_loads | 聚合每层负载信息，并通过摘要、排序层或算子组返回紧凑视图。 | 模型级；层级 |
|  | inspect_layer_details | 检查指定层并返回时序、能耗、放置、计算、内存、通信和缓冲区证据。 | 层级 |
| 硬件分析 | summarize_hardware_config | 总结芯粒数量、布局、类型、计算和内存资源、系统参数以及搜索空间位置。 | 所有智能体 |
|  | modify_hardware_parameter | 将一个或多个合法硬件参数设置为目标值并返回具体化的候选。 | 解决方案 |
|  | step_hardware_parameter | 对芯粒大小、芯粒类型或系统参数应用一步合法邻域移动。 | 解决方案 |

搜索上下文工具回答应该分析哪个评估设计。这是必要的，因为当前设计、先前设计、最佳设计和最近轨迹可能都相关。全局分析工具回答主要的整体模型问题在哪里。它们将标量指标、时间线、算子组和成本分解转换为候选选择的证据。层级分析工具回答为什么特定层是瓶颈。它们从计算、内存或通信行为进一步解释候选层。硬件分析工具回答搜索如何在合法硬件空间内移动。由此产生的证据链从粗粒度观察推进到具体的硬件操作，每个工具调用都记录在智能体跟踪中。

### IV-D RAG 记忆

该框架使用检索增强生成（RAG）[^14] 来重用历史搜索经验。RAG 记忆存储和检索历史搜索案例，并将相似案例注入解决方案智能体上下文。最终的硬件候选仍由解决方案智能体使用当前 BSD、检索到的案例和硬件搜索空间生成。

RAG 记忆将案例组织为向量数据库中的记录。在每次候选硬件评估之后，框架将当前 BSD、操作前后的硬件配置、解决方案智能体提出的操作以及测量的指标反馈组合起来，构建一个历史搜索案例。每个案例存储为键值记录。键用于相似度检索，而值存储完整的搜索反馈。

键有两个通道。瓶颈键派生自检索描述、结构化的 BSD 和少量上下文。它描述瓶颈的语义形式。硬件键派生自归一化的硬件配置。它描述案例发生时的硬件设置。查询以相同方式从当前 BSD 和当前硬件状态构建。这种设计使检索同时依赖于问题相似性和硬件上下文相似性。

形式化地，瓶颈键和硬件键被嵌入为

$$
v_{b}=\mathrm{Emb}(\mathrm{BSD}),\quad v_{h}=\mathrm{Emb}(\mathrm{Hardware}).
$$

它们被连接成联合检索向量，

$$
v=[v_{b};v_{h}].
$$

瓶颈通道匹配相似根因下的搜索经验，而硬件通道减少从硬件配置差异很大的案例直接迁移。检索使用查询向量和案例向量之间的余弦相似度执行。然后将前 $k$ 个历史搜索案例返回给解决方案智能体。随着迭代的进行，记忆积累成功和不成功的案例，因此后续的解决方案生成可以使用已评估的搜索经验。

### IV-E 评估器适配器

评估器适配器是 Beacon 与底层加速器评估器之间的边界层。它隔离评估器特定的硬件格式、执行脚本和报告组织，使得上层的智能体搜索引擎和分析工具箱仅在统一的评估抽象上操作。只要新评估器接受相同形式的模型工作负载和硬件候选，并返回标准化的指标和细粒度报告，就可以连接到框架。

对于一次评估，适配器接收两类输入：模型工作负载和硬件候选。前者描述工作负载信息，如模型结构、请求组织和推理阶段。后者指定当前搜索步骤生成的具体硬件配置。在调用底层评估器后，适配器将结果转换为统一的指标和详细报告。指标包括延迟、能耗、货币成本和派生的目标函数。详细报告紧凑地保留细粒度证据供后续分析，包括每层或每核的执行区间、计算/NoP/DRAM 时间组件、能耗分解、硬件成本分解以及评估的硬件快照。基于这些标准化结果，分析工具箱进一步构建时间线、层级负载摘要、算子组统计和硬件摘要。

适配器还在硬件候选进入评估器之前对其进行归一化。解决方案智能体生成的新解决方案通常是高级硬件修改意图，而非完整的评估器配置。适配器在硬件搜索空间下将其具体化为合法候选，填充派生字段，并在调用评估器前检查重复配置。通过这种方式，LLM 仅提出搜索方向，而硬件合法性和评估文件组织由确定性程序保证。

## V 实验评估

### V-A 实验设置

#### V-A1 DSE 设置

主要实验涵盖三种模型规模及其对应的硬件计算规模。我们为 GPT3-7B、GPT3-13B [^26] 和 LLaMA3-70B [^27] [^28] 分别设计了 64、512 和 2048 TOPS 的多芯粒加速器。GPT3 采用传统的 Transformer 架构。LLaMA3 采用更新的架构特性，如层前归一化 [^29] 和分组查询注意力（GQA）[^30]。硬件计算规模与模型大小匹配。它们还与 Simba [^22]、A100 [^31] 和 H100 [^32] 的计算范围对齐，分别覆盖边缘侧、中等规模云和高端云推理加速器。

设计目标是最小化

$$
\mathcal{O}(z)=L(z)\cdot E(z)\cdot MC(z)\cdot\frac{\max(P(z),P_{t})}{\min(P(z),P_{t})},
$$

其中 $L(z)$ 表示延迟，$E(z)$ 表示能耗，$MC(z)$ 表示货币成本。$P(z)$ 和 $P_{t}$ 分别表示候选硬件 $z$ 的实际计算能力和目标计算能力。我们没有对精确计算预算使用硬约束，而是将目标计算需求转换为软惩罚。这避免了当贝叶斯优化或强化学习生成的候选不完全匹配目标计算预算时浪费许多搜索步骤。它还为设计过程提供了灵活性。该惩罚对过度配置和配置不足的配置都给予对称的乘法惩罚。

#### V-A2 评估框架

我们使用修改版的 GEMINI [^23] 框架作为模拟器。GEMINI 是用于多芯粒加速器设计空间探索的代表性模拟器。我们扩展它以支持 LLM 推理。我们使用 Compass [^6] 中采用的遗传算法来搜索映射解决方案。种群大小和代数保持与原始设置相同，即 120 和 100。

GovReport [^33] 数据集用于提供序列长度分布。它是长上下文推理研究中常用的数据集。我们遵循最近推理引擎中使用的分块预填充范式来组织请求。遵循 vLLM [^34] 的默认设置，分块大小和批大小分别设置为 2048 和 128。每个批包含一个分块预填充请求和 127 个解码请求。

#### V-A3 硬件参数

我们使用与 GEMINI 相同的 DSE 无关硬件参数。工艺技术为台积电 12 nm。封装基板为有机基板。时钟频率设置为 1 GHz。NoP 采用 GRS 技术、网格拓扑和 XY 路由。加速器配备四个 DRAM 芯片，芯粒阵列的每侧放置两个。

表 V：DSE 的硬件参数范围

| $N$ | 芯粒数量 | $[1,2,4,8,16,32,64,128,256]$ |
| --- | --- | --- |
| $z_{\mathrm{chip}}$ | 芯粒数据流 | 权重固定型（WS）、输出固定型（OS） |
|  | 芯粒 MAC 数 | $[4,8,16,32,64,128,256,512]$ K |
|  | 芯粒全局缓冲区大小 | $[2,4,8,16,32,64]$ MiB |
| $z_{\mathrm{sys}}^{\mathrm{hw}}$ | NoP 带宽 | $[32,64,128,256,512]$ GB/s |
|  | 每芯片 DRAM 带宽 | $[16,32,64,128,256]$ GB/s |
| $z_{\mathrm{sys}}^{\mathrm{map}}$ | 张量并行度 | $[1,2,4,8,16,32,64]$ |
|  | 微批大小 | $[1,2,4,8,16,32,64,128]$ |

#### V-A4 基线设置

如第 I 节所述，现有的硬件设计空间探索方法可以大致分为离线和在线方法。离线方法通常需要大量训练数据，不适合我们的评估预算有限的设置。贝叶斯优化（BO）[^6] 和强化学习（RL）[^8] [^9] 是最具代表性的在线方法。因此，我们改编了这两类工作中的最先进技术作为比较基线。

我们选择随机搜索、BO 和 RL 作为三个基线。为了公平比较，我们定义了统一的动作空间。该动作空间与 Beacon 工具箱提供的硬件编辑能力相当，并确保所有设计点都可达。三个基线使用各自的策略在每一步选择动作。

统一动作空间根据表 V 中的三组设计变量组织：

1. $N$：将芯粒数量增加或减少到相邻的合法值。
2. $z_{\mathrm{chip}}$：将一个芯粒或所有芯粒的 MAC 数或全局缓冲区大小增加或减少到相邻的合法值，或更改其数据流类型。
3. $z_{\mathrm{sys}}$：将系统级硬件参数（包括 NoP 和 DRAM 带宽）或系统级映射参数（包括张量并行度和微批大小）增加或减少到相邻的合法值。

每个基线的实现描述如下。

随机搜索。在每一步，从动作空间中随机选择一个动作，然后执行。

贝叶斯优化（BO）。遵循 Compass [^6]，BO 使用高斯过程作为代理模型，使用期望改进（EI）作为采集函数。核函数是复合核。它使用标准的径向基函数（RBF）核来测量系统参数之间的距离。当两个设计具有相同的芯粒阵列形状时，它进一步结合 Compass 中提出的拓扑感知布局相似度项。在每次迭代中，BO 从统一动作空间生成一组候选硬件配置，并根据 EI 选择下一个评估点。

强化学习（RL）。遵循 Chiplet-Gym [^8]，我们通过以结构化形式编码硬件资源和性能反馈来构建状态表示。受 ConfuciuX [^9] 启发，我们将搜索制定为序列决策过程。在每次迭代中，前一次迭代中评估的硬件配置作为当前优化目标，策略从统一动作空间中选择一个合法修改。随后提交修改后的硬件配置进行评估。奖励定义为

$$
r=\log\frac{\mathcal{C}_{\mathrm{prev}}}{\mathcal{C}_{\mathrm{new}}},
$$

其中 $\mathcal{C}_{\mathrm{prev}}$ 表示动作前的目标值，$\mathcal{C}_{\mathrm{new}}$ 表示动作后的目标值。策略模型采用演员-评论家策略梯度方法，并使用 PPO 中常用的截断策略目标在线更新。

#### V-A5 实验环境和超参数

我们使用 DeepSeek-V4-Pro 作为 Beacon 的 LLM 后端。该模型是开源权重的，在当前 LLM 中具有强大的能力，并且 API 成本相对较低，使其适合实际使用。

RAG 记忆使用 BGE-small-en-v1.5 [^35] 作为嵌入模型。这是一个常用的嵌入模型。检索返回前 5 个历史案例。该设置由初步实验确定，作为搜索有效性和上下文长度之间的权衡。

实验在配备两个海光 7285 处理器的服务器上进行，提供 128 个逻辑核心。服务器还配备四个 A100 GPU。模拟器和基线主要在 CPU 上运行。GPU 主要用于嵌入推理和 RL 模型更新。所有方法从相同的初始硬件开始，执行 100 轮硬件搜索。该设置反映了不同方法在有限评估预算下的性能。

### V-B 与基线的比较

![参见说明](imgs/img-003-main_results.png)

图 5：三个计算规模上的主要比较。每组报告归一化的延迟、能耗、货币成本（MC）和复合目标函数。能耗和 MC 进一步分解为主要组成部分。较低的值表示更好的设计。

图 5 比较了在每个指标组内归一化后的延迟、能耗、MC 和目标函数。能耗和 MC 条形图堆叠显示其组件分解。总体而言，Beacon 在所有三个计算规模上都优于随机搜索、BO 和 RL。与每个设置中最强的传统基线相比，Beacon 在 64TOPS、512TOPS 和 2048TOPS 任务上分别将目标函数降低了 79.1%、77.0% 和 25.1%。这表明 LLM 智能体引导的搜索可以在有限评估预算下显著提高搜索效率。

差距在 64TOPS 和 512TOPS 设置中更为明显。对于 64TOPS，随机搜索、BO 和 RL 的目标函数分别是 Beacon 的 $10.51{\times}$、$4.79{\times}$ 和 $5.31{\times}$。对于 512TOPS，三个基线分别是 Beacon 的 $6.40{\times}$、$4.35{\times}$ 和 $15.34{\times}$。这些传统方法只能从最终标量目标推断硬件变化的耦合效应。因此，在有限的评估预算下，它们倾向于选择局部有利但总体成本高的配置。在 2048TOPS 设置中，Beacon 的相对优势较小，但仍在所有方法中实现了最佳目标函数。该设置涉及更大的模型和更高的并行性。具有更多芯粒的候选设计可以显著降低延迟，但也会引入更高的货币成本。Beacon 在延迟、能耗和 MC 之间实现了更稳定的权衡。

组件分解揭示了与规模相关的趋势。在 64 TOPS 下，DRAM 访问主导能耗，占 75.5%，而芯粒和 I/O 成本对 MC 的贡献相当（42.1% 和 41.9%）。在 512 TOPS 下，DRAM 能耗占比降至 63.3%，NoP 占比增至 21.3%；同时，芯粒和封装成本分别上升至 MC 的 60.4% 和 24.9%。在 2048 TOPS 下，DRAM 和 NoP 能耗占比相当，分别为 44.5% 和 38.4%，而封装成本达到 38.4%，I/O 成本降至 5.9%。随着计算规模的增长，主要开销逐渐从外部内存和 I/O 转向芯粒间通信、芯粒和封装。

### V-C 结果分析

表 VI：Beacon 找到的最佳硬件配置。

| 规模 | 64 TOPS | 512 TOPS | 2048 TOPS |
| --- | --- | --- | --- |
| 芯粒 | 2 (1 $\times$ 2) | 8 (2 $\times$ 4) | 32 (4 $\times$ 8) |
| 数据流 | WS $\times$ 1, OS $\times$ 1 | WS $\times$ 7, OS $\times$ 1 | WS $\times$ 25, OS $\times$ 7 |
| MAC 数 | 16K $\times$ 2 | 32K $\times$ 8 | 32K $\times$ 32 |
| 全局缓冲区 | 8 MiB $\times$ 2 | 8 MiB $\times$ 8 | 16 MiB $\times$ 31, |
| 32 MiB $\times$ 1 |  |  |  |
| DRAM/NoP | 16/32 | 16/32 | 64/128 |
| TP | 8 | 8 | 16 |
| MB 大小 | 64 | 32 | 32 |

表 VI 总结了 Beacon 找到的最佳硬件。这些设计并不简单地将所有资源与目标计算能力线性缩放。相反，Beacon 根据工作负载行为和成本反馈在芯粒数量、数据流、带宽和执行参数之间进行权衡。

对于 64TOPS，Beacon 选择了一个双芯粒设计，包含一个 WS 芯粒和一个 OS 芯粒。选择的微批大小为 64。该配置的 MC 仅为 $15.55，远低于基线常见的高带宽或更大芯粒数量配置。对于小型计算目标，增加更多芯粒或带宽会迅速增加 MC，而延迟收益有限。因此，更好的策略是仅保留少量芯粒，使用异构性覆盖不同的算子偏好，并保持 DRAM/NoP 带宽成本低。

对于 512TOPS，Beacon 找到了一个轻量级异构设计，包含八个芯粒，包括七个 WS 芯粒和一个 OS 芯粒。该设计为权重重用密集型 GEMM（如 QKV 投影和 FFN）保留了足够的 WS 芯粒。它还引入了少量 OS 芯粒来改进部分注意力相关计算。结果表明，异构性并不意味着使用尽可能多的 OS 芯粒。相反，应该根据瓶颈层和成本反馈进行配置。太多 OS 芯粒会降低主导 GEMM 的权重重用收益并引入负载不平衡。

对于 2048TOPS，Beacon 使用 32 个芯粒，包括 25 个 WS 芯粒和 7 个 OS 芯粒。该配置使用更大的芯粒数量来降低延迟，这适合延迟仍对目标函数有重大影响的高吞吐量设置。同时，其 MC 达到 $593.69，表明芯粒数量和封装通信成本成为高计算规模下的主要约束。该结果还表明，高端配置的设计挑战不仅仅是增加并行性。需要平衡并行性、通信成本和数据流异构性。

![参见说明](imgs/img-004-timeline_512_iter057.png)

图 6：512TOPS 最佳设计的执行时间线。颜色表示 QKV Gen、MHA QK T、MHA AV、Out Proj、FFN 和其他阶段，而颜色强度区分微批次。

图 6 显示了 512TOPS 最佳设计的时空执行调度。该设计选择了八个芯粒和张量并行度为 8。因此，诸如 QKV Gen、Out Proj 和 FFN 等张量并行阶段可以均匀分区到芯粒上，减少空闲资源。这也表明系统参数必须协同设计才能高效执行工作负载。批次被划分为四个微批次。MB0 包含分块预填充请求，而其他微批次对应解码请求。因此，MB0 在各阶段具有更长的执行片段。

时间线显示了类似流水线的执行模式。不同阶段分配给不同的芯粒，多个微批次依次流经这些阶段。这允许每个芯粒重用驻留权重，并减少重复加载权重导致的延迟和能耗开销。数据流分配进一步显示，唯一的 OS 芯粒 C2 处理 MB0 中的长 MHA AV 计算。对于 MB0，AV 阶段将注意力分数矩阵与值矩阵相乘。在此 GEMM 中，输入矩阵大于权重矩阵。例如，对于一个预填充 AV 头，注意力分数矩阵为 $2048{\times}2048$，值矩阵为 $2048{\times}128$。这种形状更适合 OS 数据流。该结果说明了异构设计如何为不同工作负载阶段提供灵活支持。

### V-D 设计过程分析

![参见说明](imgs/img-005-search_curves.png)

图 7：三个主要任务的搜索曲线。y 轴报告归一化到初始设计的目标函数。较低的值表示更好的设计。

图 7 显示了三个主要任务的搜索曲线。Beacon 通常在前十几次迭代内快速降低目标函数。然后进入更细粒度的成本和异构布局调整阶段。相比之下，随机搜索缺乏方向。BO 可以从历史标量目标拟合趋势，但无法直接识别回归是来自带宽成本、数据流不匹配还是不合适的微批设置。RL 也难以在有限的评估预算内学习稳定的策略。

对于 64TOPS，搜索过程首先探索硬件是否过度配置。在迭代 3 中，Beacon 尝试将双芯粒设计减少到单芯粒。这降低了 MC 但显著恶化了延迟，表明即使小规模设置仍需要至少两个芯粒来支持流水线并行性。在迭代 11 中，Beacon 恢复双芯粒设计并校准每芯粒 MAC 以更好地匹配目标计算约束。后续迭代表明瓶颈不再是芯粒数量。相反，执行粒度和分片粒度不匹配。TP=16 对于双芯粒配置来说太细，而非常小的 micro_batch_size 增加了调度和数据移动开销。因此，迭代 15 到 21 增加 micro_batch_size 并将张量并行度从 16 降低到 8，主要降低延迟和能耗。在确认带宽不是当前瓶颈后，迭代 30 到 33 逐渐降低 NoP 和 DRAM 带宽，主要降低 MC。最后，迭代 37 根据注意力层的行为重新引入一个 OS 芯粒，在不增加成本的情况下改进部分注意力计算。

对于 512TOPS，搜索过程更好地反映了层次化诊断的价值。早期探索表明初始混合数据流布局不适合主导 GEMM。迭代 3 切换到八个 WS 芯粒并降低能耗。迭代 6 到 12 然后增加 micro_batch_size 并降低张量并行度，使张量并行分片与芯粒数量对齐，并降低延迟和能耗。在中间阶段，模型级分析识别了 FFN2 周围的关键尾部，而层级分析显示 MHA QK<sup>T</sup>/AV 贡献高能耗和延迟，并具有明显的芯粒利用率不平衡。因此，迭代 14 到 15 引入 OS 芯粒并探索其放置。迭代 22 到 24 根据成本反馈进一步降低 DRAM 和 NoP 带宽，以小幅延迟增加换取显著的 MC 降低。后续 OS 放置试验表明太多 OS 芯粒引入负载不平衡。因此，迭代 57 将 OS 数量减少到一个。最终设计让这个 OS 芯粒服务于适合 OS 的注意力 AV 片段，同时保持大多数芯粒作为 WS 用于 QKV 和 FFN 阶段。

对于 2048TOPS，搜索过程遵循不同的模式。初始改进来自调整 micro_batch_size。在迭代 1、6、7 和 8 中，Beacon 将 micro_batch_size 从 1 增加到 16。这将延迟从 $7.3{\times}10^{7}$ 降低到 $2.2{\times}10^{7}$，并将目标函数相对于初始设计降低 66.5%。后续结果表明进一步增加到 32 或 64 并不总是有效。该设置必须与芯粒数量和张量并行度匹配。迭代 3、14 和 20 反复将低利用率 OS 芯粒转换为 WS，反映出在此规模下具有大权重的 QKV 和 FFN GEMM 仍然占主导地位。Beacon 然后尝试增加张量并行度、增加带宽、扩大缓冲区、扩展到 64 个芯粒以及缩减到 16 个芯粒。这些操作通常引入能耗、MC 或计算规模惩罚，并不成为新的最佳设计。最后，迭代 56 使用注意力能耗和内存受限 FFN2 尾部的诊断，在关键位置添加局部 OS 数据流和更大缓冲区，产生小幅改进。该过程表明，在高计算规模下的主要挑战不是不断增加并行性。相反，Beacon 必须识别低利用率资源并控制异构性和成本的副作用。

### V-E LLM 后端选择

![参见说明](imgs/img-006-llm_backend.png)

图 8：在 512TOPS 任务上比较 LLM 后端。顶行报告搜索质量、总 LLM API 时间和估计 API 成本。底行报告三个智能体的调用次数、每次调用的平均输入 token 数和平均输出 token 数。

我们使用 512TOPS 任务作为 LLM 后端分析的代表性设置。其计算规模介于边缘侧和高端云设置之间，使其对硬件和工作负载行为都具有代表性。我们将默认的 DeepSeek 后端与三个主流 LLM 进行比较，即 Gemini-3.1-Pro、GPT-5.5 和 Claude-Opus-4.8。图 8 报告了这些后端的搜索质量和成本。

从搜索质量的角度来看，所有四个后端都找到了明显优于初始设计的设计，但它们的优化偏好不同。Gemini 实现了最低的目标函数，是 DeepSeek 的 $0.90{\times}$。它选择了四芯粒设计，将 MC 从 $48.71 降低到 $30.26，但其延迟从 $2.54{\times}10^{7}$ 增加到 $3.77{\times}10^{7}$。GPT 与 DeepSeek 几乎持平。其目标函数仅高 0.03%，两个模型都收敛到低带宽、TP=8 和 MB=32 的区域。它们的差异在于数据流分配。GPT 选择六个 WS 芯粒和两个 OS 芯粒，而 DeepSeek 选择七个 WS 芯粒和一个 OS 芯粒。Claude 也选择了八芯粒异构设计，包含六个 WS 芯粒和两个 OS 芯粒，但保持了更高的 DRAM/NoP 带宽。该设计具有较低的延迟，但其 MC 上升到 $70.97。因此，其最终目标函数是 DeepSeek 的 $1.28{\times}$。

从调用时间的角度来看，Gemini 的总 API 时间最短，为 4.09 小时。Claude 需要 7.97 小时，而 DeepSeek 和 GPT 分别需要 11.56 和 11.45 小时。这种差异表明 LLM 调用时间与最终搜索质量没有直接相关性。Gemini 是最快的后端，也在此任务中找到了最佳目标函数。当按智能体分解调用时，不同后端的分布相似，模型级智能体通常占最大的调用次数。

从 token 使用的角度来看，输入 token 主导总 token 数。解决方案智能体的平均输入 token 明显高于其他两个智能体。这是因为它需要读取检索到的 RAG 案例。四个后端显示相似的输入 token 趋势，但它们的输出偏好不同。DeepSeek 倾向于产生更长的响应，特别是在解决方案智能体阶段，而 Gemini 给出更简洁的输出。因此，Gemini 使用 23.4M 总 token，低于 DeepSeek、GPT 和 Claude 使用的 35.9M、36.8M 和 37.3M token。

从 API 成本的角度来看，我们使用测量的 token 使用量和每个提供商的官方 API 价格估算成本。DeepSeek 仅需 $4.94，远低于 Gemini（$48.98）、GPT（$149.03）和 Claude（$224.47）。总体而言，不同的 LLM 后端影响搜索轨迹，但它们的最佳设计大致可比，并且远优于非 LLM 基线。这支持了所提方法的鲁棒性。DeepSeek 是最具成本效益的后端，而 Gemini 在此任务中具有更好的搜索质量和更短的实际时间。在不同的成本和运行时优先级下，两者都是 Beacon 的实用选择。

### V-F 消融研究

表 VII：在 512 TOPS 任务上的消融研究。归一化通过将每个目标函数归一化到 Beacon 的目标函数来计算。

| 变体 | 迭代 | 延迟($10^{7}$) | 能耗($10^{11}$) | MC | 目标函数($10^{20}$) | 归一化 |
| --- | --- | --- | --- | --- | --- | --- |
| Beacon | 57 | 2.54 | 2.63 | 48.71 | 3.250 | 1.000 |
| 无 ReAct | 95 | 2.52 | 2.72 | 55.12 | 3.768 | 1.159 |
| 无 RAG 记忆 | 96 | 2.38 | 2.50 | 71.06 | 4.229 | 1.301 |
| 单智能体 | 65 | 2.91 | 3.11 | 53.90 | 4.873 | 1.499 |

我们使用 512TOPS 任务作为消融分析的基准，以评估层次化智能体设计、RAG 记忆和 ReAct 范式的有效性。表 VII 显示了结果。

#### V-F1 单智能体 vs. 多智能体

单智能体变体实现的目标函数是 Beacon 的 $1.499{\times}$。它选择了与 Beacon 相似的硬件，但将 DRAM 带宽增加到 32，并将一个 WS 芯粒的全局缓冲区容量减少到 4096。较小的本地缓冲区限制了数据驻留，而较高的 DRAM 带宽增加了硬件成本。因此，其延迟、能耗和 MC 均高于 Beacon。该结果表明，单智能体方法可以识别需要调整的参数，但难以在同时处理全局瓶颈、层级行为和硬件决策时验证多个参数更改之间的交互。在三个消融中，单智能体变体导致最大的目标函数退化，表明层次化多智能体设计对搜索质量的贡献最大。#### V-F2 RAG Memory 的影响

移除 RAG Memory 后，目标函数值变为 Beacon 的 $1.301\times$。所得设计使用 8 个 WS 芯粒，并将 NoP 带宽和微批次大小均保持在 64。更大的微批次大小和更高的通信带宽将延迟和能耗分别降低到 $2.38\times 10^{7}$ 和 $2.50\times 10^{11}$。然而，NoP 及相关资源配置将 MC（货币成本）增加到 71.06，抵消了其他两个指标的收益。

#### V-F3 ReAct 范式的影响

在此消融实验中，每个智能体基于初始上下文一次性选择所有工具调用，而不是根据单个工具调用返回的结果动态做出后续决策。该变体找到的最佳设计的目标函数值为 Beacon 的 $1.159\times$。它仍然使用 8 个芯粒、TP8 和微批次大小 32，但将数据流组合更改为 4 个 WS 和 4 个 OS 芯粒，并将 DRAM 带宽增加到 32。因此，能耗和 MC 分别增加到 $2.72\times 10^{11}$ 和 55.12，证明 ReAct 范式提高了搜索决策的有效性。

### V-G 开销分析

TABLE VIII: 512 TOPS Beacon 运行的时间分解。Avg./Iter. 表示每次搜索迭代消耗的平均时间。

| 模块 | 总时间 (min) | 平均时间/迭代 (s) | 占比 |
| --- | --- | --- | --- |
| Model-Level Agent | 2.42 | 87.0 | 5.3% |
| Layer-Level Agent | 3.23 | 116.4 | 7.1% |
| Solution Agent | 5.96 | 214.4 | 13.1% |
| Evaluator | 34.07 | 1214.5 | 74.5% |
| RAG Memory | 0.00 | 0.2 | 0.0% |

我们从运行时和 API 成本两方面分析 Beacon 的开销。表 VIII 报告了主要 512-TOPS 实验的运行时分解。评估器（Evaluator）主导了整个硬件设计空间探索过程，占总运行时的 74.5%。在三个智能体中，Solution Agent 产生的总运行时开销最大，尽管如 Fig. 8(d) 所示，它的调用次数并非最多。其平均调用时间达到 27.7 秒，高于其他两个智能体。这是因为最终的解决方案生成阶段必须整合瓶颈摘要、历史案例、硬件搜索空间和候选动作，使每次调用的计算需求更高。RAG Memory 本身的开销很小：一百次写入和检索总共约需 16.4 秒，远低于其他组件的开销。

API 成本主要由 token 使用量和缓存命中率决定。512-TOPS 运行包括 2270 次 LLM API 调用，总计约 3590 万 token。提示 token 占 3300 万，输出 token 占 290 万。DeepSeek 报告 2770 万提示缓存命中 token，对应 84.0% 的缓存命中率。该运行的估计 API 成本约为 $4.94，主要来自缓存未命中的输入 token 和输出 token。

总体而言，Beacon 以 LLM 分析开销换取更高质量的评估决策。决策开销与模拟器评估时间保持在同一数量级。这使得 Beacon 能够在数十到数百次设计评估内获得比传统方法更好的设计。

## VI 结论

在本工作中，我们提出了 Beacon，一个基于 LLM 的多智能体硬件设计空间探索框架，用于异构多芯粒加速器。Beacon 针对在有限评估预算下做出有效硬件搜索决策的挑战。它将细粒度的评估报告转化为结构化的优化指导，并使用层次化智能体、分析工具箱和 RAG Memory 来定位瓶颈、诊断根因并生成硬件修改。在大模型推理工作负载上的实验表明，Beacon 相比随机搜索、贝叶斯优化和强化学习显著降低了联合延迟-能耗-货币成本目标，同时发现了有效的异构数据流设计。

## VII 致谢

在本文稿准备过程中，我们使用了生成式 AI 工具进行语言编辑和语法润色。DeepSeek-V4-Pro、Gemini-3.1-Pro、GPT-5.5 和 Claude-Opus-4.8 也作为所提出硬件设计空间探索框架中的实验后端进行了评估。所有技术贡献、结果和结论均由作者开发和验证，作者对本文稿承担全部责任。

## References

|  | Boyu Li 于 2022 年获得同济大学计算机科学与技术学士学位。他目前在中国科学技术大学（USTC）计算机科学与技术学院攻读工程博士学位。他的研究兴趣包括深度学习加速器、多芯粒架构和推理优化。 |
| --- | --- |

|  | Zongwei Zhu 分别于 2011 年和 2014 年获得中国科学技术大学（USTC）计算机科学硕士和博士学位。2014 年至 2016 年，他在中国矿业大学担任研究助理。2016 年至 2018 年，他在华为公司担任高级工程师。目前，他是中国科学技术大学苏州高等研究院副教授。他的研究兴趣包括 AI 架构、边缘计算、低功耗控制和操作系统。 |
| --- | --- |

|  | Qianyue Cao 于 2021 年获得中国合肥工业大学计算机科学与技术学士学位。他目前在中国科学技术大学计算机科学学院攻读工程博士学位。他的研究重点是边缘计算和异构高效计算。 |
| --- | --- |

|  | Xi Li 于 2003 年获得中国科学技术大学计算机科学博士学位。他目前是中国科学技术大学计算机科学与技术学院和软件工程学院的教授。他在那里领导高能效智能计算实验室的研究项目，研究计算机系统的各个方面，特别是实时嵌入式系统。 |
| --- | --- |

|  | Xuehai Zhou（IEEE 会员）分别于 1987 年、1990 年和 1997 年获得中国科学技术大学（USTC）计算机科学学士、硕士和博士学位。他是中国科学技术大学计算机科学学院和软件工程学院的教授。他的研究兴趣包括多核和分布式系统的各个方面。Zhou 教授担任中国计算机学会（CCF）计算机学院基础课程指导委员会秘书长和开放系统技术委员会委员。 |
| --- | --- |

[^1]: Z. Xu, D. Kong, J. Liu, J. Li, J. Hou, X. Dai, C. Li, S. Wei, Y. Hu, and S. Yin (2025) WSC-LLM: efficient LLM service and architecture co-exploration for wafer-scale chips. In Proceedings of the 52nd Annual International Symposium on Computer Architecture, ISCA 2025, Tokyo, Japan, June 21-25, 2025, pp. 1–17. Cited by: §I.

[^2]: A. Das, E. Russo, and M. Palesi (2024) Multi-objective hardware-mapping co-optimisation for multi-dnn workloads on chiplet-based accelerators. IEEE Trans. Computers 73 (8), pp. 1883–1898. Cited by: §I, §II-B, §III-A.

[^3]: M. Odema, L. Chen, H. Kwon, and M. A. A. Faruque (2024) SCAR: scheduling multi-model AI workloads on heterogeneous multi-chiplet module accelerators. CoRR abs/2405.00790. Cited by: §I, §III-A.

[^4]: A. Graening, J. Talukdar, S. Pal, K. Chakrabarty, and P. Gupta (2026) CATCH: A cost analysis tool for co-optimization of chiplet-based heterogeneous systems. IEEE Trans. Comput. Aided Des. Integr. Circuits Syst. 45 (3), pp. 1091–1104. Cited by: §I.

[^5]: X. Liu, Y. Zhao, M. Zou, Y. Liu, Y. Hao, X. Li, R. Zhang, Y. Wen, X. Hu, Z. Du, Q. Guo, and T. Chen (2025) VariPar: variation-aware workload partitioning in chiplet-based DNN accelerators. IEEE Trans. Comput. Aided Des. Integr. Circuits Syst. 44 (12), pp. 4643–4656. Cited by: §I.

[^6]: B. Li, Z. Zhu, Q. Cao, X. Li, and X. Zhou (2026) Compass: co-exploration of mapping and hardware for heterogeneous multi-chiplet accelerators targeting llm inference service workloads. CoRR abs/2512.06093. Cited by: §I, §I, §II-B, §III-A, §V-A2, §V-A4, §V-A4.

[^7]: K. Hegde, P. Tsai, S. Huang, V. Chandra, A. Parashar, and C. W. Fletcher (2021) Mind mappings: enabling efficient algorithm-accelerator mapping space search. In ASPLOS '21: 26th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Virtual Event, USA, April 19-23, 2021, T. Sherwood, E. D. Berger, and C. Kozyrakis (Eds.), pp. 943–958. Cited by: §I, §II-A.

[^8]: K. Mishty and M. Sadi (2025) Chiplet-gym: optimizing chiplet-based AI accelerator design with reinforcement learning. IEEE Trans. Computers 74 (1), pp. 43–56. Cited by: §I, §V-A4, §V-A4.

[^9]: S. Kao, G. Jeong, and T. Krishna (2020) ConfuciuX: autonomous hardware resource assignment for DNN accelerators using reinforcement learning. In 53rd Annual IEEE/ACM International Symposium on Microarchitecture, MICRO 2020, Athens, Greece, October 17-21, 2020, pp. 622–636. Cited by: §I, §II-A, §V-A4, §V-A4.

[^10]: H. Wu, Z. He, X. Zhang, X. Yao, S. Zheng, H. Zheng, and B. Yu (2024) ChatEDA: A large language model powered autonomous agent for EDA. IEEE Trans. Comput. Aided Des. Integr. Circuits Syst. 43 (10), pp. 3184–3197. Cited by: §I, §II-C.

[^11]: B. Liu, H. Zhang, X. Gao, Z. Kong, X. Tang, Y. Lin, R. Wang, and R. Huang (2025) LayoutCopilot: an llm-powered multiagent collaborative framework for interactive analog layout design. IEEE Trans. Comput. Aided Des. Integr. Circuits Syst. 44 (8), pp. 3126–3139. Cited by: §I, §II-C.

[^12]: J. Shen, Z. Chen, J. Zhuang, J. Huang, F. Yang, L. Shang, Z. Bi, C. Yan, D. Zhou, and X. Zeng (2026) Atelier: an automated analog circuit design framework via multiple large language model-based agents. IEEE Trans. Comput. Aided Des. Integr. Circuits Syst. 45 (1), pp. 31–44. Cited by: §I, §II-C.

[^13]: S. Yao, J. Zhao, D. Yu, N. Du, I. Shafran, K. R. Narasimhan, and Y. Cao (2023) ReAct: synergizing reasoning and acting in language models. In The Eleventh International Conference on Learning Representations, ICLR 2023, Kigali, Rwanda, May 1-5, 2023, Cited by: item 2.

[^14]: P. Lewis, E. Perez, A. Piktus, F. Petroni, V. Karpukhin, N. Goyal, H. Küttler, M. Lewis, W. Yih, T. Rocktäschel, S. Riedel, and D. Kiela (2020) Retrieval-augmented generation for knowledge-intensive NLP tasks. In Advances in Neural Information Processing Systems 33: Annual Conference on Neural Information Processing Systems 2020, NeurIPS 2020, December 6-12, 2020, virtual, H. Larochelle, M. Ranzato, R. Hadsell, M. Balcan, and H. Lin (Eds.), Cited by: item 2, §IV-D.

[^15]: L. Feng, W. Liu, C. Guo, K. Tang, C. Zhuo, and Z. Wang (2023) GANDSE: generative adversarial network-based design space exploration for neural network accelerator design. ACM Trans. Design Autom. Electr. Syst. 28 (3), pp. 35:1–35:20. Cited by: §II-A.

[^16]: Q. Huang, C. Hong, J. Wawrzynek, M. Subedar, and Y. S. Shao (2022) Learning A continuous and reconstructible latent space for hardware accelerator design. In International IEEE Symposium on Performance Analysis of Systems and Software, ISPASS 2022, Singapore, May 22-24, 2022, pp. 277–287. Cited by: §II-A.

[^17]: A. Samajdar, J. M. Joseph, and T. Krishna (2023) AIrchitect: automating hardware architecture and mapping optimization. In Design, Automation & Test in Europe Conference & Exhibition, DATE 2023, Antwerp, Belgium, April 17-19, 2023, pp. 1–6. Cited by: §II-A.

[^18]: J. Seo, A. Ramachandran, Y. Chuang, A. Itagi, and T. Krishna (2025) AIRCHITECT v2: learning the hardware accelerator design space through unified representations. In Design, Automation & Test in Europe Conference, DATE 2025, Lyon, France, March 31 - April 2, 2025, pp. 1–7. Cited by: §II-A.

[^19]: S. Kao, M. Pellauer, A. Parashar, and T. Krishna (2022) DiGamma: domain-aware genetic algorithm for hw-mapping co-optimization for DNN accelerators. In 2022 Design, Automation & Test in Europe Conference & Exhibition, DATE 2022, Antwerp, Belgium, March 14-23, 2022, C. Bolchini, I. Verbauwhede, and E. Vatajelu (Eds.), pp. 232–237. Cited by: §II-A.

[^20]: Q. Xiao, S. Zheng, B. Wu, P. Xu, X. Qian, and Y. Liang (2021) HASCO: towards agile hardware and software co-design for tensor computation. In 48th ACM/IEEE Annual International Symposium on Computer Architecture, ISCA 2021, Virtual Event / Valencia, Spain, June 14-18, 2021, pp. 1055–1068. Cited by: §II-A.

[^21]: C. Sakhuja, Z. Shi, and C. Lin (2023) Leveraging domain information for the efficient automated design of deep learning accelerators. In IEEE International Symposium on High-Performance Computer Architecture, HPCA 2023, Montreal, QC, Canada, February 25 - March 1, 2023, pp. 287–301. Cited by: §II-A.

[^22]: Y. S. Shao, J. Clemons, R. Venkatesan, B. Zimmer, M. Fojtik, N. Jiang, B. Keller, A. Klinefelter, N. R. Pinckney, P. Raina, S. G. Tell, Y. Zhang, W. J. Dally, J. S. Emer, C. T. Gray, B. Khailany, and S. W. Keckler (2019) Simba: scaling deep-learning inference with multi-chip-module-based architecture. In Proceedings of the 52nd Annual IEEE/ACM International Symposium on Microarchitecture, MICRO 2019, Columbus, OH, USA, October 12-16, 2019, pp. 14–27. Cited by: §II-B, §V-A1.

[^23]: J. Cai, Z. Wu, S. Peng, Y. Wei, Z. Tan, G. Shi, M. Gao, and K. Ma (2024) Gemini: mapping and architecture co-exploration for large-scale DNN chiplet accelerators. In IEEE International Symposium on High-Performance Computer Architecture, HPCA 2024, Edinburgh, United Kingdom, March 2-6, 2024, pp. 156–171. Cited by: §II-B, §III-A, §V-A2.

[^24]: J. Tang, J. Qin, N. Xu, P. S. Nalla, Y. Cao, Y. K. Zhao, and C. Ding (2025) MAHL: multi-agent llm-guided hierarchical chiplet design with adaptive debugging. In IEEE/ACM International Conference On Computer Aided Design, ICCAD 2025, Munich, Germany, October 26-30, 2025, pp. 1–9. Cited by: §II-C.

[^25]: J. Pan, I. Jacobson, Z. Zhao, T. Chen, G. Zhou, C. Chang, V. Rashingkar, and Y. Chen (2025) CROP: circuit retrieval and optimization with parameter guidance using llms. In IEEE/ACM International Conference On Computer Aided Design, ICCAD 2025, Munich, Germany, October 26-30, 2025, pp. 1–9. Cited by: §II-C.

[^26]: OpenAI (2020) Language models are few-shot learners. In Advances in Neural Information Processing Systems 33: Annual Conference on Neural Information Processing Systems 2020, NeurIPS 2020, December 6-12, 2020, virtual, Cited by: §V-A1.

[^27]: H. Touvron, T. Lavril, G. Izacard, X. Martinet, M. Lachaux, T. Lacroix, B. Rozière, N. Goyal, E. Hambro, F. Azhar, A. Rodriguez, A. Joulin, E. Grave, and G. Lample (2023) LLaMA: open and efficient foundation language models. CoRR abs/2302.13971. Cited by: §V-A1.

[^28]: M. AI (2024) The llama 3 herd of models. CoRR abs/2407.21783. Cited by: §V-A1.

[^29]: L. Liu, X. Liu, J. Gao, W. Chen, and J. Han (2020) Understanding the difficulty of training transformers. In Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing, EMNLP 2020, Online, November 16-20, 2020, pp. 5747–5763. Cited by: §V-A1.

[^30]: J. Ainslie, J. Lee-Thorp, M. de Jong, Y. Zemlyanskiy, F. Lebrón, and S. Sanghai (2023) GQA: training generalized multi-query transformer models from multi-head checkpoints. In Proceedings of the 2023 Conference on Empirical Methods in Natural Language Processing, EMNLP 2023, Singapore, December 6-10, 2023, pp. 4895–4901. Cited by: §V-A1.

[^31]: NVIDIA a100 — nvidia. Note: Website [https://www.nvidia.com/en-us/data-center/a100/](https://www.nvidia.com/en-us/data-center/a100/) Cited by: §V-A1.

[^32]: H100 tensor core gpu — nvidia. Note: Website [https://www.nvidia.com/en-us/data-center/h100/](https://www.nvidia.com/en-us/data-center/h100/) Cited by: §V-A1.

[^33]: L. Huang, S. Cao, N. N. Parulian, H. Ji, and L. Wang (2021) Efficient attentions for long document summarization. In Proceedings of the 2021 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, NAACL-HLT 2021, Online, June 6-11, 2021, pp. 1419–1436. Cited by: §V-A2.

[^34]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. Gonzalez, H. Zhang, and I. Stoica (2023) Efficient memory management for large language model serving with pagedattention. In Proceedings of the 29th Symposium on Operating Systems Principles, SOSP 2023, Koblenz, Germany, October 23-26, 2023, pp. 611–626. Cited by: §V-A2.

[^35]: S. Xiao, Z. Liu, P. Zhang, N. Muennighoff, D. Lian, and J. Nie (2024) C-pack: packed resources for general chinese embeddings. In Proceedings of the 47th International ACM SIGIR Conference on Research and Development in Information Retrieval, SIGIR 2024, Washington DC, USA, July 14-18, 2024, G. H. Yang, H. Wang, S. Han, C. Hauff, G. Zuccon, and Y. Zhang (Eds.), pp. 641–649. Cited by: §V-A5.
