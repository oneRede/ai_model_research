---
title: "面向 MLIR 编译器优化的多智能体强化学习"
sourceTitle: "Multi-Agent Reinforcement Learning for MLIR Compiler Optimization"
sourceUrl: "https://arxiv.org/abs/2612.32670"
requestedUrl: "https://arxiv.org/abs/2612.32670"
sourceAuthor: "Prakanth Thilakaraj, Gihan R. Mudalige"
author: "Prakanth Thilakaraj, Gihan R. Mudalige"
publishDate: "2026-12-19"
type: "学术论文（MLIR 编译器自动调优 / 协作多智能体强化学习 / 图神经网络代价模型 / 瓦片配置预测）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取 abs 页；arXiv HTML（LaTeXML）+ 官方 PDF 重建全文（5 图形 + 1 代码图 + 4 表 + 26 参考文献）→ baoyu-translate refined（5 块并行全译 → 表格 rowspan 修复 → 术语统一 → 装配核对）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-25"
sourceFigureCount: 5
coverImage: "imgs/arxiv-2612-32670/fig02.png"
tags:
  - MLIR
  - 编译器自动调优
  - 多智能体强化学习
  - 图神经网络
  - 代价模型
  - 瓦片配置
  - IREE
pipelineRunId: "20261225-arxiv-2612-32670"
pipelineSource: "translate/20261225-arxiv-2612-32670/works-ready/arxiv-2612-32670-translation.md"
---

## 面向 MLIR 编译器优化的多智能体强化学习

##### 摘要

机器学习引导的编译器优化作为人工设计启发式方法的替代方案，在探索更大且依赖硬件的优化空间方面受到了越来越多的关注。尽管强化学习（RL）已被用于探索单个编译器优化问题，但现有方法大多将优化决策独立地建模，或局限在单一优化空间内。本文提出 MARLIR，一种面向基于 MLIR 的编译器流水线的新式协作多智能体强化学习（MARL）编译器自动调优框架。MARLIR 将编译器中间表示建模为能够刻画控制流与数据流的图，并使用 GNN 提取其特征，再由强化学习智能体利用这些特征预测编译器优化配置。不同的*策略*可用于不同类别的优化问题，而共享评论家则利用更广泛程序的信息来指导训练。预测得到的配置通过编译器现有的变换机制应用，随后进行编译和执行；测得的执行时间进而决定训练智能体的奖励。该框架支持多个顺序优化层级，特别是针对 MLIR 的 lowering 流水线。我们在 IREE 编译器中对 MARLIR 进行了实例化，用于收缩（contraction）和卷积操作的瓦片配置预测。独立的策略预测这些操作类别的瓦片结构，随后被固化为 IREE Transform 方言调优规范。在包括 AlexNet、VGG16 和 ResNet18 的机器学习工作负载上的评估表明，与 IREE 的基线编译器配置相比，MARLIR 在 CPU 和 GPU 上分别实现了最高 $2.05\times$ 和 $1.82\times$ 的端到端运行时提升。

**关键词**：MLIR、编译器优化、强化学习、代价模型

## I 引言

机器学习的快速发展带来了日益复杂的模型，这些模型必须在包括 CPU、GPU 和专用加速器在内的各种硬件上高效执行。编译器在将这些模型转化为高效的、面向目标硬件的代码方面发挥着关键作用。然而，现代编译器流水线暴露出大量优化选择，包括变换策略、调优参数和硬件相关配置。这些选择的有效性往往同时取决于程序结构和目标体系结构，从而形成庞大且高度相互依赖的优化空间。传统上，编译器开发者通过人工设计的启发式方法和大量经验调优来应对这一问题。然而，随着硬件格局的快速演变，庞大的优化空间和配置使这种方法日益难以适用。因此，基于机器学习的方法已成为一种有前景的途径，能够从程序结构和实测性能中自动学习有效的编译器优化决策。

该领域的先前工作使用图神经网络、大语言模型和强化学习研究了针对 LLVM 及相关中间表示的学习型优化 [^1][^2][^3]。这些方法展示了用学习得到的优化策略替代或补充手工启发式方法的潜力。此外，[^4][^5][^6] 等研究探索了面向 Tiramisu、TVM 和 Halide 等领域特定语言（DSL）的基于机器学习的优化预测。然而，现有工作大多孤立地考虑某个特定优化问题或单一表示层级。

多级中间表示（MLIR）[^7] 带来了叠加的优化挑战。基于 MLIR 的编译器通过多个方言和抽象层级逐步变换程序，每一层级都暴露出不同的优化机会和配置空间。在某一阶段做出的决策可能改变程序表示，并影响编译流水线后续阶段所施加优化的有效性。这使得 MLIR 中的编译器自动调优天然适合采用能够推理多个（可能异构的）优化决策及其对应用性能综合影响的学习方法。本文通过一种新的建模方式——面向中间表示的多智能体强化学习（MARLIR）来探索这一问题，该强化学习框架将基于 MLIR 的编译器流水线的编译器自动调优建模为协作多智能体强化学习问题。

与 MLIR 中先前聚焦于特定优化问题的强化学习工作 [^8] 不同，我们将编译器自动调优建模为协作多智能体强化学习问题。在 MARLIR 中，多个智能体可以在一个优化阶段内协作，由不同的策略处理不同类别的优化决策。该设计还可以扩展到 MLIR lowering 流水线的多个顺序阶段，使某一阶段做出的优化决策能够影响后续阶段的决策。图神经网络利用融合控制流与数据流信息对编译器 IR 进行编码，为学习系统提供结构化程序特征。训练过程中，各智能体基于其优化目标的局部表示做出决策，而集中式评论家则利用更广泛程序的信息评估它们的综合效果。所得的优化配置通过编译器现有的变换机制应用、编译并执行，测得的执行时间直接用于计算强化学习奖励。

我们在 IREE 编译器 [^9] 中针对瓦片配置自动调优验证了这一框架。当前实现考虑一个包含多个性能关键操作的单一优化阶段。收缩和卷积操作使用独立的策略，其预测的瓦片配置被组合为一个 IREE Transform 方言调优规范。这使智能体能够做出针对具体操作的决策，同时从最终编译应用的整体性能中学习。更具体地，我们做出以下贡献：

1. *面向 MLIR 编译器自动调优的协作多智能体框架*——我们将基于 MLIR 的流水线中的编译器自动调优建模为协作多智能体强化学习问题。该框架支持编译器阶段内的异构优化决策，并设计为可扩展到多级 MLIR lowering 流水线中的多个顺序优化阶段。
2. *基于图的学习与集中训练、分散决策*——我们开发了一种结合 MLIR 控制流与数据流信息的图表示，并使用共享图神经网络提取程序特征。各智能体利用局部程序信息做出优化决策，而集中式评论家利用全局程序表示，从共享的运行时奖励出发指导协作学习。
3. *性能感知的图表示*——我们开发了一种基于 GNN 的运行时代价模型，将学习到的操作级贡献与图级修正相结合。该代价模型使用实测程序运行时进行预训练，其学习得到的图编码器为强化学习策略和集中式评论家提供共享的程序表示。
4. *IREE 实现与端到端评估*——我们在 IREE 中实例化 MARLIR，用于收缩和卷积操作的瓦片配置预测。预测的配置利用 IREE 现有的 Transform 方言和 lowering 机制固化，策略则使用实测执行时间进行训练。在 AlexNet[^10]、VGG16[^11] 和 ResNet18[^12] 上，与 IREE 默认配置相比，MARLIR 在 CPU 上实现最高 $2.05\times$、在 GPU 上实现最高 $1.82\times$ 的端到端加速比。

据我们所知，这是首个将 MLIR 中的编译器自动调优建模为协作多智能体强化学习问题的工作。与 MLIR 现有使用单智能体学习优化决策的强化学习方法相比，MARLIR 使多个专用智能体能够做出局部优化决策，同时从最终可执行文件的实测性能中协作学习。一个关键的新特性是将基于图的程序表示与集中训练、分散优化决策相结合，并共享端到端运行时奖励。性能评估表明，MARLIR 取得了可观的改进，这证明了协作学习能够发现优于编译器现有启发式方法的优化配置。

