---
title: "掩码蒸馏：将思维链内化进语言模型"
sourceTitle: "Masked Distillation: Internalizing the Chain-of-Thought in Language Models"
sourceUrl: "https://arxiv.org/html/2607.22629v2"
requestedUrl: "https://arxiv.org/html/2607.22629v2"
adapter: "generic"
capturedAt: "2026-09-10T04:24:30.490Z"
conversionMethod: "defuddle"
kind: "generic/article"
sourceLanguage: "en"
language: "zh-CN"
type: "学术论文"
author: "Durgesh Kalwar, Vardhan Palod, Subbarao Kambhampati"
organization: "Arizona State University"
publishDate: "2026-06-18"
arxivId: "2607.22629"
translatedAt: "2026-09-10"
tags:
  - 知识蒸馏
  - 思维链
  - 推理优化
  - 大推理模型
  - 模型内化
pipelineRunId: "2026-09-10-arxiv-2607-22629"
pipelineSource: "translate/2026-09-10-arxiv-2607-22629/works-ready/arxiv-2607-22629-translation.md"
translationMode: "refined"
translationQuality: "A"
sourceFigureCount: 5
wordCount: 8557
---

# 掩码蒸馏：将思维链内化进语言模型

###### 摘要

大型推理模型（Large Reasoning Models, LRMs）在推理时会先生成长而显式的中间步骤链，再生成最终答案。这些中间轨迹主导了延迟、内存占用与服务成本，然而最终答案的正确性与轨迹正确性之间并无因果关系，轨迹长度也并非问题复杂度的可靠指标。这引出一个自然的问题：这些中间 token 所承载的计算，能否被内化进语言模型的参数之中，使模型能够直接（或借助短得多的中间轨迹）给出答案？我们提出掩码蒸馏（masked distillation），一种知识蒸馏框架：学生 LLM 仅以问题为条件预测解答 token，而推理教师则在以问题及其自身思维链（CoT）轨迹为条件后，对学生的回答提供反馈。我们在两种设定下实例化该框架：(i) 自蒸馏（self-distillation）设定，同一模型在思考模式下充当教师、在非思考模式下充当学生；(ii) 双模型（dual-model）设定，较大的推理教师针对解答 token 监督一个独立的、较小的非思考学生。我们将中间 token 视为推理模型用来拟合解答 token 的脚手架（scaffold），并进一步调节学生在监督下所接触的中间 token 脚手架长度，在完全内化（学生只输出解答）与完全不内化（学生在给出答案前输出完整轨迹）之间进行插值。我们通过受控实验在两个推理领域评估该框架：GSM8K（小学数学算术）与 Countdown（数字谜题搜索任务）。结果表明，完全内化的成败高度依赖于任务，并与学生在预训练期间对该任务的先前接触程度相关：在 GSM8K 上有效，而在 Countdown 上若无推理时脚手架则失败。然而，为学生模型提供少量脚手架即可在 Countdown 上弥合与自蒸馏之间的差距。任务性能从 $41.7\%$（完全掩码）提升到 $86.2\%$，基本追平教师（$87.3\%$），且推理 token 数比非掩码变体少约 $\sim$ $1.3\times$。

## 1 引言

经 RL 后训练的大型推理模型（LRMs）在数学、代码与规划基准上表现强劲，其做法是在给出最终答案之前先生成长链中间 token。这些轨迹虽然提升了任务性能，却也显著增加了推理成本。LRM 将大部分生成预算花在中间 token 而非答案上，推理延迟、KV 缓存占用与能耗都随轨迹长度近似线性增长。在部署规模下，这正是服务这些模型的主要成本。

已有大量工作试图通过在 RL 后训练阶段加入长度控制目标来降低 LRM 的成本 \[L1 [^2]、CoT-Valve [^17]、O1-Pruner [^16]、Kimi-1.5 式长度惩罚奖励 [^25]、GFPO [^23]、[^3]\]。这些方法奖励更短的轨迹，但模型在推理时仍会产出显式轨迹，节省幅度受限于轨迹能短到什么程度。中间轨迹能提升性能这一事实已广为人知，但其原因仍不甚清楚。我们近期的研究表明，轨迹正确性与最终答案正确性之间不存在因果联系 [^26] [^13] [^4]，轨迹长度也与所求解问题实例的计算复杂度无关 [^19]。这些发现引出一个问题：既然模型的推理与其解答之间没有因果联系，模型是否还有必要显式生成这些 token？这些中间 token 所承载的计算能否被内化进语言模型的参数？

近期一系列与自蒸馏相关的工作表明，可以利用知识蒸馏训练语言模型内化额外的上下文 [^12] [^21]。从更大、更强的教师蒸馏到更小学生的总体思想本身已相当成熟 [^9] [^1]；[^12] 与 [^21] 更进一步，表明即使教师与学生是同一模型，教师对额外上下文（专家示范或环境反馈）的访问能力也可以迁移进学生的参数中。在 LRM 出现之前，已有工作研究思维链（CoT）token 能否被内化进模型参数。[^24] 提出了上下文蒸馏（context distillation），表明可以从一个经 CoT 提示的自身版本，将 T5-small 蒸馏为一个直接作答、能解算术问题的模型。[^8] 通过基于知识蒸馏的隐式思维链（ICoT-KD）对其加以推广，[^7] 随后提出逐步内化（ICoT-SI），逐阶段移除中间 token，从而将教师的推理逐步压缩进学生的隐状态。这些方法的一个共同特点是：只要训练设置得当，通常可以在提升推理效率的同时保持分布内准确率。然而，额外训练成本与推理节省之间的权衡尚未得到充分研究。更重要的是，由此得到的学生能否泛化仍是一个未解问题。

在 [^10] [^21] [^12] 的基础上，我们利用知识蒸馏将中间 token 所承载的信息内化进学生的参数。我们提出掩码蒸馏，一种知识蒸馏框架：学生模型仅以问题为条件预测解答 token，而教师在以问题及其 CoT 轨迹为条件后，对学生的回答提供反馈。我们在两种设定下实例化该框架：(i) 自蒸馏设定，同一模型在思考模式下充当教师、在非思考模式下充当学生；(ii) 双模型设定，一个推理模型针对解答 token 监督一个独立的非思考模型。我们将中间 token 视为推理模型用来拟合解答 token 的脚手架，并进一步研究 $\alpha$ -后缀掩码蒸馏变体：学生内化教师中间轨迹的 $(1-\alpha)$ *前缀*，并在推理时被训练为生成轨迹剩余的 $\alpha$ 比例*后缀*以及解答 token。

本研究探讨以下研究问题：

- RQ1. 通过掩码蒸馏，学生模型能否内化教师推理 token 中蕴含的信息，在提升推理效率的同时达到相近的任务性能？
- RQ2. 若掩码蒸馏学生未能达到与教师相近的任务性能，提供额外脚手架（以推理时输出的中间 token 数衡量）能否提升任务性能？其与推理成本的权衡如何？
- RQ3. 内化中间 token 是否会导致分布外（OOD）任务性能下降？提供额外脚手架能否帮助学生维持 OOD 性能？
- RQ4. 训练目标是否重要？具体而言，我们能否向学生提供不同的脚手架，以及能否通过对教师 rollout（采样轨迹）进行监督微调来取得类似结果？

