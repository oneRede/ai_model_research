---
sourceTitle: "Maia 200: A Software Defined Dataflow System for Large-scale AI Acceleration"
sourceUrl: "https://arxiv.org/html/2608.24664v1"
sourceAdapter: "generic"
sourceCapturedAt: "2026-08-27T08:01:34.041Z"
sourceConversionMethod: "defuddle"
sourceKind: "generic/article"
sourceLanguage: "en"
title: "Maia 200：用于大规模 AI 加速的软件定义数据流系统"
translatedAt: "2026-08-27"
translationMode: "refined"
pipelineRunId: "20260827-155512"
pipelineSource: "translate/20260827-155512/works-ready/arxiv-2608-24664-translation.md"
sourceFigureCount: 9
---

# Maia 200：用于大规模 AI 加速的软件定义数据流系统

Sherry Xu, Marco Heddes, Jackson Peng, Tom Savell, Monica Tang, Prashant Ranjan, Jesse Benson, Ofer Dekel, Saurabh Dighe, Anupama Kurpad, Artour Levin, Matthew Mattina, George Petre, Cheng Tang, Yuan Yu, Li Zhang, Torsten Hoefler 所属机构：Microsoft Corporation

###### 摘要

我们介绍 Maia 200，这是一款先进的 AI 加速器，可提供高性能——在 750W TDP 和 7 TB/s HBM 带宽内实现 $10\,145$ Tflop/s FP4 和 $5072$ Tflop/s FP8 性能。Maia 展示了一类新型**软件定义局部访问数据流架构（SDLA, Software Defined Locally Accessed Dataflow Architectures）**，通过显式编程数据流引擎来编排高度专用化的存储器和数据移动引擎。这种方法将焦点从当今的线程中心架构转向数据移动中心架构，提升了效率和可扩展性。我们受 Flynn 分类法启发提出的数据管理分类法，突出了 SDLA 如何应对现代 AI 计算中的挑战。Maia 200 在支持 AI 推理工作负载的大规模并行处理的同时，实现了显著的成本和能耗节省，使其成为下一代高性能计算系统的理想解决方案。

## I 引言

现代生成式 AI 技术的进步席卷了整个高性能计算领域。AI 工作负载，尤其是大型语言模型（LLM）的推理，目前正在消耗全球大部分计算周期，构建高效的高性能系统来支持这些工作负载至关重要。我们正处于人类历史上最大规模的基础设施建设之一——训练系统部署在拥有数十万加速器的大型数据中心超级计算机中 [^53] [^19]，而推理系统的计算能力甚至超过了训练系统。根据公开声明，我们保守估计，全球每天至少生成 1.2 万亿个令牌。如果假设使用相对较小的 80 亿参数（8B）LLM，这相当于在任何给定时刻持续 6.85 exaflop/s 的计算量；对于更大的 400B 模型，这将达到 0.3 zettaflop/s。此外，部署的最大超级计算机正在执行全规模 AI 训练。很快，所需的总计算量将达到 zettaflop/s 级别，开发 TCO 和 CO<sub>2</sub>e 效率高的系统至关重要。

在此，我们介绍 Maia 200，这是一款顶级 AI 加速器系统，专为 AI 计算工作负载而设计，在 750W TDP 内提供同类最佳性能，单芯片 $10\,145$ Tflop/s FP4 / $5072$ Tflop/s FP8 性能（13.3/6.7 Tflop/W），以及 7 TiB/s HBM 带宽。集成 $6144$ 个芯片的分布式 Maia 200 系统可提供高达 62 exaflop/s FP4 吞吐量、43 PiB/s 内存和 8.6 PiB/s 以太网网络带宽。内部数据表明，由于对 AI 工作负载和架构概念以及特定微架构实现、软件栈和工作负载实现采用了积极的协同设计策略，同时没有过度专门化于特定问题，Maia 200 相比 Microsoft 机群中的任何其他 AI 加速器节省了 30% 的成本（TCO）和 15% 的能耗。

Maia 实现了一种新型加速器，定义了我们称之为**软件定义局部访问数据流架构（SDLA）**的新兴架构家族。具体而言，软件定义数据流使用抽象机器模型，使数据路径编程变得显式。这是一个类似于单指令多线程（SIMT）定义基于线程束的线程调度机制并建立经典 GPU 架构的架构性步骤。它在理念上非常不同，因为 SDLA 使用并行且独立的控制和数据指令流来高效编排高度专用化的存储器和数据移动引擎，将焦点从线程转移到以数据移动为中心、具有局部化数据访问的视角。

我们首先描述软件定义数据流及其变体 SDLA 的基本原理，然后深入探讨 Maia 200 的工作负载需求、芯片和系统架构的细节。

![Refer to caption](imgs/img-001-x1.png)

图 1：受 Flynn 1972 年原始指令聚焦分类法启发的现代数据管理处理器分类

## II 使用软件定义数据流加速数据管理

我们描述了一个专门用于大规模加速 AI 工作负载的新型计算机架构家族。主要优化目标是通过提高硅片面积、整体系统和能源效率来优化 TCO 并降低 CO<sub>2</sub>e 排放。我们认识到，数据管理（包括数据的存储、移动和转换）是现代计算机架构中最具挑战性的问题 [^33] [^60] [^76]。此外，AI 工作负载通常以大规模并行的方式处理大量数据，这些数据以相对规则的粗粒度块呈现，具有可预测的控制流和数据流，我们稍后将使用数据无关性（data obliviousness）的概念对此进行更正式的定义。

为了更详细地描述这些原理，我们定义了一个数据管理分类法，类似于 Flynn 的指令并行分类法 [^20]。我们的分类法如图 1 所示，从计算单元如何访问数据以及如何定义数据移动这两个维度来区分。

垂直的数据访问维度类似于 Flynn 的数据维度，它定义了计算单元是只能访问本地数据（逻辑上的分布式存储器）还是所有数据都被全局访问（逻辑上的单一存储器）。我们称之为*局部访问*和*全局访问*。我们的水平维度，即数据移动维度，类似于 Flynn 的指令维度，它定义了数据移动如何被编排——要么作为计算指令流的一部分（Load/Store），要么在单独的控制指令流中（我们称之为*软件定义数据流*）。

我们分类法的所有四个象限在当今都有示例系统：LSGA 用于标准多核 CPU，形成最成熟的共享内存抽象 [^21]。GPU 或 Cerebras 的 WSE [^42] 使用带有分布式暂存存储器的 LSLA。一些 CPU 通过添加可编程 DMA 单元将标准 load/store 模型扩展到 SDGA，例如 Intel 的 I/O 加速技术 [^72] 或数据流加速器 [^9]、AMD 的 DirectPath I/O [^1]，或 ARM 的 AMBA DMA [^3]；所有这些都在共享内存中使用全局数据访问。

在本工作中，我们强调**软件定义局部寻址（SDLA）数据流架构**。具体而言，SDLA 将数据流执行与控制分离，允许程序员以细粒度、并行和异步的方式编排数据管理的细节，从而实现计算和数据移动的理想重叠。此外，SDLA 的分布式存储器为专用化和加速提供了重要机会，例如与执行单元并置的适当大小的存储器，以及优化的数据移动和类型转换加速单元。一些现有架构，如 AMD 基于 Xilinx 的分布式网络架构（XDNA）[^58] 或 Samba Nova 的可重构数据流架构 [^54]，大致属于 SDLA 类别，行业采用正在增长。在本工作中，我们专注于 Maia 200 架构，这是 Microsoft 的第二代 SDLA。

SDLA 定义了一个新的抽象机器模型，作为程序员和计算机架构师之间的契约。它可以被视为超越单指令多线程（SIMT）架构的一步，SIMT 构成了经典 GPU 加速的基础 [^43]。SDLA 的不同之处在于，它不关注在线程之间共享指令流，而是关注数据管理的效率。虽然 SDLA 支持处理元件之间的指令流共享，但它不在程序级别强制实施完整的线程束式同步，从而实现所有单元的独立编程。SDLA 促进了空间架构的高效编程，其中数据局部性和管理是一等公民 [^73] [^23] [^48]。

从编程角度来看，SDLA 基本上基于三个基本原则：

1. SDLA 向程序员、编译器和软件栈公开对加速数据移动、转换和同步引擎的并行低级控制编程。这通过对数据管理的显式控制实现了最高性能和最高能效。
2. SDLA 允许程序员管理分布式和专用化的（片上和片内）存储器的高效系统。这使架构师能够优化存储器并通过专用引擎加速数据移动，使程序员能够最小化开销。
3. SDLA 使架构师能够构建提供主要确定性性能的系统，以实现优化的调度。这对于实现诸如 Transformer 注意力等内核非常强大，在这些内核中，人们花费了大量精力来使代码适应当前加速器的特殊性 [^62]。

这些原则使编译器工程师能够构建类似于现有加速器中当前固件行为的仿真层和调度库，并提供简化的编程接口。然而，它赋予专家程序员要么对非关键部分使用高级编程，要么深入到内存管理和调度的每个细节以实现性能关键代码片段。当前的经典加速器（如 GPU）仅提供一个编程级别，如 CUDA，而调度（例如线程束）和细粒度 DMA 控制在硬件或固件中实现，因此超出了典型程序员的控制范围。

这些原则还使计算机架构师能够针对其任务（如数据移动、同步或计算）协同设计执行引擎，从而优化硅片设计。当前的 GPU 专家程序员使用"线程束特化"作为一种技术来流水线化内存访问与计算。然而，这种软件技术对两种目的都使用标准线程束线程。SDLA 领先一步，因为执行引擎针对其目的而专用化，因此在硬件协同设计时更高效。

总之，SDLA 重新定义了架构师和程序员之间的契约，提供最低级别的控制，同时使高级软件栈和编译器能够隐藏复杂性。类似于经典 GPU 如何通过类似 LLVM 的 PTX 抽象隐藏指令集（ISA）的细节 [^50]，SDLA 支持两层编程，程序员可以选择编写汇编代码（参见流式汇编，SASS [^38]）或更高级的类似 CUDA 的代码。控制路径（处理器）使用标准的低级系统语言（如 C 或 C++）编程，而可编程数据路径使用数据流指令集架构来执行复杂的数据流依赖关系。然后，软件栈可以在控制和可编程数据路径之上构建更高级的功能，如 Python/PyTorch 或 Triton [^70] 接口。

