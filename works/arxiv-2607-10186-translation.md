---
sourceTitle: "FlashAccel: Leveraging High-Bandwidth Flash (HBF) for High-Throughput LLM Inference"
sourceUrl: "https://arxiv.org/html/2607.10186v2"
source: "arXiv:2607.10186 [cs.AR]"
extractedFrom: "HTML"
capturedAt: "2026-08-27T09:25:13.369Z"
title: "FlashAccel：利用高带宽闪存实现高吞吐量 LLM 推理"
translatedAt: "2026-08-27"
authors: "Xinyu Wang, Yalong Xue, Xiaotian Sun, Xiaoyu Zhang, Xinjiang Zhang, Chunmeng Dou, Xueqi Li, Xiaoming Chen"
publishDate: "2026-07-11"
sourceFigureCount: 6
pipelineRunId: "batch-2026-08-27"
pipelineSource: "translate/batch-2026-08-27/works-ready/arxiv-2607-10186-translation.md"
---

# FlashAccel：利用高带宽闪存（HBF）实现高吞吐量 LLM 推理

Xinyu Wang    Yalong Xue    Xiaotian Sun    Xiaoyu Zhang    Xinjiang Zhang    Chunmeng Dou       Xueqi Li       and Xiaoming Chen    Thanks: This work was supported in part by the National Natural Science Foundation of China under Grant 62488101 and Grant 62495104, and in part by the Youth Innovation Promotion Association CAS. (Corresponding author: X. Chen) Thanks: X. Wang is with the Institute of Computing Technology, Chinese Academy of Sciences, Beijing 100190, China, and also with the University of Chinese Academy of Sciences, Beijing 101408, China (email: wangxinyu22s@ict.ac.cn). Thanks: Y. Xue is with the School of Advanced Interdisciplinary Sciences, University of Chinese Academy of Sciences, Beijing 101408, China, and also with the Institute of Computing Technology, Chinese Academy of Sciences, Beijing 100190, China (email: xueyalong22@mails.ucas.ac.cn). Thanks: C. Dou is with the Institute of Microelectronics, Chinese Academy of Sciences, Beijing 100029, China (e-mail: douchunmeng@ime.ac.cn). Thanks: X. Sun, Xiaoyu Zhang, Xinjiang Zhang, X. Li, and X. Chen are with the Institute of Computing Technology, Chinese Academy of Sciences, Beijing 100190, China (email: sunxiaotian21s@ict.ac.cn; zhangxiaoyu@ict.ac.cn; zhangxinjiang@ict.ac.cn; lixueqi@ict.ac.cn; chenxiaoming@ict.ac.cn).

###### 摘要

大语言模型（LLM，Large Language Model）推理正日益受到 GPU 高带宽内存（HBM，High-Bandwidth Memory）容量的限制，因为模型权重和 KV 缓存（KV cache）增长迅速。高带宽闪存（HBF，High-Bandwidth Flash）提供比 HBM 更高的容量，同时具有可比的带宽，使其成为容量受限 LLM 推理的有前景的基础。然而，HBF 固有的高访问延迟、低带宽利用率以及缺乏异构资源管理支持，使得将其集成到 GPU 用于 LLM 推理面临困难。我们提出 FlashAccel，这是一个协同设计的系统，能够使用 HBF 实现高效的 LLM 推理。FlashAccel 将 HBF 集成到基于 HBM 的 GPU 中，提供架构支持以缓解访问延迟。它通过为模型权重和 KV 缓存设计专门的数据布局来提高带宽利用率，并引入 HBF 感知的存储管理层以及编程模型，在 HBF 中组织持久化数据并在系统层面协调异构内存资源。实验结果表明，在 100ms 延迟约束下，将六个 HBF 堆栈集成到 GPU 中使 FlashAccel 相比仅使用 HBM 的 GPU，分别在每 GPU 吞吐量和能效上实现了平均 2.49 倍和 1.93 倍的提升。

## I 引言

大语言模型（LLM）的快速进步正推动推理工作负载向多轮交互 [^14]、智能体 [^44] 和长上下文处理 [^6] 方向发展。更大的模型扩展了权重占用空间，而更长的上下文增加了 KV 缓存大小 [^7]。这些趋势从根本上增加了推理系统的内存容量需求。然而，GPU 中高带宽内存（HBM）的容量未能跟上内存需求的快速增长。图 1 显示，尽管 GPU 内存容量随时间稳步增长，但主流模型的内存占用增长速度远快得多。如今，模型可达到 TB 级大小，远超单个 GPU 的容量（最多几百 GB）。与此同时，上下文长度在过去两年平均增长了 4 倍 [^4]，KV 缓存存储需求也成比例增加。

有限的 HBM 容量在 LLM 推理中引入了几个关键挑战。首先，在内存受限（memory-bound）的解码阶段（decode phase），内存容量不足限制了批处理大小（batch size），导致计算利用率和吞吐量低下。其次，内存压力通常迫使 KV 缓存提前驱逐（eviction），阻止了多轮交互中的重用机会并增加了重新计算开销 [^24]。第三，由于单个 GPU 容量有限，存储大型模型需要多 GPU 系统，这会产生显著的硬件成本并在 GPU 间通信、任务调度和容错方面引入额外的复杂性。

先前的工作 [^46] [^38] [^26] 利用闪存（Flash memory）来解决容量瓶颈。它们通常将模型权重存储在闪存中，并使用存储内计算来利用内部并行性。然而，这些工作主要针对边缘场景设计。它们有限的带宽和计算能力不足以满足需要强大计算设备（即 GPU）以及兼具大容量和高带宽的内存设备的高吞吐量场景需求。为了同时提供高带宽和大容量，高带宽闪存（HBF）应运而生。HBF 是一种专门的闪存，提供与 HBM 相当的带宽，同时保留了闪存的高密度和非易失性 [^18] [^19]。通过将 HBF 与 HBM 一起集成到 GPU 中，我们可以显著扩展内存容量以实现潜在更高的解码吞吐量。然而，这种容量优势不会自动转化为吞吐量增益。

几个关键挑战阻碍了利用 HBF 实现高吞吐量推理。首先，闪存遭受固有的高访问延迟 [^8]，这会增加端到端延迟。其次，尽管 HBF 提供高峰值带宽，但它需要高度的并行性才能达到峰值带宽。低效的数据布局会限制并行访问机会并导致低带宽利用率。第三，集成 HBF 引入了异构内存资源，提出了管理这些资源并向软件暴露高效抽象的挑战。

解决这些挑战需要硬件-软件协同设计。我们提出 FlashAccel，这是一个加速器系统，协同设计架构、数据布局和系统软件，以高效地将 HBF 集成到基于 GPU 的 LLM 推理中。在架构上，FlashAccel 通过分布在 HBF 芯片上的 SRAM 缓存进行数据预取（prefetching）来缓解闪存访问延迟。它将 HBF、HBM 和 GPU 核心集成到统一的加速器中以缓解容量瓶颈。在数据布局层面，FlashAccel 通过为权重和 KV 缓存设计专门的布局来解决 HBF 的低带宽利用率挑战，在推理期间实现高并行性。在系统层面，FlashAccel 提供 HBF 感知的存储管理层来组织 HBF 中的持久化数据，以及允许应用高效利用异构内存资源的编程模型。

总之，我们做出以下贡献：

- 我们识别了将 HBF 用于 LLM 推理的关键挑战，包括影响端到端延迟的高访问延迟、LLM 工作负载下峰值读取带宽与有效带宽之间的差距，以及缺乏对异构内存资源的管理。
- 我们介绍了 FlashAccel，这是一个基于 HBF 的加速器，用于高吞吐量 LLM 服务。FlashAccel 结合了硬件-软件协同设计技术，隐藏高访问延迟，为权重和 KV 缓存实现接近峰值的带宽，并高效管理异构资源。
- 实验结果表明，与仅使用 HBM 的 GPU 实现相比，FlashAccel 显著提高了吞吐量和能效，分别提升了 2.49 倍和 1.93 倍。

![Refer to caption](imgs/img-001-size.png)

图 1：HBM 内存容量和模型大小的趋势。

## II 背景与动机

### II-A LLM 工作负载

LLM 由多个堆叠的 Transformer 层组成，每层需要为静态模型权重（在所有请求间共享）和动态 KV 缓存（每个请求隔离）提供存储。LLM 推理包括预填充（prefill）和解码（decode）阶段，具有不同的计算特性 [^24]。预填充将所有输入 token 一起处理，使其主要是计算受限（compute-bound）的。在解码中，每个请求每个推理步骤提供一个 token，导致对模型权重和 KV 缓存的频繁访问，使其成为内存受限（memory-bound）的。

随着 KV 缓存在推理步骤中增长，大多数框架 [^48] [^24] 采用分页注意力（PagedAttention）风格的机制 [^24]，将 KV 缓存划分为固定大小的块以进行细粒度内存分配，减少碎片化并提高内存利用率。框架还管理 KV 缓存驱逐。请求完成后，计算的 KV 缓存保留在内存中以供未来请求潜在重用。当内存耗尽时，框架驱逐历史 KV 缓存以服务新请求。

### II-B 内存容量瓶颈

