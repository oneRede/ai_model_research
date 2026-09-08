---
sourceTitle: "Cache-Aware Joint Router Adaptation for Memory-Efficient MoE Inference"
sourceUrl: "https://arxiv.org/html/2609.04895v1"
sourceRequestedUrl: "https://arxiv.org/abs/2609.04895"
title: "面向内存高效 MoE 推理的缓存感知联合路由器适配"
author: "Zhenhe Wu, Yaping Jin, Qinghua Xing, Hang Zhou, Wei He, Xianjie Wu, Xianfu Cheng, Jian Yang, Hanting Chen"
publishDate: "2026-09-04"
sourceFigureCount: 3
adapter: "generic"
capturedAt: "2026-09-08T02:14:43.233Z"
translatedAt: "2026-09-08"
pipelineRunId: "20260908-101357"
pipelineSource: "translate/20260908-101357/works-ready/arxiv-2609-04895-translation.md"
---

# 面向内存高效 MoE 推理的缓存感知联合路由器适配

Qinghua Xing 单位：华为技术有限公司    Hang Zhou 单位：天津大学    Wei He 单位：悉尼大学    Xianjie Wu 单位：北京信息科技大学    Xianfu Cheng 单位：北京航空航天大学    Jian Yang 单位：北京航空航天大学    Hanting Chen

###### 摘要

混合专家模型（**Mixture-of-Experts, MoE**）每个 token 仅激活一小部分专家，但完整的专家集往往超出 GPU 内存容量，导致解码期间需要反复传输权重。我们将专家缓存管理形式化为模型侧的算法问题，并提出一种缓存感知（**cache-aware**）的后训练（**post-training**）框架，该框架联合适配（**jointly adapts**）MoE 骨干和轻量级辅助缓存路由器，同时在推理时保留原生的 Top-$K$ 专家选择规则。其仅更新模式——时序路由器（**Temporal Router**）——预测同层复用并为未来 token 保留专家，而不执行主动加载。完整的时空路由器（**Spatio-Temporal Router**）增加了空间路由器（**Spatio Router**），该路由器利用因果前驱（**causal predecessor**）的隐状态在目标层访问前细化时序缓存。我们在 Qwen3 和 GPT-OSS 上评估了两种模式，测试任务包括 GSM8K、MATH 和 CommonsenseQA。时序路由器相比匹配的纯语言模型基线，持续提升缓存命中率并降低专家权重传输量。在 Qwen3 上，时空路由器在三个任务上均达到最佳的负载调整效率，相比评估的最强预取基线，调整命中率提升 1.15–18.03 个百分点，传输量减少 4.6–53.3%；在 GPT-OSS 上的结果具有竞争力但依赖于任务。仅辅助路由器的消融实验保留了基线准确率但缓存增益有限，而联合后训练产生了更大的改进。敏感性分析表明，缓存容量控制传输需求，而细化预算（**refinement budget**）决定了预访问覆盖率与主动传输量之间的权衡。

<sup>†</sup> <sup>†</sup>

## 1 引言

混合专家模型（**Mixture-of-Experts, MoE**）是改善 Transformer 模型容量-计算权衡的核心架构。通过将每个 token 路由到一小部分专家子集，MoE 层在不成比例增加每 token 计算量的情况下提升了总容量。然而，计算稀疏性并不能保证高效服务：不断增长的专家集可能超出推理工作节点（**inference worker**）的 GPU 内存，迫使在解码时（**decode-time**）从较慢的内存传输权重。

这种部署鸿沟催生了专家卸载（**expert offloading**）、缓存（**caching**）和预取（**prefetching**）技术。MoE-Infinity 通过激活感知缓存和请求级追踪减少卸载开销 [^18]。ProMoE 从中间隐状态预测未来专家使用并主动获取专家 [^15]，而 FineMoE 使用细粒度访问模式和提示级信号进行专家放置和替换 [^19]。经典的 LRU、LFU 和 LRFU 策略提供了免训练的替代方案 [^10] [^12] [^7]。更近期的 MoE 专用方法包括 SpecMD 中的最少过时（**Least-Stale**）驱逐策略 [^4] 和 Temporally Extended MoE 的基于选项的专家集持久化 [^13]。与我们的设置最接近的是，STEP 引入了自适应的时空专家预取 [^9]，而 ST-MoE 结合了基于剖析的跨 token 和跨层相关性、轻量级运行时预测以及可重构硬件 [^21]。

仍然存在两个算法空白。首先，启发式或基于重放的缓存策略无法直接优化哪些驻留专家在后续解码步骤中保持有用。其次，近期的时空预取器主要将局部性视为运行时预测和调度问题。我们转而在后训练期间学习缓存优先级，在缓存感知目标（**cache-aware objective**）下联合适配原生路由行为和辅助缓存路由器，同时将传输调度和硬件实现留在算法之外。

我们引入一个两阶段的缓存管理框架。在每次层访问后，时序路由器（**Temporal Router**）决定哪些专家在同一层的后续 token 中保留在缓存中。在目标访问前，可选的空间路由器（**Spatio Router**）使用因果前驱的隐状态来细化缓存。原生 MoE 路由器选择执行的专家；辅助路由器管理驻留。仅更新模式仅使用时序路由器且不执行主动加载，而完整的时空路由器在时序延续缓存（**temporal carry-over cache**）上增加了有界的空间路由器细化。

我们在 Qwen3 和 GPT-OSS 上使用 GSM8K、MATH 和 CommonsenseQA 评估了两种模式。时序路由器相比经典替换配置，持续提升命中率并减少传输量。在预取方法中，时空路由器在所有 Qwen3 任务上达到最高的调整命中率和最低的负载（**Load**），在 GPT-OSS 上的结果具有竞争力，且相比 ProMoE 添加的推理时参数少得多。仅辅助路由器的训练产生有限的缓存增益，而联合后训练则更加有效。缓存容量和细化预算扫描表明，更大的缓存减少传输需求，而激进的细化以更高的原始命中率换取主动传输量。

主要贡献如下：

- 我们将专家缓存管理形式化为缓存感知的模型后训练，联合适配原生路由行为和轻量级模型内缓存路由器，而不改变推理时的 Top-$K$ 规则。
- 我们实例化了一个可堆叠的两阶段算法：时序路由器是可独立部署的仅更新策略，无主动传输量；时空路由器在专家访问前向时序延续缓存添加有界的空间路由器细化。
- 我们在两个稀疏 MoE 骨干和三个推理基准上与代表性的替换和预取基线进行比较，并使用主动加载感知指标分析了适配范围、路由器组合、缓存容量、细化预算和缓存损失权重。

## 2 问题形式化

我们考虑在有限 GPU 内存下使用基于 Transformer 的 MoE 语言模型进行自回归推理。模型包含 $L$ 个 MoE 层，每层有 $N$ 个路由专家。在解码步骤 $t$ 和 MoE 层 $l$，隐状态为 $h_{t,l}$。原生路由器（**native router**）生成专家分布并选择激活的专家：

$$
p^{R}_{t,l}=\operatorname{softmax}(W^{R}_{l}h_{t,l})\in\mathbb{R}^{N},\qquad S_{t,l}=\operatorname{TopK}(p^{R}_{t,l}),
$$

其中 $K=|S_{t,l}|$ 是激活的专家数量。我们的方法保留了这个原生选择集；它们不会用辅助路由器的决策替换它。

每个 MoE 层维护一个有界的专家缓存。初始化后，缓存保持在容量上限：

$$
\mathcal{C}_{t,l}\subseteq\{1,\ldots,N\},\qquad|\mathcal{C}_{t,l}|=B,
$$

其中 $\mathcal{C}_{t,l}$ 是专家访问前可用的驻留专家集，$B$ 是缓存容量。我们假设 $B\geq K$，如实验中所示。$S_{t,l}\setminus\mathcal{C}_{t,l}$ 中的任何专家必须在相应的专家计算开始前按需加载（**demand-loaded**）。

