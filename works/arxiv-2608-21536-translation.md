---
sourceTitle: "Programmable Compute-in-Transit using Integrated Photonics"
sourceUrl: "https://arxiv.org/pdf/2608.21536"
source: "arXiv:2608.21536 [cs.AR]"
extractedFrom: "PDF"
capturedAt: "2026-08-27T08:42:00.000Z"
title: "使用集成光子学的可编程传输中计算"
translatedAt: "2026-08-27"
authors: "Imon Kundu, Livi Hammond, Jamie Todd, Kriti Goel, Peter Simpson, Jaganath Rajendra, Florent Michel, Jack Crawford, Flavio Bergamaschi, Robert Todd, Nick New"
publishDate: "2026-08-21"
sourceFigureCount: 3
pipelineRunId: "batch-2026-08-27"
pipelineSource: "translate/batch-2026-08-27/works-ready/arxiv-2608-21536-translation.md"
---

# 使用集成光子学的可编程传输中计算

Imon Kundu, Livi Hammond, Jamie Todd, Kriti Goel, Peter Simpson, Jaganath Rajendra, Florent Michel, Jack Crawford, Flavio Bergamaschi, Robert Todd, Nick New

Optalysys  
12B Platform, Leeds LS1 4JB, UK  
imon.kundu@optalysys.com

**摘要** — 现代 AI 和密码学硬件设计将数据传输与处理分开。在 Optalysys，我们展示了可编程光子硬件，能够对传输中的数据计算数学函数，在数据链路上实现数十 GFLOPS 的运算能力。

**关键词** — 集成光子学、硅光子学、传输中计算、可编程、光子计算、傅里叶变换

## I. 引言

在现代计算系统中，数据移动日益成为主要瓶颈，特别是对于人工智能（AI，Artificial Intelligence）[1]、后量子密码学（PQC，Post-Quantum Cryptography）[2] 和全同态加密（FHE，Fully Homomorphic Encryption）[3] 等高需求工作负载。传统架构将计算和通信视为独立的过程，系统先将数据传输到离散的处理单元，然后才能执行操作。随着系统规模增大，这种分离导致延迟、带宽和能耗方面的低效。**传输中计算（Compute-in-Transit）**提供了一种替代模型：通过将操作直接嵌入数据路径，在数据移动过程中执行计算，将重点从"将数据移动到计算"转变为"在数据传播过程中应用计算" [4]。

这些工作负载的特点是计算需求极高，通常达到每秒万亿次到百亿亿次（tera-scale to exa-scale）的运算规模。在 AI 系统中，浮点数据的乘加（MAC，multiply-accumulate）操作主导了加速器设计，现代硬件采用降低精度的格式来提高效率并减少内存占用。相比之下，FHE 等密码学工作负载依赖于结构化的多项式变换，包括快速傅里叶变换（FFT，Fast Fourier Transform）和数论变换（NTT，Number Theoretic Transform），这些构成了安全处理的计算核心。尽管这些领域在结构上有所不同，但两者都涉及对大型数据集重复应用规则运算，使性能越来越依赖于数据移动和内存访问模式。计算过程中中间数据的产生和传播进一步放大了这一问题，这些数据必须在处理阶段之间反复存储、传输和转换。

数字信号处理（DSP，Digital Signal Processing）核心和专用集成电路（ASIC，Application-Specific Integrated Circuit）被广泛用于加速这些工作负载中的主要操作，包括 AI 中的 MAC 操作以及 FHE 中的大规模 FFT 和 NTT 计算 [5], [6], [7]。然而，扩展到非常大的变换规模——例如某些 FHE 工作负载需要的 65,536 点 NTT，或某些零知识证明方案中更大的变换 [8]——仍然受到内存访问模式、互连复杂性以及处理单元之间数据移动成本的限制。在实践中，这些约束限制了整体系统性能，凸显了计算能力与数据移动效率之间日益增长的不平衡。

