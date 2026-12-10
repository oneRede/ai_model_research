---
title: "扩展循环语言模型：深度上的正则化与效率"
titleEn: "Scaling Looped Language Models: Regularization and Efficiency in Depth"
sourceTitle: "Scaling Looped Language Models: Regularization and Efficiency in Depth"
arxivId: "2612.13385"
authors: ["Boyi Zeng", "Jianyu Wei", "Bo Yang", "Zekang Li", "Shijie Cao", "Zhouhan Lin", "Fuli Luo"]
sourceAuthor: "Boyi Zeng, Jianyu Wei, Bo Yang, Zekang Li, Shijie Cao, Zhouhan Lin, Fuli Luo（小米 LLM-Core；上海交通大学 LUMIA Lab）"
affiliations: ["小米 LLM-Core（LLM-Core Xiaomi）", "上海交通大学 LUMIA Lab"]
publishedAt: "2026-12-08"
sourcePublishedAt: "2026-12-08"
arxivUrl: "https://arxiv.org/abs/2612.13385"
sourceUrl: "https://arxiv.org/abs/2612.13385"
topics: ["循环语言模型", "混合专家", "深度升级", "自正则化", "参数高效", "token 高效", "智能体微调", "MiMiMo"]
tags: ["looped language models", "mixture-of-experts", "depth upcycling", "parameter sharing", "regularization", "data repetition", "agentic fine-tuning", "rollout efficiency", "HySparse2", "YOCO", "KV bridging", "KV reuse"]
type: "论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "arXiv HTML 全文（512 KB，18 页 PDF 对照）→ 8 张外链 SVG 采用自包含矢量原件、逐张栅格化目视核对标签；2 张内联 foreignObject 图（Fig 2、A.1）改由 PDF 300 dpi 裁切并逐张目视核对（面板标号、层号、图例齐全）；3 张表按 colspan 展开重建（11/13/13 列）且数字经多重集比对与原文一致；补回 Defuddle 丢失的 §1 三条要点与 3 条作者脚注；12 处行内公式逐条核 → 逐节完整翻译"
sourceFigureCount: 10
pipelineRunId: "20261210-arxiv-2612-13385"
pipelineSource: "translate/20261210-arxiv-2612-13385/works-ready/arxiv-2612-13385-translation.md"
---

# 扩展循环语言模型：深度上的正则化与效率

