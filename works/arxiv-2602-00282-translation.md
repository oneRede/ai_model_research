---
title: "通过近似下层响应求解约束双层强化学习"
sourceTitle: "Constrained Bilevel Reinforcement Learning via Approximate Lower-Level Responses"
sourceUrl: "https://arxiv.org/abs/2602.00282"
requestedUrl: "https://arxiv.org/abs/2602.00282"
sourceAuthor: "Naman Saxena、Vaneet Aggarwal"
author: "Naman Saxena、Vaneet Aggarwal"
publishDate: "2026-11-12"
arxivId: "2602.00282"
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-translate refined（LaTeX 源包全文重建 → 分析 → 全文逐段翻译 → 复核 → 润色）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-16"
tags:
  - 约束强化学习
  - 双层优化
  - 超梯度
  - 样本复杂度
  - 安全对齐
  - 原对偶策略优化
pipelineRunId: "20261116-arxiv-2602-00282"
pipelineSource: "translate/20261116-arxiv-2602-00282/works-ready/arxiv-2602-00282-translation.md"
sourceFigureCount: 0
wordCount: 23218
---

# 通过近似下层响应求解约束双层强化学习

**作者**：Naman Saxena、Vaneet Aggarwal（Purdue University，West Lafayette, IN 47907, USA）

**原文**：arXiv:2602.00282v2 [cs.LG]，2026-11-12（v1 提交于 2026-01-30）｜许可：CC BY 4.0

## 摘要

我们研究约束双层强化学习，其中下层问题是一个带有一般参数化策略的约束马尔可夫决策过程。下层解映射可以是集值的，且不必关于上层变量 Lipschitz 连续，因此标准的超梯度分析并不适用。为此，我们把上层目标定义为：固定随机下层算法所返回策略的上层损失期望——我们称之为**近似响应**。该目标即使在下层解不唯一时也良定义。为计算其梯度，我们对下层训练过程中使用的奖励与约束取值做随机化处理而不改变其均值，使上层变量仅通过已知概率影响训练。由此得到上层目标梯度的一个**无偏估计**，且无需对下层更新做微分。我们建立了下层的奖励保证与可行性保证、上层的平稳性，以及跨两层的总样本复杂度 $\widetilde{\mathcal{O}}(\delta_\ell^{-6}\epsilon_o^{-2})$，其中 $\delta_\ell$ 是下层精度、$\epsilon_o$ 是上层平稳性误差。取 $\delta_\ell=\epsilon_o=\epsilon$ 时，总样本复杂度为 $\widetilde{\mathcal{O}}(\epsilon^{-8})$。

## 1 引言

双层优化为这样一类学习与决策问题提供了自然的框架：其中一个上层决策影响着一个嵌套的学习或控制问题。在强化学习（RL）中，这种结构出现在超参数优化、元学习、奖励设计、逆 RL 以及基于偏好的学习里。我们研究其中更具挑战性的设定——**约束双层 RL**：下层策略还必须满足安全性、资源、公平性或性能方面的约束，而上层变量会修改一个下层约束马尔可夫决策过程（CMDP）的奖励或约束设定。

这一设定涵盖若干实际问题。在基于人类反馈的安全对齐中，上层基于"在成本预算约束下最大化所学奖励的策略"上的人类偏好，来拟合奖励模型与安全成本模型，从而把策略对齐式的奖励学习 [Chakraborty et al., 2024] 与 Safe RLHF 的约束形式 [Dai et al., 2024] 结合起来。在逆约束 RL 中，上层推断一个未知约束，使得由此得到的约束最优策略与专家示范相符 [Scobee et al., 2020; Malik et al., 2021]。在约束奖励设计中，上层选择奖励参数以改善设计者指定的目标，而下层智能体在固定的安全或资源约束下优化由此得到的奖励。附录 E.1.3 用我们的记号逐一陈述了这些例子。

在上述每个问题中，当策略为一般参数化时，计算上层梯度都格外困难，因为它要求下层解映射关于上层变量 Lipschitz 连续。现有的非凸双层分析在 Polyak–Lojasiewicz（PL）条件、误差界或相关正则性假设下给出超梯度公式 [Chen et al., 2024; Kwon et al., 2024]。这类正则性在参数化约束 RL 中很难建立：原问题的最优解与拉格朗日乘子可能不唯一，解映射不必关于上层变量 Lipschitz 连续，而对 Karush–Kuhn–Tucker（KKT）系统或原对偶系统求导需要约束解映射具有强正则性。

因此我们用一个**近似最优且近似可行**的下层策略来替代精确的约束最优解，并直接用其期望奖励次优性与约束违反量来刻画该策略。我们使用一个有限样本的随机原对偶自然策略梯度算法来计算这个策略，其自然梯度方向由朴素随机梯度下降（SGD）近似。由于轨迹采样、随机梯度估计与随机迭代选择，返回的策略参数是随机的；这份随机性属于下层算法本身，而非双层问题本身。

为了在"下层算法返回的策略处"对期望上层目标求导，我们引入一种**随机二值编码**：把下层训练期间用到的每个采样奖励与约束信号替换为一个取两个值的随机变量。该编码保留下层算法所需的条件均值，同时把对上层变量的依赖转移到下层训练分布上，即转移到完整随机训练轨迹的概率分布上。一旦训练轨迹固定，返回的策略参数也随之固定。把标准的得分函数恒等式 [Schulman et al., 2015] 应用于该训练分布，引理 10（见附录）给出了一个无需对下层策略、评论者与对偶迭代做微分的上层梯度。为使这一超梯度可用于有限样本优化，引理 17（见附录）证明：在返回的下层策略处，该期望上层目标是光滑的；引理 18（见附录）则表明该超梯度存在一个可实现、且二阶矩受控的无偏估计。合起来，这些结果把随机二值编码的构造，变成针对所诱导上层目标的一个可处理的随机一阶方法，而不需要精确约束下层解映射的可微性。

我们的主要贡献总结如下。

- **近似约束双层问题形式化。** 我们用"由随机下层算法返回的近似最优且近似可行的下层策略"来形式化约束双层 RL，并直接用奖励次优性与约束违反量刻画它，从而避免对精确约束解映射求导。
- **随机二值编码与无偏上层梯度。** 我们把下层训练期间用到的每个采样奖励与约束取值替换为均值相同的二值随机变量，使下层算法仍然收到无偏信号，而上层变量仅通过已知概率影响训练。似然比恒等式随之给出上层梯度的无偏估计，无需对下层更新做微分，也不需要下层 PL 条件或计算 Hessian 逆。
- **样本复杂度。** 我们同时建立上层的平稳性与下层的奖励保证、可行性保证，跨两层的总样本复杂度为 $\widetilde{\mathcal{O}}(\delta_\ell^{-6}\epsilon_o^{-2})$，其中 $\delta_\ell$ 是下层精度、$\epsilon_o$ 是上层平稳性误差。当 $\delta_\ell=\epsilon_o=\epsilon$ 时，它变为 $\widetilde{\mathcal{O}}(\epsilon^{-8})$。

## 2 相关工作

### 2.1 双层优化与强化学习

双层方法或者借助包含 Hessian 或 Hessian 逆信息的隐式微分来获得上层梯度 [Ghadimi et al., 2018; Chen et al., 2021; Chen et al., 2022; Yang et al., 2021]，或者通过对有限下层轨迹做迭代微分（ITD）来获得 [Ji et al., 2021]。无 Hessian 方法、纯一阶方法、惩罚类方法以及基于值函数的方法可以削减甚至避免这一计算 [Li et al., 2022; Sow et al., 2022; Kwon et al., 2023; Liu et al., 2022; Liu et al., 2021; Shen et al., 2023; Kwon et al., 2024]。这些想法通过随机逼近、演员–评论者、惩罚以及样本复杂度分析，被推广到双层 RL 与基于人类反馈的强化学习（RLHF）[Hong et al., 2023; Shen et al., 2025; Thoma et al., 2024; Gaur et al., 2025; Yang et al., 2025; Chakraborty et al., 2024]，但主要针对**无约束**的下层策略优化。附录 A 给出了更详细的文献讨论。

### 2.2 约束双层优化

约束双层方法使用隐式超梯度、投影随机更新、Clarke 次微分近似，以及一阶或近端–拉格朗日重构 [Tsaknakis et al., 2022; Xiao et al., 2023; Xu et al., 2023; Kornowski et al., 2024; Yao et al., 2024; Yao et al., 2025]。它们的非渐近保证通常仍保留凸性或解映射正则性；[Liu et al., 2023] 的非凸值函数方法则是渐近的。在约束 RL 中，解的不唯一性与活跃约束的切换会妨碍隐式超梯度。ITD 改为对原对偶轨迹（含投影对偶更新）求导，从而把导数绑定到这一展开过程上。我们的做法不同：我们用奖励保证与可行性保证来控制下层策略，并对产生该策略的算法的训练分布求导。

## 3 问题设定

### 3.1 强化学习与约束 MDP

我们考虑一个折扣约束马尔可夫决策过程，写成元组 $\mathcal M_v=(\mathcal S,\mathcal A,P,\rho,\gamma,r_x,c_y)$，其中 $r_x(s,a):=r(s,a;x)$、$c_y(s,a):=c(s,a;y)$。这里 $\mathcal S$ 是状态空间，$\mathcal A$ 是动作空间，$P$ 是转移核，$\rho$ 是初始状态分布，$\gamma\in[0,1)$ 是折扣因子。上层变量为 $v=(x,y)\in\mathbb R^{d_v}$，其中 $x\in\mathbb R^{d_x}$ 参数化奖励函数，$y\in\mathbb R^{d_y}$ 参数化约束函数。重要的是，$P$ 与 $\rho$ 都不依赖 $v$。对一个平稳随机策略 $\pi$，折扣奖励回报与折扣约束回报由式 (1) 一并定义。

$$
J_r(\pi,x):=\mathbb E_\pi\!\left[\sum_{t=0}^{\infty}\gamma^t
r(s_t,a_t;x)\right],\qquad
J_c(\pi,y):=\mathbb E_\pi\!\left[\sum_{t=0}^{\infty}\gamma^t
c(s_t,a_t;y)\right]. \tag{1}
$$

对固定的上层参数 $v=(x,y)$，下层 CMDP 为 $J_r^\star(v):=\max_\pi\{J_r(\pi,x):J_c(\pi,y)\geq0\}$。我们在一族可微的参数化策略 $\{\pi_\theta:\theta\in\mathbb R^{d_\theta}\}$ 上优化，但不假设该策略类中包含 CMDP 的精确最优解。为简洁起见，记 $J_r(\theta,x):=J_r(\pi_\theta,x)$、$J_c(\theta,y):=J_c(\pi_\theta,y)$。

### 3.2 近似约束双层强化学习

用 $G(v,\theta)$ 表示上层目标。精确的约束双层问题由式 (2) 给出。

$$
\min_{v\in\mathbb R^{d_v}} G\big(v,\theta^\star(v)\big)
\quad\text{s.t.}\quad
\theta^\star(v)\in\mathcal S(v):=\arg\max_{\theta\in\mathbb R^{d_\theta}}
\big\{J_r(\theta,x):J_c(\theta,y)\geq 0\big\}. \tag{2}
$$

式 (2) 中的目标通过解映射 $v\mapsto\mathcal S(v)$ 依赖 $v$。对参数化约束 RL 而言，该映射可以是集值的，且不必关于 $v$ Lipschitz 连续。与其对这样一个精确解映射施加上述正则性，我们改用一个随机下层算法所返回的**近似最优且近似可行**策略来定义双层问题。

对每个上层参数 $v$，令 $Z$ 表示第 4 节所构造的下层算法执行一次所产生的完整随机轨迹，它包含全部训练随机性以及返回迭代点的随机选择。我们把该轨迹的概率分布称为**下层训练分布**，记作 $Z\sim P_v$；后文简称为训练分布。训练分布依赖 $v$；而 $\theta(Z)$ 是下层运行返回的策略参数，它由已实现的训练轨迹 $Z$ 决定，对 $v$ 没有额外的显式依赖。我们把 $\theta(Z)$ 称为**近似下层响应**，简称近似响应。于是下层对 $v$ 的依赖只通过 $Z\sim P_v$ 进入，而不是通过一个确定性的可微响应映射。对每个 $v\in\mathbb R^{d_v}$，我们用式 (3) 与式 (4) 中的奖励次优性要求与可行性要求来刻画这一近似响应。这里 $\epsilon_\ell$ 是响应精度，第 5 节会针对我们的下层算法给出其具体取值；$C_r,C_c>0$ 为常数。

$$
\mathbb E_{Z\sim P_v}\left[
J_r^\star(v)-J_r\left(\pi_{\theta(Z)},x\right)
\right]
&\leq C_r\epsilon_\ell, \tag{3} \\
\mathbb E_{Z\sim P_v}\left[
-J_c\left(\pi_{\theta(Z)},y\right)
\right]
&\leq C_c\epsilon_\ell, \tag{4}
$$

由这一近似响应诱导出的近似约束双层问题定义于式 (5)。

$$
\min_{v\in\mathbb R^{d_v}}
\Phi_{\epsilon_\ell}(v)
:=
\mathbb E_{Z\sim P_v}
\left[G(v,\theta(Z))\right]. \tag{5}
$$

因此，$v$ 一方面通过 $G(v,\cdot)$ 直接影响上层目标，另一方面通过决定 $\theta(Z)$ 的轨迹 $Z$ 的训练分布 $P_v$ 间接影响它。式 (3)–(4) 中的要求刻画的是下层响应，并不限制上层变量 $v$ 的可行域。

该形式化并不要求下层算法与参数化策略类能够达到任意给定的 $\epsilon_\ell$；第 5 节刻画了下层算法所能达到的响应精度，其中包括一个由策略类决定的近似误差。下面我们构造下层算法以及相应的上层梯度估计量。

## 4 方法

本节构造产生近似响应的下层算法，并为所诱导的目标给出一个上层梯度。我们先引入对采样奖励与约束信号的**随机二值编码**，再给出在这套编码信号上运行的下层算法。我们将说明：这一编码使上层梯度可以从训练分布的得分中获得，而不必对下层算法的迭代点求导。

### 4.1 奖励与约束信号的随机二值编码

**假设 1（上层信号正则性）** 存在有限常数 $R,C,R_1,C_1,R_2,C_2>0$，使得在各自变量上一致地，式 (6) 中的界成立。

$$
\begin{gathered}
    |r(s,a;x)|\leq R,\quad |c(s,a;y)|\leq C,\quad
    \|\nabla_xr(s,a;x)\|\leq R_1,\quad
    \|\nabla_yc(s,a;y)\|\leq C_1,\\
    \|\nabla_{xx}^2r(s,a;x)\|\leq R_2,\qquad
    \|\nabla_{yy}^2c(s,a;y)\|\leq C_2.
\end{gathered} \tag{6}
$$

参数化奖励与约束信号关于上层变量的有界性与光滑依赖，是双层优化与可配置强化学习分析中的标准正则性条件 [Thoma et al., 2024; Shen et al., 2025; Gaur et al., 2025]。有界性保证下文引入的编码良定义，而一致的一阶、二阶界则控制该编码的得分以及得分的导数。附录 E.1.1 与注记 2 给出了一个满足这些条件的具体归一化函数类。

直接对上层目标求导，需要对第 4.2 节下层算法的迭代点求导。我们改为对采样得到的标量信号做编码，并对训练分布 $P_v$ 求导，从而避开对这些迭代点的微分。对任意满足 $|a(v)|\leq A$ 的标量信号 $a(v)$，按式 (7) 的分布生成 $B\in\{-1,+1\}$。

$$
\mathbb P_v(B=b)=\frac12+\frac{b\,a(v)}{4A},
    \qquad b\in\{-1,+1\}. \tag{7}
$$

相应的解码信号为 $\widetilde a=2AB$，满足 $\mathbb E_v[\widetilde a]=a(v)$。编码信号的得分由式 (8) 给出。

$$
s_a(B;v)=\nabla_v\log\mathbb P_v(B)
    =\frac{B\nabla_v a(v)}{2A+B a(v)}. \tag{8}
$$

我们对下层算法（第 4.2 节）所用到的每个采样奖励与约束信号做条件独立编码。在假设 1 下，解码后的信号为 $\widetilde r(s,a;x)=2RB^r$ 与 $\widetilde c(s,a;y)=2CB^c$，其中 $B^r$ 与 $B^c$ 分别由式 (7) 取 $A=R$ 与 $A=C$ 生成。对第 $j$ 个编码信号，我们用 $B_j^r$ 与 $B_j^c$ 记对应的编码符号。由于解码信号无偏，这一变换不改变下层算法所用随机评论者与约束估计量的条件均值。

### 4.2 下层原对偶自然策略梯度

**假设 2（一致 Slater 条件）** 存在 $c_0:\mathbb R^{d_v}\to(0,\infty)$ 以及与 $v$ 无关的常数 $\underline c>0$，使得每个 $v=(x,y)$ 都存在一个平稳策略 $\pi_{\mathrm{sl}}(v)$ 满足 $J_c(\pi_{\mathrm{sl}}(v),y)\geq c_0(v)\geq\underline c$。

通过 Slater 条件给出的严格可行性，是 CMDP 原对偶分析中的标准做法，用于控制最优对偶乘子 [Bai et al., 2023; Mondal et al., 2024; Mondal et al., 2026]。由于我们的双层形式化中约束函数依赖上层参数 $y$，而上层参数在优化过程中会变化，我们要求 Slater 裕度对 $y$ 一致成立。这一一致裕度使得对每个 $v$ 都能取一个固定区间 $\Lambda=[0,\lambda_{\max}]$，其中 $\lambda_{\max}\geq4R/((1-\gamma)\underline c)$；附录 C.1.5 给出了该乘子界以及一个充分构造。

对固定的上层参数 $v=(x,y)$，对 $\lambda\in\Lambda$ 定义 $J_L(\theta,\lambda;v):=J_r(\theta,x)+\lambda J_c(\theta,y)$。记 $\psi_\theta(s,a):=\nabla_\theta\log\pi_\theta(a\mid s)$。令 $d_\rho^\pi$ 表示策略 $\pi$ 的归一化折扣状态占用测度，$\nu_\rho^\pi(s,a):=d_\rho^\pi(s)\pi(a\mid s)$ 表示其状态–动作占用测度，并令 $A_r^\pi$ 与 $A_c^\pi$ 分别表示其奖励优势与约束优势。定义拉格朗日优势 $A_{L,\lambda}^{\pi_\theta}:=A_r^{\pi_\theta}+\lambda A_c^{\pi_\theta}$。以折扣 Fisher 矩阵 $F_\rho(\theta){:=\mathbb E_{(s,a)\sim\nu_\rho^{\pi_\theta}}[\psi_\theta(s,a)\psi_\theta(s,a)^\top]}$ 表示时，自然梯度方向 $\omega_{\theta,\lambda}^\star:=F_\rho(\theta)^{-1}\nabla_\theta J_L(\theta,\lambda;v)$ 等价于最小化相容回归目标

$$
\mathcal L_\rho(\omega;\theta,\lambda,v)
:=\frac12\mathbb E_{(s,a)\sim\nu_\rho^{\pi_\theta}}
\left[
\left(
\psi_\theta(s,a)^\top\omega
-\frac{A_{L,\lambda}^{\pi_\theta}(s,a;v)}{1-\gamma}
\right)^2
\right]. \tag{9}
$$

评论者估计量使用重置访问（reset access）：模拟器可以从 $\rho$ 开始一条轨迹、重置到该轨迹访问过的某个状态，并从那里生成附录算法 3 所需的独立后续轨迹。在下层第 $k$ 次迭代，初始化 $\omega_{k,0}=0$，并用编码后的随机梯度执行 $N$ 步朴素 SGD 评论者更新：

$$
\omega_{k,n+1}=\omega_{k,n}-\beta\widehat\nabla_\omega
    \mathcal L_\rho(\omega_{k,n};\theta_k,\lambda_k,v),
    \qquad n=0,\ldots,N-1. \tag{10}
$$

令 $\widehat\omega_k:=\omega_{k,N}$，原变量与对偶变量的更新为 $\theta_{k+1}=\theta_k+\eta\widehat\omega_k$ 与 $\lambda_{k+1}=\Pi_{[0,\lambda_{\max}]}[\lambda_k-\zeta\widehat J_{c,\rho}(\theta_k;y)]$，其中 $\widehat J_{c,\rho}(\theta_k;y)$ 是由附录算法 3 给出的约束回报 $J_c(\theta_k,y)$ 的独立编码估计。经 $K$ 次迭代后，独立采样 $R\sim\mathrm{Unif}\{0,\ldots,K-1\}$，算法返回近似响应 $\widehat\theta=\theta_R=\theta(Z)$。附录算法 2–3 给出了完整的下层算法、编码预言机、得分累加与采样细节。

### 4.3 训练分布得分

回顾 $Z\sim P_v$ 表示一次下层运行的完整随机轨迹，包括全部环境轨迹、编码后的奖励与约束信号、评论者样本，以及最后的随机迭代点选择。训练分布得分由式 (11) 定义，并在引理 13（见附录）中形式化。令 $\mathcal I_r(Z)$ 与 $\mathcal I_c(Z)$ 分别索引下层算法所用全部轨迹样本中，每一处"采样奖励 $r(s,a;x)$ 被其随机编码 $2RB^r$ 替换"或"约束信号 $c(s,a;y)$ 被其随机编码 $2CB^c$ 替换"的实例。对 $j\in\mathcal I_r(Z)$ 与 $j\in\mathcal I_c(Z)$，用 $s_{r,j}$ 与 $s_{c,j}$ 记式 (8) 中对应 $B_j^r$ 与 $B_j^c$ 的实例，它们分别嵌入 $v$ 的 $x$ 坐标块与 $y$ 坐标块。

$$
S(Z;v)=\sum_{j\in\mathcal I_r(Z)}s_{r,j}
    +\sum_{j\in\mathcal I_c(Z)}s_{c,j}. \tag{11}
$$

**假设 3（上层目标正则性）** 目标函数满足 $G_{\min}\leq G(v,\theta)\leq G_{\max}$、$\|\nabla_vG(v,\theta)\|\leq L_{G,0}$、$\|\nabla_\theta G(v,\theta)\|\leq M_G$，且 $\nabla_vG(v,\theta)$ 关于 $v$ 是 $L_G$-Lipschitz 的。全新的上层梯度预言机满足式 (12) 中的无偏性与方差条件。

$$
\begin{gathered}
    \mathbb E[\widehat\nabla_vG(v,\theta)\mid v,\theta]
    =\nabla_vG(v,\theta),\qquad
    \mathbb E[\widehat\nabla_\theta G(v,\theta)\mid v,\theta]
    =\nabla_\theta G(v,\theta),\\
    \mathbb E[\|\widehat\nabla_vG-\nabla_vG\|^2\mid v,\theta]
    \leq\sigma_v^2,\qquad
    \mathbb E[\|\widehat\nabla_\theta G-\nabla_\theta G\|^2\mid v,\theta]
    \leq\sigma_\theta^2.
\end{gathered} \tag{12}
$$

上层目标的光滑性，加上无偏且方差有界的随机梯度预言机，是随机双层优化与非凸优化分析中的标准假设 [Hu et al., 2023; Gong et al., 2024]。这些额外的一致有界条件用于控制第 4.4 节所构造上层估计量中的直接梯度项与得分函数项；附录 E.1.2 给出了一个具体的预言机构造及详细验证。

一旦完整训练轨迹 $Z$ 固定，近似响应 $\theta(Z)$ 随之固定，且对 $v$ 没有额外的显式依赖。训练分布 $P_v$ 保留了与上层参数的依赖关系，$\mathbb E_v$ 表示在该分布下的期望。由此得到由近似下层响应诱导出的上层目标的一个精确梯度表达式。

**定理 1（训练分布梯度）** 在假设 1 与假设 3 下，$\Phi_{\epsilon_\ell}(v):=\mathbb E_{Z\sim P_v}[G(v,\theta(Z))]$ 可微，且对任意确定性标量基线 $c(v)$，式 (13) 中的恒等式成立。

$$
\nabla\Phi_{\epsilon_\ell}(v)
    =\mathbb E_v\left[\nabla_v G(v,\theta(Z))
    +(G(v,\theta(Z))-c(v))S(Z;v)\right]. \tag{13}
$$

这里 $S(Z;v)$ 是下层运行期间产生的全部奖励与约束编码变量的得分函数之和。

该恒等式来自引理 10（见附录）所形式化的训练分布得分论证，并沿用同一套记号 $Z\sim P_v$、$\theta(Z)$ 与 $S(Z;v)$。

### 4.4 随机上层梯度

在估计量中取基线 $c(v)=G(v,\theta_0)$，其中 $\theta_0$ 是所有下层运行共用的固定初始化。为了仅用上层梯度预言机调用来估计 $G(v,\theta(Z))-G(v,\theta_0)$，定义 $d=\theta(Z)-\theta_0$。在假设 3 下，记 $V_\theta:=M_G^2+\sigma_\theta^2$，并取可实现的批量大小 $B_G(Z):=\max\{1,\lceil\|d\|^2\rceil\}$。对 $m=1,\ldots,B_G(Z)$，抽取条件独立的 $U_m\sim\mathrm{Unif}[0,1]$ 与全新的上层梯度预言机样本。微积分基本定理给出式 (14) 中的恒等式。

$$
G(v,\theta(Z))-G(v,\theta_0)
    =\int_0^1\left\langle\nabla_\theta
    G(v,\theta_0+ud),d\right\rangle du. \tag{14}
$$

据此，我们在式 (15) 中定义取值差估计量。

$$
\widehat{\delta}_G
    :=\frac{1}{B_G(Z)}\sum_{m=1}^{B_G(Z)}
    \left\langle
        \widehat\nabla_\theta
        G(v,\theta_0+U_md),d
    \right\rangle. \tag{15}
$$

在给定 $Z$ 的条件下，该估计量对取值差无偏，并满足 $\operatorname{Var}(\widehat{\delta}_G\mid Z)\leq V_\theta$。此外，引理 15 给出 $\mathbb E[B_G(Z)]\leq2+\mathbb E\|d\|^2=O(1+K)$，于是在定理 3 中取 $K=\lceil\delta_\ell^{-2}\rceil$（$\delta_\ell$ 为数值上的下层精度）后，每次上层迭代除一次 $v$-梯度调用外，期望只需 $O(\delta_\ell^{-2})$ 次上层 $\theta$-梯度调用。对附录 E.1.2 中基于轨迹的 Bradley–Terry 上层目标，每次预言机调用使用两条长度不超过 $H$ 的轨迹；该成本已计入定理 3。使用一次独立的全新无偏样本 $\widehat\nabla_vG(v,\theta(Z))$ 后，得到的随机上层梯度由式 (16) 给出。

$$
\widehat g(v)=\widehat\nabla_vG(v,\theta(Z))
    +\widehat{\delta}_G\,S(Z;v). \tag{16}
$$

上层参数随后按 $v_{t+1}=v_t-\alpha\widehat g_t$ 更新，如算法 1 所示。式 (16) 的一个关键特点是：它既不需要约束鞍点系统的 Hessian 逆，也不需要对下层更新的完整序列（包括投影对偶更新）求导。