模型权重和 KV 缓存的快速增长使 GPU 的 HBM 容量成为 LLM 推理的根本瓶颈。此瓶颈直接限制了解码阶段的批处理大小。考虑在具有 80GB HBM 的 H100 GPU [^30] 上运行 Qwen3-32B [^43]。为模型权重保留约 64GB 后，仅剩 16GB 可用于 KV 缓存。对于 8K 上下文长度，每个请求需要约 2GB KV 缓存，这意味着 GPU 最多可以支持批处理大小为 8。根据屋顶线模型（roofline model）[^41]，更大的批处理大小增加了权重相关操作的计算强度（arithmetic intensity），从而提高了 GPU 利用率。图 2(a) 显示，小批处理大小限制了吞吐量，而更大的批处理大小显著提高吞吐量，对延迟的影响仅是边际的。

HBM 容量进一步限制了 KV 缓存的重用机会。图 2(b) 说明了多轮交互中的重用机会。在前面轮次中生成的 KV 缓存可以在未来轮次的预填充阶段重用，避免重新计算此 KV 缓存。然而，重用需要将 KV 缓存保留在内存中。在上述示例中，每个请求需要 2GB 的 KV 缓存，这意味着单个 GPU 只能存储八个请求的 KV 缓存。当服务更多请求时，KV 缓存被频繁驱逐，导致低缓存命中率和额外的重新计算开销。先前的工作 [^39] 表明，实现高重用效率可能需要多达 4 倍的 KV 缓存内存容量。

图 2：(a) 批处理的好处。所有结果均使用 Qwen3-32B 的 8 层配置获得，原因是容量限制（对于完整模型，H100 仅支持批处理大小小于 8）。(b) KV 缓存重用的好处。

当前的 LLM 推理系统通过扩展到多个 GPU 来缓解内存容量限制，但这增加了部署成本、系统复杂性和 GPU 间通信开销。因此，在保持高带宽的同时增加每 GPU 内存容量提供了更有前景的替代方案。

### II-C 用于 LLM 推理的闪存

![Refer to caption](imgs/img-002-bg-flash.png)

图 3：闪存架构。(a) 物理结构。(b) 逻辑结构。

由于其高存储密度，闪存对于缓解容量瓶颈具有吸引力。如图 3(a) 所示，闪存芯片（Flash die）包括通过混合键合（hybrid bonding）[^50] 堆叠在电路芯片（circuit die）上的阵列芯片（array die）。阵列芯片使用垂直堆叠的 NAND 单元存储数据，而电路芯片集成外围电路。图 3(b) 显示了通道-芯片-平面-块-页（channel-die-plane-block-page）的闪存层次结构。闪存设备由多个通道（channel）组成，每个通道作为独立接口并由一个或多个芯片共享。每个芯片包含多个平面（plane），在电路芯片中具有独立的读/写路径，使 NAND 阵列和页缓冲区之间能够并行数据交换。在平面内，块（block）是擦除操作的单位，而页（page）是读取和编程操作的单位。

最近的工作如 AiF [^26]、Lincoln [^38] 和 Cambricon-LLM [^46] 使用闪存进行 LLM 推理。它们将模型权重存储在闪存中，并在闪存内放置计算单元以利用平面级并行性。这些设计能够实现边缘推理，但不适合高吞吐量推理。这些设计仅提供数百 GB/s 的带宽和几 TFLOPS 的计算能力，远低于现代 GPU。带宽和计算能力的这些限制直接限制了推理吞吐量。此外，它们仅在闪存中存储模型权重，但忽略了大量的 KV 缓存占用空间。使用闪存加速 LLM 推理的更有前景的方法是将高带宽的闪存设备与 GPU 集成，缓解其容量瓶颈。实现高带宽的关键是利用平面级并行性。HBF 可以通过增加每个芯片的平面数量（例如，将芯片划分为 16 个平面 [^35]）、采用类似 HBM 的 3D 堆叠 [^22] 以实现多个闪存芯片之间的并行性，以及利用硅通孔（TSV，Through-Silicon Via）在闪存和 GPU 之间提供高带宽互连来实现。

在闪存中存储 KV 缓存的主要担忧是耐久性（endurance）。例如，单层单元（SLC，single-level cell）闪存通常提供约 100K 编程/擦除周期（P/E cycles）[^29]。先前的工作 [^38] [^26] [^46] 避免在闪存中存储频繁更新的 KV 缓存以规避耐久性限制。然而，注意力机制的最新进展使得在闪存中存储 KV 缓存变得可行。根据 DeepSeek 报告 [^13]，预填充集群（约 764 个 GPU）每天写入 2660 亿个新 token <sup>1</sup>。在这些输入的基础上，解码集群（约 1,051 个 GPU）生成额外的 1680 亿个 token。基于这些统计数据，预填充集群中的每个 GPU 每天写入 22.7TB 的 KV 缓存，而解码集群中的每个 GPU 每天写入 26.9TB 的 KV 缓存。SLC 闪存在 5 年生命周期内每天可以提供约 55 个 P/E 周期。因此，1TB HBF 设备每天可以承受约 55TB 的数据写入，这对于推理工作负载是足够的。此外，放宽保持时间（retention）保证可以将耐久性延长多达 50 倍 [^27] [^9]，使闪存成为 KV 缓存存储的实用介质。

## III 挑战

### III-A 高访问延迟

与 HBM 相比，闪存表现出显著更高的访问延迟。即使具有与 HBM 相当的高读取带宽，HBF 的高读取延迟也会严重降低端到端性能。使用 HBF，GPU 在发出访问请求后约 4 μs（tR）接收到第一批数据 [^23]，而 HBM 仅需约 100 ns [^21]，这是 40 倍的差距。例如，在 H200 上完成 4k × 4k FP8 通用矩阵-向量运算（GEMV，General Matrix-Vector）大约需要 4 μs。当使用 HBF 时，它会产生额外的 4 μs 访问延迟，导致端到端延迟翻倍。

![Refer to caption](imgs/img-003-challenge-weight.png)

图 4：在 HBF 中访问权重的低带宽利用率。(a) 访问一个权重。(b) 访问多个权重。

![Refer to caption](imgs/img-004-arch-hbf.png)

图 5：FlashAccel 的架构。(a) 集成 HBF 的两种选择。(b) HBF 堆栈的架构。(c) HBF 内部阵列芯片、电路芯片和基础芯片的设计。

### III-B 低带宽利用率

在 HBF 中实现高带宽需要大规模的平面间并行性，因为每个平面的高读取延迟限制了其独立带宽。例如，要匹配 H200 的 4.8 TB/s 带宽，理想情况下需要 4,916 个平面同时读取 4KB 页，每次读取耗时 4 μs。然而，数据布局和访问模式通常限制了平面级并行性，阻止 HBF 实现其峰值带宽。考虑具有 $P$ 个平面和峰值带宽 $B_{\text{peak}}$ 的 HBF。请求的数据跨越 $P_{\mathrm{active}}$ 个平面，并在平面 $i$ 上放置 $L_{i}$ 个页，其中 $L_{i}$ 是平面负载（plane load）。由于平面串行服务页读取，总体访问延迟由最大平面负载 $L_{\max}=\max_{i}L_{i}$ 决定。总数据量为 $P_{\text{active}}\bar{L}$ 个页，其中 $\bar{L}$ 是平均平面负载。因此有效带宽为

$$
B_{\text{eff}}=B_{\text{peak}}\times\frac{P_{\text{active}}}{P}\times\frac{\bar{L}}{L_{\max}}.
$$

在两种情况下带宽利用率会降低。首先，如果 $P_{\text{active}}<P$，非活动平面不贡献带宽，聚合峰值变得无法达到。其次，如果存在拖尾者（straggler）平面（$L_{\max}>\bar{L}$），拖尾者必须服务多次读取，而其他平面提前闲置。

图 6：在 HBF 中访问 KV 缓存的不平衡。

权重和 KV 缓存访问都遭受这种低利用率。对于权重，单个矩阵通常太小而无法跨越所有平面。例如，Qwen3-235B 中的 12 MB 专家权重矩阵在以页粒度分布时，仅占用并激活约 3,072 个平面（共 4,916 个）（图 4(a)）。连续访问多个权重可以激活更多平面。然而，结果带宽仍取决于它们的物理布局。现有的推理框架按源代码声明顺序而不是访问顺序存储权重。在图 4(b) 的情况 ① 中，当权重 A、B 和 C 被连续访问时，声明顺序将 D 放在 A 和 B 之间，产生 $L_{\max}=3$。相比之下，按执行顺序重新组织权重（情况 ②）将 $L_{\max}$ 减少到 2，并将访问延迟降低 33%。

对于 KV 缓存，问题更为严重，因为其分布在推理期间演变。在每个推理步骤，系统访问从所有活动请求聚合的 KV 缓存。随着请求完成和新请求到达，最初平衡的分布无法维持。如图 6 所示，首先处理请求 1-4，它们的 KV 缓存均匀分布在平面上 <sup>2</sup>。在后续步骤中，如果请求 1 和 3 完成，仅保留请求 2 和 4 活动，产生 $L_{\max}=3$ 对 $\bar{L}=2$，导致 33% 的带宽损失。随着时间推移，分页和驱逐机制进一步将每个请求的 KV 缓存分散到多个平面上，而活动请求集以近乎随机的方式演变，使不平衡成为常态。将此分布建模为球入箱问题（balls-into-bins problem）[^33]，将 Qwen3-235B 的 100GB KV 缓存分布在 4,916 个平面上显示 $L_{\max}/\bar{L}=1.52$。如图 6 所示，注意力内核可能同时访问同一平面中两个请求的 KV 缓存，导致类似于存储体冲突（bank conflict）的争用，进一步降低带宽利用率。

