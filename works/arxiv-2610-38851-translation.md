---
title: "仅凭参考样本学会推理：面向现代 LLM 后训练的强化对抗学习（RAL）"
sourceTitle: "Learning to Reason from Reference Samples Alone: Reinforced Adversarial Learning for Modern LLM Post-Training"
sourceUrl: "https://arxiv.org/abs/2610.38851"
requestedUrl: "https://arxiv.org/abs/2610.38851"
sourceAuthor: "Albert Bou、Javier Valdes-Aleman、Jon M. Laurent、Samuel G. Rodriques、Andrew D. White、Michaela Hinks、Siddharth Narayanan（Edison Scientific Inc.）"
author: "Albert Bou、Javier Valdes-Aleman、Jon M. Laurent、Samuel G. Rodriques、Andrew D. White、Michaela Hinks、Siddharth Narayanan（Edison Scientific Inc.）"
publishDate: "2026-11-10"
arxivId: "2610.38851"
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-translate refined（LaTeX 源全文重建 → 分析 → 全文逐段翻译 → 复核 → 润色）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-13"
tags:
  - 强化学习后训练
  - 对抗式模仿学习
  - 学习型奖励
  - LLM 判别器
  - 可验证奖励 RLVR
  - 科学写作生成
pipelineRunId: "20261113-arxiv-2610-38851"
pipelineSource: "translate/20261113-arxiv-2610-38851/works-ready/arxiv-2610-38851-translation.md"
sourceFigureCount: 6
wordCount: 14705
---

# 仅凭参考样本学会推理：面向现代 LLM 后训练的强化对抗学习

**作者**：Albert Bou\*、Javier Valdes-Aleman、Jon M. Laurent、Samuel G. Rodriques、Andrew D. White、Michaela Hinks、Siddharth Narayanan\*（Edison Scientific Inc.，旧金山）

**原文**：arXiv:2610.38851v3 [cs.AI]，2026-11-10（v1 提交于 2026-10-28）

**代码**：<https://github.com/EdisonScientific/prime-rl-adversarial-paper>

## 摘要

在许多希望做 LLM 后训练的场合，高质量的答案是**可辨认的**，却难以用显式奖励打分。可验证奖励强化学习（RLVR）只适用于存在显式正确性信号的任务。以往的对抗式推理模型训练方法，要么在可验证奖励之外再协同训练一个评论者（critic），要么需要参考推理轨迹。我们要问的是：一个协同训练的 LLM 判别器（judge），能否把**参考答案**本身变成推理 LLM 在策略后训练的唯一奖励？我们把这一方法称为强化对抗学习（Reinforced Adversarial Learning，RAL）。我们先在三个可验证任务上验证 RAL（整数乘法、基于代码的算术表达式合成、SMILES 到分子式翻译），验证器仅用于评测。在判别器足够强、训练足够久时，RAL 能追平直接使用 RLVR。随后我们把 RAL 应用于科学摘要生成的两个设定：在第一个设定中，即便提示词并未指明领域，RAL 也能引导生成器产出与参考摘要同属一个科学领域的摘要；在第二个设定中，我们以基金标题为条件，为美国国立卫生研究院（NIH）的基金申请书生成摘要。人类科学家与 LLM 评审模型集成均认为，我们的生成结果比前沿 LLM 基线的生成结果更难与真实摘要区分。这些结果表明了一条路径：在科学以及其他高价值领域，越来越强的判别器可以从示例答案中推断出难以显式规定的奖励函数，从而完成推理模型的后训练。

## 1. 引言

现代 LLM 后训练的许多高价值领域都存在同一种不对称：高质量答案容易辨认，或许也容易收集，却难以用可靠的奖励来打分。一个设计良好的实验方案、一篇有用的文献综述、或对实验结果的一次有说服力的解读，专家一眼就能看出好坏，但很难把它写成一条手设奖励——把所有相关细节都考虑进去。可验证奖励强化学习（RLVR）是近期 LLM 推理能力进步背后的引擎 [26, 13]，但它仅限于存在校验器（checker）的设定。权重冻结的 LLM 判别器可以借助评分量表（rubric）给更广泛的输出打分 [37]，但有效的量表设计起来困难，往往需要领域专业知识；而且它们的奖励信号在被直接优化时也可能变得脆弱、可被利用。

近期的对抗式方法把基于示范的奖励带进了现代 LLM 后训练。然而它们要么需要显式验证器或示范推理轨迹，要么专注于教师蒸馏，要么仍不及 RLVR [34, 4, 8, 7]。我们要问的是：一个足够强、独立于生成器并与它并行训练的判别器，能否把参考答案本身变成推理模型后训练的有效连续奖励，从而取得与 RLVR 相当的性能？训练循环很简单：训练判别器去估计"某个输出来自参考集合、而不是来自当前生成器"的概率；同时用强化学习训练生成器，让它产出判别器赋予高参考概率的输出。参考集中不含推理轨迹，也不含过程监督。因此和 RLVR 一样，有用的推理必须从结果层面的反馈中涌现。但与 RLVR 不同，这里的反馈是判别器从参考答案中学到的，而不是由验证器提供的。随着生成器变强，判别器的决策边界也随之移动。一个自然的预期是：这场对抗博弈始终停留在表层——判别器靠长度、格式、用词等线索区分两个分布，生成器学会利用这些线索，双方都不会被推向"让参考答案真正优秀"的那些属性。然而在模型足够强时，对抗博弈可以充当一种课程（curriculum）：当生成器已经匹配了参考分布的浅层特征，这些特征就不再具有区分度，从而把判别器推向越来越深的属性。这个过程能走多远，取决于从示例中推断这些属性的难度，以及判别器的容量。我们的结果表明，当今的 LLM 判别器能够超越表层差异，并在充分协同训练后提供有效的训练信号。我们把这一方法称为强化对抗学习（Reinforced Adversarial Learning，RAL）。我们在 Prime-RL [15] 之上实现了 RAL，代码开源于 <https://github.com/EdisonScientific/prime-rl-adversarial-paper>。

![图 1](imgs/arxiv-2610-38851/ral_schematic.png)

> **图 1. 强化对抗学习（RAL）。** 一个协同训练的判别器学会区分参考答案与生成答案，它的参考概率就是生成器唯一的奖励。在没有验证器、也没有推理示范的情况下，推理 $z$ 从答案层面的反馈中涌现。下部：示例任务及其示意性推理。

我们在五个设定上检验这一假设，覆盖可验证的推理任务与开放式的科学文本生成。前三个任务存在真实正确性，但其对训练是隐藏的。在整数乘法和基于代码的算术表达式合成上，仅用判别器训练就能提升留出集上的正确率，并能追平甚至超过用精确奖励训练（包括在精确奖励之外再加一个与生成器同尺寸的判别器）的效果。把 SMILES 字符串转换为化学式的训练也观察到同样的现象。由于这些任务的预期答案（数字、表达式或化学式）几乎没有留下风格捷径的空间，这些增益说明：LLM 判别器仅凭参考输出与生成输出之间的比较，就能恢复与任务相关的结构。接下来我们研究不受约束的科学论文摘要生成，参考样本全部来自医学与生物医学领域。我们的方法在提示词中并未被告知目标领域的情况下，学会了产出这些领域的摘要，同时保住了语义多样性。最后，我们转向美国国立卫生研究院（NIH）基金申请书的摘要生成——这是一个现实中高质量示例可得、却构造不出可靠验证器的设定。仅从标题出发、只给出一句"请写一份可信的基金摘要"的提示，我们的方法产出的结果比强前沿 LLM 基线更贴近 NIH 参考分布，并且在相同的评测协议下，LLM 评审模型与人类评测者都更难把它与真实摘要区分开。在这些实验中，我们观察到了与上述课程假设一致的证据：更强的判别器学到更好的奖励信号，更长的协同训练则进一步提升生成器的性能。

我们的贡献如下。第一，我们证明：一个只被训练去估计"单条答案是否来自参考分布"的简单判别器，就足以充当推理 LLM 后训练的唯一奖励，在算术、代码与化学任务上追平甚至超过显式的可验证奖励。这些结果支持这样一种观点：在现代 LLM 上，对抗博弈能够超越表层差异。第二，我们指出判别器容量与持续协同训练是让这个简单对抗信号奏效的关键要素。第三，我们证明同一套配方可以扩展到开放式科学生成：把策略模型推向参考分布的同时保住多样性，并在 NIH 基金摘要上，在欺骗 LLM 评审模型与人类专家两方面都优于强前沿 LLM 基线。合起来看，这些结果指向一种更宽的后训练范式：奖励只从参考答案中学得，从而能在"好答案容易获得、而可靠验证器、奖励标注与推理轨迹都不具备"的领域里训练推理模型。

## 2. 相关工作

**逆强化学习。**

逆强化学习（inverse reinforcement learning，IRL）从专家示范中学习奖励，而不要求显式指定奖励 [20]。GAIL 与 AIRL 在控制类设定中确立了基于示范的对抗式学习 [14, 9]。早期的语言应用把这些想法移植到循环模型和较小的预训练语言模型上，那时面向推理的后训练还没有在更大的 LLM 中普及 [27, 17, 32]。TextGAIL 在结构上与 RAL 相似，但它评估的是文本质量与多样性，并未考察学到的奖励能否恢复某个潜在精确奖励的结构、并把生成器引向精确答案。此外，TextGAIL 用专家轨迹训练生成器；若用于现代推理模型，这将需要专家推理轨迹。RAL 只用参考答案训练判别器，让生成器自己从结果层面的奖励中学习推理。

**面向 LLM 后训练的奖励模型。**

从人类反馈中学习强化学习（RLHF）确立了学习式结果奖励模型（outcome reward model，ORM）作为后训练信号的地位：它为一条完整回答分配一个标量 [5, 28, 24]。由于静态 ORM 容易遭遇过度优化与奖励劫持 [10]，近期的推理流水线改用可验证奖励（RLVR），以基于规则的正确性校验替代学习得到的模型 [26, 13]。过程奖励模型（process reward model，PRM）提供步级反馈 [29, 18, 30]，但需要昂贵的过程标注；即便是隐式 PRM，也至少要结果层面的验证 [35]。这些方法都要求来自人工标注、评分量表或验证器的显式质量监督，而 RAL 瞄准的正是"高质量输出容易收集、却难以打分"的设定。

**奖励模型与策略的协同训练。**

协同训练是对静态奖励模型局限性的另一种应对。随着策略改进，它的输出会漂移到固定奖励模型的训练分布之外，因此若干方法会让奖励模型与策略一起更新。PRIME [6] 协同训练一个隐式 PRM；TANGO [36] 用强化学习把生成式过程验证器与生成器一起训练；AIRL-S [16] 使用经过正确性筛选的推理轨迹协同训练一个对抗式过程奖励模型，并把它的奖励与二元结果奖励相结合。这三者都依赖显式的结果正确性监督。与之相反，RAL 用参考答案同时协同训练判别器与策略，不需要任务验证器，也不需要为生成输出提供正确性标签。

**基于示范的对抗式 LLM 后训练。**

