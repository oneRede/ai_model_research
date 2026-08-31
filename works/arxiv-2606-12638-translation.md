---
sourceTitle: 'Eidola: Modeling Multi-GPU Network Communication Traffic in Distributed
  AI Workloads'
sourceUrl: https://arxiv.org/html/2606.12638v1
sourceRequestedUrl: https://arxiv.org/html/2606.12638v1
adapter: generic
capturedAt: '2026-08-31T10:18:39.198Z'
conversionMethod: defuddle
kind: generic/article
sourceLanguage: en
pipelineRunId: batch-20260831-181745
pipelineSource: translate/batch-20260831-181745/works-ready/arxiv-2606-12638-translation.md
---
# Eidola: 建模分布式 AI 工作负载中的多 GPU 网络通信流量

Ranganath Selagamsetty email: [selagamsetty@wisc.edu](mailto:selagamsetty@wisc.edu) 单位: 威斯康星大学麦迪逊分校，威斯康星州麦迪逊，美国, Matthew Poremba email: [Matthew.Poremba@amd.com](mailto:Matthew.Poremba@amd.com) 单位: AMD 研究与高级开发部，华盛顿州贝尔维尤，美国, Bradford Beckmann email: [brad.beckmann@amd.com](mailto:brad.beckmann@amd.com) 单位: AMD 研究与高级开发部，华盛顿州贝尔维尤，美国, Joshua San Miguel email: [jsanmiguel@wisc.edu](mailto:jsanmiguel@wisc.edu) 单位: 威斯康星大学麦迪逊分校，威斯康星州麦迪逊，美国 and Mikko Lipasti email: [mikko@engr.wisc.edu](mailto:mikko@engr.wisc.edu) 单位: 威斯康星大学麦迪逊分校，威斯康星州麦迪逊，美国

©, 2026

###### 摘要

随着分布式 AI 工作负载规模的增长，多 GPU 系统已成为训练大型模型的关键基础设施。内核融合（kernel fusion）和通信与计算重叠等技术虽能减少延迟，但也引入了不规则的瞬态流量模式，现有工具难以建模。这些技术严重依赖细粒度同步和点对点（peer-to-peer）通信，对互连带宽和延迟造成显著压力。

在本工作中，我们提出 Eidola（**源自希腊语，意为"幻影/残像"**），这是 gem5 模拟框架的可扩展扩展，支持 GPU 间通信流量的详细建模。该扩展支持大规模多 GPU 系统，因为我们的 GPU 模型充当简洁的幻影（eidolon），仅模拟流量建模所需的最小特征。Eidola 使用来自真实应用的带标注时序剖析（timing profile）来模拟具有周期级精度的点对点 GPU 写操作。这使研究人员能够在大规模多 GPU 配置中模拟和分析同步行为。该模拟器支持可配置的每 GPU 流量模式，并能在不同通信场景下进行隔离性能分析。

我们通过重现融合内核执行中的变异性（variability），以及实现受 SyncMon 启发的同步机制来证明 Eidola 的有效性，确认了轮询（polling）相关内存流量的减少。我们的结果表明，Eidola 为研究 GPU 间通信提供了灵活且可扩展的平台，并支持现代分布式 GPU 系统中的架构探索。

###### 关键词

计算机架构研究、gem5、插桩、多 GPU 系统

## 1. 引言

对大规模机器学习模型日益增长的需求开启了多尺度图形处理单元（GPU）计算的时代 [^10] [^33]，推动系统设计向百亿亿次级资源迈进。Transformer 和大语言模型（LLM）的参数量持续增长，推高了训练所需的计算和通信需求 [^23]。虽然通过增加 GPU 资源进行横向扩展可以帮助缓解训练负担，但由于内核启动开销、GPU 间同步瓶颈和网络引入的延迟，通常会观察到收益递减。简单地增加更多 GPU 并不能保证成比例的加速，这突显了对架构和软件优化的需求，以更好地利用可用并行性。

缓解这些开销的一个有前景的策略是内核融合（kernel fusion），即将连续的计算和通信操作组合在一起，以减少调度延迟并提高资源利用率 [^46] [^48] [^41] [^29] [^49]。这种方法的一个最新例子是融合 GEMV+AllReduce 内核 [^29]，它将通用矩阵向量乘法（GEMV，General Matrix-Vector multiplication）与 AllReduce 集合通信操作合并。该技术通过重叠计算与通信来减少启动开销。图 1 展示了融合 GEMV+AllReduce 内核在四 GPU 系统上执行的时间线剖析。在理想场景中，所有 GPU 在内核执行的大部分时间里都在执行计算输出瓦片（tile）结果所需的算术计算，这体现在所有 GPU 的时间线主要为绿色。这是理想状态，因为没有 GPU 在自旋等待（spin-wait）标志更新上花费过多执行时间，如图 1c 中突出显示的短红色片段所示。

![Refer to caption](imgs/img-001-good_execution.png)

Refer to caption

![Refer to caption](imgs/img-002-bad_execution.png)

Refer to caption

然而，尽管各 GPU 的工作负载对称，运行时行为的变异性仍会由于瞬态网络流量和争用（contention）导致性能不平衡。图 2 展示了同一融合 GEMV+AllReduce 内核在相同四 GPU 系统上的另一次启动实例。尽管在相同硬件上运行相同内核，但各 GPU 在内核代码不同区域花费的时间分布差异很大。与图 1 类似，图 2b 显示了所有四个 GPU 的时间线剖析全局视图。但与图 1 不同的是，GPU 2 和 GPU 3 不再表现出理想行为。融合 GEMV+AllReduce 内核执行时间的大部分花费在自旋等待来自对等 GPU 的标志写更新上，这体现在剖析中的大片红色时期。由于运行时特性的变异性，多 GPU 系统在设备间经历负载不均衡（load imbalance），导致内核执行时间延长 [^7] [^43]。

随着融合内核变得越来越普遍 [^46] [^29] [^48] [^41] [^49]，迫切需要能够准确建模和评估这些行为的架构工具。现有的 GPU 模拟器，包括 gem5 [^6] 和 gem5-gpu [^28]，为微架构研究提供了周期级精度，但缺乏对多 GPU 系统及其相关通信动态的原生支持。这一差距限制了研究人员在分布式训练工作负载背景下探索 GPU 设计权衡的能力。

在本工作中，我们做出以下贡献：

- 一项表征研究，揭示了多 GPU 系统上融合内核执行中的性能变异性。
- Eidola，gem5 模拟器的可扩展扩展，支持具有可配置通信拓扑和流量模式的多 GPU 配置。
- 一个案例研究，实现了最近 GPU 微架构工作 SyncMon 的显著特征。
- 可扩展性研究，突显了评估在数十到数百个 GPU 系统上执行的多 GPU 内核时的次线性模拟时间。

我们的扩展 Eidola 通过结合时序和流量剖析支持每 GPU 分析。在我们的研究中，这些剖析来自真实应用，但我们的框架也可以使用概率模型合成生成的剖析。这使研究人员能够在受控的周期级环境中评估多 GPU 流量对单个 GPU 性能的架构影响。本工作为分布式 GPU 系统中的未来架构探索奠定了基础，特别是在机器学习训练流水线持续扩展的背景下。

论文的其余部分组织如下。第 2 节提供有关 gem5 模拟器、目标工作负载以及机器学习系统训练和插桩周期的背景知识。第 3 节描述 Eidola 的设计和实现。第 4 节展示实验结果，随后是第 5 节的案例研究。第 6 节讨论相关工作，第 7 节确定未来研究方向。第 8 节以我们工作的总结作为结论。

## 2. 背景

本节提供必要的背景知识以理解我们的工作。在 2.1 节中，我们描述 gem5 模拟框架，它是我们扩展的基础。2.2 节介绍目标工作负载特征，重点关注多 GPU 系统中常用的融合计算-通信内核，并讨论这些内核如何依赖细粒度 GPU 间同步。最后，2.3 节概述 GPU 集群中的典型训练和性能剖析工作流，强调运行时插桩如何生成我们方法所利用的时序信息。

### 2.1. gem5 模拟器

gem5-gpu 模拟器 [^28] 最初扩展了 gem5 模拟基础设施 [^6]，以建模结合 CPU 和 GPU 的异构系统。该工具通过将 gem5 与 GPGPU-Sim [^5] 耦合构建而成，支持紧密集成 CPU-GPU 架构的全系统模拟，支持内存层次结构、一致性协议和系统级交互的详细建模。在过去十年中，gem5 由于其周期级精度、模块化和社区支持，已成为跨领域架构研究的基础平台，包括缓存一致性（cache coherence）[^14]、内存系统 [^9]、互连 [^21] [^27] 和新兴加速器 [^8] [^17]。

