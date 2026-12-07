---
title: "NVIDIA NIM 调优为开放模型带来 2 倍吞吐"
sourceTitle: "How NVIDIA NIM Tuning Delivers 2x Throughput for Open Models"
sourceUrl: "https://developer.nvidia.com/blog/how-nvidia-nim-tuning-delivers-2x-throughput-for-open-models/"
requestedUrl: "https://developer.nvidia.com/blog/how-nvidia-nim-tuning-delivers-2x-throughput-for-open-models/"
sourceAuthor: "Rajath Narasimha（NVIDIA Technical Blog）"
author: "Rajath Narasimha"
publishDate: "2026-12-04"
type: "厂商技术博客（推理服务工程）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取（全文；AI-Generated Summary 折叠块与封面未导出，已从原始 HTML 恢复）→ baoyu-translate refined（分析 → 提示 → 全文翻译 → 审校 → 修订）"
translationMode: "refined"
translationQuality: "A-"
translatedAt: "2026-12-07"
sourceFigureCount: 2
coverImage: "imgs/nvidia-nim-tuning-2x-throughput/cover.jpg"
tags:
  - 推理优化
  - NIM 配置档案
  - 自动调优
  - KV 缓存
  - 投机解码
  - 基准方法学
  - Blackwell / Hopper
pipelineRunId: "20261207-nvidia-nim-tuning"
pipelineSource: "translate/20261207-nvidia-nim-tuning/works-ready/nvidia-nim-tuning-2x-throughput-translation.md"
---
# NVIDIA NIM 调优为开放模型带来 2 倍吞吐

