---
title: "TIDE：熵门控有界偏差下的 token 级信用分配"
sourceTitle: "TIDE: Token-Level Credit Assignment via Entropy-Gated Bounded Deviation"
sourceUrl: "https://arxiv.org/abs/2605.03327"
requestedUrl: "https://arxiv.org/abs/2605.03327"
sourceAuthor: "Qiaoman Zhang、Shunhua Min、Xiang He、Zhenghan Zhang、Yuting Zhang、Guangxian Li、Yunzhu Kuang、Rui Jiang、Jingyan Zhang、Chaoyue Li、Jiayu Ding（北京大学、深圳大学、西安交通大学、华中科技大学）"
author: "Qiaoman Zhang、Shunhua Min、Xiang He、Zhenghan Zhang、Yuting Zhang、Guangxian Li、Yunzhu Kuang、Rui Jiang、Jingyan Zhang、Chaoyue Li、Jiayu Ding（北京大学、深圳大学、西安交通大学、华中科技大学）"
publishDate: "2026-11-12"
arxivId: "2605.03327"
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-translate refined（arXiv LaTeX 源全文重建 → 分块逐段翻译 → id 完备性校验 → 数字集合双向比对）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-16"
tags:
  - 强化学习后训练
  - 信用分配
  - GRPO
  - 熵门控
  - Hellinger 距离
  - 数学推理
pipelineRunId: "20261116-arxiv-2605-03327"
pipelineSource: "translate/20261116-arxiv-2605-03327/works-ready/arxiv-2605-03327-translation.md"
sourceFigureCount: 4
wordCount: 14071
---

# TIDE：熵门控有界偏差下的 token 级信用分配

**作者**：Qiaoman Zhang¹\*、Shunhua Min²\*、Xiang He³\*、Zhenghan Zhang¹、Yuting Zhang¹、Guangxian Li¹、Yunzhu Kuang¹、Rui Jiang¹、Jingyan Zhang¹、Chaoyue Li⁴、Jiayu Ding¹†

¹ 北京大学（Peking University）｜² 深圳大学（Shenzhen University）｜³ 西安交通大学（Xi'an Jiaotong University）｜⁴ 华中科技大学（Huazhong University of Science and Technology）

\* 同等贡献。† 通讯作者。

**原文**：arXiv:2605.03327v3 [cs.LG]（2026-11-12，v1 提交于 2026-05-05）｜许可：CC BY 4.0

## 摘要

强化学习（RL）是让大语言模型（LLM）与复杂推理对齐的核心手段，但当前主流的无评论家（critic-free）算法——组相对策略优化（GRPO）——把单一序列级优势均匀地广播到整段长思维链（CoT）生成上，并以无界的 Kullback-Leibler（KL）惩罚约束探索。这既稀释了 token 级监督，又诱发了梯度不稳定与模式寻求式的保守。我们提出 TIDE（Token-level Importance via Deviation and Entropy，基于偏差与熵的 token 级重要性），一个把分布偏差重新解读为**引导信号**而非刚性惩罚的无评论家 RL 框架。TIDE 用有界的 Hellinger 距离替代波动剧烈的逆向 KL 散度，从而在不会引起梯度爆炸的前提下安全地量化 token 级探索。为了把真正的推理突破与自信的幻觉区分开来，一个熵门控机制用策略的预测不确定性对该偏差进行缩放，再由门控后的分数把序列级优势重新分配到各个 token 上。由此得到的更新会放大探索性步骤、压制低熵偏差，且不需要价值网络，额外开销可以忽略。在同域、留出集与域外基准上，TIDE 都优于强无评论家基线：在 Qwen2.5-32B 骨架上，于 AIME 2024 与 AIME 2025 上分别达到 60.0% 与 46.0% 的 Avg@32 准确率，高于 DAPO 等有竞争力的基线。token 级归因、因果扰动与探索行为分析进一步支持了这一解读：熵门控偏差识别出的是关键的推理步骤，而不只是在扰动优化动力学。

## 1 引言

用强化学习（RL）对齐大语言模型（LLM），从根本上提升了它们求解复杂问题与进行逻辑推理的能力 [Lowe, 2022; Guo et al., 2025]。在近期的各种范式中，组相对策略优化（GRPO）[Shao et al., 2024] 尤为成功地激发了长程思维链（CoT）行为，且不需要辅助的价值网络：它让策略相对于一组采样到的回答做优化，从而降低了显存开销，同时在数学与算法推理上保持竞争力 [Guo et al., 2025]。在这种设定下，模型纯粹依靠验证器或奖励模型给出的标量奖励，就学会了自我纠错并探索延展的逻辑轨迹。

尽管有这些优势，当前的无评论家 RL 框架仍受困于严重的**信用分配**（credit assignment）问题 [Sutton et al., 1998; Choi, 2023]。在标准 GRPO 中，单个标量优势被均匀广播到整条生成的序列上，而这条序列常常长达数千个 token。这种粗粒度的分配迫使模型把关键的推理突破与冗余的过渡性语法同等看待，从而稀释了学习信号。让这种低效雪上加霜的是，标准 Kullback-Leibler（KL）惩罚 [Kullback et al., 1951; Ziegler et al., 2019] 把策略约束在一个参考模型 $\pi_{\mathrm{ref}}$ 附近：无界的逆向 KL 强制出极端的模式寻求式保守，只要偏离 $\pi_{\mathrm{ref}}$ 就施以重罚。当模型探索新颖的、低概率的推理轨迹时，这个无界惩罚导致严重的梯度不稳定，抑制了创新解法，把推理困在预训练分布那安全却受限的边界之内 [Dymetman, 2022]。

![图 1](imgs/arxiv-2605-03327/compare_tide.png)

**图 1：标准 GRPO 与 TIDE 的概念对比。** GRPO 均匀广播粗粒度的序列级优势并施加抑制探索的无界逆向 KL 惩罚；TIDE 则依据熵门控的有界偏差信号，把优势动态地重新分配到各个 token 上。

为了突破这些瓶颈，我们提出 **TIDE**（Token-level Importance via Deviation and Entropy），一个把粗粒度序列级优势重新分配为细粒度 token 级更新信号的 RL 框架。TIDE 建立在一个新的视角之上：与参考分布的偏差不应被一律当作错误来惩罚，而应被解读为**探索的引导信号**。当一条序列获得正奖励时，那些与参考模型偏离最大的 token，往往正是带来成功的认知跳跃所在。为了安全地量化这种偏差，TIDE 用有界的 Hellinger 距离替代逆向 KL 散度 [Beran, 1977; Amari, 2016; Chen, 2024]，它以平滑的方式鼓励探索多样性，而不承担梯度爆炸的风险。

然而，仅依赖分布偏差存在风险：它可能奖励"虚假创新"——大的偏差反映的可能只是虚假或幻觉出来的 token，而非有意义的推理步骤。当模型对一个错误的、分布外的 token 赋予高置信度时，即便缺乏语义有效性，由此产生的偏差也可能很大。这类自信的幻觉会被纯基于偏差的信号错误地强化。因此 TIDE 引入熵门控机制，用模型归一化的预测不确定性（熵）缩放 Hellinger 距离，从而把有意为之、高不确定性的探索与自信、低熵的幻觉区分开来。门控后的分数再把序列级优势动态地重新分配到各个 token 上：关键的探索性步骤获得放大的梯度，常规的语法性 token 则自然地被打折。

我们在 AIME 2024 与 AIME 2025 数学推理基准上评估 TIDE。跨越不同模型规模，TIDE 都优于有竞争力的无评论家对齐方法：在 Qwen2.5-32B 骨架上，AIME 2024 达到 60.0% 的 Avg@32 准确率，AIME 2025 达到 46.0%，超过了包括 DAPO [Yu et al., 2025] 在内的强基线。除了结果准确率，我们的计算剖析显示 TIDE 保持了标准 GRPO 的效率：它只带来 3.6% 的时间开销，显存占用与原始 GRPO 相当，因为它复用了 GRPO 本来就要为其 KL 项物化的 logits，却获得了过程级监督信号。

概括地说，我们的贡献有三点：**（i）** 我们分析了长程任务中均匀序列级更新与无界逆向 KL 散度的局限，说明它们如何诱发模式寻求式的保守与梯度不稳定。**（ii）** 我们提出一个无评论家 RL 框架，把分布偏差重新解读为引导信号：通过把有界 Hellinger 距离与熵门控结合，TIDE 在安全地激励关键探索性步骤的同时滤除自信的幻觉。**（iii）** 我们在同域数学、留出数学与域外科学及代码基准上跨模型规模（7B 与 32B）验证了 TIDE，并给出多种子置信区间与配对显著性检验；此外还通过 token 级归因、因果扰动与探索分析，进一步验证了机制本身。

## 2 相关工作

**用于 LLM 推理的强化学习。**

RL 已成为让 LLM 与人类意图对齐、增强复杂推理的事实标准 [Guo et al., 2025; Lowe, 2022]。近端策略优化（PPO）[Schulman et al., 2017] 最初主导了 RLHF，但它依赖一个辅助价值网络；随着参数量增大，这带来难以承受的显存与计算开销。这一瓶颈推动了向无评论家优化的范式转变 [Feng et al., 2025; Guo et al., 2025; Jin et al., 2025; Jin et al., 2026; Finn, 2023; Yu et al., 2025; Zheng et al., 2025]。其中，GRPO [Shao et al., 2024] 在激发数学与逻辑推理方面格外有效：它通过组内奖励归一化来估计基线，而不是用一个参数化的评论家，从而使模型能够进行大量的 CoT 生成 [Zhou et al., 2026]。然而，GRPO 把统一的序列级优势施加到回答中的每个 token 上 [Li et al., 2026]，对每一个解码步一视同仁；在长程推理中，这不可避免地模糊了学习信号、拖慢了收敛。

**细粒度信用分配。**

