---
title: "面向张量内核的可重定向编译：基于统一布局抽象"
sourceTitle: "Retargetable Compilation for Tensor Kernels via a Unified Layout Abstraction"
sourceUrl: "https://arxiv.org/html/2611.13741v1"
requestedUrl: "https://arxiv.org/abs/2611.13741"
sourceAuthor: "Likai Ma、Renze Chen、Tianqi Li、Yuhao Luo、Youwei Xiao、Size Zheng、Xiuhong Li、Yun Liang（北京大学；Xiuhong Li 兼属 Infinigence-AI）"
sourcePublishedAt: "2026-11-10"
author: "Likai Ma、Renze Chen、Tianqi Li、Yuhao Luo、Youwei Xiao、Size Zheng、Xiuhong Li、Yun Liang（北京大学；Xiuhong Li 兼属 Infinigence-AI）"
publishDate: "2026-11-10"
arxivId: "2611.13741"
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-translate refined（分析→翻译→复核→润色，全文逐段翻译）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-13"
tags:
  - 可重定向编译
  - 布局代数
  - 指令可见布局
  - 张量内核
  - 整数规划
  - e-graph
  - Hexagon NPU
  - 代码生成
pipelineRunId: "20261113-arxiv-2611-13741"
pipelineSource: "translate/20261113-arxiv-2611-13741/works-ready/arxiv-2611-13741-translation.md"
sourceFigureCount: 11
wordCount: 14844
---

# 面向张量内核的可重定向编译：基于统一布局抽象

**作者**：Likai Ma、Renze Chen、Tianqi Li、Yuhao Luo、Youwei Xiao、Size Zheng、Xiuhong Li、Yun Liang（北京大学；Xiuhong Li 兼属 Infinigence-AI）

**原文**：arXiv:2611.13741v1 [cs.PL]，2026-11-10

## 摘要

现代硬件加速器依靠专用指令以及被精细管理的内存层次结构来获取高性能。这类指令对其操作数施加严格的布局要求：张量片段存放在哪里、如何组织、以及并行单元如何访问它们。这种「指令可见的布局」对内核性能至关重要，因为它既决定指令能否正确执行，也决定它们会引发多少数据移动。然而，现有编译器要么把布局要求散落在手写程序与局部调度规则之中，要么只提供针对某一类目标后端的布局表示与转换。两条路线暴露出同一个抽象缺口：缺少一个能跨后端统一刻画指令布局要求的模型。

本文提出 Arknife——一个把指令可见布局当作一等指令语义的可重定向编译器。其核心思想是一种基于约束的布局代数：张量布局把逻辑轴映射到横跨并行层级与内存空间的硬件轴；指令操作数声明自己的布局要求，冲突由目标提供的修复（repair）消解；随后在整个程序范围内求解布局。与 ISA 相关的事实由目标侧的指令描述提供，而不是硬编码在编译器内部。重定向到新目标时，布局代数与求解器可原样复用，只需定义新目标的指令及其操作数要求。我们在 x86 CPU、Hexagon NPU 与 NVIDIA A100 GPU 上评估了 Arknife。在 A100 上 Arknife 与 cuBLAS 持平；在 x86 与 Hexagon 上，它分别比厂商优化库快 2.17× 与 3.78×，比可重定向编译器 MISAAL 快 5.08× 与 4.53×。

## 1. 引言

高性能机器学习系统越来越依赖专用硬件指令，例如张量核 MMA 操作、AVX-512 VNNI 以及 Hexagon HMX 矩阵指令（Weng et al., 2021; Feng et al., 2022; Zheng et al., 2022b）。要从这类指令中榨出高吞吐，必须协同专用计算单元、本地存储器、显式数据搬运以及硬件相关的并行执行方式。这份负担同时落在程序员和编译器身上。对程序员而言，手工调优代价高昂：一处布局失误就会得到错误结果，而手工优化又会限制设计空间（NVIDIA Corporation, 2026b; Hao et al., 2026）；把内核移植到架构不同的硬件上，意味着整项工作要从零再来一遍。可重定向编译器本可以把这份负担从程序员肩上卸下来，但编译器面对的是同一个结构性障碍：仅凭算术语义并不足以刻画一条指令对操作数的要求。能否正确执行，还取决于操作数驻留在哪里、其各维度如何组织、以及其元素如何分布到并行的硬件单元上。

因此，布局是一条指令可用接口的一部分；真正的挑战在于**全局地**满足这些指令布局要求，使数据通路上不出现多余的搬运和临时的转换。以一个 Hexagon 内核为例（Hao et al., 2026）：它要在三个内存空间之间混合使用 DMA 搬运、HVX 向量操作与 HMX 矩阵操作，每一类都施加各自不同的操作数布局。要把它们缝合成一条数据通路，就必须在各边界处做显式的布局转换。光是为此目的，该 ISA 就提供了十多个专用原语，覆盖寄存器转置（vshuff、vdeal）、元素位宽转换（vpack、vunpack）以及寄存器重塑（vcombine、vsplat、valign）。我们把这类以「在布局之间转换」为目的的指令称为**修复（repair）**。一个只检查算术等价性的编译器，可能选中了正确的指令，却仍然产出一条错误的、或充满修复指令的数据通路。

这些布局难题并不限于 Hexagon。在 CPU 与 GPU 上同样会出现——矩阵扩展指令和张量指令面对的是同一个底层问题（Feng et al., 2022; Wang et al., 2025; Apache TVM Community, 2026）。在带收尾（epilogue）的 GEMM 中，分块矩阵乘会把结果累加到 MMA 片段（fragment）里，而收尾阶段的归约却需要一个行主序视图来做轴对齐的访问；两者之间的边界就需要显式的布局转换。像 FlashAttention-2 的 Ampere 实现（Dao, 2023）这样手工调优的内核，是靠人手把这个转换写进去的。而一个全局布局求解器则可以系统地搜索相互兼容的布局。

现有系统分别处理了跨后端布局问题的不同侧面，但没有任何一个为可重定向编译提供统一的布局抽象。布局引导的张量 DSL 与调度系统（Feng et al., 2022; Wang et al., 2025; Apache TVM Community, 2026）把数据摆放变成程序或调度的一部分，于是移植内核时往往要为每个目标重新推导布局；而且布局一旦被指令拒绝，后果不止是性能损失，还包括正确性。基于合成（synthesis）的系统（Kothari et al., 2024; Noor et al., 2025）把布局决策搬进了编译器，但只在局部消解不匹配，因此可能留下一些本来靠全局布局选择就能消除的转换。CuTe 与 Linear Layouts（NVIDIA Corporation, 2026b; Zhou et al., 2026）这样的构造式布局代数可以推导具体布局之间的转换，但它们的转换依赖 GPU 专属 ISA 原语才能高效下沉；换到另一个 ISA 上，同样的构造可能根本没有高效的下沉方式，或者必须为目标重新推导一套合适的转换代数，而标量化之类的通用兜底方案可能贵上几个数量级。结果是，现有系统仍然难以同时做到「跨后端一致的编程方式」与「端到端的性能」。

为弥合这一缺口，我们提出 Arknife：一个面向张量内核的可重定向编译器，它建立在把布局视作待求解未知量的布局代数之上。我们用并行层次、内存空间与指令来刻画每个目标，并行索引与局部地址共同构成一个硬件坐标空间。张量布局是从逻辑轴因子到该空间的单射映射；而一条指令的操作数只声明一个**部分**映射，仅约束该指令所观察到的那些因子。于是，一个张量所有被绑定用途的要求会合取成一条累积约束，绑定是否合法就归结为这条约束是否可满足，而不再归结为「如何构造布局」。该约束系统与顺序无关、单调，并且局限于每条指令的边界，因此编译器可以在指令搜索的任意时刻用一个小的整数规划来判定可行性。不可满足的约束会暴露冲突，由目标提供的**修复**来消解；可满足的约束则给出全局选定的布局——转换被「布局选择」消除，而不是靠事后合成。

具体而言，布局可行性贯穿 Arknife 编译的每一个阶段，整个编译过程自然地分为两个阶段。第一阶段建立布局可行性：对每个算子，Arknife 枚举算术等价的候选目标指令，并以「该候选的操作数要求会引入多少修复」为代价，提交代价最小、且累积约束仍可满足的那一个；只要某个张量的多处用途之间仍存在冲突，就插入相应的目标侧修复，使得所得图中每条指令边界都是布局可行的。第二阶段在这个可行空间内部做优化：先用 e-graph 重写消除冗余修复，再由一个整数规划为剩余的轴映射赋值，在保持每条指令边界合法的前提下最大化布局偏好；选定的布局随后在分块、内存规划与代码生成中一路保持，直到生成内核。

布局代数与编译流水线合在一起，把布局兼容性从程序员的决定变成了编译器的决定。Arknife 从目标侧的指令描述中读取操作数要求，并在指令边界上检查它们。做重定向时，只需通过描述接口定义该目标的指令，而无需改动核心的布局代数或求解器。

本文的贡献如下：

- 我们提出一种与目标无关的布局代数，用来表达每条指令对其操作数布局提出了什么要求。把它移植到新的 ISA 上不需要新增任何代数变换。
- 我们提供了跨后端一致的编程接口，把指令可见的布局交给编译器处理。
- 我们构建了一个可重定向编译器，它通过 e-graph 重写消除冗余修复、执行全局布局求解，从而在异构后端上交付高性能算子。

我们在 x86 CPU、Qualcomm Hexagon NPU 与 NVIDIA A100 上评估 Arknife。与当前最先进的可重定向编译器 MISAAL（Noor et al., 2025）相比，Arknife 在 x86 与 Hexagon 基准上分别取得 5.08× 与 4.53× 的几何平均加速比；与 Hexagon 的厂商库 QNN（Qualcomm Technologies, Inc., 2026）相比取得 3.78× 加速。在 A100 的 FP16 多头注意力（MHA）上，它相对未融合的 PyTorch（Paszke et al., 2019）达到 5.04×；在 TF32 GEMM 上达到 cuBLAS（NVIDIA Corporation, 2026a）性能的 97%。