缓存可以在推理生命周期的两个不同时点修改：

- **访问后缓存保留（Post-access cache retention）**。当前 MoE 层执行后，策略决定为后续解码步骤保留哪些专家。此操作无法为已发生的访问进行预取。
- **预访问缓存细化（Pre-access cache refinement）**。在访问目标 MoE 层前，策略仅使用因果可用的信息细化驻留集，以便目标层路由的更多专家已经存在。

时序路由器仅使用访问后保留；时空路由器首先执行预访问细化，然后应用相同的保留阶段。两种模式在保留任务质量的同时最小化缓存引起的传输需求，而不假设特定的卸载调度器或传输-计算重叠机制。

## 3 方法

### 3.1 统一缓存路由框架

图 1：缓存路由框架概览。（A）每个 MoE 层保持有界的 GPU 缓存，而非驻留专家保留在主机或存储池中。（B）时序路由器在访问后更新缓存，供同一层的后续 token 复用。（C）时空路由器首先使用因果前驱的空间路由器输出进行预访问细化，然后应用相同的时序更新。

图 1 说明了共享的缓存生命周期。令 $\mathcal{C}^{T}_{t,l}$ 表示在 $(t,l)$ 专家访问前可用的时序延续缓存。仅更新模式直接使用它；完整模式首先使用因果前驱的空间路由器输出将其细化为 $\widetilde{\mathcal{C}}^{ST}_{t,l}$。在原生路由器选择 $S_{t,l}$ 且 MoE 计算完成后，两种模式应用相同的时序更新来构建 $\mathcal{C}^{T}_{t+1,l}$。

辅助分布仅分配缓存优先级；原生路由器始终选择执行集 $S_{t,l}$。因此，保留原生路由语义指的是推理时的 Top-$K$ 规则，而非冻结的原生路由器参数：缓存感知目标在后训练期间可能重塑 $p^{R}_{t,l}$。

所有路由器输出在同一专家集上归一化，因此我们通过等权重相加组合它们，无需额外的融合参数。我们在两种模式中使用相同的软代理（**soft surrogate**）来处理硬 Top-$B$ 成员资格。对于优先级向量 $s\in\mathbb{R}^{N}$，令 $\theta_{B}(s)$ 为其第 $B$ 大的条目。在温度 $\tau$ 下，专家 $e$ 的软成员资格为

$$
m_{e}(s)=\sigma\!\left(\frac{s_{e}-\theta_{B}(s)}{\tau}\right).
$$

给定目标专家分布 $q$，缓存覆盖损失（**cache-coverage loss**）为

$$
\ell_{\mathrm{cache}}(s,q)=\sum_{e=1}^{N}q_{e}\bigl(1-m_{e}(s)\bigr).
$$

我们使用完整的目标分布而非硬 Top-$K$ 标签，以保留路由边界附近的不确定性并提供密集监督。代理学习相对优先级；算法 1 和 2 强制哪些专家可以进入物理缓存。两种模式在用于构建 $s$ 的信息、目标 $q$ 以及优先级是在当前访问前还是访问后应用方面有所不同。

### 3.2 时序路由器：访问后保留

时序路由器实现访问后保留，可以作为仅更新的缓存策略独立部署。在每个 MoE 层 $l$，它将当前隐状态映射到时序专家分布：

$$
z^{T}_{t,l}=W^{T}_{l}h_{t,l},\qquad p^{T}_{t,l}=\operatorname{softmax}(z^{T}_{t,l}).
$$

时序路由器分布 $p^{T}_{t,l}$ 估计下一解码步骤的同层专家需求。我们将其与当前原生路由器分布结合，形成访问后保留优先级

$$
s^{T}_{t,l}=p^{R}_{t,l}+p^{T}_{t,l}.
$$

时序缓存损失使用下一 token 的原生路由器分布作为目标：

$$
\ell^{T}_{t,l}=\ell_{\mathrm{cache}}\!\left(s^{T}_{t,l},p^{R}_{t+1,l}\right)=\sum_{e=1}^{N}p^{R}_{t+1,l,e}\bigl(1-m_{e}(s^{T}_{t,l})\bigr).
$$

对所有有效的 token-层对求平均得到

$$
\mathcal{L}_{T}=\frac{1}{|\Omega_{T}|}\sum_{(t,l)\in\Omega_{T}}\ell^{T}_{t,l},\qquad\mathcal{L}=\mathcal{L}_{LM}+\lambda_{T}\mathcal{L}_{T},
$$

其中 $\Omega_{T}$ 包含具有有效下一 token 目标的位置，$\mathcal{L}_{LM}$ 是语言建模损失（**language-modeling loss**），$\lambda_{T}$ 控制时序缓存监督。

在推理时，$\mathcal{C}^{T}_{t,l}$ 被使用而不做主动修改。原生路由器选择 $S_{t,l}$，任何缺失的选中专家被按需加载，层正常执行。下一 token 的缓存为

$$
\mathcal{C}^{T}_{t+1,l}=\mathcal{U}_{B}\!\left(\mathcal{C}^{T}_{t,l},S_{t,l},s^{T}_{t,l}\right),
$$

其中 $\mathcal{U}_{B}$ 是算法 1 中的共享访问后操作符。它插入为当前计算按需加载的任何选中专家，并在必要时驱逐 $S_{t,l}$ 外优先级最低的驻留专家。因为每个插入的专家在当前访问后都已可用，时序路由器不引入主动传输。

**算法 1** 共享的访问后缓存更新 $\mathcal{U}_{B}$

**function** UpdateCache($\mathcal{C},S,s,B$)

   $\mathcal{C}^{+}\leftarrow\mathcal{C}$

   $\mathcal{D}\leftarrow S\setminus\mathcal{C}^{+}$ $\triangleright$ 按需加载的选中专家

  **for all** $e\in\mathcal{D}$ **do**

   **if** $|\mathcal{C}^{+}|<B$ **then**

      $\mathcal{C}^{+}\leftarrow\mathcal{C}^{+}\cup\{e\}$

   **else**

      $\mathcal{V}\leftarrow\mathcal{C}^{+}\setminus S$ $\triangleright$ 保护当前选中的专家

      $v\leftarrow\arg\min_{u\in\mathcal{V}}s_{u}$       $\mathcal{C}^{+}\leftarrow(\mathcal{C}^{+}\setminus\{v\})\cup\{e\}$

   **end if**

  **end for**

  **return** $\mathcal{C}^{+}$

**end function**

### 3.3 时空路由器：预访问细化

时空路由器在保留相同的访问后更新的同时，通过预访问空间路由器细化扩展了时序路由器。它利用因果 Transformer 执行：在目标层运行前，其因果前驱的隐状态已经可用。

在每个源位置 $(t,l)$，空间路由器计算

$$
z^{S}_{t,l}=W^{S}_{l}h_{t,l},\qquad p^{S}_{t,l}=\operatorname{softmax}(z^{S}_{t,l}),
$$

其中 $p^{S}_{t,l}$ 预测因果顺序中下一个 MoE 位置的专家需求。对于目标 $(t,l)$，定义其因果前驱为

$$
\rho(t,l)=\begin{cases}(t-1,L),&l=1,\\
(t,l-1),&l>1.\end{cases}
$$

因此，token $t$ 的第一层使用 token $t-1$ 最后一层的空间路由器输出，而每个后续层使用同一 token 前一层的输出。

目标访问前可用的时序延续优先级为

$$
a^{T}_{t,l}=p^{R}_{t-1,l}+p^{T}_{t-1,l}.
$$

时空路由器通过因果前驱的空间路由器输出增强此优先级：

$$
s^{ST}_{t,l}=a^{T}_{t,l}+p^{S}_{\rho(t,l)}.
$$

等价地，

