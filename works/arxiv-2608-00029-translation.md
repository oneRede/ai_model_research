---
sourceTitle: "Nova: An End-to-End MLIR Compiler for Deep Learning"
sourceUrl: "https://arxiv.org/abs/2608.00029"
sourceAuthors: "Adwaid Suresh, Aparna A, Harshini V M, Jona Delcy C A, Killi Uma Maheswara Rao, Ram Charan Golla, Surendra Vendra"
sourceOrganization: "Blubridge AI"
sourceDate: "2026-07-15"
sourceVersion: "v3 (2026-09-02)"
arxivId: "2608.00029"
primaryCategory: "cs.AI"
categories: ["cs.AI", "cs.AR", "cs.LG", "cs.PL"]
sourceFigureCount: 15
capturedAt: "2026-09-04T05:50:29.004Z"
title: "Nova：面向深度学习的端到端 MLIR 编译器"
translatedAt: "2026-09-04"
keywords: ["MLIR", "JIT 编译器", "深度学习训练", "算子融合", "Transformer", "硬件映射", "分布式训练", "Tensor Core", "编译器优化", "GPU 加速"]
pipelineRunId: "20260904-134940"
pipelineSource: "translate/20260904-134940/works-ready/arxiv-2608-00029-translation.md"
---

# Nova：面向深度学习的端到端 MLIR 编译器

Adwaid Suresh  Aparna A  Harshini V M  Jona Delcy C A

Killi Uma Maheswara Rao  Ram Charan Golla  Surendra Vendra

Blubridge AI

research@blubridge.com

**摘要**：深度学习模型在规模化场景下的性能，在很大程度上取决于高层数学操作如何有效地映射到底层物理硬件。高层张量框架虽然提供了灵活的抽象，但其执行模型本质上缺乏最大化硬件利用率所需的全图可见性。因此，它们往往被迫依赖不透明的手写内核库来处理诸如注意力（Attention）这样的复杂操作。为了弥合这一鸿沟，我们提出了新一代 Nova——一个自动化的端到端 JIT（Just-In-Time，即时）编译器，通过直接从计算结构合成细粒度内核，实现对硬件映射的绝对控制。在本工作中，我们扩展了 Nova 的编译流水线，使其原生支持完整的 Transformer 架构。通过捕获 eager 执行并将前向和反向传播统一到单一的值语义方言（dialect）中，Nova 解锁了激进的全图优化能力。Nova 不依赖僵化的预编译库调用，而是专注于广泛的跨算子融合——将复杂的因果注意力子图、逐元素操作和内存受限的归一化直接折叠为单一融合内核，从而大幅减少全局内存往返。在 Ada 6000 GPU 上训练完整 GPT-2 架构的评估中，Nova 展现出卓越的端到端吞吐量，平均达到 441K tokens/秒，相比之下，我们自己的 eager 执行为 406K tokens/秒，torch.compile 为 405K tokens/秒。通过编译器原生融合大幅降低内存受限开销，Nova 在现代硬件上实现了高效的完整 LLM 编译，同时严格保持数值一致性。

## 1 引言

深度学习的进步在很大程度上得益于并行硬件（尤其是 GPU）所能提供的算力的稳步提升。但这些算力只有在模型的计算能够被良好映射到硬件上时才有意义。这一点在训练中体现得最为明显，因为深度学习的成本主要集中在训练阶段。单次训练可能让 GPU 运行数天，但这段时间中有多少被真正用于高效计算，并不取决于模型的编写方式，而是取决于操作如何布局、如何保存在内存中以及如何在设备上调度。正是这种映射的质量，而非模型的数学原理，决定了模型所能达到的性能，而产生这种映射目前仍然严重依赖人工努力。

如今，这种映射主要由主流框架所依赖的专用内核库来提供（例如 cuDNN [^7]、cuBLAS 或手工调优的 FlashAttention）。这些库为一组有限的标准操作（如矩阵乘法和自注意力）提供了精心优化的实现。虽然这些单独的预编译操作能够接近设备的理论极限运行，但这种依赖引入了一个硬性的优化边界。由于 eager 框架必须将这些库调用视为不透明的黑盒，中间数据必须在每一步之间写回全局内存。这导致将周围计算直接融合到核心矩阵操作中的关键机会从根本上丧失，造成全局内存流量膨胀 [^13]。此外，任何超出库预定义集合的操作只能达到可达吞吐量的一小部分。研究中引入的新颖操作会脱离快速路径，导致大部分设备闲置。更重要的是，由于这些手工调优的实现对特定架构有严格的假设，这些快速路径必须为每一代新硬件完全重建。

编译是突破固定库限制的自然方式：编译器不是从预构建的内核中选择，而是为手头的计算生成代码。现有的深度学习编译器采用了这条路线 [^1] [^2] [^5] [^6] [^8]，但在实践中，每个编译器仍然部分依赖于它本应取代的机制——在不支持的情况下退回到手动优化的内核，依赖昂贵的自动调优搜索，或者交给单独的硬件特定工具链。

Nova 是一个端到端的 JIT 编译器，旨在打破这种依赖。作为 BluTrain 框架 [^26] 的后端，Nova 将计算作为一个有机整体进行优化，而非一系列孤立的操作，直接从计算图的结构语义合成优化的机器码。

具体而言，本文做出了以下贡献：

- **端到端训练流水线**：Nova 提供了一个完整的端到端流水线，将高层模型代码直接映射到动态训练运行的优化机器指令，打破了 eager 执行的不透明边界。
- **nova 方言**：为了提供全图优化所需的全局可见性，Nova 引入了一个硬件和框架无关的前端方言，原生地将前向和反向传播统一到单一执行块中。
- **硬件感知的内存与计算编排**：Nova 用确定性的降级流水线取代了基于搜索的自动调优，直接映射到底层硬件特性。在解析式配置器（Analytic Configurator）的驱动下，Nova 从显式的硬件约束中推导出块大小、软件流水线深度和多缓冲策略，并编排设备级优化，包括自动化的 ldmatrix 映射、共享内存交错（swizzling）、向量化以及就地内存复用，以维持高 Tensor Core（张量核心）利用率。
- **低开销的 JIT 运行时**：为了确保密集编译不会成为动态训练循环的瓶颈，严格的缓存架构将可执行文件绑定到活动内存，保证编译成本仅支付一次。

由于 Nova 通过解析式推导执行调度而非依赖硬编码的启发式规则，它提供了跨不同硬件的无缝可移植性。我们通过将 Nova 直接从消费级加速器（NVIDIA RTX 3060）扩展到大规模企业架构（NVIDIA RTX 6000 Ada）来验证这一点。通过自动适应目标设备不断变化的 SM（流式多处理器，Streaming Multiprocessor）数量和共享内存限制来调整线程块平铺和 MMA（矩阵乘累加，Matrix Multiply-Accumulate）调度，编译器避免了在较小 GPU 上的利用率不足，同时充分利用了企业硬件的 Tensor Core。因此，Nova 原生地在完整的 Transformer 架构上保持峰值吞吐量，在无需任何手动内核重写的情况下跨越硬件层级。它在匹配经过大量手工调优的 FlashAttention 基准性能的同时，降低了基线内存占用。

本技术报告详细介绍了 Nova 的系统实现。我们首先详细说明统一的可微分流水线（第 3 节），包括 nova 方言和自动化的跨 GPU 梯度同步。然后展示这种表示如何映射到硬件指令（第 4 节），详细介绍激进的全图融合、因果注意力降级和流水线向量化。最后，我们概述低开销的运行时绑定（第 5 节），然后评估 Nova 的性能（第 6 节），首先在内核级别（第 6.1 节），然后在端到端的 LLM 训练步上（第 6.2 节）。
## 2 概览

Nova 接收以普通 eager 代码编写的模型，并返回一个缓存的机器码二进制文件，通过一个渐进式的降级架构驱动这一转换，该架构旨在严格隔离高层算法决策与底层执行机制。继承自 MLIR [^4] 的组织原则，Nova 从不一次性翻译整个计算。相反，计算通过一系列局部可验证的重写下降，从全张量操作移动到硬件特定的张量核心指令（例如，nova.matmul $\rightarrow$ linalg.matmul $\rightarrow$ vector.contract $\rightarrow$ nvgpu.mma.sync $\rightarrow$ NVVM $\rightarrow$ PTX）。

