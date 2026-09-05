---
sourceTitle: "SGD-KV: Summarization Guided KV Cache Compression"
sourceUrl: "https://arxiv.org/html/2609.03235v1"
sourceRequestedUrl: "https://arxiv.org/html/2609.03235v1"
title: "SGD-KV：总结引导的键值缓存压缩"
adapter: "generic"
capturedAt: "2026-09-05T15:38:20.402Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "zh-CN"
pipelineRunId: "20260905-233723"
pipelineSource: "translate/20260905-233723/works-ready/arxiv-2609-03235-translation.md"
sourceFigureCount: 4
---

# SGD-KV：总结引导的键值缓存压缩

高效推理

Zeyu Liu 单位: USC, USA    Woomin Song 单位: KAIST, Korea    Xuandi Fu 单位: Amazon AGI, USA    Sai Muralidhar Jayanthi 单位: Amazon AGI, USA    Vivek Govindan 单位: Amazon AGI, USA    Aram Galstyan 单位: Amazon AGI, USA    Sravan Babu Bodapati 单位: Amazon AGI, USA    Srikanth Ronanki 单位: Amazon AGI, USA

###### 摘要

大语言模型在长文本推理中面临严重的内存瓶颈，原因是键值（KV）缓存的大小随上下文长度线性增长。现有的键值缓存压缩技术通常依赖简单的启发式方法，忽略了不同注意力头的独特功能角色。我们提出 SGD-KV（总结引导的键值缓存压缩），这是一个头感知的框架，利用新颖的分块总结诊断任务来系统地识别和优先处理专门负责层次化信息聚合的注意力头。在 Qwen2.5-7B-1M 和 Qwen3-32B 上跨多个长文本基准测试的实验表明，SGD-KV 在处理最长达 100 万 token 的上下文时达到了最先进（SOTA）的性能，同时将键值缓存内存使用量减少了高达 75%。我们的研究结果表明，基于注意力头的总结得分分布来战略性地分配键值缓存预算，可以在长文本推理中实现卓越的效率-精度权衡。

## 1 引言

大语言模型向百万 token 上下文窗口的推进（如 Qwen2.5-1M [^1] 和 Gemini 2.5 [^2]）受到一个根本性障碍的严重阻碍：键值（KV）缓存的高昂内存成本，其随上下文长度线性扩展。虽然存在压缩键值缓存的方法，从早期的 token 级驱逐到最近的头感知方法 [^3] [^4]，但它们通常依赖简单的、基于检索的重要性指标来分配缓存预算。这些启发式方法在多文档分析或长对话等复杂场景中表现不足，这些场景需要层次化信息聚合而非简单的模式匹配。我们认为，注意力头中的一个专门子集——我们称之为"总结头"**（一种专门负责层次化信息聚合的注意力头）**——主要负责这种高阶认知功能。为了利用这一洞察，我们引入 SGD-KV（总结引导的键值缓存压缩）框架，它能够系统地识别和优先处理这些关键注意力头。SGD-KV 使用新颖的分块总结诊断任务对每个注意力头的总结能力进行评分，并应用受注水算法启发的算法来智能地为每个注意力头分配缓存预算。在包括 OpenAI 多轮共指消解（MRCR）[^5] 和 ETHIC [^6] 在内的基准测试上验证，SGD-KV 树立了新的最先进水平，在处理最长达 100 万 token 的上下文时将键值缓存使用量减少了高达 75%，而不影响模型精度。

## 2 相关工作

**键值缓存压缩** 减轻键值缓存内存负担的研究沿着两个方向推进：token 级驱逐和头级预算分配。早期工作如 StreamingLLM [^7] 和 H2O [^8] 侧重于基于启发式方法（如最近性和累积注意力分数）识别和丢弃不太重要的 token。虽然减少了内存，但这些方法对功能不敏感。更复杂的方法如 PyramidKV [^9] 和 AdaKV [^4] 引入了跨不同层和注意力头的动态缓存分配，但它们的策略仍然由定量的注意力模式而非每个注意力头的语义角色引导。

**注意力头专门化** 与此同时，对注意力机制可解释性的研究表明注意力头通常具有专门化特征。这首先通过大海捞针任务识别的"检索头"得到证明 [^10]，随后又发现了归纳头 [^11] 和检索推理（R2）头 [^3] 等其他模式匹配角色。然而，这些功能发现是由以检索为中心的诊断驱动的，忽略了专门负责高阶认知任务的注意力头。我们的工作弥合了这一鸿沟：我们引入了基于总结的任务来识别执行层次化信息综合的注意力头，并首次利用这一功能洞察来创建更智能、更高效的键值缓存压缩策略。

![Refer to caption](imgs/arxiv-2609-03235/img-001-overall.png)

图 1：分块总结任务的示意图。

## 3 方法

### 3.1 分块总结任务设计

为了有效衡量注意力头聚合信息的能力，我们设计了一个需要多层次理解的诊断任务，超越了简单的模式匹配。如图 1 所示，我们首先通过连接来自各种短文本总结数据集（例如 CNN/Dailymail 数据集 [^12]、DialogSum 数据集 [^13]）的多个文档来构建长文本样本，并记录每个原始文档的边界。给定一个连接的样本，我们提示模型执行两部分任务：(1) 分块识别：识别连接文档中不同语义分块的数量；(2) 关键词提取：对于每个识别的分块，生成一个简洁的关键词列表，捕捉其核心含义。这种设计迫使模型首先在高层次解析文档结构，然后提炼每个片段的语义本质，为识别参与层次化聚合的注意力头提供了强信号。