传统架构将数据移动和计算视为不同的阶段，要求数据在处理前跨越存储层次和互连进行传输。随着工作负载规模扩大，这种数据（包括中间结果）的重复移动引入了越来越大的开销，限制了可实现的性能。近期工作已开始探索计算与数据移动之间更紧密的集成，包括硬件-软件协同设计策略以及针对结构化工作负载的光子实现 [9], [10]，为更紧密地将计算与数据流对齐的架构奠定了基础。

在本工作中，我们展示了使用光子集成电路（PIC，Photonic Integrated Circuit）的传输中计算架构原型演示，使计算能够在传输过程中直接沿数据路径应用。该方案支持多种数学运算，通过在标准 QSFP56 端口的高速收发器通道上运行的可编程串行计算流水线完成。我们展示了一个原型硬件平台，配备定制驱动 IP，能够在异步链路上实现同步操作。该原型通过集成的自链路故障检测和全自动光子校准机制实现了持续运行。

## II. 传输中计算可插拔模块

我们的可插拔模块设计用于使用光子学串行计算数据。PIC 集成了以下核心组件：用于数据调制的马赫-曾德尔调制器（MZM，Mach-Zehnder Modulator）；用于计算光学傅里叶变换（OFT，Optical Fourier Transform）的专有无源衍射器件 [9], [10], [11]；用于相干检测的平衡配置光电二极管（PD，Photodiode）；以及用于相位控制的热光相移器（PS，Thermo-Optic Phase Shifter）。

来自外部激光源的光被分成七路通道，具体配置如下：

- **四路通道**连接到 MZM。每个 MZM 的输出连接到一个 PS，并分成两路——一路与 OFT 器件接口，另一路用于相干零差监测。
- **两路通道**直接连接到 PS。每个相移器的输出分成两路，总共形成四个监测通道。每个监测通道与来自 MZM 的监测输出混合。
- **第七路通道**作为参考本振（LO，local oscillator）通道，用于 OFT 器件输出的相干零差检测。该参考通道连接到一个低速马赫-曾德尔干涉仪（MZI，Mach-Zehnder Interferometer）来同时控制相位和强度。经过强度和相位控制的输出被分成四路通道，每路都连接到 PS。每个 PS 的输出与来自 OFT 器件的输出通道混合，并使用相干零差检测技术进行检测。PIC 中使用的所有相干零差检测技术都采用平衡 PD。

**图 1.** (a) Optalysys 可插拔模块内部结构。(b) 带有 OFT 器件的 PIC 细节。PIC 中的 PD 与单层电容器（SLC，Single Layer Capacitor）封装，并与 TIA 芯片键合。(c) 模块正面图。(d) 相位平衡 PIC 示意图，带有用于执行光学傅里叶变换的无源衍射器件。采用相干平衡光电二极管检测部分结果。**（原文包含 4 个子图的设备照片和示意图）**

PIC 架构 [12] 以及相位监测和补偿方法 [13]、数据串行化和压缩方法 [14], [15] 专为通信链路上基于 OFT 的串行化计算而设计 [16]。PIC 中使用的 MZM、PD 和 PS 源自代工厂提供的 PDK（工艺设计套件，Process Design Kit）单元，使我们的技术可在不同代工平台之间移植和扩展。当前系统中使用的光子 PDK 器件可在 14 GBaud/s（28 Gbps PAM4）下工作。MZM 和 PD 的接口采用直驱 MZM 驱动器和跨阻放大器（TIA，Trans-Impedance Amplifier），最大波特率为 56 GBaud/s（112 Gbps PAM4）。

QSFP56 端口用于模块与主机 FPGA（AMD Alveo V80 加速器卡）之间的数据交换。FPGA 中 QSFP56 TX 通道的高速串行数据用于驱动 MZM，来自 PD 的多比特数据通过 FPGA 中的 QSFP56 RX 通道发送。该模块还集成了微控制器、激光器和驱动器、偏振控制桨以及电源管理系统。用于自动化 PIC 信号完整性和初始化逻辑的算法嵌入在微控制器中。该算法响应使用微控制器内置 ADC 从 PD 获取的低速时间平均传感器数据，并使用微控制器中的 DAC 设置 PS。微控制器还控制板载直驱器件的配置设置。USB-C 串行端口将微控制器连接到主机。另一个 USB-C 端口为模块供电。模块功耗为 9.7 W。

