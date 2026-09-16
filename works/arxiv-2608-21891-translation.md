---
title: "Mie 光学计算"
sourceTitle: "Mie Optical Computing"
sourceUrl: "https://arxiv.org/html/2608.21891v2"
requestedUrl: "https://arxiv.org/abs/2608.21891"
adapter: "generic"
capturedAt: "2026-09-16T00:58:13.352Z"
conversionMethod: "defuddle"
kind: "generic/article"
sourceLanguage: "en"
language: "zh-CN"
type: "学术论文"
author: "Vsevolod Kleshchenko、Vladimir Igoshin、Costantino De Angelis、Mihail Petrov（ITMO University；University of Brescia）"
publishDate: "2026-08-22"
arxivId: "2608.21891"
translatedAt: "2026-09-16"
tags:
  - 光计算
  - 光学神经网络
  - T 矩阵
  - Mie 散射
  - 多极响应
  - 神经形态光子学
  - 参数密度
  - 逆向设计
pipelineRunId: "20260916-arxiv-2608-21891"
pipelineSource: "translate/20260916-arxiv-2608-21891/works-ready/arxiv-2608-21891-translation.md"
translationMode: "refined"
translationQuality: "A"
sourceFigureCount: 6
wordCount: 15200
---

# Mie 光学计算

**作者**：Vsevolod Kleshchenko、Vladimir Igoshin（ITMO University，俄罗斯圣彼得堡）；Costantino De Angelis（University of Brescia，意大利）；Mihail Petrov（ITMO University & University of Brescia）

**日期**：2026-08-22（v1）；2026-09-14（v2）

**来源**：arXiv:2608.21891v2 [physics.optics]

###### 摘要

光计算正在成为下一代信息处理的有前景范式。衍射光学处理器依赖空间上分布的可训练自由度，由此导致架构尺寸庞大。本文提出一种紧凑的神经形态光计算方案，其中整个可训练变换由单个 Mie 散射体实现。通过在矢量球谐函数（VSH）基下表述计算，可训练的模态耦合可通过其 T 矩阵集中在有限物体内部。由于可用的 T 矩阵参数按最大多极阶数的四次方标度，该架构能够突破传统空间分布式衍射处理器在可训练参数密度方面的限制。我们利用散射场强度演示了相位编码 MNIST 图像的分类。在粒子尺寸参数 $ka=15$ 时，训练所得 T 矩阵达到约 90% 的测试准确率，与单层人工神经网络相当。使用近场也可实现类似性能，从而实现片上集成。我们展示了互易性（reciprocity）、无源性（passivity）和粒子对称性如何约束性能：无源性缩小了可达的算子空间，却同时提升了鲁棒性，而对称性减少了独立参数数量。最后，我们逆向设计了一个无吸收电介质散射体，以 84% 的准确率实现了分类任务。这些结果表明，非平凡的神经形态变换可以被编码在单个紧凑散射体的多极响应之中。

## I 引言

自由空间光学神经网络在过去几年中作为模拟光计算最有前景的方案之一快速发展，是电子架构的替代方案[^1]。然而，这能否转化为相对于数字电子学的真正计算优势——以及超材料（metamaterial）和超表面（metasurface）平台在其中具体能发挥什么作用——仍是一个开放且备受争论的问题[^2]。此类光学系统以光速进行信息处理，具有固有的低延迟、大规模并行性和潜在的节能优势[^3] [^4] [^5]。光计算的基本原理虽已在数十年前确立[^6] [^7]，但衍射光学和超光学（metaoptics）技术的快速进展推动了光学神经网络的更广泛应用，并形成了基于级联的无源或有源衍射层[^8]的衍射光学神经网络（DNN）现代架构。（**译者注**：此处 DNN 指 Diffractive Optical Neural Network，即衍射光学神经网络，非 Deep Neural Network，即深度神经网络。）空间衍射与散射信道——后者数量可能远超开放的衍射信道[^9]——扮演通信信道的角色，定义了神经元之间的连接[^10] [^3]，而可训练参数则编码在衍射层的局部振幅和相位响应中。该架构已成功应用于广泛的计算任务，包括图像分类[^8] [^11] [^12]、目标识别[^13]、混浊介质成像[^14]、偏振[^15]和光谱[^4]处理。超光学和超表面的发展为该领域注入了额外动力，实现了对光学态的亚波长控制以改善图像处理性能，提升了衍射光学神经网络的性能[^16] [^17]，并使其更加紧凑。

尽管取得了这些进展，大多数现有的光学神经网络架构本质上仍是分布式系统，增加计算复杂度需要更多的衍射层、更长的自由空间传播距离、级联的傅里叶光学元件或多层超表面堆叠[^4]。更一般地，衍射和光学变换的非局域重叠性对横向尺寸施加了最小限制，对于足够非局域的运算还施加了最小系统厚度[^18] [^19]。在缩小光计算单元物理占地面积的道路上，人们已提出若干方案，例如利用单个散射体实现积分变换[^20]、无序微结构中的多重线性[^21]和非线性[^22]散射，以及基于散射的非线性计算[^23]和可编程多模传播[^24]。然而，如何在单个紧凑光学元件中实现复杂可训练变换同时保持所需连通性的问题在很大程度上仍未被探索。

![图 1：单个 Mie 散射体的光计算概念](imgs/arxiv-2608-21891/img-001-fig1-concept.jpg)

图 1：利用具有可训练多极变换矩阵的单个 Mie 散射体进行光学推断的光计算概念。(a) 相位编码图像被聚焦到 Mie 散射体上，其 T 矩阵耦合入射和散射多极信道。空间分离的探测器收集散射功率并分配预测类别。(b) 可训练参数密度的比较。传统衍射层提供局部可调像素，密度量级为 $1/\lambda^2 \sim k^2$。尺寸为 $a$ 的散射体支持约 $(ka)^2$ 个多极信道和 $4(ka)^4$ 个 T 矩阵成对耦合，对应参数密度提升量级约 $\sim(ka)^2$。（**译者注**：原图注此处公式在 HTML 版中残缺，依上下文补全。）

在本文中，我们探索光学神经网络计算的一种替代方案，其中整个可训练变换由单个尺寸与波长相当的散射体实现，因而工作在 Mie 区域[^25]。多极纳米光子学通过对电磁多极的激发和干涉来控制光学响应[^26]。与将计算分布在多个衍射层中不同，我们用作用在矢量球谐函数多极（VSH）基上的可训练电磁 T 矩阵[^27]来表示光学处理器。该方法的基本原理在图 1(a)中加以说明：输入和输出光信号分别以结构化远场照明和散射辐射的形式表示，而可训练变换则在 T 矩阵形式框架内由单个紧凑散射体实现。所提出的方案将计算运算编码到紧凑物体的模态散射响应中，其中多极基下的信道混合可在单个散射体内发生，其具体形式由结构的对称性和几何形状所决定[^28] [^29]。

近期工作已指出，光计算系统的性能和可扩展性从根本上受到波传播和散射物理的约束。特别是，与空间复杂度和通信信道重叠相关的限制[^10] [^18]，以及光学连通性[^19]，约束了实现给定光学变换或推断任务的系统尺寸。在此背景下，单个散射体相比衍射光学神经网络具有更高密度的可训练参数。事实上，DNN 以典型尺寸小至 $\sim\lambda/2$ 的单个"像素"为特征，其可训练参数密度为每单位面积 $\sim 1/\lambda^{2}$（见图 1(b)）。相比之下，VSH 基下有限散射体的自由参数数量取决于 T 矩阵的自由参数，其按 $\sim n_{\max}^{4}$ 标度，其中 $n_{\max}$ 是多极截断阶数。$n_{\max}\propto ka$ [^30] [^31]，其中 $a$ 是散射体的典型尺寸，$k=2\pi/\lambda$ 是波数（见图 1(b)）。物理上，$n_{\max}^{2}\sim(ka)^{2}$ 决定了可访问的多极信道数量，而 T 矩阵的 $n_{\max}^{4}$ 标度来源于输入和输出信道空间之间的成对耦合[^32] [^33]。因此，层状 DNN 与单个散射体的自由参数数量之比按 $\sim(ka)^{2}$ 标度（详见 Methods Sec. IV.2），对于尺寸与波长相当的粒子 $a\sim\lambda/2$ 已有两个数量级的提升。这为基于紧凑散射体的新型 DNN 架构开辟了一条有前景的途径，这些架构可以以高密度可训练参数实现非平凡的神经形态变换。

