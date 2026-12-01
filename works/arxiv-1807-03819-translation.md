---
title: "通用 Transformer"
sourceTitle: "Universal Transformers"
sourceUrl: "https://arxiv.org/abs/1807.03819"
requestedUrl: "https://arxiv.org/html/1807.03819v3"
sourceAuthor: "Mostafa Dehghani、Stephan Gouws、Oriol Vinyals、Jakob Uszkoreit、Łukasz Kaiser"
author: "Mostafa Dehghani、Stephan Gouws、Oriol Vinyals、Jakob Uszkoreit、Łukasz Kaiser（阿姆斯特丹大学 / DeepMind / Google Brain）"
sourcePublishedAt: "2018-07-10"
publishDate: "2019-03-05"
dateNote: "v1 2018-07-10；v3（ICLR 2019 会议版，本译文所据版本）2019-03-05"
type: "学术论文（架构提出 + 理论论证 + 多基准实验）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-fetch 抓取 arXiv HTML v3 全文（Defuddle 导出）+ PDF v3 补齐图与公式编号 → baoyu-translate refined（分析 → 提示 → 全文逐译 → 结构/数字双向对账 → 评审）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-01"
sourceFigureCount: 18
sourceVectorFigureCount: 2
coverImage: "imgs/arxiv-1807-03819/fig1.png"
pipelineRunId: "20261201-arxiv-1807-03819"
pipelineSource: "translate/20261201-arxiv-1807-03819/works-ready/arxiv-1807-03819-translation.md"
tags:
  - 架构创新
  - 深度方向权值共享
  - 自适应计算
  - 通用 Transformer
  - 递归归纳偏置
  - 图灵完备
  - Transformer 变体
---

# 通用 Transformer

Mostafa Dehghani $^{*}{}^{\dagger}$、Stephan Gouws$^{*}$、Oriol Vinyals、Jakob Uszkoreit、Łukasz Kaiser

单位：阿姆斯特丹大学 / DeepMind / Google Brain

\* 同等贡献（Dehghani 与 Gouws），按姓氏字母序。† 该工作完成于其在 Google Brain 期间。

## 摘要

循环神经网络（RNN）通过在每个新数据点上更新状态来顺序处理数据，长期以来一直是序列建模任务的事实选择。然而，其固有的顺序计算使其训练缓慢。前馈与卷积架构近来在一些序列建模任务（如机器翻译）上取得了更优的结果，并且有一个额外优势：它们并发地处理序列中的所有输入，因而易于并行化、训练更快。尽管有这些成功，流行的前馈序列模型（如 Transformer）在许多简单任务上却无法泛化，而循环模型处理这些任务轻而易举——例如复制字符串，或者在字符串或公式的长度超过训练时见过的长度时做简单逻辑推理。我们提出**通用 Transformer（Universal Transformer，UT）**：一种在时间上并行、自注意力的递归序列模型，可以看作 Transformer 模型的推广，并解决了上述问题。UT 把 Transformer 这类前馈序列模型的可并行性与全局感受野，与 RNN 的递归归纳偏置结合起来。我们还加入了一个逐位置的动态停机机制，并发现它在若干任务上提升了准确率。与标准 Transformer 不同，在一定假设下可以证明 UT 是图灵完备的。实验表明，UT 在一系列算法任务与语言理解任务上优于标准 Transformer，包括颇具挑战的 LAMBADA 语言建模任务——UT 在该任务上取得了新的最优结果——以及机器翻译：在 WMT14 英德数据集上，UT 相较 Transformer 提升 0.9 BLEU。

## 1 引言

像 Transformer 这样的卷积与全注意力前馈架构，近来已成为循环神经网络（RNN）在一系列序列建模任务上的可行替代方案，其中尤以机器翻译为代表（Gehring 等，2017；Vaswani 等，2017）。这些**时间并行**架构解决了 RNN 的一个显著缺陷，即其固有的顺序计算无法在输入序列的元素之间并行化，同时又缓解了序列变长时的梯度消失问题（Hochreiter 等，2003）。Transformer 模型尤其完全依赖自注意力机制（Parikh 等，2016；Lin 等，2017）来计算其输入与输出中符号的一系列上下文感知的向量空间表征，再用这些表征预测后续符号的分布，从而逐符号地预测输出序列。这一机制不仅易于并行化，而且由于每个符号的表征都直接受其他所有符号的表征影响，它在整个序列上形成了有效的全局感受野。这一点与卷积架构不同——后者通常只有有限的感受野。

然而值得注意的是，Transformer 由一摞固定的、彼此不同的层组成，这使它放弃了 RNN 那种"学习迭代或递归变换"的归纳偏置。我们的实验表明，这种归纳偏置对若干复杂度各异的算法任务与语言理解任务可能至关重要：与神经图灵机（Graves 等，2014）、神经 GPU（Kaiser 与 Sutskever，2016）或栈增强 RNN（Joulin 与 Mikolov，2015）等模型相反，Transformer 无法很好地泛化到训练时未见过的输入长度。

![图 1](imgs/arxiv-1807-03819/fig1.png)

图 1：通用 Transformer 通过自注意力（见式 2）在不同位置之间交换信息，并施加一个递归变换函数（见式 4），从而在序列的每个位置上并行地反复精炼该位置的表征，贯穿所有时间步 $1\leq t\leq T$。图中展示了两个递归时间步上的这一过程。箭头表示操作之间的依赖关系。初始时，$h^{0}$ 用序列中每个符号的嵌入初始化。$h^{t}_{i}$ 表示输入符号 $1\leq i\leq m$ 在递归时间步 $t$ 的表征。使用动态停机时，$T$ 对每个位置单独动态确定（第 2.2 节）。

本文提出**通用 Transformer（Universal Transformer，UT）**——一个在时间上并行的、递归的、自注意力的序列模型，它可以看作 Transformer 模型的推广，在理论上具有更强的能力，并在广泛的、颇具挑战的序列到序列任务上取得更好的结果。UT 把 Transformer 这类前馈序列模型的可并行性与全局感受野，与 RNN 的递归归纳偏置结合起来；后者似乎更适合一类算法式与自然语言理解式的序列到序列问题。正如其名所示，与标准 Transformer 不同，在一定假设下可以证明 UT 是图灵完备的（或者说"计算通用"的，见第 4 节）。

在每个递归步中，通用 Transformer 用自注意力机制（Parikh 等，2016；Lin 等，2017）并行地为序列中所有符号迭代精炼表征，随后施加一个变换（在所有位置与时间步上共享），该变换由深度可分离卷积（Chollet，2016；Kaiser 等，2017）或逐位置的全连接层组成（见图 1）。我们还加入了一个逐位置的动态停机机制（Graves，2016），让模型能够为**每个符号**动态选择所需的精炼步数，并首次证明这种条件计算机制实际上能提升若干更小的、结构化的算法与语言推理任务上的准确率（不过在机器翻译上它带来了轻微的下降）。

我们在广泛任务上的强实验结果表明，UT 优于 Transformer 与 LSTM。加入递归后，机器翻译的结果得到改善，UT 优于标准 Transformer。在若干算法任务与 bAbI 语言理解任务的实验中，UT 同样一致且显著地优于 LSTM 与标准 Transformer。此外，在颇具挑战的 LAMBADA 文本理解数据集上，带动态停机的 UT 取得了新的最优结果。

## 2 模型描述

### 2.1 通用 Transformer

通用 Transformer（UT；见图 2）基于大多数神经序列到序列模型中常用的编码器—解码器架构（Sutskever 等，2014；Cho 等，2014；Vaswani 等，2017）。UT 的编码器与解码器分别把循环神经网络施加到输入序列与输出序列每个位置的表征上。然而，与把循环神经网络用于序列数据的大多数做法不同，UT 不是在序列的位置上递归，而是在每个位置向量表征的连续修订上递归（也就是在"深度"上递归）。换句话说，UT 的计算量不受序列中符号个数的约束，而只受对每个符号表征所做修订次数的约束。

在每个递归时间步中，每个位置的表征被并发（并行）地分两个子步修订：先用自注意力机制在序列所有位置之间交换信息，从而为每个位置生成一个受上一步所有其他位置表征影响的向量表征；再把一个（在位置与时间上共享的）变换函数独立地施用到每个位置的自注意力输出上。由于这个递归变换函数可以被施用任意多次，这意味着 UT 可以具有可变的深度（每个符号的处理步数）。关键在于，这与大多数流行的神经序列模型不同——包括 Transformer（Vaswani 等，2017）与深层 RNN，它们的深度是固定的，因为施用了一摞固定的层。下面我们更详细地描述编码器与解码器。