### 3.2 总结得分计算

为了量化每个注意力头的总结能力，我们首先如图 1 所示过滤有效的模型响应，然后计算基于注意力的重要性得分。对于每个有效样本，我们计算每个注意力头 $h$ 的重要性得分 $I_{h}$。该得分衡量从生成的关键词回到正确分块内对应源文本的注意力强度。

$$
I_{h}=\frac{1}{c}\sum_{m=1}^{c}\frac{1}{|\mathcal{K}_{m}|}\sum_{j\in\mathcal{K}_{m}}\max_{n}A_{h}(p_{j}^{o},p_{j,n}^{i})
$$

其中 $\mathcal{K}_{m}$ 是分块 $m$ 的关键词集合，$p_{j}^{o}$ 是输出关键词 token $j$ 的位置，$p_{j,n}^{i}$ 是该关键词在输入文本中第 $n$ 次出现的位置。$\max$ 操作识别从生成的关键词到其最显著源 token 的最强注意力链接，有效地捕捉了注意力头定位和聚合关键信息的能力。每个注意力头的最终总结得分是其在所有有效样本中的平均重要性得分。

### 3.3 键值缓存预算分配

计算得到的总结得分直接指导我们的头感知键值缓存分配策略。与 HeadKV [^3] 类似，我们首先将所有注意力头的得分归一化，使其总和为 1，然后我们始终为初始锚定 token（$b_{\text{sink}}$）和最近 token 的滑动窗口（$b_{\text{window}}$）保留固定预算，因为在实践中用户的指令通常位于整个输入的开头或结尾。

序列中间可压缩部分的剩余缓存预算（$M=C-b_{\text{sink}}-b_{\text{window}}$，其中 $C$ 是总序列长度）然后根据每个注意力头 $h$ 的归一化总结得分 $S_{h}$ 按比例分配，在给定的整体键值缓存预算比率 $R$ 下：

$$
b_{h}=(S_{h}\cdot L\cdot H\cdot R)\cdot M+b_{\text{sink}}+b_{\text{window}}
$$

其中 $L$ 是层数，$H$ 是键值注意力头的数量。这确保了被识别为对总结至关重要的注意力头获得更大的缓存预算，使它们能够保留更多历史上下文。我们进一步调整注水算法，将得分非常高的注意力头的过量键值预算重新分配给得分相对较高的其他注意力头，详见附录 A.1。在每个注意力头分配的预算 $b_{h}$ 内，我们使用基于累积注意力分数的标准 token 选择机制，类似于 SnapKV [^14]，来选择最重要的键值条目保留。

## 4 实验

实验设置 我们在 Qwen2.5-7B-Instruct-1M [^1] 和 Qwen3-32B [^15] 上评估我们的方法，它们分别代表非推理型小型语言模型和具有推理能力的大型语言模型。然而，我们观察到来自 HuggingFace 的 Qwen2.5-7B-Instruct-1M 检查点在多轮对话任务（如 OpenAI 多轮共指消解（MRCR）基准测试 [^5]）上表现不佳。为解决这一局限性，我们使用多样化数据集进行了额外的微调。详细的微调设置见附录 A.2。我们还在附录 A.3 中展示了使用不同总结数据集时总结头的泛化性能，并与其他类型的注意力头的得分分布进行了定量比较，并在附录 A.4 中可视化了不同类型注意力头的最终键值缓存分配。

表 1：MRCR 数据集上的准确率比较（驱逐方法使用 25% 键值缓存预算）。

<table><tbody><tr><td></td><td colspan="4">Qwen3-32B</td><td colspan="5">Qwen2.5-7B-Instruct-1M</td></tr><tr><td>Method</td><td>8k</td><td>16k</td><td>32k</td><td>64k</td><td>64k</td><td>128k</td><td>256k</td><td>512k</td><td>1M</td></tr><tr><td>FullKV</td><td>79.22</td><td>70.40</td><td>68.18</td><td>46.42</td><td>95.01</td><td>96.38</td><td>88.6</td><td>63.84</td><td>43.29</td></tr><tr><td>Minference <sup><a href="#fn:16">16</a></sup></td><td>-</td><td>-</td><td>-</td><td>-</td><td>97.11</td><td>95.43</td><td>82.21</td><td>57.39</td><td>43.87</td></tr><tr><td>AdaKV <sup><a href="#fn:4">4</a></sup></td><td>26.45</td><td>14.7</td><td>15.88</td><td>12.47</td><td>28.34</td><td>29.56</td><td>21.99</td><td>15.28</td><td>10.98</td></tr><tr><td>DuoAttention <sup><a href="#fn:17">17</a></sup></td><td>76.19</td><td>59.17</td><td>60.36</td><td>28.37</td><td>85.80</td><td>89.82</td><td>73.78</td><td>39.10</td><td>24.73</td></tr><tr><td>HeadKV <sup><a href="#fn:3">3</a></sup></td><td>78.16</td><td>65.90</td><td>65.72</td><td>34.90</td><td>68.52</td><td>74.81</td><td>66.98</td><td>44.36</td><td>28.90</td></tr><tr><td>Ours</td><td>77.05</td><td>68.22</td><td>62.02</td><td>40.13</td><td>85.09</td><td>87.19</td><td>83.29</td><td>48.86</td><td>34.16</td></tr></tbody></table>

