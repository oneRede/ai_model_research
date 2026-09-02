---
title: "光子时域处理器中的人工智能"
sourceTitle: "Artificial Intelligence in a Photonic Temporal Processor"
sourceUrl: "https://arxiv.org/abs/2608.29469"
sourceType: "arXiv论文"
authors: "Youlve Chen, Jinlong Xiang, Yimin Hu, Yuchen Yin, Chaojun Xu, Zhengshun Lei, Xin Wang, Yufeng Zhang, Yixiao Zhu, Qunbi Zhuge, Junwen Zhang, Wei Chu, Tao Lin, Yikai Su, Zhipei Sun, Xuhan Guo"
publishDate: "2026-08-29"
translatedAt: "2026-09-02"
translationMode: "refined"
sourceFigureCount: 6
pipelineRunId: "batch-20260902-103137"
pipelineSource: "translate/batch-20260902-103137/works-ready/arxiv-2608-29469-translation.md"
---


**作者：** Youlve Chen¹†, Jinlong Xiang¹†, Yimin Hu¹†, Yuchen Yin¹, Chaojun Xu¹, Zhengshun Lei¹, Xin Wang¹, Yufeng Zhang²*, Yixiao Zhu¹,*, Qunbi Zhuge¹, Junwen Zhang³, Wei Chu⁴, Tao Lin⁵, Yikai Su¹, Zhipei Sun²,*, Xuhan Guo¹,*

**机构：**
1. 上海交通大学信息科学与电子工程学院，光子学与通信国家重点实验室，中国上海
2. 芬兰阿尔托大学电子与纳米工程系，芬兰埃斯波
3. 复旦大学未来信息技术学院，中国上海
4. 张江实验室，中国上海 201210
5. 北海光子有限公司，中国上海 201306

**通讯作者：** Yufeng Zhang (yufeng.zhang@aalto.fi), Yixiao Zhu (yixiaozhu@sjtu.edu.cn), Zhipei Sun (zhipei.sun@aalto.fi), Xuhan Guo (guoxuhan@sjtu.edu.cn)

†这些作者对本工作贡献相同。

---

## 摘要

光学神经网络（Optical Neural Networks, ONNs）承诺实现高吞吐量和高能效的人工智能。然而，现有实现方案几乎都在空间域编码信息，要么采用自由空间阵列，要么采用集成波导网格。这种方式将神经元数量与物理组件数量绑定，并在制造时固定了路由拓扑。在这里，我们展示将计算转移到时域可以解耦计算维度与硬件维度。利用空时对偶性（space-time duality），我们完全在时域实现光学衍射和干涉，使用薄膜铌酸锂（Thin-Film Lithium Niobate, TFLN）调制器作为时间透镜和时域掩模，色散提供连续时域神经元之间的耦合。我们通过实验验证了仅使用单个光学输入/输出端口即可实现高阶复值矩阵-矩阵乘法，将计算维度扩展到远超通道数量。通过结合光学反馈，我们将该平台扩展为多功能神经网络，其中网络层数、神经元数量和突触连接完全可编程且可原位训练。我们的时域衍射神经网络（Temporal Diffractive Neural Networks, TDNNs）在各种分类基准测试以及图像和视频生成任务上得到成功验证。值得注意的是，使用该平台我们展示了一个全模拟生成流程，其中潜变量直接从放大自发辐射（Amplified Spontaneous Emission, ASE）中提取，因此在整个生成路径中不出现任何数字采样或电子调制。此外，系统以高帧率生成高分辨率图像和视频，性能优于最先进的调制器刷新率受限的光学生成系统。这些结果建立了一个统一的光子时域计算框架，涵盖基础算子、自适应架构和学习能力，为下一代机器智能提供了可扩展和可部署的路径。

---

## 引言

生成式人工智能（AI）的快速发展对计算能力和能源消耗提出了前所未有的需求¹。传统电子基础设施越来越受到冯·诺依曼瓶颈和晶体管缩放物理极限的制约，难以维持这些不断增长的计算需求²。光学神经网络（ONNs）通过利用光的波动性质作为一种引人注目的替代方案出现。光传播本身可执行大规模并行的乘累加（Multiply-Accumulate, MAC）操作，在能效和处理延迟方面提供显著改进³⁻⁶。

迄今为止，ONNs 主要在空间域实现⁷：当光通过自由空间或集成波导电路传播时，衍射和干涉将信号分布在密集的空间连接上。这些原理建立了两种主导的 ONN 系统架构：衍射网络⁸⁻¹³和矩阵加速器¹⁴⁻²⁵。通过波长复用和多层级联增强，这些平台可以执行现代深度学习的核心线性原语，包括卷积、全连接和自注意力，直接在光域支持各种推理和生成模型²⁶⁻³⁷。

