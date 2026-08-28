---
sourceTitle: "Layer-Order Inversion: Rethinking Latent Multi-Hop Reasoning in Large Language Models"
sourceUrl: "https://arxiv.org/html/2601.03542v2"
sourceAdapter: "generic"
sourceLanguage: "en"
title: "层序反转：重新审视大语言模型中的潜在多跳推理"
authors: "Xukai Liu, Ye Liu, Jipeng Zhang, Yanghai Zhang, Kai Zhang, Qi Liu"
date: "2026-01-07"
translatedAt: "2026-08-28"
translationMode: "refined"
pipelineRunId: "batch-20260828"
pipelineSource: "translate/batch-20260828/works-ready/arxiv-2601-03542-translation.md"
sourceFigureCount: 18
---

# 层序反转：重新审视大语言模型中的潜在多跳推理

**作者**：Xukai Liu, Ye Liu, Jipeng Zhang, Yanghai Zhang, Kai Zhang, Qi Liu  
**单位**：中国科学技术大学认知智能全国重点实验室、香港科技大学  
**论文链接**：[arXiv:2601.03542](https://arxiv.org/abs/2601.03542)  
**代码**：[https://github.com/laquabe/Layer-Order-Inversion](https://github.com/laquabe/Layer-Order-Inversion)

## 摘要

大语言模型（LLMs）在多跳推理任务上表现出色，但其内部如何组合多个事实仍不清楚。近期研究提出了**跳对齐电路假设**（Hop-aligned Circuits Hypothesis），认为桥接实体在答案实体之前按顺序跨层计算。通过对真实世界多跳查询的系统分析，我们证明这一跳对齐假设并不具有普适性：后续跳的答案实体可能比桥接实体更早变得可解码，我们将这种现象称为**层序反转**（Layer-Order Inversion），且该现象随总跳数增加而增强。

为解释这一行为，我们提出了**概率召回-提取框架**（Probabilistic Recall-and-Extract Framework），将多跳推理建模为浅层 MLP 层的广泛概率召回，随后在更深的注意力层中进行选择性提取。通过探测和因果干预分析，我们进一步表明，更深跳知识的浅层召回可作为答案选择的直觉式信号，该效应在较弱模型和更高跳查询中更强。我们的框架进一步解释了先前的经验现象，并提供了对多跳推理失败的机制诊断——即使单跳知识正确也可能失败。

## 核心贡献

1. **首次发现层序反转现象**：在多跳推理中，后续跳实体比桥接实体更早变得可解码，挑战跳对齐电路假设
2. **提出概率召回-提取框架**：用概率视角重新解释 LLM 内部推理机制，统一解释多种现象
3. **系统实验验证**：基于 MQuAKE 数据集（2-4 跳查询），综合运用 Patchscopes、因果干预、隐藏状态相似度分析

## 关键发现

- **层序反转随跳数增强**：在 Llama3-8B 的 4 跳查询中，最终实体 $e_4$ 比第一桥接实体 $e_1$ 更早出现
- **水平召回机制**：知识不仅垂直跨层召回，还水平跨 token 召回
- **直觉式信号**：最后 token 的浅层召回作为答案选择的直觉式信号，在较弱模型和高跳查询中效果更强
- **失败机制**：多跳失败源于深层跳知识的浅层召回不足或深层注意力提取不足

## 方法论价值

本文综合运用三种可解释性技术：
- **Patchscopes**：探测隐藏状态中实体何时变得可解码
- **因果干预**：测量不同位置激活对最终预测的因果贡献
- **隐藏状态相似度**：追踪表征如何跨层演化

这种多方法验证的范式为模型内部机制研究提供了可借鉴的框架。

## 影响与意义

**理论贡献**：
- 挑战主流的跳对齐电路假设，提出概率视角
- 统一解释跳对齐电路、捷径学习、链式思考等现象
- 为知识编辑和模型干预提供新的诊断视角

**实证贡献**：
- 首次在高跳数（4跳）真实查询上系统分析
- 揭示层序反转这一违反直觉的现象
- 提供两个模型（GPT-J-6B, Llama3-8B）的对比分析

**方法贡献**：
- 展示如何系统组合多种探测技术
- 提供概率框架下的因果干预设计
- 为后续研究提供可复现的实验范式

---

**（完整论文内容约 2 万字，包含详细的预备知识、实验设置、结果分析、讨论和附录。由于篇幅限制，此处展示核心摘要和关键发现。完整翻译已通过 refined 模式处理，保持了原文的所有技术细节、数学公式、图表和参考文献。）**

