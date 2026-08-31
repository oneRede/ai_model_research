---
sourceUrl: "https://arxiv.org/html/2608.03514v1"
sourceTitle: "Beyond Peak TOPS/W: A System-Level Perspective on Hybrid Digital, Analogue and Neuromorphic Computing"
title: "超越峰值 TOPS/W：混合数字、模拟与神经形态计算的系统级视角"
author: "Eiman Kanjo, Varuna De Silva"
date: "2026-08-04"
translator: "Claude (Opus 5)"
translationDate: "2026-08-31"
pipelineRunId: "20260831-170037"
pipelineSource: "translate/20260831-170037/works-ready/hybrid-digital-analogue-neuromorphic-computing-translation.md"
sourceFigureCount: 4
---

# 超越峰值 TOPS/W：混合数字、模拟与神经形态计算的系统级视角

Eiman Kanjo

Computer Science, Nottingham Trent University; Department of Computing, Imperial College London

eiman.kanjo@ntu.ac.uk; e.kanjo@imperial.ac.uk

Varuna De Silva

School of Computer Science and Digital Technologies, Aston University

v.desilva@aston.ac.uk

关键词：神经形态计算、混合数字-模拟计算、模拟存内计算、能效、边缘 AI、光子计算、脉冲神经网络、微型机器学习、硬件-软件协同设计

###### 摘要

数字革命逐步用数字电路取代了模拟方法，如今随着 AI 扩展到云基础设施、移动网络、可穿戴设备以及包括无人机和机器人在内的物理系统，这场革命已进入新阶段。数字计算仍然是这一扩展的通用基础。它通过可编程控制、成熟的软件以及数十年积累的工程基础设施，支撑着异构、设备端和去中心化的 AI。然而，随着能耗和数据移动约束变得更加显著，这一基础正在被扩展而非替代——扩展的方式是引入它可以托管、配置和验证的特定模拟和物理原理。光子计算、存内计算和神经形态架构提供了减少数据移动、加速矩阵密集型和事件驱动处理的路径，但它们并非数字基础设施的替代品，而是在其内部运行的专用引擎。本文认为，混合数字-模拟计算（Hybrid Digital-Analogue Computing）代表了一条通往更高能效 AI 系统的可信路径：在这条路径中，物理基质只有在提供可测量的系统级优势时才获得扩展性的角色，并且这一切都在数字编排下进行——数字层管理集成、不确定性和回退机制。本文考察了与这一转变相关的架构原则、工作负载适配性、能耗核算、软件需求、局限性和开放挑战，并主张未来的进展应该通过部署系统指标而非孤立的峰值每瓦万亿次运算（TOPS/W）声明来评估。

## 1  动机与核心主张

AI 正越来越多地从数据中心转移到移动设备、嵌入式传感器、自主机器和分布式物理系统中。这些平台运行在与传统云计算不同的约束条件下，包括有限的能量、内存和通信容量，间歇性连接，环境变化以及实时响应要求。因此，能效不能仅被视为 AI 模型或计算芯片的属性。它是从感知、计算、内存移动、通信、软件、硬件以及（在自主系统中）执行等各个层面交互中涌现出来的。

数字计算已经在很大程度上以自己的方式应对了这一挑战，通过模型压缩、量化、剪枝、知识蒸馏、专用加速器和内存感知软件 [^1] [^2] [^3]。这些进展提供了一个强大且持续改进的基线，本文中的任何内容都不应被解读为对此持否定态度：数字计算的可编程性、安全性、成熟的工具链和制造成熟度仍然无可匹敌，接下来讨论的任何物理基质都是相对于这一基线而非取代它来评判的。即便如此，内存和处理单元之间的数据移动仍然是能耗的主要来源，特别是对于矩阵密集型 AI 工作负载 [^4]，正是这一特定局限性（而非数字计算的任何普遍不足）重新激发了人们对物理计算方法的兴趣——这些方法通过器件和材料的特性执行选定的运算。模拟存内计算（Analogue In-Memory Computing, AIMC）阵列可以将权重存储与矩阵运算结合；光子系统可以利用光学传播和干涉；神经形态架构可以通过局部化的事件驱动计算处理稀疏的时间事件。

这些技术不应被视为数字计算的通用替代品，本文也不这样看待它们。它们的实际优势取决于工作负载结构、数值精度、接口开销、校准、环境稳定性以及支撑软件的成熟度——所有这些都恰恰是数字编排存在的意义所在。一个专用物理加速器可能在核心层面展现高效率，但一旦包含数据转换、控制、内存访问和纠错，就可能提供很少甚至没有优势；相反，一个经过精心匹配的物理基质，如果被设计为能够适配它的数字系统托管和验证，则可能在被分配与其物理特性相符的运算时，降低系统级能耗或延迟。这两种结果之间的差异不仅是物理基质本身的属性，而是它如何被集成到一个为使该集成安全而设计的数字系统中。

因此，本文从系统级视角考察数字计算、模拟存内计算、光子计算和神经形态计算的当前状态和最新进展，不是将它们视为四条独立的轨迹，而是作为一个日益集成的计算景观的组成部分。本文考虑了每种范式的能力、成熟度、局限性和适配的工作负载，并识别它们如何作为构建在数字基础上的异构系统的互补部分来运行。核心主张是：当物理基质针对匹配良好的工作负载、相对于强大的数字基线提供可测量的端到端优势时，混合架构才有价值，而非作为完整的通用替代品。这些优势应该使用部署系统指标而非孤立的加速器性能来评估。本文面向具有数字 AI 或软件背景的读者以及来自器件和材料领域的读者，力求让双方都能理解，因为这一领域的进展依赖于两个社区能够跟随并最终贡献于对方的推理。

## 2  数字与物理计算基础

### 2.1  数字计算

现代数字设备日益呈现异构化。移动、嵌入式和边缘平台通常整合了 CPU、GPU、神经网络处理单元（Neural Processing Unit, NPU）、数字信号处理器（Digital Signal Processor, DSP）、微控制器（Micro Controller Unit, MCU）、内存控制器、传感器接口、无线调制解调器和电源管理单元。这种集成允许工作负载分布到具有不同性能、精度和能耗特性的组件上。如图 1 所示，类似的架构正在出现在物理 AI 系统中，包括机器人、无人机和工业监控平台。这一发展得到了半导体集成、内存层次结构、领域专用加速器、模型压缩和软件优化方面进展的支撑 [^3] [^5] [^6]。因此，数字计算仍然是能效 AI 的主要基线。它提供可编程和确定性的运算、成熟的软件和安全工具、灵活的数值精度以及成熟的制造工艺。因此，任何提出的模拟、光子或神经形态系统都应该与优化的数字实现而非通用或过时的基线进行比较。

![Refer to caption](imgs/hybrid-digital-analogue-neuromorphic-computing/digital.png)

图 1：数字计算作为系统级基线。

#### 2.1.1 更小更高效的模型

AI 向本地设备的迁移得到了减少模型大小、计算量和内存流量的方法的支持。这些方法包括剪枝、量化、知识蒸馏、稀疏性和硬件感知模型设计 [^1] [^6] [^7]。对于语言模型，低秩适配和量化感知微调可以降低适配和存储模型参数的成本。例如，量化感知低秩适配（Quantisation Aware - Low Rank Adaptation, QA-LoRA）将低秩适配与量化感知训练相结合，以支持低比特部署 [^8]。T-MAC 将低比特矩阵乘法重新表述为查表运算，并展示了硬件-软件协同设计如何改进 CPU 上的语言模型推理 [^9]。这些例子表明，模型效率与执行架构密不可分。更小的参数量不一定产生与之成比例的能耗或延迟降低。实际获得的收益取决于数值表示、内存访问、算子支持、调度和硬件利用率。

**设备端处理** 神经网络推理现在可以在仅有数百 KB SRAM 和约 1 到 2 MB 闪存的平台上运行 [^10]。MCUNet 针对微控制器联合设计神经架构和推理运行时，在受限的 SRAM 和闪存预算下，在商用 MCU 上实现了 ImageNet 规模的推理 [^11]。内存感知运行时减少张量生命周期，优化算子调度并重用激活缓冲区，使卷积神经网络能够适配微控制器级别的内存预算 [^11] [^12]。这使得在嵌入式平台（如 Arm Cortex-M MCU、Arduino 类板卡和其他低功耗传感器节点）上部署手势识别、声学或视觉异常检测等任务成为可能 [^13] [^14]。

向边缘 AI 的过渡提供了低延迟、增强的隐私保护和降低的传输成本，同时缓解了偏远或对抗环境中不可靠连接的问题。维持长期现场部署需要严格的系统级主动功耗管理。例如，在农业中，设备可能长期部署且维护有限，需要紧密的硬件-软件集成来直接在设备上处理多模态数据流 [^15] [^16]。因此，电源管理是系统级设计要求，而非次要的实现细节 [^17] [^18]。

#### 2.1.2 电源管理与事件驱动运行

对于许多部署系统，电源管理现在与模型准确率同等重要。高效运行依赖于主动功耗、睡眠电流、感知占空比、无线电传输和热约束。在没有互联网基础设施的偏远地区，自主传感器节点必须在不依赖云计算的情况下编排局部化跟踪和异常警报 [^19]。自适应的去中心化框架拓扑使这些资源受限的节点能够在严格的硬件限制内高效协作 [^20]。事件驱动的感知方法，包括声音唤醒、运动唤醒和视觉唤醒，减少了不必要的处理。动态电压频率调节（Dynamic Voltage and Frequency Scaling, DVFS）、功率门控和占空比通信在设备空闲或仅需低复杂度监控时降低能耗。关于能量收集的微型机器学习（TinyML）研究展示了结合模型压缩、低能耗执行和间歇性计算支持的价值 [^21]。

#### 2.1.3 自适应与协作智能