## 2. 背景与动机

### 2.1 加速器编译中的布局

一个张量内核依赖两类指令：计算指令与转换指令。计算指令在内存层次的某一层内部完成算术运算，并假定其操作数已经处于它可接受的位置：例如 `_mm512_dpbusd_epi32` 在寄存器内部对打包的字节组做乘加。转换指令则改变这种位置——或者在各层之间搬运数据，或者在层内重排数据：`_mm512_unpacklo_epi16` 把两个操作数的 16 位元素交错排列，`vshuff` 在 Hexagon 的向量寄存器内部交错字节。于是内核就是一串交织在一起的计算指令与转换指令，而转换到底落在链条的哪个位置，必须由程序员或编译器来决定。

这一决定并不容易，而且要求因后端而异。图 1 的 (a)–(c) 给出了同一个逻辑 GEMM 中 A 分块的三种摆放方式：在 x86 上，相邻元素被打包进同一个 ZMM 寄存器；在 Hexagon 上，各行成对交错地存放在 VTCM 中；在 A100 上，`ldmatrix` 把元素分散到各个 lane 与寄存器。每一种布局都是消费该操作数的指令强加的，并用它自己的词汇表达出来。我们把这种要求称为**指令可见布局（instruction-visible layout）**。它虽不出现在指令的算术语义里，却决定了该操作数是否合法。

这类要求可能比「整轴排序」更细。图 1(d) 完整给出了 HMX 消费一块 32×32 FP16 分块时所要求的顺序，由内向外依次是：每一对中的两行、一个块内的 32 列、16 个行对、以及下一个归约轴块。由于这个顺序混合了两个轴的因子，诸如行主序或列主序这样的整轴置换根本无法表达它。HMX 的分块缓冲填充正是按这个顺序进行的，因此任何别的排布都不是「更慢」的操作数，而是**非法**的操作数。这一要求折射出一个更普遍的困难：跨后端的布局处理是可重定向张量内核生成的核心问题。指令可见布局在不同内存层级与并行层级上、以不同的词汇被强加；在某个目标上合法的布局，在另一个目标上可能非法；在某个目标上廉价的转换，在另一个目标上可能贵得无法接受。

![同一逻辑 GEMM 中的 A 分块被 x86 VNNI、Hexagon HMX 与 A100 MMA 要求的三种排布](imgs/arxiv-2611-13741/fig1.svg)

> **图 1.** 同一逻辑 GEMM 中 A 分块被 x86 VNNI、Hexagon HMX 与 A100 MMA 所要求的三种操作数排布；(d) 完整陈述了 Hexagon 对连续两个 32×32 FP16 块的要求。

### 2.2 动机

不同系统应对这一布局难题的方式各不相同。图 2 从三个维度——谁声明布局、不匹配消解的作用域、以及布局代数——比较了当前的三条路线 (a)–(c) 与 Arknife 的设计 (d)。

在布局引导的张量 DSL 与调度中，布局起初是**程序声明**的东西。TensorIR（Feng et al., 2022）把它固定在调度里；TIRx（Apache TVM Community, 2026）把它挂到张量类型上，由用户声明分块在 lane、warp 与寄存器之间的摆放。对单一目标而言这只是啰嗦，跨后端时却会变成沉重负担：用户必须按每个目标的层次结构与指令约束重新推导摆放；更糟的是，一个运气不好或被漏检的布局选择会以**错误结果**的形式暴露出来，而不只是性能下降。Arknife 试图消除这份负担（图 2(d)）：程序不再给出布局参数，由编译器推导摆放。

基于合成的路线把布局决策交给编译器，但让不匹配的消解停留在**局部**（图 2(b)）：每次重写孤立地修补一处不匹配，因此可能错过那些靠全局布局选择本可消除的转换。例如 Hydride 与 MISAAL（Kothari et al., 2024; Noor et al., 2025）都以目标调度后的 IR 作为输入。Hydride 分别合成表达式的小窗口，仅凭局部信息选择每个转换——即使隔一个窗口的布局选择就能让这个转换变得不必要。像图 2(d) 那样在整张图上全局求解，可以避免这一问题。具体而言，与 Arknife 相比，Hydride 在两幅 x86 融合图上分别执行了 17.1× 与 51.4× 的布局处理指令，在 Hexagon 的量化加法上则达 85.8×（第 7.3 节）。

构造式布局代数（图 2(c)）把布局当作**输入**：把两个具体布局复合起来，就得到它们之间的转换。CuTe（NVIDIA Corporation, 2026b）以这种方式对布局做复合与拆分，Linear Layouts（Zhou et al., 2026）则在位级映射上做同样的事。两者都要求布局在代数运行**之前**就已确定。当布局改变机制数量很少、在 ISA 中固定且代价相当时，这已经够用——例如在一个 GPU block 内部，一次共享内存往返就能以有界的代价把任意布局转成任意布局。但可重定向编译器没有这些常数。在图 1(d) 中，VTCM 里的 HMX 分块各行成对交错，而消费它的向量指令期待行主序的寄存器；两者之间的置换跨越了 VTCM 与寄存器之间的边界，那里并不存在代价相当的专用原语。兜底方案是字节粒度的标量搬运——每 128 字节需要 70–504 个周期，而寄存器内部只需 3.5 个周期[^1]。这正是我们要引入**基于约束**的代数（图 2(d)）的动机：它作用于「要求」而非「布局」。每条指令贡献一份部分的操作数要求，再由所有要求共同解出一个布局。代数本身在不同后端之间保持不变，只有它的输入在变——这使得该表述天然可重定向。两种表述回答的是不同的问题：给定布局，推导变换；或者给定要求，判定是否存在布局以及该选哪一个。

[^1]: 周期数来自 hexagon-sim（-mv66，HVX-128B，单线程，发射受限的依赖链）。通用的寄存器内置换是 vrdelta/vdelta 这对 Benes 网络原语（Hexagon V75 HVX Programmer's Reference Manual, §6.10）。

三条路线有一个共同点：指令对操作数提出了什么要求始终是隐式的——它要么编织在程序正文里，要么藏在局部重写规则中，要么体现在与目标相关的布局复合里；每换一个目标，兼容性规则就要重新编码一遍。因此 Arknife 追求两个设计目标。其一是表示层面的：一个不与任何厂商 ISA 绑定的布局代数，能在任何目标上判定操作数是否合法（第 4 节）。其二是算法层面的：消除冗余修复，并在计算图上全局求解布局（第 5 节）。

![现有系统与 Arknife 对布局的处理方式](imgs/arxiv-2611-13741/fig2.svg)

> **图 2.** 现有系统 (a)–(c) 与 Arknife (d) 对布局的处理方式。虚线框标出不匹配消解的作用域：(b) 中是一次重写所匹配的区域，(d) 中是整张图。

## 3. 总览

![Arknife 编译流程总览](imgs/arxiv-2611-13741/fig3.png)

> **图 3.** Arknife 的编译流程总览。输入为张量程序与目标描述，依次经过指令绑定、布局修复选择、布局约束、可行性检查、e-graph 优化、全局布局求解与代码生成。

图 3 展示了 Arknife 的编译流程。编译器以张量程序与目标描述作为输入：程序刻画逻辑计算，目标描述则提供并行层级、内存空间、指令模板以及它们的操作数布局要求。输出是一个针对该目标特化的可执行内核。图 6 在 Hexagon 目标上、以一段量化加法代码为例实例化了这条流水线。

编译从**指令绑定**（第 5.1 节）开始，它为程序中的每个操作考察候选的目标指令。对每个候选，编译器检查其操作数布局要求能否被直接满足，或者能否经由目标提供的修复（如 reduce、data move、transpose、broadcast）满足。布局代数（第 4 节）把张量布局与操作数要求表示为从逻辑轴到硬件轴的映射。随后，**修复插入与可行性检查**（第 5.2 节）剔除那些轴级约束无法共同满足的「候选绑定 + 修复」组合。**e-graph 重写**（第 5.3 节）通过消除冗余转换来化简修复图。**全局求解器**（第 5.4 节）在剩余约束下为张量指派具体布局。最后，**保持布局的下沉与代码生成**（第 5.5 节）产出可执行内核。

## 4. 面向张量程序的布局代数

本节展开布局代数，它使指令绑定成为一个「布局感知」的决策。4.1 节把目标建模为 𝒯 = (L, M, I, R)，并定义硬件坐标空间 H；4.2 节形式化逻辑空间与布局；4.3 节引入求解所用的因子化轴级表示；4.4 节把边界合法性归结为张量布局上的一条最小约束，并把修复归结为一个小的双张量可行性检查。表 1 汇总了记号。

### 4.1 目标模型

为了统一表达第 2 节中的指令可见布局，我们对目标建模时不固定其 ISA，也不固定并行层级的数量。

**定义 4.1（目标模型）.** 一个目标是四元组 𝒯 = (L, M, I, R)：L 是并行层级的有限集合，M 是内存空间的有限集合，I 是指令模板的有限集合，而 R ⊆ I 是通过内存搬运、布局置换或类型转换来改变张量表示的**修复指令**子集。

**定义 4.2（硬件坐标空间）.** 每个并行层级 l 有 n_l 个单元，贡献一条范围为 n_l 的并行坐标轴 S_L(l)；每个内存空间 m 贡献一个按单元划分的本地地址空间 S_M(m)。它们的笛卡尔积定义了硬件坐标空间

```
H = (∏_{l∈L} S_L(l)) × (∏_{m∈M} S_M(m))
```

其坐标轴称为**硬件轴**：由 L 贡献的并行坐标轴，以及由 M 贡献的本地地址轴。

![程序空间与指令空间映射进 H](imgs/arxiv-2611-13741/fig4.svg)

> **图 4.** 程序空间与指令空间映射进 H。以一个 GEMM 程序实例与一个 MMA 指令实例说明：程序张量与指令操作数各自携带逻辑空间，这些逻辑空间映射进硬件内存空间 H。

> **表 1.** 布局代数中的记号：硬件空间、逻辑空间、布局、操作数视图与边界约束的常用符号。

