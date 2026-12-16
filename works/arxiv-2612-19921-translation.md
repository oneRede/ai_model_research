---
title: "预测式稀疏自编码器：面向时序基础模型机制可解释性的 JEPA 目标"
sourceTitle: "Predictive Sparse Autoencoders: A JEPA Objective for Mechanistic Interpretability of Time-Series Foundation Models"
sourceUrl: "https://arxiv.org/abs/2612.19921"
arxivId: "2612.19921"
sourceAuthor: "Mohamed Zaouidi, Amel Bouzeghoub, Sophie Chabridon"
author: "Mohamed Zaouidi、Amel Bouzeghoub、Sophie Chabridon"
affiliations: ["SAMOVAR, Télécom SudParis, Institut Polytechnique de Paris"]
sourcePublishedAt: "2026-12-12"
publishedAt: "2026-12-12"
type: "论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "baoyu-url-to-markdown 抓取 abs 页 + arXiv HTML 全文（LaTeXML）确定性重建 → baoyu-translate refined 全文逐译；评审修复图 1 与引用编号并校对全篇 62 处引用"
translationQuality: "A-"
sourceFigureCount: 4
tags:
  - 稀疏自编码器
  - 机制可解释性
  - 时序基础模型
  - JEPA
  - 表示学习
  - 特征吸收
pipelineRunId: "20261216-arxiv-2612-19921"
pipelineSource: "translate/20261216-arxiv-2612-19921/works-ready/arxiv-2612-19921-translation.md"
---

# 预测式稀疏自编码器：面向时序基础模型机制可解释性的 JEPA 目标