在接下来的内容中，我们考虑利用远场和近场中检测到的散射场强度对相位编码 MNIST 图像[^34]进行光学分类任务。我们演示了单个散射体可以被训练以执行非平凡的分类任务，达到与单层人工神经网络相当的测试准确率。我们进一步研究了互易性、无源性和粒子对称性等物理约束如何影响基于 T 矩阵的光学分类器的可达性能。最后，我们展示了一个逆向设计的无吸收电介质散射体，以高准确率实现了分类任务，证明了在单个紧凑光学元件中实现复杂变换的实用可行性。

## II 结果与讨论

### II.1 球面多极表示

![图 2：T 矩阵光计算方案的近场/远场表述与 MNIST 多极编码](imgs/arxiv-2608-21891/img-002-fig2-architecture.jpg)

图 2：(a) 基于 T 矩阵的光计算方案的近场/远场表述。(b) 以球谐模态基编码的 MNIST 数字示例。输入图像编码在投射到透镜上的电场 $x$ 分量的相位中。(c) (b) 中输入场的多极分解振幅。(d) 远场平面中散射场的强度分布。探测器区域以虚线标示。

我们将单个散射体视为一个光学计算单元，在矢量球谐函数基下对入射结构化电磁场执行可训练的线性变换。系统的总体架构如图 2(a)所示。在该系统中，输入信息编码在经过无限薄透镜并聚焦到粒子上的电磁波中。散射体执行输入的处理，系统的输出由一组探测器收集。在本文中，我们以 MNIST 手写数字分类任务来演示该计算单元的工作原理，其中数字图像作为输入。探测器收集散射体近场区域（$kr\sim n_{\max}$）或远场（$kr\gg 1$）中的散射场强度。探测器数量等于类别数 $K$，以建立探测器编号与数字类别之间的一一对应关系。

此处，我们考虑波长为 $\lambda$（$k=2\pi/\lambda$）的单色场。透镜由其数值孔径（NA）表征，该孔径定义了入射光的最大角度 $\theta_{\max}=\arcsin(\mathrm{NA})$。探测器网格的 NA 等于透镜的 NA（为确定起见）。最大照明角决定了输入场的多少横向空间频率能够到达散射体。较大的 $\theta_{\max}$，或等价地较大的 NA，激发更快变化的角向结构，因此需要更大的多极信道集合以实现精确表示。同时，物理上相关的多极数量受粒子尺寸参数 $ka$ 的限制：具有较大 $ka$ 的散射体可以支持更高阶的电和磁多极。因此，截断阶数 $n_{\max}$ 必须选择足够大，以同时解析透镜施加的角向内容和粒子支持的最高多极阶数，其自然标度为 $n_{\max}\sim ka$（加上一个数值安全裕量）。

![图 3：训练与分类性能](imgs/arxiv-2608-21891/img-003-fig3-training-results.jpg)

图 3：(a) MNIST 测试集的混淆矩阵，行和列分别表示真实标签和预测标签（$n_{\max}=20$，$\mathrm{NA}=0.9$，对应 (b) 中的蓝色点）。(b) 基于 T 矩阵的光学分类器在 MNIST 上的测试准确率随最大保留多极阶数 $n_{\max}$ 的变化（$\mathrm{NA}=0.9$）。上轴显示对应的散射体尺寸参数 $a/\lambda$，虚线表示单层人工神经网络的参考准确率，插图展示了训练损失演化。(c) 测试准确率随数值孔径的变化（$n_{\max}=10$）。（**译者注**：原图注此处公式在 HTML 版中残缺，依上下文补全。）

入射场和散射场在矢量球谐函数基下展开为

$$
\mathbf{E}_{\text{inc, sc}}(\mathbf{r})=\sum_{n=1}^{n_{\max}}\sum_{m=-n}^{n}\left[a_{nm}(p_{nm})\,\mathbf{M}^{(1),(3)}_{nm}(k\mathbf{r})+b_{nm}(q_{nm})\,\mathbf{N}^{(1),(3)}_{nm}(k\mathbf{r})\right],
$$

其中"inc"和"sc"下标分别表示入射场和散射场，上标 $(1)$ 和 $(3)$ 分别对应正则（regular）和出射（outgoing）电（$\mathbf{N}_{nm}$）和磁（$\mathbf{M}_{nm}$）矢量球面波函数[^35]。系数 $a_{nm}(p_{nm})$ 和 $b_{nm}(q_{nm})$ 分别表示入射（散射）场的多极含量。总场由入射场和散射场之和给出：

$$
\mathbf{E}(\mathbf{r})=\mathbf{E}_{\mathrm{inc}}(\mathbf{r})+\mathbf{E}_{\mathrm{sc}}(\mathbf{r}).
$$

在我们的表述中，输入物体是一个远场图像，编码为经透镜传输后入射到粒子上的角向场分布。输入图像可以在角向域中用数值孔径锥 $\Omega_{\mathrm{NA}}$ 上定义的复矢量场来表示：在透镜正前方为 $\mathbf{E}_{\mathrm{inp}}^{\infty}(\theta,\phi)$，在透镜正后方半径 $r=f$ 处为 $\mathbf{E}_{\mathrm{inc}}^{\infty}(\theta,\phi)$，其中 $f$ 是焦距。角向场随后被投影到与矢量球谐函数相关联的远场角向部分 $\boldsymbol{\mathcal{A}}_{nm}(\theta,\phi)$ 和 $\boldsymbol{\mathcal{B}}_{nm}(\theta,\phi)$ 上（详见 Methods Sec. IV.1）

$$
\displaystyle a_{nm}
$$

$$
\displaystyle=\int_{\Omega_{\mathrm{NA}}}\mathbf{E}_{\mathrm{inc}}^{\infty}(\theta,\phi)\cdot\boldsymbol{\mathcal{A}}_{nm}^{*}(\theta,\phi)\,d\Omega,
$$
$$
\displaystyle b_{nm}
$$

$$
\displaystyle=\int_{\Omega_{\mathrm{NA}}}\mathbf{E}_{\mathrm{inc}}^{\infty}(\theta,\phi)\cdot\boldsymbol{\mathcal{B}}_{nm}^{*}(\theta,\phi)\,d\Omega,
$$

其中 $d\Omega=\sin\theta\,d\theta\,d\phi$。这些系数定义了输入图像的模态表示。输入图像是标量且线偏振的，角向场可以写为

$$
\mathbf{E}_{\mathrm{inp}}^{\infty}(\theta,\phi)=u(\theta,\phi)\,\hat{\mathbf{e}}_{\mathrm{pol}}(\theta,\phi),
$$

其中 $u(\theta,\phi)$ 是复图像振幅，$\hat{\mathbf{e}}_{\mathrm{pol}}$ 是局部偏振单位矢量。模态系数通过将透镜传输后的对应场 $\mathbf{E}_{\mathrm{inc}}^{\infty}$ 代入上述投影公式 (3)-(4) 来计算。

图 2(b)展示了一个以线偏振角向场分布编码在远场中、并通过正射投影投射到透镜参考球上的 MNIST 数字示例。图像在 $\theta$ 和 $\phi$ 坐标下 $28\times 28$ 个点的网格上编码于电场 $x$ 分量的相位中，即 $\hat{\mathbf{e}}_{\mathrm{pol}}=\mathbf{e}_{x}$ 且 $u=\exp{i \pi\cdot\text{image}_{\text{proj}}}$，其中 $\text{image}_{\text{proj}}$ 编码输入图像的正射投影（见 Methods Sec. IV.1）。输入图像在多极基（球谐函数"肖像"）中的表示如图 2(c)所示，分别给出磁和电振幅系数。对所有样本评估的系数构成了多极表示下的 MNIST 数据集（见 Supplementary Materials Sec. C）。可以注意到，输入图像无法被前几个多极系数完全捕获，需要更高 $n$ 的模态。同时，线偏振激发主要有效地填充了 $|m|$ 较小的模态，这在输入特征维度方面效率不高，但决定了球面多极表示对输入数据的潜在容量。
### II.2 光学分类流程

在所提出的架构中，可训练变换由单个紧凑散射体在 T 矩阵形式化框架内实现。T 矩阵描述了入射多极系数与散射多极系数之间的线性映射 [^35]，从而将光学处理器的计算运算编码进一个紧凑物体的模态散射响应中：

$$
\begin{pmatrix}\mathbf{p}\\
\mathbf{q}\end{pmatrix}=\begin{pmatrix}\mathbf{T}^{11}&\mathbf{T}^{12}\\
\mathbf{T}^{21}&\mathbf{T}^{22}\end{pmatrix}\begin{pmatrix}\mathbf{a}\\
\mathbf{b}\end{pmatrix}.
$$