然而，空间域 ONNs 从根本上受到物理和系统级瓶颈的制约。扩展这些方案需要光子组件阵列随网络维度呈二次增长，要求严格的通道均匀性和对许多空间自由度的独立控制。这需要大量的外围电子设备以及复杂的校准和控制协议，进而引入延迟、串扰和不稳定性——这些问题在空间光调制系统、光学传感器阵列和光子集成电路（Photonic Integrated Circuits, PICs）中普遍存在。此外，这些空间场操纵元件的物理尺寸最终受到光波长的限制，阻止光学空间平台接近先进电子器件的集成密度。这种可扩展性瓶颈进一步因光电输入/输出（I/O）接口中持续存在的权衡而加剧：自由空间系统容纳大规模并行通道但单通道调制带宽受限，而 PICs 提供超高的单通道数据速率但在空间复用规模和神经元容量方面受限。除了硬件和 I/O 约束外，空间平台无法解决现代 AI 的结构多样性。由于空间域 ONNs 的路由在制造时设定，神经元数量和网络拓扑本质上保持静态，无法动态适应当代机器学习的架构多样性。

时域光计算通过将计算维度从空间转移到时间来消除这些障碍。空时对偶性确立了近轴衍射在数学上与窄带色散传播相同，空间中的二次相位（透镜）在时间中具有精确的对应物（时间透镜）³⁸⁻⁴⁰。基于这种精确对应关系，基于循环的时域光学神经网络（其中单个光学单元执行每个乘累加操作，连续的往返实现连续的层）已经快速发展：由群延迟色散耦合的串行神经元⁴⁹、基于时间透镜的学习⁵⁰、通过时域合成维度的循环深度⁴⁷、具有可编程增益和环内训练的耦合光纤环⁴²。

在这里，我们实现了一个光子时域计算框架，利用同步的薄膜铌酸锂（TFLN）IQ 调制器与光学色散介质耦合。通过将高速 TFLN 调制器配置为时间透镜并采用时频编码方案，我们通过单个光学 I/O 端口实现高阶复值矩阵-矩阵乘法，将计算维度扩展到远超底层硬件的物理通道数量。

**表 1. 与最先进光子神经网络的比较**

| 来源 | 硬件 | 架构可重构性* | 可编程光子神经元 | 输入特征 | 原位训练 | 吞吐量 (TOPS) | 能效 (TOPS/W) |
|------|------|------------|----------------|---------|---------|--------------|--------------|
| **空间域 ONNs** |
| Nat. Photonics (2021)⁴¹ | DMD + SLM + sCMOS | 否 | 1,470,000 (SLM) | 700×700 | 是 | 240.1 | 1.58 |
| Nature (2023)²⁸ | SiO₂ mask + EAC chip | 否 | 0 | 400×400 | 是 | 4.55×10³ | 7.48×10⁴ |
| Science (2025)³³ | SiO₂ phase masks + OLS | 否 | None | 1920×1080 | 否 | 3.57×10⁴ | 664 |
| Nat. Photon. (2025)¹³ | SOI chip | 否 | 64 (MRM) | 64 | 是 | 6.71×10⁻⁵ | — |
| Nature (2022)²⁶ | SOI chip | 否 | 66 (PIN Att.) | 30 | 否 | 0.27 | 0.07 |
| Nat. Photon. (2024)²⁹ | SOI chip | 否 | 132 (MZI mesh) | 6 | 是 | 0.59 | 0.11 |
| Science (2024)³⁰ | SOI chip | 否 | 160 (MZI mesh) | 64 | 否 | 5.04×10⁴ | 160.82 |
| eLight (2025)³² | SOI chip | 否 | 12 (MZI mesh) | 2 | 是 | 0.0587 | 0.48 |
| **时域 ONNs** |
| Nature (2021)¹⁵ | Microcomb + EOM + Fiber | 是 | 90 | 250,000 | 否 | 11.3 | — |
| Nat. Commun. (2026)⁴² | PM + MZM + Fiber loop | 是 | 31,124 | 251 | 是 | 30.55×10⁻⁶ | — |
| **TDNN（本工作）** | TFLN chip + Fiber | 是 | 4000 (时域掩模) | ~1000 (实验) | 是 | 500 | 266.1 |

*这里，架构可重构性是指系统支持各种神经网络范式（例如全连接、衍射、卷积和傅里叶神经网络）特征的多样化物理实现、数学操作和连接拓扑的能力。

我们进一步通过结合光学反馈环引入迭代时域动力学，将相同硬件扩展为多层时域衍射神经网络（TDNN），无需额外的空间资源或并行光路。关键是，网络层数、神经元数量和突触连接完全可编程且可原位训练。时域神经元的灵活算子和路由支持神经网络的多样化架构。我们在判别性和生成性机器学习任务中验证了 TDNNs 的计算能力。我们首先展示了一个全模拟、端到端的生成流程，直接从时域高斯白噪声合成随机图像。此外，我们以超快帧率生成高分辨率图像和视频（例如，对于 50×50 的分辨率，帧率 > 40 MHz），相比最先进的调制器刷新率受限的光学生成系统³³,³⁴实现了更高的速度提升。

表 1 将我们的方法与最先进的光学神经网络（ONNs）进行了比较。现有的空间架构通常在网络规模、可编程性、吞吐量和硬件复杂性之间面临权衡，因为增加神经元数量或输入维度通常需要额外的物理组件和接口。相比之下，TDNN 通过将神经元、连接和层操作映射到时域，将逻辑网络架构与物理硬件解耦。这使得具有不同数学算子和连接拓扑的多样化神经网络范式能够在同一光路中实现。

