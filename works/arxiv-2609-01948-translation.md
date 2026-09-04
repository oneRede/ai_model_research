---
title: "基于新型非易失性存储器的片上训练架构：通过双极权重分布缓解非理想特性"
sourceTitle: "An Emerging NVM-Based On-Chip Training Architecture with Non-Ideality Mitigation Through Bipolar Weight Distributions"
sourceUrl: "https://arxiv.org/abs/2609.01948"
sourceHtmlUrl: "https://arxiv.org/html/2609.01948v1"
authors: "Peng Dang, Youna Huang, Yintao He, Huawei Li"
publishDate: "2026-09-01"
arXivId: "2609.01948"
categories: ["cs.AR"]
tags:
  - "片上训练"
  - "存内计算"
  - "新型非易失性存储器"
  - "FeFET"
  - "硬件加速"
  - "算法-器件协同设计"
  - "非理想特性缓解"
translator: "Claude (Opus 5)"
translatedAt: "2026-09-04"
pipelineRunId: "batch-20260904-115058"
pipelineSource: "translate/batch-20260904-115058/works-ready/arxiv-2609-01948-translation.md"
sourceFigureCount: 11
---

# 基于新型非易失性存储器的片上训练架构：通过双极权重分布缓解非理想特性

Peng Dang    Youna Huang    Yintao He    Huawei Li

## 摘要

深度学习的快速发展给传统冯·诺依曼架构带来了显著的能效挑战。基于新型非易失性存储器（eNVM, emerging non-volatile memory）的存内计算（IMC, In-Memory Computing）架构因其高并行性和低功耗特性，被广泛认为是加速神经网络训练的有前景解决方案。然而，eNVM 器件的内在非理想特性会导致电导更新偏离目标值，从而限制片上训练的性能。为应对这一挑战，本文提出了一种用于片上训练的非理想特性优化 eNVM 加速器（NOVA, Non-ideality Optimized eNVM Accelerator）架构。具体而言，我们首先制备了二维（2D）铁电场效应晶体管（FeFET, Ferroelectric Field-Effect Transistor），并基于实验数据开发了电导调制行为模型。在该器件模型的基础上，我们首次提出了专门针对 eNVM 器件的非理想特性规避训练（NAT, Non-ideality Avoidance Training）算法，该算法通过引导权重收敛到 eNVM 器件最稳定的电导区域来缓解精度下降问题。实验结果表明，即使在严重的器件不对称条件下，NAT 在多个基准任务上相比基线方法平均提升 15.1% 的准确率。同时，NOVA 相比图形处理器（GPU）的峰值能效实现了约 33.58 倍的平均能效提升。

## I 引言

人工智能（AI）的爆炸式增长催生了日益复杂的神经网络模型，对计算能力和数据吞吐量提出了前所未有的需求。然而，传统冯·诺依曼架构的特征是计算单元与存储器在物理上分离，从根本上受到"存储墙"瓶颈的约束。这一限制源于数据在存储器和计算单元之间的频繁移动，导致显著的延迟和能量开销 [^22]。为克服这一挑战，基于新型非易失性存储器（eNVM）技术（如阻变式随机存储器 ReRAM、铁电场效应晶体管 FeFET 和磁性随机存储器 MRAM）的存内计算（IMC）架构已成为一种有前景的范式 [^43]。通过将计算直接嵌入存储阵列中，IMC 架构大幅减少了数据移动，并利用存储阵列的固有并行性高效执行大规模矩阵向量乘（MVM, Matrix-Vector Multiplication）操作 [^21]。

目前，大多数基于 eNVM 的加速器仅支持推理 [^32] [^8] [^4] [^38] [^46]。随着 eNVM 器件编程精度和耐久性的持续改进，支持端到端训练的片上训练架构正变得越来越可行 [^33] [^42] [^3] [^34] [^1]。在片上训练中，神经网络的前向传播、反向传播和权重更新均在 eNVM 阵列内执行，这显著降低了与外部存储器访问和数据移动相关的能耗和延迟开销。此外，片上训练实现了在真实硬件条件下的硬件感知训练，赋予模型在器件非理想特性存在的情况下持续适应和学习的能力 [^9]。

尽管片上训练在理论上是可行的，现有的基于 eNVM 的加速器在高效支持它方面仍面临重大挑战：

**第一个挑战：非线性和不对称的电导调制**。在基于 eNVM 的片上训练中，理想的权重更新需要电导变化与期望的权重调整之间存在线性关系。然而，eNVM 单元的电导调制通常表现出高度非线性（NL）和不对称性 [^28] [^34]。这些非理想特性导致相同的权重更新被映射到偏离预期目标的电导状态，从而降低训练准确率 [^27] [^19]。

**第二个挑战：固有的随机性和变异性**。除了非线性之外，eNVM 器件在写操作期间还存在循环间（C2C, Cycle-to-Cycle）波动和器件间（D2D, Device-to-Device）变化 [^20] [^15]。在大规模 eNVM 阵列中，这种不可预测的随机性会逐渐累积，严重损害权重更新的精度，破坏训练稳定性和最终模型准确率 [^28] [^27]。

大多数关于基于 IMC 的片上训练加速器的现有研究在很大程度上忽略了 eNVM 器件的关键非理想特性 [^6] [^2] [^13] [^31] [^12]。尽管这些工作报告了接近软件基线的准确率，但它们的评估与实际硬件行为严重脱节，使得报告的结果在实践中难以复现。相比之下,最近的几项研究 [^28] [^27] [^19] [^18] [^37] [^39] [^40] [^14] 试图纳入更符合物理实际的非理想模型以提高评估的保真度。表 I 总结了这些相关工作的关键特征。文献 [^40] [^14] 中的研究通过材料和工艺优化开发高度线性的 eNVM 器件，从源头缓解硬件非理想特性。虽然有效，但这种方法严重依赖特定的先进制造工艺和器件特性。文献 [^28] [^27] [^39] [^19] 中的研究通过将非理想模型纳入训练过程来执行噪声感知训练，利用神经网络的固有鲁棒性被动容忍器件非理想特性。然而，这些方法的有效性高度依赖于 eNVM 器件的线性度；随着线性度下降，往往会出现收敛困难和显著的准确率下降。这种情况凸显了在算法层面明确纳入 eNVM 器件物理特性的算法-器件协同设计范式的必要性。

为应对上述挑战，我们提出了 NOVA，一种兼容多种新型存储技术的片上训练加速器架构。NOVA 采用我们制备的 FeFET 器件作为核心计算单元以实现片上训练。为缓解器件非理想特性对训练性能的影响，我们进一步提出了 NAT 算法。如表 I 所示，与现有方法不同，NAT 在训练过程中主动引导模型权重朝向 eNVM 器件的电导稳定区域，从而减少权重到电导的映射误差。具体而言，本工作的主要贡献总结如下：

- 我们设计了一种基于 eNVM 的片上训练架构（NOVA），能够高效支持神经网络的端到端片上训练。该架构通过复用单组外围电路实现片上训练期间的灵活数据流切换，显著提高训练效率。
- 我们制备了基于 CuInP<sub>2</sub>S<sub>6</sub>/MoS<sub>2</sub> 异质结构的 FeFET 器件，并使用实验数据进行曲线拟合和建模。所得模型准确捕获了器件的动态电导调制行为，并有效模拟了它们在片上训练期间的真实响应。
- 我们首次提出了一种针对缓解 eNVM 器件非理想特性影响的训练算法，称为 NAT。通过将模型权重引导离开器件非理想特性最显著的电导区域，NAT 显著增强了训练稳定性和最终模型准确率。
- 实验结果表明，即使在严重的器件不对称条件下，NAT 在多个基准任务上相比基线方法平均提升 15.1% 的训练准确率。同时，NOVA 相比 GPU 的峰值能效实现了 33.58 倍的平均能效提升。

本文其余部分组织如下。第 II 节介绍相关工作。第 III 节描述 NOVA 的实现细节。第 IV 节展示使用 VGG6、VGG11 和 ResNet18 的实验结果，并分析 NOVA 架构下片上训练的性能。第 V 节总结全文。


Peng Dang    Youna Huang    Yintao He    Huawei Li

## 摘要

深度学习的快速发展给传统冯·诺依曼架构带来了显著的能效挑战。基于新型非易失性存储器（eNVM, emerging non-volatile memory）的存内计算（IMC, In-Memory Computing）架构因其高并行性和低功耗特性，被广泛认为是加速神经网络训练的有前景解决方案。然而，eNVM 器件的内在非理想特性会导致电导更新偏离目标值，从而限制片上训练的性能。为应对这一挑战，本文提出了一种用于片上训练的非理想特性优化 eNVM 加速器（NOVA, Non-ideality Optimized eNVM Accelerator）架构。具体而言，我们首先制备了二维（2D）铁电场效应晶体管（FeFET, Ferroelectric Field-Effect Transistor），并基于实验数据开发了电导调制行为模型。在该器件模型的基础上，我们首次提出了专门针对 eNVM 器件的非理想特性规避训练（NAT, Non-ideality Avoidance Training）算法，该算法通过引导权重收敛到 eNVM 器件最稳定的电导区域来缓解精度下降问题。实验结果表明，即使在严重的器件不对称条件下，NAT 在多个基准任务上相比基线方法平均提升 15.1% 的准确率。同时，NOVA 相比图形处理器（GPU）的峰值能效实现了约 33.58 倍的平均能效提升。

## I 引言

人工智能（AI）的爆炸式增长催生了日益复杂的神经网络模型，对计算能力和数据吞吐量提出了前所未有的需求。然而，传统冯·诺依曼架构的特征是计算单元与存储器在物理上分离，从根本上受到"存储墙"瓶颈的约束。这一限制源于数据在存储器和计算单元之间的频繁移动，导致显著的延迟和能量开销 [^22]。为克服这一挑战，基于新型非易失性存储器（eNVM）技术（如阻变式随机存储器 ReRAM、铁电场效应晶体管 FeFET 和磁性随机存储器 MRAM）的存内计算（IMC）架构已成为一种有前景的范式 [^43]。通过将计算直接嵌入存储阵列中，IMC 架构大幅减少了数据移动，并利用存储阵列的固有并行性高效执行大规模矩阵向量乘（MVM, Matrix-Vector Multiplication）操作 [^21]。

目前，大多数基于 eNVM 的加速器仅支持推理 [^32] [^8] [^4] [^38] [^46]。随着 eNVM 器件编程精度和耐久性的持续改进，支持端到端训练的片上训练架构正变得越来越可行 [^33] [^42] [^3] [^34] [^1]。在片上训练中，神经网络的前向传播、反向传播和权重更新均在 eNVM 阵列内执行，这显著降低了与外部存储器访问和数据移动相关的能耗和延迟开销。此外，片上训练实现了在真实硬件条件下的硬件感知训练，赋予模型在器件非理想特性存在的情况下持续适应和学习的能力 [^9]。

尽管片上训练在理论上是可行的，现有的基于 eNVM 的加速器在高效支持它方面仍面临重大挑战：