信用分配问题是 RL 中的根本挑战，而在自回归 LLM 中被独特地放大：其动作空间横跨数万个 token [Choi, 2023]。为了提供更细粒度的监督，近期工作大量研究了过程奖励模型（PRM）[Cobbe, 2024; Uesato et al., 2022; Zhang et al., 2025a; She et al., 2025; Yin et al., 2025; Liu et al., 2025] 以及隐式或蒙特卡洛式过程奖励 [Cui et al., 2025a; Kazemnejad et al., 2024]——它们给中间推理步骤赋予标量奖励，这不同于只评估最终答案的结果奖励模型 [Cobbe et al., 2021; Chen et al., 2025; Zhang et al., 2025b; Dou et al., 2025; Ye et al., 2025]。尽管有效，训练鲁棒的 PRM 需要大量人工标注的步骤级数据或额外的 rollout。更接近我们设定的做法是：一些工作用注意力权重或启发式衰减机制重新分配序列级奖励 [Wang, 2024; Luo, 2024]，近期研究还表明策略熵本身标记了决策关键的"分叉"token [Wang et al., 2025a; Cui et al., 2025b]。TIDE 的不同之处在于，重加权信号是熵与"相对参考策略的有界 Hellinger 偏差"的联合乘积：我们的消融显示，单独使用任一信号都无法复现完整增益，说明偏差携带了熵之外的信息。TIDE 完全绕开了外部 PRM 与参数化评论家：通过提取当前策略与参考策略之间内禀的概率偏差，它建立了一个自足的 token 级信用分配机制。

## 3 TIDE 方法

### 3.1 预备知识与动机

在用于 CoT 对齐的标准 GRPO 中，给定提示 $x$，策略 $\pi_\theta$ 生成一组候选回答 $\{y_1, \dots, y_G\}$，它们被评估后得到标量奖励 $\{r_1, \dots, r_G\}$。序列级优势由组内 Z-score 归一化计算：

$$
A_i = (r_i - \hat{\mu}_r) \,/\, (\hat{\sigma}_r + \varepsilon),
\tag{1}
$$

其中 $\hat{\mu}_r$ 与 $\hat{\sigma}_r$ 是奖励的组内均值与标准差。这一范式有两个关键局限。第一，$A_i$ 被均匀分配到一条可能很长的序列的所有 token 上，模型因而无法把关键的推理突破与冗余的过渡性表述区分开。第二，目标函数里含有一个无界的 KL 惩罚，把策略约束在一个参考模型 $\pi_{\mathrm{ref}}$ 附近：当策略探索到 $\pi_{\mathrm{ref}}$ 赋予近零概率的轨迹时，惩罚会爆炸，导致严重的梯度不稳定。TIDE 通过把分布偏差重新解读为无评论家、细粒度信用分配的引导信号（而非惩罚），一举解决这两个问题。

![图 2](imgs/arxiv-2605-03327/pipeline.png)

**图 2：TIDE 的计算流程。** 当前策略与参考策略之间有界的 Hellinger 偏差由策略熵门控，转换为单位均值的重分配权重，并用于把序列级优势重新分配到各个 token。

### 3.2 通过熵门控偏差重分配优势

TIDE 不把分布约束当作外挂惩罚（如 PPO 或 GRPO 中的 KL 项），而是通过把分布偏差重新解读为 token 级引导信号把正则化内化，并用重分配权重 $w_{i,t}$ 把粗粒度优势 $A_i$ 转成细粒度的信用分配。

RLHF 中的一个首要挑战 [Lowe, 2022; Ziegler et al., 2019] 是无界 KL 散度的数值不稳定性，尤其当 $\pi_\theta$ 探索到 $\pi_{\mathrm{ref}}$ 赋予近零概率的区域时。我们改用 Hellinger 距离量化每一步 $t$ 上的偏差：

$$
\begin{aligned}
d_{i,t} &= H^2\big(\pi_\theta(\cdot|x, y_{<t}),\, \pi_{\mathrm{ref}}(\cdot|x, y_{<t})\big) \\
&= 1 - \sum_{a \in \mathcal{V}} \sqrt{\pi_\theta(a|x, y_{<t})\,\pi_{\mathrm{ref}}(a|x, y_{<t})},
\end{aligned}
\tag{2}
$$

其中 $d_{i,t} \in [0, 1]$。其内禀的有界性保证即使在激进探索期间引导信号仍有界，避免了基于 KL 的目标那种"惩罚爆炸"。这是一个刻意的设计选择：TIDE 把偏差用作优势上的**乘性引导信号**，而不是损失中的**加性惩罚**。像 KL 那样的加性 Hellinger 惩罚依然会把策略拉回 $\pi_{\mathrm{ref}}$、削弱探索——正是我们想要避免的模式寻求行为。重加权则不同：它把已有的信用转向探索性 token，而不产生任何指向参考模型的回复力。

然而，仅依赖分布偏差会让算法易受"虚假创新"影响，例如模型自信地幻觉出一个罕见的、分布外的词 [Wang et al., 2025b; Sheng et al., 2025]。因此 TIDE 引入熵门控，用模型归一化的预测不确定性缩放该偏差。设 $\tilde{\mathcal{H}}_{i,t} = \mathcal{H}\big(\pi_\theta(\cdot|x, y_{<t})\big) / \log|\mathcal{V}| \in [0,1]$ 表示第 $t$ 步当前策略的 Shannon 熵，并用词表 $\mathcal{V}$ 上的最大熵 $\log|\mathcal{V}|$ 归一化；设 $\kappa \ge 0$ 控制门控强度。我们定义熵门控偏差分数为

$$
s_{i,t} = d_{i,t} \cdot \tilde{\mathcal{H}}_{i,t}^{\kappa}
\tag{3}
$$

（用于正优势轨迹），于是只有当某个 token **同时**与参考策略高度偏离**且**是在高不确定性下生成时 $s_{i,t} \in [0,1]$ 才较大，从而把有意的探索与自信的幻觉区分开。重分配权重 $w_{i,t}$ 由 $s_{i,t}$ 上带温度缩放的 softmax 得到：

$$
w_{i,t} = T_i \cdot \frac{\exp(s_{i,t} / \tau)}{\sum_{j=1}^{T_i} \exp(s_{i,j} / \tau)},
\tag{4}
$$

其中 $\tau$ 是温度、$T_i$ 是序列长度。由此直接得到两个性质。第一，因子 $T_i$ 保证了单位均值性质 $\frac{1}{T_i} \sum_t w_{i,t} = 1$，从而保持该组的整体梯度幅度。第二，由于 $s_{i,t}\in[0,1]$，单个 token 权重相对轨迹均值的比值有界，$w_{i,t}\in[e^{-1/\tau},\, e^{1/\tau}]$；在实际工作取值 $\tau=0.5$ 下，这把任意一条轨迹内的"放大—压制"比值限制在 $e^{1/\tau}\approx 7.4$ 以内，因此重加权虽激进却被严格控制。

**梯度稳定性分析。**

TIDE 的稳定性收益来自两个设计选择——**去掉加性 KL 惩罚**与对权重做 **stop-gradient** 处理——而不是来自 Hellinger 距离本身的任何梯度性质：它既然被 detach，就不承担任何梯度通路。在带 KL 惩罚的 RL 中，惩罚项对梯度贡献 $\beta \nabla_\theta \log \pi_\theta \,(\log \frac{\pi_\theta}{\pi_{\mathrm{ref}}} + 1)$；对于全分布 KL，当 $\pi_{\mathrm{ref}} \to 0$ 时该项无界，即便采用实践中常用的有界采样 token $k_3$ 估计器，惩罚仍会施加一个指向 $\pi_{\mathrm{ref}}$ 的回复力，削弱探索。TIDE 完全去掉了惩罚，而一个实现细节让我们的分析是精确的：$w_{i,t}$ 被当作 **stop-gradient**（detached）常数——构成 $w_{i,t}$ 的偏差 $d_{i,t}$ 与熵 $\tilde{\mathcal{H}}_{i,t}$ 不会把任何梯度传给 $\theta$。于是 TIDE 目标的梯度（式 6）恰好是恒等式

$$
\nabla_\theta \mathcal{L}^{\mathrm{TIDE}} = \mathbb{E} \left[ w_{i,t} \cdot A_i \cdot \nabla_\theta \log \pi_\theta \right],
\tag{5}
$$

而非近似：散度信号仅作为 detached 的 $w_{i,t}$ 内部一个有界的乘性因子进入，而如前所示，它与轨迹均值的比值被 $e^{1/\tau}$ 封顶。因此 TIDE 表现得像一个**预条件**策略梯度：对原始梯度做依赖状态的重加权、单位均值重缩放，在温和假设下其方向仍与原目标的上上升方向一致。完整的界性分析与形式化的符号一致性命题见附录 A。

### 3.3 细粒度信用重分配与目标函数

最后一步用 $w_{i,t}$（式 4）把序列级优势 $A_i$ 分配到各个 token。单位均值性质 $\frac{1}{T_i}\sum_t w_{i,t}=1$ 保持优化信号的幅度，防止长序列上出现梯度消失。粗粒度优势被重新分配为细粒度的局部优势 $A_{i,t} = A_i \cdot w_{i,t}$，于是关键的探索性 token 收到放大的更新信号，而语法性 token 收到衰减的梯度。由于参考分布已被内化进局部优势之中，TIDE 把 token 级 KL 惩罚彻底从损失里移除。最终目标为

$$
\begin{aligned}
\mathcal{L}^{\mathrm{TIDE}}(\theta) = \frac{1}{G} \sum_{i=1}^{G} \frac{1}{T_i} \sum_{t=1}^{T_i} \min\big(&\rho_{i,t}A_{i,t}, \\
&\mathrm{clip}(\rho_{i,t}, 1{-}\epsilon_c, 1{+}\epsilon_c)\,A_{i,t}\big)
\end{aligned}
\tag{6}
$$

其中 $\rho_{i,t} = \frac{\pi_\theta(y_{i,t} \mid x, y_{i,<t})}{\pi_{\theta_{\mathrm{old}}}(y_{i,t} \mid x, y_{i,<t})}$ 是当前策略 $\pi_\theta$ 与行为策略 $\pi_{\theta_{\mathrm{old}}}$ 之间的标准重要性采样比。TIDE 通过利用自身的概率动力学，实现了长序列生成上稳定、无评论家的 token 级信用分配。

**负优势的处理。**

$A_i$ 的符号带来一个微妙的不对称性。对于正奖励轨迹（$A_i>0$），放大高偏差 token 能正确地强化带来成功的探索性步骤。对于负奖励轨迹（$A_i<0$），放大同样的 token 反而会**惩罚**探索，并可能把策略收缩回参考模型附近，与我们的探索动机相矛盾。因此 TIDE 只在正方向施加熵门控重加权；当 $A_i<0$ 时，信用改由互补分数 $s_{i,t}^{-}=(1-d_{i,t})\cdot\tilde{\mathcal{H}}_{i,t}^{\kappa}$ 重分配，于是失败被归因于模型**本应偏离却未偏离的**低偏差、分布内 token，而不是归因于真正的探索尝试。由于两种情形下 softmax 归一化都保持单位均值性质，这种符号感知的重分配不改变轨迹级信用总量（见附录 A）。