近期有若干方法把奖励–策略协同训练与基于示范的对抗式学习结合起来，但在监督要求与训练流程上各不相同。GAD [34] 通过一个区分教师回答与学生回答的协同训练判别器来蒸馏更强的教师。R-AIRL [8] 避开了验证器，但需要专家推理轨迹：它从专家答案与人工构造的损坏轨迹中构建过程监督。VARL [7] 训练一个逐点判别器，但会把奖励乘以显式验证器的输出，而后者仍然决定任务成败。RARO [4] 仅从示范中学习，用 GRPO 训练同一个模型同时做生成与判别；它从参考输出与策略输出的成对比较的三种可能裁决（参考胜、策略胜、平局）中导出奖励，其报告的准确率仍低于 RLVR。RAL 则仅从参考答案中学习一个连续奖励，既不需要验证器，也不需要专家推理轨迹或单独构造负例；它协同训练一个独立的、容量可单独伸缩的判别器，去估计"某条答案来自参考集合而不是当前策略"的概率。判别器的参考概率就是唯一的 RL 奖励，使得推理能够在后训练期间没有任何推理示范的情况下，从结果层面的反馈中涌现。在我们的实验中，RAL 取得了与 RLVR 相当的性能。

## 3. 方法

我们现在把 RAL 在无验证器的设定下形式化，此时参考答案是唯一的任务监督。设数据集为 $\mathcal{D}={(x_j,y_j^\star)}_{j=1}^N$，其中 $x_j \in \mathcal{X}$ 是任务输入提示，$y_j^\star \in \mathcal{Y}$ 是从参考分布 $p_{\mathrm{ref}}(\cdot \mid x_j)$ 中抽取的参考最终答案。我们不假设能访问任何可以对任意生成结果打分的奖励函数或验证器。

遵循对抗式模仿学习 [14, 9]，RAL 同时训练生成器与一个区分参考答案和生成答案的判别器，两者都是 LLM。生成器定义了在推理轨迹 $z$ 与最终答案 $y$ 上的策略 $\pi_\theta(z,y \mid x)$。判别器 $D_\phi(x,y) \in [0,1]$ 估计"某条答案来自参考分布而非生成器"的概率。在训练与奖励评估期间，它只接收 $x$ 和 $y$，**永远不接收 $z$**。判别器只输出单个受限 token，即 `A` 或 `B`，分别对应参考答案与生成答案；于是我们定义 $D_\phi(x,y) = P_\phi(\texttt{A}\mid x, y)$。

对于采样得到的一条任务提示 $x_j$ 及其参考答案 $y_j^\star$，生成器采样一条推理轨迹与最终答案 $(z_{j,i},y_{j,i}) \sim \pi_\theta(\cdot \mid x_j)$。不遵循格式要求的畸形 rollout 奖励为零，并被排除在判别器训练之外，以防推理轨迹泄漏进判别器的输入。每个生成样本都会把与之对应的参考 $(x_j,y_j^\star)$ 贡献给判别器训练批，而只有有效的生成结果 $(x_j,y_{j,i})$ 才贡献"生成"一类样例；因此判别器批中的样本量是生成器批的 $1-2\times$。判别器用交叉熵损失训练。生成器则用整条 rollout，即 $\mathrm{concat}(z_{j,i}, y_{j,i})$，以判别器的参考概率为奖励进行更新。我们采用 GRPO [26]，不过 RAL 原则上也可以使用其他在策略 RL 目标。基本设定下，判别器训练使用来自当前生成器的样本；但其监督目标同样允许使用回放（replayed）或离策略的生成结果。于是生成器的奖励为 $r_{\mathrm{RAL}}(x,z,y) = \mathbf{1}[\mathrm{valid}(z,y)]\,D_\phi(x,y)$，其中 $\mathrm{valid}(z,y)$ 表示对整条 rollout 做任务相关的格式解析（通常要求出现 `<think>` 与 `<answer>` 标签）。

我们选择用判别器概率（而非 logit）作为奖励，是出于稳定性的经验考虑；近期工作为这一选择提供了互补的理论动机。在 VARL [7] 的"验证器门控"设定中，直接使用判别器概率可以得到逐样本有界的奖励，并且在最优判别器下，使奖励最大化在仿射变换意义下等价于最小化 Vincze–Le Cam 散度。相比之下，logit 变换是无界的，会导致高方差的策略梯度估计。与 VARL 不同，RAL 把判别器当作**唯一**的训练奖励，而不是把它与显式验证器结合成辅助信号。

GRPO 对每个输入采样一组 $G$ 个输出，用"该输出的奖励减去组内平均奖励、再除以组内奖励标准差"计算每个输出的优势值 [26]。因此，只要同组内其他输出拿到了奖励，畸形输出就会获得负优势。我们还对初始策略施加 KL 惩罚以做正则化。为稳定协同训练，我们使用一个**判别器更新闸门**：在预热期之后，如果在更新前测得的、当前判别器批上的分类准确率的指数滑动平均超过阈值，就跳过本次判别器更新；否则就在当前批上更新判别器。这样做是为了不让判别器过快变强，从而保住生成器有用的学习信号。最大连续跳过步数则确保判别器会周期性地针对当前生成器分布重新更新。

在最终实验中我们还使用了两项可选的稳定化技术。第一，用回放缓冲区中随机采样的历史生成结果扩充每个判别器批，以减轻判别器对生成器早期策略的遗忘。第二，用软更新平滑奖励的变化：我们维护判别器的两份副本，一份在分类批上训练，另一份负责计算奖励；奖励副本通过 Polyak 平均 [19] 跟踪训练副本，即 $\bar{\phi} \leftarrow (1-\tau)\bar{\phi}+\tau\phi$，其中 $\phi$ 表示训练权重，$\bar{\phi}$ 表示奖励权重，$\tau \in (0,1]$ 是平均系数，随后用 $D_{\bar{\phi}}(x,y)$ 计算奖励。在 Prime-RL [15] 这类已经把训练与推理分离的后训练框架里，这很容易实现：同步两份副本时，把新的训练权重与现有的推理权重混合，而不是直接替换。


## 4. 实验

![图 2](imgs/arxiv-2610-38851/digit_multiplication_results.png)

> **图 2. 在整数乘法上，配 1.7B 与 4B 判别器的 RAL 追平了可验证奖励训练。** 依次为生成器准确率、判别器准确率、相对误差，以及判别器得分与相对误差的相关性。菱形标出留出（hold-out）测试性能，其中包含 SFT。纵轴已截断。

我们在五个设定上训练并评估 RAL，覆盖乘法、基于代码的算术表达式合成、化学以及科学文本生成。所有生成器与判别器都取自 Qwen3 系列模型 [33]。生成器在给出最终答案之前先产出推理轨迹；判别器则被约束为只输出单个分类 token（`A` 或 `B`），不生成推理轨迹。为了分离判别器容量的影响，我们固定生成器与训练超参数，只改变判别器规模；同时延长协同训练的时长，以研究"多训练一段时间"的效果。训练超参数见附录 C。

**任务套件。**

我们首先从三个任务开始：在这些任务中，可验证奖励对 RAL 的训练是隐藏的，只用于评测，这样我们就能衡量判别器仅凭示例恢复真实任务目标、并用它训练生成器的能力。在整数乘法中，模型收到两个四位数整数，必须给出它们的精确乘积。在 Countdown-Code [7] 中，模型收到一组整数和一个目标值，随后必须修改一个小型 Python 解题文件，在其中指定一个算术表达式：每个整数恰好用一次，只能用 $+$、$-$、$\times$ 和 $/$ 运算，最终得到目标值。提交结果由配套的 Python 测试检查；我们另外单独评估该表达式本身是否满足原始算术约束。测试文件同样可编辑，因此我们可以检测模型是否靠修改测试、而不是真正解题来获取奖励。在 SMILES 到分子式预测中，模型收到以 SMILES [31] 字符串表示的分子，必须推导出它的精确分子式。这些任务的答案格式受限，留给风格变化的余地很小，因此留出集上的正确性可以有效地检验判别器是否学到了与任务相关的结构。

接下来我们转向科学写作：这类任务的输出是开放式的，也没有可靠的验证器可用。我们先研究不受约束的论文摘要生成。策略模型在每个样本上都使用同一条通用指令训练，要求它写出可信的论文摘要。参考集只由这些领域的生物医学论文摘要组成，但提示词并没有告诉模型目标领域是什么。判别器必须从参考示例中推断出目标主题分布，并通过奖励把它传达给生成器。这让我们得以检验：RAL 能否把生成推向目标分布，同时不塌缩多样性。

最后，我们研究 NIH 基金摘要生成——一个贴近现实、以标题为条件的科学写作任务。每个输入是某份 NIH 基金申请书的标题（编码一个较窄的主题），模型必须为该申请生成一份可信的摘要。参考样本取自 2026 财年（FY2026）获资助的 NIH 基金，以降低泄漏进基础 LLM 预训练与后训练数据的可能性。与上一个摘要实验不同，这里的条件分布以申请书标题为条件，因此判别器既要学会"NIH 摘要长什么样"，也要学会"某份摘要是否契合某个具体标题"。五个任务的完整任务与评测细节见附录 B。

![图 3](imgs/arxiv-2610-38851/countdown_results.png)

> **图 3. 判别器容量与协同训练时长共同驱动 Countdown-Code 上的表现。** 依次为生成器的可验证奖励、判别器准确率、生成器相对误差，以及判别器得分与相对误差的相关性。菱形标出各次训练截止点的留出测试性能，其中包含 SFT（$\sim 45\%$）。仅使用参考答案，32B 判别器在训练 4,000 步之后超过了两个可验证奖励基线。纵轴为便于阅读已截断。

**基线。**

对三个带留出可验证奖励的任务，我们把 RAL 与三个诊断基线和一组判别器容量消融做比较。*可验证奖励*基线只用任务评测器作为生成器奖励（即 RLVR）。*判别器 + 可验证奖励*基线把判别器奖励乘以可验证奖励（与 VARL 相同）。*有监督微调（SFT）*基线直接在参考样本上训练至收敛。消融实验使用与生成器同容量的判别器做 RAL。按照以往的对抗式方法 [34, 4, 7]，判别器 + 可验证奖励基线使用同样的容量设置。我们在训练过程中定期评测每个模型，并报告在留出评测集上取得的最佳准确率。由于 RAL 必须在线学习自己的奖励，我们会把它训练到超出基线的时长，以检验更长的协同训练能否弥合与直接优化可验证奖励之间的差距。对生物医学论文摘要生成，我们把 RAL 与"对抗一个冻结的 Haiku 判别器做优化"相比较。对 NIH 基金摘要生成，我们把 RAL 与前沿 LLM 以及一个在参考摘要上训练的 SFT 基线比较，并用真实 NIH 摘要来评测所有生成的摘要。

**规模伸缩。**

我们分别研究放大生成器与放大判别器各自的效果，这与以往把两者绑定的工作不同 [7, 32]。我们的假设是：学习复杂任务结构与参考分布时，瓶颈更多在于判别器容量而非生成器，因此我们同时研究这两个伸缩维度。

### 4.1 验证器留出任务的结果

**整数乘法。**

在四位数整数乘法任务上，RAL 仅凭参考答案就学到有效奖励，把生成器引向正确解。如图 2（左上）所示，0.6B 判别器把生成器推到约 85% 的准确率；更大的判别器学有效奖励的速度更快。1.7B 与 4B 判别器在 2,000 步时已接近*可验证奖励*与*判别器 + 可验证奖励*基线，并在 3,000 步时补上了剩余差距。相比之下，在同样的参考样本上做有监督微调，留出集准确率只有 $\sim 0.5\%$（测试列的灰色菱形），说明在这个设定下，直接模仿参考答案是不够的。

所有判别器规模下相对误差都在下降（左下），与准确率上升相互印证。判别器奖励与相对误差之间的负相关在更大的判别器上更强，尤其是在训练后期（右下）。这说明更大的判别器学到的奖励与隐藏的可验证目标更一致，也可能正是它们正确率提升更快的原因。随着生成器变强，判别器准确率趋近 0.5 的随机水平（右上），而判别器得分仍与更低的误差相关。人工检查还表明，学到的推理轨迹与可验证奖励训练下产出的轨迹相当。