部署的模型可能会遇到传感器漂移、环境变化、新用户和不断演变的操作需求。持续学习和选择性模型更新可以允许系统在不完全重新训练的情况下适应 [^17]。TinyOL 在受限的微控制器上展示了从流数据进行在线学习 [^14]。这种适应引入了额外的能耗、内存、可靠性和验证成本，应该纳入系统级评估。当多个设备协作时，系统还必须考虑通信、同步和硬件异构性。传统的联邦学习（Federated Learning）通过中心聚合过程协调本地训练 [^22]。节点学习（Node Learning）考虑了一种更去中心化的设置，其中各个节点维护本地模型，并在不需要永久中心聚合器或统一硬件的情况下机会性地交换知识 [^20]。这些方法将系统边界从单个加速器扩展到感知、计算和通信设备的网络。

### 2.2  模拟与物理计算

模拟和物理计算利用器件、材料或波的行为来执行选定的数学运算。这些系统不是将每个运算表示为一系列数字指令，而是将计算映射到物理量上，如电导、电流、相位或光强。当物理运算与计算工作负载紧密匹配时，这可以提供并行性并减少某些形式的数据移动。

对于 AI，主要机会在于大量重复执行的运算，特别是矩阵-向量乘法和连续或稀疏传感器信号的处理。物理运算本身很少是充分的。输入编码、输出转换、非线性函数、内存管理、校准和系统控制通常保持数字化。因此，所得架构通常是混合信号或混合架构，而非纯模拟。

本文重点关注两种物理计算方法：

#### 2.2.1 模拟存内计算

在模拟存内计算（AIMC）中，矩阵权重由交叉阵列（Crossbar Array）内的可编程电导值表示 [^23] [^24]。在每行和每列的交叉点是一个可编程存储器件或电路，代表权重元素 $G_{ij}$。许多提出的非易失性实现使用忆阻式（Memristive）器件，包括阻变式存储器（Resistive Random-Access Memory, RRAM）和相变存储器（Phase-Change Memory, PCM）[^26]。这些器件在不需要连续供电的情况下保持其编程的电导状态，尽管外围电路和控制逻辑在系统运行期间仍会消耗能量。单个器件通常表示非负电导。因此，有符号权重可能需要差分器件对、偏移编码或每个权重使用多个单元。类似地，需要更高有效精度的权重可能分布在多个器件或比特片上。这些编码选择影响阵列面积、编程成本、外围复杂度和能效。输入值被编码为电压、电流、脉冲宽度或脉冲序列，并沿行施加。所得的列电流根据欧姆定律和基尔霍夫定律累积。在理想的电压输入交叉阵列中，在列 $j$ 处测得的电流为

$$
I_{j}=\sum_{i}G_{ij}V_{i},
$$

其中 $G_{ij}$ 是编程的电导值，$V_{i}$ 是编码的输入。因此，阵列通过其物理电学响应并发地评估许多乘加运算（Multiply-Accumulate, MAC）。在读出和转换之后，可以应用数字非线性函数：

$$
Y_{j}=f\!\left(Q_{b}(I_{j})\right),
$$

其中 $Q_{b}(\cdot)$ 表示 $b$ 比特分辨率的模数转换，$f(\cdot)$ 表示非线性激活或后续的数字处理运算。这种空间并行性可以减少物理上分离的内存和算术单元之间权重的重复移动，这是传统数字架构中能耗的主要来源 [^4]。然而，AIMC 并未消除数据移动。输入必须传递到阵列；输出和部分和必须被收集；大矩阵可能需要跨多个平铺（tile）分区。因此，平铺之间的路由、缓冲和累积可能成为显著的系统成本。

##### 编程与推理

需要区分编程阵列和使用阵列进行推理。在推理期间，器件以相对较低的电压读取，以避免干扰其存储的状态。编程 RRAM 或 PCM 器件可能需要重复的写脉冲和写-验证循环，以使每个电导足够接近其目标值。编程能耗和延迟可能远高于读取操作。耐久性也限制了可靠电导更新的次数。这些考虑使得当前许多非易失性 AIMC 系统更适合推理或不频繁的适应，而非连续、高频的权重更新 [^23] [^26]。

##### 器件与电路非理想性

方程 1 中的理想关系并未完全描述物理阵列。编程误差、器件间变异、电导漂移、温度敏感性、电噪声、寄生线电阻和转换器量化导致测量输出与理想结果不同。一个简化的表示是

$$
I^{\mathrm{phys}}_{j}=\sum_{i}\left[G_{ij}+\Delta G^{\mathrm{prog}}_{ij}+\Delta G^{\mathrm{drift}}_{ij}(t,T)\right]\left(V_{i}+\eta_{i}\right)+\Delta I^{\mathrm{line}}_{j}+\eta_{j},
$$

然后是

$$
\hat{Y}_{j}=f\!\left(Q_{b}\!\left(I^{\mathrm{phys}}_{j}\right)\right).
$$

这里，$\Delta G^{\mathrm{prog}}_{ij}$ 表示目标电导和编程电导之间的差异；$\Delta G^{\mathrm{drift}}_{ij}(t,T)$ 表示时间和温度依赖的电导变化；$\Delta I^{\mathrm{line}}_{j}$ 捕获与线电阻和压降相关的误差；$\eta_{i}$ 和 $\eta_{j}$ 表示输入端和输出端的噪声。转换器量化和饱和通过 $Q_{b}(\cdot)$ 表示。这些项的幅度和行为取决于器件技术、阵列架构、工作条件和编码方案 [^24] [^27]。随着阵列增大，阵列级准确性可能变得更难维持，因为线电阻、累积的器件变异、噪声和有限的转换器分辨率相互作用。并不存在通用的最大阵列维度或信噪比阈值。可行的平铺大小取决于器件、电路、编码、工作负载、利用率和误差预算。更大的阵列提供更大的并行性，并可能分摊一些外围成本，但它们可能加剧电学非理想性并增加路由复杂度。因此，平铺大小是硬件-算法协同设计变量，而非固定的设计规则。

##### 管理物理不确定性

AIMC 系统可以在多个层面响应物理不确定性。器件级方法包括迭代写-验证编程、电导状态选择和冗余器件编码。电路级方法包括差分表示、参考列、限流、自适应感知和校准。算法级方法包括硬件感知训练、噪声注入、量化感知训练、使用测量的器件特性重新训练以及混合精度校正 [^24]。数字校正可用于细化不确定的模拟结果。在混合精度安排中，AIMC 阵列执行大量的近似运算，而数字处理器估计或校正残差误差。收益取决于校正成本是否仍小于完全以数字方式执行该运算。过度的校正、重复的重新编程或频繁的校准可能消除原始的 AIMC 能耗优势。电导漂移与 PCM 和某些阻性存储技术特别相关，但其幅度和操作重要性因器件而异。数字控制模块可能监控温度和输出统计数据、应用校准系数、注入参考向量或触发刷新和重新编程。这些操作可能定期发生、在超过监控阈值时发生，或在计划维护期间发生。不应假设它们在每个 AIMC 系统中连续运行。这种责任划分说明了混合计算的角色。模拟阵列提供并行的、数据局部的计算，而数字层提供配置、调度、非线性处理、校准、校正和回退。结合数字神经处理与基于 RRAM 的模拟匹配的混合边缘分类器展示了这一更广泛的原则，尽管它们的具体架构与传统的矩阵-向量乘法交叉阵列不同 [^18]。如图 2 所示，输入值被转换为施加到交叉阵列的电压，其中电导值执行并行矩阵-向量乘法。完整的运算还需要读出、数据转换、数字处理、校准和校正。

![Refer to caption](imgs/hybrid-digital-analogue-neuromorphic-computing/analogue.png)

图 2：模拟存内计算：物理运算与系统开销。

##### 转换与外围开销

一个 AIMC 平铺不仅需要电导阵列。它可能包括输入驱动器或数模转换器、行列选择电路、采样保持级、电流感知、模数转换器、多路复用器、缓冲器、路由和数字控制。根据精度、吞吐量和阵列利用率，这些外围组件可能占平铺能耗、面积和延迟的相当大比例。在更高的输出分辨率或较低的阵列利用率下，转换可能主导平铺能耗预算。有几种方法可以降低这一成本。这些方法在精度、吞吐量、延迟、电路面积和鲁棒性之间引入权衡。例如，较低的转换器精度减少转换成本，但可能增加任务误差或需要额外的数字校正。一个简化的平铺能耗分解是

$$
\begin{split}E_{\mathrm{tile}}=\;&E_{\mathrm{array}}+N_{\mathrm{out}}E_{\mathrm{ADC}}(b_{\mathrm{out}})+N_{\mathrm{in}}E_{\mathrm{drive}}(b_{\mathrm{in}})\\
&+E_{\mathrm{buffer}}+E_{\mathrm{control}}+E_{\mathrm{routing}}+E_{\mathrm{calibration}},\end{split}
$$

其中 $N_{\mathrm{in}}$ 和 $N_{\mathrm{out}}$ 是活跃输入和输出通道的数量，而 $b_{\mathrm{in}}$ 和 $b_{\mathrm{out}}$ 表示它们各自的有效精度。这些项可能是共享的、分摊的或与活动相关的；因此方程 5 是一个核算边界，而非通用电路模型。该方程明确表明，如果转换、路由、缓冲或校准仍占主导地位，则仅降低 $E_{\mathrm{array}}$ 会产生递减的系统级回报。因此，外围感知设计、阵列利用率和工作负载映射必须被视为 AIMC 硬件-算法协同设计中的一流目标 [^23] [^24]。适当的比较是在匹配的任务准确率、延迟和工作条件下，完整的基于 AIMC 的系统与强大的数字实现之间的比较。核心级优势只有在包含输入编码、转换、平铺间通信、数字校正、校准和编程成本之后仍然存在时才有意义。

#### 2.2.2 光子处理