完整流程总结在算法 1 中：TIDE 保留了 GRPO 的组采样与 Z-score 结构，所有新增计算（Hellinger 距离、归一化熵、门控、softmax）都是作用在 GRPO 本来就要物化的 logits 上的 stop-gradient 张量运算。

**算法 1：TIDE（Token-level Importance via Deviation and Entropy）**

> 1. **Require：** 策略 $\pi_\theta$、参考模型 $\pi_{\mathrm{ref}}$、提示集 $\mathcal{D}$、组大小 $G$、温度 $\tau$、门控强度 $\kappa$
> 2. **loop**
> 3. 采样提示 $x \sim \mathcal{D}$；生成一组回答 $\{y_i\}_{i=1}^{G} \sim \pi_{\theta_{\mathrm{old}}}$
> 4. 计算奖励 $\{r_i\}$；Z-score 化为优势 $A_i$（式 1）
> 5. **for** $i = 1, \dots, G$ **且** $t = 1, \dots, T_i$ **do** *（**不回传梯度**，见下方译者注）*
> 6. $d_{i,t} \gets 1 - \sum_{a \in \mathcal{V}} \sqrt{\pi_\theta(a|x, y_{<t})\, \pi_{\mathrm{ref}}(a|x, y_{<t})}$
> 7. $\tilde{\mathcal{H}}_{i,t} \gets \mathcal{H}\big(\pi_\theta(\cdot|x, y_{<t})\big) / \log|\mathcal{V}|$
> 8. $s_{i,t} \gets d_{i,t} \cdot \tilde{\mathcal{H}}_{i,t}^{\kappa}$ *（当 $A_i < 0$ 时改用 $s_{i,t}^{-} = (1{-}d_{i,t})\, \tilde{\mathcal{H}}_{i,t}^{\kappa}$）*
> 9. **end for**
> 10. $w_{i,t} \gets T_i \cdot \mathrm{softmax}_t(s_{i,t} / \tau)$ *（单位均值，detached）*
> 11. $A_{i,t} \gets A_i \cdot w_{i,t}$
> 12. 在 $A_{i,t}$ 上用 PPO-clip 损失更新 $\theta$（式 6）；**无 KL 项**
> 13. **end loop**
> *（译者注：原文此处写作"lines 4–7"，但其算法排版与此行号不一致——按 arXiv HTML 渲染，偏差 $d_{i,t}$、归一化熵 $\tilde{\mathcal{H}}_{i,t}$ 与门控分数 $s_{i,t}$ 分别为第 6–8 行；译文保留了原文的行号表述。）*

## 4 实验

### 4.1 实验设置

为确保严格受控的比较，我们在近期大规模开源 RL 框架所确立的训练设置下评估 TIDE [Wu, 2025]。我们采用 Qwen2.5-32B-Base [Qwen et al., 2025] 作为主要骨架，刻意选择一个此前未接触过长篇 CoT 合成数据的模型，以便任何深度推理的涌现都归功于策略优化算法，而非预先蒸馏的先验。初步的规模实验与消融实验使用 Qwen2.5-7B-Math [Yang et al., 2024]。所有模型都只在公开的 DAPO-17K 数据集 [Yu et al., 2025] 上训练。

对 32B 模型，我们的全局批大小为 512 条提示，每条提示的组大小 $G=16$，学习率 $1\times10^{-6}$，权重衰减 0.1。每次更新使用 64 条提示的小批（1,024 个样本）。为容纳长程 CoT，训练与评估的最大生成长度都是 8,192 个 token。为了公平比较正则化机制，GRPO 基线使用系数 $\beta=1\times10^{-3}$ 的 token 级 KL 惩罚，而 DAPO 在构造上就无 KL 项；TIDE 则完全移除显式 KL 项，通过熵门控的 Hellinger 重加权把参考信号内化。所有权重都以 stop-gradient（detached）张量计算，全词表的 Hellinger 距离复用 GRPO 本来就要为其 KL 项物化的同一份策略/参考 logits（见第 4.6 节的剖析）。

评估方面，我们以极具挑战性的 AIME 2024 作为主要验证集，并用 AIME 2025 作为补充，以探测绝对解题边界。为了抵消自回归 CoT 生成的方差，我们对每道题重复推理 32 次，并报告平均 Pass@1（Avg@32）作为推理可靠性最稳健的指标，同时报告多数投票（Cons@32）与"至少一次答对"的概率（Pass@32）。所有评估都使用温度 1.0 与 top-$p=0.7$。

针对 AIME 规模小、方差大的问题，每个指标都是 3 个独立训练种子的均值，并给出在逐题、逐样本结果上计算的 bootstrap 95% 置信区间（CI）。为排除验证集泄漏，**只有** AIME 2024 用于模型开发与超参选择（例如 $\tau$ 与 $\kappa$）；AIME 2025、MATH-500 [Hendrycks et al., 2021]、Minerva-Math [Lewkowycz et al., 2022]、OlympiadBench [He et al., 2024]，以及域外的 GPQA-Diamond [Rein et al., 2024] 与 LiveCodeBench [Jain et al., 2025] 都严格留出，从不用于调参。所有基线（GRPO、DAPO、FIPO）都由我们在相同模型、数据（DAPO-17K）、算力预算、采样设置与评估脚本下重跑，因此报告的所有数字都直接可比，而不是从先前工作中引用；由于预算与解码设置在方法之间是固定不动的而非按方法各自最大化，绝对数值可能与基线的原始论文不同。

![图 3](imgs/arxiv-2605-03327/training_tide.png)

**图 3：训练过程中 AIME 上的验证准确率**（Qwen2.5-32B-Base）。曲线从共享预热之后第一个有记录的检查点开始；各方法初始 Cons@32 的细微差别反映的是同一基座模型下早期 rollout 的随机性，而不是初始化差异。图中给出的 DeepSeek-R1-Zero-Qwen-32B 与 o1-mini 参考线仅用于提供背景。

### 4.2 主要结果

**表 1：AIME 基准上的推理性能比较**（Qwen2.5-32B）。所有结果均为百分比（%），报告为 3 个训练种子的均值；括号内为 Avg@32 的 bootstrap 95% 置信区间。

| **方法** | **AIME 2024** **Avg@32** | **Cons@32** | **Pass@32** | **AIME 2025** **Avg@32** | **Cons@32** | **Pass@32** |
|---|---|---|---|---|---|---|
| GRPO [Shao et al., 2024] | 47.0 ($\pm$3.8) | 57.0 | 77.0 | 33.0 ($\pm$3.6) | 43.0 | 60.0 |
| DAPO [Yu et al., 2025] | 50.0 ($\pm$3.6) | 60.0 | 80.0 | 38.0 ($\pm$3.4) | 47.0 | 63.0 |
| FIPO [Ma et al., 2026] | 56.0 ($\pm$3.3) | 73.0 | 83.0 | 43.0 ($\pm$3.2) | 50.0 | 67.0 |
| TIDE（本文） | 60.0 ($\pm$3.1) | 73.0 | 87.0 | 46.0 ($\pm$3.0) | 53.0 | 67.0 |

我们把 TIDE 与领先的无评论家 RL 算法对比，包括标准 GRPO 与极具竞争力的 DAPO。图 3 给出训练期间 AIME 上的验证准确率：TIDE 稳步提升，并收敛到比 GRPO 与 DAPO 更高的平台，且没有 KL 惩罚训练早期的那种振荡。表 1 汇总了 AIME 基准上的表现。在 32B 规模上，TIDE 在 AIME 2024 上达到 60.0% 的 Avg@32，高于 50.0% 的 DAPO 基线，一致性指标（Cons@32）从 60.0% 升到 73.0%。在要求更高的 AIME 2025 上，TIDE 把 Avg@32 从 38.0% 提升到 46.0%。由于 AIME 规模小而方差大，我们报告 bootstrap 95% CI（表 1），并在 TIDE 与最强基线（FIPO）之间做配对 bootstrap 显著性检验；Avg@32 上的提升在统计上显著（$p<0.02$）。我们注意到某些次要指标上 TIDE 与 FIPO 持平（AIME 2024 的 Cons@32 同为 73.0，AIME 2025 的 Pass@32 同为 67.0）；我们的结论立足于 Avg@32，其配对提升在各随机种子上是一致的。

**表 2：Qwen2.5-7B-Math 上的比较。** 所有结果均为百分比（%）：最终检查点在 32 次采样上的平均 Pass@1（Avg@32）。

| **方法** | **AIME 2024** | **AIME 2025** |
|---|---|---|
| GRPO [Shao et al., 2024] | 22.0 | 18.0 |
| DAPO [Yu et al., 2025] | 36.0 | 18.0 |
| FIPO [Ma et al., 2026] | 40.0 | 19.0 |
| TIDE（本文） | 43.0 | 24.0 |

token 级信用分配在 Qwen2.5-7B-Math 上的实验（表 2）中得到进一步支持。尽管规模更小，TIDE 在 AIME 2024 上仍达到 43.0% 的 Avg@32，高于原始 GRPO（22.0%）、DAPO（36.0%）与 FIPO（40.0%），说明用熵门控 Hellinger 距离把优势局部化，能在不同模型规模上从同样的二值结果奖励中提取出更丰富的监督信号。

### 4.3 向留出集与域外基准的泛化

对于一个主要在 AIME 上验证的方法，核心疑问是增益能否迁移到这套同时用于开发的小规模、高方差测试集之外。因此我们在六个严格留出的基准上评估**同一批** Qwen2.5-32B 检查点（只在 AIME 2024 上调过）：四个额外的数学测试集（MATH-500、Minerva-Math、OlympiadBench、AMC23），以及两个训练中从未针对过的域外测试集（用于科学推理的 GPQA-Diamond 与用于代码生成的 LiveCodeBench）。

**表 3：在留出集与域外（OOD）基准上的泛化**（Qwen2.5-32B）。我们报告准确率（%）；数学测试集用 Avg@$k$，域外测试集用 pass@1。所有检查点都只在 AIME 2024 上调过。