其中，$\mathbf{a}$、$\mathbf{b}$、$\mathbf{p}$ 和 $\mathbf{q}$ 分别是将系数 $a_{nm}$、$b_{nm}$、$p_{nm}$ 和 $q_{nm}$ 依次堆叠而成的列向量。由于多极展开在 $n_{\max}$ 处截断，T 矩阵一般是一个尺寸为 $2N\times 2N$ 的有限维矩阵，其中 $N=n_{\max}(n_{\max}+2)$ 为展开中保留的多极模态数。因此，$n_{\max}$ 不仅决定了输入数据多极表示的质量，还决定了 T 矩阵中可训练参数的数量，后者大约按 $\sim n_{\max}^{4}$ 标度。这一四次方标度源于两个模态空间之间的密集成对耦合，其中每个空间的维数均按 $n_{\max}^{2}$ 标度。式 (6) 定义了光学网络的中心线性运算（见补充材料 Sec. D），即用于执行分类任务的可训练权重矩阵。

获得散射系数后，散射电磁场可通过多极展开进行重构。在远场中，基于出射矢量球面波函数 $\mathbf{M}_{nm}$ 和 $\mathbf{N}_{nm}$ 的渐近行为 [^35]，散射场取渐近形式 $\mathbf{E}^{\infty}_{\mathrm{sca}}(\theta,\phi)$。

分类信号通过对一组探测器区域 $\Omega_{k}$ 上的散射强度进行积分获得，积分在径向距离 $r_{\mathrm{det}}$ 处执行，对应近场或远场检测体制：

$$
I_{k}=\int_{\Omega_{k}}\left|\mathbf{E}_{\mathrm{sc}}(r_{\mathrm{det}};\theta,\phi)\right|^{2}d\Omega,
$$

其中，$k=1,\dots,K$ 为探测器编号，$K$ 为类别数；对 MNIST 数据集而言，$K=10$。因此，每个探测器在一个预定的角向扇区内收集光学功率。对于远场表述，探测器位置及检测平面上的强度分布如图 2(d) 所示，其中数字 "3" 被正确分类，在所有探测器中对应的强度最高。

另一种方案是在近场区域执行分类：散射场在距隐含散射体表面距离 $\lambda$ 处取值，强度则在满足 $kr=n_{max}+2\pi$ 的球面上对探测器区域 $\Omega_{k}$ 进行积分。

### II.3 训练流程

探测器输出 $\{I_{k}\}$ 被解释为类别分数。对于具有真实标签 $y$ 的样本，用 softmax 交叉熵定义分类损失：

$$
\mathcal{L}_{\mathrm{cls}}=-\log\frac{\exp(I_y)}{\sum_{k=1}^{K}\exp(I_k)}.
$$

可训练参数为 T 矩阵中的容许矩阵元。在本工作中，所有约束均通过对 T 矩阵的参数化和正则化来实现，因此损失函数未显式地加入额外惩罚项。优化流程及物理约束的实现细节见方法部分 Sec. IV.4。

### II.4 训练结果与分类性能

图 3 总结了基于 T 矩阵的光学分类器在 MNIST 数据集上的性能。图 3(a) 给出了 $\mathrm{NA}=0.9$、$n_{\max}=20$ 情形下的混淆矩阵，对应图 3(b) 中的实心蓝色标记。结果表明，训练所得 T 矩阵在绝大多数数字类别间实现了强区分能力，仅存少数非对角误分类。图 3(b) 展示了测试准确率随保留多极阶数 $n_{\max}$（$\mathrm{NA}=0.9$）的变化：随着模态容量的增加，分类性能稳步提升，一旦纳入足够的多极信道，性能开始趋于饱和。虚线参考线表示单层人工神经网络（ANN，详见方法部分 Sec. IV.4）的准确率；插图展示了 $n_{\max}=20$、$\mathrm{NA}=0.9$（由实心蓝色标记指示）情形下优化过程中的训练损失演化。对总场表述（见补充材料 Sec. A）也获得了类似结果。ANN 的自由参数数量约为 $7.8\cdot 10^{3}$，与 $n_{\max}=15$ 时 T 矩阵的自由参数数量（在假设互易性、无源性和轴对称的条件下约为 $5.9\cdot 10^{3}$，见 Sec. II.5）高度吻合。因此，由具有足够丰富多极响应的任意 T 矩阵描述的单个紧凑散射体，即可对结构化光学输入执行非平凡分类任务。

图 3(c) 报告了在固定多极阶数 $n_{\max}=10$ 下分类准确率随数值孔径的变化。所需的多极数量与系统的数值孔径直接相关：较小的数值孔径需要显著更多的角向频率分量，才能捕捉并处理散射体在较小 $\theta_{\max}$ 范围内的特征。因此，同时增大数值孔径和多极模态数量可提升分类性能，而模态容量不足或数值孔径受限则会削弱系统有效区分不同类别的能力。

综合图 3 中的各项结果，保留的多极模态数量与数值孔径都是基于 T 矩阵架构实现可靠光学分类的关键因素。

![图 4：物理约束 T 矩阵的分类性能](imgs/arxiv-2608-21891/img-004-fig4-constraints.jpg)

图 4：(a) 在 $n_{\max}=10$、$\mathrm{NA}=0.5$ 条件下，对满足互易性、无源性和轴对称约束的 T 矩阵在近场和远场表述下训练所得的分类准确率。该图展示了互易性、无源性和轴对称性如何影响电磁约束条件下的可达性能。(b) 将受约束的 T 矩阵分类器与具有相近参数数量的单层 ANN 进行对比，表明物理约束下的多极散射体可实现有竞争力的分类准确率。（**译者注**：原图注此处公式在 HTML 版中残缺，依上下文补全。）
### II.5 物理约束

在光学神经网络的设计中，一个中心问题是：波传播与散射所受的物理约束，如何影响系统所能达到的性能与可扩展性 [^19] [^10]。就单个散射体而言，与无约束的神经网络权重矩阵不同，T 矩阵受到电磁原理的约束 [^36]。在设计并训练基于 T 矩阵的光学分类器时，必须考虑若干关键约束，其中包括互易性、无源性、能量守恒以及对称关系。图 3 中给出的结果虽是在施加这些约束的同时获得的，但当时并未对其作显式讨论；要理解这些约束如何纳入 T 矩阵、又如何影响分类性能，仍然十分重要。

互易性。尽管非互易单散射体的理论与实验实例并不少见 [^37] [^38] [^39]，但在无源线性光学系统的语境下，互易性仍是 T 矩阵形式中的一个基本约束。互易性在耦合信道之间施加了对称关系 [^35]：

$$
T^{kl}_{n,m,n^{\prime},m^{\prime}}=(-1)^{m+m^{\prime}}T^{lk}_{n^{\prime},-m^{\prime},n,-m},
$$

其中 $k,l=1,2$ 分别表示电多极与磁多极信道，$n,m$ 为多极指标。施加互易性约束后，自由参数的数量大约减少一半。当 $n_{\max}$ 足够大时，所得准确率仍可与无约束 T 矩阵相当，因为模型依然保有足够多的可训练自由度。

![图 5：无源性的谱约束效应](imgs/arxiv-2608-21891/img-005-fig5-passivity.jpg)

图 5：(a) 在 $\mathrm{NA}=0.9$ 下，远场表述中对称互易 T 矩阵的准确率随所保留多极阶数的变化，表明更高的模态容量可减小无源性所引入的性能差距。(b) 在 $n_{\max}=20$、$\mathrm{NA}=0.9$ 下，T 矩阵分类器的分类准确率随噪声幅值 $\sigma$ 的变化，对比对称互易无源 T 矩阵与对称互易 T 矩阵。(c) 在由散射矩阵谱范数（spectral norm）$\|\mathbf{T}\|_{2}$ 与 T 矩阵谱熵秩所定义的坐标空间中，所优化 T 矩阵的分布及其准确率。

无源性。无源性进一步约束了容许参数空间，它要求散射功率不得超过入射功率。在 T 矩阵形式中，散射与入射功率相等这一条件，对跃迁算子（transition operator）施加了一个广义幺正性（generalized unitarity，即光学定理）条件。以算子形式，这可写为

$$
\mathbf{T}+\mathbf{T}^{\dagger}+2\,\mathbf{T}^{\dagger}\mathbf{T}=0.
$$

就 S 矩阵而言，其中 $\mathbf{S}=\mathbf{E}+2\mathbf{T}$，该条件可写为 $\mathbf{S}^{\dagger}\mathbf{S}=\mathbf{E}$，且 $\|\mathbf{S}\|_{2}=1$。所需的无源性条件可表述为

$$
\|\mathbf{S}\|_{2}\leq 1,
$$

该式保证提取功率（消光，extinction）等于散射功率与吸收功率之和，且系统不净产生能量。等价地，用模态系数表示时，无源性条件意味着

$$
\|\mathbf{p}\|^{2}+\|\mathbf{q}\|^{2}\leq\|\mathbf{a}\|^{2}+\|\mathbf{b}\|^{2},
$$

