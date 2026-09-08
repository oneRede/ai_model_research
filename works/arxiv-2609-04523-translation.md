---
sourceTitle: "MaxKernel: Agentic Kernel Generation for TPUs"
sourceUrl: "https://arxiv.org/html/2609.04523v1"
title: "MaxKernel：面向 TPU 的智能体化内核生成"
authors: "Shangkun Wang, Nina Cai, Charles Hong, Julian Walker, et al."
date: "2026-09-03"
arxivId: "2609.04523"
github: "https://github.com/AI-Hypercomputer/accelerator-agents/tree/main/MaxKernel"
translatedAt: "2026-09-08"
language: "zh-CN"
sourceLanguage: "en"
sourceFigureCount: 6
pipelineRunId: "2026-09-08-arxiv-2609-04523"
pipelineSource: "translate/2026-09-08-arxiv-2609-04523/works-ready/arxiv-2609-04523-translation.md"
---

# MaxKernel：面向 TPU 的智能体化内核生成

**作者：** Shangkun Wang¹*, Nina Cai¹*, Charles Hong¹, Julian Walker¹², Gerson Kroiz¹, George Vanica¹, Deepak Patil¹, Andi Gavrilescu¹, Hassan Sipra¹, Sethu Sankaran¹

*同等贡献  
¹Google  
²Google DeepMind

###### 摘要