**MRCR** MRCR 基准测试 [^5] 测试模型从长多轮对话中检索信息的能力。如表 1 所示，在使用思维链（CoT）推理的 Qwen3-32B 上，SGD-KV 和 HeadKV 都显著优于 DuoAttention，表明对于复杂推理任务，细粒度预算分配比注意力头的二元分类更有效。对于微调后的 Qwen2.5-7B-1M 模型，SGD-KV 始终优于其他最先进的头级分配方法，如 HeadKV 和 AdaKV。虽然 DuoAttention 在较短长度上表现强劲，但我们的细粒度分配策略在上下文增长时证明更优，在 128K token 以上超越 DuoAttention，并在 100 万 token 规模上展示了最稳健的性能。这突显了在超长上下文中细致的注意力头优先级排序的重要性日益增加。

表 2：ETHIC 基准测试的性能比较。"AT"、"OG" 和 "RC" 分别代表归因、组织和回忆子任务，"Avg." 代表平均性能。

<table><tbody><tr><td></td><td colspan="4">Qwen2.5-7B-Instruct-1M</td><td colspan="4">Qwen3-32B</td></tr><tr><td>Method</td><td>AT</td><td>OG</td><td>RC</td><td>Avg.</td><td>AT</td><td>OG</td><td>RC</td><td>Avg.</td></tr><tr><td>Full KV</td><td>26.19</td><td>17.31</td><td>21.45</td><td>21.65</td><td>31.08</td><td>26.11</td><td>28.39</td><td>28.53</td></tr><tr><td>DuoAttention <sup><a href="#fn:17">17</a></sup></td><td>25.58</td><td>19.55</td><td>13.40</td><td>19.51</td><td>28.01</td><td>20.1</td><td>25.35</td><td>24.49</td></tr><tr><td>HeadKV <sup><a href="#fn:3">3</a></sup></td><td>26.46</td><td>15.48</td><td>20.67</td><td>20.87</td><td>30.90</td><td>25.61</td><td>28.05</td><td>28.19</td></tr><tr><td>SGD-KV</td><td>27.53</td><td>15.38</td><td>21.12</td><td>21.34</td><td>30.94</td><td>25.60</td><td>28.60</td><td>28.38</td></tr></tbody></table>

**ETHIC** 我们还使用 ETHIC 基准测试 [^6]，该测试的任务需要输入上下文的高信息覆盖率。表 2 中的结果表明，SGD-KV 在两个模型上都达到了最先进的性能。值得注意的是，仅使用 25% 的键值缓存，我们在 Qwen3-32B 上的方法（28.38 平均值）的性能与完整键值基线（28.53 平均值）相当，比任何其他方法更有效地缩小了差距。相比 MRCR，方法在 ETHIC 上的性能差距较小，这可能归因于基础模型在这些高度复杂任务上的能力上限。此外，我们在附录 A.5 中展示了 BABILong [^18] 基准测试的结果。

## 5 消融研究：查询对 Token 选择的影响

表 3：MRCR 数据集上的准确率比较。粗体值表示超过表 1 中相应查询感知基线结果的得分。

| Mode | Method | 8k | 16k | 32k | 64k | 128k | 256k | 512k | 1M |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Query | HeadKV | 87.91 | 64.4 | 54.08 | 48.73 | 52.62 | 41.13 | 26.21 | 20.38 |
| Unaware | Ours | 93.5 | 85.55 | 73.02 | 70.94 | 77.56 | 71.06 | 44.38 | 33.20 |
| Proxy | HeadKV | 90.48 | 68.71 | 60.90 | 57.52 | 57.13 | 50.62 | 32.41 | 23.1 |
| Query | Ours | 97.19 | 89.67 | 82.90 | 82.62 | 83.96 | 80.65 | 50.00 | 32.24 |

我们的键值缓存压缩涉及两个阶段：头级预算分配和 token 级选择。token 选择步骤类似于 SnapKV [^14]，使用由最终观察窗口生成的累积注意力分数来识别重要 token。在本研究中，我们对这个观察窗口的选择进行消融，以理解其对性能的影响。我们定义了三种条件：查询感知（默认）：我们主要结果中使用的标准方法，其中最后 128 个 token（包括真实查询）指导 token 选择。查询无关：排除最终问题，使用前面上下文的最后 128 个 token 来指导选择。这模拟了压缩期间不知道具体查询的场景。代理查询：使用固定的、任务无关的提示——"将之前的文本分割成不相关或不一致的分块，并为每个分块选择关键词以供后续检索。"——作为最终查询的通用代理。

表 3 中呈现的结果表明，移除最终问题的指导会导致 SGD-KV 和 HeadKV 相比其查询感知性能出现显著的性能下降。然而，使用总结提示作为代理查询可大幅缓解这种性能损失，这表明总结任务诱导对语义显著信息的关注，使我们的诊断提示成为真实用户查询的有效且高效的代理。这一发现对于预先无法获得最终查询的应用特别有价值。最后，我们注意到在所有三种条件下，SGD-KV 始终优于 HeadKV，凸显了我们基于总结引导的头级分配策略的稳健性和优越设计。附录 A.6 提供了不同键值缓存预算下的额外消融研究，附录 A.7 提供了各种注意力头配置的消融研究。

## 6 结论