通过强制执行这种隔离——将全图融合和解析式块大小选择与向量化和张量核心映射分离——该架构保证全局图优化被保留并在物理硬件上按预期精确执行。对于 GPU 代码生成，Nova 建立在 MLIR 和 IREE [^1] [^11] 的结构化代码生成方法之上，其平铺、向量化和分发遍将计算降级到底层指令。然而，Nova 从根本上改变了这一机制，以适应完整的融合训练步，而非静态的前向推理图。

在实践中，Nova 作为 BluTrain 深度学习框架下的可选 JIT 编译后端——该层提供了用于模型定义、自动微分 [^9] [^10] [^19]、神经网络模块和优化器的高层 API。Nova 并不取代这一层；框架默认以 eager 方式执行。当触发时，库执行一个训练步，用其目标设备标记生成的计算图，并通过单一、定义良好的接口将其传递给编译器，编译器返回一个编译后的可调用对象，用于替代标准的 eager 调度。

![Refer to caption](imgs/img-001-image6.png)

图 1：Nova 系统架构

图 1 展示了训练步遇到的组件堆栈的顺序。该堆栈清晰地划分为四个阶段，每个阶段都专门构建以执行编译器的主要任务：

1. **前端追踪**：为了克服 eager 框架的不透明调度，前端动态追踪 BluTrain API 调用。通过将前向激活和反向梯度捕获到统一的图中，它解锁了全步优化所需的全局可见性。

2. **中间表示（IR，Intermediate Representation）**（第 3 节）：旨在为优化提供数学上的形式化结构，IR 发射器将捕获的追踪降级到自定义的 nova 方言中。这在 MLIR 中原生地表示完整的训练步，作为跨算子融合和编译器原生梯度同步的最终基础。

3. **硬件映射与代码生成**（第 4 节）：为了自然地编排复杂的融合——例如 FlashAttention 风格的融合注意力——而无需手动内核覆盖，该流水线强制执行编译器对硬件的绝对控制。解析式配置器直接从物理硬件限制推导出精确的块大小和线程束（warp）映射，这些随后通过内存层次遍和最终向量化保留，以发射高度优化的 NVPTX 内核。这个健壮的流水线还原生支持安全的、可选的混合精度降级。

4. **JIT 运行时**（第 5 节）：旨在确保激进的编译不会成为动态训练循环的瓶颈，LLVM ORC JIT 缓存生成的工件。ABI 适配器将可执行文件直接绑定到活动设备内存，保证全图优化的重型成本仅支付一次。

## 3 图追踪与中间表示

深度学习模型的编译始于将用户的高层训练脚本转换为适合底层优化的格式。本节详细介绍 Nova 流水线的前端：将不同的框架操作摄入、组合并表示为 MLIR 中单一的、完全可微分的计算图的机制。通过将前向激活和反向梯度计算结构性地统一到一个连续的 IR 块中，该阶段建立了所有后续后端遍所需的代数基础。

### 3.1 nova 方言：MLIR 摄入层

nova 方言旨在克服标准 eager 执行施加的优化边界，作为 Nova 编译器的主要入口点。它为张量计算提供了一个高层的、设备无关的 MLIR 表示，强制执行严格的值语义；它仅建模训练步的纯数学——计算什么，而非如何计算。通过定义精确的代数构建块（例如 nova.matmul、nova.sce）并剥离所有硬件假设，中间表示完全与框架特定的 AST（如 PyTorch 的 ATen）和目标加速器解耦。

鉴于已有成熟的 MLIR 方言如 TOSA 或 StableHLO，为什么要构建自定义的 nova 方言？标准张量方言主要设计用于静态推理图，缺乏原生表示训练机制所需的词汇。通过定义我们自己的方言，我们获得了可扩展性，能够将显式可微分操作（例如 nova.gelu\_backward）和编译器驱动的梯度同步直接嵌入 IR——这些能力对于优化完整的端到端训练循环至关重要。

至关重要的是，由于 nova 原生可微分，前端将前向激活及其衍生的反向梯度发射到相同的执行块中。例如，考虑为标准 Transformer 语言模型头生成的 IR（Linear $\rightarrow$ GELU $\rightarrow$ Softmax 交叉熵）：

```mlir
Func.func @fused_training_step(%act: tensor<8x1024x384xf32>, %weight: tensor<384x50304xf32>, %bias: tensor<50304xf32>, %labels: tensor<8x1024xi16>) -> tensor<1xf32> {

// 1. 前向传播（线性层 -> GELU -> Softmax 交叉熵）

%linear_out = nova.linear %act, %weight, %bias: tensor<8x1024x384xf32>, tensor<384x50304xf32>, tensor<50304xf32>

%gelu_out = nova.gelu %linear_out: tensor<8x1024x50304xf32>

%softmax, %loss = nova.sce %gelu_out, %labels: tensor<8x1024x50304xf32>, tensor<8x1024xi16>

// 2. 反向传播原生地编织到同一 MLIR 块中

%loss_scale = nova.constant {value = dense<1.0>: tensor<1xf32>}: tensor<1xf32>

%grad_sce = nova.sce_backward %softmax, %labels: tensor<8x1024x50304xf32>, tensor<8x1024xi16>

%grad_scaled = nova.mul %grad_sce, %loss_scale: tensor<8x1024x50304xf32>, tensor<1xf32>

%grad_gelu = nova.gelu_backward %grad_scaled, %linear_out: tensor<8x1024x50304xf32>, tensor<8x1024x50304xf32>

%grad_input, %grad_weight, %grad_bias = nova.linear_backward %grad_gelu, %act, %weight: tensor<8x1024x50304xf32>, tensor<8x1024x384xf32>, tensor<384x50304xf32>

return %loss: tensor<1xf32>

}
```

如上述 IR 片段所示，前向计算与反向传播之间的边界被完全消解。通过将整个训练步呈现为具有显式定义的数据依赖关系的单一函数，nova 方言提供了下游编译器后端执行激进的全图融合所需的精确结构基础。

### 3.2 自动化梯度同步（数据并行集成）

将整个训练步融合为单一可执行二进制文件打破了标准数据分布式并行（DDP，Data-Distributed Parallel）实现所需的操作边界。在标准 eager 执行中，DDP 通过将运行时自动微分钩子附加到单独的反向操作来实现网络-计算重叠，以在执行中途触发同步（例如 NCCL（NVIDIA Collective Communications Library）all-reduce）。由于将步骤编译为单一有机块消除了这些 eager 调度边界，标准 DDP 将被迫阻塞通信，直到整个反向传播完成，从而破坏对分布式扩展至关重要的重叠。

为了在不损害融合执行图的情况下恢复这种重叠，梯度同步直接嵌入到编译器的 IR 中，完全在编译时编排通信，而非依赖动态运行时钩子。在降级之前，前端静态评估反向执行顺序，并将参数打包到连续的通信桶中（例如 25 MB）。

在 emit\_backward 遍期间，Nova 跟踪每个通信桶的 bucket\_pending 状态。在为桶的最终梯度发射数学计算的那一刻，编译器原生地将一个 llvm.call 到 nova\_ddp\_bucket\_ready 回调直接注入到 IR 中。这个注入的回调立即触发跨数据并行副本的异步 all-reduce，如图 2 所示。

![Refer to caption](imgs/img-002-image7.png)

图 2：编译的 DDP 架构。通过在计算通信桶的最终梯度的那一刻静态注入 llvm.call @nova\_ddp\_bucket\_ready(k)，Nova 触发异步 NCCL all-reduce，以在不依赖 eager 框架钩子的情况下实现完美的网络-计算重叠。

通过静态 IR 级回调注入强制执行同步，Nova 保证了最优的网络-计算重叠和分布式可扩展性，同时不牺牲 JIT 编译图的零开销性能。

## 4 硬件映射与代码生成（后端）

将统一的张量图映射到峰值硬件吞吐量需要对两个决策的架构控制：如何将计算拆分为内核，以及如何调度这些内核。Nova 后端通过跨算子融合完成第一个决策，将训练步折叠为更少、更密集的内核；通过解析式配置器完成第二个决策，从问题形状和查询的设备限制推导出每个内核的平铺、线程束映射和内存计划。推导而非搜索使第二个决策保持在 JIT 可以支付的编译时预算内——微秒级而非自动调优搜索所需的分钟级。本节详细介绍从高层 nova 方言到裸机 PTX（并行线程执行，Parallel Thread Execution）的系统性下降。

### 4.1 Nova 到 Linalg 与算子融合

后端流水线首先将 nova 方言降级到 linalg。这种结构转换暴露了图的原始数学边界，使得在整个训练步上进行算子融合成为可能，前端将其发射为单一 MLIR 函数。主要机制是逐元素融合，它折叠共享相同索引空间的操作链。当生产者的输出直接馈送到消费者时，编译器组合索引映射并内联数学体，将它们融合为单一循环。