上游 gem5 提供现代 AMD GPU 架构的高保真模型，包含详细的执行流水线、SIMT（单指令多线程）调度、内存子系统行为和互连集成。这些模型已经过严格验证，并与来自真实 AMD 硬件的经验性能测量相互印证，使研究人员对其准确性充满信心 [^30] [^31] [^35]。因此，gem5 使研究人员能够在真实的模拟环境中评估架构修改，使其成为研究异构系统中低级微架构特性和系统级交互的性能影响的强大工具。我们基于 gem5 构建，扩展其多 GPU 模拟能力，并更好地建模现代分布式机器学习工作负载中观察到的复杂通信模式。

### 2.2. 多 GPU 系统的融合内核

为了缓解分布式机器学习工作负载中由内核启动开销和 GPU 间同步引起的性能瓶颈，最近的工作探索了计算和通信原语的融合。值得注意的是，[^29] 提出了一种新颖的融合内核，将通用矩阵-向量乘法（GEMV）操作与 AllReduce 集合通信步骤结合起来。GEMV 内核执行密集线性代数操作，将矩阵与向量相乘并累加结果。相比之下，AllReduce 操作是一种分布式通信原语，在多个 GPU 之间聚合值，然后将聚合结果广播回所有参与者。

这些内核在自回归 Transformer 模型（如 ChatGPT、LLaMA2 [^44] 和 Megatron-LM [^40]）中至关重要，这些模型严重依赖重复的矩阵运算和模型参数的全局同步。所提出的 GEMV+AllReduce 融合减少了这些操作作为单独内核启动时通常遇到的调度和同步延迟。融合内核在深度学习工作负载（如 Transformer 训练）中特别有益，因为这些工作负载需要细粒度操作和跨 GPU 的频繁同步。

图 3. 融合 GEMV+AllReduce 内核的伪代码。右侧的彩色块与图 1 和图 2 的颜色协调一致。

该论文的一个关键架构洞察是使用 AMD 的外部全局内存互连（xGMI，external Global Memory Interconnect）来实现 GPU 之间的点对点通信。在这种融合内核设计中，GPU 间同步通过 xGMI 写操作管理，其中一个 GPU 直接写入对等 GPU 的内存空间。这些写操作针对特定的标志变量（flag variable），然后在轻量级控制循环中轮询这些变量以控制后续操作的控制流。这通过在 GPU 之间实现细粒度、低延迟的信号传递来消除代价高昂的往返同步协议。因此，GPU 可以以最小的中断协调融合内核的执行进度，实现更好的计算与通信重叠并减少集群中的空闲时间。图 3 展示了融合 GEMV+AllReduce 内核的关键步骤。第 2-5 行表示，内核首先计算远程 GPU 所需输出瓦片的部分和。完成后，每个工作组（workgroup）向对等 GPU 写入标志更新以指示完成，如第 7 行所示。然后，每个工作组继续计算将由执行 GPU 规约的部分和。这些计算结果本地存储在执行 GPU 上。本地 GPU 现在必须等待所有远程 GPU 计算本地 GPU 所需的部分瓦片，并等待标志更新指示完成，如第 3 行所示。一旦收到信号，本地 GPU 可以执行规约以确定输出瓦片的最终结果（第 17 行）并将结果广播到所有 GPU（第 18 行）。

通过 xGMI 的 GPU 间通信在 GPU 内存层次结构内运行，该层次结构组织成多个缓存层并实现基于目录（directory）的缓存一致性。每个计算单元（CU，Compute Unit）包含私有 L1 缓存，服务本地内存访问和指令。这些 L1 缓存连接到共享 L2 缓存，根据 GPU 架构，该缓存可能在多个 CU 之间部分或完全共享。L2 缓存在 L1 缓存之间维护一致性，并与目录接口，目录充当设备的全局一致性管理器。目录跟踪缓存行的所有权和共享状态，协调 GPU 内部缓存、设备内存以及对等 GPU 或 CPU 等外部代理之间的内存请求。

在 [^29] 中，用于 GPU 间协调的同步元素或标志变量被指定为非缓存（non-cacheable）内存位置。将这些区域视为非缓存确保更新立即在设备间可见，无需通过 L1 或 L2 缓存进行显式失效或一致性流量。当对等 GPU 向轮询 GPU 的内存空间发出 xGMI 写操作时，该请求通过 xGMI 结构定向到目标 GPU 的缓存目录。目录相对于来自本地 GPU 的任何待处理轮询读操作原子地记录更新，确保后续访问观察到最新的标志值。

这种行为由 rocSHMEM 促成，rocSHMEM 是由 AMD 和 AMD Research 开发的 GPU 驻留通信运行时，通过类似 OpenSHMEM 的接口提供以 GPU 为中心的网络 [^11]。rocSHMEM 直接从 GPU 内核暴露单边通信（one-sided communication）原语，如 put、get 和原子操作，允许线程在没有主机干预的情况下执行细粒度数据移动和同步。它在 xGMI 互连之上实现这些原语，支持设备速度的内核内通信和跨 GPU 同步。该库在所有参与 GPU 之间分配单个对称堆（symmetric heap），驻留在每个设备的内存空间中，这确保了统一的地址布局并简化了分布式内核中的指针算术。通过将通信集成到 GPU 执行模型中，rocSHMEM 降低了代码复杂性，并允许计算和通信阶段更紧密地耦合，其中进度信号和数据交换在单次启动内持续发生。

该机制在 GPU 之间提供高效且一致的信号传递路径。通过避免通过 CPU 或主机内存子系统的往返同步，xGMI 写操作支持设备速度的细粒度协调。写操作在缓存目录级别透明地完成，简化了轮询 GPU 内存层次结构中的一致性管理，同时维护同步所需的原子性和顺序保证。因此，GPU 可以通过低延迟的点对点写操作交换进度信号，支持有效重叠计算和通信的紧密耦合融合内核。

虽然这种机制在多个 GPU 之间提供了对程序员透明的通信，但它也引入了新的架构复杂性，使用现有工具难以分析。xGMI 事务、缓存目录更新和轮询行为的精确时序直接影响 GPU 利用率、同步效率以及隐藏通信延迟的能力。这些交互中的微小变化可能导致总体吞吐量和扩展行为的可测量差异，特别是在紧密耦合的工作负载（如融合 GEMV+AllReduce [^29]）中。捕捉这些细微差别需要在细粒度上建模 GPU 内微架构事件和 GPU 间通信流量的模拟框架。

这种融合计算和同步的紧密集成方法突显了在现代多 GPU 系统中建模微架构行为和互连流量的重要性。然而，周期级模拟器尚未完全支持这种融合通信模式，这促使我们扩展 gem5 以在真实且可配置的模拟环境中捕捉这些交互。

### 2.3. GPU 集群上的训练周期

大规模训练现代机器学习和人工智能模型遵循一个迭代生命周期，该周期结合了模型设计、大规模部署和持续性能调优。典型工作流从模型构建和数据准备开始，然后是跨多 GPU 或多节点集群的分布式训练。每个训练迭代执行前向传播（forward pass）以计算激活值和反向传播（backward pass）以传播梯度，这两者在多个 GPU 上高度并行化。分布式数据并行（data-parallel）训练框架（如 PyTorch Distributed [^19]、Horovod [^39] 和 DeepSpeed [^32]）通过集合通信操作管理梯度同步，该操作在设备间聚合部分结果。

图 4. 大规模 GPU 集群训练的迭代优化周期。工作流包括（1）基线工作负载的测量和性能剖析，（2）代表性内核的插桩和受控扰动，（3）结果性能特征的数据收集和分析，以及（4）经过验证的优化在集群中的部署。蓝色突出显示的阶段对应于 Eidola 通过支持受控重放和 GPU 间通信行为建模来促进分析的阶段。

大规模系统（如 NVIDIA DGX SuperPODs [^24] 或 AMD Instinct™ MI300 集群 [^1]）依赖高带宽、低延迟的互连来缓解 GPU 间通信，因为模型大小和数据集复杂性不断增长。然而，由于内核启动延迟、设备间负载不均衡以及底层网络拓扑引入的可变通信延迟等因素，扩展效率低下的问题仍然存在 [^43]。即使在看似同质的环境中，互连结构内的争用和 GPU 之间的微妙运行时差异也可能导致节点间的性能变异性 [^37] [^51]。这些非确定性来源影响收敛时间、降低吞吐量，并使调度和性能预测复杂化。

性能剖析（profiling）是应对这些挑战的关键步骤 [^34] [^2]。在分布式训练期间，运行时性能剖析工具（如 NVIDIA Nsight™ Systems [^25]、ROCm Profiler [^36] 和 PyTorch Profiler [^16]）用于测量 GPU 利用率、通信延迟和内核执行时序 [^18] [^15] [^22] [^50]。这些测量帮助开发人员识别效率低下问题，如工作负载不平衡、过度同步等待或通信瓶颈。收集的数据还为超参数调优、数据分区和内核融合策略提供信息，这些策略可以显著提高硬件利用率并减少总训练时间。性能剖析还为基于模拟的性能建模提供了经验基础，允许研究人员在硬件实现之前探索新的架构优化。这可以是在模拟期间调优合成流量生成器 [^4] [^26] [^47] [^13] 的形式，或者如本工作所做的，重放真实流量模式 [^3] [^20]。

