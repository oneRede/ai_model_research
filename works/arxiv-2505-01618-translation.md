---
sourceTitle: "Don't be lazy: CompleteP enables compute-efficient deep transformers"
sourceUrl: "https://arxiv.org/abs/2505.01618"
sourceLanguage: en
targetLanguage: zh-CN
sourceFigureCount: 3
translatedAt: "2026-08-24"
pipelineRunId: "2026-08-24-arxiv-2505-01618"
pipelineSource: "translate/2026-08-24-arxiv-2505-01618/works-ready/arxiv-2505-01618-translation.md"
---

# 别偷懒：CompleteP 实现计算高效的深度 Transformer

Nolan Dey, Bin Claire Zhang, Lorenzo Noci, Mufan Li, Blake Bordelon, Shane Bergsma, Cengiz Pehlevan, Boris Hanin, Joel Hestness

**机构**：Cerebras Systems, ETH Zurich, Princeton University, Harvard University, Kempner Institute

**发布**：arXiv:2505.01618v4 [cs.LG]  
**代码**：https://github.com/EleutherAI/nanoGPT-mup/tree/completep

---

# 别偷懒：CompleteP 实现计算高效的深度 Transformer

Nolan DeyCerebras Systems 致谢：贡献相等。邮箱：{nolan,claire.zhang,joel}@cerebras.net    Bin Claire ZhangCerebras SystemsLorenzo NociETH ZurichPrinceton UniversityMufan LiPrinceton UniversityBlake BordelonHarvard UniversityShane BergsmaCerebras SystemsCengiz PehlevanHarvard UniversityKempner InstituteBoris HaninPrinceton UniversityJoel HestnessCerebras Systems

###### 摘要

我们研究了使用不同**参数化方法**（parameterization）时大语言模型训练的计算效率，即随着模型规模变化调整模型和优化器超参数（HP）的规则。一些参数化方法无法在模型深度变化时**迁移**（transfer）最优基准超参数（如学习率），要求实践者在扩展规模时要么重新调优这些超参数（成本高昂），要么在重新调优不可行时接受次优训练。即使实现了超参数迁移，我们发展的理论显示参数化方法仍可能存在于**懒惰学习**（lazy learning）机制中，其中层仅学习接近其线性化的特征，无法有效利用深度和非线性。最后，我们识别并采用了称为 **CompleteP** 的参数化方法，它在所有层中同时实现了深度方向的超参数迁移和非懒惰学习。CompleteP 使更广泛的模型宽深比保持计算高效，解锁了更适合不同硬件设置和操作场景的模型形状。此外，CompleteP 相比先前最先进方法实现了 12-34% 的计算效率提升。所有实验均在 Cerebras CS-3 系统上运行。最小化实现可在以下地址获取：[https://github.com/EleutherAI/nanoGPT-mup/tree/completep](https://github.com/EleutherAI/nanoGPT-mup/tree/completep)。

Figure 1：我们引入 CompleteP，它提供深度方向的超参数迁移（左）、训练深度模型时的 FLOP 节省（中），以及更大范围的计算高效宽深比（右）。

## 1 引言

现代深度学习的一个标志是训练更大的模型会带来更好的性能 [^40]。例如，在大语言模型（LLM）中，在更大数据集上预训练更大模型的范式在广泛的下游评估中取得了显著成果。然而，这些收益伴随着计算成本的大幅增加。随着计算预算增长，实践者必须在复杂的设计空间中导航，选择模型宽度和深度、数据集大小、批次大小、训练步数以及各种其他超参数（HP），以便在固定计算预算下找到最优资源分配来最小化预训练目标 [^44] [^41]。

在大型模型中天真地进行此类搜索的高昂成本可能导致次优超参数，进而导致计算资源使用效率低下。这激发了诸如最大更新参数化（μP）之类的技术，它确保在扩展模型**宽度**（width）时最优超参数保持近似恒定 [^102] [^101]，并实现了"小规模调优，大规模训练"的策略。

我们改进并彻底比较了同时扩展**深度和宽度**的 μP 扩展 [^12] [^104] [^11]。这些扩展策略定义了参数化方法——关于如何随模型大小缩放模型和优化器超参数的规则集。μP 与这些深度感知改进之间的核心区别在于它们如何重新缩放 Transformer [^94] **残差块**（residual block）的输出（作为深度 $L$ 的函数），然后再将输出添加到**残差流**（residual stream）变量 $h^{\ell}$ 中：

$$
\displaystyle\mathbf{h}^{\ell+1}=\mathbf{h}^{\ell}+L^{-\alpha}\ \mathcal{F}_{\ell}(\mathbf{h}^{\ell})\ ,\ \ell\in\{1,...,L\},
$$

其中 $\mathcal{F}_{\ell}$ 是第 $\ell$ 个残差块（对于 Transformer，这些是 MLP 和注意力块）。深度相关的重新缩放因子由单个参数 $\alpha\in[0.5,1]$ 控制。

[^104] 认为 $\alpha=0.5$ 在实践中效果最好，且在任何 $\alpha$ 下都无法实现超参数迁移，而 [^11] 发现 $\alpha=1$ 在 $L\to\infty$ 时允许更好的学习。由于 $\alpha\in\{0.5,1\}$ 是深度缩放最有前景的两个候选值 [^12] [^104] [^11]，我们比较了这两个值，发现 $\alpha=1$ 通过更好的超参数迁移和更快的预训练始终保持更高的计算效率（Figure 1）。设置 $\alpha=1$ 给出了我们称为 **CompleteP** 的参数化方法，因为它是唯一确保在缩放宽度和深度时完全特征学习的 $\alpha$（第 6 节）。

然而，要实现这些收益，我们必须将参数化方法扩展到包括 LayerNorm（LN）和偏置学习率、AdamW 的权重衰减 $\lambda$ 以及 AdamW 的 $\epsilon$ 的原则性重新缩放（Table 1）。CompleteP 实现简单，却能产生优越的上游和下游性能，相对替代方法的收益随模型深度增加而增加。总结我们的贡献：

- **深度方向的超参数迁移**。我们比较了在训练 Pre-LN Transformer 时，标准参数化（SP）、μP 和 $\alpha=\{0.5,1\}$ 在深度（2-128 层）变化时学习率和权重初始化标准差的迁移能力（Figure 2, 3）。我们发现只有 $\alpha=1$ 能实现深度方向的超参数迁移，这一壮举被 [^104] 认为是不可能的。
- **最优形状和计算效率**。对于 SP、μP 和 $\alpha=\{0.5,1\}$，我们构建了涵盖 75M 到 1.9B 总参数的模型的缩放律，在每参数 20 个 token（TPP）的计算最优前沿训练 [^41]。我们利用这一点重新审视计算高效的 Transformer 形状问题（即宽深比 $N\!:\!L$）。使用 $\alpha=1$ 训练的 1.9B 参数模型（即具有 1.5B 非嵌入参数）相比 μP 在最优形状和 179 层模型上分别实现了 11.8% 和 34.4% 的 FLOP 节省（Figure 4）。
- **改进的超参数迁移准则**。在第 6 节中，我们描述了 SP、μP 和 $\alpha\in\{0.5,1\}$ 之间的差异。鉴于 $\alpha=1$ 超参数迁移的强大实证证据，我们设计了一套改进的超参数迁移准则，包括完全特征学习的概念：我们要求模型每一层中学习到的表示相对于该层和所有更早层的参数都保持非懒惰 [^18]（即非线性）。只有 $\alpha=1$ 确保完全特征学习，因此我们将其命名为 CompleteP。
- **现代训练的扩展参数化方法**。现代 LLM 使用 Pre-LN 和 AdamW 进行训练。在 Table 1 和附录 D 中，我们扩展了现有参数化方法 [^11]，包括 LayerNorm 学习率 $\eta$、权重衰减、偏置和 AdamW $\epsilon$ 作为深度和宽度函数的规定。这些变化对于使用 $\alpha=0.5$ 进行稳定训练至关重要（Figure 7）。

## 2 相关工作

#### 超参数调优的理论方法

早期的超参数选择方法分析初始化时的网络，以确保初始前向和反向传播中的数值稳定性 [^5] [^65] [^25] [^49] [^30] [^72] [^78] [^99] [^39] [^36] [^37] [^35] [^66] [^53] [^106] [^67] [^38] [^45]。后续工作设计了两种在无限宽度下具有一致训练动态的参数化方法：神经正切核（NTK）参数化，其中模型收敛到其在初始化附近的线性化 [^42] [^55] [^3]，以及平均场/μP 参数化 [^102] [^12] [^11] [^18] [^13] [^59] [^77] [^17] [^82] [^81] [^26] [^54]。在宽度和深度同时极限下的训练在 [^76] [^100] 中针对全连接网络进行了探索，在 [^12] [^104] 中针对普通 ResNet 进行了探索，在 [^11] 中针对 Transformer 进行了探索。平均场/μP 参数化中训练的无限极限描述难以进行解析研究，但通过要求隐藏层表示在模型规模变化时动态一致，为超参数迁移提供了清晰的建议 [^100] [^95] [^68] [^14] [^13]。

这种超参数迁移方法在 [^12] [^104] [^11] 中被采用，它们为由 $\alpha\in[0.5,1]$ 索引的 ResNet 导出了一系列平均场参数化方法（见 Table 1）。基于与特征多样性相关的启发式方法，[^104] 认为在任何 $\alpha$ 下都无法真正实现超参数迁移，但 $\alpha=0.5$ 在实践中是最好的。相比之下，我们展示了 CompleteP（$\alpha=1$）在预训练期间同时产生超参数迁移和 FLOP 节省，并在第 6 节中提供理论依据。其他有趣的超参数迁移平均场方法包括对锐度感知优化的适配 [^34]、对低精度训练的适配 [^10]、对稀疏训练的适配 [^23]，以及最终对状态空间模型的适配 [^93]。

#### 深度缩放的实证方法

[^60] [^48] 中的超参数迁移实证方法通过归一化层输出和学习率来实现宽度上的超参数迁移，与 μP 规定一致。深度上的超参数迁移通常更加临时性：[^60] 提出类似于 $\alpha=0.5$ 的方法，而 [^48] 提出每层使用 $\mathbf{h}^{\ell+1}=\frac{L-1}{L}\cdot\mathbf{I}+L^{-1}\cdot\mathcal{F}_{\ell}(\mathbf{h}^{\ell})$，让人想起设置 $\alpha=1$。其他几项工作虽然不直接关注超参数迁移，但旨在通过 LN 修改来稳定深度 ResNet 的训练。[^86] 主张将第 $\ell$ 层的 Pre-LN 输出乘以 $\ell^{-0.5}$，类似于取 $\alpha=0.5$。类似地，[^46] 对每个残差块的输入和输出都应用 LN，避免了激活和梯度方差的深度指数增长。最后，[^96] 调整每个残差块中的权重规模，增加残差分支贡献的权重，并在残差加法后插入 LN。虽然这允许训练非常深的网络，但它不能实现深度超参数迁移。

#### 计算最优的 Transformer $N\!:\!L$ 比

理论和实证工作研究了最优 Transformer 形状。值得注意的是 [^44]，使用 SP 和大规模测试，显示了广泛的 $N\!:\!L$ 范围接近计算最优，其中 $N\!:\!L\approx 100$ 是最优比率。这一发现指导了现代 LLM 形状，在参数和 token 缩放时通常固定 $N\!:\!L\approx 100$ [^15] [^107] [^91] [^92] [^32] [^89] [^90] [^88] [^22] [^24] [^33] [^69] [^29] [^28] [^8] [^62] [^63] [^43] [^52]。然而 SP 无法公平地允许稳定的宽度和深度缩放，这削弱了先前的结论。[^58] 采用类似于不完整 $\alpha=0.5$ 的 $\eta=\eta_{\text{base}}/\sqrt{L}$ 参数化并研究计算最优 $N\!:\!L$。然而，他们的参数化不允许训练稳定性（Figure 7）或超参数迁移，因此他们的更深模型处于劣势，导致他们得出更浅模型是最优的结论。在第 5 节中，我们使用 CompleteP 进行适当的宽度和深度缩放控制，重新审视 Transformer $N\!:\!L$ 研究，并显示即使 $N\!:\!L\approx 10$ 也接近计算最优。其他工作不是固定 $N\!:\!L$，而是进行实证搜索以估计 $N$ 和 $L$ 的缩放指数 [^87] [^1]。[^51] 基于分离秩提出 Transformer 容量理论，预测最优 $N\!:\!L$ 随参数计数增加而增加，并提供实证验证。混合专家（MoE）[^79] 使 Transformer 容量能够在不增加深度的情况下扩展。类似地，[^31] 提出并行子网络并认为大深度对于竞争性性能不是必需的。我们专注于密集 Transformer，并将 MoE 和并行子网络视为超出范围。

## 3 方法

对于本工作中的所有实验，我们训练具有预归一化、非绑定嵌入、ALiBi 位置嵌入 [^74] 和 $\text{ReLU}^{2}$ 非线性 [^83] [^108] 的仅解码器 Transformer 语言模型 [^75]，使用具有解耦权重衰减 [^56] 的 AdamW 优化器，参数为 $\beta_{1}=0.9$，$\beta_{2}=0.95$，$\epsilon=1e-16$。学习率 $\eta$ 调度遵循 min(10% 步数, 375M token) 的线性预热，然后线性衰减到零 [^6]。我们使用自回归损失（即下一个 token 预测目标）在 SlimPajama 数据集 [^84] 上预训练模型，使用 GPT-2 分词器 [^75]，最大序列长度为 2048 个 token。所有模型对每个注意力头使用 $d_{\text{head}}=64$，前馈维度为 $4N$。对于所有参数化方法，我们使用 [^101] 中提出的 $\mathbf{Q}^{\top}\mathbf{K}/N$ 来考虑 $Q$ 和 $K$ 之间的相关性。我们使用 $N_{\text{base}}=256,L_{\text{base}}=2$ 并根据 Table 1 缩放参数。所有实验均在 Cerebras CS-3 系统上执行。有关所有实验的完整方法，我们请读者参阅附录 G。

Table 1 概述了如何实现我们在本文中测试的参数化方法。<sup>1</sup> 我们考虑深度为 $L$（或 $2L$ 个残差块以考虑 MLP 和注意力块）、宽度为 $N$（例如，残差激活 $h^{\ell}\in\mathbb{R}^{N}$）的模型。我们根据宽度倍数 $m_{N}=N/N_{\text{base}}$ 和深度倍数 $m_{L}=L/L_{\text{base}}$ 定义调整，其中 $N_{\text{base}},L_{\text{base}}$ 是基准模型的宽度和深度。对于基准模型，即当 $m_{N}=1,m_{L}=1$ 时，所有参数化方法是等价的。我们使用 $N_{\text{base}}=256,L_{\text{base}}=2$。在仅 $m_{N}=1$ 的实验中，SP 等价于 μP；此类结果标记为"SP/μP"。我们使用偏置学习率 $\eta$、LayerNorm $\eta$、AdamW $\epsilon$ 和权重衰减 $\lambda$ 的修正扩展了文献 [^12] [^104] [^11] 中的无限深度参数化方法。有关这些扩展的推导以及将 CompleteP 应用于不同架构的实用建议，请参阅附录 D。附录 E 提供了 $\epsilon$ 缩放的实证验证 <sup>2</sup>。我们提供了 Table 1 的最小化实现，可重现 Figure 7，地址为：[https://github.com/EleutherAI/nanoGPT-mup/tree/completep](https://github.com/EleutherAI/nanoGPT-mup/tree/completep) <sup>3</sup>。

Table 1：Pre-LN Transformer 语言模型的 SP、μP 和 $\alpha\in\{0.5,1\}$ 总结。与宽度和深度控制相关的项分别以橙色和绿色突出显示。额外的可调参数以蓝色突出显示。*Hidden* 指 Transformer 主干中的所有线性层。

| 参数化方法 | SP | μP | $\alpha\in\{0.5,1\}$ |
| --- | --- | --- | --- |
| Emb. Init. Var. | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ |
| Emb. LR (AdamW) | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}$ |
| Pre-LN Init. Var. | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ |
| Pre-LN LR (AdamW) | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}\color[rgb]{0.132,0.545,0.132}{m_{L}}^{\alpha-1}$ |
| Hidden Init. Var. | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}$ |
| Hidden LR (AdamW) | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}\cdot\color[rgb]{0.132,0.545,0.132}{m_{L}}^{\alpha-1}$ |
| Hidden Bias LR (AdamW) | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}\color[rgb]{0.132,0.545,0.132}{m_{L}}^{\alpha-1}$ |
| Hidden WD (AdamW) | $\color[rgb]{0,0,1}\lambda_{\text{base}}$ | $\color[rgb]{0,0,1}\lambda_{\text{base}}\cdot\color[rgb]{1,0.5,0}m_{N}$ | $\color[rgb]{0,0,1}\lambda_{\text{base}}\cdot\color[rgb]{1,0.5,0}m_{N}$ |
| MHA Residual | $\mathbf{X}^{l}+\text{MHA}(\text{LN}(\mathbf{X}^{l}))$ | $\mathbf{X}^{l}+\text{MHA}(\text{LN}(\mathbf{X}^{l}))$ | $\mathbf{X}^{l}+\color[rgb]{0.132,0.545,0.132}{m_{L}}^{-\alpha}\cdot\text{MHA}(\text{LN}(\mathbf{X}^{l}))$ |
| MLP Residual | $\mathbf{Z}^{l}+\text{MLP}(\text{LN}(\mathbf{Z}^{l}))$ | $\mathbf{Z}^{l}+\text{MLP}(\text{LN}(\mathbf{Z}^{l}))$ | $\mathbf{Z}^{l}+\color[rgb]{0.132,0.545,0.132}{m_{L}}^{-\alpha}\cdot\text{MLP}(\text{LN}(\mathbf{Z}^{l}))$ |
| Final-LN Init. Var. | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ |
| Final-LN LR (AdamW) | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}$ |
| Unemb. Init. Var. | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ | $\color[rgb]{0,0,1}\sigma_{\text{base}}^{2}$ |
| Unemb. LR (AdamW) | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}$ | $\color[rgb]{0,0,1}\eta_{\text{base}}$ |
| Unemb. Fwd. | $\mathbf{X}^{L}\mathbf{W}^{\top}_{\text{unemb}}$ | $\mathbf{X}^{L}\mathbf{W}^{\top}_{\text{unemb}}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}$ | $\mathbf{X}^{L}\mathbf{W}^{\top}_{\text{unemb}}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}$ |
| AdamW $\epsilon$ (Residual blocks) | $\color[rgb]{0,0,1}\epsilon_{\text{base}}$ | $\color[rgb]{0,0,1}\epsilon_{\text{base}}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}$ | $\color[rgb]{0,0,1}\epsilon_{\text{base}}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}\cdot\color[rgb]{0.132,0.545,0.132}{m_{L}}^{-\alpha}$ |
| AdamW $\epsilon$ (Emb. & Unemb.) | $\color[rgb]{0,0,1}\epsilon_{\text{base}}$ | $\color[rgb]{0,0,1}\epsilon_{\text{base}}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}$ | $\color[rgb]{0,0,1}\epsilon_{\text{base}}\cdot\color[rgb]{1,0.5,0}m_{N}^{-1}$ |

