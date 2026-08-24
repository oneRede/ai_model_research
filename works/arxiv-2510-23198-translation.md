---
sourceTitle: "PTPP-Aware Adaptation Scaling Laws:Predicting Domain-Adaptation Performance at Unseen Pre-Training Budgets"
title: "PTPP-Aware 适应缩放定律：预测未见预训练预算下的领域适应性能"
sourceUrl: "https://arxiv.org/html/2510.23198v1"
sourceRequestedUrl: "https://arxiv.org/abs/2510.23198"
arxivId: "2510.23198"
authors: "Avraham Sheinin, Natalia Vassilieva, Shaheer Muhammad, Preslav Nakov"
publishedDate: "2025-10-27"
translatedAt: "2026-08-24"
translator: "Claude (AI)"
translationMode: "refined"
pipelineRunId: "20260824-211918"
pipelineSource: "translate/20260824-211918/works-ready/arxiv-2510-23198-translation.md"
category: "学术论文"
tags: ["缩放定律", "持续预训练", "领域适应", "大语言模型", "多语言"]
sourceFigureCount: 3
---

# PTPP-Aware 适应缩放定律：预测未见预训练预算下的领域适应性能

Up-to-date Foundation Models: Continual Learning, Adaptation, and Evaluation

## PTPP-Aware 适应缩放定律：预测未见预训练预算下的领域适应性能

**作者：** Avraham Sheinin（Cerebras Systems）、Natalia Vassilieva（Cerebras Systems）、Shaheer Muhammad（Cerebras Systems）、Preslav Nakov（MBZUAI, 阿布扎比, 阿联酋）

**日期：** 2025-10-27

###### 摘要

用于领域适应的持续预训练 (Continual Pre-training, CPT) 必须在目标领域收益与基础领域稳定性之间取得平衡。现有 CPT 缩放定律通常假设固定的预训练预算，限制了它们预测在不同每参数 token 数 (tokens-per-parameter, PTPP；**训练 token 总数除以模型参数量**) 下训练的模型的适应结果的能力。我们提出 *PTPP-aware* 适应缩放定律，将预训练预算作为显式变量，能够在未见的 $\mathit{P}\mathrm{\textsc{tpp}}$ 下准确*预测*适应损失。在多语言设置（英语/阿拉伯语 $\rightarrow$ 法语）上，在早期阶段（$\mathit{P}\mathrm{\textsc{tpp}}$ ={15,31}）训练的 PTPP-aware 公式预测了 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 的目标损失，在多个指标（Huber-on-log、$\mathrm{MAE}_{\mathrm{rel}}$、校准斜率）上优于 PTPP-agnostic 的 D-cpt 迁移基线；完整诊断（RMSE、MAPE）见附录。除预测外，我们还展示了一个实际应用：在计算限制下规划回放比例和适应 token 预算，以满足目标性能与遗忘约束。

## 1 引言

大语言模型 (LLM) 的能力持续随模型规模、数据规模以及预训练总计算量而扩展。在以网络规模语料为主的多领域混合数据上训练，形成了通用 LLM [^4] [^7] [^22] [^18] [^23]。这些通用模型在需要专业知识的任务（如医学、法律、金融）或需要超出主导预训练语言能力的任务上可能表现不佳。因此必须将模型*适应*到新的、特定领域或特定目标语言的数据上。这一适应过程面临基本挑战：在目标领域实现强大性能的同时保持通用能力（避免灾难性遗忘 (Catastrophic Forgetting) [^15]）。研究者已提出多种策略以最小化遗忘 [^5] [^19] [^3] [^13] [^10]。

预训练缩放定律已相当成熟——如 [^14] [^11] 中关于模型/数据规模与性能的关系——而 CPT 特定定律相对较少被探索。D-CPT 通过引入回放 (replay；**在适应阶段混入源领域数据**) 扩展了 Chinchilla，研究固定预训练阶段的计算最优 CPT [^20]；遗忘定律则量化了该阶段预训练领域的性能退化 [^2]。

然而，大多数 CPT 缩放定律——包括 D-CPT 和遗忘定律——假设*固定*预训练预算（单一 $\mathit{P}\mathrm{\textsc{tpp}}$ 阶段），限制了跨预算的*预测*能力。先前工作表明 $\mathit{P}\mathrm{\textsc{tpp}}$ 调节学习动态和下游适应 [^21] [^1] [^17] [^16]。因此我们显式地对 $\mathit{P}\mathrm{\textsc{tpp}}$ 建模，提出 *PTPP-aware* 适应定律，能够在未见 $\mathit{P}\mathrm{\textsc{tpp}}$ 下预测目标领域损失并揭示回放与阶段的交互。核心问题是：在早期阶段（$\mathit{P}\mathrm{\textsc{tpp}}$ ={15,31}）拟合的定律能否*预测* $\mathit{P}\mathrm{\textsc{tpp}}$ =279 的目标验证损失？

