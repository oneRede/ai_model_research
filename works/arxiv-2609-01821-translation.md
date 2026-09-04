---
sourceTitle: "Scaling Inference Prefill with High-Radix Photonic Interconnects"
title: "通过高基数光子互联扩展推理 Prefill 阶段"
sourceUrl: "https://arxiv.org/html/2609.01821v1"
sourcePublishedAt: "2026-09-01T00:00:00+00:00"
translatedAt: "2026-09-04"
language: "zh-CN"
sourceFigureCount: 6
pipelineRunId: "2026-09-04-arxiv-2609-01821"
pipelineSource: "translate/2026-09-04-arxiv-2609-01821/works-ready/arxiv-2609-01821-translation.md"
---

# 通过高基数光子互联扩展推理 Prefill 阶段

Arulselvan Madhavan    Peter Carson    Taylor Groves    Thomas Graham

###### 摘要

随着推理成为当今主导的 AI 工作负载，业界正在转向高带宽光子互联技术，以满足日益复杂的混合专家（MoE）模型的大规模纵向扩展需求。本文通过分析大语言模型（LLM）聊天服务所需的高并发吞吐量与推理和智能体 AI 通常需要的大上下文窗口之间的权衡，量化了 3D 集成光子互联技术在推理 Prefill 阶段的收益。我们模拟了三种 MoE 模型：短上下文（1K–8K tokens）、中等上下文（128K tokens）和长上下文（1M tokens）。我们在现有的基于铜缆的 GPU 系统和配备高带宽集成光子学的系统上评估了这些工作负载。结果显示，在高负载的大批量场景下，延迟改进为 2.1–3.2 $\times$，在通信受限配置下相比基线改进为 2.8–5.8 $\times$。3D 光子学使得降低首 token 时间所需的 1152 GPU 规模成为可能，当电气系统超出其固有的 scale-up 集群限制时，在生产级平台上实现了 2.2–4.5 $\times$ 的加速。

## I 引言

AI 驱动应用的激增和全球范围的广泛采用已经改变了计算基础设施格局；虽然前沿训练仍然至关重要，但行业已经成熟进入推理优先时代，推理已占据 80–90% 的计算周期 [^2] [^7]。推理模型和智能体工作流的兴起要求"持续推理"能力，迫使提供商在 LLM 聊天服务所需的高并发吞吐量与深度研究和智能体 AI 所需的大上下文窗口之间取得平衡。在生产智能体编码工作流中，初始上下文（prefill）的中位长度已达到约 96K tokens，由累积的工具调用输出、系统提示和技能引导所驱动。近一半请求超过 128K tokens [^27]，使 prefill 成为主要计算阶段。这不仅同时给系统延迟和内存带宽施加压力，还在成本效率和用户体验之间的系统优化中造成了根本性的工程困境。

AI 硬件的发展轨迹遵循 Patterson 和 Hennessy [^9] 描述的领域专用架构（DSA）演化路径，朝着越来越专门化的硅片发展，以应对 LLM 执行的不同阶段。这种专业化导致了芯片设计的分化：例如，NVIDIA 的 Rubin 路线图专注于大规模并行计算，特别适合推理的 prefill 阶段，而像 Groq 语言处理单元（LPU）这样的架构则优先考虑高速、确定性的内存访问以优化 decode 阶段。

然而,这些改进并未消除系统瓶颈；它们只是分散和转化了瓶颈。虽然原始浮点运算次数（FLOPS）继续扩展，但 decode 的"瓶颈"仍然是内存带宽 [^24]。对于推理 prefill，传统互联技术的传输距离和芯片边缘限制是大规模分布式系统的主要约束。在 prefill 阶段，提供商面临一个根本性的批处理困境：增加批量大小对于最大化 GPU 利用率和聚合吞吐量是必要的。然而，更大的批量会成比例地增加分布式集合通信中交换的数据量——张量并行的 all-reduce、专家并行的 all-to-all 以及序列并行的 all-gather——跨计算集群 [^15]。这在网络层面造成了重大挑战，表现为大型激活张量持续在计算集群间交换大量数据。

对于电气互联，由于受到基本的带宽-距离-功耗包络约束，这些工作负载的通信开销成为主要瓶颈。随着每通道信号速率增加以满足带宽需求，无源铜缆的有效传输距离在 224G 时缩减至 1m，在 448G 时缩减至数十厘米 [^3]，这实际上将高性能 scale-up 集群限制在单个机架内，迫使多机架通信使用较慢的 scale-out 网络。

在分布式推理中，通信开销可以占总 prefill 延迟的一半以上——在张量并行下，带宽受限的推理 GPU 上超过 65% [^17]——使互联带宽成为推理吞吐量和延迟的一阶约束。相反，在推理和智能体场景（128K 至 1M+ tokens）中，满足严格的首 token 时间（TTFT）服务级别协议（SLA）需要跨多个机架数百个节点的极端并行度。光子互联使高带宽 scale-up 集群能够扩展到跨多个机架的数百或数千个计算封装。这使推理引擎能够维持更大的批量以提高吞吐量，同时支持大上下文推理并保持计算利用率。

在本研究中，我们量化了 3D 集成光子学对 AI 推理效率的影响。我们展示了 4x 带宽和高达 1,152 的基数如何在更大批量下解锁处理更大上下文的新机会，具体包括：

- 高带宽影响：计算节点之间增加的带宽使推理引擎能够在满足 SLA 延迟约束的同时维持大规模批量。
- 扩展的 Scale-Up 集群：将高带宽 scale-up 集群扩展至最多 1152 个设备，确保能够处理推理上下文（128K+ tokens）而不产生 scale-out 惩罚。
- 大上下文可行性：对于新兴的 1M+ token 窗口，光子互联技术可实现的带宽和 scale-up 集群规模是实现快速 TTFT 指标的必要条件。

总体而言，在使用 FP4 量化和 42B 激活参数 MoE 模型的 NVIDIA B300 平台上，光子互联在 1K-token 上下文的 prefill 延迟改进约为 2.6 $\times$，8K 为 2.2 $\times$，128K 为 2.9 $\times$，1M tokens 为 2.3 $\times$，系统包含 72 至 1152 个处理器（表 IV）。这些比率取决于操作区间——由批量大小、上下文长度和设备数量相对于原生 scale-up 集群的关系定义——不应被解读为通用改进：计算受限的配置显示出适度的收益，而那些推高批量大小、加速单 GPU 计算或跨越 scale-up 集群边界的配置则暴露出更大的通信惩罚，从而从更高的互联带宽中获益更多。机架受限的 B200 和 Rubin 基线在 128K–1M 输入 tokens 时显示出更大的改进，因为通信和 scale-up 集群限制主导了 prefill 性能。具有更大混合电气-光子 scale-up 集群的基线在 128K 输入 tokens 时减少了相对改进，但全光配置仍为 1M tokens 解锁了显著更大的收益。

## II 背景

### II-A LLM 推理工作负载特征

LLM 推理的特点是明确的双阶段执行模式，每个阶段具有不同的资源需求。

#### II-A1 Prefill 阶段（计算受限）

Prefill 阶段并行处理整个输入提示以生成初始键值（KV）缓存。由于完整序列是先验已知的，这个阶段依赖于密集矩阵乘法，可以饱和 GPU 计算利用率 [^1]。主要性能指标是 TTFT（首 token 时间），它直接受处理器可实现的原始 FLOPS 影响。

#### II-A2 Decode 阶段（内存受限）

在 prefill 之后，系统进入 decode 阶段，自回归地逐个生成输出 token。每一步都需要从内存加载整个模型权重和活跃的 KV 缓存，以产生单个 token。这个操作具有低算术强度，从根本上受限于高带宽内存（HBM）带宽而非计算能力 [^24]。关键指标是单 token 生成时间（TPOT），它决定了生成的流畅感知。

### II-B 效率与交互性挑战

为了实现高性能 LLM 服务，系统工程师必须在硬件约束和用户期望之间平衡取舍。

#### II-B1 批处理吞吐量与响应时间

推理服务的基本张力在于批处理。增加批量大小通过饱和 GPU 计算资源来最大化聚合系统吞吐量，这提高了提供商的成本效率。然而，更大的批量同时会因增加的排队和迭代时间而降低用户的单个 token 间延迟 [^1]。因此，提供商被迫在吞吐量上妥协以满足严格的交互性 SLA。

#### II-B2 缓存压力和驱逐

加剧批处理困境的是内存压力。在多轮对话或推理任务中，保留长上下文 KV 缓存对于无缝用户体验至关重要。然而，这些缓存的大内存占用限制了硬件可以支持的并发用户总数 [^24]。当 HBM 容量耗尽时，系统必须触发性能降级的驱逐或将数据卸载到较慢的 CPU 内存，形成限制可扩展性的"内存墙" [^16]。

### II-C Scale-Up 集群中的硬件瓶颈

虽然连续批处理 [^1] 和分离式推理 [^31] 等算法创新试图缓解硬件约束，但系统性能最终受限于底层硬件互联的物理特性 [^3]。

#### II-C1 芯片边缘约束（Shoreline Constraint）

随着计算能力随芯片面积扩展，I/O 带宽受限于芯片的周长或"边缘"[^3]。HBM 占据了这个边缘的大部分区域以确保信号完整性，显著减少了可用于 scale-up 互联串行器/解串器（SerDes）链路的区域 [^3]。这个瓶颈限制了支持效率所需的大批量的可用聚合带宽。

#### II-C2 传输距离和能量限制（Reach-Energy Tradeoff）

当前的 scale-up 网络依赖于电气铜互联，但高速电气传输的物理特性施加了"距离-能量"权衡（高速信号传输距离与功耗之间的物理约束）。在 224 Gb/s 时，无源电气互联的最大传输距离缩减至约 1 米 [^3]。延长此距离需要耗电的重定时器，将功率从计算转移 [^3]。因此，电气 scale-up 集群实际上被限制在单个机架（约 72 至 144 个 GPU），约束了可用于推理的逻辑 GPU 的规模 [^3]。Scale-out 网络（如 InfiniBand）连接更多设备，但单 GPU 带宽要低得多（表 III，scale-up (SU) 带宽 vs. scale-out (SO) 带宽），因此它们不能替代更大的 scale-up 域。

#### II-C3 3D 集成光子学

为了克服这些障碍，3D 集成光子互联通过将 SerDes 或主机 ASIC 直接堆叠在光引擎上提供了一种解决方案 [^3]。这种方法将 I/O 与封装边缘解耦，允许 SerDes 分布在芯片区域上。这种架构实现了带宽密度和基数的大幅增加，允许超过 1152 个 GPU 的 scale-up 集群，同时缓解了密集集群固有的功率和冷却挑战 [^3]。

## III 通过半导体设计满足 AI 推理需求

