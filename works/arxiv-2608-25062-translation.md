---
sourceTitle: "FLINT: Efficiently Leveraging High Bandwidth Flash for Capacity-Scalable LLM Inference Acceleration"
title: "FLINT：利用高带宽闪存高效实现容量可扩展的 LLM 推理加速"
sourceUrl: "https://arxiv.org/html/2608.25062v1"
author: "Geraldo F. Oliveira, Arash Tavakkol, Xiangyu Zhu, et al."
sourceAuthor: "Geraldo F. Oliveira, Arash Tavakkol, Xiangyu Zhu, Ahmet Caner Yüzügüler, Vamanan Arulchelvan, Lukas Cavigelli, Renzo Andri, Mohammad Sadrosadati, Jia Xinglei, Onur Mutlu, Zhou Ke, Shai Bergman, Ji Zhang"
organization: "Huawei Technologies, ETH Zürich, HUST"
publishDate: "2026-08-25"
summary: "FLINT 提出了一个工作负载驱动的高带宽闪存（HBF）基板，用于容量可扩展的大语言模型推理加速。通过突发缓冲控制器、幻影平面刷新和只读闪存转换层三种创新机制，FLINT 解决了现有 HBF 方案的三大挑战，使解码吞吐量提升 2.2-6.2 倍，能耗降低至原有混合系统的 1/6.8，并将满足 50ms TPOT SLO 所需的 GPU 封装数量减少 3.1 倍。"
tags: ["LLM推理", "高带宽闪存", "内存架构", "硬件加速", "存储优化", "HBF", "FLINT"]
category: "硬件架构"
language: "zh-CN"
translator: "Claude"
translatedDate: "2026-08-28"
arxivId: "2608.25062"
sourceFigureCount: 14
requestedUrl: "https://arxiv.org/html/2608.25062v1"
adapter: "generic"
capturedAt: "2026-08-28T08:32:31.529Z"
conversionMethod: "defuddle"
kind: "generic/article"
sourceLanguage: "en"
pipelineRunId: "curate-20260828-164501"
pipelineSource: "translate/20260828-163127/works-ready/"
---

# FLINT：利用高带宽闪存高效实现容量可扩展的 LLM 推理加速

\*Geraldo F. Oliveira <sup>†</sup>   \*Arash Tavakkol <sup>†</sup>   Xiangyu Zhu <sup>†</sup>   Ahmet Caner Yüzügüler <sup>†</sup>   
Vamanan Arulchelvan <sup>†</sup>   Lukas Cavigelli <sup>†</sup>   Renzo Andri <sup>†</sup>   Mohammad Sadrosadati <sup>†</sup>   
Jia Xinglei <sup>‡</sup>   Onur Mutlu <sup>§</sup>   Zhou Ke <sup>∇</sup>   Shai Bergman <sup>†</sup>   Ji Zhang <sup>‡</sup>

<sup>†</sup> *Huawei Technologies Switzerland AG*   <sup>‡</sup> *Huawei Technologies Co., Ltd.*   <sup>§</sup> *ETH Zürich*   <sup>∇</sup> *HUST*

###### 摘要

大语言模型（LLM, Large Language Model）推理（inference）越来越多地受限于加速器内存容量，而非计算吞吐量（throughput）。这一限制在单加速器和小规模节点推理系统中尤为严重，因为有限的封装内存容量限制了可部署模型的规模。高带宽闪存（HBF, High Bandwidth Flash）是一种新兴的 3D 堆叠 NAND 闪存技术，可在加速器附近提供数 TB 级容量，使其成为存储 LLM 权重的有前景的容量层。然而，现有的基于 HBF 的方案面临三个采用挑战：(i) 依赖粗粒度静态预取（prefetch）LLM 权重，旨在隐藏 NAND 闪存设备的微秒级读延迟（latency）同时最大化 HBF 的读吞吐量；(ii) 将 NAND 闪存管理任务（如刷新操作）暴露在加速器可见的关键推理路径上；(iii) 错失了针对工作负载行为专门化和优化闪存管理机制的优化机会。

我们的目标是设计一个高效的 HBF 基板，将 HBF 作为内存容量层与高带宽内存（HBM, High Bandwidth Memory）集成，同时解决这三个挑战。为此，我们提出了 FLINT（flash inference tier，闪存推理层），这是一个工作负载驱动的 HBF 基板，用于容量可扩展的 LLM 推理。FLINT 引入了三种机制：(i) 硬件**突发缓冲控制器**（burst-buffer controller），*动态*合并和流水化 HBF 读取，旨在利用现有的 NAND 闪存缓冲区同时保持高 HBF 带宽（bandwidth）；(ii) **幻影平面刷新**（phantom-plane refresh）机制，通过低成本的资源复制将刷新相关的 NAND 闪存操作从前台读取路径移出，从而将刷新从关键推理路径中移除；(iii) **只读闪存转换层**（read-only FTL, Flash Translation Layer），用一个紧凑的表替换固态硬盘（SSD, Solid-State Drive）级别的任意写入支持，该表将逻辑权重突发传输映射到物理 HBF 位置。

我们在密集型和专家混合（MoE, Mixture-of-Experts）LLM 推理模型上评估了 FLINT。评估结果表明，与配备 SSD 的 GPU 系统、纯 HBM GPU 系统以及先前的混合 HBM + HBF GPU 系统相比，FLINT 的解码吞吐量分别提高了 1,205$\times$、2.2$\times$ 和 6.2$\times$，能耗分别降低了 408$\times$、1.1$\times$ 和 6.8$\times$。在满足 $50\text{\,}\mathrm{ms}$ 每输出 token 时间（TPOT, Time Per Output Token）服务级别目标（SLO, Service-Level Objective）的情况下，FLINT 所需的 GPU 封装数量比纯 HBM GPU 系统减少 $3.1\times$。FLINT 为 HBF 芯片裸片（die）增加了较小的面积成本（$3.1\text{\,}\mathrm{\%}$），HBF 基础裸片面积增加 $3.9\text{\,}{\mathrm{mm}}^{2}$（$7\text{\,}\mathrm{nm}$ 工艺）。

<sup>†</sup>

## 1 引言

大语言模型（LLM）[^1] [^2] [^3] [^4] [^5] [^6] [^7] 的进展越来越受到模型规模与加速器内存容量之间日益扩大的不匹配所制约 [^8] [^9] [^10] [^11]。在算法方面，参数数量已从早期基于 Transformer 的模型的数亿 [^1] [^12] 增长到数千亿，最近的前沿模型更是达到万亿级别，例如 Qwen3-235B-A22B [^13]（$235\text{\,}\mathrm{B}$ 总参数）、Llama-4 Maverick [^14]（$400\text{\,}\mathrm{B}$）、Llama 3.1-405B [^4]（$405\text{\,}\mathrm{B}$）、DeepSeek-V3 [^7]（$671\text{\,}\mathrm{B}$）、Kimi K2 [^15]（$1\text{\,}\mathrm{T}$）和 DeepSeek V4 [^6]（$1.6\text{\,}\mathrm{T}$）。在推理时，这种参数增长演变成了**内存容量问题**，因为服务一个模型需要将其权重保持在加速器附近，而权重容量随参数数量扩展。例如，在 16 位脑浮点（BF16, Brain Floating-Point）[^16] 精度下，模型权重每个参数需要 2 字节，因此仅权重就需要约 $1.3\text{\,}\mathrm{TB}$ 的封装存储容量用于 DeepSeek-V3，以及 $810\text{\,}\mathrm{GB}$ 用于 Llama 3.1-405B。最近的前沿模型通过使用窄位宽数据格式来降低每个参数的存储成本，例如 Llama-4 Maverick 和 Kimi K2 的 8 位浮点（FP8）[^17] 权重，或混合数据格式，例如 DeepSeek-V4-Pro 中使用 FP8 权重和 4 位浮点（FP4）[^18] 专家。然而，窄位宽数据格式*并不能*消除容量需求：Kimi K2 在其原生精度下仍需要 $1.0\text{\,}\mathrm{TB}$ 的权重，DeepSeek-V4-Pro 仍需要 $795\text{\,}\mathrm{GB}$，这还没有考虑 KV（键值）缓存、激活值和运行时元数据。

在硬件方面，仅权重参数所需的存储容量就大大超过了最新高端 GPU [^19] [^20] [^21] 的封装内存容量，这些 GPU 通常通过每个 GPU 封装上的多个高带宽内存（HBM）[^22] [^23] 堆栈 [^19] [^20] [^21]，仅提供 $80192\text{\,}\mathrm{GB}$ 的封装内存容量。因此，部署前沿规模的 LLM 通常需要将模型分区到多个加速器上 [^24] [^25] [^26] [^27] [^10]，这增加了部署成本，并在部分状态必须跨设备通信时引入互连瓶颈 [^28] [^29] [^10]。在大批量数据中心服务中，工作负载利用增加的加速器封装提供的算术吞吐量和内存带宽来提高性能，它们通过张量并行（tensor parallelism）、流水线并行（pipeline parallelism）或专家并行（expert parallelism）[^28] [^24] [^29] 共同持有模型的权重。然而，在小批量单加速器和小规模节点推理设置中，例如边缘服务器、工作站、笔记本电脑和移动级系统，仅为了模型容量而添加多个加速器封装在物理和商业上通常不切实际 [^30] [^31] [^32]，即使单个加速器封装可能提供足够的算术和内存吞吐量用于部署。

为了解决内存容量瓶颈，内存供应商 [^33] [^34] 和最近的学术提案 [^35] [^36] [^37] [^38] [^39] 探索了新兴内存技术作为加速器附近的容量层。一个突出的例子是高带宽闪存（HBF）[^33] [^34]，它以 HBM [^22] [^23] [^40] 的形式因子堆叠密集的 3D NAND 闪存裸片，每个堆栈提供数 TB 级容量和 TB/s 级内存带宽。将 HBF 集成到加速器内存子系统的常见方法是使用芯片到芯片（D2D, Die-to-Die）链路 [^41] 将 HBF 与 HBM 菊花链连接，这允许在保持加速器引脚数量和简化内存控制器集成的同时扩展封装容量 [^34] [^35] [^36]。在这种组织方式中，LLM 权重在推理前预加载到 HBF 中，使 HBM 能够继续用于延迟敏感和动态生成的状态，例如 KV 缓存和中间激活值，否则这些状态可能会给 HBF 内存层带来高写延迟开销和耐久性问题 [^42]。因此，HBF 实际上充当模型参数的*只读*封装内存容量层，使其在单加速器和小规模节点推理系统中特别有吸引力，可以减少容量驱动的加速器数量。由于 HBF 是从 NAND 闪存而非 DRAM 构建的，其读延迟预计为微秒级 [^34] [^35] [^36]，大约比 HBM [^23] 高一到两个数量级。为了隐藏这种延迟并使 HBF 能够达到与 HBM 相当的读带宽，先前的设计 [^34] [^35] [^36] 利用*跨层权重预取*（inter-layer weight prefetching）[^43] 以及*平面级并行*（plane-level parallelism）[^44] [^45] [^46]：当加速器使用已放置在 HBM 基础裸片中 SRAM 暂存缓冲区的权重块计算当前层时，编译器或程序员指导的预取命令通过单个协调的多平面闪存读取操作将属于下一层的*粗粒度*权重块从 HBF 移动到 SRAM 暂存缓冲区，该操作集体返回数 MB 的权重数据（即*突发传输*）。随后的模型权重加速器请求（从加速器的末级缓存（LLC, Last-Level Cache）作为*细粒度*缓存未命中转发到 HBF）可以从暂存缓冲区提供服务，而不是直接从 HBF 提供，从而隐藏原始 NAND 闪存访问延迟。原则上，当暂存缓冲区的大小能够覆盖 Little 定律 [^47] 隐含的延迟-带宽积（latency-bandwidth product）且预取及时到达时，这允许加速器接近 HBM 侧的峰值内存吞吐量。