将链折叠为一个循环会从程序中完全删除其中间张量：它们永远不会被分配，值在内联体之间通过寄存器传递。在语言模型训练步中，最大的此类中间张量出现在损失尾部，其中 softmax 归一化和交叉熵梯度是对完整词汇表 logits 的单独遍历。

例如，融合这两个操作消除了整个 tensor<8x1024x50304xf32>——4.12 亿个 f32 元素，每步节省约 1.65 GB 的内存带宽。中间张量永远不会在内存中实体化；它完全保留在寄存器中，如图 3 所示。

图 3：逐元素融合通过将 softmax 到梯度的依赖保持在寄存器中，防止完整词汇表的中间张量溢出到高带宽内存（HBM）。

然而，仅有数学上的有效性并不能保证硬件可执行性。Nova 的 NovaElementwiseOpFusionPass 主动分析索引映射，以拒绝下游 GPU 流水线无法正确降级的融合——例如融合到收缩消费者中或为归约创建无效的内存访问模式。

为了确保安全并防止冗余计算，生产者仅在只有一个使用时才被融合。最后，虽然逐元素操作被阻止直接融合到收缩的体中，但专用遍将残差或偏置加法直接折叠到 GEMM（通用矩阵乘法，General Matrix Multiply）的目标操作数中。这允许线性层、其偏置及其残差连接作为单一加速内核执行。

**激进融合的影响**。Nova 吞吐量优势和内存优化（第 6.1 节和第 6.2 节）背后的主要驱动力不是更快的单个内核，而是对全图算子融合的不懈追求。通过将逐元素操作、数学归约和梯度计算的序列折叠为单一内核，Nova 系统性地防止大量中间张量溢出到高带宽内存（HBM）。Nova 不是将训练步作为一系列孤立的库调用执行，而是作为一个深度集成的图执行，其中一个操作的输出保留在寄存器中以立即馈送到下一个。

**案例研究：将归约融合到收缩尾声中**。为了说明这些融合的机械深度，考虑标准融合策略的一个刻意例外：Softmax 交叉熵损失头。损失头通过大规模收缩计算 logits，然后沿词汇表轴归约它们以找到行最大值和总和。由于这些归约沿收缩以块产生的相同轴运行，它们不需要第二次内存遍历。相反，每个工作组直接在 GEMM 自己的尾声中累积它刚计算的 N 块的统计数据。Nova 将此拆分实现为专用遍。对收缩的指数归约被分组为每块部分统计，块和融合机制将其折叠到 GEMM 内核中，然后是对部分统计的小型合并。由于此分组必须严格匹配收缩选择的 N 块，拆分在调度选择（第 4.4 节）之后执行，而非与早期的通用融合一起，生成的合并操作由对 IR 的第二次遍配置。在第 6 节测量的 Ada 6000 配置上，部分统计为 8192 $\times$ 786，而非完整的 8192 $\times$ 50304 logits。因此，计算统计数据仅增加数十兆字节的中间存储，而不是强制对 1.65 GB 进行第二次完整内存遍历。图 4 对比了两条路径。

图 4：将损失头归约融合到收缩尾声中。（a）作为自己的遍，归约将完整的 8192 $\times$ 50304 logit 张量强制放入 HBM，并将其全部读回以恢复 GEMM 已在寄存器中持有的统计数据。（b）按 N 块分组，行最大值和行和在 GEMM 自己的尾声中累积，而 C 块仍然驻留，仅留下 8192 $\times$ 786 部分统计用于小型合并遍。

至关重要的是，这个合并操作不能是通用的。运行最大值和运行总和不通过累积它们的相同操作来组合：在两个部分总和可以相加之前，一个必须通过其最大值差的指数进行重新缩放。标准的部分归约支持假设合并在结构上与折叠相同，这将在此上下文中产生静默的不正确梯度。为了防止这种情况，该遍提供了一个自定义的、数学上有意识的合并区域。注意力以相同的精神处理，依赖于专用降级而非通用策略（第 4.2 节）。

### 4.2 注意力作为一等降级

逐元素融合（如第 4.1 节所述）无法处理注意力，因为 softmax 操作正好位于两个矩阵收缩之间，而融合策略严格避免在任一方向上跨收缩合并。因此，Nova 通过专用路径降级注意力，并且该路径必须在标准 Nova 到 Linalg 转换之前运行：这些转换将整个 nova 方言标记为非法，并且不为 nova.attention 注册任何模式，因此操作必须首先重写。该路径不回退到外部库调用，而是生成一个标准的平铺循环嵌套，编译器的其余部分像任何其他代码一样优化它。

**构建在线 Softmax**。第一步将 nova.attention 转换为底层的 nova.online\_attention 操作符。该操作符使用索引映射来处理 Query、Key 和 Value 张量的数据布局。编译器不是运行单独的转置操作，而是改变读取数据的方式，使一个维度并行，另一个维度归约。转置是免费的。相同的机制吸收通常在注意力之前的头主重打包步骤，每层消除三个转置内核。

操作设置三个运行累加器：输出和总和，都从零开始，以及最大值，从大的有限负数而非负无穷开始。对于因果注意力，它构建一个 8 位保留标志的 rank-2 张量；由于掩码是 rank-2，一个副本跨每个批次和头广播，而不是每头复制。该操作还保存每行的 log-sum-exp 供反向传播重用。

当编译器平铺键序列维度（$K_{2}$）时，它将操作分解为每块十个 linalg.generic 操作。对教科书公式的两个调整在这里很重要：

- **Base-2 softmax**。Softmax 以 2 为底而非 $e$ 计算。转换因子折叠到初始缩放中，因此热循环内不出现转换，结果仅在最后一次转换回 $e$ 底。
- **掩码**。掩码的 token 被赋予一个大的有限负偏置（$-10^{30}$）而非负无穷。这些内核在快速数学（ninf）语义下编译，这使得真正的 $-\infty$ 未定义；有限哨兵在指数化步骤中干净地下溢为零。

```mlir
// 融合前向传播的一个 K2 块。
// 来自 GPT-2 步的形状：wgM = 64，K2 块 = 32，头维度 = 64。
scf.for %k2 = %c0 to %ub step %c32
    iter_args(%acc = %acc0, %mx = %mx0, %sm = %sm0) {
  // 1. QK 收缩，按 (scale * log2(e)) 缩放
  %s = linalg.generic {... } ins(%q, %k) outs(%s0)
       attrs = {nova.causal, nova.flash_mma}
  // 2. 应用因果掩码（向掩码通道添加 -1.0e30）
  %sm4 = linalg.generic ins(%m) outs(%s) {... }
  // 3. 更新运行最大值
  %mx1 = linalg.generic { /* m_new = max(S, m_old) */ }
  // 4. 计算归一化因子
  %norm = linalg.generic { /* exp2(m_old - m_new) */ }
  // 5. 缩放运行总和
  %sm1 = linalg.generic { /* sum <- norm * sum */ }
  // 6. 就地指数化分数
  %p = linalg.generic ins(%mx1) outs(%sm4) { /* P = exp2(S - m_new) */ }
  // 7. 添加到运行总和
  %sm2 = linalg.generic { /* sum <- sum + rowsum(P) */ }
  // 8. 缩放先前输出
  %acc1 = linalg.generic { /* O <- norm * O */ }
  // 9. PV 收缩
  %acc2 = linalg.generic {... } ins(%p, %v) outs(%acc1) attrs = {nova.flash_mma}
  scf.yield %acc2, %mx1, %sm2
} {nova.causal_clamped}
```

**将分数保持在寄存器中**。仅仅将操作分解为块并不足以将数据保持在内存之外；编译器还必须精确控制这些块如何分布在 GPU 线程上。

两个注意力收缩都被标记，使得子组平铺级别不会将它们拆分为线程束级循环。线程束拆分改为在张量布局中携带，从每个操作自己的子组块中获取。因此，整个链（QK 收缩、softmax、PV 收缩）保持在单个块级区域内，中间分数块（$S$）和概率块（$P$）在其整个生命周期内完全存在于寄存器中，永远不会写入共享或全局内存。最终的除法 $O=(1/\mathrm{sum})\cdot O$ 根本不是分解的一部分：它由归约合并发射，然后沉入内核的尾声，从而删除了它原本需要的额外千字节共享内存。

**再次利用因果性两次**。编译器将因果掩码视为结构规则而非数据，在两个独立的重写中。两者都产生与未修改形式位相同的结果。

