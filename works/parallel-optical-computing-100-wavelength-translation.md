---
sourceUrl: https://link.springer.com/content/pdf/10.1186/s43593-025-00088-8.pdf
sourceTitle: Parallel optical computing capable of 100-wavelength multiplexing
sourceDoi: 10.1186/s43593-025-00088-8
sourcePublisher: eLight
sourceDate: 2025
sourceAuthors: Xiao Yu, Ziqi Wei, Fangyuan Sha, Xinyu Wang, Yanqi Chu, Zhen Wang, Xilin Han, Hongwei Wang, Shulan Yi, Yuhu Cheng, Guangwei Hu, Peng Xie
sourceFigureCount: 11
pipelineRunId: 20260831-parallel-optical-computing
pipelineSource: translate/20260831-parallel-optical-computing/works-ready/parallel-optical-computing-100-wavelength-translation.md
translatedAt: 2026-08-31
---

(2025) 5:10
Yu et al. eLight
https://doi.org/10.1186/s43593-025-00088-8

elight.springeropen.com

Open Access

LETTER

支持 100 波长复用的并行光计算
Xiao Yu1†, Ziqi Wei2,3†, Fangyuan Sha1†, Xinyu Wang1, Yanqi Chu1, Zhen Wang1, Xilin Han1*, Hongwei Wang4,
Shulan Yi1, Yuhu Cheng1,3, Guangwei Hu4*   and Peng Xie1,3*

摘要
在人工智能时代，计算硬件至关重要，各种新型计算模式正被探索。使用光子作为信息载体进行信息处理，凭借其丰富的内禀自由度，可实现低损耗、高速度、低延迟、低功耗和高并行性。本文利用内禀频率通道，提出并演示了一种由孤子微梳（soliton microcomb）光源、宽带马赫-曾德尔干涉仪（Mach–Zehnder interferometer, MZI）网格和并行 MZI 网格计算模型驱动的并行光计算架构。实验验证了该系统能够执行超过 100 个频率通道的复用并行光信息处理。谱一致性（spectral consistency）和矩阵一致性（matrix consistency）均超过 0.9。这一成果通过超高并行性实现了 100 倍（甚至更高）的光计算能力提升，而无需扩大芯片尺寸，为未来光计算机提供了一种新的技术路径。

关键词 光子芯片，并行光计算，100 波长复用

1 引言
人工智能的快速发展和数据量的指数级增长加剧了对下一代计算架构的需求，这种架构需要结合高吞吐量、能效和超低延迟的优势 [1–3]。超越纳米电子芯片（正接近摩尔定律所规定的基本极限）的下一代计算架构正被追求。光计算作为一种有前景的候选方案应运而生，因为光子能够提供高带宽、低延迟和高能效。其模式从基于空间光调制器（spatial light modulator）、光栅和成像系统的衍射光学，用于图像分类器 [4, 5]、机器学习 [6–9] 和各种其他算子 [10–12]，延伸到近期的片上光子学，具有与标准 CMOS 半导体代工制造兼容的集成和/或可编程光子源、干涉仪和调制器。光学神经网络 [5, 10, 13–26]、神经形态计算（neuromorphic computing）[25, 27]、通用处理器 [28–36] 等已被演示。

然而，可扩展性仍然是一个关键问题，因为更高的光计算能力需要更多的片上元件。举例来说，大多数片上可编程光子单元的尺寸约为 10 ~ 100 微米，在 4 英寸晶圆上最多可容纳 10,000 个单元。进一步增大光子芯片尺寸将导致累积计算误差、更高成本、调制不同步以及封装风险，这些都限制了系统的可扩展性。因此，可扩展的片上光计算需求很高，但仍在开发中。

利用光子的内禀自由度，并行光计算已被探索。模式复用光计算（mode-multiplexing optical computing）已被开发用于解决可扩展性问题 [37]，但遇到了严重的串扰（crosstalk）问题。波长域光计算通过在单个芯片内通过不同波长资源对多个数据流进行编码和同时处理而被探索。这提高了数据吞吐量，对于扩展光子神经网络至关重要 [38–40]。具体而言，基于调制器的波分复用（wavelength division multiplexing, WDM）计算被提出用于高速向量-数字乘法 [41]。基于微环谐振器（microring resonator, MRR）和相变材料权重库的 WDM 光计算 [17, 32, 35, 42] 可以支持使用波长编码输入向量的向量-矩阵乘法。在众多光计算技术中，基于 MZI 网格的光计算支持使用仅空间编码的向量进行可编程矩阵乘法，这为通过有效融合更多维度（如频率通道）实现并行光计算提供了可能。然而，这种能够通过结合频率和空间自由度进行并行矩阵-矩阵计算的光学张量核（optical tensor core）在很大程度上仍未被探索。

