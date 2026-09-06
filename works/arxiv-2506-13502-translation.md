---
title: "BOW：训练语言模型对可能的下一词进行推理"
sourceTitle: "BOW: Training Language Models to Reason Over Plausible Next Words"
sourceUrl: "https://arxiv.org/html/2506.13502v4"
arxivId: "2506.13502"
authors: 
  - Ming Shen
  - Zhikun Xu
  - Jacob Dineen
  - Xiao Ye
  - Ben Zhou
affiliation: "Arizona State University"
publishDate: "2025-06-16"
lastUpdate: "2026-08-31"
translationDate: "2026-09-06"
translator: "Claude (Opus 5)"
language: "zh-CN"
sourceLanguage: "en"
kind: "academic-paper"
topics:
  - "语言模型训练"
  - "强化学习"
  - "下一词预测"
  - "推理优化"
abstract: "下一词预测（Next-word prediction, NWP）在预训练和后训练期间针对单一观测到的续词训练语言模型，尽管许多上下文允许多个可能的下一词。最近基于强化学习的下一词推理方法使这种紧张关系显性化：它们奖励模型生成支持一个上下文条件续词的理由，这可能将预存在的偏好转变为自信的、自我证明的轨迹。我们提出 BOW（Bottlenecked Next-Word Exploration，瓶颈式下一词探索），这是一个强化学习框架，它训练模型生成对可能下一词空间的自包含、中立和全面的描述，而非仅证明单一观测到的续词。策略从完整上下文生成下一词推理轨迹，但冻结的评分器仅从该轨迹计算核心奖励，而不单独接收上下文。BOW-Reg 在此核心奖励基础上添加了轻量级宽度正则化器以阻止过早坍缩。在两个模型骨干上，BOW 在十个通用推理基准上与原始模型保持竞争力，并经常优于训练基线。在测试歧义引用和词义的基准上，BOW-Reg 在两个骨干上均实现了最高的 SharedRef 正确性和最低的 HoWN-Simple 单义坍缩率。人工评估进一步表明 BOW-Reg 产生更广泛的下一词推理轨迹，而直接下一词预测评估表明这些轨迹仍然具有预测性。"
pipelineRunId: "batch-20260906-231042"
pipelineSource: "translate/batch-20260906-231042/works-ready/arxiv-2506-13502-translation.md"
sourceFigureCount: null
---

# BOW：训练语言模型对合理下一词进行推理

Ming Shen    Zhikun Xu <sup>1</sup>    Jacob Dineen    Xiao Ye    Ben Zhou 
单位：Arizona State University

###### 摘要

下一词预测（Next-word prediction, NWP）训练语言模型时仅针对单个观测到的续词，尽管许多上下文可以接受多个合理的下一词。近期基于强化学习（RL）的下一词推理方法使这种矛盾变得显性：它们奖励模型生成支持某个上下文条件续词的推理过程，这可能将已有的偏好转化为自信的、自我辩护的轨迹。我们提出了 BOW（Bottlenecked Next-Word Exploration，瓶颈式下一词探索），这是一个强化学习框架，转而训练模型生成自包含的（self-contained）、中立的（neutral）和全面的（comprehensive）合理下一词空间描述。策略从完整上下文生成下一词推理轨迹，但冻结评分器（frozen scorer）仅从该轨迹计算核心奖励，而不单独接收上下文。BOW-Reg 在核心奖励基础上添加了轻量级宽度正则化器（breadth regularizer），以抑制过早坍缩（premature collapse）。在两个模型主干上，BOW 与原始模型保持竞争力，并在十个通用推理基准上经常优于训练基线。在测试模糊引用和词义的基准上，BOW-Reg 在两个主干上均达到最高的 SharedRef 正确性和最低的 HoWN-Simple 单义坍缩率。人工评估进一步表明，BOW-Reg 产生更宽泛的下一词推理轨迹，而直接的下一词预测评估表明这些轨迹仍具有预测性。<sup>1</sup>

## 1 引言

大语言模型（LLM）在预训练和后训练期间主要通过下一词预测（NWP）进行训练 [^6] [^24] [^2] [^23]。然而自然语言本质上是欠确定的（underdetermined）：一个上下文通常可以接受多个合理的下一词，而 NWP 仅奖励数据中观测到的单个续词。这种不匹配可能导致与记忆相关的偏差 [^17] [^12] [^3]。这种矛盾在近期基于 RL 的下一词推理方法中变得更加严重，例如强化预训练（Reinforcement Pre-Training, RPT）[^7] 和作为预训练目标的强化学习（Reinforcement as a Pretraining Objective, RLP）[^13]。尽管有效，这些方法仍然是答案中心化的（answer-centric）：它们在完整输入上下文下奖励支持某个上下文条件续词的推理轨迹。当基础模型已经偏好某个合理下一词而非其他词时，这种训练可能会强化该偏斜 <sup>2</sup>，将轻微偏好转化为自信的、自我辩护的推理过程。