最近，市场上出现了针对推理工作负载特定需求量身定制的解决方案。Nvidia 等主要芯片供应商正在从通用的、一刀切的芯片设计转向针对分离式推理的架构，如 Rubin CPX [^22] 和 Groq LPX [^11]。其他专业芯片供应商，如 Cerebras 和 d-Matrix，已经构建了针对推理优化的芯片 [^28] [^5]。这些架构通常旨在平衡计算能力、内存容量、内存带宽和互联带宽的比率，以匹配推理的 prefill 或 decode 阶段（或两者）的需求。

虽然计算、内存容量和内存带宽继续扩展 [^25]，但需要互联技术的关键转变来增加带宽密度、克服铜缆的传输距离限制并构建更强大的推理系统。

### III-A 3D 光子互联

为了解决这些限制，行业正在转向真正的 3D 集成光子学，以 Lightmatter Passage 平台 [^18] 为例，我们仅将其作为下文（第 IV-C 节）使用的带宽、基数和能量数据的参考点，并不直接模拟。Passage 利用 3D 封装架构，其中电子集成电路（EIC）或主机 ASIC 直接堆叠在光子集成电路（PIC）之上。Passage 为下一代推理硬件提供了独特的优势：

- 极致带宽：通过将光学微环调制器（MRM）放置在电气 SerDes 下方仅 100 微米处，Passage 消除了对耗电的均衡器和长电气走线的需求。这种垂直集成允许 I/O 分布在芯片区域的任何位置——表示为垂直连接的"网格"——而不是受限于封装边缘。MRM 将多个波长（λ）的光组合到单根光纤上。3D 堆叠和波分复用实现了前所未有的带宽。虽然当前的 GPU 配置，如 NVIDIA Blackwell 架构，配备了 14.4 Tb/s 的双向互联带宽 [^21]，但启用 Passage 的 GPU 可以支持每 GPU 超过 64 Tb/s 的双向带宽。
- 高基数：使用光子互联，数据经由紧密排列的光纤传出主机 GPU 或交换机。光纤直径为 127 µm（相比 30AWG 铜缆的 254 µm），并在单根光纤上组合发送和接收信号。一根双向光纤可替代四根铜线（一个用于发送的差分对（DP）和一个用于接收的 DP）。这使得基数相比基于铜的方法增加 8 倍。此外，光子互联克服了铜缆的传输距离限制，允许 scale-up 集群扩展到单个机架之外。这既实现了更大的 scale-up 集群，也实现了更稀疏的机架，从而缓解了功率密度和冷却约束。
- 能效：对于能效至关重要的推理工作负载，3D 集成光子学显著降低了数据移动的能量成本。完整的链路预算——包括 PIC、激光器和主机 SerDes——运行在约 4.3 pJ/bit（仅 PIC 和激光器为 2.3 pJ/bit），与无源铜的 $\sim$ 5 pJ/bit 相当，显著低于传统可插拔光器件的 $>$ 20 pJ/bit [^3]。

表 I：Passage 光子互联与无源铜的比较。

|  | 铜缆 | 3D 光学 | 改进 |
| --- | --- | --- | --- |
| 传输距离 (m) | $\sim$ 1 (224G) | 1000 | $1000\times$ |
| 端口间距 (µm) | 1020, 30AWG, 2 DP | 127 双向光纤 | $8\times$ |
| Tbps/光纤或线缆 | 0.224/DP | 1.79, 16 $\lambda$ | $8\times$ |
| 功率 (pJ/b) | 5 (SerDes) | 4.3 (2.3 PIC 和激光, 2 SerDes) | $0.13\times$ |

表 I 显示了 3D 光子学相比无源铜的优势概览。在本文中，我们量化了这些光子互联在 AI 推理领域的收益。

## IV 方法论

### IV-A LLM 建模

我们通过生成多层中间表示（MLIR, Multi-Level Intermediate Representation）来建模生产级机器学习（ML）模型的推理，捕获模型分区（张量并行、专家并行、上下文并行）。采用这种建模方式有两个主要原因。首先，我们希望采用生产中部署的实现，忠实捕获模型分区。其次，我们的重点是准确建模通信调用。我们让编译器生成这些调用，从而确保其实现与生产系统中的一致。我们维护了 XLA（加速线性代数）编译器 [^23] 的一个分支，用于遍历 MLIR 文件并捕获任何模型的计算和通信成本。

### IV-B 模型配置

我们评估了三个代表 MoE 前沿模型的模型规模，如表 II 所示。所有三个模型都使用多头潜在注意力（MLA）[^6]，通过低秩压缩相比基于分组查询注意力（GQA）的架构显著减少了 KV 缓存大小。

表 II：评估的模型配置。R1 表示 DeepSeek-R1 的可整除性调整变体；参见第 IV-B 节。

| 指标 | Mini | R1 | Next |
| --- | --- | --- | --- |
| 层数 | 30 | 61 | 120 |
| 专家数 | 144 | 288 | 1152 |
| 注意力头数 | 144 | 144 | 288 |
| 总参数量 | 190B | 840B | 13T |
| 激活参数量 | 21B | 42B | 201B |

Mini 模型（21B 激活参数）代表最小的 MoE 层级；R1（42B 激活参数）与 DeepSeek-R1 架构 [^6] 对齐；Next（201B 激活参数）代表更大规模的 MoE 系统。我们评估了 FP4 和 FP8 量化精度 [^10]。本研究中使用的 R1 变体应用了基于可整除性考虑的参数调整（嵌入维度 8064 相比生产 DeepSeek-R1 [^14] 的 7168，288 个路由专家相比 256 个，词汇表 145 440 相比 129 280），以满足跨 8、16、24、48 和 72 个设备数的网格可整除性约束。这产生了一个参数量比生产 DeepSeek-R1 大约 14% 的模型，同时保持相同的通信拓扑和扩展行为。完整的配置细节见附录 A。

### IV-C 硬件配置

我们建模了四种 GPU 架构的单 GPU 和 scale-up 集群规格，如表 III 所示。Scale-up (SU) 是最大的电气 scale-up 集群（GPU 数量）；SU 带宽（BW）是该集群内每个 GPU 的单向 scale-up 互联带宽（GB/s）。Scale-out (SO) 带宽是为超出 SU 集群的设备建模的每 GPU 单向跨机架互联带宽（GB/s）。Rubin 表示报告的路线图级 Rubin 配置，对应于提议的双芯片 *Vera Rubin* GPU，scale-up 集群最多 72 个 GPU（144 个逻辑芯片）。R4 表示从 SemiAnalysis 报告推断的推测性路线图级配置；它通过从该双芯片设计外推来建模潜在的四芯片 GPU，scale-up 集群最多 576 个 GPU（2304 个逻辑芯片）[^26]。我们注意到，任何超过 72 个 GPU 的 R4 配置据报告跨机架使用光缆，我们的分析将此配置与全光 scale-up 集群配置进行比较。按平台的最佳光学 vs. 电气 prefill 比较见第 V-D 节。

表 III：建模的电气基线加速器。FP8/FP4 列是每 GPU 密集矩阵乘法峰值 PFLOPS；SU BW 是电气集群内每 GPU 单向 scale-up 带宽；SO BW 是超出 SU 集群的设备建模的每 GPU 单向 scale-out（跨机架）带宽。MoE 稀疏矩阵乘法相对于密集计算速率使用有效的 $2\times$ 加速。<sup>†</sup> R4 规格将提议的双芯片 Rubin 设计外推到潜在的四芯片配置；参数从路线图报告 [^26] 推断，应被解读为预测。

<table><thead><tr><th>平台</th><th>FP8</th><th>FP4</th><th>最大 SU</th><th>SU BW</th><th>SO BW</th><th>HBM</th><th>HBM</th></tr></thead><tbody><tr><td></td><th colspan="2">密集 (PFLOPS)</th><th>GPU 数</th><th colspan="2">单向 (GB/s)</th><th>TB/s</th><th>GB</th></tr><tr><td>B200</td><td>4.5</td><td>9</td><td>72</td><td>900</td><td>50</td><td>7.67</td><td>192</td></tr><tr><td>B300</td><td>7</td><td>14</td><td>72</td><td>900</td><td>100</td><td>7.94</td><td>288</td></tr><tr><td>Rubin</td><td>17.5</td><td>25</td><td>72</td><td>1800</td><td>100</td><td>22</td><td>288</td></tr><tr><td>R4 <sup>†</sup></td><td>35</td><td>50</td><td>576</td><td>1800</td><td>100</td><td>53</td><td>288</td></tr></tbody></table>

对于表 III 中的每个电气基线，我们配对一个匹配的光子互联配置：相同的单 GPU 计算和 HBM，相对于电气基线每 GPU scale-up 带宽为 $4\times$，最大光子 scale-up 集群为 1152 个 GPU（支持第 IV-D 节的扫描）。$4\times$ 乘数是保守的下限：第 III 节指出 3D 集成光子学每 GPU 超过 64 Tb/s 的双向带宽 [^18]，而当前电气 NVLink 为 14.4 Tb/s [^21]，比率超过 $4\times$。该比较隔离了互联带宽和基数；我们不建模特定供应商的光学产品。附录 C 总结了如何从公开的 ISA 文档为基于 XLA 的成本模型映射 Blackwell 级计算。

### IV-D 实验扫描

我们执行两种扫描来表征吞吐量-延迟权衡空间：

1. 设备扫描：我们固定每个上下文长度的批量大小（1K 上下文长度为 8192，8K 上下文长度为 1024，128K 上下文长度为 64，1M 上下文长度为 8），这使得每种情况的总输入 tokens 接近 8M。设备数量在每个模型的有效并行网格上扫描：通常 1K 和 8K 输入 tokens 为 8–72 个 GPU（表 III 中的机架级 scale-up 集群），128K 输入 tokens 最多 288 个 GPU，1M 输入 tokens 最多 1152 个。Prefill 延迟相对于每个点的电气基线和光学对应配置的集群规模报告。
2. 批量扫描：我们固定每个上下文长度的设备数量（1K 上下文长度为 16，8K 上下文长度为 72，128K 上下文长度为 288，1M 上下文长度为 1152）。批量大小在一定范围内扫描。输入 token 吞吐量和 prefill 延迟使用与设备扫描相同的重叠延迟流水线。

我们扫描了代表关键操作区间的四个上下文长度：1K、8K、128K 和 1M tokens。

### IV-E 性能比较和表格条目

对于每个评估的配置（模型、精度、硬件、上下文长度、扫描类型），我们计算扫描中每个点的重叠 prefill 延迟。重叠 prefill 延迟考虑了基于 XLA 的成本遍历的计算-通信重叠。在任何给定配置（例如表 IV 中）报告的数字是电气基线的重叠延迟与光子互联比较的重叠延迟的比率。大于 $1$ 的值表示模拟光子互联时 prefill 延迟的改进。

