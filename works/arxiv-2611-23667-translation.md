---
title: "在通用硅光芯片上同时实现光谱测量与可编程滤波"
sourceTitle: "Simultaneous spectral measurement and programmable filtering on a universal silicon photonic chip"
sourceUrl: "https://arxiv.org/abs/2611.23667"
requestedUrl: "https://arxiv.org/abs/2611.23667"
sourceAuthor: "Yangyang Wan, Rui Tang, Kazuhiro Ikeda, Makoto Okano, Kasidit Toprasertpong, Mitsuru Takenaka"
author: "Yangyang Wan、Rui Tang、Kazuhiro Ikeda、Makoto Okano、Kasidit Toprasertpong、Mitsuru Takenaka"
publishDate: "2026-11-18"
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取摘要页 → PDF 全文抽取（pdftotext）+ 300 dpi 页面裁切取图 → baoyu-translate refined 全文逐段翻译"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-20"
sourceFigureCount: 5
tags:
  - 硅光子
  - 通用线性光路
  - 重建式光谱仪
  - 可编程滤波器
  - 散斑光谱
  - 光计算硬件
  - 波分复用
pipelineRunId: "20261120-arxiv-2611-23667"
pipelineSource: "translate/20261120-arxiv-2611-23667/works-ready/arxiv-2611-23667-translation.md"
---

# 在通用硅光芯片上同时实现光谱测量与可编程滤波

Yangyang Wan¹\*、Rui Tang¹、Kazuhiro Ikeda²、Makoto Okano²、Kasidit Toprasertpong¹、Mitsuru Takenaka¹\*

¹ 东京大学 电气工程与信息系统系，东京 113-8656，日本
² 日本产业技术综合研究所（AIST），茨城 305-8568，日本

\*通讯作者：Yangyang Wan（yangyangwan@sjtu.edu.cn）、Mitsuru Takenaka（takenaka@mosfet.t.u-tokyo.ac.jp）

## 摘要

光谱测量与光谱滤波是光学中两项基本操作，但传统上由彼此分离的光学系统实现，因而难以在同一平台上同时、可编程地完成。本文在一块通用硅光芯片上，把光谱测量与可编程滤波统一进单一集成架构。该芯片由两个 8 × 8 可编程幺正变换电路构成，二者通过光强调制器互连，形成通用线性光路。与采用等长互连的传统通用电路不同，我们**刻意**在两个幺正电路之间引入不同的光程长度。由此产生的波长相关相位演化在保持通用电路可编程性的同时提供了光谱多样性，使并行光谱测量与可编程滤波成为可能。制备出的芯片在超过 100 nm 的带宽上实现了 0.05 nm 的光谱分辨率，可同时测量八个独立激光源，并能生成多种可编程光谱滤波函数。我们进一步演示了在滤波器函数动态重构过程中的光谱测量与滤波并行操作。这些结果确立了通用光子电路作为"把光谱传感与可编程光学处理集成到单芯片"的通用平台地位。

**关键词**：硅光子、重建式光谱仪、可编程光学滤波器

---

## 1 引言

光谱测量与光谱滤波是表征与操控光场频域特性的两项基本操作[1][2]。现代光学系统越来越多地利用多个光谱分量来实现信息复用、传感与计算。例如，光通信系统使用波分复用提升传输容量[3][4]；光谱成像技术利用多波长照明获取高光谱信息[5][6]；光计算平台则利用波长信道实现并行处理与任务复用[7][8]。在这些应用中，人们往往需要在测量光信号光谱内容的同时，让选定的波长分量透射、被抑制或以其他方式被操控。因此，光谱测量与滤波是互补、且经常需要在同一光学系统内同时具备的两项功能[9][10]。

传统上，光谱测量与光谱滤波由彼此分离的光学系统实现。代表性的滤波方案包括衍射光栅或棱镜[11][12]、多层介质膜堆[13]、光学谐振腔[14]以及阵列波导光栅[15]。这些方案中许多在制备完成后可编程性有限，难以实现任意光谱响应。可编程光子网格的近期进展实现了可重构的片上光谱滤波，但仍主要聚焦于滤波功能[16]。另一方面，光谱仪大体可分为色散光学型[17]、窄带滤光片型[18]、傅里叶变换型[19]以及重建式[20][21]。多数传统光谱仪同样缺乏同时分析多个独立光输入的内在并行能力，限制了其在多光源应用中的可扩展性[22][23]。尽管某些光谱仪与光谱滤波器使用相似的光学元件，它们通常面向不同功能设计，难以在同一架构内同时支持光谱测量与可编程滤波。把这两种功能集成到共同的物理平台上，不仅能降低系统复杂度与占用面积，还能支持闭环运行——即测量光谱信息、加以处理，再用它动态重构光学响应。然而，在单一集成架构中同时实现高分辨率光谱测量、多输入并行与可编程光谱滤波，仍然颇具挑战。

可编程光子电路近来已成为动态可重构光信号处理的通用平台[24]。具体而言，把两个可编程幺正变换电路通过一组独立控制的光幅度调制器级联，就能构造出可实现任意线性变换的通用线性光路[29]。每个幺正变换可用 Clements 等人提出的马赫–曾德尔干涉器（MZI）矩形网格实现[25][26]，而中间的幅度调制器控制该变换的奇异值。这一架构对应任意线性变换的奇异值分解，因而为可编程线性光学处理提供了通用的硬件框架。在传统实现中，两个幺正变换电路之间通过**等长**光路互连，以避免引入额外的波长相关相移[27]。相反，若**刻意**在两个幺正电路之间引入受控的光程差，就能把这种本应被消除的波长依赖性转化为额外的自由度，在保留通用线性光路可编程性的同时实现波长选择性功能[28]。