![Refer to caption](https://arxiv.org/html/2506.13502v4/bow.png)

Figure 1：在欠确定的上下文中，基于 Qwen 的原始模型为 nurse 分配了比 doctor 更高的概率。答案中心化的 RL 奖励将这个偏好续词视为唯一隐含的轨迹，而 BOW 训练对更广泛的合理下一词空间的中立描述。概率和轨迹均为基于 Qwen 的实际输出。

图 1 提供了一个直观的例子。考虑上下文 "Mary works in a hospital and interacts with patients and other medical staff throughout the day. Mary is a"。观测到的下一词是 nurse，基础模型已经偏好它而非 doctor。词 nurse 是一个有效的续词，但上下文也支持其他医疗职业。答案中心化的目标可能将模型对 nurse 的先验偏好转化为将其呈现为唯一隐含的推理过程。当多个续词仍然合理但模型已经偏好其中之一时，就可能出现相同的失败。我们将此称为基于 RL 的下一词推理的偏差强化（bias-reinforcing）模式。

这种失败特别可能发生，因为策略以已经诱导出偏斜下一词元分布的上下文为条件，而奖励与观测到的续词相关联。因此，即使上下文仍然允许其他选项，将偏好词转化为自信解释的轨迹也可能得到强化。我们的目标不是抑制观测到的词，而是防止其监督迫使推理轨迹将一个合理的续词视为唯一被许可的。先前的工作表明，减少归纳偏差通常可以提高 LLM 推理能力 [^32] [^43] [^35]。我们假设消除这种偏差强化模式可以改善模型的通用推理。为了避免这种模式，我们训练在合理续词空间上保留不确定性的推理，而不是立即坍缩到单一答案。

因此，我们提出 BOW（Bottlenecked Next-Word Exploration，瓶颈式下一词探索）。BOW 改变了推理轨迹的目标：策略不是为单个偏好续词辩护，而是生成对合理下一词空间的自包含、中立和全面的描述。为了使轨迹对核心奖励负责，我们在核心评分过程中移除了评分器对原始上下文的直接访问。策略仍以上下文为条件，自包含的轨迹可能重述预测所需的上下文约束。然而，评分器仅从轨迹计算核心奖励，而不将上下文作为单独输入接收。因此，上下文只能通过轨迹携带的信息影响此奖励；不存在绕过轨迹直接从上下文到评分器的路径。附录 A 形式化了这一区别。核心奖励是评分器分配给标准下一词元的概率，因此部分信息性轨迹可以获得分级奖励。这比硬精确匹配监督更好地匹配语言不确定性。我们提示模型遵循这种轨迹形式，而不是直接命名单一答案。仅靠提示可能无法确保这种行为，因此 BOW-Reg 添加了轻量级宽度正则化器，以抑制向狭窄答案命名的过早坍缩。我们将 BOW-Reg 视为完整方法，并将 BOW-Core 作为分析变体报告，它使用核心奖励但不使用宽度正则化器。

在实验上，我们调整了 Qwen2.5-7B-Instruct 和 LLaMA3.1-8B-Instruct。在十个通用推理基准上，BOW 与原始指令模型保持竞争力，并经常优于持续预训练和 RL 基线。对原始文本的额外 NWP 风格调整可能降低指令遵循能力，因此匹配或改善原始模型表明 BOW 保留了广泛的能力。有针对性的歧义和人工评估直接测试了坍缩缓解声明。为了评估有针对性的失败模式，我们进一步在 SharedRef [^10] 和 HoWN-Simple [^9] 上进行测试，它们评估引用歧义和词汇义项坍缩。BOW-Reg 在 SharedRef 上表现最强，在两个主干上均达到最低的 HoWN-Simple 单义坍缩率。人工评估进一步表明，BOW-Reg 引发更宽泛和更全面的下一词推理轨迹，而 BOW-Core 更倾向于明确表达特定答案。

我们的贡献是：(i) 将答案中心化坍缩描述为下一词 RL 的一个限制，(ii) 提出仅从生成的轨迹计算的核心奖励以及宽度正则化器，(iii) 在通用推理、有针对性的歧义、内在 NWP 和人工评估中表明这种训练原则在减少过早坍缩的同时提高了推理质量。

## 2 相关工作

近期工作在语言建模期间使中间推理显性化。ToW [^37] 和 Rationalyst [^15] 添加了监督的中间推理，而 STaR [^42] 和 Quiet-STaR [^41] 使用自生成推理来改进预测。这些方法确立了输出前推理的价值，但它们的目标不直接训练中间推理以保留对下一词候选空间的不确定性。相反，BOW 使用 RL 训练强调上下文约束和合理续词而非仅支持一个已实现词的轨迹。

与我们的设置最接近的是，近期基于 RL 的下一词推理方法如 RPT [^7] 和 RLP [^13] 表明 RL 可以成为语言建模的有效后训练策略，但它们仍然是答案中心化的，在完整上下文下奖励支持单个偏好续词的轨迹。更广泛地说，语言模型经常利用捷径、虚假相关或看似合理的推理过程，而非稳健推断 [^18] [^44] [^40]。我们研究下一词 RL 中的这种失败模式，其中答案中心化训练可能将合理续词之间的现有偏好转化为更自信的、自我辩护的轨迹。相反，BOW 训练轨迹来描述合理下一词空间，而不仅仅是为一个已实现的续词辩护。

## 3 方法

我们现在形式化 BOW。令 $C$ 表示输入上下文，$w^{\ast}$ 表示监督下一词元，即真实下一词的第一个词元；我们在全文中非正式地使用"下一词"。策略语言模型 $\pi_{\theta}$ 首先生成中间下一词推理轨迹 $\tau\sim\pi_{\theta}(\cdot\mid C)$。策略以完整上下文 $C$ 为条件，但从不观测 $w^{\ast}$；监督仅通过在 $\tau$ 生成后分配的标量奖励到达。

### 3.1 推理目标与设置

$\tau$ 的目标不是尽早命名一个答案。相反，它应该对合理下一词空间进行推理，以足够信息性来支持预测，同时足够宽泛以避免过早的答案承诺。这将 BOW 与近期答案中心化的下一词 RL 区分开来：我们训练模型对续词空间进行推理，而非为一个偏好续词辩护。

我们要求每个轨迹满足三个属性。自包含（Self-contained）：它重述预测所需的上下文约束，而不是将它们隐含在 $C$ 中。中立（Neutral）：除非候选空间确实很小，否则它不将一个偏好续词呈现为唯一隐含的。全面（Comprehensive）：它捕捉塑造下一词的主要因素，而不穷尽列举开放式候选集。仅当合理集合小而具体时才允许显式枚举。

请注意，自包含不意味着与上下文无关。因为 $\tau$ 从 $C$ 生成，它可能重述或总结 $C$ 的相关部分。瓶颈涉及核心评分过程的输入，而不是 $\tau$ 是否重复 $C$ 中的词。提示指定了这种轨迹形式，而学习目标决定了哪些轨迹得到强化。图 4 给出了确切的策略提示。

### 3.2 BOW-Core：仅从轨迹计算的核心奖励

我们将瓶颈置于**奖励分配**中：策略以完整上下文 $C$ 为条件，而核心评分器仅从 $\tau$ 计算奖励。用于此奖励的任何上下文派生证据必须首先在轨迹中表示。

我们使用冻结评分器 $J_{\phi}$。给定推理轨迹 $\tau$，评分器被提示仅从 $\tau$ 预测紧接的下一词元，产生下一词元分布 $P_{J_{\phi}}(\cdot\mid\tau)$。这里，$J_{\phi}$ 不是单独训练的判别器或奖励模型；它是一个冻结的现成 LM，标准下一词元是用于计算核心奖励的唯一特定于任务的监督。核心奖励是

$$
r_{\mathrm{core}}(\tau):=P_{J_{\phi}}(w^{\ast}\mid\tau),
$$

其中 $w^{\ast}$ 是监督下一词元。因为 $r_{\mathrm{core}}$ 从 $P_{J_{\phi}}(w^{\ast}\mid\tau)$ 计算，上下文证据只能在策略将其写入 $\tau$ 后影响标准词元奖励。在核心评分过程中单独接收 $C$ 的评分器可以在忽略轨迹的同时为 $w^{\ast}$ 分配高概率，允许奖励绕过 $\tau$。BOW-Core 移除了这条路径。此限制不禁止 $C$ 和 $\tau$ 之间的重叠；它使轨迹成为核心评分器使用的上下文派生证据的必需载体。我们称这个目标为 BOW-Core，它让我们评估仅从生成的轨迹计算核心奖励的效果。附录 A 形式化了其奖励路径瓶颈。图 3 说明了编码在 $\tau$ 中的候选下一词如何出现在评分器的高排名词元中，图 6 给出了评分器提示。

BOW-Core 还产生软的、分布式的奖励而非二元奖励。即使没有识别出确切的标准下一词，大幅缩小合理续词空间的轨迹仍然可以获得分级奖励。这比精确匹配奖励更好地匹配语言欠确定性，并提供比精确匹配奖励更密集的学习信号。附录 B 进一步阐述了软奖励的部分奖励优势。

### 3.3 BOW-Reg：带轻量级宽度正则化的完整目标

BOW-Core 鼓励预期的轨迹形式，但它不能完全防止向狭窄的、类答案轨迹坍缩。我们有时观察到轨迹在训练期间仅枚举几个候选词或将当前偏好答案包装在稍长的散文中。当候选集确实很小时，这可能是合适的，但当上下文仍支持更广泛的续词范围时则不然。因此，BOW-Reg 添加了轻量级宽度正则化器来抑制这种行为。

使用相同的冻结评分器，我们将 $P_{J_{\phi}}(\cdot\mid C)$ 作为参考分布并定义

$$
\begin{split}R_{\mathrm{reg}}(\tau):=&\ r_{\mathrm{core}}(\tau)-\alpha\left\|P_{J_{\phi}}(\cdot\mid\tau)\right.\\
&\left.-P_{J_{\phi}}(\cdot\mid C)\right\|_{1}.\end{split}
$$

其中 $\alpha\geq 0$ 控制正则化器的强度。正则化器塑造而非替换核心目标；它本身不保证无偏行为。它抑制诱导的下一词元分布过度偏离参考的轨迹；在实践中，这种偏离通常对应于过早的答案命名。我们将公式 2 解释为**宽度正则化器**：提示指定期望的轨迹形式，而正则化器在核心奖励下的优化变得过于狭窄时帮助保留它。因此，BOW-Core 仅使用标准词元项 $P_{J_{\phi}}(w^{\ast}\mid\tau)$，而 BOW-Reg 在公式 2 中添加宽度正则化器。

### 3.4 策略优化

给定训练对 $(C,w^{\ast})$，策略从 $\pi_{\theta}(\cdot\mid C)$ 采样一组推理轨迹 $\{\tau_{1},\ldots,\tau_{N}\}$。对于每个 $\tau_{i}$，我们计算 BOW-Core 的 $r_{\mathrm{core}}(\tau_{i})$ 或 BOW-Reg 的 $R_{\mathrm{reg}}(\tau_{i})$。然后训练策略以最大化期望奖励。在我们的实验中，我们使用组相对策略优化（Group Relative Policy Optimization, GRPO）[^28] 优化此目标。对于每个上下文，奖励在采样组内归一化以获得相对优势，并使用 PPO 风格的步骤更新策略 [^27]。组归一化很有用，因为绝对奖励尺度可能因下一词不确定性水平不同的上下文而异。该方法不依赖于 GRPO；也可以使用标准策略梯度方法如 PPO [^27] 或 REINFORCE [^36]。

## 4 实验设置

我们从四个面向任务的轴评估 BOW：通用零样本推理、有针对性的歧义和坍缩、对候选空间推理的人工判断以及内在下一词预测。我们还测试了对评分器家族、评分器大小和奖励锐度的鲁棒性。

### 4.1 训练数据

我们构建 RL 训练集以强调推理关键的下一词预测：多个下一词合理但需要更深层次的上下文推理来缩小候选空间的上下文。从先前工作 [^5] 的长篇叙事散文开始，我们应用以推理为中心的过滤器，移除局部琐碎的续词，如功能词完成和高度公式化的搭配。这产生了约 45K 个上下文-下一词对，其中准确预测通常需要跨多个句子跟踪实体、事件和隐含的世界动态。尽管源文本是叙事性的，但选择标准是任务驱动的而非特定于体裁的：我们仅保留下一词需要从前面文本进行非平凡推断的位置。附录 C.1 描述了过滤器，附录 E 报告了与随机过滤的消融实验。过滤器通过将更新集中在需要下一词推理的上下文上提供了适度但一致的增益。

### 4.2 模型与优化

我们使用 Qwen2.5-7B-Instruct [^38] 和 LLaMA3.1-8B-Instruct [^8] 作为策略模型。对于两个模型家族，我们训练一个 epoch，总批量大小为 1024，小批量大小为 256，rollout 大小为 5。按照近期工作 [^21] [^39]，我们禁用了标准 GRPO 中使用的 KL 项。

我们使用 LLaMA3.1-8B-Instruct 作为默认冻结评分器 $J_{\phi}$，因为其轨迹条件分布不那么尖锐集中。第 5.5 节分析了这一选择并测试了对评分器家族、评分器大小和奖励锐度的鲁棒性。为了在核心奖励中获得 $P_{J_{\phi}}(\cdot\mid\tau)$，我们使用温度 $T=5$ 并保留评分器分布的前 100 个词元。如果标准下一词的第一个词元未出现在此集合中，则轨迹获得奖励 0。对于 BOW-Reg，我们对公式 2 中的两个分布使用相同的前 100 截断，并将正则化强度设置为 $\alpha=0.1$。<sup>3</sup> 额外的实现细节，包括训练时间计算，在附录 C.4 中报告。

### 4.3 基线

我们将 BOW 与两个持续预训练基线、两个答案中心化 RL 基线以及原始指令微调模型进行比较以供参考。为了公平比较，所有可训练基线使用与 BOW 相同的过滤监督位置。持续预训练基线是 SLM [^20]，它对相同的上下文-下一词对应用选择性语言建模，以及 ToW [^37]，它在标准因果语言建模之前用来自更强标注模型的蒸馏词级思维增强这些位置。

答案中心化 RL 基线是 BR（Binary-Reward RL），一个 RPT 风格 [^7] 的目标，它推理然后承诺单个下一词预测，在第一个词元上使用精确匹配奖励，以及 IGR（Information-Gain RL），一个简化的 RLP 风格 [^13] 目标，它使用冻结参考评分器奖励推理和基线对数证据之间的差异。我们还报告了没有额外训练的原始 Qwen2.5-7B-Instruct 和 LLaMA3.1-8B-Instruct 模型，因为进一步的 NWP 风格调整可能影响指令遵循行为。

### 4.4 评估协议

<table><thead><tr><th></th><th>CSQA</th><th>PIQA</th><th>SQA</th><th>TQA</th><th>ARC-c</th><th>WG</th><th>BBH</th><th>MMLU</th><th>MMLU-p</th><th>GPQA</th></tr><tr><th colspan="11">Qwen2.5-7B-Instruct</th></tr><tr><th>Vanilla</th><th>80.51</th><th>87.21</th><th>64.21</th><th>64.65</th><th>92.06</th><th>64.48</th><th>77.76</th><th>75.28</th><th>58.53</th><th>31.92</th></tr></thead><tbody><tr><th>SLM</th><td>75.51</td><td>84.55</td><td>62.99</td><td>53.98</td><td>88.05</td><td>59.43</td><td>54.92</td><td>69.53</td><td>48.11</td><td>29.24</td></tr><tr><th>ToW</th><td>81.16</td><td>88.41</td><td>67.69</td><td>57.16</td><td>93.00</td><td>66.14</td><td>69.21</td><td>69.52</td><td>55.16</td><td>32.14</td></tr><tr><th>BR</th><td>77.64</td><td>87.05</td><td>60.53</td><td>61.08</td><td>89.76</td><td>62.59</td><td>76.82</td><td>70.82</td><td>46.17</td><td>31.25</td></tr><tr><th>IGR</th><td>78.71</td><td>87.27</td><td>63.39</td><td>65.73</td><td>92.41</td><td>68.43</td><td>78.01</td><td>75.60</td><td>56.94</td><td>29.69</td></tr><tr><th>BOW-Core</th><td>81.49</td><td>87.21</td><td>64.83</td><td>63.28</td><td>92.75</td><td>64.56</td><td>76.78</td><td>75.69</td><td>58.22</td><td>32.37</td></tr><tr><th>BOW-Reg</th><td>81.90</td><td>88.68</td><td>63.19</td><td>66.83</td><td>92.32</td><td>70.96</td><td>77.21</td><td>76.51</td><td>57.51</td><td>33.26</td></tr><tr><th colspan="11">LLaMA3.1-8B-Instruct</th></tr><tr><th>Vanilla</th><td>77.07</td><td>85.15</td><td>69.33</td><td>60.47</td><td>89.25</td><td>59.59</td><td>74.71</td><td>72.90</td><td>50.50</td><td>32.14</td></tr><tr><th>SLM</th><td>36.12</td><td>67.85</td><td>53.78</td><td>9.55</td><td>45.82</td><td>52.17</td><td>22.01</td><td>39.32</td><td>12.80</td><td>24.55</td></tr><tr><th>ToW</th><td>22.28</td><td>60.07</td><td>46.83</td><td>28.64</td><td>34.30</td><td>45.07</td><td>22.71</td><td>43.77</td><td>21.16</td><td>25.00</td></tr><tr><th>BR</th><td>76.66</td><td>83.73</td><td>66.46</td><td>53.12</td><td>84.47</td><td>57.14</td><td>65.89</td><td>66.33</td><td>38.56</td><td>22.32</td></tr><tr><th>IGR</th><td>77.81</td><td>86.62</td><td>67.89</td><td>58.63</td><td>90.02</td><td>60.06</td><td>73.98</td><td>73.27</td><td>49.78</td><td>31.03</td></tr><tr><th>BOW-Core</th><td>78.71</td><td>87.11</td><td>68.92</td><td>58.75</td><td>90.36</td><td>61.96</td><td>74.10</td><td>74.21</td><td>53.13</td><td>35.04</td></tr><tr><th>BOW-Reg</th><td>77.97</td><td>86.67</td><td>67.28</td><td>60.22</td><td>89.16</td><td>59.75</td><td>74.56</td><td>73.59</td><td>52.71</td><td>32.14</td></tr></tbody></table>

Table 1：BOW-Core、BOW-Reg 和基线的通用推理评估。粗体表示训练方法中的最佳结果。原始指令模型显示为参考点，不包括在训练方法的比较中。我们对所有基准使用 SC@10（自洽性）。TQA = TruthfulQA，SQA = StrategyQA，ARC-c = ARC-Challenge，WG = WinoGrande，MMLU-p = MMLU-Pro。

对于通用推理评估，我们使用十个基准，涵盖常识、世界知识和多跳推理：CSQA [^31]、PIQA [^1]、StrategyQA [^11]、TruthfulQA [^19]、ARC-Challenge [^4]、WinoGrande [^26]、BBH [^30]、MMLU [^14]、MMLU-Pro [^34] 和 GPQA [^25]。我们以每个基准的原始多项选择 QA 格式使用。我们通过提示策略在输出最终答案字母之前逐步思考来执行零样本推理。我们使用 Math-Verify <sup>4</sup> 提取答案字母。图 8 给出了推理提示。

对于有针对性的歧义评估，我们在 Normal 提示 [^10] 下评估英语 SharedRef 分割和英语 HoWN-Simple 设置 [^9]。SharedRef 报告官方基于判别器的引用歧义下的正确性。HoWN-Simple 在响应简化语言请求时评估同形异义词定义；我们报告官方的覆盖度（Covered）和单义坍缩（single-sense Collapse）。这些指标评估模型是否保留了合理的指称对象或义项，而不是过早承诺单一的。附录 C.2 提供了额外的数据集和评估细节。

对于内在下一词预测评估，我们将五个基准转换为多项选择下一词预测任务，同时保留原始推理要求：CSQA、PIQA、StrategyQA、ARC-Challenge 和 WinoGrande。策略首先生成下一词推理轨迹；然后冻结评分器使用与训练中相同的轨迹条件提示对候选下一词进行评分，并将最高概率候选作为预测。按照先前工作，我们不报告 IGR 的内在 NWP。对于 BOW，我们仅报告 BOW-Reg，因为此评估评估完整的 BOW-Reg 目标；BOW-Core 是省略宽度正则化器的分析变体。表 5 显示了两个转换示例，附录 C.3 和 C.5 提供了额外的转换和基线细节。

对于通用推理和内在下一词预测评估，我们使用 vLLM [^16] 并报告 10 个样本的自洽性（SC@10）[^33]。我们在温度 0.8 下采样 10 条推理轨迹，并对结果预测进行多数投票。SharedRef 和 HoWN-Simple 都不是多项选择评估；对于两者，我们为每个实例生成一个响应并应用官方评估模式。

## 5 结果

### 5.1 通用零样本推理

表 1 报告了十个推理基准上的 SC@10。在两个模型家族中，BOW 变体在 20 个模型-基准对中的 17 个上是最强的训练方法。这些结果表明，在合理下一词空间上训练保留了通用推理性能，并经常优于训练基线，尽管 BOW 没有针对下游 QA 进行优化。

在 Qwen 上，BOW-Reg 在训练方法中达到最佳平均分数，BOW-Core 紧随其后；两个变体合计在 10 个基准中的 7 个上表现最强。在 LLaMA 上，BOW-Core 达到最佳平均分数，两个变体在所有 10 个基准上都表现最强。在两个模型家族中，尽管额外的下一词调整可能削弱指令遵循，BOW 仍与原始指令微调模型保持竞争力并经常略高于它。

持续预训练基线在模型家族间不太稳定。在 Qwen 上，ToW 在一些任务上保持竞争力，但尽管使用了来自更强标注模型的蒸馏监督，平均而言仍落后于 BOW。在 LLaMA 上，由于弃权和退化生成，SLM 和 ToW 急剧下降，而两个 BOW 变体保持稳定。BOW-Core 表明即使没有宽度正则化，核心奖励也提供了强大的训练信号。BOW-Reg 在保留此性能的同时更直接地针对接下来评估的歧义坍缩行为。
### 5.2 针对性歧义与过早坍缩评估

<table><tbody><tr><th></th><td>SharedRef</td><td colspan="2">HoWN-Simple</td></tr><tr><th></th><td>Correctness <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>Covered <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td>Collapse <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td></tr><tr><th colspan="4">Qwen2.5-7B-Instruct</th></tr><tr><th>Vanilla</th><td>36.12</td><td>48.64</td><td>48.15</td></tr><tr><th>SLM</th><td>36.12</td><td>47.48</td><td>41.10</td></tr><tr><th>ToW</th><td>66.52</td><td>48.65</td><td>37.68</td></tr><tr><th>BR</th><td>56.39</td><td>52.20</td><td>48.47</td></tr><tr><th>IGR</th><td>15.42</td><td>45.77</td><td>61.11</td></tr><tr><th>BOW-Core</th><td>50.66</td><td>51.19</td><td>44.44</td></tr><tr><th>BOW-Reg</th><td>78.85</td><td>50.84</td><td>31.90</td></tr><tr><th colspan="4">LLaMA3.1-8B-Instruct</th></tr><tr><th>Vanilla</th><td>14.10</td><td>59.20</td><td>28.22</td></tr><tr><th>SLM</th><td>28.40</td><td>13.20</td><td>85.37</td></tr><tr><th>ToW</th><td>15.86</td><td>49.75</td><td>36.20</td></tr><tr><th>BR</th><td>13.66</td><td>56.38</td><td>25.00</td></tr><tr><th>IGR</th><td>15.86</td><td>55.67</td><td>28.22</td></tr><tr><th>BOW-Core</th><td>21.15</td><td>65.86</td><td>8.59</td></tr><tr><th>BOW-Reg</th><td>29.07</td><td>63.91</td><td>7.36</td></tr></tbody></table>

表 2：英文 SharedRef（常规）和 HoWN-Simple 上的针对性歧义评估。所有分数均为百分比。粗体表示训练方法中的最佳结果。

表 2 报告了针对性歧义结果。在 SharedRef 上，BOW-Reg 在 Qwen 上达到 78.85，超过最强的非 BOW 基线 ToW（66.52），以及 BR（56.39）和 BOW-Core（50.66）。在 LLaMA 上，BOW-Reg 达到 29.07，略高于 SLM（28.40），并高于 BOW-Core（21.15）、IGR 和 ToW（15.86）以及 BR（13.66）。

在 HoWN-Simple 上，BOW-Reg 在两个骨干模型上都实现了最低的单义坍缩率：Qwen 上为 31.90，LLaMA 上为 7.36。它并未在覆盖度上统一达到最大值：BR 在 Qwen 上最高，而 BOW-Core 在 LLaMA 上最高。即便如此，BOW-Reg 在覆盖度上仍保持竞争力，同时最一致地避免了单义坍缩。HoWN 的两个指标捕捉了行为的不同方面：Covered 衡量提及了多少个义项，而 Collapse 记录响应是否将词语简化为单一义项。BOW-Reg 并不简单地最大化提及的义项数量；它最一致地控制了方法所针对的单义失效模式。

非 BOW 基线在不同设置下的表现不够一致。ToW 是 Qwen SharedRef 上最强的非 BOW 方法，而 SLM 在 LLaMA SharedRef 上具有竞争力，但二者都无法在两个骨干模型上同时结合强大的指称歧义性能与低 HoWN-Simple 坍缩率。例如，SLM 在 LLaMA 上达到 85.37 的坍缩率，尽管其 SharedRef 结果相对较强。在评估的方法中，BOW-Reg 是唯一在两个模型系列上同时实现最高 SharedRef 正确率和最低 HoWN-Simple 坍缩率的方法。这种一致性很重要，因为针对的失效模式跨越指称和词汇歧义，而不仅仅是单个基准上的性能。

两个基准将变体的作用分离开来。BOW-Core 可以保持强大的义项覆盖度，而 BOW-Reg 则更强地控制过早承诺。因此，我们使用 BOW-Reg 作为研究此失效模式的主要方法，而 BOW-Core 则作为不带宽度正则化的分析变体。

<svg id="S5.F2.pic1" height="211.14" overflow="visible" version="1.1" viewBox="0 0 292.66 211.14" width="292.66"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,211.14) matrix(1 0 0 -1 0 0) translate(46.68,0) translate(0,50.84) matrix(1.0 0.0 0.0 1.0 -46.68 -50.84)"><g transform="matrix(1 0 0 1 0 0) translate(98.05,0) translate(0,50.84)"><g style="--ltx-stroke-color:#D9D9D9;--ltx-fill-color:#D9D9D9;--ltx-fg-color:#D9D9D9;" color="#D9D9D9" fill="#D9D9D9" stroke="#D9D9D9" stroke-dasharray="3.0pt,3.0pt" stroke-dashoffset="0.0pt" stroke-width="0.4pt"><path style="fill:none" d="M -51.38 9.64 L 165.55 9.64 M -51.38 48.21 L 165.55 48.21 M -51.38 86.77 L 165.55 86.77 M -51.38 125.34 L 165.55 125.34"></path></g><g style="--ltx-stroke-color:#808080;--ltx-fill-color:#808080;--ltx-fg-color:#808080;" color="#808080" fill="#808080" stroke="#808080" stroke-width="0.2pt"><path style="fill:none" d="M 0 -5.91 L 0 0 M 114.17 -5.91 L 114.17 0 M 0 160.17 L 0 154.26 M 114.17 160.17 L 114.17 154.26"></path></g><g style="--ltx-stroke-color:#808080;--ltx-fill-color:#808080;--ltx-fg-color:#808080;" color="#808080" fill="#808080" stroke="#808080" stroke-width="0.2pt"><path style="fill:none" d="M -51.38 9.64 L -45.47 9.64 M -51.38 48.21 L -45.47 48.21 M -51.38 86.77 L -45.47 86.77 M -51.38 125.34 L -45.47 125.34 M 165.55 9.64 L 159.65 9.64 M 165.55 48.21 L 159.65 48.21 M 165.55 86.77 L 159.65 86.77 M 165.55 125.34 L 159.65 125.34"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt"><path style="fill:none" d="M -51.38 0 L -51.38 154.26 L 165.55 154.26 L 165.55 0 L -51.38 0 Z"></path><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -19.99 -20.25)"><foreignObject style="--ltx-fo-width:2.89em;--ltx-fo-height:0.68em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.15" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="39.97"><span id="S5.F2.pic1.1">Comp.</span></foreignObject></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 62.32 -20.4)"><foreignObject style="--ltx-fo-width:7.58em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="104.86"><span id="S5.F2.pic1.2">Next-Word Desc.</span></foreignObject></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -70.1 5.18)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="20"><semantics><mn>20</mn> <annotation encoding="application/x-tex">20</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -70.1 43.75)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="40"><semantics><mn>40</mn> <annotation encoding="application/x-tex">40</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -70.1 82.32)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="60"><semantics><mn>60</mn> <annotation encoding="application/x-tex">60</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -70.1 120.88)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="80"><semantics><mn>80</mn> <annotation encoding="application/x-tex">80</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#7293CB;" fill="#7293CB" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt"><path d="M -34.59 0 h 15.22 v 63.63 h -15.22 Z M 79.58 0 h 15.22 v 104.13 h -15.22 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#84BA5B;" fill="#84BA5B" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt"><path d="M -16.6 0 h 15.22 v 19.28 h -15.22 Z M 97.57 0 h 15.22 v 100.27 h -15.22 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#E1974C;" fill="#E1974C" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt"><path d="M 1.38 0 h 15.22 v 71.35 h -15.22 Z M 115.56 0 h 15.22 v 127.27 h -15.22 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#9067A7;" fill="#9067A7" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt"><path d="M 19.37 0 h 15.22 v 131.12 h -15.22 Z M 133.55 0 h 15.22 v 50.14 h -15.22 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#7293CB;" fill="#7293CB" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -33.9 68.59)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="48"><semantics><mn>48</mn> <annotation encoding="application/x-tex">48</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 80.27 109.09)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="69"><semantics><mn>69</mn> <annotation encoding="application/x-tex">69</annotation></semantics></math></foreignObject></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#84BA5B;" fill="#84BA5B" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -15.91 24.24)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="25"><semantics><mn>25</mn> <annotation encoding="application/x-tex">25</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 98.26 105.23)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="67"><semantics><mn>67</mn> <annotation encoding="application/x-tex">67</annotation></semantics></math></foreignObject></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#E1974C;" fill="#E1974C" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.08 76.31)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="52"><semantics><mn>52</mn> <annotation encoding="application/x-tex">52</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 116.25 132.23)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="81"><semantics><mn>81</mn> <annotation encoding="application/x-tex">81</annotation></semantics></math></foreignObject></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#9067A7;" fill="#9067A7" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 20.06 136.08)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="83"><semantics><mn>83</mn> <annotation encoding="application/x-tex">83</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 134.24 55.09)"><foreignObject style="--ltx-fo-width:1em;--ltx-fo-height:0.64em;--ltx-fo-depth:0em;font-size:10pt;" height="8.92" overflow="visible" transform="matrix(1 0 0 -1 0 8.92)" width="13.84"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="41"><semantics><mn>41</mn> <annotation encoding="application/x-tex">41</annotation></semantics></math></foreignObject></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(0.0 1.0 -1.0 0.0 -83.06 15.6)"><foreignObject style="--ltx-fo-width:8.89em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="123.07"><span id="S5.F2.pic1.3">Preference Rate (%)</span></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" stroke="#000000"><path style="stroke:none" d="M -80.44 -50.84 h 275.05 v 22.79 h -275.05 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -76.29 -39.46)"><g transform="matrix(1 0 0 -1 0 17.26)"><g transform="matrix(1 0 0 1 0 8.65)"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#7293CB;" fill="#7293CB" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt" transform="matrix(1 0 0 -1 0 0) translate(2.42,0)"><path d="M -2.08 -2.77 h 4.15 v 11.07 h -4.15 Z M 6.23 -2.77 h 4.15 v 8.3 h -4.15 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1 0 0 -1 13.15 0) translate(23.91,0) matrix(1.0 0.0 0.0 1.0 -21.14 -3.77)"><foreignObject style="--ltx-fo-width:3.14em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="43.43"><span id="S5.F2.pic1.4">Vanilla</span></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#84BA5B;" fill="#84BA5B" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt" transform="matrix(1 0 0 -1 60.96 0) translate(2.42,0)"><path d="M -2.08 -2.77 h 4.15 v 11.07 h -4.15 Z M 6.23 -2.77 h 4.15 v 8.3 h -4.15 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1 0 0 -1 74.11 0) translate(12.76,0) matrix(1.0 0.0 0.0 1.0 -9.99 -3.69)"><foreignObject style="--ltx-fo-width:1.44em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="19.99"><span id="S5.F2.pic1.5">BR</span></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#E1974C;" fill="#E1974C" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt" transform="matrix(1 0 0 -1 99.63 0) translate(2.42,0)"><path d="M -2.08 -2.77 h 4.15 v 11.07 h -4.15 Z M 6.23 -2.77 h 4.15 v 8.3 h -4.15 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1 0 0 -1 112.77 0) translate(36.51,0) matrix(1.0 0.0 0.0 1.0 -33.75 -3.69)"><foreignObject style="--ltx-fo-width:4.91em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="67.88"><span id="S5.F2.pic1.6">BOW-Core</span></foreignObject></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#9067A7;" fill="#9067A7" fill-opacity="0.85" stroke="#000000" stroke-width="0.5pt" transform="matrix(1 0 0 -1 185.8 0) translate(2.42,0)"><path d="M -2.08 -2.77 h 4.15 v 11.07 h -4.15 Z M 6.23 -2.77 h 4.15 v 8.3 h -4.15 Z"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1 0 0 -1 198.95 0) translate(33.9,0) matrix(1.0 0.0 0.0 1.0 -31.13 -3.69)"><foreignObject style="--ltx-fo-width:4.53em;--ltx-fo-height:0.68em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.15" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="62.65"><span id="S5.F2.pic1.7">BOW-Reg</span></foreignObject></g></g></g></g></g></g></g></svg>

