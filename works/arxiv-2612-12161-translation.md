---
title: "HINT：降低分离式量子存储层次中的存储开销"
titleEn: "HINT: Reducing Memory Overheads in a Disaggregated Quantum Memory Hierarchy"
sourceTitle: "HINT: Reducing Memory Overheads in a Disaggregated Quantum Memory Hierarchy"
arxivId: "2612.12161"
authors: ["Suhas Vittal", "Moinuddin Qureshi"]
sourceAuthor: "Suhas Vittal, Moinuddin Qureshi（佐治亚理工学院计算机学院）"
affiliations: ["佐治亚理工学院（Georgia Institute of Technology）"]
publishedAt: "2026-12-07"
sourcePublishedAt: "2026-12-07"
arxivUrl: "https://arxiv.org/abs/2612.12161"
sourceUrl: "https://arxiv.org/abs/2612.12161"
topics: ["容错量子计算", "分离式存储层次", "量子存储系统", "存储访问调度", "量子编译", "计算机体系结构"]
tags: ["FTQC", "disaggregated memory", "QLDPC", "surface code", "memory access scheduling", "compute intensity", "memory-level parallelism", "EPR pair", "transduction", "code surgery", "magic state distillation", "neutral atom", "superconducting"]
type: "论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "arXiv LaTeXML HTML（434 KB，16 页 PDF 对照）→ tools/build_source.js 确定性重建正文（Defuddle 导出稿在本页丢 14 张图、2 条正文脚注与 References 标题，故弃用）→ 14 个自包含 SVG 图形核对文件头与 id 完整性后本地嵌入 → 6 张表按 rowspan/colspan 展开重建并逐格对 PDF → 3 个编号公式按 MathML annotation 逐字重建并保留 tag → 91 条文献、2 条正文脚注重建（修正了 LaTeXML 引用锚点 key≠显示序号的编号错位）→ 逐段全译，结构行原样搬运并强制校验"
sourceFigureCount: 14
pipelineRunId: "20261211-arxiv-2612-12161"
pipelineSource: "translate/20261211-arxiv-2612-12161/works-ready/arxiv-2612-12161-translation.md"
---

# HINT：降低分离式量子存储层次中的存储开销

