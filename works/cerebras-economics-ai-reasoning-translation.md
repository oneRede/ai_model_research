---
# 原始元数据（source 前缀）
sourceTitle: "The Economics of AI Reasoning"
sourceUrl: "https://www.cerebras.ai/blog/the-economics-of-ai-reasoning"
sourceAuthor: "Sherif Cherfa"
sourceCoverImage: "imgs/cerebras-economics-ai-reasoning/img-007-c7efc74603e2c5b3261225771ea629b1522dcce8-1536x10.png"
sourceSummary: "Reasoning boosts AI accuracy, but at a steep cost. Explore test-time compute, agent performance, speed tradeoffs, and when thinking hurts."
sourceLanguage: "en"

# 翻译元数据
title: "AI 推理的经济学：何时「思考」反而拖累性能"
author: "Sherif Cherfa"
translator: "AI 翻译"
translatedAt: "2026-08-21"
categories: ["推理优化", "成本优化", "性能分析"]
tags: ["reasoning", "test-time compute", "AI agent", "性能优化", "经济学"]

# 保持原有字段
adapter: "generic"
capturedAt: "2026-08-21T10:28:29.306Z"
conversionMethod: "defuddle"
kind: "generic/article"

# 流水线追踪
pipelineRunId: "20260821-182722"
pipelineSource: "translate/20260821-182722/sources/cerebras-economics-ai-reasoning/source.md"

# 图片统计
sourceFigureCount: 7
---

# AI 推理的经济学：何时「思考」反而拖累性能

![](imgs/cerebras-economics-ai-reasoning/img-001-a091cc5d4a1744213b4bac7642aab5a3f53406f1-1259x70.png)

OpenAI 在 2024 年向公众发布了全球首个推理模型 o1，紧随其后的是 DeepSeek-R1 和 o3。

到 2025 年，几乎所有模型（无论来自哪里、是否开源）都已支持推理功能。

推理能力、「思考」、「琢磨」、「计算」等说法，在大语言模型（LLM）刚开始探索工具使用时，都是一种**力量倍增器**（**军事术语，指成倍提升效能的因素**）。o1 和 o3 能够在问题上「琢磨」数小时，然后返回基本准确的答案。

