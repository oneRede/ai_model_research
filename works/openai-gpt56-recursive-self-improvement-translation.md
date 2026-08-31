---
sourceTitle: "OpenAI Cut GPT-5.6 Prices 80% by Having the Model Optimize Itself"
title: "OpenAI 让模型自我优化，GPT-5.6 价格降低 80%"
sourceUrl: "https://www.mindstudio.ai/blog/gpt-5-6-price-cuts-recursive-self-improvement"
author: "Luis Chavez-Mattos"
sourceSummary: "OpenAI reduced GPT-5.6 Luna pricing by 80% through recursive self-improvement, where GPT-5.6 Soul optimized its own inference infrastructure."
summary: "OpenAI 通过递归自我改进将 GPT-5.6 Luna 价格降低 80%，让 GPT-5.6 Soul 优化自身的推理基础设施。"
adapter: "generic"
capturedAt: "2026-08-31T12:00:00.000Z"
conversionMethod: "manual"
kind: "generic/article"
sourceLanguage: "en"
language: "zh-CN"
pipelineRunId: "20260831-openai-gpt56-self-optimization"
pipelineSource: "translate/20260831-openai-gpt56-self-optimization/works-ready/openai-gpt56-recursive-self-improvement-translation.md"
---

# OpenAI 让模型自我优化，GPT-5.6 价格降低 80%

> **发布日期**：2026 年 7 月 31 日  
> **作者**：Luis Chavez-Mattos（产品总监）

## 核心要点

OpenAI 将 GPT-5.6 Luna 的价格降低了 80%，现在每百万输入 token 仅需 20 美分，每百万输出 token 需 1.20 美元。GPT-5.6 Terra 价格降低 20%（每百万输入/输出 token 分别为 2/12 美元）。旗舰模型 GPT-5.6 Soul 保持价格不变，但推理速度提升 2.5 倍（成本为 2 倍）。

## 自我优化方法

这次价格下调的关键在于，OpenAI 使用 GPT-5.6 Soul 在 Codex 编码代理中分析和优化自己的生产系统。模型执行了以下操作：

### 1. 生产流量分析
模型分析了真实的生产流量模式，识别出推理流程中的性能瓶颈和优化机会。

### 2. GPU 内核重写
GPT-5.6 Soul 重写了 GPU 内核代码，将服务成本降低了 20%。这是直接的系统级优化，模型理解了底层计算架构并改进了执行效率。

### 3. 路由启发式改进
模型改进了请求分发的路由算法，优化了负载均衡策略，使请求能更高效地分配到可用的计算资源上。

### 4. 推测解码增强
通过改进推测解码（speculative decoding）流水线，token 生成效率提升了 15%。推测解码的工作原理是：
- 较小的草稿模型（draft model）提出候选 token
- 较大的验证模型快速验证这些候选
- 如果验证通过，可以一次性接受多个 token，大幅加速生成过程

### 5. 架构实验
模型持续在草稿模型架构选择上进行实验，寻找最优的效率配置。

## 成本分析：每任务成本 vs 每 token 成本

文章强调，**"每完成任务成本"（cost-per-completed-task）比单纯的 token 价格更重要**。

### 实际案例
- **Kimi K3**：虽然每 token 价格是 GPT-5.6 Soul 的一半，但完成相同任务大约需要 2 倍的 token，因此净成本相近
- 在人工分析基准测试中，**GPT-5.6 Luna Max** 每任务成本约 **6 美分**，而竞争对手的成本范围为：
  - GLM 5.2 Max: ~26 美分
  - Grok 4.5: ~50 美分
  - Claude Opus 5: ~40 美分
  - 其他模型: 高达 1.80 美元

这种差异来自于模型效率的根本不同——更智能的模型用更少的 token 完成相同的工作。

## 这是真正的递归自我改进吗？

文章明确区分了两个概念：

### 不是完全的 RSI（Recursive Self-Improvement）
这不是 AI 安全研究中担忧的那种递归自我改进——模型并没有自主重写自己的核心能力，而是在人类审查下优化部署基础设施。

### 但确实是工作中的自我改进循环
尽管如此，这**代表了一个真实可行的循环**：
1. 前沿模型识别系统中的低效之处
2. 提出修复方案
3. 测试这些方案
4. 迭代改进

这是模型参与自身优化的实际案例，虽然仍在人类监督下进行。

## 竞争格局的含义

### 领先实验室的优势循环
文章指出了一个新兴模式，可能让领先的 AI 实验室进一步拉大优势：

1. **训练昂贵的旗舰模型**（如 GPT-5.6 Soul）
2. **用旗舰模型压缩出更便宜的版本**（如 Luna、Terra）供公开发布
3. **从主力模型产生收入**
4. **再投资于下一代训练**

### Soul 的定价策略
Soul 的效率提升可能主要转化为了利润率而非价格下调，因为它是 OpenAI 的主要收入驱动力。Luna 和 Terra 的大幅降价则是为了占领更广阔的市场。

### 行业影响
这种模式意味着：
- **技术护城河加深**：拥有最强模型的实验室可以用它来优化整个技术栈
- **成本优势扩大**：自优化能力使得领先者的成本优势持续扩大
- **竞争格局固化**：追赶者不仅要在模型能力上赶超，还要在系统优化上追赶

## 技术细节

### 优化目标
- **服务成本降低**：通过内核优化实现 20% 的成本削减
- **生成效率提升**：推测解码改进带来 15% 的效率提升
- **吞吐量优化**：路由改进使系统能处理更高的请求负载

### 方法论
整个优化过程在 OpenAI 的 Codex 编码代理框架下进行，利用了：
- 生产系统的真实流量数据
- A/B 测试框架验证改进效果
- 人类专家的审查和最终批准

## 总结

这次 GPT-5.6 的价格调整不仅仅是商业策略，更展示了一种新的技术范式：**AI 模型开始参与优化自身的运行基础设施**。虽然距离完全的递归自我改进还有距离，但这已经是一个实际工作的反馈循环，模型在其中识别问题、提出解决方案并测试效果。

对于行业来说，这意味着领先者的优势可能会加速扩大——不仅因为他们有更好的模型，还因为这些模型能够持续优化整个技术栈，创造复合的竞争优势。

---

**来源**：
- [OpenAI Cut GPT-5.6 Prices 80% by Having the Model Optimize Itself](https://www.mindstudio.ai/blog/gpt-5-6-price-cuts-recursive-self-improvement)