| 符号 | 含义 |
| --- | --- |
| H | 硬件坐标空间 |
| S_T(t)、S_B(b) | 张量 t 与指令操作数 b 的逻辑索引空间 |
| A_T(t)、A_B(b) | 张量 t 与指令操作数 b 的逻辑轴集合 |
| Â_T(t)、Â_B(b)、Â_H | 分别对张量轴、操作数轴与硬件轴做因子分解后得到的因子集合 |
| F_T(t)、F_B(b) | 硬件坐标下的张量布局与操作数约束 |
| Λ_T(t)、Λ_B(b) | 分别表示张量布局与操作数要求的因子映射 |
| φ_{o,t,b} | 操作数因子到张量因子的嵌入 |
| V_{o,t,b} | 该操作数所看到的张量布局：Λ_T(t) ∘ φ_{o,t,b} |
| B_OT(o,t) | 绑定到操作 o 的指令中与 t 对应的那个操作数 |
| U_t | t 的全部被绑定操作数用途，包括生产者与消费者 |
| C_t | 映射到张量因子上的操作数要求之并 |

### 4.2 坐标层的布局问题

张量程序与硬件指令都以多维整数域为索引，其中互相独立的维度我们称为**轴**。

**定义 4.3（轴与逻辑空间）.** 轴 a 是一个范围 r_a = |a| > 1 的一维整数坐标域。逻辑空间是有限个独立轴构成的集合 A 的笛卡尔积，记作 S = ∏_{a∈A} a，且 axes(S) = A。本文中的张量逻辑空间都是这种形式的域；参差（ragged）域以及与数据相关的访问关系不在模型之内。

每个张量 t 与每个指令操作数 b 各自拥有逻辑空间 S_T(t) 与 S_B(b)。例如 GEMM 的张量 A[M,K]、B[K,N]、D[M,N] 分别有 S_T(A) = M×K、S_T(B) = K×N、S_T(D) = M×N；点 (m,k) ∈ S_T(A) 唯一确定 A 的一个元素。

**定义 4.4（张量布局与操作数要求）.** 常驻张量分块 t 的**张量布局**是一个单射坐标映射 F_T(t): S_T(t) → H，为每个张量元素指派一个硬件位置。

指令操作数 b 的**操作数布局要求**是一对 (π_b, g_b)：其中 π_b: H → H_b 把硬件位置投影到该指令所约束的坐标分量上，g_b: S_B(b) → H_b 规定这些分量的取值。一个操作数摆放 F: S_B(b) → H 恰好在该要求满足时合法，即 π_b ∘ F = g_b；其余的硬件坐标分量不受这条要求约束。

举例来说，考虑图 5(a) 所示的双向量交错：偶数下标与奇数下标的元素分别落在两个不同的向量里。把硬件位置写作 (q, p, v)（向量对、对内的向量、元素位置），则其要求为 π_b(q,p,v) = (p,v)，g_b(k) = (k mod 2, ⌊k/2⌋)。也就是说，元素 k 必须位于向量 k mod 2 的第 ⌊k/2⌋ 个位置，而所分配的向量对 q 并不指定。**布局映射问题**就是选出完整的张量布局，使所有被绑定的操作数要求同时成立。

### 4.3 因子化的轴级表示

坐标映射搜索要为每个逻辑点指派一个硬件坐标，其搜索空间随张量规模指数增长。因此 Arknife 利用张量布局的规则性，求解逻辑轴与硬件轴之间的映射，而不是逐个点之间的映射。

记张量与操作数的轴集合为 A_T(t) = axes(S_T(t)) 与 A_B(b) = axes(S_B(b))。在 GEMM 例子中 A_T(A) = {M,K}、A_T(B) = {K,N}，因此两者共享的归约轴由 A_T(A) ∩ A_T(B) = {K} 捕捉。任何一个轴都可以因子化成一个有序乘积 a ≅ a_0 × ⋯ × a_q，其中 r_a = ∏_{j=0}^{q} r_{a_j}。轴因子化带来了超越整轴置换的细粒度映射能力：例如它可以表达图 1(d) 中的 HMX 操作数布局——把不同逻辑轴的因子分别映射，再按硬件顺序交错。把 A_T(t) 与 A_B(b) 中的轴因子化，连同 H 的硬件轴一起，就得到张量、操作数与硬件的因子集合 Â_T(t)、Â_B(b) 与 Â_H。

张量布局由单射映射 Λ_T(t): Â_T(t) ↪ Â_H 表示，操作数要求由部分映射 Λ_B(b): Â_B(b) ⇀ Â_H 表示。被映射的因子必须范围相等且序坐标一致。每条赋值 Λ_B(b)(a) = h 都要求：对操作数的每个点 s，有 F(s)_h = s_a。这些等式合起来即定义 π_b ∘ F = g_b，而其余硬件分量不受约束。在图 4 中，Λ_T(t_2) 把 K 与 N 的因子映射到并行轴与本地地址轴，而 MMA 的要求 Λ_B(b) 把 m_0、n_0 映射到 lane 轴因子，把 m_1、n_1 映射到寄存器轴因子。

这种因子化把 F 限制为可按轴因子分解的映射，从而使布局约束可分离、可用于全局求解。核心代数刻画的是决定操作数合法性的指令可见布局要求。另一些跨轴优化并不改变指令所要求的操作数视图（例如为规避 bank 冲突而做的共享内存 XOR swizzling），它们由后端在布局求解之后选择，但必须保持已经解出的指令边界映射不变。

### 4.4 布局兼容性与修复

由于轴因子映射会诱导出坐标层的对应物，边界是否一致可以直接在轴级检查。图 5 给出了一处具体的冲突及其修复。

**定义 4.5（操作数视图与合法性）.** 设绑定到算子 o 的指令中，操作数 b 使用张量 t。令 φ_{o,t,b}: Â_B(b) ↪ Â_T(t) 为一个范围兼容的嵌入，它为每个指令局部的操作数因子指明它所指代的张量因子。因此 φ_{o,t,b} 描述的是操作数与张量之间的**逻辑**对应关系，而不是到硬件的映射。

诱导出的操作数视图必须在其定义域上与 Λ_B(b) 一致：

```
V_{o,t,b} = Λ_T(t) ∘ φ_{o,t,b} : Â_B(b) → Â_H,
Λ_B(b) ⊆ V_{o,t,b}  ⟺  ∀a ∈ dom(Λ_B(b)), V_{o,t,b}(a) = Λ_B(b)(a)。
```

当 t 驻留在 b 所要求的内存空间中、且上述一致性成立时，称该绑定操作数**合法**，记作 Legal(o,t,b)。

在图 5(a) 中，考虑候选嵌入 φ_{o,t,b}(a_i) = m_i，它把每个操作数因子与相应的张量因子配对。于是操作数继承了张量的硬件映射：V_{o,t,b}(a_i) = Λ_T(t)(m_i)。对图中所示的张量布局，该视图把 a_2 放在寄存器轴因子上、把 a_0 与 a_1 放在 lane 轴因子上；而 Λ_B(b) 要求 a_0 位于寄存器轴因子、a_1 与 a_2 位于 lane 轴因子。因此 Λ_B(b) ⊄ V_{o,t,b}，直接绑定不合法。

![布局冲突 (a) 与修复 (b)](imgs/arxiv-2611-13741/fig5.svg)

> **图 5.** 布局冲突 (a) 与修复 (b)。所有因子的范围均为 2。(a) 中操作数映射与张量映射把对应的因子指派到了不同的 lane 轴与寄存器轴；(b) 中修复 r 插入一个中间张量 t′，使两条新的边界上的轴因子映射都一致。

**定义 4.6（共享布局兼容性）.** 记 U_t 为 t 的被绑定用途集合，把它的 k 个元素索引为 (o_j, b_j)，其中 b_j = B_OT(o_j, t)。当存在合法的因子映射 Λ_T(t) 与嵌入 {φ_{o_j,t,b_j}}_{j=1}^{k}，使得每个用途都合法时，称这些用途相互兼容：

```
Compat(t, U_t) ⟺ ∃ Λ_T(t), {φ_{o_j,t,b_j}}_{j=1}^{k} : ⋀_{j=1}^{k} Legal(o_j, t, b_j)。
```

对固定的、资源合法的绑定与嵌入，记 φ_j = φ_{o_j,t,b_j}，并令 C_t = ⋃_{j=1}^{k} (Λ_B(b_j) ∘ φ_j^{-1})。

**命题 4.7（最小边界约束）.** 一个合法布局 Λ_T(t) 满足 U_t 中的每一个用途，当且仅当 C_t ⊆ Λ_T(t)。

**证明.** 由于每个 φ_j 都是单射，φ_j^{-1} 在其像上良定义。按定义 4.5，用途 (o_j, b_j) 合法当且仅当 Λ_B(b_j) ∘ φ_j^{-1} ⊆ Λ_T(t)。因此所有用途合法当且仅当 C_t ⊆ Λ_T(t)；而按并集构造，C_t 正是满足该条件的最小约束。∎

作为并集，C_t 与遍历 U_t 中各用途的顺序无关；对固定绑定而言，它是被绑定图的一个纯函数。它还随用途集合单调增长：

**命题 4.8（单调性）.** 记 C_t(U) 为用途集合 U 诱导的约束。若 U ⊆ U′，则 C_t(U) ⊆ C_t(U′)，且 Compat(t, U′) ⟹ Compat(t, U)。

**证明.** 由命题 4.7，U 中所有用途合法当且仅当 C_t(U) ⊆ Λ_T(t)。并集是单调的，故任何满足 C_t(U′) 的布局也满足 C_t(U)。∎

**定义 4.9（布局可行的修复）.** 对插入在生产用途 u = (o,b) ∈ U_t 之后的修复 r，设 t′ 在 u 处产生、被 r 消费，而 r 的输出是 t。令 b_r^in 与 b_r^out 为 r 的输入与输出操作数，并定义 U_{r,u}^t = (U_t \ {u}) ∪ {(r, b_r^out)}、U_{r,u}^{t′} = {u, (r, b_r^in)}。则