$$
s^{ST}_{t,l}=\begin{cases}p^{R}_{t-1,l}+p^{T}_{t-1,l}+p^{S}_{t-1,L},&l=1,\\
p^{R}_{t-1,l}+p^{T}_{t-1,l}+p^{S}_{t,l-1},&l>1.\end{cases}
$$

因为 $s^{ST}_{t,l}$ 在目标访问前构建，其缓存覆盖目标是当前原生路由器分布：

$$
\ell^{ST}_{t,l}=\ell_{\mathrm{cache}}\!\left(s^{ST}_{t,l},p^{R}_{t,l}\right)=\sum_{e=1}^{N}p^{R}_{t,l,e}\bigl(1-m_{e}(s^{ST}_{t,l})\bigr),
$$

有

$$
\mathcal{L}_{ST}=\frac{1}{|\Omega_{ST}|}\sum_{(t,l)\in\Omega_{ST}}\ell^{ST}_{t,l},\qquad\mathcal{L}=\mathcal{L}_{LM}+\lambda_{ST}\mathcal{L}_{ST}.
$$

这里，$\Omega_{ST}$ 包含具有有效上一 token 同层状态和因果前驱的目标位置，$\lambda_{ST}$ 控制时空缓存监督。在推理时，完整模式从 $\mathcal{C}^{T}_{t,l}$ 开始并检查 $s^{ST}_{t,l}$ 的前 $R$ 项。非驻留候选仅在其分数高于最低优先级驻留专家时才替换它，每次插入计为一次主动加载（**proactive load**）。软 Top-$B$ 目标学习全局排序，而 Top-$R$ 过滤器限制推理时的候选集；因此 $R$ 可以在无需重新训练的情况下改变。然后原生路由器选择 $S_{t,l}$，剩余的未命中被按需加载，MoE 层执行。最后，共享的时序路由器更新构建 $\mathcal{C}^{T}_{t+1,l}$。算法 2 总结了这个生命周期。

**算法 2** 完整时空路由器在 $(t,l)$ 的推理

$\mathcal{C}^{T}_{t,l}$; $p^{R}_{t-1,l},p^{T}_{t-1,l},p^{S}_{\rho(t,l)}$; 预算 $R,B$

 $a^{T}_{t,l}\leftarrow p^{R}_{t-1,l}+p^{T}_{t-1,l}$ $s^{ST}_{t,l}\leftarrow a^{T}_{t,l}+p^{S}_{\rho(t,l)}$ $\mathcal{A}\leftarrow\operatorname{Top}_{R}(s^{ST}_{t,l})$ $\widetilde{\mathcal{C}}^{ST}_{t,l}\leftarrow\mathcal{C}^{T}_{t,l}$

**for all** $e\in\mathcal{A}$ **in descending order of** $s^{ST}_{t,l,e}$ **do**

  **if** $e\notin\widetilde{\mathcal{C}}^{ST}_{t,l}$ **then**

   **if** $|\widetilde{\mathcal{C}}^{ST}_{t,l}|<B$ **then**

      $\widetilde{\mathcal{C}}^{ST}_{t,l}\leftarrow\widetilde{\mathcal{C}}^{ST}_{t,l}\cup\{e\}$ $\triangleright$ 主动加载

   **else**

      $v\leftarrow\arg\min_{u\in\widetilde{\mathcal{C}}^{ST}_{t,l}}s^{ST}_{t,l,u}$

     **if** $s^{ST}_{t,l,e}>s^{ST}_{t,l,v}$ **then**

       $\widetilde{\mathcal{C}}^{ST}_{t,l}\leftarrow(\widetilde{\mathcal{C}}^{ST}_{t,l}\setminus\{v\})\cup\{e\}$ $\triangleright$ 主动加载

     **end if**

   **end if**

  **end if**

**end for**

从 $h_{t,l}$ 计算 $p^{R}_{t,l}$、$S_{t,l}=\operatorname{TopK}(p^{R}_{t,l})$ 和 $p^{T}_{t,l}$

按需加载 $S_{t,l}\setminus\widetilde{\mathcal{C}}^{ST}_{t,l}$ 并执行 MoE 层

 $s^{T}_{t,l}\leftarrow p^{R}_{t,l}+p^{T}_{t,l}$ $\mathcal{C}^{T}_{t+1,l}\leftarrow\textsc{UpdateCache}(\widetilde{\mathcal{C}}^{ST}_{t,l},S_{t,l},s^{T}_{t,l},B)$

**return** $\mathcal{C}^{T}_{t+1,l}$

### 3.4 训练和部署模式

这两个变体是同一缓存感知后训练框架的部署配置。主运行联合优化缓存感知目标下的所有骨干和辅助路由器参数。缓存损失中的原生路由器分布保持可微，允许目标重塑原生路由行为以及辅助优先级。仅更新模式使用 $\mathcal{L}_{T}$；完整模式使用 $\mathcal{L}_{ST}$ 一起训练时序路由器和空间路由器，无需单独的时序路由器检查点或额外的 $\mathcal{L}_{T}$ 项。仅语言模型的参考省略辅助路由器并仅优化 $\mathcal{L}_{LM}$，等价于 $sw=0$。未来或目标原生路由器分布仅在后训练期间提供教师强制监督；推理使用因果隐状态和存储的路由器输出。

仅辅助路由器的消融冻结仅语言模型的后训练骨干（包括其原生路由器），仅训练 $W^{T}$，或 $W^{T}$ 和 $W^{S}$。仅时序是标准的仅更新模式。仅空间移除时序路由器，使用 $s^{S}_{t,l}=p^{R}_{t-1,l}+p^{S}_{\rho(t,l)}$ 训练，并在推理时仅执行预访问细化。两种主模式针对不同的操作点：时序路由器避免主动加载并针对低传输量，而时空路由器花费有界的主动传输量来改善预访问覆盖率。

## 4 实验

### 4.1 实验设置

#### 数据集

我们在三个推理基准（**reasoning benchmark**）上进行评估。GSM8K 包含 7,473 个训练样本和 1,319 个测试样本，涉及需要多步算术推理的小学数学问题 [^2]。MATH 包含 7,500 个训练样本和 5,000 个测试样本，涵盖代数、几何、数论、计数与概率等竞赛级问题 [^3]。CommonsenseQA 是基于 ConceptNet 派生的多选基准，包含 9,741 个训练样本、1,221 个验证样本和 1,140 个隐藏测试问题；由于测试标签未公开，我们报告验证准确率 [^16]。

#### 骨干模型

我们使用两个开放权重的稀疏 MoE 骨干。Qwen3-30B-A3B-Instruct-2507 包含 48 层，约 30.5B 总参数和 3.3B 激活参数，每个 MoE 层有 128 个路由专家，使用 top-8 路由 [^17]。GPT-OSS-20B 包含约 21B 总参数和 3.6B 激活参数，24 层，每个 MoE 层有 32 个局部专家，使用 top-4 路由 [^1]。两个骨干使用相同的后训练和评估流程；骨干特定的缓存容量在下文指定。

#### 基线

对于缓存更新，我们与 LRU 和 LFU [^10] [^12] 以及新近度-频率策略 LRFU [^7] 进行比较。预取基线包括 SpecMD 的最少过时（Least-Stale）[^4]、ProMoE [^15]、FineMoE [^19] 和 Temporally Extended MoE [^13]。LRU、LFU 和 LRFU 在每个骨干-数据集对的匹配仅语言模型后训练骨干上运行（$\mathcal{L}=\mathcal{L}_{LM}$，或 $sw=0$，无辅助路由器）；学习型基线遵循其规定的适配方式。因此，表 1 比较的是完整的推理配置，而非相同路由轨迹上的缓存策略，因为我们的配置刻意适配了路由行为。我们对所有方法应用统一的缓存计费协议，并对每次主动插入计费。STEP 和 ST-MoE 在定性上讨论，因为它们的集成运行时或硬件评估无法直接与我们的调度器无关的传输量分析比较。