### III-C 系统资源管理

第三个挑战是对 HBF 的系统级支持。与 HBM 不同，HBF 是非易失性的，因此系统必须支持在 HBF 内部为模型权重和 KV 缓存等对象组织持久化数据。它还必须在执行期间协调 HBF、HBM 和 SRAM。现有方法不适合 HBF 的管理。对存储在 HBF 中的数据使用 HBM 风格的分页机制提供直接和低延迟访问，但它不支持持久性，因为页表映射在程序终止时被丢弃。传统的闪存栈支持持久性，但会因分层地址转换而产生元数据和延迟开销 [^1] [^8]。此外，随着 HBF 带宽接近 HBM，将闪存作为 HBM 后面的较低层变得越来越低效，因为它强制通过 HBM 进行不必要的暂存。相反，HBF 应该作为 GPU 的直接可访问资源暴露，引入 SRAM 来隐藏闪存访问延迟。这需要一个用于 HBF 中持久化数据的存储管理层和一个用于访问异构内存资源的编程抽象。

## IV 硬件设计

FlashAccel 将 HBF、HBM 和 GPU 核心集成到用于 LLM 推理的异构内存加速器中。如图 5(a) 所示，FlashAccel 可以使用共址集成（CLI，co-located integration）[^35] 或级联集成（CSI，cascaded integration）[^18] 实现。CLI 将 HBF 放置在 GPU 旁边并替换部分 HBM，以较低成本增加总内存容量。CSI 通过 HBM 基础芯片以菊花链方式将 HBF 连接到 GPU，保留更多 HBM 容量和带宽。HBM 和 HBF 发挥互补作用。HBM 以低延迟处理小型、频繁更新的中间数据，而 HBF 存储大型、读密集型数据，如模型权重和 KV 缓存。图 5(b) 显示了 HBF 堆栈架构。每个堆栈由八个闪存芯片和一个通过 TSV 连接的基础芯片组成。每个闪存芯片使用混合键合集成阵列芯片和电路芯片。遵循 [^38] 和 [^35]，FlashAccel 将每个闪存芯片扩展到 96 个平面以增加平面级并行性。为了分摊控制逻辑的复杂性，这些平面进一步组织成多个超平面（megaplane），其中每个超平面内的平面共享相同的 NAND 命令控制电路。收到 NAND 命令后，超平面同时访问位于其所有组成平面中相同块和页偏移处的数据。这种耦合访问有效地将这些平面中相同偏移处的页或块聚合为对外部可见的更大超页（megapage）或超块（megablock），从而实现细粒度平面级并行性。超平面成为我们设计中新的独立访问单元。对于具有多个 HBF 堆栈和闪存芯片的系统，FlashAccel 进一步引入超级页（hyperpage）抽象。超级页是一个逻辑访问单元，聚合来自所有 HBF 堆栈中所有超平面的一个超页。与 SSD 控制器中用于资源分配和写入操作的超级页不同，超级页主要针对读取操作。以超级页粒度访问 HBF 能够在所有平面上并发访问，充分利用可用的平面级并行性。如图 5(c) 所示，FlashAccel 在电路芯片和基础芯片中都集成了 SRAM 缓冲区，通过预取来隐藏闪存读取延迟。每个电路芯片的未利用区域用于为每个平面提供私有 SRAM 缓存。基础芯片集成了 NAND 控制器、PHY 和额外的堆栈级 SRAM 缓存。FlashAccel 使用基于 SLC 的闪存，因其较低的读取延迟和较高的写入耐久性。尽管 SLC 的位密度低于 MLC 和 TLC 闪存，但 HBF 仍提供相对于 HBM 的实质性容量优势。

## V 数据布局设计

数据布局设计是 FlashAccel 协同设计的核心，因为实现高 HBF 带宽利用率不仅取决于硬件能力，还取决于数据访问是否可以安排以匹配闪存并行性。高效的数据布局使 HBF 中的数据访问接近峰值带宽。

### V-A HBF 中的权重

FlashAccel 按执行顺序将静态权重放置在所有超平面上，并将布局与超级页抽象对齐以利用平面级并行性。图 7 说明了权重布局策略。对于给定模型，其推理步骤的计算图是固定的，这使得可以离线确定执行顺序。FlashAccel 将每个算子的静态权重划分为超页大小的块（例如，A0、A1 和 A2），并以轮询（round-robin）顺序将它们映射到所有超平面上，将它们打包到连续的超级页中。映射当前算子后，系统根据执行顺序继续处理后续算子，从当前算子最后分配的超平面之后的超平面开始。因此，从全局角度看，整个权重集在超平面之间大致平衡，权重读取可以以超级页粒度发出以同时激活所有平面。结合第 VI-B3 节中描述的按顺序加载这些权重的预取机制，此数据布局能够实现高 HBF 带宽利用率。

图 7：HBF 中权重的数据布局。

### V-B HBF 中的 KV 缓存

![Refer to caption](imgs/img-005-kv-layout.png)

图 8：HBF 中 KV 缓存的数据布局和实现峰值带宽的优化。

与静态权重相比，KV 缓存的布局更具挑战性，因为活动请求集在每个解码步骤都会变化。HBF 友好的 KV 缓存布局必须满足两个要求。首先，它应该在平面之间平衡读写负载，以便没有拖尾者平面限制有效带宽。其次，它应该将请求级 KV 缓存驱逐与块粒度擦除对齐，以避免写入放大。遵循分页注意力（PagedAttention）[^24]，请求的 KV 缓存沿序列维度划分为逻辑 *KV 块*。每个 KV 块包含 $N$ 个连续 token 在所有 $L$ 个 Transformer 层的 KV 缓存，总大小为 $N\times L\times S$，其中 $S$ 是一层的每 token KV 缓存大小。每个逻辑 KV 块进一步划分为 $L$ 个*层 KV 切片*，每个存储同一 $N$ 个 token 在一个 Transformer 层的 KV 数据，大小为 $N\times S$。FlashAccel 将每个层 KV 切片对齐到超页大小，将逐层 KV 访问模式与闪存读取粒度匹配。由于所有活动请求的 KV 缓存在推理期间一起访问，FlashAccel 将它们聚合为统一 KV 缓存，并从全局角度解决拖尾者问题。FlashAccel 采用隔离闪存块分配策略，其中每个闪存块仅为一个请求的 KV 缓存分配。因此，驱逐请求仅擦除其自己的闪存块，无需迁移其他请求的数据。

图 8 说明了解码步骤期间的逐层 KV 缓存访问流程。在执行之前，FlashAccel 执行选择性复制以消除拖尾者（图 8 ❶）。由于 KV 块中的每个层 KV 切片对齐到超页，超平面内的所有平面一起访问并承载平衡的负载，仅在不同超平面之间留下不平衡。因此，FlashAccel 测量每个 Transformer 层统一 KV 缓存在超平面上的负载分布，并将持有超过平均值的超页的超平面的多余超页复制到 HBM。原始数据保留在 HBF 中，而对这些超页的访问被重定向到 HBM 中的副本。复制后，没有超平面的读取负载超过目标平均负载。这允许更大比例的 HBF 访问以超级页粒度发出，减少了由拖尾者平面引起的带宽损失。复制开销很小，因为平衡布局在解码步骤间重用，每个步骤只需处理由活动请求集变化引入的不平衡。

执行 Transformer 层时，新生成的 KV 缓存首先缓冲在 HBM 中（图 8 ❷）。注意力内核以超级页粒度读取 HBF 中的 KV 缓存，而复制的和新生成的 KV 缓存直接从 HBM 访问（图 8 ❸）。一次超级页访问从不同请求获取多个 KV 切片。利用 FlashAttention [^11]，FlashAccel 计算各个 KV 切片的部分注意力结果，然后按请求归约它们以获得最终注意力输出。在每个步骤结束时，FlashAccel 将缓冲在 HBM 中的合格 KV 缓存写回 HBF，包括新生成的 KV 缓存和下一步中新接纳请求的 KV 缓存（图 8 ❹）。然而，直接将 KV 缓存从 HBM 写入 HBF 会在超级页粒度写入和块隔离分配之间产生冲突。一旦请求在超平面上分配了超块（megablock），其后续数据必须继续写入同一超平面。这种请求-超平面绑定阻止了写入的任意重新分配，并使以超级页粒度写入 HBF 变得困难。为每个请求在每个超平面上保留一个超块将消除此约束，但会导致严重的碎片化。

FlashAccel 通过超块级回写策略解决此冲突。缓冲在 HBM 中的 KV 块一旦填满所有 $N$ 个 token 槽就有资格回写，来自同一请求的合格块继续在 HBM 中累积。一旦它们填满一个或多个超块，FlashAccel 将请求标记为回写就绪并记录可用于回写的超块数量。如果 HBF 包含 $K$ 个超平面，FlashAccel 在 $K$ 个超块就绪后启动回写，并并行将 $K$ 个超块写入 HBF。具体而言，每个超平面分配一个超块，该超块分配给单个请求并一次性由其 KV 缓存填充。由于每个超平面恰好有一个超块要写入，回写可以以超级页粒度发出。该策略在保持隔离闪存块分配的同时，使所有超平面能够以超级页粒度同时写入。尚未满足回写条件的 KV 缓存保留在 HBM 中缓冲。