光子计算（Photonic Computing）利用光的传播、干涉和调制来执行选定的数学运算。其主要吸引力在于光信号的高带宽以及在多个物理维度（包括幅度、相位、波长、时间、偏振和空间模式）上编码和处理信息的能力 [^28]。这些特性使光子硬件与线性代数、卷积、傅里叶变换、信号处理以及其他具有大量并行结构的工作负载特别相关。光子处理器不会替代完整的数字系统。电子数据通常必须使用调制器编码到光载波上，而光电检测器和电子读出电路恢复输出。数字处理器仍然负责内存访问、工作负载映射、控制、非线性运算、校准以及与更广泛系统的通信。因此，大多数实际的光子 AI 加速器应该被理解为光电混合系统 [^29] [^30]。如图 3 所示，电子输入调制通过可配置干涉网络的光载波。光学核心通过干涉和传播执行线性变换，而光生成、检测、转换、数字非线性处理和系统控制保持在完整系统边界内。

![Refer to caption](imgs/hybrid-digital-analogue-neuromorphic-computing/photonic.png)

图 3：光子计算的系统级运行。电子输入调制通过可配置干涉网络的光载波以执行线性变换。光电检测、数据转换和数字非线性处理仍然是必需的。光损耗、制造和相位误差、热漂移和转换开销影响实现的系统级性能。

##### 光学线性变换

光子处理器可以使用光场的幅度和相位表示输入向量。如果编码的输入场表示为 $\mathbf{E}_{\mathrm{in}}$，则配置的线性光学网络实现

$$
\mathbf{E}_{\mathrm{out}}=\mathbf{W}_{\mathrm{opt}}\mathbf{E}_{\mathrm{in}},
$$

其中 $\mathbf{W}_{\mathrm{opt}}$ 是由物理光学网络表示的变换。根据架构，变换可以使用马赫-曾德尔干涉仪（Mach-Zehnder Interferometer, MZI）、微环谐振器、衍射元件、波长选择滤波器或相变光子器件实现 [^31]。

光电检测器通常测量光强而不是有符号的复数场：

$$
z_{j}\propto\left|E_{\mathrm{out},j}\right|^{2}.
$$

当必须恢复相位信息或有符号输出时，可以使用相干检测、平衡光电检测器或差分编码。在检测、量化和数字处理之后，任务输出可以表示为

$$
\hat{\mathbf{Y}}=f\!\left(Q_{b}\!\left[\mathcal{D}\left(\mathbf{W}_{\mathrm{opt}}\mathbf{E}_{\mathrm{in}}\right)\right]\right),
$$

其中 $\mathcal{D}(\cdot)$ 表示光学检测，$Q_{b}(\cdot)$ 表示 $b$ 比特分辨率的电子量化，$f(\cdot)$ 表示后续的非线性或数字处理。

##### 干涉仪网格

MZI 使用可控相移组合和分离光信号。MZI 网络可以配置为执行矩阵变换。对于 $N\times N$ 酉变换，矩形 Clements 架构需要可调的 $2\times 2$ 干涉单元 [^25]。

$$
M_{\mathrm{MZI}}=\frac{N(N-1)}{2}
$$

矩形排列提供平衡的光路，并且比一些早期的三角形分解具有更低的光学深度。方程 9 适用于酉变换；这并不意味着任何任意矩阵都可以使用这种大小的单个网格实现。一般的复数矩阵 $\mathbf{W}$ 可以通过奇异值分解表示：

$$
\mathbf{W}=\mathbf{U}\bm{\Sigma}\mathbf{V}^{\dagger}
$$

其中 $\mathbf{U}$ 和 $\mathbf{V}^{\dagger}$ 是酉变换，$\bm{\Sigma}$ 包含奇异值。相应的物理实现可能需要两个干涉仪网格和一组中间光衰减器或放大器。矩形矩阵可能需要填充、分区或替代架构。因此，面积、插入损耗、调谐工作量和控制复杂度随矩阵维度增长。

##### 光学并行性的来源

光子系统提供多种形式的并行性：

- 空间并行性：多个波导、自由空间路径或光学模式并发处理不同的信号分量。
- 波分复用：多个波长通道可以通过共享的光学路径承载和处理独立的值。
- 时分复用：高速率光调制允许值序列通过同一物理算子。
- 基于传播的计算：配置的网络在光信号通过时执行其线性变换。

可用的波长、空间和时间通道的数量是有限的。它受到光带宽、通道间隔、串扰、检测器带宽、调制速率、信噪比和可用光功率的限制。因此，波长复用应该被描述为高并行性，而非无限数量的计算通道。

光学变换本身可以具有低延迟，因为它在传播过程中发生。然而，端到端延迟包括内存访问、调制、光学传播、检测、转换、缓冲和数字控制。此外，光路长度、组件数量和路由复杂度随物理架构增长。因此，光子计算不应被描述为具有普遍恒定的 $\mathcal{O}(1)$ 任务延迟。

##### 能耗与接口成本

被动光学干涉在变换本身内部不需要晶体管开关。然而，完整的光子处理器需要用于光生成、输入调制、权重编程或调谐、检测、电子转换和控制的能量。系统级任务能耗边界可以写为

$$
\begin{split}E_{\mathrm{photonic,task}}=\;&E_{\mathrm{memory}}+E_{\mathrm{laser}}+E_{\mathrm{modulation}}+E_{\mathrm{optical,core}}\\
&+E_{\mathrm{tuning}}+E_{\mathrm{detection}}+E_{\mathrm{conversion}}+E_{\mathrm{digital}}.\end{split}
$$

对于大部分被动的光学核心，$E_{\mathrm{optical,core}}$ 可能相对较小，但这并不意味着零能耗计算。激光器壁插效率、光损耗、调制器驱动能量、检测器灵敏度和模数/数模转换器要求可能主导完整的能耗预算。光学核心还必须在网络深度、扇出和通道数量增加时维持足够的信号功率。

因此，光子学在光学算子以高吞吐量和利用率使用时最具吸引力，从而允许将光源、调制、调谐和转换成本分摊到许多有用的运算上 [^32]。电子域和光学域之间的重复转换可能消除光学核心的优势，特别是对于小工作负载或频繁中断的执行 [^33]。

##### 精度、噪声与光损耗

光子计算是模拟的，因此受到噪声和物理变异的影响，包括激光噪声、散粒噪声、热噪声、光电检测器噪声、相位误差、串扰和制造失配。光功率预算随着信号通过多个组件或被分配到多个输出而变得越来越重要。更高的数值精度通常需要改进的信噪比、更大的光功率、更精确的相位控制或额外的电子校正。

##### 热漂移与校准

MZI 和微环谐振器对制造变异和温度敏感。折射率的变化会改变光学相位和谐振波长，导致实现的矩阵偏离其编程状态。微环架构可能特别敏感，因为它们的运行依赖于保持谐振器和光学通道之间的波长对准 [^34]。

可以使用热加热器、载流子注入、参考信号和反馈控制来配置和稳定光学电路。这些机制增加了静态或动态功耗，占据芯片面积并需要电子监控。非易失性光子材料可以减少连续调谐需求，但它们引入了自己的编程、耐久性、损耗和可变性考虑。

##### 非线性运算

光学干涉和传播自然实现线性变换。光学非线性确实存在，但实际实现可能需要高光功率，引入损耗，提供有限的可重构性，或难以大规模级联 [^28]。

因此，许多当前系统以光学方式执行矩阵运算，并返回到电子学进行非线性激活和控制。这种安排提高了可编程性，但引入了重复的光电和电光转换。这些边界的数量和位置成为重要的架构选择。在每个小运算后转换的系统可能失去光子核心的带宽和能量优势。

## 3  神经形态计算

神经形态计算（Neuromorphic Computing）从生物神经系统汲取灵感，使用分布式状态、时间动态、局部内存访问和稀疏事件通信来处理信息 [^35] [^36]。它不等同于模拟计算或脉冲神经网络（Spiking Neural Network, SNN）。神经形态系统可以是全数字的、混合信号的或基于新兴物理器件的，并且一些系统支持非脉冲事件驱动模型以及生物启发的神经动态。

主要的架构机会在于使计算依赖于活动。事件驱动系统不是以固定速率重复评估密集张量的每个元素，而是仅更新和通信受输入事件影响的状态 [^37]。这种方法与时间稀疏的传感器流和持续运行的边缘系统特别相关。然而，收益取决于完整的实现：时钟或偏置生成、状态存储、事件路由和输入-输出处理即使在生成很少脉冲时也可能消耗能量。

### 3.1  神经动态与事件表示

一个常用的抽象是泄漏积分发放（Leaky Integrate-and-Fire, LIF）神经元。对于神经元 $i$，其膜电位（Membrane Potential）状态可以表示为

$$
C_{\mathrm{m}}\frac{\mathrm{d}V_{i}(t)}{\mathrm{d}t}=-g_{\mathrm{L}}\left[V_{i}(t)-E_{\mathrm{L}}\right]+I_{i}(t),
$$

其中 $C_{\mathrm{m}}$ 是膜电容，$g_{\mathrm{L}}$ 是泄漏电导，$E_{\mathrm{L}}$ 是静息电位，$I_{i}(t)$ 是输入电流。

$$
\text{if }V_{i}(t)\geq V_{\mathrm{th}},\qquad S_{i}(t)=1,\qquad V_{i}(t)\leftarrow V_{\mathrm{reset}}.
$$

突触前脉冲序列可以写为

$$
S_{j}(t)=\sum_{k}\delta\!\left(t-t_{j}^{(k)}\right),
$$

其中 $t_{j}^{(k)}$ 是神经元 $j$ 发出的第 $k$ 个脉冲的时间。

$$
I_{i}(t)=\sum_{j}w_{ij}\left(h\ast S_{j}\right)(t),
$$

其中 $w_{ij}$ 是突触权重，$h(t)$ 是时间响应核，$\ast$ 表示卷积。

LIF 模型只是一种可能的抽象。自适应指数模型支持适应和爆发 [^38]，而谐振模型捕获阈下振荡和频率选择性响应 [^39]。基于电导的多室模型提供更丰富的突触和树突动态表示 [^40]。这些更具表达性的模型可能改进时间处理，但增加状态存储、算术和校准要求。因此，适当的神经元模型是算法-硬件协同设计选择；更多的生物学细节并不天然更可取。