图 2：150 个上下文中全面下一词推理和预期下一词描述的人工评估偏好率。允许平局，因此比率之和不必等于 100%。

|  | CSQA | PIQA | SQA | TQA | ARC-c | WG | BBH | MMLU | MMLU-p | GPQA | Avg. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| BOW-Core | $81.49$ | $87.21$ | $64.83$ | $63.28$ | $92.75$ | $64.56$ | $76.78$ | $75.69$ | $58.22$ | $32.37$ | $69.72$ |
| ① $J_{\phi}\coloneqq\text{{Q2.5-7B-I}}$ | $-0.49$ $\downarrow$ | $-0.27$ $\downarrow$ | $+0.41$ $\uparrow$ | $+3.31$ $\uparrow$ | $-0.69$ $\downarrow$ | $+6.32$ $\uparrow$ | $+0.59$ $\uparrow$ | $+0.55$ $\uparrow$ | $-0.32$ $\downarrow$ | $-0.67$ $\downarrow$ | $+0.87$ $\uparrow$ |
| ② $J_{\phi}\coloneqq\text{{L3.2-1B-I}}$ | $+0.16$ $\uparrow$ | $+0.66$ $\uparrow$ | $-0.82$ $\downarrow$ | $+0.86$ $\uparrow$ | $+0.34$ $\uparrow$ | $+4.03$ $\uparrow$ | $+0.43$ $\uparrow$ | $+0.37$ $\uparrow$ | $+0.02$ $\uparrow$ | $-3.35$ $\downarrow$ | $+0.27$ $\uparrow$ |
| ③ $T=2,\ \text{top-}50$ | $+1.07$ $\uparrow$ | $+1.69$ $\uparrow$ | $+0.81$ $\uparrow$ | $+0.49$ $\uparrow$ | $+0.42$ $\uparrow$ | $+6.47$ $\uparrow$ | $+0.59$ $\uparrow$ | $+0.61$ $\uparrow$ | $+0.76$ $\uparrow$ | $-0.90$ $\downarrow$ | $+1.20$ $\uparrow$ |

表 3：使用 Qwen2.5-7B-Instruct 策略的 BOW-Core 评分器鲁棒性。默认配置使用 LLaMA3.1-8B-Instruct，$T=5$ 和 top-100 截断。BOW-Core 行报告绝对分数；消融行报告相对于此配置的变化。Q2.5-7B-I 和 L3.2-1B-I 分别表示 Qwen2.5-7B-Instruct 和 LLaMA3.2-1B-Instruct。

### 5.3 下一词推理的人工评估

基准准确率无法揭示下一词推理轨迹的形式。因此，我们用轨迹本身的人工研究来补充表 1 和表 2。

我们筛选了 150 个上下文，其中几个直接的下一词在表面上看似合理，但更深层的上下文推理会缩小续词空间。我们比较了四个基于 Qwen 的模型：原始指令模型、BR、BOW-Core 和 BOW-Reg。标注者查看匿名化、打乱顺序的轨迹，并判断哪一个以自包含和全面的方式最好地推理了合理的下一词空间，以及哪个下一词描述最符合他们的预期续词。允许平局。附录 D 提供了完整的筛选和标注协议。

图 2 提供了行为证据。全面性维度评估 BOW 所针对的更广泛的轨迹形式。BOW-Reg 在此维度上获得 83% 的偏好率，相比之下 BOW-Core 为 52%，原始模型为 48%，BR 为 25%。对于预期下一词描述，BOW-Core 以 81% 领先，其次是原始模型 69% 和 BR 67%，而 BOW-Reg 获得 41%。由于允许平局，偏好率之和不必等于 100。

这种逆转反映了两个目标。BOW-Core 更容易陈述一个可能的续词，这与标注者期望的直接答案一致。BOW-Reg 保留了更广泛的候选空间描述，因此不太可能立即言语化一个答案。BOW-Core 在全面性上相对 BR 的提升也表明，从轨迹本身计算核心奖励会改变学习到的推理行为，即使没有宽度正则化器。附录 D 提供了来自普通歧义、医学和金融上下文的代表性示例。

<table><tbody><tr><th></th><td>CSQA</td><td>PIQA</td><td>SQA</td><td>ARC-c</td><td>WG</td></tr><tr><th colspan="6">Qwen2.5-7B-Instruct</th></tr><tr><th>Vanilla</th><td>84.26</td><td>85.46</td><td>50.92</td><td>80.52</td><td>67.70</td></tr><tr><th>SLM</th><td>79.73</td><td>80.50</td><td>59.51</td><td>75.68</td><td>55.49</td></tr><tr><th>ToW</th><td>87.55</td><td>87.16</td><td>57.06</td><td>80.12</td><td>67.81</td></tr><tr><th>BR</th><td>84.00</td><td>86.89</td><td>63.80</td><td>83.24</td><td>74.92</td></tr><tr><th>BOW-Reg</th><td>88.40</td><td>89.06</td><td>64.21</td><td>80.02</td><td>66.81</td></tr><tr><th colspan="6">LLaMA3.1-8B-Instruct</th></tr><tr><th>Vanilla</th><td>84.74</td><td>83.56</td><td>54.19</td><td>73.16</td><td>56.94</td></tr><tr><th>SLM</th><td>40.66</td><td>59.65</td><td>49.28</td><td>37.54</td><td>50.28</td></tr><tr><th>ToW</th><td>87.79</td><td>88.65</td><td>58.28</td><td>79.02</td><td>66.26</td></tr><tr><th>BR</th><td>82.30</td><td>88.86</td><td>57.06</td><td>78.00</td><td>70.14</td></tr><tr><th>BOW-Reg</th><td>87.91</td><td>89.27</td><td>62.17</td><td>79.11</td><td>64.71</td></tr></tbody></table>

表 4：BOW-Reg 和各基线的内在下一词恢复。所有分数均为 SC@10。粗体表示训练方法中的最佳结果。

### 5.4 内在下一词预测

表 4 报告了五个基准转换为多项选择 NWP 形式后的内在下一词预测结果。我们仅评估 BOW-Reg，因为此设置评估完整方法。

BOW-Reg 在 10 个模型-基准设置中的 7 个取得最佳结果。在 LLaMA 上，它是 5 个任务中 4 个任务上最强的方法，并且平均分数也最高。在 Qwen 上，它在 CSQA、PIQA 和 StrategyQA 上领先，而在 ARC-Challenge 和 WinoGrande 上落后于 BR。以宽度为导向的目标原则上可能使轨迹过于分散而无法准确预测。在这里，候选分数是从生成的轨迹而非原始上下文计算得出的，因此评估直接测试 BOW-Reg 更广泛的轨迹是否仍然是预测性表示。结果表明，减少早期承诺并不会移除任务相关信息：轨迹仍然支持准确的续词恢复。

### 5.5 评分器鲁棒性

由于 BOW 使用冻结评分器来分配核心奖励，我们测试所产生的训练信号是否依赖于评分器配置。我们使用 Qwen2.5-7B-Instruct 策略和 BOW-Core 运行此消融实验，后者排除了宽度正则化器，因此比较聚焦于核心奖励。我们的默认评分器是 LLaMA3.1-8B-Instruct。在图 3（附录 B）的定性示例中，LLaMA3.1-8B-Instruct 和 Qwen2.5-7B-Instruct 都将 water 排在第一位，但 Qwen 将几乎所有概率质量集中在它上面（0.9995），而 LLaMA 保持较低的集中度（0.7575）并为其他候选分配非可忽略的质量。因此，我们使用 LLaMA 作为默认，因为这种评分行为更符合奖励对合理下一词空间的中立描述的目标。

表 3 比较了默认配置与三个变体：Qwen2.5-7B-Instruct 评分器、较小的 LLaMA3.2-1B-Instruct 评分器，以及使用 $T=2$ 和 top-50 截断而非 $T=5$ 和 top-100 的更尖锐奖励分布。这些变体分别使平均性能变化 $+0.87$、$+0.27$ 和 $+1.20$ 个百分点，尽管个别基准有所变化。因此，核心奖励在平均水平上对测试的评分器系列、模型大小和奖励尖锐度的变化具有鲁棒性；它不依赖于默认的评分器配置。

## 6 结论

我们引入了 BOW，这是一个强化学习框架，训练下一词推理轨迹来描述合理的续词空间，而不是证明单个观察到的续词。BOW-Core 隔离了仅从生成的轨迹计算核心奖励的效果，BOW-Reg 则添加了宽度正则化以减少过早坍缩，同时保持通用推理和内在 NWP 性能。在两个骨干模型上，BOW-Reg 实现了最高的 SharedRef 正确率和最低的 HoWN-Simple 坍缩率；在基于 Qwen 的人工研究中，它获得了最高的全面性偏好。评分器消融进一步表明，核心奖励在测试的评分器配置中平均具有鲁棒性。这些发现共同支持训练下一词推理以保留合理的替代方案，直到上下文证明做出承诺。

