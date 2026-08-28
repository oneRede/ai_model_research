---
sourceTitle: "Understanding the Energy Scaling of Large Language Model Inference Across Context Lengths and Attention Architectures"
sourceUrl: "https://arxiv.org/html/2608.25096v1"
title: "理解大语言模型推理的能耗扩展：跨上下文长度与注意力架构的研究"
author: "Molka Chkir, Syed Muhammad Danish, Jos Höll, Arghavan Asad"
date: "2026-08-25"
arxivId: "2608.25096"
subjects: "Machine Learning (cs.LG); Artificial Intelligence (cs.AI)"
translatedAt: "2026-08-28"
language: "zh-CN"
sourceLanguage: "en"
pipelineRunId: "2026-08-28-arxiv-2608-25096"
pipelineSource: "translate/2026-08-28-arxiv-2608-25096/works-ready/arxiv-2608-25096-translation.md"
sourceFigureCount: 6
adapter: "generic"
capturedAt: "2026-08-28T10:22:16.516Z"
conversionMethod: "defuddle"
kind: "generic/article"
---

# 理解大语言模型推理的能耗扩展：跨上下文长度与注意力架构的研究

Molka Chkir <sup>1</sup>, Syed Muhammad Danish <sup>1</sup>, Jos Höll <sup>2</sup>, Arghavan Asad <sup>1</sup>

机构：<sup>1</sup> 阿尔戈马大学，布兰普顿，加拿大  
机构：<sup>2</sup> 罗伊特林根大学信息学院，罗伊特林根
邮箱：{mchkir, syed.danish, arghavan.asad}@algomau.ca, jos.hoell@reutlingen-university.de

## 摘要

大语言模型（LLM）的广泛应用引发了对推理（inference）过程中能源消耗和环境影响的日益关注。本文针对采用多头注意力（Multi-Head Attention, MHA）、分组查询注意力（Grouped Query Attention, GQA）以及结合滑动窗口注意力的分组查询注意力（GQA+SWA）的代表性开源大语言模型，对解码阶段（decode phase）的能耗进行了系统性实证研究。研究旨在揭示注意力架构如何在不同推理工作负载下影响解码阶段能耗。我们在不同上下文长度（context length）、批处理大小（batch size）和生成工作负载下评估了四个模型，并使用 NVIDIA 硬件计数器测量 GPU 能耗。我们考察了上下文长度、注意力机制、键值缓存（Key-Value cache, KV cache）增长以及批处理（batching）对解码阶段能耗的影响。研究结果表明，注意力机制是决定解码能耗如何随上下文长度扩展的主要因素。MHA 模型表现出比 GQA 模型更陡峭的能耗增长，而结合滑动窗口注意力的 GQA 则保持近乎恒定的能耗。我们进一步证明，模型规模主要决定绝对能耗，而批处理可将单 token 生成能耗（energy per generated token）和请求延迟（latency）降低多达 87%。这些发现为选择高能效的大语言模型架构和推理配置提供了实用指导。

## I 引言

大语言模型 [^1] 已成为现代 AI 应用的基础，支撑着对话助手、代码生成 [^2]、问答和摘要 [^3] 等能力。随着这些模型从研究原型转向生产服务，其环境影响已成为日益突出的问题。训练和服务大语言模型的计算需求导致了大量的能源消耗、碳排放和水资源使用 [^4]。虽然模型训练传统上受到最多关注，但近期研究估计推理可能占模型整个生命周期能耗的高达 90% [^5]。因此，提高推理效率已成为可持续部署大语言模型驱动应用的关键挑战。

尽管对可持续大语言模型推理的兴趣日益增长，现有工作在范围上仍然有限。大多数先前研究集中于模型训练的环境影响 [^4] [^6]，或仅在固定工作负载下使用少量模型评估推理能耗 [^7]，对决定推理能耗的因素提供的洞察有限。一个特别重要但探索不足的因素是现代大语言模型架构中注意力机制的演进。当代模型采用日益多样化的注意力设计，包括 MHA [^8]、GQA [^9] 以及结合滑动窗口注意力的分组查询注意力 [^10]。这些机制在自回归解码期间如何存储和访问键值状态方面存在根本差异，导致随着上下文长度增加，计算和内存行为也各不相同。尽管这些架构创新主要是为了提高推理效率，但它们对解码阶段能耗扩展的影响尚未得到系统性表征。因此，开发者缺乏基于证据的指导，不了解注意力架构如何影响推理能耗以及相关的部署权衡。

为弥补这一空白，我们针对采用不同注意力机制的代表性开源大语言模型，对解码阶段能耗进行了系统性实证研究。我们的目标不仅是测量整体能耗，而是理解在真实推理工作负载下解码能耗如何扩展。具体而言，我们研究上下文长度、注意力机制设计、自回归生成期间的 KV 缓存增长以及请求批处理如何影响解码阶段能耗。本研究旨在回答以下研究问题（RQ）：

– RQ1：单 token 生成的解码能耗如何随上下文长度增加而扩展？

– RQ2：不同注意力机制如何影响解码能耗随上下文长度的扩展？

– RQ3：生成序列中的 token 位置如何随着 KV 缓存增长影响解码能耗？

– RQ4：批处理如何影响不同模型和上下文长度下的单 token 生成能耗和延迟？