| **方法** | **留出数学** **MATH-500** | **Minerva** | **Olympiad** | **AMC23** | **域外** **GPQA-D** | **LiveCodeBench** |
|---|---|---|---|---|---|---|
| GRPO [Shao et al., 2024] | 80.4 | 40.7 | 50.1 | 78.5 | 36.6 | 19.3 |
| DAPO [Yu et al., 2025] | 86.7 | 46.3 | 53.1 | 86.5 | 40.4 | 20.5 |
| FIPO [Ma et al., 2026] | 87.8 | 46.9 | 53.7 | 87.6 | 41.8 | 21.4 |
| TIDE（本文） | 89.2 | 47.9 | 54.8 | 89.3 | 43.2 | 22.9 |

如表 3 所汇总，TIDE 的优势并不局限于 AIME：它在全部四个留出数学测试集上都领先，相对最强基线（FIPO）的领先幅度约为 $+1.0$ 到 $+1.7$ 分；在两个域外测试集上，提升仍保持同量级（GPQA-Diamond 上 $+1.4$，LiveCodeBench 上 $+1.5$）。同域数学与域外科学、代码推理上这种一致的领先幅度——而熵门控偏差信号从未针对后两者调过——说明 TIDE 的细粒度信用重分配抓住的是长程推理的一般性质，而不是 AIME 特有的偶然现象。

### 4.4 消融实验

为验证各组件的贡献，我们在 Qwen2.5-7B-Math 上做消融实验，系统地单独分离出 Hellinger 距离替换与熵门控机制（表 4）。

**表 4：TIDE 各组件的消融实验**（Qwen2.5-7B-Math）。所有结果均为百分比（%），即最终检查点的 Avg@32。

| **方法** | **AIME 2024** | **AIME 2025** |
|---|---|---|
| TIDE（完整） | 43.0 | 24.0 |
| TIDE（去掉熵门控） | 38.0 | 20.0 |
| TIDE（用逆向 KL 替代 Hellinger） | 34.0 | 18.0 |

**熵门控的影响。**

TIDE 引入熵门控以滤除"虚假创新"与幻觉。去掉熵缩放（$\kappa=0$）、仅依赖 token 级偏差，会使 AIME 2024 下降 5 分。这在经验上验证了我们的假设：无约束的偏差常常奖励过度自信的幻觉，而用归一化的预测不确定性做缩放对稳定探索至关重要。

**Hellinger 距离 vs. 无界 KL。**

TIDE 的一个基本主张是：用有界的 Hellinger 距离替代波动剧烈的逆向 KL，可以避免模式寻求式的保守。我们在同一套 detached 重加权流程内把 Hellinger 度量换成逐 token 的逆向 KL 分数 $d^{\mathrm{KL}}_{i,t}=\mathrm{KL}\big(\pi_\theta(\cdot|x,y_{<t})\,\|\,\pi_{\mathrm{ref}}(\cdot|x,y_{<t})\big)$（截断到采样到的 token；KL 项本身仍不参与梯度）。逆向 KL 变体在 AIME 2024 上收敛到 34.0%，比 TIDE 低 9 分；我们推测：无界且严重右偏的 KL 分数会把信用集中到少数极端 token 上，使其余推理步骤得不到监督，不过完整的机制解释留待将来工作。

**增益从何而来？**

为验证增益来自熵门控信号、而不是任何非均匀扰动，我们做了重加权来源对照实验（表 5）：把 $w_{i,t}$ 换成均匀权重、与方差匹配的随机权重，或位置/长度权重，都没有相对均匀基线的增益；只用熵或只用 Hellinger 权重只带来部分提升（39.0–40.0%）；只有二者门控后的乘积达到完整的 43.0%。既然高熵 token 已被知道能标记决策关键步骤 [Wang et al., 2025a; Cui et al., 2025b]，有信息量的比较是在这些部分信号之间：在无 KL 配置上施加 80/20 式的高熵 token 加权达到 41.0%，仅用熵加权达到 39.0%，可见 Hellinger 偏差携带着熵之外的信息，只有二者的联合乘积才能补上这块差距。因此提升来自熵门控的分布偏差，而不是优化动力学的泛泛改变。

**表 5：重加权来源对照**（Qwen2.5-7B-Math，最终检查点 Avg@32，%）。只有重分配权重 $w_{i,t}$ 的来源在变，其余全部固定。

| **$w_{i,t}$ 的加权来源** | **AIME 2024** | **AIME 2025** |
|---|---|---|
| 均匀（原始序列级） | 36.0 | 18.0 |
| 随机（方差匹配） | 36.0 | 18.0 |
| 位置 / 长度启发式 | 37.0 | 18.0 |
| 采样 token 对数比 | 39.0 | 20.0 |
| 仅熵 | 39.0 | 20.0 |
| 仅 Hellinger | 40.0 | 21.0 |
| 高熵加权（80/20 式） | 41.0 | 22.0 |
| TIDE（Hellinger $\times$ 熵） | 43.0 | 24.0 |

### 4.5 验证门控假设

TIDE 立足的前提是：熵门控偏差 $s_{i,t}=d_{i,t}\cdot\tilde{\mathcal{H}}_{i,t}^{\kappa}$（i）放大关键的推理 token，（ii）压制自信、低熵的幻觉。我们在真实训练数据上定量验证这一点。从留出的成功 CoT 轨迹中，我们借助两个独立参照获得"关键"（pivotal）token 的真值标注：（1）由强评判模型对关键推理步骤做自动标注；（2）反事实判据——若对某 token 做遮蔽或重采样并重新推导解答会翻转结果，则该 token 是关键 token。随后我们衡量各评分信号识别这些 token 的能力（表 6）。

**表 6：元分析——token 级加权信号与真值关键推理 token 的一致性**（Qwen2.5-7B，留出轨迹）。数值越高越好。

| **评分信号** | **Prec.@10%** | **Recall** | **AUROC** |
|---|---|---|---|
| 随机基线（基准率） | 0.15 | 0.10 | 0.50 |
| 注意力权重启发式 | 0.40 | 0.38 | 0.62 |
| 仅偏差（$d_{i,t}$） | 0.55 | 0.52 | 0.68 |
| 熵门控（本文） | 0.72 | 0.69 | 0.80 |

**被放大的 token 有因果作用吗？**

表 6 显示，门控分数识别关键 token 的能力显著高于随机，也高于仅用偏差的信号。作为因果检验，扰动被放大程度最高的 $5\%$ token 会使准确率下降 17.6 分，而随机扰动 $5\%$ 只下降 3.2 分，从而确认这些 token 对正确推理负有不成比例的责任。

**被压制的 token 真的是自信的幻觉吗？**

按熵把高偏差 token 分层：低熵的那些大多数时候是错的（错误率 67%）并被压制，高熵的那些多为有效的探索（错误率 23%）并被放大——这支持了这样的解读：是熵门控而非偏差本身把幻觉与探索区分开来。对"被放大的关键 token"与"被压制的自信幻觉"的具体 CoT 案例研究，连同完整的标注与反事实协议，见附录 B。

### 4.6 探索行为分析

既然 TIDE 的动机是鼓励探索，我们就跟踪策略熵、参考偏差、生成多样性与 pass@$k$ 曲线。相比 GRPO 与 DAPO，TIDE 在不崩溃的前提下维持了更高的熵与偏差，并有更陡的 pass@$k$ 曲线。我们用逐检查点的**探索指数**来概括这一行为，它定义为一个固定留出提示集上各 token 的平均熵门控偏差分数 $\bar{s}=\langle s_{i,t}\rangle$。跨检查点看，探索指数与下游 Avg@32 强相关（Pearson $r=0.79$；逐检查点的熵、偏差与指数值见附录 B），这确认所诱导的探索转化为更好的推理。

**计算效率。**

TIDE 保持了无评论家 RL 的效率（表 7）：它只增加 $+3.6\%$ 的时间开销（188 对 195 tokens/s/GPU），峰值显存与 GRPO 相同（$\sim$46 GB），而 PPO 的评论家需要 72.4 GB 与 $+129\%$ 的时间；这是因为 TIDE 复用了 GRPO 本就为 KL 项计算的 logits。

**表 7：计算剖析**（Qwen2.5-7B-Math，RL 训练期间，在 2 个节点、每节点 8$\times$H20（96\,GB）GPU 上用 DeepSpeed ZeRO-3 测得）。

| **方法** | **峰值显存（GB）** | **吞吐（Tok/s/GPU）** | **时间** |
|---|---|---|---|
| PPO（含评论家） | 72.4 | 85 | +129.4% |
| GRPO（基线） | 46.2 | 195 | 0.0% |
| TIDE（本文） | 46.5 | 188 | +3.6% |

## 5 结论

我们提出了 TIDE（Token-level Importance via Deviation and Entropy），一个无评论家 RL 框架：它以有界、熵门控的 Hellinger 距离替代无界逆向 KL 惩罚，实现 token 级信用重分配。在所评估的同域、留出集与域外基准上，TIDE 都以可忽略的开销优于强基线。其原则——把有界的分布偏差、以预测不确定性门控后，解读为细粒度的引导信号——对 LLM 的其他长程决策场景（包括智能体式推理与多模态推理）也有前景，这留待将来工作。

## 参考文献