#### 实现细节

所有实验在配备 8 个加速器的节点上运行，每个加速器有 140 GB 设备内存。在主实验中，Qwen3 使用学习率 $1\times 10^{-5}$、缓存大小 20 和四个后训练轮次；GPT-OSS 使用 $5\times 10^{-6}$、缓存大小 8 和四个轮次。所有骨干和辅助路由器参数保持可训练。仅语言模型参考使用相同的数据、优化器和调度，但省略辅助路由器并仅优化 $\mathcal{L}_{LM}$（$sw=0$）。我们使用融合的 AdamW、余弦衰减、3% 预热、权重衰减 0.1、梯度裁剪 1.0、每设备批量大小 1 和 8 个梯度累积步骤。训练使用 bfloat16、TF32 和梯度检查点，不使用 LoRA 或权重量化。对于主比较和适配/路由器消融，每个配置在同一固定的五种子集中的每个种子下运行一次；表 1 和 2 报告算术平均值。我们不添加缓存特定的负载平衡损失。GSM8K 和 CommonsenseQA 的最大序列长度为 512，MATH 为 2048。我们在完整训练集上训练固定轮次，无基于验证的检查点选择。评估使用每个骨干的对话模板和任务特定的系统指令、带 KV 缓存的贪婪解码，以及 GSM8K、MATH 和 CommonsenseQA 分别为 512、1,024 和 64 个新 token 的限制；生成在 EOS 或任务预算时停止。

LRFU 使用 $\lambda=0.5$。SpecMD/最少过时使用前瞻 3 和等于缓存容量的预取预算。ProMoE 使用训练集轨迹和前瞻 3。FineMoE 使用从训练轨迹构建的 1K 条目专家映射存储、前瞻 3、缓存大小的预取预算、64 个候选，以及 Qwen3 为 8、GPT-OSS 为 4 的检索 top-$k$ 值。Temporally Extended MoE 使用缓存大小的选项集、128 维控制器和集合嵌入、复制路由器初始化及其原始损失。

每个时序路由器复制同一层的原生路由器，$W^{T}_{l}\leftarrow W^{R}_{l}$。源层 $l$ 的空间路由器预测下一个 MoE 位置并复制该目标层的原生路由器：对于 $l<L$，$W^{S}_{l}\leftarrow W^{R}_{l+1}$；对于最后到第一层的环绕，$W^{S}_{L}\leftarrow W^{R}_{1}$。我们用 $sw$ 表示缓存损失权重：时序路由器为 $\lambda_{T}$，时空路由器为 $\lambda_{ST}$。Qwen3 使用 $\tau=0.03,\;sw=0.1$，GPT-OSS 使用 $\tau=0.05,\;sw=0.01$；这些骨干特定设置在下游任务评估前固定，并在数据集间共享。主时空路由器设置分别使用细化候选预算 $R=15$ 和 $R=6$，均为缓存容量的 75%。$R$ 限制候选数，不一定是加载的专家数。表 3 是事后的 Qwen3/GSM8K 研究，为 $B\in\{12,20,30\}$ 分别训练了检查点；每个检查点在无需重新训练的情况下重放多个推理时 $R$ 值。这里，$R$ 对应 replace_lowest，$B=20,\;R=15$ 是主设置。仅辅助路由器消融冻结仅语言模型骨干（包括 $W^{R}$），仅训练 $W^{T}$，或 $W^{T}$ 和 $W^{S}$。

#### 指标

我们报告任务准确率、硬缓存命中率、负载调整命中率和专家权重传输量。准确率对 GSM8K 和 CommonsenseQA 使用精确匹配（**exact match**），对 MATH 使用符号或数值匹配。硬命中率（**hard hit rate**）是访问时已驻留的路由专家访问的比例；共享专家（如存在）被排除。预填充期间产生的缓存初始化解码，所有报告的命中率和传输量统计排除预填充并表征解码阶段行为。缓存行为通过与解码时路由同步的轨迹驱动模拟器评估；每次按需未命中或主动插入计为一次完整专家传输。令 $A$ 为路由专家访问数，$D$ 为按需未命中数，$P$ 为主动加载数，$T$ 为解码 token 数，$S_{\mathrm{exp}}$ 为一个专家的大小（MB）。我们定义

$$
\mathrm{Hit}=1-\frac{D}{A},\qquad\mathrm{AdjHit}=\frac{A-D}{A+P}=1-\frac{D+P}{A+P},\qquad\mathrm{Load/token}=\frac{(D+P)S_{\mathrm{exp}}}{T}.
$$

对于仅更新方法，$P=0$，因此调整命中率等于硬命中率并省略。对于预取方法，调整命中率是一个归一化的配套指标，惩罚主动传输量。Load/token 是主要的算法成本，因为它直接计算专家权重传输量；这两个指标都不建模传输-计算重叠或墙上时钟延迟。
### 4.2 主要结果