图 4 展示了这一迭代优化周期。在初始训练部署之后，开发人员首先执行测量和性能剖析，以识别内核和系统级别的性能瓶颈。这些观察促使对特征工作负载进行有针对性的插桩，其中隔离特定的通信或同步行为，在某些情况下故意扰动以研究其影响。然后收集和分析生成的执行轨迹（trace），以了解低级效应（如 GPU 间通信延迟或同步延迟）如何传播到整体训练性能。一旦验证，从这一过程得出的优化就会在整个计算集群中部署，完成周期。

Eidola 旨在促进此工作流的前三个阶段。通过利用轻量级时序剖析并支持 GPU 间通信事件的受控重放，Eidola 允许研究人员系统地研究通信时序和同步行为的影响，而无需在大规模硬件上重复执行。特别是，在受控的周期级模拟环境中扰动通信时序的能力支持细粒度分析，补充了传统性能剖析工具。这使 Eidola 成为经验测量和架构探索之间的实用桥梁，支持在大规模部署之前快速迭代以通信为中心的优化。

通过准确捕捉在真实多 GPU 工作负载中观察到的时序和同步模式，性能剖析使研究人员能够构建分布式训练行为的真实模型。这些模型对于评估针对 GPU 间通信、内存层次结构设计和集合操作效率的架构提案至关重要。随着 GPU 集群继续向百亿亿次级性能扩展，性能剖析和建模仍然是理解和优化 AI 训练堆栈各层计算与通信交互的核心。

## 3. Eidola

本节描述 Eidola 在 gem5 模拟框架中的设计和实现。我们在 3.1 节中首先介绍设置内核（setup kernel）的使用，该内核在研究的主内核之前启动，以使用时序和通信信息预填充模拟器端的数据结构。然后我们在 3.2 节中讨论其他设计考虑，概述我们在开发过程中探索的替代方法，并突出显示 gem5 未来用户应注意的关键限制。这些章节共同详细说明了 Eidola 的核心机制和在其集成过程中获得的实践洞察。

### 3.1. 通过设置内核注册写操作

在大规模 GPU 工作负载的典型训练生命周期中，运行时性能剖析是性能调优和优化的组成部分。在此过程中收集的时序剖析或合成生成的模式可以直接用于指导模拟研究。具体来说，这些剖析捕捉 GPU 间通信行为，包括融合计算-通信内核期间发生的点对点写操作。通过为每个写操作标注其对应的时间戳，收集的跟踪（trace）提供了关于 GPU 何时以及如何交换数据的详细洞察。

对于本工作中检查的融合 GEMV+AllReduce 内核，仅需要点对点写操作的时间戳即可重建真实的 GPU 间同步行为。对于其他分布式工作负载，用户可以选择以更高粒度收集时序信息，包括额外的通信事件或内存操作，具体取决于所需的建模保真度。这种灵活性使模拟器能够适应广泛的用例，从快速近似建模到多 GPU 通信动态的高度详细的周期级分析。

为了将这些通信事件注入模拟，我们引入了新的 GPU 伪操作（pseudo op）register\_write，如图 5 所示。该函数被插入到主计算内核启动之前的应用中，并被模拟器识别为设置阶段的一部分。在模拟期间，此设置内核以功能模式（functional mode）而非详细时序模式（detailed timing mode）执行。设置内核（或多个设置内核，如果有多个写操作要注册）的唯一目的是预加载模拟器，提供有关将在主内核详细模拟期间执行的即将到来的 GPU 间写操作的信息。

图 5. 显示所提出设置内核实现细节的代码片段。

register\_write 函数接受四个参数：addr、data、size 和 wakeupTime。addr 参数指定模拟写操作的目标地址，data 保存要写入的值，size 指示以字节为单位的写入宽度（范围从一到八字节）。wakeupTime 参数定义内核启动后应发出写操作的时间偏移（以纳秒为单位）。在运行时，这些参数由模拟器读取并存储在队列中，按 wakeupTime 排序。这些时间戳根据 gem5 配置中定义的设备时钟频率转换为周期。

我们使用数据结构扩展模拟器，以在写跟踪表（WTT，Write Tracking Table）中维护所有待处理的写操作，实现为按 wakeupTime 排序的优先队列（priority queue）。注册写操作时，它会根据其 wakeupTime 插入到 WTT 中的位置，确保最早的写操作首先处理。在主内核模拟期间，在每个模拟周期滴答上轮询 WTT 的头部。如果当前模拟时间小于头部条目的 wakeupTime，模拟器只需前进到下一个周期，产生可忽略的运行时开销（每个周期只有一次比较）。当模拟时间达到或超过 wakeupTime 时，头部队列中具有相同时间戳的所有写条目都会被弹出并作为 xGMI 写操作执行。这些事件以常数时间处理，因为同时写操作的数量通常很小且受参与 GPU 数量限制。这种基于优先队列的设计确保了时间准确性和效率，允许用户以任意顺序注册写操作。这意味着对 register\_write() 的顺序调用不需要对应于其执行的时间顺序。通过将注册与执行解耦，该机制允许以最小的模拟开销灵活建模 GPU 间通信模式。

如上所述，当主内核进入详细时序模式时，模拟器开始在每个模拟周期轮询 WTT。一旦当前模拟时间达到与下一个待处理事件相关的 wakeupTime，模拟器代表模拟的 GPU 发出相应的 xGMI 写操作。写事务在缓存目录级别完成，准确反映 2.2 节中描述的硬件行为，其中点对点写操作原子地更新非缓存内存区域，无需往返确认。完成后，接收 GPU 的内存状态更新以反映新的标志值。当接收 GPU 随后轮询此地址时，检测到更新的数据并传播到请求的 CU。

该实现提供了对 rocSHMEM [^11] 中采用的低延迟单边通信语义的忠实模拟，其中内核内同步原语依赖于直接 xGMI 写操作而非主机介导的消息传递。通过在周期粒度上建模这些事件并维护高效的 WTT 结构，模拟器实现了时间保真度和可扩展性，支持研究在单个融合内核执行中重叠计算和通信的紧密耦合多 GPU 工作负载。Eidola 的写调度方法的灵活性使该框架可用于各种内存流量生成方案，包括合成 [^4] [^26] [^47] [^13] 以及复制性 [^3] [^20]。

### 3.2. 其他设计考虑

#### 3.2.1. CPU 编排 vs 设置内核

在采用 GPU 伪操作方法之前，我们最初探索使用 CPU 伪操作来模拟 GPU 写操作。该方法涉及使用 CPU 线程对应用进行插桩，这些线程在主 GPU 内核执行期间发出伪操作。由于其简单性、最小的模拟器修改以及与 gem5 原始异构 CPU-GPU 模拟模型的一致性，这种方法很有吸引力。

然而，这种方法被证明不切实际。在 gem5 中，CPU 和 GPU 组件是串行的，而不像真实硬件那样并发。使 CPU 线程在 GPU 内核运行时发出写操作需要频繁的模拟器上下文切换。这些切换基于主机机器参数（如核心数、时钟频率和微架构）进行配置，而这些参数不是模拟系统的一部分。这使得时序行为不可靠且难以为周期级研究重现。我们建议不要使用 CPU 伪操作在 gem5 中模拟 GPU 行为。虽然更简单，但该方法在多 GPU 模拟环境中引入了不确定性<sup>1</sup>。先前的工作检查了多 CPU 系统中的 gem5 模拟可扩展性 [^38]，但我们避免了这种实现，因为在功能模型和时序模型之间简单地分区 GPU 由于其更大、更高保真度的设计而没有改善模拟时间。

#### 3.2.2. 事件队列与写跟踪表对比

在前文第 3.1 节中，我们描述了对 gem5 模拟器的修改，引入了新的 GPU 伪操作来与自定义的写跟踪表（WTT）数据结构交互。WTT 为调度和模拟定时的跨 GPU 写操作提供了直观的接口，实现为优先队列，每个模拟周期轮询其头部元素。虽然这种设计提供了透明性和易于调试的特性（所有待处理和已执行的写操作可在运行时直接检查），但由于每周期对队列头部的检查，确实会产生轮询开销。这一代价很小，因为轮询简化为当前模拟时钟周期与头部条目唤醒时间之间的常数时间比较。在常见情况下，调度的写操作位于未来时刻，因此模拟器仅执行这个 O(1) 检查而无需额外处理。

在原生 gem5 模拟框架中，时序敏感的事件（如内存事务、DMA 操作和同步事件）通常使用事件队列进行调度。这些队列允许模拟器高效管理未来事件而无需主动轮询，因为每个事件在插入时关联一个时间戳，并在其调度时间到达时自动触发。利用这一现有的事件驱动基础设施可以消除对 WTT 的显式轮询需求，从而提高大规模多 GPU 模拟的运行效率和可扩展性。