对于设备扫描条目，我们对每个模型和 GPU 变化设备数量，并取扫描中所有设备数量的最大乘数。对于批量扫描条目，我们在固定设备数量下变化批量大小，并取所有批量大小的最大比率。

## V 结果

我们评估了光子互联对 LLM 推理的影响，涵盖由上下文长度定义的三个工作负载区间：(i) 短上下文工作负载（1K–8K tokens），(ii) 中等上下文工作负载（128K tokens），以及 (iii) 长上下文工作负载（1M tokens）。这些区间对不同的系统瓶颈施加压力——大批量带来的通信饱和 vs. 计算饱和导致从多机架 scale-out 中获益——因此暴露出更高带宽、大基数光子互联带来的不同收益。

本节中的所有结果使用 DeepSeek R1 变体（42B 激活参数，FP4）在 NVIDIA B300 平台上，除非另有说明。第 V-D 节总结了所有三个模型、四个硬件平台和两种扫描类型在 FP4 精度下的结果；附录 D（表 VI）将其扩展到 FP8。第 V-A–V-D 节使用批量 prefill 扫描（固定聚合 tokens，扫描设备数量/批量大小，最多批量 16,384）来隔离互联敏感性；第 V-E 节然后在延迟敏感的交互式服务的有界单工作器批量下交叉检验这些趋势。

![参考说明](imgs/img-001-comm_compute_three_panel_electrical_baseline.png)

图 1：代表性 DeepSeek R1 变体、FP4、NVIDIA B300 电气基线 prefill 工作负载的通信和计算组件延迟——(a) 72 个设备上跨批量大小的低上下文 8K tokens，(b) 批量 64 跨设备数量的 128K tokens，以及 (c) 批量 8 跨设备数量的 1M tokens。这些面板隔离了图 4、5 和 6 中重叠 prefill 延迟曲线背后的原始组件时间。

![参考说明](imgs/img-002-comm_compute_three_panel_baseline_plus_optical_4.png)

图 2：具有 4 × 4\\times 每 GPU scale-up 带宽的相应光子 scale-up 配置的通信和计算组件延迟。相对于匹配的电气基线，计算时间不变；减少的通信组件显示了高带宽光子 scale-up 在哪里将通信受限的情况转换回计算受限的操作。

### V-A 低上下文工作负载（1K 和 8K 输入 Tokens）

![参考说明](imgs/img-003-r1_fp4_b300_1K_combined.png)

图 3：DeepSeek R1 变体，FP4，NVIDIA B300，1K tokens——(a) prefill 延迟 vs. 设备数量，(b) 每 GPU 输入 token 吞吐量（左轴，实线）和 prefill 延迟（右轴，虚线）vs. 批量大小。光子互联配置（表 III 配对）在最佳设备扫描点相对于电气基线实现了约 2.58 × 2.58\\times 更低的延迟，并在任何延迟 SLA 下维持更大的批量。

![参考说明](imgs/img-004-r1_fp4_b300_8K_combined.png)

图 4：DeepSeek R1 变体，FP4，NVIDIA B300，8K tokens——(a) prefill 延迟 vs. 设备数量，(b) 每 GPU 输入 token 吞吐量（左轴，实线）和 prefill 延迟（右轴，虚线）vs. 批量大小。在可比设备数量下，设备扫描中的光子互联优势约为 2.21 × 2.21\\times。

我们在图 3 和 4 中检验短上下文工作负载。在短上下文长度下，数据揭示了一个反直觉但关键的模式：随着批量增大，通信可以主导计算。如图 3 和 4 的面板 (b) 所示，以非常大的批量服务请求最大化每个 GPU 的计算利用率。然而，更大的批量也会创建必须在设备间持续交换的更大激活张量。图 1(a) 隔离了 72 个设备上 8K-token 工作负载的这种效应：到批量 2048 时，电气基线在通信上花费约 40.6 秒，而在计算上花费 16.8 秒。

对于电气互联，这种通信开销成为吞吐量的重大瓶颈。随着批量增大，分布式集合通信中交换的数据量增长得足够快，以至于电气基线的吞吐量趋于平坦。提供 $4\times$ 更高带宽的光子互联直接减少了这个通信阶段：在图 2(a) 中，相同的 8K-token、批量 2048 点在通信上花费约 10.2 秒，而计算时间保持 16.8 秒。因此，光子互联配置在大批量下维持成比例更高的每 GPU 输入 token 吞吐量，如图 3 和 4 的面板 (b) 中的实线所示。面板 (b) 中的虚线突出了相应的操作收益：光子互联配置允许系统在比电气基础设施更大的批量下满足更低的延迟 SLA。

### V-B 中等上下文工作负载（128K 输入 Tokens）

图 5 显示了 128K 序列长度（288 设备批量扫描）的结果。

![参考说明](imgs/img-005-r1_fp4_b300_131K_combined.png)

图 5：DeepSeek R1 变体，FP4，NVIDIA B300，128K tokens——(a) prefill 延迟 vs. 设备数量，(b) 每 GPU 输入 token 吞吐量（左轴，实线）和 prefill 延迟（右轴，虚线）vs. 批量大小。通信在此上下文长度下占主导地位；在 B300 上，最佳设备扫描因子约为 2.93 × 2.93\\times，低于相同聚合电气 scale-up 带宽的 B200/Rubin，因为更快的计算部分抵消了集合通信瓶颈。

首先，在单个机架（72 个 GPU）上，批量 64 的 128K token 序列的持续推理受限于计算时间。图 1(b) 显示，在 72 个设备时，计算需要约 56.1 秒，而通信需要 20.3 秒。为了实现更低的 TTFT SLA，运营商将被迫将工作负载 scale out 到更多设备——例如 288 个 GPU。

然而，通过扩展到 288 个 GPU 来解决计算瓶颈会为电气系统引入严重的互联惩罚。当设备数量超过单个 72 设备机架的容量时，跨机架通信链路成为瓶颈。在图 1(b) 中，288 个设备的电气基线将计算降至约 14.3 秒，但通信增加至 35.5 秒。

光子 scale-up 改变了进行通信与进行计算所花费的时间。通过引入高达 1152 个设备的同构超高带宽 scale-up 集群，光子互联使计算能够扩展到 288 个 GPU，同时将通信时间降至 2.3 秒，如图 2(b) 所示。这表现为 B300 在 288 个设备时约 $\sim$ 2.8–3.0 $\times$ 的改进（表 IV）。机架受限的平台如 B200 和 Rubin 由于更明显的跨机架惩罚而观察到更大的比率（$\sim$ 4.3–5.8 $\times$）。R4 构建有 576 个 GPU 的大型原生电-光 scale-up 集群，在此上下文长度下看到较小但仍然显著的收益（$\sim$ 2.0–2.1 $\times$）。图 5 的面板 (b) 显示了操作后果：高 scale-up 和高带宽对于在合理延迟下维持批量是必要的，实线显示吞吐量收益，虚线显示相应的延迟降低。
### V-C 大上下文工作负载（100 万 Tokens）

图 6 展示了在最多 1152 个设备上处理 100 万序列长度的结果。在这种规模下，将 1152 个设备保持在高带宽 scale-up 集群中对于实现低 prefill 延迟至关重要。

![Refer to caption](imgs/img-006-r1_fp4_b300_1M_combined.png)

图 6：DeepSeek R1 变体，FP4，NVIDIA B300，100 万 tokens —— (a) prefill 延迟与设备数量的关系，(b) 每 GPU 输入 token 吞吐量（左轴，实线）和 prefill 延迟（右轴，虚线）与批次大小的关系。设备扫描中相对于电气基线的最佳改进在 B300 的 1152 个设备上约为 2.27×；B200/Rubin 达到约 3.4–4.5× 而 R4 在表 IV 中达到 8× 以上，因为延迟下限更多地由 scale-up 限制设定，而不仅仅由每 GPU FLOPS 决定。

在图 6 的面板 (a) 中，单机架（最多 72 个 GPU）或轻度分布式 scale-up 集群受计算时间瓶颈限制。要将 100 万 tokens 的处理时间降低到更低水平，工作负载受益于扩展到更大的设备规模；本分析在批次大小为 8 时扫描至 1152 个设备。在 1152 个设备时，计算时间降至每轮 26.2 秒，如图 1(c) 所示。

随着 GPU 数量扩展，通信负担增加，当工作负载扩展到多个机架时会出现拐点。在基线系统中，scale-up 集群最多包含 72 个 GPU，通信开销部分抵消了将工作负载扩展到 72 个设备以上的性能收益。从 288 扩展到 576 个设备，以及从 576 扩展到 1152 个设备时，收益递减特别明显。1152 个设备的规模会导致每次前向传递产生 39.2 秒的通信延迟。光子互联配置中启用的更大 scale-up 集群和带宽（所有 1152 个设备都在 scale-up 集群中）允许工作负载在添加更多设备时继续近乎线性地扩展，将 1152 个设备的通信延迟降至仅 1.6 秒，如图 2(c) 所示。这使得重叠延迟达到 27.5 秒，主要由计算时间主导，与 B300 上电气连接的基线相比实现了 2.3× 的总加速（表 IV）。如图 6 的面板 (b) 所示，随着批次大小增加，光子互联允许更高的每 GPU 吞吐量（实线）和更低的 prefill 延迟（虚线）。这种大上下文、高批次范式对于生成每个请求大量中间 tokens 的智能体和推理工作负载特别相关。

### V-D 跨模型、精度和硬件的总结

表 IV 整合了所有三种模型规模、四个硬件平台、FP4 精度以及 36 个代表性场景的倍数扫描结果（附录 D 中的表 VI 提供了相应的 FP8 数据）。每个单元格是该配置下光子互联相对电气基线的最佳 prefill 延迟比率。表头行列出了每个场景的序列长度、总 token 层级、设备数量和批次大小。总 token 层级很重要，因为它固定了每个序列长度下派生的批次大小；因此，两列具有相同上下文长度时，如果它们代表不同的聚合输入 token 量，可能会暴露不同的通信压力。

表 IV：扫描最佳倍数热图（FP4 量化）。设备列使用 dev ∈ {16, 72, 288, 576, 1152}（受 seq_len 限制）；基础扫描在 summary.csv 中包含更多设备数量。每列三个总 token 层级（$1024^{2}$ 的倍数；batch = tokens / seq_len，有上限）。层级取决于 dev：[8,72] → 2M/8M/16M；(72,288] → 2M/8M/32M；(288,1152] → 8M/32M/128M。表头 seq_len 使用二进制风格 1K = 1024，8K = 8×1024，128K = 128×1024，1M = $1024^{2}$。单元格颜色仅在这些热图单元格中从最小值到最大值缩放。FP8 结果见附录 D 中的表 VI。