**算法 1. 带近似下层响应的约束双层强化学习**

> **输入：** 初始上层参数 $v_0$、上层步长 $\alpha$、上层迭代次数 $T_o$、共用的下层原变量初始化 $\theta_0$、固定的对偶初始化 $\lambda_0=0$，以及下层参数 $K,N,\eta,\zeta,\beta,\lambda_{\max}$。
> 1. **for** $t=0,\ldots,T_o-1$ **do**
>     2. 在 $v_t$ 处运行第 4.2 节的下层算法。
>     3. 得到其近似响应 $\widehat\theta_t=\theta(Z_t)$ 与训练分布得分 $S_t=S(Z_t;v_t)$。
>     4. 置 $d_t=\widehat\theta_t-\theta_0$、$B_{G,t}=\max\{1,\lceil\|d_t\|^2\rceil\}$。
>     5. **for** $m=1,\ldots,B_{G,t}$ **do**
>         6. 独立采样 $U_{t,m}\sim\operatorname{Unif}[0,1]$。
>         7. 取得一次全新的上层梯度样本 $\widehat G_{\theta,t,m}=\widehat\nabla_\theta G(v_t,\theta_0+U_{t,m}d_t)$。
>         8. 置 $Y_{t,m}=\langle\widehat G_{\theta,t,m},d_t\rangle$。
>     9. **end for**
>     10. 组成 $\widehat{\delta}_{G,t}=B_{G,t}^{-1}\sum_{m=1}^{B_{G,t}}Y_{t,m}$。
>     11. 取得一次独立的上层偏梯度样本 $\widehat G_{v,t}=\widehat\nabla_vG(v_t,\widehat\theta_t)$。
>     12. 组成 $\widehat g_t=\widehat G_{v,t}+\widehat{\delta}_{G,t}S_t$。
>     13. 更新 $v_{t+1}=v_t-\alpha\widehat g_t$。
> 14. **end for**
> 15. 独立采样 $R_o\sim\operatorname{Unif}\{0,\ldots,T_o-1\}$。
> 16. 在 $v_{R_o}$ 处做一次全新的下层运行，得到轨迹 $Z_{\mathrm{out}}$ 与 $\widehat\theta_{\mathrm{out}}=\theta(Z_{\mathrm{out}})$。
> 17. **return** $(v_{R_o},\widehat\theta_{\mathrm{out}})$。

## 5 收敛分析

我们首先证明所提出的下层算法满足式 (3)–(4) 中的近似响应要求；随后分析由该响应诱导出的上层目标 $\Phi_{\epsilon_\ell}$，建立上层平稳性，并把两项保证结合起来。第 5.5 节的证明思路解释了下层运行的长度如何进入最终的环境交互复杂度。完整证明与详细的交互次数核算放在附录。

### 5.1 其余假设

收敛分析在第 4 节引入的上层信号、一致 Slater 与上层目标正则性假设之外，再加上下面的假设。

**假设 4（连续状态 CMDP 正则性）** 状态空间 $\mathcal S\subseteq\mathbb R^{d_s}$ 是 $\mathbb R^{d_s}$ 的闭子集，动作空间 $\mathcal A$ 有限。初始分布 $\rho$ 与每个转移核 $P(\cdot\mid s,a)$ 关于 Lebesgue 测度分别存在密度 $\rho(s)$ 与 $p(\cdot\mid s,a)$。转移核是弱连续的：对每个有界连续函数 $f:\mathcal S\to\mathbb R$ 与每个 $a\in\mathcal A$，映射 $s\mapsto\int_{\mathcal S}f(s')p(s'\mid s,a)\,ds'$ 连续。对每个固定的上层参数 $v=(x,y)$ 与每个 $a\in\mathcal A$，映射 $r(\cdot,a;x)$ 与 $c(\cdot,a;y)$ 关于状态连续。

转移核的弱连续性，加上单步信号的状态正则性，是连续空间 MDP 与强化学习理论中的标准条件 [Kara et al., 2023; Kara et al., 2026]，包括约束折扣 MDP [Feinberg et al., 2020]。这些条件支撑此处所用的存在性论证与占用测度论证。额外的密度要求使得可以把折扣占用以密度形式呈现，常见的带非退化加性噪声的连续状态系统都满足它；附录 C.1.1 给出了一个充分构造与详细论证。

**假设 5（策略正则性）** 策略具有全动作支撑，即 $\pi_\theta(a\mid s)>0$；且共用初始化一致地满足 $\pi_{\theta_0}(a\mid s)\geq p_0$（某个 $p_0>0$）。存在 $G_\pi,L_\pi>0$ 使式 (17) 中的界成立。

$$
\|\nabla_\theta\log\pi_\theta(a\mid s)\|\leq G_\pi,
    \qquad
    \|\nabla_\theta\log\pi_\theta(a\mid s)
    -\nabla_\theta\log\pi_{\theta'}(a\mid s)\|
    \leq L_\pi\|\theta-\theta'\|. \tag{17}
$$

对假设 4 中的有限动作空间，全支撑条件例如在 softmax 参数化 $\pi_\theta(a\mid s)=\exp(f_\theta(s,a))/\sum_{a'\in\mathcal A}\exp(f_\theta(s,a'))$ 下成立：对每个动作与每个有限参数向量 $\theta$ 都有 $\pi_\theta(a\mid s)>0$。全支撑与得分界控制似然比项与策略梯度项，而初始化条件控制初始 KL 比较。有界得分假设在有限样本策略梯度分析中很常见 [Bedi et al., 2022; Papini et al., 2022]；有界且 Lipschitz 的得分条件例如被 [Fatkhullin et al., 2023] 与 [Zhang et al., 2023] 使用。附录 C.1.2 给出进一步讨论。

**假设 6（Fisher 非退化）** 存在 $\mu_F>0$，使每个 $\theta$ 都满足 $F_\rho(\theta)\succeq\mu_FI$；在策略正则性下还有 $F_\rho(\theta)\preceq G_\pi^2I$。

一致 Fisher 非退化，是自然策略梯度与一般参数化策略梯度方法分析中的标准条件 [Liu et al., 2020; Ding et al., 2022; Fatkhullin et al., 2023; Mondal et al., 2024]。它使自然梯度方向良定义，并使相容回归目标强凸，而后者是评论者偏差几何式衰减所需要的；见附录 C.1.3。

**假设 7（相容函数近似）** 对最优平稳策略 $\pi^\star$，按式 (18) 定义迁移后的相容函数损失。

$$
\mathcal L_{\nu_\rho^{\pi^\star}}(\omega,\theta,\lambda)
:=\frac12\int_{\mathcal S}d_\rho^{\pi^\star}(s)
\sum_{a\in\mathcal A}\pi^\star(a\mid s)
\left[\nabla_\theta\log\pi_\theta(a\mid s)^\top\omega
-\frac{A_{L,\lambda}^{\pi_\theta}(s,a;v)}{1-\gamma}\right]^2ds. \tag{18}
$$

对 $\theta$ 与 $\lambda\in[0,\lambda_{\max}]$ 一致地，精确自然梯度方向满足 $\mathcal L_{\nu_\rho^{\pi^\star}}(\omega_{\theta,\lambda}^\star,\theta,\lambda)\leq\epsilon_{\mathrm{bias}}/2$。

相容函数近似假设，在一般策略参数化的自然策略梯度方法分析中是标准条件 [Agarwal et al., 2020; Liu et al., 2020]，并已被直接用于参数化 CMDP [Bai et al., 2023; Mondal et al., 2024; Mondal et al., 2026]。量 $\epsilon_{\rm bias}$ 是随之产生的近似地板，衡量拉格朗日优势与得分函数特征类之间的表示失配；见附录 C.1.4。附录 C.1.6 给出了一族有限动作策略类，使假设 4–7 同时成立。

### 5.2 下层收敛

随机二值编码保留了采样奖励与约束信号的条件均值，因此随机评论者梯度在条件下保持无偏。对式 (10) 中的朴素 SGD 评论者递推，令 $\omega_k^\star:=\omega_{\theta_k,\lambda_k}^\star$，并令 $\mathbb E_k[\cdot]$ 表示在下层第 $k$ 次迭代开始时的历史上取条件期望。若 $R_\omega$ 一致地界住 $\|\omega_k^\star\|$，则引理 5（见附录）给出条件偏差界

$$
\|\mathbb E_k[\widehat\omega_k]-\omega_k^\star\|
    \leq R_\omega\exp(-\beta\mu_FN). \tag{19}
$$

同一引理还给出一个一致二阶矩界，尽管存在随机评论者噪声地板。因此取 $N=\Theta(\log K)$ 可使一阶评论者偏差为 $O(K^{-1/2})$，与原对偶优化的尺度相匹配。把这一估计与引理 6、引理 7（见附录）结合，即得响应保证。

**定理 2（近似下层响应保证）** 设假设 1、2 与 4–7 成立。取 $\eta=\eta_0/\sqrt K$、$\zeta=\zeta_0/\sqrt K$（$\eta_0,\zeta_0>0$ 为固定常数），按引理 5（见附录）中的条件选择评论者步长 $\beta$，取 $N\geq\max\{1,\lceil(\beta\mu_F)^{-1}\log(R_\omega\sqrt K)\rceil\}$，并令 $R\sim\mathrm{Unif}\{0,\ldots,K-1\}$。令 $Z\sim P_v$ 表示这次下层运行的完整训练轨迹（含 $R$ 的选取），从而 $\theta_R=\theta(Z)$。则对依赖问题的常数 $C_r,C_c>0$，式 (20) 与式 (21) 中的界成立。

$$
\mathbb E_{Z\sim P_v}[J_r^\star(v)-J_r(\theta(Z),x)]
    &\leq\sqrt{\epsilon_{\mathrm{bias}}}+\frac{C_r}{\sqrt K}, \tag{20} \\
\mathbb E_{Z\sim P_v}[-J_c(\theta(Z),y)]
    &\leq C_{\mathrm{sl}}\sqrt{\epsilon_{\mathrm{bias}}}
    +\frac{C_c}{\sqrt K}. \tag{21}
$$

这里 $C_{\mathrm{sl}}=2/\lambda_{\max}$。近似误差 $\epsilon_{\mathrm{bias}}$ 可以依赖 $\lambda_{\max}$。

定理的详细证明见附录 C。

对给定的下层精度 $\delta_\ell\in(0,1]$，取 $K=\lceil\delta_\ell^{-2}\rceil$，并令 $\epsilon_\ell:=\max\{\sqrt{\epsilon_{\mathrm{bias}}},\delta_\ell\}$。以 ${D_r}:=1+C_r$ 与 ${D_c}:=C_{\mathrm{sl}}+C_c$ 记之，定理 2 给出奖励误差与约束误差分别被 ${D_r}\epsilon_\ell$ 与 ${D_c}\epsilon_\ell$ 界住。于是这一组 $K$ 与 $N=\Theta(\log(\delta_\ell^{-1}))$ 即可产生所需的响应；继续增大 $K$ 并不能消除近似地板。

### 5.3 上层平稳性

对定理 2 中的下层取法，定义下层运行尺度 $Q_\ell:=K(N+1)/(1-\gamma)$。引理 17（见附录）证明 $\Phi_{\epsilon_\ell}(v)=\mathbb E_{Z\sim P_v}[G(v,\theta(Z))]$ 是 $L_\Phi$-光滑的，且 $L_\Phi=O(1+Q_\ell)$。引理 18（见附录）证明式 (16) 中的估计量满足

$$
\mathbb E[\widehat g(v)]=\nabla\Phi_{\epsilon_\ell}(v),\qquad
\mathbb E[\|\widehat g(v)\|^2]\leq V_\Phi,\qquad
V_\Phi=O(1+Q_\ell). \tag{22}
$$

界 $V_\Phi$ 是一致的：同一常数对每个 $v$ 都成立，因为引理 18 是从假设 1 中一致的信号界、以及假设 3 中一致的目标界与预言机界推出它的。这一致性是必需的，因为上层参数在迭代之间会变化。这些界共同决定了上层更新的步长与迭代复杂度。第 5.5 节解释了为什么这两个量都继承了同样对 $Q_\ell$ 的依赖。

**引理 1（上层平稳性）** 由引理 17（见附录），$\Phi_{\epsilon_\ell}$ 是 $L_\Phi$-光滑的。设式 (22) 关于 $v$ 一致成立。对 $\epsilon_o\in(0,1]$，定义 $\overline L_\Phi:=\max\{1,L_\Phi\}$、$\overline V_\Phi:=\max\{1,V_\Phi\}$、$\Delta_G:=G_{\max}-G_{\min}$。取 $\alpha=\epsilon_o/(\overline L_\Phi\overline V_\Phi)$ 与 $T_o=\max\{1,\lceil2\Delta_G\overline L_\Phi\overline V_\Phi/\epsilon_o^2\rceil\}$，并令 $R_o\sim\mathrm{Unif}\{0,\ldots,T_o-1\}$。由此得到的平稳性界由式 (23) 给出。

$$
\mathbb E[\|\nabla\Phi_{\epsilon_\ell}(v_{R_o})\|^2]\leq\epsilon_o. \tag{23}
$$

引理 19（见附录）给出了该结果的详细证明。

### 5.4 端到端的约束双层保证

把上层平稳性与一次独立的全新下层运行结合起来，可以保证所报告的上层迭代点配有一个满足奖励保证与可行性保证的策略。

**定理 3（端到端约束双层保证）** 设定理 2 与引理 1 的条件关于 $v$ 一致成立。对给定的数值下层精度 $\delta_\ell\in(0,1]$，取 $K=\lceil\delta_\ell^{-2}\rceil$，并按定理 2 选取 $N$。定义有效响应精度 $\epsilon_\ell:=\max\{\sqrt{\epsilon_{\mathrm{bias}}},\delta_\ell\}$，令 $(v_{R_o},\widehat\theta_{\mathrm{out}})$ 为最终输出，其中 $\widehat\theta_{\mathrm{out}}$ 由 $v_{R_o}$ 处的一次独立下层运行得到。则

$$
\mathbb E[\|\nabla\Phi_{\epsilon_\ell}(v_{R_o})\|^2]
    &\leq\epsilon_o, \tag{24} \\
\mathbb E[J_r^\star(v_{R_o})
    -J_r(\widehat\theta_{\mathrm{out}},x_{R_o})]
    &\leq{D_r}\epsilon_\ell, \tag{25} \\
\mathbb E[-J_c(\widehat\theta_{\mathrm{out}},y_{R_o})]
    &\leq{D_c}\epsilon_\ell. \tag{26}
$$

若每次上层梯度预言机调用至多使用 $2H$ 个环境转移，则对固定的原始问题常数，期望的总交互次数满足 $N_{\mathrm{env}}=\widetilde{\mathcal{O}}(\delta_\ell^{-6}\epsilon_o^{-2})$。特别地，取 $\delta_\ell=\epsilon_o=\epsilon$ 可得 $N_{\mathrm{env}}=\widetilde{\mathcal{O}}(\epsilon^{-8})$。

详细证明见附录定理 5。

### 5.5 端到端样本复杂度的证明思路

**步骤 1：构造近似下层响应。**

定理 2 把奖励次优性与约束违反量都界在"相容近似地板 + $O(K^{-1/2})$"上。因此数值精度 $\delta_\ell$ 要求 $K=\Theta(\delta_\ell^{-2})$ 与 $N=\Theta(\log(\delta_\ell^{-1}))$（在固定常数与对数因子意义下）。于是第 5.3 节的下层运行尺度 $Q_\ell=K(N+1)/(1-\gamma)$ 满足 $Q_\ell=\widetilde{\mathcal O}(\delta_\ell^{-2})$。这里 $K(N+1)$ 统计一次下层运行中的编码预言机调用次数（每次迭代 $N$ 次评论者调用加一次约束预言机调用），而 $(1-\gamma)^{-1}$ 是每次调用的期望轨迹长度尺度。因此 $Q_\ell$ 度量一次下层运行的期望尺度：产生一个 $\delta_\ell$-精确的响应本身就要花掉 $\widetilde{\mathcal O}(\delta_\ell^{-2})$ 次环境交互。确立这一响应的原对偶细节见附录定理 4。

**步骤 2：用训练分布敏感性替代解映射敏感性。**

一旦完整训练轨迹 $Z$ 固定，每个采样信号与每次更新都固定，于是近似响应 $\theta(Z)$ 对 $v$ 没有额外的显式依赖。下层对 $v$ 的依赖改由训练分布 $P_v$ 承载。对该分布求导，意味着上层间接敏感性通过式 (11) 中的训练分布得分 $S(Z;v)$（它等于 $\nabla_v\log P_v(Z)$）进入，而非通过约束优化器的导数、或对下层更新完整序列求导进入。引理 10（见附录）正式建立了 $\Phi_{\epsilon_\ell}(v)=\mathbb E_{Z\sim P_v}[G(v,\theta(Z))]$ 上由此得到的梯度恒等式。

**步骤 3：把下层训练长度贯穿到上层分析中。**

训练分布得分是下层运行期间产生的编码信号之得分增量之和。这些增量在全部 $K(N+1)$ 次调用上累加，因此得分的二阶矩与相应的对数密度 Hessian 矩都随 $Q_\ell$ 增长；引理 13 与引理 14（见附录）精确刻画了这一累加。这一增长有两个不同后果。第一，对 $\Phi_{\epsilon_\ell}$ 的得分函数表示求导会同时引入得分乘积项与对数密度 Hessian 项，它们的矩界蕴含 $L_\Phi=O(1+Q_\ell)$，如引理 17（见附录）所建立。第二，随机上层梯度估计量把取值差估计乘以训练分布得分，因此其二阶矩继承了得分的二阶矩，给出 $V_\Phi=O(1+Q_\ell)$，如引理 18（见附录）所建立。避开对下层更新完整序列求导，并没有消除对下层运行长度的依赖；在训练分布这一构造下，该依赖通过训练分布得分的各阶矩重新出现。

**步骤 4：合成交互复杂度。**

利用这些光滑性与二阶矩界，引理 19（见附录）给出 $T_o=O(L_\Phi V_\Phi\epsilon_o^{-2})=O((1+Q_\ell)^2\epsilon_o^{-2})=\widetilde{\mathcal O}(\delta_\ell^{-4}\epsilon_o^{-2})$。每次上层迭代执行一次代价为 $O(Q_\ell)$ 的下层运行。把上层预言机调用与最后那次全新的下层运行计入后，附录定理 5 的详细核算给出 $N_{\mathrm{env}}=O(Q_\ell^3\epsilon_o^{-2})=\widetilde{\mathcal O}(\delta_\ell^{-6}\epsilon_o^{-2})$。因此因子 $\delta_\ell^{-6}$ 可分解为三个 $\delta_\ell^{-2}$：一个来自下层运行，一个来自得分诱导的光滑性，一个来自上层梯度的二阶矩。

这一分解不是信息论下界。在目前的构造之内，要改进对 $\delta_\ell$ 的依赖，至少要消除其中一个因子：降低一次下层运行的成本，阻止上层光滑性随训练分布得分增长，或者构造一个二阶矩对得分–长度依赖更弱的上层梯度估计量。

## 6 结论

我们提出了一个约束双层 RL 框架，它用一个性能受控的近似下层响应，替代可能不唯一的精确约束解映射。该响应由一个随机原对偶自然策略梯度算法构造；随机二值编码则通过对下层训练分布求导（而不是展开评论者、策略或投影对偶更新），给出无偏的得分函数式上层梯度。我们建立了下层的奖励保证与可行性保证、所诱导上层目标的平稳性，以及期望环境交互复杂度 $\widetilde{\mathcal{O}}(\delta_\ell^{-6}\epsilon_o^{-2})$，其中 $\delta_\ell$ 是可控的数值下层精度。有效响应精度为 $\epsilon_\ell=\max\{\sqrt{\epsilon_{\mathrm{bias}}},\delta_\ell\}$，因此仍保留相容函数近似地板。当 $\delta_\ell=\epsilon_o=\epsilon$ 时，交互复杂度变为 $\widetilde{\mathcal{O}}(\epsilon^{-8})$。

## A 扩展的相关工作

### A.1 双层优化

双层优化在超参数优化、元学习与层次化决策的背景下已被广泛研究。[Ghadimi et al., 2018] 是最早在下层问题凸性假设下为基于超梯度的双层算法建立样本复杂度保证的工作之一。[Chen et al., 2021] 随后提出了一个通用的随机双层优化框架，并应用于随机极小极大优化与强化学习；[Chen et al., 2022] 则为单时间尺度的随机双层方法建立了非渐近收敛保证。基于动量的方法进一步改进了双层优化的迭代复杂度 [Yang et al., 2021; Khanduri et al., 2021]。然而这些方法都依赖基于 Hessian 的计算，因而计算代价可能很高。

为缓解 Hessian 求逆的开销，若干工作提出了无 Hessian 或纯一阶的双层算法 [Li et al., 2022; Sow et al., 2022; Kwon et al., 2023; Liu et al., 2022]。基于惩罚的方法通过避免显式超梯度计算进一步简化了算法设计；其光滑性与正则性假设下的收敛保证在 [Shen et al., 2023; Kwon et al., 2024] 中建立。另一条工作线给出了基于值函数的双层问题重构 [Liu et al., 2021]。总体上，这些进展为双层 RL 算法的构造与分析提供了重要基础。

更近期，包络（envelope）类技术被引入以处理非光滑性与弱凸性。[Gao et al., 2023] 在下层凸性假设下提出了基于 Moreau 包络的重构，而 [Liu et al., 2024] 用 Moreau 包络设计了面向非凸双层优化的单循环、无 Hessian 方法。尽管有这些进展，多数既有分析仍要求下层目标满足光滑性、凸性或其他强正则性条件。

### A.2 双层强化学习

双层 RL 近来成为一种有用的建模范式，用于刻画元 RL、激励设计以及基于人类反馈的强化学习（RLHF）中出现的层次结构。早期工作为双层 RL 发展了随机逼近框架，常把双时间尺度更新与策略评估、策略改进结合。特别是 [Hong et al., 2023] 为一个双时间尺度双层框架建立了有限时间复杂度保证，并展示了其在演员–评论者方法上的应用。

面向 RL 与 RLHF 定制的惩罚式形式化由 [Shen et al., 2025] 提出，他们在光滑性与正则性假设下建立了收敛保证。[Gaur et al., 2025] 研究了双层 RL 的样本复杂度，刻画了嵌套策略优化带来的额外困难，并为无约束双层 RL 与双层优化给出了改进的样本复杂度保证。上下文双层 RL 在 [Thoma et al., 2024] 中得到探讨，该工作在 softmax 策略参数化下发展了一种基于超梯度的方法。

若干近期工作试图放松下层凸性假设。[Yang et al., 2025] 发展了不要求下层凸性的基于超梯度的双层 RL 算法，而 [Chakraborty et al., 2024] 为 RLHF 中的策略对齐提出了一个统一的双层框架。然而，多数既有的双层 RL 分析都假设下层问题无约束，并未说明其方法或保证如何推广到约束策略优化。

### A.3 约束双层优化

另一条活跃的研究线考虑带显式下层约束的双层优化。早期方法在下层问题强凸的假设下使用隐式超梯度或投影随机方法 [Tsaknakis et al., 2022; Xiao et al., 2023]。[Xu et al., 2023] 针对下层目标为凸、且含等式与不等式约束的问题，把超梯度近似与 Clarke 次微分结合起来。[Khanduri et al., 2023] 也为线性约束的双层优化发展了一种基于超梯度的方法，并在上层目标弱凸的条件下建立了收敛性。

上述方法都依赖计算代价高昂的基于 Hessian 的超梯度计算。[Kornowski et al., 2024] 为下层目标强凸的线性约束双层问题发展了一阶算法。[Jiang et al., 2024] 受原对偶形式化启发，为凸的下层约束提出了一阶惩罚方法，同时仍保留下层目标的强凸性。受包络构造启发的近端–拉格朗日方法与正则化间隙方法在 [Yao et al., 2024; Yao et al., 2025] 中被引入，以去除对下层强凸性的要求。

尽管这些方法大幅拓宽了约束双层优化的适用范围，它们的分析通常仍保留下层目标或约束的凸性假设。[Liu et al., 2023] 通过基于值函数的序列极小化方法去掉了下层凸性假设，但没有给出非渐近收敛保证。因此，既有的约束双层优化理论并不能直接给出面向约束双层 RL（其下层策略优化问题是不可凸的）的一般参数化策略梯度算法。在这一设定下，随着上层变量变化，约束解集可能不唯一且不稳定，因而相应的解映射未必满足既有技术所需的正则性。为此我们引入了一个直接用奖励次优性与约束违反量刻画的近似下层形式化，并在此基础上发展了一个样本高效的约束双层 RL 框架：它基于近似下层响应与训练分布得分函数梯度，避开对约束下层优化器及其原对偶更新求导。

## B 支撑算法

### B.1 下层原对偶自然策略梯度

对固定的上层参数 $v=(x,y)$，下层例程通过对拉格朗日函数 $J_L(\theta,\lambda;v)=J_r(\theta,x)+\lambda J_c(\theta,y)$ 施加原对偶更新来近似求解该 CMDP。在原对偶第 $k$ 次迭代，它在式 (9) 的二次型评论者目标上运行 $N$ 步朴素 SGD，以近似自然梯度方向 $F_\rho(\theta_k)^{-1}\nabla_\theta J_L(\theta_k,\lambda_k;v)$。最终的评论者迭代点 $\widehat\omega_k$ 被直接用于策略更新 $\theta_{k+1}=\theta_k+\eta\widehat\omega_k$。

乘子用一次独立的编码约束回报估计做投影下降更新：$\lambda_{k+1}=\Pi_{[0,\lambda_{\max}]}[\lambda_k-\zeta\widehat J_{c,\rho}(\theta_k;y)]$。每次评论者调用或约束预言机调用也会返回其编码奖励信号与编码约束信号的得分贡献。这些贡献被累加进完整的训练得分 $S$。经 $K$ 次迭代后，例程采样 $R\sim\operatorname{Unif}\{0,\ldots,K-1\}$，返回与已实现轨迹 $Z$ 相关联的随机策略参数 $\widehat\theta=\theta_R=\theta(Z)$ 以及 $S$。因此，算法 2 构造出双层形式化所需的近似下层响应，并提供上层梯度估计量所用的得分。

**算法 2. 用朴素 SGD 的下层原对偶自然策略梯度**