本文提出并演示了由孤子微梳光源 [43] 和 MZI 网络驱动的并行光计算架构。我们的系统集成了孤子微梳作为多波长光源，配备大规模可编程矩阵电压板作为驱动器，通过宽带 MZI 阵列实现并行矩阵运算（图 1a, b）。建立 100 通道相干光源具有挑战性，受限于传统激光光源的可扩展性。孤子微梳作为多波长光源为单芯片上的多通道相干光源提供了可扩展的解决方案。为了补偿多波长 MZI 网格中的非平凡误差和色散效应，我们提出了波长自适应相位补偿框架，并在 100 个波长通道上实现了超过 0.9 的矩阵一致性。最后，我们展示了 100 频率并行计算，并使用 5 × 5 MZI 网格实现了每周期最多 2500 次乘加（multiply-accumulate, MAC）运算。我们的工作释放了光子用于计算的内禀自由度，并展示了一种通过高并行性将计算能力提升数个数量级而无需增加芯片面积的途径，这对于 AI、量子信息科学等领域都很重要。

第 2/10 页

2 结果
2.1 并行光计算架构

如图 1a 所示的并行光计算架构由微梳驱动，能够在计算核心内实现多波长复用处理。在该方案中，微梳充当多波长光源，能够提供数百条频率线。解复用器（demultiplexer）选择目标频率线，允许不同频率独立加载数据。计算核心利用 MZI 阵列并行处理所有信息。随后，解复用器滤出频率线，探测器对计算结果进行采样。图 1b 展示了多波长复用光子计算架构，系统地集成了三个功能模块：(1) 基于微梳的并行向量加载，(2) 并行光计算核心（见图 1c），以及 (3) 并行输出向量提取。

硅基微谐振器的自由谱范围（free spectral range）为 0.4 nm，经过精确色散工程设计，在 C 波段表现出反常色散（anomalous dispersion）。微腔与光纤阵列封装，每个端面的耦合损耗为 3 dB。使用高精度闭环程序的主动热控制器能够精确控制微腔的工作温度。为了克服红移区域的热效应，我们实施了双激光热补偿协议 [39]。主泵浦激光器（片上功率 500 mW）提供参量增益（parametric gain），而来自 150 MHz 声光调制器（acousto-optic modulator, AOM）的辅助激光器产生受控的热平衡。通过热控制同步优化泵浦失谐和辅助调制频率，确定性地产生了 50 GHz 重复率的单孤子态（图 1c）。这产生了超过 100 条梳齿线，足以在国际电信联盟（International Telecommunication Union, ITU）50 GHz 网格间距下实现 100 波长操作，完全兼容商用 WDM 器件。更多详细信息见补充信息 S1。孤子微梳产生后，在每个波长通道上加载数据非常重要。图 2a 描述了微梳线的向量编码子系统。孤子微梳源的频率线通过密集复用元件滤出。每条微梳线被分成 N 个通道并耦合到 5 个调制器中。每个频率分量由一个复用器（multiplexer）收集。频率通道作为 5 × N 矩阵进入 MZI 网络。更多详细信息见补充信息 S2。通过增加调制器规模和选定的微梳线，该子系统可行地演示 100 波长复用和矩阵编码。微梳的相干、高密度和易于集成特性使得在单个光芯片上建立多通道独立多端口干涉成为可能，这将光计算带入超高并行领域。