<table><tbody><tr><th>Model</th><th>Hardware</th><th>Quant</th><th></th><td colspan="36">最佳倍数（光学 vs. 非光学）</td></tr><tr><th></th><th></th><th></th><th>seq_len</th><td>1K</td><td>1K</td><td>1K</td><td>1K</td><td>1K</td><td>1K</td><td>8K</td><td>8K</td><td>8K</td><td>8K</td><td>8K</td><td>8K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td></tr><tr><th></th><th></th><th></th><th>tokens</th><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>32M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>32M</td><td>8M</td><td>32M</td><td>128M</td><td>8M</td><td>32M</td><td>128M</td></tr><tr><th></th><th></th><th></th><th>dev</th><td>16</td><td>16</td><td>16</td><td>72</td><td>72</td><td>72</td><td>16</td><td>16</td><td>16</td><td>72</td><td>72</td><td>72</td><td>16</td><td>16</td><td>16</td><td>72</td><td>72</td><td>72</td><td>288</td><td>288</td><td>288</td><td>16</td><td>16</td><td>16</td><td>72</td><td>72</td><td>72</td><td>288</td><td>288</td><td>288</td><td>576</td><td>576</td><td>576</td><td>1152</td><td>1152</td><td>1152</td></tr><tr><th></th><th></th><th></th><th>batch</th><td>2048</td><td>8192</td><td>16384</td><td>2048</td><td>8192</td><td>16384</td><td>256</td><td>1024</td><td>2048</td><td>256</td><td>1024</td><td>2048</td><td>16</td><td>64</td><td>128</td><td>16</td><td>64</td><td>128</td><td>16</td><td>64</td><td>256</td><td>2</td><td>8</td><td>16</td><td>2</td><td>8</td><td>16</td><td>2</td><td>8</td><td>32</td><td>8</td><td>32</td><td>64</td><td>8</td><td>32</td><td>64</td></tr><tr><th>mini</th><th>B200</th><th>FP4</th><th></th><td>2.12</td><td>2.23</td><td>2.24</td><td>2.33</td><td>2.41</td><td>2.41</td><td>1.59</td><td>1.61</td><td>1.62</td><td>2.04</td><td>2.09</td><td>2.09</td><td>1.06</td><td>1.07</td><td>1.07</td><td>1.23</td><td>1.23</td><td>1.23</td><td>3.98</td><td>4.27</td><td>4.30</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.50</td><td>1.51</td><td>1.51</td><td>2.12</td><td>2.13</td><td>2.13</td><td>3.29</td><td>3.32</td><td>3.32</td></tr><tr><th></th><th>B300</th><th>FP4</th><th></th><td>2.34</td><td>2.41</td><td>2.41</td><td>2.59</td><td>2.64</td><td>2.64</td><td>1.65</td><td>1.67</td><td>1.67</td><td>2.21</td><td>2.24</td><td>2.24</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.25</td><td>1.25</td><td>1.25</td><td>2.75</td><td>2.84</td><td>2.85</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.04</td><td>1.04</td><td>1.04</td><td>1.28</td><td>1.28</td><td>1.28</td><td>1.60</td><td>1.60</td><td>1.60</td><td>2.20</td><td>2.21</td><td>2.21</td></tr><tr><th></th><th>Rubin</th><th>FP4</th><th></th><td>2.48</td><td>2.62</td><td>2.62</td><td>2.71</td><td>2.80</td><td>2.81</td><td>1.81</td><td>1.85</td><td>1.85</td><td>2.38</td><td>2.45</td><td>2.45</td><td>1.10</td><td>1.10</td><td>1.10</td><td>1.33</td><td>1.34</td><td>1.34</td><td>5.16</td><td>5.51</td><td>5.55</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.71</td><td>1.72</td><td>1.73</td><td>2.59</td><td>2.60</td><td>2.60</td><td>4.24</td><td>4.28</td><td>4.28</td></tr><tr><th></th><th>R4</th><th>FP4</th><th></th><td>3.00</td><td>3.10</td><td>3.11</td><td>3.11</td><td>3.18</td><td>3.19</td><td>2.36</td><td>2.41</td><td>2.42</td><td>2.92</td><td>2.98</td><td>2.99</td><td>1.21</td><td>1.21</td><td>1.22</td><td>1.66</td><td>1.67</td><td>1.67</td><td>1.91</td><td>1.98</td><td>1.99</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.11</td><td>1.11</td><td>1.11</td><td>1.19</td><td>1.19</td><td>1.19</td><td>1.28</td><td>1.28</td><td>1.28</td><td>8.04</td><td>8.14</td><td>8.15</td></tr><tr><th>r1</th><th>B200</th><th>FP4</th><th></th><td>2.11</td><td>2.21</td><td>2.22</td><td>2.28</td><td>2.35</td><td>2.36</td><td>1.59</td><td>1.62</td><td>1.62</td><td>2.01</td><td>2.06</td><td>2.06</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.23</td><td>1.23</td><td>1.23</td><td>4.12</td><td>4.42</td><td>4.46</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.53</td><td>1.53</td><td>1.54</td><td>2.18</td><td>2.19</td><td>2.19</td><td>3.41</td><td>3.45</td><td>3.45</td></tr><tr><th></th><th>B300</th><th>FP4</th><th></th><td>2.32</td><td>2.38</td><td>2.38</td><td>2.53</td><td>2.58</td><td>2.58</td><td>1.65</td><td>1.67</td><td>1.67</td><td>2.18</td><td>2.21</td><td>2.21</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.24</td><td>1.25</td><td>1.25</td><td>2.83</td><td>2.93</td><td>2.93</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.04</td><td>1.04</td><td>1.04</td><td>1.29</td><td>1.30</td><td>1.30</td><td>1.63</td><td>1.63</td><td>1.63</td><td>2.27</td><td>2.28</td><td>2.28</td></tr><tr><th></th><th>Rubin</th><th>FP4</th><th></th><td>2.45</td><td>2.58</td><td>2.58</td><td>2.64</td><td>2.72</td><td>2.73</td><td>1.81</td><td>1.85</td><td>1.85</td><td>2.34</td><td>2.40</td><td>2.40</td><td>1.10</td><td>1.10</td><td>1.10</td><td>1.33</td><td>1.33</td><td>1.33</td><td>5.34</td><td>5.71</td><td>5.75</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.75</td><td>1.76</td><td>1.76</td><td>2.68</td><td>2.69</td><td>2.69</td><td>4.41</td><td>4.45</td><td>4.45</td></tr><tr><th></th><th>R4</th><th>FP4</th><th></th><td>2.95</td><td>3.05</td><td>3.06</td><td>3.05</td><td>3.13</td><td>3.13</td><td>2.34</td><td>2.39</td><td>2.40</td><td>2.86</td><td>2.92</td><td>2.92</td><td>1.21</td><td>1.22</td><td>1.22</td><td>1.66</td><td>1.67</td><td>1.67</td><td>1.94</td><td>2.01</td><td>2.02</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.11</td><td>1.11</td><td>1.11</td><td>1.20</td><td>1.20</td><td>1.20</td><td>1.31</td><td>1.31</td><td>1.31</td><td>8.33</td><td>8.43</td><td>8.44</td></tr><tr><th>next</th><th>B200</th><th>FP4</th><th></th><td>2.18</td><td>2.23</td><td>2.23</td><td>2.33</td><td>2.36</td><td>2.36</td><td>1.62</td><td>1.63</td><td>1.63</td><td>2.05</td><td>2.07</td><td>2.08</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.24</td><td>1.24</td><td>1.24</td><td>4.38</td><td>4.52</td><td>4.53</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.55</td><td>1.55</td><td>1.55</td><td>2.22</td><td>2.23</td><td>2.23</td><td>3.50</td><td>3.51</td><td>3.51</td></tr><tr><th></th><th>B300</th><th>FP4</th><th></th><td>2.38</td><td>2.40</td><td>2.40</td><td>2.57</td><td>2.59</td><td>2.59</td><td>1.68</td><td>1.68</td><td>1.68</td><td>2.21</td><td>2.23</td><td>2.23</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.25</td><td>1.25</td><td>1.25</td><td>2.95</td><td>2.99</td><td>2.99</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.04</td><td>1.04</td><td>1.04</td><td>1.31</td><td>1.31</td><td>1.31</td><td>1.66</td><td>1.66</td><td>1.66</td><td>2.33</td><td>2.33</td><td>2.33</td></tr><tr><th></th><th>Rubin</th><th>FP4</th><th></th><td>2.53</td><td>2.58</td><td>2.59</td><td>2.69</td><td>2.73</td><td>2.73</td><td>1.85</td><td>1.86</td><td>1.86</td><td>2.38</td><td>2.41</td><td>2.41</td><td>1.10</td><td>1.10</td><td>1.10</td><td>1.34</td><td>1.34</td><td>1.34</td><td>5.67</td><td>5.82</td><td>5.84</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.79</td><td>1.79</td><td>1.79</td><td>2.74</td><td>2.74</td><td>2.74</td><td>4.51</td><td>4.53</td><td>4.53</td></tr><tr><th></th><th>R4</th><th>FP4</th><th></th><td>3.01</td><td>3.05</td><td>3.05</td><td>3.10</td><td>3.13</td><td>3.13</td><td>2.38</td><td>2.40</td><td>2.40</td><td>2.89</td><td>2.91</td><td>2.92</td><td>1.22</td><td>1.22</td><td>1.22</td><td>1.67</td><td>1.68</td><td>1.68</td><td>2.06</td><td>2.09</td><td>2.10</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.12</td><td>1.12</td><td>1.12</td><td>1.22</td><td>1.22</td><td>1.22</td><td>1.35</td><td>1.35</td><td>1.35</td><td>8.42</td><td>8.46</td><td>8.47</td></tr></tbody></table>

从此分析中涌现出几个一致的模式：

##### GPU 类型和电气 scale-up 集群形态塑造了实施光子互联的性能收益

在 1K–8K 上下文长度下，光子互联的性能收益通常从 B200 到 B300 再到 Rubin 再到 R4 依次增加（表 IV）：更快的 GPU 缩短了 prefill 的计算部分，因此相同的集合通信流量占延迟的比例更大。FP4 显示出比 FP8 更大的倍数，原因相同——更快的算术运算更多地暴露了通信——这一模式在表 VI 中所有平台上都可见；这反映了计算/通信平衡，而不是通信量的变化。

##### 上下文长度、总 tokens 以及计算–通信平衡

在相同总 token 层级下从 1K 移动到 8K 会将派生的批次大小减少八倍并增加每序列计算，因此即使上下文更长，倍数也可能下降，因为通信不再占主导地位——这就是为什么 8K 的增益通常低于 1K 增益的原因。相反，在 16–72 个设备下约 128K 和在 16–288 个设备下 1M 的低增益单元格尚未跨越最昂贵的 scale-up 边界或仍然受计算主导：当基线不受通信限制时，光子互联不会提供统一的加速。

##### 设备数量和 scale-up 集群转换