<table><tbody><tr><td rowspan="2">方法</td><td rowspan="2">决策可用性</td><td rowspan="2">模型</td><td rowspan="2">新增参数</td><td colspan="4">GSM8K</td><td colspan="4">MATH</td><td colspan="4">CommonsenseQA</td></tr><tr><td>准确率</td><td>命中率</td><td>调整命中率</td><td>传输量</td><td>准确率</td><td>命中率</td><td>调整命中率</td><td>传输量</td><td>准确率</td><td>命中率</td><td>调整命中率</td><td>传输量</td></tr><tr><td colspan="16">仅缓存更新方法</td></tr><tr><td rowspan="2">MoE / LRU</td><td rowspan="2">前一 token</td><td>Qwen3</td><td>–</td><td>85.44</td><td>61.19</td><td>–</td><td>1407</td><td>58.22</td><td>64.30</td><td>–</td><td>1294</td><td>87.39</td><td>56.44</td><td>–</td><td>1579</td></tr><tr><td>GPT-OSS</td><td>–</td><td>61.87</td><td>65.58</td><td>–</td><td>1645</td><td>43.74</td><td>67.15</td><td>–</td><td>1569</td><td>84.68</td><td>65.10</td><td>–</td><td>1668</td></tr><tr><td rowspan="2">MoE / LFU</td><td rowspan="2">前一 token</td><td>Qwen3</td><td>–</td><td>85.44</td><td>59.99</td><td>–</td><td>1450</td><td>58.22</td><td>63.00</td><td>–</td><td>1341</td><td>87.39</td><td>58.27</td><td>–</td><td>1512</td></tr><tr><td>GPT-OSS</td><td>–</td><td>61.87</td><td>68.63</td><td>–</td><td>1460</td><td>43.74</td><td>65.37</td><td>–</td><td>1654</td><td>84.68</td><td>69.29</td><td>–</td><td>1467</td></tr><tr><td rowspan="2">MoE / LRFU</td><td rowspan="2">前一 token</td><td>Qwen3</td><td>–</td><td>85.44</td><td>62.67</td><td>–</td><td>1353</td><td>58.22</td><td>64.29</td><td>–</td><td>1294</td><td>87.39</td><td>57.89</td><td>–</td><td>1526</td></tr><tr><td>GPT-OSS</td><td>–</td><td>61.87</td><td>69.55</td><td>–</td><td>1435</td><td>43.74</td><td>68.66</td><td>–</td><td>1497</td><td>84.68</td><td>68.34</td><td>–</td><td>1513</td></tr><tr><td rowspan="2">时序路由器</td><td rowspan="2">前一 token</td><td>Qwen3</td><td>12.6M</td><td>85.44</td><td>73.13</td><td>–</td><td>974</td><td>57.82</td><td>75.00</td><td>–</td><td>906</td><td>86.16</td><td>91.61</td><td>–</td><td>304</td></tr><tr><td>GPT-OSS</td><td>2.2M</td><td>63.99</td><td>72.84</td><td>–</td><td>1297</td><td>43.74</td><td>71.84</td><td>–</td><td>1345</td><td>85.83</td><td>71.54</td><td>–</td><td>1360</td></tr><tr><td colspan="16">预取方法</td></tr><tr><td rowspan="2">Least-Stale (SpecMD)</td><td rowspan="2">前一 token</td><td>Qwen3</td><td>–</td><td>85.44</td><td>68.52</td><td>31.12</td><td>5496</td><td>58.22</td><td>70.02</td><td>31.55</td><td>5505</td><td>87.39</td><td>67.56</td><td>30.17</td><td>5667</td></tr><tr><td>GPT-OSS</td><td>–</td><td>61.87</td><td>70.07</td><td>35.59</td><td>6058</td><td>43.74</td><td>72.29</td><td>37.03</td><td>5873</td><td>84.68</td><td>71.51</td><td>36.91</td><td>5839</td></tr><tr><td rowspan="2">ProMoE</td><td rowspan="2">前一层</td><td>Qwen3</td><td>96.0M</td><td>85.44</td><td>89.38</td><td>64.38</td><td>1792</td><td>58.22</td><td>88.09</td><td>64.21</td><td>1779</td><td>87.39</td><td>85.38</td><td>60.71</td><td>2003</td></tr><tr><td>GPT-OSS</td><td>48.0M</td><td>61.87</td><td>93.54</td><td>67.94</td><td>2109</td><td>43.74</td><td>91.16</td><td>68.19</td><td>2032</td><td>84.68</td><td>92.95</td><td>67.78</td><td>2111</td></tr><tr><td rowspan="2">FineMoE</td><td rowspan="2">前一层</td><td>Qwen3</td><td>–</td><td>85.44</td><td>76.67</td><td>54.84</td><td>2288</td><td>58.22</td><td>71.45</td><td>51.41</td><td>2447</td><td>87.39</td><td>74.08</td><td>51.40</td><td>2538</td></tr><tr><td>GPT-OSS</td><td>–</td><td>61.87</td><td>85.63</td><td>65.02</td><td>2201</td><td>43.74</td><td>71.96</td><td>50.40</td><td>3384</td><td>84.68</td><td>75.49</td><td>53.08</td><td>3188</td></tr><tr><td rowspan="2">Temporally- Extended MoE</td><td rowspan="2">当前层</td><td>Qwen3</td><td>52.0M</td><td>81.50</td><td>100.00</td><td>52.34</td><td>3299</td><td>51.04</td><td>100.00</td><td>49.58</td><td>3685</td><td>84.36</td><td>100.00</td><td>58.77</td><td>2543</td></tr><tr><td>GPT-OSS</td><td>23.0M</td><td>60.27</td><td>100.00</td><td>52.78</td><td>4275</td><td>43.22</td><td>100.00</td><td>57.40</td><td>3546</td><td>64.29</td><td>100.00</td><td>62.61</td><td>2853</td></tr><tr><td rowspan="2">时空路由器</td><td rowspan="2">前一层</td><td>Qwen3</td><td>25.2M</td><td>83.40</td><td>90.62</td><td>69.03</td><td>1474</td><td>57.66</td><td>88.40</td><td>65.36</td><td>1698</td><td>84.11</td><td>95.56</td><td>78.74</td><td>935</td></tr><tr><td>GPT-OSS</td><td>4.4M</td><td>64.52</td><td>85.68</td><td>58.81</td><td>2951</td><td>42.46</td><td>89.12</td><td>63.53</td><td>2625</td><td>84.60</td><td>90.26</td><td>71.30</td><td>1736</td></tr></tbody></table>

表 1：Qwen3 和 GPT-OSS 上的主要结果。LRU、LFU 和 LRFU 使用匹配的纯语言模型后训练骨干（$sw=0$）。决策可用性（Decision Availability）是指所有缓存决策输入准备就绪的最早时间点，对于预取方法，加载可以在此时开始；前一 token（Prev. token）比前一层（Prev. layer）提供更多潜在的重叠机会，而当前层（Curr. layer）则没有跨层前瞻能力。对于我们的完整模式，因果顺序包括从 token $t-1$ 的第 $L$ 层到 token $t$ 的第 1 层的环绕。新增参数（Added Params.）仅计算新的推理时模型参数；外部存储不包括在内。准确率（Acc.）、命中率（Hit）和调整命中率（Adj. Hit）为百分比；传输量（Load）为每解码 token 的 MB 数。数值为五次随机种子的平均值。粗体和下划线分别标记每个类别、骨干、任务和指标内的最佳和次优结果。

表 1 比较了两个骨干模型和所有任务上的完整推理配置。经典策略使用匹配的纯语言模型后训练检查点（$sw=0$）；缓存感知配置有意地适配路由行为，因此不需要共享相同的轨迹。我们分别讨论仅更新和预取方法：前者不产生主动传输量，而后者可能花费主动加载以提高预访问覆盖率。

#### 仅更新的缓存保留

时序路由器持续优于纯语言模型替换配置。在 Qwen3 上，它在所有三个任务上都达到了最高命中率和最低传输量。相对于最强的经典命中率基线，增益分别为 GSM8K 上 10.46 个点、MATH 上 10.70 个点和 CommonsenseQA 上 33.34 个点，而传输量则从 1353 降至 974、从 1294 降至 906、从 1512 降至 304 MB/token。在 GPT-OSS 上，它也在三个任务上领先所有仅更新方法，同时仅增加 2.2M 推理时参数。

#### 启用预取的缓存细化

传输量是主要的流量指标，而调整命中率提供了一个归一化视图，同时也惩罚主动传输。在 Qwen3 上，时空路由器在所有三个任务上都达到了最佳调整命中率和最低传输量。相对于 ProMoE，它将调整命中率提高了 1.15–18.03 个点，并将流量降低了 4.6–53.3%。GPT-OSS 上的结果因任务而异：它在 CommonsenseQA 上排名第一，在 MATH 上排名第二，而在 GSM8K 上的负载调整效率较低，但达到了最高的 GSM8K 准确率。

#### 操作模式之间的关系

时空路由器并非旨在取代时序路由器。时序路由器在所有六个骨干–数据集设置中都具有更低的总传输量，因为它不引入主动传输；完整模式花费有界的主动流量以获得更高的预访问硬命中率和更早的专家可用性。

#### 参数和准确率权衡

完整方法在 Qwen3 上增加 25.2M 推理时参数，在 GPT-OSS 上增加 4.4M，仅占模型大小开销的 0.083% 和 0.021%；ProMoE 增加 96.0M 和 48.0M。FineMoE 不添加可训练预测器，但依赖外部专家映射存储。准确率保持广泛竞争力；第 5 节分析了由此产生的质量–效率权衡。

最后，完美的原始命中率不足以证明高效预取。Temporally Extended MoE 通过将路由约束到其维护的选项集来达到 100% 硬命中率，但其调整命中率、传输量和任务准确率可能明显不利。这促使采用主动加载感知指标，而不是仅凭原始命中率。

## 5 分析与讨论