为回答这些研究问题，我们对四个跨越三种注意力机制的代表性开源大语言模型进行了全面的实证评估：OPT-1.3B 和 Phi-3 Mini（MHA）、Gemma-2-2B（GQA）以及 Mistral-7B（结合滑动窗口注意力的 GQA）。研究结果表明，注意力机制设计是决定解码能耗扩展的主要因素。MHA 模型表现出比 GQA 模型更陡峭的能耗增长，而 GQA 与 SWA 的结合在上下文长度增加时保持近乎恒定的能耗。在生成序列内部，随着 KV 缓存增长，MHA 模型的解码能耗逐步增加，GQA 模型基本保持稳定，而采用 SWA 时则实际恒定。相比之下，虽然注意力架构决定能耗扩展行为，但绝对能耗主要由模型规模驱动，这意味着较小的 MHA 模型尽管注意力机制效率较低，但其单 token 生成能耗可能低于较大的 GQA 模型。最后，批处理持续提高推理效率，在所有评估的模型和上下文长度下，单 token 生成能耗和请求延迟最多降低 87%。这些发现共同为现代注意力机制如何影响解码阶段能耗扩展提供了系统性表征，并为大语言模型的节能部署提供了实用指导。

论文结构安排如下。第 II 节介绍相关工作。第 III 节介绍整体方法论和实验设置。第 IV 节讨论每个研究问题的结果和分析。第 V 节介绍局限性，第 VI 节总结全文。

## II 相关工作

关于大语言模型环境影响的早期研究主要集中在训练阶段。Patterson 等人 [^6] 量化了与训练大型神经网络相关的碳排放，突显了开发前沿模型的巨大环境成本。在此基础上，Wu 等人 [^5] 分析了 AI 系统的完整生命周期，并估计一旦模型大规模部署，推理可能占总能耗的高达 90%。这些研究确立了可持续 AI 的重要性，但对决定推理时能耗的因素提供的洞察有限。

随着推理成为运营能耗的主要来源，多项研究开始表征大语言模型推理的能效。Samsi 等人 [^11] 进行了最早的大语言模型推理基准研究之一，在 NVIDIA V100 和 A100 GPU 上评估了多个 LLaMA 模型在问答和数学推理任务上的表现。Luccioni 等人 [^4] 系统地比较了不同机器学习模型的推理成本，表明生成模型比任务特定系统消耗更多能源，且能耗随模型复杂度增加。最近，Husom 等人 [^12] 证明提示长度显著影响推理能耗，而 Stojkovic 等人 [^13] 研究了提高大语言模型推理能效的系统级策略。类似地，TokenPowerBench [^14] 分析了不同服务配置下的单 token 功耗，SustainableNLP [^15] 对跨多种模型和任务的推理能耗进行了基准测试，突显了模型架构和工作负载特征的影响。尽管这些研究显著推进了对推理能耗的理解，但它们主要报告汇总测量值，并未隔离解码阶段或系统研究注意力机制设计如何随着上下文长度增加影响能耗扩展。

与此同时，大量研究集中于通过架构创新提高 Transformer 效率。Vaswani 等人 [^8] 引入了 MHA，它构成了现代 Transformer 架构的基础。Ainslie 等人 [^9] 提出了 GQA，通过允许多个查询头共享较少的键值头来降低解码成本。Beltagy 等人 [^10] 引入了 SWA，将注意力限制在固定的局部上下文中以降低长序列的计算复杂度。基于这些思想，Jiang 等人 [^16] 将 GQA 和 SWA 融入 Mistral-7B，在长上下文生成中展示了推理吞吐量的显著提升。除架构变化外，Pope 等人 [^17] 从系统角度研究了 Transformer 推理效率，而 Chung 等人 [^18] 研究了量化、批处理和服务策略，表明批大小在降低单 token 生成能耗方面起关键作用。尽管取得这些进展，现有工作主要集中于提高计算效率，而非理解不同注意力机制如何从根本上影响解码阶段能耗。

### II-A 本研究的创新性

现有研究从模型基准测试、硬件平台、提示特征和服务策略等角度研究了推理时能耗。然而，没有研究系统地表征注意力机制设计如何随着上下文长度增加影响解码阶段能耗扩展。先前工作要么在未隔离解码阶段的情况下报告汇总推理能耗，要么专注于单一模型家族，或者在未联合考虑上下文长度、token 生成位置和批处理的情况下评估固定工作负载。相比之下，本研究专门将解码阶段从预填充（prefill）阶段中隔离出来，系统地表征上下文长度、注意力机制、token 生成位置和批大小如何共同影响解码阶段能耗。我们在相同硬件、精度和测量条件下，使用硬件级 GPU 能耗计数器，评估了采用 MHA、GQA 以及结合 SWA 的 GQA 的代表性大语言模型。据我们所知，这是首个直接比较这些根本不同的注意力机制的解码能耗扩展的研究。

我们的发现为选择高能效的大语言模型架构和部署推理配置提供了实用指导。它们还提供了现代注意力机制如何影响解码阶段能耗扩展的定量证据，为未来高能效大语言模型架构的设计提供信息。

## III 方法论

本节介绍所提研究的整体方法论，如图 1 所示。以下小节详细描述方法论的各个组成部分。

![Refer to caption](https://arxiv.org/html/2608.25096v1/Figures/methodology.png)

图 1：所提工作的整体方法论。

### III-A 大语言模型选择

本研究中，我们评估了四个代表性开源语言模型：OPT-1.3B [^19]、Gemma-2-2B [^20]、Phi-3 Mini [^21] 和 Mistral-7B [^16]。选择这些模型是因为它们代表了现代 Transformer 架构中使用的不同注意力机制。具体而言，OPT-1.3B 和 Phi-3 Mini 采用 MHA，Gemma-2-2B 采用 GQA，而 Mistral-7B 结合了 GQA 与 SWA。这一选择使得能够系统地比较不同注意力机制如何影响解码阶段能耗及其随上下文长度增加的扩展。为确保公平比较，所有模型均从 Hugging Face 下载，使用 16 位浮点精度（FP16）在本地执行，并在相同的硬件和软件条件下进行评估。

### III-B 可持续性指标

为评估解码阶段推理的能效和性能，我们考虑三个指标：单 token 生成能耗、单 token 延迟（latency per token）和单请求延迟（latency per request）。

1) 单 token 生成能耗：该指标表示在解码阶段生成一个输出 token 所需的平均 GPU 能耗。通过将总解码能耗除以生成的 token 数量来计算。该指标使跨模型和上下文长度的公平比较成为可能，以焦耳（J）为单位报告。