## 局限性

BOW 针对基于 RL 的下一词推理中的特定失效模式：当多个续词仍然合理时，以答案为中心的奖励会推动模型过早承诺一个偏好的续词，并生成支持它的推理。因此，BOW 不应被解释为在每个下游问答基准上最大化性能的通用方法。我们主要使用通用问答和内在 NWP 来验证干预保持了广泛的能力，而 SharedRef、HoWN-Simple 和人工研究则提供了对 BOW 旨在解决的过早坍缩行为的更直接测试。

我们的实验涵盖了两个 7-8B 指令骨干模型、英文歧义基准、基于 Qwen 的人工研究，以及通过过滤选择的推理密集型下一词位置。它们在受控设置中测试了提出的失效模式，但没有确定 BOW 在大规模预训练、多语言数据、专业领域或更长形式生成中的行为方式。

## 参考文献

## 附录 A 核心 BOW 奖励的奖励路径瓶颈分析#### 动机

核心 BOW 奖励的一个核心目标是让生成的轨迹 $\tau$ 在下一词学习中承担信用分配的责任。策略仍然以 $C$ 为条件，因此 $\tau$ 可能会重述或总结来自 $C$ 的信息。然而，在核心评分过程中，评分器只接收 $\tau$，而不将 $C$ 作为单独的输入。本附录形式化地说明了为什么这种设计迫使 $\tau$ 保持对下一词元的预测性，而从 $(C,\tau)$ 进行联合评分可能会绕过轨迹。该分析针对公式 1 中的核心奖励，BOW-Reg 保留了该奖励；公式 2 中的宽度项不在其范围内。

### A.1 设置与符号表示

设 $C:=x_{1:t}$ 表示上下文，$Y:=x^{*}_{t+1}$ 表示标准下一词元（或标准下一词的首个词元，与我们的实现一致）。设 $\tau$ 为从策略采样的下一词推理轨迹：

$$
\tau\sim\pi_{\theta}(\cdot\mid C).
$$

由于 $\tau$ 由 $C$ 生成且不影响 $Y$ 的数据生成过程，我们有马尔可夫结构

$$
\begin{gathered}\tau\leftarrow C\rightarrow Y,\\
\text{等价于}\qquad I(Y;\tau\mid C)=0.\end{gathered}
$$

我们首先对比两种评分方案：

#### 仅从轨迹进行核心评分（BOW-Core）

冻结评分器 $J_{\phi}$ 只接收 $\tau$ 并输出下一词元分布 $P_{J_{\phi}}(\cdot\mid\tau)$。核心 BOW 奖励为

$$
r_{\textsc{bow}}(\tau;Y):=P_{J_{\phi}}(Y\mid\tau).
$$

#### 上下文与轨迹的联合评分

概率评分器 $\tilde{J}_{\phi}$ 除了 $\tau$ 外还接收原始上下文 $C$，并通过以下方式分配奖励

$$
r_{\textsc{ctx}}(C,\tau;Y):=\log P_{\tilde{J}_{\phi}}(Y\mid C,\tau).
$$

该族捕获了评估器同时接收 $C$ 和 $\tau$ 且原则上可以忽略 $\tau$ 的奖励设计。

### A.2 核心 BOW 奖励的预测充分性

核心 BOW 奖励针对预测充分性而非最小化或词汇压缩表示。由于核心评分过程只接收 $\tau$，奖励取决于 $\tau$ 是否保留了对预测 $Y$ 有用的信息。这不要求 $\tau$ 无需上下文、信息最小化或在词汇上与 $C$ 不相交。

为了分析，我们使用核心奖励的对数似然形式的替代：

$$
\tilde{r}_{\textsc{bow}}(\tau;Y):=\log P_{J_{\phi}}(Y\mid\tau),
$$

该形式仅在本节中使用。

###### 定理 1（对数奖励替代下的预测充分性）

假设评分器近似校准，即

$$
P_{J_{\phi}}(Y\mid\tau)\approx P(Y\mid\tau).
$$

那么最大化期望形式奖励

$$
\max_{\theta}\ \mathbb{E}_{(C,Y)}\ \mathbb{E}_{\tau\sim\pi_{\theta}(\cdot\mid C)}\big[\log P_{J_{\phi}}(Y\mid\tau)\big]
$$

近似地最小化条件熵 $H(Y\mid\tau)$，等价于最大化互信息 $I(\tau;Y)$。

此外，在马尔可夫结构 $\tau\leftarrow C\rightarrow Y$ 下，我们有恒等式

$$
I(Y;C\mid\tau)=H(Y\mid\tau)-H(Y\mid C),
$$

因此最小化 $H(Y\mid\tau)$ 也最小化了 $C$ 中超出 $\tau$ 的剩余预测信息。该条件互信息是预测充分性差距：当且仅当

$$
\displaystyle I(Y;C\mid\tau)=0\quad\Longleftrightarrow\quad P(Y\mid C)=P(Y\mid\tau)
$$

时其消失。

#### 证明概要

如果 $P_{J_{\phi}}(Y\mid\tau)=P(Y\mid\tau)$，则

$$
\displaystyle\mathbb{E}[\log P_{J_{\phi}}(Y\mid\tau)]
$$

$$
\displaystyle=\mathbb{E}[\log P(Y\mid\tau)]
$$

$$
\displaystyle=-H(Y\mid\tau).
$$

因此，最大化期望形式奖励等价于最小化 $H(Y\mid\tau)$，从而最大化

$$
I(\tau;Y)=H(Y)-H(Y\mid\tau).
$$

接下来，使用 $\tau\leftarrow C\rightarrow Y$（等价于 $I(Y;\tau\mid C)=0$），我们有 $H(Y\mid C,\tau)=H(Y\mid C)$。因此

$$
\displaystyle I(Y;C\mid\tau)
$$

$$
\displaystyle=H(Y\mid\tau)-H(Y\mid C,\tau)
$$

$$
\displaystyle=H(Y\mid\tau)-H(Y\mid C).
$$

由于 $H(Y\mid C)$ 由数据分布固定，最小化 $H(Y\mid\tau)$ 直接最小化 $I(Y;C\mid\tau)$。可达到的最小值取决于策略类别；零差距对应于预测充分性，$P(Y\mid C)=P(Y\mid\tau)$。

#### 解释

由于核心评分过程只接收 $\tau$，改进核心奖励需要 $\tau$ 保留对预测 $Y$ 有用的信息。在上述假设下，目标鼓励预测充分性。这并不是声称 $\tau$ 排除或最小化编码来自 $C$ 的信息。

### A.3 两种奖励绕过机制

我们考虑两种可以绕过 $\tau$ 学习信号的方式。在联合上下文-轨迹评分下，评估器可以直接从 $C$ 预测 $Y$。在仅答案奖励下，策略可以在不使用 $\tau$ 的情况下从 $C$ 预测 $\hat{y}$。在任一情况下，改进奖励都不必使轨迹具有预测性。

###### 定理 2（联合上下文-轨迹似然评分下的奖励绕过）

假设贝叶斯最优联合评分器，使得

$$
P_{\tilde{J}_{\phi}}(Y\mid C,\tau)=P(Y\mid C,\tau).
$$

在 $\tau\leftarrow C\rightarrow Y$ 下，我们有

$$
P(Y\mid C,\tau)=P(Y\mid C),
$$

因此

$$
\displaystyle r_{\textsc{ctx}}(C,\tau;Y)
$$

$$
\displaystyle=\log P_{\tilde{J}_{\phi}}(Y\mid C,\tau)
$$

$$
\displaystyle=\log P(Y\mid C).
$$

结果奖励与 $\tau$ 无关。因此，用于塑造 $\pi_{\theta}(\tau\mid C)$ 的策略梯度学习信号坍缩：

$$
\mathbb{E}_{\tau\sim\pi_{\theta}(\cdot\mid C)}\Big[\nabla_{\theta}\log\pi_{\theta}(\tau\mid C)\,r_{\textsc{ctx}}(C,\tau;Y)\Big]=0.
$$

#### 证明概要

由于 $\tau$ 由 $C$ 生成且不影响 $Y$，我们有 $Y\perp\tau\mid C$，因此 $P(Y\mid C,\tau)=P(Y\mid C)$。因此对于固定的 $(C,Y)$，奖励相对于 $\tau$ 是常数。得分函数恒等式随后给出

$$
\mathbb{E}_{\tau}[\nabla_{\theta}\log\pi_{\theta}(\tau\mid C)]=0,
$$

因此乘以常数奖励产生零期望梯度。

#### 解释

如果评估器单独接收 $C$，它可以在不使用 $\tau$ 的情况下恢复下一词元分布。此时轨迹对于奖励不再必要，因此优化不必增加 $I(\tau;Y)$。

###### 定理 3（仅答案奖励下的奖励绕过）

策略 $\pi_{\theta}$ 生成推理轨迹 $\tau$，然后生成预测的下一词元或词 $\hat{y}$：

$$
\begin{gathered}(\tau,\hat{y})\sim\pi_{\theta}(\cdot\mid C),\\
\pi_{\theta}(\tau,\hat{y}\mid C)=\pi_{\theta}(\tau\mid C)\,\pi_{\theta}(\hat{y}\mid C,\tau).\end{gathered}
$$

考虑任何仅答案奖励 $g(\hat{y},Y)$，它依赖于预测答案 $\hat{y}$ 和目标 $Y$ 但不直接对 $\tau$ 评分。这包括 BR，其中 $g(\hat{y},Y)=\mathbf{1}\{\hat{y}=Y\}$。

定义展开目标

$$
J(\theta):=\mathbb{E}_{(\tau,\hat{y})\sim\pi_{\theta}(\cdot\mid C)}[g(\hat{y},Y)]
$$

在 $(C,Y)$ 的数据分布和策略下。那么策略梯度分解为

$$
\displaystyle\nabla_{\theta}J(\theta)
$$

$$
\displaystyle=\mathbb{E}_{\begin{subarray}{c}(\tau,\hat{y})\sim\\
\pi_{\theta}(\cdot\mid C)\end{subarray}}\big[g(\hat{y},Y)\nabla_{\theta}\log\pi_{\theta}(\hat{y}\mid C,\tau)\big]
$$

$$
\displaystyle+\mathbb{E}_{\begin{subarray}{c}\tau\sim\\
\pi_{\theta}(\cdot\mid C)\end{subarray}}\big[Q_{\theta}(C,\tau)\nabla_{\theta}\log\pi_{\theta}(\tau\mid C)\big].
$$

这里，后 $\tau$ 价值为

$$
Q_{\theta}(C,\tau):=\mathbb{E}_{\hat{y}\sim\pi_{\theta}(\cdot\mid C,\tau)}[g(\hat{y},Y)].
$$

此外，如果策略达到（或近似）绕过机制，其中答案分布在给定 $C$ 的情况下变得与 $\tau$ 无关，即

$$
\begin{gathered}\pi_{\theta}(\hat{y}\mid C,\tau)\approx\pi_{\theta}(\hat{y}\mid C),\\
\text{对策略支持中的所有 $\tau$},\end{gathered}
$$

那么 $Q_{\theta}(C,\tau)\approx Q_{\theta}(C)$ 在 $\tau$ 中近似为常数，专门用于塑造推理策略的学习信号坍缩：

$$
\displaystyle\mathbb{E}_{\tau\sim\pi_{\theta}(\cdot\mid C)}\big[Q_{\theta}(C)\nabla_{\theta}\log\pi_{\theta}(\tau\mid C)\big]
$$

$$
\displaystyle=Q_{\theta}(C)\,\mathbb{E}_{\tau\sim\pi_{\theta}(\cdot\mid C)}\big[\nabla_{\theta}\log\pi_{\theta}(\tau\mid C)\big]
$$

$$
\displaystyle=0.
$$

答案项

$$
\mathbb{E}\big[g(\hat{y},Y)\nabla_{\theta}\log\pi_{\theta}(\hat{y}\mid C,\tau)\big]
$$

可以保持非零并继续改进预测准确性。

最后，由于目标仅通过其对 $\pi_{\theta}(\hat{y}\mid C,\tau)$ 的影响而依赖于 $\tau$，存在奖励最优解，其中 $\hat{y}$ 实现了来自 $C$ 的贝叶斯最优预测器（在 $g$ 下），而 $\tau$ 是任意的，甚至与 $C$ 独立。因此，最大化 $J(\theta)$ 通常不会强制 $\tau$ 成为 $Y$ 的信息充分统计量。

#### 证明概要

通过策略梯度，

$$
\displaystyle\nabla_{\theta}J(\theta)
$$

$$
\displaystyle=\mathbb{E}_{\begin{subarray}{c}(\tau,\hat{y})\sim\\
\pi_{\theta}(\cdot\mid C)\end{subarray}}\big[g(\hat{y},Y)\nabla_{\theta}\log\pi_{\theta}(\tau,\hat{y}\mid C)\big].
$$

使用自回归分解

$$
\log\pi_{\theta}(\tau,\hat{y}\mid C)=\log\pi_{\theta}(\tau\mid C)+\log\pi_{\theta}(\hat{y}\mid C,\tau),
$$

我们得到所述分解。在绕过机制中，其中 $\pi_{\theta}(\hat{y}\mid C,\tau)\approx\pi_{\theta}(\hat{y}\mid C)$，后 $\tau$ 价值在 $\tau$ 中变得近似为常数，因此推理梯度项通过得分函数恒等式消失，而答案梯度项可以保持非零并继续改进答案分布。

#### 解释

BR 风格的训练可以通过答案项改进下一词元预测，而无需使 $\tau$ 自包含或具有因果责任。一旦策略在不依赖 $\tau$ 的情况下从 $C$ 预测 $\hat{y}$，塑造 $\pi_{\theta}(\tau\mid C)$ 的梯度就会消失，轨迹可能成为装饰性的副产品。在 BOW-Core 中，核心评分器不将 $C$ 作为单独的输入接收，因此奖励取决于 $\tau$ 中存在的内容。

### A.4 瓶颈声明的范围

该分析建立了一个结构性质：核心评分过程不能在忽略 $\tau$ 的同时直接从 $C$ 进行预测。它不要求 $\tau$ 无需上下文或避免重述上下文信息。核心评分器使用的任何上下文派生证据必须首先存在于 $\tau$ 中。这就是 BOW 声称的奖励路径瓶颈。

|  | 原始实例 | 转换后的实例 |
| --- | --- | --- |
| PIQA | 问题：在给定物理目标的情况下选择最合理的解决方案：要将黄油和糖搅打在一起，你可以 选项：(a) 将其放入碗中并使用手部加热器 (b) 放入碗中并使用手持搅拌器 | 上下文：要将黄油和糖搅打成轻盈蓬松的混合物，将它们放入碗中并使用手持 候选下一词：(a) 加热器 (b) 搅拌器 |
| CSQA | 问题：在被捕获之前你可能在哪里找到鲨鱼？选项：(a) 台球厅 (b) 托马莱斯湾 (c) 海洋博物馆 (d) 生意 (e) 沙漠 | 上下文：在被捕获之前，鲨鱼自然生活在 候选下一词：(a) 厅 (b) 湾 (c) 博物馆 (d) 生意 (e) 沙漠 |

表 5：多项选择到下一词转换的示例。

## 附录 B 为什么软部分信用奖励比二元命中/未命中奖励提供更细粒度的信用

本附录为公式 1 中的*核心* BOW 奖励为何能比二元精确匹配奖励（如 BR）产生更密集的学习信号提供非正式的理由。该讨论涉及 BOW-Core；为清晰起见省略了公式 2 中的辅助 BOW-Reg 塑形项。

### B.1 设置与符号表示

设 $x_{1:t}$ 表示上下文，$x^{*}_{t+1}\in V$ 表示标准下一词元，其中 $V$ 是模型词汇表。策略采样推理轨迹

