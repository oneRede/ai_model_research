---
sourceTitle: "How to Size GPUs for AI Inference and TCO Without Overspending"
sourceUrl: "https://developer.nvidia.com/blog/how-to-size-gpus-for-ai-inference-and-tco-without-overspending/"
sourceAuthor: "Elizabeth Goodman"
sourceCoverImage: "imgs/img-003-image4-5.webp"
sourceSiteName: "NVIDIA Technical Blog"
sourcePublishedAt: "2026-09-01T15:00:00+00:00"
sourceSummary: "The surge in AI adoption is transforming everything from chatbots to content generation. Still, a common pain point remains: How can organizations confidently…"
sourceFigureCount: 3
title: "如何为 AI 推理精准规划 GPU 容量并优化 TCO"
author: "Elizabeth Goodman"
translator: "Claude (AI)"
publishedAt: "2026-09-01T15:00:00+00:00"
summary: "NVIDIA 官方发布的 AI 推理基础设施规划框架，覆盖从用例分析到 GPU 选型的完整决策流程，结合量化、剪枝、蒸馏等模型优化技术的工程实践，附可执行代码示例。"
pipelineRunId: "20260902-nvidia-gpu-sizing"
pipelineSource: "translate/20260902-nvidia-gpu-sizing/works-ready/nvidia-gpu-sizing-inference-tco-translation.md"
adapter: "generic"
capturedAt: "2026-09-02T07:23:52.682Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "en-US"
---

# 如何为 AI 推理精准规划 GPU 容量并优化 TCO

AI 应用快速普及，聊天机器人、内容生成等领域正经历深刻变革。然而，一个普遍的痛点依然存在：企业如何为推理工作负载准确规划 GPU 资源并优化总拥有成本（TCO, Total Cost of Ownership）？延迟目标、模型选择、流量模式、预算约束等因素交织，尚未部署便已陷入决策困境。

当今的推理格局不仅仅由硬件规格或"每秒 Token 数"决定。团队面临越来越多的容量规划决策：什么样的延迟真正重要——首 Token 延迟（TTFT, Time to First Token）平均值、99 分位延迟、Token 间延迟，还是其他指标？使用场景的 Token 模式将如何驱动 GPU 显存和计算需求？本地核心容量和云端弹性扩展之间的正确平衡是什么？

本文提供了一个实用框架，用于将使用场景映射到合适的 GPU 资源配置，围绕真实工作负载行为而非猜测来规划推理 GPU 基础设施。我们将逐步介绍最重要的输入因素，包括使用场景、Token 模式、延迟目标、并发量、缓存命中率、模型选择和部署策略。开发者和基础设施团队将了解核心与弹性容量规划、精准配置的 GPU 以及量化、剪枝、蒸馏等模型优化技术如何在降低 TCO 的同时提升性能。

## 了解使用场景：容量规划与 TCO 的起点

容量规划的第一步是明确核心问题：你要解决什么问题？不同的使用场景对应完全不同的基础设施占用。从高层次看，大多数推理工作负载属于以下四类之一：

- AI 聊天机器人/Copilot
- AI Agent（深度研究和推理）
- 内容生成
- 翻译应用

| 使用场景 | 缓存输入 Token 数 | 输入 Token 数 | 输出 Token 数 | 示例场景 |
| --- | --- | --- | --- | --- |
| AI 聊天机器人/Copilot：长输入/短输出 | 1,000 – 5,000 | 2,000 – 8,000 | 200 – 800 | 有限 RAG，多轮对话 |
| AI Agent：超长上下文 | \>128,000 | 500 – 1,000 | 200 – 300 | 深度研究，扩展 RAG |
| 内容生成：短输入/长输出 | 50 – 300 | 200 – 1,000 | 1,000 – 4,000 | 邮件/故事生成，搜索 |
| 翻译应用 | 50 – 250 | 200 – 1,000 | 200 – 1,000 | 语言/代码翻译，重构 |

*表 1. 各种工作负载场景中 GPU 输入和输出 Token 数的使用场景；这些是示例数字，实际生产环境中观察到的数值可能有很大差异*

### 智能 TCO 的关键输入

在映射使用场景后，围绕以下维度构建容量规划方案：