2) 单 token 延迟：该指标表示在解码阶段生成一个输出 token 所需的平均时间。通过将总解码时间除以生成的 token 数量来计算。与单 token 生成能耗一起，它有助于区分能耗差异是源于更高的功耗还是更慢的 token 生成。延迟以毫秒（ms）为单位报告。

3) 单请求延迟：该指标表示在批处理推理期间处理单个请求所需的平均时间。通过将总解码时间除以批大小来计算。该指标捕捉批处理对推理效率的影响，以毫秒（ms）为单位报告。

### III-C 推理设置

在模型选择之后，所有四个模型均从 Hugging Face 下载，并使用 16 位浮点精度（FP16）在本地执行。为确保所有模型和实验配置的输入一致，我们从一段通用英文文本构建了固定的基础提示，并使用每个模型的分词器将其截断到目标上下文长度，确保分词后的输入与所需的上下文长度匹配。推理分为两个阶段：预填充和解码。在预填充阶段，处理输入提示并填充键值（KV）缓存；该阶段被排除在能耗测量之外。在解码阶段，模型通过重用 KV 缓存自回归地生成输出 token，仅此阶段被纳入评估。所有实验使用贪婪解码（greedy decoding），在每个解码步骤选择概率最高的 token，以确保确定性和可重复的输出。在每次测量之前，执行两次预热推理运行以稳定 GPU 时钟频率和热条件。

### III-D 测量环境

所有实验在加拿大数字研究联盟运营的 Narval 高性能计算集群上进行，使用专用的 NVIDIA A100-SXM4-40GB GPU。每个实验通过 SLURM 工作负载管理器提交，并在专用 GPU 节点上执行，以消除其他工作负载的干扰。软件环境包括 Python 3.10、支持 CUDA 的 PyTorch、Hugging Face Transformers（v5.3.0）以及通过 PyNVML Python 接口访问的 NVIDIA 管理库（NVML）进行硬件级能耗测量。每个实验配置重复 10 次以提高测量可靠性。此外，在每次能耗测量前后应用 20 毫秒的稳定期，以允许 GPU 功率状态稳定。完整的实验配置总结在表 I 中。

表 I：实验配置

| 参数 | 值 |
| --- | --- |
| GPU | NVIDIA A100-SXM4-40GB |
| 集群 | Narval（加拿大数字研究联盟）|
| 作业调度器 | SLURM |
| Python 版本 | 3.10 |
| Transformers 版本 | 5.3.0 |
| 能耗测量 | PyNVML（NVML 硬件计数器）|
| 模型精度 | 16 位浮点（FP16）|
| 解码策略 | 贪婪解码 |
| 运行次数 | 每配置 10 次 |
| 稳定期 | 每次读数前后 20 毫秒 |
| 预热轮次 | 测量前 2 次完整前向传播 |
| 生成 token 数 | 200 个 token（RQ1、RQ2、RQ4）|
| 分块大小 | 100 个 token（RQ3）|
| 上下文长度 | 128、512、1024、1800 个 token |
| 批大小 | 1、2、4、8 个请求 |

### III-E 测量与分析

GPU 能耗通过 NVIDIA 管理库（NVML）的 nvmlDeviceGetTotalEnergyConsumption() API 进行测量，该 API 提供以毫焦耳为单位的累积 GPU 能耗。在解码阶段之前和生成最终输出 token 之后立即记录能耗。两次读数之间的差值（转换为焦耳）表示每次运行的总解码阶段能耗。为确保可靠的测量，所有实验至少生成 200 个输出 token（约 2 秒的解码时间），允许在每个测量间隔期间硬件能耗计数器多次更新。每个实验配置重复 10 次。对于每个配置，我们报告平均能耗，而标准差和变异系数用于评估测量稳定性。为公平比较不同规模的模型，能耗扩展使用跨上下文长度增加的平均单 token 能耗曲线的斜率进行分析，而非绝对能耗值。

## IV 结果

本节中，我们展示并分析各种大语言模型的评估结果，以解决 RQ1、RQ2、RQ3 和 RQ4。