尽管 HBF 为扩展 LLM 推理的加速器附近内存容量提供了一条有前景的路径，但现有的 HBF 提案 [^34] [^35] [^36] 要么过度简化，要么未能解决几个挑战。首先，先前的设计 [^34] [^35] [^36] 依赖于显式 SRAM 暂存缓冲区和静态粗粒度编译器生成的预取提示来隐藏 HBF 读延迟。我们的分析（第 3 节）表明，这种方法存在两个低效之处。(i) 专用的 SRAM 暂存缓冲区引入了可避免的面积开销，因为 HBF *已经*包含可以集体暂存权重块的每平面页缓冲（page buffer）和缓存缓冲（cache buffer）。(ii) 静态粗粒度编译器生成的预取提示*无法*可靠地将 HBF 突发传输的发出与细粒度缓存行需求流对齐，因为 HBF 突发传输的消费顺序取决于运行时行为，这些行为来自应用程序（例如专家混合（MoE）专家路由、依赖 token 的注意力重用）和硬件（例如加速器侧缓存行请求交错），而静态提前层预取提示*无法*完全预测。其次，先前的工作 [^34] [^35] [^36] 在很大程度上未明确刷新管理。尽管 HBF 用作只读权重层，3D NAND 闪存仍需要维护操作来缓解电荷保持损失（retention loss）[^48] [^49] [^50] [^51] [^52] 和读干扰（read-disturb）[^48] [^53] [^51] [^52] [^54]。由于在 HBF 中，刷新操作可能比 HBM 访问长五个数量级 [^51] [^23]，在加速器的关键请求路径上调度它们可能会在操作持续时间内使推理停滞。第三，存在针对工作负载访问行为专门化和优化闪存管理层以提高其效率和降低其复杂性的优化机会被忽视。传统的固态硬盘（SSD）闪存转换层（FTL）[^51] [^55] [^56] [^57] [^58] [^59] [^60] [^61] [^62] [^63] 设计用于通用存储，其中需要异地更新（out-of-place update）、垃圾回收（garbage collection）和磨损均衡（wear leveling）来支持任意写入。然而，这些机制与 LLM 推理匹配不佳，因为权重在推理前写入一次且永不更新。

我们的*目标*是设计一个高效的用于 LLM 推理的 HBF 基板，将 HBF 作为加速器附近的容量层与 HBM 集成，同时解决上述识别的采用挑战。为此，我们提出了 FLINT（flash inference tier，闪存推理层），一个工作负载驱动的 HBF 基板。FLINT 的*核心思想*是从加速器实际产生的*动态*读访问流驱动 HBF 基板，而不是从*静态*编译时预测驱动。在运行时，加速器发出许多细粒度的 HBF 读请求，这些请求乱序到达但集中在少数权重块上。从中，FLINT 通过排序和合并细粒度读请求动态重构粗粒度突发传输请求；因此，多个细粒度请求可以通过*一次*协调的多平面 NAND 页读延迟来服务。FLINT 将相同的原则应用于读干扰缓解和地址转换，通过三种机制实现。

首先，FLINT 用与 HBF 基础裸片协同定位的硬件**突发缓冲控制器**替代编译器驱动的预取。因为 LLM 推理通过可预测的突发传输粒度扫描访问权重，突发缓冲控制器为活动突发传输提供缓存行请求服务，并在活动突发传输完成排空*之前*，*主动*向由前瞻窗口识别的下一个突发传输发出 HBF 请求。这使 HBF 通道持续占用。当当前突发传输流向加速器时，FLINT 已经向 HBF 发出了下一个突发传输请求，因为它根据活动突发传输的进度计时该请求，而不是从编译时固定的程序点计时。通过将突发传输计时移入硬件，FLINT 提供了两个主要优势。它 (i) 消除了编译器插入的预取指令，使 HBF 层对现有推理内核和软件堆栈透明；(ii) 消除了对专用 SRAM 暂存缓冲区的需求，因为每个 HBF 裸片内部已经存在的页缓冲和缓存缓冲集体为两个飞行中的突发传输提供了足够的缓冲。

其次，FLINT 引入了**幻影平面刷新**（phantom-plane refresh），这是一种利用 LLM 权重访问只读特性的连续刷新机制。每个 HBF 裸片为 $N$ 平面应用地址空间配备 $N{+}1$ 个物理平面。在任何时刻，$N{+}1$ 个物理平面中恰好有一个离线并扮演*幻影平面*的角色，而其余 $N$ 个平面以全带宽服务读请求。当活动平面 $A$ 上的块达到其读干扰阈值时，幻影平面刷新控制器从前台读路径分叉块的内容，并使用 $P$ 的独立编程电路将经过纠错码（ECC, Error Correction Code）校正的副本编程到幻影平面的空闲块中，避免了与 $A$ 上的读取的竞争。由于闪存编程操作仅在 $P$ 中执行，这些操作（占刷新成本的主导地位）*永远不会*占用正在服务解码读取的平面。第三，FLINT 采用了与 LLM 权重访问规律性相匹配的简化**只读 FTL 设计**。因为每次 HBF 访问都获取完整的突发传输，地址转换以突发传输粒度而不是页粒度维护。对于一个具有 $2\text{\,}\mathrm{MB}$ 突发传输的 $512\text{\,}\mathrm{GB}$ Gen-1 HBF 堆栈，这仅需要 256K 个条目，比传统页级 SSD FTL [^51] [^55] 少 $512\times$，因为一个突发传输条目替换了它并行获取的 512 个页条目。生成的 FTL 简化为突发传输转换表、块粒度重定位表和每个块一个读计数器，每个堆栈共 1.8 MB，用紧凑的、恒定时间的结构替换了 SSD 级 FTL 的大型、延迟敏感的元数据路径，该结构适合 HBF 基础裸片。

我们在六个生产 LLM 上评估 FLINT：五个 MoE 模型（DeepSeek-V3 [^7]、DeepSeek-V4-Pro [^6]、Qwen3-235B-A22B [^13]、Llama-4 Maverick [^14] 和 Kimi K2 [^15]）和一个密集模型（Llama-3.1-405B [^4]）。我们将 FLINT 与三个基线进行比较：(i) *HBM+SSD*，一旦模型权重超过 HBM 容量就将其溢出到快速封装外 SSD 的单 GPU 系统；(ii) *HBM-only*，一个多 GPU 系统，将模型分片到足够多的 GPU 封装上，以将所有权重保留在聚合 HBM 中；(iii) *H<sup>3</sup>* [^34]，先前的 HBM + HBF 设计，依赖于 HBM 侧暂存缓冲区和编译器生成的提前层预取提示。我们的结果表明，FLINT (i) 维持的有效 HBF 吞吐量比先前的 HBF 设计高 $6.2\times$；(ii) 与配备 SSD 的 GPU 系统、纯 HBM GPU 系统以及先前的混合 HBM + HBF 系统相比，解码吞吐量分别提高 $1{,}205\times$、$2.2\times$ 和 $6.2\times$，能耗分别降低 $408\times$、$1.1\times$ 和 $6.8\times$；(iii) 在满足 $50\text{\,}\mathrm{ms}$ TPOT SLO 的情况下，所需的 GPU 封装数量比纯 HBM GPU 系统减少 $3.1\times$（最多 $8\times$）；(iv) 为 HBF 裸片增加了较小的面积成本（$3.1~\%$），HBF 基础裸片增加 $3.9\text{\,}{\mathrm{mm}}^{2}$（$7\text{\,}\mathrm{nm}$ 工艺）。

我们做出以下关键贡献：

- 我们识别了 HBF 分层 LLM 推理的三个关键采用挑战：粗粒度静态预取未充分利用 HBF 通道，通道内刷新使前台读路径过度订阅，以及 SSD 级 FTL 为只读权重过度配置元数据和写路径硬件。
- 我们提出了 FLINT，一个工作负载驱动的 HBF 基板，围绕 LLM 权重访问的规律性协同设计了三种机制：(i) *硬件突发缓冲控制器*，使用每个 HBF 裸片内部已经存在的页缓冲和缓存缓冲，而不是专用的 SRAM 暂存缓冲区；(ii) *幻影平面刷新*，使刷新远离解码关键路径；(iii) *只读 FTL*，用用于 HBF 驻留权重突发传输的紧凑逻辑到物理地址转换替换 SSD 级任意写入支持。
- 我们在密集型和 MoE 模型上评估了 FLINT，表明 FLINT 提高了解码吞吐量并降低了能耗。

## 2 背景

**支持 HBF 的系统。** 最近的 HBF 提案 [^34] [^35] [^36] [^33] 将 NAND 闪存 [^64] 直接集成到加速器内存子系统中。图 1 显示了一个代表性的支持 HBF 的封装，其中 xPU、HBM 堆栈 [^23] [^22] [^40] 和 HBF 堆栈 [^34] [^35] [^36] [^33] 共同封装在硅中介层上。每个 HBM 堆栈在承载逻辑的*基础裸片*上垂直键合 12-16 个 DRAM 裸片，每个堆栈提供 $2436\text{\,}\mathrm{G}\mathrm{B}$ 的容量和 $1.22\text{\,}\mathrm{TB}\text{/}\mathrm{s}$ 的内存带宽 [^23]。HBF 遵循类似的形式因子，在 HBF 基础裸片上堆叠 NAND 闪存裸片（例如 16 个），每个堆栈提供 $5121024\text{\,}\mathrm{G}\mathrm{B}$ 的容量和 $1.62\text{\,}\mathrm{TB}\text{/}\mathrm{s}$ 的聚合 NAND 带宽 [^33] [^34]。在这两种内存中，数千个硅通孔（TSV, Through-Silicon Via）和微凸点（μbump）将内存裸片连接到基础裸片。基础裸片实现了组合这两种内存所需的控制和互连逻辑。HBM 基础裸片包含 DRAM 通道控制器、刷新和 ECC 逻辑、HBM PHY 以及朝向 xPU 的 D2D PHY [^41]。遵循当前的 HBF 文献 [^35] [^34] [^42]，HBF 基础裸片包含闪存控制器，我们将其建模为包括 FTL [^51] [^55]、NAND 命令序列器、NAND ECC 引擎以及朝向 HBM 基础裸片的 D2D PHY。因此，xPU 通过一个 D2D 链路 [^41] 连接到 HBM，而 HBM 通过另一个连接到 HBF，将这两个层菊花链连接在单个面向 xPU 的海岸线预算之后 [^34]。

