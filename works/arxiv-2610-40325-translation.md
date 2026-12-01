---
title: 如何循环你的 Transformer：循环缩放、专用化与并行推理
sourceTitle: "How to Loop Your Transformer: Loop Scaling, Specialization, and Parallel Inference"
sourceUrl: https://arxiv.org/abs/2610.40325
sourceAuthor: Chanakya Ekbote, Artidoro Pagnoni, Devendra Singh Sachan, Shruti Bhosale, Mike Lewis, Maryam Fazel-Zarandi, Shashank Rajput, Sujan Kumar Gonugondla
sourcePublishedAt: 2026-10-29
translationMethod: refined
language: zh-CN
sourceFigureCount: 200
sourceFigureNote: "原文 135 个 figure，由 200 个图形对象（SVG/PNG）构成；15 张为四联图、10 张为双联图。全部 200 个对象已本地化并以 fid 命名，译文正文中 200 处图片引用与之一一对应。"
sourceDefinitionCount: 16
sourceAlgorithmCount: 2
pipelineRunId: 20261201-arxiv-2610-40325
pipelineSource: baoyu-url-to-markdown + arXiv HTML v1 + PDF（149 页）
---

# 如何循环你的 Transformer：循环缩放、专用化与并行推理

> **译者说明**　本文为 arXiv:2610.40325v1 的中文全文档案。正文 §1–§6、附录 A–D 与附录 J（局限性）逐节全译；附录 E–I 属追加实验扫描（127 张图），按实验组归并，保留每张图的完整图注与全部图形对象。原文共 200 个图形对象（135 个 figure），其中 187 个在附录，已折叠为各图的分面以保持可读性。原文 16 个定义框、2 个算法框与 6 个"实践要点"框均由 MathML/foreignObject 渲染，标准导出会整块丢失，本档案已逐一从原始 HTML 还原。所有公式保留 LaTeX 原貌。

## 1 引言

![图 1](./imgs/arxiv-2610-40325/S1.F1.svg)

图 1：循环可以提升数据效率与计算效率（在过训练区间内），同时保持下游质量。我们比较了基线（无循环）、标准循环（顺序重复施加同一 Transformer），以及我们的改进版本并行循环 Transformer（Parallel Loop Transformer，PLT）[^33] 与循环 Transformer（Looped Transformers）。**左图**：对在 TPP 10–160 范围内训练的 1B 模型，所有循环方法达到给定 DCLM [^18] 每字节比特数（bits-per-byte，BPB）所需的训练 token 都少于拟合的基线，其中改进后的 PLT 变体带来的相对数据效率增益最大。**中图**：对 100M 到 1B 的各个模型规模，我们比较了以 TPP $=160$ 训练的基线与以 TPP $=80$ 训练的两循环模型。所有循环方法达到给定 DCLM BPB 所需的训练 FLOPs 都少于拟合的基线，且改进的 PLT 与循环变体比标准循环更高效。**右图**：对 TPP 10–160 范围内的 1B 模型，循环在八项推理与问答任务上保持或提升了平均 NLL 排序准确率；改进后的 PLT 变体追平或超过标准循环。效率计算方式与任务级结果见附录 D。

Transformer 模型中的循环通过把同一个 Transformer（或其选定部分）重复施加到 token 表示上来复用权重，使模型表现得像一个更深的网络，而不必在每一"深度"上另存一套参数 [^9] [^26] [^10]。当模型规模受限时，这让循环颇具吸引力；但额外的深度并非免费：每个额外的循环仍然必须被执行。因此，一个在参数上高效的设计，未必在训练算力上高效。既有工作已反映出这一权衡：重复的共享计算可以挽回一部分额外深度带来的收益，而当训练算力受限时，增加独立参数化的层可能更可取 [^27] [^22]。

然而，随着循环次数增加，同样的权重复用又引出另一个问题。在普通循环中，每个循环都施加同一套权重，尽管靠后的循环所作用的表示已经被转换过多次。这暗示，完全共享权重可能会随循环加深而收益递减。已有工作通过为每次循环迭代分配一个不同的低秩适配器、同时保持主 Transformer 权重共享的方式放松了这一约束 [^2]。

循环 Transformer 在自回归生成时还面临另一个独立问题：一个 token 的每个循环仍然依赖前一个循环的输出，模型必须一个接一个地执行它们，从而增加了生成每个 token 所需的串行计算量。并行循环 Transformer（Parallel Loop Transformers，PLT）通过跨相邻 token 位置把隐状态从一个循环传到下一个循环，重新组织了这一依赖关系，使多个循环阶段可以在解码期间并行求值 [^33]。这一改动改变了每个循环可用的信息，近期工作报告称，随着并行循环数增加，增益可能下降 [^34]。这留下一个未决问题：为了让并行循环在更大的循环深度下仍然有效，移位转移（shifted transition）必须保留哪些信息？

综合来看，这些研究表明循环不是单一的设计选择，而是一组相互耦合的权衡。重复模型的更多部分可以更好地利用固定参数预算，但需要更多训练算力；在更多循环间复用同一套权重会让完全共享越来越受限；而改变循环间的依赖关系可以在并行化顺序循环的同时改变每个循环可用的信息。这些权衡还可能随模型规模与训练预算而变化。尽管已有工作在不同设定下研究过这些选择，但哪些结论可以推广、这些选择之间如何相互作用，仍然不清楚。因此，我们在一个共同的从零训练设定下、跨模型规模与训练预算来研究它们，并提出：

> **在模型规模、训练算力与自回归推理的约束下，应当如何对 Transformer 层进行循环？**

我们通过一项对从零训练的稠密仅解码器 Transformer 的受控研究来回答这个问题。实验覆盖最大 1B 参数的模型、最多 155B 训练 token、最多 $\mathbf{1.07\times 10^{21}}$ 训练 FLOPs，以及最多 $\mathbf{32}$ 次循环。我们围绕循环的三个相互关联的方面来组织这项研究：

**主要贡献**

1. **我们刻画了"在何处循环"与"循环多少次"。** 我们比较不同的循环设计，并在每种设计下改变循环次数。我们发现：在固定参数预算下，循环整个 Transformer 能获得最好的质量；而当训练 FLOPs 受限时，循环网络中部一段连续的 Transformer 层能带来更好的回报。我们还发现，增加更多循环并非一致有利：增益最终会饱和、反转，或变得不稳定（小节 3.2）。

2. **我们说明了循环专用化在何时变得有用。** 我们把跨循环的完全权重共享与小的循环专属低秩适配器作比较——后者让每个循环学到略有不同的变换。这些适配器在循环数较少时只带来有限增益，但随着同一套权重被复用于更多循环，它们会变得一致地更有用（小节 3.3）。

3. **我们提出了小的修改，用以改进层栈循环与 PLT。** 我们研究并行循环 Transformer（PLT）（Wu et al., 2025），它改变了循环之间的依赖关系，使其计算可以在自回归解码期间并行化。在我们的设定中直接套用 PLT 并不能保住循环带来的增益：随着循环数增加，质量可能反而下降。我们发现，保留当前 token 的表示、分别对其进行归一化并对循环状态归一化，以及控制二者的组合方式，能显著改进 PLT。经过这些改动，并行循环可以超过全 Transformer 循环，同时保留可并行的解码依赖。把类似改动施加到标准循环上，会进一步提升全 Transformer 循环，说明这一修正的价值不限于并行设定（小节 3.4）。

## 2 背景与方法

### 2.1 循环 Transformer 的不同方式

我们通过改变"模型的哪些部分被循环"以及"循环施加的顺序"来考虑几种循环 Transformer 的方式。在*全栈循环*（Full-Stack Looping）中，最后一个 Transformer 块的输出被送回第一个块，因此每一轮循环都会再次施加整个 Transformer 块栈。在*逐层循环*（Per-Layer Looping）中，每个 Transformer 块的输出在进入下一个 Transformer 块之前，先被送回同一个块完成全部循环。我们还考虑只循环模型中部一段连续的 Transformer 块。在*中栈循环*（Middle-Stack Looping）中，该区域最后一个块的输出被送回第一个块，即把中间这些块作为一组来循环。在*中层循环*（Middle-Layer Looping）中，中部区域内的每个 Transformer 块在进入下一个块之前先完成自身的循环。该区域之外的 Transformer 块只施加一次。最后，我们改变 Transformer 块中被循环的部分：整个块、仅注意力、仅 MLP，或注意力与 MLP 各自独立。详见 图 2 与小节 B.1。

### 2.2 循环专用化

在标准的 Transformer 循环中，每个循环都使用同一套 Transformer 权重。这使参数存储保持较低，但可能限制靠后的循环能学到什么，因为它们所作用的是已被先前循环转换过的表示。为每个循环分配一套独立权重可以解除这一约束，但也会放弃循环带来的大部分参数节省。我们改用低秩适配器（Low-Rank Adaptation，LoRA）[^13] 为每个循环配一个小的循环专属适配器，同时保持主 Transformer 权重共享，具体定义见小节 2.2。我们称之为*循环专用化*（loop-specific specialization）。

**定义 1：循环专属低秩适配器（Loop-Specific Low-Rank Adapter）。** 对一个在各循环间共享的权重矩阵 $\bm{W}\in\mathbb{R}^{d_{\mathrm{out}}\times d_{\mathrm{in}}}$，循环 $\ell$ 使用

$\bm{W}^{(\ell)}=\bm{W}+\frac{\alpha}{r}\bm{B}^{(\ell)}\bm{A}^{(\ell)}$

其中 $\bm{A}^{(\ell)}\in\mathbb{R}^{r\times d_{\mathrm{in}}}$ 与 $\bm{B}^{(\ell)}\in\mathbb{R}^{d_{\mathrm{out}}\times r}$ 是为循环 $\ell$ 专门学习的。

我们还评估了参数化与组合这些循环专属低秩适配器的其他方式；详见 图 4 与小节 B.2。

### 2.3 在推理期间并行化循环

在普通循环中，每个 token 依次经过每一个循环：循环 $\ell$ 接收的是循环 $\ell-1$ 所产生的、同一个 token 的表示。因此，循环 $\ell$ 必须等循环 $\ell-1$ 结束才能开始。并行循环 Transformer（PLT）[^33] 通过*跨循环并行*（Cross-Loop Parallelism，CLP）改变了这一依赖关系。CLP 不在同一 token 位置上传递隐状态，而是在前一个 token 位置上传入上一循环的状态。由于这些"前一 token 的状态"在自回归解码期间已经可用，当前 token 的全部循环计算就可以同时求值。为使这一依赖（CLP）的表述精确，令 $\bm{e}_{n}$ 表示 token $n$ 的嵌入，令 $\bm{b}_{n}^{(\ell)}$ 与 $\bm{h}_{n}^{(\ell)}$ 分别表示循环 $\ell$ 的输入与输出，并令 $\mathcal{F}_{\theta}$ 表示权重在各循环间共享的 Transformer。

**定义 2：跨循环并行（Cross-Loop Parallelism，CLP）。** 第一个循环接收当前 token 的嵌入，$\bm{b}_{n}^{(1)}=\bm{e}_{n}$。其后每个循环接收当前 token 的嵌入，连同前一循环为前一个 token 产生的状态：

$\bm{b}_{n}^{(\ell)}=\bm{e}_{n}+\bm{h}_{n-1}^{(\ell-1)},\qquad \bm{h}_{n}^{(\ell)}=\mathcal{F}_{\theta}\!\left(\bm{b}_{n}^{(\ell)}\right)$

原始 PLT 将 CLP 与两种减少 KV 缓存内存的机制结合：*KV 共享*与*门控滑动窗口注意力*（G-SWA）。*KV 共享*让靠后的循环复用第一个循环产生的完整 KV 缓存，而不必为每个循环各存一份完整缓存。每个靠后的循环还保留一个小的本地滑动窗口缓存，而*门控滑动窗口注意力*（gated sliding-window attention，G-SWA）把来自共享缓存与本地缓存的注意力输出组合起来。在我们的实验中，我们把 CLP、KV 共享与 G-SWA 分开，以独立研究它们各自的作用。详见 图 6 与小节 B.3。


## 3 实验

### 3.1 实验设置

我们训练 70M、100M、200M、300M、500M 与 1B 参数规模的模型，分别包含 4、6、8、10、12 与 16 个存储的 Transformer 层。训练预算从每参数 10 到 160 个 token（TPP）。所有模型使用同一份由自然语言、代码、数学与科学内容构成的预训练混合数据，数据来源、采样分布、预处理、分词器与训练设置在各类架构间保持一致。我们使用 DCLM Baseline 1.0 验证集 [^18] 的一个固定子集（约 4,100 万 token）作为语言建模质量的主要度量，并报告每字节比特数（BPB；越低越好）。为检验在 DCLM 上观察到的趋势是否在其他数据上成立，我们还在其他语言建模语料以及更广的数学、代码、推理与问答基准上评测。这些结果，连同完整的模型配置、训练细节、评测协议与任务级结果，都在附录中给出（见附录 C）。

### 3.2 哪些循环形式有效，以及在何时有效？

![图 2](./imgs/arxiv-2610-40325/S3.F2.png)

图 2：循环设计：重复什么、在何处重复、以什么顺序重复。上图：被循环的组件可以是完整的 Transformer 块、仅注意力、仅 MLP，或注意力与 MLP 各自独立。下图：全栈循环把完整 Transformer 遍历 $L$ 次，而逐层循环让每个 Transformer 块在进入下一个块之前完成 $L$ 次。

在模型规模固定的前提下，决定循环 Transformer 的哪些组件、以何种顺序循环、循环多少次，存在很大的设计空间。我们考察这些选择中哪些能提升模型质量，以及它们的作用是否取决于模型规模与训练预算。我们在从 70M 到 500M 参数的五个稠密模型规模、最高 160 的每参数 token 数（TPP）以及可得到的循环因子 $L\in\{2,4,8,16,32\}$ 上比较了七种设计（图 2）。在每个模型规模上，我们考虑两类实验：约束（a）训练数据总量（即固定 TPP），或约束（b）训练总计算量（即固定 FLOP 预算）。我们的主要指标是 DCLM 验证集每字节比特数（BPB；越低越好）。图 3 给出 100M 与 500M 规模下的结果。完整扫描与针对性的 1B 比较见附录 E。

**循环的收益与限度。** 在中等循环因子（$L\leq 16$）下，循环在所评估的各种设计、模型规模与 TPP 设定上都提升了质量：相对于对应的无循环模型，增大循环因子 $L$ 会降低 DCLM BPB（图 3）。然而边际增益随 $L$ 增大而递减，在 $L$ 非常大时性能最终退化。这一效应在延伸到 $L=32$ 的 70M 与 100M 扫描中最为明显。这些增益开始饱和或反转的位置同时取决于循环策略与 TPP。在较高 TPP 下，增大 $L$ 带来的增益更一致；而较低 TPP 的运行往往更早饱和或回退。将注意力与 MLP 独立循环的策略随 $L$ 增大而急剧退化，而*全栈循环*与*中栈循环*在更宽的 $L$ 范围内避免了回退（图 13）。此外，各循环策略的相对表现会随模型规模变化：循环的收益随模型规模增大而持续存在，同时最强的几种策略变得更稳定。在 100M 与 200M 上，取决于 TPP，*逐层循环*与*中栈循环*在使用较小 $L\leq 2$ 时可以与*全栈循环*相竞争。在 300M 尤其是 500M 上，*全栈循环*与*中栈循环*在各种 TPP 设定与循环因子下都表现良好，且随着 TPP 提高，*全栈循环*取得最低 BPB（图 14）。200M–500M 的扫描只延伸到 $L=8$、1B 的扫描只到 $L=4$，因为循环的计算代价随 $L$ 线性增长。在这些范围内，我们仍观察到随 $L$ 增加的相对改进递减（1B 的消融见 图 45 与 图 46）。把性能看作训练总 FLOPs 的函数来比较，可以看出某些循环策略比其他策略更有效地利用算力。在较低训练 FLOP 预算下，*中栈循环*对额外算力给出最好的回报；而当算力不再是约束时，*全栈循环*可以达到更低的绝对 BPB，如图 3 与 图 46 所示。

请注意，类似趋势在更多模型规模与评测数据集上也成立（附录 E）。增加循环带来的收益递减引出一个自然的问题：在各循环间共享完全相同的权重，是否会限制进一步的改进？我们在小节 3.3 中研究这个问题。

![图 3](./imgs/arxiv-2610-40325/S3.F3.svg)

图 3：在固定参数数量与训练数据预算下，全栈循环更受青睐；而在 FLOP 受限时，中栈循环更受青睐。图中给出 100M 与 500M 模型的 DCLM 验证 BPB 随循环次数或训练总 FLOPs 的变化。每个面板都固定模型规模与训练数据预算，因此差异反映的是各策略如何利用循环所引入的额外计算。全栈循环的优势在更大的模型规模与训练预算下更加明显。循环较少的*中栈循环*在算力有限时取得更低的 BPB，而在算力更充足时*全栈循环*可以达到更低的 BPB。增加循环次数并不能无限提升质量：100M 的结果在循环更多时出现饱和、回退与不稳定。BPB 越低越好；红色三角表示不稳定或被裁剪的运行。

### 3.3 循环何时应当专用化？

![图 4](./imgs/arxiv-2610-40325/S3.F4.svg)

图 4：在循环间改变权重的三种方式。所有设计都保留同一组基础权重。循环 LoRA 为每个循环给出各自独立的低秩更新；循环矩阵学习一个 $L\times L$ 的混合矩阵，把各低秩分量分配给不同循环；循环 Softmax 以学习到的分数矩阵对这些系数做归一化。

我们现在考察"要求每个循环复用同一套权重"是否限制了模型质量。为此，我们在两种极端之间寻找中间地带：一端是标准循环模型中的完全权重共享，另一端是更深模型中每一层都使用独立权重。在我们的主要实验中采用*全栈循环*，因为它一般能给出最强的绝对改进；不过所提出的方法适用于任何循环设计，我们在附录 F 中用其他设计做了评估。图 4 展示了引入循环专属适配器的三种方式。给定在 $L$ 个循环间共享的权重矩阵 $\bm{W}$，循环 $\ell\in\{1,\ldots,L\}$ 使用定义为 $\bm{W}^{(\ell)}=\bm{W}+\Delta\bm{W}^{(\ell)}$ 的循环专属权重。我们对 $\Delta\bm{W}^{(\ell)}$ 使用不同设计：*循环 LoRA*（Loop LoRA）为每个循环分配各自的低秩适配器，$\Delta\bm{W}^{(\ell)}=\bm{B}_{\ell}\bm{A}_{\ell}$；*循环矩阵*（Loop Matrix）学习一个无约束的混合矩阵 $\bm{M}\in\mathbb{R}^{L\times L}$，其中 $M_{\ell j}$ 控制低秩分量 $j$ 对循环 $\ell$ 的贡献：$\Delta\bm{W}^{(\ell)}=\sum_{j=1}^{L}M_{\ell j}\bm{B}_{j}\bm{A}_{j}$；*循环 Softmax*（Loop Softmax）用一个学习到的分数矩阵 $\bm{S}\in\mathbb{R}^{L\times L}$ 参数化这些系数，取 $M_{\ell j}=\operatorname{softmax}(\bm{S}_{\ell,:})_{j}$，从而让系数非负且归一化到和为 1。循环矩阵与循环 Softmax 可以组合多个低秩分量，提高每个循环专属适配器的有效秩与表达能力；见附录 F。在这些实验中，每个低秩分量的秩至多为 8。我们采用单位缩放（unit scaling），从初始化起联合训练共享权重与循环专属适配器，并把更新施加到每个 Transformer 块中的注意力与 MLP 权重上。与上一节相同，正文分析聚焦于 DCLM。图 5 给出 300M 模型在 TPP 40 与 100、$L\in\{2,4,8\}$ 下的结果。

**循环专用化的收益与代价。** 循环专用化带来的增益在 $L=2$ 时很有限，但在 $L\in\{4,8\}$ 时变得明显（图 5）。在三种专用化方案中，循环矩阵带来最大的改进，不过它们的相对差异小于相对未专用化循环基线的增益。因此在后续涉及循环专用化的实验中（包括小节 3.4 中的实验），我们默认使用循环矩阵。在 300M 上，这些专用化方法只把非嵌入参数量增加了 1.1–4.3%，而把模型深度翻倍则增加 51.4%。在可比的训练 FLOPs 下，深度翻倍的参照模型（棕色五边形）取得的 BPB 低于循环专用化模型。因此，循环专用化提供的是提升质量的*参数高效*途径，而不是*算力高效*途径。我们在 70M–200M 模型、TPP 10/40/100、针对性的 500M 与 1B 实验，以及小节 3.1 引入的下游数据集上观察到相同的总体趋势。完整结果见附录 F；对专用化方法更详尽的研究留待未来工作。循环专用化提升了质量，但并未改变一个事实：对每个生成的 token，各循环仍必须依次求值。

![图 5](./imgs/arxiv-2610-40325/S3.F5.svg)

图 5：循环专属修正随循环加深而变得更有用，同时只增加很少的参数。图中给出采用全栈循环、TPP 100 的 300M 模型的 DCLM BPB。左、中、右三个面板分别画出 BPB 随循环次数、非嵌入参数量与训练总 FLOPs 的变化。对数参数轴上的断点用于同时显示两个参数区间。FLOPs 包含修正项以及按 TPP 100 分配的训练 token。BPB 越低越好。


### 3.4 稳定 PLT 与循环

![图 6](./imgs/arxiv-2610-40325/S3.F6.svg)

图 6：PLT 把循环之间的连接跨 token 移了一位。在 token $n$ 上的循环 $\ell$ 接收当前 token 的嵌入，以及循环 $\ell-1$ 在 token $n-1$ 上的状态。为清晰起见省略了 KV 共享与 G-SWA。

循环提升了质量，但在自回归解码时要求各循环串行运行。PLT（小节 B.3）把循环之间的连接跨相邻 token 移位，使不同的循环可以并行运行（图 6）。然而在我们的实验中，PLT 的表现不如*全栈循环*（图 7）。我们考察这一质量损失究竟是 PLT 的固有局限，还是可以通过逐个组件地重建 PLT 来缓解。

![图 7](./imgs/arxiv-2610-40325/S3.F7.svg)

图 7：分别归一化可以找回移位转移所损失的大部分质量。图中给出 200M 模型在 TPP 40 与 80 下的 DCLM BPB。每个原始面板之后是其归一化版本。除"归一化相加"外，各归一化变体都使用独立的 RMS 归一化与固定的 50/50 混合。红星标记为便于可视化而裁剪的不稳定运行。BPB 越低越好。

![图 8](./imgs/arxiv-2610-40325/S3.F8.svg)

图 8：归一化移位 PLT 在 1B 上保住了循环的收益。图中给出 TPP 10、20、40、80 下的 DCLM BPB。移位与非移位 PLT 都使用独立的 RMS 归一化与秩为 8 的线性门控。在 $L=2$ 时，移位 PLT 紧密跟随非移位对照，并优于*全栈循环*；在 $L=4$ 时，它与非移位对照之间仍存在更明显的差距。BPB 越低越好。