> 原文：[HINT: Reducing Memory Overheads in a Disaggregated Quantum Memory Hierarchy](https://arxiv.org/abs/2612.12161)
> 作者：Suhas Vittal、Moinuddin Qureshi（佐治亚理工学院计算机学院）
> 发布：2026 年 12 月 7 日｜quant-ph; cs.AR｜arXiv v1（HTML 全文，16 页 PDF 对照）

**译者说明**：这是一篇量子计算机体系结构方向的论文，正文 §I–§IX 加附录 A，篇幅 16 页。译稿逐节完整对译，与原文一一对应：40 个标题、14 张插图、6 张表、3 条编号公式 (1)–(3)、2 条正文脚注、91 条参考文献（编号保持原文，书目数据英文原样保留）。原文无代码块、无算法框。

关于插图：14 张图全部是 arXiv HTML 的外链 SVG，标签用字形路径绘制（`<text>` 与 `<foreignObject>` 计数均为 0），文件自包含（所有 `xlink:href="#id"` 都指向本文件内的 `<defs>`），因此直接使用矢量原件。其中 4 张已栅格化目视核对（图 1、7、10、13：面板标号、坐标轴、图例、图内数字均正常），其余 10 张只核了文件形态（文件头为 `<svg xmlns=`）与 id 引用完整性，**未逐张目视**。图内英文标注保留原文，图注逐句译出。

关于表格：Table II 与 Table IV 原文是两级合并表头（子系统分组 / 方法分组），译稿按展开后的网格重排为 markdown 表格，列数与原文一致；6 张表的内容已与 PDF 文本层逐格核对。

**Suhas Vittal、Moinuddin Qureshi**

佐治亚理工学院（Georgia Institute of Technology）计算机学院，美国亚特兰大

{suhaskvittal, moin}@gatech.edu

## 摘要

容错量子计算机（fault-tolerant quantum computer, FTQC）利用纠错，在整个程序执行过程中保护程序量子比特。现代 FTQC 架构用表面码（surface code）做计算。但表面码存放程序量子比特的效率很低，因此 FTQC 改用**量子低密度奇偶校验码**（Quantum Low Density Parity Check, QLDPC）来高效存放空闲的程序量子比特。表面码构成的计算子系统与 QLDPC 码构成的存储子系统一起，形成一个存储层次。理想情况下，计算子系统应当很快，以最大化性能；存储子系统应当容量很大，以存放大量程序量子比特。遗憾的是，目前没有任何单一硬件平台能同时支持高指令吞吐与高容量。

本文研究存储层次**分离**（disaggregated）的 FTQC：计算子系统用能实现高指令吞吐的硬件（例如超导）实现，存储子系统用能实现高容量的硬件（例如中性原子）实现。在**分离式 FTQC**（DA-FTQC）中，存储子系统比计算子系统慢 $1000\times$。我们的研究发现，高存储访问延迟叠加次优的存储访问调度，使 DA-FTQC 比理想化（既快又大容量）的 FTQC 慢 $13.4\times$。为此，我们提出**高密度**（High-Intensity, HINT）存储访问调度器。HINT 从两个方面优化访存流：(1) **计算密度**（compute intensity），即每次存储访问所摊到的计算量；(2) **存储级并行**（memory-level parallelism），即并发进行的存储访问数量。HINT 把 DA-FTQC 相对理想情形的减速从 $13.4\times$ 压到 $1.8\times$，弥合了 $93.7\%$ 的性能差距。

**关键词：**量子纠错，量子存储系统，量子编译，计算机体系结构

## I 引言

![图 1. 分离式 FTQC 架构与 HINT 概览。](imgs/arxiv-2612-12161/intro.svg)

**图 1**：**（a）**分离式 FTQC 架构总览：计算子系统与存储子系统使用不同的硬件基底。由于硬件门延迟的差异，存储子系统比计算子系统慢 $1000\times$。**（b）**EIF 的贪心决策让存储开销主导了程序执行，这使 DA-FTQC 减速 $13.4\times$。**（c）**HINT 总览：HINT 用计算集合树（Compute Set Tree）找出多个计算密度高的决策，再把它们合并，得到兼具高计算密度与高 MLP 的新决策。

量子纠错（quantum error correction, QEC）仍是实现有用量子优势最被看好的路径，因为物理硬件错误率太高，无法可靠加速人们关心的应用 [^1] [^2] [^3] [^4] [^5] [^6]。QEC 码把大量易出错的物理量子比特编码进一个逻辑块，块内含一个或多个容错逻辑量子比特，从而保护程序信息 [^7] [^8] [^9] [^10]。用更多物理量子比特编码一个块，会增加冗余度、也就是 QEC 码的**码距**（code distance，$d$），从而压低逻辑错误率。对码块内物理量子比特的精细操控会改变驻留其上的逻辑量子比特的状态。这类逻辑操作以 $d$ 个纠错周期为粒度完成，所以一个操作的延迟随码距增大而增大。

FTQC 在程序执行过程中借助 QEC 保护程序信息。现代 FTQC 是**混合码**架构：计算子系统与存储子系统分开，各自实现不同的 QEC 码 [^11] [^12]。计算子系统用表面码实现，因为表面码上的计算直观且已被高度优化 [^13] [^5] [^14] [^15]。但距离为 $d$ 的表面码需要 $2d^{2}$ 个物理量子比特才能编码一个逻辑量子比特。由于表面码编码率差，混合码 FTQC 改用高编码率的 QLDPC 码来实现高容量存储子系统 [^16] [^17] [^18] [^9] [^19] [^20] [^21]。这类高编码率码在一个逻辑块内编码多个逻辑量子比特，效率比表面码高 $10\times$ 到 $100\times$。要注意，在这类码上做计算很困难 [^22]，所以它们只用于存放。程序执行期间，FTQC 通过对 QLDPC 码块做**加载**（load）与**存储**（store）操作，在计算子系统与存储子系统之间搬运程序量子比特。为简洁起见，本文所说的 FTQC 都指混合码 FTQC 架构。

**异构硬件的必要性：**许多有前景的应用有数百万个门、数百个量子比特，因此 FTQC 必须同时具备高指令吞吐与高容量。二者缺一，FTQC 相对经典计算机的实用价值就有限 [^23]。实现 FTQC 所选的硬件平台同时影响这两项。超导量子比特门延迟低，纠错周期短，有利于高指令吞吐 [^24] [^25]。但 QLDPC 码在超导平台上很难实现，因为它们需要稠密（6 度或 8 度）且非平面的连通性 [^9] [^21] [^26]。遗憾的是，现有的超导量子处理器实现错误率偏高，物理错误率在 1% 以上 [^27] [^28]。中性原子与离子阱量子比特支持全互连，因而很适合 QLDPC 码 [^29] [^30] [^31] [^32] [^33] [^34] [^11] [^35] [^19]。但中性原子与离子阱的门延迟很长，纠错周期因此很长，性能也就很低。同一批工作负载，超导量子比特数小时或数天就能跑完，这类系统要跑数月甚至数年 [^4] [^23] [^36] [^37] [^38] [^39] [^40] [^41]。

**分离式 FTQC：**至今没有任何单一硬件平台能同时提供高指令吞吐与高存储容量。鉴于这些限制，我们研究存储层次分离的 FTQC：计算子系统与存储子系统各自使用最适合它的硬件基底。图 1(a) 给出分离式存储层次 FTQC（**分离式 FTQC**，disaggregated FTQC，DA-FTQC）的总览。计算子系统用门延迟低的基底（例如超导）实现，以最大化指令吞吐；存储子系统用连通性稠密的基底（例如中性原子）实现，以便承载 QLDPC 码。这与传统计算机系统同构：片上高速存储器（SRAM）用于计算，片外高密度存储器（DRAM）用于存放。

**DA-FTQC 的使能技术正在变得可行：**构建 DA-FTQC 需要光学转导（transduction），在两个硬件基底之间分发物理 EPR 对。现有转导器的转换速率在 400Hz 到 2kHz 之间，美国政府和产业界都在积极资助转换速率高于 50kHz 的设计 [^42] [^43] [^44] [^45] [^46]。DA-FTQC 并不需要非常快的转导器：转导器只需快到跟得上存储子系统服务存储访问的速度即可。虽然我们建模的峰值物理 EPR 分发速率是 652.4Hz，但约 533Hz 就足以让分离式存储层次的性能饱和。要达到这样的端到端分发速率仍需更多研究，但我们预计这些进展会在未来几年内实现。

**DA-FTQC 的关键挑战：**构建 DA-FTQC 时最实质的实现挑战，是克服其高存储访问延迟。计算子系统与存储子系统的纠错周期速度差约 $1000\times$，因此一次发往存储子系统的加载，需要数万个计算周期才能完成。我们发现，由于存储访问延迟高，DA-FTQC 比既快又大容量的理想化 FTQC 慢 $13.4\times$。本文的目标就是消减访问分离式存储子系统带来的延迟开销。

**量子程序中的存储访问：**要对驻留在存储子系统中的程序量子比特做操作，必须先把这些程序量子比特加载进计算子系统。加载、存储这类存储访问，在编译期由编译器的**存储访问调度器**（memory access scheduler）插入到量子程序中。做指令调度时，编译器会尽可能用计算子系统内的程序量子比特完成计算指令（例如 $CX$、$T$）。最终这类指令会被用尽，要再往下调度指令，就必须操作当前驻留在存储子系统里的程序量子比特。于是编译器调用存储访问调度器，插入加载与存储，改变计算子系统的内容。我们把存储访问调度器的每一次调用称为一个**调度纪元**（scheduling epoch）。

据我们所知，此前所有工作都使用**最早指令优先**（Earliest Instruction First, EIF）调度器 [^11] [^12] [^47]。每个调度纪元里，EIF 只插入完成下一条待执行计算指令所需的最少存储访问。此前工作所描述的 EIF 不做任何前瞻，因此它的调度决策只由程序中最老的待执行指令决定。图 1(b) 展示了 EIF 的贪心调度决策对 DA-FTQC 性能的影响。在存储访问延迟很高的 DA-FTQC 上，我们的研究发现 EIF 会导致相对理想化 FTQC 的 $13.4\times$ 减速。

![图 2. 现代 FTQC 的组织方式与一次加载操作。](imgs/arxiv-2612-12161/ftqc_organization.svg)

**图 2**：**（a）**现代 FTQC 把数据组织成两部分：用表面码实现的计算子系统，以及用高编码率 QLDPC 码实现的存储子系统。**（b）**基于信用（credit）的量子存储子系统，把 EPR 对作为信用与程序量子比特一同存放在每个 QLDPC 码块中。当存储系统需要服务一次加载时，它用 LPU 消耗一个信用，把程序量子比特传态（teleport）进计算子系统。**（c）**一次加载操作所需的步骤。在存储块内，FTQC 用 LPU 在一个 EPR 量子比特与目标程序量子比特之间做 $XX$ 与 $ZZ$ 测量。这会把程序量子比特的状态传态到该 EPR 对中的另一个量子比特上，而后者位于计算子系统中。

**改进存储访问调度：**我们的目标是设计一个存储访问调度器，缓解由存储访问延迟造成的减速。我们的分析显示，EIF 在两个指标上都不足。第一，EIF 编译出的程序**计算密度**（compute intensity, CI）低，即计算指令与存储指令之比低。计算密度刻画了程序做了多少"有用的功"：越高越好。第二，在每个调度纪元中，EIF 只调度少量存储访问，因此 EIF 编译出的程序**存储级并行**（memory-level parallelism, MLP）低，而 MLP 即并发访问存储的数量 [^48]。MLP 越高，FTQC 越能通过并行发起多次访问来摊薄延迟。

为此，我们提出**高密度**（High-Intensity, HINT）存储访问调度器，在计算密度与存储级并行之间取得平衡。图 1(c) 是 HINT 的总览。HINT 检视数千条待执行指令，用它们构建一个名为**计算集合树**（Compute Set Tree, CST）的数据结构。CST 的每个节点对应 HINT 的一个可能调度决策。CST 建好后，HINT 合并（coalesce）CST 节点，得到高 MLP 的调度决策。最后，HINT 按计算密度与 MLP 给所有决策打分，选取得分最高的决策。相比 EIF，HINT 把计算密度与 MLP 分别提高 $7.4\times$ 与 $2.2\times$，把 DA-FTQC 的减速压到仅 $1.8\times$，弥合了 DA-FTQC 与理想化 FTQC 之间 $93.7\%$ 的性能差距。

**贡献：**本文的贡献如下：

1. 据我们所知，这是第一项研究分离式量子存储中存储瓶颈的工作。

2. 我们指出，DA-FTQC 的首要瓶颈不是微波—光转导产生物理 EPR 的速率，而是高存储访问延迟。

3. 我们指出，针对计算密度做优化，是摊薄存储相关开销的关键。

4. 我们提出高密度（HINT）调度器，它同时从计算密度与存储级并行两方面优化访存流。

## II 背景与动机

### II-A 量子纠错（QEC）入门

QEC 码把多个物理量子比特编码进一个逻辑块，块内含一个或多个逻辑量子比特。这些物理量子比特分为两类：**数据量子比特**（data qubit）承载程序信息，**校验量子比特**（parity qubit）检测数据量子比特上的错误。校验量子比特在**校正子提取**（syndrome extraction）中使用：执行一段物理量子线路，让数据量子比特与校验量子比特纠缠。校正子提取结束时测量校验量子比特，得到一个比特串，称为**校正子**（syndrome）。一般地，QEC 码能执行操作的速率由校正子提取的速率决定。因此，一次校正子提取就构成一个**纠错周期**。

### II-B 容错量子计算

本文研究容错量子计算机（FTQC）：它用 QEC 在程序执行过程中保护程序信息免受错误影响。图 2(a) 给出 FTQC 的高层架构。FTQC 主要用表面码做计算，因为表面码上的计算已被充分理解 [^13] [^37] [^11] [^12]。诸如 $H$ 门与 $CX$ 门这样的量子门，可以用格面术（lattice surgery）操控表面码来实现 [^15] [^14]。然而表面码无法原生实现 $T$ 门，而有用的量子计算离不开 $T$ 门。执行一个 $T$ 门需要先制备**魔态**（magic state）：魔态是必须与程序量子比特纠缠才能完成 $T$ 门的逻辑量子比特 [^49] [^50]。高保真度的魔态由魔态工厂（magic state factory）持续运行培养（cultivation）与蒸馏（distillation）协议来产生。

距离为 $d$ 的表面码需要 $2d^{2}$ 个物理量子比特才能编码一个逻辑量子比特。对现实可用的码距（$d\geq 21$）来说，表面码的空间开销相当高（约每个逻辑量子比特 1K 个物理量子比特）。因此用表面码存放空闲的程序量子比特并不划算。FTQC 转而利用高编码率的量子低密度奇偶校验码（QLDPC）来存放空闲程序量子比特。QLDPC 码的存储效率比表面码高 $10\times$ 到 $100\times$，因为它在一个逻辑块内编码多个逻辑量子比特 [^16] [^17] [^18] [^9] [^19] [^20] [^21]。但 QLDPC 码块内的计算通常很困难 [^22]，因此 QLDPC 码常被当作主存使用 [^51] [^39]。QLDPC 码的族类很多，本文假定存储子系统用**双变量自行车码**（Bivariate Bicycle, BB）实现，因为 BB 码在此前工作中已被广泛研究 [^11] [^12] [^9] [^52] [^35]。

### II-C 单体式 FTQC 中的存储子系统

程序执行期间，程序量子比特可以在存储子系统中加载与存储。但由于不可克隆定理，量子信息不能被复制，加载与存储会破坏源存储位置。因此量子存储层次是**排他层次**（exclusive hierarchy）：任一时刻，一个程序量子比特只能出现在层次中的一层。为简洁起见，下文只讨论加载，存储所需的操作与之几乎完全相同。

历史上，从量子存储中加载需要让存储内的一个逻辑量子比特与存储外部的某个辅助量子比特（例如一个表面码量子比特）纠缠 [^53] [^54] [^9]。遗憾的是这种实现并不划算：表面码的路由争用会大幅推高存储访问延迟。现代存储子系统改用**基于信用**（credit-based）的方案 [^39]。在基于信用的存储系统中，只有存在可用"信用"时才能发起存储访问。在量子存储系统的语境下，这些信用就是逻辑 EPR 对：EPR 对中的一个量子比特驻留在 QLDPC 码块内，另一个驻留在计算子系统的缓冲区里。使用基于信用的量子存储系统的代价是，每个 QLDPC 码块都必须支持基本计算，即用**逻辑处理单元**（Logical Processing Unit, LPU）在码块内任意两个量子比特之间做成对的 $XX$ 与 $ZZ$ 测量 [^52] [^39] [^38]。

在基于信用的存储系统中初始化 EPR 对，需要在 QLDPC 码块内的一个 $\ket{+}$ 辅助量子比特与外部表面码的一个 $\ket{+}$ 辅助量子比特之间做一次 $ZZ$ 测量。这会把一对辅助量子比特变成一个 EPR 对（GHZ 态）。表面码那一侧的 EPR 量子比特被路由到计算子系统的缓冲区（即用串联表面码或其他存储器实现）。EPR 对（信用）的创建与 FTQC 进行计算是并发的。之后，FTQC 可能一次性消耗全部信用，发起一阵密集的存储访问。因此，只要已产出的 EPR 对足够多，基于信用的存储子系统就能提供很高的带宽。

EPR 对建立之后，FTQC 就可以消耗这个 EPR 对来完成一次加载或存储。图 2(c) 给出一次加载所涉操作的高层总览。首先，都驻留在 QLDPC 码块内的程序量子比特与 EPR 量子比特用 LPU 做联合 $XX$ 与 $ZZ$ 测量。这些测量把程序量子比特传态到该 EPR 对中另一个位于计算子系统的量子比特上。与此同时，原来的存储位置被破坏，随机塌缩为 $\ket{0}$ 或 $\ket{1}$；码块内的那个 EPR 量子比特也一样。

### II-D 单体式 FTQC 的局限

理想情况下，FTQC 应当同时具备高指令吞吐与高容量。但一个 FTQC 能否做到其中任何一项，取决于底层硬件平台。高指令吞吐一般要求低门延迟，因为纠错周期的长度与门延迟成正比。高容量要求用高效的 QEC 码（例如 QLDPC 码）来存放程序量子比特，但越高效的码一般要求越稠密的硬件连通性。

**超导量子比特的局限：**超导系统的门延迟低，在这类系统上表面码的校正子提取非常快（约 $1.1\mu$s）[^24] [^55]。但超导量子比特难以满足 QLDPC 码所需的稠密、非平面连通性。历史上，超导量子比特一直难以做到稠密（度大于 4）连通，因为频率碰撞与串扰会降低操作保真度 [^56] [^21] [^57]。此外，支持非平面连通性需要构建 3D 堆叠的量子处理器，用硅通孔（TSV）实现非平面耦合 [^58] [^52] [^9] [^59] [^60] [^26]。构建这类处理器需要在硬件设计上做出实质创新，而一些厂商对所需改动持犹豫态度 [^61]。

产业界与学术界近期都尝试制造 3D 堆叠处理器来实现 QLDPC 码，这些尝试恰好说明了实际困难：要把非保真度降到 0.1% 以下，才能用 QLDPC 码做实用纠错 [^52]。2025 年年中的一篇文章引用 IBM 工程师的说法：即使借助此前几轮 heavy-hexagon 架构所发现的硬件创新，Loon 处理器的错误率仍然比纠错所需高出一个数量级 [^28]。要把这些错误率降低一个数量级是很大的挑战，而且目前并不清楚按 IBM 的方案要达到 QEC 所需的低物理错误率有多难 [^52]。与此同时，2025 年的一项工作在具有 6 度连通性的超导量子处理器上演示了 BB 码，发现所研究的两种码的码块错误率都是 77% [^27][^f1]。该研究还发现，即使对泄漏错误与相关错误都做了后选择（post-selection），这两类错误仍会严重损害逻辑性能。

**中性原子与离子阱量子比特的局限：**中性原子与离子阱系统实际上支持全互连，因此 QLDPC 码的连通性要求不成问题。但这些平台的门外延迟很长。表 I 比较了不同工业厂商的超导、离子阱与中性原子量子处理器的门延迟。可以看到，离子阱器件的门延迟比 IBM 或 Google 系统中观察到的门延迟至少长 $1000\times$。中性原子的门延迟则因厂商而异：Quera 的门只比超导门稍慢，而 Atom Computing 的门与离子阱相当。但在这两类情况下，读出都要慢上百倍到上千倍。要注意，在离子阱与中性原子系统中，量子比特的移动（例如离子搬运或原子移动）同样耗时显著。例如在 Quera 对 $d=5$ 表面码的演示中 [^62]，校正子提取周期里的四个 CNOT 各耗时 $270$ns，但表面码片内的校验量子比特必须先移动到专门的读出区才能读出。这次移动要花 $200\mu$s，加上读出耗时 $500\mu$s，整个纠错周期约 $700\mu$s。相比之下，Google Willow 上的一个表面码周期是 $1.1\mu$s [^55]，因此 Quera 处理器上的纠错周期比 Google Willow 慢约 $637\times$。

**TABLE I：**硬件门延迟比较

| 厂商 | 单比特门 | 两比特门 | 读出 |
| --- | --- | --- | --- |
| IBM Heron | 40ns | 96ns | 1.5$\mu$s |
| Google Willow [^55] | 25ns | 34ns | 500ns |
| IonQ Forte | 110$\mu$s | 672$\mu$s | 未报告 |
| Oxford Ionics [^63] [^64] | 35$\mu$s | 226$\mu$s | 未报告 |
| Quera [^62] | 1$\mu$s | 270ns | 500$\mu$s |
| Atom Computing [^65] | 35$\mu$s | 260$\mu$s | 5ms |

离子阱与中性原子处理器固有的长纠错周期，不利于高指令吞吐。中性原子与离子阱 FTQC 上应用预计的运行时间是数月甚至数年，而同样的应用在超导 FTQC 上预计只需数小时或数天 [^4] [^36] [^23] [^38] [^40] [^41]。这些长运行时间限制了中性原子与离子阱 FTQC 在性能关键的商业应用上的效力。

### II-E 为什么应当分离

图 3 归纳了现有硬件平台的局限。用单一类型硬件构建 FTQC，要么受限于速度低，要么受限于容量小；而要比经典计算机提供实质优势，高速与大容量二者缺一不可 [^23]。鉴于单一硬件基底的局限，我们认为 FTQC 应当采用由两种不同硬件基底实现的分离式存储层次（DA-FTQC）。对计算子系统而言，最关键的要求是纠错周期要快，以实现高指令吞吐。因此门延迟低的硬件基底（例如超导量子比特）最适合计算子系统。超导量子比特的连通性较稀疏，限制了高编码率码的使用，但程序只需有一小部分存储留在计算子系统中，所以计算基底可以使用表面码。相反，对存储子系统而言，最关键的要求是容量，而容量需要高编码率的 QLDPC 码，进而需要稠密连通性。因此，原生支持全互连的中性原子或离子阱量子比特最适合存储子系统。

![图 3. 单体式与分离式 FTQC 的性能-容量格局。](imgs/arxiv-2612-12161/mono_vs_da.svg)

**图 3**：单体式 FTQC 在性能与容量两方面特征的高层总览。分离式 FTQC 有潜力同时提供高容量与高性能，但高存储访问延迟使其相对理想化系统减速 $13.4\times$。

### II-F DA-FTQC 中的转导

对 DA-FTQC 的存储子系统做加载与存储，需要借助光互连产生物理 EPR 对。这一分发过程先是让每个处理器上的一个物理量子比特与一个光子纠缠 [^66] [^67] [^68] [^69]。各处理器的光子经光互连传输到中间节点，在那里相互纠缠；中间节点以**宣告**（heralding）的方式测量这些光子。若宣告成功，各发送处理器上的物理量子比特就被投影到 Bell 态上，构成一个物理"EPR"对。这个物理 EPR 对是有噪声的，因此必须消耗多个物理对，通过纠缠蒸馏产出更少的逻辑 EPR 对 [^70] [^71]。由于 DA-FTQC 是用纠缠蒸馏（而非单体式 FTQC 中的码手术）来产生逻辑 EPR 对的，它只需很少改动就能支持基于信用的存储系统。但与单体式系统不同，纠缠蒸馏的速率限制了 DA-FTQC 的存储带宽。

物理 EPR 分发需要一个工作在光频段（THz）的中间节点。因此两种硬件平台都必须以合适的频率发送光子。超导量子比特工作在微波频段（GHz），所以发送光子的频率必须从微波转换到合适频段：这就是**微波—光转导**。中性原子与离子阱系统虽然工作在光频段，但也可能需要用转导器把光子转换到合适的频带 [^72] [^73]。转导速率（即转导器频率）决定 DA-FTQC 的物理 EPR 分发速率，而物理 EPR 分发速率又影响 DA-FTQC 蒸馏逻辑 EPR 对的速度、以及存储子系统的带宽。近期文献中的转导器转换速率在 400Hz 到 2kHz 之间 [^42] [^43]。转换损耗、光子损耗与不成功的宣告都会把有效的物理 EPR 分发速率压到转导器转换速率之下。

尽管有这些挑战，我们注意到以下几点有利因素。第一，转导器只需快得跟得上存储子系统服务加载的速度，就不会拖累性能。例如，基于中性原子的存储子系统完成一次加载约需 60ms [^35] [^74]。因此系统只需以几百赫兹的速率分发逻辑 EPR 对。在计入纠缠蒸馏的要求与应用存储带宽需求后，我们发现 652.4Hz 的峰值物理 EPR 分发速率就能提供足够的性能。也就是说，DA-FTQC 并不需要极高的 EPR 分发速率。第二，美国政府和量子产业界都在专门资助转导研究，尤其是微波—光转导 [^44] [^45] [^46]。基于这两点，我们相信在未来几年内实现足以支撑 DA-FTQC 的转导器是可能的。

### II-G 挑战：存储访问延迟

在计算与存储子系统使用同一硬件平台的单体式 FTQC 中，存储访问延迟相当小，因此存储访问不会成为程序执行的瓶颈。但在 DA-FTQC 中，由于较慢的存储子系统必须执行码手术操作才能把程序量子比特传态到计算子系统，一次加载要花数万个计算周期。如图 3 所示，高存储访问延迟使 DA-FTQC 比既快又大容量的理想化 FTQC 慢 $13.4\times$。这些减速限制了 DA-FTQC 的效力。

### II-H 目标

本文的目标是消减存储延迟对 DA-FTQC 性能的影响。我们研究编译器优化如何减少高存储访问延迟造成的减速。

## III 评测方法

我们的评测使用开源的 Quicksilver 编译器与模拟器（见 https://github.com/suhaskvittal/quicksilver）。本节介绍 Quicksilver 编译器与模拟器的要点，以及所评测的工作负载。

### III-A 编译器基础设施

我们的编译器支持 OpenQASM 2.0 的全部特性 [^75]，目标指令集包含 Clifford+$T$ 操作与存储操作。编译时，编译器先把所有门综合为 Clifford 门、旋转门或 Toffoli 门。旋转门用 Gridsynth 综合 [^76] [^77]，其序列再用门合并（gate coalescing）进一步优化 [^78]。最终调度用门消除（gate cancellation）优化。作为基线的存储访问调度器，是 qSIEVE 首次提出的贪心调度器 [^11]，HetEC 与 LSQCA 中也出现过类似形式 [^12] [^47]。我们把这一调度算法称为最早指令优先（EIF）。
### III-B 模拟基础设施

**TABLE II：**基线配置（DA-FTQC）

| **计算子系统** |  |
| --- | --- |
| 容量 | 16 个程序量子比特（$d=27$） |
| 校正子提取周期 | $1.2\mu$s [^55] |
| 每周期逻辑错误率 | $10^{-12}$ |
| 物理量子比特数 | 37.6k 个（含路由） |
| **存储子系统** |  |
| 每块容量 | 12（$[[576,12,24]]$） |
| 码块开销 | 1.2k 个物理量子比特 |
| 适配器开销 | 500 个物理量子比特 |
| 校正子提取周期 | 1.25ms [^35] |
| 每周期码块错误率 | $10^{-12}$ |
| 物理量子比特数 | 取决于程序规模 |
| **魔态制备** |  |
| 第一级 | $d=3$ 培养，52 个单元 [^49] |
| 第二级 | 15-to-1 蒸馏，4 个单元 [^50] |
| 物理量子比特数 | 136k 个 |
| 最大产生速率 | 55.6kHz |
| $T$ 门非保真度 | $10^{-12}$ |
| **纠缠蒸馏** |  |
| 第一级 | $[[4,2,2]]$，4 个单元 [^70] |
| 第二级 | $[[27,18,4]]$，2 个单元 [^70] |
| 物理量子比特数 | 95k 个 |
| 最大逻辑 EPR 产生速率 | 218.4Hz |
| 峰值物理 EPR 分发速率 | 652.4Hz |
| 逻辑 EPR 对非保真度 | $10^{-11}$ |

我们用编译器生成的二进制驱动一个周期级模拟器，对 FTQC 建模。模拟器详细建模了计算子系统、存储子系统、魔态制备与纠缠蒸馏，也建模了计算子系统内部的路由争用。它还用**规范固定码手术**（gauge-fixed surgery）建模 QLDPC 码手术 [^74] [^52]。表 II 描述了所评测 DA-FTQC 系统的高层配置。理想化基线用类似的配置，但存储子系统快 $1000\times$、不做纠缠蒸馏，并且在应用保真度比较中假定存储保真度完美。从概念上说，理想化基线反映的是计算与存储子系统都用超导量子比特实现的 FTQC。存储子系统中的每个码块是一个 $[[576,12,24]]$ 双变量自行车码，其码参数由同一码族中更小的码外推而来 [^9] [^11]。

### III-C 所评测的工作负载

我们用五个应用中的代表性区段做评测。其中两个是算法类负载（Shor [^1] [^79] 与 Grover [^80]）。其余三个是量子化学负载，用 Hamlib [^81] 中的分子哈密顿量做基态估计。表 III 列出所评测的基准。我们列出程序量子比特数、总指令数、$T$ 门占比（T%）以及 EIF 编译后程序中存储访问占比（M%）。我们还列出该负载在采用 EIF 的 DA-FTQC 上、相对理想化 FTQC 的减速比。所有评测对每个负载模拟 100M（一亿）条计算指令。性能用每秒千指令（Kilo-Instructions Per Second, KIPS）度量。

**TABLE III：**所评测的基准

| 工作负载 | 量子比特 | 总指令数 | T% | M% | 减速比 |
| --- | --- | --- | --- | --- | --- |
| beau_rsa256 | 514 | 662M | 95.1% | 0.4% | $2.7\times$ |
| grover_3sat | 1710 | 520M | 94.0% | 1.6% | $9.0\times$ |
| chromium | 121 | 510M | 87.8% | 7.6% | $63.8\times$ |
| ethylene | 241 | 532M | 94.9% | 2.1% | $17.3\times$ |
| hc3h2cn | 289 | 509M | 95.3% | 2.1% | $16.4\times$ |

### III-D 应用保真度

我们通过估计 FTQC 各组件的保真度来计算一个应用的保真度。由于我们评测的是较大程序中 100M（一亿）条指令的代表性区段，所有统计量（例如周期数）都要按程序中总指令数（列于表 III）缩放。

计算子系统的保真度一般由 $T$ 门数量与每个逻辑量子比特必须存活的周期数决定。要注意，格面术操作的逻辑错误率一般与存储实验相当或更低 [^82] [^83]。与此前工作一致，我们假定格面术操作带来的错误可以忽略 [^12] [^5] [^37] [^14]。因此计算子系统的保真度取决于：(1) 表面码片的逻辑错误率（$\varepsilon_{m}$），(2) 表面码纠错周期数（$C$），(3) 表面码片数（$N$），(4) 魔态的非保真度（$\varepsilon_{T}$），(5) 消耗的魔态数（$T$）。式 (1) 给出计算保真度 $F_{compute}$ 的表达式。

$$
F_{compute}=(1-\varepsilon_{m})^{N\times C}(1-\varepsilon_{T})^{T} \tag{1}
$$

存储子系统的保真度计算类似，但码手术与平移自同构（shift automorphism）的非保真度相当高 [^12] [^52] [^74]。因此存储子系统的保真度取决于：(1) BB 码块的码块错误率（$\varepsilon_{m}$），(2) BB 码纠错周期数（$C$），(3) BB 码块数（$N$），(4) 码手术操作的错误率（$\varepsilon_{S}\approx 100\varepsilon_{m}$ [^74] [^52]），(5) 码手术次数（$S$），(6) 平移自同构的错误率（$\varepsilon_{A}\approx 10\varepsilon_{m}$ [^74] [^52]），(7) 平移自同构的次数（$A$）。式 (2) 给出存储子系统保真度 $F_{memory}$ 的计算方式。

$$
F_{memory}=(1-\varepsilon_{m})^{N\times C}(1-\varepsilon_{S})^{S}(1-\varepsilon_{A})^{A} \tag{2}
$$

最后，由于 DA-FTQC 使用纠缠蒸馏，传态程序量子比特也会引入错误。给定传态次数（$N$，等于加载与存储的次数）与每个逻辑 EPR 对的非保真度（$\varepsilon_{epr}$），纠缠蒸馏的保真度为 $F_{ed}=(1-\varepsilon_{epr})^{N}$。于是整个应用的保真度可估计为 $F_{compute}$、$F_{memory}$ 与 $F_{ed}$ 三者之积。

## IV 存储访问调度

做指令调度时，编译器会尽可能只使用计算子系统内的量子比特来安排计算操作（例如 $CX$ 门）。一条指令只有在它的全部操作数都驻留在计算子系统中时才可调度。一旦再没有指令可调度，编译器就只能通过加载当前位于存储子系统的程序量子比特来推进。于是编译器调用它的存储访问调度器；后者分析程序中剩余指令，并插入加载与存储指令，相应地改变计算子系统的内容。存储访问调度器的每一次调用称为一个**调度纪元**。一旦调度器把它的加载与存储指令提交到指令调度中，这个调度纪元便结束。

图 4 给出存储访问调度的一个基本例子。如图所示，编译器已在计算子系统的程序量子比特上调度了指令 **A** 到 **C**。但它无法调度 **D**（cx q2, q3），因为 $q3$ 位于存储子系统而不在计算子系统。于是编译器调用存储访问调度器，后者加载 $q3$ 并存储 $q0$。现在 $q3$ 已在计算子系统中，编译器就能调度 **D** 了。

![图 4. 存储访问调度示例。](imgs/arxiv-2612-12161/mem_access_scheduling.svg)

**图 4**：存储访问调度的例子。由于 **D** 的一个量子比特（$q3$）不在计算子系统中，编译器在 **C** 之后调用调度器，必须把它加载进来。

### IV-A 存储访问调度的度量

我们讨论两个刻画编译器指令调度的度量：计算密度与存储级并行。计算密度是计算量与存储访问量之比，类似于刻画经典处理器的**算术密度**（arithmetic intensity）。计算密度越高越好，因为它说明 FTQC 花在从存储取量子比特上的时间更少。

然而仅凭计算密度不足以预测程序性能。在每个存储访问阶段，DA-FTQC 都要在存储上等待数万个周期。因此在这段停顿期内，并发发起多次访问比单次孤立访问更高效，能帮助摊薄存储相关的停顿。这就是最大化**存储级并行**（并发存储访问数）的思想。存储级并行传统上用来量化乱序处理器一次能管理的未完成存储访问数量 [^48]。存储级并行越高，程序性能一般越好，但可用的存储带宽会限制加速幅度。

计算密度与存储级并行是两个正交的度量，因此不存在客观办法去量化一个调度决策有多"好"。这就是存储访问调度的根本挑战。

### IV-B 最早指令优先（EIF）

此前工作使用一种我们称为**最早指令优先**（Earliest Instruction First, EIF）的策略 [^11] [^12]。每个调度纪元中，EIF 先汇总所有依赖都已调度完毕的指令，也就是程序中最老的未调度指令。EIF 从中选出调度所需加载次数最少的那条指令，并相应地插入存储访问。若两条指令所需加载相同，EIF 选择那条作用在计算子系统内已有量子比特上的指令来打破平局。EIF 重复这一过程，直到所有指令都被处理完，或者计算子系统内的所有量子比特都被某条可调度指令占用。要注意，EIF 不做任何前瞻，因此不考虑其调度决策对后续指令的影响。

图 5 给出了一个加法器电路的 6 量子比特例子上的 EIF 调度过程。初始时计算子系统包含 $q0$、$q1$、$q2$ 与 $q3$。下两条可调度指令是 **A**（cx q0, q5）与 **B**（cx q1, q4），两者都需要加载。于是 EIF 加载 $q4$ 与 $q5$，并存储 $q2$ 与 $q3$。随后编译器可以调度 **A** 与 **B**。下一条可调度指令是 **C**（cx q0, q2），EIF 因此加载 $q2$ 并存储 $q4$。再下一条是 **D**（ccx q5, q2, q0），但由于所有量子比特都在计算子系统中，不需要任何存储访问。对 **E**（cx q1, q0），EIF 同样不做任何操作。最后，对 **F**（ccx q0, q4, q1），EIF 加载 $q4$ 并存储 $q5$。编译这个例子，EIF 一共需要 4 次加载。

![图 5. EIF 调度决策示例。](imgs/arxiv-2612-12161/eif_example.svg)

**图 5**：在一个 6 量子比特加法器电路的一部分上做 EIF 调度的例子。左边是原始未编译的电路，右边是 EIF 插入的 ld 与 st 指令。注意 $q0$ 到 $q3$（加粗）原本就在计算子系统中。

### IV-C EIF 的局限

在图 5 的例子中可以看到，EIF 在第一个调度纪元（针对 **A** 与 **B**）的决策是次优的。请注意对 $q4$ 的加载只被 **B** 用到，而 $q4$ 下一次被用到要等到 **F**，那时才能被调度。EIF 为了给 **C** 加载 $q2$，必须先存掉 $q4$。既然 $q4$ 在后续指令中很少用到，EIF 本应推迟对 $q4$ 的加载（从而推迟 **B**）；而且只有 **E** 依赖 **B**，推迟 **B** 并不会阻塞 **C** 或 **D**。

平均而言，EIF 的计算密度只有 128.1，而 DA-FTQC 的存储访问延迟是数万个周期，所以这个值相当低。同时它的存储级并行只有 3.7，无法有效摊薄存储访问延迟。图 6 进一步给出各评测负载执行期间停顿的构成。平均而言，95.4% 的周期是孤立的存储相关停顿，其他来源的停顿占 1.4% 的周期，只有 3.2% 的周期完全没有停顿。

![图 6. EIF 编译程序的停顿构成。](imgs/arxiv-2612-12161/v6_eif_stall_breakdown.svg)

**图 6**：EIF 编译程序中停顿的构成。平均而言，孤立的存储争用停顿占 95.4% 的周期；其他来源的停顿（孤立 EPR 停顿、孤立工厂停顿与非孤立停顿）占 1.4% 的周期；3.2% 的周期没有停顿。

![图 7. CST 的构建与合并。](imgs/arxiv-2612-12161/hint_example_updated.svg)

**图 7**：**（a）**CST 初始化过程。计算子系统中的量子比特初始化为 $M=0$（不需要加载），存储子系统中的量子比特初始化为 $M=1$（需要加载）。**（b）**HINT 读入一条单量子比特指令（h q0），随后找到包含 $q0$ 的最高节点，把它的 $C$ 值加一。**（c）**HINT 读入一条两量子比特指令（cx q0, q1），找到分别包含 $q0$ 与 $q1$ 的最高节点，然后创建一个父节点，合并这两个节点的内容。**（d）**CST 建好之后，HINT 会合并独立的（互不相交的）CST 节点，找出高 MLP 的决策。这些决策用式 (3) 中的 MCI 度量来评价。

**EIF-LA：前瞻能帮上 EIF 吗？**可以想见，EIF 的次优贪心决策可以用存储访问调度中的前瞻（lookahead）策略来缓解。为此我们开发了 EIF 的一个扩展——**EIF-LA**（EIF with Lookahead），并研究其性能。EIF-LA 的前瞻策略会逐出前瞻窗口内最远才会被用到的量子比特。我们的研究发现，EIF-LA 把 EIF 的计算密度从 128.1 提高到 582.9。但 EIF-LA 并未改善存储级并行，因此存储相关停顿依然很高。研究发现 EIF-LA 在 DA-FTQC 上仍造成 $4.3\times$ 的减速，幅度依然不小。

## V HINT：设计

本节提出**高密度**（High-Intensity, HINT）存储访问调度器。每个调度纪元中，HINT 按图 7(a)–(c) 所示的步骤构建 CST，CST 的每个节点是一个可能的调度决策。CST 建好后，HINT 通过合并不相交的节点（如图 7(d) 所示）产生额外的、高 MLP 的决策。HINT 的最终决策从 CST 节点与合并后产生的决策中选取。以下各小节详述 HINT 的工作过程。
### V-A 计算集合树的结构

每个 CST 节点含三个字段。第一，一个程序量子比特集合 $Q$。第二，仅用 $Q$ 内的程序量子比特就能执行的计算指令数量 $C$。第三，把量子比特从存储子系统搬进计算子系统所需的加载次数 $M$。因此 $C/M$ 对应该节点的计算密度。为简洁起见，对节点 $x$，我们用 $Q(x)$、$C(x)$、$M(x)$ 指代它的各个字段。节点还可以被**冻结**（frozen），表示它既不能再被修改，也不能再获得父节点。HINT 用冻结来保证 CST 中只含有合法的调度决策。

### V-B 阶段 1：构建计算集合树

调度纪元开始时，HINT 把 CST 初始化为：每个程序量子比特各对应一个节点，如图 7(a) 所示。如果某个程序量子比特不在计算子系统中，它的节点的 $M$ 值就设为 $1$，因为需要加载。CST 初始化完成后，HINT 依次扫描接下来 256 层待执行的计算指令，对每条被扫到的计算指令更新 CST；具体更新方式取决于指令类型。

**单量子比特指令：**若 HINT 读到作用在量子比特 $q$ 上的单量子比特指令，它就在 CST 中找出满足 $q\in Q(x)$ 的最高节点 $x$。若 $x$ 未被冻结，HINT 就把 $C(x)$ 加一。图 7(b) 展示了 HINT 针对指令 h q0 更新 CST 节点的过程。

**多量子比特指令：**若 HINT 读到作用在量子比特 $q_{1},...,q_{n}$ 上的多量子比特指令，它为每个量子比特 $q_{1},...,q_{n}$ 找出对应的最高节点 $x_{1},...,x_{k}$。注意 $k\leq n$，因为多个量子比特可能共享同一个节点。若 $x_{1},...,x_{k}$ 中有任何一个已被冻结，则它们现在全部被冻结。否则，HINT 创建一个新节点 $y$：

- $Q(y)=\bigcup_{i=1}^{i=k}Q(x_{i})$

- $C(y)=1+\sum_{i=1}^{i=k}C(x_{i})$

- $M(y)=\sum_{i=1}^{i=k}M(x_{i})$

接着 HINT 检查 $|Q(y)|$ 是否超出计算子系统的容量。若是，则 $y$ 不是合法的调度决策，于是 $x_{1},...,x_{k}$ 全部冻结；否则把 $y$ 作为 $x_{1},...,x_{k}$ 的父节点加入，$y$ 成为包含 $q_{1},...,q_{n}$ 的最高节点。图 7(c) 展示了 HINT 针对指令 cx q0, q1 更新 CST 的过程。

### V-C 阶段 2：合并 CST 节点

计算密度最高的 CST 节点未必有最高的存储级并行。我们可以把程序量子比特集合（$Q$）互不相交的节点配对、也就是**合并**（coalesce），来提高每个 CST 节点的存储级并行，如图 7(d) 所示。由于每个节点作用在不同的程序量子比特集合上，各节点的存储相关停顿不仅会相互重叠（存储级并行更高），各节点的计算也会并行执行。我们把这样形成的决策称为**合并决策**（coalesced decision）。

然而，用计算密度给合并决策打分是不够的：合并决策的计算密度必然低于构成它的某个 CST 节点。原因在于计算密度不区分串行与并行的存储访问，无法体现 MLP 隐藏延迟的好处。为此我们提出**MLP 修正计算密度**（MLP-adjusted Compute Intensity, MCI）度量，用来给一对节点 $x$ 与 $y$ 打分，如式 (3) 所示。CI 与 MCI 的主要区别在于分母：MCI 取 $M(x)$ 与 $M(y)$ 的最大值而非二者之和。取最大值反映了这样一个事实：$x$ 与 $y$ 的存储访问是并行发生的，因此实际暴露出来的存储访问延迟取决于 $x$ 与 $y$ 中访问次数更多的那一个。

$$
MCI(x,y)=\frac{C(x)+C(y)}{\max(M(x),M(y))} \tag{3}
$$

下面说明 HINT 如何产生合并决策。对每个节点 $x$，HINT 搜索一个不相交的节点 $y$，使得 $Q(x)\cup Q(y)$ 不超出计算子系统容量、且 $MCI(x,y)$ 最大。在此过程中 HINT 不考虑平凡节点（$|Q(y)|=1$）。

### V-D 最终的调度决策

配对完 CST 节点后，HINT 找出计算密度（$CI=C/M$）最高的 CST 节点（$a^{*}$），以及 $MCI$ 最高的一对节点（$b^{*}$）。若 $CI(a^{*})\geq MCI(b^{*})$，HINT 选 $a^{*}$；否则选 $b^{*}$。

设最终决策为 $x^{*}$。那么对 $Q(x^{*})$ 中每个尚不在计算子系统的 $q$，HINT 必须选出一个**牺牲者**量子比特 $v$ 存回存储子系统（因为存储层次是排他的）。任何不在 $Q(x^{*})$ 内、却驻留在计算子系统的 $q$ 都是候选牺牲者。HINT 选取与 $Q(x^{*})$ 中量子比特交互最少的 $v$。确定每一对 $(q,v)$ 后，HINT 为每个 $q$ 插入加载、为每个 $v$ 插入存储。

### V-E HINT：示例

图 8 给出 HINT 在与图 5 相同的 6 量子比特加法器例子上的调度决策。HINT 只在两个调度纪元里做决策：第一个纪元存储 $q3$、加载 $q5$；第二个纪元存储 $q5$、加载 $q4$。本节解释这两个纪元中 HINT 的决策。为简单起见，这个例子不做节点合并。

![图 8. HINT 调度决策示例。](imgs/arxiv-2612-12161/hint_example.svg)

**图 8**：在一个 6 量子比特加法器电路的一部分上做 HINT 调度的例子。左边是原始未编译的电路，右边是 HINT 插入的 ld 与 st 指令。

![图 9. 两个调度纪元的 CST。](imgs/arxiv-2612-12161/hint_first_scheduling_epoch.svg)

**图 9**：对应图 8 中各调度纪元的 CST。两个子图中的 CST 都是倒置的，因此图的顶部对应 CST 的叶节点。**（a）**第一个调度纪元的 CST。节点 **X** 对应 EIF 在同一纪元的决策。HINT 选择计算密度最高的节点 **Y** 来调度。**（b）**第二个调度纪元的 CST。HINT 选择计算密度最高的节点 **Z** 来调度。

**第一个调度纪元：**第一个调度纪元的 CST 见图 9(a)。HINT 用程序中的全部计算指令（**E** 与 **F** 会冻结 CST，除外）构建 CST，发现包含 $q0$、$q2$ 与 $q5$ 的节点 **Y** 计算密度最高（3）。由于 $q0$ 与 $q2$ 已在计算子系统中，只需加载 $q5$，因此存储 $q3$。

**第二个调度纪元：**图 9(b) 是第二个调度纪元的 CST。在此 CST 中，HINT 发现包含 $q0$、$q1$ 与 $q4$ 的节点 **Z** 计算密度最高。由于 $q0$ 与 $q1$ 已在计算子系统中，只需加载 $q4$，并把 $q5$ 作为牺牲者存储出去。

**与 EIF 的对比：**由于 EIF 不用后续指令来指导决策，它会更早地调度对 $q4$ 的加载。图 9(a) 中的节点 **X** 正对应 EIF 加载 $q4$ 的决策。如图所示，这个决策只得到次优的计算密度（$1$）。在这个例子上，EIF 在编译过程中插入了 4 次加载；HINT 只插入 2 次，因为它在调度时会权衡后续指令，并针对计算密度做优化。
### V-F HINT：复杂度分析

本节分析 HINT 的时间复杂度。

**构建 CST：**设 HINT 的前瞻深度为 $L$，输入量子程序有 $N$ 个量子比特。每个 DAG 层最多 $N$ 条指令，因此构建 CST 时 HINT 最多处理 $NL$ 条指令。接下来考虑每条指令更新 CST 的复杂度。对指令中的每个量子比特操作数 $q$，HINT 必须找出 CST 中包含 $q$ 的最高节点。这一步用查表实现（每个量子比特一个表项），代价为 $O(1)$。又因为在我们指令集中指令作用的量子比特数有界（受 Toffoli 门限制最多三个），每次 CST 更新都是 $O(1)$ 操作。因此 CST 构建的总复杂度为 $O(NL)$。

**合并 CST 节点：**设计算子系统的容量为 $K$。不失一般性，考虑一个 CST 节点 $x$。合并时 HINT 要搜索满足 $|Q(x)|+|Q(y)|\leq K$ 的节点 $y$。我们来数这类节点 $y$ 的个数。令 $m=|Q(y)|$。由于给定大小的节点互不相交，$|Q|=m$ 的节点至多 $N/m$ 个。于是被评估的节点 $y$ 的总数可用 $N/2+N/3+\cdots+N/K$ 界住，其渐近式为 $O(N\lg(K))$。最后，CST 中的节点数为 $O(N)$，因此合并的复杂度为 $O(N^{2}\lg(K))$。

**总体复杂度：**HINT 的最后一步是在 $a^{*}$ 与 $b^{*}$ 之间选一个决策，这是 $O(1)$，因为这两个候选可分别在构建 CST 与合并时算出。所以 HINT 的总体复杂度（每个调度纪元）为 $O(NL+N^{2}\lg(K))$。

## VI 结果

本节比较 EIF 与 HINT 的性能，同时也与带前瞻的 EIF（EIF-LA）对比：EIF-LA 的前瞻深度与 HINT 相同（256 层），并逐出下一次使用最远的量子比特。

### VI-A 对指令吞吐的影响

图 10 给出采用 EIF、EIF-LA 与 HINT 的 DA-FTQC 相对既快又大容量的理想化 FTQC 的减速比。EIF 造成 $13.4\times$ 的减速，EIF-LA 造成 $4.3\times$ 的减速，HINT 把 DA-FTQC 的减速降到 $1.8\times$。

![图 10. 三种策略的减速比。](imgs/arxiv-2612-12161/v6_hint_slowdown.svg)

**图 10**：采用 EIF、EIF-LA 与 HINT 的 DA-FTQC 相对理想化 FTQC 的减速比，越低越好。EIF 与 EIF-LA 的减速比分别为 $13.4\times$ 与 $4.3\times$，HINT 把减速比降到 $1.8\times$。

HINT 优于 EIF 与 EIF-LA，是因为它的计算密度与 MLP 都更高。表 IV 给出全部评测程序上 EIF、EIF-LA 与 HINT 的 CI 与 MLP。平均而言，EIF、EIF-LA 与 HINT 的计算密度分别为 128.1、582.9 与 948.1，也就是说 HINT 把计算密度分别提高了 $7.4\times$ 与 $1.6\times$。三者的平均 MLP 分别为 3.7、3.6 与 8.0，HINT 相对两个版本的 EIF 把 MLP 提高 $2.2\times$。MLP 的收益在量子化学基准（chromium、ethylene 与 hc3h2cn）上体现得最清楚：在这些基准上，EIF-LA 的计算密度与 HINT 相当甚至更高，但由于 HINT 大幅提升 MLP，研究发现 HINT 在每个这样的基准上都比 EIF-LA 好约 $2\times$。

**TABLE IV：**计算密度（CI）与存储级并行（MLP）

| 基准 | EIF |  | EIF-LA |  | HINT |  |
| --- | --- | --- | --- | --- | --- | --- |
|  | CI | MLP | CI | MLP | CI | MLP |
| beau_rsa256 | 387.2 | 7.1 | 425.4 | 6.9 | 1405.3 | 8.3 |
| grover_3sat | 92.1 | 7.8 | 94.4 | 8.2 | 1008.3 | 11.7 |
| chromium | 19.1 | 1.1 | 60.6 | 1.1 | 49.7 | 5.4 |
| ethylene | 68.9 | 1.1 | 1085.9 | 1.0 | 1074.4 | 7.4 |
| hc3h2cn | 73.1 | 1.1 | 1248.0 | 1.0 | 1203.1 | 7.1 |
| 均值 | 128.1 | 3.7 | 582.9 | 3.6 | 948.1 | 8.0 |

我们进一步分析 HINT 如何减少程序执行期间的存储相关停顿与 EPR 相关停顿。图 11 给出有停顿的计算周期占比，含孤立与非孤立两类。孤立的存储相关停顿、逻辑 EPR 停顿与魔态制备停顿分别占周期的 35.0%、0.01% 与 8.5%，非孤立停顿占 1.7% 的周期。最后，54.7% 的周期完全没有停顿。

![图 11. HINT 编译程序的停顿构成。](imgs/arxiv-2612-12161/v6_hint_stall_breakdown.svg)

**图 11**：HINT 编译程序中停顿的构成。平均而言，孤立的存储争用停顿、逻辑 EPR 产出不足与魔态产出不足分别占 35.0%、0.01% 与 8.5% 的周期；非孤立停顿占 1.7% 的周期；54.7% 的周期没有停顿。

### VI-B 计算子系统容量的影响

表 V 给出计算子系统容量从 8 到 64 个程序量子比特时 EIF 与 HINT 的减速比。如图所示，容量为 8、16、32、48、64 时，EIF 的减速比分别为 $14.8\times$、$13.4\times$、$11.6\times$、$10.2\times$、$8.5\times$；EIF-LA 的为 $6.0\times$、$4.3\times$、$2.4\times$、$2.1\times$、$2.0\times$；HINT 的为 $2.8\times$、$1.8\times$、$1.1\times$、$1.1\times$、$1.1\times$。可以看到 HINT 在所有容量下都显著优于 EIF 与 EIF-LA。我们还观察到，到 48 个量子比特为止，HINT 弥合的性能差距一直在增大；到 64 个量子比特时弥合比例略有下降，从 94.7% 降到 92.4%。

**TABLE V：**不同计算子系统容量下的减速比

| 策略 | 8Q | 16Q | 32Q | 48Q | 64Q |
| --- | --- | --- | --- | --- | --- |
| EIF | 14.8x | 13.4x | 11.6x | 10.2x | 8.5x |
| EIF-LA | 6.0x | 4.3x | 2.4x | 2.1x | 2.0x |
| HINT | 2.8x | 1.8x | 1.1x | 1.1x | 1.1x |
| 弥合差距比例 | 63.4% | 76.2% | 91.0% | 94.7% | 92.4% |

### VI-C 对应用保真度的影响

图 12 比较了 EIF、EIF-LA、HINT 与理想化基线（假定存储保真度完美）的应用保真度。如图所示，在全部应用上 EIF、EIF-LA、HINT 与理想基线的平均保真度分别为 0.871、0.966、0.982 与 0.989。也就是说，HINT 相对此前工作带来了保真度提升。HINT 的平均保真度与理想化基线相差不到一个百分点，其最低保真度为 chromium 上的 0.959。

![图 12. 各策略的应用保真度。](imgs/arxiv-2612-12161/v6_hint_fidelity.svg)

**图 12**：EIF、EIF-LA、HINT 与理想化基线（存储保真度完美）的应用保真度，越高越好。EIF、EIF-LA、HINT 与理想基线的平均保真度分别为 0.871、0.966、0.982 与 0.989。

### VI-D 敏感性：EPR 产出

表 VI 给出不同纠缠蒸馏占用下 EIF、EIF-LA 与 HINT 的减速比，基准是 16 量子比特参考 DA-FTQC（$1\times$），它用 95k 个量子比特做纠缠蒸馏。如图所示，预算相对基线系统为 $1\times$、$2\times$、$4\times$、$8\times$ 时，EIF 的减速比分别为 $13.4\times$、$13.0\times$、$13.0\times$、$13.0\times$；EIF-LA 为 $4.3\times$、$4.2\times$、$4.2\times$、$4.2\times$；HINT 为 $1.8\times$、$1.8\times$、$1.8\times$、$1.8\times$。我们还评测了一个没有 EPR 产出停顿的"完美"系统，其上 EIF、EIF-LA 与 HINT 的减速比分别为 $13.0\times$、$4.2\times$、$1.8\times$。值得注意的是，采用基线纠缠蒸馏占用（$1\times$）的 HINT，优于采用完美纠缠蒸馏的 EIF 与 EIF-LA。蒸馏预算翻倍只能让 EIF 与 EIF-LA 略有改善，而 HINT 的减速比变化不到 1%；继续增加预算带来的改善可以忽略。纠缠蒸馏速率与存储访问速率共同限制存储子系统的带宽；预算更高时，存储访问延迟就成了唯一的限制因素。

**TABLE VI：**不同纠缠蒸馏预算下的减速比

| 策略 | 1x | 2x | 4x | 8x | 完美 |
| --- | --- | --- | --- | --- | --- |
| EIF | 13.4x | 13.0x | 13.0x | 13.0x | 13.0x |
| EIF-LA | 4.3x | 4.2x | 4.2x | 4.2x | 4.2x |
| HINT | 1.8x | 1.8x | 1.8x | 1.8x | 1.8x |

### VI-E 敏感性：前瞻深度的影响

默认情况下 HINT 的前瞻深度是 256 层 DAG。本节研究 HINT 在不同前瞻深度下在编译延迟、计算密度与存储级并行三方面的权衡，并给出 EIF 与 EIF-LA 的结果作为参照。该敏感性实验使用基线的 16 量子比特计算子系统。

![图 13. 前瞻深度的影响。](imgs/arxiv-2612-12161/v6_hint_lookahead_study.svg)

**图 13**：（上）EIF-LA 与 HINT 在不同前瞻深度下的编译延迟，同时列出 EIF 的平均编译延迟 66.4s 作为参照。（中）EIF-LA 与 HINT 在不同前瞻深度下的计算密度，同时列出 EIF 的平均计算密度 128.1 作为参照。（下）EIF-LA 与 HINT 在不同前瞻深度下的存储级并行；EIF 的平均 MLP 为 3.7。

**对编译延迟的影响。**图 13（上）给出前瞻深度对编译延迟的影响。HINT 的最小平均编译延迟为 77.6s，出现在前瞻深度 $32$ 处：深度更低时需要更多调度纪元，深度更高时每个调度纪元的代价更大。

在我们评测所用的前瞻深度 256 处，HINT 与 EIF-LA 的平均编译延迟分别为 91.0s 与 221.1s，分别比 EIF 慢 $1.4\times$ 与 $3.3\times$。考虑到 HINT 相对 EIF 的加速，我们认为这点编译延迟的增加是可以接受的。

**对计算密度的影响。**图 13（中）给出前瞻深度对计算密度的影响。可以看到，到前瞻深度 256 时 HINT 的计算密度已接近饱和，达到 948.1；相邻的 128 与 512 深度上分别为 911.1 与 947.2。EIF 与 EIF-LA（深度 256）的计算密度分别为 128.1 与 582.9，因此 HINT 把计算密度分别提高了 $7.4\times$ 与 $1.6\times$。

**对存储级并行的影响。**图 13（下）给出前瞻深度对 MLP 的影响。EIF-LA 的 MLP 不随前瞻深度变化，因为它在前瞻更深时只是选出更好的逐出候选。相反，HINT 的 MLP 随前瞻深度增加而稳定上升；在前瞻深度 256 处，HINT 的平均 MLP 为 8.0。

## VII 相关工作

我们把本工作与此前研究 FTQC 存储系统或异构性的工作做对比。

### VII-A 关于 FTQC 存储子系统的研究

据我们所知，第一项研究计算与存储子系统分离的 FTQC 性能的工作是 **qSIEVE** [^11]（qSIEVE 的预印本最早出现于 2023 年 [^53]）。qSIEVE 主要研究中性原子平台上 BB 码的校正子提取调度，同时也提出了 EIF 存储访问调度器。**HetEC** 研究超导平台上计算与存储子系统分离的 FTQC [^12]，据我们所知它用 EIF（或 EIF 的变体）来调度存储访问。qSIEVE 与 HetEC 都是探索性研究，比较带存储层次的 FTQC 与计算子系统极大（只有表面码）的 FTQC 在性能与存储开销上的差异。本文同样研究带存储层次的 FTQC，但关键区别在于：qSIEVE 与 HetEC 研究的是**单体式** FTQC，其中存储访问延迟并不限制性能；我们研究的则是**存储层次分离**的 FTQC，其中高存储访问延迟会造成减速。

### VII-B 其他 FTQC 存储架构

近期工作提出了**串联表面码**（yoked surface codes），作为高编码率 QLDPC 码之外的另一种存储架构 [^61]。串联表面码把中等码距的表面码（例如 $d=13$）与高编码率码（不是 QLDPC 码）级联，以缓解表面码效率低的问题。串联表面码不需要改动现有超导量子处理器，但只能把编码率提高约 $3\times$，而高编码率 QLDPC 码能提高 $10\times$ 以上。把串联表面码作为 FTQC 存储子系统的基础，其效力还有一些未解问题，例如未测量的 yoke 校验会阻塞刚加载的程序量子比特上的非 Clifford 操作 [^84]。本文研究的分离式存储层次用高编码率 QLDPC 码实现高容量存储子系统，但我们预期结果可以推广到用串联表面码等其他架构实现的存储层次。

### VII-C 量子计算机中的异构性

单体式架构的局限——无论是硬件基底上的单体、QEC 码上的单体，还是其他特征上的单体——多年来一直受到关注。**HetArch** 研究了超导量子处理器中"快而相干时间短"与"慢而相干时间长"两类量子比特的好处，发现异构微架构能显著降低逻辑量子比特的错误率 [^85]。**虚拟化逻辑量子比特**（Virtualized Logical Qubits）就是这类异构架构的一个例子 [^86]。前文提到的 **HetEC** 研究在同一 FTQC 中同时使用表面码与 QLDPC 码的好处 [^12]。分离式 FTQC 是同一系统中硬件层与 QEC 层异构的又一个例子。我们识别出分离式存储层次中的性能瓶颈，并提出缓解这些瓶颈的策略。
## VIII 讨论

**DA-FTQC 研究的时效性：**量子计算中最紧迫的问题是 FTQC 的设计，它关系到能否实现有用的量子优势。多数厂商有着相同的目标：造出大规模的单体式 FTQC。遗憾的是，每种硬件平台都有不理想的特性，例如门延迟高或连通性受限 [^87] [^11] [^56] [^57] [^39] [^51]。分离式 FTQC（DA-FTQC）是另一条路径，旨在化解现有硬件平台在存储与指令吞吐上的约束。鉴于产业界与政府的兴趣上升，DA-FTQC 的研究正当其时。美国政府正在大力资助衔接多种硬件基底的系统研究 [^46]。近期 Google 也成立了中性原子部门，说明产业界对分离可能存在兴趣 [^88]。

**超导量子比特上的 QLDPC 码：**专门用超导量子比特实现双变量自行车码，是备受关注的目标 [^52] [^27] [^28]；如本文所述，达成这一目标存在显著挑战。不过，即使这类系统最终落地，它们仍能从分离中获益：中性原子系统可以实现比双变量自行车码效率高 $10\times$ 以上的 QLDPC 码 [^39]。本文研究的是用表面码实现的计算子系统，但未来的 DA-FTQC 也可能在计算与存储子系统中使用编码率不同的 QLDPC 码。我们研究的是"高存储访问延迟"这一通用问题，相信我们的贡献可以迁移到全 QLDPC 的分离式存储层次上。

## IX 结论

本文研究存储层次分离的 FTQC，即分离式 FTQC（DA-FTQC）。DA-FTQC 用有利于高指令吞吐的快基底实现计算子系统，用能实现高容量的稠密连通基底实现存储子系统。但 DA-FTQC 受限于存储子系统的低速，由此产生很高的存储访问延迟（数千到数万个周期）。我们的研究发现，DA-FTQC 比既高性能又大容量的理想化 FTQC 慢 $13.4\times$。

我们的观察是：这一 $13.4\times$ 的减速源自次优的存储访问调度。现有编译器并不直接针对计算密度或存储级并行（MLP）这类能减少存储相关开销的度量做优化。为此我们提出**高密度**（HINT）存储访问调度器，它优化访存流的计算密度与 MLP。HINT 产生多个计算密度与 MLP 各不相同的调度决策，再对这些决策打分，选取得分最高者。相对 EIF，HINT 把计算密度与 MLP 分别提高 $7.4\times$ 与 $2.2\times$，从而把 DA-FTQC 的减速降到 $1.8\times$。

## 附录 A. 补充研究

论文被接收之后，我们又开发了一些存储密集型很强的基准，包括 Gidney 2025 年在 RSA 2048 上的因式分解实现 [^37] 以及量子化（qubitization）线路。图 14 给出采用 EIF-LA 与 HINT 的 DA-FTQC 在这些基准上相对理想化基线的减速。这些评测使用 64 的计算子系统容量，因为我们发现更低的容量给不出有意义的结果。如图所示，EIF-LA 与 HINT 的几何平均减速分别为 $10.2\times$ 与 $3.5\times$。

![图 14. 存储密集型负载上的减速。](imgs/arxiv-2612-12161/v6_memory_intensive_a64_hint_slowdown.svg)

**图 14**：在 64 量子比特计算子系统下，存储密集型负载相对理想化基线的减速，越低越好。

这些结果指出了两个未来研究方向。第一，这些研究表明 HINT 在编译阶段仍有相当大的改进空间。第二，我们对 gidney_rsa2048 与 hc3h2cn_q_sel 的分析显示，这些基准会反复地从存储子系统流式加载程序量子比特，从而限制性能。这一问题的一个可能解法，是把本文研究的两级层次扩展为三级层次，中间加一层工作方式类似预取缓冲区的存储层 [^f2]。这个预取缓冲区将与计算子系统位于同一硬件基底上。

然而，分离使多级存储层次的设计变得复杂。存储子系统的带宽会从根本上限制任何预取器的性能：若可用于预取的带宽不足，高延迟访问就无法避免。因此理想的是高带宽的存储子系统。提高存储子系统带宽有两条路。第一，可以在码块内或跨码块做 Pauli 乘积测量的辅助系统上做增强，改用并行码手术 [^90] [^91]，但这会带来额外的 $O(B\lg B)$ 物理量子比特开销。第二，存储子系统也可以改用更小、存储效率更低的码块，从而获得更多"码块级"并行，但这样的架构比使用更大、存储效率更高的码块的架构要多用物理量子比特。因此存储带宽与存储容量之间存在固有的权衡。我们认为这一张力揭示了未来工作中一片肥沃的研究空间，因为这里看来"没有免费的午餐"。

## 参考文献

[^1]: P. W. Shor (1999) Polynomial-time algorithms for prime factorization and discrete logarithms on a quantum computer. SIAM review.

[^2]: I. D. Kivlichan, C. Gidney, D. W. Berry, N. Wiebe, J. McClean, W. Sun, Z. Jiang, N. Rubin, A. Fowler, A. n. Aspuru-Guzik, H. Neven, and R. Babbush (2020) Improved fault-tolerant quantum simulation of condensed-phase correlated electrons via trotterization. Quantum 4, pp. 296. External Links: Document

[^3]: A. M. Childs, D. Maslov, Y. Nam, N. J. Ross, and Y. Su (2018) Toward the first quantum simulation with quantum speedup. Proceedings of the National Academy of Sciences 115 (38), pp. 9456–9461. External Links: Document

[^4]: M. Reiher, N. Wiebe, K. M. Svore, D. Wecker, and M. Troyer (2017) Elucidating reaction mechanisms on quantum computers. Proceedings of the National Academy of Sciences 114 (29), pp. 7555–7560. External Links: Document, Link, https://www.pnas.org/doi/pdf/10.1073/pnas.1619152114

[^5]: C. Gidney and M. Ekerå (2021) How to factor 2048 bit RSA integers in 8 hours using 20 million noisy qubits. Quantum 5, pp. 433. External Links: Document

[^6]: J. Lee, D. W. Berry, C. Gidney, W. J. Huggins, J. R. McClean, N. Wiebe, and R. Babbush (2021) Even more efficient quantum computations of chemistry through tensor hypercontraction. PRX Quantum 2 (3). External Links: Document

[^7]: P. W. Shor (1995) Scheme for reducing decoherence in quantum computer memory. Physical review A 52 (4), pp. R2493.

[^8]: E. Dennis, A. Kitaev, A. Landahl, and J. Preskill (2002) Topological quantum memory. Journal of Mathematical Physics 43 (9), pp. 4452–4505. External Links: ISSN 1089-7658, Link, Document

[^9]: S. Bravyi, A. W. Cross, J. M. Gambetta, D. Maslov, P. Rall, and T. J. Yoder (2023) High-threshold and low-overhead fault-tolerant quantum memory. arXiv preprint arXiv:2308.07915.

[^10]: A. R. Calderbank and P. W. Shor (1996) Good quantum error-correcting codes exist. Physical Review A 54 (2), pp. 1098.

[^11]: J. Viszlai, W. Yang, S. Lin, J. Liu, N. Nottingham, J. Baker, and F. Chong (2026) QSIEVE: efficient qldpc memory via systolic movement in atom arrays. ACM Transactions on Quantum Computing 7 (2), pp. 1–26.

[^12]: S. Stein, S. Xu, A. W. Cross, T. J. Yoder, A. Javadi-Abhari, C. Liu, K. Liu, Z. Zhou, C. Guinn, Y. Ding, et al. (2025) HetEC: architectures for heterogeneous quantum error correction codes. In Proceedings of the 30th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2, pp. 515–528.

[^13]: A. G. Fowler, M. Mariantoni, J. M. Martinis, and A. N. Cleland (2012) Surface codes: towards practical large-scale quantum computation. Physical Review A 86 (3), pp. 032324.

[^14]: D. Litinski (2019) A game of surface codes: large-scale quantum computing with lattice surgery. Quantum 3, pp. 128.

[^15]: D. Horsman, A. G. Fowler, S. Devitt, and R. Van Meter (2012) Surface code quantum computing by lattice surgery. New Journal of Physics 14 (12), pp. 123011.

[^16]: J. Tillich and G. Zémor (2013) Quantum ldpc codes with positive rate and minimum distance proportional to the square root of the blocklength. IEEE Transactions on Information Theory 60 (2), pp. 1193–1202.

[^17]: N. P. Breuckmann and J. N. Eberhardt (2021) Balanced product quantum codes. IEEE Transactions on Information Theory 67 (10), pp. 6653–6674.

[^18]: O. Higgott and N. P. Breuckmann (2023) Constructions and performance of hyperbolic and semi-hyperbolic floquet codes. arXiv preprint arXiv:2308.03750.

[^19]: M. Ye and N. Delfosse (2025) Quantum error correction for long chains of trapped ions. arXiv preprint arXiv:2503.22071.

[^20]: A. Leverrier, J. Tillich, and G. Zémor (2015) Quantum expander codes. In 2015 IEEE 56th Annual Symposium on Foundations of Computer Science, pp. 810–824.

[^21]: S. Vittal, A. Javadi-Abhari, A. W. Cross, L. S. Bishop, and M. Qureshi (2024) Flag-proxy networks: overcoming the architectural, scheduling and decoding obstacles of quantum ldpc codes. In 2024 57th IEEE/ACM International Symposium on Microarchitecture (MICRO), pp. 718–734.

[^22]: A. Krishna and G. Zémor (2025) Tradeoffs on the volume of fault-tolerant circuits. arXiv preprint arXiv:2510.03057.

[^23]: S. McArdle, A. M. Dalzell, A. Kubica, and F. G. Brandão (2025) The fast for the curious: how to accelerate fault-tolerant quantum applications. arXiv preprint arXiv:2510.26078.

[^24]: Google Quantum AI (Accessed: June 19, 2021) Quantum computer datasheet. Note: https://quantumai.google/hardware/datasheet/weber.pdf

[^25]: M. Steffen, J. Chow, S. Sheldon, and D. McClure (2022) IBM quantum’s highest performant system, yet. IBM. External Links: Link

[^26]: M. A. Tremblay, N. Delfosse, and M. E. Beverland (2022) Constant-overhead quantum error correction with thin planar connectivity. Physical Review Letters 129 (5), pp. 050504.

[^27]: K. Wang, Z. Lu, C. Zhang, G. Liu, J. Chen, Y. Wang, Y. Wu, S. Xu, X. Zhu, F. Jin, et al. (2026) Demonstration of low-overhead quantum error correction codes. Nature Physics, pp. 1–7.

[^28]: E. Gent (2025)IBM tackles new approach to quantum error correction(Website) External Links: Link

[^29]: T. Patel, D. Silver, and D. Tiwari (2022) Geyser: a compilation framework for quantum computing with neutral atoms. In Proceedings of the 49th Annual International Symposium on Computer Architecture, pp. 383–395.

[^30]: D. B. Tan, D. Bluvstein, M. D. Lukin, and J. Cong (2024) Compiling quantum circuits for dynamically field-programmable neutral atoms array processors. Quantum 8, pp. 1281.

[^31]: P. Murali, D. M. Debroy, K. R. Brown, and M. Martonosi (2020) Architecting noisy intermediate-scale trapped ion quantum computers. In 2020 ACM/IEEE 47th Annual International Symposium on Computer Architecture (ISCA), pp. 529–542.

[^32]: J. M. Pino, J. M. Dreiling, C. Figgatt, J. P. Gaebler, S. A. Moses, C. Baldwin, M. Foss-Feig, D. Hayes, K. Mayer, C. Ryan-Anderson, et al. (2020) Demonstration of the qccd trapped-ion quantum computer architecture. arXiv preprint arXiv:2003.01293, pp. 28–29.

[^33]: S. Khan, S. Vittal, K. Brown, and J. Baker (2025) Moveless: minimizing qec overhead on qccds via versatile execution and low excess shuttling. In Proceedings of the IEEE International Conference on Quantum Computing and Engineering (QCE ’25), Albuquerque, NM, USA. External Links: Link

[^34]: S. Jones and P. Murali (2026) Architecting scalable trapped ion quantum computers using surface codes. In Proceedings of the 31st International Conference on Architectural Support for Programming Languages and Operating Systems (ASPLOS ’26), Pittsburgh, USA. Note: To appear External Links: Link

[^35]: C. Poole, T. Graham, M. Perlin, M. Otten, and M. Saffman (2025) Architecture for fast implementation of quantum low-density parity-check codes with optimized rydberg gates. Physical Review A 111 (2), pp. 022433.

[^36]: R. Ismail, I. Chen, C. Zhao, R. Weiss, F. Liu, H. Zhou, S. Wang, A. Sornborger, and M. Kornjača (2025) Transversal star architecture for megaquop-scale quantum simulation with neutral atoms. arXiv preprint arXiv:2509.18294.

[^37]: C. Gidney (2025) How to factor 2048 bit rsa integers with less than a million noisy qubits. arXiv preprint arXiv:2505.15917.

[^38]: P. Webster, L. Berent, O. Chandra, E. T. Hockings, N. Baspin, F. Thomsen, S. C. Smith, and L. Z. Cohen (2026) The pinnacle architecture: reducing the cost of breaking rsa-2048 to 100 000 physical qubits using quantum ldpc codes. arXiv preprint arXiv:2602.11457.

[^39]: M. Cain, Q. Xu, R. King, L. R. Picard, H. Levine, M. Endres, J. Preskill, H. Huang, and D. Bluvstein (2026) Shor’s algorithm is possible with as few as 10,000 reconfigurable atomic qubits. arXiv preprint arXiv:2603.28627.

[^40]: R. Babbush, A. Zalcman, C. Gidney, M. Broughton, T. Khattar, H. Neven, T. Bergamaschi, J. Drake, and D. Boneh (2026) Securing elliptic curve cryptocurrencies against quantum vulnerabilities: resource estimates and mitigations. arXiv preprint arXiv:2603.28846.

[^41]: T. Häner, F. Tripier, J. Young, M. Naehrig, A. Maksymov, S. Alam, D. Maslov, M. Parrott, Y. de Sereville, J. Sullivan, M. Webster, N. Delfosse, J. Gamble, and M. Roetteler (2026) Computing 256-bit elliptic curve discrete logarithms in 26 days on a fault-tolerant trapped-ion quantum computer with 20,000 qubits. External Links: 2609.05625, Link

[^42]: H. Zhao, W. D. Chen, A. Kejriwal, and M. Mirhosseini (2024) Quantum-enabled continuous microwave-to-optics frequency conversion. arXiv preprint arXiv:2406.02704.

[^43]: M. Xu, C. Li, Y. Xu, and H. X. Tang (2024) Light-induced microwave noise in superconducting microwave-optical transducers. Physical Review Applied 21 (1), pp. 014022.

[^44]: IBM and Cisco (2025) IBM and Cisco Announce Plans to Build a Network of Large-Scale, Fault-Tolerant Quantum Computers. Note: IBM Newsroom Press Releasehttps://newsroom.ibm.com/2025-11-20-ibm-and-cisco-announce-plans-to-build-a-network-of-large-scale,-fault-tolerant-quantum-computers

[^45]: Cisco Research and IBM (2026) Cisco/IBM RFP – Microwave to Optical Transduction for Quantum Computing Interconnect. Note: Invitation Code: RFP-26-05 External Links: Link

[^46]: Defense Advanced Research Projects Agency (DARPA) (2025) Heterogeneous Architectures for Quantum (HARQ). Note: Program Solicitation DARPA-PS-25-31, Microsystems Technology OfficeProgram Manager: Justin Cohen. Proposers Day: August 8, 2025. https://www.darpa.mil/research/programs/heterogeneous-architectures-for-quantum

[^47]: T. Kobori, Y. Suzuki, Y. Ueno, T. Tanimoto, S. Todo, and Y. Tokunaga (2025) Lsqca: resource-efficient load/store architecture for limited-scale fault-tolerant quantum computing. In 2025 IEEE International Symposium on High Performance Computer Architecture (HPCA), pp. 304–320.

[^48]: M. K. Qureshi, D. N. Lynch, O. Mutlu, and Y. N. Patt (2006) A case for mlp-aware cache replacement. ACM SIGARCH Computer Architecture News 34 (2), pp. 167–178.

[^49]: C. Gidney, N. Shutty, and C. Jones (2024) Magic state cultivation: growing t states as cheap as cnot gates. arXiv preprint arXiv:2409.17595.

[^50]: D. Litinski (2019) Magic state distillation: not as costly as you think. Quantum 3, pp. 205.

[^51]: Q. Xu, J. P. Bonilla Ataides, C. A. Pattison, N. Raveendran, D. Bluvstein, J. Wurtz, B. Vasić, M. D. Lukin, L. Jiang, and H. Zhou (2024) Constant-overhead fault-tolerant quantum computation with reconfigurable atom arrays. Nature Physics 20 (7), pp. 1084–1090.

[^52]: T. J. Yoder, E. Schoute, P. Rall, E. Pritchett, J. M. Gambetta, A. W. Cross, M. Carroll, and M. E. Beverland (2025) Tour de gross: a modular quantum computer based on bivariate bicycle codes. arXiv preprint arXiv:2506.03094.

[^53]: J. Viszlai, W. Yang, S. F. Lin, J. Liu, N. Nottingham, J. M. Baker, and F. T. Chong (2023) Matching generalized-bicycle codes to neutral atoms for low-overhead fault-tolerance. arXiv preprint arXiv:2311.16980.

[^54]: L. Z. Cohen, I. H. Kim, S. D. Bartlett, and B. J. Brown (2022) Low-overhead fault-tolerant quantum computing using long-range connectivity. Science Advances 8 (20), pp. eabn1717.

[^55]: R. Acharya, L. Aghababaie-Beni, I. Aleiner, T. I. Andersen, M. Ansmann, F. Arute, K. Arya, A. Asfaw, N. Astrakhantsev, J. Atalaya, et al. (2024) Quantum error correction below the surface code threshold. arXiv preprint arXiv:2408.13687.

[^56]: G. Li, A. Wu, Y. Shi, A. Javadi-Abhari, Y. Ding, and Y. Xie (2021) On the co-design of quantum software and hardware. In Proceedings of the Eight Annual ACM International Conference on Nanoscale Computing and Communication, pp. 1–7.

[^57]: P. Murali, D. C. McKay, M. Martonosi, and A. Javadi-Abhari (2020) Software mitigation of crosstalk on noisy intermediate-scale quantum computers. In ASPLOS,

[^58]: D. W. Yost, M. E. Schwartz, J. Mallek, D. Rosenberg, C. Stull, J. L. Yoder, G. Calusine, M. Cook, R. Das, A. L. Day, et al. (2020) Solid-state qubits integrated with superconducting through-silicon vias. npj Quantum Information 6 (1), pp. 59.

[^59]: D. Rosenberg, D. Kim, R. Das, D. Yost, S. Gustavsson, D. Hover, P. Krantz, A. Melville, L. Racz, G. Samach, et al. (2017) 3D integrated superconducting qubits. npj quantum information 3 (1), pp. 42.

[^60]: T. Mayer, H. Bender, S. Lang, Z. Luo, J. Weber, C. M. Guizan, C. Dhieb, D. Zahn, L. Schwarzenbach, W. Hell, et al. (2025) 3D-integrated superconducting qubits: cmos-compatible, wafer-scale processing for flip-chip architectures. arXiv preprint arXiv:2505.04337.

[^61]: C. Gidney, M. Newman, P. Brooks, and C. Jones (2023) Yoked surface codes. arXiv preprint arXiv:2312.04522.

[^62]: D. Bluvstein, A. A. Geim, S. H. Li, S. J. Evered, J. P. Bonilla Ataides, G. Baranes, A. Gu, T. Manovitz, M. Xu, M. Kalinowski, et al. (2025) A fault-tolerant neutral-atom architecture for universal quantum computation. Nature, pp. 1–3.

[^63]: M. C. Smith, A. D. Leu, K. Miyanishi, M. F. Gely, and D. M. Lucas (2025) Single-qubit gates with errors at the ${10}^{-7}$ level. Phys. Rev. Lett. 134, pp. 230601. External Links: Document, Link

[^64]: A. Hughes, R. Srinivas, C. Löschnauer, H. Knaack, R. Matt, C. Ballance, M. Malinowski, T. Harty, and R. Sutherland (2025) Trapped-ion two-qubit gates with $>$99.99% fidelity without ground-state cooling. arXiv preprint arXiv:2510.17286.

[^65]: J. Muniz, M. Stone, D. Stack, M. Jaffe, J. Kindem, L. Wadleigh, E. Zalys-Geller, X. Zhang, C. Chen, M. Norcia, et al. (2025) High-fidelity universal gates in the 171 yb ground-state nuclear-spin qubit. PRX Quantum 6 (2), pp. 020334.

[^66]: H. Shapourian, E. Kaur, T. Sewell, J. Zhao, M. Kilzer, R. Kompella, and R. Nejabati (2025) Quantum data center infrastructures: a scalable architectural design perspective. arXiv preprint arXiv:2501.05598.

[^67]: J. Zhao, Y. Xu, X. Lu, E. Kaur, M. Kilzer, R. Kompella, R. W. Boyd, and R. Nejabati (2025) Scalable mhz-rate entanglement distribution in low-latency quantum networks interconnecting heterogeneous quantum processors. arXiv preprint arXiv:2504.05567.

[^68]: J. Zhao, Y. Xu, H. Shapourian, X. Lu, E. Kaur, M. Kilzer, R. Kompella, R. Boyd, and R. Nejabati (2025) Quantum network with mhz entanglement distribution and ghz reconfigurability. In Quantum 2.0, pp. QW3A–20.

[^69]: H. Zhang, Y. Xu, H. Hu, K. Yin, H. Shapourian, J. Zhao, R. R. Kompella, R. Nejabati, and Y. Ding (2025) SwitchQNet: optimizing distributed quantum computing for quantum data centers with switch networks. In Proceedings of the 52nd Annual International Symposium on Computer Architecture, pp. 1449–1463.

[^70]: C. Pattison, G. Baranes, J. P. Bonilla Ataides, M. D. Lukin, and H. Zhou (2025) Constant-rate entanglement distillation for fast quantum interconnects. In Proceedings of the 52nd Annual International Symposium on Computer Architecture, pp. 257–270.

[^71]: J. Ang, G. Carini, Y. Chen, I. Chuang, M. Demarco, S. Economou, A. Eickbusch, A. Faraon, K. Fu, S. Girvin, et al. (2024) Arquin: architectures for multinode superconducting quantum computers. ACM Transactions on Quantum Computing 5 (3), pp. 1–59.

[^72]: IonQ (2024) IonQ demonstrates remote ion–ion entanglement, a significant milestone in photonic interconnects. Note: IonQ press release / blogDescribes collection of photons from separate trap wells and photon-mediated entanglement / networking steps. External Links: Link

[^73]: S. Saha, M. Shalaev, J. O’Reilly, I. Goetting, G. Toh, A. Kalakuntla, Y. Yu, and C. Monroe (2025) High-fidelity remote entanglement of trapped atoms mediated by time-bin photons. Nature Communications 16 (1), pp. 2533.

[^74]: A. W. Cross, Z. He, P. J. Rall, and T. J. Yoder (2024) Improved qldpc surgery: logical measurements and bridging codes. arXiv preprint arXiv:2407.18393.

[^75]: A. W. Cross, L. S. Bishop, J. A. Smolin, and J. M. Gambetta (2017) Open quantum assembly language. arXiv preprint arXiv:1707.03429.

[^76]: N. J. Ross and P. Selinger (2014) Optimal ancilla-free clifford+ t approximation of z-rotations. arXiv preprint arXiv:1403.2975.

[^77]: Pacific Northwest National Laboratory (2025) NWQEC: a toolkit for fault-tolerant quantum circuit transpilation and t-count optimization. Note: GitHub repository, accessed 2025-11-04 External Links: Link

[^78]: M. Wang, C. Liu, S. Stein, Y. Ding, P. Das, P. J. Nair, and A. Li (2024) Optimizing ftqc programs through qec transpiler and architecture codesign. arXiv preprint arXiv:2412.15434.

[^79]: S. Beauregard (2002) Circuit for shor’s algorithm using 2n+ 3 qubits. arXiv preprint quant-ph/0205095.

[^80]: L. K. Grover (1996) A fast quantum mechanical algorithm for database search. In Proceedings of the twenty-eighth annual ACM symposium on Theory of computing, pp. 212–219.

[^81]: N. P. Sawaya, D. Marti-Dafcik, Y. Ho, D. P. Tabor, D. E. B. Neira, A. B. Magann, S. Premaratne, P. Dubey, A. Matsuura, N. Bishop, et al. (2024) HamLib: a library of hamiltonians for benchmarking quantum algorithms and hardware. Quantum 8, pp. 1559.

[^82]: C. Gidney (2022) Stability experiments: the overlooked dual of memory experiments. Quantum 6, pp. 786.

[^83]: R. Harper, C. Lainé, E. Hockings, C. McLauchlan, G. M. Nixon, B. J. Brown, and S. D. Bartlett (2025) Characterising the failure mechanisms of error-corrected quantum logic gates. arXiv preprint arXiv:2504.07258.

[^84]: C. Gidney (2026)When and why wait for a yoke check before s gate corrections? https://quantumcomputing.stackexchange.com/questions/45972/when-and-why-wait-for-a-yoke-check-before-s-gate-corrections(Website) External Links: Link

[^85]: S. Stein, S. Sussman, T. Tomesh, C. Guinn, E. Tureci, S. F. Lin, W. Tang, J. Ang, S. Chakram, A. Li, et al. (2023) Hetarch: heterogeneous microarchitectures for superconducting quantum systems. In Proceedings of the 56th Annual IEEE/ACM International Symposium on Microarchitecture, pp. 539–554.

[^86]: C. Duckering, J. M. Baker, D. I. Schuster, and F. T. Chong (2020) Virtualized logical qubits: a 2.5 d architecture for error-corrected quantum computing. In 2020 53rd Annual IEEE/ACM International Symposium on Microarchitecture (MICRO), pp. 173–185.

[^87]: C. N. Mude, L. Phuttitarn, S. Maurya, K. Sinha, M. Saffman, and S. Tannu (2025) Enabling fast and accurate neutral atom readout through image denoising. arXiv preprint arXiv:2510.25982.

[^88]: H. Neven (2026) Building Superconducting and Neutral Atom Quantum Computers. Google. Note: Google Blog External Links: Link

[^89]: G. S. Mamak, S. Vittal, K. Dubey, K. N. Smith, and M. K. Qureshi (2026) Trident: efficient load verification for yoked surface codes using a three-level memory hierarchy. arXiv preprint arXiv:2610.32152. External Links: Link

[^90]: A. Cowtan, Z. He, D. J. Williamson, and T. J. Yoder (2026) Parallel logical measurements via quantum code surgery. PRX Quantum 7, pp. 020325. External Links: Document

[^91]: T. Zhou, B. Gu, J. Eisert, and C. Zhao (2026) Parallel algebraic surgery for qLDPC codes with constant shuttling depth. arXiv preprint arXiv:2609.39874. External Links: Link


## 脚注

[^f1]: 尽管作者报告的是"每周期每量子比特的逻辑错误率"，但这个指标容易误导：块内的逻辑错误是相关的，因此正确的指标是每 $d$ 个周期的错误率，在所评测的两种码上都约为 77%。

[^f2]: 这一想法在 Trident 中已有探索，该并行工作研究串联表面码中与存储相关的瓶颈 [^89]。
