---
title: "智能体式思维链引导：面向高效且可控的大语言模型推理"
sourceTitle: "Agentic Chain-of-Thought Steering for Efficient and Controllable LLM Reasoning"
sourceUrl: "https://arxiv.org/html/2606.03965v2"
sourceLanguage: "en"
language: "zh-CN"
type: "学术论文"
author: "Yu Xia, Zhouhang Xie, Xin Xu, Byungkyu Kang, Prarit Lamba, Xiang Gao, Julian McAuley"
organization: "加州大学圣地亚哥分校（UC San Diego）；Intuit"
publishDate: "2026-06-02"
arxivId: "2606.03965"
github: "https://github.com/Andree-9/ACTS"
pipelineRunId: "2026-09-10-arxiv-2606-03965"
pipelineSource: "translate/2026-09-10-arxiv-2606-03965/works-ready/arxiv-2606-03965-translation.md"
sourceFigureCount: 6
capturedAt: "2026-09-10T01:53:54.232Z"
adapter: "generic"
conversionMethod: "defuddle"
translatedAt: "2026-09-10"
---

# 智能体式思维链引导：面向高效且可控的大语言模型推理

**作者：** Yu Xia    Zhouhang Xie    Xin Xu    Byungkyu Kang    Prarit Lamba    Xiang Gao    Julian McAuley

单位：加州大学圣地亚哥分校（University of California San Diego）；Intuit

###### 摘要