图 6. 模拟多 GPU 通信流量的细粒度控制。横轴显示设置内核中注册写操作的 wakeupTime 参数扫描。纵轴显示融合 GEMV+AllReduce 内核应用程序发出的读请求数量。非标志相关的读请求以蓝色显示（带正斜线图案），而自旋等待发出的读请求以橙色显示（带反斜线图案）。

将 WTT 功能集成到 gem5 的事件队列子系统中是未来工作的一个有前景的方向。这种方法将保持相同的时间精度，同时降低模拟器的运行开销，特别是在每个内核注册数千次跨 GPU 写操作的工作负载中。此外，使用原生事件队列将使 GPU 伪操作机制与 gem5 已建立的调度范式保持一致，简化维护并改善与模拟管道中其他时序事件的互操作性。虽然当前基于 WTT 的实现优先考虑模拟器状态的可调试性和透明性，但未来版本可能会结合事件驱动的后端以进一步增强性能和可重现性。

## 4. 结果

我们的模拟框架通过带注释的、带时间戳的写指令，实现了对跨 GPU 网络流量模式的完整插桩。这种设计为研究人员提供了对通信事件相对于 GPU 内核执行发生时机的精确控制。为了展示这一能力，我们评估了改变注册写操作的 wakeupTime 参数如何影响模拟中观察到的内存流量。

图 6 通过将模拟写操作的唤醒时间从 0 扫描到 40 微秒来说明这一行为。唤醒时间为 0 表示模拟写操作在主内核执行开始时发出，而较高的值相应地延迟模拟写操作。纵轴显示模拟期间观察到的内存读请求总数。每个柱状图分为两类：非标志读取（蓝色显示），代表一般内存流量；标志读取（红色显示），来自轮询标志更新的自旋等待循环。这些轮询读取对应于图 3 所示融合内核代码第 14-15 行的标志等待行为。

表 1. 模拟器和应用程序配置

| 模拟配置 | |
|---------|---------|
| 模拟 GPU 中的计算单元（CU）数量 | 4 |
| 模拟的 GPU 数量 | 3 |
| 每个 GPU 启动的工作组数量 | 208 |
| **应用程序配置** | |
| 输入矩阵维度 M | 256 |
| 输入矩阵维度 K | 8192 |
| 输入矩阵维度 N | 1 |

正如预期，标志读取数量随着 wakeupTime 引入的延迟线性增加。这证实了模拟器忠实地再现了与 GPU 自旋等待同步一致的细粒度时序行为。非标志流量和标志流量之间的清晰分离也突显了我们方法在隔离和分析通信驱动的内存访问模式方面的实用性。

此实验验证了我们的插桩和模拟器扩展提供了一种透明且灵活的方式来探索分布式工作负载中跨 GPU 通信的性能影响。表 1 总结了图 6 和图 9 中使用的模拟器配置和应用程序参数。

## 5. 案例研究：SyncMon

为了展示我们模拟方法的实用性和灵活性，我们实现了最近一项 GPU 微架构研究 [^12] 的关键特性。该工作引入了同步监视器（SyncMon），在 GPU 硬件中实现细粒度同步支持。SyncMon 机制及其相关硬件逻辑允许 GPU 线程使用类似于 CPU 中 monitor/mwait 指令对的监视/等待语义。线程现在可以在等待时让步 GPU 计算资源，而不是在紧密的自旋等待循环中连续轮询，从而采用自旋让步同步模式。

图 7. 监视器日志以及 monitor()、mwait() 和模拟的 xGMI 写事件如何与此结构交互以触发线程唤醒。

图 8. 融合 GEMV+AllReduce 内核模拟执行的时间线，带有注释显示在所提出的模拟框架内用于评估 SyncMon 启发的同步特性的插桩点。

我们扩展了模拟器以整合 SyncMon 的核心概念，即监视器日志（Monitor Log），我们将其实现为模拟器端的数据结构，而不是在设备内存空间中分配它。这一设计决策反映了本案例研究的目的：不是提出新的架构机制或评估硬件可行性，而是展示我们模拟基础设施的灵活性和可扩展性。gem5 框架主要作为研究探索工具，本着这种精神，我们的目标是表明，通过对 gem5 提出的增强，可以以最小的努力在多 GPU 系统中复制、探索和扩展像 SyncMon 这样的复杂微架构概念。通过在模拟器状态中建模监视器日志，我们可以轻松控制和观察其参数，验证同步行为，并表征扩展到更大 GPU 网络的效果。其意图不是以硬件保真度重现完整的 SyncMon 微架构，而是说明 GPU 互连和同步研究中的关键思想可以在我们的框架内快速原型化。

通过此实现，GPU 线程可以注册受监视的内存位置并暂停执行，直到在该地址检测到对等 GPU 写入。一旦观察到写入（如第 3.1 节所述建模为 xGMI 写入），模拟器触发相应的监视器条目，恢复等待的波前。这种机制减少了不必要的读流量，并更准确地捕获了 [^29] 中自旋让步同步的性能特征。

为了模拟这一行为，我们引入了两个新的 GPU 伪操作：monitor() 和 mwait()，它们以类似于前文第 3.1 节中描述的 register_write() 函数的方式扩展 gem5 指令接口。这些伪操作共同模拟 x86 monitor 和 mwait 指令的语义，允许 GPU 线程注册对特定内存位置的关注并暂停执行，直到检测到更新。

我们的 monitor() GPU 伪操作接受三个参数：addr、numBytes 和 wakeValue。addr 参数指定要监视的内存区域的起始地址，而 numBytes 指示标志或同步变量的大小。这种大小灵活性可以容纳用于防止伪共享的填充标志。wakeValue 参数定义将触发唤醒事件的受监视标志的预期值，允许相同机制表示互斥锁、信号量和屏障等各种同步原语。这种设计超越了 x86 monitor 指令，后者仅观察从寄存器指定地址开始的固定 8 字节范围内的写入。通过允许显式指定受监视大小和唤醒条件，GPU monitor() 伪操作为探索同步机制提供了更丰富、更可控的接口。

mwait() 伪操作通过暂停调用波前的执行来补充 monitor()，直到其受监视的内存地址之一满足唤醒条件。它接受单个参数 addr（正在等待的地址），并在相应的监视器日志条目中记录调用波前的 ID。一旦发出，波前被标记为由 GPU 调度器取消调度，为其他活动波前释放计算资源。在模拟期间，每个在缓存目录完成的内存写入都会与监视器日志中的条目进行比较。如果找到匹配的地址并且其关联的 wakeValue 条件得到满足，则等待该条目的所有波前都被标记为就绪，并在后续调度周期由命令处理器重新调度。

这种设计允许模拟器高效且确定性地建模自旋让步行为，捕获 [^12] 中描述的 SyncMon 硬件的预期功能。更重要的是，它表明可以在 gem5 中以最小的插桩和模拟器开销对复杂的同步方案进行原型化和评估，为研究人员提供了一个灵活的环境来探索新思想。

图 9. 采用自旋让步模式同步模式时的读请求减少。轴和颜色格式与图 6 一致。

monitor() 操作 ①在模拟器端的监视器日志中初始化一个条目（如图 7 所示），包含受监视变量的地址、受监视区域的大小（存储在监视器掩码中）以及将触发唤醒的预期值。当插桩应用程序为相同地址发出 mwait() 操作 ② 时，调用线程的波前 ID 记录在相应的监视器日志条目中，波前由 GPU 调度器取消调度。当不同的同步标志共享一个缓存行时，多个波前可以注册到同一个表条目，因为插桩不会在标志之间强加任何排序或排他性。

仅当发生对同一缓存行的模拟 xGMI 写入 ③ 时，执行才会恢复。发生此类写入时，模拟器在写入的数据和存储的唤醒值之间执行掩码比较。如果检测到匹配，则所有等待的波前都被标记为可调度。图 8 展示了插桩的融合 GEMV+AllReduce 内核的时间线。模拟从快速功能模式开始，以初始化 gem5 结构和任何设置内核，然后转换到详细时序模式以收集细粒度的同步和通信统计信息。

Eidola 利用分布式机器学习工作负载标准训练生命周期中的常见性能剖析时序数据。从真实执行中收集轻量级时序剖析以捕获跨 GPU 通信行为。对于融合 GEMV+AllReduce 内核和来自 [^29] 的其他内核，点对点 GPU 写入时间戳完全封装了网络流量。这些时间戳在内核执行之前使用 GPU 伪操作注册到模拟器中，该伪操作调度未来的模拟跨 GPU 写入。在 gem5 对单个目标 GPU 的执行驱动模拟期间（以详细时序模式执行），所有其他 GPU 被抽象为重放记录的通信事件的轻量级幻影 GPU（eidolon）。