**恢复并改进 PLT 质量。** 为定位质量退化的来源，我们逐个组件地重建 PLT。如图 6 所定义，CLP 把 $\bm{b}_{n}^{(\ell)}=\bm{e}_{n}+\bm{h}_{n-1}^{(\ell-1)}$ 传给循环 $\ell$，而我们的非移位对照使用 $\bm{b}_{n}^{(\ell)}=\bm{e}_{n}+\bm{h}_{n}^{(\ell-1)}$。因此非移位对照可以看作在每一轮循环重新加入当前 token 嵌入的*全栈循环*。从原始的移位 CLP 出发，我们加入 KV 共享与归一化 G-SWA 来重建*原始 PLT*（小节 B.3）。对于 200M 模型，在 TPP 40 与 80 下，*原始 PLT* 以及通过加入其组件形成的各种中间变体，都没有恢复*全栈循环*的性能。当循环次数较少（$L\leq 2$）时，这些移位变体的表现接近*基线（无循环）*；而原始移位 CLP 随循环次数增加甚至会变得更差。相反，非移位对照超过了*全栈循环*（图 7）。我们的实验揭示了第二个退化来源：当前 token 嵌入与前一 token 状态的 RMS 量级相差很大，而这种失配的程度随 TPP 设定与循环深度而变化（小节 G.2）。当两路输入直接相加时，量级更大的一路可能淹没另一路的贡献。为缓解这种失配，我们定义 $\hat{\bm{e}}_{n}=\operatorname{RMSNorm}(\bm{e}_{n})$ 与 $\hat{\bm{h}}_{n-1}^{(\ell-1)}=\operatorname{RMSNorm}(\bm{h}_{n-1}^{(\ell-1)})$，并用门控 $\bm{g}_{n}^{(\ell)}\in[0,1]^{d}$ 组合二者：$\bm{b}_{n}^{(\ell)}=\bm{g}_{n}^{(\ell)}\odot\hat{\bm{e}}_{n}+(\bm{1}-\bm{g}_{n}^{(\ell)})\odot\hat{\bm{h}}_{n-1}^{(\ell-1)}$。如图 7 所示，仅对两路输入施加 RMSNorm 再相加，效果不如控制它们的混合比例，说明二者的相对权重同样重要。图 7 中我们使用固定的等权混合 $\bm{g}_{n}^{(\ell)}=\tfrac{1}{2}\bm{1}$。在所评估的各种 TPP 设定、循环次数与 PLT 组件配置下，由此得到的、具备推理效率的移位变体都接近*全栈循环*的质量。经过归一化与门控的非移位对照也优于未归一化的非移位对照，并再次超过*全栈循环*。为每个循环单独维护 KV 缓存，在所评估的设计中质量最好；不过如*原始 PLT* 那样把 KV 共享与归一化 G-SWA 结合，在需要更少缓存存储的同时也能接近这一性能。300M 上的额外消融见小节 G.1。

**当前 token 嵌入比门控的具体形式更重要。** 上述分析使用固定门控 $\bm{g}_{n}^{(\ell)}=\tfrac{1}{2}\bm{1}$。为检验更具表达力的门控能否提升质量，我们比较了小节 G.3 中定义的四种替代方案：固定 50/50、标量、秩为 $8$ 的线性门控，以及秩为 $8$ 的 MLP 门控。它们在不同模型规模、TPP 设定与循环次数下表现相近，其中秩为 $8$ 的线性门控略好。后续实验中我们使用秩为 $8$ 的线性门控。它在各循环间共享，给非嵌入参数量带来的增加不足 $0.015\%$。我们在小节 G.4 中单独检验当前 token 嵌入的作用。去掉它会使移位 PLT 的表现不如*基线（无循环）*，并且有若干次运行发散。我们推测，在没有 $\bm{e}_{n}$ 的情况下，每个移位循环只能仅凭前一 token 的状态去推断当前 token。由于这一状态表示的是一个依赖上下文的预测，而非实际出现的 token，预测误差可能沿后续循环传播并跨 token 位置累积，导致质量退化或发散。重新引入 $\bm{e}_{n}$ 使每一轮循环都锚定在观测到的当前 token 上，从而限制这种累积。

**我们归一化后的移位 PLT 具备可扩展性。** 下文中，*归一化移位 PLT*（Normalized Shifted PLT）指我们修改后的设计，它使用前一 token 的隐状态并允许各循环并行运行；而*归一化非移位 PLT*（Normalized Unshifted PLT）使用当前 token 的隐状态，因而仍然是串行的。两种变体都对当前 token 嵌入与隐状态分别归一化，用秩为 $8$ 的线性门控组合它们，并为每个循环维护独立的 KV 缓存。与*原始 PLT* 不同，二者都不使用 KV 共享或 G-SWA。我们在 100M 到 1B 上评估这两种变体。在 1B、$L=2$ 时，*归一化移位 PLT* 在所显示的每个训练预算下都取得比*全栈循环*更低的 DCLM BPB，并与*归一化非移位 PLT* 紧密贴合（图 8）。在 $L=4$ 时，它仍与*全栈循环*相当，尽管它与*归一化非移位 PLT* 的差距有所扩大。相同趋势在 1B 的六个评测语料上都成立（小节 H.1）。跨模型规模、循环次数与 TPP 设定的额外扫描见小节 H.2 与小节 H.3。接下来我们考察循环的训练数据效率与训练 FLOP 效率。

**循环可以提升数据效率与 FLOP 效率。** 如图 1 所示，循环可以用比*基线（无循环）*更少的训练 token 达到给定的 DCLM BPB，说明循环可以部分替代额外的训练数据。数据效率并不自动意味着 FLOP 效率，因为每个循环都会为每个 token 增加计算。不过在所评估的过训练区间内，所需训练 token 的减少超过了这一额外开销：在 100M 到 1B 的各模型规模上，以 TPP 80 训练的两循环模型达到给定 BPB 所用的训练 FLOPs 少于以 TPP 160 训练的*基线*模型。这一优势并非在所有循环次数上都成立：尽管 $L=4$ 可以达到更低的绝对 BPB，它每单位训练 FLOP 带来的改进却更弱（小节 H.4）。

## 4 相关工作

既有工作从几个互补的角度研究循环。缩放研究考察在不同参数、数据与算力预算下，额外循环值多少——或通过缩放律，或通过比较共享循环与增加物理深度 [^22] [^27]。另一些工作探索在 Transformer 中引入循环的位置与方式的具体选择 [^5] [^35]。由于这些研究使用不同的循环设计，并在不同的资源约束下评估，很难把设计的影响与预算的影响分开。我们则在同一个稠密模型族内改变循环的位置与次数，并在参数约束与训练算力约束下同时评估这些选择。另一条工作线追问每个循环是否都应使用完全相同的权重。Relaxed Recursive Transformers [^2] 在把预训练 Transformer 转换为循环模型时，为每个循环配一小套额外参数。我们则从零开始联合训练循环 Transformer 及其循环专属适配器，并检验这些适配器是否会随循环次数增加而变得更有用。循环在自回归推理时还带来另一项挑战。在普通循环中，模型必须先完成一个 token 的一个循环才能开始下一个。并行循环 Transformer（PLT）通过跨相邻 token 位置移位信息来应对，使循环计算可以在解码期间并行化 [^33]。这一改动改变了每个循环可用的信息，近期工作报告称随着并行循环增多，增益可能减弱 [^34]。这就留下一个问题：随着循环次数增加，移位转移必须保留什么才能守住质量。我们发现，保留当前 token 嵌入，并分别对其与从前一 token 传入的状态做归一化，能在较大循环数下显著改进并行循环。因此，我们的工作在同一个设定下把循环的三个侧面联系起来：在何处循环以及循环多少、不同循环是否应使用完全相同的权重、以及如何在自回归推理时并行化循环。更详细的讨论见附录 A。

## 5 结论与未来方向

我们表明，循环是一个多维设计问题，必须同时权衡存储参数、训练 FLOPs、数据效率与推理效率。一个有前景的未来方向是寻找把 PLT 与投机解码（speculative decoding）结合的方法，以进一步降低推理延迟。另一个是发展一套理论，解释归一化与当前 token 嵌入重注入如何影响 PLT 的跨 token 循环与标准循环的同 token 循环各自的稳定性，并指出哪些区间更适于何种方案。

## 6 AI 使用声明

在本工作中，我们使用生成式 AI 工具（具体为 ChatGPT、Codex、Claude 与 Claude Code）协助写作、代码开发与编辑、调试以及辅助性检查。我们没有使用生成式 AI 工具来发展核心研究方法、提出主要研究假设、设计实验或解读实验结果。所有由 AI 生成或建议的文本与代码都经过作者审阅。AI 辅助编写的代码在用于所报告的实验前都经过了正确性测试与验证。所有方法与实验决策均由作者做出，分析与报告结果也由作者独立核验。我们对本工作的最终内容（包括在生成式 AI 工具协助下产生的任何文本、代码、论断或产物）承担全部责任。


## 参考文献

> 以下为原文 37 条文献，保留英文原貌（作者、标题、出处），仅去掉导出器附加的 `Cited by:` 回指行——回指在上文脚注中已由编号体现。