Figure 1：支持 HBF 的 xPU 封装概述。

这种物理集成增加了 xPU 封装中的内存容量，但使闪存可用作 xPU 内存层还需要隐藏 NAND 延迟并保持熟悉的内存接口。因此，当前的提案 [^34] [^35] [^36] 将 HBM 和 HBF 暴露为统一的物理地址空间，HBF 通过 HBM 基础裸片透明访问 [^34] [^35] [^36]。为了支持此模型，HBM 基础裸片添加了三种机制。首先，*地址解码器*将地址空间划分为 (i) HBM 驻留区域，用于延迟敏感和写密集型状态，例如 KV 缓存、激活值和运行时元数据，以及 (ii) HBF 驻留区域，用于只读推理状态，例如在部署时预加载到 HBF 中的 LLM 权重。地址解码器将每个 xPU 请求（在基于图形处理单元（GPU, Graphics Processing Unit）的系统中以*细粒度* LLC 未命中的形式）路由到本地 HBM bank 或通过 HBM $\rightarrow$ HBF D2D 链路路由到 HBF 堆栈。其次，*延迟隐藏缓冲区*（LHB, Latency-Hiding Buffer）[^34]，在 HBM 基础裸片中实现为 MB 级 SRAM，从 HBF 暂存预取的权重块。此缓冲区隐藏 NAND 页读延迟，该延迟在微秒范围内 [^34] [^35]，比 HBM 访问长两到三个数量级 [^23]。第三，*预取控制器*消费编译器或程序员生成的预取指令 [^43]，并通过 HBM $\rightarrow$ HBF D2D 链路重新填充 LHB。

**HBF 组织结构。** 3D NAND 闪存子系统被组织为组件层次结构，如图 2 所示。一个 HBF 堆栈（图 1）包含多个（例如 16 个）闪存裸片 [^33] [^34]。每个*闪存裸片*（图 2a）围绕中央 TSV 阵列集成数十个（例如 32 个）闪存*平面*，TSV 阵列通过裸片堆栈传播命令、地址和数据信号 [^36] [^35]。一个闪存*平面*（图 2b）由数百个（例如 256 个）NAND 闪存*块*和外围 CMOS 层中的两个小 SRAM 结构组成：*页缓冲*和*缓存缓冲* [^51]。页缓冲锁存当前正在感测或编程的页，而缓存缓冲保存先前感测的页。一个 NAND 闪存*块*（图 2c）是最小的擦除单元，组织为 *NAND 串*的 3D 阵列。NAND 串是沿位线的数百个（例如 256 个）*闪存单元*的垂直列。该串通过串选择晶体管在顶部连接到位线（BL），在底部连接到公共源线。多个（例如 4 个）NAND 串通过各自的串选择晶体管共享每条位线，允许每个块包含数千个页（例如 1024 页）。同一水平层中的闪存单元共享一条*字线*（WL）；字线与相交的位线和选定的串一起形成一个*页*（图 2，高亮显示），这是最小的读取和编程单元。通过这种组织，一个具有 16 个裸片、每个裸片 32 个平面、每个平面 256-512 个块、每个块 1024 页和 $4\text{\,}\mathrm{kB}$ 页的 HBF 堆栈提供 $5121024\text{\,}\mathrm{G}\mathrm{B}$ 的单层单元（SLC, Single-Level Cell）（即每个闪存单元一位，具有两个阈值电压电平）容量，涵盖当前的 HBF Gen-1 和即将推出的 Gen-2 设计点 [^33] [^36]。

Figure 2：NAND 闪存裸片组织结构概述。

**NAND 闪存操作。** 闪存单元将一个或多个位存储为陷在其通道周围的电荷捕获层中的电荷。NAND 闪存支持三种基本操作：*页读取*、*页编程*和*块擦除* [^51]。首先，*页读取*感测所选字线上每个闪存单元的阈值电压，并将数据传输到页缓冲。将闪存单元作为 SLC 操作每次读取需要一次感测操作，在*现代* SLC NAND [^35] [^33] [^65] [^66] 中产生 $12\text{\,}\mathrm{\SIUnitSymbolMicro s}$ 的页读延迟 $t_{R}$。其次，*页编程*将电荷注入所选字线的单元，使它们从擦除状态转换到编程状态。已编程的页*无法*在不首先擦除其块的情况下被覆盖。页编程大约需要 $50\text{\,}\mathrm{\SIUnitSymbolMicro s}$。第三，*块擦除*从块中的每个单元移除陷获电荷，将块返回到擦除状态，并且是清除已编程单元的唯一方法。块擦除大约需要 $3\text{\,}\mathrm{ms}$ [^51]。

**闪存中的读干扰。** 重复操作和时间逐渐偏移闪存单元阈值电压，最终导致读取错误 [^48]。两种机制主导这种漂移。首先，*读干扰*在对同一块的许多读取中累积，因为每次读取都将所有未选择的字线偏置到高通过电压 [^53]。其次，*电荷保持损失*随着时间推移而累积，因为陷获的电荷缓慢地从单元泄漏 [^49]。为了限制由此产生的误码率，闪存控制器定期执行*刷新*：读取块，ECC 校正任何错误，将校正后的数据重新编程到新位置，并擦除过时的块。刷新一个 SLC 块需要一次块擦除，约 $3\text{\,}\mathrm{ms}$，加上每页一次编程，例如 1024 页，每次约 $50\text{\,}\mathrm{\SIUnitSymbolMicro s}$，总共约 $55\text{\,}\mathrm{ms}$ [^51] [^48]。对于 SLC NAND，由于读干扰，块必须在对该块进行大约 $10^{5}$ – $10^{6}$ 次读取后刷新，或由于电荷保持损失在数年后刷新 [^51] [^52]。

## 3 动机

在本节中，我们首先强调配备 HBF 的系统为容量受限推理场景提供的机会。其次，我们识别先前 HBF 架构用于 LLM 推理的三个主要缺陷：(i) 静态预取未充分利用 HBF 通道；(ii) 刷新与前台读取竞争并可能使 HBF 通道饱和；(iii) SSD 级 FTL 为读为主的推理工作负载保留了不必要的写路径机制和过度配置的元数据。

### 3.1 HBF 作为容量权重层的案例

**容量强制扩展推理的局限性。** 我们观察到，容量驱动的 LLM 推理部署导致通信、同步和负载不平衡开销。图 3（顶部）分解了*最小适配部署*（即以目标数据精度存储模型权重所需的最少 GPU 封装数量）的每 token 时间，上下文大小为 128K token，批次大小变化（$bsz\in\{1,4,16,64\}$），针对六个不同的 LLM（即 Llama-4 Maverick [^14] 使用四个 B200 GPU 封装，Qwen3-235B-A22B [^13] 使用四个 B200 GPU 封装，DeepSeek-V4-Pro [^6] 使用六个 B200 GPU 封装，Llama-3.1-405B [^4] 使用八个 B200 GPU 封装，Kimi K2 [^15] 使用六个 B200 GPU 封装，DeepSeek-V3 [^7] 使用八个 B200 GPU 封装）；有关我们的实验方法，请参见第 5 节。我们将每 token 时间分为通信、同步、内存和计算。图 3（底部）显示了解码步骤的内存流量在 GPU 封装上分布的均匀程度：每个单元报告一个封装的内存带宽利用率比平均内存流量高或低多少百分比。我们做出三个观察。

![Refer to caption](imgs/img-001-fig2_motiv_scaleout_utildev.png)

Figure 3：在 128K token 上下文和不同批次大小下最小适配 HBM-only 部署的开销：（顶部）执行时间分解，（底部）内存流量不平衡。

首先，在小批次大小（$bsz\!=\!1$ 到 $4$）下，封装间通信和同步共同占每 token 时间的 $52\text{\,}\mathrm{\%}$ 到 $85\text{\,}\mathrm{\%}$，在 $bsz\!=\!64$ 时仍为 $22\text{\,}\mathrm{\%}$ 到 $61\text{\,}\mathrm{\%}$。其次，大部分执行时间花费在层屏障等待上（在 $bsz\!=\!1$ 到 $4$ 时占每 token 时间的 $51\text{\,}\mathrm{\%}$ 到 $79\text{\,}\mathrm{\%}$），因为物理封装间通信很少阻塞（仅 $0.4\text{\,}\mathrm{\%}$ 到 $9.7\text{\,}\mathrm{\%}$ 的封装间通信阻塞计算）。高同步开销的主要原因是*专家路由不平衡*。在该范围内，最繁忙的 GPU 封装读取的路由专家权重字节数是平均封装的 1.4$\times$ 到 4$\times$，在 $bsz\!=\!64$ 时降至 1.1$\times$，因为一个 token 最多路由到模型 128-384 个专家中的 8 个，因此*无法*均匀加载每个 GPU 封装，而更大的批次路由足够多的 token 以到达并填充所有封装。提前完成的 GPU 封装在屏障处等待，直到最繁忙的封装到达。第三，加速器计算*仅*占 $bsz\!=\!1$ 到 $4$ 时每 token 时间的 $0.1\text{\,}\mathrm{\%}$ 到 $1.9\text{\,}\mathrm{\%}$，在 $bsz\!=\!64$ 时上升到 $5.9\text{\,}\mathrm{\%}$。

**解除容量强制扩展。** 为了隔离仅容量约束的成本，我们将最小适配部署与*容量解除*的预言机进行比较，这是同一个 HBM-only 系统，但放宽了权重容量约束，因此权重和 KV 缓存始终适合*单个* GPU 封装。在这个模型中，GPU 封装*仅*为了更高的内存和计算吞吐量而复制。图 4 报告了每个系统在 $50\text{\,}\mathrm{ms}$ TPOT SLO 内为不同 LLM 推理模型提供服务所需的 GPU 封装。我们做出三个观察。首先，在 $bsz\!=\!1$ 时，预言机在*单个* GPU 封装上为每个 MoE 模型提供 SLO 内的服务，而最小适配部署需要四到八个，因此容量约束平均过度配置 GPU 封装 $4.6\times$。其次，过度配置随着批次增长而缩小，但*不会*消失（$bsz\!=\!64$ 时 $1.9\times$ 过度配置）。第三，密集型 Llama 3.1-405B 提供了不同的趋势，在 $bsz\!=\!1$ 时仅节省 $2\times$ GPU 封装，在 $bsz\!=\!64$ 时*没有*节省（两个系统都是 128 个封装），因为每个 token 读取一次所有权重需要许多封装的聚合带宽。

Figure 4：在 128K token 上下文大小下满足 $50\text{\,}\mathrm{ms}$ TPOT SLO 所需的 GPU 封装。
### 3.2 现有 HBF 系统的局限性