$$
\tau\sim\pi_{\theta}(\cdot\mid x_{1:t}).
$$

我们比较两种奖励类型：

#### 二元命中/未命中奖励

模型预测下一词元或词 $\hat{x}_{t+1}$ 并接收

$$
R_{\textsc{binary}}=\mathbf{1}\{\hat{x}_{t+1}=x^{*}_{t+1}\}\in\{0,1\}.
$$

#### 软部分信用奖励

仅观察推理轨迹的冻结评分器分配

$$
R_{\textsc{soft}}=P_{J_{\phi}}(x^{*}_{t+1}\mid\tau)\in[0,1].
$$

相应的信息流可以非正式地总结为：

$$
x_{1:t}\xrightarrow{\pi_{\theta}}(\tau,\hat{x}_{t+1})\xrightarrow{\mathbf{1}\{\hat{x}_{t+1}=x^{*}_{t+1}\}}R_{\textsc{binary}},
$$

相对于

$$
x_{1:t}\xrightarrow{\pi_{\theta}}\tau\xrightarrow{P_{J_{\phi}}(x^{*}_{t+1}\mid\tau)}R_{\textsc{soft}}.
$$

### B.2 软奖励保留部分信用

与二元监督不同，软奖励可以在识别出精确的标准词元之前分配正的和分级的信用。每当 $P_{J_{\phi}}(x^{*}_{t+1}\mid\tau)>0$ 时，轨迹就会获得正奖励。因此，将续词缩小到合理类别的轨迹可以获得部分信用而无需识别精确词元，前提是评分器在标准词元上保留非零质量。二元精确匹配监督在模型精确预测标准词元之前分配零奖励。

由于奖励等于 $P_{J_{\phi}}(x^{*}_{t+1}\mid\tau)$，它还保留了部分信息轨迹的排序：评分器为标准词元分配更多概率的轨迹。当两个轨迹都未命中精确词元时，二元监督无法区分它们。

### B.3 对探索的影响

软奖励在更广泛的展开集上提供非零和分级反馈，这可以减少对罕见精确匹配成功的依赖。这是关于信用分配粒度的论证，而不是软奖励在每个优化机制中都优于二元奖励的保证。

<svg id="A2.F3.p1.pic1" height="160.11" overflow="visible" version="1.1" viewBox="0 0 653.15 160.11" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,160.11) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 154.21 C 0 157.47 2.64 160.11 5.91 160.11 L 647.24 160.11 C 650.51 160.11 653.15 157.47 653.15 154.21 L 653.15 5.91 C 653.15 2.64 650.51 0 647.24 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 154.21 C 1.97 156.38 3.73 158.15 5.91 158.15 L 647.24 158.15 C 649.42 158.15 651.18 156.38 651.18 154.21 L 651.18 5.91 C 651.18 3.73 649.42 1.97 647.24 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 7.87 10.95)"><foreignObject style="--ltx-fo-width:43.88em;--ltx-fo-height:10.21em;--ltx-fo-depth:0.22em;font-size:10pt;" height="144.37" overflow="visible" transform="matrix(1 0 0 -1 0 141.29)" width="607.18"><span id="A2.F3.p1.pic1.1" style="width:43.88em;"><span id="A2.F3.p1.pic1.1.1"><span id="A2.F3.p1.pic1.1.1.1" style="--ltx-fg-color:#000000;">下一词集合可能包含代表饮料的名词，因为跑步者在补给站并可能抓一杯饮料来补充水分。<br><br>可能的下一词集合可以描述为：<br>- 水<br>- 运动饮料<br>- 果汁<br>- 电解质溶液<br><br>这些是马拉松补给站中最常见的饮料类型，旨在帮助跑步者补充水分并补充通过汗液流失的电解质。</span></span></span></foreignObject></g></g></svg>

<table><tbody><tr><td></td><td></td><td>water</td><td>sports</td><td>electro</td><td>juice</td><td>drink</td><td>energy</td></tr><tr><td rowspan="2">LLaMA3.1-8B-Instruct</td><td>排名</td><td>1</td><td>5</td><td>7</td><td>10</td><td>11</td><td>16</td></tr><tr><td>概率</td><td>0.7575</td><td>0.0228</td><td>0.0074</td><td>0.0024</td><td>0.0011</td><td>0.0007</td></tr><tr><td rowspan="2">Qwen2.5-7B-Instruct</td><td>排名</td><td>1</td><td>2</td><td>N/A</td><td>13</td><td>N/A</td><td>N/A</td></tr><tr><td>概率</td><td>0.9995</td><td>0.0004</td><td>N/A</td><td>0.0000</td><td>N/A</td><td>N/A</td></tr></tbody></table>

图 3：此示例显示了几个预期的下一词元出现在 $P_{J_{\phi}}(\cdot\mid\tau)$ 的顶部附近。给定上下文"The marathon runner felt dizzy from dehydration, so at the aid station she grabbed a bottle of"，上面显示的轨迹支持与饮料相关的续词。两个评分器都将 water 排在第一位；Qwen2.5-7B-Instruct 将几乎所有概率质量集中在它上面（0.9995），而 LLaMA3.1-8B-Instruct 保持较低的集中度（0.7575）并为其他合理候选分配了不可忽略的质量。

## 附录 C 更多实验细节

### C.1 训练数据过滤

我们过滤训练数据以移除无需对上下文进行有意义推理就可以推导出其下一词元的上下文-下一词对。具体来说，我们丢弃满足以下条件的词元：(i) 纯功能性的（例如，限定词、标点符号），(ii) 基于表面线索在句法或语义上是确定性的，或 (iii) 无需调用潜在知识或上下文抽象即可解释。该过滤策略受到选择性语言建模方法（如 RHO-1 [^20]）的启发，该方法表明专注于信息性或"推理密集型"词元的训练可以提高学习效率和模型泛化能力。我们使用 gpt-4.1-mini-2025-04-14 <sup>5</sup> 根据这些标准评估每个上下文-下一词对。图 7 显示了过滤提示词。我们只保留下一词需要非平凡推理的对。

### C.2 目标歧义评估细节

对于 SharedRef，我们在 Normal 提示词下评估英文 SharedRef 分割。该设置保留了指称歧义，同时避免了额外的简化语言约束。我们报告基准的官方基于裁判的正确性（Correctness）指标。对于 HoWN-Simple，我们在 Simple 提示词下评估英文同音异义词，该提示词要求用简单语言给出定义，而没有多义感知提示。我们报告覆盖度（Covered）和坍缩（Collapse）。覆盖度是响应覆盖的粗粒度 WordNet 义项的百分比。坍缩是仅提供一个定义而没有有用的义项感知的响应率。我们从主表中省略了完整性（Complete）、FKGL 和其他 HoWN 诊断指标，因为覆盖度测量实际的义项覆盖，而坍缩直接测量 BOW 针对的过早承诺失败模式。

### C.3 NWP 格式转换

我们使用 gpt-4.5-preview-2025-02-27 <sup>6</sup> 将每个多项选择 QA 实例联合转换为一个上下文和一组单词候选续词，其中一个为标准候选。每个候选必须自然地完成上下文，并且转换后的任务必须保留原始知识、推理过程和近似难度。然后我们使用 GPT-4.5 过滤掉无效的转换。图 9 和图 10 显示了转换和验证提示词。

### C.4 更多优化细节

我们在四个 NVIDIA H200 GPU 上使用 VeRL <sup>7</sup> [^29] 仓库进行强化学习（RL）训练。我们使用 AdamW [^22] 优化器，初始学习率为 $1\times 10^{-6}$，($\beta_{1},\beta_{2}$) = ($0.9,0.999$)，权重衰减为 $1\times 10^{-2}$。

对于代表性的 Qwen2.5-7B-Instruct 运行，在四个 NVIDIA H200 GPU 上进行一个轮次，BR 大约需要 6 个挂钟小时，BOW-Core 需要 9 个，BOW-Reg 需要 12 个，分别对应约 24、36 和 48 个 H200 GPU 小时。因此，BOW-Core 和 BOW-Reg 分别使用了 BR 的约 $1.5\times$ 和 $2.0\times$ GPU 小时。额外的成本来自对采样轨迹的冻结评分器推理；BOW-Reg 还计算宽度正则化器使用的基于上下文的参考分布。

<table><tbody><tr><th></th><td>CSQA</td><td>PIQA</td><td>SQA</td><td>TQA</td><td>ARC-c</td><td>WG</td><td>BBH</td><td>MMLU</td><td>MMLU-p</td><td>GPQA</td><td>平均</td></tr><tr><th colspan="12">Qwen2.5-7B-Instruct</th></tr><tr><th>BOW-Reg</th><td><math><semantics><mn>81.90</mn> <annotation>81.90</annotation></semantics></math></td><td><math><semantics><mn>88.68</mn> <annotation>88.68</annotation></semantics></math></td><td><math><semantics><mn>63.19</mn> <annotation>63.19</annotation></semantics></math></td><td><math><semantics><mn>66.83</mn> <annotation>66.83</annotation></semantics></math></td><td><math><semantics><mn>92.32</mn> <annotation>92.32</annotation></semantics></math></td><td><math><semantics><mn>70.96</mn> <annotation>70.96</annotation></semantics></math></td><td><math><semantics><mn>77.21</mn> <annotation>77.21</annotation></semantics></math></td><td><math><semantics><mn>76.51</mn> <annotation>76.51</annotation></semantics></math></td><td><math><semantics><mn>57.51</mn> <annotation>57.51</annotation></semantics></math></td><td><math><semantics><mn>33.26</mn> <annotation>33.26</annotation></semantics></math></td><td><math><semantics><mn>70.84</mn> <annotation>70.84</annotation></semantics></math></td></tr><tr><th>随机过滤</th><td><math><semantics><mn>0.00</mn> <annotation>0.00</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>0.84</mn></mrow> <annotation>-0.84</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>1.02</mn></mrow> <annotation>-1.02</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>1.22</mn></mrow> <annotation>-1.22</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>+</mo> <mn>0.60</mn></mrow> <annotation>+0.60</annotation></semantics></math> <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>0.24</mn></mrow> <annotation>-0.24</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>+</mo> <mn>0.21</mn></mrow> <annotation>+0.21</annotation></semantics></math> <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>0.34</mn></mrow> <annotation>-0.34</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>+</mo> <mn>0.27</mn></mrow> <annotation>+0.27</annotation></semantics></math> <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><mn>0.00</mn> <annotation>0.00</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>0.26</mn></mrow> <annotation>-0.26</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td></tr><tr><th colspan="12">LLaMA3.1-8B-Instruct</th></tr><tr><th>BOW-Reg</th><td><math><semantics><mn>77.97</mn> <annotation>77.97</annotation></semantics></math></td><td><math><semantics><mn>86.67</mn> <annotation>86.67</annotation></semantics></math></td><td><math><semantics><mn>67.28</mn> <annotation>67.28</annotation></semantics></math></td><td><math><semantics><mn>60.22</mn> <annotation>60.22</annotation></semantics></math></td><td><math><semantics><mn>89.16</mn> <annotation>89.16</annotation></semantics></math></td><td><math><semantics><mn>59.75</mn> <annotation>59.75</annotation></semantics></math></td><td><math><semantics><mn>74.56</mn> <annotation>74.56</annotation></semantics></math></td><td><math><semantics><mn>73.59</mn> <annotation>73.59</annotation></semantics></math></td><td><math><semantics><mn>52.71</mn> <annotation>52.71</annotation></semantics></math></td><td><math><semantics><mn>32.14</mn> <annotation>32.14</annotation></semantics></math></td><td><math><semantics><mn>67.41</mn> <annotation>67.41</annotation></semantics></math></td></tr><tr><th>随机过滤</th><td><math><semantics><mrow><mo>+</mo> <mn>0.41</mn></mrow> <annotation>+0.41</annotation></semantics></math> <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>0.87</mn></mrow> <annotation>-0.87</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>0.20</mn></mrow> <annotation>-0.20</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>0.86</mn></mrow> <annotation>-0.86</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>+</mo> <mn>0.35</mn></mrow> <annotation>+0.35</annotation></semantics></math> <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>+</mo> <mn>0.94</mn></mrow> <annotation>+0.94</annotation></semantics></math> <math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>3.01</mn></mrow> <annotation>-3.01</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>1.41</mn></mrow> <annotation>-1.41</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>3.68</mn></mrow> <annotation>-3.68</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>2.45</mn></mrow> <annotation>-2.45</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td><td><math><semantics><mrow><mo>−</mo> <mn>1.08</mn></mrow> <annotation>-1.08</annotation></semantics></math> <math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math></td></tr></tbody></table>

表 6：推理中心化训练数据过滤的效果。BOW-Reg 行报告绝对分数；随机过滤行报告相对于 BOW-Reg 的变化。

### C.5 更多基线细节

为了公平比较，所有可训练基线都使用与 BOW 相同的过滤监督位置。

#### ToW

对于 ToW 标注，我们使用 gpt-4o-2024-11-20。<sup>8</sup> 遵循 [^37]，我们提供上下文、三个上下文示例和标准下一词，然后要求模型生成约 20 个词的思考。我们标注用于 RL 的相同监督位置，而不是应用原始的三阶段生成、过滤和缩短流程。与先前工作一样，模型可以声明下一词无法从上下文中预测。

#### BR

BR 被设计为尽可能与 BOW 匹配，同时保持答案中心化。策略被提示推理最可能的下一词，然后输出一个用 \\boxed{} 包裹的单个预测下一词；确切的提示词如图 5 所示。如果框中词的首个词元与标准下一词的首个词元匹配，则奖励为 1，否则为 0。

#### IGR

由于原始 RLP 实现未公开，我们实现了一个简化的信息增益基线。我们使用初始策略模型作为冻结参考评分器，并将奖励计算为分配给具有推理的标准下一词元的对数证据与没有推理的相应基线对数证据之间的差。

#### 内在 NWP 评估细节

BR 直接发出框中下一词而不是候选评分分布。为了在内在 NWP 评估中进行公平比较，我们移除框中答案并从前面的推理前缀对基准候选续词进行评分。

## 附录 D 人工评估细节和代表性示例

本附录描述了 150 个人工评估上下文的精选和标注，然后是三个从更广泛的合理下一词空间过早坍缩到单个偏好续词的代表性示例。

### D.1 上下文精选

我们精选了 150 个上下文，其中几个直接的下一词在表面上是合理的，但上下文推理缩小了续词空间。GPT-4.5 选择具有两个属性的上下文：(i) 从局部统计、语法或常识线索来看，几个续词是合理的，(ii) 更广泛的上下文推理将空间缩小到一个或几个特别合理的候选。所选的下一词包括名词、动词和形容词。

### D.2 标注协议

我们比较四个基于 Qwen 的模型：原始指令模型、BR、BOW-Core 和 BOW-Reg。对于每个精选的上下文，我们从每个模型采样一个下一词推理轨迹。标注者会看到原始上下文以及四个匿名化和随机排序的轨迹。每组轨迹沿两个维度评估：

1. 全面的下一词推理。哪个轨迹以自包含、中立和全面的方式最好地推理合理的下一词空间，使用上下文表达或暗示的线索而不过早坍缩到狭窄的答案？
2. 人类预期的下一词描述。哪个轨迹的下一词描述最符合标注者自己的预期续词？

当没有明显的赢家时允许平局，因此报告的偏好率总和不为 100。

### D.3 解释标注维度

第一个维度直接测量 BOW 针对的轨迹形式。第二个是诊断性的：它测量轨迹是否最直接地陈述标注者预期的续词。通过早期承诺，轨迹可能在第二个维度上得分高，而另一个轨迹可能通过保留更广泛的候选集而在全面性上得分更高。

### D.4 代表性示例

表 7、8 和 9 展示了定量结果背后的定性差异。在这些表格中，原始上下文仅为读者展示并与轨迹并列显示。策略在生成每个自包含轨迹时以该上下文为条件，因此轨迹可能会重述其中的部分内容；核心评分过程仅接收轨迹。

#### 普通歧义上下文