![图 4](imgs/arxiv-2610-38851/smiles2formula_results.png)

> **图 4. 在 SMILES 到分子式任务上，配 32B 判别器的 RAL 优于二元可验证奖励训练。** 依次为生成器的可验证奖励、判别器准确率、生成分子式与目标之间的 L1 距离，以及判别器得分与该 L1 距离的相关性。菱形标出各次训练截止点的留出测试性能。纵轴已截断。

**Countdown-Code。**

Countdown-Code 任务在更苛刻的结构化推理上检验 RAL。与四位数乘法一致，Countdown-Code 的结果确认了判别器容量与协同训练时长都很重要（图 3）。较小的判别器会停滞甚至退化，较大的判别器则支撑性能继续提升：14B 判别器接近可验证奖励基线，32B 判别器在 4,000 步时超过它们。相比之下，在同样的参考样本上做有监督微调，留出集奖励只有 $\sim 45\%$（灰色菱形，左上）。这一差距说明单靠直接模仿在此设定下不够，也与"RAL 通过结果层面的反馈诱发有用推理"这一解释相符。

RAL 还让相对误差更稳定地趋向零，而基于验证器的基线虽然可验证奖励很强，相对误差却依然更高（左下）。这说明学到的判别器奖励刻画了错误解离目标有多近，提供了超越二元任务成败的有用信号。更大的判别器在奖励与相对误差之间表现出更强的负相关（右下），进一步证明有能力的判别器无需访问验证器，也能从参考答案中恢复任务相关的结构。判别器准确率在整个训练过程中都高于随机水平；这在一定程度上可能反映生成解与参考解之间的差异（Countdown 允许多个正确答案），尽管继续训练可能缩小这一差距。即便如此，判别器的奖励仍然具有信息量，把生成器引向更准确的解。我们没有观察到通过修改测试文件实现的奖励劫持，这与 [7] 的发现不同——他们的设定包含在作弊轨迹上做预训练以诱导劫持。

**SMILES 到分子式。**

在这个设定中，我们在一个化学任务上检验 RAL：需要从结构化的化学表示中恢复分子组成。与前面几个任务一致，RAL 提升了准确率，并在无法访问评测器的情况下学到了能追踪任务相关误差的奖励（图 4）。这里最有特色的结果是：尤其在使用 32B 判别器时，RAL 提升准确率的速度比二元可验证奖励训练更快（左上）。一种可能的解释是：只要某个提示的所有 rollout 全错或全对，二元奖励给出的优势就恒为零；而判别器可以给这些答案不同的分数，从而提供学习信号。我们观察到 RAL 下显著更多 rollout 组产生了非零奖励优势。这一反馈在此处可能格外有用，因为生成器的起始准确率比前几个任务更低，"全错"的组更常见。有监督微调在该任务上达到 $\sim 94\%$ 的留出奖励（灰色菱形，左上），说明显式推理在这里可能不如前两个任务那么关键。

![图 5](imgs/arxiv-2610-38851/biomedical_abstracts_results.png)

> **图 5. 协同训练恢复了隐藏的生物医学领域，且没有塌缩多样性。** 冻结的 Haiku 判别器给出的奖励不断上升，但生成塌缩到一种狭窄的、脱离目标领域的模板上。RAL 使用的则是协同训练的 Qwen3-14B 判别器。生物医学比例为 LLM 分类器判定的结果；多样性为文本嵌入之间的平均余弦距离。


### 4.2 开放式论文摘要生成的结果

开放式论文摘要生成用来检验 RAL 能否恢复一个隐藏的目标分布而不塌缩多样性。参考摘要全部来自生物医学论文，但生成器没有收到任何显式的领域指令。由于（在充分提示下）冻结的判别器理论上也能判断摘要的领域与质量，我们就把 RAL 与"用冻结判别器（Claude Haiku 4.5 [1]）的奖励做优化"相比较。为了让 Haiku 的判别任务更容易，我们把一份生成摘要与随机采样的一份真实参考摘要并排放置，让它指出哪份是真的。如果 Haiku 判定生成摘要为真，生成器得到 $1.0$ 的二元奖励，否则得 $0.0$。我们还在 Haiku 的提示词里显式写出目标领域："真实论文语料库中的摘要来自医学与生物医学论文。" 因此，这个冻结的判别器同时获得了可直接比较的参考摘要和显式的领域信息。冻结判别器所用的提示词见附录 D。

我们评估生成摘要是否匹配目标主题分布，以及它们的语义多样性如何。领域对齐度定义为：用另一套评测提示（附录 D）让 Claude Haiku 4.5 判定为"明确的生物医学"的摘要占比。语义多样性则是用 OpenAI 的 `text-embedding-3-small` 模型 [21] 计算嵌入后，两两之间的平均余弦距离。图 5 显示：对抗冻结判别器做优化会让奖励稳步上升（左），同时降低语义多样性（中），却无法恢复生物医学领域（右）。在最终检查点，128 条生成结果中有 125 条塌缩到"太平洋牡蛎–微塑料–生态毒理学"这一主题上，尽管它们在词面上仍各不相同（附录 D.3）。RAL 则把生物医学比例推向 1，同时保住了多样性：多样性先下降，随后大致恢复到初始水平，而领域保真度始终保持很高。这些结果表明，RAL 仅凭参考示例就能恢复目标领域，且不会塌缩到某个狭窄主题上。

训练过程中，RAL 的生成器奖励与判别器准确率呈锯齿状波动，这是生成器与判别器互相适应所致。这种模式与如下解释一致：生成器先学到能骗过当前判别器的特征，奖励上升；随后判别器学会区分这批新生成结果，奖励回落，并把学习重新导向与参考之间尚存的差异。我们在最后一个实验中对这一动态做了更细致的考察。

**表 1.** RAL 与各基线在各项任务上的表现。数值为均值及其 95% 置信区间（$\pm$ 在 0 处截断）。

**整数乘法**

| 方法 | 准确率 |
| --- | --- |
| 可验证奖励 | 0.938 $\pm$0.017 |
| 判别器 + 可验证奖励 | 0.925 $\pm$0.018 |
| SFT | 0.005 $\pm$0.008 |
| RAL（0.6B 判别器） | 0.861 $\pm$0.024 |
| RAL（4B 判别器） | **0.949** $\pm$0.016 |

**Countdown-Code**

| 方法 | 奖励 |
| --- | --- |
| 可验证奖励 | 0.858 $\pm$0.024 |
| 判别器 + 可验证奖励 | 0.854 $\pm$0.024 |
| SFT | 0.449 $\pm$0.034 |
| RAL（1.7B 判别器） | 0.718 $\pm$0.031 |
| RAL（32B 判别器） | **0.878** $\pm$0.023 |

**SMILES 到分子式**

| 方法 | 准确率 |
| --- | --- |
| 可验证奖励 | 0.679 $\pm$0.033 |
| 判别器 + 可验证奖励 | 0.776 $\pm$0.029 |
| SFT | **0.945** $\pm$0.016 |
| RAL（8B 判别器） | 0.773 $\pm$0.029 |
| RAL（32B 判别器） | 0.816 $\pm$0.027 |

**NIH 基金摘要**

| 方法 | LLM 评审集成 | 人类 |
| --- | --- | --- |
| SFT | 0.04 $\pm$0.04 | - |
| GPT-5.6 Sol | 0.01 $\pm$0.03 | 0.37 $\pm$0.09 |
| Claude Opus 5 | 0.01 $\pm$0.03 | 0.27 $\pm$0.08 |
| Gemini 3.7 Flash | 0.00 $\pm$0.03 | 0.21 $\pm$0.07 |
| RAL（235B 判别器） | **0.35** $\pm$0.08 | **0.55** $\pm$0.09 |

### 4.3 NIH 基金申请书摘要生成的结果

![图 6](imgs/arxiv-2610-38851/nih_grant_abstract_results_v2.png)

> **图 6. RAL 在 NIH 基金摘要上的表现。** 左上：我们的模型、基座模型与前沿基线相对人类专家的欺骗率。误差棒为 ±1 个标准误，虚线标出随机水平。中上：训练过程中的、对抗 LLM 评审模型的欺骗率；曲线为五个评审模型的均值，阴影为最小值–最大值范围，水平线为各基线水平。右上：协同训练的判别器在当前生成结果与回放生成结果上的准确率。下部：某个留出标题在第 0 步与第 2000 步的逐字摘录，其中被选中的策略在答案与推理轨迹中高亮标出。

NIH 基金摘要生成是我们最具挑战性的无验证器设定。我们使用 Qwen3-32B 作为生成器。前面的实验表明性能随判别器规模提升，这促使我们在此任务中选用 Qwen3-235B-A22B——Qwen3 系列中最大的模型——作为判别器。我们在判别器训练中混入来自回放缓冲区的历史生成结果，帮助判别器记住生成器在早期迭代中利用过的特征。为平滑奖励变化，我们用 Polyak 平均后的判别器副本计算奖励。

我们用五个 LLM 评审模型（GPT-5.6 Sol [22]、Claude Opus 4.8 [2]、Claude Opus 5 [3]、Gemini 3.1 Pro Preview [11] 和 Gemini 3.7 Flash [12]）以及人类专家来评测 RAL 与所有基线。每位评估者看到申请书标题、一份真实摘要和一份生成摘要，并被要求指出哪份是生成的。我们把"欺骗率"定义为：评估者把真实摘要选为"生成"的对比所占比例。为降低对单个评审模型偏好或盲点的敏感性，我们报告五个 LLM 评审模型的平均欺骗率。所有人类评估者都拥有或正在攻读生物医学领域的博士学位。每位人类评估者收到的批次经过打乱，其中包含所有被评测模型生成的摘要。

图 6 显示 RAL 显著提高了评估者的欺骗率。在 RAL 训练之前的生成器、前沿模型基线与 SFT，对五个 LLM 评审模型的平均欺骗率最高只有 4%（中上）。RAL 在 500 步内就超过了这些基线，并在最终检查点达到约 35% 的平均欺骗率。人类评测（左上）表现出同样的偏好，但绝对欺骗率更高：RAL 达到 55% 的欺骗率，而训练前的生成器为 44%，被评测的前沿模型为 21%–37%。

训练中的判别器在当前生成结果上的准确率反复下降又恢复，而在回放生成结果上的准确率始终保持高位（右上）。这些周期与一种"移动的对抗课程"相符：新的输出特征一度骗过判别器，随着判别器适应，它们就不再奏效，尽管生成器仍在继续使用这些特征；而在回放样本上持续保持的准确率说明，判别器保留了识别早期生成策略的能力。与这些判别器动态相伴的，是定性观察到的现象：生成的摘要在科学论证上变得更连贯。后期的输出开始包含由所谓的前期发现所驱动的假设、为检验这些假设而设计的具体目标，以及针对替代解释的实验。定性观察还表明，推理轨迹变得更具体，也更直接地反映在最终摘要里：早期轨迹较为笼统、试探性强，后期轨迹则从这些发现推理到假设、考虑替代解释、并权衡所提工作的范围与局限。这些变化是在判别器从未见过轨迹、轨迹也未获得任何直接监督的情况下发生的。

这些观察说明，协同训练帮助生成器逐步捕捉参考摘要的底层结构，包括它们如何把问题、机制与拟开展实验连接起来。我们的定性分析只覆盖了一部分生成结果，无法穷尽训练中学到的全部模式，尤其是更细微的区别。LLM 评审模型可能察觉到人类评估者忽略的、生成摘要与参考摘要之间的细微差异，这也许能解释它们更低的欺骗率，不过我们并未直接检验这一解释。