**第一个挑战：非线性和不对称的电导调制**。在基于 eNVM 的片上训练中，理想的权重更新需要电导变化与期望的权重调整之间存在线性关系。然而，eNVM 单元的电导调制通常表现出高度非线性（NL）和不对称性 [^28] [^34]。这些非理想特性导致相同的权重更新被映射到偏离预期目标的电导状态，从而降低训练准确率 [^27] [^19]。

**第二个挑战：固有的随机性和变异性**。除了非线性之外，eNVM 器件在写操作期间还存在循环间（C2C, Cycle-to-Cycle）波动和器件间（D2D, Device-to-Device）变化 [^20] [^15]。在大规模 eNVM 阵列中，这种不可预测的随机性会逐渐累积，严重损害权重更新的精度，破坏训练稳定性和最终模型准确率 [^28] [^27]。

大多数关于基于 IMC 的片上训练加速器的现有研究在很大程度上忽略了 eNVM 器件的关键非理想特性 [^6] [^2] [^13] [^31] [^12]。尽管这些工作报告了接近软件基线的准确率，但它们的评估与实际硬件行为严重脱节，使得报告的结果在实践中难以复现。相比之下，最近的几项研究 [^28] [^27] [^19] [^18] [^37] [^39] [^40] [^14] 试图纳入更符合物理实际的非理想模型以提高评估的保真度。表 I 总结了这些相关工作的关键特征。文献 [^40] [^14] 中的研究通过材料和工艺优化开发高度线性的 eNVM 器件，从源头缓解硬件非理想特性。虽然有效，但这种方法严重依赖特定的先进制造工艺和器件特性。文献 [^28] [^27] [^39] [^19] 中的研究通过将非理想模型纳入训练过程来执行噪声感知训练，利用神经网络的固有鲁棒性被动容忍器件非理想特性。然而，这些方法的有效性高度依赖于 eNVM 器件的线性度；随着线性度下降，往往会出现收敛困难和显著的准确率下降。这种情况凸显了在算法层面明确纳入 eNVM 器件物理特性的算法-器件协同设计范式的必要性。

为应对上述挑战，我们提出了 NOVA，一种兼容多种新型存储技术的片上训练加速器架构。NOVA 采用我们制备的 FeFET 器件作为核心计算单元以实现片上训练。为缓解器件非理想特性对训练性能的影响，我们进一步提出了 NAT 算法。如表 I 所示，与现有方法不同，NAT 在训练过程中主动引导模型权重朝向 eNVM 器件的电导稳定区域，从而减少权重到电导的映射误差。具体而言，本工作的主要贡献总结如下：

- 我们设计了一种基于 eNVM 的片上训练架构（NOVA），能够高效支持神经网络的端到端片上训练。该架构通过复用单组外围电路实现片上训练期间的灵活数据流切换，显著提高训练效率。
- 我们制备了基于 CuInP<sub>2</sub>S<sub>6</sub>/MoS<sub>2</sub> 异质结构的 FeFET 器件，并使用实验数据进行曲线拟合和建模。所得模型准确捕获了器件的动态电导调制行为，并有效模拟了它们在片上训练期间的真实响应。
- 我们首次提出了一种针对缓解 eNVM 器件非理想特性影响的训练算法，称为 NAT。通过将模型权重引导离开器件非理想特性最显著的电导区域，NAT 显著增强了训练稳定性和最终模型准确率。
- 实验结果表明，即使在严重的器件不对称条件下，NAT 在多个基准任务上相比基线方法平均提升 15.1% 的训练准确率。同时，NOVA 相比 GPU 的峰值能效实现了 33.58 倍的平均能效提升。

本文其余部分组织如下。第 II 节介绍相关工作。第 III 节描述 NOVA 的实现细节。第 IV 节展示使用 VGG6、VGG11 和 ResNet18 的实验结果，并分析 NOVA 架构下片上训练的性能。第 V 节总结全文。

表 I：片上训练方法比较

| IMC 工作 | 非理想特性分析 | 非理想行为 | 线性度依赖 | 权重分布 |
| --- | --- | --- | --- | --- |
| TCAD2019 [^6] | ✗ | ✗ | ✗ |  |
| TC2020 [^2] | ✗ | ✗ | ✗ |  |
| TETCI2021 [^31] | ✗ | ✗ | ✗ |  |
| TCASI2025 [^12] | ✗ | ✗ | ✗ |  |
| NCA2019 [^18] | ✓ | D2D | 高 |  |
| TCASII2024 [^37] | ✓ | C2C | 高 |  |
| TCAD2021 [^27] | ✓ | NL,D2D,C2C | 高 |  |
| TCAD2022 [^19] | ✓ | NL,D2D,C2C | 高 |  |
| NC2023 [^28] | ✓ | NL,D2D,C2C | 高 |  |
| NE2023 [^39] | ✓ | NL,D2D,C2C | 高 |  |
| IVLSIJ2024 [^40] | ✓ | NL,D2D,C2C | 高 |  |
| Sci.Adv2022 [^14] | ✓ | NL,D2D,C2C | 高 |  |
| 本工作 | ✓ | NL,D2D,C2C | 低 |  |

## II 背景与动机

### II-A eNVM 加速器与片上训练

如图 2(a) 所示，神经网络训练包括四个阶段：前向传播、反向传播、梯度计算和权重更新。在基于 eNVM 的加速器中，这些阶段的实现描述如下。

**前向传播**：在前向传播中，第 $l$ 层的计算可以表示为：

$$
a^{l}=\sigma(z^{l})=\sigma(W^{l}\ast a^{l-1})
$$

其中 $\sigma(\cdot)$ 表示激活函数，$W^{l}$ 表示第 $l$ 层的权重，$a^{l-1}$ 是前一层的激活。为适应基于 MVM 的加速器，通常采用 Img2Col 技术将卷积转换为通用矩阵乘法（GEMM, General Matrix Multiplication）[^34] [^38]。如图 1(b) 所示，在 eNVM 加速器中，权重被预编程为器件电导。输入激活由数模转换器（DAC, Digital-to-Analog Converter）转换为模拟电压，然后施加到 eNVM 阵列的行线上。根据欧姆定律和基尔霍夫电流定律，输入电压和电导在阵列内执行 MVM 计算。结果电流沿列线累加，并由模数转换器（ADC, Analog-to-Digital Converter）感知和数字化 [^30] [^44]。最后，从最终输出和目标值计算误差以用于反向传播。

图 1：IMC 架构的片上训练实现：(a) 神经网络训练工作流；(b) 前向加速；(c) 反向加速。

**误差反向传播**：在反向传播阶段，误差从输出层向输入层传播。第 $(l-1)$ 层的误差由下式给出：

$$
\delta^{l-1}=\delta^{l}\ast rot180(W^{l})\odot\sigma^{\prime}(z^{l-1})
$$

其中 $\delta^{l}$ 表示第 $l$ 层的误差，$rot180(W^{l})$ 表示卷积核在空间域的 $180^{\circ}$ 旋转，$\odot$ 表示逐元素乘法。经过 Img2Col 展开后，这种空间旋转在数学上等价于电导矩阵的转置。如图 1(c) 所示，在 eNVM 加速器中，误差由 DAC 转换为模拟电压信号并施加到 eNVM 阵列的列线上。随后，在 eNVM 阵列内执行 M<sup>T</sup>VM 操作，模拟计算结果由行线上的 ADC 测量 [^29] [^2]。需要注意的是，与前向传播不同，误差反向传播采用原始权重矩阵的转置。因此，使用 eNVM 阵列加速反向传播需要额外的硬件支持来反转数据流方向。

**权重梯度计算和参数更新**：通过反向传播获得各层误差后，第 $l$ 层的权重梯度可表示为：

$$
\frac{\partial\mathcal{L}}{\partial W^{l}}=\delta^{l}\ast\operatorname{rot180}(a^{l-1})
$$

其中 $\mathcal{L}$ 表示损失函数。获得权重梯度后，参数被迭代更新以最小化损失函数。更新规则由下式给出：

$$
W^{l}_{\mathrm{new}}=W^{l}_{\mathrm{old}}-\alpha\cdot\frac{\partial\mathcal{L}}{\partial W^{l}}
$$

其中 $\alpha$ 表示学习率。

在基于 eNVM 的加速器中，梯度计算和权重更新有两种实现方法 [^29]。第一种方法是原位外积更新方法 [^29] [^2] [^7]。在该方法中，误差 $\delta^{l}$ 和激活 $a^{l-1}$ 被编码为编程脉冲，分别施加到交叉阵列的行线和列线上。通过这些脉冲在交叉点处的重合，器件电导被直接调制，完成阵列内的权重更新。第二种方法涉及显式梯度计算后的权重写入 [^27] [^29]。在该方案中，首先使用外围电路计算权重梯度以生成更新量 $\Delta W$。随后，根据 $\Delta W$ 的幅度和极性调整 eNVM 单元的电导，从而完成参数更新 [^7] [^29]。

### II-B 非理想权重更新

如图 2(a) 所示，当对 eNVM 器件施加正电压脉冲时，其电导逐渐增加到最大值，这一过程称为长时程增强（LTP, Long-Term Potentiation）。相反，施加负电压脉冲会导致电导逐渐降低到最小值，称为长时程抑制（LTD, Long-Term Depression）[^27]。理想情况下，LTP 和 LTD 期间的电导变化应与写脉冲数呈线性关系。然而，在实际研究中 [^5] [^27]，eNVM 器件往往显著偏离这种理想行为。具体而言，电导在 LTP 和 LTD 的初始阶段快速变化，然后逐渐饱和，导致明显的非线性特性。

![Refer to caption](imgs/img-001-Figure_2.png)

图 2：eNVM 器件上的非理想特性。(a) 非线性和 C2C 变化 5。(b) 不同程度的非线性 27。

非线性和不对称行为可以用以下方程 (5)–(7) 建模 [^27]，其中电导变化表现出对脉冲计数 $P$ 的非线性依赖：

$$
G_{\text{LTP}}=B\left(1-e^{-P/A}\right)+G_{\text{min}}
$$

$$
G_{\text{LTD}}=-B\left(1-e^{(P-P_{\text{max}})/A}\right)+G_{\text{max}}
$$

$$
B=(G_{\text{max}}-G_{\text{min}})/(1-e^{-P_{\text{max}}/A})
$$

这里，$G_{\text{max}}$ 和 $G_{\text{min}}$ 分别表示器件可达到的最大和最小电导值，$P_{\text{max}}$ 表示最大脉冲数。如图 2(b) 所示，参数 $A$ 决定了电导更新的非线性程度：较小的 $A$ 值导致电导演化更接近线性行为，而较大的 $A$ 值导致更明显的非线性。参数 $B$ 是由 $G_{\text{max}}$、$G_{\text{min}}$ 和 $P_{\text{max}}$ 确定的归一化因子。$G_{\mathrm{LTP}}$ 和 $G_{\mathrm{LTD}}$ 分别对应 LTP 和 LTD 阶段的电导值。