在这项工作中，我们超越了传统的、基于检索的启发式方法来识别专门的注意力头，引入了一个新的功能类别：总结头。我们提出了一个新颖的分块总结诊断任务来识别和量化这些注意力头，它们对层次化信息综合至关重要。我们由此产生的框架 SGD-KV 将这种功能理解整合到键值缓存管理过程中，在复杂的长文本基准测试上树立了新的最先进水平，同时将内存使用量减少了高达 75%。此外，我们的消融研究表明，通用总结提示可以作为 token 选择的高效代理查询，在最终问题不可用时缓解性能下降。通过证明可以识别和利用抽象推理角色，我们的工作为百万 token 时代更高效、更可解释的模型铺平了道路。

## References

## Appendix A 附录

### A.1 键值缓存预算分配与再分配

由于任务复杂性要求和最小性能下降的目标，我们采用相对较大的键值缓存预算，这可能导致极高重要性的注意力头出现 $S_{h}\cdot L\cdot H\cdot R>1$ 的情况。我们通过受注水算法启发的再分配算法来解决这个问题：

算法 1 总结感知的预算再分配

输入：所有注意力头 $h$ 的归一化注意力头重要性得分 $S_{h}$，$M$ 是中间序列长度
输出：所有注意力头的再分配预算分配 $\tilde{b}_{h}$

 使用公式 (6) 初始化所有注意力头的 $b_{h}$

 计算过量预算：$E=\sum{h:b_{h}>M}(b_{h}-M)$

 限制过度分配的注意力头：对所有 $h$ 执行 $\tilde{b}_{h}\leftarrow\min(b_{h},M)$

 按 $S_{h}$ 降序排列剩余注意力头

 将 $E$ 分配给具有可用容量的高得分注意力头

这种方法在维持预算约束的同时优先考虑高重要性的总结头，确保关键注意力机制获得足够的键值缓存分配以实现有效的长文本总结。

### A.2 微调详情

微调数据集。微调数据集包括：10K 合成 MRCR 样本、20K 合成 OpenAI GraphWalks 样本 [^19] 和 25K BABILong 微调样本 [^18]。为防止过拟合，我们加入了 10K 来自 Gutenberg 数据集 [^20] 的样本和 10K 来自 Llama-Nemotron-Post-Training-Dataset-v1.1 [^21] 的样本进行正则化。

微调配置。我们使用 Llama Factory 库 [^22] 作为框架对 Qwen2.5-7B-Instruct-1M [^1] 模型进行监督微调。我们使用全参数微调，余弦学习率调度，初始学习率为 $1.0\times 10^{-5}$，预热比率为 0.1，总批次大小为 128，总训练轮数为 2。为减少 GPU 内存，我们使用 flash attention [^23]、DeepSpeed stage 0 [^24] 和 Liger kernel [^25]。

基线方法。我们将 SGD-KV 与代表不同键值缓存优化方法的四个强基线进行比较：(i) DuoAttention [^17] 微调一个门控函数，将注意力头二元分类为检索头（接收完整键值缓存）和流式头（仅保留最近 token 和注意力锚定 token）。由于我们不在检索数据集上微调大语言模型，我们使用 R2 得分根据可用的键值缓存预算对注意力头进行二元划分。(ii) AdaKV [^4] 通过分析推理期间跨注意力头的 top-K 注意力值，开创了头级键值缓存预算分配。(iii) HeadKV [^3] 引入了检索推理头，为每个注意力头计算离线重要性得分，并根据这些得分按比例分配键值缓存预算。(iv) MInference [^16] 为每个注意力头离线确定最优注意力模式，并在推理期间根据分配的模式动态构建稀疏索引。为了与 DuoAttention 公平比较，我们调整了他们的二元分类方法，使用 R2 得分根据我们的键值缓存预算约束将注意力头划分为检索和流式类别，而不是进行微调。对于 MInference，由于我们直接使用 VLLM [^26] 获取结果，它总是与双分块注意力（DCA）[^27] 集成。

配置。对于所有基线方法，我们保留前 1024 个 token 作为注意力锚定，同时为 Qwen2.5-7B-1M 模型维持 1024 个最近 token 的上下文窗口。对于更大的 Qwen3-32B 模型，锚定大小和窗口大小都减少到 128 个 token。所有键值缓存分配都在重复键值值之前进行，这意味着键值缓存内存节省是建立在 GQA 之上的。我们还发现，如果在监督微调后为模型重新运行识别过程，使用新配置的 HeadKV 方法会获得更差的性能。因此，我们对 HeadKV、DuoAttention 和我们的方法使用了原始检查点的配置。

### A.3 总结头的稳定性和泛化性的定量分析

首先，我们研究总结头是否在不同数据集和任务之间表现出一致的模式。由于我们不施加硬阈值来将注意力头分类为"总结头"，我们遵循 HeadKV [^3] 的方法，为所有注意力头维护连续的重要性得分。

![Refer to caption](imgs/arxiv-2609-03235/img-002-sum_datasets.png)

图 2：使用不同数据集的总结头（左）和不同类型注意力头（右）之间的 IoU 得分比较。

为了定量评估分布一致性，我们按重要性得分降序对所有注意力头进行排序，并计算来自不同实验条件的排序列表之间的交并比（IoU）：

$$
\text{IoU}@k=\frac{|\mathcal{H}_{1}^{(k)}\cap\mathcal{H}_{2}^{(k)}|}{|\mathcal{H}_{1}^{(k)}\cup\mathcal{H}_{2}^{(k)}|}
$$