> 原文：[How NVIDIA NIM Tuning Delivers 2x Throughput for Open Models](https://developer.nvidia.com/blog/how-nvidia-nim-tuning-delivers-2x-throughput-for-open-models/)
> 作者：Rajath Narasimha（NVIDIA Technical Blog）
> 发布：2026 年 12 月 4 日

**译者说明**：本文全文译自 NVIDIA 官方技术博客，正文八节逐段对应。原文页面首部有一个**可折叠的 AI 生成摘要**（`<details>` 组件），抓取工具未导出，已从原始 HTML 恢复并译出，置于正文之前——它由 NVIDIA 站点生成而非作者撰写，内容为正文的机器摘要，可跳过。两张插图为原文 Figure 1 / Figure 2，已本地归档；图内英文标注保留原文，图注下附译者注。原文图 1 的柱状图标签取一位小数（1.8x / 1.9x / 2x），正文与图注取两位小数（1.82x / 1.96x / 2.01x），这是原文自身的取整口径，译文两套写法都照原样保留。

---

**原文页首的 AI 生成摘要**（NVIDIA 站点生成的可折叠组件，非作者正文）

- [NVIDIA NIM](https://docs.nvidia.com/nim/large-language-models/2.0.13/about-nim-llm/overview.html) 微服务在 NVIDIA Blackwell 与 Hopper GPU 上，相对默认开源引擎可带来最高 2 倍的每 GPU 输出 token 吞吐。
- 一套自动化智能体工作流调优 KV 缓存精度、批处理、CUDA 图规模与投机解码，同时保持模型权重、检查点、精度、GPU 拓扑与上下文长度不变。
- 在 B200、H200 与 GB300 NVL72 系统上对 37 个开放模型的基准显示，增益的几何均值为 1.39x，其中 Gemma 4 26B 在 H200 上达到 2.01x，Llama 3.1 8B Instruct 在 GB300 上达到 1.96x。
- 增益随模型架构与硬件而异：稠密模型受益于 B200 的显存带宽，而 H200 上的 MoE 模型更多受益于投机解码，另一些小模型在默认配置下已接近其效率前沿。
- 已发布的配置档案组合了这些技术：FP8 KV 缓存、MXFP8 MoE 激活、调优后的 token 预算、更大的 CUDA 图捕获、kernel 选择，以及使用 MTP、EAGLE3 或内置草稿头的投机解码。
- NVIDIA 与 vLLM、SGLang 社区在部署配方上合作，Elice Cloud 采用性能优化的 NIM 微服务承载主权 AI 负载。

**下一步**

- 部署 [NVIDIA NIM 快速入门](https://docs.nvidia.com/nim/large-language-models/latest/get-started/quickstart.html)，跑通第一次推理请求。
- 参照 [模型配置档案指南](https://docs.nvidia.com/nim/large-language-models/latest/deployment/model-profiles-and-selection.html)，按硬件兼容性选择配置档案。
- 用 [NIM 基准测试指南](https://docs.nvidia.com/nim/benchmarking/llm/quickstart) 与 NVIDIA Dynamo AIPerf GitHub 仓库中的 AIPerf 做基准测试。

> 由 NVIDIA Nemotron 生成。AI 生成内容可能对信息的总结不完整，重要信息请自行核实。[了解更多](https://www.nvidia.com/en-us/agreements/trustworthy-ai/terms/)

---

当一个开放模型新近发布时，推理团队需要快速且高效地把它投入生产。这意味着要选择合适的检查点、精度与推理引擎，再针对每块 GPU 调优 KV 缓存、批大小、NVIDIA CUDA 图、kernel 与投机解码，以满足延迟与吞吐目标。为每个模型做调优可能要花上数周，而框架升级又可能迫使团队重做性能验证。这种自动化调优仅限于 [运行期优化](https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/)，同时保持模型权重、检查点、精度、GPU 类型与数量、上下文长度不变。

[NVIDIA NIM](https://docs.nvidia.com/nim/large-language-models/2.0.13/about-nim-llm/overview.html) 为 [开放模型](https://catalog.ngc.nvidia.com/orgs/nim/nvidia/collections/certified-nim-llm-vlm/-/artifacts?containers-size=10&containers-page=1#containers-artifacts) 提供已调优的服务配置，这些配置由一个智能体的、以测度为闸门的工作流产出，并针对默认引擎配置与既有 NIM 配置档案做过验证。在生产形态的流量上，经过智能体调优的 NVIDIA NIM 微服务，相对同一模型运行在其默认开源引擎上，最高可带来 2 倍的每 GPU 输出 token 吞吐。

本文涵盖基准测试方法、优化工作流、调优技术，以及在 [NVIDIA Blackwell](https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/) 与 [NVIDIA Hopper](https://www.nvidia.com/en-us/data-center/technologies/hopper-architecture/) GPU 上的结果。

## NIM 优化的基准测试方法

典型的部署始于一个新开放模型，跑在默认设置的推理框架上。这些默认设置可能为一个给定延迟目标留出了提升吞吐的余地。

[KV 缓存数据类型](https://research.nvidia.com/labs/eai/blogs/kv-cache-compression-and-its-infra-problems/)、批处理 token 预算、[CUDA 图](https://developer.nvidia.com/blog/cuda-graphs/)捕获规模、kernel 后端与投机解码，都可能需要调优，以匹配模型的架构、GPU 硬件与流量负载。

基准在同一模型与同一硬件上比较默认配置与调优后的 NIM 运行期配置，覆盖多个开放模型与负载。以下控制项、指标与判据定义了这次评估：

- **目标**：最大化每 GPU 的平均输出 token 吞吐。
- **延迟约束**：在 NIM 工作点上，平均[词元间延迟](https://docs.nvidia.com/nim/benchmarking/llm/metrics#inter-token-latency)（ITL）不高于 20 ms，平均[首 token 延迟](https://docs.nvidia.com/nim/benchmarking/llm/metrics#time-to-first-token)（TTFT）不高于 10 s。
- **受控比较**：检查点、精度、张量并行（TP）与上下文长度固定，确保只有运行期配置不同。
- **流量负载**：[NVIDIA Dynamo AIPerf](https://catalog.ngc.nvidia.com/orgs/nvidia/ai-dynamo/containers/aiperf/-) 对智能体负载（约 64K 输入、400 输出 token）与多轮对话负载（约 8K 输入、1K 输出 token）做基准测试，全程开启流式，覆盖一系列并发级别。
- **可靠性闸门**：请求错误率超过 1% 的工作点被丢弃。
- **同负载比较**：选定的 NIM 工作点，是在每次重复运行中都同时满足两项延迟上限、且吞吐最高的那个[并发级别](https://docs.nvidia.com/nim/benchmarking/llm/parameters)。NVIDIA 在同一并发下测量基线。
- **复验**：胜出的配置会通过 NIM 入口点重跑，只有在同时胜过基线与既有 NIM 配置档案之后才发布。

这些配置档案为推理团队提供了受支持模型与 GPU 的、已调优的起点。

![NVIDIA NIM 带来最高 2 倍的 token 吞吐：对比四个开放模型在关闭 NIM（灰色柱，1x）与开启 NIM（绿色柱）时的每 GPU 输出 token 吞吐。GPT-OSS-120B 与 Nemotron 3.5 Lightning 30B 在 NVIDIA B200 GPU 上分别达到 1.8x；Llama 3.1 8B Instruct 在 NVIDIA GB300 NVL72 上达到 1.9x；Gemma 4 26B A4B IT 在 NVIDIA H200 GPU 上达到 2x。](imgs/nvidia-nim-tuning-2x-throughput/fig-01-throughput-2x.webp)

**图 1.** NVIDIA NIM 调优在 NVIDIA Blackwell 与 NVIDIA Hopper GPU 上，为四个开放模型带来最高 2 倍的每 GPU 输出 token 吞吐，对照组为未经 NIM 优化的默认引擎。

> **译者注**：图内柱标取一位小数（GPT-OSS-120B 1.8x、Nemotron 3.5 Lightning 30B 1.8x、Llama 3.1 8B Instruct 1.9x、Gemma 4 26B A4B IT 2x），正文列表给的是两位小数（1.82x / 1.88x / 1.96x / 2.01x）。两者都是原文自带的写法，未做统一。

## Blackwell 与 Hopper 上的基准结果

图 1 展示四个开放模型在有无 NVIDIA NIM 性能优化时的输出 token 吞吐，以未优化时为 1x 归一。四项 NIM 结果都满足 20 ms 的 ITL 上限，使用的是 [2.1.6 版本](https://docs.nvidia.com/nim/large-language-models/2.1.6/about-nim-llm/overview)中的 NVIDIA LLM NIM 调优。

- [**Gemma 4 26B A4B IT：**](https://catalog.ngc.nvidia.com/orgs/nim/google/models/gemma-4-26b-a4b-it/-)在单块 NVIDIA H200 GPU 上（TP1，BF16）、并发 8 时达到 2x，ITL 14.5 ms、TTFT 1.2 s，基础 vLLM 配方产出 258 tok/s/GPU。
- [**Llama-3.1-8B-Instruct**](https://catalog.ngc.nvidia.com/orgs/nim/meta/containers/llama-3.1-8b-instruct/-?_lr=1)**：**在 NVIDIA GB300 NVL72 上（TP1，NVFP4）、并发 32 时达到 1.96x，ITL 15.4 ms、TTFT 334 ms，基础 vLLM 配方产出 1027 tok/s/GPU。
- [**NVIDIA Nemotron 3.5 Lightning 30B**](https://catalog.ngc.nvidia.com/orgs/nim/nvidia/containers/nemotron-3.5-lightning-30b-a3b/2.0.9-variant)**：**在单块 NVIDIA B200 GPU 上（TP1，BF16）、并发 64 时达到 1.88x，ITL 11.8 ms、TTFT 1.5 s，基础 vLLM 配方产出 3035 tok/s/GPU。
- [**GPT-OSS-120B：**](https://catalog.ngc.nvidia.com/orgs/nim/openai/containers/gpt-oss-120b/-)在单块 NVIDIA B200 GPU 上（TP1，MXFP4 KV）配合 EAGLE3 投机解码、并发 16 时达到 1.82x，ITL 7.1 ms、TTFT 278 ms，基础 vLLM 配方产出 1291 tok/s/GPU。

## NIM 调优的增益如何随模型与 GPU 变化

在 B200、H200 GPU 与 GB300 NVL72 系统上，取满足平均 ITL ≤ 20 ms 与平均 TTFT ≤ 10 s 的最高并发，对 [37 个模型做过基准](https://catalog.ngc.nvidia.com/orgs/nim/nvidia/collections/certified-nim-llm-vlm/-?_lr=1)；跨 58 个模型–GPU 组合，NIM 调优相对默认开源引擎给出几何均值 1.39x 的增益：

- **最大增益**：Gemma 4 26B（H200 上 2.01x）与 Llama 3.1 8B Instruct（GB300 上 1.96x）
- **最小增益**：B200 上的 Nemotron 3 Nano、H200 上的 Nemotron 3.5 Content Safety、H200 上的 Mistral Small 4，与默认引擎的差距保持在约 3% 以内——在这些组合上，默认配置本就跑在接近其效率前沿的位置
- **依赖硬件**：Mistral Small 4 在 B200 上增益 1.63x，在 H200 上则没有增益；Nemotron 3 Super 在 H200 上（1.71x）比在 B200 上（1.47x）增益更多
- **不使用投机解码的调优**：Gemma 4 26B 在 H200 上达到 2.01x，Llama 3.1 8B Instruct 在 GB300 上达到 1.96x、在 B200 上达到 1.84x，而它们的配置档案中并没有投机解码

## 优化开放模型推理的经验

这些基准给出关于跨模型、跨 GPU 调优推理性能的四条主要结论。

- **投机解码对吞吐有贡献**：多 token 预测（[MTP](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/mtp-speculative-decoding)）、[EAGLE3](https://developer.nvidia.com/blog/an-introduction-to-speculative-decoding-for-reducing-latency-in-ai-inference/) 与 DSpark 草稿模型让引擎在每次解码步吐出多个被接受的 token，于是同样的 [ITL](https://docs.nvidia.com/nim/benchmarking/llm/metrics#inter-token-latency) 预算可以支撑更高并发与每 GPU 更多 token。
- **仅靠调优仍然重要**：对 Llama 3.1 8B Instruct 这类模型，增益可能来自 [FP8 KV 缓存](https://vllm.ai/blog/2026-04-22-fp8-kvcache)（相对 BF16 把 KV 缓存存储大致减半，为更大的批腾出空间），加上编译器融合与更大的 CUDA 图捕获，减少每步的启动开销。
- **硬件与模型架构决定瓶颈**：B200 更高的显存带宽与容量，可能让[稠密模型](https://developer.nvidia.com/blog/dense-vs-moe-models-active-parameters-throughput-and-when-to-choose-each/)在 ITL 约束下有更多批处理余量；而在 H200 上，受约束更强的混合专家（MoE）模型的解码步，可能更受益于投机解码。
- **每个模型的反应都不同**：增益取决于各模型的架构、尺寸、注意力、专家布局与所属模型族；Nemotron 3 Nano 这类小模型在默认设置下可能已接近其效率前沿。

## NIM 性能是如何优化的？

NIM 微服务现在出厂即性能优化，用的是把推理调优变成"以测度为闸门的搜索问题"的自动化智能体工作流闭环。每一轮优化都固定 NIM 容器、模型检查点、GPU 拓扑、上下文长度与流量轨迹，并以 20 ms 的平均词元间延迟上限来评估服务配置的改动。

每次迭代中，AI agent 评估先前的基准数据，生成假设——假设要写明具体机制、预期结果与反驳判据。一个确定性排序算法按置信度、可观测性、余量、相关性与预期影响评估候选，选出至多五个互不冲突的子集。

工作流把这些假设转成离散的配置补丁，覆盖 KV 缓存精度、批处理参数、CUDA 图规模与投机解码。随后它在专用的 Hopper 与 Blackwell GPU 上对生成的配置做基准测试，收集吞吐与延迟测量、日志，以及 [NVIDIA Nsight 追踪](https://docs.nvidia.com/nsight-graphics/UserGuide/gpu-trace-overview.html)。

每个候选配置都必须满足延迟目标、改善吞吐与延迟之间的权衡，并通过精度校验。结果反馈给后续迭代。成功的配置会通过 NIM 入口点，在同一批并发级别上，与默认开源引擎及公开配方再比一次。只有在胜过既有默认并通过对工程评审之后，它们才成为正式的 NIM 配置档案。

这条流水线在每个发布周期自动化了对数十个开放模型的配置测试与验证，并为每个已发布的配置档案提供完整的试用指标。

![从左到右的流程图：轮次输入送入一条自动研究闭环（AI agent、排序器、补丁构建器、GPU 试验与闸门），随后是 NIM 验证与已发布的 NIM 配置档案，另有一条从闸门回到 AI agent 的反馈线。](imgs/nvidia-nim-tuning-2x-throughput/fig-02-agentic-loop.webp)

**图 2.** 性能优化的 NIM 配置档案由一条自动研究闭环构建：在发布之前完成调优、基准测试与运行期配置验证。

> **译者注**：图内 8 个阶段标注保留原文，中文对照为——**01 Campaign inputs**（轮次输入：检查点、张量并行、上下文、流量轨迹、ITL ≤ 20 ms）；**02 AI agent**（AI 代理：最多 12 条可证伪假设）；**03 Ranker**（排序器：加权评分、取多样化的前 5、无冲突）；**04 Patch builder**（补丁构建器：在冻结基线上合并 JSON 补丁）；**05 GPU trials**（GPU 试验：每次试验 1 个作业，vLLM 或 SGLang 配 AIPerf）；**06 Gate**（闸门：ITL、错误率 <1%、帕累托前沿、精度校验）；**07 NIM validation**（NIM 验证：NIM 入口点对比原始引擎与公开配方）；**08 NIM profile**（NIM 配置档案：人工评审后随 NIM 发布）。图下方另注明"仅调运行期配置：检查点、精度、GPU 与上下文长度保持不变"。

## 优化广泛的开放模型组合

优化轮次覆盖了多个开放模型，包括 NVIDIA Nemotron、Meta Llama、OpenAI GPT-OSS、Mistral 与 Google Gemma 各系列，运行在 NVIDIA B200、H200 GPU 与 GB300 NVL72 系统上。

在整个组合范围内，已发布的配置档案使用了以下一组常用技术的组合。

- **KV 缓存精度与容量**：[FP8 KV 缓存](https://vllm.ai/blog/2026-04-22-fp8-kvcache)，以及面向长上下文模型的、把 [KV 缓存卸载](https://docs.nvidia.com/dynamo/cli/kv-cache-offloading/overview)到主机内存。
- **MoE 激活精度**：gpt-oss 系列模型的 MoE 层使用 [MXFP8](https://docs.nvidia.com/deeplearning/transformer-engine/features/low_precision_training/mxfp8/mxfp8.html) 激活。
- **批处理与调度**：按批调优的 token 预算、预填充批大小、在途请求上限与异步调度。
- **CUDA 图与编译**：更大的 CUDA 图捕获规模与编译器融合，以减少启动开销。
- **kernel 选择**：按每块 GPU 与每个检查点匹配注意力与 MoE kernel。
- **投机解码**：MTP、EAGLE3 与内置草稿头，对满足策略与精度要求的配置档案启用。

## 在整个生态中优化开放模型运行时

NVIDIA 与 [vLLM](https://github.com/vllm-project/vllm-project.github.io/blob/dc7de5774b8edc40d1ce52ed9cbe97d1cc07537d/_posts/2026-11-12-vllm-nvidia-nim-open-model-inference.md) 和 [SGLang](https://www.lmsys.org/blog/2026-11-13-sglang-nvidia-nim) 社区合作，为 NVIDIA Hopper 与 Blackwell GPU 上最新的开放模型提供部署配方。韩国的主权 AI 云 [Elice Cloud](https://elice.io/en/resources/blog/sovereign-ai-served-faster) 正在采用性能优化的 NIM 微服务，加速 AI 驱动的教育与公共服务，例如面向学生与教师的 AI 导师。

## 开始使用 NVIDIA NIM 微服务

NVIDIA NIM 配置档案把运行期调优与验证结合起来，提升受支持模型与 GPU 上的推理吞吐。模型、部署配置档案与已验证的硬件 SKU 请参见[支持矩阵](https://docs.nvidia.com/nim/large-language-models/latest/reference/support-matrix.html)（涵盖大语言模型 LLM 与视觉语言模型 VLM）。

- **部署**：[NVIDIA NIM 快速入门](https://docs.nvidia.com/nim/large-language-models/latest/get-started/quickstart.html)涵盖环境搭建与第一次推理请求。可从 Certified NIM: LLM & VLM 集合中的 37 个模型中选择。
- **选择配置档案**：[模型配置档案指南](https://docs.nvidia.com/nim/large-language-models/latest/deployment/model-profiles-and-selection.html)讲解硬件兼容性与配置档案的选择。
- **做基准测试**：[NIM 基准测试指南](https://docs.nvidia.com/nim/benchmarking/llm/quickstart)涵盖用 AIPerf 做吞吐与延迟测试。该工具在 [NVIDIA Dynamo AIPerf GitHub 仓库](https://github.com/ai-dynamo/aiperf)中提供。
- **阅读文档**：[NIM 文档](https://docs.nvidia.com/nim/large-language-models/latest/about-nim-llm/overview.html)涵盖 API 参考、配置选项与部署指南。
- **获取支持**：[NVIDIA NIM 开发者论坛](https://forums.developer.nvidia.com/c/ai-data-science/nvidia-nim/678)用于提问与讨论。

[探索 NVIDIA NIM 微服务](https://www.nvidia.com/en-us/ai-data-science/products/nim-microservices/)、[订阅 NVIDIA 生成式 AI 新闻](https://www.nvidia.com/en-us/ai-data-science/generative-ai/news/)，并在 [LinkedIn](https://www.linkedin.com/showcase/nvidia-ai/)、[X](https://x.com/NVIDIAAI)、[Discord](https://discord.com/invite/nvidiadeveloper) 与 [YouTube](https://www.youtube.com/@NVIDIADeveloper) 上关注 NVIDIA。