![Refer to caption](https://arxiv.org/html/2608.25096v1/Figures/rq2_energy_plot.png)

图 2：评估模型在不同上下文长度下的单 token 解码能耗。

### IV-A 上下文长度对解码能耗和延迟的影响

表 II 和图 2 展示了单 token 解码能耗如何随上下文长度变化。在评估的注意力机制中出现了两种截然不同的模式。MHA 模型表现出单 token 能耗随上下文长度增长的明显增加。对于 OPT-1.3B，能耗从 128 个 token 时的 1.5960 J 上升到 1800 个 token 时的 1.8820 J，对应增长 17.92%。类似地，Phi-3 Mini 从 3.7009 J 增加到 4.3292 J，增长 16.98%。尽管增长不完全线性，但两个模型都显示出对上下文长度的一致敏感性。

相比之下，使用更紧凑键值表示的模型表现出显著更平缓的能耗曲线。Gemma-2B 从 2.3310 J 增加到 2.4155 J，变化 3.62%，而 Mistral-7B 在评估的上下文长度范围内仅略有变化，在 128 到 1800 个 token 之间的总体增长为 3.32%。这些结果表明，GQA 降低了与更长上下文相关的额外解码能耗成本，而 GQA 与 SWA 的结合进一步限制了上下文依赖的增长。由于 Mistral 结合了这两种机制，其行为应理解为键值头共享和有界注意力的联合效应，而非单独的 GQA。

观察到的模式可以通过模型在解码期间如何访问 KV 缓存的差异来解释。在 MHA 模型中，每个生成的 token 都要注意完整的缓存键和值集合，随着上下文扩展，与注意力相关的计算和内存访问增加。GQA 通过在多个查询头之间共享键值头来降低此成本，而 SWA 将注意力限制在固定的局部窗口内。这一趋势在两个 MHA 模型和两个更高效的注意力设计中的一致性表明，注意力架构是决定解码能耗扩展的重要因素，尽管模型特定的实现差异也可能有所贡献。

如图 3 所示，单 token 延迟在跨上下文长度时保持相对稳定。OPT-1.3B 从 10.84 毫秒变化到 11.04 毫秒，Phi-3 Mini 从 24.41 毫秒到 24.46 毫秒，Gemma-2B 从 25.91 毫秒到 26.17 毫秒，Mistral-7B 从 25.52 毫秒到 26.14 毫秒。由于 MHA 模型的能耗增加而延迟没有相应增加，额外的能耗与每个解码步骤期间更高的平均 GPU 功率或硬件活动一致，而非更长的 token 生成时间。这一结果还表明，仅靠延迟可能无法揭示更长上下文引入的能耗成本。

<svg id="S4.SS1.p5.pic1" height="158.94" overflow="visible" version="1.1" viewBox="0 0 477.38 158.94" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,158.94) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 153.03 C 0 156.29 2.64 158.94 5.91 158.94 L 471.47 158.94 C 474.73 158.94 477.38 156.29 477.38 153.03 L 477.38 5.91 C 477.38 2.64 474.73 0 471.47 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 134.83 L 475.41 134.83 L 475.41 5.91 C 475.41 3.73 473.65 1.97 471.47 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 21.65 143.42)"><foreignObject style="--ltx-fo-width:27.28em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="377.48"><span id="S4.SS1.p5.pic1.1" style="width:27.28em;"><span id="S4.SS1.p5.pic1.1.1"><span id="S4.SS1.p5.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">关键发现</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 21.65 13.78)"><foreignObject style="--ltx-fo-width:31.37em;--ltx-fo-height:7.89em;--ltx-fo-depth:0em;font-size:10pt;" height="109.24" overflow="visible" transform="matrix(1 0 0 -1 0 109.24)" width="434.07"><span id="S4.SS1.p5.pic1.2" style="width:31.37em;"><span id="S4.SS1.p5.pic1.2.1"><span id="S4.SS1.p5.pic1.2.1.1" style="--ltx-fg-color:#000000;">解码能耗扩展主要由注意力机制决定，而非模型规模。当上下文长度从 128 增加到 1800 个 token 时，MHA 模型的能耗增长 17–18%，而基于 GQA 的模型仅增长 3–4%。相比之下，延迟在所有上下文长度下保持近乎恒定，表明更长的上下文主要增加 GPU 能耗而非执行时间。</span></span></span></foreignObject></g></g></svg>

![Refer to caption](https://arxiv.org/html/2608.25096v1/Figures/rq2_latency_plot.png)

图 3：评估模型在不同上下文长度下的单 token 生成延迟。

表 II：跨上下文长度的解码能耗增长

| 模型 | 注意力 | 128→512 | 128→1024 | 128→1800 |
| --- | --- | --- | --- | --- |
| OPT-1.3B | MHA | +4.22% | +11.53% | +17.92% |
| Phi-3 Mini | MHA | +4.66% | +10.50% | +16.98% |
| Gemma-2B | GQA | +0.40% | +2.26% | +3.62% |
| Mistral-7B | GQA+SWA | +3.57% | +4.24% | +3.32% |

### IV-B 模型规模与注意力架构的相互作用

前一小节表明，注意力机制强烈影响解码能耗如何随上下文长度扩展。然而，比较模型之间的绝对能耗和延迟值揭示了一个互补趋势。虽然注意力架构决定解码能耗的*增长*，但生成每个 token 所需的*基线*能耗主要由模型规模决定。

在上下文长度 128 时，OPT-1.3B 表现出最低的能耗，为每 token 1.5960 J，其次是 Gemma-2B（2.3310 J）、Phi-3 Mini（3.7009 J）和 Mistral-7B（4.8905 J）。这一顺序与模型规模而非注意力机制密切相关。尽管 Mistral-7B 在评估的模型中采用了最高效的注意力架构，但它也包含最多的参数，导致绝对能耗最高。相反，OPT-1.3B 在扩展方面使用了效率最低的注意力机制，但由于其规模明显更小，每 token 生成能耗最低。这些结果表明，模型规模决定解码的基线计算成本，而注意力机制决定该成本如何随上下文长度增加而演变。

延迟方面也观察到类似趋势。OPT-1.3B 在约 10.84 毫秒内生成 token，而 Phi-3 Mini、Gemma-2B 和 Mistral-7B 每 token 需要约 24–26 毫秒。有趣的是，尽管 Mistral 包含的参数数量是 Gemma-2B 的三倍多，但两者表现出几乎相同的延迟。这表明滑动窗口注意力提供的计算节省部分补偿了更大模型引入的额外计算，使 Mistral 能够实现与明显更小模型相当的延迟。

综合来看，这些结果表明模型规模和注意力架构优化了推理效率的不同方面。模型规模主要决定 token 生成的基线能耗和延迟，而注意力机制决定模型扩展到更长上下文的效率。因此，为部署选择大语言模型需要根据目标应用平衡这些互补因素。对于短上下文或延迟敏感的工作负载，较小的模型提供更低的绝对能耗和更快的生成速度。相比之下，涉及长上下文生成的应用受益于采用 GQA 或结合 SWA 的 GQA 的架构，因为它们显著降低了上下文长度增加带来的额外能耗。

<svg id="S4.SS2.p5.pic1" height="128.42" overflow="visible" version="1.1" viewBox="0 0 477.38 128.42" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,128.42) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 122.51 C 0 125.77 2.64 128.42 5.91 128.42 L 471.47 128.42 C 474.73 128.42 477.38 125.77 477.38 122.51 L 477.38 5.91 C 477.38 2.64 474.73 0 471.47 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 104.31 L 475.41 104.31 L 475.41 5.91 C 475.41 3.73 473.65 1.97 471.47 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 21.65 112.9)"><foreignObject style="--ltx-fo-width:27.28em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="377.48"><span id="S4.SS2.p5.pic1.1" style="width:27.28em;"><span id="S4.SS2.p5.pic1.1.1"><span id="S4.SS2.p5.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">要点</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 21.65 16.47)"><foreignObject style="--ltx-fo-width:31.37em;--ltx-fo-height:5.49em;--ltx-fo-depth:0.19em;font-size:10pt;" height="78.72" overflow="visible" transform="matrix(1 0 0 -1 0 76.03)" width="434.07"><span id="S4.SS2.p5.pic1.2" style="width:31.37em;"><span id="S4.SS2.p5.pic1.2.1"><span id="S4.SS2.p5.pic1.2.1.1" style="--ltx-fg-color:#000000;">解码阶段能耗由两个互补部分组成：主要由模型规模决定的基线成本，以及由注意力机制决定的扩展成本。较小的模型最小化绝对能耗和延迟，而高效的注意力机制最小化长上下文解码产生的额外能耗。</span></span></span></foreignObject></g></g></svg>

