---
sourceTitle: "Rethinking Agentic Kernel Generation for Emerging Accelerators"
title: "重新思考新兴加速器的智能体内核生成"
sourceUrl: "https://arxiv.org/html/2608.00894v2"
author: "Ruijie Gao, Jirong Yang, Barry Lyu, Haoran Jin, Nathan Bleier"
sourceAuthor: "Ruijie Gao, Jirong Yang, Barry Lyu, Haoran Jin, Nathan Bleier"
organization: "University of Michigan, The University of Texas at Austin"
publishDate: "2026-08-01"
summary: "Zomboss 提出了一个编译器中介的智能体框架，用于新兴加速器的内核生成。通过将工作负载不变的机器语义编译一次形成可复用边界，让神经智能体专注于工作负载相关的映射决策，Zomboss 在所有 56 个工作负载实例上都返回了正确的经验证内核，相比编译器默认实现在 Gemmini 上实现了 3.34 倍加速，在 PLENA 上实现了 1.10 倍加速，同时将推理 token 减少 54-71%。"
tags: ["编译器", "硬件加速器", "AI智能体", "内核生成", "代码生成", "Zomboss", "Gemmini", "PLENA"]
category: "硬件架构"
language: "zh-CN"
translator: "Claude"
translatedDate: "2026-08-28"
arxivId: "2608.00894"
sourceFigureCount: 5
requestedUrl: "https://arxiv.org/html/2608.00894v2"
adapter: "generic"
capturedAt: "2026-08-28T09:09:04.877Z"
conversionMethod: "defuddle"
kind: "generic/article"
sourceLanguage: "en"
pipelineRunId: "batch-20260828-170813"
pipelineSource: "translate/batch-20260828-170813/works-ready/"
---

# 重新思考新兴加速器的智能体内核生成

Ruijie Gao <sup>1</sup>, Jirong Yang <sup>2</sup>, Barry Lyu <sup>1</sup>, Haoran Jin <sup>1</sup>, and Nathan Bleier <sup>1</sup> 
单位：<sup>1</sup> 密歇根大学   <sup>2</sup> 德克萨斯大学奥斯汀分校
<sup>1</sup> {ruijieg,barrylyu,allenjin,nbleier}@umich.edu   <sup>2</sup> polarisyjr@utexas.edu

###### 摘要

新兴加速器通常缺乏成熟的编译器后端，这促使人们使用神经智能体根据架构文档和模拟器反馈来生成和修复内核。这种方法在每个工作负载上都会反复重建工作负载不变的机器语义——包括指令行为、合法性约束、同步规则和内存协议。我们认为，这些语义应该被编译一次形成持久的符号化制品（symbolic artifact），而神经推理应该专注于工作负载相关的映射决策。

我们提出 Zomboss，一个编译器中介的智能体框架，用于将神经搜索置于经验证的编译器边界内进行内核生成。Zomboss 将机器语义和合法性约束编译成可复用的映射接口，然后使用神经智能体在验证过的映射空间内优化工作负载相关的决策。在 20 个 Gemmini 和 36 个 PLENA 工作负载实例上，Zomboss 在全部 56 个实例上都返回了正确的经验证内核。相对于编译器默认实现，Zomboss 在 Gemmini 上实现了 $3.34\times$ 的几何平均加速比，在 PLENA 上实现了 $1.10\times$ 的加速比。相对于直接智能体生成，它在 Gemmini 上减少了 71.2% 的推理 token，在 PLENA 上减少了 54.2%。

这些结果表明，编译器定义的符号化接口将原生内核综合（native kernel synthesis）转变为经验证的设计空间探索（design-space exploration）：编译器基础设施保证合法性和正确性，而神经指导以更低的搜索成本和完整的覆盖率改进工作负载特定的性能。

## I 引言

可编程张量加速器通常会暴露特定目标的指令集架构、显式管理的片上存储器，以及专门的数据移动和控制机制 [^4] [^18] [^7] [^15]。支持这样的目标需要一个编译器后端来将张量操作降低到这些接口，包括指令选择、内存布局、状态配置和合法的指令序列 [^8] [^11]。然而，大多数提出的张量加速器缺乏具有代码生成支持的编译器后端，并且快速的硬件迭代使得单独工程化的后端难以维护 [^14] [^10] [^9] [^11]。Gemmini 说明了编程栈支持对加速器评估的重要性：系统级资源交互和编程栈低效性可能会实质性地影响测量的性能和效率 [^7]。当可复用的后端不可用时，开发者通常会退回到手动编写的低级内核或特定目标的编译模板 [^14] [^19]。

最近的工作探索了基于大语言模型（LLM）的系统，包括反馈驱动的智能体，用于在 GPU 和专用张量加速器上生成和优化硬件内核 [^9] [^8] [^27] [^21] [^23]。尽管 GPU 和加速器内核智能体经常被一起讨论，但它们在不同的抽象边界上运作。GPU 智能体生成 CUDA 或 GPU-DSL 程序，由成熟的、可复用的编译器栈将其降低到可执行的设备代码 [^21] [^27]。这个编译器边界固定了机器实现接口，智能体在其中探索工作负载特定的实现和映射选择；智能体不会为每个工作负载重建 GPU 的原生代码生成机制。相比之下，当新兴加速器缺乏可比的后端时，智能体必须在同一循环内选择映射并构建其原生实现。因此，GPU 内核智能体的成功并没有消除对编译器边界的需求；它预设了这样的边界。