- **模型选择（LLM）**：更大并不总是更好。考虑主流模型，如 Nemotron 3.5 Lightning、Inkling Small、Muse Glimmer，或其他符合数据和延迟要求的模型。也可以利用较小的微调模型。
- **应用规模**：评估应用的规模并预测用户基数增长。
- **DAU 和并发量**：了解日活用户（DAU, Daily Active Users）以及他们同时发出的请求数量。高并发量比原始 DAU 更能压迫 GPU 显存和延迟。
- **ISL/OSL**：预测输入和输出字符串长度（ISL/OSL, Input/Output String Length，每个提示的 Token 数），更长的字符串意味着更高的 GPU 显存和计算需求。
- **缓存命中率**：估算在请求间重复出现并可从 KV 缓存提供而无需重新计算的输入 Token 比例。更高的缓存命中率跳过这些 Token 的预填充，降低 TTFT 和每请求成本，从而可以为相同流量降低所需的 GPU 容量。
- **延迟指标**：TTFT 对响应式用户体验至关重要。同时考虑 99 分位延迟和 Token 间延迟指标。
- **每 DAU 每天请求数**：一旦知道 DAU，乘以每用户请求数以估算每日总工作负载。
- **合同期限**：稳定、可预测的流量可能需要长期合同或本地基础设施。波动或实验性工作负载受益于灵活的按需（云或竞价）容量。

### 实施核心与弹性模型：降低风险并优化支出

不要让不可预测的工作负载推高成本。采用核心与弹性策略：

- **核心**：为稳态工作负载建立本地或预留云 GPU 容量的基线。这降低了价格波动风险，为大部分用户提供稳定服务。
- **弹性**：在公有云弹性（竞价或按需 GPU）上叠加以处理激增、启动或实验。这将运营支出（opex）转变为允许创新而不过度承诺的缓冲。

该模型在资本效率（资本支出 capex）和运营灵活性（运营支出 opex）之间取得平衡，确保既不会过度配置也不会抑制增长。

### 实际考量因素

- **托管**：如果数据在本地且容量稳定，可能不需要托管。然而，快速扩张或数据驻留要求可能需要托管合作伙伴进行横向扩展。
- **选择合适的 GPU**：将 GPU 与工作负载的显存占用、延迟目标和并发配置文件相匹配。容量过剩导致利用率下降、每 Token 成本上升；反之，当容量无法满足工作负载的显存或计算需求时，吞吐量和延迟会受到限制。针对运行的特定模型和提示长度进行精准配置，使性能和成本保持一致。

### 示例场景

以下场景说明了不同企业工作负载如何处理 GPU 容量规划和 TCO 估算。这些示例仅用于演示目的；实际的 GPU 数量、配置和成本结果将根据模型类型、工作负载复杂性、并发量和性能目标而有所不同。

**1. 金融服务 – 客户经理 Copilot**

一家本地信用合作社为客户经理部署 AI Copilot，分析复杂的客户电子邮件（长输入，短输出）以提供快速、定制化的响应和知识检索。每个 Copilot 会话平均每次查询有 5,000 个输入 Token 和 500 个输出 Token。

- **TTFT**：目标低于 1 秒延迟，以在客户沟通场景中提供响应式、无缝的用户体验。
- **并发量**：对于中小型团队，规划 10-50 个并发会话通常足够。在高流量期间可能需要突发扩展。
- **精度**：对于知识密集型和合规关键任务，使用高精度（FP16 或 BF16）推理模式以确保一致、准确的输出。
- **LLM 模型类型**：中等规模（7-13B 参数）的指令调优模型，针对推理、摘要和与内部知识库的检索增强生成（RAG, Retrieval-Augmented Generation）进行优化，通常非常适合需要细致理解书面通信的任务。
- **显存建议**：对于较小的 7-8B 模型，建议使用约 24GB 显存的 GPU，对于 13B 模型扩展到 48GB，以在这些提示长度下为 KV 缓存留出空间，同时针对多用户场景和快速检索进行优化。

**2. 生命科学 – 药物发现 AI Agent**

一家制药初创实验室使用 AI Agent 支持科学研究团队，处理全文研究文章（超长上下文）以提取洞察并生成结果摘要。查询通常涉及 20,000 个输入 Token 和 2,000 个输出 Token。