> **输入：** 上层参数 $v=(x,y)$、初始原变量参数 $\theta_0$、对偶初始化 $\lambda_0=0$、初始分布 $\rho_0$、原对偶迭代次数与评论者迭代次数 $K$ 与 $N$、步长 $\eta$、$\zeta$、$\beta$，以及固定对偶区间 $\Lambda=[0,\lambda_{\max}]$，其中 $\lambda_{\max}\geq\frac{4R}{(1-\gamma)\underline c}$。
> 1. 初始化累计编码得分 $S\gets0$。
> 2. **for** $k=0,\ldots,K-1$ **do**
>     3. 初始化 $\omega_{k,0}=0$。
>     4. **for** $n=0,\ldots,N-1$ **do**
>         5. 以 $(\theta_k,\omega_{k,n},\lambda_k,v)$ 调用算法 3，得到 $\widehat\nabla_\omega\mathcal L_\rho(\omega_{k,n};\theta_k,\lambda_k,v)$ 与得分 $S_{k,n}$。
>         6. 累加 $S\gets S+S_{k,n}$。
>         7. 更新 $\omega_{k,n+1}=\omega_{k,n}-\beta\widehat\nabla_\omega\mathcal L_\rho(\omega_{k,n};\theta_k,\lambda_k,v)$。
>     8. **end for**
>     9. 置 $\widehat\omega_k=\omega_{k,N}$。
>     10. 在 $(\theta_k,0,\lambda_k,v)$ 处独立调用算法 3，得到 $\widehat J_{c,\rho}(\theta_k;y)$ 与得分 $S_k^c$。
>     11. 累加 $S\gets S+S_k^c$。
>     12. 更新 $\theta_{k+1}=\theta_k+\eta\widehat\omega_k$ 与 $\lambda_{k+1}=\Pi_{[0,\lambda_{\max}]}[\lambda_k-\zeta\widehat J_{c,\rho}(\theta_k;y)]$。
> 13. **end for**
> 14. 独立采样 $R\sim\operatorname{Unif}\{0,\ldots,K-1\}$。
> 15. **return** $\widehat\theta=\theta_R=\theta(Z)$ 与完整得分 $S$。

### B.2 编码评论者与约束预言机

算法 3 使用几何时域采样。我们假设模拟器可以从 $\rho_0=\rho$ 开始一条占用采样轨迹，并重置到该轨迹采到的某个状态 $\widehat s$。在给定 $(\widehat s,\widehat a)$ 与先前历史的条件下，它可以带全新的转移随机性、动作采样随机性与编码随机性生成独立的后续轨迹。$Q$-后续把其第一个动作固定为 $\widehat a$，而 $V$-后续则从 $\pi_\theta(\cdot\mid\widehat s)$ 重新抽取第一个动作。

令 $\psi_\theta(s,a):=\nabla_\theta\log\pi_\theta(a\mid s)$。对每个被查询的奖励信号与约束信号，按式 (7) 独立采样二值编码符号并解码

$$
\widetilde r_j=2RB_j^r,
    \qquad
    \widetilde c_j=2CB_j^c. \tag{27}
$$

它们的得分增量分别嵌入 $v$ 的 $x$ 坐标块与 $y$ 坐标块，即

$$
s_{r,j}
    &=\begin{bmatrix}
        \dfrac{B_j^r\nabla_xr(s_j,a_j;x)}{2R+B_j^rr(s_j,a_j;x)}\\[1mm]
        0_{d_y}
      \end{bmatrix}
      \in\mathbb R^{d_v}, \tag{28} \\
s_{c,j}
    &=\begin{bmatrix}
        0_{d_x}\\[1mm]
        \dfrac{B_j^c\nabla_yc(s_j,a_j;y)}{2C+B_j^cc(s_j,a_j;y)}
      \end{bmatrix}
      \in\mathbb R^{d_v}. \tag{29}
$$

**算法 3. 编码的无偏评论者与约束采样**

> **输入：** 策略参数 $\theta$、评论者参数 $\omega$、对偶变量 $\lambda$、上层参数 $v=(x,y)$、折扣因子 $\gamma$、初始分布 $\rho_0=\rho$，以及上文描述的重置访问能力。
> 1. 初始化局部得分 $S_{\mathrm{loc}}\gets0$。
> 2. 采样 $T_0\sim\operatorname{Geo}(1-\gamma)$、$s_0\sim\rho_0$，以及 $a_0\sim\pi_\theta(\cdot\mid s_0)$。
> 3. **for** $j=0,\ldots,T_0$ **do**
>     4. 查询 $c_j=c(s_j,a_j;y)$，并按 $\mathbb P(B_j^c=b)=\frac12+\frac{b c_j}{4C}$（$b\in\{-1,+1\}$）采样 $B_j^c\in\{-1,+1\}$。
>     5. 解码 $\widetilde c_j=2CB_j^c$，并累加 $S_{\mathrm{loc}}\gets S_{\mathrm{loc}}+s_{c,j}$。
>     6. **if** $j<T_0$ **then**
>         7. 执行 $a_j$，观测 $s_{j+1}\sim P(\cdot\mid s_j,a_j)$，并采样 $a_{j+1}\sim\pi_\theta(\cdot\mid s_{j+1})$。
>     8. **end if**
> 9. **end for**
> 10. 置 $\widehat J_{c,\rho}(\theta;y)=\sum_{j=0}^{T_0}\widetilde c_j$，以及 $(\widehat s,\widehat a)=(s_{T_0},a_{T_0})$。
> 11. 独立采样 $T_Q\sim\operatorname{Geo}(1-\gamma)$，重置到 $\widehat s$，并置 $s_0=\widehat s$、$a_0=\widehat a$。
> 12. **for** $j=0,\ldots,T_Q$ **do**
>     13. 查询 $r_j=r(s_j,a_j;x)$ 与 $c_j=c(s_j,a_j;y)$。
>     14. 把它们独立编码为 $\widetilde r_j=2RB_j^r$ 与 $\widetilde c_j=2CB_j^c$。
>     15. 累加 $S_{\mathrm{loc}}\gets S_{\mathrm{loc}}+s_{r,j}+s_{c,j}$。
>     16. **if** $j<T_Q$ **then**
>         17. 执行 $a_j$，观测 $s_{j+1}\sim P(\cdot\mid s_j,a_j)$，并采样 $a_{j+1}\sim\pi_\theta(\cdot\mid s_{j+1})$。
>     18. **end if**
> 19. **end for**
> 20. 置 $\widehat Q_r^{\pi_\theta}(\widehat s,\widehat a)=\sum_{j=0}^{T_Q}\widetilde r_j$ 与 $\widehat Q_c^{\pi_\theta}(\widehat s,\widehat a)=\sum_{j=0}^{T_Q}\widetilde c_j$。
> 21. 独立采样 $T_V\sim\operatorname{Geo}(1-\gamma)$，重置到 $\widehat s$，置 $s_0=\widehat s$，并采样 $a_0\sim\pi_\theta(\cdot\mid s_0)$。
> 22. **for** $j=0,\ldots,T_V$ **do**
>     23. 查询奖励与约束，并把它们独立编码为 $\widetilde r_j$ 与 $\widetilde c_j$。
>     24. 累加 $S_{\mathrm{loc}}\gets S_{\mathrm{loc}}+s_{r,j}+s_{c,j}$。
>     25. **if** $j<T_V$ **then**
>         26. 执行 $a_j$，观测 $s_{j+1}\sim P(\cdot\mid s_j,a_j)$，并采样 $a_{j+1}\sim\pi_\theta(\cdot\mid s_{j+1})$。
>     27. **end if**
> 28. **end for**
> 29. 置 $\widehat V_r^{\pi_\theta}(\widehat s)=\sum_{j=0}^{T_V}\widetilde r_j$ 与 $\widehat V_c^{\pi_\theta}(\widehat s)=\sum_{j=0}^{T_V}\widetilde c_j$。
> 30. 组成 $\widehat A_r^{\pi_\theta}=\widehat Q_r^{\pi_\theta}-\widehat V_r^{\pi_\theta}$、$\widehat A_c^{\pi_\theta}=\widehat Q_c^{\pi_\theta}-\widehat V_c^{\pi_\theta}$，以及 $\widehat A_{L,\lambda}^{\pi_\theta}=\widehat A_r^{\pi_\theta}+\lambda\widehat A_c^{\pi_\theta}$。
> 31. 计算 $\widehat F_\rho(\theta)=\psi_\theta(\widehat s,\widehat a)\psi_\theta(\widehat s,\widehat a)^\top$ 与 $\widehat H_\rho(\theta,\lambda)=\widehat A_{L,\lambda}^{\pi_\theta}\psi_\theta(\widehat s,\widehat a)$。
> 32. 组成 $\widehat\nabla_\omega\mathcal L_\rho(\omega;\theta,\lambda,v)=\widehat F_\rho(\theta)\omega-(1-\gamma)^{-1}\widehat H_\rho(\theta,\lambda)$。
> 33. **return** $\widehat J_{c,\rho}(\theta;y)$、$\widehat\nabla_\omega\mathcal L_\rho(\omega;\theta,\lambda,v)$ 与 $S_{\mathrm{loc}}$。

解码后的信号在条件下无偏，因此评论者梯度估计量与约束回报估计量保留下层分析所需的均值。同时，在完整编码轨迹给定的条件下，返回的策略对 $v$ 没有额外的显式依赖。

## C 定理 2 的证明

### C.1 定理 2 各假设的合理性说明

#### C.1.1 关于假设 4 的讨论

受控转移核的弱连续性，以及单步奖励函数与约束函数的连续性，是连续空间 MDP 与强化学习理论中的标准正则性条件。[Kara et al., 2023] 在转移核弱连续、且单步成本连续有界的条件下研究了通用状态与动作空间上的 Q 学习；[Kara et al., 2026] 在连续空间平均代价 MDP 的近似与学习结果中使用了弱连续动力学。在约束折扣设定下，[Feinberg et al., 2020] 研究了弱连续框架下的 Borel 状态 CMDP。这些文献为我们假设中"弱连续 + 状态正则性"这一部分提供了先例，但并不为这里施加的每一个条件提供先例。我们的欧氏状态空间与有限动作空间是这些工作中更一般的 Borel 空间形式化的特例。

额外的密度条件并不是最优策略存在性的根本要求，施加它是为了让初始分布、转移核与折扣占用可以用普通密度

