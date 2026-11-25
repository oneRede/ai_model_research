---
title: "3D-NAND-CIM：混合键合 3D NAND 闪存模拟存内计算宏单元，权重密度达 4.8M weights/mm²"
sourceTitle: "3D-NAND-CIM: A Hybrid-Bonded 3D-NAND-Flash-based Analog In-Memory-Compute macro offering 4.8M weights/mm2"
sourceUrl: "https://arxiv.org/abs/2611.27479"
requestedUrl: "https://arxiv.org/abs/2611.27479"
sourceAuthor: "Pritish Narayanan, Athanasios Vasilopoulos, Geoffrey W. Burr, Manuel Le Gallo, Bill Filipiak, Hernan Castro, Jeremy Binfet, Jeremy Hirst, Henry Utomo, Kunal Parekh, Bharat Bhushan, Rajasekhar Venigalla, Kyle Kirby, Urs Egger, Jose Luquin, Vara Prasad Jonnalagadda, Athanasios Siampakos, Theodore Antonakopoulos, Kohji Hosokawa, Masatoshi Ishii, Yasuteru Kohda, Seiji Munetoh, Abhairaj Singh, Alexander Friz, Julian Büchel, Iason Chalas, Charles Mackin, Akul Malhotra, Akira Goda, Duane Mills, Gregory Atwood, Mark Helm, Jeffrey Burns, Vijay Narayanan, Hsinyu Tsai, Abu Sebastian"
author: "Pritish Narayanan、Athanasios Vasilopoulos、Geoffrey W. Burr、Manuel Le Gallo、Bill Filipiak、Hernan Castro、Jeremy Binfet、Jeremy Hirst、Henry Utomo、Kunal Parekh、Bharat Bhushan、Rajasekhar Venigalla、Kyle Kirby、Urs Egger、Jose Luquin、Vara Prasad Jonnalagadda、Athanasios Siampakos、Theodore Antonakopoulos、Kohji Hosokawa、Masatoshi Ishii、Yasuteru Kohda、Seiji Munetoh、Abhairaj Singh、Alexander Friz、Julian Büchel、Iason Chalas、Charles Mackin、Akul Malhotra、Akira Goda、Duane Mills、Gregory Atwood、Mark Helm、Jeffrey Burns、Vijay Narayanan、Hsinyu Tsai、Abu Sebastian"
publishDate: "2026-11-20"
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取摘要页 + arXiv HTML 全文 → baoyu-translate refined 全文完整翻译；图 3、图 6 原为 SVG，经无头 Chrome 渲染为 PNG"
translationMode: "refined"
translationQuality: "A-"
translatedAt: "2026-11-25"
sourceFigureCount: 7
tags:
  - 存内计算
  - 3D NAND 闪存
  - 混合键合
  - 模拟计算
  - 电流控制振荡器 ADC
  - 推理加速器
  - 硬件基础设施
pipelineRunId: "20261125-arxiv-2611-27479"
pipelineSource: "translate/20261125-arxiv-2611-27479/works-ready/3d-nand-cim-analog-in-memory-compute-translation.md"
---

# 3D-NAND-CIM：混合键合 3D NAND 闪存模拟存内计算宏单元，权重密度达 4.8M weights/mm²

Pritish Narayanan、Athanasios Vasilopoulos、Geoffrey W. Burr、Manuel Le Gallo、Bill Filipiak、Hernan Castro、Jeremy Binfet、Jeremy Hirst、Henry Utomo、Kunal Parekh、Bharat Bhushan、Rajasekhar Venigalla、Kyle Kirby、Urs Egger、Jose Luquin、Vara Prasad Jonnalagadda、Athanasios Siampakos、Theodore Antonakopoulos、Kohji Hosokawa、Masatoshi Ishii、Yasuteru Kohda、Seiji Munetoh、Abhairaj Singh、Alexander Friz、Julian Büchel、Iason Chalas、Charles Mackin、Akul Malhotra、Akira Goda、Duane Mills、Gregory Atwood、Mark Helm、Jeffrey Burns、Vijay Narayanan、Hsinyu Tsai、Abu Sebastian

单位：IBM Research（美国圣何塞、瑞士苏黎世、美国约克敦海茨、日本东京）；Micron Technology（美国诺维、福尔瑟姆、博伊西、圣何塞、日本东京）；希腊帕特雷大学。Pritish Narayanan 与 Athanasios Vasilopoulos 为共同第一作者。