尽管实验聚焦于语言适应，将 $\mathit{P}\mathrm{\textsc{tpp}}$ 作为适应动态显式驱动因素的方法具有广泛适用性。先前多语言适应工作强调了在获得目标能力的同时缓解和估计遗忘的必要性 [^6] [^8] [^12] [^9] [^24]。我们的贡献包括：

1. **PTPP-aware 适应定律**。通过将预训练预算（$\mathit{P}\mathrm{\textsc{tpp}}$）作为显式变量整合到函数形式中，扩展 CPT 缩放定律。

2. **未见 $\mathit{P}\mathrm{\textsc{tpp}}$ 的预测**。在 $\mathit{P}\mathrm{\textsc{tpp}}$ =15,31 上拟合的定律预测了 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 的法语损失，在所有指标上优于 $\mathit{P}\mathrm{\textsc{tpp}}$ -agnostic 的 D-cpt 基线。在 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 添加少量 241M 规模的"锚点" (anchor；**评估阶段收集的 20 个小规模校准数据点**) 以低成本进一步提高精度。

3. **约束下的规划**。使用拟合定律，在计算限制下找到满足目标和遗忘约束的最优回放比例和适应 token 预算。

## 2 方法论与实验

### 实验设置

我们研究损失 $\hat{L}$ 与模型规模 $N$、适应 token 数 $D$、回放比例 $r\!\in(0,1]$（$r$ 为源领域数据占比，$1-r$ 为目标领域占比）和预训练 $\mathit{P}\mathrm{\textsc{tpp}}$ 的关系。使用在混合英语-阿拉伯语语料上预训练的 GPT-2 风格仅解码器模型；*适应领域*为法语。拟合使用 $\mathit{P}\mathrm{\textsc{tpp}}$ ={15,31}，在 $\mathit{P}\mathrm{\textsc{tpp}}$ =279（未见）上*评估*，跨越 $r\in\{0.10,0.25,0.50\}$ 和 $N\in\{$ 241M, 517M, 1.4B, 8.1B $\}$。

### PTPP-Aware 候选公式（1–3）

所有定律共享一个 $N$ 项和一个 $r$ 障碍项；它们在 $\mathit{P}\mathrm{\textsc{tpp}}$ 如何影响数据效率项上有所不同。令 $\varepsilon\!=\!10^{-5}$。

### (1) 加性 PTPP 先验（下界）

$$
\displaystyle\hat{L}\;=\;E\;+\;\frac{A}{N^{\alpha}}\;+\;\frac{B\,r^{\nu}}{D^{\beta}}\;+\;\frac{C}{(r+\varepsilon_{r})^{\gamma}}\;+\;\frac{F}{\mathit{P}\mathrm{\textsc{tpp}}^{\eta}}.
$$

*$\mathit{P}\mathrm{\textsc{tpp}}$ 通过加性项降低 $\hat{L}$ 的下界。*

### (2) PTPP 门控数据指数（无下界）

$$
\displaystyle\hat{L}\;=\;E\;+\;\frac{A}{N^{\alpha}}\;+\;\frac{B\,r^{\nu}}{D^{\,\beta_{\!\text{eff}}}}\;+\;\frac{C}{(r+\varepsilon_{r})^{\gamma}},\qquad\beta_{\!\text{eff}}=\beta\!\left(1-\lambda\frac{\mathit{P}\mathrm{\textsc{tpp}}^{\zeta}}{1+\mathit{P}\mathrm{\textsc{tpp}}^{\zeta}}\right),\;\;\beta_{\!\text{eff}}\geq 10^{-6}.
$$

*$\mathit{P}\mathrm{\textsc{tpp}}$ 通过有界门函数 $\lambda\,\frac{\mathit{P}\mathrm{\textsc{tpp}}^{\zeta}}{1+\mathit{P}\mathrm{\textsc{tpp}}^{\zeta}}\in[0,\lambda)$ 控制数据定律的形状，因此 $\beta_{\!\text{eff}}=\beta\,(1-g(\mathit{P}\mathrm{\textsc{tpp}}))$，表示预训练预算对适应效率的影响。*

### (3) PTPP 门控数据指数 + 下界

$$
\displaystyle\hat{L}\;=\;E\;+\;\frac{A}{N^{\alpha}}\;+\;\frac{B\,r^{\nu}}{D^{\,\beta_{\!\text{eff}}}}\;+\;\frac{C}{(r+\varepsilon_{r})^{\gamma}}\;+\;\frac{F}{\mathit{P}\mathrm{\textsc{tpp}}^{\eta}},\qquad\beta_{\!\text{eff}}=\beta\!\left(1-\lambda\frac{\mathit{P}\mathrm{\textsc{tpp}}^{\zeta}}{1+\mathit{P}\mathrm{\textsc{tpp}}^{\zeta}}\right).
$$

