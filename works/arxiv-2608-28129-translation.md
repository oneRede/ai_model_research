---
sourceTitle: "Performance Optimization of Short Reach Optical Interconnects based on Direct Detection"
sourceUrl: "https://arxiv.org/abs/2608.28129"
sourcePublicationDate: "2026-08-28"
translationDate: "2026-09-01"
translators: ["Claude Opus 5"]
language: "zh-CN"
status: "ready-for-review"
sourceFigureCount: 10
pipelineRunId: "20260901-100935"
pipelineSource: "translate/20260901-100935/works-ready/arxiv-2608-28129-translation.md"
---
# 基于直接检测的短距离光互连性能优化

Luca Potì    Stella Civelli    Marco Secondini    Li Zhang    Dario Cellini    Asfand Nizamani    Ramin Solaimani    Lorenzo De Marinis    Mareli Rodigheri    Pantea Nadimi Goki    Muhammad A. Naz    Giampiero Contestabile Enrico Forestieri    Fabio Cavaliere

## 摘要

短距离光互连（Short-reach optical interconnects）正在向每通道超过 400 Gb/s 的数据速率演进，由 AI 赋能的数据中心网络对带宽和能效的需求驱动。在这些运行速度下，信道损伤、器件非线性和硬件约束限制了传统收发器设计和数字信号处理（Digital Signal Processing, DSP）的有效性。本文提出了一个用于直接检测光互连优化的统一框架，涵盖数字代理建模（Digital Surrogate modeling）、接收端 DSP 优化以及端到端（End-to-end, E2E）收发器学习。所提出的表述为基于模型和基于机器学习的方法提供了统一视角，包括线性和非线性均衡、查找表（Lookup tables）、决策树（Decision trees）、神经网络接收器以及端到端优化。文中讨论了它们的性能以及计算复杂度和硬件实现方面，突出了相关的权衡。我们通过仿真和实验验证表明，对于 40 Gb/s 10 km 链路，决策树可以比传统线性均衡性能提高 0.5–1 dB，且硬件需求可忽略不计。此外，我们展示了基于 Transformer 的端到端技术可以提供高达 6 dB 的增益，突显了联合收发器优化对改善下一代短距离光链路性能的潜力。

<sup>†</sup>

## I 引言

AI 驱动的数据中心和通信系统的带宽需求呈指数级增长，推动了高速互连的快速演进。行业标准化组织，特别是 IEEE 802.3 和光互联论坛（Optical Internetworking Forum, OIF），已逐步将电气和光学互连技术推向每通道 400 Gb/s 及更高速率。这一演进与大规模 AI 基础设施的需求紧密相关，纵向扩展（scale-up）和横向扩展（scale-out）网络都需要前所未有的带宽密度、能效和信号完整性 [^1]。

在 IEEE 802.3 内部，持续的努力集中在定义下一代以太网物理层。新物理层需要支持每通道 400 Gb/s 信号传输，以维持日益密集的加速器互连并支持超过 1.6 Tb/s 的媒体访问控制（Media Access Control, MAC）速率。与此同时，OIF 正在推进电气接口标准（例如 CEI-224G 和 CEI-448G），并研究更高容量的解决方案，包括 6.4 Tb/s 和 12.8 Tb/s 协同封装光学（Co-Packaged Optics, CPO）模块。这些发展突显了电气和光学接口标准化之间的强烈融合趋势，反映了计算和光学之间更紧密集成的更广泛趋势，包括线性可插拔光学（Linear Pluggable Optics, LPO）、近封装光学（Near-Packaged Optics, NPO）和协同封装光学等新兴范式 [^1]。

然而，随着互连速度接近并超过每通道 400 Gb/s，基于线性均衡和传统数字信号处理的信号处理技术面临根本性限制。信道损耗、串扰和带宽约束的影响增加，需要激进的均衡策略，而这反过来会放大噪声并显著增加功耗。此外，标准建模方法如信道工作裕度（Channel Operating Margin, COM）最初为线性铜链路开发，依赖于线性和时不变性假设，但在光学组件和高级调制格式引入非线性的情况下变得越来越不准确。在线性可插拔光学和协同封装光学等新兴互连架构中，这些挑战进一步加剧。在这些架构中，DSP 功能被部分或完全重新分配或最小化以提高能效。主机串行器/解串器（Serializer/Deserializer, SerDes）中实现的均衡器不仅必须补偿电气损伤（如印刷电路板 PCB 损耗和串扰），还必须补偿光学损伤（如发送器和接收器的有限带宽和非线性行为）。这在整个链路上创建了一个复杂、高度耦合的优化问题，传统的逐块设计方法难以胜任。

除了传统的逐块收发器设计之外，已经提出了几种优化策略来改善短距离光链路的性能。根据可用的系统知识和目标子系统，优化可能涉及单个光电器件的工作条件、发送端（TX）侧数字预失真、接收端（RX）侧均衡和检测，或者发送端和接收端处理的联合优化。这些方法范围从基于分析模型的技术（如最小均方误差均衡、Volterra 滤波和最大似然检测）到基于神经网络（Neural Networks, NN）和可微分优化的数据驱动方法，每种方法在性能、复杂度和实现成本之间提供不同的权衡 [^2] [^3] [^4] [^5] [^6]。本文不是专注于单一优化策略，而是提出了一个统一框架，涵盖短距离光互连的数字代理建模、接收端优化和端到端收发器优化。在这个框架内，使用统一的表述描述了传统的基于模型的算法和最近的机器学习方法，从而能够系统地比较它们的性能、计算复杂度和硬件实现需求。除了提供统一的方法论视角外，本文还从面向实现的角度对多种优化解决方案进行了全面评估，明确分析了它们的计算和硬件复杂度，并通过实验验证支持比较。