- **TTFT**：鉴于非常大的上下文，目标低于 2 秒，平衡响应性与处理全文科学输入的需要。
- **并发量**：配置 20-30 个并发用户以处理协作研究；考虑为峰值留出额外空间。
- **精度**：处理技术和科学内容时，高精度（FP16 或更高）对保持事实准确性至关重要。
- **LLM 模型类型**：使用长上下文模型（16K-32K Token），通过在生物医学文献或特定领域语料库上的持续预训练进行微调或适配。
- **显存建议**：选择非常高的显存容量，通常每单元超过 80GB，以支持 ISL/OSL 请求，并确保批处理或并行工作流期间的稳定性能。

**3. 媒体和营销 – 实时内容生成器**

一家中型数字营销机构构建了一个生成系统，从简短摘要（500 输入，2,000 输出 Token）创建个性化电子邮件和广告文案。营销活动启动时需应对用户激增，同时在生产周期中平衡创意输出速度与成本效率。

- **TTFT**：响应式创意生成受益于 TTFT 低于 1 秒，适用于短输入和中等长度输出。
- **并发量**：规划快速扩展以支持突发、活动驱动的使用；在营销高峰期间设计支持 50-100+ 个同时用户。
- **精度**：FP16 精度为创意文案生成和个性化任务提供质量和效率的最佳组合。
- **LLM 模型类型**：使用通用指令调优或对话型 LLM（3-7B 参数），通过轻量级微调或提示工程适配以遵循营销提示和风格基调。
- **显存建议**：每 GPU 16-24GB 显存通常可满足广告提示规模，并支持大规模的高效批次调度。

**4. 技术咨询 – 大规模翻译平台**

一家企业 IT 公司为客户部署开发多语言代码和文档翻译工具。每个请求（1,000 Token 输入/输出）来自全球分布的团队。

- **TTFT**：低 TTFT（远低于 1 秒）对于流畅的交互式翻译体验至关重要，尤其在自动化工作流中。
- **并发量**：对于夜间批处理活动和全球需求激增，将系统规模设置为处理数百个并发请求，并规划弹性扩展，理想情况下具有自动扩展。
- **精度**：对于语言和代码翻译，FP16 或 INT8 精度提供足够的保真度，同时具有高吞吐量和成本节省。
- **LLM 模型类型**：中型到大型多语言模型（例如，专家混合或扩展词汇架构），具有对代码和特定领域翻译的架构支持，最适合企业级平台。
- **显存建议**：入门级 GPU（8-16GB 显存）适合处理请求，尤其在分布式、可扩展的云环境中部署时。

## 优化模型以获得更好的 TCO

TCO 优化通常归结于战略性地减少模型的显存占用，这是可用的最高杠杆手段之一。更小的显存占用让你可以选用更小规格或低成本的 GPU，在许多情况下可以降低整个 GPU 等级。有三个杠杆，大致按工程工作量排序：

- **量化**：降低数值精度（FP16 -> FP8/INT8），将显存减少 25-50%，无需重新训练。
- **剪枝**：移除不太关键的层或神经元以缩小参数数量和计算量。
- **知识蒸馏**：将能力从大型教师模型转移到更小、更快的学生模型。

这些都不是一次性工作；随着模型和工作负载的演变重新审视它们。在企业规模上，硬件、电力和运营开销的累积节省证明了投资的合理性。

## 量化：最快见效的优化手段

模型通常以 16 位浮点（FP16/BF16）形式发布，每个参数 2 字节。量化将权重，以及可选的激活值和 KV 缓存，重新表示为 8 位格式（FP8 或 INT8），每字节 1 字节，大致将权重显存减半。释放的显存让你可以选用更小规格的 GPU，或在同一 GPU 上容纳更大的批次或更长的 KV 缓存以提高吞吐量并降低每 Token 成本。

量化是最快见效的优化手段，因为它无需重新训练模型。训练后量化（PTQ, Post-Training Quantization）就地转换已训练的模型，仅使用一小组代表性提示进行校准，设置每层缩放因子，将 FP16 范围映射到 8 位，失真最小。

