---
sourceTitle: "Calibrated Reasoning: An Explanatory Verifier for Dynamic and Efficient Problem-Solving"
title: "校准推理：面向动态高效问题求解的解释性验证器"
sourceUrl: "https://arxiv.org/html/2509.19681v1"
arxivId: "2509.19681"
authors: "Anisha Garg, Engin Tekin, Yash More, David Bick, Nishit Neema, Ganesh Venkatesh"
affiliation: "Cerebras"
publishDate: "2025-09-24"
venue: "NeurIPS 2025 Workshop: Efficient Reasoning"
tags: ["推理优化", "强化学习", "测试时计算", "验证器", "GRPO"]
sourceFigureCount: 4
translatedAt: "2026-08-25"
translationMode: "refined"
pipelineRunId: "batch-20260825-085648"
pipelineSource: "translate/batch-20260825-085648/works-ready/arxiv-2509-19681-translation.md"
kind: "translation"
language: "zh-CN"
sourceLanguage: "en"
---

# 校准推理：面向动态高效问题求解的解释性验证器

高效推理

                  Applied AI Research    Cerebras

###### 摘要

先进的测试时计算（test-time computing）策略对于扩展推理模型至关重要，但其有效性受限于模型较差的自我评估（self-evaluation）能力。我们提出了一种成对解释性验证器（pairwise Explanatory Verifier），通过强化学习（GRPO）训练，能够为生成的解决方案产生校准的置信度分数（calibrated confidence scores）和相关的自然语言推理。我们的验证器提升了 best-of-n 和自我反思（self-reflection）等测试时策略的准确性和效率。至关重要的是，它在识别具有挑战性的失败模式方面表现出色，例如当两个候选解决方案都完全错误时，在标准方法如多数投票（majority voting）失效的情况下仍能成功。

## 1 引言

先进的测试时策略，如多路径探索（multi-path exploration），是解决日益复杂问题的关键 [^1] [^2] [^3]。然而，其有效性受到推理模型核心限制的制约。这些模型在可靠的自我评估方面存在困难 [^4]，并且往往偏向于一组狭窄的方法（图 4）。这种无法辨别正确性的关键失败造成了瓶颈，阻碍了对替代方案的动态探索，并妨碍了在扩展 AI 系统以应对具有挑战性任务方面的进展。

为了克服这一瓶颈，我们引入了一个通过强化学习训练的解释性验证器 [^5]，以提供校准的判断和自然语言理由。我们的验证器不是孤立地评估解决方案，而是从先前工作 [^6] 中获得灵感，对推理轨迹对执行更高效的关系分析，以识别细微错误并判断其正确性。这种经过论证的比较判断框架旨在直接增强常见的测试时推理策略，如 best-of-n 采样 [^7] 和自我反思 [^8]。

据我们所知，这是首个系统性训练和分析成对解释性验证器以扩展复杂推理系统的工作。在具有挑战性的基准测试上的下游评估表明，验证器显著提高了 best-of-N 采样和自我反思设置中的准确性，同时通常使用更少的计算资源。这一成功的基础是验证器的鲁棒校准（calibration）；我们的分析表明，即使在两个候选都错误或有相同缺陷的模糊场景中，它也能可靠地检测出错误答案。这些正是投票策略失效的情况。这种可靠性实现了一种更动态的推理范式，其中计算密集型的探索仅保留给验证器置信度较低的问题。总体而言，我们的方法实现了推理模型的高效扩展，为动态系统提供了蓝图，这些系统可以通过按比例分配资源来处理日益复杂的任务。

## 2 解释性验证器训练

#### 问题形式化

我们将训练解释性验证器构建为强化学习问题。目标是学习一个策略 $\pi$，该策略在给定一个包含问题 $Q$ 和两个候选响应 $(R_{A},R_{B})$ [^9] 的问题实例时，生成一个包含 <think> 标签内推理和最终答案中评分 $V=(v_{A},v_{B})\in[0,10]$ 的完成。真实标签 $y=(y_{A},y_{B})\in\{0,1\}$ 表示正确性，但连续的输出尺度允许模型在其判断中表达不确定性。完成质量由奖励函数 $R(c,x)$ 衡量，该函数定义为归一化评分和标签之间的二元交叉熵（binary cross-entropy）[^7]（见第 2.2 节）。使用群组相对策略优化（Group Relative Policy Optimization, GRPO）[^5] 优化的训练目标是找到最优策略 $\pi^{*}$，该策略在数据分布 $\mathcal{D}$ 上最大化期望奖励：

$$
\pi^{*}=\underset{\pi}{\arg\max}\;\mathbb{E}_{x\sim\mathcal{D},c\sim\pi(\cdot|p(x))}[R(c,x)]
$$

### 2.1 训练数据集

我们验证器的基础是从 Numina Math [^10]、CodeForces 和 LeetCode [^11] [^12] 衍生的精选数据集。对于每个问题，我们使用 Qwen3-8B [^13] 生成多个解决方案尝试，以获得用于训练的正确和错误的推理路径。