静态预取未能充分利用 HBF 通道。HBF 读操作从 NAND 闪存页感知开始，耗时 $t_{R}$ 纳秒（例如 $12\text{\,}\mathrm{\SIUnitSymbolMicro s}$），每个平面返回几千字节数据（例如 $4\text{\,}\mathrm{kB}$ 页）。要接近 HBM 通道的 $\mathrm{TB}\text{/}\mathrm{s}$ 级带宽，HBF 控制器必须将这个固定的页读延迟分摊到多个平面上：例如，在 HBF 堆栈的全部 512 个平面上对相同的（块，页）坐标进行协调感知，可在一个 $t_{R}$ 内返回一次 $2\text{\,}\mathrm{MB}$ 的突发传输。这个突发传输大小与通道带宽延迟积相匹配，$\text{BDP}=$1\text{\,}\mathrm{TB}\text{/}\mathrm{s}$\times t_{R}=$2\text{\,}\mathrm{MB}$$，因此是维持峰值 HBF 读带宽所需的**最小**粒度。先前的 HBF 设计 [^34] [^35] [^36] 通过配置两个暂存缓冲槽来采用这个 BDP 大小的工作点：一个突发传输向 GPU 排空，下一个突发传输从 HBF 传输中。这些槽使用编译器生成的、针对模型权重的每层预取提示 [^43] 来填充，目标是对 GPU 隐藏 NAND 闪存页读延迟。为了测量静态控制器如何使用 HBF 通道，我们运行了先前的 H<sup>3</sup> 设计 [^34]，它按编译时顺序提前一层预取突发传输，并将从 HBF 获取的每个字节分类为被 GPU 消耗或被浪费。图 5(a) 展示了在上下文大小为 128K token、$bsz\in\{1,4,16,64\}$ 时，H<sup>3</sup> 突发传输流量的浪费比例，面板 (b) 和 (c) 追踪了浪费的根本原因。我们有三个观察。

Figure 5：静态 H<sup>3</sup> 预取器下的 HBF 通道使用情况。

首先，每种架构的浪费都很大。MoE 模型在每个批次大小下浪费 86% 到 96% 的流量。其次，浪费**不是**预取覆盖率问题。图 5(b) 为 H<sup>3</sup> 提供了预言预取器，为**每个**候选突发传输在相同的提前一层时机发出提示。完美覆盖率在所有六个模型中**最多**改变 3% 的服务批次吞吐量（在 $bsz\!=\!16$ 到 $64$ 时为 $0.90\times$ 到 $1.03\times$），仅在批次 1 时在三个 MoE 模型上恢复 $2.0\times$ 到 $2.8\times$，并且在每个批次大小下严格**损害** DeepSeek-V3（$0.83\times$ 到 $0.92\times$），因为全覆盖流驱逐了活跃突发传输来为预取的突发传输腾出空间。第三，我们观察到重新获取的发生要么是因为预取提示太晚，要么是因为暂存缓冲中的数据被频繁驱逐，如图 5(c) 所示。在图中，对于每个重新获取的突发传输，我们测量从其驱逐到下次需求的时间，以一层执行时间的倍数表示；值为 1 意味着突发传输在离开缓冲区一层时间后被再次需求，这也是提前一层提示可以拥有的最大提前量，因此虚线标记为 1，表示**任何**静态提示可以起作用的**最早**时机。低于区域的重新获取比那个时间更早返回，所以提示在结构上**太晚了**。我们注意到在 $bsz\!=\!1$ 时，每个模型的整个分布都位于**太晚**区域，中位数返回时间为层时间的 $0.12\times$ 到 $0.45\times$。上方区域的重新获取（在 $bsz\!=\!64$ 时占主导）留出了预取提示起作用的时间，但此时每层活跃集超过了暂存缓冲容量，因此重新发出的预取通过驱逐其他活跃突发传输而**频繁驱逐**缓冲。

通道内刷新使 HBF 通道饱和。一个朴素的 HBF 控制器会在前台读使用的同一通道上刷新块，这代价极高。单个块刷新的成本为一次块擦除加上每页一次编程：$t_{\text{refresh}}=t_{\text{ERASE}}+1024\times\,t_{\text{PROG}}=$54.2\text{\,}\mathrm{ms}$$，其中 $t_{\text{ERASE}}=$3\text{\,}\mathrm{ms}$$，$t_{\text{PROG}}=$50\text{\,}\mathrm{\SIUnitSymbolMicro s}$$。在擦除前读出块的 1024 页还需要额外的 $1024\times t_{\text{R}}$，我们保守地忽略了这部分。这比单次页读长四个数量级以上，并在整个持续时间内停滞刷新块所在平面的**所有**前台读。我们在 H<sup>3</sup> 基线下量化这种刷新压力。每个闪存块在必须刷新之前可以容忍保守的 SLC 读干扰阈值 $N_{\text{disturb}}=10^{6}$ 次页读 [^34] [^51]。直观地说，刷新操作至少可以由两种机制触发：(i) **原地批量刷新**，其中所有按块读计数器一起初始化，所有始终开启的块在同一 token 达到刷新阈值；(ii) **原地分布式刷新**，其中按块读计数器初始化时分散开，允许稳定的刷新流与前台读交错。图 6 展示了六个 LLM 在 $bsz\!=\!1$ 和上下文长度 128K token 时每个解码步骤因刷新引起的停滞。我们有两个观察。首先，原地批量刷新在累积的刷新到期时会使 HBF 通道停滞 $26\text{\,}\mathrm{s}$ 到 $22\text{\,}\mathrm{min}$，因为对齐的读计数器使数千个块同时到期，每个块刷新操作占用通道 $54.2\text{\,}\mathrm{ms}$。其次，原地分布式刷新通过在时间维度上分散刷新工作而改善批量刷新。然而，稳定的刷新流仍然在每个解码步骤平均插入 $0.7\text{\,}\mathrm{s}$ 的刷新服务（$0.09\text{\,}\mathrm{s}$ 到 $1.8\text{\,}\mathrm{s}$）。

Figure 6：每个解码步骤因刷新引起的停滞。

SSD 级 FTL 对读路径过度配置。传统 SSD FTL [^51] [^55] 是为任意主机写入设计的。因此，它包括用于异地更新、垃圾回收、磨损均衡、空闲块分配和崩溃一致性的硬件单元。然而，对于作为 LLM 推理权重层的 HBF，这些机制是**不必要的**，因为模型权重在部署时编程一次，在推理期间保持只读。表 1 总结了主要的 SSD 级 FTL 组件、它们在 HBF Gen-1 SLC 设计点的近似成本，以及它们是服务于读路径还是写路径。九个组件中有五个是纯写路径的，对只读权重访问**没有**任何好处。其余读侧组件在突发传输粒度转换下要么变得小得多，要么移出前台路径。这激励了一个专门用于只读、突发传输粒度访问的 HBF FTL，而不是直接导入 SSD 级写路径机制。

Table 1：主要 SSD 级 FTL 组件。

|  | 页级 L2P（$1\text{\,}\mathrm{GB}$ DRAM） | ECC 引擎（$<\!$1\text{\,}{\mathrm{mm}}^{2}$$） | 刷新调度器（计数器） | 坏块映射（$\mathrm{K}\mathrm{B}$ 表） | 垃圾回收（$530\text{\,}\mathrm{\%}$ 带宽） | 磨损均衡（P/E 计数器） | 异地缓冲（$\mathrm{M}\mathrm{B}$ SRAM） | 擦除块分配（$\mathrm{K}\mathrm{B}$ 表） | 写日志（$\mathrm{M}\mathrm{B}$ SRAM） |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 读路径 | ✓ | ✓ | ✓ | ✓ |  |  |  |  |  |
| 写路径 | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

## 4 FLINT 概述

FLINT 是一个工作负载驱动的 HBF 基底，其目标是以低硬件和软件开销维持 HBM 侧的内存吞吐量以进行 LLM 推理。FLINT 的**核心思想**是从加速器实际产生的**动态**读流驱动 HBF 访问路径，而不是从**静态**编译时预测，利用权重访问的突发传输粒度、只读特性。FLINT 通过三种机制实现这一想法：(i) 硬件**突发缓冲控制器**（第 4.1 节）；(ii) **幻影平面刷新**（第 4.2 节）；以及 (iii) **只读 FTL**（第 4.3 节）。

### 4.1 突发缓冲控制器

突发缓冲控制器是 HBF 基底芯片裸片中的硬件单元，将加速器的细粒度缓存行读流转换为粗粒度、平面并行的 HBF 突发传输。其目标是保持 HBF 数据路径持续占用，而无需 HBM 侧 SRAM 暂存缓冲或预取提示。图 7 展示了突发缓冲控制器的三个主要组件。首先，**缓存请求队列**（图 7 中的 ①）在 HBM 基底芯片裸片的地址解码器将它们重定向到 HBF 基底芯片裸片后，缓冲对 HBF 驻留权重的缓存行读请求。其次，**缓存行到页映射表**（②）使用只读 FTL（第 4.3 节）维护的突发传输粒度转换，按目标（页，块）对对排队的缓存行请求进行分组。**缓存行到页映射表**弥合了加速器缓存行请求与 NAND 闪存页读原语之间的粒度不匹配，因为单次页读操作可以服务驻留在同一物理页中的多个缓存行。第三，**突发传输调度器**（③）使用预定义的访问调度策略（例如，先就绪、先到先服务 [^67] [^68]）从**缓存行到页映射表**选择下一个（页，块）坐标，并将其作为**突发传输**发出，即在每个闪存芯片裸片的每个平面上对相同（页，块）坐标进行平面并行页读。

Figure 7：FLINT 突发缓冲控制器概述。

突发缓冲控制器分三个主要步骤运行，如图 7 所示。在第一步中，缓存行请求（来自加速器）进入**缓存请求队列**（①），并根据其目标（页，块）对在**缓存行到页映射表**（②）中分组。在示例中，六个待处理的缓存行请求合并为两个页级组，（pg#0, blk#0）和（pg#0, blk#1），每组覆盖三个请求。在第二步中，突发传输调度器出队第一个页级组（遵循预定义的调度算法）并将其作为 burst#0 发出，目标为（pg#0, blk#0）（③）。每个平面并行激活 blk#0 并感知 pg#0（④），支付一次 NAND 闪存页读延迟以用 burst#0 的平面驻留切片填充其页缓冲（⑤）。在第三步中，当 burst#0 从页缓冲通过 D2D 链路排空到 HBM 基底芯片裸片然后到加速器时，调度器发出 burst#1，目标为（pg#0, blk#1）（⑥）。每个平面并行感知 blk#1 的 pg#0（⑦）；新数据填充页缓冲，而 burst#0 的数据移入缓存缓冲并继续排空（⑧）。因为页缓冲和缓存缓冲是不同的每平面锁存器，所以下一个突发传输的 NAND 闪存感知与当前突发传输的 I/O 排空重叠。在稳态下，控制器每个排空间隔向 HBM 基底芯片裸片呈现一次完整的突发传输，而不是每个页读延迟加排空间隔。这是达到峰值 HBF 读带宽所需的时序条件。流水线是自维持的：缓存行到页映射表观察待处理请求流，调度器可以在当前突发传输从页缓冲移动到缓存缓冲后立即发出下一个突发传输。因此，FLINT 利用 HBF 中现有的每平面页缓冲和缓存缓冲来隐藏 NAND 页读延迟，而无需编译器插入的预取或专用 SRAM 延迟隐藏缓冲区。