当降低计算时间所需的设备数量超过原生电气 scale-up 集群时，会发生最大的变化。在 128K 时，对于受机架限制的平台，288 设备列显著大于 16 和 72 设备列，因为工作负载已从机架内 scale-up 跨越到较慢的 scale-out 通信；同样的机制在 1M 时以更大规模出现，当设备规模超出高带宽集群时，电气基线会付出巨大代价。由于光子互联配置改善了带宽和基数，观察到的加速可能超过仅凭简单的 4× 带宽论证所能预测的结果。

##### 硬件世代和 scale-out 带宽

B200 到 B300 在 128K 和 288 个设备时的比较反映了两种相反的效应：B300 更快的计算往往会提高通信带宽的价值，但其更高的建模 scale-out 带宽适度降低了 288 设备边界处的电气代价，因此 B300 显示出比仅计算扩展所能预测的略小的光学倍数。因此，相关变量不仅仅是每 GPU FLOPS，而是计算速率、scale-up 带宽、scale-out 带宽和所需设备数量之间的比率。

##### Rubin 和 R4

Rubin 说明了将非常高的每 GPU 计算能力与 72 GPU 电气 scale-up 集群配对的成本：在 128K 和 288 个设备时，其受机架限制的基线会产生巨大的 scale-out 通信成本，产生最大的中等上下文倍数（约 5.5–5.8×）。R4 的 576 GPU 混合集群已经覆盖了这一范围，因此其在那里的光学增益较小（约 2.0–2.1×）；但这个较大的原生集群在 1M、1152 个设备时还不够，此时全光子互联配置再次避免了 scale-out 代价并产生了表中最大的倍数（约 8.0–8.5×）。这表明大型 scale-up 集群对于迫使设备规模超出单个机架的长上下文工作负载最为重要。

##### 模型规模

在 Mini、R1 和 Next 中，表的定性结构是稳定的：在计算受限的单元格中增益适度，在低上下文下随着更快的算术运算而增加，并在长上下文工作负载超过原生 scale-up 集群时达到峰值。确切的倍数随模型大小而变化，但主要预测因素仍然是集合通信是否位于重叠延迟的关键路径上。

### V-E 服务级 DES 验证