## 摘要

我们描述了一个模拟存内计算宏单元：它将一片 14nm 逻辑裸片混合键合到一片 3D NAND 闪存晶圆上，实现 4.8M weights/mm²（即每平方毫米 480 万个权重）的权重密度。权重被编程为 16 档电导之一（1-of-16）。在使用电流控制振荡器 ADC 的 MAC 运算中，对于 8 位输入，多个 NAND 层上呈现的权重等效精度介于 3 位与 4 位之间，能效最高可达 4.2 TOPS/W。一个电荷保持电路改善了精度：在 WideResNet 上，CIFAR-10 的精度损失约为 0.4%，CIFAR-100 为 3.23%。

GPU 或 CPU 这类通用处理器的能效问题，随着能力不断增强的人工智能模型规模增长到数百亿参数而日益突出[1]。模拟存内计算（AIMC）[2][3][4][5][6] 通过在非易失存储器（NVM）器件构成的“瓦片”（阵列）上并行执行矩阵-向量乘法，可以提供更好的能效。它消除了权重数据的静态搬运，并且很好地契合了近期为大型语言模型内部大型全连接层构建专用推理加速器的趋势[7][8]，从而把宝贵的 DRAM 容量留给 KV-cache。在此项工作之前，AIMC 一直未能展示出一条路径：既达到现代 AI 模型所需的超大权重容量，又保持其高能效、高吞吐与低时延优势。为填补这一空白，我们提出 3D-NAND-CIM——一种基于 3D NAND 闪存的 AIMC 宏单元，其做法是把包含输入驱动、模数转换器（ADC）等存内计算（IMC）电路的 14nm 逻辑裸片，混合键合到一片 NAND 闪存晶圆上。

![图 1](imgs/3d-nand-cim-analog-in-memory-compute/fig1.png)

图 1：3D-NAND-CIM 概念验证载体：一片 14nm FinFET 逻辑裸片混合键合在一片 NAND 存储晶圆上。插图（红框）为连接逻辑裸片与存储晶圆的一处混合键合截面。黄色箭头标示裸片-晶圆界面。

所制备的复合载体，是在一片常规 14nm 代工晶圆与一片定制 NAND 闪存晶圆上分别增加若干层后形成的。存储晶圆上的重布线层支撑起一个共享焊盘框（pad-cage），可同时服务逻辑裸片与存储晶圆（图 1）。两片晶圆的上表面都布满边长数微米的方形铜焊盘，排成连续方格，四角设有互补的对准图形。晶圆对晶圆（WoW）混合键合虽已高度成熟、良率良好，但在原型阶段，芯片对晶圆（CoW）混合键合足以完成原理验证，可避免逻辑晶圆与存储晶圆之间光罩间距必须精确匹配的要求。晶圆减薄与切割经过仔细优化，以提升整体良率并保证原型可测。键合完成后，复合载体依次筛查 NAND 阵列健康度、通孔链健康度（贯穿约 330 对混合键合）与焊盘连通性。合格的载体再被切割并进行引线键合。

![图 2](imgs/3d-nand-cim-analog-in-memory-compute/fig2.png)

图 2：3D-NAND-CIM 的工作方式：先由存储晶圆完成 NAND 编程；矩阵-向量乘法（MVM）运算由逻辑裸片控制，输入驱动电路控制存储行线，ADC 沿列线测量电流。

测试包含两步：NAND 器件编程与矩阵-向量乘法（MVM）运算（图 2）。前者先执行块擦除，再进行仔细的逐器件编程。适合福勒-诺德海姆隧穿的编程电压被施加到某一字线层，未选中的字线则被抑制、不发生编程。与依靠阈值电压判读的数字态不同，这里的 NAND 器件被编程到不同的模拟电导态，目标为 4 位（16 个电平）。编程完成后，存储晶圆切换到 MVM 模式：逻辑裸片通过 1024 个混合键合把输入信号送入，驱动 NAND 阵列的行线，从而为选定瓦片中的选定层施加偏置。运算产生的列线电流经另一组混合键合，由逻辑裸片上的 512 个 ADC 感测。编程期间，相关混合键合信号会被断开，以保护逻辑裸片免受 NAND 编程所需高压的影响。每个 NAND 阵列都有各自独有的 512 个列线混合键合，因此每条列线都被路由到逻辑裸片上 2048 个 ADC 之一。在这一初始原型载体中，四个 NAND 阵列共用同一组 1024 个行线混合键合。