[^1]: J. Austin, A. Odena, M. Nye, M. Bosma, H. Michalewski, D. Dohan, E. Jiang, C. Cai, M. Terry, Q. Le, and C. Sutton Program synthesis with large language models. External Links: 2108.07732, [Link](https://arxiv.org/abs/2108.07732)

[^2]: S. Bae, A. Fisch, H. Harutyunyan, Z. Ji, S. Kim, and T. Schuster Relaxed recursive transformers: effective parameter sharing with layer-wise lora. In International Conference on Learning Representations, Vol. 2025, pp. 34282–34327.

[^3]: S. Bae, Y. Kim, R. Bayat, S. Kim, J. Ha, T. Schuster, A. Fisch, H. Harutyunyan, Z. Ji, A. Courville, et al. Mixture-of-recursions: learning dynamic recursive depths for adaptive token-level computation. Advances in Neural Information Processing Systems 38, pp. 96572–96617.

[^4]: Y. Bisk, R. Zellers, R. L. Bras, J. Gao, and Y. Choi PIQA: reasoning about physical commonsense in natural language. External Links: 1911.11641, [Link](https://arxiv.org/abs/1911.11641)

[^5]: Z. Cai, X. Zhu, Y. Dong, Y. He, and S. Arora T2MLR: transformer with temporal middle-layer recurrence. In Workshop on Latent & Implicit Thinking – Going Beyond CoT Reasoning, External Links: [Link](https://openreview.net/forum?id=fQbk1EQWBO)

[^6]: M. Chen, J. Tworek, H. Jun, Q. Yuan, H. P. D. O. Pinto, J. Kaplan, H. Edwards, Y. Burda, N. Joseph, G. Brockman, et al. Evaluating large language models trained on code. arXiv preprint arXiv:2107.03374.

[^7]: P. Clark, I. Cowhey, O. Etzioni, T. Khot, A. Sabharwal, C. Schoenick, and O. Tafjord Think you have solved question answering? try arc, the ai2 reasoning challenge. arXiv preprint arXiv:1803.05457.

[^8]: K. Cobbe, V. Kosaraju, M. Bavarian, M. Chen, H. Jun, L. Kaiser, M. Plappert, J. Tworek, J. Hilton, R. Nakano, et al. Training verifiers to solve math word problems. arXiv preprint arXiv:2110.14168.

[^9]: M. Dehghani, S. Gouws, O. Vinyals, J. Uszkoreit, and Ł. Kaiser Universal transformers. arXiv preprint arXiv:1807.03819.

[^10]: J. Geiping, S. M. McLeish, N. Jain, J. Kirchenbauer, S. Singh, B. R. Bartoldson, B. Kailkhura, A. Bhatele, and T. Goldstein Scaling up test-time compute with latent reasoning: a recurrent depth approach. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=S3GhJooWIC)

[^11]: D. Hendrycks, C. Burns, S. Basart, A. Zou, M. Mazeika, D. Song, and J. Steinhardt Measuring massive multitask language understanding. External Links: 2009.03300, [Link](https://arxiv.org/abs/2009.03300)

[^12]: D. Hendrycks, C. Burns, S. Kadavath, A. Arora, S. Basart, E. Tang, D. Song, and J. Steinhardt Measuring mathematical problem solving with the math dataset. arXiv preprint arXiv:2103.03874.

[^13]: E. J. Hu, Y. Shen, P. Wallis, Z. Allen-Zhu, Y. Li, S. Wang, L. Wang, and W. Chen Lora: low-rank adaptation of large language models. arXiv preprint arXiv:2106.09685.

[^14]: D. Ju, S. Roller, S. Sukhbaatar, and J. E. Weston Staircase attention for recurrent processing of sequences. Advances in neural information processing systems 35, pp. 13203–13213.

[^15]: B. J. Kim, K. Hayashi, S. Kamiya, M. Koyama, Y. Iwasawa, and Y. Matsuo Looped transformers with source-centered state evolution. arXiv preprint arXiv:2607.27656.

[^16]: A. Labovich Stability and generalization in looped transformers. arXiv preprint arXiv:2604.15259.

[^17]: R. Lee, J. Biloki, E. J. Hu, and J. May Sparse layers are critical to scaling looped language models. External Links: 2605.09165, [Link](https://arxiv.org/abs/2605.09165)

[^18]: J. Li, A. Fang, G. Smyrnis, M. Ivgi, M. Jordan, S. Gadre, H. Bansal, E. Guha, S. Keh, K. Arora, et al. Datacomp-lm: in search of the next generation of training sets for language models. Advances in Neural Information Processing Systems 37, pp. 14200–14282.

[^19]: I. Magnusson, A. Bhagia, V. Hofmann, L. Soldaini, A. H. Jha, O. Tafjord, D. Schwenk, E. Walsh, Y. Elazar, K. Lo, et al. Paloma: a benchmark for evaluating language model fit. Advances in Neural Information Processing Systems 37, pp. 64338–64376.

[^20]: S. Merity, C. Xiong, J. Bradbury, and R. Socher Pointer sentinel mixture models. arXiv preprint arXiv:1609.07843.

[^21]: T. Mihaylov, P. Clark, T. Khot, and A. Sabharwal Can a suit of armor conduct electricity? a new dataset for open book question answering. In Proceedings of the 2018 conference on empirical methods in natural language processing, pp. 2381–2391.

[^22]: H. Prairie, Z. Novack, T. Berg-Kirkpatrick, and D. Y. Fu Parcae: scaling laws for stable looped language models. In Third Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=pIBqtrqFeP)

[^23]: C. Raffel, N. Shazeer, A. Roberts, K. Lee, S. Narang, M. Matena, Y. Zhou, W. Li, and P. J. Liu Exploring the limits of transfer learning with a unified text-to-text transformer. Journal of machine learning research 21 (140), pp. 1–67.

[^24]: K. Sakaguchi, R. L. Bras, C. Bhagavatula, and Y. Choi WinoGrande: an adversarial winograd schema challenge at scale. External Links: 1907.10641, [Link](https://arxiv.org/abs/1907.10641)

[^25]: M. Sap, H. Rashkin, D. Chen, R. LeBras, and Y. Choi SocialIQA: commonsense reasoning about social interactions. External Links: 1904.09728, [Link](https://arxiv.org/abs/1904.09728)

[^26]: N. Saunshi, N. Dikkala, Z. Li, S. Kumar, and S. J Reddi Reasoning with latent thoughts: on the power of looped transformers. In International Conference on Learning Representations, Vol. 2025, pp. 14855–14881.

[^27]: K. Schwethelm, D. Rueckert, and G. Kaissis How much is one recurrence worth? iso-depth scaling laws for looped language models. External Links: 2604.21106, [Link](https://arxiv.org/abs/2604.21106)

[^28]: L. Soldaini, R. Kinney, A. Bhagia, D. Schwenk, D. Atkinson, R. Authur, B. Bogin, K. Chandu, J. Dumas, Y. Elazar, et al. Dolma: an open corpus of three trillion tokens for language model pretraining research. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 15725–15788.

[^29]: A. Talmor, J. Herzig, N. Lourie, and J. Berant CommonsenseQA: a question answering challenge targeting commonsense knowledge. External Links: 1811.00937, [Link](https://arxiv.org/abs/1811.00937)

[^30]: T. M. A. Team Mai-thinking-1: building a hill-climbing machine. Technical report Microsoft AI.

[^31]: Y. Wang, X. Ma, G. Zhang, Y. Ni, A. Chandra, S. Guo, W. Ren, A. Arulraj, X. He, Z. Jiang, et al. Mmlu-pro: a more robust and challenging multi-task language understanding benchmark. Advances in Neural Information Processing Systems 37, pp. 95266–95290.

[^32]: M. Weber, D. Fu, Q. Anthony, Y. Oren, S. Adams, A. Alexandrov, X. Lyu, H. Nguyen, X. Yao, V. Adams, B. Athiwaratkun, R. Chalamala, K. Chen, M. Ryabinin, T. Dao, P. Liang, C. Ré, I. Rish, and C. Zhang RedPajama: an open dataset for training large language models. External Links: 2411.12372, [Link](https://arxiv.org/abs/2411.12372)

[^33]: B. Wu, M. Chen, X. Luo, S. Yan, Q. Yu, F. Xia, T. Zhang, H. Zhan, Z. Zhong, X. Zhou, et al. Parallel loop transformer for efficient test-time computation scaling. arXiv preprint arXiv:2510.24824.

[^34]: J. Yang, S. Guo, W. Zhang, T. Zheng, Y. Du, H. Li, J. Wu, Y. Song, Y. Xing, Q. Cai, et al. LoopCoder-v2: only loop once for efficient test-time computation scaling. arXiv preprint arXiv:2606.18023.

[^35]: A. Zeitoun, L. Torroba-Hennigen, and Y. Kim Hyperloop transformers. External Links: 2604.21254, [Link](https://arxiv.org/abs/2604.21254)

[^36]: R. Zellers, A. Holtzman, Y. Bisk, A. Farhadi, and Y. Choi Hellaswag: can a machine really finish your sentence?. In Proceedings of the 57th annual meeting of the association for computational linguistics, pp. 4791–4800.

[^37]: R. Zhu, Z. Wang, K. Hua, T. Zhang, Z. Li, H. Que, B. Wei, Z. Wen, F. Yin, H. Xing, L. Li, J. Shi, K. Ma, S. Li, T. Kergan, A. Smith, X. Qu, M. Hui, B. Wu, Q. Min, H. Huang, X. Zhou, W. Ye, J. Liu, J. Yang, Y. Shi, C. Lin, E. Zhao, T. Cai, G. Zhang, W. Huang, Y. Bengio, and J. Eshraghian Scaling latent reasoning via looped language models. External Links: 2510.25741, [Link](https://arxiv.org/abs/2510.25741)


## 附录 A 相关工作

**循环 Transformer。** 循环 Transformer 通过重复施加共享计算来提升有效深度 [^9]。[^26] 表明，在迭代推理任务上，共享循环可以找回独立深度所能带来的大部分收益。[^10] 则把循环视为扩展潜在测试时计算的一种机制，训练了一个循环深度可在推理时变化语言模型。更近期地，[^37] 在明显更大的数据规模上把循环预训练与可学习的深度分配结合起来。与此相关，Staircase Attention [^14] 把跨序列时间与深度的循环结合起来，其 Ladder 变体重复施加一个共享的 Transformer 核心。这些工作共同确立了：重复计算可以带来有用的能力与推理收益。与先前的循环工作相比，我们更系统地刻画了参数效率、训练 FLOPs、专用化，以及高效自回归推理对架构的要求这几者之间的权衡。我们的分析表明，循环并非一致有利：更可取的设计取决于哪一项资源受限。

**权重复用的扩展与效率。** 近期工作从扩展、容量与效率的角度研究循环。[^22] 通过把循环残差流分析为一个动力系统，构造出稳定的循环架构，并用它推导固定参数与算力预算下循环深度与数据的缩放律。[^27] 则量化了重复共享计算相对于独立深度的有效容量，发现每增加一次循环只与增加一个不共享参数的块部分等价。另一些工作修改循环架构本身。Hyperloop 把循环中间块与超连接（hyper-connections）结合以提升参数效率 [^35]，T<sup>2</sup> MLR 通过中间层引入一条时间通路 [^5]。Mixture-of-Recursions 用 token 级路由为不同 token 分配不同的循环深度 [^3]。稀疏循环模型用专家路由，使同样的物理层在不同循环施加中实现不同的有效变换 [^17]。与只研究单一缩放关系或主张某种架构改动的工作不同，我们保持骨干稠密、训练设定固定，同时改变循环放置、循环深度、循环专用化，以及自回归解码期间的状态传播。我们在固定参数、固定训练数据与固定训练 FLOP 三种预算下评估这些选择。这一设计揭示了只看单一资源时会被遮蔽的权衡。因此我们的目标不是找出普适最优的循环机制，而是刻画更可取的设计如何随资源约束而变。

**放松完全参数共享。** 严格循环要求同一套参数服务于每一次深度施加。Relaxed Recursive Transformers（RRT）放松了这一约束：它把一个预训练的、各层独立的 Transformer 转换为紧凑的循环模型，并加入深度专属的低秩适配器 [^2]。这一过程相比严格绑定有明显提升，可以找回原本各不相同的层被折叠成一个共享块时所损失的大部分性能。相关工作通过不同机制引入灵活性。Hyperloop 用循环级超连接增强循环中间块，使残差通路在若干循环施加之间变化而只增加很少参数 [^35]。Mixture-of-Recursions 则用路由器为各个 token 分配不同的循环深度，把参数共享与自适应计算结合起来 [^3]。稀疏循环模型在不同的循环施加中选择不同的专家，因此权重共享并不必然意味着每次循环实现相同的有效变换 [^17]。我们的设定分离出的是另一个问题。我们不转换预训练的各层独立模型，也不引入路由与专家专属容量，而是从初始化起训练一个稠密循环模型，并对共享块加入小的循环专属修正。我们主要把这些修正当作一种诊断手段：当同一个共享变换被施加更多次时，深度专属容量的价值是否上升？这一受控比较既区分了完全共享的一般代价，又保留了共同的骨干、训练设定与参数共享结构。

**并行循环与状态传播。** 常规循环减少了独立参数的数量，却把相继的循环施加放到了自回归生成的串行路径上。并行循环 Transformer（PLT）通过跨循环并行（CLP）重新组织这一依赖：循环状态跨 token 位置移位，使各循环阶段在解码时可以流水化。PLT 把这一调度与共享 KV 缓存、门控滑动窗口注意力结合起来，以约束缓存增长 [^33]。LoopCoder-v2 在更大规模上研究这一设计，发现对循环次数有很强的非单调依赖：第二次循环提升性能，而三次及以上的循环出现回退——进一步精细化的收益被 CLP 引入的位置错配所抵消 [^34]。相关工作研究循环动力学如何保持稳定且依赖输入。[^16] 分析循环 Transformer 中的不动点稳定性，表明召回与外部归一化结合可以产生可达、依赖输入且可训练的动力学。[^15] 提出以源为中心的状���演化（source-centered state evolution），它保留一个以输入为条件的锚点，同时允许偏离该锚点的量驱动循环计算。我们的工作处理的是跨 token 并行化所特有的那个接口。在 CLP 下，一个循环阶段必须把一个当前 token 的表示与一个在不同 token 位置、不同循环深度上产生的移位状态结合起来。我们发现，朴素 PLT 的主要局限正是这种移位重注入转移，而非缓存共享本身。我们的受控消融分离了跨 token 移位、注意力与缓存机制、归一化、循环状态混合，以及当前 token 表示的可得性各自的贡献。由此把"对当前 token 流与移位状态流分别归一化，并保留当前 token 通路"识别为核心修复。因此，我们并非把归一化或输入保留提为通用原语，而是刻画它们在使并行循环接口有效中所起的作用。

## 附录 B 背景

**记号。** 我们用粗体大写字母表示矩阵（如 $\bm{X},\bm{W}$），用粗体小写字母表示向量（如 $\bm{x}$），用非粗体字母表示标量与下标。花体字母表示函数或变换（如 $\mathcal{F}$），希腊字母在方便时用于标量值或向量值参数。对正整数 $K$，我们记 $[K]\coloneqq\{1,\ldots,K\}$。我们用 $[\bm{A},\bm{B}]$ 表示沿特征维度的拼接，用 $[\bm{A};\bm{B}]$ 表示沿序列或行维度的堆叠。算子 $\odot$ 表示逐元素乘法，$\sigma(\cdot)$ 表示逻辑 sigmoid。对一个有 $L$ 个物理层的 Transformer，我们记第 $m\in[L]$ 层的参数为 $\theta_{m}$，并记 $\Theta\coloneqq\{\theta_{1},\ldots,\theta_{L}\}$ 为全部 Transformer 层参数的集合。当某层或某个块在多轮循环迭代中被复用时，除非另有说明，每一次对应的调用都使用同一套参数 $\theta_{m}$。架构相关的记号在相应构造处引入。

### B.1 循环 Transformer


**定义 3：预归一化 Transformer 块。** 给定序列表示 $\bm{X}\in\mathbb{R}^{N\times D}$，参数为 $\theta=(\theta_{A},\theta_{M})$ 的 Transformer 块计算

$\bm{U}\coloneqq\bm{X}+\mathcal{A}_{\theta_{A}}\!\left(\operatorname{LN}_{A}(\bm{X})\right),\qquad \mathcal{T}_{\theta}(\bm{X})\coloneqq\bm{U}+\mathcal{M}_{\theta_{M}}\!\left(\operatorname{LN}_{M}(\bm{U})\right)$

一个标准深度为 $B$ 的 Transformer 由 $B$ 个这样的块复合而成，每块各有自己的参数（注意 $H$ 表示隐表示）：

$\bm{H}_{0}\coloneqq\bm{X},\qquad \bm{H}_{b}\coloneqq\mathcal{T}_{\theta_{b}}\!\left(\bm{H}_{b-1}\right),\qquad \forall b\in[B]$
**Transformer 块。** 我们首先给出贯穿全文被复用的基本计算单元。令 $\mathcal{A}_{\theta_{A}}$ 表示因果自注意力，$\mathcal{M}_{\theta_{M}}$ 表示逐位置 MLP。我们使用预归一化的 Transformer 块，其中注意力与 MLP 各自作用于归一化后的残差流。

$$\widehat{\mathcal{A}}_{\theta_{A}}(\bm{X}) \coloneqq \bm{X}+\mathcal{A}_{\theta_{A}}\!\left(\operatorname{LN}_{A}(\bm{X})\right),\qquad \widehat{\mathcal{M}}_{\theta_{M}}(\bm{X}) \coloneqq \bm{X}+\mathcal{M}_{\theta_{M}}\!\left(\operatorname{LN}_{M}(\bm{X})\right)$$

在标准 Transformer 中，计算深度与参数深度一起增长：从 $\bm{H}_{b-1}$ 走到 $\bm{H}_{b}$ 既引入了另一个 Transformer 块的计算，也引入了新的参数集 $\theta_{b}$。因此增加深度不仅增加了施加在每个 token 上的计算量，也增加了必须存储的参数数量。循环打破了这种耦合。它不在每个额外深度上引入新的变换，而是重复施加同一个变换，使计算深度增长而参数保持不变。


**定义 4：循环 Transformer（Looped Transformer）[^9] [^10] [^26]。** 给定输入表示 $\bm{X}$，由 $\mathcal{F}_{\theta}$ 诱导的 $L$ 循环模型为

$\bm{H}^{(0)}\coloneqq\bm{X},\qquad \bm{H}^{(\ell)}\coloneqq\mathcal{F}_{\theta}\!\left(\bm{H}^{(\ell-1)}\right),\qquad \forall\ell\in[L]$

参数集 $\theta$ 在所有循环迭代中共享。因此上标 $(\ell)$ 索引的是同一变换的重复施加，而非不同的参数化层。

**通过循环实现的权重复用。** 为把这一区别形式化，令 $\mathcal{F}_{\theta}$ 表示被选来复用的任意 Transformer 计算。视构造而定，$\mathcal{F}_{\theta}$ 可以对应单个 Transformer 块、一组连续的块，或整个 Transformer 栈。循环 Transformer 反复施加这同一个参数化函数。

$$\bm{H}^{(\ell)}=\mathcal{F}_{\theta}\!\left(\bm{H}^{(\ell-1)}\right),\qquad \ell=1,\ldots,L,\quad \bm{H}^{(0)}\coloneqq\bm{E}$$

这种*存储深度*与*执行深度*的分离正是循环的核心吸引力。设 $\mathcal{F}_{\theta}$ 的一次施加包含 $P$ 个参数、计算代价为 $C$。重复 $L$ 次约需 $LC$ 计算量，而存储的仍只是同样这 $P$ 个参数：$P_{\mathrm{loop}}\approx P,\;C_{\mathrm{loop}}\approx LC$。因此循环用额外计算换取参数复用：它可以提升模型的有效计算深度，而不需要参数内存成比例增长。但额外深度并非免费，因为被复用的函数在每一轮循环迭代中仍必须求值。这个定义刻意不指定 $\mathcal{F}_{\theta}$。在 Transformer 中，复用哪些计算、以什么顺序复用，有若干自然选择。可以重复整个栈，也可以在进入下一层前先把每层循环完；可以把复用限制在网络的中间部分；也可以只循环注意力或 MLP 这类特定子组件。这些选择产生不同的计算图，尽管它们共享同一条参数复用原理。下面我们定义本工作考虑的构造。


**定义 5：全栈循环与逐层循环。** 令 $\mathcal{F}_{\theta}=\mathcal{T}_{\theta_{B}}\circ\cdots\circ\mathcal{T}_{\theta_{1}}$ 表示 $B$ 个 Transformer 块构成的栈。

1. **全栈循环**反复施加完整的层栈：

$\bm{H}^{(L)}=\mathcal{F}_{\theta}^{\circ L}(\bm{X})$

2. **逐层循环**则在推进到下一个块之前先完成当前块的循环。若块 $b$ 被施加 $R_{b}$ 次，定义

$\bm{Z}_{1,0}\coloneqq\bm{X},\qquad \bm{Z}_{b,0}\coloneqq\bm{Z}_{b-1,R_{b-1}},\ \forall b\in\{2,\ldots,B\},\qquad \bm{Z}_{b,r}\coloneqq\mathcal{T}_{\theta_{b}}\!\left(\bm{Z}_{b,r-1}\right),\ \forall b\in[B],\forall r\in[R_{b}]$

**循环放置与计算顺序。** 接下来自然的问题是*何处*可以发生这种权重复用，以及重复操作以*什么顺序*执行。这两个选择是相互独立的：两个架构可以对完全相同的 Transformer 块集合同样次数地复用，却因重复的顺序不同而产生不同的计算图。为把这一区别写清楚，记 $\mathcal{G}^{\circ R}$ 表示把变换 $\mathcal{G}$ 连续施加 $R$ 次。

$$\mathcal{G}^{\circ R}\coloneqq\underbrace{\mathcal{G}\circ\mathcal{G}\circ\cdots\circ\mathcal{G}}_{R\ \text{次}}$$

当所有块都取 $R_{b}=L$ 时，全栈循环与逐层循环使用相同的存储参数，执行的 Transformer 块求值次数也相同；二者只在这些求值的顺序上不同。全栈循环反复遍历整个 Transformer 块栈，而逐层循环在进入下一个块之前先完成某个块的全部循环。由于 Transformer 块本身由注意力与 MLP 两个子层组成，我们接着考虑复用应当作用于整个块还是它的各个组件。


**定义 6：联合与独立子层循环。** 令 $R_{A}$ 与 $R_{M}$ 分别表示注意力与 MLP 的施加次数。我们考虑四种设计：

1. **联合块循环**把注意力与 MLP 作为完整 Transformer 块一起重复（原则上与逐层循环相似）：$\mathcal{T}_{\mathrm{joint}}^{(R)}\coloneqq\left(\widehat{\mathcal{M}}_{\theta_{M}}\circ\widehat{\mathcal{A}}_{\theta_{A}}\right)^{\circ R}$。
2. **仅注意力循环**重复注意力而 MLP 只施加一次：$\mathcal{T}_{\mathrm{attn}}^{(R_{A})}\coloneqq\widehat{\mathcal{M}}_{\theta_{M}}\circ\widehat{\mathcal{A}}_{\theta_{A}}^{\circ R_{A}}$。
3. **仅 MLP 循环**注意力只施加一次而重复 MLP：$\mathcal{T}_{\mathrm{mlp}}^{(R_{M})}\coloneqq\widehat{\mathcal{M}}_{\theta_{M}}^{\circ R_{M}}\circ\widehat{\mathcal{A}}_{\theta_{A}}$。
4. **注意力与 MLP 独立循环**把两个子层分别重复：$\mathcal{T}_{\mathrm{ind}}^{(R_{A},R_{M})}\coloneqq\widehat{\mathcal{M}}_{\theta_{M}}^{\circ R_{M}}\circ\widehat{\mathcal{A}}_{\theta_{A}}^{\circ R_{A}}$。

每种情形下，子层的重复施加都复用同一套参数。

**注意力与 MLP 的独立循环。** 逐层循环还可以通过选择复用 Transformer 块的哪些子组件来进一步细化。为使这些选择明确，我们再次定义残差注意力与 MLP 映射：

$$\widehat{\mathcal{A}}_{\theta_{A}}(\bm{X}) \coloneqq \bm{X}+\mathcal{A}_{\theta_{A}}\!\left(\operatorname{LN}_{A}(\bm{X})\right),\qquad \widehat{\mathcal{M}}_{\theta_{M}}(\bm{X}) \coloneqq \bm{X}+\mathcal{M}_{\theta_{M}}\!\left(\operatorname{LN}_{M}(\bm{X})\right)$$

于是标准的 Transformer 块可以写作

$$\mathcal{T}_{\theta}=\widehat{\mathcal{M}}_{\theta_{M}}\circ\widehat{\mathcal{A}}_{\theta_{A}}$$

这种分解让我们能区分重复计算究竟分配给了注意力、MLP，还是整个块。

**联合循环与独立循环。** 上述设计区分了循环的两个方面。联合循环反复交替进行 token 混合与逐通道变换，而独立循环把每种操作的重复施加分组。仅注意力与仅 MLP 的循环进一步分离出：额外计算对 token 混合更有用，还是对逐位置变换更有用。以上构造决定了*复用哪些*计算、重复操作*如何排序*。另一个独立的设计选择是这种复用被引入网络的*何处*。具体而言，近期的循环架构常常保留独立的输入层与输出层，而把循环限制在网络的一个中间部分 [^22]。下面我们引入这种中间循环构造。


**定义 7：中层循环与中栈循环。** 考虑一个深度为 $B$ 的 Transformer，选取下标 $1\leq s\leq e\leq B$。我们把模型划分为前缀、循环中部区域与后缀：

$\mathcal{F}_{\mathrm{pre}}\coloneqq\mathcal{T}_{\theta_{s-1}}\circ\cdots\circ\mathcal{T}_{\theta_{1}},\qquad \mathcal{F}_{\mathrm{mid}}\coloneqq\mathcal{T}_{\theta_{e}}\circ\cdots\circ\mathcal{T}_{\theta_{s}},\qquad \mathcal{F}_{\mathrm{post}}\coloneqq\mathcal{T}_{\theta_{B}}\circ\cdots\circ\mathcal{T}_{\theta_{e+1}}$

整个模型为 $\mathcal{F}_{\mathrm{post}}\circ\mathcal{F}_{\mathrm{mid}}^{\circ R}\circ\mathcal{F}_{\mathrm{pre}}$。其中 $\mathcal{F}_{\mathrm{mid}}$ 的重复施加方式决定了是中层循环（逐块重复）还是中栈循环（整段作为栈重复）。

**中栈循环。** 以上构造规定了*重复什么*以及重复计算*如何排序*。另一个独立的选择是*在何处*引入循环。与其复用网络中的每个块，不如在模型的开始与结束处保留独立的变换，把循环限制在一个连续的中间区域。这样既保留了输入与输出处理，又把重复计算集中在网络内部。在循环区域内部，排序选择仍然存在：所选块既可以逐个重复，也可以作为一个完整栈一起复用。

$$\text{中部区域}:\;\mathcal{T}_{\theta_{s}},\ldots,\mathcal{T}_{\theta_{e}},\qquad\text{前缀}\;\mathcal{T}_{\theta_{1}},\ldots,\mathcal{T}_{\theta_{s-1}},\qquad\text{后缀}\;\mathcal{T}_{\theta_{e+1}},\ldots,\mathcal{T}_{\theta_{L}}$$

因此，中层循环与中栈循环复用网络中的同一区域，但施加不同的计算顺序。当每个被选中的块都重复相同次数 $R_{b}=L$ 时，中层循环在进入下一个块之前先施加某个块的全部重复，即 $\mathcal{T}_{\theta_{e}}^{\circ L}\circ\cdots\circ\mathcal{T}_{\theta_{s}}^{\circ L}$；而中栈循环反复遍历整个循环区域，即 $\left(\mathcal{T}_{\theta_{e}}\circ\cdots\circ\mathcal{T}_{\theta_{s}}\right)^{\circ L}$。两种情况下，前缀与后缀都只求值一次并保留各自的参数。因此，中间循环把"额外计算分配在何处"与"该计算如何排序"这两个问题分开了。

**为什么循环的形式重要。** 循环常被简单描述为"从固定参数集里榨出更多计算"的一种方式。这个描述是对的，但不完整。在实践中，权重复用是否有用取决于*哪项资源稀缺*。参数、训练 FLOPs、内存搬运、通信与串行推理时间施加着不同的约束，而不同的循环构造以不同方式在这些资源之间取舍。因此，两个复用相同参数数量的架构，作为计算系统可能表现得很不一样。循环什么、在何处循环、以什么顺序执行重复计算，因而不只是架构细节；它决定了模型试图获得的是哪一种资源效率。

先看全栈循环与中间循环的区别。全栈循环反复对整个 Transformer 求值，因而把额外的算力预算用在网络各处。如果参数内存是主要约束、而额外 FLOPs 相对廉价，这就是自然的选择：每一轮额外循环都提供又一次完整地经过注意力、MLP 计算与习得表示层级的通路。在这种情形下，为了省算力而让一部分网络闲置没有多少理由。当训练 FLOPs 本身成为受限资源时，情况就变了。重复整个网络可能把大量算力花在那些额外求值带来的边际收益相对很低的层上。中间循环提供了另一种取舍：网络的开始与结束只求值一次，而额外算力集中在一个更小的循环核心上。因此，即便全栈循环与中间循环都出于同一个参数复用目标，它们回答的却是不同的资源分配问题。前者问的是"在算力更充足时，能从固定参数预算中榨出多少质量"，后者问的是"这笔额外算力能否花得更有选择性"。

计算顺序引入的是另一种系统层面的考量。设想同一组层被求值相同次数。栈循环在回到第一层之前先把整个集合循环一遍，而逐层循环先反复求值某一层再进入下一层。二者的算术 FLOPs 可能完全相同，执行模式却不同。在"搬运参数的代价与用已经驻留在加速器上的参数做算术的代价相当甚至更大"的区间里，这一区别会影响性能。逐层调度在连续操作中反复使用同一批权重，可能使更多计算在权重仍驻留本地时完成。栈循环则要等到中间各层执行完毕后才重新访问某一层。我们并不假定哪种设计普遍更快；答案取决于硬件、批大小，以及执行是受计算约束还是受内存约束。但即使名义 FLOP 数相同，两种设计在系统层面暴露的参数复用机会也不同。注意力循环与 MLP 循环的区分同样源于 Transformer 各组件未必代价相当。在标准稠密 Transformer 中，重复注意力把额外计算花在 token 间交互上，而重复 MLP 把计算花在逐位置特征变换上。但在其他模型族中，系统层面的后果可能大得多。设想一个专家混合（MoE）Transformer，其中 MLP 被替换为分布在不同加速器或节点上的路由专家。此时重复 MLP 可能不仅需要额外的矩阵乘法，还需要重复的 token 路由、全对全通信与专家权重访问。仅注意力循环则可以在不反复承担这些专家相关代价的前提下提升有效计算深度。反过来，对很长的序列，注意力本身可能成为模型中越来越昂贵的部分，因为其计算与内存流量依赖序列长度，从而让额外的 MLP 计算相对有吸引力。这些例子并非关于我们稠密实验的主张——我们在此并不评估 MoE 模型——而是说明为什么"循环注意力、循环 MLP，还是循环整个块"可以成为一个重要的系统选择，而非表面的架构消融。最后，复用深度决定了模型在多激进的程度做这笔参数–计算交易。增加循环次数使同一套参数支撑越来越大的有效深度，这正是循环的核心吸引力。同时，每一次额外施加仍然必须执行。因此训练 FLOPs 随循环次数增长，而在常规循环下各循环还是串行执行的，导致推理时自回归生成更慢。于是一个模型可以在变得更参数高效的同时，从训练算力或自回归延迟的角度变得不那么有吸引力。这一张力在较大循环因子下尤其重要：问题不只是"更多循环是否继续降低损失"，而是"它们的边际改进是否值得额外的计算与串行深度"。

综合来看，这些例子说明为什么不存在脱离资源区间的单一"最佳"循环架构。当参数昂贵而额外 FLOPs 可得时，全栈循环可能更好；当算力必须更精细地分配时，中间循环可能更好；逐层循环改变了共享权重被硬件复用的模式；而当注意力与 MLP 的计算或通信代价不同时，注意力层与 MLP 层级的循环选择可能变得重要。因此，上述架构选择对应着把固定参数预算分配给计算、内存搬运、通信与串行深度的不同方式。

**我们的架构消融。** 出于这些权衡的考虑，我们在不同模型规模与训练预算下系统地改变循环放置、计算顺序、子层选择与复用深度。我们既在匹配数据量下比较这些构造，也把它们作为已执行 FLOPs 的函数来比较，因为这两种视角回答的是不同问题：前者衡量在额外算力可得时能从固定参数预算中榨出多少质量，后者衡量每种构造在多有效地使用受限的算力预算。这一设计空间中的个别点已有先例。既有工作重复完整的 Transformer 栈 [^26]，另一些方法保留独立的外层并只对中间栈施加循环 [^35] [^22]。因此我们不把任何单个循环原语视为本工作的贡献。相反，我们的目标是在一个共同的稠密、从零训练的设定中比较这些选择，并确定它们的相对表现如何随模型规模、训练预算、循环深度以及比较所依据的资源而变化。

**顺序推理。** 上述讨论关注的是*应当执行多少*重复计算以及这些计算*应当分配在何处*。它留下了一个在推理时尤为重要的问题没有解决：在常规循环中，额外的有效深度是通过一连串相互依赖的计算实现的。由于 $\bm{H}^{(\ell)}=\mathcal{F}_{\theta}\!\left(\bm{H}^{(\ell-1)}\right)$，循环 $\ell$ 必须在循环 $\ell-1$ 完成之后才能求值。因此增加循环因子不仅增加了已执行的计算量，也增加了推理关键路径上的串行计算量。这造成了一种仅凭训练 FLOPs 无法刻画的张力。一种循环构造可能因为"在固定参数预算下取得更好质量"而颇具吸引力，甚至因为它提供了有利的质量–FLOP 权衡，但如果要获得这份增益就必须为每个生成的 token 按比例增加串行的模型求值次数，它仍可能在自回归解码时不受青睐。换言之，减少重复计算的*数量*（例如只循环一个中间区域）并不能解决剩下的循环迭代仍然串行排序这一事实。因此，参数效率、算力效率与推理延迟是三个不同的目标。这一观察引出了我们接下来研究的问题：能否在保留重复计算收益的同时，放松常规循环所强加的串行依赖？

### B.2 低秩适配与放松的权重共享


**定义 8：循环专属 LoRA。** 考虑一个在 $L$ 个循环间共享的权重矩阵 $\bm{W}\in\mathbb{R}^{d_{\mathrm{out}}\times d_{\mathrm{in}}}$。在第 $\ell$ 个循环中我们使用 $\bm{W}^{(\ell)}=\bm{W}+\frac{\alpha}{r}\bm{B}^{(\ell)}\bm{A}^{(\ell)}$，其中 $\bm{A}^{(\ell)}\in\mathbb{R}^{r\times d_{\mathrm{in}}}$ 与 $\bm{B}^{(\ell)}\in\mathbb{R}^{d_{\mathrm{out}}\times r}$ 是为该循环学习的低秩因子。

一个循环 Transformer 把同一层（或一组层）重复 $L$ 次。通常每一轮循环都使用相同的注意力与 MLP 权重。这样共享权重让模型保持小巧，因为增加循环不需要存储新的 Transformer 层。然而各循环收到的输入并不相同。第一次循环处理的是初始表示，而靠后的循环处理的是已经一次或多次通过共享层的表示。因此，让不同的循环学到略有不同的变换可能是有用的。

一种选择是给每一轮循环各自的注意力与 MLP 权重。这会带来完全的专用化，但也会让各循环等同于分别参数化的 Transformer 层。存储参数的数量便会随循环次数增长，从而抹去权重复用的大部分动机。我们改用低秩适配器（LoRA）[^13]，在一个更大的共享权重矩阵周围放置一个小的循环专属修正。

$$\bm{W}^{(\ell)}=\bm{W}+\Delta\bm{W}^{(\ell)},\qquad \Delta\bm{W}^{(\ell)}=\bm{B}_{\ell}\bm{A}_{\ell},\quad \bm{B}_{\ell}\in\mathbb{R}^{d_{\mathrm{out}}\times r},\;\bm{A}_{\ell}\in\mathbb{R}^{r\times d_{\mathrm{in}}}$$

对单个被适配的权重矩阵而言，每个循环都使用相同权重需要 $d_{\mathrm{in}}d_{\mathrm{out}}$ 个参数。循环专属 LoRA 需要 $d_{\mathrm{in}}d_{\mathrm{out}}+Lr(d_{\mathrm{in}}+d_{\mathrm{out}})$ 个参数，而给每个循环一个不同权重矩阵需要 $Ld_{\mathrm{in}}d_{\mathrm{out}}$ 个参数。因此循环专属 LoRA 位于这两种选择之间：大部分参数仍然共享，但每个循环拥有一小部分可用于专用化的容量。


**定义 11：循环专用化。** 令 $\bm{W}\in\mathbb{R}^{d_{\mathrm{out}}\times d_{\mathrm{in}}}$ 在 $L$ 个循环间共享，循环 $\ell$ 使用 $\bm{W}^{(\ell)}\coloneqq\bm{W}+\Delta\bm{W}^{(\ell)}$。令 $\{(\bm{A}_{j},\bm{B}_{j})\}_{j=1}^{L}$ 表示 $L$ 个低秩分量，其中 $\bm{A}_{j}\in\mathbb{R}^{q\times d_{\mathrm{in}}}$、$\bm{B}_{j}\in\mathbb{R}^{d_{\mathrm{out}}\times q}$。

- **循环 LoRA** 把每个分量直接分配给一个循环：$\Delta\bm{W}^{(\ell)}\coloneqq\frac{\alpha}{q}\bm{B}_{\ell}\bm{A}_{\ell}$。
- **循环矩阵**学习任意的线性组合：$\Delta\bm{W}^{(\ell)}\coloneqq\frac{\alpha}{q}\sum_{j=1}^{L}M_{\ell j}\bm{B}_{j}\bm{A}_{j}$，$\bm{M}\in\mathbb{R}^{L\times L}$，$\bm{M}$ 初始化为单位阵。
- **循环 Softmax** 使用系数非负且和为 1 的同类混合：$\Delta\bm{W}^{(\ell)}\coloneqq\frac{\alpha}{q}\sum_{j=1}^{L}\operatorname{softmax}(\bm{S}_{\ell,:})_{j}\bm{B}_{j}\bm{A}_{j}$，$\bm{S}\in\mathbb{R}^{L\times L}$，其 logits 初始时偏向各循环对应的分量。

既有工作在 Relaxed Recursive Transformers（RRT）[^2] 中探索过类似的中间地带。RRT 从一个各层权重不同的预训练 Transformer 出发，把成组的层替换为对共享权重的重复使用，从而把它转换成一个更小的循环模型。由于这种转换抹去了原各层之间的差异，RRT 为每个循环配一个低秩适配器，并用"原始权重与其共享替换之差"的截断 SVD 来初始化。转换后的模型随后再继续训练。我们的设定不同：我们不从一个更大的预训练模型出发，也不试图保留其各层专属的权重。相反，Transformer 从一开始就是循环的，共享权重与循环专属适配器从初始化起联合训练。我们用这一设定来问：循环专用化在循环预训练本身中是否有用，以及当同一套权重被复用于更多循环时其价值是否会上升。

### B.3 并行循环 Transformer

在常规循环中，token $n$ 的循环 $\ell$ 接收该 token 在循环 $\ell-1$ 的输出。因此模型必须先完成循环 $1$ 才能开始循环 $2$，先完成循环 $2$ 才能开始循环 $3$，如此贯穿全部 $L$ 次循环。生成一个 token 因此需要 $L$ 次对共享 Transformer 的连续求值。并行循环 Transformer（PLT）[^33] 去掉了这一依赖。对循环 $\ell$，PLT 把当前 token 的表示与前一个 token $n-1$ 在循环 $\ell-1$ 的输出结合起来。解码 token $n$ 时，模型已经处理过 token $n-1$，所以这些"前一 token 的输出"都已可用。于是这 $L$ 个循环的输入可以同时构造并一起求值，而不必等一个循环结束再开始下一个。PLT 仍执行 $L$ 次求值，因此并不减少总 FLOPs，但并行硬件可以并发执行它们，从而缩短产生每个 token 所需的时间。形式上，令 $\bm{t}=(t_{1},\ldots,t_{N})$ 表示一个 token 序列。在位置 $n\in[N]$ 上，令 $\bm{e}_{n}\in\mathbb{R}^{D}$ 表示 token 嵌入，$\bm{b}_{n}^{(\ell)}\in\mathbb{R}^{D}$ 表示供给循环 $\ell$ 的表示，$\bm{h}_{n}^{(\ell)}\in\mathbb{R}^{D}$ 表示相应的输出状态。我们使用边界条件 $\bm{h}_{0}^{(\ell)}=\bm{0}$，并用 token 嵌入初始化第一个循环，$\bm{b}_{n}^{(1)}=\bm{e}_{n}$。与常规循环的关键分歧出现在其后每一个循环中。

$\bm{b}_{n}^{(\ell)}=\bm{e}_{n}+\bm{h}_{n-1}^{(\ell-1)},\qquad \ell\in\{2,\ldots,L\},\; n\in[N]$

**定义 9：跨循环 PLT 转移（CLP）。** 对每个位置 $n$ 与循环 $\ell$，送往下一次循环的输入把当前 token 嵌入与上一循环为前一 token 产生的状态结合起来，即上面的式子；第一个循环使用 $\bm{b}_{n}^{(1)}=\bm{e}_{n}$。



PLT 的目标不是减少循环引入的总计算量。训练仍按顺序求值各循环，推理仍施加共享 Transformer $L$ 次。PLT 针对的是这项计算在自回归解码期间被执行的*方式*。常规循环对每个生成的 token 需要 $L$ 次连续求值。这些单 token 求值暴露的并行工作量很小，并且反复访问同一批共享权重。PLT 重新组织依赖关系，使这 $L$ 个循环输入一起就绪，可以作为一个批次处理。这可以降低解码延迟，并通过"每次权重加载做更多计算"来提高算术强度。下面我们先描述训练算法（如 [^33] 所述）。

**算法 1：训练并行循环 Transformer**

```
输入：token 序列 t=(t_1,…,t_N)，循环次数 L，共享 Transformer F_θ，预测头 g
1:  E ← Embed(t)
2:  B^(1) ← E
3:  H^(1) ← F_θ(B^(1))
4:  for ℓ = 2, …, L do
5:      B^(ℓ) ← E + Shift(H^(ℓ-1))
6:      H^(ℓ) ← F_θ(B^(ℓ))
7:  end for
8:  Z ← g(H^(L))
9:  return −Σ_{n=1}^{N−1} log( softmax(Z_n)_{t_{n+1}} )
```

**算法 2：PLT 的稳态自回归解码**

```
输入：当前 token t_n，循环次数 L，缓存的前驱状态 {h_(n−1)^(ℓ)}_{ℓ=1}^{L−1}，
      共享 Transformer F_θ，预测头 g
1:  e_n ← Embed(t_n)
2:  b_n^(1) ← e_n
3:  for ℓ = 2, …, L do
4:      b_n^(ℓ) ← e_n + h_(n−1)^(ℓ−1)
5:  end for
6:  B_n ← Batch(b_n^(1), …, b_n^(L))
7:  H_n ← F_θ(B_n)        ▷ 循环各阶段沿批次维一起求值
8:  for ℓ = 1, …, L do
9:      h_n^(ℓ) ← [H_n]_ℓ
10: end for
11: p(t_{n+1} | t_{≤n}) ← softmax( g(h_n^(L)) )
12: 采样或选择 t_{n+1}，并缓存 {h_n^(ℓ)}_{ℓ=1}^{L−1}
```



**定义 10：门控滑动窗口注意力（G-SWA）。** 对每个循环 $\ell\geq 2$，定义

$\bm{Y}_{\mathrm{global}}^{(\ell)}\coloneqq\operatorname{Attn}\!\left(\bm{Q}^{(\ell)},\bm{K}_{\mathrm{share}},\bm{V}_{\mathrm{share}}\right),\qquad \bm{Y}_{\mathrm{local}}^{(\ell)}\coloneqq\operatorname{SWA}\!\left(\bm{Q}^{(\ell)},\bm{K}_{\mathrm{local}}^{(\ell)},\bm{V}_{\mathrm{local}}^{(\ell)};w\right)$

$\bm{g}^{(\ell)}\coloneqq\sigma\!\left(f_{\mathrm{gate}}\!\left(\bm{Q}^{(\ell)}\right)\right),\qquad \widetilde{\bm{Y}}^{(\ell)}\coloneqq\bm{g}^{(\ell)}\odot\bm{Y}_{\mathrm{local}}^{(\ell)}+\left(\bm{1}-\bm{g}^{(\ell)}\right)\odot\bm{Y}_{\mathrm{global}}^{(\ell)}$

其中 $f_{\mathrm{gate}}$ 为每个注意力头产生一个标量门控，并在该头对应的表示上广播。于是每个头都能决定其输出应有多少来自循环局部的近期上下文、多少来自第一个循环共享的全局上下文。

**PLT 训练。** 令 $\bm{E}\coloneqq[\bm{e}_{1};\ldots;\bm{e}_{N}]$、$\bm{B}^{(\ell)}\coloneqq[\bm{b}_{1}^{(\ell)};\ldots;\bm{b}_{N}^{(\ell)}]$、$\bm{H}^{(\ell)}\coloneqq[\bm{h}_{1}^{(\ell)};\ldots;\bm{h}_{N}^{(\ell)}]$。我们定义单位置因果移位 $\operatorname{Shift}([\bm{h}_{1};\ldots;\bm{h}_{N}])\coloneqq[\bm{0};\bm{h}_{1};\ldots;\bm{h}_{N-1}]$。第一个循环直接接收 token 嵌入，而其后每个循环接收嵌入与前一个循环的移位状态之和：

$$\bm{B}^{(1)}\coloneqq\bm{E},\qquad \bm{B}^{(\ell)}\coloneqq\bm{E}+\operatorname{Shift}\!\left(\bm{H}^{(\ell-1)}\right),\quad\forall\ell\in\{2,\ldots,L\}$$

注意，在 token 层面我们对每个 $\ell\in[L]$ 使用边界约定 $\bm{h}_{0}^{(\ell)}\coloneqq\bm{0}$，从而在左边界处 $\bm{b}_{1}^{(\ell)}=\bm{e}_{1}$，而对 $n>1$ 且 $\ell>1$ 有 $\bm{b}_{n}^{(\ell)}=\bm{e}_{n}+\bm{h}_{n-1}^{(\ell-1)}$。再强调一次，这一移位以重要方式改变了依赖结构。常规循环在同一 token 位置上连接相继的循环迭代，因此该 token 的前一个循环完成之前，下一个循环无法开始。PLT 则使当前位置上循环 $\ell$ 的输入依赖于在*前一个*位置上产生的状态。训练时整条序列都可得，因此模型一次求值一个循环，同时在 token 位置上保持并行。下面我们描述 PLT 的训练算法。

另一方面，循环的代价在训练与推理期间表现不同。训练时整条 token 序列都可得，因此每个循环内部各 token 位置可以并行处理。$L$ 个循环仍必须逐个求值，我们接受这份额外的训练代价。但在自回归解码时，token 是一个一个生成的。如果 $L$ 个循环也是连续求值的，那么每一轮额外循环都会直接增加生成每个 token 所需的时间。

CLP 的设计目的是改进这种推理时的行为，而不是减少训练计算量。在处理 token $n$ 之前，token $n-1$ 已经产生并缓存了状态 $\{\bm{h}_{n-1}^{(\ell)}\}_{\ell=1}^{L-1}$。因此 token $n$ 的 $L$ 个输入可以一起构造，沿循环维度堆叠，作为一个批次通过共享 Transformer。模型执行同样这 $L$ 次循环计算，但并行硬件可以一起执行它们而不是连续执行。由于每个循环都使用同一个 Transformer 权重，这种批处理还能通过"把每次加载的权重用于多个循环输入"来提高算术强度。请注意，在序列起点，部分"前一 token 状态"不可得，会被零边界状态替代。在提示或初始 token 填满缓存之后，解码进入稳态，此时每个循环都接收在前一 token 位置上计算出的状态。下面的算法描述稳态区间中的一个解码步。

这里 $\operatorname{Batch}(\cdot)$ 把 $L$ 个循环输入沿一个独立的批次维度堆叠，而不是沿 token 维度拼接。共享 Transformer $\mathcal{F}_{\theta}$ 在一次调用中处理这个批次，$[\bm{H}_{n}]_{\ell}$ 表示对应循环 $\ell$ 的输出。因此在稳态解码期间，该算法把循环维度映射到批次维度上。


**定义 13：PLT 的缓存构造。** 以下三种设计都使用小节 G.1 中的移位转移，区别仅在于靠后循环保留的注意力状态：**移位 CLP** 为每一轮循环维护一份独立的、覆盖整个序列的 KV 缓存；**CLP + KV 共享**只为第一个循环保留覆盖整个序列的缓存并与所有靠后循环共享；**原始 PLT** 在共享的第一循环缓存之外，为每个靠后循环补充一个私有的滑动窗口缓存，并用 G-SWA 组合共享的全局上下文与循环局部上下文。

**共享的全局上下文与循环局部上下文。** 一起求值 $L$ 个循环减少了逐个运行带来的延迟，但并不减少注意力所需的内存。如果每个循环各存一份覆盖全序列的 KV 缓存，那么一个序列长度为 $N$、隐维度为 $D$、循环数为 $L$ 的模型需要 $\mathcal{O}(LND)$ 的缓存内存。PLT 通过只存一份由第一个循环产生的全局缓存、并与所有靠后的循环共享来避免这份开销。这样每个循环都能访问完整的先前序列，而不必再存一整份键和值。

然而只用共享缓存会妨碍靠后的循环保留由自身计算所产生的注意力状态。因此 PLT 给每个靠后的循环再配一份私有缓存，只包含其最近的 $w$ 个位置。共享缓存提供来自第一个循环的全局上下文，私有窗口提供当前循环特有的近期上下文。这些缓存合起来需要 $\mathcal{O}(ND+(L-1)wD)$ 内存。

PLT 用*门控滑动窗口注意力*（G-SWA）组合这两个上下文来源。对循环 $\ell\geq 2$，令 $\bm{Q}^{(\ell)}$ 表示其查询，$(\bm{K}_{\mathrm{share}},\bm{V}_{\mathrm{share}})$ 表示来自第一个循环的全局 KV 缓存，$(\bm{K}_{\mathrm{local}}^{(\ell)},\bm{V}_{\mathrm{local}}^{(\ell)})$ 表示其在最近 $w$ 个位置上的私有 KV 缓存。G-SWA 分别在共享缓存与本地缓存上计算注意力，并用一个学习到的逐头门控组合两路输出。下面我们具体描述这一点。

共享的第一循环缓存需要 $\mathcal{O}(ND)$ 内存，而私有滑动窗口缓存贡献 $\mathcal{O}((L-1)wD)$。因此得到的 KV 缓存内存复杂度是 $\mathcal{O}(ND+(L-1)wD)$，而不是 $\mathcal{O}(LND)$。当 $w\ll N$ 时，G-SWA 让靠后的循环得以保留各自的近期注意力状态，而不必为每个循环阶段各存一份序列长度的缓存。因此，PLT 的两个主要组件针对的是循环计算的不同开销。小节 B.3 中的跨循环转移改变了依赖结构，使循环阶段在自回归解码时可以跨 token 位置流水化。KV 共享与 G-SWA 则处理为这些阶段维护注意力状态的另一份内存开销。前者提供共同的全局上下文，后者恢复少量在完全 KV 共享下会消失的循环专属上下文。

**与本研究的关联。** 我们的研究考察 CLP 所引入的信息流变化是否独立于其推理收益而影响模型质量。在原始 PLT 转移中，每个靠后的循环把当前 token 嵌入 $\bm{e}_{n}$ 直接加到移位状态 $\bm{h}_{n-1}^{(\ell-1)}$ 上。这两种表示扮演不同角色、量级可能不同，因此它们如何组合可能决定并行循环能否保住普通循环的收益。我们通过逐个组件重建 PLT 来分离这一效应，把移位转移与 KV 共享、G-SWA 分开。然后我们改变对当前 token 表示的访问方式、归一化方式，以及把它与移位状态组合的机制。这些实验区分了 CLP 本身的局限与实现它所用的转移和缓存机制的局限。


## 附录 C 模型规模与训练预算

我们训练六种模型规模，从 70M 到 1B，并把训练数据量从每参数 10 个 token 变到 160 个（TPP）。本节说明每种模型规模所使用的架构、模型规模标签如何指定，以及 TPP 如何决定训练 token 预算。

表 1：实验中使用的模型配置。"Transformer 层数"给出 Transformer 块的数量；"模型宽度"是层间传递表示的维度；"MLP 宽度"是 SwiGLU MLP 的中间维度；"Q/KV"分别是查询头与键值头的数量。第一个参数列不含输入嵌入，用于指定模型标签并设定训练 token 预算。最后一列含输入嵌入，给出可训练参数总量。参数数量以百万为单位报告。所有模型的词表均为 128,256 个 token，上下文长度为 8,192，注意力头维度为 128。

| 模型标签 | Transformer 层数 | 模型宽度 | MLP 宽度 | 注意力头 (Q/KV) | 参数 (M)，不含输入嵌入 | 参数 (M)，含输入嵌入 |
|---|---|---|---|---|---|---|
| 70M | 4 | 512 | 1,536 | 4/1 | 77.726 | 143.397 |
| 100M | 6 | 768 | 2,048 | 6/1 | 135.070 | 233.580 |
| 200M | 8 | 1,024 | 2,816 | 8/1 | 219.415 | 350.766 |
| 300M | 10 | 1,280 | 3,584 | 10/1 | 337.838 | 502.033 |
| 500M | 12 | 1,536 | 4,096 | 12/2 | 489.554 | 686.594 |
| 1B | 16 | 2,048 | 5,632 | 16/2 | 967.311 | 1,230.047 |

**模型规模标签。** 我们给每个模型取"排除输入嵌入后的参数数量"最接近的标签，在我们的模型阶梯上就近上取或下取。例如，有 489.554M 个非嵌入参数的模型被标为 500M，而有 967.311M 个参数的模型被标为 1B。因此这些标签是方便的四舍五入名称，而不是精确的参数数量。参数总量更大，因为它还包含输入嵌入，这一差异在较小模型上最大。例如，标为 70M 的模型在不含输入嵌入时有 77.726M 个参数，含输入嵌入时有 143.397M 个参数。我们对循环变体沿用同样的模型规模标签，以便它继续标识底层的模型维度，即使权重共享改变了必须存储的参数数量。

**训练 token 预算。** TPP 指定每参数分配的 token 数量，计算时排除输入嵌入。我们使用的 TPP 取值为 $10$、$20$、$40$、$80$ 与 $160$。目标训练 token 数为 $D=\mathrm{TPP}\times P_{\mathrm{non\text{-}embed}}$，其中 $P_{\mathrm{non\text{-}embed}}$ 是 表 1 倒数第二列中的参数数量。例如，100M 模型有 135.070M 个非嵌入参数，在 TPP 40 下约训练 54.03 亿个 token。跨所有模型规模与 TPP 取值，训练预算从 7.77 亿到 1547.70 亿个 token。对循环模型，跨多轮循环复用的参数只计一次，循环专属参数同样计入。增加循环即使不增加参数数量或 token 预算，也会增加训练 FLOPs。因此我们在比较模型时分别报告训练 token 与训练 FLOPs。请注意，表 1 中用于确定 token 预算的非嵌入参数数量不含 RMSNorm 参数。这些参数在每个模型中都少于 0.008%，不会实质改变所报告的模型规模或其 token 预算。

**模型、训练、数据与评测。** 我们训练 70M、100M、200M、300M、500M 与 1B 参数规模的模型，分别包含 4、6、8、10、12 与 16 个存储的 Transformer 层。所有模型使用分组查询注意力（grouped-query attention）、SwiGLU MLP、$\\theta=10{,}000$ 的 RoPE、文档级因果注意力、8,192 的上下文长度与 128 的注意力头维度。我们使用与 Llama-3 兼容的 tiktoken 分词器，词表为 128,256，输入与输出嵌入不共享。训练使用 bfloat16 与 AdamW（$\\beta_{1}=0.9$，$\\beta_{2}=0.95$，$\\epsilon=10^{-8}$），梯度裁剪阈值为 $1.0$，峰值学习率为 $3\\times 10^{-4}$。学习率在训练的前 $10\\%$ 内预热，随后余弦衰减。训练预算从每参数 10 到 160 个 token（TPP），所有模型使用相同的随机种子。额外的模型配置与训练预算见附录 C。所有模型使用同一份由自然语言、代码、数学与科学内容构成的预训练混合数据，数据来源、采样分布、预处理与分词器在各类架构间保持一致。我们使用 DCLM Baseline 1.0 验证集 [^18] 的固定子集（约 4,100 万个计分 token）作为主要的语言建模评测语料。我们把 DCLM 作为主要指标，因为它是我们评测套件中最大的语料，能给出对语言建模质量最广的估计。为检验观察到的趋势能否跨领域推广，我们额外在 Paloma 基准 [^19] 版本的 C4、WikiText-103、Dolma v1.5、RedPajama 与 Dolma Programming Languages 上评测 [^23] [^20] [^28] [^32]。我们还在数学与代码数据集 GSM8K [^8]、MATH [^12]、HumanEval [^6] 与 MBPP [^1] 上评估似然。在这些评估中，我们对参考序列做教师强制（teacher forcing），并报告每字节比特数（BPB；越低越好）。我们另外在 ARC-Easy 与 ARC-Challenge [^7]、HellaSwag [^36]、PIQA [^4]、WinoGrande [^24]、OpenBookQA [^21]、CommonsenseQA [^29] 与 SocialIQA [^25] 上评估下游多项选择表现。对每道题，我们用每个候选答案的"每分词器 token 平均负对数似然"打分，并预测得分最低的候选。我们报告 NLL 排序准确率，以及分配给正确答案的归一化 NLL。下游的主要结果是这八项任务上 NLL 排序准确率的未加权平均。我们另外报告 MMLU [^11] 与 MMLU-Pro [^31] 作为知识诊断。这些多项选择评测衡量的是在所给选项之间作判别，而非自由生成答案。

## 附录 D 主图背后的细节

主图把两种互补的循环评估结合在一起。相对效率面板衡量一个候选模型要达到给定 DCLM BPB 需要多少训练数据或多少训练总计算量，参照对象是拟合的基线（无循环）模型。这里我们给出这些比较背后的原始缩放曲线、拟合过程与任务级结果。

### D.1 相对数据效率与计算效率

![图 9](./imgs/arxiv-2610-40325/A4.F9.svg)

图 9：相对效率分析背后的原始缩放曲线。我们画出观测到的 DCLM 验证 BPB 与无约束的基线缩放律拟合。左图：固定 1B 模型在各训练 token 预算下，BPB 作为实际训练 token 数的函数。中图：100M 到 1B 各模型族，BPB 作为训练总 FLOPs 的函数。基线模型使用 TPP $=160$，循环模型使用两次循环与 TPP $=80$。点表示观测到的运行，连线表示经验轨迹，黑色虚线表示拟合的基线缩放律。BPB 越低越好。

循环增加了施加到每个 token 上的计算，但可能减少达到给定质量所需的训练量。我们用"模型达到目标 BPB 所需的训练 token 数"来度量*数据效率*，用"模型达到同一 BPB 所需的训练总 FLOPs"来度量*FLOP 效率*。参照 [^30]，我们对*基线（无循环）*模型取得的 BPB 拟合两条曲线：一条作为训练 token 数的函数，一条作为训练总 FLOPs 的函数。二者都使用 $L(x)=Ax^{-\alpha}+E$，其中 $A$、$\alpha$ 与 $E$ 由无权重、无约束的非线性最小二乘估计，即最小化 $\sum_{i}[L_{i}-(Ax_{i}^{-\alpha}+E)]^{2}$。只有非循环模型被用来拟合这些曲线。对一个以代价 $x^{\prime}$ 取得 BPB $L^{\prime}$ 的循环模型，我们估计非循环模型达到同一 BPB 所需的代价为 $f^{-1}(L^{\prime})=[A/(L^{\prime}-E)]^{1/\alpha}$。我们定义相对效率增益为 $EG_{x}=f^{-1}(L^{\prime})/x^{\prime}$，其中 $EG_{x}>1$ 表示循环模型比拟合的非循环基线使用更少的 token 或 FLOPs。对数据效率，我们在各训练 token 预算上拟合 1B 非循环模型。循环模型用更少的 token 达到给定 BPB，其中改进后的 PLT 变体带来最大的相对增益。对 FLOP 效率，我们用 100M 到 1B 各非循环模型的训练总 FLOPs 进行拟合。在所评估的过训练区间内，以 TPP 80 训练的两循环模型达到给定 BPB 所用的 FLOPs 少于以 TPP 160 训练的非循环模型。关键结论是：循环不仅参数高效。在所评估的过训练区间内，它每 token 的额外计算使所需训练数据减少得足够多，从而降低了训练 FLOP 总量，使循环同时具备数据效率与 FLOP 效率。不过这一收益并不一致，且随着循环次数增加而减弱。

### D.2 主图比较背后的任务级结果

图 1 的右图报告八项推理与问答任务上的未加权平均。这里我们给出任务级结果，并分别报告 MMLU 与 MMLU-Pro，以评估在广泛学科上的表现。我们在 $\mathrm{TPP}\in\{10,20,40,80,160\}$ 上比较四个 1B 模型族：*基线*（$L=1$）、*全栈循环*（$L=2$，在主图中标为 Standard Looping）、*归一化移位 PLT*（$L=2$）与*归一化非移位 PLT*（$L=2$）。两个 PLT 变体都使用秩为 $8$ 的线性门控。

**下游指标。** 对每道题，我们用每个答案选项 $c$ 的"每分词器 token 平均负对数似然"（NLL）为其打分，$q_{c}=-\frac{1}{T_{c}}\sum_{t=1}^{T_{c}}\log p_{\theta}(x_{c,t}\mid\text{prompt},x_{c,<t})$，其中 $T_{c}$ 是选项 $c$ 的 token 数，$x_{c,t}$ 是其第 $t$ 个 token，$x_{c,<t}$ 表示其之前的 token。我们预测 $q_{c}$ 最低的选项。图 10 报告 ARC Easy、ARC Challenge、HellaSwag、PIQA、WinoGrande、OpenBookQA、CommonsenseQA 与 Social IQA 上的*NLL 排序准确率*。主图报告这八项任务的未加权平均。图 12 的上方面板报告 MMLU 与 MMLU-Pro 的宏平均准确率。NLL 排序准确率只记录正确选项是否得分最好，而不记录它被偏好得有多强。因此对一道有 $C$ 个选项的题，我们把分数归一化为 $\pi(c)=\exp(-q_{c})/\sum_{j=1}^{C}\exp(-q_{j})$，并报告目标 NLL $-\log\pi(c^{\star})$，其中 $c^{\star}$ 是正确选项。数值越低，说明模型对正确选项赋予了更强的相对偏好，即使预测答案并未改变。这些结果见图 11 与 图 12 的下方面板。虚线表示随机选择的基线：准确率为 $1/C$，目标 NLL 为 $\log C$。两个指标评估的都是所给答案选项，而非自由生成。

![图 10](./imgs/arxiv-2610-40325/A4.F10.svg)

图 10：1B 模型的任务级 NLL 排序准确率。结果覆盖 ARC Easy、ARC Challenge、HellaSwag、PIQA、WinoGrande、OpenBookQA、CommonsenseQA 与 Social IQA。对每道题，模型预测"每 token 归一化 NLL"最低的候选。水平虚线表示随机选择准确率。连线连接实测检查点，并非拟合的缩放律。越高越好。

**循环在多数下游任务上提升表现。** 在 TPP $=160$ 时，*全栈循环*、*归一化移位 PLT* 与*归一化非移位 PLT* 在 图 10 的八项任务中有六项优于*基线*。最明显的改进出现在 ARC Challenge 与 HellaSwag，另有在 ARC Easy、PIQA、WinoGrande 与 OpenBookQA 上的额外增益。CommonsenseQA 仍接近随机选择基线，且在各训练预算间非单调变化，而 Social IQA 未表现出一致改进。没有哪种循环方法在所有任务上都占优，但*归一化移位 PLT* 总体上跟随顺序循环的各方法，说明并行循环执行不会带来系统性的下游准确率损失。

![图 11](./imgs/arxiv-2610-40325/A4.F11.svg)

图 11：同样八项任务上"按候选项归一化的正确答案 NLL"。候选分数由每 token 归一化 NLL 计算，并在可用答案之间归一化。这一连续指标衡量模型相对于其他选项有多强烈地偏好正确答案，也能反映那些不改变最高排序答案的变化。虚线表示有 $C$ 个候选的任务的随机选择取值 $\log C$。由于选项数与提示格式各不相同，数值应在数据集内部比较，而非跨数据集比较。越低越好。

**循环在多数下游任务上降低正确答案 NLL。** 图 11 中的目标 NLL 结果与准确率呈现相同的总体格局。在 TPP $=160$ 时，每种循环方法在同样的六项任务上都取得了比*基线*更低的、按选项归一化的目标 NLL。CommonsenseQA 仍然波动且接近其随机选择基线，而 Social IQA 的差异更小且依赖具体方法。因此，总体改进分布在若干任务上，而不是由单一基准驱动，尽管它并非普适。

![图 12 上半](./imgs/arxiv-2610-40325/A4.F12_1.svg)

![图 12 下半](./imgs/arxiv-2610-40325/A4.F12_2.svg)

图 12：1B 模型的 MMLU 与 MMLU-Pro 结果。上：宏平均的 NLL 排序准确率，其中预测答案取每 token 归一化 NLL 最低的候选。下：按候选项归一化的正确答案 NLL。准确率仍接近各自的随机选择基线，而按候选项归一化的正确答案 NLL 仍处于或高于随机选择参照，尤其在 MMLU-Pro 上。虚线表示随机选择的表现。准确率越高、NLL 越低越好。

**MMLU 与 MMLU-Pro 仍接近随机。** 我们把这两个基准排除在八任务主图均值之外，在 图 12 中单独报告。在整个 TPP 扫描中，没有任何一种架构取得一致的 NLL 排序准确率优势。尽管 MMLU-Pro 上按候选项归一化的正确答案 NLL 随训练增加而总体改善，它仍高于随机选择参照。这些结果提供了有用的知识诊断，但并未显示循环在这一规模上提升了 MMLU 式表现。


## 附录 E 循环设计与区间的补充结果

本节给出支撑小节 3.2 的补充结果。图 3 中的 100M 与 500M 结果由 70M、200M、300M 上的实验、一项独立的 1B 研究，以及在更多数据集上的评测来补充。

### E.1 补充结果的实验设置

**模型与循环因子。** 对 70M 与 100M 模型，我们评估 TPP 取 10、20、40、70、100、120、140 与 160，配合各档循环因子；对 200M、300M 与 500M 模型，我们评估 TPP 取 10、20、40、70 与 100。并非每种配置都能产生稳定运行。1B 实验使用较小的循环因子集合，见小节 E.4。

**循环设计与训练计算量。** 我们使用小节 B.1 引入、图 2 示意的循环设计。图例中 Stack Loop 指全栈循环，Layer Loop 指逐层循环，Both Loop 指注意力与 MLP 子层各自独立循环。所有设计在各循环间使用完全参数共享。对一个有 $m$ 个 Transformer 块的模型，全栈循环把整条块序列重复 $m$ 次，逐层循环则在每个块进入下一个之前把它重复 $m$ 次；二者有效深度都是 $m$。中间变体把重复计算限制在网络中部的 $m$ 个块上：中栈循环把这 $m$ 个块作为一个栈一起重复，中层循环则把其中每个块各自重复。中间区域前后的块只使用一次，因此两种中间变体的有效深度同样是 $m$。于是同样的循环因子 $m$ 下，中间变体所需的训练计算量更少——只有网络中部被重复。

**评测。** 每个面板固定模型规模与 TPP（每非嵌入参数对应的训练 token 数）。我们报告教师强制的每字节比特数（BPB），越低越好。$m$ 个块的非循环模型是标准基线，标为 Vanilla。横轴为训练 FLOPs 的图中，标记形状表示循环因子。这些比较只反映训练计算量，不包含通信开销或实际硬件吞吐等系统层面效应。

**不稳定运行。** 某些配置在训练中变得不稳定，按统一判据被排除，图中以红星标记。若相应 BPB 落在所显示 y 轴范围之外，红星只画在面板边缘表示该运行不稳定，其纵向位置不应解读为实测 BPB。

### E.2 DCLM 上的 BPB 结果

![图 13](./imgs/arxiv-2610-40325/A5.F13.svg)

**图 13**：DCLM BPB versus loop factor L : 70M and 100M models. Results span TPP 10 to 160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Each panel fixes model scale and TPP, allowing the effect of increasing the loop factor to be compared across looping designs. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 14](./imgs/arxiv-2610-40325/A5.F14.svg)

**图 14**：DCLM BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10 to 100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Each panel fixes model scale and TPP, allowing the effect of increasing the loop factor to be compared across looping designs. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 15](./imgs/arxiv-2610-40325/A5.F15.svg)

**图 15**：DCLM BPB versus total training FLOPs: 70M and 100M models. Results span TPP 10 to 160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} .

![图 16](./imgs/arxiv-2610-40325/A5.F16.svg)

**图 16**：DCLM BPB versus total training FLOPs: 200M, 300M, and 500M models. Results span TPP 10 to 100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Middle-Stack Looping often achieves strong gains for a smaller increase in compute, while Full-Stack Looping can attain lower BPB when more training compute is available.


图 13–16 是 DCLM 上的完整扫描：70M–500M 各模型规模、TPP 10–160、循环因子与训练总 FLOPs 两个横轴。在固定 TPP 的视图里，全栈循环在较大规模与较高 TPP 下越来越占优；在 FLOPs 视图里，循环次数较少的中栈循环用更小的算力增量换来可观的质量改进。

### E.3 循环趋势在其他数据集上是否成立？

**语言建模语料（图 17–36）。**

![图 17](./imgs/arxiv-2610-40325/A5.F17.svg)

**图 17**：C4 English BPB versus loop factor L : 70M and 100M models. Results span TPP 10 to 160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . At these smaller scales, several looping designs remain competitive, while the improvement from increasing L generally diminishes at larger loop factors. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 18](./imgs/arxiv-2610-40325/A5.F18.svg)

**图 18**：C4 English BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10 to 100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . As model scale and TPP increase, Full-Stack Looping more consistently attains lower BPB, while the marginal improvement from increasing L becomes smaller. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 19](./imgs/arxiv-2610-40325/A5.F19.svg)

**图 19**：C4 English BPB versus total training FLOPs: 70M and 100M models. Results span TPP 10 to 160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Middle-Stack Looping often captures much of the quality improvement with a smaller increase in training compute, while spending additional FLOPs through larger loop factors eventually shows diminishing returns. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 20](./imgs/arxiv-2610-40325/A5.F20.svg)

**图 20**：C4 English BPB versus total training FLOPs: 200M, 300M, and 500M models. Results span TPP 10 to 100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Middle-Stack Looping often provides strong gains for a smaller increase in training compute, while Full-Stack Looping can attain lower BPB when more compute is available, particularly at the larger model scales. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 21](./imgs/arxiv-2610-40325/A5.F21.svg)

**图 21**：WikiText-103 BPB versus loop factor L : 70M and 100M models. Results span TPP 10 to 160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . At these smaller scales, several looping designs remain competitive, while the improvement from increasing L generally diminishes at larger loop factors. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 22](./imgs/arxiv-2610-40325/A5.F22.svg)

**图 22**：WikiText-103 BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10 to 100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . As model scale and TPP increase, Full-Stack Looping more consistently attains lower BPB, while the marginal improvement from increasing L becomes smaller. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 23](./imgs/arxiv-2610-40325/A5.F23.svg)

**图 23**：WikiText-103 BPB versus total training FLOPs: 70M and 100M models. Results span TPP 10 to 160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Middle-Stack Looping often captures much of the quality improvement with a smaller increase in training compute, while increasing the loop factor further eventually gives diminishing returns. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 24](./imgs/arxiv-2610-40325/A5.F24.svg)