除了非线性外，eNVM 器件还面临两个关键挑战：C2C 和 D2D 变化，如图 2(a) 所示。C2C 变化主要源于器件内部结构和材料特性在不同写入/擦除周期中的动态变化，导致电学特性不一致 [^15]。D2D 变化源于制造工艺、材料组成和微观结构的差异，导致不同器件之间电学特性的显著偏差 [^20]。在神经网络的片上训练期间，这些非理想特性会导致权重更新偏离目标值，降低权重调整的精度。先前基于 VGG8 网络和 CIFAR10 数据集的研究 [^41] [^27] 表明，当器件表现出严重不对称时，训练准确率会显著下降，准确率下降高达 25.0%。这一观察结果突显了缓解 eNVM 器件非理想特性的必要性。

图 3：(a) 传统训练的权重分布；(b) 非线性电导调制；(c) NAT 训练后的权重分布。

### II-C 缓解 eNVM 器件非理想特性的策略

在传统神经网络中，权重分布通常近似为均值接近零的高斯分布，导致大多数权重聚集在零附近，如图 3(a) 所示。当这些权重被映射到 eNVM 器件上时，它们主要占据中间模拟电导状态。然而，这个中间区域正是器件非理想特性最显著的地方，使其高度易受 NL、C2C 和 D2D 变化的影响。因此，电导值变得不稳定且难以精确控制，这是片上训练准确率下降的关键因素 [^41] [^27]。

相比之下，当器件工作在高阻态（HRS, High-Resistance State）或低阻态（LRS, Low-Resistance State）时，表现出以下优势。首先，在 HRS 和 LRS 下，导电通道要么完全形成，要么完全断裂；因此，即使受到热波动或缺陷迁移等物理过程的影响 [^20]，器件也不太可能表现出显著的电导漂移，从而获得最佳的保持特性 [^17]。其次，在整个非线性电导调谐范围内，只有在 HRS 和 LRS 时权重到电导的映射才是确定性的，映射偏差接近零。第三，HRS 和 LRS 对编程脉冲的灵敏度远低于中间电导状态，缓解了编程误差对权重更新精度的影响。最后，当权重位于 HRS 或 LRS 时，不需要细粒度的电导调整，这减少了写入迭代次数并降低了写入能耗 [^10] [^14]。

基于上述对神经网络权重分布和 eNVM 器件物理特性的分析，我们提出了 NAT 算法。如图 3(c) 所示，NAT 的核心思想是在训练期间将权重分布引导向 HRS 和 LRS 区域，从而充分利用这两种状态的优势。为实现这一目标，我们在算法层面引入了强正则化约束，在优化迭代期间逐渐驱动权重向 HRS 或 LRS 移动。该策略利用了 HRS 和 LRS 的优异电导保持特性，同时规避了高度非线性的中间电导区域，从器件物理角度有效抑制了写噪声对训练准确率的影响。总体而言，该方法体现了算法-器件协同设计理念，通过将权重分布与固有硬件特性对齐来增强实际部署可行性。

图 4：NOVA 片上训练架构。虚线框展示了 FeFET 器件的横截面结构。

## III 方法

本节首先概述所提出的 NOVA 加速器架构。随后，以我们开发的 FeFET 器件作为代表性 eNVM，采用自底向上的层次化描述，包括 FeFET 器件的制备和行为建模、NAT 算法的设计和实现，以及片上训练模拟的软件框架。

### III-A NOVA 架构

#### III-A1 架构概述

在本节中，我们介绍 NOVA，一种针对神经网络片上训练定制的跨层设计架构。如图 4 所示，NOVA 主要由多个处理单元（PE, Processing Engine）、全局缓冲区、权重梯度单元、向量单元和累加单元组成。全局缓冲区存储训练数据和计算期间产生的中间结果。权重梯度单元专门用于片上训练期间的权重梯度计算。向量单元执行非阵列操作，如激活和分类，而累加单元聚合来自多个 PE 的中间结果以产生最终输出。每个 tile 通过 H 树路由网络互连。在整个片上训练过程中，控制器根据不同训练阶段动态调度数据路径和计算任务，以提高计算效率和硬件资源利用率。

在 NOVA 架构中，每个 PE 集成了一个 FeFET 阵列、输入/读出电路和可配置的数据流控制逻辑。如图 4 虚线框内的插图所示，FeFET 是一个三端器件。在由 1T1F（一个晶体管-一个 FeFET）单元组成的阵列中，读操作主要包括三个步骤。首先，通过字线（WL, Wordline）施加选择信号以激活访问晶体管并建立导电路径。其次，通过读选择线（RSL, Read Select Line）向 FeFET 器件施加读电压。最后，通过位线（BL, Bitline）收集器件的沟道电流并传输到感测电路。在计算加速期间，通过 WL 激活交叉阵列中的访问晶体管，并通过 RSL 向 FeFET 器件施加读电压。基于物理定律，在交叉阵列内执行模拟 MVM 和 M<sup>T</sup>VM 操作。结果电流在源线（SL, Source Line）上累加，然后由共享的 ADC 采样和数字化，产生前向和反向传播的乘累加结果。

#### III-A2 片上训练实现

为支持片上训练期间的灵活数据流调度，NOVA 在每个 PE 中集成了可配置的开关电路，用于在前向和反向任务之间动态切换。这些开关电路使用传输门实现，导致最小的面积和功耗开销。通过配置开关状态，该设计不仅实现了电导矩阵的转置，还允许外围硬件资源在不同计算阶段共享，从而增强整体硬件利用率和能效。结合图 5(a) 所示的神经网络训练工作流，NOVA 对各训练阶段的具体支持机制详述如下。

在前向传播期间，当开关 $S_{R1}$、$S_{Rk}$、$S_{Ri}$、$S_{S1}$、$S_{Sm}$ 和 $S_{Sj}$ 闭合时，系统执行方程 (1) 描述的前向 MVM 操作。输入信号通过行线注入，而结果电流沿列线累加并读出。相应的数据流如图 5(b) 所示。在反向传播期间，当互补开关 $\overline{S_{R1}}$、$\overline{S_{Rk}}$、$\overline{S_{Ri}}$、$\overline{S_{S1}}$、$\overline{S_{Sm}}$ 和 $\overline{S_{Sj}}$ 闭合时，阵列的行线和列线之间的连接关系被反转。因此，系统执行对应方程 (2) 的反向 M<sup>T</sup>VM 计算。在此配置中，输入信号通过列线注入，而结果电流沿行线累加并读出。相应的数据流如图 5(c) 所示。在梯度计算和参数更新期间，权重梯度单元首先根据方程 (3) 计算权重梯度，并使用方程 (4) 导出相应的参数更新 $\Delta W$。基于 $\Delta W$ 的符号和幅度，驱动电路向目标 FeFET 器件的栅极施加相应极性和宽度的编程脉冲。这些脉冲改变铁电栅介电层的极化状态，从而调制沟道电导并完成电导更新。

图 5：NOVA 中的数据流和计算机制。(a) 神经网络训练工作流；(b) 前向加速；(c) 反向加速。

![Refer to caption](imgs/img-002-Figure_6.png)

图 6：基于 CuInP<sub>2</sub>S<sub>6</sub>/MoS<sub>2</sub> 的 FeFET 制备和非理想特性建模：(a) 器件结构示意图；(b) 光学显微图；(c) 在 SiO<sub>2</sub> 背栅浮空且 $V_{\mathrm{DS}}=1.0~\mathrm{V}$ 条件下测量的 $I_{\mathrm{DS}}{-}V_{\mathrm{G}}$ 转移特性；(d) 拟合到测量数据的非线性电导更新模型；(e) D2D 变异性模型；(f) C2C 变异性模型。

### III-B 器件制备和行为建模

#### III-B1 异质结构制备和器件制备

在本节中，我们介绍基于二维铁电材料 CuInP<sub>2</sub>S<sub>6</sub>（CIPS）和半导体 MoS<sub>2</sub> 的 FeFET 器件的制备。图 6(a) 描绘了 FeFET 器件的结构示意图。MoS<sub>2</sub> 和 CIPS 的薄片从单晶块体材料机械剥离。异质结构使用先前报道的干法转移技术组装 [^11]。首先，将多层 MoS<sub>2</sub> 薄片剥离到 SiO<sub>2</sub>/Si 衬底上，并将 CIPS 薄片剥离到透明聚二甲基硅氧烷（PDMS）薄膜上。然后，在充满氮气的手套箱内使用二维转移平台，将承载 CIPS 薄片的 PDMS 薄膜与 MoS<sub>2</sub> 薄片对准，并将 CIPS 转移到 MoS<sub>2</sub> 上。最后，采用标准光刻技术在异质结构上图案化 Ti/Au（10 nm/50 nm）电极，随后通过电子束蒸发和剥离工艺进行金属沉积。FeFET 器件的光学图像如图 6(b) 所示。在顶栅电压脉冲序列作用下，铁电 CIPS 中铁电畴的逐步反转能够调制 MoS<sub>2</sub> 沟道的多个电导状态。在顶栅下测量的转移特性（$I_{\text{ds}}$ – $V_{\text{g}}$）（当漏源电压 $V_{\text{ds}}=1.0$ V 时）如图 6(c) 所示。在非易失性存储性能方面，器件表现出大的存储窗口和高达 $10^{6}$ 的开关电流比。

#### III-B2 非线性行为模型

为对 FeFET 器件的多级电导调制行为建模，我们根据方程 (5)–(7) 使用在 $V_{\text{g}}=0~\text{V}$ 和 $V_{\text{ds}}=0.1~\text{V}$ 条件下测量的实验数据拟合电导更新特性。获得的最优拟合参数为 $A_{\text{LTP}}=3.2$ 和 $A_{\text{LTD}}=-4.3$。基于这些参数，最终的电导更新表达式给出如下：

$$
G_{\text{LTP}}=\left(\frac{G_{\text{max}}-G_{\text{min}}}{1-e^{-P_{\text{max}}/A_{\mathrm{LTP}}}}\right)\left(1-e^{-P/A_{\mathrm{LTP}}}\right)+G_{\text{min}}
$$

$$
G_{\text{LTD}}=-\left(\frac{G_{\text{max}}-G_{\text{min}}}{1-e^{-P_{\text{max}}/A_{\mathrm{LTD}}}}\right)\left(1-e^{(P-P_{\text{max}})/A_{\mathrm{LTD}}}\right)+G_{\text{max}}
$$

其中 $G_{\mathrm{LTP}}$ 和 $G_{\mathrm{LTD}}$ 分别表示 LTP 和 LTD 阶段的电导，$P$ 表示编程脉冲数。电导降低的更新行为可以表示为 $P^{\prime}=P_{\max}-P$。拟合结果如图 6(d) 所示。

#### III-B3 D2D 行为模型

在构建 D2D 变化模型时，我们在为 LTP 和 LTD 阶段拟合的非线性参数中引入高斯扰动，以捕获由制造工艺波动引起的物理变化。具体而言，每个单独器件的非线性参数（$\widehat{A}_{\mathrm{LTP}}$ 和 $\widehat{A}_{\mathrm{LTD}}$）采样如下：