**代码：** [https://github.com/AI-Hypercomputer/accelerator-agents/tree/main/MaxKernel](https://github.com/AI-Hypercomputer/accelerator-agents/tree/main/MaxKernel)

为加速器设计和编写高性能定制内核是一项复杂的任务，需要深厚的硬件层面专业知识。大语言模型（LLM）可以与实时编译器反馈相结合，构建用于内核生成的智能体系统。在本工作中，我们提出了 MaxKernel，这是一个多智能体系统，实现了三种不同的 TPU（Tensor Processing Unit，张量处理单元）内核开发范式：（1）人在回路中（Human-in-the-Loop，HITL）智能体，用于协作式、逐步设计；（2）自主（Autonomous，Auto）智能体，执行完全自动化、由指标/追踪驱动的优化循环；（3）基于图的自主搜索，通过扩展 Auto 智能体实现设计空间的全局探索。三种范式均利用共享的专门子智能体池来处理规划、实现、自我调试、测试和硬件性能分析。我们在 JaxBench 上评估了 MaxKernel，这是一个包含 50 个多样化 TPU 内核任务的综合测试套件，同时还测试了来自最先进开源模型的复杂真实工作负载。我们证明 MaxKernel 能够持续生成高度优化的实现，与专家手工调优的基线相匹配，并在基准测试中实现了显著的性能提升。我们的智能体已开源，可在[此处](https://github.com/AI-Hypercomputer/accelerator-agents/tree/main/MaxKernel)获取。

## 1 引言

深度学习架构的持续扩展推动了对专用硬件加速器日益增长的需求。为了充分利用这些设备的计算和内存带宽，工程师经常绕过标准编译器流水线来开发定制的优化内核。然而，编写这些定制内核是一个复杂的过程，无论是面向图形处理单元（GPU）的 CUDA [^10] [^9] 和 Triton [^15]，面向张量处理单元（TPU）的 JAX/Pallas [^1]，面向 [AWS Trainium](https://awsdocs-neuron.readthedocs-hosted.com/en/latest/nki/index.html)**（原文误为 Tranium）** 的神经元内核接口（Neuron Kernel Interface，NKI），还是面向 [Meta 训练和推理加速器（Meta Training and Inference Accelerator，MTIA）](https://ai.meta.com/blog/meta-mtia-scale-ai-chips-for-billions/)的 Triton 和 CUDA DSL**（原文误为 Cude DSL）**。它需要广泛的硬件专业知识，特别是手动管理内存层次结构（例如 HBM（High Bandwidth Memory，高带宽内存）与 SRAM（Static Random-Access Memory，静态随机存储器）/VMEM（Vector Memory，向量内存））、编排直接内存访问（Direct Memory Access，DMA）流水线以及推导多维分块策略的能力。

![Refer to caption](imgs/arxiv-2609-04523/MaxKernel_schematic.png)

图 1：MaxKernel 框架的示意图，概述了各种操作模式和工具。

多项研究表明，内核生成受益于测试时扩展和智能体化技术，涵盖 GPU、TPU [^5] [^16]、Trainium、NKI [^14]、MTIA [^8] 以及其他加速器 [^5] [^2]。由于加速器 API 的严格性、严格的内存约束以及不透明的底层编译器错误 [^16]，标准的零样本或少样本 LLM 方法需要通过实时编译器反馈来增强。此外，即使 LLM 生成了功能正确的代码，实现最优硬件性能通常也需要一个迭代过程，包括使用 XProf [^6] 等工具进行经验性能分析、配置调优、频繁变化的 API 和上下文 [^5] [^16]，以及包括进化式 [^11]、贪婪搜索 [^12] [^18] 和协作搜索 [^4] 在内的优化技术。

传统的编译器优化技术，如 Halide [^13]、TVM [^3] 和 Ansor [^19]，通过将算法定义与调度解耦来应对这些复杂性，但它们仍然需要大量的领域知识或昂贵的进化搜索阶段。最近的工作，如 AutoComp [^5]，已经证明了使用 LLM 导航张量程序搜索空间的潜力，这可能通过在代码编译之前放弃复杂想法来实现关键的性能提升。

为了应对这些挑战，我们提出了 MaxKernel，这是一个旨在自动化和加速 TPU 内核工程的多智能体框架。我们在 JAXBench [^16] 上对生成的内核进行基准测试，同时测试最先进开源模型的内核，评估功能正确性和执行时间。虽然我们的主要评估侧重于通过 JAX/Pallas 进行 TPU 开发，但底层的智能体化原则广泛适用于加速器编程。MaxKernel 支持三种不同的编排范式：

1. 人在回路中（HITL）：一种交互式模式，在关键决策点保持人类开发者的控制，确保复杂内核的安全性和架构一致性。
2. 自主循环：一个自动化的闭环智能体，持续迭代规划、生成、测试和基于追踪的硬件性能分析，以系统地优化性能。
3. 基于图的自主搜索：自主循环的扩展，将内核设计空间建模为形式化的搜索图。通过利用不同的搜索算法（例如简单并行搜索、束搜索等），该范式进行更广泛的探索以导航性能权衡并避免局部最优。

总之，我们的核心贡献如下。

1. 模块化多智能体架构：我们引入了 MaxKernel，这是一个灵活的多智能体框架，包含能够编写、调试和调优硬件特定内核的专门子智能体。该架构与编译器流水线和经验性能分析工具（例如 XProf）无缝集成，为 LLM 提供关键的闭环硬件反馈。
2. 多样化的编排范式：我们详细介绍了三种不同的执行工作流：人在回路中、自主循环流水线和基于图的自主搜索。这使开发者能够在手动架构控制、快速自动化迭代和广泛的形式化设计空间探索之间动态权衡。
3. 严格的实证评估：我们使用 JAXBench 基准测试套件和 SOTA 开源内核在 TPU 优化工作负载上评估我们的框架。MaxKernel 成功弥合了静态 LLM 代码生成与高性能内核工程之间的差距，在 JAXBench 工作负载上实现了 1.58× 的几何平均加速比。此外，在存在人工编写内核的八个生产内核上，MaxKernel 相对于参考代码实现了 2.32× 的几何平均加速比，超过了人工编写的内核（2.02×）。

## 2 系统架构与智能体范式

MaxKernel 是一个模块化的、基于智能体的系统，通过将复杂的内核优化分解为集中的任务来解决问题。图 1 提供了示意图。该架构的核心依赖于一套专门的子智能体，专注于规划、实现、测试、自动调优和性能分析。为了适应不同级别的用户控制和任务复杂性，MaxKernel 在三种不同的执行范式下运行：用于开发者引导探索的交互式人在回路中（HITL）模式、用于闭环迭代优化的自主循环（Auto）以及用于系统化、并行探索内核设计空间的高度可扩展的基于图的自主搜索。

### 2.1 专门子智能体

MaxKernel 的基础在于其任务特定子智能体的集合。通过将内核生成的复杂过程分解为可管理的、专门的任务，系统实现了更高的可靠性，并允许灵活的编排。关键的子智能体包括：

- 内核生成和修复智能体：负责核心合成逻辑。该模块细分为规划智能体，根据硬件规格和参考实现创建高层算法优化计划；以及实现智能体，将计划转换为有效的 Pallas 代码。为了确保语法和结构正确性，验证和修复循环迭代运行。该循环尝试编译生成的代码，解释编译器反馈，并在推进到执行之前解决错误。
- 测试和验证智能体：确保生成的内核在数值上的正确性。测试合成智能体构建全面的测试套件，而执行智能体在目标硬件（例如 TPU）上安全地运行这些测试。该模块针对参考实现验证优化的内核，严格执行针对给定 TPU 代的动态指定的数值容差。
- 自动调优智能体：专注于超参数优化，该智能体系统地探索配置空间（例如块大小、分块维度等），以发现给定内核结构的最高性能硬件特定参数。
- 性能分析智能体：专注于性能提取和瓶颈识别，性能分析智能体捕获并分析底层追踪数据。通过提取关键的经验指标——如执行延迟、内存带宽利用率和计算密度——它提供可操作的反馈，以指导后续的算法优化迭代。我们为此目的利用 XProf。

### 2.2 知识存储

整合硬件特定信息、底层框架文档和技术报告对于使智能体能够有效地生成、调试、分析和迭代改进代码至关重要。然而，将全面的规格加载到上下文窗口在计算上是昂贵的。为了解决这一限制，我们采用检索增强生成（Retrieval-Augmented Generation，RAG）[^7] 流水线，在各个执行阶段从外部知识存储中动态呈现相关信息。在本工作中，我们的 RAG 知识库仅限于静态源，具体包括框架文档、内存布局指南和性能手册（例如 Pallas、Mosaic 和 XLA）。此外，我们明确将手工调优的内核代码排除在检索语料库之外；本研究的一个主要目标是评估智能体在不依赖人工工程基线的情况下，能够在多大程度上泛化并发现 TPU 特定的优化。

### 2.3 人在回路中（HITL）智能体

人在回路中模式采用作为交互式路由器的编排智能体。该编排器遵循"一个智能体，然后等待"的范式 [^17]。内核生成过程被构建为离散阶段，如第 2.1 节所述（图 2），用户可以无缝地遍历各个阶段。

在子智能体完成其指定阶段后，自动执行停止，控制权立即返回给用户。这种方法允许人类开发者审查中间产物（如优化计划 markdown 或代码草稿），提供明确的反馈，或在系统进入下一阶段之前手动纠正轨迹。这种模式对于需要专家直觉来引导大语言模型通过具有挑战性的设计空间的复杂内核特别有效。

![Refer to caption](imgs/arxiv-2609-04523/hitl.png)

图 2：HITL 智能体的示意图，展示了用户如何查看每个子智能体。用户在选择子智能体及其调用顺序方面拥有完全的自主权。

### 2.4 自主循环（Auto）智能体

对于定义明确的优化任务和大规模基准测试，Auto 智能体将子智能体链接到一个完全自动化的闭环优化流水线中（图 3）。该编排器在没有人工干预的情况下执行生成-评估循环的多次迭代，有效地执行局部爬山搜索。自主工作流的特点是以下机制：

- 迭代改进循环：编排器持续循环执行严格的子任务序列：计划生成 $\rightarrow$ 实现 $\rightarrow$ 编译验证 $\rightarrow$ 测试执行 $\rightarrow$ 自动调优 $\rightarrow$ 性能分析。该过程分解为四个不同的阶段。首先，在准备阶段（进入循环之前），系统基于参考代码合成全面的测试套件。该测试套件被严格冻结，确保下游实现智能体无法"奖励破解"或修改验证标准以人为通过正确性检查。进入迭代循环后，计划和代码生成阶段制定优化策略并将其转换为候选 Pallas 内核。接下来，验证和测试阶段针对冻结的测试套件验证可编译性、数值等价性和基线性能；通过该阶段保证内核在功能上是健全的。最后，优化和性能分析阶段在各种分块配置中系统地自动调优有效的内核，并捕获硬件追踪以识别瓶颈。至关重要的是，来自这个最终阶段的经验性能分析反馈直接馈送到后续迭代的规划阶段，推动持续的、数据驱动的改进。
- 健壮的故障处理：如果发生关键故障——例如超过编译修复的最大重试限制，或未通过数值正确性检查——流水线立即短路。错误上下文被保留，编排器循环回到规划阶段以设计替代策略。
- Best-of-$N$ 状态回滚：为了防止性能退化，编排器维护每次成功迭代的快照历史，记录内核代码、编译状态、测试结果、延迟和性能分析摘要。在流水线结束时，系统评估历史记录并自动将工作空间回滚到最优（最低延迟）的有效解决方案。
- 编排器驱动的路径管理：为了保证确定性执行并防止自主循环期间的状态损坏，根智能体在初始化时明确指定所有产物的绝对文件路径。这些严格的约束被注入到子智能体提示和文件系统工具中，确保精确的文件 I/O 跟踪。

![Refer to caption](imgs/arxiv-2609-04523/auto.png)

图 3：Auto 智能体的闭环优化工作流。

### 2.5 基于图的自主搜索

虽然 Auto 智能体执行线性的迭代改进，但它仍然容易受到局部最优的影响。为了更系统地探索优化空间，MaxKernel 引入了基于图的自主搜索（图 4），它将 Auto 智能体封装在更广泛的搜索算法中。内核生成过程被建模为形式化的搜索问题，其中编排器维护一个 SearchGraph。每个节点代表由自动智能体工作器产生的内核的特定状态，包括源代码、优化计划和经验评估指标（例如正确性和加速比）。这种基于图的抽象提供了显著的优势：它能够无缝地尝试各种搜索启发式方法，允许系统通过持久图状态从意外停止中优雅地恢复，并通过将每个节点扩展隔离到单独的智能体会话中来有效缓解 LLM 上下文窗口溢出。

通用搜索过程如下：

- 节点选择和扩展：搜索编排器根据特定的启发式策略从前沿选择有前途的候选节点。例如，在束搜索算法中，我们在每个深度选择具有最高加速比的节点。
- 并行工作器执行：对于每个选定的节点，编排器将扩展任务分派给分布式工作器。每个工作器实例化 Auto 智能体以独立地应用新的优化策略，并行编译、测试和分析生成的内核变体。
- 状态更新：来自工作器的结果作为新节点返回给编排器。节点的信息被整合到全局图中，搜索的状态（如迄今为止的最佳节点和搜索前沿）被更新。
- 收敛：这种并行的、分支探索持续进行，直到满足终止标准（例如达到最大深度或实现目标延迟），最终从图中返回最优节点。

通过在搜索图上编排 Auto 智能体，MaxKernel 超越了简单的线性探索，使其能够自主有效地导航硬件层面内核优化中固有的复杂权衡。

目前，MaxKernel 实现了两种主要搜索算法来导航优化空间。并行搜索充当无约束的探索机制；它从给定的基线并发执行多个独立的优化轨迹。由于这些路径不竞争，每个工作器被分配更大的迭代预算，授予智能体深入的、不间断的视野来持续调试和成熟复杂的代码更改。另一方面，束搜索充当高度竞争的探索机制，维护前 $k$ 个最有前途的候选内核的受限前沿。为了在多个深度高效地扩展这个前沿，束搜索在积极修剪表现不佳的轨迹并仅分支最立即可行的策略之前，将每个候选限制为较小的迭代预算。

![Refer to caption](imgs/arxiv-2609-04523/autosearch.png)

图 4：基于图的自主搜索的设计。编排器确定搜索算法，其中搜索的每次评估都打开一个新的自主智能体会话，然后检索产物并返回给主搜索。在每次搜索迭代结束时还执行保存节点和图的数据库操作。

## 3 实验和结果

我们在 JaxBench [^16] 上系统地评估了 MaxKernel 系统，这是一个包含 50 个多样化硬件加速工作负载的精选套件。该基准包括从流行的 LLM 架构（例如复杂的注意力机制）改编的 17 个广泛使用的算子和从 KernelBench 数据集改编的 33 个融合算子。涵盖注意力变体、密集和稀疏线性代数、复杂损失函数以及高度融合的操作，JaxBench 提供了一个严格的测试平台来评估 MaxKernel 端到端内核生成和硬件特定优化的能力。除了这个标准基准之外，我们还展示了 MaxKernel 加速来自最新架构的最先进（SOTA）开源（OSS）内核的强大能力。通过为复杂的真实工作负载自动生成高效的 Pallas 实现——如多头潜在注意力（Multi-Head Latent Attention，MLA）、Qwen3-Next 门控 DeltaNet 和 DeepSeek-V4 稀疏注意力——MaxKernel 相对于高度优化的 JAX 和人工编写的基线，在延迟和吞吐量方面实现了显著改进。

### 3.1 评估指标和方法

为了评估生成内核的健壮性和优化质量，我们报告了四个主要指标：（1）编译成功率衡量在没有目标特定硬件错误（例如 VMEM 分配失败等）的情况下成功编译的生成内核的百分比。（2）正确率衡量相对于未优化的 JAX 参考实现在一组测试输入上产生数值等价输出的已编译内核的百分比。为了衡量整体性能，我们报告了（3）相对于标准 XLA 编译器基线的所有任务的几何平均加速比（性能退化设下限为 1.0×）。最后，我们使用（4）fast-$p$ 分数（$\text{fast}_{p}$），它量化了既实现严格功能正确性又超过特定加速比阈值 $p$ 的任务比例：

$$
\text{fast}_{p}=\frac{1}{N}\sum_{i=1}^{N}\mathbbm{1}(\text{correct}_{i}\wedge\text{speedup}_{i}>p)
$$

所有经验评估均在 TPU v6e 硬件上使用 MaxKernel 的专用评估框架进行。对于每个生成的内核，框架动态合成一个隔离的测试环境，针对未优化的参考实现验证功能正确性。数值等价性使用 jnp.allclose 检查，在大多数情况下，绝对和相对容差都设置为 $10^{-2}$（$\text{atol}=\text{rtol}=10^{-2}$）。为了安全地考虑定制硬件加速数学中的标准 bf16 方差，某些任务的容差放宽至最多 $10^{-1}$。有关我们为每个问题设置的容差的完整列表，请参阅附录 A。为了衡量真实的硬件性能，测试框架直接与 XProf 性能分析工具集成。这允许系统捕获精确的设备上执行时间，同时明确过滤掉主机端 JAX 调度和编译开销。通过在 TPU v6e 上完全依赖这些严格的、由 XProf 支持的测量，我们保证所有报告的加速比反映了真实的硬件层面加速，而不是人为的主机或框架差异。

我们比较了以下四种生成方法：

- Best-of-$N$（零样本）：以 JAX 参考为条件的独立零样本完成。选择 $N$ 个样本中最快的正确样本（在我们的实验中，我们设置 $N=100$）。
- MaxKernel Auto：限制为 5 次迭代的单轨迹迭代改进智能体。为了考虑生成方差，我们对每个工作负载执行 5 次独立运行，并报告中位数性能及其上下界。
- MaxKernel Parallel：通过 5 个并发的 MaxKernel Auto 轨迹（每个 5 次迭代）执行。它不是选择中位数，而是在所有运行中选择单个最快的正确内核，突出了无引导并行扩展的上限。
- MaxKernel Beam：一种结构化的、前 $k$ 引导的图搜索，配置为束宽度为 3、最大深度为 3，每个节点有 2 个扩展分支。为了限制计算成本，内部评估循环严格限制为每个节点 2 次迭代。

### 3.2 端到端内核性能

表 1 总结了四种方法在 JaxBench 上的性能。我们实验中的所有大语言模型查询和智能体交互均使用 Gemini 3.1 Pro 模型进行。我们将与其他 LLM 的消融研究留作未来工作。

表 1：性能指标比较。该表详细列出了不同生成策略的编译成功率、正确率、几何平均加速比和 $\text{fast}_{1}$ 分数。MK 代表 MaxKernel。对于 MK Auto 列，我们报告五次独立运行的中位数值，下界和上界显示在括号 \[下界, 上界\] 中。

|  | Best-of-N | MK Auto | MK Parallel | MK Beam |
| --- | --- | --- | --- | --- |
| 编译成功率 | 10/50 | 49/50 \[48/50, 50/50\] | 50/50 | 50/50 |
| 正确率 | 10/50 | 48/50 \[46/50, 49/50\] | 50/50 | 50/50 |
| 几何平均加速比 | 1.08 | 1.39 \[1.19, 1.42\] | 1.58 | 1.49 |
| $\text{fast}_{1}$ | 6/50 | 22/50 \[18/50, 28/50\] | 34/50 | 31/50 |

基线 Best-of-N 方法没有来自实时运行的所有相关上下文，编译和正确率仅为 $10/50$，几何平均加速比接近基线（$1.08\times$）。通过引入迭代验证和优化循环，MaxKernel 的 Auto 智能体相对于零样本基线有了显著改进。重要的是，Auto 智能体在生成可编译和数值正确的内核方面表现出高度稳定性。然而，由于单次运行容易在优化过程中陷入次优的局部编译状态，Auto 智能体的加速比结果表现出相对较大的方差，如其中位数以及下界和上界加速比值所示。

这种高方差激发了对更广泛搜索空间探索的需求。MaxKernel Parallel 搜索选择并行运行的独立智能体实例的最佳结果，消除编译失败，达到 $50/50$ 编译和 $50/50$ 正确，同时将几何平均加速比提升至 $1.58\times$，并实现 $34/50$ 的 $\text{fast}_{1}$ 分数。另一方面，Maxkernel Beam 搜索提供了一种有引导的、结构化的搜索策略，顺序修剪次优路径。Beam 搜索实现了 $50/50$ 的高度竞争性正确率和 $1.49\times$ 的几何平均加速比，$\text{fast}_{1}$ 分数为 $31/50$。

![Refer to caption](imgs/arxiv-2609-04523/fast_p_comparison.png)

图 5：JaxBench 上不同方法在不同加速比阈值下的 fast p $\text{fast}_{p}$ 指标轨迹比较。并行节点是指各个节点的自主搜索轨迹。

为了显示不同方法的加速比分布，图 5 比较了在不同加速比阈值 p 下的 $\text{fast}_{p}$ 轨迹。由于 Best-of-N 基线的成功率可忽略不计，因此在该图中省略。Auto 智能体的五次独立运行（显示为表示并行节点 1-5 的淡化线条）说明了单次优化的高性能波动性。由于并行搜索被定义为智能体独立运行的最佳结果，其轨迹自然位于所有独立运行曲线的顶部，实现了最高的成功率（例如在 p=1.0 时为 $68\%$，在 p=2.0 时为 $24\%$）。重要的是，束搜索轨迹在大多数加速比阈值 p 下也始终位于各个运行之上。这表明，相比单次运行，结构化的、有引导的探索成功地修剪了次优的编译路径并避免了局部优化最小值。

表 2 比较了我们的自动智能体策略与专家编写的、手工调优的 Pallas 参考的性能。值得注意的是，自动智能体实现了（并行搜索为 2.32，束搜索为 1.78）的几何平均加速比，与手工调优参考的几何平均值（2.02）相当。在逐个工作负载的基础上，智能体在八个工作负载中的七个上实现了优于手工调优参考的性能。例如，在 MLA Attention 上，人类专家难以找到性能改进的内核，导致低于基线的性能，而两种智能体方法都成功地识别出超过 JAX/XLA 基线的内核实现。此外，在 Paged Attention 上，束搜索发现了一个实现 6.74 加速比的内核，是手工调优参考 2.41 的两倍多。唯一的例外是 Ragged Paged Attention，人类专家的代码实现了强劲的 4.65 加速比，而智能体为 1.42。这些结果表明，自动智能体化编译可以在复杂的 TPU 工作负载上持续匹配或超过人类专家的优化，显著减少开发者工作量。

表 2：与 JAX/XLA 编译基线和手工调优的 Pallas 参考相比，8 个内核的加速比。每个工作负载的最佳结果以粗体显示。

| 工作负载 | XLA (ms) | 手工调优 | MK Parallel | MK Beam |
| --- | --- | --- | --- | --- |
| Flash Attention | 15.37 | 2.47 $\times$ | 2.37 $\times$ | 2.16 $\times$ |
| GQA Attention | 32.73 | 2.40 $\times$ | 2.51 $\times$ | 3.02 $\times$ |
| MLA Attention | 14.55 | 0.69 $\times$ | 1.21 $\times$ | 1.23 $\times$ |
| Sparse Attention | 16.56 | 2.45 $\times$ | 5.03 $\times$ | 2.35 $\times$ |
| Paged Attention | 7.52 | 2.41 $\times$ | 6.74 $\times$ | 2.01 $\times$ |
| Ragged Paged Attention | 15.36 | 4.65 $\times$ | 1.42 $\times$ | 1.27 $\times$ |
| GEMM | 5.41 | 1.03 $\times$ | 1.03 $\times$ | 1.02 $\times$ |
| Megablox GMM | 3.11 | 1.69 $\times$ | 2.39 $\times$ | 1.84 $\times$ |
| 几何平均值（下限 1 $\times$） |  | 2.02 $\times$ | 2.32 $\times$ | 1.78 $\times$ |

### 3.3 并行搜索与束搜索

为了评估两种策略的搜索动态，我们在每个拓扑步骤跟踪生成内核的几何平均加速比。具体来说，我们按搜索深度和迭代按时间顺序对评估的内核进行分组，并按性能对每个步骤内的活动候选节点进行排序。按顺序绘制这些聚合指标产生一条进展曲线，其中每个上升段说明了智能体在该精确搜索阶段的性能分布（图 6）。

分析这一进展突出了自动代码生成中深度和广度之间的不同拓扑权衡。并行搜索通过为独立轨迹分配五次顺序迭代的深度改进预算，在稳定性方面表现出色。随着搜索的推进，性能分布的下界和上界都持续上升，最终几何平均加速比峰值超过 1.51 $\times$。这表明长视野、独立改进为智能体提供了足够的机会来迭代调试复杂的编译错误并逐步成熟复杂的内存布局，而没有过早修剪的风险。

相反，束搜索优先探索更广泛的帕累托前沿。进展曲线显示，搜索在初始两个深度期间成功攀升，然后在扩展到深度 3 时经历性能平台期。这个平台期反映了在像 Pallas 这样的硬件特定框架中底层内核优化的特定、脆弱性质。由于束搜索在修剪和转向其他策略之前对每个深度强制执行较浅的预算（2 次迭代而非并行搜索中的 5 次迭代），选择机制有时会惩罚需要更长视野来解决严格内存约束或降低失败的大胆的、多步骤优化。

尽管如此，束搜索的结构化广度仍然根据优化空间的性质具有优势。在具有多样化、易于编译的局部最小值的场景中，其中不同的算法公式（如不同的循环顺序或数学归约）产生立即可靠的性能信号，束搜索可能更有效。当优化不需要大量的、多步骤的迭代调试来编译时，束搜索广泛探索解决方案空间并保留多样化的顶级候选集的能力使其成为发现最优算法的强大而高效的策略。

![Refer to caption](imgs/arxiv-2609-04523/iteration_progression.png)

图 6：几何平均加速比的进展。束搜索（蓝色）和并行搜索（橙色）的评估候选节点在 50 个基准问题中聚合。节点按其按时间顺序的评估步骤（由深度（D）和迭代（I）表示）顺序分组，并在内部从最低到最高性能排序以形成上升段。

### 3.4 SOTA 开源内核改进

为了评估 MaxKernel 的有效性,我们针对多个最新模型进行了广泛的基准测试,对比了高度优化的 JAX 基线和人工编写的 Pallas 内核。我们的评估考察了延迟、吞吐量和计算效率的改进,同时还展示了该框架解决执行鲁棒性问题的能力(表 3)。

在针对多头潜在注意力 v1(Multi-Head Latent Attention v1)架构上的人工编写 Pallas 基线进行评估时,MaxKernel 实现了 8.68% 的延迟降低和 9.50% 的吞吐量提升。

MaxKernel 还在各种架构上相比标准 JAX 实现实现了显著的加速。对于 Qwen3-Next Gated DeltaNet,用 MaxKernel 生成的内核替换前向和反向传播的 JAX 实现后,前向传播延迟降低了 1.63 $\times$,整体训练步骤加速高达 4.70 $\times$。在 DeepSeek-V4 稀疏注意力(Sparse Attention)上,MaxKernel 在所有形状配置下都持续优于 JAX 基线,对于小型解码形状产生了 2.36 $\times$ 的加速比,对于用户定义的预填充(prefill)操作更是达到了 7.85 $\times$ 的加速比。MaxKernel 还通过将中间矩阵完全保留在向量内存(Vector Memory)中以避免昂贵的 HBM 刷新,有效优化了内存受限操作;这为 Mamba v2 状态空间对偶(State Space Duality, SSD)算法带来了 1.10 $\times$ 的加速比,为压缩稀疏注意力(Compressed Sparse Attention, CSA)的 StreamIndex_topk 操作带来了 1.66 $\times$ 的加速比。

除了纯粹的性能优化,MaxKernel 还在内核调试和鲁棒性方面展现了实用价值。我们应用该框架解决了 Ragged Page Attention v3(RPAv3)预填充模式中的关键崩溃和死锁问题。MaxKernel 自动实现了保护性的 ALU 钳位指令(clamp instructions)来正确处理左填充输入,防止出现负的切片大小并确保 DMA 预取能够干净地执行。这些修改恢复了无崩溃执行,同时性能开销可以忽略不计。

表 3:MaxKernel 在 SOTA 架构上的性能改进

<table><tbody><tr><td>架构</td><td>工作负载 / 指标</td><td>基线</td><td>MaxKernel</td><td>加速比/增益</td></tr><tr><td rowspan="2">MLA v1</td><td>延迟 (ms)</td><td>3.127 (Pallas)</td><td>2.856</td><td>+8.68%</td></tr><tr><td>吞吐量 (TFLOPS)</td><td>116.735 (Pallas)</td><td>127.825</td><td>+9.50%</td></tr><tr><td rowspan="2">Qwen3-Next GDN</td><td>前向传播 (ms)</td><td>17.09 (JAX)</td><td>10.47</td><td>1.63 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>训练步骤 (前向+反向) (ms)</td><td>84.51 (JAX)</td><td>17.99</td><td>4.70 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td rowspan="2">DSv4 稀疏注意力</td><td>预填充 (ms)</td><td>27.08 (JAX)</td><td>3.449</td><td>7.85 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>解码 (ms)</td><td>0.047 (JAX)</td><td>0.02</td><td>2.36 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>Mamba v2 (SSD)</td><td>前向传播 (ms)</td><td>0.211 (JAX)</td><td>0.192</td><td>1.10 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>StreamIndex_topk</td><td>前向传播 (ms)</td><td>0.415 (JAX)</td><td>0.250</td><td>1.66 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr></tbody></table>

## 4 结论

MaxKernel 证明了智能体系统能够成功处理低层加速器编程的复杂性。特别是,我们展示了一个包含上下文综合、自动化诊断、通过 XProf 性能分析进行瓶颈识别以及结构化优化启发式的测试工具,如何能够在 TPU 上加速爬山算法。我们在 JaxBench 上展示了最先进的性能数据,在 XLA 优化的基础上实现了 1.58× 的几何平均加速比。

在未来,我们希望探索其他优化算法,例如进化搜索或通过 Auto Research 方法的贪心搜索。此外,来自过去实验的动态和演化知识库可以提供额外的改进。最后,我们相信有状态的混合优化可以帮助解决不同优化方法之间的探索-开发权衡问题。

## 参考文献

## 附录 A JaxBench 的容差设置

表 4:工作负载的 rtol 和 atol 值

| 工作负载 | rtol | atol |
| --- | --- | --- |
| 1p\_Flash\_Attention | 0.01 | 0.05 |
| 2p\_GQA\_Attention | 0.05 | 0.05 |
| 3p\_MLA\_Attention | 0.01 | 0.05 |
| 4p\_Sparse\_Attention | 0.01 | 0.01 |
| 5p\_Flex\_Attention | 0.01 | 0.01 |
| 6p\_Paged\_Attention | 0.01 | 0.01 |
| 7p\_Ragged\_Paged\_Attention | 0.01 | 0.01 |
| 8p\_GEMM | 0.01 | 0.01 |
| 9p\_SwiGLU\_MLP | 0.1 | 0.1 |
| 10p\_Sparse\_MoE | 0.1 | 0.1 |
| 11p\_Megablox\_GMM | 0.01 | 0.01 |
| 12p\_RMSNorm | 0.01 | 0.01 |
| 13p\_Cross\_Entropy | 0.01 | 0.01 |
| 14p\_Ragged\_Dot | 0.01 | 0.01 |
| 15p\_RetNet\_Retention | 0.01 | 0.01 |
| 16p\_Mamba2\_SSD | 0.01 | 0.05 |
| 17p\_Triangle\_Multiplication | 0.01 | 0.01 |
| 18k\_Conv2D\_ReLU\_BiasAdd | 0.01 | 0.01 |
| 19k\_Matmul\_Subtract\_Multiply\_ReLU | 0.01 | 0.01 |
| 20k\_Gemm\_Multiply\_LeakyReLU | 0.01 | 0.01 |
| 21k\_Gemm\_Divide\_Sum\_Scaling | 0.1 | 0.1 |
| 22k\_Conv2d\_InstanceNorm\_Divide | 0.01 | 0.01 |
| 23k\_Matmul\_Sum\_Max\_AvgPool\_LogSumExp\_LogSumExp | 0.01 | 0.01 |
| 24k\_Matmul\_Scale\_ResidualAdd\_Clamp\_LogSumExp\_Mish | 0.01 | 0.01 |
| 25k\_Conv3d\_GroupNorm\_Mean | 0.01 | 0.01 |
| 26k\_BMM\_InstanceNorm\_Sum\_ResidualAdd\_Multiply | 0.01 | 0.01 |
| 27k\_Matmul\_Mish\_Mish | 0.01 | 0.01 |
| 28k\_ConvTranspose3d\_LayerNorm\_GELU\_Scaling | 0.01 | 0.05 |
| 29k\_Matmul\_Swish\_Sum\_GroupNorm | 0.01 | 0.01 |
| 30k\_Matmul\_Scaling\_ResidualAdd | 0.01 | 0.01 |
| 31k\_Gemm\_BatchNorm\_GELU\_ReLU | 0.01 | 0.05 |
| 32k\_Gemm\_Sigmoid\_LogSumExp | 0.01 | 0.01 |
| 33k\_Conv3d\_Mish\_Tanh | 0.01 | 0.01 |
| 34k\_Conv2d\_Activation\_BatchNorm | 0.01 | 0.1 |
| 35k\_Gemm\_Scaling\_Hardtanh\_GELU | 0.01 | 0.01 |
| 36k\_Matmul\_Sigmoid\_Sum | 0.01 | 0.01 |
| 37k\_Matmul\_Swish\_Scaling | 0.01 | 0.01 |
| 38k\_Matmul\_Dropout\_Softmax | 0.01 | 0.01 |
| 39k\_Conv2d\_GELU\_GlobalAvgPool | 0.01 | 0.01 |
| 40k\_Gemm\_GroupNorm\_Min\_BiasAdd | 0.01 | 0.01 |
| 41k\_Gemm\_Add\_ReLU | 0.01 | 0.01 |
| 42k\_Gemm\_Max\_Subtract\_GELU | 0.01 | 0.01 |
| 43k\_Gemm\_BatchNorm\_Scaling\_Softmax | 0.01 | 0.01 |
| 44k\_Matmul\_Divide\_GELU | 0.01 | 0.01 |
| 45k\_Gemm\_GroupNorm\_Swish\_Multiply\_Swish | 0.01 | 0.05 |
| 46k\_Conv2d\_GroupNorm\_Tanh\_HardSwish\_ResidualAdd\_LogSumExp | 0.01 | 0.01 |
| 47k\_Matmul\_Add\_Swish\_Tanh\_GELU\_Hardtanh | 0.01 | 0.01 |
| 48k\_Matmul\_BatchNorm\_BiasAdd\_Divide\_Swish | 0.01 | 0.01 |
| 49k\_Matmul\_AvgPool\_GELU\_Scale\_Max | 0.01 | 0.01 |
| 50k\_Matmul\_GELU\_Softmax | 0.01 | 0.01 |

[^1]: J. Bradbury, R. Frostig, P. Hawkins, M. J. Johnson, C. Leary, D. Maclaurin, G. Necula, A. Paszke, J. VanderPlas, S. Wanderman-Milne, et al. (2018) JAX: composable transformations of python+ numpy programs. Cited by: §1.

[^2]: S. H. Bryngelson (2026) Apple neural engine: architecture, programming, and performance. arXiv preprint arXiv:2606.22283. Cited by: §1.

[^3]: T. Chen, T. Moreau, Z. Jiang, L. Zheng, E. Yan, H. Shen, M. Cowan, L. Wang, Y. Hu, L. Ceze, et al. (2018) $\{$ tvm $\}$: An automated $\{$ end-to-end $\}$ optimizing compiler for deep learning. In 13th USENIX symposium on operating systems design and implementation (OSDI 18), pp. 578–594. Cited by: §1.

[^4]: Y. Chen, L. Yan, Z. Yang, E. Zhang, J. Zhao, S. Wang, D. Yin, and J. Mao (2026) Beyond monolithic architectures: a multi-agent search and knowledge optimization framework for agentic search. arXiv preprint arXiv:2601.04703. Cited by: §1.

[^5]: C. Hong, S. Bhatia, A. Cheung, and S. Shao (2025) Autocomp: llm-driven code optimization for tensor accelerators. In Machine Learning for Computer Architecture and Systems 2025, Cited by: §1, §1.

[^6]: R. Hundt, N. Kumar, J. B. Paredes, S. Goodson, C. Verghese, P. Rengasamy, K. Le, J. Zhang, C. Alaras, Y. Zhang, et al. (2026) XProf: an open, scalable, and extensible profiling system for the modern ml stack. Proceedings of Machine Learning and Systems 8, pp. 214–232. Cited by: §1.

[^7]: P. Lewis, E. Perez, A. Piktus, F. Petroni, V. Karpukhin, N. Goyal, H. Küttler, M. Lewis, W. Yih, T. Rocktäschel, et al. (2020) Retrieval-augmented generation for knowledge-intensive nlp tasks. Advances in neural information processing systems 33, pp. 9459–9474. Cited by: §2.2.

[^8]: G. Liao, H. Qin, Y. Wang, A. Golden, M. Kuchnik, Y. Yetim, R. Xiao, J. J. Ang, C. Fu, Y. He, et al. (2026) Kernelevolve: scaling agentic kernel coding for heterogeneous ai accelerators at meta. In 2026 ACM/IEEE 53rd Annual International Symposium on Computer Architecture (ISCA), pp. 733–747. Cited by: §1.

[^9]: E. Lindholm, J. Nickolls, S. Oberman, and J. Montrym (2008) NVIDIA tesla: a unified graphics and computing architecture. IEEE micro 28 (2), pp. 39–55. Cited by: §1.

[^10]: J. Nickolls, I. Buck, M. Garland, and K. Skadron (2008) Scalable parallel programming with cuda. In Acm siggraph 2008 classes, pp. 1–14. Cited by: §1.

[^11]: A. Novikov, N. Vũ, M. Eisenberger, E. Dupont, P. Huang, A. Z. Wagner, S. Shirobokov, B. Kozlovskii, F. J. Ruiz, A. Mehrabian, et al. (2025) Alphaevolve: a coding agent for scientific and algorithmic discovery. arXiv preprint arXiv:2506.13131. Cited by: §1.

[^12]: A. Pepe, C. Lin, D. Magka, B. Acun, Y. N. Wu, A. Protopopov, C. Wu, and Y. Bachrach (2026) Agentic discovery of neural architectures: aira-compose and aira-design. arXiv preprint arXiv:2605.15871. Cited by: §1.

[^13]: J. Ragan-Kelley, C. Barnes, A. Adams, S. Paris, F. Durand, and S. Amarasinghe (2013) Halide: a language and compiler for optimizing parallelism, locality, and recomputation in image processing pipelines. Acm Sigplan Notices 48 (6), pp. 519–530. Cited by: §1.

[^14]: J. Tang, J. Huan, H. Zhou, Y. Zhang, and L. Wang (2026) NKI-agent: domain-specific fine-tuning and agentic tool use for neuron kernel generation. arXiv preprint arXiv:2607.04395. Cited by: §1.

[^15]: P. Tillet, H. Kung, and D. Cox (2019) Triton: an intermediate language and compiler for tiled neural network computations. In Proceedings of the 3rd ACM SIGPLAN International Workshop on Machine Learning and Programming Languages, pp. 10–19. Cited by: §1.

[^16]: A. Tschand, C. Hong, J. Walker, N. Cai, S. Wang, S. Subramanian, S. Dev, V. J. Reddi, A. Yazdanbakhsh, and S. Sankaran (2026) JAXBench: benchmarking autonomous tpu kernel optimization. arXiv preprint arXiv:2607.20466. Cited by: §1, §1, §3.

[^17]: Q. Wu, G. Bansal, J. Zhang, Y. Wu, B. Li, E. Zhu, L. Jiang, X. Zhang, S. Zhang, J. Liu, A. H. Awadallah, R. W. White, D. Burger, and C. Wang (2023) AutoGen: enabling next-gen llm applications. a framework for multi-agent conversation. External Links: 2308.08155 Cited by: §2.3.

[^18]: S. Zhang, J. Li, Y. Zhang, P. Jia, Y. Wang, X. Qian, W. Zhang, M. Wang, Y. Liu, and X. Zhao (2026) MemSearch-o1: empowering large language models with reasoning-aligned memory growth in agentic search. In Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 925–943. Cited by: §1.

[^19]: L. Zheng, C. Jia, M. Sun, Z. Wu, C. H. Yu, A. Haj-Ali, Y. Wang, J. Yang, D. Zhuo, K. Sen, et al. (2020) Ansor: generating $\{$ high-performance $\}$ tensor programs for deep learning. In 14th USENIX symposium on operating systems design and implementation (OSDI 20), pp. 863–879. Cited by: §1.
