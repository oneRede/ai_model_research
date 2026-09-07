---
sourceTitle: "Deep Thought Alignment: Trajectory-Level Latent Distillation for Video Reasoning"
sourceUrl: "https://arxiv.org/html/2608.16316v2"
sourceRequestedUrl: "https://arxiv.org/html/2608.16316v2"
sourceAdapter: "generic"
sourceCapturedAt: "2026-09-07T02:32:16.366Z"
sourceConversionMethod: "defuddle"
sourceKind: "generic/article"
sourceLanguage: "en"
title: "深度思维对齐：用于视频推理的轨迹级潜在蒸馏"
translatedAt: "2026-09-07"
targetLanguage: "zh-CN"
pipelineRunId: "20260907-103127"
pipelineSource: "translate/20260907-103127/works-ready/arxiv-2608-16316-translation.md"
sourceFigureCount: null
---# 深度思维对齐：用于视频推理的轨迹级潜在蒸馏

Ao Shen    Yongheng Zhang    Yinghui Li <sup>†</sup>    Manning Wang <sup>†</sup>    Di Yin    Xing Sun

###### 摘要

用于视频推理的大型多模态模型（Large Multimodal Models, LMMs）长期以来受到处理大量视觉信息所需的高计算成本的制约。这一困境促使研究者将大型模型的推理能力迁移到更小、更高效的模型中。在线策略蒸馏（On-Policy Distillation, OPD）通过沿学生模型生成的轨迹匹配输出 token 分布，提供了一个有前景的解决方案。然而，视频推理往往依赖于跨多个帧累积的证据。在这种情况下，输出级监督仅能捕获通过 token 预测表达的信息，无法直接约束推理过程中形成的潜在表示。为解决这一局限，我们提出 Latent-OPD（潜在空间在线策略蒸馏），它在 OPD 基础上增加了轨迹级潜在蒸馏。具体而言，我们的方法聚焦于每条轨迹末尾的位置，在该位置处隐藏状态有效地总结了累积的视觉证据和推理上下文。此外，我们引入了渐进式教师前瞻策略，将学生模型的中后层与逐步更深的教师层对齐。在六个视频推理基准上的实验表明，Latent-OPD 持续优于仅使用输出监督的 OPD。值得注意的是，在帧数有限、长视频或需要复杂证据聚合的任务场景中，改进尤为显著。这些结果确立了 Latent-OPD 作为帧高效视频推理的高效方法。

<sup>1</sup> Tencent Youtu Lab <sup>2</sup> Fudan University

lebronyhli@tencent.com

## 1 引言

> 我们知道的比我们能说出来的更多。（**隐性知识（Tacit knowledge）是 Michael Polanyi 提出的哲学概念，指我们能够理解和运用但难以用语言明确表达的知识**）
> 
> — Michael Polanyi

视频推理是多模态感知中一项关键但极具挑战性的能力，它支撑着从动态视觉流中进行时序事件理解、空间推理和知识获取 [^52] [^55] [^18] [^3] [^24]。与单帧图像理解不同，它要求模型处理大量时空信息，并提炼出稀疏但决定性的证据以支持多步决策。尽管近期的大型多模态模型（LMMs）通过更强的视觉-语言对齐和生成式推理大幅推进了这一能力 [^38] [^4] [^34] [^51] [^53]，但它们在推理过程中巨大的计算成本严重限制了实际部署。这一困境催生了将这些大规模模型的推理能力迁移到更小、更高效的对应模型中的迫切需求。