我们在两个领域开展大量实验——数学（GSM8K，以 MATH-500 与 AIME-25 作为分布外切分）与 Countdown（以目标范围偏移与搜索深度偏移作为分布外切分）——并在*自蒸馏*与*双模型*两种设定下进行。通过扫描后缀脚手架参数 $\alpha\in\{0,0.3,0.5,0.7,1.0\}$，结果表明完全内化中间 token 所蕴含信息的能力取决于任务：在基础学生对领域有先前接触的 GSM8K 上成功，而在 Countdown 上失败。然而，结果表明 $\alpha$ -后缀脚手架能以适度的代价弥合这一差距；例如，在 Countdown 的自蒸馏中采用 $\alpha=0.3$，可将准确率从 $41.7\%$（完全掩码）提升到 $86.2\%$，基本追平教师（$87.3\%$），且推理 token 相对非掩码变体缩减约 $\sim$ $1.3\times$。在分布外任务中，采用各种脚手架范式训练的模型在目标范围偏移下能干净地迁移；在自蒸馏设定下，它们在搜索深度偏移下比非掩码变体泛化得更好。这些发现确立后缀脚手架为一个可控维度，可沿其调节准确率与推理成本之间的权衡，而最优操作点由任务以及师生能力差距决定。

本文其余部分组织如下。第 2 节介绍知识蒸馏技术的背景。第 3 节给出掩码蒸馏框架。第 4 节详述实验设置。第 5 节报告 GSM8K 与 Countdown 上的结果，并讨论其对脚手架–泛化权衡的启示。

## 2 背景

### 2.1 知识蒸馏

传统上，知识蒸馏是一种框架：其中存在一对师生模型，学生模型通过最小化二者输出分布之间的散度来学习模仿教师的行为。该框架最早由 [^10] 提出，用于将知识从集成模型或高度正则化的大模型迁移到一个更小的蒸馏模型中。在自回归模型的语境下，知识蒸馏已被广泛研究，用于训练较小的语言模型模仿较大的教师 LLM 的输出。令 ${\theta}$ 表示学生模型的参数，$p_{S}^{\theta}$ 表示学生模型的策略，其关于 ${\theta}$ 可微。记输入–输出对数据集为 $(X,Y)$。对于散度 $D$，我们将 $p_{T}$ 与 $p_{S}$ 的 token 级分布之间的差异定义为

$$
D_{p_{T}\parallel p^{\theta}_{S}}(y\mid x):=\frac{1}{L_{y}}\sum_{n=1}^{L_{y}}D\!\left(p_{T}(\cdot\mid y_{<n},x)\;\middle\|\;p^{\theta}_{S}(\cdot\mid y_{<n},x)\right),
$$

文献中研究了众多 KD 变体，这些变体之间的区别在于：训练期间能否访问教师的概率分布 $p_{T}$，以及目标 $Y$ 的来源。

- 序列级 KD：[^14] 若训练期间无法访问 $p_{T}$，且输出 $Y$ 是在输入 $X$ 上从教师采样的，则通过监督微调训练学生模型最大化高概率教师序列的似然。
- 监督 KD：[^10]、[^20] 训练学生模型模仿教师模型的下一 token 概率分布。在数据集 $(X,Y)$ 上的损失 $L_{\mathrm{SD}}(\theta)$ 计算为
	$$
	\min_{\theta}\;L_{\mathrm{SD}}(\theta):=\mathbb{E}_{(x,y)\sim(X,Y)}\left[D_{\mathrm{KL}}\!\left(p_{T}\;\middle\|\;p^{\theta}_{S}\right)(y\mid x)\right].
	$$
- 在线策略 KD：MiniLLM [^9]、GKD [^1]，通过从学生模型生成回答来进行在线策略知识蒸馏。
	$$
	\begin{split}L_{\mathrm{GKD}}(\theta)&:=\mathbb{E}_{x\sim X,\;y\sim p^{\theta}_{S}(\cdot\mid x)}\left[D_{\mathrm{KL}}\!\left(p_{T}(\cdot\mid y_{<n},x)\;\middle\|\;p^{\theta}_{S}(\cdot\mid y_{<n},x)\right)\right]\end{split}
	$$
	[^1] 的作者表明，在线策略 KD 在前向 KL、反向 KL 与 JSD 等不同 KL 散度变体下均表现良好。序列级 KD 与监督 KD 存在分布不匹配问题：训练时看到的输出序列与学生推理时生成的序列不一致。GKD 中的在线策略训练有效地解决了这一缺陷。

## 3 掩码蒸馏

![Refer to caption](imgs/arxiv-2607-22629/img-001-masked_distillation_framework_latest-drawio.png)

图 1：掩码蒸馏框架概览。阶段 1，中间 token 收集（上）：对每个输入问题 $x \sim \mathcal{D}$，我们从教师 $\pi^{T}$ 采样一个回答。回答形式为 <think>(ITs)</think><answer>(STs)</answer>，我们从中提取中间 token（ITs）与解答 token（STs）。阶段 2，训练（下）：非思考学生 $\pi^{S}_{\theta}$ 仅以问题为条件，而冻结的教师则以问题连同阶段 1 中前 $(1-\alpha)$ 比例的 ITs 为条件。参数 $\alpha$ 控制学生在推理时被监督输出多少中间轨迹：学生被训练为复现教师中间轨迹的最后 $\alpha$ 比例以及解答 token。学生的下一 token 分布 $P$ 通过在线策略反向 KL 损失 $\mathbb{E}_{y\sim P}[\log P/Q]$ 与教师的分布 $Q$ 匹配，该损失在学生采样的 token 上计算；梯度只更新学生。当 $\alpha=0$ 时，该变体退化为完全掩码蒸馏；当 $\alpha=1$ 时退化为非掩码蒸馏。当教师与学生为同一模型时，即为自蒸馏设定；当教师是较大的思考模型、学生是较小的非思考模型时，即为双模型设定。

我们提出一种知识蒸馏框架，称为*掩码蒸馏*，它将推理模型 $\pi^{T}$（教师模型）的中间 token（IT）生成过程（即所谓推理过程）内化进一个非思考学生模型 $\pi^{S}$。目标是将教师的推理压入学生的参数，使得在推理时，学生仅以输入问题为条件直接生成解答 token，而自身不输出任何中间 token。这使推理显著更高效、更廉价，因为中间计算已在蒸馏期间被内化进学生的内部表示。具体而言，学生被训练为模仿教师在输入问题 $x$ 与教师自身生成的中间 token 条件下的分布，即 $\pi^{T}(\,\cdot\mid x,\mathrm{ITs})$。

我们考虑*掩码蒸馏*的两种设定：*自蒸馏*与*双模型*设定。在*自蒸馏*设定中，同一模型同时充当教师与学生：教师运行于思考模式并生成中间 token，学生运行于非思考模式并被训练为直接产出最终解答。在*双模型*设定中，较大的推理模型充当教师，针对解答 token 的生成监督一个独立的、较小的非思考学生。除非另有说明，我们用术语*掩码蒸馏*泛指该框架，仅在必要时才明确区分这两种设定。

图 1 展示了掩码蒸馏框架的概览。在阶段 1，我们为每个问题 $x\in\mathcal{D}$ 收集中间 token：从教师模型采样一个回答，并提取 <think> 与 </think> 标签之间的片段作为 ITs；在阶段 2，我们通过最小化学生分布 $\pi^{S}_{\theta}(\,\cdot\mid x)$ 与教师分布 $\pi^{T}(\,\cdot\mid x,\mathrm{ITs})$ 之间的散度来训练学生模型，其中教师以 $x$ 连同其在阶段 1 生成的 ITs 为条件，而学生仅以 $x$ 为条件。掩码蒸馏目标是在学生采样的回答上计算的、学生与教师下一 token 分布之间的反向 KL 散度。损失定义为