<table><tbody><tr><td colspan="4">时序路由器   </td><td colspan="5">时空路由器</td></tr><tr><td>设置</td><td>准确率</td><td>命中率</td><td>传输量   </td><td>设置</td><td>准确率</td><td>低 <math><semantics><mi>R</mi> <annotation>R</annotation></semantics></math> 命中 / 调整 / 传输量</td><td>中 <math><semantics><mi>R</mi> <annotation>R</annotation></semantics></math> 命中 / 调整 / 传输量</td><td>完整 <math><semantics><mrow><mi>R</mi> <mo>=</mo> <mi>B</mi></mrow> <annotation>R=B</annotation></semantics></math> 命中 / 调整 / 传输量</td></tr><tr><td>MoE / LRU</td><td>85.44</td><td>61.19</td><td>1406.50   </td><td>MoE / LRU</td><td>85.44</td><td>61.19</td><td>–</td><td>1406.50</td></tr><tr><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.1</mn></mrow> <annotation>sw=0.1</annotation></semantics></math> 仅辅助</td><td>85.44 (=0.00)</td><td>63.01 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 1.82)</td><td>1340.71 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 65.79)   </td><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.1</mn></mrow> <annotation>sw=0.1</annotation></semantics></math> 仅辅助</td><td>85.44 (=0.00)</td><td>67.44 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 6.25)</td><td>62.53 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 1.34)</td><td>1747.59 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 341.09)</td></tr><tr><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.1</mn></mrow> <annotation>sw=0.1</annotation></semantics></math> 仅时序</td><td>85.44 (=0.00)</td><td>73.13 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 11.94)</td><td>973.86 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 432.64)   </td><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.1</mn></mrow> <annotation>sw=0.1</annotation></semantics></math> 仅空间</td><td>83.24 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 2.20)</td><td>93.04 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 31.85)</td><td>66.94 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 5.75)</td><td>1665.51 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 259.01)</td></tr><tr><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.1</mn></mrow> <annotation>sw=0.1</annotation></semantics></math></td><td>85.44 (=0.00)</td><td>73.13 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 11.94)</td><td>973.86 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 432.64)   </td><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.1</mn></mrow> <annotation>sw=0.1</annotation></semantics></math></td><td>83.40 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 2.04)</td><td>90.62 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 29.43)</td><td>69.03 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 7.84)</td><td>1474.00 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 67.50)</td></tr><tr><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.3</mn></mrow> <annotation>sw=0.3</annotation></semantics></math></td><td>84.99 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 0.45)</td><td>79.02 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 17.83)</td><td>760.30 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 646.20)   </td><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.3</mn></mrow> <annotation>sw=0.3</annotation></semantics></math></td><td>83.47 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 1.97)</td><td>93.67 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 32.48)</td><td>73.42 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 12.23)</td><td>1229.04 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 177.46)</td></tr><tr><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.5</mn></mrow> <annotation>sw=0.5</annotation></semantics></math></td><td>82.56 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 2.88)</td><td>81.98 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 20.79)</td><td>653.07 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 753.43)   </td><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>0.5</mn></mrow> <annotation>sw=0.5</annotation></semantics></math></td><td>81.80 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 3.64)</td><td>95.01 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 33.82)</td><td>75.66 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 14.47)</td><td>1107.47 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 299.03)</td></tr><tr><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>1.0</mn></mrow> <annotation>sw=1.0</annotation></semantics></math></td><td>79.15 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 6.29)</td><td>85.31 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 24.12)</td><td>532.33 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 874.17)   </td><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>1.0</mn></mrow> <annotation>sw=1.0</annotation></semantics></math></td><td>81.35 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 4.09)</td><td>96.34 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 35.15)</td><td>78.00 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 16.81)</td><td>985.16 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 421.34)</td></tr><tr><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>2.0</mn></mrow> <annotation>sw=2.0</annotation></semantics></math></td><td>74.60 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 10.84)</td><td>88.44 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 27.25)</td><td>418.89 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 987.61)   </td><td><math><semantics><mrow><mrow><mi>s</mi> <mo></mo><mi>w</mi></mrow> <mo>=</mo> <mn>2.0</mn></mrow> <annotation>sw=2.0</annotation></semantics></math></td><td>76.50 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 8.94)</td><td>97.41 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 36.22)</td><td>79.67 (<math><semantics><mo>↑</mo> <annotation>\uparrow</annotation></semantics></math> 18.48)</td><td>900.91 (<math><semantics><mo>↓</mo> <annotation>\downarrow</annotation></semantics></math> 505.59)</td></tr></tbody></table>

表 2：Qwen3/GSM8K 上的消融研究。MoE/LRU 是纯语言模型参考（$sw=0$）；仅辅助（auxiliary-only）冻结骨干模型。仅时序（Temporal-only）是标准时序路由器，而仅空间（Spatio-only）移除时序路由器并仅执行预访问细化。仅用 $sw$ 标注的行联合更新骨干和辅助路由器。指标为百分比，传输量除外（MB/token）；括号内给出相对 MoE/LRU 的变化。数值为五次随机种子的平均值。红色标记更高命中率或更低流量；蓝色标记更低准确率或更高流量。

<table><tbody><tr><td rowspan="2"><math><semantics><mi>B</mi> <annotation>B</annotation></semantics></math></td><td colspan="3">时序路由器   </td><td colspan="4">时空路由器</td></tr><tr><td>准确率</td><td>命中率</td><td>传输量   </td><td>准确率</td><td>低 <math><semantics><mi>R</mi> <annotation>R</annotation></semantics></math> 命中 / 调整 / 传输量</td><td>中 <math><semantics><mi>R</mi> <annotation>R</annotation></semantics></math> 命中 / 调整 / 传输量</td><td>完整 <math><semantics><mrow><mi>R</mi> <mo>=</mo> <mi>B</mi></mrow> <annotation>R=B</annotation></semantics></math> 命中 / 调整 / 传输量</td></tr><tr><td>12</td><td>84.46</td><td>62.91</td><td>1344   </td><td>85.44</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>4</mn></mrow> <annotation>R=4</annotation></semantics></math> 66.53 / 63.56 / 1382</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>8</mn></mrow> <annotation>R=8</annotation></semantics></math> 73.92 / 65.12 / 1435</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>12</mn></mrow> <annotation>R=12</annotation></semantics></math> 80.79 / 60.63 / 1901</td></tr><tr><td>20</td><td>85.44</td><td>73.13</td><td>974   </td><td>83.40</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>8</mn></mrow> <annotation>R=8</annotation></semantics></math> 81.84 / 74.51 / 1015</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>15</mn></mrow> <annotation>R=15</annotation></semantics></math> 90.62 / 69.03 / 1474</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>20</mn></mrow> <annotation>R=20</annotation></semantics></math> 93.49 / 57.93 / 2461</td></tr><tr><td>30</td><td>85.37</td><td>80.00</td><td>725   </td><td>83.85</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>8</mn></mrow> <annotation>R=8</annotation></semantics></math> 86.14 / 80.40 / 761</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>20</mn></mrow> <annotation>R=20</annotation></semantics></math> 95.11 / 71.14 / 1398</td><td><math><semantics><mrow><mi>R</mi> <mo>=</mo> <mn>30</mn></mrow> <annotation>R=30</annotation></semantics></math> 97.23 / 53.39 / 3077</td></tr></tbody></table>

表 3：Qwen3/GSM8K 上对缓存容量 $B$ 和细化候选预算 $R$（replace_lowest）的敏感性分析；主设置为 $B=20,\;R=15$。每个时空路由器单元格在命中率/调整命中率/传输量上方列出 $R$ 值。对于每个固定的 $B$，所有 $R$ 值重放相同的检查点并共享准确率；时序路由器没有 $R$ 参数。指标为百分比，传输量除外（MB/token）。

#### 适配范围的影响

表 2 将缓存感知训练与匹配的纯语言模型参考进行比较。在 $sw=0.1$ 时，仅辅助训练保留基线准确率，因为骨干和执行的 Top-K 路由保持固定，但缓存增益有限：时序路由器达到 63.01% 硬命中率和 1340.71 MB/token，而完整模式达到 67.44% 硬命中率和 62.53% 调整命中率，传输量为 1747.59 MB/token。联合后训练显著更强。时序路由器达到 73.13% 硬命中率和 973.86 MB/token，准确率不变；完整模式达到 90.62% 硬命中率和 69.03% 调整命中率，准确率降低 2.04 个点。

这些结果显示了缓存感知联合适配的价值：仅辅助路由器产生有限增益，而将它们与骨干一起适配则产生更好的缓存操作点。纯语言模型和仅辅助控制将普通语言模型后训练与缓存感知适配分离，但不将增益归因于某一参数子集。