其中 $\mathcal{H}_{i}^{(k)}$ 代表排序 $i$ 中的前 $k$ 个注意力头。

图 2 展示了总结头识别的高度一致性。蓝色曲线显示了来自 Databricks Dolly 数据集 [^28] 的两个不相交的 100 样本子集之间的 IoU，达到了近乎完美的重叠（IoU > 0.9），表明数据集内的注意力头识别具有稳健性。跨数据集分析揭示了显著的泛化性：Dolly vs. DialogSum [^13]（橙色）、Dolly vs. SAMSum（绿色）和 DialogSum vs. SAMSum（红色）保持了高 IoU 得分，特别是对于排名靠前的注意力头。值得注意的是，基于对话的数据集（DialogSum 和 SAMSum）表现出更强的相似性，表明任务特定的注意力头专门化。

对于总结头的最终配置，我们使用来自 6 个数据集的平均得分：DialogSum 数据集 [^13]、SAMSum 数据集 [^29]、CNN/Dailymail 数据集 [^12]、极端总结（XSum）数据集 [^30]、Databricks Dolly 数据集 [^28] 的总结部分和 WikiLingua [^31] 数据集。

我们还将总结头与检索头和最近提出的 R2 头进行了比较。图 2 的右侧面板显示，虽然前 20% 的注意力头在各注意力头类型之间显著重叠，但 20-60% 百分位范围揭示了不同的偏好，证实了总结头捕获了超越简单检索机制的独特注意力模式。

### A.4 不同类型注意力头的可视化

![Refer to caption](imgs/arxiv-2609-03235/img-003-viz_qwen25.png)

图 3：DuoAttention（顶部）、HeadKV（中部）和我们的方法（底部）在 Qwen2.5-7B-Instruct-1M 模型中的注意力头得分混淆矩阵的可视化。Y 轴是注意力头的索引，共 4 个，X 轴是层的索引，共 28 个。

如图 3 所示，我们可视化了不同注意力头之间的键值缓存预算分配。由于我们在键值缓存条目重复之前驱逐它们，可视化显示了 4 行代表注意力头索引和 28 列代表层索引。R2 头和总结头在其键值缓存分布中表现出相似的模式，表明检索能力是我们总结头的基础能力，它同时包含简单检索机制和复杂信息聚合过程。R2 头和总结头之间也存在一些不同的模式，我们的方法为早期层分配了相对更多的预算，这些层对复杂推理和总结任务至关重要。这种分配策略被证明是关键的，因为当面对复杂查询时，模型可能无法在生成之前识别所有必要的 token。在这种情况下，像 HeadKV 这样的方法可能会无意中驱逐缺乏与查询直接表面级联接但对全面理解仍具有语义相关性的关键信息。

### A.5 BABILong 结果

我们还在 BABILong 基准测试 [^18] 上评估了这些方法，该测试专门设计用于测试大语言模型的检索和推理能力。如表 4 所示，尽管 HeadKV 使用类似的问题格式来识别 R2 头，但它与我们的总结头显示出可忽略的差异，并达到了与完整键值缓存模型相似的准确率。这进一步验证了我们总结头的泛化能力。此外，HeadKV 和我们的方法都优于 DuoAttention，表明当键值缓存预算对头级键值驱逐方法足够时，它们通常在相同的键值缓存约束下提供优于 DuoAttention 方法的性能。

表 4：使用微调后的 Qwen2.5-7B-Instruct-1M 在 BABILong 数据集（QA1 至 QA5 的平均值）上从 32K 到 1M 序列长度的不同方法之间的准确率比较。

| Method | KV Budget (%) | 32k | 64k | 128k | 256k | 512k | 1M |
| --- | --- | --- | --- | --- | --- | --- | --- |
| FullKV | 100 | 95.4 | 96.6 | 97.2 | 95.6 | 96.2 | 94.6 |
| DAC+Minference | \- | 95.8 | 96.2 | 97.6 | 96.0 | 87.2 | 76.6 |
| DuoAttention (static) | 25 | 89.2 | 92.8 | 92.0 | 95.6 | 88.4 | 88.2 |
| HeadKV | 25 | 94.8 | 96.0 | 96.6 | 95.8 | 96.0 | 94.2 |
| SGD-KV (Ours) | 25 | 94.4 | 95.8 | 96.6 | 95.6 | 95.8 | 94.2 |

### A.6 不同键值缓存预算下的性能

![Refer to caption](imgs/arxiv-2609-03235/img-004-kv_cache_capacity_all_ws.png)

图 4：不同键值缓存预算下 MRCR 数据集上的准确率比较。

图 4 中的结果展示了 SGD-KV 的稳健性能，它在几乎所有键值缓存预算下都始终超越 AdaKV 和 HeadKV。性能差距仅在极端情况下（键值缓存预算 <15% 或 >50%）缩小。此外，当缓存预算超过 50% 时，SGD-KV 和 HeadKV 都开始优于 MInference，特别是对于长度超过 256K 的上下文。这一发现与我们在 BABILong 基准测试上的结果一致，证实了在给定足够缓存的情况下，头级驱逐策略在相同预算约束下比 token 级方法（如 DuoAttention）更有效。由于时间和计算约束，我们省略了 DuoAttention（在 10%、15%、35% 预算）和 AdaKV（在 10%、15%、20%、30%、35% 预算）的一些结果。尽管如此，可用数据建立的趋势强烈表明这些省略不会改变我们的总体结论。
### A.7 头配置变体