![图 3](imgs/3d-nand-cim-analog-in-memory-compute/fig3.png)

图 3：（上）ADC 原理图。（中、下）输入权重可通过脉冲持续时间、计数器比例因子或脉冲幅度来施加。在位切片之间保持电容电荷（开关 S_C、S′_C）或进行舍入，可以降低误差。

每一个 MVM“权重”都由一对物理行线与一对物理列线共同编码。输入值为“正”时驱动第一条物理行线，为“负”时驱动第二条。输入值由逻辑裸片上的输入驱动电路编码：在 MVM 运算期间施加恰当的电压与持续时间，实现有符号 8 位输入。逻辑裸片上的局部控制器（LC）由片上锁相环提供约 700MHz 时钟，可将 8 位输入值载入大容量 SRAM，并在 MVM 运算期间对输入驱动电路施加数字控制。为实现有符号权重，四个 NAND 器件中只有两个被编程到目标电导，另外两个被编程到尽可能低的电导态。于是，逻辑 MVM 值由两条物理列线上测得的积分电流之差给出，从而实现完整的有符号输入乘以有符号权重。不过，使用 ReLU 激活（如下文实现的 WideResNet-16-8 CNN）意味着后续输入只会是非负值，于是每条行线可承载一个权重，每个瓦片可用的行数翻倍。

![图 4](imgs/3d-nand-cim-analog-in-memory-compute/fig4.png)

图 4：（上）相关性图：6 个层上实测输出与理想输出的对比，以及 MVM 的 σ。（下）前 48 个层、256 个权重列上实测的 MVM σ。曲线为 8 位数字输入配 3 位与 4 位数字权重的量化误差。

每条物理列线都连接一个专用的、基于电流控制振荡器（CCO）的 ADC（图 3）[2]，在 MVM 运算期间测量该列线的积分电流。片上最多 2048 个 ADC 参与测量 MAC 电流：模拟前端把电流送入两个小电容之一，数字后端则统计这些电容被充满并清空的次数。ADC 内置校准能力：校准用于把列线电压稳定在 500mV 标称读电压的 VDAC，校准电流镜增益，以及补偿振荡频率升高时固有电荷损失所需的二次校正[2]。

![图 5](imgs/3d-nand-cim-analog-in-memory-compute/fig5.png)

图 5：（上）通过缩短总 MVM 时间测得的 MVM σ 随 TOPS/mm² 与 TOPS/W 的变化，使用两组计数器比例因子（方块/圆圈）。电荷保持可降低误差。（下）WideResNet-16-8 CNN 在 CIFAR-10/100 上实测的精度。

为实现多位输入，MVM 积分被拆成多个“位切片”：可以把持续时间减半，把计数器位的数字权重减半，或从最高有效位到最低有效位依次调整电压幅度。数字权重通过改变电容每被充满一次时递增的是哪一位计数器来实现。然而，位切片结束时活跃电容上残留的电荷代表着无法避免的部分计数丢失，构成固有量化误差。ADC 有两种特殊模式：第一种允许保留这部分残留电荷，例如当下一段位切片将用持续时间把重要性减半时（即仍影响同一位计数器）。即使数字权重减半，电荷也仍可保留。若不保留电荷，ADC 可以选择让下一段位切片从电容处于 0V（“丢弃全部电荷”）或处于 V<sub>DD</sub>/2（“向上取整”）开始。因此，持续时间、计数器位权重、电荷保持与舍入的先后顺序必须仔细选择，以在总积分时长、信号强度与未计数电荷导致的量化误差之间取得平衡。这一 MVM 过程的数字信号由高度灵活的 LC 控制。积分完成后，数字化结果送入 SRAM，供 FPGA 读出以进行多次积分。

![图 6](imgs/3d-nand-cim-analog-in-memory-compute/fig6.png)

图 6：近期基于 NVM 的 AIMC 或基于 SRAM 的 IMC 演示的对比表，性能均在 8 位激活下测得（*未计入任何基于 SRAM 的宏单元所必需但周期性的权重重载）。1K = 1024，1M = 1024 × 1024。