```
Feasible(r, t, U_t, u) ⟺ Compat(t, U_{r,u}^t) ∧ Compat(t′, U_{r,u}^{t′})。
```

目标可以提供一个参数化的修复族，例如 {Perm_p}。当某条边界上出现不兼容的要求时，编译器实例化或枚举族中那些输入输出约束足以覆盖冲突双方的成员；随后由定义 4.9 判定某个实例能否把冲突的要求分离到两个相互兼容的张量上。在图 5(b) 中，b 与 b′ 即修复操作数 b_r^in 与 b_r^out。修复 r 把「与生产者兼容」的 t′ 转换成「与存储兼容」的 t，在保持张量逻辑值语义不变的前提下允许 t′ 与 t 拥有不同的布局，并使两条指令边界都变得兼容。这类修复包括 lane 布局与寄存器布局之间的 shuffle，以及跨内存空间的拷贝。

由定义 4.9，Feasible(r, t, U_t, u) 只涉及张量 t 与 t′，因此修复选择（第 5.2 节）中的每次可行性检查都是关于两个张量各轴的**小模型**，而不是整个程序图（第 5.4 节）。这既让绑定搜索的逐候选检查保持廉价，又能在绑定搜索期间做可靠剪枝（命题 4.8）。实测开销见第 7.4 节。

## 5. 布局感知编译

给定目标 𝒯 = (L, M, I, R) 与带算子集合 O 的程序图 G_P，编译器首先把每个算子绑定到一个目标指令模板，得到一个完整的绑定 b: O → I。选中的指令与所插入的修复共同构成被绑定的指令图 G_I，编译器再为它计算布局指派 Λ。一个合法的结果要求：每个被绑定操作数都满足 Legal，每个共享张量都满足 Compat（必要时插入 R 中可行的修复），且每个临时张量都能放进它被分配的内存区域。

图 6(a) 给出了一段 Hexagon 量化加法的节选（省略了归一化与截断）。程序以自由逻辑轴声明寄存器张量，指令级的轴映射仍未指定；图 6(b) 给出指令绑定、修复化简与解出的映射。

![Hexagon 上量化加法的编译](imgs/arxiv-2611-13741/fig6.svg)

> **图 6.** Hexagon 上量化加法的编译。(a) 声明一个逻辑轴 n 自由的 i32 寄存器张量，并给出两次乘法、一次加法与重新量化。(b) 把两次乘法映射到 vmpy、加法映射到 vadd、重新量化映射到 vround，输入输出为 i16、中间结果为 i32。黑色路径含三处标记为 P 的置换修复；蓝色路径是经 e-graph 优化后绕开它们的路径。映射表把 n 分解为 n_o、n_v 与 n_i：三条指令共享向量因子 n_v，vmpy 与 vround 还使用交错因子 n_i；其余轴对 vmpy 与 vround 是 n_o，对 vadd 是 n_i × n_o——这些都落在相应指令的分块之外。

### 5.1 指令绑定

**绑定问题.** 指令绑定把每个程序算子映射到算术语义等价的目标指令模板。对算子 o，候选集合为

```text
Cand(o) = { ι ∈ I | Semantics(ι) ⊨ o }
```

其中 ⊨ 表示算术等价。候选选择过程中，当绑定 b: O ⇀ I 覆盖了每个算子时称其**完整**；当所选指令的操作数要求（可能借助修复）可以被满足时，称其**布局可行**。

**候选选择.** 编译器按拓扑序遍历算子，并用以「寄存器占用小、且与已绑定邻居兼容」为偏好的启发式给候选指令排序。它把每个候选与累积的布局约束逐一对照，剔除不可行的选择，必要时回溯。

在图 6(b) 中，Scale、Add 与 Requantize 分别绑定到 vmpy、vadd 与 vround。vmpy 所要求的布局把 64 个乘积分散到两个含 32 个元素的 i32 向量中，vround 消费这种组织方式以产出 i16 值；vadd 只要求其各操作数共享一条 32 元素的向量轴。这些要求规定了**局部**布局，却没有规定它们与程序轴 n 的对应关系。

### 5.2 修复插入与可行性检查

**修复插入.** 指令绑定引入了指令局部轴及其操作数要求。在当前局部轴对应关系下，一个共享张量的边界可能诱导出彼此不兼容的布局要求。编译器以插入满足定义 4.9 的、代价最低的目标侧修复实例的方式，把这种不匹配显式化：

```text
r* = argmin_{r∈R} Cost(r)   s.t.   Feasible(r, t, U_t, u)。
```

这些修复是**暂定**的，因为后续的 e-graph 阶段可能在全局轴映射求解分配剩余自由映射之前，把它们移动、复合或消除。在图 6(b) 中，初次绑定分别处理各指令的局部布局：两处置换修复重排 vmpy 的输出，第三处恢复 vround 所消费的组织方式。然而 vadd 可以在两个向量上独立进行运算，因此交错表示可以跨越这次加法继续保留。

**增量可行性检查.** 在提交一个试探性的指令绑定或修复之前，编译器检查所影响子图的轴约束是否可行，并剔除不可行的候选——由命题 4.8，这种剪枝是可靠的。不含轴约束的指令（例如标量加载与普通拷贝）跳过此检查。在上面的例子中，三处置换修复都经过该检查，它们的轴约束进入全局布局问题。

### 5.3 修复图优化

Arknife 使用 e-graph 饱和与基于代价的抽取（Willsey et al., 2021）来消除修复密集的数据流片段中的冗余变换。记 Perm_p 为逐分量作用于张量元组 **A** = (A_1, …, A_m) 的张量置换，Bcast 为广播。表 2 汇总了四条有代表性的通用重写规则，后端也可以追加目标专属规则。

> **表 2.** 有代表性的修复图重写规则：Commute、Fusion、Identity、Hoist 四条 e-graph 重写规则及其符号变换；Commute 与 Hoist 另附额外的适用条件。

| 规则 | 重写与适用条件 |
| --- | --- |
| Commute | Op(Perm_p(**A**)) → Perm_p(Op(**A**))；要求 Op 在程序逻辑坐标下具有一致的逐点语义 |
| Fusion | Perm_q(Perm_p(A)) → Perm_{q∘p}(A) |
| Identity | Perm_id(A) → A |
| Hoist | Perm_q(Bcast(A)) → Bcast(A)；要求 q 仅重排由广播引入的坐标 |

所有重写（包括后端专属规则）都必须保持张量取值语义、边界轴映射与内部布局可行性。对 Hoist 而言，取值保持成立是因为：仅在广播引入的坐标上有所不同的值，对应 A 的同一个元素——无论这些坐标是在时间上、空间上还是内存中实现的。这些重写规则保持了边界布局的一致性与内部可行性，因此基于代价的抽取也继承了这些性质。

在图 6(b) 中，Commute 把两个相互匹配的置换移过逐点加法；Fusion 与 Identity 再把所得的置换与前面 vround 的逆置换相消。这几条通用规则消除了全部三处修复，使 vadd 得以保留 vmpy 与 vround 共享的表示。剩余的修复则进入全局布局求解。

### 5.4 全局布局求解

修复化简之后，Arknife 把 4.4 节的兼容性问题编码成算法 1 中的 0-1 整数规划。每条指令局部轴已经带有由其操作数布局属性声明的硬件角色，剩下的未知量是「哪个程序根因子扮演这个角色」。记 A_I 为指令局部轴的集合，P 为把程序轴按 2 的幂拆分后得到的原子程序根因子集合。变量 x_{a,p} 表示 a ∈ A_I 被映射到 p ∈ P，从而实例化嵌入 φ_{o,t,b}(a) = p 并诱导出 Λ_T(t)(p) = Λ_B(b)(a)。指令内部的约束使 φ 成为合法嵌入；共享张量各用途之间的约束则编码 C_t ⊆ Λ_T(t)。因此，一个可行的赋值就是 Compat 的见证。硬约束保证合法性，软偏好则在合法的映射之间做选择。

算法第 2–5 行收集指令局部因子、布局属性与声明的约束。非广播因子必须恰好选中一个程序根因子（∑_{p∈P} x_{a,p} = 1），可广播因子则允许不被映射（∑_{p∈P} x_{a,p} ≤ 1）。对指令声明的因子组 A，若其范围兼容的候选根因子为 S ⊆ P，则约束禁止映射到 S 之外（对 a ∈ A、p ∉ S，x_{a,p} = 0），并在组内保持单射（对 p ∈ S，∑_{a∈A} x_{a,p} ≤ 1）。

第 6–8 行合并同一共享张量被不同用途所诱导的要求。若指令局部因子 a 与 a′ 指代同一个张量根因子，则它们的指派必须一致：对每个 p ∈ P，x_{a,p} = x_{a′,p}。若某个张量根因子 p_0 已固定，则用 x_{a,p_0} = 1 把相应的符号因子钉住。未被匹配的广播因子允许保持未映射。这些约束确保各操作数嵌入诱导出**同一个**兼容的张量布局，这正是 C_t ⊆ Λ_T(t) 所要求的。同一循环还记录了软偏好：映射的连续性、后缀对齐，以及在不同指令用途之间复用兼容映射。

第 9–11 行在这些约束下最大化偏好分数之和；第 12–13 行求解模型、解码所选轴映射并把它施加到指令绑定上。模型的变量数为 |A_I|·|P|：|A_I| 随指令与修复用途增长，|P| 随分块程序轴的二进制分解增长。

**算法 1** 全局轴映射求解

```text
输入：被绑定的指令图 G_I，程序根因子集合 P
输出：指令到根因子的嵌入，以及诱导出的张量布局

 1  A_I ← ∅; L ← ∅; C ← ∅; O ← ∅
 2  for each 被绑定指令用途 i do
 3      (A_i, L_i) ← CollectAttrs(i)
 4      A_I ← A_I ∪ A_i; L ← L ∪ L_i
 5      C ← C ∪ DeclCons(i, L_i)
 6  for each 具有多个布局属性的张量 t do
 7      C ← C ∪ MergeCons(L_t, P)
 8      O ← O ∪ PrefTerms(L_t, P)
 9  M ← BinaryILP()
10  x ← M.BinaryVars(A_I × P); M.addAll(C[x])
11  M.maximize(∑_{q∈O} q[x])
12  σ ← M.solve(); φ ← Decode(σ, x)
13  G_I ← ApplyAxisMap(G_I, φ)
14  return 更新后的图
```