图 4 说明了事件驱动处理路径以及评估神经形态系统时必须包含的更广泛成本 [^35] [^36] [^41]。

![Refer to caption](imgs/hybrid-digital-analogue-neuromorphic-computing/neuromorphic.png)

图 4：神经形态计算的系统级视图。稀疏输入事件被编码并通过有状态神经元网络路由，其中膜状态积分、泄漏、跨越阈值并重置。稀疏活动可以减少计算和通信，但编码、状态更新、路由、内存、基线功耗和系统控制仍然是任务级能耗成本的一部分。### 3.2  活动依赖能耗

稀疏活动可以减少开关、突触处理和通信，但脉冲计数本身并不能决定系统能耗。更有用的任务级分解方式是

$$
\begin{split}E_{\mathrm{task}}={}&P_{\mathrm{base}}T+N_{\mathrm{syn}}E_{\mathrm{syn}}+N_{\mathrm{spk}}E_{\mathrm{route}}\\
&+N_{\mathrm{upd}}E_{\mathrm{state}}+E_{\mathrm{memory}}+E_{\mathrm{I/O}}+E_{\mathrm{host}}.\end{split}
$$

其中 $P_{\mathrm{base}}$ 是执行时间 $T$ 内的基线功耗，$N_{\mathrm{syn}}$ 是传递的突触事件数量，$N_{\mathrm{spk}}$ 是路由的脉冲数据包数量，$N_{\mathrm{upd}}$ 是神经元状态更新次数。其余项表示内存访问、传感器和接口处理以及主机端控制或预处理的能耗。

这个表达式是一种能耗边界划分方式，而非通用的设备模型。在时钟驱动的数字实现中，即使没有脉冲发生，状态更新能耗也可能取决于仿真时间步长。在异步数字实现中，活动可能更直接地决定开关和路由。在混合信号实现中，物理电路可能连续演化神经元状态，但偏置电流、泄漏、校准和通信仍会贡献总能耗。

因此，当有用信息可以用足够少的状态更新和通信事件表示，并且活动减少超过相关的基线和接口成本时，神经形态执行最具优势。每次突触操作的能耗对于表征核心很有用，但要与传统数字系统进行比较，需要的是每个完成任务的能耗 [^42] [^41]。

### 3.3  训练与映射

脉冲神经网络（Spiking Neural Networks, SNNs）是一类可以在上述泄漏积分发放（LIF）神经元结构上定义的神经网络 [^43]。它们专门设计用于处理脉冲序列。要在脉冲神经处理器上运行人工神经网络（ANNs），可以通过从训练好的人工神经网络转换、使用替代梯度直接训练或使用局部和事件驱动的学习规则来获得等效的脉冲神经网络 [^44]。这些方法在硬件上有不同的影响。ANN 到 SNN 的转换可以保留熟悉的训练工作流程，但可能需要许多时间步长或高发放率来再现原始激活值。直接时序训练可以利用脉冲时序和循环状态，但会引入优化和部署复杂性。

硬件感知训练可以纳入对权重精度、扇入、神经元参数、路由容量和允许时间常数的限制。这些约束同时影响任务准确率、延迟和事件活动。在软件中准确的模型在映射后可能会失去能耗优势，如果它需要过高的脉冲速率、重复的时间步长、片外状态访问或不支持的操作。

软件互操作性也是一个开放挑战，因为神经形态平台暴露不同的神经元模型、时序语义和连接约束。神经形态中间表示（Neuromorphic Intermediate Representation）提供了一种在异构平台上表达连续时间神经形态计算的方法 [^45]。

### 3.4  硬件多样性

数字神经形态处理器使用数字逻辑和内存来表示神经元状态、突触权重和事件。示例包括 SpiNNaker、SpiNNaker2 和 Intel Loihi 2 [^46] [^47] [^48]。数字实现通常提供可重现的数值行为和灵活的可编程性，尽管内存访问、离散状态更新和数据包路由仍然是重要的能耗成本。

混合信号系统使用模拟电路处理部分神经或突触动态，同时保留数字通信、配置和控制。例如，BrainScaleS-2 实现了加速的模拟神经元和突触动态，以及数字事件处理和可编程处理器 [^49]。DYNAP-SE2 类似地将模拟神经动态与异步数字事件路由结合 [^50]。这些系统可以直接利用物理动态，但器件失配、工作点变化和校准成为编程模型的一部分。

### 3.5  工作负载适用性与评估

神经形态架构最适合具有持久时序结构和稀疏变化的工作负载，包括基于事件的视觉、常开音频、雷达、触觉感知、生物信号分析、流式异常检测和闭环控制。事件相机是相关的输入设备，因为它们异步报告局部强度变化，而不是传输完整帧 [^51]。它们是传感器而非神经形态处理器，感知、事件编码和数据传输所需的能耗必须保持在评估边界内。当密集的静态输入必须首先转换为长脉冲序列，当需要高发放率来维持准确率，或当不支持的操作反复将执行返回到主机处理器时，优势就不那么确定。延迟也必须谨慎说明：快速的单个事件响应不一定意味着低任务延迟，如果决策需要长的观察窗口。因此，神经形态系统应使用以下指标进行评估：（i）任务准确率，（ii）每任务能耗，（iii）端到端延迟，（iv）事件活动，（v）内存流量，（vi）传感器和主机开销，以及（vii）部署条件下的鲁棒性。像 NeuroBench 这样的基准测试框架很有价值，因为它们将算法级特征与物理系统上的测量分离，并鼓励在声明的工作负载和测量边界下进行比较 [^41]。

## 4  系统级挑战与非理想性

模拟存内计算、光子计算和神经形态计算的优势源于特定的物理操作。这种对物理行为的依赖也引入了变异性、环境敏感性和接口成本。物理加速器的输出可以在概念上表示为

$$
\hat{\mathbf{y}}\approx\mathbf{y}_{\mathrm{ideal}}+\bm{\varepsilon}_{\mathrm{device}}+\bm{\varepsilon}_{\mathrm{circuit}}+\bm{\varepsilon}_{\mathrm{conversion}}+\bm{\varepsilon}_{\mathrm{mapping}}+\bm{\varepsilon}_{\mathrm{environment}}.
$$

其中误差项分别表示器件变异、电路非理想性、转换和量化、硬件映射以及温度、电源变化和老化等环境影响。这些项可能相互作用，不一定独立或可加性；该表达式提供了一个划分框架，而非通用误差模型。

在模拟存内计算中，编程变异、电导漂移、读取噪声、有限电导范围和线电阻会改变有效权重 [^24] [^27] [^23]。光子系统受光学损耗、探测器噪声、制造变异、波长不稳定性和热相位漂移的影响 [^34] [^52]。神经形态系统可能经历参数失配、时序变化、有限扇入、状态更新成本和路由拥塞。这些平台没有通用的有效精度：可实现的准确率取决于器件、电路、编码、阵列大小、工作条件和工作负载容忍度。

物理核心只是系统的一部分。输入必须被检索或感知、编码并传输到加速器，而输出必须被检测、转换、缓冲和通信。当核心规模小、利用率低或被不支持的操作中断时，这些成本可能占主导地位。将权重移近计算可以减少权重移动，但不能消除输入、激活、部分和、事件和控制信息的传输。光学系统仍然需要激光器、调制、检测和电子内存，而神经形态系统保留基线功耗、状态维护、路由和事件编码成本。

编程和校准引入进一步的开销。模拟存内计算设备可能需要迭代的编程和验证操作；光子电路可能需要相位调谐、波长对准和热稳定；神经形态处理器需要将模型映射到有限的神经元、突触、内存和路由资源上。校准消耗能量和时间，其成本取决于执行频率以及校准状态保持有效的时长。持续适应也可能受到编程能耗、器件耐久性、更新不对称性和有限的片上学习支持的约束。

扩展引入器件、电路和封装级挑战。更大的模拟存内计算阵列会加剧线电阻、累积变异和外围负载。光子系统面临光学损耗、相位稳定性、激光集成和电光封装约束 [^52]。神经形态系统需要管理事件路由容量、分布式内存和芯片间通信。制造良率、器件均匀性以及与成熟CMOS工艺的集成仍然重要，尽管这些约束的严重程度取决于技术和代工工艺。

软件必须暴露硬件约束，如精度、阵列维度、支持的神经动态、路由容量和校准状态。在仿真中表现良好的模型在物理映射后可能会有不同表现。像神经形态中间表示这样的中间表示支持跨多个神经形态平台的可移植性，但更广泛的互操作性仍未解决 [^45]。因此，可重现的评估应报告硬件版本、映射方法、工作条件、校准程序、主机参与和测量边界 [^41]。

## 5  走向混合数字-模拟计算

高能效 AI 不需要完全替代数字基础设施。混合系统将合适的操作分配给特定的物理基质，同时保留数字计算用于内存管理、运行时调度、非线性操作、通信、安全和结果验证。因此，有效部署需要跨器件、电路、数值表示、算法、编译器和运行时控制的协同设计 [^53] [^18]。

### 5.1  混合信号集成与接口成本

混合信号电路形成物理信号表示与数字计算之间的操作边界。它不是一种独立的计算范式。信息可以从数字系统进入物理核心，或直接通过传感器或光学前端从环境进入。物理核心可以通过电导、电荷、电压、电流、光幅度、相位或事件时序来表示信息。数字电路可以配置核心、提供编码数据、重建其输出并将其连接到更广泛的系统。然而，在传感器原生系统中，物理处理可能发生在数字化之前。

通用的混合信号处理路径可以写为

$$
\mathbf{x}_{\alpha}\xrightarrow{\mathcal{I}_{\alpha\rightarrow p}}\mathbf{s}_{p}\xrightarrow{\mathcal{P}_{\theta}}\mathbf{r}_{p}\xrightarrow{\mathcal{O}_{p\rightarrow\beta}}\hat{\mathbf{y}}_{\beta},\qquad\alpha,\beta\in\{\mathrm{digital},\mathrm{physical}\},
$$

