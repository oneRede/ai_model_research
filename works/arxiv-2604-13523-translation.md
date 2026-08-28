---
sourceTitle: "TensorLift: Automatic Extraction of Tensor-Level ISA Semantics from Accelerator RTL via MLIR Semantic Lifting"
sourceUrl: https://arxiv.org/abs/2604.13523
authors:
  - Ruijie Gao
  - Haoran Jin
  - Jirong Yang
  - Nathaniel Bleier
publishDate: 2026-04-15
translationDate: 2026-08-28
pipelineRunId: arxiv-2604-13523
pipelineSource: translate/arxiv-2604-13523
sourceFigureCount: 3
---

# TensorLift: 通过 MLIR 语义提升从加速器 RTL 自动提取张量级 ISA 语义

**会议**：IEEE/ACM International Conference on Computer-Aided Design; November 08–12, 2026; San Jose, CA, USA  
**DOI**: [10.1145/3831252.3833946](https://doi.org/10.1145/3831252.3833946)  
**ISBN**: 979-8-4007-2873-0/2026/11

**作者**：  
Ruijie Gao<sup>1</sup>、Haoran Jin<sup>1</sup>、Jirong Yang<sup>2*</sup>、Nathaniel Bleier<sup>1</sup>

**单位**：  
<sup>1</sup> Computer Science and Engineering, University of Michigan, Ann Arbor, MI  
<sup>2</sup> Computer Science, University of Texas at Austin, Austin, TX

**联系方式**：{ruijieg, allenjin, nbleier}@umich.edu, polarisyjr@utexas.edu

## 摘要

大多数已提出的张量加速器（Tensor Accelerator）缺乏完善的指令集架构（ISA）文档和编译器后端，仅通过手写内核覆盖少数算子进行测试。最近的研究（TAIDL、ACT）表明，张量级 ISA 规范足以自动生成完整的软件栈。然而，编写这种规范仍然是一个手动的、需要专家驱动的过程。

我们提出 TensorLift，这是首个基于 MLIR 的端到端管道，能够将从寄存器传输级（RTL）提取的加速器语义提升到类似 TAIDL 的张量 ISA 规范。在先前的架构级模型提取（产生位级中间表示（IR））的基础上，一个 8 遍 MLIR 管道逐步恢复张量结构——乘累加（MAC）惯用模式、饱和语义、多维缓冲区组织和布局转换——并生成 ACT 生态系统可直接使用的规范。

在 Gemmini 和 VTA 上，TensorLift 捕获了这两个设计解码的所有硬件指令，涵盖 156 个 MLIR 文件，将提取的位级 MLIR 总体压缩了 24.8% 和 41.2%，在处理单元（PE）上最高达到 92.9%，控制器模块保留了不可约简的控制逻辑。它恢复了手写参考规范所遗漏的硬件特性——多银行直接内存访问（DMA）配置、池化和 im2col——并且无需修改即可提升 VTA。核心计算和数据移动语义通过 Z3 可满足性模理论（SMT）求解器证明与 RTL 提取模型等价，其余部分通过黄金仿真器数据验证。输入到 ACT 后，提取的规范生成的编译器后端与手写 Gemmini 内核性能持平（几何平均值 $1.014\times$），提供了从 RTL 到可工作软件栈的自动化路径。

**关键词**：张量加速器、ISA 提取、MLIR、语义提升

## 1. 引言

![概览流程图，对比两种现有方法与本工作。自顶向下路径（ACT 生态系统）从人工架构师编写的手写张量级 TAIDL ISA 规范开始，产生测试预言机、编译器后端和经验证的重写。自底向上路径（ILA 框架与 autoGenILA）从 RTL 设计开始，仅产生 LLVM IR 中的标量级模型。它们之间的红色横杠标志着关键差距：没有从 RTL 到张量级规范的自动化路径。下方，TensorLift 分三个阶段跨越这一差距，将 Verilog RTL 转换为低级 MLIR，进行语义提升，并组装成可供同样的下游 ACT 工具使用的 TAIDL 加速器定义。](imgs/arxiv-2604-13523/img-001-overview.png)

**图 1**. 现有技术格局概览。TensorLift 弥合了自底向上 RTL 提取（标量级模型）与自顶向下编译器自动化（假设手写 TAIDL 规范）之间的差距。

深度学习工作负载的快速增长推动了专用张量加速器的激增。Gemmini [^12]、MAERI [^23]、SIGMA [^33]、Eyeriss [^5]、NVDLA [^7] 和 FEATHER [^38] 等设计探索了多样的微架构创新——脉动阵列（Systolic Array）、可重配置互连、灵活的数据流引擎——在性能和能效上相比通用处理器实现了数量级的提升。然而，只有少数供应商支持的平台——Google 的 TPU [^22] 配合 XLA [^34]、Intel AMX [^18] 配合 oneDNN [^32]、以及 NVIDIA GPU 配合 CUDA/cuDNN [^6]——拥有成熟的编译器工具链，将它们连接到 PyTorch、JAX [^3] 和 TensorFlow 等框架。如表 1 所总结，拥有端到端编译器支持的加速器不到五个，而超过十多个开源设计缺乏任何可用的后端，只能通过手写内核库进行测试，这些库覆盖的算子集很窄且缺少跨层融合——导致大多数提出的硬件无法端到端运行真实的机器学习模型。

**表 1**. 代表性开源张量/DNN 加速器的软件栈就绪程度（● 可用、◐ 部分可用、○ 不可用）。TensorLift 针对具有开源 RTL 但无 ISA 规范的加速器。

| 加速器 | ISA 规范 | 编译器后端 | 开源 RTL | 测试预言机 |
| --- | --- | --- | --- | --- |
| MAERI [^23] | ○ | ○ | ● | ○ |
| SIGMA [^33] | ○ | ○ | ● | ○ |
| Eyeriss [^5] | ○ | ○ | ◐ | ○ |
| MAGNet [^41] | ○ | ○ | ● | ○ |
| DNNBuilder [^45] | ○ | ○ | ● | ○ |
| FlexASR [^36] | ○ | ○ | ● | ○ |
| SPAGHETTI [^13] | ○ | ○ | ● | ○ |
| NVDLA [^7] | ◐ | ◐ | ● | ◐ |
| Gemmini [^12] | ◐ | ◐ | ● | ◐ |
| VTA [^30] | ◐ | ◐ | ● | ◐ |
| DnnWeaver [^35] | ○ | ◐ | ● | ○ |
| Google TPU [^22] | ● | ● | ○ | ● |
| Intel AMX [^18] | ● | ● | ○ | ● |

根本原因在于编译器的上游：大多数加速器的 ISA 语义从未被正式定义。CPU ISA 是基础的硬件/软件契约，而加速器的 ISA 信息则分散在 RTL 源代码、非正式文档或未记录的设计者知识中 [^16] [^17]。图 1 总结了这一格局：自顶向下的 ACT 生态系统假设存在手写的 TAIDL 规范，而自底向上的指令级抽象（ILA）框架仅产生标量级模型，没有从 RTL 到张量级语义的自动化路径。

最近的研究从 ISA 规范向下闭合了这一差距：TAIDL [^20] 引入了一种用于定义张量加速器 ISA 的领域特定语言（DSL），ACT [^21] 展示了编译器后端可以从这种规范自动生成（§2.2）。但先决条件至关重要：必须首先手动编写 TAIDL 规范，这需要深入理解加速器的架构状态、指令编码和张量级语义。

这一瓶颈已有充分记录：编写正式的加速器模型被称为"繁琐且易出错" [^44]，以及"对于可能没有与处理器相当的销量或生命周期的加速器来说是一个重大负担" [^43]。RTL 设计快速迭代，而 TAIDL 和 ACT 自动化了 ISA 规范下游的所有工作，但没有规范就无法运作。先前的努力如 ILA [^16] 和 3LA [^15] 形式化了加速器接口，但仍需要手动编写模型，而依赖于机器可读硬件语义的基于大语言模型（LLM）的电子设计自动化（EDA）代理 [^47] [^26] [^14] [^42] 在这种语义不存在时无法运行。

![三个堆叠的代码面板展示一个 Gemmini 处理单元。顶部面板显示 SystemVerilog RTL 源代码。中间面板显示由 autoGenILA 提取产生的 686 行位级 MLIR，其中实际的乘累加算术被淹没在符号扩展和位打包操作中。底部面板显示 TensorLift 提升后剩余的 17 行高级 MLIR，带有明确的 MAC 和钳位注释，命名了恢复的硬件结构和饱和行为。](imgs/arxiv-2604-13523/img-002-code.png)

**图 2**. TensorLift 对 Gemmini PE 的语义提升：从 RTL 源代码（顶部）经过 686 行位级 MLIR（中间）到 49 行提升后的 MLIR（底部，压缩 92.9%）。

我们提出 TensorLift，这是首个基于 MLIR 的端到端管道，能够将从 RTL 提取的加速器语义提升到类似 TAIDL 的张量 ISA 规范。在先前的架构级模型提取 [^43] [^44]（从扁平化 RTL 产生位级 MLIR）的基础上，TensorLift 采用 8 遍 MLIR 管道，逐步恢复高级张量结构——从位操作规范化、惯用模式检测、循环重建到结构化元数据生成——将门级硬件连接到 TAIDL 和 ACT 等工具所需的张量级语义（图 2）。

我们在两个开源加速器上评估 TensorLift：伯克利的 Gemmini（脉动阵列，16 $\times$ 16，INT8）和 TVM 的通用张量加速器（VTA）。提升将 Gemmini 的提取位级 MLIR 总体压缩了 24.8%，VTA 压缩了 41.2%，在计算密集型模块上达到 92.9%；它发现了手写参考中遗漏的硬件特性，并且无需修改即可在两个加速器上通用。核心计算和数据移动语义通过 Z3 [^8] SMT 求解器证明与 RTL 提取模型等价，其余提升的操作通过黄金功能仿真器数据验证。输入到 ACT 后，提取的规范生成的编译器后端在 ResNet-50 和 MobileNet 等工作负载上与手写 Gemmini 内核匹配（几何平均值 $1.014\times$），整个路径中没有任何手写规范。

填补 RTL 到框架管道中的这第一个差距（图 1）消除了需要最多手动工作的步骤，并完成了从 RTL 经 ACT 到 XLA 兼容后端的自动化路径。

总之，本文做出以下贡献：

- 我们提出首个基于 MLIR 的端到端管道，将从 RTL 提取的加速器语义提升到类似 TAIDL 的张量 ISA 规范，解决了阻碍自动编译器生成工具（如 TAIDL 和 ACT）采用的手动规范瓶颈。
- 我们设计了一个 8 遍 MLIR 管道，分四个阶段从位级算术恢复高级张量结构：规范化、惯用模式检测、循环重建和元数据生成。
- 我们在 Gemmini 和 VTA 上评估 TensorLift，将提取的位级 MLIR 总体压缩了 24.8% 和 41.2%，在计算模块上最高达到 92.9%，发现了手写参考中缺失的硬件特性，并通过 Z3 SMT 证明形式化验证了核心计算和数据移动语义。同一管道无需修改即可在两个加速器上通用。
- 我们完成了从 RTL 到机器学习框架的路径，为 ACT 贡献了高级优化器（HLO）前端支持、卷积模式匹配和多层内存分配，使得提取的规范能够端到端编译为二进制文件，在 ResNet-50、MobileNet 等模型上与手写 Gemmini 内核性能持平（几何平均值 $1.014\times$）。

## 2. 背景

### 2.1. 张量加速器中的硬件-软件接口

张量加速器在设计空间中占据与标量或向量处理器不同的位置：它们不是在扁平的寄存器文件和缓存一致内存上执行细粒度指令流，而是在多维张量上暴露**粗粒度**操作，并用**显式管理**的片上存储器（暂存存储器、累加器组）替代隐式缓存。Gemmini [^12]，伯克利的开源脉动阵列生成器，具有代表性：它通过 Rocket Custom Coprocessor（RoCC）接口 [^1] 附加到 Rocket 核心 [^2]，使用非标准的 RISC-V 自定义指令；其程序员可见状态是一个按行寻址的暂存存储器和一个累加器；其 ISA 仅暴露配置、DMA 数据移动和矩阵乘法执行指令——每个操作同时指定**计算什么**、**操作数位于私有内存层次结构的哪里**，以及**数据应如何暂存**。

这将大量工作转移到编译器上。机器学习框架将张量中间表示（IR）（StableHLO、Linalg、TOSA）馈送到 XLA [^34]、TVM [^4] 或 IREE [^37] 等后端，这些后端必须平铺和融合循环嵌套以适应暂存存储器容量，调度显式 DMA 传输，分配暂存存储器区域，并编排双缓冲——所有这些都预设了对每条指令对哪块张量状态做什么的精确模型。例如，将单个 XLA 点积 $C{=}A{\cdot}B$ 降低到超出 Gemmini 的 $16{\times}16$ 分块的范围，需要发出 config\_ex/config\_ld/config\_st 来设置数据流和步长参数，mvin/mvin2 来暂存 $A$ 和 $B$ 的分块，preload 后跟 compute\_preloaded（或 compute\_accumulated）来为每个输出分块触发脉动阵列，以及 mvout 来排出结果——这反过来需要知道，对于每条指令，它触及哪个张量分块、它占用哪个暂存存储器区域，以及它的输出如何与后续操作组合。

大多数加速器在这里不足：这样的映射预设了一个**机器可读**的 ISA，指定每条指令的二进制编码和**张量级语义**。对于 Gemmini，语义非正式地存在于文档、Chisel RTL 和手写的 Spike 功能模型中；大多数开源加速器仅提供 RTL 和可能的驱动程序，因此今天构建后端仍然意味着**手动逆向工程 RTL**。

### 2.2. 自动编译器生成和规范瓶颈

因此，端到端软件支持的主要障碍不仅是后端工程工作量，还有缺乏精确的、机器可读的指令集架构（ISA）规范。TAIDL [^20]（张量加速器 ISA 定义语言）通过用于在张量级描述加速器数据模型和指令语义的领域特定语言解决了这个问题，用接近 XLA 高级优化器（XLA-HLO）[^34] 的算子表达指令行为——reshape、transpose、convert、dot、add。这种抽象足够高，可以紧凑地捕获程序员可见的张量语义，但又足够接近张量编译器中间表示以支持下游自动化，因此代表性规范读起来不像微架构伪代码，而更像张量变换：

一个简化的 Gemmini 乘累加指令的 TAIDL 规范，用 Python 编写。它声明两个数据模型，一个暂存存储器和一个偏置缓冲区，然后添加一条指令，该指令接受两个寄存器操作数，其语义从暂存存储器读取三个分块操作数，将它们从 8 位转换为 32 位整数，使用指定的收缩维度进行点积，添加累加器分块，将结果钳位到有符号 8 位范围，转换回来，并写入暂存存储器。

```python
# 数据模型：暂存存储器和累加器
acc.add_data_model("sp", "1024*DIM", f"{DIM}xs8")
acc.add_data_model("bias", f"{DIM}", f"{DIM}xs32")

# 带寄存器操作数的指令
instr = acc.add_instruction("matmul8_compute",
                            ["rs1", "rs2"])
instr.add_semantics(f"""
  %A.8:  {DIM}x{DIM}xs8  <- sp[@a.rs1:..., 0:{DIM}];
  %B.8:  {DIM}x{DIM}xs8  <- sp[@a.rs2:..., 0:{DIM}];
  %D.8:  {DIM}x{DIM}xs8  <- sp[@s.rs1:..., 0:{DIM}];
  %A.32: {DIM}x{DIM}xs32 = convert(%A.8);
  %B.32: {DIM}x{DIM}xs32 = convert(%B.8);
  %D.32: {DIM}x{DIM}xs32 = convert(%D.8);
  %dot:  {DIM}x{DIM}xs32 = dot(%A.32, %B.32),
         lhs_contracting_dims={{1}},
         rhs_contracting_dims={{0}};
  %C.32: {DIM}x{DIM}xs32 = add(%dot, %D.32);
  %C.cl: {DIM}x{DIM}xs32 = clamp(-128, %C.32, 127);
  %C.8:  {DIM}x{DIM}xs8  = convert(%C.cl);
  %C.8 -> sp[@s.rs2, 0];
""")
```

**代码清单 1**：简化的 Gemmini 乘累加指令 TAIDL 规范（改编自 [^19]）；完整规范还包括数据流路由和状态约束逻辑。

作者必须指定加速器暴露的张量缓冲区、指令操作数以及指令的确切张量级效果——但不是底层的寄存器传输级（RTL）控制或数据通路实现。已发表的示例 [^19] 甚至以相同的风格建模 Intel 高级矩阵扩展（Intel AMX）[^18] 的 tdpbusd，组合布局转换（reshape、transpose）、类型转换、张量收缩、累加和写回。

基于这些规范构建的 ACT [^21]（加速器编译器工具包）自动化了 ISA 描述之后的所有工作，通过将指令选择的等式饱和与基于约束编程的内存分配相结合来生成编译器后端——这是一种 ISA 驱动的流程，其中大部分后端逻辑是合成的而非手写的。这对于张量加速器尤其有吸引力，因为它们的参数化张量分块和显式管理的片上存储器很难用传统的后端生成技术支持。

自动化边界也是关键限制：TAIDL 和 ACT 自动化 ISA 规范下游的所有工作，但不自动化其创建——仍然必须有人手动编写 TAIDL 模型。这种前端负担正是 TensorLift 解决的差距。

### 2.3. RTL 提取和基于 MLIR 的语义提升

从硬件恢复 ISA 语义的自然基线是从 RTL 进行架构级模型提取，相关起点是 autoGenILA [^44] [^43]：它识别跨指令持久存在的架构状态变量（ASV），然后直接从 RTL 派生每条指令的状态更新函数，消除了手写指令级抽象（ILA）[^16] 模型的需要，并产生与硬件构造一致的接口。这是它在 TensorLift 中的角色：将加速器 RTL 转换为按指令语义函数的提取后端。

然而，这些提取的模型对于张量编译器生成来说仍然过于低级：autoGenILA 忠实地捕获硬件行为，但其输出是扁平的、位级的标量模型，其中张量意图被数据通路结构所掩盖 [^44] [^43]。如图 2 所示，单个 Gemmini 处理单元最初可能表现为数百个原始操作——主要是符号扩展链、截断、位组合和标量算术——在后续遍次恢复底层的 dot + add + clamp 语义之前。这样的输出适合位精确推理，但不适合 TAIDL [^20]，后者需要张量可见语义：缓冲区读写、结构化布局转换、乘累加模式、归约和饱和行为。因此 autoGenILA 解决了**提取**问题，但没有解决**语义抽象**问题。

MLIR（多层次中间表示）使缺失的步骤变得可行。MLIR 没有提供能在这里提供帮助的硬件特定前端。它提供的是在一个编译器框架内的多层次、渐进抽象 [^25]，以及位级算术和张量级意图之间正确的语义跳板：用于标量操作的 arith、用于显式内存访问的 memref、用于结构化控制流的 scf 以及用于张量计算的 linalg [^29] [^27] [^28]。TensorLift 将提取的语义实现为低级 arith/memref MLIR，并通过结构化的、重写驱动的和部分合法化的遍次 [^25] [^29] 提升它们，而不是一步从 RTL 级行为跳到张量语义（第 3 节）。

## 3. TensorLift 管道

![TensorLift 三阶段的框图。阶段 1 将 Verilog 或 SystemVerilog RTL 设计转换为 arith 和 memref 方言的低级 MLIR。阶段 2，语义提升阶段，应用规范化和类型收窄，然后循环重建和控制专门化，然后提升到 linalg 语义，最后生成 taidl 元数据。阶段 3 通过计算和 DMA 路径以及有限状态机（FSM）顺序恢复，将带注释的 MLIR 组装成 TAIDL 加速器定义。](imgs/arxiv-2604-13523/img-003-pipeline.png)

**图 3**. TensorLift 的三阶段管道：RTL 到 MLIR 提取（阶段 1）、8 遍语义提升（阶段 2）和带计算/DMA 路径及 FSM 恢复的 TAIDL 组装（阶段 3）。

TensorLift 通过三个阶段（图 1 和图 3）将未标注的 RTL 设计转换为 TAIDL 规范：阶段 1（§3.1）从 RTL 符号提取每条指令的行为到位级 MLIR；阶段 2（§3.2）通过 8 遍重写管道逐步将该位级表示提升到张量级语义；阶段 3（§3.3）将提升的 MLIR 组装成具有 XLA-HLO 风格语义的 TAIDL 规范。整个管道以 SystemVerilog 文件目录和顶层模块名称作为输入，产生 ACT 生态系统可使用的完整 TAIDL 规范。

### 3.1. 阶段 1：RTL 到 MLIR 提取

阶段 1 基于 autoGenILA [^44] [^43]，它为每个（指令，架构状态变量）对符号展开 Verilog 设计成一个将当前状态和输入映射到下一状态的函数——构造上可证明与 RTL 位等价。然而，其 LLVM IR 后端破坏了张量级推理所需的两个结构属性：条件更新被降低为分支和 phi 节点，擦除了编码硬件模式选择的 if/else 结构，并且 RTL 信号名称——它标识输入是携带激活、权重还是累加器——被丢弃。

TensorLift 用保留两者的 MLIR 代码生成器替换该后端：条件更新变成 scf.if 区域，内存访问保持为索引 memref 加载，RTL 信号名称作为结构化元数据附加，下游遍次查阅该元数据以语义分类参数。第二个设计选择是将每个输入信号在展开周期内的时间序列打包到单个 memref 参数中，而不是数百个独立的标量——这种分组使循环重建（§3.2）后来能够将 MAC 链恢复为可索引的归约。自动化层生成扁平化脚本，枚举架构状态变量，并从 RTL 解码器发现指令编码，将每个设计的手动输入减少到两项；原始的 LLVM IR 后端保持不变作为验证预言机（§4）。

输出是 MLIR 文件的语料库，每个（指令，ASV）对一个，可证明与 RTL 位等价。如图 2 所示，即使单个 Gemmini PE 在此阶段也产生 686 行，其核心乘累加被埋在数百个符号扩展和位打包操作下。

### 3.2. 阶段 2：语义提升

阶段 2 是一个 8 遍 MLIR 管道，逐步从位级阶段 1 输出恢复张量级语义。这些遍次分为四个阶段（表 2）。

阶段 A（规范化）折叠由 Verilog `$signed` 上下文产生的逐位符号扩展链，并折叠冗余的宽度往返——代码减少的主要来源。阶段 B（惯用模式检测）通过将加法追溯到乘法器的宽度转换来恢复乘累加，通过对指令的固定控制输入进行常量折叠来恢复死硬件模式，以及从 ext(trunci(x)) 惯用模式恢复定点饱和。阶段 C（循环重建）将 MAC 标注的操作链接成 scf.for 归约，并标记那些匹配规范点积形状的。阶段 D（元数据生成）按访问模式分类每个 memref 参数，将标量参数标记为控制属性，并生成阶段 3 使用的 taidl.* 属性。

**表 2**. TensorLift 的 8 遍语义提升管道；每个遍次都以其 tensorlift-opt 标志命名。

| 阶段 / 遍次 | 功能 |
| --- | --- |
| A1 canon-bitmanip | 将 autoGenILA 为 Verilog `$signed` 上下文发出的逐位符号扩展链折叠为单个 arith.extsi；PE 上代码减少的主要来源。 |
| A2 narrow-types | 折叠规范化后剩余的冗余 trunci/ext 往返，保留遍次 B5 恢复为饱和的 extsi(trunci( )) 惯用模式。 |
| B3 detect-mac | 将每个 addi 追溯通过宽度转换到乘法器并恢复其预扩展输入；当操作数宽度符合硬件现实时标记该对为 tensorlift.mac，过滤位打包伪影。 |
| B4 specialize-control | 对指令的固定控制输入（来自驱动阶段 1 的描述符）的加载进行常量折叠，让规范化消除硬件模式之间的选择链。 |
| B5 detect-clamp | 识别硬件定点饱和惯用模式 ext(trunci(x)) 并用恢复的钳位范围和符号性标注幸存的扩展。 |
| C6 reconstruct-loops | 在累加器输入是前一个 MAC 输出的 MAC 标注加法上构建使用-定义链；对于长度 $\geq\!2$ 的链，将其实现为带一个 iter\_arg 的 scf.for 归约。 |
| C7 lift-to-linalg | 验证重建的 scf.for 是否匹配规范点积形状（单个 iter\_arg，在归纳变量处两个 memref 加载，乘-加-yield）并用 linalg\_op = "dot\_product" 标记它。 |
| D8 emit-taidl-metadata | 按加载/存储足迹分类每个 memref 参数，将标量参数标记为控制属性，从目标 ASV 名称中的坐标后缀推断网格维度，并生成阶段 3 使用的封闭 taidl.* 属性集。 |

这种设计带来两个属性。首先，除了循环重建外，遍次**标注**而不是重写：它们将属性附加到现有操作，下游遍次根据这些属性进行键控。无法匹配模板的指令不会收到标注，阶段 3 回退到不透明语义而不是产生不正确的 TAIDL。其次，管道是加速器无关的：它依赖的结构线索——符号扩展链、MAC 扇入、定点钳位惯用模式、累加器定义-使用链——是常见 RTL 综合模式的属性，而不是任何特定 ISA 的属性。同一二进制提升 Gemmini 的 PE 和 DMA 控制器，以及 VTA 的 TensorGemm 和 TensorAlu，无需修改。

在运行的 Gemmini PE 示例上，8 个遍次将 686 行位级 MLIR 减少到 49 行，其中只有 17 行编码计算核心 clamp(dot(%A,%B)+%C)。

#### 范围和局限性

这些线索是 RTL 综合算术的伪影，因此它们不依赖于阵列拓扑：一个二进制提升脉动网格（Gemmini）和加法树 GEMM 引擎（VTA）。将该推理扩展到我们未评估的类别：可重配置互连设计 [^23] [^33] [^38] 仍然在其乘法和归约节点中暴露 MAC 扇入和钳位惯用模式，但其路由结构是交换和信用逻辑，没有数值输出，因此阶段 B 找不到要标注的内容，结构提升为控制状态而不是张量操作；稀疏设计以相同方式分裂，其值路径保留 MAC 结构，而坐标机制（索引合并、行程解码、描述符排序）保持在位级。在这两种情况下，管道都生成不透明语义而不是不正确的 TAIDL：遍次只标注，因此不匹配的指令只是不接收标注。综合优化的 RTL 是最明显的限制：重定时、寄存器融合和技术映射可以重新分配阶段 A 和 C 依赖的符号扩展链和累加器定义-使用边，我们不声称覆盖以该形式交付的设计。

### 3.3. 阶段 3：TAIDL 组装

阶段 3 将带注释的 MLIR 组装成完整的 TAIDL 规范（代码清单 1），将每个（指令，ASV）函数合并回每条指令组，并通过两条路径在识别的张量操作上分派。**计算路径**将每个张量操作映射到 XLA-HLO 模板——dot\_product 到 convert + dot + add（带可选 clamp），pool 到 reduce(max)，im2col\_matmul 到 reshape + dot + add——在 RTL 编码激活函数时插入相应的 HLO 操作（例如，maximum(result, 0) 用于 ReLU）。**DMA 路径**从标注的元数据分类内存端口角色（DRAM 对比暂存存储器地址）并相应地生成加载或存储主体。

对于在一次调用后编排原语指令序列的 CISC 风格循环宏（例如，Gemmini 的 loop\_ws），TensorLift 从控制器 RTL 恢复原语词汇和循环边界配置寄存器，然后将原语张量操作在这些边界上组合成整个程序的 HLO 主体。顺序约束——compute\_preloaded 只能在 preload 之后触发——通过分析跨指令组的 FSM 寄存器更新来恢复，并作为结构化元数据折叠进来。

## 4. 评估

我们沿四个轴评估 TensorLift：管道将位级 MLIR 压缩为张量级语义的有效性（§4.2）；提升的语义是否可证明等价于 RTL（§4.3）；提取的规范与手写参考的比较（§4.4）；以及它是否可以驱动端到端编译器后端生成（§4.5）。

### 4.1. 实验设置

我们针对两个开源张量加速器。Gemmini [^12] 是一个脉动阵列加速器（16 $\times$ 16，INT8 MAC），通过 Chipyard [^1] 在 GemminiRocketConfig 配置中生成，暴露三个硬件控制器（ExecuteController、LoadController、StoreController），具有 11 条硬件指令，涵盖配置、DMA 数据移动和矩阵执行。VTA [^30] 是 TVM 的通用张量加速器，在 DefaultDe10Config 配置中（16 元素 GEMM 引擎，ALU，INT8），具有四个数据通路模块（TensorGemm、TensorAlu、Store、GenVMECmd）。所有形式化验证使用 Z3 [^8] 位向量 SMT 求解，周期级验证使用 Gemmini Spike 功能仿真器 [^40]，手写参考是 TAIDL MICRO 2025 工件 [^19]。

### 4.2. 语义提升有效性

![各 Gemmini 和 VTA 模块提升前后的 MLIR 行数；百分比表示压缩率。分组条形图，垂直轴为 MLIR 行数的对数刻度，比较每个模块的提升前和提升后条形。四个 Gemmini 模块是 PE、ExecuteController、LoadController 和 StoreController，分别压缩了 92.9、23.9、33.5 和 31.7%。四个 VTA 模块是 TensorGemm、TensorAlu、Store 和 GenVMECmd，分别压缩了 96.0、69.7、13.6 和 30.2%。计算密集型模块 PE 和 TensorGemm 显示出迄今为止最大的下降。](imgs/arxiv-2604-13523/img-004-reduction.png)

**图 4**. 8 遍提升前后的 MLIR 行数，跨所有 Gemmini 和 VTA 模块。

**表 3**. 跨加速器提升摘要。"提升前"和"提升后"报告每个模块中所有每个（指令，ASV）文件的总 MLIR 行数。

| 加速器 | 模块 | 文件数 | 提升前 | 提升后 | 压缩率 |
| --- | --- | --- | --- | --- | --- |
| **Gemmini** | PE (TileWithReset) | 1 | 686 | 49 | 92.9% |
| | ExecuteController | 80 | 997,760 | 759,360 | 23.9% |
| | LoadController | 23 | 50,004 | 33,244 | 33.5% |
| | StoreController | 23 | 63,313 | 43,269 | 31.7% |
| | **总计** | **127** | **1,111,763** | **835,922** | **24.8%** |
| **VTA** | TensorGemm | 9 | 29,745 | 1,183 | 96.0% |
| | TensorAlu | 10 | 4,832 | 1,465 | 69.7% |
| | Store | 5 | 62,807 | 54,294 | 13.6% |
| | GenVMECmd | 5 | 3,160 | 2,205 | 30.2% |
| | **总计** | **29** | **100,544** | **59,147** | **41.2%** |
| **合计** | | **156** | **1,212,307** | **895,069** | **26.2%** |

表 3 和图 4 报告了结果：TensorLift 处理 156 个 MLIR 文件，包含 1,212,307 行位级 MLIR，将它们减少到 895,069 行（总体 26.2%）。

压缩率随模块功能急剧变化。计算密集型模块压缩最多：Gemmini PE 从 686 行折叠到 49 行（92.9%），一旦来自 Verilog `$signed` 上下文的 383 个逐位符号扩展操作在阶段 A 下折叠成单个 arith.extsi 转换，其计算核心减少到编码 clamp(dot(%A,%B)+%C) 的 17 行；VTA 的 TensorGemm 更进一步，其 MAC 寄存器目标从每个 3,156 行收缩到 8 行（99.7%），模块从 29,745 行到 1,183 行（96.0%）。控制密集型模块适度减少：Gemmini 的 LoadController（33.5%）和 StoreController（31.7%）保留地址计算、FSM 转换和指令多路复用——不可约简的控制逻辑——而 VTA 的 TensorAlu（69.7%）介于两者之间，其跨五个操作（MIN、MAX、ADD、SHR、SHL）的操作码多路复用即使每个周围的转换链折叠也幸存下来。DMA 引擎减少最少：VTA 的 Store 模块（13.6%）和 Gemmini 的 ExecuteController（23.9%）由大型指令解码器、多级地址计算和深层控制逻辑主导，几乎没有位操作可规范化。VTA 更高的总体压缩率（41.2% 对比 24.8%）反映了哪个模块主导每个总数——VTA 的 TensorGemm，Gemmini 的 ExecuteController（跨 80 个文件 998K 行，对应 4 条指令 $\times$ 20 个 ASV）。

#### 管道成本

提取和提升是每个加速器的一次性成本，而不是每次编译的开销：提取的 MLIR 被每次后续编译重用。在 Gemmini DIM ${=}16$ 时，端到端挂钟时间为 PE 1.3 秒，LoadController 6.5 秒，StoreController 7.2 秒；ExecuteController 需要 5,250 秒，分解为 48 秒扁平化、4,540 秒 autoGenILA 提取、619 秒提升和 43 秒 TAIDL 组装。提取占主导，其每 PE 成本随阵列维度超线性增长，因为符号展开深度按 $2\cdot\mathrm{DIM}+4$ 缩放，依赖锥随之加深；提取和提升在 PE 间都是令人尴尬的并行，因此挂钟时间随可用核心数按比例缩小。这个成本替代的是手工编写等效的 TAIDL 模型，这需要专家数周时间。

### 4.3. 正确性验证

我们验证 TensorLift 的提升语义等价于它们派生的位级标量模型。由于 autoGenILA 的提取构造上可证明与 RTL 位等价 [^44] [^43]，提升的 MLIR 与 autoGenILA 输出之间的等价性传递证明了 RTL 行为 $\equiv$ TensorLift 语义。这个机器检查的保证涵盖表 4 中枚举的核心计算和数据移动原语；剩余的提升操作——池化、im2col 卷积和组合的 mvin/mvout 序列——针对 Spike 黄金数据进行差分验证；我们不声称为它们提供 SMT 证明。

**表 4**. 形式化验证结果。每行是一个 Z3 位向量 SMT 证明，建立提升的 MLIR 与位级标量模型之间的等价性。

| 加速器 | 证明目标 | 方法 | 范围 |
| --- | --- | --- | --- |
| **Gemmini** | PE MAC 语义 | Z3 位向量 | 所有 $2^{60}$ 个输入 |
| | WS 数据流多路复用 | Z3 SMT | 控制专门化 |
| | DMA 复制语义 | Z3 + 数组 | 所有地址/值 |
| **VTA** | 13 个数据通路目标 | Z3 位向量 | 4 个模块 |

表 4 总结了证明。对于 Gemmini，我们通过 Z3 位向量推理在所有 $2^{60}$ 个输入组合上验证 PE 的乘累加核心（sext(a\*b + trunc(c))）与 autoGenILA 的 LLVM IR 输出——通用等价性而不是测试向量——并类似地验证权重驻留数据流多路复用（控制专门化，遍次 B4）和 DMA 复制语义，包括跨步访问。对于 VTA，跨所有四个数据通路模块的 13 个目标被证明等价于 LLVM IR 输出，涵盖计算和控制语义。提升还暴露了结构对称性：VTA 的输入和权重索引生成器在提升后产生相同的 146 行 MLIR，与这些缓冲区在 GEMM 引擎中的对称角色一致。验证成本与阵列大小无关：PE 证明在 ${\approx}25$ 毫秒内完成，通过脉动同质性，单个证明认证所有 $\mathrm{DIM}^{2}$ 个处理单元，因此成本随 DIM 增长保持平坦。

#### 阶段 3 组装的保证

上述证明建立了阶段 2 提升；阶段 3 组装本身没有 SMT 证明，三个结构属性限制了其风险。首先，HLO 模板化是从封闭的阶段 2 注释集到 HLO 的固定、加速器无关映射——dot\_product 到 convert + dot + add（仅当恢复累加器读取时存在 add），mul 到带可选 clamp 的乘法，add 到归约——没有每条指令或每个加速器的逻辑，因此分派仅依赖于恢复的注释。其次，CISC 宏组合（loop\_ws、loop\_conv\_ws）重用阶段 2 中已证明等价的每原语 MAC 语义：宏主体是包裹在形状管道中的原语，在循环嵌套上迭代，其边界**寄存器**从控制器 RTL 识别（值是运行时配置字段）。第三，FSM 顺序约束从提取的 RTL 中的显式状态比较逻辑读出，每个恢复的顺序边缘对应于可证明写入保护控制寄存器的指令；互补的空闲状态保护在二进制 FSM 假设下推断。

作为独立交叉检查，所有提取的 VTA 指令行为——GEMM 张量收缩、带五个操作码的 ALU 逐元素操作、Store DMA 命令生成和 Load 突发寻址——与 VTA 规范 [^30]（§6–9）中记录的操作语义一致，管道从未读取该规范。

### 4.4. 规范完整性

TensorLift 为 Gemmini 的三个控制器解码的每条硬件指令提取 TAIDL 规范，两个加速器上没有指令回退到不透明语义。在 Gemmini 的 11 条解码指令中，七条携带张量语义（compute\_preloaded、compute\_accumulated、preload 操作数暂存、mvin/mvin2/mvin3、mvout），四条是不产生数值输出的纯配置写入（config\_ex/\_ld/\_st/\_norm）；VTA 在其四条指令上以相同方式分为 3/1。控制指令首先没有要恢复的张量语义，因此不透明回退从未应用于它们；它们的位级状态更新被逐字保留。VTA 的加法树 GEMM 对模板压力最大：其归约不匹配遍次 C7 的单一密集点积形状，因此阶段 3 将其作为原语组合发出，其值语义完整。

#### 与手写参考的比较

与 TAIDL MICRO 2025 工件 [^19]（手写 Gemmini 规范）相比，TensorLift 在三个领域捕获了严格更丰富的语义：

- **多银行 DMA 配置**。手写参考用单个 @a.stride 参数建模每个 DMA 加载变体（mvin\_spad、mvin\_acc 等），隐式假设所有三个加载引擎共享一个配置。Gemmini 的 LoadController 实际上维护**三个独立银行**，每个都有自己的 stride、scale、shrink、block\_stride 和 pixel\_repeat 寄存器（5 个参数 $\times$ 3 个银行），活动银行由编码的 state\_id 字段（rs1\[4:3\]）选择。因此，手写 TAIDL 无法正确模拟同时使用不同步长的 mvin 和 mvin2 的程序——这是分块矩阵乘法中的真实情况，其中 A 分块和 B 分块以不同的访问模式从 DRAM 加载。TensorLift 自动看到所有三个银行，因为 autoGenILA 独立追踪每个寄存器，组装器按索引基名称（strides\_0、strides\_1、strides\_2）对它们分组。
- **池化引擎语义**。TensorLift 从 StoreController 提取 12 个池化配置寄存器（pool\_size、pool\_stride、pool\_upad、pool\_lpad、pool\_orows、pool\_ocols 等）并生成 reduce(max) + clamp 语义；手写参考根本不建模池化引擎。
- **Im2col 硬件支持**。TensorLift 从 ExecuteController 提取 9 个 im2col 输出端口并生成 reshape + dot 语义，捕获硬件在卷积期间的即时 im2col 转换。

手写参考还包括四个条目——softmax、GELU、layernorm 和融合加法与转置——它们**不是**硬件 ISA 原语，而是使用主机 CPU 的 FPU 进行诸如 exp() 和 divide() 等操作的软件组合序列；没有 Gemmini RTL 模块实现它们。TensorLift 通过仅提取具有实际 RTL 解码器条目的指令正确识别这个硬件/软件边界。

我们不直接比较从两个规范生成的后端，因为 MICRO 2025 工件针对**功能仿真器**：它描述单个指令如何在按分块（16 $\times$ 16）粒度在暂存存储器和累加器之间移动数据——仿真器重放指令跟踪所需的内容。相反，后端需要**按内核**粒度，将整个 HLO dot 或卷积映射到硬件上，工件的按指令模式对于 ACT 的指令选择来说太细粒度，后者期望 CISC 级宏指令（loop\_ws 用于整个矩阵乘法，loop\_conv\_ws 用于整个卷积）。TensorLift 的规范提供了该宏级抽象（§3.3），使接下来评估的后端成为可能。

### 4.5. 端到端编译器后端生成

![手写 Gemmini 内核与 Spike 上 TensorLift+ACT 后端的周期级延迟；标签显示加速比。分组条形图，垂直轴为 Spike 仿真器周期数的对数刻度，比较七个基准测试的手写内核与 TensorLift 加 ACT 后端：mlp3、mlp2、mlp1、transformer\_linear、mlp4、resnet50\_chain 和 mobilenet\_struct。配对的条形在每个基准测试中视觉上无法区分，每个基准测试的加速比分别为 1.047、1.049、1.010、0.981、1.010、1.000 和 1.000 倍。](imgs/arxiv-2604-13523/img-005-performance.png)

**图 5**. Spike 仿真器周期中的手写 Gemmini 内核与 TensorLift+ACT 后端。

**表 5**. Spike 仿真器周期中的延迟；加速比 $=$ 手写 / TensorLift+ACT。

| 基准测试 | 手写 | TensorLift+ACT | 加速比 |
| --- | --- | --- | --- |
| mlp3 | 1,501 | 1,433 | $1.047\times$ |
| mlp2 | 2,571 | 2,451 | $1.049\times$ |
| mlp1 | 25,364 | 25,123 | $1.010\times$ |
| transformer_linear | 29,732 | 30,302 | $0.981\times$ |
| mlp4 | 39,742 | 39,362 | $1.010\times$ |
| resnet50_chain | 5,544,077 | 5,544,303 | $1.000\times$ |
| mobilenet_struct | 3,408,414 | 3,408,581 | $1.000\times$ |
| **几何平均** | | | **$1.014\times$** |

为了验证提取的规范足以实际使用，我们将其馈送到 ACT [^21] 以生成 Gemmini 编译器后端，并在现实工作负载上将生成的代码与手写内核进行比较。

#### 方法论

我们将 TensorLift 的提取 TAIDL 规范传递给 ACT，后者使用等式饱和进行指令选择和约束编程进行暂存存储器分配来生成 XLA 兼容后端。完成到可执行二进制文件的路径需要对 ACT 的工程贡献：用于 JAX 生成操作（例如，卷积、reduce\_max）的 HLO 前端支持、用于正确卷积分派的 enode 级前置条件以及用于多层链的内存分配器支持。我们在 JAX [^3] 中重新实现 gemmini-rocc-tests [^39]（Gemmini 团队的官方裸机测试套件）的基准测试套件，并通过生成的后端编译它，在相同的工作负载参数（层形状、权重驻留数据流、激活函数、缩放、批量大小）下将每个基准测试的 Spike 周期数与相应的手写 C 内核进行比较。该套件涵盖从 2 层网络（1,501 周期）到完整 ResNet-50（5,544,077 周期）和 MobileNet（3,408,414 周期）的 MLP、卷积和变换器工作负载。

#### 结果

表 5 和图 5 报告了结果。跨所有七个基准测试，自动生成的后端落在手写内核的 $\pm 2\%$ 范围内（几何平均值 $1.014\times$，每个基准测试范围 $0.981\times$ – $1.049\times$）。小型 MLP 基准测试（mlp2、mlp3）由于轻微的分块差异运行稍快（$1.047$ – $1.049\times$）；变换器基准测试是唯一的减速（$0.981\times$），来自生成序列中的按分块配置开销；在主导实际部署的大型工作负载上——ResNet-50（49 个卷积层）和 MobileNet（52 层）——比率为 $1.000\times$。

因此，TensorLift 结合 ACT 产生了一个功能性的 Gemmini 后端，在套件中与手写内核性能持平，没有任何手写规范。

## 5. 相关工作

#### 形式化加速器接口和模型提取

指令级抽象（ILA）[^16] 为加速器和处理器建立了软件可见规范框架；autoGenILA [^44] [^43] 展示了架构级模型如何从 RTL 自动派生，3LA [^15] 展示了这种接口如何支持应用级验证。TensorLift 建立在这条线上，但目标抽象不同：它不是停留在标量架构状态更新或面向验证的接口，而是将提取的语义提升到适合软件栈生成的张量可见指令行为。

#### 规范和后端自动化

TAIDL [^20] 引入了用于表达张量加速器 ISA 语义的领域特定语言，ACT [^21] 展示了编译器后端可以从这种规范自动生成。这些努力自动化了从 ISA 描述到工具的下游路径，但假设张量级规范已经存在。TensorLift 通过从 RTL 派生的低级模型恢复类似 TAIDL 的语义来解决这个缺失的前端步骤。

#### MLIR 和硬件 IR 语义

我们的工作由 MLIR [^25] 作为渐进抽象框架启用，并且与面向硬件的 MLIR 工作（如 CIRCT [^10]）相邻；K-CIRCT [^46] 和 MLIR 的一类验证方言 [^11] 进一步强调了为硬件和编译器 IR 方言提供显式语义的价值。TensorLift 的重点不同：它不是为现有 IR 或硬件方言定义语义，而是使用 MLIR 作为将提取的硬件行为提升到张量级 ISA 描述的舞台。

#### 自顶向下加速器编程和生成

TensorLift 应与 HeteroCL [^24]、Calyx [^31] 和 Exo [^17] 等自顶向下框架区分开来，这些框架帮助用户从更高级别的描述设计、编程或编译加速器；相反，TensorLift 从现有 RTL 实现开始并重建软件可见的张量接口。它与二进制分析中的语义提升和提高 [^9] 有一些相似性，但其目标不是通用反编译到编译器 IR——而是恢复可供加速器特定工具使用的结构化张量语义。

## 6. 结论

我们提出了 TensorLift，首个自动将从 RTL 提取的加速器语义提升到张量级 ISA 规范的端到端管道，解决了阻止自动编译器生成到达大多数张量加速器设计的手动规范瓶颈。其 8 遍 MLIR 管道——位操作规范化、MAC 模式检测、控制流专门化、饱和恢复、循环重建、linalg 提升和结构化元数据生成——将门级硬件行为连接到 TAIDL 等语言所需的张量级语义。

在 Gemmini 和 VTA 上评估，TensorLift 处理 156 个 MLIR 文件，总计超过 120 万行位级 IR，分别将它们压缩了 24.8% 和 41.2%——在计算密集型模块上最高达到 92.9%——并恢复了手写参考中缺失的硬件特性（多银行 DMA 配置、池化引擎语义、im2col 支持）。核心计算和数据移动语义通过 Z3 SMT 证明与 RTL 提取模型等价，其余部分针对黄金仿真器数据验证，管道无需修改即可在两个架构上通用。输入到 ACT 后，提取的规范生成的后端与手写内核性能持平（几何平均值 $1.014\times$），可达 ResNet-50 和 MobileNet，路径中没有任何手写规范。TensorLift 从而闭合了 RTL 到框架管道中的第一个差距，即从硬件设计到机器可读 ISA 语义的步骤，使得从 RTL 经 TAIDL 和 ACT 到 XLA 的完全自动化路径成为可能。

## 参考文献

[^1]: A. Amid, D. Biancolin, A. Gonzalez, D. Grubb, S. Karandikar, H. Liew, A. Magyar, H. Mao, A. Ou, N. Pemberton, et al. Chipyard: integrated design, simulation, and implementation framework for custom socs. IEEE Micro 40 (4), pp. 10–21.

[^2]: K. Asanovic, R. Avizienis, J. Bachrach, S. Beamer, D. Biancolin, C. Celio, H. Cook, D. Dabbelt, J. Hauser, A. Izraelevitz, et al. The rocket chip generator. EECS Department, University of California, Berkeley, Tech. Rep. UCB/EECS-2016-17 4, pp. 6–2.

[^3]: JAX: composable transformations of Python+NumPy programs. [http://github.com/jax-ml/jax](http://github.com/jax-ml/jax)

[^4]: T. Chen, T. Moreau, Z. Jiang, L. Zheng, E. Yan, H. Shen, M. Cowan, L. Wang, Y. Hu, L. Ceze, et al. TVM: An automated end-to-end optimizing compiler for deep learning. In 13th USENIX symposium on operating systems design and implementation (OSDI 18), pp. 578–594.

[^5]: Y. Chen, T. Krishna, J. S. Emer, and V. Sze. Eyeriss: an energy-efficient reconfigurable accelerator for deep convolutional neural networks. IEEE journal of solid-state circuits 52 (1), pp. 127–138.

[^6]: S. Chetlur, C. Woolley, P. Vandermersch, J. Cohen, J. Tran, B. Catanzaro, and E. Shelhamer. CuDNN: efficient primitives for deep learning. arXiv preprint arXiv:1410.0759.

[^7]: N. Corporation. NVDLA: open source deep learning accelerator. [http://nvdla.org/](http://nvdla.org/)

[^8]: L. De Moura and N. Bjørner. Z3: an efficient SMT solver. In Proceedings of the Theory and Practice of Software, 14th International Conference on Tools and Algorithms for the Construction and Analysis of Systems, TACAS'08/ETAPS'08, Berlin, Heidelberg, pp. 337–340.

[^9]: A. Di Federico, M. Payer, and G. Agosta. Rev.ng: a unified binary analysis framework to recover CFGs and function boundaries. In Proceedings of the 26th International Conference on Compiler Construction, CC 2017, New York, NY, USA, pp. 131–141.

[^10]: S. Eldridge, P. Barua, A. Chapyzhenka, A. Izraelevitz, J. Koenig, C. Lattner, A. Lenharth, G. Leontiev, F. Schuiki, R. Sunder, et al. MLIR as hardware compiler infrastructure. In Workshop on Open-Source EDA Technology (WOSET), Vol. 3.

[^11]: M. Fehr, Y. Fan, H. Pompougnac, J. Regehr, and T. Grosser. First-class verification dialects for MLIR. Proc. ACM Program. Lang. 9 (PLDI).

[^12]: H. Genc, S. Kim, A. Amid, A. Haj-Ali, V. Iyer, P. Prakash, J. Zhao, D. Grubb, H. Liew, H. Mao, et al. Gemmini: enabling systematic deep-learning architecture evaluation via full-stack integration. In 2021 58th ACM/IEEE Design Automation Conference (DAC), pp. 769–774.

[^13]: R. Hojabr, A. Sedaghati, A. Sharifian, A. Khonsari, and A. Shriraman. SPAGHETTI: streaming accelerators for highly sparse GEMM on FPGAs. In 2021 IEEE International Symposium on High-Performance Computer Architecture (HPCA), Vol., pp. 84–96.

[^14]: C. Hong, S. Bhatia, A. Cheung, and Y. S. Shao. AutoComp: a powerful and portable code optimizer for tensor accelerators. arXiv preprint arXiv:2505.18574.

[^15]: B. Huang, S. Lyubomirsky, Y. Li, M. He, G. H. Smith, T. Tambe, A. Gaonkar, V. Canumalla, A. Cheung, G. Wei, A. Gupta, Z. Tatlock, and S. Malik. Application-level validation of accelerator designs using a formal software/hardware interface. ACM Trans. Des. Autom. Electron. Syst. 29 (2).

[^16]: B. Huang, H. Zhang, P. Subramanyan, Y. Vizel, A. Gupta, and S. Malik. Instruction-level abstraction (ILA): a uniform specification for system-on-chip (SoC) verification. ACM Trans. Des. Autom. Electron. Syst. 24 (1).

[^17]: Y. Ikarashi, G. L. Bernstein, A. Reinking, H. Genc, and J. Ragan-Kelley. Exocompilation for productive programming of hardware accelerators. In Proceedings of the 43rd ACM SIGPLAN International Conference on Programming Language Design and Implementation, PLDI 2022, New York, NY, USA, pp. 703–718.

[^18]: Intel Corporation. Intel advanced matrix extensions (Intel AMX) technology brief. [https://intel.com/](https://intel.com/)

[^19]: Artifact of TAIDL: tensor accelerator ISA definition language with auto-generation of scalable test oracles. [https://doi.org/10.5281/zenodo.16934755](https://doi.org/10.5281/zenodo.16934755)

[^20]: D. Jain, M. Frigo, J. Arora, A. Pardeshi, Z. Wang, K. Patel, and C. Mendis. TAIDL: tensor accelerator ISA definition language with auto-generation of scalable test oracles. In Proceedings of the 2025 58th IEEE/ACM International Symposium on Microarchitecture, MICRO '25, New York, NY, USA, pp. 1316–1333.

[^21]: D. Jain, A. Pardeshi, M. Frigo, K. Patel, K. Khulbe, J. Arora, and C. Mendis. ACT: automatically generating compiler backends from tensor accelerator ISA descriptions. [https://arxiv.org/abs/2510.09932](https://arxiv.org/abs/2510.09932)

[^22]: N. P. Jouppi, C. Young, N. Patil, D. Patterson, G. Agrawal, R. Bajwa, S. Bates, S. Bhatia, N. Boden, A. Borchers, et al. In-datacenter performance analysis of a tensor processing unit. In Proceedings of the 44th annual international symposium on computer architecture, pp. 1–12.

[^23]: H. Kwon, A. Samajdar, and T. Krishna. MAERI: enabling flexible dataflow mapping over DNN accelerators via reconfigurable interconnects. ACM SIGPLAN Notices 53 (2), pp. 461–475.

[^24]: Y. Lai, Y. Chi, Y. Hu, J. Wang, C. H. Yu, Y. Zhou, J. Cong, and Z. Zhang. HeteroCL: a multi-paradigm programming infrastructure for software-defined reconfigurable computing. In Proceedings of the 2019 ACM/SIGDA International Symposium on Field-Programmable Gate Arrays, pp. 242–251.

[^25]: C. Lattner, M. Amini, U. Bondhugula, A. Cohen, A. Davis, J. Pienaar, R. Riddle, T. Shpeisman, N. Vasilache, and O. Zinenko. MLIR: scaling compiler infrastructure for domain specific computation. In 2021 IEEE/ACM International Symposium on Code Generation and Optimization (CGO), pp. 2–14.

[^26]: M. Liu, T. Ene, R. Kirby, C. Cheng, N. Pinckney, R. Liang, J. Alben, H. Anand, S. Banerjee, I. Bayraktaroglu, et al. ChipNeMo: domain-adapted LLMs for chip design. arXiv preprint arXiv:2311.00176.

[^27]: LLVM Project. Chapter 5: partial lowering to lower-level dialects for optimization. [https://mlir.llvm.org/docs/Tutorials/Toy/Ch-5/](https://mlir.llvm.org/docs/Tutorials/Toy/Ch-5/)

[^28]: LLVM Project. Linalg dialect. [https://mlir.llvm.org/docs/Dialects/Linalg/](https://mlir.llvm.org/docs/Dialects/Linalg/)

[^29]: LLVM Project. Pattern rewriting: generic DAG-to-DAG rewriting. [https://mlir.llvm.org/docs/PatternRewriter/](https://mlir.llvm.org/docs/PatternRewriter/)

[^30]: T. Moreau, T. Chen, L. Vega, J. Roesch, E. Yan, L. Zheng, J. Fromm, Z. Jiang, L. Ceze, C. Guestrin, et al. A hardware–software blueprint for flexible deep learning specialization. IEEE Micro 39 (5), pp. 8–16.

[^31]: R. Nigam, S. Thomas, Z. Li, and A. Sampson. A compiler infrastructure for accelerator generators. In Proceedings of the 26th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, ASPLOS '21, New York, NY, USA, pp. 804–817.

[^32]: oneAPI Deep Neural Network Library (oneDNN). [https://github.com/uxlfoundation/oneDNN](https://github.com/uxlfoundation/oneDNN)

[^33]: E. Qin, A. Samajdar, H. Kwon, V. Nadella, S. Srinivasan, D. Das, B. Kaul, and T. Krishna. SIGMA: a sparse and irregular GEMM accelerator with flexible interconnects for DNN training. In 2020 IEEE International Symposium on High Performance Computer Architecture (HPCA), pp. 58–70.

[^34]: A. Sabne. XLA: compiling machine learning for peak performance.

[^35]: H. Sharma, J. Park, D. Mahajan, E. Amaro, J. K. Kim, C. Shao, A. Mishra, and H. Esmaeilzadeh. From high-level deep neural models to FPGAs. In 2016 49th Annual IEEE/ACM international symposium on microarchitecture (MICRO), pp. 1–12.

[^36]: T. Tambe, E. Yang, G. G. Ko, Y. Chai, C. Hooper, M. Donato, P. N. Whatmough, A. M. Rush, D. Brooks, and G. Wei. A 25mm² SoC for IoT devices with 18ms noise robust speech-to-text latency via Bayesian speech denoising and attention-based sequence-to-sequence DNN speech recognition in 16nm FinFET. In International Solid-State Circuits Conference (ISSCC).

[^37]: IREE. [https://github.com/iree-org/iree](https://github.com/iree-org/iree)

[^38]: J. Tong, A. Itagi, P. Chatarasi, and T. Krishna. FEATHER: a reconfigurable accelerator with data reordering support for low-cost on-chip dataflow switching. In 2024 ACM/IEEE 51st Annual International Symposium on Computer Architecture (ISCA), pp. 198–214.

[^39]: UC Berkeley Architecture Research. Gemmini rocc tests. [https://github.com/ucb-bar/gemmini-rocc-tests](https://github.com/ucb-bar/gemmini-rocc-tests)

[^40]: UC Berkeley Architecture Research. Gemmini Spike functional simulator. [https://github.com/ucb-bar/libgemmini](https://github.com/ucb-bar/libgemmini)

[^41]: R. Venkatesan, Y. S. Shao, M. Wang, J. Clemons, S. Dai, M. Fojtik, B. Keller, A. Klinefelter, N. Pinckney, P. Raina, et al. MAGNet: a modular accelerator generator for neural networks. In 2019 IEEE/ACM International Conference on Computer-Aided Design (ICCAD), pp. 1–8.

[^42]: Z. Yu, M. Liu, M. Zimmer, Y. Celine, Y. Liu, and H. Ren. Spec2RTL-Agent: automated hardware code generation from complex specifications using LLM agent systems. In 2025 IEEE International Conference on LLM-Aided Design (ICLAD), pp. 37–43.

[^43]: Y. Zeng, A. Gupta, and S. Malik. Automatic generation of architecture-level models from RTL designs for processors and accelerators. In 2022 Design, Automation & Test in Europe Conference & Exhibition (DATE), Vol., pp. 460–465.

[^44]: Y. Zeng, B. Huang, H. Zhang, A. Gupta, and S. Malik. Generating architecture-level abstractions from RTL designs for processors and accelerators part I: determining architectural state variables. In 2021 IEEE/ACM International Conference On Computer Aided Design (ICCAD), Vol., pp. 1–9.

[^45]: X. Zhang, J. Wang, C. Zhu, Y. Lin, J. Xiong, W. Hwu, and D. Chen. DNNBuilder: an automated tool for building high-performance DNN hardware accelerators for FPGAs. In Proceedings of the International Conference on Computer-Aided Design, ICCAD '18, New York, NY, USA.

[^46]: J. Zhao, J. Kang, and Y. Zhao. K-CIRCT: a layered, composable, and executable formal semantics for CIRCT hardware IRs. [https://arxiv.org/abs/2404.18756](https://arxiv.org/abs/2404.18756)

[^47]: R. Zhong, X. Du, S. Kai, Z. Tang, S. Xu, H. Zhen, J. Hao, Q. Xu, M. Yuan, and J. Yan. LLM4EDA: emerging progress in large language models for electronic design automation. arXiv preprint arXiv:2401.12224.