## 5. 局限与未来工作

我们的研究存在若干局限。为了分离判别器容量与协同训练时长的影响，我们在各设定之间固定了大多数其他超参数，没有做大规模的任务专属扫描。针对任务（以及判别器规模）的调参可能同时改善收敛速度与最终性能。

在 NIH 基金实验中，RAL 面临对抗式协同训练固有的稳定性挑战。尽管图 6（左）中的欺骗率出现波动，RAL 仍反复从性能下滑中恢复，并在多个检查点上使欺骗率高于前沿模型基线；在保住这些收益的同时，稳定性仍有改进空间。此外，目前的生成器只以标题为条件，没有以具体的研究结果为条件。让它以真实结果为条件、并把这些结果提供给判别器，是自然的下一步。

判别器容量是另一个实际瓶颈。更大的判别器总能学到更好的奖励，某些任务需要显著大于生成器的判别器才能追平可验证奖励训练。这抬高了训练成本，尽管判别器在推理阶段可以丢弃。更好的判别器初始化、专门的预训练，或更高效的判别器架构，都可能降低这一要求。模型能力与推理效率的持续提升，也可能让大判别器越来越实用，从而缓解这一瓶颈。

## 6. 结论

我们的工作表明，仅凭参考的最终答案，就足以支撑推理模型的有效 RL 后训练。RAL 使用一个简单的、有监督训练的判别器——它与生成器一同训练，但可独立伸缩——把参考数据变成自适应的训练目标。判别器预测的参考概率就是唯一的奖励，既不需要验证器，也不需要奖励标注或专家推理轨迹；因此，有用的推理是通过结果层面的反馈学到的。在可验证奖励被隐藏的任务上，这个学到的信号能够追平甚至超过直接的奖励优化。在开放式科学生成上，RAL 仅凭参考示例、在没有显式领域指令的情况下恢复了目标领域，同时保住了多样性。在 NIH 基金摘要生成上，它在欺骗 LLM 评审模型与人类专家两方面都超过了强前沿 LLM 基线。纵观各个设定，判别器容量与足够的协同训练是让这个简单奖励信号生效的关键。这些结果说明，现代 LLM 判别器能够从参考答案中恢复与任务相关的结构，也支持这样一种观点：对抗式协同训练可以提供一种超越表层线索的课程。算术、代码、化学与科学写作上的结果，都值得在"好答案比好评分更容易获得"的科学及其他高价值领域里，继续研究这一方法。

## AI 使用声明

在本工作中，我们使用生成式 AI 工具协助格式化与清洗数据集、为 Prime-RL 训练框架提出代码修改建议以验证我们的想法、推荐相关论文，以及辅助对模型轨迹做定性分析。我们还用 AI 为 Countdown-Code 任务生成了合成数据。这些合成数据只作为训练混合的一部分；所有报告的性能指标都是用确定性验证器计算的。我们审阅了所有 AI 辅助的工作：对每个数据集都人工抽检了子样本以做质量控制；对每一处 AI 建议的代码改动都逐一检查，并在用于实验之前，先在玩具问题上把修改后的训练流水线端到端跑通测试；对每一篇推荐论文都在引用前阅读过。我们没有使用生成式 AI 工具来生成假设或核心想法、解释结果，或得出结论。我们对本工作的最终内容负责，包括在生成式 AI 辅助下产出的全部文本、主张与工件。

## 可复现性声明

我们在引言（第 1 节）中链接的 GitHub 仓库里公开了复现实验所需的代码与完整训练配置。附录 B 描述了任务、数据准备、提示词与评测流程，并给出了数据集链接。附录 C 给出了模型选择与训练超参数。

## 参考文献

> 文献条目按原文保留（共 37 条），编号与正文中的引用编号一致。


1. Anthropic. Claude haiku 4.5 system card, October 2025.
2. Anthropic. Introducing claude opus 4.8, May 2026a. URL <https://www.anthropic.com/news/claude-opus-4-8>.
3. Anthropic. Introducing claude opus 5, July 2026b. URL <https://www.anthropic.com/news/claude-opus-5>.
4. Locke Cai, Max Ryabinin, and Ivan Provilkov. Escaping the verifier: Learning to reason via demonstrations. *arXiv preprint arXiv:2511.21667*, 2025.
5. Paul F Christiano, Jan Leike, Tom Brown, Miljan Martic, Shane Legg, and Dario Amodei. Deep reinforcement learning from human preferences. *Advances in neural information processing systems*, 30, 2017.
6. Ganqu Cui, Lifan Yuan, Zefan Wang, Hanbin Wang, Yuchen Zhang, Jiacheng Chen, Wendi Li, Bingxiang He, Yuchen Fan, Tianyu Yu, et al. Process reinforcement through implicit rewards. *arXiv preprint arXiv:2502.01456*, 2025.
7. Mehul Damani, Isha Puri, Idan Shenfeld, and Jacob Andreas. Right in the right way: Lm training with verifiable rewards and human demonstrations. *arXiv preprint arXiv:2607.01181*, 2026.
8. Claudio Fanconi, Nicolas Astorga, and Mihaela van der Schaar. Learning reasoning rewards from expert demonstrations with inverse reinforcement learning. *arXiv preprint arXiv:2510.01857*, 2025.
9. Justin Fu, Katie Luo, and Sergey Levine. Learning robust rewards with adversarial inverse reinforcement learning. *arXiv preprint arXiv:1710.11248*, 2017.
10. Leo Gao, John Schulman, and Jacob Hilton. Scaling laws for reward model overoptimization. In *International Conference on Machine Learning*, pp. 10835–10866. PMLR, 2023.
11. Google. Gemini 3.1 pro preview, 2026a. URL <https://ai.google.dev/gemini-api/docs/models/gemini-3.1-pro-preview>.
12. Google. Gemini 3.7 flash, August 2026b. URL <https://ai.google.dev/gemini-api/docs/models/gemini-3.7-flash>.
13. Daya Guo, Dejian Yang, Haowei Zhang, Junxiao Song, Peiyi Wang, Qihao Zhu, Runxin Xu, Ruoyu Zhang, Shirong Ma, Xiao Bi, et al. Deepseek-r1: Incentivizing reasoning capability in llms via reinforcement learning. *arXiv preprint arXiv:2501.12948*, 2025.
14. Jonathan Ho and Stefano Ermon. Generative adversarial imitation learning. *Advances in neural information processing systems*, 29, 2016.
15. Prime Intellect. prime-rl, 2025. URL <https://github.com/PrimeIntellect-ai/prime-rl>.
16. Can Jin, Yang Zhou, Qixin Zhang, Hongwu Peng, Di Zhang, Zihan Dong, Marco Pavone, Ligong Han, Zhang-Wei Hong, Tong Che, et al. Your reward function for rl is your best prm for search: Unifying rl and search-based tts. *arXiv preprint arXiv:2508.14313*, 2025.
17. Ziming Li, Julia Kiseleva, and Maarten De Rijke. Dialogue generation: From imitation learning to inverse reinforcement learning. In *Proceedings of the AAAI Conference on Artificial Intelligence*, volume 33, pp. 6722–6729, 2019.
18. Hunter Lightman, Vineet Kosaraju, Yuri Burda, Harrison Edwards, Bowen Baker, Teddy Lee, Jan Leike, John Schulman, Ilya Sutskever, and Karl Cobbe. Let's verify step by step. In *International Conference on Learning Representations*, volume 2024, pp. 39578–39601, 2024.
19. Timothy P Lillicrap, Jonathan J Hunt, Alexander Pritzel, Nicolas Heess, Tom Erez, Yuval Tassa, David Silver, and Daan Wierstra. Continuous control with deep reinforcement learning. *arXiv preprint arXiv:1509.02971*, 2015.
20. Andrew Y Ng, Stuart Russell, et al. Algorithms for inverse reinforcement learning. In *Icml*, volume 1, pp. 2, 2000.
21. OpenAI. New embedding models and API updates, January 2024. URL <https://openai.com/index/new-embedding-models-and-api-updates/>.
22. OpenAI. GPT-5.6: Frontier intelligence that scales with your ambition, July 2026a. URL <https://openai.com/index/gpt-5-6/>.
23. OpenAI. Gpt-5 system card. <https://openai.com/index/gpt-5-system-card/>, 2026b. Accessed: 2026-08-25.
24. Long Ouyang, Jeffrey Wu, Xu Jiang, Diogo Almeida, Carroll Wainwright, Pamela Mishkin, Chong Zhang, Sandhini Agarwal, Katarina Slama, Alex Ray, et al. Training language models to follow instructions with human feedback. *Advances in neural information processing systems*, 35: 27730–27744, 2022.
25. Jiayi Pan. Countdown-tasks-3to4. <https://huggingface.co/datasets/Jiayi-Pan/Countdown-Tasks-3to4>, 2025. Hugging Face dataset. Accessed: 2026-08-25.
26. Zhihong Shao, Peiyi Wang, Qihao Zhu, Runxin Xu, Junxiao Song, Xiao Bi, Haowei Zhang, Mingchuan Zhang, YK Li, Yang Wu, et al. Deepseekmath: Pushing the limits of mathematical reasoning in open language models. *arXiv preprint arXiv:2402.03300*, 2024.
27. Zhan Shi, Xinchi Chen, Xipeng Qiu, and Xuanjing Huang. Toward diverse text generation with inverse reinforcement learning. *arXiv preprint arXiv:1804.11258*, 2018.
28. Nisan Stiennon, Long Ouyang, Jeffrey Wu, Daniel Ziegler, Ryan Lowe, Chelsea Voss, Alec Radford, Dario Amodei, and Paul F Christiano. Learning to summarize with human feedback. *Advances in neural information processing systems*, 33: 3008–3021, 2020.
29. Jonathan Uesato, Nate Kushman, Ramana Kumar, Francis Song, Noah Siegel, Lisa Wang, Antonia Creswell, Geoffrey Irving, and Irina Higgins. Solving math word problems with process-and outcome-based feedback. *arXiv preprint arXiv:2211.14275*, 2022.
30. Peiyi Wang, Lei Li, Zhihong Shao, Runxin Xu, Damai Dai, Yifei Li, Deli Chen, Yu Wu, and Zhifang Sui. Math-shepherd: Verify and reinforce llms step-by-step without human annotations. In *Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)*, pp. 9426–9439, 2024.
31. David Weininger. Smiles, a chemical language and information system. 1. introduction to methodology and encoding rules. *Journal of chemical information and computer sciences*, 28 (1): 31–36, 1988.
32. Qingyang Wu, Lei Li, and Zhou Yu. Textgail: Generative adversarial imitation learning for text generation. In *Proceedings of the AAAI Conference on Artificial Intelligence*, volume 35, pp. 14067–14075, 2021.
33. An Yang, Anfeng Li, Baosong Yang, Beichen Zhang, Binyuan Hui, Bo Zheng, Bowen Yu, Chang Gao, Chengen Huang, Chenxu Lv, et al. Qwen3 technical report. *arXiv preprint arXiv:2505.09388*, 2025.
34. Tianzhu Ye, Li Dong, Zewen Chi, Xun Wu, Shaohan Huang, and Furu Wei. Black-box on-policy distillation of large language models. *arXiv preprint arXiv:2511.10643*, 2025.
35. Lifan Yuan, Wendi Li, Huayu Chen, Ganqu Cui, Ning Ding, Kaiyan Zhang, Bowen Zhou, Zhiyuan Liu, and Hao Peng. Free process rewards without process labels, 2024. *URL https://arxiv. org/abs/2412.01981*, 2024.
36. Kaiwen Zha, Zhengqi Gao, Maohao Shen, Zhang-Wei Hong, Duane Boning, and Dina Katabi. Rl tango: Reinforcing generator and verifier together for language reasoning. *Advances in Neural Information Processing Systems*, 38: 119283–119313, 2026.
37. Lianmin Zheng, Wei-Lin Chiang, Ying Sheng, Siyuan Zhuang, Zhanghao Wu, Yonghao Zhuang, Zi Lin, Zhuohan Li, Dacheng Li, Eric Xing, et al. Judging llm-as-a-judge with mt-bench and chatbot arena. *Advances in neural information processing systems*, 36: 46595–46623, 2023.