本文提出并实验演示了一种可编程光谱测量与滤波芯片（programmable spectral measurement and filtering chip，PSMFC），它能同时对多个光输入执行重建式光谱测量与可编程光谱滤波。该芯片基于 8 × 8 通用硅光路，包含两个用 Clements MZI 网格实现的可编程幺正变换电路。与传统通用光子电路中两个幺正电路以等长波导互连不同，我们**刻意**在二者之间引入一组不等长波导。由此产生的波长相关相位演化在输出端口形成空间上各异的光谱响应，而 MZI 网格则可对这些响应进行可编程控制。这些空间分布的响应用于重建式光谱测量；可编程的波长相关变换则实现任意光谱滤波，从而使两种功能在同一芯片上同时运行。实验中，PSMFC 在超过 100 nm 的带宽上实现了 0.05 nm 分辨率的光谱测量，并实现了多种可编程滤波函数。我们进一步在迭代闭环配置中演示了光谱测量与动态滤波的同时进行，凸显了通用光子电路作为集成光谱传感与可编程光学处理共同平台的潜力。

## 2 结果

### 2.1 PSMFC 的概念与原理

在传统光学系统中，光谱测量与滤波通常由物理上分离的器件完成，如图 1a 所示。把这两项互补功能集成到单一可编程光子电路中，可显著简化光学架构，同时实现光谱的同时测量与操控。本文用 PSMFC 实现这一构想：它在同一光子电路内同时完成光谱测量与可编程光谱滤波（图 1b）。

![图 1](imgs/arxiv-2611-23667/fig1.png)

PSMFC 是一款多输入、多输出硅光芯片，由两个 Clements 型 MZI 网格通过不等长波导阵列互连而成。该架构基于通用线性光学处理器：两个可编程幺正变换通过对角幅度缩放层级联，以实现任意线性变换。在传统通用光学处理器中，两个幺正网格之间通常保持相等光程，以最小化波长相关相位变化、保证宽带工作[29]。而在 PSMFC 中恰恰相反：我们在中间层**刻意**引入受控的光程差，制造波长相关相移，从而提供额外的光谱自由度（图 1c）。不等长波导阵列与两个可编程幺正网格的组合，在输出端口产生独特的频率响应，形成在空间与频率两个维度上分布的类散斑响应。在空间维度上，输出端口间的强度分布构成随波长变化的散斑图样。标定波长与对应空间强度图样之间的映射之后，即可从测得的输出强度计算重建输入光谱，实现重建式光谱学。对于光谱滤波，单个输出端口的频率响应可通过重构两个 MZI 网格来编程，从而获得用户自定义的光谱滤波响应。于是，不同输出端口可分配给不同滤波功能，其余端口则提供光谱重建所需的空间散斑。这种输出通道的空间分配，使光谱测量与可编程滤波能在同一光子电路内同时进行。

物理输出端口数量有限，通常会限制可用于光谱重建的独立测量通道数，进而限制可达到的光谱分辨率。为突破这一限制，可以顺序重构 MZI 网格来产生额外的测量状态，同时约束被指定为滤波的端口以保持其目标滤波响应。每种配置都产生一个不同的空间光谱指纹，从而在不增加光学硬件的前提下有效提升重建算法可用的测量通道数。这种可重构性把有效光谱测量通道数与物理输出端口数解耦，使高分辨率光谱重建与可编程滤波得以在一枚紧凑光子芯片上共存。

图 1 说明：**(a)** 传统光谱测量与滤波通常由物理上分离的系统实现；传统光学滤波器可编程性有限，难以实现任意光谱响应。**(b)** 所提 PSMFC 的结构示意。芯片由两个可编程幺正变换电路（幺正网格 A 与幺正网格 B）构成，每个均以 8 × 8 Clements MZI 网格实现，二者由集成了幅度调制器的不等长波导阵列互连。与采用等长互连的传统通用线性光路不同，不等光程在两级网格之间刻意引入波长相关相位演化。**(c)** PSMFC 的工作原理。由于存在不等长波导阵列，PSMFC 在频率与空间两个维度上都表现出散斑响应特征，且该散斑可通过调节网格 A 与网格 B 加以编程控制。通过调节 PSMFC，可在指定输出端口获得目标滤波器，而其余输出端口的空间散斑可用于经重建算法恢复光谱信息。

制备出的 PSMFC 如图 2 所示。器件具有八个输入端口与八个输出端口，集成两个 Clements 型 MZI 网格（网格 A 与网格 B），每个网格包含 28 个 MZI 单元。两个网格的对应端口通过一组八条光程刻意不同的波导一一连接。每条互连波导中还额外集成了一个平衡 MZI，用于独立控制从网格 A 转移到网格 B 的光功率，从而在两个幺正网格之间形成可编程的对角幅度缩放层。因此整个电路共含 64 个 MZI 单元。每个 MZI 的两臂上都集成了热光移相器，通过电学控制施加电压即可完全重构传输特性。调节这些移相器，便可对网格 A 与网格 B 的传输矩阵进行编程。中间波导阵列的光程分布决定了两个网格之间的波长相关相位演化，因而是光谱测量与滤波共同的关键设计参数。我们的分析表明，最大与平均光程差主要决定光谱特性，而长度分布的具体均匀性影响相对次要（补充材料 S1.3 节）。因此在制备的器件中，我们采用非均匀的波导长度分布，最大光程差约 420 µm，平均光程差约 172 µm。

![图 2](imgs/arxiv-2611-23667/fig2.png)

图 2 说明：制备的可编程光谱测量与滤波芯片（PSMFC）。**(a)** 在硅光平台上制备的 8 输入、8 输出 PSMFC 的光学显微照片，电路含 64 个 MZI 单元。**(b)** 输入端口区域的放大图。**(c)** 不等长波导阵列区域的放大图。每条波导中集成了一个平衡 MZI 用于幅度调制，为电路的可编程控制提供额外自由度。**(d)** 单个 MZI 单元的放大图。

### 2.2 光谱测量

PSMFC 作为重建式光谱仪的工作原理如图 3(a) 所示。与其他重建式光谱仪一样，在光谱测量之前需先执行标定流程以确定系统的传输矩阵[30][31][32]。标定时，可调谐激光器注入 PSMFC，记录由各输出端口强度分布定义的空间散斑随波长的变化。这些波长相关空间散斑的集合构成该光谱仪的传输矩阵。为使有效散斑通道数超过物理输出端口数，需重构网格 A 与网格 B，在同一波长下产生不同的空间散斑。由于光谱重建只要求不同测量通道具有足够相异的散斑响应，只需对网格 A 与网格 B 施加随机选取的控制电压，即可便捷地生成多种芯片配置。图 3b 给出了使用八种不同芯片配置得到的传输矩阵，图 3c 给出了不同输入波长下的代表性空间散斑。可见，PSMFC 的重构有效扩展了测量通道数，而无需增加物理输出端口。

