---
sourceTitle: "Co-Designing AI Model Attention for Fast, Interactive Long-Context Inference"
sourceUrl: "https://developer.nvidia.com/blog/co-designing-ai-model-attention-for-fast-interactive-long-context-inference/"
requestedUrl: "https://developer.nvidia.com/blog/co-designing-ai-model-attention-for-fast-interactive-long-context-inference/"
author: "Tanya Lenz"
coverImage: "imgs/img-008-llm-optimize-deploy.webp"
siteName: "NVIDIA Technical Blog"
publishedAt: "2026-07-31T22:16:17+00:00"
summary: "随着智能体化和长上下文工作负载的普及，上下文长度不断增加，注意力机制在推理时间中占据越来越大的比重。"
adapter: "generic"
capturedAt: "2026-09-07T09:00:56.151Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "zh-CN"
title: "AI 模型协同设计：面向快速交互式长上下文推理的注意力机制优化"
sourceFigureCount: 7
pipelineRunId: "20260907-170019"
pipelineSource: "translate/20260907-170019/works-ready/nvidia-codesign-attention-inference-translation.md"
---

# AI 模型协同设计：面向快速交互式长上下文推理的注意力机制优化

随着智能体化（agentic）和长上下文工作负载的普及，上下文长度不断增加，注意力机制在推理时间中占据越来越大的比重（图 1）。注意力现在主导了这一成本，因此它的设计方式（而不仅是实现方式）越来越决定模型的推理性能。围绕 GPU 执行方式来塑造模型架构，正是 AI 模型协同设计的核心理念。关于模型设计选择如何在不牺牲准确性的情况下影响吞吐量和交互性，可参见前文[《AI 模型协同设计：硬件友好的 LLM 设计》](https://developer.nvidia.com/blog/ai-model-co-design-hardware-friendly-llm-design/)。

本文深入分析分组大小（每个 KV 头对应的 Query 头数量）、头维度和序列长度如何影响密集注意力（dense attention）的性能——在密集注意力中，每个 query 都关注序列长度上的所有 key 和 value。我们将这一分析与注意力在多 GPU 上的并行化方式相结合，提炼出四条实用指南：一份协同设计清单，帮助模型开发者在 NVIDIA GPU 上提升推理吞吐量和交互性。稀疏注意力（sparse attention）的内容将在后续文章中介绍。

![饼图显示注意力 prefill 占比从 4K token 的 18% 增长到 128K token 的 85%](imgs/img-003-attention-prefill-time-ai-model.webp)

**图 1**. DeepSeek-R1 在 4K、32K 和 128K 上下文长度下的 prefill 时间分解，注意力占比从 18% 上升到 85%

所有分析都基于两个来源：GEMM 形状算术的解析公式，以及使用 FP8（用于注意力计算和 KV 缓存）的 prefill 和 decode 内核的实测数据。

| **缩写** | **定义** |
| --- | --- |
| PB | Prefill 批大小（Prefill batch size） |
| DB | Decode 批大小（Decode batch size） |
| QH | Query 头数量（Number of query heads） |
| KH | KV 头数量（Number of KV heads）<br>MHA：KH = QH<br>GQA：KH = QH/G<br>MQA：KH = 1 |
| G | 分组大小 = QH/KH（每个 KV 头对应的 Query 头数量） |
| Hsz | 头维度（Head dimension，通常为 64、128 或 256） |
| ISL | 输入序列长度（Input sequence length，prefill 中的 query token 数） |
| KVSL | Decode 迭代中的平均 KV 缓存序列长度 |

**表 1**. 本文公式中使用的符号说明

## Prefill 和 Decode：两个不同的问题

Prefill（**预填充**）并行处理完整提示词，产生大型 GEMM-M（= ISL × G）矩阵乘法，属于计算受限（compute-bound）。在没有[推测解码](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/)的情况下，Decode（**解码**）每次生成一个 token，产生小型 GEMM-M（= G）矩阵乘法，因需要从高带宽内存（HBM）读取 KV 缓存而成为内存受限（memory-bound）。

推测解码会增大 GEMM-M，可以将 decode 推向计算受限。由于 prefill 和 decode 的 query 长度、KV 访问模式和瓶颈各不相同（表 2），我们将分别分析每个参数在两个阶段的影响。

|  | **Prefill** | **Decode** |
| --- | --- | --- |
| Query 长度 | 完整输入（ISL 个 token） | 1 个 token |
| KV 上下文 | 提示词（ISL 个 token） | 完整 KV 缓存（KVSL 个 token） |
| 注意力 GEMM-M | ISL × G（大） | G（小） |
| 主要瓶颈 | 计算（矩阵乘法 + softmax） | HBM 带宽（内存） |

**表 2**. Prefill 和 Decode 在 query 长度、KV 上下文、注意力 GEMM-M 和主要瓶颈上的差异

**注**：在智能体化和多轮对话应用中常见的前缀缓存（prefix caching）场景下，新一轮对话可能有较短的 ISL，但需要关注大型前缀缓存。此时，即使 ISL 短但前缀缓存长，prefill 的行为类似 decode。

## 算术强度如何决定计算受限 vs 内存受限

Roofline 模型通过计算和带宽上限来限定 GPU 性能，如[前文所述](https://developer.nvidia.com/blog/ai-model-co-design-hardware-friendly-llm-design/)。算术强度决定了哪个因素成为瓶颈（公式 1）：

**算术强度 = 总浮点运算数 (FLOPs) / 总访问字节数**

**脊点**（ridge point）标志着从内存受限到计算受限的转变。Prefill 远高于脊点，属于计算受限；而 decode 低于脊点，属于内存受限（图 2）。推测解码可以提高 decode 的算术强度，使其向脊点靠近。

![Roofline 图显示 prefill 在脊点之上，decode 在脊点之下](imgs/img-001-roofline-plot-prefill-decode.webp)

**图 2**. Roofline 模型显示 decode 在内存受限斜坡上，prefill 在计算受限平台上

## FlashAttention 内核如何在 GPU 上计算注意力

FlashAttention 无需具象化完整的注意力矩阵即可计算注意力。它将 Q、K、V 的分块从 HBM 流式传输到片上 SRAM，并将三个步骤融合为一次遍历：

- 首先，批量矩阵乘法（BMM1）计算 query 与 key 的得分
- 其次，在线 softmax 使用滚动最大值和求和对得分进行归一化
- 第三，第二次批量矩阵乘法（BMM2）对 value 进行加权

Tensor Core 执行矩阵乘法，特殊函数单元执行 softmax 指数运算。BMM 的形状驱动了后续的算术强度分析。

![FlashAttention 数据流，BMM1 和 BMM2 在 Tensor Core 上，中间融合在线 softmax](imgs/img-002-flashattention-overview.webp)

**图 3**. FlashAttention 内核：BMM1 和 BMM2 在 Tensor Core 上，融合在线 softmax 在特殊函数单元上。图片改编自《FlashAttention: Fast and Memory-Efficient Exact Attention with IO-Awareness》

## GEMM 形状

注意力性能源于其两个矩阵乘法的形状。表 3 列出了 BMM1 和 BMM2 在各阶段的（Batch, M, N, K）维度。

<table><tbody><tr><td><strong>BMM</strong></td><td><strong>阶段</strong></td><td><strong>Batch</strong></td><td><strong>M</strong></td><td><strong>N</strong></td><td><strong>K</strong></td><td><strong>含义</strong></td></tr><tr><td rowspan="2">BMM1</td><td>Prefill</td><td>PB × KH</td><td>ISL × G</td><td>ISL</td><td>Hsz</td><td rowspan="2">Q · K<sup>T</sup>：query 与 key 的得分计算</td></tr><tr><td>Decode</td><td>DB × KH</td><td>1 × G</td><td>KVSL</td><td>Hsz</td></tr><tr><td rowspan="2">BMM2</td><td>Prefill</td><td>PB × KH</td><td>ISL × G</td><td>Hsz</td><td>ISL</td><td rowspan="2">权重 · V：聚合 value</td></tr><tr><td>Decode</td><td>DB × KH</td><td>1 × G</td><td>Hsz</td><td>KVSL</td></tr></tbody></table>

**表 3**. BMM1 和 BMM2 的 GEMM（Batch, M, N, K）形状

对于 decode，GEMM-M = G，通常为 8-16，远低于 GPU 分块-M 的 64 或 128，这限制了每个分块的并行工作量。更大的 G 意味着每个 token 加载更少的 KV，并将每次加载摊销到更多 Query 头上，从而提高利用率。下一节将量化这一效应。

## 分组大小 (G)

分组大小（G）是每个 KV 头对应的 Query 头数量。MHA 的 G = 1，GQA 的 G = 4、8、16……，MQA 的 G = QH。

### G 的算术强度函数分析

在以下公式中，"Bytes"指 HBM 传输的字节数。为简化，假设每个元素 1 字节（即 FP8 KV 缓存）。

#### Prefill

随着 G 增大，1/G 项消失，算术强度趋近于 2 × ISL。在 ISL = 32K 时，将 G 从 8 提高到 16，算术强度提升不到 6%。换句话说，prefill 由 ISL 主导，而非 G。图 4 证实了这一点：G 从 1（MHA）变化到 64（MQA），prefill 运行时间变化不到 1%。从公式 2、3、4 可以推导出：

**FLOPs** = 4 × PB × QH × ISL² × Hsz（G 的常数）  
**Bytes** = 2 × PB × KH × Hsz × ISL × (G + 1)  
**算术强度** = 2 × G × ISL / (G + 1) = 2 × ISL / (1 + 1/G) → 2 × ISL（当 G → ∞）

#### Decode（GEMM-M = G）

G 翻倍，decode 算术强度翻倍。将 G 从 1 提高到 8 可获得 8 倍增益，因为减少了内存流量并提高了 GPU 计算利用率。这与 KVSL 无关：算术强度保持在 2 × G 附近，因此 decode 在所有长度下都保持内存受限，除非 G 非常大。像 [NVIDIA Nemotron 3](https://developer.nvidia.com/topics/ai/nemotron) 这样的模型采用了 2 个 KV 头的 GQA，这使得 decode 更高效。从公式 5、6、7 可以推导出：

**FLOPs** = 4 × DB × QH × KVSL × Hsz（G 的常数）  
**Bytes** = 2 × DB × KH × Hsz × (G + KVSL)  
**算术强度** = 2 × G × KVSL / (G + KVSL) ≈ 2 × G（当 KVSL ≫ G）

图 4 显示，每当 G 翻倍，decode 运行时间约降低 2 倍，因为将 KV 头减半就将每个 token 加载的数据减半。超过 G = 16 后，KVSL = 32K 曲线趋于平缓。其每步内核足够小，以至于两种成本占主导：固定的设置和后处理开销，以及 flash-decoding 归约（**将 KV 分割到多个 SM 后的结果合并步骤**）——为了在 KV 头较少时保持并行性而必需。更长的 KVSL = 128K 内核能更好地摊销这些成本，并继续遵循 2 倍趋势。

**注**：推测解码将有效 GEMM-M 提高到 (1+δ) × G，其中 δ 是草稿 token 数量。一旦足够大以填充计算分块，decode 就会向计算受限移动。

![两条折线图显示运行时间 vs G。Prefill 平坦；decode 每 G 翻倍约降低 2 倍](imgs/img-004-normalized-runtime-versus-g.webp)

**图 4**. 归一化运行时间 vs G（QH=64, Hsz=128, PB=1, DB=8；prefill ISL 和 decode KVSL 分别为 32K 和 128K）。Prefill 在 G 上平坦（计算受限）；decode 每 G 翻倍约降低 2 倍（内存受限），从 MHA（G=1）到 MQA（G=64）

**指南 1：** 为 decode 效率选择 G 并尽量提高。Prefill 运行时间在 G 上平坦，而 decode 算术强度 ≈ 2 × G，因此更高的 G 可以提高 decode 速度和 GPU 利用率。推测解码是在给定 G 下提升性能的另一个杠杆。

## 头维度 (Hsz)

与分组大小不同，头维度（Hsz）不影响算术强度。Hsz 翻倍，FLOPs（公式 2 和 5）和字节数（公式 3 和 6）都翻倍，两者比值保持不变。然而图 5 显示运行时间随 Hsz 增加，因为注意力内核执行三种类型的工作，它们与 Hsz 的扩展方式不同：

- **矩阵乘法：** 随 Hsz 增长，但以对齐步长进行。[前文](https://developer.nvidia.com/blog/ai-model-co-design-hardware-friendly-llm-design/)建议模型维度为 128 的倍数，以与 GPU 分块大小和缓存行宽度对齐。部分填充的分块与完整分块成本相同，因此 Hsz = 64 实际上也要付出 128 的代价。Hsz ≥ 512 接近张量内存（TMEM）容量限制。这使得 128 和 256 成为高效选择。
- **内存**（KV 状态）：也随 Hsz 增长。由于 GPU 以 128 字节单位移动数据，内存访问（像矩阵乘法一样）在 Hsz 为 128 的倍数时最高效。
- **Softmax** 不同：其成本与 Hsz 无关，因为它作用于注意力得分矩阵（query token × key），该矩阵没有头维度。从公式 8 和 9 可得：

**Softmax 运算量（prefill）** ≈ PB × QH × ISL²  
**Softmax 运算量（decode）** ≈ DB × QH × KVSL

这些因素之间的平衡决定了各阶段 Hsz 的成本（图 5）。

![两条折线图显示运行时间 vs Hsz。运行时间在 prefill 和 decode 中都随 Hsz 增加](imgs/img-005-normalized-runtime-versus-hsz.webp)

**图 5**. 归一化运行时间 vs Hsz（QH=64, G=32, PB=1, DB=8；prefill ISL 和 decode KVSL 分别为 32K 和 128K）。运行时间随 Hsz 增加

**Prefill 是计算受限**（矩阵乘法 + softmax）。随着 Hsz 增长，矩阵乘法 FLOPs 增长而 softmax 保持固定。如果 prefill 是纯矩阵乘法，Hsz 翻倍会使运行时间翻倍；但固定的 softmax 不随之扩展，因此运行时间的增长低于 Hsz。图 5 证实了这一点：prefill 随 Hsz 增长但慢于 Hsz 增长。更大的 Hsz 摊销了 softmax，将更多内核时间转移到矩阵乘法上，使 prefill 的 softmax 受限程度降低。

**Decode 是内存受限**（流式传输 KV 缓存）。更大的 Hsz 增加每个 token 的 KV 字节数（公式 6），因此运行时间应与 Hsz 成比例。图 5 证实了这一点，尽管略低于线性，因为设置、后处理和 flash-decoding 归约开销不随 Hsz 扩展，在较短的 KVSL = 32K 内核上权重更大。

**指南 2：** 使用 Hsz = 128 或 256。Hsz 不改变算术强度，但[必须与硬件对齐](https://developer.nvidia.com/blog/ai-model-co-design-hardware-friendly-llm-design/)。通常，Hsz = 64 仍要付出 128 宽分块的代价，而 Hsz ≥ 512 接近 TMEM 容量限制。这使得 128 和 256 成为最佳选择。

## 序列长度

序列长度（ISL / KVSL）对 prefill 和 decode 的影响不同，因为它通过不同变量进入各阶段：prefill 一起处理所有 ISL 输入 token，而每个 decode 步骤读取长度为 KVSL 的 KV 缓存。因此两者以不同速率扩展（图 6）。

### Prefill 二次扩展

Prefill 执行 ISL² 工作量（每个 token 关注每个 token），而 KV 流量仅与 ISL 成正比（公式 2、3）。因此，算术强度随 ISL 线性增长，prefill 远高于脊点，保持计算受限状态。ISL 翻倍应使运行时间大约四倍（图 6）。在短 ISL 时，扩展低于 4 倍是因为固定的设置和后处理开销占主导；一旦 ISL 足够大以摊销这些开销，二次扩展就会出现。

### Decode 线性扩展

每步读取完整 KV 缓存以生成一个 token，因此字节数随 KVSL 增长，而每步工作量保持较小（公式 5 和 6）。算术强度保持在 2 × G 附近，远低于脊点，因此 decode 在所有长度下都保持内存受限。KVSL 翻倍应使运行时间翻倍，图 6 证实了这一点。在短 KVSL 时，扩展低于 2 倍是因为设置、后处理和 flash-decoding 归约开销不随 KVSL 扩展。随着 KVSL 增长，它们的占比缩小。

![两条折线图显示运行时间 vs 序列长度；prefill 以 O(n²) 扩展；decode 以 O(n) 扩展](imgs/img-006-normalized-runtime-versus-sequence-length.webp)

**图 6**. 归一化运行时间 vs 序列长度（QH=64, G=32, Hsz=256, PB=1, DB=8）。Prefill 随 ISL 以 O(n²) 扩展；decode 随 KVSL 以 O(n) 扩展；两者在短长度时低于理想速率

**指南 3：** 尽可能减少有效 KV 状态。使用场景决定序列长度，但成本是不对称的：prefill 以 ISL² 增长，而 decode 与 KVSL 线性增长。通过 KV 缓存压缩、稀疏或滑动窗口注意力，或混合模型架构（如 Nemotron 3）来减少有效 KV 状态，其中只有部分层承载增长的全局 KV 状态。

## 张量并行跨 GPU 分割注意力头

张量并行（Tensor Parallelism, TP）跨 GPU 分割注意力头，每个 GPU 获得 QH/TP 个 Query 头和 KH/TP 个 KV 头。它分片注意力头而非 token——这意味着每个 GPU 处理部分注意力头的完整序列，而非所有头的部分序列。在表 3 中，只有包含 KH/TP 的批维度缩小；每个 GPU 的 GEMM 形状和算术强度保持不变。

TP 有一个实际限制：KV 头必须能均匀分配到各个 GPU。一旦 TP > KH，一个组的 Query 头会跨越多个 rank，每个都需要共享 KV 头的副本。这会复制 KV 状态，增加内存和带宽开销而没有收益（图 7）。因此，保持 TP ≤ KH，使每个 GPU 拥有至少一个完整的组：一个 KV 头及其 Query 头。

KV 头很少的模型（例如 Nemotron 3 只有 2 个）很快耗尽 TP，因为缓存无法在不复制的情况下分片到每个 GPU 一个 KV 头以下。此时注意力必须以不同方式扩展：注意力数据并行（Attention Data Parallelism, ADP）分片请求，而 KV 并行（KV Parallelism, KVP）跨 GPU 分片长序列 KV 缓存。FFN 则通过专家并行（Expert Parallelism, EP）单独扩展。

[TensorRT-LLM](https://github.com/NVIDIA/TensorRT-LLM) 将这些组合为 [Wide EP](https://developer.nvidia.com/blog/scaling-large-moe-models-with-wide-expert-parallelism-on-nvl72-rack-scale-systems/)（注意力的 ADP + FFN 的 EP）和 [Helix 并行](https://github.com/NVIDIA/TensorRT-LLM/blob/main/docs/source/blogs/tech_blog/blog22_Helix_Parallelism_Scaling_Multi_Million_Token_Decoding_with_KV_Cache_Sharding.md)（注意力的 KVP + FFN 的 EP）。在这两种情况下，KH 决定了高效扩展方式。

![图表显示张量并行 (TP) 如何跨 GPU 工作：(a) 无 TP，(b) TP=2，(c) TP=4，包括激活 (V, K, Q) 和生成的 token 输出如何分布。它还突出显示当 TP 设置导致重复计算或数据移动时的重复段](imgs/img-007-atention-sharding-strategies.webp)

**图 7**. 注意力分片策略：当 TP > KH 时，KV 缓存被复制，增加内存和带宽开销

**指南 4：** 让 KH 决定并行策略。保持 TP ≤ KH，使每个 GPU 拥有完整的 KV 头。KV 头很少的模型（MQA 为 1，或 GQA 为 2）很快耗尽 TP，更适合用注意力的 ADP 或 KVP + MoE FFN 的 EP（在 TensorRT-LLM 中实现为 [Wide EP](https://developer.nvidia.com/blog/scaling-large-moe-models-with-wide-expert-parallelism-on-nvl72-rack-scale-systems/) 和 [Helix 并行](https://github.com/NVIDIA/TensorRT-LLM/blob/main/docs/source/blogs/tech_blog/blog22_Helix_Parallelism_Scaling_Multi_Million_Token_Decoding_with_KV_Cache_Sharding.md)）。

## 开始 AI 模型注意力协同设计

使用以下总结的四条指南作为模型设计清单，开始 AI 模型注意力协同设计。这些选择可以在相同硬件上提高 GPU 利用率、推理速度、吞吐量和交互性。

- **指南 1：** 为 decode 选择分组大小（G）并尽量提高。Prefill 对分组大小不敏感。
- **指南 2：** 使用头维度（Hsz）= 128 或 256，以与 GPU 分块和 128 字节传输对齐，同时保持在 TMEM 预算内。更大的头维度也能在 prefill 中隐藏 softmax。
- **指南 3：** 通过 KV 缓存压缩、稀疏或滑动窗口注意力，或混合模型来减少有效 KV 状态。
- **指南 4：** 让并行策略匹配 KV 头数量（KH）。保持 TP ≤ KH，对于少数 KH 的模型，使用 [Wide EP](https://developer.nvidia.com/blog/scaling-large-moe-models-with-wide-expert-parallelism-on-nvl72-rack-scale-systems/) 和 [Helix 并行](https://github.com/NVIDIA/TensorRT-LLM/blob/main/docs/source/blogs/tech_blog/blog22_Helix_Parallelism_Scaling_Multi_Million_Token_Decoding_with_KV_Cache_Sharding.md)扩展。

### 致谢

*本文是 NVIDIA 跨团队协作的成果。我们感谢 Timmy Liu、Jatin Mitra、Tiyasa Mitra、Bhargava Gopireddy、Brian Pharris、Julien Demouth 和 Eduardo Alvarez 的帮助。*