#### 路由器组合的影响

仅时序（Temporal-only）是 $sw=0.1$ 时的标准时序路由器，为直接比较而重复，而非单独训练。仅空间（Spatio-only）移除 $p^{T}$，使用 $s^{S}_{t,l}=p^{R}_{t-1,l}+p^{S}_{\rho(t,l)}$ 进行训练，并禁用学习的访问后保留。在相同权重下，其硬命中率超过完整模式（93.04% 对 90.62%），显示在此设置下更好的即时预访问覆盖。然而，没有时序延续更新，每次学习的替换都发生在预取期间。因此，仅空间模式具有更低的调整命中率（66.94% 对 69.03%）和更高的传输量（1665.51 对 1474.00 MB/token），因此尽管原始命中率更高，其整体流量效率更差。

#### 主动细化下的流量计算

在 $sw=0.1$ 时，仅辅助完整模式、仅空间模式和联合适配完整模式相比 MoE/LRU 的传输量分别增加 341.09、259.01 和 67.50 MB/token，尽管硬命中率更高。因为每次主动插入都被计费，当预取超过它们移除的按需未命中时，流量会上升。异步运行时可能隐藏部分流量，但我们报告传输字节数而非延迟。表 3 检查了 $B$ 和 $R$ 如何控制这一权衡。

#### 缓存容量和细化预算的影响

表 3 将内存容量 $B$ 与预取激进度 $R$ 分离。对于时序路由器，将 $B$ 从 12 增加到 30 可将硬命中率从 62.91% 提高到 80.00%，并将传输量从 1344 降至 725 MB/token，而准确率保持在一个点以内。在通用推理预算 $R=8$ 时，时空路由器同样将硬命中率和调整命中率从 73.92% 和 65.12% 提高到 86.14% 和 80.40%，而传输量从 1435 降至 761 MB/token。因此两种模式都将增加的缓存驻留转化为更低的传输需求。由于每个 $B$ 使用单独训练的检查点，跨 $B$ 比较针对缓存行为而非训练控制的准确率。

在固定 $B$ 时，增加 $R$ 单调改善原始命中率但可能过度预取。对于 $B=20$，从 $R=8$ 移动到 15 和 20 将硬命中率从 81.84% 提高到 90.62% 和 93.49%，但调整命中率从 74.51% 降至 69.03% 和 57.93%，传输量从 1015 增加到 1474 和 2461 MB/token。在 $B=12$ 和 30 时也是相同模式：$R=B$ 给出最高原始命中率但最弱的负载调整效率。因此，$R$ 控制覆盖–流量权衡。主设置 $B=20,R=15$ 偏向预访问覆盖，而较小预算提供更低流量的部署点。因此应结合主动加载感知指标来解释原始命中率。

#### 缓存损失权重的影响

接下来我们在 Qwen3 的 GSM8K 上改变 $sw$。这是事后敏感性分析；表 1 中特定于骨干的值在下游任务评估之前固定，并在数据集间共享。对于时序路由器，增加 $sw$ 将硬命中率从 73.13% 提高到 88.44%，并将传输量从 973.86 降至 418.89 MB/token。相对于 MoE/LRU，这对应于 11.94–27.25 个点的增益和 432.64–987.61 MB/token 的流量降低。增益伴随着准确率损失的增加：$sw=0.1$ 保留基线准确率，$sw=0.3$ 损失 0.45 个点，$sw=2.0$ 损失 10.84 个点。

对于时空路由器，更强的监督将硬命中率从 90.62% 提高到 97.41%，调整命中率从 69.03% 提高到 79.67%。从 $sw=0.3$ 开始，降低的按需流量超过预取插入带来的主动流量：相对于 MoE/LRU，$sw=0.1$ 将传输量增加 67.50 MB/token，而 $sw=0.3$ 和 $sw=2.0$ 分别降低 177.46 和 505.59 MB/token。准确率在 $sw=0.1$ 和 $sw=0.3$ 时下降 1.97–2.04 个点，在 $sw=2.0$ 时下降 8.94 个点。总体而言，$sw$ 控制质量–流量权衡：适度值捕获大量缓存局部性，而大值在牺牲任务质量的代价下过度优化传输效率。

![参考说明](imgs/img-001-expert_usage_heatmap1_0-1.png)

(a) 时序，sw=0.1

(a) 有效专家数

(b) 熵

(c) 最大频率

(d) Top-8 质量

图 3：专家使用集中度与缓存损失权重的关系，在 MoE 层上平均；Base 表示纯语言模型参考。有效专家数等于 $\exp(\mathrm{entropy})$；最大频率和 top-8 质量衡量最常用的专家和八个最常用的专家。更高的最大频率或 top-8 质量以及更低的熵或有效专家数表示更大的集中度。

#### 专家使用集中度的影响

图 2 显示了两种模式的原生专家使用频率。随着 $sw$ 增加，更少的专家接收更多路由的 token。辅助路由器不替代原生 Top-K 选择，但联合后训练可以重塑它。这种集中度与更好的缓存局部性一致，但不是时序稳定性的证明。

图 3 量化了这一趋势。对于时序路由器，将 $sw$ 从 0.1 增加到 2.0 将最大专家频率从 6.82% 提高到 9.40%，top-8 质量从 36.76% 提高到 48.56%，而熵从 3.96 降至 3.51，有效专家数从 53.41 降至 34.54。时空路由器向同一方向变化，最大频率从 6.73% 上升到 8.71%，top-8 质量从 35.63% 上升到 45.22%，但曲线更平缓。结合仅辅助消融，这些结果与联合后训练产生更兼容缓存的路由分布一致；它们描述聚合模型行为，而非某一参数子集或两个辅助路由器的单独命中的贡献。

这些观察澄清了质量–流量权衡：适度监督在保留路由多样性的同时改善驻留，而过度监督集中流量并与更低任务准确率相关。

## 6 相关工作

#### 高效 LLM 和 MoE 服务

大模型服务促使了关于内存管理、卸载和并行执行的研究。FlexGen [^14] 和 vLLM/PagedAttention [^6] 通过张量放置、KV 缓存管理和批处理来降低内存压力。MoE 系统还需要管理大型、稀疏、动态选择的专家权重。DeepSpeed-MoE [^11] 和 Tutel [^5] 优化并行执行，而 MoE-Infinity [^18] 通过跟踪、缓存和预取来针对卸载。这些系统优化服务基底；我们的方法学习模型侧缓存优先级，而不规定调度或硬件实现。

#### 专家缓存和预取

专家缓存建立在经典替换算法之上。LRU 和 LFU 使用最近性和频率，而 LRFU 使用衰减分数在两者之间插值 [^10] [^12] [^7]。这些策略是免训练的，但无法学习特定于任务或模型的重用。MoE 特定方法使用更丰富的信号：Least-Stale 依赖陈旧访问信息 [^4]，ProMoE 训练基于激活的预测器 [^15]，FineMoE 检索专家映射 [^19]，而 Temporally Extended MoE 学习是否保留或切换层级专家集 [^13]。相关系统还研究分布式 MoE 推理的无服务器放置和推测调度 [^20] [^8]。

#### 时空专家预取

STEP 提出自适应时空专家预取 [^9]，而 ST-MoE 结合了分析的跨层和连续 token 相关性与基于表的预测和可重构硬件 [^21]。两者都强调推理时预测或系统支持。我们的方法则通过后训练学习模型内缓存优先级，保留原生 Top-K 规则，并支持仅更新保留和有界预访问细化。由于它们报告的延迟反映集成的运行时或硬件流水线，我们在质量上比较设计，而不是针对我们的调度器独立流量指标进行比较。

## 7 结论