$$
\displaystyle\mathcal{L}_{\mathrm{MD}}
$$

$$
\displaystyle=D_{\mathrm{KL}}\!\left(\pi^{S}_{\theta}(\,\cdot\mid x,y_{<t})\,\big\|\,\pi^{T}(\,\cdot\mid x,\mathrm{ITs},y_{<t})\right)
$$

$$
\displaystyle=\mathbb{E}_{\,y^{\prime}_{t}\,\sim\,\pi^{S}_{\theta}(\,\cdot\mid x,y_{<t})}\!\left[\log\frac{\pi^{S}_{\theta}(y^{\prime}_{t}\mid x,y_{<t})}{\pi^{T}(y^{\prime}_{t}\mid x,\mathrm{ITs},y_{<t})}\right]
$$

$$
\displaystyle=\sum_{y^{\prime}_{t}\,\in\,\mathcal{V}}\pi^{S}_{\theta}(y^{\prime}_{t}\mid x,y_{<t})\;\log\frac{\pi^{S}_{\theta}(y^{\prime}_{t}\mid x,y_{<t})}{\pi^{T}(y^{\prime}_{t}\mid x,\mathrm{ITs},y_{<t})}.
$$

其中 $\mathcal{V}$ 为词表。由于教师与学生使用同一模型族，二者词表相同。

我们将掩码蒸馏与一个*非掩码*变体进行比较：在该变体中，教师与学生都仅以输入问题 $x\in\mathcal{D}$ 为条件，因此学生也会学习在输出解答之前复现教师的中间 token 生成过程。非掩码蒸馏的损失为

$$
\mathcal{L}_{\mathrm{Non-MD}}=D_{\mathrm{KL}}\!\left(\pi^{S}_{\theta}(\,\cdot\mid x,y_{<t})\,\big\|\,\pi^{T}(\,\cdot\mid x,y_{<t})\right).
$$

在*自蒸馏*设定中，由于教师与学生是同一模型，非掩码变体退化为在推理时以思考模式运行教师。

掩码蒸馏与非掩码蒸馏位于一个连续谱的两端，该连续谱控制学生在推理时复现教师推理过程的比例。在掩码蒸馏下，学生完全内化中间 token 生成过程，推理时只输出解答 token；在非掩码蒸馏下，学生像教师一样先生成中间 token，然后才给出最终答案。为探究这两个极端之间中间 token 脚手架的效果，我们进一步研究一个 $\alpha$ -后缀掩码蒸馏变体：学生内化教师中间轨迹的 $(1-\alpha)$ *前缀*，并在推理时被训练为生成轨迹剩余的 $\alpha$ 比例*后缀*以及解答 token。教师以输入问题与学生需要内化的前缀为条件，而学生仅以输入问题为条件：

$$
\mathcal{L}^{\alpha}_{\mathrm{MD}\text{-}Sfx}=D_{\mathrm{KL}}\!\left(\pi^{S}_{\theta}(\,\cdot\mid x,y_{<t})\,\big\|\,\pi^{T}\!\left(\,\cdot\,\big|\,x,\;\mathrm{ITs}_{1:\lfloor(1-\alpha)\,|\mathrm{ITs}|\rfloor},\;y_{<t}\right)\right),
$$

其中 $\mathrm{ITs}_{1:\lfloor(1-\alpha)\,|\mathrm{ITs}|\rfloor}$ 表示教师中间轨迹的前 $(1-\alpha)$ 个 token。当 $\alpha=0$ 时，该变体退化为完全掩码蒸馏（式 4）；当 $\alpha=1$ 时退化为非掩码蒸馏（式 5）。在实践中，我们报告 $\alpha\in\{0.3,0.5,0.7\}$，以在若干代表性操作点上刻画后缀预算轴。

## 4 实验设置

我们在以下领域开展实验——

1. 数学——我们使用 GSM8K 作为分布内数据集。该数据集由 [^5] 提出，包含小学数学问题，旨在评估大语言模型的推理能力。它包含 8.5K 道题，每题配有题目与答案。数据集划分为 7.5K 训练题与 1K 测试题。为检验该领域的泛化能力，我们在 AIME-25 [^18] 与 MATH-500 [^15] 数据集上作为 OOD 切分进行测试，这些数据共享相同的算术基底，但以高得多的难度对其进行考察。
2. Countdown——该领域 [^6] 是经典 24 点游戏 [^29] 的推广版本，目标是用基本算术运算（+, –, ×, ÷）组合一组输入数字以得到指定的目标数。在我们的 ID 数据集中，每道题由 3 到 4 个两位输入数字组成，目标数也是两位数。该数据集包含 9K 个样本，划分为 8K 训练实例与 1K 测试实例。对于 OOD 测试，我们有三个数据集，各自扰动一个不同的维度。*OOD-1* 保持输入基数与位数不变，但将目标偏移为一位数（*目标范围偏移*；$678$ 题）。*OOD-2* 与 *OOD-3* 保持位数不变，但分别将输入基数增加到 $5$ 与 $6$ 个数字（*搜索深度偏移*；$522$ 与 $478$ 题）。

训练细节：我们在两块各具 80 GB 显存的 NVIDIA H100 GPU 上运行所有实验，实现基于 verl 库 [^22]。在数学领域的实验中，自蒸馏设定下我们使用 Qwen3-1.7B [^27] 基座模型，其中非思考模式的模型充当学生，同一模型的思考模式充当教师。在双模型设定下，我们使用思考模式的 Qwen3-1.7B 基座模型作为教师，Qwen2-0.5B-Instruct [^28] 作为学生模型。类似地，在 Countdown 领域，我们使用 Qwen3-4B 基座模型作为教师，Qwen2-0.5B-Instruct 作为学生。掩码蒸馏损失是在完整词表上计算的、学生与教师下一 token 分布之间的反向 KL 散度。更多超参数细节见附录 A 节。

## 5 结果与讨论

图 2–5 展示了后缀脚手架掩码蒸馏变体在不同 $\alpha$ 取值下的准确率与平均回答长度，评测涵盖 GSM8K 与 Countdown 的分布内（ID）与分布外（OOD）切分。据此，我们依次回答前三个研究问题：5.1 小节回答 RQ1（完全内化教师中间 token 对分布内性能的影响）；5.2 小节回答 RQ2（增加脚手架预算能否提升任务性能及其与推理成本的权衡）；5.3 小节回答 RQ3（内化中间 token 是否损害 OOD 性能，以及脚手架能否帮助恢复）。最后，我们在 5.4 小节比较在线策略反向 KL 蒸馏与对教师 rollout 进行监督微调（RQ4）。

![Refer to caption](imgs/arxiv-2607-22629/img-002-pareto_gsm8k_in_d_alltokens_self_distill_setting.png)

(a) GSM8K（分布内）

### 5.1 完全内化教师中间 token 对分布内性能的影响

本节分析学生能否内化教师推理 token 中蕴含的信息，同时在更低推理成本下达到教师级性能。完全内化的成功程度取决于 (i) 蒸馏设定（自蒸馏 vs. 双模型）与 (ii) 任务。我们依次讨论这两种设定。