> 原文：[Scaling Looped Language Models: Regularization and Efficiency in Depth](https://arxiv.org/abs/2612.13385)
> 作者：Boyi Zeng、Jianyu Wei、Bo Yang、Zekang Li、Shijie Cao、Zhouhan Lin、Fuli Luo（小米 LLM-Core；上海交通大学 LUMIA Lab）
> 发布：2026 年 12 月 8 日｜cs.CL｜arXiv v1（HTML 全文，18 页 PDF 对照）

**译者说明**：这是一篇完整论文，正文 7 节加 5 个附录。译稿逐节完整对译，与原文一一对应：50 个标题、10 张插图、3 张表、44 条参考文献（原样照抄，编号保持原文）。原文没有编号公式、没有代码块与算法块，行内公式 12 处（全部保留 LaTeX）。

关于插图：原文 10 张图分两种载体——8 张是外链 SVG（Fig 1、3–9），其中文字已由 LaTeX 转成字形路径、自包含且不依赖字体，译稿直接使用矢量原件；2 张（Fig 2、A.1）是内联 SVG，标签全在 `<foreignObject>` 的 MathML 里，脱离页面 CSS 单独渲染会丢掉全部标签，因此改由 PDF 以 300 dpi 裁切并逐张目视核对（面板标号、层号、图例齐全）。图内英文标注保留原文，图注逐句译出。

关于附录 E 的三张表：原文用合并单元格分组表头（`colspan`），译稿按展开后的网格重排为 markdown 表格，列数与原文一致（Table E.1 十一列、Table E.2 与 E.3 各十三列），不做任何删减或重排。

Boyi Zeng <sup>1,2,∗</sup> Jianyu Wei <sup>1</sup> Bo Yang <sup>1</sup> Zekang Li <sup>1</sup> Shijie Cao <sup>1</sup> Zhouhan Lin <sup>2</sup> Fuli Luo <sup>1,⋄,†</sup>

<sup>1</sup> 小米 LLM-Core　<sup>2</sup> 上海交通大学 LUMIA Lab

∗ 本工作在小米实习期间完成。⋄ 通讯作者。† 团队负责人。

![图 1. 700B 参数模型中的循环：参数高效、自正则化、token 高效。](imgs/arxiv-2612-13385/fig-01-teaser.svg)

Figure 1：在一个 700B 参数的模型里，循环是参数高效的、自正则化的，也是 token 高效的。图中是在智能体轨迹上对一个混合专家（MoE）模型做监督微调（SFT），轨迹最多被见过八次，共 87B token。（a）在等 FLOPs 下，为 22 层块加上第二遍执行的三种方式：模型循环（model loop）在两遍之间共享全部权重，深度升级（depth upcycling）什么都不共享，专家绑定循环（expert-tied loop）只共享专家。（b、c）专家绑定循环与无循环（vanilla）模型的对比。（b）训练损失与验证损失之差。（c）通过率，以及相对无循环模型每次轨迹（rollout）生成的 token 数。

###### 摘要

循环语言模型（looped language model）用共享权重把一个层块执行多次，从而在不增加参数的前提下增加计算深度。但到目前为止，受控研究都止步于数百亿参数。我们把循环扩展到基于 HySparse2 架构构建的 700B 参数混合专家（MoE）语言模型上：在其自解码器的一个 22 层块上加第二遍执行，在智能体轨迹上做微调，并把三种循环与无循环模型、以及"深度升级"（depth upcycling，给第二遍自己的该块副本）做对比。三种循环里最好的是**专家绑定循环**：它的两遍之间只共享专家；我们把带这种循环的 HySparse2 称为 MiMiMo。在这个规模上，循环是参数高效的：这种循环只给参数量增加 0.74%，却最终在所有模型里取得最低的验证损失与留出（held-out）损失，并在三个智能体基准上与增加 38% 参数的深度升级持平。它是自正则化的：在最多被见过八次的轨迹上，循环模型最终训练损失高于无循环模型，但验证损失低 11%，而且这个增益随重复次数增加而变大；在对更小模型做更重的训练时——即无共享权重的深度会过拟合的情形——循环反超深度升级。它还是 token 高效的：循环模型的通过率比无循环模型高 8.5 到 20.9 个百分点，而每次轨迹生成的 token 少 11% 到 36%。

## 1 引言

循环语言模型对每个 token 把一个层块执行数次，权重共享 [^6] [^21] [^12] [^1]。循环增加了计算深度——训练时和测试时都算——却不增加参数 [^28] [^11] [^44]。然而到目前为止，对循环模型的受控比较最多做到数百亿参数，而且这些模型大多是从头训练的 [^5] [^35] [^31] [^4] [^10]。还有两个问题没有答案：在一个大一个数量级的模型里该造哪一种循环；以及在这种模型所训练的智能体任务上，循环是否仍然划算。

我们把循环扩展到一个约 700B 参数的混合专家（MoE）语言模型上，它基于 HySparse2 架构 [^37] 构建，并在受控条件下比较三种循环；据我们所知，这是该规模上第一次对循环的受控研究。每种循环都对预训练模型自解码器的一个 22 层块加上第二遍执行，所有模型都在相同的长程智能体轨迹上微调（Figure 1）。三种循环的差别在于执行顺序，以及两遍之间共享什么（Figure 2b）。我们把它们与无循环模型、以及与深度升级做对比——深度升级同样加上第二遍，但给这一遍自己的权重；我们还在对更小模型做更重训练的情形下（继续预训练与从头训练）重复了这组对比。

循环怎么造很关键（第 3 节）：对整块做循环比对每一层就地重复泛化得更好；而在 700B 模型里，效果最好的循环是两遍之间只共享专家。我们把它称为**专家绑定循环**；下文所说"该循环"指的就是它。由此得到的架构 MiMiMo 把 HySparse2 注意力、自解码器上的循环、以及两遍之间绑定的专家三者结合起来（Figure 2a）。我们发现，在这个规模上循环在三个方面都划算：

- **参数高效（第 3 节）。** 该循环只给参数量增加 0.74%。在同等计算量下，深度升级为同样的第二遍增加了 38% 的参数；微调之后，循环在所有模型里取得最低的验证损失与留出损失，并以五十分之一的新增参数在三个基准上与深度升级持平（Figures 1a 与 5）。
- **自正则化（第 4 节）。** 循环仅凭其结构就起到正则化作用。高质量数据稀缺，因而会被反复训练；在最多被见过八次的轨迹上，循环最终训练损失高于无循环（vanilla）模型，但验证损失低 0.072（即 11%），而且增益随重复次数增大（Figures 1b 与 6）。起正则化作用的是共享，而不是深度：在对更小模型做更重的训练时，无共享权重的深度会过拟合，循环则反超深度升级（Figures 7 与 8）。
- **token 高效（第 5 节）。** 有了循环，模型用更少的 token 做更多的事。它解出的 DeepSWE 轨迹占 44.0%，而无循环模型是 23.0%，并在另外两个基准上领先，同时每次轨迹生成的 token 少 11% 到 36%（Figures 1c 与 9）。

## 2 实验设置

![图 2. MiMiMo 架构与我们对比的模型。](imgs/arxiv-2612-13385/fig-02-architecture.png)

Figure 2：MiMiMo 的架构，以及我们对比的模型。（a）MiMiMo 采用 HySparse2 的注意力布局，把自解码器的第 2–23 层执行两遍：箭头把第 23 层的输出送回第 2 层，两遍共享专家。去掉这个箭头就是无循环（vanilla）模型。交叉解码器通过 KV 桥接（蓝色）与 KV 复用（绿色）读取第二遍。（b）各个模型的层按执行顺序排列。一种颜色代表一组权重：再次出现的橙色格子表示同一组权重被再次执行，紫色表示另一份拥有自己权重的副本。层循环（layer loop）把每一层就地重复。模型循环、专家绑定循环与升级（upcycling）则把整块作为整体重复，它们的两遍分别共享全部权重、只共享专家、什么都不共享。加框的专家绑定循环就是 MiMiMo 的循环，也是正文中所说的"该循环"。

#### 基座模型。

我们研究一个约 700B 参数的 MoE 语言模型（每 token 约 24B 激活）共 47 层，编号 0–46，基于 HySparse2 架构 [^37]。前一半（第 0–23 层）是 YOCO 式设计 [^32] 的自解码器，除第 11 层和第 23 层两个全局层外，其余各处都是滑动窗口注意力。后一半（交叉解码器）不从自己的隐状态计算 key 和 value：其中的全局层用第 11 层和第 23 层的输入来构建它们（KV 桥接），其中的稀疏层则复用其下方全局层的 key 和 value（KV 复用；Figure 2a）。在 MoE 层里，路由器把每个 token 送到 384 个**专家**中的 8 个，而这些专家占据我们所循环的那些层里 98% 的参数。

#### 三种循环。

每种循环都从预训练模型出发，把第 2–23 层执行两遍，即每 token 执行 69 层而不是 47 层。三种循环的差别在于执行顺序与两遍之间共享什么（Figure 2b）。**层循环** [^10] 把块内每一层就地执行两次、权重相同，即 [^33] 的 Sequence 顺序。**模型循环**是标准的循环 Transformer：它把整块执行两次，第二遍读取第一遍的输出，两遍共享全部权重。这两者都不增加参数。**专家绑定循环**按模型循环的顺序执行，但两遍之间只共享专家。每一遍都各自拥有一层里其他一切的分内副本，比如注意力、路由器和归一化；两份副本都从预训练的该层出发，多出的这份副本给参数量增加 0.74%。在 700B 模型里专家绑定循环效果最好（第 3 节），所以我们主要报告它的结果。MiMiMo 就是带这种循环的 HySparse2 模型（Figure 2a；Figure A.1 展示了它的展开形态）。

#### 我们对比的模型。

有两个模型与各种循环从同一个预训练检查点出发。**无循环（vanilla）**模型没有第二遍。**深度升级**（下文简称**升级**）把升级（upcycling）[^20] 作用于深度：它复制第 2–23 层，并把两份副本分开训练，做法类似深度堆叠 [^7] 与深度上扩 [^19]。它以循环的顺序每 token 执行 69 层，但两遍之间不共享任何层权重，参数量多 38%。所有模型都在相同的训练 token 数下比较。

#### 在智能体轨迹上微调。

所有模型都用监督微调（SFT）训练，数据是来自 158 个来源的长程智能体轨迹（平均约 84K token），领域涵盖软件工程、设计、通用助理、计算机操作与研究。这类数据稀缺，因此数据配方让每个来源被训练一到八次。所有模型看到相同的样本、以相同顺序、用相同超参数。训练跑 87B token，我们在 27B、40B、54B、67B、87B token 处评估检查点；从 50B token 起，一个批次里 92% 的样本都是重复样本。层循环被提前停止，它最后一个检查点在 67B token 处。

#### 评测。

我们跑三个智能体基准：DeepSWE [^15]，113 个仓库级软件工程任务；AutomationBench [^30]，600 个业务流程任务；以及一个内部的特征需求基准，包含 167 个仓库里的 200 个任务。一次轨迹（rollout）是对一个任务的一次尝试；除通过率外，我们报告模型每次轨迹平均生成的 token 数（含推理）以及平均模型请求数。我们还测量没有任何模型训练过的轨迹上的损失。**验证**集包含来自训练来源的 8555 条未见轨迹，按配方训练其来源的次数分组（一次、2–3 次、4–6 次或 8 次）。**留出**集包含来自训练混合之外 36 个来源的 5047 条轨迹。损失是下一个 token 的交叉熵（自然对数），在一个集合的全部监督 token 上取平均。附录 A 和 B 给出细节，附录 E 给出完整结果。

#### 继续预训练与从头预训练。

另外两次训练对一个更小的模型做更重的训练，用的是重复文本：同族的一个 12 层模型（24B 参数）在 162B token 的网页与代码文本上训练，其中 85% 来自一个被读取约七次的高质量子集。**继续预训练**这一次从该模型的预训练检查点出发，**从头训练**这一次从随机初始化出发。第二遍覆盖第 1–6 层，循环的定义与 SFT 那次相同。继续预训练那次也训练了升级模型。从头训练那次没有可复制的已训练块，因此改为训练一个 **18 层模型**：它每 token 的 18 次层执行各有自己的权重，全部独立初始化。对这两次训练，我们报告在重复数据来源上、在其余来源上的验证损失，以及留出损失（附录 C）。

## 3 重复什么、共享什么

循环怎么造很关键。对整块做循环，比对每一层就地重复泛化得更好。在预训练模型里，只共享专家比共享全部权重的效果更好。以升级（它什么都不共享）五十分之一的新增参数，专家绑定循环最终取得所有模型里最低的验证损失与留出损失，并在各基准上与升级持平（Figures 3、4 与 5）。

![图 3. SFT 这次训练里，专家绑定循环在三种循环中泛化最好。](imgs/arxiv-2612-13385/fig-03-sharing.svg)

Figure 3：在 SFT 这次训练里，三种循环中专家绑定循环泛化最好，层循环最差。层循环在其 67B token 的检查点之后即停止。（a）验证损失。（b）留出损失。（c）DeepSWE 通过率。

![图 4. 继续预训练里，三种循环的排序与 SFT 一致。](imgs/arxiv-2612-13385/fig-04-design12.svg)

Figure 4：在继续预训练里，三种循环的排序与 SFT 那次一致。损失是与无循环模型之差；顶部标签标出重复数据已完整读过 2 次、4 次、6 次的位置。（a、b）在重复数据来源上、在其余来源上的验证损失。（c）留出损失。

#### 重复整块，而不是每一层。

层循环与模型循环以相同的权重、相同的算力执行相同的层同样的次数，差别只在执行顺序。在它最后一个检查点（67B token）上，层循环的验证损失比无循环模型低 0.027，是模型循环增益 0.053 的一半，并在三个基准上都落后，DeepSWE 上 22.7% 对 38.9%（Figure 3，Table E.1）。在 12 层模型两次训练的全部六个检查点上，模型循环的验证损失与留出损失也都领先层循环（Figure 4，Tables E.2 与 E.3）。

#### 在预训练模型里，只共享专家。

在 SFT 那次训练里，专家绑定循环的验证损失与留出损失在每个检查点上都低于模型循环（Figures 3a、b），并最终在三个基准上都领先，DeepSWE 上领先 6.8 个百分点（44.0% 对 37.2%；Figure 3c）。在继续预训练那次里，它的验证损失与留出损失同样在全部六个检查点上低于模型循环（Figure 4）。在从头训练那次，专家绑定循环每一遍的权重从独立的随机初始化出发，而不是从同一个预训练层出发，此时反而是模型循环最终领先，在重复数据来源上的验证损失低 0.016（Table E.3）。

![图 5. 以五十分之一的新增参数，循环的损失最低，并在基准上与升级持平。](imgs/arxiv-2612-13385/fig-05-match.svg)

Figure 5：在 SFT 这次训练里，循环最终损失低于升级，并在各基准上与升级持平，而新增参数只有它的五十分之一。（a）验证损失。（b）留出损失。（c）87B token 之后的通过率。

#### 以五十分之一的新增参数，循环的损失最低，并在基准上与升级持平。

升级加上了同样的第二遍、同样的算力，但什么都不共享：它把专家也给了第二遍，参数量增加 271B（38%），而循环增加 5.3B（0.74%），模型循环则不增加（Figure 1a）。从 40B token 起，循环在所有模型里验证损失最低、留出损失最低。87B token 之后它的验证损失是 0.571，升级是 0.573，模型循环是 0.582，无循环模型是 0.643；它的留出损失是 1.699，其余三者分别是 1.702、1.710 与 1.756。没有哪个基准能把循环与升级区分开：DeepSWE 上 44.0% 对 45.1%，AutomationBench 上 44.3% 对 44.8%，内部基准上 49.7% 对 47.2%。专家的第二份副本为升级换来更贴近训练数据的拟合——训练损失低 0.017——但在未见数据上没有任何收益。

## 4 循环是自正则化的

在重复数据上，循环起的是结构性正则器的作用：在 SFT 这次训练里，循环对训练数据的拟合不如无循环模型紧，但泛化更好，而且数据重复得越多，这个差距越大。起正则化作用的是共享，而不是深度：在对 12 层模型做更重的训练时，无共享权重的深度会过拟合，循环则反超升级（Figures 1b、6、7 与 8）。

重复之所以重要，是因为稀缺的高质量数据会被训练好几个轮次，而重复样本很容易被记住：重复几次之后，训练损失还在继续下降，而未见数据上的损失往往转为上升 [^13] [^25] [^39]。

### 4.1 在重复数据上微调时，循环拟合得更松，但泛化得更好

![图 6. SFT 那次训练里，循环对训练数据拟合得更松、泛化更好，数据重复越多差距越大。](imgs/arxiv-2612-13385/fig-06-marks.svg)

Figure 6：在 SFT 这次训练里，循环对训练数据的拟合不如无循环模型紧，但泛化更好，数据重复越多越是如此。（a）87B token 之后循环相对无循环模型的损失差，分别看在已见（训练过）样本与未见（验证）样本上，横轴是这些样本的来源被训练的次数。（b）循环相对无循环模型的验证增益，按来源被训练的次数分组。（c）留出损失；数值给出 27B 与 87B token 之后的差距。在（b）与（c）中，顶部标签标出当时被抽取的样本平均已被见过 2、3、4、5 次的位置。

#### 训练损失更高，验证损失更低。

87B token 之后，循环的训练损失比无循环模型高 0.014，但验证损失低 0.072（11%），留出损失低 0.057（3.2%）（Figures 1b 与 6c）。从 27B token 处的最低点起，无循环模型的验证损失上升了 0.082，而循环只上升 0.042（Figure 5a）。

#### 两个效应都随重复次数增强。

当许多样本还是新的时，循环的训练损失更低；随着重复样本在批次中占多数，它在大约 46B token 处上穿无循环模型（Figure 1b）。在另一次不让任何样本重复的 SFT 训练里，模型循环的训练损失直到最后都低于无循环模型（附录 D）。验证增益同样随重复次数增大：从 27B 到 87B token，在被训练八次的来源上它从 0.036 涨到 0.105，而在只训练一次的来源上只从 0.023 涨到 0.030（Figure 6b）。在已见与未见样本上的直接对比可以同时看到这两个效应（Figure 6a）：在被训练八次的来源上，循环在已见样本上的损失比无循环模型**高** 0.029，在未见样本上则低 0.089。

#### 在 SFT 那次训练里，专家绑定循环在三种循环中泛化最好。

87B token 之后，它的留出损失比无循环模型低 0.057，而模型循环是低 0.046（Figure 3b）；在被训练八次的来源上它的验证损失低 0.105，模型循环是低 0.090。另外两种循环同样起到正则化作用：每一个最终训练损失都高于无循环模型、验证损失都更低（Table E.1）。

### 4.2 在更重的训练下，循环反超深度升级

循环是靠它增加的深度起正则化作用，还是靠两遍之间共享的权重？一个同样深度但不共享权重的模型可以把两者分开：升级，或者在从头训练里的 18 层模型。在 SFT 这次训练里，升级的泛化几乎和循环一样好（第 3 节）。而在对 12 层模型做更重的训练时，无共享权重的深度过拟合了，循环则保住了它的增益。

![图 7. 继续预训练里，循环把升级甩在后面。](imgs/arxiv-2612-13385/fig-07-heavy.svg)

Figure 7：在继续预训练里，循环把升级甩在后面。（a、b）继续预训练这次训练，数值为相对无循环模型之差；顶部标签标出重复数据已完整读过 2 次、4 次、6 次的位置。（a）训练损失（51 步中心化均值）。（b）重复数据来源上的验证损失。（c）升级模型里两份专家副本之间的距离（相对其范数）：两份副本起初完全相同，在 SFT 那次训练里保持接近，在继续预训练里逐渐分开。循环只有一份副本。

#### 在继续预训练里，循环把升级甩在后面。

升级对训练数据的拟合越来越紧：重复数据每多读一遍，它的训练损失就比循环低得更多一些，最后低了 0.092（Figure 7a）。它在重复数据来源上的验证损失在前三遍读取中跟着循环走，之后开始爬升，最后比无循环模型高 0.020，而循环最后比无循环模型低 0.060（Figure 7b）。

#### 从头训练时，同样深度但没有共享权重就会过拟合。

18 层模型取得了远低于其他的训练损失：0.729，而循环是 0.851（Figure 8a）。但它在重复数据来源上的验证损失最后比无循环模型高 0.106，而三种循环最后都比无循环模型低 0.020–0.053（Figure 8b）。

![图 8. 从头训练时，同样深度但没有共享权重的模型过拟合，循环则保住了增益。](imgs/arxiv-2612-13385/fig-08-scratch.svg)

Figure 8：从头训练时，同样深度但不共享权重的模型过拟合，而各循环保住了自己的增益。（a、b）从头训练这次训练，数值为相对无循环模型之差；顶部标签标出重复数据已完整读过 2 次、4 次、6 次的位置。（a）训练损失（51 步中心化均值）。（b）重复数据来源上的验证损失。（c）每次训练结束时相对无循环模型的验证损失（对两次 12 层训练，是重复数据来源上的验证损失），给出的既有循环、也有同样深度但不共享权重的模型：SFT 与继续预训练中的升级，以及从头训练中的 18 层模型。

#### 过拟合程度与两遍权重之间的差距同步。

升级模型里的两份专家副本起初完全相同。SFT 训练之后它们只差 5.2%（Figure 7c），升级的验证损失最后只略高于循环；继续预训练之后它们差 79%，升级就落到无循环模型之上。从头训练时两遍是独立初始化的，18 层模型最终高出无循环模型最多（Figure 8c）。我们推测，第二遍是通过它的权重与第一遍权重之间的绑定起正则化作用的，而这个绑定正是循环在构造上保有的。

## 5 循环是 token 高效的

有了循环，700B 模型用更少的 token 做更多的事：它在三个基准上都通过更多任务，同时每次轨迹生成的 token 少 11% 到 36%（Figures 1c 与 9；Table E.1 给出全部通过率）。

![图 9. 循环的轨迹更短，在两者都能解出的任务上也是如此。](imgs/arxiv-2612-13385/fig-09-rollout.svg)

Figure 9：循环的轨迹更短，在两者都能解出的任务上也是如此。图中是无循环模型与 87B token 之后的循环；条形相对无循环模型。（a）每次轨迹生成的 token 数。（b）每次轨迹的模型请求数。（c）在两者都能解出的任务上，每次通过轨迹生成的 token 数。

#### 解出更多任务，且轨迹更短。

87B token 之后，循环解出 DeepSWE 轨迹的 44.0%，无循环模型是 23.0%；AutomationBench 上 44.3% 对 35.8%；内部基准上 49.7% 对 40.5%（Figure 1c）。而且它的轨迹更短：DeepSWE 上每次轨迹生成 83K token，无循环模型是 122K；AutomationBench 上 7.8K 对 8.8K；内部基准上 49K 对 77K，分别少 32%、11%、36%（Figure 9a）。

#### 每次轨迹的请求数更少。

在两个编码基准上，循环结束一次轨迹所需的模型请求数少约三分之一：DeepSWE 上每次轨迹 123 次，无循环模型 185 次；内部基准上 66 次对 103 次，而两者每次轨迹的长度大致相当（Figure 9b）。

#### 同样的任务，用更少的 token 解出。

在两者都能解出的任务上，循环的一次通过轨迹在 DeepSWE 上生成 70K token，无循环模型是 104K；AutomationBench 上 6.8K 对 8.0K；内部基准上 34K 对 54K：分别少 32%、14%、38%（Figure 9c）。

## 6 相关工作

#### 循环语言模型。

自 Universal Transformer [^6] 与 ALBERT [^21] 起，层就被跨深度共享。近期工作要么研究循环在计算上增加了什么 [^12] [^40] [^8] [^11] [^28] [^44]，要么把预训练模型转成循环模型 [^24] [^3]。PonderLM 与 PonderLM-2 [^42] [^41] 预训练的语言模型对每个 token 把整个模型跑不止一遍，并把每一遍的连续状态喂进下一遍的输入。一个反复出现的论点是：在深度上迭代可以代替在 token 里写出来的推理 [^28] [^11] [^44]；第 5 节里更短的轨迹与这一说法相符。共享层与循环式的 MoE 模型已经被从头训练过 [^5] [^35] [^10]，与 MiMiMo 最接近的是循环式的 YOCO 自解码器 [^31]。

#### 重复什么、共享什么。

[^33] 比较了共享层的 Sequence 顺序（1, 1, 2, 2, 3, 3）——也就是我们的层循环——与 Cycle 顺序（1, 2, 3, 1, 2, 3）——也就是我们的模型循环——并发现两者没有哪一个稳定更好；而在我们全部三次训练里（包括从头训练那次），我们发现 Cycle 顺序更好。[^1] 为每次重复加上低秩模块，这放松了两遍之间的绑定。在规模小得多的从头训练的 MoE 模型里，有人在层之间绑定专家、同时让注意力与路由器保持独立 [^17]，也有人在一个循环的两遍之间绑定专家、同时每一遍各有自己的注意力 [^36]。

#### 升级与模型生长。

升级用一个已训练的模型初始化一个更大的模型，最初是用稠密检查点初始化 MoE [^20]。在深度方向上，[^7] 发现把已训练的层堆叠成副本，在他们比较的各种生长算子中最好；而且整块重复比逐层就地复制更好——这正是我们在模型循环与层循环之间看到的排序。深度上扩复制预训练 LLM 的一个块并继续预训练 [^19]。

#### 循环作为正则化。

软权重共享 [^26] 与嵌入绑定 [^27] [^16] 是经典的结构性正则器。记忆化（memorization）随重复而增长，并且先于过拟合出现 [^2] [^34]。由循环导出的惩罚项会把不同块的权重拉近 [^28]。

## 7 结论

我们把循环语言模型扩展到 700B 参数，并在受控条件下比较了三种循环。在这个规模上效果最好的循环重复整块，并且两遍之间只共享专家；带这种循环的 HySparse2 就是 MiMiMo。在这个规模上循环是参数高效的：这种循环给参数量增加不到 1%，而在微调中最终取得的验证损失与留出损失都低于增加 38% 的深度升级，并在三个智能体基准上与它持平。它是自正则化的：在重复数据上微调时，循环模型对训练数据的拟合不如无循环模型紧，但泛化更好；而在对更小模型做更重的训练时——即无共享权重的深度会过拟合的情形——循环反超深度升级。它还是 token 高效的：循环模型通过更多智能体任务，同时每次轨迹生成的 token 更少。

## 参考文献

> 译者注：以下条目是原文的脚注式引用，为便于检索与核对，书目数据保持原文语言与写法不变（含 "Cited by:" 的章节定位）；正文中的 [^N] 上标与这里的编号一一对应。

[^1]: S. Bae, A. Fisch, H. Harutyunyan, Z. Ji, S. Kim, and T. Schuster Relaxed recursive Transformers: effective parameter sharing with layer-wise LoRA. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=WwpYSOkkCt), 2410.20672 Cited by: §1, §6.