该框架允许研究人员探索不同的唤醒粒度：在粗粒度级别，所有等待的波前可以按照 Mesa 风格的同步语义被唤醒（mwait 必须在图 3 第 15-16 行的 while 循环内调用），而可以实现对单个标志的更细粒度跟踪以模拟 Hoare 风格的语义。再次强调，本案例研究的目的不是以硬件保真度重现 SyncMon [^12]，而是展示我们增强的模拟框架如何能够在多 GPU 系统中快速、可扩展地探索先进的 GPU 同步机制。

### 5.1. 支持架构研究

我们在第 4 节描述的相同测试配置下，在多 GPU 模拟环境中评估此扩展。如图 9 所示，一旦启用 SyncMon 支持，模拟 GPU 发出的内存读取数量不再随建模的等待时间线性扩展。这与图 6 所示的基线自旋等待行为形成鲜明对比，在基线中，等待时间增加导致轮询读取成比例增加，原因是持续的标志检查。

在启用 SyncMon 的执行中，与轮询标志变量相关的读取数量在所有配置中保持有效恒定，范围在 728 到 788 次读取之间。这与基线明显不同，在基线中，轮询流量随等待持续时间增长。与标志相关的读取数量有界反映了从主动自旋等待到自旋让步同步模型的转变，其中等待的波前被取消调度，仅在接收到通知事件时恢复执行。

非标志相关的内存读取基本保持不变，与图 6 中观察到的约 66K 次读取的值保持一致。这表明 SyncMon 的引入不会扰乱内核的底层计算行为或内存访问模式。相反，它选择性地仅减少同步产生的不必要的内存流量，隔离了所提出机制的优势。这些结果验证了原始 SyncMon 提案中描述的预期行为，并证明 Eidola 可以准确捕获先进同步机制的性能影响。

**核心要点：Eidola 支持对通信和同步机制的详细评估。**

### 5.2. 模拟随输入规模的扩展

为了评估 Eidola 在计算工作负载增加下的行为，我们研究了应用程序输入大小与整体模拟时间之间的关系。特别地，我们改变输入矩阵维度 M，它对应于融合 GEMV+AllReduce 内核计算的输出行数。增加 M 会成比例地增加每个 GPU 执行的算术工作量，因为每次内核调用必须完成更多的乘累加操作。此实验使我们能够验证随着应用程序复杂性增长，Eidola 保持了预期的扩展趋势。

图 10. 显示具有变化输入矩阵维度 M 的 GEMV+AllReduce 内核的 gem5 模拟时间的图。纵轴显示 gem5 模拟的挂钟时间。横轴表示输入矩阵中模拟的行数。实线显示具有模拟 xGMI 写入的默认应用程序的结果。虚线显示 mwait 插桩应用程序的结果。

图 10 比较了输入维度 M 变化时的总 gem5 模拟时间。在所有配置中，模拟时间随 M 大致线性增加，拟合趋势线的 $r^{2}$ 值范围从 0.76 到 0.98。这种行为符合预期：随着 M 增长，每个 GPU 执行更多的计算操作，导致详细时序模拟成比例增加。

重要的是，基线配置（实线）和 mwait 插桩配置（虚线）都表现出相似的扩展趋势。这表明 Eidola 引入的额外同步建模（包括模拟的 xGMI 写入和可选的基于 mwait 的行为）不会从根本上改变工作负载大小与模拟成本之间的关系。相反，主导因素仍然是模拟 GPU 管道的执行时间。这些结果证实，Eidola 在为通信建模引入适度开销的同时，保持了底层应用程序的预期计算扩展特性。

**核心要点：Eidola 保持了预期的应用程序级扩展。**

### 5.3. 模拟扩展与幻影 GPU

融合的 GEMV+AllReduce 内核本质上需要多个 GPU 才能执行，因为其计算依赖于设备间的分布式数据交换和同步。实际上，该内核至少需要两个 GPU 才能运行，并且在 2 的幂次数量的 GPU 上执行时效率最高。因此，对于此工作负载，无法直接测量单个 GPU 执行的模拟时间（$t_{1GPU_{M}}$）。这在尝试量化 Eidola 相对于基线单 GPU 详细模拟引入的开销时构成了挑战。

为解决这一问题，我们将幻影 GPU（eGPU）的数量从 3 个变化到 255 个，并测量不同配置下的总实际模拟时间。然后使用这些测量值外推模拟单个 GPU 的有效成本以及每个额外 eGPU 带来的增量开销。具体而言，我们按输入维度 $M$ 对试验进行分组，在各配置间拟合线性模型，并外推到 $eGPU=1$ 来估计 $t_{1GPU_{M}}$ 和 $t_{eGPU_{M}}$。这种方法使我们能够分离出 Eidola 的通信建模基础设施对总体模拟时间的贡献，即使在缺乏可直接测量的单 GPU 基线的情况下。

形式化地，我们将总模拟时间 $t_{M}$ 建模为：

$$
t_{M}=t_{1GPU_{M}}+eGPUs*t_{eGPU_{M}}
$$

其中 $t_{1GPU_{M}}$ 表示在详细时序模式下模拟单个 GPU 的估计时间，$t_{eGPU_{M}}$ 表示与维护额外通信状态和重放 GPU 间事件相关的每 eGPU 开销。这里 $t_{M}$ 是给定配置的测量模拟时间，$eGPUs$ 是幻影 GPU 的数量。

图 11. gem5 模拟时间随 eGPU 数量变化。纵轴表示相对模拟时间，归一化到单个 GPU 模拟的估计值。横轴表示幻影 GPU 数量的变化。图 11a) 显示了仅使用 xGMI 仿真写插桩的应用程序结果，图 11b) 显示了包含 mwait 插桩的结果。

由于模拟时间也是输入大小的函数，如 5.2 节所述，所有参数均按输入维度 M 导出。在拟合方程 1 中的线性模型后，我们将测量的模拟时间按估计的 $t_{1GPU_{M}}$ 归一化，并在图 11 中绘制结果。这种归一化使得可以与仅在详细模式下模拟单个 GPU 的理想化基线进行直接比较。

图 11a) 和 11b) 显示，在所有配置下，模拟时间随 eGPU 数量呈亚线性增长。对于少量 eGPU，归一化执行时间接近 1.0，表明模拟成本由主 GPU 的详细建模主导。随着 eGPU 数量增加，总模拟时间增长，但速度远慢于线性扩展。即使在启用 mwait 插桩且包含 255 个 eGPU 的最大配置下，归一化执行时间也仅在 7.3× 到 35.9× 之间，远低于如果所有 GPU 都以完全详细模式模拟所预期的 256× 成本。

这种行为证实了 Eidola 引入的开销相对于详细 GPU 模拟的成本是适度的。估计的 $t_{eGPU_{M}}$ 值表明，维护写跟踪表（WTT）和重放通信事件所需的额外工作量很小，并且随 eGPU 数量呈亚线性扩展。虽然使用 gem5 原生事件队列的事件驱动实现可以通过消除逐周期轮询进一步降低开销，但当前设计已经在效率、透明性和易调试性之间提供了良好的权衡。

总体而言，这些结果表明 Eidola 通过避免完全建模系统中每个 GPU 的需求，实现了可扩展的多 GPU 模拟，同时仍能捕获架构分析所需的基本通信行为。

<svg id="S5.SS3.p8.pic1" height="53.91" overflow="visible" version="1.1" viewBox="0 0 477.38 53.91" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,53.91) matrix(1 0 0 -1 0 0)"><clipPath id="pgfcp15"><path d="M -22670.54 -22670.54 L 22670.54 -22670.54 L 22670.54 22670.54 L -22670.54 22670.54 Z M 0 0.69 L 0 53.22 C 0 53.6 0.31 53.91 0.69 53.91 L 476.68 53.91 C 477.07 53.91 477.38 53.6 477.38 53.22 L 477.38 0.69 C 477.38 0.31 477.07 0 476.68 0 L 0.69 0 C 0.31 0 0 0.31 0 0.69 Z"></path></clipPath><g fill-rule="evenodd"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 0.69 L 0 53.22 C 0 53.6 0.31 53.91 0.69 53.91 L 476.68 53.91 C 477.07 53.91 477.38 53.6 477.38 53.22 L 477.38 0.69 C 477.38 0.31 477.07 0 476.68 0 L 0.69 0 C 0.31 0 0 0.31 0 0.69 Z M 0.69 0.69 L 0.69 53.22 L 476.68 53.22 L 476.68 0.69 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 0.69 0.69 L 0.69 53.22 L 476.68 53.22 L 476.68 0.69 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 20.38 15.19)"><foreignObject style="--ltx-fo-width:31.56em;--ltx-fo-height:1.89em;--ltx-fo-depth:0.19em;font-size:10pt;" height="28.9" overflow="visible" transform="matrix(1 0 0 -1 0 26.21)" width="436.7"><span id="S5.SS3.p8.pic1.1" style="width:31.56em;"><span id="S5.SS3.p8.pic1.1.1"><span id="S5.SS3.p8.pic1.1.1.1" style="--ltx-fg-color:#000000;">核心要点：<span id="S5.SS3.p8.pic1.1.1.1.1">随着系统规模增加，Eidola 引入的模拟开销适度。</span></span></span></span></foreignObject></g></g></g></svg>