$$\rho(s),\qquad p(s'\mid s,a),\qquad d_\rho^\pi(s),$$

表示，并让下面的表达式可以写成 Lebesgue 积分。对每个动作，这里施加的状态连续性，连同假设 1 中施加的关于上层变量的可微性，使这些信号在各自欧氏变量上分别连续，因而联合 Borel 可测，正如下文所需。

作为一个具体例子，取

$$\mathcal S=\mathbb R^{d_s},\qquad
\mathcal A=\{1,\ldots,m\},$$

并考虑加性噪声动力学

$$s_{t+1}=f_a(s_t)+\xi_t^a,
\qquad
\xi_t^a\sim\mathcal N(0,\Sigma_a),
\qquad
\Sigma_a\succ0,$$

其中每个 $f_a:\mathbb R^{d_s}\to\mathbb R^{d_s}$ 连续。此时转移核具有 Lebesgue 密度

$$p(s'\mid s,a)=\mathcal N(s';f_a(s),\Sigma_a).$$

若初始状态也绝对连续，例如

$$s_0\sim\mathcal N(m_0,\Sigma_0),
\qquad
\Sigma_0\succ0,$$

则 $\rho$ 同样存在 Lebesgue 密度。为验证弱连续性，取有界连续函数 $h$，并设 $s_n\to s$。在 $\xi^a$ 的同一实现下，$f_a$ 的连续性给出

$$f_a(s_n)+\xi^a\longrightarrow f_a(s)+\xi^a
\qquad\text{almost surely}.$$

于是有界收敛定理给出

$$\mathbb E[h(f_a(s_n)+\xi^a)]
\longrightarrow
\mathbb E[h(f_a(s)+\xi^a)],$$

等价地，

$$\int_{\mathcal S}h(s')p(s'\mid s_n,a)\,ds'
\longrightarrow
\int_{\mathcal S}h(s')p(s'\mid s,a)\,ds'.$$

因此，若 $r(\cdot,a;x)$ 与 $c(\cdot,a;y)$ 关于状态连续，假设 4 中全部状态正则性要求都成立。关于上层参数的一致有界性与导数要求，则由假设 1 单独处理。

#### C.1.2 关于假设 5 的讨论

策略得分的一致有界性，是有限样本策略梯度分析中常见的正则性条件；例如见 [Bedi et al., 2022]、[Papini et al., 2022] 与 [Fatkhullin et al., 2023]。Fatkhullin 等人还施加了得分的 Lipschitz 连续性，[Zhang et al., 2023] 的假设 5.1 亦然。这些文献为"有界得分 + Lipschitz 得分"这一具体条件提供了先例，但并不针对假设 5 的每一个组成部分。

一致初始化界是对所选策略类与初始化的显式要求；它在非紧状态空间上并非自动成立。只要策略类能够表示，一个与状态无关的均匀初始策略即可满足它。

#### C.1.3 关于假设 6 的讨论

Fisher 信息矩阵的一致正定性，被用于策略梯度与自然策略梯度方法的全局分析与有限样本分析 [Liu et al., 2020; Ding et al., 2022; Fatkhullin et al., 2023]。它也被 [Mondal et al., 2024] 的一般参数化 CMDP 分析所假设。除了保证自然梯度 $F_\rho(\theta)^{-1}\nabla J(\theta)$ 良定义之外，该条件还使二次型相容函数目标成为 $\mu_F$-强凸的，从而给出下文所用的评论者几何收敛。既有工作也讨论了具体的 Fisher 非退化函数类：具有固定正定协方差与适当满秩均值参数化的高斯策略，以及指数族策略中更广的子类；见 [Fatkhullin et al., 2023] 与 [Ding et al., 2022] 第 8 节。这些例子需要对参数化施加结构性条件，并不意味着任意高斯策略或指数族策略都满足 Fisher 非退化。

#### C.1.4 关于假设 7 的讨论

上面的"迁移"形式是在最优 CMDP 策略的占用分布下评估相容函数残差的平方。类似假设出现在一般参数化 CMDP 分析中 [Bai et al., 2023; Mondal et al., 2024; Mondal et al., 2026]，其基础是无约束自然策略梯度分析所用的相容函数近似条件 [Agarwal et al., 2020; Liu et al., 2020]。因此，$\epsilon_{\rm bias}$ 记录了得分函数特征类的表达能力误差。在既有工作所识别的设定中，对直接参数化或 softmax 策略等**完全**参数化，该误差为零，线性 MDP 也有类似的精确表示结果；而足够丰富的类可以使该误差变小 [Bai et al., 2023; Mondal et al., 2024]。对受限策略类，$\epsilon_{\rm bias}>0$ 明确保留了不可消除的表示失配，而不是把它藏进优化误差里。

由于拉格朗日优势 $A_{L,\lambda}^{\pi_\theta}=A_r^{\pi_\theta}+\lambda A_c^{\pi_\theta}$ 显式依赖 $\lambda$，扩大对偶区间可能会提高"在 $[0,\lambda_{\max}]$ 上一致成立"所需的相容函数近似常数。因此，后文可行性界中出现的因子 $2/\lambda_{\max}$ 应理解为归一化因子，而不是任意压低近似地板的机制。由于 $\lambda_{\max}$ 由一致 Slater 条件固定，所得的 $\epsilon_{\rm bias}$ 被当作依赖问题的常数，并可能继承对 Slater 裕度的依赖。

式 (18) 中的损失是在最优策略占用密度下评估的非负残差平方。式 (18) 的损失是式 (9) 中评论者目标的迁移对应物：把同一残差平方放在最优策略占用而非当前策略占用下评估。因子 $(1-\gamma)^{-1}$ 与归一化占用的约定以及第 4.2 节的自然梯度定义一致。

#### C.1.5 关于假设 2 的讨论

**普通 Slater 条件。**

**普通 Slater 条件。**

对一个固定的 CMDP，存在具有正裕度的内点可行策略，是原对偶约束 RL 分析中的标准条件 [Bai et al., 2023; Mondal et al., 2024; Mondal et al., 2026]。它支撑强对偶性，并给出最优拉格朗日乘子的有限界。这些文献对固定 CMDP 施加 Slater 条件，并不要求裕度对双层上层参数一致。

**关于上层参数的一致性。**

我们的假设更强，因为约束函数随 $y$ 变化。不过，当严格可行性是由约束参数化的结构性方式（而不是通过对上层变量做投影）保证时，所需的这种一致性与无约束的上层更新是相容的。一个简单的充分构造是

$$c(s,a;y)=c_0(s,a)+\Delta c(s,a;y),$$

其中由上层参数引入的扰动一致有界：

$$|\Delta c(s,a;y)|\le \delta,
\qquad
\forall (s,a,y).$$

假设存在一个平稳策略 $\pi_{\mathrm{safe}}$ 使得

$$J_{c_0}(\pi_{\mathrm{safe}})
\ge
\underline c+\frac{\delta}{1-\gamma}$$

（某个 $\underline c>0$）。则对每个 $y\in\mathbb R^{d_y}$，

$$J_c(\pi_{\mathrm{safe}},y)
\ge
J_{c_0}(\pi_{\mathrm{safe}})
-
\frac{\delta}{1-\gamma}
\ge
\underline c.$$

因此同一策略在整个上层参数空间上都严格可行，且裕度一致。

当 $y$ 无约束、但通过一个有界映射（如 sigmoid 或 $\tanh$ 参数化）进入约束函数时，这类构造是很自然的。因此可以这样理解假设 2：它是一个确保全局严格可行性的结构性要求，而不是要求把上层迭代点显式投影到紧集上。

#### C.1.6 满足假设 5–7 的一族有限动作策略类

本小节用一个充分构造说明：假设 4–7 可以在有限动作空间下同时成立。

**环境。**

取附录 C.1.1 中的加性噪声连续状态模型，$\mathcal S=\mathbb R^{d_s}$，初始分布为高斯，奖励函数与约束函数关于状态连续且满足假设 1。此时假设 4 成立。对参数维数 $d_\theta=d$，令动作空间由 $4d$ 个动作组成：

$$\mathcal A=\{a_{i,j}:i=1,\ldots,d,\ j=1,\ldots,4\}.$$

**策略类。**

令 $\bar p:=1/(4d)$，并固定 $0<\delta<\bar p$。对每个状态 $s$ 与每个 $\theta\in\mathbb R^{d}$，定义

$$\begin{aligned}
\pi_\theta(a_{i,1}\mid s)&=\bar p+\delta\sin\theta_i, &
\pi_\theta(a_{i,2}\mid s)&=\bar p-\delta\sin\theta_i,\\
\pi_\theta(a_{i,3}\mid s)&=\bar p+\delta\cos\theta_i, &
\pi_\theta(a_{i,4}\mid s)&=\bar p-\delta\cos\theta_i.
\end{aligned}$$

每四个概率为一组，和为 $4\bar p=1/d$，因此 $4d$ 个概率之和为 1。策略与状态无关。对第 $i$ 组中的动作，$\log\pi_\theta(a\mid s)$ 只依赖 $\theta_i$，因此 $\nabla_\theta\log\pi_\theta(a\mid s)$ 只有第 $i$ 个坐标非零。

**假设 5。**

每个概率满足 $\pi_\theta(a\mid s)\geq\bar p-\delta>0$，因此对每个 $\theta$ 全支撑成立；对任意 $\theta_0$，初始化条件以 $p_0=\bar p-\delta$ 成立。对 $a=a_{i,1}$，

$$\frac{\partial}{\partial\theta_i}\log\pi_\theta(a_{i,1}\mid s)
=\frac{\delta\cos\theta_i}{\bar p+\delta\sin\theta_i},
\qquad
\frac{\partial^2}{\partial\theta_i^2}\log\pi_\theta(a_{i,1}\mid s)
=-\frac{\delta\sin\theta_i}{\bar p+\delta\sin\theta_i}
-\frac{\delta^2\cos^2\theta_i}{(\bar p+\delta\sin\theta_i)^2}.$$

该组内其余三个动作给出类似表达式，分子至多相差符号，分母形如 $\bar p\pm\delta\sin\theta_i$ 或 $\bar p\pm\delta\cos\theta_i$。由于每个分母至少为 $\bar p-\delta$，

$$\|\nabla_\theta\log\pi_\theta(a\mid s)\|\leq\frac{\delta}{\bar p-\delta}=:G_\pi,
\qquad
\|\nabla_\theta^2\log\pi_\theta(a\mid s)\|
\leq\frac{\delta}{\bar p-\delta}+\frac{\delta^2}{(\bar p-\delta)^2}=:L_\pi,$$

其中 Hessian 为对角阵且只有一个非零元。中值定理随即给出式 (17) 中的 Lipschitz 界。

**假设 6。**

由于第 $i$ 组中动作的得分只支撑在坐标 $i$ 上，$F_\rho(\theta)$ 为对角阵。又因策略不依赖状态，状态占用可积掉，于是

$$\begin{aligned}
F_{ii}(\theta)
&=\sum_{j=1}^4\frac{\big(\partial_{\theta_i}\pi_\theta(a_{i,j}\mid s)\big)^2}
{\pi_\theta(a_{i,j}\mid s)}\\
&=\delta^2\cos^2\theta_i\Big(\frac{1}{\bar p+\delta\sin\theta_i}
+\frac{1}{\bar p-\delta\sin\theta_i}\Big)
+\delta^2\sin^2\theta_i\Big(\frac{1}{\bar p+\delta\cos\theta_i}
+\frac{1}{\bar p-\delta\cos\theta_i}\Big).
\end{aligned}$$

每个分母至多为 $\bar p+\delta$，故 $F_{ii}(\theta)\geq 2\delta^2/(\bar p+\delta)$。于是对 $\theta$ 一致地有 $F_\rho(\theta)\succeq\mu_FI$，其中 $\mu_F:=2\delta^2/(\bar p+\delta)>0$。与冗余的表格型 softmax 参数化（其 Fisher 矩阵奇异）不同，这一策略类的 Fisher 矩阵非退化。

**假设 7。**

令 $B_L:=R+\lambda_{\max}C$。对每个 $\lambda\in[0,\lambda_{\max}]$，单步拉格朗日信号 $r+\lambda c$ 被 $B_L$ 界住，故 $|A_{L,\lambda}^{\pi_\theta}(s,a;v)|\leq 2B_L/(1-\gamma)$。由策略梯度恒等式 $\nabla_\theta J_L(\theta,\lambda;v)=(1-\gamma)^{-1}\mathbb E_{\nu_\rho^{\pi_\theta}}[\psi_\theta A_{L,\lambda}^{\pi_\theta}]$，

$$\|\nabla_\theta J_L(\theta,\lambda;v)\|\leq\frac{2B_LG_\pi}{(1-\gamma)^2},
\qquad\text{hence}\qquad
\|\omega_{\theta,\lambda}^\star\|
=\|F_\rho(\theta)^{-1}\nabla_\theta J_L(\theta,\lambda;v)\|
\leq\frac{2B_LG_\pi}{\mu_F(1-\gamma)^2}.$$

因此 $|\psi_\theta(s,a)^\top\omega_{\theta,\lambda}^\star|\leq 2B_LG_\pi^2/(\mu_F(1-\gamma)^2)$，且 $|A_{L,\lambda}^{\pi_\theta}(s,a;v)/(1-\gamma)|\leq 2B_L/(1-\gamma)^2$，于是式 (18) 中的残差在每个 $(s,a)$ 处都被 $2B_L(1+G_\pi^2/\mu_F)/(1-\gamma)^2$ 界住。由于 $d_\rho^{\pi^\star}$ 与 $\pi^\star$ 都是概率分布，假设 7 以

$$\epsilon_{\rm bias}
=\left[\frac{2B_L}{(1-\gamma)^2}\Big(1+\frac{G_\pi^2}{\mu_F}\Big)\right]^2$$

成立。连同附录 C.1.1 的加性噪声连续状态模型，这给出了一个使假设 4–7 同时成立的有限动作实例。

### C.2 定理 2 的支撑引理

对平稳策略 $\pi$，用下式定义其归一化折扣状态占用密度与状态–动作占用密度：

$$
d_\rho^\pi(s):=(1-\gamma)\sum_{t=0}^{\infty}\gamma^t
p_t^\pi(s),
\qquad
\nu_\rho^\pi(s,a):=d_\rho^\pi(s)\pi(a\mid s), \tag{30}
$$

其中 $p_t^\pi$ 是在 $s_0\sim\rho$、策略为 $\pi$ 时 $s_t$ 的密度。这些密度满足

$$
d_\rho^\pi(s')=(1-\gamma)\rho(s')
+\gamma\sum_{a\in\mathcal A}\int_{\mathcal S}
p(s'\mid s,a)\nu_\rho^\pi(s,a)\,ds. \tag{31}
$$

对固定的上层参数 $v=(x,y)$，回报关于占用密度是线性的：

$$
\begin{aligned}
J_r(\pi,x)&=\frac{1}{1-\gamma}\int_{\mathcal S}
\sum_{a\in\mathcal A}\nu_\rho^\pi(s,a)r(s,a;x)\,ds,\\
J_c(\pi,y)&=\frac{1}{1-\gamma}\int_{\mathcal S}
\sum_{a\in\mathcal A}\nu_\rho^\pi(s,a)c(s,a;y)\,ds.
\end{aligned} \tag{32}
$$

当 $v$ 固定时，$J_g(\pi)$ 对 $g\in\{r,c\}$ 表示相应的奖励回报或约束回报。

**引理 2（连续状态占用测度与 CMDP 对偶）** 在假设 4、假设 2 以及假设 1 的有界性部分下，对每个固定的 $v$，未参数化的 CMDP 存在最优平稳随机策略 $\pi^\star$ 与有限的最优乘子 $\lambda^\star(v)\geq0$。对一切 $\lambda\geq0$ 记 $J_L(\pi,\lambda;v):=J_r(\pi,x)+\lambda J_c(\pi,y)$，则

$$
J_r^\star(v)
=\min_{\lambda\geq0}\max_\pi J_L(\pi,\lambda;v)
=\max_\pi J_L(\pi,\lambda^\star(v);v), \tag{33}
$$

并且对每个平稳随机策略 $\pi$ 与每个 $\lambda\geq0$，鞍点不等式

$$
J_L(\pi,\lambda^\star(v);v)
\leq J_L(\pi^\star,\lambda^\star(v);v)
=J_r^\star(v)
\leq J_L(\pi^\star,\lambda;v) \tag{34}
$$

成立。

此外，折扣占用测度的任何平均（包括期望）仍是某个平稳随机策略的占用测度。该策略与 $\pi^\star$ 都不必属于参数化策略类。

**证明.** 只在本证明中，我们把密度与其对应的 Borel 概率测度等同起来。具体地，对每个 Borel 集 $E\subseteq\mathcal S$，

$$\rho(E):=\int_E\rho(s)\,ds,\qquad
P(E\mid s,a):=\int_Ep(s'\mid s,a)\,ds',\qquad
\nu_\rho^\pi(E\times\{a\}):=\int_E\nu_\rho^\pi(s,a)\,ds.$$

令 $\mathcal D_\rho$ 表示 $\mathcal S\times\mathcal A$ 上满足下述折扣流方程的概率测度 $\nu$ 的集合：其状态边缘 $\nu_{\mathcal S}$ 对每个 Borel 集 $E\subseteq\mathcal S$ 满足

$$
\nu_{\mathcal S}(E)
=(1-\gamma)\rho(E)
+\gamma\sum_{a\in\mathcal A}
\int_{\mathcal S}P(E\mid s,a)\,\nu(\mathrm ds,\{a\}) \tag{35}
$$

由式 (31)，每个具有式 (30) 所示占用密度的概率测度都满足该方程。反之，在 Borel 状态空间上做分解（disintegration）可得 $\nu(\mathrm ds,\{a\})=\nu_{\mathcal S}(\mathrm ds)\pi(a\mid s)$，其中 $\pi$ 是一个 Borel 平稳随机策略（在 $\nu_{\mathcal S}$-零测集上可任意定义）。对该固定策略，状态边缘流方程的右端在总变差意义下是以 $\gamma$ 为因子的压缩映射，其唯一解为 $d_\rho^\pi$，故 $\nu=\nu_\rho^\pi$。因此 $\mathcal D_\rho$ 恰好是平稳策略占用测度的集合。其定义方程是线性的，故它是凸集；且对随机占用测度的期望封闭（由对式 (35) 积分即得）。

下面我们在不假设 $\mathcal S$ 紧的条件下证明弱紧性。对每个固定时刻 $t$，从 $\rho$ 可达的状态分布族在所有策略上一致胎紧（tight）。这可由归纳法得到。初始分布 $\rho$ 胎紧，因为它是欧氏空间闭子集（一个 Polish 空间）上的 Borel 概率测度。归纳步：取一个对所有时刻 $t$ 分布都一致承载任意高概率的紧集。在该紧集上，$P$ 的弱连续性与 $\mathcal A$ 的有限性使下一步核族弱紧，因而一致胎紧。于是对所有时刻 $(t+1)$ 的分布都承载高概率的紧集存在，只差离开第一个紧集的概率。归纳命题得证。来自时刻 $t\geq m$ 的占用质量为 $\gamma^m$，且与策略无关。把这一尾部界与有限多个时刻 $0,\ldots,m-1$ 上的胎紧性结合，即得 $\mathcal D_\rho$ 的一致胎紧性。最后，用任何有界连续函数 $f$ 对验证流方程，其形式在弱极限下保持不变，因为 $Pf(s,a)$ 在 $\mathcal S\times\mathcal A$ 上有界连续。这类测试函数决定 Borel 概率测度，故 $\mathcal D_\rho$ 弱闭。由 Prokhorov 定理即得弱紧性。

尽管密度在任意弱极限下未必保持，但在这个受流方程约束的集合内它们确实保持：对任意 Lebesgue 零测集 $E$，密度假设给出对一切 $(s,a)$ 有 $\rho(E)=P(E\mid s,a)=0$，而式 (35) 蕴含 $\nu_{\mathcal S}(E)=0$。每个动作分量都被状态边缘支配，故每个 $\nu\in\mathcal D_\rho$ 都存在联合占用密度。于是这一基于测度的紧性论证，恰好适用于文中其他地方所用的基于密度的策略模型。

对固定的 $v$，定义可达的"约束–奖励"二元组集合

$$\mathcal K_v
:=\left\{
\left(\frac{\int c(s,a;y)\,\mathrm d\nu}{1-\gamma},
      \frac{\int r(s,a;x)\,\mathrm d\nu}{1-\gamma}\right)
:\nu\in\mathcal D_\rho
\right\}.$$

假设 4 给出的状态连续性与假设 1 给出的有界性使 $\mathcal K_v$ 紧，线性性使它凸。由 Slater 可行性，其第一个坐标非负的子集非空且紧。因此最大化第二个坐标即可达到 $J_r^\star(v)$；再做分解即得一个最优平稳随机策略 $\pi^\star$。

为完整起见，把凸集 $\mathcal K_v$ 与不相交的开凸集 $\{(q,z):q>0,\ z>J_r^\star(v)\}$ 分离。分离超平面定理给出不同时为零的系数 $b_c,b_r\geq0$，使得

$$b_c q+b_r z\leq b_r J_r^\star(v)
\qquad\text{for every }(q,z)\in\mathcal K_v.$$

非负性来自该开集在每个正坐标方向上无界。Slater 可行性给出 $\mathcal K_v$ 中一个 $q>0$ 的点，从而排除 $b_r=0$。于是 $\lambda^\star(v):=b_c/b_r$ 有限且非负，并且

$$J_r(\pi,x)+\lambda^\star(v)J_c(\pi,y)\leq J_r^\star(v)
\qquad\text{for every }\pi.$$

在 $\pi^\star$ 处，可行性与最优性给出反向不等式，故取等号，并得互补松弛 $\lambda^\star(v)J_c(\pi^\star,y)=0$。对任意 $\lambda\geq0$，可行性给出 $\max_\pi J_L(\pi,\lambda;v)\geq J_L(\pi^\star,\lambda;v)\geq J_r^\star(v)$。这些观察证明了式 (33) 与式 (34)，包括对偶的可达性。

∎

上述鞍点属于未参数化的"策略–乘子"问题。对 $(\theta,\lambda)$ 坐标下的鞍点，此处不作任何存在性或凸性断言。

一致裕度使得整个双层算法可以只用一个对偶投影区间。设 $\lambda^\star(v)\geq0$ 是引理 2 给出的最优乘子。由式 (33)，

$$J_r^\star(v)
=\max_\pi\{J_r(\pi,x)+\lambda^\star(v)J_c(\pi,y)\}
\geq J_r(\pi_{\rm sl}(v),x)+\lambda^\star(v)c_0(v).$$

又由假设 1，$|r(s,a;x)|\leq R$ 一致成立，故

$$
0\leq\lambda^\star(v)
\leq\frac{J_r^\star(v)-J_r(\pi_{\rm sl}(v),x)}{c_0(v)}
\leq\frac{2R}{(1-\gamma)c_0(v)}
\leq\frac{2R}{(1-\gamma)\underline c}. \tag{36}
$$

于是固定一个满足

$$
\lambda_{\max}\geq\frac{4R}{(1-\gamma)\underline c} \tag{37}
$$

的有限端点。这里 $R>0$ 是奖励幅值界。此时对每个 $v$ 都有 $\lambda_{\max}\geq2\lambda^\star(v)$，正符合 Slater 解耦论证的要求。$\pi_{\rm sl}(v)$ 与 $c_0(v)$ 都不用于下层更新；算法只使用固定的对偶区间。特别地，其端点对 $v$ 没有显式依赖。

在余下的证明中，令

$$b_k
:=
\nabla_\theta
J_L(\theta_k,\lambda_k;v),
\qquad
F_k
:=
F_\rho(\theta_k),$$

以及

$$\omega_k^\star
=
F_k^{-1}b_k.$$

由假设 5–6，存在常数 $R_\omega<\infty$，使得对 $k$ 一致地有

$$
\|\omega_k^\star\|
\leq
R_\omega. \tag{38}
$$

**编码下层预言机的性质。** 我们首先说明：上层分析所需的信号编码，保留下层评论者与对偶更新所用总体量的条件均值。

**引理 3（随机二值编码的无偏性）** 设 $a(v)$ 是满足 $|a(v)|\leq A$ 的标量信号，$B\in\{-1,+1\}$ 满足

$$\mathbb P_v(B=b)
=
\frac12+\frac{b\,a(v)}{4A},
\qquad b\in\{-1,+1\}.$$

若 $\widetilde a=2AB$，则

$$\mathbb E[\widetilde a\mid a(v)]
=
a(v).$$

因此，把几何时域下层预言机中的每个采样奖励信号与约束信号替换为其独立解码的二值编码信号，会保留约束回报估计量与评论者梯度估计量的条件均值：

$$\mathbb E_k[
\widehat J_{c,\rho}(\theta_k;y)
]
=
J_{c,\rho}(\theta_k;y),$$

并且对每个评论者向量 $\omega$，

$$\mathbb E_{k,n}
\left[
\widehat\nabla_\omega
\mathcal L_\rho
(\omega;\theta_k,\lambda_k,v)
\right]
=
\nabla_\omega
\mathcal L_\rho
(\omega;\theta_k,\lambda_k,v).$$

这里 $\mathbb E_k[\cdot]$ 表示在截至策略迭代 $k$ 的下层历史上取条件期望，$\mathbb E_{k,n}[\cdot]$ 则进一步在截至内层迭代 $n$ 的评论者历史上取条件。

**证明.** 由定义，

$$\mathbb E[\widetilde a]
=
2A
\left[
\mathbb P(B=1)-\mathbb P(B=-1)
\right].$$

代入编码概率得

$$\mathbb E[\widetilde a]
=
2A
\left[
\left(
\frac12+\frac{a(v)}{4A}
\right)
-
\left(
\frac12-\frac{a(v)}{4A}
\right)
\right]
=
a(v).$$

任取一条已实现的状态–动作轨迹作为条件。每个解码后的奖励信号与约束信号对其原始信号的条件下无偏。由于评论者预言机所用的回报、$Q$ 函数、$V$ 函数与优势估计量都是这些信号的线性组合，迭代期望给出

$$\mathbb E[
\widehat A_r^{\pi_\theta}(s,a)
\mid s,a
]
=
A_r^{\pi_\theta}(s,a)$$

与

$$\mathbb E[
\widehat A_c^{\pi_\theta}(s,a)
\mid s,a
]
=
A_c^{\pi_\theta}(s,a).$$

因此

$$\mathbb E[
\widehat A_{L,\lambda}^{\pi_\theta}(s,a)
\mid s,a
]
=
A_{L,\lambda}^{\pi_\theta}(s,a).$$

Fisher 估计量不依赖奖励信号或约束信号，故

$$\mathbb E[
\widehat F_\rho(\theta)
]
=
F_\rho(\theta).$$

把这两个恒等式与

$$\widehat\nabla_\omega\mathcal L_\rho
=
\widehat F_\rho(\theta)\omega
-
\frac{1}{1-\gamma}
\widehat H_\rho(\theta,\lambda)$$

结合，得到

$$\mathbb E[
\widehat\nabla_\omega\mathcal L_\rho
(\omega;\theta,\lambda,v)
]
=
F_\rho(\theta)\omega
-
\nabla_\theta J_L(\theta,\lambda;v),$$

这恰好就是 $\nabla_\omega\mathcal L_\rho(\omega;\theta,\lambda,v)$。约束回报的恒等式同理可得。

∎

编码增大了下层预言机的方差，但不改变其均值。下面的引理记录了后文所需的矩性质。

**引理 4（随机评论者误差的二阶矩）** 存在与 $k,n$ 无关的有限常数 $\sigma_0^2,\sigma_1^2$，使得

$$\mathbb E_{k,n}
\left[
\left\|
\widehat\nabla_\omega\mathcal L_\rho
(\omega;\theta_k,\lambda_k,v)
-
\nabla_\omega\mathcal L_\rho
(\omega;\theta_k,\lambda_k,v)
\right\|^2
\right]
\leq
\sigma_0^2
+
\sigma_1^2
\|\omega-\omega_k^\star\|^2.$$

此外，编码约束回报估计量满足

$$\mathbb E_k
\left[
\widehat J_{c,\rho}(\theta_k;y)^2
\right]
\leq
C_J^2$$

（$C_J$ 为有限常数）。

**证明.** 记

$$\widehat g_k(\omega)
=
\widehat F_k\omega-\widehat b_k,
\qquad
g_k(\omega)
=
F_k\omega-b_k.$$

由于

$$\omega
=
(\omega-\omega_k^\star)+\omega_k^\star,$$

我们有

$$\widehat g_k(\omega)-g_k(\omega)
=
(\widehat F_k-F_k)(\omega-\omega_k^\star)
+
\left(
\widehat F_k\omega_k^\star-\widehat b_k
\right),$$

其中

$$F_k\omega_k^\star-b_k=0.$$

因此

$$\|
\widehat g_k(\omega)-g_k(\omega)
\|^2
\leq
2\|\widehat F_k-F_k\|^2
\|\omega-\omega_k^\star\|^2
+
2\|
\widehat F_k\omega_k^\star-\widehat b_k
\|^2.$$

由假设 5，

$$\|\widehat F_k\|
\leq
G_\pi^2,
\qquad
\|F_k\|
\leq
G_\pi^2,$$

从而

$$\|\widehat F_k-F_k\|
\leq
2G_\pi^2.$$

于是第一项被

$$8G_\pi^4
\|\omega-\omega_k^\star\|^2$$

界住。解码信号分别被 $2R$ 与 $2C$ 界住。对 $\gamma<1$，几何时域具有任意固定阶的有限矩。连同有界得分函数与式 (38)，这意味着存在有限的一致常数 $\sigma_\star^2$ 满足

$$\mathbb E_k
\left[
\|
\widehat F_k\omega_k^\star-\widehat b_k
\|^2
\right]
\leq
\sigma_\star^2.$$

因此命题成立，例如可取

$$\sigma_1^2=8G_\pi^4,
\qquad
\sigma_0^2=2\sigma_\star^2.$$

同样的"有界信号 + 几何时域"论证也给出 $\widehat J_{c,\rho}(\theta_k;y)$ 的有限一致二阶矩界 $C_J^2$。

∎

**朴素 SGD 自然梯度估计。** 下面我们建立 [Mondal et al., 2024] 中加速评论者分析的朴素 SGD 对应版本。

**引理 5（朴素 SGD 评论者的偏差与均方误差）** 固定下层迭代 $k$。令

$$\omega_{k,n+1}
=
\omega_{k,n}
-
\beta
\widehat\nabla_\omega
\mathcal L_\rho
(\omega_{k,n};\theta_k,\lambda_k,v),
\qquad
\omega_{k,0}=0.$$

设

$$0<\beta
\leq
\min
\left\{
\frac{1}{G_\pi^2},
\frac{\mu_F}{\mu_F^2+\sigma_1^2}
\right\}.$$

则最后迭代点

$$\widehat\omega_k
=
\omega_{k,N}$$

满足

$$
\left\|
\mathbb E_k[\widehat\omega_k]
-
\omega_k^\star
\right\|
\leq
e^{-\beta\mu_F N}
R_\omega, \tag{39}
$$

以及

$$
\mathbb E_k
\left[
\|
\widehat\omega_k-\omega_k^\star
\|^2
\right]
\leq
(1-\beta\mu_F)^N R_\omega^2
+
\frac{\beta\sigma_0^2}{\mu_F}. \tag{40}
$$

因此

$$
\mathbb E_k
\left[
\|\widehat\omega_k\|^2
\right]
\leq
W_\omega^2, \tag{41}
$$

其中

$$
W_\omega^2
:=
4R_\omega^2
+
\frac{2\beta\sigma_0^2}{\mu_F}. \tag{42}
$$

**证明.** 定义

$$e_{k,n}
=
\omega_{k,n}-\omega_k^\star.$$

由于

$$\nabla_\omega
\mathcal L_\rho
(\omega;\theta_k,\lambda_k,v)
=
F_k(\omega-\omega_k^\star),$$

SGD 递推可写成

$$e_{k,n+1}
=
(I-\beta F_k)e_{k,n}
-
\beta\xi_{k,n},$$

其中

$$\xi_{k,n}
=
\widehat\nabla_\omega
\mathcal L_\rho
(\omega_{k,n};\theta_k,\lambda_k,v)
-
\nabla_\omega
\mathcal L_\rho
(\omega_{k,n};\theta_k,\lambda_k,v).$$

由引理 3，

$$\mathbb E_{k,n}[\xi_{k,n}]
=
0.$$

我们先分析条件均值。由于 $e_{k,n}$ 关于迭代 $n$ 抽取新样本之前的评论者历史可测，

$$\mathbb E_k[e_{k,n+1}]
=
(I-\beta F_k)
\mathbb E_k[e_{k,n}].$$

迭代展开得

$$\mathbb E_k[e_{k,N}]
=
(I-\beta F_k)^N e_{k,0}.$$

由于

$$\mu_F I
\preceq
F_k
\preceq
G_\pi^2I$$

且 $\beta\leq G_\pi^{-2}$，

$$\|I-\beta F_k\|
\leq
1-\beta\mu_F.$$

因此

$$\|
\mathbb E_k[e_{k,N}]
\|
\leq
(1-\beta\mu_F)^N
\|e_{k,0}\|.$$

利用 $\omega_{k,0}=0$ 与 $\|\omega_k^\star\|\leq R_\omega$，

$$\|
\mathbb E_k[\widehat\omega_k]
-
\omega_k^\star
\|
\leq
(1-\beta\mu_F)^N R_\omega
\leq
e^{-\beta\mu_FN}R_\omega,$$

即式 (39)。

至于均方误差，

$$\mathbb E_{k,n}
\|e_{k,n+1}\|^2
=
\|(I-\beta F_k)e_{k,n}\|^2
+
\beta^2
\mathbb E_{k,n}\|\xi_{k,n}\|^2,$$

因为交叉项在条件下为零。应用引理 4，

$$\mathbb E_{k,n}
\|e_{k,n+1}\|^2
\leq
(1-\beta\mu_F)^2
\|e_{k,n}\|^2
+
\beta^2
\left(
\sigma_0^2+\sigma_1^2\|e_{k,n}\|^2
\right).$$

因此

$$\mathbb E_{k,n}
\|e_{k,n+1}\|^2
=
\|(I-\beta F_k)e_{k,n}\|^2
+
\beta^2
\mathbb E_{k,n}\|\xi_{k,n}\|^2,$$

$$\mathbb E_{k,n}
\|e_{k,n+1}\|^2
\leq
(1-\beta\mu_F)^2
\|e_{k,n}\|^2
+
\beta^2
\left(
\sigma_0^2+\sigma_1^2\|e_{k,n}\|^2
\right).$$

因此

$$\mathbb E_{k,n}
\|e_{k,n+1}\|^2
\leq
\left[
1-2\beta\mu_F
+
\beta^2(\mu_F^2+\sigma_1^2)
\right]
\|e_{k,n}\|^2
+
\beta^2\sigma_0^2.$$

步长条件

$$\beta(\mu_F^2+\sigma_1^2)
\leq
\mu_F$$

蕴含

$$\mathbb E_{k,n}
\|e_{k,n+1}\|^2
\leq
(1-\beta\mu_F)
\|e_{k,n}\|^2
+
\beta^2\sigma_0^2.$$

取总期望并迭代展开得

$$\mathbb E_k
\|e_{k,N}\|^2
\leq
(1-\beta\mu_F)^N
\|e_{k,0}\|^2
+
\beta^2\sigma_0^2
\sum_{j=0}^{N-1}
(1-\beta\mu_F)^j.$$

利用

$$\sum_{j=0}^{N-1}
(1-\beta\mu_F)^j
\leq
\frac{1}{\beta\mu_F}$$

以及 $\|e_{k,0}\|\leq R_\omega$，得到

$$\mathbb E_k
\|e_{k,N}\|^2
\leq
(1-\beta\mu_F)^N R_\omega^2
+
\frac{\beta\sigma_0^2}{\mu_F},$$

即式 (40)。

最后，

$$\|\widehat\omega_k\|^2
\leq
2\|
\widehat\omega_k-\omega_k^\star
\|^2
+
2\|\omega_k^\star\|^2.$$

利用式 (40) 与 $\|\omega_k^\star\|\leq R_\omega$ 可得

$$\mathbb E_k\|\widehat\omega_k\|^2
\leq
4R_\omega^2
+
\frac{2\beta\sigma_0^2}{\mu_F}
=
W_\omega^2.$$

∎

**注记 1.** 区分式 (39) 与式 (40) 很重要：条件偏差随评论者迭代次数 $N$ 几何式下降，而均方误差可能只收敛到一个常数噪声地板。这对下层 CMDP 分析已经足够，因为条件偏差以一阶误差项出现，而 $\widehat\omega_k$ 的二阶矩还要乘上策略步长 $\eta$。

**局部到全局的拉格朗日比较**

定义

$$D_k
=
\int_{\mathcal S}d_\rho^{\pi^\star}(s)
D_{\rm KL}
\left(
\pi^\star(\cdot\mid s)
\|
\pi_{\theta_k}(\cdot\mid s)
\right)\,ds.$$

由于 $\mathcal A$ 有限，这里的 KL 散度即有限个动作之和，以状态占用密度加权并对 $ds$ 积分。假设 5 保证

$$0\leq D_0\leq\log(1/p_0),$$

对 $v$ 与最优比较策略 $\pi^\star$ 一致成立。有界的对数策略梯度也保证这些积分在每个有限迭代点处有限。

**引理 6（局部到全局比较）** 在假设 5–7 下，算法 2 的迭代点满足

$$
\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
J_L(\pi^\star,\lambda_k;v)
-
J_L(\theta_k,\lambda_k;v)
\right]
\leq
\sqrt{\epsilon_{\rm bias}}
+
\frac{G_\pi}{K}
\sum_{k=0}^{K-1}
\mathbb E
\left[
\left\|
\mathbb E_k[\widehat\omega_k]
-
\omega_k^\star
\right\|
\right]
+
\frac{L_\pi\eta}{2K}
\sum_{k=0}^{K-1}
\mathbb E\|\widehat\omega_k\|^2
+
\frac{D_0}{\eta K}. \tag{43}
$$

**证明.** $\log\pi_\theta(a|s)$ 的 $L_\pi$-光滑性给出

$$\log\pi_{\theta_{k+1}}(a|s)
\geq
\log\pi_{\theta_k}(a|s)
+
\eta
\nabla_\theta\log\pi_{\theta_k}(a|s)^\top
\widehat\omega_k
-
\frac{L_\pi\eta^2}{2}
\|\widehat\omega_k\|^2.$$

对 $s\sim d_\rho^{\pi^\star}$ 与 $a\sim\pi^\star(\cdot|s)$ 取期望，得

$$D_{k+1}
\leq
D_k
-
\eta
\mathbb E_{\nu_\rho^{\pi^\star}}
\left[
\nabla_\theta\log\pi_{\theta_k}(a|s)^\top
\widehat\omega_k
\right]
+
\frac{L_\pi\eta^2}{2}
\|\widehat\omega_k\|^2.$$

在截至迭代 $k$ 的历史上取条件，

$$\mathbb E_k[D_{k+1}]
\leq
D_k
-
\eta
\mathbb E_{\nu_\rho^{\pi^\star}}
\left[
\nabla_\theta\log\pi_{\theta_k}(a|s)^\top
\mathbb E_k[\widehat\omega_k]
\right]
+
\frac{L_\pi\eta^2}{2}
\mathbb E_k
\|\widehat\omega_k\|^2.$$

加减 $\omega_k^\star$。由假设 5 得

$$\left|
\mathbb E_{\nu_\rho^{\pi^\star}}
\left[
\nabla_\theta\log\pi_{\theta_k}(a|s)^\top
\left(
\mathbb E_k[\widehat\omega_k]
-
\omega_k^\star
\right)
\right]
\right|
\leq
G_\pi
\left\|
\mathbb E_k[\widehat\omega_k]
-
\omega_k^\star
\right\|.$$

性能差恒等式连同相容函数近似假设蕴含

$$J_L(\pi^\star,\lambda_k;v)
-
J_L(\theta_k,\lambda_k;v)
\leq
\mathbb E_{\nu_\rho^{\pi^\star}}
\left[
\nabla_\theta\log\pi_{\theta_k}(a|s)^\top
\omega_k^\star
\right]
+
\sqrt{\epsilon_{\rm bias}}.$$

代入上面两个不等式，得

$$\eta
\mathbb E_k
\left[
J_L(\pi^\star,\lambda_k;v)
-
J_L(\theta_k,\lambda_k;v)
\right]
\leq
D_k-\mathbb E_k[D_{k+1}]
+
\eta\sqrt{\epsilon_{\rm bias}}$$

$$\qquad
+
\eta G_\pi
\left\|
\mathbb E_k[\widehat\omega_k]
-
\omega_k^\star
\right\|
+
\frac{L_\pi\eta^2}{2}
\mathbb E_k
\|\widehat\omega_k\|^2.$$

对 $k=0,\ldots,K-1$ 求和、取总期望、利用 $D_K\geq0$ 并除以 $\eta K$，即证得式 (43)。

∎

把引理 5 与引理 6 结合，立刻得到下述结果。

**推论 1（平均拉格朗日收敛）** 在上述假设下，

$$
\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
J_L(\pi^\star,\lambda_k;v)
-
J_L(\theta_k,\lambda_k;v)
\right]
\leq
\sqrt{\epsilon_{\rm bias}}
+
G_\pi R_\omega e^{-\beta\mu_FN}
+
\frac{L_\pi\eta}{2}W_\omega^2
+
\frac{D_0}{\eta K}. \tag{44}
$$

**证明.** 把式 (39) 与式 (41) 对 $k$ 一致地应用到式 (43)。

∎

为方便起见，定义

$$
\Delta_{K,N}
:=
\sqrt{\epsilon_{\rm bias}}
+
G_\pi R_\omega e^{-\beta\mu_FN}
+
\frac{L_\pi\eta}{2}W_\omega^2
+
\frac{D_0}{\eta K}. \tag{45}
$$

**投影对偶递推**

拉格朗日乘子的投影更新为

$$\lambda_{k+1}
=
\Pi_{[0,\lambda_{\max}]}
\left[
\lambda_k
-
\zeta
\widehat J_{c,\rho}(\theta_k;y)
\right].$$

**引理 7（对偶交叉项界）** 设 $\lambda_0=0$。则

$$
\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
\lambda_k J_c(\theta_k,y)
\right]
\leq
\frac{\zeta C_J^2}{2}, \tag{46}
$$

以及

$$
\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
(\lambda_k-\lambda_{\max})
J_c(\theta_k,y)
\right]
\leq
\frac{\lambda_{\max}^2}{2\zeta K}
+
\frac{\zeta C_J^2}{2}. \tag{47}
$$

**证明.** 由欧氏投影的非扩张性与 $\lambda_0=0$，

$$\lambda_{k+1}^2
\leq
\left(
\lambda_k
-
\zeta\widehat J_{c,\rho}(\theta_k;y)
\right)^2.$$

因此

$$\lambda_{k+1}^2-\lambda_k^2
\leq
-2\zeta
\lambda_k
\widehat J_{c,\rho}(\theta_k;y)
+
\zeta^2
\widehat J_{c,\rho}(\theta_k;y)^2.$$

求和并利用 $\lambda_K^2\geq0$ 得

$$\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
\lambda_k
\widehat J_{c,\rho}(\theta_k;y)
\right]
\leq
\frac{\zeta}{2K}
\sum_{k=0}^{K-1}
\mathbb E
\left[
\widehat J_{c,\rho}(\theta_k;y)^2
\right].$$

引理 3 与条件独立性蕴含

$$\mathbb E[
\lambda_k
\widehat J_{c,\rho}(\theta_k;y)
]
=
\mathbb E[
\lambda_kJ_c(\theta_k,y)
].$$

再由引理 4 即得式 (46)。

至于第二个论断，改用相对于可行点 $\lambda_{\max}$ 的非扩张性：

$$|\lambda_{k+1}-\lambda_{\max}|^2
\leq
|
\lambda_k-\zeta\widehat J_{c,\rho}(\theta_k;y)
-\lambda_{\max}
|^2.$$

展开得

$$|\lambda_{k+1}-\lambda_{\max}|^2
\leq
|\lambda_k-\lambda_{\max}|^2
-
2\zeta
(\lambda_k-\lambda_{\max})
\widehat J_{c,\rho}(\theta_k;y)
+
\zeta^2
\widehat J_{c,\rho}(\theta_k;y)^2.$$

求和，利用 $|\lambda_0-\lambda_{\max}|^2=\lambda_{\max}^2$ 并舍去非负的终点距离，得