在更抽象的层面上，SDLA 扩展了经典 GPU 从 SIMD 到 SIMT 的转变，重点关注数据管理。它提供了对可编程数据路径架构细节的访问，用于在芯片上和跨芯片的专用化存储器之间进行显式加速数据移动。软件定义意味着应用逻辑由编排数据路径的控制程序支持。这使 SDLA 成为关于控制（同步和数据移动）而非应用逻辑的声明，因此它支持 SPMD（例如 OpenMP [^14]、MPI [^47]）和 MPMD（例如，分离不同的耦合组件，如 LLM 推理中的预填充和生成阶段）编程风格。

![Refer to caption](imgs/img-002-x2.png)

图 2：我们的数据流 ISA 的抽象机器模型

我们在图 2 中展示了通用 SDLA 数据流架构的示例。它使用以程序员可访问的高级系统语言（如 C 或 C++）编写的控制程序。这些程序在控制路径中运行，并通过排队的指令编排数据路径中的数据流计算。数据路径本身包含用于数据管理和处理的不同单元。这些单元支持数据流指令集架构（数据流 ISA），它定义了同步前置条件、宏指令和同步后置条件。前置和后置条件的管理可以完全在硬件中实现，宏指令可以是复杂的硬件指令（如张量核心矩阵乘法）或在可编程处理器（如向量单元）上调用的软件函数。

## III Maia 200 系统

Microsoft 的 AI 架构（Maia）200 是 Microsoft 的第二代 AI 加速器，实现了 SDLA 数据流架构。它针对 Microsoft 的推理工作负载进行了高度优化，以在全球范围的机群中以具有竞争力的成本和能耗实现超大规模基于 Transformer 的 LLM。它设计用于通过硬件、软件、部署和系统运营方面的极致协同设计来运行非常明确的工作负载。为了实现这一目标，它采用了一种提供更低 TCO 和能耗的新编程理念。然而，它并非过度专用化，并支持未来的工作负载转变。

Maia 200 的架构利用 SDLA 编程视角来提高硅片和能源效率，从而降低成本。具体而言：

- Maia 200 的架构使用附加到特定功能单元的专用小型存储器，以提高硅片和能源效率。
- Maia 200 分层组织这些存储器和计算单元，以利用工作负载和编程中的局部性。
- Maia 200 无缝扩展到网络中。网络接口作为可编程数据路径的一部分驱动，例如，数据无缝地从本地 SRAM 或 HBM 移动到远程 SRAM 或 HBM。

Maia 200 采用台积电 3 纳米工艺制造，在近光罩尺寸的单片芯片（26×33mm）上拥有超过 1400 亿个晶体管。它使用 CoWoS-S 封装技术在硅中介层上共同放置 HBM，封装尺寸为 75mm × 75mm，通过 19 个金属层分配总共 750W SoC TDP。它是一个完整的系统，包括托盘、机架和网络架构，可扩展到单个集群中的数千个加速器，并且目前已在机群中投入生产。它主要针对使用万亿参数前沿模型提供最高效率的大规模推理工作负载进行优化，因为这是当今的主要需求。

### III-A 大规模推理工作负载的挑战

Maia 200 专门为大型 LLM（包括专家混合层 [^63]）的推理工作负载而设计。大部分工作负载具有软实时要求，即用户正在等待输出，并依赖于相对严格的 SLA，例如首个令牌 $300$ – $4000$ ms，每个令牌 20-30 ms。推理通常可以分为两个组件：预填充和解码。预填充从连接的系统和用户提示中计算第一个输出令牌，这可能是数万个令牌，而解码基于 KV 缓存中的上下文历史逐令牌生成 [^75]。因此，预填充通常以平衡的方式使用系统架构，而解码由于 KV 缓存访问通常受内存带宽限制。

批处理可以通过跨批处理元素重用权重来改变平衡，但解码仍然需要为每个批处理条目加载单独的 KV 缓存。最大批处理大小受 SLA 以及加速器的内存大小和并行化的限制 [^8]。如果使用细粒度缩放因子，推理系统可以利用较低精度的数据类型，如 FP4 或 FP8 [^52] [^49]。预填充和解码阶段可以分解为带宽优化和计算优化的加速器配置。通常，批处理会产生相对大量的计算和通信操作，通常涉及数千字节或数兆字节的数据。

一般而言，大型 LLM 的推理需要一个 petaflop/s 级别的加速器集群来同时为多个请求执行任务 [^41] [^79]。Maia 200 系统架构设计了这样一个超级计算机集群系统，具有 62 exaflop/s FP4 性能，支持对不同阶段进行专用化，以及 8.6 PiB/s 网络连接以实现高效推理。

除了大规模 LLM 推理中的这些常见挑战外，我们还明确建模将塑造未来工作负载的新趋势：

总体而言，极快增长的需求使得在不久的将来降低能耗和成本变得更加重要。

### III-B Maia 200 片上系统

虽然 Maia 的基础创新在于采用上述 SDLA 原则，但 Maia 200 SoC 需要许多现代 AI 加速器的基本特性，例如：

专用化的（块缩放）窄数据类型，以实现硬件高效的推理和训练，而不会显著损失精度：Maia 200 强调块缩放 FP4 和 FP8 张量计算。

一个有能力的片上网络（NoC）来连接光罩尺寸的大规模单片芯片：Maia 200 的 NoC 在物理上分为逻辑高带宽数据 NoC 和专用控制 NoC，以保持数据和控制流量分离。数据 NoC 还支持 QoS，以优先处理不同的数据流量（例如，来自 NIC 或 HBM）。

高 HBM 带宽，连接到 NoC 以向所有单元提供最高带宽：Maia 200 使用六个 HBM3e 堆栈。

具有复杂操作的张量核心：Maia 200 灵活的瓦片张量单元原生支持矩阵乘法和卷积，这是仅为未来 GPU 宣布的特性。

先进的电源管理功能（DVFS）：Maia 200 通过为计算、NoC 和 HBM 子系统提供单独的时钟域来提供功率调控。这允许我们在部署时将芯片专用化为不同的配置，例如针对预填充或生成进行优化。

除了这些现代 AI 加速器必备的基本特性外，Maia 200 还使用 SDLA 原则在多个方面进行创新：

- 控制和数据管理分别实现，使我们能够优化高度专用化的单元，如 DMA、同步（硬件信号量）和处理元件。
- NoC 提供多播能力，以全带宽有效地将数据分发到所有集群。
- PE 配备高度专用化的存储器，例如，瓦片张量单元使用高度专用化的存储器来访问输入和输出。
- 此外，片上专用化存储器的层次结构支持高效的近距离（片上集群内）和远距离（远程片上集群）通信。
- 该系统提供多个专用化的可编程数据移动和数据管理加速器，支持：用于 1D、2D、3D、4D 张量的跨步 DMA 操作，包括分散/聚集支持，以及瓦片 DMA 引擎中的线速数据类型转换和稀疏性支持。
- 极高的网络带宽，同时将网络保持在系统成本的 20% 以下，关键是 28 个集成的协同设计 NIC，采用简化的传输协议和创新的网络拓扑，使用大部分固定链路，节省交换机和电缆。

![Refer to caption](imgs/img-003-x3.png)

图 3：Maia 200 抽象片上系统架构。处理块以红色显示，数据路径为绿色，数据移动加速器为浅绿色，存储器为深绿色，NoC 为黄色，控制路径为蓝色，同步引擎为浅蓝色，控制处理器为深蓝色。

图 3 显示了 Maia 200 SoC 的整体逻辑架构。中央计算复合体由芯片上的四个集群组成。四个集群中的每一个都包含九个或十个瓦片。每个瓦片包含一个瓦片张量单元（TTU）和一个瓦片向量处理器（TVP）、一个专用的瓦片存储器、DMA 引擎、同步（Sync）引擎和一个瓦片控制处理器（TCP）。瓦片通过专用的瓦片 1D 网格 NoC 连接，以实现彼此之间更快的通信。四个集群中的每一个都有一个单独的集群 SRAM（CSRAM）、一个集群控制处理器（CCP）、同步块和 DMA 引擎。全局 NoC（GNoC）连接所有集群、HBM、通过 PCIe 连接的主机系统，以及集成 NIC 块（AI 网络控制器，ANC）。芯片由设备控制块协调，包括设备控制处理器（DCP）以及 SRAM 和专用 DMA 和 Sync 引擎。SoC 还包含用于电源管理、性能监控、调试和安全启动的实用功能。总体而言，Maia 200 是一个实现 SDLA 理念的有能力的微架构。我们将在下文详细阐述一些设计决策。

#### III-B1 显式暂存存储器与片上 SRAM 缓存的对比

在缓存和显式编程的暂存存储器之间存在微妙的权衡。在主存储器和寄存器之间隐藏快速缓存存储器对于入门级程序员来说是最简单的。然而，对于极度注重性能的忍者程序员来说，讨论变得更加复杂。忍者程序员通常会考虑缓存的细节以优化其数据访问模式。这可能非常复杂且不可移植，具体取决于缓存本身的复杂性和文档。例如，在编写最高性能的代码时必须考虑缓存替换策略、关联性和缓存行大小 [^18] [^4] [^59] [^30] [^66] [^65]。然而，并非所有代码片段都是性能关键的，以最低初始投资和更简单的编程获得合理的性能仍然是一个重要目标。