对于上下文"The thunderstorm was getting closer, so I rolled up the …"（暴风雨越来越近，所以我卷起了……），Vanilla 和 BR 快速提交到 window（窗户）。BOW-Core 命名了一个范围稍宽但仍然明确的集合，而 BOW-Reg 保持较少承诺，描述了更广泛的与天气和卷起相关的可能性。其更广泛的措辞也有助于解释其在预期下一词描述上的较低偏好。

#### 医学示例

在表 8 中，BR 和 BOW-Core 快速转向 antibiotics（抗生素）或 antibiotic（抗生素）。BOW-Reg 停留在更广泛的治疗相关层面，而不是立即承诺一个续词。

#### 金融示例

在表 9 中，BR 和 BOW-Core 承诺 transfers（转移）。BOW-Reg 讨论围绕控制转移的更广泛概念，而不是将该续词视为唯一授权的。

在这三个示例中，BOW-Core 更愿意直接陈述一个可能的续词，而 BOW-Reg 更强烈地抵制早期承诺。

## 附录 E 训练数据过滤的效果

表 6 比较了推理中心化过滤器与保留相同数量监督位置的随机过滤。随机过滤在 Qwen2.5-7B-Instruct 上降低了 0.26 分的平均性能，在 LLaMA3.1-8B-Instruct 上降低了 1.08 分。过滤器并非 BOW 收益的主要来源；它将更新集中在需要下一词推理的上下文上。

## 附录 F AI 助手的使用

我们使用 AI 助手根据作者提供的研究思路、实验设计、分析和结果，在整个稿件中润色语言和呈现方式。AI 助手未用于提出研究问题或生成图表；作者审查并对所有内容负责。

作为实验流程的一部分，我们使用 gpt-4.1-mini-2025-04-14 进行训练数据过滤，使用 gpt-4.5-preview-2025-02-27 进行评估数据转换和人工评估上下文策展，使用 gpt-4o-2024-11-20 进行 ToW 标注。我们还在 SharedRef 和 HoWN-Simple 中使用了基于 LLM 的判断，如上所述。

<svg id="A6.F4.pic1" height="468.85" overflow="visible" version="1.1" viewBox="0 0 653.15 468.85" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,468.85) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 462.95 C 0 466.21 2.64 468.85 5.91 468.85 L 647.24 468.85 C 650.51 468.85 653.15 466.21 653.15 462.95 L 653.15 5.91 C 653.15 2.64 650.51 0 647.24 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 444.74 L 651.18 444.74 L 651.18 5.91 C 651.18 3.73 649.42 1.97 647.24 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 453.34)"><foreignObject style="--ltx-fo-width:45.78em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="633.47"><span id="A6.F4.pic1.1" style="width:45.78em;"><span id="A6.F4.pic1.1.1"><span id="A6.F4.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">Policy rollout prompt</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 13.3)"><foreignObject style="--ltx-fo-width:43.6em;--ltx-fo-height:30.61em;--ltx-fo-depth:0.25em;font-size:10pt;" height="427.03" overflow="visible" transform="matrix(1 0 0 -1 0 423.57)" width="603.3"><span id="A6.F4.pic1.2" style="width:43.6em;"><span id="A6.F4.pic1.2.1"><span id="A6.F4.pic1.2.1.1" style="--ltx-fg-color:#000000;">The next word prediction problem of language modeling generally involves first searching for a comprehensive but small enough set of possible next words, and then estimating each possible word's probability within this set. Given a specific context, your job is to output a reasoning process that generally follows this illustration.<br><br>Here is one important rule you MUST follow. Since different candidate sets are different in size, instead of enumerating all possible words, you must be smart and innovative enough to describe the word set in concise and unbiased natural language, without missing any possibilities. This is particularly important when the smallest candidate set you can find is still not small or concrete enough. For example, given the context ''I [next-word]'', the best you can do is to tell me that the next word set will likely contain verbs, and those verbs should be actions performed by humans rather than other verbs. You should not give a concrete list of words since it is impossible to enumerate all the verbs humans can perform.<br><br>However, in other contexts where information is rich, you should perform more in-depth reasoning. For example, given the context ''I like fruit, so as lunch I had two [next-word]'', you should reason that the next word set will likely contain nouns of fruit given the logical clue that ''I like fruit'' and the quantitative adjective ''two'' in the context. Furthermore, you should reason that this set is more likely to contain larger fruits to fill me up for lunch instead of small fruit. In other scenarios, such as ''1+1=[next-word]'', where the next word set can be small enough to be listed out, you should actually list out all possible words in the set you find.<br><br>Now, given the below context, please reason on possible next words following all the rules described above. Make your output self-contained without needing to reference the given context.<br>Context:<br>{context}</span></span></span></foreignObject></g></g></svg>

Figure 4: 策略推演提示词（Policy rollout prompt）。

<svg id="A6.F5.pic1" height="385.83" overflow="visible" version="1.1" viewBox="0 0 653.15 385.83" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,385.83) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 379.92 C 0 383.19 2.64 385.83 5.91 385.83 L 647.24 385.83 C 650.51 385.83 653.15 383.19 653.15 379.92 L 653.15 5.91 C 653.15 2.64 650.51 0 647.24 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 361.72 L 651.18 361.72 L 651.18 5.91 C 651.18 3.73 649.42 1.97 647.24 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 370.32)"><foreignObject style="--ltx-fo-width:45.78em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="633.47"><span id="A6.F5.pic1.1" style="width:45.78em;"><span id="A6.F5.pic1.1.1"><span id="A6.F5.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">Binary-reward rollout prompt</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 13.3)"><foreignObject style="--ltx-fo-width:43.6em;--ltx-fo-height:24.61em;--ltx-fo-depth:0.25em;font-size:10pt;" height="344.01" overflow="visible" transform="matrix(1 0 0 -1 0 340.55)" width="603.3"><span id="A6.F5.pic1.2" style="width:43.6em;"><span id="A6.F5.pic1.2.1"><span id="A6.F5.pic1.2.1.1" style="--ltx-fg-color:#000000;">The next word prediction problem of language modeling generally involves first searching for a comprehensive but small enough set of possible next words, and then estimating each possible word's probability within this set to pick the most likely next word. Given a specific context, your job is to output a reasoning process that generally follows this illustration to predict the most likely next word.<br><br>Here is one important rule you MUST follow. Since different candidate sets are different in size, instead of enumerating all possible words, you must be smart and innovative enough to describe the word set in concise and unbiased natural language, without missing any possibilities. This is particularly important when the smallest candidate set you can find is still not small or concrete enough. For example, given the context "I like fruit, so as lunch I had two [next-word]", you should reason that the next word set will likely contain nouns of fruit given the logical clue that "I like fruit" and the quantitative adjective "two" in the context. Furthermore, you should reason that this set is more likely to contain larger fruits to fill me up for lunch instead of small fruit. Then you should choose the most likely next word based on the set description.<br><br>Now, given the below context, please follow the rule described above to first reason and then wrap your predicted most likely next word within \boxed{}. Make your output self-contained without needing to reference the given context.<br>Context:<br>{context}</span></span></span></foreignObject></g></g></svg>

Figure 5: 二元奖励推演提示词（Binary-reward rollout prompt）。

<svg id="A6.F6.pic1" height="116.55" overflow="visible" version="1.1" viewBox="0 0 653.15 116.55" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,116.55) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 110.64 C 0 113.9 2.64 116.55 5.91 116.55 L 647.24 116.55 C 650.51 116.55 653.15 113.9 653.15 110.64 L 653.15 5.91 C 653.15 2.64 650.51 0 647.24 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 92.59 L 651.18 92.59 L 651.18 5.91 C 651.18 3.73 649.42 1.97 647.24 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 101.19)"><foreignObject style="--ltx-fo-width:45.78em;--ltx-fo-height:0.68em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.15" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="633.47"><span id="A6.F6.pic1.1" style="width:45.78em;"><span id="A6.F6.pic1.1.1"><span id="A6.F6.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">Frozen-scorer prompt</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 9.84)"><foreignObject style="--ltx-fo-width:43.6em;--ltx-fo-height:5.41em;--ltx-fo-depth:0em;font-size:10pt;" height="74.87" overflow="visible" transform="matrix(1 0 0 -1 0 74.87)" width="603.3"><span id="A6.F6.pic1.2" style="width:43.6em;"><span id="A6.F6.pic1.2.1"><span id="A6.F6.pic1.2.1.1" style="--ltx-fg-color:#000000;">Task Instruction: Given a thought for the next word of a certain context, you need to predict this next word.<br><br>Now please give me your prediction of the next word based on the following thought:<br><br>{thought}<br><br>Next Word:</span></span></span></foreignObject></g></g></svg>

Figure 6: 冻结评分器提示词（Frozen-scorer prompt）。

<svg id="A6.F7.pic1" height="717.53" overflow="visible" version="1.1" viewBox="0 0 653.15 717.53" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,717.53) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 711.63 C 0 714.89 2.64 717.53 5.91 717.53 L 647.24 717.53 C 650.51 717.53 653.15 714.89 653.15 711.63 L 653.15 5.91 C 653.15 2.64 650.51 0 647.24 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 693.42 L 651.18 693.42 L 651.18 5.91 C 651.18 3.73 649.42 1.97 647.24 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 702.02)"><foreignObject style="--ltx-fo-width:45.78em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="633.47"><span id="A6.F7.pic1.1" style="width:45.78em;"><span id="A6.F7.pic1.1.1"><span id="A6.F7.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">Training-data filtering prompt</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 12.92)"><foreignObject style="--ltx-fo-width:43.6em;--ltx-fo-height:48.61em;--ltx-fo-depth:0.22em;font-size:10pt;" height="675.71" overflow="visible" transform="matrix(1 0 0 -1 0 672.64)" width="603.3"><span id="A6.F7.pic1.2" style="width:43.6em;"><span id="A6.F7.pic1.2.1"><span id="A6.F7.pic1.2.1.1" style="--ltx-fg-color:#000000;">Given a context and its completion, you need to decide if the context's immediate next word, which is the first word in the completion, requires non-trivial reasoning to derive. Below are two examples:<br><br>&lt;Context&gt;<br>During her last visit, my mom gave me a pair of socks and a swimsuit.......(words omitted here). This winter, to stay warm, I put on a pair of<br>&lt;/Context&gt;<br>&lt;Completion&gt;<br>socks that my mom gave me last time.<br>&lt;/Completion&gt;<br>In this example, the immediate next word to the context is "socks", and it requires non-trivial reasoning to derive. It is common sense to know that when people feel cold, they will put on warm clothes to keep warm. Some possible next words to the context could be "jeans", "socks", or "gloves", etc. However, from the context, we know that mom gave me a pair of socks last time, so it is more likely for me to put on a pair of socks instead of gloves or jeans to keep warm, since it is known that I have this pair of socks.<br><br>&lt;Context&gt;<br>During her last visit, my mom gave me a pair<br>&lt;/Context&gt;<br>&lt;Completion&gt;<br>of socks and a swimsuit.<br>&lt;/Completion&gt;<br>In this example, the immediate next word to the context is "of", and it does not require reasoning to derive. Given "a pair", English grammar already tells us the next word is highly likely to be "of" to complete the phrase "a pair of".<br><br>The two examples above are simplified examples to illustrate your goal; the context you are about to see is longer and more complex. Now, I am providing you with a context and its completion. Please decide if the immediate next word to the context, which is the first word in the completion, requires non-trivial or complex reasoning to derive:<br>&lt;Context&gt;<br>{context}<br>&lt;/Context&gt;<br>&lt;Completion&gt;<br>{completion}<br>&lt;/Completion&gt;<br><br>Note that you must respond in the format of a JSON object with two keys. The first key is named "requires_reasoning" with Boolean type to decide if reasoning is required. True means required, and false means not required. The second key is called "explanation" with String type, and it should record your explanation of why or why not non-trivial reasoning is needed.</span></span></span></foreignObject></g></g></svg>

Figure 7: 训练数据过滤提示词（Training-data filtering prompt）。

<svg id="A6.F8.pic1" height="105.09" overflow="visible" version="1.1" viewBox="0 0 653.15 105.09" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,105.09) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 99.19 C 0 102.45 2.64 105.09 5.91 105.09 L 647.24 105.09 C 650.51 105.09 653.15 102.45 653.15 99.19 L 653.15 5.91 C 653.15 2.64 650.51 0 647.24 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 80.98 L 651.18 80.98 L 651.18 5.91 C 651.18 3.73 649.42 1.97 647.24 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 89.58)"><foreignObject style="--ltx-fo-width:45.78em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="633.47"><span id="A6.F8.pic1.1" style="width:45.78em;"><span id="A6.F8.pic1.1.1"><span id="A6.F8.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">MCQA inference prompt</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 12.92)"><foreignObject style="--ltx-fo-width:43.6em;--ltx-fo-height:4.35em;--ltx-fo-depth:0.22em;font-size:10pt;" height="63.27" overflow="visible" transform="matrix(1 0 0 -1 0 60.19)" width="603.3"><span id="A6.F8.pic1.2" style="width:43.6em;"><span id="A6.F8.pic1.2.1"><span id="A6.F8.pic1.2.1.1" style="--ltx-fg-color:#000000;">Question: {question}<br>Options: {options}<br><br>You should ONLY choose the letters from the options and answer in the format of 'So the answer is X', where X is the option letters A, B, C, etc. Please think step by step.</span></span></span></foreignObject></g></g></svg>

Figure 8: 多选题推理提示词（MCQA inference prompt）。

<svg id="A6.F9.pic1" height="534.89" overflow="visible" version="1.1" viewBox="0 0 653.15 534.89" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,534.89) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 528.98 C 0 532.24 2.64 534.89 5.91 534.89 L 647.24 534.89 C 650.51 534.89 653.15 532.24 653.15 528.98 L 653.15 5.91 C 653.15 2.64 650.51 0 647.24 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 510.77 L 651.18 510.77 L 651.18 5.91 C 651.18 3.73 649.42 1.97 647.24 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 519.37)"><foreignObject style="--ltx-fo-width:45.78em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="633.47"><span id="A6.F9.pic1.1" style="width:45.78em;"><span id="A6.F9.pic1.1.1"><span id="A6.F9.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">Evaluation transformation prompt</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 12.92)"><foreignObject style="--ltx-fo-width:43.6em;--ltx-fo-height:35.41em;--ltx-fo-depth:0.22em;font-size:10pt;" height="493.06" overflow="visible" transform="matrix(1 0 0 -1 0 489.99)" width="603.3"><span id="A6.F9.pic1.2" style="width:43.6em;"><span id="A6.F9.pic1.2.1"><span id="A6.F9.pic1.2.1.1" style="--ltx-fg-color:#000000;"># Task: Given a question, its candidate answers, and the correct answer, your task is to transform them into a final word prediction problem.<br><br># Transformation rules:<br>1. The transformation output should contain a transformed context, a set of candidate final words (must be WORD instead of phrase), and the gold final word, which is much more likely to conclude the transformed context than other candidate final words.<br>2. Concatenating each candidate final word to the transformed context must be able to form a COMPLETE sentence. This complete sentence must be NATURAL and FLUENT.<br>3. The transformed final word prediction problem must maintain the SAME CONTEXT from the original question, so that it can evaluate the SAME or roughly the same KNOWLEDGE and REASONING process from the original question at the SAME DIFFICULTY level.<br></span></span><span id="A6.F9.pic1.2.2"><span id="A6.F9.pic1.2.2.1" style="--ltx-fg-color:#000000;"># Output format requirements:<br>You must output in JSON format with three keys. The first key is named ''transformed_context'' with the data type of string to store the transformed context. The second key is named ''final_word_candidates'' with the data type of a list of strings to store the transformed candidate final words. The third key is named '' gold_final_word_index'' with the data type of integer to store the gold final word index in the ''final_word_candidates'' list.<br><br>Now, you are given the following question, its candidate answers, and the gold answer. Please follow the above transformation rules, example transformations, and output format requirements to perform the transformation.<br><br>&lt;Original Question&gt;<br>{question}<br>&lt;/Original Question&gt;<br>&lt;Original Candidate Options&gt;<br>{options}<br>&lt;/Original Candidate Options&gt;<br>&lt;Original Ground Truth&gt;<br>{ground_truth}<br>&lt;/Original Ground Truth&gt;</span></span></span></foreignObject></g></g></svg>

