---
sourceTitle: "Up to 3.2x Faster Inference with LFM2.5-DSpark"
sourceUrl: "https://huggingface.co/blog/LiquidAI/lfm25-dspark"
requestedUrl: "https://huggingface.co/blog/LiquidAI/lfm25-dspark"
sourceAuthor: "Team Article"
author: "Liquid AI 团队"
coverImage: "imgs/liquid-ai-lfm25-dspark/img-003-ZMoThfdqzAz8cbxweVQfO.gif"
sourcePublishedAt: "2026-08-20T00:00:00+00:00"
publishedAt: "2026-08-20"
sourceSummary: "A Blog post by Liquid AI on Hugging Face"
summary: "Liquid AI 在 Hugging Face 上发布的技术博客，介绍 LFM2.5 系列模型的 DSpark 推测解码优化版本，实现高达 3.2 倍的推理加速"
adapter: "generic"
capturedAt: "2026-08-24T12:07:39.180Z"
conversionMethod: "defuddle"
kind: "generic/article"
pipelineRunId: "20260824-lfm25-dspark"
pipelineSource: "translate/20260824-lfm25-dspark/works-ready/liquid-ai-lfm25-dspark-translation.md"
sourceFigureCount: 3
---

# 通过 LFM2.5-DSpark 实现高达 3.2 倍的推理加速

今天，我们发布了 LFM2.5 系列三个模型的 **DSpark 草稿模型检查点**：LFM2.5-1.2B-Instruct、LFM2.5-2.6B 和 LFM2.5-8B-A1B。这些检查点引入了推测解码路径，以最小的内存增长换取大幅的解码加速，同时不改变输出质量：

- **更快的推理**：GPU 上吞吐量提升高达 3.18 倍，边缘设备上高达 2.87 倍
- **助力边缘设备智能体推理**：LFM2.5-2.6B 的函数调用延迟平均降低 57%
- **首日支持 llama.cpp 和 SGLang**：LFM 兼容的 DSpark 集成已在上游开源

## DSpark 的工作原理

LLM 推理的解码阶段传统上是内存带宽受限的。大部分延迟来自将权重从 DRAM 流式传输到 SRAM，而非密集计算。推测解码使用轻量级草稿模型生成候选令牌（token），然后让目标模型在单次前向传播中验证所有候选令牌，从而在验证的所有令牌之间共享加载权重的开销。