首先，我们来看 AI 工作负载：算法的一个重要属性是它们是否是数据无关的。如果所有内存访问和数据流都可以基于编译时可用的少量参数来计算，则算法是数据无关的（或简称遗忘的）。大多数 AI 工作负载是固定内核（MMM、SoftMax、非线性等）的静态组合，这些内核都是遗忘的，使整体数据流遗忘，因此可计划 [^25]。有一些小的例外，如持续/动态批处理、专家混合、其他形式的稀疏性和早期终止 [^26]。所有这些都可以以参数化的方式处理，利用它们的近遗忘性，或者它们处于非常粗粒度的控制级别，因此对性能不关键。总之，大部分遗忘且因此可计划的 AI 工作负载使忍者程序员和编译器能够使用分布式存储器和加速数据路径高效地静态计划所有数据移动和放置，形成整体优化（如果不是最优）的调度 [^5] [^40] [^80] [^48]。

缓存被认为对许多应用至关重要，并能够实现极快的首次实现时间。事实上，可以证明，对于使用单位大小缓存行的 LRU 替换缓存，其大小是使用最优（离线）内存管理方案的暂存存储器的两倍，该缓存最多会产生两倍的缺失次数 [^37] [^57]。因此，LRU 缓存仅比最优值差约 4 倍的常数因子。这种轻微的开销通常是可以容忍的，因此 CPU 和大多数通用 GPU 使用缓存来使编程更容易。因此，我们仔细研究程序员和计算机架构师从替换缓存可以获得的好处。

除了前面提到的能耗和成本节省——高达四倍——忍者程序员还能够为 AI 任务编排高效的数据传输。同样，对于一组 HPC 工作负载，包括许多非遗忘代码，Marinelli 等人 [^46] 显示，当手动将这些代码从缓存移植到暂存存储器时，几何平均加速为 13%。具体而言，忍者程序员从暂存存储器中受益，因为（1）数据可以在所有存储器中以字粒度放置和打包。缓存行大小和缓存行共享不起作用，这大大简化了对非连续细粒度数据的处理。（2）程序员不需要担心替换方案和将正确的数据保留在缓存中，或为可能阻塞流水线的流式访问（如权重）发出特殊的非缓存 load/store 指令。他们只需将所需的数据保留在暂存存储器中并显式覆盖它。（3）程序员不需要考虑隐藏的预取流。在 SDLA 中，程序员通过加速数据移动引擎编排异步流水线的所有细节。最后，（4）特定扩展（如 1D/2D/3D 张量加载和/或数据类型转换）可以节省大量 CPU 指令 [^61] [^39]。

缓存的硬件实现也比软件更昂贵：除了 SRAM 单元外，它们还需要标签内存阵列和地址重映射逻辑。这种逻辑的面积和能耗开销约为 30-35% [^46] [^6]。此外，由于地址解码和映射，访问延迟增加了 10-15% [^46] [^6]。总体而言，这在实践中导致高达 43% 的面积-时间和动态能耗开销 [^46]。

我们显式编程的 SDLA 内存架构使 Maia 200 在内存上的芯片空间占用不到 20%，这远低于许多具有较小缓存大小的 CPU。此外，所有 SRAM 和 HBM 都受 ECC 保护，并且可以按需清理，以保护大型芯片免受位翻转损坏。编排数据移动的专用 DMA 引擎仅占用可忽略的芯片面积。

为了统一硬件设计和可计划软件的最佳特性，Maia 200 旨在使用编译器以较低的程序员复杂性和合理的性能利用软件管理的暂存存储器 [^68] [^2]，而忍者程序员将可以选择在最低级别编排数据移动。编译器在顶层为 Python/PyTorch 和 Triton 编程提供基本支持，而忍者程序员可以深入为某些内核编写 C/C++ 控制程序，以最高效率使用架构。在本工作中，我们专注于硬件和系统架构，因此不会描述软件栈。

#### III-B2 数据流编程和指令

Maia 200 结合了多种类型的计算和数据管理（内存和数据移动）单元来实现 SDLA 微架构。它结合了配对在每个瓦片中的两种主要类型的计算单元：瓦片张量单元（TTU）和瓦片向量处理器（TVP）。TVP 可以执行用 C/C++ 编写的复杂程序，而 TTU 支持大量固定数据流指令（矩阵乘法和卷积）。DMA 引擎支持用于在存储器之间移动数据的固定指令集。每个瓦片 DMA 引擎包括一个重塑器引擎，可以在不同格式之间执行数据转换和数据布局变化（如转置），速度为线速。

这些引擎中的每一个都支持一组特定的强大宏指令，这些宏指令可以是完整的程序（例如，在 TVP 中）或固定函数（例如，在 TTU 或 DMA 引擎中）。这些宏指令是数据流指令集架构（DISA）的一部分，如图 2 所示，它定义了一组数据流前置条件、要调用的宏指令和一组数据流后置条件。每个基本（数据流和计算）执行引擎都支持用于编排整体数据流程序的 DISA 指令。数据流条件使用同步引擎管理，该引擎提供由控制程序分配的逻辑信号量对象。每个信号量可以配置为在特定阈值触发。每个数据流指令可以配置为在执行之前等待最多两个信号量（前置条件）。执行完成后，它可以发信号给最多两个信号量（后置条件），这反过来又可能触发另一个数据流宏指令。所有等待和信号条件都具有可编程的递减或递增值，并且可以链接命令以实现更复杂的同步条件。

Maia 200 包含不同类型的控制处理器层次结构，这些处理器使用执行单元和同步引擎编排数据流程序，以管理整体数据流。控制程序提前编排数据流指令和信号量的设置，整体数据流程序相对于控制程序（通常提前运行）异步执行。该方案可以为遗忘程序实现最优数据流，而不会因硬件中控制和数据流的并行性而产生任何延迟。我们提供了一种简单的基于 C++ 的低级编程语言，称为嵌套并行语言（NEPAL），用于编程控制路径。

#### III-B3 连接存储器和计算引擎

Maia 200 使用直接附加到计算引擎的存储器以实现最高效率。它们根据 Little 定律 [^44] 进行尺寸调整，以满足引擎的流水线和重叠加载和计算的数据流吞吐量，并最大化数据重用，最小化数据移动和寻址开销。

每个瓦片有 3 MiB 的专用 SRAM 来保存 TTU 的操作数。每个 TTU 每周期可以执行 $65\,536$ 个乘加（MAC）FP4 操作。它读取两个大小为 32×64 的输入矩阵，并输出或累加到一个 32×32 FP32 或 BF16/FP16 矩阵中。对于 FP8 和 BF16，它执行一半或 1/8 的 MAC 操作，并支持 32×32 或 32×8 输入矩阵。这意味着在 2 GHz 下，每个操作数的输入数据流带宽为 $2024$ GiB/s，输出带宽高达 $4096$ GiB/s（累加还有额外的 $4096$ GiB/s 读取带宽）。因此，存储器可以为 TTU 保持超过 700 个周期的工作，从而实现完全利用的流水线化。每个 TVP 在 TSMEM 上工作，以便它可以对矩阵输出进行后处理，TTU 也可以从 TSMEM 读取一个输入操作数，以实现高效的操作链。存储器通过瓦片 DMA 引擎数据流命令进行编排，该命令支持可选的重塑。瓦片 DMA 可以使用瓦片 NoC 与相邻瓦片通信，或使用集群 NoC 访问集群 SRAM。

整个系统包含许多数十个不同的 DMA 引擎，有些在片上 SRAM 和/或 HBM 之间移动数据，有些将数据移动到网络中的远程 SRAM 或 HBM。可以在每个命令的基础上分配 NoC QoS 优先级。实用结构完全连接所有同步块，每个同步块可以以最低延迟通知 SoC 的任何其他同步块。
#### III-B4 数据类型与转换加速

Maia 200 支持多种不同的数据类型和格式。与其数据流原则一致，它区分了**存储数据类型和计算数据类型**。存储数据类型用于数据管理路径，以减少传输和存储的比特数，同时保持比更低比特格式更好的精度。稀疏张量存储是主要的存储数据类型。重塑器单元可以使用随机舍入或四舍五入在更宽和更窄的数据类型之间进行转换。它还可以以全带宽从 8:16 或 4:16 稀疏张量加载/存储到密集张量。

每个 TTU 支持 BF16、FP8、FP6 和 FP4，分别具有 $8192$、$32\,768$、$32\,768$ 和 $65\,536$ 个 MAC。FP6 实现了与 FP8 相同的性能，但通过门控技术显著节省能量。TTU 读取大小为 32xKx32 的矩阵

| 数据类型 | 通道数 |
| --- | --- |
| INT8/UINT8 | 512 |
| INT16/UINT16 | 256 |
| INT32/UINT32 | 128 |
| BFP16 | 256 |
| FP16 | 256 |
| FP4 (E2M1, E1M2) | 256 |
| FP6 (E3M2, E2M3) | 256 |
| FP8 (E4M3, E5M2) | 256 |
| FP32 | 128 |

采用块缩放 FP4 和 FP8 格式（例如，FP8 的 K=32，FP4 的 K=64），并以 BF16 或 FP32 格式输出，在 2 GHz 频率下 FP4 乘法达到 262.14 Tflop/s。每个 TVP 为向量运算支持更丰富的数据格式集，如相邻表格所示。TVP 在 2 GHz 频率下为 16 比特及以下类型实现 256 个通道（3.07 Tflop/s），为 FP32 实现 128 个通道（1.54 Tflop/s）。

FP8 格式支持 E4M3 和 E5M2 布局，FP6 格式支持 E2M3 和 E3M2 布局，FP4 格式支持 E1M2 和 E2M1 布局。Maia 200 允许程序员将这些格式组合成符合 OCP 标准的 MXFP 数据类型，使用 E8M0 缩放因子和 32 的组大小 [^52]。

#### III-B5 软件定义的数据流控制

控制路径是完整 SDLA 微架构的最后一块拼图。Maia 200 结合了三个层次的控制：SoC 层、集群层和瓦片层。每个层次都有多个控制处理器。这些处理器运行用户的 C/C++ 程序，使用上述定义的数据流指令集架构来编排数据路径。这些处理器通常略微领先于数据流运行，以便在引擎使用前配置它们。稍大一些的暂存存储器（CSRAM、TSRAM）支持这种异步性，并允许控制处理器存储足够的工作，使单元永远不会等待任务。数据相关的"数据到控制"依赖关系需要从数据路径到控制路径的快速连接。