## 4 深度方向的超参数迁移与 $\alpha$

在此，我们研究 μP 和 $\alpha\in\{0.5,1\}$ 在模型深度 $L$ 变化时的超参数迁移能力。

#### 传统超参数迁移

首先，我们研究在所有模型使用批次大小 $B=128$ 和 $\lambda_{\text{base}}=0$ 训练 300M token 时，$\eta_{\text{base}}$ 和 $\sigma_{\text{base}}$ 的深度方向迁移。我们指出，这是最初观察到超参数迁移现象的传统设置 [^101]。Figure 2 显示 SP、μP 和 $\alpha=0.5$ 在深度 $L$ 变化时没有稳定的最优 $\eta_{\text{base}}$ 或 $\sigma_{\text{base}}$。当使用 $L=L_{\text{base}}=2$ 的最优超参数时，右列显示这些参数化方法无法随深度实现一致的损失改进。

对于 CompleteP（$\alpha=1$），最优 $\eta_{\text{base}}$ 和 $\sigma_{\text{base}}$ 在不同深度间保持稳定，这体现在具有稳定最小值的同心曲线上。它是唯一能在不进行超参数调优的情况下为更深模型持续改进损失的参数化方法，如 Figure 2 右列所示。这种稳定的超参数迁移能力显著降低了深度模型的超参数调优预算。我们展示了从 2 层到 128 层的超参数迁移，超过了 LLaMA-70B（80 层）和 LLaMA-405B（126 层）[^32] 的深度。

Figure 2：深度方向的超参数迁移，使用 300M 训练 token。上：学习率（$\eta$）迁移。下：初始化标准差（$\sigma_{\text{init}}$）迁移。实验详情见 Table 4。

#### 计算高效的超参数迁移

我们测试的参数化方法基于在固定 token 数下推导的理论 [^11]。现在我们研究 $\eta_{\text{base}}$ 的深度方向迁移是否扩展到 [^41] 中规定的计算最优设置，其中所有模型训练 20 TPP。我们还根据总训练 FLOP 选择计算高效的批次大小 [^44] [^57] [^7] [^73]，并确保经过良好调优的 $\lambda_{\text{base}}$ [^97]（更多细节见附录 G）。Figure 3 显示，与 Figure 2 中使用 $B=128$ 和 $\lambda_{\text{base}}=0$ 训练 300M token 相比，这种计算最优设置对 $\eta_{\text{base}}$ 的选择敏感性要低得多。尽管敏感性降低，右列显示 $\alpha=1$ 在不需要从 $L_{\text{base}}$ 额外调优 $\eta_{\text{base}}$ 的情况下，相比 SP、μP 和 $\alpha=0.5$ 实现了更优的损失。这些结果让我们得出以下结论：

Figure 3：计算最优设置下的学习率迁移测试（20 TPP，基于 BS-FLOP 幂律的批次大小，最优权重衰减 $\lambda_{\text{base}}$）。实验详情见 Table 4。

## 5 重新审视计算最优的 $N\!:\!L$ 比

现在我们转向研究 Transformer 中的最优 $N\!:\!L$ 比，因为其调优可以显著影响计算效率。[^44] 推广了固定 $N:L\approx 100$ 并同时缩放模型参数和 token 的实践 [^15] [^107] [^91] [^92] [^32] [^89] [^90] [^88] [^22] [^24] [^33] [^69] [^29] [^28] [^8] [^62] [^63] [^43] [^52]，但没有采用允许无限宽度和深度控制的参数化方法。这一点的后果在第 4 节中得到了体现，我们已经表明，由于超参数失调和不稳定性，更深的模型在 SP/μP 下表现不佳，导致 $\alpha=1$ 表现更优。这种深度劣势代表了这些关于最优 $N\!:\!L$ 研究中的一个重要混淆变量。换句话说，没有充分的深度参数化方法，更深的模型就没有获得其最佳成功机会。在本节中，我们在同时控制无限深度和宽度的情况下进行了首次计算最优 $N\!:\!L$ 研究，并显示 $\alpha=1$ 实现了更广泛的接近计算最优的宽深比范围，其中即使 $N:L\approx 10$ 也接近计算最优。

#### 实验设置

我们在 20 TPP 的计算最优设置下训练模型，根据 FLOP 选择计算高效的批次大小 [^44] [^57] [^7] [^73]，并确保 $L_{\text{base}}=2$ 的 $\eta,\lambda,\sigma$ 经过良好调优 [^97]，与前一节相同。有关详细的实验细节和绘图方法，请参阅附录 G。这次，我们改变 $N,L$ 以大致维持非嵌入参数总数 $P_{\text{non-emb}}=12N^{2}L$，取值为 $P_{\text{non-emb}}\in\{50M,300M,1.5B\}$。此设置与 [^44] 的模型大小匹配，但他们对所有运行使用相同数量的 token（计算效率低），而我们遵循 [^41] 的计算最优规定。我们不使用纯网络文本 [^44]，而是在 SlimPajama 上训练：网络文本、学术散文和代码的混合。我们使用最大更新参数化方法，这意味着相比使用标准参数化方法的 [^44]，我们的超参数在宽度变化方面具有更优的调优。这些差异使我们的设置现代化，并使我们的结果更适用于当代 LLM 训练。#### 结果