MZI 网格将作为光计算的矩阵乘法单元，波长不敏感特性对于并行计算非常重要。这是在绝缘体上硅（silicon-on-insulator, SOI）平台上使用 90 nm CMOS 兼容工艺制造的（见补充信息 S3）。在基于 MZI 的光计算芯片中，网格由宽带 MZI 组件组成，如图 2b 所示。宽带多端口干涉系统中出现的挑战是 MZI 组件中和沿不同光路发生的色散。为了在宽波长范围内保持一致性，波导和 MZI 经过精心设计以实现波长不敏感。在 MZI 组件中，分束器和臂波导设计都显著影响带宽。在本研究中，我们优化了耦合区域的宽带多模干涉仪（Multimode Interferometer, MMI），以最小化 C 波段的色散效应。宽带传输光谱见补充信息 S5。图 2d 显示了 MZI 设计的传输率与施加电压的仿真结果。假设 MZI 具有等长臂，并承认热致折射率变化是波长相关的，我们观察到图 2d 中 1530 nm 和 1570 nm 处模拟传输轨迹的轻微差异，这可以通过后校正方法进行补偿。计算核心采用为宽带操作（C 波段）设计的三角形 MZI 网格 [44]，如图 3b 所示。每个 MZI 阶段都集成了热光相移器（thermo-optic phase shifter），校准后相邻 MZI 网格之间的串扰 < 1%。MZI 处理器通过自主开发的可编程电压源（16 位精度）进行编程，如图 1b 所示（详见补充信息 S4）。输出向量通过 50 GHz 间距的密集 WDM 进行解复用，以进行并行光电探测。基于实验装置，不同波长处的向量-矩阵乘法可以重组为矩阵-矩阵乘法，如图 1c 所示。

2.2 MZI 网格和色散效应的误差校正

建立了并行计算模式的总体框架后，我们强调误差校正的重要性，特别是在我们的波长复用 MZI 网格中。在多端口干涉系统中，误差主要来源于两个方面：制造引起的误差和串扰引起的相位误差。这些非理想效应需要通过一系列优化方法开发误差缓解策略，包括通过光学组件反向传播的原位基于梯度的训练 [45, 46]、梯度下降算法 [47] 和硬件误差校正方法 [48]。传统 MZI 矩阵模型表现出一个关键局限：单波长假设忽略了色散效应，由于不平衡的传播路径而发生波长相关的干涉。为了解决这些局限并考虑色散效应，我们提出了波长自适应相位补偿框架，如图 2c 所示。

这种多波长 MZI 由两个宽带 50:50 分束器（2 × 2 MMI）和两个相移器组成。数值仿真验证了 MMI 组件在 1500–1600 nm 范围内具有 < 1% 的保真度变化，实验结果也验证了该设计。幺正运算可以用一个 2 × 2 矩阵描述：

 ′ 

iφ 0
1 eiφ 0 1 i
1 i
e
T (θ , φ) =
i 1
i 1
0 1
2 0 1




−eiφ cos θ eiφ sin θ
eiφ 0
= eiθ
= eiθ
· R(θ),
sin θ
cos θ
0 1
(1)

其中 φ' 和 φ 是上臂的单模相移，θ = (φ' + π)/2（见图 2b）。在传输矩阵的一般形式中，耦合强度调整和相位调整是结合的，这使得独立操纵它们变得困难。为了计算方便，我们期望传输矩阵可以分解为对角矩阵（相移项）和实旋转矩阵（耦合强度项）的乘积：R(·) 是 2 × 2 实旋转矩阵：


− cos θ sin θ
R(θ) =
(2)
sin θ cos θ

我们发现相位项 eiθ 在多波长并行计算系统中引入了相邻调制器的调制项。应考虑累积相位的补偿。我们假设一个具有三角形元件排列的 MZI 架构。我们通过调整输入光相位 α 和臂相位 φ 证明了一种补偿策略。方程 3 描述了矩阵的相位补偿条件。如果满足这些方程，每条路径的相位差项 eiθ 将被补偿。在方程 3 中，θ 和 α 由目标矩阵给出，而 Δφi,j 是可控参数，对应于每个 MZI 输出臂的加热器 φ：

内部环路（红色）：θj+1,k+1 + Δφj+1,k+1 − θj,k − Δφj+1,k = 0
左环路（蓝色）：αj+1 +θj+1,1 + Δφj+1,1 − αj = 0
右环路（绿色）：θ1,k+1 + Δφ1,k+1 − Δφ1,k = 0
顶部环路（黑色）：α1 +θ1,1 + Δφ1,1 = 0
(3)

其中 j, k ∈ N* 且 Δφj,k def= φj,k − φ̃j,k + π。