**编码器**：给定长度为 $m$ 的输入序列，我们从一个矩阵出发，其各行初始化为序列每个位置上符号的 $d$ 维嵌入 $H^{0}\in\mathbb{R}^{m\times d}$。UT 随后通过在每一步 $t$ 施用 Vaswani 等（2017）的多头点积自注意力机制，再施加一个递归变换函数，并行地为全部 $m$ 个位置迭代计算表征 $H^{t}$。我们还在这两个函数块周围加入残差连接，并施加 dropout 与层归一化（Srivastava 等，2014；Ba 等，2016）（简化示意见图 2，完整模型见附录 A 的图 4）。

更具体地说，我们使用缩放点积注意力，它把查询 $Q$、键 $K$ 与值 $V$ 组合如下：

$$
\textsc{Attention}(Q,K,V)=\textsc{softmax}\left(\frac{QK^{T}}{\sqrt{d}}\right)V, \tag{1}
$$

其中 $d$ 是 $Q$、$K$ 与 $V$ 的列数。我们使用 Vaswani 等（2017）引入的 $k$ 头多头版本：

$$
\begin{aligned}
\textsc{MultiHeadSelfAttention}(H^{t}) &= \textsc{Concat}(\mathrm{head_{1}},...,\mathrm{head_{k}})W^{O} \tag{2} \\
\text{其中}\quad \mathrm{head_{i}} &= \textsc{Attention}(H^{t}W^{Q}_{i},H^{t}W^{K}_{i},H^{t}W^{V}_{i}) \tag{3}
\end{aligned}
$$

并通过学习到的参数矩阵 $W^{Q}\in\mathbb{R}^{d\times d/k}$、$W^{K}\in\mathbb{R}^{d\times d/k}$、$W^{V}\in\mathbb{R}^{d\times d/k}$ 与 $W^{O}\in\mathbb{R}^{d\times d}$，用仿射投影把状态 $H^{t}$ 映射为查询、键与值。

在步骤 $t$，UT 随后为全部 $m$ 个输入位置计算修订后的表征 $H^{t}\in\mathbb{R}^{m\times d}$，如下所示：

$$
\begin{aligned}
H^{t} &= \textsc{LayerNorm}(A^{t}+\textsc{Transition}(A^{t})) \tag{4} \\
\text{其中}\quad A^{t} &= \textsc{LayerNorm}((H^{t-1}+P^{t})+\textsc{MultiHeadSelfAttention}(H^{t-1}+P^{t})), \tag{5}
\end{aligned}
$$

其中 $\textsc{LayerNorm}()$ 的定义见 Ba 等（2016），$\textsc{Transition}()$ 与 $P^{t}$ 在下面讨论。

视任务而定，我们使用两种不同变换函数中的一种：要么是可分离卷积（Chollet，2016），要么是一个全连接神经网络——它在两个仿射变换之间夹一个整流线性激活函数，逐位置施用，即独立地作用于 $A^{t}$ 的每一行。

上式中的 $P^{t}\in\mathbb{R}^{m\times d}$ 是固定的、恒定的二维（位置，时间）**坐标嵌入**：对位置 $1\leq i\leq m$ 与时间步 $1\leq t\leq T$，分别为每个向量维度 $1\leq j\leq d$ 计算 Vaswani 等（2017）定义的正弦位置嵌入向量，再求和：

$$
\begin{aligned}
P^{t}_{i,2j} &= \sin(i/10000^{2j/d})+\sin(t/10000^{2j/d}) \tag{6} \\
P^{t}_{i,2j+1} &= \cos(i/10000^{2j/d})+\cos(t/10000^{2j/d}). \tag{7}
\end{aligned}
$$

> **图 2：通用 Transformer 编码器与解码器的递归块。** 该图省略了位置与时间步编码，以及 dropout、残差连接与层归一化；完整版本见附录 A。带动态停机的通用 Transformer 用 ACT（Graves，2016）为每个位置单独确定步数 $T$。
>
> *译者注：图 2 在原始 PDF 与 arXiv HTML 中都是矢量结构图，站点未提供可下载的位图，因此本档案不归档该图的图像。其结构为：输入序列先经"嵌入输入符号"得到符号嵌入，再与"位置嵌入"和"时间步嵌入"相加；随后在共享权值的递归块中重复 $T$ 步，每步依次为"多头自注意力 → 残差相加 → dropout → 层归一化 → 变换函数 → 残差相加 → dropout → 层归一化"；经过 $T$ 步后，编码器输出送入解码器。解码器的递归块在"多头自注意力"之后多一个"多头注意力"（对编码器输出做交叉注意力），其余顺序与编码器相同；最后经 softmax 得到输出概率。目标序列在输入时向右平移一位。*

经过 $T$ 步（每一步都并行更新输入序列的所有位置）之后，通用 Transformer 编码器的最终输出是一个矩阵 $H^{T}\in\mathbb{R}^{m\times d}$，即输入序列 $m$ 个符号的 $d$ 维向量表征。

**解码器**：解码器与编码器共享同样的基本递归结构。不过，在自注意力函数之后，解码器还会额外注意力到输入序列中每个位置的最终编码器表征 $H^{T}$，使用的是与式 2 相同的多头点积注意力函数，但查询 $Q$ 由解码器表征投影得到，键与值（$K$ 与 $V$）由编码器表征投影得到（这一过程类似于标准注意力（Bahdanau 等，2014））。

与 Transformer 模型一样，UT 是自回归的（Graves，2013）。它使用教师强制训练；在生成阶段逐符号产生输出，解码器消费此前已产生的输出位置。训练时，解码器输入是目标输出右移一位。解码器自注意力的分布还进一步被掩码，使模型只能注意任何被预测符号左侧的位置。最后，逐符号的目标分布由如下方式得到：用仿射变换 $O\in\mathbb{R}^{d\times V}$ 把最终解码器状态映射到输出词表大小 $V$，再施加 softmax，得到一个 $(m\times V)$ 维、按行归一化的输出矩阵：

$$
p\left(y_{pos}|y_{[1:pos-1]},H^{T}\right)=\textsc{softmax}(OH^{T}) \tag{8}
$$

要从模型生成，编码器对条件输入序列运行一次即可。随后解码器被反复运行，消费所有已生成的符号，同时在每轮迭代中为下一个输出位置的符号多生成一个词表上的分布。我们通常采样或选取概率最高的符号作为下一个符号。

### 2.2 动态停机

在序列处理系统中，某些符号（例如某些词或音素）通常比其他符号更歧义。因此，把更多的处理资源分配给这些更歧义的符号是合理的。自适应计算时间（Adaptive Computation Time，ACT）（Graves，2016）是一种机制，它基于模型每一步预测的一个标量**停机概率**，动态调节标准循环神经网络中处理每个输入符号所需计算步数（称为"思考时间"，ponder time）。

受"通用 Transformer 等价于把自注意力 RNN 并行地施加到序列所有位置"这一解释的启发，我们也为每个位置（即每个逐符号的自注意力 RNN；详见附录 C）加入了动态 ACT 停机机制。一旦某个符号的递归块停机，它的状态就直接复制到下一步，直到所有块都停机，或者达到最大步数。编码器的最终输出就是以此方式产生的最后一层表征。

## 3 实验与分析

我们在多个算法任务、语言理解任务以及机器翻译上评估了通用 Transformer。附录 D 更详细地描述了这些任务与数据集。

### 3.1 bAbI 问答

bAbI 问答数据集（Weston 等，2015）由 20 个不同任务组成，目标是在给定若干英文句子（这些句子编码了可能多个支撑事实）的情况下回答问题。它通过在每段故事呈现的语言事实上要求某一类推理，来衡量多种形式的语言理解。标准 Transformer 在这一任务上无法取得好结果[^1]。然而，我们设计了一个基于通用 Transformer 的模型，在该任务上取得了最优结果。

为编码输入，与 Henaff 等（2016）类似，我们首先对故事中的每个事实做编码：对每个词的嵌入施用学习到的乘法式位置掩码，再把所有嵌入求和。问题用同样方式嵌入，然后把事实与问题的这些嵌入送入（通用）Transformer。