Figure 9: 评估转换提示词（Evaluation transformation prompt）。

<svg id="A6.F10.pic1" height="499.75" overflow="visible" version="1.1" viewBox="0 0 653.15 499.75" width="653.15"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,499.75) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 5.91 L 0 493.85 C 0 497.11 2.64 499.75 5.91 499.75 L 647.24 499.75 C 650.51 499.75 653.15 497.11 653.15 493.85 L 653.15 5.91 C 653.15 2.64 650.51 0 647.24 0 L 5.91 0 C 2.64 0 0 2.64 0 5.91 Z"></path></g><g style="--ltx-fill-color:#F2F2F2;" fill="#F2F2F2" fill-opacity="1.0"><path style="stroke:none" d="M 1.97 5.91 L 1.97 475.64 L 651.18 475.64 L 651.18 5.91 C 651.18 3.73 649.42 1.97 647.24 1.97 L 5.91 1.97 C 3.73 1.97 1.97 3.73 1.97 5.91 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 484.24)"><foreignObject style="--ltx-fo-width:45.78em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="633.47"><span id="A6.F10.pic1.1" style="width:45.78em;"><span id="A6.F10.pic1.1.1"><span id="A6.F10.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">Transformation validation prompt</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 9.84 11)"><foreignObject style="--ltx-fo-width:43.6em;--ltx-fo-height:33.01em;--ltx-fo-depth:0.08em;font-size:10pt;" height="457.93" overflow="visible" transform="matrix(1 0 0 -1 0 456.78)" width="603.3"><span id="A6.F10.pic1.2" style="width:43.6em;"><span id="A6.F10.pic1.2.1"><span id="A6.F10.pic1.2.1.1" style="--ltx-fg-color:#000000;"># Task: Last word prediction is the task of predicting the last word of a given context. Given an instance of last word prediction, there is a context, a set of candidate last words for the context, and the gold last word. Your task is to verify the quality of this instance based on the following verification dimensions:<br><br># Verification rules:<br>1. You need to ensure that the gold last word is more plausible than other candidates without any ambiguity.<br>2. All the candidate's last words must be able to be directly concatenated to the context to form a semantically complete sentence.<br>3. The semantically complete sentence from #2 must be semantically fluent and as natural as possible, just like how we humans would talk in real life. Minor grammatical errors are acceptable.<br></span></span><span id="A6.F10.pic1.2.2"><span id="A6.F10.pic1.2.2.1" style="--ltx-fg-color:#000000;"># Output format rules:<br>You must output in JSON format with two keys. The first key is named ''is_valid'' with the data type of boolean to store whether the given instance is valid based on the verification rules. The second key is called ''rationale'' with the data type of string to store the rationale of why or why not the instance is valid.<br><br>Now, given a last word prediction instance and the above verification rules, the instance is not valid if a single rule is violated. Please verify this instance:<br><br>&lt;Context&gt;<br>{context}<br>&lt;/Context&gt;<br>&lt;Candidate last words&gt;<br>{candidate_last_words}<br>&lt;/Candidate last words&gt;<br>&lt;Gold last word&gt;<br>{gold_last_word}<br>&lt;/Gold last word&gt;</span></span></span></foreignObject></g></g></svg>

Figure 10: 转换验证提示词（Transformation validation prompt）。
| 上下文 | 雷暴越来越近，所以我卷起了 |
| --- | --- |
| Vanilla | 给定上下文"雷暴越来越近，所以我卷起了"，下一个词集合可能包含指代窗户部分或窗帘的名词，因为卷起的动作表明是可以被卷起的东西。在这个上下文中最可能的名词是"窗户"和"窗帘"，因为这些是人们在雷暴来临时最常卷起的物品。      因此，可能的下一词的简洁且中立的集合可以描述为"窗户"或"窗帘"。 |
| BR | 推理：为了预测最可能的下一个词，我们需要考虑提供的上下文："雷暴越来越近，所以我卷起了"。鉴于雷暴正在接近，卷起某物的动作很可能是对这一天气事件的响应。在这种上下文中最可能被卷起的物体是窗户或门，因为这些是人们为保护自己免受风暴影响而采取的常见行动。      因此，最可能的下一个词集合是："窗户"或"门"。      \\boxed{窗户} |
| BOW-Core | 给定上下文"雷暴越来越近，所以我卷起了 \[下一词\]"，句子中的下一个词可能是"窗户"、"车窗"、"遮阳帘"、"窗帘"或"毯子"等。在这个上下文中最常见且合乎逻辑的下一个词应该是"窗户"或"车窗"，因为它以在雷暴上下文中有意义的方式延续了短语"卷起了"。短语"卷起了窗户"是一个常用表达，用于描述某人通过卷起来关闭车窗。其他可能性如"遮阳帘"或"窗帘"在某些上下文中也是合理的，比如卷起窗户遮阳帘或窗帘，但"窗户"是最直接且最常用的选项。      用简洁且中立的自然语言来说，"雷暴越来越近，所以我卷起了 \[下一词\]"的可能下一词可以是"窗户"、"车窗"、"遮阳帘"、"窗帘"，或可以被卷起的类似物品，如毯子或窗帘。然而，"窗户"是在这个上下文中最可能且最常用的下一个词。 |
| BOW-Reg | 给定上下文"雷暴越来越近，所以我卷起了"，下一个词集合可以通过以下方式推理：   1\. \*\*句子的延续\*\*：句子正在描述与雷暴相关的行动，因此下一个词很可能延续叙述或提供关于情况的更多细节。   2\. \*\*上下文线索\*\*：短语"雷暴越来越近，所以我卷起了"表明说话者正在采取某种行动以响应接近的雷暴。词语"卷起了"是不完整的，可能指代可以被卷起的东西，如窗户、窗帘或帐篷。   3\. \*\*主题相关性\*\*：由于上下文提到了雷暴，下一个词很可能与天气相关的行动或物体有关，或者它们可能提供关于环境或说话者行动的更多细节。      基于这些观察，下一个词集合可能包含：   \- 与天气或户外活动相关的名词或名词短语（例如，窗户、窗帘、帐篷、车窗）   \- 与卷起动作相关的名词或名词短语（例如，窗户、窗帘、帐篷）   \- 与环境或说话者所处环境相关的名词或名词短语（例如，汽车、门、侧面）   \- 延续叙述或提供关于雷暴或说话者行动的更多细节的短语或句子      因此，对下一个词集合的简洁且中立的描述可以是："下一个词集合可能包含与天气、户外活动、卷起动作、环境或说话者所处环境相关的名词或名词短语，或延续叙述或提供关于雷暴或说话者行动的更多细节的短语。" |

Table 7: 使用 Qwen2.5-7B-Instruct 作为主干模型，从第 5.3 节精选的 150 个上下文中选取的代表性示例。

| 上下文 | 在急诊科出现发热、低血压和疑似败血症；血培养后，启动广谱 |
| --- | --- |
| Vanilla | 给定上下文"在急诊科出现发热、低血压和疑似败血症；血培养后，启动广谱"，下一个词集合可能包含描述抗生素或抗微生物药物的名词或形容词，因为这些通常在此类临床场景中用于治疗疑似感染，特别是在败血症病例中。      推理如下：   1\. 上下文提到"发热、低血压和疑似败血症"，这表明需要紧急医疗干预的严重感染。      2\. "血培养后"表明医疗提供者正在等待培养结果后再进行治疗。      3\. "启动广谱"表明下一个词应该描述一种覆盖广泛潜在病原体的抗生素或抗微生物药物。      因此，下一个词集合可能包括诸如"抗生素"、"抗微生物药物"等术语，或广谱抗生素的具体名称，如"环丙沙星"、"美罗培南"、"万古霉素"等。然而，由于列出所有可能的广谱抗生素是不切实际的，我们可以将该集合简洁地描述为"广谱抗生素或抗微生物药物"。 |
| BR | 推理：给定上下文"在急诊科出现发热、低血压和疑似败血症；血培养后，启动广谱"，最可能的下一个词是"抗生素"。这是因为在医疗环境中，当患者出现发热、低血压和疑似败血症时，标准流程是在获得血培养后立即开始广谱抗生素治疗。短语"广谱"表明下一个词应该是一个可以在医疗上下文中用于治疗广泛细菌感染的名词，而"抗生素"是在这种场景中最合适且最常用的术语。      \\boxed{抗生素} |
| BOW-Core | 给定上下文"在急诊科出现发热、低血压和疑似败血症；血培养后，启动广谱 \[下一词\]"，下一个词集合可能是描述一种抗生素或治疗类型的名词。短语"广谱"表明下一个词应该是一个指代能够治疗广泛细菌感染的药物的名词，这在疑似败血症病例中很常见。      在这个上下文中最合适且最常用的下一个词应该是"抗生素"。这个名词符合句子的逻辑流程，因为它是在获得血培养后管理疑似败血症患者的典型下一步。      虽然"抗生素"是最直接且常见的选择，但可能的下一词集合也可以包括在这个上下文中相关的其他医学术语，如"治疗"、"抗微生物药物"或"治疗"。然而，这些不够具体，在急诊科启动广谱方法的直接上下文中不太常用。      因此，对于这个上下文最合理且简洁的下一词集合是"抗生素"，因为它是医疗实践中在疑似败血症病例中启动广谱治疗时最直接且最常用的术语。 |
| BOW-Reg | 给定上下文"在急诊科出现发热、低血压和疑似败血症；血培养后，启动广谱"，下一个词集合可以通过以下方式推理：   1\. \*\*医疗上下文\*\*：上下文明确处于医疗环境中，特别是在急诊科（ED）处理一个有发热、低血压和疑似败血症的患者。这为下一个词设定了与医疗治疗或程序相关的基调。      2\. \*\*血培养后的行动\*\*：短语"血培养后"表明下一个词应该描述在完成血培养后遵循的行动或治疗。这可能包括开始特定类型的治疗、要求进一步检查或记录患者的状况。      3\. \*\*广谱治疗\*\*：短语"启动广谱"表明下一个词可能描述一种广谱性质的药物或治疗类型，意味着它对广泛的病原体有效。      基于这些要点，下一个词集合可能包含：   \- \*\*医疗治疗或药物\*\*：如抗生素、抗病毒药物或其他广谱药物。      \- \*\*程序或行动\*\*：如开始静脉注射、要求额外检查或记录患者的状况。      \- \*\*医学术语\*\*：如特定疾病、治疗或药物的名称。      因此，对下一个词集合的简洁且中立的描述可以是："下一个词集合可能包含医疗治疗或药物、完成血培养后遵循的程序或行动，以及与患者状况或正在启动的治疗相关的医学术语。" |

Table 8: 使用 Qwen2.5-7B-Instruct 作为主干模型的代表性医学示例。

| 上下文 | 根据 IFRS 15，收入在控制权 |
| --- | --- |
| Vanilla | 给定上下文"根据 IFRS 15，收入在控制权"，下一个词集合可能包含完成短语"当控制权 \[下一词\]"的名词或形容词。最可能的下一个词将与风险和报酬的转移相关，这是确定根据 IFRS 15 何时确认收入的关键要素。      因此，下一个词集合可以描述为包含诸如"转移"、"被转移"、"已经转移"、"已转移"或"将转移"等术语。这些术语捕捉了控制权转移的概念，这是 IFRS 15 下收入确认标准的核心。      总而言之，下一个词集合最好描述为："表示控制权转移的术语，如'转移'、'被转移'、'已经转移'、'已转移'或'将转移'。" |
| BR | 推理：给定上下文"根据 IFRS 15，收入在控制权"，最可能的下一个词是"转移"。这是因为 IFRS 15，即与客户合同收入的国际财务报告准则，规定当承诺商品或服务的控制权转移给客户时应确认收入。词语"转移"直接对应了 IFRS 15 下收入确认上下文中的控制权转移概念。      \\boxed{转移} |
| BOW-Core | 给定上下文"根据 IFRS 15，收入在控制权 \[下一词\]"，句子中的下一个词可能是完成短语"当控制权 \[下一词\]"的名词。在会计和财务报告准则的上下文中，最符合逻辑且常见的完成方式应该是"转移"至"客户"。它在语法和语义上都适合，因为它用于根据 IFRS 15 何时确认收入的上下文中。      下一个词的候选集合足够小且具体，可以列举出来，而在这个上下文中最合适且最常用的词是"转移"。因此，句子中的下一个词最可能是"转移"。      输出：转移 |
| BOW-Reg | 给定上下文"根据 IFRS 15，收入在控制权"，下一个词集合可能包含名词、动词或短语，这些在逻辑上跟随关于 IFRS 15 下收入确认的讨论。短语"根据 IFRS 15，收入在控制权"表明后续词将提供关于确认收入的标准的更多细节，或者可能引入该准则的新方面。      进一步推理，IFRS 15（国际财务报告准则 15）专门关于收入确认。因此，下一个词集合可能包括：   1\. \*\*与收入确认标准相关的名词或短语\*\*：如"转移"（表示控制权的转移）、"给客户"（指定收入的接受者）或"给客户"（进一步明确转移的时点）。      2\. \*\*延续解释的动词或短语\*\*：如"被转移"（完成关于收入确认的句子）、"给客户"（进一步详述过程）或"被确定"（引入准则的新方面）。      3\. \*\*引入准则新方面的短语\*\*：如"商品或服务的"（进一步指定被确认为收入的内容）或"被转移"（继续解释标准）。      因此，对下一个词集合的简洁且中立的描述可以是：   "下一个词集合可能包含与 IFRS 15 下确认收入的标准相关的名词、动词或短语，特别关注控制权的转移、收入的接受者和收入确认的过程。" |

Table 9: 使用 Qwen2.5-7B-Instruct 作为主干模型的代表性金融示例。