*$\mathit{P}\mathrm{\textsc{tpp}}$ 发挥双重作用：(i) 有界门函数重塑 $D$ 响应曲线（如公式 2），(ii) 加性先验 $F/\mathit{P}\mathrm{\textsc{tpp}}^{\eta}$ 降低损失下界。同时捕获预训练的形状和偏移效应。*

### 锚点

我们还报告了一个少样本变体，在评估阶段（$\mathit{P}\mathrm{\textsc{tpp}}$ =279）跨 $(r,D)$ 网格收集 20 个小规模（241M）锚点来增强拟合；所有其他 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 点保持留出（与在完整 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 集合上拟合的 oracle 不同）。这些锚点以低成本收紧了校准（斜率 $\to 1$）和误差指标。

### 数据与模型

GPT-2 风格解码器在英语/阿拉伯语（源）上预训练，并适应到法语（目标）。考虑 $\mathit{P}\mathrm{\textsc{tpp}}$ $\in\{15,31,279\}$；回放比例 $r\in\{0.10,0.25,0.50\}$；模型规模 $\{$ 241M, 517M, 1.4B, 8.1B $\}$。聚焦于法语目标；源领域（英语/阿拉伯语）结果见附录。

### 拟合约束

在 L–BFGS–B 下最小化对数残差的 Huber 损失（$\delta{=}0.02$），对所有参数（除 $\zeta\in\mathbb{R}$）施加正性约束。将 $r$ 裁剪到 $[10^{-9},1-10^{-9}]$。

### 评估指标

用三个指标评估 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 的预测。*Huber-on-log* 是对残差 $r=\log\hat{y}-\log y$ 的 Huber 损失，$\delta=0.02$。*$\mathrm{MAE}_{\text{rel}}$* 是平均绝对相对误差 $\tfrac{1}{n}\!\sum_{i}\tfrac{|\hat{y}_{i}-y_{i}|}{y_{i}}$，即典型百分比偏差（越低越好）。*校准（截距/斜率）*：来自普通最小二乘 (OLS) 拟合 $\log y=a+b\,\log\hat{y}$ 的参数 $(a,b)$；理想情况为 $a\approx 0$，$b\approx 1$。

## 3 结果：未见 PTPP 的预测

| 公式形式 | $\mathrm{Huber}_{\log}\!\downarrow$ | $\mathrm{MAE}_{\mathrm{rel}}\!\downarrow$ | 校准斜率 $\approx 1$ |
| --- | --- | --- | --- |
| 公式 1（加性先验） | $2.34\!\times\!10^{-4}$ | $2.08\!\times\!10^{-2}$ | $0.991$ |
| 公式 2（门控指数） | $1.99\!\times\!10^{-4}$ | $1.83\!\times\!10^{-2}$ | $0.970$ |
| 公式 3（门控+下界） | $4.43\!\times\!10^{-5}$ | $6.70\!\times\!10^{-3}$ | $0.991$ |
| D-cpt（无 $\mathit{P}\mathrm{\textsc{tpp}}$，迁移） | $4.74\!\times\!10^{-4}$ | $3.43\!\times\!10^{-2}$ | $0.961$ |

