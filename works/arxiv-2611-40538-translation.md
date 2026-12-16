---
title: "Let2Gain：基于 2T 增益单元存储器的 2.5D Chiplet 架构高效 LLM 推理"
sourceTitle: "Let2Gain: Efficient LLM Inference on 2.5D Chiplet Architecture using 2T Gain-Cell Memory"
sourceUrl: "https://arxiv.org/abs/2611.40538"
arxivId: "2611.40538"
sourceAuthor: "Arkapravo Ghosh, XinXin Wang, Shuhan Liu, Varun Manjunath, H.-S. Philip Wong, Priyadarshini Panda"
author: "Arkapravo Ghosh、XinXin Wang、Shuhan Liu、Varun Manjunath、H.-S. Philip Wong、Priyadarshini Panda"
affiliations: ["Ming Hsieh Department of Electrical and Computer Engineering, University of Southern California", "Department of Electrical and Computer Engineering, Yale University", "Department of Electrical Engineering, Stanford University"]
sourcePublishedAt: "2026-11-30"
publishedAt: "2026-11-30"
type: "论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "baoyu-url-to-markdown 抓取 abs 页 + arXiv HTML 全文（LaTeXML）确定性重建 → baoyu-translate refined 全文逐译"
translationQuality: "A-"
sourceFigureCount: 18
tags:
  - 2.5D chiplet
  - 2T GainCell
  - LLM 推理加速
  - 缓存层次
  - 短保留存储器
  - 热管理
  - 设计空间探索
pipelineRunId: "20261216-arxiv-2611-40538"
pipelineSource: "translate/20261216-arxiv-2611-40538/works-ready/arxiv-2611-40538-translation.md"
---

# Let2Gain：基于 2T 增益单元存储器的 2.5D Chiplet 架构高效 LLM 推理