![Figure 1](imgs/arxiv-2612-32670/fig01.png)

**图 1**：MLIR Lowering 流水线

## II 背景

### II-A *基于 MLIR 的机器学习编译器*

机器学习编译器将高层模型翻译为面向广泛目标体系结构的可执行代码。实现高性能需要在多个抽象层级上进行变换，涵盖从高层张量和线性代数操作，到循环变换、向量化、内存布局优化以及面向特定硬件的代码生成。这些变换的有效性同时取决于输入程序的结构和目标硬件的特性。

多级中间表示（MLIR）[^7] 提供了一种编译器基础设施，其中不同的抽象层级使用*方言*来表示。方言为特定领域或抽象层级定义操作、类型和属性，同时允许不同方言的操作共存于同一中间表示中，尽管处于不同的抽象层级。这使程序能够从高层表示逐步变换为适合目标特定代码生成的表示。

例如，如图 1 所示的 MLIR lowering 流水线包含多个阶段，每个阶段对应不同的方言层级。`linalg` 方言表示结构化的线性代数计算，如收缩与卷积。这些操作暴露出迭代结构和数据访问结构，同时保留可被分块、融合和向量化等变换利用的信息。随着编译推进，计算可以使用 `affine` 和 `scf` 等更低层级的方言表示，在其中可执行循环与控制流变换，并最终 lowering 为目标特定的表示。

这种多级表示提供了相当大的灵活性，但也引入了庞大的优化空间。一个优化决策不仅决定是否施加某种变换；许多变换还暴露出配置参数，例如瓦片大小、循环维度、向量宽度和分布策略。此外，在 lowering 过程中某一位置施加的变换会改变后续编译器阶段所观察到的 IR。因此，局部有效的决策在考虑完整程序的最终执行性能时未必最优。这促使人们研究能够推理多个异构优化决策及其综合性能影响的编译器自动调优方法。

### II-B *IREE 代码生成与调优*

中间表示执行环境（IREE）[^9] 是一个基于 MLIR 的编译器和运行时系统，用于将机器学习工作负载部署到 CPU、GPU 及其他加速器。编译期间，IREE 将程序划分为多个 *dispatch（调度单元）*。dispatch 是一块计算区域，被作为在目标设备上进行代码生成和执行的单元。它可能包含单个张量操作，或若干已被先前编译器变换融合在一起的操作。例如，一次矩阵乘法连同其周围的逐元素操作可以被表示为一个 dispatch，并编译为一个可执行单元。因此，一个输入程序可能被划分为多个 dispatch，每个 dispatch 包含不同组的计算。于是每个 dispatch 都定义了一个局部代码生成问题：IREE 必须决定其内部计算应如何针对目标硬件进行分块、分布、向量化和 lowering。一旦 dispatch 形成，每个 dispatch 内的操作便从高层张量表示逐步 lowering 到更低层的循环、向量和目标特定表示。为某个 dispatch 做出的代码生成决策会显著影响该 dispatch 的运行时，并进而共同影响整个机器学习模型的执行时间。

在 IREE 中，控制这一过程的核心机制是 *lowering 配置*，它规定了代码生成流水线如何变换一个 dispatch 内的操作。这些参数取决于被 lowering 的计算（例如收缩或卷积）以及目标硬件的属性。分块尤为重要，因为它决定了一个操作的迭代空间如何在内存与执行层次的不同层级之间分解。

对于本文考虑的 CPU 后端，IREE lowering 配置在多个层级定义分块参数，包括 `distribution`、`cache_parallel`、`cache_reduction` 和向量级分块。相应的瓦片维度取决于操作类型；例如，矩阵乘法和卷积暴露出不同的迭代空间，因而具有不同的配置空间。我们的策略所探索的单操作动作空间对于 CPU 矩阵乘法包含约 $1.96\times 10^{10}$ 个联合动作，对于 CPU 卷积包含 $4.1\times 10^{7}$ 个，而对应的 GPU 配置分别为 64,800 和 72,576 个。对于 CPU 上的 ResNet18，所有调优操作构成的联合配置空间超过 $10^{120}$ 种可能配置。

IREE 允许通过 MLIR 的 Transform 方言从外部提供这些代码生成选择。调优规范匹配目标操作并附加相应的 lowering 配置，然后由 IREE 现有的代码生成流水线应用。这为自动调优提供了自然的接口：外部优化器可以生成替代配置、编译并执行它们，并利用测得的运行时来指导搜索。我们的方法构建在这一机制之上，为现有 IREE 变换学习配置，而非引入新的编译器 pass。

### II-C *用于编译器自动调优的强化学习*

强化学习（RL）是一种学习范式：智能体（agent）与环境交互，观察当前状态，选择动作，并根据结果获得奖励。通过反复交互，智能体学习一个旨在最大化期望奖励的策略。因此，编译器自动调优可以自然地建模为一个 RL 问题。编译器中间表示提供程序状态，动作表示一个优化决策或配置，而生成后的编译程序的性能则提供奖励信号。这使得优化策略可以直接从编译器决策的实测效果中学习，而无需依赖人工标注的样本。

多智能体强化学习（MARL）将 RL 扩展到涉及多个相互交互的智能体的问题，而*集中训练、分散执行*（CTDE）是训练协作智能体的常用方法。这些概念已被应用于一系列多智能体决策问题 [^13][^14][^15]。在本工作中，我们引入这些概念作为 MLIR 编译器自动调优的协作形式化的基础，其中多个编译器优化决策根据它们对程序性能的综合影响进行联合学习。

### II-D *相关工作*

机器学习已被广泛探索用于编译器自动调优和优化启发式选择。基于学习的代价模型已被用于引导在领域特定编译器中对大型优化空间的搜索。例如，Tiramisu 使用学习得到的代价模型来预测备选调度方案的性能 [^4]，而 TVM 则应用学习得到的代价模型来引导对高效张量程序实现的搜索 [^5]。类似地，Halide 自动调度器将学习得到的性能模型与对调度决策的搜索相结合 [^6]。基于学习的方法也已被研究用于更底层的编译器 IR 中的优化决策，包括 LLVM [^2][^16]。近期工作 [^17] 针对面向 Intel GPU 的 MLIR `xpu` 方言引入了一种基于机器学习的代价模型，并提出它可作为基于 RL 的优化的奖励模型。这些方法展示了学习编译器启发式的有效性，但通常使用预测模型来引导一个独立的搜索过程，或聚焦于某个特定的优化空间。

程序表示是基于学习的编译器优化的另一个重要方面。传统方法通常依赖人工设计的程序特征，而更近期的工作则研究了能够保留编译器 IR 结构属性的表示。例如，ProGraML [^1] 使用图来表示程序，这些图捕获控制、数据与调用关系，并应用消息传递图神经网络于程序分析与优化任务。这样的图表示启发了我们对结构化 IR 信息的使用；然而，在我们的工作中，图表示被用作协作强化学习智能体的共享表示，而不是作为独立的预测模型。

强化学习也已被探索用于编译器优化。CompilerGym [^3] 提供了标准化环境，用于将 RL 及其他搜索技术应用于编译器优化问题，例如 LLVM 遍（pass）排序。PolyGym [^18] 将多面体循环变换搜索建模为马尔可夫决策过程。更近期地，MLIR RL [^8] 引入了一个用于优化 MLIR `linalg` 操作的 RL 环境，并展示了一种为 CPU 执行选择循环变换的单智能体方法。然而，该工作单独优化每个操作，而我们的方法优化包含多个操作的整个模型。这些工作确立了 RL 作为编译器优化的一种可行方法，但主要围绕单个智能体或特定优化空间来构建优化任务。

多智能体强化学习此前已在 RL4ReAl [^19] 中被应用于编译器优化，该工作使用多个协作智能体处理寄存器分配子问题，从而构建 LLVM 寄存器分配的形式化。我们的工作在范围与形式化两方面均有所不同。MARLIR 并非分解单个传统编译器优化（如寄存器分配），而是将 MLIR 编译器自动调优形式化为一个协作式多智能体问题：不同的策略做出异构的优化决策，并根据它们对编译程序执行性能的综合影响进行学习。据我们所知，这是将协作式多智能体强化学习应用于基于 MLIR 的编译器中优化配置自动调优的首次尝试。