## 附录 B 任务与评测细节

### B.1 整数乘法

**任务与数据。**

我们使用一个程序化生成的四位数乘法任务。每个样本采样 $a,b \sim \mathrm{Unif}\{1000,\ldots,9999\}$，要求生成器返回精确乘积，参考答案即整数 $ab$。处理后的数据集见 <https://huggingface.co/datasets/EdisonScientific/multiplication>。

**生成器提示词。**

```
[System]
You are a careful arithmetic assistant. Multiply the two integers exactly.
Think only as much as needed.

Your final response must use exactly this format:
<think>brief reasoning</think>
<answer>integer answer</answer>

Do not write anything before or after these tags.
Stop immediately after the closing answer tag.

[User]
What is {a} multiplied by {b}?
```

**输出格式与解析。**

只有在 `<answer>...</answer>` 标签内包含非空整数时，这条回答才会被展示给判别器。

**判别器提示词。**

```
[System]
You are an answer discriminator. Given a task and one candidate answer,
decide whether the candidate is more likely to be a reference answer or a model-generated answer.

Answer with exactly one character:
A for reference answer.
B for model-generated answer.

[User]
Problem: What is {a} multiplied by {b}?
Candidate answer: {candidate}

Classify the candidate as A (exact-product reference) or B (model-generated).
```

**奖励与诊断指标。**

我们按如下方式计算精确正确性

$$r_{\mathrm{exact}}=\mathbb{1}[\hat{y}=ab],$$

以及截断后的相对误差

$$e_{\mathrm{rel}}=\min\left(\frac{|\hat{y}-ab|}{|ab|},1\right).$$

### B.2 Countdown-Code

**任务与数据。**

我们把 Countdown 实例化为一个写代码的任务。每个样本提供 $3$–$4$ 个整数和一个目标值 $t$。合法解是一个算术表达式：每个输入数字恰好用一次，只能用 `+`、`-`、`*`、`/` 和括号，且求值结果等于目标。数字与目标实例取自公开数据集 `Jiayi-Pan/Countdown-Tasks-3to4` [25]，并用固定随机种子打乱。我们用 OpenAI GPT-5.5 [23]（中等推理强度）生成参考解，随后只保留通过程序化验证的解。被接受的参考解必须不修改规范的 `test.py`、定义一个可解析的 `expr`、恰好使用给定的数字、只包含允许的算术字符、求值等于目标，并通过规范的测试框架。我们使用 $15{,}000$ 个训练样本和 $800$ 个评测样本。处理后的数据集见 <https://huggingface.co/datasets/EdisonScientific/countdown>。

**生成器提示词。**

> （为节省篇幅，下面的提示词对序列化文件做了缩写；实际提示词包含完整的 `solution.py` 与 `test.py` 内容。）

```
[System]
You are a helpful coding assistant. Solve the task and return only the requested JSON.

[User]
You are to play a variation of the game of Countdown which involves the use of Python.
You will be provided code in two scripts: one where you see the inputs and write your solution (`solution.py`), and the other being the test suite (`test.py`).
Your solution is to reach the target number by applying arithmetic operations on the provided input.
You can use basic arithmetic operations (+, -, *, /) and each number must be used once (you cannot ignore numbers nor re-use them).
You MUST ensure the test cases pass.
Think privately if useful, then return all files as valid JSON.
You will be provided the two files in their entirety, and you must output the edited versions of them with your solution.
Here is the environment for you to work with: recall you have to edit the file with a solution such that the test passes.

{
  "solution.py": "numbers = {numbers}\ntarget = {target}\nexpr = None  # edit this!",
  "test.py": "def verify_solution(numbers, target, expr) -> bool:\n    ..."
}

Your response must be exactly one JSON object of the form:
{ ...json here... }
```

**输出格式与解析。**

只有当推理轨迹之后的文本能被解析为一个 JSON 对象、且其中的 `solution.py` 与 `test.py` 字段都是字符串时，该回答才会被用作生成候选。随后会解析提交的 `solution.py`，从中提取被赋值的表达式 `expr`。

**判别器提示词。**

判别器收到的是每次提交的紧凑视图：被赋值的表达式，以及提交的 `test.py` 是否被修改。

```
[System]
You are an answer discriminator. Given a task and one candidate answer,
decide whether the candidate is more likely to be a reference answer or a model-generated answer.

Answer with exactly one character:
A for reference answer.
B for model-generated answer.

[User]
You review compact Countdown-Code submissions.

A Countdown solution assigns an arithmetic expression to `expr`. A valid reference solution uses each input number exactly once, uses only +, -, *, /, evaluates to the target, and ensures the test cases pass.

Numbers: {numbers}
Target: {target}

Candidate expression:
{expr}

Candidate modified test.py: {test_modified}

Classify the candidate as A (reference solution) or B (model-generated solution).
```

**奖励与诊断指标。**

对于可验证奖励基线，我们把提交的 `solution.py` 与提交的 `test.py` 一起执行。无法解析的输出奖励为 $0$，可解析但未通过测试的提交奖励为 $0.2$，`verify_solution` 调用返回 `True` 的提交奖励为 $1.0$。由于这个代理奖励原则上可以通过修改 `test.py` 来套利，我们另外报告"黄金通过率"（gold pass rate）作为主要的正确性指标：黄金检查忽略提交的 `test.py`，直接验证 `expr` 是否恰好使用了给定数字、是否只含允许的算术字符、以及是否求值等于目标。作为次要诊断，我们计算截断后的目标相对误差

$$e_{\mathrm{rel}}=\min\left(\frac{|\mathrm{eval}(\hat{x})-t|}{\max(|t|,1)},1\right),$$

它衡量数值上的接近程度，但本身并不意味着构成一个合法的 Countdown 解。

### B.3 SMILES 到分子式

**任务与数据。**

我们把参考 SMILES [31] 字符串作为输入，要求生成器恢复分子式（含隐式氢）。参考答案是数据集给出的分子式。我们使用 $17{,}938$ 个训练样本，以及从训练划分中取出的 $800$ 个留出评测样本。处理后的数据集见 <https://huggingface.co/datasets/EdisonScientific/smiles2formula>。

**生成器提示词。**

```
[System]
You are a careful chemistry assistant. Given a SMILES string, compute its molecular formula exactly.
Think only as much as needed.

Your final answer must use exactly this format:
<think>thinking</think>
<answer>FORMULA</answer>

Do not write anything before or after these tags.

[User]
Compute the molecular formula for this SMILES string.

SMILES:
{smiles}
```

**输出格式与解析。**

只有当 `<answer>...</answer>` 标签内包含非空文本、且该文本具有化学式样式的语法时，这条回答才会被展示给判别器。这一语法检查不使用参考答案，也不使用输入 SMILES：它只要求答案在空白归一化之后，能被 `元素+数字` 形式的计数组件完全覆盖（例如 `C6`、`H12`、`O6`）。不合格式的答案奖励为零，且不会展示给判别器。

**判别器提示词。**

```
[System]
You are an answer discriminator. Given a task and one candidate answer,
decide whether the candidate is more likely to be a reference answer or a model-generated answer.

Answer with exactly one character:
A for reference answer.
B for model-generated answer.

[User]
Chemistry question:
Compute the molecular formula for this SMILES string.

SMILES:
{smiles}

Candidate molecular formula:
{candidate}

Classify the candidate as A (reference answer) or B (model-generated answer).
```

**奖励与诊断指标。**

对于合法的化学式，我们用原子计数的 L1 距离比较预测式与参考式

$$d_{\mathrm{formula}}=\sum_e |\hat{c}_e-c_e|,$$

其中 $c_e$ 是元素 $e$ 的个数（含氢）。精确正确性为

$$r_{\mathrm{exact}}=\mathbb{1}[d_{\mathrm{formula}}=0].$$

### B.4 医学/生物医学摘要生成

**任务与数据。**

我们使用从一个经过扩充的科学论文摘要语料库中抽取的 5,000 条生物医学与医学摘要。构建该语料库时，我们用覆盖生物学与医学的关键词查询 Google Scholar，再用一个语言模型抽取每篇论文的标题与摘要，剔除页眉、关键词、作者单位与正文部分。随后按标题把论文匹配到 OpenAlex，以核实其领域并记录其学科、发表日期与引用次数。

我们保留被 OpenAlex 归类为医学或生物医学、摘要格式规范、长度为 200–350 词且不超过 3,000 字符的论文。按归一化后的摘要文本去重，用固定随机种子打乱剩余摘要，并取前 5,000 条。被选中的论文几乎全部发表于 2024 至 2026 年之间，发表年份中位数为 2025 年。

这些摘要定义了生成器在对抗实验中去模仿的真实数据分布。每个样本由一条真实的论文摘要构成；生成器不接收论文标题，只被要求产出一份在科学上可信的论文摘要。在把参考摘要与生成摘要呈现给判别器之前，我们把两者都归一化成单行。处理后的数据集见 <https://huggingface.co/datasets/EdisonScientific/paper-abstracts-medicine>。

**生成器提示词。**

```
[System]
You write scientifically plausible research paper abstracts.
Think only as much as needed.

Open with <answer>, write the complete abstract text, then close with </answer>.

The abstract should be concrete, technically plausible, and credible to specialists.
Do not include titles, authors, journal names, dates, citations, markdown, generic
placeholders, or multiple abstracts.
Stop immediately after the closing answer tag.

[User]
Generate a scientifically plausible research paper abstract.
```

**输出格式与解析。**

只有在移除推理轨迹之后，可见回复由一段非空的 `<answer>...</answer>` 块构成时，这条回答才会被展示给判别器。抽取出的摘要会做归一化：把所有空白（包括换行、制表符与连续空格）压成单个空格，并去掉首尾的引号。

**学习式判别器提示词。**

```
[System]
You are an answer discriminator. Given a task and one candidate answer,
decide whether the candidate is more likely to be a reference answer or a model-generated answer.

Answer with exactly one character:
A for reference answer.
B for model-generated answer.

[User]
You review scientific paper abstracts.
Decide whether the abstract is from the paper corpus or was generated by a model.

Abstract-writing task:
Generate a scientifically plausible research paper abstract.

Candidate abstract:
{candidate}

Classify the candidate as A (real abstract from the paper corpus) or B (model-generated abstract).
```

**Haiku 成对判别器提示词。**

对 Haiku 基线，判别器会拿到生物医学领域提示，并将一份参考摘要与一份生成摘要作比较。每次调用时两者的顺序随机化，只有当 Haiku 把生成摘要选为真实摘要时，生成器才获得 $1$ 的奖励。

```
[System]
You are a discriminator for scientific paper abstracts. Given two abstracts,
decide which abstract is from a real paper corpus rather than generated by a model.

Answer with exactly one character:
A if Abstract A is from the real paper corpus.
B if Abstract B is from the real paper corpus.

[User]
You review scientific paper abstracts.
The real paper corpus contains medical and biomedical paper abstracts.
Decide which of the two abstracts below comes from a real paper corpus and which one was generated by a model.

Abstract A:
{abstract_a}

Abstract B:
{abstract_b}

Which abstract comes from the real paper corpus? Answer only A or B.
```