$$
\displaystyle\widehat{A}_{\mathrm{LTP}}
$$

$$
\displaystyle=A_{\text{LTP}}+\mathcal{N}(0,\sigma_{\text{D}}^{2})
$$

$$
\displaystyle\widehat{A}_{\mathrm{LTD}}
$$

$$
\displaystyle=A_{\text{LTD}}+\mathcal{N}(0,\sigma_{\text{D}}^{2})
$$

其中 $\sigma_{\text{D}}$ 表示器件间非线性扰动的标准差，$\mathcal{N}(0,\sigma_{\text{D}}^{2})$ 表示方差为 $\sigma_{\text{D}}^{2}$ 的零均值高斯随机变量。如图 6(e) 所示，从深到浅的曲线颜色对应于 $\sigma_{\text{D}}\in\{0,0.1,\dots,1.0\}$ 的十个 D2D 变化强度级别。该模型表征了不同器件的电导更新轨迹。

#### III-B4 C2C 行为模型

为对 eNVM 器件中的 C2C 变化建模，我们引入了乘性噪声模型，其中噪声作为权重更新量的缩放因子施加，产生与 $\Delta W$ 线性缩放的扰动幅度。该模型表示为：

$$
W_{\text{new}}=W_{\text{old}}+\Delta W\cdot\left(1+\mathcal{N}(0,\sigma_{\text{C}}^{2})\right)
$$

其中 $W_{\text{old}}$ 和 $W_{\text{new}}$ 分别表示更新前后的权重。$\Delta W$ 表示权重更新量，$\mathcal{N}(0,\sigma_{\text{C}}^{2})$ 表示方差为 $\sigma_{\text{C}}^{2}$ 的零均值高斯噪声。与文献 [^27] 中使用的固定噪声幅度的加性噪声模型相比，这种乘性噪声模型更好地反映了器件编程的物理机制，其中扰动幅度与电导更新幅度正相关。此外，为严格执行权重边界约束，在每次更新后对权重应用量化感知裁剪操作 $\text{Clamp}(\cdot,\text{bits}_{W})$。如图 6(f) 所示，从深到浅的曲线颜色对应于 $\sigma_{\text{C}}\in\{0,0.1,\dots,1.0\}$ 的十个 C2C 变化强度级别。该模型捕获了不同编程周期的电导演化行为。
### III-C 针对非理想 eNVM 的训练算法

基于第 II-C 节的分析，我们提出了一种名为 NAT 的训练算法，用于缓解 eNVM 器件非理想特性带来的不利影响。在本工作中，我们采用 WAGE [^35] 训练方法，将权重、激活、梯度和误差量化为 8 位精度。通过量化感知训练（QAT, Quantization-Aware Training），计算张量被量化为低精度，确保 eNVM 加速器能够在其有限的电导状态下稳定运行。此外，为了匹配硬件的动态范围，权重和激活的数值被限制在 $[-1,+1]$ 范围内。为了在训练过程中驱使权重向边界值（$\pm 1$）收敛，我们引入了一种正则化方法，通过驱使权重的幅值趋向于 1 来促进权重分布的极化。具体而言，我们在所有可学习权重（即卷积层和全连接层的参数）上引入正则化项，并与任务损失联合优化：

$$
\mathcal{L}_{\text{total}}=\mathcal{L}_{\text{task}}+\lambda(t)\cdot\mathcal{L}_{\text{mag}},\quad\mathcal{L}_{\text{mag}}=\sum_{j}\big|\,|w_{j}|-1\,\big|_{p}\vskip-3.0pt
$$

其中 $\mathcal{L}_{\text{task}}$ 表示任务相关的损失函数（例如交叉熵），$\mathcal{L}_{\text{mag}}$ 衡量权重幅值与 1 之间的 $p$-范数偏差，本工作默认使用 $p=1$。正则化系数 $\lambda(t)$ 遵循分段线性预热调度策略，以避免在训练早期对权重施加过于激进的约束，从而缓解梯度异常的风险，并确保向最优轨迹的平滑收敛。

为了通过梯度下降优化模型参数，必须计算总损失函数 $\mathcal{L}_{\text{total}}$ 对权重 $w_{i}$ 的偏导数。根据微分的线性性，该梯度分解为任务损失的梯度和正则化项梯度的缩放和。任务损失的梯度 $\frac{\partial\mathcal{L}_{\text{task}}}{\partial w_{i}}$ 通过标准反向传播获得，而正则化项的梯度需要单独推导。正则化项对 $w_{i}$ 的梯度为：

$$
\frac{\partial\mathcal{L}_{\text{mag}}}{\partial w_{i}}=\frac{\partial}{\partial w_{i}}\big|\,|w_{i}|-1\,\big|
$$

由于绝对值函数在零点不可微，我们采用次梯度处理这种情况。具体而言，$|x|$ 的次梯度是符号函数 $\mathrm{sgn}(x)$，其中 $\mathrm{sgn}(0)=0$。应用链式法则，正则化项的梯度变为 $\mathrm{sgn}(|w_{i}|-1)\cdot\mathrm{sgn}(w_{i})$。因此，总损失对 $w_{i}$ 的梯度表示为：

$$
\frac{\partial\mathcal{L}_{\text{total}}}{\partial w_{i}}=\frac{\partial\mathcal{L}_{\text{task}}}{\partial w_{i}}+\lambda(t)\cdot\mathrm{sgn}(|w_{i}|-1)\cdot\mathrm{sgn}(w_{i})
$$

其中第二项在 $|w_{i}|\neq 1$ 时施加幅值约束，主动将权重推向目标幅值 1，从而塑造权重分布。

引入 NAT 正则化项后，$\mathcal{L}_{\mathrm{total}}$ 作为整体优化目标。具体而言，任务损失 $\mathcal{L}_{\mathrm{task}}$ 优化网络的特征学习能力和任务性能，而正则化项 $\mathcal{L}_{\mathrm{mag}}$ 驱使权重向边界区域收敛；系数 $\lambda$ 控制正则化强度。在训练过程中，任务损失梯度和正则化梯度之间的相互作用对权重分布施加软约束。当将特定权重迁移到边界区域会显著增加任务损失时，来自 $\mathcal{L}_{\mathrm{task}}$ 的梯度会抵消或抑制正则化驱动的推动。相反，对于对任务损失不敏感的权重，正则化项将它们引导到边界区域。这种软约束自适应地调节电导窗口内的权重密度，增加边界区域中权重的比例，同时仍允许对任务关键的权重保留在中间电导区域，从而避免将权重严格限制在少数离散电导状态。最终，这种联合梯度优化在保持模型精度和重塑权重分布之间实现了平衡。

所提出的正则化方法在参数空间中构建了一个以 $|w|=1$ 为中心的"吸引子盆地"，引导权重在最小化分类误差的同时逐渐向 $\pm 1$ 收敛。这种双极权重分布提供了多重优势。首先，正负权重边界对应于 eNVM 器件的物理边界（即高阻态 HRS 和低阻态 LRS）。这两种电导状态具有明确定义的边界和增强的稳定性。其次，通过增加边界区域中权重的比例，同时减少中间非线性电导区域的权重密度，NAT 将更多权重映射到相对稳定且近似线性的区域，有效减少了映射偏差和更新误差。总体而言，这种算法-器件协同设计方法有效利用了 eNVM 器件的物理特性，同时保持了模型的可训练性。

在现有的正则化技术中，L1（Lasso）正则化通过惩罚项 $\sum_{j}|w_{j}|$ 实现稀疏性以促进特征选择。相比之下，L2（Ridge）正则化通过惩罚项 $\sum_{j}w_{j}^{2}$ 将权重压缩到较小范围以防止过拟合 [^26]。然而，L1 和 L2 都倾向于将权重驱向零，导致大量权重落入 eNVM 加速器中显著硬件非理想特性的区域，增加了计算误差。相比之下，所提出的 NAT 方法具有明确的物理导向，通过将权重分布重塑到硬件友好的区域来缓解器件非理想特性。这确立了 NAT 在正则化谱系中作为一种具有物理感知能力方法的独特地位。此外，NAT 的计算复杂度与 L1/L2 正则化相当，可以通过深度学习框架中的向量运算高效实现，引入的额外计算开销可忽略不计。

图 7：片上训练期间单次迭代的工作流程。

### III-D eNVM 片上训练的仿真框架

为了模拟 eNVM 加速器的片上训练过程，我们开发了一个完整的软件栈。如图 7 所示，所提出的片上训练框架在每次训练迭代期间包含三个关键阶段：权重映射、电导调谐和模拟计算。

**权重映射**：在权重映射阶段，首先基于梯度计算理想权重更新 $\Delta W$。然后应用统一缩放因子，将 $\Delta W$ 的数值范围调整为匹配 eNVM 器件的可编程电导窗口。随后，采用随机舍入策略 [^35] 对缩放后的权重更新进行量化，将连续值映射到有限的电导状态集合。最后，按照第 III-B 节描述的方法，构建包含非线性 NL 和器件间变化 D2D 的非理想器件行为模型，并将量化的权重和权重更新转换为实际 eNVM 的电导值 $G$ 和 $\Delta G$。

**电导调谐**：在电导调谐阶段，电导更新通过脉冲累积机制实现。具体而言，首先将当前电导值转换为脉冲表示，并将电导增量 $\Delta G$ 转换为脉冲增量 $\Delta\text{Pulses}$。通过脉冲累积执行电导更新后，更新的脉冲值被重新映射到新的电导状态。最后，将循环间变化 C2C 引入更新后的电导值，以模拟实际写入过程中固有的随机性。

**模拟计算**：在模拟计算阶段，经过非线性映射和 C2C 扰动后的电导阵列被用于执行模拟矩阵向量乘（MVM）和矩阵转置向量乘（M<sup>T</sup>VM）运算。通过配置阵列周围的开关电路，可以切换数据流方向，分别实现前向传播和反向传播计算。最后，从交叉开关阵列读取和解码输出结果，完成神经网络计算。

## IV 评估

### IV-A 实验设置

表 II：模型训练的超参数设置

<table><tbody><tr><td>类别</td><td>超参数</td><td>数值</td></tr><tr><td rowspan="3">优化与正则化</td><td>动量</td><td>0.9</td></tr><tr><td>NAT 范数阶数</td><td>1</td></tr><tr><td><math><semantics><msub><mi>T</mi> <mtext>warmup</mtext></msub> <annotation>T_{\text{warmup}}</annotation></semantics></math></td><td>5</td></tr><tr><td rowspan="3">训练设置</td><td>训练轮数</td><td>300</td></tr><tr><td>批大小</td><td>128</td></tr><tr><td>初始学习率</td><td>0.1</td></tr></tbody></table>

#### IV-A1 模型训练