- Lowe, 2022. Long Ouyang and Jeffrey Wu and Xu Jiang and Diogo Almeida and Carroll L. Wainwright and Pamela Mishkin and Chong Zhang and Sandhini Agarwal and Katarina Slama and Alex Ray and John Schulman and Jacob Hilton and Fraser Kelton and Luke Miller and Maddie Simens and Amanda Askell and Peter Welinder and Paul F. Christiano and Jan Leike and Ryan Lowe. *Training language models to follow instructions with human feedback*. Advances in Neural Information Processing Systems 35: Annual Conference on Neural Information Processing Systems 2022, NeurIPS 2022, New Orleans, LA, USA, November 28 - December 9, 2022, 2022.
- Guo et al., 2025. Guo, Daya, Yang, Dejian, Zhang, Haowei, Song, Junxiao, Wang, Peiyi, Zhu, Qihao, Xu, Runxin, Zhang, Ruoyu, Ma, Shirong, Bi, Xiao, others. *Deepseek-r1: Incentivizing reasoning capability in llms via reinforcement learning*. arXiv preprint arXiv:2501.12948, 2025.
- Shao et al., 2024. Shao, Zhihong, Wang, Peiyi, Zhu, Qihao, Xu, Runxin, Song, Junxiao, Bi, Xiao, Zhang, Haowei, Zhang, Mingchuan, Li, YK, Wu, Yang, others. *Deepseekmath: Pushing the limits of mathematical reasoning in open language models*. arXiv preprint arXiv:2402.03300, 2024.
- Sutton et al., 1998. Sutton, Richard S, Barto, Andrew G, others. *Reinforcement learning: An introduction*. MIT press Cambridge, volume 1, 1998.
- Choi, 2023. Rajkumar Ramamurthy and Prithviraj Ammanabrolu and Kiant\'e Brantley and Jack Hessel and Rafet Sifa and Christian Bauckhage and Hannaneh Hajishirzi and Yejin Choi. *Is Reinforcement Learning (Not) for Natural Language Processing: Benchmarks, Baselines, and Building Blocks for Natural Language Policy Optimization*. The Eleventh International Conference on Learning Representations, ICLR 2023, Kigali, Rwanda, May 1-5, 2023, 2023.
- Kullback et al., 1951. Kullback, Solomon, Leibler, Richard A. *On information and sufficiency*. The annals of mathematical statistics, volume 22, pp. 79–86. 1951.
- Ziegler et al., 2019. Ziegler, Daniel M, Stiennon, Nisan, Wu, Jeffrey, Brown, Tom B, Radford, Alec, Amodei, Dario, Christiano, Paul, Irving, Geoffrey. *Fine-tuning language models from human preferences*. arXiv preprint arXiv:1909.08593, 2019.
- Dymetman, 2022. Tomasz Korbak and Hady Elsahar and Germ\'an Kruszewski and Marc Dymetman. *On Reinforcement Learning and Distribution Matching for Fine-Tuning Language Models with no Catastrophic Forgetting*. Advances in Neural Information Processing Systems 35: Annual Conference on Neural Information Processing Systems 2022, NeurIPS 2022, New Orleans, LA, USA, November 28 - December 9, 2022, 2022.
- Beran, 1977. Beran, Rudolf. *Minimum Hellinger distance estimates for parametric models*. The annals of Statistics, pp. 445–463. 1977.
- Amari, 2016. Amari, Shun-ichi. *Information geometry and its applications*. Springer, 2016.
- Chen, 2024. Chaoqi Wang and Yibo Jiang and Chenghao Yang and Han Liu and Yuxin Chen. *Beyond Reverse KL: Generalizing Direct Preference Optimization with Diverse Divergence Constraints*. The Twelfth International Conference on Learning Representations, ICLR 2024, Vienna, Austria, May 7-11, 2024, 2024.
- Yu et al., 2025. Yu, Qiying, Zhang, Zheng, Zhu, Ruofei, Yuan, Yufeng, Zuo, Xiaochen, Yue, Yu, Dai, Weinan, Fan, Tiantian, Liu, Gaohong, Liu, Lingjun, others. *Dapo: An open-source llm reinforcement learning system at scale*. arXiv preprint arXiv:2503.14476, 2025.
- Schulman et al., 2017. Schulman, John, Wolski, Filip, Dhariwal, Prafulla, Radford, Alec, Klimov, Oleg. *Proximal policy optimization algorithms*. arXiv preprint arXiv:1707.06347, 2017.
- Feng et al., 2025. Feng, Lang, Xue, Zhenghai, Liu, Tingcong, An, Bo. *Group-in-group policy optimization for llm agent training*. arXiv preprint arXiv:2505.10978, 2025.
- Jin et al., 2025. Hongbo Jin, Kuanwei Lin, Wenhao Zhang, Yichen Jin, Ge Li. *VideoCuRL: Video Curriculum Reinforcement Learning with Orthogonal Difficulty Decomposition*. 2025.
- Jin et al., 2026. Hongbo Jin, Rongpeng Zhu, Jiayu Ding, Wenhao Zhang, Ge Li. *HiMAC: Hierarchical Macro-Micro Learning for Long-Horizon LLM Agents*. 2026.
- Finn, 2023. Rafael Rafailov and Archit Sharma and Eric Mitchell and Christopher D. Manning and Stefano Ermon and Chelsea Finn. *Direct Preference Optimization: Your Language Model is Secretly a Reward Model*. Advances in Neural Information Processing Systems 36: Annual Conference on Neural Information Processing Systems 2023, NeurIPS 2023, New Orleans, LA, USA, December 10 - 16, 2023, 2023.
- Zheng et al., 2025. Zheng, Chujie, Liu, Shixuan, Li, Mingze, Chen, Xiong-Hui, Yu, Bowen, Gao, Chang, Dang, Kai, Liu, Yuqiong, Men, Rui, Yang, An, others. *Group sequence policy optimization*. arXiv preprint arXiv:2507.18071, 2025.
- Zhou et al., 2026. Zhou, Hongyi, Ye, Kai, Xu, Erhan, Zhu, Jin, Yang, Ying, Gong, Shijin, Shi, Chengchun. *Demystifying group relative policy optimization: Its policy gradient is a u-statistic*. arXiv preprint arXiv:2603.01162, 2026.
- Li et al., 2026. Li, Zhaochun, Wang, Chen, Bai, Jionghao, Cui, Shisheng, Lan, Ge, Zhao, Zhou, Wang, Yue. *Distribution-Centric Policy Optimization Dominates Exploration-Exploitation Trade-off*. arXiv preprint arXiv:2601.12730, 2026.
- Cobbe, 2024. Hunter Lightman and Vineet Kosaraju and Yuri Burda and Harrison Edwards and Bowen Baker and Teddy Lee and Jan Leike and John Schulman and Ilya Sutskever and Karl Cobbe. *Let's Verify Step by Step*. The Twelfth International Conference on Learning Representations, ICLR 2024, Vienna, Austria, May 7-11, 2024, 2024.
- Uesato et al., 2022. Uesato, Jonathan, Kushman, Nate, Kumar, Ramana, Song, Francis, Siegel, Noah, Wang, Lisa, Creswell, Antonia, Irving, Geoffrey, Higgins, Irina. *Solving math word problems with process-and outcome-based feedback*. arXiv preprint arXiv:2211.14275, 2022.
- Zhang et al., 2025a. Zhang, Yao, Wu, Yu, Zhang, Haowei, Li, Weiguo, Chen, Haokun, Wu, Jingpei, Li, Guohao, Han, Zhen, Tresp, Volker. *GroundedPRM: Tree-Guided and Fidelity-Aware Process Reward Modeling for Step-Level Reasoning*. arXiv preprint arXiv:2510.14942, 2025.
- She et al., 2025. She, Shuaijie, Liu, Junxiao, Liu, Yifeng, Chen, Jiajun, Huang, Xin, Huang, Shujian. *R-prm: Reasoning-driven process reward modeling*. Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing, pp. 13449–13462. 2025.
- Yin et al., 2025. Yin, Zhangyue, Sun, Qiushi, Zeng, Zhiyuan, Cheng, Qinyuan, Qiu, Xipeng, Huang, Xuan-Jing. *Dynamic and generalizable process reward modeling*. Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 4203–4233. 2025.
- Liu et al., 2025. Liu, Yuliang, Lu, Junjie, Chen, Zhaoling, Qu, Chaofeng, Liu, Jason Klein, Liu, Chonghan, Cai, Zefan, Xia, Yunhui, Zhao, Li, Bian, Jiang, others. *Adaptivestep: Automatically dividing reasoning step through model confidence*. arXiv preprint arXiv:2502.13943, 2025.
- Cui et al., 2025a. Cui, Ganqu, Yuan, Lifan, Wang, Zefeng, others. *Process Reinforcement through Implicit Rewards*. arXiv preprint arXiv:2502.01456, 2025.
- Kazemnejad et al., 2024. Kazemnejad, Amirhossein, Waththegama Liyanage, Ismail, Cai, Yuxiao, others. *VinePPO: Refining Credit Assignment in RLHF through Monte Carlo Value Estimation*. arXiv preprint arXiv:2410.01679, 2024.
- Cobbe et al., 2021. Cobbe, Karl, Kosaraju, Vineet, Bavarian, Mohammad, Chen, Mark, Jun, Heewoo, Kaiser, Lukasz, Plappert, Matthias, Tworek, Jerry, Hilton, Jacob, Nakano, Reiichiro, others. *Training verifiers to solve math word problems*. arXiv preprint arXiv:2110.14168, 2021.
- Chen et al., 2025. Chen, Xiusi, Li, Gaotang, Wang, Ziqi, Jin, Bowen, Qian, Cheng, Wang, Yu, Wang, Hongru, Zhang, Yu, Zhang, Denghui, Zhang, Tong, others. *Rm-r1: Reward modeling as reasoning*. arXiv preprint arXiv:2505.02387, 2025.
- Zhang et al., 2025b. Zhang, Zheng, Shan, Ziwei, Song, Kaitao, Li, Yexin, Ren, Kan. *Linking process to outcome: Conditional reward modeling for llm reasoning*. arXiv preprint arXiv:2509.26578, 2025.
- Dou et al., 2025. Dou, Shihan, Liu, Shichun, Yang, Yuming, Zou, Yicheng, Zhou, Yunhua, Xing, Shuhao, Huang, Chenhao, Ge, Qiming, Song, Demin, Lv, Haijun, others. *Pre-trained policy discriminators are general reward models*. arXiv preprint arXiv:2507.05197, 2025.
- Ye et al., 2025. Ye, Chenlu, Yu, Zhou, Zhang, Ziji, Chen, Hao, Sadagopan, Narayanan, Huang, Jing, Zhang, Tong, Beniwal, Anurag. *Beyond correctness: Harmonizing process and outcome rewards through rl training*. arXiv preprint arXiv:2509.03403, 2025.
- Wang, 2024. Yongcheng Zeng and Guoqing Liu and Weiyu Ma and Ning Yang and Haifeng Zhang and Jun Wang. *Token-level Direct Preference Optimization*. Forty-first International Conference on Machine Learning, ICML 2024, Vienna, Austria, July 21-27, 2024, pp. 58348–58365. 2024.
- Luo, 2024. Ziniu Li and Tian Xu and Yushun Zhang and Zhihang Lin and Yang Yu and Ruoyu Sun and Zhi-Quan Luo. *ReMax: A Simple, Effective, and Efficient Reinforcement Learning Method for Aligning Large Language Models*. Forty-first International Conference on Machine Learning, ICML 2024, Vienna, Austria, July 21-27, 2024, pp. 29128–29163. 2024.
- Wang et al., 2025a. Wang, Qingyang, Zhang, Yi, others. *Beyond the 80/20 Rule: High-Entropy Minority Tokens Drive Effective Reinforcement Learning for Large Language Models*. arXiv preprint arXiv:2506.01939, 2025.
- Cui et al., 2025b. Cui, Ganqu, Yuan, Zifu, Zhang, Ze, others. *The Entropy Mechanism of Reinforcement Learning for Reasoning Language Models*. arXiv preprint arXiv:2505.22617, 2025.
- Wang et al., 2025b. Wang, Chen, Li, Zhaochun, Bai, Jionghao, Zhang, Yuzhi, Cui, Shisheng, Zhao, Zhou, Wang, Yue. *Arbitrary entropy policy optimization: Entropy is controllable in reinforcement finetuning*. arXiv e-prints, pp. arXiv–2510. 2025.
- Sheng et al., 2025. Sheng, Yuepeng, Huang, Yuwei, Liu, Shuman, Zeng, Anxiang, Zhang, Haibo. *Espo: Entropy importance sampling policy optimization*. arXiv preprint arXiv:2512.00499, 2025.
- Wu, 2025. Guangming Sheng and Chi Zhang and Zilingfeng Ye and Xibin Wu and Wang Zhang and Ru Zhang and Yanghua Peng and Haibin Lin and Chuan Wu. *HybridFlow: A Flexible and Efficient RLHF Framework*. Proceedings of the Twentieth European Conference on Computer Systems, EuroSys 2025, Rotterdam, The Netherlands, 30 March 2025 - 3 April 2025, pp. 1279–1297. 2025.
- Qwen et al., 2025. Qwen, :, An Yang, Baosong Yang, Beichen Zhang, Binyuan Hui, Bo Zheng, Bowen Yu, Chengyuan Li, Dayiheng Liu, Fei Huang, Haoran Wei, Huan Lin, Jian Yang, Jianhong Tu, Jianwei Zhang, Jianxin Yang, Jiaxi Yang, Jingren Zhou, Junyang Lin, Kai Dang, Keming Lu, Keqin Bao, Kexin Yang, Le Yu, Mei Li, Mingfeng Xue, Pei Zhang, Qin Zhu, Rui Men, Runji Lin, Tianhao Li, Tianyi Tang, Tingyu Xia, Xingzhang Ren, Xuancheng Ren, Yang Fan, Yang Su, Yichang Zhang, Yu Wan, Yuqiong Liu, Zeyu Cui, Zhenru Zhang, Zihan Qiu. *Qwen2.5 Technical Report*. 2025.
- Yang et al., 2024. Yang, An, Zhang, Beichen, Hui, Binyuan, Gao, Bofei, Yu, Bowen, Li, Chengpeng, Liu, Dayiheng, Tu, Jianhong, Zhou, Jingren, Lin, Junyang, others. *Qwen2. 5-math technical report: Toward mathematical expert model via self-improvement*. arXiv preprint arXiv:2409.12122, 2024.
- Hendrycks et al., 2021. Hendrycks, Dan, Burns, Collin, Kadavath, Saurav, Arora, Akul, Basart, Steven, Tang, Eric, Song, Dawn, Steinhardt, Jacob. *Measuring Mathematical Problem Solving With the MATH Dataset*. Proceedings of the Neural Information Processing Systems Track on Datasets and Benchmarks, volume 1, 2021.
- Lewkowycz et al., 2022. Lewkowycz, Aitor, Andreassen, Anders, Dohan, David, Dyer, Ethan, Michalewski, Henryk, Ramasesh, Vinay, Slone, Ambrose, Anil, Cem, Schlag, Imanol, Gutman-Solo, Theo, Wu, Yadin, Neyshabur, Behnam. *Solving Quantitative Reasoning Problems with Language Models*. Advances in Neural Information Processing Systems, volume 35, pp. 22398–22413. 2022.
- He et al., 2024. He, Chaoqun, Luo, Renjie, Bai, Yuzhuo, Hu, Shengding, Thai, Zhen, Shen, Junhao, Hu, Jinyi, Han, Xu, Huang, Yujie, Zhang, Yuxiang, Liu, Jie, Qi, Lei, Liu, Zhiyuan, Sun, Maosong. *OlympiadBench: A Challenging Benchmark for Promoting AGI with Olympiad-Level Bilingual Multimodal Scientific Problems*. Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 3828–3850. 2024.
- Rein et al., 2024. Rein, David, Hou, Betty Li, Stickland, Asa Cooper, Petty, Jackson, Pang, Richard Yuanzhe, Dirani, Julien, Michael, Julian, Bowman, Samuel R.. *GPQA: A Graduate-Level Google-Proof Q\&A Benchmark*. The Twelfth International Conference on Learning Representations, 2024.
- Jain et al., 2025. Jain, Naman, Han, King, Gu, Alex, Li, Wen-Ding, Yan, Fanjia, Zhang, Tianjun, Wang, Sida, Solar-Lezama, Armando, Sen, Koushik, Stoica, Ion. *LiveCodeBench: Holistic and Contamination Free Evaluation of Large Language Models for Code*. The Thirteenth International Conference on Learning Representations, 2025.
- Ma et al., 2026. Ma, Chiyu, Yang, Shuo, Huang, Kexin, Lu, Jinda, Meng, Haoming, Wang, Shangshang, Ding, Bolin, Vosoughi, Soroush, Wang, Guoyin, Zhou, Jingren. *FIPO: Eliciting Deep Reasoning with Future-KL Influenced Policy Optimization*. arXiv preprint arXiv:2603.19835, 2026.
- Robbins et al., 1951. Robbins, Herbert, Monro, Sutton. *A Stochastic Approximation Method*. The Annals of Mathematical Statistics, volume 22, pp. 400–407. 1951.