- **消除掩码读取**。编译器不从内存读取掩码，而是从循环索引即时重新计算掩码边界：块的切片偏移加上 linalg.index。删除读取使构建掩码的循环没有消费者，因此它被删除，掩码张量永远不会实体化。
- **缩短循环**。在因果注意力中，对角线上方的所有内容都被掩码。编译器不计算这些值然后丢弃它们，而是钳制循环的上界，使这些块永远不会被访问（图 5）；在反向方向上，它改为提高下界。渐近地，这将分数和值收缩减半。工作被消除而非谓词化。

图 5：因果钳制和寄存器驻留。（a）非因果循环访问每个键块。（b）将上界钳制到 min(ub, m\_off + wgM) 消除对角线上方的块而非谓词化它们；块形状是示意性的，而所选配置将 64 行查询块与 32 宽的 $K_{2}$ 步配对。（c）在一个 $K_{2}$ 循环内，分数块 $S$ 和概率块 $P$ 被限制在单个块级区域，因此只有 $O$、运行最大值和运行总和跨越循环边界。

**反向传播**。反向传播也完全融合。它编译为两个内核：一个计算 Query 梯度，在键上归约；另一个计算 Key 和 Value 梯度，在查询上归约。两个内核都不从内存存储或读取概率矩阵。每个都从前向传播缓存的 log-sum-exp 在内核内重新计算它，因此分数矩阵在任一方向上都不会存在于内存中。

**配置硬件调度**。对于标准收缩，解析式配置器（第 4.4 节讨论）根据算术强度选择块大小。注意力是唯一的例外。它的块是耦合的，因为分数块、两个统计向量和输出累加器都存在于同一个块级区域中，因此绑定约束是整个融合循环消耗的共享内存，而非任一收缩的强度。在共享内存中暂存 $Q$、$K$ 和 $V$ 时，该占用空间为 $(\mathrm{wgM}+2\cdot K_{2}\mathrm{tile})\cdot d\cdot 4$ 字节，头维度为 $d$。因此，配置器用较小的形状覆盖强度推导的形状，一个固定的 64 行查询块和 32 宽的 $K_{2}$ 步，从中重新计算共享的 $K_{2}$ 范围和子组拆分。较小的占用空间为在给定目标上每个 SM 更多驻留线程块留出空间，代价是每块更少的工作。形状是固定的而非求解的，等待一个考虑驱动程序每块预留的预算模型。

### 4.3 混合精度

为了提取降低精度（bfloat16）张量核心的理论吞吐量增益，同时不破坏训练步的数值完整性，混合精度被实现为在解析式配置器之前执行的有针对性的、可选的 IR 遍。该遍系统性地仅将矩阵收缩的输入操作数降级为 bfloat16，将所有累加器、逐元素激活和归一化保留为全精度（float32）。

由于此转换在流水线早期发生，解析式配置器自然观察到操作数字节宽度减半。它通过选择 bfloat16 mma.sync 内在函数和更大的块形状来响应，因为每块的共享内存占用减半。低精度块种子与 float32 路径分开调优。

### 4.4 解析式配置器（策略与平铺）

为了避免运行时自动调优的编译开销和架构脆弱性，Nova 依赖解析式配置器。收缩的调度遵循其形状、元素类型和目标设备的公开限制，因此每个候选方案在编译时通过闭式模型评分，而非通过试验执行测量。在任何降级发生之前，配置器读取查询的设备参数：SM 数量、静态和动态共享内存容量、每个 SM 的共享内存和寄存器、驻留线程束和线程块限制、L2 容量、时钟频率、DRAM 带宽以及可用的张量核心形状。然后，它评估 IR 中的每个收缩，并按算术强度（AI，Arithmetic Intensity）对工作负载进行分类：

$$
\mathrm{AI}=\frac{2\cdot M\cdot N\cdot K}{M\cdot K+K\cdot N+M\cdot N}
$$

低 AI 的收缩受内存带宽瓶颈限制，接收较小的块形状以最大化占用率。高 AI 工作负载受计算限制，接收较大的块以充分饱和张量核心。配置器确定性地选择块大小、线程束分布和 MMA 内在函数，将生成的调度直接嵌入到 IR 中作为 lowering_config 属性。注意力收缩是唯一的例外，根据其融合循环的共享内存预算从有界种子进行调度（第 4.2 节）。

在独立的 M/N 分布路径上，所选的块随后针对设备进行评分，而非直接接受。Nova 将峰值张量核心吞吐量除以 DRAM 带宽以获得机器的平衡点，并将其与调度自身的操作强度进行比较。该比率的流量侧是块感知的，而非仅基于形状。足够小以保持驻留在 L2 中的操作数面板计数一次；超过 L2 的面板在平铺对其进行的每次遍历中计数一次。当调度落在平衡点的内存侧时，配置器通过将相同的块分布到更多线程束来提高驻留率，而非缩小它。块大小决定操作数复用，因此为了占用率而舍弃它，在重新获取的操作数中的成本高于额外的驻留线程束所能恢复的。

例如，当配置器在 RTX 6000 Ada 上评估一个 $4096\times 4096\times 4096$ 矩阵乘法（AI $\approx$ 2730）时，它将工作负载分类为高度受计算限制，并分配 $256\times 128$ 线程块块以饱和 SM。由于该块的评分远高于机器的平衡点，因此不需要占用率细化。以下代码片段显示了完整的硬件调度，从线程块网格到共享内存提升策略，原生地保留在 IR 中：

```mlir
%C = linalg.matmul {lowering_config = {
  workgroup = [256, 128, 0],     // 每个线程块计算一个 256x128 输出块
  reduction = [0, 0, 64],        // 以 64 为步长在 K 上行进
  subgroup = [64, 64, 0],        // 每个线程束 64x64 的块
  wg_subgroup = [4, 2, 0],       // 分布在 4x2 线程束网格上
  mma_kind = 5: i32,             // MMA_SYNC_TF32_16x8x8
  promoted_operands = [0, 1],    // 在共享内存中暂存 A 和 B
  pad_operands, thread = [0, 0, 0]
}} ins(%A, %B) outs(%C0) -> tensor<4096x4096xf32>
```

### 4.5 向量化与缓冲区化

为了弥合高层循环与 NVIDIA Tensor Core 所需的严格布局之间的差距，Nova 直接将标量循环重写为向量方言，完全避免依赖闭源后端库。

由于 Tensor Core 要求操作数采用严格的、交织的布局，精确分布在线程束的 32 个线程上，专用布局遍注入显式的 #nova_vector_ext.nested_layout 属性。这在编译时数学上将逻辑块粉碎为硬件寄存器，避免运行时索引算术，并允许编译器在收缩之前将内存绑定的张量显式转换为分布式布局，如生成的向量 IR 片段所示：

```mlir
// 将逻辑块显式转换为分布式硬件布局
%laid_out_A = nova_vector_ext.to_layout %slice_A to layout(#nested): vector<64x32xf32>
%laid_out_B = nova_vector_ext.to_layout %slice_B to layout(#nested1): vector<32x32xf32>
// 2. 标量循环直接重写为硬件映射的向量收缩
%c = vector.contract {
indexing_maps = [#mapA, #mapB, #mapC],
iterator_types = ["parallel", "parallel", "reduction"],
kind = #vector.kind<add>
} %laid_out_A, %laid_out_B, %acc: vector<64x32xf32>, vector<32x32xf32> into vector<64x32xf32>
```

缓冲区化然后通过查看每个值如何被消费来分配内存空间：馈送到块映射循环内的线程束或线程映射循环的缓冲区成为共享内存分配，实现配置器已记录的提升，而其他所有内容保持未标注并降级到寄存器。线程级分布在缓冲区化之后运行，将每个布局的块转换为 MMA 指令消费的每线程片段。

### 4.6 寄存器级优化与流水线

原始张量核心调用在数学上是充分的，但如果核心缺少数据，实际上是不够的。原生 MLIR 降级产生数学上正确的内核，但如果没有显式的硬件管理，它们无法与手工调优的库（如 cuBLAS）竞争。为了弥合这一差距，Nova 直接将高度专业化的、硬件感知的优化注入其后端流水线：

1. **自适应多缓冲与软件流水线**：中心 K 循环采用软件流水线以维持连续的数据流。Nova 将 nvgpu.device_async_copy 操作时移 depth - 1 次迭代，保证迭代 $i+2$ 从 HBM 预取，而迭代 $i$ 在驻留内存上计算。至关重要的是，该深度自适应缩放；如果占用空间超过每块共享内存上限，流水线无缝地从 3 阶段回退到 2 阶段。图 6 显示了生成的调度，该结构原生地表示在生成的 IR 中：