![图 3](imgs/arxiv-2611-23667/fig3.png)

PSMFC 的每个输入端口都有各自的传输矩阵，因而都能作为独立的重建式光谱仪工作。标定流程对每个输入端口分别执行，使多个光谱仪能在单芯片上并行运行。标定完成后，可将多个待测激光器（laser under test，LUT）同时注入不同输入端口。针对网格 A 与网格 B 的不同配置记录空间散斑，并利用相应的已标定传输矩阵与重建算法独立恢复每个输入端口的光谱（见方法）。因此该架构可用一块 PSMFC 对多个独立光输入进行并行光谱测量。

图 3 说明：使用 PSMFC 进行光谱测量。**(a)** 重建式光谱仪的工作原理。标定步骤中，可调谐激光器（TL）在感兴趣的波长范围内扫描，记录输出端口随波长变化的空间散斑，为每个输入端口构建传输矩阵；由此每个输入端口都成为一个独立的重建式光谱仪。通过重构 PSMFC 并记录相应的空间散斑，可生成多个有效测量通道。测量步骤中，待测光源（LUT）注入输入端口，利用已标定的传输矩阵从测得的空间散斑重建其光谱。**(b)** 实验测得的传输矩阵。**(c)** 代表性输入波长下测得的光空间散斑。**(d)** 空间散斑的互相关系数随波长间隔的变化：波长间隔约 0.6 nm 时互相关系数降至 0.5。**(e)** 通过重建一系列单波长输入，展示在 120 nm 波长范围内的光谱测量。**(f)** 对波长间隔逐步减小的双波长输入进行重建，展示出分辨间隔 0.05 nm 两个光谱分量的能力。**(g)** 对掺铒光纤放大器（EDFA）宽带光谱的重建，包括对 EDFA 光谱叠加一个 1590 nm 单峰分量的测量。**(h)** 对不同波长八个独立激光输入的并行光谱重建。

不等长波导阵列的存在，使 PSMFC 可被理解为多个非平衡 MZI 的并联配置。这些干涉仪光场之间的干涉产生波长相关的散斑图样。我们建立了该过程的物理模型并推导了相应的数学表述（详见补充材料 S1 节）。分析表明，所提重建式光谱仪的光谱分辨率从根本上由系统内支持的最大光程差决定。在重建式光谱仪中，通常采用描述散斑图样随波长演化的互相关函数的半高半宽（HWHM）作为评价光谱分辨率的指标。一般而言，HWHM 越小，系统对波长变化越敏感，光谱分辨率越高。根据理论模型（详见补充材料 S1 节），HWHM $\Delta f$ 与系统中最大波导长度差 $\Delta L_{max}$ 之间的关系可写作[36]：

$$\Delta f \approx \frac{c}{2n\Delta L_{max}} \tag{1}$$

其中 $c$ 为光速，$n$ 为硅波导的有效折射率。从制备芯片测得的散斑互相关曲线如图 3(d) 所示，实测 HWHM 为 0.6 nm，与理论预测高度一致（详见补充材料 S1 节）。为量化光谱重建精度，我们采用广泛使用的 L2 范数相对重建误差[33][34]，定义如下：

$$\varepsilon = \frac{\|S_{ref} - S\|_2}{\|S_{ref}\|_2} \tag{2}$$

其中 $S$ 为重建光谱，$S_{ref}$ 为参考光谱。重建精度强烈依赖于有效散斑通道数。数值模拟表明，重建误差随通道数增加而逐步下降，超过某一通道数后趋于饱和（补充材料 S1.1 节）。基于该分析，我们使用 12 种不同的芯片配置（对应 96 个有效散斑通道）重建稀疏光谱；对于需要更多独立测量才能可靠重建的宽带光谱，则使用 32 种芯片配置（提供 256 个有效散斑通道）。

图 3(e) 给出了跨越 120 nm 光谱范围的一系列单波长输入的重建结果，展示了 PSMFC 的宽工作带宽。为评估光谱分辨率，我们测量了波长间隔从数十纳米逐步减小到数十皮米的双波长输入（图 3f）。间隔小至 0.05 nm 的两个光谱分量可被清晰分辨。因此，我们把实验演示的光谱分辨率定义为两个紧邻光谱分量能被分别分辨的最小波长间隔，得到分辨率为 0.05 nm。与其他重建式光谱仪一样，该系统也能测量宽带光谱。以掺铒光纤放大器（EDFA）作为待测光源，成功重建了其宽带光谱，如图 3g 所示。对于由 EDFA 输出与 1590 nm 窄带激光合成的复合输入，同样实现了准确重建，表明能在同一光谱中同时恢复宽带与窄带特征。图 3(h) 演示了对八个不同波长激光源的并行测量。重建光谱中的小峰为重建误差，主要来源于光谱通道数超过散斑通道数时求解欠定系统，此外也来自温度波动等引起散斑形变的噪声。

### 2.3 光谱滤波