基础数据集包含许多对自动化验证方法具有挑战性的边缘情况。我们实施了严格的策划过程（详见附录 B），以便我们的数据仅包含自动化验证可靠的问题，从而提供高质量信号。我们移除了任何以下问题：具有开放式响应（如基于证明的问题）；包含多个子问题和答案；根据强大的 LLM-as-a-judge 判断为模糊或规格不足的；或其最终答案评估为单个数字表达式以外的任何内容。

最后，我们的成对输入格式对上下文长度施加了实质性约束。我们删除 <think> 标签内的内容，并进一步过滤掉超过 6,144 个输入 token 的样本。最终，我们拥有 3,634 个唯一的输入元组 $(Q,R_{A},R_{B})$，跨越 628 个不同的数学数据集问题 $Q$。我们保留 294 个元组用于验证集。

### 2.2 奖励塑形

我们训练验证器在 0 到 10 的连续尺度上产生评分，其中 0 表示高置信度认为响应不正确，10 表示高置信度认为响应正确。我们训练中的一个关键挑战是在二元真实信号（$y\in\{0,1\}$）下激励验证器使用完整的 \[0, 10\] 评分尺度。均方误差通常会将预测推向极端，因此我们设计了一个基于二元交叉熵变体的奖励，以鼓励校准的输出。首先，我们将模型对给定响应的原始评分 $v\in[0,10]$ 归一化为类概率值 $p=v/10$，然后将其钳制到 $[0.1,0.9]$ 以确保训练稳定性并防止对数产生过大或无穷大的值：$\hat{p}=0.1+0.8\cdot p=0.1+0.08\cdot v$。然后使用这个转换后的值 $\hat{p}$ 基于二元交叉熵计算奖励。对于具有响应 $A$ 和 $B$ 的完成 $c$，奖励计算为每个单独判断的奖励之和：

$$
R_{\text{shaped}}(c,x)=\underbrace{\left[y_{A}\log(\hat{p}_{A})+(1-y_{A})\log(1-\hat{p}_{A})\right]}_{\text{响应 A 的奖励}}+\underbrace{\left[y_{B}\log(\hat{p}_{B})+(1-y_{B})\log(1-\hat{p}_{B})\right]}_{\text{响应 B 的奖励}}
$$

在这个公式中，虽然钳制确保了数值稳定性，但对数形式会严厉惩罚自信的错误，并允许细微的预测而不会受到过度惩罚。

### 2.3 实现细节

我们使用 GRPO [^5] 以多阶段方式在数学和编程数据集上训练 Qwen3-8B [^14]，遵循 VeRL 实现 <sup>1</sup>。学习率为 $1\times 10^{-6}$，具有 10 步线性预热，KL 系数为 0.001，推演（rollout）的 temperature 和 top\_p 设置为 1.0。训练严格采用在线策略（on-policy），每个推演组一个梯度步骤。在阶段 1 中，我们在仅数学数据集上训练，最大序列长度（MSL）为 8,192，每个提示生成 16 个推演，全局批大小为 256。我们使用动态过滤来丢弃无方差的推演。阶段 1 进行 240 步。在阶段 2 中，训练扩展到精选的编程数据集与数学子集的组合。我们观察到响应截断、熵崩溃以及验证器评分集中在中点（分数 $\approx 5$）附近，表明模型在给定 token 预算内难以处理问题难度。为了缓解这些问题，MSL 增加到 16,384，全局批大小增加到 512，引入了 0.001 的熵系数，并使用 pass@k 过滤高难度问题（难度 $>0.8$）。阶段 2 继续 120 步。

## 3 评估解释性验证器：辨别能力、下游性能和涌现能力

我们从以下三个方面全面评估我们的解释性验证器：(i) 其判断准确性，(ii) 其对下游推理任务的增强，以及 (iii) 其涌现的生成技能。

### 3.1 验证器辨别能力基准测试

本节量化了解释性验证器的判断准确性，将其与基线推理模型的自我评估能力进行基准测试。图 1 中总结的结果显示，模型的辨别能力在整个训练过程中有显著改进。

#### 辨别能力的提升

图 1（左）显示，在保留的验证集上，模型在所有判断场景中逐步提高了评估正确性的能力，包括识别更好的响应和识别两者都不正确的情况。最初（步骤 0），性能高度偏向于给所有内容打高分，但训练在所有设置中都发展出了可靠的判断。特别值得关注的是模型识别两个输入都不正确的能力。

#### 验证器响应校准

图 1（右）显示，验证器的评分变得显著更加校准和一致，超越了准确性本身。在不同难度级别的问题（按 pass@k 区间分组）中，这种更高精度和更低方差的趋势都成立。

图 1：（左）验证器准确性的训练进展，按输入对的真实（GT）配置细分。（右）在 AIME 2024 生成结果上，训练后的验证器（RL）与基线的比较。RL 训练的验证器在正确和错误响应之间的评分分离更大，并且预测方差更小。