[^2]: N. Carlini, D. Ippolito, M. Jagielski, K. Lee, F. Tramèr, and C. Zhang Quantifying memorization across neural language models. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=TatRHT_1cK), 2202.07646 Cited by: §6.

[^3]: T. Chen, H. Liu, Y. Zhang, S. Li, T. Pan, W. Lin, and J. Li UpLoop: upcycling large language models with gated loop. arXiv preprint arXiv:2610.25004. External Links: 2610.25004 Cited by: §6.

[^4]: Z. Chen, A. Vegesna, S. Dahal, and A. G. Wilson How model growth, recursion, and boundary operators influence scaling exponents. arXiv preprint arXiv:2609.19107. External Links: 2609.19107 Cited by: §1.

[^5]: R. Csordás, K. Irie, J. Schmidhuber, C. Potts, and C. D. Manning MoEUT: Mixture-of-Experts Universal Transformers. In Advances in Neural Information Processing Systems, Vol. 37, pp. 28589–28614. External Links: [Document](https://dx.doi.org/10.52202/079017-0897), 2405.16039 Cited by: §1, §6.

[^6]: M. Dehghani, S. Gouws, O. Vinyals, J. Uszkoreit, and Ł. Kaiser Universal Transformers. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=HyzdRiR9Y7), 1807.03819 Cited by: §1, §6.