图 9：在 Qwen3-235B 批处理大小 256 和序列长度 4K 下，不同超平面粒度下 HBF 负载平衡和 HBM KV 缓存保留需求之间的权衡

在数据布局中，超平面粒度是一个关键参数。超平面聚合 $M$ 个平面并暴露聚合的超页和超块，其大小随 $M$ 增长。增加 $M$ 带来两个好处。首先，更多平面共享一组命令控制电路，减少了面积开销。其次，因为负载在超平面内固有地平衡，不平衡仅存在于超平面之间。在球入箱模型下，更大的超平面减少了最大和平均超平面负载之间的相对差距，这缓解了拖尾者并提高了带宽利用率。考虑一个极端情况，其中单个超平面包含所有平面，则不存在拖尾者平面。

然而，更大的 $M$ 也增加了 HBM 缓冲压力。请求的 KV 缓存只能在其 KV 块已满并且累积了足够数据以填充超块后才能回写。更大的 $M$ 带来更大的超块大小。它还增加了 KV 块中的 token 数量 $N$，因为 KV 块的每层 KV 切片与更大的超页对齐。因此，每个请求在回写之前必须在 HBM 中缓冲更多 KV 缓存，这对 HBM 受限的 CLI 架构不友好。图 9 量化了这种权衡。因此，我们设置每个超平面 $M=32$ 个平面，这从根本上缓解了拖尾者负载，而不会对 HBM 施加实质性的缓冲压力。

## VI 系统设计

上述数据布局和访问优化需要两个层面的系统支持。首先，系统必须在推理期间协调对 HBM、HBF 和 SRAM 的访问。其次，它必须组织存储在 HBF 中的持久化数据。因此，FlashAccel 提供用于异构资源协调的编程模型和用于持久化数据组织的 HBF 感知存储管理层。编程模型向程序暴露统一的虚拟地址空间。存储管理层维护定位 HBF 中持久化对象所需的元数据。

表 I：接口概览

| 接口 | 参数 | 返回值 | 描述 |
| --- | --- | --- | --- |
| NandMmap | objectID | (vaddr, size) | 将 HBF 中的对象映射到虚拟地址（VA）空间 |
| GroupCreate | objectIDs | groupID | 在多个对象上创建组对象 |
| GroupAdd | groupID, objectIDs | groupID | 将对象添加到现有组 |
| GroupRemove | groupID, objectIDs | groupID | 从组中删除对象 |
| GroupMmap | groupID | (vaddr, size, readManifest) | 将 HBF 中的组对象映射到 VA 空间 |
| GroupWrite | groupID, writeManifest | \- | 将新数据写入组对象 |
| SramPrefetch | vaddr, prefetchSize | vaddrSram | 通过映射的 VA 从闪存预取数据到 SRAM |
| SramRelease | vaddrSram | \- | 释放 SramPrefetch 分配的 SRAM 空间 |

### VI-A HBF 感知存储管理

FlashAccel 采用轻量级的 HBF 感知存储管理层来管理驻留在 HBF 中的数据。该层将模型权重和 KV 缓存组织为持久化对象，每个对象由唯一的对象 ID 标识。特别地，每个请求的 KV 缓存被表示为独立的对象。每个对象以巨页粒度划分为固定大小的块，存储管理层维护每个对象的索引元数据，记录每个块的物理地址。

在传统的闪存管理栈中，解析对象任何部分的访问需要两级地址转换。程序首先通过软件级文件系统获取逻辑块地址（LBA，Logical Block Address）。然后，LBA 由硬件中的闪存转换层（FTL，Flash Translation Layer）（例如 SSD 控制器）转换为物理闪存地址。由于闪存不支持原地更新，两级间接寻址是必需的。当数据被修改时，新数据必须写入不同的物理地址，FTL 负责跟踪这些重新映射的地址。然而，FTL 对于 HBF 来说代价高昂，因为它需要存储在低延迟 SRAM 或 DRAM 中的 GB 级逻辑到物理映射表 [^17]，并且会产生额外的地址转换开销 [^1]。

我们的关键观察是模型权重是不可变的，而 KV 缓存遵循仅追加写入模式。一旦写入，每个块的物理地址保持不变。因此，FlashAccel 消除了 FTL，并直接在对象的索引元数据中记录每个块的物理地址，允许 GPU 向 HBF 发出物理地址而无需两级地址转换。为了持久化索引元数据，FlashAccel 采用基于日志的方案 [^25]。元数据更新按顺序追加到闪存中的专用日志块，而不是原地更新。在系统初始化期间，存储层重放日志以重建所有对象的内存索引，而定期检查点则压缩日志。

管理层维护 HBF 中所有巨块的分配状态，跟踪每个巨块是否空闲，如果不空闲，则记录拥有它的对象。在向对象分配巨块时，它遵循第 V-B 节中描述的块隔离策略。模型权重和每个请求的 KV 缓存被放置在专用巨块中，这些巨块不会在对象之间共享。每个巨块专门分配给单个对象。因此，回收一个对象不需要重定位属于其他对象的有效数据，从而消除写入放大并提高闪存耐久性。

### VI-B 编程模型

FlashAccel 通过一组接口和运行时向程序暴露 HBF。表 I 总结了访问 HBF 资源的接口。程序调用这些接口后，运行时维护从虚拟地址到 HBM、HBF 或 SRAM 物理地址的 GPU 页表映射。这种设计通过统一的虚拟地址空间暴露异构内存。编程模型为访问存储在 HBF 中的权重和 KV 缓存提供不同的接口，以适应不同的访问特性。为了应对 HBF 访问延迟挑战，它还提供利用 SRAM 隐藏数据访问延迟的接口。

#### VI-B1 权重访问接口

为了高效管理只读权重对象，FlashAccel 提供了 NandMmap 原语，该原语直接将存储在 HBF 中的权重数据映射到虚拟地址（VA，Virtual Address）范围。给定目标权重对象 ID，NandMmap 通过对象的索引元数据检索其组成块的物理地址，并更新 GPU 页表以将相应的虚拟地址映射到这些物理地址。随后，程序可以通过返回的虚拟地址上的标准加载操作无缝访问映射的权重。由于权重在执行期间是静态的，这些映射可以在模型初始化时建立一次，并在整个推理过程中重用。

图 10：页表映射（a）NandMmap 之后，以及（b）SramPrefetch 之后。

#### VI-B2 KV 缓存访问接口

图 11：分组对象构造和分组 KV 缓存访问的映射。

FlashAccel 将每个请求的 KV 缓存作为独立对象管理。然而，在每个推理步骤中，系统必须联合读取所有活跃请求的 KV 缓存。为了支持这种访问模式，我们引入了分组对象抽象。GroupCreate 将同一推理步骤中活跃请求的 KV 缓存对象逻辑上组合成一个分组对象。如图 11 所示，在创建时，运行时遍历所有成员对象的元数据，并为每个 Transformer 层构建分组级巨平面负载表。对于每个 Transformer 层和每个巨平面，该表记录包含来自分组对象数据的巨页数量和物理地址。分组对象的成员随着请求到达和完成而变化。GroupAdd 将新接受请求的 KV 缓存对象添加到分组，而 GroupRemove 移除已完成请求的对象。两种操作都增量更新巨平面负载表。基于这种抽象，FlashAccel 提供两个数据访问接口：GroupMmap 和 GroupWrite，分别用于分组读取和仅追加写入。

GroupMmap 将分组对象映射到连续的虚拟地址范围，并返回基虚拟地址、映射大小和读取清单。图 11 说明了映射过程。在执行 GroupMmap 时，运行时根据巨平面负载表计算 HBF 巨平面之间的平均负载，并将来自过载巨平面的多余巨页复制到 HBM。然后更新页表，将虚拟地址范围映射到 HBF 或 HBM 中的相应物理位置。在此过程中，运行时根据巨平面负载表从每个巨平面迭代选择一个巨页，将它们打包成超页，并将这些闪存巨页连续映射到虚拟地址范围。如果某些巨平面持有较少的巨页，在后续轮次中无法提供巨页，运行时将选择在 HBM 中复制的巨页，并将相应的虚拟地址映射到其 HBM 位置。此过程重复进行，直到所有数据都映射到虚拟地址范围。然后，运行时返回读取清单，将每个巨页大小的虚拟地址范围映射到其后备数据的对象 ID 和块偏移量。在访问分组对象之前，程序应调用 GroupMmap 以使用最新的成员构建分组对象的映射。

GroupWrite 将符合写回条件的 KV 缓存数据从 HBM 刷新到 HBF。它以写入清单作为输入，记录所有待写回 KV 缓存块的 HBM 位置以及每个块所属的对象 ID。遵循第 V-B 节的设计，GroupWrite 首先检查待处理数据是否准备好写回以及是否有足够的空闲巨块可用。如果空闲巨块不足，运行时会擦除最早请求的 KV 缓存对象以回收空间。一旦写入可以进行，运行时从每个巨平面分配一个巨块，每个分配的巨块专门分配给单个 KV 缓存对象。然后，运行时以超页粒度连续写入数据，直到所有巨块都已满。写入完成后，运行时更新受影响的对象元数据和巨平面负载表。

![Refer to caption](imgs/img-006-prefetch.png)

图 12：提议的预取机制。（a）引入预取后对原始计算内核的修改。（b）内核启动顺序和预取队列。（c）预取与计算的重叠。

#### VI-B3 数据预取