![Refer to caption](https://arxiv.org/html/2608.28129v1/figs/systemO.png)

图 1：系统概览。离散时间序列用空括号表示，例如 x ⁡ \[ ⋅ \] ，相应的速率以灰色显示在下方。

本文其余部分的组织如下。第 II 节介绍所考虑的光通信系统并建立贯穿全文采用的符号。第 III 节提出了一个基于数字代理建模、接收端优化和端到端学习的收发器优化统一框架。第 IV 节讨论了光链路主要模拟组件的可微分数字代理模型。第 V 节描述了代表性的收发器优化技术，包括接收端和端到端方法，并讨论了所考虑算法的计算复杂度和硬件实现方面。第 VI 节给出了仿真和实验结果。最后，第 VII 节总结全文。

## II 系统概述

我们考虑图 1 所示的通用光通信系统。发送端（TX）包括一个 DSP（TX-DSP）单元，后接数模转换器（Digital-to-Analog Converter, DAC）、电驱动器、激光源和光学马赫-曾德尔调制器（Mach-Zehnder Modulator, MZM）。马赫-曾德尔调制器调制光场，使得发送的光波形通常同时具有幅度和相位特性。尽管接收端采用直接检测，短距离系统因此通常被称为强度调制/直接检测（Intensity Modulation/Direct Detection, IM/DD）系统，但发送的光场仍可能携带有用的相位信息，可以通过适当的接收端处理间接恢复。因此，在本文中我们采用更通用的术语幅度调制/直接检测（Amplitude Modulation/Direct Detection, AM/DD）来强调发送的光场不限于传统的强度调制。第 V-A 节讨论的双极性脉冲幅度调制（Bipolar PAM, BPAM-4）提供了这一原理的代表性示例。

光信号通过光纤链路传播，经过光学带通滤波器（Optical Band-Pass Filter, OBPF）滤除带外噪声，并由接收端的光电探测器（Photodetector）检测。产生的电信号由模数转换器（Analog-to-Digital Converter, ADC）数字化，并由接收端 DSP（RX-DSP）处理，后者估计发送的信息比特。

我们区分数字和模拟子系统。数字模块，即 TX-DSP 和 RX-DSP，实现可编程算法，可以几乎任意地修改和优化。相比之下，模拟模块——包括 DAC、ADC、电气和光学器件以及传播信道——具有固定的物理传输函数，这些函数可能只是部分已知，并且通常对整个系统施加非理想性和实现约束。DAC 和 ADC 构成数字和模拟域之间的接口。

收发器设计的主要目标是确定在给定模拟子系统上最大化通信性能的 TX-DSP 和 RX-DSP 函数。从这个角度来看，调制格式、脉冲整形、均衡和检测策略不是预定义的，而是成为可以联合优化的设计变量。

信息比特序列 $b[\cdot]$ 以每符号周期 $T$ 内 $m$ 比特的速率发送，对应的比特率为 $R_{b}=m/T$，因此 $b[n]$ 是在时间 $t=nT/m$ 发送的比特。为方便起见，在第 $k$ 个符号间隔期间发送的比特收集到二进制向量中

$$
\mathbf{b}[k]=\left(b[mk],\ldots,b[mk+m-1]\right)^{T}\in\{0,1\}^{m}
$$

TX-DSP 将输入比特序列映射到离散时间波形 $x[\cdot]$，由每符号 $s$ 个样本表示，因此 $x[n]$ 表示在时间 $t=nT/s$ 生成的样本。向量

$$
\mathbf{x}[k]=\left(x[sk],\ldots,x[sk+s-1]\right)^{T}\in\mathbb{R}^{s}
$$

收集在第 $k$ 个符号间隔期间生成的 $s$ 个样本。

DAC 将数字序列转换为连续时间电波形 $x(t)$。在理想 DAC 模型下，假设无限分辨率和使用 sinc 函数（矩形频率响应）的理想插值。然而，实际的 DAC 受到有限幅度分辨率、非理想插值滤波和其他硬件损伤的影响。这些损伤将在后续章节中考虑。

在通过模拟电-光-电子系统传播后，接收到的连续时间波形 $y(t)$ 由 ADC 以采样率 $s^{\prime}/T$ 采样，获得样本序列 $y[\cdot]$，其中 $y[n]=y(nT/s^{\prime})$。与发送端表示类似，在第 $k$ 个符号间隔期间接收的样本收集在向量中

$$
\mathbf{y}[k]=\left(y[s^{\prime}k],\ldots,y[s^{\prime}k+s^{\prime}-1]\right)^{T}\in\mathbb{R}^{s^{\prime}}
$$

与 DAC 类似，理想 ADC 被建模为具有矩形频率响应的理想抗混叠滤波器，后接均匀采样和无限精度量化。实际上，ADC 受到有限量化分辨率、非理想模拟前端滤波和其他硬件损伤的影响。

最后，RX-DSP 处理接收样本序列以提供发送比特序列 $\hat{b}[\cdot]$ 的估计。在第 $k$ 个符号间隔期间估计的比特收集在向量中

$$
\hat{\mathbf{b}}[k]=\left(\hat{b}[mk],\ldots,\hat{b}[mk+m-1]\right)^{T}\in\{0,1\}^{m}
$$

## III 建模与优化

根据通信信道的复杂性和对底层物理系统的可用知识，可以采用几种收发器设计方法。

传统方法包括先验选择调制格式、脉冲整形滤波器、采样策略和检测算法。然后根据选定的调制格式和系统约束设计相应的 TX-DSP 和 RX-DSP。这种方法对于相对简单的信道特别有效，例如带宽受限的加性白高斯噪声（Additive White Gaussian Noise, AWGN）信道，对于这类信道，近最优的调制和检测技术已经得到充分建立。示例包括传统的脉冲幅度调制（Pulse Amplitude Modulation, PAM）格式，以及最近提出的双极性脉冲幅度调制（BPAM），后者利用了这样的观察：即使在直接检测系统中，将信息编码到双极性电波形上也可能是可行的，并且在适当条件下是有利的。

然而，在许多实际场景中，整个电-光-电链路（如图 1 所示）由于器件缺陷、非线性、记忆效应以及部分未知或时变特性而显著偏离理想 AWGN 模型。因此，第一种策略是保留选定的调制格式，同时优化 RX-DSP 以提高检测比特的可靠性。在这种情况下，接收端由通用的参数化处理结构描述，其参数通过在代表性训练数据上最小化适当的损失函数来学习。根据应用，采用的模型可能从按照最小均方误差准则训练的传统自适应前馈均衡器（Feed-Forward Equalizer, FFE），到更强大的非线性结构如 Volterra 均衡器、记忆多项式或深度神经网络。或者，当实现成本是主要关注点时，可以采用低复杂度的参数化模型，包括查找表（LUT）和决策树。

最通用的方法是针对目标通信信道联合优化 TX-DSP 和 RX-DSP。基本原理是，对于足够复杂的信道，最优发送波形可能与最初为 AWGN 信道开发的传统调制格式有很大不同。上面讨论的双极性脉冲幅度调制示例提供了这一原理的简单说明，表明有些令人惊讶的是，即使在存在平方运算的情况下，将信息编码在信号符号中也可以提供显著的性能增益。这种设计范式，通常称为端到端优化，由于机器学习和可微分优化的进步，最近引起了相当大的关注。尽管比仅接收端优化更具挑战性，但它通过将发送端和接收端作为单个通信系统联合优化，提供了更大的设计灵活性。本节的其余部分专注于这个通用框架，而传统的收发器设计和仅接收端优化将被视为相同方法论的特殊约束实例。

所提出的框架由图 2 所示的三步过程组成：（a）数字代理建模（Digital Surrogate modeling），（b）端到端 DSP 优化，以及（c）DSP 简化。第一步从输入-输出数据中识别模拟子系统的可微分模型。然后在第二步中使用得到的数字代理（Digital Surrogate, DS）通过基于梯度的端到端学习联合优化 TX-DSP 和 RX-DSP 算法。最后一步旨在通过利用学习映射的结构来降低优化 DSP 的实现复杂度，用功能相似但更适合硬件的实现替换复杂的神经网络模型，例如当输入空间足够小时使用查找表，或当学习映射可以通过分段决策边界准确表示时使用决策树。前两步在后续两个子节中详细描述，而简化技术在随后介绍相应实际 DSP 实现的章节中讨论。

图 2：端到端建模和优化的三步过程：（a）数字代理建模；（b）端到端收发器优化；以及（c）DSP 简化。

### III-A 数字代理建模

数字代理的目标是再现完整模拟子系统的输入-输出行为，包括 DAC、电气和光学器件、传输信道、光电探测器和 ADC。数字代理从一个或多个发送和接收波形中训练，这些波形从物理系统实验获取或通过高保真数值仿真生成，如图 2(a) 所示。

假设模拟子系统具有有限记忆，跨越 $L_{x}^{-}$ 个前驱和 $L_{x}^{+}$ 个后续采样间隔，我们引入长度为 $L_{x}=L_{x}^{-}+L_{x}^{+}+1$ 个样本的滑动上下文窗口，每步移动 $s$ 个样本（即一个符号间隔）。包含在第 $k$ 个窗口中的输入样本收集在向量中 <sup>1</sup>

$$
\mathbf{X}[k]=\left(x[sk-L_{x}^{-}],\ldots,x[sk+L_{x}^{+}]\right)^{T}\in\mathbb{R}^{L_{x}}
$$

与第 $k$ 个发送符号相关联。数字代理根据以下方式对模拟子系统建模

$$
\mathbf{y}[k]=f_{\mathrm{DS}}(\mathbf{X}[k];\boldsymbol{\theta}_{\mathrm{DS}})
$$

其中向量 $\boldsymbol{\theta}_{\mathrm{DS}}$ 收集模型的所有可训练参数。相应的输入-输出映射如图 3(a) 所示。

图 3：在所提框架中使用的可微分映射的输入-输出表示：（a）数字代理（DS），（b）TX-DSP，以及（c）RX-DSP。向量 $\boldsymbol{\theta}_{\mathrm{DS}}$、$\boldsymbol{\theta}_{\mathrm{TX}}$、$\boldsymbol{\theta}_{\mathrm{RX}}$ 表示相应的可训练参数。

函数 $f_{\mathrm{DS}}$ 必须对其参数和输入都是可微分的，以便在代理训练和后续端到端优化期间都能进行基于梯度的优化。实际上，可微分的深度神经网络模型提供了一种能够逼近具有记忆的非线性系统的灵活解决方案。由于数字代理仅在离线设计阶段使用，其计算复杂度通常是次要的，而建模准确性至关重要。然而，过于复杂的模型可能需要大量训练数据集，并导致收敛缓慢或过拟合。物理启发的神经网络（Physics-inspired NN）提供了一种有前途的替代方案，其中网络架构明确反映底层物理系统。不是依赖通用可训练层，而是设计单个网络模块来再现特定模拟组件的功能。例如，线性时不变滤波器可以实现为线性层，其可训练系数表示滤波器脉冲响应，而光电探测器可以建模为二次激活后跟线性滤波阶段。这样，只从数据中学习未知的物理参数，导致更可解释的模型，并且通常提高训练效率和泛化能力。更多示例将在后续章节中讨论。

代理参数 $\boldsymbol{\theta}_{\mathrm{DS}}$ 通过使用适当的损失函数（如预测和测量输出波形之间的均方误差）的监督学习来估计，并使用标准的基于梯度的算法进行优化。

模拟子系统可以通过描述单个组件的单独代理或通过单个端到端模型来建模。然而，在实践中，为每个组件获取单独的输入-输出训练数据集通常是不切实际的，甚至是不可能的。一个方便的折衷方案是采用模块化的物理启发架构，其中每个组件模型单独设计并在仿真中验证，而完整的数字代理最终使用实验波形数据进行端到端训练。

当包含量化等不可微分操作时，可以在训练期间采用适当的可微分近似；这些将在后续章节中讨论。

### III-B 端到端（E2E）优化

一旦数字代理训练完成，其参数 $\boldsymbol{\theta}_{\mathrm{DS}}$ 被冻结，并将数字代理纳入端到端通信链，如图 2(b) 所示。然后在类似自编码器（Autoencoder）的框架中联合训练 TX-DSP 和 RX-DSP 模块，目标是在通过由冻结数字代理建模的通信系统传播后，在接收端输出端恢复应用于发送端输入的相同信息比特。

为了限制计算复杂度，假设 TX-DSP 具有跨越 $L_{b}^{-}$ 个前驱和 $L_{b}^{+}$ 个后续比特的有限记忆。令

$$
\mathbf{B}[k]=\left(b[mk-L_{b}^{-}],\ldots,b[mk+L_{b}^{+}]\right)^{T}\in\{0,1\}^{L_{b}}
$$

表示在第 $k$ 个符号间隔期间包含在长度为 $L_{b}=L_{b}^{-}+L_{b}^{+}+1$ 的上下文窗口中的比特。TX-DSP 生成的数字波形的相应 $s$ 个样本由下式给出

$$
\mathbf{x}[k]=f_{\mathrm{TX}}(\mathbf{B}[k];\boldsymbol{\theta}_{\mathrm{TX}})
$$

其中 $\boldsymbol{\theta}_{\mathrm{TX}}$ 收集可训练的发送端参数。因此，映射通过每次前进 $m$ 比特（即一个符号间隔）的 $L_{b}$ 比特滑动上下文窗口应用，如图 3(b) 所示。

类似地，RX-DSP 在跨越 $L_{y}^{-}$ 个前驱和 $L_{y}^{+}$ 个后续样本的有限上下文窗口上操作。定义

$$
\mathbf{Y}[k]=\left(\mathbf{y}[s^{\prime}k-L_{y}^{-}],\ldots,\mathbf{y}[s^{\prime}k+L_{y}^{+}]\right)^{T}\in\mathbb{R}^{L_{y}}
$$

其中 $L_{y}=L_{y}^{-}+L_{y}^{+}+1$，接收端估计发送比特的后验概率

$$
\mathbf{z}[k]=\left(z[mk],\ldots z[mk+m-1]\right)^{T}\in[0,1]^{m}
$$

其中

$$
z[mk+i]=P(b[mk+i]=1|\mathbf{Y}[k]),\quad i=0,\ldots m-1
$$

通过映射

$$
\mathbf{z}[k]=f_{\mathrm{RX}}(\mathbf{Y}[k];\boldsymbol{\theta}_{\mathrm{RX}})
$$

其中 $\boldsymbol{\theta}_{\mathrm{RX}}$ 收集接收端参数。软输出特别适合训练和后续的软输入前向纠错（Forward Error Correction, FEC）解码。硬判决可以通过根据以下方式对后验概率进行阈值处理来容易地获得

$$
\hat{b}[n]=\begin{cases}1,&z[n]\geq 1/2\\
0,&z[n]<1/2\end{cases}
$$

相应的输入-输出映射如图 3(c) 所示。

发送端和接收端参数 $\boldsymbol{\theta}_{\mathrm{TX}}$ 和 $\boldsymbol{\theta}_{\mathrm{RX}}$ 使用基于自编码器的自监督学习框架联合优化。采用发送比特与其估计后验概率之间的二元交叉熵（Binary cross-entropy）作为损失函数 $\mathcal{L}$。使用标准的基于梯度的算法求解相应的优化问题，需要通过整个通信链的反向传播（Backpropagation）计算 $\mathcal{L}$ 相对于所有可训练参数的梯度。图 4 说明了生成的梯度反向传播过程。符号 $\partial y[\cdot]/\partial x[\cdot]$ 表示从整个序列 $x[\cdot]$ 到整个序列 $y[\cdot]$ 的映射的导数（雅可比矩阵）。由于每个处理块在有限上下文窗口上操作，相应的雅可比矩阵是带状的，确保梯度评估的计算复杂度保持有界。

图 4：端到端优化的梯度反向传播。

函数 $f_{\mathrm{RX}}$ 必须对其输入和参数都是可微分的，而 $f_{\mathrm{DS}}$ 必须对其输入是可微分的（在数字代理训练期间，也对其参数是可微分的）。最后，$f_{\mathrm{TX}}$ 必须仅对其可训练参数是可微分的。各种处理块的适当可微分实现将在后续章节中描述。仅接收端优化问题要简单得多，因为梯度不需要通过模拟子系统反向传播，将在第 V-B 节中具体讨论。上述框架是通用的，假设模拟子系统的可微分表示可以通过训练 $(f_{\mathrm{DS}})$ 从输入-输出数据中识别。然而，在本文的其余部分，我们考虑这样的训练代理尚不可用的特定情况，而是采用基于物理的可微分组件模型，其参数直接从分析描述或独立组件表征中确定。

## IV 模拟子系统的可微分模型

这里可微分模型（Differentiable Models, DM）是从单个模拟组件的基于物理的描述中导出的。生成的模型保持与 $(f_{\mathrm{DS}})$ 相同的输入-输出结构和可微分性要求，但其参数从分析模型或独立组件表征中获得，而不是从端到端波形数据联合训练。因此，模拟子系统表示为每个组件的可微分模型的级联，每个模型都镜像相应的物理模块。

遵循那里引入的物理启发方法，模拟子系统被分解为每个组件的可微分模型链，每个模型镜像一个物理模块，因此只学习该模块的未知参数。

在下文中，每个组件被描述为从其输入样本序列 $u[n]$ 到其输出样本序列 $v[n]$ 的映射，一个组件的输出是下一个组件的输入，因此在第一个组件的输入处 $u[n]=x[n]$，在最后一个组件的输出处 $v[n]=y[n]$。

### IV-A 数模转换器（DAC）

DAC 被建模为两步过程。首先，输入样本 $x[\cdot]$ 被映射到具有 $N_{\mathrm{DAC}}$ 比特的量化样本，然后使用理想模拟滤波器将这些样本转换为连续时间电波形 $x(t)$。

我们对 DAC 和 ADC 都采用中踏（mid-tread）特性 [^7]。由于是分段常数，量化器在几乎所有地方都具有零导数，并且在其转换点处具有未定义的导数。如果直接插入模型，它会使梯度为零，并在反向传播期间切断发送端与计算图的连接。因此，在训练期间将其替换为直通估计器（Straight-through estimator）[^8] [^9]。在前向传递中应用真实量化器。因此模型在实际的有限分辨率信号上操作，并保留了转换器分辨率的影响。在反向传递中，其导数被视为恒等函数的导数。梯度然后不变地通过量化器并到达前面的阶段。恒等函数是此估计器的标准选择，是使有限分辨率操作可训练的原因。转换器还通过模拟输出滤波器引入记忆，以及转换的轻微非线性。在这些影响显著的地方，它们可以用记忆多项式表示 [^10]。

其他转换器损伤，包括时序抖动、积分和微分非线性以及热噪声，相对于接收端光放大器引入的放大自发辐射（Amplified Spontaneous Emission, ASE）被忽略。

### IV-B 电光调制器

电光调制器被建模为在零点偏置的单驱动马赫-曾德尔调制器。用 $V[n]$ 表示驱动电压，用 $V_{\pi}$ 表示半波电压，归一化驱动为 $u[n]=V[n]/V_{\pi}$，从驱动样本到归一化光场样本的映射为 [^11]

$$
v[n]=\left[\sin\left(\frac{\pi}{2}u[n]\right)-j\,\frac{1}{\sqrt{\varepsilon_{r}}}\cos\left(\frac{\pi}{2}u[n]\right)\right]e^{j\frac{\pi}{2}u[n]}
$$

其中 $\varepsilon_{r}$ 是静态消光比（Extinction Ratio, ER）。公共相位因子 $e^{j\pi u[n]/2}$ 是单驱动配置的驱动相关啁啾。除了该因子外，特性在驱动上是奇函数，直到正交项，因此相反符号的驱动产生相反符号的场，并且通过调制器保留发送信号的对称结构。该映射在 $u[n]$ 中是解析的，$V_{\pi}$ 和 $\varepsilon_{r}$ 是固定器件属性。

### IV-C 光学噪声

来自光纤后光放大阶段的放大自发辐射被建模为信号上的加性白高斯噪声（AWGN），因此该阶段的输出为

$$
v[n]=u[n]+w[n],\qquad w[n]\sim\mathcal{N}\!\left(0,\sigma^{2}\right)
$$

其中样本 $w[n]$ 是独立的、零均值的高斯变量，在建模带宽上具有平坦频谱。方差 $\sigma^{2}$ 设置为使得在参考光带宽上测量的信噪比（如在光谱分析仪上）与目标光信噪比（Optical Signal-to-Noise Ratio, OSNR）匹配。在可微分模型中，噪声项是一个不携带可训练参数的随机节点。由于 $w[n]$ 独立于信号绘制，$v[n]$ 相对于 $u[n]$ 的导数为单位，因此梯度不变地穿过节点，并且与量化不同，在反向传递中不需要代理。在每次前向传递中绘制新实现，因此优化暴露于噪声统计而不是单个实现，而方差作为由目标光信噪比设置的固定超参数进入。

### IV-D 光学滤波器

光学滤波由放置在光电探测器之前的光学带通滤波器执行。该器件是基于硅上液晶（Liquid Crystal on Silicon, LCoS）的波长选择开关，并被建模为作用于复数场的带通滤波器。其传递函数是具有高斯边缘的平顶通带，如 [^12] 式 (5) 所报告。该表达式是宽度为 $B$ 的矩形通带与 3-dB 带宽为 $B_{\mathrm{otf}}$ 的高斯的卷积，因此单个函数同时再现了器件的平顶和有限边缘斜率。

### IV-E 光电探测器

光电探测器被建模为二次激活后跟线性滤波阶段。平方律激活

$$
v[n]=\bigl|u[n]\bigr|^{2}
$$

将复数场转换为光电流 $v[n]$，并且是链路的基本非线性。该映射是解析的、可微分的，不引入学习参数。散粒噪声和热噪声被忽略。

### IV-F 模数转换器（ADC）

ADC 以速率 $s^{\prime}/T$ 对 $u[n]$ 采样，并将每个样本量化为 $N_{\mathrm{ADC}}$ 比特，产生式 (3) 的接收向量 $\mathbf{y}[k]$。采样是可微分的抽取。量化遵循 DAC 采用的相同中踏特性，现在分辨率为 $N_{\mathrm{ADC}}$，同样由直通估计器处理。

### IV-G 检测后电滤波器

检测后电滤波器被建模为带宽为 $B_{p}$ 的低通高斯滤波器。它拒绝带外噪声和平方律检测生成的部分高频产物。在被测系统中，它是在量化后数字实现的，因此不会对呈现给量化器的信号进行整形。相反，它充当抗混叠滤波器，用于抽取到 RX-DSP 操作的每符号 $s^{\prime}$ 个样本。

## V 收发器优化

第 III 节提出的通用优化框架涵盖了仅接收端优化和发送端-接收端联合优化，前者与双极性脉冲幅度调制信号结合使用，后者利用通信信道的可微分模型。以下子节描述：发送端的双极性脉冲幅度调制方法（子节 A）、双极性脉冲幅度调制的接收端优化策略（子节 B）、端到端优化技术（子节 C）以及算法复杂度评估（子节 D）。
\displaystyle z[2k]
$$

$$
\displaystyle=y[2k]
$$

$$
\displaystyle z[2k+1]
$$

$$
\displaystyle=y[2k+1]-c(y[2k]+y[2k+2])
$$

其中系数 $c$ 取决于整体冲激响应（脉冲整形 + 匹配滤波器）。然后通过对 $z[2k]$ 应用阈值检测器来恢复幅度比特 $b[2k]$，而差分编码的符号比特 $b[2k+1]$ 则通过对 $z[2k+1]$ 进行阈值判决获得。

### V-B 接收端 DSP

表 I：RX-DSP 实现的计算复杂度和存储需求（其中 $L_{y1}=L_{y2}=L_{y}$）

| 方法 | 每比特操作数 | 每比特存储 |
| --- | --- | --- |
| 线性均衡器 | $L_{y}$ 次乘法和 $L_{y}-1$ 次加法 | $(2L_{y}-1)p$ |
| LUT | 1 次比较 | $2^{N_{\text{ADC}}L_{y}}$ |
| 决策树 | $T_{\text{AD}}/2$ 次比较 | $pT_{\text{NN}}/2$ |
|  | $\sum_{v=1}^{V}H_{v}H_{v-1}$ 次乘法 |  |
| 神经网络 | $\sum_{v=1}^{V}H_{v}H_{v-1}$ 次加法 | $p(1+\sum_{v=1}^{V}H_{v}(1+H_{v-1}))$ |
|  | $1+\sum_{v=1}^{V}H_{v}$ 次比较 |  |

接收端 DSP 传统上依赖于线性前馈均衡器和判决反馈均衡器（decision-feedback equalizers），其系数根据最小均方误差准则进行自适应 [^5]。尽管这些技术对于近似线性的信道非常有效，但在短距离 IM/DD 系统中变得次优，在这些系统中，带宽限制、非线性光电组件、平方律光电检测和非高斯噪声共同引入了难以仅使用线性处理补偿的损伤 [^13] [^4]。为解决这些限制，基于模型的非线性接收器已被广泛研究。Volterra 均衡器通过引入具有记忆的非线性核来扩展线性滤波，而最大似然序列估计（maximum-likelihood sequence estimation）明确利用信道统计来接近最优检测性能 [^13] [^4] [^14]。尽管这些技术通常改善检测精度，但它们的计算复杂度随信道记忆和非线性阶数快速增长，促使了众多降低复杂度的实现 [^15] [^16] [^17]。最近，数据驱动方法作为一种有吸引力的替代方案出现。神经网络接收器直接从训练数据学习非线性判决函数，而无需明确的信道模型，通常实现与基于模型的非线性均衡器相当或更好的性能，同时提供更大的架构灵活性 [^18] [^19] [^20] [^21] [^22]。与此同时，基于存储的检测器，包括查找表（LUT）和决策树分类器，已被研究用于以存储使用换取计算复杂度，并实现非线性检测规则的高效硬件实现 [^23] [^24] [^25] [^26]。

以下小节在第 III 节引入的统一优化框架内描述四种代表性的接收器检测策略：线性均衡器、基于 LUT 的检测、决策树和神经网络。它们的计算复杂度和存储需求报告在表 I 中，典型值在第 VI 节中展示。

#### V-B1 线性均衡器

为补偿传输信道和非理想模拟组件引入的失真，RX-DSP 可以实现为以每符号 $s^{\prime}=2$ 个样本运行的分数间隔前馈均衡器（fractionally spaced FFE）。在第 III 节引入的通用框架内，并假设第 V-A 节描述的 BPAM-4 调制，这对应于式 (12) 中映射的线性实现

$$
\mathbf{z}[k]=\mathbf{C}^{T}\mathbf{Y}[k]
$$

其中 $\mathbf{C}\in\mathbb{R}^{L_{y}\times 2}$ 是均衡器系数矩阵。在这种实现中，RX-DSP 参数与均衡器系数一致，即 $\boldsymbol{\theta}_{\mathrm{RX}}\equiv\mathbf{C}$。$\mathbf{z}[k]$ 的两个分量分别提供传输平方幅度 $a^{2}[k]$ 和差分符号 $\varphi[k]=\sign{(a[k]a[k+1])}$ 的估计，传输比特通过应用前一小节描述的相同阈值检测器来恢复。

系数矩阵 $\mathbf{C}$ 被选择为最小化均衡器输出 $\mathbf{z}_{k}$ 与相应目标判决变量 $\mathbf{d}[k]=(a^{2}[k],\varphi[k])^{T}$ 之间在 $N$ 个输入-输出对训练集上的均方误差（MSE）。这可以通过使用基于梯度的算法迭代完成，或者通过求解线性最小二乘（LLS）问题以闭式形式完成

$$
\mathbf{C}_{\mathrm{opt}}=\argmin_{\mathbf{C}}\sum_{k=1}^{N}\left\|\mathbf{C}^{T}\mathbf{Y}[k]-\mathbf{d}[k]\right\|^{2}
$$

其解为

$$
\mathbf{C}_{\mathrm{opt}}=\mathbf{R}_{\mathbf{YY}}^{-1}\mathbf{R}_{\mathbf{Yd}}
$$

其中

$$
\mathbf{R}_{\mathbf{YY}}=\sum_{k=1}^{N}\mathbf{Y}[k]\mathbf{Y}^{T}[k],\qquad\mathbf{R}_{\mathbf{Yd}}=\sum_{k=1}^{N}\mathbf{Y}[k]\mathbf{d}^{T}[k]
$$

上述公式假设两个判决变量使用共同的上下文窗口，跨越整数个符号间隔，产生单个输入向量 $\mathbf{Y}[k]$。虽然这对于分析很方便并且与第 III-B 节引入的符号一致，但这个假设不是强制性的。在实际实现中，两个判决变量可以改为由两个独立的均衡器生成，它们在接收样本的不同子集上操作，其长度可以独立优化以实现精度和复杂度之间的期望权衡。因此，两个均衡器在输入窗口上操作

$$
\displaystyle\mathbf{Y}_{1}[k]
$$

$$
\displaystyle=\left(y[2k-L_{y1}^{-}],\ldots,y[2k+L_{y1}^{+}]\right)^{T}\in\mathbb{R}^{L_{y1}}
$$

$$
\displaystyle\mathbf{Y}_{2}[k]
$$

$$
\displaystyle=\left(y[2k+1-L_{y2}^{-}],\ldots,y[2k+1+L_{y2}^{+}]\right)^{T}\in\mathbb{R}^{L_{y2}}
$$

它们可能具有不同的长度，并且中心位于相隔一个采样周期的样本上。相应的判决变量计算为

$$
z[2k+i-1]=\mathbf{c}_{i}^{T}\mathbf{Y}_{i}[k],\qquad i=1,2
$$

其中 $\mathbf{c}_{i}$ 表示第 $i$ 个均衡器的系数向量。最优系数可以通过求解两个独立的 LLS 问题找到，类似于式 (20)–(22)。对于理想信道，通过选择 $L_{y1}^{-}=L_{y1}^{+}=0$ 和 $L_{2}^{-}=L_{2}^{+}=1$，对应于两个均衡器总共 $L_{y1}=1$ 和 $L_{y2}=3$ 个系数，可以恢复第 V-A 节描述的 BPAM 接收器作为该公式的特殊情况。所提出的线性接收器的计算复杂度由均衡器输出的评估主导。由于 BPAM-4 每个传输符号传递两个信息比特，基于两个独立 FFE 的实现需要 $(L_{y1}+L_{y2})/2$ 次实数乘法和 $(L_{y1}+L_{y2}-2)/2$ 次实数加法每检测比特。存储占用限于系数数量及其精度。假设精度为 $p$ 比特，线性均衡器所需的存储为 $M_{LE}=(L_{y1}+L_{y2}-1)p$。

![Refer to caption](https://arxiv.org/html/2608.28129v1/fig_invitedJLT_memory_new_m.png)

图 5：LUT 和决策树存储所需的存储与上下文窗口宽度 $L_y$ 的关系，不同 $N_{\text{ADC}}$ 使用相同颜色。存储取自表 I。对于分类树，$p = 8$ 且节点数 $T_{\text{NN}}$ 是在第 VI-B 节中获得的值

#### V-B2 查找表（LUT）

在第 III 节引入的通用框架内，并假设第 V-A 节描述的 BPAM-4 调制，我们提出一种基于 LUT 的检测器，实现最大后验概率（MAP）检测。

在 ADC 之后，BPAM-4 光检测信号由每符号 $s^{\prime}=2$ 个样本描述，每个样本由 $N_{\text{ADC}}$ 比特描述。假设理想信道和光学匹配滤波器，根据式 (17)-(18)，三个样本（$3\cdot 2^{N_{\text{ADC}}}$ 比特）足以重构每个传输符号，携带两个信息比特。然而，当考虑非理想信道和子系统以及沿光纤的传播时，系统引入记忆，必须考虑更多相邻样本。因此，类似于线性均衡器，RX-DSP 在更大的 $L_{y}$ 个样本的上下文窗口上操作（见式 (9)），由 $L_{y}N_{\text{ADC}}$ 比特描述。

因此，RX-DSP 可以用计算复杂度可忽略的 LUT 实现，其中包含所有可能接收序列的传输比特。给定式 (9) 中的接收序列 $\mathbf{Y}[k]$，并假设奇数上下文窗口宽度 $L_{y}$，其中 $L_{y}^{+}=(L_{y}-1)/2+1$ 和 $L_{y}^{-}=(L_{y}-1)/2-1$，LUT 选择第 $k$ 个和第 $k+1$ 个传输比特为 $\mathbf{Y}[k]$ 指定地址中包含的比特（地址简单地是其二进制表示）。LUT 应有 $2^{L_{y}N_{\text{ADC}}}$ 列，需要 $M_{LUT}=2^{L_{y}N_{\text{ADC}}+1}$ 比特的存储。虽然所需存储随 $N_{\text{ADC}}$ 和 $L_{y}$ 呈指数增长，并很快变得不切实际，但解码具有零计算复杂度，从实现角度看，这使该解决方案非常有吸引力。

图 5 用实线显示了不同 $N_{\text{ADC}}$ 和上下文窗口 $L_{y}$ 所需的每比特存储，报告在表 I 中。虽然增加这两个参数原则上允许改善性能——增加 $L_{y}$ 补偿更大记忆的干扰，而 $N_{\text{ADC}}$ 增加接收样本的分辨率——但图表明，考虑到 100Mbit 作为最大允许存储的基准，这些数字应该非常小才能允许 LUT 实现。

在这项工作中，我们根据 MAP 策略训练 LUT，该策略选择解码比特为在接收到 $L_{y}$ 个样本序列的情况下传输概率最大的比特。后验概率在训练阶段用 $N_{\text{tr}}$ 个符号估计，这些符号在信道中发送并使用与传输相同的设置接收：对于每个接收到的 $L_{y}$ 个样本序列，估计传输比特的后验概率。这种估计的准确性随每个序列出现次数的增加而提高。如果一个序列从未出现，LUT 将用类似序列（即具有最小欧几里得距离的序列）决定的相同比特填充。虽然正如我们将展示的，合理数量的符号就足够了，但这种估计的准确性原则上可以任意增加，因为训练是离线执行一次的。

为简单起见，基于 LUT 的方法已被描述和实现为对 BPAM-4 符号做出决策的单个 LUT，即对 2 比特做出决策。然而，该方法可以用 2 个较小的 LUT 实现，一个用于相位比特，一个用于幅度比特。在性能和硬件需求之间建立最佳权衡的两种实现之间的比较留待未来工作。同样的考虑也适用于下一节的决策树。

#### V-B3 决策树

与 LUT 实现相关的指数存储增长使得考虑大的 $L_{y}$ 和 $N_{\text{ADC}}$ 不切实际，从而阻碍系统性能。因此，我们提出用决策树替换 LUT，在大幅减少所需存储的同时实现相同（或类似）的决策，代价是额外的计算复杂度。决策树使用与 LUT 相同的训练数据集进行训练。树构建依赖于基尼多样性指数（Gini diversity index）作为拆分准则，随后进行成本-复杂度剪枝以降低模型复杂度并改善泛化。决策树预计提供与 LUT 相同的性能，同时能够考虑更大的 $L_{y}$ 和 $N_{\text{ADC}}$。从硬件角度看，在推理阶段，决策树从根遍历到叶，需要与平均树深度 $T_{AD}$ 成比例的比较次数，而所需存储与存储节点数 $T_{\text{NN}}$ 成比例。图 5 用符号报告了一些决策树的存储需求，其中节点数对应于第 VI-B 节中获得的值。图表明，正如预期的那样，存储决策树所需的存储比 LUT 所需的存储小得多。当然，这是以额外的计算复杂度为代价的。

#### V-B4 神经网络（NN）

BPAM-4 检测的另一种方法是使用 ADC 输出样本作为神经网络的输入，该神经网络经过训练以最小化传输比特与其估计的后验概率之间的交叉熵。参考第 III-B 节引入的符号，一旦 RX-DSP 参数 $\boldsymbol{\theta}_{\mathrm{RX}}$ 被训练，全连接神经网络按式 (12) 提供输出变量 $\mathbf{z}[k]$。与线性均衡器一样，两个 BPAM-4 判决变量可以由两个独立的神经网络生成，它们在接收样本的不同子集上操作。如图 6 所示，设网络由 $V_{i}$ 个隐藏层组成，其中 $i=1,2$ 标识两个接收样本子集。第 $v_{i}$ 个隐藏层包含 $H_{v,i}$ 个神经元，$v_{i}=1,\ldots,V_{i}$。除了输出层采用 sigmoid 激活产生 $[0,1]$ 区间内的概率外，每个神经元完全连接到前一层的所有神经元，并且后面跟着泄漏整流线性单元（LeakyReLU）作为非线性激活函数。

![Refer to caption](https://arxiv.org/html/2608.28129v1/figs/NN.png)

图 6：用于 BPAM-4 幅度和相位判决的神经网络架构。

特别是，两个网络处理式 (23) 和 (24) 中的输入向量，其中

$$
L_{yi}=L_{yi}^{-}+L_{yi}^{+}+1,\qquad i=1,2.
$$

与为两个独立线性均衡器采用的结构一致，两个输入窗口中心位于相隔一个采样周期的样本上。在这种情况下，

$$
z[2k+i-1]=f_{\mathrm{RX},i}\left(\mathbf{Y}_{i}[k];\boldsymbol{\theta}_{\mathrm{RX},i}\right),\qquad i=1,2,
$$

其中 $z[2k]$ 和 $z[2k+1]$ 分别表示幅度比特和差分相位比特的估计后验概率。RX-DSP 参数与神经网络的权重和偏置一致，即 $\boldsymbol{\theta}_{\mathrm{RX,i}}$ 包含所有可训练的网络参数。因此，第 $i$ 个神经网络的总参数数量为

$$
\sum_{v=1}^{V_{i}}H_{v,i}\left(H_{v-1,i}+1\right)+H_{V_{i}}+1,
$$

其中 $H_{0,i}=L_{yi}$。因此，对于固定的隐藏层架构，参数数量和相应的推理存储随两个上下文窗口长度之和 $L_{y1}+L_{y2}$ 线性增长。与联合估计两个比特的单个网络相比，所提出的分解允许两个检测任务使用独立优化的输入窗口和模型容量，代价是复制部分网络结构。所提出的神经网络接收器主要旨在作为评估 RX-DSP 潜力的基准，而不是作为直接可部署的实时架构。实际上，其作为全连接神经网络的实际实现所需的操作数和存储——报告在表 I 中——随着输入、节点和层数的增加变得不切实际。对于足够小的上下文窗口 $L_{y}$ 和 ADC 分辨率 $N_{\text{ADC}}$，神经网络映射可以实现为 LUT（复杂度和存储报告在表 I 中）或由紧凑的决策树近似（见图 5）。对于更大的输入空间，基于剪枝、量化或简化神经网络架构的面向硬件的近似可能在性能和实现复杂度之间提供更实用的权衡。

### V-C 端到端（E2E）优化

通过同时优化发送端的映射和接收端的处理函数，端到端学习考虑了完整的系统动态，从而增强了光链路的性能。该模型的基础性演示由 B. Karanov 等人提出 [^6]，他们通过在 40 km 光纤链路上实现 42 Gb/s 的信息速率，超越了具有标准接收端均衡的传统 PAM，从而实验验证了该方法。基于这些工作，已经开发了几种范式来增强性能。例如，I. Roumpos 等人引入了光学信息神经网络（optics-informed NNs），将物理光电器件原理直接集成到自编码器框架中。通过这种方法，实现了在 42 km 光纤链路上展示 48 Gb/s 传输的实验验证 [^27]。

最近的研究集中在短距离、高速链路上，同时管理硬件复杂度。在这种背景下，D. Li 等人报告了一种低复杂度的接收端方法，使用基于全加器的卷积神经网络均衡器，用于由高带宽集成环形调制器以开关键控（on-off keying）驱动的 0.5 km 链路上的 200 Gbaud 传输 [^28]。为了绕过训练期间对精确数字代理的需求，Z. Li 等人 [^29] 直接在物理链路上训练自编码器，实现了无需信道模型的端到端架构，嵌入了传输介质的真实特征。在他们的工作中，收发器动态优化星座分布以优化物理信道上的通信性能，实验在 0.5 km 单模光纤链路上实现了高达 349.2 Gb/s 的数据速率。

在本节中，我们展示两个端到端优化的例子：一个基于采用物理启发的代理模型的全连接神经网络，另一个基于 Transformer 架构。

#### V-C1 端到端神经网络（E2E NN）

端到端优化的一种可能实现是在发送端和接收端都使用具有少量层的全连接神经网络。

对于发送端，输入是式 (8) 的比特上下文窗口 $\mathbf{B}[k]$，输出是向量 $\mathbf{x}[k]$。隐藏层使用 LeakyReLU 激活，输出层使用 $\tanh$，这将驱动限制在允许的 $[-V_{\pi},+V_{\pi}]$ 摆幅；然后固定的发送端数字滤波器完成脉冲整形。短窗口使预失真器（predistorter）最终可以由 DSP 简化步骤的 LUT 表示。没有施加信令结构——没有电平间隔、没有差分预编码、没有固定的脉冲形状——因此神经网络可以自由定制调制格式本身。

接收端神经网络与第 V-B4 节描述的相同。

TX-DSP 和 RX-DSP 在类似自编码器的框架中使用 Adam 优化器联合训练 [^30]。训练期间采用的光学噪声水平起着关键作用。在非常低的 OSNR 下训练可能会显著减慢甚至阻止收敛，而在非常高的 OSNR 下训练可能会导致紧密拟合无噪声信道响应但在目标工作 OSNR 下泛化较差的解决方案，类似于迫零均衡器（zero-forcing equalizer）。由于接收器以每符号 $s^{\prime}=2$ 个样本运行，发送端每符号有一个额外的时间自由度。因此，优化根据传输链路的带宽约束自主识别最合适的信令格式——从传统的符号速率双极性脉冲 [^11] 到双符号速率半符号信令，或中间解决方案。

每个神经网络的复杂度和存储报告在表 I 中。对于接收端，第 V-B4 节中 RX-NN 的相同考虑适用。相反，由于发送端上下文窗口更小，正如我们将展示的，TX-NN 可以用 LUT 替换（在这种情况下，LUT 所需的每比特存储为 $2^{L_{b}}(sN_{\text{DAC}})/m$）。

#### V-C2 端到端 Transformer（E2E Transf.）

为了捕获跨完整通信链的长程符号间依赖关系，发送端和接收端 DSP 可以使用基于 Transformer 的架构实现 [^31]。与上述全连接端到端实现不同，Transformer 联合处理整个符号序列，并通过多头自注意力机制（multi-head self-attention mechanism）动态权衡不同时间位置的贡献 [^32]。TX-Transformer 将输入比特序列 $b[\cdot]$ 映射到连续的、过采样的（以每符号 $s$ 个样本的速率）和神经脉冲整形的电波形 $x(t)$，同时对后续组件的非线性和带宽限制进行预失真。在 Transformer 的标准多头注意力机制之前，格雷编码映射符号序列 $\mathbf{X}[k]$ 通过 Volterra 层投影，其中 $k\in\{0,1,...,L_{\mathrm{seq}}-1\}$ 表示离散符号时间索引，$L_{\mathrm{seq}}$ 是序列长度，$B_{s}$ 是批大小，$d_{\text{model}}$ 是神经层的宽度 [^33]。该 Volterra 层提供 Volterra 张量 $\mathbf{H}_{\mathrm{Volt}}\in\mathbb{R}^{B_{s}\times L_{\mathrm{seq}}\times d_{\mathrm{model}}}$，作为线性核和二阶非线性记忆结构的组合，将物理先验嵌入网络，以减少所需的神经层深度和训练收敛时间。

Volterra 张量 $\mathbf{H}_{\mathrm{Volt}}$ 进入 3 层 8 头自注意力 Transformer 堆栈，其输出为 [^32]

$$
\mathbf{X}_{\mathrm{transf}}=f^{(3)}_{TX}(f^{(2)}_{TX}(f^{(1)}_{TX}(\mathbf{H}_{\mathrm{Volt}})))\in\mathbb{R}^{B_{s}\times L_{\mathrm{seq}}\times d_{\mathrm{model}}},
$$

其中 $f^{l}_{TX}(\cdot)$ 表示宽度为 $4\times d_{\mathrm{model}}$ 的前馈神经网络以执行密集特征提取，其特征化光电组件的线性/非线性失真以及它们与带宽限制和 AWGN 的复杂相互作用，从而相应地在 TX-DSP 预失真信号。我们不使用标准奈奎斯特脉冲整形滤波器，而是使用具有相当于上采样率 $s$ 的核大小和步幅的卷积层。该层自适应学习最优插值基函数，同时将离散时间序列扩展到每符号 $s$ 个样本的采样域。上采样张量随后通过两个设计有扩展核跨度的隐藏卷积层。这些重时间核故意重叠相邻样本以中和局部残余符号间干扰（ISI）并平滑高频不连续性。与高斯误差线性单元（GELU）激活和批归一化交错以稳定特征传播，最终生成平滑变化、抗失真的神经脉冲整形输出 $\mathbf{X}_{\text{neural}}\in\mathbb{R}^{B_{s}\times L_{\mathrm{seq}}\times s}$。最后，如第 IV-A 节所述应用 DAC 模型。

在接收端，ADC 输出序列被投影到相同的特征空间并由第二个 Transformer 堆栈处理。自注意力层利用接收样本之间的时间相关性，并在可能跨越整个处理序列的上下文窗口上提供非线性均衡和检测函数。最后一层产生传输比特的后验概率，

$$
f_{\mathrm{RX}}^{\mathrm{Transf}}\left(\mathbf{Y};\boldsymbol{\theta}_{\mathrm{RX}}\right),
$$

其中 $\mathbf{Y}$ 表示接收样本序列，$\boldsymbol{\theta}_{\mathrm{RX}}$ 收集可训练的接收器参数。硬比特判决通过对相应概率进行阈值判决获得。

发送端和接收端 Transformer 通过最小化传输比特与接收器软输出之间的二元交叉熵联合优化。在训练期间，信道参数保持固定，而梯度通过完整的可微分通信链传播。

### V-D DSP 硬件中的算法复杂度

在现代光通信系统中，DSP 实现为专用集成电路（ASIC）。为了独立于制造技术评估数字电路的复杂度，使用门等效（GE）作为标准度量。1 GE 定义为 2 输入 NAND 门的物理面积（标准 CMOS 技术中的 4 个晶体管），与硅面积、功耗和关键路径延迟相关，这些都是硬件成本的关键要素。

在本文中，我们通过估计归一化 GE 来估计 DSP 计算复杂度，该 GE 来自每信息比特执行的乘法数 $n_{\text{mult}}$、加法数 $n_{\text{add}}$ 和比较数 $n_{\text{comp}}$。所有操作都使用定点算术完成，因为浮点电路无法满足速度要求 [^34]。标准加法器（如先行进位加法器）的面积随涉及的比特数 $p$ 准线性缩放。比较器在结构上类似于减法器：它使用 2 的补码数学减去数字，只是检查符号位和零标志，丢弃其余的求和位。乘法器本质上是数十个加法器的阵列，共同工作以累积部分乘积，其面积随 $p$ 二次缩放。

总的来说，我们根据典型 $p=8$ 比特实现的相对 GE 计数估计所提出的 DSP 技术每信息比特的计算复杂度，如 [^35]

$$
12n_{\text{mult}}+1.2n_{\text{add}}+1n_{\text{comp}}.
$$

## VI 结果与讨论

### VI-A 系统设置

系统设置在图 1 和第 II 节中描述。这里，我们提供测试系统的规格，无论是在仿真还是实验室实验中。

TX-DSP 生成 $R_{b}=40$ Gb/s 的数字信号，采样率为 80 Gsamples/s，使用 BPAM-4（仅用于接收端优化）或使用端到端优化生成的信号。BPAM-4 信号是 20 GBd 信号，每符号 $s=4$ 个样本，调制时域升余弦脉冲形状，滚降系数为 0.85，每符号 $m=2$ 比特。应用 20 GHz 处 6 dB 的数字线性（频率的 dB）预加重以补偿实验室设备的带宽限制。在 TX-DSP 链的末端，使用数字 20 GHz 矩形滤波器来限制信号带宽。DAC 是采样率为 80 Gsamples/s、分辨率为 6 比特、35 GHz 模拟 3 dB 带宽的商用设备，在我们的仿真中模拟为理想的 6 比特量化器。电驱动器具有 45 GHz 带宽和最大输出电压 3 V，驱动具有 35 GHz 带宽、$V_{\pi}=5$ V 和 $10\text{log}_{10}{\varepsilon_{r}}=$ 30dB 的 MZM。MZM 调制 1550 nm 的外腔激光源，光信号被发送到光纤中。在仿真中，MZM 被模拟为具有 30 dB 消光比的推挽器件，由等于 $0.6V_{\pi}$ 的峰值电压驱动，见第 IV-B 节。光纤是 10.238 km 单模光纤（色散 $\beta_{2}=-21.7$ ps<sup>2</sup>/km，$\alpha=0.2$ dB/km，$\gamma=1.3$ W<sup>-1</sup> km<sup>-1</sup>），使用分步傅里叶方法（split-step Fourier method）模拟。在光纤之后，通过使用掺铒光纤放大器的标准 ASE 噪声加载技术获得所需的 OSNR。接下来，信号通过基于 LCoS 的 OBPF，如第 IV-D 节所述，$B=0.22$ nm，$B_{\mathrm{otf}}=18$ GHz，并使用 50 GHz 光电探测器接收，两者也包含在仿真中，如第 IV 节所述。电信号由具有 33 GHz 带宽、200 Gsamples/s 的 8 比特 ADC 接收。ADC 在仿真中模拟为理想量化器。此外，为了研究具有较低分辨率 ADC 的系统行为，我们进一步将信号数字量化到 $N_{\text{ADC}}$ 分辨率比特。接下来，应用具有高斯形状和 10 GHz 带宽的数字滤波器，考虑硬件带宽限制，随后是每符号 $s^{\prime}=2$ 个样本的 RX-DSP。最后，通过比较传输比特和接收比特来估计 BER。

仿真和实验结果作为 OSNR 的函数给出，与每比特信噪比 ${E_{b}/N_{0}}$ 的关系为 $\mathrm{OSNR}_{\mathrm{dB}}={(E_{b}/N_{0})}_{\mathrm{dB}}+10\log_{10}{(R_{b}/(m\,12.5\text{GHz}))}$。

![Refer to caption](https://arxiv.org/html/2608.28129v1/fig_hardware_osnr_new3dm2.png)

图 9: BPAM-4 在不同 RX-DSP 策略和 E2E-NN 下的存储器与计算成本，显示达到 $\text{BER}=10^{-2}$ 所需的光信噪比。

本节分析了通过仿真获得的所提出的发送端和接收端策略的性能和复杂度。在此处展示的所有情况中，训练在与测试阶段相同的光信噪比下进行，使用 $N_{\text{tr}}=2^{20}$ 个符号，而测试使用 $N_{\text{tr}}=2^{18}$ 个符号。

图 7 比较了使用不同 RX-DSP 策略（用不同颜色表示）的 BPAM-4 的误码率与光信噪比关系，并考虑了不同的模数转换器位数 $N_{\text{ADC}}$（用不同线型表示）。线性均衡器的性能是在上下文窗口 $L_{y}=11$ 的条件下获得的。查找表使用 $N_{\text{ADC}}=5$ 和 $L_{y}=5$ 实现，需要约 30 Mbit 的存储器，因为更大的值被认为不可行。决策树使用 $L_{y}=5$ 或 $L_{y}=7$ 实现，分别对应 $N_{\text{ADC}}=5$ 和 $N_{\text{ADC}}=6,8$。$N_{\text{ADC}}=5,6$ 的选择确保了性能和复杂度之间的良好权衡，而 $N_{\text{ADC}}=8$ 用于与其他技术进行比较。节点数、平均深度和最大深度分别为：$N_{\text{ADC}}=5$ 时 405、8、15；$N_{\text{ADC}}=6$ 时 637、9、19；$N_{\text{ADC}}=8$ 时 679、9、18。最后，神经网络使用 $L_{y}=11$ 实现，幅度和相位决策的隐藏层数分别为 $V_{1}=V_{2}=3$，神经元数量为 $H_{1,i}=32$、$H_{2,i}=64$ 和 $H_{3,i}=16$（$i=1,2$），以评估 RX-DSP 的潜在性能。这样的结构每个神经网络有 3553 个可训练参数。首先，图 7 显示低模数转换器分辨率（例如 $N_{\text{ADC}}=5$）对线性均衡器的影响比对其他方法的影响更大；而 $N_{\text{ADC}}=6$ 提供的性能几乎与 $N_{\text{ADC}}=8$ 相同。有趣的是，$N_{\text{ADC}}=8$ 的决策树性能略差于 $N_{\text{ADC}}=6$；这是由于 $N_{\text{ADC}}=8$ 的树在训练中精度降低，实际上它具有非常相似的节点数和深度。出于类似的原因，虽然预期具有与查找表相同参数（$N_{\text{ADC}}=5$ 和 $L_{y}=5$）的树应该具有相同的性能，但实际上达到了更低的误码率。这表明查找表的更好训练可能提供额外的增益。接下来，图 7 显示查找表和决策树的性能都优于线性均衡器，在 $\text{BER}=10^{-2}$ 时增益可达 1 dB。最后，作为接收端数字信号处理优化潜力的基准的神经网络显示，可能获得约 1 dB 的额外增益。

图 8 报告了所提出的端到端技术的误码率与光信噪比关系，与使用 RX-NN 的 BPAM-4 进行比较。E2E-NN 使用以下参数实现。TX-NN 的上下文窗口为 $L_{b}=10$ 比特，单个隐藏层有 16 个神经元，$s=2$ 个输出样本，并使用 210 个参数。因此，TX-NN 可以实现为具有 $2^{10}$ 个条目和 $2^{11}$ 存储器的查找表，在运行时消除所有乘法运算。RX-NN 按照第 V-B4 节中的方式实现，参数与神经网络相同。E2E transformer 使用三个编码器层、八个注意力头和以下参数实现：$L_{\mathrm{seq}}=64$、$d_{\mathrm{model}}=128$ 和 $B_{V}=128$。此外，在每次训练迭代时，光噪声水平在目标工作范围内随机变化，因此学习到的收发器对不同的光信噪比具有鲁棒性。

图 8 显示，E2E-NN 在 $\text{BER}=10^{-2}$ 时比 RX-NN 优越约 0.8 dB，而基于 transformer 的端到端优化提供约 3 dB 的额外增益。E2E-NN 提供的约 0.8 dB 改进虽然小于 transformer 提供的改进，但特别有吸引力，因为它是通过用复杂度可忽略、小存储器的查找表替换 BPAM-4 方案获得的。相反，E2E transformer 的巨大改进突显了端到端实现的巨大潜力，相对于使用线性均衡器（$N_{\text{ADC}}=8$）接收的 BPAM-4，增益接近 6 dB。此外，该图显示，与其他方法不同，transformer 在使用 $N_{\text{ADC}}=8$ 而不是 $N_{\text{ADC}}=6$ 时性能显著更好。

图 9 比较了所提出的技术在硬件需求和性能方面的表现，但基于 E2E-transformer 的优化因其复杂度过高而未包括在内。硬件需求以所需存储器和计算复杂度来衡量，根据公式 (31) 和表 I 进行测量。各种实现的参数与图 7 中使用的参数相同。性能以使用 BPAM-4 实现时达到 $\text{BER}=10^{-2}$ 所需的光信噪比给出。对于 RX-DSP 神经网络（$N_{\text{ADC}}=5$），我们报告了其直接作为神经网络实现和作为查找表实现（在图中标记为"NN (LUT)"）的需求：这两种实现都不可行，需要额外的研究来以合理的复杂度实现神经网络，例如使用决策树。对于 E2E-NN，我们考虑了在发送端使用查找表、在接收端使用神经网络的实现，因此所需存储器仅增加了可忽略的值。因此，E2E-NN 和 RX-NN 在硬件需求上重叠，前者性能更好。其他技术在复杂度和性能之间提供了不同的权衡，决策树在低存储器需求和计算复杂度下提供了良好的性能。

### VI-C 实验结果

实验结果是使用通过数值仿真生成并上传到数模转换器的波形获得的。数模转换器存储器限制为 $2^{19}$ 个样本，垂直分辨率为 $N_{\text{DAC}}=6$ 比特。在 80 GSa/s 的采样率下，数模转换器生成持续时间约为 6.5 μs 的周期性连续时间波形。

数模转换器输出幅度设置为 300 mV，在电放大后在马赫-曾德尔调制器输入处产生 3 V 的最大电压。具有均匀分布符号和对称幅度电平的双极性信号具有零均值。因此，可以通过最小化其光输出功率来控制马赫-曾德尔调制器偏置点。这种简单的偏置控制程序在测量过程中被证明是至关重要的，因为发现 BPAM-4 的性能对偏离最佳偏置点的偏差非常敏感。

在接收器端，使用具有 33 GHz 模拟带宽和 200 GSa/s 采样率的实时示波器采集信号。每次采集包含 $2\times 10^{6}$ 个样本，模数转换器分辨率为 $N_{\text{ADC}}=8$ 比特。然后将采集的轨迹传输到计算机并进行离线处理。然后对波形进行重采样，并与传输的数据序列进行时间对齐以模拟时钟恢复。因此，采样率降低到每符号 $s^{\prime}=2$ 个样本，并使用 10 GHz 3dB 带宽高斯滤波器进行滤波。处理后的样本用作所有四种 RX-DSP 技术（线性均衡器、查找表、决策树和神经网络）的公共输入。

图 10 显示了误码率作为接收光信噪比函数的实验结果。RX-DSP 技术（查找表、决策树、神经网络）的训练使用 $2^{21}$ 个符号在 $\text{OSNR}=16$ dB 下进行。

图 10 中的实验结果与图 7 中的仿真结果的比较显示了出色的实验室实现，在 $\text{BER}=10^{-2}$ 时损失约 0.8–1 dB。实验测量与仿真非常吻合，从而验证了所有技术，唯一的例外是使用 $N_{\text{ADC}}=5$ 的线性均衡器，其遭受了更高的实现损失。端到端验证留待未来工作。

![Refer to caption](https://arxiv.org/html/2608.28129v1/fig_invitedJLT_10km_lab_m.png)

图 10: 使用 BPAM-4 的不同检测策略的误码率与光信噪比关系，实验室实验结果。

## VII 结论

本文提出了一个针对短距离直接检测光通信系统的综合优化框架，这是下一代数据中心互连的关键技术。在介绍了所提出的框架以及底层系统和子系统模型之后，我们研究了 BPAM-4 信号的接收端数字信号处理优化，该信号在光场的幅度和相位上都承载信息。我们描述并比较了基于线性均衡器、查找表、决策树和深度学习模型的实用检测技术，明确考虑了它们的硬件实现。接下来，我们探索了基于前馈神经网络或 transformer 的端到端优化技术。

所提出的技术在仿真和实验室实验中进行了测试，在具有强带宽限制、低到高模数转换器和数模转换器分辨率、马赫-曾德尔调制器非理想性、10 km 光纤和可变光信噪比的系统中传输 40 Gbit/s。关键仿真结果表明：(i) 基于查找表或决策树的 RX-DSP 具有出色的硬件需求，性能优于或类似于低复杂度线性均衡器；(ii) 基于神经网络的 RX-DSP 进一步将性能提高 1 dB，但其当前实现仍然具有挑战性；(iii) E2E-NN 允许相对于 RX-NN 提高 0.8 dB 的性能，同时添加一个小型发送端查找表；(iv) 基于 transformer 的端到端优化相对于 E2E-NN 或线性均衡器分别提供约 3 dB 和 6 dB 的巨大性能改进。尽管后者具有令人望而却步的复杂度，但其性能突显了端到端优化对这些系统的巨大能力。实验室结果证实了接收端数字信号处理的仿真结果，实现损失为 1 dB。

总体而言，所提出的框架既提供了实用的低复杂度接收器解决方案，也为未来基于机器学习和端到端优化技术的短距离直接检测光通信系统提供了基准。

## 致谢

作者感谢 Alessandro Cioni 在实验室测量中的支持。

## 参考文献

Luca Potì is full professor at the Universitas Mercatorum, Rome, Italy, and Head of the Research Area "High Capacity and Secure Optical Communications" with the Interuniversity National Consortium for Telecommunications (CNIT) at the Photonic Networks and Technologies Nat'l Lab. He is author of more than 400 papers and 50 patents. He coordinated and took part into several national, European, and international research projects. His research interests are in the area of high capacity optical transmission systems, photonic integrated devices, quantum communications and physical layer security.

[^1]: A. Ghiasi (2026) 400G signaling and standardization. In Optical Fiber Communication Conference (OFC) 2026, Technical Digest Series, pp. paper Th1C.1. External Links: ISBN 978-1-957171-54-8, [Link](https://opg.optica.org/abstract.cfm?uri=ofc-2026-Th1C.1) Cited by: §I, §I.

[^2]: J. W. Smith (1965) The joint optimization of transmitted signal and receiving filter for data transmission systems. Bell Syst. Tech. J. 44, pp. 2363–2392. External Links: [Document](https://dx.doi.org/10.1002/j.1538-7305.1965.tb04150.x) Cited by: §I.

[^3]: W. M. Jang, B. R. Vojcic, and R. L. Pickholtz (1998) Joint transmitter-receiver optimization in synchronous multiuser communications over multipath channels. IEEE Trans. Commun. 46 (2), pp. 269–278. External Links: [Document](https://dx.doi.org/10.1109/26.659485) Cited by: §I.

[^4]: N. Stojanovic, F. Karinou, Z. Qiang, and C. Prodaniuc (2017) Volterra and Wiener equalizers for short-reach 100g PAM-4 applications. J. Lightw. Technol. 35, pp. 4583–4594. Cited by: §I, §V-B.

[^5]: D. Che and X. Chen (2024) Modulation format and digital signal processing for IM-DD optics at post-200g era. J. Lightw. Technol. 42 (2), pp. 588–605. External Links: [Document](https://dx.doi.org/10.1109/JLT.2023.3311716) Cited by: §I, §V-B.

[^6]: B. Karanov, M. Chagnon, F. Thouin, T. A. Eriksson, H. Bülow, D. Lavery, P. Bayvel, and L. Schmalen (2018) End-to-end deep learning of optical fiber communications. J. Lightw. Technol. 36 (20), pp. 4843–4855. External Links: [Document](https://dx.doi.org/10.1109/JLT.2018.2865109) Cited by: §I, §V-C.

[^7]: A. Gersho and R. M. Gray (1992) Vector quantization and signal compression. Springer US, Boston, MA. External Links: [Document](https://dx.doi.org/10.1007/978-1-4615-3626-0) Cited by: §IV-A.

[^8]: B. Rokh, A. Azarpeyvand, and A. Khanteymoori (2023) A comprehensive survey on model quantization for deep neural networks in image classification. ACM Trans. Intell. Syst. Technol. 14 (6), pp. 1–50. External Links: [Document](https://dx.doi.org/10.1145/3623402) Cited by: §IV-A.

[^9]: O. Jovanovic, F. Da Ros, D. Zibar, and M. P. Yankov (2023) Geometric constellation shaping for fiber-optic channels via end-to-end learning. J. Lightw. Technol. 41 (12), pp. 3726–3736. External Links: [Document](https://dx.doi.org/10.1109/JLT.2023.3276300) Cited by: §IV-A.

[^10]: L. Ding, G. T. Zhou, D. R. Morgan, Z. Ma, J. S. Kenney, J. Kim, and C. R. Giardina (2004) A robust digital baseband predistorter constructed using memory polynomials. IEEE Trans. Commun. 52 (1), pp. 159–165. External Links: [Document](https://dx.doi.org/10.1109/TCOMM.2003.822188) Cited by: §IV-A.

[^11]: M. Secondini and E. Forestieri (2020) Direct Detection of Bipolar Pulse Amplitude Modulation. Journal of Lightwave Technology 38 (21), pp. 5981–5990. External Links: [Document](https://dx.doi.org/10.1109/JLT.2020.3007584) Cited by: §IV-B, §V-A, §V-C1.

[^12]: C. Pulikkaseril, L. A. Stewart, M. A. F. Roelens, G. W. Baxter, S. Poole, and S. Frisken (2011) Spectral modeling of channel band shapes in wavelength selective switches. Opt. Express 19 (9), pp. 8458–8470. External Links: [Document](https://dx.doi.org/10.1364/OE.19.008458) Cited by: §IV-D.

[^13]: O. E. Agazzi, M. R. Hueda, H. S. Carrer, and D. E. Crivelli (2005) Maximum-likelihood sequence estimation in dispersive optical channels. J. Lightw. Technol. 23, pp. 749–763. Cited by: §V-B.

[^14]: J. Zhang, H. Tan, X. Hong, J. Liu, C. Guo, C. Fei, X. Wu, A. P. T. Lau, S. Yu, and C. Lu (2022) Comparison of low-complexity sparse and weight-sharing nonlinear equalizers for C-band 100-Gbit/s DSB PAM-4 transmission over 60-km SSMF. Opt. Express 30, pp. 36343–36357. Cited by: §V-B.

[^15]: N.-P. Diamantopoulos, H. Nishi, W. Kobayashi, K. Takeda, T. Kakitsuka, and S. Matsuo (2019) On the complexity reduction of the second-order Volterra nonlinear equalizer for IM/DD systems. J. Lightw. Technol. 37 (4), pp. 1214–1224. External Links: [Document](https://dx.doi.org/10.1109/JLT.2018.2890118) Cited by: §V-B.

[^16]: Y. Yu, Y. Che, T. Bo, D. Kim, and H. Kim (2020) Reduced-state MLSE for an IM/DD system using PAM modulation. Opt. Express 28, pp. 38505–38515. Cited by: §V-B.

[^17]: H. Taniguchi et al. (2023) High-capacity IM-DD transmission in O-band using advanced maximum likelihood sequence estimation methods. J. Lightw. Technol. 41 (11), pp. 3372–3381. External Links: [Document](https://dx.doi.org/10.1109/JLT.2023.3253792) Cited by: §V-B.

[^18]: A. G. Reza and J.-K. K. Rhee (2018) Nonlinear equalizer based on neural networks for PAM-4 signal transmission using DML. IEEE Photon. Technol. Lett. 30 (15), pp. 1416–1419. External Links: [Document](https://dx.doi.org/10.1109/LPT.2018.2852327) Cited by: §V-B.

[^19]: Z. Xu, C. Sun, T. Ji, J. H. Manton, and W. Shieh (2020) Cascade recurrent neural network-assisted nonlinear equalization for a 100 Gb/s PAM4 short-reach direct detection system. Opt. Lett. 45, pp. 4216–4219. Cited by: §V-B.

[^20]: F. Da Ros, S. M. Ranzini, H. Bülow, and D. Zibar (2020) Reservoir-computing based equalization with optical pre-processing for short-reach optical transmission. IEEE J. Sel. Topics Quantum Electron. 26 (5), pp. 1–12. Note: Art. no. 7701912 External Links: [Document](https://dx.doi.org/10.1109/JSTQE.2020.2975607) Cited by: §V-B.

[^21]: C. Bluemm et al. (2023) Hardware-efficient duobinary neural network equalizers for 800 Gb/s IM/DD PAM4 transmission over 10 km SSMF. J. Lightw. Technol. 41 (12), pp. 3783–3790. External Links: [Document](https://dx.doi.org/10.1109/JLT.2023.3268579) Cited by: §V-B.

[^22]: M. Schädler, G. Böcherer, and S. Pachnicke (2021) Soft-demapping for short reach optical communication: a comparison of deep neural networks and Volterra series. J. Lightw. Technol. 39 (10), pp. 3095–3105. External Links: [Document](https://dx.doi.org/10.1109/JLT.2021.3056869) Cited by: §V-B.

[^23]: Z. Chen, X. Dai, J. Nie, S. Zhang, J. Zhou, J. Zhang, Y. Qiu, M. Luo, Q. Yang, L. Deng, M. Cheng, K. Qiu, and D. Liu (2022) Complexity curtailed MLSE equalizer based on a compact look-up-table for C-band DSB IM/DD transmission. Opt. Lett. 47, pp. 5606–5609. Cited by: §V-B.

[^24]: F. Xie et al. (2024) Deployment of ultrasmall-size cluster-assisting lookup tables in IM/DD systems. J. Lightw. Technol. 42 (9), pp. 3118–3127. External Links: [Document](https://dx.doi.org/10.1109/JLT.2024.3355180) Cited by: §V-B.

[^25]: R. Javadi and T. Anand (2026) A machine learning-inspired PAM-4 transceiver for medium-reach wireline links. IEEE J. Solid-State Circuits 61 (3), pp. 860–872. External Links: [Document](https://dx.doi.org/10.1109/JSSC.2025.3616072) Cited by: §V-B.

[^26]: O. Mendonça et al. (2026) Nonlinear compensation in coherent interconnects employing decision tree detection with power-grouped training. IEEE Photon. J. 18 (3), pp. 1–7. Note: Art. no. 7200807 External Links: [Document](https://dx.doi.org/10.1109/JPHOT.2026.3677736) Cited by: §V-B.

[^27]: I. Roumpos, L. D. Marinis, M. Kirtas, N. Passalis, A. Tefas, G. Contestabile, N. Pleros, M. Moralis-Pegios, and K. Vyrsokinos (2023) High-performance end-to-end deep learning im/dd link using optics-informed neural networks. Optics Express 31 (12), pp. 20068–20079. Cited by: §V-C.

[^28]: D. Li, Y. Osadchuk, A. Ostrovskis, T. Jiang, F. Da Ros, D. Zibar, R. Schatz, L. Zhang, X. Yu, V. Bobrovs, et al. (2026) Low-complexity addercnn equalizer for 200 gbaud rrm-based im/dd transmission. Journal of Lightwave Technology 44 (10), pp. 3975–3982. Cited by: §V-C.

[^29]: Z. Li, O. Huang, A. Yan, G. Li, B. Dong, W. Shen, S. Xing, J. Shi, Z. Li, C. Shen, et al. (2024) Model-free end-to-end deep learning of joint geometric and probabilistic shaping for optical fiber communication in im/dd system. Journal of Lightwave Technology 43 (5), pp. 2163–2175. Cited by: §V-C.

[^30]: D. P. Kingma and J. Ba (2017) Adam: A Method for Stochastic Optimization. External Links: 1412.6980, [Link](https://arxiv.org/abs/1412.6980) Cited by: §V-C1.

[^31]: A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, and I. Polosukhin (2017) Attention is all you need. Advances in neural information processing systems 30. Cited by: §V-C2.

[^32]: S. Ahmed, I. E. Nielsen, A. Tripathi, S. Siddiqui, R. P. Ramachandran, and G. Rasool (2023) Transformers in time-series analysis: a tutorial. Circuits, systems, and signal processing 42 (12), pp. 7433–7466. Cited by: §V-C2, §V-C2.

[^33]: S. Roheda, H. Krim, and B. Jiang (2024) Volterra neural networks (VNNs). Journal of Machine Learning Research 25 (182), pp. 1–29. External Links: [Link](https://jmlr.org/papers/v25/21-1082.html) Cited by: §V-C2.

[^34]: D. Liu (2008) Embedded dsp processor design: application specific instruction set processors. Vol. 2, Morgan Kaufmann. Cited by: §V-D.

[^35]: B. Parhami (2010) Computer arithmetic: algorithms and hardware designs. Oxford University Press, New York. Cited by: §V-D.