```mlir
// 带有异步复制和等待组的流水线 K 循环
scf.for %k = 0 to %bound step 32 {
nvgpu.device_async_copy %B[...], %sharedB[%next_slot,...] // 预取未来板块
nvgpu.device_async_create_group
%fr = nvgpu.ldmatrix %sharedB[%cur_slot,...] // 读取驻留板块
%acc = nvgpu.mma.sync(%aFrag, %fr, %acc) // 张量核心工作...
nvgpu.device_async_wait { numGroups = 2 } // ...同时加载在飞行中
}
```

![Refer to caption](imgs/img-003-image4.png)

图 6：软件流水线 K 循环执行。通过维持 depth - 1 个异步复制组在飞行中，张量核心在驻留板块 i 上计算，而内存控制器同时预取未来板块，有效地隐藏 HBM 延迟。

![Refer to caption](imgs/img-004-image5.png)

图 7：线程束读取一个块列。左：bank = column 时，所有行落在同一 bank——串行化。右：使用 XOR 交错 bank = column ⊕ row，列分散到不同的 bank——无冲突。

2. **共享内存交错（Swizzling）**：张量核心的吞吐量严重依赖于通过 ldmatrix 尽可能快地从共享内存馈送数据。然而，线程束的朴素列主序读取会导致严重的 32 路内存 bank 冲突，因为多个线程同时尝试访问相同的物理内存 bank，迫使硬件串行化加载。为了防止这种情况，NovaGPUSwizzleSharedMemoryPass 将 XOR 排列注入到块内访问逻辑中：bank $=$ column $\oplus$ ((row & mask) $\ll$ shift)。这种数学交错保证驻留在同一逻辑列中的元素物理上分散到不同的硬件 bank 上，如图 7 所示。通过在编译时将此算术直接折叠到内存索引中，Nova 以严格零布局开销实现无冲突的共享内存带宽。该交错逻辑通过以下 IR 模式在编译时实现：

```mlir
// XOR 交错直接折叠到共享内存索引中
%c7 = arith.constant 7: index
%c2 = arith.constant 2: index
%masked = arith.andi %row, %c7: index
%shifted = arith.shli %masked, %c2: index
%swizzled_col = arith.xori %col, %shifted: index
%fr = nvgpu.ldmatrix %sharedB[%row, %swizzled_col] {numTiles = 4: i32, transpose = false}: memref<128x32xf32, 3> -> vector<4x1xf32>
```

3. **精度感知的 ldmatrix 路由**：从共享内存加载片段到张量核心时，Nova 根据操作数精度和张量布局动态改变其指令发射。硬件 ldmatrix 指令高度严格，其 ldmatrix.trans 变体严格限制为 16 位粒度。由于全精度 float32（TF32）操作数如果传递给 ldmatrix.trans 会触发硬件故障，Nova 的布局分布遍根据确切的矩阵布局（例如 NN、NT、TN）分析地在加速的 ldmatrix 内在函数和回退标量加载之间路由共享内存读取。表 1 总结了路由规则。

| 收缩布局 | F32 (TF32) 发射 | BF16 发射 |
|---------|----------------|-----------|
| NN（行主序，列主序）| A: ldmatrix<br>B: 标量加载 | A: ldmatrix<br>B: ldmatrix.trans |
| NT（行主序，行主序）| A: ldmatrix<br>B: ldmatrix | A: ldmatrix<br>B: ldmatrix |
| TN（列主序，列主序）| A: 标量加载<br>B: 标量加载 | A: ldmatrix.trans<br>B: ldmatrix.trans |

表 1：根据收缩布局和操作数精度选择的精度感知 ldmatrix 发射

通过将此路由逻辑直接嵌入编译器后端，Nova 保证在所有混合精度和全精度路径上的硬件合规性，而无需开发人员手动管理内存约束。该路由在降级期间注入，如此 MLIR 片段所示：

```mlir
// bfloat16 混合精度路径通过 ldmatrix.trans 加速 NT 布局
%bf16_frag = nvgpu.ldmatrix %sharedB[%row, %col] {numTiles = 4: i32, transpose = true}: memref<128x32xbf16, 3> -> vector<4x2xbf16>
```

4. **蝶式线程束归约**：归约绕过 MMA 流水线，缺乏原生张量核心内在函数。为了优化它们，Nova 将累加器直接固定在寄存器中，并将聚簇子组归约扩展为 gpu.shuffle 蝶式树。这将归约直接映射到原生 PTX 线程束级指令，在寄存器中完全折叠行，而不遍历共享内存。扩展为原生线程束指令在后端 IR 中捕获如下：

```mlir
// 聚簇子组归约扩展为 PTX 线程束 shuffle
%c16 = arith.constant 16: i32
%c32 = arith.constant 32: i32
%shfl, %valid = gpu.shuffle xor %acc, %c16, %c32: f32
%acc_next = arith.addf %acc, %shfl: f32
```

## 5 运行时绑定

Nova 使用零开销结构化运行时将其重型编译流水线与热执行路径隔离。通过保证代码生成恰好发生一次，运行时确保 GPU 吞吐量增益在稳态训练循环期间永远不会受到 CPU 调度延迟的瓶颈限制。

深度学习图在其内存分配中高度动态，原始指针在前向和反向传播之间不断循环。以内存地址为键的朴素缓存会遭受持续的缓存未命中，在每一步触发灾难性的重新编译。

### 5.1 用于 JIT 缓存的结构化哈希

为了解决这个问题，Nova 引入了地址无关的结构化哈希机制。当捕获的图进入运行时时，哈希器显式忽略所有具体的张量指针。相反，它完全基于图拓扑（操作码、归一化 ID、排序属性）和静态元数据（张量形状、步幅、数据类型和目标设备）计算哈希。

由于模型的架构保持静态，而其内存会变化，这种结构化哈希保证在第一次迭代后 100% 的缓存命中率。昂贵的全图编译流水线（详见第 3 节和第 4 节）恰好执行一次；每次后续迭代只需在微秒内检索 LLVM ORC JIT 缓存的可执行文件。

### 5.2 分级参数绑定

即使 JIT 可执行文件成功从缓存中检索，运行时仍必须为每个活动张量向编译的内核提供更新的 memref 描述符。在每次调度期间在 CPU 端重建和重新打包数百个张量描述符会重新引入严重的同步瓶颈。

为了消除此开销，Nova 通过自定义 ABI 适配器采用分级参数绑定。运行时不是盲目地重建整个执行上下文，而是跨迭代跟踪特定的内存变化。它将每个参数分类为四条评估路径之一，从完整的描述符分配（在第一步）到简单的基指针更新或完全复用（在稳态步骤）。

通过识别绝大多数张量（例如权重、静态缓冲区）在步骤之间保持拓扑相同，运行时通过零开销复用路径引导几乎所有参数。热循环 CPU 调度从根本上减少到少量整数比较和指针交换，确保 GPU 保持完全饱和。

## 6 系统评估

我们在两个层面评估 Nova：独立内核微基准测试和端到端数据并行训练。所有评估均在 NVIDIA RTX 6000 Ada GPU 上进行，内核基准测试使用单卡，端到端训练使用八卡。

### 6.1 内核微基准测试

Transformer 训练步分解为三种内核：矩阵收缩、带宽受限的逐元素和归约操作以及注意力。我们针对框架原本会调度的手写实现评估每一种，并在支配它的指标中报告每一种：收缩的吞吐量、内存受限算子的实现带宽以及注意力的延迟。所有测量都遵循排除 JIT 编译的预热。

**1. 矩阵乘法**

我们测量九个形状的 TF32 吞吐量：三个方阵作为硬件特性描述，以及从 $d=768$ 的 GPT-2 124M 步中提取的六个收缩。这些涵盖两个 MLP 投影和语言模型头的前向和数据梯度方向，输出投影和头的数据梯度各在第二个较小的批量大小下测量。基线是通过 torch.compile 访问的 cuBLAS，以及由 TorchInductor 生成的 Triton 内核。表 2 列出了每种情况的确切维度。

图 8 报告了所有九个形状的吞吐量。总体而言，Nova 与两个手工调优的基线实现了性能对等，但其分布揭示了与主导大批量 LLM 训练的高宽高比工作负载的明显一致性。在两个测量批量大小中较大的一个（$M=16384$）时，Nova 在所有情况下都优于 cuBLAS 和 Triton。在 MLP 投影上，它达到高达 80.1 TFLOPS（对比 cuBLAS 的 67.1 和 Triton 的 67.8）。它在前向传播中的语言模型头上同样领先两个基线（68.7，对比较强基线的 65.4）以及数据梯度传播中（74.4，对比 70.6）。