**图 24**：WikiText-103 BPB versus total training FLOPs: 200M, 300M, and 500M models. Results span TPP 10 to 100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Middle-Stack Looping often provides strong gains for a smaller increase in training compute, while Full-Stack Looping can attain lower BPB when more compute is available, particularly at larger model scales. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 25](./imgs/arxiv-2610-40325/A5.F25.svg)

**图 25**：Dolma v1.5 BPB versus loop factor L : 70M and 100M models. Results span TPP 10 to 160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . At these smaller scales, several looping designs remain competitive, while the improvement from increasing L generally diminishes at larger loop factors. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 26](./imgs/arxiv-2610-40325/A5.F26.svg)

**图 26**：Dolma v1.5 BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10 to 100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . As model scale and TPP increase, Full-Stack Looping more consistently attains lower BPB, while the marginal improvement from increasing L becomes smaller. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 27](./imgs/arxiv-2610-40325/A5.F27.svg)

**图 27**：Dolma v1.5 BPB versus total training FLOPs: 70M and 100M models. Results span TPP 10 to 160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Middle-Stack Looping often captures much of the quality improvement with a smaller increase in training compute, while increasing the loop factor further eventually gives diminishing returns. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 28](./imgs/arxiv-2610-40325/A5.F28.svg)

**图 28**：Dolma v1.5 BPB versus total training FLOPs: 200M, 300M, and 500M models. Results span TPP 10 to 100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Middle-Stack Looping often provides strong gains for a smaller increase in training compute, while Full-Stack Looping can attain lower BPB when more compute is available, particularly at larger model scales. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 29](./imgs/arxiv-2610-40325/A5.F29.svg)