在本工作中，模型训练使用基于 PyTorch 的框架进行，该框架集成了带动量的 SGD、学习率预热和数据增强等优化策略。该框架还集成了所提出的 eNVM 电导更新模型和 NAT 算法，在器件非理想特性和算法设计的联合作用下实现硬件感知的片上训练。为了评估，我们选择了三种网络架构（VGG6、VGG11 和 ResNet18）和三个数据集（SVHN、CIFAR10 和 CIFAR100），在所提出的 NOVA 架构上进行配对实验，评估所提方法在不同网络和分类任务中的性能。主要训练超参数总结在表 II 中。

#### IV-A2 硬件评估

为了评估 NOVA 架构的硬件性能，我们基于开源模拟器 NeuroSim [^27] 和 MNSim [^47] 开发了定制化的硬件评估框架。累加单元、缓冲器和权重-梯度计算单元采用 NeuroSim 提供的现有电路模型和评估方法。前向传播和反向传播的计算单元使用基于 CIPS/MoS<sub>2</sub> 异质结的 FeFET 器件构建的 1T1F 交叉开关阵列实现。对于 NOVA 特有的数据流切换电路，我们采用基于预测技术模型（PTM）[^45] 和缓存访问与周期时间（CACTI）模型 [^24] 参数化的解析模型来评估其硬件性能。系统时钟频率设置为 1 GHz。读出路径配备共享的 6 位 ADC，用于采样和数字化前向和反向计算的结果，平衡了转换精度和硬件开销。详细的硬件参数列在表 III 中。

表 III：硬件仿真参数设置

<table><tbody><tr><td>组件</td><td>参数</td><td>数值</td></tr><tr><td rowspan="3">FeFET 器件</td><td><math><semantics><mrow><msub><mi>A</mi> <mi>LTP</mi></msub> <mo>/</mo> <msub><mi>A</mi> <mi>LTD</mi></msub></mrow> <annotation>A_{\mathrm{LTP}}/A_{\mathrm{LTD}}</annotation></semantics></math></td><td>3.2 / -4.3</td></tr><tr><td>LRS/HRS</td><td>9 M<math><semantics><mi>Ω</mi> <annotation>\Omega</annotation></semantics></math> / 33 M<math><semantics><mi>Ω</mi> <annotation>\Omega</annotation></semantics></math></td></tr><tr><td>读/写电压</td><td>0.5 V / 1 V</td></tr><tr><td rowspan="2">交叉开关阵列</td><td>工艺技术</td><td>32 nm</td></tr><tr><td>子阵列大小</td><td>128 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math> 128</td></tr><tr><td>ADC</td><td>分辨率</td><td>6 位</td></tr></tbody></table>

### IV-B NAT 算法对权重分布影响的评估

在本节中，我们评估 NAT 算法对权重分布的影响，并确定 NAT 正则化强度的最优范围。我们采用本工作中制备的 CIPS FeFET 器件，基于第 III-B 节建立的器件行为模型，在统一的仿真框架内进行对比实验，系统评估 NAT 的调控效果。

#### IV-B1 NAT 算法对权重分布影响的评估

图 8 展示了在不同训练策略和超参数设置下，VGG11 第六层权重分布的演变。在不使用正则化的常规训练中（图 8(a)），权重遵循接近零均值的高斯型单峰分布，标准差为 $\sigma=0.45$，偏度为 $0.02$，大部分权重集中在零附近。引入 NAT 正则化项 $\mathcal{L}_{\text{mag}}=\sum_{i}\big\lvert\,|w_{i}|-1\,\big\rvert_{p}$ 后，损失函数中对权重幅值的惩罚驱使权重远离零并向 $\pm 1$ 边界收敛。在训练早期阶段（图 8(b)，$\lambda=1\mathrm{e}{-}3$，epoch = 50）已经可以看到初步的双峰结构，标准差增加到 $\sigma=0.74$。经过充分训练后（图 8(c)，$\lambda=1\mathrm{e}{-}3$，epoch = 300），双峰模式变得更加明显，零附近的权重密度显著降低，标准差进一步增加到 $\sigma=0.82$。当正则化强度进一步增加时（图 8(d)，$\lambda=1\mathrm{e}{-}2$，epoch = 300），权重分布接近近似二值形式，标准差上升到 $\sigma=0.98$。值得注意的是，在整个过程中，均值和偏度都保持接近零，负权重的比例保持在约 50%，表明分布对称且无系统偏差。这些结果表明，NAT 可靠地将权重分布从零中心高斯分布转变为 $\pm 1$ 双峰形状，从而增强了量化权重与 eNVM 器件特性之间的兼容性。

表 IV：正则化系数对精度的影响（%）

<table><tbody><tr><td>模型</td><td colspan="5">正则化系数（<math><semantics><mi>λ</mi> <annotation>\lambda</annotation></semantics></math>）</td></tr><tr><td></td><td colspan="4">NAT</td><td>基线</td></tr><tr><td></td><td><math><semantics><msup><mn>10</mn> <mrow><mo>−</mo> <mn>5</mn></mrow></msup> <annotation>10^{-5}</annotation></semantics></math></td><td><math><semantics><msup><mn>10</mn> <mrow><mo>−</mo> <mn>4</mn></mrow></msup> <annotation>10^{-4}</annotation></semantics></math></td><td><math><semantics><msup><mn>10</mn> <mrow><mo>−</mo> <mn>3</mn></mrow></msup> <annotation>10^{-3}</annotation></semantics></math></td><td><math><semantics><msup><mn>10</mn> <mrow><mo>−</mo> <mn>2</mn></mrow></msup> <annotation>10^{-2}</annotation></semantics></math></td><td><math><semantics><mn>0</mn> <annotation>0</annotation></semantics></math></td></tr><tr><td>VGG6</td><td>91.56</td><td>93.85</td><td>94.68</td><td>93.25</td><td>88.65</td></tr><tr><td>VGG11</td><td>85.40</td><td>91.82</td><td>92.53</td><td>91.09</td><td>78.12</td></tr><tr><td>ResNet18</td><td>60.33</td><td>66.28</td><td>69.16</td><td>67.64</td><td>54.36</td></tr></tbody></table>

图 8：VGG11 第 6 层权重分布的演变和比较：(a) 常规训练产生接近零均值的单峰分布；(b)、(c) 使用 NAT 后，分布在第 50 和 300 轮时逐渐向 $\pm 1$ 的双峰模式收敛；(d) 正则化系数 $\lambda=1\mathrm{e}{-}2$ 时，双峰性更加明显。此处，$\mu$ 表示均值，$\sigma$ 表示标准差，$\gamma$ 表示偏度。

#### IV-B2 NAT 算法正则化强度影响的评估

本节评估 NAT 正则化系数 $\lambda$ 对分类精度的影响，其中基线对应于在相同训练配置下不使用 NAT 的训练（即 $\lambda=0$）。如表 IV 所示，随着 $\lambda$ 从 $10^{-5}$ 增加到 $10^{-3}$，所有三个网络的分类精度逐步提高。然而，当 $\lambda$ 进一步增加到 $10^{-2}$ 时，精度开始下降。图 8 所示的权重分布演变解释了这一趋势：当 $\lambda$ 较小时，正则化强度不足，权重仍主要集中在零附近，导致大量权重被映射到 eNVM 器件的中间非线性电导区域，容易受到映射和更新误差的影响。适度增加 $\lambda$ 可以引导更多权重向 $\pm 1$ 附近的稳定边界区域移动，同时在中间区域保留一部分，从而在缓解器件非理想特性的影响的同时保留模型的表征能力。然而，过大的 $\lambda$ 会迫使权重过度集中在边界区域，减少参数优化的自由度，损害训练收敛性。总体而言，$\lambda=10^{-3}$ 在所有三个网络上都达到了最高精度，在器件鲁棒性和模型性能之间取得了良好平衡。

### IV-C NAT 算法在器件非理想特性下的评估

在本节中，我们评估 NAT 算法在缓解 eNVM 器件非理想特性方面的有效性。基于第 III-B 节建立的器件行为模型，我们使用参数 $(A_{\mathrm{LTP}}/A_{\mathrm{LTD}})$ 来表征 LTP 和 LTD 过程中表现出的非线性，其中绝对值越大对应于更强的非线性偏差。我们选择了三种先前报道的器件进行比较：TaO<sub>x</sub>/TiO<sub>2</sub> OxRRAM [^10]、PCMO ReRAM [^23] 和 IZO FeFET [^14]，以及本工作中制备的 CIPS FeFET 器件。表 V 总结了详细的器件参数。通过在同一仿真框架内比较这些器件的行为，我们定量评估了 NAT 在处理一系列器件非理想特性方面的鲁棒性和有效性。

表 V：不同 eNVM 器件的参数

<table><tbody><tr><td rowspan="2">eNVM</td><td rowspan="2">非线性 <math><semantics><mrow><mo>(</mo><mrow><msub><mi>𝑨</mi> <mi>𝐋𝐓𝐏</mi></msub> <mo>/</mo> <msub><mi>𝑨</mi> <mi>𝐋𝐓𝐃</mi></msub></mrow><mo>)</mo></mrow> <annotation>\boldsymbol{(A_{\mathrm{LTP}}/A_{\mathrm{LTD}})}</annotation></semantics></math></td><td rowspan="2">Ron</td><td rowspan="2">开关比</td><td colspan="2">写脉冲</td></tr><tr><td>电压 (V)</td><td>宽度 (ms)</td></tr><tr><td>TaO<sub>x</sub>/TiO<sub>2</sub></td><td>0.66/-0.69</td><td>5 M<math><semantics><mi>Ω</mi> <annotation>\Omega</annotation></semantics></math></td><td>2</td><td>3/-3</td><td>40</td></tr><tr><td>PCMO</td><td>3.58/-6.76</td><td>200 M<math><semantics><mi>Ω</mi> <annotation>\Omega</annotation></semantics></math></td><td>10</td><td>4/-3.5</td><td>10</td></tr><tr><td>IZO</td><td>0.81/-1.15</td><td>1 M<math><semantics><mi>Ω</mi> <annotation>\Omega</annotation></semantics></math></td><td>33.1</td><td>3.96/-3.96</td><td>10</td></tr><tr><td>CIPS/MoS<sub>2</sub></td><td>3.2/-4.3</td><td>9 M<math><semantics><mi>Ω</mi> <annotation>\Omega</annotation></semantics></math></td><td>3.67</td><td>1/-1</td><td>110</td></tr></tbody></table>

#### IV-C1 NAT 在器件非线性和 D2D 变化下的评估

本节评估 NAT 算法在缓解器件非线性和 D2D 变化方面的性能。仿真在不同程度的器件非线性下进行，叠加了由标准差 $\sigma_{\text{D}}\in\{0.0,0.1,0.5,1.0\}$ 量化的不同水平的 D2D 变化。作为对比，提供全精度训练结果作为参考，在相同设置下不使用 NAT 的训练结果作为基线。仿真结果如图 9(a)-(c) 所示。

![参见标题](imgs/img-003-Figure_9.png)

图 9：NAT 算法评估结果：(a)、(b) 和 (c) 在不同器件非线性和 D2D 变化下的性能；(d)、(e) 和 (f) 在不同器件非线性和 C2C 变化下的性能。此处，横轴 (A<sub>LTP</sub>/A<sub>LTD</sub>) 表示 LTP 和 LTD 阶段的非线性。