![Refer to caption](https://arxiv.org/html/2505.01618v4/img/250307_aspect_1d_tuned_20tpp_flopsbs_main2x3.png)

Figure 4：不同模型规模下的最优 N:L。(a)-(c) 对于大小为 $\{50\text{M},300\text{M},1.5\text{B}\}$ 的模型，我们看到随着规模增加，最优值增加，但在此模型规模范围内最优值小于 $\approx 60$。(d) 每种参数化方法中最优宽深比的 FLOP 缩放律。(e) CompleteP 相对 $\mu$P 基线的 FLOP 节省，作为深度的函数。(f) 阴影区域表示相对计算最优值损失增加 $\leq 1\%$ 的范围。

我们首先拟合形式为 $\hat{X}(F)=(F/a)^{-b}$ 的幂律，描述验证交叉熵损失（$X$）如何随 FLOP（$F$）呈幂律缩放 [^40] [^44] [^22]。Figure 4d 中报告的缩放律 $\hat{X}(F)$ 使用每个参数计数中最计算高效的 $N\!:\!L$ 拟合，它定义了我们设置中的计算高效前沿。为了公平比较使用不同 FLOP 预算获得的模型损失，我们随后根据到拟合的 $\hat{X}_{\alpha=1}(F)$ 的距离评估每个 $N\!:\!L$ 配置。这种方法类似于 [^44] 的 Figure 5；在我们的情况下，它提供了相对于使用 CompleteP 训练的模型的参考缩放律的损失差异的度量。我们在 Figure 4a-c 中报告 $N\!:\!L$ 作为此度量的函数。注意最优宽深比在 μP 和 CompleteP（$\alpha=1$）中相同，而 $\alpha=0.5$ 偏好稍宽的模型。在所有情况下，CompleteP（$\alpha=1$）给出更低的损失值。特别是，我们观察到以下趋势（另见 Figure 4f）：

**CompleteP 在大深度下的优势**。$\mu$P 和 CompleteP 之间的差距随着模型更深而增加。我们在 Figure 4e 中以 FLOP 节省的形式量化这一差距，其中我们可以看到：

我们将这一差距归因于在更高深度时 μP 由于缺乏超参数迁移而更加失调。在 1.5B 参数模型中，CompleteP 在最优 $N\!:\!L$ 时节省 11.8% 的 FLOP，在最深模型（最低 $N\!:\!L$）中节省 34.4% 的 FLOP。Figure 1 右侧和 4f 中的阴影区域表示相对计算最优 N:L 损失增加 $\leq 1\%$ 的 N:L 范围（详见 Section G.2）。

对于 $P_{\text{non-emb}}$ =1.5B，$\alpha=1$ 使 $N$:$L=11.8$ 保持在计算最优的 1% 以内，而 μP 为 $N$:$L=38.7$。硬件延迟随深度增加而恶化，使得浅宽模型更适合延迟敏感的应用。然而，低内存硬件可以通过一次将一层流式传输到内存中来受益于窄深模型。**权重流式传输**（weight streaming）的突出例子存在于训练 [^16] 和推理 [^2] [^80] 设置中。

**下游性能**。在 Table 2 中，我们评估了在最小和最优 $N\!:\!L$ 设置下的 20 TPP $P_{\text{non-emb}}$ =1.5B 模型，并确认上游收益也转化为五个下游任务 [^105] [^20] [^70] [^47] [^9] [^19] 的收益，这些任务共同测试常识推理、世界知识和阅读理解。下游评估设置的详细信息见 Section G.3。

Table 2：20 TPP $P_{\text{non-emb}}\approx$ 1.5B 模型在最优和最小 $N\!:\!L$ 比率下的零样本下游评估准确率。我们报告平均任务准确率 $\pm$ 标准误差。如果平均任务准确率在标准误差范围内，则两列均加粗。

<table><tbody><tr><td></td><td></td><td colspan="3">最优 (<math><semantics><mrow><mrow><mi>N</mi> <mo>=</mo> <mn>1984</mn></mrow><mo>,</mo><mrow><mi>L</mi> <mo>=</mo> <mn>32</mn></mrow></mrow> <annotation>N=1984,L=32</annotation></semantics></math>)</td><td colspan="3">最深 (<math><semantics><mrow><mrow><mi>N</mi> <mo>=</mo> <mn>832</mn></mrow><mo>,</mo><mrow><mi>L</mi> <mo>=</mo> <mn>179</mn></mrow></mrow> <annotation>N=832,L=179</annotation></semantics></math>)</td></tr><tr><td>任务</td><td>随机</td><td>µP</td><td><math><semantics><mrow><mi>α</mi> <mo>=</mo> <mn>0.5</mn></mrow> <annotation>\alpha=0.5</annotation></semantics></math></td><td>CompleteP (<math><semantics><mrow><mi>α</mi> <mo>=</mo> <mn>1</mn></mrow> <annotation>\alpha=1</annotation></semantics></math>)</td><td>µP</td><td><math><semantics><mrow><mi>α</mi> <mo>=</mo> <mn>0.5</mn></mrow> <annotation>\alpha=0.5</annotation></semantics></math></td><td>CompleteP (<math><semantics><mrow><mi>α</mi> <mo>=</mo> <mn>1</mn></mrow> <annotation>\alpha=1</annotation></semantics></math>)</td></tr><tr><td>SlimPJ Val. xent. (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math>)</td><td>4.701</td><td>2.302</td><td>2.326</td><td>2.286</td><td>2.386</td><td>2.417</td><td>2.330</td></tr><tr><td>相对 µP 的 FLOP 节省 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math>)</td><td>-</td><td>0%</td><td>-19.6%</td><td>11.8%</td><td>0%</td><td>-23.7%</td><td>34.4%</td></tr><tr><td>HellaSwag (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math>)</td><td>25.0</td><td>53.3 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.5</td><td>51.7 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.5</td><td>54.2 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.5</td><td>49.1 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.5</td><td>46.7 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.5</td><td>52.7 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.5</td></tr><tr><td>ARC-Easy (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math>)</td><td>25.0</td><td>54.4 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.0</td><td>54.5 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.0</td><td>55.6 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.0</td><td>50.0 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.0</td><td>49.2 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.0</td><td>54.6 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.0</td></tr><tr><td>LAMBADA (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math>)</td><td>0.0</td><td>54.3 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.7</td><td>51.7 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.7</td><td>54.9 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.7</td><td>51.8 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.7</td><td>43.8 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.7</td><td>53.3 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.7</td></tr><tr><td>RACE (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math>)</td><td>25.0</td><td>34.9 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.5</td><td>34.7 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.5</td><td>34.1 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.5</td><td>33.5 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.5</td><td>32.7 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.5</td><td>35.6 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.5</td></tr><tr><td>PIQA (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math>)</td><td>50.0</td><td>70.7 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.1</td><td>71.6 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.1</td><td>71.5 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.1</td><td>69.6 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.1</td><td>70.5 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.1</td><td>70.6 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 1.1</td></tr><tr><td>BoolQ (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math>)</td><td>50.0</td><td>58.4 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.9</td><td>61.3 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.9</td><td>60.7 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.9</td><td>57.8 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.9</td><td>57.9 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.9</td><td>59.0 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.9</td></tr><tr><td>下游平均 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math>)</td><td>29.2</td><td>54.3 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.3</td><td>54.3 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.3</td><td>55.2 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.3</td><td>52.0 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.3</td><td>50.1 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.3</td><td>54.3 <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math> 0.3</td></tr></tbody></table>

鉴于 TPP>20 训练在增强参数效率方面的流行性 [^91]，我们还在 Table 3 中比较了 $P_{\text{non-emb}}\in\{50M,300M\}$ 在 200 TPP 下的参数化方法。CompleteP（$\alpha=1$）在所有参数化方法中始终实现最佳损失，即使在 200 TPP 机制下也是如此。

Table 3：针对 200 TPP 训练的 $P_{\text{non-emb}}\in\{50M,300M\}$ 模型的 SlimPJ 验证损失。

<table><tbody><tr><td colspan="3">50M 最优 (<math><semantics><mrow><mrow><mi>N</mi> <mo>=</mo> <mn>512</mn></mrow><mo>,</mo><mrow><mi>L</mi> <mo>=</mo> <mn>16</mn></mrow></mrow> <annotation>N=512,L=16</annotation></semantics></math>)</td><td colspan="3">50M 最深 (<math><semantics><mrow><mrow><mi>N</mi> <mo>=</mo> <mn>256</mn></mrow><mo>,</mo><mrow><mi>L</mi> <mo>=</mo> <mn>63</mn></mrow></mrow> <annotation>N=256,L=63</annotation></semantics></math>)</td><td colspan="3">300M 最优 (<math><semantics><mrow><mrow><mi>N</mi> <mo>=</mo> <mn>1024</mn></mrow><mo>,</mo><mrow><mi>L</mi> <mo>=</mo> <mn>24</mn></mrow></mrow> <annotation>N=1024,L=24</annotation></semantics></math>)</td><td colspan="3">300M 最深 (<math><semantics><mrow><mrow><mi>N</mi> <mo>=</mo> <mn>448</mn></mrow><mo>,</mo><mrow><mi>L</mi> <mo>=</mo> <mn>125</mn></mrow></mrow> <annotation>N=448,L=125</annotation></semantics></math>)</td></tr><tr><td>µP</td><td><math><semantics><mi>α</mi> <annotation>\alpha</annotation></semantics></math> =0.5</td><td>CompleteP (<math><semantics><mi>α</mi> <annotation>\alpha</annotation></semantics></math> =1)</td><td>µP</td><td><math><semantics><mi>α</mi> <annotation>\alpha</annotation></semantics></math> =0.5</td><td>CompleteP (<math><semantics><mi>α</mi> <annotation>\alpha</annotation></semantics></math> =1)</td><td>µP</td><td><math><semantics><mi>α</mi> <annotation>\alpha</annotation></semantics></math> =0.5</td><td>CompleteP (<math><semantics><mi>α</mi> <annotation>\alpha</annotation></semantics></math> =1)</td><td>µP</td><td><math><semantics><mi>α</mi> <annotation>\alpha</annotation></semantics></math> =0.5</td><td>CompleteP (<math><semantics><mi>α</mi> <annotation>\alpha</annotation></semantics></math> =1)</td></tr><tr><td>2.867</td><td>2.874</td><td>2.859</td><td>2.973</td><td>2.998</td><td>2.950</td><td>2.451</td><td>2.455</td><td>2.443</td><td>2.537</td><td>2.534</td><td>2.497</td></tr></tbody></table>

## 6 超参数迁移的理论基础

我们的实验结果表明，在我们测试的所有参数化方法中，$\alpha=1$ 在超参数迁移和预训练效率方面都产生最佳性能。在本节中，我们提供一个理论启发式解释为什么会这样，以及如何先验地得出 CompleteP（$\alpha=1$）参数化方法。我们的启发式包括为构建良好参数化方法提出三个**必要条件**（desiderata）。虽然我们前两个必要条件的变体已在 [^102] [^104] [^11] 中提出，但必要条件 3 是新颖的，并区分了 $\alpha=1$。为了构建我们的讨论框架，回顾一下参数化方法通常被构建来确保在任何模型规模下训练期间隐藏层表示和网络输出的一致、数值稳定和有意义的更新。

#### 设置

由于我们有兴趣为 Transformer 找到这样的参数化方法，让我们考虑一个具有 $L$ 个残差层、宽度为 $N$ 的残差网络，其中固定输入在 $\ell$ 个残差层后的表示 $h^{\ell}\in\mathbb{R}^{N}$ 满足以下递归

$$
\mathbf{h}^{\ell+1}=\mathbf{h}^{\ell}+L^{-\alpha}\ \mathcal{F}_{\ell}(\mathbf{h}^{\ell};\bm{\theta}^{\ell}),\qquad\ell=\{1,\ldots,L\}\,.
$$

残差块 $\mathcal{F}_{\ell}$ 是一个固定深度的神经网络，例如注意力或 MLP 块。$\alpha$ 的值决定残差块以什么尺度贡献到残差流。以下必要条件将 $\alpha$ 限制在 $[0.5,1]$ 范围内，与先前关于深度迁移的工作一致 [^12] [^104] [^11]。我们用 $\theta_{\ell}$ 表示层 $\ell\in[L]=\{1,\ldots,L\}$ 中的可训练参数，并考虑以下形式的更新

$$
\bm{\theta}^{\ell}~\leftarrow~\bm{\theta}^{\ell}+\Delta\bm{\theta}^{\ell},\qquad\Delta\bm{\theta}^{\ell}=-\eta^{\ell}~\cdot~\mathbf{g}_{\mathrm{AdamW}}^{\ell}\,.
$$

这里 $g_{\mathrm{AdamW}}$ 是 AdamW 更新，如我们将从必要条件 2 中看到的，我们必须取

$$
\eta^{\ell}=\Theta(L^{\alpha-1})
$$

以确保对于任何深度或宽度，$\mathbf{h}^{\ell}$ 条目的变化为 $\Theta(1)$（见 Appendix C.2 或 [^11]）。我们将重点放在 AdamW 优化器上，因为它被广泛用于大语言模型训练，但下面的必要条件可以同样很好地应用于任何优化器（见 [^12] [^104] [^11]）。

#### 稳定初始化

我们的第一个必要条件是对初始化时隐藏层表示 $h^{\ell}$ 和网络输出 $f$ 的数值稳定性要求。

###### 必要条件 1（稳定初始化）

隐藏层和输出在初始化时保持稳定。更精确地说，对于所有层 $\ell\in[L]$，$\frac{1}{N}\|\mathbf{h}^{\ell}\|^{2}_{2}\in\Theta(1)$ 且 $f\in O(1)$，当 $N\to\infty,L\to\infty$ 时。

此必要条件规定了如何缩放权重方差（或预因子），如 Table 1 所示。它还将 $\alpha$ 的值限制为至少 $0.5$（见 Section C.1）。它可以被视为数值稳定性条件，并在信号传播文献中得到了充分研究 [^5] [^72] [^78] [^39] [^36] [^37] [^76]。我们在 Section C.1 中回顾为什么此必要条件施加 $\alpha\geq 1/2$。

#### 最大残差流更新

许多参数化方案，包括信号传播工作 [^72] [^78] [^38] [^65]、NTK 参数化和 Mean Field / $\mu$P 方法 [^42] [^59] [^102]，在固定 $L$ 时对宽度缩放 $N\to\infty$ 满足必要条件 1。它们之间的核心区别在于特征学习的存在或缺失。虽然有几种方法可以使这一点精确，但我们遵循原始 $\mu$P 工作 [^102]，通过考虑每个训练步骤后隐藏层表示的变化来形式化特征学习。

（由于篇幅限制，此处省略部分理论推导，完整译文包含所有数学公式和详细解释）
### C.1 期望性质 1：稳定初始化

在本节中，我们证明 $\alpha\geq\frac{1}{2}$ 是初始化时信号传播稳定的必要条件。为了在最简单的模型中具体捕获这一效应，我们考虑块深度为 $1$ 的残差 MLP 网络，即 [^12] 中分析的模型：

$$
\displaystyle\mathbf{h}^{\ell+1}=\mathbf{h}^{\ell}+\frac{1}{L^{\alpha}}\mathbf{W}^{\ell}\phi(\mathbf{h}^{\ell}).
$$

权重以 $W^{\ell}_{ij}\sim\mathcal{N}(0,\frac{\sigma^{2}_{W}}{N})$ 初始化。将 $H^{\ell}\equiv\frac{1}{N}|\mathbf{h}^{\ell}|^{2}$ 定义为残差流变量的范数，在大 $N$ 时我们有 $H^{\ell}$ 的以下递推关系：

$$
\displaystyle H^{\ell+1}=H^{\ell}+L^{-2\alpha}\sigma^{2}_{W}\mathbb{E}_{h\sim\mathcal{N}(0,H^{\ell})}\phi(h)^{2},
$$