$$\frac1K
\sum_{k=0}^{K-1}
\mathbb E
[
(\lambda_k-\lambda_{\max})
J_c(\theta_k,y)
]
\leq
\frac{\lambda_{\max}^2}{2\zeta K}
+
\frac{\zeta C_J^2}{2}.$$

∎

**奖励与约束的收敛性**

**引理 8（奖励次优性）** 下层迭代点满足

$$
\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
J_r^\star(v)
-
J_r(\theta_k,x)
\right]
\leq
\Delta_{K,N}
+
\frac{\zeta C_J^2}{2}. \tag{48}
$$

**证明.** 由于 $\pi^\star$ 可行，

$$J_c(\pi^\star,y)\geq0.$$

因此

$$J_L(\pi^\star,\lambda_k;v)
-
J_L(\theta_k,\lambda_k;v)
\geq
J_r^\star(v)
-
J_r(\theta_k,x)
-
\lambda_kJ_c(\theta_k,y).$$

移项、取平均并应用推论 1，得

$$\frac1K
\sum_{k=0}^{K-1}
\mathbb E
[
J_r^\star(v)-J_r(\theta_k,x)
]
\leq
\Delta_{K,N}
+
\frac1K
\sum_{k=0}^{K-1}
\mathbb E[
\lambda_kJ_c(\theta_k,y)
].$$

应用式 (46)。

∎

下面回顾标准的基于 Slater 的解耦结果。

**引理 9（Slater 解耦）** 对固定的上层参数 $v$，用 $\lambda^\star=\lambda^\star(v)$ 记引理 2 给出的最优乘子。设 $C_{\rm pen}>0$、$C_{\rm pen}\geq2\lambda^\star$、$\delta\geq0$。若一个平稳随机策略 $\bar\pi$ 满足

$$J_r^\star(v)
-
J_r(\bar\pi,x)
+
C_{\rm pen}[-J_c(\bar\pi,y)]
\leq
\delta,$$

则

$$-J_c(\bar\pi,y)
\leq
\frac{2\delta}{C_{\rm pen}}.$$

**证明.** 若 $J_c(\bar\pi,y)\geq0$，命题显然。设 $J_c(\bar\pi,y)<0$，并置

$$\tau
=
J_c(\bar\pi,y).$$

定义

$$V(\tau)
=
\max_\pi
\left\{
J_r(\pi,x):
J_c(\pi,y)\geq\tau
\right\}.$$

由于 $\bar\pi$ 对该松弛问题可行，

$$J_r(\bar\pi,x)
\leq
V(\tau).$$

由松弛问题的弱对偶性，以及原 CMDP 已成立的强对偶恒等式 (33)，

$$V(\tau)
\leq
J_r^\star(v)
-
\lambda^\star\tau.$$

因此

$$J_r^\star(v)-J_r(\bar\pi,x)
\geq
\lambda^\star\tau.$$

由于 $\tau<0$，

$$(C_{\rm pen}-\lambda^\star)(-\tau)
\leq
J_r^\star(v)
-
J_r(\bar\pi,x)
+
C_{\rm pen}(-\tau)
\leq
\delta.$$

由于 $C_{\rm pen}\geq2\lambda^\star$，

$$C_{\rm pen}-\lambda^\star
\geq
\frac{C_{\rm pen}}{2},$$

从而

$$-J_c(\bar\pi,y)
=
-\tau
\leq
\frac{2\delta}{C_{\rm pen}}.$$

∎

### C.3 定理 2 的证明

**定理 4（用朴素 SGD 的近似下层响应）** 设假设 4–7 与假设 2 成立，且假设 1 的有界性部分成立。按式 (37) 固定 $\lambda_{\max}$。令算法 2 使用

$$\eta
=
\frac{\eta_0}{\sqrt K},
\qquad
\zeta
=
\frac{\zeta_0}{\sqrt K},$$

（$\eta_0,\zeta_0$ 为正的常数），按引理 5 中的条件选择评论者步长 $\beta$，并选择评论者迭代次数使

$$
N
\geq
\max
\left\{
1,
\left\lceil
\frac{1}{\beta\mu_F}
\log
\left(
R_\omega\sqrt K
\right)
\right\rceil
\right\}. \tag{49}
$$

则存在与 $K$、$N$ 无关、仅依赖问题的常数 $C_r,C_c>0$，使得

$$
\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
J_r^\star(v)
-
J_r(\theta_k,x)
\right]
\leq
\sqrt{\epsilon_{\rm bias}}
+
\frac{C_r}{\sqrt K}, \tag{50}
$$

以及

$$
\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
-J_c(\theta_k,y)
\right]
\leq
C_{\rm sl}
\sqrt{\epsilon_{\rm bias}}
+
\frac{C_c}{\sqrt K}, \tag{51}
$$

其中可取 $C_{\rm sl}=2/\lambda_{\max}$。于是 $C_{\rm sl}$ 与 $v$ 无关；这些界对 Slater 可行性的依赖通过公共下界 $\underline c$ 与固定对偶端点 $\lambda_{\max}$ 进入，而不是为每个 $v$ 单独选一个端点。

若在下层运行之后独立选取

$$R
\sim
\operatorname{Unif}\{0,\ldots,K-1\}$$

并用 $Z\sim P_v$ 记由此得到的完整轨迹，则 $\theta_R=\theta(Z)$，且

$$
\mathbb E
\left[
J_r^\star(v)
-
J_r(\theta_R,x)
\right]
\leq
\sqrt{\epsilon_{\rm bias}}
+
\frac{C_r}{\sqrt K}, \tag{52}
$$

以及

$$
\mathbb E
\left[
-J_c(\theta_R,y)
\right]
\leq
C_{\rm sl}
\sqrt{\epsilon_{\rm bias}}
+
\frac{C_c}{\sqrt K}. \tag{53}
$$

**证明.** 由式 (49)，

$$R_\omega e^{-\beta\mu_FN}
\leq
\frac{1}{\sqrt K}.$$

把 $\eta=\eta_0/\sqrt K$ 代入式 (45) 得

$$\Delta_{K,N}
\leq
\sqrt{\epsilon_{\rm bias}}
+
\frac{G_\pi}{\sqrt K}
+
\frac{L_\pi\eta_0W_\omega^2}{2\sqrt K}
+
\frac{D_0}{\eta_0\sqrt K}.$$

因此存在 $C_L>0$ 使得

$$\Delta_{K,N}
\leq
\sqrt{\epsilon_{\rm bias}}
+
\frac{C_L}{\sqrt K}.$$

引理 8 与 $\zeta=\zeta_0/\sqrt K$ 蕴含

$$\frac1K
\sum_{k=0}^{K-1}
\mathbb E
[
J_r^\star(v)-J_r(\theta_k,x)
]
\leq
\sqrt{\epsilon_{\rm bias}}
+
\frac{1}{\sqrt K}
\left(
C_L+\frac{\zeta_0C_J^2}{2}
\right).$$

即证得式 (50)。

至于可行性，把推论 1 与式 (47) 结合得

$$\frac1K
\sum_{k=0}^{K-1}
\mathbb E
\left[
J_r^\star(v)-J_r(\theta_k,x)
+
\lambda_{\max}(-J_c(\theta_k,y))
\right]
\leq
\Delta_{K,N}
+
\frac{\lambda_{\max}^2}{2\zeta K}
+
\frac{\zeta C_J^2}{2}.$$

取 $\zeta=\zeta_0/\sqrt K$，

$$\frac{\lambda_{\max}^2}{2\zeta K}
+
\frac{\zeta C_J^2}{2}
=
\frac{1}{\sqrt K}
\left(
\frac{\lambda_{\max}^2}{2\zeta_0}
+
\frac{\zeta_0C_J^2}{2}
\right).$$

于是右端为

$$\sqrt{\epsilon_{\rm bias}}
+
O(K^{-1/2}).$$

对这个固定的 $v$，构造确定性期望平均占用密度

$$\bar\nu(s,a):=\frac1K\sum_{k=0}^{K-1}
\mathbb E[\nu_\rho^{\pi_{\theta_k}}(s,a)],
\qquad
\bar d(s):=\sum_{a\in\mathcal A}\bar\nu(s,a).$$

在 $\bar d(s)>0$ 处定义 $\bar\pi(a\mid s)=\bar\nu(s,a)/\bar d(s)$，其他处取均匀动作分布。平均后的密度满足线性流恒等式 (31)。由引理 2，它是 $\bar\pi$ 的占用密度。有界性、Fubini 定理以及式 (32) 中回报的线性性给出

$$J_g(\bar\pi)
=
\frac1K
\sum_{k=0}^{K-1}
\mathbb E[J_g(\theta_k)],
\qquad
g\in\{r,c\}.$$

于是前面的期望组合间隙界对 $\bar\pi$ 是确定性界，可直接应用解耦引理。由式 (36)–(37)，固定端点满足 $\lambda_{\max}\geq2\lambda^\star(v)$。取 $C_{\rm pen}=\lambda_{\max}$ 应用引理 9，得

$$\frac1K
\sum_{k=0}^{K-1}
\mathbb E[-J_c(\theta_k,y)]
\leq
C_{\rm sl}\sqrt{\epsilon_{\rm bias}}
+
\frac{C_c}{\sqrt K}$$

其中 $C_c$ 为依赖问题的有限常数。即证得式 (51)。

最后，由于 $R$ 服从均匀分布且相互独立，

$$\mathbb E[
J_r^\star(v)-J_r(\theta_R,x)
]
=
\frac1K
\sum_{k=0}^{K-1}
\mathbb E[
J_r^\star(v)-J_r(\theta_k,x)
],$$

以及

$$\mathbb E[
-J_c(\theta_R,y)
]
=
\frac1K
\sum_{k=0}^{K-1}
\mathbb E[
-J_c(\theta_k,y)
].$$

界 (52) 与 (53) 随即成立。

∎

**推论 2（下层迭代与样本复杂度）** 对任意目标数值精度 $\delta_\ell>0$，取

$$K
=
\Theta(\delta_\ell^{-2})$$

以及

$$N
=
\Theta(\log(\delta_\ell^{-1})).$$

定义有效响应精度 $\epsilon_\ell:=\max\{\sqrt{\epsilon_{\rm bias}},\delta_\ell\}$，并令 ${D_r}:=1+C_r$、${D_c}:=C_{\rm sl}+C_c$。则

$$\mathbb E
\left[
J_r^\star(v)-J_r(\theta_R,x)
\right]
\leq
{D_r}\epsilon_\ell,$$

以及

$$\mathbb E
\left[
-J_c(\theta_R,y)
\right]
\leq
{D_c}\epsilon_\ell.$$

由于每次随机评论者调用使用期望长度为 $O((1-\gamma)^{-1})$ 的几何时域轨迹，下层环境转移的总次数为

$$\widetilde{\mathcal{O}}
\left(
\frac{KN}{1-\gamma}
\right)
=
\widetilde{\mathcal{O}}
\left(
\frac{1}{(1-\gamma)\delta_\ell^2}
\right),$$

（至多再乘以问题相关常数与步长中所含的 $(1-\gamma)^{-1}$ 的多项式依赖）。

**证明.** 迭代次数的取法直接来自定理 4。由于 $K=\Theta(\delta_\ell^{-2})$，有 $K^{-1/2}=O(\delta_\ell)$；而具体取法 $N=\Theta(\log K)=\Theta(\log(\delta_\ell^{-1}))$ 满足式 (49)。有效界成立，是因为 $\sqrt{\epsilon_{\rm bias}}$ 与 $\delta_\ell$ 都被 $\epsilon_\ell$ 界住。

每次评论者迭代调用一次几何时域随机预言机，其期望轨迹长度正比于 $(1-\gamma)^{-1}$。对 $K$ 次原对偶迭代中每次的 $N$ 次评论者调用求和，即得所述阶数，其中对数因子被 $\widetilde{\mathcal{O}}(\cdot)$ 吸收。

∎

## D 定理 1 的证明

**近似响应目标的精确梯度。**

下层初始化、迭代次数、步长、对偶区间与解码界限，对每个给定的数值精度 $\delta_\ell$ 及其对应的有效响应精度 $\epsilon_\ell=\max\{\sqrt{\epsilon_{\rm bias}},\delta_\ell\}$，都独立于 $v$ 固定。

**引理 10（训练分布梯度）** 在假设 1 与假设 3 下，目标

$$\Phi_{\epsilon_\ell}(v)
=
\mathbb E_{Z\sim P_v}
\left[
G(v,\theta(Z))
\right]$$

可微，且对任意确定性标量基线 $c(v)$ 满足

$$
\nabla\Phi_{\epsilon_\ell}(v)
=
\mathbb E_v
\left[
\nabla_vG(v,\theta(Z))
+
\bigl(
G(v,\theta(Z))-c(v)
\bigr)
S(Z;v)
\right]. \tag{54}
$$

这里 $S(Z;v)$ 是下层训练运行期间产生的全部奖励与约束编码变量的得分函数之和。

**证明.** 令

$$\mathcal T
=
(T_1,\ldots,T_{3K(N+1)})$$

收集下层算法一次完整执行中采到的全部几何时域。时域变量的个数是确定的，且每个 $T_i$ 都独立于上层参数 $v$ 采样。因此

$$
\Phi_{\epsilon_\ell}(v)
=
\mathbb E_{\mathcal T}
\left[
\Phi_{\mathcal T}(v)
\right], \tag{55}
$$

其中

$$\Phi_{\mathcal T}(v)
:=
\mathbb E_v
\left[
G(v,\theta(Z))
\mid \mathcal T
\right].$$

固定任意的实现

$$\mathcal T=t.$$

在该实现取条件下，下层训练过程的"状态–动作"样本数有限，因而奖励与约束编码事件的个数也有限。

用 $N_r(t)$ 与 $N_c(t)$ 分别记由此得到的奖励编码事件数与约束编码事件数，并定义

$$M(t):=N_r(t)+N_c(t).$$

把这 $M(t)$ 个编码变量按时间顺序枚举为

$$B_1,\ldots,B_{M(t)}$$

对每个编码事件 $j$，令

$$q_j(B_j;v)$$

表示"在该编码事件发生前一刻的训练历史条件下、已实现的编码符号"的条件概率。

按构造，下层算法只收到解码后的信号

$$\widetilde r=2RB^r,
\qquad
\widetilde c=2CB^c.$$

因此，一旦完整的采样轨迹 $Z$ 固定，下层全部评论者、策略与对偶迭代点都是该轨迹的固定函数。特别地，$\theta(Z)$ 对 $v$ 没有额外的显式依赖。

初始状态分布、转移核、几何时域分布、末尾随机指标的分布以及其他全部辅助随机性都与 $v$ 无关。此外，在轨迹固定的条件下，策略概率是在由固定解码信号重建出的策略参数处取值的，因而关于 $v$ 也是固定的。

因此，条件训练分布对 $v$ 的依赖只通过编码概率进入，其得分为

$$
\nabla_v\log P_v(Z\mid\mathcal T=t)
=
\sum_{j=1}^{M(t)}
\nabla_v\log q_j(B_j;v)
=
S(Z;v). \tag{56}
$$

由于对每个固定的 $t$ 都有 $M(t)<\infty$，标准的似然比求导给出

$$
\nabla\Phi_t(v)
&=
\nabla_v
\mathbb E_v
\left[
G(v,\theta(Z))
\mid\mathcal T=t
\right] \tag{57} \\
&=
\mathbb E_v
\left[
\nabla_vG(v,\theta(Z))
+
G(v,\theta(Z))
S(Z;v)
\mid\mathcal T=t
\right]. \tag{58}
$$

剩下的是去掉对几何时域的条件。由假设 3，

$$\|\nabla_vG(v,\theta)\|
\leq
L_{G,0},
\qquad
|G(v,\theta)|
\leq
C_G,$$

其中

$$C_G
:=
\max\{|G_{\min}|,|G_{\max}|\}.$$

此外，每个编码得分满足

$$\|s_{r,j}\|
\leq
\frac{R_1}{R},
\qquad
\|s_{c,j}\|
\leq
\frac{C_1}{C}.$$

因此，对

$$\kappa
:=
\max
\left\{
\frac{R_1}{R},
\frac{C_1}{C}
\right\},$$

有

$$\|S(Z;v)\|
\leq
\kappa M(\mathcal T).$$

因此

$$\left\|
\nabla\Phi_{\mathcal T}(v)
\right\|
\leq
L_{G,0}
+
C_G\kappa M(\mathcal T).$$

编码事件的总数被下式界住

$$M(\mathcal T)
\leq
2\sum_{i=1}^{3K(N+1)}(T_i+1).$$

由于

$$\mathbb E[T_i+1]
=
\frac{1}{1-\gamma},$$

我们有

$$\mathbb E[M(\mathcal T)]
<
\infty.$$

于是

$$L_{G,0}
+
C_G\kappa M(\mathcal T)$$

关于 $\mathcal T$ 的分布可积。因此可以在对 $\mathcal T$ 的期望下对式 (55) 求导。利用式 (58)，

$$
\nabla\Phi_{\epsilon_\ell}(v)
&=
\mathbb E_{\mathcal T}
\left[
\nabla\Phi_{\mathcal T}(v)
\right] \tag{59} \\
&=
\mathbb E_v
\left[
\nabla_vG(v,\theta(Z))
+
G(v,\theta(Z))S(Z;v)
\right]. \tag{60}
$$

为使最后一个期望显式化，置 $m:=3K(N+1)$。无条件训练分布是全概率混合

$$P_v(Z)
=
\sum_{t\in\mathbb N_0^m}
\mathbb P(\mathcal T=t)P_v(Z\mid\mathcal T=t),
\qquad
\mathbb P(\mathcal T=t)
=
\prod_{i=1}^m(1-\gamma)\gamma^{t_i},$$

其中第一个等号按概率测度相等理解。于是式 (60) 中的第二个等号正是把全期望公式应用于式 (58) 中的条件表达式。由于 $\mathcal T$ 的分布与 $v$ 无关，它对 $P_v$ 的得分没有贡献。

最后，每个单独的编码得分的条件均值为零。因此由迭代期望，

$$\mathbb E_v[S(Z;v)]
=
0.$$

于是，对任意确定性标量 $c(v)$，

$$\mathbb E_v[c(v)S(Z;v)]
=
c(v)\mathbb E_v[S(Z;v)]
=
0.$$

从式 (60) 中减去这一零项，得

$$\nabla\Phi_{\epsilon_\ell}(v)
=
\mathbb E_v
\left[
\nabla_vG(v,\theta(Z))
+
\bigl(
G(v,\theta(Z))-c(v)
\bigr)
S(Z;v)
\right],$$

即证得结论。

∎

## E 定理 3 的证明

下面我们分析算法 1 的收敛性。上层目标由完整随机下层训练过程的分布所诱导。与迭代微分（ITD）做法不同，我们不对下层算法的策略更新、评论者更新或投影对偶更新求导。

对固定的上层参数 $v$，令 $Z\sim P_v$ 表示算法 2 的完整随机轨迹，其中包括全部环境轨迹、编码后的奖励与约束信号、评论者样本，以及末尾对下层迭代点的随机选取。这里 $P_v$ 是由上层参数诱导的训练分布。令

$$\theta(Z)$$

表示由此得到的策略参数。上层目标为

$$
\Phi_{\epsilon_\ell}(v)
:=
\mathbb E_{Z\sim P_v}
\left[
G(v,\theta(Z))
\right], \tag{61}
$$

其中下层算法的参数被选为使数值下层精度达到 $\delta_\ell$，从而诱导出有效响应精度 $\epsilon_\ell=\max\{\sqrt{\epsilon_{\rm bias}},\delta_\ell\}$。

一旦完整编码轨迹 $Z$ 固定，输出 $\theta(Z)$ 即固定。因此，通过下层算法产生的、对 $v$ 的一切依赖都通过编码奖励信号与编码约束信号的概率进入。

### E.1 定理 3 各假设的合理性说明

#### E.1.1 关于假设 1 的讨论

**注记 2（满足假设 1 的归一化架构）** 上面的信号条件是对一般参数化函数近似类陈述的。作为一个具体的充分例子，令无约束参数为 $x\in\mathbb R^{d_x}$，定义有界有效参数

$$w_r=\varphi_r(x),
\qquad
\varphi_r(x)=M_r\tanh(x),
\qquad M_r>0,$$

（双曲正切按分量施加），并置

$$r(s,a;x)=\overline r(s,a;\varphi_r(x)).$$

设 $\overline r(s,a;w_r)=f_r(\phi(s,a);w_r)$ 是一个有限深度前馈神经网络，激活函数二阶连续可微，全部可训练权重与偏置都包含在 $w_r$ 中。这里 $\phi(s,a)$ 是固定、有限维、有界的特征映射，对每个 $a\in\mathcal A$ 关于 $s$ 连续。

尽管状态空间 $\mathcal S=\mathbb R^{d_s}$ 非紧，特征值域的闭包

$$\mathcal K_{\rm feat}
:=\overline{\{\phi(s,a):s\in\mathcal S,\ a\in\mathcal A\}}$$

是紧的。此外，

$$\overline{\varphi_r(\mathbb R^{d_x})}
\subseteq[-M_r,M_r]^{d_x}.$$

因此 $f_r$、$\nabla_{w_r}f_r$ 与 $\nabla_{w_rw_r}^2f_r$ 在紧的特征–参数域 $\mathcal K_{\rm feat}\times[-M_r,M_r]^{d_x}$ 上联合连续，从而给出对该立方体内所有状态、动作与有效参数都成立的一致界：

$$|\overline r|\leq\overline C_{r,0},
\qquad
\|\nabla_{w_r}\overline r\|\leq\overline C_{r,1},
\qquad
\|\nabla_{w_rw_r}^2\overline r\|\leq\overline C_{r,2},$$

其中 $\overline C_{r,0},\overline C_{r,1},\overline C_{r,2}$ 为有限正常数。此外，

$$\|D\varphi_r(x)\|\leq M_r,
\qquad
\|D^2\varphi_r(x)\|_{\rm op}\leq2M_r,$$

其中第二个范数是由欧氏范数诱导的双线性算子范数。于是链式法则给出，对 $(s,a,x)$ 一致地，

$$|r(s,a;x)|\leq\overline C_{r,0},
\qquad
\|\nabla_xr(s,a;x)\|\leq M_r\overline C_{r,1},$$

以及

$$\|\nabla_{xx}^2r(s,a;x)\|
\leq M_r^2\overline C_{r,2}+2M_r\overline C_{r,1}.$$

用完全相同的构造 $w_c=\varphi_c(y)=M_c\tanh(y)$（$M_c>0$）与 $c(s,a;y)=\overline c(s,a;\varphi_c(y))$，可得类似的常数 $\overline C_{c,0},\overline C_{c,1},\overline C_{c,2}$。因此假设 1 中的可取值为

$$\begin{aligned}
R&=\overline C_{r,0},
& R_1&=M_r\overline C_{r,1},
& R_2&=M_r^2\overline C_{r,2}+2M_r\overline C_{r,1},\\
C&=\overline C_{c,0},
& C_1&=M_c\overline C_{c,1},
& C_2&=M_c^2\overline C_{c,2}+2M_c\overline C_{c,1}.
\end{aligned}$$

该假设并未把分析限制在神经网络上，但"有界有效参数 + 有界特征"的光滑网络提供了一族非空例子，它们无需对无约束参数 $x$、$y$ 做投影就满足这些信号界。连续的特征映射还保证这些信号关于状态连续。这一构造只论证了信号正则性；一致 Slater 条件仍是对约束族的独立要求。

#### E.1.2 关于假设 3 的讨论

当 $G$ 是对长度一致有界的奖励和与约束和取 Bradley–Terry 负对数似然的平均时，假设 3 的有界性部分可由假设 1 推出，如下所示。

**引理 11（有限奖励和与约束和下 Bradley–Terry 目标的有界性）** 设 $|r(s,a;x)|\leq R$ 与 $|c(s,a;y)|\leq C$ 一致成立，且每个被比较的轨迹段 $\tau=((s_t,a_t))_{t=0}^{h(\tau)-1}$ 长度满足 $h(\tau)\leq H$，其中 $H$ 是不依赖 $(v,\theta)$ 的固定有限正整数。定义其奖励偏好得分与约束偏好得分为

$$u_x^r(\tau)
:=
\sum_{t=0}^{h(\tau)-1}r(s_t,a_t;x),
\qquad
u_y^c(\tau)
:=
\sum_{t=0}^{h(\tau)-1}c(s_t,a_t;y).$$

对一个被比较的轨迹对 $(\tau_1,\tau_2)$ 与标签 $Y_r,Y_c\in\{0,1\}$（取 1 表示在该准则下更偏好第一条轨迹），令

$$\Delta_r:=u_x^r(\tau_1)-u_x^r(\tau_2),
\qquad
\Delta_c:=u_y^c(\tau_1)-u_y^c(\tau_2),$$

并定义

$$\ell_r:=\log(1+e^{\Delta_r})-Y_r\Delta_r,
\qquad
\ell_c:=\log(1+e^{\Delta_c})-Y_c\Delta_c,
\qquad
\ell_{\rm BT}:=\frac12(\ell_r+\ell_c).$$

若 $G(v,\theta)$ 是 $\ell_{\rm BT}$ 在这类联合标注轨迹对上的经验平均或期望，则对 $(v,\theta)$ 一致地有

$$
\frac12\left[
\log\!\left(1+e^{-2HR}\right)
+\log\!\left(1+e^{-2HC}\right)
\right]
\leq
G(v,\theta)
\leq
\frac12\left[
\log\!\left(1+e^{2HR}\right)
+\log\!\left(1+e^{2HC}\right)
\right]. \tag{62}
$$

被比较轨迹对的分布可以依赖 $(v,\theta)$，只要在其支撑上同样维持长度、奖励与约束的界。特别地，假设 3 有界性部分的一组可用常数为

$$
G_{\min}=0,
\qquad
G_{\max}=\frac12\left[
\log\!\left(1+e^{2HR}\right)
+\log\!\left(1+e^{2HC}\right)
\right],
\qquad
\Delta_G=G_{\max}. \tag{63}
$$

**证明.** 三角不等式与一致信号界给出

$$|u_x^r(\tau)|
\leq
\sum_{t=0}^{h(\tau)-1}|r(s_t,a_t;x)|
\leq
h(\tau)R
\leq HR,
\qquad
|u_y^c(\tau)|
\leq
h(\tau)C
\leq HC.$$

因此 $|\Delta_r|\leq2HR$ 与 $|\Delta_c|\leq2HC$。对二元标签的任一取值，每个逻辑损失都等于 $\log(1+e^z)$（某个 $z\in[-|\Delta|,|\Delta|]$）。该函数的单调性给出两个按分量的界，取平均即得式 (62)。经验平均或期望保持这些界。下界为正，故把它替换为零即得式 (63)。

∎

引理 11 本身只能论证假设 3 的有界性部分。光滑性与梯度预言机条件将在下面针对一个指定的"策略生成"采样模型建立。公共长度界 $H$ 对这一论证至关重要：对几乎必然有限但无界随机时域（例如下层评论者所用的几何时域）做未折扣求和，其得分未必一致有界。若 $G$ 是固定数量偏好损失的未归一化和而非其平均，其界要乘上该数量。