![Figure 2](imgs/arxiv-2612-32670/fig02.png)

**图 2**：MARLIR 的通用多阶段优化架构，包含顺序优化阶段、运行时引导的奖励以及集中式评论家。

## III MARLIR

MARLIR 形式化的整体架构如下：考虑一个包含 $K$ 个优化阶段的编译器流水线，记作 $\mathrm{OPT}\text{-}L_{1},\ldots,\mathrm{OPT}\text{-}L_{K}$。在阶段 $k$，当前中间表示被转换为图表示，并使用共享图神经网络进行编码。随后，一个或多个优化策略利用该表示来预测与该阶段相关的变换或配置参数。所选择的决策被应用于编译器 IR，产生修改后的 IR，随后传递给下一阶段。图 2 展示了这一通用架构。当优化问题包含异构决策时，一个阶段可能包含多个专门的策略。这些策略朝着提升最终编译程序性能这一共同目标进行协作。由于早期阶段的优化决策可能改变后续阶段所观察到的 IR，MARLIR 保留了优化阶段之间的顺序依赖关系，而不是将每个阶段视为独立的调优问题。

在每个优化阶段，预测得到的变换被应用于当前 IR，随后对生成的程序进行编译与基准测试。测得的执行时间用于推导阶段奖励 $r_{k}$，从而直接反馈所选优化决策的效果。由于早期阶段所做的决策可能影响后续优化的有效性，阶段 $k$ 的训练信号还纳入了后续阶段获得的奖励。这通过未来感知回报 $G_{k}$ 来捕获，详见第 III-D 节。

每个优化阶段都遵循集中训练、分散执行（CTDE）结构。执行者（actor）根据各自的观测选择优化决策，而集中式评论家（critic）使用该阶段 IR 的全局表示来估计期望回报。观测回报 $G_{k}$ 与评论家价值估计之间的差值用于计算优势，以更新该阶段的策略。评论家仅在训练期间使用。推理期间的优化决策由执行者做出。随后，生成的修改后 IR 被 lowering 为下一优化阶段所需的表示。因此，$\mathrm{OPT}\text{-}L_{k}$ 的输出成为 $\mathrm{OPT}\text{-}L_{k+1}$ 的输入，使得优化决策及其影响能够在编译器流水线中传播。

图 2 中的架构呈现了 MARLIR 的通用多阶段形式化，支持在顺序编译器优化阶段内部及跨阶段进行协作优化。在当前的 IREE 实现中，我们使用单个面向瓦片配置的代码生成优化阶段来实例化该形式化。该阶段内的多个策略分别专门处理不同的操作类别，同时通过共享的基于运行时的奖励进行协作。以下各节描述图表示、强化学习形式化及其在 IREE 中的实现。

### III-A *基于图的 IR 表示*

编译器中间表示包含操作、操作数与产生值之间的结构关系，这些关系难以用扁平文本表示来捕获。因此，MARLIR 将每个优化阶段的 IR 表示为融合数据流与控制流信息的图。

令 $\mathcal{G}=(\mathcal{V},\mathcal{E})$ 表示在给定层级上由 IR 构建的图。节点集 $\mathcal{V}$ 同时包含操作节点与 SSA 值节点。操作节点表示编译器操作，而值节点表示这些操作所消费和产生的值。边集 $\mathcal{E}$ 捕获节点之间的关系，包括操作数/结果的数据依赖以及 IR 中存在的控制或结构依赖。操作数位置信息保留在数据流边上，以便区分每个输入在操作中的角色。

该图通过一个方言感知的图构建器遍历 MLIR 表示来构建。该实现支持常见 MLIR 方言，包括 `linalg`、`affine`、`scf`、`arith`、`tensor` 和 `memref`，并可通过访问器（visitor）扩展以支持下游编译器方言。对于 IREE 实现，还额外提供了对 IREE 特有操作的支持。所得的融合图提供了一种可跨不同优化阶段和方言使用的通用表示。

**图 3**：`linalg` 方言中的 MatMul Dispatch（调度单元）

```text
func.func @matmul_dispatch(
  %arg0: tensor<4x8xf32>,
  %arg1: tensor<8x4xf32>) -> tensor<4x4xf32> {
  %cst = arith.constant dense<0.0> : tensor<4x4xf32>
  %0 = linalg.matmul
  ins(%arg0,%arg1:tensor<4x8xf32>,tensor<8x4xf32>)
  outs(%cst : tensor<4x4xf32>)-> tensor<4x4xf32>
  func.return %0 : tensor<4x4xf32> }
```

![Figure 4](imgs/arxiv-2612-32670/fig04.png)

**图 4**：`linalg.matmul` 示例的控制流与数据流融合图

图 3 展示了一个简单的 `linalg.matmul` 示例，而图 4 展示了其对应的图表示。操作节点与 SSA 值节点被分别表示，同时有向边保留操作与其操作数和结果之间的关系。该表示使学习模型能够同时推理操作的计算结构及其周围的程序上下文。

随后，该图被转换为数值化的节点特征与边特征。操作与类型信息使用 `all-MiniLM-L6-v2` [^20][^21] 模型进行编码，而张量形状信息则通过一个可学习的形状编码器纳入。这些特征构成了共享图神经网络的输入。

### III-B *性能感知图编码器*

数值图表示由共享图神经网络（GNN）处理，以获得编译器 IR 的学习嵌入。通过在图上进行消息传递，GNN 捕获来自各个操作及其数据流与控制流关系的结构信息与上下文信息。所得的学习表示随后由强化学习策略用于做出优化决策。

我们没有仅通过强化学习目标从头训练图编码器，而是先将其预训练为运行时预测模型。图编码器使用监督回归进行优化，使其学习到的表示能够捕获与性能相关的 IR 结构属性。预训练之后，学习到的 GNN 参数被复用为强化学习策略与评论家的共享特征编码器。

![Figure 5](imgs/arxiv-2612-32670/fig05.png)

**图 5**：MARLIR 概览：(a) CTDE 强化学习框架与 (b) 代价模型。

如前所述，$\mathcal{G}=(\mathcal{V},\mathcal{E})$ 表示当前 IR 的融合控制流与数据流图表示。每个节点 $v\in\mathcal{V}$ 携带一个文本描述符 $t_{v}$ 和一个形状描述符 $s_{v}$，而每条边 $e\in\mathcal{E}$ 携带一个文本描述符 $t_{e}$。文本描述符使用 sentence-transformer 模型转换为数值表示；张量形状信息则通过一个可学习的节点形状编码器 $f_{\mathrm{nse}}$ 单独编码。边描述符使用相同的 transformer 模型编码，但由于边不携带形状信息，其表示会被填充一个零向量 $\mathbf{0}\in\mathbb{R}^{d_{s}}$，以匹配节点特征的维度：

$$
h_{v}=f_{\mathrm{tf}}(t_{v})\|f_{\mathrm{nse}}(s_{v}),\ \forall v\in\mathcal{V};\quad h_{e}=f_{\mathrm{tf}}(t_{e})\|\mathbf{0},\ \forall e\in\mathcal{E}
\tag{1}
$$

其中 $\|$ 表示向量拼接。编码后的节点特征和边特征随后由消息传递图卷积神经网络 $f_{\mathrm{GCNN}}$ 处理。这使得信息能够沿着图中表示的控制流关系和数据流关系传播：

$$
\left\{\hat{h}_{v}\right\}_{v\in\mathcal{V}}=f_{\mathrm{GCNN}}\!\left(\left\{h_{v}\right\}_{v\in\mathcal{V}},\left\{h_{e}\right\}_{e\in\mathcal{E}}\right),
\tag{2}
$$