图 4（上）展示了四个瓦片之一在 6 个不同层上的 MVM 结果，每幅图把 256 个实测输出画成期望输出的函数。这里输入向量与权重矩阵取自“四象限”合成数据集，即权重和输入激活都含正值与负值。权重的稀疏度为 50%，激活的稀疏度为 90%。合成数据集便于探索性能基线，为真实网络的协同优化提供依据。MVM 噪声用实测输出与期望输出之间误差的标准差（σ）表征，再除以用于把输出缩放到 [−1.0, 1.0] 的最大期望输出幅度。如图 4（下）所示，前 48 个层上的 MVM 噪声基本恒定，低于 8 位数字输入乘以 3 位数字权重（“x8w3”）所对应的噪声，但尚未低到“x8w4”所能达到的程度。需要注意，MVM 的 σ 取决于输入与权重分布，并包含 IR 压降、权重编程误差、量化效应等各类非理想因素。

图 5（上）给出了在总 MVM 时间（含位切片之间的建立时间）不断缩短时，实测 MVM 的 σ 随能效（TOPS/W）与面积效率（TOPS/mm²）变化的曲线。在每个位切片之后都保持电荷，甚至只在计数器比例因子相同的位切片之间保持电荷，都有明显收益；而在位切片之间盲目向上取整几乎无影响。可以看到 σ 与能效/面积效率之间存在平滑的折中关系。当 MVM 时间短至 360ns 时，在等效于 x8w3（3 位）权重精度的 MVM 误差下，能效达到 4.2 TOPS/W，面积效率达到 0.58 TOPS/mm²。功耗通过在无限循环中执行若干不同 MVM 运算测得；面积按 ADC、输入驱动、SRAM 与 LC 电路所需面积估算，宏单元等效面积为 5mm²。该面积远小于这里使用的测试载体（因电路与焊盘框复用而被放大），但远大于 NAND 闪存器件的实际面积。在未来的实现中，SRAM 将被更精简的双缓冲器取代，并通过二维网格[4]一类通信基础设施互连。ADC 与输入驱动电路中不必要的功能（双向性、额外校准电路、未使用的运行模式）将被移除；高度灵活但带有大容量 SRAM 程序缓冲的 LC 将被有限状态机取代，从而显著提升面积效率。

为证明所达到的 MVM 误差足以支撑 DNN 推理的高精度，我们在芯片上编程了一个 WideResNet-16-8 卷积神经网络（CNN，图 5）的权重。该网络含三个残差组（17 层），通道宽度逐组递增，采用促进等距性的残差块与 ReLU 激活。在 CIFAR-10（-100）上训练的网络共有 11M 个权重，全部部署在芯片上。推理时，部署在 NAND 层上的权重层，其全部 MVM 运算在片上执行，其余运算在软件中完成，最终测试精度为 95.96%（CIFAR-100 为 76.57%），而软件基线为 96.39%（79.8%）。

![图 7](imgs/3d-nand-cim-analog-in-memory-compute/fig7.png)

图 7：混合键合载体的照片：逻辑裸片（蓝）恰好位于存储晶圆的焊盘框（粉）内。测试平台承载引线键合的待测载体并连接 FPGA（未示出）；剖面照片显示待测载体的一角。

图 6 的对比表显示，本工作在 TOPS/W 与 TOPS/mm² 上与既往基于 NVM 的 AIMC 研究相当，但在 weights/mm² 上以数量级的幅度取得突破（本文 4.8M，PCM 为 66K/28K，RRAM 为 3.9K，NOR Flash 为 410K，SRAM 为 137K），且随着逻辑芯片协同设计还有望进一步提升。AIMC 容量上限的这一巨大变化，可支撑从边缘到云端的更大模型。图 7 展示了混合键合载体对的照片：逻辑裸片背面朝上，三面被存储晶圆上的焊盘框包围；同时展示了测试平台，以及一张显示逻辑裸片一角正好嵌在存储晶圆焊盘框内侧的照片。

致谢：本工作由美国国防高级研究计划局（DARPA）的 OPTIMA 项目资助。文中表达的观点、意见和/或发现属于作者本人，不应被解释为代表 DARPA 或美国政府的官方观点或政策。我们感谢 IBM Research AI 硬件中心与 Micron 管理层对本项目的支持，感谢 IBM 奥尔巴尼纳米技术中心进行器件与模块制造，感谢 IBM 的 R. Lockwood、P. Solomon、C. Osborn、P. A. Francese 与 I. Boybat 提供技术支持，感谢 IBM 的 V. Mukherjee、S. Yamamichi、M. Khare、H. Bu 与 P. Nagpurkar 提供管理支持。

## 参考文献