> 原文：[Predictive Sparse Autoencoders: A JEPA Objective for Mechanistic Interpretability of Time-Series Foundation Models](https://arxiv.org/abs/2612.19921)
> 作者：Mohamed Zaouidi、Amel Bouzeghoub、Sophie Chabridon（SAMOVAR, Télécom SudParis, Institut Polytechnique de Paris）
> 发布：2026 年 12 月 12 日｜arXiv:2612.19921v1（9 页 PDF，cs.LG / cs.AI）

**译者说明**：本文是一篇完整论文，正文 8 节（含致谢与参考文献），无附录。译稿逐节完整对译，与原文一一对应：4 张插图、2 张表、9 个编号公式、28 条参考文献（保留原文，编号与原文显示序号一致）。原文正文多处提到「附录（appendix）」中的额外实验与训练算法，但 v1 的 HTML/PDF 与源码包中均未包含附录，译稿按原文照录。

关于引用编号：arXiv HTML 的引用锚点内部编号（`bib.bibN`）与渲染后的文献显示序号并不一致，译稿已按渲染显示序号全部修正（例如 Mishra 2026 对应文献表第 24 条，Benidis et al. 2022 对应第 4 条）。

## 摘要

时序基础模型（TSFM）是强大的零样本预测器，但其内部机制仍鲜为人知。稀疏自编码器（SAE）是将大模型内部激活分解为人类可解释特征的一种有前景的方法。然而，现有 SAE 无法揭示 TSFM 的全部表征，因为它们一次只重建一个位置的激活，忽略了预测器内部状态本应承载的时间结构。我们提出 JEPA-SAE（Joint-Embedding Predictive Sparse Autoencoder，联合嵌入预测稀疏自编码器），它把稀疏编码器与一个潜空间预测器联合训练，使学到的特征能够捕捉具有时间预测性的结构。由此得到的字典揭示了 TSFM 内部承载的时序语义：从局部斜率、极值和突刺，到整条序列的趋势与季节状态。我们进一步把稀疏自编码器的可解释性工具包适配到时序基础模型，并在多个预测数据集上评估 JEPA-SAE。结果表明，联合嵌入预测在不损害重建保真度的前提下提升了可解释性。与仅做重建的字典相比，JEPA-SAE 揭示的时间概念更易于线性解码，在稀疏潜变量中也隔离得更干净。

## 引言

时序预测（TSF）支撑着能源、金融、运维、医疗和气候科学等各类领域的决策 [^4][^23]。为此，数十年的研究催生了丰富的预测方法，但每个模型通常只在单一数据集上训练。受大语言模型（LLM）成功的启发，近期工作转而在覆盖多个领域的异构语料上训练单一模型，从而得到时序基础模型（TSFM），例如 TimesFM [^14]、Chronos [^1] 和 Moirai [^27]。这些模型能够跨不同长度、频率和领域的序列进行零样本预测。支撑这些能力的一个关键因素，是捕获可迁移到彼此无关数据集上的时间依赖关系。

然而，与 LLM 一样，能力已经跑到了理解前面：我们能衡量 TSFM 预测得多准，却不知道它*为什么*或*如何*做出某个特定预测。回答这一问题的第一步，是理解模型内部表征了哪些时间概念（趋势、季节性、状态结构等），以及这些概念如何编码在激活之中。

与把模型当作黑箱的解释器 [^7][^8] 不同，机制可解释性试图把模型的预测逆向工程为人类可理解的内部计算机制，从而解释预测 [^5]。一个主要障碍是多义性（polysemanticity）：单个神经元会同时响应多个互不相关的概念 [^15]，使其激活难以解释。稀疏自编码器（SAE）通过学习一个过完备的稀疏字典来解决这一问题，把模型激活分解为更接近单个、人类可解释概念的特征 [^9][^13]。在大语言模型中，这些特征暴露出可读的结构，并同时支持分析与控制——从探测模型编码了什么，到引导模型的行为 [^26]。然而，这些进展大多局限于语言模型；同样的方法能否迁移到时序基础模型，在很大程度上仍未被探索。

近期一项研究迈出了解释 TSFM 的第一步：在 Chronos 上训练 Top-$k$ SAE，并报告学到的特征主要强调突变动态而非周期结构 [^24]。这一结果表明，稀疏字典能够恢复 TSFM 编码的有意义时间概念。但所报告的这种不均衡，指向的是目标函数的局限，而非 TSFM 本身的局限。突变事件在单个激活内就可见，而周期结构可能体现在激活如何从一个位置演化到下一个位置——SAE 的目标函数中没有任何东西约束这种演化。因此，这类字典解释了模型表征*什么*，却忽视了这些表征*如何*演化。分块词元化的 TSFM 具有因果掩码，因此第 $t$ 步的激活是由第 $t-1$ 步可用输入的严格超集计算得到的。输入前缀的序列因而构成一个因果滤子（causal filtration），隐藏激活也据此调整。独立重建每个激活的字典只能捕捉该滤子的瞬时内容，却丢弃了它的动态——而这正是预测器组织其内部状态所围绕的结构。此外，独立重建可能通过在不同位置偏移的潜变量上重复表示同一个时间概念而浪费字典容量 [^12]。时间稀疏自编码器（Temporal SAE）[^6] 通过对比目标鼓励相邻潜编码相似，部分缓解了这一局限，从而恢复更慢、更高层的特征。然而，这一目标惩罚了在相邻位置之间自然演化的时间结构，包括局部极值、斜率变化和短暂瞬变。更根本地说，它把潜变量转移偏向恒等映射，而恒等映射只能表达持续性。考虑以日粒度观察到的周季节模式。由于季节包络变化缓慢，对比对齐可以把它的存在表示为一个持续特征——一个表示「该模式存在」的静态标签。但它无法表示这个模式如何演化：每天施加一个固定相位推进，最终闭合成一个七步周期。周期本身、当前相位，以及该周期可预测的演化与真正意外之间的分离，全都从这个迭代构造中涌现出来，而这恰恰是自回归预测器所学到的计算结构。成对相似度目标没有表示这种动态的机制。

JEPA-SAE 学习状态转移，正是为了捕捉这种构造。我们按照联合嵌入预测的路线 [^20][^2][^3]，把稀疏字典与一个潜变量动力学算子 $P$ 联合训练，由 $P$ 从当前编码预测未来激活的编码。联合训练不是只学习重建单个激活的稀疏特征，而是把编码器推向激活轨迹中时间上可预测的成分：目标函数偏好既能重建当前激活、又能帮助预测下一个激活的潜变量方向。$P$ 只在训练时存在，推理时并不存在；因此在测试时，JEPA-SAE 就是一个标准稀疏自编码器，留下的只是预测目标在字典上刻下的印记。

**贡献。**

- 我们提出 JEPA-SAE：一种与潜变量动力学算子 $P$ 联合训练的稀疏字典，$P$ 预测未来激活的编码；因此一个潜变量只有在既能重建当前激活、又有助于预测下一个激活时才会被保留。$P$ 仅在训练时起作用，测试时 JEPA-SAE 是标准稀疏自编码器。
- 我们为在 TSFM 激活上训练的字典设计了一套评测协议，把语言模型字典评测 [^19] 扩展到预测任务，覆盖重建保真度、行为保持、概念可解码性和定向消融。
- 我们的评测表明：相对于只做重建的对应版本，预测目标保持了重建保真度与下游行为；并且从 JEPA-SAE 编码中解码概念比从仅重建字典中更容易，这种优势在域偏移下最明显——在域偏移下，它的概念在消融后也保持最干净的隔离。这些结果表明，TSFM 激活既编码快速局部动态，也编码缓慢结构（季节性、周期性、趋势），而仅重建目标与对比目标可能对缓慢成分恢复不足。

## 预备知识

**时序基础模型。** TSFM 是在大规模、异构的时序语料上预训练的 Transformer 预测器，并以零样本方式应用 [^14][^22][^21]。我们考虑仅解码器、分块词元化的 TSFM，这是 TimesFM、Timer 与 Moirai 背后的主流架构。单变量上下文先按其窗口统计量标准化，再切分为 $T$ 个互不重叠的分块 $\mathbf{x}_{t}\in\mathbb{R}^{p}$。嵌入层与 $N$ 个带因果掩码的 Transformer 块随后把分块序列映射为隐藏状态，使得 $\mathbf{h}^{n}_{t}$ 只依赖分块 $\mathbf{x}_{1:t}$：

$$
\mathbf{h}^{0}_{t}=\mathrm{Embed}(\mathbf{x}_{t}),\qquad \mathbf{h}^{n}_{t}=\mathrm{Block}^{n}\big(\mathbf{h}^{n-1}_{1:t}\big),\quad n=1,\dots,N,
\tag{1}
$$

最后，一个输出头把 $\mathbf{h}^{N}_{t}$ 映射为对下一个分块的预测，预训练则最小化下一分块误差 $\sum_{t}\lVert\mathrm{Head}(\mathbf{h}^{N}_{t})-\mathbf{x}_{t+1}\rVert_{2}^{2}$ 或其分位数版本。我们记 $\mathbf{a}_{t}\in\mathbb{R}^{d}$ 为在该堆叠某一固定层收集到的激活；这些激活就是下文各字典的输入。

**符号。** 所有向量均为行向量。全文用 $d$ 表示激活维度，$m\gg d$ 表示稀疏自编码器潜变量维度，$B$ 表示训练批大小。字典参数为 $\mathbf{W}_{\mathrm{enc}}\in\mathbb{R}^{d\times m}$、$\mathbf{W}_{\mathrm{dec}}\in\mathbb{R}^{m\times d}$、$\mathbf{b}_{\mathrm{enc}}\in\mathbb{R}^{m}$ 和 $\mathbf{b}_{\mathrm{dec}}\in\mathbb{R}^{d}$；位置 $t$ 的稀疏编码为 $\mathbf{z}_{t}\in\mathbb{R}_{\geq 0}^{m}$，重建为 $\hat{\mathbf{a}}_{t}\in\mathbb{R}^{d}$。不需要时我们省略位置下标。

**稀疏自编码器。** 叠加（superposition）把比维度更多的概念塞进激活空间 [^15]；SAE 通过学习一个过完备字典来解耦它们，使稀疏编码与单个概念对齐 [^13][^9]。编码器先计算预激活 $\mathbf{f}(\mathbf{a})$，非线性函数 $\psi$ 把它们映射为非负编码，解码器再由编码重建激活：$\mathbf{W}_{\mathrm{dec}}$ 的各行（保持单位范数）就是字典元素，$\mathbf{z}$ 保存它们的系数。标准 SAE 取 $\psi=\mathrm{ReLU}$，并在重建与 $L_{1}$ 稀疏惩罚之间权衡，其中 $\lambda$ 设定保真度与稀疏性之间的折中：

$$
\mathbf{f}(\mathbf{a})=(\mathbf{a}-\mathbf{b}_{\mathrm{dec}})\mathbf{W}_{\mathrm{enc}}+\mathbf{b}_{\mathrm{enc}},
\tag{2}
$$

$$
\mathbf{z}=\psi\big(\mathbf{f}(\mathbf{a})\big),\qquad \hat{\mathbf{a}}=\mathbf{z}\,\mathbf{W}_{\mathrm{dec}}+\mathbf{b}_{\mathrm{dec}},
\tag{3}
$$

$$
\mathcal{L}_{\mathrm{SAE}}=\underbrace{\lVert\mathbf{a}-\hat{\mathbf{a}}\rVert_{2}^{2}}_{\text{重建}}\;+\;\lambda\,\underbrace{\lVert\mathbf{z}\rVert_{1}}_{\text{稀疏}},
\tag{4}
$$

**Top-$k$ 与 BatchTopK。** Top-$k$ SAE [^16] 用约束代替惩罚：$\psi$ 保留 ReLU 之后最大的 $k$ 个预激活，其余置零，因此 $\lVert\mathbf{z}\rVert_{0}\leq k$ 由构造保证，式 (4) 中的 $\lambda$ 项也随之消失。BatchTopK [^10] 在整个批次上联合施加约束：它保留全部 $B$ 个激活中最大的 $kB$ 个预激活，因此 $k$ 只在平均意义上被强制，每个位置可以使用它所需的任意多个潜变量。

**嵌套字典与特征吸收。** 大字典会遭遇*特征吸收*（feature absorption）：追踪一般概念的潜变量，在更具体的潜变量同时激活的输入上停止放电，于是一般特征的角色被吸收，编码不再反映概念层级 [^12]。Matryoshka SAE（套娃式 SAE）[^11] 通过嵌套来缓解这一问题。把 $m$ 个潜变量按前缀顺序排列为 $m_{1}<\dots<m_{G}=m$，每个前缀都必须独立重建激活：

$$
\mathcal{L}_{\mathrm{matry}}=\sum_{g=1}^{G}\big\lVert\mathbf{a}-\mathbf{z}_{1:m_{g}}\mathbf{W}_{\mathrm{dec}}^{1:m_{g}}-\mathbf{b}_{\mathrm{dec}}\big\rVert_{2}^{2},
\tag{5}
$$

其中 $\mathbf{z}_{1:m_{g}}$ 是编码的前 $m_{g}$ 个分量，$\mathbf{W}_{\mathrm{dec}}^{1:m_{g}}$ 是对应的解码器行。嵌套迫使靠前的前缀承载一般结构，靠后的前缀补充细节。

## 方法

![图 1](imgs/arxiv-2612-19921/fig01_fig_architecture.png)

**图 1**：JEPA-SAE 在一个冻结时序基础模型的固定层所收集的激活上，把稀疏字典与潜空间预测器联合训练。上下文编码器与解码器通过稀疏编码 $\mathbf{z}_{t}$ 重建激活 $\mathbf{a}_{t}$，预测器 $P$ 把该编码向前推进一个位置，并在 $L_{1}$ 损失下与目标编码 $\mathbf{z}_{t+1}$ 匹配——后者由编码器的指数移动平均副本从 $\mathbf{a}_{t+1}$ 计算得到。虚线区域内的模块只在训练时运行，因此推理时 JEPA-SAE 退化为标准稀疏自编码器。

JEPA-SAE 在标准稀疏自编码器上增加了一个预测目标，鼓励其表征保留时间动态。训练期间它涉及四个模块：上下文编码器、解码器、目标编码器与预测器。上下文编码器与解码器构成式 (2)–(3) 的字典；目标编码器是上下文编码器的指数移动平均（EMA）副本；预测器是单个算子 $P:\mathbb{R}^{m}\to\mathbb{R}^{m}$。总体目标是让字典具有时间预测性：训练 $P$ 从上下文编码器在位置 $t$ 产生的*稀疏编码*出发，预测目标编码器在下一个位置产生的稀疏编码。因此预测的两端是同一种编码，都由同一个稀疏非线性函数 $\psi$ 生成，预测信号也就与字典在下游暴露的码空间处于同一空间。字典是推理时使用的主要对象；而目标编码器与 $P$ 只在训练期间活跃。下面依次说明字典、预测目标、组合训练损失与推理契约；附录中的算法总结了单步训练过程（译注：v1 原文未附该附录）。

### 字典

字典是采用 BatchTopK 稀疏性的 Matryoshka SAE，把式 (5) 的嵌套分解与预备知识中的 BatchTopK 约束结合起来。它在每个位置独立应用，BatchTopK 池则取自一个批次内的全部位置。这一骨干选择与我们的贡献正交——我们的方法可以附加到任何形如式 (2)–(3) 的字典上。

### 预测目标

由于 Transformer 堆叠带因果掩码（式 (1)），$t+1$ 处的目标整合了位置 $t$ 的状态尚未见过的时序分块，因此这一预测是真正的预测问题，而不是对共享上下文的重建。下面依次详述上下文编码器、目标编码器、预测与损失。

**上下文编码器。** 上下文编码器就是字典编码器本身，不增加参数。在位置 $t$，它产生式 (2)–(3) 的稀疏编码 $\mathbf{z}_{t}=\psi\big(\mathbf{f}(\mathbf{a}_{t})\big)$；解码器由此重建，所有下游分析也读取这一编码。把该编码送入预测器，就把预测目标与字典暴露的表征绑在一起：预测只能通过稀疏选择之后的取值来塑造潜变量。因此，目标函数揭示的任何时间结构都必须写入编码本身。

**目标编码器。** 目标编码器 $\bar{\mathbf{f}}$ 与上下文编码器共享架构，但使用参数 $\bar{\theta}$，它是编码器参数 $\theta=(\mathbf{W}_{\mathrm{enc}},\mathbf{b}_{\mathrm{enc}})$ 的 EMA 副本。作用于下一个位置的激活，它产生预测目标：

$$
\mathbf{z}_{t+1}=\psi\big(\bar{\mathbf{f}}(\mathbf{a}_{t+1})\big),\qquad\texttt{stopgrad},
\tag{6}
$$

即在字典自身稀疏非线性 $\psi$ 下位置 $t+1$ 的稀疏编码；梯度只流经上下文编码器，目标编码器由停梯度（stop-gradient）保持固定。目标经过稀疏化，因此预测器学到的是预测字典的输出，匹配它已经作为输入收到的稀疏编码。

**预测。** 预测器把稀疏编码向前推进一个位置：

$$
\hat{\mathbf{z}}_{t+1}=\psi\big(P(\mathbf{z}_{t})\big),
\tag{7}
$$

得到模型对目标 $\mathbf{z}_{t+1}$ 的估计。在 $P$ 之后施加稀疏非线性，确保预测与目标位于同一空间：两者都是由同一 BatchTopK 规则选出的稀疏编码。因此，预测目标比较的是下一步哪些潜变量变为激活、以及以何种强度激活。在这个意义上，$P$ 是字典码空间上的算子，把一个位置的活动集合带到下一个位置的活动集合。

**损失。** 预测目标用 $L_{1}$ 惩罚最小化残差 $\boldsymbol{\varepsilon}_{t}=\hat{\mathbf{z}}_{t+1}-\mathbf{z}_{t+1}$。与二次惩罚相比，$L_{1}$ 损失对少量大的预测误差不那么敏感，鼓励这些稀有事件集中在残差中，而不是被平滑到许多潜变量维度上。对每个位置：

$$
\mathcal{L}_{\mathrm{pred}}=\big\lVert\hat{\mathbf{z}}_{t+1}-\mathbf{z}_{t+1}\big\rVert_{1}.
\tag{8}
$$

### 训练目标

训练目标把字典重建损失与预测目标以及辅助的死亡潜变量损失 $\mathcal{L}_{\mathrm{aux}}$ 结合起来；后者把重建残差路由经过不活跃的潜变量以使其复活 [^16]：

$$
\mathcal{L}=\underbrace{\lVert\hat{\mathbf{a}}_{t}-\mathbf{a}_{t}\rVert_{2}^{2}}_{\mathcal{L}_{\mathrm{recon}}}\;+\;\alpha\,\mathcal{L}_{\mathrm{pred}}\;+\;\mathcal{L}_{\mathrm{aux}}.
\tag{9}
$$

与 Matryoshka SAE 一样，$\mathcal{L}_{\mathrm{recon}}$ 也包含式 (5) 的前缀重建。系数 $\alpha$ 是平衡两个目标的唯一旋钮：$\alpha=0$ 退化为普通字典，更大的值则以一定的重建代价换取预测结构。

**联合训练。** 字典编码器与预测器通过最小化式 (9) 联合优化。预测损失通过稀疏编码 $\mathbf{z}_{t}$ 反向传播，鼓励编码器学习保留时间可预测结构的稀疏表征。目标编码器不接收梯度，其参数只通过 EMA 规则更新：$\bar{\theta}\leftarrow\tau\bar{\theta}+(1-\tau)\theta$。因此，预测目标只在训练期间用于引导稀疏字典走向时间上可预测的表征；推理只依赖训练好的稀疏自编码器。

### 推理契约

预测器 $P$ 与 EMA 目标编码器只在训练期间用于通过式 (9) 的预测目标塑造编码器。训练结束后两者都被丢弃，在推理时不扮演任何角色。因此推理由标准稀疏自编码器流水线构成：每个激活用式 (2)–(3) 编码和解码。BatchTopK 替换为逐位置的 top-$\kappa$ 选择，使稀疏性确定且与批次组成无关。于是，JEPA-SAE 拥有与标准稀疏自编码器完全相同的推理接口，所有下游分析都可以在与基线相同的接口下进行。

## 相关工作

**面向可解释性的稀疏字典。** 叠加中的特征促使人们把激活分解为过完备字典 [^15]，稀疏自编码器在语言模型中恢复了这类特征 [^13][^9][^26]。一系列工作改进字典本身：从 $L_{1}$ 惩罚到 Top-$k$ [^16]、BatchTopK [^10] 与 Matryoshka [^11] 变体，并由 SAEBench [^19] 做基准评测、进一步改进以减轻特征吸收 [^12]。这些进展提高了稀疏字典的质量，但仍把隐藏激活当作独立观测，而不是潜变量动力学过程的相继状态。

**解释时序基础模型。** [^24] 首次把稀疏自编码器应用于 TSFM：在 Chronos 上训练仅重建的 Top-$k$ SAE，并用因果消融揭示出一种随深度变化的层级——模型强调突变动态检测而非周期结构。TimeSAE [^25] 则寻求对黑箱时序模型的忠实、对分布偏移鲁棒的解释。两者都从激活中恢复*静态*特征；我们则把潜变量*如何演化*纳入学习它们的目标函数。

**稀疏自编码器中的时间结构。** 字典层面最接近的工作是在相邻位置之间加入对比一致性项，以在语言中恢复更平滑、更少局部性的概念 [^6]。我们在假设的动态与应用领域两方面都不同：成对编码对齐把潜变量转移偏向恒等映射，表达的是持续性而非学到的动态。相比之下，我们把状态转移作为自由算子，学习时序基础模型因果掩码激活上的转移，并与定义其状态空间的字典联合优化。

**联合嵌入预测架构。** JEPA [^20] 及其在图像和视频上的实例 I-JEPA [^2] 与 V-JEPA [^3] 在 EMA 教师下通过预测潜空间中的掩码目标来学习表征；SparseJEPA [^17] 对 JEPA 编码器做稀疏化以用于迁移学习。与 JEPA 不同，我们的目标不是学习表征，而是解释已有的表征。因此我们只用预测目标在训练期间塑造字典；优化结束后丢弃预测器，推理时留下标准 SAE。

## 实验

稀疏性–重建前沿几乎无法说明字典的潜变量是否匹配模型实际使用的结构 [^16][^19]。因此我们围绕三个问题组织本节。**RQ1：** 预测目标是否保持重建保真度与预测器的行为？**RQ2：** 它是否改善从快速局部动态到缓慢全局结构的多个时间尺度上可解释时间概念的恢复？**RQ3：** 它是否更好地把这些概念隔离到单个稀疏潜变量中？

### 实验设置

**模型。** 我们在两个冻结的仅解码器、分块词元化 TSFM 上评估 JEPA-SAE：Moirai 2.0 [^21]（$d=384$）与 Timer [^22]（$d=1024$）。对每个模型，我们在残差流的第 3 层与第 5 层训练独立字典，并覆盖稀疏扫描 $k\in\{20,40,80,160\}$。

除非另有说明，所有报告结果都使用 Moirai 2.0、第 3 层残差流和 $k=20$。Timer 上的额外实验，以及完整的层与稀疏扫描，见附录（译注：v1 原文未附该附录）。

**数据集。** 所有字典都在 LOTSA [^27] 上训练，并在两个语料上评估：留出的 LOTSA，以及四个 ETT 电力变压器数据集 [^28]（按小时采样的 ETTh1/2 与按 15 分钟采样的 ETTm1/2），后者属于分布外数据。所有探测与解耦实验都在 ETT 上运行。

**基线。** 我们把 JEPA-SAE 与三个在相同激活上、匹配 $(m,k)$ 训练的字典比较：Top-$k$ [^16]、Matryoshka BatchTopK [^11] 与 [^6] 的对比–时间 SAE。Matryoshka BatchTopK 基线正是 JEPA-SAE 去掉预测目标后的骨干，因此它同时充当仅重建对照。

**协议。** 每个基线都用从同一冻结 TSFM 提取的完全相同的激活训练，并对预激活采用共同的解码器范数重标定。对稀疏扫描中的每个取值，所有架构共享相同的目标 $k$，因此比较始终在匹配的稀疏性下进行。

### 训练细节

所有实验在所有基线间使用相同的优化设置，以隔离预测目标的效应。在头条配置下，字典在 $d=384$ 时使用 $m=6086$ 个潜变量，扩展因子 $m/d\approx 15.8$，平均稀疏性 $k=20$；Matryoshka 变体使用 $G=3$ 个嵌套前缀 $(m_{1},m_{2},m_{3})=(600,5486,6086)$。对 JEPA-SAE，预测权重为 $\alpha=1$，预测器 $P$ 是单个线性映射，权重衰减 $10^{-4}$，EMA 目标使用 $\tau=0.996$。每个字典都用 Adam 训练，学习率 $5\times 10^{-3}$，全程使用式 (9) 的辅助死亡潜变量损失。所有字典都在单块 32GB 显存的 NVIDIA Tesla V100 GPU 上训练。

### 重建与预测保真度（RQ1）

本实验考察：加入预测目标是否损害字典的重建质量；若是，重建保真度的任何损失是否影响预测器的行为。我们用均方误差（MSE）、方差解释比例（FVE）[^11][^6] 和余弦相似度（CS）量化重建保真度。MSE 与 FVE 共同惩罚方向与幅度上的误差，而余弦相似度因对尺度不变而只分离方向一致性。$\mathrm{FVE}$ 只衡量激活被重建得多忠实，并不能告诉我们剩余的重建误差是否影响 hook 下游的计算。因此我们还报告损失恢复率（Loss Recovered）[^19]，它衡量重建后的激活在多大程度上保持预测器的行为。设 $\mathbf{y}$ 为未修改模型的预测，$\hat{\mathbf{y}}$ 为把重建插入该位点后的预测，$\mathbf{y}_{0}$ 为把该位点激活置零的零干预下的预测；令 $H$ 为 Huber 距离，则 $R=\big(H(\mathbf{y}_{0},\mathbf{y})-H(\hat{\mathbf{y}},\mathbf{y})\big)/H(\mathbf{y}_{0},\mathbf{y})$。这就是 SAEBench 定义 $(H^{*}-H_{0})/(H_{\mathrm{orig}}-H_{0})$ 在以未修改预测为参考时的特化（$H_{\mathrm{orig}}=0$）。因此，当重建不改变预测器行为时 $R=1$，而当它保留的行为不比消融该激活更多时 $R=0$。由于每个字典都在 LOTSA 上训练，ETT 评测是分布外的，检验的是学到的方向能否迁移到未见领域，而不只是拟合训练分布。

预测目标不会降低保真度或行为（图 2）。在 $L_{0}=20$ 时，JEPA-SAE 达到 FVE 0.82 与损失恢复率 0.93，而仅重建的 Matryoshka 骨干分别为 0.79 与 0.89。在 $L_{0}=40$ 时，两者在两个指标上相差至多 0.01。对比–时间基线在 $L_{0}=20$ 时 FVE 为 0.71，比 JEPA-SAE 低 0.11。Top-$k$ 在整个过程中重建最好，在 $L_{0}=20$ 时比 JEPA-SAE 高 0.04 的 FVE 和 0.03 的损失恢复率。因此，该目标保持了重建质量与下游行为，并且在最紧预算下相对于其骨干同时提升了二者。

![图 2](imgs/arxiv-2612-19921/fig02_fig_core_metrics_ett_col.svg)

**图 2**：保真度与行为保持。在分布外 ETT 激活上，不同稀疏预算 $L_{0}\in\{20,40,80,160\}$ 下的重建与损失恢复指标。箭头标出改进方向。JEPA-SAE 在整个扫描上匹配其仅重建的 Matryoshka 骨干，并在最紧预算下超过它。

### 稀疏探测（RQ2）

RQ2 追问预测目标是否改善从快速局部动态到缓慢全局结构的多个时间尺度上可解释时间概念的恢复。我们用稀疏探测 [^16][^19] 评估这一性质。稀疏探测衡量一个概念是否集中在字典的少数潜变量中。对每个概念，我们首先按训练划分上正例与负例的平均激活差对潜变量排序，保留前 $k$ 个；然后仅使用这些潜变量，以固定正则化强度拟合一个 $L_{1}$ 正则化逻辑探针 [^18]。我们报告 $k\in\{1,2,5\}$ 上的留出 AUROC：较小的 $k$ 检验一个概念是否由单个潜变量承载，较大的 $k$ 评估它是否只分布在少数潜变量上。

**LOTSA 上的域身份。** 每个窗口按其 LOTSA 源数据集标注（交通、天气、M4 等；$N=16$ 类），这是没有估计误差的精确元数据标签。我们对编码在窗口上做均值池化，然后为每个类拟合一个一对多探针。这检验的是字典能否分离 TSFM 已内化的粗粒度生成状态，而不仅仅是重建其激活。JEPA-SAE 在每个探针稀疏度上取得最高分（图 3）：单个潜变量时达到 0.71，五个时达到 0.89，而 Top-$k$ 为 0.84、Matryoshka 骨干为 0.77、对比–时间字典为 0.72。由于骨干与 JEPA-SAE 只差预测目标，$k=5$ 时 0.12 的差距表明该目标把域身份集中到了少数潜变量中。

![图 3](imgs/arxiv-2612-19921/fig03_fig_lotsa_probe.svg)

**图 3**：域身份探测。在 LOTSA 上随探针潜变量数 $k$ 变化的探测结果。JEPA-SAE 在每个 $k$ 上都取得最高分。

**ETT 上的时间概念。** 我们从原始输入窗口构造九个二元概念，覆盖两个时间尺度。五个定义在分块层面，各自从该分块自己的片段计算：分块斜率的符号（最陡上升与最陡下降四分位）、是否存在局部最大或最小值、是否存在突刺（spike）或骤降（drop）。四个定义在窗口层面，从整个输入窗口计算，并在边界词元（最后一个有效位置）上探测——在因果注意力下它已经看到整个窗口，遵循 [^18] 的末词元探测协议：季节性（已知周期处谱功率占比的最高与最低四分位）、周期性（谱峰比值的最高与最低四分位，不需要已知周期），以及强上升或下降趋势（最陡有符号斜率四分位对死区平坦窗口）。我们把 ETT 切分为整块时间段，使任何窗口都不跨越探针训练/测试边界。每个概念都在两个时间尺度之一上概括序列的动态：单个分块的局部动态，或整个窗口的全局动态。

表 1 显示，JEPA-SAE 在除突刺（所有字典都接近随机水平）之外的每个概念上都达到最佳或并列最佳 AUROC。分块层面最清晰的区分是斜率：JEPA-SAE 解码达到 0.94，而对比–时间基线最低，为 0.84——其对齐项恰恰抑制这种局部概念。在四个窗口层面概念上，JEPA-SAE 得分 0.74 到 0.77，比次佳字典高 0.03 到 0.09。因此，跨分块的预测目标同时恢复了两种结构：对比目标抑制的局部概念，以及预测器必须承载的缓慢结构。

**表 1**：时间概念的稀疏探测。在分布外 ETT 的留出时间块上的 AUROC。分块概念在分块位置读取，窗口概念在边界词元读取。JEPA-SAE 在九个概念中的八个上最佳或并列最佳，最大差距出现在窗口层面。

|  | 分块层面 |  |  |  |  | 窗口层面 |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 字典 | 斜率 | 局部最大 | 局部最小 | 突刺 | 骤降 | 季节性 | 周期性 | 上升趋势 | 下降趋势 |
| Top-$k$ | 0.86 | 0.69 | 0.66 | 0.52 | 0.52 | 0.61 | 0.57 | 0.54 | 0.63 |
| Matryoshka | 0.91 | 0.71 | **0.68** | **0.55** | 0.53 | 0.67 | 0.63 | 0.66 | 0.71 |
| Temporal | 0.84 | 0.71 | **0.68** | 0.54 | **0.55** | 0.70 | 0.65 | 0.69 | 0.74 |
| JEPA-SAE | **0.94** | **0.73** | **0.68** | 0.52 | **0.55** | **0.75** | **0.74** | **0.77** | **0.77** |

### 定向干预：TPP 与 SCR（RQ3）

探测表明一个概念是否可解码，而定向干预检验它是否*被隔离*。我们把 SAEBench 的两个干预指标适配到 ETT。对*定向探针扰动*（TPP），我们按每个潜变量的平均激活乘以解码方向在概念探针上的投影来排序，对排名最高的潜变量做零消融，然后测量该概念探针准确率的下降（*预期效应*）与所有其他概念平均下降（*非预期效应*）的差异。TPP 得分是二者之差。对*虚假相关消除*（SCR），我们把动态目标概念（趋势方向或季节强度）与静态干扰因子（通道身份）配对，在两者相关的划分上训练探针，并报告消融干扰潜变量后去除的虚假依赖比例。对两个指标，得分越高表示概念隔离越干净。

图 4 报告了固定消融十个潜变量时两个指标的结果。在 TPP 上，JEPA-SAE 在最紧预算下与其 Matryoshka 骨干持平，并在 $L_{0}=40$ 时翻倍，得分 0.087 对 0.042；而 Top-$k$ 与对比–时间字典在这两个预算下都低于 0.04。SCR 的结果没有歧义：JEPA-SAE 是唯一在每个预算下得分都保持为正的字典，在 $L_{0}\leq 80$ 期间维持在 0.18 附近；而每个基线都在扫描中的某处转为负值，意味着消融其干扰潜变量时，目标信号连同虚假线索一起被破坏。负分表明字典把静态通道签名与动态概念纠缠在共享潜变量中，而 JEPA-SAE 把它们保持在可分离的方向上。因此，JEPA-SAE 编码中发现的概念可以被干净地移除，这正是隔离的操作性含义。

![图 4](imgs/arxiv-2612-19921/fig04_fig_tpp_scr_n10.svg)

**图 4**：概念隔离。ETT 上固定消融次数 $n=10$ 时，TPP 与 SCR 随稀疏预算 $L_{0}$ 的变化。虚线标出 $\mathrm{SCR}=0$。JEPA-SAE 在 $L_{0}=40$ 时取得最佳 TPP，并且是唯一在每个预算下 SCR 都为正的字典。

### 消融

每个消融只改变预测目标的一个要素，其余保持头条配置。表 2 报告保真度以及表 1 中的斜率与周期性探针（每个时间尺度取一个概念）。*无预测*设 $\alpha=0$，恢复 Matryoshka 骨干，在斜率上损失 0.04、在周期性上损失 0.10，因此预测项正是同时换来两类结构的原因。*地平线 $t{+}4$* 预测前方四个位置而非一个位置，取得最佳周期性得分（0.76），但损失保真度（FVE 0.76，损失恢复率 0.84），表明更长的地平线以真实代价把编码推向缓慢结构。*在线目标*（$\tau=0$）与*过去目标*（预测从 $t$ 之前抽取的位置）取得最佳 FVE（0.84），却把周期性分别压到 0.50 与 0.56，可见限制时间结构的并不是重建质量。在因果掩码下，过去目标已经包含在位置 $t$ 的状态中；它的失败证实收益来自预测指向未来，而不是仅来自额外的训练信号。

**表 2**：预测目标的消融，头条配置（Moirai 2.0，第 3 层残差流，$k=20$），在分布外 ETT 上评测。斜率与周期性是表 1 的稀疏探测概念。*无预测*是仅重建的 Matryoshka 骨干；*过去目标*是一个对照，其预测目标不再位于未来。

|  | 保真度 |  | 探针 AUROC |  |
| --- | --- | --- | --- | --- |
| 变体 | FVE $\uparrow$ | 损失恢复率 $\uparrow$ | 斜率 | 周期性 |
| JEPA-SAE（完整） | 0.82 | 0.93 | 0.94 | 0.74 |
| 无预测（$\alpha{=}0$） | 0.79 | 0.89 | 0.90 | 0.64 |
| 地平线 $t{+}4$ | 0.76 | 0.84 | 0.88 | 0.76 |
| 在线目标（$\tau{=}0$） | 0.84 | 0.91 | 0.82 | 0.5 |
| 过去目标（对照） | 0.84 | 0.91 | 0.85 | 0.56 |

## 结论

我们提出了 JEPA-SAE，一种用于时序基础模型的稀疏自编码器，其字典与一个潜空间预测器联合训练。预测器把激活序列的动态变成训练信号的一部分。由于编码必须支持对下一个潜变量状态的预测，编码器被推向时间上可预测的结构，而不是任何恰好能重建单个激活的结构。为了评估由此产生的字典，我们把一套可解释性评测套件适配到时序数据，将重建与行为保持检查、对域身份与时间因素的稀疏探测，以及检验概念是否被隔离而非仅仅可解码的定向干预配对。在这些评测中，预测目标提升了概念从编码中解码的效果以及消融的干净程度，同时不损害重建保真度或下游行为保持。推理时 JEPA-SAE 是标准 SAE，因此现有可解释性工具包可以原样使用；而目标编码器、预测器及其超参数仍是训练期成本。我们的评测仍通过代理指标衡量可解释性，且所探测的概念由输入序列计算得到，因此这些结果表明概念更可解码、隔离得更好，而不是说单个潜变量对人而言更容易阅读。本研究也局限于仅解码器、分块词元化的 TSFM。因此未来工作应把这些代理指标与人工或自动特征描述配对，并检验该目标能否迁移到其他预测器架构。我们把这视为迈向两类目标的一步：一是对基础模型预测器如何表征时间结构给出机制性说明，二是让可解释性目标反映模型被训练去执行的计算，而不是单个激活的几何。

## 致谢

本工作全部或部分由 Investment for the Future 计划下的 RéCLasSIF 项目 ANR-23-INDF-0006 资助。本研究的额外支持来自 CETPartnership 的 Joint Call 2025。CETPartnership 的研究项目由 European Commission（Grant Agreement No. 101069750）及 CETP 网站列出的国家资助机构共同资助（https://cetpartnership.eu/about-us/members/）。

## 参考文献

[^1]: **Ansari et al. (2024)** A. F. Ansari, L. Stella, C. Turkmen, X. Zhang, P. Mercado, H. Shen, O. Shchur, S. S. Rangapuram, S. Pineda Arango, S. Kapoor, J. Zschiegner, D. C. Maddix, H. Wang, M. W. Mahoney, K. Torkkola, A. G. Wilson, M. Bohlke-Schneider, and Y. Wang Chronos: learning the language of time series. Transactions on Machine Learning Research. Note: arXiv:2403.07815

[^2]: **Assran et al. (2023)** M. Assran, Q. Duval, I. Misra, P. Bojanowski, P. Vincent, M. Rabbat, Y. LeCun, and N. Ballas Self-supervised learning from images with a joint-embedding predictive architecture. In IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), pp. 15619–15629. Note: I-JEPA; arXiv:2301.08243 External Links: [Document](https://dx.doi.org/10.1109/CVPR52729.2023.01499)

[^3]: **Bardes et al. (2024)** A. Bardes, Q. Garrido, J. Ponce, X. Chen, M. Rabbat, Y. LeCun, M. Assran, and N. Ballas Revisiting feature prediction for learning visual representations from video. Transactions on Machine Learning Research. Note: V-JEPA; arXiv:2404.08471

[^4]: **Benidis et al. (2022)** K. Benidis, S. S. Rangapuram, V. Flunkert, Y. Wang, D. Maddix, C. Turkmen, J. Gasthaus, M. Bohlke-Schneider, D. Salinas, L. Stella, F. Aubet, L. Callot, and T. Januschowski Deep learning for time series forecasting: tutorial and literature survey. ACM Computing Surveys 55, pp. 1–36. Note: Article 121 External Links: [Document](https://dx.doi.org/10.1145/3533382)

[^5]: **Bereska and Gavves (2024)** L. Bereska and E. Gavves Mechanistic interpretability for AI safety – a review. Transactions on Machine Learning Research. Note: arXiv:2404.14082

[^6]: **Bhalla et al. (2026)** U. Bhalla, A. Oesterling, C. M. Verdun, H. Lakkaraju, and F. P. Calmon Temporal sparse autoencoders: leveraging the sequential nature of language for interpretability. In International Conference on Learning Representations (ICLR), Note: arXiv:2511.05541

[^7]: **Bousmina et al. (2026a)** A. Bousmina, M. Selmi, A. Bouzeghoub, and I. R. Farah CausalExplainer: causal explanations for temporal graph neural networks. In Proceedings of the 35th ACM International Conference on Information and Knowledge Management (CIKM),

[^8]: **Bousmina et al. (2026b)** A. Bousmina, M. Selmi, and A. Bouzeghoub Dyn-CFX: counterfactual explanations for dynamic link prediction in temporal graphs. In Web Information Systems Engineering (WISE),

[^9]: **Bricken et al. (2023)** T. Bricken, A. Templeton, J. Batson, B. Chen, A. Jermyn, T. Conerly, N. Turner, C. Anil, C. Denison, A. Askell, R. Lasenby, Y. Wu, S. Kravec, N. Schiefer, T. Maxwell, N. Joseph, Z. Hatfield-Dodds, A. Tamkin, K. Nguyen, B. McLean, J. E. Burke, T. Hume, S. Carter, T. Henighan, and C. Olah Towards monosemanticity: decomposing language models with dictionary learning. Transformer Circuits Thread. Note: https://transformer-circuits.pub/2023/monosemantic-features/index.html

[^10]: **Bussmann et al. (2024)** B. Bussmann, P. Leask, and N. Nanda BatchTopK sparse autoencoders. External Links: 2412.06410

[^11]: **Bussmann et al. (2025)** B. Bussmann, N. Nabeshima, A. Karvonen, and N. Nanda Learning multi-level features with matryoshka sparse autoencoders. In International Conference on Machine Learning (ICML), Note: arXiv:2503.17547

[^12]: **Chanin et al. (2025)** D. Chanin, J. Wilken-Smith, T. Dulka, H. Bhatnagar, S. Golechha, and J. Bloom A is for absorption: studying feature splitting and absorption in sparse autoencoders. In Advances in Neural Information Processing Systems (NeurIPS), Note: arXiv:2409.14507

[^13]: **Cunningham et al. (2024)** H. Cunningham, A. Ewart, L. Riggs, R. Huben, and L. Sharkey Sparse autoencoders find highly interpretable features in language models. In International Conference on Learning Representations (ICLR), Note: arXiv:2309.08600

[^14]: **Das et al. (2024)** A. Das, W. Kong, R. Sen, and Y. Zhou A decoder-only foundation model for time-series forecasting. In International Conference on Machine Learning (ICML), pp. 10148–10167. Note: arXiv:2310.10688

[^15]: **Elhage et al. (2022)** N. Elhage, T. Hume, C. Olsson, N. Schiefer, T. Henighan, S. Kravec, Z. Hatfield-Dodds, R. Lasenby, D. Drain, C. Chen, R. Grosse, S. McCandlish, J. Kaplan, D. Amodei, M. Wattenberg, and C. Olah Toy models of superposition. Transformer Circuits Thread. Note: https://transformer-circuits.pub/2022/toy_model/index.html

[^16]: **Gao et al. (2025)** L. Gao, T. Dupré la Tour, H. Tillman, G. Goh, R. Troll, A. Radford, I. Sutskever, J. Leike, and J. Wu Scaling and evaluating sparse autoencoders. In International Conference on Learning Representations (ICLR), Note: arXiv:2406.04093

[^17]: **Hartman and Varshney (2025)** M. Hartman and L. Varshney SparseJEPA: sparse representation learning of joint embedding predictive architectures. External Links: 2504.16140

[^18]: **Kantamneni et al. (2025)** S. Kantamneni, J. Engels, S. Rajamanoharan, M. Tegmark, and N. Nanda Are sparse autoencoders useful? a case study in sparse probing. In International Conference on Machine Learning (ICML), Note: arXiv:2502.16681

[^19]: **Karvonen et al. (2025)** A. Karvonen, C. Rager, J. Lin, C. Tigges, J. Bloom, D. Chanin, Y. Lau, E. Farrell, C. McDougall, K. Ayonrinde, D. Till, M. Wearden, A. Conmy, S. Marks, and N. Nanda SAEBench: a comprehensive benchmark for sparse autoencoders in language model interpretability. In International Conference on Machine Learning (ICML), Note: arXiv:2503.09532

[^20]: **LeCun (2022)** Y. LeCun A path towards autonomous machine intelligence. Note: OpenReview Version 0.9.2, 2022-06-27. https://openreview.net/forum?id=BZ5a1r-kVsf

[^21]: **Liu et al. (2025)** C. Liu, T. Aksu, J. Liu, X. Liu, H. Yan, Q. Pham, S. Savarese, D. Sahoo, C. Xiong, and J. Li Moirai 2.0: when less is more for time series forecasting. External Links: 2511.11698

[^22]: **Liu et al. (2024)** Y. Liu, H. Zhang, C. Li, X. Huang, J. Wang, and M. Long Timer: generative pre-trained transformers are large time series models. In International Conference on Machine Learning (ICML), pp. 32369–32399. Note: arXiv:2402.02368

[^23]: **Makridakis et al. (2020)** S. Makridakis, E. Spiliotis, and V. Assimakopoulos The M4 competition: 100,000 time series and 61 forecasting methods. International Journal of Forecasting 36, pp. 54–74. External Links: [Document](https://dx.doi.org/10.1016/j.ijforecast.2019.04.014)

[^24]: **Mishra (2026)** A. Mishra Dissecting chronos: sparse autoencoders reveal causal feature hierarchies in time series foundation models. In ICLR Workshop on Time Series in the Age of Large Models (TSALM), Note: arXiv:2603.10071

[^25]: **Oublal et al. (2026)** K. Oublal, Q. Bouniot, Q. Gan, S. Clémençon, and Z. Akata TimeSAE: causal sparse decoding for faithful explanations of black-box time series models. In International Conference on Machine Learning (ICML), Note: arXiv:2601.09776

[^26]: **Templeton et al. (2024)** A. Templeton, T. Conerly, J. Marcus, J. Lindsey, T. Bricken, B. Chen, A. Pearce, C. Citro, E. Ameisen, A. Jones, H. Cunningham, N. L. Turner, C. McDougall, M. MacDiarmid, C. D. Freeman, T. R. Sumers, E. Rees, J. Batson, A. Jermyn, S. Carter, C. Olah, and T. Henighan Scaling monosemanticity: extracting interpretable features from claude 3 sonnet. Transformer Circuits Thread. Note: https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html

[^27]: **Woo et al. (2024)** G. Woo, C. Liu, A. Kumar, C. Xiong, S. Savarese, and D. Sahoo Unified training of universal time series forecasting transformers. In International Conference on Machine Learning (ICML), pp. 53140–53164. Note: arXiv:2402.02592

[^28]: **Zhou et al. (2021)** H. Zhou, S. Zhang, J. Peng, S. Zhang, J. Li, H. Xiong, and W. Zhang Informer: beyond efficient transformer for long sequence time-series forecasting. In Proceedings of the AAAI Conference on Artificial Intelligence, Vol. 35, pp. 11106–11115. External Links: [Document](https://dx.doi.org/10.1609/aaai.v35i12.17325)