其中 $\hat{h}_{v}\in\mathbb{R}^{128}$ 表示节点 $v$ 的上下文化嵌入。图编码器首先使用来自 `linalg` 操作、整个模型的 `linalg` IR 以及 `IREE-dispatches` 的样本训练为运行时代价模型，如第 III-C 节所讨论。所得的模型表示了 `linalg` 级 IR 与 IREE dispatch 级 IR 的结构。学习到的编码器随后被复用为强化学习策略与评论家的共享特征提取器。图 5 展示了 MARLIR 应用于 IREE 瓦片预测时的整体组件。如第 III-B 节所述，代价模型在 RL 训练之前进行预训练。共享编码器在 RL 训练期间被冻结：其权重仅在代价模型预训练期间学习，RL 梯度不会传播到它。

运行时预测模型使用两条互补的预测路径在节点嵌入上进行操作。在第一条路径中，两个 MLP 头将每个节点映射为标量。

$$
\hat{c}_{v}=f_{\mathrm{cost}}(\hat{h}_{v}),\qquad g_{v}=\sigma\!\left(f_{\mathrm{gate}}(\hat{h}_{v})\right)\in(0,1),\kern 5.0pt\forall\,v\in\mathcal{V},
\tag{3}
$$

其中 $\hat{c}_{v}$ 被解释为操作 $v$ 以毫秒为单位的 $\log_{10}$ 运行时，$g_{v}$ 被解释为该节点的贡献程度。只有由图构建器生成的控制流节点 $\mathcal{V}^{\mathrm{CF}}\subseteq\mathcal{V}$ 携带运行时；其余节点表示值、类型和属性。操作路径将门控后的逐节点运行时估计求和，而第二条路径应用全局均值池化以及一个 `global_head` 网络 $f_{\mathrm{global}}$ 来捕获图级信息：

$$
C_{\mathrm{op}}=\log_{10}\!\Big(\sum_{v\in\mathcal{V}^{\mathrm{CF}}}g_{v}\,10^{\,\hat{c}_{v}}\Big),C_{\mathrm{global}}=f_{\mathrm{global}}\Big(\frac{1}{|\mathcal{V}|}\sum_{v\in\mathcal{V}}\hat{h}_{v}\Big).
\tag{4}
$$

预测运行时结合了两条路径，$\hat{C}=C_{\mathrm{op}}+C_{\mathrm{global}}$。在时间域中，这是乘积而非求和，

$$
\hat{T}(\mathcal{G})=10^{\hat{C}}=\rho(\mathcal{G})\sum_{v\in\mathcal{V}^{\mathrm{CF}}}g_{v}\,10^{\,\hat{c}_{v}},\qquad\rho(\mathcal{G})=10^{\,C_{\mathrm{global}}},
\tag{5}
$$

因此全局头以乘法方式起作用，捕获无法归因于任何单个操作的效应，例如启动开销和缓存状态。此处 $\hat{T}(\mathcal{G})$ 是以毫秒为单位的预测运行时。用与各个单独操作相关联的学习贡献来表达整个 IR 的运行时，意味着模型不必将整个 IR 的代价学习为单一的整体函数。相反，它将预测分解为更小的操作级贡献，同时保留图级修正以应对依赖于整个 IR 的效应。这种分解有助于模型学习跨不同程序可复用的性能特征，从而提升对未见 IR 的泛化能力。

令 $T(\mathcal{G})>0$ 为测得的运行时中位数（单位毫秒）。回归目标为 $\tau(\mathcal{G})=\log_{10}T(\mathcal{G})$，模型在批 $\mathcal{B}$ 上以对数空间中的平均绝对误差进行训练：

$$
\mathcal{L}_{\mathrm{cost}}=\frac{1}{|\mathcal{B}|}\sum_{\mathcal{G}\in\mathcal{B}}\big|\hat{C}(\mathcal{G})-\tau(\mathcal{G})\big|=\frac{1}{|\mathcal{B}|}\sum_{\mathcal{G}\in\mathcal{B}}\Big|\log_{10}\tfrac{\hat{T}(\mathcal{G})}{T(\mathcal{G})}\Big|
\tag{6}
$$

运行时预测模型用于获得性能感知图编码器。其预测运行时并不作为强化学习奖励。在 RL 训练期间，智能体生成的优化决策被应用于编译器 IR，所得程序被编译并执行。随后使用测得的执行时间来推导奖励。因此，代价模型的预训练提供了执行者（actor）与评论家（critic）所使用的学习表示，而强化学习策略仍由实测的程序性能引导。

### III-C *代价模型预训练数据集*

为了预训练性能感知图编码器，我们构建了一个包含 MLIR 图与实测执行运行时配对的数据集。令 $\mathcal{D}_{\mathrm{cost}}=\mathcal{D}_{\mathrm{op}}\cup\mathcal{D}_{\mathrm{disp}}\cup\mathcal{D}_{\mathrm{model}},$ 其中 $\mathcal{D}_{\mathrm{op}}$、$\mathcal{D}_{\mathrm{disp}}$ 和 $\mathcal{D}_{\mathrm{model}}$ 分别包含操作级、IREE dispatch 级和整个模型级的样本。每个样本表示为一对 $\left(\mathcal{G}_i,T_{i}\right)\in\mathcal{D}_{\mathrm{cost}},$ 其中 $\mathcal{G}_i$ 是第 III-A 节所述的融合控制流与数据流图，$T_{i}>0$ 是对应的实测执行运行时。如之前所定义，代价模型训练中使用的回归目标为 $\tau_{i}=\log_{10}T_{i}$。

数据集中使用的所有运行时测量均在一台双路 Intel Xeon Gold 6530 系统上采集（2 $\times$ 32 核，320 MiB L3 缓存，四个 NUMA 节点）。

#### III-C1 模型语料库

整个模型语料库包含来自三个来源的 754 个模型：227 个来自 `torchvision`，408 个来自 `timm`，119 个来自 HuggingFace `Transformers` [^22]。为使编码器接触不同的计算形状，视觉模型在批大小 1、4 和 16 下评估；文本模型在批大小 1 和 4、序列长度 64 到 512 下评估；语音模型使用 1 s 和 2 s 的音频输入。

#### III-C2 MLIR 生成

每个模型都使用 `torch.export` 捕获，使用 `torch_xla` 2.8 转换为 StableHLO，并通过 IREE 的 StableHLO 输入流水线 lowering（降级）到 `linalg` 方言。合成操作样本遵循相同的 lowering 路径，从而在操作级、dispatch 级和模型级样本之间提供一致的 IR 表示。

完整数据集包含 100,796 个样本：47,889 个操作级图、52,153 个 IREE dispatch 图和 754 个整个模型图。如表 1 所示，样本被划分为训练集、验证集和测试集。

**表 1**：代价模型数据集的训练、验证与测试划分。

| **划分** | **操作** | **Dispatch** | **模型** | **合计** |
| --- | --- | --- | --- | --- |
| 训练 | 32,952 | 36,969 | 370 | 70,291 |
| 验证 | 6,680 | 8,451 | 196 | 15,327 |
| 测试 | 8,257 | 6,733 | 188 | 15,178 |
| 合计 | 47,889 | 52,153 | 754 | 100,796 |

表 2 报告了代价模型在三个划分上的准确率。测试集在每个层级上都与训练集和验证集不相交：没有任何测试模型、linalg 操作或 IREE dispatch 出现在另外两个划分中的任何一个。在测试集上，模型在 `linalg` 操作上达到 15.9% 的 MAPE，在 IREE dispatch 上达到 32.5%，在整个模型上达到 39.9%，分别有 97.1%、85.1% 和 78.7% 的预测落在实测运行时的 $2\times$ 范围之内。

绝对准确率随着粒度变粗而下降，这符合预期：整个模型的运行时会累积没有任何单个 dispatch 图能够暴露的调度效应与内存系统效应，并且只有 188 个整个模型样本可用于评估。尽管如此，预测运行时与实测运行时之间的相关性在每个层级上仍然很高（测试集上 $\rho\geq 0.96$），且每个层级的中位绝对百分比误差都显著低于均值，这表明误差集中在少数尾部样本上，而非分散在整个分布中。因此，我们并不声称这是一个具有竞争力的独立运行时预测器。代价模型服务于更窄的目的：它提供训练共享图编码器所需的辅助回归信号（第 III-E 节）；对于这一目的，编码器必须能正确地排序 IR 变体，而不是精确预测其运行时。在未见过的操作和 dispatch 上观察到的泛化能力足以胜任该角色。