大语言模型通过扩展的思维链推理提升最终答案准确率，但往往低效地消耗 token，且几乎无法在推理时进行控制。现有的高效推理方法通过缩短、提前停止或压缩推理轨迹来控制思考长度，却将模型"如何思考"留作隐式。本文提出智能体式思维链引导（Agentic Chain-of-Thought Steering，ACTS），将推理引导建模为一个马尔可夫决策过程（Markov decision process，MDP），其中控制器智能体在推理过程中自适应地引导一个冻结的推理器。每一步，控制器观察推理轨迹与剩余思考预算，随后发出一个引导动作，该动作由一个推理策略和一段引导短语组成，用以启动推理器的下一步。这实现了预算感知的策略控制，从而在保持推理器生成连续性的同时实现高效推理。我们用所构建的合成引导轨迹并通过多预算增强（multi-budget augmentation）来初始化控制器智能体，再通过带有预算条件奖励塑形（budget-conditioned reward shaping）的强化学习对其进行优化。在多个基准上的实验表明，ACTS 在显著节省 token 的同时取得了有竞争力的准确率，并能在不同推理器与任务之间实现可控的准确率—token 权衡。代码见 [https://github.com/Andree-9/ACTS](https://github.com/Andree-9/ACTS)。

## 1 引言

大语言模型（LLM）通过在扩展的思维链推理上花费测试时计算来提升最终答案的准确率 [^39] [^46] [^6]。然而，冗长的推理轨迹往往包含冗余推导、重复自检与延迟终止，使得推理昂贵且难以控制 [^5] [^44] [^34]，这进一步加剧了对高效 LLM 部署的更广泛担忧 [^30] [^43]。近期的高效推理方法通过缩短 [^1] [^12]、压缩 [^42] [^54] [^51]、提前停止 [^52] [^22] 或预算强制 [^28] [^40] 所生成的思维链思考轨迹来降低这一成本。

这些方法虽然有效，但主要控制模型思考的**时长**，而将模型**如何**思考基本留作隐式。推理轨迹并非均匀的 token 序列：它由若干功能性步骤组成，例如问题设定、执行推导、转向替代方案、验证结果，以及决定何时停止。近期研究识别出这类行为之间的结构化转换，例如长推理轨迹中的规划、执行、反思与结论 [^18] [^49] [^19]。这为高效推理提示了另一种控制面：引导逐步的推理行为本身，而非仅施加全局长度约束。

本文提出智能体式思维链引导（Agentic Chain-of-Thought Steering，ACTS），一个面向高效且可控 LLM 推理的框架。我们将预算约束下的推理引导形式化为一个马尔可夫决策过程，其中控制器智能体逐步引导一个冻结的推理器。每一步，控制器观察引导历史、当前推理步骤与剩余思考预算，然后选择一个引导动作，该动作由一个高层推理策略和一段简短的、以自然语言写成的引导短语组成，用以启动推理器的下一步。这一设计实现了与推理器无关（reasoner-agnostic）的实时策略控制，同时保持推理器思考过程的连续性。

![参见图注](imgs/arxiv-2606-03965/ACTS_Overview.svg)

图 1：ACTS 概览。左：控制器智能体在思考 token 预算下逐步引导一个冻结的推理器（详细形式化见第 3.1 节）。右：控制器引导推理器生成的一个示例。

为初始化控制器，我们需要专家引导轨迹，在每一步指定期望的策略与引导短语。然而，现有的专家轨迹只包含推理器的思维链，不含显式的控制器动作。因此，我们通过分割每条轨迹、标注其隐含策略，并抽取步骤开头的短语作为引导短语，来合成引导轨迹。我们进一步施加多预算增强，使控制器接触到不同的预算情形，并用监督微调训练它。随后，我们通过带有预算条件奖励塑形的强化学习来优化控制器。具体而言，我们惩罚两种情形：(i) 在过度使用预算的同时给出答案，以抑制过度思考；(ii) 在预算未被充分利用的情况下以错误答案终止，以抑制在难题上的过早终止。在推理时，我们将控制器与推理器实例化为解耦的异步服务器，尽管增加了控制器调用，聚合吞吐仍接近直接推理生成。总结而言，我们做出以下贡献：

- 我们提出智能体式思维链引导（ACTS），一个与推理器无关的框架，将高效推理视为对演进中的思维链进行策略级引导，而非全局长度控制。
- 我们分两阶段训练控制器智能体：先用所构建的合成引导轨迹配合多预算增强进行行为初始化，再用带有预算条件奖励塑形的强化学习。
- 在多个基准上的实验表明，ACTS 在显著降低 token 使用的同时取得有竞争力的准确率，并能在不同推理器与任务之间实现可控的准确率—token 权衡。

## 2 相关工作

### 2.1 高效且预算感知的推理

大量工作致力于降低长思维链推理的成本。提示层面（prompt-level）的方法通过简洁性指令、token 预算提示或最简信息草稿来鼓励简洁轨迹 [^29] [^7] [^50]。基于调优的方法通过对推理轨迹进行监督压缩，学习长度可控的 CoT 变体 [^42] [^26] [^54]；而基于强化学习的方法则用长度感知奖励训练推理器满足显式长度约束 [^24] [^12] [^1] [^10]。互补的推理时方法通过预算强制或预算感知控制信号直接截断或引导生成 [^28] [^17] [^40]，或在模型对试答答案有信心后提前退出 [^52] [^22] [^15]。这些方法虽然有效，但主要控制模型思考的时长，将底层推理策略留作隐式。ACTS 与之互补：它通过显式的推理策略与引导短语，在每一步引导模型如何思考，预算合规性来自学到的完成行为，而非强制的长度。

### 2.2 推理引导与思考控制

除了长度之外，另一条研究线索直接干预推理过程以控制其行为。提示层面的引导在思考轨迹之前插入策略性指令以诱发特定推理行为 [^19]。激活引导（activation steering）在模型隐表征中提取干预向量，以在推理时放大或抑制反思、回溯等认知行为 [^4] [^55] [^37] [^38]。第三条线索训练显式控制器模型，通过强化学习在推理时选择推理结构或策略 [^8] [^45] [^47] [^41] [^21]。与之密切相关的是，元认知框架在生成器之上放置一个更高层的推理器，以在推理时调整策略 [^48] [^33] [^35]。分析性研究也识别出长推理轨迹中反复出现的功能结构 [^18] [^49]，从而激励与这些已观察行为对齐的控制面。ACTS 统一了这些线索：它学习一个与推理器无关的控制器智能体，在每一步发出显式策略与自由形式的引导短语，并用联合刻画答案正确性与预算利用的预算条件奖励塑形通过强化学习进行优化。

## 3 智能体式思维链引导

本节中，我们首先在第 3.1 节形式化推理引导任务，然后在第 3.2 与 3.3 节描述控制器智能体的两阶段训练。第 3.4 节介绍异步的控制器—推理器推理循环。图 1 给出了 ACTS 框架的概览。

### 3.1 作为 MDP 的推理引导

我们将预算约束下的推理引导形式化为一个马尔可夫决策过程（MDP）。给定问题 $x\in\mathcal{X}$ 与思考 token 预算 $B\in\mathbb{N}^{+}$，目标是通过控制器引导的推理器生成来产生最终答案 $\hat{y}$。我们将控制器智能体策略记为 $\pi_{\theta}$，将冻结的推理器记为 $\rho$，并将引导历史初始化为 $H_{0}=(x,b_{0})$，其中 $b_{t}$ 是第 $t$ 步剩余的预算比例，且 $b_{0}=100\%$。遵循此前关于思维链分割的工作 [^53] [^20]，我们将一个推理步骤定义为一个自包含的语义单元，例如由段落边界（如 ".\\n\\n" 与 "?\\n\\n"）界定的计算与验证。我们将第 $t$ 个推理器步骤写为 $z_{t}$，将通过第 $t$ 步的思考轨迹写为 $z_{\leq t}=z_{1}\circ\cdots\circ z_{t}$。

#### 状态与动作。

在第 $t$ 步，控制器观察完整的引导历史 $H_{t-1}$ 作为状态，其中记录先前的控制器动作、推理器步骤与剩余预算。它采样一个引导动作 $a_{t}=(u_{t},p_{t})\sim\pi_{\theta}(\cdot\mid H_{t-1})$，其中 $u_{t}\in\mathcal{U}$ 是来自预定义集合的一个高层推理策略，$p_{t}$ 是一段自由形式的自然语言引导短语，用于将推理器的下一步引向 $u_{t}$。我们遵循推理行为的分类体系 [^2] [^18] [^19]，将策略集合实例化为 $\mathcal{U}=\{$ 理解（understand）、规划（plan）、执行（execute）、探索（explore）、检查（check）、总结（summarize）、收尾（conclude） $\}$。引导短语 $p_{t}$ 是控制器智能体学到的一段简短话语短语；例如，用于 check 的 *"Wait, let me verify"*（等一下，让我验证一下），或用于 explore 的 *"Alternatively, suppose"*（或者，假设）。这将"采取何种策略"与"如何用语言进入该策略"解耦，从而保持与推理器自然生成风格的连续性。更详细的实例化见附录 A。

#### 状态转移。

以问题 $x$、当前思考轨迹 $z_{<t}$ 以及控制器发出、用于实施所选策略 $u_{t}$ 的引导短语 $p_{t}$ 为条件，推理器生成一段续写 $s_{t}\sim\rho(\cdot\mid x,z_{<t},p_{t})$，得到下一个推理器步骤 $z_{t}=p_{t}\circ s_{t}$。随后我们更新剩余预算比例 $b_{t}=b_{t-1}-\ell(z_{t})/B$ 与引导历史 $H_{t}=(H_{t-1},a_{t},z_{t},b_{t})$，其中 $\ell(\cdot)$ 统计思考 token 数。当控制器选择 conclude、推理器发出思考结束 token（例如 `</think>`），或达到最大步数时，回合终止。

#### 终止奖励。

当思考回合在第 $T$ 步终止后，我们执行一次答案生成步骤，让推理器以完成的思考轨迹 $z_{\leq T}$ 为条件，并抽取最终答案 $\hat{y}$。我们将所得的引导轨迹记为 $\tau=(x,\,b_{0},\,a_{1},z_{1},b_{1},\,\ldots,\,a_{T},z_{T},b_{T})$。给定真值答案 $y^{\star}$，终止奖励定义为答案正确性 $c=\mathbf{1}[\hat{y}=y^{\star}]$ 与终止时剩余预算比例 $b_{T}$ 的函数：

$$
R(\tau,\hat{y})=f(c,\,b_{T})\,.
$$

我们在第 3.3 节给出具体的预算条件奖励塑形。

![参见图注](imgs/arxiv-2606-03965/budget_action_heatmap.png)

图 2：合成引导语料库上控制器策略与剩余预算的联合分布。

### 3.2 控制器行为初始化

为初始化控制器智能体 $\pi_{\theta}$，我们通过抽取专家推理轨迹中隐含的控制器动作序列，构建一个合成引导轨迹语料库，然后在标准监督目标下拟合 $\pi_{\theta}$。

#### 合成轨迹构建。

我们从 OpenR1-Math 数据集 [^14] 出发，使用 DeepSeek-R1 [^6] 产生的推理轨迹来构建语料库。每条轨迹按第 3.1 节定义的段落边界分割为推理步骤。对每个步骤 $z_{t}$，我们提示一个 LLM 标注器将底层推理策略分类为 $u_{t}\in\mathcal{U}$，并抽取开启该步骤的自然语言引导短语 $p_{t}$，从而得到控制器动作 $a_{t}=(u_{t},p_{t})$。我们通过取轨迹自身的思考 token 长度作为合成预算 $B$，并在每一步消耗 $\ell(z_{s})$ 来模拟逐步预算信号，于是 $b_{t}=1-\sum_{s\leq t}\ell(z_{s})/B$。借助一系列 $(b_{t},a_{t},z_{t})$ 元组，每条轨迹由此被组装成一条引导轨迹 $\tau$。我们过滤掉格式错误的标注以及包含退化循环模式的轨迹。更多轨迹构建细节见附录 B。

#### 多预算增强。

用合成预算 $B$ 构建的轨迹总是恰好在预算耗尽时结束，使控制器只接触到一种狭窄的终止情形。为提升控制器的预算意识与灵活性，我们通过如下方式对每条轨迹的逐步预算进行重缩放，使其在不同剩余预算下终止：

- 预算耗尽（$b_{T}=0\%$）：训练控制器在耗尽时果断收尾。
- 提前终止（$0\%<b_{T}\leq 40\%$）：训练控制器在推理器能够敲定答案后即收尾，而不必用尽全部预算。

同一条专家轨迹因此会出现在多种预算情形中，模拟部署时遇到的不同用户指定预算与问题难度。

#### 推理策略课程。

图 2 绘制了语料库上策略 $u_{t}$ 与剩余预算比例 $b_{t}$ 的联合分布。尽管专家推理器在生成每条轨迹时都不受任何预算条件约束，但将 token 位置映射到我们的合成预算轴上，会暴露出清晰的时间结构：understand 与 plan 集中在轨迹开头，execute 占据宽广的中段，check 在中后段上升，而 summarize 与 conclude 在预算耗尽时占主导。通过在引导轨迹构建过程中将预算轴锚定到轨迹位置，我们把这种自然的推理进程转化为一个预算条件分布。行为初始化随后将该分布迁移到控制器策略 $\pi_{\theta}$ 中，作为"在给定预算下每种策略应在何时触发"的先验。

![参见图注](imgs/arxiv-2606-03965/reward_curve.svg)

图 3：预算条件奖励塑形。

#### 监督微调目标。

令 $\mathcal{D}=\{\tau^{(i)}\}_{i}$ 表示所得的合成引导轨迹集合。我们通过在每个控制器轮次上最小化损失来初始化控制器智能体 $\pi_{\theta}$：

$$
\mathcal{L}_{\text{SFT}}(\pi_{\theta})=-\mathbb{E}_{\tau\sim\mathcal{D}}\sum_{t=1}^{T}\log\pi_{\theta}\!\left(a_{t}\mid H_{t-1}\right)\,,
$$

其中 $a_{t}=(u_{t},p_{t})$ 是控制器轮次，$H_{t-1}$ 是通过第 $t-1$ 步的引导历史。

### 3.3 在线强化学习

为优化答案准确率与预算合规性，我们进一步用强化学习训练控制器智能体。然而，简单地对正确性奖励施加超预算惩罚会产生一种逆向激励：控制器可以通过在尚未解决的问题上提前终止来避免惩罚，从而以正确性换取预算合规。因此，我们用预算条件奖励塑形来实例化 $f(c,b_{T})$，同时惩罚过度思考与过早终止。

#### 预算条件奖励塑形。

我们设计一个针对两种情形的奖励：(i) 在超支预算的同时给出答案，标志着过度思考；(ii) 在预算未被充分利用的情况下以错误答案终止，标志着在未解决问题上的过早终止。回顾：当预算未被用尽时，剩余预算比例 $b_{T}$ 为正；当超预算时，$b_{T}$ 为负。以答案正确性 $c=\mathbf{1}[\hat{y}=y^{\star}]$，塑形后的奖励为：

$$
R(\tau,\hat{y})=\begin{cases}1+\alpha\,\min(b_{T},\,0),&c=1,\\[2.0pt]
-\alpha\,|b_{T}|,&c=0,\end{cases}
$$

其中 $\alpha\in[0,1]$ 控制惩罚幅度。如图 3 所示，正确答案的奖励随着超预算量的增长从 $1$ 衰减到 $1-\alpha$，而错误答案的奖励随着超预算量或未用尽预算量的增长从 $0$ 衰减到 $-\alpha$。在实践中，我们还围绕 $b_{T}=0$ 施加 $10\%$ 的宽限裕度，使预算边界附近的轻微超支或欠支不会触发惩罚。

#### 在线 GRPO 更新。

我们在完整引导轨迹上使用组相对策略优化（Group Relative Policy Optimization，GRPO）[^32] 优化控制器 $\pi_{\theta}$。对每个问题 $x$，我们通过与冻结的推理器 $\rho$ 联合展开 $\pi_{\theta}$，采样 $G$ 条轨迹 $\{\tau_{i}\}_{i=1}^{G}$，并用式 (3) 的塑形奖励 $R_{i}$ 为每条轨迹打分。遵循 Dr. GRPO [^23]，我们去掉会引入长度与难度偏差的标准差归一化，改用均值中心化的组相对优势：

$$
A_{i}=R_{i}-\bar{R},\quad\bar{R}=\frac{1}{G}\sum_{i=1}^{G}R_{i}.
$$

轨迹级优势 $A_{i}$ 被广播到 $\tau_{i}$ 中的所有控制器动作 token，而每一步由推理器生成的续写 token 在策略梯度中被掩码排除。

### 3.4 异步推理时引导

虽然 ACTS 实现了自适应推理引导，但控制器—推理器架构在部署训练好的控制器智能体时增加了服务开销。具体而言，每个样本在多个轮次中交替调用控制器智能体 $\pi_{\theta}$ 与推理器 $\rho$，若朴素地串行化这些调用，会抬高单样本延迟并降低展开吞吐。我们用一个异步双服务器流水线来解决这一问题：控制器智能体与推理器被托管为独立的 SGLang [^56] 服务器，而每样本的 MDP 循环由编排器通过异步 HTTP 驱动。由于两个服务器独立运行，所有在途样本在请求层面并发推进，从而摊销每次调用的延迟并维持聚合吞吐。我们在第 5.5 节通过实验表明，尽管增加了控制器调用，我们的异步流水线仍能实现接近直接推理器批式生成的聚合吞吐。

## 4 实验设置

### 4.1 数据集与评估

如第 3.2 节详述，我们从 OpenR1-Math 语料库 [^14] 构建用于控制器智能体 SFT 的合成引导轨迹，并从中采样 $7{,}500$ 个专家思考轨迹长度介于 $512$ 与 $8{,}192$ token 之间的问题。同一问题集在第 3.3 节的在线 RL 中复用。我们在四个数学推理基准上评估 ACTS 框架：MATH-500 [^11]、AIME24 [^27]、AMC [^16]（包含 AMC12 2022 与 2023），以及 OlympiadBench 的数学子集 [^9]；此外还在科学问答基准 GPQA Diamond [^31] 上评估，以检验训练好的控制器智能体能否泛化到非数学领域。我们报告以答案正确性衡量的准确率（Accuracy），以及由推理器分词器统计的、包含思考与答案生成的总 token 数（#Tokens）作为主要指标。对 ACTS 而言，#Tokens 同时包含控制器与推理器的 token。我们运行多个随机种子的重复实验，并遵循 [^52] 报告小规模基准上的逐样本平均值：AIME24 与 AMC 上重复 $5$ 次，GPQA Diamond 上重复 $3$ 次。表 1 使用的预算见附录 D。我们在评估中使用三个推理模型：DeepSeek-R1-Distill-Qwen-$\{$1.5B, 7B$\}$ [^6] 与 Qwen3-8B [^36]。

| 方法 | MATH-500 Acc ↑ | MATH-500 #Tok ↓ | MATH-500 Δ% | AIME24 Acc ↑ | AIME24 #Tok ↓ | AIME24 Δ% | AMC Acc ↑ | AMC #Tok ↓ | AMC Δ% | OlympiadBench Acc ↑ | OlympiadBench #Tok ↓ | OlympiadBench Δ% | GPQA Diamond Acc ↑ | GPQA Diamond #Tok ↓ | GPQA Diamond Δ% |
|------|------|------|------|------|------|------|------|------|------|------|------|------|------|------|------|
| **DeepSeek-R1-Distill-Qwen-1.5B** | | | | | | | | | | | | | | | |
| Vanilla | 83.6 | 5,428 | - | 28.0 | 16,776 | - | 63.1 | 10,835 | - | 42.5 | 12,418 | - | 18.2 | 9,285 | - |
| NoThink | 70.0 | 1,246 | -77.0 | 14.0 | 5,679 | -66.2 | 49.2 | 2,394 | -77.9 | 38.1 | 2,162 | -82.6 | 19.2 | 977 | -89.5 |
| CoD | 60.2 | 3,832 | -29.4 | 26.7 | 12,891 | -23.2 | 53.5 | 7,421 | -31.5 | 33.9 | 8,499 | -31.6 | 20.9 | 7,993 | -13.9 |
| DEER | 63.8 | 2,073 | -61.8 | 30.7 | 8,392 | -50.0 | 54.0 | 5,169 | -52.3 | 33.5 | 4,814 | -61.2 | 12.3 | 4,769 | -48.6 |
| ACTS$_{\pi_{\text{SFT}}}$ | 81.6 | 2,646 | -51.3 | 35.3 | 10,977 | -34.6 | 63.1 | 5,362 | -50.5 | 44.9 | 4,561 | -63.3 | 30.1 | 3,758 | -59.5 |
| ACTS | 82.8 | 2,532 | -53.3 | 36.7 | 10,417 | -37.9 | 65.1 | 5,143 | -52.5 | 45.9 | 4,460 | -64.1 | 30.1 | 3,766 | -59.4 |
| **DeepSeek-R1-Distill-Qwen-7B** | | | | | | | | | | | | | | | |
| Vanilla | 92.6 | 4,339 | - | 51.3 | 13,031 | - | 83.1 | 7,863 | - | 59.6 | 8,532 | - | 38.9 | 8,422 | - |
| NoThink | 78.8 | 730 | -83.2 | 25.3 | 3,944 | -69.7 | 54.5 | 1,600 | -79.6 | 44.7 | 1,645 | -80.7 | 35.4 | 700 | -91.7 |
| CoD | 78.6 | 1,650 | -62.0 | 46.0 | 11,427 | -12.3 | 67.0 | 4,431 | -43.6 | 45.8 | 5,716 | -33.0 | 36.7 | 5,402 | -35.9 |
| BudgetGuidance | 82.8 | 2,294 | -47.1 | 50.7 | 11,694 | -10.3 | 78.8 | 6,600 | -16.1 | 56.7 | 6,890 | -19.2 | 36.5 | 4,565 | -45.8 |
| DEER | 77.8 | 2,029 | -53.2 | 50.0 | 9,411 | -27.8 | 71.3 | 4,891 | -37.8 | 51.0 | 4,994 | -41.5 | 34.9 | 3,825 | -54.6 |
| ACTS$_{\pi_{\text{SFT}}}$ | 82.2 | 1,935 | -55.4 | 56.7 | 8,693 | -33.3 | 77.4 | 4,937 | -37.2 | 56.4 | 5,206 | -39.0 | 44.4 | 4,656 | -44.7 |
| ACTS | 85.2 | 1,866 | -57.0 | 60.0 | 8,200 | -37.1 | 79.8 | 4,486 | -42.9 | 58.1 | 4,181 | -51.0 | 46.8 | 4,404 | -47.7 |
| **Qwen3-8B** | | | | | | | | | | | | | | | |
| Vanilla | 97.2 | 5,474 | - | 76.0 | 14,880 | - | 89.2 | 10,583 | - | 67.7 | 11,368 | - | 58.8 | 9,654 | - |
| NoThink | 86.0 | 1,112 | -79.7 | 30.0 | 6,475 | -56.5 | 65.3 | 2,939 | -72.2 | 55.0 | 2,837 | -75.0 | 48.1 | 1,628 | -83.1 |
| CoD | 62.6 | 3,541 | -35.3 | 76.7 | 12,693 | -14.7 | 82.2 | 8,422 | -20.4 | 66.1 | 8,684 | -23.6 | 58.3 | 5,789 | -40.0 |
| BudgetGuidance | 88.0 | 1,865 | -65.9 | 44.0 | 8,395 | -43.6 | 71.3 | 4,555 | -57.0 | 59.6 | 4,033 | -64.5 | 47.8 | 2,308 | -76.1 |
| DEER | 95.6 | 4,941 | -9.7 | 70.0 | 11,873 | -20.2 | 86.8 | 8,766 | -17.2 | 71.4 | 9,408 | -17.2 | 57.1 | 7,671 | -20.5 |
| ACTS$_{\pi_{\text{SFT}}}$ | 94.0 | 3,573 | -34.7 | 74.0 | 12,727 | -14.5 | 87.2 | 8,371 | -20.9 | 67.4 | 8,799 | -22.6 | 58.4 | 7,761 | -19.6 |
| ACTS | 95.2 | 3,448 | -37.0 | 73.3 | 11,198 | -24.7 | 86.7 | 8,492 | -19.8 | 66.5 | 8,322 | -26.8 | 58.6 | 6,615 | -31.5 |

表 1：在五个基准与三个推理器上的准确率（Acc）、总 token 数（#Tok）以及相对 Vanilla 的 token 节省（$\Delta\%$）的主要结果。

### 4.2 基线与变体

我们将 ACTS 与以下覆盖高效推理、提前退出与预算感知推理三类范式的基线进行比较。Vanilla 直接运行冻结的推理器，生成完整的思维链，随后给出最终答案。NoThink [^25] 在助手回合开头预填充一个关闭的空思考块，迫使推理器跳过思考阶段而直接生成答案。CoD [^50] 提示推理器生成极简的中间推理步骤，每步仅限几个词。DEER [^52] 一旦推理器在推理转换 token 处对某个试答答案表现出高置信度，就动态截断思维链。BudgetGuidance [^17] 通过一个辅助的轻量预测器，将 token 级生成引向思考预算。我们在自己的实验设置下使用各基线发布的代码复现所有基线。我们评估方法的一个变体 ACTS$_{\pi_{\text{SFT}}}$，它使用强化学习之前由行为初始化得到的控制器智能体。

### 4.3 实现细节

我们在 Qwen3-4B-Instruct-2507 [^36] 上实例化控制器智能体。我们通过监督微调在所构建的合成引导轨迹上训练控制器，学习率为 $1\mathrm{e}{-5}$，全局批大小为 $64$。我们进一步用 GRPO 精炼控制器，学习率 $1\mathrm{e}{-6}$，组大小 $G{=}8$，展开批大小 $32$，训练批大小 $64$，惩罚系数 $\alpha{=}0.5$。在 RL 训练期间，我们将控制器与作为冻结推理器的 DeepSeek-R1-Distill-Qwen-7B [^6] 配对。控制器以温度 $1.0$、top-$p$ $0.9$ 采样，而推理器使用温度 $0.0$ 的贪婪解码，使奖励方差可归因于控制器决策。在评估期间，我们设置控制器温度 $0.7$、top-$p$ $0.8$，推理器温度 $0.6$、top-$p$ $0.95$、最大新 token 数 $32{,}768$，与 [^52] 中所有对比基线一致。控制器 SFT 训练使用 OpenRLHF [^13]，RL 训练使用 SLIME [^57] 实现。推理时，控制器与推理器作为独立的 SGLang [^56] 服务器提供服务，通过异步 HTTP 通信，详见第 3.4 节。控制器与推理器使用的系统提示词见附录 E。所有实验在 $8\times$ A100 80GB GPU 上运行。

## 5 结果

![参见图注](imgs/arxiv-2606-03965/pareto_curves.svg)

图 4：在三个推理器（行）与五个基准（列）上，ACTS 预算从紧张扫到接近 Vanilla 规模时准确率与总 token 的关系。

### 5.1 ACTS 在显著节省 token 的同时取得有竞争力的准确率

我们在表 1 中报告 ACTS 相对基线在三个推理器与五个基准上的平均准确率、总 token 数与相对节省，其中 ACTS 的预算设为与基线相当的量级以保证公平比较。从结果中我们观察到，ACTS 在所测试的设置中提供了有利的准确率—token 权衡。它在 DeepSeek 推理器的若干更难设置上超过 Vanilla，而在 Qwen3-8B 上仅以 $0.2$–$2.7$ 个准确率点的差距落后于 Vanilla，同时少用 $20$–$37\%$ 的 token。ACTS 在大多数单元格上也优于有竞争力的预算感知与高效推理基线 BudgetGuidance 与 DEER。相比之下，直接抑制或压缩思考阶段的 NoThink 与 CoD 在 AIME、OlympiadBench 与 GPQA 等更难基准上损失了大量准确率，表明在这些任务上统一抑制思考阶段会过于激进地牺牲准确率。此外，使用我们 SFT 控制器智能体的 ACTS$_{\pi_{\text{sft}}}$ 已能在大幅节省的同时接近 Vanilla 准确率，而经 RL 微调的 ACTS 进一步提升控制器智能体的性能。

### 5.2 ACTS 实现可控的准确率与效率权衡

如图 4 所示，我们将 ACTS 的思考预算从紧张扫到接近 Vanilla 规模，并绘制三个推理器与五个基准上准确率与总 token 的关系。曲线平滑且大体单调，在几乎所有单元格上，ACTS 曲线都位于连接 Vanilla 与 NoThink 两端点的直线之上，表明在任何混合比例下，其准确率—token 权衡都严格优于在两端之间插值。以 DeepSeek-R1-Distill-1.5B 作为推理器时，ACTS 甚至在每一个更难基准（如 AIME、OlympiadBench 与 GPQA）上以显著更低的 token 成本超过 Vanilla，表明结构化引导能将弱推理器提升到其无引导性能之上。DeepSeek-R1-Distill-1.5B 在 AIME 与 GPQA 上的曲线在预算非常大时也表现出轻微的准确率反转。在分析记录的引导轨迹后，我们将其归因于控制器调用了越来越多的 explore 动作（例如随着预算增至三倍，GPQA 上从全部动作的 $25\%$ 增至 $42\%$），而弱推理器无法连贯地维持这些动作，表明预算信号本身对容量有限的推理器起到了有用的正则化作用。

附录 C 中的额外消融进一步考察了多预算增强、奖励塑形、策略与引导短语，以及剩余预算信号的贡献。

### 5.3 我们训练好的控制器智能体可泛化到不同推理器与任务

我们的控制器智能体仅在由 DeepSeek-R1 数学推理导出的合成引导轨迹上训练，却无需再训练即可迁移到不同的推理器（例如 Qwen3-8B），以及表 1 与图 4 所示的域外科学问答任务。值得注意的是，ACTS 在 DeepSeek 推理器上于 GPQA Diamond 取得最大增益，尽管训练期间从未见过科学问题，仍以显著更低的 token 成本超过 Vanilla 最多 $+11.9$ 个百分点。通过比较 GPQA 上 Vanilla 与控制器引导的推理轨迹，我们将这种迁移归因于无引导推理器的一个与领域无关的失效模式：它们的错误尝试往往比正确尝试长得多，表明推理器频繁陷入冗长、混乱的轨迹。我们的控制器智能体的结构化引导，凭借第 3.1 节定义的与领域无关的策略集合 $\mathcal{U}$，无论任务内容如何，都引导推理器经历离散的推理阶段，从而直接对抗这种过度思考。我们还在 Llama-3.1-Nemotron-Nano-8B-v1 上评估同一个控制器而无需再训练。ACTS 在 AIME24、AMC 与 OlympiadBench 上保持与 Vanilla 相差 $2.5$ 个准确率点以内，同时将 token 使用降低 $18$–$20\%$。完整结果见附录 D。

![参见图注](imgs/arxiv-2606-03965/token_decomposition_donut.svg)

图 5：ACTS token 节省的分解。

### 5.4 智能体式推理引导带来可解释的 token 节省

除了聚合效率，ACTS 的节省还容许一种可解释的逐试次分解。我们按 Vanilla 与 ACTS 的联合正确性，将每个问题试次归入四个结果类别：(i) 早停（Early-term），即两者皆错；(ii) 挽救（Rescue），即 Vanilla 错而 ACTS 对；(iii) 缩短（Shorten），即两者皆对；(iv) 退化（Regress），即 Vanilla 对而 ACTS 错。我们选择准确率与 Vanilla 匹配的最小预算下的 ACTS 运行。如图 5 所示，节省集中在反映真正推理引导、而非无差别截断的机制上。在 DeepSeek-R1-7B 上，$28\%$ 的节省来自挽救，即控制器在仍使用更少 token 的情况下将错误答案转为正确；这正是 ACTS 能在更紧预算下匹配甚至超过 Vanilla 准确率的原因。在更强的 Qwen3-8B 上，挽救很少见，$42\%$ 的节省反而来自缩短，即控制器裁掉了推理器本会探索的解题后验证绕路与策略振荡。对两个推理器而言，退化对节省的贡献都低于 $5\%$，表明控制器学到的是有效的引导行为，而非统一地裁剪推理长度。

我们用附录 F 中详述的示例来说明这两种机制。对于挽救，Vanilla 到达了正确的候选答案，但在自验证时出错，放弃了它，并陷入一条冗长混乱的轨迹，最终给出错误答案；ACTS 则调用一系列 check 动作来系统地确认候选答案，并以一小部分 token 正确收尾。对于缩短，两种方法都到达了正确答案，但 Vanilla 随后绕入一次不必要的解题后验证，继续生成冗余 token，而 ACTS 遵循一条干净的"规划—执行—检查—收尾"路径，及时停止并节省大量 token。

![参见图注](imgs/arxiv-2606-03965/latency_comparison.svg)

图 6：推理吞吐量（#Tok / s）对比。

### 5.5 异步控制器—推理器推理维持有竞争力的吞吐

ACTS 框架的一个实际部署顾虑是推理延迟，因为控制器—推理器架构在推理器生成之上引入了额外的控制器调用。为衡量第 3.4 节的异步双服务器流水线如何应对这一顾虑，我们在 MATH-500 上对端到端 token 吞吐量（每秒 token 数）与 Vanilla 和 DEER 基线进行基准测试。三种被比较的方法都用 SGLang 推理引擎实现以保证公平比较，并共享相同的 $8$ 卡计算预算：Vanilla 与 DEER 将全部 $8$ 张 GPU 用于推理器，而 ACTS 将其拆分为 $4{+}4$，分别用于控制器与推理器。如图 6 所示，ACTS 在 Qwen3-8B 上与 Vanilla 吞吐相差 $1\%$ 以内，在 DeepSeek-R1-Distill-7B 上相差 $11\%$ 以内，表明异步服务有效摊销了控制器—推理器往返。相比之下，DEER 在两个推理器上仅达到 Vanilla 吞吐的一半左右，因为其迭代式的探测—恢复循环增加了批式服务无法隐藏的开销。

使用标准的生成 FLOPs 近似 $2\times\text{参数量}\times\text{生成 token 数}$，并计入控制器与推理器双方的生成，ACTS 在 $7$B 与 $8$B 推理器上约使用 Vanilla 估计 FLOPs 的 $74\%$，但在 $1.5$B 推理器上约为 $99\%$，此时 $4$B 控制器在很大程度上抵消了推理器 token 的节省。

## 6 结论

本文提出智能体式思维链引导（ACTS），一个将推理引导形式化为思考 token 预算下的控制器—推理器马尔可夫决策过程的框架。每一步，控制器观察引导历史与剩余预算，并发出一个推理策略与一段引导短语，用以启动推理器的下一步。我们分两阶段训练它：先用所构建的合成引导轨迹配合多预算增强进行行为初始化，再用带有预算条件奖励塑形的强化学习——该奖励塑形非对称地惩罚过度思考与过早终止。实验表明，ACTS 在显著节省 token 的同时取得有竞争力的准确率，实现可控的准确率—token 权衡，并能跨所测试的推理器与任务领域迁移。我们在策略级引导上的结果为高效推理提供了一个超越全局长度控制的互补控制面。

## 局限性

尽管 ACTS 展示了有效且可控的推理引导，我们的研究仍有若干局限。首先，我们的实验覆盖来自两个模型家族、参数量最高 $8$B 的三个推理器。同一个控制器能否引导参数量大得多的推理器（例如 $70$B 规模的开源权重模型或前沿闭源推理器），超出我们的计算预算，无法评估。尽管我们的分析表明控制器利用的是相对领域无关、模型无关的失效模式（如过度思考），我们仍将更大规模上的直接验证留待未来研究。其次，ACTS 假设思考 token 预算由用户或服务提供方在推理时给出。这符合预算受延迟目标或成本上限外部约束的部署场景，而一个完全自主的变体会自行推断适合问题难度的预算。我们将这种自适应预算机制的设计（例如通过难度估计器或学到的早期置信信号）留待未来工作。

## 致谢

本工作得到 Intuit 大学合作计划（Intuit University Collaboration Program）的支持。

## 参考文献

## 附录

## 附录 A 策略与引导短语

表 2 总结了构成控制器策略集合 $\mathcal{U}$ 的七种推理策略，以及在我们合成 SFT 语料库中观察到的引导短语示例。每种策略 $u_{t}\in\mathcal{U}$ 指定一个高层功能角色。引导短语 $p_{t}$ 提供下一个推理器步骤的开头 token，在语言上实施所选策略，同时保持与推理器原生生成风格的连续性。示例短语仅作说明而非穷举：实践中控制器根据运行中的轨迹发出自由形式的短语，同一策略可以通过多种不同的表层形式进入。

| 策略 | 功能角色 | 引导短语示例 |
| --- | --- | --- |
| understand（理解） | 重述或澄清问题。 | *"Okay, so I have this problem here:"*、*"Wait, the problem states:"*、*"Let me rephrase the problem."* |
| plan（规划） | 决定总体策略或拆分为子问题。 | *"Alright, let's see."*、*"First, I need to find…"*、*"Let me set up…"* |
| execute（执行） | 进行代数或逻辑推导。 | *"Next,…"*、*"Moving on to…"*、*"So for…"* |
| explore（探索） | 尝试替代方法或角度。 | *"Alternatively, let's approach it…"*、*"Maybe there's another way."*、*"But perhaps…"* |
| check（检查） | 验证中间步骤或纠正错误。 | *"Wait, let me verify…"*、*"Let me double-check…"*、*"Wait, let's recheck."* |
| summarize（总结） | 总结目前的部分结果。 | *"Therefore, the sum…"*、*"So we have…"*、*"In this case,…"* |
| conclude（收尾） | 陈述最终答案并终止思考轨迹。 | *"\*\*Final Answer\*\*…"* |

表 2：控制器的策略集合 $\mathcal{U}$，含每种策略的功能角色与来自所构建合成引导轨迹语料库的代表性引导短语。

| 方法 | 2,499 | 4,998 | 7,498 | 9,997 | 12,497 |
| --- | --- | --- | --- | --- | --- |
| ACTS | 29.3 (3,366) | 42.7 (5,451) | 51.3 (6,711) | 60.0 (8,200) | 58.0 (10,012) |
| 无多预算增强 | 44.7 (11,411) | 46.0 (12,762) | 53.3 (11,801) | 55.3 (12,294) | 54.0 (13,014) |
| 无预算欠用奖励塑形 | 31.3 (3,033) | 38.0 (4,549) | 42.7 (5,463) | 46.7 (5,550) | 42.0 (5,814) |

表 3：不同思考 token 预算下的训练设计消融。每项报告准确率（#Tokens）。

| 方法 | 2,499 | 4,998 | 7,498 | 9,997 | 12,497 |
| --- | --- | --- | --- | --- | --- |
| ACTS$_{\pi_{\mathrm{SFT}}}$ | 31.3 (3,248) | 38.0 (5,403) | 52.0 (7,238) | 56.7 (8,693) | 59.3 (10,174) |
| 用学到的策略 + 模板化短语 | 28.0 (3,285) | 38.0 (5,409) | 43.3 (7,530) | 49.3 (8,597) | 50.0 (9,984) |
| 仅用学到的短语 | 28.0 (3,243) | 38.0 (5,180) | 44.0 (6,826) | 51.3 (8,028) | 51.3 (9,496) |
| 用随机策略 + 学到的短语 | 40.7 (12,552) | 39.3 (12,497) | 43.3 (12,785) | 41.3 (11,448) | 44.0 (12,317) |

表 4：不同思考 token 预算下的策略与引导短语消融。每项报告准确率（#Tokens）。

## 附录 B 引导轨迹构建

我们从 OpenR1-Math [^14] 出发，用 DeepSeek-R1 [^6] 产生的推理轨迹构建合成引导轨迹。为覆盖广泛的轨迹长度，我们对来源进行长度均衡，在 $[512,8192]$ 轨迹 token 上从 $15$ 个互不重叠的 512-token 区间各采样 $500$ 条轨迹，得到 $7{,}500$ 条来源轨迹。每条轨迹按以句子结束标点（.\\n\\n 或 ?\\n\\n）结尾的段落边界分割为推理步骤。

#### 动作标注与抽取。

对每个步骤，我们使用 Qwen3-32B 作为 LLM 标注器，同时 (i) 将该步骤分类为七种策略之一 $\{$ understand、plan、execute、explore、check、summarize、conclude $\}$，并 (ii) 抽取该步骤的开头作为引导短语。标注器提示词见图 7。我们使用温度 $0.7$、top-$p$ $0.8$、top-$k$ $20$，标注器返回一个 JSON 对象，我们直接解析出策略 $u_{t}$ 与引导短语 $p_{t}$。

#### 轨迹组装。

每条被标注的轨迹被组装成一段多轮对话，与推理时控制器的聊天格式匹配：以控制器系统提示词（图 8）作为系统消息，以标注器的 *Action / Starter* 对作为每一轮的助手目标。图 11 展示了我们 SFT 语料库中的一个完整示例。在 SFT 期间，损失只在助手 token 上计算。

#### 轨迹过滤。

在组装引导轨迹之后，我们施加两个过滤器以抑制退化循环行为。第一，每条轨迹中连续的相同策略串被限制为最多 $5$ 个，以抑制重复序列。第二，包含 $5$ 个或更多相同开头引导短语、或呈现超过 $5$ 个交替策略循环的轨迹从语料库中丢弃。从 $74{,}990$ 条 OpenR1-Math 轨迹出发，长度均衡采样得到 $7{,}500$ 条来源轨迹。标注与过滤后保留 $5{,}768$ 条轨迹（过滤掉 $23.1\%$），多预算增强产生 $17{,}277$ 条引导轨迹。我们对 Qwen3-32B 标注使用采样种子 $42$。用新种子 $1337$ 重新标注 $500$ 个步骤得到 Cohen's $\kappa=0.899$。我们随代码一同发布所得的合成引导轨迹与标注输出。

```text
Classify this reasoning step by its opening intent. Choose exactly one action.
- "understand": Re-reads or clarifies the problem, e.g., So, the problem…, The problem says….
- "plan": Outlines strategy, defines variables, or enumerates cases, e.g., First, let me…, Let me consider…
- "execute": Performs computation, algebra, or derivation, e.g., Compute the value…, From the equation…
- "explore": Abandons the current path for a new approach, e.g., Alternatively, maybe it's…, Alternatively, perhaps the…
- "check": Pauses and then questions or verifies a specific prior result, e.g., Wait, let me…, Wait, hold on,…
- "summarize": Restates what has been established so far, e.g., Therefore, the number…, Thus, the total…
- "conclude": States the final answer and terminates the trace, e.g., **Final Answer**…
Then extract the short opening phrase of this reasoning step: the question-agnostic discourse marker or setup phrase at the start of the step; typically 1-8 words; terminating at a natural linguistic boundary; return it verbatim.
Reasoning step:
—
{step}
—
Respond with a JSON object:
{"action": "action_category", "starter": "<extracted opening phrase>"}
```

图 7：标注器用于将每个推理步骤联合分类为七种策略之一并抽取其开头起始短语的提示词。

图 11：从一条被标注的推理轨迹（左）构建的组装后引导轨迹示例（右）。被标注的策略以紫色标出，抽取的引导短语带下划线。（该图为附录中内容较长的矢量示例图，此处保留图注，完整内容见[原文](https://arxiv.org/html/2606.03965v2)。）

## 附录 C 消融研究

我们在 AIME24 上以 DeepSeek-R1-Distill-Qwen-7B 作为冻结推理器进行消融，以考察训练设计、引导动作与剩余预算信号的贡献。

#### 训练设计。

表 3 将 ACTS 与移除多预算增强或奖励塑形中预算欠用项的变体进行比较。没有多预算增强时，控制器持续超出紧张的预算目标，无法在预算扫描中调整其 token 使用。没有预算欠用惩罚时，控制器反而在预算增加时仍饱和于约 $5.5$K token，导致更大预算下准确率更低。这些结果表明，这两项设计解决了预算感知控制中互补的失效模式。

#### 策略与引导短语。

我们进一步用 SFT 初始化的控制器隔离控制器动作的两个组成部分。结果见表 4。将学到的引导短语替换为每种策略最频繁的短语会降低准确率；移除显式策略标签、训练控制器只发出引导短语也会降低准确率。在推理时强制使用随机策略进一步破坏预算合规性。综合来看，这些结果表明显式推理策略与学到的自由形式引导短语都对 ACTS 有贡献。

#### 剩余预算信号。

最后，我们检验控制器是否真的使用了显式的 Budget Remaining: X% 信号。我们将其替换为每个控制器轮次独立随机的百分比（Budget-Random），或完全移除预算行（Budget-Removed）。在同一预算扫描中，Budget-Random 在约 $5$K token 时停滞于 $34.7\%$ 准确率，而 Budget-Removed 在约 $11$K token 时停滞于 $53.9\%$ 准确率。两种情况下，实际 token 使用都变得与所请求的预算基本脱钩，证实控制器使用剩余预算信号进行预算条件推理控制。

## 附录 D 额外结果

#### 主要结果中的 ACTS 预算。

表 5 报告表 1 中每个 ACTS 结果所使用的思考 token 预算。这些工作点选自图 4 的预算扫描，其预算范围为对应 Vanilla 平均思考 token 长度的 $0.2\times$ 到 $1.6\times$。

| 推理器 | MATH-500 | AIME24 | AMC | OlympiadBench | GPQA Diamond |
| --- | --- | --- | --- | --- | --- |
| DeepSeek-R1-Distill-Qwen-1.5B | 3,021 | 16,182 | 6,224 | 4,786 | 3,554 |
| DeepSeek-R1-Distill-Qwen-7B | 1,580 | 9,997 | 5,889 | 4,815 | 4,770 |
| Qwen3-8B | 4,836 | 13,755 | 11,671 | 12,415 | 7,032 |

表 5：表 1 结果所使用的 ACTS 思考 token 预算。

#### 额外的跨模型泛化。

为进一步评估超越 DeepSeek 与 Qwen 推理器的迁移，我们将同一个训练好的控制器在不再额外训练的情况下与 Llama-3.1-Nemotron-Nano-8B-v1 [^3] 配对。如表 6 所示，ACTS 在 AIME24、AMC 与 OlympiadBench 上保持与 Vanilla 相差 $2.5$ 个准确率点以内，同时将 token 使用降低 $18$–$20\%$。

| 基准 | Vanilla | ACTS | $\Delta$ Acc | 节省 |
| --- | --- | --- | --- | --- |
| AIME24 | 62.7 (11,248) | 63.3 (9,232) | $+0.6$ | $18\%$ |
| AMC | 86.0 (7,316) | 84.6 (5,856) | $-1.4$ | $20\%$ |
| OlympiadBench | 64.9 (7,517) | 62.4 (6,152) | $-2.5$ | $18\%$ |

表 6：额外的跨模型泛化结果。准确率与 token 使用以 Acc（#Tokens）形式展示。

## 附录 E 控制器与推理器的提示词

#### 控制器系统提示词。

控制器智能体的系统提示词见图 8，它用于 SFT、RL 训练与评估。

```text
You are a reasoning control agent that guides a step-by-step
mathematical reasoner.

Each turn you receive the reasoner's latest step and the
remaining token budget (as a percentage). On the first turn
you receive the question instead. Considering the reasoner's
current progress and planning on the remaining budget, choose
an action and a starter phrase for the reasoner's next step.
Your goal is to guide the reasoner to make progress towards
the final correct answer while staying within the budget.

Actions:
- understand: Restate or clarify the problem.
- plan:       Decide strategy or split into subproblems.
- execute:    Carry out algebraic or logical steps.
- explore:    Try an alternative approach.
- check:      Verify steps or correct mistakes.
- summarize:  Summarize current results.
- conclude:   State the final answer.

Output format:
Action: <action>
Starter: <phrase that steers the reasoner toward the chosen action>
```

图 8：控制器智能体的系统提示词。

#### 控制器用户消息。

在控制器智能体的第一轮，用户消息提供问题以及完整预算。在后续轮次，用户消息报告推理器的最新步骤与当前剩余预算比例。两个模板见图 9。控制器的助手回复遵循系统提示词中规定的输出格式：策略 $u_{t}$ 从 Action: 行解析，引导短语 $p_{t}$ 从 Starter: 行解析，二者共同构成引导动作 $a_{t}=(u_{t},p_{t})$。

```text
Controller User Message: First Turn
Question:
{question}
Budget Remaining: 100%

Controller User Message: Subsequent Turns
Reasoner's Step:
{current_step}
Budget Remaining: {b_t}%
```

图 9：控制器用户消息模板。第一轮提供问题与完整预算；后续轮次报告推理器的最新步骤与当前剩余预算。

#### 推理器提示词。

推理器默认不使用自定义系统提示词。对每个步骤 $t$，我们对问题应用模型原生的聊天模板，然后在 `<think>` 块内追加来自先前步骤的累积推理轨迹 $z_{<t}$，随后是开启第 $t$ 步的控制器引导短语 $p_{t}$。图 10 展示了完整的构建方式。这在让控制器通过一段简短的追加引导短语引导每个后续步骤的同时，保持了推理器原生的生成连续性。

```text
{question}
<think>
{cumulative trace z_<t}{steering phrase p_t}
```

图 10：第 $t$ 步推理器提示词的构建。推理器继承模型原生的聊天模板；只有在 `<think>` 之后追加的思考轨迹与控制器智能体生成的引导短语。

## 附录 F 案例研究

我们在图 12 与图 13 中给出两个 MATH-500 示例，用以说明 ACTS 的挽救（Rescue）与缩短（Shorten）机制。两者都将无引导的 Vanilla 推理器与我们的控制器智能体搭配 DeepSeek-R1-Distill-Qwen-7B 进行对比。冗长的 Vanilla 片段被缩写为 \[… 省略 XX token：简要描述 …\]；控制器智能体生成的 ACTS 引导短语以橙色标出。

图 12：挽救（Rescue）。Vanilla 早早找到了 $11{,}111{,}111{,}100$，但在将各位数字之和误算为 $9$（实为 $8$）之后，转而认定 $10{,}111{,}111{,}100$。ACTS 通过结构化逐步推进到达正确候选并正确收尾。（该图为附录中内容较长的矢量示例图，此处保留图注，完整内容见[原文](https://arxiv.org/html/2606.03965v2)。）

图 13：缩短（Shorten）。Vanilla 早早推导出 $4343$，随后又通过 $6$ 的幂与一个二进制中间量重新推导了一遍。ACTS 只做一次除法、验证一次，随即收尾。（该图为附录中内容较长的矢量示例图，此处保留图注，完整内容见[原文](https://arxiv.org/html/2606.03965v2)。）

[^1]: P. Aggarwal and S. Welleck L1: controlling how long a reasoning model thinks with reinforcement learning. In Second Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=4jdIxXBNve) Cited by: §1, §2.1.

[^2]: J. Baron How to solve it: <i>mathematical problem solving</i>. alan h. schoenfeld. academic press, orlando, fl, 1985. xvi, 409 pp., illus. $58; paper, $29.95.. Science 232 (4753), pp. 1038–1039. External Links: [Document](https://dx.doi.org/10.1126/science.232.4753.1038), [Link](https://www.science.org/doi/abs/10.1126/science.232.4753.1038), https://www.science.org/doi/pdf/10.1126/science.232.4753.1038 Cited by: §3.1.

[^3]: A. Bercovich, I. Levy, I. Golan, M. Dabbah, R. El-Yaniv, O. Puny, I. Galil, Z. Moshe, T. Ronen, N. Nabwani, I. Shahaf, O. Tropp, E. Karpas, R. Zilberstein, J. Zeng, S. Singhal, A. Bukharin, Y. Zhang, T. Konuk, G. Shen, A. S. Mahabaleshwarkar, B. Kartal, Y. Suhara, O. Delalleau, Z. Chen, Z. Wang, D. Mosallanezhad, A. Renduchintala, H. Qian, D. Rekesh, F. Jia, S. Majumdar, V. Noroozi, W. U. Ahmad, S. Narenthiran, A. Ficek, M. Samadi, J. Huang, S. Jain, I. Gitman, I. Moshkov, W. Du, S. Toshniwal, G. Armstrong, B. Kisacanin, M. Novikov, D. Gitman, E. Bakhturina, J. P. Scowcroft, J. Kamalu, D. Su, K. Kong, M. Kliegl, R. Karimi, Y. Lin, S. Satheesh, J. Parmar, P. Gundecha, B. Norick, J. Jennings, S. Prabhumoye, S. N. Akter, M. Patwary, A. Khattar, D. Narayanan, R. Waleffe, J. Zhang, B. Su, G. Huang, T. Kong, P. Chadha, S. Jain, C. Harvey, E. Segal, J. Huang, S. Kashirsky, R. McQueen, I. Putterman, G. Lam, A. Venkatesan, S. Wu, V. Nguyen, M. Kilaru, A. Wang, A. Warno, A. Somasamudramath, S. Bhaskar, M. Dong, N. Assaf, S. Mor, O. U. Argov, S. Junkin, O. Romanenko, P. Larroy, M. Katariya, M. Rovinelli, V. Balas, N. Edelman, A. Bhiwandiwalla, M. Subramaniam, S. Ithape, K. Ramamoorthy, Y. Wu, S. V. Velury, O. Almog, J. Daw, D. Fridman, E. Galinkin, M. Evans, K. Luna, L. Derczynski, N. Pope, E. Long, S. Schneider, G. Siman, T. Grzegorzek, P. Ribalta, M. Katariya, J. Conway, T. Saar, A. Guan, K. Pawelec, S. Prayaga, O. Kuchaiev, B. Ginsburg, O. Olabiyi, K. Briski, J. Cohen, B. Catanzaro, J. Alben, Y. Geifman, E. Chung, and C. Alexiuk Llama-nemotron: efficient reasoning models. External Links: 2505.00949, [Link](https://arxiv.org/abs/2505.00949) Cited by: Appendix D.

[^4]: R. Chen, Z. Zhang, J. Hong, S. Kundu, and Z. Wang SEAL: steerable reasoning calibration of large language models for free. In Second Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=klPszYDIRT) Cited by: §2.2.

[^5]: S. Feng, G. Fang, X. Ma, and X. Wang Efficient reasoning models: a survey. Transactions on Machine Learning Research. Note: External Links: ISSN 2835-8856, [Link](https://openreview.net/forum?id=sySqlxj8EB) Cited by: §1.

[^6]: D. Guo, D. Yang, H. Zhang, J. Song, P. Wang, Q. Zhu, R. Xu, R. Zhang, S. Ma, X. Bi, X. Zhang, X. Yu, Y. Wu, Z. F. Wu, Z. Gou, Z. Shao, Z. Li, Z. Gao, A. Liu, B. Xue, B. Wang, B. Wu, B. Feng, C. Lu, C. Zhao, C. Deng, C. Ruan, D. Dai, D. Chen, D. Ji, E. Li, F. Lin, F. Dai, F. Luo, G. Hao, G. Chen, G. Li, H. Zhang, H. Xu, H. Ding, H. Gao, H. Qu, H. Li, J. Guo, J. Li, J. Chen, J. Yuan, J. Tu, J. Qiu, J. Li, J. L. Cai, J. Ni, J. Liang, J. Chen, K. Dong, K. Hu, K. You, K. Gao, K. Guan, K. Huang, K. Yu, L. Wang, L. Zhang, L. Zhao, L. Wang, L. Zhang, L. Xu, L. Xia, M. Zhang, M. Zhang, M. Tang, M. Zhou, M. Li, M. Wang, M. Li, N. Tian, P. Huang, P. Zhang, Q. Wang, Q. Chen, Q. Du, R. Ge, R. Zhang, R. Pan, R. Wang, R. J. Chen, R. L. Jin, R. Chen, S. Lu, S. Zhou, S. Chen, S. Ye, S. Wang, S. Yu, S. Zhou, S. Pan, S. S. Li, S. Zhou, S. Wu, T. Yun, T. Pei, T. Sun, T. Wang, W. Zeng, W. Liu, W. Liang, W. Gao, W. Yu, W. Zhang, W. L. Xiao, W. An, X. Liu, X. Wang, X. Chen, X. Nie, X. Cheng, X. Liu, X. Xie, X. Liu, X. Yang, X. Li, X. Su, X. Lin, X. Q. Li, X. Jin, X. Shen, X. Chen, X. Sun, X. Wang, X. Song, X. Zhou, X. Wang, X. Shan, Y. K. Li, Y. Q. Wang, Y. X. Wei, Y. Zhang, Y. Xu, Y. Li, Y. Zhao, Y. Sun, Y. Wang, Y. Yu, Y. Zhang, Y. Shi, Y. Xiong, Y. He, Y. Piao, Y. Wang, Y. Tan, Y. Ma, Y. Liu, Y. Guo, Y. Ou, Y. Wang, Y. Gong, Y. Zou, Y. He, Y. Xiong, Y. Luo, Y. You, Y. Liu, Y. Zhou, Y. X. Zhu, Y. Huang, Y. Li, Y. Zheng, Y. Zhu, Y. Ma, Y. Tang, Y. Zha, Y. Yan, Z. Z. Ren, Z. Ren, Z. Sha, Z. Fu, Z. Xu, Z. Xie, Z. Zhang, Z. Hao, Z. Ma, Z. Yan, Z. Wu, Z. Gu, Z. Zhu, Z. Liu, Z. Li, Z. Xie, Z. Song, Z. Pan, Z. Huang, Z. Xu, Z. Zhang, and Z. Zhang DeepSeek-r1 incentivizes reasoning in llms through reinforcement learning. Nature 645 (8081), pp. 633–638. External Links: [Link](https://doi.org/10.1038/s41586-025-09422-z), [Document](https://dx.doi.org/10.1038/S41586-025-09422-Z) Cited by: Appendix B, §1, §3.2, §4.1, §4.3.

[^7]: T. Han, Z. Wang, C. Fang, S. Zhao, S. Ma, and Z. Chen Token-budget-aware LLM reasoning. In Findings of the Association for Computational Linguistics: ACL 2025, W. Che, J. Nabende, E. Shutova, and M. T. Pilehvar (Eds.), Vienna, Austria, pp. 24842–24855. External Links: [Link](https://aclanthology.org/2025.findings-acl.1274/), [Document](https://dx.doi.org/10.18653/v1/2025.findings-acl.1274), ISBN 979-8-89176-256-5 Cited by: §2.1.

[^8]: Q. Hao, S. Li, J. Yuan, and Y. Li RL of thoughts: navigating LLM reasoning with inference-time reinforcement learning. CoRR abs/2505.14140. External Links: [Link](https://doi.org/10.48550/arXiv.2505.14140), [Document](https://dx.doi.org/10.48550/ARXIV.2505.14140), 2505.14140 Cited by: §2.2.

[^9]: C. He, R. Luo, Y. Bai, S. Hu, Z. Thai, J. Shen, J. Hu, X. Han, Y. Huang, Y. Zhang, J. Liu, L. Qi, Z. Liu, and M. Sun OlympiadBench: a challenging benchmark for promoting AGI with olympiad-level bilingual multimodal scientific problems. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), L. Ku, A. Martins, and V. Srikumar (Eds.), Bangkok, Thailand, pp. 3828–3850. External Links: [Link](https://aclanthology.org/2024.acl-long.211/), [Document](https://dx.doi.org/10.18653/v1/2024.acl-long.211) Cited by: §4.1.

[^10]: X. He, X. Ling, and J. Liu SmartThinker: learning to compress and preserve reasoning by step-level length control. CoRR abs/2507.04348. External Links: [Link](https://doi.org/10.48550/arXiv.2507.04348), [Document](https://dx.doi.org/10.48550/ARXIV.2507.04348), 2507.04348 Cited by: §2.1.

[^11]: D. Hendrycks, C. Burns, S. Kadavath, A. Arora, S. Basart, E. Tang, D. Song, and J. Steinhardt Measuring mathematical problem solving with the MATH dataset. In Thirty-fifth Conference on Neural Information Processing Systems Datasets and Benchmarks Track (Round 2), External Links: [Link](https://openreview.net/forum?id=7Bywt2mQsCe) Cited by: §4.1.

[^12]: B. Hou, Y. Zhang, J. Ji, Y. Liu, K. Qian, J. Andreas, and S. Chang ThinkPrune: pruning long chain-of-thought of LLMs via reinforcement learning. Transactions on Machine Learning Research. External Links: ISSN 2835-8856, [Link](https://openreview.net/forum?id=V51gPu1uQD) Cited by: §1, §2.1.

[^13]: J. Hu, X. Wu, W. Wang, Xianyu, D. Zhang, and Y. Cao OpenRLHF: an easy-to-use, scalable and high-performance RLHF framework. CoRR abs/2405.11143. External Links: [Link](https://doi.org/10.48550/arXiv.2405.11143), [Document](https://dx.doi.org/10.48550/ARXIV.2405.11143), 2405.11143 Cited by: §4.3.

[^14]: Hugging Face Open r1: a fully open reproduction of deepseek-r1. External Links: [Link](https://github.com/huggingface/open-r1) Cited by: Appendix B, §3.2, §4.1.

[^15]: G. Jiang, G. Quan, Z. Ding, Z. Luo, D. Wang, and Z. Hu FlashThink: an early exit method for efficient reasoning. CoRR abs/2505.13949. External Links: [Link](https://doi.org/10.48550/arXiv.2505.13949), [Document](https://dx.doi.org/10.48550/ARXIV.2505.13949), 2505.13949 Cited by: §2.1.

[^16]: J. LI, E. Beeching, L. Tunstall, B. Lipkin, R. Soletskyi, S. Huang, K. Rasul, L. Yu, A. Jiang, Z. Shen, Z. Qin, B. Dong, L. Zhou, Y. Fleureau, G. Lample, and S. Polu NuminaMath. Numina. Note: [https://huggingface.co/datasets/AI-MO/NuminaMath-CoT](https://huggingface.co/datasets/AI-MO/NuminaMath-CoT) Cited by: §4.1.

[^17]: J. Li, W. Zhao, Y. Zhang, and C. Gan Steering llm thinking with budget guidance. arXiv preprint arXiv:2506.13752. Cited by: §2.1, §4.2.

[^18]: M. Li, N. Zhang, C. Fan, H. Jiao, Y. Fu, S. Peters, Q. Xu, R. Lissitz, and T. Zhou Understanding the thinking process of reasoning models: a perspective from schoenfeld’s episode theory. In Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing, C. Christodoulopoulos, T. Chakraborty, C. Rose, and V. Peng (Eds.), Suzhou, China, pp. 18267–18288. External Links: [Link](https://aclanthology.org/2025.emnlp-main.922/), [Document](https://dx.doi.org/10.18653/v1/2025.emnlp-main.922), ISBN 979-8-89176-332-6 Cited by: §1, §2.2, §3.1.

[^19]: S. Li, Z. Lin, J. Zhao, S. Yang, and C. Wei ThinkPilot: steering reasoning models via automated think-prefixes optimization. In Findings of the Association for Computational Linguistics: EACL 2026, V. Demberg, K. Inui, and L. Marquez (Eds.), Rabat, Morocco, pp. 3573–3592. External Links: [Link](https://aclanthology.org/2026.findings-eacl.185/), [Document](https://dx.doi.org/10.18653/v1/2026.findings-eacl.185), ISBN 979-8-89176-386-9 Cited by: §1, §2.2, §3.1.

[^20]: G. Ling, Z. Huang, Y. Lin, J. Li, S. Zhong, H. Wu, and L. Lin Neural chain-of-thought search: searching the optimal reasoning path to enhance large language models. CoRR abs/2601.11340. External Links: [Link](https://doi.org/10.48550/arXiv.2601.11340), [Document](https://dx.doi.org/10.48550/ARXIV.2601.11340), 2601.11340 Cited by: §3.1.

[^21]: X. Liu, K. Wang, Y. Li, Y. Wu, W. Ma, A. Kong, F. Huang, J. Jiao, and J. Zhang EPO: explicit policy optimization for strategic reasoning in LLMs via reinforcement learning. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), W. Che, J. Nabende, E. Shutova, and M. T. Pilehvar (Eds.), Vienna, Austria, pp. 15371–15396. External Links: [Link](https://aclanthology.org/2025.acl-long.747/), [Document](https://dx.doi.org/10.18653/v1/2025.acl-long.747), ISBN 979-8-89176-251-0 Cited by: §2.2.

[^22]: X. Liu and L. Wang Answer convergence as a signal for early stopping in reasoning. In Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing, C. Christodoulopoulos, T. Chakraborty, C. Rose, and V. Peng (Eds.), Suzhou, China, pp. 17896–17907. External Links: [Link](https://aclanthology.org/2025.emnlp-main.904/), [Document](https://dx.doi.org/10.18653/v1/2025.emnlp-main.904), ISBN 979-8-89176-332-6 Cited by: §1, §2.1.

[^23]: Z. Liu, C. Chen, W. Li, P. Qi, T. Pang, C. Du, W. S. Lee, and M. Lin Understanding r1-zero-like training: A critical perspective. CoRR abs/2503.20783. External Links: [Link](https://doi.org/10.48550/arXiv.2503.20783), [Document](https://dx.doi.org/10.48550/ARXIV.2503.20783), 2503.20783 Cited by: §3.3.

[^24]: H. Luo, L. Shen, H. He, Y. Wang, S. Liu, W. Li, N. Tan, X. Cao, and D. Tao O1-pruner: length-harmonizing fine-tuning for o1-like reasoning pruning. CoRR abs/2501.12570. External Links: [Link](https://doi.org/10.48550/arXiv.2501.12570), [Document](https://dx.doi.org/10.48550/ARXIV.2501.12570), 2501.12570 Cited by: §2.1.

[^25]: W. Ma, J. He, C. Snell, T. Griggs, S. Min, and M. Zaharia Reasoning models can be effective without thinking. CoRR abs/2504.09858. External Links: [Link](https://doi.org/10.48550/arXiv.2504.09858), [Document](https://dx.doi.org/10.48550/ARXIV.2504.09858), 2504.09858 Cited by: §4.2.

[^26]: X. Ma, G. Wan, R. Yu, G. Fang, and X. Wang CoT-valve: length-compressible chain-of-thought tuning. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), W. Che, J. Nabende, E. Shutova, and M. T. Pilehvar (Eds.), Vienna, Austria, pp. 6025–6035. External Links: [Link](https://aclanthology.org/2025.acl-long.300/), [Document](https://dx.doi.org/10.18653/v1/2025.acl-long.300), ISBN 979-8-89176-251-0 Cited by: §2.1.

[^27]: Mathematical Association of America AIME Problems and Solutions. External Links: [Link](https://artofproblemsolving.com/wiki/index.php/AIME_Problems_and_Solutions) Cited by: §4.1.

[^28]: N. Muennighoff, Z. Yang, W. Shi, X. L. Li, L. Fei-Fei, H. Hajishirzi, L. Zettlemoyer, P. Liang, E. Candès, and T. Hashimoto S1: simple test-time scaling. In Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing, C. Christodoulopoulos, T. Chakraborty, C. Rose, and V. Peng (Eds.), Suzhou, China, pp. 20275–20321. External Links: [Link](https://aclanthology.org/2025.emnlp-main.1025/), [Document](https://dx.doi.org/10.18653/v1/2025.emnlp-main.1025), ISBN 979-8-89176-332-6 Cited by: §1, §2.1.

[^29]: S. Nayab, G. Rossolini, G. C. Buttazzo, N. Manes, and F. Giacomelli Concise thoughts: impact of output length on LLM reasoning and cost. CoRR abs/2407.19825. External Links: [Link](https://doi.org/10.48550/arXiv.2407.19825), [Document](https://dx.doi.org/10.48550/ARXIV.2407.19825), 2407.19825 Cited by: §2.1.

[^30]: C. V. Nguyen, X. Shen, R. Aponte, Y. Xia, S. Basu, Z. Hu, J. Chen, M. Parmar, S. Kunapuli, J. Barrow, J. Wu, A. Singh, Y. Wang, J. Gu, N. K. Ahmed, N. Lipka, R. Zhang, X. Chen, T. Yu, S. Kim, H. Deilamsalehy, N. Park, M. Rimer, Z. Zhang, H. Yang, P. Mathur, G. Wu, F. Dernoncourt, R. A. Rossi, and T. H. Nguyen A survey on small language models. In Proceedings of the 15th International Conference on Recent Advances in Natural Language Processing - Natural Language Processing in the Generative AI Era, G. Angelova, M. Kunilovskaya, M. Escribe, and R. Mitkov (Eds.), Varna, Bulgaria, pp. 807–821. External Links: [Link](https://aclanthology.org/2025.ranlp-1.93/) Cited by: §1.

[^31]: D. Rein, B. L. Hou, A. C. Stickland, J. Petty, R. Y. Pang, J. Dirani, J. Michael, and S. R. Bowman Gpqa: a graduate-level google-proof q&a benchmark. In First conference on language modeling, Cited by: §4.1.

[^32]: Z. Shao, P. Wang, Q. Zhu, R. Xu, J. Song, M. Zhang, Y. K. Li, Y. Wu, and D. Guo DeepSeekMath: pushing the limits of mathematical reasoning in open language models. CoRR abs/2402.03300. External Links: [Link](https://doi.org/10.48550/arXiv.2402.03300), [Document](https://dx.doi.org/10.48550/ARXIV.2402.03300), 2402.03300 Cited by: §3.3.

[^33]: Y. J. Shen, Y. Xia, J. D. Chang, and P. Ammanabrolu Simultaneous multi-objective alignment across verifiable and non-verifiable rewards. In Forty-third International Conference on Machine Learning, External Links: [Link](https://openreview.net/forum?id=tHrIGSL2aY) Cited by: §2.2.

[^34]: Y. Sui, Y. Chuang, G. Wang, J. Zhang, T. Zhang, J. Yuan, H. Liu, A. Wen, S. Zhong, N. Zou, H. Chen, and X. Hu Stop overthinking: a survey on efficient reasoning for large language models. Transactions on Machine Learning Research. Note: External Links: ISSN 2835-8856, [Link](https://openreview.net/forum?id=HvoG8SxggZ) Cited by: §1.

[^35]: Y. Sui, Y. He, T. Cao, S. Han, and B. Hooi Meta-reasoner: dynamic guidance for optimized inference-time reasoning in large language models. CoRR abs/2502.19918. External Links: [Link](https://doi.org/10.48550/arXiv.2502.19918), [Document](https://dx.doi.org/10.48550/ARXIV.2502.19918), 2502.19918 Cited by: §2.2.

[^36]: Q. Team Qwen3 technical report. CoRR abs/2505.09388. External Links: [Link](https://doi.org/10.48550/arXiv.2505.09388), [Document](https://dx.doi.org/10.48550/ARXIV.2505.09388), 2505.09388 Cited by: §4.1, §4.3.

[^37]: C. Venhoff, I. Arcuschin, P. Torr, A. Conmy, and N. Nanda Understanding reasoning in thinking language models via steering vectors. CoRR abs/2506.18167. External Links: [Link](https://doi.org/10.48550/arXiv.2506.18167), [Document](https://dx.doi.org/10.48550/ARXIV.2506.18167), 2506.18167 Cited by: §2.2.

[^38]: M. Wang, X. Chen, Y. Wang, Z. He, J. Xu, T. Liang, Q. Liu, Y. Yao, W. Wang, R. Ma, H. Mi, N. Zhang, Z. Tu, X. Li, and D. Yu Two experts are all you need for steering thinking: reinforcing cognitive effort in moe reasoning models without additional training. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=x7fCiuCCAu) Cited by: §2.2.

[^39]: J. Wei, X. Wang, D. Schuurmans, M. Bosma, brian ichter, F. Xia, E. H. Chi, Q. V. Le, and D. Zhou Chain of thought prompting elicits reasoning in large language models. In Advances in Neural Information Processing Systems, A. H. Oh, A. Agarwal, D. Belgrave, and K. Cho (Eds.), External Links: [Link](https://openreview.net/forum?id=_VjQlMeSB_J) Cited by: §1.

[^40]: H. Wen, X. Wu, Y. Sun, F. Zhang, L. Chen, J. Wang, Y. Liu, Y. Liu, Y. Zhang, and Y. Li BudgetThinker: empowering budget-aware LLM reasoning with control tokens. CoRR abs/2508.17196. External Links: [Link](https://doi.org/10.48550/arXiv.2508.17196), [Document](https://dx.doi.org/10.48550/ARXIV.2508.17196), 2508.17196 Cited by: §1, §2.1.

[^41]: J. Wu, X. Li, R. Wang, Y. Xia, Y. Xiong, J. Wang, T. Yu, X. Chen, B. Kveton, L. Yao, J. Shang, and J. McAuley OCEAN: offline chain-of-thought evaluation and alignment in large language models. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=rlgplAuN2p) Cited by: §2.2.

[^42]: H. Xia, C. T. Leong, W. Wang, Y. Li, and W. Li TokenSkip: controllable chain-of-thought compression in LLMs. In Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing, C. Christodoulopoulos, T. Chakraborty, C. Rose, and V. Peng (Eds.), Suzhou, China, pp. 3351–3363. External Links: [Link](https://aclanthology.org/2025.emnlp-main.165/), [Document](https://dx.doi.org/10.18653/v1/2025.emnlp-main.165), ISBN 979-8-89176-332-6 Cited by: §1, §2.1.

[^43]: Y. Xia, F. Kong, T. Yu, L. Guo, R. A. Rossi, S. Kim, and S. Li Which llm to play? convergence-aware online model selection with time-increasing bandits. In Proceedings of the ACM Web Conference 2024, WWW ’24, New York, NY, USA, pp. 4059–4070. External Links: ISBN 9798400701719, [Link](https://doi.org/10.1145/3589334.3645420), [Document](https://dx.doi.org/10.1145/3589334.3645420) Cited by: §1.

[^44]: Y. Xia, S. Mukherjee, Z. Xie, J. Wu, X. Li, R. Aponte, H. Lyu, J. Barrow, H. Chen, F. Dernoncourt, B. Kveton, T. Yu, R. Zhang, J. Gu, N. K. Ahmed, Y. Wang, X. Chen, H. Deilamsalehy, S. Kim, Z. Hu, Y. Zhao, N. Lipka, S. Yoon, T. K. Huang, Z. Wang, P. Mathur, S. Pal, K. Mukherjee, Z. Zhang, N. Park, T. H. Nguyen, J. Luo, R. A. Rossi, and J. McAuley From selection to generation: a survey of LLM-based active learning. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), W. Che, J. Nabende, E. Shutova, and M. T. Pilehvar (Eds.), Vienna, Austria, pp. 14552–14569. External Links: [Link](https://aclanthology.org/2025.acl-long.708/), [Document](https://dx.doi.org/10.18653/v1/2025.acl-long.708), ISBN 979-8-89176-251-0 Cited by: §1.

[^45]: Y. Xia, Y. J. Shen, J. Wu, T. Yu, S. Kim, R. A. Rossi, L. Yao, and J. McAuley SAND: boosting LLM agents with self-taught action deliberation. In Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing, C. Christodoulopoulos, T. Chakraborty, C. Rose, and V. Peng (Eds.), Suzhou, China, pp. 3062–3077. External Links: [Link](https://aclanthology.org/2025.emnlp-main.152/), [Document](https://dx.doi.org/10.18653/v1/2025.emnlp-main.152), ISBN 979-8-89176-332-6 Cited by: §2.2.

[^46]: Y. Xia, R. Wang, X. Liu, M. Li, T. Yu, X. Chen, J. McAuley, and S. Li Beyond chain-of-thought: a survey of chain-of-X paradigms for LLMs. In Proceedings of the 31st International Conference on Computational Linguistics, O. Rambow, L. Wanner, M. Apidianaki, H. Al-Khalifa, B. D. Eugenio, and S. Schockaert (Eds.), Abu Dhabi, UAE, pp. 10795–10809. External Links: [Link](https://aclanthology.org/2025.coling-main.719/) Cited by: §1.

[^47]: Y. Xia, C. Xu, Z. Yao, J. McAuley, and Y. He Learning to hint for reinforcement learning. arXiv preprint arXiv:2604.00698. Cited by: §2.2.

[^48]: V. Xiang, C. Snell, K. Gandhi, A. Albalak, A. Singh, C. Blagden, D. Phung, R. Rafailov, N. Lile, D. Mahan, L. Castricato, J. Fränken, N. Haber, and C. Finn Towards system 2 reasoning in llms: learning how to think with meta chain-of-thought. CoRR abs/2501.04682. External Links: [Link](https://doi.org/10.48550/arXiv.2501.04682), [Document](https://dx.doi.org/10.48550/ARXIV.2501.04682), 2501.04682 Cited by: §2.2.

[^49]: Z. Xiong, Y. Cai, Z. Li, and Y. Wang Mapping the minds of LLMs: a graph-based analysis of reasoning LLMs. In Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing, C. Christodoulopoulos, T. Chakraborty, C. Rose, and V. Peng (Eds.), Suzhou, China, pp. 17751–17763. External Links: [Link](https://aclanthology.org/2025.emnlp-main.896/), [Document](https://dx.doi.org/10.18653/v1/2025.emnlp-main.896), ISBN 979-8-89176-332-6 Cited by: §1, §2.2.

[^50]: S. Xu, W. Xie, L. Zhao, and P. He Chain of draft: thinking faster by writing less. CoRR abs/2502.18600. External Links: [Link](https://doi.org/10.48550/arXiv.2502.18600), [Document](https://dx.doi.org/10.48550/ARXIV.2502.18600), 2502.18600 Cited by: §2.1, §4.2.

[^51]: X. Xu, T. Yu, X. Chen, H. Wang, J. J. McAuley, and S. Mitra ThinkRouter: efficient reasoning via routing thinking between latent and discrete spaces. CoRR abs/2602.11683. External Links: [Link](https://doi.org/10.48550/arXiv.2602.11683), [Document](https://dx.doi.org/10.48550/ARXIV.2602.11683), 2602.11683 Cited by: §1.

[^52]: C. Yang, Q. Si, Y. Duan, Z. Zhu, C. Zhu, Q. Li, M. Chen, Z. Lin, and W. Wang Dynamic early exit in reasoning models. In The Fourteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=NpU7ZXafRi) Cited by: §1, §2.1, §4.1, §4.2, §4.3.

[^53]: V. Yang, X. Yue, V. Chaudhary, and X. Han Speculative thinking: enhancing small-model reasoning with large model guidance at inference time. In Second Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=4Ns18bSoHo) Cited by: §3.1.

[^54]: J. Zhang, Y. Zhu, M. Sun, Y. Luo, S. Qiao, L. Du, D. Zheng, H. Chen, and N. Zhang LightThinker: thinking step-by-step compression. In Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing, C. Christodoulopoulos, T. Chakraborty, C. Rose, and V. Peng (Eds.), Suzhou, China, pp. 13307–13328. External Links: [Link](https://aclanthology.org/2025.emnlp-main.673/), [Document](https://dx.doi.org/10.18653/v1/2025.emnlp-main.673), ISBN 979-8-89176-332-6 Cited by: §1, §2.1.

[^55]: Z. Zhang, X. Wu, Z. Zhou, Q. Wu, Y. Zhang, P. Ponnusamy, H. Subbaraj, J. Wang, S. L. Song, and B. Athiwaratkun Understanding and steering the cognitive behaviors of reasoning models at test-time. CoRR abs/2512.24574. External Links: [Link](https://doi.org/10.48550/arXiv.2512.24574), [Document](https://dx.doi.org/10.48550/ARXIV.2512.24574), 2512.24574 Cited by: §2.2.

[^56]: L. Zheng, L. Yin, Z. Xie, C. Sun, J. Huang, C. H. Yu, S. Cao, C. Kozyrakis, I. Stoica, J. E. Gonzalez, C. Barrett, and Y. Sheng SGLang: efficient execution of structured language model programs. In Advances in Neural Information Processing Systems, A. Globerson, L. Mackey, D. Belgrave, A. Fan, U. Paquet, J. Tomczak, and C. Zhang (Eds.), Vol. 37, pp. 62557–62583. External Links: [Document](https://dx.doi.org/10.52202/079017-2000), [Link](https://proceedings.neurips.cc/paper_files/paper/2024/file/724be4472168f31ba1c9ac630f15dec8-Paper-Conference.pdf) Cited by: §3.4, §4.3.

[^57]: Z. Zhu, C. Xie, X. Lv, and slime Contributors Slime: an llm post-training framework for rl scaling. Note: [https://github.com/THUDM/slime](https://github.com/THUDM/slime) GitHub repository. Cited by: §4.3.