在本节中，我们对总结头和 R2 头的不同配置进行了一系列实验，以评估两种类型的有效性。由于时间和计算资源的限制，我们省略了部分 1M 上下文长度的结果。然而，由于观察到的趋势在不同上下文长度上通常是一致的，缺少这些结果并不影响我们的整体结论。我们在表 5 中引入了一个额外的列——完整 KV 头（%），表示被授予访问完整 KV 缓存权限的注意力头的比例。

在表 5 的第一部分（顶部），我们报告了 DuoAttention 的总结头变体（记为 DuoAttention (Sum.)）的结果。在 DuoAttention 框架内，使用总结头的性能始终不如 R2 头。这表明 R2 头优先按检索能力对头进行排序，而总结头主要关注跨头的 KV 缓存细粒度分配。我们进一步评估了 DuoAttention (Sum., Reverse)，其中底部 75% 的头（总结分数较低）被分配完整 KV 缓存访问权限，而顶部 25% 仅保留对初始和最近 token 的访问。性能的大幅下降表明，限制高总结分数头的 KV 缓存远比限制低分数头更有害，从而验证了总结分数的信息性。

在表 5 的第二部分（中部），我们展示了 SGD-KV (Reverse) 的结果，其中 KV 缓存分配被反转。例如，原本分配 10% KV 缓存的头改为分配 90%。第三行显示，即使使用 $3\times$ KV 缓存，SGD-KV (Reverse) 的性能也显著差于 SGD-KV，进一步强调了基于分数的分配的重要性。我们还报告了 SGD-KV + HeadKV 的结果，该结果通过平均归一化的 R2 分数和总结分数获得。正如预期的那样，其性能介于 HeadKV 和 SGD-KV 之间。

在第二部分的最后一行，我们评估了 SGD-KV (thr)，其中总结分数低于平均值的头在重新分配前被设为零。该策略使缓存分配偏向高分头，产生更大比例的完整 KV 头。结果显示，在上下文长度达到 64k 时准确率有所提高，但在 128k 以上性能下降。这表明总结分数相对较低的头对于超长上下文建模仍然重要。

在表 5 的最后部分（底部），我们研究了在使用 GQA 的模型中利用总结分数来指导注意力分数聚合的效果。以 Qwen2.5-7B-Instruct-1M 模型为例：它有 28 个注意力头，但只有 4 个键值（KV）头，对应的组大小为 7。在计算总结分数时，我们为每个独立的注意力头获得一个分数，但这些分数必须聚合为每个 KV 头的单个分数。最直接的方法是取平均或取最大值。在我们的实验中，我们采用最大值，因为它始终以微小优势超过平均操作。

基于此，我们评估了三种新配置：

- Ipt., Max：将每个头的注意力分数乘以总结分数，然后在每个组内进行最大池化。
- Ipt., Mean：将每个头的注意力分数乘以总结分数，然后在每个组内进行平均池化。
- Ipt., Only：仅使用总结分数。例如，如果头 3 在一组 7 个头中具有最高的总结分数，那么所有 7 个头都继承头 3 的注意力分数。

如结果所示，所有三种方法都在不同程度上提高了性能。其中，Ipt., Max 在 8k 到 512k 上下文长度范围内实现了最佳整体准确率，表明将总结分数纳入注意力分数聚合对 GQA 模型是有益的。

表 5：在 OpenAI MRCR 数据集上使用微调的 Qwen2.5-7B-Instruct-1M，从 8K 到 512K 序列长度的不同方法准确率比较。

| 方法 | 完整 KV 头(%) | 8k | 16k | 32k | 64k | 128k | 256k | 512k |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| FullKV | 100 | 99.16 | 98.16 | 96.02 | 95.01 | 96.38 | 88.6 | 63.84 |
| DuoAttention (R2) | 25 | 97.09 | 93.65 | 88.78 | 85.80 | 89.82 | 73.78 | 39.10 |
| DuoAttention (Sum.) | 25 | 92.11 | 82.25 | 72.86 | 70.56 | 79.55 | 65.24 | 28.45 |
| DuoAttention (Sum., Reverse) | 75 | 45.62 | 14.13 | 12.75 | 8.5 | 5.69 | 5.96 | 6.26 |
| HeadKV | 0.0 | 82.27 | 70.31 | 67.18 | 68.52 | 74.81 | 66.98 | 44.36 |
| SGD-KV | 3.57 | 91.30 | 83.73 | 81.06 | 85.09 | 87.19 | 83.29 | 48.86 |
| SGD-KV (Reverse) | 0.0 | 47.21 | 17.31 | 15.85 | 11.31 | 8.21 | 8.62 | 8.61 |
| SGD-KV + HeadKV | 1.79 | 88.12 | 77.55 | 75.34 | 75.52 | 82.53 | 77.32 | 45.28 |
| SGD-KV (thr) | 16.96 | 95.51 | 89.62 | 82.49 | 85.43 | 86.24 | 70.03 | 32.22 |
| SGD-KV (Ipt., max) | 3.57 | 95.5 | 91.49 | 89.00 | 87.74 | 91.16 | 87.75 | 57.23 |
| SGD-KV (Ipt., mean) | 3.57 | 94.37 | 89.55 | 87.34 | 85.37 | 90.55 | 85.37 | 55.57 |
| SGD-KV (Ipt., only) | 3.57 | 95.71 | 86.35 | 86.38 | 87.30 | 90.63 | 82.09 | 49.91 |

