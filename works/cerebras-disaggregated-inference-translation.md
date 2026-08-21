---
sourceTitle: "Cerebras"
sourceUrl: "https://www.cerebras.ai/blog/disaggregated-inference"
requestedUrl: "https://www.cerebras.ai/blog/disaggregated-inference"
author: "Sarah Chieng"
coverImage: "imgs/cerebras-disaggregated-inference/img-008-deea3eb8821dfec86f2dba5bb6420a4157f30564-1750x85.png"
sourceSummary: "Cerebras powers the world's fastest AI inference on the biggest wafer chip. Cerebras CS-4 delivers up to 30x faster inference than GPUs."
adapter: "generic"
capturedAt: "2026-08-21T12:09:52.685Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "en"
title: "分离式推理：专用硬件如何重塑 AI 推理架构"
summary: "整个 AI 推理架构正在经历重构。AWS 与 Cerebras 的合作、NVIDIA 对 Groq 的收购，都指向同一方向：分离式推理。本文深入解释为什么 LLM 推理的两个阶段（预填充和解码）需要不同的硬件，以及分离式架构如何带来数量级的性能提升。"
pipelineRunId: "20260821-200529"
pipelineSource: "translate/20260821-200529/works-ready/cerebras-disaggregated-inference-translation.md"
sourceFigureCount: 8
---

# 分离式推理：专用硬件如何重塑 AI 推理架构

整个 AI 推理的运行方式正在经历重构。AWS 和 Cerebras 刚刚宣布了围绕这一方向的合作，NVIDIA 花费 200 亿美元收购 Groq 以追赶进度，Jensen Huang 在 GTC 2026 上站在舞台上，实际上验证了 Cerebras 等公司多年来一直在说的话：通用 GPU 不足以支撑大规模推理。

他们都在朝着同一方向汇聚：**分离式推理（disaggregated inference）**。如果你是在 LLM 上构建产品的开发者，这将改变你的产品运行速度、运营成本，以及产品的可能性边界。

![](imgs/cerebras-disaggregated-inference/img-001-36dede3a3f3211d6185d3f9f2c19a7f05bec8076-3070x10.png)

### 你的 GPU 在做两件完全不同的工作

当你向 LLM 发送提示词时，模型不只是"思考"然后返回文本，它在同一硬件上连续运行两个完全独立的操作。

**阶段 1：预填充（Prefill）**

模型并行处理你的整个输入提示，构建 KV 缓存（KV cache）——模型的工作记忆。这是计算密集型工作，由矩阵乘法（matrix multiplication）主导，GPU 的核心全力执行矩阵运算。

![](imgs/cerebras-disaggregated-inference/img-002-dc2182217522463ff58c899091b8930b0ad6aa77-2016x11.png)

**阶段 2：解码（Decode）**

现在模型逐个 token 生成输出。因为每个新 token 都依赖前一个，这个步骤无法并行化。与预填充不同，解码阶段的瓶颈不在计算，而在内存带宽——关键变成了你能以多快的速度从内存中读取数据，而不是你有多少 FLOPs（浮点运算次数）可用。

![](imgs/cerebras-disaggregated-inference/img-003-55380df9657bae3fba60ebebbb477118a1f50968-2848x99.png)

这两个阶段对硬件的要求截然不同。预填充是计算密集型任务，受益于大规模并行计算能力；而解码则是内存带宽受限型任务，依赖极快的低延迟内存访问。

GPU 在计算密集型场景（如预填充）中表现良好。但 GPU 作为通用加速器，在需要峰值性能和规模化的情况下，并未针对解码的内存受限特性进行优化。分离式架构将预填充和解码分开处理,在保证交互性的同时大幅提升能效（**每千瓦吞吐量，throughput per kilowatt**）。

你不必在速度和规模之间做出权衡——可以向更多用户提供更多 token，同时不降低响应速度。

### 分离式推理实际意味着什么

看清问题后，解决方案几乎是显而易见的：不要在同一个芯片上运行这两个阶段。

![](imgs/cerebras-disaggregated-inference/img-004-e8463fc760b9ef2a88d2543e87950240352675d8-2908x10.png)

分离式推理将预填充和解码分配到不同的机器上。一个池处理预填充的大规模并行计算，另一个池处理解码的快速顺序内存读取。即使两个池使用相同类型的硬件，这种分离本身也能减少阶段之间的干扰并改善延迟。

![](imgs/cerebras-disaggregated-inference/img-005-821e47be2ac0d40ef9af7ed6d59c6e2a822746a2-2708x96.png)