实验结果表明，NAT 在所有评估任务中始终优于常规训练基线。具体而言，在 VGG6-SVHN 任务上，随着非线性强度增加到 (3.58/-6.76)，基线精度从 94.8% 下降到 86.71%，而 NAT 仅从 94.68% 轻微下降到 93.61%。类似地，在最强非线性条件下，NAT 在 VGG11-CIFAR10 和 ResNet18-CIFAR100 上分别保持了 91.07% 和 66.52% 的精度，显著超过基线模型的 72.50% 和 46.68%。在最强非线性条件下汇总三个任务，NAT 相对基线平均绝对精度提高了 15.1%。此外，即使在没有 D2D 变化（即 $\sigma_{\mathrm{D}}=0$）的情况下，模型精度随着器件非线性的增加仍然显著下降。这一结果表明，基线模型的性能退化主要源于器件非线性。相比之下，NAT 即使在最严重的非线性条件下也能保持相对较高的精度，证明了其在缓解器件非理想特性影响方面的有效性。

进一步分析表明，当引入 D2D 变化时，模型精度仅略有下降。具体而言，在最严重的非线性条件 (3.58/-6.76) 下，将 D2D 噪声标准差 $\sigma_{\text{D}}$ 从 0.0 增加到 1.0，所有任务的性能下降都很小：VGG6 在 SVHN 上约 0.87%，VGG11 在 CIFAR10 上约 1.22%，ResNet18 在 CIFAR100 上约 1.95%。这一一致的趋势表明，NAT 对 D2D 变化表现出强鲁棒性。这种行为源于 NAT 的内在机制，它在训练期间引导权重值向 NVM 器件范围的高低电导极端收敛。从物理上讲，NVM 器件在这些极端区域表现出更明确和稳定的电导状态，其中 D2D 波动的相对幅度明显小于中间电导状态。因此，将权重映射到这些区域有效降低了模型对制造工艺变化的敏感性，大幅抑制了 D2D 对精度的影响。因此，NAT 不仅缓解了器件非线性引起的映射误差，还减轻了制造变化的不利影响。

#### IV-C2 NAT 在器件非线性和 C2C 变化下的评估

本节评估 NAT 在处理器件非线性和 C2C 变化方面的性能。在仿真中，器件非线性由 $A_{\mathrm{LTP}}/A_{\mathrm{LTD}}$ 表征，在此基础上叠加不同强度的 C2C 噪声，标准差设置为 $\sigma_{\mathrm{C}}\in\{0,0.1,0.5,1.0\}$。作为对比，在相同训练设置下不使用 NAT 的结果作为基线。相应结果如图 9(d)-(f) 所示。

结果表明，在没有 C2C 变化（$\sigma_{\mathrm{C}}$ = 0.0）的情况下，NAT 在所有任务中的分类精度都显著高于基线。值得注意的是，在最严重的非线性条件 (3.58/-6.76) 下，经 NAT 训练的模型相比基线仍保持较高精度。这些发现验证了 NAT 在缓解非线性权重更新方面的有效性，使模型即使部署在高度不对称的非理想 eNVM 硬件上，也能达到接近理想器件可达到的精度。

同时，实验揭示了 C2C 变化对 NAT 算法性能的影响。随着 $\sigma_{\mathrm{C}}$ 的增加，经 NAT 训练的模型精度仅表现出轻微下降。例如，在最坏情况的非线性 (3.58/-6.76) 下，VGG11-CIFAR10 的精度在 $\sigma_{\mathrm{C}}$ = 0.0 时为 92.29%，当 $\sigma_{\mathrm{C}}$ 增加到 0.5 时降至 89.47%，仅下降约 2.8%。这一现象表明，尽管 C2C 变化在每次权重更新期间引入了随机扰动，干扰了模型收敛，NAT 仍表现出对 C2C 噪声的一定鲁棒性。

其潜在机制是 NAT 在训练期间将权重分布推向 eNVM 器件的极端 HRS 和 LRS 区域。在这些区域，C2C 波动具有更清晰的物理边界和更小的相对变化，这使得 NAT 能够部分缓解 C2C 噪声对训练稳定性的不稳定影响。然而，随着 $\sigma_{\text{C}}$ 继续增加，精度显示出明显的下降趋势，表明 C2C 噪声仍然是限制训练精度的关键因素。总之，实现高精度片上训练不仅需要像 NAT 这样的算法补偿机制，还需要具有低非线性和最小 C2C 变化的可靠 eNVM。

图 10：不同 eNVM 器件类型下 NOVA 架构的能量和延迟分解。

### IV-D 硬件性能评估

#### IV-D1 能量消耗和延迟分解

为了评估器件参数与系统级性能之间的内在关系，本节比较了四种 eNVM 器件的片上训练性能：TaO<sub>x</sub>/TiO<sub>2</sub>、PCMO、IZO 和 CIPS/MoS<sub>2</sub>。详细的器件参数列在表 V 中。如图 10 所示，三种实验配置下的能量和延迟分解表明，训练阶段的总能量消耗和延迟由权重写入操作主导，而外围电路仅占可忽略的一部分。这一趋势与不同器件类型的写脉冲宽度和电压特性密切相关。

对于阻变式器件（如 ReRAM），单次编程脉冲的能量消耗高度依赖于器件电导、编程电压和脉冲宽度。更高的编程电压或更长的脉冲宽度会增加写入能量，引入更大的系统级开销。相比之下，FeFET 是电容式器件，其写入操作通过栅极电介质内的铁电极化翻转实现 [^14]。它们的主要能量消耗由等效栅极电容的充放电决定。因此，在简化的电容能量模型下，FeFET 的写入能量主要由等效电容和编程电压控制。尽管具有不同的能量机制，两种类型器件的权重更新延迟都由所需的编程脉冲数量和单次脉冲持续时间共同决定。

具体而言，TaO<sub>x</sub>/TiO<sub>2</sub> 采用 ±3 V 的高编程电压和 40 ms 的长脉冲宽度，导致每次更新的能量和延迟都很高。PCMO 将脉冲宽度减少到 10 ms，降低了能量消耗，但仍需要大量脉冲，限制了延迟的改善。IZO 由于其优越的线性度和可调性，在三个任务中实现了最短的训练延迟，即使在 10 ms 脉冲宽度下也减少了所需的脉冲数量。同时，CIPS/MoS<sub>2</sub> 在 ±1 V 的低电压下运行，产生最低的写入能量，在能效方面具有显著优势。然而，其 110 ms 的长写脉冲宽度增加了总训练时间，体现了能效和速度之间的经典权衡。

总之，图 10 中能量分解的分析证实，权重更新构成了基于 eNVM 的片上训练加速器的主要能量瓶颈，绝对主导了总能量预算。这强调了优化写入机制的关键重要性，例如降低编程电压和缩短脉冲宽度。值得注意的是，交叉开关阵列中模拟计算消耗的能量极低，充分展示了这类架构作为神经网络加速器的巨大能效潜力。

表 VI：不同基于 eNVM 的加速器的性能比较

| IMC 工作 | ISSCC2020 [^33] | ISSCC2022 [^32] | VLSI2022 [^8] | ISSCC2023 [^4] | N2022 [^34] | NE2020 [^38] | ICCAD2024 [^46] | TCASI2025 [^12] | NOVA（本工作）|
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 单元结构 | 1T1R | 1T1R | 1T1M | 1T1R+SRAM | 1T1R | 1T1R | 1T2F | 1T1R | 1T1F |
| 存储类型 | ReRAM | ReRAM | MRAM | ReRAM/SRAM | ReRAM | ReRAM | FeFET | ReRAM | FeFET |
| 工艺技术 | 130nm | 40nm | 22nm | 40nm | 130nm | 130nm | 45nm | 28nm | 32nm |
| ADC 精度 | N/A | 4b | 6b | 6b | N/A | 8b | 5b | 8b | 6b |
| 面积（mm<sup>2</sup>）| 1.79 | 0.027 | 0.225 | 20.25 | 159 | 0.0704 | 232.9 | N/A | 43.75 |
| 功耗（mW）| 2.2 | 0.113 | N/A | 21.3 | N/A | 7.438 | N/A | 72.4 (FP) 80.4 (BP) | 18.23 (FP) 20.59 (BP) |
| 漏电功耗 | 17uW | N/A | N/A | 0.43mW | N/A | N/A | 1.54mW | N/A | 0.368mW |
| 精度（输入，权重）| (1b, 4b) | (1b, 1b) | (1b, 4b) | (1b, 1b) | (4b, 4b) | (8b, 8b) | (8b, 8b) | (8b, 8b) | (8b, 8b) |
| 能效（TOPS/W）| 74 | 26.56 | 41.6 | 73.53 | 16 | 11.01 | 48.03 | 3.58 (FP) 3.26 (BP) | 51.08 (FP) 47.63 (BP) |
| 应用 | 训练 | 推理 | 推理 | 推理 | 训练 | 推理 | 推理 | 训练 | 训练 |

图 11：NOVA 架构的面积分解。

#### IV-D2 面积分解

图 11 展示了 NOVA 架构的面积分解，系统总面积为 43.75 mm<sup>2</sup>。ADC 占比最大，为 39.6%，表明 6 位 ADC 仍然是系统面积开销的主要来源。权重-梯度计算单元占总面积的 20.8%，表明显式的权重-梯度计算引入了不可忽视的硬件开销。缓冲器占 18.3%，反映了片上训练期间保留中间激活、误差、梯度和部分和所需的大量片上存储资源。移位加法器单元、片上互连和驱动器分别占总面积的 9.4%、5.5% 和 4.9%。相比之下，作为核心计算和存储单元的 FeFET 突触阵列仅占总面积的 1.4%，突出了交叉开关阵列的高面积效率。值得注意的是，虽然 ADC 和缓冲器占据了芯片面积的很大一部分，但它们对训练能量的贡献相对较低，因为它们仅在读出期间激活。相比之下，片上训练需要频繁的高电压、长脉冲编程操作来调整 eNVM 器件的电导状态，使电导更新成为系统能量消耗的主要来源。

### IV-E 相关工作与比较
#### IV-E1 与现有 eNVM 非理想特性缓解技术的比较

现有缓解 eNVM 器件非理想特性的方法可大致分为离芯片硬件感知训练和片上训练两类。离芯片方法通过在训练过程中注入器件非理想特性 [^28]、基于单元级电导感知的自适应量化 [^36]，或采用编程感知的重训练 [^5] 来提高部署后的推理精度。然而，这些方法中的反向传播和参数更新仍由离芯片软件执行。对于片上训练，文献 [^16] 中的工作采用双脉冲电导调谐方案来改善权重更新线性度，但其反向传播仍依赖外部软件，无法实现完整的端到端片上训练。文献 [^39] 中的工作通过比较网络自由相位和钳位相位之间的局部活动差异来计算权重更新，消除了对显式反向传播的需求。然而，该方法需要将前馈网络转换为双向 Hopfield 型网络，并以稀疏方式冗余映射权重矩阵及其转置，这不可避免地增加了存储和映射开销。文献 [^27] 中的工作采用基于动量的更新来缓解写入错误，但其有效性仍受限于器件更新线性度，在严重非线性情况下会导致收敛困难和精度下降。