自蒸馏设定：在 GSM8K（图 2(a)）上，基础学生（非思考模式的 Qwen3-1.7B-Base）在 GSM8K 测试集上取得 $61.0\%$ 的准确率，而教师（思考模式的 Qwen3-1.7B-Base）达到 $87.9\%$。使用完全掩码蒸馏（$\alpha=0$）范式训练弥合了这一差距：学生达到 $76.0\%$ 的准确率，平均仅输出 $369.6$ 个 token，而教师为 $2398.1$ 个，推理成本降低 $6.5\times$。

在 Countdown（图 4(a)）上，基础学生（非思考模式的 Qwen3-4B-Base）在 Countdown ID 测试集上取得 $56.2\%$ 的准确率，教师（思考模式的 Qwen3-4B-Base）达到 $87.3\%$。与 GSM8K 不同，此处的完全掩码蒸馏未能弥合这一差距，完全掩码学生仅达到 $41.7\%$ 的准确率。学生的平均输出确实短得多（$96.3$ 个 token，教师为 $2499.6$ 个，缩减 $26\times$），但其分布内准确率如今低于学生的基础模型。

![Refer to caption](imgs/arxiv-2607-22629/img-003-pareto_gsm8k_in_d_alltokens_dual_distill_setting.png)

(a) GSM8K（分布内）

双模型设定：在 GSM8K（图 3(a)）上，学生（Qwen2-0.5B-Instruct）从一个更大的 Qwen3-1.7B 教师蒸馏而来，教师达到 $89.23\%$ 的准确率。基础学生在无任何蒸馏的情况下已在 GSM8K 上达到 $15.69\%$，表明 GSM8K 风格的问题很可能在其预训练分布中得到了充分覆盖。完全内化显著提升了学生相对其基础模型的性能，将准确率从 $15.69\%$ 提高到 $45.26\%$，且平均回答长度相对教师缩减 $5\times$。完全掩码学生的性能与采用非掩码蒸馏训练的模型相当，同时在推理效率上有显著提升。

在 Countdown（图 5(a)）上，学生从一个更大的 Qwen3-4B 教师蒸馏而来，教师达到 $87.3\%$ 的准确率。值得注意的是，基础学生在 Countdown 上的准确率为 $0\%$，这表明 Countdown 谜题格式很可能未在其预训练数据中得到充分覆盖。完全掩码蒸馏将学生的准确率从 $0\%$ 提升到 $34.1\%$，但与 GSM8K 双模型设定不同，学生与被训练为复现完整思考轨迹的非掩码变体（$81.1\%$）之间存在显著性能差距。完全掩码学生平均输出的回答确实短得多（$403.8$ 个 token，非掩码变体为 $3052.6$ 个，缩减 $7.6\times$）。

![Refer to caption](imgs/arxiv-2607-22629/img-004-pareto_in_d_alltokens_self_distill_setting.png)

(a) 分布内

### 5.2 提供额外脚手架（α-后缀）对任务性能与推理成本的影响

RQ1 的结果表明，完全内化并不总能达到与思考模式模型或非掩码变体相同的性能。一个自然的后续问题是：允许学生在推理时输出部分脚手架（教师中间轨迹的 $\alpha$ 比例）能否恢复这一准确率？其推理预算的代价如何？除完全掩码与非掩码变体之外，我们在两个任务上扫描 $\alpha\in\{0.3,0.5,0.7\}$，并描绘由此得到的准确率–回答长度前沿。

自蒸馏设定：在 GSM8K（图 2(a)）上，即使加入很小的后缀脚手架也能带来大部分恢复。当 $\alpha=0.3$ 时，学生达到 $83.2\%$ 的准确率，较完全掩码的 $76.0\%$ 基线提升 $7$ 个百分点，同时平均输出 $1{,}122$ 个 token。进一步增加后缀预算使准确率保持在相近区间（$\alpha=0.5$ 时为 $79.0\%$，$\alpha=0.7$ 时为 $75.2\%$），只有完整的非掩码变体（$\alpha=1.0$）在 $2{,}398$ 个 token 下达到 $87.9\%$。最高效的操作点是 $\alpha=0.3$：它产生的回答比非掩码变体短约 $\sim$ $2\times$（$1{,}122$ vs. $2{,}398$ 个 token），代价是约 $5$ 个准确率百分点（$83.2\%$ vs. $87.9\%$）。

在 Countdown（图 4(a)）上，脚手架的效果要显著得多。完全掩码基线仅达到 $41.7\%$，低于基础学生；但 $\alpha=0.3$ 跃升至 $86.2\%$，基本追平教师的 $87.3\%$。随后扫描进入平台期：$\alpha=0.5$ 时为 $87.8\%$，$\alpha=0.7$ 时为 $86.6\%$，$\alpha=1.0$ 时为 $87.3\%$，全部落在 $2$ 个百分点的区间内。因此最高效的操作点是 $\alpha=0.3$，它在相对非掩码变体缩减约 $\sim$ $1.3\times$ 推理成本的情况下恢复了教师级准确率（$1{,}871$ vs. $2{,}500$ 个 token）。

双模型设定：在 GSM8K（图 3(a)）上，完全掩码变体达到 $44.9\%$ 的准确率，非掩码变体达到 $50.3\%$。这两个端点之间仅 $5.4$ 个百分点的窄差距表明，双模型 GSM8K 设定中中间脚手架可发挥作用的余地有限：$\alpha$ -后缀变体能够弥合的残差很小，而任何非零脚手架的推理成本代价很快会超过可获得的准确率收益。

在 Countdown（图 5(a)）上，脚手架带来了渐进且显著的恢复。从完全掩码基线 $34.1\%$ 起，准确率在 $\alpha=0.3$ 时升至 $73.5\%$，$\alpha=0.5$ 时为 $84.2\%$，$\alpha=0.7$ 时为 $78.0\%$，$\alpha=1.0$ 时为 $81.1\%$。扫描的峰值是 $\alpha=0.5$，它略高于非掩码基线（$84.2\%$ vs. $81.1\%$），且该操作点的回答长度（$2{,}807$ 个 token）低于非掩码变体的 $3{,}053$。因此，双模型 Countdown 前沿不仅被后缀脚手架恢复，而且得到改进：$\alpha=0.5$ 在准确率与推理成本两方面均较非掩码变体帕累托更优。

![Refer to caption](imgs/arxiv-2607-22629/img-005-pareto_in_d_alltokens_dual_model_setting.png)

(a) 分布内

### 5.3 分布偏移下的泛化

RQ1 和 RQ2 的结果分析了分布内任务上准确率与效率之间的权衡。本节我们分析各种训练范式在分布外（OOD）设定下是否呈现相似的趋势（RQ3）。

自蒸馏设定：在数学领域（图 2(b)），MATH-500 上的后缀扫描大体遵循 GSM8K 的分布内模式。基础学生在 MATH-500 上达到 $69.0\%$，完全掩码变体（$\alpha=0$）仅达到 $66.0\%$，略低于基础学生，但每个带脚手架的变体都把准确率提升到基础模型之上：$\alpha=0.3$ 时为 $75.6\%$，$\alpha=0.5$ 时为 $76.6\%$，$\alpha=0.7$ 时为 $77.0\%$，$\alpha=1.0$（非掩码）时为 $76.6\%$。$\alpha=0.3$ 这一操作点以约 $1.7\times$ 更短的响应长度（$2{,}542$ 对 $4{,}284$ 个 token）基本找回了非掩码的全部准确率。在 AIME-25 上（图 2(c)），基础学生达到 $6.7\%$，完全掩码变体达到 $10.0\%$，带脚手架的变体则从 $16.7\%$ 到 $26.7\%$ 呈非单调分布。有趣的是，我们看到 $\alpha=0.7$ 变体的表现优于教师模型，同时在推理时更高效。