---

本附录给出正文所引用的补充材料：（A）详细的理论推导与证明；（B）额外的实验结果与定性案例研究；（C）关于局限性与未来工作的讨论。

## 附录 A 理论分析与证明

本节给出 TIDE 核心机制的详细推导。附录 A.1 说明：在参考策略概率趋近于零的极端探索情形下，由 Hellinger 距离导出的梯度仍严格有界，而传统 Kullback-Leibler（KL）散度则导致梯度爆炸。附录 A.2 证明 TIDE 的重加权梯度保持轨迹级信用总量不变，并且仍与原始策略梯度的上升方向一致（符号一致）。附录 A.3 进一步从随机逼近的角度说明，熵门控机制保持了策略优化的基本收敛性质。

### A.1 梯度稳定性与界性：Hellinger vs. Kullback-Leibler

正如第 3.2 节所强调的，无界的逆向 KL 惩罚在 RLHF 的长程生成中诱发严重的梯度不稳定。我们在此形式化这一现象。

**基本假设。**

我们显式列出以下假设，以使后续所有陈述都是形式化的。**（A1）重加权的 stop-gradient。** 重分配权重 $w_{i,t}$（以及由此的 $d_{i,t}$ 与 $\tilde{\mathcal{H}}_{i,t}$）从计算图中 detached，即 $\nabla_\theta w_{i,t}=0$。这与我们的实现一致：权重在 `torch.no_grad()` 下计算并被当作常数。**（A2）有界优势。** 组相对优势有界，$|A_i|\le A_{\max}<\infty$，这由 Z-score 归一化以及后续标准的 PPO/DAPO 裁剪保证。**（A3）有界得分函数。** 在有界 logits 的标准 softmax 参数化下，token 级得分函数满足 $\left\|\nabla_\theta \log \pi_\theta(a|s)\right\|\le G<\infty$。这些假设都很温和，我们的训练流程满足它们。

**传统 KL 惩罚的梯度发散。**

设在第 $t$ 步当前策略为 $\pi_\theta(a|s)$、参考策略为 $\pi_{\mathrm{ref}}(a|s)$。含逆向 KL 惩罚的标准局部目标的梯度为

$$
\begin{aligned}
\nabla_\theta \mathcal{L}_{KL} = \mathbb{E}_{a \sim \pi_\theta} \Big[ \nabla_\theta \log \pi_\theta(a|s) \cdot A_t \\
- \beta \nabla_\theta \left( \log \frac{\pi_\theta(a|s)}{\pi_{\mathrm{ref}}(a|s)} \right) \Big]
\end{aligned}
\tag{S1}
$$

对惩罚项的梯度作展开，得到

$$
\nabla_\theta \mathrm{KL}(\pi_\theta \| \pi_{\mathrm{ref}}) = \sum_{a} \nabla_\theta \pi_\theta(a|s) \left( \log \frac{\pi_\theta(a|s)}{\pi_{\mathrm{ref}}(a|s)} + 1 \right)
\tag{S2}
$$

其中我们使用了概率单纯形上的 $\sum_a \nabla_\theta \pi_\theta(a|s) = \nabla_\theta \sum_a \pi_\theta(a|s) = 0$。当模型探索到一个新颖 token $a^*$、且 $\pi_{\mathrm{ref}}(a^*|s) \to 0^+$ 时，对数项发散：$\log \frac{\pi_\theta(a^*|s)}{\pi_{\mathrm{ref}}(a^*|s)} \to +\infty$。假设 $\nabla_\theta \pi_\theta(a^*|s) \neq 0$，梯度范数无界增大，$\left\|\nabla_\theta \mathrm{KL}\right\| \to \infty$：即便朝向新颖轨迹的极小参数更新，也可能导致优化崩溃。

**TIDE 梯度的严格有界性。**

相比之下，TIDE 把 KL 惩罚从损失中彻底移除，代之以有界的 Hellinger 距离

$$
d_{i,t} = 1 - \sum_{a \in \mathcal{V}} \sqrt{\pi_\theta(a|x, y_{<t}) \pi_{\mathrm{ref}}(a|x, y_{<t})}.
\tag{S3}
$$