这对任意入射场幅值 $(\mathbf{a},\mathbf{b})$ 均成立，其中 $\|\cdot\|$ 表示多极系数的相应功率归一化范数。无源性约束并不减少标称参数数量，但它把优化限制在无源散射体流形上。因此，即便可训练系数的数量保持不变，无源性仍可能降低可达到的准确率。

散射体的轴对称可进一步通过要求 T 矩阵元在 $m\neq m^{\prime}$ 时为零来施加。与前述各项限制相反，该约束会大幅减少自由参数的数量，因为 T 矩阵在 $m$ 上成为块对角（block-diagonal）结构，且仅耦合方位角索引（azimuthal index）相同的模态：

$$
T^{kl}_{n,m,n^{\prime},m^{\prime}}=\delta_{mm^{\prime}}\,T^{kl}_{n,n^{\prime},m,m}.
$$

T 矩阵的这一对称性使独立参数的数量减少，并带来 $\sim n_{\max}^{3}$ 的标度行为。在后续工作中，我们将依赖轴对称散射体设计，以在散射体设计过程中降低计算复杂度，并减少可训练参数的数量。

因此，T 矩阵在名义上庞大的模态耦合空间，被物理约束逐步限制：互易性与对称性减少独立参数的数量，而无源性则限制容许算子谱。更一般地，并非每一组期望的输入-输出变换都能由单一物理结构实现 [^36]。

采用受物理约束 T 矩阵的仿真结果汇总于图 4。面板 (a) 对比了不同物理约束下的分类准确率：从任意 T 矩阵出发，在 $n_{\max}=10$、$\mathrm{NA}=0.5$ 下，于近场与远场两种表述中依次施加互易性、无源性和轴对称。各情形对应的自由参数数量标注在图上方。单独施加互易性对性能的影响很轻微，而无源性则在标称参数数量保持不变的情况下，骤然引起明显的准确率下降。这表明无源性的主要效应并非参数减少，而是施加在散射算子上的谱限制（spectral restriction）：分类器再也无法借助任意放大或非无源模态混合来分离各类别。

图 4 (b) 展示了准确率随可训练参数数量的标度关系，对应于互易且无源的结构（其他约束组合的结果见补充材料 Sec. B）。蓝线对应互易无源系统，橙线对应轴对称情形。两种情况下均改变多极阶数 $n_{\max}$，使自由参数数量随分类器的模态容量一起变化。由于轴对称保持方位角索引 $m$ 不变，对于相同的 $n_{\max}$，轴对称 T 矩阵所含的可训练参数大约少一个数量级。尽管如此，其准确率的标度行为与 ANN 基线相当，即便在参数数量明显更少的情况下仍能保持竞争力。这里，单层 ANN 被实现为一个线性分类器，并以类似方式训练：采用 softmax 交叉熵损失，并屏蔽随机子集的权重，以考察性能对参数数量的依赖。图 4 (b) 的插图展示了 T 矩阵参数量随 $n_{\max}$ 的相应标度关系。

无源性导致的准确率下降这一效应，依我们之见，值得更详细的讨论。图 5 (a) 展示了在远场表述下、具有轴对称的互易结构，其准确率随所保留多极阶数的变化。对比凸显出：尽管可训练参数数量与互易非无源情形相同，无源性仍导致准确率显著下降。这一行为凸显了无源性作为一种谱约束的角色，并表明性能损失不能仅由参数量来解释。

在非无源模型中，训练过程可以利用 T 矩阵较大的奇异值，来放大多极特征空间中的类别分离方向。而在无源模型中，相应的散射矩阵必须满足 $\|\mathbf{S}\|_{2}\leq 1$，因此分类器无法在任一出射信道中增大光学功率。这一区别也提示：无源模型可能对训练过程的细节更为敏感。此外，该上界限制了探测器强度的量级，进而也限制了在固定入射场下的分类间隔。这对物理神经网络尤其重要，因为在探测器处的场振幅平方可能很小。在这种情况下，由此产生的交叉熵损失上界以及减小后的梯度，可能使样本在有限时间优化期间难以被分隔到决策边界两侧（见补充材料 Sec. E）。关于采用谱归一化（spectral normalization）的 Lipschitz 约束网络的相关研究，报道了有竞争力的准确率，并且在某些情况下鲁棒性有所提升 [^40]。然而在实践中，要达到这样的性能需要精细的训练设计，包括合适的数据集归一化，以产生量级适合交叉熵优化的 logits。另一种做法是引入 softmax 温度 $\tau$ [^41] 来控制这一量级。损失通过 $m/\tau$ 依赖于分类间隔 $m$，因此取 $\tau<1$ 会增大有效间隔，并强化由给定物理强度差异所提供的训练信号。因此，温度可以在一定程度上补偿由有界光学增益所施加的优化惩罚。

与此同时，有界增益抑制了扰动的放大。为了直接检验这一正则化效应，我们在推理阶段向训练好的 T 矩阵加入复高斯扰动：

$$
\mathbf{T}_{\text{noisy}}=\mathbf{T}+\sigma\cdot\gamma\cdot\mathbf{N},\quad\mathbf{N}\sim\mathcal{CN}(0,1)
$$

其中 $\sigma$ 为无量纲噪声幅值，$\mathbf{N}$ 是一个由独立同分布（i.i.d.）复高斯样本构成的矩阵。缩放因子 $\gamma=\frac{\|T\|_{F}}{\sqrt{N}}$ 由训练所得矩阵的归一化弗罗贝尼乌斯范数（Frobenius norm）确定，从而使扰动幅值与 T 矩阵元素的典型量级成正比。图 5 (b) 在 $n_{\max}=20$、$\mathrm{NA}=0.9$ 下，对比了在训练时施加与不施加无源性约束的轴对称互易 T 矩阵。可以观察到，与无约束模型相比，无源 T 矩阵模型表现出更强的抗噪鲁棒性，这可归因于无源性约束的正则化效应：它限制了 T 矩阵的谱范数，从而防止对扰动过度放大。

最后，我们在图 5 (c) 中，以谱范数 $\|\mathbf{T}\|_{2}$ 与归一化有效秩（effective rank）为坐标，汇总了所有优化得到的 T 矩阵解

$$
r_{\mathrm{eff}}=\frac{\exp\left(-\sum_{i}\tilde{s}_{i}\log\tilde{s}_{i}\right)}{\mathrm{rank}(\mathbf{T})},\qquad\tilde{s}_{i}=\frac{s_{i}}{\sum_{j}s_{j}},
$$

其中 $s_{i}$ 为 $\mathbf{T}$ 的奇异值。量 $r_{\mathrm{eff}}$ 估计了被训练所得算子有效利用的奇异散射信道所占的比例。接近于 1 的取值对应宽奇异值谱，此时许多信道以相当的权重共同贡献；而较低的取值则表明，该变换由数量较少、增益相对较高的信道所主导。这一量揭示了标称参数量与实际上被有效利用的散射信道之间的区别，从而说明：较大的 T 矩阵本身并不必然意味着成比例地大的信息容量 [^42]。$\mathbf{T}$ 的谱范数本身并不是一个完整的无源性判据，因为无源性是通过 $\|\mathbf{S}\|_{2}\leq 1$ 施加在 $\mathbf{S}=\mathbf{I}+2\mathbf{T}$ 上的。尽管如此，$\|\mathbf{T}\|_{2}>1$ 与无源性不相容，而 $\|\mathbf{T}\|_{2}\leq 1$ 只是无源行为的一个必要而非充分指标。

在所有类型的解中，准确率（以图 5(c) 中圆圈的大小表示）都随多极数目的增加、从 $n_{\max}=5$ 提升到 $n_{\max}=20$（以灰色填充颜色表示）而增长，这与前文已讨论的情况一致；而且即便只使用较少多极模态，无约束解与互易非无源解也能达到较高的准确率。这些解占据较大的 $\|\mathbf{T}\|_{2}$ 取值区域，而无源解则被限制在低范数区域。有效秩的趋势显示：无约束模型用尽所有可用信道，而无源分类器与轴对称无源分类器则倾向于在模态基增大时使用相对更少的有效奇异信道。

总而言之，图 5 揭示了两种不同的机制：无约束模型通过信道放大来改进分类，而无源模型则以部分准确率为代价，换取有界增益、物理容许性（physical admissibility），以及对参数噪声的增强鲁棒性。

### II.6 物理散射体设计

![图 6：物理散射体的逆向设计](imgs/arxiv-2608-21891/img-006-fig6-particle-design.jpg)