**表 2**：按粒度划分的代价模型准确率。$|\Delta\log|$：平均绝对 $\log_{10}$ 误差；MdAPE/MAPE：中位/平均绝对百分比误差；${\leq}2\times$：落在 $2\times$ 范围内的预测比例；$\rho$：Spearman 相关系数。

| 划分 | 层级 | $n$ | $\lvert\Delta\log\rvert\!\downarrow$ | MdAPE %$\downarrow$ | MAPE %$\downarrow$ | ${\leq}2\times$ %$\uparrow$ | $\rho\uparrow$ |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 训练 | 操作 | 32,952 | 0.073 | 8.8 | 14.9 | 97.0 | 0.991 |
| 训练 | Dispatch | 36,969 | 0.101 | 14.1 | 21.0 | 95.9 | 0.992 |
| 训练 | 模型 | 370 | 0.068 | 11.4 | 15.9 | 98.6 | 0.995 |
| 训练 | 全部 | 70,291 | 0.088 | 12.3 | 18.1 | 96.4 | 0.993 |
| 验证 | 操作 | 6,680 | 0.097 | 12.9 | 20.6 | 94.7 | 0.986 |
| 验证 | Dispatch | 8,451 | 0.137 | 19.0 | 28.7 | 89.6 | 0.988 |
| 验证 | 模型 | 196 | 0.128 | 23.1 | 29.4 | 95.9 | 0.983 |
| 验证 | 全部 | 15,327 | 0.120 | 16.6 | 25.2 | 91.9 | 0.987 |
| 测试 | 操作 | 8,257 | 0.074 | 9.4 | 15.9 | 97.1 | 0.990 |
| 测试 | Dispatch | 6,733 | 0.161 | 24.5 | 32.5 | 85.1 | 0.987 |
| 测试 | 模型 | 188 | 0.180 | 32.1 | 39.9 | 78.7 | 0.960 |
| 测试 | 全部 | 15,178 | 0.114 | 14.6 | 23.6 | 91.5 | 0.989 |

### III-D *顺序多智能体 RL*

在图 2 所示的通用多阶段形式中，优化智能体组可以分配给 MLIR lowering 流水线的相继阶段，从而使较早阶段的优化决策能够影响后续阶段。由于较早优化层级的决策会直接影响后续层级所见的 IR，来自层级 $k$ 的修改后 IR 会作为输入传递给层级 $k{+}1$。为了捕获这种跨层级依赖并鼓励智能体做出不仅对局部有益、也有益于下游层级的决策，我们在公式 (7) 中引入了面向未来的折扣回报。

对于具有 $K$ 个顺序阶段的编译器流水线，令 $r_{k}$ 表示阶段 $k$ 的奖励。面向未来的折扣回报为：

$$
G_{k}=\sum_{j=k}^{K}\gamma^{\,j-k}\,r_{j}
\tag{7}
$$

跨越全部 $K$ 个流水线层级聚合的总损失为：

$$
L_{\mathrm{MARLIR}}=\sum_{k=1}^{K}\Bigl(L_{k}^{\mathrm{policy}}+C_{v}\,L_{k}^{\mathrm{value}}-C_{e}\,H_{k}\Bigr),
\tag{8}
$$

其中 $L_{k}^{\mathrm{policy}}$ 是阶段 $k$ 的裁剪代理目标，$L_{k}^{\mathrm{value}}$ 是对应的评论家损失，$H_{k}=\mathcal{H}\!\left(\pi_{\theta_{k}}(\cdot\mid x_{k})\right)$ 是用于鼓励探索的策略熵。$C_{v}$ 与 $C_{e}$ 分别表示价值损失系数和熵系数。策略网络和价值网络通过最小化 $L_{\mathrm{MARLIR}}$ 进行训练。

### III-E *集中训练、分散执行*

根据某阶段的优化策略，该阶段可以只有一个智能体，也可以有多个智能体。我们在 IREE 编译器流水线上演示了我们的设计。本工作探索一个优化阶段：逐操作的瓦片配置预测。如图 5 所示，IR 的操作级特征由共享编码器提取，随后由各自独立的策略预测收缩（contraction）与卷积操作的瓦片配置。在瓦片预测方面，我们遵循集中训练、分散执行（CTDE）策略 [^24] 下的 MAPPO 形式 [^23]：参数共享的执行者（actor）基于局部观测行动，而覆盖整个程序的集中式评论家（critic）为共享奖励提供基线。

#### III-E1 IREE 瓦片预测问题的定义

在优化阶段 $k$，令 $\mathcal{N}_{k}=\{1,\ldots,N_{k}\}$ 表示可优化操作实例的集合。每个操作 $i\in\mathcal{N}_{k}$ 根据其操作类别被赋予角色 $\psi(i)\in\Psi$，在当前 IREE 实现中 $\Psi=\{\texttt{contraction},\texttt{convolution}\}$。被赋予同一角色的智能体共享策略参数 $\eta_{\psi}$。因此，所学习策略的数量由操作类别的数量 $|\Psi|$ 决定，而非由操作实例的数量 $N_{k}$ 决定。

#### III-E2 观测不对称性

令 $\mathcal{G}=(\mathcal{V},\mathcal{E})$ 为该层级 IR 的融合控制流与数据流图（fused CF and DF graph），$\mathcal{G}^{i}=(\mathcal{V}^{i},\mathcal{E}^{i})$ 为其 dispatch 所在图中 $v_{i}$ 的 2 跳邻域。共享编码器 $g_{\theta}$ 产生节点嵌入 $H=g_{\theta}(\mathcal{G})\in\mathbb{R}^{|\mathcal{V}|\times d}$，其中 $d=128$。训练是集中的而执行是分散的，这是因为评论家与执行者汇聚了 $H$ 的不同视图：

$$
s=\frac{1}{|\mathcal{V}|}\sum_{v\in\mathcal{V}}\hat{h}_{v},\qquad o^{i}=\frac{1}{|\mathcal{V}^{i}|}\sum_{v\in\mathcal{V}^{i}}\hat{h}_{v}\,\Big\|\,\hat{h}_{v_{i}}.
\tag{9}
$$

其中 $\|$ 表示拼接。集中状态 $s$ 仅在训练期间供评论家使用。在推理时，每个智能体仅凭 $o^{i}$ 为其 dispatch 预测瓦片。

#### III-E3 奖励

联合动作被具体化为一个 Transform 方言调优规范 $\mathcal{T}=\Phi(\{(i,a^{i})\}_{i\in\mathcal{N}})$，模型据此编译并进行基准测试，以获得其运行时 $c$。层级奖励是相对于使用 IREE 默认配置编译的模型的运行时 $c^{0}$ 的裁剪对数加速比，$r=\max(\ln(c^{0}/c),\,r_{\min})$，其中 $r_{\min}=-3$；若 $\mathcal{T}$ 无效，则 $r=r_{\min}$。若编译失败、编译器无法加载 $\mathcal{T}$ 并静默回退到其默认配置、模型运行失败，或其输出与默认配置输出的偏差超出 $10^{-3}$ 的相对与绝对容差，则规范 $\mathcal{T}$ 无效。阶段回报 $G_{k}$ 由阶段奖励序列使用公式 (7) 计算。在当前的单阶段 IREE 实现中，$K=1$，因此 $G_{1}=r_{1}$。

#### III-E4 集中式评论家与共享优势

单个评论家 $V_{\omega}$ 在每个回合中基于集中状态评估一次，产生一个优势并广播给每个智能体：

$$
A=G-V_{\omega}(s),\qquad A^{i}=A\quad\forall\,i\in\mathcal{N}.
\tag{10}
$$

公式 (10) 是核心设计选择。运行时仅针对*完全具体化*的规范进行观测：编译器发出一个覆盖所有 dispatch 的 `transform-config` IR，而非逐 dispatch 的奖励，并以测得的整个模型运行时作为奖励。进一步的逐 dispatch 奖励将在 IV-D 中研究。集中式评论家提供了唯一可用的基线，而信用则通过策略梯度隐式地分配给各个 dispatch，而非通过单独测量。优势在更新批次上标准化为 $\tilde{A}=(A-\mu_{A})/(\sigma_{A}+\varepsilon)$。