### 5.4. 案例研究总结

SyncMon 研究示例了我们提出的方法如何直接应用于支持 GPU 架构研究。在前述实验中，我们证明了 Eidola 能够实现通信驱动行为的精确建模以及大规模多 GPU 系统的可扩展模拟。在 5.1 节中，我们通过 SyncMon 案例研究验证了 Eidola 对架构机制的建模能力。通过将自旋等待轮询替换为基于通知的同步原语，我们观察到与标志相关的内存读取保持有界（728–788 次读取），而不是随等待时间扩展，而非标志内存流量保持稳定在约 66K 次读取。这表明 Eidola 可以在不干扰底层计算的情况下隔离并量化同步机制对内存行为的影响。

在 5.2 节中，我们展示了模拟时间随输入大小线性扩展，证实 Eidola 保持了应用工作负载与执行成本之间的预期关系。这确保增加计算强度不会在模拟中引入非物理伪影，使研究人员能够自信地研究依赖工作负载的趋势。

最后，在 5.3 节中，我们进一步证明了模拟时间随幻影 GPU 数量呈亚线性增长。通过外推单 GPU 基线并分离每 eGPU 开销，我们表明 Eidola 避免了完全模拟所有设备的高昂成本，同时仍能捕获 GPU 间通信行为。即使在大规模场景下，通信重放和写跟踪表（WTT）管理引入的额外开销相对于详细 GPU 流水线模拟仍然适度。这种可扩展性对于研究通常跨越数十到数百个 GPU 的现代分布式工作负载至关重要。

综合来看，这些结果突显了 Eidola 作为研究平台的有效性。通过提供多 GPU 系统的周期级可配置建模，Eidola 为在真实的大规模环境中探索新兴硬件特性打开了大门。随着多 GPU 系统继续支撑大规模模型训练，这些能力对于指导学术研究和工业设计将变得越来越重要。

## 6. 相关工作

多个模拟框架已探索了 GPU 和异构系统建模，但它们的目标方面与我们的工作不同。Multi2Sim [^45] 专注于 CPU–GPU 交互和主机驱动的通信，不建模主导现代分布式训练工作负载的点对点 GPU 通信。GPGPU-Sim [^5] 是为研究单 GPU 微架构行为设计的详细模拟器，但它缺乏对多 GPU 系统和 GPU 间同步的原生支持。

MGPUSim [^42] 提供了详细的多 GPU 模拟环境，与我们的工作最为接近；然而，它以精细粒度建模集群中的所有 GPU。相比之下，Eidola 抽象了非目标 GPU 的行为，同时为选定设备保留详细模拟，从而实现了大规模多 GPU 系统中 GPU 间通信流量和同步效应的可扩展建模。Eidola 和 MGPUSim 解决了多 GPU 模拟设计空间中的不同点。MGPUSim 提供所有 GPU 的详细事件驱动模拟，这对全系统研究很有价值，但随着 GPU 数量增加会限制可扩展性。Eidola 则抽象非目标 GPU，仅对选定设备应用详细时序模拟，从而实现对 GPU 间通信和同步效应对 GPU 微架构影响的可扩展探索。这对于计算均衡的工作负载特别有效，例如文献 [^29] 中的工作负载，检查单个 GPU 可以提供系统级见解。

虽然两个模拟器都依赖基于事件的机制，但 Eidola 的关键贡献是将执行细节与通信保真度解耦。通过从抽象的 GPU 重放周期级通信事件，Eidola 支持数百个 GPU 的模拟，同时保留对目标 GPU 的细粒度可见性。最后，MGPUSim 基于 GCN3 建模 AMD GPU，而 Eidola 针对代表当前超大规模系统的现代基于 CDNA 的 GPU（MI100、MI200、MI300）。

## 7. 未来工作

未来工作的一个重要方向是将验证扩展到更大规模的横向扩展多 GPU 系统。虽然本研究中使用的时序剖析数据是从包含四个 GPU 的单节点收集的，但我们的模拟器修改旨在支持数十到数百个 GPU 的配置。跨越更复杂的节点内和节点间拓扑评估该方法将提供关于通信模式如何在分布式环境中扩展的更深入见解。这种扩展验证将进一步将模拟器确立为研究高性能分布式 GPU 系统中新兴架构解决方案的可靠平台。

本研究检验的融合 GEMV+AllReduce 内核是一个均衡的工作负载。我们选择它是因为它对细粒度同步施加了压力，这是现代 Transformer 训练的核心。同一工作 [30] 还提出了其他融合内核，如嵌入池化 + All-to-All 和 GEMM + All-to-All，它们可以在不修改的情况下使用 Eidola 进行评估。重要的是，Eidola 对工作负载均衡不施加任何约束。用户指定的性能剖析支持任意和非对称的通信模式，非常适合表现出生产者–消费者数据模式的工作负载。我们希望 Eidola 能够支持涵盖利用异构性和非对称性的广泛多样 GPU 工作负载的研究。

## 8. 结论

对大规模机器学习的日益增长的需求使多 GPU 系统成为现代训练基础设施的核心，但理解 GPU 间通信的性能影响仍然具有挑战性。本文扩展了 gem5 以提供可配置、时序精确的多 GPU 系统建模工具 Eidola，该工具使用带有精确时间戳标注的真实应用跟踪来模拟点对点 GPU 写操作。

Eidola 以细粒度控制重现通信引发的内存流量，支持对同步延迟进行详细分析。我们通过展示自旋等待流量随写延迟的线性扩展来验证这一能力，并通过实现 SyncMon 提案的关键特性，证明自旋让步同步按预期减少了内存读取。Eidola 代表了朝着可扩展的多 GPU 工作负载细粒度同步模拟迈出的第一步。第 5 节的案例研究展示了其可扩展性和实用性。

这些结果表明，我们的方法支持对 GPU 间交互进行真实建模，并促进对新兴同步机制的架构探索。随着分布式训练继续扩展，此类工具对于连接设备级设计和系统级性能建模至关重要。

