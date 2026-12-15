---
title: "KVCC：将 KV 缓存优化编译进生产推理引擎"
titleEn: "KVCC: Compiling KV Cache Optimizations into Production Inference Engines"
sourceTitle: "KVCC: Compiling KV Cache Optimizations into Production Inference Engines"
arxivId: "2612.16243"
authors: ["Yuyang Huang", "Yuhan Liu", "Rui Zhang", "Junchen Jiang"]
sourceAuthor: "Yuyang Huang, Yuhan Liu, Rui Zhang, Junchen Jiang（University of Chicago；UC Santa Cruz；Tensormesh Inc.）"
affiliations: ["University of Chicago", "University of California, Santa Cruz", "Tensormesh Inc."]
publishedAt: "2026-12-10"
sourcePublishedAt: "2026-12-10"
arxivUrl: "https://arxiv.org/abs/2612.16243"
sourceUrl: "https://arxiv.org/abs/2612.16243"
topics: ["KV 缓存优化", "LLM 推理系统", "服务引擎", "编译器与 DSL", "推理优化"]
tags: ["KVCC", "KV cache", "vLLM", "SGLang", "DSL", "compiler", "runtime", "plugin", "KV cache optimization", "token eviction", "quantization", "non-prefix reuse", "sparse attention"]
type: "论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "arXiv LaTeXML HTML（922,932 B，29 页 PDF 对照）→ tools/build_source.js 确定性重建正文 + 清单提取器补齐附录 C/E 的 15 个 Python 代码清单 → 9 个图形资产（8 SVG + 1 PNG）本地嵌入；12 张表、59 条文献、1 条正文脚注保留；分 8 块并行全译后装配"
sourceFigureCount: 9
pipelineRunId: "20261215-arxiv-2612-16243"
pipelineSource: "translate/20261215-arxiv-2612-16243/works-ready/arxiv-2612-16243-translation.md"
---

# KVCC：将 KV 缓存优化编译进生产推理引擎