PSMFC 作为可编程光谱滤波器的工作原理如图 4(a) 所示。理论上已经证明，一个分光器、一个不等长波导阵列以及一个可重构干涉仪网格，可以共同构成通用的可编程自配置光学滤波器[28]。在我们的实现中，网格 A 充当分光器，把输入光场分配到不同长度的互连波导；网格 B 则充当可重构网格。对于选定的滤波输出端口，可通过联合重构网格 A 与网格 B，任意裁剪滤波器的频率响应。为编程目标滤波响应，先扫描可调谐激光器测出指定输出端口的光谱透射，再迭代优化施加于 PSMFC 的控制电压，使实测响应与目标响应之偏差最小。我们采用遗传算法（GA）与模拟退火（SA）相结合的混合优化算法，以高效搜索大参数空间并收敛到期望响应。优化完成后，保存所得电压配置，之后即可施加该配置复现已编程的滤波响应。图 4(b) 给出了在同一指定输出端口用不同电压配置编程出的代表性光谱滤波响应。对于滤波响应 1，在输出端口 4 上编程出一个中心位于 1550.75 nm 的单通带响应。实测响应紧密贴合目标曲线，通带中心的光功率主要被导向指定输出端口，相应的输出功率分布也印证了这一点。在不改动物理电路的前提下重新编程同一 PSMFC，即可在同一输出端口获得显著不同的光谱响应。滤波响应 2 与 3 是包含多个透射峰谷的更复杂用户自定义光谱函数，其实测响应同样很好地复现了目标曲线。这些结果表明，光谱响应并非由不等长波导阵列的物理几何固定，而是可以通过两个可编程 MZI 网格对光场的相干控制动态合成。因此，同一物理输出端口只需改变电学控制电压，就能重构为实现不同的光谱滤波函数。多输出架构还允许在不同输出端口同时编程不同的光谱滤波函数。图 4(c) 演示了分别在输出端口 3 与端口 4 上实现的两个单通带滤波器，中心波长分别为 1548.5 nm 与 1551 nm。当输入波长调至任一滤波器的中心波长时，光功率主要被导向其指定输出端口，图 4c 中相应的输出功率分布即为证据。这些结果表明，PSMFC 能在单一光子电路内同时实现多个独立可编程的光谱滤波函数。

![图 4](imgs/arxiv-2611-23667/fig4.png)

我们进一步用理论模型分析了 PSMFC 的滤波特性（补充材料 S1.2 节）。可达到的最小通带宽度 $\Delta f_{filter}$ 从根本上由系统最大光程差（$\Delta L_{max}$）决定，而滤波器的整体工作带宽 $f_{FSR-eff}$ 主要由平均光程差（$\Delta L_{ave}$）支配。在频域中，这两个量大致按 $\Delta f_{filter} = c/(n\Delta L_{max})$ 与 $f_{FSR-eff} = c/(n\Delta L_{ave})$ 标度，其中 $c$ 为光速，$n$ 为有效折射率。对于制备的 PSMFC，$\Delta f_{filter}$ 与 $f_{FSR-eff}$ 分别约为 1.2 nm 与 4.5 nm，与实验观察到的滤波特性吻合良好。

如图 4(b) 与 4(c) 所示，实验实现的滤波响应与目标响应之间仍存在小幅偏差。数值分析表明，该误差随芯片规模增大而减小（详见补充材料 S1.2 节）。在现有器件中仅实现了八条不等长波导，这不可避免地限制了可达到的精度。若在更大规模实现中把更多不同的光程变化引入非平衡波导阵列，滤波精度有望进一步提高。

图 4 说明：使用 PSMFC 进行可编程光谱滤波。**(a)** 可编程光谱滤波的工作原理。编程步骤中，通过扫描可调谐激光器（TL）测出指定输出端口的光谱响应，优化算法迭代调节施加于网格 A 与网格 B 的控制电压，使与目标滤波响应的偏差最小。优化完成后，保存每个目标响应对应的控制电压，之后施加该电压即可配置出所需滤波函数。**(b)** 在同一输出端口编程出的不同光谱滤波函数。滤波响应 1 是中心位于 1550.75 nm 的单峰带通滤波器，图中还给出中心波长下八个输出端口的光功率分布。滤波响应 2 与 3 展示了施加不同控制电压得到的用户自定义光谱响应。**(c)** 在不同输出端口同时实现两个不同的光谱滤波器，图中给出各带通滤波器中心波长下八个输出端口的光功率分布。

### 2.4 光谱滤波与光谱测量的同时进行

如图 5(a) 所示，把 PSMFC 的不同输出端口分别分配给两种功能，就能同时执行光谱测量与可编程滤波。在初始编程与标定步骤中，用优化算法把指定输出端口配置为其光谱响应与目标滤波函数相匹配，同时记录其余输出端口的空间散斑以构建光谱重建所需的传输矩阵。由于当前 PSMFC 只有八个物理输出端口，需要采用多种芯片配置来增加重建可用的有效散斑通道，图 5(a) 中的状态 1 与状态 2 即为例证。对每种状态，编程时都对指定滤波端口施加同一目标约束。由于只有一部分输出端口受目标滤波函数约束，可编程电路的其余自由度可用来找到多种电压配置：它们在指定端口产生一致（虽非完全相同）的滤波响应，却在其他端口产生截然不同的空间散斑。图 5(b) 与 5(c) 对此给出了实验演示：滤波端口的光谱响应在状态 1 与状态 2 之间几乎不变（图 5b），而其余输出端口的光功率分布在两种状态间差异显著（图 5c）。这些不同的散斑提供了额外的有效测量通道，且不损害已编程的滤波功能。

![图 5](imgs/arxiv-2611-23667/fig5.png)

标定完成后，把待测光注入芯片。所选端口执行光谱滤波，其余端口的散斑图样则用于重建入射光谱。图 5(d) 给出了输出端口 4 被配置为带通滤波器（其滤波响应见图 5b）时，两个不同入射波长的光谱重建结果。这两种情形分别对应入射波长位于通带内（1550 nm）与被滤波端口抑制（1549 nm）。两种情况下都能从其余输出端口的散斑响应成功重建出入射波长，说明无论入射波长被滤波端口透射还是抑制，光谱测量都依然可用。

在实际应用中，往往需要在闭环流程内动态重构滤波器并随后进行光谱测量反馈，以实现自适应滤波并监测其性能。传统方案通常需要彼此分离的光谱测量模块与滤波模块。相比之下，所提方案把这些功能集成在同一块 PSMFC 内，如图 5(e) 所示。运行前，先针对一组目标滤波响应对 PSMFC 编程，获得并保存相应的控制电压配置与用于光谱重建的传输矩阵。运行流程分三步。第一，把待测入射光（LUT）注入 PSMFC，此时它作为光谱仪，从空间散斑响应重建输入光谱。第二，根据测得的光谱与期望的滤波功能，施加相应的电压配置，把指定输出端口编程为目标光谱滤波器。第三，把指定输出端口的滤波后光回灌到 PSMFC 其余输入端口之一，使同一芯片能重建滤波后的光谱。为增加有效散斑通道，滤波输出可依次路由到不同的可用输入端口。以七个可用输入端口与七个输出端口计，总共可产生 49 个有效散斑通道。由于光谱滤波器在由 PSMFC 光程分布决定的有限带宽内工作，滤波后光谱的重建可限制在 1547–1553 nm 的相关波长范围内。在 0.05 nm 的光谱分辨率下，用 49 个散斑通道重建由此得到的 120 点光谱是可行的。