[^7]: W. Du, T. Luo, Z. Qiu, Z. Huang, Y. Shen, R. Cheng, Y. Guo, and J. Fu Stacking your Transformers: a closer look at model growth for efficient LLM pre-training. In Advances in Neural Information Processing Systems, Vol. 37, pp. 10491–10540. External Links: [Document](https://dx.doi.org/10.52202/079017-0336), 2405.15319 Cited by: §2, §6.

[^8]: Y. Fan, Y. Du, K. Ramchandran, and K. Lee Looped Transformers for length generalization. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=2edigk8yoU), 2409.15647 Cited by: §6.

[^9]: W. Fedus, B. Zoph, and N. Shazeer Switch Transformers: scaling to trillion parameter models with simple and efficient sparsity. Journal of Machine Learning Research 23 (120), pp. 1–39. External Links: [Link](https://jmlr.org/papers/v23/21-0998.html), 2101.03961 Cited by: Appendix A.

[^10]: Z. Gao, Y. Chen, Y. Xiao, X. Yang, R. Tao, J. Zhou, and B. Dai Loop the Loopies!. arXiv preprint arXiv:2607.16051. External Links: 2607.16051 Cited by: §1, §2, §6.

[^11]: J. Geiping, S. McLeish, N. Jain, J. Kirchenbauer, S. Singh, B. R. Bartoldson, B. Kailkhura, A. Bhatele, and T. Goldstein Scaling up test-time compute with latent reasoning: a recurrent depth approach. In Advances in Neural Information Processing Systems, Vol. 38, pp. 46242–46293. External Links: [Document](https://dx.doi.org/10.52202/085713-1380), 2502.05171 Cited by: §1, §6.

[^12]: A. Giannou, S. Rajput, J. Sohn, K. Lee, J. D. Lee, and D. Papailiopoulos Looped Transformers as programmable computers. In Proceedings of the 40th International Conference on Machine Learning, Proceedings of Machine Learning Research, Vol. 202, pp. 11398–11442. External Links: [Link](https://proceedings.mlr.press/v202/giannou23a.html), 2301.13196 Cited by: §1, §6.

[^13]: D. Hernandez, T. Brown, T. Conerly, N. DasSarma, D. Drain, S. El-Showk, N. Elhage, Z. Hatfield-Dodds, T. Henighan, T. Hume, S. Johnston, B. Mann, C. Olah, C. Olsson, D. Amodei, N. Joseph, J. Kaplan, and S. McCandlish Scaling laws and interpretability of learning from repeated data. arXiv preprint arXiv:2205.10487. External Links: 2205.10487 Cited by: §4.

[^14]: H. Huang, D. Zhu, B. Wu, Y. Zeng, Y. Wang, Q. Min, and X. Zhou Over-tokenized Transformer: vocabulary is generally worth scaling. In Proceedings of the 42nd International Conference on Machine Learning, Proceedings of Machine Learning Research, Vol. 267, pp. 26261–26282. External Links: [Link](https://proceedings.mlr.press/v267/huang25bb.html), 2501.16975 Cited by: Appendix A.

[^15]: W. Huang, C. Lee, L. Tng, and S. Ge DeepSWE: measuring frontier coding agents on original, long-horizon engineering tasks. arXiv preprint arXiv:2607.07946. Cited by: Appendix B, §2.

[^16]: H. Inan, K. Khosravi, and R. Socher Tying word vectors and word classifiers: a loss framework for language modeling. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=r1aPbsFle), 1611.01462 Cited by: §6.

[^17]: M. Jaggi Tying the loop – tied expert layers in mixture-of-experts language models. arXiv preprint arXiv:2606.16825. External Links: 2606.16825 Cited by: §6.

[^18]: K. Jordan, Y. Jin, V. Boza, J. You, F. Cesista, L. Newhouse, and J. Bernstein Muon: an optimizer for hidden layers in neural networks. Note: Blog post External Links: [Link](https://kellerjordan.github.io/posts/muon/) Cited by: Appendix A.

[^19]: S. Kim, D. Kim, C. Park, W. Lee, W. Song, Y. Kim, H. Kim, Y. Kim, H. Lee, J. Kim, C. Ahn, S. Yang, S. Lee, H. Park, G. Gim, M. Cha, H. Lee, and S. Kim SOLAR 10.7B: scaling large language models with simple yet effective depth up-scaling. In Proceedings of the 2024 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies (Volume 6: Industry Track), Mexico City, Mexico, pp. 23–35. External Links: [Document](https://dx.doi.org/10.18653/v1/2024.naacl-industry.3), 2312.15166 Cited by: §2, §6.

[^20]: A. Komatsuzaki, J. Puigcerver, J. Lee-Thorp, C. Riquelme, B. Mustafa, J. Ainslie, Y. Tay, M. Dehghani, and N. Houlsby Sparse upcycling: training Mixture-of-Experts from dense checkpoints. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=T5nUQDrM4u), 2212.05055 Cited by: §2, §6.

[^21]: Z. Lan, M. Chen, S. Goodman, K. Gimpel, P. Sharma, and R. Soricut ALBERT: a lite BERT for self-supervised learning of language representations. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=H1eA7AEtvS), 1909.11942 Cited by: §1, §6.

[^22]: J. Liu, J. Su, X. Yao, Z. Jiang, G. Lai, Y. Du, Y. Qin, W. Xu, E. Lu, J. Yan, et al. Muon is scalable for LLM training. arXiv preprint arXiv:2502.16982. External Links: 2502.16982 Cited by: Appendix A.

[^23]: I. Loshchilov and F. Hutter Decoupled weight decay regularization. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=Bkg6RiCqY7), 1711.05101 Cited by: Appendix A.

[^24]: S. McLeish, A. Li, J. Kirchenbauer, D. S. Kalra, B. R. Bartoldson, B. Kailkhura, A. Schwarzschild, J. Geiping, T. Goldstein, and M. Goldblum Teaching pretrained language models to think deeper with retrofitted recurrence. In Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=PXVQTHYwgt), 2511.07384 Cited by: §6.

[^25]: N. Muennighoff, A. M. Rush, B. Barak, T. Le Scao, N. Tazi, A. Piktus, S. Pyysalo, T. Wolf, and C. Raffel Scaling data-constrained language models. In Advances in Neural Information Processing Systems, Vol. 36, pp. 50358–50376. External Links: [Document](https://dx.doi.org/10.52202/075280-2191), 2305.16264 Cited by: §4.

[^26]: S. J. Nowlan and G. E. Hinton Simplifying neural networks by soft weight-sharing. Neural Computation 4 (4), pp. 473–493. External Links: [Document](https://dx.doi.org/10.1162/neco.1992.4.4.473) Cited by: §6.

[^27]: O. Press and L. Wolf Using the output embedding to improve language models. In Proceedings of the 15th Conference of the European Chapter of the Association for Computational Linguistics: Volume 2, Short Papers, Valencia, Spain, pp. 157–163. External Links: [Link](https://aclanthology.org/E17-2025/), 1608.05859 Cited by: §6.

[^28]: N. Saunshi, N. Dikkala, Z. Li, S. Kumar, and S. J. Reddi Reasoning with latent thoughts: on the power of looped Transformers. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=din0lGfZFd), 2502.17416 Cited by: §1, §6, §6.

[^29]: N. Shazeer, A. Mirhoseini, K. Maziarz, A. Davis, Q. Le, G. Hinton, and J. Dean Outrageously large neural networks: the sparsely-gated Mixture-of-Experts layer. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=B1ckMDqlg), 1701.06538 Cited by: Appendix A.

[^30]: D. Shepard and R. Salimans AutomationBench. arXiv preprint arXiv:2604.18934. Cited by: Appendix B, §2.

[^31]: Y. Sun, L. Dong, T. Ye, S. Huang, J. Wang, and F. Wei Universal YOCO for efficient depth scaling. arXiv preprint arXiv:2604.01220. External Links: 2604.01220 Cited by: §1, §6.

[^32]: Y. Sun, L. Dong, Y. Zhu, S. Huang, W. Wang, S. Ma, Q. Zhang, J. Wang, and F. Wei You only cache once: decoder-decoder architectures for language models. In Advances in Neural Information Processing Systems, Vol. 37, pp. 7339–7361. External Links: [Document](https://dx.doi.org/10.52202/079017-0235) Cited by: §2.

[^33]: S. Takase and S. Kiyono Lessons on parameter sharing across layers in Transformers. In Proceedings of the Fourth Workshop on Simple and Efficient Natural Language Processing (SustaiNLP), Toronto, Canada (Hybrid), pp. 78–90. External Links: [Document](https://dx.doi.org/10.18653/v1/2023.sustainlp-1.5), 2104.06022 Cited by: §2, §6.

[^34]: K. Tirumala, A. H. Markosyan, L. Zettlemoyer, and A. Aghajanyan Memorization without overfitting: analyzing the training dynamics of large language models. In Advances in Neural Information Processing Systems, Vol. 35, pp. 38274–38290. External Links: [Document](https://dx.doi.org/10.52202/068431-2773), 2205.10770 Cited by: §6.

[^35]: S. Wang, G. Zhang, K. Luo, Y. Wu, S. Liu, J. Liu, W. Huang, S. Yan, and J. Li SMELT: scaling laws for compute-matched MoE looped Transformers. arXiv preprint arXiv:2609.01343. External Links: 2609.01343 Cited by: §1, §6.

[^36]: S. Wang, C. Ma, M. Hariri, D. Ganguly, W. Yang, X. Tong, Q. Liu, X. Han, and V. Chaudhary How to loop MoE: flatten the experts, untie the attention. arXiv preprint arXiv:2609.35751. External Links: 2609.35751 Cited by: §6.

[^37]: J. Wei, Y. Gao, Q. Zhang, S. Chen, Z. Tang, Y. Cheng, S. Zhou, Z. Jiang, Y. Song, H. Zhang, L. Zhao, B. Yang, G. Wang, S. Cao, and F. Luo HySparse2: hybrid sparse attention with two-level KV sharing. arXiv preprint arXiv:2609.26368. External Links: 2609.26368 Cited by: Figure A.1, Figure A.1, Appendix A, §1, §2.

[^38]: Z. Xie, Y. Wei, H. Cao, C. Zhao, C. Deng, J. Li, D. Dai, H. Gao, M. Xu, K. Yu, L. Zhao, S. Zhou, Z. Xu, Z. Zhang, W. Zeng, S. Hu, Y. Wang, J. Yuan, L. Wang, and W. Liang mHC: Manifold-Constrained Hyper-Connections. In Proceedings of the 43rd International Conference on Machine Learning, Proceedings of Machine Learning Research, Vol. 306, pp. 139786–139802. External Links: [Link](https://proceedings.mlr.press/v306/xie26aa.html) Cited by: Appendix A.

[^39]: F. Xue, Y. Fu, W. Zhou, Z. Zheng, and Y. You To repeat or not to repeat: insights from scaling LLM under token-crisis. In Advances in Neural Information Processing Systems, Vol. 36, pp. 59304–59322. External Links: [Document](https://dx.doi.org/10.52202/075280-2590), 2305.13230 Cited by: §4.

[^40]: L. Yang, K. Lee, R. D. Nowak, and D. Papailiopoulos Looped Transformers are better at learning learning algorithms. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=HHbRxoDTxE), 2311.12424 Cited by: §6.

[^41]: B. Zeng, H. Li, S. Song, Y. Wang, Z. Wang, Z. He, X. Wang, and Z. Lin PonderLM-2: pretraining LLM with latent thoughts in continuous space. In Proceedings of the 43rd International Conference on Machine Learning, Proceedings of Machine Learning Research, Vol. 306, pp. 153459–153482. External Links: [Link](https://proceedings.mlr.press/v306/zeng26l.html) Cited by: §6.

[^42]: B. Zeng, S. Song, S. Huang, Y. Wang, H. Li, Z. He, X. Wang, Z. Li, and Z. Lin PonderLM: pretraining language models to ponder in continuous space. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=UrM4MNRYZm) Cited by: §6.

[^43]: D. Zhu, H. Huang, Z. Huang, Y. Zeng, Y. Mao, B. Wu, Q. Min, and X. Zhou Hyper-Connections. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=9FqARW7dwB) Cited by: Appendix A.

[^44]: R. Zhu, Z. Wang, K. Hua, T. Zhang, Z. Li, H. Que, B. Wei, Z. Wen, F. Yin, H. Xing, et al. Scaling latent reasoning via looped language models. arXiv preprint arXiv:2510.25741. External Links: 2510.25741 Cited by: §1, §6.

## 附录 A 模型、循环与训练

#### 基座模型。

基座模型是一个混合专家（MoE）语言模型，约 700B 参数（708.9B，其中约 139B 在哈希 n-gram 嵌入表以及小的视觉、音频编码器里），每 token 约 24B 激活。它有 47 个 Transformer 层，编号 0–46，隐藏维度 4096。第 0 层是稠密 MLP。第 1–46 层是 MoE 层 [^29] [^9]，有 384 个路由专家（每 token 用到其中 8 个）和一个所有 token 都使用的专家。残差连接使用四条超连接（hyper-connection）流 [^43] [^38]，哈希的 2-gram 与 3-gram 嵌入 [^14] 在输入端加入，并在第 11 层和第 23 层再加一次。注意力遵循 HySparse2 [^37]（Figure A.1a）：第 0–23 层（自解码器）是滑动窗口层（窗口 512），只有第 11 层和第 23 层两个全局层例外。第 24–46 层（交叉解码器）不从自己的隐状态计算 key 和 value：其中三个全局层 29、35、41 用第 11 层和第 23 层的输入来构建，而每五个一组稀疏层复用其下方全局层的 key、value 与选中的 token。SFT 各次训练从 256K 上下文的预训练检查点出发。

![图 A.1. MiMiMo 的展开形态。](imgs/arxiv-2612-13385/fig-a1-unrolled.png)

Figure A.1：MiMiMo 展开后的形态。（a）把 Figure 2a 的模型展开：各层按执行顺序自底向上排列；注意力布局遵循 HySparse2 [^37]。第 2–23 层被执行两遍，第二遍读取第一遍的输出。每一遍计算自己的 key 和 value，而交叉解码器只读取第二遍：它的全局层用第 11 层或第 23 层在该遍中收到的输入来构建 key 和 value（KV 桥接），每组稀疏层则复用其下方全局层的 key、value 与选中的 token（KV 复用）。（b）一层的两遍使用同一套路由专家。层内其他一切每遍各存在一份；这些副本中只画出了注意力与路由器。

#### 专家绑定循环。

对第 2–23 层的第二遍执行以第一遍的输出为输入。两遍共享每层的路由专家。每一遍各自拥有层内其他一切：注意力、路由器、所有 token 都用的那个专家、进出专家潜空间的投影、归一化，以及残差混合参数。两份副本都从预训练的该层出发，多出的这份副本增加 5.26B 参数（0.74%；Figure A.1b）。每一遍计算自己的 key 和 value，而块之后的层只读取第二遍：它们的全局层用第 11 层和第 23 层在该遍中收到的输入来构建 key 和 value。

#### 对比的模型。

升级让每一遍各自拥有块内每一层的副本，路由专家也包括在内，这增加 271.0B 参数（38.2%），其中 265.8B 是路由专家。模型循环在两遍之间共享全部参数，层循环则把块内每一层以相同权重连续执行两次。

#### 训练。

SFT 各次训练使用 64 条打包序列组成的全局批、每条 $2^{20}$（1M）token，即每步 67M token。矩阵参数用 Muon [^18] [^22]，其余全部用 AdamW [^23]。峰值学习率是 $5\times 10^{-5}$，在 75 个预热步之后达到，随后线性衰减到训练结束（第 1300 步，87B token）时的 $5\times 10^{-6}$。权重衰减为 0.1，梯度按范数 2.0 裁剪。层循环在第 1084 步停止，它最后一个检查点在第 1000 步（67B token）。在同样的 GPU 数下，模型循环的一个训练步耗时约为无循环步的 $1.7\times$，而按层执行数是 69/47，约 $1.5\times$。

## 附录 B 数据与评测

#### 数据。

SFT 数据来自 158 个来源，覆盖软件工程、网页与视觉设计及其他内容创作、通用助理与计算机操作任务，以及研究。一个样本平均约 84K token，其中约三分之一是受监督的（推理、工具调用与最终回答）。数据配方给每个来源分配一到八个轮次，每个来源贡献其样本中固定的大约五分之一。被抽取样本（含当前这次抽取）平均已被见过的次数，在 24B、46B、62B、82B token 之后分别达到 2、3、4、5 次。

#### 验证集与留出集。

验证集由各训练来源中这次训练从未抽取的样本构成（每个来源约 80%），并剔除任何与训练样本共享用户查询或长工具输出的样本。它的 8555 条轨迹覆盖 158 个来源中的 157 个：28 个来源被训练一次，72 个被训练两到三次，35 个被训练四到六次，22 个被训练八次。留出集包含来自训练混合之外 36 个来源的 5047 条轨迹，由另一条数据流水线产出，领域涵盖设计、通用助理、研究、机器人与代码；这些领域大多也出现在训练中。它按同样方式对训练数据去重。

#### 已见与未见样本。

对 Figure 6a，我们在 87B token 之后打分：从 75 个来源各取一个训练时被抽取过的样本，从 89 个来源各取一个验证样本。我们在相同的样本上比较各模型，且从不把两类样本互相比。Figure 1b 的训练损失曲线是从 17B token 起、在相同批次上之差的 51 步中心化均值。

#### 智能体基准。

模型以 8 位浮点（FP8）部署，上下文 512K token，用服务端默认参数采样。DeepSWE [^15] 有 113 个仓库级软件工程任务，由隐藏测试判分；每个任务跑三次轨迹，时限四小时。AutomationBench [^30] 要求智能体通过 REST API 执行跨应用的业务流程；我们用它公开的 600 任务集，每个任务一次轨迹，最多 50 步。内部基准包含 167 个仓库里的 200 个特征需求，由隐藏测试判分，每个任务三次轨迹，时限三小时。两个公开基准都用我们自己的智能体框架（harness）运行。每次轨迹的 token 数是模型在这一次轨迹的各次请求中生成的全部 token（含推理），在一个基准的全部轨迹上取平均。对 Figure 9c，只要某任务的至少一次轨迹通过，就算该模型解出该任务；在两者都能解出的任务上（DeepSWE 113 个中的 47 个、AutomationBench 600 个中的 170 个、内部基准 200 个中的 98 个），我们先把每个模型在该任务内的通过轨迹的 token 数取平均，再在任务之间取平均。

## 附录 C 12 层模型的各次训练

#### 模型与循环。

两次 12 层训练都使用与 SFT 模型同族的纯文本模型，不带哈希 n-gram 嵌入：12 层，隐藏维度 1408，24.1B 参数。第 0 层是稠密 MLP；第 1–11 层是 MoE 层，有 512 个路由专家（每 token 用到其中 8 个）。第 6 层关注整个上下文，其余层用滑动窗口注意力（窗口 512），第 7–11 层用第 6 层的输入计算自己的 key 和 value。第二遍覆盖第 1–6 层，于是层执行数从 12 变成 18，而块之后的层读取第二遍。循环与升级的定义同 SFT 那次；专家绑定循环给参数量增加 0.5%，升级增加 53%。从头训练那次里每个模型都是随机初始化。它的 18 层模型采用升级模型的架构，第 1–6 层的两份副本独立初始化；专家绑定循环其他权重的每遍两份副本也同样独立初始化。

#### 数据与训练。

继续预训练那次的起点检查点，是在网页与代码文本上预训练 162B token 得到的，其中每篇文档只读一次。两次训练都在同一批数据上训练 162B token（2416 步 × 2048 条序列 × $2^{15}$（32K）token）。被评为高质量的网页与代码来源中一个固定的子集——约 20B token——提供 85% 的 token，被读取 6.9 次；其余 15% 是其他来源的文档，在这次训练中各读一次。同一次训练的所有模型看到相同的批次。继续预训练那次的 学习率在 242 步内升到峰值 $1.5\times 10^{-3}$（是预训练那次峰值的 0.56 倍），随后线性衰减到 $10^{-5}$。从头训练那次沿用原预训练的学习率日程：相同的预热与衰减，峰值为 $2.66\times 10^{-3}$。

#### 评测。

验证损失在任何训练都没用到的 668M token 文档上计算：高质量网页、高质量代码、其他网页与其他代码来源各占四分之一。对重复数据所出自的高质量来源，以及对其他来源，我们报告网页损失与代码损失的均值。留出损失是四个测试集上的平均损失：英文、中文以及若干语种的学术文档，以及 1,458 个代码仓库。

#### 两份副本之间的距离。

对 Figure 7c，我们用 $\lVert W_{1}-W_{2}\rVert/\lVert W_{2}\rVert$ 比较升级模型里两份路由专家副本——第一遍的 $W_{1}$ 与第二遍的 $W_{2}$（对块内所有层的专家权重矩阵取 Frobenius 范数），数值取自训练检查点的全精度权重。继续预训练那次在第 1–6 层的全部专家上测量，SFT 那次在第 2–23 层每层 384 个专家中的 24 个上测量。

## 附录 D 不重复的 SFT

另一次独立的 SFT 训练在同样的 158 个来源上跑一个轮次，必要时用尽一个来源的全部样本，以保证任何样本都不会被看两次；它从更晚的预训练检查点出发。这个设置下只训练了无循环模型与模型循环。从 20B token 起到 100B token 训练结束，模型循环的训练损失每一步都低于无循环模型，结束时低 0.025。67B token 之后它解出 DeepSWE 轨迹的 18.6%，无循环模型是 5.1%（每任务五次轨迹），留出损失低 0.041。

## 附录 E 完整结果

| 训练 token | 27B | 40B | 54B | 67B | 87B | 27B | 40B | 54B | 67B | 87B |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  | 训练损失 |  |  |  |  | DeepSWE（%） |  |  |  |  |
| 无循环 | 0.494 | 0.444 | 0.407 | 0.368 | 0.333 | 4.7 | 12.7 | 17.1 | 18.9 | 23.0 |
| 升级 | 0.482 | 0.436 | 0.402 | 0.365 | 0.330 | 19.2 | 33.9 | 42.8 | 41.3 | 45.1 |
| 专家绑定循环 | 0.485 | 0.442 | 0.412 | 0.379 | 0.347 | 21.8 | 30.4 | 35.1 | 41.0 | 44.0 |
| 模型循环 | 0.492 | 0.447 | 0.416 | 0.382 | 0.350 | 19.5 | 33.0 | 33.6 | 38.9 | 37.2 |
| 层循环 | 0.493 | 0.447 | 0.414 | 0.377 | – | 7.7 | 22.1 | 23.0 | 22.7 | – |
|  | 验证损失 |  |  |  |  | AutomationBench（%） |  |  |  |  |
| 无循环 | 0.562 | 0.574 | 0.586 | 0.614 | 0.643 | – | – | – | 36.5 | 35.8 |
| 升级 | 0.528 | 0.530 | 0.539 | 0.552 | 0.573 | – | – | 39.8 | 42.7 | 44.8 |
| 专家绑定循环 | 0.529 | 0.529 | 0.535 | 0.551 | 0.571 | – | – | 40.5 | 42.7 | 44.3 |
| 模型循环 | 0.537 | 0.537 | 0.542 | 0.560 | 0.582 | – | – | 40.7 | 40.3 | 40.5 |
| 层循环 | 0.552 | 0.559 | 0.569 | 0.587 | – | – | – | – | 38.0 | – |
|  | 留出损失 |  |  |  |  | 内部基准（%） |  |  |  |  |
| 无循环 | 1.753 | 1.750 | 1.754 | 1.755 | 1.756 | – | – | – | 40.2 | 40.5 |
| 升级 | 1.710 | 1.702 | 1.702 | 1.702 | 1.702 | – | – | 48.0 | 47.8 | 47.2 |
| 专家绑定循环 | 1.710 | 1.702 | 1.700 | 1.699 | 1.699 | – | – | 48.5 | 48.0 | 49.7 |
| 模型循环 | 1.728 | 1.713 | 1.712 | 1.711 | 1.710 | – | – | 43.8 | 48.0 | 48.2 |
| 层循环 | 1.742 | 1.737 | 1.739 | 1.738 | – | – | – | – | 43.0 | – |

Table E.1：SFT 那次训练里所有模型随训练的变化：左边是损失，右边是通过率。训练损失是在以检查点为中心 31 步上的均值，训练结束时则是最后 100 步的均值。正文引用的差值是在四舍五入之前算出的。"–"表示该项评测没有跑；层循环在 67B token 之后没有检查点。

| 训练 token（读取遍数） | 27B (1.1) | 54B (2.3) | 81B (3.4) | 107B (4.6) | 134B (5.7) | 162B (6.9) | 27B (1.1) | 54B (2.3) | 81B (3.4) | 107B (4.6) | 134B (5.7) | 162B (6.9) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  | 训练损失 |  |  |  |  |  | 验证损失，重复数据来源 |  |  |  |  |  |
| 无循环 | 1.158 | 1.080 | 1.014 | 0.946 | 0.873 | 0.796 | 1.187 | 1.198 | 1.231 | 1.278 | 1.328 | 1.417 |
| 升级 | 1.129 | 1.035 | 0.953 | 0.868 | 0.776 | 0.680 | 1.154 | 1.152 | 1.184 | 1.261 | 1.349 | 1.437 |
| 专家绑定循环 | 1.137 | 1.056 | 0.989 | 0.921 | 0.849 | 0.772 | 1.159 | 1.154 | 1.184 | 1.214 | 1.277 | 1.357 |
| 模型循环 | 1.143 | 1.061 | 0.995 | 0.928 | 0.856 | 0.780 | 1.164 | 1.156 | 1.195 | 1.220 | 1.281 | 1.363 |
| 层循环 | 1.149 | 1.068 | 1.001 | 0.932 | 0.858 | 0.781 | 1.169 | 1.171 | 1.207 | 1.252 | 1.317 | 1.382 |
|  | 验证损失，其他来源 |  |  |  |  |  | 留出损失 |  |  |  |  |  |
| 无循环 | 1.458 | 1.461 | 1.465 | 1.469 | 1.469 | 1.476 | 2.151 | 2.169 | 2.236 | 2.264 | 2.278 | 2.290 |
| 升级 | 1.432 | 1.427 | 1.427 | 1.437 | 1.440 | 1.440 | 2.055 | 2.051 | 2.099 | 2.148 | 2.167 | 2.145 |
| 专家绑定循环 | 1.436 | 1.430 | 1.432 | 1.430 | 1.433 | 1.437 | 2.071 | 2.068 | 2.112 | 2.108 | 2.132 | 2.114 |
| 模型循环 | 1.440 | 1.434 | 1.439 | 1.437 | 1.439 | 1.445 | 2.096 | 2.073 | 2.134 | 2.136 | 2.163 | 2.152 |
| 层循环 | 1.445 | 1.443 | 1.448 | 1.452 | 1.455 | 1.455 | 2.106 | 2.110 | 2.159 | 2.190 | 2.209 | 2.188 |

Table E.2：继续预训练那次训练随训练的变化；括号里是重复数据已被读过的次数。训练损失是在以检查点为中心 101 步上的均值，训练结束时则是最后 100 步的均值。

| 训练 token（读取遍数） | 27B (1.1) | 54B (2.3) | 81B (3.4) | 107B (4.6) | 134B (5.7) | 162B (6.9) | 27B (1.1) | 54B (2.3) | 81B (3.4) | 107B (4.6) | 134B (5.7) | 162B (6.9) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  | 训练损失 |  |  |  |  |  | 验证损失，重复数据来源 |  |  |  |  |  |
| 无循环 | 1.513 | 1.298 | 1.193 | 1.099 | 0.997 | 0.883 | 1.478 | 1.313 | 1.277 | 1.303 | 1.349 | 1.456 |
| 18 层模型 | 1.493 | 1.255 | 1.130 | 1.011 | 0.877 | 0.729 | 1.460 | 1.282 | 1.254 | 1.291 | 1.411 | 1.561 |
| 专家绑定循环 | 1.511 | 1.278 | 1.168 | 1.072 | 0.969 | 0.851 | 1.472 | 1.292 | 1.247 | 1.264 | 1.314 | 1.419 |
| 模型循环 | 1.495 | 1.267 | 1.161 | 1.068 | 0.967 | 0.854 | 1.456 | 1.276 | 1.238 | 1.255 | 1.305 | 1.402 |
| 层循环 | 1.515 | 1.284 | 1.174 | 1.079 | 0.976 | 0.860 | 1.478 | 1.299 | 1.263 | 1.278 | 1.327 | 1.435 |
|  | 验证损失，其他来源 |  |  |  |  |  | 留出损失 |  |  |  |  |  |
| 无循环 | 1.836 | 1.653 | 1.598 | 1.581 | 1.573 | 1.580 | 2.738 | 2.399 | 2.354 | 2.352 | 2.373 | 2.407 |
| 18 层模型 | 1.817 | 1.622 | 1.566 | 1.550 | 1.555 | 1.559 | 2.723 | 2.360 | 2.297 | 2.302 | 2.373 | 2.385 |
| 专家绑定循环 | 1.832 | 1.635 | 1.572 | 1.551 | 1.542 | 1.548 | 2.722 | 2.365 | 2.290 | 2.274 | 2.293 | 2.316 |
| 模型循环 | 1.821 | 1.624 | 1.563 | 1.543 | 1.535 | 1.540 | 2.703 | 2.318 | 2.255 | 2.242 | 2.271 | 2.310 |
| 层循环 | 1.839 | 1.641 | 1.581 | 1.559 | 1.550 | 1.556 | 2.737 | 2.386 | 2.321 | 2.305 | 2.315 | 2.346 |

Table E.3：从头训练那次训练随训练的变化，格式同 Table E.2。

