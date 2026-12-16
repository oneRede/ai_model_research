---
title: "面向单 GPU 容量密集型 LLM 推理的高带宽闪存延迟容忍集成"
sourceTitle: "Latency Tolerant Integration of High-Bandwidth Flash for Capacity-Intensive LLM Inference on a Single GPU"
sourceUrl: "https://arxiv.org/abs/2612.17137"
arxivId: "2612.17137"
sourceAuthor: "Hakam Atassi, Noa Zilberman, Amro Awad"
author: "Hakam Atassi、Noa Zilberman、Amro Awad"
affiliations: ["University of Oxford"]
sourcePublishedAt: "2026-12-10"
publishedAt: "2026-12-10"
type: "论文"
language: "zh-CN"
sourceLanguage: "en"
translationMode: "refined"
translationMethod: "baoyu-url-to-markdown 抓取 abs 页 + arXiv HTML 全文（LaTeXML）经 tools/build_source.js 确定性重建（含 12 张图/12 个图资产、5 张表、2 个代码清单、69 条文献）→ baoyu-translate refined 全文逐译"
translationQuality: "A-"
sourceFigureCount: 12
tags:
  - 高带宽闪存
  - HBF
  - HBM
  - MoE 推理
  - 异构内存
  - 专家迁移
  - 干扰感知调度
  - GPU 体系结构
pipelineRunId: "20261216-arxiv-2612-17137"
pipelineSource: "translate/20261216-arxiv-2612-17137/works-ready/arxiv-2612-17137-translation.md"
---

# 面向单 GPU 容量密集型 LLM 推理的高带宽闪存延迟容忍集成