### 4.2 幻影平面刷新

幻影平面刷新是一种后台维护机制，从加速器可见的读路径中移除 NAND 闪存刷新。该机制为每个闪存芯片裸片配置一个额外的物理闪存平面，并将其用作旋转的**幻影平面**。在任何时候，$N$ 个逻辑平面服务前台闪存读（来自加速器），而额外的幻影平面在后台吸收刷新流量。每个块携带一个读计数器，在读干扰阈值处触发，触发点交错排列，使块作为稳定的细流而不是风暴到期（第 3 节）；当前源平面的到期块逐页接收 ECC 校正的副本到幻影平面的空闲块中。一旦块的复制完成，**幻影平面刷新控制器**在块粒度重定位表中重新映射该块，擦除空出的块，并将其返回到空闲块池。源平面的空出块累积到下一个幻影平面，因此幻影角色在物理平面之间轮转，每个平面每 $N{+}1$ 个旋转周期 $T_{rot}$ 重新编程一次。

图 8 展示了组成幻影平面刷新控制器的四个新硬件结构（加上标准 ECC 引擎）。首先，**按块刷新状态**为每个块保存一个读计数器，在交错的干扰阈值处触发刷新，以及**块粒度重定位表**及其空闲块池，记录支持每个逻辑块的物理块。控制器在复制完成时逐块更新重定位表，因此每次前台读都观察到一致的、单周期映射。一个小的**逻辑到物理平面映射**记录哪个物理平面当前持有幻影角色，并从读条带中屏蔽它。其次，**迁移位图**跟踪源平面的哪些（块，页）条目已经在每个旋转中复制到幻影平面。迁移位图是必需的，因为 LLM 推理在一个旋转周期内多次重新读取热权重页，而每个页必须只编程到幻影平面一次。如果不避免重复，刷新路径会在每次读时尝试编程一个页，导致刷新路径溢出或由于页读和编程吞吐量之间的不匹配而阻塞前台读。<sup>1</sup> 第三，**编程队列**将位图接纳与 NAND 闪存编程解耦。它接受来自前台读和扫描器读的 ECC 校正的首次出现页，并以较慢的每平面编程速率将去重流排空到幻影平面。第四，**扫描器**提供冷页覆盖。前台读机会性地将热页迁移到幻影平面，但它们可能**不会**在旋转周期内触及源平面的每个（块，页）条目。因此，扫描器扫描迁移位图以查找位仍然清零的条目，并向这些页发出低优先级读。返回的页经过 ECC 校正，插入编程队列，并编程到幻影平面。

Figure 8：幻影平面刷新控制器。

幻影平面旋转周期分四个主要步骤进行。首先，幻影平面刷新控制器选择一个活跃源平面，例如 $A_{1}$，和一个幻影平面 $P$（图 8 中的 ①）。当前台请求从 $A_{1}$ 读取页时，感知数据到达 HBF 基底芯片裸片并通过 ECC 引擎（②）。校正的码字然后分叉，一份副本作为正常读响应返回加速器，而另一份进入刷新路径。其次，使用页的（块，页）索引查询迁移位图（③）。如果位清零，控制器设置它并将校正的页排队到编程队列以编程（④）；如果位已经设置，则丢弃刷新副本，因为该页在当前旋转期间已经迁移。第三，在旋转周期完成之前，后台扫描器遍历迁移位图并为位仍然清零的条目发出低优先级读（⑤）；扫描器因此也保证了通过完成，并且数据保持无错误，即使系统空闲且没有 HBF 读到达。第四，当所有位图条目都设置时，$P$ 包含 $A_{1}$ 的完整 ECC 正确副本（⑥）。随着每个块的位图条目填充，控制器在块粒度重定位表中将该块重新映射到 $P$ 中的新副本，擦除空出的块，并将其返回到空闲块池；当 $A_{1}$ 的所有块都迁移后，排空平面的块形成下一个旋转的池，$A_{1}$ 成为下一个幻影平面（未显示）。

每平面编程吞吐量设置旋转步骤，$T_{\text{rot}}\geq C_{\text{plane}}/\text{BW}_{\text{prog}}=$12.5\text{\,}\mathrm{s}$$，因此对所有 $N{+}1$ 个平面的完整通过在大约七分钟内完成，比冷块所需的 SLC 保持裕度小四个数量级。热块则按其计数器的时间表刷新，它们的最坏测量需求为每堆栈 $0.86\text{\,}\mathrm{GB}\text{/}\mathrm{s}$（第 3 节），适合十六个幻影平面编程的 $1.28\text{\,}\mathrm{GB}\text{/}\mathrm{s}$。

### 4.3 只读 FTL 设计

FLINT 使用只读 FTL 将每个逻辑 LLM 权重突发传输请求转换为突发缓冲控制器读取的物理 HBF（块，页）坐标。具体来说，FLINT 在 HBF 基底芯片裸片中采用单个**突发传输转换表**。每个条目将逻辑突发传输索引映射到物理（块，页）坐标。在 $512\text{\,}\mathrm{G}\mathrm{B}$ 堆栈上有 $2\text{\,}\mathrm{M}\mathrm{B}$ 突发传输，该表包含 256K 条目，占用大约 $1\text{\,}\mathrm{M}\mathrm{B}$ 的基底芯片裸片 SRAM，比页粒度 FTL 小几个数量级。该表在模型加载期间从编译器生成的权重布局填充一次，并在整个推理过程中保持不变。因此，每次前台访问执行单周期 SRAM 查找，并获得突发缓冲控制器用于发出相应平面并行读的物理坐标。通常由完整 FTL 处理的职责要么是不必要的，要么移出前台路径。异地更新和垃圾回收可以避免，因为权重在推理期间**不会**被修改。磨损均衡由幻影平面刷新（第 4.2 节）隐式提供，它旋转幻影角色并随时间均匀地重新编程平面。当前幻影平面的临时排除由刷新控制器维护的逻辑到物理平面映射处理。

### 4.4 写路径：模型加载和持久化

模型加载和地址条带化。运行时在部署时使用固定映射函数写入模型一次，该函数将每个 $2\text{\,}\mathrm{MB}$ 突发传输放置在突发缓冲控制器期望的物理布局中。该布局确保一个突发传输可以通过单个平面并行 NAND 感知获取。容量为 $C=$512\text{\,}\mathrm{GB}$$ 和突发传输大小为 $B=$2\text{\,}\mathrm{MB}$$ 的 HBF Gen-1 SLC 堆栈包含 $N_{\text{burst}}=C/B=2^{18}$ 个突发传输。每个突发传输跨 HBF 堆栈的所有 $D{\times}P=16{\times}32=512$ 个平面条带化，有 $D$ 个芯片裸片，每个平面一个 $4\text{\,}\mathrm{kB}$ 切片。对于突发传输索引 $b\in[0,N_{\text{burst}})$ 和每块 $N_{\text{pg/blk}}=1024$ 页，公共物理坐标为 $\operatorname{block}(b)=\lfloor b/N_{\text{pg/blk}}\rfloor$ 和 $\operatorname{page}(b)=b\bmod N_{\text{pg/blk}}$。突发传输的切片 $s\in[0,512)$ 放置在 $\operatorname{die}(s)=\lfloor s/P\rfloor$ 和 $\operatorname{plane}(s)=s\bmod P$ 中的相同（块，页）坐标。因此，每个逻辑突发传输映射到一个在所有 512 个平面上共享的物理（块，页）坐标，而切片到平面的分配是隐式的。突发传输转换表（第 4.3 节）仅存储每个逻辑突发传输索引的紧凑（块，页）坐标。

断电恢复。尽管 HBF 是非易失性的，FLINT **不**依赖于在意外断电后保留驻留权重。停机持续时间是无界的，在任意保持漂移后保证正确性需要持久的刷新状态、读干扰计数器和恢复元数据。维护这种状态会重新引入 FLINT 刻意保持在前台推理路径之外的写路径支持。相反，FLINT 将每次上电视为全新安装（我们估计需要 $t_{\text{erase}}+t_{\text{reload}}\approx$6.7\text{\,}\mathrm{min}$$）。

## 5 方法论

我们使用内部的跟踪驱动模拟器评估 FLINT，该模拟器对权重读跨越的五个层级建模，即流式多处理器（SM）、片上 L2 缓存、HBM、暂存缓冲和 HBF。它消耗由 WSE 工作负载模型 [^69] 生成的每 SM 计算、内存、通信和同步事件流。在多封装配置中，它对跨 GPU 封装边界的**每次**传输收费，并在层屏障处停滞每个 GPU 封装，直到其对等方到达，因此多封装基线支付它们的互连和同步成本。我们使用 Ramulator 2.0 [^70] 校准 HBM 模型，用跨越四个批次大小和四个上下文长度的 LLM 推理跟踪的地址流驱动它。我们从 Ramulator 观察到，持续到峰值 HBM 带宽为 $67.869.9\text{\,}\mathrm{\%}$，并且**不**随模型、批次大小或上下文长度变化。我们忠实地对 B200 级加速器 [^21] 建模，从跟踪携带的张量形状推导算术，并以峰值吞吐量和机器利用率因子的乘积执行它。解析算术并将保真度用于内存系统是最近学术 LLM 推理模拟器采用的相同方法 [^71]。我们的能量模型对内存和 GPU 间流量按位收费，而 GPU 算术按操作字节计算。表 2 列出了我们的系统参数。

Table 2：模拟系统配置。