**策略生成的偏好样本。**

固定正整数 $H$。在任一被查询的 $(v,\theta)$ 处，设我们可以从固定初始分布 $\rho$ 出发、在 $\pi_\theta$ 下采样两条独立轨迹 $\tau_1,\tau_2$。每条长度 $h_i\in\{1,\ldots,H\}$ 事先固定，或从独立于 $(v,\theta)$ 的固定分布中独立采样。转移核是问题设定中与参数无关的核 $P$。对每个轨迹对，设我们可以从固定的 Borel 可测条件分布 $\mathcal Q(\cdot\mid\tau_1,\tau_2)$ 采样标签 $(Y_r,Y_c)\in\{0,1\}^2$，其中 $Y_r=1$ 表示第一条轨迹在奖励上更受偏好，$Y_c=1$ 表示它在约束或安全准则下更受偏好。这一联合标签分布对 $(v,\theta)$ 没有额外依赖，本身也不必遵循 Bradley–Terry 模型。每次预言机调用都使用全新轨迹与全新标签，且关于此前所有调用条件独立。

利用引理 11 中的奖励和得分与约束和得分，定义

$$\Delta_r=u_x^r(\tau_1)-u_x^r(\tau_2),
\qquad
p_r=\frac{1}{1+e^{-\Delta_r}},
\qquad
\ell_r=\log(1+e^{\Delta_r})-Y_r\Delta_r,$$

以及

$$\Delta_c=u_y^c(\tau_1)-u_y^c(\tau_2),
\qquad
p_c=\frac{1}{1+e^{-\Delta_c}},
\qquad
\ell_c=\log(1+e^{\Delta_c})-Y_c\Delta_c.$$

令 $\ell_{\rm BT}:=(\ell_r+\ell_c)/2$。令

$$
G(v,\theta)
:=\mathbb E_{\tau_1,\tau_2\sim\pi_\theta,\,
(Y_r,Y_c)\sim\mathcal Q(\cdot\mid\tau_1,\tau_2)}
[\ell_{\rm BT}]. \tag{64}
$$

因此，在固定 $\theta$ 时，采样分布与 $v$ 无关。定义轨迹对策略得分

$$S_\theta^{\rm pair}
:=\sum_{i=1}^{2}\sum_{t=0}^{h_i-1}
\nabla_\theta\log\pi_\theta(a_t^{(i)}\mid s_t^{(i)}).$$

这是上层轨迹对的得分，而不是下层训练得分 $S(Z;v)$。设奖励值与约束值及其各自的 $x$-导数、$y$-导数都能在采样轨迹上求值。定义单对估计量

$$
\widehat\nabla_vG(v,\theta)
=\frac12\begin{bmatrix}
(p_r-Y_r)\nabla_x\Delta_r\\
(p_c-Y_c)\nabla_y\Delta_c
\end{bmatrix},
\qquad
\widehat\nabla_\theta G(v,\theta)
=\ell_{\rm BT}\,S_\theta^{\rm pair} \tag{65}
$$

利用假设 5 中的策略得分界 $G_\pi$，令

$$L_{\rm BT}
:=\frac12\left[
\log(1+e^{2HR})+\log(1+e^{2HC})
\right].$$

**引理 12（Bradley–Terry 梯度的无偏性与有界方差）** 在假设 5、假设 1 与上述采样模型下，式 (65) 中的估计量对 $(v,\theta)$ 一致地满足

$$
\begin{aligned}
\mathbb E[\widehat\nabla_vG(v,\theta)\mid v,\theta]
&=\nabla_vG(v,\theta),\\
\mathbb E[\widehat\nabla_\theta G(v,\theta)\mid v,\theta]
&=\nabla_\theta G(v,\theta),
\end{aligned} \tag{66}
$$

以及

$$
\begin{aligned}
\mathbb E\!\left[
\|\widehat\nabla_vG(v,\theta)-\nabla_vG(v,\theta)\|^2
\mid v,\theta\right]
&\leq H^2(R_1^2+C_1^2),\\
\mathbb E\!\left[
\|\widehat\nabla_\theta G(v,\theta)-\nabla_\theta G(v,\theta)\|^2
\mid v,\theta\right]
&\leq(2HG_\pi L_{\rm BT})^2.
\end{aligned} \tag{67}
$$

**证明.** 在被查询的 $(v,\theta)$ 与预言机调用前的历史上取条件。新数据具有上述采样分布。对固定的已标注轨迹对，直接求导给出

$$\nabla_x\ell_{\rm BT}=\frac12(p_r-Y_r)\nabla_x\Delta_r,
\qquad
\nabla_y\ell_{\rm BT}=\frac12(p_c-Y_c)\nabla_y\Delta_c.$$

由于在固定 $\theta$ 时轨迹对与标签分布独立于 $v$，对其期望求导即得式 (65) 中的第一个估计量。这一交换的合理性由 $|p_r-Y_r|,|p_c-Y_c|\leq1$、$\|\nabla_x\Delta_r\|\leq2HR_1$ 与 $\|\nabla_y\Delta_c\|\leq2HC_1$ 保证。

令 $f_\theta(\tau_1,\tau_2,Y_r,Y_c)$ 表示采样轨迹、长度与标签的联合密度/质量函数。在其支撑上，除动作概率以外的所有因子都与 $\theta$ 无关，故

$$\nabla_\theta\log f_\theta(\tau_1,\tau_2,Y_r,Y_c)
=S_\theta^{\rm pair}.$$

在固定的已标注轨迹对处，损失没有显式的 $\theta$ 依赖。因此

$$\nabla_\theta G(v,\theta)
=\mathbb E[\ell_{\rm BT}S_\theta^{\rm pair}],$$

即证得第二个估计量的无偏性。为完整起见，全动作支撑给出公共支撑，有界的策略得分则蕴含该支撑上的局部似然比界