![Refer to caption](https://arxiv.org/html/2608.00894v2/two_knowledge.png)

图 1：内核生成结合了可复用的机器接口知识和工作负载相关的映射决策。

KernelCraft 体现了针对缺乏可复用编译器后端的加速器的智能体内核生成。给定工作负载和机器规格，其智能体使用编译、模拟和正确性反馈来迭代地为每个工作负载生成和优化低级内核 [^19]。其结果表明，智能体能够为以前未见过的加速器指令集生成功能正确的内核，并且在某些任务上可以匹配或超越基于模板的编译器基线。我们将这种每个工作负载、基于神经智能体的工作流称为**直接智能体内核生成**（direct agentic kernel generation）。从跨工作负载的角度看，它反复组合两类具有不同复用属性的信息，如图 1 所示。工作负载不变的机器知识定义了目标接口，包括指令语义、内存层次结构、直接内存访问（DMA）协议、配置状态转换、同步和合法性约束。工作负载相关的映射决策决定了特定计算如何使用该接口，包括分块、调度、布局、融合、数据流和精度。两者都是生成可执行内核所必需的，但机器知识可以跨工作负载复用，而映射决策通常在工作负载实例之间变化。

直接智能体内核生成在同一个每工作负载循环内处理这两项职责。智能体为当前工作负载选择映射，同时还构建遵守固定机器规则的原生实现。因此，每次调用不仅在工作负载特定的优化上花费推理和验证反馈，还在指令合法性、配置状态转换、数据移动协议和同步上花费。这种耦合自然源于无后端的设置：在没有机器接口的可复用实现的情况下，智能体必须同时考虑机器和工作负载。

最近的进展使这种耦合成为可选的。TensorLift 从 RTL 派生的模型和显式目标配置文件中恢复可执行的张量级机器语义 [^6]。它使用张量加速器 ISA 定义语言（TAIDL）表示这些语义，该语言以机器可读的形式捕获指令行为、架构状态、内存移动和数值操作 [^13]。加速器编译器工具包（ACT）使用此规格自动生成编译器后端 [^14]。这些系统共同提供了从硬件语义到可复用代码生成的自动化路径，允许工作负载不变的机器知识被编译一次，而不是在每次智能体调用中重建。

![Refer to caption](https://arxiv.org/html/2608.00894v2/per_workload_agentic_loop.png)

图 2：编译器中介的智能体内核生成将机器语义编译一次，同时为每个工作负载搜索工作负载相关的映射。

这一技术转变使神经推理的位置成为一个架构选择，而不是由无后端设置强加的约束。它还使这个选择在实验上可行：同一个机器知识表示可以支持直接的原生代码生成或编译器后端之上的神经搜索。因此我们提出问题：每工作负载的智能体应该继续消费机器语义并将其编码为原生代码，还是应该由后端捕获这些语义，而智能体只搜索工作负载相关的映射决策？我们主张后者。我们的方法使用自动生成的后端为新兴加速器提供 GPU 智能体已经依赖的结构性优势：智能体循环内的可复用、编译器中介的抽象边界，如图 2 所示。在这个边界之后，后端编码目标语义、强制执行合法性约束并将选定的映射降低到原生代码；在其之上，智能体搜索工作负载相关的映射空间。

据我们所知，本工作首次将工作负载不变的机器语义的重复重建识别为直接智能体内核生成中的系统问题，并制定了将机器实现与工作负载相关的映射搜索分离的编译器中介边界。

为了实现这个边界，我们提出 Zomboss，一个将神经搜索置于自动生成的后端之上的编译器中介智能体框架。后端暴露类型化的映射决策并拥有符号化补全（symbolic completion）、合法性强制执行和原生代码生成，而智能体使用经验证的正确性和性能反馈来搜索映射空间。

本文做出以下贡献：

- 我们将工作负载不变的机器语义的重复重建识别为直接智能体内核生成中的系统问题，并区分可复用的机器实现与工作负载相关的映射。
- 我们设计了 Zomboss，一个编译器中介的智能体框架，它暴露类型化的映射决策，对智能体提案进行符号化补全和合法化，并使用独立验证的正确性和性能反馈来指导搜索。
- 我们为对比鲜明的加速器组织开发了两种目标自适应的编译器–智能体接口实现：对于 Gemmini 的紧凑脉动阵列映射空间，从编译器枚举的合法映射中进行智能体选择；对于 PLENA 的异构多引擎映射空间，使用智能体指导的区域规格和条件符号化补全。
- 我们将加速器内核生成从端到端的原生程序综合重塑为编译器界定的设计空间探索。生成的符号化编程接口通过共同的编译器拥有的实现和可信评估路径，向神经智能体、启发式和传统搜索算法开放硬件感知的内核优化。

我们在 20 个 Gemmini 和 36 个 PLENA 工作负载实例上评估 Zomboss。它在全部 56 个实例上都返回了正确的经验证内核。相对于编译器默认实现，它在 Gemmini 上实现了 $3.34\times$ 的几何平均加速比，在 PLENA 上实现了 $1.10\times$ 的加速比。相对于直接智能体生成，它在 Gemmini 上减少了 71.2% 的推理 token，在 PLENA 上减少了 54.2%。

## II 预备知识

### II-A 新兴加速器架构

我们研究两个代表性的加速器平台：Gemmini [^7]，一个成熟的最先进张量加速器生成器，以及 PLENA [^25]，一个最近推出的开源研究加速器，用于长上下文智能体 LLM 推理。两者都暴露特定目标的指令和显式管理的片上存储器，因此映射张量计算需要协调其计算分解与数据放置和移动。

Gemmini. Gemmini 是一个开源的全栈 DNN 加速器生成器，与 RISC-V 系统集成。其核心计算结构是一个可配置的空间阵列，其处理单元使用权重驻留或输出驻留数据流执行乘加操作。阵列从分组的、显式管理的便签式存储器读取操作数，并将部分和最终结果写入更高精度的累加器。因此，Gemmini 映射决定了矩阵如何分块、如何通过便签式存储器暂存、如何累加，以及如何在选定的数据流下执行。

PLENA. PLENA 专为长上下文智能体 LLM 推理而设计，围绕矩阵、向量、标量、HBM 和控制指令类组织其 ISA。其矩阵单元使用输出驻留的扁平化脉动阵列：操作数沿长归约维度流动，而子阵列保留部分和，通过跨阵列归约组合。PLENA 将其片上存储分为用于激活和向量中间结果的向量 SRAM，以及用于权重和 KV 张量的矩阵 SRAM。后者支持转置和非转置读取，无需显式重排存储的数据，直接支持诸如 $QK^{\mathsf{T}}$ 之类的计算。向量单元通过归一化和 softmax 所需的逐元素、归约和非线性操作来补充矩阵乘法。

PLENA 在分块粒度上组合这些能力。独立的 HBM 预取路径可以在其他单元执行时填充矩阵和向量 SRAM，细粒度调度可以在融合的注意力流水线中交错矩阵乘法、向量归约、标量控制和数据移动。该架构还在其存储和计算路径上支持混合精度 MX 格式。因此，其可编程映射面包括矩阵和向量分块、跨阵列归约、张量方向、SRAM 放置和驻留、预取和缓冲、数值精度、融合以及执行单元间的重叠。总之，这些是下面的编译方法最终必须实现的硬件级映射决策。

### II-B 自动编译器后端生成

我们使用**编译器后端**来指将张量计算图转换为加速器汇编的特定目标组件。对于张量加速器，这需要将张量运算符映射到合法指令并实现其数据移动和内存布局。TensorLift、TAIDL 和 ACT 形成了从硬件实现构建此组件的自动化路径。

TensorLift：从 RTL 到张量级语义。TensorLift 消除了手动编写机器规格的需要 [^6]。它将从 RTL 提取的位精确架构状态更新提升为结构化的张量级计算、数据移动和控制描述。恢复的语义通过 SMT 证明和模拟的组合针对低级模型进行验证，将编译器可见的接口连接回硬件实现。

TAIDL：可复用的机器契约。TensorLift 使用张量加速器 ISA 定义语言（TAIDL）表达此接口，该语言使用张量操作描述加速器状态、指令语义和合法性约束 [^13]。因此，TAIDL 作为硬件和编译器生成之间的可复用契约。发布的 Gemmini 制品为功能预言机描述单个指令 [^12]；TensorLift 额外恢复宏指令语义，使编译器能够匹配整个张量运算符，如矩阵乘法或卷积 [^6]。

ACT：从张量 IR 到原生代码。加速器编译器工具包（ACT）将这样的 ISA 规格转化为特定目标的编译器 [^14]。它结合等式饱和（equality saturation）来将张量计算与加速器指令匹配，以及约束求解（constraint solving）来确定合法的指令排序和内存布局。生成的编译器相对于提供的语义是健全和完整的，并且可以枚举等价程序以进行性能调优。

这些系统共同表明，机器接口可以被捕获一次并复用，而不会牺牲内核性能。在七个 Gemmini 工作负载上，TensorLift+ACT 相对于官方手写内核实现了 $1.014\times$ 的几何平均加速比 [^6]。ACT 还报告在直接支持时与 Gemmini 库内核匹配，通过 XLA 自动调优以 $1.10\times$ 几何平均超越手动调优的 Exo GEMM 调度，在组合工作负载上以 $1.48\times$ 超越手动优化库内核的组合 [^14]。

表 I：跨 Gemmini 工作负载任务的重复文档检索。

| 工具跟踪指标 | 值 |
| --- | --- |
| 工作负载任务数 | 20 |
| 调用 grep\_docs 的任务数 | 17/20 (85.0%) |
| 调用 grep\_docs $\geq 2$ 次的任务数 | 15/20 (75.0%) |
| grep\_docs 调用 / 所有工具调用 | 58/318 (18.2%) |
| 跨族段重复检索 | 9/15 (60.0%) |

### II-C 直接智能体内核生成：KernelCraft

KernelCraft 研究了对缺乏可复用后端的另一种响应：使用工具的 LLM 智能体直接为每个工作负载生成和修复接近硬件的内核 [^19]。每个任务提供一个具体的工作负载实例、目标 ISA 和硬件文档，以及内存布局信息。特定平台的执行工具为智能体提供对目标编译器、模拟器、正确性预言机和文档检索的访问。这些输入和服务共同构成智能体的上下文。所需的输出是一个 ISA 级程序，显式实现计算及其对目标机器的使用。

生成过程采用多轮诊断和修复循环。在每次迭代中，智能体产生一个候选汇编程序，编译并执行它，并接收语法诊断、功能差异和执行延迟。当需要额外的机器信息时，智能体通过 grep\_docs 查询提供的 ISA 和硬件文档。它使用这种反馈首先修复正确性，然后优化性能，重复循环直到其交互预算耗尽。

因为生成的制品已经接近目标 ISA，智能体负责的不仅仅是工作负载映射。在同一个程序内，它必须选择指令、计算地址、在内存层次结构中放置值、调度数据移动和计算、管理配置状态以及暴露并行性。KernelCraft 表明，前沿智能体有时可以为不熟悉的加速器产生正确的、性能有竞争力的内核。

### II-D 动机

直接智能体内核生成孤立地处理每个工作负载任务。尽管目标 ISA、内存组织和指令语义在任务之间保持不变，但该工作流不会将为一个任务恢复的机器特定知识带入下一个任务。因此，原生代码生成所需的目标细节仍然是每个每工作负载交互的一部分。

我们在 Gemmini [^7] 上跨 20 个来自四个工作负载族的工作负载任务复现 KernelCraft 的工作流。目标文档和工具接口在整个套件中是固定的。如表 I 所示，20 个任务中有 17 个调用 grep\_docs，其中 15 个多次调用。总共，智能体发出 58 次文档查询，占所有工具调用的 18.2%。在成功匹配中，15 次工作负载族–段访问仅覆盖六个唯一段，产生 60% 的跨族重复检索。这些跟踪使每工作负载生成循环内目标不变知识的重复检索变得可见。

这一观察激发了我们的编译器中介智能体设计：可复用的编译器捕获目标不变的代码生成知识，而智能体专注于工作负载特定的映射决策。

## III 设计

### III-A 系统概述

我们的框架将每工作负载内核生成转变为可复用编译器后端之上的反馈导向映射搜索。给定张量工作负载和为目标生成的后端，它搜索高性能映射并返回通过正确性验证的可执行实现。机器实现保留在后端内部；神经推理仅应用于工作负载相关的映射选择。图 3 总结了这种组织结构。

![Refer to caption](https://arxiv.org/html/2608.00894v2/overview.png)

图 3：编译器中介的映射搜索将工作负载相关的神经决策与编译器拥有的补全和代码生成分离，并通过独立的正确性和性能反馈闭环。

该框架由六个功能组件组成。**映射空间生成器**派生当前工作负载支持的映射选择，如分块、布局、放置、融合、精度和重叠。**神经映射智能体**使用工作负载和早期候选的反馈从该空间中选择选择。**符号化映射引擎**将智能体的提案转换为一个或多个完整的合法计划，填充未指定的决策并强制执行目标约束。**目标代码生成器**将每个计划降低到加速器代码。**候选评估器**执行该代码，验证其输出，并使用特定目标的目标评估其性能。**搜索编排器**连接这些组件，维护最佳经验证候选，并为下一个智能体决策构建反馈。

这些组件形成一个闭环搜索流水线。映射空间生成器首先将编译器的映射接口专门化到输入工作负载。智能体提出映射，之后符号化映射引擎补全并合法化它。目标代码生成器产生可执行候选，评估器返回正确性结果和性能测量。编排器更新当前最优并将紧凑的结果反馈给智能体，智能体随后要么优化当前方向，要么探索映射空间的另一部分。循环从编译器的默认映射开始，以搜索期间观察到的最佳经验证候选结束。

这种组织对我们研究的两个加速器是共通的，但适当的智能体行动随目标映射空间的结构而不同。Gemmini 支持的映射空间足够小以进行枚举，因此其智能体从合法目录中选择完整映射。PLENA 暴露交互的算法、内存、精度和多引擎调度决策，枚举不切实际。其智能体改为描述部分搜索区域，ACT 将该区域补全为一小批合法计划。

### III-B 编译器–智能体映射契约

框架通过表 II 总结的五个对象连接其组件。它们形成从工作负载定义到评估程序的类型化进展。特别是，意图仅包含编译器通过映射面显式提供的选择。

表 II：编译器中介映射搜索中的核心对象。

| 对象 | 角色 |
| --- | --- |
| 工作负载契约 | 在所有候选中固定工作负载语义、输入、目标、执行边界和正确性策略。 |
| 映射面 | 发布类型化的、适用于工作负载的映射决策及其合法域。 |
| 智能体意图 | 根据目标选择完整的合法映射或约束部分映射区域。 |
| 解析计划 | 表示编译器为代码生成产生的完整合法映射。 |
| 经验证候选 | 将可执行计划与其正确性结果和测量性能关联。 |

工作负载契约。工作负载契约固定了正在优化什么以及如何评估它。候选-0 和每个搜索的映射使用相同的操作、输入、目标、执行边界和正确性策略。因此，性能差异来自映射决策，而不是工作负载或评估条件的变化。

映射面。映射面是后端的公共优化契约。决策只有在生成的后端支持并能影响当前工作负载时才出现在面上。矩阵乘法可能暴露分块和累加器初始化，而注意力可能额外暴露张量驻留、转置视图、softmax 精度和跨引擎重叠。因此，智能体搜索有意义的映射选择，而无需操纵物理指令或地址。

意图和解析计划。智能体的行动是基于当前面的意图。在可枚举的面上，意图指定每个暴露的决策。在条件面上，它可以要求某些决策，表达对其他决策的偏好，并将其余部分留给 ACT。在两种情况下，呈现给代码生成的结果是完整的解析计划。ACT 填充省略的选择并确保组合映射满足目标约束。因此，意图表达**寻求什么映射**，而解析计划捕获后端将实现的完整合法映射。

经验证候选。解析计划在代码生成、执行和正确性验证后成为经验证候选。其性能测量随后可用于反馈和最终选择。

表 III 总结了结果的所有权边界。智能体选择决定分解、复用、精度、融合和重叠的工作负载相关映射。编译器补全这些映射，强制执行其合法性，并拥有其原生实现。评估器独立验证正确性并测量性能。

表 III：框架中的责任划分。

| 组件 | 功能责任 |
| --- | --- |
| 智能体 | 选择面暴露的工作负载相关算法、分块、布局、放置、融合、精度、循环和重叠决策。 |
| 编译器 | 生成映射面，补全合法计划，并通过指令选择、内存管理、同步和目标代码生成实现它们。 |
| 评估器和编排器 | 执行候选，验证正确性，评估性能，返回反馈，并选择最佳经验证结果。 |

### III-C 反馈导向映射搜索

算法 1 给出目标独立的搜索循环。编译器首先生成工作负载条件化的映射面和默认计划，候选-0。候选-0 通过与搜索计划相同的路径进行评估，提供初始反馈和经验证的后备。

算法 1 编译器中介的映射搜索

工作负载 $W$

最佳经验证候选 $b$

 $S\leftarrow\textsc{GenerateMappingSpace}(W)$ 
 $p_{0}\leftarrow\textsc{CompleteMapping}(\varnothing,S)$ 
 $x_{0}\leftarrow\textsc{GenerateCode}(p_{0})$ 
 $r_{0}\leftarrow\textsc{EvaluateCandidate}(x_{0},W)$

$b\leftarrow r_{0}$; $F\leftarrow\textsc{Summarize}(r_{0})$

while ContinueSearch do

    $I\leftarrow\textsc{AgentProposal}(W,S,F)$
    $P\leftarrow\textsc{CompleteAndLegalize}(I,S)$
    $R\leftarrow\emptyset$

   for all $p\in P$ do

     $x\leftarrow\textsc{GenerateCode}(p)$
     $r\leftarrow\textsc{EvaluateCandidate}(x,W)$
     $R\leftarrow R\cup\{r\}$

    if $r.\mathit{verified}\land\textsc{Better}(r,b)$ then

       $b\leftarrow r$

    end if

   end for

    $F\leftarrow\textsc{Summarize}(R,b)$

end while

return $b$

在每次迭代中，智能体看到映射面、默认映射和早期候选的总结结果。其提案被传递给符号化映射引擎，后者补全省略的选择，强制执行目标约束，并仅返回新的合法计划。这个补全步骤是特定目标的：Gemmini 产生一个选定的目录计划，而 PLENA 产生两个测试和多样化请求区域的计划。

评估器为每个生成的候选返回正确性和性能。只有经验证的结果可以更新当前最优。给智能体的反馈包含这些结果和相关的高级映射决策，而不是原生代码或模拟器内部信息。智能体随后可以优化有前途的映射或探索另一个区域。如果提案无法产生合法的新计划，智能体将收到映射级解释并修改其下一个提案。最终选择始终返回最佳经验证候选，而不是智能体直接选择的结果。

### III-D 使搜索粒度适应目标

上述抽象边界不要求每个目标使用相同的搜索粒度。它要求智能体对类型化的映射决策采取行动，后端拥有其原生实现。我们用 Gemmini 的可枚举目录上的选择和 PLENA 的条件区域的符号化补全来实例化该边界。

#### III-D1 Gemmini：可枚举合法映射选择

Gemmini 对 GEMV、GEMM、批量矩阵乘法和线性层使用有限映射面。其暴露的决策是宏分块、可选的编译器支持的张量布局或逻辑视图，以及累加器策略。宏分块为一个调度区域设置 $M$、$N$ 和 $K$ 的分块大小。ACT 仅暴露与工作负载形状以及便签式存储器和累加器容量兼容的分块。布局选择保留工作负载的外部张量 ABI；它们不要求智能体实现转置或数据重打包内核。

对 $K$ 维度分块会产生一系列部分积。在输出转换之前，每个累加器元素满足

$$
\displaystyle P_{m,n}^{(t)}
$$

$$
\displaystyle=\sum_{k\in K_{t}}X_{m,k}W_{k,n},
$$
$$
\displaystyle A_{m,n}
$$

$$
\displaystyle=I_{m,n}+\sum_{t=0}^{T_{K}-1}P_{m,n}^{(t)},
$$

其中 $I$ 是工作负载定义的初始值。在支持的工作负载中，编译器暴露三种实现此初始化的策略，每个工作负载仅接收适用的子集。**显式**策略在累加所有 $K$ 分块之前加载 $I$。当 $I=0$ 时，**零覆写**用 $P^{(0)}$ 初始化累加器并累加剩余分块，避免加载零。对于线性层，**偏置广播**使用 $I_{m,n}=\mathit{bias}_{n}$，直接在输出行上加载一维偏置。后端将选定的策略转换为合法的累加器操作，同时保留方程 1。

对于每个工作负载，编译器构建一个包含满足暴露的形状、容量和调度约束的映射的有限目录。智能体可以检查该目录中的映射决策，但它看不到未尝试映射的性能。

因此，Gemmini 迭代是一个选择步骤。智能体从合法目录中选择一个完整映射，评估器返回其验证结果、FPGA 测量的周期数和结构属性。这些属性有助于解释测量，但不对映射评分或排序。下一次迭代可以优化有前途的分块和累加器策略，或选择具有不同复用和容量特性的映射。

![Refer to caption](https://arxiv.org/html/2608.00894v2/plena_select.png)

图 4：PLENA 条件区域搜索。工作负载条件化的面紧凑地表示可用的映射决策。智能体指定一个区域，符号化补全产生两个互补的合法映射，评估将其实现的决策和性能反馈到下一次迭代。

#### III-D2 PLENA：条件符号化区域搜索

PLENA 需要同一边界的不同实现。PLENA 映射可以联合选择算法族、矩阵和向量分解、张量放置、SRAM 驻留、HBM 预取、多引擎重叠、精度和循环结构。一个选择的有效域通常取决于另一个：例如，在线注意力算法改变分数是否具体化，这改变向量 SRAM 需求和合法块大小。每个暴露的决策都有一个有限的类型化域，因此完整的映射空间原则上是有限的。在我们评估的 PLENA 工作负载中，生成的面暴露 8-18 个自由映射旋钮，其对应的意图空间范围从 11,664 到 277.5 亿种组合。实现这样的空间需要构建这个乘法叉积，然后对其成员应用联合合法性和容量检查。因此，穷举枚举作为每工作负载搜索接口是不可行的。图 4 总结了生成的条件搜索路径。

ACT 用当前工作负载的紧凑条件面表示该空间。面显式列出支持的决策及其类型化域，而不是所有完整映射。它组织成八个类别——算法、矩阵、向量、放置、内存流水线、执行流水线、精度和循环——并且仅包括适用于工作负载的决策。因此，GEMM 面省略 softmax 和头分组选择，而注意力面可以暴露转置的矩阵-SRAM 视图、持久和流式操作数、分数具体化以及 HBM、矩阵和向量引擎间的重叠。

在提出区域之前，智能体观察工作负载、目标、条件面、默认映射和性能以及当前瓶颈。这提供了足够的上下文来选择搜索方向，而无需枚举完整计划。

智能体通过为暴露的决策分配三种角色之一来描述搜索区域。**硬**决策必须在从该区域补全的每个映射中保持；当该值与其他约束不兼容时，ACT 拒绝该区域。**偏好**决策表达智能体期望表现良好的映射，同时允许 ACT 在偏好与合法性或容量冲突时选择另一个值。**自动**决策将选择完全留给 ACT。

偏好决策是神经指导和符号化补全合作的主要机制。它们让智能体陈述性能假设，而无需使每个交互选择合法。例如，对于 HBM 受限的注意力映射，智能体可以要求在线注意力和转置的矩阵-SRAM 视图，偏好更大的分块和持久操作数以改进复用，并将循环组织留为自动。如果偏好的分块和驻留选择共同超过 SRAM 容量，ACT 可以保留提案的合法部分并为冲突选择选择另一个值。硬决策上的相同冲突会使区域不可行。

智能体可以在优化早期结果时将区域置于有前途的映射上。它单独命名**多样性轴**，指定返回的映射应在哪里不同。多样性控制 ACT 如何采样区域；它不施加额外的映射约束。

符号化映射引擎补全自由决策并产生两个合法映射，而不具体化全局映射空间。一个尽可能接近地遵循智能体的偏好，受联合约束允许；另一个沿多样性轴改变选择。评估两者既测试智能体的优化假设，又测试附近的替代方案。它们实现的决策和性能将下一次迭代引向更好的区域，或引向不同的算法、放置、精度或重叠策略。

表 IV：映射边界的特定目标实现。

| 属性 | Gemmini | PLENA |
| --- | --- | --- |
| 表示 | 枚举的合法目录 | 条件面 |
| 智能体行动 | 完整映射 | 约束搜索区域 |
| 补全 | 一个选定计划 | 两个补全计划 |
| 迭代目标 | 比较一个合法点 | 测试和多样化一个区域 |
| 主要指标 | 板测量周期 | 事务延迟 |

(a) 内核周期。

(b) 推理 token。

图 5：20 个 Gemmini 工作负载实例的结果。越低越好。红叉标记未产生正确内核的 Neural 运行。Zomboss 在每个实例上都实现了最低的周期数，并且比 Neural 使用更少的 token。候选-0 不需要模型推理。
### III-E 候选验证与可信选择

映射接口阻止了智能体直接表达非法的原生代码，但表面验证本身不足以证明候选方案的正确性。因此，框架仅在通过编译器合法性检查、执行、数值验证和目标特定证据收集后，才会将某个方案纳入现有最优解的选择范围。

**编译器合法性**。ACT 首先解析所有映射决策并检查它们的联合约束。这些检查涵盖张量形状、片上容量、完整计算和输出覆盖、归约操作以及跨操作依赖关系。生成的后端随后负责指令选择、内存管理、同步和目标代码生成。无效的映射会在执行前被拒绝；智能体永远不会修复原生代码。

**数值验证**。每个候选方案都在其工作负载契约所固定的输入束上执行，评估器会将完整输出与独立的参考实现进行比较。映射所需的数据准备仍保留在测量的执行边界内。对于改变精度的 PLENA 映射，工作负载契约会固定可接受的数值策略，因此智能体无法通过牺牲正确性来提升性能。

**Gemmini 证据与目标**。Gemmini 候选方案额外经历一次单独的内核界定动态跟踪。该跟踪确认候选方案通过 Gemmini 执行来消费工作负载输入并产生完整输出，而非通过主机回退路径。

每个评估的映射都被编译为裸机可执行文件并在 Gemmini FPGA 上运行。测量框架使用 rdcycle 来界定完整的内核执行，包括工作负载 ABI 所需的任何视图转换、重打包或偏置准备，以及 Rocket 侧的命令发出开销。被测量的可执行文件与经过完整输出验证和动态跟踪的程序相同，因此正确性、来源和性能都指向同一个映射。

Gemmini 的性能目标是直接在 FPGA 上测量的周期数。这提供了直接的硬件周期测量，而非分析或模拟器派生的成本估计。反馈还报告了已评估调度的实际结构属性，包括外部传输字节数、Gemmini 命令计数、有效和填充的 MAC 操作数、操作数重用以及便签式存储器和累加器的占用率。这些属性帮助智能体理解为什么一个映射比另一个更快。

**PLENA 证据与目标**。经解析的 PLENA 方案被降低为目标代码，并由 PLENA 的事件驱动事务级模拟器执行 [^25]。该模拟器以周期粒度建模计算执行、指令调度和内存事务，包括详细的 HBM 时序，并报告周期近似的执行延迟。我们最小化该延迟，它反映了实现的多引擎调度的依赖停顿和重叠情况。

**可信选择**。Candidate-0 和搜索得到的候选方案遵循相同的目标特定路径。每次评估后，控制器仅在新候选方案经过验证且严格改进主要指标时才替换现有最优解。否则，保留之前的最优解。Gemmini 比较板卡测量的周期数，而 PLENA 比较事务级延迟。智能体可以提出映射并解读反馈，但不能改变正确性策略、性能指标或最终选择规则。因此，神经推理影响探索哪些映射，但不控制如何判断它们的原生代码、正确性或性能。

## IV 评估

### IV-A 实验设置

**加速器平台**。我们在 Gemmini 和 PLENA 上评估 Zomboss。对于 Gemmini，我们使用 Chipyard [^2] [^7] 提供的 GemminiRocketConfig，其默认 Gemmini 配置设置 DIM=16 并实例化一个 $16\times 16$ 的脉动阵列。我们使用 Vivado 2022.2 构建该 SoC 的比特流，使用 PetaLinux 2022.2 生成其软件镜像，并将生成的系统部署在 Xilinx ZC706 FPGA 评估板上。我们从该物理实现中获得 Gemmini 性能测量数据。

对于 PLENA，我们使用作者的官方 RTL 发布版本以及其官方模拟器的事务级模式 [^25] [^1]。该模拟器针对显式内存布局执行编译后的汇编代码，并产生数值输出和模拟延迟。遵循 KernelCraft 的 PLENA 评估方法 [^19]，我们使用模拟器报告的周期数作为性能指标。

**模型与工作负载**。所有智能体实验使用 DeepSeek-V4-Flash [^5]。对于两个加速器，我们采用 KernelCraft [^19] 发布的适用基准定义和输入形状。我们将每个工作负载与输入形状的组合称为一个**工作负载实例**。对于每个工作负载实例，Neural 和 Zomboss 接收相同的最大智能体迭代次数，为两种方法提供相等的搜索预算。

### IV-B Gemmini 结果

**对比**。我们在来自 BatchMatMul、GEMM、GEMV 和 Linear 的 20 个实例上比较三种方法。**Neural** 遵循 KernelCraft 的直接智能体工作流，为每个实例生成原生内核。**Candidate-0** 是编译器的默认合法映射，不需要模型推理。**Zomboss** 报告其反馈驱动搜索找到的最佳经验证映射。每种方法使用相同的工作负载输入、正确性参考实现和执行边界。对于成功的 Neural 运行，我们报告周期数最低的正确内核。我们报告成功和失败运行的完整推理轨迹的 token 使用量。

**映射搜索将性能提升到经验证默认值之上**。Candidate-0 为每个实例产生正确的可执行映射，因此它与 Zomboss 之间的差距隔离了在合法性和代码生成已处理后可用的优化空间。图 5a 显示，这一空间强烈依赖于工作负载系列。Zomboss 相对于 Candidate-0 的几何平均加速比在 GEMM 上为 $8.54\times$，BatchMatMul 上为 $3.44\times$，Linear 上为 $3.06\times$，GEMV 上为 $1.40\times$。矩阵-矩阵工作负载从工作负载特定的分块和重用决策中获得最大收益。在完整测试集上，Zomboss 改进了每个实例，并实现了相对于 Candidate-0 的 $3.34\times$ 几何平均加速比。

同一张图揭示了第二个效应：直接原生内核生成在不同工作负载系列中的可靠性不均匀。Neural 在所有五个 BatchMatMul 实例上成功，五个 GEMM 中的四个成功，五个 GEMV 中的两个成功，五个 Linear 实例中的三个成功。Zomboss 在所有 20 个实例上都保留了正确的经验证最优解。它在 Neural 的 14 次成功运行中的每一次都实现了比 Neural 最佳正确内核更低的周期数，几何平均加速比为 $1.79\times$。因此，编译器边界提供了完整的工作负载覆盖，同时保留了足够的映射自由度，以超越默认映射和直接智能体生成。

**聚焦的映射搜索降低推理成本**。图 5b 显示，Zomboss 平均每个实例消耗 132K token，而 Neural 为 459K，减少了 71.2%。Neural 的六次失败轨迹平均消耗 533K token，比其成功轨迹的 428K 多 24.6%。这些失败是昂贵的搜索：直接工作流继续在原生实现上花费推理，最终却没有得到可用的内核。

最大的节省出现在 Linear（81.4%）和 GEMV（76.4%）上，这是 Neural 成功率最低的两个系列。这种模式将可靠性和成本联系起来：直接生成在其处理最不可靠的系列中花费了最大预算。较短的 Zomboss 轨迹在每个实例上也产生了最快的内核。重用编译器的机器实现将推理和性能反馈聚焦于映射选择，为每条轨迹提供了更小的搜索责任和经验证的结果。

### IV-C PLENA 结果

![参见说明](https://arxiv.org/html/2608.00894v2/plena_results.png)

图 6：36 个工作负载实例上的 PLENA 结果。面板 (a) 报告归一化到 Candidate-0 的内核周期数；越低越好。面板 (b) 报告完整轨迹的推理 token。红色叉号标记未产生正确内核的 Neural 运行。对于 Zomboss，两个面板都报告三次搜索运行中周期数最低的结果，token 取自同一运行。Candidate-0 不需要模型推理。

**对比**。我们在来自 12 个工作负载系列的 36 个实例上比较相同的三种方法，涵盖矩阵、归一化、激活和注意力计算。Neural 再次为每个实例生成原生内核，而 Candidate-0 和 Zomboss 使用可重用的 PLENA 后端。对于 Neural，我们报告周期数最低的正确内核以及完整轨迹的 token 使用量（无论成功与否）。对于 Zomboss，我们报告三次搜索运行中周期数最低的经验证结果，以及产生该结果的轨迹的 token 使用量。

**符号化覆盖暴露优化空间**。图 6(a) 显示，Zomboss 在 36 个实例中的 34 个上改进了 Candidate-0，在剩余两个上与其持平，在整个测试集上实现了 $1.10\times$ 的几何平均加速比。最大的系列级收益出现在 GEMM（$1.24\times$）、GEMV（$1.20\times$）和 FlashAttention（$1.18\times$）上，其中分块、数据布局和重用在保守默认值之上创造了可观的映射空间。

同一张图揭示了第二个效应：直接原生内核生成的覆盖率低得多。Neural 在所有三个 LayerNorm、RMSNorm、SiLU 和 Softmax 实例上产生了正确内核，但在其他八个系列的 24 个实例上全部失败。这种覆盖率差距与映射界面复杂性相一致。Neural 的所有 12 次成功都发生在最多暴露十个自由映射旋钮的实例上，而 Neural 在所有 21 个暴露超过十个旋钮的实例上都失败了。Zomboss 在这 21 个更高维度实例的每一个上都改进了 Candidate-0，实现了 $1.11\times$ 的几何平均加速比，同时在所有 36 个实例上都保留了正确的经验证最优解。在 Neural 成功的 12 个实例上，两种方法在性能上具有竞争力：Zomboss 在七个上更快，Neural 在五个上更快，而 Neural 在几何平均上快 $1.02\times$。这种比较必然以 Neural 成功为前提。在其他 24 个实例上，Zomboss 仍然实现了相对于 Candidate-0 的 $1.12\times$ 几何平均加速比，将测试集中没有 Neural 结果的部分转化为完整覆盖和可测量的优化。

**聚焦搜索避免昂贵的失败轨迹**。图 6(b) 显示，Zomboss 平均每个实例消耗 1.71M token，而 Neural 为 3.72M，减少了 54.2%。其平均推理成本同样更低，每个实例 $0.070 对比 Neural 的 $0.201，减少了 65.1%。

节省集中在直接生成无法完成的实例上。在 Neural 的 24 条失败轨迹中，Zomboss 每个实例使用 1.43M token，而 Neural 为 4.58M，减少了 68.9%，同时仍返回经验证的内核。在 12 个 Neural 成功的实例上，Neural 反而使用更少的 token，2.01M 对比 2.27M。因此，PLENA 的测试集级别节省并非来自缩短每次搜索，而是来自在那些直接智能体花费长轨迹却无法产生可用结果的实例上重用后端的机器实现。

### IV-D 跨平台总结

在两个目标上，Zomboss 的优势在三个维度上保持一致：

- **相对于符号化基线的性能**。Zomboss 在 Gemmini 上实现了相对于 Candidate-0 的 $3.34\times$ 几何平均改进，在 PLENA 上实现了 $1.10\times$ 的改进。它改进了 56 个实例中的 54 个，在剩余两个上与基线持平。
- **Token 效率**。相对于 Neural，Zomboss 在 Gemmini 上减少了 71.2% 的完整测试集 token 使用量，在 PLENA 上减少了 54.2%。
- **完整正确性覆盖**。Zomboss 在 20/20 个 Gemmini 和 36/36 个 PLENA 实例上返回正确的经验证内核，在两个平台上都实现了 100% 的覆盖率。Neural 仅在 14/20（70.0%）和 12/36（33.3%）上成功——总体为 26/56（46.4%）个实例。

这些结果共同表明，将神经搜索置于经验证的编译器边界内，持续改进了符号化起点，同时降低了搜索成本并保持了完整的工作负载覆盖。

## V 讨论

### V-A 对模型能力的敏感性

对我们结果的另一种解释是，Neural 因模型能力不足而处于劣势。现有的加速器内核基准并未建立单调的能力排序，因为任务完成度和优化质量并非完全相关 [^19]。因此，我们进行了受控的系列内消融实验，将 Flash 替换为 Pro，DeepSeek-V4 将其定位为应对挑战性任务的更强配置 [^5]。

我们从 Flash 结果中构造了一个能力分层的六个 Gemmini 实例集合。该集合包括一个简单的对照（BatchMatMul C2）、两个中等实例（GEMM C1 和 C4）、一个困难但可解的边界案例（GEMV C5）、一个接近 Flash 成功边界的实例（Linear C4）以及一个 Flash 失败的上限探测（GEMV C3）。为了每个实例一个结果的统一比较，我们报告每个模型-方法对的第一次运行（种子 1）。Flash 和 Pro 候选方案使用相同的板卡时序框架重放。图 7 总结了结果；每个柱状图报告该运行，叉号直接表示失败的 Neural 轨迹。

图 7：Gemmini 模型能力消融。(a) Zomboss：Flash 对比 Pro。(b) Neural：Flash 对比 Pro。(c, d) Pro Neural 对比 Zomboss-Flash 的周期数和 API 成本。叉号表示失败运行。BM、MM、MV 和 LN 分别缩写 BatchMatMul、GEMM、GEMV 和 Linear。

**编译器中介的结果对模型升级不敏感**。对于 Zomboss，六个实例中的五个在 Flash 和 Pro 之间的差异最多为 0.1%。Pro 在 GEMM C4 上改进了 4.7%，但其在所有六个实例上的几何平均周期数仅低 0.8%，并且两个模型都始终保留经验证的结果。相比之下，替换为 Pro 使几何平均 API 成本提高了 $17.0\times$。因此，在 Gemmini 的可枚举映射空间上，Flash 已经跨越了指导搜索所需的能力阈值。超过这一点后，符号化映射引擎、编译器拥有的实现和经验证的最优解选择比额外的模型容量更强地决定了返回的内核。

**额外能力影响直接生成，但不是单调的**。Pro 为 GEMV C3 恢复了正确的直接内核，而 Flash 在此失败，表明额外能力可以移动成功边界。然而，它并未统一改进任务：Pro 在 Linear C4 上失败，而 Flash 解决了它。在两个 Neural 变体都解决的四个实例中，Pro 在 BatchMatMul C2 和 GEMV C5 上更快，但在两个 GEMM 实例上都更慢；其几何平均周期数比 Flash 高 10.2%。因此，更强的通用模型可以解决先前失败的案例，但不会引起内核正确性或质量的单调变化。

**更强的直接 Neural 无法缩小差距**。Pro Neural 在六个实例中的五个上成功，而 Zomboss-Flash 为所有六个返回经验证的内核。在五次成功的 Neural 运行中，Zomboss-Flash 在四次上更快，实现了 $1.60\times$ 的几何平均加速比。Pro Neural 的唯一胜利是 5.5%，而 Zomboss 的最大优势是 $3.01\times$。此外，Pro Neural 在所有六条轨迹（包括失败的 Linear C4 轨迹上花费的资金）上的几何平均成本比 Zomboss-Flash 高 $5.92\times$。

这些结果将神经指导的价值与更大模型的价值分离开来。神经指导对于提出面向性能的映射方向仍然有用，如 Zomboss 相对于 Candidate-0 的改进所示，但一旦模型足够能力，升级它在符号化边界内不会产生可测量的内核质量收益。因此，我们在主要评估中使用 Flash：它以显著更低的推理成本保持了 Zomboss 的正确性和性能。更广泛地说，这些结果表明，一旦模型能够导航暴露的映射空间，符号化边界可以使内核质量对模型能力的敏感性降低。这一结论特定于此处评估的有限 Gemmini 映射界面。

### V-B 神经选择与随机采样

由于 Gemmini 暴露了有限的合法映射目录，一个自然的替代方案是均匀采样映射并保留测量最快的候选方案。我们询问在相同评估预算下，Neural 的自适应选择是否优于该基线。

我们在所有 20 个 Gemmini 实例上评估两种策略。**Random** 均匀地无放回采样合法候选方案。**Neural** 使用先前试验的测量周期数和结构观察来选择每个后续候选方案。两种策略使用相同的详尽枚举和验证目录，共享相同的编译器默认基线，并最多接收 12 次唯一候选评估。未尝试候选方案的值和排名保持隐藏，目录在每次 Neural 轮次上独立排列。框架返回每种策略实际评估的最快候选方案。因此，唯一的实验变量是先前的测量是否指导剩余的评估预算。

**神经选择减少尾部遗憾**。以测量的板卡周期数作为反馈，Neural 在所有 20 个实例上都达到了已知的详尽最优解，而 Random 仅在 14 个上达到。在 0.25% 的测量盲区下，Neural 赢得六次正面比较并平局其余 14 次；Random 的最坏情况遗憾为 4.89%。所有六次 Neural 胜利都发生在包含 31-55 个候选方案的目录中，其中 12 次评估预算仅覆盖合法界面的 21.8-38.7%。这些结果表明，自适应选择将相同的编译和测量预算转化为更有效的覆盖，并消除了观察到的遗漏映射尾部。因此，我们使用 Neural 来指导映射选择。这些结果限定于此处评估的小型可枚举目录；更大的搜索空间需要单独评估。

### V-C 对智能体设计空间探索的启示

Zomboss 更广泛的含义是为硬件感知内核编程和优化提供了一个新的编程接口。直接智能体生成要求策略产生完整的原生程序，将工作负载映射与指令选择、内存管理、同步和其他固定机器规则耦合在一起。在 Zomboss 中，映射界面、符号化补全和经验证的评估器反而暴露了从工作负载级决策到测量的可执行候选方案的类型化接口。该接口本质上不是神经的：LLM 智能体、启发式算法或传统搜索算法都可以提出映射意图，同时使用相同的编译器拥有的实现和可信选择路径。因此，加速器内核生成可以从原生程序的端到端综合重新表述为由编译器定义的符号化接口界定的设计空间探索。

这种重新表述将用于探索空间的智能与定义和验证它的基础设施分离开来。搜索策略无需学习如何编码合法的 DMA 序列或维护配置状态，就可以测试分块、布局、精度或重叠假设。它只需接收工作负载条件化的决策域，提出一个点或区域，并获得编译器完成的合法方案的正确性、性能和结构反馈。因此，不同的提案策略可以在不改变工作负载契约、原生代码生成器、评估器或正确性边界的情况下进行比较或组合。符号化接口因此既是正确性边界，也是可重用的设计空间探索基底。

它还为智能体设计空间探索的更强进化框架开辟了直接路径。AlphaEvolve 展示了已评估程序的档案、自动适应度和 LLM 生成的变异如何维持长期算法搜索 [^20]；ShinkaEvolve 通过探索感知的父代选择、新颖性过滤、自适应模型选择和累积搜索知识进一步改进了这一模式 [^17]。Zomboss 框架可以在两个层面应用这些机制：直接进化经验证的映射意图，或进化生成意图的启发式算法，而非进化无限制的原生程序。它可以维护已评估映射的档案，按性能和多样性选择父代，变异或重组类型化决策，并让符号化补全在执行前合法化每个后代。这样的设计将保持 Zomboss 的编译器边界，同时允许进化、启发式和神经算子共享经验并更有效地探索更大的条件映射空间。

## VI 相关工作

**映射空间搜索与自动调优**。TVM、Ansor 和 MetaSchedule 等张量编译器，以及 Timeloop 和 MAESTRO 等加速器映射工具，共享同样的基本抽象：由搜索策略探索手动设计的调度或映射空间，并通过执行、分析模型或学习的代理模型进行评分 [^3] [^28] [^24] [^22] [^16]。Zomboss 保留了空间与策略之间的这种分离，但从机器规格中派生可执行后端及其工作负载条件化的合法界面，然后在目标路径上验证实现的内核。

**智能体加速器内核生成**。另一条工作线要求 LLM 智能体自己编写和优化加速器内核。KernelCraft 为新兴加速器生成接近裸机的程序，AutoComp 使用执行反馈为张量加速器优化代码 [^19] [^8]。AccelOpt 使用测量的性能剖析、束搜索和从慢-快内核对中提炼的优化记忆直接重写 Trainium NKI 内核 [^26]。这些系统共同表明，智能体可以为专用加速器（不仅是 GPU）产生正确、高性能的内核。它们将内核构建和机器实现保留在智能体循环内。Zomboss 则要求智能体提供映射意图，使用生成的后端来补全合法选择并发出原生代码，使机器实现可在工作负载间重用。
## VII 结论

我们提出了 Zomboss——一个编译器中介的框架，它将可复用的机器实现与针对新兴加速器的逐工作负载映射搜索分离开来。生成的编译器后端暴露一个工作负载条件化的映射表面，完成并合法化提议的映射，并将其降低为原生代码。神经智能体使用经验证的正确性和性能反馈来指导探索。在 20 个 Gemmini 和 36 个 PLENA 工作负载实例上，Zomboss 为所有 56 个实例都返回了正确的经验证内核；而直接神经方法仅在 26 个实例上成功。Zomboss 在 54 个实例上改进了 Candidate-0，在 2 个实例上与之持平，在 Gemmini 上实现了 $3.34\times$ 的几何平均加速比，在 PLENA 上实现了 $1.10\times$ 的几何平均加速比。相比神经方法，它还分别减少了 71.2% 和 54.2% 的推理 token。这些结果证明，编译器定义的符号化接口是智能体内核生成的有效边界。这个边界将原生内核综合转变为经验证的设计空间探索，并向神经、启发式、进化式和传统搜索策略暴露相同的目标实现。

[^1]: AICrossSim (2026) PLENA simulation system. Note: GitHub repositoryAccessed: 2026-07-31 External Links: [Link](https://github.com/AICrossSim/PLENA_Simulator) Cited by: §IV-A.

[^2]: A. Amid, D. Biancolin, A. Gonzalez, D. Grubb, S. Karandikar, H. Liew, A. Magyar, H. Mao, A. Ou, N. Pemberton, P. Rigge, C. Schmidt, J. Wright, J. Zhao, Y. S. Shao, K. Asanović, and B. Nikolić (2020) Chipyard: integrated design, simulation, and implementation framework for custom socs. IEEE Micro 40 (4), pp. 10–21. External Links: [Document](https://dx.doi.org/10.1109/MM.2020.2996616), ISSN 1937-4143 Cited by: §IV-A.

[^3]: T. Chen, T. Moreau, Z. Jiang, L. Zheng, E. Yan, M. Cowan, H. Shen, L. Wang, Y. Hu, L. Ceze, C. Guestrin, and A. Krishnamurthy (2018) $\{$ tvm $\}$: An automated $\{$ end-to-end $\}$ optimizing compiler for deep learning. In 13th USENIX symposium on operating systems design and implementation (OSDI 18), pp. 578–594. Cited by: §VI.

[^4]: Y. Chen, H. Lan, Z. Du, S. Liu, J. Tao, D. Han, T. Luo, Q. Guo, L. Li, Y. Xie, and T. Chen (2019) An instruction set architecture for machine learning. ACM Trans. Comput. Syst. 36 (3). External Links: ISSN 0734-2071, [Link](https://doi.org/10.1145/3331469), [Document](https://dx.doi.org/10.1145/3331469) Cited by: §I.

[^5]: DeepSeek-AI (2026) DeepSeek-v4: towards highly efficient million-token context intelligence. External Links: 2606.19348, [Link](https://arxiv.org/abs/2606.19348) Cited by: §IV-A, §V-A.

[^6]: R. Gao, H. Jin, J. Yang, and N. Bleier (2026) TensorLift: automatic extraction of tensor-level isa semantics from accelerator rtl via mlir semantic lifting. In IEEE/ACM International Conference on Computer-Aided Design, ICCAD '26, New York, NY, USA. External Links: ISBN 9798400728730, [Link](https://doi.org/10.1145/3831252.3833946), [Document](https://dx.doi.org/10.1145/3831252.3833946) Cited by: §I, §II-B, §II-B, §II-B.

[^7]: H. Genc, S. Kim, A. Amid, A. Haj-Ali, V. Iyer, P. Prakash, J. Zhao, D. Grubb, H. Liew, H. Mao, A. Ou, C. Schmidt, S. Steffl, J. Wright, I. Stoica, J. Ragan-Kelley, K. Asanovic, B. Nikolic, and Y. S. Shao (2022) Gemmini: enabling systematic deep-learning architecture evaluation via full-stack integration. In Proceedings of the 58th Annual ACM/IEEE Design Automation Conference, DAC '21, pp. 769–774. External Links: ISBN 9781665432740, [Link](https://doi.org/10.1109/DAC18074.2021.9586216), [Document](https://dx.doi.org/10.1109/DAC18074.2021.9586216) Cited by: §I, §II-A, §II-D, §IV-A.

[^8]: C. Hong, S. Bhatia, A. Cheung, and Y. S. Shao (2025) Autocomp: a powerful and portable code optimizer for tensor accelerators. arXiv preprint arXiv:2505.18574. Cited by: §I, §I, §VI.

[^9]: C. Hong, S. Bhatia, A. Haan, S. K. Dong, D. Nikiforov, A. Cheung, and Y. S. Shao (2024) LLM-aided compilation for tensor accelerators. In 2024 IEEE LLM Aided Design Workshop (LAD), Vol., pp. 1–14. External Links: [Document](https://dx.doi.org/10.1109/LAD62341.2024.10691748) Cited by: §I, §I.

[^10]: B. Huang, S. Lyubomirsky, Y. Li, M. He, G. H. Smith, T. Tambe, A. Gaonkar, V. Canumalla, A. Cheung, G. Wei, A. Gupta, Z. Tatlock, and S. Malik (2024) Application-level validation of accelerator designs using a formal software/hardware interface. ACM Trans. Des. Autom. Electron. Syst. 29 (2). External Links: ISSN 1084-4309, [Link](https://doi.org/10.1145/3639051), [Document](https://dx.doi.org/10.1145/3639051) Cited by: §I.

[^11]: Y. Ikarashi, G. L. Bernstein, A. Reinking, H. Genc, and J. Ragan-Kelley (2022) Exocompilation for productive programming of hardware accelerators. In Proceedings of the 43rd ACM SIGPLAN International Conference on Programming Language Design and Implementation, PLDI 2022, New York, NY, USA, pp. 703–718. External Links: ISBN 9781450392655, [Link](https://doi.org/10.1145/3519939.3523446), [Document](https://dx.doi.org/10.1145/3519939.3523446) Cited by: §I.

[^12]: Artifact of taidl: tensor accelerator isa definition language with auto-generation of scalable test oracles External Links: [Document](https://dx.doi.org/10.5281/zenodo.16934755), [Link](https://doi.org/10.5281/zenodo.16934755) Cited by: §II-B.

[^13]: D. Jain, M. Frigo, J. Arora, A. Pardeshi, Z. Wang, K. Patel, and C. Mendis (2025) TAIDL: tensor accelerator isa definition language with auto-generation of scalable test oracles. In Proceedings of the 2025 58th IEEE/ACM International Symposium on Microarchitecture, MICRO '25, New York, NY, USA, pp. 1316–1333. External Links: ISBN 9798400715730, [Link](https://doi.org/10.1145/3725843.3756075), [Document](https://dx.doi.org/10.1145/3725843.3756075) Cited by: §I, §II-B.

[^14]: D. Jain, A. Pardeshi, M. Frigo, K. Khulbe, K. Patel, S. Lochan, J. Arora, and C. Mendis (2026) Automatically generating ml compiler backends from tensor accelerator isa descriptions. Proc. ACM Program. Lang. (OOPSLA2). External Links: [Link](https://doi.org/10.1145/3839457), [Document](https://dx.doi.org/10.1145/3839457) Cited by: §I, §I, §II-B, §II-B.

[^15]: N. P. Jouppi, C. Young, N. Patil, D. A. Patterson, G. Agrawal, R. Bajwa, S. Bates, S. Bhatia, N. Boden, A. Borchers, R. Boyle, P. Cantin, C. Chao, C. Clark, J. Coriell, M. Daley, M. Dau, J. Dean, B. Gelb, T. V. Ghaemmaghami, R. Gottipati, W. Gulland, R. Hagmann, C. R. Ho, D. Hogberg, J. Hu, R. Hundt, D. Hurt, J. Ibarz, A. Jaffey, A. Jaworski, A. Kaplan, H. Khaitan, A. Koch, N. Kumar, S. Lacy, J. Laudon, J. Law, D. Le, C. Leary, Z. Liu, K. Lucke, A. Lundin, G. MacKean, A. Maggiore, M. Mahony, K. Miller, R. Nagarajan, R. Narayanaswami, R. Ni, K. Nix, T. Norrie, M. Omernick, N. Penukonda, A. Phelps, J. Ross, A. Salek, E. Samadiani, C. Severn, G. Sizikov, M. Snelham, J. Souter, D. Steinberg, A. Swing, M. Tan, G. Thorson, B. Tian, H. Toma, E. Tuttle, V. Vasudevan, R. Walter, W. Wang, E. Wilcox, and D. H. Yoon (2017) In-datacenter performance analysis of a tensor processing unit. CoRR abs/1704.04760. External Links: [Link](http://arxiv.org/abs/1704.04760), 1704.04760 Cited by: §I.

[^16]: H. Kwon, P. Chatarasi, M. Pellauer, A. Parashar, V. Sarkar, and T. Krishna (2019) Understanding reuse, performance, and hardware cost of dnn dataflow: a data-centric approach. In Proceedings of the 52nd Annual IEEE/ACM International Symposium on Microarchitecture, pp. 754–768. Cited by: §VI.

[^17]: R. T. Lange, Y. Imajuku, and E. Cetin (2025) Shinkaevolve: towards open-ended and sample-efficient program evolution. arXiv preprint arXiv:2509.19349. Cited by: §V-C.

[^18]: T. Moreau, T. Chen, L. Vega, J. Roesch, E. Yan, L. Zheng, J. Fromm, Z. Jiang, L. Ceze, C. Guestrin, et al. (2019) A hardware–software blueprint for flexible deep learning specialization. IEEE Micro 39 (5), pp. 8–16. Cited by: §I.

[^19]: J. Nie, H. Wu, Y. Lai, Z. Cao, C. Zhang, B. Lou, E. Wang, J. Cheng, T. M. Jones, R. D. Mullins, R. Antonova, and Y. Zhao (2026) KernelCraft: benchmarking for agentic close-to-metal kernel generation on emerging hardware. In Forty-third International Conference on Machine Learning, External Links: [Link](https://openreview.net/forum?id=CG3TwM48M8) Cited by: §I, §I, §II-C, §IV-A, §IV-A, §V-A, §VI.

[^20]: A. Novikov, N. Vũ, M. Eisenberger, E. Dupont, P. Huang, A. Z. Wagner, S. Shirobokov, B. Kozlovskii, F. J. R. Ruiz, A. Mehrabian, M. P. Kumar, A. See, S. Chaudhuri, G. Holland, A. Davies, S. Nowozin, P. Kohli, and M. Balog (2025) AlphaEvolve: a coding agent for scientific and algorithmic discovery. External Links: 2506.13131, [Link](https://arxiv.org/abs/2506.13131) Cited by: §V-C.

[^21]: A. Ouyang, S. Guo, S. Arora, A. L. Zhang, W. Hu, C. Ré, and A. Mirhoseini (2025) KernelBench: can llms write efficient gpu kernels?. In Proceedings of the 42nd International Conference on Machine Learning, ICML'25. Cited by: §I.

[^22]: A. Parashar, P. Raina, Y. S. Shao, Y. Chen, V. A. Ying, A. Mukkara, R. Venkatesan, B. Khailany, S. W. Keckler, and J. Emer (2019) Timeloop: a systematic approach to dnn accelerator evaluation. In 2019 IEEE international symposium on performance analysis of systems and software (ISPASS), pp. 304–315. Cited by: §VI.

[^23]: T. Sereda, T. S. John, B. Bartan, N. Serrino, S. Katti, and Z. Asgar (2025) Kforge: program synthesis for diverse ai hardware accelerators. arXiv preprint arXiv:2511.13274. Cited by: §I.

[^24]: J. Shao, X. Zhou, S. Feng, B. Hou, R. Lai, H. Jin, W. Lin, M. Masuda, C. H. Yu, and T. Chen (2022) Tensor program optimization with probabilistic programs. Advances in Neural Information Processing Systems 35, pp. 35783–35796. Cited by: §VI.

[^25]: H. Wu, C. Xiao, J. Nie, X. Guo, B. Lou, J. T. H. Wong, Z. Mo, C. Zhang, P. Forys, C. Ai, T. Adeniran, W. Luk, H. Fan, J. Cheng, T. M. Jones, R. Antonova, R. Mullins, and A. Zhao (2026) Combating the memory walls: optimization pathways for long-context agentic LLM inference. In 2026 ACM/IEEE 53rd Annual International Symposium on Computer Architecture (ISCA), pp. 100–115. External Links: ISBN 979-8-3315-5065-3, [Document](https://dx.doi.org/10.1109/ISCA66397.2026.00023), [Link](https://doi.org/10.1109/ISCA66397.2026.00023) Cited by: §II-A, §III-E, §IV-A.

[^26]: G. Zhang, S. Zhu, A. Wei, Z. Song, A. Nie, Z. Jia, N. Vijaykumar, Y. Wang, and K. Olukotun (2025) AccelOpt: a self-improving llm agentic system for ai accelerator kernel optimization. External Links: 2511.15915, [Link](https://arxiv.org/abs/2511.15915) Cited by: §VI.

[^27]: Z. Zhang, R. Wang, S. Li, Y. Luo, M. Hong, and C. Ding (2025) CudaForge: an agent framework with hardware feedback for cuda kernel optimization. External Links: 2511.01884, [Link](https://arxiv.org/abs/2511.01884) Cited by: §I.

[^28]: L. Zheng, C. Jia, M. Sun, Z. Wu, C. H. Yu, A. Haj-Ali, Y. Wang, J. Yang, D. Zhuo, K. Sen, J. E. Gonzalez, and I. Stoica (2020) Ansor: generating $\{$ high-performance $\}$ tensor programs for deep learning. In 14th USENIX symposium on operating systems design and implementation (OSDI 20), pp. 863–879. Cited by: §VI.