按照原始设定，模型可以分别在每个任务上训练（"train single"，单任务训练），也可以在所有任务上联合训练（"train joint"，联合训练）。表 1 汇总了我们的结果。与先前工作类似，我们用不同初始化做了 10 次运行，并依据验证集上的表现挑选最好的模型。无论是在 10K 还是 1K 训练样本的设置下，UT 与带动态停机的 UT 在平均错误率与失败任务数[^2]两项指标上都在全部任务上取得了最优结果（逐任务明细见附录 E）。

| 模型 | 10K 样本：train single | 10K 样本：train joint | 1K 样本：train single | 1K 样本：train joint |
| --- | --- | --- | --- | --- |
| **先前最优结果：** | | | | |
| QRNet（Seo 等，2016） | 0.3 (0/20) | - | - | - |
| Sparse DNC（Rae 等，2016） | - | 2.9 (1/20) | - | - |
| GA+MAGE（Dhingra 等，2017） | - | - | 8.7 (5/20) | - |
| MemN2N（Sukhbaatar 等，2015） | - | - | - | 12.4 (11/20) |
| **我们的结果：** | | | | |
| Transformer（Vaswani 等，2017） | 15.2 (10/20) | 22.1 (12/20) | 21.8 (5/20) | 26.8 (14/20) |
| Universal Transformer（本工作） | 0.23 (0/20) | 0.47 (0/20) | 5.31 (5/20) | 8.50 (8/20) |
| UT w/ dynamic halting（本工作） | 0.21 (0/20) | 0.29 (0/20) | 4.55 (3/20) | 7.78 (5/20) |

表 1：bAbI 数据集在不同训练/评估设置下的平均错误率，以及 20 个任务中失败的任务数（失误率超过 5%；括号内数字，两项指标都是越低越好）。凡有可用的最优结果我们一并标出，否则记 "-"。

![图 3](imgs/arxiv-1807-03819/fig2.png)

图 3：一个需要三个支撑事实的 bAbI 任务中，带动态停机的 UT 在编码故事事实与问题时的思考步数。

为了更好地理解模型的工作方式，我们分析了该任务上的注意力分布与平均 ACT 思考步数（详见附录 F）。第一，我们观察到注意力分布在最初非常均匀，但在随后各步中逐渐变尖，集中到回答每个问题所需的正确支撑事实上——这与人类解决该任务的方式确实非常相似。第二，使用动态停机时我们观察到，测试数据中所有样本所有位置上的平均思考步数（即逐符号递归处理链的深度），在需要三个支撑事实的任务上更高（$3.8\pm2.2$），在只需两个支撑事实的任务上更低（$3.1\pm1.1$），而后者又高于只需一个支撑事实的任务（$2.3\pm0.8$）。这表明模型会随回答问题所需的支撑事实数量调节处理步数。最后，我们观察到，与需要两个、三个支撑事实的任务相比，只需一个支撑事实的任务中不同位置上思考步数的直方图更均匀；两个支撑事实的任务同样比三个的更均匀。尤其是在需要三个支撑事实的任务里，许多位置在第 1 或第 2 步就已经停机，只有少数位置被变换更多步（例如见图 3）。这格外有趣，因为该设置下故事长度确实高得多、无关事实也更多，而模型似乎成功地学会了以这种方式忽略它们。

与动态记忆网络（Kumar 等，2016）类似，UT 中有一个迭代注意力过程，使模型能够依据前几轮迭代的结果来决定其对记忆的注意力。附录 F 给出了一些例子，说明 UT 中存在"时间状态"的概念：模型在每一步基于前几步的输出更新其状态（记忆），这条更新链也可以看作多跳推理过程里的各个步骤。

### 3.2 主谓一致

接下来我们考虑预测英语句子中主语与动词之间数一致性（number agreement）的任务（Linzen 等，2016）。这一任务可以作为衡量模型捕捉自然语言句子中层级（依存）结构能力的代理指标。我们使用 Linzen 等（2016）提供的数据集，并沿用其求解该任务的实验协议：用语言建模式训练设置，即下一个词预测目标，在测试时计算目标动词的排序准确率。我们在任务难度不同的测试数据子集上评估模型，难度以**吸引子**（agreement attractor）衡量——指主语的数相反的中间名词个数（用来迷惑模型）。例如，给定句子 *The keys to the cabinet*[^3]，训练时的目标是预测动词 *are*（复数）。测试时我们评估吸引子的排序准确率：此例中目标是把 *are* 排得比 *is* 更靠前。

| 模型 | 0 | 1 | 2 | 3 | 4 | 5 | 合计 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **先前最优结果（Yogatama 等，2018）：** | | | | | | | |
| Best Stack-RNN | *0.994* | 0.979 | 0.965 | 0.935 | 0.916 | 0.880 | 0.992 |
| Best LSTM | 0.993 | 0.972 | 0.950 | 0.922 | 0.900 | 0.842 | 0.991 |
| Best Attention | 0.994 | 0.977 | 0.959 | 0.929 | 0.907 | 0.842 | 0.992 |
| **我们的结果：** | | | | | | | |
| Transformer | 0.973 | 0.941 | 0.932 | 0.917 | 0.901 | 0.883 | 0.962 |
| Universal Transformer | 0.993 | 0.971 | 0.969 | 0.940 | 0.921 | 0.892 | 0.992 |
| UT w/ ACT | 0.994 | 0.969 | 0.967 | 0.944 | 0.932 | 0.907 | 0.992 |
| Δ（UT w/ ACT − Best） | 0 | -0.008 | 0.002 | 0.009 | 0.016 | 0.027 | - |

表 2：主谓一致数预测任务上的准确率（越高越好）。列标题"0–5"为吸引子个数。

我们的结果汇总在表 2 中。文献中带注意力的最佳 LSTM 在该任务上达到 99.18%（Yogatama 等，2018），优于原始 Transformer（Tran 等，2018）。UT 显著优于标准 Transformer，并取得了与当前最优结果（99.2%）相当的**平均**成绩。不过我们看到，随着吸引子数量增加，UT（尤其是带动态停机的版本）相对所有其他模型的优势逐步扩大（见最后一行 Δ）。

### 3.3 LAMBADA 语言建模

LAMBADA 任务（Paperno 等，2016）是一个语言建模任务：给定 4–5 句更宽的上下文，预测缺失的目标词。该数据集被特意设计成：人类在看到完整上下文时能准确预测目标词，而只看到目标词所在的那一句时则不能。因此它超越了普通语言建模，考察模型在预测目标词时纳入更广泛语篇与更长程上下文的能力。

该任务在两种设置下评估：作为**语言建模**（标准设置）与作为**阅读理解**。在前一种（更具挑战的）情况下，模型只在训练数据上做下一词预测训练，并在测试时对目标词进行评估（即模型被训练去预测所有词，而不是专门针对有挑战的目标词）。在后一种由 Chu 等（2017）引入的设置中，目标句（去掉最后一个词）被用作查询，从上下文句子中选出目标词。注意目标词有 81% 的时间出现在上下文中，这使该设置简单得多；但在剩余 19% 的情况下任务是不可能的。

| 模型 | LM 困惑度（准确率）：control | LM 困惑度（准确率）：dev | LM 困惑度（准确率）：test | RC 准确率：control | RC 准确率：dev | RC 准确率：test |
| --- | --- | --- | --- | --- | --- | --- |
| Neural Cache（Grave 等，2016） | 129 | 139 | - | - | - | - |
| Dhingra 等（2018） | - | - | - | - | - | 0.5569 |
| Transformer | 142 (0.19) | 5122 (0.0) | 7321 (0.0) | 0.4102 | 0.4401 | 0.3988 |
| LSTM | 138 (0.23) | 4966 (0.0) | 5174 (0.0) | 0.1103 | 0.2316 | 0.2007 |
| UT *base*，6 步（固定） | 131 (0.32) | 279 (0.18) | 319 (0.17) | 0.4801 | 0.5422 | 0.5216 |
| UT w/ dynamic halting | 130 (0.32) | 134 (0.22) | 142 (0.19) | 0.4603 | 0.5831 | 0.5625 |
| UT *base*，8 步（固定） | 129(0.32) | 192 (0.21) | 202 (0.18) | - | - | - |
| UT *base*，9 步（固定） | 129(0.33) | 214 (0.21) | 239 (0.17) | - | - | - |

表 3：LAMBADA 语言建模（LM）困惑度（越低越好），括号内为准确率（越高越好）；以及阅读理解（RC）准确率结果（越高越好）。"-"表示该设置下没有报告结果。