FlashAccel 在编程模型中集成了数据预取机制，以利用 SRAM 资源隐藏闪存的高读取延迟。具体来说，FlashAccel 通过程序员可控的接口暴露 SRAM 缓存。程序显式调用 SramPrefetch，它以指向 HBF 中数据的虚拟地址和预取大小作为输入，并返回指向 SRAM 中预取数据的虚拟地址以供后续访问。FlashAccel 还提供 SramRelease，在最后一个消费者完成后释放分配的 SRAM 空间。因此，内核遵循简单的模式：将数据预取到 SRAM，在返回的地址上进行计算，并释放 SRAM 资源。如果数据大于 SRAM 容量，程序应将它们分割成适合 SRAM 的多个较小块，并按顺序处理它们。图 12（a）说明了如何将大型权重矩阵分割成三个块，每个块预取到 SRAM，与激活相乘，并在处理下一个块之前释放。

为了使预取与计算重叠，运行时采用预取感知调度。图 12（b）显示 SramPrefetch 操作从计算图中提取出来，按照计算图的拓扑顺序组织成队列，并与计算内核异步执行。每当 SRAM 缓存容量可用时，运行时就从预取队列头部连续分发预取请求，直到可用的 SRAM 空间耗尽。多个已分发的预取请求可以并发执行。对于每个请求，运行时首先为返回的虚拟地址范围建立页表映射，所有条目最初指向原始数据位置。然后，它尝试从电路芯片内的 SRAM 缓存分配 SRAM 空间，如果没有可用空间，则使用基底芯片上的 SRAM 缓存。一旦分配了 SRAM 空间，运行时就会从 HBF 异步传输请求的数据到 SRAM，与计算内核分离。单个预取请求可以并行访问 HBF 中的多个巨平面。因为请求的数据以超页粒度映射到连续的页表条目，这些访问可以以相同的粒度跨巨平面发出，允许预取操作有效利用 HBF 的带宽。预取不会阻塞依赖的计算内核。在数据预取之前，其页表条目保留原始 HBF 位置。一旦预取完成，运行时将条目重定向到相应的 SRAM 位置。计算内核始终可以通过返回的虚拟地址访问正确的数据。图 10（b）说明了预取期间权重对象生成的页表映射。预取设计允许闪存访问延迟与计算重叠，如图 12（c）所示。

## VII 评估

### VII-A 评估设置

工作负载：表 II 总结了我们评估中使用的四个代表性模型。这些模型涵盖了流行的注意力机制，包括分组查询注意力（GQA，Group-Query Attention）、多头潜在注意力（MLA，Multi-head Latent Attention）[^36]，以及前馈网络（FFN，Feed-Forward Network）变体，包括稠密 FFN 和专家混合（MoE，Mixture-of-Experts）FFN。我们为这些模型应用不同的并行策略，包括张量并行（TP，Tensor Parallelism）、数据并行（DP，Data Parallelism）和专家并行（EP，Expert Parallelism）。所有模型使用 FP16，除了 DeepSeekV3 [^12] 的权重使用 FP8。我们为不同的工作负载设置两种序列长度配置。对于长上下文工作负载，我们推导 LongProc 基准测试 [^45] 中所有任务的平均序列长度，将输入和输出序列长度分别设置为 8.11K 和 2.53K。第二种配置针对具有多轮交互的智能体工作负载。基于 [^40] 中报告的统计数据，我们将平均输入和输出序列长度分别设置为 15K 和 6K。

表 II：模型配置

| 模型 | 注意力 | FFN |
| --- | --- | --- |
| Qwen3-235B [^43] | GQA / DP @ 188KB/token | MoE / EP |
| Qwen3-Coder-480B [^43] | GQA / DP @ 248KB/token | MoE / EP |
| LLaMA3.1-405B [^15] | GQA / TP @ 502KB/token | Dense / TP |
| DeepSeekV3-671B [^12] | MLA / DP @ 70KB/token | MoE / EP |

图 13：不同模型、序列长度和延迟 SLO 下基线、CLI 和 CSI 之间的每 GPU 吞吐量比较。

基线和配置：基线是 DGX-H200 节点 [^31]。一个 DGX-H200 节点包含同一 NVLink 域内的 8 个 H200 GPU，每个具有 900 GB/s 的 NVLink 带宽。每个 H200 GPU 配备 6 个 HBM3e 堆栈 [^28]，总共提供 141GB DRAM 容量和 4.8 TB/s 内存带宽。此基线配置表示为 8 × H200。

我们建模了一个 HBF 堆栈，旨在提供 HBM3e 级别的带宽，同时提供 8 × 更高的容量。表 III 总结了其配置。遵循 Lincoln [^38]，我们基于 XL-Flash [^23] 设计闪存芯片。每个闪存芯片包含 96 个平面，每个平面容量为 256MB。我们从 [^23] 的芯片照片中推导面积参数。为了保守评估，$t_{R}$ 和 $t_{Prog}$ 与 [^23] 中保持相同，即使每个平面的容量减少了 4×。我们将 HBF 集成到 GPU 中，并评估两种 FlashAccel 配置：CSI 和 CLI。CSI 在 H200 的 6 个 HBM 堆栈旁边放置 6 个 HBF 堆栈。CLI 用 HBF 替换 6 个 HBM 堆栈中的 5 个，保留 1 个 HBM 堆栈。由于 HBF 提供更高的容量，存储模型权重需要的 GPU 更少。因此，除了 8 × CSI 和 8 × CLI 配置外，我们还评估了 4 × CSI 和 4 × CLI。

表 III：HBF 配置。

| 阵列芯片 | [0.1ex]SLC 96 字线层，4KB / 页 |
| --- | --- |
|  | [0.1ex]192 页/块，342 块/平面 96 平面（3 巨平面），192 Gb / 芯片 |
|  | [0.1ex]平面面积= 1.43 mm<sup>2</sup>，硅通孔面积 = 12 mm<sup>2</sup>，总面积 = 149 mm<sup>2</sup> |
|  | [0.1ex] $t_{R}=4\,\mu s$, $t_{Prog}=75\,\mu s$ |
| 电路芯片 | [0.1ex]平面外围电路面积 = 1.21 mm<sup>2</sup>，每平面 32KB SRAM（0.050mm<sup>2</sup>） |
|  | [0.1ex] 总面积 = 143 mm<sup>2</sup>（包括硅通孔 12 mm<sup>2</sup> 和其他外围面积 10.17 mm<sup>2</sup>） |
| [0.1ex]基底芯片 | [0.2ex]SRAM 容量 = 8MB |
| HBF 堆栈 | [0.1ex]8 × 闪存芯片 + 1 × 基底芯片 @ 768GB/s |
|  | [0.1ex]总闪存/SRAM 容量 = 192GB / 32MB |

模拟：我们在 LLMCompass [^47] 之上构建了事件驱动模拟器，以建模 FlashAccel 和传统 GPU 上 LLM 推理的延迟。LLMCompass 搜索分块策略以找到 GPU 硬件上高效的 GEMM 映射，并使用 ScaleSim [^34] 估计延迟。我们用 NAND 模拟器扩展它，该模拟器使用平面级时序参数在巨平面粒度上建模巨页访问延迟。我们修改 LLMCompass 的内存模型，通过提供相应的延迟来模拟驻留在闪存和 SRAM 缓存中的数据访问。

### VII-B 评估结果

图 13 显示了在不同模型和序列长度下五种硬件配置在解码阶段的每 GPU 吞吐量。我们使用两个解码延迟服务水平目标（SLO，Service-Level Objective）[^49]，50ms（约 20 tokens/s/用户）和 100ms（约 10 tokens/s/用户）。FlashAccel 缓解了 HBM 在批处理上的容量瓶颈，将吞吐量的限制因素从内存容量转移到延迟预算。由于更大的批处理大小增加了内存受限 FFN 操作的计算强度，这种转变直接提高了解码吞吐量。因此，对于每个配置，我们使用满足 SLO 和内存容量约束的最大批处理大小，并报告相对于基线归一化的每 GPU 吞吐量。例如，对于具有 15K/6K 上下文长度的 LLaMA3.1-405B，每个请求需要 10GB 的 KV 缓存，将 8 × H200 的最大批处理大小限制为 30，而在 50ms SLO 下，8 × CSI 在考虑模型权重的内存占用后可以支持理论批处理大小为 110。

在所有模型、序列长度和 SLO 下，8 × CSI 始终优于基线，通过支持更大的批处理大小提供 2.10× 的平均吞吐量增益。8 × CLI 显示的吞吐量低于 8 × CSI，因为 CLI 架构只有 5 个 HBF 堆栈，导致带宽比 CSI 低 16.7%。在严格的 50ms SLO 下，这种带宽限制导致它在 DeepSeek-V3 模型和 Qwen3-235B 模型上略低于基线。在 100ms SLO 下，宽松的延迟预算允许 CSI 和 CLI 在每步加载更多 KV 缓存并支持更大的批处理大小。因此，8 × CSI 和 8 × CLI 分别实现了比 8 × H200 高 2.49× 和 2.00× 的每 GPU 吞吐量。