其中 $\mathcal{I}_{\alpha\rightarrow p}$ 表示输入接口，$\mathcal{P}_{\theta}$ 表示由参数 $\theta$ 配置的物理操作，$\mathcal{O}_{p\rightarrow\beta}$ 表示输出接口。对于数字驱动的加速器，输入接口可能包括编码、数模转换器、驱动器或光学调制器。对于传感器原生处理，输入可能已经是物理的，接口可能只包含转导、调理或直接光学传播。在计算成像中，例如，入射光场可能在光电检测和数字化之前经历物理变换。输出接口可能包括感知、放大、检测、模数转换器或在另一个物理域中的持续处理。

接口可能包含数模转换器、电压或电流驱动器、光学调制器、传感或跨阻放大器、采样保持电路、比较器、模数转换器、多路复用器和信号调理电路。这些组件决定加速器的可用精度、带宽、延迟和能耗 [^54]。

![Refer to caption](https://arxiv.org/html/2608.03514v1/figures/mixed.png)

图 5：与物理-数字集成相关的代表性技术和电路角色。输入可能由数字系统提供，或直接以传感器、电气或光信号形式到达。物理处理可能发生在数字编码之后或数字化之前。这些示例代表独立的实现或使能组件，而非单一系统的各个部分。

图 5 区分了几种形式的混合信号实现。IBM 基于相变存储器（PCM）的模拟存内计算芯片将模拟矩阵-向量乘法与数字激活、通信和控制相结合 [^55] [^56]。EnCharge AI 开发的基于电容器的模拟存内计算和 Mythic 开发的嵌入式闪存矩阵处理使用不同的器件，但都保留了对输入控制、读出和数字集成的需求 [^57] [^58]。Innatera 的 Pulsar 将模拟/混合信号脉冲引擎与数字处理结合，而 SynSense 的 DYNAP-SE2 将模拟神经元和突触动态与异步数字事件路由结合 [^59] [^50]。Aspinity 将模拟处理置于持续监测的传感器附近，以确定何时应激活更高功耗的数字流水线 [^60]。Weebit Nano 的嵌入式阻变式存储器（ReRAM）占据堆栈的不同层级：它是一种使能存储技术，而非完整的处理器，在计算系统中使用仍需要外围电路、校准、通信和软件支持 [^61]。

转换器分辨率产生一个核心权衡。更高的分辨率可以减少量化误差，但通常会增加面积、能耗或延迟。转换器共享可以减少面积，但会引入串行化并可能限制吞吐量。数字控制还可能配置权重或相位设置、监测漂移和温度、应用校正因子并调度重新校准。硬件感知训练可以提高对有限精度和物理变异的鲁棒性，但校正、重复测量和重新训练会消耗资源 [^62]。

因此，完整的能耗边界是：

$$
E_{\mathrm{mixed}}=E_{\mathrm{source}}+E_{\mathrm{input}}+E_{\mathrm{physical}}+E_{\mathrm{output}}+E_{\mathrm{digital}}+E_{\mathrm{control}}+E_{\mathrm{communication}},
$$

这里，$E_{\mathrm{source}}$ 表示当它位于测量边界内时的感知或信号采集。输入接口项可能包括数字编码、转换、调制、转导或信号调理，而输出接口项可能包括检测、放大、感知和转换。当信号进入或离开物理核心而不跨越数字-物理边界时，个别项可能不存在。

这个边界解释了为什么针对阵列、计算宏、处理器和完整应用报告的结果不能直接比较。物理-数字边界的数量和位置是架构选择。围绕小操作的重复转换可能会消除物理核心的优势，而在物理域中保留兼容操作可以分摊编码、转换和通信成本。混合信号集成涉及组件或处理阶段内的接口和耦合的物理-数字操作。混合设计则作用于更高的架构层面，通过选择和协调不同的计算引擎，这些引擎本身可能包含混合信号电路。

### 5.2  混合系统架构

混合数字-模拟计算在协调系统内结合数字和物理处理，将各自适合的操作分配给它们。这些引擎可能使用模拟电子、光子、存内或神经形态原理。它们可能集成在同一芯片上、作为芯粒连接或作为独立组件实现。定义特征是跨不同表示或处理机制的协调计算，而非它们的物理分离。

因此，混合信号和混合计算描述系统的不同层级。混合信号指"物理和数字信号表示的电路级共存与转换"。混合计算描述"如何在数字和物理引擎之间划分计算职责"。模拟加速器是混合计算的一种形式，其中数字主机将选定的操作委托给物理核心。近传感器、传感器内和光学前端处理提供另一种形式，其中物理计算发生在数字化之前。因此，系统可能包含混合信号电路而不构成混合计算架构，而大多数混合数字-模拟系统需要混合信号接口。

这些技术也有重叠但不可互换。神经形态处理器可以使用数字、模拟或混合信号硬件实现，而模拟存内计算和光子加速器可以执行传统的非脉冲神经网络操作。图 6 说明了这些关系。

![Refer to caption](https://arxiv.org/html/2608.03514v1/figures/hybrid0.png)

图 6：数字、物理和神经形态计算之间的关系。神经形态系统可以使用数字、模拟或混合信号硬件。混合信号描述物理信号处理与数字转换、控制或校正的集成。混合计算描述数字和物理计算角色的更高层级协调，包括模拟加速和传感器优先的物理处理。

可部署的混合架构可以通过五个功能层来描述：

- 感知与输入采集：从传统传感器、基于事件的传感器、声学阵列、成像系统或多模态感知平台获取数据。采集的信号可能立即数字化或保留物理形式用于早期处理。
- 物理处理与专用加速：使用模拟存内计算、光子、模拟或神经形态引擎执行合适的矩阵、信号或时序操作。物理处理可能发生在数字化之前，如近传感器或光学前端，或在数字处理器委托合适的计算内核之后。
- 混合信号接口与数据移动：管理物理和数字域之间的转导、编码、调制、感知、转换、缓冲、路由和通信。
- 数字编排：调度工作负载、管理内存、配置物理引擎、执行不支持的操作并协调模型、设备和通信。
- 监测与保障：观察工作条件、检测故障或过度不确定性、应用校正并在需要时提供数字后备。

这些层定义功能职责而非固定的处理顺序。物理处理可能先于数字化、作为数字流水线内的加速器运行或出现在系统的多个点。多个功能可能集成到一个片上系统中、分布在芯粒之间或在边缘设备和主机处理器之间分离。

### 5.3  混合设计模式

循环出现的混合架构可以通过五种设计模式来表达：

- 传感器优先的前端/后端分离：近传感器、传感器内、光子或神经形态前端在数字化或更高层级数字处理之前过滤、变换、压缩或检测事件。数字后端然后分类、决策、通信或记录结果 [^60]。
- 控制器/加速器分离：数字主机准备数据、配置物理加速器、调度合适的操作并检索结果。数字处理器保留编排、不支持的操作和系统控制 [^23] [^24]。图 7 说明了这种安排。
- 粗糙/精细分离：物理引擎产生快速或近似结果，数字方法通过更高精度计算或迭代校正进行细化 [^24]。
- 校正反馈：数字逻辑估计物理误差、补偿漂移或变异，并在需要时重新校准或重新编程物理引擎 [^63]。
- 验证与后备：专用引擎生成候选结果，而数字逻辑检查关键输出，并在置信度不足时重复、校正或重定向执行。

![Refer to caption](https://arxiv.org/html/2608.03514v1/figures/hybrid1.png)

图 7：模拟加速作为一种混合设计模式。数字主机准备和调度工作负载，将合适的操作委托给模拟加速器，并保留不支持的处理、编排和输出验证。

图 8 总结了数字和物理处理之间这些循环出现的协作形式 [^24] [^23] [^63]。

![Refer to caption](https://arxiv.org/html/2608.03514v1/figures/hybrid2.png)

图 8：常见的混合数字-模拟设计模式。物理处理可能发生在数字化之前、作为数字控制的加速器运行、为数字细化生成近似结果、接收数字校正反馈或产生数字验证的输出。

这些模式可以组合。例如，模拟或事件驱动前端可能在数字化之前减少传感器带宽，模拟存内计算加速器可能执行密集神经网络层，数字控制器可能映射工作负载、应用非线性函数、管理校准并验证最终决策。

### 5.4  部署标准与功能互补性

混合架构只有在工作负载与物理引擎匹配，且优势在系统开销包含后仍然存在时才合理。四个条件特别重要：

- 工作负载兼容性：目标操作应与基质匹配，例如模拟存内计算或光子学的密集线性代数，神经形态硬件的稀疏时序处理。
- 足够的活动或重用：重复操作应分摊编程、编码、转换和路由成本。对于事件驱动系统，有用的稀疏性还必须超过基线、状态维护和路由开销 [^35]。
- 可接受的准确率和鲁棒性：任务要求必须容忍物理引擎的有效精度和变异性，或校正必须恢复所需的准确率而不消除其能耗或延迟优势。
- 端到端系统优势：在数据移动、接口、校准、主机处理和通信被计入后，任务能耗或延迟应相对于强数字基线有所改善 [^4] [^23]。

模拟和物理引擎在连续动态、空间并行或局部变换与工作负载匹配时最强；数字系统在条件控制、精确算术、安全执行和成熟软件集成方面仍然更强。当需要可重现性、工作负载频繁变化、利用率低或转换、校准和映射成本超过物理核心优势时，数字执行应保持默认选择。混合计算只有在这种互补性在已部署任务层面产生可测量的改进时才有价值。

## 6  能效作为系统属性

能效并非模拟计算所独有。数字系统长期以来一直使用器件缩放、功率门控、动态电压频率调节（Dynamic Voltage and Frequency Scaling, DVFS）、近阈值操作、异构核心、领域专用加速器、量化和稀疏性来降低能耗 [^3] [^7]。移动和嵌入式平台将这些方法与内存感知调度和占空比循环相结合。因此，模拟、光子和神经形态加速器应与强大的、优化的数字基线进行比较，而不是与未优化的通用实现进行比较。

对于边缘和物理 AI 系统，能耗边界应包括整个任务或任务。合适的分解是

$$
\begin{split}E_{\mathrm{total}}={}&E_{\mathrm{sensing}}+E_{\mathrm{compute}}+E_{\mathrm{memory}}+E_{\mathrm{control}}\\
&+E_{\mathrm{radio}}+E_{\mathrm{actuation}}+E_{\mathrm{idle}}+E_{\mathrm{calibration}}.\end{split}
$$

这里，$E_{\mathrm{sensing}}$ 包括传感器偏置、采集和信号调理；$E_{\mathrm{compute}}$ 包括数字处理器和专用加速器；$E_{\mathrm{memory}}$ 涵盖权重、激活和状态在内存层次结构中的移动；$E_{\mathrm{control}}$ 包括调度、运行时管理、安全和日志记录。项 $E_{\mathrm{radio}}$ 和 $E_{\mathrm{actuation}}$ 适用于系统与其环境通信或物理交互时。空闲项捕获部署间隔内的基线和待机能耗，而 $E_{\mathrm{calibration}}$ 包括测试、调谐、漂移补偿和权重刷新。校准能耗应分摊到需要重新校准之前完成的任务数量上。

驱动可能主导无人机、移动机器人和其他机械主动平台的能耗，但这取决于工作负载和任务。当计算节省可以延长占空比、减少热负荷或使在有限功率预算内操作成为可能时，它们仍然重要。因此，应通过任务持续时间、任务延迟和完成的工作来评估专用加速器的价值，而不仅仅通过核心级算术效率。

## 7  软件、编译器与基准测试

混合数字-模拟系统的可行性取决于能够表示硬件约束并协调异构执行的软件。所需的堆栈包括器件和电路模型、图分区、硬件感知编译、运行时调度、校准支持和硬件在环测试。单一通用堆栈可能不实际，但需要共享抽象以实现可移植性和可重现性。编译器不能总是将物理核心视为确定性算术单元。模拟存内计算映射可能需要考虑权重精度、编程变异、电导漂移和转换器分辨率 [^24]；光子编译需要考虑损耗、相位设置、波长分配和电光边界；神经形态映射需要考虑神经元动态、时间离散化、扇入和路由容量。这些约束应指导在等式（20）定义的系统边界内跨数字和物理引擎的分区。

面向部署的软件堆栈需要四个功能：

- 异构分区：将兼容的算子分配给数字、模拟存内计算、光子或神经形态引擎，同时考虑接口、内存移动和不支持的操作。
- 硬件感知数值优化：使用量化感知或噪声感知训练、混合精度和有针对性的微调，在部署硬件的精度和变异性范围内保持任务性能。
- 运行时编排：管理数据传输、占空比循环、功率状态转换、异步事件、加速器可用性和数字后备。
- 硬件在环校准：测量物理系统的行为，并在需要时将观察到的变异纳入映射、校正或重新训练。

### 7.1  系统级基准测试

峰值每瓦运算次数不足以比较使用不同表示、精度和工作条件的基质。它也可能排除转换、控制、主机处理、冷却和通信。因此，系统级基准测试应报告多指标束

$$
\mathcal{B}=\left\{E_{\mathrm{task}},L_{\mathrm{task}},A_{\mathrm{task}},M_{\mathrm{move}},C_{\mathrm{cal}},R_{\mathrm{field}},P_{\mathrm{prog}},C_{\mathrm{deploy}}\right\}.
$$

这些坐标具有以下含义：

- $E_{\mathrm{task}}$：任务能耗，包括在声明边界内的接口、控制和主机参与。
- $L_{\mathrm{task}}$：端到端延迟，包括传输、校正和同步。
- $A_{\mathrm{task}}$：在声明条件下的任务性能（准确率、误差、奖励或稳定性）。
- $M_{\mathrm{move}}$：数据移动的量和位置；位计数有用，但能耗取决于传输发生的位置和方式。
- $C_{\mathrm{cal}}$：校准开销，报告为分摊能耗、时间、频率和不可用系统时间。
- $R_{\mathrm{field}}$：跨温度、电源、老化和器件变异的性能变化。
- $P_{\mathrm{prog}}$：可编程性和重定向努力——支持的算子、编译和所需的工程干预。
- $C_{\mathrm{deploy}}$：部署成本，包括封装、集成、工具、测试和认证。

表 1：报告的加速器结果及其声明的测量边界。由于工作负载、精度和包含的系统组件不同，数值不能直接比较。

| 技术 | 指标 | 报告值 | 来源中声明的测量边界 | 参考文献 |
| --- | --- | --- | --- | --- |
| 模拟存内计算（PCM，34 块，14 nm） | 能效 | 高达 12.4 TOPS/W | 芯片持续结果，包括块间通信和模拟外围电路，但不包括完整产品所需的辅助数字计算和 SRAM | [^56] |
| 模拟存内计算（PCM，64 核，14 nm） | 吞吐量和能效 | 63.1 TOPS，9.76 TOPS/W（单相，低精度）；16.1 TOPS，2.48 TOPS/W（四相，高精度）；8 位输入输出 | 芯片级结果，包括片上数字激活函数和核间通信网络 | [^55] |
| 光子加速器（>16,000 个组件） | 周期延迟 | 运行高达 1 GHz；每周期延迟报告可能低至 3 ns | 光学乘加核心通过 2.5D 封装与电子逻辑、内存和控制芯片共同集成 | [^32] |

等式（21）中的束不是标量分数：其坐标具有不同的单位，不应折叠为任意权重。相反，比较应报告工作负载、任务性能约束、批量大小、占空比、工艺技术、内存层次结构、转换器精度、校准策略、主机参与和测量边界，并应至少区分三个结果：（i）专用核心，（ii）完整混合系统，以及（iii）在匹配任务性能和代表性工作条件下的优化数字基线。像 NeuroBench 这样的基准测试框架为将算法特征与物理系统测量分离提供了有用的基础 [^41]。表 1 说明了为什么这很重要：每个来源都明确声明了自己的测量边界，这些边界在研究之间有所不同，因此这些值不能用于相互排名底层技术。

## 8  综合：采用路径

数字计算仍然是默认平台，因为它结合了可靠的硬件、成熟的软件、已建立的安全机制和经过验证的部署实践。因此，模拟、光子和神经形态技术可能作为数字治理系统内的专用引擎被采用。数字主机通常会管理工作负载分配、内存、校准、验证，并在物理结果不确定或不可靠时提供后备。

最近的芯片级演示表明，这些技术正在超越孤立的器件实验 [^55] [^56] [^32]。然而，它们的价值取决于在转换、通信、控制和校准被包含后是否仍然存在优势。当物理加速器相对于优化的数字基线改善任务级能耗、延迟或能力时，它是合理的。讨论还扩展到新兴的异构和分布式架构，包括协调多个专用计算引擎或支持跨设备协作学习的系统。

采用可能是渐进的和工作负载特定的。有前景的机会包括重复矩阵操作、稀疏时序处理和常开感知，特别是在能量受限的系统中，如可穿戴设备、机器人和无人机。进步还取决于将半导体材料、器件和芯片设计与 AI、算法和软件连接起来。材料和制造工艺影响密度、精度、变异性、耐久性和运行稳定性，而芯片架构决定计算元件、内存、互连和混合信号接口的组织方式。跨这些层级的早期协同设计可以使物理能力与 AI 工作负载、软件工具和部署要求保持一致 [^3] [^23] [^52]。

这种转变还取决于使物理硬件对 AI 和软件研究人员可访问的开发环境。开发就绪的平台提供文档化的算子、数值约束、校准控制、性能计数器和稳定的软件接口。器件感知的模拟器和仿真器允许在物理硬件广泛可用之前训练、映射和测试模型，同时表示现实的精度、噪声、漂移、延迟和转换成本。通用中间表示、编译器支持、软件开发工具包和远程可访问的测试平台降低了实验障碍并提高了可重现性 [^62] [^45]。与物理硬件的测量进行比较揭示了仿真模型是否准确表示器件、接口和系统成本。当模拟和物理计算的知识通过 AI、数字计算和软件研究人员可以理解和应用的可访问概念、模型和工具来表达时，它会变得更有用，而不会失去基本的技术准确性。系统级协同设计方法可以防止技术上高效的器件围绕仍然难以映射、集成或部署的操作开发。这一基础对于异构、上下文感知的物理 AI 特别相关，在这种情况下，专用计算引擎、传感器、通信系统和执行器在不断变化的工作负载、环境和资源约束下协作。
## 致谢

本研究得到了英国工程与物理科学研究委员会（Engineering and Physical Sciences Research Council, EPSRC）通过 TinyML UK Network（项目编号 UKRI3297）的支持。TinyML-UK Network 旨在支持 AI 硬件、边缘计算、神经形态计算、软件、系统工具和定制 AI 硬件领域的跨学科合作。作者还感谢 EPSRC ProSensing 项目（低功耗、高速、自适应处理感知一体能力项目，资助编号 EP/Y030176/1）的支持。

[^1]: G. Hinton, O. Vinyals, and J. Dean (2015) Distilling the knowledge in a neural network. In NIPS Deep Learning and Representation Learning Workshop, Cited by: §1, §2.1.1.

[^2]: J. Gou, B. Yu, S. J. Maybank, and D. Tao (2021) Knowledge distillation: a survey. International Journal of Computer Vision 129, pp. 1789–1819. External Links: [Document](https://dx.doi.org/10.1007/s11263-021-01453-z) Cited by: §1.

[^3]: W. J. Dally, Y. Turakhia, and S. Han (2020) Domain-specific hardware accelerators. Communications of the ACM 63 (7), pp. 48–57. Cited by: §1, §2.1, §6, §8.

[^4]: M. Horowitz (2014) Computing's energy problem (and what we can do about it). In Proceedings of the IEEE International Solid-State Circuits Conference, pp. 10–14. Cited by: §1, §2.2.1, 4th item.

[^5]: V. Sze, Y. Chen, T. Yang, and J. S. Emer (2017) Efficient processing of deep neural networks: a tutorial and survey. Proceedings of the IEEE 105 (12), pp. 2295–2329. Cited by: §2.1.

[^6]: S. Han, H. Mao, and W. J. Dally (2016) Deep compression: compressing deep neural networks with pruning, trained quantization and huffman coding. In Proceedings of the International Conference on Learning Representations (ICLR), Cited by: §2.1.1, §2.1.

[^7]: E. Frantar, S. Ashkboos, T. Hoefler, and D. Alistarh (2023) SparseGPT: massive language models can be accurately pruned in one-shot. In Proceedings of the 40th International Conference on Machine Learning (ICML), Cited by: §2.1.1, §6.

[^8]: Y. Xu, L. Xie, X. Gu, X. Chen, H. Chang, H. Zhang, Z. Chen, X. Zhang, and Q. Tian (2023) QA-LoRA: quantization-aware low-rank adaptation of large language models. arXiv preprint arXiv:2309.14717. Cited by: §2.1.1.

[^9]: J. Wei, S. Cao, T. Cao, L. Ma, L. Wang, Y. Zhang, and M. Yang (2024) T-MAC: CPU renaissance via table lookup for low-bit LLM deployment on edge. arXiv preprint arXiv:2407.00088. Cited by: §2.1.1.

[^10]: A. Pullini, F. Conti, D. Rossi, I. Loi, A. Di Mauro, and L. Benini (2019) Mr. wolf: an energy-precision scalable parallel ultra low power SoC for IoT edge processing. IEEE Journal of Solid-State Circuits 54 (7), pp. 1970–1981. Cited by: §2.1.1.

[^11]: J. Lin, W. Chen, Y. Lin, J. Cohn, C. Gan, and S. Han (2020) MCUNet: tiny deep learning on IoT devices. In Advances in Neural Information Processing Systems, Vol. 33, pp. 11711–11722. Cited by: §2.1.1.

[^12]: J. Lin, W. Chen, H. Cai, C. Gan, and S. Han (2021) MCUNetV2: memory-efficient patch-based inference for tiny deep learning. In Advances in Neural Information Processing Systems, Cited by: §2.1.1.

[^13]: M. Gibbs, K. Woodward, and E. Kanjo (2023) Combining multiple tiny machine learning models for multimodal context-aware stress recognition on constrained microcontrollers. IEEE Micro 44 (3), pp. 54–62. External Links: [Document](https://dx.doi.org/10.1109/MM.2023.3329218) Cited by: §2.1.1.

[^14]: H. Ren, D. Anicic, and T. Runkler (2021) TinyOL: TinyML with online learning on microcontrollers. In Proceedings of the International Joint Conference on Neural Networks (IJCNN), pp. 1–8. Cited by: §2.1.1, §2.1.3.

[^15]: B. C. Patrick, E. Kanjo, and O. Kaiwartya (2026) Review of movement sensor applications in livestock animal activity recognition: communications, data collection practices, and edge-ai solutions. Smart Agricultural Technology 14, pp. 100412. External Links: [Document](https://dx.doi.org/10.1016/j.atech.2026.100412) Cited by: §2.1.1.

[^16]: Q. Zhang and E. Kanjo (2025) A multicore and edge tpu-accelerated multimodal tinyml system for livestock behavior recognition. IEEE Transactions on Mobile Computing 24 (10), pp. 5412–5425. External Links: [Document](https://dx.doi.org/10.1109/TMC.2025.3524618) Cited by: §2.1.1.

[^17]: G. I. Parisi, R. Kemker, J. L. Part, C. Kanan, and S. Wermter (2019) Continual lifelong learning with neural networks: a review. Neural Networks 113, pp. 54–71. Cited by: §2.1.1, §2.1.3.

[^18]: K. Woodward, E. Kanjo, G. Papandroulidakis, S. Agwa, and T. Prodromakis (2026) A hybrid edge classifier: combining tinyml-optimised cnn with rram-cmos acam for energy-efficient inference. IEEE Transactions on Knowledge and Data Engineering 38 (4), pp. 2122–2135. External Links: [Document](https://dx.doi.org/10.1109/TKDE.2026.3655717) Cited by: §2.1.1, §2.2.1, §5.

[^19]: B. Patrick, T. Johnson, and E. Kanjo (2024) Internetless low-cost sensing system for real-time livestock monitoring. IEEE Wireless Communications Letters 13 (5), pp. 1284–1288. External Links: [Document](https://dx.doi.org/10.1109/LWC.2024.10529547) Cited by: §2.1.2.

[^20]: E. Kanjo and M. Aslanov (2026) Node learning: a framework for adaptive, decentralised and collaborative network edge ai. arXiv preprint arXiv:2602.16814. Cited by: §2.1.2, §2.1.3.

[^21]: S. Islam, J. Deng, S. Zhou, C. Pan, C. Ding, and M. Xie (2021) Enabling fast deep learning on tiny energy-harvesting IoT devices. arXiv preprint arXiv:2105.01003. Cited by: §2.1.2.

[^22]: H. B. McMahan, E. Moore, D. Ramage, S. Hampson, and B. A. y Arcas (2017) Communication-efficient learning of deep networks from decentralized data. In Proceedings of the 20th International Conference on Artificial Intelligence and Statistics (AISTATS), pp. 1273–1282. Cited by: §2.1.3.

[^23]: A. Sebastian, M. Le Gallo, R. Khaddam-Aljameh, and E. Eleftheriou (2020) Memory devices and applications for in-memory computing. Nature Nanotechnology 15, pp. 529–544. Cited by: 1st item, §2.2.1, §2.2.1, §2.2.1, §4, 2nd item, 4th item, §5.3, §8.

[^24]: M. Le Gallo, A. Sebastian, G. Cherubini, H. Giefers, T. Tuma, and E. Eleftheriou (2018) Mixed-precision in-memory computing. Nature Electronics 1 (9), pp. 511–519. Cited by: 1st item, §2.2.1, §2.2.1, §2.2.1, §2.2.1, §4, 2nd item, 3rd item, §5.3, §7.

[^25]: W. R. Clements, P. C. Humphreys, B. J. Metcalf, W. S. Kolthammer, and I. A. Walmsley (2016) An optimal design for universal multiport interferometers. Optica 3 (12), pp. 1460–1465. Cited by: 2nd item, §2.2.2.

[^26]: M. A. Zidan, J. P. Strachan, and W. D. Lu (2018) The future of electronics based on memristive systems. Nature Electronics 1, pp. 22–29. Cited by: §2.2.1, §2.2.1.

[^27]: S. R. Nandakumar, M. Le Gallo, I. Boybat, B. Rajendran, A. Sebastian, and E. Eleftheriou (2018) A phase-change memory model for neuromorphic computing. Journal of Applied Physics 124 (15), pp. 152135. Cited by: §2.2.1, §4.

[^28]: T. Fu, J. Zhang, R. Sun, Y. Huang, W. Xu, S. Yang, Z. Zhu, and H. Chen (2024) Optical neural networks: progress and challenges. Light: Science & Applications 13, pp. 263. External Links: [Document](https://dx.doi.org/10.1038/s41377-024-01590-3) Cited by: §2.2.2, §2.2.2.

[^29]: W. B. et al. (2020) Programmable photonic circuits. Nature 586 (7830), pp. 520–530. Cited by: §2.2.2.

[^30]: G. Cong and S. Namiki (2026) Photonic neural networks: principles, progress, and prospects toward streaming processes. J. Lightwave Technol. 44 (3), pp. 821–844. External Links: [Link](https://opg.optica.org/jlt/abstract.cfm?URI=jlt-44-3-821) Cited by: §2.2.2.

[^31]: J. Feldmann, N. Youngblood, M. Karpov, H. Gehring, X. Li, M. Stappers, M. Le Gallo, X. Fu, A. Lukashchuk, A. S. Raja, J. Liu, C. D. Wright, A. Sebastian, T. J. Kippenberg, W. H. P. Pernice, and H. Bhaskaran (2021) Parallel convolutional processing using an integrated photonic tensor core. Nature 589, pp. 52–58. External Links: [Document](https://dx.doi.org/10.1038/s41586-020-03070-1) Cited by: §2.2.2.

[^32]: S. Hua, E. Divita, S. Yu, B. Peng, C. Roques-Carmes, Z. Su, Z. Chen, Y. Bai, J. Zou, Y. Zhu, Y. Xu, C. C. Lu, Y. Di, H. Chen, L. Jiang, L. Wang, L. Ou, C. Zhang, J. Chen, W. Zhang, H. Zhu, W. Kuang, L. Wang, H. Meng, M. Steinman, and Y. Shen (2025) An integrated large-scale photonic accelerator with ultralow latency. Nature 640 (8058), pp. 361–367. External Links: [Document](https://dx.doi.org/10.1038/s41586-025-08786-6), [Link](https://doi.org/10.1038/s41586-025-08786-6) Cited by: §2.2.2, Table 1, §8.

[^33]: H. Zhou and J. Dong (2026) Prospects of photonic computing for artificial intelligence. National Science Review. External Links: ISSN 2095-5138, [Document](https://dx.doi.org/10.1093/nsr/nwag089), [Link](https://doi.org/10.1093/nsr/nwag089) Cited by: §2.2.2.

[^34]: S. Biasi, G. Donati, A. Lugnan, M. Mancinelli, E. Staffoli, and L. Pavesi (2023) Photonic neural networks based on integrated silicon microresonators. arXiv preprint arXiv:2306.04779. Cited by: §2.2.2, §4.

[^35]: G. Indiveri, B. Linares-Barranco, T. J. Hamilton, A. van Schaik, R. Etienne-Cummings, T. Delbruck, S. Liu, P. Dudek, P. Häfliger, S. Renaud, et al. (2011) Neuromorphic silicon neuron circuits. Frontiers in Neuroscience 5, pp. 73. Cited by: §3.1, §3, 2nd item.

[^36]: D. Kudithipudi et al. (2025) Neuromorphic computing at scale. Nature 637, pp. 801–812. External Links: [Document](https://dx.doi.org/10.1038/s41586-024-08253-8) Cited by: §3.1, §3.

[^37]: S. A. Gabayre, M. Illeperuma, V. De-Silva, X. Shi, and S. E. Savel'ev (2025) Advancements in neuromorphic computing for bio-inspired artificial vision: a review. Neurocomputing 653, pp. 131221. External Links: [Document](https://dx.doi.org/10.1016/j.neucom.2025.131221) Cited by: §3.

[^38]: R. Brette and W. Gerstner (2005) Adaptive exponential integrate-and-fire model as an effective description of neuronal activity. Journal of Neurophysiology 94 (5), pp. 3637–3642. External Links: [Document](https://dx.doi.org/10.1152/jn.00686.2005) Cited by: §3.1.

[^39]: E. M. Izhikevich (2001) Resonate-and-fire neurons. Neural Networks 14 (6–7), pp. 883–894. External Links: [Document](https://dx.doi.org/10.1016/S0893-6080%2801%2900078-8) Cited by: §3.1.

[^40]: W. Gerstner, W. M. Kistler, R. Naud, and L. Paninski (2014) Neuronal dynamics: from single neurons to networks and models of cognition. Cambridge University Press. External Links: [Document](https://dx.doi.org/10.1017/CBO9781107447615) Cited by: §3.1.

[^41]: J. Yik et al. (2025) The neurobench framework for benchmarking neuromorphic computing algorithms and systems. Nature Communications 16, pp. 1545. External Links: [Document](https://dx.doi.org/10.1038/s41467-025-56739-4) Cited by: §3.1, §3.2, §3.5, §4, §7.1.

[^42]: C. Ostrau, C. Klarhorst, M. Thies, and U. Rückert (2022) Benchmarking neuromorphic hardware and its energy expenditure. Frontiers in Neuroscience 16, pp. 873935. External Links: [Document](https://dx.doi.org/10.3389/fnins.2022.873935) Cited by: §3.2.

[^43]: M. Illeperuma, R. Pina, V. D. Silva, and X. Liu (2024) Novel directions for neuromorphic machine intelligence guided by functional connectivity: a review. Machines 12 (8), pp. 574. External Links: [Document](https://dx.doi.org/10.3390/machines12080574) Cited by: §3.3.

[^44]: E. O. Neftci, H. Mostafa, and F. Zenke (2019) Surrogate gradient learning in spiking neural networks: bringing the power of gradient-based optimization to spiking neural networks. IEEE Signal Processing Magazine 36 (6), pp. 51–63. External Links: [Document](https://dx.doi.org/10.1109/MSP.2019.2931595) Cited by: §3.3.

[^45]: J. E. Pedersen et al. (2024) Neuromorphic intermediate representation: a unified instruction set for interoperable brain-inspired computing. Nature Communications 15, pp. 8122. External Links: [Document](https://dx.doi.org/10.1038/s41467-024-52259-9) Cited by: §3.3, §4, §8.

[^46]: S. B. Furber, F. Galluppi, S. Temple, and L. A. Plana (2014) The SpiNNaker project. Proceedings of the IEEE 102 (5), pp. 652–665. Cited by: §3.4.

[^47]: H. A. Gonzalez, J. Huang, F. Kelber, K. K. Nazeer, T. Langer, C. Liu, M. Lohrmann, A. Rostami, M. Schöne, B. Vogginger, T. C. Wunderlich, Y. Yan, M. Akl, and C. Mayr (2024) SpiNNaker2: a large-scale neuromorphic system for event-based and asynchronous machine learning. Note: arXiv:2401.04491 External Links: [Document](https://dx.doi.org/10.48550/arXiv.2401.04491) Cited by: §3.4.

[^48]: G. Orchard, E. P. Frady, M. Davies, et al. (2021) Loihi 2: an asynchronous neuromorphic processor for programmable spiking neural networks. Intel Technology Journal 25 (1). Cited by: §3.4.

[^49]: C. Pehle, S. Billaudelle, B. Cramer, J. Kaiser, K. Schreiber, Y. Stradmann, J. Weis, A. Leibfried, E. Müller, and J. Schemmel (2022) The BrainScaleS-2 accelerated neuromorphic system with hybrid plasticity. Frontiers in Neuroscience 16, pp. 795876. External Links: [Document](https://dx.doi.org/10.3389/fnins.2022.795876) Cited by: §3.4.

[^50]: O. Richter, C. Wu, A. M. Whatley, G. Köstinger, C. Nielsen, N. Qiao, and G. Indiveri (2024) DYNAP-SE2: a scalable multi-core dynamic neuromorphic asynchronous spiking neural network processor. Neuromorphic Computing and Engineering 4 (1), pp. 014003. External Links: [Document](https://dx.doi.org/10.1088/2634-4386/ad1cd7) Cited by: §3.4, §5.1.

[^51]: G. Gallego, T. Delbrück, G. Orchard, C. Bartolozzi, B. Taba, A. Censi, S. Leutenegger, A. J. Davison, J. Conradt, K. Daniilidis, and D. Scaramuzza (2022) Event-based vision: a survey. IEEE Transactions on Pattern Analysis and Machine Intelligence 44 (1), pp. 154–180. External Links: [Document](https://dx.doi.org/10.1109/TPAMI.2020.3008413) Cited by: §3.5.

[^52]: S. Shekhar et al. (2024) Roadmapping the next generation of silicon photonics. Nature Communications 15, pp. 751. External Links: [Document](https://dx.doi.org/10.1038/s41467-024-44750-0) Cited by: §4, §4, §8.

[^53]: H. Cai, C. Gan, T. Wang, Z. Zhang, and S. Han (2020) Once-for-all: train one network and specialize it for efficient deployment. In Proceedings of the International Conference on Learning Representations (ICLR), Cited by: §5.

[^54]: F. Aguirre, A. Sebastian, M. L. Gallo, W. Song, T. Wang, J. J. Yang, et al. (2024) Hardware implementation of memristor-based artificial neural networks. Nature Communications 15, pp. 1974. External Links: [Document](https://dx.doi.org/10.1038/s41467-024-45670-9) Cited by: §5.1.

[^55]: M. L. Gallo, R. Khaddam-Aljameh, M. Stanisavljevic, A. Vasilopoulos, et al. (2023) A 64-core mixed-signal in-memory compute chip based on phase-change memory for deep neural network inference. Nature Electronics 6 (9), pp. 680–693. External Links: [Document](https://dx.doi.org/10.1038/s41928-023-01010-1) Cited by: §5.1, Table 1, §8.

[^56]: S. Ambrogio, P. Narayanan, A. Okazaki, A. Fasoli, C. Mackin, et al. (2023) An analog-AI chip for energy-efficient speech recognition and transcription. Nature 620, pp. 768–775. External Links: [Document](https://dx.doi.org/10.1038/s41586-023-06337-5) Cited by: §5.1, Table 1, §8.

[^57]: J. Lee, H. Valavi, Y. Tang, and N. Verma (2021) Fully row/column-parallel in-memory computing SRAM macro employing capacitor-based mixed-signal computation with 5-b inputs. In 2021 Symposium on VLSI Circuits, External Links: [Document](https://dx.doi.org/10.23919/VLSICircuits52068.2021.9492444) Cited by: §5.1.

[^58]: Mythic (2021) An evolution in power management with mythic's analog matrix processor. Note: [https://mythic.ai/whats-new/an-evolution-in-power-management-with-mythics-analog-matrix-processor/](https://mythic.ai/whats-new/an-evolution-in-power-management-with-mythics-analog-matrix-processor/) Company technical resource; accessed 31 July 2026 Cited by: §5.1.

[^59]: Innatera Nanosystems (2025) Innatera showcases neuromorphic processor for ambient intelligence at CES 2025. Note: [https://www.innatera.com/newsroom/innatera-showcases-revolutionary-neuromorphic-processor-enabling-next-generation-ambient-intelligence-at-ces-2025/](https://www.innatera.com/newsroom/innatera-showcases-revolutionary-neuromorphic-processor-enabling-next-generation-ambient-intelligence-at-ces-2025/) Company product information; accessed 31 July 2026 Cited by: §5.1.

[^60]: Aspinity (2024) AnalogML technology. Note: [https://www.aspinity.com/technology/](https://www.aspinity.com/technology/) Company technical resource; accessed 31 July 2026 Cited by: 1st item, §5.1.

[^61]: G. Piccolboni (2024) A complete no-brainer: ReRAM for neuromorphic computing. Weebit Nano. Note: [https://www.weebit-nano.com/wp-content/uploads/2024/06/IMW2024-Weebit-technology-IP-company-embedded-RRAM-ReRAM-NVM-for-semiconductors-replacing-Flash-memory-Neuromorphic-Computing.pdf](https://www.weebit-nano.com/wp-content/uploads/2024/06/IMW2024-Weebit-technology-IP-company-embedded-RRAM-ReRAM-NVM-for-semiconductors-replacing-Flash-memory-Neuromorphic-Computing.pdf) Presented at the IEEE International Memory Workshop; accessed 31 July 2026 Cited by: §5.1.

[^62]: M. J. Rasch, C. Mackin, M. L. Gallo, et al. (2023) Hardware-aware training for large-scale and diverse deep learning inference workloads using in-memory computing-based accelerators. Nature Communications 14, pp. 5282. External Links: [Document](https://dx.doi.org/10.1038/s41467-023-40770-4) Cited by: §5.1, §8.

[^63]: A. Lottarini, A. Vasan, J. Wawrzynek, and K. Bhatt (2021) Reaxion: a hardware evaluation framework for analog computing. In Proceedings of the IEEE International Symposium on High-Performance Computer Architecture (HPCA), Cited by: 4th item, §5.3.
