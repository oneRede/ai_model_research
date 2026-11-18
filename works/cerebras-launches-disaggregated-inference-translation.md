---
title: "Cerebras 正式发布分离式推理：GPU 做预填充，晶圆级芯片做解码"
sourceTitle: "Cerebras Launches Disaggregated Inference"
sourceUrl: "https://www.cerebras.ai/blog/cerebras-launches-disaggregated-inference"
requestedUrl: "https://www.cerebras.ai/blog/cerebras-launches-disaggregated-inference"
sourceAuthor: "Atharva Talpade（Cerebras）"
author: "Atharva Talpade（Cerebras）"
publishDate: "2026-11-17"
type: "官方技术博客"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取 → baoyu-translate refined（全文逐段翻译 → 术语与数字核对 → 正文内联 SVG 图剥离为本地矢量图）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-18"
sourceFigureCount: 7
coverImage: "imgs/cerebras-launches-disaggregated-inference/cover-hero.png"
tags:
  - 分离式推理
  - 推理架构
  - 预填充 / 解码分离
  - 晶圆级芯片
  - 每兆瓦吞吐量
  - KV 缓存传输
pipelineRunId: "20261118-cerebras-disagg-launch"
pipelineSource: "translate/20261118-cerebras-disagg-launch/works-ready/cerebras-launches-disaggregated-inference-translation.md"
---

# Cerebras 正式发布分离式推理

*我们把 Cerebras 晶圆级引擎（Wafer Scale Engine）与 GPU 一起部署，规模化交付闪电般的极速 token。*

![](imgs/cerebras-launches-disaggregated-inference/cover-hero.png)

全世界都渴望极速（ultrafast）token。2026 年，无论是在我们的推理云上，还是通过合作伙伴，Cerebras 都看到了对快速推理的旺盛需求。为了满足这一需求，我们着手研发分离式推理：由 GPU 负责提示词处理（预填充，prefill），由 Cerebras 系统负责输出生成（解码，decode）。

这套方案现已投入生产运行，在保持 Cerebras 同等极速的前提下，每兆瓦交付的 token 数量达到原来的五倍。

我们现在可以通过 Cerebras 推理云提供更多极速 token，以满足市场需求。基础设施合作伙伴同样可以利用 Cerebras 的分离式方案，在自己的数据中心内获得更多极速 token。

再加上我们近期发布的 CS-4、大幅扩张的制造能力，以及规划中的 700 MW 数据中心容量，分离式推理将让 Cerebras 与合作伙伴在 2027 年及更远的未来交付数量多得多的极速 token。

本文涵盖以下内容：

- 为什么需要更多极速推理容量
- 为什么 Cerebras 在解码环节具有优势
- Cerebras 分离式推理的生产实测结果
- 面向基础设施合作伙伴的 Cerebras 分离式推理

### 为什么需要更多快速推理容量

Muse、Copilot、Codex 这类智能体应用正在快速扩张，它们需要高度交互式的推理来留住用户。要在电力受限的环境中满足这些应用不断增长的需求，整个行业必须显著提升每兆瓦的推理容量，同时保持让这些应用真正可用的响应速度。

![图 1](imgs/cerebras-launches-disaggregated-inference/fig-01-demand-vs-capacity.svg)

资料来源：Goldman Sachs Research，《AI Agents Forecast to Boost Tech Cash Flow as Usage Soars》，2026 年 5 月 20 日；高盛数据中心容量估算，据 Investing.com 2026 年 11 月 6 日报道。