有关验证器底层行为的更多分析，请参阅附录 C。由于这些特性，当在测试时扩展中利用验证器时，我们观察到改进，如下所述。所有结果均使用贪婪解码（greedy decoding）报告。

### 3.2 提高 Best-of-N 采样的 Token 效率

我们将验证器评估为推理时扩展期间的重试机制。如图 2 所示，与自一致性（self-consistency）相比，验证器在较低的 $k$ 值下实现了更高的准确率，在较高的 $k$ 值下实现了相当的准确率，同时所需 token 数减少 1-3 倍。这里，$k$ 是每个任务的最大候选答案数。在自一致性中，最终答案通过对 $k$ 个生成的多数投票选择。在基于验证器的方法中，首先对两个候选进行评分；仅当两者都被认为不正确时才产生额外的生成，持续进行直到找到正确答案或达到 $k$。

尽管在 Qwen3-8B 输出上训练，8B 验证器有效地评估了更大的模型。例如，在 AIME 2025 上，将验证器与 Qwen3-32B 生成结合使用，在仅使用自一致性 75% token 的情况下实现了 0.77 的准确率。

图 2：在不同的 k 值下，训练后的验证器始终比 Qwen3-8B 实现更高的准确率，并在较低的 k 值下相对于自一致性提供了显著的性能提升。重要的是，它所需的 token 数远少于自一致性，展示了跨规模的效率和稳定性能。

### 3.3 通过验证器引导的反馈改进自我反思

除了判断正确性之外，验证器的自然语言推理为迭代自我反思提供了有价值的反馈（表 1）。我们使用 Qwen3-8B 生成两个候选答案，用验证器对它们进行评分，并在其推理的指导下产生最终答案。与使用简单一致性检查生成答案相比，这种方法在 AIME 2024 和 2025 上的准确率提高了多达 6 个百分点。值得注意的是，当使用 GPT-OSS-20B 生成最终答案时，收益更大，这可能是由于其更强的指令遵循和推理能力。除了数学之外，验证器反馈还提升了编程性能，展示了对这个不断发展领域的早期适用性。

表 1：有无验证器反馈的模型准确率。

<table><thead><tr><th>模型</th><th colspan="2">AIME 2024</th><th colspan="2">AIME 2025</th><th colspan="2">LCB v6 (01/01 - 08/01)</th></tr><tr><th></th><th>无验证器</th><th>有验证器</th><th>无验证器</th><th>有验证器</th><th>无验证器</th><th>有验证器</th></tr></thead><tbody><tr><th>Qwen3-8B</th><td>0.77</td><td>0.77</td><td>0.67</td><td>0.68</td><td>0.39</td><td>0.44</td></tr><tr><th>GPT-20B</th><td>0.77</td><td>0.80</td><td>0.65</td><td>0.71</td><td>0.49</td><td>0.49</td></tr><tr><th>Qwen3-32B</th><td>0.77</td><td>0.76</td><td>0.67</td><td>0.69</td><td>–</td><td>–</td></tr></tbody></table>

### 3.4 验证器的涌现生成能力

一个特别有前景的发现是解释性验证器的涌现生成能力。在与基线模型的单次生成比较中，验证器实现了统计上相似的 pass@1 准确率（表 2）。这表明用于批判性评估的密集训练不会降低，甚至可能增强模型的核心推理能力。这一结果为一种新的训练范式铺平了道路，该范式共同优化推理模型以生成多样化的解决方案，同时准确验证其正确性，使它们更适合测试时扩展。

表 2：在 $n\_repeat=15$ 时 AIME 2024 和 2025 上的性能

| 基准 | Qwen3-8B | 验证器 |
| --- | --- | --- |
| AIME 2024 | 0.77 | 0.78 |
| AIME 2025 | 0.66 | 0.68 |

## 4 结论与未来工作

在这项工作中，我们展示了通过使用经过强化学习训练的解释性验证器来克服推理模型的核心自我评估瓶颈，可以显著增强测试时策略。这种方法为未来研究开辟了有前景的途径，从使用自然语言反馈训练验证器用于测试时策略，到集成生成器-验证器模型的整体协同设计。最终，我们的工作是迈向下一代 AI 系统的基础性步骤：高效的代理（agentic）系统，其中多面模型可以通过按比例分配资源自主处理日益复杂的问题。

## 参考文献

## 附录 A 相关工作

### A.1 RLVR

带有可验证反馈的强化学习（Reinforcement Learning with Verifiable Rewards, RLVR）已成为一种常用的范式，用于将 LLM 与特定任务目标（如问题求解或代码生成）对齐。它 [^5] [^15] 可以被视为引导 LM 推理的简化形式 [^16] 或带有执行反馈的 RL 的更简单形式 [^17]，其中使用答案匹配或约束验证作为二元信号来训练大语言模型。RLVR 允许 LLM 学习更好地推理，特别是在可验证领域（如数学和编程）中。

### A.2 扩展测试时计算

