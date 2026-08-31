---
title: "利用封装内光学和高带宽内存扩展路由器"
sourceTitle: "Scaling Routers with In-Package Optics and High-Bandwidth Memories"
sourceUrl: "https://arxiv.org/html/2602.10505v1"
sourceLanguage: "en"
language: "zh-CN"
type: "学术论文"
author: "Isaac Keslassy, Ilay Yavlovich, Jose Yallouz, Tzu-Chien Hsueh, Yeshaiahu Fainman, Bill Lin"
organization: "Technion, UC Berkeley, UC San Diego"
publishDate: "2026-02-11"
arxivId: "2602.10505"
pipelineRunId: "batch-20260831-183713"
pipelineSource: "translate/batch-20260831-183713/works-ready/arxiv-2602-10505-translation.md"
sourceFigureCount: null
capturedAt: "2026-08-31T10:38:02.631Z"
adapter: "generic"
conversionMethod: "defuddle"
---

# 利用封装内光学和高带宽内存扩展路由器

会议：;

Isaac Keslassy <sup>1,2</sup>, Ilay Yavlovich <sup>1</sup>, Jose Yallouz <sup>1</sup>,
Tzu-Chien Hsueh <sup>3</sup>, Yeshaiahu Fainman <sup>3</sup>, Bill Lin <sup>3</sup> 单位：<sup>1</sup> Technion   <sup>2</sup> UC Berkeley  <sup>3</sup> UC San Diego

;

###### 摘要

本文旨在将计算封装产业的两大扩展变革应用于互联网路由器：高带宽内存（High Bandwidth Memory, HBM）和小芯片（chiplet）的异构集成，以及封装内光学（in-package optics）。我们提出了一种新型互联网路由器架构，该架构利用这些技术在单个集成封装内实现千万亿比特/秒（petabit/sec）级路由器。在顶层架构中，我们引入了一种新颖的分裂并行交换（Split-Parallel Switch, SPS）架构，该架构在空间上分割（无需处理）入纤维并将其分配到多个较小的独立交换机，无需中间的光-电-光（OEO）转换或精细调优的逐包负载均衡（load balancing）。这种被动的空间分割使得扩展的代价仅是更粗粒度的流量负载均衡。然而，通过对骨干网络流量（backbone network traffic）的广泛评估，我们证明了与精细调优方法的差异很小。此外，我们提出了一种新型的基于 HBM 的共享内存架构，用于实现这些较小的独立交换机，并引入了一种新颖的并行帧交织（Parallel Frame Interleaving, PFI）算法，该算法将流量打包成帧，使得 HBM 存储体（bank）以峰值 HBM 数据速率以循环交织方式被访问。我们进一步讨论了为什么这些新技术代表了未来互联网路由器设计的范式转变。最后，我们强调功耗可能构成扩展的主要瓶颈。

## 1\. 引言

本文的目标是将计算封装产业的两大扩展变革应用于互联网路由器，即 HBM 和小芯片的异构集成以及封装内光学，方法是引入一种能够利用这些新兴技术的新型路由器架构。

计算产业正在经历一场由传统扩展定律放缓和数据密集型应用快速增长驱动的深刻转变。长期以来的摩尔定律（Moore's law）和登纳德缩放（Dennard scaling）趋势不再能够支撑晶体管密度和功率效率的指数级增长，这为未来系统性能带来了紧迫的挑战。与此同时，生成式 AI 和其他数据中心型工作负载的兴起加剧了对大规模计算和内存的需求。为了应对这些压力，半导体产业已经开启了两个变革方向：封装内的异构集成和封装内光互连（optical interconnect）。

异构集成使多个处理小芯片和三维堆叠的高带宽内存（HBM）模块 [^48] [^83] 能够共同封装在单个封装内。最新的 HBM4 堆栈 [^49] [^55] [^41] [^5] 提供高达 $64\;\mathrm{GB}$ 的内存容量和 $20.48\;\mathrm{Tb/s}$ 的带宽，使得多堆栈组件能够在紧凑的封装内达到数 TB 级内存容量和千万亿比特级内存带宽 [^34]。面板级（panel-scale）基板可以进一步容纳更多此类小芯片和 HBM 模块，显著提高每个封装的计算和内存密度 [^42]。

与此同时，光学封装 I/O 和封装内光互连（统称为封装内光学）已成为扩展通信带宽的关键推动者 [^36] [^59] [^58]。目前的光子学（photonics）封装支持超过 $100\;\mathrm{Tb/s}$ 的光学 I/O，技术路线图目标是通过更宽的光纤带（fiber ribbon）[^36] 和更高的波长复用密度 [^80] [^22] 实现一个数量级的增长。

综合来看，这些新兴技术使得封装级系统具有前所未有的计算、内存和通信带宽密度。它们促使我们从根本上重新思考互联网路由器架构。本文提出了一种新型的封装路由器（router-in-a-package）设计，利用 HBM 内存、处理小芯片和封装内光学在单个集成封装内实现千万亿比特/秒级路由器。

我们的架构引入了两个关键贡献：

（1）**分裂并行交换（SPS）**，一种路由器架构，在空间上分裂（无需处理）入光纤到多个较小的独立交换机。这种被动但粗粒度的负载均衡方法利用了数据以光信号到达的特性，实现了高效的高吞吐量扩展，避免了限制精细调优电子负载均衡的多次光-电（OE）和电-光（EO）转换 [^53] [^66] [^65] [^45]，也避免了限制基于网格（mesh）架构的 I/O 容量和功耗开销 [^86] [^15]。

（2）**HBM 交换机（HBM Switch）**，一种用于较小交换机的新型共享内存设计，利用 HBM 堆栈以较小的加速比（speedup）模拟理想的输出排队（output-queued）共享内存交换机。目前没有已知的设计能够在这些速度下提供此类性能保证。这些 HBM 交换机与先前的共享内存交换机架构 [^44] [^76] [^11] [^75] 不同之处在于，它们利用了现代 HBM 的能力来提供显著的交换和缓冲能力。我们提出了一种并行帧交织（PFI）机制，该机制（i）将数据包聚合成宽帧以利用 HBM 带宽，（ii）循环交织内存存储体访问以实现峰值利用率，以及（iii）采用循环交叉开关（crossbar）以避免任何调度。

结合这些贡献，相比当前路由器，每单位面积的路由器容量可能提高 1-2 个数量级。

**论文结构。** § 2 和 § 3 介绍了 SPS 和 HBM 交换机架构背后的思考过程和设计选择。§ 4 提供了所提议设计的详细分析，§ 5 提供了其性能保证。鉴于我们提出的方法基于将光纤被动空间分裂到独立的较小且较慢的交换机，这构成了一种粗粒度的流量负载均衡方法，我们希望确保该方法不会导致显著的拥塞或丢包。§ 6 提供了对骨干网络流量和合成跨数据中心 AI 工作负载流量的广泛评估，证明与精细调优方法的差异确实可以忽略不计。§ 7 讨论了这项工作对网络未来的影响。我们解释了为什么这些新技术和我们提出的架构构成了我们应如何构思和设计互联网路由器的范式转变，包括它们如何影响路由器缓冲区大小和管理。最后，§ 8 总结并展望未来。我们认为功耗将成为未来路由器实现的主要扩展限制因素。

## 2\. 顶层分裂并行交换

### 2.1. 设计过程

我们首先描述导致分裂并行交换（SPS）设计的思考过程。我们提到了文献中的主要替代方案，并解释为什么它们不符合我们在合理功耗下提供高吞吐量的目标。

**设计 1。** $N\times N$ 路由器的最简单设计由单个集中式交换结构（switch fabric）组成。

**挑战 1。** 单个集中式交换机无法跟上我们所需的高速率，因为它需要过高的交换速率以及内存访问速率。

**想法 1。** 在 $N\times N$ 路由器中，我们希望引入 $H$ 个较小的交换机，将大型路由器的交换工作分解为 $H$ 个较小的概念路由器。

**设计 2。** 使用大量 $H$ 个较小交换机的标准方法是将它们组织成 $\sqrt{H}\times\sqrt{H}$ 的二维网格配置，即每个较小的交换机都连接到同一行或列中相邻的邻居。入数据包进入某个较小的交换机，并在退出之前通过多个中间较小的交换机。

**挑战 2。** 通过多个中间跳浪费了链路和交换机容量以及功耗的很大一部分。例如，在 $10\times 10$ 网格中，对于任意可容许流量模式（admissible traffic pattern），保证容量最多为总容量的 20%，浪费了 80% 的容量和功耗 [^86]。最近的一项工作 [^15] 提出改为向交换机小芯片添加额外的 I/O 以实现直通（pass-through）。然而，所需的额外 I/O 数量仍然很大。

**想法 2。** 我们希望确保每个数据包经过的跳数不会随着 $H$ 的增长而增长。

**设计 3。** 我们可以采用三级网络配置，例如具有三级 $H/3$ 的 Clos 网络。使用此设计，我们可以使用负载均衡路由器方法或其他不考虑需求的调度（demand-oblivious schedule）[^53] [^66] [^65] 来调度数据包，或使用并行数据包交换机架构 [^45]。

**挑战 3。** 这些方法假设每个输入可以采用逐包负载均衡，每个输出可以实现重排序缓冲区。这些在光学中几乎无法实现，因此在实践中，所有三级都需要电子器件。此外，在封装内，我们无法将所有较小的交换机彼此相邻组织，因此我们还需要在连续逻辑交换机之间添加基于光波导的链路。因此，三级架构需要由光学分隔的三个电子级，即三个 OEO 转换级，这将增加功耗，既因为转换本身，也因为三级将处理和内存功能分散到更多小芯片中。

**想法 3。** 组织 $H$ 个交换机，使得只需要单次 OEO 转换，即确保数据包的所有电子处理都局限在单个交换机内。

**设计 4。** 我们提议将我们的 $H$ 个较小交换机组织为 $H$ 个并行交换机，使得任何入数据包只访问单个较小的交换机并经过单次 OEO 转换。我们不能使用电子器件在 $H$ 个级之间对数据包进行负载均衡，因为这会增加一次 OEO 转换。因此，我们依赖于一种简陋的解决方案，即在每个输入处均匀分裂入光纤。我们将光纤的 $1/H$ 分配给每个交换机。也就是说，给定每个输入 $F$ 根光纤，我们以直接的方式分裂光纤，将进入每个输入的前 $F/H$ 根光纤连接到第一个交换机，依此类推。这种解决方案并非最优，并且不能像电子逐包负载均衡那样保证完美的负载均衡。实际上，在以降低容量运行的较小交换机之间的不均匀分布可能会导致数据包丢失。这是只有单个 OEO 级的代价。

**挑战 4。** 我们的架构满足了我们的功耗目标，但直接的光纤分裂有几个问题：（1）实际上，每个输入的第一根光纤通常首先连接，因此具有较高的负载。因此，上述分裂模式通常会导致第一个交换机的负载更高，产生较差的负载均衡。（2）此外，即使不知道路由器的具体内部方面，恶意攻击者也可能利用已知的光纤内部分裂模式。

**想法 4。** 我们使用伪随机模式来选择连接每个输入到每个中间交换机的 $F/H$ 根光纤。

### 2.2. 架构

在本节中，我们描述 SPS 架构。我们参数化尺寸使其可以扩展到不同的容量，并应用一组实现参数，在单个封装中实现千万亿比特总 I/O。