$$\frac{f_{\theta'}(\tau_1,\tau_2,Y_r,Y_c)}
{f_\theta(\tau_1,\tau_2,Y_r,Y_c)}
\leq\exp(2HG_\pi\|\theta'-\theta\|)$$

连同 $\ell_{\rm BT}\leq L_{\rm BT}$ 与 $\|S_\theta^{\rm pair}\|\leq2HG_\pi$，这为求导步骤提供了局部支配。实现上述两个估计量都不需要求值或求导条件标签概率。

前面的按分量梯度界、$\ell_{\rm BT}\leq L_{\rm BT}$ 与 $\|S_\theta^{\rm pair}\|\leq2HG_\pi$ 给出

$$
\|\widehat\nabla_vG(v,\theta)\|
\leq H\sqrt{R_1^2+C_1^2},
\qquad
\|\widehat\nabla_\theta G(v,\theta)\|
\leq2HG_\pi L_{\rm BT}. \tag{68}
$$

取期望即界住真实梯度范数。对任一向量无偏估计量 $X$，

$$\mathbb E[\|X-\mathbb E[X\mid v,\theta]\|^2\mid v,\theta]
\leq\mathbb E[\|X\|^2\mid v,\theta],$$

即证得式 (67)。

最后，在固定的已标注轨迹对处，

$$\nabla_{xx}^2\ell_{\rm BT}
=\frac12\left[
p_r(1-p_r)\nabla_x\Delta_r\nabla_x\Delta_r^\top
+(p_r-Y_r)\nabla_{xx}^2\Delta_r
\right].$$

利用 $p_r(1-p_r)\leq1/4$ 与 $\|\nabla_{xx}^2\Delta_r\|\leq2HR_2$ 可得

$$\|\nabla_{xx}^2\ell_{\rm BT}\|
\leq\frac12\left(H^2R_1^2+2HR_2\right).$$

同理，

$$\|\nabla_{yy}^2\ell_{\rm BT}\|
\leq\frac12\left(H^2C_1^2+2HC_2\right),
\qquad
\nabla_{xy}^2\ell_{\rm BT}=0.$$

在固定 $\theta$ 时采样分布与 $v$ 无关。对这些一致的块 Hessian 界取平均，即得 $\nabla_vG$ 的所述 Lipschitz 常数。

∎

该证明同时表明，下面这些是假设 3 中的可用常数：

$$
\begin{aligned}
L_{G,0}&=H\sqrt{R_1^2+C_1^2},
& M_G&=2HG_\pi L_{\rm BT},\\
\sigma_v^2&=H^2(R_1^2+C_1^2),
& \sigma_\theta^2&=(2HG_\pi L_{\rm BT})^2,\\
L_G&=\frac12\max\left\{
H^2R_1^2+2HR_2,
H^2C_1^2+2HC_2
\right\}.
\end{aligned} \tag{69}
$$

连同引理 11 中的取值界，这验证了式 (64) 满足假设 3。

引理 12 在每个被查询的策略参数处都适用，包括式 (14) 中的插值参数。该实现中的每次预言机调用使用两条长度至多 $H$ 的全新 rollout，并取得奖励偏好与约束偏好标签；不同调用使用相互独立的数据，符合算法的要求。该引理针对的是策略生成的期望式 (64)。对一个固定的、与参数无关的数据集（其奖励得分与约束得分依赖 $(x,y)$），小批量 $v$-梯度估计的是经验目标，其 $\theta$ 偏导数为零。若轨迹对选择或条件标签分布还带有额外参数依赖，其导数贡献也必须计入；上述估计量并不自动覆盖那种情形。

定义

$$
V_\theta
:=
M_G^2+\sigma_\theta^2. \tag{70}
$$

#### E.1.3 应用示例

我们用第 3 节的记号陈述第 1 节中的三个例子。在每个例子中，下层都是 CMDP $\max_\theta\{J_r(\theta,x):J_c(\theta,y)\geq0\}$，上层目标在返回的策略参数处通过 $\Phi_{\epsilon_\ell}(v)=\mathbb E_{Z\sim P_v}[G(v,\theta(Z))]$ 求值。这些例子用于说明该形式化；其中第一个例子在附录 E.1.2 中对照假设 3 做了详细核对。

**基于人类反馈的安全对齐。**

上层变量 $x$ 参数化奖励模型 $r(s,a;x)$，$y$ 参数化约束信号 $c(s,a;y)$，例如取"预算偏移减去学到的安全成本"，使 $J_c(\theta,y)\geq0$ 编码一个成本预算。下层在学到的安全约束下最大化学到的奖励。上层目标是在由 $\pi_\theta$ 采样的轨迹对上、奖励偏好标签与安全偏好标签的 Bradley–Terry 损失，

$$G(v,\theta)=\mathbb E_{\tau_1,\tau_2\sim\pi_\theta,\,
(Y_r,Y_c)\sim\mathcal Q(\cdot\mid\tau_1,\tau_2)}[\ell_{\rm BT}],$$

如式 (64) 所示。由于偏好轨迹对是由返回策略生成的，奖励模型与安全模型是拟合到它们所诱导的行为上，正如策略对齐式奖励学习 [Chakraborty et al., 2024] 所做的那样；此处下层用的是 Safe RLHF 的约束形式 [Dai et al., 2024]。

**逆约束 RL。**

奖励 $r(s,a;x)$ 已知或保持不变，$y$ 参数化未知的约束信号 $c(s,a;y)$，例如对状态空间中不安全区域的惩罚。给定专家示范 $\mathcal D$，上层目标衡量返回策略对示范的解释程度，例如通过负对数似然

$$G(v,\theta)=-\frac{1}{|\mathcal D|}\sum_{(s,a)\in\mathcal D}
\log\pi_\theta(a\mid s).$$

在 $y$ 上最小化上层目标，即选择一个约束，使下层行为与专家相符，正如 [Scobee et al., 2020] 与 [Malik et al., 2021] 所做的那样。

**约束奖励设计。**

约束参数 $y$ 固定，使 $c(s,a;y)$ 编码固定的安全或资源要求；而 $x$ 参数化下层智能体所优化的奖励 $r(s,a;x)=r_0(s,a)+\Delta r(s,a;x)$，其中 $r_0$ 是任务奖励。上层目标是返回策略在设计者指定指标上的任务表现（可能加上对奖励参数的正则项），

$$G(v,\theta)=-J_{r_0}(\theta)+\kappa\|x\|^2,
\qquad
J_{r_0}(\theta):=\mathbb E_{\pi_\theta}\Big[\sum_{t=0}^\infty\gamma^tr_0(s_t,a_t)\Big].$$

由于上层目标是在一次有限下层运行所返回的策略处求值的，即便 $x$ 不改变精确的约束最优解，它也可能改善该目标。

### E.2 定理 3 的支撑引理

**随机长度下层轨迹的得分界。** 对一次奖励编码，定义已嵌入 $v=(x,y)$ 的 $x$ 坐标块的得分为

$$s_r
=
\begin{bmatrix}
\dfrac{B^r\nabla_xr(s,a;x)}{2R+B^rr(s,a;x)}\\[1mm]
0_{d_y}
\end{bmatrix}
\in\mathbb R^{d_v},$$

对一次约束编码，定义已嵌入 $y$ 坐标块的得分为

$$s_c
=
\begin{bmatrix}
0_{d_x}\\[1mm]
\dfrac{B^c\nabla_yc(s,a;y)}{2C+B^cc(s,a;y)}
\end{bmatrix}
\in\mathbb R^{d_v}.$$

相应的对数概率 Hessian 嵌入同样的坐标块，记作 $H_r,H_c\in\mathbb R^{d_v\times d_v}$。

令

$$N_r(Z),
\qquad
N_c(Z)$$

表示一次完整下层训练运行中奖励编码事件与约束编码事件的总数。定义

$$
\bar n_r
:=
\sup_v
\mathbb E_v[N_r(Z)],
\qquad
\bar n_c
:=
\sup_v
\mathbb E_v[N_c(Z)]. \tag{71}
$$

定义

$$
\bar I
:=
\frac{\bar n_r}{3}
\left(
\frac{R_1}{R}
\right)^2
+
\frac{\bar n_c}{3}
\left(
\frac{C_1}{C}
\right)^2, \tag{72}
$$

以及

$$
\bar J
:=
\bar n_r
\left[
\frac{R_2}{R}
+
\left(
\frac{R_1}{R}
\right)^2
\right]
+
\bar n_c
\left[
\frac{C_2}{C}
+
\left(
\frac{C_1}{C}
\right)^2
\right]. \tag{73}
$$

**引理 13（完整训练得分的各阶矩）** 在假设 1 下，定义

$$S(Z;v)
:=
\sum_{j=1}^{N_r(Z)}s_{r,j}
+
\sum_{j=1}^{N_c(Z)}s_{c,j},
\qquad
H_{\log}(Z;v)
:=
\sum_{j=1}^{N_r(Z)}H_{r,j}
+
\sum_{j=1}^{N_c(Z)}H_{c,j}.$$

则

$$
\mathbb E_v[S(Z;v)]
=
0, \tag{74}
$$

以及

$$
\mathbb E_v
\left[
\|S(Z;v)\|^2
\right]
\leq
\bar I. \tag{75}
$$

此外，

$$
\mathbb E_v
\left[
\|H_{\log}(Z;v)\|
\right]
\leq
\bar J. \tag{76}
$$

**证明.** 固定 $v$。把一次下层训练运行中全部奖励编码事件与约束编码事件按时间顺序枚举；当同一步同时查询两者时，奖励编码排在约束编码之前。令 $N_{\rm enc}:=N_r(Z)+N_c(Z)$ 为这类事件的总数。对 $j\geq1$，定义向量 $D_j\in\mathbb R^{d_v}$ 为

$$D_j:=
\begin{cases}
s_r^{(j)},
&\text{if event $j$ is a reward encoding},\\[3mm]
s_c^{(j)},
&\text{if event $j$ is a constraint encoding},\\[3mm]
0_{d_v},&\text{if $j>N_{\rm enc}$}.
\end{cases}$$

这里 $s_r^{(j)}$ 与 $s_c^{(j)}$ 是式 (28) 与式 (29) 中已嵌入的得分，在事件 $j$ 的状态–动作对与编码符号处取值。因此 $j$ 索引的是编码事件的合并序列，而不是策略迭代或评论者迭代。按上面的坐标嵌入方式、并在终止后零填充，完整得分为

$$S(Z;v)=\sum_{j=1}^{N_{\rm enc}}D_j=\sum_{j\geq1}D_j.$$

令 $\mathcal F_{j-1}$ 包含编码事件 $j$ 前一刻的训练历史，其中包括该次运行是否已经终止，若未终止还包括事件类型与被查询的状态–动作对。终止后保留终端历史。这些 sigma-代数构成递增的滤子，且当 $i<j$ 时 $D_i$ 是 $\mathcal F_{j-1}$-可测的。事件 $j$ 是否发生及其类型在抽取其编码符号之前就已知；不涉及对未来编码结果的条件化。

*每个增量的条件均值.* 对一个活跃事件 $j$，用 $a(v)$ 记其标量信号，$A>0$ 记其固定编码界，有 $|a(v)|\leq A$。在 $\mathcal F_{j-1}$ 条件下，被查询的轨迹对固定，且

$$\mathbb P_v(B=b\mid\mathcal F_{j-1})
=\frac{2A+b\,a(v)}{4A},
\qquad
s_a(b;v)=\frac{b\nabla_v a(v)}{2A+b\,a(v)},
\qquad b\in\{-1,+1\}.$$

求导时被查询的轨迹对与前面轨迹都固定，界 $A$ 也与 $v$ 无关。由于 $2A+b\,a(v)\geq A>0$，对两个可能符号直接求和给出

$$\begin{aligned}
\mathbb E_v[s_a(B;v)\mid\mathcal F_{j-1}]
&=\sum_{b\in\{-1,+1\}}
\frac{2A+b\,a(v)}{4A}
\frac{b\nabla_v a(v)}{2A+b\,a(v)}\\
&=\frac{\nabla_v a(v)}{4A}\sum_{b\in\{-1,+1\}}b
=0.
\end{aligned}$$

上面的按坐标嵌入的奖励得分与约束得分定义保持这一恒等式。在已终止的路径上 $D_j=0$，因此所有情形下都有

$$
\mathbb E_v[D_j\mid\mathcal F_{j-1}]=0,
\qquad
\mathbb E_v[D_j]
=\mathbb E_v\!\left[\mathbb E_v[D_j\mid\mathcal F_{j-1}]\right]=0. \tag{77}
$$

*完整随机长度得分的均值.* 共有 $K(N+1)$ 次预言机调用，每次使用有限多条几何时域轨迹，其期望长度有限。故 $\mathbb E_v[N_r]+\mathbb E_v[N_c]<\infty$；精确计数在引理 14 中给出。假设 1 与分母的正下界蕴含

$$\|s_r^{(j)}\|\leq\frac{R_1}{R},
\qquad
\|s_c^{(j)}\|\leq\frac{C_1}{C}.$$

因此，Tonelli 定理给出

$$\sum_{j\geq1}\mathbb E_v\|D_j\|
=\mathbb E_v\!\left[\sum_{j\geq1}\|D_j\|\right]
\leq\frac{R_1}{R}\mathbb E_v[N_r]
+\frac{C_1}{C}\mathbb E_v[N_c]
<\infty.$$

这一绝对可积性使我们可以交换期望与无穷、零填充的求和。利用式 (77)，得到

$$\mathbb E_v[S(Z;v)]
=\sum_{j\geq1}\mathbb E_v[D_j]
=\sum_{j\geq1}
\mathbb E_v\!\left[\mathbb E_v[D_j\mid\mathcal F_{j-1}]\right]
=0,$$

即证得式 (74)。

*完整得分的二阶矩.* 对一个活跃的标量编码（$\|\nabla_v a(v)\|\leq A_1$），条件二阶矩为

$$\begin{aligned}
\mathbb E_v[\|s_a(B;v)\|^2\mid\mathcal F_{j-1}]
&=\sum_{b\in\{-1,+1\}}
\frac{2A+b\,a(v)}{4A}
\frac{\|\nabla_v a(v)\|^2}{(2A+b\,a(v))^2}\\
&=\frac{\|\nabla_v a(v)\|^2}{4A}
\left(\frac{1}{2A+a(v)}+\frac{1}{2A-a(v)}\right)\\
&=\frac{\|\nabla_v a(v)\|^2}{4A^2-a(v)^2}
\leq\frac{A_1^2}{3A^2}.
\end{aligned}$$

令 $I_j^r$ 与 $I_j^c$ 分别表示"事件 $j$ 是奖励编码"与"是约束编码"的指示变量，终止后二者都为零。它们都是 $\mathcal F_{j-1}$-可测的。把前述界应用到每种事件类型，得

$$\mathbb E_v[\|D_j\|^2\mid\mathcal F_{j-1}]
\leq\frac{I_j^r}{3}\left(\frac{R_1}{R}\right)^2
+\frac{I_j^c}{3}\left(\frac{C_1}{C}\right)^2.$$

由于 $\sum_j I_j^r=N_r$ 与 $\sum_j I_j^c=N_c$，取期望并求和得

$$
\sum_{j\geq1}\mathbb E_v\|D_j\|^2
\leq\frac{\mathbb E_v[N_r]}{3}\left(\frac{R_1}{R}\right)^2
+\frac{\mathbb E_v[N_c]}{3}\left(\frac{C_1}{C}\right)^2
\leq\bar I<\infty. \tag{78}
$$

对 $i<j$，先前增量 $D_i$ 在给定 $\mathcal F_{j-1}$ 时已知。因此重期望公式与式 (77) 蕴含

$$\mathbb E_v[D_i^\top D_j]
=\mathbb E_v\!\left[
D_i^\top\mathbb E_v[D_j\mid\mathcal F_{j-1}]
\right]=0.$$

于是这些增量在期望意义下正交；不需要独立性。对有限部分和 $S_m:=\sum_{j=1}^mD_j$，展开范数平方得

$$\mathbb E_v\|S_m\|^2
=\sum_{j=1}^m\mathbb E_v\|D_j\|^2
+2\sum_{1\leq i<j\leq m}\mathbb E_v[D_i^\top D_j]
=\sum_{j=1}^m\mathbb E_v\|D_j\|^2.$$

为过渡到完整的随机长度得分，注意对 $n>m$，

$$\mathbb E_v\|S_n-S_m\|^2
=\sum_{j=m+1}^n\mathbb E_v\|D_j\|^2
\leq\sum_{j>m}\mathbb E_v\|D_j\|^2\longrightarrow0
\quad\text{as }m\to\infty,$$

（由式 (78)）。故 $S_m$ 在 $L^2$ 中收敛。由于 $N_{\rm enc}<\infty$ 几乎必然成立，这些部分和在每条已实现的有限运行上最终等于 $S(Z;v)$，从而把 $L^2$ 极限与 $S(Z;v)$ 等同起来。因此

$$\mathbb E_v\|S(Z;v)\|^2
=\lim_{m\to\infty}\mathbb E_v\|S_m\|^2
=\sum_{j\geq1}\mathbb E_v\|D_j\|^2
\leq\bar I,$$

即证得式 (75)。

*对数 Hessian 界.* 考虑一次活跃编码事件，标量信号 $a(v)$、编码界 $A$、已实现符号 $B\in\{-1,+1\}$。其在给定前面历史时的条件概率为

$$p_v(B)
=
\frac{2A+Ba(v)}{4A}.$$

固定前面历史、事件类型与被查询的状态–动作对，其对数概率 Hessian 为

$$H_a(B;v)
=
\nabla_v^2\log p_v(B)
=
\frac{B\nabla^2a(v)}
{2A+Ba(v)}
-
\frac{
\nabla a(v)\nabla a(v)^\top
}{
(2A+Ba(v))^2
}.$$

第二项来自"对分母求导贡献 $B\nabla a(v)$、且 $B^2=1$"。在 $|a(v)|\leq A$、$\|\nabla_v a(v)\|\leq A_1$、$\|\nabla_v^2a(v)\|\leq A_2$ 下，有

$$2A+Ba(v)
\geq A,$$

以及

$$\|\nabla a(v)\nabla a(v)^\top\|
=
\|\nabla a(v)\|^2.$$

于是三角不等式给出逐事件确定的界

$$\|H_a(B;v)\|
\leq
\frac{A_2}{A}
+
\left(
\frac{A_1}{A}
\right)^2.$$

对奖励编码，代入 $(A,A_1,A_2)=(R,R_1,R_2)$；对约束编码，代入 $(A,A_1,A_2)=(C,C_1,C_2)$。把这些 Hessian 嵌入相应的 $x$ 或 $y$ 坐标块不改变其算子范数。因此，在每条已实现的下层轨迹上，

$$\begin{aligned}
\|H_{\log}(Z;v)\|
&\leq
\sum_{j=1}^{N_r(Z)}\|H_{r,j}\|
+
\sum_{j=1}^{N_c(Z)}\|H_{c,j}\|\\
&\leq
N_r(Z)
\left[
\frac{R_2}{R}
+
\left(\frac{R_1}{R}\right)^2
\right]
+
N_c(Z)
\left[
\frac{C_2}{C}
+
\left(\frac{C_1}{C}\right)^2
\right].
\end{aligned}$$

取期望，利用 $\mathbb E_v[N_r(Z)]\leq\bar n_r$ 与 $\mathbb E_v[N_c(Z)]\leq\bar n_c$，并回顾 $\bar J$ 的定义，得

$$\begin{aligned}
\mathbb E_v\|H_{\log}(Z;v)\|
&\leq
\bar n_r
\left[
\frac{R_2}{R}
+
\left(\frac{R_1}{R}\right)^2
\right]\\
&\quad+
\bar n_c
\left[
\frac{C_2}{C}
+
\left(\frac{C_1}{C}\right)^2
\right]
=\bar J,
\end{aligned}$$

即证得式 (76)。

∎

**引理 14（几何时域下层算法的编码计数）** 设算法 3 中的几何随机变量服从分布

$$\mathbb P(T=t)
=
(1-\gamma)\gamma^t,
\qquad
t=0,1,\ldots.$$

一次算法 3 调用在期望上使用

$$\frac{2}{1-\gamma}$$

次奖励编码，以及

$$\frac{3}{1-\gamma}$$

次约束编码。

由于算法 2 在其 $K$ 次原对偶迭代中每次做 $N+1$ 次这类调用，

$$
\bar n_r
=
\frac{2K(N+1)}{1-\gamma}, \tag{79}
$$

以及

$$
\bar n_c
=
\frac{3K(N+1)}{1-\gamma}. \tag{80}
$$

特别地，

$$
\bar I
=
O
\left(
\frac{K(N+1)}{1-\gamma}
\right),
\qquad
\bar J
=
O
\left(
\frac{K(N+1)}{1-\gamma}
\right), \tag{81}
$$

其中隐含常数只依赖信号的导数界。

**证明.** 对 $T\sim\operatorname{Geo}(1-\gamma)$，

$$\mathbb E[T+1]
=
\frac{1}{1-\gamma}.$$

约束回报轨迹在每个采样状态–动作对上产生一次约束编码，故在期望上贡献 $(1-\gamma)^{-1}$ 次约束编码。

$Q$-轨迹在每个采样状态–动作对上各产生一次奖励编码与一次约束编码，$V$-轨迹同样如此。因此一次完整的预言机调用在期望上产生

$$\frac{2}{1-\gamma}$$

次奖励编码，以及

$$\frac{3}{1-\gamma}$$

次约束编码。

每次原对偶迭代有 $N$ 次评论者调用和一次独立的约束/评论者调用。乘以 $K(N+1)$ 即证得式 (79)–(80)。代入式 (72)–(73) 即得式 (81)。

∎

### E.3 仅用梯度预言机的上层梯度估计

下面我们在不假设能取得 $G$ 精确值的前提下，构造式 (54) 的一个无偏估计量。

我们取参考策略参数为下层初始化 $\theta_0$。令

$$d(Z)
=
\theta(Z)-\theta_0.$$

**引理 15（近似下层响应的均方位移）** 设假设 5 与假设 6 成立，$\beta$ 为算法 2 中按引理 5 要求选取的内层朴素 SGD 评论者步长。令 $Z\sim P_v$ 为完整下层轨迹，$\theta_R=\theta(Z)$ 为该算法返回的下层响应。则

$$
\mathbb E
\left[
\|\theta_R-\theta_0\|^2
\right]
\leq
\bar D^2, \tag{82}
$$

其中

$$
\bar D^2
:=
\eta^2K^2W_\omega^2. \tag{83}
$$

这里 $W_\omega^2$ 是引理 5 中定义的常数。

特别地，若

$$
\eta
=
\frac{\eta_0}{\sqrt K}, \tag{84}
$$

则

$$
\bar D^2
\leq
\eta_0^2
K
W_\omega^2. \tag{85}
$$

**证明.** 由引理 5，

$$\mathbb E_k\|\widehat\omega_k\|^2
\leq
W_\omega^2.$$

对下层历史取期望得

$$
\mathbb E\|\widehat\omega_k\|^2
\leq
W_\omega^2 \tag{86}
$$

且对 $k$ 一致成立。

对任意 $r\in\{0,\ldots,K\}$，算法 2 中的策略更新给出

$$
\theta_r-\theta_0
=
\eta
\sum_{k=0}^{r-1}
\widehat\omega_k. \tag{87}
$$

因此

$$
\|\theta_r-\theta_0\|^2
=
\eta^2
\left\|
\sum_{k=0}^{r-1}
\widehat\omega_k
\right\|^2. \tag{88}
$$

由 Cauchy–Schwarz 不等式，

$$
\left\|
\sum_{k=0}^{r-1}
\widehat\omega_k
\right\|^2
\leq
r
\sum_{k=0}^{r-1}
\|\widehat\omega_k\|^2. \tag{89}
$$

把式 (89) 代入式 (88) 得

$$
\|\theta_r-\theta_0\|^2
\leq
\eta^2
r
\sum_{k=0}^{r-1}
\|\widehat\omega_k\|^2. \tag{90}
$$

对式 (90) 取期望，

$$
\mathbb E
\left[
\|\theta_r-\theta_0\|^2
\right]
&\leq
\eta^2
r
\sum_{k=0}^{r-1}
\mathbb E
\left[
\|\widehat\omega_k\|^2
\right]. \tag{91}
$$

应用式 (86)，

$$
\mathbb E
\left[
\|\theta_r-\theta_0\|^2
\right]
&\leq
\eta^2
r
\sum_{k=0}^{r-1}
W_\omega^2 \\
&=
\eta^2
r^2
W_\omega^2. \tag{92}
$$

由于 $r\leq K$，

$$
\mathbb E
\left[
\|\theta_r-\theta_0\|^2
\right]
\leq
\eta^2
K^2
W_\omega^2. \tag{93}
$$

最后对采样得到的输出指标取平均

$$R
\sim
\operatorname{Unif}\{0,\ldots,K-1\}.$$

由于 $R$ 与下层优化的随机性独立，

$$
\mathbb E
\left[
\|\theta_R-\theta_0\|^2
\right]
&=
\frac{1}{K}
\sum_{r=0}^{K-1}
\mathbb E
\left[
\|\theta_r-\theta_0\|^2
\right] \\
&\leq
\frac{1}{K}
\sum_{r=0}^{K-1}
\eta^2
K^2
W_\omega^2 \\
&=
\eta^2
K^2
W_\omega^2 \\
&=
\bar D^2. \tag{94}
$$

即证得式 (82)。

最后，若

$$\eta
=
\frac{\eta_0}{\sqrt K},$$

则

$$
\bar D^2
&=
\eta^2
K^2
W_\omega^2 \\
&=
\frac{\eta_0^2}{K}
K^2
W_\omega^2 \\
&=
\eta_0^2
K
W_\omega^2, \tag{95}
$$

即证得式 (85)。

∎

**引理 16（无偏的取值差估计量）** 在假设 3 下，对完整下层轨迹 $Z$ 及其输出 $\theta(Z)$，定义

$$d:=\theta(Z)-\theta_0,
\qquad
V_\theta:=M_G^2+\sigma_\theta^2,$$

并在给定 $Z$ 的条件下置

$$
B_G(Z):=\max\{1,\lceil\|d\|^2\rceil\}. \tag{96}
$$

抽取条件独立的 $U_m\sim\operatorname{Unif}[0,1]$ 与全新的上层梯度预言机样本，并定义

$$
Y_m:=\left\langle
\widehat\nabla_\theta G(v,\theta_0+U_md),d
\right\rangle,
\qquad m=1,\ldots,B_G(Z), \tag{97}
$$

$$
\widehat{\delta}_G(Z;v)
:=\frac{1}{B_G(Z)}\sum_{m=1}^{B_G(Z)}Y_m. \tag{98}
$$

则在给定 $Z$ 的条件下，

$$
\mathbb E[\widehat{\delta}_G(Z;v)\mid Z]
=G(v,\theta(Z))-G(v,\theta_0), \tag{99}
$$

$$
\operatorname{Var}(\widehat{\delta}_G(Z;v)\mid Z)\leq V_\theta. \tag{100}
$$

**证明.** 固定 $v$，令 $Z\sim P_v$ 为一条完整下层训练轨迹。在给定 $Z$ 的条件下，$d$ 与 $B_G(Z)$ 都固定。由每个全新预言机样本的条件无偏性与对 $U_m$ 的平均，得

$$\begin{aligned}
\mathbb E[Y_m\mid Z]
&=\int_0^1\left\langle
\nabla_\theta G(v,\theta_0+ud),d\right\rangle\,du\\
&=G(v,\theta_0+d)-G(v,\theta_0)
=G(v,\theta(Z))-G(v,\theta_0),
\end{aligned}$$

其中第二个等号是沿线段应用的微积分基本定理。对 $B_G(Z)$ 项取平均即证得式 (99)。

再对 $U_m$ 取条件，预言机的求值点即固定。假设 3 中的无偏性与方差界蕴含

$$\begin{aligned}
&\mathbb E\left[
\|\widehat\nabla_\theta G(v,\theta_0+U_md)\|^2\mid Z,U_m
\right]\\
&\quad=\|\nabla_\theta G(v,\theta_0+U_md)\|^2
+\mathbb E\left[
\|\widehat\nabla_\theta G(v,\theta_0+U_md)
-\nabla_\theta G(v,\theta_0+U_md)\|^2\mid Z,U_m
\right]\\
&\quad\leq M_G^2+\sigma_\theta^2=V_\theta.
\end{aligned}$$

因此 Cauchy–Schwarz 不等式与重期望公式给出

$$\begin{aligned}
\mathbb E[Y_m^2\mid Z]
&\leq\|d\|^2\mathbb E\left[
\mathbb E\left[
\|\widehat\nabla_\theta G(v,\theta_0+U_md)\|^2\mid Z,U_m
\right]\mid Z\right]\\
&\leq V_\theta\|d\|^2.
\end{aligned}$$

由于在给定 $Z$ 的条件下 $Y_m$ 相互独立，

$$\operatorname{Var}(\widehat{\delta}_G\mid Z)
=\frac{1}{B_G(Z)^2}\sum_{m=1}^{B_G(Z)}
\operatorname{Var}(Y_m\mid Z)
\leq\frac{V_\theta\|d\|^2}{B_G(Z)}\leq V_\theta,$$

即证得式 (100)。再由界 $|G(v,\theta(Z))-G(v,\theta_0)|\leq\Delta_G$ 得

$$
\mathbb E[\widehat{\delta}_G^2\mid Z]
=\operatorname{Var}(\widehat{\delta}_G\mid Z)
+\bigl(\mathbb E[\widehat{\delta}_G\mid Z]\bigr)^2
\leq V_\theta+\Delta_G^2. \tag{101}
$$

∎

**引理 17（近似响应目标的光滑性）** 设假设 1 与假设 3 成立。令

$$\Phi_{\epsilon_\ell}(v)
=
\mathbb E_{Z\sim P_v}
\left[
G(v,\theta(Z))
\right]$$

为式 (61) 中定义的近似响应目标。

令

$$S(Z;v)
=
\sum_{j=1}^{N_r(Z)} s_{r,j}(Z;v)
+
\sum_{j=1}^{N_c(Z)} s_{c,j}(Z;v)$$

表示完整训练得分，并定义

$$H_{\log}(Z;v)
:=
\nabla_v^2
\log P_v(Z\mid\mathcal T),$$

其中 $\mathcal T$ 表示完整下层训练运行期间产生的几何时域之集合。

由引理 13，得分的各阶矩满足

$$\mathbb E_v
\left[
\|S(Z;v)\|^2
\right]
\leq
\bar I,
\qquad
\mathbb E_v
\left[
\|H_{\log}(Z;v)\|
\right]
\leq
\bar J,$$

其中 $\bar I$ 与 $\bar J$ 分别在式 (72) 与式 (73) 中定义。

则 $\Phi_{\epsilon_\ell}$ 的梯度全局 Lipschitz。特别地，对每个 $v,v'\in\mathbb R^{d_v}$，

$$
\left\|
\nabla\Phi_{\epsilon_\ell}(v)
-
\nabla\Phi_{\epsilon_\ell}(v')
\right\|
\leq
L_\Phi
\|v-v'\|, \tag{102}
$$

其中可取的 Lipschitz 常数为

$$
L_\Phi
=
L_G
+
2L_{G,0}\sqrt{\bar I}
+
\frac{\Delta_G}{2}
\left(
\bar I+\bar J
\right). \tag{103}
$$

此外，对算法 2，

$$
L_\Phi
=
O
\left(
1+
\frac{K(N+1)}{1-\gamma}
\right). \tag{104}
$$

**证明.** 我们先在"对每个 $\theta$，$G(\cdot,\theta)$ 二阶连续可微"的额外假设下证明结论，随后说明如何推广到假设 3 中的 $C^{1,1}$ 正则性。

回顾完整训练得分为

$$
S(Z;v)
=
\sum_{j=1}^{N_r(Z)} s_{r,j}(Z;v)
+
\sum_{j=1}^{N_c(Z)} s_{c,j}(Z;v), \tag{105}
$$

其中 $s_{r,j}$ 与 $s_{c,j}$ 分别是第 $j$ 个编码奖励信号与编码约束信号对应的得分增量。

我们再定义完整对数似然 Hessian

$$
H_{\log}(Z;v)
:=
\nabla_v^2
\log P_v(Z\mid \mathcal T), \tag{106}
$$

其中

$$\mathcal T
=
(T_1,\ldots,T_{3K(N+1)})$$

收集一次完整下层训练运行中出现的全部几何时域。

几何时域与上层参数 $v$ 无关。在实现 $\mathcal T=t$ 给定的条件下，下层训练轨迹只含有限多个编码事件。因此，似然求导可以先在 $\mathcal T=t$ 的条件下进行。

**步骤 1：条件训练分布的二阶导数。**

固定任意的实现 $\mathcal T=t$。令

$$p_v(z\mid t)$$

表示在 $\mathcal T=t$ 条件下、完整下层轨迹 $Z=z$ 关于某个公共参考测度的条件概率密度或概率质量函数。

按编码下层算法的构造，一旦完整轨迹 $z$ 固定，解码后的奖励信号与约束信号即固定。因此，全部策略、评论者与对偶迭代点，以及最终输出 $\theta(z)$，都是 $z$ 的固定函数，对 $v$ 没有额外的显式依赖。

条件训练分布的得分为

$$
S(z;v)
=
\nabla_v
\log p_v(z\mid t). \tag{107}
$$

因此

$$
\nabla_v p_v(z\mid t)
=
p_v(z\mid t)S(z;v). \tag{108}
$$

对式 (108) 再求一次导得

$$
\nabla_v^2 p_v(z\mid t)
&=
\nabla_v
\left(
p_v(z\mid t)S(z;v)
\right) \\
&=
\nabla_v p_v(z\mid t)S(z;v)^\top
+
p_v(z\mid t)
\nabla_v S(z;v) \\
&=
p_v(z\mid t)
S(z;v)S(z;v)^\top
+
p_v(z\mid t)
H_{\log}(z;v), \tag{109}
$$

其中我们用到

$$\nabla_v S(z;v)
=
\nabla_v^2
\log p_v(z\mid t)
=
H_{\log}(z;v).$$

于是

$$
\nabla_v^2 p_v(z\mid t)
=
p_v(z\mid t)
\left(
S(z;v)S(z;v)^\top
+
H_{\log}(z;v)
\right). \tag{110}
$$

**步骤 2：近似响应目标的条件 Hessian。**

对固定的时域实现 $t$，定义

$$
\Phi_{\epsilon_\ell,t}(v)
:=
\mathbb E_v
\left[
G(v,\theta(Z))
\mid
\mathcal T=t
\right]. \tag{111}
$$

等价地，

$$
\Phi_{\epsilon_\ell,t}(v)
=
\int
G(v,\theta(z))
p_v(z\mid t)
\,dz. \tag{112}
$$

对式 (112) 求一次导得

$$
\nabla_v
\Phi_{\epsilon_\ell,t}(v)
=
\int
\Big[
&
\nabla_vG(v,\theta(z))
p_v(z\mid t) \\
&+
G(v,\theta(z))
\nabla_vp_v(z\mid t)
\Big]
\,dz. \tag{113}
$$

利用式 (108)，

$$
\nabla_v
\Phi_{\epsilon_\ell,t}(v)
=
\mathbb E_v
\left[
\nabla_vG(v,\theta(Z))
+
G(v,\theta(Z))S(Z;v)
\mid
\mathcal T=t
\right]. \tag{114}
$$

我们再求一次导。由于 $z$ 固定时 $\theta(z)$ 固定，$\nabla_vG(v,\theta(z))$ 关于 $v$ 的导数就是 $\nabla_{vv}^2G(v,\theta(z))$。应用乘积法则得

$$
\nabla_v^2
\Phi_{\epsilon_\ell,t}(v)
=
\mathbb E_v
\Big[
&
\nabla_{vv}^2G(v,\theta(Z)) \\
&+
\nabla_vG(v,\theta(Z))
S(Z;v)^\top \\
&+
S(Z;v)
\nabla_vG(v,\theta(Z))^\top \\
&+
G(v,\theta(Z))
\big(
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\big)
\mid
\mathcal T=t
\Big]. \tag{115}
$$

对 $\mathcal T$ 取期望得

$$
\nabla_v^2
\Phi_{\epsilon_\ell}(v)
=
\mathbb E_v
\Big[
&
\nabla_{vv}^2G(v,\theta(Z)) \\
&+
\nabla_vG(v,\theta(Z))
S(Z;v)^\top \\
&+
S(Z;v)
\nabla_vG(v,\theta(Z))^\top \\
&+
G(v,\theta(Z))
\big(
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\big)
\Big]. \tag{116}
$$

下面论证可以交换求导与对几何时域的期望。每个时域 $T_i\sim\operatorname{Geo}(1-\gamma)$ 具有任意阶有限矩。由于完整下层运行只包含有限集合 $\mathcal T=(T_1,\ldots,T_{3K(N+1)})$，且其编码事件总数满足

$$M(\mathcal T)
\leq
2\sum_{i=1}^{3K(N+1)}(T_i+1),$$

我们有

$$\mathbb E[M(\mathcal T)^2]<\infty.$$

令

$$\kappa
:=
\max\left\{\frac{R_1}{R},\frac{C_1}{C}\right\}.$$

每个编码得分增量上的一致界 $\|s_j\|\leq\kappa$ 给出

$$\|S(Z;v)\|
\leq
\kappa M(\mathcal T),
\qquad
\|S(Z;v)S(Z;v)^\top\|
\leq
\kappa^2M(\mathcal T)^2.$$

假设 1 还给出逐事件一致的对数似然 Hessian 界（$H_j$ 表示事件 $j$ 处的奖励或约束对数似然 Hessian 增量），

$$\|H_j\|
\leq
\kappa_H
:=
\max\left\{
\frac{R_2}{R}+\left(\frac{R_1}{R}\right)^2,
\frac{C_2}{C}+\left(\frac{C_1}{C}\right)^2
\right\},$$

从而 $\|H_{\log}(Z;v)\|\leq\kappa_HM(\mathcal T)$。记 $C_G:=\max\{|G_{\min}|,|G_{\max}|\}$，则式 (115) 中被积函数的范数被下式界住

$$L_G
+2L_{G,0}\kappa M(\mathcal T)
+C_G\left(
\kappa^2M(\mathcal T)^2
+\kappa_HM(\mathcal T)
\right).$$

该支配函数关于 $\mathcal T$ 可积，因为 $\mathbb E[M(\mathcal T)^2]<\infty$。因此控制收敛定理保证可以交换式 (116) 中的 $\nabla_v^2$ 与对几何时域的期望。

**步骤 3：得分 Hessian 项的一个归一化恒等式。**

对每个固定的实现 $\mathcal T=t$，

$$
\int
p_v(z\mid t)
\,dz
=
1. \tag{117}
$$

对式 (117) 求两次导并利用式 (110)，得

$$
\mathbb E_v
\left[
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\mid
\mathcal T=t
\right]
=
0. \tag{118}
$$

对 $\mathcal T$ 取期望得

$$
\mathbb E_v
\left[
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\right]
=
0. \tag{119}
$$

定义上层目标取值区间的中点

$$
G_{\mathrm{mid}}
:=
\frac{G_{\min}+G_{\max}}{2}. \tag{120}
$$

由于式 (119) 为零，

$$
&
\mathbb E_v
\left[
G(v,\theta(Z))
\left(
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\right)
\right] \\
&=
\mathbb E_v
\left[
\left(
G(v,\theta(Z))-G_{\mathrm{mid}}
\right)
\left(
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\right)
\right]. \tag{121}
$$

此外，

$$
\left|
G(v,\theta(Z))-G_{\mathrm{mid}}
\right|
\leq
\frac{\Delta_G}{2}. \tag{122}
$$

把式 (121) 代入式 (116)，得到

$$
\nabla_v^2
\Phi_{\epsilon_\ell}(v)
=
\mathbb E_v
\Big[
&
\nabla_{vv}^2G(v,\theta(Z)) \\
&+
\nabla_vG(v,\theta(Z))
S(Z;v)^\top \\
&+
S(Z;v)
\nabla_vG(v,\theta(Z))^\top \\
&+
\left(
G(v,\theta(Z))-G_{\mathrm{mid}}
\right)
\left(
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\right)
\Big]. \tag{123}
$$

**步骤 4：逐项界住 Hessian 中的各项。**

对式 (123) 两边取算子范数并用三角不等式，得

$$
\left\|
\nabla_v^2
\Phi_{\epsilon_\ell}(v)
\right\|
\leq\;&
\mathbb E_v
\left[
\left\|
\nabla_{vv}^2
G(v,\theta(Z))
\right\|
\right] \\
&+
\mathbb E_v
\left[
\left\|
\nabla_vG(v,\theta(Z))
S(Z;v)^\top
\right\|
\right] \\
&+
\mathbb E_v
\left[
\left\|
S(Z;v)
\nabla_vG(v,\theta(Z))^\top
\right\|
\right] \\
&+
\mathbb E_v
\Big[
\left|
G(v,\theta(Z))-G_{\mathrm{mid}}
\right| \\
&\hspace{22mm}\times
\left\|
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\right\|
\Big]. \tag{124}
$$

由于 $\nabla_vG(\cdot,\theta)$ 关于 $v$ 是 $L_G$-Lipschitz 的，凡 $\nabla_{vv}^2G$ 存在处都有

$$
\left\|
\nabla_{vv}^2G(v,\theta(Z))
\right\|
\leq
L_G. \tag{125}
$$

因此

$$
\mathbb E_v
\left[
\left\|
\nabla_{vv}^2G(v,\theta(Z))
\right\|
\right]
\leq
L_G. \tag{126}
$$

对任意两个向量 $a$ 与 $b$，

$$\|ab^\top\|
=
\|a\|\|b\|.$$

利用

$$\left\|
\nabla_vG(v,\theta(Z))
\right\|
\leq
L_{G,0},$$

我们得到

$$
\mathbb E_v
\left[
\left\|
\nabla_vG(v,\theta(Z))
S(Z;v)^\top
\right\|
\right]
\leq
L_{G,0}
\mathbb E_v
\left[
\|S(Z;v)\|
\right], \tag{127}
$$

同理，

$$
\mathbb E_v
\left[
\left\|
S(Z;v)
\nabla_vG(v,\theta(Z))^\top
\right\|
\right]
\leq
L_{G,0}
\mathbb E_v
\left[
\|S(Z;v)\|
\right]. \tag{128}
$$

对第四项，利用式 (122) 与三角不等式得

$$
&
\mathbb E_v
\Big[
\left|
G(v,\theta(Z))-G_{\mathrm{mid}}
\right|
\left\|
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\right\|
\Big] \\
&\leq
\frac{\Delta_G}{2}
\mathbb E_v
\left[
\left\|
S(Z;v)S(Z;v)^\top
\right\|
+
\left\|
H_{\log}(Z;v)
\right\|
\right]. \tag{129}
$$

由于

$$
\left\|
S(Z;v)S(Z;v)^\top
\right\|
=
\|S(Z;v)\|^2, \tag{130}
$$

我们有

$$
&
\mathbb E_v
\Big[
\left|
G(v,\theta(Z))-G_{\mathrm{mid}}
\right|
\left\|
S(Z;v)S(Z;v)^\top
+
H_{\log}(Z;v)
\right\|
\Big] \\
&\leq
\frac{\Delta_G}{2}
\left(
\mathbb E_v
\left[
\|S(Z;v)\|^2
\right]
+
\mathbb E_v
\left[
\|H_{\log}(Z;v)\|
\right]
\right). \tag{131}
$$

把式 (126)、(127)、(128) 与 (131) 代入式 (124)，得

$$
\left\|
\nabla_v^2
\Phi_{\epsilon_\ell}(v)
\right\|
\leq\;&
L_G
+
2L_{G,0}
\mathbb E_v
\left[
\|S(Z;v)\|
\right] \\
&+
\frac{\Delta_G}{2}
\left(
\mathbb E_v
\left[
\|S(Z;v)\|^2
\right]
+
\mathbb E_v
\left[
\|H_{\log}(Z;v)\|
\right]
\right). \tag{132}
$$

**步骤 5：代入得分矩界。**

由 Jensen 不等式，

$$
\mathbb E_v
\left[
\|S(Z;v)\|
\right]
\leq
\sqrt{
\mathbb E_v
\left[
\|S(Z;v)\|^2
\right]
}. \tag{133}
$$

引理 13 给出

$$
\mathbb E_v
\left[
\|S(Z;v)\|^2
\right]
\leq
\bar I, \tag{134}
$$

以及

$$
\mathbb E_v
\left[
\|H_{\log}(Z;v)\|
\right]
\leq
\bar J. \tag{135}
$$

把式 (133) 与 (134) 结合，

$$
\mathbb E_v
\left[
\|S(Z;v)\|
\right]
\leq
\sqrt{\bar I}. \tag{136}
$$

把式 (134)、(135)、(136) 代入式 (132)，得

$$
\left\|
\nabla_v^2
\Phi_{\epsilon_\ell}(v)
\right\|
\leq
L_G
+
2L_{G,0}\sqrt{\bar I}
+
\frac{\Delta_G}{2}
\left(
\bar I+\bar J
\right)
=
L_\Phi. \tag{137}
$$

式 (137) 中的界关于 $v$ 一致成立。因此，对任意 $v,v'\in\mathbb R^{d_v}$，

$$
\nabla\Phi_{\epsilon_\ell}(v)
-
\nabla\Phi_{\epsilon_\ell}(v')
&=
\int_0^1
\nabla_v^2
\Phi_{\epsilon_\ell}
\left(
v'+\tau(v-v')
\right)
(v-v')
\,d\tau. \tag{138}
$$

取范数并应用式 (137)，得

$$
\left\|
\nabla\Phi_{\epsilon_\ell}(v)
-
\nabla\Phi_{\epsilon_\ell}(v')
\right\|
\leq
L_\Phi
\|v-v'\|. \tag{139}
$$

于是 $\nabla\Phi_{\epsilon_\ell}$ 全局 $L_\Phi$-Lipschitz。

**步骤 6：推广到 $C^{1,1}$ 正则性。**

假设 3 只要求 $\nabla_vG(\cdot,\theta)$ 全局 $L_G$-Lipschitz。这样的函数几乎处处二阶可微，且在 Hessian 存在的每一点处有

$$\left\|
\nabla_{vv}^2G(v,\theta)
\right\|
\leq
L_G$$

（Hessian 存在的每一点）。

为在不要求逐点二阶可微的前提下得到全局结论，令 $G_\delta$ 为 $G$ 关于上层变量 $v$ 的标准光滑磨光（mollification）。磨光后的函数满足同样的梯度 Lipschitz 一致界，

$$\left\|
\nabla_{vv}^2G_\delta(v,\theta)
\right\|
\leq
L_G,$$

以及对 $G$ 与 $\nabla_vG$ 同样的一致界（至多差一个任意小的逼近误差）。把前面的论证应用于 $G_\delta$ 得

$$\left\|
\nabla
\Phi_{\epsilon_\ell,\delta}(v)
-
\nabla
\Phi_{\epsilon_\ell,\delta}(v')
\right\|
\leq
L_\Phi
\|v-v'\|$$

其中常数 $L_\Phi$ 与 $\delta$ 无关。取极限 $\delta\downarrow0$ 即得关于 $\Phi_{\epsilon_\ell}$ 的式 (139)。

**步骤 7：对下层训练长度的依赖。**

由引理 14，

$$
\bar I
=
O
\left(
\frac{K(N+1)}{1-\gamma}
\right), \tag{140}
$$

以及

$$
\bar J
=
O
\left(
\frac{K(N+1)}{1-\gamma}
\right). \tag{141}
$$

因此

$$
\sqrt{\bar I}
=
O
\left(
\sqrt{
\frac{K(N+1)}{1-\gamma}
}
\right). \tag{142}
$$

把式 (140)–(142) 代入式 (103) 得

$$
L_\Phi
&=
L_G
+
O
\left(
\sqrt{
\frac{K(N+1)}{1-\gamma}
}
\right)
+
O
\left(
\frac{K(N+1)}{1-\gamma}
\right) \\
&=
O
\left(
1+
\frac{K(N+1)}{1-\gamma}
\right), \tag{143}
$$

即证得式 (104)。

∎

**引理 18（无偏上层梯度估计量）** 在假设 3 以及引理 10、13、14 的假设下，令 $\widehat{\delta}_G(Z;v)$ 为引理 16 中定义的取值差估计量，$S(Z;v)$ 为引理 13 中定义的完整得分。使用一次独立的、全新的 $v$-梯度预言机调用，定义

$$
\widehat g(v):=\widehat\nabla_vG(v,\theta(Z))
+\widehat{\delta}_G(Z;v)S(Z;v). \tag{144}
$$

令 $\bar I$ 为引理 13 中得分二阶矩的一致界，$V_\theta:=M_G^2+\sigma_\theta^2$，并定义

$$
V_\Phi:=2(L_{G,0}^2+\sigma_v^2)
+2(\Delta_G^2+V_\theta)\bar I. \tag{145}
$$

则

$$
\mathbb E[\widehat g(v)]=\nabla\Phi_{\epsilon_\ell}(v), \tag{146}
$$

$$
\mathbb E\|\widehat g(v)\|^2\leq V_\Phi, \tag{147}
$$

以及

$$
V_\Phi=O\left(1+\frac{K(N+1)}{1-\gamma}\right), \tag{148}
$$

其中 $\Phi_{\epsilon_\ell}(v)=\mathbb E_{Z\sim P_v}[G(v,\theta(Z))]$。期望同时涵盖下层轨迹与全新上层预言机的随机性。

**证明.** 固定 $v$，令 $Z\sim P_v$ 为一条完整下层训练轨迹。对向量估计量，$S(Z;v)$ 在给定 $Z$ 时固定。全新的 $v$-梯度预言机与引理 16 给出

$$\mathbb E[\widehat g(v)\mid Z]
=\nabla_vG(v,\theta(Z))
+\bigl(G(v,\theta(Z))-G(v,\theta_0)\bigr)S(Z;v).$$

对 $Z$ 取期望并以基线 $c(v)=G(v,\theta_0)$ 应用引理 10，即证得式 (146)。

不等式 $\|u+w\|^2\leq2\|u\|^2+2\|w\|^2$ 给出

$$\begin{aligned}
\mathbb E[\|\widehat g(v)\|^2\mid Z]
&\leq2\mathbb E[\|\widehat\nabla_vG(v,\theta(Z))\|^2\mid Z]
+2\mathbb E[\widehat{\delta}_G^2\mid Z]\|S(Z;v)\|^2\\
&\leq2(L_{G,0}^2+\sigma_v^2)
+2(\Delta_G^2+V_\theta)\|S(Z;v)\|^2.
\end{aligned}$$

这里第一个预言机的二阶矩被其均值的平方加方差界住。标量二阶矩界由式 (101) 得到。取期望并利用 $\mathbb E\|S(Z;v)\|^2\leq\bar I$，即证得式 (147) 中的二阶矩界。无偏性随即蕴含

$$\mathbb E\|\widehat g(v)-\nabla\Phi_{\epsilon_\ell}(v)\|^2
=\mathbb E\|\widehat g(v)\|^2-\|\nabla\Phi_{\epsilon_\ell}(v)\|^2
\leq V_\Phi.$$

最后，引理 14 给出 $\bar I=O(K(N+1)/(1-\gamma))$。代入 $V_\Phi$ 的定义即证得式 (148)。

∎

### E.4 上层平稳性与端到端保证

**上层收敛性**

**引理 19（收敛到上层平稳性）** 设引理 17 与引理 18 的假设对 $v$ 一致成立。令 $L_\Phi$ 与 $V_\Phi$ 分别为这两条引理中的光滑性常数与估计量二阶矩常数，并定义

$$\bar{L}_\Phi:=\max\{1,L_\Phi\},
\qquad
\bar{V}_\Phi:=\max\{1,V_\Phi\}.$$

从 $v_0$ 出发，生成

$$v_{t+1}:=v_t-\alpha\widehat g_t,$$

其中在给定 $v_t$ 的条件下，$\widehat g_t$ 是引理 18 所定义上层梯度估计量的一次独立实现。对期望的上层精度 $\epsilon_o\in(0,1]$，取

$$
\alpha
=
\frac{
\epsilon_o
}{
\bar{L}_\Phi\bar{V}_\Phi
}, \tag{149}
$$

以及

$$
T_o
=
\max
\left\{
1,
\left\lceil
\frac{
2\Delta_G
\bar{L}_\Phi
\bar{V}_\Phi
}{
\epsilon_o^2
}
\right\rceil
\right\}. \tag{150}
$$

令

$$R_o
\sim
\operatorname{Unif}
\{0,\ldots,T_o-1\}$$

独立于此前全部随机性选取。则

$$
\mathbb E
\left[
\|
\nabla
\Phi_{\epsilon_\ell}(v_{R_o})
\|^2
\right]
\leq
\epsilon_o. \tag{151}
$$

**证明.** 由引理 17，$\Phi_{\epsilon_\ell}$ 是 $L_\Phi$-光滑的。因此

$$\Phi_{\epsilon_\ell}(v_{t+1})
\leq
\Phi_{\epsilon_\ell}(v_t)
+
\left\langle
\nabla\Phi_{\epsilon_\ell}(v_t),
v_{t+1}-v_t
\right\rangle
+
\frac{L_\Phi}{2}
\|v_{t+1}-v_t\|^2.$$

利用

$$v_{t+1}-v_t
=
-\alpha\widehat g_t,$$

我们得到

$$\Phi_{\epsilon_\ell}(v_{t+1})
\leq
\Phi_{\epsilon_\ell}(v_t)
-
\alpha
\left\langle
\nabla\Phi_{\epsilon_\ell}(v_t),
\widehat g_t
\right\rangle
+
\frac{L_\Phi\alpha^2}{2}
\|\widehat g_t\|^2.$$

给定 $v_t$ 取条件期望并应用引理 18，

$$\mathbb E_t[
\Phi_{\epsilon_\ell}(v_{t+1})
]
\leq
\Phi_{\epsilon_\ell}(v_t)
-
\alpha
\|
\nabla\Phi_{\epsilon_\ell}(v_t)
\|^2
+
\frac{
L_\Phi\alpha^2
}{
2
}
V_\Phi.$$

取总期望并对 $t=0,\ldots,T_o-1$ 求和，得

$$\alpha
\sum_{t=0}^{T_o-1}
\mathbb E
\|
\nabla\Phi_{\epsilon_\ell}(v_t)
\|^2
\leq
\mathbb E[
\Phi_{\epsilon_\ell}(v_0)
-
\Phi_{\epsilon_\ell}(v_{T_o})
]
+
\frac{
L_\Phi\alpha^2V_\Phi T_o
}{
2
}.$$

由于

$$G_{\min}
\leq
\Phi_{\epsilon_\ell}(v)
\leq
G_{\max},$$

我们有

$$\Phi_{\epsilon_\ell}(v_0)
-
\Phi_{\epsilon_\ell}(v_{T_o})
\leq
\Delta_G.$$

因此

$$
\frac1{T_o}
\sum_{t=0}^{T_o-1}
\mathbb E
\|
\nabla\Phi_{\epsilon_\ell}(v_t)
\|^2
\leq
\frac{
\Delta_G
}{
\alpha T_o
}
+
\frac{
L_\Phi\alpha V_\Phi
}{
2
}. \tag{152}
$$

由式 (150)，

$$\frac{
\Delta_G
}{
\alpha T_o
}
\leq
\frac{\epsilon_o}{2}.$$

此外，利用式 (149)，

$$\frac{
L_\Phi\alpha V_\Phi
}{
2
}
\leq
\frac{\epsilon_o}{2}.$$

于是

$$\frac1{T_o}
\sum_{t=0}^{T_o-1}
\mathbb E
\|
\nabla\Phi_{\epsilon_\ell}(v_t)
\|^2
\leq
\epsilon_o.$$

对 $R_o$ 做均匀独立选取，得

$$\mathbb E
\|
\nabla\Phi_{\epsilon_\ell}(v_{R_o})
\|^2
=
\frac1{T_o}
\sum_{t=0}^{T_o-1}
\mathbb E
\|
\nabla\Phi_{\epsilon_\ell}(v_t)
\|^2,$$

即证得式 (151)。

∎

**端到端保证与样本复杂度**

我们把上层平稳性保证、近似下层响应保证以及相应的样本需求合成一个命题。

**定理 5（端到端约束双层保证与复杂度）** 设定理 4 与引理 19 的假设对 $v$ 一致成立。对 $\delta_\ell,\epsilon_o\in(0,1]$，置 $K=\lceil\delta_\ell^{-2}\rceil$、$\epsilon_\ell:=\max\{\sqrt{\epsilon_{\rm bias}},\delta_\ell\}$。取 $N$ 为满足定理 4 中评论者迭代条件的最小正整数，并使用定理 4 与引理 19 中陈述的其余下层与上层参数取法。令 $(v_{R_o},\widehat\theta_{\rm out})$ 为算法 1 的输出（含其末尾的独立下层运行）。在给定 $v_{R_o}$ 的条件下，用 $Z_{\rm out}\sim P_{v_{R_o}}$ 记这次全新运行的轨迹，于是 $\widehat\theta_{\rm out}=\theta(Z_{\rm out})$。则

$$
\mathbb E\|\nabla\Phi_{\epsilon_\ell}(v_{R_o})\|^2
\leq
\epsilon_o, \tag{153}
$$

$$
\mathbb E\left[
J_r^\star(v_{R_o})
-J_r(\widehat\theta_{\rm out},x_{R_o})
\right]
\leq
{D_r}\epsilon_\ell, \tag{154}
$$

以及

$$
\mathbb E\left[-J_c(\widehat\theta_{\rm out},y_{R_o})\right]
\leq
{D_c}\epsilon_\ell. \tag{155}
$$

这里 ${D_r}:=1+C_r$ 与 ${D_c}:=C_{\rm sl}+C_c$，其中 $C_r$、$C_c$、$C_{\rm sl}$ 是定理 4 中的常数，$\epsilon_{\rm bias}$ 在假设 7 中定义。

此外设每次上层梯度预言机调用至多使用 $2H$ 次环境转移。令 $N_{\rm env}$ 表示算法 1 使用的环境转移期望总次数（含下层训练与上层梯度采样）。则对固定的原始问题常数，

$$
N_{\rm env}
=
\widetilde{\mathcal{O}}(\delta_\ell^{-6}\epsilon_o^{-2}). \tag{156}
$$

**证明.** $\eta$、$\zeta$、$N$、$\lambda_{\max}$ 的取法满足定理 4 的条件，而 $\alpha$ 与 $T_o$ 的取法满足引理 19 的条件。因此引理 19 给出式 (153)。

在 $v_{R_o}$ 上取条件。部署参数 $\widehat\theta_{\rm out}=\theta(Z_{\rm out})$ 由这个固定上层参数处的一条独立全新轨迹 $Z_{\rm out}\sim P_{v_{R_o}}$ 生成。一致地应用定理 4 得

$$\mathbb E\left[
J_r^\star(v_{R_o})-J_r(\widehat\theta_{\rm out},x_{R_o})
\mid v_{R_o}
\right]
\leq
\sqrt{\epsilon_{\rm bias}}+\frac{C_r}{\sqrt K},$$

以及

$$\mathbb E\left[
-J_c(\widehat\theta_{\rm out},y_{R_o})
\mid v_{R_o}
\right]
\leq
C_{\rm sl}\sqrt{\epsilon_{\rm bias}}+\frac{C_c}{\sqrt K}.$$

由于 $K^{-1/2}\leq\delta_\ell\leq\epsilon_\ell$ 且 $\sqrt{\epsilon_{\rm bias}}\leq\epsilon_\ell$，对 $v_{R_o}$ 取期望即证得式 (154)–(155)。

至于环境交互次数，定义

$$Q_\ell:=\frac{K(N+1)}{1-\gamma}.$$

令 $M_\ell$ 为一次完整下层运行所用环境转移期望次数的一致上界。再令 $N_{\rm lower-env}$ 表示全部下层运行所用的期望转移次数，$N_{\rm upper}$ 表示上层梯度预言机调用的期望次数。每次完整下层运行做 $K(N+1)$ 次编码评论者调用。每次调用使用常数条几何时域轨迹，其期望长度为 $O((1-\gamma)^{-1})$，故 $M_\ell=O(Q_\ell)$。引理 17、18、14 给出

$$L_\Phi=O(1+Q_\ell),
\qquad
V_\Phi=O(1+Q_\ell).$$

代入引理 19 中 $T_o$ 的定义，得

$$T_o=O\left((1+Q_\ell)^2\epsilon_o^{-2}\right).$$

该算法在 $T_o$ 次上层迭代的每一轮做一次下层运行，并在选定 $R_o$ 之后再做一次全新的部署运行。因此

$$N_{\rm lower-env}\leq M_\ell(T_o+1),$$

从而

$$N_{\rm lower-env}
=O\left(Q_\ell+Q_\ell(1+Q_\ell)^2\epsilon_o^{-2}\right).$$

对 $a\geq0$，有 $\max\{1,\lceil a\rceil\}\leq1+a$。因此所述的**自适应批量大小**与引理 15 给出

$$\mathbb E[B_G(Z)]
\leq
1+\mathbb E\|\theta(Z)-\theta_0\|^2
\leq
1+\bar D^2.$$

每次上层迭代使用 $B_G(Z)$ 次全新的 $\theta$-梯度调用与一次全新的 $v$-梯度调用。所以每次上层迭代的调用期望次数至多为 $2+\bar D^2$，从而

$$N_{\rm upper}
\leq
(2+\bar D^2)T_o.$$

按设定的上层预言机代价界，每次这类调用至多使用 $2H$ 次环境转移。附录中的引理 12 通过"由两条长度至多 $H$ 的轨迹构成的策略生成 Bradley–Terry 样本"给出了一个具体实现。因此

$$
N_{\rm env}
\leq
N_{\rm lower-env}+2H N_{\rm upper}. \tag{157}
$$

最后，所述的取法给出

$$K=\Theta(\delta_\ell^{-2}),
\qquad
N=\Theta(\log(\delta_\ell^{-1})),
\qquad
Q_\ell=\widetilde{\mathcal{O}}(\delta_\ell^{-2}).$$

引理 15 给出 $\bar D^2\leq\eta_0^2KW_\omega^2=O(\delta_\ell^{-2})$。于是 $N_{\rm lower-env}$ 与 $2HN_{\rm upper}$ 都是 $\widetilde{\mathcal{O}}(\delta_\ell^{-6}\epsilon_o^{-2})$。把这两个界代入式 (157) 即证得式 (156)。

∎

**注记 3（不对下层算法求导）** 上述任何界都不需要对下层全部更新（包括投影乘子更新）求导，也不需要下层鞍点系统的 Hessian 逆。对下层训练长度的依赖只通过得分矩 $\bar I$ 与 $\bar J$ 出现，而它们随编码信号的期望个数线性增长。

## 参考文献

> 文献条目保留英文原文（作者、标题、出处），以便与 arXiv 版逐条对应。

- Shen, Han, Yang, Zhuoran, Chen, Tianyi. *Principled penalty-based methods for bilevel reinforcement learning and rlhf*. Journal of Machine Learning Research. pp. 1--49. 2025.
- Hong, Mingyi, Wai, Hoi-To, Wang, Zhaoran, Yang, Zhuoran. *A two-timescale stochastic algorithm framework for bilevel optimization: Complexity analysis and application to actor-critic*. SIAM Journal on Optimization. pp. 147--180. SIAM. 2023.
- Gaur, Mudit, Singh, Utsav, Bedi, Amrit Singh, Pasupathy, Raghu, Aggarwal, Vaneet. *On the Sample Complexity Bounds of Bilevel Reinforcement Learning*. Advances in Neural Information Processing Systems. 2025.
- Thoma, Vinzenz, P\'asztor, Barna, Krause, Andreas, Ramponi, Giorgia, Hu, Yifan. *Contextual bilevel reinforcement learning for incentive alignment*. Advances in Neural Information Processing Systems. pp. 127369--127435. 2024.
- Yang, Yan, Gao, Bin, Yuan, Ya-xiang. *Bilevel Reinforcement Learning via the Development of Hyper-gradient without Lower-Level Convexity*. In International Conference on Artificial Intelligence and Statistics, pp. 4780--4788. 2025.
- Souradip Chakraborty, Amrit Bedi, Alec Koppel, Huazheng Wang, Dinesh Manocha, Mengdi Wang, Furong Huang. *PARL: A Unified Framework for Policy Alignment in Reinforcement Learning from Human Feedback*. In The Twelfth International Conference on Learning Representations. 2024.
- Shen, Han, Chen, Tianyi. *On penalty-based bilevel gradient descent method*. In International conference on machine learning, pp. 30992--31015. 2023.
- Jeongyeol Kwon, Dohyun Kwon, Stephen Wright, Robert D Nowak. *On Penalty Methods for Nonconvex Bilevel Optimization and First-Order Stochastic Approximation*. In The Twelfth International Conference on Learning Representations. 2024.
- Chen, Tianyi, Sun, Yuejiao, Xiao, Quan, Yin, Wotao. *A single-timescale method for stochastic bilevel optimization*. In International Conference on Artificial Intelligence and Statistics, pp. 2466--2488. 2022.
- Chen, Tianyi, Sun, Yuejiao, Yin, Wotao. *Closing the gap: Tighter analysis of alternating stochastic gradient methods for bilevel problems*. Advances in Neural Information Processing Systems. pp. 25294--25307. 2021.
- Ghadimi, Saeed, Wang, Mengdi. *Approximation methods for bilevel programming*. arXiv preprint arXiv:1802.02246. 2018.
- Yang, Junjie, Ji, Kaiyi, Liang, Yingbin. *Provably faster algorithms for bilevel optimization*. Advances in Neural Information Processing Systems. pp. 13670--13682. 2021.
- Ji, Kaiyi, Yang, Junjie, Liang, Yingbin. *Bilevel optimization: Convergence analysis and enhanced design*. In International conference on machine learning, pp. 4882--4892. 2021.
- Khanduri, Prashant, Zeng, Siliang, Hong, Mingyi, Wai, Hoi-To, Wang, Zhaoran, Yang, Zhuoran. *A near-optimal algorithm for stochastic bilevel optimization via double-momentum*. Advances in neural information processing systems. pp. 30271--30283. 2021.
- Li, Junyi, Gu, Bin, Huang, Heng. *A fully single loop algorithm for bilevel optimization without hessian inverse*. In Proceedings of the AAAI Conference on Artificial Intelligence, volume 36, pp. 7426--7434. 2022.
- Sow, Daouda, Ji, Kaiyi, Liang, Yingbin. *On the convergence theory for hessian-free bilevel algorithms*. Advances in Neural Information Processing Systems. pp. 4136--4149. 2022.
- Kwon, Jeongyeol, Kwon, Dohyun, Wright, Stephen, Nowak, Robert D. *A fully first-order method for stochastic bilevel optimization*. In International Conference on Machine Learning, pp. 18083--18113. 2023.
- Liu, Bo, Ye, Mao, Wright, Stephen, Stone, Peter, Liu, Qiang. *Bome! bilevel optimization made easy: A simple first-order approach*. Advances in neural information processing systems. pp. 17248--17262. 2022.
- Liu, Risheng, Liu, Xuan, Yuan, Xiaoming, Zeng, Shangzhi, Zhang, Jin. *A value-function-based interior-point method for non-convex bi-level optimization*. In International conference on machine learning, pp. 6882--6892. 2021.
- Xu, Siyuan, Zhu, Minghui. *Efficient gradient approximation method for constrained bilevel optimization*. In Proceedings of the AAAI Conference on Artificial Intelligence, volume 37, pp. 12509--12517. 2023.
- Khanduri, Prashant, Tsaknakis, Ioannis, Zhang, Yihua, Liu, Jia, Liu, Sijia, Zhang, Jiawei, Hong, Mingyi. *Linearly constrained bilevel optimization: A smoothed implicit gradient approach*. In International Conference on Machine Learning, pp. 16291--16325. 2023.
- Kornowski, Guy, Padmanabhan, Swati, Wang, Kai, Zhang, Jimmy, Sra, Suvrit. *First-order methods for linearly constrained bilevel optimization*. Advances in Neural Information Processing Systems. pp. 141417--141460. 2024.
- Yao, Wei, Yu, Chengming, Zeng, Shangzhi, Zhang, Jin. *Constrained Bi-Level Optimization: Proximal Lagrangian Value Function Approach and Hessian-Free Algorithm*. In International Conference on Learning Representations. 2024.
- Xiao, Quan, Shen, Han, Yin, Wotao, Chen, Tianyi. *Alternating projected sgd for equality-constrained bilevel optimization*. In International Conference on Artificial Intelligence and Statistics, pp. 987--1023. 2023.
- Jiang, Liuyuan, Xiao, Quan, Tenorio, Victor M., Real-Rojas, Fernando, Marques, Antonio G., Chen, Tianyi. *A Primal-Dual-Assisted Penalty Approach to Bilevel Optimization with Coupled Constraints*. In Advances in Neural Information Processing Systems, volume 37. 2024.
- Yao, Wei, Yin, Haian, Zeng, Shangzhi, Zhang, Jin. *Overcoming Lower-Level Constraints in Bilevel Optimization: A Novel Approach with Regularized Gap Functions*. In International Conference on Learning Representations. 2025.
- Tsaknakis, Ioannis, Khanduri, Prashant, Hong, Mingyi. *An implicit gradient-type method for linearly constrained bilevel problems*. In ICASSP 2022-2022 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pp. 5438--5442. 2022.
- Liu, Risheng, Liu, Xuan, Zeng, Shangzhi, Zhang, Jin, Zhang, Yixuan. *Value-function-based sequential minimization for bi-level optimization*. IEEE Transactions on Pattern Analysis and Machine Intelligence. pp. 15930--15948. IEEE. 2023.
- Liu, Risheng, Liu, Zhu, Yao, Wei, Zeng, Shangzhi, Zhang, Jin. *Moreau Envelope for Nonconvex Bi-Level Optimization: A Single-Loop and Hessian-Free Solution Strategy*. In International Conference on Machine Learning, pp. 31566--31596. 2024.
- Gao, Lucy L, Ye, Jane J, Yin, Haian, Zeng, Shangzhi, Zhang, Jin. *Moreau envelope based difference-of-weakly-convex reformulation and algorithm for bilevel programs*. arXiv preprint arXiv:2306.16761. 2023.
- Chen, Lesi, Xu, Jing, Zhang, Jingzhao. *On finding small hyper-gradients in bilevel optimization: Hardness results and improved analysis*. In The Thirty Seventh Annual Conference on Learning Theory, pp. 947--980. 2024.
- Feinberg, Eugene A., Ja\'skiewicz, Anna, Nowak, Andrzej S.. *Constrained discounted Markov decision processes with Borel state spaces*. Automatica. pp. 108582. 2020.
- Kara, Ali Devran, Saldi, Naci, Y\"uksel, Serdar. *Q-Learning for MDPs with General Spaces: Convergence and Near Optimality via Quantization under Weak Continuity*. Journal of Machine Learning Research. pp. 1--34. 2023.
- Kara, Ali D., Y\"uksel, Serdar. *Approximations and Learning for Continuous State and Action MDPs under Average Cost Criteria*. Journal of Machine Learning Research. pp. 1--50. 2026.
- Fatkhullin, Ilyas, Barakat, Anas, Kireeva, Anastasia, He, Niao. *Stochastic Policy Gradient Methods: Improved Sample Complexity for Fisher-non-degenerate Policies*. In Proceedings of the 40th International Conference on Machine Learning, volume 202, pp. 9827--9869. 2023.
- Bedi, Amrit Singh, Chakraborty, Souradip, Parayil, Anjaly, Sadler, Brian M., Tokekar, Pratap, Koppel, Alec. *On the Hidden Biases of Policy Mirror Ascent in Continuous Action Spaces*. In Proceedings of the 39th International Conference on Machine Learning, volume 162, pp. 1716--1731. 2022.
- Zhang, Shenao, Liu, Boyi, Wang, Zhaoran, Zhao, Tuo. *Model-Based Reparameterization Policy Gradient Methods: Theory and Practical Algorithms*. In Advances in Neural Information Processing Systems, volume 36, pp. 68391--68419. 2023.
- Papini, Matteo, Pirotta, Matteo, Restelli, Marcello. *Smoothing Policies and Safe Policy Gradients*. Machine Learning. pp. 4081--4137. 2022.
- Mondal, Washim Uddin, Aggarwal, Vaneet. *Sample-Efficient Constrained Reinforcement Learning with General Parameterization*. In Advances in Neural Information Processing Systems, volume 37. 2024.
- Ding, Yuhao, Zhang, Junzi, Lavaei, Javad. *On the Global Optimum Convergence of Momentum-Based Policy Gradient*. In Proceedings of the 25th International Conference on Artificial Intelligence and Statistics, volume 151, pp. 1910--1934. 2022.
- Liu, Yanli, Zhang, Kaiqing, Başar, Tamer, Yin, Wotao. *An Improved Analysis of (Variance-Reduced) Policy Gradient and Natural Policy Gradient Methods*. In Advances in Neural Information Processing Systems, volume 33. 2020.
- Bai, Qinbo, Bedi, Amrit Singh, Aggarwal, Vaneet. *Achieving Zero Constraint Violation for Constrained Reinforcement Learning via Conservative Natural Policy Gradient Primal-Dual Algorithm*. In Proceedings of the AAAI Conference on Artificial Intelligence, volume 37, pp. 6737--6744. 2023.
- Mondal, Washim Uddin, Aggarwal, Vaneet. *Last-Iterate Convergence of General Parameterized Policies in Constrained MDPs*. Transactions on Machine Learning Research. 2026.
- Agarwal, Alekh, Kakade, Sham M., Lee, Jason D., Mahajan, Gaurav. *Optimality and Approximation with Policy Gradient Methods in Markov Decision Processes*. In Proceedings of the Thirty-Third Conference on Learning Theory, volume 125, pp. 64--66. 2020.
- Hu, Yifan, Wang, Jie, Xie, Yao, Krause, Andreas, Kuhn, Daniel. *Contextual Stochastic Bilevel Optimization*. Advances in Neural Information Processing Systems. 2023.
- Gong, Xiaochuan, Hao, Jie, Liu, Mingrui. *An Accelerated Algorithm for Stochastic Bilevel Optimization under Unbounded Smoothness*. Advances in Neural Information Processing Systems. 2024.
- Schulman, John, Heess, Nicolas, Weber, Theophane, Abbeel, Pieter. *Gradient Estimation Using Stochastic Computation Graphs*. In Advances in Neural Information Processing Systems, volume 28. 2015.
- Dai, Juntao, Pan, Xuehai, Sun, Ruiyang, Ji, Jiaming, Xu, Xinbo, Liu, Mickel, Wang, Yizhou, Yang, Yaodong. *Safe RLHF: Safe Reinforcement Learning from Human Feedback*. In International Conference on Learning Representations. 2024.
- Scobee, Dexter R. R., Sastry, S. Shankar. *Maximum Likelihood Constraint Inference for Inverse Reinforcement Learning*. In International Conference on Learning Representations. 2020.
- Malik, Shehryar, Anwar, Usman, Aghasi, Alireza, Ahmed, Ali. *Inverse Constrained Reinforcement Learning*. In International Conference on Machine Learning, volume 139. 2021.