图 6：(a) 轴对称像素化粒子的参数化，其可训练的相对介电常数分布沿径向坐标 $r$ 与极角 $\theta$ 离散化，每个像素受 $\varepsilon_{\min}\leq\varepsilon\leq\varepsilon_{\max}$ 约束。(b) 优化所得像素化粒子的分类准确率，与互易、无源、轴对称 T 矩阵相比，随粒子尺寸参数 $ka$ 及相应的多极截断阶数 $n_{\max}$ 的变化。(c) 对若干代表性粒子尺寸所得的优化介电常数分布。(d) 测试准确率随 $ka$ 在所选谐振解附近的变化。水平标记及数值给出在 $ka=7$、$10$、$15$、$20$ 附近达到的最高准确率，而水平箭头及相应数值表示各共振的半高全宽（FWHM）。（**译者注**：原图注 (d) 中 "as a function of … in the vicinity of the selected resonant solutions" 处的自变量在 HTML 版中缺失，依上下文补全为随粒子尺寸参数 $ka$ 在谐振解附近变化。）

上述结果表明，互易性、无源性和轴对称仍为有意义的光学分类保留了足够的模态容量。然而，这些约束只是物理可实现性的必要条件：一个满足这些条件的任意 T 矩阵，未必对应于具有可实现的材料参数空间分布的散射体。尤其地，T 矩阵系数数目庞大，并不意味着存在等量的、可独立控制的材料参数——而后者同时影响所有模态耦合。因此，我们从算子层面的描述推进到对非均匀介电粒子的直接设计，并考察这样的结构能在多大程度上逼近优化所得、受物理约束 T 矩阵的性能。

粒子设计及其相应的分类结果汇总于图 6。这里我们将粒子几何形状限制为轴对称，从而减少可训练参数并简化优化。如图 6 (a) 所示，轴对称粒子在径向与极向被离散化为像素。每个像素被赋予一个受 $\varepsilon_{\min}$ 与 $\varepsilon_{\max}$ 约束的可训练相对介电常数。在这一特定情形中，吸收损耗设为零，故 $\operatorname{Im}\varepsilon=0$ 且 $\operatorname{Re}\varepsilon\geq 1$。优化细节见方法节 Sec. IV.4。

像素化粒子的 T 矩阵采用不变嵌入 T 矩阵方法（IITMM）计算，其计算流程与相关方程见方法节 Sec. IV.3。IITMM 是一种用于计算非均匀粒子 T 矩阵的方法。对于轴对称结构，该方法尤为高效，在此类情形下可提供显著的计算加速 [^43] [^44] [^31]。

图 6 (b) 将优化所得像素化粒子的分类准确率，与带有互易、无源和轴对称约束的任意 T 矩阵进行对比（对称轴与 $z$ 轴对齐）。横轴将粒子尺寸参数 $ka$ 与相应的多极截断阶数 $n_{\max}$（$n_{\max}\approx ka$）关联起来。像素化实现遵循与理想受约束算子相同的大体趋势：随着粒子变大、可用的多极信道增多，准确率随之提升。尽管在所考察的范围内，直接优化所得的材料分布略低于 T 矩阵模型，但相对较小的差距表明：算子层面性能的相当一部分可以在一个空间可实现的散射体中得以保留。在这些仿真中，径向与极向的像素数分别设为 $N_{r}=ka\cdot 5$ 与 $N_{\theta}=60$，经验证这足以使分类准确率收敛。对每一个 $ka$ 取值，T 矩阵均以 $n_{\max}=ka+5$ 的多极截断阶数计算，这提供了足够的评估精度，并考虑到了矩阵元幅值的指数衰减特性。

若干粒子尺寸下优化所得介电常数分布的示例见图 6 (c)。所得结构具有强非均匀性，同时利用了介电常数在径向与角向上的变化，这表明分类依赖于多个共振信道之间的协同耦合，而非单一的常规 Mie 共振。图 6 (d) 进一步显示，测试准确率随粒子尺寸呈非单调变化，并在 $ka=7$、$10$、$15$、$20$ 附近呈现窄共振极大，准确率在这些参数处从约 $0.51$ 提升到 $0.84$。与此同时，只有当材料分布与尺寸参数共同实现有利的多极响应时，才能在约 $\delta\lambda/\lambda\approx 2.1\cdot 10^{-2}$ 的极窄光谱范围内获得较高的分类准确率。超出该谱带，准确率便降到不足的值。

尽管本文所考察的精细像素化几何在光学或微波频段直接制造与实现起来较为困难，但它并非意图作为一个可制造落地的设计。更确切地说，它是一项原理验证，表明一个具备分类所需功能的 T 矩阵，可以由一个具有现实材料参数的有限无源物体产生。双光子聚合（two-photon polymerization）的进展，已使亚波长尺度特征的复杂三维光子结构的制造成为可能 [^45] [^46]，其中包括逆向设计的体散射系统 [^47]。在此背景下，原则上可以利用更面向制造的几何结构来逼近目标模态响应，这些结构包括在 T 矩阵框架内优化得到的复合散射体排布 [^48] [^49]、多层及核壳结构粒子（core-shell particles）[^50]、具有定制化多极响应的逆向设计谐振器 [^51] [^52]，或体素 [^53]。
## III 结论与展望

所提架构的一个优势在于，将密集的多对多模态变换集中于单个有限散射体之中，其自由参数密度以 $\sim(ka)^{2}$ 的因子超越传统层状衍射元件；对于尺寸与波长相当的散射体，这可实现两个数量级的提升。层状结构参数密度有限的缺陷虽可经由非局域耦合超表面[^33]潜在克服，但单个散射体直接提供了高效解。然而，通信信道受限的问题并未就此解决，因为信道空间以 $\sim(ka)^{2}$ 标度[^32]。尽管如此，所提几何结构的一大优势在于，全部计算均可在近场区域内完成，而该区域的信道数量可显著多于远场。这开辟了一条在集成光子系统界面处进行光计算的途径，使得预处理后的光学数据可直接耦合到片上光子电路。

沿着同样的思路，应当指出，将可训练变换集中于单个散射体并未消除完整光学系统的纵向空间需求。相位编码图像首先必须在有限孔径上制备并聚焦到粒子上，因此图像平面或空间光调制器与散射体之间的传播仍然必要。同样，远场读出需要收集光学系统或一段传播距离，尽管近场表述可以用直接耦合到探测器或集成光子电路的方式替代该输出路径。因此，本架构主要减少的是可训练变换本身所占的体积；它并未规避适用于整个输入-处理器-输出系统的、基于衍射与通信的厚度下界[^18]。

总之，本工作证明了单个紧凑散射体可被训练以在结构化输入上执行非平凡的光学分类任务。T 矩阵形式体系为描述可训练变换和施加物理约束（包括互易性、无源性和对称性）提供了自然框架。结果表明，即使在这些约束下，T 矩阵仍保留足够的模态容量以达到有竞争力的分类准确率。此外，我们证明了物理可实现的非均匀介电粒子可以逼近优化后 T 矩阵的性能，展示了在实际中实现此类光学分类器的可行性。本工作为基于单散射体架构设计紧凑高效的光学神经网络开辟了新途径。

## IV 方法

### IV.1 入射多极系数推导

通过理想透镜的场可表示为[^54]：

$$
\mathbf{E}^{\infty}_{\text{inc}}(\theta,\phi)=\left[(\mathbf{E}^{\infty}_{\text{inp}}\cdot\mathbf{n}_{\phi})\mathbf{n}_{\phi}+(\mathbf{E}^{\infty}_{\text{inp}}\cdot\mathbf{n}_{\rho})\mathbf{n}_{\theta}\right](\cos\theta)^{1/2},
$$

其中 $\mathbf{n}_{\phi}=(-\sin{\phi},\cos{\phi},0)$，$\mathbf{n}_{\rho}=(\cos{\phi},\sin{\phi},0)$。$\mathbf{E}^{\infty}_{\text{inp}}$ 是输入平面中的编码场，在我们的情形中即为图像在透镜上的正射投影（见图 2），其编码方式为将图像信息写入场的仅非零 $x$ 分量的相位中：

$$
\text{image}_{\text{proj}}(\theta,\phi)=\text{image}\left(\frac{\tan(\pi- \theta)}{\tan\theta_{\text{max}}}\begin{pmatrix}-\sin\phi\\
\cos\phi\end{pmatrix}\right),
$$

其中 image 是以笛卡尔坐标给出的输入图像，$\Theta_{\text{max}}$ 是由透镜数值孔径定义的最大角度，且：

$$
\mathbf{E}^{\infty}_{\text{inp}}=\mathbf{e}_{x}u(\theta,\phi),\quad u(\theta,\phi)=\exp{i \pi\text{image}_{\text{proj}}}.
$$

焦场的角谱表示由透镜参考球上远场的角向表示给出[^54]：