> 原文：[KVCC: Compiling KV Cache Optimizations into Production Inference Engines](https://arxiv.org/abs/2612.16243)
> 作者：Yuyang Huang、Yuhan Liu、Rui Zhang、Junchen Jiang（University of Chicago；UC Santa Cruz；Tensormesh Inc.）
> 发布：2026 年 12 月 10 日｜arXiv:2612.16243 v1（29 页 PDF，9 图 12 表 15 段代码清单）


##### 摘要

*KV 缓存优化*，*即*修改 LLM 的 KV 缓存之形状、数据类型或内容的方法，在其研究原型中展现出大幅的吞吐提升与延迟降低，却鲜少进入生产级服务引擎（*例如* vLLM、SGLang）。原因有二。第一，研究者要结合引擎内部机制改写这些方法，面临陡峭的学习曲线。第二，每项优化都会向服务引擎注入额外的逻辑；若接受不审慎的设计，就会带来维护开销与性能下降。

为弥合这一差距，我们的核心洞见是：尽管 KV 缓存优化多种多样，它们都可以由*一小组基本操作组合而成*，其中每个操作都可以针对每个服务引擎作为插件实现一次，且*无需修改其源代码*。我们构建了 KVCC——首个完整系统（DSL、编译器与运行时），它把为 KV 缓存优化编写的类 PyTorch 代码编译为可在*未经修改的*服务引擎中运行的程序。KVCC *将 KV 缓存优化的开发复杂性与服务引擎的复杂性分离开来*：引擎专注于在每种模型与硬件上追求极致的*系统性能*，而 KV 缓存优化则持续探索优化*算法*。我们在 vLLM 与 SGLang 上实现了 KVCC，并在广泛的工作负载与模型架构上以 14 种方法对其进行了评估。与这些方法在上述引擎中的手写集成相比，KVCC *达到或超过*其吞吐，同时代码行数少 22–631$\times$。对于此前没有手写集成的 KV 缓存优化，KVCC 还能帮助其实现最高 3.3$\times$ 的输出吞吐提升。

## 1 引言

![图 1](imgs/arxiv-2612-16243/fig01_2612.16243v1_fig-intro-comparison.png)

**图 1**：**使用与不使用**KVCC** 的 KV 缓存优化。** **

KV 缓存的规模已成为当前企业面临的高推理成本的罪魁祸首。随着现代 LLM 以数百万 token 作为上下文，其规模随上下文长度线性增长的 KV 缓存可能占用比模型权重更多的 GPU 显存，这直接限制了每块 GPU 上的并发请求数与 token 生成吞吐。为缓解这一压力，研究者自 2023 年以来取得了显著进展，既能缩小 KV 缓存的规模 [^29][^26][^53]，又能实现跨请求的更多复用 [^50][^17][^14]。我们将*修改 KV 缓存的形状、数据类型或内容*的方法称为*KV 缓存优化*。

尽管这些 KV 缓存优化通过其研究原型展现出显著的性能收益，但鲜有以规模化方式落地到生产系统中。我们认为原因有二。

第一，从研究者的角度来看，将 KV 缓存优化集成进服务引擎往往伴随着陡峭的学习曲线。在研究原型中，KV 缓存是一个单一的连续张量，一项 KV 缓存优化通常包含在一个几十行的函数中；而在生产级服务引擎中，KV 缓存被切分为固定大小的块 [^25]，其查找、读取与写入由多个核心模块管理，例如注意力后端、KV 缓存管理器与调度器。因此，研究者需要花费远超书写自己方法本身的时间去理解服务引擎的内部语义。

第二，从服务引擎的角度来看，KV 缓存优化的本质与服务引擎的设计目标相冲突。服务引擎通过依赖跨模块的*固定不变量*（*例如*，一个请求的 KV 缓存只通过追加 token 来增长）来快速适配新模型与新硬件，而 KV 缓存优化往往会打破这些不变量（*例如*，token 驱逐方法会从上下文中间驱逐 token）。于是，每项 KV 缓存优化都会向生产级服务引擎关键路径上的众多核心模块注入额外逻辑，而这些模块的复杂度本就随着更新的模型与硬件而快速增长。接受这类逻辑会带来不必要的维护开销与性能下降，因此少有向上游提交的拉取请求（PR）被合并（§2.2）。

由于这些 KV 缓存优化难以合并，研究者自然开始构建自己的*经过大幅修改的*服务引擎，配备自己的内存管理器、调度器或注意力内核，以管理规模或精度在各个 token、注意力头或层之间不再一致的 KV 缓存。这些引擎各自服务于某一种特定方法 [^55][^54][^38][^42][^7][^31][^39][^51] 或某一类方法，例如 token 驱逐 [^23][^13] 或稀疏注意力 [^8][^57]。然而，这种做法会为每项新的 KV 缓存优化和每个新的服务引擎重复投入。更重要的是，它进一步*扩大*了这一差距：生产系统仍然部署主流服务引擎，而它们持续演进，每个被修改的服务引擎却停留在其构建时所基于的版本上。

为弥合这一差距，KV 缓存优化应当运行在生产部署的服务引擎上，*且不修改其源代码*。

为实现这一点，我们的第一个洞见是：尽管 KV 缓存优化看起来千差万别，它们本质上是*数据并行程序*：它们将相同的计算同时施加于张量的许多元素上。例如，token 驱逐方法为每个 token 打分并释放低分 token，量化方法则以相同方式对每组的元素进行舍入。众所周知，这类程序*可由少数几种基本计算操作组合而成*，例如映射（map）、归约（reduction）与索引（indexing）[^4][^33][^16]（§2.3）。更重要的是，这些操作是 KV 缓存优化所固有的，因而*独立于服务引擎*。

我们的第二个洞见是：尽管一项 KV 缓存优化横跨服务引擎的若干模块，其计算操作所读写的数据归结起来只是少数几种*引擎状态*，例如 KV 缓存内容、每一层每个注意力头持有哪些 token 及其格式，以及查询向量。此外，对引擎状态的每次读或写操作——我们称之为*状态操作*——都是*局部的*：它只需要*单个模块*已经持有的数据。例如，提取查询向量只涉及注意力后端，释放被驱逐 token 对应的块只涉及 KV 缓存管理器。得益于这种局部性，*每个状态操作都可以作为插件，通过模块的扩展接口访问该状态，而无需修改服务引擎的源代码*。此类扩展接口在各种生产级服务引擎中普遍可用 [^44][^40]，并广泛用于模块级定制，例如在注意力后端中支持新的注意力内核，因此是稳定的。

有了这两点洞见，我们为每个服务引擎*将每个操作实现一次、以插件形式提供*，而由它们构建的每项 KV 缓存优化都可以*在所有这些引擎上运行*。由此我们提出 KVCC（图 1），它包含领域特定语言（DSL）、编译器与运行时，将用类 PyTorch 代码编写的 KV 缓存优化转换为*在未经修改的服务引擎上运行*的程序。该 DSL 允许用户将 KV 缓存用作一个连续张量，并以声明式方式使用引擎状态（例如查询向量），而无需操心底层状态管理（§3.1）。运行时负责管理 KV 缓存优化在各模块之间所需的数据，使每个操作的实现保持无状态，也不管理方法自身的数据。借助 KVCC，*KV 缓存优化的开发复杂性与服务引擎的开发复杂性解耦*。

然而，构建这样一个系统带来了三大关键挑战。第一，*操作放置*：当一个计算操作的输入来自多个模块时，它应当在何处、何时运行？KVCC 追踪数据依赖，并将每个计算操作放置在其所有输入都最早可用的阶段（§3.2）。第二，*数据管理*：KV 缓存优化会在引擎管理的内存池中创建、删除和修改数据，而引擎假定 KV 缓存只增不减。KVCC 通过状态操作管理这些数据，并进一步规划与回收 KV 缓存优化所使用的内存（§3.2、§3.4）。最后，*执行效率*：一个正确的程序仍可能很慢，因此 KVCC 应用系统级优化，例如算子融合与代数重写（§3.5）。

据我们所知，KVCC 是*首个系统*，能够将*多个类别*的每项 KV 缓存优化从同一个程序编译出来，并在*多个*未经修改的服务引擎中运行。我们在上游 vLLM 与 SGLang 上实现了 KVCC，我们的主要贡献如下：

- 洞见：KV 缓存优化可由一小组计算操作与状态操作组合而成，且每个状态操作都作为插件运行，无需修改引擎源代码；
- KVCC：一个 DSL、编译器与运行时，可在未经修改的服务引擎上运行 KV 缓存优化，并将其关注点与复杂性与服务引擎的关注点与复杂性分离；
- 对 14 种方法的评估：KVCC 不修改任何引擎源文件，达到或超过手写集成的吞吐且代码行数少 22–631$\times$，并使此前没有手写集成的 KV 缓存优化获得相比完整 KV 缓存最高 3.3$\times$ 的输出吞吐。

## 2 背景与动机

### 2.1 KV 缓存优化

**LLM 服务中的 KV 缓存：** 基于 Transformer [^43] 的 LLM 推理包含两个阶段：*预填充阶段*在一次前向传播中处理输入上下文，*解码阶段*逐个生成输出 token。为避免重复计算，LLM 在每个层、每个 KV 头中存储每个历史 token 的键（K）与值（V）张量，即 *KV 缓存*。就 KV 缓存而言，一个请求会经历四个*阶段*：*预填充前*，即 LLM 处理上下文之前；*写入*，即每一步中新 token 的 K 与 V 进入 KV 缓存；*注意力计算*，即注意力读取查询（Q）向量与 KV 缓存；以及*前向传播后*，即前向传播之后。

**服务引擎如何管理 KV 缓存：** 现代服务引擎（*例如* vLLM [^25] 与 SGLang [^58]）以*分块*格式管理 KV 缓存。它们在 GPU 显存中为所有请求的 KV 缓存预分配内存池（即 *KV 缓存池*），将其切分为固定大小的 *KV 块*，并为每个请求维护一张块表，将 token 位置映射到物理块。一个请求的 KV 缓存由三个模块处理：*调度器*仅在池中有足够空闲 KV 块时接纳请求，在块耗尽时抢占请求；*KV 缓存管理器*分配 KV 块并将其记录在块表中；*注意力后端*通过该块表读写 KV 缓存。

**为何显存占用限制吞吐：** 一个请求的 KV 缓存随其上下文长度线性增长，其显存占用通常决定了*有效批大小*，进而决定解码吞吐。例如，Qwen3-8B 以 BF16 存储的 KV 缓存每 token 需要 144 KB [^36]，因此在 80 GB H100 GPU 上，扣除模型权重后剩余的 $\sim$64 GB 至多容纳 14 个 32K token 上下文的并发请求，比解码变为计算受限时的批大小（即约 300）低 20$\times$ 以上 [^46]。一旦缓存池已满，新请求只能在队列中等待或抢占其他请求。

**KV 缓存优化：** 为缩小这一占用和/或跨请求复用更多 KV 缓存，近期工作提出了 KV 缓存优化，即通过修改 KV 缓存形状、数据类型或内容来实现的方法，可分为三类：

- *量化*以更少的比特存储 KV 缓存的每个元素（*例如*，用 2 或 4 比特而非 16 比特）。KIVI [^29] 将 KV 缓存量化为 2 比特，使批大小最多提升 4$\times$、吞吐提升 2.35–3.47$\times$。
- *token 驱逐*仅在 KV 缓存中保留一定预算的*重要* token，驱逐其余 token。SnapKV [^26] 利用提示末尾观测窗口的注意力为每个 token 打分，将生成速度提升 3.6$\times$，并将显存占用降低 8.2$\times$。
- *非前缀复用* [^50][^14][^17] 复用多个文本片段（*例如* RAG 中检索到的文档）预计算好的 KV 缓存，即使它们并非输入的前缀：该方法将其拼接，并重算一小部分 token 以恢复跨片段注意力，将首 token 时延（TTFT）降低 2.2–3.3$\times$。

### 2.2 少数方法进入生产引擎

尽管有这些收益，KV 缓存优化却很少被集成到生产服务引擎中，原因有二。

**大多数 KV 缓存优化从未面向服务引擎编写：** 第一，研究者通常在 HuggingFace Transformers [^47] 等研究框架中实现 KV 缓存优化原型，其中 KV 缓存对每个层而言是*一个连续张量*。而在服务引擎中，同一份 KV 缓存分散在三个模块管理的 KV 块上（§2.1）。因此，集成并非原型的简单翻译，而是按照引擎语义重写，研究者很少尝试。在一项公开综述 [^34],[^fn1] 收录的 128 个 KV 缓存优化中，仅有 11 个（9%）在任一引擎中提交了 PR。

**少数尝试集成的也极少被合并：** 第二，我们研究了 2024 年 11 月至 2026 年 5 月间在 vLLM 与 SGLang 中提交的 PR（方法与完整结果见附录 A）。在此期间两个引擎共提交 42,454 个 PR，其中仅 50 个（0.12%）尝试加入 KV 缓存优化，且 50 个中仅 8 个（16%）被合并。8 个合并的 PR 全部实现量化；token 驱逐、低秩压缩与非前缀复用*无一*被合并。

**为何 KV 缓存优化难以合并？** 原因在于 KV 缓存优化的本质与服务引擎的设计目标相冲突。

第一，服务引擎依赖于*固定不变量*来快速适配新模型架构与新硬件，而 KV 缓存优化需要依赖运行时 KV 缓存内容的*灵活*操作。例如，调度器、KV 缓存管理器与注意力后端都假定请求的 KV 缓存只会通过追加 token 增长，且只能以整块 KV 块为单位释放，然而 token 驱逐方法（*例如* SnapKV [^26]）会从上下文中间驱逐单个 token。支持这一操作需要 KV 缓存管理器移动并压缩保留的 token，注意力后端跳过被驱逐的 token，调度器仅统计保留的 token。由于此类不变量跨越多个模块共享，一个 KV 缓存优化 PR 无法局限在单一模块内：50 个 PR 中有 30 个（60%）改动了至少三个*核心模块*（即每个请求都会经过的模块），代码行数（LoC）中位数为 1,018 行。

第二，更重要的是，这些核心模块位于*服务的关键路径*上：KV 缓存优化会为*每个*解码步骤的 KV 写入与注意力计算增加操作，因此次优的实现会拖慢引擎服务的每个请求。因此，KV 缓存优化 PR 必须在多个核心模块上保证正确、为正常推理增加最小开销，并随引擎演进保持可用；维护者可能不愿接受。

**修改版服务引擎拉大差距：** 于是研究者自行构建*大幅修改*的服务引擎，每个引擎要么针对一种方法 [^55][^38]，要么针对一类方法 [^23][^13]。然而，每个新的 KV 缓存优化或新的服务引擎都要重复这一工作，因而扩展性不佳；且每个修改版服务引擎停留在其构建时的引擎版本，而主流服务引擎持续演进。

### 2.3 操作数量少，且各自局限在单一模块

这引出一个问题：*KV 缓存优化能否在不改动服务引擎的前提下获得所需的灵活性*？

自然的起点是服务引擎已经暴露的*扩展接口*，它允许开发者在不修改源代码的情况下扩展某个模块。然而，每个扩展接口只覆盖*一个*模块，而一个 KV 缓存优化跨越多个模块（§2.2）。因此，整套 KV 缓存优化并不是合适的集成单元，于是我们进一步审视 KV 缓存优化由什么构成。

**洞见 1：** *KV 缓存优化可以用一小组基础计算操作表达。* 乍看之下，每个 KV 缓存优化都有自己的算法，需要全新的完整实现。然而，每个 KV 缓存优化本质上都是*数据并行*的：它沿 KV 缓存的维度（层、头、token 与通道）将计算的每一步同时作用于大量元素。

此类数据并行计算已知可由一小组原语构建 [^4][^10][^33][^16]，我们将其称为*计算操作*，分为三类：*映射*（map），对每个元素应用同一函数（*例如*取整）；*归约*（reduction），沿某个维度将元素合并为一个值（*例如*求和）；以及*索引*（indexing），选择、读取或写入指定位置的元素（*例如* top-k）。

表 1 以这种方式分解了四种代表性的 KV 缓存优化。例如，SnapKV 将观测窗口中的每个 Q 向量与提示中的每个键相乘（映射），将乘积求和为注意力分数并对这些分数沿观测窗口求和（归约），再选择得分最高的 token 予以保留（索引）。KIVI 的目标不同，但同样可由这三类操作构建。CacheBlend 也会在其重算的 token 上重新运行模型层，但这些层同样由映射与归约构成。所评测的全部 14 种方法均如此（附录 E）。

**表 1**：**四种 KV 缓存优化的操作。** *不同的 KV 缓存优化作用于不同阶段，但均由同一组计算操作构建。*

| 方法 | 阶段 | 映射 | 归约 | 索引 |
| --- | --- | --- | --- | --- |
| QuaRot [^2] | 写入、注意力计算 | ✓ | ✓ |  |
| KIVI | 前向传播后 | ✓ | ✓ | ✓ |
| SnapKV | 注意力计算、前向传播后 | ✓ | ✓ | ✓ |
| CacheBlend | 预填充前 | ✓ | ✓ | ✓ |

**洞见 2：** *此计算读写的引擎状态只有少数几类，且每次读写都局限于服务引擎的一个模块。* 整套 KV 缓存优化跨越服务引擎的多个模块（§2.2）。然而，其计算操作读写的可归结为少数几类引擎状态：KV 缓存内容，即每层每头持有哪些 token 以及以何种格式持有；Q 向量；以及先前请求的 KV 缓存。此外，对该状态的每次读写操作都是*局部的*：它只需要*单个模块*已经持有的数据。例如，在 SnapKV 中，记录 Q 向量只涉及注意力后端，释放被驱逐 token 的 KV 块只涉及 KV 缓存管理器。

我们将每次此类读写称为*状态操作*；状态操作只有七种，每类引擎状态对应一或两种（§3.2）。这些操作的局部性使我们能够通过相应模块的扩展接口访问引擎状态，并将其实现为插件，*而不修改服务引擎的源代码*（附录 D，表 9）。计算操作仅通过状态操作触及服务引擎，因此可以在任何扩展接口中运行。

**集成操作，而非方法：** 这两条洞见引出了将 KV 缓存优化集成到服务引擎的新方法：不再是实现*每个 KV 缓存优化*，而是将*每个基础操作*（即每个计算操作或状态操作）针对每个服务引擎通过其扩展接口实现一次，每个 KV 缓存优化则通过*组合*它们来实现。此外，这组操作是 KV 缓存优化所固有的，因此在不同服务引擎间保持不变。如此一来，服务引擎的源代码保持不动，新的 KV 缓存优化无需重复劳动，而新的服务引擎只需实现这些操作即可支持所有 KV 缓存优化。

**挑战：** 然而，这只解决了问题中服务引擎那一半。直接用基础操作（尤其是状态操作）编写 KV 缓存优化*并不会降低学习曲线*：研究者仍须手动将每种方法按不同阶段拆成片段（*例如*，SnapKV 在注意力计算期间记录 Q 向量，但在前向传播后驱逐 token），并在其间管理数据。

理想情况下，研究者只需关注其 KV 缓存优化的算法（即计算），由系统处理状态与内存管理。然而，构建这样的系统带来三个挑战。第一，*操作放置*：状态操作在其模块持有数据的阶段（§2.1）运行，但当计算操作的输入来自多个阶段时，系统必须决定每个计算操作在何处运行（§3.2）。第二，*数据管理*：KV 缓存优化会在 KV 缓存池中创建、删除和修改数据，而缓存池假定 KV 缓存是仅追加的（§3.4）。最后，*执行效率*：将每个操作作为独立内核运行会在每一步增加内核启动与 GPU 显存往返（§3.5）。

## 3 KVCC 设计原则

![Figure 2](imgs/arxiv-2612-16243/fig02_2612.16243v1_fig-system-diagram.svg)

**图 2**：KVCC**概览。** *研究者只需编写一次 KV 缓存优化，即 Python 内嵌 DSL 中的一个函数。编译器将其转换为每个阶段一个程序，运行时在未经修改的服务引擎中执行这些程序。*

在高层上，KVCC 由三部分组成，如图 2 所示：前端领域特定语言（DSL）、编译器与运行时。KVCC 的前端 DSL 允许用户将 KV 缓存优化写成一个 Python 函数，基于一小组基础操作提供一种*虚拟视图*，将单个请求的 KV 缓存呈现为一个连续张量（§3.1）。编译器（§3.2）将前端 DSL 编写的 KV 缓存优化降低为一张基础操作图，将每个操作放置到某个阶段（§2.1，*例如*新 token 的写入或每一步的注意力计算），并为每个阶段生成一个中间表示（IR）程序，从而解决*操作放置*问题。针对*执行效率*与*数据管理*，KVCC 还应用一系列执行优化（§3.5）并规划 KV 缓存优化所需的内存（§3.4）。最后，KVCC 的运行时（§3.3）通过扩展接口在服务引擎内部执行 IR 程序，并在各模块间传递 KV 缓存优化所需的数据。

### 3.1 KVCC 领域特定语言

KVCC 提供一种用于 KV 缓存优化的 Python 内嵌领域特定语言（DSL），由 KVView、数据类与前端操作组成。

**KVView：** 受多项先前工作 [^8][^49] 启发，KVCC 避免让研究者针对复杂的服务引擎内部实现编程，而是暴露一种称为 *KVView* 的 KV 缓存虚拟视图，它*描述*一个请求所持有的 KV 缓存。从用户角度看，它把单个请求的 KV 缓存虚拟化为一个连续张量，因此用户无需操心底层分页注意力（即分散在 KV 缓存池中的物理 KV 块）或保持请求块表的一致（§2.1）。

**数据类：** 某些方法还会读取不在 KV 缓存中的数据，例如近期 token 的查询（Q）向量（*例如* SnapKV [^26] 与 PyramidKV [^6]）或码本（*例如* TurboQuant [^53]）。因此，KVCC 以同样方式将此数据暴露为虚拟数据类：用户只需声明该方法读取什么，而无需操心地管理额外数据类型。若没有这些数据类，例如用户需要深入服务引擎以提取并保留 Q 向量，而正常推理会直接覆盖其内存空间。

虚拟数据类的示例有（在图 3 中显示为类型标注）：

- `QWindow`：最后 $W$ 个 token 的 Q 向量。
- `Evidence`：一次归约的结果，例如每个 token 一个分数；方法可跨步骤累积它。
- `Selection`：沿某一维度（token 或通道）的一组位置，例如 `topk` 的结果。

**前端操作：** 遵循 §2.3，KVCC 提供以下三类计算操作：

- *映射*：`map`，对每个元素或每对对齐元素应用一个函数（*例如*缩放、取整或类型转换）。它还为所有数据类重载了标准算术运算符（*例如* `+`、`-`、`*` 与 `/`）。
- *归约*：`reduce`，沿某一维度或沿其滑动窗口将元素合并为一个值（*例如*一个 token 从所有 Q 向量处获得的注意力之和），以及 `scatter_reduce`，将每组元素合并为一个值（*例如*将多个 token 的 KV 缓存合并为一个保留 token）。
- *索引*：`gather`，保留指定位置的元素；`cat`，拼接多个 KVView；`topk`，返回 $k$ 个最大元素的位置。

此外，尽管以下两个操作可由映射与归约操作推导得到，我们仍将它们保留为独立的单独操作。第一，KVCC 暴露双线性操作 `score_reduce`，即矩阵乘法后接归约（*例如*用于注意力分数），因为 FlashInfer [^52] 与 FlashAttention [^9] 等库提供比映射-归约推导更快的内核。第二，KVCC 还暴露 `forward` 并复用服务引擎已有的模型前向实现，使 KVCC 与用户都无需重写模型前向逻辑。所有这些都是计算操作。KVCC 对用户隐藏状态操作：编译器从数据类推断它们（§3.2），因此用户永远不必管理服务引擎的状态。

基于所有这些计算操作，KVCC 还提供一组在各方法中常用的辅助函数作为 KVCC 标准库，*例如* `quantize`、`pairwise_cos` 与 `attn_mass`（完整细节见附录 D）。此外，KVCC 提供一个公共注册表，供用户用自己的实现扩展或替换当前实现。

![Figure 3](imgs/arxiv-2612-16243/fig03_2612.16243v1_fig-snapkv-program.svg)

**图 3**：**一个**KVCC**程序及其编译后的 IR 程序。** *SnapKV KVCC 程序片段（左）及其编译后的 IR 程序片段（右），后者有两个入口点供引擎集成调用。➊ 编译器从 `QWindow` 数据类推断状态操作 `record` 与 `read`。➋ 它将辅助函数 `attn_mass` 降低为计算操作。➌ 它根据数据依赖放置操作：`record` 固定在注意力计算阶段，而 `topk` 跟随其输入 `A`（橙色）进入前向传播后阶段。*

我们将用户在该 DSL 中为表达 KV 缓存优化所编写的函数称为 KVCC*程序*：它*描述*如何更新一个请求的 KV 缓存。图 3（左）展示了 SnapKV KVCC 程序的一个片段。

### 3.2 KVCC 编译器

要将 KVCC 程序转换为服务引擎可以执行的程序，编译器必须弥合 DSL 与服务引擎之间的差距，这归结为三个问题：（1）程序需要哪些服务引擎状态；（2）在此状态上执行哪些操作；（3）每个操作在请求生命周期的哪个阶段运行。编译器通过推断状态操作来回答前两个问题，并通过将每个操作放置在某一个阶段来回答第三个问题。

**服务引擎状态：** 在 KVCC 的语境中，我们将以下四类数据视为服务引擎状态：（1）KV 缓存内容；（2）每个请求的 KV 缓存的*清单（manifest）*，即每一层和每个注意力头持有哪些 token 以及它们以何种格式存储；（3）注意力计算在每一步所需的请求的 Q 向量；（4）更早请求的已存储的 KV 缓存。

**状态操作：** 对于每一类状态，我们都有一到两个操作来读取或修改它。`load` 和 `store` 读取和覆写 KV 缓存内容。`read_manifest` 返回当前清单，`commit_manifest` 发布新的清单；在发布时，服务引擎会释放不持有任何保留 token 的块（§3.4）。后续步骤的注意力计算随后按照已发布的清单所描述的内容读取 KV 缓存。`record` 和 `read` 保存和读取 Q 向量。`match` 返回覆盖某个请求所含 token 的已存储 KV 缓存。为了让 KVCC 程序对服务引擎状态施加正确的副作用，编译器从*数据类*（§3.1）推断状态操作。例如，当程序声明一个 `QWindow` 时，编译器会添加一个将 Q 向量 `record` 到缓冲区中的操作以及一个对该缓冲区的 `read` 操作（图 3 中的 ➊）。类似地，当某个计算读取 KVView 的键时，编译器会添加一个对 KV 缓存内容的 `load` 操作（图 3 中的 `C = load(kv)`）。

**放置：** KVCC 程序写作单个 Python 函数；然而，其操作可以发生在请求生命周期的不同阶段（如 §2.1 所定义），因此编译器必须决定每个操作所在的阶段。放置的原则是数据依赖：一个操作只有在其输入可用之后才能运行。

一旦 KVCC 编译器将 KVCC 程序降级为仅含基本操作的程序（例如图 3 中的 ➋，其中辅助函数 `attn_mass` 变成一个 `score_reduce` 和一个 `reduce`），编译器首先找出*固定*操作，即由于所需数据仅存在于某一阶段而只能在该阶段运行的操作。例如，Q 向量的 `record` 被固定在注意力计算阶段，因为服务引擎在注意力内部读取 Q 向量随后将其丢弃。

然后编译器从固定操作出发沿计算图向前遍历，将每个依赖于这些操作输出的操作放置在其所有输入都可用的最早阶段。例如，在图 3 中，SnapKV 的 `score_reduce` 读取所记录的所有层的 Q 向量，而这些 Q 向量只有在前向传播之后才完全存在，因此它被放置在前向传播后阶段；随后的 `topk` 跟随其输入 `A` 进入同一阶段（➌）。

其余操作不依赖于任何固定操作（例如，那些读取 KV 缓存的操作，KV 缓存在每个阶段都可用，如图 3 中的 `load` 和 `gather`），因此它们可以在任何阶段运行。编译器将其中每个操作放置在其最早依赖者所在的阶段，即另一个操作读取其结果的最早阶段，从而使结果在使用它的地方产生，而无需跨阶段保留。如果这样的操作没有任何依赖者，编译器会将其放置在最后一个阶段，即前向传播后。

因此，编译器为每个阶段生成一个 IR 程序，即一个与服务引擎无关的计算操作与状态操作序列。例如，图 3 中的 SnapKV 程序变成两个 IR 程序（右侧）：一个在注意力计算阶段运行，记录 Q 向量；另一个在前向传播后阶段运行，读取这些 Q 向量、计算分数，并驱逐分数较低的 token。

### 3.3 KVCC 运行时

一旦 KVCC 程序被编译为 IR 程序，KVCC 运行时便在服务引擎内部运行它们。它由三部分组成：与服务引擎的*接口*、运行 IR 程序的*执行器*，以及*方法状态管理器*。

**引擎接口：** 要实际运行 IR 程序，KVCC 运行时首先需要服务引擎对其中每个操作的实现。因此，运行时将每个计算操作（§3.1）和状态操作（§3.2）（例如图 3 右侧的所有函数，如 `record`）暴露为抽象方法。*引擎集成*通过服务引擎的扩展接口（§4）为某一个服务引擎实现一次这些方法；KVCC 不为这些方法固定任何实现。

剩下的问题是每个 IR 程序在服务引擎中何时何地运行。为此，运行时为每个阶段提供一个*入口点*（例如图 3 中的 `KVCC.rt.attend()` 和 `KVCC.rt.post_forward()`）。引擎集成从在该阶段起作用的模块的扩展接口中调用每个入口点（例如，注意力计算阶段的注意力后端）。

**执行器：** 当引擎集成调用一个入口点时，执行器遍历该阶段 IR 程序中的操作，解析每个操作的参数，并调用引擎集成对它的实现。对于每个请求，执行器维护一个从方法在 KVView 中保留的虚拟 token 到服务引擎中保留的真实 token 索引的映射。随后，引擎集成对操作的实现可以使用这些真实索引在 KV 缓存池中找到正确的内存地址。

**方法状态管理器：** 除了服务引擎状态（§3.2）之外，KV 缓存优化还需要在阶段和步骤之间保留其自身的辅助数据，例如所记录的 Q 向量、方法跨步骤累积的分数，以及保留 token 的列表。我们将此类数据称为*方法状态*，它由 KVCC 运行时而非服务引擎拥有和管理：运行时在模块之间携带它，因此每个操作的实现无需管理方法的任何数据。运行时仅在服务引擎确定其 KV 缓存池大小之前分配一次方法状态的缓冲区，以便服务引擎在探查 GPU 内存时将其考虑在内；它们的大小由内存规划决定（§3.4）。当 KV 缓存优化驱逐 token 时，运行时还会相应地重排方法状态（例如，累积的分数），使其与保留的 token 保持对齐。

### 3.4 数据管理与优化

KV 缓存优化会创建辅助数据，同时也会改变 KV 缓存内容本身。一个朴素基线会以最简单安全的方式处理这两者：它按固定的最坏情况大小为每个缓冲区预留空间（例如，模型的上下文窗口上限）；它仅对注意力隐藏被驱逐的 token，并保留它们的 KV 块直到请求结束，因为服务引擎只能以整块为单位释放内存；它还关闭引擎的前缀缓存，因为改动后的 KV 缓存无法再跨请求共享。然而，这可能消耗比 KV 缓存优化原本应节省的更多的内存和预填充计算。为了解决这些问题，KVCC 应用三项数据管理优化，它们的决策全部源于方法的前端实现，且无需对引擎做任何修改。

**内存规划：** KVCC 根据 KV 缓存优化的前端实现和配置推导出每个缓冲区的最小所需大小。例如，对于一个配置为每个请求保留 $X$ 个 token 的方法，KVCC 只为 $X$ 个 token 预留空间，因为它在编译时知道*至多*保留 $X$ 个 token。此外，KVCC 不存储每个新 token 的注意力分数，因为其大小随请求长度增长。它只存储方法请求的 Q 向量（例如，SnapKV 的最后 32 个 token 的 Q 向量）以及这些 token 的注意力 logits 的 log-sum-exp，它们的大小不依赖于请求长度。它仅在方法读取分数时根据这些数据计算分数，并在读取后立即释放计算出的分数，而不是将其保留到请求结束。

![Figure 4](imgs/arxiv-2612-16243/fig04_2612.16243v1_fig-memory-reclamation.svg)

**图 4**：**内存回收。** *KVCC 将每个注意力头保留的 token 压缩到请求 token 末尾的一个窗口中，并将其之前的块归还给缓存池。*

**内存回收：** 一些方法在每个注意力头和每一层中驱逐不同的 token，而服务引擎中的 KV 缓存通常以块为单位管理，因此除非方法在所有注意力头中驱逐某个块的所有 token，否则该块无法被释放。因此，当方法驱逐 token 时，如图 4 所示，KVCC 将每一层中每个注意力头保留的 token *分别*移动并压缩到请求的块末尾的一个窗口中，窗口长度由保留 token 最多的注意力头决定。压缩之后，只有窗口中保留的 token 是活跃且存活的 token，因此窗口之前的 token 槽位被释放并归还给 KV 缓存池，供其他请求使用。

**前缀缓存边界：** 引擎的前缀缓存假设一个被缓存的 token 保持其未被修改的键和值，且一旦写入 KV 缓存池就没有请求会改动它。KV 缓存优化打破了这两个假设，而且修改后的 KV 缓存通常依赖于具体请求：对某个请求被驱逐的 token 对另一个请求可能很重要。因此，KVCC 为每个方法在请求的 token 中推导出一个边界：边界之前的 token 保持引擎正常的缓存标识，从而可被其他请求复用；边界之后的 token 则是该请求私有的。该边界由方法的前端实现决定，即确定哪些 KV 缓存是请求特定的，从而确保缓存命中的请求与没有命中的请求给出相同的输出。

### 3.5 执行优化

在我们最初朴素的 KVCC 编译器和运行时实现中，每个方法严格按其前端实现降级后的形式运行。我们发现，在这种形式下，KV 缓存优化的开销可能超过其在 KV 缓存 I/O 和计算上节省的开销。开销来自多个方面：每个小操作的内核启动和临时结果、低效的算术运算，以及每一步都计算却很少读取的值。例如，TOVA 为每个请求只保留 1,536 个 token，因此其注意力层读取的键远少于完整 KV 缓存，但其平均 token 间时延（ITL）为 59.3 ms，高于完整 KV 缓存的 53.1 ms（图 7）。为解决这个问题，KVCC 应用四项优化，其中三项在编译期间进行，一项在运行时之前进行。

**算子融合：** 一个方法是一连串小操作。逐个运行时，每个操作都会启动一个内核并写入一个临时结果，而且相同的工作会在每一层和每个请求上重复。相反，KVCC 将一个操作合并到读取其结果的操作中，并将所有层和所有请求的同一操作作为一个批次运行。例如，对于一个先对每个 token 打分然后保留分数最高的前 $k$ 个 token 的方法，KVCC 将两者融合为一个打分并选择的操作，从而使分数永远不会在 GPU 内存中实体化。融合操作并不总是需要专门的内核。例如，KVCC 将 CacheBlend 的两次前向传播融合为对两组 token 的一次前向传播，这只是模型在更大输入上的同一次前向调用。

**代数重写：** 按降级后的形式执行时，方法常常在最昂贵的地方进行算术运算：对键的每个元素，或对每一对键。KVCC 应用一组熟知的代数定律（例如，分配律），将此类算术重写为所需计算更少的等价形式。例如，一种 4 位量化方法将每个键 $k$ 存储为整数编码 $c$，并为每个 token 存储一个缩放因子 $s$ 和一个偏移量 $z$，即 $k=s\times c+z$。KVCC 不会先将每个键恢复为全精度再计算其与查询 $q$ 的点积（即 $q\cdot(s\times c+z)$），而是重写算术，先对编码计算点积再应用缩放因子和偏移量，即 $s\times(q\cdot c)+z\times\sum_{i}q_{i}$。这样，缩放因子和偏移量对每个 token 只应用一次，而不是对每个键的每个元素应用一次，且全精度的键永远不会被实体化。

**冗余消除：** 许多 KV 缓存优化每隔若干步才修改一次 KV 缓存以减少开销。因此，KVCC 分析 IR 程序的计算图以及 KV 缓存优化的配置方式，并为每个操作准备调度计划，使执行器能够跳过那些其输出在当前步骤不会被读取的操作。例如，TOVA 每 $T$ 步根据最后一步的注意力驱逐一次 token，因此 KVCC 仅在第 $T$ 步记录 Q 向量并计算分数，而在其余 $T-1$ 步中同时跳过记录和打分。

**模型加载时由布局驱动的内核选择：** 没有哪一种内核对于所有存储布局、模型和 GPU 都是最快的。对于同一个操作，编译器列出适合该存储布局的内核候选，KVCC 在模型加载到 GPU 的短暂时段内对它们进行性能剖析，并保留最快的一个。

## 4 实现

在编程智能体的协助下，我们实现了一个 KVCC 原型，并包含两个服务引擎集成：vLLM 和 SGLang。

**引擎集成：** KVCC 仅通过每个服务引擎的标准扩展接口接入，即 vLLM 的插件系统 [^44] 以及 SGLang 的插件系统和钩子注册表 [^40]。在 vLLM 上，KVCC 注册一个自定义注意力后端（调用写入和注意力计算入口点，§3.3），以及一个 KV 连接器（在 LLM 处理请求上下文之前调用预填充前入口点，并在每次前向步骤之后调用前向传播后入口点）。在 SGLang 上，KVCC 添加一个注意力后端（调用注意力计算入口点）、一个 KV 池（其写入函数调用写入入口点），以及围绕工作进程每次前向步骤的一个钩子（在请求的第一个前向步骤之前调用预填充前入口点，并在每次前向步骤之后调用前向传播后入口点）。此外，vLLM 上的 KV 连接器和 SGLang 上的前缀缓存后端扩展实现了前缀缓存边界（§3.4）。附录 D（表 9）将每个状态操作映射到其在两个引擎中的模块和扩展接口。

**CUDA 图支持：** 两个服务引擎都会将其解码前向步骤捕获为 CUDA 图并重放，其中一次重放使用记录的参数和内存地址运行所记录的内核。打破 CUDA 图，或迫使服务引擎禁用它，可能因内核启动开销而导致严重的性能退化。为保持兼容，KVCC 的写入和注意力计算程序运行在服务引擎的 CUDA 图内，且它们的内核只接受依赖于批次形状的参数。在步骤之间变化的数据（例如，每个请求保留 token 的列表）存放在运行时仅分配一次、位于固定地址的缓冲区中，并在每一步之前重写，从而重放总是读取最新的数据。然而，前向传播后程序运行在服务引擎的 CUDA 图之外。因此，对于重复出现的批次形状，运行时也会将它们捕获为单独的 CUDA 图，以减少前向传播后程序自身的内核启动开销。

**代码规模：** KVCC 的前端、编译器和执行器分别约为 3.1K、4.2K 和 3.1K 行 Python 代码，引擎接口仅约 100 行。引擎接口的实现对 vLLM 约为 2.7K 行，对 SGLang 约为 2.2K 行，且两者都构建在两个服务引擎共享的约 3.8K 行代码之上。此外，KVCC 包含约 4.6K 行自定义 Triton 内核代码，用于支持融合操作（例如，在一个操作中对 token 打分并选择）、对每个注意力头不同 token 集合的注意力，以及量化键和值的注意力。

## 5 评估

我们从评估中得到的关键结论如下：

- KVCC 在未修改引擎的情况下运行全部 14 种方法，代码量比手写集成少 22–631$\times$。
- KVCC 的系统性能匹配或超过全部六种手写集成以及 Vortex。
- 借助 KVCC 的实现，此前没有手写集成的 KV 缓存优化可将输出生成吞吐提升至多 3.3$\times$。
- 若没有 KVCC 的这些优化（§5.5），某种 KV 缓存优化方法甚至可能比完整 KV 缓存更慢；我们的优化将 ITL 最多缩短至原来的 1/4.7（即降低至多 4.7$\times$）。

### 5.1 评估设置

**模型与硬件：** 我们使用 Qwen3-8B [^36]（采用分组查询注意力的稠密模型）、Qwen3.5-9B [^37]（包含 8 个注意力层和 24 个线性注意力层的混合模型），以及 MiniMax-M2.7 [^32]（230B 参数的混合专家（MoE）模型）。参照 CacheBlend [^50]，我们在非前缀复用实验中使用 Mistral-7B-Instruct-v0.2 [^21]。所有实验均在 NVIDIA H200 GPU（141 GB）上运行。

**表 2**：**各方法的服务引擎集成情况。** *14 种方法中有 7 种在 vLLM 或 SGLang 中没有手写集成；KVCC 在两种引擎上均能运行全部 14 种方法，且无需改动任何引擎源文件。 <sup>*†*</sup>运行时通过猴子补丁（monkeypatch）注入。 <sup>*⋆*</sup>vLLM 的 INT4 逐 token-头（per-token-head）KV 缓存，实现了 QuaRot 的 KV 方案。 <sup>*‡*</sup>作者提供的 vLLM 运行时，并合入了 Random Attention 作者的修复。 <sup>*¶*</sup>离线研究原型，一次仅处理一个请求。 <sup>*§*</sup>TriAttention 的运行时加上新的选择器，在总计中只计一次。*

|  |  | 手写集成 |  |  |  | KVCC |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 方法 | 类别 | 引擎集成 | 改动的引擎文件数 | 代码行数（LoC） |  | 代码行数（LoC） |  | 引擎集成 | 改动的引擎文件数 |
| SnapKV | 驱逐 | ✗ | — | — |  | 12 |  | vLLM, SGLang | 0 |
| TOVA | 驱逐 | ✗ | — | — |  | 8 |  | vLLM, SGLang | 0 |
| Scissorhands | 驱逐 | ✗ | — | — |  | 15 |  | vLLM, SGLang | 0 |
| PyramidKV | 驱逐 | ✗ | — | — |  | 14 |  | vLLM, SGLang | 0 |
| ExpectedAttn. | 驱逐 | ✗ | — | — |  | 30 |  | vLLM, SGLang | 0 |
| KIVI | 量化 | ✗ | — | — |  | 28 |  | vLLM, SGLang | 0 |
| Quest | 稀疏注意力 | ✗ | — | — |  | 24 |  | vLLM, SGLang | 0 |
| TurboQuant | 量化 | vLLM [^1] | 11 | 3,713 |  | 17 | (218$\times$) | vLLM, SGLang | 0 |
| SAW-INT4 | 量化 | SGLang [^42] | 7 | 2,848 |  | 19 | (150$\times$) | vLLM, SGLang | 0 |
| QuaRot<sup>*⋆*</sup> | 量化 | vLLM [^19] | 6 | 922 |  | 23 | (40$\times$) | vLLM, SGLang | 0 |
| R-KV | 驱逐 | vLLM, SGLang [^7] | 22 | 3,603 |  | 48 | (75$\times$) | vLLM, SGLang | 0 |
| TriAttention<sup>*‡*</sup> | 驱逐 | vLLM [^39] | 5<sup>*†*</sup> | 8,838 |  | 14 | (631$\times$) | vLLM, SGLang | 0 |
| RandomAttn | 驱逐 | vLLM [^39] | 5<sup>*†*</sup> | 8,920<sup>*§*</sup> |  | 19 | (469$\times$) | vLLM, SGLang | 0 |
| CacheBlend | 复用 | vLLM<sup>*¶*</sup> [^51] | 8 | 239 |  | 11 | (22$\times$) | vLLM, SGLang | 0 |
| 总计 |  | 14 种中 7 种 | 59 | 20,245 |  | 282 |  | 14 种中 14 种 | 0 |

**方法与预算：** 我们评估 14 种方法（表 2）：用于长上下文 token 驱逐的 SnapKV [^26]、TOVA [^35]、Scissorhands [^28] 和 PyramidKV [^6]；用于长推理中 token 驱逐的 TriAttention [^30]、Random Attention [^45]、Expected Attention [^12] 和 R-KV [^5]；量化的 QuaRot [^2]、TurboQuant [^1] 和 4 比特的 SAW-INT4 [^20]，以及 2 比特的 KIVI [^29]；用于非前缀复用的 CacheBlend [^50]；以及用于稀疏注意力的 Quest [^41]（每个 KV 头 1,024 个 token）。每种 token 驱逐方法均在其*近无损预算*下运行，即准确率至少达到完整 KV 缓存 97% 的最小 token 预算；长上下文方法在 LongBench [^3] 上确定该预算，推理方法在 MATH-500 [^15][^27] 上确定（附录 B）。

**服务负载：** 我们参照此前的工作 [^25][^50][^48]，以泊松到达方式服务真实数据集，并扫描每秒查询数（QPS）的速率。

- *LongBench*，用于测试 KV 池能为前缀复用保留多少长提示：128 条提示（从 NarrativeQA、HotpotQA、TriviaQA 和 QMSum 中随机抽样；平均 16,358 个 token），每条发送四次，关闭推理，温度设为 0，最多输出 1,024 个 token，负载为 0.5–8 QPS。
- *MATH-500*，其输出 token 数可增长至数千：500 道题（94 个提示 token），开启推理，使用 Qwen3 的采样设置，最多输出 31,000 个 token，负载为 0.25–2 QPS。
- *MuSiQue*，用于非前缀复用，参照 CacheBlend [^50]：我们将上下文切分为 512 token 的块并预先计算其 KV 缓存；150 道题中的每一道均使用检索到的前 6 个块的 KV 缓存来服务。

**基线：** 对于已有*手写集成*的方法（无论已合入还是 fork，见表 2），我们将其集成与 KVCC 对比：TurboQuant 和 QuaRot 使用上游 vLLM，SAW-INT4、R-KV、TriAttention 和 Random Attention 使用作者 fork 的服务引擎。CacheBlend 的集成是离线原型，一次仅服务一个请求，因此我们只比较其代码规模。每个集成运行在其所支持的引擎版本上，因此我们将二者都相对于该版本上的完整 KV 缓存进行归一化。稀疏注意力并不修改 KV 缓存，但 KVCC 同样可扩展至该场景：我们加入 Quest，将 KVCC 与 Vortex [^8][^18] 对比——后者是专为稀疏注意力构建的开源前沿 DSL 及运行时，运行在其自有的 SGLang fork 上。对于其他方法，基线是开启完整 BF16 KV 缓存和 GPU 前缀缓存的原生 vLLM 与 SGLang。

**指标：** 我们报告端到端性能的总*每秒输出 token 数*、用于衡量每个解码步骤速度的*token 间时延*（ITL，即连续两个 token 之间的平均时间），以及*首 token 时延*（TTFT）。

![图 5](imgs/arxiv-2612-16243/fig05_2612.16243v1_fig-native-baselines.svg)

**图 5**：**与手写集成及 Vortex 的对比。** *KVCC 的吞吐匹配或超过每种手写集成以及 Vortex。此处我们将吞吐归一化到对应服务引擎版本下完整 KV 缓存的吞吐，因为手写集成被固定到特定的 vLLM/SGLang 版本。*

### 5.2 引擎集成与开发投入

**表 3**：**跨 vLLM 版本的维护投入。** *所有改动行数（累计）都位于 KVCC 的 vLLM 专用代码中。*

| vLLM | 引擎改动的 | KVCC | 改动原因 |
| --- | --- | --- | --- |
| 版本 | 行数 | 改动行数 |  |
| 0.30 | – | 0 | – |
| 0.31 | 22K | 4 | KV 布局访问器迁移 |
| 0.32 | 98K | 6 | block size 迁移；标志位移除 |
| 0.33 | 171K | 6 | – |
| 0.34 | 253K | 10 | runner 版本标志移除 |

**开发投入：** 这七个手写集成共横跨 59 个引擎文件，添加了 20,245 行代码（表 2）。借助 KVCC，每种方法都是基于 KVCC 标准库（§3.1）构建的、至多 48 行的单个函数（附录 E），即代码行数比其手写集成少 22–631$\times$，且没有任何方法需要改动任何引擎源文件。

**跨引擎版本的维护投入：** 我们将 KVCC 的*维护投入*衡量为在新的引擎版本上保持兼容所需改动的行数。在连续五个 vLLM 版本（0.30–0.34）中，上游改动超过 250K 行，而 KVCC 至多需要改动 10 行（表 3），这些改动均源于引擎侧的变量重命名或参数移除。KV 缓存优化程序、编译器和执行器均无需任何改动。

![图 6](imgs/arxiv-2612-16243/fig06_2612.16243v1_fig-e2e-real-datasets.svg)

**图 6**：**此前没有手写集成的方法通过**KVCC**在未修改的服务引擎上运行。** *在 KVCC 上，六种驱逐与量化方法将输出吞吐在 LongBench 上提升至多 3.3$\times$，在 MATH-500 上提升至多 1.7$\times$，并在 LongBench 上以中位 TTFT 至多 1 s 的代价承载比完整 KV 缓存多 3–4$\times$ 的请求。Mistral-7B 上的 CacheBlend 服务的输出吞吐高达重算每个块的 3.6$\times$。*

![图 7](imgs/arxiv-2612-16243/fig07_2612.16243v1_fig-ablation-exec.svg)

**图 7**：**执行消融。** *在 vLLM 上，所有请求均在并发度 128（LongBench）和 256（MATH-500）下解码时的平均 ITL。*

### 5.3 与手写集成的速度对比

图 5 将每条线归一化到同一引擎上的完整 KV 缓存，以消除跨引擎版本的性能波动。对于 SAW-INT4——其内核和实现经过作者大量调优——KVCC 的系统性能与之持平。KVCC 的表现优于其余六种：TurboQuant（0.46$\times$）、vLLM 的 QuaRot KV 缓存（0.53$\times$）、R-KV（0.50–0.52$\times$）和 TriAttention（0.92–0.97$\times$）都低于完整 KV 缓存，而 Random Attention 和 Vortex 的 Quest 的输出吞吐仅比完整 KV 缓存高 1.21–1.30$\times$ 和 1.10–1.17$\times$。相比之下，KVCC 实现了 1.49–2.63$\times$ 的更高吞吐。

**量化：** 在只有一个在途请求时，与完整 KV 缓存相比，vLLM 上游的 TurboQuant 和 QuaRot 分别使解码计算延迟增加 2.7$\times$ 和 1.8$\times$，而在 KVCC 上二者最多只增加 1.17$\times$ 的解码计算时间。这种更慢的解码抵消了量化带来的容量收益。TurboQuant 的变慢 [^24][^59] 是一个已知的社区问题，目前尚无修复方案。

**R-KV：** 作者为 R-KV 打造的 分支版服务引擎在其重要 token 打分过程中存在巨大开销，占其解码时间的 73%，因为它必须比较每对保留的 key。每 1,024 个 token 执行一次驱逐有助于降低这一成本（标注为“period 1,024”的红色虚线），但收益仍然低至仅为完整 KV 缓存的 1.07–1.13$\times$。


**TriAttention 与 Random Attention：** 两种方法运行在同一个 vLLM 分支版服务引擎上；在 2 QPS 下，一个步骤分别耗时 61 ms 和 53 ms，而完整 KV 缓存为 61 ms；KVCC 的实现则分别仅需 34 ms 和 28 ms，而完整 KV 缓存为 66 ms。我们认为原因有三点。第一，其 分支版服务引擎将引擎强制运行在 eager 模式下，这带来了 CUDA graph 本可避免的内核启动开销。第二，TriAttention 的打分与选择使每个解码步骤增加 36%。第三，运行时关闭了前缀缓存，导致大量请求抢占，从而显著增加时延。

**Quest：** 从 1.25 QPS 起，KVCC 将输出吞吐提升 1.49–1.59$\times$，而 Vortex 仅达到 1.10–1.17$\times$。在该负载下，Vortex 有 12–17% 的回答会重复直到 31,000 token 的上限，其 MATH-500 分数从约 95 降至 77–83，而 KVCC 保持在约 95。我们怀疑这些超长回答填满了 KV 池：Vortex 回退（retract）请求 899–1,407 次，同时仅运行 66–76 个请求，而 KVCC 上约为 104 个。


### 5.4 此前没有集成的方法

图 6 展示了六种没有手写集成的驱逐与量化方法（表 2），以及 CacheBlend。

**LongBench：** token 驱逐在 vLLM 上将输出吞吐提升至多 3.28$\times$，在 SGLang 上提升至多 3.05$\times$，并在 3 QPS 时将中位 TTFT 保持在 0.3 s 以下，而此时完整 KV 缓存已需等待 24 s。收益来自缓存容量：128 条长上下文提示（2.1M token）无法装入 GPU 内存中的完整 KV 池（0.8M token），因此完整 KV 缓存的缓存命中率仅 37%，而所有提示经驱逐后的缓存都能装入 KV 池。类似地，KIVI 出于相同原因能在同一池中保留多得多的提示，在 vLLM 上将吞吐提升至多 1.86$\times$，在 SGLang 上提升至多 1.71$\times$。在中位 TTFT 至多 1 s 的条件下，二者都能服务 3–4 QPS，是完整 KV 缓存 1 QPS 的 3–4$\times$。

**MATH-500：** Expected Attention 在 vLLM 上将输出吞吐提升至多 1.69$\times$，在 SGLang 上提升至多 1.36$\times$。具体而言，在 vLLM 上以 1 QPS 运行时，长输出生成使完整 KV 缓存触发抢占 11,490 次，而 Expected Attention 完全不触发抢占，且其解码步骤只读取保留的 token，从而将 ITL 从 61.4 ms 降至 32.8 ms。

**非前缀复用：** 在 KVCC 上，CacheBlend 在 vLLM 和 SGLang 上分别达到重算每个块输出吞吐的 3.6$\times$ 和 3.4$\times$，在 18 QPS 时中位 TTFT 至多 0.51 s，而完整重算的 TTFT 已飙升至 8.7 s，因为 CacheBlend 仅重算 15% 的 token。在两种引擎上，其 F1 分数与完整重算的差距都保持在 3% 以内。

### 5.5 优化消融研究

![图 8](imgs/arxiv-2612-16243/fig08_2612.16243v1_fig-ablation-memory-planning.svg)

**图 8**：**内存规划。** *内存规划将 KVCC 每个请求所需的额外内存减少至原来的 1/2.8–1/91（即降低 2.8–91$\times$）。*

**执行优化：** 我们在 vLLM 上逐一加入 §3.5 所述执行优化，并在引擎最大并发运行请求处形成闭环，使每个柱子的解码批大小相同（图 7）。若不加入这些优化，八种驱逐方法中有四种的解码比完整 KV 缓存*更慢*，因为它们针对每一层、每一个请求逐个执行操作（例如，R-KV 耗时 80.0 ms，而完整 KV 缓存为 28.9 ms）。综合这些优化后，ITL 缩短至原来的 1/1.14–1/4.69（即降低 1.14–4.69$\times$），并且借助 KVCC，每种驱逐方法的解码都快于完整 KV 缓存。不同方法受益于不同优化：TOVA 和 Scissorhands 主要受益于冗余消除与算子融合，R-KV 受益于代数重写与算子融合，QuaRot 和 SAW-INT4 受益于代数重写，TurboQuant 和 KIVI 受益于内核选择。4 比特方法的解码仍慢于 BF16，因为它们的编码必须先反量化，才能供注意力内核使用；其端到端收益来自节省的内存。

**内存规划：** 内存规划将每个并发请求的额外内存减少至原来的 1/2.8–1/91（即降低 2.8–91$\times$），从 113–151 MB 降至 1.3–54 MB（图 8），原因是 KVCC 按方法限定的保留 token 数上限（1,536–4,608）而非最大上下文（32,768 个 token）来为保留 token 列表分配大小。对于有 256 个运行请求的 Random Attention，额外缓冲区从 29 GB 缩小至 1.9 GB，使 KV 池中可用于存储 KV 缓存的份额增加了 30%。

### 5.6 其他模型架构

![图 9](imgs/arxiv-2612-16243/fig09_2612.16243v1_fig-models.svg)

**图 9**：**其他模型架构。** *KVCC 应用于 MoE 模型（MiniMax-M2.7）和混合模型（Qwen3.5-9B）时，分别将输出吞吐提升至多 1.5$\times$ 和 2.5$\times$。MATH-500 运行 Random Attention，LongBench 运行 QuaRot。*

**大型 MoE 模型：** 在由 vLLM 在四张 GPU 上服务的 MiniMax-M2.7 上，Random Attention 在 2,048 个 token 的预算下将 MATH-500 的输出吞吐提升至多 1.50$\times$，同时将准确率下降控制在 2% 以内。QuaRot 在 LongBench 上将输出吞吐提升至多 1.44$\times$，并将 4 QPS 时的中位 TTFT 从 18.9 s 降至 0.36 s。这些收益小于 Qwen3-8B 上的收益，因为四张 GPU 带来的内存压力更小，且 KV 缓存优化无法优化的专家层在每个解码步骤中占主导地位。

**混合模型：** 在 Qwen3.5-9B 上，32 层中只有 8 层保留 KV 缓存，KVCC 在这些层上运行相同的程序。QuaRot 在 LongBench 上将输出吞吐提升至多 2.53$\times$，因为其 4 比特 KV 池能保留所有提示以供复用，而完整 KV 缓存会重算大多数提示。Random Attention 在 MATH-500 上将其提升至多 1.43$\times$。这一收益小于 Qwen3-8B 上的收益，因为长回答需要大 4$\times$ 的预算（8,192 个 token）才能保持近无损，因此驱逐释放的内存更少。

## 6 相关工作

**KV 缓存优化：** 已有工作通过 token 驱逐[^22][^56][^28][^35][^26][^6][^5][^30][^45][^12]、量化[^29][^2][^20][^53]以及跨请求的非前缀复用[^50][^17][^14]，缩小 KV 缓存的内存占用。KVCC 并未提出新方法；它将这些 KV 缓存优化引入主流的服务引擎。

**面向稀疏注意力的 DSL：** Vortex [^8] 是一种面向*稀疏注意力*（*例如，* Quest [^41]）的 DSL，它减少了注意力的*计算量*，但不减小 KV 缓存的*大小*。修改 KV 缓存本身需要 KVCC 的放置与数据管理（§3）。KVCC 同样支持稀疏注意力，且性能与 Vortex 相当（§5.3）。

**改进服务引擎：** 若干系统修改服务引擎的内存管理器、调度器或注意力内核，每项工作针对一种方法[^55][^38]或一类方法，例如 token 驱逐[^23][^13]或稀疏注意力[^8][^57]。它们并未弥合研究与生产之间的差距：每一种新的 KV 缓存优化或服务引擎都需要重复这些工作，而且每个被修改的服务引擎都停留在其构建时的版本，而生产环境仍部署着持续演进的上游服务引擎。相比之下，KVCC 通过各服务引擎普遍提供的扩展接口，在未修改的 vLLM 和 SGLang 上以插件形式运行所有类别的 KV 缓存优化。

**异构 KV 缓存管理：** Jenga [^54]、DiffKV [^55]、vTensor [^49] 和 vToken [^13] 管理规模或精度非统一的 KV 缓存。它们与 KVCC 互补：每一个都可以作为一种状态操作的优化（*例如，* `commit_manifest`），从而被所有 KV 缓存优化共享。

**存储与张量编译器：** 上下文缓存系统[^48]决定 KV 缓存的存储位置与加载时机，这与 KVCC 正交。KVCC 借鉴了张量编译器[^4][^16]将*计算什么*与*如何运行*相分离的思想。

## 7 讨论

**为何不使用编码智能体：** 智能体使集成本身变得廉价，但编码从来不是瓶颈（§2.2）。第一，*可验证性*：维护者需要在关键路径上审阅补丁（七项手写集成共 20,245 行），而一个 KVCC 程序最多只有 48 行。第二，*可维护性*：补丁需要针对每一种方法、每个引擎和每个发行版重新验证，而 KVCC 历经五个 vLLM 版本，最多只改动 10 行（§5.2）。第三，*性能*：四项手写集成在性能上低于完整 KV 缓存（§5.3），而编译器能对每种方法进行优化。智能体可以编写 KVCC 程序，就像编写 Python 一样，而不是汇编。

**为何需要推理时优化：** 模型在训练阶段就不断压缩 KV 缓存（*例如，*混合层[^37]和潜在注意力[^11]），但 KVCC 仍然必不可少。第一，内存压力取决于工作负载，而不仅是架构：在 Qwen3.5-9B 上，32 层中只有 8 层保留 KV 缓存，而在 KVCC 上运行 QuaRot 仍可将吞吐提升至多 2.53$\times$（§5.6）。第二，KV 缓存的某些用法只在服务阶段才会出现，*例如，*对分别缓存的块进行非前缀复用[^50][^17]：在 KVCC 上运行 CacheBlend，其吞吐量是重新计算每个块的 3.6$\times$（§5.4）。

## 8 结论

我们提出 KVCC，一个由 DSL、编译器和运行时构成的完整系统，它将 KV 缓存优化与 LLM 服务引擎解耦。KVCC 让研究者能够用类 PyTorch 代码编写一次 KV 缓存优化，并在未修改的服务引擎中高效运行它。我们希望 KVCC 能够缩小 KV 缓存优化研究与生产之间的差距。


## 参考文献

[^1]: **[1]** V. Agarwal (2026) [注意力后端] TurboQuant：具有 4 倍容量的 2-bit KV 缓存压缩。注：[https://github.com/vllm-project/vllm/pull/38479](https://github.com/vllm-project/vllm/pull/38479)vLLM 拉取请求 #38479 引用位置：§5.1、表 2。

[^2]: **[2]** S. Ashkboos, A. Mohtashami, M. L. Croci, B. Li, P. Cameron, M. Jaggi, D. Alistarh, T. Hoefler, and J. Hensman (2024) QuaRot：旋转 LLM 中的无离群值 4-bit 推理。载于 Advances in Neural Information Processing Systems 37 (NeurIPS 2024)，外部链接：2404.00456 引用位置：表 1、§5.1、§6。

[^3]: **[3]** Y. Bai, X. Lv, J. Zhang, H. Lyu, J. Tang, Z. Huang, Z. Du, X. Liu, A. Zeng, L. Hou, Y. Dong, J. Tang, and J. Li (2024) LongBench：面向长上下文理解的双语多任务基准。载于 Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)，第 3119–3137 页。外部链接：[Document](https://dx.doi.org/10.18653/v1/2024.acl-long.172)、2308.14508 引用位置：§5.1。

[^4]: **[4]** G. E. Blelloch (1990) Vector models for data-parallel computing。MIT Press。引用位置：§1、§2.3、§6。

[^5]: **[5]** Z. Cai, W. Xiao, H. Sun, C. Luo, Y. Zhang, K. Wan, Y. Li, Y. Zhou, L. Chang, J. Gu, Z. Dong, A. Anandkumar, A. Asi, and J. Hu (2025) R-KV：面向推理模型的冗余感知 KV 缓存压缩。载于 Advances in Neural Information Processing Systems 38 (NeurIPS 2025)，外部链接：2505.24133 引用位置：§5.1、§6。

[^6]: **[6]** Z. Cai, Y. Zhang, B. Gao, Y. Liu, Y. Li, T. Liu, K. Lu, W. Xiong, Y. Dong, J. Hu, and W. Xiao (2025) PyramidKV：基于金字塔信息漏斗的动态 KV 缓存压缩。载于 Conference on Language Modeling (COLM)，外部链接：2406.02069 引用位置：§3.1、§5.1、§6。

[^7]: **[7]** Z. Cai (2026) R-KV：面向推理模型的冗余感知 KV 缓存压缩。注：[https://github.com/Zefan-Cai/R-KV](https://github.com/Zefan-Cai/R-KV)面向 vLLM 0.25.1 和 SGLang 0.5.14 的补丁，提交 a329f29 引用位置：§1、表 2。

[^8]: **[8]** Z. Chen, X. Zhong, Q. Feng, R. Sadhukhan, Y. Zhou, M. Q. Shieh, Z. Jia, and B. Chen (2026) Vortex：面向 AI 智能体的高效可编程稀疏注意力服务。外部链接：2606.06453 引用位置：§1、§3.1、§5.1、§6、§6。

[^9]: **[9]** T. Dao, D. Y. Fu, S. Ermon, A. Rudra, and C. Ré (2022) FlashAttention：具有 IO 感知的快速且内存高效的精确注意力。载于 Advances in Neural Information Processing Systems 35 (NeurIPS 2022)，外部链接：2205.14135 引用位置：§3.1。

[^10]: **[10]** J. Dean and S. Ghemawat (2004) MapReduce：大规模集群上的简化数据处理。载于 6th Symposium on Operating Systems Design and Implementation (OSDI 04)，第 137–150 页。引用位置：§2.3。

[^11]: **[11]** DeepSeek-AI (2024) DeepSeek-V2：一个强大、经济且高效的混合专家语言模型。外部链接：2405.04434 引用位置：§7。

[^12]: **[12]** A. Devoto, M. Jeblick, and S. Jégou (2025) Expected attention：通过估计未来查询分布进行 KV 缓存压缩。外部链接：2510.00636 引用位置：§5.1、§6。

[^13]: **[13]** Y. Gao, X. Yang, Y. Chen, H. Chen, Q. Lv, W. Wu, and D. Li (2026) vToken：面向可回收 KV 缓存的 token 级虚拟化。外部链接：2608.13263 引用位置：§1、§2.2、§6、§6。

[^14]: **[14]** I. Gim, G. Chen, S. Lee, N. Sarda, A. Khandelwal, and L. Zhong (2024) Prompt cache：面向低时延推理的模块化注意力复用。载于 Proceedings of Machine Learning and Systems 6 (MLSys 2024)，外部链接：2311.04934 引用位置：§1、第 3 项、§6。

[^15]: **[15]** D. Hendrycks, C. Burns, S. Kadavath, A. Arora, S. Basart, E. Tang, D. Song, and J. Steinhardt (2021) 使用 MATH 数据集衡量数学问题求解能力。载于 Proceedings of the Neural Information Processing Systems Track on Datasets and Benchmarks 1 (NeurIPS Datasets and Benchmarks 2021)，外部链接：2103.03874 引用位置：§5.1。

[^16]: **[16]** T. Henriksen, N. G. W. Serup, M. Elsman, F. Henglein, and C. E. Oancea (2017) Futhark：具有嵌套并行和原地数组更新的纯函数式 GPU 编程。载于 Proceedings of the 38th ACM SIGPLAN Conference on Programming Language Design and Implementation (PLDI)，第 556–571 页。外部链接：[Document](https://dx.doi.org/10.1145/3062341.3062354) 引用位置：§1、§2.3、§6。

[^17]: **[17]** J. Hu, W. Huang, W. Wang, H. Wang, T. Hu, Q. Zhang, H. Feng, X. Chen, Y. Shan, and T. Xie (2025) EPIC：面向大语言模型服务的高效位置无关缓存。载于 Proceedings of the 42nd International Conference on Machine Learning (ICML)，第 24391–24402 页。外部链接：2410.15332 引用位置：§1、第 3 项、§6、§7。

[^18]: **[18]** Infini-AI-Lab (2026) vortex_torch。注：[https://github.com/Infini-AI-Lab/vortex_torch](https://github.com/Infini-AI-Lab/vortex_torch)提交 ab9ac68，third_party/sglang 中的 SGLang v0.5.9 分支 引用位置：§5.1。

[^19]: **[19]** JartX (2026) [Feature] Triton INT4 per-token-head KV cache quantization。注：[https://github.com/vllm-project/vllm/pull/40835](https://github.com/vllm-project/vllm/pull/40835)vLLM 拉取请求 #40835 引用位置：表 2。

[^20]: **[20]** J. Jia, J. Li, Z. Zhou, J. H. Heo, J. Wang, T. Dao, S. L. Song, B. Athiwaratkun, C. Xu, T. Zhang, and X. Wu (2026) SAW-INT4：面向真实世界 LLM 服务的系统感知 4-bit KV 缓存量化。外部链接：2604.19157 引用位置：§5.1、§6。

[^21]: **[21]** A. Q. Jiang, A. Sablayrolles, A. Mensch, C. Bamford, D. S. Chaplot, D. de las Casas, F. Bressand, G. Lengyel, G. Lample, L. Saulnier, L. R. Lavaud, M. Lachaux, P. Stock, T. L. Scao, T. Lavril, T. Wang, T. Lacroix, and W. E. Sayed (2023) Mistral 7B。外部链接：2310.06825 引用位置：§5.1。

[^22]: **[22]** J. Jiang, P. Yang, R. Zhang, and F. Liu (2026) 走向高效的大语言模型服务：系统感知 KV 缓存优化综述。载于 Findings of the Association for Computational Linguistics: ACL 2026，第 38450–38476 页。外部链接：[Link](https://aclanthology.org/2026.findings-acl.1916/) 引用位置：§6。

[^23]: **[23]** H. Kim, M. Kim, H. Kim, and J. Choi (2026) Tangram：解锁面向高效多轮 LLM 服务的非统一 KV 缓存压缩。外部链接：2606.06302 引用位置：§1、§2.2、§6。

[^24]: **[24]** E. Kurtić, M. Goin, and A. Marques (2026) 对 TurboQuant 的首次全面研究：准确性与性能。注：[https://vllm.ai/blog/2026-05-11-turboquant](https://vllm.ai/blog/2026-05-11-turboquant)vLLM 博客，2026 年 5 月 11 日 引用位置：§5.3。

[^25]: **[25]** W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. E. Gonzalez, H. Zhang, and I. Stoica (2023) 基于 PagedAttention 的大语言模型服务高效内存管理。载于 Proceedings of the 29th Symposium on Operating Systems Principles (SOSP)，第 611–626 页。外部链接：[Document](https://dx.doi.org/10.1145/3600006.3613165)、2309.06180 引用位置：§1、§2.1、§5.1。

[^26]: **[26]** Y. Li, Y. Huang, B. Yang, B. Venkitesh, A. Locatelli, H. Ye, T. Cai, P. Lewis, and D. Chen (2024) SnapKV：LLM 在生成之前就知道你在寻找什么。载于 Advances in Neural Information Processing Systems 37 (NeurIPS 2024)，外部链接：2404.14469 引用位置：§1、第 2 项、§2.2、§3.1、§5.1、§6。

[^27]: **[27]** H. Lightman, V. Kosaraju, Y. Burda, H. Edwards, B. Baker, T. Lee, J. Leike, J. Schulman, I. Sutskever, and K. Cobbe (2024) 让我们逐步验证。载于 The Twelfth International Conference on Learning Representations (ICLR)，外部链接：2305.20050 引用位置：§5.1。

[^28]: **[28]** Z. Liu, A. Desai, F. Liao, W. Wang, V. Xie, Z. Xu, A. Kyrillidis, and A. Shrivastava (2023) Scissorhands：利用重要性持久性假设进行测试时 LLM KV 缓存压缩。载于 Advances in Neural Information Processing Systems 36 (NeurIPS 2023)，外部链接：2305.17118 引用位置：§5.1、§6。

[^29]: **[29]** Z. Liu, J. Yuan, H. Jin, S. Zhong, Z. Xu, V. Braverman, B. Chen, and X. Hu (2024) KIVI：一种免调优的非对称 2bit KV 缓存量化。载于 Proceedings of the 41st International Conference on Machine Learning (ICML)，第 32332–32344 页。外部链接：2402.02750 引用位置：§1、第 1 项、§5.1、§6。

[^30]: **[30]** W. Mao, X. Lin, W. Huang, Y. Xie, T. Fu, B. Zhuang, S. Han, and Y. Chen (2026) TriAttention：基于三角函数的 KV 压缩实现高效长推理。载于 Proceedings of the 43rd International Conference on Machine Learning (ICML)，第 86458–86477 页。外部链接：2604.04921 引用位置：§5.1、§6。

[^31]: **[31]** W. Mao, X. Lin, W. Huang, Y. Xie, T. Fu, B. Zhuang, S. Han, and Y. Chen (2026) TriAttention：基于三角函数的 KV 压缩实现高效长推理。注：[https://github.com/WeianMao/triattention](https://github.com/WeianMao/triattention)提交 a4bc3c8 引用位置：§1。

[^32]: **[32]** MiniMax (2026) MiniMax-M2 系列：以迷你激活释放极致真实世界智能。外部链接：2605.26494 引用位置：§5.1。

[^33]: **[33]** K. Moreland, M. Larsen, and H. Childs (2015) 面向百亿亿次计算的可视化：可移植性能至关重要。Supercomputing Frontiers and Innovations 2 (3)，第 67–75 页。外部链接：[Document](https://dx.doi.org/10.14529/jsfi150306) 引用位置：§1、§2.3。

[^34]: **[34]** October2001 (2024) Awesome-KV-Cache-Compression：KV 缓存压缩必读论文。注：[https://github.com/October2001/Awesome-KV-Cache-Compression](https://github.com/October2001/Awesome-KV-Cache-Compression) 引用位置：§2.2。

[^35]: **[35]** M. Oren, M. Hassid, N. Yarden, Y. Adi, and R. Schwartz (2024) Transformer 是多状态 RNN。载于 Proceedings of the 2024 Conference on Empirical Methods in Natural Language Processing (EMNLP)，第 18724–18741 页。外部链接：[Document](https://dx.doi.org/10.18653/v1/2024.emnlp-main.1043)、2401.06104 引用位置：§5.1、§6。

[^36]: **[36]** Qwen Team (2025) Qwen3 技术报告。外部链接：2505.09388 引用位置：§2.1、§5.1。

[^37]: **[37]** Qwen Team (2026) Qwen3.5：迈向原生多模态智能体。注：[https://qwen.ai/blog?id=qwen3.5](https://qwen.ai/blog?id=qwen3.5) 引用位置：§5.1、§7。

[^38]: **[38]** I. Rehg (2024) KV-Compress：每个注意力头具有可变压缩率的分页 KV 缓存压缩。外部链接：2410.00161 引用位置：§1、§2.2、§6。

[^39]: **[39]** Salesforce AI Research (2026) Random-Attention。注：[https://github.com/SalesforceAIResearch/Random-Attention](https://github.com/SalesforceAIResearch/Random-Attention)提交 64db968，scripts/vllm_rp_bench 中的 vLLM 移植 引用位置：§1、表 2、表 2。

[^40]: **[40]** SGLang Team (2026) SGLang 插件系统与钩子注册表。注：[https://github.com/sgl-project/sglang/blob/9ec74a53cc0a103513b7199b4ff63bf383241486/python/sglang/srt/plugins/hook_registry.py](https://github.com/sgl-project/sglang/blob/9ec74a53cc0a103513b7199b4ff63bf383241486/python/sglang/srt/plugins/hook_registry.py)SGLang 源码与文档 引用位置：§1、§4。

[^41]: **[41]** J. Tang, Y. Zhao, K. Zhu, G. Xiao, B. Kasikci, and S. Han (2024) Quest：面向高效长上下文 LLM 推理的查询感知稀疏性。载于 Proceedings of the 41st International Conference on Machine Learning (ICML)，引用位置：§5.1、§6。

[^42]: **[42]** Together AI (2026) SAW-INT4：面向真实世界 LLM 服务的系统感知 4-bit KV 缓存量化。注：[https://github.com/togethercomputer/saw-int4](https://github.com/togethercomputer/saw-int4)提交 e51bfa7，其 SGLang 分支位于提交 0fcc241 引用位置：§1、表 2。

[^43]: **[43]** A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, and I. Polosukhin (2017) Attention is all you need。载于 Advances in Neural Information Processing Systems 30 (NeurIPS 2017)，外部链接：1706.03762 引用位置：§2.1。

[^44]: **[44]** vLLM Team (2026) vLLM 插件系统。注：[https://docs.vllm.ai/en/latest/design/plugin_system/](https://docs.vllm.ai/en/latest/design/plugin_system/)vLLM 文档 引用位置：§1、§4。

[^45]: **[45]** H. Wang, J. Qiu, W. Zhao, C. Qian, L. Yang, W. Zhang, J. Han, H. Ji, S. Savarese, S. Heinecke, and H. Wang (2026) Random attention：重新思考面向高效推理的 KV 缓存驱逐。外部链接：2609.03430 引用位置：§5.1、§6。

[^46]: **[46]** S. Williams, A. Waterman, and D. Patterson (2009) Roofline：一种面向多核架构的富有洞见的可视化性能模型。Communications of the ACM 52 (4)，第 65–76 页。外部链接：[Document](https://dx.doi.org/10.1145/1498765.1498785) 引用位置：§2.1。

[^47]: **[47]** T. Wolf, L. Debut, V. Sanh, J. Chaumond, C. Delangue, A. Moi, et al. (2020) Transformers：最先进的自然语言处理。载于 Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing: System Demonstrations，第 38–45 页。引用位置：§2.2。

[^48]: **[48]** Z. Xie, Z. Xu, M. Zhao, Y. An, V. S. Mailthody, S. Mahlke, M. Garland, and C. Kozyrakis (2026) Strata：面向长上下文语言模型服务的分层上下文缓存。载于 20th USENIX Symposium on Operating Systems Design and Implementation (OSDI)，外部链接：2508.18572 引用位置：§5.1、§6。

[^49]: **[49]** J. Xu, R. Zhang, C. Guo, W. Hu, Z. Liu, F. Wu, Y. Feng, S. Sun, C. Shao, Y. Guo, J. Zhao, K. Zhang, M. Guo, and J. Leng (2024) vTensor：面向高效 LLM 服务的灵活虚拟张量管理。外部链接：2407.15309 引用位置：§3.1、§6。

[^50]: **[50]** J. Yao, H. Li, Y. Liu, S. Ray, Y. Cheng, Q. Zhang, K. Du, S. Lu, and J. Jiang (2025) CacheBlend：面向带缓存知识融合的 RAG 的快速大语言模型服务。载于 Proceedings of the Twentieth European Conference on Computer Systems (EuroSys)，第 94–109 页。外部链接：[Document](https://dx.doi.org/10.1145/3689031.3696098)、2405.16444 引用位置：§1、第 3 项、第 3 项、§5.1、§5.1、§5.1、§6、§7。

[^51]: **[51]** J. Yao (2024) CacheBlend。注：[https://github.com/YaoJiayi/CacheBlend](https://github.com/YaoJiayi/CacheBlend)提交 55ad026 引用位置：§1、表 2。

[^52]: **[52]** Z. Ye, L. Chen, R. Lai, W. Lin, Y. Zhang, S. Wang, T. Chen, B. Kasikci, V. Grover, A. Krishnamurthy, and L. Ceze (2025) FlashInfer：面向 LLM 推理服务的高效可定制注意力引擎。载于 Proceedings of Machine Learning and Systems 7 (MLSys 2025)，外部链接：2501.01005 引用位置：§3.1。

[^53]: **[53]** A. Zandieh, M. Daliri, M. Hadian, and V. Mirrokni (2026) TurboQuant：具有近最优失真率的在线向量量化。载于 International Conference on Learning Representations (ICLR 2026)，外部链接：2504.19874 引用位置：附录 A、§1、§3.1、§6。

[^54]: **[54]** C. Zhang, K. Du, S. Liu, W. Kwon, X. Mo, Y. Wang, X. Liu, K. You, Z. Li, M. Long, J. Zhai, J. Gonzalez, and I. Stoica (2025) Jenga：面向异构 LLM 服务的有效内存管理。载于 Proceedings of the ACM SIGOPS 31st Symposium on Operating Systems Principles (SOSP)，引用位置：§1、§6。

[^55]: **[55]** Y. Zhang, Y. Hu, R. Zhao, J. C.S. Lui, and H. Chen (2025) DiffKV：面向并行 KV 压缩的大语言模型差异化内存管理。载于 Proceedings of the ACM SIGOPS 31st Symposium on Operating Systems Principles (SOSP)，引用位置：§1、§2.2、§6、§6。

[^56]: **[56]** Z. Zhang, Y. Sheng, T. Zhou, T. Chen, L. Zheng, R. Cai, Z. Song, Y. Tian, C. Ré, C. Barrett, Z. Wang, and B. Chen (2023) H${}_{2}$O：面向大语言模型高效生成式推理的重击者预言机。载于 Advances in Neural Information Processing Systems 36 (NeurIPS 2023)，第 34661–34710 页。外部链接：2306.14048 引用位置：§6。

[^57]: **[57]** Z. Zhao, B. Lu, S. Lin, Y. Chen, J. Liu, Y. Zhang, Z. Miao, M. Yang, H. Shen, Q. Chen, and F. Yang (2026) 用分层内存统一稀疏注意力，实现可扩展的长上下文 LLM 服务。外部链接：2604.26837 引用位置：§1、§6。

[^58]: **[58]** L. Zheng, L. Yin, Z. Xie, C. Sun, J. Huang, C. H. Yu, S. Cao, C. Kozyrakis, I. Stoica, J. E. Gonzalez, C. Barrett, and Y. Sheng (2024) SGLang：结构化语言模型程序的高效执行。载于 Advances in Neural Information Processing Systems 37 (NeurIPS 2024)，外部链接：2312.07104 引用位置：§2.1。

[^59]: **[59]** zzz3bbb3 (2026) [Bug]：TurboQuant 的准确性和速度均差于 BF16。注：[https://github.com/vllm-project/vllm/issues/42621](https://github.com/vllm-project/vllm/issues/42621)vLLM issue #42621，已按预期关闭 引用位置：§5.3。

## 附录 A PR 研究细节

本附录给出 §2.2 中 PR 研究的定义、方法、补充结果与局限性。表 4 总结了 KV 缓存优化 PR。

**表 4**：很少有 KV 缓存优化 PR 被合并，且其中大多数改动了三个或更多核心模块。该表覆盖 2024 年 11 月至 2026 年 5 月期间在 vLLM 和 SGLang 中发起的 KV 缓存优化 PR。

| 引擎 | KV 缓存优化 PR 数 | 已合并 | $\geq$3 个核心模块 | LoC 中位数 |
| --- | --- | --- | --- | --- |
| vLLM | 23 | 4 (17%) | 12 (52%) | 1,374 |
| SGLang | 27 | 4 (15%) | 18 (67%) | 925 |
| 合计 | 50 | 8 (16%) | 30 (60%) | 1,018 |

**定义：** *KV 缓存优化 PR* 是指为服务引擎新增一种 KV 缓存优化或一种新 KV 缓存格式的 PR。我们不统计仅修复、测试、编写文档或将现有 KV 缓存优化移植到其他后端的 PR（*例如* FP8 KV 缓存，本研究之前两个引擎均已支持），也不统计*模型原生*的稀疏性或压缩，*即*模型在训练时即采用的稀疏性或压缩——这类特性引擎必须实现才能正确服务该模型。*核心模块*是服务引擎中每个请求都会经过的软件组件，例如调度器、KV 缓存管理器、注意力后端、模型运行器和 GPU 内核。PR 的*侵入性*是指它改动的去重核心模块数量，以及它增加和删除的 LoC。

**收集 KV 缓存优化 PR：** 我们在 2024 年 11 月至 2026 年 5 月期间 vLLM 和 SGLang 中发起的 42,454 个 PR 的标题与描述中，以四组共 65 个关键词和方法名进行检索，*即*三类 KV 缓存优化（低秩压缩归入量化一类）和稀疏注意力：

- *量化与压缩*："KV cache quantization"、"quantized KV"、"KV quantization"、"KV cache compression"、"KV compression"、"compress KV"、"compressed KV"、"kv-cache-dtype"（三种拼写）、"FP8 KV"、"INT8 KV"、"low-rank KV"、TurboQuant、KIVI、KVQuant、GEAR、ZipCache、Palu、SQuat、KVarN、xKV 和 Lexico。
- *token 驱逐*："token eviction"、"KV eviction"、"token dropping"、"token pruning"、"KV pruning"、"KV cache pruning"、"evict tokens"、"drop tokens"、"heavy hitter"、"attention sink"、"token merging"、"KV merging"、"dynamic memory compression"、H2O、SnapKV、PyramidKV、StreamingLLM、Scissorhands、FastGen、TOVA、Keyformer、KVzip、R-KV 和 ChunkKV。
- *稀疏注意力*："sparse attention"、"top-k attention"、"sparse KV"、"attention sparsity"、MInference 和 Quest。
- *非前缀 KV 缓存复用*："non-prefix"、"KV cache sharing"、"KV cache blending"、"KV cache transformation"、"KV cache editing"、"selective recompute"、CacheBlend、CacheGen、DroidSpeak、TurboRAG、KVLink 和 EPIC。

我们为每个引擎的每个关键词各发起一次查询，并只保留精确匹配，共得到 1,281 个 PR（vLLM 802 个，SGLang 479 个）。随后我们分两步筛选这些 PR。第一步，剔除仅匹配到 `--kv-cache-dtype` 标志的 PR（其中大多数只是在其描述中粘贴了一条基准测试命令）；剩余 712 个 PR。第二步，我们根据标题将这 712 个 PR 人工归为四组：61 个新增方法的 PR，231 个对现有 KV 缓存量化的后续工作（*即*修复、移植到新后端、测试和文档），115 个关于模型原生稀疏性或压缩的 PR，以及 305 个仅提及某个关键词的 PR。在这 61 个 PR 中，我们去掉实现稀疏注意力的 11 个，最终剩下所研究的 50 个 KV 缓存优化 PR。

**核心模块：** 若一个文件的目录路径包含固定关键词列表中的任一词（*例如* `core`、`engine`、`worker`、`scheduler`、`attention`、`kv_cache`、`mem_cache`、`distributed`、`kernel` 和 `compilation`），且其路径组件中不含排除目录，则称该文件为*核心*文件；排除目录*即*测试、文档、示例、基准测试、模型定义以及独立的子包（*例如* `sgl-router`）。*核心模块*是核心文件所在目录截断至三层的路径（*例如* `vllm/v1/core` 和 `srt/mem_cache`）。我们匹配关键词而非固定路径，以使规则在重构后仍然有效；例如，vLLM 从 V0 引擎迁移到 V1 引擎时移动了许多文件。完整关键词列表见我们的制品。

**一般队列：** *一般队列*由外部贡献者发起且改动至少一个核心模块的 PR 组成。若 PR 作者在 PR 发起时从未拥有该仓库的推送权限，我们就认为该作者是*外部*的。我们按每个 PR 发起时的情况判断，而非依据作者的当前状态，因为当前状态会透露该 PR 后来是否被合并。为确保每个 PR 的结果已经稳定，我们只纳入数据收集之前至少 60 天发起的 PR（*即* 2026 年 3 月 22 日之前），并排除仅改动测试或仅改动文档的 PR。

**度量：** 只有当一条评审或评论的作者是仓库的成员、协作者或所有者时，我们才将其计为来自*维护者*。因此，自动化评审机器人和来自其他外部贡献者的评论不计入。PR 的 LoC 为 GitHub 报告的增加行数与删除行数之和。

**对 PR 未合并原因的分类：** 为了理解侵入性 PR 为何未被合并，我们选取一般队列中满足以下条件的 233 个 PR：在两个或更多核心模块中的改动至少为 500 LoC、来自首次贡献者、且收到过维护者的评审或评论，但未被合并。我们把每个 PR 的完整对话连同固定提示词交给一个 LLM，由其给出该 PR 未合并的主要原因；第二个更强的 LLM 会对第一个 LLM 标记为模糊的 PR 重新分类。提示词见我们的制品。

**补充结果：** *反复尝试。* 50 个 KV 缓存优化 PR 中有 36 个是针对三种量化方案的反复尝试：14 个尝试增加 INT8 或 INT4 KV 缓存，11 个尝试增加 FP4 KV 缓存，11 个尝试增加 TurboQuant [^53]。即使是 TurboQuant，11 个 PR 中也只有一个被合并；该 PR 在 vLLM 的 6 个核心模块中改动了 2,966 LoC。

*侵入性 PR 的合并概率更低。* 由于 50 个 PR 太少，无法将侵入性与合并率联系起来，我们使用一般队列中的 8,651 个 PR（vLLM 5,754 个，SGLang 2,897 个）。改动一个核心模块的 PR 的合并率在 vLLM 和 SGLang 中分别为 54% 和 49%，而改动三个或更多核心模块的 PR 则降至 35% 和 28%。与此同时，*从未*收到维护者评审或评论的 PR 比例从 24% 和 31% 上升到 35% 和 40%。当改动三个或更多核心模块的 PR 同时改动至少 1,000 LoC 且来自首次贡献者时，仅 9%（vLLM）和 11%（SGLang）被合并。

*侵入性 PR 为何未被合并。* 在上述分类的 233 个 PR 中，最常见的原因是贡献者不再回应评审、变基（rebase）请求或失败的测试（vLLM 中 38%，SGLang 中 55%），其次是该 PR 被另一个做同样事情的 PR 取代（26% 和 11%）。只有 15% 和 10% 的 PR 被维护者在其设计上明确反对。

**局限性：** 我们的关键词检索可能漏掉既未命名任何方法、也未使用我们任何关键词的 KV 缓存优化 PR，而根据标题对 PR 分类可能误标部分 PR。此外，未合并的 PR 不一定是被拒绝的：它可能被另一个 PR 取代，或被其作者撤回。最后，我们只研究了两个服务引擎，且一般队列中侵入性与合并率之间的关系是相关性；我们并不声称侵入性是 PR 未被合并的唯一原因。

## 附录 B 近无损预算

表 5 列出每种 token 驱逐方法在 Qwen3-8B 上的近无损预算（§5.1）。

**表 5**：**近无损预算。** *每种 token 驱逐方法在 Qwen3-8B 上的近无损预算、其得分（四个任务上 LongBench 的平均值，或 MATH-500 准确率，单位为 %）以及相对于完整 KV 缓存得分的下降幅度。*

| 方法 | 数据集 | 预算（tok） | 得分 | 下降 (%) |
| --- | --- | --- | --- | --- |
| Full KV | LongBench | – | 50.51 | – |
| SnapKV | LongBench | 1,024 | 49.19 | 2.6 |
| TOVA | LongBench | 1,536 | 49.42 | 2.2 |
| Scissorhands | LongBench | 1,536 | 49.35 | 2.3 |
| PyramidKV | LongBench | 1,536 | 49.54 | 1.9 |
| Full KV | MATH-500 | – | 96.60 | – |
| RandAttn. | MATH-500 | 2,048 | 94.40 | 2.3 |
| TriAttention. | MATH-500 | 3072 | 94.20 | 2.5 |
| ExpectedAttn. | MATH-500 | 4,096 | 94.00 | 2.7 |
| R-KV | MATH-500 | 4,096 | 94.80 | 1.9 |

## 附录 C 放置算法

代码清单 1 给出 KVCC 编译器的放置过程（§3.2）。输入是降级后的程序，即按依赖顺序排列的基本操作列表。输出是每个操作所属的阶段。为简洁起见，该清单省略了稀疏注意力的辅助函数（表 12），这些函数被绑定到注意力计算阶段。

代码清单 1：KVCC 编译器的放置过程。

**绑定阶段的操作：** `pinned_stage` 涵盖四种情况。可复用 KV 缓存的 `match` 在预填充前运行，即在模型运行之前。所记录 Q 向量的 `read`，以及对其进行的一次 `score_reduce`，在前向传播后运行，因为一步中所有层的 Q 向量仅在其前向传播之后才存在。程序标记为编码新 token 的 `map`，在覆盖所有 token 时于写入阶段运行；当它仅覆盖一段 token 范围时，则在前向传播后运行。选择保留 token 的 `topk` 在前向传播后运行。

**条件：** 若某个操作的结果全部为视图且不重写存储的值，则 `makes_view` 为真。若一个操作产生的视图仅通过视图操作到达程序返回的 KVView，则 `reaches_returned_view` 为真；只重写存储值的操作（值变换、`forward` 或 `scatter_reduce`）永不满足该条件。若一个操作产生一个非视图且在每一步都不变化的值，则 `period_value` 为真。

```python
STAGES = [pre_prefill, write, attend, post_forward]  # in running order
COMMIT = [pre_prefill, post_forward]  # stages that commit a manifest

def place(program):
    stage = {}

    # Pass 1: stage-bound operations (the anchor points)
    for op in program:
        s = pinned_stage(op)
        if s is not None:
            stage[op] = s

    # Pass 2: as soon as the inputs are available
    for op in program:
        if op in stage:
            continue
        placed = [stage[i] for i in inputs(op) if i in stage]
        if makes_view(op):         # a view is resolved where it is read
            placed = [s for s in placed if s != write]
        if not placed:
            continue               # no input fixes a stage: pass 3
        s = latest(placed)
        if reaches_returned_view(op):
            s = first(c for c in COMMIT if c >= s)
        stage[op] = s

    # Pass 3: on demand, from the last operation to the first
    for op in reversed(program):
        if op in stage:
            continue
        used = [stage[r] for r in readers(op) if r in stage]
        if not used:
            stage[op] = post_forward
        elif earliest(used) == attend and period_value(op):
            stage[op] = post_forward    # compute once, not in each step
        else:
            stage[op] = earliest(used)

    return stage

def pinned_stage(op):
    if op is match:                    # reusable KV cache
        return pre_prefill
    if op is read or (op is score_reduce and reads_queries(op)):
        return post_forward
    if op is map and encodes_new_tokens(op):
        return write if covers_all_tokens(op) else post_forward
    if op is topk and selects_kept_tokens(op):
        return post_forward
    return None
```

## 附录 D 操作与数据类

本附录列出数据类、两类基本操作（计算操作与状态操作）、归约器以及 KVCC 的标准库（§3.1，§3.1）。每个数据类都是惰性的：KVCC 程序构建的是对计算的描述，在运行时执行 IR 程序之前不会有任何数据移动。

**数据类：** 表 6 列出了 KVCC 程序所处理的数据类。一个程序接收一个 `KVView` 并返回一个 `KVView`；其他类则承载程序在过程中读取或计算的内容。

**表 6**：**数据类。** *KVCC 程序的数据类。*

| 数据类 | 含义 |
| --- | --- |
| `KVView` | 单个请求的 KV 缓存，表示为跨越层、头、token 和通道的一个连续张量。`kv.tok` 寻址其 token 维度，`kv.k` 和 `kv.v` 寻址其键与值。该视图还报告其形状（`tokens`、`layers`、`heads`、`channels`）、其在模型中的位置（`layer_index`、`head_index`）及其存储类型（`dtype`）。 |
| `QWindow` | 最后 $W$ 个 token 的 Q 向量，来自 `kv.queries(window=W)`。只有映射或归约可以读取它。 |
| `Evidence` | 归约的结果，例如每个 token 一个分数。它记录其维度及其生命周期（一步、一个请求或整个程序）。 |
| `Selection` | 沿某一维度（token 或通道）的一组位置，例如一个范围或 `topk` 的结果。它是一种描述，而不是索引数组。 |
| `Param` | 由服务引擎提供的值，例如常量、旋转矩阵或码本。程序声明其种类、以维度名称表示的形状及其生命周期。 |
| `Scalar` | 单个请求的一个整数，以符号公式表示，例如 token 数量或每一层的预算。 |
| `Cond` | 两个 `Scalar` 值的比较。只有 `where` 可以读取它。 |
| `Share`、`Shares` | 以提示长度比例表示的大小（采用该方法参考代码的舍入规则），以及此类大小之和。 |
| `Reducer` | 已注册的归约器：一个标识、一个提升函数、一个合并函数和一个可选的收尾函数（表 10）。 |
| `Transform` | 已注册的值变换：一个编码函数、一个解码函数及其存储类型（例如 `quantize`）。 |

**计算操作：** 表 7 列出了计算操作。它们与下文的状态操作一起构成 KVCC 的基本操作。编译器只能看到基本操作：标准库中的每个辅助函数都降低为这些操作的组合。

**表 7**：**计算操作。** *KVCC 的八个计算操作。*

| 类别 | 操作 | 含义 |
| --- | --- | --- |
| 映射 | `map` | 将一个函数应用于每个元素，或应用于多个输入中每个对齐的元素组。 |
| 归约 | `reduce` | 用归约器沿指定维度合并元素。带窗口时，沿该维度池化并保留该维度。带组大小时，每组给出一个结果。 |
|  | `scatter_reduce` | 将源视图的元素折叠到目标元素中所选定的位置上。模式说明源元素如何与目标元素合并（替换，或加权合并）。 |
| 索引 | `gather` | 保留沿某一维度（token 或通道）所选位置上的元素。 |
|  | `cat` | 沿 token 维度拼接视图。位置必须保持递增。 |
|  | `topk` | 返回沿一个或多个维度最大的 $k$ 个元素的位置，并可选择在定义域过小时使用回退。 |
| 独立 | `score_reduce` | 对每个（查询，键）对或（键，键）对应用对函数，并用归约器合并结果。默认对函数给出注意力分数。 |
|  | `forward` | 通过服务引擎的模型前向传播重新计算所选 token。 |

**状态操作：** 表 8 列出了状态操作。KVCC 程序不调用它们。编译器从程序中推断这些操作（§3.2），而这些操作由引擎集成针对每种服务引擎实现一次（表 9）。

**表 8**：**状态操作。** *编译器添加到 KVCC 程序中的状态操作，每种引擎状态对应一到两个。*

| 引擎状态 | 操作 | 含义 |
| --- | --- | --- |
| KV 缓存 | `load` | 将所选 token 的已存储键和值作为张量读取。 |
|  | `store` | 将键和值写入 KV 缓存，例如写入量化后的值。 |
| 清单（manifest） | `read_manifest` | 读取请求的当前清单：活动 token、它们的位置，以及每一层和每个头的存储布局。它是每次运行中的第一个操作。 |
|  | `commit_manifest` | 发布程序所决定的新清单，例如保留下来的 token。随后引擎更新其块表并释放被驱逐 token 的块。 |
| Q 向量 | `record` | 在模型前向传播期间保留最后 $W$ 个 token 的 Q 向量。 |
|  | `read` | 读取保留的 Q 向量以供映射或归约使用。 |
| 已存储的 KV 缓存 | `match` | 以 `KVView` 的形式给出按顺序覆盖请求中 token 的已存储 KV 跨度。 |

**状态操作与扩展接口：** 表 9 针对每个状态操作列出了在每种服务引擎中持有其数据的模块，以及该模块中可承载该操作的扩展接口。持有某种状态的模块在两种服务引擎之间有所不同，但在每种服务引擎中，一个模块（因此也就一个扩展接口）对每个状态操作而言就足够了。为方便起见，我们的原型在少数地方会访问第二个接口，*例如，* 在 vLLM 上 `load` 从注意力后端获取块表，尽管 KV 连接器已经接收了每个请求的块 ID。

**表 9**：**状态操作与扩展接口。** *在 vLLM 和 SGLang 中，持有每个状态操作之数据的模块，以及该模块中可承载该操作的扩展接口。在 SGLang 上，模型 worker 通过其 model runner 访问 KV 池和每个请求的 token 表。 <sup>*†*</sup>`read` 读取的是由 KVCC 拥有、由 `record` 填充的缓冲区，因此它不需要服务引擎的任何数据。*

|  | vLLM |  | SGLang |  |
| --- | --- | --- | --- | --- |
| 操作 | 模块 | 扩展接口 | 模块 | 扩展接口 |
| `load` | KV 缓存 | KV 连接器 | 模型 worker | 钩子注册表 |
| `store` | KV 缓存 | KV 连接器 | KV 池 | 平台插件的 KV 池类 |
| `read_manifest` | 调度器 | KV 连接器 | 模型 worker | 钩子注册表 |
| `commit_manifest` | KV 缓存管理器 | KV 连接器 | 前缀缓存 | 前缀缓存注册表 |
| `record` | 注意力后端 | 注意力后端注册表 | 注意力后端 | 注意力后端注册表 |
| `read` | —<sup>*†*</sup> | KV 连接器 | —<sup>*†*</sup> | 钩子注册表 |
| `match` | 调度器 | KV 连接器 | 前缀缓存 | 前缀缓存注册表 |

**归约器：** 表 10 列出了 `reduce` 和 `score_reduce` 按名称接受的归约器。每个归约器都是一个交换幺半群（commutative monoid），KVCC 在注册时对其进行检查，因此运行时可以以任意顺序归约分块并合并部分结果。

**表 10**：**归约器。** *内置归约器。用户通过 `ops.reducer` 注册新的归约器。*

| 归约器 | 结果 |
| --- | --- |
| `sum`、`mean`、`max`、`min` | 元素之和、均值、最大值与最小值。 |
| `count` | 通过谓词的元素数量（默认是非零元素）。 |
| `absmax`、`abs_sum` | 最大幅值与幅值之和。 |
| `l2`、`rms` | 欧几里得范数与均方根。 |
| `range` | 最大 $-$ 最小之差。 |
| `logsumexp` | 指数之和的对数。 |
| `first`、`last` | 元素通过谓词的最小与最大索引及其值。 |
| `gaussian_log_mean` | 当 $x$ 服从高斯分布时，由元素的均值和方差得到 $e^{x}$ 的均值的对数。 |

**标准库：** 表 11 列出了标准库中的辅助函数。每个辅助函数都是第三列中基本操作的组合，并通过与用户相同的公共注册表进行注册。

**表 11**：**标准库。** *标准库中的辅助函数，按其被调用的数据类分类，以及每个辅助函数降低到的基本操作。标记为（无）的辅助函数是符号性的，不向程序添加操作。*

| 调用对象 | 辅助函数 | 由什么构建 | 含义 |
| --- | --- | --- | --- |
| `KVView` | `tok[a:b]`、`tok.gather` | `gather` | 保留一个 token 范围，或 `Selection` 中的 token。 |
|  | `tok.map` | `map` | 根据每个 token 的坐标（层、头、位置）为其计算一个分数。 |
|  | `cat` | `cat` | 将此视图与其他视图拼接。 |
|  | `sink_window` | `gather`、`cat` | 给出前 $s$ 个 token 和后 $w$ 个 token。 |
|  | `prune_channels` | `gather` | 仅存储所选的通道。 |
|  | `cast`、`scale`、`shift` | `map` | 以另一种类型存储 K 和 V，或乘以一个系数，或减去一个偏移量。 |
|  | `quantize` | `map` | 以低比特类型存储 K 和 V，每一侧各带一个缩放因子。 |
|  | `rotate` | `map` | 用正交矩阵旋转存储的 K、V 或两者。 |
|  | `vq` | `map` | 为每个值存储一个码本索引，采用最近或随机舍入。 |
|  | `encode_as` | `map` | 以已注册的记录格式存储 K 和 V。 |
|  | `queries` | `record`、`read` | 给出最后 $W$ 个 token 的 `QWindow`。 |
|  | `reuse_cached` | `match`、`forward`、`map`、`scatter_reduce` | 由缓存的 KV 跨度构建视图，并计算未被任何跨度覆盖的 token。 |
|  | `refresh` | `forward`、`scatter_reduce` | 重新计算所选 token 并原地写回。 |
|  | `seams` | （无） | 将每个复用跨度的第一个 token 作为 `Selection` 给出。 |
|  | `probe_deviation` | `forward`、`map`、`reduce`、`scatter_reduce` | 对每个复用 token 与它在前几层中重新计算的值之间的偏差进行评分。 |
|  | `probe_mass` | `forward`、`reduce` | 根据模型重建提示时每个 token 获得的注意力对其进行评分。 |
| `kv.k`、`kv.v` | `map` | `map` | 仅对键（或值）应用函数。 |
|  | `reduce` | `reduce` | 沿 token 或通道维度归约键（或值）。 |
|  | `unit` | `map` | 将每个向量除以其范数。 |
|  | `norm` | `reduce` | 给出每个通道在 token 上的范数。 |
|  | `amax` | `reduce` | 将最大幅值作为 `Param` 给出，例如作为量化缩放因子。 |
|  | `statistic` | `reduce` | 为每个 token 或每个 token 组给出一个统计量，运行时将其存储在记录旁边。 |
|  | `score_reduce` | `score_reduce` | 将一个视图的这一侧与另一个视图的一侧进行评分。 |
|  | `pairwise_cos` | `map`、`score_reduce` | 对每对 token 的余弦相似度进行归约。 |
| `QWindow` | `attn_mass` | `score_reduce`、`reduce`、`map` | 给出每个已存储 token 从窗口的 Q 向量获得的注意力，可选平滑与衰减。 |
|  | `score_reduce` | `score_reduce` | 用自定义对函数对 Q 向量与视图的一侧进行评分。 |
|  | `map` | `map` | 对 Q 向量应用函数。 |
|  | `norm` | `reduce` | 给出每个 Q 向量通道在窗口上的范数。 |
|  | `ahead` | `map` | 将每个 Q 向量移动到后续位置的平均值。 |
| `Evidence` | `topk` | `topk` | 选择一个定义域中最好的 $k$ 个 token。 |
|  | `topk_frac` | `map`、`topk` | 选择最好的一部分元素。 |
|  | `reduce` | `reduce` | 沿一个维度归约。 |
|  | `smooth` | `reduce` | 用滑动窗口沿 token 维度池化。 |
|  | `softmax`、`zscore` | `reduce`、`map` | 沿一个维度归一化。 |
|  | `log`、`blend`、`+ - * /` | `map` | 对一个或两个 `Evidence` 值或标量进行逐点算术运算。 |
| `Param` | `freeze` | （无） | 为每个请求计算一次该值，然后复用。 |
|  | `ahead` | `map` | 将校准的 Q 向量移到请求的后续位置。 |
| `Selection` | `sel.window` | （无） | 在每个起始位置之后构建一个固定宽度的窗口。 |
| `Scalar` | `+ - * //`、比较 | （无） | 符号整数算术。比较给出一个 `Cond`。 |
|  | `smin`、`smax`、`cdiv`、`where` | （无） | 最小值、最大值、向上取整除法，以及由 `Cond` 在两个值之间选择。 |
|  | `table_value` | （无） | 读取常量表，例如每一层和每个头一个值。 |
| 函数体 | `dot`、`norm`、`cos`、`unit`、`pair_norm` | （无） | 供 `map` 或 `score_reduce` 所接受函数使用的逐点辅助函数。 |

**稀疏注意力的辅助函数：** 稀疏注意力不修改 KV 缓存：它只限制每一步注意力所读取的 token。表 12 列出了用于稀疏注意力的辅助函数，Quest 程序使用了它们（附录 E）。这些辅助函数与其他辅助函数一样由相同的计算操作构建。它们有两点不同：它们读取当前步骤的 Q 向量，因此绑定到注意力计算阶段；并且被选中的视图不会提交到清单，因此已存储的 KV 缓存不会改变。与 `forward` 和 `score_reduce` 类似，我们的原型并未把 `against` 和 `attend_select` 拆分为这些操作：它仍将每个都保留为一个注意力计算阶段操作，并各自拥有自己的内核。

**表 12**：**稀疏注意力的辅助函数。** *用于稀疏注意力的辅助函数，按其被调用的数据类分类，以及每个辅助函数由哪些计算操作构建。*

| 调用对象 | 辅助函数 | 由什么构建 | 含义 |
| --- | --- | --- | --- |
| `kv.k` | `extrema` | `reduce` | 对每个 token 组给出每个键通道在组内的最小值与最大值。 |
| `QWindow` | `against` | `score_reduce`、`reduce`、`topk` | 根据每组的统计量对每个 token 组与当前步骤的 Q 向量进行评分，并选择得分最高的组。 |
| `KVView` | `attend_select` | `gather` | 使注意力只读取 `Selection` 中的 token，外加一个它始终读取的可选 `Selection`。 |
| `Selection` | `sel.arange`、`sel.cat` | （无） | 构建一个位置范围，并拼接选择。 |

**注册表：** 注册表有四个入口点。`ops.define` 将一个新操作注册为基本操作的组合。`ops.transform` 从编码函数和解码函数注册一个值变换。`ops.reducer` 注册一个归约器。`ops.param_builder` 注册服务引擎如何构建给定种类的 `Param`。`kv_method` 注册一个 KVCC 程序及其常量（附录 E）。

## 附录 E 方法程序

本附录列出评估（§5）中每种方法的 KVCC 程序。每种方法都是一个函数，`kv_method` 会用评估所采用的常量对其进行注册：`update_period` 是程序两次运行之间的解码步数，其他关键字参数则是该方法的常量。每个代码清单都会降低为与评估运行的代码相同的方法。我们省略了 import 行。

### E.1 长上下文 token 驱逐

**SnapKV：** 评估在提示词之后以及每 128 个解码步后运行 SnapKV 的程序（与 R-KV 作者的 SnapKV 基线做法一致），而非仅在提示词之后运行一次。

```python
@kv_method("snapkv", update_period=128, budget=1024, obs=32)
def snapkv(kv: KVView, *, budget: int, obs: int) -> KVView:
    tail: Scalar = smax(0, kv.tokens - obs)
    A: Evidence = kv.queries(window=obs).attn_mass(
        kv.tok[:tail], combine="sum", per="head", smooth=("max", 7)
    )
    keep: Selection = A.topk(
        smax(0, budget - obs),
        domain=kv.tok[:tail],
        fallback=sink_window(4, budget),
    )
    return kv.tok.gather(keep).cat(kv.tok[tail:])
```


**TOVA：**

```python
@kv_method("tova", budget=1536)
def tova(kv: KVView, *, budget: int) -> KVView:
    mass: Evidence = kv.queries(window=1).attn_mass(
        kv, combine="sum", per="token"
    )
    recent: KVView = kv.tok[smax(0, kv.tokens - budget) :]
    keep: Selection = mass.topk(budget, domain=kv.tok[:], fallback=recent)
    return kv.tok.gather(keep)
```


**Scissorhands：**

```python
@kv_method("scissorhands", budget=1536, drop=128, recent=256)
def scissorhands(kv: KVView, *, budget: int, drop: int, recent: int) -> KVView:
    n: Scalar = kv.tokens
    rs: Scalar = smax(0, n - recent)
    A: Evidence = kv.queries(window=32).attn_mass(
        kv,
        score_mod=lambda s, j, i, p, t: p * t >= 1,
        combine="count",
        per="head",
    )
    older: Scalar = where(n > budget, smax(0, budget - drop - recent), rs)
    keep: Selection = A.topk(
        older, domain=kv.tok[:rs], fallback=sink_window(4, budget)
    )
    return kv.tok.gather(keep).cat(kv.tok[rs:])
```


**PyramidKV：** 与 SnapKV 相同，评估在提示词之后以及每 128 个解码步后运行 PyramidKV 的程序。

```python
@kv_method("pyramidkv", update_period=128, budget=1536, beta=20, obs=32)
def pyramidkv(kv: KVView, *, budget: int, beta: int, obs: int) -> KVView:
    obs_start: Scalar = smax(0, kv.tokens - obs)
    low: int = (budget - obs) // beta
    high: int = 2 * (budget - obs) - low
    step: Scalar = (high - low) // smax(1, kv.layers - 1)
    k: Scalar = high - kv.layer_index * step
    mass: Evidence = kv.queries(window=obs).attn_mass(
        kv.tok[:obs_start], combine="sum", per="head", smooth=("max", 7)
    )
    keep: Selection = mass.topk(
        k, domain=kv.tok[:obs_start], fallback=sink_window(4, budget)
    )
    return kv.tok.gather(keep).cat(kv.tok[obs_start:])
```


### E.2 面向长推理的 token 驱逐

**TriAttention：** 这两张表保存模型查询（query）的统计量，由离线校准计算得到。

```python
@kv_method("triattention", update_period=128, budget=3072, recent=128)
def triattention(kv: KVView, *, budget: int, recent: int) -> KVView:
    tail: Scalar = smax(0, kv.tokens - recent)
    axes: tuple[str, ...] = ("layer", "head", "query_head", "channel")
    mean_q: Param = Param("table", "triattention_mean", shape=axes)
    spread: Param = Param("table", "triattention_spread", shape=axes)
    score: Evidence = kv.k.map(
        lambda k, m, c: dot(k, m) + dot(pair_norm(k), c),
        mean_q.ahead(tuple(2**i for i in range(17))),
        spread,
    )
    z: Evidence = score.zscore(axis="token").reduce("max", over="query_head")
    keep: Selection = z.topk(smax(0, budget - recent), domain=kv.tok[:tail])
    return kv.tok.gather(keep).cat(kv.tok[tail:])
```


**Random Attention：**

```python
@kv_method(
    "random_attention", update_period=64, budget=2048, recent=64, seed=0
)
def random_attention(
    kv: KVView, *, budget: int, recent: int, seed: int
) -> KVView:
    n: Scalar = kv.tokens
    chosen: int = budget - recent
    tail: Scalar = smax(0, n - recent)
    score: Evidence = kv.tok.map(
        lambda layer, head, pos, at, prompt: torch.where(
            pos < torch.clamp(prompt, max=chosen - 1),
            2.0,
            pointwise.uniform(seed, layer, head, pos, at),
        )
    )
    k: Scalar = where(n > budget, chosen, tail)
    keep: Selection = score.topk(k, domain=kv.tok[:tail])
    return kv.tok.gather(keep).cat(kv.tok[tail:])
```


**Expected Attention：**

```python
@kv_method(
    "expected_attention",
    update_period=512,
    budget=4096,
    window=128,
    ahead=512,
    sinks=4,
    eps=0.02,
)
def expected_attention(
    kv: KVView, *, budget: int, window: int, ahead: int, sinks: int, eps: float
) -> KVView:
    cand: KVView = kv.tok[sinks:]
    q: QWindow = kv.queries(window=window).ahead(ahead)
    s: Evidence = q.score_reduce(
        kv.k, combine="gaussian_log_mean", over="probe"
    )
    off: Evidence = kv.tok.map(
        lambda pos: torch.where(pos < sinks, -torch.inf, 0.0)
    )
    a: Evidence = (
        s.blend(off, weights=(1, 1)).softmax(axis="token") + eps
    ).log()
    vn: Evidence = kv.v.reduce("l2", over="channel").log()
    keep: Selection = a.blend(vn, weights=(1, 1)).topk(
        smax(0, budget - sinks),
        domain=cand,
        fallback=sink_window(sinks, budget),
    )
    return kv.tok[:sinks].cat(kv.tok.gather(keep))
```


**R-KV：**

```python
@kv_method(
    "rkv",
    update_period=128,
    budget=4096,
    obs=8,
    lam=0.1,
    threshold=0.5,
    kernel=7,
)
def rkv(
    kv: KVView,
    *,
    budget: int,
    obs: int,
    lam: float,
    threshold: float,
    kernel: int,
) -> KVView:
    tail: Scalar = smax(0, kv.tokens - obs)
    cand: KVView = kv.tok[:tail]
    q: QWindow = kv.queries(window=obs)
    lse: Evidence = q.score_reduce(
        cand.k, group="max", combine="logsumexp", over="key"
    )
    imp: Evidence = q.score_reduce(
        cand.k,
        group="max",
        combine="mean",
        f=lambda s, j, i, lse: torch.exp(s - lse),
        extras={"lse": (lse, "probe")},
    ).smooth("max", kernel)
    u: KVView = kv.k.unit(eps=1e-8)
    near: Evidence = u.k.score_reduce(
        u.k,
        scale=1,
        exclude_self=True,
        over="key",
        combine=last(lambda s: s > threshold, out="index", none=0),
    )
    similar: Evidence = u.k.score_reduce(
        u.k, scale=1, exclude_self=True, combine="sum", exclude=near
    )
    red: Evidence = (similar / kv.tokens).softmax(axis="token")
    older: Scalar = where(kv.tokens > budget, smax(0, budget - obs), tail)
    keep: Selection = imp.blend(red, weights=(lam, -(1 - lam))).topk(
        older, domain=cand, fallback=sink_window(4, budget)
    )
    return kv.tok.gather(keep).cat(kv.tok[tail:])
```


### E.3 量化

**QuaRot：**

```python
@kv_method("quarot_kv4")
def quarot_kv4(kv: KVView) -> KVView:
    R: Param = Param(
        "rotation",
        {"family": "hadamard", "signs": False},
        shape=("channel", "channel"),
    )
    r: KVView = kv.rotate(R)
    lk: Param = r.k.statistic(
        "min", per="head_token", range_max=1 / 0.95, store=torch.float16
    )
    lv: Param = r.v.statistic(
        "min", per="head_token", range_max=1 / 0.95, store=torch.float16
    )
    sk: Param = r.k.statistic(
        "range", per="head_token", range_max=15 / 0.95, store=torch.float16
    )
    sv: Param = r.v.statistic(
        "range", per="head_token", range_max=15 / 0.95, store=torch.float16
    )
    return r.shift(k=lk, v=lv).quantize(
        "uint4", k_scale=sk, v_scale=sv, at="write"
    )
```


**KIVI：**

```python
@kv_method("kivi_uint4", R=128, G=32)
def kivi_uint4(kv: KVView, *, R: int, G: int) -> KVView:
    end: Scalar = R * (kv.tokens // R)
    aged: KVView = kv.tok[:end]
    lk: Param = aged.k.statistic(
        "min", per="head_channel", tokens=G, store=torch.float16
    )
    sk: Param = aged.k.statistic(
        "range",
        per="head_channel",
        tokens=G,
        range_max=15.0,
        store=torch.float16,
    )
    lv: Param = aged.v.statistic(
        "min", per="head_token", channels=G, store=torch.float16
    )
    sv: Param = aged.v.statistic(
        "range",
        per="head_token",
        channels=G,
        range_max=15.0,
        store=torch.float16,
    )
    encoded: KVView = aged.shift(k=lk, v=lv).quantize(
        "uint4", k_scale=sk, v_scale=sv, at="write"
    )
    return encoded.cat(kv.tok[end:])
```


**TurboQuant：**

```python
@kv_method("turboquant", k_bits=4, v_bits=4, seed=1234)
def turboquant(kv: KVView, *, k_bits: int, v_bits: int, seed: int) -> KVView:
    R: Param = Param(
        "rotation",
        {"family": "hadamard", "seed": seed},
        shape=("channel", "channel"),
    )
    r: KVView = kv.rotate(R)
    nk: Param = r.k.statistic("rms", per="head_token", store=torch.float16)
    nv: Param = r.v.statistic("rms", per="head_token", store=torch.float16)
    return r.quantize(torch.bfloat16, k_scale=nk, v_scale=nv).vq(
        k_codebook=Param("codebook", k_bits, shape=("level",)),
        k_rounding="nearest",
        v_codebook=Param("codebook", v_bits, shape=("level",)),
        v_rounding="nearest",
        at="write",
    )
```


**SAW-INT4：** SAW-INT4 对键和值都进行旋转。

```python
@kv_method("saw_int4_kv")
def saw_int4_kv(kv: KVView) -> KVView:
    R: Param = Param(
        "rotation",
        {"family": "hadamard", "signs": False},
        shape=("channel", "channel"),
    )
    r: KVView = kv.rotate(R)
    lk: Param = r.k.statistic("min", per="head_token", store=torch.float32)
    lv: Param = r.v.statistic("min", per="head_token", store=torch.float32)
    sk: Param = r.k.statistic(
        "range", per="head_token", range_max=15.0, store=torch.float32
    )
    sv: Param = r.v.statistic(
        "range", per="head_token", range_max=15.0, store=torch.float32
    )
    return r.shift(k=lk, v=lv).quantize(
        "uint4", k_scale=sk, v_scale=sv, at="write"
    )
```


### E.4 非前缀复用

**CacheBlend：** 偏差与重算 token 数量均沿用 CacheBlend 作者的代码。

```python
@kv_method("cacheblend", recompute_kernel={"vllm": "flex"}, frac=16)
def cacheblend(kv: KVView, *, frac: int) -> KVView:
    base: KVView = kv.reuse_cached(sources=("prefix", "segments"))
    D: Evidence = base.probe_deviation(
        metric=lambda old, new: dot(new.v - old.v, new.v - old.v),
        layers=1,
        per="token",
        write_back=True,
    )
    hot: Selection = D.topk((base.tokens - 1) * frac // 100, domain=base)
    return base.refresh(hot)
```


### E.5 稀疏注意力

**Quest：** 该程序沿用 Vortex 对 Quest 的实现形式：每个 KV 头对应一个 token 组的排序列表，且第一组与最后两组始终会被读取。

```python
@kv_method(
    "quest",
    selector_kernel={"score": "tensor_core", "select": "top16"},
    top=61,
    sinks=16,
    local=16,
    block=16,
)
def quest(
    kv: KVView, *, top: int, sinks: int, local: int, block: int
) -> KVView:
    n: Scalar = kv.tokens
    head: Scalar = smin(sinks, n)
    tail: Scalar = smax(block * ((n - 1 - local) // block), head)
    choice: Selection = kv.queries(window=1).against(
        kv.k.extrema(group_size=block),
        score="quest_minmax",
        top=top,
        per="head",
        reduce="max",
    )
    return kv.attend_select(
        choice, always=sel.cat(sel.arange(0, head), sel.arange(tail, n))
    )
```



## 源文脚注

[^fn1]: 我们排除不修改 KV 缓存的模型架构与稀疏注意力方法，并在两个引擎的 PR 中分别检索其余每种方法的名称和 arXiv ID，并人工核对匹配结果。