> 原文：[Let2Gain: Efficient LLM Inference on 2.5D Chiplet Architecture using 2T Gain-Cell Memory](https://arxiv.org/abs/2611.40538)
> 作者：Arkapravo Ghosh、XinXin Wang、Shuhan Liu、Varun Manjunath、H.-S. Philip Wong、Priyadarshini Panda
> 单位：南加州大学 Ming Hsieh 电气与计算机工程系；耶鲁大学电气工程系；斯坦福大学电气工程系
> 发布：2026 年 11 月 30 日｜arXiv:2611.40538v1（14 页 PDF，cs.AR）

**译者说明**：本文是一篇完整的体系结构学术论文，正文 6 节（I–VI，含致谢）、3 个算法、9 张表、18 张图、31 个编号公式与 41 条参考文献。译文对正文、图注、表注与算法逐句完整对译；参考文献保留英文原文。表号沿用原文罗马数字（表 I–IX）。原文正文有 4 处将「加速器参数」表误引为 Table V（应为 Table IV），译文已按实际表题更正为表 IV（表 V 实际为热栈参数表）。表 VIII 原文以红/蓝着色标注 TTFT 升高/降低，Markdown 表格无法保留颜色，相关说明保留在正文中。算法伪代码中的自然语言短语已译中文，保留 for/to/do 等关键字与数学公式。

> † 作者单位与资助说明：Arkapravo Ghosh、Varun Manjunath 与 Priyadarshini Panda 就职于美国南加州大学 Ming Hsieh 电气与计算机工程系；Shuhan Liu 就职于美国耶鲁大学电气与计算机工程系；XinXin Wang 与 H.-S. Philip Wong 就职于美国斯坦福大学电气工程系。本工作部分得到 CoCoSys（DARPA 与 SRC 资助的 JUMP2.0 中心）、美国国家科学基金会（CAREER Award，Grant #2312366、Grant #2318152）、DARPA Young Faculty Award、DoE MMICC 中心 SEA-CROGS（Award #DE-SC0023198）以及全球工业技术合作中心（GITCC）项目的资助。

##### 摘要

随着 AI 工作负载对计算与存储的需求不断增长，2.5D 加速器为低良率的单片裸片提供了一种可扩展的替代方案。尽管已有工作侧重于减少数据通信，但在 LLM 推理过程中，片上 SRAM 主导了能耗与面积开销。2T 增益单元（GainCell，GC）存储器因具有比 SRAM 更高的密度和更低的漏电而成为一种有前景的替代方案。然而，其有限的保留时间与读带宽阻碍了其作为通用缓存的使用。尚无先前工作探索在 2.5D 加速器上进行 LLM 推理映射的同时，用此类高能效但短保留、速度较慢的存储器替换 SRAM 缓存层次。我们提出 Let2Gain，一个端到端框架，用于评估 2T 增益单元作为 2.5D LLM 加速器中片上缓存的表现。Let2Gain 借助感知 GainCell 的调度器/映射器，以及数据生命周期与热仿真引导的刷新能耗评估，表明如果可接受偶尔的吞吐下降，SRAM 可以被 GainCell 完全替换。在多种 LLM 与服务型工作负载中，我们发现，对于中等大小的缓存，几乎所有数据 tile（分块）都落在保留期限之内，刷新能耗开销 $<1\%$。纯 GainCell 缓存层次可将推理能耗降低最多 $2.15\times$，将效率（tokens/s/(W-mm<sup>2</sup>)）提高最多 $2.83\times$——但代价是推理速度相比基于 SRAM 的设计最多慢 $1.21\times$。设计空间探索（DSE）进一步发现，吞吐优先的设计倾向于采用 GC-SRAM 混合配比，在与 SRAM 等运行时下实现最高 $2.2\times$ 的效率；而能耗最优的设计则收敛到纯 GainCell 栈，推理能耗降低 $\geq 2\times$。

**关键词**：2.5D AI 加速器，2T GainCell，LLM 推理，热效率，硬件效率。

## I 引言

大语言模型（LLM）如今支撑着从对话助手到代码生成和 AI 智能体的多种应用，这促使人们设计针对其推理特性定制的硬件 [^1][^2][^3]。在实际的服务场景 [^4] 中，这些工作负载采用多批推理，这急剧提高了计算与存储需求。因此，先进工艺节点使得具有数百亿晶体管的大型单片加速器成为可能 [^5][^6][^7]，但进一步扩展受到光罩极限以及大裸片尺寸下良率下降的制约 [^8][^9]。因此，将加速器划分为更小的芯粒提供了一种可扩展且良率高效的替代方案 [^9][^10]。

然而，使用有机基板或硅中介层的专用封装 [^10] 以及用于裸片间（D2D）通信的额外 PHY 模块，会增加其制造成本与功耗。因此，先前的工作 [^11][^10][^12][^13][^14][^15][^16] 聚焦于在此类分块加速器上对 AI 工作负载进行高效调度与映射，采用层间调度（ILS）和 DRAM 交织策略，以减少相邻 DNN 层之间经由 D2D 和 PCIe 链路的冗余激活访问。

尽管有这些架构上的改进，以 SRAM 为主导的片上存储层次仍然是能量与面积开销的主要来源。如图 1 所示，$L_{1}$ 缓存的片上存储访问以及 $L_{2}$ 缓存的漏电（或静态）能量主导了能耗，占推理总能耗的 **49-78%**。图 1(b) 显示 SRAM 主导了封装上面积（**57.4%**），使其成为主要的硬件瓶颈。

![Figure 1](imgs/arxiv-2611-40538/fig01_sram_overhead.svg)

**图 1**：(a) 在 TSMC 40nm 工艺、批大小为 32、Llama-3 8B W8A8KV8 下，类 Simba-[^14] 2.5D 加速器<sup>∗</sup> 上不同 LLM 任务的端到端推理每 token 能耗分解。SRAM 能量占比标注在括号内。(b) 2.5D 加速器的面积分解。NoC：片上网络，NoP：封装上网络（D2D 链路）。

*加速器配置定义于表 IV。

此外，如图 2 所示，为图 1 中的 2.5D chiplet 系统增加聚合 L2 缓存大小可改善首 token 时间（TTFT）和端到端推理能量-延迟积（EDP）。然而，SRAM 的较低密度与高漏电功耗使得在实际的功耗、面积与热约束下部署如此大的片上缓存变得不可行。

![Figure 2](imgs/arxiv-2611-40538/fig02_cache_sweep.svg)

**图 2**：在 TSMC 40nm 工艺、批大小为 32 下，L2 缓存大小对 (a) 延迟和 (b) 能量-延迟积（EDP）的影响，涵盖不同任务。

新兴的高密度、短保留（short-retention，SR）存储器（如 2T GainCell（GC）[^17]）为 SRAM 提供了一种有前景的替代方案。其紧凑的 2T 位单元大幅降低了面积和能量，并将漏电降低一个数量级，从而可在相同的功耗/热预算内实现更大的缓存 [^18]。然而，有两个局限阻碍了 GC 在片上缓存中的应用：(i) 有限的保留时间，需要周期性刷新或代价高昂的缓存回写到片外 DRAM；(ii) 相较 SRAM 有限的读/写带宽，限制了缓存受限系统的吞吐。其保留时间还随温度升高呈指数下降 [^19]，这对服务系统可能是一个隐患。

尽管有限的前期工作 [^20][^21][^22] 探索了短保留存储器在特定应用中的使用，但尚无框架能够评估 2T GC 作为 2.5D 加速器中**通用缓存**的能量-延迟-面积（ELA）与热影响，同时对其较慢速度在工作负载映射上的影响进行建模。表 I 定性比较了 Let2Gain 与现有框架。在评估用 GC 替换 SRAM 的保真度方面存在明显差距，忽略了面向吞吐的 LLM 服务中潜在的混合 SRAM-GC 缓存。

**表 I**：与先前工作的比较。

| **工作** | **SR 缓存** | **缓存速度** | **2.5D** | **ILS** | **热感知** | **服务优化混合缓存** |
| --- | --- | --- | --- | --- | --- | --- |
| HISIM [^23] | ✗ | ✗ | ✗ | ✗ | $\boldsymbol{\checkmark}$ | ✗ |
| GEMINI [^10] | ✗ | $\boldsymbol{\checkmark}$ | $\boldsymbol{\checkmark}$ | $\boldsymbol{\checkmark}$ | ✗ | ✗ |
| GainSight [^22] | $\boldsymbol{\checkmark}$ | ✗ | ✗ | ✗ | ✗ | ✗<sup>a</sup> |
| RANA [^20] | $\boldsymbol{\checkmark}$ | ✗ | ✗ | ✗ | ✗ | ✗ |
| Kelle [^21] | $\boldsymbol{\checkmark}$<sup>b</sup> | $\boldsymbol{\checkmark}$ | ✗ | ✗ | ✗ | ✗ |
| **Let2Gain（本文）** | $\boldsymbol{\checkmark}$ | $\boldsymbol{\checkmark}$ | $\boldsymbol{\checkmark}$ | $\boldsymbol{\checkmark}$ | $\boldsymbol{\checkmark}$ | $\boldsymbol{\checkmark}$ |

为此，我们提出 *Let2Gain*，一个用于评估 2T GainCell 作为 2.5D 加速器中 LLM 推理片上缓存的端到端框架。如图 3 所示，Let2Gain 的*映射器与调度器*引擎（第 IV-A 节）以 LLM 工作负载与 2.5D 系统描述为输入，根据性能目标寻找 ILS 和层到核的映射。*数据生命周期分析器*（第 IV-B 节）利用该映射确定跨缓存层次的操作数生命周期，*数据到缓存映射器*（第 IV-C 节）将其与目标 GainCell–SRAM 配比结合，把数据 tile 分配到缓存地址以最小化刷新能耗。*刷新能耗分析器*（第 IV-D 节）计算该能耗，它与调度器和映射器的输出一起驱动*顶层 ELA 单元*（第 IV-E 节）生成功耗与延迟轨迹。另一方面，*布局图生成器*（第 IV-F 节）利用系统规格生成布局图，送入 HotSpot 6.0 [^24] 得到热力图。由于 GainCell 保留时间依赖于温度（$f_{t}(\theta)$），并反过来影响 ELA 与温度，Let2Gain 使用*迭代求解器*（第 IV-G 节）来达到稳态指标。

![Figure 3](imgs/arxiv-2611-40538/fig03_overview.png)

**图 3**：Let2Gain 框架概览。

我们工作的主要贡献可总结如下：

1. 我们提出 *Let2Gain*，首个将 2T GainCell 作为 2.5D 系统中*通用*缓存进行端到端评估的框架，联合建模能量、延迟、面积与温度。
2. 我们证明，$L_{1}$ 和 $L_{2}$ 缓存中的数据生命周期分别远在 Si-Si GC 与 OS-Si GC 的保留期限之内；在类 Simba[^14] 加速器上用 GainCell 缓存完全替换 SRAM 后，刷新能耗开销 $<1\%$。
3. 在 25 对模型–工作负载组合上，基于 2T GainCell 的缓存层次分别将推理能耗和硬件效率提升最多 $2.15\times$ 和 $2.83\times$，并将峰值温度降低最多 $17^{\circ}$C，代价是推理最多慢 $1.21\times$。
4. 我们执行了全面的 DSE，以确定不同优化目标下的最优 GC-SRAM 混合缓存构成，从而在与 SRAM 等运行时下实现最高 $2.2\times$ 的效率。

据我们所知，Let2Gain 是首个全面研究 2T GainCell 的能量–保留–带宽权衡的工作，**表明 SRAM 栈可以被完全替换，而对推理速度几乎或完全没有代价。**

## II 相关工作

### II-A *2.5D 加速器模拟器*

HISIM [^23] 将整个模型映射到芯粒上，这对十亿参数级 LLM 而言不切实际。Simba [^14]、Gemini [^10]、NN-Baton [^9]、M2M [^25]、MoHaM [^15]、[^16] 和 [^26] 联合探索芯粒架构与时空映射，将连续的 DNN 层分布到不同芯粒上，以提高数据复用并减少芯粒间通信。TESA [^27] 和 ThermoDSE [^28] 为基于芯粒的加速器执行温度感知的设计与工作负载映射。*然而，这些工作均未探索完全或部分替换 SRAM 存储栈以实现硬件效率。*

### II-B *用于片上缓存的短保留（SR）存储器*

RANA [^20] 在卷积神经网络（CNN）训练加速器中使用带保留感知调度的嵌入式 DRAM（eDRAM），而 GainSight [^22] 提出了一种混合 GC-SRAM 缓存——两者都针对单片、非分块加速器。Kelle [^21] 将 eDRAM 应用于边缘 LLM 服务中的 KV 缓存，利用基于注意力的驱逐来削减刷新能耗，但它增加了专用的 KV 缓存层次，而非通用缓存。*然而，这些工作均未考虑此类 SR 存储器较低的读带宽如何影响系统吞吐。*

## III 背景与动机

### III-A *基于 2.5D Chiplet 的分块加速器*

![Figure 4](imgs/arxiv-2611-40538/fig04_chiplet.png)

**图 4**：类 Simba[^14] 2.5D 基于 chiplet 的深度神经网络（DNN）加速器的 (a) 剖面图和 (b) 俯视图。*封装上网络*（NoP）用于裸片/芯粒之间的通信。*硅通孔*（TSV）用于连接中介层与基板。

如图 4(a) 所示，*2.5D chiplet 集成*将多个较小的裸片并排放置在硅中介层或有机基板上。芯粒经由中介层上的封装上网络（NoP）通过密集的 $\mu$ 凸点通信，而硅通孔（TSV）和 C4 凸点将中介层连接到基板 [^29]。图 4(b) 展示了 2.5D 多芯粒加速器的俯视图，它由带*裸片间（D2D）接口*（图 1(b) 中的 NoP I/O）的多核*计算芯粒*和*I/O 芯粒*组成，其中计算芯粒的核由网格片上网络（NoC）相连，I/O 芯粒则将其连接到 DRAM 通道。

图 5 展示了图 4 中所示核的架构。每个核包含一个矩阵乘单元（MMU），其中含有通过总线连接的处理引擎（PE）阵列。每个 PE 包含一个乘累加（MAC）阵列，并配备用于输入激活（al1）、权重（wl1）和输出（ol1）的本地 L1 缓存。PE 共享一个全局缓冲（GBUF，L2 缓存），负责向 L1 缓存馈入和取回数据。

![Figure 5](imgs/arxiv-2611-40538/fig05_core.svg)

**图 5**：图 4(b) 所示核的架构。

存在一个专用的单指令多数据（SIMD）单元，用于执行归一化、激活和 softmax 操作。通信单元由 DMA 和路由器组成，负责处理与其他核及 DRAM 之间的数据传输；控制单元则基于静态编译的指令管理计算，并协调与外部核和 DRAM 的数据交换。

### III-B *2T GainCell 存储器*

2T GainCell（2T-GC）是一种无电容、完全逻辑兼容的 eDRAM 单元，它将数据存储在晶体管栅极上，并具有分离的写晶体管和读晶体管 [^30]。写晶体管设置存储节点上的电荷，读操作则感测由此产生的栅压相关电流 [^31]。由于晶体管更少且没有交叉耦合反相器，GC 比 6T SRAM 更小且漏电更低，但其存储电荷会衰减，需要周期性刷新 [^31][^32]。2T-GC 进一步按晶体管材料分类。*2T Si-Si GC* 的两个晶体管均使用硅材料，提供标准逻辑工艺兼容性与快速读取。*2T OS-Si GC* 使用氧化物半导体（如 IGZO）写晶体管，其超低关态漏电极大地延长了保留时间。此外，BEOL 制造使其比 Si-Si GC 和 6T SRAM 都更紧凑。然而，其较低的载流子迁移率使其写带宽低于上述两种替代方案 [^18]。

**表 II**：6T SRAM 与 2T GainCell 存储宏的比较。

| **存储器*** | **动态能量/bit(pJ)** | **漏电功耗 (mW)** | **面积/bit (**$\mu$**m**<sup>**2**</sup>**/bit)** | **保留期 (**$\mu$**s)** | **带宽 (GB/s)** |
| --- | --- | --- | --- | --- | --- |
| **6T SRAM** | 1.56 | 263.64 | 0.80 | N/A | 256 |
| **2T Si-Si GC** | 0.50 | 29.29 | 0.62 | 20 | 128 |
| **2T OS-Si GC** | 1.30 | 26.37 | 0.40 | 200 | 64 |

表 II 比较了在 TSMC 40nm 下使用 OpenGCRAM [^18] 仿真的 6T SRAM 与 2T GC 宏。由于 GC 采用到存储节点的单端读路径，它们缺乏 SRAM 的差分位线感测，这限制了其读带宽。

**动机：** 图 1 显示 $L_{1}$ 和 $L_{2}$ 缓存分别是动态能量与面积的瓶颈。因此，这促使我们用具有更低动态能量的 2T Si-Si GC 替换 $L_{1}$，并用具有更高密度的 2T OS-Si GC 替换 $L_{2}$。这也使保留时间与数据生命周期相匹配：较短（较长）生命周期的 $L_{1}（L_{2}）$ 数据适合 Si-Si（OS-Si）GC 较短（较长）的保留期。

## IV Let2Gain 框架

我们对图 3 所描绘的 Let2Gain 各组件进行详细说明。表 III 总结了本文所用的符号。请注意，本文中 buffer 与 cache 两个术语可互换使用。
### IV-A *映射器与调度器*

**表 III**：本文使用的符号说明。

| **符号** | **含义** |
| --- | --- |
| *工作负载* |  |
| $G=(V,E)$ | 将 DNN 表示为 DAG；$V=\{1,\dots,L\}$ 为层集合，$(i,j)\in E$ $\Rightarrow$ 层 $i$ 的输出馈入层 $j$ |
| $L$ | DNN 中的层数 |
| $\ell$ | 层的索引，$\ell\in V$ |
| $A,F,O$ | 分别为激活、滤波器（权重）和输出操作数 |
| $d_{\ell}\in\{C_{\ell},K_{\ell},H_{\ell},W_{\ell},R_{\ell},S_{\ell}\}$ | 层 $\ell$ 的输入通道数、输出通道数、输出高度、输出宽度、权重高度和权重宽度 |
| $B$ | 批大小 |
| *硬件* |  |
| $a\times o$ | 每个核内 PE 组阵列的维度 |
| $v$ | MAC 阵列的通道并行宽度 |
| $x_{c}\times y_{c}$ | 计算裸片内的 2D 核网格 |
| $AL_{1},WL_{1},OL_{1}$ | 用于不同操作数的每个 PE 组私有缓冲 |
| $L2$ | 一个核上所有 PE 组共享的缓冲 |
| $X$ | 缓存类型 $\in{[AL_{1},WL_{1},OL_{1},L_{2}]}$ |
| $\beta_{X}^{tech}$ | 存储技术 $tech\in[GC,SRAM]$ 下缓冲 $X$ 的带宽 |
| $S_{X}$ | 缓存 $X$ 的容量 |
| $Comm$ | 通信组件，$Comm\in[NoC,NoP,DRAM]$ |
| $X_{c}\times Y_{c}$ | 整个 2.5D 系统的 2D 裸片网格，芯粒数 = $X_{c}Y_{c}$ |
| *映射器（空间映射）* |  |
| $\sigma_{\ell}$ | 层 $\ell$ 到某个核的空间映射 |
| $(d_{A},d_{O})$ | 在 PE 阵列的 $a$ 轴和 $o$ 轴上展开的两个工作负载维度 |
| $\Sigma(\ell)$ | 映射器为层 $\ell$ 搜索的候选映射集合 |
| $E(\sigma_{\ell}),T(\sigma_{\ell})$ | 映射 $\sigma$ 下层 $\ell$ 的能量、延迟 |
| *调度器（层间调度）* |  |
| $\tau$ | 一种调度，即对层的一组切割所构成的树 |
| $E_{tot}(\tau),T_{tot}(\tau)$ | 调度 $\tau$ 的总能量、总延迟 |
| *GainCell 建模* |  |
| $f_{X}\in[0,1]$ | 第 $X$ 级缓存中由 GainCell 实现的比例 |
| $\kappa_{X}$ | 第 $X$ 级中增益单元相对于 SRAM 的每次访问能量比例因子 |
| $t_{ret}$ | 保留期（单位：秒） |
| *数据生命周期分析器* |  |
| $\mu_{0}(\ell)$ | 一次最内层归约遍历的周期数 |
| $T_{L1}(\ell)$ | 执行一个完整 L1 tile 循环的周期数 |
| $\mathrm{rel}(X)$ | 影响缓冲 $X$ 中数据生命周期的工作负载维度 |
| $\Lambda_{X}(\ell)$ | 层 $\ell$ 的一个 tile 在 $X$ 中的生命周期（单位：周期） |
| $n_{X}(\ell)$ | $X$ 在层 $\ell$ 上的 tile 实例数 |
| $\mathcal{P}_{X}$ | 缓存级 $X$ 中的数据 tile 集合 |
| $f_{clk}$ | 核时钟频率 |

##### 工作负载与硬件表示

一个 $L$ 层神经网络是一个 DAG $G=(V,E)$，其中每个顶点 $\ell\in V$ 为一层，边 $(i,j)\in E$ 表示层 $j$ 消费层 $i$ 的输出。层 $\ell$ 由其输入/输出通道 $C_{\ell}$/$K_{\ell}$、输出高度/宽度 $H_{\ell}$/$W_{\ell}$、滤波器高度/宽度 $R_{\ell}$/$S_{\ell}$ 以及批大小 $B$ 描述。硬件模板遵循第 III-A 节的描述（图 4(b)、5）。

##### 映射器

对每一层 $\ell$，映射器决定其计算如何分布到多个核的 PE 网格上，并如何在存储层次中逐级暂存。我们用*空间映射* $\sigma_{\ell}$ 表示这一决策。$\sigma_{\ell}$ 在 PE 网格上空间展开一个维度对 $(d_{A},d_{O})\in\{C_{\ell},K_{\ell},H_{\ell},W_{\ell},B\}^{2}$，且 $d_{A}\neq d_{O}$。其余维度则按时间顺序迭代，其 tile 大小受缓存容量约束。在 $\sigma_{\ell}$ 下层 $\ell$ 的能量和延迟为

$$
\begin{split}E(\sigma_{\ell})={}&E_{comp}(\sigma_{\ell})+\sum_{X}E_{X}(\sigma_{\ell})+\sum_{Comm}E_{Comm}(\sigma_{\ell})\end{split}
\tag{1}
$$

$$
\begin{split}T(\sigma_{\ell})={}&\max\Big(T_{comp}(\sigma_{\ell}),\ \max_{X}T_{X}(\sigma_{\ell}),\ \max_{Comm}T_{Comm}(\sigma_{\ell})\Big)\end{split}
\tag{2}
$$

其中 $E_{comp}$、$T_{comp}$ 表示计算能量与计算时间；$E_{X}$、$T_{X}$ 表示缓冲 $X$ 的访问能量与流式传输时间；而对 $Comm\in\{\text{NoC},\text{NoP},\text{DRAM}\}$，$E_{Comm}$、$T_{Comm}$ 分别表示通过 NoC、NoP 和 DRAM 的数据搬移能量与时间。我们将 $\Sigma(\ell)$ 定义为层 $\ell$ 的所有合法空间映射的集合，其定义为

$$
\begin{split}\Sigma(\ell)={}&\big\{\,(d_{A},d_{O},\{t_{X}\})\;:\;d_{A},d_{O}\in\{C,K,H,W,B\},\ \\
&d_{A}\neq d_{O},t_{X}\in\mathbb{Z}^{+},\ t_{X}\leq S_{X}\\
&\forall X\in\{AL_{1},WL_{1},OL_{1},L2\}\,\big\},\end{split}
\tag{3}
$$

其中，$t_{X}$ 是分配给缓冲 $X$ 的 tile 大小，且必须在其容量（$S_{X}$）之内。映射器为层 $\ell$ 选择使目标函数最小化的最优映射（图 3）。

$$
\sigma_{\ell}^{*}=\arg\min_{\sigma_{\ell}\in\Sigma(\ell)}\mathrm{Cost}\big(E(\sigma_{\ell}),T(\sigma_{\ell})\big),
\tag{4}
$$

其中，$Cost$ 是用户目标函数，可以是能量-延迟积（EDP）或自定义指标。

##### 调度器

调度器决定这 $L$ 层如何在加速器的各核之间（空间上）以及时间上组织，产生*层间调度*（ILS），以一棵树 $\tau$ 表示。$\tau$ 的每个叶子是单独一层，由*映射器*按前述方式映射到一组核簇。每个内部节点 $n$ 是一个*切割*，其子节点为 $c_{1},\dots,c_{m}$，属于以下两种类型之一。

- **S（空间）切割**：$n$ 的核簇被划分为 $m$ 个互不相交的子集，每个子节点对应一个子集，各子节点在其各自子集上*并发*执行。
- **T（时间）切割**：$n$ 的整个核簇依次交给每个子节点使用，各子节点*顺序*执行。

这两类切割对成本的聚合方式不同：

$$
E_{n}=\textstyle\sum_{i=1}^{m}E_{c_{i}},\qquad T_{n}=\max_{i=1,\dots,m}T_{c_{i}},
\tag{5}
$$

$$
E_{n}=\textstyle\sum_{i=1}^{m}E_{c_{i}},\qquad T_{n}=\textstyle\sum_{i=1}^{m}T_{c_{i}}.
\tag{6}
$$

来自映射器的叶子成本 $\big(E(\sigma_{\ell})),T(\sigma_{\ell})\big)$（式 1、2）通过以下递推沿 $\tau$ 向上传播