在图 6(b) 中，共享张量上的约束把向量角色沿整条指令链对齐。求解器选择 n = n_o × n_v × n_i，把这些角色映射到 n_v，并把 vmpy 与 vround 的二分交错角色映射到 n_i。由于 vadd 没有声明交错角色，n_i 落在它的分块之外；其余轴对 vadd 是 n_i × n_o，对其他指令是 n_o。它们可以通过时间迭代实现，也可以通过硬件轴映射（包括线程轴或寄存器轴）实现。

### 5.5 保持布局的下沉与代码生成

下沉（lowering）把图细化为一种执行嵌套结构，同时保持由 Λ 固定下来的指令边界「轴到硬件」映射不变。

**定义 5.1（保持布局的变换）.** 图重写 G ↝ G′ 是**保持布局的**，如果对每个指令结点 v ∈ V_I，在 5.4 节中算出的边界布局 Λ(v) 在 G′ 中仍然有效；具体而言，G 中每一个 Legal 与 Compat 的见证都延续到 G′ 中。

后端按需组合以下保持布局的 pass：

- **空间分块**：在硬性的单机容量约束下，用一个 0-1 整数规划在每个程序点固定分块大小，然后把带有已解并行映射 φ 的 SpatialOp(p, axes) 下沉为对映射后根因子的硬件索引循环。
- **时间循环补足**：在不改变 φ 的前提下，把尚未被任何循环覆盖的轴包进 TemporalOp。
- **内存规划**：在生命周期不重叠的张量之间复用存储，并把每个临时张量分配到其声明内存区域内第一块足够大的空闲块。
- **代码发射**：遍历细化后的图，按嵌套结构发射循环，并以已解的布局属性调用每条指令的 codegen 回调。修复结点的发射方式与计算指令相同。

对图 6(b)，内存规划分配了中间存储，代码发射把 vmpy、vadd 与 vround 下沉为 Hexagon intrinsic，同时保持已解的映射。

## 6. 实现

Arknife 以 Python 编译器框架实现。前端构建一张算子图，其张量、轴、指令绑定、修复、布局属性、内存摆放与执行结构都由各个编译 pass 更新。目标同样用 Python 的两份描述来表达：**硬件描述**声明并行层级、内存空间、容量与通信通道；**指令描述**声明操作数语义、布局属性、资源影响与代码发射回调。全局布局与空间分块的两个整数规划通过 PySCIPOpt 6.0.0（后端为 SCIP 10.0.0）求解。实现包含 x86、Qualcomm Hexagon 与 NVIDIA GPU 三个后端。

重定向的代价集中在逐目标的指令描述上：在我们当前的后端中，硬件层次描述只需数十行，每条受支持指令不足十行。同一目标上的所有内核共享这些描述，与内核各自的调度决策无关。

## 7. 评估

我们的评估回答三个问题：

1. 在三个后端上，Arknife 相对厂商库与可重定向编译器的表现如何？（第 7.2 节）
2. 与先前的可重定向编译相比，Arknife 在多大程度上降低了布局处理的运行时开销？（第 7.3 节）
3. 全局布局求解带来多少编译开销，它如何随张量规模与图结构扩展？（第 7.4 节）

### 7.1 实验设置

我们在 x86 CPU、Qualcomm Hexagon NPU 与 NVIDIA A100 三个后端上评估 Arknife。x86 实验运行在双路 Intel Xeon Gold 6348 上（112 线程，AVX-512/VNNI），对比对象为 oneDNN 3.7.1（Intel Corporation, 2026）、Halide（Ragan-Kelley et al., 2013）、Hydride（Kothari et al., 2024）与 MISAAL（Noor et al., 2025）。编译开销的测量（第 7.4 节）在同一台机器上完成，系统为 Ubuntu 22.04.4 LTS、2 TiB 内存。与 oneDNN 的对比让两个系统都使用 16 线程，并测量预热后每次调用的稳态延迟，两侧的权重都已预先准备好。Halide 使用 Hydride 随附的调度，未做重新调优。

Hexagon 实验使用 Hexagon SDK 6.0.0.0 与 Hexagon tools 8.7.08 做编译器基线对比；厂商基线是在 Snapdragon SM8650 设备上使用 QAIRT 与 QNN 2.28.0（Qualcomm Technologies, Inc., 2026）。在 NVIDIA A100 80GB PCIe GPU 上，我们把 FP16 MHA 与 PyTorch（Paszke et al., 2019）、Triton（Tillet et al., 2019）、FlashAttention（Dao et al., 2022）与 TileLang（Wang et al., 2025）对比，把 TF32 GEMM 与 cuBLAS（NVIDIA Corporation, 2026a）、Triton 与 TileLang 对比。对 FP16 MHA，我们的 Triton 基线是把官方 Triton 3.2 fused-attention 教程改造为仅前向的版本，并为每个序列长度与头维度自动调优配置；TileLang 基线用其官方 v0.1.13 BSHD 示例，采用已公布的 128×128 分块配置；FlashAttention 使用官方库实现。

被评估的目标施加了各不相同的操作数布局，包括 x86 VNNI 的打包方式、Hexagon HVX/HMX 的 lane 布局与 VTCM 分块、以及 A100 上 ldmatrix–MMA 通路的 warp/寄存器片段映射。

### 7.2 各后端的运行时性能

#### 7.2.1 x86

![x86 上相对 oneDNN 的加速比](imgs/arxiv-2611-13741/fig7.svg)

> **图 7.** x86 上相对 oneDNN 的加速比随输入形状的分布（对数坐标）。箱线给出四分位距，中线为中位数，须为最小/最大值，点为各个形状；MM、B、A、R 分别表示 MatMul、Bias、Add、ReLU。九个 x86 工作负载的整体几何平均加速比为 2.17×。

在九个 x86 工作负载上，Arknife 相对 oneDNN 取得 2.17× 的几何平均加速比（图 7）：矩阵类负载 1.91×，标量类负载 2.55×。矩阵上的收益在小形状处最大——那里 oneDNN 较大的每次调用开销占比更高——并在最大形状处收敛到持平。两个系统都面向 AVX-512 VNNI。Arknife 把 MatMul 绑定到 vpdpbusd，将 K 以每 4 个一组打包进每个 32 位 lane，每个 lane 一个 i32 累加器；全局布局求解（5.4、5.5 节）让这一布局穿过 Bias、Add、ReLU 与第二个 MatMul 保持不变，边界处无需转换。其编程接口把这一整套布局推理对用户隐藏了起来。

![x86 上各工作负载相对 Halide 的性能](imgs/arxiv-2611-13741/fig8a.svg)

![Hexagon 上各工作负载相对 Halide 的性能](imgs/arxiv-2611-13741/fig8b.svg)

> **图 8.** x86 与 Hexagon 上各工作负载相对 Halide 的性能（越高越好，对数坐标）。MM、B、A、R 分别表示 MatMul、Bias、Add、ReLU。

在图 8(a) 的九个 x86 工作负载上，Arknife 相对 MISAAL 与 Hydride 分别取得 5.08× 与 5.13× 的几何平均加速比。逐负载的差距随融合边界数量增加而扩大：单独的 MatMul 相对 Halide 已达 7.28×，带一个或两个收尾的融合变体达到 12.98×–15.82×，MatMul+Bias+ReLU+MatMul 达到 25.35×，而两个基线自始至终都低于 1.35×。逐算子的调度会在每个收尾处重建已解出的累加器布局，并为第二个 MatMul 物化并重组中间结果。第 7.3 节会更深入地考察这些边界，量化两种策略的布局处理量。

#### 7.2.2 Hexagon

在图 8(b) 的九个 Hexagon 工作负载上，Arknife 相对 MISAAL 与 Hydride 分别取得 4.53× 与 4.58× 的几何平均加速比。与 x86 不同，最大的差距出现在量化 Add 与 Mul 上，相对 Halide 分别为 28.29× 与 24.10×——那里每个元素只有一次向量运算，lane 组织方式成为瓶颈。矩阵链上的「逐边界税」反而更小：逐点收尾在 HVX 上融合很便宜；而且与 x86 不同（在 x86 上 Arknife 把整条链下沉进一个内核），被评估的 MatMul+Bias+ReLU+MatMul 被编译成两个 Arknife 内核，中间是一次物化的全局中间结果，因此没有跨边界的布局收益可捞。第 7.3 节通过动态布局搬运与转换的数量，量化 Add 与 Mul 的反差。

![Hexagon 上相对 QNN 的加速比](imgs/arxiv-2611-13741/fig9.svg)

> **图 9.** Hexagon 上相对 QNN 的加速比随算子配置的分布（对数坐标）。箱线给出四分位距，中线为中位数，须为最小/最大值，点为各配置。十一个算子的整体几何平均加速比为 3.78×。

在十一个 Hexagon 算子上，Arknife 相对 QNN 取得 3.78× 的几何平均加速比（图 9）。Transpose（5.96×）实例化了 5.2 节的置换修复机制：全局布局求解记录每块 64×64 FP16 分块的轴对应关系，保持布局的下沉用向量加载、寄存器内的 vshuff 网络与向量存储实现该置换，全程没有标量化。在 Int8 GEMM 上——双方都以 HMX 矩阵单元及其指令可见操作数布局为目标（图 1(d)）——Arknife 在测试配置上与成熟的厂商路径持平（1.08×），逐算子的收益仍依工作负载而定。

**端到端评估.** 对基于 Qwen3-0.6B 的单批、单步解码（不做额外的跨算子融合），当序列长度从 1024 增长到 8192 时，Arknife 的吞吐分别是 QNN 的 0.87×、1.07×、2.34× 与 2.77×。加速比随上下文变长而增长，因为执行重心从投影层（其权重流式读取受带宽限制、对布局不敏感）转移到 GQA 解码（此时每个 KV 头被多个查询头复用，布局占主导）。逐算子对比给两个系统都是原始权重、不做离线转换，以隔离映射质量；端到端协议则遵循部署实践：双方各自准备一次权重，QNN 从编译后的图直接服务，而不是每次推理都上传。自动权重预处理、权重常驻与巨内核（megakernel）融合留待未来工作。