图 8：单个 RTX 6000 Ada 上的独立 TF32 矩阵乘法吞吐量，将 Nova 与 cuBLAS（通过 torch.compile）和 TorchInductor 生成的 Triton 内核进行比较。三个方形形状描述设备；其余六个是从 GPT-2 124M 训练步中提取的收缩。

| M $\times$ N $\times$ K | Nova | CuBLAS (Torch) | Triton (via PyTorch) |
|------------------------|------|----------------|---------------------|
| $512^{3}$ | 1.88e-4 | 2.41e-4 | 6.00e-4 |
| $1024^{3}$ | 2.85e-4 | 2.33e-4 | 8.16e-4 |
| $5120^{3}$ | 3.02e-4 | 3.40e-4 | 7.05e-4 |
| 16384 $\times$ 3072 $\times$ 768 | 1.78e-4 | 2.09e-4 | 7.84e-4 |
| 16384 $\times$ 768 $\times$ 3072 | 3.03e-4 | 2.54e-4 | 7.48e-4 |
| 16384 $\times$ 50304 $\times$ 768 | 3.10e-4 | 2.26e-4 | 9.18e-4 |
| 16384 $\times$ 768 $\times$ 50304 | 2.92e-4 | 2.81e-4 | 8.94e-4 |
| 4096 $\times$ 768 $\times$ 50304 | 4.12e-4 | 2.15e-4 | 7.25e-4 |
| 4096 $\times$ 768 $\times$ 3072 | 3.12e-4 | 2.42e-4 | 7.13e-4 |

表 2：针对双精度参考的最大相对误差，按形状和实现划分。

不足之处落在较小的问题规模上，特别是较小的方形形状和批量 4 的收缩。在 $1024^{3}$ 时，Nova 达到 75.4 TFLOPS，而 cuBLAS 为 95.2。在批量 4 的 MLP 投影（$4096\times 768\times 3072$）上，它落后 Triton 24%（72.1 对比 95.1）。然而，随着形状放大，Nova 的解析式调度即使在方形工作负载上也恢复了竞争力，在 $5120^{3}$ 时略微领先 cuBLAS 和 Triton（75.7 TFLOPS 对比 72.9 和 74.9）。两个测量的批量大小夹住了我们训练的配置，该配置在 $B=8$ 运行，因此向每个收缩呈现 $M=8192$，高于 Nova 调度占据领先的大小。因此，较小大小的差距是最不重要的损失位置：大的非对称收缩是决定端到端训练吞吐量的因素。

正确性针对双精度参考进行了验证：对于每个形状，64 个采样输出元素在主机上重新计算为 fp64 点积，并报告最大相对误差。如表 2 所示，所有三种实现都保持在 TF32 的十个尾数位所隐含的 $2\times 10^{-3}$ 容差范围内。Nova 的误差在每个形状上都低于 Triton 内核，因子为 1.8 到 4.4，在九个中的三个上低于 cuBLAS；其最坏情况为 $4.1\times 10^{-4}$，而全表最坏为 $9.2\times 10^{-4}$，属于 Triton。

图 9：内存受限算子的实现带宽，前向和反向；越高越好。Liger 不提供 GELU 内核。LayerNorm 的前向数字超过该卡的 960 GB/s DRAM 峰值，因为其 50 MB 激活主要驻留在 L2 中。

图 10：相同算子的内核延迟。注意面板之间的尺度差异：交叉熵对的成本比 LayerNorm 高两个数量级，因此即使每字节效率相当，它也主导训练步。

**2. 内存受限算子**

归一化、激活和损失内核受内存带宽限制而非算术限制，因此问题不在于哪种实现单独最快，而在于每种实现接近饱和设备的程度。我们测量 LayerNorm（$16\times 1024\times 768$）、GELU（$16\times 1024\times 3072$）和融合 softmax 交叉熵（$16\times 1024\times 50304$），前向和反向，对比 PyTorch 的 Triton 支持的编译模式、XLA 和 Liger，后者是专门针对这些算子的手写 Triton 内核库。Liger 不提供 GELU 内核，因此该比较是三方的。带宽从每个算子必须移动的字节计算：LayerNorm 和 GELU 的激活各一次读和一次写，交叉熵前向的 logits 一次读，其反向的词汇表大小梯度一次读加一次写。

图 9 报告了实现带宽。Nova 在六次测量中的四次处于最快组，该组内的差异等于或低于测量噪声。LayerNorm 前向时 Nova 和 Liger 都接近 1150 GB/s，比 PyTorch 和 XLA 领先约 40%；两者都超过该卡的 960 GB/s DRAM 峰值，因为 50 MB 激活主要驻留在其 96 MB L2 中。GELU 前向是接近 800 GB/s 的三方平局。GELU 反向将 Nova 和 PyTorch 一起放在约 800 GB/s，对比 XLA 的 374，交叉熵前向将 Nova、PyTorch 和 Liger 一起放在接近 880 GB/s，XLA 再次为一半。

不是噪声的两个差距都是反向传播，并且都是对比手写内核。LayerNorm 反向达到 730 GB/s，对比 Liger 的 877，交叉熵反向达到 547 GB/s，对比 Liger 的 809 和 PyTorch 的 792。后者是我们评估中最宽的差距。两种实现移动相同的 6.6 GB 逻辑流量，因此差异在于该流量的发出效率，而非其数量。这两个差距的重要性并不相等：如图 10 所示，交叉熵对每步的成本比 LayerNorm 高两个数量级，因此其反向传播是具有端到端后果的那个。

图 11：因果注意力延迟，越低越好。顶行：前向传播。底行：反向传播。列为序列长度 $T=512$、$1024$ 和 $2048$。GPT-2 配置 $16\times 12\times 64$ 在 $T=1024$ 列中标记。

**3. 注意力**

注意力是最常委托给手写库内核的算子，这使其成为生成代码能否竞争的最尖锐测试。我们测量序列长度 512、1024 和 2048 下的因果注意力前向和反向，跨越头数从 12 到 32 以及头维度 64 和 128，对比 PyTorch 和手写 Triton flash-attention 内核。图 11 报告了测量的延迟。

在前向传播上，Nova 在每个形状上都在手写内核的 14% 以内，在两个形状（包括测量的最大配置）上更快，领先 18%。相对于 PyTorch，它在整个过程中快 1.9 $\times$ 到 3.4 $\times$。

在反向传播上，Nova 在每个形状上都比两个基线更快，对比 Triton 快 1.3 $\times$ 到 2.4 $\times$，对比 PyTorch 快 2.2 $\times$ 到 2.6 $\times$。优势随大小扩大：在最小配置时为 1.3 $\times$，在 GPT-2 配置时为 2.4 $\times$。

这源于第 4.2 节描述的降级。Nova 将反向传播编译为两个融合内核，它们从前向传播缓存的 log-sum-exp 在内核内重新计算概率矩阵，因此分数矩阵在任一方向上都不会写入或从内存读取。手写内核对其进行往返。

反向传播主导训练步，在这里占据组合注意力成本的约 80%，因此这是更重要的一半。对于本文训练的配置，64 维度的 12 个头在 1024 token 上下文中，前向和反向合计对 Nova 耗费 1.84 ms，对比 Triton 内核的 3.94 ms 和 PyTorch 的 4.68 ms：优势为 2.1 $\times$ 和 2.5 $\times$。因此，编译器生成的注意力内核在最重要的地方比手写内核更快。

**4. 融合损失头**

虽然前面的测量将每个算子单独处理，但此评估分析跨算子融合：语言模型头的投影直接与其 softmax 交叉熵损失组合，编译为单个内核而非作为三个调度。（注意这与上述内存受限算子中的交叉熵行不同，后者纯粹单独评估损失算子。）我们在表 3 中报告了两个硬件目标上的融合执行。由于峰值内存严格由问题形状而非底层设备决定，因此报告一次。

Nova 将整个链编译为单个收缩，直接在其尾声中累积 softmax 统计数据，然后是对每块部分统计的两个可忽略的合并。相比之下，PyTorch 急切地调度标准收缩、对实体化 logits 的完整 log-softmax 遍以及负对数似然归约。结果，Nova 在 Ada 6000 上快 1.26 $\times$，在 RTX 3060 上快 1.55 $\times$ 完成该链。