表 III：序列内能耗漂移 — OPT-1.3B

| 上下文 | 位置 50 的 E (J) | 位置 950 的 E (J) | 漂移 |
| --- | --- | --- | --- |
| 128 | 1.5973 | 1.7514 | +9.64% |
| 512 | 1.7116 | 1.8310 | +6.97% |
| 1024 | 1.8384 | 1.8901 | +2.81% |

表 IV：序列内能耗漂移 — Phi-3 Mini

| 上下文 | 位置 50 的 E (J) | 位置 950 的 E (J) | 漂移 |
| --- | --- | --- | --- |
| 128 | 3.9450 | 4.1586 | +5.41% |
| 512 | 3.6976 | 3.9354 | +6.43% |
| 1024 | 4.1330 | 4.3950 | +6.34% |

表 V：序列内能耗漂移 — Gemma-2B

| 上下文 | 位置 50 的 E (J) | 位置 950 的 E (J) | 漂移 |
| --- | --- | --- | --- |
| 128 | 3.8753 | 3.9573 | +2.12% |
| 512 | 3.8075 | 3.8451 | +0.99% |
| 1024 | 4.1294 | 4.1164 | \-0.32% |

表 VI：序列内能耗漂移 — Mistral-7B

| 上下文 | 位置 50 的 E (J) | 位置 950 的 E (J) | 漂移 |
| --- | --- | --- | --- |
| 128 | 4.0027 | 4.0435 | +1.02% |
| 512 | 4.1296 | 4.1013 | \-0.69% |
| 1024 | 4.1779 | 4.1431 | \-0.83% |

![Refer to caption](https://arxiv.org/html/2608.25096v1/Figures/rq3_energy_grid.png)

图 4：所有四个模型和三个上下文长度下单 token 能耗与 token 位置的关系。

![Refer to caption](https://arxiv.org/html/2608.25096v1/Figures/rq3_latency_grid.png)

图 5：所有四个模型和三个上下文长度下单 token 延迟与 token 位置的关系。
### IV-C Token 位置对解码能耗的影响

为了研究解码能耗在自回归生成过程中的演变规律，我们每生成 100 个 token 测量一次能耗，为每个模型创建序列内能耗曲线。实验在上下文长度为 128、512 和 1024 个 token 时进行，每种配置重复 10 次。图 4 和图 5 展示了不同 token 位置的能耗和延迟曲线，表 III–VI 汇总了序列内能耗漂移，定义为第一次测量（token 位置 50）与最后一次测量（token 位置 950）之间的百分比变化。

采用多头注意力（MHA）的两个模型表现出明显的解码能耗随生成进行而增加的趋势。对于 OPT-1.3B，能耗漂移范围从上下文长度 128 时的 9.64% 到上下文长度 1024 时的 2.81%。在较长的起始上下文下漂移较小，这表明每个新生成的 token 对已经很大的 KV cache 的增量贡献相对较小。Phi-3 Mini 表现出类似的趋势，能耗漂移在所有三个上下文长度下始终保持在 5.41% 到 6.43% 之间。尽管两个模型的漂移幅度不同，但都表明解码能耗随着生成过程中 KV cache 的增长而逐渐增加。这种行为是符合预期的，因为每个解码步骤都要处理整个 KV cache，随着生成更多 token，注意力相关的计算和内存访问会增加。

相比之下，采用分组查询注意力（GQA）的模型表现出明显更平坦的序列内能耗曲线。Gemma-2B 在三个上下文长度下的能耗漂移仅为 2.12%、0.99% 和 -0.32%，表明解码能耗在整个生成过程中几乎保持恒定。通过键值头共享减少键值头数量，GQA 大幅限制了随着 KV cache 增长而引入的额外计算。Mistral-7B 在所有评估模型中表现出最平坦的能耗曲线，漂移值为 +1.02%、-0.69% 和 -0.83%，这些值都在测量误差范围内。与 Gemma 不同，Mistral 将 GQA 与滑动窗口注意力（SWA）结合，将每个解码步骤限制在固定的局部注意力窗口内。因此，无论生成多少 token，注意力计算量都几乎保持恒定，有效消除了序列内能耗漂移。

总体而言，结果揭示了与所评估的注意力机制相对应的三种不同的能耗行为。MHA 模型随着 KV cache 扩展表现出可测量的序列内能耗漂移，GQA 大幅减少了这种漂移，而 GQA 与 SWA 的组合有效消除了漂移。这些发现补充了前一小节的结果，表明注意力架构不仅决定了解码能耗如何随初始上下文长度扩展，还决定了它在整个生成过程中如何演变。因此，高效的注意力机制既可以提高不同工作负载下的能效，也可以提高单个推理请求内的能效。

<svg id="S4.SS3.p5.pic1" height="128.42" overflow="visible" version="1.1" viewBox="0 0 477.38 128.42" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,128.42) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 122.51 C 0 125.77 2.64 128.42 5.91 128.42 L 471.47 128.42 C 474.73 128.42 477.38 125.77 477.38 122.51 L 477.38 5.91 C 477.38 2.64 474.73 0 471.47 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 104.31 L 475.41 104.31 L 475.41 5.91 C 475.41 3.73 473.65 1.97 471.47 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 21.65 112.9)"><foreignObject style="--ltx-fo-width:27.28em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="377.48"><span id="S4.SS3.p5.pic1.1" style="width:27.28em;"><span id="S4.SS3.p5.pic1.1.1"><span id="S4.SS3.p5.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">要点</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 21.65 16.47)"><foreignObject style="--ltx-fo-width:31.37em;--ltx-fo-height:5.49em;--ltx-fo-depth:0.19em;font-size:10pt;" height="78.72" overflow="visible" transform="matrix(1 0 0 -1 0 76.03)" width="434.07"><span id="S4.SS3.p5.pic1.2" style="width:31.37em;"><span id="S4.SS3.p5.pic1.2.1"><span id="S4.SS3.p5.pic1.2.1.1" style="--ltx-fg-color:#000000;">注意力架构影响解码能耗在上下文长度和 token 生成两个维度上的行为。MHA 模型表现出随着 token 生成过程中 KV cache 扩展而增加的能耗，GQA 大幅减少了这种效应，而 GQA 结合 SWA 在整个生成过程中保持几乎恒定的能耗。</span></span></span></foreignObject></g></g></svg>