在 Countdown 上（图 4(b) 和 4(c)），后缀脚手架在目标范围偏移下能够干净地迁移，但在搜索深度偏移下呈现出更有趣的模式。在目标范围偏移下，基础学生达到 $12.5\%$，完全掩码变体达到 $18.3\%$；带脚手架的变体弥合了与非掩码之间的大部分差距，$\alpha=0.3$ 时为 $83.6\%$，$\alpha=0.5$ 时为 $82.0\%$，$\alpha=0.7$ 时为 $85.1\%$，$\alpha=1.0$ 时为 $83.5\%$。在这一偏移下，$\alpha=0.3$ 变体基本与非掩码基线持平。在搜索深度偏移下，整体准确率低得多（基础学生 $1.1\%$，完全掩码 $3.4\%$），但带脚手架的变体实际上*优于*非掩码基线：$\alpha=0.3$ 时为 $29.9\%$，$\alpha=0.5$ 时为 $32.8\%$，$\alpha=0.7$ 时为 $27.2\%$，$\alpha=1.0$ 时为 $25.7\%$。峰值 $\alpha=0.5$ 变体比非掩码高约 $7$ 个百分点，这表明在搜索偏移 OOD 下，经脚手架训练的学生比教师模型泛化得更好。

双模型设定：在数学领域（图 3(b)），没有任何蒸馏变体在 MATH-500 上显著优于基础学生。基础学生达到 $6.8\%$ 的准确率，所有蒸馏变体都落在 $6.0\%$ – $9.4\%$ 的狭窄区间内（完全掩码 $9.4\%$，$\alpha=0.3$ 时 $6.0\%$，$\alpha=0.5$ 时 $6.4\%$，$\alpha=0.7$ 时 $8.4\%$，$\alpha=1.0$ 时 $7.2\%$）。完全掩码变体在蒸馏变体中最高，但仅略高于基础学生。在 AIME-25 上（图 3(c)），包括基础学生在内的每个变体都达到 $0\%$。这些结果表明，在更难的数学基准上，Qwen3-1.7B 教师与 Qwen2-0.5B-Instruct 学生之间的能力差距足够大，以至于完全内化和后缀脚手架都无法恢复 OOD 性能：在所有情况下，学生都收敛到大致相当于基础学生的下限。

在 Countdown 上（图 5(b) 和 5(c)），后缀脚手架在目标范围偏移下能够迁移，但在搜索深度偏移下失效。在目标范围偏移下，基础学生达到 $0.0\%$，完全掩码变体达到 $15.0\%$，带脚手架的变体分别为 $65.3\%$（$\alpha=0.3$）、$76.4\%$（$\alpha=0.5$）、$73.0\%$（$\alpha=0.7$）和 $76.8\%$（$\alpha=1.0$）。$\alpha=0.5$ 变体基本与非掩码基线持平，与我们在 RQ2 中观察到的分布内帕累托最优行为一致。然而在搜索深度偏移下，准确率全面崩溃：基础学生 $0.0\%$，完全掩码 $0.0\%$，$\alpha=0.3$ 时 $0.2\%$，$\alpha=0.5$ 时 $4.0\%$，$\alpha=0.7$ 时 $3.8\%$，$\alpha=1.0$ 时 $9.2\%$。与 Countdown 的自蒸馏情形不同，在搜索深度偏移下非掩码变体是蒸馏变体中最好的，但即便如此其准确率也仅达到 $9.2\%$。

### 5.4 消融研究：提供不同类型的脚手架与训练目标

我们考察不同的脚手架是否有助于学生拟合教师的分布，以及用监督微调（SFT）替代反向 KL 知识蒸馏能否取得类似的结果。

使用教学 token 的掩码蒸馏：我们不只是让教师模型产出解答 token，还提示教师模型产出教学 token，用于连同解答 token 一起训练学生模型。这些教学 token 的长度可控，因此我们将其作为调节提供给学生脚手架数量的杠杆。关于教学 token 及其生成方式的详细描述见附录 B.1。我们在 Countdown 领域的双模型设定下进行该消融实验。结果（参见表 1(a)）表明，以教学 token 形式提供的脚手架相比完全掩码蒸馏提升了任务性能。然而，$\alpha$ 后缀掩码蒸馏变体的任务性能高于在教学 token 上训练的模型。因此，尽管脚手架总体上有所帮助，但并非所有脚手架都同样有效。

在教师轨迹上微调：我们的结果表明，教师 token 脚手架在 SFT 下没有帮助（参见表 1(b)）。完全掩码的 SFT 学生在分布内切分上达到 $38.4\%$；$100$ 和 $1000$ -TT 变体分别达到 $38.5\%$ 和 $30.8\%$。这与反向 KL 设定形成鲜明对比，在后者中相同的脚手架扫描几乎使分布内准确率翻倍（从 $34.08\%$ 提升到 $67.25\%$ / $65.04\%$）。SFT 没有学会利用 $100$ 或 $1000$ -TT 脚手架，而反向 KL 做到了。

表 1：Countdown 上的测试准确率。一个分布内（ID）切分——$3$ – $4$ 个两位数的输入数字，目标为两位数——以及三个分布外（OOD）切分，每个切分只扰动一个维度：目标范围偏移（$3$ – $4$ 个数字，目标为一位数）和搜索深度偏移（$5$ 和 $6$ 个输入数字）。各表头下方括号中的数值给出该切分的规模 $N$。

<table><thead><tr><th></th><th>分布内</th><th colspan="3">分布外</th></tr><tr><th>方法</th><th>（3–4 个数字，2 位目标）(1024)</th><th>（3–4 个数字，1 位目标）(678)</th><th>（5 个数字）(522)</th><th>（6 个数字）(478)</th></tr></thead><tbody><tr><th>MD</th><td>34.08%</td><td>15.04%</td><td>0.00%</td><td>0.00%</td></tr><tr><th>MD (100 TTs)</th><td>67.25%</td><td>44.25%</td><td>0.57%</td><td>0.00%</td></tr><tr><th>MD (1k TTs)</th><td>65.04%</td><td>50.74%</td><td>0.96%</td><td>0.00%</td></tr><tr><th>Non-MD</th><td>81.05%</td><td>76.84%</td><td>9.20%</td><td>0.00%</td></tr></tbody></table>

(a) 反向 KL 蒸馏。

<table><thead><tr><th></th><th>分布内</th><th colspan="3">分布外</th></tr><tr><th>方法</th><th>（3–4 个数字，2 位目标）(1024)</th><th>（3–4 个数字，1 位目标）(678)</th><th>（5 个数字）(522)</th><th>（6 个数字）(478)</th></tr></thead><tbody><tr><th>Masked-SFT</th><td>38.4%</td><td>10.0%</td><td>0.0%</td><td>0.0%</td></tr><tr><th>Masked-SFT (100 TTs)</th><td>38.5%</td><td>9.9%</td><td>0.0%</td><td>0.0%</td></tr><tr><th>Masked-SFT (1k TTs)</th><td>30.8%</td><td>12.2%</td><td>0.0%</td><td>0.0%</td></tr><tr><th>Non-masked SFT</th><td>75.7%</td><td>69.3%</td><td>2.3%</td><td>0.0%</td></tr></tbody></table>