**图 29**：RedPajama BPB versus loop factor L : 70M and 100M models. Results span TPP 10–160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . At these smaller scales, several looping designs remain competitive, while the improvement from increasing L generally diminishes at larger loop factors. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 30](./imgs/arxiv-2610-40325/A5.F30.svg)

**图 30**：RedPajama BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10–100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . As model scale and TPP increase, Full-Stack Looping more consistently attains lower BPB, while the marginal improvement from increasing L becomes smaller. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 31](./imgs/arxiv-2610-40325/A5.F31.svg)

**图 31**：RedPajama BPB versus total training FLOPs: 70M and 100M models. Results span TPP 10–160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Middle-Stack Looping often captures much of the quality improvement with a smaller increase in training compute, while increasing the loop factor further eventually gives diminishing returns. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 32](./imgs/arxiv-2610-40325/A5.F32.svg)

**图 32**：RedPajama BPB versus total training FLOPs: 200M, 300M, and 500M models. Results span TPP 10–100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Middle-Stack Looping often provides strong gains for a smaller increase in training compute, while Full-Stack Looping can attain lower BPB when more compute is available, particularly at larger model scales. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 33](./imgs/arxiv-2610-40325/A5.F33.svg)

**图 33**：Dolma programming-language BPB versus loop factor L : 70M and 100M models. Results span TPP 10–160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . At these smaller scales, Middle-Stack Looping is often competitive with Full-Stack Looping, while the improvement from increasing L generally diminishes at larger loop factors. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 34](./imgs/arxiv-2610-40325/A5.F34.svg)

**图 34**：Dolma programming-language BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10–100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . As model scale and TPP increase, Full-Stack Looping becomes more consistently favorable, while the marginal improvement from increasing L becomes smaller. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 35](./imgs/arxiv-2610-40325/A5.F35.svg)

**图 35**：Dolma programming-language BPB versus total training FLOPs: 70M and 100M models. Results span TPP 10–160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Middle-Stack Looping often provides strong quality improvements for a smaller increase in training compute, while spending additional FLOPs through larger loop factors eventually shows diminishing returns. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .

![图 36](./imgs/arxiv-2610-40325/A5.F36.svg)

**图 36**：Dolma programming-language BPB versus total training FLOPs: 200M, 300M, and 500M models. Results span TPP 10–100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Middle-Stack Looping remains competitive for smaller increases in training compute, while Full-Stack Looping can attain lower BPB when more compute is available, particularly at the larger model scales. Each panel fixes model scale and TPP. Lower BPB is better; red stars denote unstable runs as described in Subsec. E.1 .


**语言建模语料（图 17–36）。**

**语言建模语料。** C4、WikiText-103、Dolma v1.5、RedPajama 与 Dolma 编程语言上的结果（图 17–36）大体重现了 DCLM 的格局：较小模型规模与较低 TPP 下，多种设计互有胜负，更可取的设计取决于训练区间与循环因子；随模型规模与 TPP 增大，全栈循环更一致地取得更低 BPB；而按训练算力看，浅层中栈循环仍具吸引力，因为它能用较小的 FLOPs 增量带来实质质量提升。增益随循环因子增大而递减这一点也普遍成立。

**数学与代码语料。****数学与代码似然（图 37–44）。**

![图 37](./imgs/arxiv-2610-40325/A5.F37.svg)

**图 37**：GSM8K BPB versus loop factor L : 70M and 100M models. Results span TPP 10–160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Several looping designs remain competitive, while the improvement from increasing L generally diminishes at larger loop factors. Each panel fixes model scale and TPP. BPB measures teacher-forced likelihood rather than answer accuracy; lower BPB is better. Red stars denote unstable runs as described in Subsec. E.1 .

![图 38](./imgs/arxiv-2610-40325/A5.F38.svg)

**图 38**：GSM8K BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10–100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Full-Stack Looping becomes more favorable as model scale and TPP increase, although the differences across looping designs remain less uniform than on the general pretraining corpora. Each panel fixes model scale and TPP. BPB measures teacher-forced likelihood rather than answer accuracy; lower BPB is better.

![图 39](./imgs/arxiv-2610-40325/A5.F39.svg)

**图 39**：MATH BPB versus loop factor L : 70M and 100M models. Results span TPP 10–160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Several looping designs remain competitive at smaller training budgets, while the improvement from increasing L generally diminishes at larger loop factors. Each panel fixes model scale and TPP. BPB measures teacher-forced likelihood rather than answer accuracy; lower BPB is better. Red stars denote unstable runs as described in Subsec. E.1 .

![图 40](./imgs/arxiv-2610-40325/A5.F40.svg)

**图 40**：MATH BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10–100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Full-Stack Looping becomes more consistently favorable as model scale and TPP increase. Each panel fixes model scale and TPP. BPB measures teacher-forced likelihood rather than answer accuracy; lower BPB is better.

![图 41](./imgs/arxiv-2610-40325/A5.F41.svg)

**图 41**：HumanEval BPB versus loop factor L : 70M and 100M models. Results span TPP 10–160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . The preferred design varies across training budgets, and increasing L does not always improve BPB. Each panel fixes model scale and TPP. BPB measures teacher-forced likelihood rather than execution accuracy; lower BPB is better. Red stars denote unstable runs as described in Subsec. E.1 .

![图 42](./imgs/arxiv-2610-40325/A5.F42.svg)

**图 42**：HumanEval BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10–100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Full-Stack Looping becomes more favorable at larger model scales and higher TPP, although it does not dominate every setting. Each panel fixes model scale and TPP. Lower BPB is better.

![图 43](./imgs/arxiv-2610-40325/A5.F43.svg)

**图 43**：MBPP BPB versus loop factor L : 70M and 100M models. Results span TPP 10–160 and loop factors L ∈ { 1 , 2 , 4 , 8 , 16 , 32 } L\in\{1,2,4,8,16,32\} . Several looping designs remain competitive, while the improvement from increasing L generally diminishes at larger loop factors. Each panel fixes model scale and TPP. BPB measures teacher-forced likelihood rather than execution accuracy; lower BPB is better. Red stars denote unstable runs as described in Subsec. E.1 .

![图 44](./imgs/arxiv-2610-40325/A5.F44.svg)

**图 44**：MBPP BPB versus loop factor L : 200M, 300M, and 500M models. Results span TPP 10–100 and loop factors L ∈ { 1 , 2 , 4 , 8 } L\in\{1,2,4,8\} . Full-Stack Looping becomes more favorable as model scale and TPP increase, although the preferred design remains more task-dependent than on the general pretraining corpora. Each panel fixes model scale and TPP. Lower BPB is better.




**数学与代码似然（图 37–44）。**

 GSM8K、MATH、HumanEval 与 MBPP 上的教师强制 BPB（图 37–44）呈现与语言建模语料一致的趋势。

### E.4 1B 规模的循环

![图 45](./imgs/arxiv-2610-40325/A5.F45.svg)

**图 45**：DCLM BPB versus loop factor L at 1B. Full-stack, middle-stack, and Per-Layer Looping are evaluated at TPP 10 and 40 over L ∈ { 1 , 2 , 4 } L\in\{1,2,4\} . All three improve over the non-looped L = 1 L=1 model, with Full-Stack Looping attaining the lowest BPB at matched loop counts. Lower is better.

![图 46](./imgs/arxiv-2610-40325/A5.F46.svg)

**图 46**：DCLM BPB versus training FLOPs at 1B. The same models are compared at TPP 10 and 40. Middle-Stack Looping improves BPB with a smaller increase in FLOPs, while full-stack looping reaches lower BPB with more compute. The horizontal axis is logarithmic; marker shape denotes L . Lower is better.

![图 47](./imgs/arxiv-2610-40325/A5.F47.svg)

**图 47**：C4 BPB versus loop factor L at 1B. Non-looped, full-stack, middle-stack, and per-layer models are compared at TPP 10 and 40 over L ∈ { 1 , 2 , 4 } L\in\{1,2,4\} . Each panel fixes TPP; lower BPB is better.

![图 48](./imgs/arxiv-2610-40325/A5.F48.svg)

**图 48**：C4 BPB versus training FLOPs at 1B. The same checkpoints are plotted against total training FLOPs at TPP 10 and 40. The horizontal axis is logarithmic; marker shape denotes L . Lower BPB is better.

![图 49](./imgs/arxiv-2610-40325/A5.F49.svg)

**图 49**：Dolma v1.5 BPB versus loop factor L at 1B. Non-looped, full-stack, middle-stack, and per-layer models are compared at TPP 10 and 40 over L ∈ { 1 , 2 , 4 } L\in\{1,2,4\} . Each panel fixes TPP; lower BPB is better.

![图 50](./imgs/arxiv-2610-40325/A5.F50.svg)

**图 50**：Dolma v1.5 BPB versus training FLOPs at 1B. The same checkpoints are plotted against total training FLOPs at TPP 10 and 40. The horizontal axis is logarithmic; marker shape denotes L . Lower BPB is better.

![图 51](./imgs/arxiv-2610-40325/A5.F51.svg)

**图 51**：Dolma programming-languages BPB versus loop factor L at 1B. Non-looped, full-stack, middle-stack, and per-layer models are compared at TPP 10 and 40 over L ∈ { 1 , 2 , 4 } L\in\{1,2,4\} . Each panel fixes TPP; lower BPB is better.