FP8 量化是推荐的起点 — 对于推理任务通常接近无损，相比 INT8 或 INT4 有更大的精度余量。精度容忍度因使用场景而异；在生产前根据工作负载进行验证。当 PTQ 损失超过可接受阈值时，升级到量化感知训练（QAT, Quantization-Aware Training），它在前向传播中模拟量化进行微调，使权重适应更低精度。有关更多信息，请参阅 NVIDIA ModelOpt。

NVIDIA ModelOpt 使 PTQ 只需几行代码：

```python
import torch
import modelopt.torch.quantization as mtq
from modelopt.torch.export import export_hf_checkpoint
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct", dtype=torch.float16, device_map="auto"
).eval()
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")

def calibration_loop(model):
    # 校准循环
    for prompt in ["Summarize this client email:", "What are the key risks here?"]:
        inputs = tokenizer(prompt, return_tensors="pt").to(model.device)
        with torch.no_grad():
            model(**inputs)

# 量化模型
model = mtq.quantize(model, mtq.FP8_DEFAULT_CFG, forward_loop=calibration_loop)
export_hf_checkpoint(model, export_dir="./llama-3.1-8b-fp8")
```

![柱状图比较 Llama-3.1-8B 在 FP8 量化前后的 GPU 权重显存。FP16 基线：16.06 GB。FP8 结果：9.08 GB。标签指示显存减少 43.5%，无需重新训练。
](imgs/img-001-image5-4.webp)

图 1. FP8 量化显存减少