实验上，我们的系统支持约 4000 个可编程光子神经元和接近 1000 的输入维度，同时实现 500 TOPS 的吞吐量和 266.1 TOPS/W 的能效。更重要的是，整个多层网络通过单个光学 I/O 接口访问，电气连接最少，允许计算规模和吞吐量增加而无需硬件和 I/O 复杂性的相应增长。我们的结果建立了一个全面的光子时域智能范式，保留了光学固有的高并行性、密集连接和超快传播，同时解决了空间可扩展性和架构可重构性的关键瓶颈。它与光纤链路和片上光互连的兼容性指向下一代光子机器智能的实用部署路径。

---

## 光子时域智能的原理

**图 1 | 光子时域智能的概念**

**a-b**, 光子时域计算的基本计算原语。**a**, 时间透镜。经历二次相位调制后跟随色散传播的时域光学波形在时域进行傅里叶变换。这种实时光学傅里叶变换通过输入矩阵的时频编码实现张量乘法。**b**, 时域衍射单元和多层时域衍射神经网络（TDNNs）。时域神经元由光学波形的各个采样点表示，并通过具有复值权重的可编程时域掩模独立调制。在色散传播过程中，时域神经元通过色散传递函数相干地相互作用，类似于空间域衍射神经网络中的空间衍射（补充图 1b）。光学反馈实现多层 TDNN 架构，无需重复的模数或数模转换时域表示。**c**, 光子时域计算系统的实现。IQ 调制器提供多种光学功能的可编程控制，包括时间透镜操作、复值时域掩模和时频张量编码。色散介质建立时域神经元之间的相互作用，而反馈环实现通过多个计算层的循环传播。通过将可编程时域调制与可重构时域连接相结合，TDNN 支持多样化的光学神经架构，包括全连接、衍射、卷积和傅里叶神经网络。

图 1a-b 展示了光子时域智能的基本计算原语，它们源于光传播的空时对偶性（补充图 1）。第一个原语是**时间透镜**。如图 1a 所示，经历二次相位调制后跟随色散传播的时域光学波形经历时域傅里叶变换。因此，输出波形对应于输入信号的傅里叶变换，伴随二次相位因子和时间缩放（补充说明 1）。这种实时光学傅里叶变换建立了通过时频编码进行一次性矩阵乘法的基本机制。与需要频率分辨检测和后续电子重建的传统射频复用方法不同，这里的计算结果可以直接在时域采样。

为了实现高性能时间透镜，我们采用超宽带 IQ 调制器（约 60 GHz 带宽）来生成具有约 15 ns 扩展时间孔径的宽带二次相位调制。所得的傅里叶变换实现约 60 MHz 的频率分辨率。与基于非线性四波混频、相位调制或其他非线性光学过程³⁸⁻⁴⁰的传统时间透镜实现相比，这种方法为高保真时域成像提供了可编程、稳定和宽带的平台。时间孔径和光谱分辨率的这种进步使得在紧凑光学架构内实现大规模张量乘法成为可能。

第二个计算原语是**时域衍射单元**（图 1b）。这里，IQ 调制器充当可编程时域掩模，为各个时域神经元分配可训练的复值权重。时域神经元定义为光学波形的离散采样点，其表示可以根据目标计算任务进行调整。在通过色散介质传播时，这些时域神经元通过色散传递函数相互作用，产生相干的时域场演化，类似于空间域衍射神经网络中的空间衍射。

通过结合光学反馈环，相同的物理光路可以重复用于多层神经计算，无需中间的模数或数模转换。每次往返对应于时域衍射神经网络（TDNN）的一个计算层。在每一层中，时域神经元通过可编程时域掩模变换，随后通过色散传播，之后得到的波形返回调制器进行下一层变换。这种时域循环使得网络深度可扩展，而不增加光学处理器的物理占地面积。

图 1c 展示了整体 TDNN 架构。通过将神经网络表示映射到时域，可以使用单个光学输入/输出路径和最少的电气和光学接口来实现大规模光学神经网络。IQ 调制器的高速可编程性允许每层的光学算子动态配置和训练。例如，张量乘法通过将时频编码的操作数和时间透镜函数加载到单独的 IQ 调制器上来实现，而时域衍射通过将输入时域神经元和层特定的复值掩模编码到可编程时域调制器上来实现。结合色散传播和光学反馈，这些构建块建立了一个可重构的前向传播 TDNN，能够支持多样化的光学神经架构，包括全连接、衍射和傅里叶神经网络，通过相同的时频映射实现卷积处理（补充图 12），适用于广泛的推理和生成任务。

---

## 时域张量处理

时域神经网络自然支持张量乘法，这是现代人工神经网络（ANNs）的基本操作。图 2a 展示了使用时频编码实现通用矩阵-矩阵乘法（General Matrix-Matrix Multiplication, GEMM）。输入矩阵的行和列维度分别映射到时间和频率自由度。具体来说，每行的矩阵元素被序列化为时域波形，而不同的行向量被编码到不同的射频载波上。

对于第一个矩阵，我们定义相邻行向量载波频率之间的间隔为 Δf，每个行元素的符号持续时间为 1/Δf。对于第二个矩阵，每个行元素的符号持续时间也是 1/Δf，但频率间隔 ΔF 应覆盖第一个矩阵的带宽（例如，ΔF=nΔf，n 是第一个矩阵中的行向量数量）。两个矩阵分别独立加载到单独的 IQ 调制器上，其中元素级乘法通过编码波形之间的受控时间对齐来实现。一个 IQ 调制器同时执行二次时域相位调制以实现时间透镜操作，在色散传播后实现实时光学傅里叶变换。