## III. 传输中计算原型

在 FPGA 可编程逻辑上开发并综合了驱动 IP，用于同步传输、管理数据交换、从模块计算结果，以及管理模块与应用 IP 之间的反压。它还集成了专有的纠错 IP。驱动 IP 从专用内存地址读取数据，进行编码，并向可插拔模块发送/接收数据。传输到模块的数据限制为二进制（NRZ）电平。这是为了将光子计算结果压缩为 PAM4 格式 [9], [10]。驱动 IP 的内存地址也连接到片上网络（NoC，Network-on-Chip），可以访问 FPGA 中的高带宽内存（HBM，High-Bandwidth Memory）。应用程序可以通过 PCIe 使用 AMD AVED 管理接口访问内存地址。驱动 IP 还集成了原型模运算逻辑。这些逻辑电路实现了新颖的专有算法，用于从基于 OFT 的串行数据计算模运算。

**图 2.** 传输中计算原型框图。**（原文包含系统架构框图）**

我们还开发了一个可分发的 C++ 库，封装了所有系统控制功能，便于开发者集成。还开发了基于 Python 的图形用户界面（GUI），用于与可插拔模块中的微控制器通信以提供系统控制。IP、接口和可插拔模块的组合构成了传输中计算实现的原型。图 2 展示了该系统的框图。

该传输中计算系统支持以下操作：

- 基于 Radix-4 抽取的 1×N FFT
- 基于 Radix-4 抽取的 1×N NTT
- 加法和减法
- 乘法
- MAC（乘加）
- 模加和模减
- 模乘
- 模 MAC
- 模乘减（MSUB，Modular Multiplication & Subtraction）
- 浮点 MAC

图 3 展示了可编程操作的一个示例。

**图 3.** 执行日志显示使用传输中计算原型计算 radix-4 NTT、模加和模减。预期值表示使用 FPGA 计算的数字等效结果，差异表示使用传输中计算原型获得的结果与 FPGA 计算结果的偏差。**（原文包含执行日志截图）**

## IV. 应用案例：全同态加密与后量子密码学

为了展示实际应用场景，我们将传输中计算原型及其相关 C++ 库与 Intel HEXL [17]（用于多项式运算加速）和 OpenFHE [18]（用于密码学原语）集成。这使我们能够在真实的基于格的密码学工作流程中评估光子计算引擎，并验证其相对于已有软件实现的正确性。

我们考察的第一类工作负载是基于 CKKS 的全同态加密 [19]。CKKS 支持对加密的实值数据进行近似运算，常用于隐私保护计算和 AI 工作负载。在实际部署中，密文在计算过程中会累积噪声，最终需要一个刷新操作来恢复计算深度，这个操作称为**自举（bootstrapping）**。自举由重复的多项式运算、基变换和大量 NTT/INTT 操作主导，是 FHE 系统中主要的计算和内存瓶颈之一 [20]。

为了评估 Optalysys 传输中计算光子引擎对 CKKS 自举的适用性，我们评估了使用复合缩放、环维度 65536 和字长 32 位的 OpenFHE 迭代自举实现。所有 NTT/INTT 操作都在光子引擎上执行。65536 点 NTT 首先分解为 256 点变换，然后使用 radix-4 分解进一步分配到四个光学通道。完整的自举工作流程涉及约 420 GB 的流数据通过光子引擎。与原生 OpenFHE CPU 实现的对比确认了光学计算的功能正确性。

我们正在研究的第二个应用领域是 ML-KEM [21]，这是 NIST 标准化为 FIPS 203 的基于模格的密钥封装机制（Module-Lattice-Based Key-Encapsulation Mechanism）。ML-KEM 是新兴后量子密码协议的核心构建块之一，旨在抵御未来量子计算机的攻击。与 CKKS 类似，ML-KEM 严重依赖多项式运算和重复的 NTT/INTT 操作，尽管多项式维度和模数要小得多。尽管 CKKS 和 ML-KEM 之间的参数规模差异很大，Optalysys 传输中计算光子学的流式架构非常适合这些工作负载。