#### III-E5 优化目标

我们使用 PPO [^25] 训练策略。对于角色 $\psi$ 的智能体 $i$，重要性比率在其策略的 $J_{\psi}$ 个类别头上分解为

$$
\varrho^{i}=\frac{\pi_{\eta_{\psi}}(a^{i}\mid o^{i})}{\pi_{\eta_{\psi}^{\mathrm{old}}}(a^{i}\mid o^{i})}=\prod_{j=1}^{J_{\psi}}\frac{\pi^{(j)}_{\eta_{\psi}}(a^{i,(j)}\mid o^{i})}{\pi^{(j)}_{\eta_{\psi}^{\mathrm{old}}}(a^{i,(j)}\mid o^{i})}.
\tag{11}
$$

瓦片阶段的策略项、价值项与熵项分别为

$$
\begin{split}L^{\mathrm{policy}}&=-\sum_{\psi\in\Psi}\mathbb{E}_{i\in\mathcal{N}^{\psi}}\big[\min\big(\varrho^{i}\tilde{A},\,\mathrm{clip}(\varrho^{i},1-\epsilon,1+\epsilon)\,\tilde{A}\big)\big],\\
L^{\mathrm{value}}&=\mathbb{E}\big[(V_{\omega}(s)-G)^{2}\big],\qquad H=\sum_{\psi\in\Psi}\mathbb{E}\big[\mathcal{H}[\pi_{\eta_{\psi}}]\big],\end{split}\vskip-5.69046pt
\tag{12}
$$

其中 $L^{\mathrm{value}}$ 训练集中式评论家。在单阶段（$K{=}1$）下，公式 (8) 的目标简化为

$$
L_{\mathrm{MARLIR}}=\underbrace{L^{\mathrm{policy}}-C_{e}\,H}_{\phi,\ \eta_{\psi}}\;+\;\underbrace{C_{v}\,L^{\mathrm{value}}}_{\omega}.
\tag{13}
$$

因此，公式 (13) 是公式 (8) 在单层级上的实例。其两项不共享参数，并分别以独立的学习率在各自的反向传播中优化。执行者与评论家都在停止梯度下使用池化后的嵌入，因此预训练的图编码器 $g_{\theta}$ 不从任一项中接收梯度。停止梯度与独立更新共同避免高方差策略梯度使评论家与编码器失稳。

## IV 评估

我们在 CPU 与 GPU 目标上评估 MARLIR：首先使用单个矩阵乘法核，在受控环境中研究学习行为；然后使用完整的 DNN 模型评估端到端优化。我们进一步分析了为各个操作选择的配置，并将所提出的共享端到端奖励与逐 dispatch 奖励形式进行比较。除另有说明外，加速比均相对于 IREE 默认优化启发式生成的配置进行度量，定义为 $S=T_{\mathrm{IREE}}/T_{\mathrm{MARLIR}}$，其中 $T_{\mathrm{IREE}}$ 与 $T_{\mathrm{MARLIR}}$ 分别表示使用 IREE 默认配置与 MARLIR 生成配置测得的执行时间。因此，$S>1$ 表示相对于 IREE 的改进。表 3 总结了评估平台。

#### IV-1 训练设置

策略网络与评论家网络使用 PPO [^25] 训练，采用 Adam[^26] 优化器，学习率为 $10^{-4}$。我们每次 PPO 更新收集 16 个回合，并运行 4 个更新周期，评论家的小批量大小为 4 个回合，策略的小批量大小为 4 个逐操作决策，裁剪范围为 $\epsilon=0.2$，熵系数为 $10^{-3}$，梯度范数裁剪阈值为 0.5。我们在 matmul 核上训练 2000 个回合，在 DNN 模型上训练 4000 个回合。

#### IV-2 基准测试设置

所有运行时均使用 IREE 的 `iree-benchmark-module` 工具测量三次，并报告最小值。IREE 基线与 MARLIR 生成的配置采用相同的编译与基准测试流程。对于 matmul 核，每 100 个回合保存一次策略检查点；对于 DNN 模型，每 200 个回合保存一次。随后我们使用每个检查点运行推理并记录最小运行时，这些结果在收敛后报告，大多数情况下是最终检查点。

**表 3**：系统规格。

| **组件** | **CPU** | **GPU** |
| --- | --- | --- |
| 处理器 | 2$\times$ AMD EPYC 9334 | NVIDIA H100 |
|  | @ 3.91 GHz（最大） | PCIe, 80 GB |
| 架构 | x86-64 | Hopper |
| 计算 | 2$\times$32 核，128 线程 | 1$\times$ H100 GPU |
| 内存 | 64 MiB L2, 256 MiB L3 | 80 GB 设备内存 |
| 软件 | IREE `d37fa5a[^fn1]`, LLVM 24.0.0 | CUDA 12.5 |

![Figure 6](imgs/arxiv-2612-32670/fig06.png)

**图 6**：相对于 IREE 默认配置的加速比

### IV-A *矩阵乘法核*

图 6(a) 展示了在 CPU 上八个矩阵乘法核在训练期间相对于 IREE 默认配置的加速比。在初始回合中，策略探索广泛的瓦片配置范围，其中许多配置的表现不如 IREE 基线。随着训练推进，高奖励配置被更频繁地选择，测得的性能随之提升。所有八个核在大约前 500–1000 个回合内均超过 $1\times$ IREE 基线，随后趋近相对稳定的性能区间。对于 $256{\times}1536{\times}1000$ 核，在 2000 回合训练预算接近结束时性能仍在提升，表明额外训练可能带来进一步提升。

图 6(b) 比较了每个核观测到的最佳检查点与相应的 IREE 默认配置。在 CPU 上，MARLIR 实现了 $1.20\times$ 至 $2.80\times$ 的加速比；在 GPU 上，观测到的加速比为 $1.30\times$ 至 $3.47\times$。最大的 CPU 提升 $2.80\times$ 出现在 $256{\times}1536{\times}4096$ 上，这是归约维度最长的核。GPU 上的提升总体上随核增大而增加：三个最小的核达到 $1.30\times$–$1.52\times$，而较大的核（从 $256{\times}1408{\times}1000$ 开始）达到 $2.30\times$–$3.47\times$。

这些结果表明，在不同维度的矩阵乘法问题以及两种目标架构上，RL 策略能够发现大幅优于 IREE 默认配置的瓦片配置。

### IV-B *DNN 模型*

接下来我们评估优化是否能联合应用于构成完整 DNN 模型的多个 dispatch。图 6(c) 展示了 AlexNet、VGG16 与 ResNet18 在 CPU 和 GPU 上训练期间相对于 IREE 的端到端加速比。

与单个矩阵乘法核一样，早期回合中包含表现低于 IREE 基线的配置，因为策略正在探索动作空间。随后性能随训练而提升。在 CPU 上，AlexNet 与 VGG16 曲线分别在大约 2500 与 3000 个回合后基本稳定。ResNet18 在 4000 回合训练预算接近结束时仍在继续提升。在 GPU 上，三个模型的性能均在大约 2500 个回合内基本稳定。图 6(d) 总结了所选检查点的性能。在 CPU 上，MARLIR 对 AlexNet、VGG16 与 ResNet18 分别实现了 $1.70\times$、$2.05\times$ 与 $1.83\times$ 的加速比。在 GPU 上，相应的加速比为 $1.82\times$、$1.67\times$ 与 $1.30\times$。

与单核实验不同，这些测量捕捉了在完整模型内为多个 dispatch 所选配置的综合效果。因此，结果表明 MARLIR 能够联合优化多个操作实例，并获得相对于 IREE 默认启发式所生成配置的端到端改进。

### IV-C *逐 dispatch 分析*

为了理解这些收益从何而来，我们考察 MARLIR 为 ResNet18 在 CPU 上各个单独 dispatch 所预测的配置。表 4 报告了预测的瓦片配置，以及在隔离基准测试中各 dispatch 相对于其 IREE 默认配置的加速比。