所得的傅里叶变换相干地累积行向量对之间的点积，计算结果编码在对应于输入载波频率之和的频率处。因此，可以在接收器处直接在时域采样输出矩阵元素（图 2c），无需像传统射频复用方法¹⁷中使用的数字逆傅里叶变换。时域采样间隔 Δt 由色散关系确定：Δt = β₂L · 2πΔf，其中 β₂ 表示群速度色散（Group Velocity Dispersion, GVD）系数，L 是色散传播长度。更高阶的张量维度可以通过扩展的频率孔径或额外的波长通道进一步引入，为多维张量处理提供可扩展的路线。除了矩阵乘法，相同的框架还可以支持其他张量操作，包括图像卷积（补充图 12）。

对于实值正张量，可以使用强度直接检测接收器直接获得计算的数据流。而对于一般的复值张量操作，采用相干接收器来检索每个时域采样位置的幅度和相位信息（方法和补充图 4）。图 2b-c 显示了 5×5 正值 MMM 的实验演示，使用数字存储示波器（Digital Storage Oscilloscope, DSO）在预期的时域位置直接采样 25 个输出元素，重建误差低。此外，图 2b 通过展示四个不同波长的结果来说明波长一致性，所有结果都显示出最小误差。图 2d 展示了复值矩阵-向量乘法（MVM），其中测量结果与目标值紧密一致。

**图 2 | 通过时间透镜的光子时域张量处理**

**a**, 张量乘法原理。矩阵通过将行元素映射到顺序时间序列进行时频编码，其中每行在唯一频率上调制。两个矩阵以及时间透镜（TL）分别分配给单独的 IQ 调制器。**b-c**, 实验 5×5 矩阵-矩阵乘法（MMM）示例。**b**, 所有 25 个元素的目标值与测量值之间的计算误差比较。四个不同波长的结果显示出最小误差，展示了出色的波长一致性。**c**, 在接收器处以规则间隔获取 25 个计算元素。**d**, 复值矩阵-向量乘法（MVM）的实验结果，显示测量值与目标值一致。**e**, 不同大小的矩阵-向量乘法（MVM）和矩阵-矩阵乘法（MMM）的计算精度。展示了高达 35×35 MVM 和 11×11 MMM。**f**, 与最先进的光学矩阵加速器的比较，其中纵轴表示计算并行度（Nⁱ 表示数字平台执行此计算所需的时间复杂度为 O(Nⁱ)¹⁸）。对于横轴，OPs 表示每秒操作次数。HOTM，高阶张量乘法。更多详细信息可在补充表 1 中找到。

由 60 GHz 带宽 IQ 调制器提供的大时间孔径使我们的系统实现了 MVM 高达 35×35 和 MMM 高达 11×11 的矩阵维度。这非常接近时间孔径带宽积下可实现大小的理论极限（补充说明 3）。详细的时频编码方案在方法中描述。如图 2e 所示，对于所有演示的大小，MVM 的整体计算精度超过 4 比特，对于最大的 MMM 接近 4 比特，其中精度量化为：log₂((r_max - r_min)/RMSE)，其中 RMSE 表示测量和目标矩阵元素之间的均方根误差，r_max 和 r_min 分别表示最大和最小目标值。

通过利用四波长并行性（图 2b 和补充图 5），通用元素 MMM 实现的吞吐量达到 3.036 TOPS（方法）。多波长并行性为高阶张量处理提供了路径。除了简单的并行处理，合成时间孔径提供了一种在更高维度执行求和的方法（补充图 15）。

传统的光子张量加速器采用各种复用方案来提高计算吞吐量。然而，扩展这些架构通常需要光电 I/O 接口的比例增加用于数据编码和读出，导致大量封装复杂性并成为实际部署的潜在瓶颈。为了量化这一约束，我们引入电气 I/O 效率的概念，定义为每个电气 I/O 通道实现的计算吞吐量。该指标通过考虑与大规模光计算系统相关的接口开销来补充传统的基于吞吐量的评估。

图 2f 和补充表 1 将我们的时域矩阵乘法架构与最先进的光学张量乘法方法进行了比较。我们的方法在仅需要单个光学 I/O 端口、四个电气 I/O 连接和两个有源器件的情况下实现了具有竞争力的矩阵维度，从而显著提高了电气 I/O 效率。

---

## 具有原位训练的时域衍射神经网络

我们将时域计算平台从单个光学算子扩展到多层 TDNNs。光学反馈环使得在时域跨多层的前向传播成为可能，无需中间的时域表示的模数或数模转换。在这种架构中，IQ 调制器从实现特定光学变换（例如，用于张量处理的时间透镜）泛化为定义可训练复值权重的可编程时域掩模。

图 3a 展示了我们的 TDNNs 的原理，其中反馈架构允许使用单个光路物理实现整个多层网络。以手写数字识别为例，输入图像首先展平为时域向量，并通过时域掩模编码到第一层。每个时域掩模由任意复值波形表示（补充图 10），独立调制每层的时域神经元。在色散传播过程中，时域神经元通过色散传递函数相互作用，建立类似于空间域衍射神经网络中衍射的层间连接。在通过光学反馈环多次往返后，分类输出由十个输出槽中最大响应的时域位置确定。如图 3d 所示，可以使用 DSO 直接监测中间表示的时域演化和最终输出。TDNN 在 Scikit-learn Digits 数据集上实现了 95.3% 的推理准确率（图 3e）。