$$
\mathbf{E}_{\text{inc}}=\gamma\int_{0}^{\theta_{\max}}\!\!\!\!\int_{0}^{2\pi}\mathbf{E}^{\infty}_{\text{inc}}(\theta,\phi)\text{PW}(\theta,\phi)d\Omega,
$$

其中 $d\Omega=\sin\theta\,d\phi\,d\theta$，$\theta_{max}$ 是由透镜数值孔径定义的最大角度，$\gamma=-\frac{ikfe^{-ikf}}{2\pi}$，$f$ 为焦距，$\text{PW}(\theta,\phi)=e^{ikz\cos\theta+ik\rho\sin\theta\cos(\phi- \varphi)}=e^{ik_{x}x+ik_{y}y+ik_{z}z}$。

由于平面波的多极系数 $[a/b]^{\text{PW}}_{mn}(\mathbf{E}^{\infty}_{\text{inc}},\theta,\phi)$ 已知[^35]：

$$
\displaystyle a^{\text{PW}}_{mn}(\theta,\phi)=i\beta_{m,n}\mathbf{E}^{\infty}_{\text{inc}}(\theta,\phi)\cdot\mathbf{C}^{*}_{mn}(\theta)e^{-im\phi},
$$

$$
\displaystyle b^{\text{PW}}_{mn}(\theta,\phi)=\beta_{m,n}\mathbf{E}^{\infty}_{\text{inc}}(\theta,\phi)\cdot\mathbf{B}^{*}_{mn}(\theta)e^{-im\phi},
$$

其中 $\beta_{m,n}=4\pi(-1)^{m}i^{n-1}\sqrt{(2n+1)/(4\pi n(n+1))}$，$\mathbf{C}_{mn}(\theta)$ 和 $\mathbf{B}_{mn}(\theta)$ 分别是磁多极和电多极的角向部分[^35]。入射场可通过多极展开表示为：

$$
\mathbf{E}_{\text{inc}}=\gamma\iint\sum_{m,n}[a^{\text{PW}}_{mn}\mathbf{M}^{(1)}_{mn}+b^{\text{PW}}_{mn}\mathbf{N}^{(1)}_{mn}]d\Omega,
$$

其中 $\mathbf{M}^{(1)}_{mn}$ 和 $\mathbf{N}^{(1)}_{mn}$ 是正则矢量球面波函数[^35]。最后，交换求和与积分的顺序，得到聚焦入射场的多极分解：

$$
\mathbf{E}_{\text{inc}}=\sum_{n=1}^{\infty}\sum_{m=-n}^{n}\left[a_{mn}\mathbf{M}^{(1)}_{mn}(k\mathbf{r})+b_{mn}\mathbf{N}^{(1)}_{mn}(k\mathbf{r})\right]
$$

系数 $[a/b]_{mn}$ 的积分表达式为：

$$
[a/b]_{mn}=\gamma\int_{0}^{\theta_{\max}}\!\!\!\!\int_{0}^{2\pi}[a/b]^{\text{PW}}_{mn}(\theta,\phi)d\Omega.
$$

由此得到公式 (3) 和 (4) 的最终表达式：

$$
\displaystyle\boldsymbol{\mathcal{A}}^{*}_{mn}(\theta,\phi)=i\gamma\beta_{m,n}\mathbf{C}^{*}_{mn}(\theta)e^{-im\phi},
$$

$$
\displaystyle\boldsymbol{\mathcal{B}}^{*}_{mn}(\theta,\phi)=\gamma\beta_{m,n}\mathbf{B}^{*}_{mn}(\theta)e^{-im\phi}.
$$

### IV.2 参数密度

对于固定的参考面积 $A$（取为散射体的投影面积和衍射层的物理面积），我们估计 T 矩阵表示和衍射层的参数数量与参数密度的标度。此处，$a$ 为粒子半径，$k$ 为波数，$\lambda$ 为波长。

#### IV.2.1 T 矩阵的参数估计

无约束 T 矩阵（模态耦合系数）的参数数量由矩阵维度决定，而矩阵维度由保留的最大多极阶数 $n_{\max}$ 设定：

$$
N_{T}\sim[2n_{\max}(n_{\max}+2)]^{2}\sim 4n_{\max}^{4}
$$

相关的特征长度尺度为粒子半径 $a$，最小标度要求为：

$$
n_{\max}\sim ka
$$

因此，参数数量关于 $ka$ 具有以下渐近标度：

$$
N_{T}\sim 4(ka)^{4}
$$

对于固定面积 $A=\pi a^{2}$，T 矩阵的参数数量可写为：

$$
N_{T}\sim 4\left(\frac{2\pi a}{\lambda}\right)^{4}\sim 64\pi^{4}\left(\frac{a^{2}}{\lambda^{2}}\right)^{2}\sim 64\pi^{2}\frac{A^{2}}{\lambda^{4}}
$$

T 矩阵表示对应的体参数密度为：

$$
\rho_{T}\sim\frac{N_{T}}{(4/3)\pi a^{3}}\sim\frac{3}{\pi a^{3}}(ka)^{4}\sim\frac{48\pi^{3}a}{\lambda^{4}}
$$

#### IV.2.2 衍射层的参数估计

衍射层的特征长度尺度为其周期 $d$，取为：

$$
d\sim\frac{\lambda}{2}\cdot\frac{1}{\alpha}
$$

此处，$\alpha$ 是引入的无量纲因子，用于描述 $d$ 可以小于 $\lambda/2$ 的超表面。衍射层的参数数量则为：

$$
N_{dif}\sim\frac{A}{d^{2}}\sim\frac{4A}{\lambda^{2}}\alpha^{2}
$$

以 $ka$ 表示（利用 $A=\pi a^{2}$），参数数量具有以下渐近标度：

$$
N_{dif}\sim\frac{4\pi a^{2}}{\lambda^{2}}\alpha^{2}\sim\frac{\alpha^{2}}{\pi}(ka)^{2}
$$

衍射层对应的面参数密度为：

$$
\rho_{dif}\sim\frac{N_{dif}}{A}\sim\frac{4}{\lambda^{2}}\alpha^{2}
$$

### IV.3 IITMM

我们使用不变嵌入 T 矩阵方法（IITMM）[^44]计算非均匀粒子的 T 矩阵。在 IITMM 表述中，T 矩阵的径向演化由矩阵 $U_{mm^{\prime}nn^{\prime}}(r)$ 决定，其矩阵元包含在各半径 $r$ 处粒子介电常数分布上的角向积分。对于具有分段常数角向介电常数的像素化粒子，这些角向积分可解析求解，从而避免在每个径向步进行数值计算。遵循文献 [^55] 的方法，我们对角向介电常数剖面采用勒让德展开。

具体地，我们写

$$
\displaystyle u(r,\theta)=\varepsilon(r,\theta)-1=\sum_{p=0}^{\infty}u_{p}(r)P_{p}(\cos\theta),
$$

$$
\displaystyle\frac{u(r,\theta)}{\varepsilon(r,\theta)}=\sum_{p=0}^{\infty}\widetilde{u}_{p}(r)P_{p}(\cos\theta),
$$

其中 $P_{p}$ 表示 $p$ 阶勒让德多项式。

对于轴对称粒子，所得矩阵具有块结构

$$
U_{mm^{\prime}nn^{\prime}}(r)=\frac{k^{2}r^{2}}{2}\delta_{mm^{\prime}}\begin{pmatrix}U^{11}_{mnn^{\prime}}(r)&-U^{12}_{mnn^{\prime}}(r)&0\\
U^{12}_{mnn^{\prime}}(r)&U^{11}_{mnn^{\prime}}(r)&0\\
0&0&U^{33}_{mnn^{\prime}}(r)\end{pmatrix}.
$$

其非零分量可由勒让德系数直接计算为

$$
\displaystyle U^{11}_{mnn^{\prime}}=-2(-1)^{m}\gamma_{nn^{\prime}}\sum_{p=0}^{\infty}u_{p}\left[1-\bigl(n+n^{\prime}+p\bmod 2\bigr)\right]C^{npn^{\prime}}_{m\,0\,-m}C^{npn^{\prime}}_{1\,0\,-1},
$$

$$
\displaystyle U^{12}_{mnn^{\prime}}=-2i(-1)^{m}\gamma_{nn^{\prime}}\sum_{p=0}^{\infty}u_{p}\bigl(n+n^{\prime}+p\bmod 2\bigr)C^{npn^{\prime}}_{m\,0\,-m}C^{npn^{\prime}}_{1\,0\,-1},
$$

$$
\displaystyle U^{33}_{mnn^{\prime}}=2(-1)^{m}\gamma_{nn^{\prime}}\sum_{p=0}^{\infty}\widetilde{u}_{p}C^{npn^{\prime}}_{0\,0\,0}C^{npn^{\prime}}_{m\,0\,-m}.
$$