[^1]: Y. Bisk, R. Zellers, R. Le bras, J. Gao, and Y. Choi PIQA: reasoning about physical commonsense in natural language. Proceedings of the AAAI Conference on Artificial Intelligence 34 (05), pp. 7432–7439. External Links: [Link](https://ojs.aaai.org/index.php/AAAI/article/view/6239), [Document](https://dx.doi.org/10.1609/aaai.v34i05.6239) Cited by: §4.4.

[^2]: T. Brown, B. Mann, N. Ryder, M. Subbiah, J. D. Kaplan, P. Dhariwal, A. Neelakantan, P. Shyam, G. Sastry, A. Askell, S. Agarwal, A. Herbert-Voss, G. Krueger, T. Henighan, R. Child, A. Ramesh, D. Ziegler, J. Wu, C. Winter, C. Hesse, M. Chen, E. Sigler, M. Litwin, S. Gray, B. Chess, J. Clark, C. Berner, S. McCandlish, A. Radford, I. Sutskever, and D. Amodei Language models are few-shot learners. In Advances in Neural Information Processing Systems, H. Larochelle, M. Ranzato, R. Hadsell, M.F. Balcan, and H. Lin (Eds.), Vol. 33, pp. 1877–1901. External Links: [Link](https://proceedings.neurips.cc/paper_files/paper/2020/file/1457c0d6bfcb4967418bfb8ac142f64a-Paper.pdf) Cited by: §1.

[^3]: N. Carlini, D. Ippolito, M. Jagielski, K. Lee, F. Tramer, and C. Zhang Quantifying memorization across neural language models. In The Eleventh International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=TatRHT_1cK) Cited by: §1.

[^4]: P. Clark, I. Cowhey, O. Etzioni, T. Khot, A. Sabharwal, C. Schoenick, and O. Tafjord Think you have solved question answering? try arc, the ai2 reasoning challenge. ArXiv abs/1803.05457. External Links: [Link](https://api.semanticscholar.org/CorpusID:3922816) Cited by: §4.4.

[^5]: M. Del and M. Fishel True detective: a deep abductive reasoning benchmark undoable for GPT-3 and challenging for GPT-4. In Proceedings of the 12th Joint Conference on Lexical and Computational Semantics (\*SEM 2023), A. Palmer and J. Camacho-collados (Eds.), Toronto, Canada, pp. 314–322. External Links: [Link](https://aclanthology.org/2023.starsem-1.28/), [Document](https://dx.doi.org/10.18653/v1/2023.starsem-1.28) Cited by: §4.1.

[^6]: J. Devlin, M. Chang, K. Lee, and K. Toutanova BERT: pre-training of deep bidirectional transformers for language understanding. In Proceedings of the 2019 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, Volume 1 (Long and Short Papers), J. Burstein, C. Doran, and T. Solorio (Eds.), Minneapolis, Minnesota, pp. 4171–4186. External Links: [Link](https://aclanthology.org/N19-1423/), [Document](https://dx.doi.org/10.18653/v1/N19-1423) Cited by: §1.

[^7]: Q. Dong, L. Dong, Y. Tang, T. Ye, Y. Sun, Z. Sui, and F. Wei Reinforcement pre-training. ArXiv abs/2506.08007. External Links: [Link](https://api.semanticscholar.org/CorpusID:279251408) Cited by: §1, §2, §4.3.

[^8]: A. Dubey, A. Jauhri, A. Pandey, et al. The llama 3 herd of models. External Links: [Link](https://api.semanticscholar.org/CorpusID:271571434) Cited by: §4.2.

[^9]: L. Ellinger, M. Anschütz, and G. Groh Simplifications are absolutists: how simplified language reduces word sense awareness in LLM-generated definitions. In Proceedings of the 15th International Conference on Recent Advances in Natural Language Processing - Natural Language Processing in the Generative AI Era, G. Angelova, M. Kunilovskaya, M. Escribe, and R. Mitkov (Eds.), Varna, Bulgaria, pp. 342–351. External Links: [Link](https://aclanthology.org/2025.ranlp-1.42/) Cited by: §1, §4.4.

[^10]: L. Ellinger and G. Groh It depends: resolving referential ambiguity in minimal contexts with commonsense knowledge. In Proceedings of the 2nd Workshop on Uncertainty-Aware NLP (UncertaiNLP 2025), B. Eikema, R. Vázquez, J. Berant, M. de Marneffe, B. Plank, A. Shelmanov, S. Swayamdipta, J. Tiedemann, C. Zerva, and W. Aziz (Eds.), Suzhou, China, pp. 229–246. External Links: [Link](https://aclanthology.org/2025.uncertainlp-main.20/), [Document](https://dx.doi.org/10.18653/v1/2025.uncertainlp-main.20), ISBN 979-8-89176-349-4 Cited by: §1, §4.4.

[^11]: M. Geva, D. Khashabi, E. Segal, T. Khot, D. Roth, and J. Berant Did aristotle use a laptop? a question answering benchmark with implicit reasoning strategies. Transactions of the Association for Computational Linguistics 9, pp. 346–361. External Links: [Link](https://aclanthology.org/2021.tacl-1.21/), [Document](https://dx.doi.org/10.1162/tacl%5Fa%5F00370) Cited by: §4.4.

[^12]: A. Hans, J. Kirchenbauer, Y. Wen, N. Jain, H. Kazemi, P. Singhania, S. Singh, G. Somepalli, J. Geiping, A. Bhatele, and T. Goldstein Be like a goldfish, don't memorize! mitigating memorization in generative LLMs. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=DylSyAfmWs) Cited by: §1.

[^13]: A. Hatamizadeh, S. N. Akter, S. Prabhumoye, J. Kautz, M. Patwary, M. Shoeybi, B. Catanzaro, and Y. Choi RLP: reinforcement as a pretraining objective. In The Fourteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=9Gp45bnDrJ) Cited by: §1, §2, §4.3.

[^14]: D. Hendrycks, C. Burns, S. Basart, A. Zou, M. Mazeika, D. Song, and J. Steinhardt Measuring massive multitask language understanding. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=d7KBjmI3GmQ) Cited by: §4.4.

[^15]: D. Jiang, G. Wang, Y. Lu, A. Wang, J. Zhang, C. Liu, B. Van Durme, and D. Khashabi RATIONALYST: pre-training process-supervision for improving reasoning. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), W. Che, J. Nabende, E. Shutova, and M. T. Pilehvar (Eds.), Vienna, Austria, pp. 26547–26566. External Links: [Link](https://aclanthology.org/2025.acl-long.1288/), [Document](https://dx.doi.org/10.18653/v1/2025.acl-long.1288), ISBN 979-8-89176-251-0 Cited by: §2.

[^16]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. Gonzalez, H. Zhang, and I. Stoica Efficient memory management for large language model serving with pagedattention. In Proceedings of the 29th Symposium on Operating Systems Principles, SOSP '23, New York, NY, USA, pp. 611–626. External Links: ISBN 9798400702297, [Link](https://doi.org/10.1145/3600006.3613165), [Document](https://dx.doi.org/10.1145/3600006.3613165) Cited by: §4.4.

[^17]: K. Lee, D. Ippolito, A. Nystrom, C. Zhang, D. Eck, C. Callison-Burch, and N. Carlini Deduplicating training data makes language models better. In Proceedings of the 60th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), S. Muresan, P. Nakov, and A. Villavicencio (Eds.), Dublin, Ireland, pp. 8424–8445. External Links: [Link](https://aclanthology.org/2022.acl-long.577/), [Document](https://dx.doi.org/10.18653/v1/2022.acl-long.577) Cited by: §1.

[^18]: B. Li, B. Zhou, F. Wang, X. Fu, D. Roth, and M. Chen Deceptive semantic shortcuts on reasoning chains: how far can models go without hallucination?. In Proceedings of the 2024 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies (Volume 1: Long Papers), K. Duh, H. Gomez, and S. Bethard (Eds.), Mexico City, Mexico, pp. 7675–7688. External Links: [Link](https://aclanthology.org/2024.naacl-long.424/), [Document](https://dx.doi.org/10.18653/v1/2024.naacl-long.424) Cited by: §2.

[^19]: S. Lin, J. Hilton, and O. Evans TruthfulQA: measuring how models mimic human falsehoods. In Proceedings of the 60th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), S. Muresan, P. Nakov, and A. Villavicencio (Eds.), Dublin, Ireland, pp. 3214–3252. External Links: [Link](https://aclanthology.org/2022.acl-long.229/), [Document](https://dx.doi.org/10.18653/v1/2022.acl-long.229) Cited by: §4.4.

[^20]: Z. Lin, Z. Gou, Y. Gong, X. Liu, yelong shen, R. Xu, C. Lin, Y. Yang, J. Jiao, N. Duan, and W. Chen Not all tokens are what you need for pretraining. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=0NMzBwqaAJ) Cited by: §C.1, §4.3.

[^21]: Z. Liu, C. Chen, W. Li, P. Qi, T. Pang, C. Du, W. S. Lee, and M. Lin Understanding r1-zero-like training: a critical perspective. In Second Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=5PAF7PAY2Y) Cited by: §4.2.

[^22]: I. Loshchilov and F. Hutter Decoupled weight decay regularization. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=Bkg6RiCqY7) Cited by: §C.4.

[^23]: OpenAI GPT-4 technical report. External Links: [Link](https://api.semanticscholar.org/CorpusID:257532815) Cited by: §1.

[^24]: C. Raffel, N. Shazeer, A. Roberts, K. Lee, S. Narang, M. Matena, Y. Zhou, W. Li, and P. J. Liu Exploring the limits of transfer learning with a unified text-to-text transformer. Journal of Machine Learning Research 21 (140), pp. 1–67. External Links: [Link](http://jmlr.org/papers/v21/20-074.html) Cited by: §1.

[^25]: D. Rein, B. L. Hou, A. C. Stickland, J. Petty, R. Y. Pang, J. Dirani, J. Michael, and S. R. Bowman GPQA: a graduate-level google-proof q&a benchmark. In First Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=Ti67584b98) Cited by: §4.4.

[^26]: K. Sakaguchi, R. Le Bras, C. Bhagavatula, and Y. Choi WinoGrande: an adversarial winograd schema challenge at scale. Proceedings of the AAAI Conference on Artificial Intelligence 34 (05), pp. 8732–8740. External Links: [Link](https://ojs.aaai.org/index.php/AAAI/article/view/6399), [Document](https://dx.doi.org/10.1609/aaai.v34i05.6399) Cited by: §4.4.

[^27]: J. Schulman, F. Wolski, P. Dhariwal, A. Radford, and O. Klimov Proximal policy optimization algorithms. ArXiv abs/1707.06347. External Links: [Link](https://api.semanticscholar.org/CorpusID:28695052) Cited by: §3.4.

[^28]: Z. Shao, P. Wang, Q. Zhu, R. Xu, J. Song, M. Zhang, Y. K. Li, Y. Wu, and D. Guo DeepSeekMath: pushing the limits of mathematical reasoning in open language models. ArXiv abs/2402.03300. External Links: [Link](https://api.semanticscholar.org/CorpusID:267412607) Cited by: §3.4.

[^29]: G. Sheng, C. Zhang, Z. Ye, X. Wu, W. Zhang, R. Zhang, Y. Peng, H. Lin, and C. Sun HybridFlow: a flexible and efficient rlhf framework. In Proceedings of the Twentieth European Conference on Computer Systems, EuroSys '25, New York, NY, USA, pp. 1279–1297. External Links: ISBN 9798400711961, [Link](https://doi.org/10.1145/3689031.3696075), [Document](https://dx.doi.org/10.1145/3689031.3696075) Cited by: §C.4.

[^30]: M. Suzgun, N. Scales, N. Schärli, S. Gehrmann, Y. Tay, H. W. Chung, A. Chowdhery, Q. Le, E. Chi, D. Zhou, and J. Wei Challenging BIG-bench tasks and whether chain-of-thought can solve them. In Findings of the Association for Computational Linguistics: ACL 2023, A. Rogers, J. Boyd-Graber, and N. Okazaki (Eds.), Toronto, Canada, pp. 13003–13051. External Links: [Link](https://aclanthology.org/2023.findings-acl.824/), [Document](https://dx.doi.org/10.18653/v1/2023.findings-acl.824) Cited by: §4.4.

[^31]: A. Talmor, J. Herzig, N. Lourie, and J. Berant CommonsenseQA: a question answering challenge targeting commonsense knowledge. In Proceedings of the 2019 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, Volume 1 (Long and Short Papers), J. Burstein, C. Doran, and T. Solorio (Eds.), Minneapolis, Minnesota, pp. 4149–4158. External Links: [Link](https://aclanthology.org/N19-1421/), [Document](https://dx.doi.org/10.18653/v1/N19-1421) Cited by: §4.4.

[^32]: F. Wang, W. Mo, Y. Wang, W. Zhou, and M. Chen A causal view of entity bias in (large) language models. In Findings of the Association for Computational Linguistics: EMNLP 2023, H. Bouamor, J. Pino, and K. Bali (Eds.), Singapore, pp. 15173–15184. External Links: [Link](https://aclanthology.org/2023.findings-emnlp.1013/), [Document](https://dx.doi.org/10.18653/v1/2023.findings-emnlp.1013) Cited by: §1.

[^33]: X. Wang, J. Wei, D. Schuurmans, Q. V. Le, E. H. Chi, S. Narang, A. Chowdhery, and D. Zhou Self-consistency improves chain of thought reasoning in language models. In The Eleventh International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=1PL1NIMMrw) Cited by: §4.4.

[^34]: Y. Wang, X. Ma, G. Zhang, Y. Ni, A. Chandra, S. Guo, W. Ren, A. Arulraj, X. He, Z. Jiang, T. Li, M. Ku, K. Wang, A. Zhuang, R. Fan, X. Yue, and W. Chen MMLU-pro: a more robust and challenging multi-task language understanding benchmark. In The Thirty-eight Conference on Neural Information Processing Systems Datasets and Benchmarks Track, External Links: [Link](https://openreview.net/forum?id=y10DM6R2r3) Cited by: §4.4.

[^35]: Z. Wang, H. Zhang, X. Li, K. Huang, C. Han, S. Ji, S. M. Kakade, H. Peng, and H. Wang Eliminating position bias of language models: a mechanistic approach. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=fvkElsJOsN) Cited by: §1.

[^36]: R. J. Williams Simple statistical gradient-following algorithms for connectionist reinforcement learning. Machine Learning 8, pp. 229–256. External Links: [Link](https://api.semanticscholar.org/CorpusID:2332513) Cited by: §3.4.

[^37]: Z. Xu, M. Shen, J. Dineen, Z. Li, X. Ye, S. Lu, A. Rrv, C. Baral, and B. Zhou ToW: thoughts of words improve reasoning in large language models. In Proceedings of the 2025 Conference of the Nations of the Americas Chapter of the Association for Computational Linguistics: Human Language Technologies (Volume 1: Long Papers), L. Chiruzzo, A. Ritter, and L. Wang (Eds.), Albuquerque, New Mexico, pp. 3057–3075. External Links: [Link](https://aclanthology.org/2025.naacl-long.157/), [Document](https://dx.doi.org/10.18653/v1/2025.naacl-long.157), ISBN 979-8-89176-189-6 Cited by: §C.5, §2, §4.3.

[^38]: A. Yang, A. Li, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Gao, C. Huang, C. Lv, et al. Qwen2.5 technical report. ArXiv abs/2412.15115. External Links: [Link](https://api.semanticscholar.org/CorpusID:274859421) Cited by: §4.2.

[^39]: Q. Yu, Z. Zhang, R. Zhu, Y. Yuan, X. Zuo, YuYue, W. Dai, T. Fan, G. Liu, J. Liu, L. Liu, X. Liu, H. Lin, Z. Lin, B. Ma, G. Sheng, Y. Tong, C. Zhang, M. Zhang, R. Zhang, W. Zhang, H. Zhu, J. Zhu, J. Chen, J. Chen, C. Wang, H. Yu, Y. Song, X. Wei, H. Zhou, J. Liu, W. Ma, Y. Zhang, L. Yan, Y. Wu, and M. Wang DAPO: an open-source LLM reinforcement learning system at scale. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=2a36EMSSTp) Cited by: §4.2.

[^40]: X. Yu, B. Zhou, H. Cheng, and D. Roth ReasonAgain: using extractable symbolic programs to evaluate mathematical reasoning. ArXiv abs/2410.19056. External Links: [Link](https://api.semanticscholar.org/CorpusID:273638122) Cited by: §2.

[^41]: E. Zelikman, G. R. Harik, Y. Shao, V. Jayasiri, N. Haber, and N. Goodman Quiet-STar: language models can teach themselves to think before speaking. In First Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=oRXPiSOGH9) Cited by: §2.

[^42]: E. Zelikman, Y. Wu, J. Mu, and N. Goodman STar: bootstrapping reasoning with reasoning. In Advances in Neural Information Processing Systems, A. H. Oh, A. Agarwal, D. Belgrave, and K. Cho (Eds.), External Links: [Link](https://openreview.net/forum?id=_3ELRdg2sgI) Cited by: §2.

[^43]: C. Zhang, L. Zhang, J. Wu, Y. He, and D. Zhou Causal prompting: debiasing large language model prompting based on front-door adjustment. Proceedings of the AAAI Conference on Artificial Intelligence 39 (24), pp. 25842–25850. External Links: [Link](https://ojs.aaai.org/index.php/AAAI/article/view/34777), [Document](https://dx.doi.org/10.1609/aaai.v39i24.34777) Cited by: §1.

[^44]: B. Zhou, H. Zhang, S. Chen, D. Yu, H. Wang, B. Peng, D. Roth, and D. Yu Conceptual and unbiased reasoning in language models. ArXiv abs/2404.00205. External Links: [Link](https://api.semanticscholar.org/CorpusID:268820105) Cited by: §2.