表 1：未见 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 的法语预测（无锚点；在 $\mathit{P}\mathrm{\textsc{tpp}}$ ={15,31} 上训练）。完整指标（包括校准截距和 RMSE）见附录 [附录 A：完整指标表](https://arxiv.org/html/2510.23198v1#Ax1 "Appendix A: Full metric tables ‣ PTPP-Aware Adaptation Scaling Laws:Predicting Domain-Adaptation Performance at Unseen Pre-Training Budgets")。

图 1：门控+下界模型在 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 的预测（虚线）与验证损失观测值（标记），跨 $r\in\{0.10,0.25,0.50\}$ 和 {241M, 517M, 1.4B, 8.1B}。

| 公式形式 | $\mathrm{Huber}_{\log}\!\downarrow$ | $\mathrm{MAE}_{\mathrm{rel}}\!\downarrow$ | 校准斜率 $\approx 1$ |
| --- | --- | --- | --- |
| 公式 1（加性先验） | $5.22\!\times\!10^{-5}$ | $8.56\!\times\!10^{-3}$ | $0.956$ |
| 公式 2（门控指数） | $4.23\!\times\!10^{-5}$ | $8.17\!\times\!10^{-3}$ | $0.992$ |
| 公式 3（门控+下界） | $3.54\!\times\!10^{-5}$ | $7.39\!\times\!10^{-3}$ | $0.992$ |

表 2：带 241M 规模 20 个锚点的未见 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 法语预测。

### 要点

在未见 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 的法语上，门控+下界变体（公式 3）始终表现最佳，具有低误差和接近理想的校准（斜率 ${\approx}0.99$），无论有无锚点；仅门控变体（公式 2）可靠地排名第二，领先于 D-cpt 迁移。锚点一致地收紧了 Huber/RMSE 和校准，不改变方法排名。

在英语/阿拉伯语源领域（附录 [附录 A：完整指标表](https://arxiv.org/html/2510.23198v1#Ax1 "Appendix A: Full metric tables ‣ PTPP-Aware Adaptation Scaling Laws:Predicting Domain-Adaptation Performance at Unseen Pre-Training Budgets")）上，情况取决于评估阶段的监督：无锚点时，仅下界（公式 1）即可——表明 $\mathit{P}\mathrm{\textsc{tpp}}$ 主要移动基线——而带锚点时仅门控形式（公式 2）成为最佳，揭示了在 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 轻度校准后的数据效率（形状）效应。总体而言，结果支持：a) 首选函数形式可能依赖于领域和/或监督，b) 预训练计算与适应效率之间存在直接联系，表现为下界移动和学习曲线形状变化；少样本锚点被证明是低成本校准后者的方式。

## 4 应用案例：联合计算与回放优化

在领域适应中，必须在严格计算预算下平衡源领域遗忘与目标领域改进。我们方法的关键特性是 PTPP-aware 缩放定律拟合允许在未见 $\mathit{P}\mathrm{\textsc{tpp}}$（279）预测两个损失，可解析地解决这一权衡，而非通过暴力搜索。考虑目标模型规模 $N=8.1$ B，在 $\mathit{P}\mathrm{\textsc{tpp}}=279$ 预训练，寻求满足遗忘和目标性能约束的最小适应每参数 token 数（$\mathit{A}\mathrm{\textsc{tpp}}$），在公式 1 假设下用于英语/阿拉伯语损失，公式 3 用于法语。令适应预算 $\mathit{A}\mathrm{\textsc{tpp}}=D/N$。求解：

$$
\min_{\mathit{A}\mathrm{\textsc{tpp}}\geq 0,\;r\in[0,1]}\;\;\mathit{A}\mathrm{\textsc{tpp}}\quad\text{s.t.}\quad\Delta L_{\mathrm{src}}\bigl(N,\;D,\;r,\;279\bigr)\leq\delta,\;\;L_{\mathrm{tgt}}\bigl(N,\;D,\;r,\;279\bigr)\leq\tau.
$$

其中 $\Delta L_{\mathrm{src}}=L_{\mathrm{src}}(N,D,r,\mathit{P}\mathrm{\textsc{tpp}})-L_{\mathrm{src}}(N,0,1,\mathit{P}\mathrm{\textsc{tpp}})$，$N$ 是模型规模，$r\in[0,1]$ 是回放比例。约束由可容忍遗忘 $\delta$（如 +2%）和目标法语损失阈值 $\tau$ =1.8 给出。图 2 展示的最优解为 $\mathit{A}\mathrm{\textsc{tpp}}=8.9$ 和回放 34%。

![参见标题](https://arxiv.org/html/2510.23198v1/use_case.png)

图 2：回放（0–100%）决定遗忘与领域性能的权衡。左：遗忘/数据集大小景观。右：产生的法语损失。星号突出显示解决方案（8.9 $\mathit{A}\mathrm{\textsc{tpp}}$，34% 回放），在遗忘 $\leq$ +2% 且法语损失 ≤ 1.8 条件下最小化 FLOPs。

## 5 结论

我们提出了 *PTPP-aware* 适应缩放定律，以预训练预算为条件，在未见 $\mathit{P}\mathrm{\textsc{tpp}}$ 下预测目标性能。在 $\mathit{P}\mathrm{\textsc{tpp}}{=}279$ 的法语上，在早期阶段（$\mathit{P}\mathrm{\textsc{tpp}}\in\{15,31\}$）拟合的定律泛化良好，优于 $\mathit{P}\mathrm{\textsc{tpp}}$ -agnostic 的 D-cpt 迁移基线；一小组 241M 规模锚点进一步提高精度。实验表明，预训练进展同时调节损失下界和适应效率，少量低成本锚点进一步增强预测性能；在源领域上，无锚点时下界移动解释了大部分收益，而轻度锚定揭示了 $\mathit{P}\mathrm{\textsc{tpp}}{=}279$ 的数据依赖效应。这些拟合使在计算约束下优化回放和适应 token 成为可能。有前景的方向包括研究语言迁移如何塑造 $\mathit{P}\mathrm{\textsc{tpp}}$ 效应、扩展到更多 $\mathit{P}\mathrm{\textsc{tpp}}$ 阶段和领域、评估任务级指标，以及添加不确定性量化与成本感知的锚点选择。

## 参考文献

## 附录 A：完整指标表

指标。令 $(y_{i},\hat{y}_{i})$ 为留出阶段（$\mathit{P}\mathrm{\textsc{tpp}}$ =279）的观测和预测验证损失。主要在对数空间评估误差以捕获乘性偏差并稳定异方差性。定义对数残差 $r_{i}=\log\hat{y}_{i}-\log y_{i}$。

*$\mathrm{Huber}_{\log}$* ( $\downarrow$  ) 是应用于 $r_{i}$ 的平均 Huber 损失，阈值 $\delta{=}0.02$：

$$
\mathrm{Huber}_{\delta}(r)=\begin{cases}\frac{1}{2}r^{2},&|r|\leq\delta,\\[2.0pt]
\delta\bigl(|r|-\tfrac{1}{2}\delta\bigr),&|r|>\delta,\end{cases}\qquad\mathrm{Huber}_{\log}=\frac{1}{n}\sum_{i}\mathrm{Huber}_{\delta}(r_{i}).
$$

在零附近为二次（类似 MSE），对异常值为线性，具有鲁棒性。

*$\mathrm{RMSE}_{\log}$* ( $\downarrow$  ) 是对数残差的均方根误差，

$$
\mathrm{RMSE}_{\log}=\sqrt{\tfrac{1}{n}\sum_{i}r_{i}^{2}},
$$

衡量典型乘性误差（如 $\mathrm{RMSE}_{\log}\!=\!0.01$ 在小误差线性化下对应约 1% 相对偏差）。

*$\mathrm{MAE}_{\mathrm{rel}}$* ( $\downarrow$  ) 是原始尺度上的平均绝对相对误差，

$$
\mathrm{MAE}_{\mathrm{rel}}=\frac{1}{n}\sum_{i}\frac{|\hat{y}_{i}-y_{i}|}{y_{i}},
$$

即平均百分比偏差。

*$\mathrm{MAPE}_{\mathrm{clip}}$* ( $\downarrow$  ) 是裁剪的 MAPE，避免除以极小 $y_{i}$：

$$
\mathrm{MAPE}_{\mathrm{clip}}=\frac{1}{n}\sum_{i}\frac{|\hat{y}_{i}-y_{i}|}{\max(y_{i},\,y_{\mathrm{clip}})},
$$

其中 $y_{\mathrm{clip}}>0$ 很小；当所有 $y_{i}\!\gg\!y_{\mathrm{clip}}$ 时，$\mathrm{MAPE}_{\mathrm{clip}}$ 等于 $\mathrm{MAE}_{\mathrm{rel}}$。

*截距/斜率*报告来自 OLS 拟合的校准

$$
\log y_{i}\;=\;a\;+\;b\,\log\hat{y}_{i}\;+\;\varepsilon_{i}.
$$

完美校准给出 $a{\approx}0$（无系统偏差）和 $b{\approx}1$（正确灵敏度）。因此寻求小 $|a|$ 和接近 1 的 $b$。

### 法语 — 未见 PTPP=279，无锚点

| 公式形式 | Huber${}_{\log}\downarrow$ | RMSE${}_{\log}\downarrow$ | MAE${}_{\text{rel}}\downarrow$ | MAPE${}_{\text{clip}}\downarrow$ | 截距 | 斜率 |
| --- | --- | --- | --- | --- | --- | --- |
| 公式 1（加性） | $2.34\!\times\!10^{-4}$ | $2.27\!\times\!10^{-2}$ | $2.08\!\times\!10^{-2}$ | $2.08\!\times\!10^{-2}$ | $-0.01$ | $0.991$ |
| 公式 2（门控） | $1.99\!\times\!10^{-4}$ | $2.12\!\times\!10^{-2}$ | $1.83\!\times\!10^{-2}$ | $1.83\!\times\!10^{-2}$ | $0.05$ | $0.970$ |
| 公式 3（门控+下界） | $4.43\!\times\!10^{-5}$ | $9.53\!\times\!10^{-3}$ | $6.70\!\times\!10^{-3}$ | $6.70\!\times\!10^{-3}$ | $0.01$ | $0.991$ |
| D-cpt（迁移） | $4.74\!\times\!10^{-4}$ | $3.47\!\times\!10^{-2}$ | $3.43\!\times\!10^{-2}$ | $3.43\!\times\!10^{-2}$ | $-0.00$ | $0.961$ |

### 法语 — 未见 PTPP=279，带 241M 锚点

| 公式形式 | Huber${}_{\log}\downarrow$ | RMSE${}_{\log}\downarrow$ | MAE${}_{\text{rel}}\downarrow$ | MAPE${}_{\text{clip}}\downarrow$ | 截距 | 斜率 |
| --- | --- | --- | --- | --- | --- | --- |
| 公式 1（加性） | $5.22\!\times\!10^{-5}$ | $1.02\!\times\!10^{-2}$ | $8.56\!\times\!10^{-3}$ | $8.56\!\times\!10^{-3}$ | $0.03$ | $0.956$ |
| 公式 2（门控） | $4.23\!\times\!10^{-5}$ | $9.20\!\times\!10^{-3}$ | $8.17\!\times\!10^{-3}$ | $8.17\!\times\!10^{-3}$ | $0.00$ | $0.992$ |
| 公式 3（门控+下界） | $3.54\!\times\!10^{-5}$ | $8.42\!\times\!10^{-3}$ | $7.39\!\times\!10^{-3}$ | $7.39\!\times\!10^{-3}$ | $0.00$ | $0.992$ |

### 英语/阿拉伯语源 — 未见 PTPP=279，无锚点

| 公式形式 | Huber${}_{\log}\downarrow$ | RMSE${}_{\log}\downarrow$ | MAE${}_{\text{rel}}\downarrow$ | MAPE${}_{\text{clip}}\downarrow$ | 截距 | 斜率 |
| --- | --- | --- | --- | --- | --- | --- |
| 公式 1（加性） | $9.89\!\times\!10^{-5}$ | $1.44\!\times\!10^{-2}$ | $1.18\!\times\!10^{-2}$ | $1.18\!\times\!10^{-2}$ | $-0.05$ | $1.034$ |
| 公式 2（门控） | $2.79\!\times\!10^{-4}$ | $2.75\!\times\!10^{-2}$ | $2.27\!\times\!10^{-2}$ | $2.27\!\times\!10^{-2}$ | $-0.03$ | $1.045$ |
| 公式 3（门控+下界） | $7.55\!\times\!10^{-4}$ | $5.06\!\times\!10^{-2}$ | $4.65\!\times\!10^{-2}$ | $4.65\!\times\!10^{-2}$ | $0.01$ | $1.030$ |
| D-cpt（迁移） | $5.73\!\times\!10^{-4}$ | $4.08\!\times\!10^{-2}$ | $3.91\!\times\!10^{-2}$ | $3.91\!\times\!10^{-2}$ | $0.04$ | $0.932$ |

### 英语/阿拉伯语源 — 未见 PTPP=279，带 241M 锚点

| 公式形式 | Huber${}_{\log}\downarrow$ | RMSE${}_{\log}\downarrow$ | MAE${}_{\text{rel}}\downarrow$ | MAPE${}_{\text{clip}}\downarrow$ | 截距 | 斜率 |
| --- | --- | --- | --- | --- | --- | --- |
| 公式 1（加性） | $9.21\!\times\!10^{-5}$ | $1.39\!\times\!10^{-2}$ | $1.14\!\times\!10^{-2}$ | $1.14\!\times\!10^{-2}$ | $0.01$ | $0.981$ |
| 公式 2（门控） | $5.94\!\times\!10^{-5}$ | $1.10\!\times\!10^{-2}$ | $9.01\!\times\!10^{-3}$ | $9.01\!\times\!10^{-3}$ | $0.04$ | $0.960$ |
| 公式 3（门控+下界） | $8.77\!\times\!10^{-5}$ | $1.36\!\times\!10^{-2}$ | $1.14\!\times\!10^{-2}$ | $1.14\!\times\!10^{-2}$ | $0.00$ | $0.989$ |
| D-cpt（迁移） | $5.73\!\times\!10^{-4}$ | $4.08\!\times\!10^{-2}$ | $3.91\!\times\!10^{-2}$ | $3.91\!\times\!10^{-2}$ | $0.04$ | $0.932$ |

## 附录 B：Oracle 基线

作为参考，$\mathit{P}\mathrm{\textsc{tpp}}$ -wise oracle 直接在 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 上拟合 D-cpt 并在同一数据上评估：

| 公式形式 | Huber<sub>log</sub> | RMSE<sub>log</sub> | MAE${}_{\text{rel}}$ | MAPE${}_{\text{clip}}$ | 截距 | 斜率 |
| --- | --- | --- | --- | --- | --- | --- |
| D-cpt（法语） | $2.05\!\times\!10^{-6}$ | $2.03\!\times\!10^{-3}$ | $1.63\!\times\!10^{-3}$ | $1.63\!\times\!10^{-3}$ | $0.00$ | $1.000$ |
| D-cpt（英语/阿拉伯语） | $1.67\!\times\!10^{-5}$ | $5.77\!\times\!10^{-3}$ | $4.44\!\times\!10^{-3}$ | $4.44\!\times\!10^{-3}$ | $-0.00$ | $1.001$ |

Oracle 使用完整 $\mathit{P}\mathrm{\textsc{tpp}}$ =279 监督，仅作上界。

## 附录 C：样本内网格（公式 3）

图 3：公式 3（门控+下界）的样本内拟合。行：$r\in\{0.10,0.25,0.50\}$；列：{241M, 517M, 1.4B, 8.1B}。虚线：拟合曲线；标记：观测值。仅用作辅助拟合质量检查。

[^1]: Jordan Ash and Ryan P Adams. On warm-starting neural network training. *Advances in Neural Information Processing Systems*, 33:3884–3894, 2020.

[^2]: Louis Bethune, David Grangier, Dan Busbridge, Eleonora Gualdoni, Marco Cuturi, and Pierre Ablin. Scaling laws for forgetting during finetuning with pretraining data injection, 2025. URL [https://arxiv.org/abs/2502.06042](https://arxiv.org/abs/2502.06042).

[^3]: Dan Biderman, Jacob Portes, Jose Javier Gonzalez Ortiz, Mansheej Paul, Philip Greengard, Connor Jennings, Daniel King, Sam Havens, Vitaliy Chiley, Jonathan Frankle, Cody Blakeney, and John P. Cunningham. LoRA learns less and forgets less, 2024. URL [https://arxiv.org/abs/2405.09673](https://arxiv.org/abs/2405.09673).

[^4]: Stella Biderman, Hailey Schoelkopf, Quentin Anthony, Herbie Bradley, Kyle O'Brien, Eric Hallahan, Mohammad Aflah Khan, Shivanshu Purohit, USVSN Sai Prashanth, Edward Raff, Aviya Skowron, Lintang Sutawika, and Oskar van der Wal. Pythia: A suite for analyzing large language models across training and scaling, 2023. URL [https://arxiv.org/abs/2304.01373](https://arxiv.org/abs/2304.01373).

[^5]: Yupeng Chen, Senmiao Wang, Yushun Zhang, Zhihang Lin, Haozhe Zhang, Weijian Sun, Tian Ding, and Ruoyu Sun. MoFO: Momentum-filtered optimizer for mitigating forgetting in llm fine-tuning, 2025. URL [https://arxiv.org/abs/2407.20999](https://arxiv.org/abs/2407.20999).

[^6]: Wietse de Vries and Malvina Nissim. As good as new. How to successfully recycle English GPT-2 to make models for other languages. In *Findings of the Association for Computational Linguistics: ACL-IJCNLP 2021*, page 836–846. Association for Computational Linguistics, 2021. doi: 10.18653/v1/2021.findings-acl.74. URL [http://dx.doi.org/10.18653/v1/2021.findings-acl.74](http://dx.doi.org/10.18653/v1/2021.findings-acl.74).

[^7]: Nolan Dey, Gurpreet Gosal, Zhiming, Chen, Hemant Khachane, William Marshall, Ribhu Pathria, Marvin Tom, and Joel Hestness. Cerebras-GPT: Open compute-optimal language models trained on the Cerebras wafer-scale cluster, 2023. URL [https://arxiv.org/abs/2304.03208](https://arxiv.org/abs/2304.03208).

[^8]: Kazuki Fujii, Taishi Nakamura, Mengsay Loem, Hiroki Iida, Masanari Ohi, Kakeru Hattori, Hirai Shota, Sakae Mizuki, Rio Yokota, and Naoaki Okazaki. Continual pre-training for cross-lingual LLM adaptation: Enhancing Japanese language capabilities, 2024. URL [https://arxiv.org/abs/2404.17790](https://arxiv.org/abs/2404.17790).

[^9]: Gurpreet Gosal, Yishi Xu, Gokul Ramakrishnan, Rituraj Joshi, Avraham Sheinin, Zhiming, Chen, Biswajit Mishra, Natalia Vassilieva, Joel Hestness, Neha Sengupta, Sunil Kumar Sahu, Bokang Jia, Onkar Pandit, Satheesh Katipomu, Samta Kamboj, Samujjwal Ghosh, Rahul Pal, Parvez Mullah, Soundar Doraiswamy, Mohamed El Karim Chami, and Preslav Nakov. Bilingual adaptation of monolingual foundation models, 2024. URL [https://arxiv.org/abs/2407.12869](https://arxiv.org/abs/2407.12869).

[^10]: Kshitij Gupta, Benjamin Thérien, Adam Ibrahim, Mats L. Richter, Quentin Anthony, Eugene Belilovsky, Irina Rish, and Timothée Lesort. Continual pre-training of large language models: How to (re)warm your model?, 2023. URL [https://arxiv.org/abs/2308.04014](https://arxiv.org/abs/2308.04014).

[^11]: Jordan Hoffmann, Sebastian Borgeaud, Arthur Mensch, Elena Buchatskaya, Trevor Cai, Eliza Rutherford, Diego de Las Casas, Lisa Anne Hendricks, Johannes Welbl, Aidan Clark, Tom Hennigan, Eric Noland, Katie Millican, George van den Driessche, Bogdan Damoc, Aurelia Guy, Simon Osindero, Karen Simonyan, Erich Elsen, Jack W. Rae, Oriol Vinyals, and Laurent Sifre. Training compute-optimal large language models, 2022. URL [https://arxiv.org/abs/2203.15556](https://arxiv.org/abs/2203.15556).

[^12]: Huang Huang, Fei Yu, Jianqing Zhu, Xuening Sun, Hao Cheng, Dingjie Song, Zhihong Chen, Abdulmohsen Alharthi, Bang An, Juncai He, Ziche Liu, Zhiyi Zhang, Junying Chen, Jianquan Li, Benyou Wang, Lian Zhang, Ruoyu Sun, Xiang Wan, Haizhou Li, and Jinchao Xu. AceGPT, localizing large language models in arabic, 2024. URL [https://arxiv.org/abs/2309.12053](https://arxiv.org/abs/2309.12053).

[^13]: Adam Ibrahim, Benjamin Thérien, Kshitij Gupta, Mats L. Richter, Quentin Anthony, Timothée Lesort, Eugene Belilovsky, and Irina Rish. Simple and scalable strategies to continually pre-train large language models, 2024. URL [https://arxiv.org/abs/2403.08763](https://arxiv.org/abs/2403.08763).

[^14]: Jared Kaplan, Sam McCandlish, Tom Henighan, Tom B. Brown, Benjamin Chess, Rewon Child, Scott Gray, Alec Radford, Jeffrey Wu, and Dario Amodei. Scaling laws for neural language models, 2020. URL [https://arxiv.org/abs/2001.08361](https://arxiv.org/abs/2001.08361).

[^15]: James Kirkpatrick, Razvan Pascanu, Neil Rabinowitz, Joel Veness, Guillaume Desjardins, Andrei A Rusu, Kieran Milan, John Quan, Tiago Ramalho, Ãgnieszka Grabska-Barwinska, et al. Overcoming catastrophic forgetting in neural networks. *Proceedings of the National Academy of Sciences*, 114(13):3521–3526, 2017.

[^16]: Tanishq Kumar, Zachary Ankner, Benjamin F Spector, Blake Bordelon, Niklas Muennighoff, Mansheej Paul, Cengiz Pehlevan, Christopher Ré, and Aditi Raghunathan. Scaling laws for precision. *arXiv preprint arXiv:2411.04330*, 2024.

[^17]: Clare Lyle, Zeyu Zheng, Evgenii Nikishin, Bernardo Avila Pires, Razvan Pascanu, and Will Dabney. Understanding plasticity in neural networks. *arXiv preprint arXiv:2303.01486*, 2023.

[^18]: Team OLMo, Pete Walsh, Luca Soldaini, Dirk Groeneveld, Kyle Lo, Shane Arora, Akshita Bhagia, Yuling Gu, Shengyi Huang, Matt Jordan, Nathan Lambert, Dustin Schwenk, Oyvind Tafjord, Taira Anderson, David Atkinson, Faeze Brahman, Christopher Clark, Pradeep Dasigi, Nouha Dziri, Michal Guerquin, Hamish Ivison, Pang Wei Koh, Jiacheng Liu, Saumya Malik, William Merrill, Lester James V. Miranda, Jacob Morrison, Tyler Murray, Crystal Nam, Valentina Pyatkin, Aman Rangapur, Michael Schmitz, Sam Skjonsberg, David Wadden, Christopher Wilhelm, Michael Wilson, Luke Zettlemoyer, Ali Farhadi, Noah A. Smith, and Hannaneh Hajishirzi. 2 OLMo 2 Furious, 2025. URL [https://arxiv.org/abs/2501.00656](https://arxiv.org/abs/2501.00656).

[^19]: Oleksiy Ostapenko, Timothee Lesort, Pau Rodríguez, Md Rifat Arefin, Arthur Douillard, Irina Rish, and Laurent Charlin. Continual learning with foundation models: An empirical study of latent replay, 2022. URL [https://arxiv.org/abs/2205.00329](https://arxiv.org/abs/2205.00329).

[^20]: Haoran Que, Jiaheng Liu, Ge Zhang, Chenchen Zhang, Xingwei Qu, Yinghao Ma, Feiyu Duan, Zhiqi Bai, Jiakai Wang, Yuanxing Zhang, et al. D-CPT law: Domain-specific continual pre-training scaling law for large language models. *Advances in Neural Information Processing Systems*, 37:90318–90354, 2024.

[^21]: Jacob Mitchell Springer, Sachin Goyal, Kaiyue Wen, Tanishq Kumar, Xiang Yue, Sadhika Malladi, Graham Neubig, and Aditi Raghunathan. Overtrained language models are harder to fine-tune, 2025. URL [https://arxiv.org/abs/2503.19206](https://arxiv.org/abs/2503.19206).

[^22]: Gemma Team, 等. Gemma 3 technical report, 2025. URL [https://arxiv.org/abs/2503.19786](https://arxiv.org/abs/2503.19786).

[^23]: An Yang, 等. Qwen3 technical report, 2025. URL [https://arxiv.org/abs/2505.09388](https://arxiv.org/abs/2505.09388).

[^24]: Jun Zhao, Zhihao Zhang, Luhui Gao, Qi Zhang, Tao Gui, and Xuanjing Huang. LLaMA beyond English: An empirical study on language capability transfer, 2024. URL [https://arxiv.org/abs/2401.01055](https://arxiv.org/abs/2401.01055).
