---
sourceTitle: "Co-Designing AI Models Using Speculative Decoding for Faster LLM Inference"
sourceUrl: "https://developer.nvidia.com/blog/co-designing-ai-models-using-speculative-decoding-for-faster-llm-inference/"
sourceAuthor: "Tanya Lenz"
sourceSiteName: "NVIDIA Technical Blog"
sourcePublishedAt: "2026-09-02T16:04:19+00:00"
sourceCoverImage: "imgs/nvidia-speculative-decoding-codesign/img-007-llm-optimize-deploy.webp"
sourceFigureCount: 7
language: zh-CN
translatedAt: "2026-09-07"
pipelineRunId: "batch-20260907-164130"
pipelineSource: "translate/batch-20260907-164130/works-ready/nvidia-speculative-decoding-codesign-translation.md"
---

# AI 模型协同设计：利用推测解码加速 LLM 推理

本文是 AI 模型协同设计系列的第三篇。文章探讨如何使用[推测解码](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/)在保持准确性的同时加速 LLM 推理，并提供五条指南，指导如何在帕累托前沿上选择草稿长度和草稿机制。

关于模型设计选择如何在不牺牲准确性的情况下同时影响吞吐量和交互性，请参阅[《AI 模型协同设计：硬件友好的 LLM 设计》](https://developer.nvidia.com/blog/ai-model-co-design-hardware-friendly-llm-design/)（第一篇）。关于组大小（每个 KV head 对应的查询 head 数）、head 维度和序列长度如何影响密集注意力的性能，请参阅[《协同设计 AI 模型注意力以实现快速交互式长上下文推理》](https://developer.nvidia.com/blog/co-designing-ai-model-attention-for-fast-interactive-long-context-inference/)（第二篇）。

## 什么是推测解码？

推测解码是一种通过每次迭代预测多个 token 来加速 LLM 推理自回归解码阶段的技术。小型草稿模型首先预测几个可能的下一个 token，目标模型随后通过一次前向传播并行验证这些 token。

![帕累托曲线，推测解码开启和关闭状态。向右移动增加交互性并降低批量大小。](imgs/nvidia-speculative-decoding-codesign/img-001-pareto-curves-speculative-decoding-on-off.webp)

图 1. 推测解码将 LLM 解码推向更偏计算受限的区域，使吞吐量-交互性帕累托前沿向上和向右移动。随着交互性向曲线右侧增加，批量大小减小，通用矩阵乘法（GEMM）在运行时间中的占比超过注意力

这种方法在不需要更高并发度的情况下减少了总解码迭代次数，同时增加了目标模型的计算强度。目标模型按顺序接受提议的 token，直到遇到第一个不匹配。下一个预测周期从该位置继续。因为只保留目标模型接受的 token，推测解码生成与标准解码相同的输出序列，除非故意放宽接受标准。图 2 展示了这一解码流程。

**草稿长度**（D）是每次目标迭代提议的 token 数。**接受长度**（AL）是每次目标迭代产生（即接受）的 token 数。AL 的范围是从 1 到 D+1，因为除了接受的草稿 token 之外，目标始终可以产生一个新的真实 token。

推测解码的加速可量化为：目标模型顺序生成 token 所需时间与并行验证 D 个 token 所需时间的比值，同时考虑生成草稿 token 的延迟开销：

```
加速 = AL(D, B) / (T_target(D, B) / T_target(0, B) + T_draft(D, B) / T_target(0, B))
```

其中 B 是批量大小，T_target(D, B) 是目标验证 D 个 token 的时间，T_draft(D, B) 是为批量大小 B 生成长度为 D 的草稿所需的时间。显然，要最大化加速，需要找到最优的 (D, B, 草稿机制) 三元组。

![推测解码流程，显示 prefill、草稿、验证、接受的 token 和第一个拒绝的 token。](imgs/nvidia-speculative-decoding-codesign/img-002-speculative-decoding-flow.webp)

图 2. 推测解码的草稿-验证流程。较小的草稿模型提议 token，目标模型在一次前向传播中统一验证

## 选择最优草稿长度

简化起见，如果忽略草稿模型延迟，当满足以下条件时推测提供加速：

```
AL(D, B) > T_target(D, B) / T_target(0, B)
```

验证时，计算量随 D 扩展，但内存访问保持不变。因此，目标是增加 D 直到 AL 保持恒定，通常是直到验证从内存受限转为计算受限。显然，D 的最优值取决于 B，预计在帕累托前沿上会有所变化。请牢记这一点思考图 1。

### 草稿长度与线性层性能

使用推测时，每个目标线性层 GEMM 的 GEMM-N 从 B 增长到 B×(1+D)，其中 B 是没有推测时的 GEMM-N。图 3 展示了代表性专家 GEMM（大小 6144 x 6144）在不同草稿长度下的性能表现。随着批量大小增加，每秒万亿次浮点运算（TFLOPS）相应扩展。显然，更高的草稿长度使 GEMM 能够在更低的有效批量大小下达到峰值性能。

值得注意的是，使用 D=8 时，与 D=0 相比，只需要八分之一的批量大小即可变为计算受限。随着[混合专家模型（MoE）](https://www.nvidia.com/en-us/glossary/mixture-of-experts/)变得更加稀疏，以及长上下文工作负载增加 KV 容量压力，每个专家的有效并发度降低，这使得更大的草稿长度在帕累托前沿上更具吸引力。

![GEMM 吞吐量随有效批量大小上升，随着 D 增加在更小的批量大小下达到高利用率。](imgs/nvidia-speculative-decoding-codesign/img-003-gemm-throughput-spec-decode.webp)

图 3. 归一化每秒万亿次浮点运算（相对批量大小=1）与批量大小在不同草稿长度下的关系，针对代表性专家 GEMM（GEMM-N = 6,144，GEMM-K = 6,144）

**指南 1：** 增加推测解码草稿长度以将 GEMM 推入计算受限区域，同时不增加 KV 缓存容量压力。

### 草稿长度与注意力性能

对于推理和智能体工作负载，注意力往往在吞吐量导向区域主导执行时间。解码注意力的计算强度约为 G×d_head，其中 G 是共享一个 KV head 的查询 head 数量，如[《协同设计 AI 模型注意力以实现快速交互式长上下文推理》](https://developer.nvidia.com/blog/co-designing-ai-model-attention-for-fast-interactive-long-context-inference/)中所述。

推测将其增加到 G×d_head×(1+D)，因为推测的 token 重用相同的 KV 缓存。有效的注意力 GEMM-N 是 B×(1+D)。当前 GPU 设备上，注意力内核在 GEMM-N≈128 时实现良好的硬件利用率，从而使最优草稿长度为 D ≈ 128/(B×G) - 1。

图 4 展示了在 32K 和 128K KV 序列长度下，随着 D 增加，G=8 和 G=32 的归一化注意力吞吐量变化。G=32 变体在较低的 D 值时达到吞吐量饱和。超过吞吐量饱和点后，注意力不再受 DRAM 带宽限制，其运行时间随 B×(1+D) 扩展。由于 AL 随 D 呈次线性增长，超过此点继续增加 D 可能会减慢注意力密集型工作负载。

![注意力 TFLOPS 与 D 的关系，G=8 和 G=32，G=32 更快达到高利用率。](imgs/nvidia-speculative-decoding-codesign/img-004-normalized-attention-tflops.webp)

图 4. 归一化注意力每秒万亿次浮点运算（相对 D=0）与 D 的关系，针对 G=8 和 G=32。更大的 G 在更小的草稿长度下达到高利用率

**指南 2：** 当注意力主导解码时间时，选择 D ≈ 128/(B×G) - 1 作为起点。

注意力运行时间还取决于 tile 大小（**分块大小**）。图 5 显示，随着 G×(1+D) 跨越 128 的倍数（基准注意力内核的软件 tile 大小），运行时间呈阶梯式增长。如果 G×(1+D) 落在两个 tile 边界之间，最后一个 tile 只被部分利用，但仍然花费与完整 tile 大约相同的成本。

![注意力运行时间随着 G × (1+D) 跨越 128 的倍数呈阶梯式增长。](imgs/nvidia-speculative-decoding-codesign/img-005-normalized-attention-runtime.webp)

图 5. 归一化注意力运行时间（相对 D=0）与 D 的关系，针对 G=8 和 G=32。随着 G×(1+D) 跨越 128 的倍数，运行时间呈阶梯式增长

**指南 3：** 如果选择 D ≈ 128/(B×G) - 1，优先选择使 G×(1+D) 为 128 的倍数的值，以避免 tile 利用不足。

指南 1 相对于指南 2 和 3 的权重取决于在首选工作点上前馈网络（FFN）与注意力所占运行时间的百分比。通信也会随着 D 增加而增加验证成本，尽管计算和通信重叠可以缓解开销。

### 帕累托曲线最右端的草稿长度

向帕累托曲线的最右端移动时，B 变得非常小。此时，固定的内核设置和后处理开销在计算和通信内核中都占主导地位。这些固定成本不会随验证的 token 数量显著增长，使验证开销在很大程度上不受草稿 token 数量的影响。

虽然 MoE 确实会随着草稿长度增加而激活更多专家，但模型分片策略和高效内核（如 Grouped GEMM）的组合可以使这种开销保持较低。因此，只要接受率保持较高，更大的草稿长度可以在低延迟区域提供帮助。

在非常低的延迟下，顺序内核启动的数量决定了工作负载延迟。由于内核启动随层数线性扩展，对于与目标具有相似层结构的自回归草稿模型，加速可近似为：

```
加速 ≈ (L_target + L_draft) / (L_target + AL × L_draft)
```

其中 L_target 和 L_draft 分别是目标和草稿模型中的层数。定义一个常数 draft_depth_ratio，r_d = L_draft / L_target：

```
加速 ≈ (1 + r_d) / (1 + AL × r_d)
```

以及草稿开销：

```
草稿开销 = r_d / (1 + r_d)
```

换言之，只有当 AL 的增益足够大以抵消草稿开销时，增加 D 才有帮助。

**指南 4：** 在非常低的延迟下，仅当 AL 的增益足以抵消增加的草稿成本时才增加 D。

## 选择草稿机制

选择 D 告诉你要推测多少个 token。接下来，决定如何生成这些 token 以最大化加速。

多年来已经提出了多种技术，在训练、参数和运行时成本方面有不同的权衡。外部草稿建议使用一个小型独立 LLM，而 MTP、EAGLE-3、DFlash 和 DSpark 使用辅助层结合目标模型的信息来预测 token。后缀和 n-gram 方法是无模型的，而是重用 token 流中已经出现的模式。

表 1 比较了关键草稿方法，包括它们如何生成 token、服务时内存以及草稿开销。

|  | **外部草稿模型** | **EAGLE-3** | **MTP** | **DFlash** | **DSpark** | **后缀 / n-gram** |
| --- | --- | --- | --- | --- | --- | --- |
| **草稿架构** | 小型 LLM | 解码器层 + 线性投影 | 解码器层 + 线性投影 | 解码器层 + 线性 KV 融合 | 解码器层 + 线性 KV 融合 + 轻量级马尔可夫头 | 字符串匹配，无模型 |
| **输入** | Token ID | 前一个 token 嵌入 + 目标隐藏状态 | 目标最终隐藏状态 | 融合的目标隐藏状态用作草稿 KV | 融合的目标隐藏状态用作草稿 KV | Token 流 |
| **生成方法** | 自回归前向传播 | 运行模块 D 次 | 运行模块 D 次 | 一次并行步骤生成 D 个 token | 一次并行步骤生成 D 个 token，然后轻量级顺序修正 | 一次查找 |
| **发布方式** | 单独的模型发布 | 单独的后训练头 | 基础模型检查点的一部分 | 单独的后训练头 | 单独的后训练头 | 独立于目标 |
| **训练成本** | 从头开始：1T-10T+ tokens<br>蒸馏：100B-400B<br>适配：10M-1B | 目标训练后额外 1-10B tokens | 通常在预训练期间与目标一起训练 | 目标训练后额外 1-10B tokens | 目标训练后额外 1-10B tokens | 无 |
| **激活内存成本** | 草稿权重 + 完整 KV 缓存 | 权重 + 小型 KV 缓存 | 权重 + 小型 KV 缓存 | 权重 + 从目标构建的小型 KV 缓存 | 权重 + 从目标构建的小型 KV 缓存 | 无 |
| **每 D 个 token 的推测成本** | 完整草稿模型前向传播 | 1 层，串行 | 1 层，串行 | 约 5 层，一次 | 约 5 层一次 + 轻量级马尔可夫头，串行 | O(1) 查找 |
| **最适合** | LPU 和 LPU+GPU<br>不推荐用于 GPU | 不推荐 - AL 低于 MTP | 最适合 GPU 上的大型模型 | 小型模型，批量大小 1 | 小型模型，批量大小 1 | 高重复性工作负载 |

**表 1. 常见草稿机制在输入、生成方法、训练成本、服务时内存和草稿成本方面的比较**

要量化 AL 与 D 之间的权衡，首先观察 AL 如何随 D 扩展。

图 6 展示了 SPEED-Bench 上以 Qwen 3.5 122B A10B 作为目标时，AL 如何随 D 增加而变化。SPEED-Bench 是 NVIDIA 开发的推测解码基准，目标是代表真实的生产工作负载。它涵盖编码和摘要等多个任务领域，并在不同输入序列长度下有多种拆分。我们推荐使用 SPEED-Bench 进行比较。

在 32K 拆分上，Qwen 3.5 35B A3B 在 D=8 时达到 AL 为 6，而 4B 草稿的 AL 超过 5。随着 D 增长，MTP 和 DFlash 的 AL 趋于平稳。N-gram 在此工作负载上接受率较低，更适合具有重复 token 模式的工作负载。

![线图显示几种草稿机制的 AL 与 D 的关系。外部草稿持续改进，而 MTP 和 DFlash 较早趋于平稳。](imgs/nvidia-speculative-decoding-codesign/img-006-al-versus-d-draft-mechanisms-1.webp)

图 6. 不同草稿机制在 SPEED-Bench 吞吐量 32K 拆分上的 AL 与 D 的关系，目标为 Qwen 3.5 122B A10B

更高的 AL 不等于更高的加速。还需要考虑生成草稿的成本。

如图 6 所示，在 D=8 时，所有外部草稿都达到了比其他草稿方法更高的 AL。Qwen 3.5 122B MTP 要小得多，总参数为 2.5B，活跃参数少于 150M。在 D=2 时，更大的外部草稿可能不值得增加的成本。在 D=8 时，其更高的 AL 可能使该成本物有所值，假设有高效的服务策略。

同时，DFlash 的 AL 相对较快趋于平稳。然而，DFlash 和 DSpark 都并行生成草稿 token，降低了 T_draft。作为比较，在最小延迟和 D=8 时，单层 MTP 头需要 11 步，导致 T_draft = 11×T_layer，而五层 DFlash 头在一次前向传播中生成草稿，给出 T_draft = 5×T_layer。

对于具有许多层的大型目标模型，两种开销都可以忽略不计，但随着 B 减小，草稿开销变得显著。因此，对于低延迟下的小型模型，即使 AL 较低，DFlash 或 DSpark 也可能是最优选择。

要权衡 AL 与草稿延迟，准确基准测试两者至关重要。在推测解码的背景下，这意味着使用真实提示进行基准测试，并涵盖广泛的任务领域。我们推荐使用 [SPEED-Bench](https://huggingface.co/blog/nvidia/speed-bench) 进行测量，并使用高性能推理框架（如 [NVIDIA TensorRT LLM](https://github.com/NVIDIA/TensorRT-LLM)）量化草稿开销。

除了推理性能，草稿训练范围和成本也值得考虑。虽然 MTP 必须与目标模型共同训练，但 EAGLE、DFlash 和 DSpark 可以添加到最终模型检查点。同样，外部草稿模型创建也存在一系列选项。从头开始训练和从目标蒸馏产生最高的 AL，而通过跨模型适配技术将现有模型适配到所需目标可以显著降低训练成本，但会牺牲 AL。

微调目标模型可能会改变其输出分布和隐藏表示。针对特定目标检查点训练的学习型草稿器即使在目标模型改进时也可能失去接受率。更改目标后，在代表性工作负载上重新测量。所需的适配取决于草稿机制。

MTP 是目标模型的一部分，应在微调期间继续训练，或在专门的后续阶段重新对齐。EAGLE-3、DFlash 和 DSpark 等目标附加草稿器使用目标的隐藏状态，需要通过额外训练适配到更新的检查点。

外部草稿模型不消耗目标隐藏状态，但它们仍然近似目标的输出分布，可能需要微调或蒸馏。后缀和 n-gram 方法没有学习型草稿器，因此不需要重新训练，尽管它们的有效性仍然取决于部署工作负载中出现多少重复。

**指南 5：** 选择为您的工作负载和硬件提供最佳解码加速的草稿机制，综合考虑 AL、草稿延迟以及训练和部署成本。

## 开始协同设计推测解码

使用下面总结的五条指南作为在帕累托前沿上选择 D 和草稿机制的检查清单。

1. 增加推测解码草稿长度以将 GEMM 推入计算受限区域，同时不增加 KV 缓存容量压力。
2. 当注意力主导解码时间时，选择 D ≈ 128/(B×G) - 1 作为起点。
3. 对于较大的草稿长度，优先选择使 G×(1+D) 为 128 的倍数的值，以与注意力内核 tile 大小对齐。
4. 在非常低的延迟下，使用快速草稿机制，并仅当 AL 的增益足以抵消增加的草稿成本时才增加 D。
5. 通过平衡您的工作负载和硬件的 AL 与草稿开销来选择草稿机制。在真实服务条件下对两者进行基准测试，并考虑训练和部署成本。

对于后训练草稿器，[NVIDIA/Model-Optimizer](https://github.com/NVIDIA/Model-Optimizer) 中提供了 EAGLE-3、DFlash 和 DSpark 的即用型训练示例。查看我们如何为 NVIDIA Nemotron 3.5 Lightning 做到这一点：[微调 DSpark](https://github.com/NVIDIA/Model-Optimizer/blob/main/tools/launcher/examples/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16/hf_streaming_dspark_warmstart.yaml)，然后将其量化为 [FP8](https://github.com/NVIDIA/Model-Optimizer/blob/main/tools/launcher/examples/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16/hf_dspark_ptq_fp8.yaml) 或 [NVFP4](https://github.com/NVIDIA/Model-Optimizer/blob/main/tools/launcher/examples/nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16/hf_dspark_ptq_nvfp4.yaml)。将示例作为起点，然后在您自己的模型、工作负载和硬件上验证 AL 和端到端速度。

### 致谢

*本文是 NVIDIA 跨团队的努力成果。我们感谢 Bhargava Gopireddy、Ritika Borkar、Dor Tsur、Andrii Skliar、Benjamin Chislett、Yaniv Galron、Talor Abramovich、Yoav Miron、Rabeeh Karimi Mahabadi、Roger Waleffe、Udi Karpas、Ran Zilberstein、Brian Pharris 和 Eduardo Alvarez 的帮助。*