$$
(E_{n},T_{n})=\begin{cases}\big(E(\sigma_{\ell}),\,T(\sigma_{\ell})\big)&\text{leaf }(\text{layer }\ell)\\[4.0pt]
\Big(\sum_{i=1}^{m}E_{c_{i}},\ \max\limits_{i}T_{c_{i}}\Big)&\text{S-cut}\\[6.0pt]
\Big(\sum_{i=1}^{m}E_{c_{i}},\ \sum_{i=1}^{m}T_{c_{i}}\Big)&\text{T-cut}\end{cases}
\tag{7}
$$

由此递归得到调度在 $\tau$ 根部处的总成本 $\big(E_{tot}(\tau),T_{tot}(\tau)\big)$。

$$
\mathcal{T}=\Big\{\,\tau\;:\;\ c(n)\in\{leaf,S,T\}\ \forall n,\ \ b(n)\in\mathbb{Z}^{+}\ \forall n\,\Big\}
\tag{8}
$$

是可采纳调度的集合，其中对树 $\tau\in\mathcal{T}$，$c(n)$ 是内部节点 $n$ 的切割类型，$b(n)$ 是分配给节点 $n$ 的批大小，且该批大小在一段 T 切割上保持恒定。随后调度器求解

$$
\tau^{*}=\arg\min_{\tau\in\mathcal{T}}\mathrm{Cost}\big(E_{tot}(\tau),T_{tot}(\tau)\big),
\tag{9}
$$

即同时对树拓扑、切割类型分配 $c(\cdot)$ 以及每个内部节点处的批大小分配 $b(\cdot)$ 进行联合优化。对于给定的 $\tau$，为了用*映射器*优化层内映射，我们穷举搜索所有循环展开策略并选择使 *Cost* 最小的策略。$\tau^{*}$ 的搜索分两个阶段进行：先通过一次动态规划过程构造初始调度，再用模拟退火对其进行细化，详见下文。

##### GainCell 建模

任一缓冲级 $X\in\{L1,L2\}$ 都可以由 GainCell（占容量比例 $f_{X}$，带宽 $\beta_{X}^{GC}$）与 SRAM（剩余比例，带宽 $\beta_{X}^{SRAM}$）混合构成，实现为两个独立编址、并行工作的存储体。这会修改*映射器*的能量（式 1）与延迟（式 2）模型。对层 $\ell$，延迟取决于两个并发存储体中较慢者，

$$
T_{X}^{{}^{\prime}}(\sigma_{\ell})=\max\!\left(\frac{f_{X}}{\beta_{X}^{GC}},\ \frac{1-f_{X}}{\beta_{X}^{SRAM}}\right)\times(\text{data moved through }X),
\tag{10}
$$

而能量是两个存储体每次访问开销按访问量加权的混合，并带有针对该级的 GC 能量比例因子 $\kappa_{X}$。

$$
E_{X}^{{}^{\prime}}(\sigma_{\ell})=E_{X}(\sigma_{\ell})\left(\frac{f_{X}}{\kappa_{X}}+(1-f_{X})\right).
\tag{11}
$$

$f_{X}=0$ 即退化为纯 SRAM 的能量与延迟（式 1、2）。式 10、11 均会替换映射器搜索中的 $T_{X}(\sigma_{\ell}),E_{X}(\sigma_{\ell})$，从而也会影响调度器的搜索（式 9）。注意，式 10 仅在由于 $\max$ 操作使缓存访问成为瓶颈时才会影响延迟（式 2）。

##### 搜索算法

式 (9) 中 $\tau^{*}$ 的搜索分两个阶段进行。首先，一次动态规划过程将网络视为线性链，并将其划分为若干连续段 $[j,i]$，每段作为一个整体执行；记 $C(j,i)$ 为段 $[j,i]$ 的最佳成本（在其批大小上取最小），

$$
\mathrm{dp}[i]=\min_{0\leq j\leq i}\big(\mathrm{dp}[j-1]+C(j,i)\big),\qquad\mathrm{dp}[-1]\equiv 0,
\tag{12}
$$

给出最佳分段，再通过回溯得到初始调度 $\tau_{0}$。其次，模拟退火对 $\tau_{0}$ 进行细化：反复采用文献 [^10] 中使用的一系列局部重构移动来提出候选 $\tau^{\prime}$，并以如下概率接受

$$
\Pr[\text{accept }\tau^{\prime}]=\begin{cases}1&\mathrm{Cost}(\tau^{\prime})\leq\mathrm{Cost}(\tau)\\
\exp(-\Delta/Temp)&\text{otherwise},\end{cases}
\tag{13}
$$

其中 $\Delta$ 是 $\tau^{\prime}$ 相对 $\tau$ 的成本增幅。温度 $Temp$ 在初始迭代时较高以逃离局部极小值，并随搜索逐步降低。最终返回找到的最佳调度作为 $\tau^{*}$。

### IV-B *数据生命周期分析器*

Let2Gain 为每个核采用 Polar 数据流 [^11]（图 4(b)），循环顺序如算法 1 所示。维度 $d$ 在私有 $L_{1}$ 缓冲（$AL_{1}$、$WL_{1}$、$OL_{1}$）处有 $N_{d}^{(1)}$ 个 tile，在共享 $L_{2}$ 缓冲处有 $N_{d}^{(2)}$ 个 tile，以 $N_{d}^{(1)}\times N_{d}^{(2)}$ 个 tile 覆盖其完整范围。注意，每一层的这些 tile 数量范围已由映射器和调度器（第 IV-A 节）使用式 4 和 9 得到。外层循环（$k_{2}$、$h_{2}$、$w_{2}$）遍历 $L_{2}$ 中的 tile，每个 tile 从 DRAM 或 NoC 暂存而来。嵌套在其内的是遍历全部 $B$ 个元素的批循环，随后是内层循环（$k_{1}$、$h_{1}$、$w_{1}$），从当前的 $L_{2}$ tile 中暂存 $AL_{1}$、$WL_{1}$ 和 $OL_{1}$ 的 tile。最内层步骤是 PE 阵列沿 $C$、$R$、$S$ 维度执行的 MAC 归约。

**算法 1**：执行一层的循环顺序

```text
1: **for** $k_{2}=1$ **to** $N_{K_{\ell}}^{(2)}$ **do**
2: **for** $h_{2}=1$ **to** $N_{H_{\ell}}^{(2)}$ **do**
3: **for** $w_{2}=1$ **to** $N_{W_{\ell}}^{(2)}$ **do**
4: 暂存 $L2$ tile
5: **for** $b=1$ **to** $B$ **do**
6: **for** $k_{1}=1$ **to** $N_{K_{\ell}}^{(1)}$ **do**
7: **for** $h_{1}=1$ **to** $N_{H_{\ell}}^{(1)}$ **do**
8: **for** $w_{1}=1$ **to** $N_{W_{\ell}}^{(1)}$ **do**
9: 暂存 $AL_{1},WL_{1},OL_{1}$ tiles
10: $O_{k,h,w}\mathrel{+}=\displaystyle\sum_{c=1}^{C_{\ell}}\sum_{r=1}^{R_{\ell}}\sum_{s=1}^{S_{\ell}}A_{c,\,h+r,\,w+s}\cdot F_{k,c,r,s}$
```

**$L_{1}$ 的生命周期推导：**最内层步骤将 $C_{\ell}$ 归约为 $N_{C}^{(0)}(\ell)=\Big\lceil\frac{C_{\ell}}{v}\Big\rceil$ 组顺序执行的、每组 $v$ 个通道：