| | 内核 | Ada (ms) | 3060 (ms) | 峰值 (GB) |
|---------|------|---------|----------|-----------|
| **Nova** | 融合 GEMM + 统计 | 7.709 | 27.84 | |
| | 部分合并 | 0.197 | 1.30 | |
| | 总计 | **7.91** | **29.14** | **1.63** |
| **PyTorch eager** | 库 GEMM | 5.830 | 25.29 | |
| | log-softmax | 4.138 | 19.53 | |
| | NLL 归约 | 0.025 | 0.18 | |
| | 总计 | **9.99** | **45.16** | **3.07** |

表 3：融合语言模型头：投影加 softmax 交叉熵，按内核分解。峰值内存仅取决于问题形状，报告一次。

执行分解清楚地表明，该优势并非源于更快的收缩。在 Ada 6000 上，Nova 的融合内核需要 7.71 ms，而高度调优的库内核单独计算投影需要 5.83 ms。因此，内联累积统计会在收缩本身上产生 32% 的惩罚。然而，这种惩罚买来了 4.14 ms log-softmax 遍历的完全移除，它作为独立内核根本不再存在。

跨两个硬件目标的评估说明了该权衡如何受设备架构约束。从 RTX 3060 到 Ada 6000，Nova 消除的内存遍历的持续时间缩小了 4.7 $\times$（从 19.53 ms 降至 4.14 ms）。然而，尾声的额外成本仅缩小了 1.4 $\times$（从 2.55 ms 到 1.88 ms）。因此，收缩上的相对惩罚从 10% 上升到 32%，将净加速优势从 1.55 $\times$ 缩小到 1.26 $\times$。这与底层论点一致：消除内存遍历在内存带宽最稀缺的设备上产生最高红利。

该融合的影响在内存占用中同样可见。Nova 峰值仅为 1.63 GB，相比标准 eager 执行的 3.07 GB。这种差异的发生是因为 eager 执行被迫在相同的 $8192\times 50304$ 范围上同时保持 logits 和 log-softmax 输出。相反，Nova 仅保持反向传播所需的 logits。统计数据本身的大小可忽略不计：仅数十兆字节的每块部分统计，而非第二个完整词汇表张量。

| 模型与训练 | |
|-----------|---|
| 模型大小 | 124M |
| $d_{\mathrm{model}}$ | 768 |
| 层数 | 12 |
| 头数 | 12 |
| 头维度 | 64 |
| FFN 隐藏层 | 3072 |
| 非线性激活 | GELU |
| 权重绑定 | 开启 |
| 上下文长度 | 1024 |
| 词汇表 | 50,257（填充到 50,304）|
| 全局批量 | 524,288 |
| 最大学习率 | $6\times 10^{-4}$ |
| 最小学习率 | $6\times 10^{-5}$ |
| 预热步数 | 715 |
| 训练步数 | 19,073 |
| 梯度累积 | 4 |
| 数据集 | 10B FineWeb-Edu |
| 并行性 | DDP，$8\times$ RTX 6000 Ada |

表 4：GPT-2 124M 模型和训练配置。

图 12：持续训练吞吐量，跨八个 rank 聚合。实心柱是运行平均值，斜线柱是峰值。

图 13：三条执行路径的完整 19,073 步运行的持续训练吞吐量。周期性向下的尖峰是同时进行验证或评估传递的步骤，其成本包括在步骤时间中。

图 14：每个 rank 的稳态设备内存。Nova 的全步融合移除了按算子调度实体化的中间值。

图 15：两个随机种子下三条执行路径的验证损失。左：完整的 19,073 步运行，曲线无法区分。右：扩展尺度上的最后 4,073 步，三种实现在每个种子带内保持在 0.002 以内。实线为种子 1234，虚线为种子 4321；最终损失嵌入。

### 6.2 端到端训练

我们在八个 RTX 6000 Ada GPU 上训练 GPT-2 124M，采用数据并行训练，将 Nova 与 BluTrain 的 eager 执行和 torch.compile 进行比较。所有三条路径使用相同的模型、数据和批量配置，如表 4 所示。吞吐量是跨八个 rank 聚合的持续 tokens/秒；内存是每个 rank 的稳态设备内存。验证损失在两个随机种子下报告。图 12 和 13 给出了吞吐量结果和运行的跟踪，图 14 给出了内存结果，图 15 给出了验证损失曲线。

**1. 吞吐量**。如图 12 所示，Nova 在三条路径中维持最高吞吐量，平均 441K tokens/秒，峰值 472K，在平均情况下比我们自己的 eager 执行优势 8.5%，比 torch.compile 优势 8.8%，在峰值时优势 9.6% 和 10.5%。该数字是在分布式步骤上测量的：由于梯度同步与计算重叠（第 3.2 节），聚合数字不将内核改进与通信调度分开。

**2. 内存**。Nova 实现了最低的稳态内存占用（图 14），展示了与我们 eager 基线相比 14.7% 的减少，与 torch.compile 相比 22.6% 的减少。这种效率直接源于我们的全步图编译方法。通常由按算子调度实体化的中间张量要么通过激进的跨算子融合完全消除（第 4.1 节），要么通过缓冲区别名完全避免，其中输出回收死输入的内存。

**3. 数值对等**。Nova 的融合使收敛保持不变，如图 15 所示。在种子 1234 时，最终验证损失为 Nova 3.0679，eager 3.0675，torch.compile 3.0694；在种子 4321 时，它们为 3.0717、3.0720 和 3.0722。没有实现始终领先：eager 基线在一个种子达到最低最终验证损失，Nova 在另一个，而 torch.compile 在两个种子都有最高损失。Nova 与 eager 的差异在两个种子为 0.0004 和 0.0002，与 torch.compile 的差异为 0.0015 和 0.0005，任何两个实现之间的最大差异为 0.0019。Nova 单独在两个种子之间变化 0.0038。因此，归因于编译器的差异小于初始化引起的运行间变化。扩展面板使排序可见：两个种子分离为不同的带，在每个带内，三种实现交织而非解析为一致的排名。

## 7 讨论与局限性

在本节中，我们分析 Nova 的架构权衡，评估其性能特性的限制以及扩展的开放挑战。

### 7.1 解析式调度中的经验最优性差距

通过用解析式调度取代自动调优，Nova 将调度选择从数小时减少到毫秒，但引入了可测量的最优性差距（第 6.1 节）。Nova 在两个较小的方形形状上落后 cuBLAS 15–21%，在批量 4 的 MLP 投影上落后 Triton 24%，在交叉熵反向传播上实现 Liger 带宽的 68%。两个结构性限制解释了这些差距，第三个限制了重新定向：

- **微架构非线性**。静态模型忽略动态效应，如 L2 队列或指令缓存压力，偶尔产生次优的块选择。
- **未建模的预算项**。不完整的成本模型导致常量回退。融合注意力块目前固定在 $64\times 32$，因为共享内存预算尚未建模驱动程序的每块保留（第 4.2 节）。
- **协同设计开销**。重新定向到新的微架构（例如 Hopper TMA、AMD CDNA）需要手动扩展配置器的解析方程。

### 7.2 图动态性与 JIT 延迟

Nova 通过结构化哈希在静态图上实现零执行开销。然而，高度动态的工作负载（例如自回归生成）会导致持续的哈希未命中。这在 CPU 热路径上触发 JIT 重新编译，引入严重的延迟停顿。支持动态图需要未来集成符号形状表示和形状泛化的执行模板。

### 7.3 生态系统摄入与可移植性边界

Nova 目前仅作为 BluTrain 的 JIT 后端运行。与更广泛的框架（如 PyTorch 或 JAX）集成需要健壮的方言转换器（例如通过 TorchDynamo）并在没有开销的情况下拦截框架特定的内存不变量。此外，Nova 的代码生成与 NVIDIA PTX 紧密耦合；支持 AMD 或 Intel GPU 需要重写低层向量降级和交错遍。

### 7.4 静态通信调度

Nova 通过将 all-reduce 回调（nova_ddp_bucket_ready）静态注入到 JIT 编译的 IR 中来实现网络-计算重叠。然而，在大规模部署中，网络延迟高度随机。由于同步边界是硬编码的，线程块在瞬态网络延迟期间完全停顿，排除了动态运行时调度器启用的乱序执行。

## 8 相关工作