测试时计算扩展通过分配额外的推理预算，结合搜索和投票等策略来提高语言模型的性能。这些方法增加了候选答案的多样性，并且当与多数投票或验证器模型结合时，允许系统推理更长时间并得出更准确的解决方案。这种范式使较小的开源模型能够匹配甚至超越较大的模型，如 OpenAI 的 o1 [^18] 所展示的那样。测试时扩展也与 RLVR 自然集成，因为更强的验证器直接改进推理时选择 [^19] [^20] [^21]。

验证器 [^22] 在这些测试时扩展策略中发挥核心作用，通过可扩展、可推广的监督信号指导推理和训练后优化。然而，随着样本量的增长，由于排序错误和修剪错误，验证器引导方法的有效性可能会下降 [^23]，特别是在具有挑战性或分布外任务上，这突显了改进校准和混合候选选择以实现鲁棒扩展的必要性 [^24] [^23]。

### A.3 高效验证器

最近的几种方法明确针对 RLVR 中使用的验证器的效率。[^25] 引入了一个小型验证器（0.5B-3B 参数），在 10 多个 LLM 和数据集的答案等价性检测中可与 GPT-4o 等闭源模型相媲美。在此基础上，[^26] 通过在假阴性和假阳性上训练紧凑的 LLM 验证器来减少基于规则的验证中的假阴性，当与基于规则的方法（如 [^27]）协同使用时，能够实现更准确的奖励估计，同时保持计算效率。其他方法通过在反馈丰富的理由上训练或在强化学习框架中与生成器共同训练验证器来提高数据效率 [^20] [^27]。我们的验证器扩展了这项工作，证明了小型但鲁棒的 RL 验证器可以在降低计算成本的同时提供高校准和准确性。

## 附录 B 数据集准备

LLM 响应生成 我们使用 Bespoke Labs 的 Curator 包来高吞吐量地生成对这些问题的 LLM 响应，通过向来自 vLLM [^29] 的在线推理服务器发送异步推理请求 [^28]。这种工具组合处理连续批处理和内核优化以最大化 GPU 利用率。

初始数据集选择 我们的数据集从 Skywork-OR1-RL-Data 数据集 [^30] [^31] 的数学和编程子集开始准备，特别是来自 NuminaMath [^10]、TACO [^11] 和 LeetCode [^12] 的子集。

现有数据集和软件问题 尽管这些数据集旨在易于验证，但在尝试检查正确性时，我们仍在数据中发现问题。Math-Verify 包默认在正确性检查中出现内部错误时返回 False，而不是暴露错误。这具有误导性，因为 False 正确性检查应表示模型有一个与有效真实值不同的有效响应。相反，我们发现某些错误是因为 Math-Verify 无法处理数据集中发现的某些形式的方程。我们调整了实现以考虑到这一点，并删除了产生错误的示例。

NuminaMath 也是一个嘈杂的数据集，因为它是通过对大规模异构格式的 pdf 文件进行光学字符识别（OCR）创建的。我们参考 Skywork Open Reasoner 技术报告以了解其初始过滤的完整细节，但通常涉及启发式方法来删除基于证明的问题和其他开放式问题；删除中等规模模型成功率为 0% 或 100% 的问题；以及基于嵌入相似性对问题进行去重。他们还使用 LLama-3.3-70B-Instruct 和 Qwen2.5-72B-Instruct 对问题进行 LLM-as-a-judge 质量评估，每个模型 16 个样本，并仅保留在二元尺度上具有 >9 个正面判断的问题。

额外的过滤贡献 为了进一步提高提供给我们验证器的正确性信号的质量，我们执行了额外的过滤。我们消除了具有多个答案的问题，因为比较变得更具挑战性。我们删除了答案为多项选择格式（如 A、B、C 或 D）的问题，因为我们发现数据集不一致，问题要求多项选择字母，但包含该选择的选项文本作为真实值，反之亦然。我们最后使用 sympy [^32] 解析真实答案并确定答案是否评估为单个数字。这检查是否没有自由符号或未定义函数；保留浮点数和类似内容。

编程数据集更干净，我们只使用 Skywork 版本，该版本检查所有测试用例在原始解决方案中都通过，并删除具有空、不完整或损坏的测试用例的样本。

最终验证方法 对于最终的数学正确性检查，我们使用 Math-Verify 包 [^33]，其中真实答案在解析之前被格式化为 latex 环境，并从 \\boxed{} 分隔符内提取响应进行比较（我们在提示中请求使用 \\boxed{}）。对于代码，我们在沙箱环境 [^28] 中对生成的代码执行数据集中的测试用例。所有测试用例都必须通过，代码样本才被视为正确。

## 附录 C 校准评分