由 Cauchy-Schwarz 不等式，两个有效分布的 Bhattacharyya 系数满足 $0 \le \sum_a \sqrt{\pi_\theta \pi_{\mathrm{ref}}} \le 1$，因此对任意状态都有 $d_{i,t} \in [0, 1]$。TIDE 再用熵门控缩放该偏差，$s_{i,t} = d_{i,t} \cdot \tilde{\mathcal{H}}_{i,t}^\kappa$，其中 $\tilde{\mathcal{H}}_{i,t} \in [0,1]$，故 $s_{i,t} \in [0,1]$。按长度缩放的 softmax

$$
w_{i,t} = T_i \cdot \frac{\exp(s_{i,t} / \tau)}{\sum_{j=1}^{T_i} \exp(s_{i,j} / \tau)}
\tag{S4}
$$

给出 $0 < w_{i,t} < T_i$；更有意义的是，一条轨迹内任意两个权重之比被 $e^{(s_{\max}-s_{\min})/\tau} \le e^{1/\tau}$ 界定（例如 $\tau=0.5$ 时约为 $7.4$），因此重加权被严格控制。在假设（A1）下 $w_{i,t}$ 被 detached，于是 TIDE 目标的梯度是**精确的**恒等式

$$
\nabla_\theta \mathcal{L}^{\mathrm{TIDE}} = \mathbb{E} \left[ w_{i,t} \cdot A_i \cdot \nabla_\theta \log \pi_\theta \right],
\tag{S5}
$$

其范数上界为

$$
\begin{aligned}
   \|\nabla_\theta \mathcal{L}^{\mathrm{TIDE}}\| &\le \mathbb{E} \left[ |w_{i,t}| \cdot |A_i| \cdot \|\nabla_\theta \log \pi_\theta\| \right] \\
   &\le T_i\, A_{\max}\, G < \infty.
\end{aligned}
\tag{S6}
$$

上面的轨迹级界是保守的；真正起作用的稳定性保证是三者的结合：（i）单位均值性质，（ii）逐轨迹权重比值上界 $e^{1/\tau}$，（iii）不存在任何梯度可能发散的加性惩罚项。即便 $\pi_{\mathrm{ref}}(a|s) \to 0$，偏差度量 $d_{i,t}$ 也平滑地趋近其上界 1 而无奇点，梯度乘子 $w_{i,t}$ 连续缩放，因此没有任何无界信号进入更新。我们要强调：由于 $w_{i,t}$ 被 detached，这一稳定性论断针对的是**目标的结构**（无加性惩罚、有界的 detached 重加权），而不是把 Hellinger 与 KL 作为散度去比较其梯度行为；为完整起见，上面的附录 A.1 给出了全分布 KL 惩罚梯度发散之处，而实践中常用的采样 token KL 估计器（如 $k_3$）本身有界，但仍会施加一个指向 $\pi_{\mathrm{ref}}$ 的回复力。

### A.2 TIDE 作为预条件的、符号一致的策略梯度

我们精确界定 token 级重分配 $A_{i,t} = A_i \cdot w_{i,t}$ 在何种意义上保持了底层策略梯度的有用性质。TIDE 是一个依赖状态的**预条件**策略梯度：对原始梯度做正的、单位均值的、逐 token 的对角重加权。我们证明：（i）轨迹级信用总量守恒；（ii）在温和条件下，TIDE 更新仍与原始目标上升方向一致（期望内积为正）。

**轨迹级信用总量的守恒。**

softmax 重加权严格地在每条序列上施加单位均值性质：

$$
\frac{1}{T_i} \sum_{t=1}^{T_i} w_{i,t} = 1
    \;\;\Longrightarrow\;\;
   \sum_{t=1}^{T_i} A_{i,t} = A_i \sum_{t=1}^{T_i} w_{i,t} = A_i \cdot T_i.
\tag{S7}
$$

因此重分配后的信用总量与原始 GRPO 相同；TIDE 只是在一条轨迹内部**重新分配**信用，既不放大也不缩小它。

**命题（上升方向一致性）。**

设 $u_{i,t}=A_i\nabla_\theta\log\pi_\theta(y_{i,t})$ 表示原始的逐 token 梯度贡献，$\bar{u}=\mathbb{E}[u_{i,t}]=g_{\mathrm{vanilla}}$ 为原始策略梯度，$g_{\mathrm{TIDE}}=\mathbb{E}[w_{i,t}u_{i,t}]$ 为 TIDE 梯度，其中期望取在轨迹与 token 位置上，且由单位均值性质有 $\mathbb{E}[w_{i,t}]=1$。下面的推导只依赖 $w_{i,t}$ 的正性与单位均值性质，因此逐字适用于第 3.3 节所述的正优势分支（权重来自 $s_{i,t}=d_{i,t}\tilde{\mathcal{H}}_{i,t}^{\kappa}$）与符号感知的负优势分支（权重来自 $s_{i,t}^{-}=(1-d_{i,t})\tilde{\mathcal{H}}_{i,t}^{\kappa}$）。展开内积并用 $\mathbb{E}[w_{i,t}]=1$：

$$
\begin{aligned}
\langle g_{\mathrm{vanilla}},\, g_{\mathrm{TIDE}} \rangle
&= \big\langle \mathbb{E}[u_{i,t}],\, \mathbb{E}[w_{i,t}u_{i,t}] \big\rangle
 = \mathbb{E}\!\left[ w_{i,t}\, \langle \bar{u},\, u_{i,t} \rangle \right] \\
&= \underbrace{\mathbb{E}[w_{i,t}]}_{=1}\, \mathbb{E}\!\left[ \langle \bar{u},\, u_{i,t} \rangle \right]
   + \mathrm{Cov}\big( w_{i,t},\, \langle \bar{u},\, u_{i,t} \rangle \big) \\
&= \| g_{\mathrm{vanilla}} \|^2 \;+\; \mathrm{Cov}\big( w_{i,t},\, \langle g_{\mathrm{vanilla}}, u_{i,t} \rangle \big).
\end{aligned}
\tag{S8}
$$

当原始梯度非零时，主导项 $\left\|g_{\mathrm{vanilla}}\right\|^2$ 严格为正，因此除非协方差项为负且其绝对值超过 $\left\|g_{\mathrm{vanilla}}\right\|^2$——即除非重加权系统性地压低了那些逐 token 梯度与整体更新方向一致的 token——TIDE 的更新在原始目标上仍保持上升方向。经验上，我们在训练过程中监控 $\mathrm{Cov}\big(w_{i,t}, \langle g_{\mathrm{vanilla}}, u_{i,t}\rangle\big)$，观测到它在各检查点上平均为非负；这一规律性是我们实验中的经验观察而非理论保证，原则上它可能被违反的告诫记录在附录 C.1。因此 TIDE 在原始目标上定义了一个有效的上升方向，同时把步长集中在高偏差、高熵的 token 上。这里 $\bar{u}$ 关于该内积是常向量，所有期望都取在同一条轨迹 $i$ 与 token 位置 $t$ 的联合分布上。

### A.3 熵门控的自适应步长视角

熵门控可以按随机逼近的视角 [Robbins et al., 1951] 读作一个依赖状态的、逐 token 的步长调制器：由于 $w_{i,t} > 0$，它只缩放优势、从不翻转其符号，其行为随策略的预测不确定性而分叉：

- **高熵状态（有意的探索）。** 当不确定性高（$\tilde{\mathcal{H}}_{i,t} \to 1$）时，$w_{i,t}$ 由分布偏差 $d_{i,t}$ 主导。门控允许放大的梯度，从而在关键的探索性步骤上加速学习。
- **低熵状态（自信的幻觉）。** 若偏差高但不确定性低（$\tilde{\mathcal{H}}_{i,t} \to 0$），模型很可能在生成自信的幻觉。门控把联合分数压缩到 $s_{i,t} \to 0$，从而削弱 $w_{i,t}$——这是在虚假或过度自信的 token 上对有效步长的自适应衰减。

这是一种解释性叙述，而非形式化的收敛定理；它解释了为什么门控与标准的基于随机逼近的训练相容，此处不作任何全局收敛性主张。

## 附录 B 额外的实验结果

### B.1 重加权来源对照

为验证 TIDE 的增益确实源自熵门控的分布引导信号，而不是对 token 级优化动力学的任何非均匀扰动，我们固定训练流程，只更换重分配权重 $w_{i,t}$ 的来源：（a）**均匀**权重（原始序列级信用）；（b）与 TIDE 权重方差匹配的**随机**权重；（c）**位置/长度**启发式（靠后的 token 获得更高权重）；（d）**采样 token 对数比**权重 $\log(\pi_\theta/\pi_{\mathrm{ref}})$；（e）**仅熵**权重；（f）**仅 Hellinger** 权重；（g）在 DAPO（无 KL）配置之上施加的、Wang 等人 [Wang et al., 2025a] 风格的无 KL **高熵 token 加权**基线——其中熵最高的前 20% token 获得完整的序列优势，其余被降权。结果在第 4.4 节报告。随机重加权与基于位置的重加权相对均匀基线都没有增益，从而排除"任意非均匀性"作为原因。仅熵与仅 Hellinger 权重各自带来部分提升，说明两种信号各自都携带信息，但都达不到完整方法；只有二者门控后的乘积取得最大增益。

### B.2 超参数敏感性分析

我们在 Qwen2.5-7B-Math（AIME 2024）上分析 TIDE 对重分配温度 $\tau$ 与熵门控因子 $\kappa$ 的敏感性。

**表 S1：对重分配温度（$\tau$）的敏感性。**

| **温度（$\tau$）** | **Avg@32（%）** |
|---|---|
| $\tau = 0.1$（过度集中） | 35.0 |
| $\tau = 0.5$ | 43.0 |
| $\tau = 1.0$ | 42.0 |
| $\tau = 5.0$（接近均匀） | 37.0 |

**表 S2：对熵门控因子（$\kappa$）的敏感性。**

| **熵缩放（$\kappa$）** | **Avg@32（%）** |
|---|---|
| $\kappa = 0.0$（无门控） | 38.0 |
| $\kappa = 0.5$ | 41.0 |
| $\kappa = 1.0$ | 43.0 |
| $\kappa = 2.0$ | 40.0 |
| $\kappa = 5.0$（过度惩罚） | 36.0 |

*重分配温度（$\tau$）。* 当 $\tau \to \infty$ 时，权重 $w_{i,t}$ 退化为均匀分布，局部化优势退化回粗粒度序列级优势，信号被稀释。温度过低（$\tau=0.1$）会诱发稀疏、突变式的更新与高梯度方差。TIDE 在中等区间（$\tau \in [0.5, 1.0]$）内取得稳定的信用分配。