结果见表 3。通用 Transformer 在语言建模与阅读理解两种设置下都取得了最优结果，优于 LSTM 与原始 Transformer。注意对照集（control set）的构造方式与 LAMBADA 的开发集和测试集相似，但没有以任何方式过滤，因此在该集合上取得好结果说明模型具备标准语言建模的实力。

我们最好的固定步数 UT 用了 6 步。然而，最好的带动态停机的 UT 在测试数据上所有位置、所有样本上的平均步数是 $8.2\pm2.1$。为了检验动态模型是否仅仅因为步数更多而表现更好，我们分别训练了两个固定 8 步与 9 步的 UT 模型（见表中最后两行）。有趣的是，这两个模型比 6 步的模型结果更好，但**都没有超过带动态停机的 UT**。这使我们相信，动态停机可能起到了一种有用的正则化作用：它激励对某些输入符号使用更少的步数，同时允许其他符号做更多计算。

### 3.4 算法任务

我们在三个算法任务上训练了 UT，即复制（Copy）、反转（Reverse）与（整数）加法（Addition），输入都是十进制符号（"0"–"9"）组成的字符串。在所有实验中，我们在长度为 40 的序列上训练模型，并在长度为 400 的序列上评估（Kaiser 与 Sutskever，2016）。我们训练 UT 时使用带随机偏移起始的位置，以进一步鼓励模型学习位置相对的变换。结果见表 4。UT 在这三个任务上大幅优于 LSTM 与原始 Transformer。神经 GPU（Neural GPU）在这一任务上报告了完美结果（Kaiser 与 Sutskever，2016），但我们注意到该结果需要一种特殊的、基于课程的训练协议，而其他模型并未使用。

| 模型 | Copy：char-acc | Copy：seq-acc | Reverse：char-acc | Reverse：seq-acc | Addition：char-acc | Addition：seq-acc |
| --- | --- | --- | --- | --- | --- | --- |
| LSTM | 0.45 | 0.09 | 0.66 | 0.11 | 0.08 | 0.0 |
| Transformer | 0.53 | 0.03 | 0.13 | 0.06 | 0.07 | 0.0 |
| Universal Transformer | 0.91 | 0.35 | 0.96 | 0.46 | 0.34 | 0.02 |
| Neural GPU$^{*}$ | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 |

表 4：算法任务上的准确率（越高越好）。$^{*}$ 注意神经 GPU 为获得完美结果而使用了特殊的课程训练，而其他模型都在没有任何课程的情况下训练。char-acc 为字符级准确率，seq-acc 为序列级准确率。

### 3.5 学习执行（LTE）

作为另一类序列到序列学习问题，我们还在 Zaremba 与 Sutskever（2015）提出的、衡量模型学习执行计算机程序能力的任务上评估了 UT。这些任务包括程序求值任务（program、control 与 addition），以及记忆任务（copy、double 与 reverse）。

我们使用 Zaremba 与 Sutskever（2015）讨论的混合策略来生成数据集。与他们不同，我们在训练期间不使用任何课程学习策略，测试时也不使用目标序列。表 5 与表 6 分别给出 LSTM、Transformer 与通用 Transformer 在程序求值与记忆任务上的表现。UT 在全部记忆任务上取得了满分，并在所有程序求值任务上大幅优于 LSTM 与 Transformer。

| 模型 | Copy：char-acc | Copy：seq-acc | Double：char-acc | Double：seq-acc | Reverse：char-acc | Reverse：seq-acc |
| --- | --- | --- | --- | --- | --- | --- |
| LSTM | 0.78 | 0.11 | 0.51 | 0.047 | 0.91 | 0.32 |
| Transformer | 0.98 | 0.63 | 0.94 | 0.55 | 0.81 | 0.26 |
| Universal Transformer | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 | 1.0 |

表 5：记忆类 LTE 任务上的字符级准确率（*char-acc*）与序列级准确率（*seq-acc*），最大长度为 55。

| 模型 | Program：char-acc | Program：seq-acc | Control：char-acc | Control：seq-acc | Addition：char-acc | Addition：seq-acc |
| --- | --- | --- | --- | --- | --- | --- |
| LSTM | 0.53 | 0.12 | 0.68 | 0.21 | 0.83 | 0.11 |
| Transformer | 0.71 | 0.29 | 0.93 | 0.66 | 1.0 | 1.0 |
| Universal Transformer | 0.89 | 0.63 | 1.0 | 1.0 | 1.0 | 1.0 |

表 6：程序求值类 LTE 任务上的字符级准确率（*char-acc*）与序列级准确率（*seq-acc*），最大嵌套为 2、长度为 5。

### 3.6 机器翻译

我们在 WMT 2014 英德翻译任务上用一个 UT 做了训练，设置与 Vaswani 等（2017）报告的一致，以便在大型序列到序列任务上评估其表现。结果汇总在表 7 中。使用全连接递归变换函数（而非可分离卷积）且不使用 ACT 的 UT，比 Transformer 提升 0.9 BLEU，比参数量大致相同的 Weighted Transformer（Ahmed 等，2017）提升 0.5 BLEU。

| 模型 | BLEU |
| --- | --- |
| Universal Transformer *small* | 26.8 |
| Transformer *base*（Vaswani 等，2017） | 28.0 |
| Weighted Transformer *base*（Ahmed 等，2017） | 28.4 |
| Universal Transformer *base* | 28.9 |

表 7：WMT14 英德翻译任务上的机器翻译结果，在 8×P100 GPU 上以可比的训练设置训练。所有 *base* 结果的参数量相同。

## 4 讨论

当以固定步数运行时，通用 Transformer 等价于一个所有层参数绑定的多层 Transformer。这在某种程度上类似 Recursive Transformer——它把自注意力层的权重在深度上绑定（Gulcehre 等，2018）[^4]。不过，由于逐符号的递归变换函数可以被施用任意多次，另一种或许更具信息量的刻画方式是：UT 是一组并行 RNN（每个符号一个，参数共享），并发地演化各符号的隐状态，每一步的隐状态由对上一层的隐状态序列做注意力而产生。按这种看法，它与神经 GPU（Kaiser 与 Sutskever，2016）与神经图灵机（Graves 等，2014）等架构相关。UT 由此既保留了原始前馈 Transformer 模型令人满意的计算效率，又加入了 RNN 的递归归纳偏置。此外，借助动态停机机制，UT 可以依据输入数据选择处理步数。

通用 Transformer 与其他序列模型之间的联系从架构上一望可知：若把递归步数限制为 1，它就是一个 Transformer。但更有意思的是考察通用 Transformer 与 RNN 及其它在**时间维**上发生递归的网络之间的关系。表面上看，这些模型似乎关系密切，因为它们同样带有递归。但有一个关键区别：像 RNN 这样的时间递归模型在递归步中无法访问记忆。这使它们在计算意义上更像自动机，因为递归部分可用的唯一记忆是一个固定大小的状态向量。相反，UT 可以注意力到整个上一层，因而能在递归步中访问记忆。

给定足够内存，通用 Transformer 是计算通用的——也就是说，它属于可以用来模拟任意图灵机的那一类模型，从而弥补了标准 Transformer 的一个短板[^5]。除了理论上吸引人之外，我们的结果还表明，这种增大的表达力也带来了若干颇具挑战的序列建模任务上准确率的提升。这弥合了"在大型任务（如机器翻译）上有竞争力的实用序列模型"与"神经图灵机或神经 GPU 这类计算通用、又能用梯度下降训练来完成算法任务的模型"之间的差距（Graves 等，2014；Kaiser 与 Sutskever，2016）。

为展示这一点，我们可以把神经 GPU 归约为通用 Transformer。忽略解码器，并把自注意力模块（即带残差连接的自注意力）参数化为恒等函数，同时把变换函数设为卷积。此时若令递归总步数 $T$ 等于输入长度，就恰好得到神经 GPU。注意最后一步正是通用 Transformer 与原始 Transformer 的关键差别——后者的深度无法随输入规模动态伸缩。通用 Transformer 与神经图灵机之间也存在类似关系：后者每步的单次读/写操作，可以用通用 Transformer 的全局、并行的表征修订来表达。然而与这些模型不同——它们只在算法任务上表现良好——通用 Transformer 在 LAMBADA 与机器翻译这类现实自然语言任务上同样取得了有竞争力的结果。

另一个相关的模型架构是端到端记忆网络（Sukhbaatar 等，2015）。与端到端记忆网络不同的是，通用 Transformer 使用的记忆对应于与输入或输出各个位置对齐的状态。此外，通用 Transformer 遵循编码器—解码器配置，并在大规模序列到序列任务上取得了有竞争力的表现。