[^1]: (2025)AMD instinct™ mi300 series cluster reference architecture guide(Website) External Links: [Link](https://www.amd.com/content/dam/amd/en/documents/instinct-tech-docs/other/instinct-mi300-series-cluster-reference-guide.pdf) Cited by: §2.3.

[^2]: J. M. Anderson, L. M. Berc, J. Dean, S. Ghemawat, M. R. Henzinger, S. A. Leung, R. L. Sites, M. T. Vandevoorde, C. A. Waldspurger, and W. E. Weihl Continuous profiling: where have all the cycles gone?. ACM Trans. Comput. Syst. 15 (4), pp. 357–390. External Links: ISSN 0734-2071, [Link](https://doi.org/10.1145/265924.265925), [Document](https://dx.doi.org/10.1145/265924.265925) Cited by: §2.3.

[^3]: M. Badr, C. Delconte, I. Edo, R. Jagtap, M. Andreozzi, and N. E. Jerger Mocktails: capturing the memory behaviour of proprietary mobile architectures. In 2020 ACM/IEEE 47th Annual International Symposium on Computer Architecture (ISCA), Vol., pp. 460–472. External Links: [Document](https://dx.doi.org/10.1109/ISCA45697.2020.00046) Cited by: §2.3, §3.1.

[^4]: M. Badr and N. E. Jerger SynFull: synthetic traffic models capturing cache coherent behaviour. In 2014 ACM/IEEE 41st International Symposium on Computer Architecture (ISCA), Vol., pp. 109–120. External Links: [Document](https://dx.doi.org/10.1109/ISCA.2014.6853236) Cited by: §2.3, §3.1.

[^5]: A. Bakhoda, G. L. Yuan, W. W. L. Fung, H. Wong, and T. M. Aamodt Analyzing cuda workloads using a detailed gpu simulator. In 2009 IEEE International Symposium on Performance Analysis of Systems and Software, Vol., pp. 163–174. External Links: [Document](https://dx.doi.org/10.1109/ISPASS.2009.4919648) Cited by: §2.1, §6.

[^6]: N. Binkert, B. Beckmann, G. Black, S. K. Reinhardt, A. Saidi, A. Basu, J. Hestness, D. R. Hower, T. Krishna, S. Sardashti, R. Sen, K. Sewell, M. Shoaib, N. Vaish, M. D. Hill, and D. A. Wood The gem5 simulator. SIGARCH Comput. Archit. News 39 (2), pp. 1–7. External Links: ISSN 0163-5964, [Link](https://doi.org/10.1145/2024716.2024718), [Document](https://dx.doi.org/10.1145/2024716.2024718) Cited by: §1, §2.1.

[^7]: L. Chen, O. Villa, S. Krishnamoorthy, and G. R. Gao Dynamic load balancing on single- and multi-gpu systems. In 2010 IEEE International Symposium on Parallel & Distributed Processing (IPDPS), Vol., pp. 1–12. External Links: [Document](https://dx.doi.org/10.1109/IPDPS.2010.5470413) Cited by: §1.

[^8]: T. Chen, Z. Du, N. Sun, J. Wang, C. Wu, Y. Chen, and O. Temam DianNao: a small-footprint high-throughput accelerator for ubiquitous machine-learning. In Proceedings of the 19th International Conference on Architectural Support for Programming Languages and Operating Systems, ASPLOS '14, New York, NY, USA, pp. 269–284. External Links: ISBN 9781450323055, [Link](https://doi.org/10.1145/2541940.2541967), [Document](https://dx.doi.org/10.1145/2541940.2541967) Cited by: §2.1.

[^9]: D. Christ, L. Steiner, M. Jung, and N. Wehn PIMSys: a virtual prototype for processing in memory. In Proceedings of the International Symposium on Memory Systems, MEMSYS '24, New York, NY, USA, pp. 26–33. External Links: ISBN 9798400710919, [Link](https://doi.org/10.1145/3695794.3695797), [Document](https://dx.doi.org/10.1145/3695794.3695797) Cited by: §2.1.

[^10]: J. Dean, G. S. Corrado, R. Monga, K. Chen, M. Devin, Q. V. Le, M. Z. Mao, M. Ranzato, A. Senior, P. Tucker, K. Yang, and A. Y. Ng Large scale distributed deep networks. In Proceedings of the 26th International Conference on Neural Information Processing Systems - Volume 1, NIPS'12, Red Hook, NY, USA, pp. 1223–1231. Cited by: §1.

[^11]: A. M. Devices ROCm openshmem (rocshmem). Note: Accessed November 10, 2025 Cited by: §2.2, §3.1.

[^12]: A. Duţu, M. D. Sinclair, B. M. Beckmann, D. A. Wood, and M. Chow Independent forward progress of work-groups. In 2020 ACM/IEEE 47th Annual International Symposium on Computer Architecture (ISCA), Vol., pp. 1022–1035. External Links: [Document](https://dx.doi.org/10.1109/ISCA45697.2020.00087) Cited by: §5, §5, §5.

[^13]: L. Eeckhout, K. de Bosschere, and H. Neefs Performance analysis through synthetic trace generation. In 2000 IEEE International Symposium on Performance Analysis of Systems and Software. ISPASS (Cat. No.00EX422), Vol., pp. 1–6. External Links: [Document](https://dx.doi.org/10.1109/ISPASS.2000.842273) Cited by: §2.3, §3.1.

[^14]: J. Ferrer, J. M. Cebrian, R. Fernández-Pascual, and M. E. Acacio Precise characterization of coherence activity in multicores using gem5. In The Journal of Supercomputing, Vol. 81. External Links: [Document](https://dx.doi.org/10.1007/s11227-025-07434-0) Cited by: §2.1.

[^15]: A. Fiorini and M. R. Dagenais Visualization of profiling and tracing in cpu-gpu programs. Concurrency and Computation: Practice and Experience 34 (23), pp. e7188. External Links: [Document](https://dx.doi.org/https%3A//doi.org/10.1002/cpe.7188), [Link](https://onlinelibrary.wiley.com/doi/abs/10.1002/cpe.7188), https://onlinelibrary.wiley.com/doi/pdf/10.1002/cpe.7188 Cited by: §2.3.

[^16]: (2021)Introducing pytorch profiler – the new and improved performance tool(Website) External Links: [Link](https://pytorch.org/blog/introducing-pytorch-profiler-the-new-and-improved-performance-tool/) Cited by: §2.3.

[^17]: H. Jin, Z. Yue, Z. Zhao, Y. Du, C. Deng, N. Srivastava, and Z. Zhang Vesper: a versatile sparse linear algebra accelerator with configurable compute patterns. IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems 44 (5), pp. 1731–1744. External Links: [Document](https://dx.doi.org/10.1109/TCAD.2024.3496882) Cited by: §2.1.

[^18]: M. Leinhauser, J. Young, S. Bastrakov, R. Widera, R. Chatterjee, and S. Chandrasekaran Performance analysis of picongpu: particle-in-cell on gpus using nvidia's nsight systems and nsight compute. Technical report Oak Ridge National Laboratory (ORNL), Oak Ridge, TN (United States). External Links: [Document](https://dx.doi.org/10.2172/1761619), [Link](https://www.osti.gov/biblio/1761619) Cited by: §2.3.

[^19]: S. Li, Y. Zhao, R. Varma, O. Salpekar, P. Noordhuis, T. Li, A. Paszke, J. Smith, B. Vaughan, P. Damania, and S. Chintala PyTorch distributed: experiences on accelerating data parallel training. External Links: 2006.15704, [Link](https://arxiv.org/abs/2006.15704) Cited by: §2.3.

[^20]: W. Lin, Y. Chen, J. Xu, Z. Jin, P. Liu, S. Cai, Y. Zhang, J. Qin, Y. Lin, and W. Chen CINDA: don't ignore instructions when cloning memory access behavior. In 2024 IEEE 24th International Symposium on Cluster, Cloud and Internet Computing (CCGrid), Vol., pp. 507–513. External Links: [Document](https://dx.doi.org/10.1109/CCGrid59990.2024.00063) Cited by: §2.3, §3.1.

[^21]: Q. Liu, M. Zapater, and D. Atienza Gem5-accesys: enabling system-level exploration of standard interconnects for novel accelerators. In Proceedings of the 62nd Annual ACM/IEEE Design Automation Conference, DAC '25. External Links: ISBN 9798331503048, [Link](https://doi.org/10.1109/DAC63849.2025.11133394), [Document](https://dx.doi.org/10.1109/DAC63849.2025.11133394) Cited by: §2.1.

[^22]: E. L. McDonough, J. E. Denny, and J. Doerfert Profile generation for gpu targets. In OpenMP: Balancing Productivity and Performance Portability, Y. Yan, M. Klemm, B. R. de Supinski, E. Saule, J. Klinkenberg, and S. Pophale (Eds.), Cham, pp. 99–113. External Links: ISBN 978-3-032-06343-4 Cited by: §2.3.

[^23]: A. Nandakumar, S. Vissapragada, A. Panday, W. Xie, M. Ouellette, Z. Gu, and R. Sivaramakrishnan WHITEPAPER: at-scale ai training on amd instinct™ mi350/mi300x series gpus. Technical report Advanced Micro Devices, Inc.. Cited by: §1.

[^24]: (2023)NVIDIA dgx superpod: next generation scalable infrastructure for ai leadership, reference architecture(Website) External Links: [Link](https://docs.nvidia.com/https:/docs.nvidia.com/dgx-superpod-reference-architecture-dgx-h100.pdf) Cited by: §2.3.

[^25]: (2025)NVIDIA nsight systems(Website) External Links: [Link](https://developer.nvidia.com/nsight-systems) Cited by: §2.3.

[^26]: R. Panda, X. Zheng, J. Wang, A. Gerstlauer, and L. K. John Statistical pattern based modeling of gpu memory access streams. In Proceedings of the 54th Annual Design Automation Conference 2017, DAC '17, New York, NY, USA. External Links: ISBN 9781450349277, [Link](https://doi.org/10.1145/3061639.3062320), [Document](https://dx.doi.org/10.1145/3061639.3062320) Cited by: §2.3, §3.1.

[^27]: J. Philomina, R. K. James, S. Das, P. Das, and D. M. Viswanathan NeSTAR: hardware trojans and its mitigation strategy in noc routers. Integration 107, pp. 102603. External Links: ISSN 0167-9260, [Document](https://dx.doi.org/https%3A//doi.org/10.1016/j.vlsi.2025.102603), [Link](https://www.sciencedirect.com/science/article/pii/S0167926025002603) Cited by: §2.1.

[^28]: J. Power, J. Hestness, M. S. Orr, M. D. Hill, and D. A. Wood Gem5-gpu: a heterogeneous cpu-gpu simulator. IEEE Computer Architecture Letters 14 (1), pp. 34–36. External Links: [Document](https://dx.doi.org/10.1109/LCA.2014.2299539) Cited by: §1, §2.1.

[^29]: K. Punniyamurthy, K. Hamidouche, and B. M. Beckmann Optimizing distributed ml communication with fused computation-collective operations. In SC24: International Conference for High Performance Computing, Networking, Storage and Analysis, Vol., pp. 1–17. External Links: [Document](https://dx.doi.org/10.1109/SC41406.2024.00094) Cited by: §1, §1, §2.2, §2.2, §2.2, §5, §5, §6.

[^30]: V. Ramadas, D. Kouchekinia, N. Osuji, and M. D. Sinclair Closing the gap: improving the accuracy of gem5's gpu models.. External Links: [Link](https://par.nsf.gov/biblio/10468163) Cited by: §2.1.

[^31]: V. Ramadas, D. Kouchekinia, and M. D. Sinclair Further closing the gap: improving the accuracy of gem5's gpu models.. External Links: [Link](https://par.nsf.gov/biblio/10542852) Cited by: §2.1.

[^32]: J. Rasley, S. Rajbhandari, O. Ruwase, and Y. He DeepSpeed: system optimizations enable training deep learning models with over 100 billion parameters. In Proceedings of the 26th ACM SIGKDD International Conference on Knowledge Discovery & Data Mining, KDD '20, New York, NY, USA, pp. 3505–3506. External Links: ISBN 9781450379984, [Link](https://doi.org/10.1145/3394486.3406703), [Document](https://dx.doi.org/10.1145/3394486.3406703) Cited by: §2.3.

[^33]: A. Rebai, M. A. Ojewale, A. Ullah, M. Canini, and S. A. Fahmy SqueezeNIC: low-latency in-nic compression for distributed deep learning. In Proceedings of the 2024 SIGCOMM Workshop on Networks for AI Computing, NAIC '24, New York, NY, USA, pp. 61–68. External Links: ISBN 9798400707131, [Link](https://doi.org/10.1145/3672198.3673801), [Document](https://dx.doi.org/10.1145/3672198.3673801) Cited by: §1.

[^34]: G. Ren, E. Tune, T. Moseley, Y. Shi, S. Rus, and R. Hundt Google-wide profiling: a continuous profiling infrastructure for data centers. IEEE Micro 30 (4), pp. 65–79. External Links: [Document](https://dx.doi.org/10.1109/MM.2010.68) Cited by: §2.3.

[^35]: K. Roarty and M. D. Sinclair Modeling modern gpu applications in gem5. gem5 Users Workshop. External Links: [Link](https://par.nsf.gov/biblio/10192411) Cited by: §2.1.

[^36]: (2022)ROC-profiler and debugger: an overview of amd rocmtm tools(Website) External Links: [Link](https://extremecomputingtraining.anl.gov/wp-content/uploads/sites/96/2022/11/ATPESC-2022-Track-6-Talk-4-Tandon-AMD.pdf) Cited by: §2.3.

[^37]: G. Schieffer, R. Shi, S. Markidis, A. Herten, J. Faj, and I. Peng Understanding data movement in amd multi-gpu systems with infinity fabric. In SC24-W: Workshops of the International Conference for High Performance Computing, Networking, Storage and Analysis, Vol., pp. 567–576. External Links: [Document](https://dx.doi.org/10.1109/SCW63240.2024.00079) Cited by: §2.3.

[^38]: A. N. Semakin Simulation of a multi-core computer system in the gem5 simulator. AIP Conference Proceedings 2318 (1), pp. 090006. External Links: ISSN 0094-243X, [Document](https://dx.doi.org/10.1063/5.0035841), [Link](https://doi.org/10.1063/5.0035841) Cited by: §3.2.1.

[^39]: A. Sergeev and M. D. Balso Horovod: fast and easy distributed deep learning in tensorflow. External Links: 1802.05799, [Link](https://arxiv.org/abs/1802.05799) Cited by: §2.3.

[^40]: M. Shoeybi, M. Patwary, R. Puri, P. LeGresley, J. Casper, and B. Catanzaro Megatron-lm: training multi-billion parameter language models using model parallelism. External Links: 1909.08053, [Link](https://arxiv.org/abs/1909.08053) Cited by: §2.2.

[^41]: W. Sun, A. Li, S. Stuijk, and H. Corporaal How much can we gain from tensor kernel fusion on gpus?. IEEE Access 12 (), pp. 126135–126144. External Links: [Document](https://dx.doi.org/10.1109/ACCESS.2024.3411473) Cited by: §1, §1.

[^42]: Y. Sun, T. Baruah, S. A. Mojumder, S. Dong, X. Gong, S. Treadway, Y. Bao, S. Hance, C. McCardwell, V. Zhao, H. Barclay, A. K. Ziabari, Z. Chen, R. Ubal, J. L. Abellán, J. Kim, A. Joshi, and D. Kaeli MGPUSim: enabling multi-gpu performance modeling and optimization. In Proceedings of the 46th International Symposium on Computer Architecture, ISCA '19, New York, NY, USA, pp. 197–209. External Links: ISBN 9781450366694, [Link](https://doi.org/10.1145/3307650.3322230), [Document](https://dx.doi.org/10.1145/3307650.3322230) Cited by: §6.

[^43]: Z. Tang, L. Du, X. Zhang, L. Yang, and K. Li AEML: an acceleration engine for multi-gpu load-balancing in distributed heterogeneous environment. IEEE Transactions on Computers 71 (6), pp. 1344–1357. External Links: [Document](https://dx.doi.org/10.1109/TC.2021.3084407) Cited by: §1, §2.3.

[^44]: H. Touvron, L. Martin, K. Stone, P. Albert, A. Almahairi, Y. Babaei, N. Bashlykov, S. Batra, P. Bhargava, S. Bhosale, D. Bikel, L. Blecher, C. C. Ferrer, M. Chen, G. Cucurull, D. Esiobu, J. Fernandes, J. Fu, W. Fu, B. Fuller, C. Gao, V. Goswami, N. Goyal, A. Hartshorn, S. Hosseini, R. Hou, H. Inan, M. Kardas, V. Kerkez, M. Khabsa, I. Kloumann, A. Korenev, P. S. Koura, M. Lachaux, T. Lavril, J. Lee, D. Liskovich, Y. Lu, Y. Mao, X. Martinet, T. Mihaylov, P. Mishra, I. Molybog, Y. Nie, A. Poulton, J. Reizenstein, R. Rungta, K. Saladi, A. Schelten, R. Silva, E. M. Smith, R. Subramanian, X. E. Tan, B. Tang, R. Taylor, A. Williams, J. X. Kuan, P. Xu, Z. Yan, I. Zarov, Y. Zhang, A. Fan, M. Kambadur, S. Narang, A. Rodriguez, R. Stojnic, S. Edunov, and T. Scialom Llama 2: open foundation and fine-tuned chat models. External Links: 2307.09288, [Link](https://arxiv.org/abs/2307.09288) Cited by: §2.2.

[^45]: R. Ubal, B. Jang, P. Mistry, D. Schaa, and D. Kaeli Multi2Sim: a simulation framework for cpu-gpu computing. In Proceedings of the 21st International Conference on Parallel Architectures and Compilation Techniques, PACT '12, New York, NY, USA, pp. 335–344. External Links: ISBN 9781450311823, [Link](https://doi.org/10.1145/2370816.2370865), [Document](https://dx.doi.org/10.1145/2370816.2370865) Cited by: §6.

[^46]: G. Wang, Y. Lin, and W. Yi Kernel fusion: an effective method for better power efficiency on multithreaded gpu. In 2010 IEEE/ACM Int'l Conference on Green Computing and Communications & Int'l Conference on Cyber, Physical and Social Computing, Vol., pp. 344–350. External Links: [Document](https://dx.doi.org/10.1109/GreenCom-CPSCom.2010.102) Cited by: §1, §1.

[^47]: Y. Wang, G. Balakrishnan, and Y. Solihin MeToo: stochastic modeling of memory traffic timing behavior. In 2015 International Conference on Parallel Architecture and Compilation (PACT), Vol., pp. 457–467. External Links: [Document](https://dx.doi.org/10.1109/PACT.2015.36) Cited by: §2.3, §3.1.

[^48]: H. Wu, G. Diamos, S. Cadambi, and S. Yalamanchili Kernel weaver: automatically fusing database primitives for efficient gpu computation. In 2012 45th Annual IEEE/ACM International Symposium on Microarchitecture, Vol., pp. 107–118. External Links: [Document](https://dx.doi.org/10.1109/MICRO.2012.19) Cited by: §1, §1.

[^49]: K. Wu, Z. Lin, M. Xi, Z. Zheng, W. Pan, X. Zhang, and Y. Lu GoPTX: fine-grained gpu kernel fusion by ptx-level instruction flow weaving. In 2025 62nd ACM/IEEE Design Automation Conference (DAC), Vol., pp. 1–7. External Links: [Document](https://dx.doi.org/10.1109/DAC63849.2025.11132627) Cited by: §1, §1.

[^50]: E. Yousefzadeh-Asl-Miandoab, T. Robroek, and P. Tozun Profiling and monitoring deep learning training tasks. In Proceedings of the 3rd Workshop on Machine Learning and Systems, EuroMLSys '23, New York, NY, USA, pp. 18–25. External Links: ISBN 9798400700842, [Link](https://doi.org/10.1145/3578356.3592589), [Document](https://dx.doi.org/10.1145/3578356.3592589) Cited by: §2.3.

[^51]: Y. Yuan, A. Iyer, L. Ma, and N. Talati Vortex: overcoming memory capacity limitations in gpu-accelerated large-scale data analytics. Proc. VLDB Endow. 18 (4), pp. 1250–1263. External Links: ISSN 2150-8097, [Link](https://doi.org/10.14778/3717755.3717780), [Document](https://dx.doi.org/10.14778/3717755.3717780) Cited by: §2.3.