Nova 建立在深度学习编译器的丰富传承之上，但在其端到端训练方法上根本分歧。虽然像 XLA 这样的编译器擅长激进的全图融合，但它们作为形状特化的即时（JIT）编译器运行，每当遇到新的动态张量形状时就触发昂贵的重新编译。Nova 通过将 JIT 编译与结构化哈希运行时配对来缓解这一点，并原生地将数据并行同步（nova_ddp_bucket_ready）直接编织到中间表示中。

虽然 Nova 与 IREE 共享结构传承——为循环平铺和向量化利用相似的 MLIR 抽象——IREE 的生产重点是推理和部署。Nova 相反专注于动态训练，引入原生图追踪和自动微分能力，完全融合前向和反向传播。

此外，Nova 完全自动化硬件映射，而不依赖中间开发者面向 DSL（如 Triton）或昂贵的基于搜索的自动调优（如 TVM 和 Ansor）。虽然开发者面向 DSL 要求用户在 Python 中手动调优块大小——而现代框架编译器如 PyTorch 2.0 试图通过自动生成 Triton 代码来隐藏这种复杂性——它们最终仍然依赖启发式自动调优来发现最优调度。通过进化搜索发现这些调度可能需要数小时，并且必须在形状改变时重新运行。相反，Nova 利用解析式配置器，在毫秒内从算术强度确定性地推导出接近最优的调度，表明当硬件限制被显式建模时，详尽搜索是不必要的。

为了确保这些解析式调度在训练期间接近物理硬件限制，Nova 依赖完全自定义的硬件后端。虽然它与 IREE 共享高层向量化抽象，但 Nova 的低层代码生成——包括逐元素融合、软件流水线异步内存复制、XOR 共享内存交错、精度感知 ldmatrix 路由和线程束级蝶式 shuffle——从头开始在其自己的后端实现，借鉴了高性能 GEMM 库（如 CUTLASS）推广的技术。这个专门构建的后端针对动态训练工作负载的接近峰值张量核心利用率，而不依赖闭源库（如 cuBLAS/cuDNN）或基于搜索的自动调优。

最后，随着 Transformer 架构在深度学习中占据主导地位，生态系统越来越依赖手写的、高度专业化的内核——例如用于因果掩码的 FlashAttention 和用于内存受限 LLM 算子的 Liger Kernel——以规避框架限制。虽然这些库提供峰值性能，但它们创建了阻止更广泛计算图中跨算子融合的不透明边界。Nova 通过将像 online_attention 这样的操作提升为一等编译器原语（第 4.2 节）并解析地管理内存层次结构，证明单个统一编译流水线可以在保留完整端到端图优化的同时实现与这些定制内核的对等。

## 9 结论与未来工作

在本文中，我们提出了 Nova，一个端到端编译器，将完整的训练步（前向和反向）转换为融合的机器码，从计算结构而非预写内核库推导如何运行它。由于它从结构工作，Nova 通过相同的流水线编译熟悉和新颖的操作，无需为任一编写手工调优的内核，也无需在目标硬件改变时重新调优。

此迭代将该流水线扩展到完整的 Transformer 训练。注意力被编译而非调用：分数矩阵在任一方向上都不会实体化，因果性被利用为循环结构而非数据，生成的内核在主导训练的反向传播上比手写 flash-attention 内核更快。跨矩阵乘法、归一化、激活和损失内核，生成的代码在主导语言模型步骤的形状上达到或超过供应商库和手写 Triton，具有可比的数值精度，并且编译的步骤在相同配置下持有比两者低 15 到 25% 的内存占用。相同的步骤无需更改即可扩展到跨八个 GPU 的数据并行训练。

### 未来工作

Nova 为 NVIDIA 硬件编译完整的 Transformer 训练步。由于调度完全从编译时读取的设备参数计算，并且硬件专业化限于最终代码生成阶段，下面的方向在保持解析核心完整的同时拓宽覆盖范围。

**动态形状**。结构化哈希在静态图上提供零稳态开销，但在形状改变时重新编译，这排除了自回归生成。符号形状表示和形状泛化的执行模板将消除该限制，持久工件缓存将消除每个进程的编译成本。

**更广泛的架构支持**。我们计划将 Nova 重新定向到更新的 NVIDIA 代（如 Hopper 和 Blackwell）以及非 NVIDIA 硬件（包括 AMD GPU 和多核 CPU）。扩展覆盖需要新的硬件描述和新的低层向量降级和交错遍，而非新的调度策略。

[^1]: The IREE Authors. "IREE: Intermediate Representation Execution Environment." GitHub repository, [https://github.com/iree-org/iree](https://github.com/iree-org/iree)

[^2]: The OpenXLA Authors. "OpenXLA: A compiler for machine learning." GitHub repository, [https://github.com/openxla/xla](https://github.com/openxla/xla)

[^3]: D. Snider and R. Liang. "Operator Fusion in XLA: Analysis and Evaluation." arXiv:2301.13062, 2023.

[^4]: C. Lattner et al. "MLIR: Scaling Compiler Infrastructure for Domain-Specific Computation." CGO, 2021.

[^5]: J. Ragan-Kelley et al. "Halide: A Language and Compiler for Optimizing Parallelism, Locality, and Recomputation in Image Processing Pipelines." PLDI, 2013.

[^6]: N. Vasilache et al. "Tensor Comprehensions: Framework-Agnostic High-Performance Machine Learning Abstractions." arXiv:1802.04730, 2018.

[^7]: S. Chetlur et al. "cuDNN: Efficient Primitives for Deep Learning." arXiv:1410.0759, 2014.

[^8]: T. Chen et al. "TVM: An Automated End-to-End Optimizing Compiler for Deep Learning." OSDI, 2018. arXiv:1802.04799.

[^9]: A. Paszke et al. "PyTorch: An Imperative Style, High-Performance Deep Learning Library." NeurIPS, 2019.

[^10]: M. Abadi et al. "TensorFlow: A System for Large-Scale Machine Learning." OSDI, 2016.

[^11]: N. Vasilache et al. "Composable and Modular Code Generation in MLIR: A Structured and Retargetable Approach to Tensor Compiler Construction." arXiv:2202.03293, 2022.

[^12]: P. Tillet, H. T. Kung, and D. Cox. "Triton: An Intermediate Language and Compiler for Tiled Neural Network Computations." MAPL, 2019.

[^13]: A. Ivanov et al. "Data Movement Is All You Need: A Case Study on Optimizing Transformers." MLSys, 2021.

[^14]: L. Zheng et al. "Ansor: Generating High-Performance Tensor Programs for Deep Learning." OSDI, 2020.

[^15]: NVIDIA. "cuBLAS Library User Guide." NVIDIA Corporation. [https://docs.nvidia.com/cuda/cublas/](https://docs.nvidia.com/cuda/cublas/)

[^16]: V. Thakkar et al. "CUTLASS: CUDA Templates for Linear Algebra Subroutines." NVIDIA, GitHub repository, [https://github.com/NVIDIA/cutlass](https://github.com/NVIDIA/cutlass)

[^17]: T. Dao et al. "FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness." NeurIPS, 2022.

[^18]: S. Li et al. "PyTorch Distributed: Experiences on Accelerating Data Parallel Training." VLDB, 2020.

[^19]: A. G. Baydin, B. A. Pearlmutter, A. A. Radul, and J. M. Siskind. "Automatic Differentiation in Machine Learning: a Survey." JMLR, 2018.

[^20]: J. Bradbury et al. "JAX: Composable Transformations of Python+NumPy Programs." 2018. [http://github.com/google/jax](http://github.com/google/jax)

[^21]: S. Williams, A. Waterman, and D. Patterson. "Roofline: An Insightful Visual Performance Model for Multicore Architectures." Communications of the ACM, 2009.

[^22]: NVIDIA. "CUDA C++ Programming Guide" (Warp Matrix Functions: mma.sync, ldmatrix). NVIDIA Corporation. [https://docs.nvidia.com/cuda/cuda-c-programming-guide/](https://docs.nvidia.com/cuda/cuda-c-programming-guide/)

[^23]: G. Penedo et al. "The FineWeb Datasets: Decanting the Web for the Finest Text Data at Scale." NeurIPS Datasets and Benchmarks, 2024. arXiv:2406.17557.

[^24]: P.-L. Hsu et al. "Liger Kernel: Efficient Triton Kernels for LLM Training." arXiv:2410.10989, 2024.

[^25]: J. Ansel et al. "PyTorch 2: Faster Machine Learning Through Dynamic Python Bytecode Transformation and Graph Compilation." ASPLOS, 2024.

[^26]: A. Charan et al. "BluTrain: A C++/CUDA Framework for AI Systems." arXiv:2606.24780, 2026.