![Refer to caption](https://arxiv.org/html/2608.16316v2/fig1.png)

图 1：标准 OPD 与 Latent-OPD 的概念对比。(a) 标准 OPD 仅通过输出级 KL 散度传递监督，未利用教师的潜在特征。(b) Latent-OPD 在输出级 KL 散度的基础上补充了潜在蒸馏，对齐紧凑的隐藏状态以迁移内部推理表示。

为实现这种能力迁移，训练范式已从静态的结果级模仿转向轨迹级优化。在线策略蒸馏（OPD）已成为一个极具前景的解决方案，它沿着学生模型自生成的轨迹，将学生的输出 token 分布与教师的输出对齐 [^2] [^40]。在视觉领域，近期研究开始将 OPD 适配到不同形式的视觉监督中。[^49] 提出 Vision-OPD，通过区域到全局的在线策略自蒸馏，将这一思想扩展到细粒度图像理解。[^31] 提出 VA-OPD，通过比较有无细粒度视觉细节的教师评分来识别视觉关键 token，并相应地重新加权 rollout 级和 token 级蒸馏。[^21] 提出 Video-OPD，将在线策略密集监督应用于时序视频的语义建模。

然而，现有的视频推理 OPD 方法基于一个过于乐观的假设：它们预设复杂的时空证据可以完全通过输出词表分布来捕获。如图 1(a) 所示，标准 OPD 仅在输出层操作，通过最小化输出分布上的 KL 散度来监督学生模型生成的轨迹。因此，它忽略了教师模型在语言建模头之前的隐藏表示中蕴含的丰富潜在知识。这一局限呼应了本节开头强调的隐性知识观点：token 预测可能只揭示了支撑它们的内部表示的一小部分。在视频推理中，这些潜在状态沿生成轨迹编码了关键的时空证据和推理上下文。这激发了"深度思维对齐"（Deep Thought Alignment）的提出，即将 OPD 从输出分布扩展到轨迹级隐藏表示。虽然蒸馏这些隐藏状态能够有效迁移视频推理能力，但它引入了两个关键挑战。① 首先，密集的视觉 token 包含大量背景噪声和时间冗余，使得 token 级对齐既昂贵又嘈杂。② 其次，教师和学生模型之间的架构差异阻碍了直接的逐层对齐。这些挑战引出了一个核心问题："如何在异构模型之间高效迁移轨迹级隐藏表示，而不需要密集的视觉 token 对齐？"

为解决这个问题，我们提出潜在空间在线策略蒸馏（Latent-space On-Policy Distillation, Latent-OPD），这是一个用于视频推理中深度思维对齐的轨迹级潜在蒸馏框架。具体而言，如图 1(b) 所示，Latent-OPD 在标准输出级 KL 目标的基础上补充了潜在蒸馏分支。我们不对所有视觉或响应 token 进行密集对齐，而是从教师生成的轨迹中提取尾状态作为紧凑的全局锚点，这些锚点整合了视频证据和推理上下文。此外，我们采用渐进式教师前瞻映射，将学生的中后层与更深的教师层对齐，同时保留学生的顶层用于 token 策略优化和生成。

在六个综合视频推理基准上，Latent-OPD 持续优于标准 OPD。这些改进在低帧和中帧设置、复杂的长视频场景，以及需要跨帧证据聚合的高要求推理任务（如动作推理、空间推理和时序计数）中尤为显著。值得注意的是，即使使用更少的输入帧，Latent-OPD 也能匹配甚至超越使用更高帧数的标准 OPD 基线，这表明它更高效地利用了视觉证据，而非仅依赖高帧密度。

我们的主要贡献有三方面：

- 我们指出标准 OPD 在视频推理中的输出级瓶颈：最终 logit 监督改善了 token 偏好，但未能充分利用语言建模头之前的潜在时空表示。
- 我们提出 Latent-OPD，它使用稀疏的轨迹尾锚点和渐进式教师前瞻执行深度思维对齐，实现了异构架构之间的高效潜在迁移。
- 我们在六个视频推理基准上进行了广泛评估，展示了相对标准 OPD 的持续改进，以及在帧效率和长视频理解场景中的明显优势。

![Refer to caption](https://arxiv.org/html/2608.16316v2/fig2_1.png)

图 2：Latent-OPD 概览。(a) 在线策略输出蒸馏：使用教师 token 分布监督学生采样的轨迹。(b) 教师轨迹状态蒸馏：选择正确的教师 rollout 作为潜在锚点。(c) 潜在特征对齐：通过余弦距离将投影后的学生状态与所选层的教师状态对齐。

## 2 方法

我们提出潜在空间在线策略蒸馏（Latent-OPD），这是一个轨迹级蒸馏框架，在输出 token 偏好迁移的基础上，通过冻结教师的潜在状态监督进行补充，从而为 LMMs 中的复杂视频推理实现深度思维对齐。

### 2.1 概览

给定视频-问题输入 $x=(V,q)$，Latent-OPD 使用冻结教师 $\pi_{T}$ 训练学生策略 $\pi_{\theta}$。在输出流中，学生采样 $y^{S}\sim\pi_{\theta}(\cdot\mid x)$，教师在相同的学生访问前缀 $(x,y^{S}_{<t})$ 上提供 token 分布（图 2(a)）。在潜在流中，教师生成 $y^{T}\sim\pi_{T}(\cdot\mid x)$，生成的轨迹经过可靠性过滤以作为潜在锚点，然后 $z=[x;y^{T}]$ 在教师强制下被送入两个模型。我们随后仅对齐所选层对之间最终有效 token 的隐藏状态，避免对所有视频和响应 token 进行密集的隐藏状态匹配（图 2(b-c)）。关键的是，教师、过滤器和投影头仅在训练期间使用；推理阶段严格仅使用学生模型。

### 2.2 在线策略输出蒸馏

如图 2(a) 所示，给定输入 $x$，学生采样长度为 $L_{S}$ 的响应轨迹 $y^{S}\sim\pi_{\theta}(\cdot\mid x)$。然后，在每个解码步骤 $t$，学生和冻结的教师都在相同的前缀 $(x,y^{S}_{<t})$ 上进行评估，分别产生下一 token 分布 $p_{S}^{t}=\pi_{\theta}(\cdot\mid x,y^{S}_{<t})$ 和 $p_{T}^{t}=\pi_{T}(\cdot\mid x,y^{S}_{<t})$。利用这些配对分布，我们优化加权的 JSD 风格（Jensen-Shannon Divergence，Jensen-Shannon 散度）目标以获得有界且稳定的 token 级监督：

$$
\mathcal{L}_{\mathrm{OPD}}=\frac{1}{L_{S}}\sum_{t=1}^{L_{S}}\left[(1-\alpha)\mathrm{KL}(p_{S}^{t}\|m^{t})+\alpha\mathrm{KL}(p_{T}^{t}\|m^{t})\right],
$$

其中 $m^{t}=(1-\alpha)p_{S}^{t}+\alpha p_{T}^{t}$ 是插值混合分布，$\alpha\in(0,1)$ 控制教师侧权重。教师和学生共享相同的 tokenizer。

为提高效率，我们在学生的 top-$k$ token 支持集加上一个共享的尾部桶上近似此目标。具体而言，学生和教师在 top-$k$ 支持集之外的残余概率质量都累积到这个桶中，在不人为地重新归一化截断词表的情况下保留非 top-$k$ 密度。

### 2.3 教师轨迹状态蒸馏

由于输出蒸馏仅监督 softmax 后的行为，教师的内部多模态证据聚合在很大程度上未被迁移。为弥合这一差距，我们通过三个组件引入教师轨迹状态蒸馏分支：正确性过滤的轨迹锚点、稀疏尾状态投影和渐进式教师前瞻映射。

#### 正确性过滤的轨迹锚点

| Model | Frames | VSI-Bench | Video-MMMU | MMVU | MVBench | TempCompass | Video-MME | Avg. |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| LongVA-7B <sup>†</sup> | – | 29.2 | 23.9 | – | – | 56.9 | 52.6 | – |
| VILA-1.5-8B <sup>†</sup> | – | 28.9 | 20.8 | – | – | 58.8 | – | – |
| VILA-1.5-40B <sup>†</sup> | – | 31.2 | 34.0 | – | – | – | 60.1 | – |
| Video-UTR-7B <sup>†</sup> | – | – | – | – | 58.8 | 59.7 | 52.6 | – |
| LLaVA-OneVision-7B <sup>†</sup> | – | 32.4 | 33.8 | 49.2 | 56.7 | – | 58.2 | – |
| Kangaroo-8B <sup>†</sup> | – | – | – | – | 61.1 | 62.5 | 56.0 | – |
| Video-R1-7B <sup>†</sup> | 16 | 34.6 | 49.8 | 64.2 | 62.7 | 72.6 | 57.4 | 56.9 |
| Video-R1-7B <sup>†</sup> | 32 | 35.8 | 52.3 | 63.8 | 63.9 | 73.2 | 59.3 | 58.1 |
| Video-R1-7B <sup>†</sup> | 64 | 37.1 | 52.4 | 63.8 | 64.8 | 73.2 | 61.4 | 58.8 |
| Qwen3.5-9B-CoT | 16 | 29.4 | 41.2 | 61.6 | 51.8 | 66.6 | 51.0 | 50.3 |
| Qwen3.5-9B-CoT | 32 | 33.4 | 42.8 | 59.8 | 52.2 | 66.5 | 50.3 | 50.8 |
| Qwen3.5-9B-CoT | 64 | 27.9 | 44.0 | 61.6 | 52.0 | 66.5 | 48.5 | 50.1 |
| Qwen3.5-9B-SFT+GRPO | 16 | 47.2 | 59.8 | 65.9 | 60.7 | 72.2 | 60.3 | 61.0 |
| Qwen3.5-9B-SFT+GRPO | 32 | 50.0 | 60.3 | 66.6 | 60.7 | 72.2 | 61.6 | 61.9 |
| Qwen3.5-9B-SFT+GRPO | 64 | 52.6 | 59.7 | 67.2 | 60.8 | 72.2 | 64.6 | 62.9 |
| Vanilla OPD-9B | 16 | 47.0 | 61.0 | 70.6 | 64.7 | 72.2 | 59.2 | 62.5 |
| Vanilla OPD-9B | 32 | 48.8 | 60.4 | 71.7 | 65.0 | 71.6 | 60.7 | 63.0 |
| Vanilla OPD-9B | 64 | 51.9 | 64.4 | 73.6 | 64.5 | 70.5 | 64.7 | 64.9 |
| Latent-OPD-9B | 16 | 48.2 | 65.4 | 73.3 | 64.9 | 73.2 | 61.6 | 64.4 <sub>↑1.9</sub> |
| Latent-OPD-9B | 32 | 51.7 | 67.4 | 72.6 | 65.4 | 72.4 | 64.3 | 65.6 <sub>↑2.6</sub> |
| Latent-OPD-9B | 64 | 54.9 | 67.2 | 74.4 | 65.1 | 70.6 | 66.5 | 66.5 <sub>↑1.6</sub> |

表 1：在 16、32 和 64 帧预算下六个基准上的准确率（%）。<sup>†</sup> 表示先前工作中报告的结果；粗体标记每个基准和帧预算下的最佳 Qwen3.5-9B 结果。下标表示相对标准 OPD 的改进。

我们首先决定哪些教师轨迹应提供潜在监督。如图 2(b) 所示，对于每个输入 $x$，教师从原始视频-问题输入独立生成完整的推理轨迹 $y^{T}\sim\pi_{T}(\cdot\mid x)$。由于合理的推理过程仍可能导致错误答案，我们使用最终答案的正确性作为轻量级可靠性代理：对于真实答案 $y^{\star}$，$c_{T}=\mathbf{1}[\operatorname{Acc}(y^{T},y^{\star})=1]$，其中 $\operatorname{Acc}$ 表示应用于解析后最终答案的任务评估器；无标签样本从训练集中排除。经过此过滤步骤后，保留的序列 $z=[x;y^{T}]$ 用作隐藏状态对齐的共享输入。

#### 稀疏尾状态投影

给定保留的锚点后，我们接下来定位隐藏状态对齐应发生的位置。如图 2(c) 所示，对于保留的序列 $z=[x;y^{T}]$，我们通过冻结的教师和可训练的学生执行并行前向传递。令 $e$ 表示教师轨迹在 $z$ 中最终有效 token 的索引，例如最后一个非填充响应 token。由于因果解码器的尾状态可以关注完整的视频-问题上下文和之前的推理 token，它充当紧凑的轨迹摘要。因此，我们仅在此位置对齐隐藏状态，避免对完整多模态序列进行密集的 token 级匹配。

然后，对于每个选定的层对 $(l_{S}^{k},l_{T}^{k})$，我们提取位置 $e$ 处的学生和教师隐藏状态。由于两个模型可能具有不同的隐藏维度，学生状态通过可训练的线性投影头 $P_{k}$ 映射到教师的潜在空间。然后我们应用 $\ell_{2}$ 归一化：

$$
\hat{h}_{S}^{k}=\operatorname{norm}\left(P_{k}\left(h_{\theta}^{l_{S}^{k}}(z)_{e}\right)\right),\qquad\hat{h}_{T}^{k}=\operatorname{norm}\left(h_{T}^{l_{T}^{k}}(z)_{e}\right),
$$

其中 $\operatorname{norm}(u)=u/(\|u\|_{2}+\epsilon)$，$\epsilon>0$ 为一个小常数。轨迹级潜在目标最小化 $K$ 个选定层对上的平均余弦距离：

$$
\mathcal{L}_{\mathrm{traj}}=\frac{c_{T}}{K}\sum_{k=1}^{K}\left(1-\cos\left(\hat{h}_{S}^{k},\hat{h}_{T}^{k}\right)\right).
$$

这里，$c_{T}$ 充当不可靠轨迹的二元掩码。对于每个 minibatch，我们仅对保留的样本平均此损失，如果没有样本被保留，则设置 $\mathcal{L}_{\mathrm{traj}}=0$。

#### 渐进式教师前瞻映射

在选择尾状态作为对齐目标后，我们仍需决定应配对哪些学生和教师层。为构建方程 3 中的层对，我们采用非对称的教师前瞻映射，而非匹配相同的相对深度。令 $N_{S}$ 和 $N_{T}$ 为基于 1 索引的块索引下学生和教师的层数，用 $\mathcal{P}=\{(l_{S}^{k},l_{T}^{k})\}_{k=1}^{K}$ 表示选定的层对，其中 $l_{S}^{k}=1+\lfloor r_{S}^{k}(N_{S}-1)\rfloor$ 和 $l_{T}^{k}=1+\lfloor r_{T}^{k}(N_{T}-1)\rfloor$。我们选择相对深度使得 $r_{S}^{k}<r_{T}^{k}$，且生成的离散索引唯一并满足 $l_{S}^{1}<\cdots<l_{S}^{K}$ 和 $l_{T}^{1}<\cdots<l_{T}^{K}$，形成渐进映射，其中每个选定的学生层前瞻到更深的教师层。因此，学生的中后层（不包括最终层）暴露于更抽象的教师表示，而面向输出的学生层不受潜在损失约束。具体的层配置详见实验设置部分。

<table><tbody><tr><td>变体</td><td>16f</td><td>32f</td><td>64f</td></tr><tr><td>Vanilla OPD</td><td>59.20</td><td>60.70</td><td>64.70</td></tr><tr><td colspan="4">受控层映射</td></tr><tr><td>相同深度，固定学生层</td><td>59.81</td><td>63.85</td><td>65.11</td></tr><tr><td>固定偏移 <math><semantics><mrow><mo>(</mo><mrow><mo>+</mo> <mrow><mn>12.5</mn> <mo>%</mo></mrow></mrow><mo>)</mo></mrow> <annotation>(+12.5\%)</annotation></semantics></math></td><td>59.89</td><td>62.81</td><td>65.30</td></tr><tr><td>反向前瞻</td><td>59.89</td><td>63.33</td><td>65.93</td></tr><tr><td>单一尾部对 (<math><semantics><mrow><msub><mi>s</mi> <mrow><mn>75</mn> <mo>%</mo></mrow></msub> <mo>→</mo> <msub><mi>t</mi> <mrow><mn>100</mn> <mo>%</mo></mrow></msub></mrow> <annotation>s_{75\%}\!\to\!t_{100\%}</annotation></semantics></math>)</td><td>59.60</td><td>64.00</td><td>65.70</td></tr><tr><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> 最终层对</td><td>58.90</td><td>63.30</td><td>65.00</td></tr><tr><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> 早期层对</td><td>59.90</td><td>63.20</td><td>65.40</td></tr><tr><td colspan="4">表示/token 级控制</td></tr><tr><td>OPRD 风格蒸馏</td><td>59.70</td><td>63.85</td><td>65.78</td></tr><tr><td>密集 token 级隐藏知识蒸馏</td><td>59.20</td><td>63.10</td><td>66.10</td></tr><tr><td>低秩投影器 <math><semantics><mrow><mo>(</mo><mrow><mi>r</mi> <mo>=</mo> <mn>16</mn></mrow><mo>)</mo></mrow> <annotation>(r=16)</annotation></semantics></math></td><td>58.60</td><td>63.30</td><td>65.00</td></tr><tr><td>教师轨迹 SFT</td><td>59.96</td><td>63.78</td><td>65.70</td></tr><tr><td>反向 KL 输出蒸馏</td><td>60.60</td><td>62.90</td><td>65.70</td></tr><tr><td colspan="4">轨迹来源和锚点</td></tr><tr><td>无正确性过滤的轨迹锚点</td><td>59.10</td><td>63.50</td><td>65.10</td></tr><tr><td>独立教师/学生轨迹</td><td>60.30</td><td>63.40</td><td>65.20</td></tr><tr><td>共享学生生成轨迹</td><td>60.40</td><td>62.90</td><td>66.00</td></tr><tr><td>提示结束潜在锚点</td><td>59.60</td><td>62.90</td><td>64.90</td></tr><tr><td>答案结束潜在锚点</td><td>60.50</td><td>62.90</td><td>65.80</td></tr><tr><td>思考结束潜在锚点</td><td>60.22</td><td>63.67</td><td>65.22</td></tr><tr><td>Latent-OPD（我们的方法）</td><td>61.60</td><td>64.30</td><td>66.50</td></tr></tbody></table>

表 2：在 Video-MME 基准上评估层映射、表示和 token 级监督、轨迹来源以及锚点位置的消融研究。

### 2.4 训练目标与推理

在线策略输出蒸馏和教师轨迹状态蒸馏流通过统一目标进行联合优化。具体而言，生成组件锚定学生的输出分布，而潜在组件对齐其中间状态。总损失定义为：

$$
\displaystyle\mathcal{L}_{\mathrm{total}}
$$

$$
\displaystyle=\mathcal{L}_{\mathrm{gen}}+\operatorname{clip}_{\rho\operatorname{sg}(\lvert\mathcal{L}_{\mathrm{gen}}\rvert)}\left(\lambda_{g}\omega(\tau)\mathcal{L}_{\mathrm{traj}}\right),
$$
$$
\displaystyle\mathcal{L}_{\mathrm{gen}}
$$

$$
\displaystyle=\mathcal{L}_{\mathrm{OPD}}+\beta\mathcal{L}_{\mathrm{refKL}}+\lambda_{\mathrm{fmt}}\mathcal{L}_{\mathrm{format}},
$$

其中生成损失 $\mathcal{L}_{\mathrm{gen}}$ 聚合了核心 OPD 监督 $\mathcal{L}_{\mathrm{OPD}}$、参考策略 KL 惩罚 $\mathcal{L}_{\mathrm{refKL}}$ 和答案格式损失 $\mathcal{L}_{\mathrm{format}}$（分别由 $\beta$ 和 $\lambda_{\mathrm{fmt}}$ 加权）。潜在轨迹损失 $\mathcal{L}_{\mathrm{traj}}$ 由两个机制调节：在前 $\tau_{w}$ 步的线性预热因子 $\omega(\tau)=\min(1,\tau/\tau_{w})$，以及动态裁剪函数 $\operatorname{clip}_{b}(u)=u\cdot\min(1,b/(\lvert u\rvert+\epsilon))$，其中 $\epsilon>0$ 为一个小常数。这里，$\operatorname{sg}(\cdot)$ 分离裁剪预算；因此这种裁剪充当标量贡献上限而非梯度范数约束。

在推理期间，不再需要教师模型和投影头，部署的学生模型没有额外的计算开销。

## 3 实验

### 3.1 实验设置

实现细节：遵循 Video-R1 [^10]，我们的学生骨干网络（Qwen3.5-9B-Base [^39]）在 Video-R1 CoT 数据集上进行 SFT，然后在其 RL 数据集上进行 Latent-OPD 训练。作为教师，我们使用先前微调过的冻结 Qwen3.5-27B-Base [^39] 视频 CoT 模型。在潜在分支中，我们在层映射 $(s_{50\%}\!\to\!t_{75\%})$、$(s_{62.5\%}\!\to\!t_{87.5\%})$ 和 $(s_{75\%}\!\to\!t_{100\%})$ 处对齐最终有效 token 状态。我们将潜在损失权重设置为 0.01，包含 5% 的预热计划和生成损失 15% 的上限。与 Video-R1 一致，视频预处理涉及以 1 FPS 采样训练片段，并使用 $28\times 28$ 的 patch 大小对视觉输入进行 token 化。在评估期间，我们测试 16、32 和 64 帧。

基准和基线：遵循 Video-R1 评估协议，我们报告了六个公开视频推理基准上的准确率：VSI-Bench [^45]、Video-MMMU [^15]、MMVU [^56]、MVBench [^22]、TempCompass [^33] 和 Video-MME [^11]。比较的方法包括代表性的先前视频 LMMs，即 LongVA-7B [^50]、VILA-1.5-8B/40B [^28]、Video-UTR-7B [^48]、LLaVA-OneVision-7B [^20]、Kangaroo-8B [^30] 和 Video-R1-7B [^10]。我们额外在 Qwen3.5-9B-Base 上评估 CoT、SFT+GRPO、Vanilla OPD 和 Latent-OPD，其中标准 OPD 仅移除 Latent-OPD 的潜在轨迹分支。更多实现和基线细节详见附录 A。

### 3.2 主要结果

图 3：在 16 帧设置下，使用 Qwen3.5-4B 学生的标准 OPD 和 Latent-OPD 的准确率（%）。最后一组报告了六个基准的平均值。

表 1 展示了主要实验结果。基于表 1 的结果，我们有以下三个关键发现：

**发现一：后训练流程的一致性增益**。Latent-OPD 在所有 18 个基准/帧预算对上均优于 Qwen3.5-9B-CoT，在 16、32 和 64 帧下分别将六基准平均值提高了 $14.2$、$14.8$ 和 $16.4$ 个百分点。它还在相同帧预算下分别超越 Qwen3.5-9B-SFT+GRPO $3.4$、$3.7$ 和 $3.6$ 个平均百分点，并超越标准 OPD $2.0$、$2.6$ 和 $1.5$ 个平均百分点。除最终准确率外，Latent-OPD 在训练步数方面收敛更快：如图 5 所示，诊断曲线早期即与标准 OPD 分离并保持稳定。这些结果确认，所提出的潜在蒸馏提供了信息丰富的优化信号，同时在扩展的视觉上下文中稳健地扩展。

**发现二：长时序整合优势**。与标准 OPD 相比，最显著的增益出现在需要跨帧推理的任务上，特别是 Video-MMMU（高达 $+7.0$）和 Video-MME（高达 $+3.6$）。如 16 帧 Video-MME 细分（图 4）所示，在长视频（$+3.22$）和时序复杂领域如艺术表演（$+4.44$）和影视（$+3.89$）上改进最大。这一结果验证了轨迹尾对齐在成功整合分布式视觉证据方面的关键作用。

**发现三：帧效率提升**。Latent-OPD 每帧提取更丰富的信号，使其 16 帧平均值（$64.4\%$）轻松超越标准 OPD 的 32 帧性能（$63.0\%$）。同样，32 帧 Latent-OPD 在具有挑战性的集合上匹配或超越 64 帧基线，如 Video-MMMU、MVBench 和 TempCompass，表明潜在轨迹对齐不仅提高了准确性，也提高了帧利用效率。

### 3.3 在 4B 学生上的性能

除了 9B 设置，我们进一步在相同的六基准评估协议下评估 Latent-OPD 在更小的 Qwen3.5-4B-Base [^39] 学生上的表现。如图 3 所示，Latent-OPD 将 16 帧平均值从 $61.1\%$ 提升到 $62.5\%$。增益在推理密集型基准上尤为明显，如 Video-MMMU、MMVU 和 Video-MME。这一观察表明，轨迹级潜在信号信息量极高，即使学生模型的参数容量显著减少，也能成功迁移复杂的推理能力。

图 4：在 16 帧设置下 Video-MME 准确率（%），按 (a) 视频时长和 (b) 领域细分。

图 5：在 16 帧设置下扩展的 1,000 步诊断期间的 Video-MME 准确率（%）。

### 3.4 消融研究

表 2 在 Video-MME 上消融了三个关键组件：

受控层映射：为隔离教师前瞻，所有三对控制都将学生深度固定在 $50\%$、$62.5\%$ 和 $75\%$，仅改变教师深度。默认使用 $(s_{50\%}\!\to\!t_{75\%})$、$(s_{62.5\%}\!\to\!t_{87.5\%})$ 和 $(s_{75\%}\!\to\!t_{100\%})$；相同深度使用 $(s_{50\%}\!\to\!t_{50\%})$、$(s_{62.5\%}\!\to\!t_{62.5\%})$ 和 $(s_{75\%}\!\to\!t_{75\%})$；固定偏移使用 $(s_{50\%}\!\to\!t_{62.5\%})$、$(s_{62.5\%}\!\to\!t_{75\%})$ 和 $(s_{75\%}\!\to\!t_{87.5\%})$；反向前瞻使用 $(s_{50\%}\!\to\!t_{25\%})$、$(s_{62.5\%}\!\to\!t_{50\%})$ 和 $(s_{75\%}\!\to\!t_{62.5\%})$。层对数控制仅保留 $(s_{75\%}\!\to\!t_{100\%})$，添加 $(s_{100\%}\!\to\!t_{100\%})$，或向默认添加 $(s_{25\%}\!\to\!t_{50\%})$。在 16、32 和 64 帧设置中，默认映射一致优于所有变体，表明中后学生深度最受益于更深的教师状态，而邻近输出的深度仍致力于 token 策略优化。

表示和 token 级控制：我们评估了几个变体以系统验证我们的设计选择。首先，为验证我们的表示对齐策略，我们与密集 token 级隐藏知识蒸馏（KD）和 OPRD 风格基线 [^46] 进行比较，后者在学生 rollout 上使用相同深度对和归一化 MSE 密集匹配响应 token 表示。两个变体在所有帧预算下均持续表现不佳，确认我们的选择性状态匹配优于密集特征匹配。其次，用低秩投影器替换我们的默认线性映射产生次优结果，清楚地验证了我们完整投影器设计的合理性。第三，用反向 KL 蒸馏替换我们的输出级目标降低了性能，证明了我们 JSD 风格散度的明显优势。最后，在相同的正确教师轨迹上的标准 token 级 SFT 表现不佳，证明我们的增益源于利用潜在状态而非仅仅暴露于高质量推理过程。

轨迹来源和锚点：我们证明了对齐来源和锚点位置选择的合理性。首先，使用未过滤的轨迹锚点会降低性能，确认了正确性过滤的必要性。对于轨迹来源，从独立生成的学生和教师 rollout 对齐尾状态由于推理路径不匹配而表现次优。相反，将相同的学生生成轨迹传递给两个模型虽对齐了 token 位置，但未能利用教师的优越推理。Latent-OPD 通过向两个模型馈送相同的正确性过滤的教师轨迹来解决这个问题，确保位置匹配的目标反映教师的首选逻辑。最后，将监督锚点从我们默认的最终有效状态移至其他边界（提示结束、答案结束或思考结束）持续降低有效性。这些比较确认，将正确性过滤的教师轨迹与尾状态配对产生最具信息量的目标。

### 3.5 表示分析

图 6：在 16 帧 Video-MME 上从标准 OPD 到 Latent-OPD 的逐层教师对齐变化（$\Delta\mathrm{CKA}$）。蓝色表示与教师相似性增加，灰色表示相似性降低，星号标记直接监督的层。

![Refer to caption](https://arxiv.org/html/2608.16316v2/fig3.png)

图 7：需要对五个手工艺事件进行时序排序的 Video-MME 案例研究 (a)。标准 OPD 在所有三个帧预算下均失败 (b)，而 Latent-OPD 一致恢复正确的事件顺序 (c)。

为分析内部表示，我们在 16 帧 Video-MME 推理样本上计算不使用投影器的线性中心化核对齐（Centered Kernel Alignment, CKA），它衡量两层如何相似地组织同一组样本，值越高表示表示几何更相似。我们使用一对一相对深度匹配，将标准 OPD 和 Latent-OPD 与冻结教师进行比较，将每个学生层与相应深度百分比处的教师层配对。如图 6 所示，改进集中在深层学生层，在深层半部分实现平均 CKA 增长 $+0.108$，峰值增长 $+0.137$，而浅层几乎保持不变。这表明 Latent-OPD 主要将高级预言语推理状态拉近教师，而非广泛扰动低级早期视觉编码。CKA 分析的更多细节见附录 F。

### 3.6 案例研究

我们进一步检查了图 7 中一个代表性的 Video-MME 样本。问题要求模型恢复手工艺视频中五个事件的顺序：从中心开始、掌握曲线、处理小区域和错误、展示作品，以及分享创作。这是一个程序排序问题，因此正确答案依赖于保留事件链而非识别单个显著帧。标准 OPD 在所有三个帧预算下预测错误选项，其错误是合理的语言先验捷径，例如将"展示作品"放置得过早。相反，Latent-OPD 在所有帧下一致预测正确顺序 $(b)(c)(d)(a)(e)$。虽然这个案例并非独立证据，但它说明了定量分析所揭示的行为：对齐到正确的教师轨迹可以帮助学生为过程级视频推理形成更忠实的内部状态。
## 5 结论

在这项工作中，我们证明了有效的视频推理不仅依赖于输出 token 的偏好匹配，还依赖于在语言化之前组织稀疏视觉证据的潜在时空状态。我们提出了 Latent-OPD，通过紧凑的轨迹尾状态对齐和渐进式教师前瞻映射来增强在线策略蒸馏。在六个基准测试中，Latent-OPD 优于标准 OPD，尤其是在有限的帧预算下。这些结果支持深度思维对齐：蒸馏视频推理模型必须超越最终答案的模仿，转而迁移教师对事件、关系和时间结构的整合能力。通过将隐藏的推理轨迹转化为实用的监督信号，我们希望 Latent-OPD 为开发更具帧效率和可靠性的大型语言模型提供有效指导。

## 参考文献

## 附录

本附录记录了因篇幅限制而在正文中省略的实现细节，以便复现。A 节介绍了 Latent-OPD 的超参数和训练设置，包括训练和评估数据、公开基线、模型初始化、两阶段后训练方案、输出和潜在目标、教师轨迹生成、优化调度以及视频预处理。B 节报告了所有三个帧预算下的额外 4B 规模实验结果，C 节展示了相同评估协议下 Qwen3.5-27B 教师模型的结果。D 节提供了细粒度的 Video-MME 分析，包括按视频时长和领域的细分。E 节详细说明了消融实验的设置以及正文中测试的设计选择。F 节报告了一对一层对齐曲线背后的 CKA 协议。

## 附录 A 超参数与训练设置

#### 训练和评估数据

所有后训练数据遵循 Video-R1 [^10]。阶段 I（SFT）使用 Video-R1-CoT-165k 冷启动语料库，该语料库为混合的图像-视频数据池标注了思维链（Chain-of-Thought, CoT）推理过程，并移除了低质量或不一致的生成结果。阶段 II（RL/OPD）从相应的 Video-R1-260k 后训练集中采样。视频部分旨在增强时间理解能力，包括事件顺序、帧间依赖、运动和因果动态，而图像部分则提供互补的静态推理监督，如图表和 OCR 理解、数学和空间推理以及知识密集型视觉问答。由于大多数样本具有可验证的多项选择或数值答案，它们支持基于规则的正确性检查，用于在线策略优化以及在我们的潜在分支中保留教师轨迹。对于评估，我们遵循公开的 Video-R1 基准协议，在 VSI-Bench [^45]、Video-MMMU [^15]、MMVU [^56]、MVBench [^22]、TempCompass [^33] 和 Video-MME [^11] 上进行测试。我们在相同的 $16$ / $32$ / $64$ 帧输入预算下报告准确率，并且不将评估样本混入训练。

#### 基线

公开基线包括 LongVA-7B [^50]、VILA-1.5-8B 和 VILA-1.5-40B [^28]、Video-UTR-7B [^48]、LLaVA-OneVision-7B [^20]、Kangaroo-8B [^30] 以及 Video-R1-7B [^10]。我们另外实现了 Qwen3.5-9B ${}_{\text{CoT}}$、Qwen3.5-9B ${}_{\text{SFT+GRPO}}$、Qwen3.5-9B ${}_{\text{Vanilla OPD}}$ 和 Qwen3.5-9B ${}_{\text{Latent-OPD}}$，它们在相同的帧预算协议下进行评估。

#### 模型

学生模型从 Qwen3.5-9B-Base 视频 CoT 检查点初始化（文本隐藏维度 $4096$，$32$ 个文本层，全注意力间隔 $4$）。教师模型是通过微调 Qwen3.5-27B-Base $2{,}000$ 步得到的 Qwen3.5-27B 视频 CoT SFT 检查点（文本隐藏维度 $5120$，$64$ 个文本层，全注意力间隔 $4$）。教师前瞻配对中的所有层索引都对齐到 $4$ 的倍数，以与全注意力块对齐。

#### 两阶段后训练

阶段 I 是在 Video-R1 CoT 语料库上进行监督微调（SFT）。阶段 II 运行在线策略蒸馏，Latent-OPD 在此基础上添加了教师轨迹隐藏状态对齐的辅助损失。OPD 目标和潜在目标共享相同的输入批次，但使用不同的轨迹：OPD 遵循学生的推演（rollout），而潜在对齐使用保留的教师轨迹。它们的梯度分别累积，潜在损失作为辅助反向传播项应用，而不是作为策略梯度奖励。

#### 输出目标

JSD 风格的在线策略蒸馏，混合权重 $\alpha=0.5$，应用于学生选择的 top-$100$ token 支持集加上一个聚合的尾桶。参考策略 KL 权重 $\beta=0.04$。格式正则化权重为 $\lambda_{\text{fmt}}=0.05$。推演（rollout）对每个提示使用 $4$ 个采样完成，生成批次大小为 $8$。

#### 潜在目标

仅保留正确样本的过滤，正确性阈值 $1.0$，当没有标签可用时默认保留。三个教师前瞻层配对：$(s_{16},t_{48})$、$(s_{20},t_{56})$、$(s_{24},t_{64})$，对应相对深度 $(50\%,75\%)$、$(62.5\%,87.5\%)$、$(75\%,100\%)$。潜在权重为 $\lambda_{g}=0.01$，禁用 SFT 端和提示端的潜在分支。辅助损失在经过全秩跨架构投影头（每对约 $20.97$ M 参数，三对约 $62.9$ M 参数）后，使用余弦距离计算，沿隐藏维度归一化，并在缩放上限下限制为生成损失的 $15\%$。对潜在权重应用总步数 $5\%$ 的线性预热。

#### 教师轨迹生成

在训练循环中即时生成，最多生成 $512$ 个新 token，采样温度 $0.7$，top-$p$ $0.9$，带有答案结束的提前停止规则。每个批次为学生和教师的前向传播重用相同的教师轨迹，所有教师参数在 no\_grad 下冻结。

#### 优化与调度

阶段 I 使用带权重衰减和余弦学习率调度的 AdamW。阶段 II 使用相同的优化器，$\beta_{1}=0.9$，$\beta_{2}=0.95$，偏置和 LayerNorm 不进行衰减，梯度裁剪阈值为 $1.0$。主实验中学生模型总共训练 $300$ 步，每 $100$ 步保存一次检查点。

#### 视频预处理

训练片段以 $1$ FPS 采样，最多 $16$ 帧。视觉输入使用 $28\times 28$ 的块大小进行 token 化。每个样本的提示和视频预先 token 化一次，并在四次推演中重用。

| 模型 | 帧数 | VSI-Bench | Video-MMMU | MMVU | MVBench | TempCompass | Video-MME | 平均 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Vanilla OPD | 16 | 44.5 | 59.8 | 68.0 | 64.7 | 73.4 | 56.0 | 61.1 |
| Vanilla OPD | 32 | 46.8 | 60.9 | 68.2 | 65.5 | 73.7 | 60.3 | 62.6 |
| Vanilla OPD | 64 | 50.2 | 61.3 | 69.0 | 66.8 | 74.0 | 63.3 | 64.1 |
| Latent-OPD | 16 | 45.1 | 64.6 | 69.4 | 64.5 | 73.5 | 57.7 | 62.5 |
| Latent-OPD | 32 | 49.0 | 66.3 | 69.6 | 65.3 | 73.2 | 61.3 | 64.1 |
| Latent-OPD | 64 | 49.6 | 65.1 | 71.7 | 66.2 | 74.1 | 64.9 | 65.3 |

表 3：Qwen3.5-4B 在六个基准测试和三个帧预算下的准确率（%）。粗体标记了每个基准-预算对中 Vanilla OPD 和 Latent-OPD 之间的较优结果。

| 模型 | 帧数 | VSI-Bench | Video-MMMU | MMVU | MVBench | TempCompass | Video-MME | 平均 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Teacher 27B | 16 | 49.0 | 71.7 | 75.5 | 65.4 | 74.1 | 63.9 | 66.6 |
| Teacher 27B | 32 | 52.2 | 74.0 | 75.0 | 65.9 | 73.5 | 67.1 | 68.0 |
| Teacher 27B | 64 | 54.1 | 73.0 | 76.6 | 66.6 | 72.8 | 69.6 | 68.8 |

表 4：Qwen3.5-27B 教师模型在相同的 16、32 和 64 帧协议下在六个基准测试上的准确率（%）。教师模型通过 $2{,}000$ 步 SFT 获得；粗体标记每个基准的最佳帧预算。

## 附录 B 额外的 4B 规模结果

除了 9B 设置，图 3 展示了 Qwen3.5-4B 学生模型的 16 帧比较，表 3 将其扩展到所有三个帧预算。4B 学生模型遵循与 9B 实验相同的评估协议。Latent-OPD 持续提升平均得分，在 16 帧时从 $61.1\%$ 提升到 $62.5\%$，在 32 帧时从 $62.6\%$ 提升到 $64.1\%$，在 64 帧时从 $64.1\%$ 提升到 $65.3\%$。在 Video-MMMU、MMVU 和 Video-MME 上的改进表明，即使学生容量进一步减少，轨迹级潜在信号仍然有效。

## 附录 C 教师模型结果

作为背景，表 4 报告了 Qwen3.5-27B 教师检查点在相同的六基准、三帧评估协议下的结果。该教师不是现成的基础模型；它是通过在视频 CoT SFT 数据上微调 Qwen3.5-27B-Base $2{,}000$ 步获得的。

与表 1 中的 9B Latent-OPD 学生相比，教师在大多数基准上仍然更强，但差距适中。在六个基准上平均，教师在 16、32 和 64 帧时分别达到 $66.6\%$、$68.0\%$ 和 $68.8\%$，而 Latent-OPD 学生在相同帧预算下分别达到约 $64.4\%$、$65.6\%$ 和 $66.5\%$。因此，剩余的平均差距分别约为 $2.2$、$2.4$ 和 $2.3$ 个百分点。最大的残余差距出现在 Video-MMMU 上，27B 教师受益于更强的知识容量；相比之下，学生在 VSI-Bench、MVBench、TempCompass 和 Video-MME 上要接近得多。在 64 帧时，学生在 VSI-Bench 上甚至略微超过教师（$54.9\%$ vs. $54.1\%$），这表明 Latent-OPD 迁移了教师的大部分视频推理行为，同时保持了高效的 9B 规模推理。

## 附录 D Video-MME 细粒度结果

为了补充 3.2 节的聚合分析，我们报告了 2700 个问题验证集上的完整 Video-MME 细分结果。这些结果使用与实验相同的检查点和解码协议，在 16、32 和 64 个输入帧下比较标准 OPD 和 Latent-OPD。

图 8：Video-MME 按视频时长的准确率（%），在 16、32 和 64 帧预算下。Latent-OPD 在 16 帧设置下显示出最大的长视频增益。

图 9：Video-MME 按领域的准确率（%），在 16、32 和 64 帧预算下。最大的低帧和中帧增益出现在影视、艺术表演和生活记录领域。

| 时长 | 模型 | 16 | 32 | 64 |
| --- | --- | --- | --- | --- |
| 短 | Vanilla OPD | 68.33 | 71.22 | 77.00 |
|  | Latent-OPD | 71.00 | 77.00 | 76.89 |
| 中 | Vanilla OPD | 57.56 | 58.56 | 63.22 |
|  | Latent-OPD | 58.67 | 60.89 | 65.00 |
| 长 | Vanilla OPD | 51.78 | 52.22 | 53.89 |
|  | Latent-OPD | 55.00 | 55.00 | 53.11 |

表 5：Video-MME 按视频时长和帧预算的准确率（%）。粗体标记每种设置下标准 OPD 和 Latent-OPD 之间的较高结果。

| 领域 | 模型 | 16 | 32 | 64 |
| --- | --- | --- | --- | --- |
| 生活记录 | Vanilla OPD | 56.98 | 56.51 | 63.97 |
|  | Latent-OPD | 58.89 | 62.70 | 65.87 |
| 影视 | Vanilla OPD | 57.22 | 58.61 | 66.39 |
|  | Latent-OPD | 61.11 | 66.11 | 64.44 |
| 艺术表演 | Vanilla OPD | 59.17 | 61.11 | 63.33 |
|  | Latent-OPD | 63.61 | 64.44 | 64.72 |
| 知识 | Vanilla OPD | 63.21 | 66.17 | 66.67 |
|  | Latent-OPD | 64.94 | 68.77 | 67.65 |
| 多语言 | Vanilla OPD | 57.78 | 53.33 | 61.11 |
|  | Latent-OPD | 55.56 | 58.89 | 58.89 |
| 体育竞技 | Vanilla OPD | 57.11 | 59.33 | 62.67 |
|  | Latent-OPD | 59.11 | 58.00 | 60.89 |

表 6：Video-MME 按领域和帧预算的准确率（%）。粗体标记每种设置下标准 OPD 和 Latent-OPD 之间的较高结果。

综合来看，图 8-9 和表 5-6 从互补角度呈现了相同的模式。Latent-OPD 在学生必须将稀疏或时间分布的视觉证据压缩为全局推理状态时最有帮助：它在 16 帧下改善了长视频表现，增强了影视和艺术表演等过程导向领域的性能。同时，在 64 帧时较小或混合的增益阐明了该方法的边界条件。当视觉证据已经密集时，标准 OPD 可以通过观察更多帧来恢复部分缺失信息，因此潜在轨迹锚点的边际价值自然变小。

## 附录 E 消融实验设置细节

表 2 在共享的训练和评估方案下每次隔离一个设计选择。除非另有说明，所有变体都从相同的 9B SFT 初始化开始，使用 Video-R1 后训练数据，训练 $300$ 步，每个提示 $4$ 次采样推演，使用 $16$ 个训练帧，并在 Video-MME 上使用 $16$ / $32$ / $64$ 个输入帧进行评估。输出目标是主方法中使用的相同 JSD 风格 OPD 损失：在学生选择的 top-$100$ 支持集加上聚合的尾桶上评估，结合参考策略和格式正则化。标准 OPD 仅禁用潜在分支，而 Latent-OPD 添加了正确性过滤的教师轨迹、最后一个非填充响应 token 锚点、全秩投影头以及默认的教师前瞻配对 $(s_{50\%}\!\to\!t_{75\%})$、$(s_{62.5\%}\!\to\!t_{87.5\%})$ 和 $(s_{75\%}\!\to\!t_{100\%})$。

受控的层映射变体。层映射组将学生深度固定在 $50\%$、$62.5\%$ 和 $75\%$，仅改变教师侧。这保持了对齐状态的数量、投影头大小、潜在权重、正确性过滤器和损失上限不变，因此这些变体直接测试与每个学生状态配对的教师深度如何影响辅助信号。同深度（same-depth）使用 $(s_{50\%}\!\to\!t_{50\%})$、$(s_{62.5\%}\!\to\!t_{62.5\%})$ 和 $(s_{75\%}\!\to\!t_{75\%})$；固定偏移（fixed-offset）使用 $(s_{50\%}\!\to\!t_{62.5\%})$、$(s_{62.5\%}\!\to\!t_{75\%})$ 和 $(s_{75\%}\!\to\!t_{87.5\%})$；反向前瞻（reverse-lookahead）使用 $(s_{50\%}\!\to\!t_{25\%})$、$(s_{62.5\%}\!\to\!t_{50\%})$ 和 $(s_{75\%}\!\to\!t_{62.5\%})$。我们还包括配对数量控制：单尾（single-tail）变体仅保留 $(s_{75\%}\!\to\!t_{100\%})$，最终学生（final-student）变体添加 $(s_{100\%}\!\to\!t_{100\%})$，早期配对（early-pair）变体在默认映射中添加 $(s_{25\%}\!\to\!t_{50\%})$。这些控制将教师前瞻的效果与简单添加更多投影头或将监督移到最终学生层分离开来。

表示级和 token 级控制。OPRD 风格基线通过在学生在线策略推演上应用潜在监督，密集匹配所有响应 token 隐藏状态，使用同深度配对，并优化归一化 MSE，将表示级 OPD 适配到此设置。密集 token 级隐藏知识蒸馏（hidden KD）变体保留教师轨迹但对齐响应 token 隐藏状态而不是单个尾锚点，测试对视频而言更密集的隐藏匹配是否真正有帮助。低秩投影头变体用秩 $16$ 的瓶颈替换每个全秩 $4096\!\to\!5120$ 投影头，同时保持轨迹源和层配对不变。教师轨迹 SFT 基线使用与 Latent-OPD 相同的正确性过滤教师轨迹，但用教师响应上的下一 token 交叉熵（CE）替换隐藏状态对齐，当教师的最终答案不正确时屏蔽所有 token。最后，反向 KL 输出蒸馏变体改变输出目标，同时保持潜在分支可比。这些控制将所提出的稀疏潜在对齐与密集特征匹配、投影头容量缩减、简单暴露于正确的教师推理过程以及相近的输出级散度区分开来。

轨迹和锚点变体。源控制测试潜在目标是否既可靠又位置匹配。未过滤（unfiltered）变体将相同的教师生成轨迹输入两个模型，但保留不正确的教师答案。独立轨迹（independent-trajectory）变体让教师和学生在对齐尾状态之前分别生成完成，因此两个状态可能总结不同的推理路径。共享学生轨迹（shared-student-trajectory）变体通过将相同的学生完成输入两个模型来恢复位置对应，但教师状态随后基于教师未选择的路径。Latent-OPD 则将相同的正确性过滤教师轨迹输入两个模型，结合了位置对应与教师偏好的正确路径。锚点变体随后用提示端（prompt-end）、答案端（answer-end）或思考端（think-end）状态替换默认的最后一个非填充响应 token。默认锚点旨在学习完整的响应状态摘要，而不是中间的提示或思考状态表示：在教师读取了视觉证据、构建了推理链并到达有效响应的末尾之后，这个隐藏状态紧凑地总结了问题语义、时空证据、动作和事件顺序以及导致最终决策的推理上下文。相比之下，提示端状态是在响应形成之前收集的，答案端状态可能仅反映答案选择，而思考端状态可能错过从推理到答案的最终整合。它们较低的平均值因此支持默认设计：正确性过滤的教师轨迹在通过最终有效响应状态蒸馏时最有用，此时模型已将视频、问题和生成的推理上下文整合为全局摘要表示。
## 附录 F 额外的 CKA 分析

为支持表示分析，我们报告了用于生成一对一层对齐曲线的 CKA 协议。令 $H^{\mathrm{v}}_{s}$ 和 $H^{\mathrm{o}}_{s}$ 分别表示标准 OPD 和我们方法在学生层 $s$ 的轨迹尾隐藏状态（trajectory-tail hidden states），令 $T_{t}$ 表示在相同 $N$ 个样本上教师层 $t$ 的状态。在对样本进行中心化后，无投影器的线性 CKA（projector-free linear CKA）通过样本 Gram 矩阵计算：

$$
\operatorname{CKA}(H_{s},T_{t})=\frac{\langle\tilde{H}_{s}\tilde{H}_{s}^{\top},\tilde{T}_{t}\tilde{T}_{t}^{\top}\rangle_{F}}{\|\tilde{H}_{s}\tilde{H}_{s}^{\top}\|_{F}\,\|\tilde{T}_{t}\tilde{T}_{t}^{\top}\|_{F}+\epsilon}.
$$

由于该分数仅依赖于样本间相似性，它可以在不需要学习投影器的情况下比较 4096 维的学生状态和 5120 维的教师状态。我们避免在教师层上进行最大池化，而是将每个学生层 $s$ 匹配到相同相对深度的教师层：

$$
t(s)=\operatorname{round}(64s/32).
$$

绘制的增益为 $\Delta\operatorname{CKA}(s)=\operatorname{CKA}(H^{\mathrm{o}}_{s},T_{t(s)})-\operatorname{CKA}(H^{\mathrm{v}}_{s},T_{t(s)})$，其中星号标记直接监督的学生层 $s\in\{16,20,24\}$。

这种深度对齐设计提出了一个直接的问题：在相同的相对深度，学生表示在潜在对齐后是否更接近教师？答案集中在学生的后半部分。如图 6 所示，Latent-OPD 在深度达到或超过 50% 的学生层上产生了约 +0.108 的平均 CKA 增益，峰值增益约为 +0.137，而浅层几乎保持不变。这种模式与训练设计一致：监督层位于中后期区域，潜在目标仅应用于紧凑的轨迹尾状态。因此，辅助潜在目标不会广泛扰动局部视觉编码；它将高层预语言推理状态（high-level pre-verbal reasoning states）移向教师流形（teacher manifold）。

[^1]: A. Adhikari and M. Lapata Multimodal latent reasoning via predictive embeddings. arXiv preprint arXiv:2604.08065. 引用于：§4.

[^2]: R. Agarwal, N. Vieillard, Y. Zhou, P. Stanczyk, S. Ramos Garea, M. Geist, and O. Bachem On-policy distillation of language models: learning from self-generated mistakes. In International Conference on Learning Representations, Vol. 2024, pp. 21246–21263. 引用于：§1, §4.

[^3]: S. An, J. Lu, J. Dong, Q. Wang, Y. Li, W. Fei, Z. Yu, Z. Yuan, B. Liu, H. Wang, et al. Toward native multimodal modeling: a roadmap. arXiv preprint arXiv:2605.25343. 引用于：§1.

[^4]: S. Bai, Y. Cai, R. Chen, K. Chen, X. Chen, Z. Cheng, and L. D. et al. Qwen3-vl technical report. External Links: 2511.21631, [Link](https://arxiv.org/abs/2511.21631) 引用于：§1.

[^5]: W. Bousselham, H. Kuehne, and C. Schmid VOLD: reasoning transfer from llms to vision-language models via on-policy distillation. arXiv preprint arXiv:2510.23497. 引用于：§4.

[^6]: Z. Cheng, S. Leng, H. Zhang, Y. Xin, X. Li, G. Chen, Y. Zhu, W. Zhang, Z. Luo, D. Zhao, et al. Videollama 2: advancing spatial-temporal modeling and audio understanding in video-llms. arXiv preprint arXiv:2406.07476. 引用于：附录 F.

[^7]: Z. Deng, Y. Wang, Y. Liang, J. Du, Y. Yang, L. Fang, L. He, Y. Han, Y. Zhu, C. Miao, et al. A survey of multimodal models on language and vision: a unified modeling perspective. Data Mining and Machine Learning 1 (1), pp. 100001. 引用于：§4.

[^8]: X. Fan, H. H. Ong, D. Y. Wang, Z. Zhu, K. Sarkar, and K. Xu MatchLM2Lite: a scalable mllm-to-lite framework for reproduced content identification. arXiv preprint arXiv:2606.14786. 引用于：§4.

[^9]: H. Fei, S. Wu, W. Ji, H. Zhang, M. Zhang, M. Lee, and W. Hsu Video-of-thought: step-by-step video reasoning from perception to cognition. arXiv preprint arXiv:2501.03230. 引用于：§4.

[^10]: K. Feng and K. e. al. Gong Video-r1: reinforcing video reasoning in mllms. Advances in Neural Information Processing Systems 38, pp. 99114–99137. 引用于：附录 A, 附录 A, §3.1, §3.1.

[^11]: C. Fu, Y. Dai, Y. Luo, L. Li, S. Ren, R. Zhang, Z. Wang, C. Zhou, Y. Shen, M. Zhang, et al. Video-mme: the first-ever comprehensive evaluation benchmark of multi-modal llms in video analysis. In Proceedings of the IEEE/CVF conference on computer vision and pattern recognition, pp. 24108–24118. 引用于：附录 A, §3.1.

[^12]: Y. Gu, L. Dong, F. Wei, and M. Huang Minillm: knowledge distillation of large language models. In The twelfth international conference on learning representations, 引用于：§4.

[^13]: D. Hao, Z. Jin, C. Chen, and H. Lu Stabilizing on-policy distillation for mllm reasoning with global normalization. arXiv preprint arXiv:2606.09091. 引用于：§4.

[^14]: S. Hao, S. Sukhbaatar, D. Su, X. Li, Z. Hu, J. Weston, and Y. Tian Training large language models to reason in a continuous latent space. External Links: 2412.06769, [Link](https://arxiv.org/abs/2412.06769) 引用于：§4.

[^15]: K. Hu, P. Wu, F. Pu, W. Xiao, Y. Zhang, X. Yue, B. Li, and Z. Liu Video-mmmu: evaluating knowledge acquisition from multi-discipline professional videos. arXiv preprint arXiv:2501.13826. 引用于：附录 A, §3.1.

[^16]: J. Kang, S. Chen, M. Li, M. Liu, T. Wang, Z. Wei, Y. Zhang, Y. Hao, and Z. Wei LUT: latent utility training for visual reasoning. External Links: 2608.00743, [Link](https://arxiv.org/abs/2608.00743) 引用于：§4.

[^17]: J. Kuang, Y. Li, C. Wang, H. Luo, Y. Shen, and W. Jiang Express what you see: can multimodal llms decode visual ciphers with intuitive semiosis comprehension?. In Findings of the Association for Computational Linguistics: ACL 2025, pp. 12743–12774. 引用于：§4.

[^18]: J. Kuang, Y. Shen, J. Xie, H. Luo, Z. Xu, R. Li, Y. Li, X. Cheng, X. Lin, and Y. Han Natural language understanding and inference with mllm in visual question answering: a survey. ACM Computing Surveys 57 (8), pp. 1–36. 引用于：§1.

[^19]: B. Li, X. Sun, J. Liu, Z. Wang, J. Wu, X. Yu, H. Chen, E. Barsoum, M. Chen, and Z. Liu Latent visual reasoning. arXiv preprint arXiv:2509.24251. 引用于：§4.

[^20]: B. Li, Y. Zhang, D. Guo, R. Zhang, F. Li, H. Zhang, K. Zhang, P. Zhang, Y. Li, Z. Liu, et al. Llava-onevision: easy visual task transfer. arXiv preprint arXiv:2408.03326. 引用于：附录 A, §3.1.

[^21]: J. Li, H. Yin, and H. e. al. Xu Video-opd: efficient post-training of multimodal large language models for temporal video grounding via on-policy distillation. arXiv preprint arXiv:2602.02994. 引用于：§1, §4.

[^22]: K. Li, Y. Wang, Y. He, Y. Li, Y. Wang, Y. Liu, Z. Wang, J. Xu, G. Chen, P. Luo, et al. Mvbench: a comprehensive multi-modal video understanding benchmark. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 22195–22206. 引用于：附录 A, §3.1.

[^23]: Y. Li, C. Wang, and J. Jia Llama-vid: an image is worth 2 tokens in large language models. In European Conference on Computer Vision, pp. 323–340. 引用于：附录 F.

[^24]: Y. Li, J. Kuang, P. Xing, D. Liu, Y. Zhang, J. Dong, S. Guo, Y. Li, Q. Zhou, W. Jiang, et al. Cognitive mismatch in multimodal large language models for discrete symbol understanding. arXiv preprint arXiv:2603.18472. 引用于：§1.

[^25]: Y. Li, Z. Xu, S. Chen, H. Huang, Y. Li, S. Ma, Y. Jiang, Z. Li, Q. Zhou, H. Zheng, et al. Towards real-world writing assistance: a chinese character checking benchmark with faked and misspelled characters. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 8656–8668. 引用于：§4.

[^26]: Y. Li, Q. Zhou, Y. Li, Z. Li, R. Liu, R. Sun, Z. Wang, C. Li, Y. Cao, and H. Zheng The past mistake is the future wisdom: error-driven contrastive probability optimization for chinese spell checking. In Findings of the Association for Computational Linguistics: ACL 2022, pp. 3202–3213. 引用于：§4.

[^27]: H. Lin, K. Lv, X. Jiang, J. Tian, Z. Du, J. Ding, Q. Zhang, and H. Jin VISD: enhancing video reasoning via structured self-distillation. arXiv preprint arXiv:2605.06094. 引用于：附录 F.

[^28]: J. Lin, H. Yin, W. Ping, P. Molchanov, M. Shoeybi, and S. Han Vila: on pre-training for visual language models. In Proceedings of the IEEE/CVF conference on computer vision and pattern recognition, pp. 26689–26699. 引用于：附录 A, §3.1.

[^29]: D. Liu, J. Kuang, Y. Li, Y. Li, D. Yin, H. Cao, X. Sun, Y. Shen, H. Zheng, L. Lin, et al. TangramPuzzle: evaluating multimodal large language models with compositional spatial reasoning. arXiv preprint arXiv:2601.16520. 引用于：§4.

[^30]: J. Liu, Y. Wang, H. Ma, X. Wu, X. Ma, X. Wei, J. Jiao, E. Wu, and J. Hu Kangaroo: a powerful video-language model supporting long-context video input. International Journal of Computer Vision 134 (3), pp. 114. 引用于：附录 A, §3.1.

[^31]: R. Liu, X. Lv, G. Li, X. Zhu, Z. Wang, Z. Zhang, J. Chen, Z. Li, B. Li, J. Gao, et al. Visual-advantage on-policy distillation for vision-language models. arXiv preprint arXiv:2605.21924. 引用于：§1, §4.

[^32]: R. Liu, Y. Li, L. Tao, D. Liang, and H. Zheng Are we ready for a new paradigm shift? a survey on visual deep mlp. Patterns 3 (7). 引用于：§4.

[^33]: Y. Liu, S. Li, Y. Liu, Y. Wang, S. Ren, L. Li, S. Chen, X. Sun, and L. Hou Tempcompass: do video llms really understand videos?. In Findings of the Association for Computational Linguistics: ACL 2024, pp. 8731–8772. 引用于：附录 A, §3.1.

[^34]: J. Lu, J. Qin, L. Qiao, Y. Li, X. Dai, B. Ke, J. He, R. Qiao, D. Yin, X. Sun, et al. Youtu-llm: unlocking the native agentic potential for lightweight large language models. arXiv preprint arXiv:2512.24618. 引用于：§1.

[^35]: Y. Lu, Y. Song, W. Wang, L. Torresani, and T. Nagarajan Vited: video temporal evidence distillation. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pp. 8501–8511. 引用于：附录 F.

[^36]: X. Shen, Y. Wang, Y. Zhou, X. Shi, P. Zhao, Y. Wang, and J. Gu Efficient reasoning with hidden thinking. arXiv preprint arXiv:2501.19201. 引用于：§4.

[^37]: Y. Shi, S. Di, Q. Chen, and W. Xie Enhancing video-llm reasoning via agent-of-thoughts distillation. In Proceedings of the Computer Vision and Pattern Recognition Conference, pp. 8523–8533. 引用于：§4.

[^38]: K. Team, T. Bai, Y. Bai, Y. Bao, J. Cai, X. Cai, P. Cao, Y. Cao, Z. Chai, Y. Charles, et al. Kimi k3: open frontier intelligence. arXiv preprint arXiv:2607.24653. 引用于：§1.

[^39]: Q. Team Qwen3.5: accelerating productivity with native multimodal agents. External Links: [Link](https://qwen.ai/blog?id=qwen3.5) 引用于：§3.1, §3.3.

[^40]: K. Tian, S. Liu, Z. Yan, S. Xia, S. Dong, and Y. Wang Vicur: visual cues as recoverable privilege for multimodal on-policy distillation. arXiv preprint arXiv:2606.05718. 引用于：§1, §4.

[^41]: H. Wu, Y. Li, Y. Gao, F. Xu, F. Zhang, K. Wang, P. Zhao, Q. Wang, Y. Zhao, W. Wang, et al. RoboAlign-r1: distilled multimodal reward alignment for robot video world models. arXiv preprint arXiv:2605.03821. 引用于：§4.

[^42]: H. Xia, Z. Xiao, J. Zou, V. Ordonez, and H. Chen Perception before reasoning: dynamic latent reasoning for video understanding and question answering. External Links: 2608.04124, [Link](https://arxiv.org/abs/2608.04124) 引用于：§4.

[^43]: S. Xu, X. Li, H. Yuan, L. Qi, Y. Tong, and M. Yang Llavadi: what matters for multimodal large language models distillation. arXiv preprint arXiv:2407.19409. 引用于：§4.

[^44]: A. Yang, A. Li, B. Yang, B. Zhang, B. Hui, B. Zheng, and B. Y. et al. Qwen3 technical report. External Links: 2505.09388, [Link](https://arxiv.org/abs/2505.09388) 引用于：§4.

[^45]: J. Yang, S. Yang, A. W. Gupta, R. Han, L. Fei-Fei, and S. Xie Thinking in space: how multimodal large language models see, remember, and recall spaces. In Proceedings of the Computer Vision and Pattern Recognition Conference, pp. 10632–10643. 引用于：附录 A, §3.1.

[^46]: S. Yang, G. Zhu, B. Song, H. Wang, M. Xia, X. Zheng, Y. Ma, Z. Chen, W. Wang, J. Zhao, et al. OPRD: on-policy representation distillation. arXiv preprint arXiv:2606.06021. 引用于：§3.4, §4.

[^47]: H. S. Yoon, E. Yoon, J. Jang, S. Eom, J. W. Hong, M. Hasegawa-Johnson, Q. Dai, C. Luo, and C. D. Yoo Decomposed on-policy distillation for vision-language reasoning: steering gradients for visual grounding. arXiv preprint arXiv:2606.00564. 引用于：§4.

[^48]: E. Yu, K. Lin, L. Zhao, Y. Wei, Z. Zhu, H. Wei, J. Sun, Z. Ge, X. Zhang, J. Wang, et al. Unhackable temporal rewarding for scalable video mllms. arXiv preprint arXiv:2502.12081. 引用于：附录 A, §3.1.

[^49]: Q. Yuan, J. Lou, X. Yu, H. Lin, L. Sun, X. Han, and Y. Lu Vision-opd: learning to see fine details for multimodal llms via on-policy self-distillation. arXiv preprint arXiv:2605.18740. 引用于：§1, §4.

[^50]: P. Zhang, K. Zhang, and B. e. al. Li Long context transfer from language to vision. arXiv preprint arXiv:2406.16852. 引用于：附录 A, §3.1.

[^51]: Y. Zhang, Q. Chen, J. Zhou, P. Wang, J. Si, J. Wang, W. Lu, and L. Qin Wrong-of-thought: an integrated reasoning framework with multi-perspective verification and wrong information. In Findings of the Association for Computational Linguistics: EMNLP 2024, Y. Al-Onaizan, M. Bansal, and Y. Chen (Eds.), Miami, Florida, USA, pp. 6644–6653. External Links: [Link](https://aclanthology.org/2024.findings-emnlp.388/), [Document](https://dx.doi.org/10.18653/v1/2024.findings-emnlp.388) 引用于：§1.

[^52]: Y. Zhang, X. Liu, R. Tao, Q. Chen, H. Fei, W. Che, and L. Qin Vitcot: video-text interleaved chain-of-thought for boosting video understanding in large language models. In Proceedings of the 33rd ACM International Conference on Multimedia, pp. 5267–5276. 引用于：§1.

[^53]: Y. Zhang, Z. Liu, J. Zhu, S. Wang, X. Chen, H. Huang, J. Kuang, S. Chen, A. Shen, H. Wu, Q. Wang, Q. Zhang, J. Dong, W. Jiang, Y. Shen, H. Zheng, Y. Li, D. Yin, X. Sun, and P. S. Yu From chatbot to digital colleague: the paradigm shift toward persistent autonomous ai. External Links: 2606.14502, [Link](https://arxiv.org/abs/2606.14502) 引用于：§1.

[^54]: Y. Zhang, Z. Xu, H. Wu, Y. Li, D. Yin, X. Sun, and P. S. Yu Latent visual cache for video reasoning. External Links: 2607.02607, [Link](https://arxiv.org/abs/2607.02607) 引用于：§4.

[^55]: Y. Zhang, G. Yang, R. Hou, Q. Chen, Z. Liu, X. Liu, M. Zhang, Y. Hao, Z. Wei, H. Wu, L. Qin, P. Dai, Y. Li, D. Yin, and X. Sun Thinking in video: can video generators really reason about the real world?. External Links: 2607.17523, [Link](https://arxiv.org/abs/2607.17523) 引用于：§1.

[^56]: Y. Zhao, H. Zhang, L. Xie, T. Hu, G. Gan, Y. Long, Z. Hu, W. Chen, C. Li, Z. Xu, et al. Mmvu: measuring expert-level multi-discipline video understanding. In Proceedings of the Computer Vision and Pattern Recognition Conference, pp. 8475–8489. 引用于：附录 A, §3.1.

[^57]: Y. Zhong, Z. Hu, Y. Li, and L. Wang Rethinking chain-of-thought reasoning for videos. arXiv preprint arXiv:2512.09616. 引用于：附录 F.