1. Ma, X. & Patterson, D. Challenges and research directions for large language model inference hardware. *Computer* 59, 55–64 (2026). https://doi.org/10.1109/MC.2026.3652916
2. Khaddam-Aljameh, R. *et al.* HERMES-Core—A 1.59-TOPS/mm PCM on 14-nm CMOS in-memory compute core using 300-ps/LSB linearized CCO-based ADCs. *IEEE Journal of Solid-State Circuits* 57, 1027–1038 (2022). https://doi.org/10.1109/JSSC.2022.3140414
3. Ambrogio, S. *et al.* An analog-AI chip for energy-efficient speech recognition and transcription. *Nature* 620, 768–775 (2023). https://doi.org/10.1038/s41586-023-06337-5
4. Jain, S. *et al.* A heterogeneous and programmable compute-in-memory accelerator architecture for analog-AI using dense 2-D mesh. *IEEE Transactions on Very Large Scale Integration (VLSI) Systems* 31, 114–127 (2023). https://doi.org/10.1109/TVLSI.2022.3221390
5. Fick, L., Skrzyniarz, S., Parikh, M., Henry, M. B. & Fick, D. Analog matrix processor for edge AI real-time video analytics. In *IEEE International Solid-State Circuits Conference (ISSCC)*, vol. 65, 260–262 (2022). https://doi.org/10.1109/ISSCC42614.2022.9731773
6. Singh, A. *et al.* The design of analogue in-memory computing tiles. *Nature Electronics* 8, 1156–1169 (2025). https://doi.org/10.1038/s41928-025-01537-5
7. Zhong, Y. *et al.* DistServe: Disaggregating prefill and decoding for goodput-optimized large language model serving. In *18th USENIX Symposium on Operating Systems Design and Implementation (OSDI 24)*, 193–210 (2024). https://www.usenix.org/conference/osdi24/presentation/zhong-yinmin
8. NVIDIA Groq 3 LPX: The inference accelerator for NVIDIA Vera Rubin (2026). https://www.nvidia.com/en-us/data-center/lpx/
9. Le Gallo, M. *et al.* A 64-core mixed-signal in-memory compute chip based on phase-change memory for deep neural network inference. *Nature Electronics* 6, 680–693 (2023). https://doi.org/10.1038/s41928-023-01010-1
10. Correll, J. M. *et al.* An 8-bit 20.7 TOPS/W multilevel cell ReRAM macro with ADC-assisted bit-serial processing. *IEEE Journal of Solid-State Circuits* 60, 2995–3008 (2025). https://ieeexplore.ieee.org/document/10899870
11. Yeh, Y.-K. *et al.* A 16nm, 1Mb, 1-to-8b-configurable 444.21TOPS/W fully digital SRAM compute-in-memory macro for hybrid SNN-CNN edge computing. In *IEEE International Solid-State Circuits Conference (ISSCC)*, vol. 69, 526–528 (2026). https://doi.org/10.1109/ISSCC49663.2026.11409250

---

> **译者注**：原文为 arXiv 预印本（cs.ET），正文无小节标题，译文保持相同的连续段落结构。全文 7 幅图均已本地化：图 3、图 6 在 arXiv HTML 中以 SVG 内嵌，抓取器未直接导出，已用无头 Chrome 渲染为 PNG。图内英文标注保留原样，未做图像本地化。
>
> **如何理解这项工作的定位**：4.2 TOPS/W 相对最先进的数字加速器并不占优——同表所列 SRAM 型存内计算宏单元可达数百 TOPS/W。本文的真正贡献是把模拟存内计算的**权重容量上限**提高约 1–2 个数量级（4.8M vs 66K–410K weights/mm²），从而让"整个模型常驻片上"在原理上成为可能；能效与面积效率只是"没有变差到不可接受"，属于持平而非领先。
>
> **原文未覆盖或仅部分覆盖的局限**：① 仅验证 WideResNet-16-8 这类小型网络与 CIFAR-10/100，未涉及 Transformer 或 LLM 规模负载，大模型分块映射、权重换入换出策略均未讨论；② 未报告 NAND 的耐久性（endurance）、保持特性（retention）与逐器件编程耗时，而这直接决定实际部署时的权重更新与校准成本；③ 原型载体面积因电路与焊盘框复用被放大，5mm² 的宏单元等效面积是估算值，非最终版图；④ 权重精度等效 3–4 位，CIFAR-100 精度损失 3.23 个百分点，对高精度任务仍需量化感知训练或混合精度方案配合。