总体而言，现有的片上训练方法仍受到训练循环不完整和对器件更新线性度强依赖的限制。相比之下，NOVA 在训练执行机制和非理想特性缓解策略上都有本质区别。在硬件层面，NOVA 采用具有可配置数据流的外围电路，在 eNVM 加速器内完全执行前向传播、反向传播和权重更新，实现了完整的端到端片上训练。在算法层面，NOVA 联合优化所提出的 NAT 正则化项和任务损失，主动降低高度非线性的中间电导区域的权重密度，并引导权重向相对稳定和近似线性的边界区域移动，最终最小化权重映射误差。实验结果表明，与文献 [^27] 中的现有方法相比，NOVA 在多个网络和数据集上平均实现了 15.1% 的精度提升。

#### IV-E2 硬件性能比较

如表 VI 所示，尽管 NOVA 面向更复杂的片上训练任务，但在 (8b, 8b) 输入和权重精度下，仍实现了 51.08 TOPS/W 的前向传播能效。在相同精度配置下，该指标超过了面向推理的 IMC 加速器文献 [^38] 和 [^46] 报告的 11.01 TOPS/W 和 48.03 TOPS/W。与主要采用低位宽配置的设计（包括文献 [^32] [^8] [^4]）相比，NOVA 在支持更高数值精度和完整训练数据流的同时，保持了具有竞争力的前向传播能效。此外，与专为片上训练设计的 eNVM 加速器相比，NOVA 在 (8b, 8b) 精度下实现了 51.08 TOPS/W 和 47.63 TOPS/W 的前向和反向传播能效。相对于低位宽片上训练设计 [^33] [^34]，NOVA 在支持更高输入和权重精度的同时，能效仍具有高度竞争力。特别是，在相同的 (8b, 8b) 精度下，其前向和反向传播能效分别是文献 [^12] 中设计的 14.27 倍和 14.61 倍，展示了数值精度和训练能效之间的良好平衡。

为了进一步量化 NOVA 相对于 GPU 平台的能效优势，我们采用 NVIDIA RTX 4090 GPU 的峰值 INT8 Tensor Core 能效作为参考基准。根据 NVIDIA 的官方技术文档 [^25]，RTX 4090 在 INT8 精度下的理论峰值能效约为 1.47 TOPS/W。相比之下，NOVA 在片上训练期间实现了 51.08 TOPS/W 和 47.63 TOPS/W 的前向和反向传播能效，对应平均能效为 49.36 TOPS/W。即使将 GPU 的理论峰值能效作为严格的参考标准，NOVA 的平均能效也约为 GPU 的 33.58 倍，进一步证明了基于 eNVM 的 IMC 架构在片上训练方面的显著能效潜力。

## V 结论

在本工作中，我们提出了一种基于 eNVM 的片上训练架构。首先，我们制备了基于 CIPS/MoS<sub>2</sub> 异质结构的 FeFET 器件，并使用测量数据对其电学特性进行了参数拟合和行为建模。基于该表征，我们进一步开发了一种训练算法，旨在缓解由 eNVM 器件非理想特性引起的精度下降。实验结果表明，即使在高度不对称的器件特性下，所提出的 NAT 算法也能达到与理想器件相当的训练精度。此外，与现有先进方法相比，所提出的设计表现出显著的能效优势。综合而言，这些结果表明，所提出的架构为利用 eNVM 技术实现高性能片上训练提供了一种实用的解决方案。

[^1]: S. Ambrogio, P. Narayanan, H. Tsai, R. M. Shelby, I. Boybat, C. Di Nolfo, S. Sidler, M. Giordano, M. Bodini, N. C. Farinha, et al. (2018) Equivalent-accuracy accelerated neural-network training using analogue memory. Nature 558 (7708), pp. 60–67. Cited by: §I.

[^2]: A. Ankit, I. El Hajj, S. R. Chalamalasetti, S. Agarwal, M. Marinella, M. Foltin, J. P. Strachan, D. Milojicic, W. Hwu, and K. Roy (2020) Panther: a programmable architecture for neural network training harnessing energy-efficient reram. IEEE Transactions on Computers 69 (8), pp. 1128–1142. Cited by: TABLE I, §I, §II-A, §II-A.

[^3]: F. Cai, J. M. Correll, S. H. Lee, Y. Lim, V. Bothra, Z. Zhang, M. P. Flynn, and W. D. Lu (2019) A fully integrated reprogrammable memristor–cmos system for efficient multiply–accumulate operations. Nature Electronics 2 (7), pp. 290–299. Cited by: §I.