除了推理，可编程时域掩模使 TDNNs 的原位训练成为可能。如图 3b 所示，我们基于数字孪生³¹,⁴³,⁴⁴开发了硬件-软件协同设计框架。物理 TDNN 硬件（由光学发射器、色散介质和接收器组成）执行前向传播，而软件对应部分计算梯度、执行反向传播并基于测量的光学输出更新时域掩模。我们使用 Two Circles 数据集验证了这种原位训练能力（补充图 6）。训练和测试准确率演变如图 3c 所示，最终测试准确率达到 92%。

**图 3 | 时域衍射神经网络**

**a**, 在数字手写图像分类上实现 TDNN。将输入图像展平为向量后，时域光信号通过时域掩模。时域掩模是任意复值波形，在不同层调制时域神经元。色散在两层之间的不同时域神经元之间建立连接。在通过光学环路多轮前向传播后，调制器提供一个窗口来读取最终层的输出波形。**b**, 用于原位训练的软件-硬件孪生网络架构。**c**, Two Circles 数据集原位训练的训练准确率和测试准确率，最终测试准确率达到 92%。**d**, 每层的特征图连续显示在数字存储示波器中。**e**, Scikit-learn Digits 数据集分类的混淆矩阵。**f**, 与最先进 ONNs 的比较。

这些结果表明 TDNNs 提供了现代 ONNs 所需的基本属性，包括可扩展性、深度和可训练性。图 3f 将 TDNNs 的能效和可重构性与最先进的空间域 ONNs 进行了比较，显示了计算可扩展性和硬件复杂性之间的有利平衡。此外，时域架构使得跨网络层分配不同光学操作的灵活性成为可能。通过结合张量处理、衍射传播和时间透镜实现的傅里叶变换，TDNNs 可以实现多样化的神经架构，包括全连接、衍射、卷积和傅里叶神经网络。

与通常受固定物理布局约束的传统空间域 ONNs 不同，时域处理通过可编程时域操作实现网络拓扑的重新配置。因此，所提出的 TDNN 构成了一个完整的光子计算范式，在紧凑的时域平台中保留了空间域光子神经网络的关键优势。

---

## 时域图像和视频生成

受大型语言模型和基于代理的模型快速进步的推动，生成任务已成为评估新兴光子计算架构的严格基准。因此，我们将 TDNN 扩展到判别任务之外，并研究其加速生成模型的能力。如图 4a 所示，TDNN 被集成为变分自编码器（Variational Autoencoder, VAE）框架的解码器，用于图像和视频生成。时域潜表示由 TDNN 直接处理，其中以 100 GSa/s 采样率获取的每个时域样本对应一个图像像素。这种直接的时域到空间映射实现高帧率生成，包括以超过 40 MHz 的帧率生成 50×50 像素图像。

时域潜表示可以通过电编码信号生成，也可以直接从物理时域噪声生成。在这里，我们展示了 TDNN 支持的两种互补生成策略。首先，我们通过使用放大自发辐射（ASE）噪声作为潜源实现完全模拟的端到端随机图像生成（图 4b）。传统的生成流程通常依赖于数字采样的高斯潜向量，然后在光学处理之前进行电调制³³。相比之下，我们的方法直接利用时域光学噪声的自然可用复高斯统计（补充图 7b），避免数字潜采样和电子编码。使用 ASE 噪声作为输入源，我们生成 MNIST 图像并将结果与传统的基于单波长连续波激光器的方法进行比较（补充图 8）。

**图 4 | TDNN 用于生成任务**

**a**, 用于加速生成任务的 TDNN 架构，其中 TDNN 在变分自编码器（VAE）框架内充当解码器，以超高帧率生成图像或视频。时域潜表示可以是电调制的或来自自然时域噪声。**b**, 由 TDNN 从放大自发辐射（ASE）噪声端到端随机 MNIST 图像生成。**c**, 基于电调制潜表示的高分辨率（500×500）彩色蝴蝶图像的实验生成。放大细节显示在扩展数据图 1 中。**d**, TDNN 的超快帧率视频生成：中文字符"人"的演变，从甲骨文到楷书的灰度图。**e**, 展示地球演化历史的 RGB 视频的实验生成。

为了进一步展示 TDNN 的可扩展性，我们实验性地重建并生成了 500×500 像素的高分辨率彩色蝴蝶图像（图 4c）。与噪声驱动的 MNIST 演示相比，该实验采用电编码潜表示来提供对复杂图像特征的精确控制。重建的蝴蝶图像解析了详细的纹理和颜色渐变，如扩展数据图 1 中的放大视图所示。平均峰值信噪比（Peak Signal-to-Noise Ratio, PSNR）和结构相似性指数（Structural Similarity Index Measure, SSIM）分别为 15.09 dB 和 0.67。此外，TDNN 架构与 Stable Diffusion 的集成用于从高斯分布生成随机蝴蝶图像，这在补充图 9 中描述。