| GPU | B200（Blackwell）[^21]；$148$ 个 SM，$2.5\text{\,}\mathrm{GHz}$；每 SM 每周期 $11\,000$ fp16 MAC；MFU $0.5$；L2 $126\text{\,}\mathrm{MB}$，$21\text{\,}\mathrm{TB}\text{/}\mathrm{s}$ |
| --- | --- |
| HBM3e | $192\text{\,}\mathrm{GB}$，$8\times$1\text{\,}\mathrm{TB}\text{/}\mathrm{s}$$ 堆栈 [^23]；校准 $0.70$ 持续/峰值；行命中/未命中 $70$ / $105\text{\,}\mathrm{ns}$；$20\text{\,}\mathrm{GB}$ KV 预留 |
| HBF | Gen-1 SLC [^33] [^34]；$4\text{\,}\mathrm{TB}$，$8\times$（$512\text{\,}\mathrm{GB}$，$1\text{\,}\mathrm{TB}\text{/}\mathrm{s}$）堆栈；16 个芯片裸片/堆栈，32 个平面/芯片裸片，256 个块/平面，$$1024$\times$4\text{\,}\mathrm{kB}$$ 页/块；$t_{R}/t_{\text{PROG}}/t_{\text{ERASE}}=$12\text{\,}\mathrm{\SIUnitSymbolMicro s}$/$50\text{\,}\mathrm{\SIUnitSymbolMicro s}$/$3\text{\,}\mathrm{ms}$$ |
| 可靠性 | 读干扰 $1\text{\times}{10}^{6}$ 次感知/块；$1\text{\times}{10}^{5}$ P/E 周期/块；$>\!1$ 年寿命终止保持；原地块刷新 $54.2\text{\,}\mathrm{ms}$，跨 512 个平面/堆栈 |
| 暂存 | 延迟隐藏缓冲区（LHB）$2\text{\,}\mathrm{MB}$/槽，$5000$ 周期最小驻留；$2\text{\,}\mathrm{MB}$ 突发传输（$512$ 次页感知）；权重跨堆栈块条带化；D2D $1\text{\,}\mathrm{TB}\text{/}\mathrm{s}$/堆栈 [^41] |
| 互连 | NVLink，每 GPU 每方向 $18\times$450\text{\,}\mathrm{GB}\text{/}\mathrm{s}$$；$800\text{\,}\mathrm{ns}$/跳；每层屏障收敛 |
| SSD | PCIe Gen5 $\times$ 4 [^55]；$14\text{\,}\mathrm{GB}\text{/}\mathrm{s}$；$40\text{\,}\mathrm{\SIUnitSymbolMicro s}$ 读 |
| 能量 | GPU $1000\text{\,}\mathrm{W}$ TDP / $400\text{\,}\mathrm{W}$ 同步旋转 / $100\text{\,}\mathrm{W}$ 空闲；ALU $0.32\text{\,}\mathrm{pJ}\text{/}\mathrm{B}$ [^71]；LHB 泄漏 $50\text{\,}\mathrm{mW}$；按位：HBM $4$，HBF 读 $20$（扫描 $1025$），HBF 编程 $100$，D2D $1$，NVLink $1.3$ [^71]，SSD $100$ $\mathrm{pJ}\text{/}\mathrm{bit}$ |

工作负载。我们在六个生产 LLM 上评估 FLINT，包括五个 MoE 模型，即 DeepSeek-V3 [^7]、DeepSeek-V4-Pro [^6]、Qwen3-235B-A22B [^13]、Llama-4 Maverick [^14] 和 Kimi K2 [^15]，以及一个密集模型 Llama 3.1-405B [^4]。每个模型以其原生数据精度运行。我们使用 WSE 工作负载生成器 [^69] 在四个批次大小 $bsz\!\in\!\{1,4,16,64\}$ 和四个上下文长度 $\{2,8,32,128\}\,\text{K}$ token 下生成全模型解码跟踪。除非另有说明，我们报告在最大评估上下文长度下的结果。我们从服务 MMLU [^72] 提示的**真实** GPU 部署中捕获五个 MoE 模型的路由专家分布，并用测量的分布驱动**每个** MoE 跟踪。

基线。我们将 FLINT 与三种部署进行比较。(i) **HBM+SSD** 保留一个 GPU，并在权重超过封装的 $192\text{\,}\mathrm{GB}$ HBM 后将权重溢出到 NVMe SSD。(ii) **HBM-only** 在聚合 HBM 中保存整个模型，**没有** HBF 层，跨仅保存权重的最少封装分片；当 KV 缓存超过封装剩余的内存容量时，我们将单元格标注为**容量不可行**，而不是重新分片。(iii) **H<sup>3</sup>** [^34] 保留一个 GPU 封装，并在两个 LHB 槽中使用 FIFO 驱逐暂存突发传输，从编译器生成的提前一层提示发出。我们**仅**在编译器可以在门控层运行之前知道地址的情况下生成预取提示。

## 6 评估

### 6.1 LLM 推理分析

**HBF 带宽。** Fig. 9 展示了 H³ 和 FLINT 在 6 个模型上、批次大小为 {1,4,16,64}、128K 上下文长度下的实际 HBF 带宽，分解为有效流量和重复获取流量（左侧 y 轴，条形图），以及重复获取流量占总 HBF 流量的比例（右侧 y 轴，折线图）。我们观察到三点。第一，FLINT 将 HBF 通道转化为有效的权重带宽，因为它将每个获取的突发传输保留在 HBF 的页缓冲和缓存缓冲中，直到 GPU 消耗完毕。FLINT 有效利用了其获取的 90–97% 的 HBF 流量，在 MoE 模型上维持了 1.9–3.6 TB/s 的有效带宽，是 H³ 有效带宽的 4.0×–14.3×（在全部 6 个模型上平均为 6.2×）。第二，H³ 移动的原始 HBF 字节数比 FLINT 多 1.2×–1.5×，但在 MoE 模型上重复获取了其中的 80–95%，因为专家权重的突发传输在每个消费 GPU 读取之前就离开了其延迟隐藏缓冲区，因此控制器不得不再次读取相同的 NAND 页。第三，密集型 Llama 3.1-405B 是边界情况：每个解码 token 按层序恰好读取每个权重一次，因此 H³ 的重复获取比例降至 27%，两个控制器都提供了相同的 2.6 TB/s 有效带宽。

Figure 9：H³ 和 FLINT 的实际 HBF 带宽（左侧 y 轴，条形图）和重复获取百分比（右侧 y 轴，折线图）。

**性能分析。** Fig. 10 展示了 5 种配置在 6 个模型上、批次大小为 {1,4,16,64}、128K 上下文长度下的单 GPU 解码吞吐量，归一化到仅 HBM 基准。斜纹条形标记了 KV cache 无法适配最小适配 HBM-only 配置的批次。我们观察到四点。第一，FLINT 达到了 HBM-only 的 1.5×–3.1× 单 GPU 解码吞吐量（在全部 6 个模型上平均为 2.2×；在 bsz=1 时高达 3.7×），因为在 HBM-only 基准中，最慢的 GPU 封装决定了执行时间：我们观察到在 bsz=1 时，GPU 在层屏障处等待的时间占解码时间的 74–85%。相比之下，FLINT 从单个封装提供相同模型，无需跨 GPU 同步。在更大的批次大小下，HBM-only 基准可以摊销这类同步开销（在 bsz=64 时同步降至 22%），这缩小了与 FLINT 的性能差距。然而，在 128K 上下文长度下，最小适配部署的总容量无法同时容纳权重和 KV cache（即 Qwen3、Llama3.1、Kimi-K2 和 DSv3），这将迫使采用更多 GPU 封装。第二，FLINT 在 MoE 模型上达到了 H³ 的 4.0×–14.3× 单 GPU 解码吞吐量（在全部 6 个模型上平均为 6.2×），与 Fig. 9 的有效 HBF 带宽比一致。第三，读干扰刷新不会改变 FLINT 的性能：带幻影平面刷新的 FLINT（FLINT+R）在每个（模型，bsz）单元中提供与 FLINT 完全相同的吞吐量。第四，HBM+SSD 的单 GPU 性能比所有片上内存配置慢两到三个数量级（平均比 HBM-only 基准低 396×–885×）。

Figure 10：单 GPU 解码吞吐量。

**能耗分析。** Fig. 11 展示了 5 种配置的单 token 解码能耗，归一化到 HBM-only 基准。我们观察到五点。第一，FLINT 在 5 个 MoE 模型上平均消耗 HBM-only 基准 0.72×–0.90× 的单 token 能耗。这是因为 HBM-only 基准将其 17–64% 的能量花费在多个 GPU 封装的层屏障处忙等待上，而 FLINT 通过在单个封装内运行避免了这一问题。能耗节省在 bsz=1 时最大，此时 FLINT 仅消耗 HBM-only 单 token 能耗的 0.45×–0.73×（在 DeepSeek-V4-Pro 上减少 2.2×），并在更大批次大小下随着 HBM-only 基准在更多 token 上摊销其屏障等待而减小。第二，我们观察到在密集型 Llama 模型上能耗增加了 1.64×（相对于 HBM-only 执行）。这是因为 FLINT 从 HBF 重新流式传输每个权重，其每比特读取能耗高于 HBM-only 基准。第三，刷新（即 FLINT+R）最多增加 0.31% 的刷新编程能耗。第四，相对于 H³，FLINT 在 MoE 模型上减少了 4.2×–15.7× 的能耗（在密集型 Llama 上为 1.2×），因为 H³ 的高重复获取 HBF 流量（Fig. 9）增加了（i）HBF 侧的整体能耗（额外的 NAND 读操作），以及（ii）GPU 周期（由于等待 HBF 的权重流量时间更长）。第五，HBM+SSD 比所有片上内存配置的能耗密集得多，平均消耗 HBM-only 能耗的 215×–692×。

Figure 11：单 token 解码能耗。

**容量扩展。** Fig. 12 评估了每个系统在 128K 上下文大小下服务 LLM 解码需要多少个 GPU 封装。我们评估了四种部署选项：(i) *HBM min-fit* 将模型分片到 N 个 GPU 封装上（其组合 HBM 容纳权重），并复制该分片直到副本满足目标 SLO；(ii) *容量解放预言机*（capacity-lifted oracle）移除 HBM 容量约束，在任意 GPU 封装数量下从 HBM 提供权重和 KV cache；(iii) H³ 和 (iv) FLINT 将权重放在 HBF 上，并在任意测量的 GPU 封装数量上分片。对于每个部署选项和总批次大小，我们扩展 GPU 封装数量，直到部署满足 50 ms TPOT SLO。我们观察到三点。第一，FLINT 在测量范围内跟随容量解放预言机，并在每个模型的 bsz=1 时在单个 GPU 封装上超越它，在 DSv3 上从 4 个 GPU 封装开始超越它。FLINT 超越容量解放预言机是因为预言机从同一 HBM 通道提供权重和读取，而 FLINT 在原本空闲的 HBF 通道上流式传输权重，与 HBM KV 读取并行，仅在 D2D 链路上串行化。第二，在 bsz={1,4} 时，FLINT 用一或两个 GPU 封装服务 6 个模型中的 5 个。在 bsz=1 时，单个 FLINT GPU 封装在 SLO 内服务 5 个 MoE 模型中的每一个，而 HBM min-fit 仅容纳权重就需要 4 到 8 个 GPU 封装。在 bsz=4 时，一个 FLINT GPU 封装仍足以服务 5 个 MoE 模型中的 4 个，Qwen3 需要两个。密集型 Llama 在 bsz=1 时需要 4 个 FLINT GPU 封装，在 bsz=4 时需要 8 个。第三，在 bsz=64 时，FLINT 在 6 个模型中的 4 个上需要的 GPU 封装少于 HBM min-fit（Maverick 上为 2 vs. 4，Qwen3 上为 32 vs. 64，Kimi-K2 上为 16 vs. 96，DSv3 上为 16 vs. 128），原因与它跟随容量解放预言机相同。密集型 Llama 在 128 个 GPU 封装处持平，因为其吞吐量（而非权重容量）决定了 GPU 封装数量。FLINT 需要比 HBM min-fit 更多 GPU 封装的唯一配置是 DSv4-Pro 在 bsz=64 时，此时 FLINT 的最佳分片以 0.7 ms（50.7 vs. 50 ms）未达到 SLO，硬阈值迫使使用 16 个复制的 GPU 封装，而 min-fit 为 6 个。

Figure 12：128K 上下文大小下的容量扩展。（上）单用户 TPOT vs. GPU 封装数，FLINT（蓝色）相对于容量解放 HBM 预言机（黄色）。（下）在 SLO 内服务总解码批次所需的 GPU 封装数；虚线标记 HBM min-fit GPU 封装数 N。