![Refer to caption](https://arxiv.org/html/2602.10505v1/figures/Fig-Parallel.png)

图 1. SPS 架构。

**模块。** 图 1 展示了适合单个封装的 SPS 架构。该封装包括 $N=16$ 个光纤带阵列。每个此类阵列包含 $F=64$ 根光纤。因此，每个封装有 $N\cdot F=1,024$ 根光纤。

每根光纤承载 $W=16$ 个输入波分复用（Wavelength Division Multiplexing, WDM）信道，每个带宽为 $R=40$ Gb/s。同样，为了更好的封装，相同的 $N=16$ 根光纤带也用作封装的出口，每根光纤也承载单独的 $W=16$ 个波长作为输出 WDM 信道。总体而言，封装在每个方向提供 $N\cdot F\cdot W\cdot R=655$ Tb/s 的 I/O，即总 I/O 为 $1.31$ Pb/s。

在封装内，有 $H=16$ 个并行的 $N\times N$ HBM 交换机。每个此类交换机必须支持总 I/O 的 $1/H=1/16$，即 $2(N\cdot F\cdot W\cdot R)/H=81.92\;\mathrm{Tb/s}$ 的内存 I/O。HBM 交换机包括多个 HBM 堆栈（§ 3.2）。

在每个光纤带处，通过 $F$ 根光纤传入的波长通过光耦合器被动耦合到 $F$ 个内部 WDM 波导中的相应波长，以在封装内继续光信号传播。从每个光纤带，伪随机的 $\alpha=F/H=4$ 个 WDM 波导集合连接到 $H=16$ 个较小 HBM 交换机中的每一个。同样，在出口处，每个输出光纤带从每个 HBM 交换机接收 $\alpha=F/H=4$ 个 WDM 波导。

**操作。** 在某个输入光纤带的某根光纤处传入的所有流量通过其对应的波导传播，并到达其中一个 HBM 交换机。在那里，如 § 3.2 中详述的，HBM 交换机将光信号转换为电信号，提取数据包，并将它们交换到对应于其输出光纤带的 HBM 交换机出口。然后它们被重新转换为光信号，在此输出光纤带的波导信道之一中发送，并通过相应的出光纤转发。

**封装。** 图 2 显示了在 2.5D 光子学中介层（interposer）内的可能布局。$N=16$ 个光纤带可以组织为每侧 4 个阵列，而 $H=16$ 个 HBM 交换机可以排列为中间的 $4\times 4$ 矩阵。为了清晰起见，仅勾勒出连接到第一个光纤带的 WDM 波导。

![Refer to caption](https://arxiv.org/html/2602.10505v1/figures/Fig-Package2.png)

图 2. SPS 在 2.5D 光子学中介层上的封装视图。

**模块化。** SPS 架构支持模块化方法，从具有 16 个 HBM 交换机的单个密集 $1.31\;\mathrm{Pb/s}$ I/O 封装，到 16 个容量为 $1/16$ 的并行封装。

## 3\. HBM 交换机

### 3.1. 设计过程

我们现在描述较小 HBM 交换机的设计。

**挑战 5。** 尽管 § 2 中引入的 SPS 架构将入流量分配到并行运行的 $H$ 个较小交换机，但每个 $N\times N$ 较小交换机仍必须处理 $1/H=1/16$ 的总流量的显著负载。这转化为 $2(N\cdot F\cdot W\cdot R)/H=81.92\;\mathrm{Tb/s}$ 的总传入和传出流量。

**想法 5。** 为了支持这一大的组合数据速率，我们提议使用现代 HBM。

**设计 5。** 我们的参考设计称为 HBM 交换机，使用 HBM4 技术 [^49] [^55]，该技术提供组织为 $32$ 个 $64$ 位信道的 $2,048$ 位超宽接口。最近发布的 HBM4 商业产品 [^30] [^41] [^5] 已经超过了 HBM4 标准，达到了每比特超过 $10\;\mathrm{Gb/s}$，总带宽为 $2,048\cdot 10\;\mathrm{Gb/s}=20.48\;\mathrm{Tb/s}$。通过组合 $B=4$ 个 HBM 堆栈，我们获得 $4\cdot 20.48\;\mathrm{Tb/s}=81.92\;\mathrm{Tb/s}$ 的总带宽，通过 $T=4\cdot 32=128$ 个并行信道。

**挑战 6。** 要以峰值数据速率使用 HBM，内存访问需要满足访问存储体、行、列等的复杂时序规则。很难协调（1）HBM 交换机需要服务的任意和非均匀流量模式与（2）这些复杂的 HBM 访问规则，同时（3）提供强大且可预测的性能保证。文献中有两种主要方法。一种是提供非常强的理论保证并完全实现理想的输出排队（OQ）共享内存交换机 [^44] [^76] [^11] [^75]。然而，考虑到当前的大型 HBM，跟踪数据包位置（"簿记"）将需要几 GB 的过高 SRAM 大小，模拟影子理想交换机将产生过高的计算需求。另一种方法是在内存模块之间随机分散数据包 [^84]，然后在输出端使用大型重排序缓冲区 [^92] [^87] [^81]。这类似于数据中心中的数据包喷洒（packet spraying）[^24] [^94] [^40] [^62]。

不幸的是，这两种方法都忽略了特定的 HBM 内存规则，并假设最坏情况的随机访问时间，导致大量吞吐量损失。具体来说，这种最坏情况的随机访问仅激活和关闭（预充电）存储体就需要约 $30\;\mathrm{ns}$ [^49]。给予这些方法优势并假设它们可以利用 HBM 并行信道（20 年前不存在），它们仍然会遭受吞吐量降低因子，对于 $1,500$ 字节数据包为 $2.6\times$，对于最坏情况 $64$ 字节数据包为 $39\times$。如果它们不利用并行信道，降低可以达到 $1,250\times$。

**想法 6。** 我们的目标是积极设计我们的交换机以在最佳情况内存访问时间而非最坏情况下运行。为了达到峰值数据速率，我们需要一次写入大量数据，以利用通过 HBM 超宽接口提供的许多并行信道。我们还希望这些数据具有相同的输出，以便它们可以一起读取和离开。为此，我们提议将具有共享输出目的地的入数据包聚合成帧，这些帧可以高效地跨所有 HBM 信道并行条带化。这些帧类似于等待前往给定目的地的乘客的班车，一旦打包就出发。只要它们共享相同的输出目的地，帧可以包含来自不同输入的数据包，提供灵活的聚合。这些帧受到过去关于单线卡（linecard）内存管理 [^43] 和负载均衡路由器中统一帧分散（UFS）算法 [^52] 的工作启发。

**设计 6。** 我们设计了一种并行帧交织（PFI）算法。我们接下来概述它，然后在 § 3.2 中详细说明。

（1）**帧聚合。** PFI 分两个阶段聚合流量。首先，在每个输入处，可变大小的数据包到达每输出队列，在那里它们被切割并组装成 $k=4\;\mathrm{KB}$ 的固定大小批次（batch）。然后，在中间缓冲阶段，批次进入每输出队列，在那里它们被组装成 $K=512\;\mathrm{KB}$ 的帧，包含 $K/k=128$ 个批次。

（2）**切片。** 为了准备高度并行的 HBM 内存访问，PFI 通过将每个批次切片成 $N$ 个相等的块（chunk）来实现中间缓冲阶段，这些块被放置在 $N$ 个并行中间内存模块中。受先前不需要交换结构调度的负载均衡交换机架构 [^52] [^53] [^93] [^60] 的启发，PFI 在 $N$ 个输入和 $N$ 个内存模块之间使用 $N\times N$ 循环交叉开关。交叉开关错开从每个输入到 $N$ 个中间内存模块的 $N$ 个批次切片的转发。因此，128 个批次的每个帧也被切片成 $N$ 个部分。

（3）**存储体交织。** PFI 使用可预测和错开的存储体访问来达到峰值数据速率，这具有挑战性，因为帧到达是不可预测的。为此，我们引入了将存储体集合划分为不相交的存储体交织组（bank interleaving group）的想法，定义为从 $\ell$ 到 $(\ell+\gamma-1)$ 的 $\gamma$ 个连续存储体的组。例如，使用 $\gamma=4$，$L=64$ 个存储体被划分为 $L/\gamma=16$ 个连续的 $\gamma=4$ 个存储体组。第一组包括存储体 $1$ 到 $4$，第二组包括存储体 $5$ 到 $8$，依此类推。然后，给定 $T$ 个并行 HBM 信道和 $\gamma$ 个存储体，PFI 首先将帧的 $1/\gamma$ 跨所有 $T$ 个信道写入存储体 $\ell$，然后将 $1/\gamma$ 写入存储体 $\ell+1$，依此类推，以完美错开的存储体交织方式写入组中的所有存储体。$\gamma$ 的定义方式使得所有这些存储体访问彼此独立，而不违反 HBM 内存访问规则。

（4）**无簿记。** 为了避免复杂的簿记并确保帧排序，PFI 确定性地将同一输出的连续帧写入连续的存储体组，无论帧到达模式如何，即给定输出的第 $n$ 个帧被写入存储体交织组 $h=\left(n\mod(L/\gamma)\right)$。在输出端，帧以相同的顺序读取，从而保持帧顺序。

（5）**循环输出读取。** PFI 为 $N$ 个输出中的每一个循环读取 HBM。然后它在输出端对称地进行输入端的处理，从 HBM 读取帧作为跨 $N$ 个内存模块的切片，将它们切成切片批次，使用 $N\times N$ 循环交叉开关将所有批次切片发送到它们的输出，最后将批次解包为可变大小的数据包。

（6）**性能保证。** 如 § 5 中详述的，PFI 保证 100% 的吞吐量。此外，使用较小的加速比，具有 PFI 的 HBM 交换机可以模拟理想的 OQ 共享内存交换机，即给定 HBM 交换机和理想交换机的相同输入序列，任何数据包在从理想交换机离开后的有限延迟内离开 HBM 交换机 [^9]。

![Refer to caption](https://arxiv.org/html/2602.10505v1/figures/Fig-HBM-N.png)

图 3. 每个 HBM 交换机的架构。

### 3.2. 架构和 PFI 算法

在本节中，我们详细说明 HBM 交换机的内部架构（图 3）并概述 PFI 如何处理流量（图 4）。

**➀ 输入端口 SRAM。** 在每个输入端口，来自波导的入光学数据首先通过 O/E 转换转换为电信号。然后，处理小芯片确定入可变长度数据包的 HBM 交换机输出，使用 $N=16$ 个每输出队列按输出目的地在 SRAM 中排队，然后将它们打包成 $k=4\;\mathrm{KB}$ 的批次。数据包可能跨越两个批次。一旦形成，所有输出的批次被（逻辑上）存储在后续的 FIFO 队列中。头部批次被切片成 $k/N=256$ 字节的切片。然后循环交叉开关将每个切片发送到尾部 SRAM 中不同的 SRAM 模块，总是从第一个 SRAM 模块开始。

**示例。** 在图 3 的第一个输入端口中，输出 2 的黄色数据包在第二个队列中排队。它们已经形成了一个正在逐渐发送的批次。其他数据包正在到达并开始形成第二个批次。

**批次大小。** 每个输入端口 SRAM 必须支持以 $P=\alpha\cdot W\cdot R=4\cdot 16\cdot 40\mbox{\,Gb/s}=2.56\;\mathrm{Tb/s}$ 的数据速率写入和读取数据包，总共 $2P=5.12\;\mathrm{Tb/s}$。假设 $2.5\;\mathrm{GHz}$ 时钟，每个输入端口 SRAM 每比特 SRAM 接口可以提供 $2.5\;\mathrm{Gb/s}$。因此，输入端口 SRAM 应提供 $5120/2.5=2,048$ 位宽接口。批次大小正好是此接口宽度的 $N$ 倍，$k=16\cdot 2,048\;\mathrm{bits}=4\;\mathrm{KB}$，以便批次切片可以在尾部 SRAM 的 $N$ 个 SRAM 模块之间均匀分散。

**➁ 尾部 SRAM。** 尾部 SRAM 存储批次，将它们聚合成帧，然后支持通过 $B=4$ 个 HBM 的超宽接口上可用的 $T=128$ 个信道并发写入帧中的 $T$ 个段。

（i）**循环交叉开关。** 输入端的 $N\times N$ 循环交叉开关使用循环旋转（无调度）连接 $N$ 个输入端口到尾部 SRAM 中的 $N$ 个 SRAM 模块。交叉开关促进输入端口跨 $N$ 个尾部 SRAM 模块条带化帧。每个交叉开关端口通过 $2,048$ 位接口以 $P=2.56\;\mathrm{Tb/s}$ 的输入数据速率运行。由于交叉开关实现循环旋转，它可以仅通过交叉开关输出处的简单一维多路复用器和循环选择来实现。或者，交叉开关可以用使用空分复用（spatial-division-multiplexing）的 $N\times N$ 网格替换，即每个输入处可用的 $2,048$ 位可以分成 $N$ 组 $2,048/N=128$ 根线，每组去往 $N$ 个输出之一进行并行传输而不是循环连接，这可能简化整体逻辑。

![Refer to caption](https://arxiv.org/html/2602.10505v1/figures/Fig-Intuition-NC4.png)

图 4. HBM 交换机操作的直观展示。

（ii）**SRAM 模块。** 尾部 SRAM 被组织成 $N$ 个独立的 SRAM 模块。每个模块被划分为对应于 $N$ 个每输出队列的 $N$ 个逻辑区域。每个批次以错开的方式到达所有模块，使得每个批次切片存储在其模块中的每输出队列中。当模块的队列大小达到 $K/k=128$ 个批次切片时，它形成一个新的帧切片，所有模块以错开的方式为同一帧执行此操作。然后，所有输出的帧切片存储在共享的逻辑 FIFO 队列中。

（iii）**内存宽度。** 每个尾部 SRAM 模块为 $2,048$ 位宽，以 2.5 GHz 运行，与每个输入端口 SRAM 模块一样。每个 HBM 信道为 $64$ 位宽，每组 $T/N=128/16=8$ 个信道总共 $512$ 位。由于 HBM4 以每比特 10 Gb/s 运行，即相比 2.5 GHz SRAM 时钟，每比特数据速率为 $4\times$，$2,048$ 位 SRAM 接口可以通过 HBM 控制器轻松地 4 对 1 串行化到 $512$ 位 HBM 接口。$4$ 个 HBM 组通过超宽接口提供 $T=4\cdot 32=128$ 个信道，因此 $4\cdot 2,048=8,192\;\mathrm{bits}=1,024\;\mathrm{bytes}$ 可以并行写入或从 HBM 组读取。

**➂ 写入 HBM。** 图 4 中的蓝色元素说明了 PFI 如何将帧写入 HBM。为了利用具有 $T$ 个信道的超宽 HBM 接口，PFI 首先并行地将大小为 $S$ 的段（蓝色 WR）写入每个 $T$ 个信道中存储体 $\ell$ 处。使用错开存储体交织，它对每个帧执行 $\gamma=4$ 次，写入连续存储体 $\ell,\ell+1,\ell+2,\ell+3$。因此，帧大小为 $K=\gamma\cdot T\cdot S\;\mathrm{bytes}$。对于每次存储体写入，PFI 并行关闭前一个存储体（预充电 PRE）并打开下一个（激活 ACT）。

我们的参考设计使用 $S=1\;\mathrm{KB}$，这是满足我们存储体交织调度的 HBM 四激活窗口约束 [^49] 的 HBM4 突发长度的最小整数倍，即使得最多同时激活四个存储体，同时也是行长度的单位分数。我们还选择 $\gamma$ 使得（i）一个组中第一个存储体的预充电（关闭）在下一个组中第一个存储体的激活之前完成，以确保我们可以从一个组无缝地继续到下一个组的完美错开存储体交织，即每个组都独立于前一个组；以及（ii）$\gamma$ 还应满足允许最多四个并发存储体激活的四激活窗口限制，以防止内存汲取过多瞬时电流。$\gamma=4$ 满足两个条件。因此，帧大小为 $K=\gamma\cdot T\cdot S=4\cdot 128\cdot 1\;\mathrm{KB}=512\;\mathrm{KB}$。

**HBM 内存组织。** HBM 内存被划分为每输出区域。此区域分配可以是静态的，或使用大的每输出页面动态分配。然后，每个区域按层次细分：（1）首先划分为行；（2）然后划分为段大小的子行；（3）最后划分为存储体。我们按照这个确切的 FIFO 顺序写入和读取数据。例如，在图 4 中，在将蓝色段写入某个存储体 $\ell$ 后，我们将下一个写入下一个存储体 $\ell+1$，跨所有 $T$ 个信道。使用静态区域分配，FIFO 的头、尾和条目数可以简单地用计数器跟踪。使用大的每输出页面的动态分配，少量额外的 SRAM 就足以跟踪这些大页面的指针。

**➃ 从 HBM 读取。** PFI 循环读取每个输出的帧。图 4 显示了它如何使用错开存储体交织，与写入一样。它访问下一个输出的第一个存储体，跨 $T$ 个信道读取一个段（绿色 RD），然后对所有 $\gamma=4$ 个连续存储体执行相同操作，为此输出收集完整的帧。

**➄ 头部 SRAM。** 与尾部 SRAM 一样，头部 SRAM 被组织成 $N$ 个 SRAM 模块。每个头部 SRAM 模块获得完整的帧切片并将其切成批次切片，这些批次切片首先存储在每输出队列中，然后发送到它们的输出。（有关更多详细信息，请参见附录 A。）

**➅ 输出端口。** 在每个输出端口，接收到的批次被切回可变长度数据包，然后通过 E/O 转换转换回光信号，然后通过波导输出。由于波导将在输出光纤带上输出，这将到达另一个路由器，我们可以自由地在 $\alpha=4$ 根光纤中的任何一根和 $W=16$ 个输出 WDM 信道中的任何一个上承载信号。如同 ECMP 或动态链路聚合（LAG）（§ 4）中一样，我们使用数据包的流 5 元组在可用的波导和波长上对其进行哈希。
路由器缓冲区大小。HBM 内存的数量应该能够提供足够的 (i) 带宽和 (ii) 缓冲。我们在上文发现，为了提供必要的内存带宽，我们需要将 $B=4$ 个 HBM4 堆叠组合在一起，每个 HBM 交换机一组。每个 HBM4 堆叠使用 64 GB [^91]，这转化为 $H\cdot B\cdot 64=16\cdot 4\cdot 64=4.096$ TB 的大量总缓冲。为了将其置于合理的比例中，这意味着路由器可以存储多达 $(H\cdot B\cdot 64)\cdot 8/(N\cdot F\cdot W\cdot R)=4.096\cdot 8/655.36\approx 51.2$ ms 的缓冲。这符合 Van Jacobson 的老经验法则，即缓冲区应该容纳一个带宽-延迟积的数据包 [^46]，并且远远超过斯坦福缓冲区大小模型 [^7] [^64]。这也远超 Cisco 白皮书中推荐的"核心路由器缓冲在 5-10 毫秒范围内"[^90]。Cisco 的 400 Gbps 线卡提供高达 18 ms（Q100 线卡）或 13 ms 的缓冲（Q200 线卡），例如，Cisco 的 8201-32FH 为 $5\;\mathrm{ms}$ [^89] [^23]。

SRAM 大小。以下定理提供了总 SRAM 大小的上界（论文中的所有证明见附录 B）。

###### 定理 1（SRAM 大小）

总 SRAM 大小最多为 $\frac{3}{2}\left(N+1\right)K+\left(N+2\right)N\cdot k-N^{2}$。

我们发现所需的总 SRAM 大小为 $14.5\;\mathrm{MB}$，这在今天的 SRAM 中可以轻松实现。这是我们为组装大型帧所付出的小成本，而大型帧是在峰值数据速率下确定性地充分利用大型 HBM 并行性所必需的。请注意，如果我们采用类似于数据中心中数据包喷射的替代统计方法，我们将不需要支付这种形成帧的成本，但需要为数据包重新排序缓冲区支付替代的内存成本，根据可接受的重新排序率，这似乎要高出一个数量级 [^92] [^87] [^81]。

功耗估算。我们的 $H=16$ 个 HBM 交换机中的每一个都处理 $41\;\mathrm{Tb/s}$ 的传入流量。这少于 Broadcom Tomahawk 5 BCM878900 交换芯片，后者可以处理 $51.2\;\mathrm{Tb/s}$ 的传入流量 [^13]，功耗为 $500$ W [^14]。Broadcom 芯片可以处理所有数据包处理和 SRAM 缓冲。因此，作为第一近似，每个 HBM 交换机的数据包处理和 SRAM 缓冲应该消耗最多 $500\cdot(41/51.2)=400$ W。此外，每个 HBM4 堆叠应该消耗约 $75$ W [^70]，因此 $B=4$ 个堆叠消耗约 $300$ W。最后，商业上可用的硅光子学可以在约 1.15 pJ/bit 下执行 OEO 转换 [^33] [^67] [^27] [^29] [^28] [^39]。在每个 HBM 交换机 $81.92\;\mathrm{Tb/s}$ 的 I/O 下，每个 HBM 交换机的 OEO 转换所需功率约为 $94$ W。总的来说，每个 HBM 交换机应该消耗约 $400+300+94=794$ W，所有 $H=16$ 个 HBM 交换机共计约 $12.7$ kW。这可以与 Cerebras WSE-3 晶圆级处理器 [^51] 相比较，后者已商业部署并消耗 $23$ kW 的功率。它使用最先进的液体和空气冷却系统 [^69] [^51] [^57] 来散热。同样的系统可用于冷却我们的互联网路由器，后者的功耗仅为其一半多一点。

面积估算。Broadcom 芯片面积估计为 $800\;\mathrm{mm}^{2}$ [^13]。保守地假设处理小芯片为 $800\;\mathrm{mm}^{2}$，HBM 堆叠为 $4\cdot(11\;\mathrm{mm}\cdot 11\;\mathrm{mm})=484\;\mathrm{mm}^{2}$，我们得到每个 HBM 交换机约 $1,284\;\mathrm{mm}^{2}$。对于 16 个 HBM 交换机，我们得到 $16\cdot 1284\;\mathrm{mm}^{2}=20,544\;\mathrm{mm}^{2}$，这低于面板级基板表面积 $500\;\mathrm{mm}\cdot 500\;\mathrm{mm}=250,000\;\mathrm{mm}^{2}$ 的 10%。因此，在这个阶段面积不应该成为瓶颈。

HBM 交换机的流量矩阵。我们假设将传入光纤空间分割到 HBM 交换机中。这可能导致 HBM 交换机之间的流量矩阵（TM）不均匀。实际上，大多数传入链路会使用等价多路径（ECMP）或动态链路聚合（LAG）捆绑 [^26]。LAG 在 IEEE 802.1AX 标准 [^8] 的链路聚合控制协议（LACP）中定义，将多个物理光纤连接捆绑成一个逻辑链路。无论是 ECMP 还是 LAG，流量都使用哈希算法在物理链路之间进行负载均衡，例如，基于流的 5 元组 [^50] [^73]。因此，流的所有数据包都在同一物理链路上发送以防止重新排序。如果哈希实现了良好的分布，那么空间分割将在每个 HBM 交换机处留下类似的 TM，从而产生良好的性能。这在定理 3（§ 5）中得到了形式化证明。

然而，如果不同的光纤来自不同的来源，那么不均匀的 TM 可能导致数据包丢失。例如，假设 $N=2$、$F=2$ 和 $W=1$，$4\times 2$ 归一化流量矩阵（TM）如下所示：

$$
TM=\begin{matrix}\begin{subarray}{c}\text{输入 1: 光纤 1}\\
\text{输入 1: 光纤 2}\end{subarray}\\
\\
\begin{subarray}{c}\text{输入 2: 光纤 1}\\
\text{输入 2: 光纤 2}\end{subarray}\end{matrix}\begin{pmatrix}\underline{\textit{0.6}}&\underline{\textit{0.3}}\\
0.3&0.6\\
\hline\cr\underline{\textit{0.5}}&\underline{\textit{0.4}}\\
0.3&0.15\\
\end{pmatrix},
$$

其中每一行代表一根光纤，前两行代表一个输入，每一列代表一个输出。每列（输出）上的总和小于 2，因此可以由 2 根输出光纤提供服务，TM 是可容许的。经过空间分割后，第一个 HBM 交换机可能获得每个输入的第一根光纤（第一行）（以下划线斜体显示）：

$$
TM_{\text{HBM}}=\begin{pmatrix}0.6&0.3\\
\hline\cr 0.5&0.4\\
\end{pmatrix}.
$$

第一列的总和为 1.1，超过了 HBM 交换机的输出容量 1。因此，即使 HBM 交换机是最优的，它也会以 0.1 的速率丢弃数据包，相对于其 1.8 的总到达速率，产生 5.6% 的丢失率。我们可以看到这种空间分割对位于不同光纤中且具有相关输出的大型 TM 元素是多么敏感。

评估显示，预期数据包丢失远低于这个简单的玩具示例，通常低于 0.1%（§ 6）。此外，稍小的交换容量将只是导致 TCP 流降低其速率并适应它，从而自然降低丢失率。

延迟和旁路。等待填充帧进行调度可能会增加延迟。相反，当没有完整帧时，我们可以使用帧填充 [^47] [^52] 来降低延迟。旁路机制可以进一步降低延迟：如果尾部 SRAM 发现 HBM 中没有为输出 $k$ 存储任何内容，那么当头部 SRAM 循环获取输出 $k$ 的帧时，尾部 SRAM 可以绕过 HBM，将头部（可能填充的）帧直接发送到头部 SRAM。

帧交织周期。帧写/读阶段之间的转换总共约占周期持续时间的 $2\%$ [^49]。由于读取和写入在交换机中是强制性的，我们将这些转换延迟视为我们基线 100% 吞吐量的一部分。此外，HBM4 [^49] 提供独立的单库刷新操作，可以轻松隐藏而不影响帧交织周期时间。详见附录 A。

时钟。所提出设计中的电子器件被限制在每个 HBM 交换机内，$H$ 个 HBM 交换机之间采用光子连接。在我们的 HBM 交换机规模上，具有多个 HBM 堆叠的小芯片的时钟同步已经在商业处理器中得到证明 [^21] [^10]。时钟分配和向 $H$ 个 HBM 交换机的电源传输发生在面板基板的重新分布层（RDL）中。

可靠性。并行交换架构依赖于许多并行和独立的较小交换机。类似于分片和网络切片，它支持增量交换机管理，例如，通过在较小的交换机中逐步引入新的操作系统版本。它还减少了任何光纤或较小交换机的故障影响半径。

数据包打包。在将数据包打包成帧时，一个自然的问题是我们是否想要允许可变长度的数据包跨越两个帧，即在第一个的末尾和下一个的开头。它增加了利用率，但是来自同一输入的两个帧可能不会在输出处背靠背到达，因为中间可能有来自另一个输入的另一个帧。因此，这可能会略微增加内存需求和复杂性。另一方面，不打包数据包只会损失 $\frac{1.5\;\mathrm{KB}}{128\;\mathrm{KB}}\approx 1\%$ 的利用率。

## 5. 性能保证

我们想要证明 HBM 交换机"表现得像"一个"理想"交换机。形式上，(i) 理想是指 FIFO OQ 共享内存交换机，即所有传入数据包直接到达出口并按顺序服务的交换机；(ii) 表现得像是指 HBM 交换机模拟 OQ 共享内存交换机，即存在某个固定延迟 $D$，使得如果两个交换机在相同时间获得相同的数据包，并且某个数据包在时间 $t$ 离开 OQ 共享内存交换机，那么它将在时间 $t+D$ 之前离开 HBM 交换机。

HBM 交换机需要收集帧。因此，它不直接模拟共享内存交换机。例如，如果单个小数据包是唯一的传入数据包，它将立即离开共享内存交换机，而它可能在未修改的 HBM 交换机处永远卡住，等待形成帧。这可能是现代宽内存的诅咒，它们本质上需要帧来实现高速率。然而，我们仍然可以证明 HBM 交换机的强属性。我们表明对于正常流量，它获得 100% 的吞吐量，就像共享内存交换机一样。我们还表明，如果所有数据包都是帧长度的倍数，那么它确实模拟了共享内存交换机。最后，我们证明如果允许 HBM 交换机具有小的加速比以使用填充帧清除剩余数据包，它也会模拟共享内存交换机。

在所有这些结果中，我们假设共享内存交换机和 HBM 交换机都具有无限的 HBM 缓冲区大小，从而将交换与特定于本文正交的内存分区策略 [^2] [^3] 解耦。

###### 定理 1（仅使用帧的模拟）

给定仅帧到达，即具有共同输出的帧大小突发的到达，HBM 交换机模拟 FIFO OQ 共享内存交换机。

将到达流量定义为可容许的，只要共享内存交换机可以以有界队列大小为其服务，并将交换机定义为具有 100% 吞吐量，只要它可以以有界队列大小为任何可容许到达流量服务。我们得到：

###### 定理 2（HBM 交换机的 100% 吞吐量）

HBM 交换机实现与 OQ 共享内存交换机相同的 100% 吞吐量（即使没有加速比）。

如果我们将每个输入光纤之间的 ECMP 或 LAG 哈希（§ 4）建模为实现理想分布，我们可以进一步将这个结果从较小的 HBM 交换机推广到大型 SPS 架构。

###### 定理 3（SPS 的 100% 吞吐量）

如果在每个输入处，所有光纤具有相同的流量，那么具有一组较小 HBM 交换机的 SPS 架构保证 100% 吞吐量。

我们最终证明，给定其内存组件的任何小加速比 $1+\epsilon>1$，HBM 交换机可以模拟共享内存交换机。

###### 定理 4（使用加速比的模拟）

具有小加速比的 HBM 交换机可以模拟 FIFO OQ 共享内存交换机的行为。

## 6. 评估

概述。我们引入了一种新的粗粒度分配技术，基于光纤的简单空间分割，然后是对 HBM 交换机的固定伪随机分配。我们看到，如果传入链路来自实现光纤之间基于 ECMP 或 LAG 的流哈希的路由器，不同的光纤通常会有类似的分布，并且空间分割预计不会显著影响吞吐量（§ 4）。然而，在没有 ECMP 或 LAG 的情况下，在以降低容量运行的较小 HBM 交换机之间的物理光纤分割可能导致流量的负载均衡不佳，从而导致数据包丢失。本节的目标是评估这种光纤分割的不良混合导致的额外丢失率，假设理想的负载均衡不会产生任何丢失。

评估揭示了使用光纤分割时的以下关键结果：

- 使用骨干网络工作负载显示，在实现原始路由器流量矩阵时，Abilene 和 GEANT 网络中的数据包丢失为零，在将路由器大小调整为本文使用的大尺寸时，丢失率低于 0.013%（§ 6.1）。
- 使用具有合成波长分配的真实骨干 CAIDA 链路跟踪显示丢失率低于 0.008%（§ 6.2）。
- 考虑更具挑战性的跨数据中心 AI 训练工作负载，在所有评估的负载均衡方案中，我们的封装路由器架构保持低于 0.35% 的数据包丢失率（§ 6.3）。
- 最后，对合成 WAN 流量应用敏感性分析显示，对于均匀和非均匀情况，丢失率低于 0.05%（§ 6.4）。

因此，评估一致表明粗粒度负载均衡的影响应该保持最小。

### 6.1. 骨干网络工作负载

设置。所提出的路由器架构的主要目标是实现互联网 WAN 骨干路由器。因此，我们检查了在较小的 HBM 交换机之间分割骨干流量的影响。我们使用 SNDlib [^74] 获得两个 WAN 拓扑和网络需求矩阵跟踪：Abilene 和 GEANT 网络。我们从每个跟踪中提取 $30$ 个连续的时间样本，对应于 Abilene 的 30 个连续 $5\;\mathrm{分钟}$ 间隔和 GEANT 的 $15\;\mathrm{分钟}$ 间隔。为了获得路由器级的流量分布，对于每个样本，我们应用 POP [^71] WAN 流量工程（TE）方法，使用 Gurobi 求解器 [^35] 求解多商品流线性规划（LP）。该 LP 将端到端需求映射到给定拓扑上的路径，同时尊重链路容量，为网络中的每个路由器生成 TM。

指标。给定网络中所有路由器的一组 TM，我们使用两个指标评估丢失率：(1) 平均路由器丢失率，即每个路由器的单独丢失率的平均值。(2) 网络丢失率，即整个网络中的总数据包丢失率除以总传入流量速率。

![Refer to caption](https://arxiv.org/html/2602.10505v1/figures/plot10_Abilene_no_resize.png)

(a) Abilene

![Refer to caption](https://arxiv.org/html/2602.10505v1/figures/plot8_Abilene_avg_router_loss_30.png)

(a) Abilene（路由器平均）

原始路由器大小。我们从原始路由器大小开始。对于每个路由器，我们假设 HBM 交换机数量 $H$ 等于端口数量 $N$，并且每个网络流使用不同的光纤，因此在每个路由器使用随机 HBM 交换机。我们缩放速率，使负载最大的路由器的负载最大的输入或输出加载到 $1$，因此所有路由器 TM 都是可容许的。

图 5 显示了在所有时间样本中，两个 WAN 的结果丢失率为零。伪随机光纤分割足以在这种情况下获得 100% 的吞吐量。

TM 调整大小。我们将小型路由器 TM 转换为 $\left(N\cdot F\cdot W\right)\times N=16,384\times 16$ 路由器的大型 TM。这种转换涉及三个缩放挑战：缩放 (1) 输入数量，(2) 输出数量，以及 (3) $R$。我们将每个路由器 TM 扩展到所需的维度，同时保留整体流量和分布特征。递归地，我们分割行和列。每次行分割都会使行数翻倍。对于每一行，我们通过将负载的 $\alpha\in[0.5,1]$ 分数发送到顶部子行，将 $1-\alpha$ 发送到底部，从而在两个新的关联行之间分配其流量。这个分割过程从原始行数 $n$ 重复，直到扩展的 TM 达到大小 $n\cdot 2^{i}$，其中 $2^{i}$ 是最大因子，使得 $n\cdot 2^{i}\leq 16,384$。同样的过程应用于列，确保源和目的地都一致扩展。我们缩放速率以获得最大输入或输出负载为 1。

图 6 说明了 Abilene 和 GEANT 在不同 $\alpha$ 值和不同时间样本下的结果平均路由器丢失率和网络丢失率。在所有情况下，丢失率都低于 0.013%，仅在 $\alpha=0.9$ 时发生丢失。

### 6.2. CAIDA 跟踪

设置。我们进一步使用真实骨干流量分析由于空间分割导致的潜在丢失率。我们使用来自 CAIDA [^77] 的数据集，该数据集提供来自洛杉矶和达拉斯之间的 $100\;\mathrm{Gbps}$ 骨干链路的匿名数据包头捕获。我们分析 2025 年 8 月捕获的每个链路方向的 $60$ 个连续 $100$ ms 间隔（总共 $6$ 秒）。对于定义为源-目的地 IP 对元组的每个流，我们对源 IP 地址的 $16$ 位前缀进行哈希以选择 $\left(N\cdot F\cdot W\right)=16,384$ 个波长中的一个，并对目的地 IP 进行哈希以选择 $N=16$ 个输出端口中的一个。按设计，每个波长与 $16$ 个 HBM 交换机中的一个相关联。我们使用 MD5 密码学哈希函数，并缩放速率，使负载最大的路由器的负载最大的输入或输出恰好加载到 1。

结果。图 7 描绘了 60 个连续 $100\;\mathrm{ms}$ 测量间隔内的路由器丢失率，图 7(a) 和图 7(b) 分别代表两个相反的链路方向。结果显示最小的数据包丢失率，在两个方向上始终保持低于 0.008%（即每 12,500 个数据包丢失 1 个），验证了分裂光纤设计的有效性。两个子图中观察到的时间波动对应于整个测量期间跟踪中的动态变化。

![Refer to caption](https://arxiv.org/html/2602.10505v1/figures/plot14_CAIDA_IP_flow_loss_rate_dirA.png)

(a) 方向 1

### 6.3. 合成跨数据中心 AI 工作负载

(a) DC 流量

(b) DC 数量

(c) 通信时间

(d) 每个 DC 的 GPU 数量

图 8. 在 WAN 路由器中，跨数据中心 AI 训练的交叉流量对数据包丢失率的影响，给定 DC 出口波长上的三种负载均衡技术。对不同参数的敏感性：(a) DC 入口/出口流量速率占其链路容量的比例；(b) PP 集群中的 DC 数量；(c) 通信时间占总时间的比例；以及 (d) GPU 数量。

设置。我们想要研究跨几个数据中心 [^16] [^54] 的 AI 训练期间新兴的跨数据中心（DC）流量的影响。我们考虑一个由 $n$ 个 DC 组成的单一集群，每个 DC 包含 $m$ 个 GPU。每个 DC 位于不同的随机路由器端口。它可以以端口容量 $F\cdot W\cdot R\approx{40\;\mathrm{Tb/s}}$ 的 $\alpha$ 分数发送和接收流量。DC 集群应用跨 DC 流水线并行（PP）[^16] [^96]：模型层被划分为 $n$ 个阶段，并且在阶段边界处发生通信，因为激活和梯度被发送和接收。通信在总时间的 $\beta$ 分数发生。当发生时，它是前向传播或反向传播，概率相等，如交错 1F1B 调度 [^72] [^16] 中一样。我们假设最大允许波长负载为 0.95。如果 DC 向波长发送过多流量，我们会按比例缩小所有流以满足该波长上的允许负载。最后，跨 DC 流量相对于剩余 WAN 流量具有严格优先级。在计算 DC 流量后，我们生成合成 WAN 流量并添加它，直到允许的负载（详见附录 C）。低优先级 WAN 流量主要填充不携带任何 DC 流量的波长。对于每个 TM，我们然后使用 100 个随机 HBM 分配来测量丢失，如前所述。我们总是计算所有时间从所有源发送的所有数据包的平均数据包丢失率，包括那些没有跨 DC 通信的时间。我们使用以下四个基线值：$n=8$ 个 DC；每个 DC 阶段 $m=512$ 个 GPU [^88]；$\alpha=1$，因此 DC 可以使用其所有可用容量（直到允许的负载）；以及用于通信的时间的 $\beta=0.2$ 分数（例如，$\beta$ 可以从 1.9% 到 57.4% 变化，具体取决于参数高效微调方法 [^6]）。然后我们研究改变这四个值中的每一个的影响。

负载均衡算法。我们比较 DC 在跨所有可用波长进行出口流量负载均衡时可以使用的三种算法，扩展了内部 DC 流量的当前负载均衡技术 [^63]：(1) ECMP，它对 GPU 流进行哈希以选择波长 [^54] [^31]。我们将哈希建模为具有均匀随机选择的完美哈希。(2) 精心构建的调度，扩展 DC 内的类似想法 [^4] [^78] [^82] [^31] [^18] [^61]。它类似于以循环顺序在波长上传播流，我们将其表示为 R-R。(3) 每包自适应路由（AR）算法，如 NVIDIA 的 Spectrum-X 在 DC 内使用的 [^20] [^1] [^79] [^19]。它被建模为在每个波长上发送相同的负载。请注意，AR 也会受到重新排序的影响。

结果。图 8 说明了丢失率作为 (a) 归一化 DC 流量带宽、(b) DC 数量、(c) 归一化通信时间以及 (d) 每个 DC 的 GPU 数量的函数。丢失率略高，因为 DC 生成的大型流更有可能在空间负载均衡后使 TM 在 HBM 交换机内不可容许。尽管如此，丢失率似乎大多是合理的。对于 ECMP，它通常更高，因为它对流进行哈希，因此不会最有效地对它们进行负载均衡。有趣的是，图 9(a) 和 9(d) 中的最坏情况是当最大数量的一半进行负载均衡时（具体来说，图 9(a) 中的一半流量，图 9(d) 中的 $F\cdot W=1,024$ 个流的一半数量）。复杂的直觉是，许多波长然后被填充到其最大负载，但是对于相同的 DC 输出仍有足够的容量，因此 WAN 流量可以填充来自其他输入的其他波长，这些波长也被空间分割到相同的 HBM 交换机。此外，R-R 在大多数情况下表现完美。然而，在图 9(d) 中，当没有足够的流在每个 DC 的 $F\cdot W=1,024$ 个波长之间进行负载均衡时，它最大化了非均匀性，因此产生了更多的丢失（高达 0.35%）。最后，AR 在所有情况下都获得最佳性能，因为其每包负载均衡是最优的。

### 6.4. 敏感性分析

设置。我们生成合成流量矩阵（TM），因为它使我们能够模拟负载均衡性能对不同参数的敏感性。TM 应该描述各种入口波长流量如何在不同的出口输出端口之间分配。因此，每个 TM 有 $N\cdot F\cdot W=16,384$ 行（输入波长）和 $N=16$ 列（输出）。我们分几步进行。

(1) 由于没有基准路由器 TM，我们使用球和箱方法生成 TM，通过生成流（球）然后将它们分配给随机（输入波长，输出）对（箱），只要每个输入波长和输出上的总负载不超过某些负载限制。每当此最大负载至多为 1 时，TM 被称为可容许的。我们在附录 C 中详细介绍了这种合成 TM 构建过程。

(2) 一旦我们获得 TM，我们生成 100 个不同的随机分配到 HBM 交换机并计算每个 HBM 交换机的结果 TM。我们假设每个 HBM 交换机具有 100% 的吞吐量，即它可以为任何可容许的流量矩阵服务。然而，一旦发往 HBM 交换机输出的速率超过其容量，超容量流量将被丢弃。最终丢失率是总丢弃率与总到达率的比率。我们假设基线 Zipf 指数为 $s=1$（除了在查看均匀 TM 时），以及基线 HBM 交换机数量 $H=16$。

(a) 负载（均匀 TM）

(b) 负载（非均匀 TM）

(c) 非均匀性

(d) 交换机数量

图 9. 各种参数对互联网路由器中数据包丢失率的影响，假设可容许的 TM。(a) 和 (b) 分别绘制了均匀和非均匀 TM 中负载的影响。(c) 说明了对 Zipf 指数的敏感性，该指数反映了 TM 的非均匀性。(d) 显示了 HBM 交换机数量的影响。

结果。图 9 说明了数据包丢失率作为 (a-b) 负载（在均匀和非均匀 TM 中）、(c) 表示 TM 非均匀性的 Zipf 指数以及 (d) HBM 交换机数量的函数。在所有情况下，丢失率都很小，低于 0.05%。它随着非均匀性和 HBM 交换机数量的增加而略有增加。

## 7. 对网络未来的影响

我们现在讨论我们的新型路由器设计对未来网络格局的可能影响。

容量增加。我们已经展示了在给定新兴的封装内光子学、异构集成和 HBM4 技术的情况下，每给定区域的路由器容量可能增加 1-2 个数量级与当前路由器相比；例如，1RU（机架单元）高度的 Cisco 8201-32FH 和 HBM 可以接受 32 条 400 Gb/s 线路，总计 12.8 Tb/s，比我们路由器的输入带宽少 50 倍以上，同时占用大约相同的空间。

路由器演进。尽管我们的参考设计基于最新的 HBM4 内存 [^30] [^41] [^5]，但行业路线图显示，未来的 HBM 预计将在内存容量和带宽上增加 4 倍 [^70]。使用单片 3D 可堆叠 DRAM（每个芯片多个 DRAM 层）的新兴内存技术，在同一 3D 堆叠中直接堆叠内存和处理小芯片 [^37] [^38]，预计与 HBM4 相比，HBM 堆叠的内存容量和内存带宽将增加 10 倍。这些预期的改进将使我们能够用更少的 HBM 堆叠实现我们的参考设计，转化为更小的占地面积和功耗。它们还可以使我们在单个封装中实现更高容量的路由器。

缓冲区大小。以前的研究假设片外内存（DRAM）带宽是路由器性能的关键限制因素，这促使人们对最小化路由器缓冲区大小进行了大量研究，以便可以仅使用片上内存设计更快的路由器，而无需片外访问 [^64]。然而，通过在同一封装内集成许多 HBM 堆叠和数据包处理小芯片，内存容量和内存带宽似乎都不是更快路由器的障碍，即使在扩展以处理封装内光子学 I/O 所实现的大量传入流量时也是如此。这种内存过剩意味着应该重新审视路由器缓冲区大小研究。这并不意味着应该自动放弃较小的缓冲区。较小的缓冲区可能仍然提供更好的 QoS，如 Netflix 实验 [^85] 所示，并且它们可能降低功耗，但它们对路由器容量的影响比以前假设的要小。

缓冲区管理。"缓冲区大小没有跟上交换容量的增加"[^2] 的假设可能不再成立。因此，内存过剩也可能影响缓冲区管理和缓冲区共享算法 [^2] [^3]，减少对复杂算法的需求以解决内存稀缺性并确保公平分配。

设计数据中心交换机。我们的交换结构设计能否适用于数据中心交换机？数据中心交换机依赖于相同的交换结构原理，因此它看起来像是一个自然的扩展。事实上，由于它们使用的缓冲比互联网路由器少，它们可能依赖于 SPS 架构，功耗甚至更低，因为它们将使用 HBM 容量少得多的 HBM 交换机。然而，(i) 延迟在数据中心网络中更为关键。因此，HBM 交换机可能需要修改以依赖较小的帧。此外，(ii) 交换机基数可能是数据中心中更重要的问题，输出粒度比核心路由器更细。或者，这两个问题的解决方案可能是实现一个 SPS 架构，该架构依赖于较小的商业交换机作为小芯片。我们注意到 Broadcom 已经开始出货 Tomahawk 6 交换芯片 [^17] 和 Jericho 4 交换芯片 [^68]，两者都依赖于小芯片架构。

浪费的内部流量。将路由器扩展 1-2 个数量级的能力可以节省当前 WAN 容量的很大一部分，这些容量用于互连较小路由器所需的内部流量。
## 8\. 结论

本文介绍了一种封装路由器（router-in-a-package）架构，该架构将封装内光学与基于 HBM4 的共享内存交换机相结合，在单个封装内构建千万亿比特/秒级互联网路由器。在顶层，分裂并行交换（Split-Parallel Switch, SPS）在空间上将光纤分布到多个并行 HBM 交换机，仅需一次光-电-光（OEO）转换。在内部，每个 HBM 交换机实现并行帧交织（Parallel Frame Interleaving, PFI）机制，该机制将数据包聚合成大帧，利用交错存储体交织（staggered bank interleaving）的超宽 HBM 接口，并使用简单的循环交叉开关（cyclical crossbar）来模拟理想的输出排队共享内存交换机，在可容许流量（admissible traffic）下保证 100% 吞吐量。

**未来之路。** 进一步扩展我们的路由器设计的瓶颈是什么？§ 4 表明，我们参考设计的占地面积仅占面板级（panel-scale）基板表面积的一小部分，因此它不受面积限制。此外，它尚未受 I/O 限制，因为我们假设每个波长的数据速率为 $40\;\mathrm{Gb/s}$，而采用 PAM4 调制 [^58] 时每个波长 $112\;\mathrm{Gb/s}$ 的数据速率已经可行，并且边长为 $500\;\mathrm{mm}$ 的当前面板基板可以支持连接更多光纤带。实际上，我们封装路由器设计的主要限制因素是功耗和散热。如 § 4 所述，我们参考设计的估计功耗略高于商用晶圆级处理器的一半，而现有最先进的供电和冷却机制可用于该处理器 [^51] [^57] [^69]。

展望未来，未来的 HBM [^70] [^37] [^38] 每比特应该需要更少的功耗，这很重要，因为 HBM 占我们总功耗的 $40\%$。然而，占功耗 50% 的处理小芯片可能成为路由器扩展的下一个重要瓶颈。如果增加路由器容量，运营商能否减少其处理需求？最近的建议，如 SD-WAN 中的源路由 [^56] 和分段路由（segment routing）[^32]，可能为未来更简单的处理铺平道路。

**致谢。** 我们感谢 Sylvia Ratnasamy、Scott Shenker、Alex Krentsel、Sarah McClure、Shai Cohen 和 Yoav Levi 的深刻讨论和意见。本工作部分由计算机通信网络 Louis and Miriam Benjamin 讲席和 NSF Award No. 2410053 支持。匿名双向流量数据包头跟踪 100G 数据集 [^77] 的支持由加州大学圣地亚哥分校应用互联网数据分析中心（CAIDA）提供。

本工作不涉及任何伦理问题。

## 参考文献

## 附录 A 额外架构分析

在本节中，我们用额外的架构分析扩展 § 3.2。

**帧和段大小。** 如 § 3.2 所述，$4$ 个 HBM 的组合提供了 $T=4\cdot 32=128$ 个通道，跨越超宽的 $1,024\;\mathrm{字节}$ 接口。为了利用这个具有 $T=128$ 个通道的超宽接口，我们选择帧大小为 $K=T\cdot S$ 字节，其中 $S$ 是写入或从每个通道读取的段的大小。为了确定段大小 $S$，我们需要考虑四个因素，如 § 3.1 和 § 3.2 中部分讨论的：

**突发倍数。** 首先，一旦行被激活，连续的列可以在突发模式下读出（或写入）。特别地，HBM4 的突发长度为 $8$，通道宽度为 $64\;\mathrm{bits}$，这意味着每个读/写命令每次传输 $8\cdot 64=512\;\mathrm{bits}=64\;\mathrm{字节}$。因此，段大小 $S$ 应该是这些突发的倍数。

**激活限制。** 其次，行的并发激活是功耗和电流密集型的。为了防止内存瞬时电流过大，内存规范（包括 HBM4 [^49]）通常施加四激活窗口约束，在 $t_{\mathrm{FAW}}$ 的滚动时间窗口内最多激活四个存储体。因此，段大小 $S$ 应该足够长以满足此约束。

**行除数。** 第三，段大小也应该是行大小的单位分数，以便存储体行可以均匀地划分为段。

**最小大小。** 最后，较大的段导致较大的帧，这增加了帧形成延迟和 SRAM 缓冲需求，因此首选较小的段。

如 § 3.2 所述，我们为参考选择 $S=1\;\mathrm{KB}$ 以满足所有这些约束。

**头部 SRAM。** 如 § 3.2 所述，头部 SRAM 的作用是存储从 HBM 组读取的帧，以便通过相应的 HBM 交换机输出离开。与尾部 SRAM 一样，头部 SRAM 组织成 $N$ 个 SRAM 模块，每个模块存储从一组 $T/N=128/16=8$ 个通道检索的段。HBM 控制器负责将 HBM 的 10 Gb/s 比特率与 2.5 GHz SRAM 时钟匹配，将 HBM 的 $512$ 位相应反序列化为 $2,048$ 位 SRAM 宽度。

关于输出侧的 $N\times N$ 循环轮询交叉开关，它将头部 SRAM 中的 $N$ 个 SRAM 模块连接到 $N$ 个输出端口，它也实现循环轮询连接模式，可以简单地用循环旋转的一维多路复用器实现（无需调度）。与输入侧交叉开关一样，这个输出侧交叉开关也可以等效地通过具有线分裂的 $N\times N$ 网格实现。

**帧交织周期。** 图 4 所示的帧交织周期包括将 $L$ 个帧从尾部 SRAM 写入 HBM 组的 $T$ 个通道上的 $L$ 个连续存储体，然后从 HBM 的 $T$ 个通道上的 $L$ 个连续存储体读取 $L$ 个帧到头部 SRAM，以传输到输出端口。帧写入和读取阶段之间有一个小的写到读转换延迟（$t_{\mathrm{WTR}}$），帧读取和写入阶段之间有类似的读到写转换延迟（$t_{\mathrm{RTW}}$）。总帧交织周期持续时间为 $(2L\cdot t_{S}+t_{\mathrm{WTR}}+t_{\mathrm{RTW}})$，其中 $t_{S}$ 是在突发模式下写入或读取大小为 $S$ 的段的时间。相对于 $2L$ 次访问，$(t_{\mathrm{WTR}}+t_{\mathrm{RTW}})$ 的持续时间约为 $0.05\%$，可以忽略不计。我们将这种具有 $t_{\mathrm{WTR}}$ 和 $t_{\mathrm{RTW}}$ 的 $2L$ 次访问模式定义为我们的基线"100% 吞吐量"。最后，HBM4 [^49] 提供独立的单存储体刷新操作，可以在需要时轻松隐藏在预充电和激活之间，这不会影响我们的帧交织周期时间。

**速率匹配。** HBM 交换机架构的每个阶段都设计为具有匹配的内存速度。特别地，$N$ 个输入端口 SRAM、$N$ 个尾部 SRAM 模块、$B$ 个 HBM 和 $N$ 个头部 SRAM 模块都被设计为支持 $N\cdot P=40.96\;\mathrm{Tb/s}$ 的写入和 $N\cdot P=40.96\;\mathrm{Tb/s}$ 的读取，总访问速率为 $81.92\;\mathrm{Tb/s}$。两个循环轮询交叉开关的尺寸设计为支持这些数据速率。

## 附录 B 证明

###### (SRAM 大小) 的证明。

我们将证明各系统组件的以下 SRAM 上界：
*(i)* 输入端口的总 SRAM 大小最多为 $N\cdot(N\cdot k+k-N)$。
*(ii)* 尾部 SRAM 总大小最多为 $N\cdot K+K-N\cdot k$。
*(iii)* 头部 SRAM 总大小最多为 $\frac{N+1}{2}\cdot K$。
*(iv)* 输出端口 SRAM 总大小最多为 $2N\cdot k$。

现在让我们逐个组件证明：

(i) 考虑输入端口 $i\in\left[1,N\right]$，让我们证明其输入端口 SRAM 大小最多为 $N\cdot K$，从而得出结果。我们关注输入 $i$ 连接到顶部尾部 SRAM 的周期性时隙。输入 $i$ 在这些时隙之间最多可以接收和发送 $K$ 位。我们区分三种情况。（1）如果 $i$ 在这样的时隙没有完整帧，则其所有 $N$ 个帧缓冲区最多有 $K-1$ 位。由于它在下一个这样的时隙之前最多接收 $K$ 位，这满足结果直到下一个时隙。（2）否则，如果它是在没有完整帧的时隙之后的第一个具有完整帧的时隙，则由于它在最后一个周期中只能增长最多 $K$ 位，其大小最多为 $N\cdot(K-1)+K=N\cdot K$，也满足结果。从那时起，$i$ 是工作保守的并写入完整帧，因此其大小不能在任何连续的完整帧周期中再增加，结果得到满足。特别是，它在（3）连接到顶部尾部 SRAM 的周期性时隙时成立。当它完成写入所有完整帧时，它再次连接到顶部尾部 SRAM，我们回到情况（1）。

*(ii)* 证明遵循类似的思路。我们关注帧交织周期开始的周期性时隙。尾部 SRAM 在这些时隙之间只能接收和发送最多 $L$ 个大小为 $K$ 位的帧。让我们证明其此类帧的数量不超过 $N\cdot L$。我们区分三种情况。（1）如果尾部 SRAM 在这样的时隙最多有 $N\cdot(L-1)$ 个帧，则由于它在下一个这样的时隙之前最多接收 $L$ 个帧，这满足结果直到下一个时隙。（2）否则，如果它是第一个具有严格超过 $N\cdot(L-1)$ 个帧的时隙，则由于它在最后一个周期中只能增长最多 $L$ 个帧，其大小最多为 $N\cdot(L-1)+L=N\cdot L$，也满足结果。此外，由于至少有 $N\cdot(L-1)+1$ 个帧，根据鸽笼原理，至少一个输出持有至少 $L$ 个帧。由于对于每个输出，尾部 SRAM 写入顺序存储体（模 $L$），这意味着尾部 SRAM 对每个存储体至少有一个帧，并且可以写入所有 $L$ 个存储体，即以最大速率写入。从那时起，尾部 SRAM 大小不能再增加，其大小保持上界为 $N\cdot L$，直到下一个帧交织周期开始的时隙。这在（3）所有具有超过 $N\cdot(L-1)$ 个帧的此类时隙时保持成立。

*(iii-iv)* 在每个头部 SRAM 和每个输出端口 SRAM，我们只需要为每个输出缓冲一个大小为 $K$ 位的帧，并且有 $N$ 个输出。

最后，我们将所有 SRAM 上界相加以得出结论。∎

###### (仅使用帧模拟) 的证明。

假设只有完全形成的帧到达共享内存交换机和 HBM 交换机。我们看到所有 SRAM 大小在 HBM 交换机中都是有界的。此外，帧在每个输入端口 SRAM 和尾部 SRAM 的每个按存储体队列中以先进先出（FIFO）方式持续得到服务。因此，传入帧必然在有界时间内加入 HBM 交换机。同样，离开共享 HBM 内存组的帧也在有界时间内加入输出端口 SRAM，具有保证的服务，不能被发往其他输出的帧抢占。因此，任何传入帧都在与理想共享内存交换机的有界延迟差内到达主共享内存并随后离开交换机。∎

###### (HBM 的 100% 吞吐量) 的证明。

考虑某个单元到达过程，其累积到达数量在时间 $t$ 之前为 $\left\{A(t)\right\}$。给定此到达过程，假设到时间 $t$，$D^{\text{{SM}}}(t)$（分别为 $D^{\text{{HBM}}}(t)$）个单元将离开共享内存交换机（分别为 HBM 交换机）。定理 1 证明了 $D^{\text{{HBM}}}(t)$ 个单元中有界数量的单元在成为帧之前卡在输入端口 SRAM 中。一旦帧离开输入端口 SRAM，定理 1 证明了 $D(t)$ 中有界数量的额外帧仍未被 HBM 交换机服务。因此，我们保证存在某个常数 $B$，使得对于任何 $t$，已离开 HBM 交换机的单元数 $D^{\text{{HBM}}}(t)$ 满足 $D^{\text{{HBM}}}(t)\geq D^{\text{{SM}}}(t)-B$。由于 $\lim_{t\to\infty}\frac{B}{t}=0$，这意味着两个交换机具有相同的吞吐量。特别是，当 $\left\{A(t)\right\}$ 是可容许的时，令共享内存（分别为 HBM）交换机的队列大小为 $Q^{\text{{SM}}}(t)=A(t)-D^{\text{{SM}}}(t)$（分别为 $Q^{\text{{HBM}}}(t)=A(t)-D^{\text{{HBM}}}(t)$）。那么 $Q^{\text{{HBM}}}(t)-Q^{\text{{SM}}}(t)=D^{\text{{SM}}}(t)-D^{\text{{HBM}}}(t)\leq B$。由于 $\left\{A(t)\right\}$ 是可容许的，存在常数 $B^{\prime}$，使得对于任何 $t$，$Q^{\text{{SM}}}(t)\leq B^{\prime}$。因此 $Q^{\text{{HBM}}}(t)\leq B+B^{\prime}$，因此 HBM 交换机也可以用有界队列大小服务 $\left\{A(t)\right\}$。HBM 交换机对可容许流量实现与共享内存交换机相同的 100% 吞吐量。∎

###### (SPS 的 100% 吞吐量) 的证明。

无论对 HBM 交换机的伪随机分配如何，每个 HBM 交换机的流量矩阵（TM）都是相同的。因此，对于每个给定的输出 $j$，每个 HBM 交换机的 TM 列和是相同的。因此，它等于并行交换机 TM 中输出 $j$ 的列和按 $1/H$ 缩小。这意味着较小的交换机只是较大交换机的减速版本。对于每个 $j$，共享内存交换机将实现 100% 吞吐量，因此根据定理 2，每个 HBM 交换机也将实现 100% 吞吐量。这意味着并行交换机也保证 100% 吞吐量。∎

###### (使用加速比模拟) 的证明。

令 $n>0$ 使得 $1/n<\epsilon$，因此 $1+\epsilon>1+1/n=(n+1)/n$。在 $n$ 个 SRAM 时隙的任何周期内，加速比使 SRAM 能够运行 $n+1$ 次。假设在每个这样的周期中，它们运行 $n$ 次服务常规帧，对常规帧没有任何变化；并且在标记时隙运行一次服务标记帧，标记时隙将在下面定义。注意，常规帧的服务时间没有任何恶化。

每个周期一次，HBM 交换机从所有输入端口 SRAM 中的虚拟输出队列（VOQ）中选择最老的比特（即在输入端口 SRAM 中等待时间最长的比特），使用填充形成帧，并标记该帧。然后，它在接下来的周期中仅使用标记时隙慢慢服务这个标记帧，形成流水线，直到它到达输出。因此，所有孤儿单元（widow cell）都保证在有界时间内离开。此外，定理 1 证明了常规帧的服务时间在其在共享内存交换机中的服务时间的有界延迟内。结合这两个结果产生模拟定理。∎
## 附录 C 合成 WAN 流量生成

WAN 流量生成。我们假设在 WAN 中，流速率分布为对数正态分布 [^95]。2015-2016 年的流量追踪显示流速率中位数约为 $5\;\mathrm{kbps}$，99 分位数约为 $600\;\mathrm{kbps}$，每 6-7 年翻倍 [^12]。因此，我们将这些值增加三倍来设置对数正态分布参数（$\mu=-4.2$ 使得 $e^{\mu}=0.015\;\mathrm{Mbps}$，$\sigma=2.06$）。

WAN TM 生成。接下来，我们使用指数为 $s$ 的 Zipf 分布来表示输出目的地的非均匀性 [^25]。给定流量负载 $\rho\leq 1$ 和 Zipf 指数 $s$，我们约束每个输入波长的总负载最多为 $\rho$，第 $k$ 个输出的总负载最多为 $\rho/k^{s}$。例如，在 $s=0$ 的均匀情况下，所有输出负载也最多为 $\rho$。每次生成新的流速率时，我们均匀随机地为其分配输入波长，并按照 Zipf 分布分配随机输出。只有在满足所有约束条件时才插入该流。一旦连续 30 个流无法插入，我们就停止打包过程。注意，在我们的评估中，单个 TM 可能涉及打包多达约 $10^{10}$ 个流。

[^1]: D. Abts and J. Kim. 2022. High Performance Datacenter Networks: Architectures, Algorithms, and Opportunities. Springer.

[^2]: Vamsi Addanki, Maria Apostolaki, Manya Ghobadi, Stefan Schmid, and Laurent Vanbever. 2022. ABM: Active buffer management in datacenters. In ACM SIGCOMM. 36–52.

[^3]: Vamsi Addanki, Wei Bai, Stefan Schmid, and Maria Apostolaki. 2024a. Reverie: Low Pass Filter-Based Switch Buffer Sharing for Datacenters with RDMA and TCP Traffic. In Usenix NSDI. 651–668.

[^4]: Vamsi Addanki, Prateesh Goyal, Ilias Marinos, and Stefan Schmid. 2024b. Ethereal: Divide and conquer network load balancing in large-scale distributed training. arXiv preprint arXiv:2407.00550 (2024).

[^5]: Majeed Ahmad. 2025. SK hynix maintains memory leadership with first HBM4. [https://www.eetimes.com/sk-hynix-maintains-memory-leadership-with-first-hbm4/](https://www.eetimes.com/sk-hynix-maintains-memory-leadership-with-first-hbm4/). (2025).

[^6]: Nawras Alnaasan, Horng-Ruey Huang, Aamir Shafi, Hari Subramoni, and Dhabaleswar K Panda. 2024. Characterizing Communication in Distributed Parameter-Efficient Fine-Tuning for Large Language Models. In IEEE HOTI. 11–19.

[^7]: Guido Appenzeller, Isaac Keslassy, and Nick McKeown. 2004. Sizing router buffers. In ACM SIGCOMM. 281–292.

[^8]: IEEE Standards Association. 2020. 802.1AX-2020 - IEEE standard for local and metropolitan area networks–link aggregation. [https://1.ieee802.org/tsn/802-1ax-rev/](https://1.ieee802.org/tsn/802-1ax-rev/). (2020).

[^9]: Hagit Attiya, David Hay, and Isaac Keslassy. 2010. Packet-mode emulation of output-queued switches. IEEE Trans. Comput. 59 (2010), 1378–1391.

[^10]: Kyle Aubrey and Nick Stam. 2025. Inside NVIDIA Blackwell Ultra: The Chip Powering the AI Factory Era. [https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era](https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era). (2025).

[^11]: Adnan Aziz, Amit Prakash, and Vijaya Ramachandran. 2003. A near optimal scheduler for switch-memory-switch routers. In ACM SPAA. 343–352.

[^12]: Simon Bauer, Johannes Benedikt, Felix Helfert, Gero Barias, and Georg Carle. 2021. On the Evolution of Internet Flow Characteristics. In ACM ANRW. 1–7.

[^13]: Broadcom. 2025. Tomahawk 5 / BCM78900 Series. In \[Online\]. Available: [https://www.broadcom.com/products/ethernet-connectivity/switching/strataxgs/bcm78900-series](https://www.broadcom.com/products/ethernet-connectivity/switching/strataxgs/bcm78900-series).

[^14]: Joseph Byrne. 2025. Tomahawk 5 switches at 51.2Tbps. In \[Online\]. Available: [https://www.techinsights.com/blog/tomahawk-5-switches-512tbps](https://www.techinsights.com/blog/tomahawk-5-switches-512tbps).

[^15]: S. Chen, S. Pal, and R. Kumar. 2024. Waferscale network switches. In ACM/IEEE ISCA. 215–229.

[^16]: Tiancheng Chen, Ales Kubicek, Langwen Huang, and Torsten Hoefler. 2025. CrossPipe: Towards Optimal Pipeline Schedules for Cross-Datacenter Training. arXiv preprint arXiv:2507.00217 (2025).

[^17]: Mark Cherney. 2025. Broadcom ships latest networking chip to speed AI. [https://www.reuters.com/world/asia-pacific/broadcom-ships-latest-networking-chip-speed-ai-2025-06-03/](https://www.reuters.com/world/asia-pacific/broadcom-ships-latest-networking-chip-speed-ai-2025-06-03/). (2025).

[^18]: Ofir Cohen, Michael Schapira, Jose Yallouz, Shahar Belkar, and Tal Mizrahi. 2025. Routing for Large ML Models. arXiv preprint arXiv:2503.05324 (2025).

[^19]: NVIDIA Corporation. 2023. NVIDIA InfiniBand Adaptive Routing Technology Accelerating HPC and AI Applications. [https://www.amax.com/content/files/2023/12/NVIDIA/_InfiniBand/_Adaptive/_Routing/_Technology/_Insights/_Whitepaper.pdf](https://www.amax.com/content/files/2023/12/NVIDIA_InfiniBand_Adaptive_Routing_Technology_Insights_Whitepaper.pdf). (2023).

[^20]: NVIDIA Corporation. 2024. NVIDIA Spectrum-X Network Platform Architecture. [https://resources.nvidia.com/en-us-networking-ai/nvidia-spectrum-x](https://resources.nvidia.com/en-us-networking-ai/nvidia-spectrum-x). (2024).

[^21]: Dave Davies. 2025. NVIDIA Blackwell GPU architecture: Unleashing next-gen AI performance. [https://wandb.ai/onlineinference/genai-research/reports/NVIDIA-Blackwell-GPU-architecture-Unleashing-next-gen-AI-performance--VmlldzoxMjgwODI4Mw](https://wandb.ai/onlineinference/genai-research/reports/NVIDIA-Blackwell-GPU-architecture-Unleashing-next-gen-AI-performance--VmlldzoxMjgwODI4Mw). (2025).

[^22]: Qingzhong Deng, Ahmed H. El-Saeed, Alaa Elshazly, Guy Lepage, Chiara Marchese, Hakim Kobbi, Rafal Magdziak, Jeroen De Coster, Neha Singh, Marko Ersek Filipcic, Kristof Croes, Dimitrios Velenis, Maumita Chakrabarti, Peter De Heyn, Peter Verheyen, Philippe Absil, Filippo Ferraro, Yoojin Ban, and Joris Van Campenhout. 2024. 32x100 GHz WDM filter based on ultra-compact silicon rings with a high thermal tuning efficiency of 5.85 mW/pi. In Optical Fiber Communications Conference and Exhibition (OFC).

[^23]: Micha Dery, Orr Krupnik, and Isaac Keslassy. 2023. QueuePilot: Reviving small buffers with a learned AQM policy. In IEEE Infocom. 1–10.

[^24]: Advait Dixit, Pawan Prakash, Y Charlie Hu, and Ramana Rao Kompella. 2013. On the impact of packet spraying in data center networks. In IEEE Infocom. 2130–2138.

[^25]: Itamar Elhanany and Dan Sadot. 2002. Analysis of non-uniform cell destination distribution in virtual output queueing systems. IEEE communications letters 6 (2002), 367–369.

[^26]: Orhan Ergun. 2019. LAG vs. ECMP discussion on real network deployments. [https://orhanergun.net/lag-vs-ecmp-discussion-on-real-network-deployments](https://orhanergun.net/lag-vs-ecmp-discussion-on-real-network-deployments). (2019).

[^27]: C. Levy et al. 2023a. A 3D-integrated 8 $\lambda$ $\times$ 32 Gbps/ $\lambda$ Silicon Photonic Microring-based DWDM Transmitter. In 2023 IEEE Custom Integrated Circuits Conference (CICC). 1–2.

[^28]: M. Raj et al. 2023b. A 0.96pJ/b 7 $\times$ 50Gb/s-per-fiber WDM receiver with stacked 7nm CMOS and 45nm silicon photonic dies. In 2023 IEEE International Solid-State Circuits Conference (ISSCC). 11–13.

[^29]: Y. Li et al. 2024. A -11.6-dBm OMA sensitivity 0.55-pJ/bit 40-Gb/s optical receiver designed using a 2-port-parameter-based design methodology. IEEE Open Journal of the Solid-State Circuits Society 4 (2024), 328–339.

[^30]: Kim Eun-jin. 2025. SK Hynix, Samsung, Micron Compete for HBM4 Market Dominance. [https://www.businesskorea.co.kr/news/articleView.html?idxno=253754](https://www.businesskorea.co.kr/news/articleView.html?idxno=253754). (2025).

[^31]: Adithya Gangidi, Rui Miao, Shengbao Zheng, Sai Jayesh Bondu, Guilherme Goes, Hany Morsy, Rohit Puri, Mohammad Riftadi, Ashmitha Jeevaraj Shetty, Jingyi Yang, et al. 2024. RDMA over Ethernet for distributed training at MEta scale. In Proceedings of the ACM SIGCOMM 2024 Conference. 57–70.

[^32]: L Ginsberg, B Decraene, S Litkowski, and R Shakir. 2018. RFC 8402: Segment routing architecture. (2018).

[^33]: GlobalFoundries. 2025. Next-gen GF Fotonix: Redefining flexibility, bandwidth upgrades & full turnkey support. In \[Online\]. Available: [https://gf.com/blog/next-gen-gf-fotonix-redefining-flexibility-bandwidth-upgrades-full-turnkey-support/](https://gf.com/blog/next-gen-gf-fotonix-redefining-flexibility-bandwidth-upgrades-full-turnkey-support/).

[^34]: Viral Gosalia. 2024. HBM3E: powering the future of AI with high-bandwidth memory. In \[Online\]. Available: [https://www.micron.com/about/blog/applications/ai/microns-hbm3e-powering-the-future-of-ai-with-high-bandwidth-memory](https://www.micron.com/about/blog/applications/ai/microns-hbm3e-powering-the-future-of-ai-with-high-bandwidth-memory).

[^35]: Gurobi Optimization, LLC. 2024. Gurobi Optimizer Reference Manual. (2024). [https://www.gurobi.com/](https://www.gurobi.com/)

[^36]: Nicholas Harris. 2023. Keynote – Ultra-high density photonic interconnect and circuit switching up to the wafer-level with Passage. In IEEE Hot Intecronnects.

[^37]: Po-Kai Hsu, Sungwon Cho, Janak Sharda, Hyeonwoo Park, Suman Datta, and Shimeng Yu. 2025a. Monolithic 3D Stackable DRAM Design with BEOL-Compatible Oxide Channel Access Transistor. In IEEE International Memory Workshop (IMW). 1–4.

[^38]: Po-Kai Hsu, Janak Sharda, Xiangjin Wu, H-S Philip Wong, and Shimeng Yu. 2025b. Monolithic 3D Stackable DRAM. IEEE Nanotechnology Magazine 19, 2 (2025), 7–16.

[^39]: Tzu-Chien Hsueh, Bill Lin, Zijun Chen, and Yeshaiahu Fainman. 2025. Panel-Scale Reconfigurable Photonic Interconnects for Scalable AI Computation. IEEE Open Journal of the Solid-State Circuits Society (2025).

[^40]: Jinbin Hu, Jiawei Huang, Wenjun Lv, Yutao Zhou, Jianxin Wang, and Tian He. 2019. CAPS: Coding-based adaptive packet spraying to reduce flow completion time in data center. IEEE/ACM Transactions on Networking 27 (2019), 2338–2353.

[^41]: SK hynix. 2025. SK hynix completes world's first HBM4 development and readies mass production. [https://news.skhynix.com/sk-hynix-completes-worlds-first-hbm4-development-and-readies-mass-production/](https://news.skhynix.com/sk-hynix-completes-worlds-first-hbm4-development-and-readies-mass-production/). (2025).

[^42]: Applied Materials Inc. 2021. Applied Materials introduces new technologies and capabilities for accelerating the semiconductor industry's heterogeneous integration roadmap. In \[Online\]. Available: [https://www.globenewswire.com/news-release/2021/09/08/2293290/0/en/Applied-Materials-Introduces-New-Technologies-and-Capabilities-for-Accelerating-the-Semiconductor-Industry-s-Heterogeneous-Integration-Roadmap.html](https://www.globenewswire.com/news-release/2021/09/08/2293290/0/en/Applied-Materials-Introduces-New-Technologies-and-Capabilities-for-Accelerating-the-Semiconductor-Industry-s-Heterogeneous-Integration-Roadmap.html).

[^43]: Sundar Iyer, Ramana Rao Kompella, and Nick McKeown. 2008. Designing packet buffers for router linecards. IEEE/ACM Transactions on Networking 16 (2008), 705–717.

[^44]: S. Iyer and N. McKeown. 2001. Techniques for fast shared memory switches. In Computer Systems Laboratory, Stanford Tech.

[^45]: S. Iyer and N. McKeown. 2003. Analysis of the parallel packet switch architecture. IEEE/ACM Transactions on Networking 11, 2 (2003), 314–324.

[^46]: Van Jacobson. 1990. Modified TCP congestion avoidance algorithm. Email to the end2end-interest mailing list (1990). [https://www.cs.rice.edu/~eugeneng/teaching/f06/comp529/papers/vanj.90apr30.txt](https://www.cs.rice.edu/~eugeneng/teaching/f06/comp529/papers/vanj.90apr30.txt)

[^47]: J.J. Jaramillo, F. Milan, and R. Srikant. 2008. Padded frames: A novel algorithm for stable scheduling in load-balanced switches. IEEE/ACM Transactions on Networking 16, 5 (2008), 1212–1225.

[^48]: JEDEC. 2021. High Bandwidth Memory (HBM) DRAM (JESD235D). In \[Online\]. Available: [https://www.jedec.org/standards-documents/docs/jesd235a](https://www.jedec.org/standards-documents/docs/jesd235a).

[^49]: JEDEC. 2025. High Bandwidth Memory (HBM4) DRAM. [https://www.jedec.org/standards-documents/docs/jesd270-4](https://www.jedec.org/standards-documents/docs/jesd270-4). (2025).

[^50]: Juniper. 2025. Hashing algorithms for LAG and ECMP. [https://www.juniper.net/documentation/us/en/software/junos/interfaces-ethernet-switches/topics/topic-map/hashing-algoriths-lag-bundle-ecmp.html](https://www.juniper.net/documentation/us/en/software/junos/interfaces-ethernet-switches/topics/topic-map/hashing-algoriths-lag-bundle-ecmp.html). (2025).

[^51]: P. Kennedy. 2024. Cerebras WSE-3 AI chip launched 56x larger than NVIDIA H100. In Servers, ServeTheHome Forums. [https://www.servethehome.com/cerebras-wse-3-ai-chip-launched-56x-larger-than-nvidia-h100-vertiv-supermicro-hpe-qualcomm/](https://www.servethehome.com/cerebras-wse-3-ai-chip-launched-56x-larger-than-nvidia-h100-vertiv-supermicro-hpe-qualcomm/)

[^52]: Isaac Keslassy. 2004. The load-balanced router. Stanford University.

[^53]: I. Keslassy, S.T. Chuang, K. Yu, D. Miller, M. Horowitz, O. Solgaard, and N. McKeown. 2003. Scaling internet routers using optics. In ACM SIGCOMM. 189–200.

[^54]: Mikhail Khalilov, Siyuan Shen, Marcin Chrapek, Tiancheng Chen, Kenji Nakano, Nicola Mazzoletti, Peter-Jan Gootzen, Salvatore Di Girolamo, Rami Nudelman, Gil Bloch, et al. 2025. SDR-RDMA: Software-Defined Reliability Architecture for Planetary Scale RDMA Communication. In Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis.

[^55]: Kunal Khullar. 2025. JEDEC finalizes HBM4 memory standard with major bandwidth and efficiency upgrades. [https://www.tomshardware.com/pc-components/ram/jedec-finalizes-hbm4-memory-standard-with-major-bandwidth-and-efficiency-upgrades](https://www.tomshardware.com/pc-components/ram/jedec-finalizes-hbm4-memory-standard-with-major-bandwidth-and-efficiency-upgrades). (2025).

[^56]: Alexander Krentsel, Nitika Saran, Bikash Koley, Subhasree Mandal, Ashok Narayanan, Sylvia Ratnasamy, Ali Al-Shabibi, Anees Shaikh, Rob Shakir, Ankit Singla, and Hakim Weatherspoon. 2024. A decentralized SDN architecture for the WAN. In Proceedings of the ACM SIGCOMM 2024 Conference. ACM.

[^57]: Y. Kundu, M. Kaur, T. Wig, K. Kumar, P. Kumari, and V. Puri. 2025. A Comparison of the Cerebras Wafer-Scale Integration Technology with Nvidia GPU-based Systems for Artificial Intelligence. In arXiv preprint, arXiv:2503.11698v1.

[^58]: Lightmatter. 2025a. Passage L200 3D co-packaged optics. In \[Online\]. Available: [https://lightmatter.co/products/l200/](https://lightmatter.co/products/l200/).

[^59]: Lightmatter. 2025b. The Passage M1000 3D Photonic Superchip reference platform. In \[Online\]. Available: [https://lightmatter.co/products/m1000/](https://lightmatter.co/products/m1000/).

[^60]: Bill Lin and Isaac Keslassy. 2010. The concurrent matching switch architecture. IEEE/ACM Transactions on Networking 18, 4 (2010), 1330–1343.

[^61]: Ximeng Liu, Shizhen Zhao, Yong Cui, and Xinbing Wang. 2024. Figret: Fine-grained robustness-enhanced traffic engineering. In Proceedings of the ACM SIGCOMM 2024 Conference. 117–135.

[^62]: Jie Lu, Jiaqi Gao, Fei Feng, Zhiqiang He, Menglei Zheng, Kun Liu, Jun He, Binbin Liao, Suwei Xu, Ke Sun, et al. 2025. Alibaba Stellar: A New Generation RDMA Network for Cloud AI. In ACM SIGCOMM. 453–466.

[^63]: Sarah McClure, Sylvia Ratnasamy, and Scott Shenker. 2025. Load Balancing for AI Training Workloads. (2025). arXiv:cs.NI/2507.21372 [https://arxiv.org/abs/2507.21372](https://arxiv.org/abs/2507.21372)

[^64]: Nick McKeown, Guido Appenzeller, and Isaac Keslassy. 2019. Sizing router buffers (redux). ACM SIGCOMM CCR (2019).

[^65]: William M Mellette, Rajdeep Das, Yibo Guo, Rob McGuinness, Alex C Snoeren, and George Porter. 2020. Expanding across time to deliver bandwidth efficiency and low latency. In Usenix NSDI. 1–18.

[^66]: William M Mellette, Rob McGuinness, Arjun Roy, Alex Forencich, George Papen, Alex C Snoeren, and George Porter. 2017. RotorNet: A scalable, low-complexity, optical datacenter network. In ACM SIGCOMM. 267–280.

[^67]: S. Moazeni et al. 2017. A 40-Gb/s PAM-4 transmitter based on a ring-resonator optical DAC in 45-nm SOI CMOS. IEEE Journal of Solid-State Circuits 52, 12 (2017), 3503–3516.

[^68]: Timothy Prickett Morgan. 2025. Broadcom stretches switching across datacenters with Jericho 4. [https://www.nextplatform.com/2025/08/13/broadcom-stretches-switching-across-datacenters-with-jericho-4/](https://www.nextplatform.com/2025/08/13/broadcom-stretches-switching-across-datacenters-with-jericho-4/). (2025).

[^69]: H. Mujtaba. 2021. Cerebras unveils its 7nm wafer scale engine 2: The largest AI chip ever built with 2.6 trillion transistors & close to a million cores. In Announcement, WCCFTECH. [https://wccftech.com/cerebras-unveils-7nm-wafe-scale-engine-2-largest-ai-chip-ever-built/](https://wccftech.com/cerebras-unveils-7nm-wafe-scale-engine-2-largest-ai-chip-ever-built/)

[^70]: Hassan Mujtaba. 2025. Next-gen HBM architecture detailed including HBM4, HBM5, HBM6, HBM7 & HBM8: up to 64 TB/s bandwidth, 240 GB capacity per 24-hi stack, embedded cooling. In \[Online\]. Available: [https://wccftech.com/next-gen-hbm-architecture-detailed-hbm4-hbm5-hbm6-hbm7-hbm8-up-to-64-tbps-bandwidth-240-gb-capacity-per-24-hi-stack-embedded-cooling/](https://wccftech.com/next-gen-hbm-architecture-detailed-hbm4-hbm5-hbm6-hbm7-hbm8-up-to-64-tbps-bandwidth-240-gb-capacity-per-24-hi-stack-embedded-cooling/).

[^71]: Deepak Narayanan, Fiodar Kazhamiaka, Firas Abuzaid, Peter Kraft, Akshay Agrawal, Srikanth Kandula, Stephen Boyd, and Matei Zaharia. 2021a. Solving large-scale granular resource allocation problems efficiently with POP. In ACM SIGOPS. 521–537.

[^72]: Deepak Narayanan, Mohammad Shoeybi, Jared Casper, Patrick LeGresley, Mostofa Patwary, Vijay Korthikanti, Dmitri Vainbrand, Prethvi Kashinkunti, Julie Bernauer, Bryan Catanzaro, et al. 2021b. Efficient large-scale language model training on gpu clusters using megatron-lm. In Proceedings of the international conference for high performance computing, networking, storage and analysis. 1–15.

[^73]: Nokia. 2022. LAG and ECMP hashing. [https://infocenter.nokia.com/public/7210SAS229R1A/index.jsp?topic=%2Fcom.nokia.TSR\_Interface\_Guide%2Flag\_and\_ecmp\_ha-ai9j6k6swn.html](https://infocenter.nokia.com/public/7210SAS229R1A/index.jsp?topic=%2Fcom.nokia.TSR_Interface_Guide%2Flag_and_ecmp_ha-ai9j6k6swn.html). (2022).

[^74]: S. Orlowski, R. Wessäly, M. Pióro, and A. Tomaszewski. 2010. SNDlib 1.0—Survivable Network Design Library. [https://sndlib.put.poznan.pl/](https://sndlib.put.poznan.pl/). Networks 55, 3 (2010), 276–286.

[^75]: Amit Prakash, Adnan Aziz, and Vijaya Ramachandran. 2004. Randomized parallel schedulers for switch-memory-switch routers: Analysis and numerical studies. In IEEE Infocom, Vol. 3. IEEE, 2026–2037.

[^76]: Amit Prakash, Sadia Sharif, and Adnan Aziz. 2002. An O (log/sup 2/N) parallel algorithm for output queuing. In IEEE Infocom, Vol. 3. IEEE, 1623–1629.

[^77]: The CAIDA Project. 2025. Anonymized Two-Way Traffic Packet Header Traces (100 Gbps Backbone) — passive\_2025\_pcap\_100g. [https://catalog.caida.org/dataset/passive/_2025/_pcap/_100g](https://catalog.caida.org/dataset/passive_2025_pcap_100g). (2025).

[^78]: Kun Qian, Yongqing Xi, Jiamin Cao, Jiaqi Gao, Yichi Xu, Yu Guan, Binzhang Fu, Xuemei Shi, Fangbo Zhu, Rui Miao, et al. 2024. Alibaba HPN: A data center network for large language model training. In ACM SIGCOMM. 691–706.

[^79]: Peter Rizk. 2023. Turbocharging Generative AI Workloads with NVIDIA Spectrum-X Networking Platform. [https://developer.nvidia.com/blog/turbocharging-ai-workloads-with-nvidia-spectrum-x-networking-platform/](https://developer.nvidia.com/blog/turbocharging-ai-workloads-with-nvidia-spectrum-x-networking-platform/). (2023).

[^80]: A. Rizzo, S. Daudlin, A. Novick, A. James, V. Gopal, V. Murthy, Q. Cheng, B.Y. Kim, X. Ji, Y. Okawachi, and M. van Niekerk. 2022. Petabit-scale silicon photonic interconnects with integrated Kerr frequency combs. IEEE Journal of Selected Topics in Quantum Electronics 29, 1 (2022), 1–20.

[^81]: Ori Rottenstreich, Pu Li, Inbal Horev, Isaac Keslassy, and Shivkumar Kalyanaraman. 2012. The switch reordering contagion: Preventing a few late packets from ruining the whole party. IEEE Trans. Comput. 63 (2012), 1262–1276.

[^82]: Asaf Samuel, Eitan Zahavi, and Isaac Keslassy. 2017. Routing keys. In IEEE HOTI. 9–16.

[^83]: Anton Shilov. 2024. SK Hynix says new high bandwidth memory for GPUs on track for 2024 - HBM4 with 2048-bit interface and 1.5TB/s per stack is on the way. In \[Online\]. Available: [https://www.tomshardware.com/pc-components/gpus/sk-hynix-says-new-high-bandwidth-memory-for-gpus-on-track-for-2024-hbm4-with-2048-bit-interface-and-15tbs-per-stack-is-on-the-way](https://www.tomshardware.com/pc-components/gpus/sk-hynix-says-new-high-bandwidth-memory-for-gpus-on-track-for-2024-hbm4-with-2048-bit-interface-and-15tbs-per-stack-is-on-the-way).

[^84]: Gireesh Shrimali and Nick McKeown. 2005. Building packet buffers using interleaved memories. In IEEE HPSR. IEEE, 1–5.

[^85]: Bruce Spang, Brooks Walsh, Te-Yuan Huang, Travis Rusnock, Joe Lawrence, and Nick McKeown. 2019. Buffer Sizing and Video QoE Measurements at Netflix. In Proceedings of the 2019 Workshop on Buffer Sizing. ACM, 1–7.

[^86]: G. Sun, C.W. Chang, B. Lin, and L. Zeng. 2012. Oblivious routing design for mesh networks to achieve a new worst-case throughput bound. In IEEE ICCD. 427–432.

[^87]: Ufuk Usubütün, Fraida Fund, and Shivendra Panwar. 2023. Do switches still need to deliver packets in sequence?. In IEEE HPSR. IEEE, 89–95.

[^88]: Weiyang Wang, Manya Ghobadi, Kayvon Shakeri, Ying Zhang, and Naader Hasani. 2024. Rail-only: A low-cost high-performance network for training LLMs with trillion parameters. In IEEE HOTI. 1–10.

[^89]: Lane Wigley. 2022a. 8100 & 8200 Deployment Note. Cisco XRDocs (2022). [https://xrdocs.io/8000/blogs/8100-8200-deployment-note/](https://xrdocs.io/8000/blogs/8100-8200-deployment-note/)

[^90]: Lane Wigley. 2022b. An update on router buffering. Cisco White Paper (2022). [https://xrdocs.io/8000/Buffering-WP/_March/_2022.pdf](https://xrdocs.io/8000/Buffering-WP_March_2022.pdf)

[^91]: Wikipedia. 2025. High Bandwidth Memory. [https://en.wikipedia.org/wiki/High/_Bandwidth/_Memory](https://en.wikipedia.org/wiki/High_Bandwidth_Memory). (2025).

[^92]: Sen Yang, Bill Lin, Paul Tune, and Jun Jim Xu. 2017b. A simple re-sequencing load-balanced switch based on analytical packet reordering bounds. In IEEE Infocom. IEEE, 1–9.

[^93]: Sen Yang, Bill Lin, and Jun Xu. 2017a. Safe randomized load-balanced switching by diffusing extra loads. Proceedings of the ACM on Measurement and Analysis of Computing Systems 1, 2 (2017), 1–37.

[^94]: Jie Zhang, Dafang Zhang, and Kun Huang. 2015. Improving datacenter throughput and robustness with Lazy TCP over packet spraying. Computer Communications 62 (2015), 23–33.

[^95]: Yin Zhang, Lee Breslau, Vern Paxson, and Scott Shenker. 2002. On the characteristics and origins of internet flow rates. In ACM SIGCOMM. ACM, 309–322.

[^96]: Ying Zhu, Yang Xu, Hongli Xu, Yunming Liao, Zhiwei Yao, and Liusheng Huang. 2025. Cross-region Model Training with Communication-Computation Overlapping and Delay Compensation. arXiv preprint arXiv:2504.17672 (2025).