![图 52](./imgs/arxiv-2610-40325/A5.F52.svg)

**图 52**：Dolma programming-languages BPB versus training FLOPs at 1B. The same checkpoints are plotted against total training FLOPs at TPP 10 and 40. The horizontal axis is logarithmic; marker shape denotes L . Lower BPB is better.

![图 53](./imgs/arxiv-2610-40325/A5.F53.svg)

**图 53**：RedPajama BPB versus loop factor L at 1B. Non-looped, full-stack, middle-stack, and per-layer models are compared at TPP 10 and 40 over L ∈ { 1 , 2 , 4 } L\in\{1,2,4\} . Each panel fixes TPP; lower BPB is better.

![图 54](./imgs/arxiv-2610-40325/A5.F54.svg)

**图 54**：RedPajama BPB versus training FLOPs at 1B. The same checkpoints are plotted against total training FLOPs at TPP 10 and 40. The horizontal axis is logarithmic; marker shape denotes L . Lower BPB is better.

![图 55](./imgs/arxiv-2610-40325/A5.F55.svg)

**图 55**：WikiText-103 BPB versus loop factor L at 1B. Non-looped, full-stack, middle-stack, and per-layer models are compared at TPP 10 and 40 over L ∈ { 1 , 2 , 4 } L\in\{1,2,4\} . Each panel fixes TPP; lower BPB is better.

![图 56](./imgs/arxiv-2610-40325/A5.F56.svg)

**图 56**：WikiText-103 BPB versus training FLOPs at 1B. The same checkpoints are plotted against total training FLOPs at TPP 10 and 40. The horizontal axis is logarithmic; marker shape denotes L . Lower BPB is better.


我们检验小规模上观察到的质量–算力权衡在 1B 参数下是否延续（图 45–56，覆盖 DCLM、C4、Dolma v1.5、Dolma 编程语言、RedPajama、WikiText-103 六个语料）。聚焦于小规模扫描中最具竞争力的设计：全栈循环、中栈循环，以及浅循环次数下的逐层循环。在 DCLM 上，三种循环调度都优于非循环模型，且循环次数相同时全栈循环取得最低 BPB；中栈循环的额外训练 FLOPs 更少，而全栈循环可以花更多算力换取更低 BPB。其余五个语料上的结论一致。

## 附录 F 循环专用化的补充结果

本节给出支撑小节 3.3 的补充结果。正文用 DCLM 上的 300M 全栈模型说明循环专属修正随循环次数增加而变得更有用；这里检验该结论能否跨模型规模、训练预算、循环调度与评测数据集成立。

### F.1 实验设置

**模型与覆盖范围。** 主扫描覆盖 70M、100M、200M、300M 模型，TPP 取 10、40、100，并配合各档循环次数；评估全栈、逐层、中栈与中层四种循环。每种设定下基线在每轮循环中共享权重，我们将其与循环 LoRA、循环矩阵、循环 Softmax 比较。当某次运行的全局平均训练损失超过 5 时，我们判定其不稳定并排除——该判据只排除了 300M 逐层模型在某一循环次数与 TPP 100 下的三个专用化变体，这些点被略去，曲线不跨缺口相连。针对性的 500M 与 1B 实验使用全栈循环。

**循环专用化。** 基线在每轮循环中复用同一个权重矩阵。给每轮循环一个不同的完整权重矩阵可以实现专用化，但会基本抹去权重复用带来的参数节省。我们改为保留共享权重矩阵，并加入一个小的循环专属低秩修正。

### F.2 70M 到 300M 的结果

<details>
<summary>图 57 的分面（4 张）</summary>

![图 57](./imgs/arxiv-2610-40325/A6.F57_1.svg)
![图 57](./imgs/arxiv-2610-40325/A6.F57_2.svg)
![图 57](./imgs/arxiv-2610-40325/A6.F57_3.svg)
![图 57](./imgs/arxiv-2610-40325/A6.F57_4.svg)

</details>

**图 57**：Specialization helps more as the number of loops increases, consistently across TPP. DCLM BPB versus loop count for 70M–300M full-stack models at TPP 10, 40, and 100. Specialization provides a small improvement at L = 2 L=2 and clearer gains at L = 4 L=4 and L = 8 L=8 . Increasing TPP also generally lowers BPB. Lower is better.

<details>
<summary>图 58 的分面（4 张）</summary>

![图 58](./imgs/arxiv-2610-40325/A6.F58_1.svg)
![图 58](./imgs/arxiv-2610-40325/A6.F58_2.svg)
![图 58](./imgs/arxiv-2610-40325/A6.F58_3.svg)
![图 58](./imgs/arxiv-2610-40325/A6.F58_4.svg)

</details>

**图 58**：Specialization improves DCLM BPB with relatively few additional parameters across TPP. Results cover 70M–300M full-stack models at TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Higher TPP generally lowers BPB. Lower is better.

![图 59](./imgs/arxiv-2610-40325/A6.F59.svg)

**图 59**：Adding independently parameterized layers can achieve lower BPB but requires substantially more storage. Rows show 100M, 200M, 300M, and 500M models; columns show TPP 10, 40, and 100. The purple diamond is the matched doubled-depth model. The final tick after the broken axis gives its true increase in non-embedding parameters. Lower BPB is better.

<details>
<summary>图 60 的分面（4 张）</summary>

![图 60](./imgs/arxiv-2610-40325/A6.F60_1.svg)
![图 60](./imgs/arxiv-2610-40325/A6.F60_2.svg)
![图 60](./imgs/arxiv-2610-40325/A6.F60_3.svg)
![图 60](./imgs/arxiv-2610-40325/A6.F60_4.svg)

</details>

**图 60**：When parameters can be stored, additional physical depth can be a better use of training FLOPs. DCLM BPB versus total training FLOPs for 70M–300M models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. Lower BPB is better.

<details>
<summary>图 61 的分面（4 张）</summary>

![图 61](./imgs/arxiv-2610-40325/A6.F61_1.svg)
![图 61](./imgs/arxiv-2610-40325/A6.F61_2.svg)
![图 61](./imgs/arxiv-2610-40325/A6.F61_3.svg)
![图 61](./imgs/arxiv-2610-40325/A6.F61_4.svg)

</details>

**图 61**：Specialization generally helps more as the number of loops increases. C4 English BPB versus loop count for 70M–300M full-stack models at TPP 10, 40, and 100. Specialization is generally more useful at L = 4 L=4 and L = 8 L=8 than at L = 2 L=2 . Increasing TPP also generally lowers BPB. Lower is better.

<details>
<summary>图 62 的分面（4 张）</summary>

![图 62](./imgs/arxiv-2610-40325/A6.F62_1.svg)
![图 62](./imgs/arxiv-2610-40325/A6.F62_2.svg)
![图 62](./imgs/arxiv-2610-40325/A6.F62_3.svg)
![图 62](./imgs/arxiv-2610-40325/A6.F62_4.svg)

</details>

**图 62**：Specialization improves C4 English BPB with relatively few additional parameters. Results cover 70M–300M full-stack models at TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Higher TPP generally lowers BPB. Lower is better.

![图 63](./imgs/arxiv-2610-40325/A6.F63.svg)

**图 63**：Adding independently parameterized layers can achieve lower C4 English BPB but requires substantially more storage. Rows show 100M, 200M, 300M, and 500M models; columns show TPP 10, 40, and 100. The purple diamond is the matched doubled-depth Transformer. The final tick after the broken axis gives its true increase in non-embedding parameters. Lower BPB is better.

<details>
<summary>图 64 的分面（4 张）</summary>

![图 64](./imgs/arxiv-2610-40325/A6.F64_1.svg)
![图 64](./imgs/arxiv-2610-40325/A6.F64_2.svg)
![图 64](./imgs/arxiv-2610-40325/A6.F64_3.svg)
![图 64](./imgs/arxiv-2610-40325/A6.F64_4.svg)

</details>

**图 64**：Low parameter overhead does not necessarily mean better training-compute efficiency. C4 English BPB versus total training FLOPs for 70M–300M models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. Lower is better.

<details>
<summary>图 65 的分面（4 张）</summary>

![图 65](./imgs/arxiv-2610-40325/A6.F65_1.svg)
![图 65](./imgs/arxiv-2610-40325/A6.F65_2.svg)
![图 65](./imgs/arxiv-2610-40325/A6.F65_3.svg)
![图 65](./imgs/arxiv-2610-40325/A6.F65_4.svg)

</details>

**图 65**：Specialization generally helps more as the number of loops increases. WikiText-103 BPB versus loop count for 70M–300M full-stack models at TPP 10, 40, and 100. Specialization is generally more useful at L = 4 L=4 and L = 8 L=8 than at L = 2 L=2 . Increasing TPP also generally lowers BPB. Lower is better.

<details>
<summary>图 66 的分面（4 张）</summary>

![图 66](./imgs/arxiv-2610-40325/A6.F66_1.svg)
![图 66](./imgs/arxiv-2610-40325/A6.F66_2.svg)
![图 66](./imgs/arxiv-2610-40325/A6.F66_3.svg)
![图 66](./imgs/arxiv-2610-40325/A6.F66_4.svg)

</details>

**图 66**：Specialization improves WikiText-103 BPB with relatively few additional parameters. Results cover 70M–300M full-stack models at TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Higher TPP generally lowers BPB. Lower is better.

![图 67](./imgs/arxiv-2610-40325/A6.F67.svg)

**图 67**：Adding independently parameterized layers can achieve lower WikiText-103 BPB but requires substantially more storage. Rows show 100M, 200M, 300M, and 500M models; columns show TPP 10, 40, and 100. The purple diamond is the matched doubled-depth Transformer. The final tick after the broken axis gives its true increase in non-embedding parameters. Lower BPB is better.

<details>
<summary>图 68 的分面（4 张）</summary>

![图 68](./imgs/arxiv-2610-40325/A6.F68_1.svg)
![图 68](./imgs/arxiv-2610-40325/A6.F68_2.svg)
![图 68](./imgs/arxiv-2610-40325/A6.F68_3.svg)
![图 68](./imgs/arxiv-2610-40325/A6.F68_4.svg)

</details>

**图 68**：Low parameter overhead does not necessarily mean better training-compute efficiency. WikiText-103 BPB versus total training FLOPs for 70M–300M models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. Lower is better.

<details>
<summary>图 69 的分面（4 张）</summary>

![图 69](./imgs/arxiv-2610-40325/A6.F69_1.svg)
![图 69](./imgs/arxiv-2610-40325/A6.F69_2.svg)
![图 69](./imgs/arxiv-2610-40325/A6.F69_3.svg)
![图 69](./imgs/arxiv-2610-40325/A6.F69_4.svg)

</details>

**图 69**：Specialization generally helps more as the number of loops increases. Dolma v1.5 BPB versus loop count for 70M–300M full-stack models at TPP 10, 40, and 100. Specialization is generally more useful at L = 4 L=4 and L = 8 L=8 than at L = 2 L=2 . Increasing TPP also generally lowers BPB. Lower is better.

<details>
<summary>图 70 的分面（4 张）</summary>

![图 70](./imgs/arxiv-2610-40325/A6.F70_1.svg)
![图 70](./imgs/arxiv-2610-40325/A6.F70_2.svg)
![图 70](./imgs/arxiv-2610-40325/A6.F70_3.svg)
![图 70](./imgs/arxiv-2610-40325/A6.F70_4.svg)

</details>

**图 70**：Specialization improves Dolma v1.5 BPB with relatively few additional parameters. Results cover 70M–300M full-stack models at TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Higher TPP generally lowers BPB. Lower is better.

![图 71](./imgs/arxiv-2610-40325/A6.F71.svg)

**图 71**：Adding independently parameterized layers can achieve lower Dolma v1.5 BPB but requires substantially more storage. Rows show 100M, 200M, 300M, and 500M models; columns show TPP 10, 40, and 100. The purple diamond is the matched doubled-depth Transformer. The final tick after the broken axis gives its true increase in non-embedding parameters. Lower BPB is better.

<details>
<summary>图 72 的分面（4 张）</summary>

![图 72](./imgs/arxiv-2610-40325/A6.F72_1.svg)
![图 72](./imgs/arxiv-2610-40325/A6.F72_2.svg)
![图 72](./imgs/arxiv-2610-40325/A6.F72_3.svg)
![图 72](./imgs/arxiv-2610-40325/A6.F72_4.svg)

</details>

**图 72**：Low parameter overhead does not necessarily mean better training-compute efficiency. Dolma v1.5 BPB versus total training FLOPs for 70M–300M models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. Lower is better.

<details>
<summary>图 73 的分面（4 张）</summary>

![图 73](./imgs/arxiv-2610-40325/A6.F73_1.svg)
![图 73](./imgs/arxiv-2610-40325/A6.F73_2.svg)
![图 73](./imgs/arxiv-2610-40325/A6.F73_3.svg)
![图 73](./imgs/arxiv-2610-40325/A6.F73_4.svg)

</details>

**图 73**：Specialization generally helps more as the number of loops increases. RedPajama BPB versus loop count for 70M–300M full-stack models at TPP 10, 40, and 100. Specialization is generally more useful at L = 4 L=4 and L = 8 L=8 than at L = 2 L=2 . Increasing TPP also generally lowers BPB. Lower is better.

<details>
<summary>图 74 的分面（4 张）</summary>

![图 74](./imgs/arxiv-2610-40325/A6.F74_1.svg)
![图 74](./imgs/arxiv-2610-40325/A6.F74_2.svg)
![图 74](./imgs/arxiv-2610-40325/A6.F74_3.svg)
![图 74](./imgs/arxiv-2610-40325/A6.F74_4.svg)

</details>

**图 74**：Specialization improves RedPajama BPB with relatively few additional parameters. Results cover 70M–300M full-stack models at TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Higher TPP generally lowers BPB. Lower is better.

![图 75](./imgs/arxiv-2610-40325/A6.F75.svg)

**图 75**：Adding independently parameterized layers can achieve lower RedPajama BPB but requires substantially more storage. Rows show 100M, 200M, 300M, and 500M models; columns show TPP 10, 40, and 100. The purple diamond is the matched doubled-depth Transformer. The final tick after the broken axis gives its true increase in non-embedding parameters. Lower BPB is better.

<details>
<summary>图 76 的分面（4 张）</summary>

![图 76](./imgs/arxiv-2610-40325/A6.F76_1.svg)
![图 76](./imgs/arxiv-2610-40325/A6.F76_2.svg)
![图 76](./imgs/arxiv-2610-40325/A6.F76_3.svg)
![图 76](./imgs/arxiv-2610-40325/A6.F76_4.svg)

</details>

**图 76**：Low parameter overhead does not necessarily mean better training-compute efficiency. RedPajama BPB versus total training FLOPs for 70M–300M models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. Lower is better.

<details>
<summary>图 77 的分面（4 张）</summary>

![图 77](./imgs/arxiv-2610-40325/A6.F77_1.svg)
![图 77](./imgs/arxiv-2610-40325/A6.F77_2.svg)
![图 77](./imgs/arxiv-2610-40325/A6.F77_3.svg)
![图 77](./imgs/arxiv-2610-40325/A6.F77_4.svg)

</details>

**图 77**：Specialization generally helps more as the number of loops increases. Dolma Programming Languages BPB versus loop count for 70M–300M full-stack models at TPP 10, 40, and 100. Specialization is generally more useful at L = 4 L=4 and L = 8 L=8 than at L = 2 L=2 . Increasing TPP also generally lowers BPB. Lower is better.

<details>
<summary>图 78 的分面（4 张）</summary>

![图 78](./imgs/arxiv-2610-40325/A6.F78_1.svg)
![图 78](./imgs/arxiv-2610-40325/A6.F78_2.svg)
![图 78](./imgs/arxiv-2610-40325/A6.F78_3.svg)
![图 78](./imgs/arxiv-2610-40325/A6.F78_4.svg)

</details>

**图 78**：Specialization can improve Dolma Programming Languages BPB with relatively few additional parameters. Results cover 70M–300M full-stack models at TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Higher TPP generally lowers BPB. Lower is better.

![图 79](./imgs/arxiv-2610-40325/A6.F79.svg)

**图 79**：Adding independently parameterized layers can achieve lower Dolma Programming Languages BPB but requires substantially more storage. Rows show 100M, 200M, 300M, and 500M models; columns show TPP 10, 40, and 100. The purple diamond is the matched doubled-depth Transformer. The final tick after the broken axis gives its true increase in non-embedding parameters. Lower BPB is better.

<details>
<summary>图 80 的分面（4 张）</summary>

![图 80](./imgs/arxiv-2610-40325/A6.F80_1.svg)
![图 80](./imgs/arxiv-2610-40325/A6.F80_2.svg)
![图 80](./imgs/arxiv-2610-40325/A6.F80_3.svg)
![图 80](./imgs/arxiv-2610-40325/A6.F80_4.svg)

</details>

**图 80**：Low parameter overhead does not necessarily mean better training-compute efficiency. Dolma Programming Languages BPB versus total training FLOPs for 70M–300M models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. Lower is better.

![图 81](./imgs/arxiv-2610-40325/A6.F81.svg)

**图 81**：Model scale and TPP reliably improve GSM8K likelihood, whereas the benefit of specialization depends on the configuration. Teacher-forced GSM8K BPB versus loop count for 70M–300M full-stack models. Rows vary model size and columns show TPP 10, 40, and 100. Specialization often helps at L = 4 L=4 or L = 8 L=8 , but the gain is not uniform. Lower BPB is better; these values do not measure final-answer accuracy.

![图 82](./imgs/arxiv-2610-40325/A6.F82.svg)

**图 82**：The doubled-depth Transformer gives the lowest GSM8K BPB, while specialization uses far fewer additional parameters. Rows show 70M, 100M, 200M, and 300M models; columns show TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Insets enlarge the specialization range, and the separated reference point denotes the doubled-depth Transformer. Lower BPB is better.

![图 83](./imgs/arxiv-2610-40325/A6.F83.svg)

**图 83**：At comparable training FLOPs, doubling depth is stronger than adding and specializing more loops on GSM8K. Teacher-forced BPB versus total training FLOPs for 70M–300M models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. The doubled-depth Transformer is included as a reference. Lower BPB is better.

![图 84](./imgs/arxiv-2610-40325/A6.F84.svg)

**图 84**：MATH likelihood improves with model scale, TPP, and, more modestly, loop-specific specialization. Teacher-forced MATH BPB versus loop count for 70M–300M full-stack models. Rows vary model size and columns show TPP 10, 40, and 100. Specialization is most consistently useful at L = 4 L=4 and L = 8 L=8 beyond the smallest scale. Lower BPB is better; these values do not measure final-answer accuracy.

![图 85](./imgs/arxiv-2610-40325/A6.F85.svg)

**图 85**：Specialization improves MATH BPB with little added storage, while the doubled-depth Transformer remains strongest. Rows show 70M, 100M, 200M, and 300M models; columns show TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Insets enlarge the specialization range, and the separated reference point denotes the doubled-depth Transformer. Lower BPB is better.

![图 86](./imgs/arxiv-2610-40325/A6.F86.svg)

**图 86**：Doubling depth provides lower MATH BPB than adding and specializing loops at comparable training FLOPs. Teacher-forced BPB versus total training FLOPs for 70M–300M models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. The doubled-depth Transformer is included as a reference. Lower BPB is better.

![图 87](./imgs/arxiv-2610-40325/A6.F87.svg)

**图 87**：Specialization usually improves HumanEval likelihood, but the best loop count and method depend on model size and TPP. Absolute teacher-forced BPB versus loop count for 70M–300M full-stack models. Rows vary model size and columns show TPP 10, 40, and 100. Lower BPB is better; these values do not measure execution accuracy or pass@ k .

![图 88](./imgs/arxiv-2610-40325/A6.F88.svg)

**图 88**：The doubled-depth Transformer achieves lower HumanEval BPB, while specialization improves identical weights with far less storage. Results cover 70M–300M full-stack models at TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Insets enlarge the specialization range, and the separated reference point denotes the doubled-depth Transformer. Lower BPB is better.

![图 89](./imgs/arxiv-2610-40325/A6.F89.svg)

**图 89**：At comparable training FLOPs, doubling depth gives lower HumanEval BPB than adding and specializing more loops. HumanEval BPB versus total training FLOPs for 70M–300M full-stack models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. The doubled-depth Transformer is included as a reference. Lower BPB is better.

![图 90](./imgs/arxiv-2610-40325/A6.F90.svg)

**图 90**：Specialization improves MBPP likelihood in most settings, while the best loop count and method remain configuration-dependent. Absolute teacher-forced BPB versus loop count for 70M–300M full-stack models. Rows vary model size and columns show TPP 10, 40, and 100. Lower BPB is better; these values do not measure execution accuracy or pass@ k .

![图 91](./imgs/arxiv-2610-40325/A6.F91.svg)

**图 91**：The doubled-depth Transformer usually reaches lower MBPP BPB, while specialization is competitive at 70M and requires far less storage. Results cover 70M–300M full-stack models at TPP 10, 40, and 100. The horizontal axis reports additional non-embedding parameters relative to the identical-weight model. Insets enlarge the specialization range, and the separated reference point denotes the doubled-depth Transformer. Lower BPB is better.

![图 92](./imgs/arxiv-2610-40325/A6.F92.svg)

**图 92**：Doubling depth gives lower MBPP BPB than adding and specializing loops at comparable training FLOPs. MBPP BPB versus total training FLOPs for 70M–300M full-stack models at TPP 10, 40, and 100. Training FLOPs include repeated loop execution, loop-specific corrections, attention-score computation, and the realized token budget. The doubled-depth Transformer is included as a reference. Lower BPB is better.

![图 93](./imgs/arxiv-2610-40325/A6.F93.svg)

**图 93**：At L = 2 L=2 , Full-Stack Looping is strongest and receives the clearest benefit from specialization. Results use 300M models at TPP 40. Each panel shows one evaluation corpus. Within each looping schedule, bars compare Loop Matrix, Loop LoRA, and Loop Softmax; stars mark the lowest BPB. Per-layer specialization is less consistently beneficial. Lower BPB is better.

![图 94](./imgs/arxiv-2610-40325/A6.F94.svg)

**图 94**：At L = 4 L=4 , specialization further strengthens full-stack looping but remains less useful for Per-Layer Looping. Results use 300M models at TPP 40. Each panel shows one evaluation corpus. Within each looping schedule, bars compare Loop Matrix, Loop LoRA, and Loop Softmax; stars mark the lowest BPB. Lower BPB is better.

![图 95](./imgs/arxiv-2610-40325/A6.F95.svg)

**图 95**：At L = 8 L=8 , Full-Stack Looping obtains the largest gains from specialization, while per-layer gains remain inconsistent. Results use 300M models at TPP 40. Each panel shows one evaluation corpus. Within each looping schedule, bars compare Loop Matrix, Loop LoRA, and Loop Softmax; stars mark the lowest BPB. Lower BPB is better.

![图 96](./imgs/arxiv-2610-40325/A6.F96.svg)

**图 96**：Loop-specific specialization remains useful at 500M and 1B on DCLM. Full-stack results are shown against loop count for the completed TPP settings. The improvement is generally clearest at the larger loop counts, although the absolute differences are smaller than in the 70M–300M sweep. Blank or disconnected cells are unavailable and are not imputed. Lower BPB is better.