如图 1 所示，FP8 量化将 Llama-3.1-8B 权重显存从 16.06GB 减少到 9.08GB — **43.5% 的减少**，无需重新训练。有关更深入的演练，请参阅 [使用训练后量化优化 LLM 的性能和准确性](https://developer.nvidia.com/blog/optimizing-llms-for-performance-and-accuracy-with-post-training-quantization/)、[使用 NVIDIA NeMo 和 TensorRT Model Optimizer 进行 LLM 的训练后量化](https://developer.nvidia.com/blog/post-training-quantization-of-llms-with-nvidia-nemo-and-nvidia-tensorrt-model-optimizer/) 和 [使用 TensorRT 将 FP8 检查点转换为高性能推理引擎](https://developer.nvidia.com/blog/model-quantization-turn-fp8-checkpoints-into-high-performance-inference-engines-with-nvidia-tensorrt/)。

## 剪枝和蒸馏：更进一步

当量化不够时，剪枝和蒸馏可实现更深层次的压缩。剪枝移除不太关键的组件，包括整个层（深度剪枝）或注意力头、FFN 通道和嵌入维度（宽度剪枝）。知识蒸馏通过针对原始教师训练剪枝后的学生来恢复准确性。一次性计算成本可由硬件利用率、电力和运营开销的持续节省抵消。

下面的示例使用 NVIDIA NeMo，以 Qwen3-8B 作为教师，目标约 6B 学生。首先将 Hugging Face 模型转换为 NeMo 检查点格式并预处理 WikiText-103-v1，然后进行剪枝。剪枝步骤是实际重塑架构的地方 — 深度剪枝将 36 层修剪为 24 层，而宽度剪枝将 ffn\_hidden\_size 从 12288 缩小到 9216，hidden\_size 从 4096 缩小到 3584，两者都产生约 6B 参数：

前提条件：2x NVIDIA H100 或 A100 80GB GPU、启用 Docker 的环境以及 NeMo 容器（nvcr.io/nvidia/nemo:25.11，nvidia-modelopt==0.37.0）。

### 步骤：剪枝（深度或宽度）

```bash
NEMO_TEACHER_PATH="./nemo_ckpt/Qwen3-8B.nemo"  # 原始（未剪枝）Qwen3-8B .nemo

# 剪枝运行单 GPU — FastNAS 要求深度和宽度剪枝的 tp_size=1
PRUNE_COMMON="--devices 1 --tp_size 1 --pp_size 1 \
  --restore_path ${NEMO_TEACHER_PATH} --legacy_ckpt \
  --seq_length ${SEQ_LENGTH} --num_train_samples ${NUM_TRAIN_SAMPLES} --mbs ${MICRO_BATCH_SIZE} \
  --data_paths ${DATA_PATHS} --index_mapping_dir ${INDEX_MAPPING_DIR}"
PRUNE="torchrun --nproc_per_node 1 ${NEMO_ROOT}/scripts/llm/gpt_prune.py"

# 步骤 1a — 深度剪枝：36 → 24 层（约 6B 模型）
${PRUNE} ${PRUNE_COMMON} --save_path ${ROOT_DIR}/Qwen3-8B-nemo-depth-pruned\
  --target_num_layers 24

# 步骤 1b — 宽度剪枝：ffn_hidden_size 12288→9216，hidden_size 4096→3584
${PRUNE} ${PRUNE_COMMON} --save_path ${ROOT_DIR}/Qwen3-8B-nemo-width-pruned\
  --target_ffn_hidden_size 9216 --target_hidden_size 3584

# 步骤 2 — 蒸馏：针对教师训练每个剪枝后的学生
TRAIN="torchrun --nproc_per_node ${DEVICES} ${NEMO_ROOT}/scripts/llm/gpt_train.py"

# 步骤 2a — 深度剪枝学生
${TRAIN} \
  --name depth_distill --model_path ${ROOT_DIR}/Qwen3-8B-nemo-depth-pruned\
  --teacher_path ${NEMO_TEACHER_PATH} --log_dir ${ROOT_DIR}/depth_distill_logs--legacy_ckpt \
  --data_paths ${DATA_PATHS} --index_mapping_dir ${INDEX_MAPPING_DIR} --seq_length ${SEQ_LENGTH} \
  --max_steps ${MAX_STEPS} --gbs ${GLOBAL_BATCH_SIZE} --mbs ${MICRO_BATCH_SIZE} \
  --val_check_interval ${VAL_CHECK_INTERVAL} --precision bf16-mixed

# 步骤 2b — 宽度剪枝学生（与上面相同，交换下面两行）
#   --name width_distill --model_path ${ROOT_DIR}/Qwen3-8B-nemo-width-pruned
```

![折线图比较 Qwen3-8B 模型目标约 6B 参数的深度剪枝和宽度剪枝的验证损失曲线。宽度剪枝达到更低的最终验证损失（3.21），而深度剪枝收敛更快。深度剪枝的最终验证损失：3.60。
](imgs/img-002-image3-6.webp)

图 2. 剪枝验证损失：深度 vs 宽度

注意：出于演示目的，此处使用的数据集相对较小，因此这些数字应被视为说明性而非决定性的。如图 2 所示，在这次运行中，宽度剪枝达到了更低的最终验证损失（3.21 vs 3.60），而深度剪枝收敛更快。作为规模参考，NVIDIA 发布的运行产生的 6B 深度剪枝模型比 Qwen3-4B 快 30%，MMLU 准确率更高（72.5 vs 70.0）。

有关完整流程、端到端文档和架构建议，请参阅 [使用 NVIDIA NeMo 框架进行 LLM 模型剪枝和知识蒸馏](https://developer.nvidia.com/blog/llm-model-pruning-and-knowledge-distillation-with-nvidia-nemo-framework/)、[使用 NVIDIA TensorRT Model Optimizer 剪枝和蒸馏 LLM](https://developer.nvidia.com/blog/pruning-and-distilling-llms-using-nvidia-tensorrt-model-optimizer/) 和 [Llama-3.1-to-Minitron 博客](https://developer.nvidia.com/blog/how-to-prune-and-distill-llama-3-1-8b-to-an-nvidia-llama-3-1-minitron-4b-model/)。

## 下一步

GPU 容量规划是一个持续的优化过程，而不是在部署时做出的固定选择。量化、剪枝和蒸馏为团队提供了具体的杠杆，可以在不牺牲性能的情况下降低基础设施成本。从量化开始以立即减少显存占用，随着工作负载成熟加入剪枝和蒸馏，并随着模型演变而重新审视 — 产生更小、更快的模型，将 AI 的触达扩展到移动、边缘和嵌入式应用。

要开始模型优化，请查看 NVIDIA Model Optimizer 的 [GitHub](https://github.com/NVIDIA/Model-Optimizer) 和 [Hugging Face](https://huggingface.co/docs/diffusers/en/quantization/modelopt)，以及更深入地了解如何使用 Model Optimizer 进行[模型量化](https://developer.nvidia.com/blog/model-quantization-post-training-quantization-using-nvidia-model-optimizer/)的训练后量化。