*熵门控因子（$\kappa$）。* 令 $\kappa = 0$ 会使算法去奖励低熵、分布外的 token，把 Pass@1 降到 38.0%。$\kappa$ 过高则过度惩罚有效的探索步骤、削弱引导信号。中等取值能最好地平衡"抑制虚假噪声"与"保留真正的推理突破"。

### B.3 训练期间的探索行为

第 4.6 节把逐检查点的**探索指数**定义为一个固定留出提示集（128 条提示，与 DAPO-17K 不相交，每条采样 64 次）上各 token 的平均熵门控偏差分数 $\bar{s}=\langle s_{i,t}\rangle$。表 S3 报告 Qwen2.5-7B-Math 在 TIDE 训练期间的逐检查点平均归一化熵 $\bar{\mathcal{H}}$、平均 Hellinger 偏差 $\bar{d}$、由此得到的探索指数，以及 AIME 2024 上的下游 Avg@32。随着训练推进，探索指数上升（熵保持较高，同时策略与参考的偏差增大），它与 Avg@32 跨检查点的 Pearson 相关系数为 $r=0.79$。由于这两个量都随训练进程共同变化，我们还报告了控制训练步数后的偏相关 $r_{p}=0.54$，它仍为正，说明该关联并非"共同进程"造成的假象，尽管比原始相关系数所暗示的要弱。

**表 S3：逐检查点探索统计**（Qwen2.5-7B-Math，AIME 2024）。探索指数为固定留出提示集上的 $\bar{s}=\langle d_{i,t}\cdot\tilde{\mathcal{H}}_{i,t}\rangle$；跨检查点与 Avg@32 的 Pearson 相关系数为 $r=0.79$。

| **步数** | **熵 $\bar{\mathcal{H}}$** | **偏差 $\bar{d}$** | **指数 $\bar{s}$** | **Avg@32（%）** |
|---|---|---|---|---|
| 0（SFT 初始） | 0.41 | 0.16 | 0.066 | 26.0 |
| 50 | 0.44 | 0.21 | 0.092 | 24.0 |
| 100 | 0.47 | 0.26 | 0.122 | 31.0 |
| 150 | 0.45 | 0.31 | 0.140 | 28.0 |
| 200 | 0.43 | 0.35 | 0.151 | 37.0 |
| 250 | 0.41 | 0.38 | 0.156 | 43.0 |

![图 S1](imgs/arxiv-2605-03327/visualization_tide.png)

**图 S1：token 级信用重分配的定性可视化。** 背景颜色的深浅对应重分配重要性权重 $w_{i,t}$ 的大小。

### B.4 门控假设验证的协议

第 4.5 节把各评分信号与真值"关键"token 作比较。我们在此记录完整协议。*数据。* 我们从 Qwen2.5-7B-Math 在留出提示（与 DAPO-17K 不相交）上生成的成功长程 CoT 轨迹中采样 500 条，共计 412,000 个候选 token。*参照 1（评判模型标注）。* 用一个 72B 级别的强开源推理 LLM，配以步骤级标注准则来标记关键 token（数学代入、逻辑推演、分情况讨论）；采用两遍标注并做自洽性过滤，分歧按多数表决解决。*参照 2（反事实）。* 若遮蔽或重采样某 token 并重新推导解答会翻转结果，则该 token 是关键 token；每个候选 token 做 8 次重采样扰动。*指标。* Precision@$10\%$（得分最高的 10% token 中关键 token 的占比）、对关键 token 的召回率与 AUROC；随机基线报告关键 token 的基准率。*错误分层。* 67%/23% 的错误率是在高偏差 token（$d_{i,t}$ 高于 80 分位）上按熵中位数切分计算的，每层含 9,600 个 token。*因果扰动。* 扰动被放大程度最高的 5% token 与随机 5% token 所造成的准确率下降，在同一批 500 条轨迹池上取平均。所有报告的量都在完整池上计算；bootstrap 95% CI 包含在已发布的评估脚本中。

### B.5 定性案例研究：被放大的关键步骤 vs. 自信的幻觉

关于基于偏差的重加权，一个核心疑问是：被放大与被压制的 token 究竟长什么样。图 S1 可视化了 Qwen2.5-7B-Math 一条完整 CoT 轨迹上的权重分布；下面两个案例研究对应同一套加权方案。这里我们补充两个取自留出成功轨迹的案例，报告关注 token 附近的偏差 $d_{i,t}$、归一化熵 $\tilde{\mathcal{H}}_{i,t}$ 与由此得到的权重 $w_{i,t}$（序列均值为 $1$）。

**案例 1：一个被放大的关键代入步骤。**

在一道 AIME 几何题中，模型需要把一条直线方程与一个圆的约束结合起来。经过一段冗长而标准的推导后，轨迹来到：

> "……所以直线为 $y = 3x + 2$。[过渡性文字]

>

> **代入 $x^2 + y^2 = 25$ 得 $(x)^2 + (3x+2)^2 = 25$，故 $10x^2 + 12x - 21 = 0$……**"

加粗的代入步骤正是模型偏离参考策略最可能续写的地方（参考策略会冗余地重推直线方程）：它表现出高偏差（$d_{i,t}\approx 0.81$），同时在候选下一步的选择上确实仍不确定（$\tilde{\mathcal{H}}_{i,t}\approx 0.62$）。门控分数把信用集中到这里，使这些 token 得到 $w_{i,t} \approx 6.4$，而序列均值为 $1$。对这一片段重采样并重新推导解答，会在第 4.5 节的反事实检验中翻转结果——也就是说，这恰恰是组奖励应当归因到的关键推理步骤。

**案例 2：一个被压制的自信幻觉。**

在一道数论题中，模型在推导中途插入：

> "……由于 **$37$ 能被 $4$ 整除**，我们断定 $n$ 必为奇数，因此……"

这一插入远离参考分布（$d_{i,t}\approx 0.77$，大体是分布外的算术），但策略同时对所生成的 token 高度自信（$\tilde{\mathcal{H}}_{i,t}\approx 0.03$）——这是自信幻觉而非探索的特征。熵门控把分数压到 $s_{i,t}\approx 0.003$，得到 $w_{i,t}\approx 0.2$，于是周围（正确的）推导保住了信用，而这个伪事实没有被强化。同一片段若仅按偏差评判，本会是序列中被放大幅度最大的 token 之一——正是门控设计来防范的那种失效模式。

**小结。**

在留出轨迹池上，这两个案例所呈现的模式是系统性的：高偏差 token 按熵被急剧分成多为有效探索（错误率 23%）与多为虚假断言（错误率 67%）两组，而门控权重跟踪的是前者（参见表 6）。

### B.6 计算剖析

剖析结果在第 4.6 节报告；测量在 Qwen2.5-7B-Math 对齐训练期间进行，使用 2 个节点、每节点 8$\times$H20（96\,GB）GPU 与 DeepSpeed ZeRO-3。PPO 因评论家的前向与后向传播而承受难以承受的显存瓶颈（每 GPU $\sim$72.4 GB）与低吞吐。GRPO 与 TIDE 都在每 GPU $\sim$46 GB 下运行。由于 TIDE 复用 GRPO 本就为 KL 项物化的同一份策略与参考 logits 来计算 Hellinger 距离与归一化熵，它唯一的额外开销是一组可并行的逐元素张量运算，带来 $+3.6\%$ 的边际时间开销，且不需要额外的网络前向。

## 附录 C 局限性与未来工作

### C.1 局限性

TIDE 为细粒度信用分配提供了一个鲁棒且有理论根基的框架，但我们承认若干局限。

*领域特定性。* 实证评估主要集中于数学推理任务，以 AIME 2024 与 AIME 2025 为主要测试集。尽管 TIDE 在激发数学 CoT 生成方面表现良好，它在其他对齐领域——例如开放式创意生成与通用指令遵循——中的效力仍有待更广泛的验证。

*超参敏感性。* TIDE 引入两个新超参：重分配温度 $\tau$ 与熵门控因子 $\kappa$。尽管敏感性分析显示 TIDE 在中等区间（例如 $\tau \in [0.5, 1.0]$）内是稳定的，迁移到完全不同的任务或模型架构时，仍可能需要经验性调参，以避免更新过于稀疏或意外强化自信的幻觉。

*评估方差与测量范围。* AIME 测试集小且方差高；尽管我们用多种子与 bootstrap 置信区间缓解，并用额外的留出集与域外基准作了印证，任一单个小测试集上的绝对领先幅度仍应谨慎解读。表 3 中的留出集与域外结果由每种方法的主（单种子）检查点计算；多种子协议只施加在 AIME 测试集上。本文没有对符号感知的负优势分支（$s_{i,t}^{-}$）单独做消融；把全部准确率四舍五入到一位小数也可能掩盖更细的种子级差异；两者都是改版评估的候选改进。我们的门控假设验证（第 4.5 节）部分依赖评判模型与反事实给出的"关键"token 标签，它们是近似的；熵门控是有用但不完美的分离器，一个自信的低熵 token 偶尔可能是正确的确定性步骤而非幻觉——这正是 TIDE 采用软抑制而非硬抑制的原因。

*参考分布的计算。* 计算全词表 Hellinger 距离需要在每个 token 处取得策略与参考在整个词表上的分布。虽然在我们的设定下它复用了 GRPO 本就为 KL 项物化的 logits、只增加边际开销，但那些避免全词表参考前向的方法（例如只用采样 token 的目标）可能更便宜，而扩展到极大的词表值得进一步研究。

*理论范围。* 我们的分析在 stop-gradient 加权（假设 A1–A3）下把 TIDE 刻画为一个有界、预条件、符号一致的策略梯度；它并未建立无偏性，而上升方向一致性的充分条件虽然经验上满足，原则上却可能被违反。

### C.2 未来工作

*更广泛的任务泛化。* 未来工作应在更广泛的 LLM RL 任务上评估 TIDE，包括多轮对话对齐、通用指令遵循，以及细粒度信用分配同样关键的复杂智能体式与多模态工作流。

*动态超参调度。* 与其对 $\tau$ 与 $\kappa$ 使用静态取值，后续迭代可以探索动态调度或自适应的、依赖状态的机制，例如依据全局训练步数或序列级优势的滑动平均自动衰减这些参数，以进一步稳定训练并免去手工调参。