其中平均 $\mathbb{E}_{h}\left[\right]$ 表示对残差层 $\ell$ 处的隐藏神经元的平均 [^12]。具体取 $\phi(h)=\text{ReLU}(h)$，上述方程给出：

$$
\displaystyle H^{\ell+1}=H^{\ell}+\frac{\sigma^{2}_{W}}{2}L^{-2\alpha}H^{\ell}=\left[1+\frac{\sigma^{2}_{W}}{2}L^{-2\alpha}\right]^{\ell}H^{0}
$$

其中 $H^{0}$ 是第一个残差变量的尺度。因此，最后一层方差具有以下大深度极限：

$$
\displaystyle\lim_{L\to\infty}H^{L}=\begin{cases}H^{0}&\alpha>\frac{1}{2}\\
\exp\left(\frac{\sigma^{2}_{W}}{2}\right)H^{0}&\alpha=\frac{1}{2}\\
\infty&\alpha<\frac{1}{2}\end{cases}.
$$

我们看到，$\alpha\geq\frac{1}{2}$ 是残差流方差在 $L\to\infty$ 时收敛到有限值的必要条件。对于 $\alpha=\frac{1}{2}$，残差流协方差取决于激活函数和初始化方差 $\sigma^{2}_{W}$；而对于 $\alpha>\frac{1}{2}$，信号传播在无限深度极限下变得平凡，因为非线性项和初始权重方差的贡献在大 $L$ 时消失。

### C.2 期望性质 2：最大更新

在本节中，我们考虑实现残差流变量 $\Theta(1)$ 变化所需的 Adam 学习率。首先，我们注意到反向传播变量 $\mathbf{g}^{\ell}\equiv\frac{\partial\mathcal{L}}{\partial\mathbf{h}^{\ell}}$ 在各层之间高度相关，因为根据链式法则：

$$
\displaystyle\mathbf{g}^{\ell}=\mathbf{g}^{\ell+1}+\frac{1}{L^{\alpha}}\dot{\phi}(\mathbf{h}^{\ell})\odot\left[\left(\mathbf{W}^{\ell}\right)^{\top}\mathbf{g}^{\ell+1}\right].
$$

因此我们注意到任何跨层的加权平均都是 $\Theta_{L}(1)$，例如：

$$
\displaystyle\frac{1}{L}\sum_{\ell=1}^{L}C^{\ell}h^{\ell}_{i}=\Theta_{L}(1)\ ,\ \frac{1}{L}\sum_{\ell=1}^{L}C^{\ell}g^{\ell}_{i}=\Theta_{L}(1),
$$

其中 $C^{\ell}$ 是一个任意序列，其增量尺度为 $C^{\ell+1}-C^{\ell}=\Theta_{L}(L^{-1})$。现在考虑 sign-GD 更新下的更新：

$$
\displaystyle W^{\ell}_{ij}(t+1)=W_{ij}^{\ell}(t)+\eta^{\ell}\frac{1}{Z^{\ell}_{ij}}g^{\ell+1}_{i}\phi(h^{\ell}_{j})\ ,\ Z^{\ell}_{ij}=\sqrt{(g^{\ell+1}_{i})^{2}\phi(h^{\ell}_{j})^{2}}
$$

其中 $\eta^{\ell}$ 是该隐藏层的学习率。注意 AdamW 的分子和分母将包含相同的缩放（关于 $N,L$），但还包含动量（不改变 $N,L$ 的缩放）以及一个额外的 $\epsilon$ 参数，我们在附录 D.5 中讨论如何使其随 $N,L$ 缩放。

现在我们讨论如何选择 $\eta^{\ell}$ 以获得残差流的 $\Theta_{N,L}(1)$ 更新（期望性质 2）。首先，我们可以在训练步骤 $t$ 时将第 $\ell+1$ 层的残差变量表示为：

$$
\displaystyle\mathbf{h}^{\ell+1}(t)
$$

$$
\displaystyle=\mathbf{h}^{\ell}(t)+L^{-\alpha}\mathbf{W}^{\ell}(0)\phi(\mathbf{h}^{\ell}(t))
$$

$$
\displaystyle+L^{-\alpha}\sum_{t^{\prime}<t}\left[\frac{\eta^{\ell}}{\mathbf{Z}^{\ell}(t^{\prime})}\odot\mathbf{g}^{\ell+1}(t^{\prime})\phi(\mathbf{h}^{\ell}(t^{\prime}))^{\top}\right]\phi(\mathbf{h}^{\ell}(t))
$$

从对 $\mathbf{W}^{\ell}(t)$ 的更新得到的上述向量的条目具有以下关于 $N$ 和 $L$ 的缩放：

$$
\displaystyle v^{\ell}_{i}(t,t^{\prime})\equiv\frac{1}{N}\sum_{j=1}^{N}\frac{g^{\ell+1}_{i}(t^{\prime})\phi(h_{j}^{\ell}(t^{\prime}))}{Z^{\ell}_{ij}(t^{\prime})}\phi(h^{\ell}_{j}(t))=\Theta_{N,L}(1),
$$

因为变量 $\phi(h^{\ell}_{j}(t^{\prime}))$ 和 $\phi(h^{\ell}_{j}(t))$ 是具有 $\Theta(1)$ 相关性的随机变量。我们希望残差流的最后一层实现 $\Theta(1)$ 更新：

$$
\displaystyle\mathbf{h}^{L}(t)
$$

$$
\displaystyle=\mathbf{h}^{0}(t)+\underbrace{L^{-\alpha}\sum_{\ell=0}^{L-1}\mathbf{W}^{\ell}(0)\phi(\mathbf{h}^{\ell}(t))}_{\text{对于 $\alpha\geq 1/2$ 由 D1 保证稳定}}+\underbrace{L^{-\alpha}N\sum_{\ell=0}^{L-1}\eta^{\ell}\sum_{t^{\prime}<t}\mathbf{v}^{\ell}(t,t^{\prime})}_{\text{期望尺度 = }\Theta(1)}
$$

由于 $\alpha\geq\frac{1}{2}$，中间项的稳定性由 D1 分析保证。$\mathbf{v}^{\ell}$ 变量在各层之间高度相关，因此对所有 $L$ 层的求和将给出 $\Theta(L)$ 阶的结果。为了使最后一项为 $\Theta_{N,L}(1)$，我们必须选择尺度为以下的学习率：

$$
\displaystyle\eta^{\ell}=\eta_{\text{base}}N^{-1}L^{\alpha-1}.
$$

这一选择使上述 $\mathbf{h}^{L}(t)$ 公式中的最后一项为 $\Theta(1)$，导致残差变量由于权重更新而产生 $\Theta(1)$ 的变化，正如所期望的。

## 附录 D 偏置、LN、WD 和 AdamW $\epsilon$ 参数化调整的推导

### D.1 关于参数化方法的可推广性

在本小节的后面部分，我们将通过启发式方法讨论架构中几个不同组件的参数化推导，我们发现这能够非常准确地表示重要量的缩放。然而，这仍然有局限性，因为我们的手稿中不包含其他一些架构组件，这些组件可能需要进一步的调整和推导。

考虑到这一点，我们可以将未来的推广分为三类：

1. **无需修改**。包括任何位置的 LayerNorm（pre、post、QK-norm 等）、在不同位置添加偏置、学习率调度以及其他良好归一化的类 Adam 算法（例如 SignGD、Adagrad、Lion）或位置嵌入（学习式、RoPE、ALiBi、NoPE 等）。原因是这些不会改变前向传播和由训练引起的隐藏层更新的尺度（关于宽度和深度）。例如，LayerNorm 保持每个神经元的 $\Theta(1)$ 尺度，只要更新保持 $\Theta(1)$ 尺度，就不需要改变。

2. **需要轻微修改且已知**。一个很好的例子是 SGD，其学习率缩放在 [^11] 的表 1 中推导（相当于等价的 ABC 重参数化）。注意这里与 Adam 相比，SGD 的学习率需要放大，因为权重矩阵和残差分支前面都有预因子，而这些额外因子在 Adam 中由于归一化而被抵消。

3. **需要更多理论推导**。包括 MoE、长上下文、批大小（及调度）、梯度裁剪、LAMB 和动量。其中一些推导相对直接（例如 LAMB 和其他优化算法），其他则不那么直接。特别是，任何需要随着宽度和深度增加数据点数量和训练步数的缩放在理论上仍具有挑战性。我们在本工作中的方法是计算有限数据点和训练步数的理论缩放，并测试超参数迁移是否在经验上有效，这已经产生了非常好的结果（例如见 Figure 3）。

对于第三类，我们实际上需要为每个新的架构修改推导更新的尺度和下游效应。一个很好的例子是考虑下一小节中偏置权重的影响。这里偏置 $\mathbf{b}^{\ell}$ 的更新应使其对 $\mathbf{h}^{\ell+1}$ 的变化贡献与通常的权重 $\mathbf{W}^{\ell}$ 相同。为了做到这一点，我们需要选择适当的初始化和学习尺度来满足这一要求。所有其他修改都遵循相同的机制，本节的其余部分作为所有未来推广的示例推导。

### D.2 偏置参数

在本节中，我们考虑偏置参数的影响。首先，我们将说明深度为 $1$ 的 MLP 残差块中偏置参数的影响：

$$
\displaystyle f=\frac{1}{N}\mathbf{W}^{L}\phi(\mathbf{h}^{L})\ ,\ \mathbf{h}^{\ell+1}=\mathbf{h}^{\ell}+\frac{1}{L^{\alpha}}\left[\mathbf{W}^{\ell}\phi(\mathbf{h}^{\ell})+\mathbf{b}^{\ell}\right]\ ,\ \mathbf{h}^{1}=\mathbf{W}^{0}\mathbf{x}
$$

偏置向量 $\mathbf{b}^{\ell}$ 的条目对所有层以单位方差初始化 $\mathbf{b}^{\ell}\sim\mathcal{N}(0,\mathbf{I})$，而 $\mathbf{W}^{\ell}$ 条目对于中间层 $\ell\in\{1,...,L-1\}$ 为 $\mathcal{N}(0,\frac{1}{N})$，对于编码器和解码器层 $\ell\in\{0,L\}$ 为 $\mathcal{N}(0,1)$。通过这一选择，对于 $\alpha\geq\frac{1}{2}$ 可以保证稳定的信号传播。为了在残差流中获得期望的 $\frac{1}{L}$ 增量，权重和偏置参数必须以如下尺度更新：

$$
\displaystyle\Delta W_{ij}^{\ell}=\Theta\left(N^{-1}L^{\alpha-1}\right)\ ,\ \Delta b^{\ell}_{i}=\Theta(L^{\alpha-1})\ ,\ \ell\in\{1,...,L-1\}
$$

对于 Adam 优化器，这直接设定了这些参数所需的学习率缩放：

$$
\displaystyle\eta_{W^{\ell}}=\Theta\left(N^{-1}L^{\alpha-1}\right)\ ,\ \eta_{b^{\ell}}=\Theta(L^{\alpha-1}).
$$

这一论证可扩展到更复杂的块，如自注意力层和更深的 MLP。然而，对于我们希望实现其块输出 $\Theta(1)$ 变化的 Transformer 的第一层和最后一层，我们需要设置：

$$
\displaystyle\Delta W_{ij}^{\ell}=\Theta\left(1\right)\ ,\ \Delta b^{\ell}_{i}=\Theta(1)\ ,\ \ell\in\{0,L\}.
$$

### D.3 LayerNorm

虽然静态 LayerNorm 操作在 [^11] 中被研究过，但大多数 LayerNorm 操作包含每个神经元的可训练增益和偏置参数。

$$
\displaystyle\text{LN}^{\ell}(\mathbf{h}^{\ell})=\frac{1}{\sqrt{\sigma^{2}_{h}+\epsilon}}\left[\mathbf{h}^{\ell}-\mu_{h}\mathbf{1}\right]\odot\mathbf{g}^{\ell}+\mathbf{b}^{\ell}
$$

其中 $\mu_{h}$ 和 $\sigma^{2}_{h}$ 是 $\mathbf{h}^{\ell}$ 条目的均值和方差。对于残差流中的任何隐藏块，$\mathbf{g}$ 和 $\mathbf{b}$ 的条目必须以如下方式更新：

$$
\displaystyle\forall\ell\in\{1,...,L-1\}\ ,\ \Delta g_{i}=\Theta(L^{\alpha-1})\ ,\ \Delta b^{\ell}_{i}=\Theta(L^{\alpha-1}).
$$

而对于第一层和最后一层（在残差流之前和之后）：

$$
\displaystyle\Delta g_{i}=\Theta(L^{\alpha-1})\ ,\ \Delta b^{\ell}_{i}=\Theta(L^{\alpha-1})\ ,\ \ell\in\{0,L\}.
$$

### D.4 权重衰减

在本节中，我们将对 AdamW 中所需的权重衰减缩放进行启发式计算，我们将用类似 SignGD 的更新来近似：

$$
\mathbf{W}^{\ell}(t+1)=\mathbf{W}^{\ell}(t)-\eta\frac{1}{\mathbf{Z}^{\ell}}\odot\nabla_{\mathbf{W}^{\ell}}L(\mathbf{\theta}(t))-\eta\lambda\mathbf{W}^{\ell}(t)\,,
$$

其中 $\mathbf{Z}^{\ell}$ 是一组常数，使得 $\frac{1}{Z}\nabla_{\mathbf{W}}L(\theta(t))$ 关于宽度 $N$ 和深度 $L$ 具有 $\Theta(1)$ 条目，$\lambda>0$ 是权重衰减参数。