除了静态图像生成，我们进一步将基于 TDNN 的生成扩展到顺序视频生成，使用一系列插值的时域潜表示。将连续潜轨迹馈入 TDNN 能够可视化中文字符"人"从甲骨文到楷书的灰度演变（图 4d）。此外，使用相同的时域生成框架生成描绘地球演化历史的 RGB 视频序列（图 4e）。此外，从高斯分布采样能够创建天体的随机艺术渲染（补充图 14），产生 122 的 Fréchet 初始距离（FID）⁴⁵和 2.527±0.121 的初始分数（IS）⁴⁶。这些演示突出了 TDNNs 在处理复杂、多帧时域数据方面的多功能性。

---

## 讨论

将计算域从空间转移到时间从根本上改变了 ONNs 的扩展范式。空间域 ONNs 本质上受制于其在制造时固定的物理拓扑，增加计算维度通常需要光学组件的复制。这种扩展策略不可避免地引入额外的电气接口、封装复杂性和系统级开销，即使光学核心本身提供了可观的计算吞吐量，这也可能成为限制因素。相比之下，时域 ONNs¹⁵,⁴²,⁴⁷⁻⁵⁰在顺序时域神经元之间重用相同的光路，允许通过时间编码网络维度和连接。因此，它们的可扩展性较少受物理组件数量的控制，而更多地受可用带宽、时间孔径和特征系统时间尺度的控制。

射频维度已被广泛探索用于光子张量处理，然而，提取编码在不同频率通道上的并行输出通常需要频率解复用和额外的检测硬件¹⁷。这种读出复杂性可能部分抵消光学处理提供的延迟和能量优势。相比之下，我们的方法利用由时间透镜实现的时域色散傅里叶变换，执行相干光学求和并将计算结果映射到可分辨的时域峰值。因此，MMM 可以在单个光载波上执行并直接在时域恢复。

重要的是，WDM（波分复用）可以作为正交扩展维度引入，为高阶张量操作提供额外的自由度。最终的矩阵维度主要由调制带宽决定，调制带宽定义了有效的时域数值孔径和可用的可分辨时频模式数量。因此，增加带宽提供了在保持相同光学架构的同时实现更大计算规模的直接路线。然而，这种扩展需要调制、色散和电子采集之间的精确同步。由于每个计算元素都转换为局部时域峰值，在远离最大值处采样会引入计算误差。

我们的 TDNN 通过在单个可重构光路内实现完全可编程的网络，将这一概念扩展到以前演示的时间-波长交织 MVM 加速器¹⁵,⁴⁸和时间合成 ONNs⁴²,⁴⁷之外。网络深度被编码到连续的往返中，而神经元计数和复值层响应通过时域掩模独立定义。物理传播和逻辑网络配置之间的这种分离允许在不重新设计底层光学硬件的情况下修改深度、宽度和神经元间连接。除了全连接层之外，时域傅里叶变换和频谱滤波可以纳入同一框架以实现卷积处理。此外，将半导体光放大器集成到反馈环中可以通过引入全光非线性激活机制来扩展计算功能⁵¹。

在集成平台上实现这种时域架构需要解决几个剩余挑战。目前的系统依赖于长色散光纤来提供时域傅里叶变换和时域神经元之间耦合所需的群延迟扩展。未来的实现可能利用紧凑的色散结构，包括啁啾布拉格光栅⁵²或工程光子晶体器件，以减少占地面积同时保持所需的时间孔径。此外，多次往返期间的累积损耗必须为更深的网络补偿。潜在的集成解决方案包括掺铒薄膜铌酸锂平台⁵³或半导体增益介质的异质集成⁵⁴。

总之，我们建立了一个光子时域计算范式，在多个层面验证了其完整性，跨越基本算子功能、可训练多层网络的扩展以及应用级模型和任务。通过将代表性的空间域光计算原语（包括衍射和张量乘法）转换到时域，并进一步将它们与波长复用和循环传播相结合，我们展示了一个支持高阶张量处理、可训练多层网络和生成模型的统一平台。核心贡献是计算维度与物理硬件扩展解耦。通过将光计算从空间复制转移到时域重用，我们的框架为可扩展的光子智能提供了一条路径，同时保留了激发光学神经网络的并行性和密集连接。此外，它与集成平台的兼容性进一步表明了将自由空间光学系统的计算优势与集成光子学的紧凑性和可扩展性相结合的未来机会。

---

**扩展数据图 1 | 高分辨率（500×500）彩色蝴蝶图像的实验重建**

---

## 参考文献