我们进一步研究了 GPU 数量更少的配置。对于基于 HBM 的 GPU，4 × H200 设置无法容纳大多数评估模型的权重，因此不进行评估。4 × CLI 和 4 × CSI 都遭受了总带宽降低的影响。对于 LLaMA3.1-405B 和 Qwen3-Coder-480B，仅加载权重就超过 50ms，在 50ms SLO 下没有足够的时间进行 KV 缓存加载和计算。因此，在评估的配置下无法服务这些模型。对于其他模型，有限的带宽和严格的 SLO 限制了批处理大小，导致吞吐量低于 8 × H200 基线。当 SLO 放宽到 100ms 时，每步可以加载更多 KV 缓存，从而实现更大的批处理大小。尽管使用更少的 GPU，FlashAccel 在 LLaMA-405B、Qwen3-235B 和 Qwen3-480B 上每 GPU 吞吐量仍然优于基线。

图 14：扩展到 16 个 GPU 后的每 GPU 吞吐量比较。

图 14 显示了扩展到 16 个 GPU 时的每 GPU 吞吐量。对于基于 HBM 的 GPU，额外的内存容量允许更大的批处理大小。然而，扩展到 16 个 GPU 使通信从 NVLink 移动到 RDMA [^31]，带宽降低约 9×，使 EP 中的全对全通信变得更加昂贵。因此，基线显示出很少的吞吐量改进，在某些情况下甚至下降。尽管 16 × CSI 和 16 × CLI 仍然实现了比 16 × H200 更高的每 GPU 吞吐量，但它们的性能也受到通信的限制。与 8 × CSI 和 8 × CLI 相比，两者都显示出较低的每 GPU 吞吐量。我们还发现，对于 CSI 和 CLI，8 × HBF 基础 GPU 系统比 16 × HBM 基础 GPU 系统提供更高的每 GPU 吞吐量。因为每个基于 HBF 的 GPU 提供更多容量，高互连带宽域内的较小系统可以维持工作负载，从而提高成本效率和每 GPU 吞吐量。

### VII-C 消融研究

图 15：（a）不同配置的延迟分解。（b）不同配置之间的吞吐量比较。

我们对 FlashAccel 中的每项优化进行消融研究。图 15 展示了执行批处理大小为 256 的 Qwen3-235B 模型的 6 种加速器配置的延迟分解。Plain HBF 表示没有任何优化的基于 HBF 的 GPU。我们通过一次从完整的 CSI FlashAccel 设计中禁用一项优化，进一步构建了三个消融变体，即预取、权重布局和 KV 缓存布局。启用所有优化后，FlashAccel 在相同批处理大小下与基于 HBM 的延迟匹配在约 4% 以内。图 15 报告了 100ms SLO 下的吞吐量。相对于 FlashAccel，禁用预取、权重布局和 KV 缓存布局分别使吞吐量降低 55%、7% 和 15%。Plain HBF 遭受 65% 的吞吐量损失，低于基于 HBM 的 GPU。总体而言，这些结果表明所有三项优化都是缩小 HBF 性能差距所必需的。

### VII-D 写入问题

闪存在带宽和耐久性方面都存在写入限制。表 III 显示编程操作的写入延迟（$t_{Prog}$）显著高于读取延迟（$t_{R}$），这限制了 HBF 写入带宽。虽然读取带宽对于 CSI 达到 4.6 TB/s，但峰值写入带宽仅为 245.8 GB/s。耐久性是另一个问题。先前的研究 [^27] [^9] 表明，将保持时间从 3 年减少到 3 天可以将编程/擦除周期（P/E cycles）延长多达 50×。保守地，我们假设减少保持时间可以将耐久性延长多达 10×，将 P/E 周期从 100K 增加到 1M。即便如此，它仍然无法匹配 DRAM 几乎无限的写入耐久性。然而，新注意力机制（如 GQA 和 MLA）的广泛采用减少了与多头注意力（MHA，Multi-head Attention）相比的写入量，使得在闪存中存储 KV 缓存成为可能。在所有评估的配置中，每个基于 HBF 的 GPU 在解码节点每秒最多生成和写入 276MB 的新 KV 缓存（8 × CSI 在 100ms SLO 下运行 Qwen3-480B，1138 tokens/s）。此外，基于智能体工作负载 [^40] 中的输入/输出长度比（即约 2.58:1），每个基于 HBF 的 GPU 从预填充节点每秒写入另外 712MB 的 KV 缓存。总共，每个基于 HBF 的 GPU 每秒写入 988MB 的 KV 缓存，仅需 3.9ms，产生 0.4% 的额外开销。在 5 年部署期内，这相当于 148,570TB 的总 KV 缓存写入。凭借 1152GB 容量和 1M P/E 周期，CSI 提供 1,125,000 TBW，足以用于 KV 缓存存储。

### VII-E 预填充和 KV 缓存重用

图 16：KV 缓存命中率和需要计算的归一化令牌数（归一化至 8 × H200）。

在预填充阶段，即使不构建大批处理大小，每个请求通常也包含足够的令牌以实现高计算强度。在这种情况下，基于 HBM 的 GPU 和基于 HBF 的 GPU 都可以高效处理预填充请求。然而，在多轮交互中，用于预填充的 GPU 需要为每个会话存储先前轮次的 KV 缓存，以便在同一会话的未来轮次中重用它，从而避免对这些缓存令牌的重新计算。更大的容量允许系统减少 KV 缓存驱逐。图 16 报告了使用不同数量的基于 HBM 的 GPU 和基于 HBF 的 GPU 在多轮交互跟踪 [^5] 上测量的 KV 缓存命中率。由于内存容量大，8 × CLI 和 8 × CSI 都可以为所有会话存储 KV 缓存并实现理想的命中率。相比之下，即使我们将基于 HBM 的 GPU 系统扩展到 16 个 GPU，其命中率仍然比基于 HBF 的 GPU 系统低 50%。图 16 还显示，8 × CSI 和 8 × CLI 的更高命中率使需要计算的令牌数量相比 8 × H200 减少了多达 89%，从而提供额外的加速。

### VII-F 能耗和面积分析

图 17：能效比较。

闪存遭受高读取能耗。虽然混合键合可以降低读取功率，但来自真实混合键合闪存原型的测量结果仍然显示读取能耗为 8 pJ/bit [^42]，是 HBM3e（2.99 pJ/bit [^3]）的 2.68×。集成 HBF 后，CSI 和 CLI 架构的总 TDP 分别增加 1.31× 和 1.23×。然而，由于 HBF 的吞吐量优势，我们观察到每焦耳令牌数的改进。图 17 说明了在 100ms SLO 下不同加速器的能效（tokens/J）。平均而言，8 × CSI 和 8 × CLI 分别比 8 × H200 提供 1.93× 和 1.66× 更高的能效。

我们的评估表明，HBF 占据 149mm<sup>2</sup> 的面积，比标准 HBM3e（121mm<sup>2</sup>）大 1.23×。这种开销源于我们基于 [^23] 中设计的保守假设，该设计仅使用 96 个字线层。最近的技术 [^10] 已实现超过 300 个字线层，显著提高了存储密度并减少了给定容量的面积开销。使用具有更多字线层的阵列芯片允许 HBF 实现与 HBM 堆栈相当的面积。即使只有 96 个字线层，我们的 HBF 设计仍然实现了比 HBM3e 高 6.50× 的密度。

## VIII 相关工作

闪存卸载策略：先前的研究 [^37] [^20] [^2] 将模型权重或 KV 缓存卸载到 SSD 以缓解 DRAM 容量瓶颈，从而使 LLM 执行不会出现内存不足故障。然而，这些设计从根本上受到低 SSD 带宽的限制，导致极高的解码延迟，这限制了它们在数据中心部署中的实用性。FlashAccel 通过增加闪存中的平面级并行性并采用专用布局优化来实现高带宽，从而解决了这个问题。

存储内处理加速器：这些加速器 [^26] [^38] [^46] 在闪存内部放置计算单元，以利用其内部带宽进行设备上推理。然而，闪存内部有限的硅面积限制了计算能力，导致低吞吐量。此外，它们不支持在闪存中存储 KV 缓存，使容量挑战未得到解决。FlashAccel 将 HBF 与 GPU 集成以提供高计算能力，并通过 SLC 闪存和系统支持仅追加 KV 缓存写入来实现 KV 缓存存储。

内存内处理加速器：一些研究 [^32] [^16] 使用基于 DRAM 的内存内处理（PIM，Processing-in-Memory）加速注意力执行，该技术提供高内部带宽但计算能力有限。它们主要针对具有低计算强度的 MHA。最近的 MLA 和 GQA 施加了更高的计算需求，PIM 难以维持。此外，PIM 没有解决 DRAM 固有的低密度问题，导致成本高昂。相比之下，FlashAccel 通过闪存提高密度，并通过 GPU 集成支持需要更多计算的注意力机制。

## IX 结论

本工作指出了阻止 HBF 将其容量优势转化为服务吞吐量改进的关键障碍，并通过架构、数据布局和系统软件的协同设计来解决这些问题。FlashAccel 在架构级引入 SRAM 缓存，在系统级引入预取接口，以缓解闪存的高访问延迟。专门的数据布局充分利用权重和 KV 缓存的平面级并行性以提高带宽利用率。HBF 管理层和编程模型解决了异构内存资源的管理和使用问题。实验结果表明，FlashAccel 的 CSI 配置实现了比基于 HBM 的 GPU 高 2.49× 的吞吐量。

## X 致谢

作者感谢在稿件准备期间使用 GPT-5 和 Kimi K2 进行语言润色和语法检查。GPT-5 和 Opus-4 被用于协助代码审查和错误修复。所有研究思路、技术设计和代码逻辑均由作者独立开发。所有 AI 辅助的文本和代码均经作者仔细审查和修订。作者对本稿的内容、方法和实验结果承担全部责任。