图 5 说明：使用 PSMFC 同时进行光谱滤波与测量。**(a)** 工作原理。标定期间，获得目标滤波响应对应的控制电压，以及其他输出端口的传输矩阵。为增加空间散斑通道，在保持滤波响应几乎不变的前提下改变 PSMFC 状态。标定完成后注入待测光（LUT）。通过调节芯片状态，滤波端口执行所需滤波，同时采集空间散斑用于光谱重建。**(b)** 不同 PSMFC 状态下滤波端口保持一致响应。**(c)** 当 LUT 波长等于带通滤波器中心波长时，不同芯片状态下的输出强度分布；滤波功能保持不变，而其他端口的泄漏分布随之变化。**(d)** 在实现 (b) 中滤波器的同时，LUT 波长为 1549 nm 与 1550 nm 时的重建光谱。**(e)** 使用单块 PSMFC 的动态滤波器重构：光谱仪功能先测出 LUT 光谱，再调节控制电压以实现期望的滤波响应；通过把滤波端口依次连接到其他输入端口以增加散斑通道，从而监测滤波后的光谱；改变控制电压即可实现动态滤波。**(f)** 1548 nm 与 1551.5 nm 双峰 LUT 的重建光谱。**(g)** PSMFC 滤波器的频率响应以及滤波后光的重建光谱。初始滤波器为 1550 nm 中心带通，两个峰均被抑制。**(h)** 重构为 1548 nm 中心带通的滤波器，展示其响应、输出功率分布，以及 (f) 中 LUT 的滤波后重建光谱。**(i)** 重构至 1551.5 nm 的带通滤波器，及 (f) 中 LUT 的滤波后重建光谱。

对应这一运行流程的实验结果见图 5(f)–5(i)。图 5(f) 是入射 LUT 的重建光谱，在 1548 nm 与 1551.5 nm 处有两个光谱分量。随后把滤波器初始配置为中心位于 1550 nm 的带通，如图 5(g) 所示。由于通带位于 LUT 两个光谱分量之间，两个分量在滤波输出中都被强烈抑制，滤波后的重建光谱证实了这一点。图 5(h) 与 5(i) 通过改变电学控制电压进一步演示了光谱滤波器的动态重构。当通带移至 1548 nm（图 5h）时，1548 nm 分量被选择性透射，1551.5 nm 分量被抑制。反之，当滤波器重构为中心位于 1551.5 nm 的带通（图 5i）时，1551.5 nm 分量被选择性透射，1548 nm 分量被抑制。通带中心波长处相应的输出功率分布证实，透射光主要被导向指定滤波端口；滤波输出的重建光谱则进一步验证了预期的波长选择工作。这些结果表明，PSMFC 能在同一可编程光子平台上动态重构其光谱滤波功能，同时提供对滤波信号的光谱反馈。

## 3 讨论

长期稳定性是可编程光谱滤波器与重建式光谱仪共同关注的重要问题[35][36]。在 PSMFC 中，由于硅的强热光响应，温度变化是不稳定性的主要来源。空间均匀的温度变化主要引起滤波响应的系统性光谱漂移，以及重建光谱中的相应波长偏移。例如，1550 nm 的输入波长在温度变化下可能被重建为偏移后的波长。因此，温度漂移主要影响光谱测量的波长准确度，而非其精密度[37]。在典型硅光电路中，1 °C 的温度变化对应约 0.08 nm 的有效光谱偏移[38][39]。空间非均匀的温度变化潜在危害更大，因为它会改变不同光路之间的相对相位，从而同时扭曲已编程的滤波响应与用于光谱重建的已标定空间散斑。因此，热稳定对高分辨率光谱重建尤其重要。在我们的系统中，光谱仪分辨率达到 0.05 nm，对温控的要求高于滤波功能。温度波动既来自环境变化，也来自内部热效应。由于芯片集成了 64 个带热光移相器的 MZI，PSMFC 的重构会改变片上热分布，进而影响热稳定性以及光谱测量与滤波的性能。为抑制温度变化，我们实现了实时温度反馈系统来稳定芯片温度，并评估了 10 小时内的光谱重建长期稳定性（详见补充材料 S3 节）。测量确认，在稳定的热条件下，准确的光谱重建可长期保持。进一步的改进可采用更先进的温度稳定技术[40][41]，或用其他移相机制（如电光调制[42][43][44]）替代热光调谐，从而在未来大规模实现中减少自发热与热串扰。

PSMFC 的关键性能指标从根本上由不等长波导阵列决定。更大的光程差与更多的波导数量，能带来更高分辨率的光谱重建与更精细的滤波函数。然而，增大这些参数不可避免地会扩大芯片面积并增加制备复杂度。对于滤波应用，还必须仔细考虑光学损耗。当前 PSMFC 采用端面耦合，每个输入端口的耦合损耗与传播损耗合计约 10 dB（补充材料 S4.1 节）。把芯片扩展到更大尺寸会进一步增加传播损耗，不利于实现低损耗滤波器。未来的改进可采用超低损耗硅波导技术，或把该架构实现于氮化硅[45][46][47]等其他低损耗平台。

总之，我们演示了一种可编程硅光架构，在单一集成平台上统一了光谱测量与滤波。通过在两个可编程 MZI 网格之间刻意引入不等光程，把通用线性光路中通常被最小化的波长依赖性，转化为用于光谱处理的额外自由度。由此得到的波长相关空间散斑，支持在超过 100 nm 的带宽上以 0.05 nm 的实测分辨率进行重建式光谱测量，并支持八个独立光输入的并行测量。同时，通过对输出端口频率响应的可编程控制，可获得任意滤波函数用于光谱滤波。重要的是，同一块 PSMFC 可通过把不同输出端口分配给两种功能，同时执行光谱测量与可编程滤波。我们还演示了用同一芯片进行动态滤波器重构并对滤波输出提供光谱反馈，说明光谱测量与操控可以整合进统一的、可编程的光子系统。更广泛地说，我们的方法把"被工程化的波长依赖性"从通用光子电路的局限转变为一种功能资源，为在共同硬件平台上集成光谱传感、操控与重构的多功能光子处理器提供了一条路径。