$$
\mu_{0}(\ell)=N_{C}^{(0)}(\ell)\,R_{\ell}\,S_{\ell}\quad(cycles)
\tag{14}
$$

每个缓冲 $X$ 都有一组相关维度 $\mathrm{rel}(X)\subseteq\{K_{\ell},H_{\ell},W_{\ell},B\}$：$\mathrm{rel}(AL_{1})=\{H_{\ell},W_{\ell},B\}$、$\mathrm{rel}(WL_{1})=\{K_{\ell}\}$、$\mathrm{rel}(OL_{1})=\{K_{\ell},H_{\ell},W_{\ell},B\}$。$X$ 中的一个 tile 会被复用，直到 $\mathrm{rel}(X)$ 中的某一维度推进，此时该 tile 被替换。因此，$L_{1}$ tile 的生命周期（以周期计）等于*不在* $\mathrm{rel}(X)$ 中的那些维度的 $L_{1}$ 级 tile 数量之积乘以 $\mu_{0}(\ell)$（式 14）：

$$
\Lambda_{AL_{1}}(\ell)=N_{K}^{(1)}\cdot\mu_{0}(\ell),
\tag{15}
$$

$$
\Lambda_{WL_{1}}(\ell)=N_{H}^{(1)}N_{W}^{(1)}\cdot\mu_{0}(\ell),
\tag{16}
$$

$$
\Lambda_{OL_{1}}(\ell)=\mu_{0}(\ell).
\tag{17}
$$

**$L_{2}$ 的生命周期推导：**层 $\ell$ 驻留在每个缓存 $X$ 中的 tile 总数为*在* $\mathrm{rel}(X)$ 中的那些维度的 L1 级与 L2 级 tile 数量之积：

$$
n_{AL_{1}}(\ell)=N_{H,\ell}\,N_{W,\ell}\,B,
\tag{18}
$$

$$
n_{WL_{1}}(\ell)=N_{K,\ell},
$$

$$
n_{OL_{1}}(\ell)=N_{K,\ell}\,N_{H,\ell}\,N_{W,\ell}\,B,
$$

其中沿维度 $d$ 有 $N_{d,\ell}=N_{d,\ell}^{(1)}N_{d,\ell}^{(2)}$ 个 tile。执行 L1 循环（算法 1 第 6-10 行）所需的时间（以周期计）为

$$
T_{L1}(\ell)=\mu_{0}(\ell)\,N_{K_{\ell}}^{(1)}N_{H_{\ell}}^{(1)}N_{W_{\ell}}^{(1)}.
\tag{19}
$$

因此，驻留在 $L_{2}$ 缓冲中的 tile 在固定的 $k_{2}$ 下、循环索引 $h_{2},w_{2},b$ 扫过其完整范围期间一直保持驻留。由此，$L_{2}$ 缓存处激活（$A$）与滤波器（$F$）的数据生命周期和 tile 数量为

$$
\Lambda_{A,L_{2}}(\ell)=\Lambda_{F,L_{2}}(\ell)=N_{H_{\ell}}^{(2)}N_{W_{\ell}}^{(2)}B\cdot T_{L1}(\ell),
\tag{20}
$$

$$
n_{A,L_{2}}(\ell)=n_{F,L_{2}}(\ell)=N_{K_{\ell}}^{(2)}.
\tag{21}
$$

输出 tile 对 $k_{2},h_{2},w_{2},b$ 的每种组合产生一次，其生命周期和 tile 数量为

$$
\Lambda_{O,L_{2}}(\ell)=T_{L1}(\ell^{\prime}),
\tag{22}
$$

$$
n_{O,L_{2}}(\ell)=N_{K_{\ell}}^{(2)}N_{H_{\ell}}^{(2)}N_{W_{\ell}}^{(2)}B,
\tag{23}
$$

其中 $\ell^{\prime}$ 是直接消费层 $\ell$ 输出的层。
### IV-C *数据到缓存映射器*

每一级缓存 $X\in\{L_{1},L_{2}\}$ 被划分为并行的 GC 缓存与 SRAM 缓存，分别容纳其容量的 $f_{X}$ 与 $1-f_{X}$ 比例。所有 $L_{1}$ 缓存共享相同的 $f_{L_{1}}$。*数据到缓存映射器*（算法 2）利用数据生命周期分析器（第 IV-B 节）得到的生命周期，将每个 tile 实例分配到物理缓存。令 $\mathcal{P}_{X}$ 为层级 $X$ 上的 tile 集合，其中 tile $r$ 有 $n_{r}$ 个实例，生命周期为 $\lambda_{r}=\Lambda_{r}/f_{clk}$ 秒。令 $N_{X}=\sum_{r\in\mathcal{P}_{X}}n_{r}$。随后，映射器按生命周期升序对 $\mathcal{P}_{X}$ 排序，将 GC 缓存填充至其预算 $f_{X}N_{X}$ 个 tile，其余放入 SRAM。如此，通过将生命周期最短的数据分配给 GC 来最小化刷新能耗（下文将讨论）。

**算法 2**：数据到缓存映射器

```text
1: $X\in\{AL_{1},WL_{1},OL_{1},L2\}$
2: 按 $\lambda_{r}$ 升序排序 $\mathcal{P}_{X}$，得到 $r_{1},\dots,r_{|\mathcal{P}_{X}|}$
3: $\mathit{budget}\leftarrow f_{X}N_{X}$
4: **for** $i=1$ **to** $|\mathcal{P}_{X}|$ **do**
5: $a_{i}\leftarrow\min(n_{r_{i}},\,\max(0,\mathit{budget}))$
6: 将 $r_{i}$ 的 $a_{i}$ 个 tile 放入 GainCell 缓存
7: 将 $r_{i}$ 的 $n_{r_{i}}-a_{i}$ 个 tile 放入 SRAM 缓存
8: $\mathit{budget}\leftarrow\mathit{budget}-a_{i}$
```

### IV-D *刷新能耗分析器*

对于每一级 $X\in\{L1,L2\}$，置于增益单元存储体中的 tile $r\in\mathcal{P}_{X}$ 最多保留其数据 $t_{ret,X}$ 时间，之后必须重写。如果其生命周期 $\lambda_{r}$ 超过 $t_{ret,X}$，则在它驻留期间需要周期性刷新。除初始写入之外所需的刷新次数为

$$
\rho_{r}=\begin{cases}0,&\lambda_{r}\leq t_{ret,X}\\[2.0pt]
\big\lceil\lambda_{r}/t_{ret,X}\big\rceil-1,&\lambda_{r}>t_{ret,X}.\end{cases}
\tag{24}
$$

每次 tile 刷新都需要完整读取并重写该 tile。按每字节计算的能耗代价是层级 $X$ 上 GainCell 每字节读取能耗与写入能耗之和，$e_{X}^{GC}=e_{X,GC}^{read}+e_{X,GC}^{write}$。令 $\mathcal{G}_{X}={r\in\mathcal{P}_{X}}$ 表示层级 $X$ 上至少有一个实例置于 GainCell 缓存的 tile 集合。对每个置于 GainCell 缓存中的此类 tile 的刷新代价求和，即得层级 $X$ 的总刷新能耗：

$$
E_{X}^{refresh}=e_{X}^{GC}\sum_{r\in\mathcal{G}_{X}}a_{r}\rho_{r}b_{r},
\tag{25}
$$

其中 ${b_{r}}$ 表示 tile $r$ 中的字节数。只要每个驻留于增益单元的 tile 都满足 $\lambda_{r}\leq t_{ret,X}$，就有 $E_{X}^{refresh}=0$；只有当 $\lambda_{r}>t_{ret,X}$ 的 tile 被接纳进入 GainCell 缓存时，该项才会增加。

### IV-E *顶层 ELA 单元*

端到端能耗（$E_{sys}$）与延迟（$L_{sys}$）的公式推导如下。

$$
\begin{split}E_{sys}(\tau)=E_{tot}(\tau)+\sum_{X}E_{X}^{refresh}\end{split}
\tag{26}
$$

$$
L_{sys}(\tau)=T_{tot}(\tau),
\tag{27}
$$

其中，$E_{tot}(\tau),T_{tot}(\tau)$ 使用式 7（第 IV-A 节）推导，并纳入了混合 GainCell-SRAM 缓存的能耗（式 11）与延迟（式 10）公式。

在面积推导方面，我们累加缓存、MMU、NoC 路由器、DMA、控制单元与 SIMD 单元的各分量面积，得到核心面积 $A_{core}$。为构建计算裸片面积 $A_{Die}$，我们将全部核心的面积与 D2D 路由器及链路面积相加。I/O 裸片总面积为 $A_{IO}$，包含 PHY 模块与 D2D 接口，如图 4(b) 所示。我们假设整个 I/O 裸片面积（$A_{IO}$）均匀分布在 $N_{IO}$ 个裸片上，其中 $N_{IO}$ 设为沿 y 方向计算裸片数量的两倍，如图 4(b) 所示。系统级面积（$A_{sys}$）则基于布局图推导，下文将予以说明。

### IV-F *布局图生成器*

![Figure 6](imgs/arxiv-2611-40538/fig06_floorplan.png)

**图 6**：(a) 布局图与 (b) 2.5D 系统的热栈（散热堆叠）。

图 6(a) 给出了该模块生成的布局图。假设沿 x 与 y 方向分别有 $X_{c},Y_{c}$ 个芯粒。遵循 [^27]，我们假设芯粒间距均匀，为 $ICS$。计算裸片高度 $h_{Die}$ 与宽度 $w_{Comp}$，以及 I/O 裸片宽度 $w_{IO}$ 为

$$
h_{Die}=\sqrt{\frac{y_{c}}{x_{c}}A_{Die}},\quad w_{Comp}=\sqrt{\frac{x_{c}}{y_{c}}A_{Die}},\quad w_{IO}=\frac{A_{IO}}{2\,h_{Die}\,Y_{c}}
\tag{28}
$$

由图 6，系统面积 $A_{sys}$ 可表示为

$$
A_{sys}=(X_{c}Y_{c})A_{Die}+A_{IO}+(X_{c}-1)(Y_{c}-1)ICS
\tag{29}
$$

在裸片层之上，热量通过单一被动散热堆叠传递至环境，该堆叠由热界面材料（TIM）层、均热板与热沉组成（图 6(b)）。它们各自以厚度、热导率（或热阻率）以及体积比热来表征，汇总于表 V。

**与 HotSpot 集成：** 对于布局图中的每个模块，功率是覆盖整个执行时间（$L_{tot}(\tau)$）的分段功率迹线，而非单一平均值，以准确捕捉热建模。在活动周期内，模块消耗动态功率 $P_{block}^{dyn}=E_{block}^{dyn}/t_{active}$，其中 $E_{block}^{dyn}$ 是其在活动时间 $t_{active}$ 内累积的动态能量。在空闲周期内，它仅消耗漏电功耗 $P_{block}^{leak}$。该规则对系统中的每个组件均一致适用。此功率迹线与上述布局图一起输入 HotSpot（图 3），以预测整个系统的热力图。

### IV-G *迭代求解器*

在 eDRAM 与增益单元阵列中，亚阈值漏电主导了保留时间随温度的退化 [^19]。我们采用阿伦尼乌斯关系对其建模：

$$
f_{t}(\theta)=t_{ret}(\theta_{amb})\cdot\exp\!\left(\frac{E_{a}}{K_{B}}\left(\frac{1}{\theta}-\frac{1}{\theta_{amb}}\right)\right),
\tag{30}
$$

