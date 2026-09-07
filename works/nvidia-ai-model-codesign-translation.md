---
sourceUrl: "https://developer.nvidia.com/blog/ai-model-co-design-hardware-friendly-llm-design/"
sourceTitle: "AI Model Co-Design: Hardware-Friendly LLM Design"
sourceAuthor: "Elizabeth Goodman"
sourcePublishedAt: "2026-07-10"
title: "AI 模型协同设计：硬件友好的 LLM 设计"
author: "Elizabeth Goodman"
publishedAt: "2026-07-10"
translator: "Claude (Kiro)"
pipelineRunId: "2026-09-07"
pipelineSource: "translate/2026-09-07/works-ready/nvidia-ai-model-codesign-translation.md"
sourceFigureCount: 9
---

# AI 模型协同设计：硬件友好的 LLM 设计

*发布时间：* 2026-07-10  
*作者：* Elizabeth Goodman

## AI 生成摘要

- 硬件友好的模型维度设计需要平衡隐藏维度（H）、中间投影维度（H′）和层数（L），以最大化算术强度并清晰映射到 GPU tile 几何结构。
- 接近方阵的权重矩阵，维度对齐到 128 的倍数——最好是 256 或 512——可避免 tile 量化，并在 Blackwell GPU 上保持张量核心饱和。
- 在相同参数预算下，更宽、更浅的 Transformer 比更深的模型实现更高的算术强度和更低的延迟，同时提升吞吐量和交互性。
- NVFP4 量化在 DeepSeek-R1 等基准测试中的准确性接近 FP8，同时提供 4 比特计算速度，[NVIDIA Model Optimizer](https://github.com/NVIDIA/Model-Optimizer) 支持训练后量化和量化感知训练到 NVFP4。
- 在多个 GPU 上扩展专家并行可提高混合专家模型的全局并发度和聚合内存带宽，TensorRT-LLM 的 Wide-EP 特性解决了全互连通信和负载不平衡问题。
- 规则、可重复的层模式支持平衡的分块流水线并行（Chunked Pipeline Parallelism）阶段用于预填充，而 Helix Parallelism 等混合策略将注意力和 FFN 并行化解耦，以满足低延迟服务目标。

### 后续步骤

- 探索 [NVIDIA Model Optimizer](https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/) 的 NVFP4 量化工作流。
- 查阅 [TensorRT-LLM](https://nvidia.github.io/TensorRT-LLM/) 文档了解专家并行、流水线并行和 Helix 并行配置。

---

AI 性能归结为三个维度：

1. **准确性**：模型推理和产生输出的能力
2. **吞吐量**：数据中心每秒可生成多少个 token
3. **交互性**：模型对用户的响应速度，主要由延迟决定

部署必须平衡这三者：如果响应缓慢，高准确性就被浪费了；如果每个用户的体验都很卡顿，原始吞吐量意义不大。因此，实用系统需要同时优化准确性、吞吐量和交互性。

本文关注吞吐量和交互性，以及模型设计选择如何在不牺牲准确性的情况下塑造这两者（我们会标注出现准确性权衡的地方）。

在准确性固定的情况下，问题变成一个二维的帕累托前沿：改善一个通常会牺牲另一个。目标是将整个前沿向外推，最大化曲线下的面积（见下图 1）。

![折线图显示系统吞吐量（tokens/s）随交互性（tokens/s/user）上升而下降，目标是将权衡曲线向外推。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image1-2-625x519.png)  
*图 1. 系统吞吐量与交互性的帕累托前沿*

我们从 LLM 开始，这是当今最突出的 AI 工作负载。权衡有两个视角：**系统部署者**优先考虑集群吞吐量（tokens/sec），而**用户**重视更低的首 token 延迟和 token 间延迟。token 间延迟的倒数是 tokens/sec/user，值越高意味着响应速度越快。

单个响应的流程如下：提示 → [首 token 延迟] → 首个 token → [token 间延迟] → 下一个 token，依此类推。

这是一份面向希望模型在现代硬件上运行良好的模型开发者的实用指南。核心思想很简单：与硬件对齐的模型不仅运行更快；它们扩展性更好、成本更低，并能获得更广泛的采用。

首先，考虑沿两个轴变化的部署场景（见下图 2）。

![四个饼图显示 LLM 执行时间如何在 GEMM、注意力、通信和其他层之间分配，按上下文长度和延迟导向 vs 吞吐量导向服务而变化。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image3-6.webp)  
*图 2. 不同工作负载场景（横轴）和服务目标（纵轴）下的延迟分解*

工作负载范围从短上下文到长上下文，服务目标从吞吐量导向（最大化 tokens/sec）到延迟导向（最小化响应时间）；许多场景介于两者之间。

每个象限需要不同的优化：长上下文、吞吐量导向的服务将大部分时间花在注意力上，而延迟导向的服务会添加模型并行来缩短注意力和 FFN，但代价是通信和固定开销。短上下文、吞吐量导向的服务在注意力和 FFN 之间更均匀地分配时间，并能从大规模并行（如专家并行）中受益。

阿姆达尔定律适用：优化某部分的收益仅限于它占用的时间。如果注意力占运行时间的 77%，调优前馈层只能带来边际收益；注意力路径才是努力值得的地方。了解你的场景会告诉你应该关注哪里。

本文给出简单的经验法则，帮助任何希望从硬件中获得最大收益而无需成为系统工程师的人尽早做出这些决策。本系列的后续章节将针对硬件感知设计的不同维度，帮助你避免计算瓶颈、在数据中心规模无摩擦部署、将设计与用例匹配，并在实践中扩展。

更智能的设计。更快的部署。更广的扩展。让我们开始吧。

## LLM 中线性层的硬件友好维度设计

Transformer 设计的一个关键选择是其宽深比：模型宽度与层数（\\(L\\)）之间的平衡。在解码器风格的模型中，这些因素主导了计算和内存如何在堆栈中分配。宽度本身由两个维度设定：隐藏维度（\\(H\\)）和 MLP 层中的中间投影维度（\\(H'\\)）。

\\(H\\)、\\(H'\\) 和 \\(L\\) 一起还决定了模型如何清晰地映射到并行策略以及如何跨 GPU 扩展。本文探讨这三个选择如何影响吞吐量、交互性和可扩展性，重点关注线性层。

### 算术强度的作用

在任何硬件上，可实现的性能都受屋顶线模型约束。工作负载的位置取决于其算术强度，定义为每字节内存移动执行的计算操作数。

算术强度低的工作负载受限于内存带宽（内存受限）；算术强度高的则受限于设备的峰值计算吞吐量（计算受限，以 FLOPS 衡量）。当目标是最大吞吐量（每秒 token 数）时，你希望将工作负载驱动到计算受限区域，以充分利用硬件的全部数学能力。

延迟敏感的解码则相反，它在低并发下运行且内存受限，因此减少内存访问时间是降低响应延迟的关键。

![屋顶线图显示性能随算术强度在内存受限区域上升，然后在计算受限峰值处趋平。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image4-3-625x372.jpg)  
*图 3. 屋顶线模型。在岭点以下，工作负载受内存带宽限制；在岭点以上，受设备峰值计算吞吐量限制。工作负载的算术强度（每字节操作数）决定它落在哪个区域*

提高每字节操作数的一个直接方法是增加批大小，但模型形状也很重要。让我们看看 \\(H\\) 和 \\(H'\\) 如何决定 GEMM 是计算受限还是内存受限。在单设备上运行时，\\(H\\) 和 \\(H'\\) 设定了以下形式的 GEMM 形状：

\\(C = AB\\)

按照典型线性代数库的约定，\\(A\\) 是大小为 \\(M \\times K\\) 的矩阵（\\(M\\) 行，\\(K\\) 列），\\(B\\) 是 \\(K \\times N\\)。乘积 \\(C\\) 有 \\(M \\times N\\) 个输出，每个是长度为 \\(K\\) 的点积，需要 \\(M \\times N \\times K\\) 次融合乘加（FMA）。由于每个 FMA（融合乘加）包含 2 次浮点运算（一次乘法、一次加法），计算成本为：

\\(\\text{FLOPs} = 2 \\times M \\times N \\times K\\)

\\(\\text{Read Bytes} = M \\times K \\times \\text{bytes}\_A + N \\times K \\times \\text{bytes}\_B\\)

\\(\\text{Write Bytes} = M \\times N \\times \\text{bytes}\_C\\)

其中 \\(\\text{bytes}\_{A,B,C}\\) 是所用精度设定的每元素字节数。将 \\(A\\) 作为输入，\\(B\\) 作为权重，表 1 下方将 token 数（\\(\\text{Tokens} = \\text{concurrency} \\times \\text{sequence length}\\)）、\\(H\\) 和 \\(H'\\) 映射到每个线性层的 GEMM 的 \\(M\\)、\\(N\\) 和 \\(K\\)。

| **层名称** | **投影（输入 → 输出）** | **GEMM M** | **GEMM N** | **GEMM K** |
|-----------|----------------------|-----------|-----------|-----------|
| Q/K/V 输入线性 | *H* → 3*H* | Tokens | 3*H* | *H* |
| 注意力输出线性 | *H* → *H* | Tokens | *H* | *H* |
| FFN-1（上投影） | *H* → *H*′ | Tokens | *H*′ | *H* |
| FFN-2（下投影） | *H*′ → *H* | Tokens | *H* | *H*′ |

*表 1. Transformer 块中线性层的 GEMM 维度（M, N, K），用 Tokens、H 和 H′ 表示*

考虑一个所有 GEMM 都是"方阵"的情况，\\(\\text{Tokens} = H' = H\\)。单个 GEMM 执行 \\(2H^{3}\\) FLOPS，同时移动约 \\(3H^{2}\\) 个内存元素，因此算术强度随 \\(H\\) 增长。实际后果：当 \\(H\\) 或 \\(H'\\) 较小时，即使 token 维度很大，GPU 花在移动数据上的时间也比做数学运算多。

作为一个具体例子，取 FFN-2，故意设小 \\(H'=512\\) 和 \\(H=8192\\)，在 GB300 上使用 4 比特输入和 8 比特输出。如下表 2 所示，即使在大 token 数（高 GEMM-M）下，该层仍保持内存受限，由数据移动主导；写入成本占主导，因为输出是 FP8 而输入是 FP4，且小的归约维度使 GEMM 保持内存受限。

| M (Tokens) | \\(N\\) | \\(K\\) | 数学（µs） | FP4 读取（µs） | FP8 写入（µs） |
|-----------|--------|--------|----------|-------------|-------------|
| 256 | 8192 | 512 | 0.14 | 0.30 | 0.26 |
| 2048 | 8192 | 512 | 1.15 | 0.37 | 2.10 |
| 16384 | 8192 | 512 | 9.16 | 0.89 | 16.8 |

*表 2. GB300 上 FFN-2（\\(N\\) = 8192，\\(K\\) = 512）的理论单 GEMM 持续时间，假设 15 PFLOPS 峰值 FP4 计算和 8 TB/s 峰值内存带宽。在每个 token 数下，内存时间都超过数学时间，因此该层始终保持内存受限*

下图 4 显示了 GB300 硅片上的情况。使用 NVFP4 GEMM 且 token 维度（GEMM-M）固定在大值 8192，我们扫描归约维度（GEMM-K）（左图）和投影维度（GEMM-N）（右图）。在两种情况下，当被扫描的维度较小时，吞吐量都急剧下降，证实小的 \\(N\\) 或 \\(K\\) 会使硬件利用不足。（\\(N\\) 和 \\(K\\) 对应 \\(H\\) 或 \\(H'\\)，取决于层；见上表 1。）

![两个折线图显示 GB300 上 NVFP4 GEMM 吞吐量随 K（左）和 N（右）维度增长而上升并饱和，当它们较小时急剧下降。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image6-4.webp)  
*图 4（左）。GB300 上 NVFP4 GEMM 吞吐量 vs 归约维度 \\(K\\)（\\(M\\) = 8192，\\(N\\) = 9728 固定）。在 \\(K\\) ≈ 6144 附近饱和；达到持续吞吐量 80% 需要 \\(K\\) > 3072。图 4（右）。GB300 上 NVFP4 GEMM 吞吐量 vs 投影维度 \\(N\\)（\\(M\\) = 8192，\\(K\\) = 8448 固定）。在 \\(N\\) ≈ 6144 附近饱和；达到持续吞吐量 80% 需要 \\(N\\) > 2560*

这对模型设计者来说是一个重要结论：模型维度与批大小对于充分利用计算资源同样重要。

***设计指导原则 1：*** *对于固定参数模型，优先选择接近方阵的权重矩阵，避免投影或归约维度过小。*

但仅有大小还不够。要达到高张量核心利用率，GEMM 的维度还必须清晰映射到底层的 tile 几何结构；对齐不佳会导致 tile 量化，即使算术强度高也会降低吞吐量。

## GPU 如何执行 GEMM

GPU 通过将输出矩阵拆分成 tile 来执行 GEMM，每个 tile 由一个流式多处理器（Streaming Multiprocessor, SM）计算。在最新的 GPU 上，SM 不必单独工作；它们可以在单个更大的 tile 上协作：通过 clusterMMA，两个相邻的 SM 在一个 tile 上联手，协作网格阵列（Cooperative Grid Array, CGA）让一整组 SM 作为一个集群协同工作。

协作提高了数据重用，但也增大了有效 tile，因此维度必须是更大值的倍数才能保持对齐。当维度不是该有效 tile 的倍数时，边缘 tile 只被部分填充但仍启动并运行完整 tile 的计算；未使用（填充）的部分不做有用的工作，浪费周期并降低吞吐量。图 5 说明了这一点：使用 256×128 基础 tile、clusterMMA 和 4×2 CGA，以细粒度步长扫描 GEMM-N 会在 N 是 256（来自 clusterMMA 的 2×128）或 512（来自 CGA 的 2×256）的倍数时产生局部吞吐量最大值。

![锯齿图显示 GB300 上 NVFP4 GEMM 吞吐量在 GEMM-N 是 256 或 512 的倍数时达到峰值，在中间位置下降。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image5-5.webp)  
*图 5. GB300 上交付吞吐量的 tile 量化效应，使用强制使用 256×128 tile 配合 clusterMMA 和 4×2 CGA 在 M×N 输出矩阵上的内核测量*

为避免这种浪费，选择模型维度为 tile 大小的大倍数并与 GPU 缓存行宽度对齐。**128** 的倍数是一个安全、可移植的下限；256（clusterMMA）或 512（CGA）的倍数与更大的协作 tile 对齐，并获得最大吞吐量。

***设计指导原则 2：*** *使模型维度至少是 128 的倍数，以与 GPU tile 大小和缓存行宽度对齐，并优先选择 256 或 512，以匹配由 clusterMMA 和 CGA 形成的更大 tile。*

## 更宽的模型比更深的模型更硬件友好

对于固定的参数预算，更宽的模型通过更大的权重重用和更短的顺序关键路径，提供比更深模型更高的算术强度和更低的延迟。这使得更宽的模型在吞吐量导向和延迟导向的服务目标上都更有优势。

也就是说，宽深比也会影响模型质量：深度有助于表示能力，因此存在一个有用的宽深比范围，而不是"越宽越好"。只要准确性保持，就优先选择宽度，而不是仅为了使模型更宽而剥离层。

***设计指导原则 3：*** *在有选择时，优先选择更少、更大的操作而不是许多更小的操作；这最大化了算术强度并提高了硬件利用率，同时有利于吞吐量和交互性。换句话说，更宽的 Transformer 模型比更深的模型更硬件友好。*

## 量化作为性能杠杆

量化通过同时提高数学吞吐量和减少内存流量，帮助计算受限和内存受限的工作。Blackwell 系统支持 NVFP4 以及其他位宽格式，如 FP8 和 FP16/BF16（见下图 6）。

![GB300 上密集张量核心吞吐量的柱状图：FP16/BF16 约 2.5 PFLOPS，FP8 为 5，FP4 为 15。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image9-625x415.jpg)  
*图 6. 跨数据类型的密集张量核心吞吐量*

NVFP4 专门设计用于平衡模型准确性和速度；它对每 16 个值的微块应用细粒度 FP8 (E4M3) 缩放，外加每张量一个第二级 FP32 缩放。这种分层缩放在保持 4 比特计算速度的同时大幅减少量化误差，使 NVFP4 在广泛的 LLM 工作负载中能够接近更高精度的准确性（见下图 7，DeepSeek-R1）。

![分组柱状图显示 NVFP4 下 DeepSeek-R1 的准确性在七个基准测试中保持在 FP8 基线的约一个点以内。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image8.webp)  
*图 7. NVFP4 下 DeepSeek-R1 的准确性接近 FP8 基线，在大多数基准测试中保持在约一个点以内，并在 SciCode、Math-500 和 AIME 2024 上匹配或超过 FP8*

NVIDIA 提供端到端工具使其实用：[NVIDIA Model Optimizer](https://github.com/NVIDIA/Model-Optimizer) 和 [LLM Compressor](https://github.com/vllm-project/llm-compressor) 支持训练后量化（PTQ）、量化感知训练（QAT）和高级校准，以最小的准确性损失将模型量化到 NVFP4。

因此，大多数矩阵乘法密集型操作（如线性层）可以充分利用 NVFP4 以获得更高吞吐量，同时保持模型保真度。要了解更多关于低位宽训练的信息，请查看 [Pretraining Large Language Models with NVFP4](https://arxiv.org/abs/2509.25149)（NVIDIA Research, 2025）。

***设计指导原则 4：*** *在向网络引入计算密集型操作时，考虑它们在部署时是否可以量化。设计能从低精度执行中受益的层是从现代 GPU 获得最大收益的关键。*

## 大规模专家并行提升吞吐量

在吞吐量导向的服务中，目标很简单：在最少的 GPU 上尽可能快地服务尽可能多的用户。由于大多数最先进的 LLM 现在都是混合专家（MoE）模型，一种高效的方法是专家并行（EP）：对注意力使用数据并行，将 FFN 专家分布在多个 GPU 上。

对注意力使用数据并行（DP）避免了张量并行（TP）的一个关键限制，即组合部分结果所需的昂贵 AllReduce。该开销随并发度增长并拖累吞吐量，使 TP 在这里不太合适。DP 注意力扩展更自然：增加 GPU 直接提高全局并发度，更高的并发度意味着 MoE FFN 中更大的 GEMM-M。

假设均匀的 token 路由：

\\(\\text{GEMM-}M = \\frac{\\text{全局并发度} \\times \\text{top-}k}{\\#\\text{专家数}}\\)

其中全局并发度是每个 GPU 的并发 token 数 × GPU 数量，top-k 是每个 token 激活的专家数（DeepSeek-R1 为 8），#专家数是专家总数（DeepSeek-R1 为 256）。由于 GEMM-M 随并发度增长并随模型稀疏性缩小，推动并发度是稀疏 MoE 模型中高 GEMM 利用率的关键，而由于单 GPU 并发度受 KV 缓存占用限制，跨更多 GPU 扩展 EP 是提升它的主要杠杆。

即使每个专家的有效批次（其 GEMM-M）较小，无论是由于并发度有限还是 token 路由不平衡，扩展 EP 仍然有两个好处：

1. 通过聚合带宽加快执行：将专家分布在更多 GPU 上增加了加载专家权重的有效内存带宽，减少了端到端 FFN 延迟。
2. 减少单 GPU 内存占用：每个 GPU 只存储专家的子集，释放内存以增加单 GPU 的有效并发度并更好地饱和计算。

EP 确实带来两个挑战，全互连通信开销和专家负载不平衡，但 NVIDIA 在 TensorRT-LLM 中的 [Wide-EP](https://developer.nvidia.com/blog/scaling-large-moe-models-with-wide-expert-parallelism-on-nvl72-rack-scale-systems/) 特性解决了这两个问题：

- 高性能全互连内核，可在 Blackwell 多节点 NVLink 系统上扩展 EP，以及
- 自适应负载均衡器，根据实时负载模式重新分配专家流量，以在偏斜的 token 和专家分布下保持稳定。

有关详细信息，请参阅 TensorRT-LLM 关于专家并行扩展的[文档](https://nvidia.github.io/TensorRT-LLM/features/parallel-strategy.html#id3)。对于吞吐量导向的 MoE 部署，关键杠杆是专家并行。

***设计指导原则 5：*** *具有大量专家的复杂稀疏 MoE 模型在使用正确的并行策略部署时仍然可以提供高吞吐量，最显著的是通过扩展专家并行。*

## 面向流水线并行的设计

当你解耦预填充和解码时，流水线并行变得相关，这对于某些模型大小、流量模式和延迟目标可能是一种有效的服务策略，正如我们在 [Beyond the Buzz: A Pragmatic Take on Inference Disaggregation](https://arxiv.org/abs/2506.05508)（NVIDIA Research, 2025）中分析的那样：使用不同的模型分区运行预填充和解码让每个都可以独立优化和扩展，从而提高整体吞吐量。

对于预填充，在保持高吞吐量的同时减少首 token 延迟（FTL），特别是在长上下文上，需要激进的并行化。分块流水线并行（CPP）在这里很适合：它将模型层跨 GPU 拆分，并将输入上下文拆分成流经流水线的块（见下图 8）。

![两阶段流水线的图示，输入 token 块随时间流经各阶段，因此层和块并行处理。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image7.webp)  
*图 8. 分块流水线并行将 token 和层跨 GPU 拆分以进行流水线执行*

这让预填充工作器在严格的 FTL 预算内处理长序列，而无需使用宽张量并行（见下图 9）。

![图表显示随着流水线并行大小从 1 增长到 32，首 token 延迟稳步下降，而 tokens/s/GPU 大致保持不变。](https://developer-blogs.nvidia.com/wp-content/uploads/2026/07/image6-625x451.jpg)  
*图 9. 分块流水线并行在不牺牲吞吐量的情况下降低 FTL。示例：DeepSeek-R1 预填充，256K 输入长度，增加流水线并行大小降低 FTL，而 tokens/s/GPU 大致保持不变*

CPP 只有在流水线各阶段负载平衡时才能发挥作用；不平衡的阶段会引入流水线气泡，使一些 GPU 空闲。保持阶段平衡的一种有效方法是用可均匀分区的可重复层模式构建模型。

***设计指导原则 6：*** *设计具有规则、可重复层模式的模型，这些模式易于拆分成平衡的流水线阶段。这使模型非常适合分块流水线并行，在满足严格的首 token 延迟目标的同时实现更高的吞吐量。*

## 满足延迟导向服务目标的混合并行策略

到目前为止，我们专注于吞吐量；延迟导向的服务遵循不同的约束。更低的延迟需要每个 GPU 的工作量更少（更低的并发度）或更多 GPU。然而，缩小批次最终只会降低注意力延迟：FFN 延迟变为内存受限，因为 GEMM-N 和 GEMM-K 维度在 GEMM-M 缩小时保持较大，使得 \\(N \\times K\\) 矩阵的权重读取成为瓶颈。

在这种低并发场景中，注意力和 FFN 应该独立并行化。FFN 通过 TP、EP 或 TP×EP 在 GPU 上分散权重来加速。TP 有利于具有大专家的粗粒度 MoE 模型，而 EP 更适合细粒度 MoE 模型，因为后者较小的 \\(H'\\) 在 TP 下会产生效率低下的小 GEMM。

相比之下，注意力受益于 TP 和 KV 并行。然而，TP 只能扩展到 KV 头的数量；超过这个数量，KV 缓存必须复制，引入冗余工作。由于现代 MQA/GQA/MLA 模型的 KV 头很少，这很快成为瓶颈。[Helix Parallelism](https://arxiv.org/abs/2507.07120)（NVIDIA Research, 2025）通过在注意力期间沿序列维度分片 KV 缓存，然后在 FFN 中对相同的 GPU 重用 TPxEP 来克服这一点。Helix 在 [TensorRT-LLM 中受支持](https://github.com/NVIDIA/TensorRT-LLM/blob/main/docs/source/blogs/tech_blog/blog22_Helix_Parallelism_Scaling_Multi_Million_Token_Decoding_with_KV_Cache_Sharding.md)。尽管这些混合方案引入了额外的通信，但 Blackwell NVL72 的高带宽 NVLink 架构可以承受大部分通信开销，而其余部分可以与计算重叠。

***设计指导原则 7：*** *设计模型和部署以解耦注意力和 FFN 并行化，以便扩展 GPU 通过战略性地针对主导瓶颈来提高交互性。*

## 后续步骤

在设计下一个模型时，将这些指导原则作为设计检查清单：

- 保持维度接近方阵并对齐到 128（理想情况下为 256）
- 优先选择宽度而非深度
- 设计模型以进行低精度（NVFP4）执行
- 使用规则、可重复的层模式，这些模式能清晰映射到流水线并行

像这样的小选择可以显著提高 GPU 利用率，在相同硬件上提供更快的推理、更高的吞吐量和更好的交互性。

要将它们付诸实践，请探索用于 NVFP4 量化的 [NVIDIA Model Optimizer](https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/) 以及用于专家并行、流水线并行和 [Helix 并行](https://developer.nvidia.com/blog/asking-an-encyclopedia-sized-question-how-to-make-the-world-smarter-with-multi-million-token-real-time-inference/)的 [TensorRT-LLM](https://nvidia.github.io/TensorRT-LLM/)。