## 4 方法

### 器件制备

芯片由日本产业技术综合研究所（AIST）在硅基平台上采用 ArF 浸没式光刻制备。硅波导宽度为 440 nm。芯片共含 64 个 MZI。每个 MZI 均为分束比 50:50 的平衡 MZI，其上臂与下臂均带有热移相器。MZI 臂长为 75 µm。芯片整体尺寸为 2.94 mm × 9.5 mm，采用端面耦合。

### 实验

实验中，激光源经 1 × 8 光开关（Keysight，N7734A）路由，从而可选择性地把输入光耦合进芯片八个输入端口中的任意一个。光开关的八路输出经偏振控制器连接到 PSMFC 的对应输入端口。芯片的八个输出端口连接到多通道光功率计（Santec，OPM-150）进行功率监测。片上集成的热光移相器由多通道电压控制器（Aisthesis 株式会社，200 通道 DAC 阵列）驱动。激光源、光开关、多通道光功率计与多通道电压控制器全部由计算机通过基于 Python 的控制平台远程控制，实现波长调谐、通道选择、光功率采集与电压编程。标定时通常使用单个可调谐激光源（Santec，TSL-570）。测量阶段，双波长光谱由两台可调谐激光器经光纤耦合器合束产生；宽带光谱由掺铒光纤放大器（EDFA，Luxpert，LXI 2000）提供；叠加窄带峰的宽带光谱由 EDFA 与可调谐激光器经光纤耦合器合束实现；多源测量则使用八通道激光阵列（Think-Lands 株式会社，多通道可调谐激光器）。

对 PSMFC 实施了主动温度稳定。热敏电阻传感器（Thorlabs，TH10K）贴附于芯片附近以监测其温度。热电制冷器（TEC）安装在芯片衬底下方以调节温度。传感器采集的温度信息反馈给温度控制器（Thorlabs，TED200C），后者采用比例–积分–微分（PID）算法确定供给 TEC 的合适控制电流，从而通过闭环反馈维持热稳定。实验中芯片温度稳定在 40 °C。

### 重建算法

用于光谱信息重建的重建算法是基于凸优化（CVX）[48]的优化算法，其表达式如下：

$$\text{Minimize}\left(\left\| I - \sum_{i=1}^{N} T_i S_i \right\|_2^2 + \zeta \sum_{i=1}^{N} \|S_i\|_1 + \varsigma \sum_{i=1}^{N} \|D(S_i)\|_2^2 \right) \tag{3}$$

其中 $I$ 为测得的散斑，$S_i$ 与 $T_i$ 分别为第 $i$ 个光谱仪的重建光谱结果与传输矩阵，$N$ 为光谱仪数量，$D$ 为差分运算函数，$\zeta$ 与 $\varsigma$ 分别为 L1 范数与 L2 范数正则项系数。L1 范数与 L2 范数正则项分别约束重建光谱的稀疏性与平滑性。

### 优化算法

优化算法用于确定 PSMFC 的控制电压，以实现滤波所需的目标光谱响应。根据理论模型，一个期望的频率响应唯一地确定了网格 A 与网格 B 的对应状态，据此可在理想条件下导出理想控制电压。然而在实践中，制备缺陷与热串扰——在含 64 个 MZI 的高密度集成芯片中尤为突出——会造成对理想模型的偏离，使理论预测的电压常常无法产生预期的滤波响应。因此引入优化流程来补偿这些非理想因素，精确编程目标滤波函数。

优化框架把遗传算法（GA）与模拟退火（SA）结合起来[49][50][51]。从理论估计的控制电压出发，引入随机扰动生成初始 GA 种群。每进行五次 GA 迭代，就用 SA 算法进一步精化表现最好的个体，以跳出局部极小并获得更好的收敛。GA 与 SA 使用同一个损失函数，定义如下：

$$\text{Minimize}\left(\sum_{m=1}^{N}\left\| F_{mea\_m}(f) - F_{tar\_m}(f) \right\|_2^2 + \sum_{j} W_j \sum_{i=1}^{8}\left\| P_{mea\_m\_j}(i) - P_{tar\_m\_j}(i) \right\|_2^2 \right) \tag{4}$$

其中 $F_{mea\_m}$ 与 $F_{tar\_m}$ 分别表示第 $m$ 个滤波器的实测与目标频率响应，滤波器总数为 $N$；$P_{mea\_m\_j}(i)$ 与 $P_{tar\_m\_j}(i)$ 分别表示第 $m$ 个滤波器在目标滤波峰波长处芯片第 $i$ 个输出端口的实测功率与目标功率。$W$ 为权重系数，$j$ 为目标滤波函数中峰响应的数量。通常在 100 个迭代周期内收敛。

## 致谢

本工作部分受 JST CREST（JPMJCR2004 与 JPMJCR26R3，M.T. 受资助）及 JST MIRAI（JPMJMI20A1，M.T. 受资助）支持。

## 作者贡献

Y.W. 构思了想法、完成实验、分析结果并撰写稿件。R.T. 设计了芯片。K.I. 与 M.O. 参与设计与芯片制备。K.T. 与 M.T. 参与整体讨论。M.T. 指导项目并修改论文。

## 数据与代码可用性

支持本研究结论的数据与所用代码可向通讯作者合理索取。

## 利益冲突

作者声明无竞争性利益。
## 参考文献

1 O. Pust, “Optical filters–technology and applications,” Portable Spectroscopy and Spectrometry, pp. 147–177, 2021.

2 N. V. Tkachenko, Optical spectroscopy: methods and instrumentations. Elsevier, 2006.

3 B. Mukherjee, “Wdm optical communication networks: progress and challenges,” IEEE Journal on Selected Areas in communications, vol. 18, no. 10, pp. 1810–1824, 2002.

4 W. Shieh and I. B. Djordjevic, OFDM for optical communications. Academic press, 2009.

