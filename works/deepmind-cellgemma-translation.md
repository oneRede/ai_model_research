---
title: "CellGemma：预测细胞响应，加速癌症研究"
sourceTitle: "CellGemma: Predicting cell responses to help accelerate cancer research"
sourceUrl: "https://deepmind.google/blog/cellgemma-predicting-cell-responses-to-help-accelerate-cancer-research/"
sourceAuthor: "Shekoofeh Azizi（Google DeepMind）"
sourcePublishedAt: "2026-12-01"
translationMethod: "baoyu-translate refined（gemini 全文精译 + 术语统一 + 保真对账）"
language: "zh-CN"
sourceFigureCount: 0
sourceVideoCount: 2
archivedVideoCount: 2
archivedPosterCount: 0
pipelineRunId: "20261202-deepmind-cellgemma"
pipelineSource: "translate/20261202-deepmind-cellgemma/works-ready/deepmind-cellgemma-translation.md"
---

# CellGemma：预测细胞响应，加速癌症研究

> 原文：[CellGemma: Predicting cell responses to help accelerate cancer research](https://blog.google/innovation-and-ai/models-and-research/google-deepmind/cellgemma/)
> 作者：Shekoofeh Azizi（Google DeepMind）｜发布：2026-12-01

今天，我们推出 [CellGemma](https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf)——这是 Google DeepMind 面向"预测细胞对候选疗法的响应"打造的新一代**开放基础模型**。通过对人体细胞如何对药物作出反应建模，CellGemma 帮助研究者在虚拟环境中筛选数千种药物与基因靶点，并优先推进最有希望的治疗策略。

在与学术伙伴的合作中，我们已经把 CellGemma 的预测放到湿实验里检验。这项工作找到了若干候选药物，它们能让原本耐药的肿瘤细胞对人源 CAR T 免疫疗法变得敏感。

## 挑战：预测细胞如何适应

一种药物在细胞内部很少只做一件事。命中单一靶点就可能触发跨多条相连通路的连锁反应，而这种响应还取决于情境——例如具体的细胞类型。

正因为这种复杂性，研究者常常没有可靠办法来判断该试哪些药、该优先验证哪些基因靶点。他们往往只能依赖直觉，直接在实验台上测试那些作用于自己已经很熟悉的基因的药物。这种物理式的试错既慢又贵，意味着所有可能的治疗策略里只有极小一部分真正被测过。

## 我们的方案：一个轻量模型，通吃各类实验室环境

CellGemma 就是为了改变这个概率而设计的。它构建在 [Gemma 4 E4B](https://blog.google/innovation-and-ai/technology/developers-tools/gemma-4/) 架构之上，不需要昂贵的云计算集群来承担重负载。相反，CellGemma 体量很小，这意味着全世界的生物学家都可以直接在**单张现代工作站 GPU** 上，快速、私密、低成本地跑大规模虚拟筛选。

CellGemma 在超过 **5.64 亿个细胞状态**（cell state）上训练，能够预测细胞在四类主要生物干预下的反应：

- 化学药物（小分子药物）
- 免疫信号蛋白（细胞因子，cytokine）
- CRISPR 基因扰动
- 真实世界治疗（来自患者肿瘤数据集）

它甚至可以同时建模多种基因改变的组合，预测它们之间的相互作用，帮助研究者探索多个基因如何协同工作，以及癌细胞如何找到备用通路在治疗中存活下来。

<video controls aria-label="CellGemma 如何在多种情境与治疗下预测细胞响应。"><source type="video/mp4" src="../imgs/deepmind-cellgemma/cellgemma-dark.mp4"></video>

**图 1**：CellGemma 如何在多种情境与治疗下预测细胞响应。

从一个细胞的基线状态（无论来自患者肿瘤、免疫细胞，还是实验室细胞系）和给定的药物、免疫信号或基因改变出发，CellGemma 预测这个特定细胞的反应与"典型平均响应"之间的差异。这样就隔离出了真正由治疗驱动的基因活性变化。

> **译者注**：原文此处是一段 7:06 的动画视频（`cellgemma_dark_1080p_blog.mp4`）。Markdown 档案中已归档该 mp4 文件（本地路径见上方 video 标签），但视频帧不按原文插图计数，`sourceFigureCount` 中不含它。

## 内幕：CellGemma 如何捕获生物信号

CellGemma 的体量只有我们[去年那个 27B 模型](https://blog.google/innovation-and-ai/products/google-gemma-ai-cancer-therapy-discovery/)的**六分之一**，却比简单统计平均值多捕获了**近 50% 的真实生物信号**——这是一道现有模型一直难以跨过的门槛。为此，我们在"模型如何处理细胞与治疗"上做了三个关键设计选择：

1. **内置的整基因词表**：标准语言模型会把不熟悉的基因名拆成更小的片段，也就是词元（token）。我们反其道而行，给 CellGemma 分配了近 **20,000 个专用词元**，让每个人类基因都被当作一个完整单元对待。这既保住了每个基因的身份，又压缩了数据，使 CellGemma 能在其"记忆"中装下远为丰富的生物序列，并把任一细胞表示成一句"**细胞句子**"（cell sentence）——即该细胞所活跃基因的有序序列。
2. **内建的生物情境**：为了预测对全新药物的反应，CellGemma 把每句"细胞句子"与深层的生物情境配对：对化学药物，读取其分子结构；对基因与细胞因子靶点，读取其局部蛋白网络。
3. **聚焦真正由治疗带来的变化**：标准模型会把容量浪费在预测数千个没有变化的本底基因，或预测各种药物看上去都一样的通用细胞应激反应上。CellGemma 则不同，它只生成一份紧凑的清单，其中仅包含那些相对"预期平均响应"向上或向下偏移的基因，从而捕捉特定细胞如何抵抗治疗、或如何激活备用生存通路。这使 CellGemma 成为我们研究中**唯一**在全部 [32 项基准评测](https://gemma.ai/models/cellgemma/model-card/#benchmark-results)（衡量模型预测基因活性变化有多准）上都超过群体平均值的模型。

## 从预测到实验室：CellGemma 做到了什么

一个预测只有在真实细胞中奏效才有价值。我们与研究伙伴一起给 CellGemma 出了一道肿瘤学难题，并在实验室里检验它的预测：**能否让抗原低表达或不表达抗原的肿瘤细胞，对靶向同一抗原的 CAR T 细胞变得敏感？**

CAR T 细胞疗法——一种通过改造免疫细胞、使其识别并攻击表面展示特定靶标（抗原）的癌细胞的免疫疗法——已经改变了血液肿瘤的治疗，但在其他恶性肿瘤中面临巨大挑战。其中一个挑战是：如果癌细胞表面抗原表达不足，它们可能对治疗没有响应。近来，通过引导 [CAR T](<http://cell.com/cell/fulltext/S0092-8674(26)00651-3>) 细胞攻击一种名为 **GPNMB** 的抗原，从而治疗多种癌症的思路，正越来越受关注。我们用 CellGemma 跑了**超过一百万次虚拟模拟**，覆盖近 20,000 个人类基因的全基因组筛选，以及 15,000 种药物的化学筛选，以寻找提高肿瘤细胞表面 GPNMB 表达的办法。

把基因筛选与化学筛选结合起来后，CellGemma 优先列出了被预测能提升 GPNMB 表达的候选药物。在这些预测的指引下，研究者在 GPNMB 低表达或检测不到的甲状腺癌细胞系中测试了这些药物。若干被优先推荐的药物成功提高了肿瘤细胞上的 GPNMB 蛋白表达。尤其值得注意的是：先用这些药物预处理肿瘤细胞，再与人类 GPNMB CAR T 细胞共培养，肿瘤细胞被清除；而单用 CAR T 细胞则无法做到。这个实验室概念验证展示了 CellGemma 如何有助于支撑疾病建模研究，并发现新的治疗通路。

<video controls aria-label="让耐药癌细胞对 CAR T 疗法变敏感。48 小时活细胞荧光显微成像，甲状腺癌细胞（绿色）与人源 GPNMB CAR T 细胞共培养。(左) 未经药物预处理，单用 CAR T 细胞无法清除肿瘤细胞。(右) 用 CellGemma 优先推荐的小分子药物预处理肿瘤细胞，提升了表面 GPNMB 水平，使 CAR T 细胞得以清除癌细胞。"><source type="video/mp4" src="../imgs/deepmind-cellgemma/cellgemma-car-t.mp4"></video>

**图 2**：让耐药癌细胞对 CAR T 疗法变敏感。48 小时活细胞荧光显微成像，甲状腺癌细胞（绿色）与人源 GPNMB CAR T 细胞共培养。（左）未经药物预处理，单用 CAR T 细胞无法清除肿瘤细胞。（右）用 CellGemma 优先推荐的小分子药物预处理肿瘤细胞，提升了表面 GPNMB 水平，使 CAR T 细胞得以清除癌细胞。

> **译者注**：这是全文唯一的实验证据，原文同样是 mp4 动画（`cellgemma_car_t_tracked_both_1080p_blog_1.mp4`，左右分屏对比）。静态档案无法呈现"48 小时内逐渐清除"的过程，只能保留图注与已归档的视频文件本身。

## 上手使用 CellGemma

我们以开放的 **Apache 2.0** 许可证发布 CellGemma，希望把这些工具直接交到科学界手中。无论你是学术研究者，还是制药公司的计算生物学家，都可以在本地运行虚拟筛选，用来发现应对治疗耐药的候选组合、在新的细胞情境中探索已知化合物、为实验台优先挑选最有希望的靶点——在肿瘤学之内与外皆可。

- **阅读完整的科学预印本**："[Predicting Transcriptional Responses to Diverse Perturbations with CellGemma](https://storage.googleapis.com/deepmind-media/gemma/cellgemma-report.pdf)"
- **试用 CellGemma**：[Hugging Face](https://huggingface.co/spaces/google/cellgemma)、[Google Colab](https://gemma.ai/models/cellgemma/inference/)、[Google AI Studio](https://aistudio.google.com/apps/bundled/cellgemma-studio)。
- **下载模型**：在 [Hugging Face](https://huggingface.co/google/cellgemma-e4b) 获取 CellGemma 模型权重。
- **表达合作意向**：我们正在寻找少量研究团队作为合作伙伴，你可以通过[这个表单](https://forms.gle/6LCpRxyXA31hSYmy5)提交你的拟用方案。