### 6.2 HBF 刷新与寿命分析

**刷新执行开销。** Fig. 13 展示了 HBF 刷新对 LLM 解码吞吐量的影响，对比三种刷新机制：(i) *原地突发刷新*（in-place burst refresh），(ii) *原地分布式刷新*（in-place distributed refresh），以及 (iii) FLINT 的离线幻影平面刷新。我们使用 128K 上下文大小和 bsz=1。我们观察到三点。第一，FLINT 的离线刷新执行不产生刷新开销：FLINT 匹配无刷新操作的解码吞吐量，因为目标刷新块在前台读流之外进行擦除和编程。第二，原地刷新平均损失 20×（在各模型间为 13×–24×），因为平面是串行资源，每次原地刷新阻塞 32 个服务平面中的一个达 54 ms，约 5,000 个读时隙。第三，原地突发刷新将其开销集中在一个 token 上，因为计数器一起初始化，数千个块同时到期，解码在它们的刷新落地的 token 处平均停滞 3,700×（303×–6,771×），而整个刷新周期内的平均值为 4.8×（1.2×–8.5×）。

Figure 13：读干扰引发的刷新操作导致的解码吞吐量开销。

**寿命。** Fig. 14 展示了在每个模型的 128K 上下文大小、bsz=1 下，一个始终激活的权重块（每个 token 都读取的块）能存活多久（左侧 y 轴），以及在 50 tok/s 解码速率下对应的寿命（右侧 y 轴）。由于供应商尚未公布 HBF 耐久性数据，我们扫描 P/E 预算从商用 SLC 的底线 10⁵ 周期到预测的 10⁷。我们观察到两点。第一，FLINT 的刷新机制显著增加了设备寿命。在没有刷新的情况下 25 秒内损坏的块，在连续解码下平均存活 (i) 29 天（在 10⁵ P/E 周期时，MoE 模型上为 7–33 天，密集型 Llama 上为 1.0 年），(ii) 0.8 年（在 10⁶ 时，71 天–9.7 年），以及 (iii) 8.0 年（在预测的 10⁷ 时，2.0–96.9 年）。第二，通过减少重复获取，FLINT 的突发缓冲控制器有助于增加设备寿命。由于热门专家集中了闪存读取，我们观察到最常读取的块比平均块刷新频率高 1.1×–7.9×，磨损更快。FLINT 的合并限制了倾斜的读分布，因为高效合并重复的页请求导致最热门块每个 token 最多读取约一次。

Figure 14：FLINT 在始终激活块磨损前服务的总解码 token 数，按 SLC P/E 预算（左侧 y 轴），以及在 50 tok/s 解码速率下对应的寿命（右侧 y 轴）。

### 6.3 面积分析

我们从两部分估算 FLINT 的面积开销：每个 HBF 芯片裸片内的额外存储，以及 HBF 基础芯片裸片中的额外控制/存储结构。我们使用 CACTI [^73] [^74] 在 22 nm 下建模所有添加的 SRAM 结构（CACTI 7 中有效的最小 SRAM 节点），并通过除以 [^75] 报告的面积缩放因子投影到 7 nm。我们从可比内存控制器设计估算合成的控制逻辑，缩放到相同节点。我们引用 22 nm 下的单结构面积（CACTI 建模它们的位置），并报告投影到 7 nm 节点的总计。Table 3 分解了 FLINT 的面积开销。

Table 3：FLINT 面积开销。

<table><thead><tr><th>结构（大小）</th><th>面积</th></tr><tr><th><em>HBF 芯片裸片：</em>幻影平面，每个裸片 1 个平面</th><th>+3.1%</th></tr><tr><th colspan="2"><em>HBF 基础芯片裸片</em>（mm² 在 22 nm 下）：</th></tr></thead><tbody><tr><td>突发转换表（1 MB）</td><td>1.29</td></tr><tr><td>缓存请求队列 + 缓存行到页映射表（256 kB）</td><td>0.35</td></tr><tr><td>迁移位图（16×32 kB）</td><td>0.71</td></tr><tr><td>编程队列（16×0.5 MB）</td><td>10.5</td></tr><tr><td>读计数器 + 重定位表（0.83 MB）</td><td>1.15</td></tr><tr><td>合成控制逻辑</td><td>&lt; 0.3</td></tr><tr><td>总计（7 nm 下 3.9 mm²）</td><td>14.3</td></tr><tr><td>页级 FTL 表（512 MB），作为参考</td><td>7 nm 下 180</td></tr></tbody></table>

## 7 相关工作

据我们所知，FLINT 是第一个在 LLM 解码关键路径上维持高 HBF 带宽的 HBF 基底，无需专用的 HBM 侧 SRAM 暂存缓冲或编译器发出的预取提示。FLINT 协同设计了运行时感知的突发缓冲控制器、幻影平面刷新和突发粒度的只读 FTL，用于不可变的 LLM 权重访问。在本节中，我们从两个主题对比 FLINT 与先前工作。

**基于 HBF 的系统。** 先前用于 LLM 推理的基于 HBF 的系统 [^34] [^35] [^36] [^37] 通常采用 (i) HBM 侧 SRAM 暂存缓冲来保存预取的权重突发传输，以及 (ii) 编译器或程序员发出的提示在层边界填充此缓冲区。我们的分析表明，这种组织无法饱和 HBF 通道带宽，因为静态发出的内存请求顺序在 MoE 路由和注意力重用下无法可靠匹配运行时内存访问顺序。其他与 HBF 相关的工作 [^39] [^38] 与 FLINT 正交。MemExplorer [^39] 探索包含 HBF 作为一种可能容量层级的异构内存系统，但没有提出新的 HBF 控制机制。FLINT 提供了这样的机制，并将 HBF 层级的可达到带宽提升到 [^39] 假设的 HBF 带宽通道上限。Lincoln [^38] 针对 LPDDR 接口的支持计算的闪存和近闪存计算。相比之下，FLINT 针对通过 HBM 侧 D2D 链路连接的 HBF，不需要闪存内计算，并从未修改的 NAND 闪存芯片裸片通过平面并行突发暂存获得其带宽。

**用于 LLM 推理的非易失性内存。** 几项先前工作 [^32] [^30] [^28] [^31] [^76] [^77] 将非易失性内存集成到深度神经网络（DNN）和 LLM 推理系统的多个栈层。FLINT 在三个方面与这些系统不同：(i) 非易失性层级是通过 HBM 侧 D2D 链路访问的片上 HBF，而非片外存储；计算仍在 GPU 上，而非移入存储设备；以及 (ii) 存储级 FTL 被 HBF 基础芯片裸片上的突发粒度只读转换表替换，消除了前台推理路径中的 OS 中介页错误、页粒度元数据和写路径机制。

## 8 结论

我们介绍了 FLINT，一个工作负载驱动的 HBF 基底，通过三种机制为 LLM 推理权重的突发粒度、只读行为专门化 HBF 访问路径：硬件突发缓冲控制器，在每个 HBF 芯片裸片内已有的缓冲区中暂存突发传输；幻影平面刷新，使 NAND 维护脱离前台读路径；以及只读 FTL，将地址转换简化为紧凑的突发粒度表。我们得出结论：工作负载专门化的 HBF 控制将片上闪存转化为前沿 LLM 推理的实用容量层级。

[^1]: A. Vaswani, N. Shazeer *et al.*, "Attention Is All You Need," in *NeurIPS*, 2017.

[^2]: T. B. Brown, B. Mann *et al.*, "Language Models Are Few-Shot Learners," *NeurIPS*, 2020.

[^3]: OpenAI, "GPT-4 Technical Report," arXiv:2303.08774 \[cs.CL\], 2023.

[^4]: A. Dubey, A. Jauhri *et al.*, "The Llama 3 Herd of Models," arXiv:2407.21783 \[cs.AI\], 2024.

[^5]: J. Kaplan, S. McCandlish *et al.*, "Scaling Laws for Neural Language Models," arXiv:2001.08361 \[cs.LG\], 2020.