## 5 结论

本文提出通用 Transformer，它是 Transformer 模型的推广，扩展了其理论能力，并在广泛的、颇具挑战的序列建模任务上取得了最优结果——包括语言理解，也包括各类算法任务——从而弥补了标准 Transformer 的一个关键短板。通用 Transformer 把以下关键性质结合进一个模型：

**权值共享**：遵循卷积网络与 RNN 中权值共享背后的直觉，我们给 Transformer 扩展了一种简单形式的权值共享，它在归纳偏置与模型表达力之间取得了有效平衡；我们在小型与大型实验中广泛展示了这一点。

**条件计算**：在构建计算通用机器的目标驱动下，我们通过一个近期提出的机制，赋予通用 Transformer 停机或继续计算的能力；与固定深度的通用 Transformer 相比，它显示出更强的结果。

我们对时间并行序列模型的近期发展感到振奋。通过在处理深度上增加计算容量与递归，我们希望在此处所呈现的基本通用 Transformer 之上的进一步改进，能帮助我们构建既更强大、又更节省数据、并且能泛化到当前最优水平之外的学习算法。

训练与评估通用 Transformer 所用的代码可在 [https://github.com/tensorflow/tensor2tensor](https://github.com/tensorflow/tensor2tensor) 获取（Vaswani 等，2018）。

#### 致谢

我们感谢 Ashish Vaswani、Douglas Eck 与 David Dohan 富有成果的评论与启发。

[^1]: 我们尝试了不同超参数与不同网络规模，但它总是过拟合。
[^2]: 定义为失误率超过 5%。
[^3]: 此例中 *cabinet*（单数）就是一个一致性吸引子。
[^4]: 注意在 UT 中，自注意力与变换两部分的权重都在层间绑定。
[^5]: 附录 B 说明了 UT 在计算上如何比标准 Transformer 更强。

## 参考文献

[^1]: **Ahmed et al. (2017)** Karim Ahmed, Nitish Shirish Keskar, and Richard Socher. Weighted transformer network for machine translation. *arXiv preprint arXiv:1711.02132*, 2017.

[^2]: **Ba et al. (2016)** Jimmy Lei Ba, Jamie Ryan Kiros, and Geoffrey E Hinton. Layer normalization. *arXiv preprint arXiv:1607.06450*, 2016. URL [http://arxiv.org/abs/1607.06450](http://arxiv.org/abs/1607.06450).

[^3]: **Bahdanau et al. (2014)** Dzmitry Bahdanau, Kyunghyun Cho, and Yoshua Bengio. Neural machine translation by jointly learning to align and translate. *CoRR*, abs/1409.0473, 2014. URL [http://arxiv.org/abs/1409.0473](http://arxiv.org/abs/1409.0473).

[^4]: **Cho et al. (2014)** Kyunghyun Cho, Bart van Merrienboer, Caglar Gulcehre, Fethi Bougares, Holger Schwenk, and Yoshua Bengio. Learning phrase representations using RNN encoder-decoder for statistical machine translation. *CoRR*, abs/1406.1078, 2014. URL [http://arxiv.org/abs/1406.1078](http://arxiv.org/abs/1406.1078).

[^5]: **Chollet (2016)** Francois Chollet. Xception: Deep learning with depthwise separable convolutions. *arXiv preprint arXiv:1610.02357*, 2016.

[^6]: **Chu et al. (2017)** Zewei Chu, Hai Wang, Kevin Gimpel, and David McAllester. Broad context language modeling as reading comprehension. In *Proceedings of the 15th Conference of the European Chapter of the Association for Computational Linguistics: Volume 2, Short Papers*, volume 2, pp. 52–57, 2017.

[^7]: **Dhingra et al. (2017)** Bhuwan Dhingra, Zhilin Yang, William W Cohen, and Ruslan Salakhutdinov. Linguistic knowledge as memory for recurrent neural networks. *arXiv preprint arXiv:1703.02620*, 2017.

[^8]: **Dhingra et al. (2018)** Bhuwan Dhingra, Qiao Jin, Zhilin Yang, William W Cohen, and Ruslan Salakhutdinov. Neural models for reasoning over multiple mentions using coreference. *arXiv preprint arXiv:1804.05922*, 2018.

[^9]: **Gehring et al. (2017)** Jonas Gehring, Michael Auli, David Grangier, Denis Yarats, and Yann N. Dauphin. Convolutional sequence to sequence learning. *CoRR*, abs/1705.03122, 2017. URL [http://arxiv.org/abs/1705.03122](http://arxiv.org/abs/1705.03122).

[^10]: **Grave et al. (2016)** Edouard Grave, Armand Joulin, and Nicolas Usunier. Improving neural language models with a continuous cache. *arXiv preprint arXiv:1612.04426*, 2016.

[^11]: **Graves (2013)** Alex Graves. Generating sequences with recurrent neural networks. *CoRR*, abs/1308.0850, 2013. URL [http://arxiv.org/abs/1308.0850](http://arxiv.org/abs/1308.0850).

[^12]: **Graves (2016)** Alex Graves. Adaptive computation time for recurrent neural networks. *arXiv preprint arXiv:1603.08983*, 2016.

[^13]: **Graves et al. (2014)** Alex Graves, Greg Wayne, and Ivo Danihelka. Neural turing machines. *CoRR*, abs/1410.5401, 2014. URL [http://arxiv.org/abs/1410.5401](http://arxiv.org/abs/1410.5401).

[^14]: **Gulcehre et al. (2018)** Caglar Gulcehre, Misha Denil, Mateusz Malinowski, Ali Razavi, Razvan Pascanu, Karl Moritz Hermann, Peter Battaglia, Victor Bapst, David Raposo, Adam Santoro, et al. Hyperbolic attention networks. *arXiv preprint arXiv:1805.09786*, 2018.

[^15]: **Henaff et al. (2016)** Mikael Henaff, Jason Weston, Arthur Szlam, Antoine Bordes, and Yann LeCun. Tracking the world state with recurrent entity networks. *arXiv preprint arXiv:1612.03969*, 2016.

[^16]: **Hochreiter et al. (2003)** Sepp Hochreiter, Yoshua Bengio, Paolo Frasconi, and Jürgen Schmidhuber. Gradient flow in recurrent nets: the difficulty of learning long-term dependencies. *A Field Guide to Dynamical Recurrent Neural Networks*, 2003.

[^17]: **Joulin & Mikolov (2015)** A. Joulin and T. Mikolov. Inferring algorithmic patterns with stack-augmented recurrent nets. In *Advances in Neural Information Processing Systems, (NIPS)*, 2015.

[^18]: **Kaiser & Sutskever (2016)** Łukasz Kaiser and Ilya Sutskever. Neural GPUs learn algorithms. In *International Conference on Learning Representations (ICLR)*, 2016. URL [https://arxiv.org/abs/1511.08228](https://arxiv.org/abs/1511.08228).

[^19]: **Kaiser et al. (2017)** Łukasz Kaiser, Aidan N. Gomez, and Francois Chollet. Depthwise separable convolutions for neural machine translation. *CoRR*, abs/1706.03059, 2017. URL [http://arxiv.org/abs/1706.03059](http://arxiv.org/abs/1706.03059).

[^20]: **Kumar et al. (2016)** Ankit Kumar, Ozan Irsoy, Peter Ondruska, Mohit Iyyer, James Bradbury, Ishaan Gulrajani, Victor Zhong, Romain Paulus, and Richard Socher. Ask me anything: Dynamic memory networks for natural language processing. In *International Conference on Machine Learning*, pp. 1378–1387, 2016.

[^21]: **Lin et al. (2017)** Zhouhan Lin, Minwei Feng, Cicero Nogueira dos Santos, Mo Yu, Bing Xiang, Bowen Zhou, and Yoshua Bengio. A structured self-attentive sentence embedding. *arXiv preprint arXiv:1703.03130*, 2017.

[^22]: **Linzen et al. (2016)** Tal Linzen, Emmanuel Dupoux, and Yoav Goldberg. Assessing the ability of lstms to learn syntax-sensitive dependencies. *Transactions of the Association of Computational Linguistics*, 4(1):521–535, 2016.

[^23]: **Paperno et al. (2016)** Denis Paperno, Germán Kruszewski, Angeliki Lazaridou, Ngoc Quan Pham, Raffaella Bernardi, Sandro Pezzelle, Marco Baroni, Gemma Boleda, and Raquel Fernandez. The lambada dataset: Word prediction requiring a broad discourse context. In *Proceedings of the 54th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers)*, volume 1, pp. 1525–1534, 2016.

[^24]: **Parikh et al. (2016)** Ankur Parikh, Oscar Täckström, Dipanjan Das, and Jakob Uszkoreit. A decomposable attention model. In *Empirical Methods in Natural Language Processing*, 2016. URL [https://arxiv.org/pdf/1606.01933.pdf](https://arxiv.org/pdf/1606.01933.pdf).

[^25]: **Rae et al. (2016)** Jack Rae, Jonathan J Hunt, Ivo Danihelka, Timothy Harley, Andrew W Senior, Gregory Wayne, Alex Graves, and Tim Lillicrap. Scaling memory-augmented neural networks with sparse reads and writes. In *Advances in Neural Information Processing Systems*, pp. 3621–3629, 2016.

[^26]: **Seo et al. (2016)** Minjoon Seo, Sewon Min, Ali Farhadi, and Hannaneh Hajishirzi. Query-reduction networks for question answering. *arXiv preprint arXiv:1606.04582*, 2016.

[^27]: **Srivastava et al. (2014)** Nitish Srivastava, Geoffrey E Hinton, Alex Krizhevsky, Ilya Sutskever, and Ruslan Salakhutdinov. Dropout: a simple way to prevent neural networks from overfitting. *Journal of Machine Learning Research*, 15(1):1929–1958, 2014.

[^28]: **Sukhbaatar et al. (2015)** Sainbayar Sukhbaatar, arthur szlam, Jason Weston, and Rob Fergus. End-to-end memory networks. In C. Cortes, N. D. Lawrence, D. D. Lee, M. Sugiyama, and R. Garnett (eds.), *Advances in Neural Information Processing Systems 28*, pp. 2440–2448. Curran Associates, Inc., 2015. URL [http://papers.nips.cc/paper/5846-end-to-end-memory-networks.pdf](http://papers.nips.cc/paper/5846-end-to-end-memory-networks.pdf).

[^29]: **Sutskever et al. (2014)** Ilya Sutskever, Oriol Vinyals, and Quoc V. Le. Sequence to sequence learning with neural networks. In *Advances in Neural Information Processing Systems*, pp. 3104–3112, 2014. URL [http://arxiv.org/abs/1409.3215](http://arxiv.org/abs/1409.3215).

[^30]: **Tran et al. (2018)** Ke Tran, Arianna Bisazza, and Christof Monz. The importance of being recurrent for modeling hierarchical structure. In *Proceedings of NAACL’18*, 2018.

[^31]: **Vaswani et al. (2017)** Ashish Vaswani, Noam Shazeer, Niki Parmar, Jakob Uszkoreit, Llion Jones, Aidan N. Gomez, Lukasz Kaiser, and Illia Polosukhin. Attention is all you need. *CoRR*, 2017. URL [http://arxiv.org/abs/1706.03762](http://arxiv.org/abs/1706.03762).

[^32]: **Vaswani et al. (2018)** Ashish Vaswani, Samy Bengio, Eugene Brevdo, Francois Chollet, Aidan N. Gomez, Stephan Gouws, Llion Jones, Łukasz Kaiser, Nal Kalchbrenner, Niki Parmar, Ryan Sepassi, Noam Shazeer, and Jakob Uszkoreit. Tensor2tensor for neural machine translation. *CoRR*, abs/1803.07416, 2018.

[^33]: **Weston et al. (2015)** Jason Weston, Antoine Bordes, Sumit Chopra, Alexander M Rush, Bart van Merriënboer, Armand Joulin, and Tomas Mikolov. Towards ai-complete question answering: A set of prerequisite toy tasks. *arXiv preprint arXiv:1502.05698*, 2015.

[^34]: **Yogatama et al. (2018)** Dani Yogatama, Yishu Miao, Gabor Melis, Wang Ling, Adhiguna Kuncoro, Chris Dyer, and Phil Blunsom. Memory architectures in recurrent neural network language models. In *International Conference on Learning Representations*, 2018. URL [https://openreview.net/forum?id=SkFqf0lAZ](https://openreview.net/forum?id=SkFqf0lAZ).

[^35]: **Zaremba & Sutskever (2015)** Wojciech Zaremba and Ilya Sutskever. Learning to execute. *CoRR*, abs/1410.4615, 2015. URL [http://arxiv.org/abs/1410.4615](http://arxiv.org/abs/1410.4615).

## 附录 A 通用 Transformer 的详细结构

> *译者注：附录 A 在 arXiv v3 原文中仅含图 4 一幅图与一句图注，即"`Figure 4: The Universal Transformer with position and step embeddings as well as dropout and layer normalization.`"，没有正文段落。本译文据此只保留图注与结构说明。*

> **图 4：带位置嵌入与步数嵌入、以及 dropout 与层归一化的通用 Transformer。**
>
> *译者注：与图 2 相同，图 4 在原始 PDF 与 arXiv HTML 中都是矢量结构图，站点未提供可下载的位图，本档案不归档其图像。图 4 即图 2 的完整版本，在"嵌入输入符号 / 嵌入目标符号"之后明确画出了两级相加：先与位置嵌入相加，再与时间步嵌入相加；并在每个递归块内逐层标出"多头注意力 → 残差相加 → dropout → 层归一化"与"变换函数 → 残差相加 → dropout → 层归一化"的交替顺序。解码器一侧在多头自注意力之后多一个多头注意力（对编码器输出），最后经 softmax 输出概率。*

## 附录 B UT 与 Transformer 的计算能力对比

就计算能力而言，Transformer 与通用 Transformer 的关键差别在于顺序计算步数（也就是深度）。标准 Transformer 执行的操作总数随输入规模增长，但顺序操作的数目是常数，与输入规模无关，仅由层数决定。在有限精度的假设下，这一性质意味着标准 Transformer 不可能是计算通用的。然而，当我们把步数选为输入长度的函数时，通用 Transformer 就不受这一限制。注意，这一结论与是否采用自适应计算时间无关，但要求步数不是常数（即便它可能是确定性的）。由于通用 Transformer 在各个顺序计算步之间共享权重，训练之后动态改变步数才成为可能。

一个直观的例子是那些执行时必须顺序处理每个输入元素的函数。此时，对任意给定的深度 $T$，都能构造出一个长度 $N>T$ 的输入序列，使标准 Transformer 无法正确处理它。而只要选择一个恰当的、依赖输入长度的顺序步数，通用 Transformer、RNN 或神经 GPU 就能执行这样的函数。

> *译者注：附录 B 的配图同样是矢量结构图，无可下载位图。其内容是：左侧画出深度固定的标准 Transformer（横向"输入元素"轴与纵向"顺序步"轴，顺序步数恒为 $T$），右侧画出步数随输入长度增长的模型；图中用一条对角线说明当输入长度 $N>T$ 时，固定深度模型无法覆盖全部元素。*

## 附录 C 带动态停机的 UT

我们按如下方式在 TensorFlow 中实现基于 ACT（Graves，2016）的动态停机。在带动态停机的 UT 的每一步中，我们给定停机概率、余数（remainders）、到该步为止的更新次数以及前一步的状态（全部初始化为零），另有一个介于 0 与 1 之间的标量阈值（一个超参数）。随后我们为每个位置计算新状态，并依据每个位置的状态计算新的逐位置停机概率。UT 随即决定让某些越过阈值的位置停机，并更新其他位置的状态，直到模型在所有位置上都停机，或达到预定义的最大步数：

```python
# While-loop stops when this predicate is FALSE
# i.e. all ((probability < threshold) & (counter < max_steps)) are false
def should_continue(u0, u1, halting_probability, u2, n_updates, u3):
return tf.reduce_any(
            tf.logical_and(
                tf.less(halting_probability, threshold),
                tf.less(n_updates, max_steps)))
# Do while loop iterations until predicate above is false
(_, _, _, remainder, n_updates, new_state) = tf.while_loop(
    should_continue, ut_with_dynamic_halting, (state,
    step, halting_probability, remainders, n_updates, previous_state))
```

Listing 1：带动态停机的 UT。

下面展示每一步中的计算：

```python
def ut_with_dynamic_halting(state, step, halting_probability,
                            remainders, n_updates, previous_state):
    # Calculate the probabilities based on the state
    p = common_layers.dense(state, 1, activation=tf.nn.sigmoid,
        use_bias=True)
    # Mask for inputs which have not halted yet
    still_running = tf.cast(
        tf.less(halting_probability,1.0), tf.float32)
    # Mask of inputs which halted at this step
    new_halted = tf.cast(
        tf.greater(halting_probability + p * still_running, threshold),
            tf.float32) * still_running
    # Mask of inputs which haven't halted, and didn't halt this step
    still_running = tf.cast(
        tf.less_equal(halting_probability + p * still_running,
            threshold), tf.float32) * still_running
    # Add the halting probability for this step to the halting
    # probabilities for those inputs which haven't halted yet
    halting_probability += p * still_running
    # Compute remainders for the inputs which halted at this step
    remainders += new_halted * (1 - halting_probability)
    # Add the remainders to those inputs which halted at this step
    halting_probability += new_halted * remainders
    # Increment n_updates for all inputs which are still running
    n_updates += still_running + new_halted
    # Compute the weight to be applied to the new state and output:
    #   0 when the input has already halted,
    #   p when the input hasn't halted yet,
    #   the remainders when it halted this step.
    update_weights = tf.expand_dims(p * still_running +
                                    new_halted * remainders, -1)
    # Apply transformation to the state
    transformed_state = transition_function(self_attention(state))
    # Interpolate transformed and previous states for non-halted inputs
    new_state = ((transformed_state * update_weights) +
                 (previous_state * (1 - update_weights)))
    step += 1
    return (transformed_state, step, halting_probability,
            remainders, n_updates, new_state)
```

Listing 2：带动态停机的 UT 中每一步的计算。

## 附录 D 部分任务/数据集的描述

这里我们为 bAbI、主谓一致、LAMBADA 语言建模与学习执行（LTE）四类任务补充一些细节。

### D.1 bAbI 问答

bAbI 问答数据集（Weston 等，2015）由 20 个不同的合成任务组成[^6]。其目标是让每个任务检验语言理解与推理的一个独特方面，包括：从故事中的支撑事实进行推理、回答真/假类型的提问、计数、理解否定与不定知识、理解共指、时间推理、位置与大小推理、寻路，以及理解动机（各任务的示例请参见 Weston 等（2015）的表 1）。

该数据集有两个版本，一个含 1k 训练样本，另一个含 10k 样本。模型要想仅凭 1k 训练样本取得好结果，数据效率就很重要。此外，最初的想法是让单个模型在所有任务上接受评估（而非逐任务调参），这就是表 1 与附录 E 各表中的 **train joint**（联合训练）设置。

### D.2 主谓一致

主谓一致是预测英语句子中主语与动词之间数一致的任务。在该任务上取得成功，是模型能够学会近似句法结构的有力指标，因此 Linzen 等（2016）提出用它作为评估不同模型捕捉自然语言层级结构能力的代理指标。

Linzen 等（2016）为该任务的训练提出了两种实验设置：1）用语言建模目标训练，即下一词预测；2）作为二分类任务训练，即在给定句子的情况下预测动词的数。本文使用语言建模目标，也就是说我们给模型隐式监督，并依据正确动词形式相对错误动词形式的排序准确率进行评估。

在该任务中，为了得到不同难度级别，会使用"一致性吸引子"（agreement attractor），即一个或多个与主语数相反的中间名词，目的是迷惑模型。此时模型需要正确识别与给定动词对应的句法主语中心词，并忽略中间的吸引子，才能预测出该动词的正确形式。下面是该任务的一些示例，其中的主语与对应动词为粗体，一致性吸引子带下划线：

| | |
| --- | --- |
| 无吸引子： | *The boy smiles.* |
| 一个吸引子： | *The number of men is* not clear. |
| 两个吸引子： | *The ratio of men to women is* not clear. |
| 三个吸引子： | *The ratio of men to women and children is* not clear. |

### D.3 LAMBADA 语言建模

LAMBADA 任务（Paperno 等，2016）是一个宽上下文语言建模任务。给定一段叙事，目标是预测该段落中最后一句（目标句）的最后一个词（目标词）。这些段落的挑选方式很特殊：如果受试者看过长段落，就很容易猜出最后一个词；但如果只看目标词之前的目标句，就猜不出来[^7]。下面是数据集中的一个样本：

| | |
| --- | --- |
| 上下文： | |
| | "Yes, I thought I was going to lose the baby." |
| | "I was scared too," he stated, sincerity flooding his eyes. |
| | "You were?" "Yes, of course. Why do you even ask?" |
| | "This baby wasn't exactly planned for." |
| 目标句： | |
| | "Do you honestly think that I would want you to have a \_\_\_\_\_\_\_\_?" |
| 目标词： | |
| | miscarriage |

LAMBADA 任务就是给定整个段落（即上下文加目标句）来预测目标词。此外还提供了一个"对照集"（control set），其构造方式是随机抽取与构建 LAMBADA 时形状、大小相同的段落，但不以任何方式过滤。对照集用于在测试 LAMBADA 任务之前评估模型的标准语言建模水平，从而确保在 LAMBADA 上的低分不能简单归因于语言建模不够好。

该任务在两种设置下评估：作为**语言建模**（标准设置）与作为**阅读理解**。在前一种（更具挑战的）情况下，模型只在训练数据上做下一词预测训练，并在测试时对目标词评估（即模型被训练去预测所有词，而不是专门针对有挑战的目标词）。本文报告了通用 Transformer 在两种设置下的结果。

### D.4 学习执行（LTE）

LTE 是一组衡量模型学习执行计算机程序能力的任务，由 Zaremba 与 Sutskever（2015）提出。这些任务包括两个子集：1）程序求值任务（program、control 与 addition），旨在评估模型理解数值运算、if 语句、变量赋值、运算的复合性等方面的能力；2）记忆任务（copy、double 与 reverse）。

程序求值任务的难度由长度与嵌套两个参数化维度决定。长度参数是程序中出现的整数的位数（整数从 $[1, length]$ 中均匀选取），嵌套参数是我们被允许组合运算的次数。嵌套值越高，程序的解析树越深。例如，下面是一个以 length = 4、nesting = 3 生成的程序：

| | |
| --- | --- |
| 输入： | |
| | j=8584 |
| | for x in range(8): |
| | j+=920 |
| | b=(1500+j) |
| | print((b+7567)) |
| 目标： | |
| | 25011 |

## 附录 E bAbI 详细结果

**各任务最佳种子运行（10 次运行中）**

| 任务 id | 10K：train single | 10K：train joint | 1K：train single | 1K：train joint |
| --- | --- | --- | --- | --- |
| 1 | 0.0 | 0.0 | 0.0 | 0.0 |
| 2 | 0.0 | 0.0 | 0.0 | 0.5 |
| 3 | 0.4 | 1.2 | 3.7 | 5.4 |
| 4 | 0.0 | 0.0 | 0.0 | 0.0 |
| 5 | 0.0 | 0.0 | 0.0 | 0.5 |
| 6 | 0.0 | 0.0 | 0.0 | 0.5 |
| 7 | 0.0 | 0.0 | 0.0 | 3.2 |
| 8 | 0.0 | 0.0 | 0.0 | 1.6 |
| 9 | 0.0 | 0.0 | 0.0 | 0.2 |
| 10 | 0.0 | 0.0 | 0.0 | 0.4 |
| 11 | 0.0 | 0.0 | 0.0 | 0.1 |
| 12 | 0.0 | 0.0 | 0.0 | 0.0 |
| 13 | 0.0 | 0.0 | 0.0 | 0.6 |
| 14 | 0.0 | 0.0 | 0.0 | 3.8 |
| 15 | 0.0 | 0.0 | 0.0 | 5.9 |
| 16 | 0.4 | 1.2 | 5.8 | 15.4 |
| 17 | 0.6 | 0.2 | 32.0 | 42.9 |
| 18 | 0.0 | 0.0 | 0.0 | 4.1 |
| 19 | 2.8 | 3.1 | 47.1 | 68.2 |
| 20 | 0.0 | 0.0 | 2.4 | 2.4 |
| 平均错误 | 0.21 | 0.29 | 4.55 | 7.78 |
| 失败任务数 | 0 | 0 | 3 | 5 |

> *译者注：本表末尾"平均错误 / 失败任务数"两行为 arXiv v3 原文数值（表 1 中的 UT w/ dynamic halting 一行同此）。把上表 20 行的 1K / train joint 列自行求算术平均得 7.785（两位小数为 7.79），与原文的 7.78 相差 0.01；其余三列重算与原文一致（0.21、0.285→0.29、4.55）。本译文保留原文数值，不做修改。*

**全部种子（10 次运行）的平均值（± 方差）**

| 任务 id | 10K：train single | 10K：train joint | 1K：train single | 1K：train joint |
| --- | --- | --- | --- | --- |
| 1 | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.2 ± 0.3 | 0.1 ± 0.2 |
| 2 | 0.2 ± 0.4 | 1.7 ± 2.6 | 3.2 ± 4.1 | 4.3 ± 11.6 |
| 3 | 1.8 ± 1.8 | 4.6 ± 7.3 | 9.1 ± 12.7 | 14.3 ± 18.1 |
| 4 | 0.1 ± 0.1 | 0.2 ± 0.1 | 0.3 ± 0.3 | 0.4 ± 0.6 |
| 5 | 0.2 ± 0.3 | 0.8 ± 0.5 | 1.1 ± 1.3 | 4.3 ± 5.6 |
| 6 | 0.1 ± 0.2 | 0.1 ± 0.2 | 1.2 ± 2.1 | 0.8 ± 0.4 |
| 7 | 0.3 ± 0.5 | 1.1 ± 1.5 | 0.0 ± 0.0 | 4.1 ± 2.9 |
| 8 | 0.3 ± 0.2 | 0.5 ± 1.1 | 0.1 ± 0.2 | 3.9 ± 4.2 |
| 9 | 0.0 ± 0.0 | 0.0 ± 0.0 | 0.1 ± 0.1 | 0.3 ± 0.3 |
| 10 | 0.1 ± 0.2 | 0.5 ± 0.4 | 0.7 ± 0.8 | 1.3 ± 1.6 |
| 11 | 0.0 ± 0.0 | 0.1 ± 0.1 | 0.4 ± 0.8 | 0.3 ± 0.9 |
| 12 | 0.2 ± 0.1 | 0.4 ± 0.4 | 0.6 ± 0.9 | 0.3 ± 0.4 |
| 13 | 0.2 ± 0.5 | 0.3 ± 0.4 | 0.8 ± 0.9 | 1.1 ± 0.9 |
| 14 | 1.8 ± 2.6 | 1.3 ± 1.6 | 0.1 ± 0.2 | 4.7 ± 5.2 |
| 15 | 2.1 ± 3.4 | 1.6 ± 2.8 | 0.3 ± 0.5 | 10.3 ± 8.6 |
| 16 | 1.9 ± 2.2 | 0.9 ± 1.3 | 9.1 ± 8.1 | 34.1 ± 22.8 |
| 17 | 1.6 ± 0.8 | 1.4 ± 3.4 | 43.7 ± 18.6 | 51.1 ± 12.9 |
| 18 | 0.3 ± 0.4 | 0.7 ± 1.4 | 2.3 ± 3.6 | 12.8 ± 9.0 |
| 19 | 3.4 ± 4.0 | 6.1 ± 7.3 | 50.2 ± 8.4 | 73.1 ± 23.9 |
| 20 | 0.0 ± 0.0 | 0.0 ± 0.0 | 3.2 ± 2.5 | 2.6 ± 2.8 |
| 平均 | 0.73 ± 0.89 | 1.12 ± 1.62 | 6.34 ± 3.32 | 11.21 ± 6.65 |

## 附录 F bAbI 注意力可视化

我们给出若干示例在 bAbI 任务上注意力分布的可视化。注意力的可视化按不同时间步展示、基于所有事实与一个问题之上的不同头（图左侧不同颜色条表示不同头的注意力权重，共 4 个头）。

**来自任务 1 的示例：（求解需要 1 个支撑事实）**

| | |
| --- | --- |
| 故事： | |
| | John travelled to the hallway. |
| | Mary journeyed to the bathroom. |
| | Daniel went back to the bathroom. |
| | John moved to the bedroom |
| 问题： | |
| | Where is Mary? |
| 模型输出： | |
| | bathroom |

![图 5（a）第 1 步](${IMG}/e2-step1.png)

![图 5（b）第 2 步](${IMG}/e2-step2.png)

![图 5（c）第 3 步](${IMG}/e2-step3.png)

![图 5（d）第 4 步](${IMG}/e2-step4.png)

图 5：编码问题 *"Where is Mary?"* 时注意力分布的可视化。

**来自任务 2 的示例：（求解需要 2 个支撑事实）**

| | |
| --- | --- |
| 故事： | |
| | Sandra journeyed to the hallway. |
| | Mary went to the bathroom. |
| | Mary took the apple there. |
| | Mary dropped the apple. |
| 问题： | |
| | Where is the apple? |
| 模型输出： | |
| | bathroom |

![图 6（a）第 1 步](${IMG}/e2b-step1.png)

![图 6（b）第 2 步](${IMG}/e2b-step2.png)

![图 6（c）第 3 步](${IMG}/e2b-step3.png)

![图 6（d）第 4 步](${IMG}/e2b-step4.png)

图 6：编码问题 *"Where is the apple?"* 时注意力分布的可视化。

**来自任务 2 的示例：（求解需要 2 个支撑事实）**

| | |
| --- | --- |
| 故事： | |
| | John went to the hallway. |
| | John went back to the bathroom. |
| | John grabbed the milk there. |
| | Sandra went back to the office. |
| | Sandra journeyed to the kitchen. |
| | Sandra got the apple there. |
| | Sandra dropped the apple there. |
| | John dropped the milk. |
| 问题： | |
| | Where is the milk? |
| 模型输出： | |
| | bathroom |

![图 7（a）第 1 步](${IMG}/e3-step1.png)

![图 7（b）第 2 步](${IMG}/e3-step2.png)

![图 7（c）第 3 步](${IMG}/e3-step3.png)

![图 7（d）第 4 步](${IMG}/e3-step4.png)

图 7：编码问题 *"Where is the milk?"* 时注意力分布的可视化。

**来自任务 3 的示例：（求解需要 3 个支撑事实）**

| | |
| --- | --- |
| 故事： | |
| | Mary got the milk. |
| | John moved to the bedroom. |
| | Daniel journeyed to the office. |
| | John grabbed the apple there. |
| | John got the football. |
| | John journeyed to the garden. |
| | Mary left the milk. |
| | John left the football. |
| | Daniel moved to the garden. |
| | Daniel grabbed the football. |
| | Mary moved to the hallway. |
| | Mary went to the kitchen. |
| | John put down the apple there. |
| | John picked up the apple. |
| | Sandra moved to the hallway. |
| | Daniel left the football there. |
| | Daniel took the football. |
| | John travelled to the kitchen. |
| | Daniel dropped the football. |
| | John dropped the apple. |
| | John grabbed the apple. |
| | John went to the office. |
| | Sandra went back to the bedroom. |
| | Sandra took the milk. |
| | John journeyed to the bathroom. |
| | John travelled to the office. |
| | Sandra left the milk. |
| | Mary went to the bedroom. |
| | Mary moved to the office. |
| | John travelled to the hallway. |
| | Sandra moved to the garden. |
| | Mary moved to the kitchen. |
| | Daniel took the football. |
| | Mary journeyed to the bedroom. |
| | Mary grabbed the milk there. |
| | Mary discarded the milk. |
| | John went to the garden. |
| | John discarded the apple there. |
| 问题： | |
| | Where was the apple before the bathroom? |
| 模型输出： | |
| | office |

![图 8 示例（a）第 1 步](${IMG}/e1-step1.png)

![图 8 示例（b）第 2 步](${IMG}/e1-step2.png)

![图 8 示例（c）第 3 步](${IMG}/e1-step3.png)

![图 8 示例（d）第 4 步](${IMG}/e1-step4.png)

**图 9：编码问题 *"Where was the apple before the bathroom?"* 时注意力分布的可视化。**

> *译者注：本节第 4 张图在 arXiv v3 原文中编号为 **Figure 9**（跳过了 Figure 8），其四个子面板在原文中分别标为 (a) 第 1 步、(b) 第 2 步、(a) 第 3 步、(b) 第 4 步。此为原文编号错误，本译文保留原编号与标号，不改动，以便读者对照原文核查；顺序上它紧接图 7，对应"任务 3"（3 个支撑事实）的示例。*

[^6]: 数据集见 [https://research.fb.com/downloads/babi](https://research.fb.com/downloads/babi)。
[^7]: 数据集构造细节见 [http://clic.cimec.unitn.it/lambada/appendix_onefile.pdf](http://clic.cimec.unitn.it/lambada/appendix_onefile.pdf)。