Maia 的层次化架构使这种数据相关控制受益，因为它们可以在同一个瓦片内发生，数据到控制的传递保持在相邻单元之间。例如，在专家混合（mixture of experts）操作中，路由函数决定将激活发送到何处，TVP 在 TSRAM 中评估 TTU 路由矩阵乘法的输出，并在少量周期内将结果传递给 TCP，以启动预配置的数据移动操作到每个目的地。这种数据相关流的控制（从 TTU 结果到 TVP 再到 TCP）可以通过信号量和 DMA 操作提前设置，这些 DMA 操作从 TVP 获取其分散-聚集操作。这实现了快速变化的数据依赖关系的最快本地控制。类似的方法可用于支持稀疏处理的本地实现 [^26]。

![Refer to caption](imgs/img-004-x4.png)

图 4：6143 个相关矩阵大小的 BF16 矩阵乘法性能。

#### III-B6 功耗、能耗与管理

Maia 200 是一个复杂的系统，我们略过了大部分管理功能。例如，每个控制处理器如何配置以及内核如何启动的细节很复杂，但科学上不那么有趣。我们现在重点介绍对性能敏感的用户和工程师最感兴趣的一些方面。

Maia 200 提供灵活的动态电压和频率调节（DVFS）系统，四个集群以及全局 NoC 都处于不同的频率域。这使我们能够部署针对预填充（高计算和高内存时钟）或令牌生成（较低计算和高内存时钟）优化的配置，以针对特定用例进行优化。

Maia 200 还提供完全安全的启动系统，并无缝集成到 Azure 的计算理念和管理中。

#### III-B7 屋顶线模型下的矩阵乘法性能

我们继续研究深度学习推理中最重要的工作负载：低精度矩阵乘法。在这里，我们关注当今最相关的格式：两个 bf16 矩阵相乘和两个 fp8 矩阵相乘。这两种操作都输出 bf16 矩阵。我们在运行频率为 2 GHz（无节流）且每个集群启用 9 个瓦片的 Maia 200 系统上进行基准测试。因此，bf16 峰值性能为 262.14 $\cdot$ 4 $\cdot$ 9 = 1180 Tflop/s，fp8 峰值性能为 4785 Tflop/s。屋顶线的拐点 [^74] 分别位于 fp8 算术强度为 674 和 bf16 算术强度为 169 处。

![Refer to caption](imgs/img-005-x5.png)

图 5：6143 个相关矩阵大小的 FP8 矩阵乘法性能。

图 4 显示了 6143 个与 AI 推理工作负载相关的不同大小矩阵乘法的散点图，算术强度范围从 85 到 5000。我们通过反复从 HBM 加载输入矩阵并写回 HBM 来测量每个矩阵大小的性能。重复测量直到时间超过 1 毫秒以摊销计时器精度。由于显式的 SDLA 编程和没有缓存，测量之间的变化很小。我们在计算受限区域达到了峰值性能的 99.69%，实现了极高的 bf16 屋顶线效率。接近 100% 的利用率归功于数据移动的异步特性和 SDLA 编程。所有指令和数据加载都可以重叠，所有单元都处于忙碌状态，通过信号量同步。对于使用超过 58 Tflop 计算量的乘法，我们超过了峰值浮点性能的 90%。在内存受限区域，由于矩阵的尺寸较小（更大的矩阵很快变成计算受限），我们达到了峰值带宽的 51.4%。对于输入和输出操作数总和大于 113.5 MiB 的情况，我们实现了高于 50% 的带宽。在这两个区域，我们都优于可比较的 GPU 和 CPU，但我们有意不进行直接比较，因为本研究旨在使用真实基准测试展示 SDLA 和 Maia 200 的架构效率。

图 5 显示了 fp8 矩阵乘法的类似数据和性能，使用相同的矩阵大小和实验方法进行非常相似的设置。在这里，我们的算术强度范围从 95 到 4600，在计算受限区域达到峰值性能的 96%，在内存受限区域达到 56%。

### III-C 将多个 SoC 连接成分布式计算集群

Maia 200 使用 28 个集成的 400 Gbps 基于以太网的 AI 网络控制器（ANC），总带宽为 1.4 TB/s 全双工。ANC 针对最小的芯片空间和能耗进行了大量优化。它们完全集成到 SDLA 微架构中，为其提供可编程 DMA 引擎、同步以及到远程 SRAM 和 HBM 内存的无缝数据移动。通过无损（PFC）以太网 L2 网络，它们运行微软内部的 AI 传输层版本 2（ATLv2）协议 [^24]，实现网络传输，后来影响了超以太网（Ultra Ethernet）的标准化 [^71] [^29]。

对于数据包传输，ATLv2 协议使用带有 L3 IP 路由头的标准 L2 以太网帧和完整的端到端 AES-GCM-256 加密以及简单的基于窗口的拥塞控制方案。它支持 ECMP 和编码在 UDP 源端口位置的熵向量，用于按数据包负载均衡，并使用类似于 REPS [^11] [^36] 的协议来回收已知良好路径的熵。它支持选择性重传以克服 Go-Back-N 重传的众所周知的限制 [^28]。此外，它不仅在网络中支持 QoS，还在通往 HBM 的 GNoC 中支持 QoS，以确保消息在不造成网络堵塞的情况下传递。

访问远程内存的 SDLA 功能通过发送/接收暴露，其中发送方指定发送缓冲区，接收方指定接收缓冲区（在广播的情况下为多个）以将消息复制到其中。我们使用 ANC 中的远程直接内存访问（RDMA）来实现这些语义。我们使用接收方驱动的消息传递方案，该方案针对集合通信库（\*CCL）中的 AI 通信进行了优化，以最小化消息匹配状态。该方案启发了后来在超以太网中标准化的 AI Base 配置文件 [^29] [^71]，如图 6 所示。

![Refer to caption](imgs/img-006-x6.png)

图 6：ATL 的接收方驱动消息传递方案。

在图 6 中，发送方 CCP 发布一个发送操作，该操作将在启动信号量（s\_sem）触发后开始，并将增加完成信号量（c\_sem）。在接收方，CCP 发布一个具有类似启动和完成信号量的接收操作。接收方等待其 s\_sem 触发，然后发送包含接收地址的控制消息给发送方。发送方的 ANC 将等待来自接收方的消息，一旦收到就等待 s\_sem 触发。如果两个条件都为真，它将向接收方的地址发出 RDMA 写消息。接收方收到写命令后增加其 c\_sem，一旦发送方收到成功写操作的确认，它反过来触发其本地 c\_sem。请注意，此协议不需要 ANC 中的任何缓冲，因为它始终可以通过 DMA 从源内存重新传输数据。ANC 本身将每条消息拆分成多个数据包，这些数据包以任意顺序发送，发送方和接收方都使用位图来跟踪消息完成。该系统针对大于 4 kiB 的消息进行了优化，这在 AI 工作负载中很常见 [^24]。

该系统支持跨多个 ANC 沿不同网络路径进行数据包喷射。ANC 还支持远程信号量增加以及数据传输，以及到 GNoC 上集群的远程数据广播。消息可以写入远程 CSRAM 或 HMB。这使得远程节点成为整个 SDLA 编程模型中的无缝对等体。

系统设计结合了同一刀片上的固定连接和交换连接。拓扑是 2x2 1D 汉明网格 [^27] 的特殊情况，其中在每个板上添加交叉链接，在物理托盘上共置的组中建立完全连接。在每个 SoC 的 28 个 ANC 中，20 个通过固定链接连接，如图 7 所示，8 个连接到交换网络。交换网络由四个相同的平面组成，每个 SoC 用两个 400G ANC 连接到每个平面。虽然交换 ANC 链接可以连接到具有数十万个端点的任何拓扑，但当前的设计点针对具有最多 $6144$ 个 SoC 的两层网络用于推理部署。在此配置中，每个 51.2T（128 个 400G 端口）的 Tier-0（T0）交换机连接到 12 个托盘中的 48 个 Maia 200 SoC，每个有两个链接。其余 32 个端口以 1:3 的超额订阅比连接到最多 32 个 Tier-1（T1）交换机。因此，SoC 的总数为 48 $\cdot$ 128 = $6144$。更小的子集配置是可能的，并已在现场部署。芯片和托盘本身也可以通过添加更多交换机层或更改拓扑来构建更大规模的系统。

![Refer to caption](imgs/img-007-x7.png)

图 7：Maia 200 的两层网络拓扑。

#### III-C1 集合通信性能

集合通信对于深度学习性能至关重要。我们现在讨论基本算法如何在 Maia 200 中实现。我们专注于两种算法的初始实现，直接连接和环形 [^69]，同时我们完全承认性能可以通过更复杂的算法（例如，Bine 树 [^17]）来改进。然而，我们在这里的目的是展示 SLDA 架构的效能和性能，特别是 Maia 200 的系统设计运行生产工作负载。

直接连接算法简单地将数据的正确片段直接发送到目标端点。环形算法建立一个连接所有芯片的逻辑一维环，并以流水线方式沿环发送数据块，使所有加速器始终发送和接收。有关这些标准算法的详细信息可以在 Thakur 等人的研究中找到 [^69]。它们之间的关键区别在于，直接连接算法的消息深度（依赖消息同步的最长路径）为一：没有消息依赖于另一个消息的接收。因此，直接连接具有最低延迟。然而，它可能无法最有效地利用带宽。另一方面，对于具有 P 个芯片的通信器，环形算法具有 P-1 的最长消息深度，但众所周知对于大消息具有良好的带宽效率。因此，我们期望直接算法对小消息表现最佳，环形算法对大消息表现最佳。

![Refer to caption](imgs/img-008-x8.png)

图 8：两个托盘中 8 个 Maia 200 芯片上的 Allgather 基准测试结果