预测的配置随每个操作的形状而变化。如表 4 所示，策略学习到了一种形状感知的瓦片策略：空间范围较大的早期层被切分为小的空间块，而空间位置较少、通道数较多的更深层则在每个工作组中保留整个空间平面，并沿输出通道并行化。输出通道瓦片始终与 SIMD 宽度保持一致。每一组形状相同的 dispatch（3/4/6、10–12、16–18 和 22–24）都得到单一且相同的配置。这表明预测的配置由操作的特征决定，而非由其在程序中的位置决定。

这些针对具体操作的配置使大多数卷积获得了 $1.27\times$ 至 $1.52\times$ 的加速。dispatch-1 中的第一个卷积提升了 $1.18\times$。在四个 stride-2 卷积中有两个（dispatch 8 和 20，分别为 $1.03\times$ 和 $1.00\times$）收益可忽略，最后一个全连接 matmul（dispatch 27，$1.01\times$）也是如此，这表明没有改进，且变化主要源于运行时噪声，因此仍有改进空间。总体而言，调优后的 dispatch 按调用次数加权的运行时提升了 $1.33\times$。若计入未经调优的 dispatch（如转置、拷贝以及逐元素和归约操作，MARLIR 不修改它们），dispatch 总运行时提升了 $1.21\times$。在隔离基准测试中，各 dispatch 之和提升了 $1.21\times$，而同一检查点的端到端加速比为 $1.83\times$。这一差异可能源于隔离的 dispatch 基准测试无法捕捉仅在完整模型运行时才会出现的效应，例如连续 dispatch 之间的缓存复用、工作组调度和同步开销。

由于策略是将操作特征映射到配置，而不是为特定程序中的每个位置记住一个配置，因此这些结果表明单个策略可以泛化到其训练模型之外。这样的策略将无需为每个模型单独训练一个策略。开发模型无关的策略是未来工作的一个方向。

**表 4**：预测的 ResNet18 CPU dispatch 瓦片（ep4000，即第 4000 回合，批大小 2）。形状：$H^{2}{\times}C$（输出），$K^{2}{\times}C_{in}$（卷积核）；<sup>†</sup> 表示 stride-2 卷积。

| **编号** | **输出 / 卷积核** | **预测瓦片** |  |  | **加速比** |
| --- | --- | --- | --- | --- | --- |
|  |  | 分布 | 向量并行 | 向量归约 |  |
| 1 | $112^{2}{\times}64$ / $7^{2}{\times}3^{\dagger}$ | [64,4,8,16] | [1,1,8,64] | [1,32,16] | 1.18$\times$ |
| 3, 4, 6 | $56^{2}{\times}64$ / $3^{2}{\times}64$ | [64,2,8,16] | [1,1,8,64] | [1,32,4] | 1.38–1.47$\times$ |
| 8 | $28^{2}{\times}128$ / $3^{2}{\times}64^{\dagger}$ | [1,4,128,16] | [1,1,0,8] | [1,1,16] | 1.03$\times$ |
| 10–12 | $28^{2}{\times}128$ / $3^{2}{\times}128$ | [4,1,128,16] | [1,1,0,32] | [1,1,8] | 1.34–1.52$\times$ |
| 14 | $14^{2}{\times}256$ / $3^{2}{\times}128^{\dagger}$ | [4,1,32,16] | [1,1,0,32] | [1,1,16] | 1.46$\times$ |
| 16–18 | $14^{2}{\times}256$ / $3^{2}{\times}256$ | [1,32,32,16] | [1,1,0,32] | [1,1,16] | 1.27–1.47$\times$ |
| 20 | $7^{2}{\times}512$ / $3^{2}{\times}256^{\dagger}$ | [0,32,256,16] | [1,1,0,64] | [1,1,4] | 1.00$\times$ |
| 22–24 | $7^{2}{\times}512$ / $3^{2}{\times}512$ | [0,0,256,16] | [1,1,0,64] | [1,32,4] | 1.26–1.48$\times$ |
| 27（矩阵乘法） | $1000$ / $K{=}512$ | [32,4] | [1,8] | [8] | 1.01$\times$ |
| 调优后的 dispatch（按调用次数加权总计） |  |  |  |  | 1.33$\times$ |
| 所有 dispatch（含未调优） |  |  |  |  | 1.21$\times$ |

### IV-D *消融：逐 dispatch 奖励*

所提出的 CTDE 形式使用由完整模型端到端运行时导出的共享奖励。为了考察这种奖励形式的效果，我们将其与另一种方案进行比较，后者中每个被调优的 dispatch 获得由其自身隔离运行时导出的奖励。每个 dispatch $m$ 都在隔离环境中进行基准测试，每个智能体 $i$ 都以其自身 dispatch $m(i)$ 相对于 IREE 默认配置的裁剪对数加速比作为奖励：$r^{i}=\max(\ln(c^{0}_{m(i)}/c_{m(i)}),\,r_{\min}),$，其中 $c^{0}_{m}$ 和 $c_{m}$ 分别是 dispatch $m$ 在默认配置和预测配置下的运行时。由于每个智能体现在都获得各自的奖励，集中式评论家 $V_{\omega}(s)$ 被替换为由局部观测估计每个操作价值的评论家 $V_{\omega}(o^{i})$，而公式 (10) 中的共享优势则变为逐操作的优势，$A^{i}=r^{i}-V_{\omega}(o^{i})$。

图 6(e) 展示了 ResNet18 在 CPU 上由此得到的训练行为。与 CTDE 形式相比，采用逐 dispatch 奖励的智能体在更少的回合内收敛，因为每个智能体获得的是针对其自身动作的直接信用信号，而非共享的、噪声更大的模型级信号。逐 dispatch 奖励在 ResNet18 上也取得了相对于 IREE 基线更高的最终加速比（$2.03\times$，而 CTDE 为 $1.83\times$），进一步提升了 $10.9\%$。然而，这带来了显著更高的调优成本。在 CPU 目标上，逐 dispatch 形式需要 33.13 小时的训练，而 CTDE 仅需 7.44 小时。因此，CTDE 将训练时间减少了 $77.5\%$，同时仍实现了相对于 IREE 可观的 $1.83\times$ 加速。这一权衡的出现是因为逐 dispatch 形式需要对单个 dispatch 进行单独的编译和基准测试，而 CTDE 使用单次端到端基准测试来评估联合配置。结果表明，CTDE 提供了一种计算效率更高的调优策略，尽管在本实验中最终加速比较低。如果未来能够使用预训练的代价模型来估计 dispatch 奖励，从而避免逐个编译和基准测试每个 dispatch，那么逐 dispatch 方法可能会变得更加实用和具有吸引力。

## V 结论

本文提出了 MARLIR，一个用于基于 MLIR 的编译器优化的协作式 MARL 框架，并在 IREE 编译流水线中的瓦片配置预测任务上进行了评估。MARLIR 将 MLIR 的基于图的表示与一个使用运行时代价模型预训练的性能感知编码器相结合。对于矩阵乘法内核，MARLIR 在 CPU 上实现了相对于 IREE 默认启发式 $1.20\times$–$2.80\times$ 的加速，在 GPU 上实现了 $1.30\times$–$3.47\times$ 的加速。对于所评估的 DNN 模型，它在 CPU 上实现了 $1.70\times$–$2.05\times$ 的端到端加速，在 GPU 上实现了 $1.30\times$–$1.82\times$ 的端到端加速。与先前专注于调优单个操作的工作不同，MARLIR 端到端地优化完整模型，能够在由此产生的大配置空间中搜索，并在相对较少的回合内找到高性能配置。我们还为协作式多阶段 RL 引入了一种奖励形式，并计划在未来工作中对其进行评估。该框架被实现为一个可复用的库，用于为 MLIR 编译器开发基于 RL 的自动调优器，完整实现计划开源发布。