求解这些方程并乘以所有幺正矩阵后，可以相应地确定所有相位 φ。

执行并行光计算时，由于色散，θ 和 φ随波长 λ 变化，为每个 MZI 引入色散误差。为了验证该效应，我们假设一个二维输出向量 (O) 和输入向量 (I)：

(4)

O = T (θ, φ) · I

在三角形 MZI 网格中，相位差 δθ 和 δφ 沿网络累积，可估计为 1%。通过应用误差函数泰勒展开的一阶补偿，色散误差可以得到显著缓解。下一节展示的 20 个波长和 3 个随机矩阵的误差校正结果证明了该方法的有效性。

2.3 实验结果

并行光计算系统的有效性由两个基本基准决定：各种输出的谱一致性和系统演示目标矩阵的编程保真度（programming fidelity）。高谱一致性和编程保真度对于最小化不同波长间的计算误差至关重要。

2.4 谱一致性测试

我们通过将微梳源注入随机配置的 MZI 网格，测量了 MZI 网格在五个输出端口的传输光谱。图 3a 显示了单孤子微梳的参考光谱，具有标准双曲正割平方轮廓。图 3b 描绘了传播长度相同的五个输出端口的输出光谱。如图 3c 所示，前两个输出的光谱在可接受的容差范围内，验证了光计算系统可以在不同波长间保持一致性。我们比较了通过芯片上干涉光路的不同波长的两组输出功率。黄色和橙色点遵循相同的趋势。谱一致性 Cdb 的定量定义是在线性误差校正后取两个输出端口之间差异的标准偏差 estd,db（以 dB 为单位）：

Cdb =

1
10estd,db /10

.

(5)

标准偏差被转换为线性误差水平。当两个光谱完全匹配时，estd,db = 0 且 Cs = 1。当 estd,db 增加时，Cs 从 1 减小到 0。测量的标准误差 estd,db = 0.447 dB，谱一致性 Cs = 0.902。该值表明在 40 nm 光谱范围内两个通道之间存在 10% 的误差，使百级波长复用成为可能。

为了检验特定向量-矩阵乘法任务的一致性，将矩阵配置为随机状态，并在四个不同波长（1547.4 nm、1547.8 nm、1548.2 nm、1548.6 nm）测量输出向量，如图 3d 所示。向量一致性（线性刻度）通过公式计算：

Clin = 1 − estd,lin ,

(6)

其中 estd,lin 是每个独立通道的综合标准偏差。计算得到的向量一致性为 0.964。在宽带向量-矩阵乘法结果中，光的色散在 1530 nm 和 1570 nm 处引入了不平衡响应，如图 3c 所示。为了进一步说明随机测试，输出向量被降维并在 3D 空间中可视化。通道 1 至 3 的输出功率混合，三个端口的归一化功率定义了一个 3D 向量。不同波长下相同测试的输出向量用相同颜色编码，如图 3e 所示。不同颜色随机分散是因为涉及随机矩阵。但相同颜色的输出向量紧密聚集，这进一步验证了不同波长下 MAC 的一致性。这种高谱一致性已通过多达 20 个波长通道的测量进一步验证，如补充信息 S7 所示。

2.5 矩阵运算的高保真可编程性

通过建立端口到端口测量来执行矩阵编码实验，以检验我们并行光计算系统的保真度。端口到端口测量涉及通过应用信号向量（[1 0 0 0 0]T、[0 1 0 0 0]T，...）扫描每个输入，同时测量每个输出以形成综合图。在并行光计算系统上配置了单位矩阵和随机矩阵（详见补充信息 S6）。如图 4a 所示，实验测量的输出功率图再现了在 MZI 网格上配置的单位矩阵。将结果矩阵与单位矩阵进行比较，并通过 Frobenius 范数计算平均保真度：

D = A − S,

(7)


 5 5
   
dij ,
‖D‖F = 

(8)

i=1 j=1


 5 5
   
sij ,
‖S‖F = 

(9)

‖D‖F
‖S‖F

(10)

i=1 j=1

F =1−