#### 7.2.3 NVIDIA A100

![A100 上的 FP16 MHA 评估](imgs/arxiv-2611-13741/fig10a.svg)

![A100 上的 TF32 GEMM 评估](imgs/arxiv-2611-13741/fig10b.svg)

> **图 10.** A100 上的评估。(a) FP16 MHA：报告相对未融合 PyTorch 的加速比，标签为 batch/序列长度/头数 × 头维度。(b) TF32 GEMM：报告相对 cuBLAS 的加速比，标签为以千为单位的 M/N/K。

在八个 FP16 MHA 配置上（图 10），Arknife 相对未融合的 PyTorch eager（其注意力通过多次独立内核启动完成）取得 5.04× 的几何平均加速比。同一基线下，Triton、FlashAttention 与 TileLang 的加速比分别为 4.56×、4.83× 与 3.53×。在 TF32 GEMM 上，Arknife 达到 cuBLAS 性能的 97%，并分别以 2.20× 与 1.16× 超过 Triton 与 TileLang。

![MHA 几何平均加速比与手写代码行数](imgs/arxiv-2611-13741/fig11.svg)

> **图 11.** A100 上 FP16 MHA 相对未融合 PyTorch 的几何平均加速比与手写代码行数的关系。散点比较 Arknife、Triton、FlashAttention、TileLang 的加速比与其手写算子/内核代码行数；Arknife 在四个融合实现中加速比最高、代码行数最少。

对 MHA 而言，把两个矩阵乘与在线 softmax 融合进一个分块内核，避免了注意力矩阵的物化与中间内核启动，这是相对未融合 PyTorch 的主要收益来源。Arknife 使用带 swizzling 的共享内存分块、异步拷贝、ldmatrix 与 MMA，在无需人工指定的前提下满足了张量核的片段布局要求。图 11 以手写算子与内核的代码行数（排除空行、注释、共享基础设施与基准测试代码）作为编程复杂度的粗略代理：在这些实现中，Arknife 只用了 68 行代码就取得最高的几何平均加速比，其余实现为 117–650 行。逻辑张量轴与可复用的指令描述让编译器推导出 lane 与寄存器映射，从而把硬件机制挡在每个内核之外。对 TF32 GEMM，Arknife 把多级流水与「从共享内存分块到 MMA 操作数的布局兼容搬运」结合起来；高度优化的 cuBLAS 实现留给进一步提升的空间有限。

### 7.3 布局处理量拆解

为探究观察到的加速来源，我们在四个设置下比较 Arknife 与 Hydride 的动态布局处理指令数：x86 量化 MatMul + Bias + ReLU（设置 I）、在前者基础上再加一个消费端 MatMul 的同一张图（设置 II）、以及 Hexagon 的量化 Add（设置 III）与 Mul（设置 IV）。设置 I、II 取 B=1、M=N=K=256，设置 III、IV 取 M=N=1024。

**Move** 在内存空间或寄存器空间之间搬运张量值；**Convert** 改变 lane、轴、分块、并行分布或元素表示。兼有访存与转换的指令计入 Convert。**Scalarized** 指在一次执行中只触及单个元素（例如 vpinsrw、字节粒度访存、标量移位）而非整个向量的布局指令占比。算子的算术、地址生成、控制流与 ABI 记账不属这些类别，但仍计入指令总数。动态计数在 x86 上由基本块执行频次推导，在 Hexagon 上由模拟器的 PC 轨迹推导。表 3 报告取整后的计数。Layout 为 Move 加 Convert，Share 为其占全部动态执行指令的比例，H/A 为 Hydride 与 Arknife 在 Layout 上的比值。

> **表 3.** 四个评估设置下的动态布局处理量：Arknife（启用与关闭修复图优化）与 Hydride 在两个 x86 融合图以及 Hexagon 量化 Add、Mul 上取整后的动态 Move、Convert、Scalarized 布局处理指令数。

| 设置 | 系统 | Move / Convert | Layout（占比） | Scalarized | H/A |
| --- | --- | --- | --- | --- | --- |
| I | Arknife | 407K / 139K | 546K (18.3%) | 0.0% | – |
| I | 关闭 e-graph | 407K / 139K | 546K (18.3%) | 0.0% | – |
| I | Hydride | 32.8K / 9.30M | 9.33M (37.0%) | 91.3% | 17.1× |
| II | Arknife | 467K / 664K | 1.13M (16.5%) | 0.0% | – |
| II | 关闭 e-graph | 467K / 664K | 1.13M (16.5%) | 0.0% | – |
| II | Hydride | 12.7M / 45.3M | 58.1M (43.8%) | 74.2% | 51.4× |
| III | Arknife | 67.6K / 31.7K | 99.3K (27.4%) | 0.0% | – |
| III | 关闭 e-graph | 135K / 80.9K | 216K (44.4%) | 0.0% | – |
| III | Hydride | 4.03M / 4.49M | 8.52M (90.7%) | 73.8% | 85.8× |
| IV | Arknife | 69.6K / 30.7K | 100K (26.9%) | 0.0% | – |
| IV | 关闭 e-graph | 81.9K / 63.5K | 145K (34.4%) | 0.0% | – |
| IV | Hydride | 3.50M / 3.72M | 7.22M (93.6%) | 80.7% | 71.9× |

在 x86 上，Hydride 在每个融合收尾处逐 lane 重建向量，并为第二个 MatMul 物化并重组中间结果：其 Convert 指令中 79–81% 是 vpinsrw 插入，布局处理中有 91.3%（I）与 74.2%（II）被标量化，而 Arknife 把布局处理分别降低 17.1× 与 51.4×。在 Hexagon 上，字节粒度的载荷搬运与标量移位构成 Hydride 布局处理的 73.8%（Add）与 80.7%（Mul），占到全部动态指令的 67.0%（Add）与 75.6%（Mul）；而 Arknife 的每条布局指令都搬运整个向量，把布局处理降低 85.8× 与 71.9×。

**消融修复图优化.** 关闭 e-graph pass 后 x86 的流水线毫无变化——GCC -O2 已经把该 pass 本来能消除的寄存器拷贝与 pack/unpack 往返优化掉了。在 Hexagon 上，该 pass 吸收了加宽乘法（如 vmpy、vmpye/vmpyoacc）原生产生的交错；把单侧置换提升到逐 lane 运算之上后，它们与自身的逆置换相消，于是暂定绑定阶段的 vshuff/vdeal 修复被**复合掉**而不是被物化，使布局处理量下降 2.18×（III）与 1.45×（IV）。

### 7.4 全局布局求解的开销

> **表 4.** 全局布局求解开销：代表性 x86 与 Hexagon 工作负载上轴映射 pass 与 ILP 求解的耗时。

| 后端 | 工作负载 | 轴映射（ms） | ILP 求解（ms） |
| --- | --- | --- | --- |
| x86 | MatMul | 177.3 | 19.6 |
| x86 | MatMul + B + ReLU | 340.6 | 34.9 |
| Hexagon | HMX GEMM | 228.5 | 44.7 |
| Hexagon | Decode | 1862.1 | 296.1 |
| Hexagon | Transpose | 56.1 | 6.5 |

我们通过给轴映射 pass 与 SCIP 调用插桩来测量离线布局求解的代价。报告的时间是该 pass 在指令绑定、布局变换优化以及最终被绑定图上所有调用的总和，表 4 报告五次运行的中位数。轴映射包含约束构建、ILP 求解与结果施加；ILP 求解只含 SCIP 优化。测量设置：x86 工作负载取 M=N=K=256，HMX GEMM 取 M=N=K=1024，Transpose 取 1024×1024，GQA Decode 取 S=4096、d_model=4096、H_q=H_kv=1。轴映射总时间从 56.1 ms 到 1.86 s。SCIP 只占其中的 10–20%，因此约束构建与结果施加才是主要开销。Decode 的代价最高，因为它的轴映射调用更多（九次，x86 MatMul 为五次），且每次调用的指令与修复约束也更多。

为评估对问题规模的敏感性，我们把 x86 MatMul 从 256³ 扫到 1024³、把 GQA Decode 的序列长度从 1024 扫到 8192（保持 d_model=4096、H_q=H_kv=1）。MatMul 的 ILP 求解时间中位数保持在 15.9–19.1 ms，Decode 保持在 273.2–291.7 ms。由于采用二进制轴表示，维度翻倍至多增加一个根因子，因此求解时间对图约束的敏感度高于对张量规模的敏感度。

## 8. 相关工作

**张量 DSL 与调度系统.** 调度分离型系统（Ragan-Kelley et al., 2013; Chen et al., 2018）把算法与优化调度解耦；自动调度系统（Zheng et al., 2020a; Shao et al., 2022）在张量 IR 上搜索调度。分块编程系统（Tillet et al., 2019; Feng et al., 2022; Wang et al., 2025; Apache TVM Community, 2026）在程序中暴露布局与内存摆放，并支持跨后端代码生成。多面体与调度搜索技术进一步扩展了这一设计空间（Vasilache et al., 2018; Baghdadi et al., 2018; Zheng et al., 2020b; Zheng et al., 2022a; Ye et al., 2022; Sabne, 2020）。TensorIR（Feng et al., 2022）在调度期间检查 intrinsic 的布局约束，TileLang（Wang et al., 2025）按算子优先级传播布局，TIRx（Apache TVM Community, 2026）依据显式的存储布局来分派原语。Arknife 则是在指令边界上调和目标声明的操作数契约。