5 L. Zhang, R. Cheng, Z. He, M. Mei, B. Wu, W. Tan, B. Yan, S. Wang, and F. Zhang, “Excitation-encoded single-emission shortwave infrared lanthanide fluorophore palette for real-time in vivo multispectral imaging,” Nature Photonics, vol. 19, no. 11, pp. 1209–1218, 2025.

6 G. Verhoeven, “Multispectral and hyperspectral imaging,” The Encyclopedia of Archaeological Sciences, pp. 1–4, 2018.

7 B. J. Shastri, A. N. Tait, T. Ferreira de Lima, W. H. Pernice, H. Bhaskaran, C. D. Wright, and P. R. Prucnal, “Photonics for artificial intelligence and neuromorphic computing,” Nature Photonics, vol. 15, no. 2, pp. 102–114, 2021.

8 J. Zhang, B. Wu, S. Zhang, J. Cheng, Y. Wang, H. Zhou, J. Dong, and X. Zhang, “Highly integrated all-optical nonlinear deep neural network for multi-thread processing,” Advanced photonics, vol. 7, no. 4, pp. 046003–046003, 2025.

9 S. De Boer, A. Beddar, and J. Rawlinson, “Optical filtering and spectral measurements of radiation-induced light in plastic scintillation dosimetry,” Physics in Medicine & Biology, vol. 38, no. 7, pp. 945–958, 1993.

10 V. L. Kalyani and V. Sharma, “Different types of optical filters and their realistic application,” Journal of Management Engineering and Information Technology (JMEIT), vol. 3, no. 3, pp. 12–17, 2016.

11 A. Othonos, “Fiber bragg gratings,” Review of scientific instruments, vol. 68, no. 12, pp. 4309–4341, 1997.

12 M. Kang, T. Son, and A. Chong, “Mode-locked fiber lasers with prism-based spectral filters,” Fibers, vol. 13, no. 8, p. 108, 2025.

13 G. Kedawat, S. Srivastava, V. K. Jain, P. Kumar, V. Kataria, Y. Agrawal, B. K. Gupta, and Y. K. Vijay, “Fabrication of artificially stacked ultrathin zns/mgf2 multilayer dielectric optical filters,” ACS Applied Materials & Interfaces, vol. 5, no. 11, pp. 4872–4877, 2013.

14 P. Dong, N.-N. Feng, D. Feng, W. Qian, H. Liang, D. C. Lee, B. Luff, T. Banwell, A. Agarwal, P. Toliver, et al., “Ghz-bandwidth optical filters based on high-order silicon ring resonators,” Optics express, vol. 18, no. 23, pp. 23784–23789, 2010.

15 Y. Hibino, “An array of photonic filtering advantages: arrayed-waveguide-grating multi/demultiplexers for photonic networks,” IEEE Circuits and Devices Magazine, vol. 16, no. 6, pp. 21–27, 2002.

16 Valdez, C. G., Kroo, A. R., Vlk, M., Roques-Carmes, C., Fan, S., Miller, D. A., & Solgaard, O, “Programmable optical filters based on feed-forward photonic meshes,” Light: Science & Applications, vol.15, no. 1, pp. 350, 2026.

17 T. Kwa and R. Wolffenbuttel, “Integrated grating/detector array fabricated in silicon using micromachining techniques,” Sensors and Actuators A: Physical, vol. 31, no. 1-3, pp. 259– 266, 1992.

18 A. Tittl, A. Leitis, M. Liu, F. Yesilkoy, D.-Y. Choi, D. N. Neshev, Y. S. Kivshar, and H. Altug, “Imaging-based molecular barcoding with pixelated dielectric metasurfaces,” Science, vol. 360, no. 6393, pp. 1105–1109, 2018.

19 O. Manzardo, H. P. Herzig, C. R. Marxer, and N. F. de Rooij, “Miniaturized time-scanning fourier transform spectrometer based on silicon technology,” Optics letters, vol. 24, no. 23, pp. 1705–1707, 1999.

20 Z. Yang, T. Albrow-Owen, W. Cai, and T. Hasan, “Miniaturization of optical spectrometers,” Science, vol. 371, no. 6528, p. eabe0722, 2021.

21 Y. Zhang, E. Yang, H. H. Yoon, Q. Cheng, Z. Sun, T. Hasan, and W. Cai, “Reconstructive spectrometers: hardware miniaturization and computational reconstruction,” elight, vol. 5, no. 1, p. 23, 2025.

22 Q. Xue, Y. Yang, W. Ma, H. Zhang, D. Zhang, X. Lan, L. Gao, J. Zhang, and J. Tang, “Advances in miniaturized computational spectrometers,” Advanced Science, vol. 11, no. 47, p. 2404448, 2024.

23 Y. Wan, X. Fan, and Z. He, “Review on speckle-based spectrum analyzer,” Photonic Sensors, vol. 11, no. 2, pp. 187–202, 2021.

24 W. Bogaerts, D. Pérez, J. Capmany, D. A. Miller, J. Poon, D. Englund, F. Morichetti, and A. Melloni, “Programmable photonic circuits,” Nature, vol. 586, no. 7828, pp. 207–216, Oct. 2020.

25 D. A. B. Miller, “Self-configuring universal linear optical component [Invited],” Photonics Res., vol. 1, no. 1, p. 1, June 2013.

26 W. R. Clements, P. C. Humphreys, B. J. Metcalf, W. S. Kolthammer, and I. A. Walsmley, “Optimal design for universal multiport interferometers,” Optica, vol. 3, no. 12, p. 1460, Dec. 2016.

27 S. Pai, I. A. Williamson, T. W. Hughes, M. Minkov, O. Solgaard, S. Fan, and D. A. Miller, “Parallel programming of an arbitrary feedforward photonic network,” IEEE Journal of Selected Topics in Quantum Electronics, vol. 26, no. 12, p. 1-13, 2020.

28 D. A. Miller, C. Roques-Carmes, C. G. Valdez, A. R. Kroo, M. Vlk, S. Fan, and O. Solgaard, “Universal programmable and self-configuring optical filter,” Optica, vol. 12, no. 9, pp. 1417– 1426, 2025.