此外，我们建立了**光速（SoL）**界限，即任何算法都不能超越的界限，使用基于延迟和带宽的简单评估。我们估计网络在穿越交换部分时的最大小消息延迟约为 4us。图 7 显示了带宽配置。虽然托盘设计可能看起来不对称，即南北链接只能承载 300 GB/s，而东西和对角线可以承载 350 GB/s，但我们注意到网络的交换部分（400 GB/s）可以灵活地用于通过使用 50 GB/s 带宽来加强南北链接以平衡带宽。这将导致一个完全平衡的系统，所有四个方向都为 350 GB/s，总计 1.4 TB/s 的平衡网络带宽。这种交换设计使配置更加灵活，并允许程序员根据不同的流量需求调整映射 [^27]。

我们无意提供完全详尽的基准测试研究，而是展示 SDLA 对真实世界工作负载的效能。因此，我们将分析重点放在 LLM 推理中最重要的集合操作之一上：Allgather 是全分片数据并行 LLM 推理 [^64] [^78] 和使用窄数据类型的 3D 并行 [^56] 的核心组件。在 Allgather 中，所有芯片从所有其他芯片收集数据（例如，权重或激活）。具体来说，对于大小为 $P$ 且每个进程通信量为 $N$ 字节的通信器，每个芯片接收 $R=N(P-1)$ 字节。因此，此操作的光速为 $SoL=\max\left(4us,\frac{R}{1.4\mathit{TiB/s}}\right)$。图 8 显示了光速作为带宽的上限（黑色）以及在 8 个芯片上针对我们生产工作负载中相关数据大小的测量基准测试结果。我们达到了延迟界限的 78% 以及架构限制定义的带宽界限的 94%，达到或超过类似架构。在实践中，AI 工作负载运行类似于 NCCL [^31] 或 MCCL [^32] 的集合通信库的多算法实现，该实现根据输入参数选择最快的实现。

#### III-C2 Azure 集成

Maia 200 完全集成到微软的 Azure 数据中心中。封装采用液冷，可以连接到液冷数据中心基础设施。托盘如图 9 左侧所示。由于大多数数据中心尚未标配液冷，Maia 200 可以通过使用集成热交换器部署在风冷数据中心，如图 9 右侧所示。Maia 200 的所有网络都使用标准以太网布线和交换机。这种与现有 Azure 基础设施的深度集成有助于节省总拥有成本。

![Refer to caption](imgs/img-009-x9.png)

图 9：Maia 200 托盘（左）和用于风冷环境部署的机架（右）

## IV 真实环境中的端到端生成式推理

最后，我们展示了一个完整的端到端示例，在 Maia 200 芯片上运行公开模型 Qwen 2.5 7B [^55] 进行推理，使用前面描述的所有 SDLA 功能。该模型有 28 层，内部维度大小为 $3584$，前馈中间大小为 $18\,944$。它有 28 个注意力头，使用分组查询注意力，具有 4 个 KV 头。我们将消耗两个大小分别为 N x K 和 K x M 的输入矩阵的矩阵乘法写为形状 N x K x M。因此，对于具有 S 个条目的序列，键和值投影矩阵乘法的形状为 S x $3584$ x 512，查询和输出投影矩阵乘法的形状为 S x $3584$ x $3584$。前馈层的上投影使用 SwiGLU 激活函数，它将形状为 S x 3584 x $18\,944$ 的两个矩阵乘法与形状为 S x $18\,944$ x $3584$ 的下投影相结合。最终的 logits 头通过形状为 S x $3584$ x $151\,936$ 的矩阵乘法投影到词汇表大小。表 I 显示了矩阵乘法及其形状，所有权重的总大小为 14.14 GiB。

表 I：Qwen 2.5 7B 矩阵乘法和加载大小

| 操作 | 形状 \[N x K x M\] | 数量 | 大小 \[MiB\] |
| --- | --- | --- | --- |
| k\_/v\_projection | S x $3584$ x 512 | 56 | 3.67 |
| q\_/o\_projection | S x $3584$ x $3584$ | 56 | 25.69 |
| up\_/gate\_projection | S x $3584$ x $18\,944$ | 56 | 135.79 |
| down\_projection | S x $18\,944$ x $3584$ | 28 | 135.79 |
| logits | S x $3584$ x $151\,936$ | 1 | $1089.08$ |

对于我们的分析，我们专注于最重要且最具挑战性的内存受限令牌生成阶段。在这种情况下，S=1 使工作负载完全受内存限制，需要加载 112 个小于 26 MB 的小矩阵、84 个 136 MB 的中等大小矩阵和一个约 1 GB 的大矩阵。该表还显示了根据我们在图 4 中的屋顶线图的预期加载带宽。我们分析了生成 $16\,384$ 个先前令牌以自回归生成第 $16\,385$ 个令牌的长生成情况的推理。在这种情况下，KV 缓存的大小为 2 (K, V) x 28 (层) x 4 (每层头数) x 128 (每头维度) x 2 (字节/维度) x $16\,384$ = 939.52 MiB。我们使用 PyTorch 编排的直接实现调用标准内核，没有额外融合，实现了 2434 tokens/s，这超过了估计最大性能的 70%。我们还验证了我们的实现相对于现有 GPU 推理解决方案的正确性。

这表明 Maia 200 对软件定义局部访问（SDLA）数据流架构原则的实现不仅在单个矩阵乘法或集合操作中接近峰值性能表现良好，而且在复杂的端到端实际推理工作负载中也表现良好。这项首次可行性研究和实现为许多额外的优化打开了大门，以内联运算符最小化数据移动。虽然我们实现了良好的基线性能，但 SDLA 使忍者程序员能够显式管理每个内存分配和移动，并编排异步控制代码，以实现所有执行单元接近 100% 的利用率，即使对于复杂的工作负载，也类似于我们为矩阵乘法所展示的。

## V 相关工作

许多新的 AI 加速器正在进入市场，以满足快速增长的计算周期需求。除了许多独立解决方案 [^42] [^12] 外，几家数据中心提供商都有自己的设计：AWS 的 Trainium 和 Inferentia [^22]、Google 的 TPU [^35] [^34] 和 Meta 的 MTIA [^13]。现有的 GPU 加速器紧随其后，专门针对 AI 和 LLM 工作负载进行优化。我们的工作遵循并扩展了现有加速器的这一系列，朝着使用局部化内存的软件定义数据流方向发展。

有人可能会争辩说，现代 GPU 正在朝同样的方向发展：NVIDIA 的张量内存加速器（TMA），在 Hopper GPU [^45] 中引入，可以被视为包含专门的内存和数据移动引擎，由程序员手动编排。然而，TMA 以非平凡的方式与 GPU 的 SIMT/线程束系统交互，导致从 Hopper 的线程束组 MMA（WGMMA）到 Blackwell 中的统一（UMMA）的完全重新设计，破坏了向后兼容性 [^51]。在 SDLA 中，我们从第一天起就将显式和局部化的内存编程作为基本原则，无缝契合，从而提高了能效。

此外，有人可能会争辩说，注重性能的 AI 程序员正在转向更显式、手动调度的方法，在那里他们绕过隐藏的架构特性。其中一个主要例子是 Flash Attention 系列的四篇论文，它们在每篇科学论文中仔细调整内核以适应每个新的 GPU 架构 [^15] [^16] [^62] [^77]。这种手动调度的忍者编程正在成为新常态，Triton [^70] 或 DaCe [^7] 等框架试图填补由此产生的生产力差距。SDLA 明确实现最低级别的控制，以简化这一转变。
## VI 讨论与结论

我们讨论了软件定义局部访问数据流架构（Software-Defined Locally Addressed Dataflow）这一新的架构模型，用于协同设计和构建高效的 AI 和 HPC 加速器系统。SDLA 将数据移动及其编排作为首要设计原则。我们建立了一种分类法，类似于 Flynn 分类法，阐明了 SDLA 如何结合两个基础原则：（1）软件定义数据流，显式编排数据路径，使程序员能够通过卸载控制流实现张量单元超过 99% 的利用率；（2）局部数据访问，通过优化的片上和系统级内存放置，允许设计者针对应用程序的特定数据流需求进行构建和协同设计。我们还描述并展示了 Maia 200，这是 SDLA 的一个实际实现，目前已在 Microsoft 的生产环境中大规模部署。我们展示了 Maia 如何通过分布式内存和网络实现专用数据移动，并通过显式 DMA、同步和控制单元实现专用控制，构成了一个高效的架构。

[^1]: Advanced Micro Devices, Inc. (2023) AMD i/o virtualization technology (iommu) specification. AMD. Note: Revision 3.08 Cited by: §II.

