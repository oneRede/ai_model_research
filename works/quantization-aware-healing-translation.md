---
title: "量化感知修复：一个超越其全精度原模型的压缩4位模型"
url: "https://huggingface.co/blog/MultiverseComputingCAI/quantization-aware-healing"
author: "Team Article"
publishedAt: "2026-08-07T14:04:36"
translator: "AI Translation Pipeline"
translatedAt: "2026-08-27"
targetLanguage: "zh-CN"
pipelineRunId: "20260827-quantization-aware-healing"
pipelineSource: "translate/20260827-quantization-aware-healing/works-ready/quantization-aware-healing-translation.md"
sourceFigureCount: 3
---

# 量化感知修复：一个超越其全精度原模型的压缩4位模型

将大语言模型变小几乎总是要付出代价。当前高效部署的标准方案是：首先压缩架构，通过移除层、注意力头或神经元来减少参数量，然后将剩余权重量化至 4 位以进一步缩减内存和计算开销。这两步都能节省大量资源，但它们结合在一起会系统性地降低人们真正关心的能力：推理、数学问题求解和代码生成。因此，严肃的部署流水线在模型投入生产之前都会添加一个恢复步骤——通常称为"修复"（healing）。最近发布的开源权重模型，如 [gpt-oss](https://huggingface.co/openai/gpt-oss-120b)、NVIDIA 的 [Nemotron](https://huggingface.co/nvidia) 系列，以及我们自己的 [Hypernova 60B](https://huggingface.co/MultiverseComputingCAI/Hypernova-60B-2605)，都依赖于某种版本的"压缩-修复"方法。

我们的最新论文《[*Quantization-Aware Healing: A Practical Recipe for Recovering Compressed, 4-Bit LLMs*](https://huggingface.co/papers/2608.20953)》提出了一个该领域大多未解决的问题：一旦模型已经经历了结构压缩（不仅仅是量化），这个恢复步骤实际效果如何，以及正确的做法是什么？我们引入了量化感知修复（Quantization-Aware Healing, QAH）方法，并将其应用于一个从 120B 压缩到 60B 参数并量化至 MXFP4 的 GPT-OSS 模型，产生的模型在 9 个基准测试中的 7 个上超越了其自身的全精度（bfloat16）版本。这个 4 位模型最终比其量化源检查点更小、运行成本更低，且更加精确。这颠覆了 4 位模型与其源 16 位模型之间的常规关系。

## 为什么常规修复方法在这里不够用

大多数效率流水线遵循相同的三个步骤：压缩架构、量化压缩后的权重、然后修复损伤。方法之间的差异完全在于最后一步。

主流的修复方案是量化感知训练（Quantization-Aware Training, QAT）。它在前向传播中插入伪量化算子，并在任务损失上继续微调模型，使权重学会容忍低精度表示。在实践中，这意味着重新运行一个已经很昂贵的多阶段后训练过程——监督微调、RLHF、智能体调优——通过一个更嘈杂、更低精度的前向传播。这不仅成本高昂，而且正如我们的结果所示，如果训练在最佳点之后持续过长时间，还可能变得不稳定。

另一种替代方法，量化感知蒸馏（Quantization-Aware Distillation, QAD），避免了重新运行这段历史。它不使用任务损失，而是通过输出 logits 上的 [KL 散度](https://docs.pytorch.org/docs/2.13/generated/torch.nn.KLDivLoss.html)损失，将冻结的全精度教师模型直接蒸馏到量化的学生模型中。当唯一的变化是量化时，这种方法效果很好，因为存在一个真正的全精度版本的完全相同模型可以充当教师。但一旦模型经历了结构压缩——更少的层、注意力头或神经元，而不仅仅是更少的位数——这个假设就被打破了。不存在独立训练的较小架构的全精度版本。唯一的候选教师是恢复后的 bfloat16 检查点，而它本身就是原始模型的蒸馏近似。从它蒸馏会将量化的学生模型锚定到一个退化的目标，并将其准确性上限限制在该恢复检查点自身的天花板上。

因此，如何修复一个既经过结构压缩又经过量化的模型这个问题，直到现在，确实是悬而未决的。

## 我们的方法

QAH 通过一项关键改变消除了这个上限：它直接从原始的、压缩前的模型进行蒸馏，而不是从恢复后的模型蒸馏。教师和学生甚至不共享架构。教师是全尺寸、全精度的，学生是其一半大小且运行在 MXFP4 下。因为教师的输出分布与架构无关，尺寸或形状不匹配并不会阻止迁移。学生从不看到硬标签，只看到教师的输出分布，通过 logits 上的 KL 散度进行匹配。

这重新定义了量化阶段在做什么。在 QAH 下，它不再是修复完成后应用的有损后处理步骤。它是针对原始教师的第二轮完整蒸馏过程，这是 bfloat16 检查点从未接受过的监督。4 位学生不是在补偿量化损失的信息；它是在获取早期恢复阶段没有时间或数据迁移的信息。

损失本身还带来了一个稳定性优势。因为 KL 蒸馏将学生模型锚定到固定的教师分布，一旦学生赶上，就不再产生进一步优化的压力。相比之下，交叉熵任务损失会无限期地推动学生朝向硬标签。这个差异对准确性和训练稳定性都很重要，如下面的比较所示。

为了使 QAH 在长上下文中工作——修复语料库包含长达 32k tokens 的文档——我们重用了配套论文中关于高效蒸馏的内存高效分块 KL 散度损失。该损失一次计算序列的一个切片的 KL，从不实体化完整的词汇表×序列网格，这使得 32k-token 修复能够适应固定的 GPU 内存预算。我们在[之前的文章](https://huggingface.co/blog/MultiverseComputingCAI/efficient-knowledge-distillation)中介绍了该损失的机制。

![QAH 概览：结构压缩和量化后，能力急剧下降。QAH 从原始的压缩前模型作为冻结教师进行蒸馏，恢复性能而无需重新追溯多阶段后训练。](imgs/quantization-aware-healing/qah-overview.png)

***QAH 方法概览。** 结构压缩和量化后，模型能力急剧下降。QAH 从原始模型（一个冻结的教师模型，其 logits 经离线预计算）进行蒸馏，而非从恢复后的检查点蒸馏。来源：论文图1。*

## 结果

我们将 QAH 应用于一个 GPT-OSS 120B 模型，将其压缩至 60B 参数并在 bfloat16 中恢复，然后在 QAH 下重新量化至 MXFP4。自然的比较对象是同一个 60B 模型的 bfloat16 检查点，即这个架构现存的最佳全精度版本。QAH 模型在 9 个基准测试中的 7 个上获胜。

| 基准测试 | 120B 教师 (MXFP4) | 60B BF16 (已恢复) | 60B MXFP4 (QAH) | QAH vs BF16 |
| --- | --- | --- | --- | --- |
| AA-LCR (长上下文推理) | 50.0 | 35.3 | 42.7 | +7.4 |
| AIME 2025 (数学) | 80.0 | 70.7 | 76.3 | +5.6 |
| Aider (智能体编码) | 45.3 | 38.2 | 40.9 | +2.7 |
| τ²-bench (工具使用) | 68.4 | 59.4 | 61.7 | +2.3 |
| GPQA Diamond (科学) | 69.0 | 65.7 | 67.4 | +1.7 |
| IFBench (指令遵循) | 63.3 | 58.4 | 59.9 | +1.5 |
| LiveCodeBench (编码) | 66.0 | 65.5 | 66.5 | +1.0 |
| MMLU-Pro (知识) | 78.0 | 74.0 | 73.8 | −0.2 |
| SciCode (科学编码) | 37.5 | 35.6 | 34.2 | −1.4 |

在 QAH 落后的两个基准测试 MMLU-Pro 和 SciCode 上，差距不到 1.5 个点。在其他所有地方，4 位模型都领先于其自身的 16 位源，且最大的增益恰好落在压缩通常最损害的能力上：长上下文推理（AA-LCR 上 +7.4）和数学（AIME 2025 上 +5.6）。

与原始 120B 教师的比较同样说明问题。尽管运行在教师参数量的一半和大约四分之一的权重内存下，QAH 模型在 LiveCodeBench 上超越了全尺寸教师（66.5 vs. 66.0），在 GPQA Diamond 上相差 1.6 个点（67.4 vs. 69.0）。与教师相比最大的剩余差距是在 AA-LCR 上，这是一个极端的长上下文基准测试，在这里压缩损失的容量本质上最难恢复。

![三个检查点的基准测试性能：原始 GPT-OSS-120B 教师（MXFP4）、压缩并恢复的 60B 模型（bfloat16）以及使用 QAH 重新量化至 MXFP4 的相同 60B 模型，跨越九个基准测试。](imgs/quantization-aware-healing/benchmark-comparison.png)

***性能对比结果。** 4 位 QAH 模型在 9 个基准测试中的 7 个上达到或超越其 bfloat16 源模型，并在 LiveCodeBench 上超越全尺寸教师模型。来源：论文图2。*

### QAH 与 QAT 的直接对比

为了将损失函数的效果与其他因素隔离开来，我们还在匹配条件下直接比较了 QAH 和 QAT，将一个 GPT-OSS 9B 模型量化至 MXFP4，并跟踪训练过程中 MMLU-Pro、LiveCodeBench 和 GPQA Diamond 的平均性能。

两种方法都达到了相似的峰值，QAH 为 54.9，QAT 为 54.6，因此在最佳情况准确性上它们实际上持平。区别在于它们如何达到那里以及之后发生什么。QAH 在大约 100 步内达到峰值，比 QAT 的 700 步快约 7 倍，然后在剩余的训练中保持在该峰值的约两个点以内。QAT 在超过峰值后急剧崩溃，到第 1200 步时损失了近 19 个点。

这带来了实际的部署风险差异。QAT 检查点需要针对留出信号进行仔细的早停，以避免发布一个已经开始退化的模型，而充分训练的 QAH 检查点可以安全地提供服务，因为它根本不会漂移。这与其机制一致：针对冻结教师的 KL 蒸馏在学生模型匹配教师后不再产生进一步优化的压力，而交叉熵目标会无限期地推动硬标签，最终侵蚀模型从原始模型继承的能力。

![QAH 和 QAT 在训练过程中的平均性能，将 GPT-OSS 9B 量化至 MXFP4。QAH 早期达到峰值并在 1200 步内保持稳定；QAT 在晚得多的时候达到相当的峰值，然后崩溃。](imgs/quantization-aware-healing/training-stability.png)

***训练稳定性对比。** QAH 在约 100 步时达到 54.9 的峰值并保持稳定；QAT 在约 700 步时才达到 54.6 的峰值，随后到第 1200 步时下降近 19 个点。来源：论文图3。*

## 这在实践中改变了什么

准确性的提升与最初驱动压缩的效率需求相得益彰。在 4 位精度下，QAH 模型使用的权重内存大约是 bfloat16 学生的四分之一，在教师参数量的一半下，每个 token 的计算量大约减半，这使得它可以在更小的硬件上运行。对于以 bfloat16 而非 4 位发布的模型系列，参数和精度的组合减少将使每个 token 的计算量接近减少 8 倍。

关键结论是：压缩后的 4 位模型不必是其全精度版本的降级替代品。有了这个修复方案，它可以同时更小、服务成本更低且更精确，并且它在 QAT 方案所需训练时间的一小部分内达到该点。量化不再是为效率支付的税，而是成为教授模型的额外机会。

这项工作是 Multiverse Computing 持续研究的一部分，旨在使大型模型更小、运行成本更低，而不放弃使它们有用的能力。它与我们关于高效蒸馏的配套工作并列，后者提供了 QAH 依赖的长上下文训练机制。

想要完整的技术细节，包括修复流水线、用于长上下文修复的分块 KL 实现以及分布式训练发现？阅读[完整论文](https://huggingface.co/papers/2608.20953)，或与我们的团队联系，讨论将压缩和修复应用于您自己的模型。

---

## 更多来自该作者的内容

![](https://cdn-uploads.huggingface.co/production/uploads/668e37fd9c9aa124a3c867e8/nB5NK4bdfr7AY1IAO14Gh.png)

### [使知识蒸馏足够便宜以规模化运行](https://huggingface.co/blog/MultiverseComputingCAI/efficient-knowledge-distillation)

39

2026年8月10日

---

### 社区评论

![](https://cdn-avatars.huggingface.co/v1/production/uploads/noauth/1Yp81w2J8OBsuzrHcQoZu.jpeg)

2天前

> Making a large language model smaller almost always comes with a cost. The now-standard recipe for efficient deployment is to compress the architecture first, cutting the parameter count by removing layers, heads, or neurons, and then quantize the remaining weights down to 4 bits to shrink memory and compute further. Both steps save a lot, but together they systematically degrade the capabilities people actually care about: reasoning, mathematical problem-solving, and code generation. Because of this, serious deployment pipelines add a recovery step, usually called healing, before the model goes into production. Recent open-weight releases such as [rbtv77](https://www.rbtv77plus.app/) gpt-oss, NVIDIA's Nemotron family, and our own Hypernova 60B all rely on some version of this compress-then-heal approach.

This is a really fascinating take on model compression 🤯🔥. The idea that a 4-bit model can actually outperform the full-precision version turns the usual assumption about quantization completely upside down.... Instead of simply accepting the accuracy loss that comes with compression, QAH seems to show how targeted recovery can bring back—and even improve—important capabilities like reasoning, math, and coding. 🧠⚡

What really caught my attention is the result with the compressed GPT-OSS 120B → 60B model.... Getting a smaller MXFP4 model to beat its own bfloat16 checkpoint on 7 of 9 benchmarks is pretty impressive. 📊🚀 It makes the whole compress-then-heal pipeline feel much more practical for real-world deployment, especially when memory usage and inference costs matter.

I also like the broader implication here.... Quantization doesn't necessarily have to mean sacrificing model quality if the recovery process is designed with the quantized model in mind. 💡🔧 A smaller model that costs less to operate while still delivering stronger benchmark performance could be a huge advantage for teams trying to deploy capable LLMs efficiently.

Definitely an interesting direction for efficient AI deployment.... Turning a heavily compressed 4-bit model into something that can outperform its larger full-precision counterpart is the kind of result that makes you rethink what "compression" actually means. 👏🔥 Really curious to see how far Quantization-Aware Healing can go across other architectures and workloads.... 🚀🧠