在这项工作中，我们在单个优化阶段上评估了 MARLIR。未来工作将把该框架扩展到 IREE 优化流水线的更多阶段，从而使多阶段形式能够在编译器的不同层次上得到评估。此外，第 IV-C 节的逐操作分析表明，学习到的策略会根据操作特征选择不同的瓦片配置。基于这一观察，我们将研究能够将优化决策迁移到未见过的 DNN 模型的模型无关策略。最后，我们将扩展当前的代价模型（第 III-B 节），以捕捉瓦片配置对性能的影响，并研究将其用作代理奖励，从而减少对昂贵且嘈杂的运行时测量的依赖。

## 参考文献

[^1]: **[1]** C. Cummins, Z. V. Fisches, T. Ben-Nun, T. Hoefler, M. O’Boyle, and H. Leather, “PROGRAML: A graph-based program representation for data flow analysis and compiler optimizations,” in Proceedings of the 38th International Conference on Machine Learning (ICML). PMLR, 2021.

[^2]: **[2]** C. Cummins, V. Seeker, D. Grubisic, M. Elhoushi, Y. Liang, B. Roziere, J. Gehring, F. Gloeckle, K. Hazelwood, G. Synnaeve, and H. Leather, “Large language models for compiler optimization,” in arXiv preprint arXiv:2309.07062, 2023.

[^3]: **[3]** C. Cummins, B. Wasti, J. Guo, B. Cui, J. Ansel, S. Gomez, S. Jain, J. Liu, O. Teytaud, B. Steiner, Y. Tian, and H. Leather, “CompilerGym: Robust, performant compiler optimization environments for ai research,” in Proceedings of the 2022 IEEE/ACM International Symposium on Code Generation and Optimization (CGO ’22). IEEE, 2022, pp. 92–105.

[^4]: **[4]** R. Baghdadi, M. Merouani, M.-H. Leghettas, K. Abdous, T. Arbaoui, K. Benatchba, and S. Amarasinghe, “A deep learning based cost model for automatic code optimization,” in Proceedings of the Machine Learning for Systems (MLSys). MLSys, 2021.

[^5]: **[5]** T. Chen, T. Moreau, Z. Jiang, H. Shen, E. Q. Yan, L. Wang, Y. Hu, L. Ceze, C. Guestrin, and A. Krishnamurthy, “TVM: End-to-end optimization stack for deep learning,” CoRR, vol. abs/1802.04799, 2018. [Online]. Available: http://arxiv.org/abs/1802.04799

[^6]: **[6]** A. Adams, K. Ma, L. Anderson, R. Baghdadi, T.-M. Li, M. Gharbi, B. Steiner, S. Johnson, K. Fatahalian, F. Durand, and J. Ragan-Kelley, “Learning to optimize halide with tree search and random programs,” in Proceedings of ACM SIGGRAPH / ACM Transactions on Graphics (TOG) 38(4). ACM, 2019.

[^7]: **[7]** C. Lattner, M. Amini, U. Bondhugula, A. Cohen, A. Davis, J. Pienaar, R. Riddle, T. Shpeisman, N. Vasilache, and O. Zinenko, “MLIR: A compiler infrastructure for the end of moore’s law,” in arXiv preprint arXiv:2002.11054, 2020.

[^8]: **[8]** N. Bendib, I. N. Aouadj, and R. Baghdadi, “A reinforcement learning environment for automatic code optimization in the MLIR compiler,” in arXiv preprint, 2024, preprint.

[^9]: **[9]** IREE Authors, “IREE: Intermediate representation execution environment,” https://github.com/iree-org/iree.

[^10]: **[10]** A. Krizhevsky, I. Sutskever, and G. E. Hinton, “ImageNet classification with deep convolutional neural networks,” in Advances in Neural Information Processing Systems (NIPS), vol. 25, 2012, pp. 1097–1105.

[^11]: **[11]** K. Simonyan and A. Zisserman, “Very deep convolutional networks for large-scale image recognition,” in Proc. Int. Conf. Learning Representations (ICLR), 2015.

[^12]: **[12]** K. He, X. Zhang, S. Ren, and J. Sun, “Deep residual learning for image recognition,” in Proc. IEEE Conf. Computer Vision and Pattern Recognition (CVPR), 2016, pp. 770–778.

[^13]: **[13]** L. Busoniu, R. Babuska, and B. De Schutter, “A comprehensive survey of multiagent reinforcement learning,” IEEE Transactions on Systems, Man, and Cybernetics, Part C (Applications and Reviews), vol. 38, no. 2, pp. 156–172, 2008.

[^14]: **[14]** R. Lowe, Y. Wu, A. Tamar, J. Harb, O. P. Abbeel, and I. Mordatch, “Multi-Agent Actor-Critic for Mixed Cooperative-Competitive Environments,” in Neural Information Processing Systems, 2017, pp. 6379–6390.

[^15]: **[15]** J. Foerster, G. Farquhar, T. Afouras, N. Nardelli, and S. Whiteson, “Counterfactual multi-agent policy gradients,” in Proceedings of the AAAI Conference on Artificial Intelligence, vol. 32, no. 1, 2018.

[^16]: **[16]** C. Cummins, V. Seeker, D. Grubisic, B. Roziere, J. Gehring, G. Synnaeve, and H. Leather, “Meta large language model compiler: Foundation models of compiler optimization,” arXiv preprint arXiv:2407.02524, 2024. [Online]. Available: https://arxiv.org/abs/2407.02524

[^17]: **[17]** D. Das and S. Mannarswamy, “Ml-driven hardware cost model for MLIR,” in International Conference on Learning Representations (ICLR) 2023, 2023.

[^18]: **[18]** A. Brauckmann, A. Goens, and J. Castrillon, “PolyGym: Polyhedral optimizations as an environment for reinforcement learning,” in Proceedings of the 30th International Conference on Parallel Architectures and Compilation Techniques (PACT ’21). IEEE, 2021, pp. 17–29. [Online]. Available: https://ieeexplore.ieee.org/document/9563041

[^19]: **[19]** S. VenkataKeerthy, S. Jain, A. Kundu, R. Aggarwal, A. Cohen, and R. Upadrasta, “RL4ReAl: Reinforcement learning for register allocation,” in Proceedings of the 32nd ACM SIGPLAN International Conference on Compiler Construction, ser. CC 2023. New York, NY, USA: Association for Computing Machinery, 2023, p. 133–144. [Online]. Available: https://doi.org/10.1145/3578360.3580273

[^20]: **[20]** N. Reimers and I. Gurevych, “Sentence-BERT: Sentence embeddings using Siamese BERT-networks,” in Proc. Conf. Empirical Methods in Natural Language Processing and the Int. Joint Conf. Natural Language Processing (EMNLP-IJCNLP). Hong Kong, China: Association for Computational Linguistics, 2019, pp. 3982–3992.

[^21]: **[21]** Sentence-Transformers, “all-MiniLM-L6-v2,” Hugging Face model card, 2021, accessed: Oct. 7, 2026. [Online]. Available: https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2.

[^22]: **[22]** A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, and I. Polosukhin, “Attention is all you need,” in Advances in Neural Information Processing Systems (NIPS), vol. 30, 2017, pp. 5998–6008.

[^23]: **[23]** C. Yu, A. Velu, E. Vinitsky, J. Gao, Y. Wang, A. Bayen, and Y. Wu, “The surprising effectiveness of PPO in cooperative multi-agent games,” in Advances in Neural Information Processing Systems, vol. 35, 2022, pp. 24 611–24 624.

[^24]: **[24]** L. Kraemer and B. Banerjee, “Multi-agent reinforcement learning as a rehearsal for decentralized planning,” Neurocomputing, vol. 190, pp. 82–94, 2016.

[^25]: **[25]** J. Schulman, F. Wolski, P. Dhariwal, A. Radford, and O. Klimov, “Proximal policy optimization algorithms,” CoRR, vol. abs/1707.06347, 2017. [Online]. Available: https://arxiv.org/abs/1707.06347

[^26]: **[26]** D. P. Kingma and J. Ba, “Adam: A method for stochastic optimization,” in Proc. Int. Conf. Learning Representations (ICLR), San Diego, CA, USA, 2015.

## Source footnotes

[^fn1]: `d37fa5a838db382c4138e9612616cb0ac4ef448a`