这项能力在技术上称为「[**测试时计算**](https://openai.com/index/learning-to-reason-with-llms/)」（test-time compute），本质上是投入更多计算时间来提高输出准确性——模型会生成 token（**词元，LLM 的基本处理单位**）来与自己争论和质疑自己，然后才给用户答案。

与此同时，基准测试逐渐饱和，AI 在结构化输出方面表现更好——也就是「工具调用」（tool calling）——技术前沿已从类聊天体验转向能够代表你行动的智能体（agent）。

智能体任务更看重模型快速且精确地链式调用工具的能力，而推理有时会妨碍这一点。模型思考得越久，在需要压缩上下文之前，留给工具调用的空间就越少。

![](imgs/cerebras-economics-ai-reasoning/img-002-4a51c931e174fbbe6c71020e7cd3010f35a03ffd-1148x11.png)

鉴于一年内取得的巨大进展，确定推理的成本及其对性能的影响并不简单。

从数据来看：

- 技术性提示词的 token 消耗增加了 **6 倍**
- 完成时间延长了 **7-11 倍**
- 启用推理带来 **10-20% 的性能提升**

### 推理有哪些类型

- [**交错思考**（Interleaved thinking）](https://platform.minimax.io/docs/guides/text-m3-function-call)：当前的标准做法。LLM 在工具调用之间思考，决定下一步如何行动，权衡上下文历史与下一个决策。
- [**自适应推理**（Adaptive reasoning）](https://arxiv.org/abs/2511.10788)：模型经过训练，自主决定推理的深度。
- [**可配置推理**（Configurable reasoning）](https://www.promptingguide.ai/guides/reasoning-llms#reasoning-llm-usage-tips)：用户可以在不同级别（低、中、高）之间选择。

### 推理擅长什么

LLM 能在运行时使用更多计算资源，从而提高准确性。具体做法是生成 token 来「探索」主题。例如，你可能会看到类似内心对话的内容——模型质疑自己、考虑替代方案，甚至向自己重复计划的想法。这是模型试图构建自己的上下文窗口，以提高成功率。

这也是我们教它如何交织部分相关概念的机会，比如苏格拉底式提问、反复检查自己的工作或提前规划。

所有这些对于需要一系列精确步骤的任务来说都极具价值：

- 复杂的单次挑战
- 谜题、数学、逻辑
- 冲击基准测试目标

增加思考预算（thinking budget）确实能提升模型性能。看一个例子：GPT-5.5（xHigh）比 GPT-5.5（low）高出大约 10%，而 GPT-5.5（low）又比 GPT-5.5（无推理）高出接近 10%。

![](imgs/cerebras-economics-ai-reasoning/img-003-986b7e1ed59f0abb6893b276793b1d7e563c5e52-1103x49.png)

小型开放权重模型同样如此。例如，启用推理的 Qwen-3.6-27B 和 Gemma-4-31B，都击败了去年的 SOTA（**State of the Art，最先进水平**）Sonnet-4（启用推理）。

![](imgs/cerebras-economics-ai-reasoning/img-004-7b61673dcec50d64316f802822c15b0395a202b3-1023x58.png)

平均而言，最大无上限推理能将编码和智能体基准测试的性能提升大约 20%；不过，你需要花费的输出 token 数量是关闭推理时的 5-10 倍（很贵！）。

![](imgs/cerebras-economics-ai-reasoning/img-005-8680955ba548df286fe3d6859a4488158628b5b9-1033x52.png)

### 大多数会话能从推理中获益多少？

我分析了自己使用 Codex、Claude Code、Droid 和 Pi 等智能体的 1000 多次会话，发现接近一半的提示词非常简单，不需要推理或复杂智能就能完成。

你的大多数提示词可能是这样的：

- 「在应用中找到并打开 x 文件」
- 「查看我的邮件和日历，看看今天需要做什么」
- 「定位我机器上的进程」
- 「克隆并分析这个 GitHub 仓库」
- 「下载并配置 x 资源」
- 「将这个媒体转换为另一种格式」

![](imgs/cerebras-economics-ai-reasoning/img-006-2b4628eed171f3b3840ffb856694460f30f45bb8-1254x44.png)

### 更少推理，更高速度

是时候将推理视为速度控制或成本控制开关了。Anthropic 和 OpenAI 都对其模型收取 2 倍费用以获得 1.5-2.5 倍的速度提升。如果我们只需降低 20% 的原始智能就能获得 7 倍速度提升呢？

对于像 Qwen3.6-27B 这样的模型，生成的 token 中有 87.5% 以上用于推理，这意味着我有一半时间需要支付 7 倍的必要成本。另外，在内存受限的环境中，我们获得的 KV 缓存（**键值缓存，用于加速推理的技术**）更少，这意味着更多的压缩操作，而每次压缩都会显著降低性能。

通过禁用推理，我们可以期待智能体在压缩之前运行更长时间，并且账单便宜 85%。

对于时间敏感的工作（比如获取文件、查找问题、响应事件、进行增量更新，以及将 AI 作为系统的一个组件），通常没有必要为 20% 的性能提升付出如此高昂的代价。

我推荐阅读这篇[文章](https://x.com/polynoamial/status/2064210146558136827)，了解关于 GPT-5.5 测试时计算的更多信息。

---

**译者注**：

1. **图片路径修正**：原文第 71 行图片路径缺少 `imgs/` 前缀，已在译文中补全。
2. **重复内容处理**：原文多处重复出现同一句话，疑似为图片 alt text 或抓取错误，已在译文中仅保留必要出现。
3. **发布日期**：原文未标注发布日期，从内容推测应为 2026 年初。
4. **数据来源说明**：文中关于「1000+ 会话」的统计来自作者个人实践，样本代表性可能有限。
5. **立场提示**：Cerebras 是高性能 AI 硬件厂商，快速推理是其产品优势之一，文章观点可能受此影响。