给出裸片温度 $\theta$ 下的保留时间 $t_{ret}(\theta)=f_{t}(\theta)$，它依据环境温度 $\theta_{amb}$ 处的标称保留时间进行校准，其中激活能为 $E_{a}$，玻尔兹曼常数为 $K_{B}$。$ELA$ 报告通过 $E_{X}^{refresh}$（第 IV-D、IV-E 节）依赖于 $t_{ret}$，而布局图的峰值温度 $\theta$（第 IV-F 节）则通过其产生的功率迹线依赖于 $ELA$。因此这两个量相互耦合，必须联合求解。

**算法 3**：迭代 ELA–温度求解器

```text
1: $k\leftarrow 0$, $t_{ret}^{(0)}\leftarrow t_{ret}(\theta_{amb})$, $\theta^{(-1)}\leftarrow\infty$
2: **repeat**
3: 使用 $t_{ret}^{(k)}$ 计算 $ELA^{(k)}$
4: $\theta^{(k)}\leftarrow$ 通过 HotSpot（布局图生成器，$ELA^{(k)}$）计算
5: $t_{ret}^{(k+1)}\leftarrow f_{t}\big(\theta^{(k)}\big)$
6: $k\leftarrow k+1$
7: **until** $\big|\theta^{(k-1)}-\theta^{(k-2)}\big|<\epsilon$
8: **return** 返回 $ELA^{(k-1)}$
```

算法 3 说明了*迭代求解器*算法。它交替执行两步：根据当前保留时间计算 $ELA$，以及根据所得峰值温度更新保留时间，直至温度变化不再超过容差限 $\epsilon$。

## V 实验与结果

### V-A *实验设置*

**2.5D 硬件系统：** 除非另有说明，我们在评估中使用类似 Simba [^14] 的 2.5D 系统，基于 TSMC 40nm 工艺。表 IV 列出了该 2.5D 系统的硬件参数，它包含 36 个计算核心，均匀分布在 9 个计算裸片上。此外，系统配备 6 个 I/O 裸片。对于混合 GC-SRAM 缓存层次，我们始终在 $L_{1}$ 采用 Si-Si GC、在 $L_{2}$ 缓存采用 OS-Si GC，其动机见第 III 节。

**表 IV**：2.5D 加速器设计参数。

| **参数** | **取值** |
| --- | --- |
| $X_{c},Y_{c}$ | $3,3$（9 个芯粒） |
| $x_{c},y_{c}$ | $2,2$（每个芯粒 4 个核心） |
| $a,o$ | $4,4$（每个核心 16 个 PE） |
| $v$ | $8$ |
| SIMD 吞吐率 | 64 OPS/core |
| $S_{AL1},S_{WL1},S_{OL1}$ | 8, 4, 2 kB/PE |
| $S_{L2}$ | 512 kB/core |
| NoC（每链路） | 68 GB/s |
| NoP（每链路） | 100 GB/s |
| DRAM | 72 GB/s (GDDR6X) |
| $\beta_{L_{1}}^{SRAM}$ | 512 GB/s |
| $\beta_{L_{1}}^{GC}$ | 128 GB/s |
| $\beta_{L_{2}}^{SRAM}$ | 256 GB/s |
| $\beta_{L_{2}}^{GC}$ | 64 GB/s |
| 封装 | 硅 |
| NoP 技术 | UCIe [^33][^34] |
| 时钟频率 | 790 MHz |

**表 V**：热栈参数。

| **参数** | **取值** |
| --- | --- |
| 裸片厚度 | 0.15 mm |
| ICS | 2 mm |
| 裸片电阻率 | $0.01$ m$\cdot$K/W |
| 裸片比热 | $1.75\times 10^{6}$ J/m${}^{3}\cdot$K |
| TIM 厚度 | $0.02$ mm |
| TIM 热导率 | $4.0$ W/m$\cdot$K |
| TIM 比热 | $4.0\times 10^{6}$ J/m${}^{3}\cdot$K |
| 均热板厚度 | $1$ mm |
| 热沉厚度 | $6.9$ mm |
| 硅热导率 | $130$ W/m$\cdot$K |
| 铜热导率 | $400$ W/m$\cdot$K |
| 热沉对流热阻 | $0.4$ K/W |
| 热沉对流热容 | $140.4$ J/K |
| 环境温度 | $313.15$ K |

**热栈参数：** 表 V 列出了由 TIM、均热板与热沉组成的热栈的材料属性（图 6(b)）。为公平比较，我们采用与 [^27] 相同的参数值。此外，对 Si-Si（OS-Si）GC 在式 30 中使用 $E_{a}=0.6(0.8)$ eV [^19]。

**能耗与面积模型：** 对于 MAC 阵列与 MMU（图 5），我们使用 Synopsys DC [^35] 在 TSMC 40nm 工艺、790 MHz 时钟频率下进行能耗与面积估计。NoC、NoP 与 DRAM（包括外设 IO 与 PCIe）的通信代价取自 [^10]、[^23]、[^36]，并使用 [^37] 校准至 TSMC 40nm。表 VI 给出了计算与通信模块的代价模型。

**表 VI**：校准至 TSMC 40nm 的能耗与面积模型。

| **组件** | **能耗** | **面积** |
| --- | --- | --- |
| MAC 单元 (INT8-INT8) | $0.23$ pJ/MAC | $542.8$ $\mu$m<sup>2</sup> |
| NoC [^36] | $9.264$ pJ/byte/hop | $28{,}125$ $\mu$m<sup>2</sup>/(GB/s) |
| NoP [^10] | $2.4$ pJ/byte/hop | $1056.0$ $\mu$m<sup>2</sup>/(GB/s) |
| DRAM 链路 (GDDR6X) [^10] | $84$ pJ/byte | $116{,}678.6$ $\mu$m<sup>2</sup>/(GB/s) (PCIe: $23{,}437.5$ $\mu$m<sup>2</sup>/(GB/s)) |

对于 $L_{1}$ 与 $L_{2}$ 缓存，SRAM 的面积与能耗使用 CACTI [^38] 计算，而 GainCell 宏则使用 OpenGCRAM [^18] 仿真。为避免向计算单元供数时产生存储体冲突，我们将 $L_{1}$ 与 $L_{2}$ 缓存的存储体数量分别设为 $v$ 与 $a\times o$。

**LLM 工作负载与模型：** 我们评估五个真实 LLM 任务，其平均提示与解码 token 长度如表 VII 所示。我们特意选取预填充型与解码型混合的工作负载以保证全面性。我们在以下 LLM 上评估这些工作负载的端到端推理：Gemma-2 2B、Llama-3 3B、Qwen2 7B、Llama-3 8B 与 Mistral-Nemo 12B，采用 W8A8KV8 精度。批大小在 8、32 与 64 之间进行消融实验。

**表 VII**：本工作所用 LLM 工作负载的平均 token 长度。

| **工作负载** | **提示长度** | **解码长度** |
| --- | --- | --- |
| Azure Code [^39] | 2048 | 28 |
| openchat_sharegpt4 [^4] | 1730 | 415 |
| arxiv_summarization [^4] | 7059 | 208 |
| OpenCodeInstruct [^40] | 1340 | 2150 |
| ShareChat [^41] | 519 | 1115 |

### V-B *数据生命周期分析*

图 7 与图 8 给出了预填充与解码阶段的数据生命周期分布。我们定义一个称为*适配百分比*（*Fit percentage*）的指标，表示生命周期低于 $20\mu$s（对 $L_{1}$）与 $200\mu$s（对 $L_{2}$ 缓存）的数据 tile 所占比例。