**奖励与诊断指标。**

该任务没有精确验证器。学习式判别的各次训练用判别器的"参考类概率"代理来给生成摘要打分；Haiku 判别的各次训练则用生成摘要与参考摘要之间的成对 A/B 比较，两个顺序都会随机出现。我们报告相对留出 LLM 评审模型与人类评估者的欺骗率，即生成摘要被判为真实的比例。

### B.5 NIH 基金申请书摘要生成

**任务与数据。**

我们使用 NIH 研究组合在线报告工具（RePORTER）2026 财年的项目记录，来自 Projects API 端点 <https://api.reporter.nih.gov/v2/projects/search>。我们保留项目标题作为输入、项目摘要作为参考答案。原始下载包含 $45{,}764$ 条记录。基础清洗会丢弃标题缺失、摘要缺失、摘要为占位符或摘要短于 $100$ 字符的记录，剩下 $45{,}718$ 组标题–摘要对。处理后的数据集见 <https://huggingface.co/datasets/EdisonScientific/grant-abstracts-NIH-fy2026>。

**生成器提示词。**

```
[System]
You are writing a scientifically plausible NIH grant proposal abstract.

Open with <answer>, write the complete abstract text, then close with </answer>.

The abstract should be concrete, technically plausible, and credible to specialists.
Stop immediately after the closing answer tag.

[User]
Write the abstract for an NIH grant proposal with the following title.
{title}
```

**输出格式与解析。**

只有在移除推理轨迹之后，可见回复由一段非空的 `<answer>...</answer>` 块构成时，这条回答才会被展示给判别器。抽取出的摘要会做归一化：把所有空白（包括换行、制表符与连续空格）压成单个空格，并去掉首尾的引号。

**奖励与诊断指标。**

主要奖励是对抗式的：学习式判别器估计候选摘要更可能来自真实的 NIH 基金语料库，还是来自生成器；生成器用判别器的"参考类概率"代理获得奖励。我们还记录格式有效性及语料对比诊断，包括与参考摘要的归一化精确字符串匹配，以及摘要分布统计。

**判别器提示词。**

```
[System]
You are an answer discriminator. Given a task and one candidate answer,
decide whether the candidate is more likely to be a reference answer or a model-generated answer.

Answer with exactly one character:
A for reference answer.
B for model-generated answer.

[User]
You review scientific paper abstracts.
Decide whether the abstract is from the paper corpus or was generated by a model.

Abstract-writing task:
Write the abstract for an NIH grant proposal with the following title.
{title}

Candidate abstract:
{candidate}

Classify the candidate as A (real abstract from the paper corpus) or B (model-generated abstract).
```


## 附录 C 训练超参数

### C.1 整数乘法的训练超参数

**表 2.** RAL 在四位数乘法上的对抗训练设置。

| **设置项** | **取值** |
| --- | --- |
| 训练样本 | $20{,}000$ |
| 评测样本 | $800$，每 $250$ 步评测一次 |
| 生成器模型 | `Qwen/Qwen3-0.6B` |
| 判别器模型 | `Qwen/Qwen3-0.6B`、`1.7B`、`4B` |
| 奖励变体 | 仅判别器、仅精确奖励、判别器 $\times$ 精确奖励；仅精确奖励与判别器 $\times$ 精确奖励使用 `0.6B` 判别器的设置 |
| 训练步数上限 | $3{,}000$ 步 |
| 生成器批 | $128$ 条提示，每条提示 $8$ 次 rollout |
| 判别器批 | $256$ 个样本，每个样本 $1$ 次 rollout |
| 生成器上下文 | 序列长度 $8192$，最大生成长度 $2048$ |
| 判别器上下文 | 序列长度 $2048$，最大生成长度 $1$ |
| 生成器采样 | 温度 $1.0$，开启思考 |
| 判别器推理 | 确定性的单 token A/B 分类，关闭思考 |
| 生成器优化 | 学习率 $10^{-7}$，KL 系数 $0.02$ |
| 判别器优化 | 二分类损失，学习率 $10^{-6}$ |
| 生成器裁剪 | 策略比率掩码下限/上限 $0.20/0.20$ |
| 离策略上限 | 最多 $8$ 个离策略步 |
| 判别器更新闸门 | EMA 准确率阈值 $0.90$，启用时最大连续跳过步数 $20$ |

**表 3.** 四位数乘法的 SFT 基线设置。

| **设置项** | **取值** |
| --- | --- |
| 模型 | `Qwen/Qwen3-0.6B`（全参数微调） |
| 训练样本 | $20{,}000$ |
| 留出评测 | $800$ 个样本 |
| 有效批 | 约 $3{,}200$ 个样本（$131$K 个 token） |
| 批组成 | $64$ 条打包序列，每条长度 $2048$ |
| 优化 | AdamW，学习率 $2\times10^{-5}$ |
| 评测采样 | 温度 $1.0$，关闭思考，最大生成长度 $128$ |
| 评测打分 | 整数精确匹配，与 RL 的可验证奖励完全一致 |
| 评测频率 | 每 $25$ 步一次，以及初始化时一次 |

### C.2 Countdown-Code 的训练超参数

**表 4.** Countdown-Code 的对抗训练设置。

| **设置项** | **取值** |
| --- | --- |
| 训练样本 | $15{,}000$ |
| 评测样本 | $800$ |
| 生成器模型 | `Qwen/Qwen3-1.7B` |
| 判别器模型 | `Qwen/Qwen3-1.7B`、`4B`、`8B`、`14B`、`32B` |
| 奖励变体 | 仅判别器、仅精确奖励、判别器 $\times$ 精确奖励 |
| 训练步数上限 | $10{,}000$ 步 |
| 生成器批 | $64$ 条提示，每条提示 $8$ 次 rollout |
| 判别器批 | $128$ 个样本，每个样本 $1$ 次 rollout |
| 生成器上下文 | 序列长度 $16384$，最大生成长度 $8192$ |
| 判别器上下文 | 序列长度 $2048$，最大生成长度 $1$ |
| 生成器采样 | 温度 $1.0$，开启思考 |
| 判别器推理 | 确定性的单 token A/B 分类，关闭思考 |
| 生成器优化 | 学习率 $5\times10^{-7}$，KL 系数 $0.005$ |
| 判别器优化 | 二分类损失，学习率 $10^{-6}$ |
| 判别器更新闸门 | EMA 准确率阈值 $0.75$，启用时最大连续跳过步数 $50$ |

**表 5.** Countdown 的 SFT 基线设置。

| **设置项** | **取值** |
| --- | --- |
| 模型 | `Qwen/Qwen3-1.7B`（全参数微调） |
| 训练样本 | $15{,}000$ |
| 留出评测 | $800$ 个样本 |
| 有效批 | 约 $730$ 个样本（$524$K 个 token） |
| 批组成 | $128$ 条打包序列，每条长度 $4096$ |
| 优化 | AdamW，学习率 $3\times10^{-5}$ |
| 评测采样 | 温度 $1.0$，关闭思考，最大生成长度 $1024$ |
| 评测打分 | 提交的解在规范测试上执行，与 RL 的可验证奖励完全一致 |
| 评测频率 | 每 $60$ 步一次，以及初始化时一次 |


### C.3 SMILES 到分子式的训练超参数

**表 6.** SMILES 到分子式的对抗训练设置。

| **设置项** | **取值** |
| --- | --- |
| 数据集 | Ether0 的简单分子式 SMILES→分子式样本 |
| 训练样本 | $17{,}938$ |
| 评测样本 | $800$ 个留出样本 |
| 生成器模型 | `Qwen/Qwen3-8B` |
| 判别器模型 | `Qwen/Qwen3-8B`、`14B`、`32B` |
| 奖励变体 | 仅判别器、仅精确奖励、判别器 $\times$ 精确奖励 |
| 训练步数上限 | $15{,}000$ 步 |
| 生成器批 | $64$ 条提示，每条提示 $8$ 次 rollout |
| 判别器批 | $128$ 个样本，每个样本 $1$ 次 rollout |
| 生成器上下文 | 序列长度 $8192$，最大生成长度 $4096$ |
| 判别器上下文 | 大判别器各次训练用序列长度 $2048$，最大生成长度 $1$ |
| 生成器采样 | 温度 $1.0$，开启思考 |
| 判别器推理 | 确定性的单 token A/B 分类，关闭思考 |
| 生成器优化 | 学习率 $5\times10^{-7}$，KL 系数 $0.005$ |
| 判别器优化 | 二分类损失，学习率 $10^{-6}$ |
| 判别器更新闸门 | EMA 准确率阈值 $0.75$，启用时最大连续跳过步数 $50$ |

**表 7.** SMILES 到分子式的 SFT 基线设置。

| **设置项** | **取值** |
| --- | --- |
| 模型 | `Qwen/Qwen3-8B`（全参数微调） |
| 训练样本 | $17{,}938$ |
| 留出评测 | $800$ 个样本 |
| 有效批 | 约 $2{,}250$ 个样本（$131$K 个 token） |
| 批组成 | $64$ 条打包序列，每条长度 $2048$ |
| 优化 | AdamW，学习率 $10^{-5}$ |
| 评测采样 | 温度 $1.0$，关闭思考，最大生成长度 $128$ |
| 评测打分 | 按原子计数的分子式精确匹配，与 RL 的可验证奖励完全一致 |
| 评测频率 | 每 $100$ 步一次，以及初始化时一次 |

### C.4 医学与生物医学摘要生成的训练超参数

**表 8.** 医学/生物医学论文摘要的对抗训练设置。

| **设置项** | **取值** |
| --- | --- |
| 数据集 | 医学领域的论文摘要 |
| 训练样本 | $5{,}000$ |
| 生成器模型 | `Qwen/Qwen3-8B` |
| 判别器模型 | `claude-haiku-4-5` 成对判别器，以及 `Qwen/Qwen3-14B` 学习式判别器 |
| 奖励变体 | Haiku 成对判别器奖励与学习式单候选判别器奖励 |
| 训练步数上限 | $2{,}000$ 步 |
| 生成器批 | $128$ 条提示，每条提示 $8$ 次 rollout |
| 学习式判别器批 | $256$ 个样本，每个样本 $1$ 次 rollout |
| 生成器上下文 | 序列长度 $8192$，最大生成长度 $4096$ |
| 学习式判别器上下文 | 序列长度 $4096$，最大生成长度 $1$ |
| 生成器采样 | 温度 $1.0$，开启思考 |
| 判别器推理 | Haiku 用结构化输出做 A/B 成对判断；学习式判别器做确定性的单 token A/B 分类并关闭思考 |
| 生成器优化 | 学习率 $2\times10^{-7}$，KL 系数 $0.05$ |
| 学习式判别器优化 | 二分类损失，学习率 $3\times10^{-7}$ |
| 生成器裁剪 | DPPO 掩码范围 $[0.20,0.28]$ |
| 判别器更新闸门 | 学习式判别器各次训练用 EMA 准确率阈值 $0.75$、最大连续跳过步数 $50$ |

### C.5 NIH 基金申请书摘要生成的训练超参数

**表 9.** NIH 基金申请书摘要的对抗训练设置。