其中 A 和 S 是测量矩阵和编程矩阵，||D||F 是差异矩阵的 Frobenius 范数，||S||F 是编程矩阵的 Frobenius 范数。F 是光计算系统的保真度。计算得到的保真度为 0.861。通过提高矩阵初始化精度和在未来开发中添加相位补偿，可以提高保真度（见补充信息 S8）。如图 4b 所示的随机矩阵端口到端口图与编程矩阵相比显示出 0.907 的平均保真度。这种具有可编程性的保真度使我们的并行光计算方案适用于某些人工神经网络中的各种线性层。应用矩阵的详细信息列于补充信息 S6。

2.6 多波长矩阵的定量评估

我们最后提供了 MAC 运算宽带性能的定量评估，多达 20 个波长通道。详细过程见补充信息 S7。在此，我们定义矩阵一致性 CM，它表示端口到端口扫描功率图的平均误差。矩阵一致性通过对 20 个波长的功率图与参考功率图的差异取平均值来计算：

CM =

rank(M)
 20

i,j=1

=1

M (ai,j )−Mref (ai,j )
20

rank(M )

,

(11)

其中 M 是波长 λ 处的功率图，Mref 是在 1530 nm 测量的参考功率图，ai,j 是矩阵 M 中的元素，rank(M) 是 M 的秩，用于将矩阵一致性归一化为 1。图 5 显示了误差校正后 20 个波长和 3 个不同矩阵的平均误差图。我们进一步对误差校正前后的 CM 进行基准测试。表 1 中显示的实验结果表明，误差校正后平均一致性提高到 90% 以上。这些结果表明了在 40 nm 范围内并行光计算的有效性，覆盖 100 个波长通道。
MZI 网格由自制的高精度 64 通道矩阵电压源驱动，该电压源在 0 至 10 V 范围内提供 0.001 V 的精度。系统温度由 TEC（热电控制器）控制。详细信息见补充信息 S4。

## 补充信息

在线版本包含补充材料，可通过以下链接获取：https://​doi.​org/​10.​1186/​s43593-​025-​00088-8.

补充材料 1

## 致谢

作者衷心感谢中国科学院上海光学精密机械研究所的陈卫标教授、侯霞教授、张景宇和王军教授，感谢他们在提供实验设备和对本研究项目进行建设性讨论方面的帮助。本工作得到国家人才基金（24 K2525801）、中国科学院上海光学精密机械研究所人才基金（24 JR521001）和上海市玉兰人才计划浦江项目（24PJD125）的支持。

## 作者贡献

P. X. 构思了本工作的设计。X. H.、X. Y.、Z. W. 和 F. S. 设计了器件。Z. W.、Y. C.、Y. C. 和 X. Y. 开发了理论模型和算法。X. Y.、F. S.、X. W. 和 T. Y. 参与了实验工作。X. Y.、F. S.、Z. W.、X. H.、S. Y.、H. W.、G. H. 和 P. X. 参与了数据分析和讨论。X. Y.、X. W.、Z. W.、G. H. 和 P. X. 撰写了稿件。P. X.、G. H.、X. H. 和 X. Y. 监督了整个项目。

Yu et al. eLight (2025) 5:10

## 数据和材料的可获取性

评估本文结论所需的所有数据均已呈现在论文和/或补充材料中。

## 声明

### 利益冲突

作者声明无利益冲突。

收稿日期：2025 年 3 月 4 日  修回日期：2025 年 4 月 28 日  接受日期：2025 年 4 月 29 日

## 参考文献