多年来，业界提出了多种推测方法，其中最突出的包括 [EAGLE-3](https://huggingface.co/papers/2503.01840)、[DFlash](https://huggingface.co/papers/2602.06036)，以及最新的 [DSpark](https://huggingface.co/papers/2607.05147)。DSpark 结合了三个组件：

- **DFlash 风格的并行骨干网络**：以目标模型的上下文特征为条件，通过单次前向传播为所有草稿令牌生成隐藏状态
- **轻量级序列化头部**：建模为相邻令牌之间的马尔可夫链，添加令牌间依赖关系，提高后续位置的接受率
- **置信度调度验证器**：预测每个令牌的存活概率，当验证成本超过收益时剪枝低置信度后缀

![DSpark](imgs/liquid-ai-lfm25-dspark/img-001-QSig7XupRwDH70cDopwv2.png)

## 训练与架构

我们遵循 DSpark 配方，使用了更大、更多样化的数据混合，涵盖监督微调（SFT）、聊天、代码和函数调用数据。基于我们的消融实验，首个版本的草稿模型是简化的纯注意力机制草稿模型，具有 5 层和块大小为 9。对于每个草稿模型，我们在整个数据集上运行了 15 个训练轮次，并选择接受率最高而非损失最低的轮次。

草稿模型相对较小，每个约 300M 参数。

| 组件 | LFM2.5-1.2B-Instruct | LFM2.5-8B-A1B | LFM2.5-2.6B |
| --- | --- | --- | --- |
| 解码器堆栈（5 层） | 241.2M | 241.2M | 241.2M |
| 隐藏状态投影 | 21.0M | 21.0M | 21.0M |
| 马尔可夫头部 | 33.6M | 65.5M | 65.5M |
| 归一化 + 置信度头部 | 27.5k | 27.5k | 27.5k |
| **总计** | **295.7M** | **327.7M** | **327.7M** |

## 质量一致性

在贪婪解码下，草稿令牌只有在与目标模型的分布匹配时才会被接受。拒绝时，改用目标模型自己的令牌。因此，发出的序列从设计上**与基线贪婪解码完全相同**，基准测试准确率（pass@1 或精确匹配）保持不变。

## CPU 和 GPU 上的推理加速

我们为 LFM2.5 推出的 DSpark 草稿模型首日支持 **llama.cpp**（实现[基于官方代码库构建](https://github.com/ggml-org/llama.cpp/pull/27383)，我们使用[实验性 Metal 内核](https://github.com/ggml-org/llama.cpp/pull/27441)运行）和 **SGLang**（实现[基于 SGLang 官方 DSpark 实现构建](https://github.com/sgl-project/sglang/pull/31041)）。

我们在 M4 Max MacBook Pro 上使用 llama.cpp 和 Metal 测量边缘设备吞吐量，使用 FP16 GGUF 权重和最多 256 个输出令牌。我们在单个 H100 80 GB GPU 上使用 SGLang 以 BF16 精度测量 GPU 吞吐量。两种配置都使用 DSpark 块大小为 9，批大小为 1，温度为 0。我们在五个基准数据集上进行评估。

三个草稿模型在大规模加速器（H100）和边缘部署（M4 Max MacBook）上都带来了显著的吞吐量提升。

对于 **LFM2.5-2.6B**，MacBook 上的加速尤其显著，它使用户体验到的交互性水平远超大多数专有云模型提供的吞吐量（约 140 tok/s，取决于数据集）。

| 数据集 | 接受率（满分 10） | H100 加速比 | M4 Max 加速比 |
| --- | --- | --- | --- |
| MATH500（数学推理） | 5.42 | **3.06x** 326 → 1000 tok/s | **2.25x** 61 → 137 tok/s |
| HumanEval（代码生成） | 4.54 | **2.56x** 326 → 835 tok/s | **2.63x** 61 → 161 tok/s |
| MBPP（Python 编程） | 4.71 | **2.64x** 326 → 861 tok/s | **2.11x** 62 → 132 tok/s |
| GSM8K（小学数学） | 4.32 | **2.22x** 312 → 693 tok/s | **2.36x** 60 → 143 tok/s |
| MT-Bench（多轮对话） | 5.07 | **2.87x** 325 → 933 tok/s | **1.99x** 62 → 123 tok/s |
| 平均 | 4.81 | **2.67x** 323 → 864 tok/s | **2.27x** 61 → 139 tok/s |

在各种多工具场景中，DSpark 将 LFM2.5-2.6B 的延迟平均降低了 57%。

![bfcl_latency_mac](imgs/liquid-ai-lfm25-dspark/img-002-RTL-W6OBn97nMW7gkkT-e.png)

对于 **LFM2.5-1.2B-Instruct**，我们看到数据集接受率的方差要大得多，因此加速比根据底层文本分布的不同最多相差 52%。

| 数据集 | 接受率（满分 10） | H100 加速比 | M4 Max 加速比 |
| --- | --- | --- | --- |
| MATH500（数学推理） | 6.02 | **2.56x** 668 → 1712 tok/s | **2.62x** 140 → 366 tok/s |
| HumanEval（代码生成） | 5.31 | **2.26x** 664 → 1499 tok/s | **2.87x** 136 → 389 tok/s |
| MBPP（Python 编程） | 5.52 | **2.37x** 667 → 1578 tok/s | **2.74x** 137 → 375 tok/s |
| GSM8K（小学数学） | 4.34 | **1.67x** 624 → 1041 tok/s | **2.73x** 140 → 381 tok/s |
| MT-Bench（多轮对话） | 3.90 | **1.66x** 657 → 1091 tok/s | **1.72x** 137 → 237 tok/s |
| 平均 | 5.02 | **2.10x** 656 → 1384 tok/s | **2.54x** 138 → 350 tok/s |

对于 **LFM2.5-8B-A1B**，与两个密集模型相比，接受率有所提高，但在边缘设备上平均仅获得 18% 的改进。这一差距源于 llama.cpp Metal 后端当前的 MoE（专家混合模型）实现，以及验证 k 个令牌会激活更多专家，因此比单个解码步骤产生更多权重流量的事实。

| 数据集 | 接受率（满分 10） | H100 加速比 | M4 Max 加速比 |
| --- | --- | --- | --- |
| MATH500（数学推理） | 8.27 | **3.18x** 428 → 1362 tok/s | **1.21x** 93 → 112 tok/s |
| HumanEval（代码生成） | 7.02 | **2.58x** 426 → 1100 tok/s | **1.12x** 91 → 101 tok/s |
| MBPP（Python 编程） | 6.93 | **2.64x** 426 → 1122 tok/s | **1.09x** 89 → 97 tok/s |
| GSM8K（小学数学） | 4.02 | **1.29x** 385 → 496 tok/s | **1.44x** 90 → 129 tok/s |
| MT-Bench（多轮对话） | 8.52 | **3.02x** 426 → 1288 tok/s | **1.04x** 87 → 90 tok/s |
| 平均 | 6.95 | **2.54x** 418 → 1074 tok/s | **1.18x** 90 → 106 tok/s |

## 如何使用 LFM2.5-DSpark

使用 **SGLang** 运行 DSpark 草稿模型需要支持 LFM2 目标的 DSpark 功能的 SGLang 构建版本（[PR #31041](https://github.com/sgl-project/sglang/pull/31041)）。启动附加草稿模型的目标模型：

```shell
python -m sglang.launch_server \
  --model-path LiquidAI/LFM2.5-2.6B \
  --speculative-algorithm DSPARK \
  --speculative-draft-model-path LiquidAI/LFM2.5-2.6B-DSpark \
  --speculative-draft-attention-backend flashinfer \
  --disable-radix-cache --mem-fraction-static 0.75 --port 30000
```

然后查询 `http://localhost:30000/v1` 的 OpenAI 兼容端点。块大小从草稿模型的 `config.json` 中读取；基线是相同的命令但不带三个 `--speculative-*` 标志。

使用 **llama.cpp** 运行它们需要相应的 llama.cpp 构建版本（[PR#27383](https://github.com/ggml-org/llama.cpp/pull/27383)）。

```shell
llama-server -m LFM2.5-2.6B-F16.gguf \
  -md LFM2.5-2.6B-DSpark-F16.gguf \
  --spec-type draft-dspark --spec-draft-n-max 10 --spec-draft-n-min 0 \
  -fa on -ngl 99
```

块大小从附带的元数据中读取（n-max 会被限制到该值）。推测解码是**精确的**：目标模型验证每个提议的令牌，因此贪婪输出等同于单独使用目标模型；每个响应的 `timings` 报告 `draft_n` / `draft_n_accepted`。

## 开始使用

DSpark 草稿模型检查点在 Hugging Face 上以 Safetensors 和 GGUF 格式提供：

- **Safetensors**：[LFM2.5-2.6B-DSpark](https://huggingface.co/LiquidAI/LFM2.5-2.6B-DSpark)、[LFM2.5-1.2B-Instruct-DSpark](https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct-DSpark) 和 [LFM2.5-8B-A1B-DSpark](https://huggingface.co/LiquidAI/LFM2.5-8B-A1B-DSpark)
- **GGUF**：[LFM2.5-2.6B-DSpark-GGUF](https://huggingface.co/LiquidAI/LFM2.5-2.6B-DSpark-GGUF)、[LFM2.5-1.2B-Instruct-DSpark-GGUF](https://huggingface.co/LiquidAI/LFM2.5-1.2B-Instruct-DSpark-GGUF)、[LFM2.5-8B-A1B-DSpark-GGUF](https://huggingface.co/LiquidAI/LFM2.5-8B-A1B-DSpark-GGUF)

我们迫不及待地想看到你们的创作。

## 引用

如需引用，请使用以下参考文献或 BibTeX：

Liquid AI, "LFM2.5-DSpark: Up to 3.2x Faster Inference from H100 to MacBook", Liquid AI Blog, Aug 2026.

```
@article{liquidAI2026dspark,
  author = {Liquid AI},
  title = {LFM2.5-DSpark: Up to 3.2x Faster Inference from H100 to MacBook},
  journal = {Liquid AI Blog},
  year = {2026},
  note = {www.liquid.ai/blog/lfm2.5-dspark},
}
```