(b) 监督微调（SFT）。

## 6 结论

在这项工作中，我们研究了中间 token 所承载的计算能否被内化到语言模型的参数中。我们提出了掩码蒸馏，一个知识蒸馏框架：学生模型仅以问题为条件来预测解答 token，而教师在以问题及其自身思维链轨迹为条件后，对学生的回答提供反馈。通过将中间 token 视为推理模型用来拟合解答 token 的脚手架，我们还研究了 $\alpha$ 后缀掩码蒸馏变体：学生内化教师中间轨迹的 $(1-\alpha)$ *前缀*，并训练其在推理时生成轨迹剩余的 $\alpha$ 比例*后缀*，连同解答 token 一起输出。我们在数学和 Countdown 两个领域，在*自蒸馏*和*双模型*两种设定下进行了大量实验。通过扫描后缀脚手架参数 $\alpha\in\{0,0.3,0.5,0.7,1.0\}$，我们的结果表明，完全内化中间 token 所承载信息的能力依任务而定：在基础学生事先接触过该领域的 GSM8K 上成功，但在 Countdown 上失败。然而，我们的结果表明 $\alpha$ 后缀脚手架以适度的代价弥合了这一差距；例如，对 Countdown 的自蒸馏应用 $\alpha=0.3$，将准确率从 $41.7\%$（完全掩码）提升到 $86.2\%$，基本追平教师（$87.3\%$），同时推理 token 相对非掩码变体减少约 $1.3\times$。在分布外任务中，在各种脚手架范式下训练的模型在目标范围偏移下能够干净地迁移，而在自蒸馏设定下，它们在搜索深度偏移下的泛化优于非掩码变体。这些发现确立了后缀脚手架作为一个可控维度，可以沿其调节准确率与推理成本之间的权衡，而最优操作点由任务以及教师-学生的能力差距决定。

#### 未来工作

我们实验中的所有变体都使用相同数量的训练数据和相近数量的优化步数，考虑到掩码变体对每个问题的监督更为稀疏，这对它们而言是一个保守的设定。让各变体之间达到等效的监督量留待未来工作。此外，我们希望考察通过掩码蒸馏带来的额外训练成本与推理时节省之间的摊销权衡是否有利。最后，掩码目标与中间 token 的来源无关。当中间信号由环境反馈而非教师模型提供时，同样的配方也可适用，如 SDPO [^12]。我们计划研究中间信号的来源（教师还是环境）是否会影响我们在实验中观察到的脚手架–泛化权衡。

## 致谢

本研究部分受 ONR（N00014-25-1-2301 和 N00014-23-1-2409）、DARPA（HR00112520016）、DoD RAI（通过 CMU 分包合同 25-00306-SUB-000）的资助，以及 Qualcomm 的慷慨捐赠支持。我们也感谢 Cloudexe 提供的 GPU Catalyst Fellowship。

## 参考文献

## 附录 A 超参数细节

在我们的掩码蒸馏实验中，学生使用 $2{,}048$ 个 token 的最大提示长度和 $8{,}192$ 个 token 的最大响应长度。教师使用更长的提示长度 $10{,}000$ 个 token，因为其提示会拼接上第一阶段收集的中间 token（IT）。每个训练步使用的问题批量大小为 $16$，小批量大小为 $1$，每个问题 $8$ 条 rollout（采样轨迹）。训练时的 rollout 使用 vLLM 推理引擎在温度 $1.0$ 下采样。验证时每个问题使用一条 rollout，温度 $0.6$、top- $p=0.95$。我们使用 AdamW 优化，学习率恒定为 $1\times 10^{-5}$。

## 附录 B 什么是教学 token？

在*完全掩码*蒸馏中，第一阶段仅用原始输入问题提示教师，引出一个形如 <think>ITs</think><answer>STs</answer> 的回答，我们从中提取中间 token。在完全掩码目标（式 4）下，学生因此只学习生成解答 token。对于教学 token 变体，我们在第一阶段额外向教师传入一个明确的指令提示，要求它把自己的中间 token 总结为一个简洁的、$k\in\{100,1000\}$ 个 token 的脚手架（即*教学 token*，TT），供学生在生成解答时作为提示使用。教师的回答于是形如 <think>ITs</think><teaching>TTs</teaching><answer>STs</answer>（指令提示以及生成的教学 token 的统计量见附录）。在第二阶段，教师仍以问题、指令提示和 IT 为条件，而学生现在学习先输出教学 token，再输出解答 token。

### B.1 提示模板与教学 token 统计

在第一阶段（第 3 节），我们根据蒸馏变体，用两种模板之一提示教师，以收集中间 token。学生只接收问题；教师则接收问题本身（用于完全掩码蒸馏，$k=0$），或者接收拼接了*指令提示*的问题（用于 $k\in\{100,1{,}000\}$ 变体），该指令提示会引出教学 token。下面我们展示一个具有代表性的 Countdown 示例。