29 Y. Shen, N. C. Harris, S. Skirlo, M. Prabhu, T. Baehr-Jones, M. Hochberg, X. Sun, S. Zhao, H. Larochelle, D. Englund, et al., “Deep learning with coherent nanophotonic circuits,” Nature photonics, vol. 11, no. 7, pp. 441–446, 2017.

30 B. Xu, Y. Wan, X. Fan, and Z. He, “Whispering-gallery-mode barcode-based broadband sub- femtometer-resolution spectroscopy with an electro-optic frequency comb,” Advanced Photonics, vol. 6, no. 1, pp. 016006–016006, 2024.

31 Y. Wan, S. Wang, X. Fan, Z. Zhang, and Z. He, “High-resolution wavemeter using rayleigh speckle obtained by optical time domain reflectometry,” Optics letters, vol. 45, no. 4, pp. 799– 802, 2020.

32 H. Cao, “Perspective on speckle spectrometers,” J. Opt, vol. 19, no. 6, p. 060402, 2017.

33 C. Yao, K. Xu, W. Zhang, M. Chen, Q. Cheng, and R. Penty, “Integrated reconstructive spectrometer with programmable photonic circuits,” Nature communications, vol. 14, no. 1, p. 6376, 2023.

34 C. Yao, M. Chen, T. Yan, L. Ming, Q. Cheng, and R. Penty, “Broadband picometer-scale resolution on-chip spectrometer with reconfigurable photonics,” Light: Science & Applications, vol. 12, no. 1, p. 156, 2023.

35 Y. Zhang, C. Xu, Z. Zhao, Y. Su, and X. Guo, “Miniaturized chaos-assisted spectrometer,” Light: Science & Applications, vol. 14, no. 1, p. 331, 2025.

36 Y. Wan, Q. Zhou, L. Ma, X. Fan, and Z. He, “Resonant microtaper leaky-mode computational spectropolarimetry with tens of femtometers spectral resolution and full stokes measurement,” Nature Communications, vol. 17, p. 6341, 2026.

37 N. K. Metzger, R. Spesyvtsev, G. D. Bruce, B. Miller, G. T. Maker, G. Malcolm, M. Mazilu, and K. Dholakia, “Harnessing speckle for a sub-femtometre resolved broadband wavemeter and laser stabilization,” Nature communications, vol. 8, no. 1, p. 15610, 2017.

38 G.-D. Kim, H.-S. Lee, C.-H. Park, S.-S. Lee, B. T. Lim, H. K. Bae, and W.-G. Lee, “Silicon photonic temperature sensor employing a ring resonator manufactured using a standard cmos process,” Optics express, vol. 18, no. 21, pp. 22215–22221, 2010.

39 H. Pinhas, D. Malka, Y. Danan, M. Sinvani, and Z. Zalevsky, “Design of fiber-integrated tunable thermo-optic c-band filter based on coated silicon slab,” Journal of the European Optical Society-Rapid Publications, vol. 13, no. 1, p. 32, 2017.

40 Q. Jin, T. Guo, N. Pe´rez, N. Yang, X. Jiang, K. Nielsch, and H. Reith, “On-chip micro temperature controllers based on freestanding thermoelectric nano films for low-power electronics,” Nano-Micro Letters, vol. 16, no. 1, p. 126, 2024.

41 B. Cong, Y. Kong, Y. Ye, R. Liu, X. Du, L. Yu, S. Jia, Z. Qu, and B. Jiao, “A combined solution of thermoelectric coolers and microchannels for multi-chip heat dissipation with precise temperature uniformity control,” Applied Thermal Engineering, vol. 219, p. 119370, 2023.

42 G. Sinatkas, T. Christopoulos, O. Tsilipakos, and E. E. Kriezis, “Electro-optic modulation in integrated photonics,” Journal of Applied Physics, vol. 130, no. 1, 2021.

43 L. Alloatti, D. Korn, R. Palmer, D. Hillerkuss, J. Li, A. Barklund, R. Dinu, J. Wieland, M. Fournier, J. Fedeli, et al., “42.7 gbit/s electro-optic modulator in silicon technology,” Optics express, vol. 19, no. 12, pp. 11841–11851, 2011.

44 J.-H. Han, F. Boeuf, J. Fujikata, S. Takahashi, S. Takagi, and M. Takenaka, “Efficient low- loss InGaAsP/Si hybrid MOS optical modulator,” Nature Photonics, vol. 11, no. 8, pp. 486– 490, July 2017.

45 M. J. Heck, J. F. Bauters, M. L. Davenport, D. T. Spencer, and J. E. Bowers, “Ultra-low loss waveguide platform and its integration with silicon photonics,” Laser & Photonics Reviews, vol. 8, no. 5, pp. 667–686, 2014.

46 M. A. Tran, D. Huang, T. Komljenovic, J. Peters, A. Malik, and J. E. Bowers, “Ultra-low-loss silicon waveguides for heterogeneously integrated silicon/iii-v photonics,” Applied sciences, vol. 8, no. 7, p. 1139, 2018.

47 D. Bose, M. W. Harrington, A. Isichenko, K. Liu, J. Wang, N. Chauhan, Z. L. Newman, and D. J. Blumenthal, “Anneal-free ultra-low loss silicon nitride integrated photonics,” Light: Science & Applications, vol. 13, no. 1, p. 156, 2024.

48 M. Grant, S. Boyd, and Y. Ye, “Cvx: Matlab software for disciplined convex programming,” 2008.

49 A. Lambora, K. Gupta, and K. Chopra, “Genetic algorithm-a literature review,” in 2019 international conference on machine learning, big data, cloud and parallel computing (COMITCon), pp. 380–384, IEEE, 2019.

50 D. Bertsimas and J. Tsitsiklis, “Simulated annealing,” Statistical science, vol. 8, no. 1, pp. 10– 15, 1993.

51 S. W. Mahfoud and D. E. Goldberg, “Parallel recombinative simulated annealing: A genetic algorithm,” Parallel computing, vol. 21, no. 1, pp. 1–28, 1995.

---

> **译者注**：原文含 14 页补充材料（S1 理论推导、S2 实验装置、S3 长期稳定性、S4 器件细节），本文完整翻译的是 18 页正文部分；补充材料未纳入译文，仅在上文中按原文标注其章节引用。图内英文标注保留原样，未做图像本地化。