其中 $\gamma_{nn^{\prime}}=\sqrt{(2n+1)(2n^{\prime}+1)}$，$C^{j_{1}j_{2}j_{3}}_{m_{1}m_{2}m_{3}}$ 表示相应的 Wigner 3j 符号。

对于占据 $\theta_{1}<\theta<\theta_{2}$ 且具有相对介电常数 $\varepsilon$ 的单个角向像素，其对勒让德系数的贡献为

$$
u_{p}=(\varepsilon-1)w_{p},\qquad\widetilde{u}_{p}=\left(1-\frac{1}{\varepsilon}\right)w_{p},
$$

其中

$$
w_{p}=\begin{cases}\dfrac{1}{2}\left[P_{0}(\cos\theta_{1})-P_{0}(\cos\theta_{2})\right],&p=0,\\
\dfrac{1}{2}\left[P_{p-1}(\cos\theta_{2})-P_{p+1}(\cos\theta_{2})-P_{p-1}(\cos\theta_{1})+P_{p+1}(\cos\theta_{1})\right],&p\geq 1.\end{cases}
$$

因此，IITMM 所需的角向积分可对每个像素解析求得，并对任意的分段常数角向介电常数剖面线性组装。

### IV.4 优化流程

##### T 矩阵优化。

T 矩阵直接关于公式 (8) 的分类目标进行优化，从随机复值初始化开始。对于每个批次，入射多极系数 $(\mathbf{a},\mathbf{b})$ 由当前 T 矩阵按公式 (6) 进行变换，所得探测器功率作为类别分数使用。交叉熵损失对可训练的复值 T 矩阵参数求导，使用 AdamW 梯度优化器更新参数。标准 MNIST 训练集划分为 $55\,000$ 个训练样本和 $5\,000$ 个验证样本，官方 $10\,000$ 样本测试集仅用于最终评估。

不同的物理约束通过限制容许 T 矩阵（而非修改分类损失）的方式纳入同一优化流程。对于无约束模型，独立复值矩阵元被直接优化。互易性和几何对称性通过 T 矩阵的参数化施加，使得仅独立矩阵元被视为可训练变量，其余矩阵元由相应的对称关系重构。无源性通过在优化过程中将重构的散射矩阵 $\mathbf{S}$ 投影到满足 $\|\mathbf{S}\|_{2}\leq 1$ 的单位谱范数球上来强制。该投影通过对 $\mathbf{S}$ 进行奇异值分解并限制超过 1 的奇异值来实现。

T 矩阵模型优化了约 $10^{2}$ epochs，使用量级为 $10^{2}$ 的批大小，学习率在 $10^{-4}$ 到 $10^{-3}$ 范围内。

##### 像素化粒子的直接优化。

对于物理可实现的粒子，优化直接在材料分布空间中进行，而非先优化 T 矩阵再拟合粒子。可训练变量是构成轴对称粒子的像素的相对介电常数值 $\varepsilon(r,\theta)$。对于每次前向评估，使用第 IV.3 节描述的 IITMM 计算当前介电常数分布对应的 T 矩阵。该 T 矩阵随后在完全相同的光学分类流水线中使用，以获取探测器信号和交叉熵损失。由于 T 矩阵计算对材料参数可微，分类损失的梯度通过 IITMM 计算直接传播到介电常数像素。对于本文考虑的无吸收粒子，$\operatorname{Im}\varepsilon=0$，$\operatorname{Re}\varepsilon$ 受约束于容许范围 $[1;+\infty)$。

直接粒子优化在计算上开销更大，因为粒子 T 矩阵在每次前向传播中都需要重新计算。相应地，这些优化进行了约 $10^{2}$ epochs，使用量级为 $10^{3}$ 样本的批次。

##### 人工神经网络。

对于 ANN 训练优化，使用 Adam 优化器[^56]，学习率量级为 $10^{-4}$，批大小 $256$，共 50 epochs。训练划分与 T 矩阵和像素粒子优化采用类似的划分。

## 致谢

作者感谢 Andrey Bogdanov 和 Alexey Shcherbakov。

## 资助

本工作得到联邦学术领导计划「Priority 2030」资助。
## 作者贡献

V.K. 贡献了方法、软件、形式分析、调查研究、可视化、概念化及撰写原稿。V.I. 贡献了方法、软件、形式分析、调查研究、可视化、概念化及撰写原稿。C.D.A. 贡献了概念化、撰写-审阅与编辑。M.P. 贡献了概念化、方法、软件、形式分析、可视化、撰写原稿及指导。全体作者共同讨论结果并审阅了稿件。

## 参考文献

[^1]: A. Momeni, B. Rahmani, B. Scellier, L. G. Wright, P. L. McMahon, C. C. Wanjura, Y. Li, A. Skalli, N. G. Berloff, T. Onodera, et al. (2025) Training of physical neural networks. Nature 645 (8079), pp. 53–61.

[^2]: Y. Li and F. Monticone (2024) Exploring the role of metamaterials in achieving advantage in optical computing. Nature Computational Science 4 (8), pp. 545–548.

[^3]: A. Silva, F. Monticone, G. Castaldi, V. Galdi, A. Alu, and N. Engheta (2014) Performing Mathematical Operations with Metamaterials. Science 343 (6167), pp. 160–163.

[^4]: J. Hu, D. Mengu, D. C. Tzarouchis, B. Edwards, N. Engheta, and A. Ozcan (2024) Diffractive optical computing in free space. Nature Communications 15 (1), pp. 1525.

[^5]: B. J. Shastri, A. N. Tait, T. Ferreira de Lima, W. H. Pernice, H. Bhaskaran, C. D. Wright, and P. R. Prucnal (2021) Photonics for artificial intelligence and neuromorphic computing. Nature Photonics 15 (2), pp. 102–114.

[^6]: J. W. Goodman (1988) Introduction to Fourier optics. Reissued edition, McGraw-Hill physical and quantum electronics series, McGraw-Hill, New York.

[^7]: K. Wagner and D. Psaltis (1987) Multilayer optical learning networks. Applied Optics 26 (23), pp. 5061.

[^8]: X. Lin, Y. Rivenson, N. T. Yardimci, M. Veli, Y. Luo, M. Jarrahi, and A. Ozcan (2018) All-optical machine learning using diffractive deep neural networks. Science 361 (6406), pp. 1004–1008.

[^9]: T. X. Hoang, A. Nussupbekov, J. Ji, D. Leykam, J. G. Rivas, and Y. Kivshar (2026) Mie-tronics supermodes and symmetry breaking in nonlocal metasurfaces. Physical Review Research 8 (3), pp. 033076.

[^10]: D. A. B. Miller (2000) Communicating with waves between volumes: evaluating orthogonal spatial channels and limits on coupling strengths. Applied Optics 39 (11), pp. 1681.

[^11]: D. Mengu, Y. Luo, Y. Rivenson, and A. Ozcan (2020) Analysis of Diffractive Optical Neural Networks and Their Integration With Electronic Neural Networks. IEEE Journal of Selected Topics in Quantum Electronics 26 (1), pp. 1–14.

[^12]: Y. Sun, M. Dong, M. Yu, X. Liu, and L. Zhu (2023) Review of diffractive deep neural networks. Journal of the Optical Society of America B 40 (11), pp. 2951.

[^13]: T. Zhou, X. Lin, J. Wu, Y. Chen, H. Xie, Y. Li, J. Fan, H. Wu, L. Fang, and Q. Dai (2021) Large-scale neuromorphic optoelectronic computing with a reconfigurable diffractive processing unit. Nature Photonics 15 (5), pp. 367–373.

[^14]: Y. Luo, Y. Zhao, J. Li, E. Çetintaş, Y. Rivenson, M. Jarrahi, and A. Ozcan (2022) Computational imaging without a computer: seeing through random diffusers at the speed of light. eLight 2 (1), pp. 4.

[^15]: Y. Li, J. Li, Y. Zhao, T. Gan, J. Hu, M. Jarrahi, and A. Ozcan (2023) Universal Polarization Transformations: Spatial Programming of Polarization Scattering Matrices Using a Deep Learning‐Designed Diffractive Polarization Transformer. Advanced Materials 35 (51), pp. 2303395.

[^16]: Y. Hu, H. Chi, and H. Duan (2026) Metaoptics merging computational optics and optical computing toward intelligent visual perception. Science Advances 12 (1), pp. eaea8941.

[^17]: Y. Shu, L. Sun, Y. Li, T. Fu, Y. Zhang, R. Wu, W. Gu, L. Li, F. Wang, X. Yuan, and J. Zhang (2026) All-optical object classification using an edge-detecting spin-differential diffractive network. Optics Express 34 (3), pp. 3494.