1. Guo, D. et al. DeepSeek-R1 incentivizes reasoning in LLMs through reinforcement learning. *Nature* **645**, 633-638 (2025).
2. Luccioni, S., Jernite, Y. & Strubell, E. in *Proceedings of the 2024 ACM conference on fairness, accountability, and transparency*. 85-99.
3. Shastri, B. J. et al. Photonics for artificial intelligence and neuromorphic computing. *Nat. Photonics* **15**, 102-114 (2021).
4. Farmakidis, N., Dong, B. & Bhaskaran, H. Integrated photonic neuromorphic computing: opportunities and challenges. *Nat. Rev. Electr. Eng.* **1**, 358-373 (2024).
5. Fu, T. et al. Optical neural networks: progress and challenges. *Light: Science & Applications* **13**, 263 (2024).
6. Brunner, D. et al. Roadmap on neuromorphic photonics. *arXiv preprint arXiv:2501.07917* (2025).
7. McMahon, P. L. The physics of optical computing. *Nat. Rev. Phys.* **5**, 717-734 (2023).
8. Lin, X. et al. All-optical machine learning using diffractive deep neural networks. *Science* **361**, 1004 (2018).
9. Fu, T. et al. Photonic machine learning with on-chip diffractive optics. *Nat. Commun.* **14**, 70 (2023).
10. Wang, T. et al. Image sensing with multilayer nonlinear optical neural networks. *Nat. Photonics* **17**, 408-415 (2023).
11. Hu, J. et al. Diffractive optical computing in free space. *Nat. Commun.* **15**, 1525 (2024).
12. Yu, H. et al. All-optical image transportation through a multimode fibre using a miniaturized diffractive neural network on the distal facet. *Nat. Photonics* **19**, 486-493 (2025).
13. Wang, C., Cheng, Y., Xu, Z., Dai, Q. & Fang, L. Diffractive tensorized unit for million-TOPS general-purpose computing. *Nat. Photonics* **19**, 1078-1087 (2025).
14. Feldmann, J. et al. Parallel convolutional processing using an integrated photonic tensor core. *Nature* **589**, 52-58 (2021).
15. Xu, X. et al. 11 TOPS photonic convolutional accelerator for optical neural networks. *Nature* **589**, 44-51 (2021).
16. Dong, B. et al. Partial coherence enhances parallelized photonic computing. *Nature* **632**, 55-62 (2024).
17. Dong, B. et al. Higher-dimensional processing using a photonic tensor core with continuous-time data. *Nat. Photonics* **17**, 1080-1088 (2023).
18. Zhang, Y. et al. Direct tensor processing with coherent light. *Nat. Photonics* **20**, 102-108 (2026).
19. Luan, C., Davis Iii, R., Chen, Z., Englund, D. & Hamerly, R. Single-shot matrix-matrix photonic processor based on spatial-spectral hypermultiplexed parallel diffraction. *Nat. Commun.* **17**, 484 (2026).
20. Ahmed, S. R. et al. Universal photonic artificial intelligence acceleration. *Nature* **640**, 368-374 (2025).
21. Hua, S. et al. An integrated large-scale photonic accelerator with ultralow latency. *Nature* **640**, 361-367 (2025).
22. Xu, S., Wang, J., Yi, S. & Zou, W. High-order tensor flow processing using integrated photonic circuits. *Nat. Commun.* **13**, 7970 (2022).
23. Latifpour, M. H., Park, B. J., Yamamoto, Y. & Suh, M.-G. Hyperspectral in-memory computing with optical frequency combs and programmable optical memories. *Optica* **11**, 932-939 (2024).
24. Ou, S. et al. Hypermultiplexed integrated photonics–based optical tensor processor. *Science Advances* **11**, eadu0228 (2025).
25. Liang, Y. et al. High-clockrate free-space optical in-memory computing. *Light: Science & Applications* **15**, 115 (2026).
26. Ashtiani, F., Geers, A. J. & Aflatouni, F. An on-chip photonic deep neural network for image classification. *Nature* **606**, 501-506 (2022).
27. Chen, Z. et al. Deep learning with coherent VCSEL neural networks. *Nat. Photonics* **17**, 723-730 (2023).
28. Chen, Y. et al. All-analog photoelectronic chip for high-speed vision tasks. *Nature* **623**, 48-57 (2023).
29. Bandyopadhyay, S. et al. Single-chip photonic deep neural network with forward-only training. *Nat. Photonics* **18**, 1335-1343 (2024).
30. Xu, Z. et al. Large-scale photonic chiplet Taichi empowers 160-TOPS/W artificial general intelligence. *Science* **384**, 202-209 (2024).
31. Wright, L. G. et al. Deep physical neural networks trained with backpropagation. *Nature* **601**, 549-555 (2022).
32. Wu, B. et al. Monolithically integrated asynchronous optical recurrent accelerator. *eLight* **5**, 7 (2025).
33. Chen, Y. et al. All-optical synthesis chip for large-scale intelligent semantic vision generation. *Science* **390**, 1259-1265 (2025).
34. Chen, S., Li, Y., Wang, Y., Chen, H. & Ozcan, A. Optical generative models. *Nature* **644**, 903-911 (2025).
35. Wu, T., Li, Y., Ge, L. & Feng, L. Field-programmable photonic nonlinearity. *Nat. Photonics* **19**, 725-732 (2025).
36. Al-Kayed, N. et al. Programmable 200 GOPS Hopfield-inspired photonic Ising machine. *Nature* **648**, 576-584 (2025).
37. Kalinin, K. P. et al. Analog optical computer for AI inference and combinatorial optimization. *Nature* **645**, 354-361 (2025).
38. Salem, R., Foster, M. A. & Gaeta, A. L. Application of space-time duality to ultrahigh-speed optical signal processing. *Adv. Opt. Photonics* **5**, 274-317 (2013).
39. Godin, T. et al. Recent advances on time-stretch dispersive Fourier transform and its applications. *Adv. Phys.: X* **7**, 2067487 (2022).
40. Zhang, Y. et al. Ultra-fast optical time-domain transformation techniques. *Nat. Rev. Methods Primers* **5**, 11 (2025).
41. Zhou, T. et al. Large-scale neuromorphic optoelectronic computing with a reconfigurable diffractive processing unit. *Nat. Photonics* **15**, 367-373 (2021).
42. Wu, B. et al. Time-synthetic optical neural networks with stable programmable gain. *Nat. Commun.* **17**, 6068 (2026).
43. Momeni, A. et al. Training of physical neural networks. *Nature* **645**, 53-61 (2025).
44. Spall, J., Guo, X. & Lvovsky, A. I. Hybrid training of optical neural networks. *Optica* **9**, 803-811 (2022).
45. Heusel, M., Ramsauer, H., Unterthiner, T., Nessler, B. & Hochreiter, S. Gans trained by a two time-scale update rule converge to a local nash equilibrium. *Advances in neural information processing systems* **30** (2017).
46. Salimans, T. et al. Improved techniques for training gans. *Advances in neural information processing systems* **29** (2016).
47. Peng, B. et al. Optical neural network architecture for deep learning with temporal synthetic dimension. *Chin. Phys. Lett.* **40**, 034201 (2023).
48. Lin, Z. et al. 120 GOPS Photonic tensor core in thin-film lithium niobate for inference and in situ training. *Nat. Commun.* **15**, 9081 (2024).
49. Lin, Z., Sun, S., Azaña, J., Li, W. & Li, M. High-speed serial deep learning through temporal optical neurons. *Opt. Express* **29**, 19392-19402 (2021).
50. Zhang, L. et al. Optical machine learning using time-lens deep neural networks. *Photonics* **8**, 78 (2021).
51. Shi, W., Huang, Z., Fu, T. & Chen, H. Review of nonlinear activation functions in optical neural networks. *Adv. Photonics* **7**, 064004 (2025).
52. Sahin, E., Ooi, K. J. A., Png, C. E. & Tan, D. T. H. Large, scalable dispersion engineering using cladding-modulated Bragg gratings on a silicon chip. *Appl. Phys. Lett.* **110**, 161113 (2017).
53. Wang, Y. et al. Unifying optical gain and electro-optical dynamics in Er-doped thin-film lithium niobate platform. *Nat. Commun.* **16**, 10462 (2025).
54. Zhu, Y. et al. Integrated electro-optically tunable narrow-linewidth III–V laser. *Adv. Photonics Res.* **5**, 2400018 (2024).
55. Chandrakumar, H. et al. A 48-dB SFDR, 43-dB SNDR, 50-GS/s 9-b 2×-interleaved nyquist DAC in Intel 16. *IEEE Solid-State Circuits Lett.* **5**, 239-242 (2022).
56. Li, K. et al. An integrated CMOS–silicon photonics transmitter with a 112 gigabaud transmission and picojoule per bit energy efficiency. *Nat. Electron.* **6**, 910-921 (2023).
57. Ahmed, A. H. et al. A dual-polarization silicon-photonic coherent receiver front-end supporting 528 Gb/s/wavelength. *IEEE J. Solid-State Circuits* **58**, 2202-2213 (2023).
58. Pfaff, D. et al. A 56-Gb/s long-reach fully adaptive wireline PAM-4 transceiver in 7-nm FinFET. *IEEE Solid-State Circuits Lett.* **2**, 285-288 (2019).
59. Wan, Y. et al. 1.3 µm quantum dot-distributed feedback lasers directly grown on (001) Si. *Laser Photonics Rev.* **14**, 2000037 (2020).
60. Van Gasse, K., Wang, R. & Roelkens, G. 27 dB gain III–V-on-silicon semiconductor optical amplifier with> 17 dBm output power. *Opt. Express* **27**, 293-302 (2019).