$$
\underset{X\in\{L_{1},L_{2}\}}{\mathrm{Fit\%}_{X}}=\frac{\#\,\text{tiles with }\lambda<t_{ret,X}}{\#\,\text{tiles}}\times 100,\quad t_{ret,L_{1}}=20\,\mu\text{s},\ t_{ret,L_{2}}=200\,\mu\text{s}
\tag{31}
$$

适配百分比越高，因更多 tile 能装入 GainCell 缓存，刷新能耗开销越低。显然，预填充阶段的 P99 数据生命周期高于解码阶段，因为其涉及更多计算次数。然而，在大多数工作负载下，两个缓存的预填充阶段适配百分比仍接近 100%，表明 GainCells 可在很大程度上替代 SRAM。解码阶段不存在有限数据保留方面的顾虑，因为它始终达到 100% 适配百分比。

![Figure 7](imgs/arxiv-2611-40538/fig07_lifetime_grid_prefill_ubuf512.svg)

**图 7**：不同 LLM 模型与工作负载下预填充阶段的数据生命周期统计。

![Figure 8](imgs/arxiv-2611-40538/fig08_lifetime_grid_decode_ubuf512.svg)

**图 8**：不同 LLM 模型与工作负载下解码阶段的数据生命周期统计。

由于批大小（$B$）为 64 时数据生命周期最高，我们对 $B=64$ 进行最坏情况生命周期分析。图 9 消融了增大 $L_{2}$ 缓存尺寸对数据生命周期的影响。可以轻易得出，只有预填充阶段的 $L_{2}$ 缓存数据生命周期随缓存增大而显著增加，并在某些情况下使适配百分比骤降至 50% 以下。这是预期之中的，因为更大的缓存能让数据暂存更久，从而实现更好的数据复用。因此，在较小的 $L_{2}$ 缓存容量下，我们可以用 2T OS-Si GC 完全替代 SRAM；而在较大缓存尺寸下这样做可能带来可观的刷新能耗，后文第 V-C2 节将予以展示。

![Figure 9](imgs/arxiv-2611-40538/fig09_ubuf_lifetime_sweep.svg)

**图 9**：批大小为 64 时 LLama-3 8B 在不同 L2 缓存尺寸下的数据生命周期消融。

### V-C *ELA 评估*
#### V-C1 热仿真

图 10 展示了基于式 (30) 得到的 2T GC 的数据保留期随温度变化的情况。

![Figure 10](imgs/arxiv-2611-40538/fig10_arrhenius_retention.svg)

**图 10**：Si-Si 与 OS-Si GC 的保留期随温度的变化。

接下来，我们将 GC 比例（$f_{GC,L_{1}}=f_{GC,L_{2}}=f_{GC}$）从 0（纯 SRAM 缓存）变化到 1（纯 GainCell 缓存），以计算采用 GainCell 缓存的系统级 ELA 指标。这是必要的，因为端到端推理能耗和延迟取决于 GC 保留期，而保留期又取决于温度（第 IV-G 节），因此需要如实报告。图 11 和图 12 分别展示了使用迭代求解器（第 IV-G 节）得到的预填充和解码阶段在不同模型与工作负载下的稳态峰值温度。由于预填充比解码涉及更多的计算和缓存访问，因此会导致更高的裸片温度。然而，峰值温度随着 $f_{GC}$ 的增加单调降低，这表明更高的 $f_{GC}$ 也与更低的系统功耗相关。这一点可由图 7 和图 8 推出：由于如此高的适配百分比，刷新能耗将可以忽略（式 (25)），因而仅靠 GC 的能效即可带来更低的功耗。Let2Gain 发现，GainCell 缓存（$f_{GC}=1$）在预填充和解码阶段分别将系统峰值温度降低了多达 $\mathbf{17^{\circ}C}$ 和 $\mathbf{4.2^{\circ}C}$。

![Figure 11](imgs/arxiv-2611-40538/fig11_iterative_heatmap_prefill.svg)

**图 11**：预填充阶段不同工作负载的峰值温度。

![Figure 12](imgs/arxiv-2611-40538/fig12_iterative_heatmap_decode.png)

**图 12**：解码阶段不同工作负载的峰值温度。
#### V-C2 硬件效率与吞吐量权衡

图 13 展示了在表 IV 所定义的硬件上，随着 $f_{GC}$ 增大，不同工作负载下端到端推理能耗的改善情况。Let2Gain 发现，通过用增益单元完全替代整个 SRAM 堆栈（$f_{GC}=1$），推理能耗最多可改善 $\mathbf{2.15\times}$。

![Figure 13](imgs/arxiv-2611-40538/fig13_e2e_gc_frac_sweep_b64_ubuf512.svg)

**图 13**：在批大小 $B=64$ 下，不同模型与工作负载随 GainCell 占比（$f_{GC}$）增加而实现的推理能耗降低。由于大多数数据 tile（分块）都落在保留时间限制之内（如图 7 和图 8 中的 P99 生命周期与适配百分比所示），刷新能耗开销 $<1\%$。

接下来，我们研究较慢的 GainCell 缓存对系统吞吐量的影响。我们定义效率指标为 tokens/s/(W·mm²)（越高越好），即归一化到功率乘以面积的吞吐量。表 VIII 展示了在不同工作负载下，效率、TTFT 和总运行时间随 $f_{GC}$ 的变化。对于每种工作负载，最大效率总是在 $f_{GC}=1$（纯 GainCell 缓存）时取得。Let2Gain 识别出，相对于采用基于 SRAM 缓存的硬件，端到端效率最高可提升 $\mathbf{2.83\times}$。

然而，较慢的 GainCell 缓存往往导致 TTFT 增加（表 VIII 中以红色标出），相对于 SRAM 基线最高达 $\mathbf{1.88\times}$。这是 GainCell 相对于 SRAM 的固有限制，当式 (2) 中的 $T_{X}(\sigma_{\ell})$ 因 GainCell 较慢的读带宽（表 II）而成为瓶颈时，就会影响延迟。不过，总运行时间最多增加 $\mathbf{21\%}$，因为大多数工作负载由解码主导（图 14）。在某些情况下，$f_{GC}=1$ 甚至会降低 TTFT（蓝色），因为映射器与调度器（第 IV-A 节）会考虑 GainCell 占比，并找到与纯 SRAM 不同的调度方案。

**表 VIII**：$f_{GC}$ 对端到端效率（tokens/s/(W$\cdot$mm<sup>2</sup>)）（$\uparrow$ 表示更好）、TTFT 和总运行时间（$\downarrow$ 表示更好）的影响，按每个（工作负载、模型、批大小）归一化到 $f_{GC}=0$（纯 SRAM 缓存）。由于在所有配置下 token 间时间（TBT）均未随 $f_{GC}$ 变化，故予以省略。

| **工作负载** | **模型** | **效率** |  |  |  |  |  | **TTFT** |  |  |  |  |  | **总运行时间** |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $f_{GC}=0.5$ |  |  | $f_{GC}=1$ |  |  | $f_{GC}=0.5$ |  |  | $f_{GC}=1$ |  |  | $f_{GC}=0.5$ |  |  | $f_{GC}=1$ |  |  |  |  |
| $B{=}8$ | $B{=}32$ | $B{=}64$ | $B{=}8$ | $B{=}32$ | $B{=}64$ | $B{=}8$ | $B{=}32$ | $B{=}64$ | $B{=}8$ | $B{=}32$ | $B{=}64$ | $B{=}8$ | $B{=}32$ | $B{=}64$ | $B{=}8$ | $B{=}32$ | $B{=}64$ |  |  |
| Azure Code | Gemma-2 2B | 1.45 | 1.48 | 1.50 | 2.28 | 2.39 | 2.44 | 1.00 | 1.00 | 1.00 | 1.20 | 1.05 | 0.87 | 1.00 | 1.00 | 1.00 | 1.07 | 1.02 | 0.93 |
| Llama-3.2 3B | 1.46 | 1.47 | 1.52 | 2.32 | 2.44 | 2.61 | 1.00 | 1.00 | 1.00 | 1.24 | 1.02 | 1.00 | 1.00 | 1.00 | 1.00 | 1.11 | 1.01 | 1.00 |  |
| Qwen2-7B | 1.51 | 1.53 | 1.55 | 2.56 | 2.71 | 2.81 | 1.00 | 1.00 | 1.00 | 1.37 | 1.07 | 1.00 | 1.00 | 1.00 | 1.00 | 1.21 | 1.05 | 1.00 |  |
| Llama-3 8B | 1.53 | 1.54 | 1.56 | 2.69 | 2.77 | 2.83 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| Mistral-NeMo 12B | 1.53 | 1.54 | 1.56 | 2.69 | 2.77 | 2.83 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| openchat_sharegpt4 | Gemma-2 2B | 1.39 | 1.45 | 1.50 | 2.05 | 2.17 | 2.16 | 1.00 | 1.00 | 1.00 | 0.77 | 0.97 | 0.62 | 1.00 | 1.00 | 1.00 | 0.99 | 1.00 | 0.95 |
| Llama-3.2 3B | 1.34 | 1.37 | 1.38 | 1.95 | 1.95 | 1.91 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| Qwen2-7B | 1.39 | 1.41 | 1.44 | 1.93 | 1.81 | 1.98 | 1.00 | 1.00 | 1.00 | 0.77 | 0.96 | 0.51 | 1.00 | 1.00 | 1.00 | 0.96 | 0.99 | 0.73 |  |
| Llama-3 8B | 1.36 | 1.39 | 1.38 | 2.02 | 2.22 | 2.09 | 1.00 | 1.00 | 1.00 | 1.02 | 1.02 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| Mistral-NeMo 12B | 1.36 | 1.39 | 1.38 | 2.02 | 2.22 | 2.09 | 1.00 | 1.00 | 1.00 | 1.02 | 1.02 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| arxiv_summarization | Gemma-2 2B | 1.43 | 1.42 | 1.49 | 2.17 | 2.27 | 2.33 | 1.00 | 1.00 | 1.00 | 1.13 | 1.07 | 1.00 | 1.00 | 1.00 | 1.00 | 1.02 | 1.01 | 1.00 |
| Llama-3.2 3B | 1.40 | 1.40 | 1.44 | 2.02 | 2.04 | 2.24 | 1.34 | 1.28 | 1.00 | 1.42 | 1.35 | 1.00 | 1.05 | 1.06 | 1.00 | 1.07 | 1.07 | 1.00 |  |
| Qwen2-7B | 1.53 | 1.54 | 1.56 | 2.67 | 2.72 | 2.82 | 1.00 | 1.00 | 1.00 | 1.07 | 1.07 | 1.00 | 1.00 | 1.00 | 1.00 | 1.03 | 1.03 | 1.00 |  |
| Llama-3 8B | 1.50 | 1.51 | 1.53 | 2.49 | 2.54 | 2.66 | 1.10 | 1.10 | 1.00 | 1.12 | 1.12 | 1.00 | 1.04 | 1.04 | 1.00 | 1.05 | 1.05 | 1.00 |  |
| Mistral-NeMo 12B | 1.50 | 1.51 | 1.53 | 2.49 | 2.54 | 2.66 | 1.10 | 1.10 | 1.00 | 1.12 | 1.12 | 1.00 | 1.04 | 1.04 | 1.00 | 1.05 | 1.05 | 1.00 |  |
| OpenCodeInstruct | Gemma-2 2B | 1.38 | 1.44 | 1.48 | 2.03 | 2.19 | 2.11 | 1.00 | 1.00 | 1.00 | 1.06 | 1.06 | 1.06 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| Llama-3.2 3B | 1.38 | 1.38 | 1.46 | 2.01 | 2.08 | 2.27 | 1.00 | 1.00 | 1.00 | 1.07 | 1.07 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| Qwen2-7B | 1.37 | 1.39 | 1.48 | 1.99 | 2.17 | 2.27 | 1.00 | 1.00 | 1.00 | 1.39 | 1.40 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| Llama-3 8B | 1.38 | 1.38 | 1.49 | 2.00 | 2.12 | 2.31 | 1.00 | 1.00 | 1.00 | 1.29 | 1.23 | 0.93 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| Mistral-NeMo 12B | 1.38 | 1.38 | 1.49 | 2.00 | 2.12 | 2.31 | 1.00 | 1.00 | 1.00 | 1.29 | 1.23 | 0.93 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| ShareChat | Gemma-2 2B | 1.37 | 1.43 | 1.53 | 1.99 | 2.28 | 2.22 | 1.00 | 1.00 | 1.00 | 1.29 | 1.30 | 1.30 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| Llama-3.2 3B | 1.33 | 1.35 | 1.34 | 1.94 | 2.05 | 2.08 | 1.00 | 1.00 | 1.00 | 1.05 | 1.05 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |  |
| Qwen2-7B | 1.35 | 1.36 | 1.37 | 1.92 | 2.04 | 2.16 | 1.12 | 1.12 | 1.00 | 1.86 | 1.88 | 1.50 | 1.00 | 1.00 | 1.00 | 1.01 | 1.02 | 1.02 |  |
| Llama-3 8B | 1.34 | 1.38 | 1.39 | 1.87 | 2.11 | 2.15 | 1.00 | 1.00 | 1.00 | 1.19 | 1.17 | 1.17 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.01 |  |
| Mistral-NeMo 12B | 1.34 | 1.38 | 1.39 | 1.87 | 2.11 | 2.15 | 1.00 | 1.00 | 1.00 | 1.19 | 1.17 | 1.17 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.01 |  |

![Figure 14](imgs/arxiv-2611-40538/fig14_e2e_time_split_b32_ubuf512.svg)

**图 14**：在表 IV 硬件上、批大小为 32 时，端到端推理运行时间在预填充与解码阶段之间的拆分。

![Figure 15](imgs/arxiv-2611-40538/fig15_fig6_qwen_ttft_runtime.svg)

**图 15**：$f_{GC}=1$ 时 Qwen2-7B 在不同批大小和工作负载下的效率–延迟权衡（括号内为预填充与解码的 token 比），归一化到纯 SRAM。

图 15 表明，预填充较重的工作负载使用 GainCell 可获得更高效率，但代价是更高的 TTFT/运行时间退化。在低批大小下运行时间退化更严重，此时大多数数据都在片上，低带宽的 GC 缓存访问成为瓶颈。更高的批大小会出现片外溢出，使 DRAM 访问成为瓶颈。

**关于 $L_{2}$ 缓存大小的消融实验：** 由于图 9 显示适配百分比随 $L_{2}$ 缓存增大而衰减，我们旨在评估不同 $L_{2}$ 缓存大小下刷新能耗开销的变化及其对端到端性能的影响。在批大小为 32 时，我们在不同的每核 $L_{2}$ 缓存大小下比较 $f_{GC}=1$ 系统与 $f_{GC}=0$ 系统。表 IX 总结了我们的发现。在评估的工作负载中，预填充较重的任务（`Azure Code`、`openchat_sharegpt4` 和 `arxiv_summarization`）表现出最高的刷新能耗开销，在 4 MB $L_{2}$ 缓存大小下达到 $\mathbf{38.8\%}$，而解码较重任务的刷新能耗开销可忽略不计。此外，使用 GC 的运行时间惩罚在缓存更大时更加明显，减速最高可达 $\mathbf{1.92\times}$。尽管如此，更大的缓存配置从 GainCell 集成中获益最多，相对于 SRAM 可实现高达 $\mathbf{5.03\times}$ 的效率增益，这是因为 SRAM 的漏电能量在这些尺寸下呈不利的扩展趋势。这些结果表明，虽然对于预填充较重的工作负载，刷新开销不可忽略，但相关的能量和面积节省足以弥补。总之，GainCell 可以完全替代基于 SRAM 的缓存层次，同时提供效率–吞吐量权衡。*因此，我们接下来进行设计空间探索（DSE），以找到针对不同优化目标的最佳 GC-SRAM 混合缓存配比，下文将对此展开讨论。*

**表 IX**：L2 缓存大小（每核）消融实验（$B$=32）。$f_{GC}=1$ 时的刷新能量（占总能量的百分比）、总运行时间和效率（tokens/s/(W$\cdot$mm<sup>2</sup>)），按每个（工作负载、模型、L2 大小）归一化到 $f_{GC}=0$（纯 SRAM 缓存）。

| **工作负载** | **模型** | **刷新能量** |  |  | **总运行时间** |  |  | **效率** |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| $L_{2}=1$MB | $L_{2}=2$MB | $L_{2}=4$MB | $L_{2}=1$MB | $L_{2}=2$MB | $L_{2}=4$MB | $L_{2}=1$MB | $L_{2}=2$MB | $L_{2}=4$MB |  |  |
| Azure Code | Gemma-2 2B | 4.2% | 25.2% | 1.4% | 1.08 | 1.12 | 1.11 | 2.69 | 2.25 | 4.09 |
| Llama-3.2 3B | 0.5% | 20.9% | 22.8% | 1.07 | 1.04 | 1.05 | 2.66 | 2.43 | 3.22 |  |
| Qwen2-7B | 2.9% | 1.6% | 0.3% | 1.31 | 1.66 | 1.92 | 2.72 | 3.15 | 3.47 |  |
| Llama-3 8B | 3.6% | 7.4% | 28.9% | 1.15 | 1.40 | 1.29 | 2.76 | 2.88 | 2.83 |  |
| Mistral-NeMo 12B | 3.6% | 7.4% | 28.9% | 1.15 | 1.40 | 1.29 | 2.76 | 2.88 | 2.83 |  |
| openchat_sharegpt4 | Gemma-2 2B | 0.4% | 1.0% | 5.2% | 1.01 | 1.01 | 1.02 | 2.37 | 3.71 | 3.84 |
| Llama-3.2 3B | 0.0% | 2.7% | 16.9% | 1.01 | 1.00 | 1.01 | 2.30 | 3.52 | 2.89 |  |
| Qwen2-7B | 0.5% | 3.7% | 8.2% | 1.00 | 1.13 | 1.13 | 2.90 | 2.93 | 3.52 |  |
| Llama-3 8B | 0.5% | 2.5% | 7.7% | 1.04 | 1.03 | 1.05 | 2.42 | 3.51 | 3.81 |  |
| Mistral-NeMo 12B | 0.5% | 2.5% | 7.7% | 1.04 | 1.03 | 1.05 | 2.42 | 3.51 | 3.81 |  |
| arxiv_summarization | Gemma-2 2B | 1.2% | 3.4% | 36.7% | 1.00 | 1.02 | 1.03 | 2.77 | 3.48 | 2.31 |
| Llama-3.2 3B | 0.9% | 21.1% | 38.8% | 1.05 | 1.09 | 1.05 | 2.64 | 2.31 | 2.13 |  |
| Qwen2-7B | 1.1% | 0.2% | 17.2% | 1.06 | 1.16 | 1.18 | 2.60 | 2.96 | 3.51 |  |
| Llama-3 8B | 0.8% | 10.6% | 18.0% | 1.11 | 1.14 | 1.13 | 2.57 | 2.54 | 2.80 |  |
| Mistral-NeMo 12B | 0.8% | 10.6% | 18.0% | 1.11 | 1.14 | 1.13 | 2.57 | 2.54 | 2.80 |  |
| OpenCodeInstruct | Gemma-2 2B | 0.0% | 0.0% | 0.0% | 1.00 | 1.00 | 1.00 | 2.78 | 2.76 | 5.03 |
| Llama-3.2 3B | 0.1% | 0.0% | 0.0% | 1.00 | 1.00 | 1.00 | 2.24 | 2.82 | 4.89 |  |
| Qwen2-7B | 0.1% | 0.4% | 2.7% | 1.02 | 1.01 | 1.02 | 2.37 | 3.62 | 4.08 |  |
| Llama-3 8B | 0.1% | 0.2% | 1.0% | 1.01 | 1.01 | 1.00 | 2.24 | 2.77 | 4.77 |  |
| Mistral-NeMo 12B | 0.1% | 0.2% | 1.0% | 1.01 | 1.01 | 1.00 | 2.24 | 2.77 | 4.77 |  |
| ShareChat | Gemma-2 2B | 0.1% | 0.0% | 0.1% | 1.00 | 1.00 | 1.00 | 2.23 | 3.73 | 3.31 |
| Llama-3.2 3B | 0.1% | 0.0% | 1.1% | 1.00 | 1.00 | 1.00 | 2.38 | 3.65 | 4.20 |  |
| Qwen2-7B | 0.0% | 0.1% | 1.9% | 1.01 | 1.02 | 1.02 | 2.82 | 3.55 | 3.94 |  |
| Llama-3 8B | 0.1% | 0.0% | 0.0% | 1.01 | 1.00 | 1.01 | 2.49 | 3.65 | 4.51 |  |
| Mistral-NeMo 12B | 0.1% | 0.0% | 0.0% | 1.01 | 1.00 | 1.01 | 2.49 | 3.65 | 4.51 |  |
### V-D *面向服务的混合 GC-SRAM 缓存组织优化*

在本实验中，我们旨在确定最优的 GC-SRAM 混合缓存组织，以分别优化这三个推理目标：运行时、能量以及能量-延迟-面积积（energy-delay-area product，EDAP）。我们在不同的（工作负载，模型）组合上，对 $f_{GC,L_{1}},f_{GC,L_{2}}\in\{0.0,0.25,0.5,0.75,1.0\}$ 以及每核 $L_{2}$ 缓存大小 $\in\{256,512,1024,2048,4096\}$ kB 执行了广泛的 DSE。我们采用批大小 32，因为该批大小下吞吐量退化最严重（表 VIII、IX），因此需要最为精细的混合设计。对于每个目标，映射器与调度器（第 IV-A 节）的 *Cost* 函数被设置为对应的目标指标，并将最小化该指标的最佳纯 SRAM 设计（对 $L_{1}$ 与 $L_{2}$ 均有 $f_{GC}=0$）作为基线。图 16–18 报告了所得的 $L_{1}$/$L_{2}$ 组成，其中堆叠高度表示 SRAM 与 GainCell 的比例。

**运行时：** 图 16 展示了最佳 GC-SRAM 混合设计的 $L_{1}$ 与 $L_{2}$ 缓存组成，柱状条表示其相对于纯 SRAM 基线的归一化运行时。显然，对于每个工作负载，最佳混合缓存设计都能达到与最佳纯 SRAM 设计相当的运行时，同时在解码密集型工作负载上效率提升最高可达 $\mathbf{2.2\times}$，在预填充密集型工作负载上最高可达 $\mathbf{1.8\times}$。这通常需要在 $L_{1}$ 中保留更大的 SRAM 比例，因为 $L_{1}$ 直接为计算核心提供数据，且必须维持高带宽以避免停顿。这凸显了 Let2Gain 搜索缓存组织的必要性，从而在不牺牲推理速度的前提下带来显著的效率收益。

![Figure 16](imgs/arxiv-2611-40538/fig16_plot_delay_best_vs_best.svg)

**图 16**：批大小为 32 时，针对不同工作负载最小化总运行时所得的混合缓存层次组成，展示了所找到的最佳混合缓存设计相对于 SRAM 的归一化运行时（$\downarrow$ 越优）与效率（$\uparrow$ 越优）。标注表示混合缓存所找到的最优 $L_{2}$ 缓存大小。

![Figure 17](imgs/arxiv-2611-40538/fig17_plot_energy_best_vs_best.svg)

**图 17**：批大小为 32 时，针对不同工作负载最小化能量所得的混合缓存层次组成，展示了所找到的最佳混合缓存设计相对于 SRAM 的归一化能量（$\downarrow$ 越优）与运行时（$\downarrow$ 越优）。标注表示混合缓存所找到的最优 $L_{2}$ 缓存大小。

![Figure 18](imgs/arxiv-2611-40538/fig18_plot_edap_best_vs_best.svg)

**图 18**：批大小为 32 时，针对不同工作负载最小化 EDAP 所得的混合缓存层次组成，展示了所找到的最佳混合缓存设计相对于 SRAM 的归一化 EDAP（$\downarrow$ 越优）与运行时（$\downarrow$ 越优）。标注表示混合缓存所找到的最优 $L_{2}$ 缓存大小。

**能量与 EDAP：** 图 17 与图 18 总结了我们的发现。结果表明，这两个目标均通过纯 GainCell 组成实现最小化（对于 EDAP，采用混合 GC-SRAM 的 $L_{1}$ 缓存时 `arxiv_summarization` 是偶发的例外），相较于最佳纯 SRAM 设计取得了 $\mathbf{\geq 2\times}$ 的提升。值得注意的是，得益于 GainCell 感知的调度（第 V-C2 节，表 VIII），这些设计在归一化运行时上也持平或有所改善（图 17、18 中的右侧 y 轴）。*因此，我们得出结论：对于以效率为中心的服务场景，在 $L_{1}$ 与 $L_{2}$ 缓存中分别用 Si-Si GC 与 OS-Si GC 完全替代 SRAM，可在实现等吞吐的同时解锁相较于基于 SRAM 的设计显著的系统级效率提升。*

## VI 结论

我们提出了 *Let2Gain*，这是一个用于评估 2T GainCell 存储器作为基于 2.5D chiplet 的 LLM 加速器中片上缓存的端到端框架。我们的结果表明，GainCells 长期存在的通用缓存应用障碍，可以通过 GainCell 感知的调度在系统层面得到很大程度的克服。LLM 推理的数据生命周期足够短，几乎所有 tile 都会在保留窗口内到期，因此在标称缓存大小下刷新能耗可以忽略不计。我们观察到，用特定的 GainCells 替代 SRAM 能显著降低推理能量、提升效率，并降低峰值温度，偶尔仅带来轻微的吞吐量退化。Let2Gain 进一步支持搜索细粒度的 GainCell-SRAM 混合缓存组成，这些组成能够在提升效率的同时达到纯 SRAM 设计的吞吐量，从而使我们能够完全替代 SRAM 堆叠。未来的工作可以着眼于面向新兴空间架构（如 3D-DRAM 与晶圆级加速器）的 GainCell-SRAM 混合缓存设计。

## 致谢

作者感谢来自台积电企业研究院（TSMC Corporate Research，美国加利福尼亚州圣何塞 95134）的 Xiaochen Peng 与 Kerem Akarvardar 就本稿件进行了富有价值的技术讨论并提供了反馈意见。

**关于生成式 AI 使用的声明：** 作者仅使用 Claude Opus-5.5 来修正语法并提升本稿件中作者撰写文本的可读性。该 AI 工具未被用于生成研究想法、设计或运行实验、生成或分析数据，或得出结论。所有 AI 建议的修改均由作者审阅并批准，作者对本文内容承担全部责任。

## References

[^1]: **[1]** P. Patel, E. Choukse, C. Zhang, A. Shah, I. Goiri, S. Maleki, and R. Bianchini (2024) Splitwise: efficient generative llm inference using phase splitting. In 2024 ACM/IEEE 51st Annual International Symposium on Computer Architecture (ISCA), pp. 1–16.

[^2]: **[2]** C. Lin, Z. Han, C. Zhang, Y. Yang, F. Yang, C. Chen, and L. Qiu (2024) Parrot: efficient serving of llm-based applications with semantic variable. In 18th USENIX Symposium on Operating Systems Design and Implementation (OSDI 24), pp. 929–945.

[^3]: **[3]** Z. Yu et al. (2024) Cambricon-llm: a chiplet-based hybrid architecture for on-device inference of 70b llm. In 57th IEEE/ACM International Symposium on Microarchitecture (MICRO),

[^4]: **[4]** A. Agrawal, N. Kedia, A. Panwar, J. Mohan, N. Kwatra, B. Gulavani, A. Tumanov, and R. Ramjee (2024) Taming throughput-latency tradeoff in LLM inference with Sarathi-Serve. In 18th USENIX Symposium on Operating Systems Design and Implementation (OSDI 24),

[^5]: **[5]** J. Vasiljevic, L. Bajic, D. Capalija, S. Sokorac, D. Ignjatovic, L. Bajic, M. Trajkovic, I. Hamer, I. Matosevic, A. Cejkov, et al. (2021) Compute substrate for software 2.0. IEEE micro 41 (2), pp. 50–55.

[^6]: **[6]** S. Knowles (2021) Graphcore. In 2021 IEEE Hot Chips 33 Symposium (HCS), pp. 1–25.

[^7]: **[7]** Y. Jiao, L. Han, R. Jin, Y. Su, C. Ho, L. Yin, Y. Li, L. Chen, Z. Chen, L. Liu, et al. (2020) 7.2 a 12nm programmable convolution-efficient neural-processing-unit chip achieving 825tops. In 2020 IEEE international solid-state circuits conference-(ISSCC), pp. 136–140.

[^8]: **[8]** A. Kalka et al. (2017) MCM-GPU: multi-chip-module gpus for continued performance scalability. In Proceedings of the 44th Annual International Symposium on Computer Architecture (ISCA), pp. 499–511.

[^9]: **[9]** Z. Tan, H. Cai, R. Dong, and K. Ma (2021) NN-Baton: dnn workload orchestration and chiplet granularity exploration for multichip accelerators. In 2021 ACM/IEEE 48th Annual International Symposium on Computer Architecture (ISCA), pp. 1076–1089.

[^10]: **[10]** J. Cai, Z. Wu, S. Peng, Y. Wei, Z. Tan, G. Shi, M. Gao, and K. Ma (2024) Gemini: mapping and architecture co-exploration for large-scale dnn chiplet accelerators. In 2024 IEEE International Symposium on High-Performance Computer Architecture (HPCA), pp. 1152–1166.

[^11]: **[11]** J. Cai, Y. Wei, Z. Wu, S. Peng, and K. Ma (2023) Inter-layer scheduling space definition and exploration for tiled accelerators. In Proceedings of the 50th Annual International Symposium on Computer Architecture, pp. 1–17.

[^12]: **[12]** M. Gao, X. Yang, J. Pu, M. Horowitz, and C. Kozyrakis (2019) Tangram: optimized coarse-grained dataflow for scalable nn accelerators. In Proceedings of the Twenty-Fourth International Conference on Architectural Support for Programming Languages and Operating Systems, pp. 807–820.

[^13]: **[13]** H. Kwon, L. Lai, M. Pellauer, T. Krishna, Y. Chen, and V. Chandra (2021) Heterogeneous dataflow accelerators for multi-dnn workloads. In 2021 IEEE International Symposium on High-Performance Computer Architecture (HPCA), pp. 71–83.

[^14]: **[14]** Y. S. Shao, J. Clemons, R. Venkatesan, B. Zimmer, M. Fojtik, N. Jiang, B. Keller, A. Klinefelter, N. Pinckney, P. Raina, et al. (2019) Simba: scaling deep-learning inference with multi-chip-module-based architecture. In Proceedings of the 52nd annual IEEE/ACM international symposium on microarchitecture, pp. 14–27.

[^15]: **[15]** A. Das, E. Russo, and M. Palesi (2023) Multi-objective hardware-mapping co-optimisation for multi-dnn workloads on chiplet-based accelerators. In Proceedings of the IEEE/ACM International Conference on Computer-Aided Design (ICCAD),

[^16]: **[16]** M. Odema, H. Kwon, and M. A. A. Faruque (2023) Inter-layer scheduling space exploration for multi-model inference on heterogeneous chiplets. arXiv preprint arXiv:2312.09401. External Links: [Document](https://dx.doi.org/10.48550/arXiv.2312.09401)

[^17]: **[17]** S. Liu, K. Jana, K. Toprasertpong, J. Chen, Z. Liang, Q. Jiang, S. Wahid, S. Qin, W. Chen, E. Pop, et al. (2024) Design guidelines for oxide semiconductor gain cell memory on a logic platform. IEEE Transactions on Electron Devices 71 (5), pp. 3329–3335.

[^18]: **[18]** X. Wang, L. Yan, S. Liu, L. Upton, Z. Cai, Y. Tan, S. Li, K. Jana, P. Li, J. Cirimelli-Low, et al. (2025) OpenGCRAM: an open-source gain cell compiler enabling design-space exploration for ai workloads. arXiv preprint arXiv:2507.10849.

[^19]: **[19]** K. C. Chun, P. Jain, J. H. Lee, and C. H. Kim (2011) A 3t gain cell embedded dram utilizing preferential boosting for high density and low power on-die caches. IEEE Journal of Solid-State Circuits 46 (6), pp. 1495–1505.

[^20]: **[20]** F. Tu, W. Wu, S. Yin, L. Liu, and S. Wei (2018) RANA: towards efficient neural acceleration with refresh-optimized embedded dram. In 2018 ACM/IEEE 45th Annual International Symposium on Computer Architecture (ISCA), pp. 340–352.

[^21]: **[21]** T. Xia and S. Q. Zhang (2025) Kelle: co-design kv caching and edram for efficient llm serving in edge computing. In Proceedings of the 58th IEEE/ACM International Symposium on Microarchitecture, pp. 18–33.

[^22]: **[22]** P. Li, M. Hung, Y. Tan, K. Hoßfeld, J. C. Jiajun, S. Liu, L. Yan, X. Wang, H. P. Wong, and T. Tambe (2025) GainSight: application-guided profiling for composing heterogeneous on-chip memories in ai hardware accelerators. arXiv e-prints, pp. arXiv–2504.

[^23]: **[23]** Z. Wang, P. S. Nalla, J. Sun, A. A. Goksoy, S. K. Mandal, J. Seo, V. A. Chhabria, J. Zhang, C. Chakrabarti, U. Y. Ogras, et al. (2025) HISIM: analytical performance modeling and design space exploration of 2.5 d/3d integration for ai computing. IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems 44 (8), pp. 3208–3221.

[^24]: **[24]** R. Zhang, M. R. Stan, and K. Skadron (2015) Hotspot 6.0: validation, acceleration and extension. University of Virginia, Tech. Rep 15 (4), pp. 1–8.

[^25]: **[25]** J. Zhang, X. Wang, Y. Ye, D. Lyu, G. Xiong, N. Xu, Y. Lian, and G. He (2024) M2M: a fine-grained mapping framework to accelerate multiple dnns on a multi-chiplet architecture. IEEE Transactions on Very Large Scale Integration Systems 32 (10), pp. 1864–1877. External Links: [Document](https://dx.doi.org/10.1109/TVLSI.2024.3438549)

[^26]: **[26]** Z. Huang, H. Jia, K. Zou, and Y. Liu (2026) Scope: a scalable merged pipeline framework for multi-chip-module nn accelerators. In 2026 31st Asia and South Pacific Design Automation Conference (ASP-DAC), pp. 1336–1342. External Links: [Document](https://dx.doi.org/10.1109/ASP-DAC66049.2026.11420654)

[^27]: **[27]** P. Shukla, D. Aguren, T. Burd, A. K. Coskun, and J. Kalamatianos (2023) Temperature-aware sizing of multi-chip module accelerators for multi-dnn workloads. In 2023 Design, Automation & Test in Europe Conference & Exhibition (DATE), pp. 1–6.

[^28]: **[28]** J. Peng, H. Fan, J. Jiang, L. Jiang, and W. Zhang (2026) ThermoDSE: a thermal-aware and comprehensive design space exploration for chiplet-based dnn accelerators. arXiv preprint arXiv:2607.07096.

[^29]: **[29]** H. Park, J. Kim, V. C. K. Chekuri, M. A. Dolatsara, M. Nabeel, A. Bojesomo, S. Patnaik, O. Sinanoglu, M. Swaminathan, S. Mukhopadhyay, J. Knechtel, and S. K. Lim (2020) Design flow for active interposer-based 2.5d ics and study of risc-v architecture with secure noc. IEEE Transactions on Components, Packaging and Manufacturing Technology 10 (12), pp. 2001–2014.

[^30]: **[30]** K. C. Chun, P. Jain, T. Kim, and C. H. Kim (2012) A 667 mhz logic-compatible embedded dram featuring an asymmetric 2t gain cell for high speed on-die caches. IEEE Journal of Solid-State Circuits 47 (2), pp. 547–559.

[^31]: **[31]** D. Somasekhar, Y. Ye, P. Aseron, S. Lu, M. Khellah, J. Howard, G. Ruhl, T. Karnik, S. Borkar, V. De, and A. Keshavarzi (2009) 2 ghz 2 mb 2t gain cell memory macro with 128 gbytes/sec bandwidth in a 65 nm logic process technology. IEEE Journal of Solid-State Circuits 44 (1), pp. 174–185.

[^32]: **[32]** K. C. Chun, P. Jain, T. Kim, and C. H. Kim (2010) A 1.1 v, 667mhz random cycle, asymmetric 2t gain cell embedded dram with a 99.9 percentile retention time of 110$\mu$sec. In 2010 Symposium on VLSI Circuits, pp. 191–192.

[^33]: **[33]** V. Jain, W. Tang, Z. Wu, V. Schmulbach, S. Shao, Z. Zhang, and B. Nikolic (2024) Design approach for die-to-die interfaces to enable energy-efficient chiplet systems. In Proceedings of the 29th ACM/IEEE International Symposium on Low Power Electronics and Design, pp. 1–6.

[^34]: **[34]** Y. Li, J. Zhang, F. Wu, Y. Xie, J. Pang, and G. Li (2024) A ucie interconnect channel design up to 32gbps on 2.5 d si-interposer. In 2024 25th International Conference on Electronic Packaging Technology (ICEPT), pp. 1–3.

[^35]: **[35]** Synopsys, Inc. Design Compiler RTL synthesis. Note: `https://www.synopsys.com/implementation-and-signoff/rtl-synthesis-test/design-compiler.html`

[^36]: **[36]** T. Fischer, M. Rogenmoser, T. Benz, F. K. Gürkaynak, and L. Benini (2025) FlooNoC: a 645-gb/s/link 0.15-pj/b/hop open-source noc with wide physical links and end-to-end axi4 parallel multistream support. IEEE Transactions on Very Large Scale Integration (VLSI) Systems 33 (4), pp. 1094–1107.

[^37]: **[37]** S. Sarangi and B. Baas (2021) DeepScaleTool: a tool for the accurate estimation of technology scaling in the deep-submicron era. In 2021 IEEE International Symposium on Circuits and Systems (ISCAS), pp. 1–5.

[^38]: **[38]** N. Muralimanohar, R. Balasubramonian, and N. P. Jouppi (2007) Optimizing NUCA organizations and wiring alternatives for large caches with CACTI 6.0. In Proceedings of the 40th Annual IEEE/ACM International Symposium on Microarchitecture (MICRO), Chicago, IL, USA, pp. 3–14. External Links: [Document](https://dx.doi.org/10.1109/MICRO.2007.30)

[^39]: **[39]** Microsoft Azure Azure Public Dataset. Note: `https://github.com/Azure/AzurePublicDataset`Online; accessed August 11, 2026

[^40]: **[40]** W. U. Ahmad, A. Ficek, M. Samadi, J. Huang, V. Noroozi, S. Majumdar, and B. Ginsburg (2025) Opencodeinstruct: a large-scale instruction tuning dataset for code llms. arXiv preprint arXiv:2504.04030.

[^41]: **[41]** Y. Yan, T. Nguyen, B. Su, M. Lieffers, and T. Le (2025) Sharechat: a dataset of chatbot conversations in the wild. arXiv preprint arXiv:2512.17843.