[^1]: A. Yang, B. Yu, C. Li, D. Liu, F. Huang, H. Huang, J. Jiang, J. Tu, J. Zhang, J. Zhou, J. Lin, K. Dang, K. Yang, L. Yu, M. Li, M. Sun, Q. Zhu, R. Men, T. He, W. Xu, W. Yin, W. Yu, X. Qiu, X. Ren, X. Yang, Y. Li, Z. Xu, and Z. Zhang (2025) Qwen2.5-1m technical report. arXiv preprint arXiv:2501.15383. Cited by: §A.2, §1, §4.

[^2]: G. Comanici, E. Bieber, M. Schaekermann, et al. (2025) Gemini 2.5: pushing the frontier with advanced reasoning, multimodality, long context, and next generation agentic capabilities. External Links: 2507.06261, [Link](https://arxiv.org/abs/2507.06261) Cited by: §1.

[^3]: Y. Fu, Z. Cai, A. Asi, W. Xiong, Y. Dong, and W. Xiao (2024) Not all heads matter: a head-level kv cache compression method with integrated retrieval and reasoning. arXiv preprint arXiv:2410.19258. Cited by: §A.2, §A.3, §1, §2, §3.3, Table 1, Table 2.

[^4]: Y. Feng, J. Lv, Y. Cao, X. Xie, and S. K. Zhou (2024) Ada-kv: optimizing kv cache eviction by adaptive budget allocation for efficient llm inference. arXiv preprint arXiv:2407.11550. Cited by: §A.2, §1, §2, Table 1.

[^5]: OpenAI (2025) MRCR. Hugging Face. Note: [https://huggingface.co/datasets/openai/mrcr](https://huggingface.co/datasets/openai/mrcr) Accessed: \[2025-05\] Cited by: §1, §4, §4.

[^6]: T. Lee, C. Yoon, K. Jang, D. Lee, M. Song, H. Kim, and J. Kang (2024) ETHIC: evaluating large language models on long-context tasks with high information coverage. arXiv preprint arXiv:2410.16848. Cited by: §1, §4.

[^7]: G. Xiao, Y. Tian, B. Chen, S. Han, and M. Lewis (2024) Efficient streaming language models with attention sinks. In The Twelfth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=NG7sS51zVF) Cited by: §2.

[^8]: Z. Zhang, Y. Sheng, T. Zhou, T. Chen, L. Zheng, R. Cai, Z. Song, Y. Tian, C. Re, C. Barrett, Z. Wang, and B. Chen (2023) H2O: heavy-hitter oracle for efficient generative inference of large language models. In Thirty-seventh Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=RkRrPp7GKO) Cited by: §2.

[^9]: Z. Cai, Y. Zhang, B. Gao, Y. Liu, T. Liu, K. Lu, W. Xiong, Y. Dong, B. Chang, J. Hu, and X. Wen (2024) Pyramidkv: dynamic kv cache compression based on pyramidal information funneling. arXiv preprint arXiv:2406.02069. Cited by: §2.

[^10]: W. Wu, Y. Wang, G. Xiao, H. Peng, and Y. Fu (2025) Retrieval head mechanistically explains long-context factuality. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=EytBpUGB1Z) Cited by: §2.

[^11]: H. Tang, Y. Lin, J. Lin, Q. Han, D. Ke, S. Hong, Y. Yao, and G. Wang (2025) RazorAttention: efficient KV cache compression through retrieval heads. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=tkiZQlL04w) Cited by: §2.