![Refer to caption](https://arxiv.org/html/2608.25096v1/Figures/rq4_energy_grid.png)

图 6：所有四个模型和四个上下文长度下单 token 能耗与批大小的关系。

![Refer to caption](https://arxiv.org/html/2608.25096v1/Figures/rq4_latency_grid.png)

图 7：所有四个模型和四个上下文长度下单请求延迟与批大小的关系。

表 VII：批处理对单 Token 能耗的影响 OPT-1.3B

| Context | Batch 1 | Batch 2 | Batch 4 | Batch 8 | Reduction |
| --- | --- | --- | --- | --- | --- |
| 128 | 1.5806 | 0.8209 | 0.4315 | 0.2508 | \-84.13% |
| 512 | 1.7316 | 0.8981 | 0.5125 | 0.3258 | \-81.18% |
| 1024 | 1.8379 | 0.9695 | 0.5874 | 0.4167 | \-77.33% |
| 1800 | 1.8839 | 1.0898 | 0.6950 | 0.6169 | \-67.25% |

表 VIII：批处理对单 Token 能耗的影响 Phi-3 Mini

| Context | Batch 1 | Batch 2 | Batch 4 | Batch 8 | Reduction |
| --- | --- | --- | --- | --- | --- |
| 128 | 3.8601 | 2.0081 | 1.0591 | 0.5861 | \-84.82% |
| 512 | 3.9305 | 2.1231 | 1.1809 | 0.7036 | \-82.10% |
| 1024 | 3.9699 | 2.2647 | 1.3387 | 0.9959 | \-74.91% |
| 1800 | 4.2470 | 2.5602 | 1.6466 | 1.4361 | \-66.18% |

表 IX：批处理对单 Token 能耗的影响 Gemma-2B

| Context | Batch 1 | Batch 2 | Batch 4 | Batch 8 | Reduction |
| --- | --- | --- | --- | --- | --- |
| 128 | 3.6735 | 1.8455 | 0.9334 | 0.4872 | \-86.74% |
| 512 | 3.7679 | 1.9621 | 1.0129 | 0.5439 | \-85.56% |
| 1024 | 3.8109 | 1.9965 | 1.0457 | 0.5794 | \-84.80% |
| 1800 | 3.7751 | 1.9916 | 1.0686 | 0.6217 | \-83.54% |

表 X：批处理对单 Token 能耗的影响 Mistral-7B

| Context | Batch 1 | Batch 2 | Batch 4 | Batch 8 | Reduction |
| --- | --- | --- | --- | --- | --- |
| 128 | 3.9341 | 2.0400 | 1.0421 | 0.5470 | \-86.10% |
| 512 | 4.6103 | 2.4120 | 1.2428 | 0.6667 | \-85.54% |
| 1024 | 4.1607 | 2.1694 | 1.2649 | 0.6524 | \-84.32% |
| 1800 | 4.3162 | 2.3015 | 1.1630 | 0.7576 | \-82.45% |

### IV-D 批处理对能耗和延迟效率的影响

为了评估请求批处理对推理效率的影响，我们使用批大小 1、2、4 和 8 在所有四个上下文长度和模型下测量了单 token 生成能耗和单请求延迟。图 6 和图 7 展示了相应的能耗和延迟趋势，表 VII–X 汇总了批大小从 1 增加到 8 时单 token 能耗的百分比降幅。

在所有评估模型中，批处理大幅降低了单 token 生成能耗。将批大小从 1 增加到 8 在几乎所有配置下都使能耗降低了 80% 以上。无论是基于 MHA 还是 GQA 的模型都观察到了这种改进，表明批处理是一种独立于底层注意力机制的有效优化方法。然而，不同架构的改进幅度有所不同。对于 MHA 模型，能耗降幅从上下文长度 128 时的约 84% 下降到上下文长度 1800 时的约 67%，表明随着上下文长度增加，批处理的效果会降低。相比之下，Gemma-2B 和 Mistral-7B 在所有评估的上下文长度下都保持了 82% 以上的降幅，批处理效率几乎没有下降。

两种注意力机制之间的差异可以用 KV cache 的增长来解释。在 MHA 模型中，较长的上下文需要大量内存来为每个请求存储和访问 KV cache。随着批大小增加，这种额外的内存需求限制了 GPU 并行性，降低了通过批处理获得的效率提升。GQA 通过减少键值头的数量缓解了这一瓶颈，而 GQA 与滑动窗口注意力的组合进一步限制了每个生成 token 所需的注意力计算量。因此，基于 GQA 的模型即使在长上下文工作负载下也能保持较高的批处理效率。

延迟方面观察到了类似的趋势。增加批大小在所有模型中都能持续降低单请求延迟，在上下文长度 128 时降幅约为 86–87%。与许多以牺牲执行时间为代价提高能效的优化技术不同，批处理通过提高 GPU 利用率同时改善了这两个指标。对于单个请求，GPU 的大部分计算资源处于空闲状态。并发处理多个请求可以让这些资源在请求之间共享，从而降低生成每个 token 所需的能耗以及每个请求的延迟。

总体而言，这些结果表明批处理是本研究中评估的最有效的部署级优化方法。与 GQA 或 SWA 等架构修改不同，批处理不需要对底层模型进行任何更改，可以直接应用于现有的推理系统。尽管注意力架构会影响长上下文工作负载下批处理收益的程度，但批处理在所有评估模型中都能在能效和延迟方面提供显著改进。

<svg id="S4.SS4.p6.pic1" height="125.73" overflow="visible" version="1.1" viewBox="0 0 477.38 125.73" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,125.73) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#000000;" fill="#000000" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 119.82 C 0 123.08 2.64 125.73 5.91 125.73 L 471.47 125.73 C 474.73 125.73 477.38 123.08 477.38 119.82 L 477.38 5.91 C 477.38 2.64 474.73 0 471.47 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 101.62 L 475.41 101.62 L 475.41 5.91 C 475.41 3.73 473.65 1.97 471.47 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 21.65 110.21)"><foreignObject style="--ltx-fo-width:27.28em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="377.48"><span id="S4.SS4.p6.pic1.1" style="width:27.28em;"><span id="S4.SS4.p6.pic1.1.1"><span id="S4.SS4.p6.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">要点</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 21.65 13.78)"><foreignObject style="--ltx-fo-width:31.37em;--ltx-fo-height:5.49em;--ltx-fo-depth:0em;font-size:10pt;" height="76.03" overflow="visible" transform="matrix(1 0 0 -1 0 76.03)" width="434.07"><span id="S4.SS4.p6.pic1.2" style="width:31.37em;"><span id="S4.SS4.p6.pic1.2.1"><span id="S4.SS4.p6.pic1.2.1.1" style="--ltx-fg-color:#000000;">批处理是本研究中评估的最有效的部署级优化方法。它在所有模型中都能持续改善能效和延迟，而 GQA 以及 GQA 结合 SWA 在长上下文工作负载下比 MHA 更有效地保持了这些优势。</span></span></span></foreignObject></g></g></svg>

## V 结论

本研究对四个采用根本不同注意力机制的开源语言模型的解码阶段能耗进行了系统的实证表征，在相同的硬件和测量条件下进行评估。我们的结果表明，注意力机制设计是决定解码能耗如何随上下文长度扩展的主要因素。随着上下文增加，MHA 模型表现出明显更陡峭的能耗增长，相比 GQA 和 GQA+SWA 模型更为显著。在绝对能耗方面，模型大小是主导因素，较小的模型无论采用何种注意力机制，单 token 能耗都更低。关于序列内能耗漂移，MHA 模型在生成过程中随着键值缓存（KV cache）增长表现出可测量的能耗增加，而 GQA 模型保持几乎平坦，滑动窗口注意力则完全消除了漂移。最后，批处理在所有模型和上下文长度下都能持续且显著地降低单 token 能耗和单请求延迟，使其成为已部署推理系统最具影响力的优化方法。这些发现帮助研究人员和从业者更好地理解注意力架构、模型大小和推理配置之间的权衡，使他们在生产环境中选择和部署大语言模型时能够做出更明智、更具能源意识的决策。

[^1]: S. Rahman, A. Hameed, G. Srivastava, and S. M. Danish (2026) Refactorcoderqa: benchmarking llms for multi-domain coding question solutions in cloud and edge deployment. IEEE Transactions on Services Computing. Cited by: §I.

[^2]: H. Ashraf, S. M. Danish, S. Rahman, and Z. Sattar (2025) Toward green code: prompting small language models for energy-efficient code generation. In 2025 3rd International Conference on Foundation and Large Language Models (FLLM), pp. 606–612. Cited by: §I.

[^3]: T. Brown, B. Mann, N. Ryder, M. Subbiah, J. Kaplan, P. Dhariwal, A. Neelakantan, P. Shyam, G. Sastry, A. Askell, et al. (2020) Language models are few-shot learners. Advances in Neural Information Processing Systems. External Links: [Link](https://arxiv.org/abs/2005.14165) Cited by: §I.

[^4]: A. S. Luccioni, S. Viguier, and A. Ligozat (2024) Power hungry processing: watts driving the cost of AI deployment. In Proceedings of the ACM Conference on Fairness, Accountability, and Transparency, External Links: [Link](https://arxiv.org/abs/2311.16863) Cited by: §I, §I, §II.

[^5]: C. Wu, R. Raghavendra, U. Gupta, B. Acun, N. Ardalani, K. Maeng, G. Chang, F. Aga, J. Huang, C. Bai, et al. (2022) Sustainable AI: environmental implications, challenges and opportunities. In Proceedings of Machine Learning and Systems, External Links: [Link](https://arxiv.org/abs/2111.00364) Cited by: §I, §II.

[^6]: D. Patterson, J. Gonzalez, Q. Le, C. Liang, L. Munguia, D. Rothchild, D. So, M. Texier, and J. Dean (2021) Carbon emissions and large neural network training. arXiv preprint arXiv:2104.10350. External Links: [Link](https://arxiv.org/abs/2104.10350) Cited by: §I, §II.

[^7]: S. B. M. Ali, S. M. Danish, Z. Sattar, and A. Asad (2026) Assessing the sustainability of llm inference through energy–accuracy analysis. In Proceedings of the 17th ACM International Conference on Future and Sustainable Energy Systems, pp. 627–635. Cited by: §I.

[^8]: A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, L. Kaiser, and I. Polosukhin (2017) Attention is all you need. In Advances in Neural Information Processing Systems, External Links: [Link](https://arxiv.org/abs/1706.03762) Cited by: §I, §II.

[^9]: J. Ainslie, J. Lee-Thorp, M. de Jong, Y. Zemlyanskiy, F. Lebron, and S. Sanghai (2023) GQA: training generalized multi-query transformer models from multi-head checkpoints. In Proceedings of the 2023 Conference on Empirical Methods in Natural Language Processing, External Links: [Link](https://arxiv.org/abs/2305.13245) Cited by: §I, §II.

[^10]: I. Beltagy, M. E. Peters, and A. Cohan (2020) Longformer: the long-document transformer. arXiv preprint arXiv:2004.05150. External Links: [Link](https://arxiv.org/abs/2004.05150) Cited by: §I, §II.

[^11]: S. Samsi, D. Zhao, J. McDonald, B. Li, A. Michaleas, M. Jones, W. Bergeron, J. Kepner, D. Tiwari, and V. Gadepally (2023) From words to watts: benchmarking the energy costs of large language model inference. In IEEE High Performance Extreme Computing Conference, External Links: [Link](https://arxiv.org/abs/2310.03003) Cited by: §II.

[^12]: E. J. Husom, A. Goknil, L. K. Shar, and S. Sen (2024) The price of prompting: profiling energy use in large language models inference. arXiv preprint arXiv:2407.16893. External Links: [Link](https://arxiv.org/abs/2407.16893) Cited by: §II.

[^13]: J. Stojkovic, E. Choukse, C. Zhang, I. Goiri, and J. Torrellas (2024) Towards greener LLMs: bringing energy-efficiency to the forefront of LLM inference. External Links: [Link](https://arxiv.org/abs/2403.20306) Cited by: §II.

[^14]: C. Niu, W. Zhang, Y. Zhao, and Y. Chen (2024) TokenPowerBench: benchmarking the power consumption of LLM inference. arXiv preprint arXiv:2512.03024. External Links: [Link](https://arxiv.org/abs/2512.03024) Cited by: §II.

[^15]: N. Bannour et al. (2025) Towards sustainable NLP: insights from benchmarking inference energy in large language models. In Proceedings of NAACL, External Links: [Link](https://arxiv.org/abs/2502.05610) Cited by: §II.

[^16]: A. Q. Jiang, A. Sablayrolles, A. Mensch, C. Bamford, D. S. Chaplot, D. d. l. Casas, F. Bressand, G. Lengyel, G. Lample, L. Saulnier, et al. (2023) Mistral 7B. arXiv preprint arXiv:2310.06825. External Links: [Link](https://arxiv.org/abs/2310.06825) Cited by: §II, §III-A.

[^17]: R. Pope, S. Douglas, A. Chowdhery, J. Devlin, J. Bradbury, A. Levskaya, J. Heek, K. Xiao, S. Agrawal, and J. Dean (2023) Efficiently scaling transformer inference. In Proceedings of Machine Learning and Systems, External Links: [Link](https://arxiv.org/abs/2211.05100) Cited by: §II.

[^18]: J. Chung, R. Wu, J. J. Ma, and M. Chowdhury (2025) Where do the joules go? diagnosing inference energy consumption. arXiv preprint arXiv:2601.22076. External Links: [Link](https://arxiv.org/abs/2601.22076) Cited by: §II.

[^19]: S. Zhang, S. Roller, N. Goyal, M. Artetxe, M. Chen, S. Chen, C. Dewan, M. Diab, X. Li, X. V. Lin, et al. (2022) OPT: open pre-trained transformer language models. arXiv preprint arXiv:2205.01068. External Links: [Link](https://arxiv.org/abs/2205.01068) Cited by: §III-A.

[^20]: G. Team, M. Riviere, S. Pathak, P. G. Sessa, C. Hardin, S. Bhupatiraju, L. Hussenot, T. Mesnard, B. Shahriari, A. Ramon, et al. (2024) Gemma 2: improving open language models at a practical size. arXiv preprint arXiv:2408.00118. External Links: [Link](https://arxiv.org/abs/2408.00118) Cited by: §III-A.

[^21]: M. Abdin, J. Aneja, H. Awadalla, A. Awadallah, A. A. Awan, N. Bach, A. Bahree, A. Bakhtiari, J. Bao, H. Behl, et al. (2024) Phi-3 technical report: a highly capable language model locally on your phone. arXiv preprint arXiv:2404.14219. External Links: [Link](https://arxiv.org/abs/2404.14219) Cited by: §III-A.