![图 97](./imgs/arxiv-2610-40325/A6.F97.svg)

**图 97**：The larger-scale specialization gains require relatively few additional stored parameters on DCLM. BPB is plotted against additional non-embedding parameters relative to the identical-weight full-stack model. Lower BPB is better.

![图 98](./imgs/arxiv-2610-40325/A6.F98.svg)

**图 98**：Specialization continues to improve Full-Stack Looping after accounting for its additional training cost on DCLM. Training FLOPs include repeated execution, loop-specific corrections, attention-score computation, and realized training tokens. Lower BPB is better.

![图 99](./imgs/arxiv-2610-40325/A6.F99.svg)

**图 99**：Loop-specific specialization remains useful at 500M and 1B on C4 English. Full-stack results are shown against loop count for the completed TPP settings. The improvement is generally clearest at the larger loop counts, although the absolute differences are smaller than in the 70M–300M sweep. Blank or disconnected cells are unavailable and are not imputed. Lower BPB is better.

![图 100](./imgs/arxiv-2610-40325/A6.F100.svg)

**图 100**：The larger-scale specialization gains require relatively few additional stored parameters on C4 English. BPB is plotted against additional non-embedding parameters relative to the identical-weight full-stack model. Lower BPB is better.

![图 101](./imgs/arxiv-2610-40325/A6.F101.svg)

**图 101**：Specialization continues to improve Full-Stack Looping after accounting for its additional training cost on C4 English. Training FLOPs include repeated execution, loop-specific corrections, attention-score computation, and realized training tokens. Lower BPB is better.

![图 102](./imgs/arxiv-2610-40325/A6.F102.svg)

**图 102**：Loop-specific specialization remains useful at 500M and 1B on WikiText-103. Full-stack results are shown against loop count for the completed TPP settings. The improvement is generally clearest at the larger loop counts, although the absolute differences are smaller than in the 70M–300M sweep. Blank or disconnected cells are unavailable and are not imputed. Lower BPB is better.

![图 103](./imgs/arxiv-2610-40325/A6.F103.svg)

**图 103**：The larger-scale specialization gains require relatively few additional stored parameters on WikiText-103. BPB is plotted against additional non-embedding parameters relative to the identical-weight full-stack model. Lower BPB is better.

![图 104](./imgs/arxiv-2610-40325/A6.F104.svg)

**图 104**：Specialization continues to improve Full-Stack Looping after accounting for its additional training cost on WikiText-103. Training FLOPs include repeated execution, loop-specific corrections, attention-score computation, and realized training tokens. Lower BPB is better.

![图 105](./imgs/arxiv-2610-40325/A6.F105.svg)

**图 105**：Loop-specific specialization remains useful at 500M and 1B on Dolma v1.5. Full-stack results are shown against loop count for the completed TPP settings. The improvement is generally clearest at the larger loop counts, although the absolute differences are smaller than in the 70M–300M sweep. Blank or disconnected cells are unavailable and are not imputed. Lower BPB is better.

![图 106](./imgs/arxiv-2610-40325/A6.F106.svg)

**图 106**：The larger-scale specialization gains require relatively few additional stored parameters on Dolma v1.5. BPB is plotted against additional non-embedding parameters relative to the identical-weight full-stack model. Lower BPB is better.

![图 107](./imgs/arxiv-2610-40325/A6.F107.svg)

**图 107**：Specialization continues to improve Full-Stack Looping after accounting for its additional training cost on Dolma v1.5. Training FLOPs include repeated execution, loop-specific corrections, attention-score computation, and realized training tokens. Lower BPB is better.

![图 108](./imgs/arxiv-2610-40325/A6.F108.svg)

**图 108**：Loop-specific specialization remains useful at 500M and 1B on RedPajama. Full-stack results are shown against loop count for the completed TPP settings. The improvement is generally clearest at the larger loop counts, although the absolute differences are smaller than in the 70M–300M sweep. Blank or disconnected cells are unavailable and are not imputed. Lower BPB is better.

![图 109](./imgs/arxiv-2610-40325/A6.F109.svg)

**图 109**：The larger-scale specialization gains require relatively few additional stored parameters on RedPajama. BPB is plotted against additional non-embedding parameters relative to the identical-weight full-stack model. Lower BPB is better.

![图 110](./imgs/arxiv-2610-40325/A6.F110.svg)

**图 110**：Specialization continues to improve Full-Stack Looping after accounting for its additional training cost on RedPajama. Training FLOPs include repeated execution, loop-specific corrections, attention-score computation, and realized training tokens. Lower BPB is better.

![图 111](./imgs/arxiv-2610-40325/A6.F111.svg)

**图 111**：Loop-specific specialization remains useful at 500M and 1B on Dolma Programming Languages. Full-stack results are shown against loop count for the completed TPP settings. The improvement is generally clearest at the larger loop counts, although the absolute differences are smaller than in the 70M–300M sweep. Blank or disconnected cells are unavailable and are not imputed. Lower BPB is better.

![图 112](./imgs/arxiv-2610-40325/A6.F112.svg)

**图 112**：The larger-scale specialization gains require relatively few additional stored parameters on Dolma Programming Languages. BPB is plotted against additional non-embedding parameters relative to the identical-weight full-stack model. Lower BPB is better.

![图 113](./imgs/arxiv-2610-40325/A6.F113.svg)

**图 113**：Specialization continues to improve Full-Stack Looping after accounting for its additional training cost on Dolma Programming Languages. Training FLOPs include repeated execution, loop-specific corrections, attention-score computation, and realized training tokens. Lower BPB is better.


我们在 DCLM、C4 English、WikiText-103、Dolma v1.5、RedPajama、Dolma 编程语言、GSM8K、MATH、HumanEval 与 MBPP 上评测模型，并沿用 DCLM 作为主评测语料。图 57–80 是完整的循环次数、参数数量与训练 FLOPs 对照网格（六语料 × 四种循环设计 × 三种专用化方法，多数为四联图）。

四个问题的结论在 TPP 10、40、100 下一致：**（a）专用化在循环次数少时只带来很小改进，在循环次数较多时优势变清晰；（b）它只增加相对很少的存储参数，因此在"可存参数受限"时最吸引人；（c）在相近训练 FLOPs 下，层数翻倍、每层独立参数的 Transformer 能取得更低 BPB，因此若算力受限而参数存储可接受，加深模型可能更好；（d）三种专用化方法彼此之间的差距，小于它们相对完全共享权重的共同改进，其中循环矩阵最常最强。**

### F.3 数学与代码似然评测

在 GSM8K、MATH、HumanEval 与 MBPP 上的教师强制似然结果见附录 F 的相应图；结论与语言建模语料一致。

### F.4 循环专用化在何处有用？

前面各节用全栈循环在单一架构内比较循环次数、参数存储、额外深度与训练 FLOPs。现在我们问：当计算在 Transformer 的其他位置被循环时，同样的收益是否出现？我们在代表性设定下比较全栈、逐层、中栈与中层循环：300M 模型、TPP 40、各档循环次数，在全部六个语言建模语料上评测（图 93–95）。

**循环放置是更重要的设计选择。** 全栈循环给出最强的绝对质量，也从循环专用化中获益最多，尤其是在循环次数较多、TPP 较高时。中栈与中层循环收益较小，逐层循环则没有一致的收益。一旦选定了强的循环调度，专用化带来额外改进；而在循环 LoRA、循环矩阵与循环 Softmax 之间具体选哪一个，相对而言不那么重要。

### F.5 专用化在 500M 与 1B 上是否延续？

在 500M 上，我们评估循环 LoRA、循环矩阵与循环 Softmax，TPP 取 10、40、100；在 1B 上，三种方法覆盖 TPP 10 与 40 的各档循环次数以及 TPP 100 的浅循环档，更深的档位缺失。缺失观测留空，曲线不跨缺口相连。

在 DCLM、C4 English、WikiText-103、Dolma v1.5、RedPajama 与 Dolma 编程语言上，先前的结论继续成立：循环专用化总体上改进完全共享权重的全栈循环，其收益在循环次数较多时仍最清晰；三种方法之间的差异通常小于它们相对完全共享权重的共同改进，尽管绝对 BPB 增益普遍小于 70M–300M 扫描。**可见随着模型增大，允许循环专用化的价值并未消失。**

需要说明的是，这一扩展只聚焦一个问题：专用化是否随模型变大而继续有用。增加参数数量（例如加入独立参数的 Transformer 层）也会提升质量，但这里我们固定全栈循环设计，单独分离专用化随规模变化的效应。我们没有 500M 与 1B 在 GSM8K、MATH、HumanEval 或 MBPP 上的结果，因此规模结论只限于六个语言建模语料。

## 附录 G 并行循环的补充结果

本附录给出支撑小节 3.4 的补充实验。如小节 B.3 所述，PLT 重新组织循环，使一段短暂的预热之后，不同循环的计算可以在自回归解码期间一起求值。用同一套权重求值多个循环输入可以提高*算术强度*——每读入一字节内存所执行的算术量——因为一组权重可以在这些输入间复用。PLT 不减少任何循环计算：训练时模型仍要跑完全部 $m$ 个循环，训练 FLOPs 相应增加。我们在这里评估模型质量并计入训练 FLOPs，但不测量实际解码延迟或吞吐。

我们的分析沿着一条诊断线索：先重建原始 PLT 设计，识别其移位转移引入的质量损失——我们把"把当前 token 表示与移位状态结合"的规则称为*重注入规则*（re-injection rule）；再测量这两种表示，在组合之前对它们归一化，并检验组合是否需要学习门控或额外的上下文来源；最后在跨模型规模、循环次数、训练预算、评测语料、存储参数与训练 FLOPs 上评估最终设计。

除另有说明，质量指标是 DCLM 验证集上的教师强制 BPB，越低越好。我们不填补缺失观测，也不跨缺失点连接曲线。

本附录中，*基线（无循环）*指未循环的基线，*全栈循环*指普通的同 token 循环。为可读性，我们称选定的并行设计为*移位 PLT（我们的）*——它分别归一化当前 token 输入与移位循环输入，并用秩为 8 的线性门控组合二者；其同 token 对应物是*非移位对照*，该对照无法并发运行其循环，仅用于度量"跨 token 位置移位信息"的建模代价。*原始 PLT* 专指早先那种把跨循环并行、KV 共享与门控滑动窗口注意力（G-SWA）结合起来的设计。

### G.1 PLT 的质量损失来自哪个部分？

我们使用小节 B.3 定义的跨循环并行（CLP）转移，逐个组件重建 PLT。首先把循环状态的来源与围绕它的注意力缓存构造分开。

**定义 12：移位、非移位与全栈转移。** 令 $\bm{e}_{n}$ 为 token $n$ 的嵌入，$\bm{h}_{n}^{(\ell-1)}$ 为其在循环 $\ell-1$ 的输出，$\bm{b}_{n}^{(\ell)}$ 为循环 $\ell$ 的输入。对 $\ell>1$，我们比较

$\text{移位：}\ \bm{b}_{n}^{(\ell)}=\bm{e}_{n}+\bm{h}_{n-1}^{(\ell-1)},\qquad \text{非移位：}\ \bm{b}_{n}^{(\ell)}=\bm{e}_{n}+\bm{h}_{n}^{(\ell-1)},\qquad \text{全栈：}\ \bm{b}_{n}^{(\ell)}=\bm{h}_{n}^{(\ell-1)}$

移位转移接收前一 token 的状态，去掉了循环之间的同 token 依赖，使其计算可以在解码期间一起求值。非移位与全栈转移都使用当前 token 在上一循环的状态，因而顺序执行；二者的区别仅在于是否在每轮循环显式重注入 $\bm{e}_{n}$。

**跨 token 移位是 PLT 质量损失的主要来源。**<details>
<summary>图 114 的分面（2 张）</summary>

![图 114](./imgs/arxiv-2610-40325/A7.F114_1.svg)
![图 114](./imgs/arxiv-2610-40325/A7.F114_2.svg)

</details>

**图 114**：The shifted re-injection interface is the main source of PLT’s quality loss at 200M. DCLM BPB at TPP 40 (top) and TPP 80 (bottom) for L ∈ { 2 , 4 , 8 } L\in\{2,4,8\} . The left panels isolate the unnormalized PLT designs. The unshifted control closely tracks sequential Full-Stack Looping, whereas raw Shifted CLP can fail to match even Vanilla. The right panels show that separately normalizing and then controlling the mixture of the two inputs provides the largest recovery. Lower BPB is better.

<details>
<summary>图 115 的分面（2 张）</summary>

![图 115](./imgs/arxiv-2610-40325/A7.F115_1.svg)
![图 115](./imgs/arxiv-2610-40325/A7.F115_2.svg)

</details>

**图 115**：The same design trade-off persists at 300M. DCLM BPB at TPP 40 (top) and TPP 80 (bottom) for L ∈ { 2 , 4 , 8 } L\in\{2,4,8\} . The normalized unshifted control is strongest but remains sequential. Among the shifted designs, a fixed 50/50 gate with a separate KV cache for every loop generally gives the strongest quality. KV sharing alone remains weak, while adding G-SWA closes much of the gap and can approach Full-Stack quality at larger loop counts. Lower BPB is better.


**跨 token 移位是 PLT 质量损失的主要来源。** 图 114 与 图 115 的左栏用原始未归一化的重注入规则比较这些缓存构造。非移位对照紧跟普通全栈循环，因为二者都保留了相继循环之间的同 token 依赖。这确认了：当状态与当前 token 保持对齐时，共享 Transformer 能从额外循环中获益。但两种构造都不提供 PLT 的推理效率机制——每个 token 必须先完成一个循环才能进入下一个。

原始的移位 CLP 表现很不一样：其质量随循环次数增加而退化，甚至常常连*基线（无循环）*都比不上。这一失败比既有工作报告的情况更严重。原始 PLT 论文发现相对非循环 Transformer 有增益 [^33]，而 LoopCoder-v2 报告在总循环数为二时存在尖锐最优：第二次循环提升性能，三次及以上的模型则回退 [^34]。这个现象乍看令人意外：更多循环执行了更多计算，模型却可能变差。

这一落差很关键，因为目标是在允许循环在解码期间并发的同时，拿到普通全栈循环的质量收益。原始移位转移达不到这个目标。KV 共享与 G-SWA 找回了一部分损失，但二者都没有弥合与未移位对照、全栈循环之间的差距。由于三种 PLT 变体都使用同样的移位状态，这些比较指向"该状态如何与当前 token 嵌入结合"，而不是缓存构造本身，作为问题的主因。下一小节说明归一化为何有帮助，并表明失败源于两路输入之间的量级失配（见小节 G.2 与小节 G.4）。此处先关注经验结果：在组合之前分别归一化当前 token 嵌入与移位状态，能找回大部分丢失的质量。

**归一化与受控混合修复了移位接口。** 图 114 与 图 115 的右栏保留相应的循环状态来源与缓存构造，但改变了循环状态与当前 token 的结合方式。归一化几乎改善了右栏中每一种移位构造，但"归一化相加"达不到固定门控混合的那种一致性。归一化后的非移位模型整体最好——这确认了同 token 状态最容易复用——但它在解码时仍是串行的。带固定 50/50 门控的归一化移位模型一般是最强的可并行替代方案。因此主要修复并非 RMS 归一化本身，而是分别归一化两路流并控制各自贡献多少。

**归一化弥合了跨 token 移位造成的质量差距。** 质量损失定义为：用原始移位 PLT 转移替换普通全栈循环后 DCLM BPB 的上升量。如左栏所示，原始移位 CLP 比全栈循环差，甚至可能比*基线（无循环）*还差。右栏保留同样的跨 token 移位，但在组合前归一化当前 token 嵌入与移位状态；这在几乎每一种 PLT 变体上都显著降低了 BPB，使移位模型大幅靠近全栈循环。把两路归一化输入直接相加有帮助，但用固定 50/50 规则取平均更可靠。因此主要增益来自"把两路输入放到可比的量级上并控制各自贡献多少"，而不是来自取消跨 token 移位。

**并行循环可以找回普通循环的质量。** 在 200M 与 300M 上，最强的移位结果一般来自"归一化 + 固定 50/50 混合 + 每循环独立 KV 缓存"。在我们的设定中，这一设计追平、有时略优于全栈循环，同时仍允许循环在解码期间并发运行。归一化非移位模型可以更好，但它不提供这一推理收益，因为其循环仍串行。这些比较表明：只要当前 token 嵌入与移位状态被归一化并谨慎组合，使用前一 token 的状态并不必然牺牲普通循环的质量增益。

循环次数趋势也与 LoopCoder-v2 [^34] 不同。该工作报告总循环数为二时优于非循环模型，而三次及以上则降低性能。在我们的归一化移位模型中，质量在若干档循环次数之间总体上升或保持稳定，没有观察到两次循环之后同样陡峭的下降。这提示保持两路输入量级可比有助于靠后的循环继续有用。两项研究在模型规模、训练数据与评测上不同，因此这不是直接比较，我们也不主张改进会延续到此处测试的循环次数之外。

**KV 缓存共享仍然是以内存换质量。** 为每轮循环使用独立 KV 缓存给出了最强的移位结果，但其内存随 $m$ 增长。只共享第一个循环的完整缓存（图中标为 *CLP + KV Sharing + RMS Norm*）即使加入归一化也明显更差。G-SWA 提供了更好的平衡：它把共享的第一循环缓存与每个靠后循环的小私有窗口结合，常常接近独立缓存模型，并在较大循环次数下可以追平全栈循环。后续实验中我们为每轮循环使用独立 KV 缓存，以便在不改变注意力可得信息的同时研究归一化的作用。G-SWA 的结果表明，同样的归一化也可以与更省内存的缓存设计结合。

这些比较把重注入接口确认为核心建模问题，并促使我们直接考察当前 token 表示与移位状态的量级。
> **实践要点**　归一化是让并行循环具备竞争力的关键干预。分别归一化当前 token 嵌入与移位循环状态，使我们最好的设定下移位模型能追平全栈循环，同时保留 PLT 的推理期并行性。去掉移位后，同样的归一化转移可以优于全栈循环，不过这个非移位对照在解码时仍然串行。LoopCoder-v2 报告性能在总循环数为二时达到峰值、三次及以上则回退 [^34]，而我们的归一化移位模型既没有出现 $L=2$ 处的同样饱和，也没有在 $L\in\{2,4,8\}$ 上系统性回退。这些结果表明，稳定两路表示的量级可以让靠后的循环继续有用，而两次循环的上限并非并行循环的固有性质。


**定义 14：归一化与门控重注入。** 沿用小节 G.1 的记号，令 $\bm{r}_{n}^{(\ell)}$ 表示循环输入：

$\bm{r}_{n}^{(\ell)}=\begin{cases}\bm{h}_{n-1}^{(\ell-1)},&\text{移位},\\ \bm{h}_{n}^{(\ell-1)},&\text{非移位}.\end{cases}$

对任意表示 $\bm{x}\in\mathbb{R}^{d}$，定义 RMS 归一化

$\operatorname{RMSNorm}(\bm{x})\coloneqq\frac{\bm{x}}{\sqrt{d^{-1}\lVert\bm{x}\rVert_{2}^{2}+\epsilon}}$

它把表示除以其均方根量级。对两路输入分别施加，可以在它们相互作用之前把二者放到可比的量级上，而不必强求其方向或信息内容相同。于是令 $\bar{\bm{e}}_{n}=\operatorname{RMSNorm}(\bm{e}_{n})$、$\bar{\bm{r}}_{n}^{(\ell)}=\operatorname{RMSNorm}(\bm{r}_{n}^{(\ell)})$，并用

$\bm{b}_{n}^{(\ell)}=\bm{g}_{n}^{(\ell)}\odot\bar{\bm{e}}_{n}+\bigl(\bm{1}-\bm{g}_{n}^{(\ell)}\bigr)\odot\bar{\bm{r}}_{n}^{(\ell)}$

组合二者。固定 50/50 + RMS 归一化使用无参数门控 $\bm{g}_{n}^{(\ell)}=\tfrac{1}{2}\bm{1}$，即 $\bm{b}_{n}^{(\ell)}=\tfrac{1}{2}\bar{\bm{e}}_{n}+\tfrac{1}{2}\bar{\bm{r}}_{n}^{(\ell)}$；而"归一化相加（无门控）"直接计算 $\bm{b}_{n}^{(\ell)}=\bar{\bm{e}}_{n}+\bar{\bm{r}}_{n}^{(\ell)}$，即施加同样的分别归一化但把两路直接相加。除非曲线标为 Normalized Addition，右栏中每个归一化设计都使用固定 50/50 重注入门控，区别仅在于循环状态来源或 KV 缓存构造。


> **实践要点**　在原始移位 PLT 中，嵌入与移位隐状态的量级可以相差很大，而这种失配的程度随训练预算与循环深度变化。前面的消融表明，分别归一化与学习门控都提升模型质量；二者合起来使移位 PLT 接近全栈循环的性能，而非移位变体则超过全栈循环。这些结果表明 PLT 可以取得很强的性能，而在采用移位形式时，控制两路输入相对量级与相互作用尤为重要。

### G.2 为什么归一化对 PLT 有帮助？

![图 116](./imgs/arxiv-2610-40325/A7.F116.svg)

**图 116**：The scale difference changes with training budget and loop depth. Hidden-state RMS divided by token-embedding RMS for final 100M, L = 8 L=8 checkpoints evaluated on the same DCLM sample. Each point is the ratio of the mean hidden-state RMS across tokens to the mean embedding RMS across tokens. The figure compares Full-Stack Looping, raw shifted PLT, and normalized shifted PLT. The raw shifted model uses neither normalization nor a gate before combining its inputs. The normalized reference uses the rank-8 linear gate defined in Subsec. G.3 . The y -axis uses logarithmic spacing, but the tick labels show the underlying RMS ratios, not their logarithms.

![图 117](./imgs/arxiv-2610-40325/A7.F117.svg)

**图 117**：KV sharing and G-SWA do not remove the scale difference. Hidden-state RMS divided by token-embedding RMS at TPP 40 and L = 8 L=8 for final 100M and 200M checkpoints evaluated on the same DCLM token batch. The y -axis uses logarithmic spacing, but the tick labels show the underlying RMS ratios, not their logarithms. Original PLT is the unnormalized design with KV sharing and G-SWA. For the normalized model, the plotted quantity is the hidden state produced by the Transformer. Normalization is applied only when this state is combined with the embedding at the next loop, so it does not force the plotted ratio to equal one. The normalized reference uses the rank-8 linear gate defined in Subsec. G.3 .


上一节表明，原始移位 PLT 相对全栈循环损失了质量，而分别归一化其两路输入能找回大部分损失。现在问：归一化为什么重要？我们假设循环表示与嵌入在量级上差异显著。为检验这一点，我们在训练预算、循环次数、模型规模与 PLT 缓存设计之间测量 token 嵌入与移位状态的量级。原始移位 PLT 把两种角色不同的表示直接相加：嵌入对应某个 token，而移位状态表示前一个循环下同一位置的表示。直接相加给两路输入的系数都是 1，但当量级不同时，这并不使二者的贡献相等。若一路输入大得多，其量级会强烈影响结果。因此我们测量两路输入在组合前是否量级相当。