**可重定向的指令选择.** 语义驱动的系统（Chen et al., 2021; VanHattum et al., 2021; Steuwer et al., 2017; Zheng et al., 2022b）用形式化的指令描述把计算重定向到不同硬件。UNIT（Weng et al., 2021）识别张量化指令的机会，并重写循环与数据组织以匹配不同架构的指令模板。Hydride 与 MISAAL（Kothari et al., 2024; Noor et al., 2025）把语义驱动的重定向贯穿整个编译流水线。等价饱和（Yang et al., 2021; Ahmad et al., 2022; Wang et al., 2021）与硬件暴露式调度（Ikarashi et al., 2022; Elliott et al., 2020; Thomas and Bornholt, 2024）把重定向推得更远，但仍把指令级布局留给程序员或后端。这些系统主要是在指令选择与重写上建立或利用**计算等价性**；Arknife 补充了对内存摆放、轴组织与并行分布的显式布局要求，在共享张量边界上检查其一致性，并在所选指令彼此不一致时插入目标侧修复。

**库、图编译器与布局优化.** 厂商库（Intel Corporation, 2026; NVIDIA Corporation, 2026a; NVIDIA Corporation, 2026b; Qualcomm Technologies, Inc., 2026）把布局编码在目标专属的手工实现里。图编译器（Rotem et al., 2018; Roesch et al., 2019; Jia et al., 2019）把布局表示为算子级属性，而不是逐指令的约束。布局感知的内核系统（Zhu et al., 2022; Shi et al., 2023; Dao et al., 2022; Dao, 2023; Kwon et al., 2023）与移动 NPU 工作（Hao et al., 2026）表明显式布局控制对性能不可或缺。算子融合（Niu et al., 2021; Zhao et al., 2022; Ma et al., 2020）、内存协同优化（Jain et al., 2020; Unger et al., 2022; Chen et al., 2024; Park et al., 2026）与基础设施层重定向（Lattner et al., 2021; Guo et al., 2025）处理的是互补的侧面。Linear Layouts（Zhou et al., 2026）通过 𝔽₂ 上的代数统一了 GPU 布局表示与转换代码生成，并在 Triton 中做启发式布局传播。Tensor Seeks Layout（Eisenhofer et al., 2026）在算子图上形式化全局布局选择，在融合与分块之前最小化算子与转换代价。Mirage（Wu et al., 2025）通过多级超优化为单 GPU 推理搜索布局级重写。Arknife 则是在被绑定的指令图上插入并化简目标侧修复，然后全局求解布局。

## 9. 结论

我们提出 Arknife——一个把指令可见布局要求当作一等指令语义、并全局协调布局指派与修复的可重定向编译器。它在 x86 与 Hexagon 上相对 MISAAL 分别取得 5.08× 与 4.53× 的几何平均加速比，同时在 A100 的 TF32 GEMM 上达到 cuBLAS 性能的 97%。这些结果表明，显式的布局要求可以在多样的加速器上同时实现可重定向性与高效的数据通路。

## 参考文献

> 以下文献条目保留英文原文（作者、标题、出处、年份），便于检索与核对。

- Ahmad et al. (2022)
  M. B. S. Ahmad, A. J. Root, A. Adams, S. Kamil, and A. Cheung
  Vector instruction selection for digital signal processors using program synthesis.
  In Proceedings of the 27th ACM International Conference on Architectural Support for Programming Languages and Operating Systems,
  New York, NY, USA.

- Apache TVM Community (2026)
  Apache TVM Community
  TIRx: an open compiler stack for evolving frontier ML kernels.
  Note: https://tvm.apache.org/2026/06/22/tirx

- Baghdadi et al. (2018)
  R. Baghdadi, J. Ray, M. Ben Romdhane, E. Del Sozzo, A. Akkas, Y. Zhang, P. Suriana, S. Kamil, and S. Amarasinghe
  Tiramisu: a polyhedral compiler for expressing fast and portable code.

- Chen et al. (2024)
  R. Chen, Z. Ding, S. Zheng, C. Zhang, J. Leng, X. Liu, and Y. Liang
  MAGIS: memory optimization via coordinated graph transformation and scheduling for DNN.
  In Proceedings of the 29th ACM International Conference on Architectural
  Support for Programming Languages and Operating Systems, Volume 3,
  New York, NY, USA, pp. 607–621.

- Chen et al. (2018)
  T. Chen, T. Moreau, Z. Jiang, L. Zheng, E. Yan, M. Cowan, H. Shen, L. Wang, Y. Hu, L. Ceze, C. Guestrin, and A. Krishnamurthy
  TVM: an automated end-to-end optimizing compiler for deep learning.
  In Proceedings of the 13th USENIX Symposium on Operating Systems Design and Implementation,
  Berkeley, CA, USA, pp. 578–594.

- Chen et al. (2021)
  Y. Chen, C. Mendis, M. Carbin, and S. P. Amarasinghe
  VeGen: a vectorizer generator for SIMD and beyond.
  In Proceedings of the 26th ACM International Conference on Architectural Support for Programming Languages and Operating Systems,
  New York, NY, USA, pp. 902–914.

- Dao et al. (2022)
  T. Dao, D. Y. Fu, S. Ermon, A. Rudra, and C. Ré
  FlashAttention: fast and memory-efficient exact attention with IO-awareness.
  In Advances in Neural Information Processing Systems,
  Vol. 35, Red Hook, NY, USA, pp. 16344–16359.

- Dao (2023)
  T. Dao
  FlashAttention-2: faster attention with better parallelism and work partitioning.

- Eisenhofer et al. (2026)
  C. Eisenhofer, Y. Jia, D. Kroening, and S. Pupyrev
  Tensor seeks layout: formalizing layout selection for ML compilers.

- Elliott et al. (2020)
  A. S. Elliott, F. Anderson, P. M. Phothilimthana, J. Ketema, N. Swamy, V. Grover, and M. Carbin
  Fireiron: a scheduling language for high-performance linear algebra on GPUs.

- Feng et al. (2022)
  S. Feng, B. Hou, H. Jin, W. Lin, J. Shao, R. Lai, Z. Ye, L. Zheng, C. H. Yu, Y. Yu, and T. Chen
  TensorIR: an abstraction for automatic tensorized program optimization.

- Guo et al. (2025)
  H. Guo, Q. Zheng, C. Huo, D. Guo, H. Yang, and Y. Zhang
  Nncase: an end-to-end compiler for efficient LLM deployment on heterogeneous storage architectures.

- Hao et al. (2026)
  Z. Hao, J. Wei, T. Wang, M. Huang, H. Jiang, S. Jiang, T. Cao, and J. Ren
  Scaling LLM test-time compute with mobile NPU on smartphones.
  In Proceedings of the European Conference on Computer Systems,
  New York, NY, USA.

- Ikarashi et al. (2022)
  Y. Ikarashi, G. L. Bernstein, A. Reinking, H. Genc, and J. Ragan-Kelley
  Exocompilation for productive programming of hardware accelerators.
  In Proceedings of the 43rd ACM SIGPLAN International Conference on Programming Language Design and Implementation,
  New York, NY, USA, pp. 703–718.

- Intel Corporation (2026)
  Intel Corporation
  Intel oneapi deep neural network library (oneDNN) documentation.
  Note: https://www.intel.com/content/www/us/en/developer/tools/oneapi/onednn-documentation.html

- Jain et al. (2020)
  P. Jain, A. Jain, A. Nrusimha, A. Gholami, P. Abbeel, K. Keutzer, I. Stoica, and J. E. Gonzalez
  Checkmate: breaking the memory wall with optimal tensor rematerialization.
  In Proceedings of Machine Learning and Systems,
  Vol. 2, pp. 497–511.

- Jia et al. (2019)
  Z. Jia, O. Padon, J. Thomas, T. Warszawski, M. Zaharia, and A. Aiken
  TASO: optimizing deep learning computation with automatic generation of graph substitutions.
  In Proceedings of the 27th ACM Symposium on Operating Systems Principles,
  New York, NY, USA, pp. 47–62.

- Kothari et al. (2024)
  A. Kothari, A. R. Noor, M. Xu, H. Uddin, D. Baronia, S. Baziotis, V. S. Adve, C. Mendis, and S. Sengupta
  Hydride: a retargetable and extensible synthesis-based compiler for modern hardware architectures.
  In Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems,
  New York, NY, USA, pp. 514–529.

- Kwon et al. (2023)
  W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. E. Gonzalez, H. Zhang, and I. Stoica
  Efficient memory management for large language model serving with PagedAttention.
  In Proceedings of the 29th ACM Symposium on Operating Systems Principles,
  New York, NY, USA, pp. 611–626.

- Lattner et al. (2021)
  C. Lattner, M. Amini, U. Bondhugula, A. Cohen, A. Davis, J. Pienaar, R. Riddle, T. Shpeisman, N. Vasilache, and O. Zinenko
  MLIR: scaling compiler infrastructure for domain specific computation.
  In Proceedings of the 2021 IEEE/ACM International Symposium on Code Generation and Optimization,
  Piscataway, NJ, USA, pp. 2–14.

- Ma et al. (2020)
  L. Ma, Z. Xie, Z. Yang, J. Xue, Y. Miao, W. Cui, W. Hu, F. Yang, L. Zhang, and L. Zhou
  Rammer: enabling holistic deep learning compiler optimizations with rTasks.
  In Proceedings of the 14th USENIX Symposium on Operating Systems Design and Implementation,
  Berkeley, CA, USA, pp. 881–897.

- Niu et al. (2021)
  W. Niu, J. Guan, Y. Wang, G. Agrawal, and B. Ren
  DNNFusion: accelerating deep neural networks execution with advanced operator fusion.
  In Proceedings of the 42nd ACM SIGPLAN International Conference on
  Programming Language Design and Implementation,
  New York, NY, USA, pp. 883–898.

- Noor et al. (2025)
  A. R. Noor, D. Baronia, A. Kothari, M. Xu, C. Mendis, and V. S. Adve
  MISAAL: synthesis-based automatic generation of efficient and retargetable semantics-driven optimizations.
  Proceedings of the ACM on Programming Languages 9 (PLDI).

- NVIDIA Corporation (2026a)
  NVIDIA Corporation
  cuBLAS library documentation.
  Note: https://docs.nvidia.com/cuda/cublas/

- NVIDIA Corporation (2026b)
  NVIDIA Corporation
  CUTLASS: CUDA templates for linear algebra subroutines.
  Note: https://github.com/NVIDIA/cutlass