[^6]: DeepSeek-AI, "DeepSeek-V4: Towards Highly Efficient Million-Token Context Intelligence," DeepSeek-AI, Tech. Rep., 2026. \[Online\]. Available: [https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/DeepSeek/_V4.pdf](https://huggingface.co/deepseek-ai/DeepSeek-V4-Pro/blob/main/DeepSeek_V4.pdf)

[^7]: A. Liu, B. Feng *et al.*, "Deepseek-V3 Technical Report," arXiv:2412.19437 \[cs.CL\], 2024.

[^8]: A. Gholami, Z. Yao *et al.*, "AI and Memory Wall," *IEEE Micro*, 2024.

[^9]: J. Sevilla, L. Heim *et al.*, "Compute Trends Across Three Eras of Machine Learning," in *IJCNN*, 2022.

[^10]: R. Pope, S. Douglas *et al.*, "Efficiently Scaling Transformer Inference," in *MLSys*, 2023.

[^11]: W. Kwon, Z. Li *et al.*, "Efficient Memory Management for Large Language Model Serving with PagedAttention," in *SOSP*, 2023.

[^12]: J. Devlin, M.-W. Chang *et al.*, "BERT: Pre-Training of Deep Bidirectional Transformers for Language Understanding," in *NAACL-HLT*, 2019.

[^13]: S. Bai, Y. Cai *et al.*, "Qwen3-VL Technical Report," arXiv:2511.21631 \[cs.CV\], 2025.

[^14]: Meta, AI, "The Llama 4 Herd: The Beginning of a New Era of Natively Multimodal AI Innovation," [https://ai.meta.com/blog/llama-4-multimodal-intelligence/](https://ai.meta.com/blog/llama-4-multimodal-intelligence/), 2025.

[^15]: K. Team, Y. Bai *et al.*, "Kimi K2: Open Agentic Intelligence," arXiv:2507.20534 \[cs.LG\], 2025.

[^16]: N. P. Jouppi, D. H. Yoon *et al.*, "A Domain-Specific Supercomputer for Training Deep Neural Networks," *CACM*, 2020.

[^17]: P. Micikevicius, D. Stosic *et al.*, "FP8 Formats for Deep Learning," arXiv:2209.05433 \[cs.LG\], 2022.

[^18]: B. D. Rouhani, R. Zhao *et al.*, "Microscaling Data Formats for Deep Learning," arXiv:2310.10537 \[cs.LG\], 2023.

[^19]: NVIDIA, "NVIDIA A100 Tensor Core GPU Architecture," 2022. \[Online\]. Available: [https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a100/pdf/nvidia-a100-datasheet-us-nvidia-1758950-r4-web.pdf](https://www.nvidia.com/content/dam/en-zz/Solutions/Data-Center/a100/pdf/nvidia-a100-datasheet-us-nvidia-1758950-r4-web.pdf)

[^20]: NVIDIA, "NVIDIA H100 Tensor Core GPU Architecture," 2023. \[Online\]. Available: [https://resources.nvidia.com/en-us-tensor-core/gtc22-whitepaper-hopper](https://resources.nvidia.com/en-us-tensor-core/gtc22-whitepaper-hopper)

[^21]: NVIDIA, "NVIDIA Blackwell Architecture Technical Brief," 2025. \[Online\]. Available: [https://resources.nvidia.com/en-us-blackwell-architecture/blackwell-architecture-technical-brief](https://resources.nvidia.com/en-us-blackwell-architecture/blackwell-architecture-technical-brief)

[^22]: J. Kim and Y. Kim, "HBM: Memory Solution for Bandwidth-Hungry Processors," in *HCS*, 2014.

[^23]: JEDEC, "High Bandwidth Memory (HBM) DRAM Standard," 2022.

[^24]: M. Shoeybi, M. Patwary *et al.*, "Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism," arXiv:1909.08053 \[cs.CL\], 2019.

[^25]: Y. Huang, Y. Cheng *et al.*, "Gpipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism," *NeurIPS*, 2019.

[^26]: W. Fedus, B. Zoph, and N. Shazeer, "Switch Transformers: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity," *JMLR*, 2022.

[^27]: D. Lepikhin, H. Lee *et al.*, "GShard: Scaling Giant Models with Conditional Computation and Automatic Sharding," arXiv:2006.16668 \[cs.CL\], 2020.

[^28]: R. Y. Aminabadi, S. Rajbhandari *et al.*, "DeepSpeed Inference: Enabling Efficient Inference of Transformer Models at Unprecedented Scale," in *SC*, 2022.

[^29]: G.-I. Yu, J. S. Jeong *et al.*, "Orca: A Distributed Serving System for Transformer-Based Generative Models," in *OSDI*, 2022.

[^30]: K. Alizadeh, S. I. Mirzadeh *et al.*, "LLM in a Flash: Efficient Large Language Model Inference with Limited Memory," in *ACL)*, 2024.

[^31]: Z. Xue, Y. Song *et al.*, "PowerInfer-2: Fast Large Language Model Inference on a Smartphone," arXiv:2406.06282 \[cs.LG\], 2024.

[^32]: Y. Sheng, L. Zheng *et al.*, "FlexGen: High-Throughput Generative Inference of Large Language Models with a Single GPU," in *ICML*, 2023.

[^33]: SanDisk, "Memory-Centric AI: SanDisk's High Bandwidth Flash Will Redefine AI Infrastructure," 2025. \[Online\]. Available: [https://www.sandisk.com/company/newsroom/blogs/2025/memory-centric-AI-sandisks-high-bandwidth-flash-will-redefine-ai-infrastructure](https://www.sandisk.com/company/newsroom/blogs/2025/memory-centric-AI-sandisks-high-bandwidth-flash-will-redefine-ai-infrastructure)

[^34]: M. Ha, E. Kim, and H. Kim, "H <sup>3</sup>: Hybrid Architecture Using High Bandwidth Memory and High Bandwidth Flash for Cost-Efficient LLM Inference," *CAL*, 2026.

[^35]: H. S. Suh, "Design of GPU-HBM-HBF Architecture for Long Context Large Language Model Inference Considering Workload and Signal/Power Integrity," Presentation, TeraByte Interconnection and Package Laboratory, KAIST, 2026.

[^36]: J. Kim, "HBF Technology, Workload Analysis and Roadmap," Presentation, TeraByte Interconnection and Package Laboratory, KAIST, 2026.

[^37]: P.-K. Hsu, W. Xu *et al.*, "HAVEN: High-Bandwidth Flash Augmented Vector Engine for Large-Scale Approximate Nearest-Neighbor Search Acceleration," arXiv:2603.01175 \[cs.AR\], 2026.

[^38]: W. Sun, M. Gao *et al.*, "Lincoln: Real-Time 50˜ 100B LLM Inference on Consumer Devices with LPDDR-Interfaced, Compute-Enabled Flash Memory," in *HPCA*, 2025.

[^39]: H. Wu, Z. Cao *et al.*, "MemExplorer: Navigating the Heterogeneous Memory Design Space for Agentic Inference NPUs," arXiv:2604.16007 \[cs.AR\], 2026.

[^40]: D. Lee, S. Ghose *et al.*, "Simultaneous Multi-Layer Access: Improving 3D-Stacked Memory Bandwidth at Low Cost," *ACM TACO*, 2016.

[^41]: D. D. Sharma and T. Coughlin, "Universal Chiplet Interconnect Express: An Open Industry Standard for Memory and Storage Applications," *Computer*, 2024.

[^42]: D. Son, Y. Park *et al.*, "Exploring High-Bandwidth Flash for Modern LLM Inference: Opportunities and Challenges," *CAL*, 2026.

[^43]: A. C. Yüzügüler, J. Zhuang, and L. Cavigelli, "PRESERVE: Prefetching Model Weights and KV-Cache in Distributed LLM Serving," arXiv:2501.08192 \[cs.AI\], 2025.

[^44]: A. R. Abdurrab, T. Xie, and W. Wang, "DLOOP: A Flash Translation Layer Exploiting Plane-Level Parallelism," in *IPDPS*, 2013.

[^45]: C. Gao, L. Shi *et al.*, "Parallel All the Time: Plane Level Parallelism Exploration for High Performance SSDs," in *MSST*, 2019.

[^46]: C. Gao, L. Shi *et al.*, "Boosting the Performance of SSDs via Fully Exploiting the Plane Level Parallelism," *TPDS*, 2020.

[^47]: J. D. Little, "A Proof for the Queuing Formula: L= $\lambda$ W," *Operations Research*, 1961.

[^48]: Y. Luo, S. Ghose *et al.*, "Improving 3D NAND Flash Memory Lifetime by Tolerating Early Retention Loss and Process Variation," in *SIGMETRICS*, 2018.

[^49]: Y. Cai, Y. Luo *et al.*, "Data Retention in MLC NAND Flash Memory: Characterization, Optimization, and Recovery," in *HPCA*, 2015.

[^50]: Y. Cai, G. Yalcin *et al.*, "Error Analysis and Retention-Aware Error Management for NAND Flash Memory," *Intel Technology Journal*, 2013.

[^51]: Y. Cai, S. Ghose *et al.*, "Error Characterization, Mitigation, and Recovery in Flash-Memory-Based Solid-State Drives," *Proc. IEEE*, 2017.

[^52]: Y. Cai, S. Ghose *et al.*, "Reliability Issues in Flash-Memory-Based Solid-State Drives: Experimental Analysis, Mitigation, Recovery," in *Inside Solid State Drives (SSDs)*. Springer, 2018.

[^53]: Y. Cai, Y. Luo *et al.*, "Read Disturb Errors in MLC NAND Flash Memory: Characterization, Mitigation, and Recovery," in *DSN*, 2015.

[^54]: T. Parnell, N. Papandreou *et al.*, "Modelling of the Threshold Voltage Distributions of Sub-20nm NAND Flash Memory," in *GLOBECOM*, 2014.

[^55]: A. Tavakkol, J. Gómez-Luna *et al.*, " $\{$ MQSim $\}$: A Framework for Enabling Realistic Studies of Modern $\{$ Multi-Queue $\}$ $\{$ SSD $\}$ Devices," in *FAST*, 2018.

[^56]: M. Kim, J. Park *et al.*, "Evanesco: Architectural Support for Efficient Data Sanitization in Modern Flash-Based Storage Systems," in *ASPLOS*, 2020.

[^57]: N. Mansouri Ghiasi, J. Park *et al.*, "GenStore: A High-Performance In-Storage Processing System for Genome Sequence Analysis," in *ASPLOS*, 2022.

[^58]: E. Gal and S. Toledo, "Algorithms and Data Structures for Flash Memories," *CSUR*, 2005.

[^59]: A. Ban, "Flash File System," U.S. Patent 54,044,85A, 1993.

[^60]: Intel Corporation, "Flash Translation Layer," Application Note AP-684, 1998.

[^61]: N. M. Ghiasi, M. Sadrosadati *et al.*, "MegIS: High-Performance, Energy-Efficient, and Low-Cost Metagenomic Analysis with In-Storage Processing," in *ISCA*, 2024.

[^62]: M. Soysal, K. Koliogeorgi *et al.*, "MARS: Processing-in-Memory Acceleration of Raw Signal Genome Analysis Inside the Storage Subsystem," in *ICS*, 2025.

[^63]: K. Chen, R. Nadig *et al.*, "REIS: A High-Performance and Energy-Efficient Retrieval System with In-Storage Processing," in *ISCA*, 2025.

[^64]: R. Bez, E. Camerlenghi *et al.*, "Introduction to Flash Memory," *Proc. IEEE*, 2003.

[^65]: T. Shiozawa, H. Kajihara *et al.*, "Emerging Usage and Evaluation of Low Latency FLASH," in *IMW*, 2020.

[^66]: W. Cheong, C. Yoon *et al.*, "A Flash Memory Controller for 15 $\mu$ s Ultra-Low-Latency SSD Using High-Speed 3D NAND Flash with 3 $\mu$ s Read Time," in *ISSCC*, 2018.

[^67]: S. Rixner, W. J. Dally *et al.*, "Memory Access Scheduling," in *ISCA*, 2000.

[^68]: W. K. Zuravleff and T. Robinson, "Controller for a Synchronous DRAM that Maximizes Throughput by Allowing Memory Requests and Commands to be Issued Out of Order," U.S. Patent 56,300,96A, 1997.

[^69]: HUAWEI Computing Systems Lab, "WSE Workload Generator," [https://github.com/huawei-csl/wse-workload-generator](https://github.com/huawei-csl/wse-workload-generator).

[^70]: H. Luo, Y. C. Tuğrul *et al.*, "Ramulator 2.0: A Modern, Modular, and Extensible DRAM Simulator," *CAL*, 2023.

[^71]: J. Park, J. Choi *et al.*, "AttAcc! Unleashing the Power of PIM for Batched Transformer-based Generative Model Inference," in *ASPLOS*, 2024.

[^72]: D. Hendrycks, C. Burns *et al.*, "Measuring Massive Multitask Language Understanding," arXiv:2009.03300 \[cs.CY\], 2020.

[^73]: P. Shivakumar and N. P. Jouppi, "CACTI 3.0: An Integrated Cache Timing, Power, and Area Model," Compaq Computer Corporation, Tech. Rep. 2001/2, 2001.

[^74]: N. Muralimanohar, R. Balasubramonian, and N. Jouppi, "Optimizing NUCA Organizations and Wiring Alternatives for Large Caches with CACTI 6.0," in *MICRO*, 2007.

[^75]: A. Stillmaker and B. Baas, "Scaling Equations for the Accurate Prediction of CMOS Device Performance from 180 Nm to 7 Nm," *Integration*, 2017.

[^76]: T. Wang, R. Fan *et al.*, "Ripple: Accelerating LLM Inference on Smartphones with Correlation-Aware Neuron Management," arXiv:2410.19274 \[cs.LG\], 2024.

[^77]: F. Jia, Z. Wu *et al.*, "Scaling Up On-Device LLMs via Active-Weight Swapping Between DRAM and Flash," arXiv:2504.08378 \[cs.LG\], 2025.