作为概念验证，我们正在移植和集成在后量子密码学联盟（PQCA，Post-Quantum Cryptography Alliance）[23] 生态系统中开发的 mlkem-native 实现 [22]。这种集成将使我们能够评估传输中计算光子学架构对基于格的后量子密码学工作负载的适用性，并帮助表征未来光子/光学加速系统在 ML-KEM 风格多项式运算方面的性能。

## V. 未来工作

我们正在将传输中计算 IP 集成到单片硅光子芯片中，以在数据传输过程中计算 MAC、FFT 和 NTT 等操作。该技术集成了 112 GBaud/s 光子集成电路（PIC）、模拟混合信号（AMS，Analog Mixed Signal）、模拟前端（AFE，Analog Front End）电子器件以及工作在 28 GHz 的定制高速逻辑。这项技术为在标准收发器链路上实现计算操作开辟了可能性。计算的串行特性允许总线宽度灵活（4 位到 64 位）。例如，在 112 GBaud/s 光子收发器链路上，以额外 1 pJ/bit 的代价可实现 45 GFLOPS 的 FP4（E2M1）MAC。由于核心计算技术是无源的，该架构还可随硅光子路线图扩展到更高的每通道数据速率。

## 参考文献

[1] V. Sze, Y.-H. Chen, T.-J. Yang, and J. S. Emer, 'Efficient Processing of Deep Neural Networks: A Tutorial and Survey', Proc. IEEE, vol. 105, no. 12, pp. 2295–2329, Dec. 2017, doi: 10.1109/JPROC.2017.2761740.

[2] Computer Security Division, 'Post-Quantum Cryptography | CSRC | CSRC', CSRC | NIST. Accessed: May 07, 2026. [Online]. Available: https://csrc.nist.gov/projects/post-quantum-cryptography

[3] Craig Gentry, 'A fully homomorphic encryption scheme', Stanford University, 2009. Accessed: May 07, 2026. [Online]. Available: https://crypto.stanford.edu/craig/

[4] F. Bergamaschi, 'When Data Movement Becomes the Bottleneck in Modern Workloads: Compute-in-Transit as an Architectural Model', 2026, 2026/807. Accessed: May 07, 2026. [Online]. Available: https://eprint.iacr.org/2026/807

[5] F. Krieger, F. Hirner, A. C. Mert, and S. S. Roy, 'OpenNTT: An Automated Toolchain for Compiling High-Performance NTT Accelerators in FHE', 2024, 2024/1740. Accessed: Nov. 18, 2024. [Online]. Available: https://eprint.iacr.org/2024/1740

[6] R. Agrawal, A. Chandrakasan, and A. Joshi, 'HEAP: A Fully Homomorphic Encryption Accelerator with Parallelized Bootstrapping', in 2024 ACM/IEEE 51st Annual International Symposium on Computer Architecture (ISCA), Jun. 2024, pp. 756–769. doi: 10.1109/ISCA59077.2024.00060.

[7] R. Geelen et al., 'BASALISC: Programmable Hardware Accelerator for BGV Fully Homomorphic Encryption', Jul. 25, 2023, arXiv: arXiv:2205.14017. doi: 10.48550/arXiv.2205.14017.

[8] R. Lavin, X. Liu, H. Mohanty, L. Norman, G. Zaarour, and B. Krishnamachari, 'A Survey on the Applications of Zero-Knowledge Proofs', Apr. 10, 2026, arXiv: arXiv:2408.00243. doi: 10.48550/arXiv.2408.00243.

[9] I. Kundu and F. Bergamaschi, 'Hardware and Software Co-design of Fully Homomorphic Encryption accelerators using integrated photonics', presented at the FHE.org Hardware Day 2025, Sep. 25, 2025. Accessed: Mar. 12, 2026. [Online]. Available: https://fhe.org/meetups/2025-hardware-day.html