> 原文：[Latency Tolerant Integration of High-Bandwidth Flash for Capacity-Intensive LLM Inference on a Single GPU](https://arxiv.org/abs/2612.17137)
> 作者：Hakam Atassi、Noa Zilberman、Amro Awad
> 单位：牛津大学（University of Oxford）
> 发布：2026 年 12 月 10 日｜arXiv:2612.17137v1（13 页 PDF，cs.AR；ACM C.1.4, B.3.2）

**译者说明**：本文是一篇计算机体系结构论文，正文 7 节（含致谢）、12 张编号图（每图单一资产）、5 张表、2 个代码清单（Listing 1–2）、69 条参考文献、3 条脚注；无编号行间公式、无算法块、无附录。译文对正文、图注、表注与代码清单说明逐句完整对译；图内英文标注保留原图未替换，表内模型名/产品名保留英文，参考文献保留英文原文与超链接。原文中 `LAUNCH_LIST`、`LAUNCH_DMA` 等方法名与代码标识符保留原样。

## 摘要

大语言模型（LLM）的规模已超出其服务所用 GPU 的内存容量，近期的混合专家（MoE）模型所需内存容量高达最先进 GPU 的 5.8$\times$。虽然高带宽闪存（HBF）凭借达到高带宽内存（HBM）16$\times$ 的密度弥补了这一差距，但其读延迟高出 100-1000$\times$，且带宽更低。先前的工作通过预取来隐藏这一延迟，但 GPU 的计算核心仍会直接访问 HBF，因而受限于其较低的带宽。为此，我们提出 HBFetch，一种异构内存架构：将 MoE 模型的专家存放在 HBF 中，将写密集型数据（例如 KV 缓存）保留在 HBM 中，并在每一层所选专家被使用前不久将其迁移至 HBM。由此，GPU 的计算核心仅从 HBM 读取数据，在获得 HBF 容量的同时享有 HBM 的带宽与延迟。HBFetch 基于如下洞察：MoE 解码器层执行期间会留下足够的空闲 HBM 带宽，可用于迁移下一层的专家。为利用这些空闲带宽，HBFetch 引入两项关键机制：复制列表（copy list），允许由 GPU 触发数据相关的迁移（即无需主机参与），同时维持 HBF 的全部带宽；以及干扰感知的内存调度，最小化迁移写入对 GPU 计算核心内存请求的干扰。因此，HBFetch 使单块 GPU 能够以每秒 15 至 52 个 token 的速度服务规模高达 5.8$\times$ 的模型，解码吞吐量相比后端预取几何平均提升 1.21$\times$，相比朴素复制引擎提升 1.17$\times$，相比经由 PCIe 的专家卸载提升 7.96$\times$。

## 1. 引言

**表 1**：模型占用空间与 GPU 容量对比。

| **模型** | **参数量** | **精度** | **最大** | **权重** | **H200 [^42]** | **B300 [^9]** |
| --- | --- | --- | --- | --- | --- | --- |
|  |  |  | **上下文** | **+ KV** | (131 GiB) | (268 GiB) |
| MiniMax-M2.5 [^38] | 230B | FP8 | 192K | 261 GiB | 2.0$\times$ | 1.0$\times$ |
| GLM-4.7 [^66] | 355B | BF16 | 198K | 739 GiB | 5.6$\times$ | 2.8$\times$ |
| Qwen3.5-397B [^50] | 397B | BF16 | 256K | 759 GiB | 5.8$\times$ | 2.8$\times$ |

大语言模型（LLM）已成为许多现代工作负载的核心组件 [^67]，其中越来越多的负载依赖本地部署来维持延迟、安全性和数据主权保障 [^19]。然而，在当今多步推理基准上领先的模型通常规模达数百至数千 GB [^5]。由于 LLM 推理的算术强度有限，这些工作负载的执行受限于模型参数从内存流出的速率 [^51]，这对 GPU 的内存系统提出了巨大需求 [^15]。为满足这些容量和带宽需求，现代加速器依赖高带宽内存（HBM），每块 GPU 可提供 131 GiB 至 268 GiB 容量以及 4.8 TB/s 至 8 TB/s 带宽 [^42][^9]。尽管如此，混合专家（MoE）模型仍超出单块 GPU 的容量，其权重和键值（KV）缓存所需容量高达最先进 GPU 的 HBM 容量的 5.8$\times$（表 1）。因此，这些模型通常要么以令本地部署难以承受的成本分布到多块 GPU 上 [^39]，要么经由 PCIe 卸载到主机内存 [^64][^69][^26][^58][^56][^68]，后者的带宽受限会显著影响性能。

遗憾的是，这种内存差距不太可能自然弥合。尽管大型 Transformer 模型的参数量每两年增长 410$\times$ [^20][^29][^24]，许多模型即使在降低精度后也已超过单块 GPU 的容量 [^35][^18][^38]，而 AI 加速器的内存容量在同一时期仅增长了 2$\times$ [^20]。这在很大程度上源于更高 HBM 堆叠在良率、功耗和可制造性方面的挑战 [^17]，以及 GPU 裸片有限的边缘长度，后者阻碍了集成更多堆叠 [^46]。

近期来自工业界和学术界的工作通过高带宽闪存（HBF）来应对这一差距。HBF 是一种新兴内存技术，以与 HBM 相同的封装形式堆叠 3D NAND 闪存裸片，每个堆叠可提供高达 16$\times$ 的容量 [^53][^22][^43]。理论上，将 HBF 集成到基于中介层的边缘加速器 [^1][^23] 中，可提供足够的容量和带宽，以在本地高效执行领先的 LLM。然而，HBF 读取的延迟为微秒量级，比 HBM 高出数个数量级 [^22][^45]，而最近发布的 HBF 规范中，其三个速度等级中的两个低于其竞争 HBM 代的带宽 [^11][^31]。尽管传统观点认为 GPU 比 CPU 更能容忍较长的内存延迟 [^61]，近期工作表明，HBF 的延迟会因数据（写后读）冒险导致显著性能下降 [^8]。因此，有效集成 HBF 首先需要隐藏其延迟，先前工作采用两种方式之一：*前端预取*，依赖 GPU 的流式多处理器（SM）将数据从 HBF 复制到性能更高的存储器，如共享内存（SMEM）或 L2 缓存；以及*后端预取*，在 HBF 堆叠内部对数据暂存而不涉及 SM。

前端预取方法（如 FlashAttention-3 [^54]、CUTLASS [^40] 和 Triton [^59] 中的方法）依赖 warp 特化 [^12]：生产者 warp 发出异步的张量内存加速器（TMA）[^14] 拷贝，在使用者 warp 使用之前将数据块暂存到 SMEM 中。然而，由于 SM 发出的每个未完成请求（包括 TMA 拷贝）在数据返回前都会占用昂贵的内存跟踪结构——即未命中状态保持寄存器（MSHR）[^33]——中的一个表项，GPU 无法同时跟踪足够多的在途请求来覆盖 HBF 的多微秒延迟，导致标准配置的 H200 只能维持其在类 DRAM 延迟下所达带宽的 0.32$\times$（第 3 节）。

相比之下，后端预取方法 [^22][^43] 将暂存扩展到 GPU 芯片之外。这虽然在不扩大此类跟踪结构的情况下有效隐藏了 HBF 的延迟，但暴露出第二个限制：带宽。由于预期 HBF 维持的带宽低于 HBM，依赖 HBF 存储模型大部分内容的配置会使大部分参数从较低带宽的设备流出，相比全 HBM 的 GPU 对性能产生负面影响。此外，如我们在第 3 节所示，将六个 HBF 堆叠中的四个替换为 HBM，反直觉地使解码吞吐量*下降* 2.74$\times$ 至 3.23$\times$，尽管峰值带宽提高了 1.57$\times$，因为每增加一个 HBM 堆叠，模型占用空间的绝大部分就被集中到更少的 HBF 堆叠上。

虽然前端预取和后端预取依赖不同技术，但二者都无法在隐藏 HBF 延迟的同时维持高有效带宽。为此，我们提出*中端迁移*，在每一层的专家被使用前不久将其从 HBF 迁移到 HBM，以 HBM 的带宽和延迟提供 HBF 的容量。具体而言，我们发现 LLM 解码器层执行期间会留下足够的空闲 HBM 带宽，可用于在当前层执行时迁移下一层的专家（第 3 节）。由于 HBM 仅作为被迁移专家的临时缓冲区，其大部分容量仍可供写密集型数据结构（如 KV 缓存）使用（第 4.2 节）。然而，现有迁移机制无法有效利用这些空闲带宽。由于每一层的专家是在运行时于 GPU 上选出的，而 GPU 内部的拷贝由主机编程，每次迁移要么产生 19 $\mu$s 至 44 $\mu$s 的主机往返（host round trip），延迟每次迁移的开始，要么由复制内核执行，而后者继承了前端预取的 MSHR 限制。此外，无论哪种情况，迁移都会干扰 SM 的内存请求，尽管理论上空闲带宽充足，却只能勉强隐藏数据移动的开销（第 5.2 节）。

因此，我们提出 HBFetch，一种异构内存架构，完全在 GPU 上将运行时选出的专家从 HBF 迁移到 HBM，同时最小化迁移与正在执行层的干扰。具体来说，我们的洞察是：借助现有的 CUDA 流同步机制（第 2.4 节），我们能够将专家迁移作为正在进行的计算图的一部分发出，仅在存在数据依赖的时刻进行串行化。由此，每次迁移在产生其输入的内核（即路由器）完成后立即开始，消除了现有复制引擎（CE）的主机往返。此外，每次迁移由专用的*迁移引擎*（Migration Engine）执行，既不消耗 SM 的计算资源，也不占用其 MSHR。最后，由于对两个请求流采用统一的调度策略会导致迁移写入破坏 SM 读取的行局部性并迫使频繁的读写切换（turnaround），HBFetch 将二者隔离，并采用干扰感知的调度策略，在最小化迁移开销的同时维持 SM 所观测到的内存性能。

我们在一个具有四个 HBM 堆叠和两个 HBF 堆叠的模拟 H200 上评估 HBFetch。在三个 MoE 模型上，HBFetch 的解码吞吐量相比后端预取几何平均提升 1.21$\times$，相比朴素复制引擎提升 1.17$\times$，相比经由 PCIe 的专家卸载提升 7.96$\times$。因此，HBFetch 使单块 GPU 能够服务所需容量经测试高达 H200 HBM 容量 5.8$\times$ 的模型，允许的上下文可达 256K token。总之，本工作做出以下贡献：

- 我们表明前端预取受限于 GPU 的 MSHR，后端预取受限于 HBF 的带宽，且后者在将 HBF 堆叠替换为 HBM 时会反直觉地*损失*吞吐量（第 3 节）。
- 我们提出 HBFetch，一种异构内存架构，利用空闲 HBM 带宽执行无主机参与且干扰感知的*中端迁移*，解码吞吐量相比后端预取几何平均提升 1.21$\times$，相比朴素复制引擎提升 1.17$\times$（第 4 节和第 5 节）。
- 我们证明，通过消除 SM 对 HBF 的访问，迁移引擎仅用 8 KiB 的直接索引 SRAM 就能维持 HBF 的带宽，而无需原本所需的 107K 个 MSHR 表项（第 4.4 节）。

## 2. 背景

### 2.1. MoE 推理

现代 LLM 采用 MoE 架构 [^55]，其中路由器在每个解码器层为每个用户在运行时从 $N$ 个专家中选出 $K$ 个。由于 $K$ 的范围为 8 到 10，而 $N$ 的范围为 160 到 256 [^38][^66][^50]，每个 token 至多激活一层中 5% 的专家，尽管这些专家占模型容量的 95% 以上。为了在内存受限的 GPU 上容纳大型模型，先前工作利用这种稀疏性，将专家卸载到主机内存并仅经由 PCIe 迁移被激活的专家 [^64][^16]，但受限于 PCIe 相对有限的带宽而付出性能代价。虽然一层的专家在其*路由器*执行之前是未知的，但残差连接使连续层的输入高度相似，从而可以通过将下一层的路由器应用于当前层的输入来预测下一层的专家 [^26][^69]。

### 2.2. 高带宽内存与闪存

许多现代 GPU 依赖 HBM，它使用数千个硅通孔（TSV）和 $\mu$bump 垂直堆叠 8 到 16 个 DRAM 裸片，通过经硅中介层布线的 1024 位至 2048 位总线提供高带宽 [^7][^28]。HBM 堆叠 DRAM，而 HBF 则以相同的封装形式堆叠 3D NAND 闪存裸片，每个堆叠提供 512 GiB 至 1 TiB 的容量，即高达 HBM 堆叠容量的 16$\times$ [^53][^22][^43]。然而，由于闪存读取需要通过长且高电容的位线感应页面，且由于读取重试或多级单元（MLC）方案往往需要多次感应迭代，HBF 的读延迟（$t_{\text{R}}$）为 3 $\mu$s 至 100 $\mu$s [^22][^45]，商用 SLC NAND 闪存为 20 $\mu$s [^22]，而 DRAM 仅为数十纳秒。为弥补这一点，每个闪存裸片被划分为独立的阵列，即*平面*（plane），每个平面每 $t_{\text{R}}$ 返回一页，使制造商能够通过增加每个裸片的平面数来扩展带宽。遗憾的是，由于每个平面需要各自的感应和缓冲电路，每个裸片的平面数受限于面积和设计复杂度 [^57]。因此，最近发布的 HBF 规范中，其三个速度等级中的两个低于其竞争 HBM 代的带宽 [^11][^31]，近期工作也类似地在较低带宽下评估 HBF [^57][^22]。因此，我们假设 $t_{\text{R}}$ 为 4 $\mu$s [^57][^43] 并采用中间速度等级，使每个 HBF 堆叠提供 0.43 TB/s，约为 H200 的 0.8 TB/s HBM3e 堆叠的一半 [^42]。

此外，对闪存页编程的延迟（$t_{\text{PROG}}$）为数百微秒 [^47]，而每个单元在数据变得不可恢复之前仅能承受几千次编程/擦除周期 [^13]。因此，HBF 不适合 KV 缓存等写密集型数据结构，并且与先前工作 [^22][^43] 一样，仅限于存储模型权重等只读数据。

### 2.3. 内存请求跟踪与调度

SM 以 32 B 块（扇区）发出内存请求，这些请求首先被路由到私有的非一致性 L1 缓存，未命中时再路由到拥有对应块的共享 L2 缓存切片 [^30]。为了支持高性能缓存的无锁操作，MSHR 对于处理来自 DRAM 的异步、乱序响应是必要的。此外，为避免因对同一地址的后续请求造成流量放大，MSHR 依赖内容可寻址存储器（CAM），在每次缓存未命中时进行搜索。例如，我们的 H200 模型在每个 L1 缓存中实现 512 项 MSHR，在每个 L2 切片中实现 384 项 MSHR [^30]。然而，一旦该结构饱和，缓存就会*锁死*（locked up）[^33]，在来自内存的未完成读取完成之前无法接受更多请求。

除缓存之外，GPU 内存子系统的性能在很大程度上取决于其请求的调度方式。DRAM 组织为一系列*体*（bank），每个体从一个*行缓冲区*（row buffer）提供请求服务 [^27]。由于*打开*一行的延迟显著高于后续读取，FR-FCFS [^fn1] [^52] 内存控制器旨在通过将访问相同行的请求批量处理来最小化行打开次数。类似地，由于读和写共享通道的数据总线，两者之间每次切换都会产生切换延迟 [^27]。因此，内存通道在具有高行局部性和少量读写切换的流量下效率最高，正如 LLM 推理的以读为主、顺序访问的流量那样。

![Figure 1](imgs/arxiv-2612-17137/fig01.png)

**图 1**：全 HBF GPU 的读带宽与 (a) $t_{\text{R}}$、(b) L1 MSHR 和 (c) L2 MSHR 的关系。

### 2.4. GPU 工作提交与同步

**清单 1**：(a) 复制引擎拷贝与 (b) HBFetch 迁移引擎的方法。

**(a) 复制引擎**

```text
push(OFFSET_IN,   src)
push(OFFSET_OUT,  dst)
push(LINE_LENGTH, bytes)
push(SEMAPHORE,   sem)
push(SEM_PAYLOAD, payload)
push(LAUNCH_DMA,  flags)
```

**(b) HBFetch**

```text
push(LIST_ADDR,   list)
push(SEMAPHORE,   sem)
push(SEM_PAYLOAD, payload)
push(LAUNCH_LIST)
```

GPU 上的工作执行由其驱动程序通过*通道*（channel）编排，每个通道是保存在*pushbuffer* 中的命令队列，按序执行，而 CUDA *流*（stream）映射到 GPU 独立调度的不同通道上 [^10]。为启动内核，驱动程序将其命令排入某个通道的 pushbuffer（位于主机内存中），然后敲响 GPU 上的内存映射 doorbell [^41]。随后，GPU 的*主机接口*通过其 pushbuffer DMA（PBDMA）单元读取 pushbuffer 内容 [^41]，并将每条命令调度到相应的*引擎*（如计算引擎、编解码引擎或复制引擎），之后开始执行。每个高层操作被编码为一系列*方法*（method），每个方法提供一组可能的参数 [^41]。清单 1(a) 展示了为 Hopper GPU 的复制引擎编程的方法调用 [^41]。为在通道之间对工作进行排序，GPU 依赖*信号量*（semaphore）：主机接口在*获取*信号量时挂起依赖通道，一旦某个引擎在完成命令时通过写入其*载荷*（payload）*释放*信号量，就恢复该通道 [^41]。因此，一个引擎上的工作可以等待另一个引擎上工作的完成，而无需主机参与。

GPU 通过*复制引擎*在内存设备之间移动数据，复制引擎是与 GPU 的计算/图形引擎并列的 DMA 单元，通过 GPU 内部交叉开关连接到内存 [^10]。如清单 1(a) 所示，拷贝的源、目的、大小、信号量和载荷分别由驱动程序写入 pushbuffer 的方法设置。由于 SM 不提供在运行时修改这些值的机制 [^25]，拷贝地址由内核计算的数据需要主机往返，其中驱动程序等待内核完成并读回其输出后再入队拷贝。

## 3. 动机

![Figure 2](imgs/arxiv-2612-17137/fig02.png)

**图 2**：容量成比例页面分配下，各 HBM:HBF 配置的解码吞吐量（柱）与有效带宽（线）。

### 3.1. 前端预取

由于 SM 发出的每个未完成加载或 TMA 拷贝在数据返回前都会占用一个 MSHR（第 2.3 节），维持 HBF 的带宽需要足够的 MSHR 来覆盖其带宽延迟积 [^60]，即其在一个 $t_{\text{R}}$ 内交付的数据量。为量化这一限制，我们模拟一个全 HBF 的 H200 执行读密集型 STREAM 基准测试，固定峰值带宽为每个堆叠 0.43 TB/s。图 1(a) 扫描 HBF 的读延迟，表明随着读延迟增长，GPU 无法维持该带宽；在 $t_{\text{R}}$ 为 4 $\mu$s 时，仅维持其在 0.1 $\mu$s 时所达带宽的 0.32$\times$。虽然自然的解决方案是增大 MSHR 数量，但图 1(b) 和 1(c)（将 $t_{\text{R}}$ 固定为 4 $\mu$s）表明，维持 HBF 带宽需要 H200 的 8$\times$ L1 和 16$\times$ L2 MSHR 表项。由于 MSHR 通常实现为在每次未命中时并行搜索的 CAM 结构 [^33]，将其扩展到如此规模会带来显著的面积和能耗开销 [^60]。尽管先前工作探索了实现扩大 MSHR 的替代方案 [^6][^63]，但它们依赖对 L2 缓存等结构的复用，从而在缓存容量和可达带宽之间引入复杂的权衡。因此，我们发现前端方法无法在不对 GPU 内存流水线做出不切实际改动的情况下维持 HBF 带宽。

![Figure 3](imgs/arxiv-2612-17137/fig03.png)

**图 3**：每层 HBM 带宽 (a) 以及空闲带宽与所需迁移量对比 (b)。

### 3.2. 后端预取

虽然后端预取通过在 HBF 堆叠内部暂存数据 [^22][^43] 缓解了前端方法的局限，但它转而受限于 HBF 相对 HBM 较低的带宽。由于 LLM 服务对内存带宽的敏感性 [^15]，此类配置很可能因此遭受显著损失。尽管先前工作提出了在单块 GPU 上结合 HBM 与 HBF 的可能性 [^57][^32][^53]，我们反直觉地发现，在固定内存堆叠数量下这样做（即不采用菊花链（daisy-chain）集成）会*降低*性能。为演示这一权衡，我们在 H200 六个堆叠的所有 HBM:HBF 配置上模拟后端预取，并按每个堆叠的容量比例分配每个模型的页面。我们仅将 0:6 配置作为参考，因为与先前工作 [^57] 一样，必须至少保留一个 HBM 堆叠用于中间数据。图 2 给出了每种配置的解码吞吐量（柱）及有效带宽（线）。当 HBM 堆叠数从零增加到四时，解码吞吐量下降 2.74$\times$ 至 3.23$\times$，尽管 GPU 的峰值带宽提高了 1.57$\times$。这是由于 HBM 与 HBF 堆叠之间的容量差异巨大，使得每增加一个 HBM 堆叠，模型占用空间的绝大部分就被集中到更少的低带宽 HBF 堆叠上，从而降低 GPU 观测到的有效带宽。虽然这种不均衡可以通过基于热度的页面放置来缓解 [^64][^58][^65]，但我们发现平衡带宽所需的 81 GiB 至 240 GiB HBM 要么超过四个 HBM 堆叠提供的 88 GiB，要么将上下文从 349K 限制到仅 6K token。因此，后端预取的最佳现实配置是 1:5，它在所有保留 HBM 堆叠的配置中实现最高的几何平均吞吐量，我们将其作为评估基线（第 5 节）。

### 3.3. 中端迁移

由于两种预取方法都无法以 HBM 的带宽服务模型，我们提出*中端迁移*，在每一层的专家被使用前不久将其从 HBF 迁移到 HBM。由此，SM 从 HBM 访问临时缓冲的专家，尽管 HBM 的容量相对有限，仍提高了 GPU 的有效带宽（$\mathrm{BW}_{\text{eff}}$）。为在最大化 HBM 堆叠数（从而最大化 GPU 有效带宽）的同时满足我们所评估模型的容量需求（表 1），我们假设采用 4:2 的 HBM:HBF 配置，它提供默认 H200 的 8.5$\times$ 容量（在第 5.3 节中扫描）。为迁移这些专家，中端迁移利用正在执行层留下的空闲 HBM 带宽。为测量这一数值，我们在上述 4:2 配置的 H200 上执行每个模型，假设所有请求都由 HBM 服务，记录其 HBM 通道在单个解码器层执行期间的带宽利用率（图 3(a)）。我们观察到，解码器层留下相当大比例的 HBM 带宽空闲，因为归一化和路由等内核传输的数据很少，而其余内核受其 DRAM 访问模式影响仅维持峰值带宽的 69% 至 83%。因此，一层内可迁移的 210 MiB 至 411 MiB 与下一层访问的 108 MiB 至 360 MiB 专家量相当（图 3(b)）。因此，下一层的专家（由当前层的隐藏状态预测，见第 4.2 节）可以在当前层执行时迁移，从而将其大部分传输时间从执行关键路径中隐藏。

**表 2**：HBF-HBM GPU 上的 HBF 延迟隐藏方法。

|  | **前端** **预取** | **后端** **预取** | **中端** **迁移** | **中端** **迁移** |
| --- | --- | --- | --- | --- |
|  | [^12][^54] | [^22][^43] | CE [^10] | HBFetch（本文） |
| 最大有效带宽 | $\boldsymbol{\downarrow}$ | $\boldsymbol{\downarrow}$ | $\boldsymbol{\uparrow}$ | $\boldsymbol{\uparrow}$ |
| **R1** 延迟容忍 | $\boldsymbol{\times}$ 16$\times$ MSHR | $\checkmark$ | $\checkmark$ | $\checkmark$ |
| **R2** 无主机控制 | – | – | $\boldsymbol{\times}$ 主机 | $\checkmark$ |
| **R3** 数据相关拷贝 | – | – | $\boldsymbol{\times}$ 静态 | $\checkmark$ |
| **R4** 低干扰 | – | – | $\boldsymbol{\times}$ | $\checkmark$ |

### 3.4. 现有数据移动机制的局限

为执行这种迁移，GPU 提供两种在内存设备之间移动数据的机制：复制引擎和复制内核（第 2.4 节）。遗憾的是，二者都无法高效地执行所需迁移，主要原因有三。第一，由于 NVIDIA 复制引擎的命令完全由主机发出 [^10]，而每一层的专家由 GPU 上的路由器选出，每次迁移都会产生主机往返，主机在其中等待路由器完成并读回其选择后再发出拷贝。在 PyTorch 中实现该序列并采样 20K 次，我们发现这一往返通常位于执行关键路径上，每层耗时中位数为 25 $\mu$s，范围为 19 $\mu$s 至 44 $\mu$s（图 4），其中位数相当于解码器层 310 $\mu$s 至 721 $\mu$s 执行时间的 3% 至 8%。第二，由于复制内核从 SM 发出迁移，它们经历与前端预取相同的 MSHR 限制，同时还消耗正在执行层的计算资源。第三，无论迁移是由复制引擎还是复制内核发出，由于迁移请求与 SM 争用相同的内存通道，朴素迁移会干扰正在执行层的内存请求，尽管理论上空闲带宽充足，却只能勉强隐藏数据移动的开销（第 5.2 节）。因此，有效的迁移机制必须满足四项要求：

![Figure 4](imgs/arxiv-2612-17137/fig04.png)

**图 4**：数据相关拷贝的主机往返延迟。

- **延迟容忍：** 以较低硬件成本支持在 $t_{\text{R}}$ 为 4 $\mu$s 的情况下维持 HBF 带宽。
- **无主机控制：** 支持异步迁移，同时支持强制串行化操作。
- **数据相关拷贝：** 支持迁移地址在运行时确定的数据。
- **低干扰：** 最小化对正在执行层内存请求的干扰。

表 2 总结了这些要求，表明前端和后端方法都受限于 HBF 的有效带宽，而 CE 无法满足 R2 至 R4。第 4 节描述我们的中端迁移设计如何满足每项要求。

![Figure 5](imgs/arxiv-2612-17137/fig05.png)

**图 5**：(a) 系统概览与 (b) 迁移引擎微架构。

## 4. 设计

### 4.1. 概述

如第 2.4 节所述，NVIDIA CE 由主机通过一组方法进行编程，这些方法将每次复制的*描述符*（即其源、目的和大小）作为立即值携带，而这些值在每一层的路由器执行之前都是未知的（第 3 节）。因此，HBFetch 引入了一个简单的抽象——*复制列表*（copy list），将迁移方法的调度与其描述符的解析解耦。具体而言，HBFetch 迁移的方法（清单 1(b)）只携带一个位于 HBM 中的复制列表地址，一旦该层的专家被选出，某个内核就会把每个待迁移专家的描述符写入其中。因此，主机能够提前将所有迁移排入队列，而执行中的内核在运行时动态解析其描述符。随后，GPU 的主机接口依靠现有的信号量（第 2.4 节）在其描述符写入后触发每个迁移，从而消除了主机往返（host round trip）。

图 5 展示了 HBFetch 的概览（a）及其迁移引擎（Migration Engine）的微架构（b）。由于每个迁移都提前排入队列，主机将每个解码步骤捕获一次为 CUDA 图 [^21][^34]，每个步骤仅通过一次启动 **A** 来调度其命令。在每一层内，一旦某个内核将待暂存的专家描述符写入复制列表（第 4.2 节），主机接口便将该排队的 `LAUNCH_LIST` 命令，连同其信号量的地址与负载（清单 1(b)），分派给迁移引擎 **B**，全程无需涉及主机（**R2**、**R3**，第 4.3 节）。随后，迁移引擎从 HBF 读取每个专家并写入 HBM，而不占用 SM 或其 MSHR（**R1**，第 4.4 节）。迁移完成后，迁移引擎通过将该信号量的负载写入相应地址来释放该信号量 **C**。最后，在到达位于 MoE 内核之前的 `EventWait` 时 **D**，主机接口要么获取该信号量并立即继续，要么挂起该流，直到迁移引擎将其释放。

**清单 2**：用于 HBF 分配及向 HBM 迁移的接口（API）。

```text
// Copy list: written to HBM by a kernel at runtime
struct hbfCopyEntry { void *src, *dst; size_t bytes; };
struct hbfCopyList  { uint32_t n; hbfCopyEntry e[]; };

// Allocate HBF: new
cudaMallocHBF(&w, bytes);

// Migrate from HBF (w) to HBM (buf)
fill_list<<<grid, block, 0, llm_stream>>>(list, w, buf);
cudaEventRecord(ready, llm_stream);
// Migration waits for its copy list
cudaStreamWaitEvent(mig_stream, ready);
hbfCopyListAsync(list, mig_stream);
cudaEventRecord(done, mig_stream);
// MoE kernel waits for the migration
cudaStreamWaitEvent(llm_stream, done);
```

### 4.2. 专家缓存与暂存

**表 3**：各模型在 HBM 与 HBF 间的分配策略。

|  | **HBM**$\times$**4** **(88 GiB)** |  |  | **HBF**$\times$**2** **(1024 GiB)** | **总计**$\times$**6** **(1112 GiB)** |
| --- | --- | --- | --- | --- | --- |
| 模型 | 稠密权重 | KV 缓存 | 专家缓存 | 专家 | （GiB） |
| MiniMax-M2.5 (230B) | 8.4 GiB (9.5%) | 46.7 GiB (53.1%) 192K tok. | 16 GiB (18.2%) | 205.9 GiB (20.1%) | 261.0 |
| GLM-4.7 (355B) | 41.7 GiB (47.4%) | 30.3 GiB (34.4%) 84K tok. | 16 GiB (18.2%) | 625.8 GiB (61.1%) | 697.8 |
| Qwen3.5 (397B) | 31.4 GiB (35.7%) | 7.6 GiB (8.6%) 256K tok. | 16 GiB (18.2%) | 720.0 GiB (70.3%) | 759.0 |

表 3 给出了每个模型在 HBM 与 HBF 间的分配情况。由于每个模型（包括其在 HBM 可容纳的最大上下文长度下的 KV 缓存，即 GLM-4.7 为 84K token，低于其原生 198K）占用 261.0 GiB 至 759.0 GiB，而我们 4:2 配置中的四个 HBM 堆栈仅提供 88 GiB，因此每个模型的大部分必须驻留在 HBF 中。然而，由于 HBM 提供的带宽高于 HBF、延迟低于 HBF，高性能更倾向于让更大比例的访问由 HBM 服务，这使 HBM 成为稀缺而宝贵的资源。因此，我们根据数据被访问的可能性将其分配到 HBM，使其尽管仅持有每个模型 7% 至 27% 的占用空间，却能服务大多数访问。首先，由于模型的稠密权重（例如嵌入层、LM head 和路由器）会被每个 token 访问，我们将其分配在 HBM 中，占用 8.4 GiB 至 41.7 GiB。其次，由于 KV 缓存会被每个 token 读写，而 HBF 有限的写入耐久度将其限制为只读数据（第 2.2 节），我们同样将 KV 缓存分配在 HBM 中。值得注意的是，由于 Qwen3.5-397B 的 KV 头总数最少，它在所评估的模型中支持最大的上下文窗口。最后，由于每个 token 至多访问模型 5% 的专家（第 2.1 节），我们将专家分配在 HBF 中，并在使用前将其迁移到 HBM 中的一个*专家缓存*中。由于 KV 缓存和专家缓存共享稠密权重之后剩余的容量，我们为每个模型分配 16 GiB 的专家缓存，并将其余容量保留给 KV 缓存，并在第 5.3 节中对该划分进行扫描。因此，尽管专家缓存仅持有每个模型专家的一小部分，SM 仍然完全从 HBM 读取。

以对软件透明的方式在内存中迁移数据需要在物理地址空间中移动页面，这因页表更新和 TLB 击落（shootdown）而带来显著开销 [^3]。而在虚拟地址空间中管理数据移动则需要软件追踪动态重定位数据的位置，近期 LLM 推理框架已经为此采用了高效的机制 [^68]。这些框架依靠一个*专家缓存*（由所有 MoE 层共享的、以专家大小为条目的缓冲区），以及一个逐层的*专家表*，将每个被选中的专家 ID 转换为专家缓存中的位置。HBFetch 借用这一组织结构，在 HBM 中分配专家缓存作为每次从 HBF 迁移的目的地，从而使现有的融合 MoE 内核无需修改即可运行。因此，一次专家迁移只更新专家缓存和专家表的内容，无需页表更新或 TLB 击落。此外，由于上述所有结构在启动时每个模型只分配一次，该方案无需主机驱动进行动态内存管理。

![Figure 6](imgs/arxiv-2612-17137/fig06.png)

**图 6**：一个解码层的执行过程。

尽管专家缓存保留了模型中访问最频繁的专家，但其容量有限，无法保证每个被激活的专家都驻留其中，从而导致偶发的专家*未命中*。由于这些未命中的专家只有在层路由器执行之后才能确定，却必须在其后的 MoE 内核执行前驻留在 HBM 中，按需执行迁移会将大部分迁移延迟暴露在执行的关键路径上。为缓解这一点，与先前工作 [^26][^69] 一致，每一层 $i$ 将其自身的路由器 $i$ 以及路由器 $i+1$ 作为单个合并的 GEMM 进行计算（第 2.1 节），在三个模型上均以 77% 至 85% 的平均准确率预测第 $i+1$ 层的专家。通过这种方式，这些专家的迁移能够在第 $i$ 层执行的同时开始，从而从关键路径上消除大部分迁移延迟。因此，每一层的专家由两次迁移进行暂存（图 6）。*预取迁移*暂存预测出的第 $i+1$ 层专家，而*需求迁移*则暂存第 $i$ 层中被选中的专家（这些专家被错误预测且仍未驻留在专家缓存中）。通过专家预测与提前迁移，仅有平均每层 1.1 至 1.8 个由需求迁移暂存的专家（第 5.2 节）会在执行的关键路径上进行迁移。

对于每次*专家未命中*（即某个需求专家或预测专家不在专家缓存中），某个内核会向对应的复制列表追加一个描述符，其源是 HBF 中的该专家，其目的地是专家缓存中执行该层的当前层不需要的、访问最少的条目。由于 HBF 静态地保留每个专家的一份副本，迁移只需覆盖专家缓存条目，无需写回 HBF。此外，由于在 L2 缓存中为迁移来的专家分配空间会驱逐正在执行的层的块，以腾出空间给尚未使用的专家，迁移写入会绕过 L2 缓存：在 L2 命中时使其扇区失效，在 L2 未命中时直接写入 HBM。另外，由于 L1 缓存在连续内核之间会被刷新 [^30][^44]，而某一层的 MoE 内核会等待其迁移完成（第 4.3 节），因此内核在迁移之后绝不会读取到某个专家的陈旧副本[^fn2]。

### 4.3. 设备发起的迁移

通过我们提出的 `LAUNCH_LIST` 方法及其对内存中复制列表的使用，HBFetch 将迁移的调度与运行时其描述符的解析解耦。我们通过 `hbfCopyListAsync`（清单 2）向程序员暴露这一能力，它接受一个指向虚拟内存中复制列表的指针和一个流。由于这些参数与迁移的描述符无关，驱动程序提前将每次调用转换为清单 1(b) 中的方法。此外，由于复制列表在运行时由内核写入，它们通过 `cudaMalloc` 分配在 HBM 中（我们保持该接口不变），而 HBF 中的内存则通过 `cudaMallocHBF` 显式分配。

由于单个流上的命令按序执行，HBFetch 将迁移交给一个专用的*迁移流*，以使其能够与 LLM 推理并行执行（图 6）。在每一层内，路由器首先等待前一层预取迁移完成 **1**。一旦路由器选出该层的专家，*Schedule Demand* 内核便确定后续 MoE 内核所需但尚未缓存的专家，填充复制列表，并在迁移流上调度需求迁移 **2**。类似地，*Schedule Prefetch* 内核确定后续层中已预测但尚未缓存的专家，并调度由其复制列表定义的预取迁移，该迁移在需求迁移之后启动 **3**。最后，MoE 内核等待需求迁移 **4**，并与预取迁移并行执行。

虽然迁移流与*LLM 流*异步地执行迁移，但每个迁移都依赖于填充其复制列表的内核，而每个 MoE 内核的正确性则依赖于其专家在执行前已驻留在专家缓存中。HBFetch 通过现有的 CUDA 事件来表达这两种依赖关系，使用 `cudaEventRecord` 和 `cudaStreamWaitEvent` 分别表示完成与依赖，它们由主机接口的信号量实现（第 2.4 节）。因此，我们在迁移引擎中实现了相同的信号量处理，在完成一次迁移时写入其信号量的负载，使主机接口能够挂起 MoE 内核，直到其专家已驻留。如果某一层没有发生未命中，其需求迁移携带的复制列表为空，在调度后便会迅速完成。

### 4.4. 容忍延迟的迁移引擎

**表 4**：模拟的系统与内存配置。

| **系统** | | **内存** | |
| --- | --- | --- | --- |
| *GPU* | | *HBM* | |
| 型号 | NVIDIA H200 | 容量 | 88 GiB（4 个堆栈） |
| 频率 | 1.98 GHz | 通道 | 64 |
| SM 数 | 132 | 每堆栈带宽 | 0.8 TB/s |
| 每 SM 共享内存 | 228 KiB | 每通道队列 | 256 项 |
| L2 缓存 | 34 MiB | 专家缓存 | 16 GiB |
| PCIe 带宽 | 64 GB/s | | |
| DMA 编程时间 | 25 $\mu$s | | |
| *迁移引擎* | | *HBF* | |
| 块表 | 1024 项 | 容量 | 1024 GiB（2 个堆栈） |
| 块大小 | 4 KiB | 通道 | 32 |
| 回复缓冲区 | 64 KiB | 每堆栈带宽 | 0.43 TB/s |
| 最大突发长度 | 256 条列命令 | 读延迟（$t_{\text{R}}$） | 4 $\mu$s |
| 突发积压 | 64 个请求 | 每通道平面数 | 26 |
| 总线空闲触发 | 8 个 DRAM 周期 | 页面大小 | 4 KiB |
| 最大请求年龄 | 10 $\mu$s | 每通道队列 | 2048 项 |

如第 3 节所述，维持 HBF 的带宽需要追踪足够多的在途请求，以覆盖 HBF 在一个 $t_{\text{R}}$ 内交付的数据量。对于我们配置中的两个 HBF 堆栈，这相当于 107K 个扇区，若由 SM 发出，每个扇区都将占用一个 MSHR 条目。为缓解这一开销，我们的迁移引擎依靠两点设计洞见。首先，我们注意到 MSHR 条目的粒度受其缓存块大小（即 32 B 扇区）约束。由于 SM 从不读取 HBF（第 4.2 节），我们省略了 HBF 通道的 L2 切片，使迁移引擎能够以 4 KiB 块的粒度追踪其请求，这与 HBF 的访问粒度一致，仅需 $\mathrm{BW}_{\text{HBF}}\times t_{\text{R}}/4~\text{KiB}$ 个被追踪请求，将请求数从 107K 减少到 840。其次，我们注意到 MSHR 依赖昂贵的 CAM 结构，这是因为 SM 以任意顺序向缓存发出请求，每个请求为了正确性和性能都需要在所有未完成请求中进行相联搜索（第 2.3 节）。相反，由于迁移引擎完全控制其请求流，它无需相联搜索即可执行合并与请求排序。取而代之的是，每个请求都以其追踪条目的 10 位索引进行标记，其响应会返回该索引[^fn3]，并用它直接查找其 HBM 写入的缓冲目的地。因此，我们引入了*块表*，这是一种直接索引的 SRAM，用 1024 个条目替代 MSHR 所需的 107K 个 CAM 条目，每个条目保存其块的目的地和一个进度计数器（表 4），总共仅占用 8 KiB。

图 5(b) 展示了迁移引擎的其余结构，它们服务于三个目的。首先，每个复制列表必须划分为块。一旦收到 `LAUNCH_LIST` 命令 **1** 并排入队列 **2**，*复制列表取指器*便从其 HBM 读取其描述符 **3**，*块生成器* **4** 将每个描述符划分为 4 KiB 的块，并在块表中为这些块分配条目 **6**。与 CE 一样，地址通过发出通道的页表进行转换 **5**，并且由于一个块从不跨越页面，每个页面只需一次转换，与页面大小无关。其次，迁移必须容忍与 SM 请求的争用。由于其对 HBM 的写入可能为了迁就 SM 请求而被推迟（第 4.5 节），响应在写入 HBM 之前会先排入一个*回复缓冲区* **7** 的队列中，一旦该缓冲区填满，迁移引擎便暂停对 HBF 的读取。最后，为检测迁移的完成，每次写入的确认会递减其命令的未完成写入计数器，一旦该计数器归零，*完成单元* **9** 便释放其信号量（第 4.3 节）。

### 4.5. 感知干扰的调度

由于 SM 完全从 HBM 读取（第 4.2 节），迁移引擎发往 HBF 的读取不会与 SM 的请求争用。相比之下，从 HBF 读取的每个扇区随后都要写入 HBM，在这里迁移引擎的写入会与正在执行的层的读取争用。虽然 HBM 留出了足够的空闲带宽来同时服务两者（第 3 节），但我们发现，两者之间的干扰源于它们的调度方式，而非带宽不足。因此，HBFetch 通过以下三种机制来调度这两个流。

**分离的迁移队列。** 内存控制器从固定大小的调度器窗口中选择请求，优先选择行命中以最大化通道利用率。当迁移请求和 SM 请求共同位于一个共享的 FR-FCFS（First-Ready, First-Come, First-Serve）队列中时，低优先级的迁移请求会占据该窗口的很大一部分，使调度器可用于寻找行命中的 SM 请求变少，从而延迟正在执行的层。在每个 HBM 通道中分离这两个队列可避免这种情况，同时还使每个队列都能针对其自身请求的需求进行优化，迁移写入则在 SM 队列使通道空闲时择机发出。

**行突发（row burst）。** 如果严格优先处理 SM 请求，迁移写入将只能排入每个 HBM 通道的空闲时隙。由于这些时隙短暂且分散，这种做法会引发大量代价高昂的读写切换（turnaround）。因此，我们以最多 256 条列命令为突发发出迁移写入，在此期间，SM 的读取需等待数据总线，但仍可在突发未使用的 bank 中打开其行。因此，一次读写切换可分摊到最多 256 次写入上，而单个 SM 请求的延迟则被限制在单个突发的时长内。

**突发触发。** 由于每次突发都会延迟 SM 请求，突发必须尽量小地影响 SM 的内存吞吐量，同时仍要在下一层开始前推进迁移。因此，当一个通道积压了 64 个就绪的迁移请求且其数据总线已空闲 8 个 DRAM 周期时，或者当最早的迁移请求超过最大年龄时，我们便启动一次突发，以防止每次迁移的最后几次写入被无限期延迟。

通过这些机制，HBFetch 满足了表 2 中的每一项要求，其代价我们在第 5 节进行评估。

## 5. 评估

![Figure 7](imgs/arxiv-2612-17137/fig07.png)

**图 7**：各模型与各系统的解码吞吐量。

### 5.1. 方法

我们使用 Accel-Sim [^30] 评估我们的设计，将其配置为 H200 [^42]，并在内存密集型 vLLM 内核上对照真实 H200 校准至误差 5% 以内，再扩展为建模四个 HBM 堆栈和两个 HBF 堆栈（表 4），其中每个堆栈都直接与 GPU 接口（即不使用菊花链（daisy-chain）连接）。我们采集 MiniMax-M2.5、GLM-4.7 和 Qwen3.5-397B 在其原生精度（MiniMax-M2.5 为 FP8，GLM-4.7 和 Qwen3.5-397B 为 BF16）下运行于 vLLM [^34] 的轨迹，并在批大小为 1、上下文为 64K token 的条件下评估解码，二者均在第 5.2 节中扫描。除非另有说明，我们假设 16 GiB 专家缓存，即为每个模型保留 64K token 上下文的最大 2 的幂容量（表 3），并根据从 32 篇英文维基百科文章 [^62] 中采样的 128K token（覆盖地理、科学、历史和艺术领域）推导其命中率（24% 至 39%）和专家预测准确率（77% 至 85%），在这两类样本上二者的变化分别不超过 2.5 和 0.7 个百分点。

我们将我们的设计与五个基线进行比较。通过 TMA 进行的前端预取和遵循 H3 [^22] 的后端预取采用 1:5 的 HBM:HBF 配置，第 3 节指出这是后端预取最现实的最优配置（图 2）；其中后端预取假设每个 HBF 堆栈的基础裸片完全隐藏 $t_{\text{R}}$，并提供该堆栈 0.43 TB/s 的持续带宽。SM Copy 和 CE 共享我们的 4:2 HBM:HBF 配置、专家缓存和预测器，分别通过复制内核以及通过假设主机往返（host round trip）为 25 $\mu$s 的 CE（图 4）迁移专家，其中 CE 与 SM 共享每个 HBM 通道的 FR-FCFS 队列。最后，我们在真实 H200 上使用 SGLang Paged Experts [^68] 测量通过 PCIe 的专家卸载，其专家缓存由 SGLang 运行时自动设置为 70-106 GiB。由于后端预取是集成 HBF 的主流方法 [^22][^43]，也是我们所评估的先前工作中最强的方法，因此我们报告的所有吞吐量都归一化到 1:5 配置下后端预取的吞吐量。在每次扫描中，该参考点共享所评估点的批大小和上下文，并保留表 4 中的默认 HBF 参数。

### 5.2. 实验结果

图 7 展示了三个模型下各系统的解码吞吐量（第 5.1 节），其归一化到后端预取的吞吐量（柱状），以及以每秒 token 数表示的绝对吞吐量（折线）。我们首先观察到，前端预取的吞吐量几何平均仅为后端预取的 0.12$\times$，因为 SM 直接读取 HBF，将其高延迟暴露给 SM 的内存跟踪结构，从而严重限制了内存吞吐量。有趣的是，我们的主机卸载基线 SGLang 与前端预取表现相当，尽管通过 128 GB/s 双向 PCIe 链路（64 GB/s 读带宽）从主机内存迁移专家，其吞吐量达到后端预取的 0.15$\times$，而该带宽比前端预取的五个 HBF 堆栈低 34$\times$。例外是 MiniMax-M2.5，其偏斜的专家复用减少了迁移流量，使 SGLang 的吞吐量提升至 0.29$\times$。相比之下，SM Copy 共享我们的 4:2 HBM:HBF 配置，但通过 SM 而非我们的 Migration Engine 迁移专家。因此，其复制内核仍然暴露于相同的跟踪结构，吞吐量被限制在后端预取的 0.55$\times$。不过，由于按照我们的分配策略（第 4.2 节）KV 缓存和其他性能关键数据驻留在 HBM 中，SM Copy 仍以 4.64$\times$ 优于前端预取。总体而言，我们发现，如果高容量、高带宽内存的延迟暴露给 SM，将其集成到 GPU 中几乎带不来收益。

![Figure 8](imgs/arxiv-2612-17137/fig08.png)

**图 8**：各调度方法的层时间（柱状）与有效带宽（折线）。

相比之下，后端预取和 CE 都能有效地向 SM 隐藏 HBF 延迟，其中 CE 达到后端预取吞吐量的几何平均 1.03$\times$。然而，后端预取仍受图 2 中两种效应的限制。第一，HBF 相对 HBM 的较低带宽会因 LLM 执行的算术强度低而降低吞吐量。第二，后端预取的 1:5 配置中 HBM 与 HBF 的容量不均衡，导致从 HBM 处理的请求数量不成比例地少，因为大部分数据分配在容量更大的 HBF 堆栈上。同时，CE 迁移数据的方式与 HBFetch 类似，但在每次数据依赖的迁移前都会产生 25 $\mu$s 的主机往返，相当于一个解码器层的 3% 至 8%，既延迟了每次预取迁移的开始，也延迟了需求未命中时计算的开始。再加上其迁移请求与 SM 请求之间的干扰（我们在图 8 中对此进行了细分），CE 尽管最大理论带宽更高，平均而言相对后端预取几乎没有增益。CE 在 MiniMax-M2.5 和 Qwen3.5-397B 上以 1.10$\times$ 至 1.11$\times$ 优于后端预取，但在 GLM-4.7 上仅达到 0.89$\times$，后者每层迁移的专家最多，因而受到的干扰最大。

最后，我们的设计弥补了 CE 损失的性能，将解码吞吐量相对后端预取、CE 和 SGLang 分别以几何平均 1.21$\times$、1.17$\times$ 和 7.96$\times$ 提升。这主要归功于我们设计的两个特性。第一，由于迁移在 GPU 上触发，每次迁移在其专家确定后立即开始，从而最大化其可用的带宽余量。第二，我们的干扰感知调度器防止迁移拖慢正在执行的层，如图 8 所示。

**表 5**：每个解码器层的 HBM 命令数（百万）。

| **模型** | **系统** | **SM（ACT+PRE）** | **Mig.（ACT+PRE）** | **切换** |
| --- | --- | --- | --- | --- |
| MiniMax-M2.5 | 4:2（无迁移） | 1.80 | 0.00 | 0.000 |
| MiniMax-M2.5 | HBFetch（无调度） | 1.94 | 0.43 | 0.063 |
| MiniMax-M2.5 | HBFetch | 1.82 | 0.25 | 0.021 |
| GLM-4.7 | 4:2（无迁移） | 4.84 | 0.00 | 0.000 |
| GLM-4.7 | HBFetch（无调度） | 5.39 | 1.64 | 0.289 |
| GLM-4.7 | HBFetch | 4.96 | 1.05 | 0.082 |
| Qwen3.5-397B | 4:2（无迁移） | 1.26 | 0.00 | 0.002 |
| Qwen3.5-397B | HBFetch（无调度） | 1.55 | 0.87 | 0.128 |
| Qwen3.5-397B | HBFetch | 1.29 | 0.44 | 0.023 |

![Figure 9](imgs/arxiv-2612-17137/fig09.png)

**图 9**：解码吞吐量随批大小与上下文的变化。

![Figure 10](imgs/arxiv-2612-17137/fig10.png)

**图 10**：跨 HBF $t_{\text{R}}$ 与带宽的吞吐量。

图 8 通过每次测量逐步启用设计中的一个特性，拆解了我们低干扰、无主机数据迁移的性能。由于每个 token 激活的专家中已有 24% 至 39% 驻留在专家缓存中，因此每个 token 每层仅通过需求迁移迁移 1.1 至 1.8 个专家（16 MiB 至 49 MiB），此外还通过预取迁移迁移 5.0 至 7.1 个预测专家（67 MiB 至 276 MiB）。我们从该实验得出三点观察。第一，使用由主机编程的 CE 将迁移与计算重叠（+CE Overlap）仅消除串行迁移代价的几何平均 25%，将层时间从后端预取的 1.08$\times$ 降低到 0.97$\times$。第二，我们的干扰感知调度器（+Scheduler）进一步将层时间降低到 0.87$\times$；如表 5 所示，这主要归因于更少的读写切换（turnaround）以及 SM 请求恢复了行局部性，因为两个流不再共享调度窗口。最后，消除主机往返（+No host RTT）将层时间降低到 0.83$\times$，分别比串行迁移和 CE 低 23% 和 15%，表明 HBFetch 有效缓解了 HBF 到 HBM 迁移的约束。

表 5 表明，我们的调度器使 SM 的行激活与预充电次数保持在无迁移情况下 3% 以内，而不使用调度时最多增加 23%，同时将迁移的这些次数降低 1.57$\times$ 至 1.98$\times$，并将读写切换降低 2.98$\times$ 至 5.55$\times$。

图 10(a) 在固定总上下文为 64K token 的条件下扫描批大小。由于批中每个用户将其 token 路由到各自的专家，增大批大小会提高每层激活的不同专家数量，从而增大中端方法的预取迁移和需求迁移的规模。相比之下，由于后端预取原地从 HBF 读取专家，更大的激活专家集合只会延长每层的执行而不产生任何迁移。因此，中端方法相对后端预取的优势随批大小增长而缩小，我们的设计在每个批大小下都比 CE 高 1.04$\times$ 至 1.27$\times$。所以，在迁移需求最大的 GLM-4.7 和 Qwen3.5-397B 上，后端预取分别在批为 2 时以 1.17$\times$ 和 1.10$\times$、在批为 4 时以 1.42$\times$ 和 1.28$\times$ 超过我们的设计；而在三个模型中专家最小的 MiniMax-M2.5 上，我们的设计在每个批大小下仍以 1.17$\times$ 至 1.33$\times$ 优于后端预取。

图 10(b) 则扫描单个用户的上下文，从 2K 到 128K token。由于我们的分配策略将 KV 缓存保留在 HBM 中（第 4.2 节），而后端预取将其 1:5 配置中的大部分 KV 缓存放在 HBF 堆栈上，因此中端方法的优势随上下文增大而扩大：我们的设计在 2K token 时达到后端预取吞吐量的 0.96$\times$ 至 1.13$\times$，在 128K token 时达到 1.18$\times$ 至 1.47$\times$，而 CE 在 2K 时为 0.78$\times$ 至 1.03$\times$，在 128K 时为 0.93$\times$ 至 1.28$\times$。

### 5.3. 消融实验

我们注意到，考虑到潜在的研究创新或制造挑战，符合 OCP 规范的 HBF 性能可能会发生变化。为此，图 10 在一系列 HBF 延迟和带宽下将我们的设计与基线进行比较。在延迟扫描中，我们随 $t_{\text{R}}$ 缩放平面数量和块表条目数以保持带宽固定，由此得出两点观察。第一，由于每种设计都在访问 HBF 数据之前将其暂存到性能更高的内存中——要么是 HBF 基础裸片的 SRAM（后端预取），要么是 HBM（CE 和我们的设计）——因此没有任何设计在任何延迟下出现吞吐量的骤降。第二，后端预取的吞吐量保持恒定，而我们的设计从 4 $\mu$s 到 50 $\mu$s 最多下降 11%，相比之下 CE 下降 13% 至 17%，因为需求未命中会将 $t_{\text{R}}$ 暴露到关键路径上，路由器与其 MoE 层之间的计算极少，无法将其隐藏。尽管如此，我们的设计在所有延迟下仍以 1.05$\times$ 至 1.28$\times$ 优于所有替代方案。

在带宽扫描中，我们发现我们的设计在 HBF 带宽足够高以便快速将专家迁移到 HBM、但又足够低以便迁移到 HBM 仍具有足够收益来证明迁移代价合理时表现最佳。例如，在 HBF 带宽为 HBM 的 0.125$\times$ 时，两个 HBF 堆栈仅提供 197 GB/s，导致迁移持续时间为 444 $\mu$s 至 1737 $\mu$s，即无迁移时一个层执行时间的 1.62$\times$ 至 3.22$\times$。因此，这种迁移低效程度远超减少干扰和消除主机往返所带来的收益，我们的设计与 CE 表现相当，同时仍以 2.03$\times$ 至 2.96$\times$ 优于后端预取。在 1.0$\times$ 时，主机往返和干扰再次主导迁移代价，我们的设计以 1.21$\times$ 至 1.28$\times$ 优于 CE。然而，两种设计都被后端预取超过，就我们的设计而言为 1.27$\times$ 至 1.60$\times$，因为后端预取的 SM 以 HBM 的带宽读取专家，且不产生任何迁移。

![Figure 11](imgs/arxiv-2612-17137/fig11.png)

**图 11**：跨 HBM:HBF 配置的吞吐量。

在每种配置均固定 16 GiB 专家缓存的情况下，图 11 表明 4:2 是能容纳全部三个模型的最佳 HBM:HBF 配置。HBM 堆栈较少的配置受限于 HBM 带宽，因为每移除一个 HBM 堆栈，SM 可用的带宽和 Migration Engine 可用的写带宽都会降低。因此，3:3 配置相对 4:2 将吞吐量降低 1.06$\times$ 至 1.23$\times$。反之，5:1 配置受限于 HBF 带宽，因为其单个 HBF 堆栈将迁移可用的读带宽减半，相对 4:2 将吞吐量降低 1.04$\times$ 至 1.55$\times$，同时其 622 GiB 额外容量也无法容纳 GLM-4.7 或 Qwen3.5-397B。

图 12 展示了我们的设计对专家缓存大小的敏感性，表明将专家缓存从 8 GiB 增加到支持 64K 上下文的最大尺寸可将吞吐量提高 1.03$\times$ 至 1.21$\times$（图 12(a)），因为每层必须迁移的专家更少，使每层迁移的数据量减少 9% 至 61%（图 12(c)）。具体而言，由于 MiniMax-M2.5 和 Qwen3.5-397B 支持的上下文最多分别为 192K 和 256K token，它们的专家缓存可以分别增加到 32 GiB 和 48 GiB 而不降低其最大上下文（图 12(b)）。超过这一点后，专家缓存转而与 KV 缓存争夺 HBM 容量，因此 64 GiB 专家缓存可将 MiniMax-M2.5 的吞吐量再提高 3%，同时将其最大上下文从 192K 降低到 64K token。同时，由于 GLM-4.7 的稠密权重占用 41.7 GiB HBM，其专家缓存大小的任何增加都会降低其最大上下文：从 8 GiB 缓存的 107K token 降至 32 GiB 缓存的 40K token。

![Figure 12](imgs/arxiv-2612-17137/fig12.png)

**图 12**：吞吐量、最大上下文与迁移随专家缓存大小的变化。

## 6. 相关工作

**专家卸载：** 先前工作通过在 PCIe 上将模型参数卸载到主机 DRAM 或 SSD，在内存受限的 GPU 上运行大型基于 MoE 的 LLM。Eliseev 和 Mazur [^16] 投机执行路由器以预测专家激活，将专家迁移与当前层的执行重叠；而 Pre-Gated MoE [^26] 修改模型架构，使第<sub>*i+1*</sub>层的专家路由发生在第<sub>*i*</sub>层，从而消除错误预测。AdapMoE [^69] 和 Apex-MoE [^58] 则通过调整激活专家数量或用低精度版本替换低重要性专家来减少通信量。HBFetch 沿用先前工作的预测驱动暂存思路，但将专家从封装内 HBF 迁移到 HBM，无需主机参与。

**GPU 中的 HBF 集成：** Ma 和 Patterson [^36] 将 HBF 定位为扩展 LLM 推理的一个有前景的方向，并指出其高读延迟和低写耐久性是其首要挑战。Atassi 等人 [^8] 证明，由于延迟，直接集成 HBF 会产生显著开销，同时也证明了 HBF 与 HBM 之间迁移的可行性。H3 [^22] 通过菊花链（daisy-chain）的裸片间（D2D）链路集成 HBM 和 HBF，将 HBF 内容预取到延迟隐藏缓冲区，同时将写密集型结构放置在 HBM 中；FLINT [^43] 在此基础上，通过内置的页缓冲区和缓存来管理 HBF 的大访问粒度。最后，HyPAIC [^23] 将 HBF 与 LPDDR 配对，通过延迟隐藏缓冲区直接从 HBF 提供模型权重，其运行时根据专家预测预先填充这些缓冲区。

**GPU 数据移动引擎：** GPUDirect Async [^2] 和 IBGDA [^37] 使 GPU 能够通过基于 MMIO 的设备门铃和 GPU 上的命令队列访问 NIC 而无需主机参与；BaM [^49] 将其扩展到对 NVMe 设备的细粒度访问，依赖 SSD 的 DMA 引擎执行数据移动。相比之下，T3 [^48] 无需主机即可触发设备上的 DMA 引擎，以将集合通信与计算重叠，但要求每个 DMA 请求的地址事先固定，而 HBFetch 假设地址本身依赖于数据。

## 7. 结论

在本工作中，我们研究了将 HBF 集成到 GPU 内存系统中以用于 MoE 推理，发现前端预取无法跟踪足够多的在途请求来覆盖 HBF 的延迟，而后端预取则从带宽较低的 HBF 堆栈提供大部分字节。为此，我们提出 HBFetch，一种异构内存架构，在运行时选定的专家即将被使用之前将其暂存到 HBM 中，无需主机参与，也不干扰正在执行的层。HBFetch 将解码吞吐量相对后端预取、朴素复制引擎和通过 PCIe 的专家卸载分别以几何平均 1.21$\times$、1.17$\times$ 和 7.96$\times$ 提升，使单个 GPU 能够服务需要高达 H200 HBM 容量 5.8$\times$ 的模型。

## 致谢

本工作由 Advanced Research + Invention Agency（ARIA）通过项目代码 NACB-PR01-P04 资助。生成式 AI 工具协助了文本编辑和绘图脚本的编写；所有思想和结果均属于作者本人。

## 参考文献

[^1]: **[1]** Advanced Micro Devices, Inc. [n. d.]. *AMD Ushers in a New Era of PC Gaming With Radeon R9 and R7 300 Series Graphics Line-Up Including World’s First Graphics Family With Revolutionary HBM Technology*. [https://ir.amd.com/news-events/press-releases/detail/619/amd-ushers-in-a-new-era-of-pc-gaming-with-radeontm-r9-and-r7-300-series-graphics-line-up-including-worlds-first-graphics-family-with-revolutionary-hbm-technology](https://ir.amd.com/news-events/press-releases/detail/619/amd-ushers-in-a-new-era-of-pc-gaming-with-radeontm-r9-and-r7-300-series-graphics-line-up-including-worlds-first-graphics-family-with-revolutionary-hbm-technology) Press release.

[^2]: **[2]** Elena Agostini, Davide Rossetti, and Sreeram Potluri. 2018. GPUDirect Async: Exploring GPU Synchronous Communication Techniques for InfiniBand Clusters. *J. Parallel and Distrib. Comput.* 114 (2018), 28–45. [https://doi.org/10.1016/j.jpdc.2017.12.007](https://doi.org/10.1016/j.jpdc.2017.12.007)

[^3]: **[3]** Nadav Amit. 2017. Optimizing the TLB Shootdown Algorithm with Page Access Tracking. In *2017 USENIX Annual Technical Conference (USENIX ATC 17)*. USENIX Association, Santa Clara, CA, 27–39. [https://www.usenix.org/conference/atc17/technical-sessions/presentation/amit](https://www.usenix.org/conference/atc17/technical-sessions/presentation/amit)

[^4]: **[4]** Arm Ltd. 2023. *AMBA AXI Protocol Specification*. Arm Ltd.

[^5]: **[5]** Artificial Analysis. 2026. LLM Leaderboard: Comparison of AI Models by Intelligence, Price, Performance and Speed (Open Weights). [https://artificialanalysis.ai/leaderboards/models?weights=open](https://artificialanalysis.ai/leaderboards/models?weights=open).  Accessed: December 10, 2026.

[^6]: **[6]** Mikhail Asiatici and Paolo Ienne. 2021. Request, Coalesce, Serve, and Forget: Miss-Optimized Memory Systems for Bandwidth-Bound Cache-Unfriendly Applications on FPGAs. *ACM Transactions on Reconfigurable Technology and Systems* 15, 2 (2021), 1–33. [https://doi.org/10.1145/3466823](https://doi.org/10.1145/3466823)

[^7]: **[7]** Kazi Asifuzzaman, Mohamed Abuelala, Mohamed Hassan, and Francisco J Cazorla. 2021. Demystifying the Characteristics of High Bandwidth Memory for Real-Time Systems. In *2021 IEEE/ACM International Conference On Computer Aided Design (ICCAD)*. 1–9. [https://doi.org/10.1109/ICCAD51958.2021.9643473](https://doi.org/10.1109/ICCAD51958.2021.9643473)

[^8]: **[8]** Hakam Atassi, Noa Zilberman, and Amro Awad. 2026. Hardware-Managed Heterogeneous High-Bandwidth Memory and Flash in LLM Inference Systems. *IEEE Computer Architecture Letters* 25, 2 (2026), 371–374. [https://doi.org/10.1109/LCA.2026.3723326](https://doi.org/10.1109/LCA.2026.3723326)

[^9]: **[9]** Kyle Aubrey and Nick Stam. 2025. *Inside NVIDIA Blackwell Ultra: The Chip Powering the AI Factory Era*. [https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era/](https://developer.nvidia.com/blog/inside-nvidia-blackwell-ultra-the-chip-powering-the-ai-factory-era/) NVIDIA Technical Blog.

[^10]: **[10]** Joshua Bakita and James H. Anderson. 2024. Demystifying NVIDIA GPU Internals to Enable Reliable GPU Management. In *Proceedings of the 30th IEEE Real-Time and Embedded Technology and Applications Symposium (RTAS)*. 294–305. [https://doi.org/10.1109/RTAS61025.2024.00031](https://doi.org/10.1109/RTAS61025.2024.00031)

[^11]: **[11]** Chinnakrishnan Ballapuram and Dongsop Lee. 2026. *High Bandwidth Flash (HBF) High-Level Base Die Specification*. Open Compute Project. [https://www.opencompute.org/documents/ocp-hbf-architecture-specification-v0-7-0-final-pdf/](https://www.opencompute.org/documents/ocp-hbf-architecture-specification-v0-7-0-final-pdf/) OCP Specification, version 0.7.0, Sandisk and SK hynix.

[^12]: **[12]** Michael Bauer, Henry Cook, and Brucek Khailany. 2011. CudaDMA: Optimizing GPU Memory Bandwidth via Warp Specialization. In *Proceedings of the International Conference for High Performance Computing, Networking, Storage and Analysis (SC)* (Seattle, WA, USA). Association for Computing Machinery, Article 12. [https://doi.org/10.1145/2063384.2063400](https://doi.org/10.1145/2063384.2063400)

[^13]: **[13]** Yu Cai, Saugata Ghose, Erich F. Haratsch, Yixin Luo, and Onur Mutlu. 2017. Error Characterization, Mitigation, and Recovery in Flash-Memory-Based Solid-State Drives. *Proc. IEEE* 105, 9 (2017), 1666–1704. [https://doi.org/10.1109/JPROC.2017.2713127](https://doi.org/10.1109/JPROC.2017.2713127)

[^14]: **[14]** Jack Choquette. 2023. NVIDIA Hopper H100 GPU: Scaling Performance. *IEEE Micro* 43, 3 (2023), 9–17. [https://doi.org/10.1109/MM.2023.3256796](https://doi.org/10.1109/MM.2023.3256796)

[^15]: **[15]** Michael Davies, Neal Crago, Karthikeyan Sankaralingam, and Christos Kozyrakis. 2025. LIMINAL: Exploring The Frontiers of LLM Decode Performance.  arXiv:2507.14397 [cs.AR] [https://arxiv.org/abs/2507.14397](https://arxiv.org/abs/2507.14397)

[^16]: **[16]** Artyom Eliseev and Denis Mazur. 2023. Fast Inference of Mixture-of-Experts Language Models with Offloading. arXiv:2312.17238.

[^17]: **[17]** Amin Farmahini-Farahani, Sudhanva Gurumurthi, Gabriel Loh, and Michael Ignatowski. 2018. Challenges of High-Capacity DRAM Stacks and Potential Directions. In *Proceedings of the Workshop on Memory Centric High Performance Computing* (Dallas, TX, USA) *(MCHPC’18)*. Association for Computing Machinery, New York, NY, USA, 4–13. [https://doi.org/10.1145/3286475.3286484](https://doi.org/10.1145/3286475.3286484)

[^18]: **[18]** Elias Frantar, Saleh Ashkboos, Torsten Hoefler, and Dan Alistarh. 2023. GPTQ: Accurate Post-Training Quantization for Generative Pre-trained Transformers. In *International Conference on Learning Representations (ICLR)*.

[^19]: **[19]** Othmane Friha, Mohamed Amine Ferrag, Burak Kantarci, Burak Cakmak, Arda Ozgun, and Nassira Ghoualmi-Zine. 2024. LLM-Based Edge Intelligence: A Comprehensive Survey on Architectures, Applications, Security and Trustworthiness. *IEEE Open Journal of the Communications Society* 5 (2024), 5799–5856.

[^20]: **[20]** Amir Gholami, Zhewei Yao, Sehoon Kim, Coleman Hooper, Michael W. Mahoney, and Kurt Keutzer. 2024. AI and Memory Wall. *IEEE Micro* 44, 3 (2024), 33–39.

[^21]: **[21]** Alan Gray. 2019. Getting Started with CUDA Graphs. NVIDIA Technical Blog. [https://developer.nvidia.com/blog/cuda-graphs/](https://developer.nvidia.com/blog/cuda-graphs/)

[^22]: **[22]** Minho Ha, Euiseok Kim, and Hoshik Kim. 2026a. H3: Hybrid Architecture Using High Bandwidth Memory and High Bandwidth Flash for Cost-Efficient LLM Inference . *IEEE Computer Architecture Letters* 25, 01 (Jan. 2026), 49–52. [https://doi.org/10.1109/LCA.2026.3660969](https://doi.org/10.1109/LCA.2026.3660969)

[^23]: **[23]** Minho Ha, Myunghyun Rhee, Euiseok Kim, and Hoshik Kim. 2026b. HyPAIC: Personal AI Computer with High Bandwidth Flash for High Performance Trillion-Parameter LLM Inference.  arXiv:2611.04144 [cs.AR] [https://arxiv.org/abs/2611.04144](https://arxiv.org/abs/2611.04144)

[^24]: **[24]** Jordan Hoffmann, Sebastian Borgeaud, Arthur Mensch, Elena Buchatskaya, Trevor Cai, Eliza Rutherford, Diego de Las Casas, Lisa Anne Hendricks, Johannes Welbl, Aidan Clark, Tom Hennigan, Eric Noland, Katie Millican, George van den Driessche, Bogdan Damoc, Aurelia Guy, Simon Osindero, Karen Simonyan, Erich Elsen, Jack W. Rae, Oriol Vinyals, and Laurent Sifre. 2022. Training Compute-Optimal Large Language Models. In *Advances in Neural Information Processing Systems (NeurIPS)*, Vol. 35.

[^25]: **[25]** Changho Hwang, KyoungSoo Park, Ran Shu, Xinyuan Qu, Peng Cheng, and Yongqiang Xiong. 2023. ARK: GPU-driven Code Execution for Distributed Deep Learning. In *20th USENIX Symposium on Networked Systems Design and Implementation (NSDI 23)*. USENIX Association, 87–101.

[^26]: **[26]** Ranggi Hwang, Jianyu Wei, Shijie Cao, Changho Hwang, Xiaohu Tang, Ting Cao, and Mao Yang. 2024. Pre-gated MoE: An Algorithm-System Co-Design for Fast and Scalable Mixture-of-Expert Inference. In *Proceedings of the 51st Annual International Symposium on Computer Architecture (ISCA)*.

[^27]: **[27]** Bruce Jacob, Spencer W. Ng, and David T. Wang. 2007. *Memory Systems: Cache, DRAM, Disk*. Morgan Kaufmann.

[^28]: **[28]** JEDEC. 2025. *JEDEC and Industry Leaders Collaborate to Release JESD270-4 HBM4 Standard: Advancing Bandwidth, Efficiency, and Capacity for AI and HPC*. [https://www.jedec.org/news/pressreleases/jedec%C2%AE-and-industry-leaders-collaborate-release-jesd270-4-hbm4-standard-advancing](https://www.jedec.org/news/pressreleases/jedec%C2%AE-and-industry-leaders-collaborate-release-jesd270-4-hbm4-standard-advancing) Press release, April 16, 2025.

[^29]: **[29]** Jared Kaplan, Sam McCandlish, Tom Henighan, Tom B. Brown, Benjamin Chess, Rewon Child, Scott Gray, Alec Radford, Jeffrey Wu, and Dario Amodei. 2020. Scaling Laws for Neural Language Models. *arXiv preprint arXiv:2001.08361* (2020).

[^30]: **[30]** Mahmoud Khairy, Zhesheng Shen, Tor M. Aamodt, and Timothy G. Rogers. 2020. Accel-Sim: An Extensible Simulation Framework for Validated GPU Modeling. In *2020 ACM/IEEE 47th Annual International Symposium on Computer Architecture (ISCA)*. 473–486. [https://doi.org/10.1109/ISCA45697.2020.00047](https://doi.org/10.1109/ISCA45697.2020.00047)

[^31]: **[31]** Joungho Kim. 2025. HBM Roadmap ver 1.98: Overview of Next Generation HBM Architectures. Presentation, TeraByte Interconnection and Package Laboratory, KAIST.

[^32]: **[32]** Joungho Kim. 2026. HBF Technology, Workload Analysis and Roadmap. Presentation, TeraByte Interconnection and Package Laboratory, KAIST.

[^33]: **[33]** David Kroft. 1981. Lockup-free instruction fetch/prefetch cache organization. In *Proceedings of the 8th Annual Symposium on Computer Architecture* (Minneapolis, Minnesota, USA) *(ISCA ’81)*. IEEE Computer Society Press, Washington, DC, USA, 81–87.

[^34]: **[34]** Woosuk Kwon, Zhuohan Li, Siyuan Zhuang, Ying Sheng, Lianmin Zheng, Cody Hao Yu, Joseph E. Gonzalez, Hao Zhang, and Ion Stoica. 2023. Efficient Memory Management for Large Language Model Serving with PagedAttention. In *Proceedings of the 29th Symposium on Operating Systems Principles (SOSP)*. 611–626. [https://doi.org/10.1145/3600006.3613165](https://doi.org/10.1145/3600006.3613165)

[^35]: **[35]** Ji Lin, Jiaming Tang, Haotian Tang, Shang Yang, Wei-Ming Chen, Wei-Chen Wang, Guangxuan Xiao, Xingyu Dang, Chuang Gan, and Song Han. 2024. AWQ: Activation-aware Weight Quantization for On-Device LLM Compression and Acceleration. In *Proceedings of Machine Learning and Systems (MLSys)*, Vol. 6.

[^36]: **[36]** Xiaoyu Ma and David Patterson. 2026. Challenges and Research Directions for Large Language Model Inference Hardware. *Computer* 59, 5 (May 2026), 55–64. [https://doi.org/10.1109/mc.2026.3652916](https://doi.org/10.1109/mc.2026.3652916)

[^37]: **[37]** Pak Markthub, Jim Dinan, Sreeram Potluri, and Seth Howell. 2022. Improving Network Performance of HPC Systems Using NVIDIA Magnum IO NVSHMEM and GPUDirect Async. NVIDIA Technical Blog. [https://developer.nvidia.com/blog/improving-network-performance-of-hpc-systems-using-nvidia-magnum-io-nvshmem-and-gpudirect-async/](https://developer.nvidia.com/blog/improving-network-performance-of-hpc-systems-using-nvidia-magnum-io-nvshmem-and-gpudirect-async/)

[^38]: **[38]** MiniMax AI. 2026. *MiniMax-M2.5*. [https://huggingface.co/MiniMaxAI/MiniMax-M2.5](https://huggingface.co/MiniMaxAI/MiniMax-M2.5) Hugging Face model card.

[^39]: **[39]** Timothy Prickett Morgan. 2025. *A Deep Dive Into Datacenter And Server Spending Forecasts*. [https://www.nextplatform.com/ai/2025/04/07/a-deep-dive-into-datacenter-and-server-spending-forecasts/1650048](https://www.nextplatform.com/ai/2025/04/07/a-deep-dive-into-datacenter-and-server-spending-forecasts/1650048) The Next Platform.

[^40]: **[40]** NVIDIA. 2025a. CUTLASS: CUDA Templates for Linear Algebra Subroutines. [https://github.com/NVIDIA/cutlass](https://github.com/NVIDIA/cutlass).

[^41]: **[41]** NVIDIA. 2025b. NVIDIA Linux Open GPU Kernel Module Source. [https://github.com/NVIDIA/open-gpu-kernel-modules](https://github.com/NVIDIA/open-gpu-kernel-modules).

[^42]: **[42]** NVIDIA Corporation. 2024. *NVIDIA H200 Tensor Core GPU*. [https://resources.nvidia.com/en-us-hopper-architecture/hpc-datasheet-sc23](https://resources.nvidia.com/en-us-hopper-architecture/hpc-datasheet-sc23) Datasheet.

[^43]: **[43]** Geraldo F. Oliveira, Arash Tavakkol, Xiangyu Zhu, Ahmet Caner Yüzügüler, Vamanan Arulchelvan, Lukas Cavigelli, Renzo Andri, Mohammad Sadrosadati, Jia Xinglei, Onur Mutlu, Zhou Ke, Shai Bergman, and Ji Zhang. 2026. FLINT: Efficiently Leveraging High Bandwidth Flash for Capacity-Scalable LLM Inference Acceleration.  arXiv:2608.25062 [cs.AR] [https://arxiv.org/abs/2608.25062](https://arxiv.org/abs/2608.25062) arXiv:2608.25062.

[^44]: **[44]** Junrui Pan, Weili An, Cesar Avalos Baddouh, Christin David Bose, Ni Kang, Aaron Barnes, Ahmad Alawneh, Fangjia Shen, Yechen Liu, Anusuya Nallathambi, Atthin Chandrashekar, and Timothy G. Rogers. 2026. Architecting the Next Generation of Asynchronous, Distributed GPUs for the AI Era.  arXiv:2608.22602 [cs.AR] [https://arxiv.org/abs/2608.22602](https://arxiv.org/abs/2608.22602)

[^45]: **[45]** Jisung Park, Myungsuk Kim, Myoungjun Chun, Lois Orosa, Jihong Kim, and Onur Mutlu. 2021. Reducing Solid-State Drive Read Latency by Optimizing Read-Retry. In *Proceedings of the 26th ACM ASPLOS*. 702–716. [https://doi.org/10.1145/3445814.3446719](https://doi.org/10.1145/3445814.3446719)

[^46]: **[46]** Dylan Patel, Myron Xie, Tanj Bennett, Ivan Chiam, and Jeff Koch. 2025. Scaling the Memory Wall: The Rise and Roadmap of HBM. SemiAnalysis, [https://newsletter.semianalysis.com/p/scaling-the-memory-wall-the-rise-and-roadmap-of-hbm](https://newsletter.semianalysis.com/p/scaling-the-memory-wall-the-rise-and-roadmap-of-hbm).

[^47]: **[47]** Minesh Patel, Taha Shahroodi, Aditya Manglik, Abdullah Giray Yağlıkçı, Ataberk Olgun, Haocong Luo, and Onur Mutlu. 2024. Rethinking the Producer-Consumer Relationship in Modern DRAM-Based Systems. *IEEE Access* 12 (2024), 196207–196239. [https://doi.org/10.1109/ACCESS.2024.3514377](https://doi.org/10.1109/ACCESS.2024.3514377)

[^48]: **[48]** Suchita Pati, Shaizeen Aga, Mahzabeen Islam, Nuwan Jayasena, and Matthew D. Sinclair. 2024. T3: Transparent Tracking & Triggering for Fine-grained Overlap of Compute & Collectives. In *Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2 (ASPLOS)*. 1146–1164. [https://doi.org/10.1145/3620665.3640410](https://doi.org/10.1145/3620665.3640410)

[^49]: **[49]** Zaid Qureshi, Vikram Sharma Mailthody, Isaac Gelado, Seungwon Min, Amna Masood, Jeongmin Park, Jinjun Xiong, C. J. Newburn, Dmitri Vainbrand, I-Hsin Chung, Michael Garland, William Dally, and Wen mei Hwu. 2023. GPU-Initiated On-Demand High-Throughput Storage Access in the BaM System Architecture. In *Proceedings of the 28th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2 (ASPLOS)*. 325–339. [https://doi.org/10.1145/3575693.3575748](https://doi.org/10.1145/3575693.3575748)

[^50]: **[50]** Qwen Team. 2026. *Qwen3.5-397B-A17B*. [https://huggingface.co/Qwen/Qwen3.5-397B-A17B](https://huggingface.co/Qwen/Qwen3.5-397B-A17B) Hugging Face model card.

[^51]: **[51]** Pol G. Recasens, Ferran Agullo, Yue Zhu, Chen Wang, Eun Kyung Lee, Olivier Tardieu, Jordi Torres, and Josep Ll. Berral. 2025. Mind the Memory Gap: Unveiling GPU Bottlenecks in Large-Batch LLM Inference . In *2025 IEEE 18th International Conference on Cloud Computing (CLOUD)*. IEEE Computer Society, Los Alamitos, CA, USA, 277–287. [https://doi.org/10.1109/CLOUD67622.2025.00036](https://doi.org/10.1109/CLOUD67622.2025.00036)

[^52]: **[52]** Scott Rixner, William J. Dally, Ujval J. Kapasi, Peter Mattson, and John D. Owens. 2000. Memory Access Scheduling. In *Proceedings of the 27th Annual International Symposium on Computer Architecture (ISCA)*. 128–138. [https://doi.org/10.1145/339647.339668](https://doi.org/10.1145/339647.339668)

[^53]: **[53]** SanDisk. 2025. *Scaling Beyond the Wall: Inside SanDisk’s High Bandwidth Flash for AI*. SanDisk. [https://www.sandisk.com/en-gb/company/newsroom/blogs/2025/scaling-beyond-the-wall-inside-sandisks-high-bandwidth-flash-for-ai](https://www.sandisk.com/en-gb/company/newsroom/blogs/2025/scaling-beyond-the-wall-inside-sandisks-high-bandwidth-flash-for-ai)

[^54]: **[54]** Jay Shah, Ganesh Bikshandi, Ying Zhang, Vijay Thakkar, Pradeep Ramani, and Tri Dao. 2024. FlashAttention-3: fast and accurate attention with asynchrony and low-precision. In *Proceedings of the 38th International Conference on Neural Information Processing Systems* (Vancouver, BC, Canada) *(NIPS ’24)*. Curran Associates Inc., Red Hook, NY, USA, Article 2193, 28 pages.

[^55]: **[55]** Noam Shazeer, Azalia Mirhoseini, Krzysztof Maziarz, Andy Davis, Quoc Le, Geoffrey Hinton, and Jeff Dean. 2017. Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer. In *International Conference on Learning Representations (ICLR)*.

[^56]: **[56]** Ying Sheng, Lianmin Zheng, Binhang Yuan, Zhuohan Li, Max Ryabinin, Beidi Chen, Percy Liang, Christopher Ré, Ion Stoica, and Ce Zhang. 2023. FlexGen: High-Throughput Generative Inference of Large Language Models with a Single GPU. In *International Conference on Machine Learning (ICML)*.

[^57]: **[57]** Dowon Son, Yonggon Park, Hyunuk Cho, Hyungkyu Ham, Onur Mutlu, Sungjin Lee, Gwangsun Kim, and Jisung Park. 2026. Exploring High-Bandwidth Flash for Modern LLM Inference: Opportunities and Challenges. *IEEE Computer Architecture Letters* 25, 2 (2026), 251–254. [https://doi.org/10.1109/LCA.2026.3705817](https://doi.org/10.1109/LCA.2026.3705817)

[^58]: **[58]** Peng Tang, Jiacheng Liu, Xiaofeng Hou, Yifei Pu, Jing Wang, Pheng-Ann Heng, Chao Li, and Minyi Guo. 2026. MoE-APEX: An Efficient MoE Inference System with Adaptive Precision Expert Offloading. In *Proceedings of the 31st ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2* (USA) *(ASPLOS ’26)*. Association for Computing Machinery, New York, NY, USA, 1185–1200. [https://doi.org/10.1145/3779212.3790187](https://doi.org/10.1145/3779212.3790187)

[^59]: **[59]** Philippe Tillet, H. T. Kung, and David Cox. 2019. Triton: An Intermediate Language and Compiler for Tiled Neural Network Computations. In *Proceedings of the 3rd ACM SIGPLAN International Workshop on Machine Learning and Programming Languages (MAPL)*. 10–19.

[^60]: **[60]** Marina Vemmou and Alexandros Daglis. 2026. MORIA: Mining the Cache for Miss Parallelism. In *Proceedings of the 59th IEEE/ACM International Symposium on Microarchitecture (MICRO)*. 1–15.

[^61]: **[61]** Vasily Volkov. 2016. *Understanding Latency Hiding on GPUs*. Ph. D. Dissertation. University of California, Berkeley.

[^62]: **[62]** Wikimedia Foundation. 2023. Wikimedia Downloads: English Wikipedia, 20231101 dump. [https://huggingface.co/datasets/wikimedia/wikipedia](https://huggingface.co/datasets/wikimedia/wikipedia).

[^63]: **[63]** Shaoxian Xu, Sitong Lu, Zhiyuan Shao, Xiaofei Liao, and Hai Jin. 2024. MiCache: An MSHR-inclusive Non-blocking Cache Design for FPGAs. In *Proceedings of the 2024 ACM/SIGDA International Symposium on Field Programmable Gate Arrays (FPGA)*. 22–32. [https://doi.org/10.1145/3626202.3637571](https://doi.org/10.1145/3626202.3637571)

[^64]: **[64]** Leyang Xue, Yao Fu, Zhan Lu, Luo Mai, and Mahesh Marina. 2025. MoE-Infinity: Offloading-Efficient MoE Model Serving. In *USENIX Annual Technical Conference (ATC)*.

[^65]: **[65]** Rongjie Yi, Liwei Guo, Shiyun Wei, Ao Zhou, Shangguang Wang, and Mengwei Xu. 2025. EdgeMoE: Empowering Sparse Large Language Models on Mobile Devices. *IEEE Transactions on Mobile Computing* 24, 8 (2025), 7059–7073. [https://doi.org/10.1109/TMC.2025.3546466](https://doi.org/10.1109/TMC.2025.3546466)

[^66]: **[66]** Z.ai. 2026. *GLM-4.7*. [https://huggingface.co/zai-org/GLM-4.7](https://huggingface.co/zai-org/GLM-4.7) Hugging Face model card.

[^67]: **[67]** Wayne Xin Zhao, Kun Zhou, Junyi Li, Tianyi Tang, Zican Dong, Yupeng Hou, Beichen Zhang, Yingqian Min, Junjie Zhang, Peiyu Liu, Xiaolei Wang, Yifan Du, Chen Yang, Yushuo Chen, Zhipeng Chen, Jinhao Jiang, Ruiyang Ren, Yifan Li, Xinyu Tang, Zikang Liu, Yiwen Hu, Jian-Yun Nie, and Ji-Rong Wen. 2026. A Survey of Large Language Models. 20, 12 (2026), 2012627. [https://doi.org/10.1007/s11704-026-60308-3](https://doi.org/10.1007/s11704-026-60308-3)

[^68]: **[68]** Lianmin Zheng, Liangsheng Yin, Zhiqiang Xie, Chuyue Sun, Jeff Huang, Cody Hao Yu, Shiyi Cao, Christos Kozyrakis, Ion Stoica, Joseph E. Gonzalez, Clark Barrett, and Ying Sheng. 2024. SGLang: efficient execution of structured language model programs. In *Proceedings of the 38th International Conference on Neural Information Processing Systems* (Vancouver, BC, Canada) *(NIPS ’24)*. Curran Associates Inc., Red Hook, NY, USA, Article 2000, 27 pages.

[^69]: **[69]** Shuzhang Zhong, Ling Liang, Yuan Wang, Runsheng Wang, Ru Huang, and Meng Li. 2024. AdapMoE: Adaptive Sensitivity-based Expert Gating and Management for Efficient MoE Inference. arXiv:2408.10284.




## 原文脚注

[^fn1]: 首达优先、先来先服务（First-Ready, First-Come, First-Serve）

[^fn2]: 与 `cudaMemcpyAsync` 一样，我们假定程序员不会另行访问正在进行迁移的目标地址。

[^fn3]: 与 AXI 事务 ID 相同的机制 [^4]。