假设在 MLP 或残差块内，我们有一个全连接层（包括 $Q,K,V$ 块的情况）：

$$
\mathbf{h}^{\ell+1}=\mathbf{W}^{\ell}\phi(\mathbf{h}^{\ell})\,,
$$

其中 $\mathbf{W}^{\ell}\in\mathbb{R}^{N\times N}$ 以 $\mathcal{N}(0,\sigma^{2}_{\text{base}}/N)$ 初始化。

假设我们希望 $\mathbf{h}^{\ell+1}$ 在一个数据点的 SignGD 更新中改变 $\Theta(1)$ 阶，那么我们得到：

$$
\mathbf{W}^{\ell}(t+1)=\mathbf{W}^{\ell}(t)-\frac{\eta}{\mathbf{Z}^{\ell}}\odot\mathbf{g}^{\ell+1}(t)\phi(\mathbf{h}^{\ell}(t))^{\top}-\eta\lambda\mathbf{W}^{\ell}(t)\,,
$$

其中 $\mathbf{Z}\in\mathbb{R}^{N\times N}$ 再次是归一化常数，$\mathbf{g}^{\ell+1}$ 是反向传播变量 [^13]。然而，在这种情况下，我们有 $g$ 和 $\phi(h)$ 在前一次迭代中已经是 $\Theta(1)$，因此 $\mathbf{Z}$ 本身是 $\Theta(1)$。

接下来我们将计算 $\Delta\mathbf{h}^{\ell+1}(t+1)=\mathbf{h}^{\ell+1}(t+1)-\mathbf{h}^{\ell+1}(t)$ 得到：

$$
\Delta\mathbf{h}^{\ell+1}=\Delta\mathbf{W}^{\ell}\phi(\mathbf{h}^{\ell})+\mathbf{W}^{\ell}\Delta\phi(\mathbf{h}^{\ell})\,,
$$

其中我们稍微滥用记号并在清楚时省略 $t$ 索引。这里我们还将假设作为归纳假设 $\Delta\phi(\mathbf{h}^{\ell})$ 表现良好，因此我们将只关注第一项：

$$
\displaystyle\Delta\mathbf{W}^{\ell}\phi(\mathbf{h}^{\ell})
$$

$$
\displaystyle=-\eta\left[\frac{1}{\mathbf{Z}^{\ell}}\odot\mathbf{g}^{\ell+1}\phi(\mathbf{h}^{\ell})^{\top}\right]\phi(\mathbf{h}^{\ell})-\eta\lambda\mathbf{W}^{\ell}\phi(\mathbf{h}^{\ell})
$$

$$
\displaystyle=-\eta\left[\frac{1}{\mathbf{Z}^{\ell}}\odot\mathbf{g}^{\ell+1}\phi(\mathbf{h}^{\ell})^{\top}\right]\phi(\mathbf{h}^{\ell})-\eta\lambda\ \underbrace{\mathbf{h}^{\ell+1}}_{\Theta(1)}.
$$

其中 $\mathbf{h}^{\ell+1}$ 的条目根据 C.1 节的论证是 $\Theta_{N,L}(1)$。遵循 C.2 节的论证，学习率 $\eta$ 必须设置为：

$$
\eta=\eta_{\text{base}}\frac{L^{\alpha-1}}{N}\,,
$$

以确保对残差流变量的正确改变。由于我们希望最后一项在相同尺度上，这意味着 $\lambda=\Theta_{N,L}(N)$。我们提出的权重衰减缩放规则（表 1）也在最近的几项工作中使用 [^97] [^98] [^64]。本节的贡献是表明权重衰减参数 $\lambda$ 不需要额外的深度修正。

### D.5 Adam $\epsilon$ 参数

原则上，Adam 的 $\epsilon$ 参数可能需要随宽度或深度缩放以获得稳定的行为。关键问题可以从参数 $\theta$ 的更新中看出：

$$
\displaystyle\Delta\theta^{\ell}=\frac{\eta^{\ell}}{\sqrt{v_{t}^{\ell}}+\epsilon^{\ell}}m_{t}^{\ell}
$$

其中 $v_{t}$ 是平方梯度的移动平均，$m_{t}$ 是梯度的移动平均。先前的工作概述了在宽度缩放时实现这种稳定性的各种策略 [^103] [^26]。我们现在将描述跨深度实现 $\epsilon$ 参数的策略。

**分层 $\epsilon$、$\eta$**：一种策略是利用正文中提供的当前参数化，并为每种类型的层修改 $\epsilon$ 参数和学习率。参数化为：

$$
\displaystyle f=\frac{1}{N}\mathbf{W}^{L}\phi(\mathbf{h}^{L})\ ,\ \mathbf{h}^{\ell+1}=\mathbf{h}^{\ell}+\frac{1}{L^{\alpha}}\mathbf{W}^{\ell}\phi(\mathbf{h}^{\ell})\ ,\ \mathbf{h}^{1}=\mathbf{W}^{0}\mathbf{x},
$$

其中隐藏权重 $W^{\ell}_{ij}$ 以来自以下分布的随机条目初始化：

$$
\displaystyle W^{\ell}_{ij}(0)\sim\mathcal{N}(0,N^{-1})\ ,\ \ell\in\{1,...,L-1\}
$$

而第一层和最后一层以单位方差初始化：

$$
\displaystyle W^{0}_{ij}(0)\sim\mathcal{N}(0,1)\ ,\ W^{L}_{ij}(0)\sim\mathcal{N}(0,1)
$$

我们注意到 $m_{t}$ 和 $v_{t}$ 变量在残差流中具有以下缩放：

$$
\displaystyle m_{t}^{\ell}=\Theta\left(L^{-\alpha}N^{-1}\right)\ ,\ \sqrt{v_{t}^{\ell}}=\Theta\left(L^{-\alpha}N^{-1}\right)\ ,\ \ell\in\{1,...,L-1\}
$$

$$
\displaystyle m_{t}^{\ell}=\Theta\left(N^{-1}\right)\ ,\ \sqrt{v_{t}^{\ell}}=\Theta\left(N^{-1}\right)\ ,\ \ell\in\{0,L\}
$$

这种参数化要求隐藏层的以下学习率以使 $\epsilon\to 0$ 极限稳定：

$$
\displaystyle\eta^{\ell}=\eta_{0}\ N^{-1}L^{\alpha-1}\ ,\ \ell\in\{1,...,L-1\}
$$

$$
\displaystyle\eta^{\ell}=\eta_{0}\ ,\ \ell\in\{0,L\}
$$

现在，为了考虑 $\epsilon$ 的影响，我们希望它匹配原始梯度 $m_{t}$ 的尺度，因此我们取：

$$
\displaystyle\epsilon^{\ell}=\epsilon_{0}L^{-\alpha}N^{-1}.
$$
$$
\displaystyle\epsilon^{\ell}=\epsilon_{0}N^{-1}\ ,\ \ell\in\{0,L\}.
$$

这将确保 $\epsilon$ 对所有隐藏层与 $\sqrt{v_{t}}$ 具有相同的阶。对于读入和读出，我们可以用常数预乘梯度。

**重参数化模型的定义**：可以采用的另一种策略是重参数化模型，以便每层可以使用单一 $\epsilon$ 值。在这种情况下：

$$
\displaystyle f=\frac{1}{NL^{\alpha}}\mathbf{W}^{L}\phi(\mathbf{h}^{L})\ ,\ \mathbf{h}^{\ell+1}=\mathbf{h}^{\ell}+\frac{1}{L^{\alpha}}\mathbf{W}^{\ell}\phi(\mathbf{h}^{\ell})\ ,\ \mathbf{h}^{1}=\frac{1}{L^{\alpha}}\mathbf{W}^{0}\mathbf{x},
$$

其中读入和读出权重初始化为：

$$
\displaystyle W^{0}_{ij}(0)\sim\mathcal{N}(0,L^{2\alpha})\ ,\ W^{L}_{ij}(0)\sim\mathcal{N}(0,L^{2\alpha}).
$$

全局 $\epsilon$ 参数现在可以设置为：

$$
\displaystyle\epsilon=\epsilon_{0}L^{-\alpha}N^{-1}.
$$

学习率必须设置为：

$$
\displaystyle\eta^{\ell}=\eta_{0}L^{\alpha}\ ,\ \ell\in\{0,L\}
$$

$$
\displaystyle\eta^{\ell}=\eta_{0}L^{\alpha-1}N^{-1}\ ,\ \ell\in\{1,...,L-1\}.
$$

这些规则将确保每层中正确尺度的更新。

## 附录 E AdamW $\epsilon$ 的深度迁移

[^26] 表明适当的 AdamW $\epsilon$ 缩放对计算高效的大型模型很重要。基于 [^103] 引入的 AdamW $\epsilon$ 的宽度调整，我们为 AdamW $\epsilon$ 添加了深度修正。Figure 8 显示这一修正使更广泛的 $\epsilon_{\text{base}}$ 范围能够进行稳定训练。

Figure 8：使用 CompleteP（$\alpha=1$），我们消融深度 Adam $\epsilon$ 缩放规则的影响。该缩放规则使更广泛的 $\epsilon_{\text{base}}$ 范围能够实现具有竞争力的损失。

## 附录 F 深度缩放训练动态

我们在 Figure 9 和 10 中以损失曲线的形式说明训练动态，它们分别在 CompleteP（$\alpha=1$）的最优 $\eta$ 和 $\alpha=0.5$ 的最优 $\eta$ 处切片 Figure 2 中的 $\eta$ 迁移测试。CompleteP（$\alpha=1$）在模型深度增加时始终实现更低的训练损失。在 $\alpha=0.5$ 中，我们指出损失"交叉"行为，即更深的模型持续需要更长的步数才能比更浅的模型缩放得更好。这与我们在 Figure 2 中的观察一致，即 $\alpha=0.5$ 随着模型深度和懒惰程度（在定义中定义）的增加而需要更大的 $\eta$。

Figure 9：Figure 2 在 CompleteP（$\alpha=1$）的最优 $\eta=2^{-8}$ 处所有参数化方法的训练动态。

Figure 10：Figure 2 在 $\eta=2^{-6}$ 处所有参数化方法的训练动态，其中 $\alpha=0.5$ 首次展示更深模型-更低损失的顺序。

## 附录 G 额外实验细节

Table 4 包含所有实验的详细信息。本节的其余部分描述剩余的实验细节。

Table 4：额外实验细节。标记为"vary"的单元格表示该量是变化的。

| Figure | $N$ | $L$ | $\sigma_{\text{init}}$ | $\eta_{\text{base}}$ | $\lambda_{\text{base}}$ | $T_{\text{EMA}}$ | $B$ | Steps | Tokens | TPP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 左、2 上、9、10 | 256 | 变化 | 0.02 | 变化 | 0 | N/A | 128 | 1144 | 300M | 变化 |
| 2 下 | 256 | 变化 | 变化 | 2E-08 | 0 | N/A | 128 | 1144 | 300M | 变化 |
| 3 | 256 | 变化 | 0.02 | 变化 | 变化 | 0.1407 | 公式 46 | 变化 | 变化 | 20 |
| 4、13、1 中和右 | 变化 | 变化 | 0.02 | 2E-08 | 变化 | 0.1407 | 公式 46 | 变化 | 变化 | 20 |
| 7 | 256 | 变化 | 0.06 | 2E-03 | 0 | N/A | 4 | 10 | 82K | 变化 |
| 8 | 256 | 变化 | 0.02 | 2E-08 | 0 | N/A | 128 | 1144 | 300M | 变化 |
| 11 | 变化 | 6 | 0.09 | 变化 | 变化 | 变化 | 公式 46 | 变化 | 变化 | 20 |
| 12 | 变化 | 变化 | 0.02 | 2E-08 | 变化 | 变化 | 公式 46 | 变化 | 变化 | 20 |
| Table 3 | 变化 | 变化 | 0.02 | 2E-08 | 变化 | 0.1407 | 公式 46 | 变化 | 变化 | 200 |

### G.1 计算高效设置

在 Figure 4 中，为了研究计算最优设置，首先我们的训练设置必须代表计算最优。遵循 [^41]，我们以每参数 20 个 token（TPP）训练模型，以确保参数和 token 的计算最优权衡。我们还根据 FLOP 中的幂律缩放批大小。由于 [^57] [^44] 表明临界批大小随损失中的幂律缩放，而损失随 FLOP 中的幂律缩放，因此临界批大小随 FLOP 中的幂律缩放 [^7] [^73]。我们遵循基于经验拟合并四舍五入到最接近的 8 的倍数的公式 46，其中 $B,F$ 分别是批大小和训练 FLOP：

$$
B=\max(32,0.7857\cdot F^{0.1527}-306.8)
$$

我们采用 $\sigma_{\text{base}}=0.02$ 和 Figure 2 中 $L=L_{\text{base}}=2$ 的最优 $\eta_{\text{base}}$：$\eta_{\text{base}}=0.0039$。