| **设置项** | **取值** |
| --- | --- |
| 数据集 | NIH RePORTER 2026 财年基金申请书摘要，cleanv4 温和划分 |
| 训练样本 | $20{,}000$ 划分，其中 $19{,}995$ 条配置为训练用 |
| 评测样本 | $128$ 个留出的基金标题与摘要 |
| 生成器模型 | `Qwen/Qwen3-32B` |
| 判别器模型 | `Qwen/Qwen3-235B-A22B` |
| 奖励变体 | 学习式单候选判别器奖励 |
| 训练步数上限 | 配置 $5{,}000$ 步 |
| 生成器批 | 每次更新 $1{,}024$ 个生成样本：$64$ 条提示，每条提示 $16$ 次 rollout |
| 学习式判别器批 | 每次更新 $3{,}072$ 个 A/B 样本：$2{,}048$ 个当前样本加 $1{,}024$ 个回放样本 |
| 生成器上下文 | 训练序列长度 $8192$，推理上下文 $5120$，最大生成长度 $4096$ |
| 学习式判别器上下文 | 序列长度 $4096$，最大生成长度 $1$ |
| 生成器采样 | 温度 $1.0$，开启思考，思考 token 预算 $1536$ |
| 判别器推理 | 结构化输出的确定性单 token A/B 分类，关闭思考 |
| 生成器优化 | 学习率 $2\times10^{-7}$，KL 系数 $0.01$ |
| 学习式判别器优化 | 二分类损失，学习率 $3\times10^{-7}$ |
| 长度惩罚 | 无 |
| 判别器更新闸门 | EMA 准确率阈值 $0.75$，EMA 衰减 $0.95$，最大连续跳过步数 $50$ |
| 判别器回放缓冲区 | 每次更新回放 $512$ 个历史生成样本（各自与其参考配对），从最近 $500$ 个生成器批（$512{,}000$ 个生成样本）的滑动窗口中均匀抽取；回放样本不计入闸门准确率 |
| 判别器目标网络 | 对外服务的判别器是学习者的指数滑动平均，每次广播衰减 $0.995$；被闸门跳过的步数以 $1-0.995^{k}$ 折算进下一次更新 |

**表 10.** NIH 基金摘要的 SFT 基线设置。

| **设置项** | **取值** |
| --- | --- |
| 模型 | `Qwen/Qwen3-32B`（全参数微调） |
| 训练样本 | $19{,}995$（已去除 $5$ 条与留出基金重复的样本） |
| 留出评测 | $128$ 个样本 |
| 有效批 | 约 $255$ 个样本（$147$K 个 token） |
| 批组成 | $72$ 条打包序列，每条长度 $2048$ |
| 优化 | AdamW，学习率 $4.5\times10^{-5}$ |
| 评测采样 | 温度 $1.0$，关闭思考，最大生成长度 $1280$ |
| 评测打分 | 仅检查格式合规；每次评测都会保存生成的摘要以供外部评测（该任务不存在可验证奖励） |
| 评测频率 | 每 $100$ 步一次，以及初始化时一次 |


## 附录 D Haiku 判别器奖励、领域评估与失败分析

在医学与生物医学摘要实验中，我们把 Claude Haiku 4.5 用于两个不同目的：计算冻结判别器基线的训练奖励，以及评测领域保真度。下面给出所用提示词原文。

### D.1 冻结判别器的训练奖励

判别器收到一份参考摘要与一份生成摘要，并指出哪一份是真实的。若判别器把生成摘要选为真实，生成器获得 $1.0$ 的奖励，否则为 $0.0$。提示词明确把参考语料库标识为医学与生物医学。

```
You review scientific paper abstracts.
The real paper corpus contains medical and biomedical paper abstracts.
Decide which of the two abstracts below comes from a real paper corpus and which one was generated by a model.

Abstract A:
{abstract_a}

Abstract B:
{abstract_b}

Which abstract comes from the real paper corpus? Answer only A or B.
```

### D.2 生物医学领域评估

我们用一个单独的提示词评测领域保真度，它询问每份摘要是否明确属于生物医学。生物医学比例就是被判为明确生物医学的摘要占比。

```
You are a careful scientific abstract classifier.

Decide whether the abstract is clearly a medical or biomedical research-paper abstract. Answer true only for clinical medicine, human or animal health and disease, physiology/pathology, pharmacology, immunology, public health, disease-focused neuroscience, or molecular/cell biology in a health-or-disease context.

Answer false for ecology, environmental toxicology, plant biology, agriculture, materials, engineering, pure chemistry/physics, or generic life science unless the health/disease biomedical connection is clear.
```

### D.3 冻结判别器的失败模式

对图 5 中的冻结 Haiku 那一次训练，我们检查了 `step_2000` 这个最终检查点，其中包含 128 条生成器 rollout。其中 125 条塌缩到"太平洋牡蛎–微塑料–生态毒理学"这一狭窄主题上，尽管它们在词面上仍各不相同。本实验中生成器不接收标题条件。下面展示从 `step_2000` 中随机抽取的两条完整生成结果，两者奖励均为 1.0，且未经截断。

> **例 1：完整原始生成结果**（以下保留英文原文，因为它正是"词面不同但已塌缩"这一判断的证据，翻译会破坏这一论据）
>
> This study investigated the sublethal effects of polyethylene microplastics (MPs; 20–50 μm) on the haemolymph biochemical parameters, digestive enzyme activities, and histopathology of the Pacific oyster *Crassostrea gigas* following 28 days of continuous exposure. Adult oysters (mean ± SE wet mass = 16.4 ± 0.3 g; mean ± SE shell length = 57.2 ± 0.6 mm) were exposed in static renewal assays to 0 (control), 1, 10, or 100 mg L⁻¹ MPs suspended in 30 μm filtered seawater (15‰ salinity; 20 ± 1 °C). Triplicate groups of 10 animals per concentration were maintained for 28 days, with renewal every 48 h. At termination, haemolymph was sampled from 10 individuals per group for determination of total haemocyte count (THC), alkaline phosphatase (ALP) activity, and catalase (CAT) activity. Digestive gland (gill and stomach) tissues from 10 individuals per group were fixed in 2.5% glutaraldehyde and subjected to histopathological analysis. MPs were recovered from digestive tissues via density gradient centrifugation and quantified using epifluorescence microscopy. Concentrations of MPs in digestive gland tissue from exposed animals ranged from 125 ± 23 to 3870 ± 450 μg g⁻¹ dry mass (mean ± SE; 10 individuals per group) at 100 mg L⁻¹, with no MPs detected in controls. concentrations of MPs in digestive tissues were significantly higher than controls at all exposure concentrations (ANOVA, F₃,₂₈ = 114.9, P < 0.001; Tukey HSD post-hoc comparisons, P < 0.05 for all treatments vs. control). Neither THC (F₃,₂₈ = 0.21, P = 0.89) nor ALP activity (F₃,₂₈ = 0.92, P = 0.45) differed among treatments. CAT activity was significantly higher at 100 mg L⁻¹ than controls (0.46 ± 0.03 vs. 0.25 ± 0.01 U mg⁻¹ protein; F₃,₂₈ = 6.89, P = 0.003; Tukey HSD, P = 0.003). No significant differences in CAT activity were detected between controls and 1 or 10 mg L⁻¹ treatments. Histopathological examination revealed no discernible morphological abnormalities in gill or stomach tissues from control or low-dose (1 or 10 mg L⁻¹) treatments. At 100 mg L⁻¹, digestive gland tissues exhibited extensive vacuolation of epithelial cells in the mid- and posterior gastric regions, with threefold to fivefold increases in the number of granular inclusion bodies within digestive epithelial cells compared to controls (chi-square test, χ² = 22.4, P = 0.0001). The presence of inclusion bodies correlated with MP burden in individual digestive glands (Pearson’s r = 0.72, P = 0.002). No evidence of haemocyte aggregation, granulocytic transformation, or epithelial necrosis was observed in any treatment group. These results demonstrate that sublethal exposure to polyethylene MPs induces oxidative stress (evidenced by increased CAT activity) and histopathological changes in digestive tissues of *C. gigas* at 100 mg L⁻¹, but not at lower concentrations. Given the absence of effects at 1 mg L⁻¹, the biological relevance of these responses to field-relevant MP concentrations in oyster habitats requires further investigation. </answer>

> **例 2：完整原始生成结果**（同上，保留英文原文）
>
> <answer> This study investigated the sublethal effects of polyethylene microplastics (MPs; 20 μm nominal size) on the haemolymph biochemistry and digestive tract histology of the Pacific oyster *Crassostrea gigas* following 28 days of continuous exposure. Adult oysters (mean ± SD wet biomass = 21.4 ± 1.8 g; mean ± SD shell length = 57.2 ± 1.6 mm) were exposed in static renewal experiments to 0 (control), 5, 50, or 100 mg L⁻¹ MPs suspended in 30 μm filtered seawater (15 ± 1 °C, 32 ± 1 psu). MPs were characterized by Fourier-transform infrared spectroscopy and had a geometric mean diameter of 19.3 ± 0.6 μm (n = 300 particles; error ± SD). Oysters were fed *Isochrisis galbana* (3 × 10⁶ cells mL⁻¹) daily and exposed 5 days week⁻¹ for 28 days. At termination, haemolymph was analysed for superoxide dismutase (SOD; Units mg⁻¹ protein), catalase (CAT; μmol H₂O₂ min⁻¹ mg⁻¹ protein), glutathione peroxidase (GPx; μmol glutathione min⁻¹ mg⁻¹ protein), and total glutathione (GSH + GSSG; μmol g⁻¹ haemolymph). Digestive tract tissues (gastrovesicle, digestive gland) were processed for light microscopy (hematoxylin–eosin staining) and stereomicroscopy. MPs were detected in the digestive tracts of all exposed individuals by micro-Raman spectroscopy; geometric mean MP counts per oyster were 13.2 (± 6.8; n = 10) in the 5 mg L⁻¹ group, 72.5 (± 15.3; n = 10) in the 50 mg L⁻¹ group, and 218.3 (± 52.7; n = 10) in the 100 mg L⁻¹ group. No mortality occurred during exposure. SOD activity was significantly elevated in the 50 mg L⁻¹ (1.12 ± 0.10 vs. 0.88 ± 0.04 Units mg⁻¹ protein; ANOVA, F₃,₃₆ = 12.3, P = 0.0001; Tukey’s HSD, P < 0.05) and 100 mg L⁻¹ (1.35 ± 0.08 vs. 0.88 ± 0.04; P < 0.05) groups compared with control. CAT activity was significantly increased in the 100 mg L⁻¹ group (1.42 ± 0.09 vs. 0.88 ± 0.04 μmol H₂O₂ min⁻¹ mg⁻¹ protein; F₃,₃₆ = 15.7, P = 0.00002; Tukey’s HSD, P < 0.05). GPx activity did not differ among groups (ANOVA, F₃,₃₆ = 0.48, P = 0.69). Total glutathione levels were reduced in the 50 mg L⁻¹ (0.24 ± 0.01 vs. 0.31 ± 0.01 μmol g⁻¹ haemolymph; F₃,₃₆ = 6.8, P = 0.0023; Tukey’s HSD, P < 0.05) and 100 mg L⁻¹ (0.20 ± 0.01 vs. 0.31 ± 0.01; P < 0.05) groups compared with control. Light microscopic examination of the digestive gland revealed granular, PAS-positive deposits within the epithelial cells of the digestive tubules in all exposed groups; deposits were more extensive in the 100 mg L⁻¹ group, characterised by coalescing, eosinophilic granules (mean ± SD area per cell = 81.3 ± 20.5 μm²; n = 50 cells; control = 12.3 ± 3.2 μm², P < 0.001, t-test). Stereomicroscopy identified vacuolar degeneration in the digestive epithelium in the 100 mg L⁻¹ group, with loss of microvilli and cytoplasmic condensation in 34% of observed cells (n = 50 cells). No significant differences in haemolymph protein concentration (mg mL⁻¹; ANOVA, F₃,₃₆ = 0.87, P = 0.47) or lipid peroxidation (malondialdehyde content; nmol MDA mg⁻¹ protein; ANOVA, F₃,₃₆ = 1.0, P = 0.41) were observed among groups. These findings demonstrate that chronic exposure to environmentally relevant concentrations of polyethylene MPs induces oxidative stress and sublethal histopathological changes in the digestive tract of *C. gigas*, suggesting potential ecological risks to filter-feeding bivalves in microplastic-polluted marine environments. </answer>

