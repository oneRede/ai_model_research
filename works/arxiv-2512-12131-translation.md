---
sourceTitle: "BOOST: BOttleneck-Optimized Scalable Training Framework for Low-Rank Large Language Models"
sourceUrl: "https://arxiv.org/html/2512.12131v2"
sourceRequestedUrl: "https://arxiv.org/html/2512.12131v2"
sourceAdapter: "generic"
sourceCapturedAt: "2026-08-30T06:21:40.200Z"
sourceConversionMethod: "defuddle"
sourceKind: "generic/article"
sourceLanguage: "en"
title: "BOOST: 面向低秩大语言模型的瓶颈优化可扩展训练框架"
authors: "Zhengyang Wang, Ziyue Liu, Ruijie Zhang, Avinash Maurya, Paul Hovland, Bogdan Nicolae, Franck Cappello, Zheng Zhang"
publishedAt: "2025-12-13"
translator: "AI 翻译"
translatedAt: "2026-08-30"
pipelineRunId: "20260830-142048"
pipelineSource: "translate/20260830-142048/works-ready/arxiv-2512-12131-translation.md"
sourceFigureCount: 8
---

# BOOST: 面向低秩大语言模型的瓶颈优化可扩展训练框架

![瓶颈架构示意图](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/BottleneckArchitecture.png)

**图 1**：(左图) 瓶颈架构中的线性层；(中图) 不同张量并行策略下解码器块的运行时分解；(右图) 我们的 BOOST 框架概览。

## 摘要