---

## 致谢

X.H.G. 感谢国家重点研发计划（批准号 2023YFB2804702）、国家自然科学基金（批准号 62550072）、上海市科技创新行动计划（批准号 25LN3201000、25JD1405500）、上海市科技重大专项的支持。Y.K.S 感谢国家自然科学基金（批准号 62341508）、上海市科技创新行动计划（批准号 24JD1401500）的支持。J.L.X. 感谢国家自然科学基金（批准号 62505175）的支持。Y.L.C 感谢国家自然科学基金（批准号 625B2113）的支持。

## 作者贡献

X.H.G.、Z.P.S. 发起了该项目。Y.L.C.、J.L.X.、Y.F.Z. 进行了计算和模拟。X.H.G.、Y.X.Z.、Y.L.C.、J.L.X.、Y.M.H.、Y.F.Z. 设计了实验。Y.C.Y.、C.J.X.、Z.S.L.、X.W.、J.W.Z.、W.C.、T. L.、Y.X.Z.、Q.B.Z 协助测量。Y.L.C.、J,L,X、Y.M.H.、Y.X.Z. 进行了测量。X.H.G.、Y.L.C.、J.L.X.、Y.F.Z. 分析了结果并撰写了手稿。X.H.G. 和 Z.P.S. 监督了该项目。

## 利益冲突

作者声明没有利益冲突。

## 数据可用性

所有原始数据可在正文和补充信息中获得。

## 代码可用性

代码将在接受后开放访问。

---

**翻译说明：** 本翻译遵循学术规范，保留了所有技术术语的准确性。核心概念如"时域衍射神经网络（TDNN）"、"空时对偶性"、"时间透镜"等均在首次出现时提供中英文对照。数字、单位和公式保持原文格式，参考文献按原文格式保留。