这正是 Cerebras 投入[分离式架构](https://www.cerebras.ai/blog/disaggregated-inference-from-the-ground-up)的原因。把一个负责提示词处理的预填充加速器与负责响应生成的 Cerebras 系统配对，可以在保持 Cerebras 极速生成速度的同时，提高每兆瓦的 token 吞吐量。对推理服务商而言，这意味着在同样的电力预算下拥有更大的服务容量与更高的收入潜力。

![图 2](imgs/cerebras-launches-disaggregated-inference/fig-02-revenue-potential.svg)

### 为什么 Cerebras 在解码环节具有优势

一次推理请求包含两个主要阶段。提示词处理称为预填充，负责处理输入并产出中间模型状态；响应生成称为解码，利用该状态生成输出 token。切分推理负载的方式有很多——草稿—目标（draft–target）、注意力—FFN（attention–FFN）等等——但当目标是高度交互式推理时，把预填充与解码分开具有独一无二的优势。

![图 3](imgs/cerebras-launches-disaggregated-inference/fig-03-inference-approaches.svg)

解码是自回归的。这意味着模型一次生成一个 token，并把刚生成的 token 作为生成下一个 token 的输入。每一步都意味着要再次从内存读取模型数据，因此内存带宽至关重要。在极速推理领域，以 SRAM 为中心的芯片具备优势，因为它们可以把这些数据留在片上，读取速度快得多。Cerebras 把这一点做到晶圆级：在单颗芯片上拥有数十 GB 的 SRAM 和数十 PB/s 的内存带宽——相当于典型 GB300 GPU 的 350 倍 SRAM 容量与 5,400 倍内存带宽。这让 Cerebras 系统能够直接容纳更多并发请求和模型层，使 CS-3、CS-4 与 CS-5 以有吸引力的吞吐量达到极速。

![图 4](imgs/cerebras-launches-disaggregated-inference/fig-04-sram-vs-hbm.svg)

### Cerebras 分离式推理的生产实测结果

把针对极速解码优化的 Cerebras 系统，与适合预填充计算需求的加速器（例如 AMD Instinct GPU）配对，就能在规模化条件下交付海量极速推理。在 Cerebras 推理云的一次生产部署中，AMD Instinct GPU 处理提示词，Cerebras CS-3 系统生成响应。把提示词处理迁移到 GPU，使 Cerebras 系统得以把全部服务容量投入响应生成。在我们实测的生产部署中，与纯 CS-3 配置相比，这一组合的每兆瓦吞吐量提升到 5 倍，且 token 生成速度没有任何损失。

![图 5](imgs/cerebras-launches-disaggregated-inference/fig-05-throughput-per-mw.svg)

资料来源：2026 年 11 月 14 日，Cerebras 推理云上共享的 GPT-OSS-120B 端点，在启用分离式推理之前与之后的每兆瓦吞吐量，已按聚合式推理基线（1×）归一化。

我们计划到 2027 年底，把分离式推理推广到 Cerebras 推理云与合作伙伴部署中数百兆瓦的规模。我们的目标是提升可供客户使用的极速推理容量。

### 面向基础设施合作伙伴的 Cerebras 分离式推理

Cerebras 分离式推理方案同样是为合作伙伴采用而构建的。基础设施合作伙伴可以依据 Cerebras 提供的参考架构部署分离式推理集群，在统一的网络内把自选的预填充加速器与 Cerebras 系统共置。在软件集成方面，合作伙伴既可以对接 Cerebras 端到端分离式软件栈，也可以使用仅解码 SDK。

端到端分离式软件栈最适合追求上市速度（time-to-market）的合作伙伴，它由以下部分组成：

- 分离式推理框架：在预填充池与解码池之间路由请求，并管理副本容量与健康状态。
- 预填充引擎：使用 vLLM、SGLang 等开源推理引擎处理提示词。
- Cerebras 解码引擎：在 Cerebras 系统上生成响应。
- KV Portal 软件：通过 RDMA 在预填充引擎与解码引擎之间传输包括键值缓存在内的中间模型状态。

仅解码 SDK 最适合追求控制权的合作伙伴。借助仅解码 SDK，合作伙伴可以把自己的推理框架与预填充引擎接入 Cerebras 解码引擎与 KV Portal 软件。此外，仅解码 SDK 还提供开发辅助，例如模拟的 Cerebras 解码副本（mock Cerebras decode replica），以及与开源分离式推理框架和预填充引擎的参考集成。

![图 6](imgs/cerebras-launches-disaggregated-inference/fig-06-software-request-flow.svg)

> **译者注**：原文这张软件请求流程图是交互式的——「Trace a request」按钮可触发一次请求在线路上的流转动画。离线快照只保留首帧，因此译文以同一张静态矢量图呈现。

包括 Amazon Web Services、Fireworks AI、Gimlet Labs 与 General Compute 在内的早期访问合作伙伴，已经可以在各自的部署中使用 Cerebras 分离式方案。我们正在把访问权限扩展到更多希望为客户大规模交付极速推理的合作伙伴。

如需更详细地讨论结果、方案或部署机会，请通过[这里](https://www.cerebras.ai/contact-disagg?utm_source=google&utm_medium=form&utm_campaign=disagg&utm_id=23138663243&utm_term=%7Bkeyword%7D)联系我们。