<svg id="A2.SS1.p2.pic1" height="337.52" overflow="visible" version="1.1" viewBox="0 0 650 337.52" width="650"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,337.52) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#808080;" fill="#808080" fill-opacity="1.0"><path style="stroke:none" d="M 0 3.46 L 0 334.06 C 0 335.98 1.55 337.52 3.46 337.52 L 646.54 337.52 C 648.45 337.52 650 335.98 650 334.06 L 650 3.46 C 650 1.55 648.45 0 646.54 0 L 3.46 0 C 1.55 0 0 1.55 0 3.46 Z"></path></g><g style="--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" fill-opacity="1.0"><path style="stroke:none" d="M 0.69 3.46 L 0.69 314.43 L 649.31 314.43 L 649.31 3.46 C 649.31 1.93 648.07 0.69 646.54 0.69 L 3.46 0.69 C 1.93 0.69 0.69 1.93 0.69 3.46 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 20.38 322.52)"><foreignObject style="--ltx-fo-width:38.29em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="529.83"><span id="A2.SS1.p2.pic1.1" style="width:38.29em;"><span id="A2.SS1.p2.pic1.1.1"><span id="A2.SS1.p2.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">提示模板（Countdown）</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 20.38 101.98)"><foreignObject style="--ltx-fo-width:44.03em;--ltx-fo-height:14.5em;--ltx-fo-depth:6.47em;font-size:10pt;" height="290.12" overflow="visible" transform="matrix(1 0 0 -1 0 200.64)" width="609.25"><span id="A2.SS1.p2.pic1.2" style="width:44.03em;"><span id="A2.SS1.p2.pic1.2.1"><span id="A2.SS1.p2.pic1.2.1.1" style="--ltx-fg-color:#000000;">Using the numbers [10, 8, 27, 9], create an equation that equals 14. You can use basic arithmetic operations (+, -, *, /) one or multiple times but each number can only be used once. Return the final equation in <span id="A2.SS1.p2.pic1.2.1.1.1">&lt;answer&gt; &lt;/answer&gt;</span> tags, for example <span id="A2.SS1.p2.pic1.2.1.1.2">&lt;answer&gt; (1 + 2) / 3 &lt;/answer&gt;</span>.</span></span> <span id="A2.SS1.p2.pic1.2.2"><span id="A2.SS1.p2.pic1.2.2.1" style="width:434.3pt;--ltx-bg-color:#FFFF8C;"><span id="A2.SS1.p2.pic1.2.2.1.1"><span id="A2.SS1.p2.pic1.2.2.1.1.1" style="--ltx-fg-color:#000000;">You are a teacher. First, solve the problem. Then, write a teaching explanation (approximately</span> <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\{100,\,1{,}000\}"><semantics><mrow><mo style="--ltx-bg-color:#FFFF8C;" mathbackground="#FFFF8C" stretchy="false">{</mo> <mn style="--ltx-fg-color:#000000;--ltx-bg-color:#FFFF8C;" mathbackground="#FFFF8C" mathcolor="#000000">100</mn><mo style="--ltx-fg-color:#000000;--ltx-bg-color:#FFFF8C;" mathbackground="#FFFF8C" mathcolor="#000000">,</mo><mn style="--ltx-fg-color:#000000;--ltx-bg-color:#FFFF8C;" mathbackground="#FFFF8C" mathcolor="#000000"> 1</mn><mo style="--ltx-fg-color:#000000;--ltx-bg-color:#FFFF8C;" mathbackground="#FFFF8C" mathcolor="#000000">,</mo><mn style="--ltx-fg-color:#000000;--ltx-bg-color:#FFFF8C;" mathbackground="#FFFF8C" mathcolor="#000000">000</mn> <mo style="--ltx-bg-color:#FFFF8C;" mathbackground="#FFFF8C" stretchy="false">}</mo></mrow> <annotation encoding="application/x-tex">\{100,\,1{,}000\}</annotation></semantics></math> <span id="A2.SS1.p2.pic1.2.2.1.1.2" style="--ltx-fg-color:#000000;">words) that captures the key insights and reasoning steps a student would need to solve this problem on their own. Do not show your full working—distill it into useful teaching points. Finally, give your final answer in</span> <span id="A2.SS1.p2.pic1.2.2.1.1.3" style="--ltx-fg-color:#000000;">&lt;answer&gt; &lt;/answer&gt;</span> <span id="A2.SS1.p2.pic1.2.2.1.1.4" style="--ltx-fg-color:#000000;">tags.</span></span> <span id="A2.SS1.p2.pic1.2.2.1.2"><span id="A2.SS1.p2.pic1.2.2.1.2.1" style="--ltx-fg-color:#000000;">Format your response as:</span></span> <span id="A2.SS1.p2.pic1.2.2.1.3"><span id="A2.SS1.p2.pic1.2.2.1.3.1" style="--ltx-fg-color:#000000;">&lt;teaching&gt;<br>[Your teaching explanation here]<br>&lt;/teaching&gt;<br>&lt;answer&gt; [result] &lt;/answer&gt;</span></span></span></span></span></foreignObject></g></g></svg>

未高亮的文本是问题；它在训练和推理时提供给学生，并在完全掩码蒸馏（$k=0$）下提供给教师。高亮块是指令提示；它仅对教学 token 变体（$k=100$ 和 $k=1{,}000$）拼接到问题上，目标词数分别设为 $100$ 或 $1{,}000$。在该提示下，教师输出形如 <think> $\ldots$ ITs $\ldots$ </think><teaching> $\ldots$ TTs $\ldots$ </teaching><answer> $\ldots$ STs $\ldots$ </answer> 的回答；在仅含问题的提示下，它输出 <think> $\ldots$ ITs $\ldots$ </think><answer> $\ldots$ STs $\ldots$ </answer>。

### 生成的教学 token 长度统计

表 2 报告了在 Countdown 上，教师在每种指令提示变体下生成的教学 token（TT）的词数统计。两个变体都未达到目标词数——教师倾向于写出比要求更紧凑的教学块——但两个分布仍然分离良好，且众数区间与各变体的意图相符。

表 2：教师在每种指令提示变体下生成的教学 token 长度（以词计，Countdown）。「目标」列给出指令提示中要求的词数。

| 变体 | 目标 | 均值 | 中位数 | 众数区间 |
| --- | --- | --- | --- | --- |
| $k=100$ TTs | $\sim$ $100$ 词 | $80$ | $73$ | $50$ – $99$ 词 |
| $k=1{,}000$ TTs | $\sim$ $1{,}000$ 词 | $389$ | $383$ | $300$ – $499$ 词 |

## 附录 C SFT 变体

我们额外研究了掩码蒸馏的一个监督微调（SFT）变体，其中学生以标准交叉熵损失在教师回答上进行训练：

$$
\mathcal{L}_{\mathrm{SFT}}=-\,\mathbb{E}_{\,x\,\sim\,\mathcal{D},\;y\,\sim\,\pi^{T}(\,\cdot\mid x,\,\mathrm{ITs})}\!\left[\sum_{t=1}^{|y|}m_{t}\,\log\pi^{S}_{\theta}(y_{t}\mid x,y_{<t})\right],
$$

其中 $m_{t}\in\{0,1\}$ 是逐 token 掩码，用于选择教师回答中哪些位置参与损失。该掩码实现了与反向 KL 目标相同的脚手架谱系：对完全掩码变体，$m_{t}=1$ 仅作用于解答 token；对掩码- $k$ 变体，$m_{t}=1$ 作用于（教学 $\oplus$ 解答）区间；对非掩码 SFT，$m_{t}=1$ 作用于完整的（中间 $\oplus$ 解答）区间。我们使用的正是第一阶段收集的教师 rollout，因此 SFT 变体与反向 KL 变体之间唯一的差异是损失形式（单样本上的前向 KL 对反向 KL）以及梯度来源（教师 rollout 对学生采样的回答）。

超参数细节：对于 Countdown 上的 SFT 变体，我们在教师 Qwen3-4B（以推理模式运行）生成的解答轨迹上微调学生 Qwen2-0.5B-Instruct。教师轨迹通过在温度 0.6 下采样生成，最大生成长度为 8192 个 token，学生以非思考模式训练。我们使用 LoRA [^11] 进行参数高效微调，秩 r=64，缩放因子 $\alpha=128$。对于每个变体，我们通过超参数扫描确定学习率和批量大小。

各变体配置

- 非掩码 SFT（思考模式学生）：学习率 $1\times 10^{-4}$，批量大小 $4$，
- 掩码-SFT（1k TT）：学习率 $1\times 10^{-4}$，批量大小 $4$，
- 掩码-SFT（100 TT）：学习率 $5\times 10^{-4}$，批量大小 $4$，
- 掩码-SFT：学习率 $1\times 10^{-4}$，批量大小 $8$。

[^1]: R. Agarwal, N. Vieillard, Y. Zhou, P. Stanczyk, S. Ramos Garea, M. Geist, and O. Bachem (2024) On-policy distillation of language models: learning from self-generated mistakes. In International Conference on Learning Representations, Vol. 2024, pp. 21246–21263. Cited by: §1, 3rd item, 3rd item.

[^2]: P. Aggarwal and S. Welleck (2025) L1: controlling how long a reasoning model thinks with reinforcement learning. arXiv preprint arXiv:2503.04697. Cited by: §1.

[^3]: D. Arora and A. Zanette (2025) Training language models to reason efficiently, 2025. URL https://arxiv./ org/abs/2502.04463. Cited by: §1.

[^4]: S. Bhambri, U. Biswas, and S. Kambhampati (2025) Interpretable traces, unexpected outcomes: investigating the disconnect in trace-based knowledge distillation. arXiv preprint arXiv:2505.13792. Cited by: §1.