但真正的阶跃变化来自**异构分离（heterogeneous disaggregation）**：为每个阶段匹配最适合其工作负载的硬件。在这个系统中，我们使用计算优化型系统处理预填充，使用内存带宽优化型系统处理解码。这就是我们看到最大增益的地方。

![](imgs/cerebras-disaggregated-inference/img-006-9d49f99d5ac609c2695fa7194a73165527dfa59b-2728x98.png)

这就像餐厅的厨房运作。在分离式架构之前，同一个厨师既要做备菜工作（prefill），又要现场烹饪出餐（decode）——每当来了一个大的备菜订单，所有正在制作的菜品都只能等待。有了分离式架构，你有一个备菜团队和一个出餐团队，它们并行工作，将备好的食材（KV 缓存）从一个工位传递到下一个。

结果是：预填充永远不会中断解码，每个系统都做它最擅长的事。**你获得更高的吞吐量、更低的延迟，以及显著更好的尾部延迟（tail latency）。**

### 新一代基础硬件

3 月 13 日，AWS 和 Cerebras 宣布了[分离式推理合作](https://www.cerebras.ai/blog/cerebras-is-coming-to-aws)，使这一新架构在云规模上成为现实。

架构方案：AWS Trainium 芯片处理预填充，Cerebras CS-3 系统处理解码，通过 Amazon 弹性网络适配器（Elastic Fabric Adapter，EFA）连接，并通过 Amazon Bedrock 提供服务。

![](imgs/cerebras-disaggregated-inference/img-007-20bb5c9dbad119ab5d2dd7f068c370ecbdd22fad-2736x98.png)

CS-3 内部的晶圆级引擎 3（Wafer-Scale Engine 3，WSE-3）是世界上最大的芯片：4 万亿晶体管和 90 万个 AI 优化核心集成在单个处理器上。与 GPU 不同，WSE-3 将 SRAM 直接封装在芯片上，而不是像 GPU 那样依赖片外 HBM。从数字上看，它拥有 44GB 的片上 SRAM，内存带宽达到每秒 21 PB——这大约是 **NVIDIA B200 有效内存带宽的 1,000-2,000 倍**，后者仍然依赖片外 HBM。整个芯片是一个巨大的单晶，消除了限制其他所有架构的封装和互连瓶颈。

> "通过将推理工作负载分配到 Trainium 和 CS-3 上，每个系统都做它最擅长的事。结果将是比今天可用的推理快一个数量级。" —— AWS 副总裁 David Brown

### 为什么这对开发者如此重要

**智能体变得真正响应迅速。** 一个 10 步智能体链在 50 tok/s 的速度下需要 30 多秒，在 1200 tok/s（由 Cerebras 驱动的 GPT-Codex-5.3-Spark）下，同样的链在 3 秒内完成。

**吞吐量大幅扩展。** 专用硅减少了浪费的工作，使每个系统能够以高速提供更多 token。我们预计分离式 Trainium-Cerebras 解决方案的 token 吞吐量将比聚合式解决方案提高 5 倍。这些余量不是用来限制使用，而是用来支持更多用户、更丰富的应用程序和日益复杂的智能体工作流。

**延迟尾部得到修复。** 你的 P95 是 3 秒，而中位数是 500 毫秒？那是预填充停顿。分离式架构消除了它。研究表明，在智能体工作负载上，[P95 延迟改善高达 4.5 倍](https://arxiv.org/abs/2602.12029?utm_source=chatgpt.com)。

**每个云提供商都在朝这个方向前进。** AWS 和 Cerebras、NVIDIA 和 Groq、Oracle、Azure——每个主要的 LLM 服务框架（Dynamo、SGLang、vLLM、llm-d）都已经支持分离式推理。

这种向异构分离式系统的转变也在重塑竞争格局。不再是单一供应商控制整个堆栈，不同的芯片可以在推理的每个阶段竞争。这开始削弱 NVIDIA 的端到端主导地位，并为更专业化的硬件打开了在其最强领域获胜的大门。

对开发者来说，这种竞争是一种顺风。更多参与者意味着更快的迭代，以及对你所构建的堆栈持续推动更高性能的动力。

### 你应该为之构建的世界

两年前，一切都是关于训练和谁拥有最多的 H100。那已经结束了。模型训练一次，但被查询数十亿次。**经济逻辑已经逆转。**

过去两年，推理的计算需求增长了 100 万倍，行业现在预计到 2027 年将有超过 [1 万亿美元的推理驱动基础设施支出](https://pwm.gs.com/nam/en-us/insights/markets-and-investing/innovation-technology/the-building-blocks-behind-ai-next-wave?utm_source=chatgpt.com)。

如果你是开发者，实际的要点很简单：在未来 18 个月内，token 将变得更快。让我们为那个世界构建。