[^12]: A. See, P. J. Liu, and C. D. Manning (2017) Get to the point: summarization with pointer-generator networks. In Proceedings of the 55th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), Vancouver, Canada, pp. 1073–1083. External Links: [Link](https://www.aclweb.org/anthology/P17-1099), [Document](https://dx.doi.org/10.18653/v1/P17-1099) Cited by: §A.3, §3.1.

[^13]: Y. Chen, Y. Liu, L. Chen, and Y. Zhang (2021) DialogSum: A real-life scenario dialogue summarization dataset. In Findings of the Association for Computational Linguistics: ACL-IJCNLP 2021, Online, pp. 5062–5074. External Links: [Link](https://aclanthology.org/2021.findings-acl.449), [Document](https://dx.doi.org/10.18653/v1/2021.findings-acl.449) Cited by: §A.3, §A.3, §3.1.

[^14]: Y. Li, Y. Huang, B. Yang, B. Venkitesh, A. Locatelli, H. Ye, T. Cai, P. Lewis, and D. Chen (2024) SnapKV: llm knows what you are looking for before generation. arXiv preprint arXiv:2404.14469. Cited by: §3.3, §5.

[^15]: Q. Team (2025) Qwen3 technical report. External Links: 2505.09388, [Link](https://arxiv.org/abs/2505.09388) Cited by: §4.

[^16]: H. Jiang, Y. Li, C. Zhang, Q. Wu, X. Luo, S. Ahn, Z. Han, A. H. Abdi, D. Li, C. Lin, Y. Yang, and L. Qiu (2024) MInference 1.0: accelerating pre-filling for long-context LLMs via dynamic sparse attention. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=fPBACAbqSN) Cited by: §A.2, Table 1.

[^17]: G. Xiao, J. Tang, J. Zuo, junxian guo, S. Yang, H. Tang, Y. Fu, and S. Han (2025) DuoAttention: efficient long-context LLM inference with retrieval and streaming heads. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=cFu7ze7xUm) Cited by: §A.2, Table 1, Table 2.

[^18]: Y. Kuratov, A. Bulatov, P. Anokhin, I. Rodkin, D. Sorokin, A. Sorokin, and M. Burtsev (2024) BABILong: testing the limits of llms with long context reasoning-in-a-haystack. In Advances in Neural Information Processing Systems, A. Globerson, L. Mackey, D. Belgrave, A. Fan, U. Paquet, J. Tomczak, and C. Zhang (Eds.), Vol. 37, pp. 106519–106554. External Links: [Link](https://proceedings.neurips.cc/paper_files/paper/2024/file/c0d62e70dbc659cc9bd44cbcf1cb652f-Paper-Datasets_and_Benchmarks_Track.pdf) Cited by: §A.2, §A.5, §4.

[^19]: OpenAI (2025) GraphWalks. Hugging Face. Note: [https://huggingface.co/datasets/openai/graphwalks](https://huggingface.co/datasets/openai/graphwalks) Accessed: \[2025-05\] Cited by: §A.2.

[^20]: S. Lahiri (2014) Complexity of Word Collocation Networks: A Preliminary Structural Analysis. In Proceedings of the Student Research Workshop at the 14th Conference of the European Chapter of the Association for Computational Linguistics, Gothenburg, Sweden, pp. 96–105. External Links: [Link](http://www.aclweb.org/anthology/E14-3011) Cited by: §A.2.

[^21]: A. Bercovich, I. Levy, I. Golan, et al. (2025) Llama-nemotron: efficient reasoning models. External Links: 2505.00949, [Link](https://arxiv.org/abs/2505.00949) Cited by: §A.2.

[^22]: Y. Zheng, R. Zhang, J. Zhang, Y. Ye, Z. Luo, Z. Feng, and Y. Ma (2024) LlamaFactory: unified efficient fine-tuning of 100+ language models. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 3: System Demonstrations), Bangkok, Thailand. External Links: [Link](http://arxiv.org/abs/2403.13372) Cited by: §A.2.

[^23]: T. Dao (2024) FlashAttention-2: faster attention with better parallelism and work partitioning. In International Conference on Learning Representations (ICLR), Cited by: §A.2.

[^24]: J. Rasley, S. Rajbhandari, O. Ruwase, and Y. He (2020) DeepSpeed: system optimizations enable training deep learning models with over 100 billion parameters. In Proceedings of the 26th ACM SIGKDD International Conference on Knowledge Discovery & Data Mining, KDD '20, New York, NY, USA, pp. 3505–3506. External Links: ISBN 9781450379984, [Link](https://doi.org/10.1145/3394486.3406703), [Document](https://dx.doi.org/10.1145/3394486.3406703) Cited by: §A.2.

[^25]: P. Hsu, Y. Dai, V. Kothapalli, Q. Song, S. Tang, S. Zhu, S. Shimizu, S. Sahni, H. Ning, Y. Chen, and Z. Wang (2025) Liger-kernel: efficient triton kernels for LLM training. In Championing Open-source DEvelopment in ML Workshop @ ICML25, External Links: [Link](https://openreview.net/forum?id=36SjAIT42G) Cited by: §A.2.

[^26]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. E. Gonzalez, H. Zhang, and I. Stoica (2023) Efficient memory management for large language model serving with pagedattention. In Proceedings of the ACM SIGOPS 29th Symposium on Operating Systems Principles, Cited by: §A.2.

[^27]: C. An, F. Huang, J. Zhang, S. Gong, X. Qiu, C. Zhou, and L. Kong (2024) Training-free long-context scaling of large language models. External Links: 2402.17463 Cited by: §A.2.

[^28]: M. Conover, M. Hayes, A. Mathur, J. Xie, J. Wan, S. Shah, A. Ghodsi, P. Wendell, M. Zaharia, and R. Xin (2023)Free dolly: introducing the world's first truly open instruction-tuned llm(Website) External Links: [Link](https://www.databricks.com/blog/2023/04/12/dolly-first-open-commercially-viable-instruction-tuned-llm) Cited by: §A.3, §A.3.

[^29]: B. Gliwa, I. Mochol, M. Biesek, and A. Wawer (2019) SAMSum corpus: a human-annotated dialogue dataset for abstractive summarization. In Proceedings of the 2nd Workshop on New Frontiers in Summarization, Hong Kong, China, pp. 70–79. External Links: [Link](https://www.aclweb.org/anthology/D19-5409), [Document](https://dx.doi.org/10.18653/v1/D19-5409) Cited by: §A.3.

[^30]: S. Narayan, S. B. Cohen, and M. Lapata (2018) Don't give me the details, just the summary! topic-aware convolutional neural networks for extreme summarization. ArXiv abs/1808.08745. Cited by: §A.3.

[^31]: F. Ladhak, E. Durmus, C. Cardie, and K. McKeown (2020) WikiLingua: a new benchmark dataset for cross-lingual abstractive summarization. In Findings of the Association for Computational Linguistics: EMNLP 2020, Online, pp. 4034–4048. External Links: [Link](https://aclanthology.org/2020.findings-emnlp.360), [Document](https://dx.doi.org/10.18653/v1/2020.findings-emnlp.360) Cited by: §A.3.