[^5]: K. Cobbe, V. Kosaraju, M. Bavarian, M. Chen, H. Jun, L. Kaiser, M. Plappert, J. Tworek, J. Hilton, R. Nakano, C. Hesse, and J. Schulman (2021) Training verifiers to solve math word problems. arXiv preprint arXiv:2110.14168. Cited by: item 1.

[^6]: Countdown. () Countdown (game show).. Note: [https://en.wikipedia.org/wiki/Countdown/_(game/_show)](https://en.wikipedia.org/wiki/Countdown_/(game_show/)) \[Accessed 13-05-2025\] Cited by: item 2.

[^7]: Y. Deng, Y. Choi, and S. Shieber (2024) From explicit cot to implicit cot: learning to internalize cot step by step. arXiv preprint arXiv:2405.14838. Cited by: §1.

[^8]: Y. Deng, K. Prasad, R. Fernandez, P. Smolensky, V. Chaudhary, and S. Shieber (2023) Implicit chain of thought reasoning via knowledge distillation. arXiv preprint arXiv:2311.01460. Cited by: §1.

[^9]: Y. Gu, L. Dong, F. Wei, and M. Huang (2024) Minillm: knowledge distillation of large language models. In International Conference on Learning Representations, Vol. 2024, pp. 32694–32717. Cited by: §1, 3rd item.

[^10]: G. Hinton, O. Vinyals, and J. Dean (2015) Distilling the knowledge in a neural network. arXiv preprint arXiv:1503.02531. Cited by: §1, 2nd item, §2.1.

[^11]: E. J. Hu, Y. Shen, P. Wallis, Z. Allen-Zhu, Y. Li, S. Wang, L. Wang, W. Chen, et al. (2022) Lora: low-rank adaptation of large language models.. Iclr 1 (2), pp. 3. Cited by: Appendix C.

[^12]: J. Hübotter, F. Lübeck, L. Behric, A. Baumann, M. Bagatella, D. Marta, I. Hakimi, I. Shenfeld, T. K. Buening, C. Guestrin, et al. (2026) Reinforcement learning via self-distillation. arXiv preprint arXiv:2601.20802. Cited by: §1, §1, §6.

[^13]: S. Kambhampati, K. Stechly, K. Valmeekam, L. P. Saldyt, S. Bhambri, V. Palod, A. Gundawar, S. R. Samineni, D. Kalwar, and U. Biswas (2025) Stop anthropomorphizing intermediate tokens as reasoning/thinking traces!. In NeurIPS 2025 Workshop on Bridging Language, Agent, and World Models for Reasoning and Planning, Cited by: §1.

[^14]: Y. Kim and A. M. Rush (2016) Sequence-level knowledge distillation. In Proceedings of the 2016 conference on empirical methods in natural language processing, pp. 1317–1327. Cited by: 1st item.

[^15]: H. Lightman, V. Kosaraju, Y. Burda, H. Edwards, B. Baker, T. Lee, J. Leike, J. Schulman, I. Sutskever, and K. Cobbe (2024) Let’s verify step by step. In International Conference on Learning Representations, Vol. 2024, pp. 39578–39601. Cited by: item 1.

[^16]: H. Luo, L. Shen, H. He, Y. Wang, S. Liu, W. Li, N. Tan, X. Cao, and D. Tao (2025) O1-pruner: length-harmonizing fine-tuning for o1-like reasoning pruning. arXiv preprint arXiv:2501.12570. Cited by: §1.

[^17]: X. Ma, G. Wan, R. Yu, G. Fang, and X. Wang (2025) Cot-valve: length-compressible chain-of-thought tuning. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 6025–6035. Cited by: §1.

[^18]: C. on Hugging Face (2025) American invitational mathematics examination 2025 (aime25) dataset. External Links: [Link](https://huggingface.co/datasets/math-ai/aime25) Cited by: item 1.

[^19]: V. Palod, K. Valmeekam, K. Stechly, and S. Kambhampati (2025) Performative thinking? the brittle correlation between cot length and problem complexity. arXiv preprint arXiv:2509.07339. Cited by: §1.

[^20]: V. Sanh, L. Debut, J. Chaumond, and T. Wolf (2019) DistilBERT, a distilled version of bert: smaller, faster, cheaper and lighter. arXiv preprint arXiv:1910.01108. Cited by: 2nd item.

[^21]: I. Shenfeld, M. Damani, J. Hübotter, and P. Agrawal (2026) Self-distillation enables continual learning. arXiv preprint arXiv:2601.19897. Cited by: §1, §1.

[^22]: G. Sheng, C. Zhang, Z. Ye, X. Wu, W. Zhang, R. Zhang, Y. Peng, H. Lin, and C. Wu (2024) HybridFlow: a flexible and efficient rlhf framework. arXiv preprint arXiv: 2409.19256. Cited by: §4.

[^23]: V. Shrivastava, A. Awadallah, V. Balachandran, S. Garg, H. Behl, and D. Papailiopoulos (2025) Sample more to think less: group filtered policy optimization for concise reasoning. arXiv preprint arXiv:2508.09726. Cited by: §1.

[^24]: C. Snell, D. Klein, and R. Zhong (2022) Learning by distilling context. arXiv preprint arXiv:2209.15189. Cited by: §1.

[^25]: K. Team, A. Du, B. Gao, B. Xing, C. Jiang, C. Chen, C. Li, C. Xiao, C. Du, C. Liao, et al. (2025) Kimi k1. 5: scaling reinforcement learning with llms. arXiv preprint arXiv:2501.12599. Cited by: §1.

[^26]: K. Valmeekam, K. Stechly, V. Palod, A. Gundawar, and S. Kambhampati (2025) Beyond semantics: the unreasonable effectiveness of reasonless intermediate tokens. arXiv preprint arXiv:2505.13775. Cited by: §1.

[^27]: A. Yang, A. Li, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Gao, C. Huang, C. Lv, et al. (2025) Qwen3 technical report. arXiv preprint arXiv:2505.09388. Cited by: §4.

[^28]: A. Yang, B. Yang, B. Hui, B. Zheng, B. Yu, C. Zhou, C. Li, C. Li, D. Liu, F. Huang, G. Dong, H. Wei, H. Lin, J. Tang, J. Wang, J. Yang, J. Tu, J. Zhang, J. Ma, J. Yang, J. Xu, J. Zhou, J. Bai, J. He, J. Lin, K. Dang, K. Lu, K. Chen, K. Yang, M. Li, M. Xue, N. Ni, P. Zhang, P. Wang, R. Peng, R. Men, R. Gao, R. Lin, S. Wang, S. Bai, S. Tan, T. Zhu, T. Li, T. Liu, W. Ge, X. Deng, X. Zhou, X. Ren, X. Zhang, X. Wei, X. Ren, X. Liu, Y. Fan, Y. Yao, Y. Zhang, Y. Wan, Y. Chu, Y. Liu, Z. Cui, Z. Zhang, Z. Guo, and Z. Fan (2024) Qwen2 technical report. External Links: 2407.10671, [Link](https://arxiv.org/abs/2407.10671) Cited by: §4.

[^29]: M. S. Yang, D. Schuurmans, P. Abbeel, and O. Nachum (2022) Chain of thought imitation with procedure cloning. Advances in Neural Information Processing Systems 35, pp. 36366–36381. Cited by: item 2.