我们提出了一个用于内存受限 MoE 推理中专家缓存管理的缓存感知后训练框架。时序路由器执行仅更新保留，而时空路由器添加有界预访问细化；两者都保留原生推理时 Top-K 规则。在两个骨干和三个基准测试中，所提出的配置改善了缓存覆盖并降低了解码阶段流量，最多仅增加 0.083% 的推理时参数。仅辅助训练产生有限增益，而联合后训练则显著更强。仅空间细化提高原始命中率，但在没有时序更新的情况下会产生更多主动流量。最后，缓存和权重扫描显示 $B$、$R$ 和 $sw$ 控制内存、预访问覆盖、流量和质量。
## 局限性

本工作研究的是算法层面的缓存管理，而非端到端的服务栈。Load/token 指标模拟了解码阶段的传输量；实际的延迟和吞吐量还取决于调度、传输-计算重叠、带宽和批处理。由于预填充阶段的传输量被排除在外，但其缓存初始化了解码过程，因此我们的指标表征的是解码阶段而非请求级别的效率，并不意味着端到端的加速。

主要实验更新了完整的骨干模型，因此该方法在推理时有较小的模型规模开销，但需要完整模型的后训练。仅辅助路由器的消融实验表明新路由器本身是不够的，但该实验并未将原生路由器的适配与其他骨干变化隔离开来。完整的基准测试套件对每个骨干使用一个主要的缓存容量；缓存容量敏感性分析仅限于 Qwen3/GSM8K。表 1 和表 2 对相同的五个固定种子取平均，而表 3 在三个推理时 $R$ 值上重放每个时空路由器检查点。

我们专注于学术推理基准和纯 MoE 模型。更广泛的工作负载、内存预算、预训练设置以及混合密集-稀疏架构仍是未来的工作。缓存感知适配也会使路由更加集中，这可能改善局部性但会损害专家并行的负载均衡。

最后，基线方法是在不同的任务定义和系统假设下开发的。我们在统一的缓存设置下复现了它们的算法，并对齐了主动加载的成本计算，但在其他内存层次结构或运行时策略下，相对性能可能会发生变化。

[^1]: S. Agarwal, L. Ahmad, J. Ai, S. Altman, A. Applebaum, E. Arbus, R. K. Arora, Y. Bai, B. Baker, H. Bao, et al. Gpt-oss-120b & gpt-oss-20b model card. arXiv preprint arXiv:2508.10925. Cited by: §4.1.

[^2]: K. Cobbe, V. Kosaraju, M. Bavarian, M. Chen, H. Jun, L. Kaiser, M. Plappert, J. Tworek, J. Hilton, R. Nakano, et al. Training verifiers to solve math word problems. arXiv preprint arXiv:2110.14168. Cited by: §4.1.

[^3]: D. Hendrycks, C. Burns, S. Kadavath, A. Arora, S. Basart, E. Tang, D. Song, and J. Steinhardt Measuring mathematical problem solving with the math dataset. arXiv preprint arXiv:2103.03874. Cited by: §4.1.

[^4]: D. Hoang, A. Jaiswal, M. Samragh, and M. Cho SpecMD: a comprehensive study on speculative expert prefetching. arXiv preprint arXiv:2602.03921. Cited by: §1, §4.1, §6.

[^5]: C. Hwang, W. Cui, Y. Xiong, Z. Yang, Z. Liu, H. Hu, Z. Wang, R. Salas, J. Jose, P. Ram, et al. Tutel: adaptive mixture-of-experts at scale. Proceedings of Machine Learning and Systems 5, pp. 269–287. Cited by: §6.

[^6]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. Gonzalez, H. Zhang, and I. Stoica Efficient memory management for large language model serving with pagedattention. In Proceedings of the 29th symposium on operating systems principles, pp. 611–626. Cited by: §6.

[^7]: D. Lee, J. Choi, J. Kim, S. H. Noh, S. L. Min, Y. Cho, and C. S. Kim LRFU: a spectrum of policies that subsumes the least recently used and least frequently used policies. IEEE transactions on Computers 50 (12), pp. 1352–1361. Cited by: §1, §4.1, §6.

[^8]: Y. Li, P. Zheng, S. Chen, Z. Xu, Y. Lai, Y. Du, and Z. Wang Speculative moe: communication efficient parallel moe inference with speculative token and expert pre-scheduling. arXiv preprint arXiv:2503.04398. Cited by: §6.

[^9]: F. Liu, N. Yang, Z. Wang, C. Guan, H. Li, Y. Feng, L. Lu, X. Li, S. Yang, J. Wang, L. Qu, L. Jiang, and H. Guan STEP: adaptive spatio-temporal expert prefetching for low-latency and memory-efficient moe inference. In 2026 ACM/IEEE 53rd Annual International Symposium on Computer Architecture (ISCA), Vol., pp. 1336–1350. Cited by: §1, §6.

[^10]: R. L. Mattson, J. Gecsei, D. R. Slutz, and I. L. Traiger Evaluation techniques for storage hierarchies. IBM Systems journal 9 (2), pp. 78–117. Cited by: §1, §4.1, §6.

[^11]: S. Rajbhandari, C. Li, Z. Yao, M. Zhang, R. Y. Aminabadi, A. A. Awan, J. Rasley, and Y. He Deepspeed-moe: advancing mixture-of-experts inference and training to power next-generation ai scale. In International conference on machine learning, pp. 18332–18346. Cited by: §6.

[^12]: J. T. Robinson and M. V. Devarakonda Data cache management using frequency-based replacement. In Proceedings of the 1990 ACM SIGMETRICS conference on Measurement and modeling of computer systems, pp. 134–142. Cited by: §1, §4.1, §6.

[^13]: Z. Shen and P. Henderson Temporally extended mixture-of-experts models. arXiv preprint arXiv:2604.20156. Cited by: §1, §4.1, §6.

[^14]: Y. Sheng, L. Zheng, B. Yuan, Z. Li, M. Ryabinin, B. Chen, P. Liang, C. Ré, I. Stoica, and C. Zhang Flexgen: high-throughput generative inference of large language models with a single gpu. In International Conference on Machine Learning, pp. 31094–31116. Cited by: §6.

[^15]: X. Song, Z. Zhong, R. Chen, and H. Chen Promoe: fast moe-based llm serving using proactive caching. arXiv preprint arXiv:2410.22134. Cited by: §1, §4.1, §6.

[^16]: A. Talmor, J. Herzig, N. Lourie, and J. Berant Commonsenseqa: a question answering challenge targeting commonsense knowledge. In Proceedings of the 2019 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, Volume 1 (Long and Short Papers), pp. 4149–4158. Cited by: §4.1.

[^17]: Q. Team Qwen3 technical report. External Links: 2505.09388, [Link](https://arxiv.org/abs/2505.09388) Cited by: §4.1.

[^18]: L. Xue, Y. Fu, Z. Lu, L. Mai, and M. Marina Moe-infinity: offloading-efficient moe model serving. arXiv e-prints, pp. arXiv–2401. Cited by: §1, §6.

[^19]: H. Yu, X. Cui, H. Zhang, H. Wang, and H. Wang Taming latency-memory trade-off in moe-based LLM serving via fine-grained expert offloading. In Proceedings of the 21st European Conference on Computer Systems, EuroSys 2026, McEwan Hall/The University of Edinburgh, Edinburgh, Scotland, UK, April 27-30, 2026, A. Barbalace, L. Mai, R. Geambasu, and P. R. Pietzuch (Eds.), pp. 176–191. Cited by: §1, §4.1, §6.

[^20]: H. Yu, B. Ouyang, S. He, A. Li, and H. Wang MoEless: efficient moe llm serving via serverless computing. arXiv preprint arXiv:2603.06350. Cited by: §6.

[^21]: Y. Zhao, R. Bunescu, A. Louri, A. Karanth, and K. Wang A spatio-temporal expert prefetching framework for efficient moe-based llm inference. External Links: 2606.15453 Cited by: §1, §6.