[10] I. Kundu, 'Fourier Transform Accelerators Using Integrated Photonics', presented at the CadenceCONNECT 2024: The Rise of Photonic Computing, CA, USA: Cadence. Accessed: Oct. 19, 2024. [Online]. Available: https://www.cadence.com/en_US/home/company/events/cadence-events/cadence-connect/2024/the-rise-of-photonic-computing.html

[11] Robert Todd, Iman Kundu, and Olivia Hammond, 'Optical fourier transform device', EP4677399A1, Jan. 14, 2026 Accessed: May 07, 2026. [Online]. Available: https://patents.google.com/patent/EP4677399A1/

[12] , 'Optical encoders', GB2616426A, Sep. 13, 2023 Accessed: Nov. 13, 2024. [Online]. Available: https://patents.google.com/patent/GB2616426A/en

[13] Iman Kundu, Olivia Hammond, Jamie Todd, and Peter Simpson, 'Calibration and stabilisation of photonic circuits', WO2025168828A1, Aug. 14, 2025 Accessed: May 07, 2026. [Online]. Available: https://patents.google.com/patent/WO2025168828A1/

[14] Iman Kundu, Jamie Todd, Olivia Hammond, and Peter Simpson, 'Dense data packing and transceiver circuit for optical fourier transform using integrated photonics', WO2025168827A1, Aug. 14, 2025 Accessed: May 07, 2026. [Online]. Available: https://patents.google.com/patent/WO2025168827A1/

[15] Florent Michel and Iman Kundu, 'Arbitrary size and precision fourier transforms via optical fourier transforms', WO2026057669A1, Mar. 19, 2026 Accessed: May 07, 2026. [Online]. Available: https://patents.google.com/patent/WO2026057669A1/

[16] Iman Kundu and Robert Todd, 'Data transfer and processing', WO2026057668A1, Mar. 19, 2026 Accessed: May 07, 2026. [Online]. Available: https://patents.google.com/patent/WO2026057668A1/

[17] F. Boemer, S. Kim, G. Seifu, F. D.M. de Souza, and V. Gopal, 'Intel HEXL: Accelerating Homomorphic Encryption with Intel AVX512-IFMA52', in Proceedings of the 9th on Workshop on Encrypted Computing & Applied Homomorphic Cryptography, in WAHC '21. New York, NY, USA: Association for Computing Machinery, Nov. 2021, pp. 57–62. doi: 10.1145/3474366.3486926.

[18] A. Al Badawi et al., 'OpenFHE: Open-Source Fully Homomorphic Encryption Library', in Proceedings of the 10th Workshop on Encrypted Computing & Applied Homomorphic Cryptography, in WAHC'22. New York, NY, USA: Association for Computing Machinery, 2022, pp. 53–63. doi: 10.1145/3560827.3563379.

[19] J. H. Cheon, A. Kim, M. Kim, and Y. Song, 'Homomorphic Encryption for Arithmetic of Approximate Numbers', in Advances in Cryptology – ASIACRYPT 2017, T. Takagi and T. Peyrin, Eds., Cham: Springer International Publishing, 2017, pp. 409–437.

[20] H. Shen, Q. Xu, B. Yu, Y. Yang, and W. He, 'Bootstrapping in approximate fully homomorphic encryption: a research survey', Cybersecurity, vol. 8, no. 1, p. 87, Nov. 2025, doi: 10.1186/s42400-025-00384-3.

[21] National Institute of Standards and Technology, 'Module-Lattice-Based Key-Encapsulation Mechanism Standard', U.S. Department of Commerce, Federal Information Processing Standard (FIPS) 203, Aug. 2024. doi: 10.6028/NIST.FIPS.203.

[22] PQ Code Package Contributors, mlkem-native: High-Assurance High-Performance Implementation of ML-KEM, 2026. Accessed: May 20, 2026. [Online]. Available: https://github.com/pq-code-package/mlkem-native

[23] Post-Quantum Cryptography Alliance (PQCA), Post-Quantum Cryptography Alliance, 2006. Accessed: May 20, 2026. [Online]. Available: https://pqca.org