## 参考文献

|  | 王欣宇于 2022 年获得中国青岛山东大学计算机科学与技术学院工学学士学位。他目前在中国北京中国科学院大学攻读博士学位。他的研究兴趣包括计算机体系结构、存内计算和深度学习。 |
| --- | --- |

|  | 薛亚龙于中国上海交通大学获得物理学学士学位，目前在中国北京中国科学院大学攻读集成电路科学与工程博士学位。他的研究兴趣包括 AI 加速器架构、存内计算（PIM）、大语言模型推理加速和异构计算系统。 |
| --- | --- |

|  | 孙晓天于 2021 年获得中国北京清华大学电子工程学士学位。他目前在中国北京中国科学院计算技术研究所攻读博士学位。他目前的研究兴趣是在新兴存储设备上加速深度神经网络。 |
| --- | --- |

|  | 张晓宇获得中国北京中国科学院大学博士学位。目前，他是中国科学院计算技术研究所的助理教授。他的研究兴趣包括存内计算架构设计和电子设计自动化。 |
| --- | --- |

|  | 张新疆于 2015 年获得北京航空航天大学自动化科学与电气工程学士学位，并于 2023 年获得北京航空航天大学物理学博士学位。他的研究兴趣包括量子统计、纳米电子学、神经形态计算和存内计算，以及基于异构处理器的计算系统。他目前是中国科学院计算技术研究所的助理研究员。 |
| --- | --- |

|  | 窦春梦于 2009 年获得中国南京南京大学物理学学士学位，并分别于 2011 年和 2014 年获得日本东京东京工业大学电子学和应用物理学硕士和博士学位。2018 年，他加入中国北京中国科学院微电子研究所，目前担任教授。他的研究兴趣包括新兴存储器电路设计、设计-技术协同优化和新兴计算范式。 |
| --- | --- |

|  | 李学齐在中国科学院计算技术研究所（ICT, CAS）孙凝晖教授的指导下获得博士学位。从 2018 年到 2020 年，他还作为联合培养博士生在加州大学圣巴巴拉分校（UCSB）SEAL 实验室接受谢源教授的共同指导。他目前是中国科学院计算技术研究所的副教授。他的研究兴趣包括领域专用 PIM 加速器和面向生命科学的 AI。 |
| --- | --- |

|  | 陈晓明（IEEE 会员）分别于 2009 年和 2014 年获得中国北京清华大学电子工程学士和博士学位。他目前是中国北京中国科学院计算技术研究所的教授。他目前的研究重点是集成电路设计自动化和 PIM 架构。 |
| --- | --- |

[^1]: N. Agrawal, V. Prabhakaran, T. Wobber, J. D. Davis, M. Manasse, and R. Panigrahy (2008) Design tradeoffs for $\{$ ssd $\}$ performance. In 2008 USENIX Annual Technical Conference (USENIX ATC 08), 引用位置：§III-C, §VI-A.

[^2]: K. Alizadeh, S. I. Mirzadeh, D. Belenko, S. Khatamifard, M. Cho, C. C. Del Mundo, M. Rastegari, and M. Farajtabar (2024) Llm in a flash: efficient large language model inference with limited memory. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 12562–12584. 引用位置：§VIII.

[^3]: O. Antepara, Z. Zhao, B. Austin, N. Ding, L. Oliker, N. J. Wright, and S. Williams (2025) Benchmark-driven models for energy analysis and attribution of gpu-accelerated supercomputing. In Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis, pp. 888–904. 引用位置：§VII-F.

[^4]: M. Aubakirova, A. Atallah, C. Clark, J. Summerville, and A. Midha (2026) State of ai: an empirical 100 trillion token study with openrouter. arXiv preprint arXiv:2601.10088. 引用位置：§I.

[^5]: badlogic (2026) Pi-mono. 注：https://github.com/badlogic/pi-monoVersion: main branch, 访问日期 2026-04-15 引用位置：§VII-E.

[^6]: Y. Bai, X. Lv, J. Zhang, H. Lyu, J. Tang, Z. Huang, Z. Du, X. Liu, A. Zeng, L. Hou, Y. Dong, J. Tang, and J. Li (2024) Longbench: a bilingual, multitask benchmark for long context understanding. In Proceedings of the 62nd annual meeting of the association for computational linguistics (volume 1: Long papers), pp. 3119–3137. 引用位置：§I.

[^7]: A. Bhaskar, A. Wettig, T. Gao, Y. Dong, and D. Chen (2025) Cache me if you can: how many kvs do you need for effective long-context lms?. arXiv preprint arXiv:2506.17121. 引用位置：§I.

[^8]: J. Boukhobza, P. Olivier, W. S. Lim, L. Chen, Y. Hsieh, S. Wu, C. Ho, P. Huang, and Y. Chang (2025) A survey on flash-memory storage systems: a host-side perspective. ACM Transactions on Storage 21 (3), pp. 1–59. 引用位置：§I, §III-C.

[^9]: Y. Cai, G. Yalcin, O. Mutlu, E. F. Haratsch, A. Cristal, O. S. Unsal, and K. Mai (2012) Flash correct-and-refresh: retention-aware error management for increased flash memory lifetime. In 2012 IEEE 30th International Conference on Computer Design (ICCD), pp. 94–101. 引用位置：§II-C, §VII-D.

[^10]: W. Cho et al. (2025) A 321-layer 2tb 4b/cell 3d-nand-flash memory with a 75mb/s program throughput. In 2025 IEEE International Solid-State Circuits Conference (ISSCC), Vol. 68, pp. 512–514. 引用位置：§VII-F.

[^11]: T. Dao, D. Fu, S. Ermon, A. Rudra, and C. Ré (2022) Flashattention: fast and memory-efficient exact attention with io-awareness. Advances in neural information processing systems 35, pp. 16344–16359. 引用位置：§V-B.