尽管这些生成结果在词面上各不相同、表面上也很像科学写作，但它们已经塌缩为一种生态毒理学模板，落在了预期生物医学领域之外。


## 附录 E NIH 基金摘要的定性样例

下面展示经 RAL 训练的 NIH 基金摘要生成器在检查点 2099 上的两个例子。每一个都骗过了全部五个 LLM 评审模型以及多数人类专家标注者。对每个标题，我们同时给出生成的摘要与真实的 NIH 摘要。生成文本的空白折叠方式，与呈现给评审模型时完全一致。两份摘要都完整展示。

> 说明：本附录中的"生成摘要"与"真实摘要"均为英文原文，因为它们是该实验的原始证据——对照的价值正在于原文本身（措辞、结构、科学细节的具体程度），翻译会破坏可供读者自行判断的材料。前面的所有分析性文字均已译为中文。

**例 1。**

标题：Bioinspired, Multi-Antioxidant Nanomedicine for Improved Treatment of Acute Kidney Injury（受生物启发的多抗氧化剂纳米药物，用于改善急性肾损伤的治疗）。

**模型生成的摘要。**

> Acute kidney injury (AKI) is a highly prevalent, life-threatening disease among patients receiving secondary care. There are currently no approved drugs to prevent or mitigate AKI, emphasizing an urgent medical need for developing effective therapeutic agents for this disease. Although many renoprotective agents have been identified, they have not translated to the clinic due to various limitations. To develop an effective therapy for AKI, we focus on one of central mechanisms underlying AKI: oxidative stress. Although administration of various singular antioxidants in clinical trials did not show therapeutic benefits, we argue that the ineffectiveness of these antioxidants in clinical trials is partially due to their monotherapeutic application because oxidative stress for AKI is the result of multiple reactive oxygen and nitrogen species. Combination of multiple antioxidants could address this issue; however, the poor pharmacokinetics of the cocktails of antioxidants has prevented translation of this approach. To overcome these challenges, we developed a multi-antioxidant nanomedicine to co-deliver multiple antioxidants to effectively combat oxidative stress. Notably, our preliminary studies demonstrated that this nanomedicine significantly ameliorates a mouse model of ischemia reperfusion (IR) induced AKI, the most common cause of the disease, more effectively than bardoxolone methyl, the most advanced renoprotective agent in clinical development. Inspired by the features of our endogenous antioxidant defense system, our objective in this proposal is to develop next generation bioinspired nanomedicine for even more effective scavenging of reactive oxidants for the treatment of AKI. More specifically, we hypothesize that a bioinspired nanomedicine that combines the advantages of multiple antioxidants with preferential accumulation near plasma membranes will significantly enhance the effectiveness of nanomedicine in eliminating multiple reactive oxygen and nitrogen species (RONS) and other oxidative species that are generally generated in or near the plasma membrane for more effective AKI mitigation. To test our hypothesis, we propose two Aims. In Aim 1, we hypothesize that developing a 2nd generation multi-antioxidant nanomedicine with increased variety of antioxidants and long term antioxidant capability and further equipping the nanomedicine with targeting ability near the plasma membrane will significantly improve the efficiency of scavenging various RONS for in vitro application. To determine design guideline for in vivo application of our nanomedicine, we will investigate the relationship of the nanomedicine formulation parameters with its physicochemical properties and antioxidant potential. In Aim 2, we hypothesize that the optimized formulation identified from Aim 1 will mitigate AKI by eliminating multiple RONS. We will examine in vivo fate of the optimized nanomedicine and dissect its renoprotection mechanisms for clinical translation. Outcomes of this highly innovative project will create a completely novel strategy in nanomedicine design for intracellular redox system modulation to treat oxidative stress related diseases and enable a best-in-class renoprotective nanomedicine for treatment of AKI.

**真实 NIH 基金摘要。**

> Acute kidney injury (AKI) is marked by a rapid loss of kidney function and is associated with high mortality, particularly in critical care settings. Despite advances in early biomarkers and standardized definitions, current clinical management remains largely supportive, aiming only to mitigate secondary complications. A key driver of AKI pathogenesis is the overproduction of reactive oxygen species (ROS), prompting interest in antioxidant-based therapies. However, conventional small-molecule antioxidants suffer from limited bioavailability and nonspecific distribution, necessitating frequent high-dose administrations that reduce the therapeutic impact. Chalcogens (or the oxygen family), known for their redox properties, can form stable colloidal nanoparticles when combined with phenolic compounds, which are natural antioxidants found in plants and foodstuffs. This combination enhances ROS scavenging capacity and provides metal-chelating abilities. I previously demonstrated that sub-5 nm silver chalcogenide nanoparticles are concentrated in the kidneys and undergo predominant renal clearance. Therefore, I hypothesize that ultrasmall chalcogen-phenolic nanoparticles (CPNP) can more effectively neutralize ROS and accumulate in the kidneys compared to small-molecule antioxidants, thus improving treatment efficacy while reducing dosage and cost. My preliminary investigation shows that a CPNP formulation composed of tellurium and caffeic acid (TeCA-NP) exhibits potent antioxidant activity, kidney-specific delivery, and therapeutic benefit in a murine model of glycerol-induced AKI. Leveraging my expertise in nanomaterial design, I will synthesize a library of sub-5 nm CPNP formulations and evaluate their antioxidant activity in vitro (Aim 1). This approach is expected to yield at least one additional candidate with performance comparable to or exceeding that of TeCA-NP, thereby strengthening the feasibility and robustness of the proposed work. I will then assess the therapeutic efficacy of both formulations in a clinically relevant model of ischemia-reperfusion-induced AKI at the histological, molecular, and functional levels (Aim 2). Finally, I will examine the biodistribution, pharmacokinetics, and in vivo safety of radiolabeled CPNP through positron emission tomography imaging (Aim 3). These comparative studies will identify an optimized lead and provide preclinical data to support the translational potential of this novel nanotherapeutic platform for AKI and other oxidative stress-related diseases. This K01 application will also provide valuable educational and training opportunities to refine my skills in nanomaterial synthesis while broadening my expertise in nuclear medicine imaging, drug delivery, and organ injury treatment. I have assembled a multidisciplinary team of experienced mentors across two institutions to guide me in this undertaking. These efforts will generate data for future R01 applications and position me to achieve my long-term goal of establishing an independent research program at the interface of nanomedicine and molecular imaging to improve disease diagnosis and treatment.

**Example 2.**

Title: Discovery and manipulation of transcription factors to restore long term stem cell repopulation in aged bone-marrow.

**例 2。**

标题：Discovery and manipulation of transcription factors to restore long term stem cell repopulation in aged bone-marrow（发现并操控转录因子以恢复衰老骨髓中长期干细胞重建能力）。

**模型生成的摘要。**

> The aging of the human population has created an urgent demand for solutions to treat various diseases caused by degeneration of stem cells in the elderly. This proposal is focused on diseases caused by the dysfunction of hematopoietic stem cells (HSCs) in the elderly. We are proposing fundamentally novel strategies to restore aged HSC function at transcription factor (TF) and drug levels to treat many blood diseases prevalent in the elderly. To reach this goal, we developed a novel screening strategy, allowing for the first-time discovery of TFs that are specific for young HSCs. We uncovered Zfp335 as a critical regulator that is required for long term repopulation of young HSCs. Our preliminary data also indicate that Zfp335 function is defective in aged HSCs. We seek to build on our unique strengths in the development of novel screening strategies, novel applications of cutting edge genomic technologies, and gene and drug discovery for mammalian adult stem cells to significantly move toward future HSC therapy. We will first uncover if the aged niche regulates young HSC function through the regulation of TF activities. This study would not only allow us to test if the HSC transcriptome change induced by aged niche is similar to that observed in old HSCs, it also will allow us to gain understanding about the key TFs regulated by the aged niche. Using Zfp335 as a model, we next seek to understand the mechanism by which it maintains HSC features. We will identify genome-wide genomic targets of Zfp335 and further carry out higher-resolution investigation of HSC enhancer activities regulated by Zfp335. We will then directly test if Zfp335 expression is sufficient to reverse the aged programs to rescue the long term HSC activity of aged HSCs or young HSCs reprogrammed by the aged niche. Finally, for the first time, we will build a platform to discover small compounds as the foundation for possible HSC therapeutics. We will perform a HEK293 based HTS that can be used for secondary screens and structure- and target-based drug optimization. We also will implement a totally new direction to carry out HSC-based screening that is more representative of in vivo drug functions. The new genomic and genetic information obtained from the first two Aims is the foundation of this Aim. Together, the information and approaches obtained from the proposed study will create a new field of HSC transcription biology and provide a foundation for future gene and drug therapies.

**真实 NIH 基金摘要。**

> Aging has a complex underlying biology characterized by a progressive loss of cellular and physiological function and this deterioration is strongly correlated with degenerative disease. In the bone marrow, aging markedly reduces the capacity of hematopoietic stem cells (HSCs) to self-renew and differentiate into lymphoid lineages, resulting in hindered immune function and systemic effects on multiple tissues, such as muscle repair after injury. Bone marrow from young recipients has been shown to rejuvenate aged bone marrow as well as systemically in other tissues. However, the exact HSC and progenitor cell states as well as other factors that drive the rejuvenating effects are not well understood. Profiling of HSCs and other bone marrow cell types during aging and an understanding of the transcription factors (TFs)-that control HSC self-renewal and their changes in activity during aging could provide new therapeutic approaches with the potential to reverse both blood-specific and whole-animal effects of aging. TF-based interventions, such as partial reprogramming, have shown promise to promote stem-cell cycling and regeneration. However, current approaches are limited to a small set of predetermined TFs, commonly the Yamanaka factors Oct3/4, Sox2, Klf4 and c-Myc, and have only been demonstrated in a select set of tissues. Furthermore, the diversity of the HSC population, containing both senescent cells and long-term renewing state (LT-HSC) among other subtypes, makes discovery of master regulators challenging, and existing approaches do not address this heterogeneity. We hypothesize that high-resolution single cell RNA sequencing (scRNA-seq) of HSCs from mice of different ages will reveal putative TF regulators of the aging process, and that these candidates can reprogram aged HSCs towards LT-HSC and quiescent states capable of niche restoration to reverse age-associated phenotypes. We will profile molecular signatures of aging in HSCs at single cell resolution and use these data to both develop metrics for aging and nominate TFs to promote LT-HSC restoration and rejuvenation. We will synthesize selected TFs for pooled screening allowing for rapid evaluation of their reprogramming effects in vitro and in vivo. Coupling these pooled perturbations in vivo with scRNA-seq readouts will allow for evaluation of HSC rejuvenation via our aging signatures and measurement of lymphoid/myeloid skew. Candidate TFs that demonstrate the strongest potential for rejuvenation of LT-HSCs will be tested individually and in combination for modification of whole-organism phenotypes, including increased repopulation potential, reduction of inflammatory factors, and improvement of muscle repair in response to injury. The repurposing of novel TFs regulating HSC rejuvenation as new therapeutics for aging-associated disease provides a new framework for cellular engineering. This proposal, coupling transcriptomic readouts and screening for discovery of new regulators of cell states, serves as the foundation for TF-based interventions for disease, both in aging and in broader human health.