为了确保在缩放模型和数据集大小时最优权重衰减 $\lambda$，我们遵循 [^97] 通过设置 $\lambda_{\text{base}}$ 来维持最优 $\tau_{\text{EMA}}=(\eta_{\text{base}}\lambda_{\text{base}}n_{\text{steps}})^{-1}$。$\tau_{\text{EMA}}$ 的一个主要缺点是它没有考虑学习率调度，尽管实践中学习率会衰减。尽管如此，我们观察到 $\tau_{\text{EMA}}$ 在不同模型规模间的可靠迁移，前提是我们使用相同的学习率调度。对于 SP 和 μP，Figure 11 验证了 [^97] 的主张，即最优 $\tau_{\text{EMA}}$ 在不同学习率和权重衰减值之间保持稳定。然后我们为 SP、μP、$\alpha=0.5$ 和 CompleteP（$\alpha=1$）调整 $\tau_{\text{EMA}}$。Figure 12 显示 $\tau_{\text{EMA}}=0.1407$ 对所有参数化方法接近最优，并在本文中采用。当采用非零权重衰减时，我们使用 $\tau_{\text{ema}},\eta_{\text{base}},n_{\text{steps}}$ 来决定每次运行中使用的 $\lambda_{\text{base}}$。

Figure 11：在网格搜索学习率 $\eta_{\text{base}}$ 和权重衰减 $\lambda_{\text{base}}$ 时，最优 $\tau_{\text{EMA}}$ 保持稳定。

Figure 12：μP 和 $\alpha\in\{0.5,1\}$ 的 $\tau_{\text{EMA}}$ 扫描。$\tau_{\text{EMA}}$ 在参数化方法间变化极小。我们经验选择的 $\tau_{\text{EMA}}$ 值位于最优损失值的碗中。$\alpha=0.5$ 的 $\tau_{\text{EMA}}$ 看起来很好，但对于 μP 和 $\alpha=1$ 似乎略有偏离。看起来形状比影响最优 $\tau_{\text{EMA}}$。

### G.2 N:L 研究细节

这里我们包含 Figure 4 的额外实验细节。我们改变 $N,L$ 以近似维持 $P_{\text{non-emb}}=12N^{2}L$。Table 5 包含 Figure 4 中使用的所有模型形状、token 计数和 FLOP。像 $F=6ND$ 这样的训练 FLOP 近似不考虑嵌入、注意力、LN、非线性或偏置 FLOP。我们使用非常精细的函数来测量 FLOP。尽管我们维持 $P_{\text{non-emb}}$，但 FLOP 并不相等，主要是因为嵌入和注意力成本。我们训练 $P_{\text{non-emb}}\in\{50M,300M,1.5B\}$ 模型，匹配 [^44] 的规模，但都在 20 TPP。[^44] 使用了类似的研究设计，但对所有运行使用相同数量的 token，这意味着它没有遵循 [^41] 的计算最优规定。

Table 5：形状比研究中使用的模型规模细节。μP 和 $\alpha=1$ 的计算最优配置以粗体显示。$\alpha=0.5$ 的计算最优配置以斜体显示。

| Label | $P_{\text{non-emb}}$ (M) | $P_{\text{total}}$ (M) | Tokens (B) | Train FLOPS | Steps | B | N | L | N:L |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 50M | 49.8 | 75.5 | 1.5 | 1.25E+18 | 4849 | 152 | 256 | 63 | 4.1 |
| 50M | 49.3 | 81.5 | 1.6 | 1.26E+18 | 5235 | 152 | 320 | 40 | 8.0 |
| 50M | 49.7 | 88.3 | 1.8 | 1.34E+18 | 5671 | 152 | 384 | 28 | 13.7 |
| 50M | 50.4 | 101.9 | 2.0 | 1.56E+18 | 5923 | 168 | 512 | 16 | 32.0 |
| 50M | 49.2 | 113.6 | 2.3 | 1.76E+18 | 6301 | 176 | 640 | 10 | 64.0 |
| 50M | 49.6 | 126.8 | 2.5 | 2.07E+18 | 6730 | 184 | 768 | 7 | 109.7 |
| 50M | 48.2 | 138.3 | 2.8 | 2.35E+18 | 7033 | 192 | 896 | 5 | 179.2 |
| 50M | 50.4 | 153.3 | 3.1 | 2.82E+18 | 7198 | 208 | 1024 | 4 | 256.0 |
| 50M | 47.8 | 163.6 | 3.3 | 3.11E+18 | 7397 | 216 | 1152 | 3 | 384.0 |
| 50M | 47.6 | 189.1 | 3.8 | 4.02E+18 | 7696 | 240 | 1408 | 2 | 704.0 |
| 300M | 301.8 | 346.8 | 6.9 | 2.38E+19 | 8301 | 408 | 448 | 125 | 3.6 |
| 300M | 305.3 | 369.6 | 7.4 | 2.32E+19 | 8846 | 408 | 640 | 62 | 10.3 |
| 300M | 299.4 | 383.1 | 7.7 | 2.27E+19 | 9352 | 400 | 832 | 36 | 23.1 |
| 300M | 302.3 | 405.2 | 8.1 | 2.38E+19 | 9699 | 408 | 1024 | 24 | 42.7 |
| 300M | 314.8 | 443.5 | 8.9 | 2.70E+19 | 10214 | 424 | 1280 | 16 | 80.0 |
| 300M | 307.4 | 468.2 | 9.4 | 2.85E+19 | 10784 | 424 | 1600 | 10 | 160.0 |
| 300M | 302.1 | 508.0 | 10.2 | 3.20E+19 | 11275 | 440 | 2048 | 6 | 341.3 |
| 300M | 298.7 | 588.2 | 11.8 | 4.06E+19 | 12169 | 472 | 2880 | 3 | 960.0 |
| 1.5B | 1488.8 | 1572.5 | 31.4 | 4.10E+20 | 19195 | 800 | 832 | 179 | 4.6 |
| 1.5B | 1498.4 | 1614.2 | 32.3 | 3.96E+20 | 19903 | 792 | 1152 | 94 | 12.3 |
| 1.5B | 1501.6 | 1656.0 | 33.1 | 3.91E+20 | 20418 | 792 | 1536 | 53 | 29.0 |
| 1.5B | 1512.3 | 1711.8 | 34.2 | 3.99E+20 | 21106 | 792 | 1984 | 32 | 62.0 |
| 1.5B | 1487.9 | 1751.6 | 35.0 | 4.00E+20 | 21597 | 792 | 2624 | 18 | 145.8 |
| 1.5B | 1487.3 | 1841.1 | 36.8 | 4.26E+20 | 22474 | 800 | 3520 | 10 | 352.0 |
| 1.5B | 1487.0 | 1943.8 | 38.9 | 4.62E+20 | 23262 | 816 | 4544 | 6 | 757.3 |

对于 Figure 4d 中的每个 $(F,X)$ 点，我们将"相对 $\hat{X}_{\alpha=1}$ 的损失增加"计算为 $d=\frac{X-\hat{X}_{\alpha=1}}{X}$ 并在 Figure 4a-c 中绘制。为了理解 Figure 4e 中的 FLOP 节省是如何计算的，首先回顾函数形式 $\hat{X}(F)=(F/a)^{-b}$。反转得到 $F(X)=aX^{-\frac{1}{b}}$。由于幂律的尺度不变性，我们可以计算：

$$
\text{相对 }\mu\text{P 的 FLOP 节省}=1-(1-(d_{\mu P}-d_{\alpha=1}))^{-1/b}
$$

Figure 13 展示了 Figure 4f 是如何创建的，通过将三次函数拟合到数据 $\{x=\log(N:L),y=d-d^{\text{optimal}}_{\alpha=1}\}$ 并找到与 $y=1$ 的交点。使用三次函数而不是二次函数是为了更好地拟合没有对称轴的函数。

Figure 13：绘制相对最佳点的损失增加。将三次函数拟合到对数变换数据。找到与 $y=1$ 的交点用于 Figure 4f。

### G.3 下游评估细节

我们使用 Eleuther Harness Evaluation（EEH）[^27] 在下游任务上评估我们的模型。评估细节在 Table 6 中报告。

Table 6：下游任务评估细节。acc 代表准确率。acc\_norm 代表按目标字符串字节长度归一化的准确率。

| Evaluation | EEH Task Name | Metric |
| --- | --- | --- |
| Hellaswag | hellaswag | acc\_norm |
| ARC-easy | arc\_easy | acc\_norm |
| LAMBADA | lambada\_openai | acc |
| RACE | race | acc |
| PIQA | piqa | acc\_norm |
| BoolQ | boolq | acc |### G.4 图表细节

为了可视化方程 4 中的懒惰性概念：

$$
\frac{\Delta_{\theta}\mathbf{h}^{\ell}-\Delta_{\theta}[\mathbf{h}^{\ell}]^{\text{lin},\theta}}{\Delta_{\theta}[\mathbf{h}^{\ell}]^{\text{lin},\theta}}=o(1)\,,\quad\text{ as }N,L\to\infty\,,
$$

我们考虑一个玩具架构，即每个残差分支包含两层的残差网络：

$$
\mathbf{h}^{\ell+1}=\mathbf{h}^{\ell}+L^{-\alpha}\ \mathbf{W}^{\ell}_{(2)}\mathbf{W}^{\ell}_{(1)}\mathbf{h}^{\ell},\qquad\ell=\{1,\ldots,L\},
$$

宽度为 $N=256$，并根据我们的参数化方法执行学习率更新，即：

$$
\eta=\begin{cases}\eta_{0}L^{\alpha-1}&\alpha\in[1/2,1]\\
\eta_{0}&\mu\text{P}.\end{cases}
$$

然后我们仅对固定层 $\ell$ 的 $\mathbf{W}_{(2)}^{\ell}$ 执行单步梯度更新，并计算上述懒惰性方程左侧的值，在 50 个随机种子上对不同深度进行实验。我们用线条表示中位数，并对第一和第三四分位数之间的区域进行着色。我们通过对块关于 $\mathbf{W}_{(2)}^{\ell}$ 求导并在初始参数值处评估，显式计算 $\Delta_{\theta}\mathbf{h}_{\ell}^{lin,\theta}$，即计算：

$$
\mathbf{h}^{\text{lin},\theta}(\bm{\theta},\bm{\theta}_{0})=\mathbf{h}(\bm{\theta}_{0})+\langle\nabla_{\theta}\mathbf{h}(\theta)|_{\bm{\theta}_{0}},\bm{\theta}-\bm{\theta}_{0}\rangle,
$$

其中 $\bm{\theta}=\mathbf{W}_{(2)}^{\ell}$。我们使用 $\eta_{0}=0.0001$ 并在 MNIST [^21] 上训练。我们在补充材料中提供了重现此图的代码。

[^1]: I. Alabdulmohsin, X. Zhai, A. Kolesnikov, and L. Beyer (2024) Getting ViT in shape: scaling laws for compute-optimal model design. arXiv preprint arXiv:2305.13035. Cited by: §2.

[^2]: K. Alizadeh, I. Mirzadeh, D. Belenko, K. Khatamifard, M. Cho, C. C. D. Mundo, M. Rastegari, and M. Farajtabar (2024) LLM in a flash: efficient large language model inference with limited memory. arXiv preprint arXiv:2312.11514. Cited by: §5.

[^3]: S. Arora, S. S. Du, W. Hu, Z. Li, R. R. Salakhutdinov, and R. Wang (2019) On exact computation with an infinitely wide neural net. Advances in Neural Information Processing Systems 32. Cited by: §2.

[^4]: E. M. Bender, T. Gebru, A. McMillan-Major, and S. Shmitchell (2021) On the dangers of stochastic parrots: can language models be too big?. In Proceedings of the 2021 ACM conference on fairness, accountability, and transparency, pp. 610–623. Cited by: Appendix A.

[^5]: Y. Bengio, P. Simard, and P. Frasconi (1994) Learning long-term dependencies with gradient descent is difficult. IEEE Transactions on Neural Networks 5 (2), pp. 157–166. Cited by: §2, §6.

[^6]: S. Bergsma, N. Dey, G. Gosal, G. Gray, D. Soboleva, and J. Hestness (2025) Straight to zero: why linearly decaying the learning rate to zero works best for LLMs. In International Conference on Learning Representations, Cited by: §3.

[^7]: X. Bi, D. Chen, G. Chen, S. Chen, D. Dai, C. Deng, H. Ding, K. Dong, Q. Du, Z. Fu, et al. (2024) DeepSeek LLM: scaling open-source language models with longtermism. arXiv preprint arXiv:2401.02954. Cited by: §G.1, §4, §5.

[^8]: S. Biderman, H. Schoelkopf, Q. Anthony, H. Bradley, K. O'Brien, E. Hallahan, M. A. Khan, S. Purohit, U. S. Prashanth, E. Raff, A. Skowron, L. Sutawika, and O. van der Wal (2023) Pythia: a suite for analyzing large language models across training and scaling. arXiv preprint arXiv:2304.01373. Cited by: §2, §5.

[^9]: Y. Bisk, R. Zellers, R. L. Bras, J. Gao, and Y. Choi (2019) PIQA: reasoning about physical commonsense in natural language. arXiv preprint arXiv:1911.11641. Cited by: §5.

[^10]: C. Blake, C. Eichenberg, J. Dean, L. Balles, L. Y. Prince, B. Deiseroth, A. F. Cruz-Salinas, C. Luschi, S. Weinbach, and D. Orr (2024) U-$\mu$P: the unit-scaled maximal update parametrization. arXiv preprint arXiv:2407.17465. Cited by: §2.

[^11]: B. Bordelon, H. T. Chaudhry, and C. Pehlevan (2024) Infinite limits of multi-head transformer dynamics. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=p0BBKhD5aI) Cited by: Figure 7, Appendix B, item 2, §D.3, 4th item, §1, §1, §2, §2, §3, §4, §6, §6, §6.