[^12]: DeepSeek-AI et al. (2025) DeepSeek-v3 technical report. External Links: 2412.19437, [Link](https://arxiv.org/abs/2412.19437) 引用位置：§VII-A, TABLE II.

[^13]: DeepSeek-AI (2025)Day 6: one more thing, deepseek-v3/r1 inference system overview(Website) 注：GitHub repository External Links: [Link](https://github.com/deepseek-ai/open-infra-index/blob/main/202502OpenSourceWeek/day_6_one_more_thing_deepseekV3R1_inference_system_overview.md) 引用位置：§II-C.

[^14]: K. Deshpande, V. Sirdeshmukh, J. B. Mols, L. Jin, E. Hernandez-Cardona, D. Lee, J. Kritz, W. E. Primack, S. Yue, and C. Xing (2025) Multichallenge: a realistic multi-turn conversation evaluation benchmark challenging to frontier llms. In Findings of the Association for Computational Linguistics: ACL 2025, pp. 18632–18702. 引用位置：§I.

[^15]: A. Dubey et al. (2024) The llama 3 herd of models. arXiv preprint arXiv:2407.21783. 引用位置：TABLE II.

[^16]: Z. Fan, G. Gagnon, Z. Liu, and L. Liu (2025) Sparse attention remapping with clustering for efficient llm decoding on pim. External Links: 2505.05772, [Link](https://arxiv.org/abs/2505.05772) 引用位置：§VIII.

[^17]: A. Gupta, Y. Kim, and B. Urgaonkar (2009) DFTL: a flash translation layer employing demand-based selective caching of page-level address mappings. Acm Sigplan Notices 44 (3), pp. 229–240. 引用位置：§VI-A.

[^18]: M. Ha, E. Kim, and H. Kim (2026) H 3: hybrid architecture using high bandwidth memory and high bandwidth flash for cost-efficient llm inference. IEEE Computer Architecture Letters. 引用位置：§I, §IV.

[^19]: P. Hsu, W. Xu, Q. Liu, T. Rosing, and S. Yu (2026) HAVEN: high-bandwidth flash augmented vector engine for large-scale approximate nearest-neighbor search acceleration. arXiv preprint arXiv:2603.01175. 引用位置：§I.

[^20]: Y. Hu, X. Liu, G. Yang, L. Li, K. Zeng, Z. Zhao, S. Chen, L. Zhao, W. Li, and K. Li (2025) TightLLM: maximizing throughput for llm inference via adaptive offloading policy. IEEE Transactions on Computers. 引用位置：§VIII.

[^21]: H. Huang, Z. Wang, J. Zhang, Z. He, C. Wu, J. Xiao, and G. Alonso (2021) Shuhai: a tool for benchmarking high bandwidth memory on fpgas. IEEE Transactions on Computers 71 (5), pp. 1133–1144. 引用位置：§III-A.

[^22]: H. Jun, J. Cho, K. Lee, H. Son, K. Kim, H. Jin, and K. Kim (2017) Hbm (high bandwidth memory) dram technology and architecture. In 2017 IEEE International Memory Workshop (IMW), pp. 1–4. 引用位置：§II-C.

[^23]: T. Kouchi, M. Kakoi, N. Kumazaki, A. Sugahara, A. Imamoto, Y. Kajiyama, Y. Terada, B. Sanad, N. Kanagawa, T. Kodama, R. Fukuda, H. Komai, N. Asaoka, H. Ohnishi, R. Isomura, T. Handa, K. Yamamoto, Y. Ishizaki, Y. Deguchi, A. Okuyama, J. Sato, H. Yabe, H. C. Hsu, and M. Yoshihara (2020) A 128gb 1-bit/cell 96-word-line-layer 3d flash memory to improve the random read latency with tprog= 75 $\mu$ s and tr= 4 $\mu$ s. IEEE Journal of Solid-State Circuits 56 (1), pp. 225–234. 引用位置：§III-A, §VII-A, §VII-F.

[^24]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. Yu, J. Gonzalez, H. Zhang, and I. Stoica (2023) Vllm: easy, fast, and cheap llm serving with pagedattention. See https://vllm./ ai/(accessed 9 August 2023). 引用位置：§I, §II-A, §II-A, §V-B.

[^25]: C. Lee, D. Sim, J. Hwang, and S. Cho (2015) $\{$ f2fs $\}$: A new file system for flash storage. In 13th USENIX Conference on File and Storage Technologies (FAST 15), pp. 273–286. 引用位置：§VI-A.

[^26]: J. Lee, H. Kim, S. Oh, M. Chun, M. Kim, and J. Kim (2025) Aif: accelerating on-device llm inference using in-flash processing. In Proceedings of the 52nd Annual International Symposium on Computer Architecture, pp. 529–543. 引用位置：§I, §II-C, §II-C, §VIII.

[^27]: Y. Luo, Y. Cai, S. Ghose, J. Choi, and O. Mutlu (2015) WARM: improving nand flash memory lifetime with write-hotness aware retention management. In 2015 31st Symposium on Mass Storage Systems and Technologies (MSST), pp. 1–14. 引用位置：§II-C, §VII-D.

[^28]: Micron Technology (2024)HBM3E: powering the future of ai with high-bandwidth memory(Website) 注：访问日期：2026-04-16 External Links: [Link](https://www.micron.com/about/blog/applications/ai/microns-hbm3e-powering-the-future-of-ai-with-high-bandwidth-memory) 引用位置：§VII-A.

[^29]: V. Mohan, T. Siddiqua, S. Gurumurthi, and M. R. Stan (2010) How i learned to stop worrying and love flash endurance. In 2nd Workshop on Hot Topics in Storage and File Systems (HotStorage 10), 引用位置：§II-C.

[^30]: NVIDIA Corporation (2022) NVIDIA h100 gpu. 注：https://resources.nvidia.com/en-us-gpu-resources/h100-datasheet-24306访问日期：2026-04-14 引用位置：§II-B.

[^31]: NVIDIA Corporation (2024) NVIDIA dgx h200 system architecture. 注：https://www.nvidia.com/en-us/data-center/dgx-h200/包含 ConnectX-7 InfiniBand 网络，意味着具备 RDMA 能力 引用位置：§VII-A, §VII-B.

[^32]: J. Park, J. Choi, K. Kyung, M. J. Kim, Y. Kwon, N. S. Kim, and J. H. Ahn (2024) Attacc! unleashing the power of pim for batched transformer-based generative model inference. In Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2, pp. 103–119. 引用位置：§VIII.

[^33]: M. Raab and A. Steger (1998) "Balls into bins"—a simple and tight analysis. In International Workshop on Randomization and Approximation Techniques in Computer Science, pp. 159–170. 引用位置：§III-B.

[^34]: A. Samajdar, Y. Zhu, P. Whatmough, M. Mattina, and T. Krishna (2018) Scale-sim: systolic cnn accelerator simulator. arXiv preprint arXiv:1811.02883. 引用位置：§VII-A.

[^35]: SanDisk (2025)Memory-centric ai: sandisk's high bandwidth flash will redefine ai infrastructure(Website) External Links: [Link](https://www.sandisk.com/company/newsroom/blogs/2025/memory-centric-ai-sandisks-high-bandwidth-flash-will-redefine-ai-infrastructure) 引用位置：§II-C, §IV.

[^36]: Z. Shao, D. Dai, D. Guo, B. Liu, Z. Wang, and H. Xin (2024) Deepseek-v2: a strong, economical, and efficient mixture-of-experts language model. arXiv preprint arXiv:2405.04434. 引用位置：§VII-A.

[^37]: Y. Sheng, L. Zheng, B. Yuan, Z. Li, M. Ryabinin, B. Chen, P. Liang, C. Ré, I. Stoica, and C. Zhang (2023) Flexgen: high-throughput generative inference of large language models with a single gpu. In International Conference on Machine Learning, pp. 31094–31116. 引用位置：§VIII.

[^38]: W. Sun, M. Gao, Z. Li, A. Zhang, I. Y. Chou, J. Zhu, S. Wei, and L. Liu (2025) Lincoln: real-time 50˜ 100b llm inference on consumer devices with lpddr-interfaced, compute-enabled flash memory. In 2025 IEEE International Symposium on High Performance Computer Architecture (HPCA), pp. 1734–1750. 引用位置：§I, §II-C, §II-C, §IV, §VII-A, §VIII.

[^39]: J. Wang, J. Han, X. Wei, S. Shen, D. Zhang, C. Fang, R. Chen, W. Yu, and H. Chen (2025) $\{$ kvcache $\}$ Cache in the wild: characterizing and optimizing $\{$ kvcache $\}$ cache at a large cloud provider. In 2025 USENIX Annual Technical Conference (USENIX ATC 25), pp. 465–482. 引用位置：§II-B.

[^40]: Q. Wang, Z. Tang, Z. Jiang, N. Chen, T. Wang, and B. He (2025) Agenttaxo: dissecting and benchmarking token distribution of llm multi-agent systems. In ICLR 2025 Workshop on Foundation Models in the Wild, 引用位置：§VII-A, §VII-D.

[^41]: S. Williams, A. Waterman, and D. Patterson (2009) Roofline: an insightful visual performance model for multicore architectures. Communications of the ACM 52 (4), pp. 65–76. 引用位置：§II-B.

[^42]: K. Yanagidaira, M. Sako, Y. Hirashima, J. Matsuno, Y. Higashi, Y. Shimizu, A. Imamoto, K. Kawaguchi, K. Tabata, T. Nakano, Y. Ochi, H. Hoshino, T. Hioka, S. Saigusa, H. Date, M. Unno, J. Sato, Y. Kamata, H. Chibvongodze, N. Ojima, H. Sugawara, M. Kano, J. Lee, H. Mizukoshi, R. Yamashita, K. Abe, N. Morozumi, I. Yoon, T. Ariki, J. H. Yuh, K. Htoo, Y. Kato, Y. Watanabe, and T. Kouchi (2025) A 1tb 3b/cell 3d-flash memory with a 29%-improved-energy-efficiency read operation and 4.8 gb/s power-isolated low-tapped-termination i/os. In 2025 IEEE International Solid-State Circuits Conference (ISSCC), Vol. 68, pp. 1–3. 引用位置：§VII-F.

[^43]: A. Yang et al. (2025) Qwen3 technical report. arXiv preprint arXiv:2505.09388. 引用位置：§II-B, TABLE II, TABLE II.

[^44]: S. Yao, J. Zhao, D. Yu, N. Du, I. Shafran, K. R. Narasimhan, and Y. Cao (2022) React: synergizing reasoning and acting in language models. In The eleventh international conference on learning representations, 引用位置：§I.

[^45]: X. Ye, F. Yin, Y. He, J. Zhang, H. Yen, T. Gao, G. Durrett, and D. Chen (2025) LongProc: benchmarking long-context language models on long procedural generation. In Second Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=ruWC5LIMSo) 引用位置：§VII-A.

[^46]: Z. Yu, S. Liang, T. Ma, Y. Cai, Z. Nan, D. Huang, X. Song, Y. Hao, J. Zhang, T. Zhi, Y. Zhao, Z. Du, X. Hu, Q. Guo, and T. Chen (2024) Cambricon-llm: a chiplet-based hybrid architecture for on-device inference of 70b llm. In 2024 57th IEEE/ACM International Symposium on Microarchitecture (MICRO), pp. 1474–1488. 引用位置：§I, §II-C, §II-C, §VIII.

[^47]: H. Zhang, A. Ning, R. B. Prabhakar, and D. Wentzlaff (2024) Llmcompass: enabling efficient hardware design for large language model inference. In 2024 ACM/IEEE 51st Annual International Symposium on Computer Architecture (ISCA), pp. 1080–1096. 引用位置：§VII-A.

[^48]: L. Zheng, L. Yin, Z. Xie, C. Sun, J. Huang, C. H. Yu, S. Cao, C. Kozyrakis, I. Stoica, J. E. Gonzalez, C. W. Barrett, and Y. Sheng (2024) Sglang: efficient execution of structured language model programs. Advances in neural information processing systems 37, pp. 62557–62583. 引用位置：§II-A.

[^49]: Y. Zhong, S. Liu, J. Chen, J. Hu, Y. Zhu, X. Liu, X. Jin, and H. Zhang (2024) $\{$ distserve $\}$: Disaggregating prefill and decoding for goodput-optimized large language model serving. In 18th USENIX Symposium on Operating Systems Design and Implementation (OSDI 24), pp. 193–210. 引用位置：§VII-B.

[^50]: A. Zhou, Y. Zhang, F. Ding, Z. Lian, R. Jin, Y. Yang, Q. Wang, and L. Cao (2024) Research progress of hybrid bonding technology for three-dimensional integration. Microelectronics Reliability 155, pp. 115372. 引用位置：§II-C.