如图 3 所示，训练后的验证器产生的评分与校准置信度估计表现出强烈的一致性。左侧面板报告了基线 Qwen3-8B 模型的结果，其中评分绝大多数集中在最大值 10 上，基本上与响应正确性无关。参考黑线表示完美校准的验证器的预期正确响应比例，而红线反映每个评分桶内的经验准确率。大约 50% 的平坦红线表明基线模型在评分级别上几乎没有区分能力。相比之下，右侧面板显示了训练后的验证器，它在整个尺度上更广泛地分布评分，并且至关重要的是，产生了与校准参考（黑线）更紧密跟踪的准确率曲线（红线）。这表明训练大大提高了验证器分数作为置信度度量的可靠性和可解释性。

![Refer to caption](imgs/img-001-calibration_plot.png)

图 3：左：基线 Qwen3-8B，其中评分偏向 10 并且与正确性几乎没有相关性。右：训练后的验证器，产生更广泛的评分分布和改进的校准，准确率（红色）与理想值（黑色）更紧密地一致。
## 附录 D 重复的错误答案

**图 4：模型偏差分析** 该图展示了 Qwen3-8B 在 16 次生成尝试中对不同难度问题的响应多样性。对于中等复杂度的问题（pass@k > 5），模型主要生成正确的解决方案或多样化的错误解决方案（Y 轴计数）。形成鲜明对比的是，当面对没有生成任何正确答案的困难问题（pass@16 == 0）时，模型会重复生成相同的错误解决方案，表现出崩溃到狭窄的偏差失败模式。