Transformer 模型预训练的规模受到不断增长的计算和通信成本的制约。低秩瓶颈架构（Low-rank Bottleneck Architecture）提供了一个有前景的解决方案，可以在对精度影响最小的情况下显著减少训练时间和内存占用。尽管在算法层面具有高效性，瓶颈架构在标准张量并行（Tensor Parallelism）下的扩展性却很差。简单地应用为全秩（full-rank）方法设计的 3D 并行会导致过多的通信和较低的 GPU 利用率。为了解决这一限制，我们提出了 BOOST，一个专为大规模低秩瓶颈架构量身定制的高效训练框架。BOOST 引入了一种新颖的瓶颈感知张量并行（Bottleneck-aware Tensor Parallelism, BTP），并结合了在线 RMSNorm（Online-RMSNorm）、线性层分组（Linear Layer Grouping）和低秩激活检查点（Low-rank Activation Checkpointing）等优化，以实现端到端的训练加速。在不同低秩瓶颈架构上的评估表明，BOOST 相比全秩模型基线实现了 1.46–1.91 $\times$ 的加速比，相比朴素集成 3D 并行的低秩模型实现了 1.87–2.27 $\times$ 的加速比，同时提升了 GPU 利用率并减少了通信开销。代码可在[此处](https://github.com/Arcana-2236/BOOST)获取。

## 1 引言

大语言模型（Large Language Models, LLMs）持续演进，并日益成为广泛工业和科学应用不可或缺的一部分。更广泛地说，结合多模态数据、使用领域特定信息并集成到复杂 AI 工作流中的现代基于 Transformer 的基础模型（Foundation Models）正在突破科学发现的极限。这些模型随着规模增长和摄入更多训练数据而变得更加有用 [^18] [^11]。不幸的是，这种前所未有的规模增长也带来了一个重大挑战：预训练这些模型的成本极其高昂。例如，GPT-3（175B）在大约 300B 个 token 上进行了训练 [^3]；BLOOM-176B 需要 1.08M A100 GPU 小时 [^30]；Meta 的 LLaMA-3.1-405B 模型在 15T 个 token 上训练，耗费了 30.84M H100 GPU 小时 [^7]。随着这一趋势持续，开发这样一个最先进的基础模型需要数亿美元。例如，开发 Grok-4 的成本估计约为 $500M [^40]。这些现实促使学术界和工业界积极开发针对基础模型的高效训练技术。

##### 动机：

在可扩展性需求的驱动下，主要的最先进进展同时针对系统层面和算法层面的考虑。从系统层面来看，一个关键挑战是如何在多个 GPU 上分配计算和数据，以便并行化计算并聚合 GPU 内存（及其他内存层级），同时减少协调成本和通信开销。在这方面，诸如 3D 并行（数据并行、张量/序列并行和流水线并行的组合）[^45] [^21] [^13] [^32] [^35] 等技术在现代训练框架（如 DeepSpeed [^38]、Nanotron [^47] 和 TorchTitan [^26]）中不可或缺。降低通信成本和协调开销通常通过使用高性能通信库（例如 NCCL 和 MPI [^48] [^9]）以及在后台隐藏消息处理和 GPU-主机内存移动成本的异步 I/O 技术来实现。从算法层面来看，许多研究尝试从不同方向提高模型效率，包括改进的注意力机制 [^49] [^43] [^2] [^55]、在降低精度下保持准确性的基于量化的方法 [^31] [^34] [^5] [^1] [^52]，以及基于稀疏性的方法，如专家混合（Mixture-of-Experts, MoE）[^14] [^16]。

在这些算法方法中，低秩方法专门用于平衡准确性、性能与资源利用，这些方法要么将梯度/激活值投影到低维空间 [^59] [^61] [^41] [^4]，要么将部分/全部权重以低秩矩阵/张量格式分解 [^25] [^29] [^10] [^54] [^28] [^56] [^57] [^20] [^24]。得益于统一的瓶颈架构（图 1 左），诸如 CoLA [^28]、LORO [^56] 和 LaX [^57] 等示例可以同时减少参数数量、内存、计算量和运行时，同时保持与全秩架构相当的准确性。遗憾的是，这些努力中的很大一部分仅在小规模上进行了探索（例如，低于 7B 参数），在这种情况下，全秩模型和相应的低秩模型都可以放入单个 GPU 的内存中。如果不与系统层面方法协同设计，低秩方法的可扩展性潜力仍然有限。具体而言，一个困难的挑战是如何为低秩方法实现高效的张量并行，与数据并行和流水线并行不同，张量并行具有紧密耦合的模式，存在全对全（all-to-all）依赖关系。本文旨在解决这一挑战。

现有技术的局限性：我们不能简单地将最初为全秩方法设计的朴素张量并行技术应用于低秩方法。如图 1（中）所示，在同一计算节点上四个 GPU 上的全秩训练迭代（详见 § 5.1）的通信开销不到 20%，而等效的低秩方法则经历了通信开销的爆炸式增长。这是因为瓶颈架构基于更小但更深的结构，这些结构包含更多同步点，从而增加了通信延迟和通信量。此外，由于朴素张量并行将权重矩阵切分到各个设备上后形状低效，GPU 利用率也不理想，导致低秩计算加速不足，侵蚀了算法效率。这些限制共同制约了理论算法可扩展性的潜力。

贡献：为了弥补这一差距，我们设计并实现了可扩展的张量并行训练策略，用于低秩（瓶颈）基础模型的高效预训练。我们利用了这样的思想：同步点可以被避免，或者在瓶颈架构较窄的地方策略性地放置，以减少通信开销。我们通过沿着大维度切分来提升计算，从而保持健康的 GEMM（通用矩阵乘法）归约尺寸，进而提高 GPU 利用率。我们总结关键贡献如下：

- 我们对 3D 并行中的瓶颈架构进行了理论分析，量化了分布式训练中的算术强度（Arithmetic Intensity）和通信量（Communication Volume），揭示了朴素设计的扩展挑战以及我们方法的优势。
- 我们提出了一种新颖的张量并行策略，即瓶颈感知张量并行（Bottleneck-aware Tensor Parallelism, BTP），它优化了低秩权重矩阵的切分，以促进低秩激活值上的高效通信。BTP 还显著提高了 GEMM 核函数的计算强度，从而提升了 GPU 利用率。
- 我们实现了 BOOST，一个高性能分布式训练框架，通过多种方式利用 BTP：在线 RMSNorm（Online-RMSNorm）促进切分安全的全局归一化并减少延迟，层分组（Layer Grouping）提高计算强度并降低集合操作的数量，低秩激活检查点（Low-rank Activation Checkpointing）减少重计算成本并消除额外的集合通信。
- 我们展示了相比全秩基线 1.46–1.91 $\times$ 的加速比，以及相比朴素张量并行实现的瓶颈架构 1.87–2.27 $\times$ 的加速比。消融实验进一步证实了在计算和通信两个维度上的效率提升。

## 2 相关工作

低秩方法在文献中从不同角度得到了广泛探索，我们在下文中讨论其中最相关的部分。

低秩矩阵分解。经典的低秩训练方案 [^19] [^17] 用 $\widehat{\mathbf{W}}\approx\mathbf{BA}$ 替换权重矩阵 $\mathbf{W}\in\mathbb{R}^{d_{\text{out}}\times d_{\text{in}}}$，其中 $\mathbf{A}\in\mathbb{R}^{r\times d_{\text{in}}}$，$\mathbf{B}\in\mathbb{R}^{d_{\text{out}}\times r}$，$r\ll\min(d_{\text{out}},d_{\text{in}})$ 决定了秩（rank）以及压缩比。然而，在预训练设置中朴素地应用这种低秩矩阵分解通常会损害模型精度。最近的工作提出了各种修改以提高模型容量。例如，ReLoRA [^25] 采用了 LoRA [^12] 适配器，并不断合并和重新初始化低秩因子。SLTrain [^10] 将非结构化稀疏矩阵与低秩因子结合来近似 $\mathbf{W}$。LORO [^56] 保留了经典的低秩公式，但直接在黎曼流形上执行一些优化步骤。

通过自动编码器实现低秩激活。观察到每一层的激活函数保持在低秩空间中，CoLA [^28] 提出用自动编码器层 $\mathbf{B}\sigma(\mathbf{Ax})$ 替换 MLP 层 $\sigma(\mathbf{Wx})$ 和线性投影层 $\mathbf{Wx}$。该方法在预训练 BERT 和 LLaMA 时实现了困惑度、模型大小、内存成本和运行时的同时降低。最近，LOST [^24] 进一步修改了 CoLA，类似于 SLTrain 中的方法，加入了非结构化稀疏矩阵 $\mathbf{S}$，表示为 $\alpha\mathbf{B}\sigma(\mathbf{Ax})+(1-\alpha)\mathbf{Sx}$。

通过残差连接增强的低秩模型。另一个有前景的方向是通过一些插入式残差块来提升现有低秩架构的精度。LaX [^57] 提出融合跨层低秩特征来提升模型容量而不增加其物理秩，即 $\mathbf{B}_{i}(\mathbf{A}_{i}\mathbf{x}_{i}+\mathbf{A}_{i-1}\mathbf{x}_{i-1})$。该方法可以在可忽略的参数和计算开销下提高低秩矩阵/张量压缩模型以及 CoLA 的精度。CR-Net [^20] 从不同角度提出了类似的方法：相邻层之间激活值的差异表现出低秩特性，因此 $\mathbf{B}_{i}\mathbf{A}_{i}\mathbf{x}_{i}+\mathbf{B}_{i-1}\mathbf{A}_{i-1}\mathbf{x}_{i-1}$，但第一层例外，它是全秩的。

此外，预训练 LLMs 还需要复杂的大规模系统层面优化。大规模训练主要采用两种互补的范式：

使用模型/优化器状态切分消除冗余。诸如 ZeRO [^36]、ZeRO-Offload [^39]、ZeRO-Infinity [^37] 和 PyTorch FSDP [^60] 等方法在设备之间切分优化器状态、梯度和参数，以减少内存占用并支持训练更大的模型。代表性实现包括 DeepSpeed ZeRO [^38] 和 FairScale 的切分优化器 [^8]。这些技术与我们的工作是互补的。

![Megatron-LM 风格的张量并行](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/Megatron-TP1.png)

**图 2**：Megatron-LM 风格的张量并行。这里，f 在前向传播中是恒等操作，在反向传播中是全归约；而 g 在前向传播中是全归约，在反向传播中是恒等操作。

3D 并行。诸如 Megatron-LM 和 Megatron-DeepSpeed 等框架结合了数据并行（Data Parallelism, DP）、张量并行（Tensor Parallelism, TP）和流水线并行（Pipeline Parallelism, PP），以在设备之间分配内存和计算，用于数十亿参数的预训练 [^45] [^33]。DP 通过在 GPU 之间复制模型、并行处理不同的小批次（mini-batches），并在优化器步骤之前通过每次迭代一次*梯度全归约（gradient all-reduce）*进行同步来加速训练。PP 将层垂直切分为多个阶段，使微批次（micro-batches）像流水线一样流经，在阶段边界处传递激活值/梯度。效率取决于诸如 GPipe/PipeDream [^13] [^32] 等调度策略，以及最小化预热/排空气泡（warm-up/drain bubbles）。TP 水平切分模型，在 GPU 之间切分各个权重矩阵和相应的激活值。每个设备计算部分结果，随后通过紧密耦合的集合通信（collective communication）进行组合。TP 建立在矩阵/激活切分的基础上（例如，Mesh-TensorFlow、GShard、GSPMD）[^42] [^23] [^53]。Megatron-LM 采用标准的*列-行（column–row）*模式：每个 TP *分块（chunk）*（两个线性层加上中间操作，如 SDPA/SwiGLU）每次传递发出一次集合通信。在这里，$f$ 在前向传播中是恒等操作，在反向传播中是全归约（all-reduce），而 $g$ 在前向传播中是全归约，在反向传播中是恒等操作（图 2）[^45]。

混合 MoE 系统中的张量并行。专家混合（Mixture-of-Experts, MoE）已成为现代 LLM 扩展的主要趋势。尽管专家并行（Expert Parallelism, EP）是 MoE 系统中常见的扩展策略，但它引入了大量 token 级全交换（all-to-all）通信，并可能遭受严重的负载不平衡。相比之下，张量并行（TP）依赖于更规则的集合通信，通常在节点内进行。此外，当专家变得足够大时，EP 可能是对 TP 的补充而非替代，混合 EP+TP 配置仍然可能是必要的 [^46] [^15] [^27]。因此，TP 在现代大模型训练中仍然很重要，包括混合密集-MoE 系统：大型密集/共享组件仍然依赖 TP，足够大的专家除了 EP 之外也可能需要 TP。

用于低秩适配器的张量并行。先前关于低秩方法的工作更多关注微调而非预训练。S-LoRA [^44] 为低秩适配器场景提出了一种张量并行策略，其中 LoRA 适配器附加到冻结的密集主干网络。虽然适配器分支也引入了具有窄中间激活值的更深层，但其输出必须合并回冻结的全秩分支，因此通信和切分设计自然与密集主干网络耦合。相比之下，我们的工作专注于预训练纯低秩或瓶颈主干网络架构，不存在冻结的全秩分支。

据我们所知，我们是第一个解决在预训练中为低秩方法优化张量并行问题的工作。在本研究中，我们专注于密集低秩瓶颈架构，这是当前低秩预训练方法考虑的主要设置，并为统一的瓶颈架构（如 CoLA、LORO 和 LaX）设计了一个通用框架。在实践中，这类方法通常在精度影响最小的情况下提供最大的训练加速和内存节省。此外，尽管超出本研究范围，我们的框架与流水线并行和数据并行以及其他技术（如冗余消除）是互补的；我们在第 6 节讨论了对 MoE 等架构的更广泛适用性。

## 3 预备知识

如图 1（中）所示，朴素地扩展瓶颈架构会表现出*通信*和*计算*两方面的低效性。我们用两个互补的指标量化系统效率：

- 通信量（Communication Volume）$V_{\text{comm}}$：集合通信移动的字节数，较低的 $V_{\text{comm}}$ 表示减少的同步开销和更好的跨设备可扩展性；
- 算术强度（Arithmetic Intensity, A.I.）：核函数移动的每字节数据的浮点运算数（FLOPs），是执行接近计算受限（compute-bound）程度的代理指标。较高的 A.I. 表示能够使 GPU 计算单元饱和的计算受限操作，而较低的 A.I. 表示受内存带宽限制的内存受限（memory-bound）核函数。对于矩阵乘法 $\mathbf{C}=\mathbf{A}\times\mathbf{B}$，其中 $\mathbf{A}\in\mathbb{R}^{M\times K}$，$\mathbf{B}\in\mathbb{R}^{K\times N}$，$\mathbf{C}\in\mathbb{R}^{M\times N}$，总浮点运算数为 $2MNK$。假设理想的内存重用，总内存流量包括读取 $\mathbf{A}$ 和 $\mathbf{B}$ 以及写入 $\mathbf{C}$，得出：
	$$
	\text{A.I.}=\frac{2MNK}{(MK+KN+MN)\cdot\text{bytes\_per\_element}}.
	$$

瓶颈架构中的 DP 和 PP。表 1 总结了不同并行策略下的通信量。低秩瓶颈架构由于参数大小较小和低秩激活值，*本质上*有利于 DP 和 PP。因为分解的权重产生较小的梯度，瓶颈模型减少了梯度全归约流量。在 $r=\tfrac{d}{4}$ 的 LLaMA 中，这对应于通信量减少约 $2.5\times$。对于流水线并行，分解层降低了每阶段的 FLOPs，从而缩短了每个微批次的计算时间并减小了流水线气泡；较小的内存占用也允许更大的微批次，提高了算术强度和硬件利用率。

Table 1: Per-iteration communication volume ($V_{\text{comm}}$) under different parallelism strategies for full-rank and bottleneck architecture in LLaMA-like models.

<table><tbody><tr><td>Strategy</td><td>Full-Rank</td><td colspan="2">Low-Rank</td></tr><tr><td></td><td></td><td>Vanilla</td><td>BOOST</td></tr><tr><td>Data Parallelism</td><td><math><semantics><mrow><mi>O</mi> <mo>⁡</mo> <mrow><mo>(</mo><mrow><mi>d</mi> <mo>⁡</mo> <mrow><mo>(</mo><mrow><mi>d</mi> <mo>+</mo> <msub><mi>d</mi> <mrow><mi>f</mi> <mo></mo><mi>f</mi></mrow></msub></mrow><mo>)</mo></mrow></mrow><mo>)</mo></mrow></mrow> <annotation>O(d(d+d_{ff}))</annotation></semantics></math></td><td colspan="2"><math><semantics><mrow><mi>O</mi> <mo>⁡</mo> <mrow><mo>(</mo><mrow><mi>r</mi> <mo>⁡</mo> <mrow><mo>(</mo><mrow><mi>d</mi> <mo>+</mo> <msub><mi>d</mi> <mrow><mi>f</mi> <mo></mo><mi>f</mi></mrow></msub></mrow><mo>)</mo></mrow></mrow><mo>)</mo></mrow></mrow> <annotation>O(r(d+d_{ff}))</annotation></semantics></math></td></tr><tr><td>Pipeline Parallelism</td><td><math><semantics><mrow><mi>O</mi> <mo>⁡</mo> <mrow><mo>(</mo><mi>d</mi><mo>)</mo></mrow></mrow> <annotation>O(d)</annotation></semantics></math></td><td colspan="2"><math><semantics><mrow><mi>O</mi> <mo>⁡</mo> <mrow><mo>(</mo><mi>d</mi><mo>)</mo></mrow></mrow> <annotation>O(d)</annotation></semantics></math></td></tr><tr><td>Tensor Parallelism</td><td><math><semantics><mrow><mi>O</mi> <mo>⁡</mo> <mrow><mo>(</mo><mi>d</mi><mo>)</mo></mrow></mrow> <annotation>O(d)</annotation></semantics></math></td><td><math><semantics><mrow><mi>O</mi> <mo>⁡</mo> <mrow><mo>(</mo><mrow><mi>d</mi> <mo>+</mo> <msub><mi>d</mi> <mrow><mi>f</mi> <mo></mo><mi>f</mi></mrow></msub></mrow><mo>)</mo></mrow></mrow> <annotation>O(d+d_{ff})</annotation></semantics></math></td><td><math><semantics><mrow><mi>O</mi> <mo>⁡</mo> <mrow><mo>(</mo><mi>r</mi><mo>)</mo></mrow></mrow> <annotation>O(r)</annotation></semantics></math></td></tr></tbody></table>

瓶颈架构中的 TP。与在 DP 和 PP 中基本与模型无关不同，TP 直接与模型结构交互：它以架构感知的方式切分激活值和参数，以平衡计算强度和通信。在下一节中，我们将分析为什么朴素的低秩 TP 会降低效率，并激发我们的瓶颈感知 TP 设计。

## 4 BOOST: 瓶颈优化可扩展训练

在本节中，我们介绍 BOOST 框架，并详细说明它如何解决 3D 并行下低秩（瓶颈）LLM 训练的可扩展性问题。

![瓶颈架构的模块化张量并行设计](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/btp_main_edited.png)

**图 3**：瓶颈架构的模块化张量并行设计。上图：朴素 TP 为每个 TP 分块使用独立的 f 和 g 通信边界。下图：将 TP 分块边界移至低秩瓶颈后，同一个低维边界作为共享的 f/g 点。

### 4.1 瓶颈感知张量并行

对于瓶颈层，张量并行并非易事。用连续的 $d{\times}r$ 和 $r{\times}d$ 投影（$r\!\ll\!d$）替换单个 $d{\times}d$ 投影会使每个块的线性阶段*翻倍*，并提出两个设计问题：(i) *在更深的块中何处放置 TP 分块？* 由于每个 TP 分块产生一次集合通信，增加阶段会增加每个块的集合通信次数。(ii) *给定低秩结构如何高效切分？* 传统 TP 减少每个 rank 的隐藏宽度，但瓶颈分解已经缩小了有效维度，因此低效的切分可能因算术强度较低而损害硬件利用率。

朴素的低秩张量并行。一个直接的基线遵循 Megatron-LM 模式：将每对低秩层（$d{\times}r$ 然后 $r{\times}d$）视为一个 TP 分块：下投影（down-projection）使用列并行（column-parallel），上投影（up-projection）使用行并行（row-parallel）。我们将此称为*朴素 TP*（图 3 顶部）。然而，这种朴素设计引入了通信和计算两方面的低效性。

在*通信*方面，全秩 Megatron 风格解码器块发出两次激活大小的集合通信，负载为 $[b,s,d]$，即 $V_{\text{comm}}^{\text{full}}=2bsd$（一次在注意力中，一次在 MLP 中）。相比之下，朴素 TP 在*每个*线性层触发一次集合通信：注意力块中 $4\,bsd$，MLP 中 $bsd+2\,bs\,d_{ff}$，总共

$$
V_{\text{comm}}^{\text{vanilla}}\;=\;(5\,bsd+2\,bs\,d_{ff})\;=\;\Big(\tfrac{5+2(d_{ff}/d)}{2}\Big)\times V_{\text{comm}}^{\text{full}}.
$$

因此，当 $d_{ff}{\approx}2.5d$ 时，每块通信量增长 $\mathbf{5\times}$，当 $d_{ff}{\approx}4d$ 时增长高达 $\mathbf{6.5\times}$。这解释了朴素扩展瓶颈模型的分解中观察到的大量通信时间。

在计算方面，瓶颈架构已经减少了有效隐藏维度，而朴素 TP 进一步沿低秩 $r$ 切分，缩小了 GEMM 归约维度。这导致核函数移动大量数据但执行很少的计算，降低了算术强度并将执行推入内存受限区域。尽管朴素低秩 TP 减少了 FLOPs，但由于数据移动不成比例，其 A.I. 仍然非常低；例如，在 LLaMA-7B MLP 块中，它仅达到全秩 TP 的 $0.2\times$ A.I.，导致 GPU 利用率低下。这也解释了为什么在规模化时，计算时间的减少小于单 GPU 设置中的减少。

此外，上投影会具体化一个完整的、未切分的激活值，即使每个 TP rank 仅消耗其本地切片，导致冗余分配和不必要的数据移动。

瓶颈感知张量并行（BTP）。为了解决朴素 TP 的低效性，我们提出了一种瓶颈感知切分策略，该策略利用每对瓶颈层的低秩 $r$ 维输出来发出轻量级集合通信。具体而言，此切分策略将 TP 分块边界恰好移动一个单独的瓶颈层。瓶颈感知 TP 分块从*上投影*层（$r\times d$）作为*列*并行开始，*下一个* *下投影*层（$d\times r$）为*行*并行，而中间的操作在切分的激活值上执行。通过沿大维度切分并在低维度处通信，BTP 提高了通信效率和计算效率。

实际上，BTP 通过减少工作负载来提高通信效率。在 BTP 分块中，集合通信操作在大小为 $[b,s,r]$ 的*低秩*激活值上进行，而不是 $[b,s,d]$。每个解码器块的总负载为

$$
V_{\text{comm}}^{\text{BTP}}\;=\;7\,bsr\;=\;\Big(\tfrac{7r}{2d}\Big)\times V_{\text{comm}}^{\text{full}}.
$$

因此，BTP 相比朴素低秩 TP 减少了超过 $5.7\times$ 的通信量（当 $r=\frac{d}{4}$ 时），相比全秩 TP 基线减少了 $1.14\times$，在实践中大幅降低了通信时间。

从计算方面来看，BTP 沿隐藏维度而非低秩维度 $r$ 切分，产生具有更大 GEMM 归约维度的核函数，因此算术强度更高。尽管 BTP 和朴素 TP 执行相同的 FLOPs，但 BTP 移动更少的数据，产生更高的算术强度。例如，在 LLaMA-7B MLP 块中，BTP 实现了朴素 TP 的 $2.5\times$ A.I.，转化为显著更好的硬件利用率。

### 4.2 在线 RMSNorm

切分安全 vs. 切分不安全操作符。在张量并行中，我们假设 TP 分块内部没有额外的集合通信：每个分块末尾发出一次全归约。在此假设下，分块内任何可以在切分激活值上正确执行的操作都是切分安全（sharded-safe）的，例如逐元素函数（激活函数、dropout）以及当头数可被 TP 度数整除时的注意力头。相反，需要跨切片数据的操作是切分不安全（sharded-unsafe）的；一个典型例子是归一化，它依赖于全局均值和方差计算，因此在没有额外同步的情况下无法放置在 TP 分块内部。

一个简单的设计原则是避免在分块内部进行切分不安全操作。然而，使用 BTP 时，RMSNorm \[公式 (4)\] 自然地落在 TP 分块的中间，因此我们必须显式处理它。因此，我们引入并比较两种变体：同步 RMSNorm（Sync RMSNorm，显式原地统计量同步）和在线 RMSNorm（Online RMSNorm，融合统计量交换与恢复）。

$$
\displaystyle\text{RMSNorm}(\mathbf{X})
$$

$$
\displaystyle=\frac{\mathbf{X}\cdot\boldsymbol{\gamma}}{\text{RMS}(\mathbf{X})},
$$
$$
\displaystyle\text{with}\quad\text{RMS}(\mathbf{X})
$$

$$
\displaystyle=\sqrt{\frac{1}{d}\sum_{j=1}^{d}\mathbf{X}_{:,j}^{2}+\epsilon}.\normalsize
$$

同步 RMSNorm。一个直接的方法是计算每个 rank 的本地统计量 $\text{RMS}(\mathbf{X}_{i})$，并在归一化之前使用集合通信聚合全局统计量。尽管负载很小（统计量交换为 $[b,s,1]$），但许多这样的调用会产生不可忽视的启动开销，受延迟主导并实现较差的有效带宽，导致额外的通信时间。

在线 RMSNorm。为了消除独立的小负载集合通信，我们使用本地统计量计算归一化，并将统计量交换融合到下一个 GEMM 之后的 TP 集合通信中。这反映了 FlashAttention [^6] 中在线 softmax 的洞察：推迟全局归一化并在之后恢复精确结果。实际上，先前切分不安全的 RMSNorm 变成了切分安全的在线 RMSNorm。

Algorithm 1 Online RMSNorm

Input: $d_{\text{local}}=d/\text{TP\_size}$; sharded activation $X_{i}\in\mathbb{R}^{s\times b\times d_{\text{local}}}$ on TP rank $i$; row-split weight $W_{i}\in\mathbb{R}^{d_{\text{local}}\times r}$; scaling factor $\gamma_{i}$; numerical constant $\epsilon$
Output: Final output $Y\in\mathbb{R}^{s\times b\times r}$

  $S_{\text{local}}\leftarrow\sum_{j=1}^{d_{\text{local}}}X_{i}[:,:,j]^{2}$   $rms_{\text{local}}\leftarrow\sqrt{\frac{1}{d_{\text{local}}}S_{\text{local}}+\epsilon}$   $X_{i}\leftarrow\frac{X_{i}}{rms_{\text{local}}}\times\gamma_{i}$   $H_{i}\leftarrow X_{i}\cdot W_{i}$   $H_{i}\leftarrow H_{i}\cdot rms_{\text{local}}$   $[H_{\text{global}},S_{global}]\leftarrow\text{AllReduce}([H_{i},S_{local}])$   $rms_{\text{global}}\leftarrow\sqrt{\frac{1}{d}S_{\text{global}}+\epsilon}$   $Y\leftarrow H_{\text{global}}\cdot\frac{1}{rms_{\text{global}}}$

 return $Y$

在线 RMSNorm 操作符包含三个主要步骤（算法 1）：步骤 1：本地归一化计算。在切分激活值上计算并记录局部平方和（第 1 行），并计算本地 RMSNorm（第 2 和 3 行）。步骤 2：行切分 GEMM 与融合全归约。应用以下行并行 GEMM（第 4 行），重新缩放 rank 相关的校正因子（第 5 行），然后将 GEMM 输出和本地统计量一起进行全归约（第 6 行）。步骤 3：恢复。使用全局平方和计算正确的全局 rms（第 7 行）。并通过全局 rms 将归约后的 GEMM 输出缩放回来（第 8 行）。

在线 RMSNorm 保持数学等价性：尽管 GEMM 使用本地归一化的输入执行，但输出可以通过从本地到全局统计量的比率得出的每行校正因子进行重新缩放，使结果等价于标准 RMSNorm。具体而言，我们可以在公式 (5) 中展示：

$$
\sum_{i}(\frac{\mathbf{W_{i}}\mathbf{X_{i}}}{\text{RMS}(\mathbf{X})})=(\sum_{i}\frac{\mathbf{W_{i}}\mathbf{X_{i}}}{\text{RMS}(\mathbf{X_{i}})}\cdot\text{RMS}(\mathbf{X_{i}}))\cdot\frac{1}{\text{RMS}(\mathbf{X})}
$$

此外，在线 RMSNorm 有助于在实践中保持数值稳定性。通过在切分激活值上局部计算中间归一化统计量，它减少了可能导致溢出或下溢的极值的可能性。在线 RMSNorm 可以在核函数和训练级别紧密匹配 $TP=1$ 基线。如表 2 所示，对于 $TP=4$，在线 RMSNorm 后接行切分线性层与 $TP=1$ 基线 RMSNorm + 线性输出在 fp32 和 bf16 中仅产生很小的数值差异，在可接受的精度容差内。图 4 进一步显示，带有在线 RMSNorm 的 BTP 保持了基线训练行为。

Table 2: Kernel-level comparison between Online RMSNorm + row-split linear (TP=4) and the TP=1 baseline RMSNorm + linear output. We report the average maximum and mean absolute differences.

| Precision | Avg. Max Abs. Diff. | Avg. Mean Abs. Diff. |
| --- | --- | --- |
| FP32 | $7\times 10^{-7}$ | $6\times 10^{-8}$ |
| BF16 | $3.125\times 10^{-2}$ | $2.2\times 10^{-3}$ |

![训练损失曲线对比](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/Online_RMSNorm_Training_curve.png)

**图 4**：微型 LLaMA 模型的训练损失曲线，对比使用在线 RMSNorm 的 BTP 与 TP=1 基线。两条曲线紧密匹配，表明校正后的在线 RMSNorm 保持了稳定的训练行为。

从性能角度来看，本地归一化通过较小的维度减少了每个 rank 的工作量，将统计量交换与 GEMM 全归约融合消除了单独的核函数启动，并通过将其聚合到更大的消息中提高了有效带宽。恢复是一个廉价的每行缩放。经验上，恢复计算开销相对于同步 RMSNorm 中延迟主导的统计量集合通信来说很小，使得计算-通信权衡有利。

在实践中，这两种变体提供了不同的权衡。同步 RMSNorm 是精确且保守的选项：它在应用 RMSNorm 之前显式同步标量归一化统计量，因此作为一个简单的始终可用的备选方案。在线 RMSNorm 使用重新排序的计算来推迟同步，并在随后的 TP 集合通信之后恢复相同的全局归一化因子，使其在最小化独立的小负载通信很重要时成为更快的选项。
### 4.3 线性层分组

尽管 BTP 优于朴素张量并行，但其额外的同步点和小规模 GEMM 仍会降低效率。为了将 BTP 的理论收益转化为一致的逐层加速，我们应用线性层分组优化。

在全秩模型中，我们将并行线性层组合为单个融合操作（例如，注意力中的 QKV；MLP 中的 gate+up），以减少内核启动并增大 GEMM 规模。然而，对于瓶颈层，分组更具挑战性，因为分支输入不同：下投影共享 $\mathbf{X}$ 并可以通过拼接权重进行分组，而上投影使用不同的输入（$\mathbf{X}_{1},\mathbf{X}_{2},\mathbf{X}_{3}$），因此我们在一个融合内核中对（输入，权重）对使用批量 GEMM。

在 BTP 下，分组带来更大的收益。在计算路径上，它减少了内核数量并消除了 $X$ 的冗余读取，降低了总数据移动量，提高了算术强度（A.I.）和硬件利用率。在通信路径上，它降低了集合通信的数量，并通过增加每次调用的负载来提高有效带宽，共同产生端到端效率的显著提升。

![BTP 下的低秩高效激活检查点](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/btp_with_gcp_opt.png)

**图 5**：BTP 下的低秩高效激活检查点

### 4.4 无通信低秩激活检查点

随着模型规模扩大，我们使用流水线并行跨节点扩展。然而，标准的 1F1B 调度需要多个微批次同时在飞行中以填充流水线气泡，这会增加激活值内存占用。激活检查点是一种常见的解决方案，即在前向传播中部分保存中间结果，并在反向传播需要时重新计算。当与瓶颈架构集成时，其低秩激活值为选择检查点间隔提供了更好的选择，有利于内存与计算之间的权衡，如 CoLA-M [^28] 所示。

然而，朴素张量并行会通过引入额外的通信来削弱这种收益。从图 5 可以看出，其重前向路径包含位于两个连续 TP 分块之间的集合通信操作。实际上，这会在重前向期间触发额外的同步点。

相比之下，我们的 BTP 通过将其边界与检查点间隔对齐来放大低秩检查点的收益：重前向完全*在分块内部*进行，不需要额外的通信。如图 5 所示，在每个 BTP 分块（黄色）内，我们仅检查点低秩激活值（$x$ 和 $a_{4}$）。在反向传播中，我们在本地重前向 $x\rightarrow B_{i}\rightarrow a_{1}\rightarrow\text{sharded-safe}\rightarrow a_{2}$ 以重建后续上投影 $\mathbf{A}_{i+1}$ 的梯度计算所需的输入，从而实现完全*无通信*的重前向。

### 4.5 实现

**软件栈**。我们将 BOOST 作为可组合引擎集成到 Nanotron [^47] 预训练框架中。Nanotron 提供列并行/行并行线性 API、3D（DP/TP/PP）执行引擎、基于 NCCL 的集合通信（运行在专用通信流上），以及内置的激活检查点功能。在我们的设置中，我们以全归约模式运行（无序列并行分块），且 Nanotron 目前不支持细粒度重叠的全归约。

**模型实现**。对于全秩基线，我们使用 Nanotron 的参考模型。低秩变体将 $d{\times}d\!\to\!d{\times}r,\,r{\times}d$ 进行分解，并选择匹配的列并行/行并行线性层。对于 BTP，我们将嵌入输出切分为行切分的第一个下投影层；最终的上投影层在每个 TP rank 上复制。在线 RMSNorm 在切分的激活值上计算，返回局部 RMS，并通过 all\_reduce\_coalesced 在下一个 TP 集合通信中捎带局部统计量。分组添加了（i）拼接的下投影（共享 $X$）和（ii）批量 GEMM 上投影（不同输入）以减少启动和流量。检查点通过 Nanotron 的装饰器仅存储低秩边界。

**配置**。基于 Nanotron 的示例配置，我们提供最少的旋钮来切换 BOOST 组件。当前置条件失败时，我们回退到非融合算子或同步 RMSNorm；不支持的情况会被安全地自动禁用。

**性能分析**。我们使用 Nsight Systems 进行内核时间分析，使用 Nanotron 日志进行步骤时间分析，实现端到端和微观级别的加速归因。

![系统级可扩展性和通用性](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/combined-iter-time-plots.png)

**图 6**：系统级可扩展性和通用性。（左）不同模型规模与 GPU 数量下的平均迭代时间；（中）不同微批次大小下的平均迭代时间；（右）不同低秩架构下的平均迭代时间。

## 5 评估

### 5.1 实验设置

**测试平台**。我们的评估在 NERSC-Perlmutter 超级计算机上进行。每个节点包含 192 个 CPU 核心、256 GB DDR4 内存和 4 × A100 GPU，每个 GPU 包含 80GB HBM2 内存（每节点 320GB），节点内连接为 NVLink Gen3，节点间连接为 Slingshot 11。遵循 BLOOM [^51]、OPT [^58] 和 LLaMA [^7] 的实践，我们使用张量并行在节点内扩展，使用流水线并行跨节点扩展。由于我们的优化主要针对 TP 并应用于每个流水线阶段，我们报告最多 4 个节点（16 个 GPU）的结果，以突出每节点性能和资源利用率。

### 5.2 方法论

**对比方法**。在我们的实验中，我们比较三种不同的张量并行策略。*FullRank-TP* 代表现实世界中不执行低秩压缩的 TP 部署，因此会产生更高的内存和运行时开销。*Vanilla-TP* 是直接将 Megatron-LM [^45] 中提出的张量并行策略适配到低秩架构（如 SVD、CoLA [^28] 和 LAX [^57]）的方法，在单 GPU 情况下相比全秩显示出更低的内存消耗和更快的运行时间。最后，我们比较我们提出的方法——BOOST，它结合了第 4 节讨论的设计原则，以加速使用张量并行训练低秩瓶颈 LLM 架构。

**模型、数据集和运行时配置**。我们评估 6 个不同规模的模型：1B、3B、7B、13B、30B 和 40B 参数，均来自 LLaMA-2 系列，采用纯 bf16 训练。对于系统性能检查，我们使用 WikiText 数据集，序列长度为 4096，匹配现实世界设置 [^22]。除非另有说明，我们使用批次大小为 4，张量并行度为 4（等于每节点 GPU 数量），流水线并行和数据并行均为 1，并禁用激活检查点以加快迭代速度。作为瓶颈架构 LLM 的代表，我们主要使用 CoLA [^28]，因为其算法有效性已在不同瓶颈架构中得到最彻底的验证。尽管如此，我们展示了我们提出的设计原则对其他低秩方法（如 SVD [^56] [^50] 和 LAX [^57]）的通用性。对于每个实验，我们运行 10 次训练迭代，其中前 2 次被视为预热，我们报告其余 8 次迭代的平均值。

**关键性能指标**。在我们的评估中，我们使用不同指标研究对比方法。首先，我们考虑*平均迭代时间*，它捕获整体性能影响，代表整个训练过程中的端到端时间。其次，我们测量*内核执行时间*以分解不同 GEMM 操作的计算时间，这也产生相应的 FLOPS 以理解内核效率。第三，我们研究*硬件利用率*，测量为 GPU 峰值计算能力的百分比，以理解不同方法的资源使用情况。第四，为了研究 TP 通信开销，我们测量数据传输的*通信量和时间*。最后，我们测量启用激活检查点时的*内存节省和运行时开销*。

### 5.3 整体训练性能

**扩展模型规模**。在第一组实验中，我们评估从 1B 到 30B 弱扩展模型规模的影响。对于较小的模型（1B、3B、7B），它们适合单个节点，我们不断增加张量并行度，在 7B 模型之后，我们对 13B、30B 和 40B 模型分别使用流水线并行度 2、4 和 8。我们使用迭代时间来研究不同模型规模的可扩展性行为。

如图 6（左）所示，1B 模型（无 TP）使用低秩时快 $1.4\times$，确认了瓶颈架构对 LLM 的基线效率。在扩展到使用 2 个或更多 GPU 的 3B 模型时，*FullRank-TP* 的性能比 *Vanilla-TP* 高约 25%，因为朴素方法的额外集合通信和低算术强度内核抵消了 FLOP 节省（第 4.1 节）。相比之下，BOOST 相比 *FullRank-TP* 实现高达 $1.91\times$ 的加速，相比 *Vanilla-TP* 实现 $2.28\times$ 的加速。即使在 13B/30B/40B 使用跨节点流水线并行时，BOOST 的 TP 优化也显著减少了迭代时间，展示了端到端的可扩展性。

**扩展批次大小**。在下一组实验中，我们研究增加批次大小对不同方法的影响。我们考虑使用张量并行度为 4 运行的 7B 模型，并将微批次大小从 1 扩展到 8，直到每种方法内存耗尽（OOM）。如图 6（中）所示，随着批次大小增加到 1、2 和 4，我们看到 BOOST 相比 *FullRank-TP* 分别提高了 1.3×、1.42× 和 1.48×，由于更大批次的更好硬件利用率而显示出线性加速。与模型扩展类似，*Vanilla-TP* 在对比方法中表现最差，因为它收集完整的隐藏状态并保留冗余的激活值（第 4.1 节），而 BOOST 避免了这些内存开销，为张量并行设置保留了低秩瓶颈架构的内存效率，从而容纳更大的批次大小。最后，我们观察到 BOOST 减少的内存占用允许我们训练更大的批次，同时显示出超线性的可扩展性趋势。

**扩展到不同瓶颈架构**。接下来，我们展示我们的方法在不同 LLM 瓶颈架构（SVD、CoLA 和 LaX）上的通用性。我们使用具有 4 个 GPU 的 7B 模型，并比较所有方法的平均迭代时间。考虑到用于生成低秩架构的分解方法的多样性，通过这个实验，我们研究不同的底层瓶颈结构在跨张量并行 rank 扩展时是否影响训练性能。如图 6（右）所示，对于所有低秩方法，BOOST 相比 *Vanilla-TP* 和 *FullRank-TP* 方法分别提高了 1.5× 和 2.2×。迭代时间的轻微变化是各自低秩架构差异的结果——SVD 运行最快，因为没有中间操作，CoLA 由于低秩线性层之间的非线性而较慢，LaX 由于添加的残差路径而最慢。这些结果支持了 *FullRank-TP* 中提出的设计公式的多功能性，可以优化不同瓶颈架构的通信和计算，无论层如何分解。

![Refer to caption](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/combined-computation-efficiency.png)

图 7：计算效率。（左）不同 TP 设计下的线性层 FLOPs 和 GEMM 内核时间；（中）朴素 TP 和 BOOST 每个线性层的硬件利用率；（右）每个线性层在扩展微批次大小时的硬件利用率。

![Refer to caption](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/combined-comm-rmsnorm.png)

图 8：（左）不同 TP 策略下的通信量和时间；（中）扩展微批次大小时的通信量和时间；（右）在线 RMSNorm 分解。

### 5.4 计算效率

在下一系列实验中，我们研究 BOOST 引入的计算效率，并量化其对 GEMM 时间和硬件利用率的影响。我们对 LLaMA-7B/13B 中的每个线性层（注意力 QKV/out 和 MLP gate/up/down）进行分析，并比较 *FullRank-TP*、*Vanilla-TP* 和我们的方法 BOOST。对于每个线性层，我们报告（i）理论工作量（FLOPs）以及测量的 GEMM 时间，和（ii）由此产生的硬件利用率。该分析解释了为什么我们的设计加速了计算，并验证了与第 4.1 节预测的一致性。

图 7（左）显示，包括 *Vanilla-TP* 和 BOOST 在内的两种低秩设计执行的 FLOPs 都显著少于 *FullRank-TP*，并实现了更短的 GEMM 时间。在 MLP 线性层中，减少更为明显，因为分解针对更大的 $d_{ff}$ 维度，产生的工作量减少比注意力中的更大。这解释了为什么低秩方法在计算上比全秩更快。重要的是，*Vanilla-TP* 和 BOOST 具有相同的 FLOP 计数并执行相同数量的数学运算。

图 7（中）显示了为什么 BOOST 在相同 FLOP 计数的情况下比 *Vanilla-TP* 更快完成 GEMM。从图中可以看出，BOOST 在注意力和 MLP 线性层中都保持更高的硬件利用率。改进来自更友好的硬件切分布局：BOOST 沿较大维度切分，产生具有较大归约维度的 GEMM，这些 GEMM 更倾向于计算受限而不是内存受限。这与我们在第 4.1 节的算术强度分析非常吻合。

从图 7（右）中，我们观察到随着微批次大小的增加，所有方法的利用率都会上升，因为每次启动有更多工作和更好的算术强度。BOOST 在所有批次和层中始终高于 *Vanilla-TP*，展示了其内核保持更接近计算受限状态并实现端到端加速的效率。

综合来看，这些结果表明 BOOST 不仅保留了低秩模型的算法效率，而且还显著提高了硬件利用率——弥合了理论压缩与实际加速之间的差距。

### 5.5 通信效率

我们对 TP 集合通信进行分析，并报告每个解码器块每次传递的总通信量以及相应的实际通信时间。我们在 7B/13B 模型规模和不同微批次大小下比较 *FullRank-TP*、*Vanilla-TP* 和 BOOST。

从图 8（左）可以看出，*Vanilla-TP* 的通信量远大于 *FullRank-TP*，因为每个瓶颈块添加了额外的 TP 分块，使每个块有两次激活值全归约，负载为完整隐藏大小 $d$ 甚至中间大小 $d_{ff}$（第 4.1 节）。这增加了通信量和时间。相比之下，BOOST 也增加了集合通信的数量，但在低秩激活值（$bsr$ 而不是 $bsd$）上执行它们，导致通信量小于 *FullRank-TP*，并且比 *Vanilla-TP* 低几个数量级。测量时间反映了相同的减少，比 *FullRank-TP* 快高达 8%，比 *Vanilla-TP* 在通信上快 5.3×。

随着微批次大小的增长（图 8（中）），所有方法的通信量大致呈线性增长。*Vanilla-TP* 的斜率很陡，因为有额外的全隐藏激活值。BOOST 的增长要温和得多，因为它在低秩负载上通信，并且在所有批次大小下始终快于 *FullRank-TP*。

这些测量结果表明，我们的 BOOST 相比 *Vanilla-TP* 显著减少了 TP 通信量和时间，并且保持低于 *FullRank-TP*。这种通信效率是随着模型和批次大小扩展时观察到的端到端吞吐量增益的关键贡献者。

### 5.6 优化消融实验

##### 在线 RMSNorm

重新定位 TP 分块将切分不安全的 RMSNorm 放置在分块内部，因此我们比较*同步* RMSNorm 与*在线* RMSNorm。在线 RMSNorm 的通信开销测量为融合与未融合时通信时间的差异；每步分解如图 8（右）所示。

从该图中，我们可以观察到：1）两种方法在切分激活值上的归一化计算实际上完全相同，性能差距源于通信，而非算术。2）同步 RMSNorm 由统计量通信主导，尽管其数据量很小，但由于内核启动开销和较差的有效带宽而遭受高延迟，因此粉红色条很大且在模型规模上几乎平坦。对于更长的序列，它增长适度，原因相同，现在是启动/延迟受限而不是吞吐量受限。3）在线 RMSNorm 引入最小的通信开销，因为统计量交换融合到 TP 集合通信中，当带宽已经饱和时添加很少的额外流量。其运行时间随模型规模/序列长度的增加主要由恢复步骤中的额外计算驱动，而不是由通信驱动。

总体而言，这突出了明确的通信-计算权衡：在线 RMSNorm 通过融合路径替代了延迟主导的统计量交换，显著减少了通信时间；适度的额外计算远超过了较低通信成本的补偿。

##### 线性层分组

表 3：CoLA LLaMA-7B 模型默认 vs. 分组线性层的每解码器块时间（微秒）。

<table><tbody><tr><td></td><td colspan="3">bz=1</td><td colspan="3">bz=4</td></tr><tr><td>块 / 内核</td><td>未分组</td><td>分组</td><td>加速</td><td>未分组</td><td>分组</td><td>加速</td></tr><tr><td>MLP1 计算</td><td>355</td><td>292</td><td>1.22 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>1115</td><td>1082</td><td>1.03 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>MLP1 通信</td><td>266</td><td>218</td><td>1.22 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>620</td><td>580</td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>QKV 计算</td><td>391</td><td>255</td><td>1.53 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>939</td><td>877</td><td>1.07 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>QKV 通信</td><td>406</td><td>288</td><td>1.41 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>981</td><td>806</td><td>1.22 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td>层级总计</td><td>2773</td><td>2395</td><td>1.16 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td><td>7577</td><td>7266</td><td>1.04 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr></tbody></table>

如表 3 所示，分组改善了 QKV 投影和 MLP gate-up 路径的计算和通信。在计算方面，分组摊销了激活值读取并增大了有效 GEMM，提高了算术强度和利用率（例如，bz=1 时 QKV 为 1.53×，bz=4 时为 1.07×）。在通信方面，它减少了内核启动并增加了每次调用的负载，提高了有效带宽（例如，bz=1 时 QKV 为 1.41×，bz=4 时为 1.22×）。按块聚合，这在 bz=1 时产生 1.16× 的加速，在 bz=4 时产生 1.04× 的加速，确认分组将理论收益转化为跨批次大小的端到端节省。

请注意，bz=1 时的收益大于 bz=4 时的收益。由于每个 GPU 的工作负载较小，内核更倾向于内存受限并表现出较低的硬件利用率，因此分组在更大有效 GEMM 和更少启动方面的效果将转化为更大的加速。

##### 高效激活检查点

表 4 提供了跨方法的每 TP rank 内存利用率的对比分解。TP 策略的选择不影响权重、梯度或优化器状态使用的持久内存。相反，*Vanilla-TP* 由于在行并行全归约后实例化的冗余全宽度激活值，以及全秩集合通信的更大缓冲区，而产生额外的激活值和通信缓冲区内存，而 BOOST 在较小的瓶颈维度 $r$ 上运行。

表 5 比较了 *Vanilla-TP* 和 BOOST 下的低秩激活检查点。对于每个批次大小，我们报告检查点节省的激活值内存（$\Delta\text{Mem}$）、额外的重前向时间（$+\text{Time}$）以及效率 $\mathrm{Eff}_{\text{ckpt}}=\Delta\text{Mem}/(+\text{Time})$。较大的值表示每单位重前向节省更多内存。

我们的方法始终产生更高的 $\mathrm{Eff}_{\text{ckpt}}$：对于 bz=4，BOOST 为 193.5 MB/ms，而 *Vanilla-TP* 为 113.7 MB/ms（1.70×）；对于 bz=8，BOOST 为 177.0，而 *Vanilla-TP* 为 113.6 MB/ms（1.56×）。尽管 BOOST 的绝对 $\Delta$ Mem 较小，因为 *Vanilla-TP* 产生额外的激活值内存（第 4.1 节），但其显著较低的重前向成本（$+$ Time）产生了更高的 $\mathrm{Eff_{ckpt}}$。

这种 $\mathrm{Eff_{ckpt}}$ 的增益源于 BOOST 消除了重前向路径中的额外通信（第 4.4 节），使激活检查点更加高效。

表 4：CoLA LLaMA-7B 上的每 TP rank 内存分解（bz=4，seq\_len=4k）。内存以 GB 报告。

| 方法 | 权重 | 梯度 | 优化器 | 激活值+其他 | 总计 |
| --- | --- | --- | --- | --- | --- |
| Vanilla TP | 1.25 | 1.25 | 2.50 | 30.73 | 35.73 |
| BOOST | 1.25 | 1.25 | 2.50 | 22.14 | 27.14 |

表 5：LLaMA-7B 上的激活检查点效率。$\Delta$ Mem 和 $+\,$Time 在相同批次大小下无检查点时测量。$\mathrm{Eff_{ckpt}}=\Delta\text{Mem}/(+\text{Time})$（MB 每 ms；越高越好）。

| 方法 | bz | $\boldsymbol{\Delta}$ Mem (MB) | $\boldsymbol{+}$ Time (ms) | $\boldsymbol{\mathrm{Eff_{ckpt}}}$ (MB/ms) |
| --- | --- | --- | --- | --- |
| Vanilla | 4 | 26,022 | 229 | 113.7 |
| BOOST | 4 | 17,414 | 90 | 193.5 |
| Vanilla | 8 | 52,280 | 460 | 113.6 |
| BOOST | 8 | 35,392 | 200 | 177.0 |

## 6 讨论与未来工作

在这项工作中，我们专注于密集低秩瓶颈架构，因为当前的低秩预训练方法主要针对这一领域。然而，BTP 背后的核心动机更为广泛。在高层次上，只要子模块变得更深，引入更多张量并行同步点，并包含窄瓶颈激活值，允许 TP 集合通信移至最低维的中间表示，BTP 就适用。

更一般地说，BTP 不需要严格配对的下投影/上投影或固定的全局瓶颈秩。只要模块包含明确定义的窄激活值区域，TP 集合通信原则上就可以放置在那里，即使存在不配对或非均匀的瓶颈。这表明该框架可能扩展到本文研究的特定瓶颈布局之外。

BTP 也可以扩展到具有分组查询注意力（GQA）的架构。在瓶颈架构中，每个线性变换被更深的低秩线性层序列替代。在 GQA 下，所需的修改仅仅是调整 Q、K 和 V 投影的形状以遵守分组头布局。重要的是，这些形状变化不会改变核心 BTP 机制及其通信放置策略。

另一个有前景的方向是将 BTP 扩展到混合专家（MoE）模型。BTP 与专家并行正交：EP 在专家之间路由 token，而 BTP 改变更深、更窄的瓶颈子模块内的张量并行边界放置，前提是移位的 TP 分块仍可以在切分的激活值上正确执行。在当前的 MoE 设计中，专家通常被做得更细粒度而不引入此类瓶颈，这可能进一步增加 token 路由的全交换通信。然而，如果专家本身或密集/共享组件是瓶颈化的或足够大以需要张量并行，BTP 仍然可以应用于将 TP 集合通信移至窄的中间激活值，从而减少 TP 通信，同时保持更高的算术强度。这与 EP 兼容，因为 token 路由全交换在切分的激活值上操作，因此与 TP 边界放置正交。由于 TP 在 MoE 系统中仍然常见，通常与 EP 一起使用，因此在现实工作负载下理解 BTP-EP 交互是未来工作的重要方向。

## 7 结论

我们介绍了 BOOST，这是一个用于高效训练大规模低秩瓶颈 Transformer 模型的框架。通过分析瓶颈架构的计算和通信特性，我们识别了朴素张量并行中的关键低效问题，包括低算术强度和过度的通信量。我们的瓶颈感知张量并行（BTP）设计通过重新定义 TP 分块边界来提高 GEMM 效率并减少通信，从而解决这些挑战，而在线 RMSNorm、线性分组和低秩检查点进一步减少了启动和同步。在多种低秩架构和模型规模上，BOOST 在全秩 TP 和朴素低秩 TP 上提供了一致的加速，在保持压缩收益的同时接近高硬件利用率，使其成为低秩 LLM 预训练的实用、可扩展解决方案。

## 致谢

我们感谢匿名审稿人和我们的 shepherd 提供的深思熟虑和建设性的反馈，这些反馈大大改进了本文。我们还感谢江林星在初步想法方面的有益讨论以及对论文框架的深刻建议。

本材料基于美国能源部科学办公室高级科学计算研究办公室人工智能科学计划支持的工作，合同编号 DE-SC0025390 和 DE-AC02-06CH11357。本研究使用了国家能源研究科学计算中心的资源，该中心是美国能源部科学办公室用户设施，由能源部科学办公室根据合同编号 DE-AC02-05CH11231 支持，使用 NERSC 奖励 ASCR-ERCAP0030039 以及 NERSC 奖励 ALCC-ERCAP0031379。

## 参考文献

## 附录 A 工件附录

### A.1 摘要

本工件包含 BOOST 的实现，这是 MLSys 2026 论文"BOOST：面向低秩大语言模型的瓶颈优化可扩展训练框架"中提出的训练框架。该工件包括用于重现论文中关键实验结果的源代码、实验脚本和配置文件。

该工件实现了 BOOST 的核心组件，包括瓶颈感知张量并行（BTP）和在线 RMSNorm，集成到基于 PyTorch 和 Nanotron 的分布式训练框架中。这些组件使大语言模型的低秩瓶颈架构能够进行高效的分布式训练。

该工件支持论文关于低秩 LLM 架构的训练效率和可扩展性改进的主要声明。特别是，它展示了与全秩张量并行基线和低秩模型的朴素张量并行实现相比，减少的通信开销、改进的 GPU 利用率和更快的训练迭代时间。最小硬件要求是 1-4 个支持 CUDA 的 NVIDIA GPU 以及安装了 PyTorch 和 NCCL 的 Linux 环境。

该工件提供了安装依赖项、运行小规模分布式训练实验以及重现代表性性能指标（如迭代时间、通信量和硬件 FLOPS 利用率）的脚本。运行提供的脚本生成日志和性能分析输出，展示 BOOST 相比基线实现的性能改进。

### A.2 工件检查清单

- 算法：低秩 LLM 的分布式训练；瓶颈感知张量并行
- 数据集：WikiText / 用于验证的合成短期运行数据
- 运行时环境：Nanotron；Linux；CUDA；多 GPU 分布式训练
- 硬件：80GB A100 NVIDIA GPU，每节点 4 个 GPU
- 执行：shell 脚本；torchrun
- 指标：迭代时间；通信量；硬件利用率；吞吐量
- 输出：训练日志；摘要表
- 准备工作流程需要多少时间（大约）？：10 分钟
- 完成实验需要多少时间（大约）？：1 小时
- 公开可用：是
- 代码许可证：Apache-2.0
- GitHub 链接：[https://github.com/Arcana-2236/BOOST](https://github.com/Arcana-2236/BOOST)

### A.3 描述

#### A.3.1 交付方式

该工件作为公共 GitHub 仓库交付，包含 BOOST 实现、示例配置、实验脚本以及安装和评估说明。仓库包括：

- 集成到 Nanotron 训练框架中的 BOOST 实现，
- 全秩、朴素低秩和 BOOST 运行的配置文件，
- 轻量级验证实验的脚本，

公共仓库 URL 在提交表格和 README 中提供。

#### A.3.2 硬件依赖

最小支持的设置是 1-4 个支持 CUDA 的 NVIDIA GPU。单节点 4-GPU 设置足以进行主要的轻量级验证实验。论文中的主要实验在 NVIDIA A100 GPU（80GB）和更大的多节点设置上进行，但工件包括为 AE 审稿人准备的较小验证运行。

推荐配置：

- 4 个 NVIDIA A100 GPU 以最接近报告结果的重现；
- 支持 NVLink 的节点内通信以进行张量并行评估。

#### A.3.3 软件依赖

该工件需要：

- Linux，
- Python 3.10 或更新版本，
- CUDA 12.x，
- 支持 CUDA 的 PyTorch，
- NCCL，
- Nanotron。

可选依赖项：

- 用于性能分析的 Nsight Systems，
- 用于环境管理的 Conda 或 docker。

### A.4 安装

该工件可以使用 NVIDIA PyTorch 容器执行，以确保跨环境的一致依赖项。详细的安装说明在 GitHub 仓库 README 中提供。

### A.5 实验工作流程

仓库提供了运行分布式训练实验的脚本，比较三种配置：全秩基线、低秩朴素张量并行基线和使用瓶颈感知张量并行（BTP）的 BOOST 方法。

为了重现三种方法之间的直接比较，仓库提供了一个脚本，依次运行全秩基线、低秩朴素张量并行基线和 BTP 实现。该脚本记录每个配置的平均迭代时间，实现训练性能的快速比较。

比较实验可以使用以下命令启动：

- bash run\_iter\_compare.sh

或者，可以使用以下命令单独执行配置：

- 全秩基线
	CUDA\_DEVICE\_MAX\_CONNECTIONS=1 torchrun --nproc\_per\_node=4 run\_train.py
	--config-file examples/config\_tiny\_llama.yaml
- 使用 BOOST（BTP）的 CoLA 模型
	CUDA\_DEVICE\_MAX\_CONNECTIONS=1 torchrun --nproc\_per\_node=4
	examples/cola/train\_cola.py
	--config-file examples/cola/config\_tiny\_cola\_llama.yaml

### A.6 评估和预期结果

运行实验工作流程后，日志和运行时统计信息在日志目录中生成。

审稿人应观察到论文中报告的定性趋势，包括：

- BOOST 相比朴素张量并行低秩实现实现了更低的迭代时间。
- 由于在低秩激活值上通信，通信开销减少。
- 相比朴素张量并行基线，硬件利用率提高。

确切的数值可能因 GPU 型号和系统配置而异，但相对性能趋势应与论文中报告的保持一致。

论文中报告的实验在 80GB NVIDIA A100 GPU 上进行。对于在 40GB A100 GPU 上重现，可以使用提供的脚本相应地调整批次大小。

### A.7 实验定制

该工件在 examples/ 目录下提供 .yaml 配置文件，允许用户修改实验参数。

用户可以自定义：

- 模型规模（TinyLLaMA、LLaMA-1B、LLaMA-7B 等）
- 批次大小和序列长度
- 3D 并行配置
- 低秩模型变体和 BOOST 优化

这些参数可以通过在启动训练运行之前编辑配置文件来修改。在 GitHub README 中提供了运行更大实验和性能分析工作流程的其他说明。
### A.8 方法论

提交、审查和徽章方法论：

表 6：Llama 类模型在不同并行策略下的单次迭代通信量（$V_{\text{comm}}$），对比全秩和瓶颈架构。

<table><tbody><tr><td>策略</td><td>全秩</td><td colspan="2">瓶颈架构</td></tr><tr><td></td><td></td><td>朴素方案</td><td>本文方案</td></tr><tr><td>数据并行 (DP)</td><td><math><semantics><mrow><mi>l</mi> <mo>⁡</mo> <mrow><mo>(</mo><mrow><mrow><mn>4</mn> <mo></mo><msup><mi>d</mi> <mn>2</mn></msup></mrow> <mo>+</mo> <mrow><mn>3</mn> <mo></mo><mi>d</mi> <mo></mo><msub><mi>d</mi> <mrow><mi>f</mi> <mo></mo><mi>f</mi></mrow></msub></mrow></mrow><mo>)</mo></mrow></mrow> <annotation>l(4d^{2}+3dd_{ff})</annotation></semantics></math></td><td colspan="2"><math><semantics><mrow><mi>l</mi> <mo>⁡</mo> <mrow><mo>(</mo><mrow><mrow><mn>11</mn> <mo></mo><mi>d</mi> <mo></mo><mi>r</mi></mrow> <mo>+</mo> <mrow><mn>3</mn> <mo></mo><msub><mi>d</mi> <mrow><mi>f</mi> <mo></mo><mi>f</mi></mrow></msub> <mo></mo><mi>r</mi></mrow></mrow><mo>)</mo></mrow></mrow> <annotation>l(11dr+3d_{ff}r)</annotation></semantics></math></td></tr><tr><td>流水线并行 (PP)</td><td><math><semantics><mrow><mn>2</mn> <mo></mo><mi>p</mi> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi></mrow> <annotation>2pbsd</annotation></semantics></math></td><td colspan="2"><math><semantics><mrow><mn>2</mn> <mo></mo><mi>p</mi> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi></mrow> <annotation>2pbsd</annotation></semantics></math></td></tr><tr><td>张量并行 (TP)</td><td><math><semantics><mrow><mn>2</mn> <mo></mo><mi>l</mi> <mo></mo><mrow><mo>(</mo><mrow><mn>2</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi></mrow><mo>)</mo></mrow></mrow> <annotation>2l(2bsd)</annotation></semantics></math></td><td><math><semantics><mrow><mn>2</mn> <mo></mo><mi>l</mi> <mo></mo><mrow><mo>(</mo><mrow><mrow><mn>5</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi></mrow> <mo>+</mo> <mrow><mn>2</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><msub><mi>d</mi> <mrow><mi>f</mi> <mo></mo><mi>f</mi></mrow></msub></mrow></mrow><mo>)</mo></mrow></mrow> <annotation>2l(5bsd+2bsd_{ff})</annotation></semantics></math></td><td><math><semantics><mrow><mn>2</mn> <mo></mo><mi>l</mi> <mo></mo><mrow><mo>(</mo><mrow><mn>7</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>r</mi></mrow><mo>)</mo></mrow></mrow> <annotation>2l(7bsr)</annotation></semantics></math></td></tr></tbody></table>

表 7：全秩 TP、朴素低秩 TP 和瓶颈感知 TP 的单个 MLP 块 GEMM 算术强度（A.I.）（假设 $d_{ff}=\alpha d$，$d=\beta r$）。

<table><tbody><tr><td>TP 设计</td><td>FLOPs</td><td>数据移动</td><td>A.I.</td></tr><tr><td>全秩 TP</td><td><math><semantics><mrow><mrow><mrow><mn>4</mn> <mo></mo><mi>α</mi> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><msup><mi>d</mi> <mn>2</mn></msup></mrow> <mo>/</mo> <mi>T</mi></mrow> <mo></mo><mi>P</mi></mrow> <annotation>4\alpha bsd^{2}/TP</annotation></semantics></math></td><td><math><semantics><mrow><mn>4</mn> <mo></mo><mi>d</mi> <mo></mo><mrow><mo>(</mo><mrow><mrow><mi>b</mi> <mo></mo><mi>s</mi></mrow> <mo>+</mo> <mfrac><mrow><mi>α</mi> <mo>⁡</mo> <mrow><mo>(</mo><mrow><mi>d</mi> <mo>+</mo> <mrow><mi>b</mi> <mo></mo><mi>s</mi></mrow></mrow><mo>)</mo></mrow></mrow> <mrow><mi>T</mi> <mo></mo><mi>P</mi></mrow></mfrac></mrow><mo>)</mo></mrow></mrow> <annotation>4d(bs+\frac{\alpha(d+bs)}{TP})</annotation></semantics></math></td><td><math><semantics><mfrac><mrow><mi>α</mi> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><msup><mi>d</mi> <mn>2</mn></msup></mrow> <mrow><mrow><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi> <mo></mo><mi>T</mi> <mo></mo><mi>P</mi></mrow> <mo>+</mo> <mrow><mi>α</mi> <mo></mo><mi>d</mi> <mo></mo><mrow><mo>(</mo><mrow><mi>d</mi> <mo>+</mo> <mrow><mi>b</mi> <mo></mo><mi>s</mi></mrow></mrow><mo>)</mo></mrow></mrow></mrow></mfrac> <annotation>\frac{\alpha bsd^{2}}{bsdTP+\alpha d(d+bs)}</annotation></semantics></math></td></tr><tr><td>朴素低秩 TP</td><td rowspan="2"><math><semantics><mfrac><mrow><mn>4</mn> <mo></mo><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><msup><mi>d</mi> <mn>2</mn></msup></mrow> <mrow><mi>β</mi> <mo></mo><mi>T</mi> <mo></mo><mi>P</mi></mrow></mfrac> <annotation>\frac{4(1+\alpha)bsd^{2}}{\beta TP}</annotation></semantics></math></td><td><math><semantics><mrow><mn>4</mn> <mo></mo><mi>d</mi> <mo></mo><mrow><mo>(</mo><mrow><mrow><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi></mrow> <mo>+</mo> <mfrac><mrow><mrow><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow> <mo></mo><mi>d</mi></mrow> <mo>+</mo> <mrow><mn>2</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi></mrow></mrow> <mrow><mi>β</mi> <mo></mo><mi>T</mi> <mo></mo><mi>P</mi></mrow></mfrac></mrow><mo>)</mo></mrow></mrow> <annotation>4d((1+\alpha)bs+\frac{(1+\alpha)d+2bs}{\beta TP})</annotation></semantics></math></td><td><math><semantics><mfrac><mrow><mn>4</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><msup><mi>d</mi> <mn>2</mn></msup> <mo></mo><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow></mrow> <mrow><mrow><mn>4</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi> <mo></mo><mi>β</mi> <mo></mo><mi>T</mi> <mo></mo><mi>P</mi> <mo></mo><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow></mrow> <mo>+</mo> <mrow><mn>4</mn> <mo></mo><msup><mi>d</mi> <mn>2</mn></msup> <mo></mo><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow></mrow> <mo>+</mo> <mrow><mn>8</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi></mrow></mrow></mfrac> <annotation>\frac{4bsd^{2}(1+\alpha)}{4bsd\,\beta TP(1+\alpha)+4d^{2}(1+\alpha)+8bsd}</annotation></semantics></math></td></tr><tr><td>瓶颈 TP</td><td><math><semantics><mrow><mn>4</mn> <mo></mo><mi>d</mi> <mo></mo><mrow><mo>(</mo><mfrac><mrow><mrow><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow> <mo></mo><mrow><mo>(</mo><mrow><mrow><mi>β</mi> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi></mrow> <mo>+</mo> <mi>d</mi></mrow><mo>)</mo></mrow></mrow> <mo>+</mo> <mrow><mn>2</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>T</mi> <mo></mo><mi>P</mi></mrow></mrow> <mrow><mi>β</mi> <mo></mo><mi>T</mi> <mo></mo><mi>P</mi></mrow></mfrac><mo>)</mo></mrow></mrow> <annotation>4d(\frac{(1+\alpha)(\beta bs+d)+2bsTP}{\beta TP})</annotation></semantics></math></td><td><math><semantics><mfrac><mrow><mn>4</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><msup><mi>d</mi> <mn>2</mn></msup> <mo></mo><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow></mrow> <mrow><mrow><mn>4</mn> <mo></mo><mi>β</mi> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi> <mo></mo><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow></mrow> <mo>+</mo> <mrow><mn>4</mn> <mo></mo><msup><mi>d</mi> <mn>2</mn></msup> <mo></mo><mrow><mo>(</mo><mrow><mn>1</mn> <mo>+</mo> <mi>α</mi></mrow><mo>)</mo></mrow></mrow> <mo>+</mo> <mrow><mn>8</mn> <mo></mo><mi>b</mi> <mo></mo><mi>s</mi> <mo></mo><mi>d</mi> <mo></mo><mi>T</mi> <mo></mo><mi>P</mi></mrow></mrow></mfrac> <annotation>\frac{4bsd^{2}(1+\alpha)}{4\beta bsd(1+\alpha)+4d^{2}(1+\alpha)+8bsd\,TP}</annotation></semantics></math></td></tr></tbody></table>

## 附录 B 附录

### B.1 详细性能分析

通信量分析。我们在表 6 中报告了 LLaMA 风格解码器的单次迭代通信量 $V_{\text{comm}}$，该解码器具有 $l$ 层、微批次大小 $b$、序列长度 $s$、隐藏维度 $d$、MLP 扩展维度 $d_{ff}$、低秩维度 $r\!\ll\!d$ 以及流水线并行度 p。这些计数假设采用 Megatron 风格的实现，不使用序列并行，为清晰起见省略了常量和嵌入/归一化的通信量。

*DP.* 梯度同步量与参数大小成比例。对于全秩模型，每层的注意力贡献 $4d^{2}$（Q、K、V、O），MLP 贡献 $3dd_{ff}$（gate、up、down），总计 $l(4d^{2}+3dd_{ff})$。对于低秩变体（朴素方案和本文方案），将 $d^{2}\!\to\!2dr$ 和 $dd_{ff}\!\to\!dr+d_{ff}r$ 替换为分解权重，在相同的 4+3 个线性映射中保持一致，得到 $l(11dr+3d_{ff}r)$。

*PP.* 大小为 $[b,s,d]$ 的流水线激活在前向/反向传播中穿越阶段边界。抽象化每条边的因子和调度细节，通信量按每次传递的 $pbsd$（$p$ 个阶段）缩放，全秩和低秩的通信量相同，因为在此配置中边界张量的宽度为 $d$。

*TP.* 在 Megatron 的列-行模式中，每个解码器块在注意力和 MLP 中每次传递各发起一次激活大小的集合通信，即每层 $2\times[b,s,d]$。考虑前向和反向传播，得到 $2l(2bsd)$。朴素低秩 TP 单独处理每个低秩线性层，增加了集合通信次数。每次传递，注意力触发 $\;4bsd\;$（每个 $d{\times}r$ / $r{\times}d$ 线性层一次），MLP 触发 $\;bsd+2bs\,d_{ff}\;$（down 加 up），总计 $(5bsd+2bsd_{ff})$；前向+反向产生 $2l(5bsd+2bsd_{ff})$。使用 BOOST，TP 分块边界移至低秩张量 $[b,s,r]$ 处，因此单个集合通信发生在该处。对所有分块求和，每次传递得到 $7\,bsr$，因此每次迭代为 $2l(7bsr)$。这将 $O(d)$ 的激活大小通信量替换为 $O(r)$，解释了相对于全秩和朴素低秩的大幅减少。

算术强度分析。我们在表 7 中报告了三种 TP 设计下的单个 MLP 块算术强度（A.I. = FLOPs / 数据移动）。设隐藏维度为 $d$，扩展维度 $d_{ff}=\alpha d$，低秩维度 $r$ 满足 $d=\beta r$（$\beta\!=\!d/r$），微批次 $b$，序列长度 $s$，TP 并行度 $\mathrm{TP}$。我们仅计算前向 GEMM 以及主要的激活/权重流量；省略了常量、偏置/逐元素操作以及嵌入/归一化项。

结果区分了*算法*效应与*系统*效应。首先，两种低秩变体（朴素方案和 BOOST）的 FLOPs 都严格少于全秩 TP，这是瓶颈分解的算法效率（$d\times d\to d\times r,\,r\times d$，其中 $r\!\ll\!d$）。其次，在低秩系列*内部*，朴素方案和 BOOST 具有相同的 FLOPs：TP 设计不改变计算量，只改变调度和通信方式。第三，BOOST 的优势来自更低的数据移动：通过沿大维度分片并在低秩路径上通信，BOOST 减少了激活流量并获得更高的算术强度（每字节更多 FLOPs）。因此，朴素方案和 BOOST 之间的性能差距是系统级增益（通信/内存流量），而非算法增益。

### B.2 模型配置

表 8 列出了我们实验中使用的 LLaMA 风格模型设置。对于每个规模（1B–30B），我们指定了 Transformer 层数、隐藏宽度 $d$ 和 MLP 扩展维度 $d_{ff}$，以及瓶颈变体（SVD/CoLA/LaX）的规范低秩 $r=d/4$。这些配置遵循常见的缩放规则，同时保持 $r$ 与 $d$ 成比例，使准确性保持可比，并隔离低秩分解的系统效应（通信量和算术强度）。我们在所有 TP/PP 设置中使用这些固定形状，以确保报告的性能差异源于并行设计而非架构变化。

表 8：模型配置（LLaMA 风格）。我们使用规范低秩 $r\!=\!d/4$。

| 模型规模 | 层数 | 注意力头数 | $\boldsymbol{d}$ | $\boldsymbol{d_{ff}}$ | $\boldsymbol{r}$ |
| --- | --- | --- | --- | --- | --- |
| 1B | 24 | 32 | 2048 | 5472 | 512 |
| 3B | 28 | 24 | 3072 | 8192 | 768 |
| 7B | 32 | 32 | 4096 | 11008 | 1024 |
| 13B | 40 | 40 | 5120 | 13824 | 1280 |
| 30B | 36 | 64 | 8192 | 22016 | 2048 |

### B.3 低秩训练算法

##### 通用设置。

除非另有说明，我们使用纯 bf16 进行训练，采用 AdamW 优化器和单个融合 CUDA 内核来更新参数和优化器状态。

##### SVD 基线（系统基线）。

为了在最小算法变化下建立系统性能下界，我们*机械地*将每个全秩线性层 $W$ 替换为两个低秩线性层：

$$
y\;=\;A\,(B\,x),\quad A\in\mathbb{R}^{d_{\text{out}}\times r},\;B\in\mathbb{R}^{r\times d_{\text{in}}}.
$$

$B$ 和 $A$ 之间不引入非线性。此变体在保持计算图最接近全秩情况的同时，隔离了减少算术/内存的效应。

##### CoLA 变体（非线性瓶颈）。

对于 CoLA，我们在低秩路径中插入非线性。具体而言，使用 *SwiGLU* 作为非线性，遵循原始论文设置：

$$
y=A\cdot\operatorname{SwiGLU}(Bx).
$$

##### LaX 变体（残差低秩）。

对于 LaX，我们使用*恒等门*和层间 LaX（低秩残差）实现残差低秩路径：

$$
\displaystyle h_{i-1}
$$

$$
\displaystyle=A_{i-1}\,x_{i-1}\in\mathbb{R}^{r},
$$
$$
\displaystyle h_{i}
$$

$$
\displaystyle=A_{i}\,x_{i}\in\mathbb{R}^{r},
$$
$$
\displaystyle\tilde{y}_{i}
$$

$$
\displaystyle=B_{i}\,(h_{i}+h_{i-1})\in\mathbb{R}^{d_{\mathrm{out}}}.
$$

### B.4 线性层分组细节

图 9 详细说明了我们的线性层分组实现。在 BTP 中，第一个下投影是行并行的；因此我们沿秩维度拼接权重并执行单个 GEMM 以产生更宽的激活，然后按路径分割。后续的全归约保持不变。对于列并行的上投影，我们堆叠权重/激活并使用批量 GEMM（例如 einsum）来适应堆叠的形状。

![Refer to caption](https://arxiv.org/html/2512.12131v2/mlsys2026/figure/layer_grouping.png)

图 9：线性层分组实现

### B.5 框架细节

##### 进程组和拓扑。

Nanotron 提供了一个 ParallelContext，用于构建和跟踪 3D 并行（DP/TP/PP）的所有进程组以及一个世界组。它提供秩映射工具（world\_rank\_matrix、本地秩查询），并允许模块在正确的子组粒度上调用集合通信。

##### 张量并行 (TP)。

Nanotron 实现了 Megatron 风格的列/行并行线性层、并行词汇表、分片 logits 上的交叉熵以及分布式采样器。不同的分片模式在重复计算和减少通信之间进行权衡；引擎选择适当的集合通信操作（例如全归约或全收集）在 TP 组上执行。

##### 流水线并行 (PP)。

模型由 *PipelineBlocks* 组装，这是一个轻量级包装器，将子模块固定到 PP 秩，并在某个秩不负责计算时通过 TensorPointer 路由张量。我们使用 *One-Forward-One-Backward (1F1B)* 调度。

##### 参数元数据。

为了使分片和绑定明确，Nanotron 使用元数据增强 nn.Parameter：(i) *分片参数*携带 ShardedInfo（全局秩、本地/全局切片以及未分片形状），实现精确切片和重组；(ii) *绑定参数*携带 TiedInfo（规范名称、作用域根、涉及的秩以及用于梯度同步的可选 reduce\_op）。参数可以同时是分片的（跨 TP）和绑定的（跨 PP 端点）。

##### 重计算工具。

@checkpoint\_method 装饰器在每个模块的基础上启用激活重计算，以受控的重计算成本减少激活内存。我们使用此功能实现低秩激活检查点。

##### 设备上初始化。

上下文管理器允许直接在 cuda (bf16) 上构建模块，或在 meta 上构建然后在设备上实例化，避免了大型 CPU 端分配并加速了初始化。
##### 集合通信

所有 DP/TP/PP 通信都使用专用通信流上的 NCCL 集合通信原语（例如，全归约、全聚集、归约-分散）。Nanotron 目前不支持全归约与计算的细粒度重叠。

[^1]: F. Abecassis, A. Agrusa, D. Ahn, J. Alben, S. Alborghetti, M. Andersch, S. Arayandi, A. Bjorlin, A. Blakeman, E. Briones, et al. Pretraining large language models with nvfp4. arXiv preprint arXiv:2509.25149. 引用于: §1.

[^2]: J. Ainslie, J. Lee-Thorp, M. De Jong, Y. Zemlyanskiy, F. Lebrón, and S. Sanghai Gqa: training generalized multi-query transformer models from multi-head checkpoints. arXiv preprint arXiv:2305.13245. 引用于: §1.

[^3]: T. Brown, B. Mann, N. Ryder, M. Subbiah, J. D. Kaplan, P. Dhariwal, A. Neelakantan, P. Shyam, G. Sastry, A. Askell, et al. Language models are few-shot learners. Advances in neural information processing systems 33, pp. 1877–1901. 引用于: §1.

[^4]: Y. Chen, Y. Zhang, Y. Liu, K. Yuan, and Z. Wen A memory efficient randomized subspace optimization method for training large language models. arXiv preprint arXiv:2502.07222. 引用于: §1.

[^5]: B. Chmiel, M. Fishman, R. Banner, and D. Soudry FP4 all the way: fully quantized training of llms. arXiv preprint arXiv:2505.19115. 引用于: §1.

[^6]: T. Dao, D. Y. Fu, S. Ermon, A. Rudra, and C. Ré FlashAttention: fast and memory-efficient exact attention with IO-awareness. In Advances in Neural Information Processing Systems (NeurIPS), 引用于: §4.2.

[^7]: A. Dubey, A. Jauhri, A. Pandey, A. Kadian, A. Al-Dahle, A. Letman, A. Mathur, A. Schelten, A. Yang, A. Fan, et al. The llama 3 herd of models. arXiv e-prints, pp. arXiv–2407. 引用于: §1, §5.1.

[^8]: FairScale authors FairScale: a general purpose modular pytorch library for high performance and large scale training. 注: [https://github.com/facebookresearch/fairscale](https://github.com/facebookresearch/fairscale) 引用于: §2.

[^9]: E. Gabriel, G. E. Fagg, G. Bosilca, T. Angskun, J. J. Dongarra, J. M. Squyres, V. Sahay, P. Kambadur, B. Barrett, A. Lumsdaine, et al. Open mpi: goals, concept, and design of a next generation mpi implementation. In European Parallel Virtual Machine/Message Passing Interface Users' Group Meeting, pp. 97–104. 引用于: §1.

[^10]: A. Han, J. Li, W. Huang, M. Hong, A. Takeda, P. K. Jawanpuria, and B. Mishra SLTrain: a sparse plus low rank approach for parameter and memory efficient pretraining. Advances in Neural Information Processing Systems 37, pp. 118267–118295. 引用于: §1, §2.

[^11]: J. Hoffmann, S. Borgeaud, A. Mensch, E. Buchatskaya, T. Cai, E. Rutherford, D. d. L. Casas, L. A. Hendricks, J. Welbl, A. Clark, et al. Training compute-optimal large language models. arXiv preprint arXiv:2203.15556. 引用于: §1.

[^12]: E. J. Hu, Y. Shen, P. Wallis, Z. Allen-Zhu, Y. Li, S. Wang, L. Wang, W. Chen, et al. Lora: low-rank adaptation of large language models.. ICLR 1 (2), pp. 3. 引用于: §2.

[^13]: Y. Huang, Y. Cheng, A. Bapna, O. Firat, D. Chen, M. Chen, H. Lee, J. Ngiam, Q. V. Le, Y. Wu, et al. Gpipe: efficient training of giant neural networks using pipeline parallelism. Advances in neural information processing systems 32. 引用于: §1, §2.

[^14]: R. A. Jacobs, M. I. Jordan, S. J. Nowlan, and G. E. Hinton Adaptive mixtures of local experts. Neural computation 3 (1), pp. 79–87. 引用于: §1.

[^15]: C. Jin, Z. Jiang, Z. Bai, Z. Zhong, J. Liu, X. Li, N. Zheng, X. Wang, C. Xie, Q. Huang, et al. Megascale-moe: large-scale communication-efficient training of mixture-of-experts models in production. arXiv preprint arXiv:2505.11432. 引用于: §2.

[^16]: M. I. Jordan and R. A. Jacobs Hierarchical mixtures of experts and the em algorithm. Neural computation 6 (2), pp. 181–214. 引用于: §1.

[^17]: S. R. Kamalakara, A. Locatelli, B. Venkitesh, J. Ba, Y. Gal, and A. N. Gomez Exploring low rank training of deep neural networks. arXiv preprint arXiv:2209.13569. 引用于: §2.

[^18]: J. Kaplan, S. McCandlish, T. Henighan, T. B. Brown, B. Chess, R. Child, S. Gray, A. Radford, J. Wu, and D. Amodei Scaling laws for neural language models. arXiv preprint arXiv:2001.08361. 引用于: §1.

[^19]: M. Khodak, N. Tenenholtz, L. Mackey, and N. Fusi Initialization and regularization of factorized neural layers. arXiv preprint arXiv:2105.01029. 引用于: §2.

[^20]: B. Kong, J. Liang, Y. Liu, R. Deng, and K. Yuan CR-net: scaling parameter-efficient training with cross-layer low-rank structure. arXiv preprint arXiv:2509.18993. 引用于: §1, §2.

[^21]: V. A. Korthikanti, J. Casper, S. Lym, L. McAfee, M. Andersch, M. Shoeybi, and B. Catanzaro Reducing activation recomputation in large transformer models. Proceedings of Machine Learning and Systems 5, pp. 341–353. 引用于: §1.

[^22]: J. Lang, F. Chen, H. Fan, H. Zhou, Y. Wang, and J. Huan End‐to‐end llm training on instance clusters with over 100 nodes using aws trainium. 注: Amazon Web Services Machine Learning BlogAvailable online: [https://aws.amazon.com/blogs/machine-learning/end-to-end-llm-training-on-instance-clusters-with-over-100-nodes-using-aws-trainium/](https://aws.amazon.com/blogs/machine-learning/end-to-end-llm-training-on-instance-clusters-with-over-100-nodes-using-aws-trainium/) (accessed Oct 2025) 引用于: §5.2.

[^23]: D. Lepikhin, H. Lee, Y. Xu, D. Chen, O. Firat, Y. Huang, M. Krikun, N. Shazeer, and Z. Chen GShard: scaling giant models with conditional computation and automatic sharding. External Links: 2006.16668 引用于: §2.

[^24]: J. Li, L. Yin, L. Shen, J. Xu, L. Xu, T. Huang, W. Wang, S. Liu, and X. Wang Lost: low-rank and sparse pre-training for large language models. arXiv preprint arXiv:2508.02668. 引用于: §1, §2.

[^25]: V. Lialin, N. Shivagunde, S. Muckatira, and A. Rumshisky Relora: high-rank training through low-rank updates. arXiv preprint arXiv:2307.05695. 引用于: §1, §2.

[^26]: W. Liang, T. Liu, L. Wright, W. Constable, A. Gu, C. Huang, I. Zhang, W. Feng, H. Huang, J. Wang, et al. TorchTitan: one-stop pytorch native solution for production ready llm pre-training. arXiv preprint arXiv:2410.06511. 引用于: §1.

[^27]: D. Liu, Z. Yan, X. Yao, T. Liu, V. Korthikanti, E. Wu, S. Fan, G. Deng, H. Bai, J. Chang, et al. Moe parallel folding: heterogeneous parallelism mappings for efficient large-scale moe model training with megatron core. arXiv preprint arXiv:2504.14960. 引用于: §2.

[^28]: Z. Liu, R. Zhang, Z. Wang, Z. Yang, P. Hovland, B. Nicolae, F. Cappello, and Z. Zhang Cola: compute-efficient pre-training of llms via low-rank activation. arXiv preprint arXiv:2502.10940. 引用于: §1, §2, §4.4, §5.2, §5.2.

[^29]: S. Loeschcke, M. Toftrup, M. Kastoryano, S. Belongie, and V. Snæbjarnarson LoQT: low-rank adapters for quantized pretraining. Advances in Neural Information Processing Systems 37, pp. 115282–115308. 引用于: §1.

[^30]: A. S. Luccioni, S. Viguier, and A. Ligozat Estimating the carbon footprint of bloom, a 176b parameter language model. Journal of machine learning research 24 (253), pp. 1–15. 引用于: §1.

[^31]: P. Micikevicius, D. Stosic, N. Burgess, M. Cornea, P. Dubey, R. Grisenthwaite, S. Ha, A. Heinecke, P. Judd, J. Kamalu, et al. Fp8 formats for deep learning. arXiv preprint arXiv:2209.05433. 引用于: §1.

[^32]: D. Narayanan, A. Harlap, A. Phanishayee, V. Seshadri, N. R. Devanur, G. R. Ganger, P. B. Gibbons, and M. Zaharia PipeDream: generalized pipeline parallelism for dnn training. In Proceedings of the 27th ACM symposium on operating systems principles, pp. 1–15. 引用于: §1, §2.

[^33]: D. Narayanan, M. Shoeybi, J. Casper, P. LeGresley, M. Patwary, V. Korthikanti, D. Vainbrand, P. Kashinkunti, J. Bernauer, B. Catanzaro, et al. Efficient large-scale language model training on gpu clusters using megatron-lm. In Proceedings of the international conference for high performance computing, networking, storage and analysis, pp. 1–15. 引用于: §2.

[^34]: H. Peng, K. Wu, Y. Wei, G. Zhao, Y. Yang, Z. Liu, Y. Xiong, Z. Yang, B. Ni, J. Hu, et al. Fp8-lm: training fp8 large language models. arXiv preprint arXiv:2310.18313. 引用于: §1.

[^35]: P. Qi, X. Wan, G. Huang, and M. Lin Zero bubble pipeline parallelism. arXiv preprint arXiv:2401.10241. 引用于: §1.

[^36]: S. Rajbhandari, J. Rasley, O. Ruwase, and Y. He Zero: memory optimizations toward training trillion parameter models. In SC20: International Conference for High Performance Computing, Networking, Storage and Analysis, pp. 1–16. 引用于: §2.

[^37]: S. Rajbhandari, O. Ruwase, J. Rasley, S. Smith, and Y. He Zero-infinity: breaking the gpu memory wall for extreme scale deep learning. In Proceedings of the international conference for high performance computing, networking, storage and analysis, pp. 1–14. 引用于: §2.

[^38]: J. Rasley, S. Rajbhandari, O. Ruwase, and Y. He Deepspeed: system optimizations enable training deep learning models with over 100 billion parameters. In Proceedings of the 26th ACM SIGKDD international conference on knowledge discovery & data mining, pp. 3505–3506. 引用于: §1, §2.

[^39]: J. Ren, S. Rajbhandari, R. Y. Aminabadi, O. Ruwase, S. Yang, M. Zhang, D. Li, and Y. He $\{$ zero-Offload $\}$: democratizing $\{$ billion-scale $\}$ model training. In 2021 USENIX Annual Technical Conference (USENIX ATC 21), pp. 551–564. 引用于: §2.

[^40]: J. Sanders, L. Emberson, and Y. Edelman What did it take to train grok 4?. 注: Accessed: 2025-10-25 External Links: [Link](https://epoch.ai/data-insights/grok-4-training-resources) 引用于: §1.

[^41]: Y. Shamshoum, N. Hodos, Y. Sieradzki, and A. Schuster CompAct: compressed activations for memory-efficient llm training. arXiv preprint arXiv:2410.15352. 引用于: §1.

[^42]: N. Shazeer, Y. Cheng, N. Parmar, D. Tran, A. Vaswani, P. Koanantakool, P. Hawkins, H. Lee, M. Hong, C. Young, R. Sepassi, and B. Hechtman Mesh-TensorFlow: deep learning for supercomputers. In Neural Information Processing Systems, 引用于: §2.

[^43]: N. Shazeer Fast transformer decoding: one write-head is all you need. arXiv preprint arXiv:1911.02150. 引用于: §1.

[^44]: Y. Sheng, S. Cao, D. Li, C. Hooper, N. Lee, S. Yang, C. Chou, B. Zhu, L. Zheng, K. Keutzer, et al. Slora: scalable serving of thousands of lora adapters. Proceedings of Machine Learning and Systems 6, pp. 296–311. 引用于: §2.

[^45]: M. Shoeybi, M. Patwary, R. Puri, P. LeGresley, J. Casper, and B. Catanzaro Megatron-lm: training multi-billion parameter language models using model parallelism. arXiv preprint arXiv:1909.08053. 引用于: §1, §2, §5.2.

[^46]: S. Singh, O. Ruwase, A. A. Awan, S. Rajbhandari, Y. He, and A. Bhatele A hybrid tensor-expert-data parallelism approach to optimize mixture-of-experts training. In Proceedings of the 37th International Conference on Supercomputing, pp. 203–214. 引用于: §2.

[^47]: N. Tazi, F. Mom, H. Zhao, P. Nguyen, M. Mekkouri, L. Werra, and T. Wolf The ultra-scale playbook: training llms on gpu clusters. Hugging Face, February2025.\[Online\]. Available: https://huggingface./ co …. 引用于: §1, §4.5.

[^48]: D. W. Walker and J. J. Dongarra MPI: a standard message passing interface. Supercomputer 12, pp. 56–68. 引用于: §1.

[^49]: S. Wang, B. Z. Li, M. Khabsa, H. Fang, and H. Ma Linformer: self-attention with linear complexity. arXiv preprint arXiv:2006.04768. 引用于: §1.

[^50]: X. Wang, Y. Zheng, Z. Wan, and M. Zhang SVD-LLM: truncation-aware singular value decomposition for large language model compression. In International Conference on Learning Representations (ICLR), External Links: [Link](https://openreview.net/forum?id=LNYIUouhdt) 引用于: §5.2.

[^51]: B. Workshop, T. L. Scao, A. Fan, C. Akiki, E. Pavlick, S. Ilić, D. Hesslow, R. Castagné, A. S. Luccioni, F. Yvon, et al. Bloom: a 176b-parameter open-access multilingual language model. arXiv preprint arXiv:2211.05100. 引用于: §5.1.

[^52]: H. Xi, C. Li, J. Chen, and J. Zhu Training transformers with 4-bit integers. Advances in Neural Information Processing Systems 36, pp. 49146–49168. 引用于: §1.

[^53]: Y. Xu, H. Lee, D. Chen, B. Hechtman, Y. Huang, R. Joshi, M. Krikun, D. Lepikhin, A. Ly, M. Maggioni, et al. GSPMD: general and scalable parallelization for ml computation graphs. arXiv preprint arXiv:2105.04663. 引用于: §2.

[^54]: Z. Yang, Z. Liu, S. Choudhary, X. Xie, C. Gao, S. Kunzmann, and Z. Zhang Comera: computing-and memory-efficient training via rank-adaptive tensor optimization. Advances in Neural Information Processing Systems 37, pp. 77200–77225. 引用于: §1.

[^55]: J. Yuan, H. Gao, D. Dai, J. Luo, L. Zhao, Z. Zhang, Z. Xie, Y. Wei, L. Wang, Z. Xiao, et al. Native sparse attention: hardware-aligned and natively trainable sparse attention. arXiv preprint arXiv:2502.11089. 引用于: §1.

[^56]: S. J. P. Zhanfeng Mo Parameter and memory efficient pretraining via low-rank riemannian optimization. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=i0zzO7Hslk) 引用于: §1, §2, §5.2.

[^57]: R. Zhang, Z. Liu, Z. Wang, and Z. Zhang LaX: boosting low-rank training of foundation models via latent crossing. arXiv preprint arXiv:2505.21732. 引用于: §1, §2, §5.2, §5.2.

[^58]: S. Zhang, S. Roller, N. Goyal, M. Artetxe, M. Chen, S. Chen, C. Dewan, M. Diab, X. Li, X. V. Lin, et al. Opt: open pre-trained transformer language models. arXiv preprint arXiv:2205.01068. 引用于: §5.1.

[^59]: J. Zhao, Z. Zhang, B. Chen, Z. Wang, A. Anandkumar, and Y. Tian Galore: memory-efficient llm training by gradient low-rank projection. arXiv preprint arXiv:2403.03507. 引用于: §1.

[^60]: Y. Zhao, A. Gu, R. Varma, L. Luo, C. Huang, M. Xu, L. Wright, H. Shojanazeri, M. Ott, S. Shleifer, et al. Pytorch fsdp: experiences on scaling fully sharded data parallel. arXiv preprint arXiv:2304.11277. 引用于: §2.

[^61]: H. Zhu, Z. Zhang, W. Cong, X. Liu, S. Park, V. Chandra, B. Long, D. Z. Pan, Z. Wang, and J. Lee Apollo: sgd-like memory, adamw-level performance. arXiv preprint arXiv:2412.05270. 引用于: §1.