- Park et al. (2026)
  J. Park, Y. Kim, H. An, G. Jeong, J. Kang, and D. Han
  Trinity: three-dimensional tensor program optimization via tile-level equality saturation.
  In Proceedings of the 31st ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2,
  New York, NY, USA, pp. 2079–2107.

- Paszke et al. (2019)
  A. Paszke, S. Gross, F. Massa, A. Lerer, J. Bradbury, G. Chanan, T. Killeen, Z. Lin, N. Gimelshein, L. Antiga, A. Desmaison, A. Kopf, E. Yang, Z. DeVito, M. Raison, A. Tejani, S. Chilamkurthy, B. Steiner, L. Fang, J. Bai, and S. Chintala
  PyTorch: an imperative style, high-performance deep learning library.
  In Advances in Neural Information Processing Systems,
  Vol. 32, Red Hook, NY, USA, pp. 8024–8035.

- Qualcomm Technologies, Inc. (2026)
  Qualcomm Technologies, Inc.
  Qualcomm AI engine direct SDK.
  Note: https://www.qualcomm.com/developer/software/qualcomm-ai-engine-direct-sdk

- Ragan-Kelley et al. (2013)
  J. Ragan-Kelley, C. Barnes, A. Adams, S. Paris, F. Durand, and S. Amarasinghe
  Halide: a language and compiler for optimizing parallelism, locality, and recomputation in image processing pipelines.
  In Proceedings of the 34th ACM SIGPLAN Conference on Programming Language Design and Implementation,
  New York, NY, USA, pp. 519–530.

- Roesch et al. (2019)
  J. Roesch, S. Lyubomirsky, M. Kirisame, J. Pollock, L. Weber, Z. Jiang, T. Chen, T. Moreau, and Z. Tatlock
  Relay: a high-level compiler for deep learning.

- Rotem et al. (2018)
  N. Rotem, J. Fix, S. Abdulrasool, G. Catron, S. Deng, R. Dzhabarov, N. Gibson, J. Hegeman, M. Lele, R. Levenstein, J. Montgomery, B. Maher, S. Nadathur, J. Olesen, J. Park, A. Rakhov, M. Smelyanskiy, and M. Wang
  Glow: graph lowering compiler techniques for neural networks.

- Sabne (2020)
  A. Sabne
  XLA: compiling machine learning for peak performance.
  Note: Google Research talk

- Shao et al. (2022)
  J. Shao, X. Zhou, S. Feng, B. Hou, R. Lai, H. Jin, W. Lin, M. Masuda, C. H. Yu, and T. Chen
  Tensor program optimization with probabilistic programs.

- Shi et al. (2023)
  Y. Shi, Z. Yang, J. Xue, L. Ma, Y. Xia, Z. Miao, Y. Guo, F. Yang, and L. Zhou
  Welder: scheduling deep learning memory access via tile-graph.
  In Proceedings of the 17th USENIX Symposium on Operating Systems Design and Implementation,
  Berkeley, CA, USA, pp. 701–718.

- Steuwer et al. (2017)
  M. Steuwer, T. Remmelg, and C. Dubach
  LIFT: a functional data-parallel IR for high-performance GPU code generation.
  In Proceedings of the 2017 IEEE/ACM International Symposium on Code Generation and Optimization,
  Piscataway, NJ, USA, pp. 74–85.

- Thomas and Bornholt (2024)
  S. Thomas and J. Bornholt
  Automatic generation of vectorizing compilers for customizable digital signal processors.
  In Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems,
  New York, NY, USA, pp. 19–34.

- Tillet et al. (2019)
  P. Tillet, H. Kung, and D. Cox
  Triton: an intermediate language and compiler for tiled neural network computations.
  In Proceedings of the 3rd ACM SIGPLAN International Workshop on Machine Learning and Programming Languages,
  New York, NY, USA, pp. 10–19.

- Unger et al. (2022)
  C. Unger, Z. Jia, W. Wu, S. Lin, M. Baines, C. E. Q. Narvaez, V. Ramakrishnaiah, N. Prajapati, P. McCormick, J. Mohd-Yusof, X. Luo, D. Mudigere, J. Park, M. Smelyanskiy, and A. Aiken
  Unity: accelerating DNN training through joint optimization of algebraic transformations and parallelization.
  In Proceedings of the 16th USENIX Symposium on Operating Systems Design
  and Implementation,
  Berkeley, CA, USA, pp. 267–284.

- VanHattum et al. (2021)
  A. VanHattum, R. Nigam, V. T. Lee, J. Bornholt, and A. Sampson
  Vectorization for digital signal processors via equality saturation.
  In Proceedings of the 26th ACM International Conference on Architectural Support for Programming Languages and Operating Systems,
  New York, NY, USA, pp. 874–886.

- Vasilache et al. (2018)
  N. Vasilache, O. Zinenko, T. Theodoridis, P. Goyal, Z. DeVito, W. S. Moses, S. Verdoolaege, A. Adams, and A. Cohen
  Tensor comprehensions: framework-agnostic high-performance machine learning abstractions.

- Wang et al. (2021)
  H. Wang, J. Zhai, M. Gao, Z. Ma, S. Tang, L. Zheng, Y. Li, K. Rong, Y. Chen, and Z. Jia
  PET: optimizing tensor programs with partially equivalent transformations and automated corrections.
  In OSDI,

- Wang et al. (2025)
  L. Wang, Y. Cheng, Y. Shi, Z. Tang, Z. Mo, W. Xie, L. Ma, Y. Xia, J. Xue, F. Yang, and Z. Yang
  TileLang: a composable tiled programming model for AI systems.

- Weng et al. (2021)
  J. Weng, A. Jain, J. Wang, L. Wang, Y. Wang, and T. Nowatzki
  UNIT: unifying tensorized instruction compilation.
  In Proceedings of the 2021 IEEE/ACM International Symposium on Code Generation and Optimization,
  Piscataway, NJ, USA, pp. 77–89.

- Willsey et al. (2021)
  M. Willsey, C. Nandi, Y. R. Wang, O. Flatt, Z. Tatlock, and P. Panchekha
  egg: fast and extensible equality saturation.
  Proceedings of the ACM on Programming Languages 5 (POPL), pp. 1–29.

- Wu et al. (2025)
  M. Wu, X. Cheng, S. Liu, C. Shi, J. Ji, M. K. Ao, P. Velliengiri, X. Miao, O. Padon, and Z. Jia
  Mirage: a multi-level superoptimizer for tensor programs.
  In Proceedings of the 19th USENIX Symposium on Operating Systems
  Design and Implementation (OSDI’25),
  Boston, MA, pp. 21–38.

- Yang et al. (2021)
  Y. Yang, P. M. Phothilimthana, Y. R. Wang, M. Willsey, S. Roy, and J. Pienaar
  Equality saturation for tensor graph superoptimization.
  In Proceedings of Machine Learning and Systems,
  Vol. 3, pp. 255–268.

- Ye et al. (2022)
  Z. Ye, R. Lai, J. Shao, T. Chen, and L. Ceze
  SparseTIR: composable abstractions for sparse compilation in deep learning.

- Zhao et al. (2022)
  J. Zhao, X. Gao, R. Xia, Z. Zhang, D. Chen, L. Chen, R. Zhang, Z. Geng, B. Cheng, and X. Jin
  Apollo: automatic partition-based operator fusion through layer by layer optimization.
  In Proceedings of Machine Learning and Systems,
  Vol. 4, pp. 1–19.

- Zheng et al. (2022a)
  B. Zheng, Z. Jiang, C. H. Yu, H. Shen, J. Fromm, Y. Liu, Y. Wang, L. Ceze, T. Chen, and G. Pekhimenko
  DietCode: automatic optimization for dynamic tensor programs.
  In Proceedings of Machine Learning and Systems,
  Vol. 4, pp. 848–863.

- Zheng et al. (2020a)
  L. Zheng, C. Jia, M. Sun, Z. Wu, C. H. Yu, A. Haj-Ali, Y. Wang, J. Yang, D. Zhuo, K. Sen, J. E. Gonzalez, and I. Stoica
  Ansor: generating High-Performance tensor programs for deep learning.
  In Proceedings of the 14th USENIX Symposium on Operating Systems Design and Implementation,
  Berkeley, CA, USA, pp. 863–879.

- Zheng et al. (2022b)
  S. Zheng, R. Chen, A. Wei, Y. Jin, Q. Han, L. Lu, B. Wu, X. Li, S. Yan, and Y. Liang
  AMOS: enabling automatic mapping for tensor computations on spatial accelerators with hardware abstraction.
  In Proceedings of the 49th Annual International Symposium on Computer Architecture,
  New York, NY, USA, pp. 874–887.

- Zheng et al. (2020b)
  S. Zheng, Y. Liang, S. Wang, R. Chen, and K. Sheng
  FlexTensor: an automatic schedule exploration and optimization framework for tensor computation on heterogeneous system.
  In Proceedings of the 25th International Conference on Architectural Support for Programming Languages and Operating Systems,
  New York, NY, USA, pp. 859–873.

- Zhou et al. (2026)
  K. Zhou, M. Lezcano-Casado, A. P. Goucher, A. Rakhmati, J. Niu, J. Lebar, P. Szczerbuk, P. Bell, P. Tillet, T. Raoux, and Z. Moudallal
  Linear layouts: robust code generation of efficient tensor computation using 𝔽₂ .
  In Proceedings of the 31st ACM International Conference on
  Architectural Support for Programming Languages and
  Operating Systems, Volume 1,
  New York, NY, USA.

- Zhu et al. (2022)
  H. Zhu, R. Wu, Y. Diao, S. Ke, H. Li, C. Zhang, J. Xue, L. Ma, Y. Xia, W. Cui, F. Yang, M. Yang, L. Zhou, A. Cidon, and G. Pekhimenko
  ROLLER: fast and efficient tensor compilation for deep learning.
  In Proceedings of the 16th USENIX Symposium on Operating Systems Design and Implementation,
  Berkeley, CA, USA, pp. 233–248.