![Refer to caption](https://arxiv.org/html/2609.01821v1/des_results/inferencex_runs/b300_fp4_synth/comparison_p99.png)

图 7：DeepSeek R1 变体，B300 FP4，分离式服务 DES —— 72 GPU 布局（六个 8 GPU prefill worker，一个 24 GPU decode worker）的 p99 工作点，泊松到达率 λ = 250 req/s，输入序列长度（ISL）8192，输出序列长度（OSL）1024。每列是一个 SLO 轴（TTFT、TPOT、端到端延迟）；每个数据点标注其并发量（2048、4096、6144）。蓝色：电气基线。珊瑚色：光子 scale-up（每 GPU 带宽 4×）。

分析扫描检查了总 token 量高达 128M 的批量 prefill 场景，其中批次大小可在短上下文下达到 16,384——这对于离线、面向吞吐量的工作负载（例如 prompt 缓存预热、文档索引）是现实的，但对于交互式聊天或智能体服务则不然。在后者中，没有系统会等待积累如此大的批次才进行调度：每个 prefill worker 必须及时处理请求以满足 TTFT SLO。为了量化光子 scale-up 在这种互补的小批次场景中的行为，我们在相同的 B300 FP4 平台上运行离散事件仿真（DES）。六个 8 GPU prefill worker 在 max_prefill_batch_size = 64 时运行（在输入序列长度 8192 时每次调度约 524K tokens，大致是批量扫描范围的低端）。我们故意配置单个 24 GPU decode worker 以隔离 prefill 侧带宽改进如何传播到 decode 阶段并与之交互。请求以泊松分布（λ = 250 req/s）到达，跨越三个并发量（2048、4096、6144）。图 7 绘制了 p99 工作点；附录 E 提供了完整的均值/中位数/p99 分解。

即使在这些适度的每 worker 批次大小下，光子 scale-up 也会产生复合的 TTFT 收益。更短的每步 prefill 时间减少了每次调度的执行延迟；由于六个 worker 在高并发下几乎完全利用（平均批次约为 64 中的 50），prefill 队列也会更快排空，同时压缩队列等待时间。这两种效应共同将所有并发量的 p99 TTFT 降低了 12–20%（并发量 2048 时从 29.4 秒降至 25.8 秒；并发量 6144 时从 81.8 秒降至 65.5 秒）。输入 token 吞吐量在相同范围内提高了 1–4%（并发量 6144 时从 13,959 提高到 14,141 tokens/s/GPU），确认 prefill worker 在两种配置下都已接近其速率上限。

故意采用的单个 decode worker 暴露了下游后果。24 GPU worker 在测试的每个并发量下都完全利用（队列非空时零调度器引起的空闲时间）。更快的 prefill 更早地将完成的请求传递到 decode 队列并以更紧密的集群传递，将稳态 decode 批次推向其上限（并发量 6144 时约从 694 提高到 734）。更大的 decode 批次每次迭代产生更多 tokens，但每个 token 所需时间成比例增加——这是在更高负载下运行的内存带宽受限 worker 的典型 TPOT 膨胀。因此，p99 TPOT 增加了 77–110%（并发量 6144 时从 31.6 ms 增加到 66.3 ms）。由于 TPOT 膨胀和 TTFT 改进作用于端到端延迟的不同阶段，它们在尾部的交互取决于输出长度：对于输出序列长度 1024，这两种效应在很大程度上相互抵消，使 p99 端到端延迟大致保持中性（-1 到 -5%；并发量 6144 时从 103.4 秒降至 102.0 秒）。每 GPU 输出吞吐量仅增加 1–4%（并发量 6144 时从 3490 增加到 3535 tokens/s/GPU），确认扩展 decode 阶段——而非 prefill 侧——是增加总输出容量所需的杠杆。

与表 IV 一起阅读，这些结果阐明了 prefill 倍数的范围：光子 scale-up 是一个 TTFT 和输入吞吐量杠杆，其端到端影响由 decode 侧配置塑造。运营商在调整分离式系统规模时，应将 prefill 倍数视为可用的改进空间以减少 TTFT，并且必须协同设计 decode 容量以确定这些改进空间中有多少转化为端到端延迟或吞吐量改进。

## VI 相关工作

当今的 AI 基础设施结合了紧密耦合的电气 scale-up 架构（如 NVLink/NVSwitch 和 Infinity Fabric）与 scale-out 网络（如 InfiniBand），但随着数据速率上升，这些链路面临日益严重的功耗、传输距离和信号完整性限制。Compute Express Link（CXL）和 Universal Chiplet Interconnect Express（UCIe）解决了相邻的内存池化和芯片互联问题，但缺乏本文研究的 prefill 集合通信所需的跨机架、GPU 到 GPU 带宽特性。硅光子学和协同封装光学器件（CPO）降低了高带宽数据中心链路的成本，并已在分布式 MoE 训练中显示出优势；本文将该分析扩展到推理，其中量化、连续批处理、分离式 prefill/decode 以及 MLA 风格的 KV 压缩在计算、内存和集合通信之间转移了瓶颈。

## VII 局限性

结果是分析性的：我们使用尚未在已部署的光子硬件上验证的投影光学层扩展了 XLA 的成本模型，并且光学情况假设理想的 4× scale-up 带宽，而没有建模额外的链路延迟、热限制、信号完整性效应、部署成本或完整的总拥有成本（TCO）。本文也有意以 prefill 为中心：第 V-E 节中的 DES 验证表明，即使光子 scale-up 降低了 TTFT，decode 饱和也可能主导端到端服务行为。因此，报告的倍数应被解读为 prefill 密集型场景的互联敏感性结果：它们量化了光子 scale-up 带来的真实 TTFT 和输入吞吐量收益，但在 decode 容量与之协同设计之前，尚不是完整的服务系统调整规则。

## VIII 未来工作

未来的工作应将这项 prefill 研究扩展到完整的服务系统协同设计。更大的光子 scale-up 集群可以支持前缀缓存共享、分布式 KV 缓存放置、更快的 prefill 到 decode KV 传输以及围绕故障 GPU 的拓扑重新配置；关键的开放问题是如何联合调整光学 prefill 容量和内存受限的 decode 容量，以便 TTFT 降低也转化为 TPOT 和端到端延迟改进。在光学硬件原型上运行这些工作负载，而不是仅依赖投影规格，将有助于奠定这些预测的基础。

## IX 结论

本文提供了建模证据，表明基于硅光子学的光子互联可以在通信受限的场景中对 AI 推理产生有意义的益处。在三种 MoE 模型规模和四种硬件设置中，结果表明光子互联改善了 prefill 延迟和输入 token 吞吐量，尤其是在大规模下。

在 1K–8K tokens 时，建模结果表明在高批次配置中 prefill 改进了 2.1–2.9×，其中 FP4 算术将关键路径转向通信。在 128K tokens 时，受机架限制的平台（B200、B300、Rubin）通过将 288+ GPU 保持在高带宽 scale-up 集群内而非跨越 scale-out 边界，实现了约 4.3–5.8× 的增益。在 1M tokens 时，建模改进在生产平台上达到 2.2–4.5×，在推测性 R4 配置上高达 8.5×。当光子 scale-up 防止工作负载跨入较低带宽的 scale-out 架构，或者当更快的每 GPU 算术使通信成为限制组件时，它最为重要。

## AI 辅助声明

AI 工具协助了编辑和格式化任务。作者审查并对本提交中的所有技术主张、数据、引用和结论负责。

## References
## 附录 A DeepSeek R1 模型配置

我们使用了略微修改版本的 DeepSeek-R1 架构，以确保满足所有硬件网格维度的整除性约束 [^14]。嵌入维度设置为 8064，注意力头数量设置为 144，路由专家数量设置为 288，词汇表大小设置为 145,440。这些值确保可被 8、16、24、48 和 72（扫描中使用的设备数量）整除。这些修改导致模型在参数量上比生产版 DeepSeek-R1 大约 14%，但通信模式和扩展行为仍然具有代表性。

Listing 1: DeepSeek R1 模型配置

[⬇](data:text/plain;base64,Y2xhc3MgQ29uZmlnOgogIGVtYmVkOiBpbnQgPSA4MDY0CiAgcV9sb3JhX3Jhbms6IGludCA9IDE1MzYKICBrdl9sb3JhX3Jhbms6IGludCA9IDUxMgogIG51bV9oZWFkczogaW50ID0gMTQ0CiAgcWtfbm9wZV9oZWFkX2RpbTogaW50ID0gMTI4CiAgcWtfcm9wZV9oZWFkX2RpbTogaW50ID0gNjQKICB2X2hlYWRfZGltOiBpbnQgPSAxMjgKICB2b2NhYl9zaXplOiBpbnQgPSAxNDU0NDAKICBudW1fbGF5ZXJzOiBpbnQgPSA2MQogIG5fcm91dGVkX2V4cGVydHM6IGludCA9IDI4OCAgIyBkaXZpc2libGUgYnkgNzIKICBudW1fZXhwZXJ0c19wZXJfdG9rOiBpbnQgPSA4CiAgbl9ncm91cDogaW50ID0gOAogIHRvcGtfZ3JvdXA6IGludCA9IDQKICBtb2VfZmZ3X3NpemU6IGludCA9IDIwNDgKICBmZndfc2l6ZTogaW50ID0gMTg0MzIKICBmaXJzdF9rX2RlbnNlOiBpbnQgPSAzCiAgbl9zaGFyZWRfZXhwZXJ0czogaW50ID0gMQ==)

class Config:

embed: int = 8064

q\_lora\_rank: int = 1536

kv\_lora\_rank: int = 512

num\_heads: int = 144

qk\_nope\_head\_dim: int = 128

qk\_rope\_head\_dim: int = 64

v\_head\_dim: int = 128

vocab\_size: int = 145440

num\_layers: int = 61

n\_routed\_experts: int = 288 # divisible by 72

num\_experts\_per\_tok: int = 8

n\_group: int = 8

topk\_group: int = 4

moe\_ffw\_size: int = 2048

ffw\_size: int = 18432

first\_k\_dense: int = 3

n\_shared\_experts: int = 1

## 附录 B 并行策略

我们的建模支持 3D 并行：张量并行（T, Tensor）、专家并行（E, Expert）和序列并行（S, Sequence）。物理设备网格使用三个轴：

- 轴 x：跨机架切分序列维度（上下文并行，Context Parallelism）。
- 轴 y：在 scale-up pod 内切分专家和注意力头（专家并行 + 张量并行）。这是带宽最密集的轴。
- 轴 z：切分稠密层和专家层的前馈隐藏维度（张量并行）。

对于使用 288 个设备的 DeepSeek-R1，首选网格为 $2\times 144\times 1$（x $\times$ y $\times$ z）：轴 y 获得最大分配，因为专家路由（all-to-all 通信）和注意力头分区（all-gather/reduce-scatter 通信）都从最大化 y 维度中获益最多。

表 V 列出了 prefill 扫描中每个设备数量所选择的网格形状。每个配置都是在评估数百个候选形状后找到的性能最佳网格；选择标准是在相应上下文长度下最小化重叠后的 prefill 延迟。解码网格作为参考包含在内。

表 V：选定的 prefill 网格形状。每个条目都是从数百个候选网格中评估出的最佳网格，用于最小化重叠后的 prefill 延迟。网格维度表示为 $x{\times}y{\times}z$，匹配 JAX LLM 示例实现 [^14] 中的 jax.make\_mesh 轴顺序（"x"、"y"、"z"）：$x$ = 序列/上下文并行，$y$ = 专家+张量并行（带宽最密集），$z$ = 前馈张量并行。

| 阶段 | 设备数 | 网格 ($x{\times}y{\times}z$) |
| --- | --- | --- |
| Prefill | 8 | $1\times 8\times 1$ |
|  | 16 | $1\times 16\times 1$ |
|  | 24 | $1\times 24\times 1$ |
|  | 48 | $1\times 48\times 1$ |
|  | 72 | $1\times 72\times 1$ |
|  | 144 | $2\times 72\times 1$ |
|  | 288 | $4\times 72\times 1$ |
|  | 576 | $8\times 72\times 1$ |
|  | 1152 | $16\times 72\times 1$ |

## 附录 C GB200 规格

我们从 OpenXLA 项目 [^23] 中获取硬件规格。内存容量（每 GPU 192 GB HBM3e）和内存带宽（8 TB/s）未经修改使用。对于计算性能，我们使用 2-SM 协作模式下的 tcgen05.mma 张量核心指令，该指令支持 BFloat16（BF16）精度的 $256\times 256\times 16$ 形状 [^19] [^20]。我们应用与精度相关的乘数：FP8 产生 BF16 速率的 $2\times$；FP4 产生 BF16 速率的 $4\times$。

## 附录 D 完整精度扫描热图（FP4 和 FP8）

表 VI 复制了第 V-D 节中的扫描最佳乘数热图，涵盖 FP4 和 FP8 量化精度。在每个模型-硬件块中，首先列出 FP8，然后是 FP4。列定义与表 IV 相同。

表 VI：完整精度扫描最佳乘数热图（FP8 和 FP4）。列布局与表 IV 相同。在每个模型-硬件块中，FP8 列在前，FP4 列在后。单元格颜色仅在这些热图单元格中从最小值缩放到最大值。

<table><tbody><tr><th>模型</th><th>硬件</th><th>量化</th><th></th><td colspan="36">最佳乘数（光子互联 vs. 无光子互联）</td></tr><tr><th></th><th></th><th></th><th>seq_len</th><td>1K</td><td>1K</td><td>1K</td><td>1K</td><td>1K</td><td>1K</td><td>8K</td><td>8K</td><td>8K</td><td>8K</td><td>8K</td><td>8K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>128K</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td><td>1M</td></tr><tr><th></th><th></th><th></th><th>tokens</th><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>32M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>16M</td><td>2M</td><td>8M</td><td>32M</td><td>8M</td><td>32M</td><td>128M</td><td>8M</td><td>32M</td><td>128M</td></tr><tr><th></th><th></th><th></th><th>dev</th><td>16</td><td>16</td><td>16</td><td>72</td><td>72</td><td>72</td><td>16</td><td>16</td><td>16</td><td>72</td><td>72</td><td>72</td><td>16</td><td>16</td><td>16</td><td>72</td><td>72</td><td>72</td><td>288</td><td>288</td><td>288</td><td>16</td><td>16</td><td>16</td><td>72</td><td>72</td><td>72</td><td>288</td><td>288</td><td>288</td><td>576</td><td>576</td><td>576</td><td>1152</td><td>1152</td><td>1152</td></tr><tr><th></th><th></th><th></th><th>batch</th><td>2048</td><td>8192</td><td>16384</td><td>2048</td><td>8192</td><td>16384</td><td>256</td><td>1024</td><td>2048</td><td>256</td><td>1024</td><td>2048</td><td>16</td><td>64</td><td>128</td><td>16</td><td>64</td><td>128</td><td>16</td><td>64</td><td>256</td><td>2</td><td>8</td><td>16</td><td>2</td><td>8</td><td>16</td><td>2</td><td>8</td><td>32</td><td>8</td><td>32</td><td>64</td><td>8</td><td>32</td><td>64</td></tr><tr><th>mini</th><th>B200</th><th>FP8</th><th></th><td>1.62</td><td>1.84</td><td>1.86</td><td>1.80</td><td>1.99</td><td>2.01</td><td>1.40</td><td>1.49</td><td>1.50</td><td>1.67</td><td>1.82</td><td>1.83</td><td>1.06</td><td>1.06</td><td>1.06</td><td>1.20</td><td>1.22</td><td>1.22</td><td>3.46</td><td>3.98</td><td>4.09</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.47</td><td>1.50</td><td>1.50</td><td>2.08</td><td>2.11</td><td>2.11</td><td>3.20</td><td>3.28</td><td>3.29</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.12</td><td>2.23</td><td>2.24</td><td>2.33</td><td>2.41</td><td>2.41</td><td>1.59</td><td>1.61</td><td>1.62</td><td>2.04</td><td>2.09</td><td>2.09</td><td>1.06</td><td>1.07</td><td>1.07</td><td>1.23</td><td>1.23</td><td>1.23</td><td>3.98</td><td>4.27</td><td>4.30</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.50</td><td>1.51</td><td>1.51</td><td>2.12</td><td>2.13</td><td>2.13</td><td>3.29</td><td>3.32</td><td>3.32</td></tr><tr><th></th><th>B300</th><th>FP8</th><th></th><td>1.98</td><td>2.12</td><td>2.13</td><td>2.16</td><td>2.27</td><td>2.28</td><td>1.55</td><td>1.59</td><td>1.60</td><td>1.93</td><td>2.01</td><td>2.02</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.23</td><td>1.24</td><td>1.24</td><td>2.52</td><td>2.74</td><td>2.77</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.04</td><td>1.04</td><td>1.04</td><td>1.27</td><td>1.28</td><td>1.28</td><td>1.58</td><td>1.59</td><td>1.59</td><td>2.17</td><td>2.20</td><td>2.20</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.34</td><td>2.41</td><td>2.41</td><td>2.59</td><td>2.64</td><td>2.64</td><td>1.65</td><td>1.67</td><td>1.67</td><td>2.21</td><td>2.24</td><td>2.24</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.25</td><td>1.25</td><td>1.25</td><td>2.75</td><td>2.84</td><td>2.85</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.04</td><td>1.04</td><td>1.04</td><td>1.28</td><td>1.28</td><td>1.28</td><td>1.60</td><td>1.60</td><td>1.60</td><td>2.20</td><td>2.21</td><td>2.21</td></tr><tr><th></th><th>Rubin</th><th>FP8</th><th></th><td>2.24</td><td>2.41</td><td>2.43</td><td>2.43</td><td>2.56</td><td>2.57</td><td>1.73</td><td>1.78</td><td>1.79</td><td>2.19</td><td>2.28</td><td>2.29</td><td>1.09</td><td>1.09</td><td>1.09</td><td>1.32</td><td>1.32</td><td>1.33</td><td>4.82</td><td>5.35</td><td>5.42</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.70</td><td>1.72</td><td>1.72</td><td>2.57</td><td>2.59</td><td>2.59</td><td>4.18</td><td>4.25</td><td>4.26</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.48</td><td>2.62</td><td>2.62</td><td>2.71</td><td>2.80</td><td>2.81</td><td>1.81</td><td>1.85</td><td>1.85</td><td>2.38</td><td>2.45</td><td>2.45</td><td>1.10</td><td>1.10</td><td>1.10</td><td>1.33</td><td>1.34</td><td>1.34</td><td>5.16</td><td>5.51</td><td>5.55</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.71</td><td>1.72</td><td>1.73</td><td>2.59</td><td>2.60</td><td>2.60</td><td>4.24</td><td>4.28</td><td>4.28</td></tr><tr><th></th><th>R4</th><th>FP8</th><th></th><td>2.79</td><td>2.94</td><td>2.95</td><td>2.90</td><td>3.00</td><td>3.01</td><td>2.25</td><td>2.33</td><td>2.34</td><td>2.74</td><td>2.83</td><td>2.84</td><td>1.21</td><td>1.21</td><td>1.21</td><td>1.64</td><td>1.65</td><td>1.65</td><td>1.86</td><td>1.95</td><td>1.96</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.11</td><td>1.11</td><td>1.11</td><td>1.19</td><td>1.19</td><td>1.19</td><td>1.28</td><td>1.28</td><td>1.28</td><td>7.95</td><td>8.08</td><td>8.10</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>3.00</td><td>3.10</td><td>3.11</td><td>3.11</td><td>3.18</td><td>3.19</td><td>2.36</td><td>2.41</td><td>2.42</td><td>2.92</td><td>2.98</td><td>2.99</td><td>1.21</td><td>1.21</td><td>1.22</td><td>1.66</td><td>1.67</td><td>1.67</td><td>1.91</td><td>1.98</td><td>1.99</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.11</td><td>1.11</td><td>1.11</td><td>1.19</td><td>1.19</td><td>1.19</td><td>1.28</td><td>1.28</td><td>1.28</td><td>8.04</td><td>8.14</td><td>8.15</td></tr><tr><th>r1</th><th>B200</th><th>FP8</th><th></th><td>1.63</td><td>1.84</td><td>1.85</td><td>1.78</td><td>1.94</td><td>1.97</td><td>1.41</td><td>1.48</td><td>1.50</td><td>1.67</td><td>1.77</td><td>1.81</td><td>1.06</td><td>1.06</td><td>1.06</td><td>1.20</td><td>1.22</td><td>1.22</td><td>3.57</td><td>4.11</td><td>4.22</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.50</td><td>1.52</td><td>1.53</td><td>2.14</td><td>2.17</td><td>2.17</td><td>3.32</td><td>3.40</td><td>3.41</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.11</td><td>2.21</td><td>2.22</td><td>2.28</td><td>2.35</td><td>2.36</td><td>1.59</td><td>1.62</td><td>1.62</td><td>2.01</td><td>2.06</td><td>2.06</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.23</td><td>1.23</td><td>1.23</td><td>4.12</td><td>4.42</td><td>4.46</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.53</td><td>1.53</td><td>1.54</td><td>2.18</td><td>2.19</td><td>2.19</td><td>3.41</td><td>3.45</td><td>3.45</td></tr><tr><th></th><th>B300</th><th>FP8</th><th></th><td>1.98</td><td>2.10</td><td>2.12</td><td>2.12</td><td>2.21</td><td>2.22</td><td>1.56</td><td>1.58</td><td>1.60</td><td>1.91</td><td>1.95</td><td>1.99</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.23</td><td>1.23</td><td>1.23</td><td>2.59</td><td>2.82</td><td>2.85</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.04</td><td>1.04</td><td>1.28</td><td>1.29</td><td>1.29</td><td>1.62</td><td>1.63</td><td>1.63</td><td>2.24</td><td>2.27</td><td>2.27</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.32</td><td>2.38</td><td>2.38</td><td>2.53</td><td>2.58</td><td>2.58</td><td>1.65</td><td>1.67</td><td>1.67</td><td>2.18</td><td>2.21</td><td>2.21</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.24</td><td>1.25</td><td>1.25</td><td>2.83</td><td>2.93</td><td>2.93</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.04</td><td>1.04</td><td>1.04</td><td>1.29</td><td>1.30</td><td>1.30</td><td>1.63</td><td>1.63</td><td>1.63</td><td>2.27</td><td>2.28</td><td>2.28</td></tr><tr><th></th><th>Rubin</th><th>FP8</th><th></th><td>2.23</td><td>2.38</td><td>2.40</td><td>2.37</td><td>2.49</td><td>2.50</td><td>1.74</td><td>1.76</td><td>1.79</td><td>2.16</td><td>2.21</td><td>2.25</td><td>1.09</td><td>1.10</td><td>1.10</td><td>1.32</td><td>1.32</td><td>1.32</td><td>4.99</td><td>5.54</td><td>5.62</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.74</td><td>1.76</td><td>1.76</td><td>2.66</td><td>2.68</td><td>2.68</td><td>4.35</td><td>4.42</td><td>4.43</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.45</td><td>2.58</td><td>2.58</td><td>2.64</td><td>2.72</td><td>2.73</td><td>1.81</td><td>1.85</td><td>1.85</td><td>2.34</td><td>2.40</td><td>2.40</td><td>1.10</td><td>1.10</td><td>1.10</td><td>1.33</td><td>1.33</td><td>1.33</td><td>5.34</td><td>5.71</td><td>5.75</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.75</td><td>1.76</td><td>1.76</td><td>2.68</td><td>2.69</td><td>2.69</td><td>4.41</td><td>4.45</td><td>4.45</td></tr><tr><th></th><th>R4</th><th>FP8</th><th></th><td>2.74</td><td>2.88</td><td>2.90</td><td>2.83</td><td>2.94</td><td>2.95</td><td>2.24</td><td>2.28</td><td>2.32</td><td>2.68</td><td>2.73</td><td>2.77</td><td>1.21</td><td>1.21</td><td>1.21</td><td>1.63</td><td>1.64</td><td>1.65</td><td>1.88</td><td>1.98</td><td>2.00</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.11</td><td>1.11</td><td>1.11</td><td>1.20</td><td>1.20</td><td>1.20</td><td>1.30</td><td>1.30</td><td>1.31</td><td>8.22</td><td>8.37</td><td>8.38</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.95</td><td>3.05</td><td>3.06</td><td>3.05</td><td>3.13</td><td>3.13</td><td>2.34</td><td>2.39</td><td>2.40</td><td>2.86</td><td>2.92</td><td>2.92</td><td>1.21</td><td>1.22</td><td>1.22</td><td>1.66</td><td>1.67</td><td>1.67</td><td>1.94</td><td>2.01</td><td>2.02</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.11</td><td>1.11</td><td>1.11</td><td>1.20</td><td>1.20</td><td>1.20</td><td>1.31</td><td>1.31</td><td>1.31</td><td>8.33</td><td>8.43</td><td>8.44</td></tr><tr><th>next</th><th>B200</th><th>FP8</th><th></th><td>1.73</td><td>1.79</td><td>1.80</td><td>1.91</td><td>1.96</td><td>1.97</td><td>1.45</td><td>1.47</td><td>1.48</td><td>1.78</td><td>1.81</td><td>1.82</td><td>1.06</td><td>1.06</td><td>1.06</td><td>1.22</td><td>1.22</td><td>1.22</td><td>3.91</td><td>4.27</td><td>4.30</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.53</td><td>1.54</td><td>1.54</td><td>2.20</td><td>2.21</td><td>2.21</td><td>3.42</td><td>3.47</td><td>3.47</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.18</td><td>2.23</td><td>2.23</td><td>2.33</td><td>2.36</td><td>2.36</td><td>1.62</td><td>1.63</td><td>1.63</td><td>2.05</td><td>2.07</td><td>2.08</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.24</td><td>1.24</td><td>1.24</td><td>4.38</td><td>4.52</td><td>4.53</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.55</td><td>1.55</td><td>1.55</td><td>2.22</td><td>2.23</td><td>2.23</td><td>3.50</td><td>3.51</td><td>3.51</td></tr><tr><th></th><th>B300</th><th>FP8</th><th></th><td>2.08</td><td>2.12</td><td>2.13</td><td>2.19</td><td>2.22</td><td>2.23</td><td>1.59</td><td>1.61</td><td>1.61</td><td>1.97</td><td>1.99</td><td>2.00</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.24</td><td>1.24</td><td>1.24</td><td>2.77</td><td>2.89</td><td>2.90</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.04</td><td>1.04</td><td>1.04</td><td>1.30</td><td>1.30</td><td>1.30</td><td>1.65</td><td>1.65</td><td>1.65</td><td>2.30</td><td>2.32</td><td>2.32</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.38</td><td>2.40</td><td>2.40</td><td>2.57</td><td>2.59</td><td>2.59</td><td>1.68</td><td>1.68</td><td>1.68</td><td>2.21</td><td>2.23</td><td>2.23</td><td>1.07</td><td>1.07</td><td>1.07</td><td>1.25</td><td>1.25</td><td>1.25</td><td>2.95</td><td>2.99</td><td>2.99</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.04</td><td>1.04</td><td>1.04</td><td>1.31</td><td>1.31</td><td>1.31</td><td>1.66</td><td>1.66</td><td>1.66</td><td>2.33</td><td>2.33</td><td>2.33</td></tr><tr><th></th><th>Rubin</th><th>FP8</th><th></th><td>2.34</td><td>2.40</td><td>2.40</td><td>2.45</td><td>2.50</td><td>2.51</td><td>1.78</td><td>1.80</td><td>1.80</td><td>2.22</td><td>2.25</td><td>2.26</td><td>1.10</td><td>1.10</td><td>1.10</td><td>1.33</td><td>1.33</td><td>1.33</td><td>5.40</td><td>5.67</td><td>5.70</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.77</td><td>1.78</td><td>1.78</td><td>2.72</td><td>2.73</td><td>2.73</td><td>4.47</td><td>4.51</td><td>4.51</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>2.53</td><td>2.58</td><td>2.59</td><td>2.69</td><td>2.73</td><td>2.73</td><td>1.85</td><td>1.86</td><td>1.86</td><td>2.38</td><td>2.41</td><td>2.41</td><td>1.10</td><td>1.10</td><td>1.10</td><td>1.34</td><td>1.34</td><td>1.34</td><td>5.67</td><td>5.82</td><td>5.84</td><td>1.01</td><td>1.01</td><td>1.01</td><td>1.05</td><td>1.05</td><td>1.05</td><td>1.79</td><td>1.79</td><td>1.79</td><td>2.74</td><td>2.74</td><td>2.74</td><td>4.51</td><td>4.53</td><td>4.53</td></tr><tr><th></th><th>R4</th><th>FP8</th><th></th><td>2.83</td><td>2.89</td><td>2.89</td><td>2.89</td><td>2.94</td><td>2.95</td><td>2.29</td><td>2.32</td><td>2.33</td><td>2.73</td><td>2.76</td><td>2.77</td><td>1.22</td><td>1.22</td><td>1.22</td><td>1.65</td><td>1.66</td><td>1.66</td><td>2.02</td><td>2.06</td><td>2.07</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.12</td><td>1.12</td><td>1.12</td><td>1.22</td><td>1.22</td><td>1.22</td><td>1.35</td><td>1.35</td><td>1.35</td><td>8.35</td><td>8.41</td><td>8.41</td></tr><tr><th></th><th></th><th>FP4</th><th></th><td>3.01</td><td>3.05</td><td>3.05</td><td>3.10</td><td>3.13</td><td>3.13</td><td>2.38</td><td>2.40</td><td>2.40</td><td>2.89</td><td>2.91</td><td>2.92</td><td>1.22</td><td>1.22</td><td>1.22</td><td>1.67</td><td>1.68</td><td>1.68</td><td>2.06</td><td>2.09</td><td>2.10</td><td>1.03</td><td>1.03</td><td>1.03</td><td>1.12</td><td>1.12</td><td>1.12</td><td>1.22</td><td>1.22</td><td>1.22</td><td>1.35</td><td>1.35</td><td>1.35</td><td>8.42</td><td>8.46</td><td>8.47</td></tr></tbody></table>
## 附录 E DES 延迟分布：均值、中位数与 p99

与图 7 相同的 DeepSeek R1、B300 FP4 分离式服务场景的完整百分位分解（均值、中位数、p99）：6 个 8-GPU prefill 工作节点，1 个 24-GPU decode 工作节点，泊松分布（$\lambda{=}250$ req/s），输入序列长度 8192，输出序列长度 1024。行对应百分位水平；列对应 TTFT、TPOT 和端到端延迟。每个数据点标注了其运行中的并发度（2048、4096、6144）。蓝色：电气基线；珊瑚色：光学（每 GPU $4\times$ 带宽）。

![Refer to caption](https://arxiv.org/html/2609.01821v1/des_results/inferencex_runs/b300_fp4_synth/comparison_all.png)

图 8：DES 延迟分布 — DeepSeek R1、B300 FP4、均值 / 中位数 / p99。

[^1]: A. Agrawal, N. Kedia, A. Panwar, J. Mohan, N. Kwatra, B. Gulavani, A. Tumanov, and R. Ramjee (2024) Taming throughput-latency tradeoff in LLM inference with Sarathi-Serve. In 18th USENIX Symposium on Operating Systems Design and Implementation (OSDI '24), External Links: [Link](https://www.usenix.org/conference/osdi24/presentation/agrawal) 引用于：§II-A1, §II-B1, §II-C, §VI.

[^2]: B. Bamford (2025) AI inference costs in 2025: the $255b market's energy crisis and path to sustainable scaling. Tensormesh Blog. External Links: [Link](https://www.tensormesh.ai/blog-posts/ai-inference-costs-2025-energy-crisis) 引用于：§I.

[^3]: M. Bernadskiy, P. Carson, T. Graham, T. Groves, H. J. Lee, and E. Yeh (2025) Accelerating frontier moe training with 3d integrated optics. External Links: [Link](https://arxiv.org/abs/2510.15893) 引用于：§I, §II-C1, §II-C2, §II-C3, §II-C, 第 3 项, §VI.

[^4]: Compute Express Link Consortium (2022) Compute Express Link Specification 3.0. Note: [https://computeexpresslink.org/](https://computeexpresslink.org/) 定义了 CXL 3.0 内存和 I/O 互联能力。引用于：§VI.

[^5]: d-Matrix (2024) D-matrix corsair: in-memory computing for ai inference. Note: 针对 AI 推理工作负载优化的数字内存计算平台 External Links: [Link](https://www.d-matrix.ai/) 引用于：§III.

[^6]: DeepSeek-AI (2024) DeepSeek-v3 technical report. arXiv preprint arXiv:2412.19437. Note: 描述了用于高效 KV 缓存的多头潜在注意力（MLA）架构 External Links: [Link](https://arxiv.org/abs/2412.19437) 引用于：§IV-B, §IV-B, §VI.

[^7]: Fullview (2025) 200+ ai statistics & trends for 2025: the ultimate roundup. Note: [https://www.fullview.io/blog/ai-statistics](https://www.fullview.io/blog/ai-statistics) 引用于：§I.

[^8]: L. Heim (2024) Inference compute: gpt-o1 and ai governance. Note: [https://blog.heim.xyz/inference-compute/](https://blog.heim.xyz/inference-compute/) 引用于：§V-C.

[^9]: J. L. Hennessy and D. A. Patterson (2019) A new golden age for computer architecture. Communications of the ACM 62 (2), pp. 48–60. External Links: [Document](https://dx.doi.org/10.1145/3282307) 引用于：§I.

[^10]: (2019) IEEE standard for floating-point arithmetic. IEEE. Note: IEEE Std 754-2008 的修订版；定义了二进制和十进制浮点格式，包括 AI 加速器采用的 FP8 和 FP4 子格式。External Links: [Document](https://dx.doi.org/10.1109/IEEESTD.2019.8766229) 引用于：§IV-B.

[^11]: G. Inc. (2024) LPU inference engine: deterministic performance for llms. External Links: [Link](https://groq.com/technology/) 引用于：§III.

[^12]: D. Insights (2026) The ai infrastructure reckoning: optimizing compute strategy in the age of inference economics. Note: [https://www.deloitte.com/us/en/insights/topics/technology-management/tech-trends/2026/ai-infrastructure-compute-strategy.html](https://www.deloitte.com/us/en/insights/topics/technology-management/tech-trends/2026/ai-infrastructure-compute-strategy.html) 引用于：§VI.

[^13]: U. Institute (2025) Reasoning will increase the infrastructure footprint of ai. Note: [https://journal.uptimeinstitute.com/reasoning-will-increase-the-infrastructure-footprint-of-ai/](https://journal.uptimeinstitute.com/reasoning-will-increase-the-infrastructure-footprint-of-ai/) 引用于：§V-C.

[^14]: JAX Team (2025) JAX llm examples: deepseek-r1 implementation. Note: [https://github.com/jax-ml/jax-llm-examples/tree/main/deepseek/_r1/_jax](https://github.com/jax-ml/jax-llm-examples/tree/main/deepseek_r1_jax) 引用于：附录 A, 表 V, §IV-B.

[^15]: V. Korthikanti, J. Casper, S. Lym, L. McAfee, M. Andersch, M. Shoeybi, and B. Catanzaro (2023) Reducing activation recomputation in large transformer models. In Proceedings of Machine Learning and Systems (MLSys), External Links: [Link](https://arxiv.org/abs/2205.05198) 引用于：§I.

[^16]: H. Li, Q. Mang, R. He, Q. Zhang, H. Mao, X. Chen, H. Zhou, A. Cheung, J. Gonzalez, and I. Stoica (2025) Continuum: efficient and robust multi-turn LLM agent scheduling with KV cache time-to-live. External Links: 2511.02230, [Link](https://arxiv.org/abs/2511.02230) 引用于：§II-B2.

[^17]: Q. Li, B. Zhang, L. Ye, Y. Zhang, W. Wu, Y. Sun, L. Ma, and Y. Xie (2024) Flash communication: reducing tensor parallelization bottleneck for fast large language model inference. External Links: [Link](https://arxiv.org/abs/2412.04964) 引用于：§I.

[^18]: Lightmatter (2026) Passage: 3d photonics for ai applications. Note: [https://lightmatter.co/products/passage/](https://lightmatter.co/products/passage/) 引用于：§III-A, §IV-C.

[^19]: NVIDIA Corporation (2024) NVIDIA blackwell architecture whitepaper: reimagining the gpu for generative ai. Note: 访问时间：2024-05-20。解释了第 5 代 Tensor Core 和 Tensor Memory（Tmem）。External Links: [Link](https://www.nvidia.com/en-us/data-center/blackwell/) 引用于：附录 C.

[^20]: NVIDIA Corporation (2024) Parallel thread execution isa version 8.5. Note: 详细说明了 sm\_100 的 tcgen05.mma 指令集。External Links: [Link](https://docs.nvidia.com/cuda/parallel-thread-execution/index.html) 引用于：附录 C.

[^21]: NVIDIA (2025) NVIDIA GB200 NVL72. Note: [https://www.nvidia.com/en-us/data-center/gb200-nvl72/](https://www.nvidia.com/en-us/data-center/gb200-nvl72/) 报告了机架级 GB200 NVL72 配置和 NVLink 带宽。引用于：第 1 项, §IV-C.

[^22]: NVIDIA (2025) NVIDIA rubin cpx accelerates inference performance and efficiency for 1m+ token context workloads. External Links: [Link](https://developer.nvidia.com/blog/nvidia-rubin-cpx-accelerates-inference-performance-and-efficiency-for-1m-token-context-workloads/) 引用于：§III, §VI.

[^23]: OpenXLA (2025) OpenXLA: a unified compiler and runtime for ai accelerators. External Links: [Link](https://github.com/openxla/xla) 引用于：附录 C, §IV-A.

[^24]: R. Pope, S. Douglas, and et al. (2023) Efficiently scaling transformer inference. Proceedings of Machine Learning and Systems (MLSys). Note: 讨论了 Transformer 解码中的内存带宽与计算权衡。引用于：§I, §II-A2, §II-B2.

[^25]: A. Reuther and et al. (2023) AI and ml accelerator survey and trends. Technical report MIT Lincoln Laboratory. 引用于：§III, §VI.

[^26]: SemiAnalysis (2025) Nvidia: the inference kingdom expands. Note: [https://newsletter.semianalysis.com/p/nvidia-the-inference-kingdom-expands](https://newsletter.semianalysis.com/p/nvidia-the-inference-kingdom-expands) Vera Rubin 级推理系统的行业分析；用于预测 Rubin 和 Rubin Ultra 硬件参数。付费订阅新闻稿；规格应视为预测。引用于：§IV-C, 表 III.

[^27]: SemiAnalysis (2026) The coding assistant breakdown: More Tokens Please. Note: [https://newsletter.semianalysis.com/p/the-coding-assistant-breakdown-more](https://newsletter.semianalysis.com/p/the-coding-assistant-breakdown-more) 报告称，生产环境代理编码工作负载中的中位输入序列长度（P50 ISL）约为 96K token，由工具调用输出、系统提示和技能提示驱动；基于约 43.2 万次采样请求（约 800 亿 token），近 50% 的请求超过 128K token。引用于：§I.

[^28]: C. Systems (2024) Cerebras wafer-scale engine 3 (wse-3): the world's most powerful ai processor. External Links: [Link](https://www.cerebras.net/product-chip/) 引用于：§III.

[^29]: TokenRing AI (2026) The speed of light: silicon photonics and the end of the copper era in AI data centers. Note: [https://markets.financialcontent.com/wral/article/tokenring-2026-1-2-the-speed-of-light-silicon-photonics-and-the-end-of-the-copper-era-in-ai-data-centers](https://markets.financialcontent.com/wral/article/tokenring-2026-1-2-the-speed-of-light-silicon-photonics-and-the-end-of-the-copper-era-in-ai-data-centers) 公司撰写的文章；未经独立同行评审。引用于：§VI.

[^30]: UCIe Consortium (2024) Universal Chiplet Interconnect Express Specification 2.0. Note: [https://www.uciexpress.org/specification](https://www.uciexpress.org/specification) 引用于：§VI.

[^31]: Y. Zhong, S. Liu, and et al. (2024) DistServe: disaggregating prefill and decoding for goodput-optimized large language model serving. Proceedings of the 18th USENIX Symposium on Operating Systems Design and Implementation (OSDI). Note: 关于分离式推理和 prefill-decode 干扰的基础性文献。External Links: [Link](https://arxiv.org/abs/2401.09670) 引用于：§II-C, §VI.