**测量量级差异。** 对一个 token 表示，我们测量其在隐维度上的均方根量级：

$$\operatorname{RMS}(\bm{x}_{n})=\sqrt{\frac{1}{d}\sum_{j=1}^{d}x_{n,j}^{2}}=\frac{\lVert\bm{x}_{n}\rVert_{2}}{\sqrt{d}}$$

对每轮循环，我们为每个隐状态与 token 嵌入计算该量，在 token 维度上分别对隐状态值与嵌入值取平均，再取这两个平均之比：

$$\rho^{(\ell)}=\frac{\frac{1}{N}\sum_{n=1}^{N}\operatorname{RMS}\!\left(\bm{h}_{n}^{(\ell)}\right)}{\frac{1}{N}\sum_{n=1}^{N}\operatorname{RMS}\!\left(\bm{e}_{n}\right)}$$

其中 $N$ 是被评测的 token 总数。因此我们先取平均再求比值，而不是对每个 token 分别求比值再平均。每个检查点都在同一批固定的 2,048-token DCLM 文档（四篇）上评测。这个实验测量的是模型的内部表示，不是额外的似然评测。

**量级差异随训练预算与循环深度变化。** 我们先把模型规模固定为 100M，比较八次循环模型在不同训练预算下的情形（图 116）：隐状态始终远大于 token 嵌入，而且这种差异的程度还随训练预算与循环次数变化。因此直接相加并不能以一致的平衡组合两路输入——哪一路对和的贡献更大，会随训练预算与循环深度而变。KV 共享与 G-SWA 并不能消除这一量级差异（图 117）。

### G.3 PLT 需要学习门控吗？

![图 118](./imgs/arxiv-2610-40325/A7.F118.svg)

**图 118**：Gate choice has little effect once the inputs are normalized. DCLM BPB for fixed 50/50, scalar, rank-8 linear, and rank-8 MLP mixing at 100M and 200M. Rows show model size and columns show training budget; each panel compares loop counts. Insets report matched BPB differences from the normalized fixed 50/50 baseline, with negative values favoring the learned gate. The rank-8 linear gate improves over fixed 50/50 in most matched settings, but the differences are small and should be treated as directional because most settings use one training seed. Lower BPB is better.

![图 119](./imgs/arxiv-2610-40325/A7.F119.svg)

**图 119**：The gate comparison remains close at larger model sizes. DCLM BPB for the same four mixing rules at 300M and 500M. Rows show model size and columns show training budget; insets report matched differences from the normalized fixed 50/50 baseline. The rank-8 linear gate is again generally favorable, but only by a small margin. Lower BPB and negative inset values are better.


分别做 RMS 归一化把当前 token 嵌入与移位隐状态放到了可比的量级上，但没有规定二者应如何组合。嵌入把计算锚定在当前 token 上，移位状态携带上一循环为前一 token 产生的信息。它们之间的恰当平衡可能随 token、隐维度与循环而变化。固定的 50/50 混合总是给二者相等权重，而学习门控可以根据内容调整贡献。我们在保持归一化固定的前提下只改变组合方式，以检验这种灵活性是否有用：

$$\bm{b}_{n}^{(\ell)}=\bm{g}_{n}^{(\ell)}\odot\bar{\bm{e}}_{n}+\left(\bm{1}-\bm{g}_{n}^{(\ell)}\right)\odot\bar{\bm{r}}_{n}^{(\ell)},\qquad\bm{g}_{n}^{(\ell)}\in[0,1]^{d}$$

**定义 15：组合归一化输入的方式。** 我们比较四种灵活度递增的选择。

- **固定 50/50**：$\bm{g}_{n}^{(\ell)}=\tfrac{1}{2}\bm{1}$，每个 token、每个隐维度、每轮循环都用同一固定混合。
- **学习标量**：$g_{n}^{(\ell)}=\sigma\!\left(\bm{w}^{\top}\bm{z}_{n}^{(\ell)}+b\right)$，所得标量在隐维度间共享，但可随每个 token 与循环的输入而变。
- **秩 8 线性**：$\bm{g}_{n}^{(\ell)}=\sigma\!\left(\bm{W}_{\mathrm{up}}\bm{W}_{\mathrm{down}}\bm{z}_{n}^{(\ell)}+\bm{b}\right)$，通过秩 8 线性映射为每个隐维度产生不同系数。
- **秩 8 MLP**：$\bm{g}_{n}^{(\ell)}=\sigma\!\left(\bm{W}_{\mathrm{up}}\operatorname{ReLU}\!\left(\bm{W}_{\mathrm{down}}\bm{z}_{n}^{(\ell)}\right)+\bm{b}\right)$，在同样两个秩 8 投影之间加一层非线性。

两种秩 8 门控都有 $\bm{W}_{\mathrm{down}}\in\mathbb{R}^{8\times 2d}$、$\bm{W}_{\mathrm{up}}\in\mathbb{R}^{d\times 8}$。我们把 $\bm{W}_{\mathrm{up}}$ 与 $\bm{b}$ 初始化为零，因此两种门控都从固定 50/50 混合出发。

其中 $\odot$ 表示逐元素乘法。我们称 $\bm{g}_{n}^{(\ell)}$ 为*门控*，因为它控制从每路输入取多少信息：对某个隐维度，门控值为 1 选当前 token 嵌入，为 0 选移位隐表示，为 ½ 则对二者取平均。对学习门控，我们由两路输入预测这些混合权重：把它们拼接后经线性层或 MLP 得到 $\bm{g}_{n}^{(\ell)}$。我们把这些学习门控与固定 50/50 混合比较——后者对每个 token、每轮循环都设 $\bm{g}=\tfrac{1}{2}\bm{1}$。

我们在 100M–500M 模型、TPP 10/40/100 上比较四种混合规则（图 118 为 100M 与 200M，图 119 为 300M 与 500M）。一旦嵌入与移位隐表示被分别归一化，四种方法在不同模型规模、训练预算与循环次数下表现相近。秩为 8 的线性门控在多数匹配比较中最好，但相对固定 50/50 混合的改进很小。因此我们认为结果"偏向"秩为 8 线性门控，但并未证明它有实质优势。更重要的是：**归一化远比具体用哪种组合方法重要。**


**定义 16：提供给靠后循环的输入。** 对循环 $\ell>1$，我们比较四种选择：

$\text{前一 token 表示 + 当前嵌入：}\ \bm{b}_{n}^{(\ell)}=\bm{g}_{n}^{(\ell)}\odot\bar{\bm{e}}_{n}+(\bm{1}-\bm{g}_{n}^{(\ell)})\odot\bar{\bm{h}}_{n-1}^{(\ell-1)}$

$\text{当前 token 表示 + 当前嵌入：}\ \bm{b}_{n}^{(\ell)}=\bm{g}_{n}^{(\ell)}\odot\bar{\bm{e}}_{n}+(\bm{1}-\bm{g}_{n}^{(\ell)})\odot\bar{\bm{h}}_{n}^{(\ell-1)}$

$\text{前一 token 表示、无当前嵌入：}\ \bm{b}_{n}^{(\ell)}=\bar{\bm{h}}_{n-1}^{(\ell-1)},\qquad \text{当前 token 表示、无当前嵌入：}\ \bm{b}_{n}^{(\ell)}=\bm{h}_{n}^{(\ell-1)}$

最后一种即普通全栈循环：每轮循环接收同一 token 由上一循环产生的表示。


> **实践要点**　一旦两路输入被归一化，就没有哪种混合规则明显占优：学习门控只带来边际收益，且常常与固定 50/50 混合相近。我们把秩 8 线性门控作为通用默认，因为它允许混合随 token 与隐维度变化、始终具有竞争力、且增加的复杂度可忽略。我们不认为这一选择证明了秩 8 门控不可或缺，并预期固定 50/50 混合会得出相同的定性结论。门控在各循环间共享，在 100M 到 1B 的每个规模上给非嵌入参数计数增加的都不到 $0.015\%$。

### G.4 为什么移位循环需要当前 token 嵌入？

![图 120](./imgs/arxiv-2610-40325/A7.F120.svg)

**图 120**：Shifted looping requires the current-token embedding. DCLM BPB across training budgets for the four inputs in Subsec. G.4 . The current-token representation without the embedding closely matches the independent Full-Stack implementation, providing a check of the implementation. Adding the embedding improves both the previous-token and current-token variants. When the representation comes from the previous token, removing the embedding produces results worse than Vanilla (No Looping), and several runs diverge. The two conditions with both inputs use separate RMS normalization and the rank-8 linear gate. Missing or diverged results are not filled in. Lower BPB is better.


在固定了组合方式之后，我们接着问每轮循环需要哪些输入。普通全栈循环把一个循环的当前 token 隐表示传给下一个循环。PLT 则使用前一 token 由上一循环产生的表示，并与当前 token 的嵌入结合。这一改动使循环能在解码期间并发，但也改变了每轮循环可用的信息。我们通过改变"隐表示来自前一 token 还是当前 token"以及"是否包含当前 token 嵌入"，把这两个选择分开。

当隐表示与嵌入同时存在时，我们分别归一化并用小节 G.3 选定的秩为 8 线性门控组合它们。去掉当前 token 嵌入会使移位循环明显变差（图 120），有若干次运行发散。我们推测：没有当前 token 嵌入时，每轮移位循环只能从上一 token 的状态推断当前 token；而该状态表示的是依赖上下文的预测，而非实际出现的 token，预测误差可能沿后续循环传播并跨 token 位置累积，导致退化或发散。重新引入当前 token 嵌入把每轮循环锚定在观测到的当前 token 上，限制这种累积。


> **实践要点**　当每轮循环只接收前一循环为同一 token 产生的表示时，就还原出普通全栈循环——这验证了我们的实现。若该表示改由前一 token 提供，当前 token 嵌入就变得不可或缺：保留它提升质量，去掉它则比不循环还差，并可能导致训练发散。我们推测，前一 token 的表示反映的是前文所预测的内容，而嵌入告诉每轮循环实际出现的是哪个 token。

### H.1 PLT 在 1B 上跨评测数据集的表现

在第 1B 规模上，我们用六个评测数据集检验归一化移位 PLT 是否保住循环的收益（图 121）。（图 121）。

![图 121](./imgs/arxiv-2610-40325/A8.F121.svg)

**图 121**：Normalized shifted PLT preserves the benefit of looping at 1B across six evaluation datasets. At L = 2 L=2 , shifted PLT closely matches unshifted PLT and performs better than ordinary Full-Stack Looping, which in turn performs better than Vanilla (No Looping). Shifted PLT retains the parallel decoding schedule, while unshifted PLT and Full-Stack Looping remain sequential. The panels show BPB across TPP 10–160 on DCLM, C4 English, WikiText-103, Dolma v1.5, RedPajama, and Dolma programming languages. The same trained checkpoints are evaluated on every dataset, and each panel uses its own y-axis. Lower BPB is better.




在 $L=2$ 时，移位 PLT 与移位对照高度一致，并优于全栈循环。

### H.2 PLT 如何随模型规模与循环次数变化

<details>
<summary>图 122 的分面（2 张）</summary>

![图 122](./imgs/arxiv-2610-40325/A8.F122_1.svg)
![图 122](./imgs/arxiv-2610-40325/A8.F122_2.svg)

</details>

**图 122**：DCLM quality across loop counts at 100M and 200M. The top row shows 100M and the bottom row shows 200M. Each panel fixes TPP and varies L . The comparison includes Vanilla (No Looping), ordinary Full-Stack Looping, shifted PLT, and unshifted PLT where available. The relative ordering varies more at these smaller model sizes. Lower BPB is better.

<details>
<summary>图 123 的分面（2 张）</summary>

![图 123](./imgs/arxiv-2610-40325/A8.F123_1.svg)
![图 123](./imgs/arxiv-2610-40325/A8.F123_2.svg)

</details>

**图 123**：DCLM quality across loop counts at 300M and 500M. The top row shows 300M and the bottom row shows 500M. Each panel fixes TPP and varies L . Shifted PLT is more consistently competitive with ordinary Full-Stack Looping at these larger model sizes, while unshifted PLT provides the stronger sequential reference. Lower BPB is better.


图 122 与 图 123 给出 100M–500M 上 DCLM 质量随循环次数的变化；每个面板固定 TPP 并改变 $L$，比较基线、全栈循环与移位/非移位 PLT。

### H.3 PLT 如何随模型规模与训练预算变化

<details>
<summary>图 124 的分面（2 张）</summary>

![图 124](./imgs/arxiv-2610-40325/A8.F124_1.svg)
![图 124](./imgs/arxiv-2610-40325/A8.F124_2.svg)

</details>

**图 124**：DCLM quality across training budgets at 100M and 200M. The top row shows 100M and the bottom row shows 200M. Each panel fixes the loop count and varies TPP from 10 to 160 for Full-Stack Looping, shifted PLT, and unshifted PLT. Unshifted PLT achieves the lowest BPB, while shifted PLT usually matches or improves upon Full-Stack Looping. Lower BPB is better.

<details>
<summary>图 125 的分面（2 张）</summary>

![图 125](./imgs/arxiv-2610-40325/A8.F125_1.svg)
![图 125](./imgs/arxiv-2610-40325/A8.F125_2.svg)

</details>

**图 125**：DCLM quality across training budgets at 300M and 500M. The top row shows 300M and the bottom row shows 500M. Each panel fixes the loop count and varies TPP from 10 to 160 for Full-Stack Looping, shifted PLT, and unshifted PLT. At L = 2 L=2 , shifted PLT closely tracks unshifted PLT across the evaluated TPP range; at L = 4 L=4 , a clearer gap remains. Shifted PLT usually matches or improves upon Full-Stack Looping while retaining its parallel decoding schedule. Lower BPB is better.


图 124 与 图 125 给出同样的比较，但每个面板固定循环次数并改变 TPP。

### H.4 存储参数与训练 FLOPs

![图 126](./imgs/arxiv-2610-40325/A8.F126.svg)

**图 126**：Stored parameters and training FLOPs favor different loop counts. DCLM BPB versus stored non-embedding parameters (top) and total training FLOPs (bottom). Columns fix TPP, and marker shape denotes loop count. Looping can improve quality with little additional parameter storage. When training FLOPs are the constraint and additional parameters can be stored, models made deeper with distinct Transformer layers generally give the stronger quality–compute trade-off. Lower BPB is better.

![图 127](./imgs/arxiv-2610-40325/A8.F127.svg)

**图 127**：Measured quality versus training FLOPs for shifted PLT at larger model sizes. DCLM BPB for Vanilla (No Looping) and shifted PLT at 300M, 500M, and 1B. Panels fix L = 2 L=2 or L = 4 L=4 , and points along each curve increase from TPP 10 to 160. With L = 2 L=2 , the curves cross at some measured operating points: shifted PLT trained on fewer tokens can outperform Vanilla trained on more tokens. With L = 4 L=4 , the additional loop computation generally gives a weaker quality–compute trade-off. We do not extrapolate beyond the measured points. Lower BPB is better.

![图 128](./imgs/arxiv-2610-40325/A8.F128.svg)

**图 128**：Unshifted PLT provides a stronger quality reference but not parallel decoding. DCLM BPB versus total training FLOPs for Vanilla (No Looping) and unshifted PLT at 300M, 500M, and 1B. Unshifted PLT passes each token’s representation directly from one loop to the next, so its loops remain sequential during decoding. Lower BPB is better.

<details>
<summary>图 129 的分面（2 张）</summary>

![图 129](./imgs/arxiv-2610-40325/A8.F129_1.svg)
![图 129](./imgs/arxiv-2610-40325/A8.F129_2.svg)

</details>

**图 129**：DCLM quality versus total training FLOPs at 100M and 200M. The left plot shows 100M and the right plot shows 200M. Insets report BPB differences from the corresponding Full-Stack model. Lower BPB and negative inset values are better.

<details>
<summary>图 130 的分面（2 张）</summary>

![图 130](./imgs/arxiv-2610-40325/A8.F130_1.svg)
![图 130](./imgs/arxiv-2610-40325/A8.F130_2.svg)

</details>

**图 130**：DCLM quality versus total training FLOPs at 300M and 500M. The left plot shows 300M and the right plot shows 500M. Insets report BPB differences from the corresponding Full-Stack model. Lower BPB and negative inset values are better.

![图 131](./imgs/arxiv-2610-40325/A8.F131.svg)

**图 131**：DCLM quality versus total training FLOPs at 1B. The L = 2 L=2 and L = 4 L=4 panels show all five measured training budgets. Insets report BPB differences from the corresponding Full-Stack model. Lower BPB and negative inset values are better.


前面的比较固定模型规模与 TPP，但增加循环仍会增加训练 FLOPs，因为 Transformer 必须为每轮循环运行一次。我们因此用两种方式比较模型：先固定 TPP，考察质量如何随存储参数与训练 FLOPs 变化；再允许 TPP 变化，在相近的训练 FLOP 总量下比较。

**固定 TPP 时，参数与训练 FLOPs 偏向不同选择。** 参数视角（图 126 上）显示循环的主要存储收益：增加循环次数可以降低 BPB 而存储参数几乎不变，因为同一套权重被复用。若以绝对质量为目标，在所评估范围内 $L=2$ 的非移位 PLT 一般最强，尽管它在解码时必须串行运行循环。训练 FLOP 视角给出不同答案，因为每轮额外循环都要求训练期间多跑一次 Transformer：若训练 FLOPs 受限，用更少的循环（通常 $L=2$）比用更多循环回报更好。当还可以存储更多参数时，用自带权重的新增 Transformer 层来增加物理深度，一般能在所花训练 FLOPs 下取得最强质量。这重现了小节 3.2 中普通循环的权衡：最佳选择取决于主要约束是存储参数、训练 FLOPs，还是推理效率。

**跨 TPP 看，两循环 PLT 接近实测的计算前沿。** 让 TPP 变化会改变比较，因为每个模型规模现在在若干种训练算力分配下被评估（图 127）。在 $L=2$ 下，随模型规模增大，移位 PLT 似乎在实测模型中接近最佳的质量–算力权衡；非移位版本更接近（图 128），但它并未建立新的质量–算力前沿，也不提供并行解码。

曲线在某些工作点还会交叉：在同一模型规模内，以较低 TPP（因而更少 token）训练的两循环模型，可以在使用相当训练 FLOP 总量的情况下优于以较高 TPP 训练的基线模型。


> **实践要点**　对实践者而言，选择取决于主要约束。若目标是最高质量且可以接受串行解码，带 $L\in\{2,4\}$ 的非移位 PLT 一般是最强的循环设计。若解码效率重要，带分别输入归一化的移位 PLT（$L=2$）是强默认：它允许循环并发运行，通常追平或优于全栈循环，并随模型增大逼近非移位 PLT。在某些实测工作点上，它甚至优于在相当训练 FLOPs 下用更多 token 训练的 Vanilla 模型，说明浅层循环在某些区间可以改善 token 效率。存储参数受限时，把 $L$ 增至 4 可以进一步降低 BPB，但每单位训练 FLOP 的回报一般更弱。若训练 FLOPs 是主要约束且可以存储更多参数，增加独立的 Transformer 层通常优于增加循环次数。


> **实践要点**　在六个语言建模语料上，Loop Matrix 总体上提升质量，且 $L=4$ 时比 $L=2$ 的增益更清晰一致。非移位 PLT 通常给出最高质量，但在解码时仍串行。需要并行解码时，配 Loop Matrix 的移位 PLT 是更有用的选择：它一般优于普通全栈循环，并保留 PLT 的并行解码调度。

### I 循环专用化下的并行循环

![图 132](./imgs/arxiv-2610-40325/A9.F132.svg)

**图 132**：Loop-specific specialization preserves the ordering among ordinary and parallel looping designs. DCLM BPB for 300M and 500M models. The figure compares ordinary Full-Stack Looping, shifted PLT, and unshifted PLT with shared weights and with Loop Matrix. Unshifted PLT gives the strongest quality but remains sequential during decoding. Shifted PLT generally improves over Full-Stack Looping while retaining parallel decoding. Lower BPB is better.

![图 133](./imgs/arxiv-2610-40325/A9.F133.svg)

**图 133**：Parallel looping with Loop Matrix on C4 English. Absolute BPB for ordinary Full-Stack Looping, shifted PLT, and unshifted PLT with shared weights and with Loop Matrix. The comparison uses 300M and 500M models, TPP 10–80, and L ∈ { 2 , 4 } L\in\{2,4\} . The ordering broadly matches DCLM: unshifted PLT is strongest, while shifted PLT generally improves over Full-Stack Looping and retains parallel decoding. Lower BPB is better.

<details>
<summary>图 134 的分面（2 张）</summary>

![图 134](./imgs/arxiv-2610-40325/A9.F134_1.svg)
![图 134](./imgs/arxiv-2610-40325/A9.F134_2.svg)

</details>

**图 134**：Parallel looping with Loop Matrix on WikiText-103 and Dolma v1.5. The top figure shows WikiText-103 and the bottom figure shows Dolma v1.5. Both compare ordinary Full-Stack Looping, shifted PLT, and unshifted PLT with shared weights and with Loop Matrix. Specialization is generally more useful at L = 4 L=4 than at L = 2 L=2 . Lower BPB is better.

<details>
<summary>图 135 的分面（2 张）</summary>

![图 135](./imgs/arxiv-2610-40325/A9.F135_1.svg)
![图 135](./imgs/arxiv-2610-40325/A9.F135_2.svg)

</details>

**图 135**：Parallel looping with Loop Matrix on RedPajama and Dolma programming languages. The top figure shows RedPajama and the bottom figure shows the code-heavy Dolma programming-languages split. The benefit of specialization is generally clearer at L = 4 L=4 ; at L = 2 L=2 , the differences are smaller and less uniform, particularly on the programming-languages split. Lower BPB is better.


本节检验循环专用化是否改变普通循环与并行循环设计之间的排序（图 132–135）。结论是：排序保持——专用化改善各类设计的绝对 BPB，但不改变"全栈循环在固定 TPP 下最强、中栈循环在 FLOP 受限时更优、归一化移位 PLT 接近非移位对照"这一层级关系。图 133–135 给出 Loop Matrix 专用化下，普通全栈循环、移位 PLT 与非移位 PLT 在 C4 English、WikiText-103、Dolma v1.5、RedPajama 与 Dolma 编程语言上的绝对 BPB。

## 附录 J 局限性

我们的实验在从零训练的稠密仅解码器 Transformer 上确立了跨规模的循环趋势，规模最大到 1B 参数。我们**没有评估更大的模型、专家混合架构或经过后训练的模型**；未来工作可以检验这些趋势能推广多远。我们研究了一组多样的循环策略、低秩专用化方法、训练预算与评测数据集，但并未穷尽可能的设计空间。我们**主要聚焦基于似然的评测，而非自由生成**；未来工作可以拓宽架构与评测设定。我们的归一化移位 PLT 在 $L=2$ 下表现尤佳，在 $L=4$ 下仍具竞争力；我们**没有确立这一行为在明显更大的循环次数与模型规模下是否延续**。缩小与非移位对照之间剩余的差距，并为"归一化与当前 token 嵌入重注入如何影响稳定性"建立理论解释，是有前景的未来方向。