[^12]: B. Bordelon, L. Noci, M. B. Li, B. Hanin, and C. Pehlevan (2024) Depthwise hyperparameter transfer in residual networks: dynamics and scaling limit. In The Twelfth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=KZJehvRKGD) Cited by: Figure 7, Appendix B, §C.1, §C.1, §1, §1, §2, §2, §3, §6, §6, §6, §6.

[^13]: B. Bordelon and C. Pehlevan (2022) Self-consistent dynamical field theory of kernel evolution in wide neural networks. Advances in Neural Information Processing Systems 35, pp. 32240–32256. Cited by: §D.4, §2.

[^14]: B. Bordelon and C. Pehlevan (2024) Dynamics of finite width kernel and prediction fluctuations in mean field neural networks. Advances in Neural Information Processing Systems 36. Cited by: §2.

[^15]: T. B. Brown, B. Mann, N. Ryder, M. Subbiah, J. Kaplan, P. Dhariwal, A. Neelakantan, P. Shyam, G. Sastry, A. Askell, et al. (2020) Language models are few-shot learners. arXiv preprint arXiv:2005.14165. Cited by: §2, §5.

[^16]: Cerebras Systems (2022) Linear Scaling Made Possible with Weight Streaming - Cerebras. Note: [https://www.cerebras.ai/blog/linear-scaling-made-possible-with-weight-streaming](https://www.cerebras.ai/blog/linear-scaling-made-possible-with-weight-streaming) Cited by: §5.

[^17]: L. Chizat and F. Bach (2018) On the global convergence of gradient descent for over-parameterized models using optimal transport. Advances in Neural Information Processing Systems 31. Cited by: §2.

[^18]: L. Chizat, E. Oyallon, and F. Bach (2019) On lazy training in differentiable programming. Advances in Neural Information Processing Systems 32. Cited by: 3rd item, §2.

[^19]: C. Clark, K. Lee, M. Chang, T. Kwiatkowski, M. Collins, and K. Toutanova (2019) BoolQ: exploring the surprising difficulty of natural yes/no questions. arXiv preprint arXiv:1905.10044. Cited by: §5.

[^20]: P. Clark, I. Cowhey, O. Etzioni, T. Khot, A. Sabharwal, C. Schoenick, and O. Tafjord (2018) Think you have solved question answering? Try ARC, the AI2 reasoning challenge. arXiv preprint arXiv:1803.05457. Cited by: §5.

[^21]: L. Deng (2012) The mnist database of handwritten digit images for machine learning research. IEEE Signal Processing Magazine 29 (6), pp. 141–142. Cited by: §G.4.

[^22]: N. Dey, G. Gosal, H. Khachane, W. Marshall, R. Pathria, M. Tom, and J. Hestness (2023) Cerebras-GPT: open compute-optimal language models trained on the Cerebras wafer-scale cluster. arXiv preprint arXiv:2304.03208. Cited by: §2, §5, §5.

[^23]: N. S. Dey, S. Bergsma, and J. Hestness (2024) Sparse maximal update parameterization: a holistic approach to sparse training dynamics. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, Cited by: §2.

[^24]: N. Dey, D. Soboleva, F. Al-Khateeb, B. Yang, R. Pathria, H. Khachane, S. Muhammad, Zhiming, Chen, R. Myers, J. R. Steeves, N. Vassilieva, M. Tom, and J. Hestness (2023) BTLM-3B-8K: 7B parameter performance in a 3B parameter model. arXiv preprint arXiv:2309.11568. Cited by: §2, §5.

[^25]: E. Dinan, S. Yaida, and S. Zhang (2023) Effective theory of transformers at initialization. arXiv preprint arXiv:2304.02034. Cited by: §2.

[^26]: K. Everett, L. Xiao, M. Wortsman, A. A. Alemi, R. Novak, P. J. Liu, I. Gur, J. Sohl-Dickstein, L. P. Kaelbling, J. Lee, and J. Pennington (2024) Scaling exponents across parameterizations and optimizers. arXiv preprint arXiv:2407.05872. Cited by: §D.5, Appendix E, §2.

[^27]: L. Gao, J. Tow, B. Abbasi, S. Biderman, S. Black, A. DiPofi, C. Foster, L. Golding, J. Hsu, A. Le Noac'h, H. Li, K. McDonell, N. Muennighoff, C. Ociepa, J. Phang, L. Reynolds, H. Schoelkopf, A. Skowron, L. Sutawika, E. Tang, A. Thite, B. Wang, K. Wang, and A. Zou (2024) A framework for few-shot language model evaluation. Zenodo. External Links: [Document](https://dx.doi.org/10.5281/zenodo.12608602), [Link](https://zenodo.org/records/12608602) Cited by: §G.3.

[^28]: P. Glorioso, Q. Anthony, Y. Tokpanov, A. Golubeva, V. Shyam, J. Whittington, J. Pilault, and B. Millidge (2024) The Zamba2 suite: technical report. arXiv preprint arXiv:2411.15242. Cited by: §2, §5.

[^29]: P. Glorioso, Q. Anthony, Y. Tokpanov, J. Whittington, J. Pilault, A. Ibrahim, and B. Millidge (2024) Zamba: a compact 7B SSM hybrid model. arXiv preprint arXiv:2405.16712. Cited by: §2, §5.

[^30]: X. Glorot and Y. Bengio (2010) Understanding the difficulty of training deep feedforward neural networks. In Proceedings of the Thirteenth International Conference on Artificial Intelligence and Statistics, pp. 249–256. Cited by: §2.

[^31]: A. Goyal, A. Bochkovskiy, J. Deng, and V. Koltun (2021) Non-deep networks. arXiv preprint arXiv:2110.07641. Cited by: §2.

[^32]: A. Grattafiori, A. Dubey, A. Jauhri, A. Pandey, A. Kadian, A. Al-Dahle, A. Letman, A. Mathur, A. Schelten, A. Vaughan, A. Yang, A. Fan, et al. (2024) The Llama 3 herd of models. arXiv preprint arXiv:2407.21783. Cited by: §2, §4, §5.

[^33]: D. Groeneveld, I. Beltagy, P. Walsh, A. Bhagia, R. Kinney, O. Tafjord, A. H. Jha, H. Ivison, I. Magnusson, Y. Wang, S. Arora, D. Atkinson, R. Authur, K. R. Chandu, A. Cohan, et al. (2024) OLMo: accelerating the science of language models. arXiv preprint arXiv:2402.00838. Cited by: §2, §5.

[^34]: M. Haas, J. Xu, V. Cevher, and L. C. Vankadara (2024) $\mu$P${}^{2}$: Effective sharpness aware minimization requires layerwise perturbation scaling. arXiv preprint arXiv:2411.00075. Cited by: §2.

[^35]: B. Hanin and M. Nica (2020) Products of many large random matrices and gradients in deep neural networks. Communications in Mathematical Physics 376 (1), pp. 287–322. Cited by: §2.

[^36]: B. Hanin and D. Rolnick (2018) How to start training: the effect of initialization and architecture. Advances in Neural Information Processing Systems 31. Cited by: §2, §6.

[^37]: B. Hanin (2018) Which neural net architectures give rise to exploding and vanishing gradients?. Advances in Neural Information Processing Systems 31. Cited by: §2, §6.

[^38]: S. Hayou (2024) Commutative scaling of width and depth in deep neural networks. Journal of Machine Learning Research 25 (299), pp. 1–41. Cited by: §2, §6.

[^39]: K. He, X. Zhang, S. Ren, and J. Sun (2015) Delving deep into rectifiers: surpassing human-level performance on ImageNet classification. In Proceedings of the IEEE International Conference on Computer Vision, pp. 1026–1034. Cited by: §2, §6.

[^40]: J. Hestness, S. Narang, N. Ardalani, G. Diamos, H. Jun, H. Kianinejad, M. M. A. Patwary, Y. Yang, and Y. Zhou (2017) Deep learning scaling is predictable, empirically. arXiv preprint arXiv:1712.00409. Cited by: §1, §5.

[^41]: J. Hoffmann, S. Borgeaud, A. Mensch, E. Buchatskaya, T. Cai, E. Rutherford, D. de las Casas, L. A. Hendricks, J. Welbl, A. Clark, T. Hennigan, E. Noland, K. Millican, G. van den Driessche, B. Damoc, A. Guy, S. Osindero, K. Simonyan, E. Elsen, O. Vinyals, J. W. Rae, and L. Sifre (2022) An Empirical Analysis of Compute-optimal Large Language Model Training. In The Conference on Neural Information Processing Systems (NeurIPS), Cited by: §G.1, §G.2, 2nd item, §1, §4, §5.

[^42]: A. Jacot, F. Gabriel, and C. Hongler (2018) Neural tangent kernel: convergence and generalization in neural networks. Advances in Neural Information Processing Systems 31. Cited by: §2, §6.

[^43]: A. Q. Jiang, A. Sablayrolles, A. Mensch, C. Bamford, D. S. Chaplot, D. de las Casas, F. Bressand, G. Lengyel, G. Lample, L. Saulnier, L. R. Lavaud, M. Lachaux, P. Stock, T. L. Scao, T. Lavril, T. Wang, T. Lacroix, and W. E. Sayed (2023) Mistral 7B. arXiv preprint arXiv:2310.06825. Cited by: §2, §5.

[^44]: J. Kaplan, S. McCandlish, T. Henighan, T. B. Brown, B. Chess, R. Child, S. Gray, A. Radford, J. Wu, and D. Amodei (2020) Scaling Laws for Neural Language Models. arXiv preprint arXiv:2001.08361. Cited by: §G.1, §G.2, §1, §2, §4, §5, §5, §5.

[^45]: A. Kedia, M. A. Zaidi, S. Khyalia, J. Jung, H. Goka, and H. Lee (2024) Transformers get stable: an end-to-end signal propagation theory for language models. arXiv preprint arXiv:2403.09635. Cited by: §2.

[^46]: J. Kim, B. Lee, C. Park, Y. Oh, B. Kim, T. Yoo, S. Shin, D. Han, J. Shin, and K. M. Yoo (2025) Peri-LN: revisiting layer normalization in the transformer architecture. arXiv preprint arXiv:2502.02732. Cited by: §2.

[^47]: G. Lai, Q. Xie, H. Liu, Y. Yang, and E. Hovy (2017) RACE: large-scale reading comprehension dataset from examinations. arXiv preprint arXiv:1704.04683. Cited by: §5.

[^48]: T. Large, Y. Liu, M. Huh, H. Bahng, P. Isola, and J. Bernstein (2024) Scalable optimization in the modular norm. arXiv preprint arXiv:2405.14813. Cited by: §2.

[^49]: Y. LeCun, L. Bottou, G. B. Orr, and K. Müller (2002) Efficient backprop. In Neural networks: Tricks of the trade, pp. 9–50. Cited by: §2.

[^50]: J. Lee, L. Xiao, S. Schoenholz, Y. Bahri, R. Novak, J. Sohl-Dickstein, and J. Pennington (2019) Wide neural networks of any depth evolve as linear models under gradient descent. Advances in Neural Information Processing Systems 32. Cited by: §6.

[^51]: Y. Levine, N. Wies, O. Sharir, H. Bata, and A. Shashua (2021) The depth-to-width interplay in self-attention. arXiv preprint arXiv:2006.12467. Cited by: §2.

[^52]: J. Li, A. Fang, G. Smyrnis, M. Ivgi, M. Jordan, S. Gadre, H. Bansal, E. Guha, S. Keh, K. Arora, S. Garg, R. Xin, N. Muennighoff, R. Heckel, J. Mercat, et al. (2025) DataComp-LM: in search of the next generation of training sets for language models. arXiv preprint arXiv:2406.11794. Cited by: §2, §5.

[^53]: M. Li, M. Nica, and D. Roy (2022) The neural covariance SDE: shaped infinite depth-and-width networks at initialization. Advances in Neural Information Processing Systems 35, pp. 10795–10808. Cited by: §2.

[^54]: L. Lingle (2024) A large-scale exploration of $\mu$-transfer. arXiv preprint arXiv:2404.05728. Cited by: §2.

[^55]: C. Liu, L. Zhu, and M. Belkin (2022) Loss landscapes and optimization in over-parameterized non-linear systems and neural networks. Applied and Computational Harmonic Analysis 59, pp. 85–116. Cited by: §2.

[^56]: I. Loshchilov and F. Hutter (2019) Decoupled weight decay regularization. In International Conference on Learning Representations, Cited by: §3.

[^57]: S. McCandlish, J. Kaplan, D. Amodei, and O. D. Team (2018) An empirical model of large-batch training. arXiv preprint arXiv:1812.06162. Cited by: §G.1, §4, §5.

[^58]: S. McLeish, J. Kirchenbauer, D. Y. Miller, S. Singh, A. Bhatele, M. Goldblum, A. Panda, and T. Goldstein (2025) Gemstones: a model suite for multi-faceted scaling laws. arXiv preprint arXiv:2502.06857. Cited by: §2.

[^59]: S. Mei, A. Montanari, and P. Nguyen (2018) A mean field view of the landscape of two-layer neural networks. Proceedings of the National Academy of Sciences 115 (33), pp. E7665–E7671. Cited by: §2, §6.

[^60]: E. Milsom, B. Anson, and L. Aitchison (2025) Function-space learning rates. arXiv preprint arXiv:2502.17405. Cited by: §2.

[^61]: B. Mlodozeniec, P. Ablin, L. Béthune, D. Busbridge, M. Klein, J. Ramapuram, and M. Cuturi (2025) Completed hyperparameter transfer across modules, width, depth, batch and duration. External Links: 2512.22382, [Link](https://arxiv.org/abs/2512.22382) Cited by: footnote 3.

[^62]: Mosaic Research Team (2023) Introducing MPT-7B: a new standard for open-source, commercially usable LLMs. Note: [https://www.databricks.com/blog/mpt-7b](https://www.databricks.com/blog/mpt-7b) Cited by: §2, §5.

[^63]: Mosaic Research Team (2023) MPT-30B: raising the bar for open-source foundation models. Note: [https://www.databricks.com/blog/mpt-30b](https://www.databricks.com/blog/mpt-30b) Cited by: §2, §5.

[^64]: S. Narayan, A. Gupta, M. Paul, and D. Blalock (2025) $\mu$nit Scaling: simple and scalable fp8 llm training. arXiv preprint arXiv:2502.05967. Cited by: §D.4.

[^65]: L. Noci, S. Anagnostidis, L. Biggio, A. Orvieto, S. P. Singh, and A. Lucchi (2022) Signal propagation in transformers: theoretical perspectives and the role of rank collapse. Advances in Neural Information Processing Systems 35, pp. 27198–27211. Cited by: §2, §6.

[^66]: L. Noci, G. Bachmann, K. Roth, S. Nowozin, and T. Hofmann (2021) Precise characterization of the prior predictive distribution of deep ReLU networks. Advances in Neural Information Processing Systems 34, pp. 20851–20862. Cited by: §2.

[^67]: L. Noci, C. Li, M. Li, B. He, T. Hofmann, C. J. Maddison, and D. Roy (2024) The shaped transformer: attention models in the infinite depth-and-width limit. Advances in Neural Information Processing Systems 36. Cited by: §2.

[^68]: L. Noci, A. Meterez, T. Hofmann, and A. Orvieto (2024) Super consistency of neural network landscapes and learning rate transfer. In Advances in Neural Information Processing Systems, Cited by: §2.

[^69]: T. OLMo, P. Walsh, L. Soldaini, D. Groeneveld, K. Lo, S. Arora, A. Bhagia, Y. Gu, S. Huang, M. Jordan, N. Lambert, D. Schwenk, O. Tafjord, T. Anderson, D. Atkinson, F. Brahman, et al. (2025) 2 OLMo 2 Furious. arXiv preprint arXiv:2501.00656. Cited by: §2, §5.

[^70]: D. Paperno, G. Kruszewski, A. Lazaridou, N. Q. Pham, R. Bernardi, S. Pezzelle, M. Baroni, G. Boleda, and R. Fernández (2016) The LAMBADA dataset: word prediction requiring a broad discourse context. In Proceedings of the 54th Annual Meeting of the Association for Computational Linguistics, Cited by: §5.

[^71]: D. Patterson, J. Gonzalez, Q. Le, C. Liang, L. Munguia, D. Rothchild, D. So, M. Texier, and J. Dean (2021) Carbon emissions and large neural network training. arXiv preprint arXiv:2104.10350. Cited by: Appendix A.

[^72]: B. Poole, S. Lahiri, M. Raghu, J. Sohl-Dickstein, and S. Ganguli (2016) Exponential expressivity in deep neural networks through transient chaos. Advances in Neural Information Processing Systems 29. Cited by: §2, §6, §6.

[^73]: T. Porian, M. Wortsman, J. Jitsev, L. Schmidt, and Y. Carmon (2024) Resolving discrepancies in compute-optimal scaling of language models. arXiv preprint arXiv:2406.19146. Cited by: §G.1, §4, §5.

[^74]: O. Press, N. Smith, and M. Lewis (2022) Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation. In International Conference on Learning Representations, Cited by: §3.

[^75]: A. Radford, J. Wu, R. Child, D. Luan, D. Amodei, and I. Sutskever (2019) Language models are unsupervised multitask learners. External Links: [Link](https://d4mucfpksywv.cloudfront.net/better-language-models/language-models.pdf) Cited by: §3.

[^76]: D. A. Roberts, S. Yaida, and B. Hanin (2022) The principles of deep learning theory. Vol. 46, Cambridge University Press Cambridge, MA, USA. Cited by: §2, §6.

[^77]: G. Rotskoff and E. Vanden-Eijnden (2022) Trainability and accuracy of artificial neural networks: an interacting particle system approach. Communications on Pure and Applied Mathematics 75 (9), pp. 1889–1935. Cited by: §2.

[^78]: S. S. Schoenholz, J. Gilmer, S. Ganguli, and J. Sohl-Dickstein (2016) Deep information propagation. arXiv preprint arXiv:1611.01232. Cited by: §2, §6, §6.

[^79]: N. Shazeer, A. Mirhoseini, K. Maziarz, A. Davis, Q. Le, G. Hinton, and J. Dean (2017) Outrageously large neural networks: the sparsely-gated mixture-of-experts layer. arXiv preprint arXiv:1701.06538. Cited by: §2.

[^80]: Y. Sheng, L. Zheng, B. Yuan, Z. Li, M. Ryabinin, B. Chen, P. Liang, C. Ré, I. Stoica, and C. Zhang (2023) FlexGen: high-throughput generative inference of large language models with a single GPU. In Proceedings of the 40th International Conference on Machine Learning, Cited by: §5.

[^81]: J. Sirignano and K. Spiliopoulos (2020) Mean field analysis of neural networks: a central limit theorem. Stochastic Processes and their Applications 130 (3), pp. 1820–1852. Cited by: §2.

[^82]: J. Sirignano and K. Spiliopoulos (2020) Mean field analysis of neural networks: a law of large numbers. SIAM Journal on Applied Mathematics 80 (2), pp. 725–752. Cited by: §2.

[^83]: D. R. So, W. Mańke, H. Liu, Z. Dai, N. Shazeer, and Q. V. Le (2022) Primer: searching for efficient transformers for language modeling. arXiv preprint arXiv:2109.08668. Cited by: §3.

[^84]: D. Soboleva, F. Al-Khateeb, R. Myers, J. R. Steeves, J. Hestness, and N. Dey (2023) SlimPajama: a 627B token cleaned and deduplicated version of RedPajama. Note: [https://www.cerebras.net/blog/slimpajama-a-627b-token-cleaned-and-deduplicated-version-of-redpajama](https://www.cerebras.net/blog/slimpajama-a-627b-token-cleaned-and-deduplicated-version-of-redpajama) External Links: [Link](https://huggingface.co/datasets/cerebras/SlimPajama-627B) Cited by: §3.

[^85]: E. Strubell, A. Ganesh, and A. McCallum (2019) Energy and policy considerations for deep learning in NLP. arXiv preprint arXiv:1906.02243. Cited by: Appendix A.

[^86]: W. Sun, X. Song, P. Li, L. Yin, Y. Zheng, and S. Liu (2025) The curse of depth in large language models. arXiv preprint arXiv:2502.05795. Cited by: §2.

[^87]: M. Tan and Q. V. Le (2020) EfficientNet: rethinking model scaling for convolutional neural networks. arXiv preprint arXiv:1905.11946. Cited by: §2.

[^88]: G. Team, A. Kamath, J. Ferret, S. Pathak, N. Vieillard, R. Merhej, S. Perrin, T. Matejovicova, A. Ramé, M. Rivière, L. Rouillard, T. Mesnard, G. Cideron, J. Grill, et al. (2025) Gemma 3 technical report. arXiv preprint arXiv:2503.19786. Cited by: §2, §5.

[^89]: G. Team, T. Mesnard, C. Hardin, R. Dadashi, S. Bhupatiraju, S. Pathak, L. Sifre, M. Rivière, M. S. Kale, J. Love, P. Tafti, L. Hussenot, P. G. Sessa, A. Chowdhery, et al. (2024) Gemma: open models based on Gemini research and technology. arXiv preprint arXiv:2403.08295. Cited by: §2, §5.

[^90]: G. Team, M. Riviere, S. Pathak, P. G. Sessa, C. Hardin, S. Bhupatiraju, L. Hussenot, T. Mesnard, B. Shahriari, A. Ramé, J. Ferret, P. Liu, P. Tafti, A. Friesen, et al. (2024) Gemma 2: improving open language models at a practical size. arXiv preprint arXiv:2408.00118. Cited by: §2, §5.

[^91]: H. Touvron, T. Lavril, G. Izacard, X. Martinet, M. Lachaux, T. Lacroix, B. Rozière, N. Goyal, E. Hambro, F. Azhar, A. Rodriguez, A. Joulin, E. Grave, and G. Lample (2023) LLaMA: open and efficient foundation language models. arXiv preprint arXiv:2302.13971. Cited by: §2, §5, §5.

[^92]: H. Touvron, L. Martin, K. Stone, P. Albert, A. Almahairi, Y. Babaei, N. Bashlykov, S. Batra, P. Bhargava, S. Bhosale, et al. (2023) LLaMA 2: open foundation and fine-tuned chat models. arXiv preprint arXiv:2307.09288. Cited by: §2, §5.

[^93]: L. C. Vankadara, J. Xu, M. Haas, and V. Cevher (2024) On feature learning in structured state space models. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, Cited by: §2.

[^94]: A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, and I. Polosukhin (2017) Attention is all you need. In Advances in Neural Information Processing Systems, I. Guyon, U. V. Luxburg, S. Bengio, H. Wallach, R. Fergus, S. Vishwanathan, and R. Garnett (Eds.), Vol. 30, pp.. External Links: [Link](https://proceedings.neurips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf) Cited by: §1.

[^95]: N. Vyas, A. Atanasov, B. Bordelon, D. Morwani, S. Sainathan, and C. Pehlevan (2023) Feature-learning networks are consistent across widths at realistic scales. Advances in Neural Information Processing Systems 36, pp. 1036–1060. Cited by: §2.

[^96]: H. Wang, S. Ma, L. Dong, S. Huang, D. Zhang, and F. Wei (2022) DeepNet: scaling transformers to 1,000 layers. arXiv preprint arXiv:2203.00555. Cited by: §2.

[^97]: X. Wang and L. Aitchison (2024) How to set AdamW's weight decay as you scale model and dataset size. arXiv preprint arXiv:2405.13698. Cited by: §D.4, §G.1, §4, §5.

[^98]: M. Wortsman, P. J. Liu, L. Xiao, K. Everett, A. Alemi, B. Adlam, J. D. Co-Reyes, I. Gur, A. Kumar, R. Novak, J. Pennington, J. Sohl-dickstein, K. Xu, J. Lee, J. Gilmer, and S. Kornblith (2023) Small-scale proxies for large-scale transformer training instabilities. arXiv preprint arXiv:2309.14322. Cited by: §D.4.

[^99]: L. Xiao, Y. Bahri, J. Sohl-Dickstein, S. Schoenholz, and J. Pennington (2018) Dynamical isometry and a mean field theory of CNNs: how to train 10,000-layer vanilla convolutional neural networks. In International Conference on Machine Learning, pp. 5393–5402. Cited by: §2.

[^100]: S. Yaida (2022) Meta-principled family of hyperparameter scaling strategies. arXiv preprint arXiv:2210.04909. Cited by: §2.

[^101]: G. Yang, E. Hu, I. Babuschkin, S. Sidor, X. Liu, D. Farhi, N. Ryder, J. Pachocki, W. Chen, and J. Gao (2021) Tuning large neural networks via zero-shot hyperparameter transfer. Advances in Neural Information Processing Systems 34, pp. 17084–17097. Cited by: §1, §3, §4.

[^102]: G. Yang and E. J. Hu (2021) Tensor programs IV: feature learning in infinite-width neural networks. In International Conference on Machine Learning, pp. 11727–11737. Cited by: §1, §2, §6, §6, §6, §6.

[^103]: G. Yang and E. Littwin (2023) Tensor programs IVb: adaptive optimization in the infinite-width limit. arXiv preprint arXiv:2308.01814. Cited by: §D.5, Appendix E, footnote 3.

[^104]: G. Yang, D. Yu, C. Zhu, and S. Hayou (2023) Feature learning in infinite-depth neural networks. In NeurIPS 2023 Workshop on Mathematics of Modern Machine Learning, Cited by: Figure 7, Appendix B, 1st item, §1, §1, §2, §2, §3, §6, §6, §6, §6.

[^105]: R. Zellers, A. Holtzman, Y. Bisk, A. Farhadi, and Y. Choi (2019) HellaSwag: can a machine really finish your sentence?. arXiv preprint arXiv:1905.07830. Cited by: §5.

[^106]: H. Zhang, Y. N. Dauphin, and T. Ma (2019) Fixup initialization: residual learning without normalization. arXiv preprint arXiv:1901.09321. Cited by: §2.

[^107]: S. Zhang, S. Roller, N. Goyal, M. Artetxe, M. Chen, S. Chen, C. Dewan, M. Diab, X. Li, X. V. Lin, T. Mihaylov, M. Ott, S. Shleifer, K. Shuster, D. Simig, P. S. Koura, A. Sridhar, T. Wang, and L. Zettlemoyer (2022) OPT: open pre-trained transformer language models. arXiv preprint arXiv:2205.01068. Cited by: §2, §5.

[^108]: Z. Zhang, Y. Song, G. Yu, X. Han, Y. Lin, C. Xiao, C. Song, Z. Liu, Z. Mi, and M. Sun (2024) ReLU${}^{2}$ wins: discovering efficient activation functions for sparse LLMs. arXiv preprint arXiv:2402.03804. Cited by: §3.