[^1]: OpenAI. Openai o3 model documentation, 2025. URL [https://platform.openai.com/docs/models/o3](https://platform.openai.com/docs/models/o3). Accessed: 2025-09-08.

[^2]: OpenAI. Introducing deep research, 2025. URL [https://openai.com/index/introducing-deep-research/](https://openai.com/index/introducing-deep-research/). Accessed: 2025-09-08.

[^3]: Yichao Fu, Xuewei Wang, Yuandong Tian, and Jiawei Zhao. Deep think with confidence, 2025. URL [https://arxiv.org/abs/2508.15260](https://arxiv.org/abs/2508.15260).

[^4]: Jie Huang, Xinyun Chen, Swaroop Mishra, Huaixiu Steven Zheng, Adams Wei Yu, Xinying Song, and Denny Zhou. Large language models cannot self-correct reasoning yet, 2024. URL [https://arxiv.org/abs/2310.01798](https://arxiv.org/abs/2310.01798).

[^5]: Zhihong Shao, Peiyi Wang, Qihao Zhu, Runxin Xu, Junxiao Song, Xiao Bi, Haowei Zhang, Mingchuan Zhang, Y. K. Li, Y. Wu, and Daya Guo. Deepseekmath: Pushing the limits of mathematical reasoning in open language models, 2024. URL [https://arxiv.org/abs/2402.03300](https://arxiv.org/abs/2402.03300).

[^6]: Zijun Liu, Peiyi Wang, Runxin Xu, Shirong Ma, Chong Ruan, Peng Li, Yang Liu, and Yu Wu. Inference-time scaling for generalist reward modeling, 2025a. URL [https://arxiv.org/abs/2504.02495](https://arxiv.org/abs/2504.02495).

[^7]: Ian Goodfellow, Yoshua Bengio, and Aaron Courville. *Deep Learning*. The MIT Press, 2016. ISBN 0262035618.

[^8]: Aman Madaan, Niket Tandon, Prakhar Gupta, Skyler Hallinan, Luyu Gao, Sarah Wiegreffe, Uri Alon, Nouha Dziri, Shrimai Prabhumoye, Yiming Yang, Shashank Gupta, Bodhisattwa Prasad Majumder, Katherine Hermann, Sean Welleck, Amir Yazdanbakhsh, and Peter Clark. Self-refine: Iterative refinement with self-feedback, 2023. URL [https://arxiv.org/abs/2303.17651](https://arxiv.org/abs/2303.17651).

[^9]: Zijun Liu, Peiyi Wang, Runxin Xu, Shirong Ma, Chong Ruan, Peng Li, Yang Liu, and Yu Wu. Inference-time scaling for generalist reward modeling. *arXiv preprint arXiv:2504.02495*, 2025b.

[^10]: Jia LI, Edward Beeching, Lewis Tunstall, Ben Lipkin, Roman Soletskyi, Shengyi Costa Huang, Kashif Rasul, Longhui Yu, Albert Jiang, Ziju Shen, Zihan Qin, Bin Dong, Li Zhou, Yann Fleureau, Guillaume Lample, and Stanislas Polu. Numinamath. [\[https://huggingface.co/AI-MO/NuminaMath-1.5/](https://github.com/project-numina/aimo-progress-prize/blob/main/report/numina/_dataset.pdf)](https://%5Bhttps://huggingface.co/AI-MO/NuminaMath-1.5%5D\(https://github.com/project-numina/aimo-progress-prize/blob/main/report/numina_dataset.pdf\)), 2024.

[^11]: Rongao Li, Jie Fu, Bo-Wen Zhang, Tao Huang, Zhihong Sun, Chen Lyu, Guang Liu, Zhi Jin, and Ge Li. Taco: Topics in algorithmic code generation dataset. *arXiv preprint arXiv:2312.14852*, 2023.

[^12]: Yunhui Xia, Wei Shen, Yan Wang, Jason Klein Liu, Huifeng Sun, Siyue Wu, Jian Hu, and Xiaolong Xu. Leetcodedataset: A temporal dataset for robust evaluation and efficient training of code llms, 2025. URL [https://arxiv.org/abs/2504.14655](https://arxiv.org/abs/2504.14655).

[^13]: Qwen Team. Qwen3 technical report, 2025. URL [https://arxiv.org/abs/2505.09388](https://arxiv.org/abs/2505.09388).

[^14]: Yang Chen, Zhuolin Yang, Zihan Liu, Chankyu Lee, Peng Xu, Mohammad Shoeybi, Bryan Catanzaro, and Wei Ping. Acereason-nemotron: Advancing math and code reasoning through reinforcement learning. *arXiv preprint arXiv:2505.16400*, 2025a.

[^15]: Yiping Wang, Qing Yang, Zhiyuan Zeng, Liliang Ren, Liyuan Liu, Baolin Peng, Hao Cheng, Xuehai He, Kuan Wang, Jianfeng Gao, Weizhu Chen, Shuohang Wang, Simon Shaolei Du, and Yelong Shen. Reinforcement learning for reasoning in large language models with one training example, 2025. URL [https://arxiv.org/abs/2504.20571](https://arxiv.org/abs/2504.20571).

[^16]: Eric Zelikman, Georges Harik, Yijia Shao, Varuna Jayasiri, Nick Haber, and Noah D. Goodman. Quiet-star: Language models can teach themselves to think before speaking, 2024. URL [https://arxiv.org/abs/2403.09629](https://arxiv.org/abs/2403.09629).

[^17]: Jonas Gehring, Kunhao Zheng, Jade Copet, Vegard Mella, Quentin Carbonneaux, Taco Cohen, and Gabriel Synnaeve. Rlef: Grounding code llms in execution feedback with reinforcement learning. *arXiv preprint arXiv:2410.02089*, 2024. URL [https://arxiv.org/abs/2410.02089](https://arxiv.org/abs/2410.02089).

[^18]: OpenAI,:, Aaron Jaech, Adam Kalai, Adam Lerer, Adam Richardson, Ahmed El-Kishky, Aiden Low, Alec Helyar, Aleksander Madry, Alex Beutel, Alex Carney, Alex Iftimie, Alex Karpenko, Alex Tachard Passos, Alexander Neitz, Alexander Prokofiev, Alexander Wei, Allison Tam, Ally Bennett, Ananya Kumar, Andre Saraiva, Andrea Vallone, Andrew Duberstein, Andrew Kondrich, Andrey Mishchenko, Andy Applebaum, Angela Jiang, Ashvin Nair, Barret Zoph, Behrooz Ghorbani, Ben Rossen, Benjamin Sokolowsky, Boaz Barak, Bob McGrew, Borys Minaiev, Botao Hao, Bowen Baker, Brandon Houghton, Brandon McKinzie, Brydon Eastman, Camillo Lugaresi, Cary Bassin, Cary Hudson, Chak Ming Li, Charles de Bourcy, Chelsea Voss, Chen Shen, Chong Zhang, Chris Koch, Chris Orsinger, Christopher Hesse, Claudia Fischer, Clive Chan, Dan Roberts, Daniel Kappler, Daniel Levy, Daniel Selsam, David Dohan, David Farhi, David Mely, David Robinson, Dimitris Tsipras, Doug Li, Dragos Oprica, Eben Freeman, Eddie Zhang, Edmund Wong, Elizabeth Proehl, Enoch Cheung, Eric Mitchell, Eric Wallace, Erik Ritter, Evan Mays, Fan Wang, Felipe Petroski Such, Filippo Raso, Florencia Leoni, Foivos Tsimpourlas, Francis Song, Fred von Lohmann, Freddie Sulit, Geoff Salmon, Gildas Chabot, Grace Zhao, Greg Brockman, Guillaume Leclerc, Hadi Salman, Haiming Bao, Hao Sheng, Hart Andrin, Hessam Bagherinezhad, Hongyu Ren, Hunter Lightman, Hyung Won Chung, Ian Kivlichan, Ian O'Connell, Ian Osband, Ignasi Clavera Gilaberte, Ilge Akkaya, Ilya Kostrikov, Ilya Sutskever, Irina Kofman, Jakub Pachocki, James Lennon, Jason Wei, Jean Harb, Jerry Twore, Jiacheng Feng, Jiahui Yu, Jiayi Weng, Jie Tang, Jieqi Yu, Joaquin Quiñonero Candela, Joe Palermo, Joel Parish, Johannes Heidecke, John Hallman, John Rizzo, Jonathan Gordon, Jonathan Uesato, Jonathan Ward, Joost Huizinga, Julie Wang, Kai Chen, Kai Xiao, Karan Singhal, Karina Nguyen, Karl Cobbe, Katy Shi, Kayla Wood, Kendra Rimbach, Keren Gu-Lemberg, Kevin Liu, Kevin Lu, Kevin Stone, Kevin Yu, Lama Ahmad, Lauren Yang, Leo Liu, Leon Maksin, Leyton Ho, Liam Fedus, Lilian Weng, Linden Li, Lindsay McCallum, Lindsey Held, Lorenz Kuhn, Lukas Kondraciuk, Lukasz Kaiser, Luke Metz, Madelaine Boyd, Maja Trebacz, Manas Joglekar, Mark Chen, Marko Tintor, Mason Meyer, Matt Jones, Matt Kaufer, Max Schwarzer, Meghan Shah, Mehmet Yatbaz, Melody Y. Guan, Mengyuan Xu, Mengyuan Yan, Mia Glaese, Mianna Chen, Michael Lampe, Michael Malek, Michele Wang, Michelle Fradin, Mike McClay, Mikhail Pavlov, Miles Wang, Mingxuan Wang, Mira Murati, Mo Bavarian, Mostafa Rohaninejad, Nat McAleese, Neil Chowdhury, Neil Chowdhury, Nick Ryder, Nikolas Tezak, Noam Brown, Ofir Nachum, Oleg Boiko, Oleg Murk, Olivia Watkins, Patrick Chao, Paul Ashbourne, Pavel Izmailov, Peter Zhokhov, Rachel Dias, Rahul Arora, Randall Lin, Rapha Gontijo Lopes, Raz Gaon, Reah Miyara, Reimar Leike, Renny Hwang, Rhythm Garg, Robin Brown, Roshan James, Rui Shu, Ryan Cheu, Ryan Greene, Saachi Jain, Sam Altman, Sam Toizer, Sam Toyer, Samuel Miserendino, Sandhini Agarwal, Santiago Hernandez, Sasha Baker, Scott McKinney, Scottie Yan, Shengjia Zhao, Shengli Hu, Shibani Santurkar, Shraman Ray Chaudhuri, Shuyuan Zhang, Siyuan Fu, Spencer Papay, Steph Lin, Suchir Balaji, Suvansh Sanjeev, Szymon Sidor, Tal Broda, Aidan Clark, Tao Wang, Taylor Gordon, Ted Sanders, Tejal Patwardhan, Thibault Sottiaux, Thomas Degry, Thomas Dimson, Tianhao Zheng, Timur Garipov, Tom Stasi, Trapit Bansal, Trevor Creech, Troy Peterson, Tyna Eloundou, Valerie Qi, Vineet Kosaraju, Vinnie Monaco, Vitchyr Pong, Vlad Fomenko, Weiyi Zheng, Wenda Zhou, Wes McCabe, Wojciech Zaremba, Yann Dubois, Yinghai Lu, Yining Chen, Young Cha, Yu Bai, Yuchen He, Yuchen Zhang, Yunyun Wang, Zheng Shao, and Zhuohan Li. Openai o1 system card, 2024. URL [https://arxiv.org/abs/2412.16720](https://arxiv.org/abs/2412.16720).

[^19]: Charlie Snell, Jaehoon Lee, Kelvin Xu, and Aviral Kumar. Scaling llm test-time compute optimally can be more effective than scaling model parameters, 2024. URL [https://arxiv.org/abs/2408.03314](https://arxiv.org/abs/2408.03314).

[^20]: Kusha Sareen, Morgane M Moss, Alessandro Sordoni, Rishabh Agarwal, and Arian Hosseini. Putting the value back in rl: Better test-time scaling by unifying llm reasoners with verifier. *arXiv preprint arXiv:2505.04842*, 2025. URL [https://arxiv.org/abs/2505.04842](https://arxiv.org/abs/2505.04842).

[^21]: Nathan Lambert, Jacob Morrison, Valentina Pyatkin, Shengyi Huang, Hamish Ivison, Faeze Brahman, Lester James V. Miranda, Alisa Liu, Nouha Dziri, Shane Lyu, Yuling Gu, Saumya Malik, Victoria Graf, Jena D. Hwang, Jiangjiang Yang, Ronan Le Bras, Oyvind Tafjord, Chris Wilhelm, Luca Soldaini, Noah A. Smith, Yizhong Wang, Pradeep Dasigi, and Hannaneh Hajishirzi. Tulu 3: Pushing frontiers in open language model post-training, 2025. URL [https://arxiv.org/abs/2411.15124](https://arxiv.org/abs/2411.15124).

[^22]: Xinyan Guan, Yanjiang Liu, Xinyu Lu, Boxi Cao, Ben He, Xianpei Han, Le Sun, Jie Lou, Bowen Yu, Yaojie Lu, and Hongyu Lin. Search, verify and feedback: Towards next generation post-training paradigm of foundation models via verifier engineering, 2024. URL [https://arxiv.org/abs/2411.11504](https://arxiv.org/abs/2411.11504).

[^23]: Fei Yu, Yingru Li, and Benyou Wang. Scaling flaws of verifier-guided search in mathematical reasoning, 2025. URL [https://arxiv.org/abs/2502.00271](https://arxiv.org/abs/2502.00271).

[^24]: Xuzhao Li, Xuchen Li, Shiyu Hu, Yongzhen Guo, and Wentao Zhang. Verifybench: A systematic benchmark for evaluating reasoning verifiers across domains, 2025. URL [https://arxiv.org/abs/2507.09884](https://arxiv.org/abs/2507.09884).

[^25]: Ding Chen, Qingchen Yu, Pengyuan Wang, Wentao Zhang, Bo Tang, Feiyu Xiong, Xinchi Li, Minchuan Yang, and Zhiyu Li. xverify: Efficient answer verifier for reasoning model evaluations, 2025b. URL [https://arxiv.org/abs/2504.10481](https://arxiv.org/abs/2504.10481).

[^26]: Zhangchen Xu, Yuetai Li, Fengqing Jiang, Bhaskar Ramasubramanian, Luyao Niu, Bill Yuchen Lin, and Radha Poovendran. Tinyv: Reducing false negatives in verification improves rl for llm reasoning, 2025. URL [https://arxiv.org/abs/2505.14625](https://arxiv.org/abs/2505.14625).

[^27]: Ganqu Cui, Lifan Yuan, Zefan Wang, Hanbin Wang, Wendi Li, Bingxiang He, Yuchen Fan, Tianyu Yu, Qixin Xu, Weize Chen, Jiarui Yuan, Huayu Chen, Kaiyan Zhang, Xingtai Lv, Shuo Wang, Yuan Yao, Xu Han, Hao Peng, Yu Cheng, Zhiyuan Liu, Maosong Sun, Bowen Zhou, and Ning Ding. Process reinforcement through implicit rewards, 2025. URL [https://arxiv.org/abs/2502.01456](https://arxiv.org/abs/2502.01456).

[^28]: Ryan Marten, Trung Vu, Charlie Cheng-Jie Ji, Kartik Sharma, Shreyas Pimpalgaonkar, Alex Dimakis, and Maheswaran Sathiamoorthy. Curator: A tool for synthetic data creation. [https://github.com/bespokelabsai/curator](https://github.com/bespokelabsai/curator), January 2025.

[^29]: Woosuk Kwon, Zhuohan Li, Siyuan Zhuang, Ying Sheng, Lianmin Zheng, Cody Hao Yu, Joseph E. Gonzalez, Hao Zhang, and Ion Stoica. Efficient memory management for large language model serving with pagedattention, 2023. URL [https://arxiv.org/abs/2309.06180](https://arxiv.org/abs/2309.06180).

[^30]: Jujie He, Jiacai Liu, Chris Yuhao Liu, Rui Yan, Chaojie Wang, Peng Cheng, Xiaoyu Zhang, Fuxiang Zhang, Jiacheng Xu, Wei Shen, Siyuan Li, Liang Zeng, Tianwen Wei, Cheng Cheng, Bo An, Yang Liu, and Yahui Zhou. Skywork open reasoner 1 technical report. *arXiv preprint arXiv:2505.22312*, 2025a.

[^31]: Jujie He, Jiacai Liu, Chris Yuhao Liu, Rui Yan, Chaojie Wang, Peng Cheng, Xiaoyu Zhang, Fuxiang Zhang, Jiacheng Xu, Wei Shen, Siyuan Li, Liang Zeng, Tianwen Wei, Cheng Cheng, Yang Liu, and Yahui Zhou. Skywork open reasoner series. [https://capricious-hydrogen-41c.notion.site/Skywork-Open-Reaonser-Series-1d0bc9ae823a80459b46c149e4f51680](https://capricious-hydrogen-41c.notion.site/Skywork-Open-Reaonser-Series-1d0bc9ae823a80459b46c149e4f51680), 2025b. Notion Blog.

[^32]: Aaron Meurer, Christopher P. Smith, Mateusz Paprocki, Ondřej Čertík, Sergey B. Kirpichev, Matthew Rocklin, Amit Kumar, Sergiu Ivanov, Jason K. Moore, Sartaj Singh, Thilina Rathnayake, Sean Vig, Brian E. Granger, Richard P. Muller, Fransesco Bonazzi, Harsh Gupta, Shivam Vats, Fredrik Johansson, Fabian Pedregosa, Matthew J. Curry, Andy R. Terrel, Štěpán Roučka, Ashutosh Saboo, Isuru Fernando, Sumith Kulal, Robert Cimrmam, and Anthony Scopatz. SymPy: symbolic computing in Python. *PeerJ Computer Science*, 3, January 2017. doi: 10.7717/peerj-cs.103. URL [https://doi.org/10.7717/peerj-cs.103](https://doi.org/10.7717/peerj-cs.103).

[^33]: Hynek Kydlíček. Math-Verify: Math Verification Library. URL [https://github.com/huggingface/math-verify](https://github.com/huggingface/math-verify).