[^2]: L. Alvarez, L. Vilanova, M. Moreto, M. Casas, M. Gonzàlez, X. Martorell, N. Navarro, E. Ayguadé, and M. Valero (2015) Coherence protocol for transparent management of scratchpad memories in shared memory manycore architectures. SIGARCH Comput. Archit. News 43 (3S), pp. 720–732. External Links: ISSN 0163-5964, [Link](https://doi.org/10.1145/2872887.2750411) Cited by: §III-B1.

[^3]: Arm Limited (2023) Arm corelink dma-350 controller technical reference manual. Arm Limited. Note: Document ID: 102482\_0000\_04\_en External Links: [Link](https://developer.arm.com/documentation/102482/latest/) Cited by: §II.

[^4]: D. H. Bailey (1995) Unfavorable strides in cache memory systems (rnr technical report rnr-92-015). Sci. Program. 4 (2), pp. 53–58. External Links: [Link](https://doi.org/10.1155/1995/937016) Cited by: §III-B1.

[^5]: G. Ballard, J. Demmel, O. Holtz, and O. Schwartz (2011) Minimizing communication in numerical linear algebra. SIAM Journal on Matrix Analysis and Applications 32 (3), pp. 866–901. External Links: [Link](https://doi.org/10.1137/090769156) Cited by: §III-B1.

[^6]: R. Banakar, S. Steinke, B. Lee, M. Balakrishnan, and P. Marwedel (2002) Scratchpad memory: a design alternative for cache on-chip memory in embedded systems. In Proceedings of the Tenth International Symposium on Hardware/Software Codesign. CODES 2002 (IEEE Cat. No.02TH8627), Vol., pp. 73–78. External Links: [Link](https://doi.org/10.1145/774789.774805) Cited by: §III-B1.

[^7]: T. Ben-Nun, J. de Fine Licht, A. N. Ziogas, T. Schneider, and T. Hoefler (2019) Stateful dataflow multigraphs: a data-centric model for performance portability on heterogeneous architectures. In Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis, SC '19, New York, NY, USA. External Links: ISBN 9781450362290, [Link](https://doi.org/10.1145/3295500.3356173) Cited by: §V.

[^8]: T. Ben-Nun and T. Hoefler (2019) Demystifying Parallel and Distributed Deep Learning: An In-Depth Concurrency Analysis. ACM Comput. Surv. 52 (4), pp. 65:1–65:43. External Links: ISSN 0360-0300, [Link](https://doi.org/10.1145/3320060) Cited by: §III-A.

[^9]: A. Berthold, C. Fürst, A. Obersteiner, and H. Schirmeier (2025) A quantitative analysis and guidelines of data streaming accelerator in modern intel xeon scalable processors. IEEE Computer Architecture Letters. External Links: [Link](https://doi.org/10.1109/LCA.2024.341204) Cited by: §II.

[^10]: M. Besta, J. Barth, E. Schreiber, A. Kubicek, A. Catarino, R. Gerstenberger, P. Nyczyk, P. Iff, Y. Li, S. Houliston, T. Sternal, M. Copik, G. Kwaśniewski, J. Müller, Ł. Flis, H. Eberhard, Z. Chen, H. Niewiadomski, and T. Hoefler (2025) Reasoning language models: a blueprint. External Links: 2501.11223, [Link](https://doi.org/10.48550/arXiv.2501.11223) Cited by: item 1.

[^11]: T. Bonato, A. Kabbani, A. Ghalayini, M. Papamichael, M. Dohadwala, L. Gianinazzi, M. Khalilov, E. Achermann, D. D. Sensi, and T. Hoefler (2026) REPS: recycled entropy packet spraying for adaptive load balancing and failure mitigation. External Links: 2407.21625, [Link](https://doi.org/10.1145/3767295.3769320) Cited by: §III-C.

[^12]: T. Chen, Z. Du, N. Sun, J. Wang, C. Wu, Y. Chen, and O. Temam (2014) DianNao: a small-footprint high-throughput accelerator for ubiquitous machine-learning. SIGARCH Comput. Archit. News 42 (1), pp. 269–284. External Links: ISSN 0163-5964, [Link](https://doi.org/10.1145/2654822.2541967) Cited by: §V.

[^13]: J. Coburn, C. Tang, S. A. Asal, N. Agrawal, R. Chinta, H. Dixit, B. Dodds, S. Dwarakapuram, A. Firoozshahian, C. Gao, K. Gondkar, T. Graf, J. Hu, J. Huang, S. Hughes, A. Hutchin, B. Jakka, G. J. Chen, I. Kalyanaraman, A. Kamath, P. Kansal, E. Kazi, R. Levenstein, M. Maddury, A. Mastro, S. Medaiyese, P. Modi, J. Montgomery, S. Nadathur, A. Nagpal, A. Narasimha, M. Naumov, E. Ozer, J. Park, P. Ramani, H. Reddy, D. Reiss, D. Roy, S. Sekar, A. Sharma, P. Shetty, A. Sukumaran-Rajam, E. Tal, M. Tsai, S. Varshini, R. Wareing, O. Wu, X. Xie, J. Yang, H. Yu, T. Zargar, Z. Zeng, F. Zhang, A. Matthews, X. Jiao, J. Zhang, E. Menage, T. E. Stokke, and M. Sourouri (2025) Meta's second generation ai chip: model-chip co-design and productionization experiences. In Proceedings of the 52nd Annual International Symposium on Computer Architecture, ISCA '25, New York, NY, USA, pp. 1689–1702. External Links: ISBN 9798400712616, [Link](https://doi.org/10.1145/3695053.3731409) Cited by: §V.

[^14]: L. Dagum and R. Menon (1998) OpenMP: an industry standard api for shared-memory programming. IEEE Computational Science and Engineering 5 (1), pp. 46–55. External Links: [Link](https://doi.org/10.1109/99.660313) Cited by: §II.

[^15]: T. Dao, D. Y. Fu, S. Ermon, A. Rudra, and C. Ré (2022) FlashAttention: fast and memory-efficient exact attention with io-awareness. External Links: 2205.14135, [Link](https://doi.org/10.48550/arXiv.2205.14135) Cited by: §V.

[^16]: T. Dao (2023) FlashAttention-2: faster attention with better parallelism and work partitioning. External Links: 2307.08691, [Link](https://doi.org/10.48550/arXiv.2307.08691) Cited by: §V.

[^17]: D. De Sensi, S. Pasqualoni, L. Piarulli, T. Bonato, S. Ba, M. Turisini, J. Domke, and T. Hoefler (2025) Bine trees: enhancing collective operations by optimizing communication locality. In Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis, SC '25, New York, NY, USA, pp. 1901–1916. External Links: ISBN 9798400714665, [Link](https://doi.org/10.1145/3712285.3759835) Cited by: §III-C1.

[^18]: U. Drepper (2007) What every programmer should know about memory. Technical report Red Hat, Inc.. External Links: [Link](https://people.freebsd.org/~lstewart/articles/cpumemory.pdf) Cited by: §III-B1.

[^19]: A. Dubey, A. Jauhri, A. Pandey, et al. (2024) The llama 3 herd of models. arXiv preprint arXiv:2407.21783. External Links: [Link](https://doi.org/10.48550/arXiv.2407.21783) Cited by: §I.

[^20]: M. J. Flynn (1972) Some computer organizations and their effectiveness. IEEE Transactions on Computers C-21 (9), pp. 948–960. External Links: [Link](https://doi.org/10.1109/TC.1972.5009071) Cited by: §II.

[^21]: S. Fortune and J. Wyllie (1978) Parallelism in random access machines. In Proceedings of the Tenth Annual ACM Symposium on Theory of Computing, STOC '78, New York, NY, USA, pp. 114–118. External Links: ISBN 9781450374378, [Link](https://doi.org/10.1145/800133.804339) Cited by: §II.

[^22]: X. Fu, Z. Zhang, H. Fan, G. Huang, M. El-Shabani, R. Huang, R. Solanki, F. Wu, R. Diamant, and Y. Wang (2024) Distributed training of large language models on aws trainium. In Proceedings of the 2024 ACM Symposium on Cloud Computing, SoCC '24, New York, NY, USA, pp. 961–976. External Links: ISBN 9798400712869, [Link](https://doi.org/10.1145/3698038.3698535) Cited by: §V.

[^23]: L. Gianinazzi, T. Ben-Nun, and T. Hoefler (2025) SPADA: a spatial dataflow architecture programming language. arXiv preprint arXiv:2511.09447. External Links: [Link](https://doi.org/10.48550/arXiv.2511.09447) Cited by: §II.

[^24]: D. Goel, M. C. Heddes, T. Hoefler, and X. Xu (2024) Message communication between integrated computing devices. Patent. Cited by: §III-C, §III-C.

[^25]: O. Goldreich and R. Ostrovsky (1996) Software protection and simulation on oblivious rams. J. ACM 43 (3), pp. 431–473. External Links: ISSN 0004-5411, [Link](https://doi.org/10.1145/233551.233553) Cited by: §III-B1.

[^26]: T. Hoefler, D. Alistarh, T. Ben-Nun, N. Dryden, and A. Peste (2021) Sparsity in Deep Learning: Pruning and growth for efficient inference and training in neural networks. Journal of Machine Learning Research 22 (241), pp. 1–124. External Links: [Link](https://doi.org/10.48550/arXiv.2102.00554) Cited by: §III-B1, §III-B5.

[^27]: T. Hoefler, T. Bonato, D. D. Sensi, S. D. Girolamo, S. Li, M. Heddes, J. Belk, D. Goel, and S. S. Miguel Castro (2022) HammingMesh: A Network Topology for Large-Scale Deep Learning. In Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis (SC'22), External Links: [Link](https://doi.org/10.1109/SC41404.2022.00013) Cited by: §III-C1, §III-C.

[^28]: T. Hoefler, D. Roweth, K. Underwood, R. Alverson, M. Griswold, V. Tabatabaee, M. Kalkunte, S. Anubolu, S. Shen, M. McLaren, A. Kabbani, and S. Scott (2023) Data Center Ethernet and Remote Direct Memory Access: Issues at Hyperscale. IEEE Computer 56 (7), pp. 67–77. External Links: ISSN 1521-9615, [Link](https://doi.org/10.1109/MC.2023.3267568) Cited by: §III-C.

[^29]: T. Hoefler, K. Schramm, E. Spada, K. Underwood, C. Alexander, B. Alverson, P. Bottorff, A. Caulfield, M. Handley, C. Huang, C. Raiciu, A. Kabbani, E. Opsasnick, R. Pan, A. Ran, and R. Sohan (2025) Ultra ethernet's design principles and architectural innovations. External Links: 2508.08906, [Link](https://doi.org/10.48550/arXiv.2508.08906) Cited by: §III-C, §III-C.

[^30]: C. Hong, W. Bao, A. Cohen, S. Krishnamoorthy, L. Pouchet, F. Rastello, J. Ramanujam, and P. Sadayappan (2016) Effective padding of multidimensional arrays to avoid cache conflict misses. SIGPLAN Not. 51 (6), pp. 129–144. External Links: ISSN 0362-1340, [Link](https://doi.org/10.1145/2980983.2908123) Cited by: §III-B1.

[^31]: Z. Hu, S. Shen, T. Bonato, S. Jeaugey, C. Alexander, E. Spada, J. Dinan, J. Hammond, and T. Hoefler (2026) Demystifying nccl: an in-depth analysis of gpu communication protocols and algorithms. External Links: 2507.04786, [Link](https://doi.org/10.48550/arXiv.2507.04786) Cited by: §III-C1.

[^32]: C. Hwang, P. Cheng, R. Dathathri, A. Jangda, S. Maleki, M. Musuvathi, O. Saarikivi, A. Shah, Z. Yang, B. Li, C. Rocha, Q. Zhou, M. Ghazimirsaeed, S. Anantharamu, and J. Jose (2026) MSCCL++: rethinking gpu communication abstractions for ai inference. In Proceedings of the 31st ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2, pp. 1201–1215. External Links: [Link](https://doi.org/10.1145/3779212.3790188) Cited by: §III-C1.

[^33]: A. Ivanov, N. Dryden, T. Ben-Nun, S. Li, and T. Hoefler (2021) Data Movement Is All You Need: A Case Study on Optimizing Transformers. In Proceedings of Machine Learning and Systems 3 (MLSys 2021), External Links: [Link](https://doi.org/10.48550/arXiv.2007.00072) Cited by: §II.

[^34]: N. Jouppi, G. Kurian, S. Li, P. Ma, R. Nagarajan, L. Nai, N. Patil, S. Subramanian, A. Swing, B. Towles, C. Young, X. Zhou, Z. Zhou, and D. A. Patterson (2023) TPU v4: an optically reconfigurable supercomputer for machine learning with hardware support for embeddings. In Proceedings of the 50th Annual International Symposium on Computer Architecture, ISCA '23, New York, NY, USA. External Links: ISBN 9798400700958, [Link](https://doi.org/10.1145/3579371.3589350) Cited by: §V.

[^35]: N. P. Jouppi, C. Young, N. Patil, D. Patterson, G. Agrawal, R. Bajwa, S. Bates, S. Bhatia, N. Boden, A. Borchers, R. Boyle, P. Cantin, C. Chao, C. Clark, J. Coriell, M. Daley, M. Dau, J. Dean, B. Gelb, T. V. Ghaemmaghami, R. Gottipati, W. Gulland, R. Hagmann, C. R. Ho, D. Hogberg, J. Hu, R. Hundt, D. Hurt, J. Ibarz, A. Jaffey, A. Jaworski, A. Kaplan, H. Khaitan, D. Killebrew, A. Koch, N. Kumar, S. Lacy, J. Laudon, J. Law, D. Le, C. Leary, Z. Liu, K. Lucke, A. Lundin, G. MacKean, A. Maggiore, M. Mahony, K. Miller, R. Nagarajan, R. Narayanaswami, R. Ni, K. Nix, T. Norrie, M. Omernick, N. Penukonda, A. Phelps, J. Ross, M. Ross, A. Salek, E. Samadiani, C. Severn, G. Sizikov, M. Snelham, J. Souter, D. Steinberg, A. Swing, M. Tan, G. Thorson, B. Tian, H. Toma, E. Tuttle, V. Vasudevan, R. Walter, W. Wang, E. Wilcox, and D. H. Yoon (2017) In-datacenter performance analysis of a tensor processing unit. In Proceedings of the 44th Annual International Symposium on Computer Architecture, ISCA '17, New York, NY, USA, pp. 1–12. External Links: ISBN 9781450348928, [Link](https://doi.org/10.1145/3079856.3080246) Cited by: §V.

[^36]: A. Kabbani and T. Hoefler (2025) Recycled entropies packet spraying. Patent. Cited by: §III-C.

[^37]: A. R. Karlin, M. S. Manasse, L. Rudolph, and D. D. Sleator (1986) Competitive snoopy caching. In 27th Annual Symposium on Foundations of Computer Science (sfcs 1986), Vol., pp. 244–254. External Links: [Link](https://doi.org/10.1109/SFCS.1986.14) Cited by: §III-B1.

[^38]: M. Khairy, Z. Shen, T. M. Aamodt, and T. G. Rogers (2020) Accel-sim: an extensible simulation framework for validated gpu modeling. Vol.. External Links: [Link](https://doi.org/10.1109/ISCA45697.2020.00047) Cited by: §II.

[^39]: R. Komuravelli, M. D. Sinclair, J. Alsop, M. Huzaifa, M. Kotsifakou, P. Srivastava, S. V. Adve, and V. S. Adve (2015) Stash: have your scratchpad and cache it too. In 2015 ACM/IEEE 42nd Annual International Symposium on Computer Architecture (ISCA), Vol., pp. 707–719. External Links: [Link](https://doi.org/10.1145/2749469.2750374) Cited by: §III-B1.

[^40]: G. Kwasniewski, M. Kabić, M. Besta, J. VandeVondele, R. Solcà, and T. Hoefler (2019) Red-Blue Pebbling Revisited: Near Optimal Parallel Matrix-Matrix Multiplication. In Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis (SC19), External Links: [Link](https://doi.org/10.1145/3295500.3356201) Cited by: §III-B1.

[^41]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. Gonzalez, H. Zhang, and I. Stoica (2023) Efficient memory management for large language model serving with pagedattention. In Proceedings of the 29th Symposium on Operating Systems Principles, SOSP '23, New York, NY, USA, pp. 611–626. External Links: ISBN 9798400702297, [Link](https://doi.org/10.1145/3600006.3613165) Cited by: §III-A.

[^42]: S. Lie (2023) Cerebras architecture deep dive: first look inside the hw/sw co-design for deep learning. IEEE Micro 43 (3), pp. 30–41. External Links: [Link](https://doi.org/10.1109/MM.2023.3262524) Cited by: §II, §V.

[^43]: E. Lindholm, J. Nickolls, S. Oberman, and J. Montrym (2008) NVIDIA tesla: a unified graphics and computing architecture. IEEE Micro 28 (2), pp. 39–55. External Links: ISSN 0272-1732, [Link](https://doi.org/10.1109/MM.2008.31) Cited by: §II.

[^44]: J. D. Little (1961) A proof for the queuing formula: $L=\lambda W$. Operations Research 9 (3), pp. 383–387. External Links: [Link](https://doi.org/10.1287/opre.9.3.383) Cited by: §III-B3.

[^45]: W. Luo, R. Fan, Z. Li, D. Du, Q. Wang, and X. Chu (2024) Benchmarking and Dissecting the Nvidia Hopper GPU Architecture. In 2024 IEEE International Parallel and Distributed Processing Symposium (IPDPS), Vol., Los Alamitos, CA, USA, pp. 656–667. External Links: ISSN, [Link](https://doi.org/10.1109/IPDPS57955.2024.00064) Cited by: §V.

[^46]: T. Marinelli, J. I. Gómez Pérez, C. Tenllado, and F. Catthoor (2023) COMPAD: a heterogeneous cache-scratchpad cpu architecture with data layout compaction for embedded loop-dominated applications. J. Syst. Archit. 145 (C). External Links: ISSN 1383-7621, [Link](https://doi.org/10.1016/j.sysarc.2023.103022) Cited by: §III-B1, §III-B1.

[^47]: Message Passing Interface Forum (2023) MPI: a message-passing interface standard, version 4.1. External Links: [Link](https://www.mpi-forum.org/docs/mpi-4.1/mpi41-report.pdf) Cited by: §II.

[^48]: F. Nina Paravecino, M. E. Davies, A. D. Kulkarni, M. A. Raihan, A. More, A. Ankit, T. Hoefler, and D. C. Burger (2024) Assigning workloads to physical resources in spatial architectures. Patent Application. Cited by: §II, §III-B1.

[^49]: NVIDIA Corporation (2024) NVIDIA blackwell architecture technical overview: unlocking the next era of generative ai. Note: Introduces the NVFP4 format and 5th-generation Tensor Cores with microscopic scaling. External Links: [Link](https://www.nvidia.com/en-us/data-center/dgx-b200/) Cited by: §III-A.

[^50]: NVIDIA Corporation (2026) Parallel thread execution (ptx) isa version 9.2. NVIDIA Corporation. External Links: [Link](https://docs.nvidia.com/cuda/parallel-thread-execution/index.html) Cited by: §II.

[^51]: NVIDIA Corporation (2026) Parallel thread execution (ptx) isa, version 9.2. NVIDIA Corporation. Note: Available at https://docs.nvidia.com/cuda/parallel-thread-execution/index.html Cited by: §V.

[^52]: Open Compute Project Foundation (2023) OCP microscaling formats (mx) specification v1.0. Technical report OCP MX Alliance. External Links: [Link](https://doi.org/10.48550/arXiv.2310.10537) Cited by: §III-A, §III-B4.

[^53]: C. Payne, J. Smith, and M. Hernandez (2026) Colossus at one gigawatt: inside the new ai infrastructure race for power, compute, and control. White Paper ResearchGate. Cited by: §I.

[^54]: R. Prabhakar, R. Sivaramakrishnan, D. Gandhi, Y. Du, M. Wang, X. Song, K. Zhang, T. Gao, A. Wang, X. Li, Y. Sheng, J. Brot, D. Sokolov, A. Vivek, C. Leung, A. Sabnis, J. Bai, T. Zhao, M. Gottscho, D. Jackson, M. Luttrell, M. K. Shah, Z. Chen, K. Liang, S. Jain, U. Thakker, D. Huang, S. Jairath, K. J. Brown, and K. Olukotun (2024) SambaNova sn40l: scaling the ai memory wall with dataflow and composition of experts. In Proceedings of the 2024 57th IEEE/ACM International Symposium on Microarchitecture, MICRO '24, pp. 1353–1366. External Links: [Link](https://doi.org/10.1109/MICRO61859.2024.00100) Cited by: §II.

[^55]: Qwen,:, A. Yang, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Li, D. Liu, F. Huang, H. Wei, H. Lin, J. Yang, J. Tu, J. Zhang, J. Yang, J. Yang, J. Zhou, J. Lin, K. Dang, K. Lu, K. Bao, K. Yang, L. Yu, M. Li, M. Xue, P. Zhang, Q. Zhu, R. Men, R. Lin, T. Li, T. Tang, T. Xia, X. Ren, X. Ren, Y. Fan, Y. Su, Y. Zhang, Y. Wan, Y. Liu, Z. Cui, Z. Zhang, and Z. Qiu (2025) Qwen2.5 technical report. External Links: 2412.15115, [Link](https://doi.org/10.48550/arXiv.2412.15115) Cited by: §IV.

[^56]: S. Rajbhandari, J. Rasley, O. Ruwase, and Y. He (2020) ZeRO: memory optimizations toward training trillion parameter models. In Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis, SC '20. External Links: ISBN 9781728199986, [Link](https://doi.org/10.1109/SC41405.2020.00024) Cited by: §III-C1.

[^57]: P. Rajhavan and M. Snir (1994) Memory versus randomization in on-line algorithms. IBM Journal of Research and Development 38 (6), pp. 683–707. External Links: [Link](https://doi.org/10.1147/rd.386.0683) Cited by: §III-B1.

[^58]: A. Rico, S. Pareek, J. Cabezas, D. Clarke, B. Ozgul, F. Barat, Y. Fu, S. Münz, D. Stuart, P. Schlangen, P. Duarte, S. Date, I. Paul, J. Weng, S. Santan, V. Kathail, A. Sirasao, and J. Noguera (2024) AMD xdna npu in ryzen ai processors. IEEE Micro 44 (6), pp. 73–82. External Links: ISSN 0272-1732, [Link](https://doi.org/10.1109/MM.2024.3423692) Cited by: §II.

[^59]: G. Rivera and C. Tseng (1998) Data transformations for eliminating conflict misses. In Proceedings of the ACM SIGPLAN 1998 Conference on Programming Language Design and Implementation, PLDI '98, New York, NY, USA, pp. 38–49. External Links: ISBN 0897919874, [Link](https://doi.org/10.1145/277650.277661) Cited by: §III-B1.

[^60]: K. Roy, A. Kosta, T. Sharma, S. Negi, D. Sharma, U. Saxena, S. Roy, A. Raghunathan, Z. Wan, S. Spetalnick, C. Liu, and A. Raychowdhury (2025) Breaking the memory wall: next-generation artificial intelligence hardware. Frontiers in Science Volume 3 - 2025. External Links: [Link](https://doi.org/10.3389/fsci.2025.1611658), ISSN 2813-6330 Cited by: §II.

[^61]: P. Scheffler, F. Zaruba, F. Schuiki, T. Hoefler, and L. Benini (2023) Sparse Stream Semantic Registers: A Lightweight ISA Extension Accelerating General Sparse Linear Algebra. IEEE Trans. Parallel Distrib. Syst. 34 (12), pp. 3147–3161. External Links: [Link](https://doi.org/10.1109/TPDS.2023.3323497) Cited by: §III-B1.

[^62]: J. Shah, G. Bikshandi, Y. Zhang, V. Thakkar, P. Ramani, and T. Dao (2024) FlashAttention-3: fast and accurate attention with asynchrony and low-precision. In Proceedings of the 38th International Conference on Neural Information Processing Systems, NIPS '24, Red Hook, NY, USA. External Links: ISBN 9798331314385, [Link](https://doi.org/10.48550/arXiv.2407.08608) Cited by: item 3, §V.

[^63]: N. Shazeer, A. Mirhoseini, K. Maziarz, A. Davis, Q. V. Le, G. E. Hinton, and J. Dean (2017) Outrageously large neural networks: the sparsely-gated mixture-of-experts layer.. In ICLR (Poster), External Links: [Link](https://doi.org/10.48550/arXiv.1701.06538) Cited by: item 3, §III-A.

[^64]: M. Shoeybi, M. Patwary, R. Puri, P. LeGresley, J. Casper, and B. Catanzaro (2020) Megatron-lm: training multi-billion parameter language models using model parallelism. External Links: 1909.08053, [Link](https://doi.org/10.48550/arXiv.1909.08053) Cited by: §III-C1.

[^65]: A. J. Smith (1987) Line (block) size choice for cpu cache memories. IEEE Trans. Comput. 36 (9), pp. 1063–1076. External Links: ISSN 0018-9340, [Link](https://doi.org/10.1109/TC.1987.5009537) Cited by: §III-B1.

[^66]: H. Stengel, J. Treibig, G. Hager, and G. Wellein (2015) Quantifying performance bottlenecks of stencil computations using the execution-cache-memory model. In Proceedings of the 29th ACM on International Conference on Supercomputing, ICS '15, New York, NY, USA, pp. 207–216. External Links: ISBN 9781450335591, [Link](https://doi.org/10.1145/2751205.2751240) Cited by: §III-B1.

[^67]: T. R. Sumers, S. Yao, K. Narasimhan, and T. L. Griffiths (2024) Cognitive architectures for language agents. External Links: 2309.02427, [Link](https://doi.org/10.48550/arXiv.2309.02427) Cited by: item 4.

[^68]: X. Tao, J. Pang, J. Xu, and Y. Zhu (2021) Compiler-directed scratchpad memory data transfer optimization for multithreaded applications on a heterogeneous many-core architecture. The Journal of Supercomputing 77, pp. 14502 – 14524. External Links: [Link](https://doi.org/10.1007/s11227-021-03861-1) Cited by: §III-B1.

[^69]: R. Thakur, R. Rabenseifner, and W. Gropp (2005) Optimization of collective communication operations in mpich. Int. J. High Perform. Comput. Appl. 19 (1), pp. 49–66. External Links: ISSN 1094-3420, [Link](https://doi.org/10.1177/1094342005051521) Cited by: §III-C1, §III-C1.

[^70]: P. Tillet, H. T. Kung, and D. Cox (2019) Triton: an intermediate language and compiler for tiled neural network computations. In Proceedings of the 3rd ACM SIGPLAN International Workshop on Machine Learning and Programming Languages, MAPL 2019, New York, NY, USA, pp. 10–19. External Links: ISBN 9781450367196, [Link](https://doi.org/10.1145/3315508.3329973) Cited by: §II, §V.

[^71]: Ultra Ethernet Consortium (2024) Ultra ethernet site architecture specification v1.0. Linux Foundation. Note: Defines the UEC Transport (UET) layer, Physical layer, and Software stack for AI/HPC. External Links: [Link](https://ultraethernet.org/specifications/) Cited by: §III-C, §III-C.

[^72]: K. Vaidyanathan, W. Huang, S. Narravula, and D. K. Panda (2007) Benefits of i/o acceleration technology (i/oat) in clusters. In IEEE International Symposium on Performance Analysis of Systems and Software (ISPASS), pp. 220–229. External Links: [Link](https://doi.org/10.1109/ISPASS.2007.363752) Cited by: §II.

[^73]: D. Van Essendelft, P. Wingo, T. Jordan, and R. Smith (2025) A system level compiler for massively-parallel, spatial, dataflow architectures. arXiv preprint arXiv:2506.15875. External Links: [Link](https://doi.org/10.48550/arXiv.2506.15875) Cited by: §II.

[^74]: S. Williams, A. Waterman, and D. Patterson (2009) Roofline: an insightful visual performance model for multicore architectures. Commun. ACM 52 (4), pp. 65–76. External Links: ISSN 0001-0782, [Link](https://doi.org/10.1145/1498765.1498785) Cited by: §III-B7.

[^75]: T. Wolf, L. Debut, V. Sanh, J. Chaumond, C. Delangue, A. Moi, P. Cistac, T. Rault, R. Louf, M. Funtowicz, J. Davison, S. Shleifer, P. von Platen, C. Ma, Y. Jernite, J. Plu, C. Xu, T. Le Scao, S. Gugger, M. Drame, Q. Lhoest, and A. Rush (2020) Transformers: state-of-the-art natural language processing. In Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing: System Demonstrations, Q. Liu and D. Schlangen (Eds.), Online, pp. 38–45. External Links: [Link](https://doi.org/10.18653/v1/2020.emnlp-demos.6) Cited by: §III-A.

[^76]: Wm. A. Wulf and S. A. McKee (1995) Hitting the memory wall: implications of the obvious. SIGARCH Comput. Archit. News 23 (1), pp. 20–24. External Links: ISSN 0163-5964, [Link](https://doi.org/10.1145/216585.216588) Cited by: §II.

[^77]: T. Zadouri, M. Hoehnerbach, J. Shah, T. Liu, V. Thakkar, and T. Dao (2026) FlashAttention-4: algorithm and kernel pipelining co-design for asymmetric hardware scaling. External Links: 2603.05451, [Link](https://doi.org/10.48550/arXiv.2603.05451) Cited by: §V.

[^78]: Y. Zhao, A. Gu, R. Varma, L. Luo, C. Huang, M. Xu, L. Wright, H. Shojanazeri, M. Ott, S. Shleifer, A. Desmaison, C. Balioglu, P. Damania, B. Nguyen, G. Chauhan, Y. Hao, A. Mathews, and S. Li (2023) PyTorch fsdp: experiences on scaling fully sharded data parallel. Proc. VLDB Endow. 16 (12), pp. 3848–3860. External Links: ISSN 2150-8097, [Link](https://doi.org/10.14778/3611540.3611569) Cited by: §III-C1.

[^79]: L. Zheng, L. Yin, Z. Xie, C. Sun, J. Huang, C. H. Yu, S. Cao, C. Kozyrakis, I. Stoica, J. E. Gonzalez, C. Barrett, and Y. Sheng (2024) SGLang: efficient execution of structured language model programs. In Proceedings of the 38th International Conference on Neural Information Processing Systems, NIPS '24, Red Hook, NY, USA. External Links: ISBN 9798331314385, [Link](https://doi.org/10.48550/arXiv.2312.07104) Cited by: §III-A.

[^80]: A. N. Ziogas, G. Kwasniewski, T. Ben-Nun, T. Schneider, and T. Hoefler (2022) Deinsum: Practically I/O Optimal Multilinear Algebra. In Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis (SC'22), External Links: [Link](https://doi.org/10.1109/SC41404.2022.00018) Cited by: §III-B1.