1. C.M. Bishop, Pattern Recognition and Machine Learning, Softcover reprint of the original 1st edition 2006 (corrected at 8th printing 2009) (Springer, New York, New York, NY, 2016)
2. Y. LeCun, Y. Bengio, G. Hinton, Deep learning. Nature 521, 436 (2015)
3. M.I. Jordan, T.M. Mitchell, Machine learning: Trends, perspectives, and prospects. Science 349, 255 (2015)
4. B. Bai, Y. Li, Y. Luo, X. Li, E. Çetintaş, M. Jarrahi, A. Ozcan, All-optical image classification through unknown random diffusers using a single-pixel diffractive network, Light: Sci. Appl. 12, 69 (2023)
5. Z. Xue, T. Zhou, Z. Xu, S. Yu, Q. Dai, L. Fang, Fully forward mode training for optical neural networks. Nature 632, 280 (2024)
6. X. Lin, Y. Rivenson, N.T. Yardimci, M. Veli, M. Jarrahi, A. Ozcan, All-Optical Machine Learning Using Diffractive Deep Neural Networks. Science 361, 1004 (2018)
7. G. Wetzstein, A. Ozcan, S. Gigan, S. Fan, D. Englund, M. Soljačić, C. Denz, D.A.B. Miller, D. Psaltis, Inference in artificial intelligence with deep optics and photonics. Nature 588, 39 (2020)
8. J. Hu, D. Mengu, D.C. Tzarouchis, B. Edwards, N. Engheta, A. Ozcan, Diffractive optical computing in free space. Nat. Commun. 15, 1525 (2024)
9. Q. Jia et al., Partially coherent diffractive optical neural network. Optica 11, 1742 (2024)
10. Z. Wang et al., Single-layer spatial analog meta-processor for imaging processing. Nat. Commun. 13, 2188 (2022)
11. T. Zhu, Y. Zhou, Y. Lou, H. Ye, M. Qiu, Z. Ruan, S. Fan, Plasmonic computing of spatial differentiation. Nat. Commun. 8, 15391 (2017)
12. T. Zhu, C. Guo, J. Huang, H. Wang, M. Orenstein, Z. Ruan, S. Fan, Topological optical differentiator. Nat. Commun. 12, 680 (2021)
13. C. Huang et al., Silicon photonic-electronic neural network for fibre nonlinearity compensation. Nat. Electron. 4, 837 (2021)
14. Y. Shen et al., Deep learning with coherent nanophotonic circuits. Nature Photon 11, 441 (2017)
15. T. Fu, Y. Zang, Y. Huang, Z. Du, H. Huang, C. Hu, M. Chen, S. Yang, H. Chen, Photonic machine learning with on-chip diffractive optics. Nat. Commun. 14, 70 (2023)
16. J. Cheng et al., Multimodal deep learning using on-chip diffractive optics with in situ training capability. Nat. Commun. 15, 6189 (2024)
17. S. Hong et al., Versatile parallel signal processing with a scalable silicon photonic chip. Nat. Commun. 16, 288 (2025)
18. X. Meng et al., Compact optical convolution processing unit based on multimode interference. Nat. Commun. 14, 3000 (2023)
19. D. Wang, Y. Nie, G. Hu, H.K. Tsang, C. Huang, Ultrafast silicon photonic reservoir computing engine delivering over 200 TOPS. Nat. Commun. 15, 10841 (2024)
20. X. Wang, P. Xie, B. Chen, X. Zhang, Chip-based high-dimensional optical neural network. Nano-Micro Lett. 14, 221 (2022)
21. B. Dong et al., Partial coherence enhances parallelized photonic computing. Nature 632, 55 (2024)
22. L.G. Wright, T. Onodera, M.M. Stein, T. Wang, D.T. Schachter, Z. Hu, P.L. McMahon, Deep physical neural networks trained with backpropagation. Nature 601, 549 (2022)
23. H.H. Zhu, Space-efficient optical computing with an integrated chip diffractive neural network. Nat. Commun. 13, 1044 (2022)
24. T. Wang, M.M. Sohoni, L.G. Wright, M.M. Stein, S.-Y. Ma, T. Onodera, M.G. Anderson, P.L. McMahon, Image sensing with multilayer, nonlinear optical neural networks. Nat. Photon. 17, 408 (2023)
25. J. Feldmann, N. Youngblood, C.D. Wright, H. Bhaskaran, W.H.P. Pernice, All-optical spiking neurosynaptic networks with self-learning capabilities. Nature 569, 208 (2019)
26. B.J. Shastri, A.N. Tait, T. Ferreira De Lima, W.H.P. Pernice, H. Bhaskaran, C.D. Wright, P.R. Prucnal, Photonics for artificial intelligence and neuromorphic computing. Nat. Photon. 15, 102 (2021)
27. Y. Zhang, S. Xiang, C. Yu, S. Gao, Y. Han, X. Guo, Y. Zhang, Y. Shi, Y. Hao, Photonic neuromorphic pattern recognition with a spiking DFB-SA laser subject to incoherent optical injection. Laser Photon. Rev. 19, 2400482 (2025)
28. H. Shu et al., Microcomb-driven silicon photonic systems. Nature 605, 457 (2022)
29. W. Liu, M. Li, R.S. Guzzon, E.J. Norberg, J.S. Parker, M. Lu, L.A. Coldren, J. Yao, A fully reconfigurable photonic integrated signal processor. Nat. Photon. 10, 190 (2016)
30. D. Marpaung, J. Yao, J. Capmany, Integrated microwave photonics. Nat. Photon. 13, 80 (2019)
31. N. Qian, D. Zhou, H. Shu, M. Zhang, X. Wang, D. Dai, X. Deng, W. Zou, Analog parallel processor for broadband multifunctional integrated system based on silicon photonic platform, Light:s Sci. Appl. 14, 71 (2025)
32. S. Xu, J. Wang, S. Yi, W. Zou, High-order tensor flow processing using integrated photonic circuits. Nat. Commun. 13, 7970 (2022)
33. W. Zhou, B. Dong, N. Farmakidis, X. Li, N. Youngblood, K. Huang, Y. He, C. David Wright, W. H. P. Pernice, and H. Bhaskaran, In-memory photonic dot-product engine with electrically programmable weight banks, Nat. Commun. 14, 2887 (2023).
34. B. Dong et al., Higher-dimensional processing using a photonic tensor core with continuous-time data. Nat. Photon. 17, 1080 (2023)
35. J. Feldmann et al., Parallel convolutional processing using an integrated photonic tensor core. Nature 589, 52 (2021)
36. X. Jiang, Z. He, B. Wu, J. Cheng, J. Xu, H. Zhou, J. Dong, C.-W. Qiu, X. Zhang, Programmable Photonic Solver for Computationally Complex Problems. ACS Photonics 10, 4340 (2023)
37. Q. Ling, P. Dong, Y. Chu, X. Dong, J. Chen, D. Dai, Y. Shi, On-chip optical matrix-vector multiplier based on mode division multiplexing. Chip 2, 100061 (2023)
38. S. Hua et al., An integrated large-scale photonic accelerator with ultralow latency. Nature 640, 361 (2025)
39. S.R. Ahmed et al., Universal photonic artificial intelligence acceleration. Nature 640, 368 (2025)
40. Z. Xu, T. Zhou, M. Ma, C. Deng, Q. Dai, L. Fang, Large-scale photonic chiplet taichi empowers 160-TOPS/W artificial general intelligence. Science 384, 202 (2024)
41. X. Xu et al., 11 TOPS photonic convolutional accelerator for optical neural networks. Nature 589, 44 (2021)
42. B. Bai et al., Microcomb-based integrated photonic processing unit. Nat. Commun. 14, 66 (2023)
43. X. Wang, X. Qiu, M. Liu, F. Liu, M. Li, L. Xue, B. Chen, M. Zhang, P. Xie, Flat soliton microcomb source. OES 2, 230024 (2023)
44. M. Reck, A. Zeilinger, H.J. Bernstein, P. Bertani, Experimental realization of any discrete unitary operator. Phys. Rev. Lett. 73, 58 (1994)
45. S. Pai et al., Experimentally realized in situ backpropagation for deep learning in photonic neural networks. Science 380, 398 (2023)
46. T.W. Hughes, M. Minkov, Y. Shi, S. Fan, Training of photonic neural networks through in situ backpropagation. Optica 5, 864 (2018)
47. Y. Wan, X. Liu, G. Wu, M. Yang, G. Yan, Y. Zhang, J. Wang, Efficient stochastic parallel gradient descent training for on-chip optical processor. Opto-Electron. Adv. 7, 230182 (2024)
48. S. Bandyopadhyay, R. Hamerly, D. Englund, Hardware error correction for programmable photonics. Optica, OPTICA 8, 1247 (2021)
49. S. Bandyopadhyay, A. Sludds, S. Krastanov, R. Hamerly, N. Harris, D. Bunandar, M. Streshinsky, M. Hochberg, D. Englund, Single-chip photonic deep neural network with forward-only training. Nat. Photon. 18, 1335 (2024)
50. X. Xu, G. Ren, T. Feleppa, X. Liu, A. Boes, A. Mitchell, A.J. Lowery, Self-calibrating programmable photonic integrated circuits. Nat. Photon. 16, 595 (2022)
51. R. Hamerly, S. Bandyopadhyay, D. Englund, Asymptotically fault-tolerant programmable photonics. Nat. Commun. 13, 6831 (2022)