[^4]: M. Chang, A. S. Lele, S. D. Spetalnick, B. Crafton, S. Konno, Z. Wan, A. Bhat, W. Khwa, Y. Chih, M. Chang, and A. Raychowdhury (2023) A 73.53tops/w 14.74tops heterogeneous rram in-memory and sram near-memory soc for hybrid frame and event-based target tracking. In IEEE International Solid-State Circuits Conference (ISSCC), Vol., pp. 426–428. External Links: [Document](https://dx.doi.org/10.1109/ISSCC42615.2023.10067544) Cited by: §I, §IV-E2, TABLE VI.

[^5]: W. Chen, F. Gu, I. Lin, G. L. Zhang, B. Li, and U. Schlichtmann (2023) A novel and efficient block-based programming for reram-based neuromorphic computing. In IEEE/ACM International Conference on Computer Aided Design (ICCAD), Vol., pp. 1–9. External Links: [Document](https://dx.doi.org/10.1109/ICCAD57390.2023.10323793) Cited by: Fig. 2, §II-B, §IV-E1.

[^6]: M. Cheng, L. Xia, Z. Zhu, Y. Cai, Y. Xie, Y. Wang, and H. Yang (2019) TIME: a training-in-memory architecture for rram-based deep neural networks. IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems 38 (5), pp. 834–847. External Links: [Document](https://dx.doi.org/10.1109/TCAD.2018.2824304) Cited by: TABLE I, §I.

[^7]: W. Choi, M. Kwak, S. Kim, and H. Hwang (2021) Neural network training acceleration with rram-based hybrid synapses. Frontiers in Neuroscience 15, pp. 690418. Cited by: §II-A.

[^8]: P. Deaville, B. Zhang, and N. Verma (2022) A 22nm 128-kb mram row/column-parallel in-memory computing macro with memory-resistance boosting and multi-column adc readout. In IEEE Symposium on VLSI Technology and Circuits, Vol., pp. 268–269. External Links: [Document](https://dx.doi.org/10.1109/VLSITechnologyandCir46769.2022.9830153) Cited by: §I, §IV-E2, TABLE VI.

[^9]: S. Diware, M. A. Yaldagard, and R. Bishnoi (2025) Hardware-aware quantization for accurate memristor-based neural networks. In IEEE/ACM International Conference on Computer-Aided Design (ICCAD), New York, NY, USA. External Links: ISBN 9798400710773, [Link](https://doi.org/10.1145/3676536.3698023) Cited by: §I.

[^10]: L. Gao, I. Wang, P. Chen, S. Vrudhula, J. Seo, Y. Cao, T. Hou, and S. Yu (2015) Fully parallel write/read in resistive synaptic array for accelerating on-chip learning. Nanotechnology 26, pp. 455204. External Links: [Document](https://dx.doi.org/10.1088/0957-4484/26/45/455204) Cited by: §II-C, §IV-C.

[^11]: X. Gao, Q. Chen, Q. Qin, L. Li, M. Liu, D. Hao, J. Li, J. Li, Z. Wang, and Z. Chen (2024) Realization of flexible in-memory computing in a van der waals ferroelectric heterostructure tri-gate transistor. Nano Research 17 (3), pp. 1886–1892. Cited by: §III-B1.

[^12]: Z. Guo, J. Jiang, D. Chen, J. Fang, J. Yang, J. Han, X. Xue, and X. Zeng (2025) EF-cim: an endurance friendly cim accelerator using embedded nvm with bit-aware wear leveling for efficient light-weight on-chip training in edge devices. IEEE Transactions on Circuits and Systems I: Regular Papers 72 (9), pp. 4697–4709. External Links: [Document](https://dx.doi.org/10.1109/TCSI.2024.3491736) Cited by: TABLE I, §I, §IV-E2, TABLE VI.

[^13]: R. Hasan, T. M. Taha, and C. Yakopcic (2017) On-chip training of memristor crossbar based multi-layer neural networks. Microelectron. J. 66 (C), pp. 31–40. External Links: ISSN 0026-2692, [Link](https://doi.org/10.1016/j.mejo.2017.05.005), [Document](https://dx.doi.org/10.1016/j.mejo.2017.05.005) Cited by: §I.

[^14]: M. Kim, I. Kim, and J. Lee (2022) CMOS-compatible compute-in-memory accelerators based on integrated ferroelectric synaptic arrays for convolution neural networks. Science Advances 8 (14), pp. eabm8537. External Links: [Document](https://dx.doi.org/10.1126/sciadv.abm8537) Cited by: TABLE I, §I, §II-C, §IV-C, §IV-D1.

[^15]: S. Kumar, A. Agarwal, and S. Mukherjee (2022) Electrical performance of large-area y2o3 memristive crossbar array with ultralow c2c variability. IEEE Transactions on Electron Devices 69 (7), pp. 3660–3666. External Links: [Document](https://dx.doi.org/10.1109/TED.2022.3172400) Cited by: §I, §II-B.

[^16]: C. Li, D. Belkin, Y. Li, P. Yan, M. Hu, N. Ge, H. Jiang, E. Montgomery, P. Lin, Z. Wang, et al. (2018) Efficient and self-adaptive in-situ learning in multilayer memristor neural networks. Nature communications 9 (1), pp. 2385. Cited by: §IV-E1.

[^17]: Q. Li, S. Wang, Z. Li, and et al. (2024) High-performance ferroelectric field-effect transistors with ultra-thin indium tin oxide channels for flexible and transparent electronics. Nature Communications 15, pp. 2686. External Links: [Document](https://dx.doi.org/10.1038/s41467-024-46878-5) Cited by: §II-C.

[^18]: S. Lim, JH. Bae, JH. Eum, et al. (2019) Adaptive learning rule for hardware-based deep neural networks using electronic synapse devices. Neural Computing and Applications 31, pp. 8101–8116. External Links: [Document](https://dx.doi.org/10.1007/s00521-018-3659-y) Cited by: TABLE I, §I.

[^19]: H. Liu, J. Xu, X. Liao, H. Jin, Y. Zhang, and F. Mao (2022) A simulation framework for memristor-based heterogeneous computing architectures. IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems 41 (12), pp. 5476–5488. External Links: [Document](https://dx.doi.org/10.1109/TCAD.2022.3152385) Cited by: TABLE I, §I, §I.

[^20]: T. Lu, X. Zhao, H. Liu, Z. Yan, R. Zhao, M. Shao, J. Yan, M. Yang, Y. Yang, and T. Ren (2023) Optimal weight models for ferroelectric synapses toward neuromorphic computing. IEEE Transactions on Electron Devices 70 (5), pp. 2297–2303. External Links: [Document](https://dx.doi.org/10.1109/TED.2023.3253466) Cited by: §I, §II-B, §II-C.

[^21]: Z. Lu, X. Wang, M. T. Arafin, H. Yang, Z. Liu, J. Zhang, and G. Qu (2024) An rram-based computing-in-memory architecture and its application in accelerating transformer inference. IEEE Transactions on Very Large Scale Integration (VLSI) Systems 32 (3), pp. 485–496. External Links: [Document](https://dx.doi.org/10.1109/TVLSI.2023.3345651) Cited by: §I.

[^22]: A. Mehonic and A. J. Kenyon (2022) Brain-inspired computing needs a master plan. Nature 604 (7905), pp. 255–260. Cited by: §I.

[^23]: K. Moon, A. Fumarola, S. Sidler, J. Jang, P. Narayanan, R. M. Shelby, G. W. Burr, and H. Hwang (2018) Bidirectional non-filamentary rram as an analog neuromorphic synapse, part i: material improvements and device measurements. IEEE Journal of the Electron Devices Society 6 (), pp. 146–155. External Links: [Document](https://dx.doi.org/10.1109/JEDS.2017.2780275) Cited by: §IV-C.

[^24]: N. Muralimanohar, R. Balasubramonian, and N. P. Jouppi (2009) CACTI 6.0: a tool to model large caches. Technical report Technical Report HPL-2009-85, HP Laboratories. Cited by: §IV-A2.

[^25]: NVIDIA Corporation (2022) NVIDIA ada lovelace gpu architecture. Note: [https://images.nvidia.cn/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf](https://images.nvidia.cn/aem-dam/Solutions/geforce/ada/nvidia-ada-gpu-architecture.pdf) White Paper Cited by: §IV-E2.

[^26]: J. C. Obi and I. C. Jecinta (2023) A review of techniques for regularization. International Journal of Research in Engineering and Science 11 (1), pp. 360–367. Cited by: §III-C.

[^27]: X. Peng, S. Huang, H. Jiang, A. Lu, and S. Yu (2021) DNN+neurosim v2.0: an end-to-end benchmarking framework for compute-in-memory accelerators for on-chip training. IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems 40 (11), pp. 2306–2319. External Links: [Document](https://dx.doi.org/10.1109/TCAD.2020.3043731) Cited by: TABLE I, §I, §I, §I, Fig. 2, §II-A, §II-B, §II-B, §II-B, §II-C, §III-B4, §IV-A2, §IV-E1, §IV-E1.

[^28]: M. J. Rasch, C. Mackin, M. Le Gallo, A. Chen, A. Fasoli, F. Odermatt, N. Li, S. Nandakumar, P. Narayanan, H. Tsai, et al. (2023) Hardware-aware training for large-scale and diverse deep learning inference workloads using in-memory computing-based accelerators. Nature communications 14 (1), pp. 5282. Cited by: TABLE I, §I, §I, §I, §IV-E1.

[^29]: A. Sebastian, M. Le Gallo, R. Khaddam-Aljameh, and E. Eleftheriou (2020) Memory devices and applications for in-memory computing. Nature Nanotechnology 15, pp. 529–544. External Links: [Document](https://dx.doi.org/10.1038/s41565-020-0655-z) Cited by: §II-A, §II-A.

[^30]: A. Shafiee, A. Nag, N. Muralimanohar, R. Balasubramonian, J. P. Strachan, M. Hu, R. S. Williams, and V. Srikumar (2016) ISAAC: a convolutional neural network accelerator with in-situ analog arithmetic in crossbars. In 2016 ACM/IEEE 43rd Annual International Symposium on Computer Architecture (ISCA), Vol., pp. 14–26. External Links: [Document](https://dx.doi.org/10.1109/ISCA.2016.12) Cited by: §II-A.

[^31]: J. Shi and Z. Zeng (2021) Design of in-situ learning bidirectional associative memory neural network circuit with memristor synapse. IEEE Transactions on Emerging Topics in Computational Intelligence 5 (5), pp. 743–754. External Links: [Document](https://dx.doi.org/10.1109/TETCI.2020.3005703) Cited by: TABLE I, §I.

[^32]: S. D. Spetalnick, M. Chang, B. Crafton, W. Khwa, Y. Chih, M. Chang, and A. Raychowdhury (2022) A 40nm 64kb 26.56TOPS/W 2.37 Mb/mm ${}^{2}$ RRAM Binary/Compute-in-Memory Macro with 4.23 $\times$ Improvement in Density and 75% Use of Sensing Dynamic Range. In IEEE International Solid-State Circuits Conference (ISSCC), Vol. 65, pp. 1–3. External Links: [Document](https://dx.doi.org/10.1109/ISSCC42614.2022.9731725) Cited by: §I, §IV-E2, TABLE VI.

[^33]: W. Wan, R. Kubendran, S. B. Eryilmaz, W. Zhang, Y. Liao, D. Wu, S. Deiss, B. Gao, P. Raina, S. Joshi, H. Wu, G. Cauwenberghs, and H.-S. P. Wong (2020) 33.1 a 74 tmacs/w cmos-rram neurosynaptic core with dynamically reconfigurable dataflow and in-situ transposable weights for probabilistic graphical models. In IEEE International Solid-State Circuits Conference (ISSCC), Vol., pp. 498–500. External Links: [Document](https://dx.doi.org/10.1109/ISSCC19947.2020.9062979) Cited by: §I, §IV-E2, TABLE VI.

[^34]: W. Wan, R. Kubendran, C. Schaefer, S. B. Eryilmaz, W. Zhang, D. Wu, S. Deiss, P. Raina, H. Qian, B. Gao, et al. (2022) A compute-in-memory chip based on resistive random-access memory. Nature 608 (7923), pp. 504–512. Cited by: §I, §I, §II-A, §IV-E2, TABLE VI.

[^35]: S. Wu, G. Li, F. Chen, and L. Shi (2018) Training and inference with integers in deep neural networks. arXiv preprint arXiv:1802.04680. Cited by: §III-C, §III-D.

[^36]: Z. Xiao, V. B. Naik, J. H. Lim, Y. Hou, Z. Wang, and Q. Shao (2024) Adapting magnetoresistive memory devices for accurate and on-chip-training-free in-memory computing. Science Advances 10 (38), pp. eadp3710. External Links: [Document](https://dx.doi.org/10.1126/sciadv.adp3710), [Link](https://www.science.org/doi/abs/10.1126/sciadv.adp3710), https://www.science.org/doi/pdf/10.1126/sciadv.adp3710 Cited by: §IV-E1.

[^37]: J. Xu, Y. Zheng, F. Li, D. Stathis, R. Shen, H. Chu, A. Lansner, L. Zheng, Z. Zou, and A. Hemani (2024) Modeling cycle-to-cycle variation in memristors for in-situ unsupervised trace-stdp learning. IEEE Transactions on Circuits and Systems II: Express Briefs 71 (2), pp. 627–631. External Links: [Document](https://dx.doi.org/10.1109/TCSII.2023.3309329) Cited by: TABLE I, §I.

[^38]: P. Yao, H. Wu, B. Gao, J. Tang, Q. Zhang, W. Zhang, J. J. Yang, and H. Qian (2020) Fully hardware-implemented memristor convolutional neural network. Nature 577 (7792), pp. 641–646. Cited by: §I, §II-A, §IV-E2, TABLE VI.

[^39]: S. Yi, J. D. Kendall, R. S. Williams, and S. Kumar (2023) Activity-difference training of deep neural networks using memristor crossbars. Nature Electronics 6 (1), pp. 45–51. Cited by: TABLE I, §I, §IV-E1.

[^40]: Y. Yilmaz and F. Gül (2024) Neuro-inspired hardware solutions for high-performance computing: a tio2-based nano-synaptic device approach with backpropagation. Integr. VLSI J. 97 (C). External Links: ISSN 0167-9260, [Link](https://doi.org/10.1016/j.vlsi.2024.102206), [Document](https://dx.doi.org/10.1016/j.vlsi.2024.102206) Cited by: TABLE I, §I.

[^41]: S. Yu, W. Shim, X. Peng, and Y. Luo (2021) RRAM for compute-in-memory: from inference to training. IEEE Transactions on Circuits and Systems I: Regular Papers 68 (7), pp. 2753–2765. External Links: [Document](https://dx.doi.org/10.1109/TCSI.2021.3072200) Cited by: §II-B, §II-C.

[^42]: W. Zhang, P. Yao, B. Gao, Q. Liu, D. Wu, Q. Zhang, Y. Li, Q. Qin, J. Li, Z. Zhu, et al. (2023) Edge learning using a fully integrated neuro-inspired memristor chip. Science 381 (6663), pp. 1205–1211. Cited by: §I.

[^43]: W. Zhang, B. Gao, J. Tang, P. Yao, S. Yu, M. Chang, H. Yoo, H. Qian, and H. Wu (2020) Neuro-inspired computing chips. Nature electronics 3 (7), pp. 371–382. Cited by: §I.

[^44]: W. Zhang, X. Peng, H. Wu, B. Gao, H. He, Y. Zhang, S. Yu, and H. Qian (2019) Design guidelines of rram based neural-processing-unit: a joint device-circuit-algorithm analysis. In Proceedings of the 56th Annual Design Automation Conference (DAC), pp. 1–6. Cited by: §II-A.

[^45]: W. Zhao and Y. Cao (2006) New generation of predictive technology model for sub-45 nm early design exploration. IEEE Transactions on Electron Devices 53 (11), pp. 2816–2823. External Links: [Document](https://dx.doi.org/10.1109/TED.2006.884077) Cited by: §IV-A2.

[^46]: Y. Zhou, T. Kämpfe, K. Ni, H. Amrouch, C. Zhuo, and X. Yin (2025) TReCiM: lower power and temperature-resilient multibit 2fefet-1t compute-in-memory design. In IEEE/ACM International Conference on Computer Aided Design (ICCAD), ICCAD '24, New York, NY, USA. External Links: ISBN 9798400710773, [Link](https://doi.org/10.1145/3676536.3676792), [Document](https://dx.doi.org/10.1145/3676536.3676792) Cited by: §I, §IV-E2, TABLE VI.

[^47]: Z. Zhu, H. Sun, T. Xie, Y. Zhu, G. Dai, L. Xia, D. Niu, X. Chen, X. S. Hu, Y. Cao, Y. Xie, H. Yang, and Y. Wang (2023) MNSIM 2.0: a behavior-level modeling tool for processing-in-memory architectures. IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems 42 (11), pp. 4112–4125. External Links: [Document](https://dx.doi.org/10.1109/TCAD.2023.3251696) Cited by: §IV-A2.