[^18]: D. A. B. Miller (2023) Why Optics Needs Thickness. Science 379 (6627), pp. 41–45.

[^19]: Y. Li and F. Monticone (2025) The spatial complexity of optical computing: toward space-efficient design. Nature Communications 16 (1), pp. 8588.

[^20]: H. Goh and A. Alu (2022) Nonlocal Scatterer for Compact Wave-Based Analog Computing. Physical Review Letters 128 (7), pp. 073201.

[^21]: X. Luo, Q. Song, W. Cai, L. Chen, E. Yang, H. Wang, Z. Sun, Y. Hu, J. K. W. Yang, and H. Duan (2026) Volumetric Optical Scattering Neural Networks. arXiv preprint arXiv:2605.13177.

[^22]: H. Wang, J. Hu, A. Morandi, A. Nardi, F. Xia, X. Li, R. Savo, Q. Liu, R. Grange, and S. Gigan (2024) Large-scale photonic computing with nonlinear disordered media. Nature Computational Science 4 (6), pp. 429–439.

[^23]: C. C. Wanjura and F. Marquardt (2024) Fully nonlinear neuromorphic computing with linear wave scattering. Nature Physics 20 (9), pp. 1434–1440.

[^24]: T. Onodera, M. M. Stein, B. A. Ash, M. M. Sohoni, M. Bosch, R. Yanagimoto, M. Jankowski, T. P. McKenna, T. Wang, G. Shvets, et al. (2026) Arbitrary control over multimode wave propagation for machine learning. Nature Physics 22 (1), pp. 164–171.

[^25]: G. Mie (1908) Beiträge zur Optik trüber Medien, speziell kolloidaler Metallösungen. Annalen der Physik 330 (3), pp. 377–445.

[^26]: W. Liu and Y. S. Kivshar (2017) Multipolar interference effects in nanophotonics. Philosophical transactions. Series A, Mathematical, physical, and engineering sciences 375 (2090), pp. 20160317.

[^27]: M. I. Mishchenko, L. D. Travis, and D. W. Mackowski (1996) T-matrix computations of light scattering by nonspherical particles: a review. Journal of Quantitative Spectroscopy and Radiative Transfer 55 (5), pp. 535–575.

[^28]: S. Gladishev, K. Frizyuk, and A. Bogdanov (2020) Symmetry analysis and multipole classification of eigenmodes in electromagnetic resonators for engineering their optical properties. Physical Review B 102 (7), pp. 75103.

[^29]: M. Poleva, K. Frizyuk, K. Baryshnikova, A. Evlyukhin, M. Petrov, and A. Bogdanov (2023) Multipolar theory of bianisotropic response of meta-atoms. Physical Review B 107 (4), pp. L041304.

[^30]: W. J. Wiscombe (1980) Improved Mie scattering algorithms. Applied Optics 19 (9), pp. 1505.

[^31]: Y. Zhang, J. Ding, P. Yang, and R. L. Panetta (2022) Vector spherical wave function truncation in the invariant imbedding T-matrix method. Optics Express 30 (17), pp. 30020.

[^32]: D. A. Miller, Z. Kuang, and O. D. Miller (2025) Tunnelling escape of waves. Nature Photonics 19 (3), pp. 284–290.

[^33]: A. Overvig and F. Monticone (2025) Nonlocal metasurfaces: universal modal maps governed by a nonlocal generalized Snell's law. Nanophotonics 14 (23), pp. 3851–3860.

[^34]: Y. LeCun, L. Bottou, Y. Bengio, and P. Haffner (1998) Gradient-based learning applied to document recognition. Proceedings of the IEEE 86 (11), pp. 2278–2324.

[^35]: M. I. Mishchenko, L. D. Travis, and A. A. Lacis (2002) Scattering, absorption, and emission of light by small particles. Cambridge university press.

[^36]: S. Molesky, P. Chao, J. Mohajan, W. Reinhart, H. Chi, and A. W. Rodriguez (2022) T-operator limits on optical communication: metaoptics, computation, and input-output transformations. Physical Review Research 4 (1), pp. 013020.

[^37]: H. Goh, A. Krasnok, and A. Alù (2024) Nonreciprocal Scattering and Unidirectional Cloaking in Nonlinear Nanoantennas. Nanophotonics 13 (18), pp. 3347–3353.

[^38]: D. L. Sounas, C. Caloz, and A. Alù (2013) Giant Non-reciprocity at the Subwavelength Scale Using Angular Momentum-Biased Metamaterials. Nature Communications 4, pp. 2407.

[^39]: C. Caloz, A. Alù, S. Tretyakov, D. Sounas, K. Achouri, and Z. Deck-Léger (2018) Electromagnetic Nonreciprocity. Physical Review Applied 10 (4), pp. 047001.

[^40]: L. Béthune, T. Boissin, M. Serrurier, F. Mamalet, C. Friedrich, and A. Gonzalez Sanz (2022) Pay attention to your loss: understanding misconceptions about lipschitz neural networks. Advances in Neural Information Processing Systems 35, pp. 20077–20091.

[^41]: A. Agarwala, J. Pennington, Y. Dauphin, and S. Schoenholz (2020) Temperature check: theory and practice for training models with softmax-cross-entropy losses. arXiv preprint arXiv:2010.07344.

[^42]: A. Amaolo, P. Chao, B. Strekha, S. Clarke, J. Mohajan, F. J. Chen, S. Molesky, and A. W. Rodriguez (2026) Maximum Shannon capacity of photonic structures. npj Nanophotonics 3 (1), pp. 14.

[^43]: B. R. Johnson (1988) Invariant imbedding T matrix approach to electromagnetic scattering. Applied Optics 27 (23), pp. 4861.

[^44]: B. Sun, G. W. Kattawar, L. Bi, M. Kahnert, and P. Yang (2020) Invariant imbedding T-matrix method for light scattering by nonspherical and inhomogeneous particles. Elsevier, Amsterdam.

[^45]: N. U. Dinc, A. Saba, J. Madrid-Wolff, C. Gigli, A. Boniface, C. Moser, and D. Psaltis (2023) From 3d to 2d and back again. Nanophotonics 12 (5), pp. 777–793.

[^46]: K. Sharma, A. Grabulosa, E. Jung, and D. Brunner (2026) 3D photonic integration leveraging hybrid-confinement circuits. arXiv preprint arXiv:2605.24990.

[^47]: X. Luo, Q. Song, W. Cai, L. Chen, E. Yang, H. Wang, Z. Sun, Y. Hu, J. K. Yang, and H. Duan (2026) Volumetric optical scattering neural networks. arXiv preprint arXiv:2605.13177.

[^48]: N. Asadova, J. D. Fischbach, R. Vallée, O. Kuster, Y. Augenstein, D. Vovchuk, A. Kharchevskii, P. Ginzburg, and C. Rockstuhl (2026) Gradient-based optimization of scatterer arrangements based on the T-matrix method. APL Photonics 11 (5).

[^49]: N. Asadova, K. Boussaoud, J. Meyer, F. Tristram, and C. Rockstuhl (2026) T-matrix database to promote information-driven research in nanophotonics. Optical Materials Express 16 (6), pp. 1534–1550.

[^50]: J. Peurifoy, Y. Shen, L. Jing, Y. Yang, F. Cano-Renteria, B. G. DeLacy, J. D. Joannopoulos, M. Tegmark, and M. Soljačić (2018) Nanophotonic particle simulation and inverse design using artificial neural networks. Science advances 4 (6), pp. eaar4206.

[^51]: Z. Zhang, W. Zhang, J. Yang, T. Pan, Y. Xu, and Y. Qin (2025) Spherical-harmonic-based inverse design of arbitrary Mie scatterers mediated by deep learning. Physical Review Applied 24 (6), pp. 064002.

[^52]: S. Bahmani, A. B. Evlyukhin, E. Hassan, and A. Calà Lesina (2025) Topology optimization of optical nanoantennas with desired multipoles. Optics express 33 (9), pp. 19418–19441.

[^53]: J. Sved, S. Song, L. Li, G. Li, D. Meng, and X. Yi (2026) Inverse-designed nanophotonic neural network accelerators for ultra-compact optical computing. Nature Communications 17 (1), pp. 1059.

[^54]: L. Novotny and B. Hecht (2012) Principles of Nano-Optics. Cambridge University Press.

[^55]: A. A. Shcherbakov (2019) Calculation of the electromagnetic scattering by non-spherical particles based on the volume integral equation in the spherical wave function basis. J. Quant. Spectrosc. Radiat. Transfer 231, pp. 102–114.

[^56]: D. P. Kingma and J. Ba (2015) Adam: a method for stochastic optimization. In 3rd International Conference on Learning Representations (ICLR 2015).
