---
title: "如何通过寄存器回收优化 NVIDIA RTX Blackwell 上的 NVFP4 注意力"
sourceTitle: "How to Optimize NVFP4 Attention on NVIDIA RTX Blackwell Through Register Recycling"
sourceUrl: "https://developer.nvidia.com/blog/how-to-optimize-nvfp4-attention-on-nvidia-rtx-blackwell-through-register-recycling/"
requestedUrl: "https://developer.nvidia.com/blog/how-to-optimize-nvfp4-attention-on-nvidia-rtx-blackwell-through-register-recycling/"
sourceAuthor: "Atharva Joshi（NVIDIA）"
author: "Atharva Joshi"
sourcePublishedAt: "2026-11-25"
publishDate: "2026-11-25"
type: "厂商技术博客（NVIDIA Technical Blog；含上游合并的 kernel 调度优化与生产流量基准）"
language: "zh-CN"
sourceLanguage: "en-US"
translationMethod: "baoyu-url-to-markdown（generic 适配器 / Defuddle）→ 行内 LaTeX 回填 24 处、代码块按原 <pre> 重建 → baoyu-translate refined（分析 → 提示 → 全文逐段翻译 → 数字机械核对）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-28"
sourceFigureCount: 0
sourceVideoCount: 2
archivedVideoPosters: 2
tags:
  - 推理优化
  - 注意力机制
  - NVFP4
  - 低精度量化
  - GPU kernel
  - Blackwell
  - 世界模型
  - 硬件与基础设施
pipelineRunId: "20261128-nvidia-nvfp4-attention-register-recycling"
pipelineSource: "translate/20261128-nvidia-nvfp4-attention-register-recycling/works-ready/nvfp4-attention-register-recycling-translation.md"
---

# 如何通过寄存器回收优化 NVIDIA RTX Blackwell 上的 NVFP4 注意力

> 寄存器已经用到 95.3%，放不下第二块分数缓冲区。于是把 N128 分数拆成两个 N64 槽位，在半块量化完成的那一刻回收它的寄存器——Tensor Core 的空档就这样被下一个 tile 的 QK 计算填上。

*2026 年 11 月 25 日 — 作者：Atharva Joshi（NVIDIA）*

在服务[世界基础模型](https://www.nvidia.com/en-us/glossary/world-models/)（world foundation model）时，注意力往往是主要瓶颈：序列一长，推理的计算量就变得极其可观。在 [NVIDIA Hopper](https://www.nvidia.com/en-us/data-center/technologies/hopper-architecture/) 和 [NVIDIA Blackwell](https://www.nvidia.com/en-us/data-center/technologies/blackwell-architecture/) 数据中心 GPU 上，FlashAttention3 与 FlashAttention4 通过在一个线程块内让矩阵乘加（MMA）操作与 softmax 重叠执行，来提升注意力性能。

然而，这些与硬件强绑定的流水线无法直接照搬到 [NVIDIA RTX PRO 6000 Blackwell 系列](https://www.nvidia.com/en-us/products/workstations/professional-desktop-gpus/rtx-pro-6000-family/)（SM120）上——它用的是另一套 Tensor Core 架构。对于采用 BF16 推理的视频生成模型，NVIDIA Blackwell RTX GPU 上的注意力仍然主要受限于 MMA；而在 Blackwell 数据中心 GPU 上，前向注意力的一大瓶颈却是 softmax。

随 NVIDIA Blackwell 架构一同推出的 [NVFP4](https://developer.nvidia.com/blog/introducing-nvfp4-for-efficient-and-accurate-low-precision-inference/) 提供了硬件加速的 4 位矩阵乘法，带来更高的 Tensor Core 吞吐，也就为「超越 BF16 加速注意力」留出了机会。但要维持高吞吐，必须让 softmax、数据搬运和中间结果存储三者精细协同。这些阶段之间的依赖会让 Tensor Core 空转，限制 kernel 对可用算力的利用效率。

本文讲解如何通过寄存器回收与更好的调度，在 SM120 架构上加速 NVFP4 注意力。做法是：softmax 输出一旦被打包成 NVFP4，就把对应的分数寄存器收回来，于是下一个 tile 的矩阵乘就能与当前 tile 尚未做完的 softmax 工作重叠。这样不必申请第二块完整的分数缓冲区，就能得到一条更高效的流水线：Tensor Core 的空闲时间减少，利用率提高。

[Reactor](https://www.reactor.inc/) 是一个为实时视频、机器人和世界模型的部署与扩缩容提供全球低延迟基础设施和 API 的开发者平台。他们把这个 kernel 集成进生产服务栈、用它承接真实客户流量，获得了大幅加速。本文分享他们的基准测试结果。

## 用 NVFP4 提升吞吐

NVIDIA RTX Blackwell 的 BF16 矩阵乘吞吐低于数据中心版本。数据中心负载受限于 softmax（FlashAttention4 试图用流水线加 `exp2` 模拟来解决），而 NVIDIA RTX Blackwell 在 BF16 注意力上受限于 MMA。NVFP4 的 TFLOP/s 更高，因此吞吐可以被抬高，从而拿到更好的性能。

### 注意力计算

通用的注意力计算，以及它涉及的两个核心矩阵乘，分别是：

- **Query-Key 矩阵乘（QK）**：注意力里的第一个矩阵乘，即 QKᵀ——Q 装 query 向量，K 装 key 向量。它算出 softmax 要用的注意力分数。
- **Attention-Weight Value 矩阵乘（PV）**：注意力里的第二个矩阵乘，即 PV——P 装由 softmax 得到的注意力权重，V 装 value 向量。它按注意力权重把 value 向量组合起来，得到输出。在本文讨论的分块注意力 kernel 里，P 装的是未归一化的 softmax 权重，最终归一化留到所有 tile 的输出累加完毕之后再做（与 FlashAttention 相同）。

### SageAttention3 如何用 NVFP4 加速注意力

[SageAttention3](https://arxiv.org/pdf/2505.11594) 是专为 NVIDIA RTX Blackwell 流式多处理器（SM）120 设计的原生 NVFP4 注意力机制：QK 和 PV 两步都用 NVFP4 完成。它的主要创新是对 P 做两级缩放（two-level scaling）。

NVFP4 量化会产出两个张量：一个 NVFP4 数据张量，一个 FP8 缩放张量。由于 softmax 输出被压在 `[0, 1]` 这样窄的区间里，用不满 NVFP4 的动态范围，精度就会下降。两级缩放的做法是：先做归一化，让数值占满动态范围，再对结果做量化。

### SageAttention3 的协作线程阵列稳定态设计

SageAttention3 的协作线程阵列（cooperative thread array，CTA）设计如下：

- 该 CTA 使用 4 个 producer warp 和 8 个 consumer warp。对每个 N128 tile，consumer 依次执行 QK、softmax 与概率量化、以及 PV。
- 当 consumer 在做 softmax、缩放和量化时，Tensor Core 的活动会出现空档。视频 1 展示的正是这种串行执行。

```python
# 当前 SageAttention 3 的 CTA 执行（每个 N tile）
# CTA 结构：共 12 个 warp（4 个 producer，8 个 consumer）

For each N tile:
    # 1. Producer 角色：数据加载
    # Q 每个 M tile 只加载一次
    AsyncLoad(Q)
    # K、V、缩放因子和 delta_s 走 3 级异步 TMA 流水线
    AsyncLoad(K, V, Scale_Factors, delta_s)

    # 2. Consumer 角色：依赖链（串行执行）
    # 8 个 consumer warp（256 线程的 MMA 协作组）

    # A. QK 计算
    Execute_QK_OMMA()
    Apply_delta_s_correction()

    # B. Softmax 与量化
    Apply_Masking()
    Execute_Online_Softmax()
    Execute_NVFP4_Probability_Quantization()

    # C. PV 计算
    Execute_PV_OMMA()

    # 注意：每个 N tile 内严格串行
    # 没有重叠执行，也没有独立的 fragment 在飞
```

结合这套 CTA 设计，以及 NVIDIA RTX Blackwell GPU 的 PTX（并行线程执行）与 ISA（指令集架构），可以得出两点观察：

第一，TMA 加载被绑定在 128×128 的形状上；形状用不满，就等于浪费 GPU 带宽。

第二，NVIDIA Blackwell RTX 的 OMMA 操作（原文对这类 m16n8k64 MMA 指令的称呼）仍然受限于 m16、n8、k64（m、n 是左/右矩阵的自由维，k 是收缩轴），规格由 PTX 指令 `mma.sync.aligned.kind::mxf4nvf4.block_scale.scale_vec::4X.m16n8k64` 规定。

要把 k=128 这一整个收缩维覆盖掉，必须发出两条 k=64 的 MMA 指令。当前的 CTA 设计是把这两条指令对 QK 接连发出。由于 MMA 执行是同步的，发出指令的 consumer warp 必须等它算完，才能接着做在线 softmax 和中间量化。

这意味着稳定循环内的各个环节是串行流水的：只要 Tensor Core 上没有计算被调度，MMA 活动就出现一大段空档——而此时 warp 正忙着算 softmax、缩放和量化。

视频 1 展示了注意力 kernel 的时间轴：串行的 QK 矩阵乘、softmax，然后是 PV 矩阵乘。

![](imgs/nvfp4-attention-register-recycling/img-001-cta-timeline-before-optimization.jpg)

*视频 1. SageAttention3 原始 CTA 设计的时间轴*

> 译者注：原页此处是内嵌的 YouTube 动画（`youtube.com/watch?v=GV8fyZReOXY`），静态档案中只能以上图（视频首帧）代替，动画本身未随本文归档。图中可见改前调度下 QK MMA 与 PV MMA 之间存在大片 Idle。

#### 寄存器约束

producer warp 用掉 3,072 个寄存器，consumer warp 用掉 59,392 个。合计 62,464 个寄存器，约占 SM 寄存器容量的 95.3%——在处理当前 tile 的同时，几乎没有余量再放一块分数 tile。

#### 优化后的 CTA 设计

这套设计保留 4 个 producer warp、8 个 consumer warp，以及完整的 N128 K/V tile 加载。变化发生在 consumer 如何计算和存放注意力分数：每个 N128 分数 tile 被拆成两个 N64 半块，各自占一个独立的寄存器槽位。

一个半块完成指数运算与量化之后，它的分数寄存器就被复用来计算下一个 tile 中对应的 QK 半块。这样一来，下一个 tile 的 QK 计算就能与当前 tile 剩余的 softmax、量化和 PV 操作交织执行。

在线 softmax 的状态，仍然是在完整的 N128 分数 tile 上更新完毕之后，才让任意半块被消费。

视频 2 展示了这套调度如何在不额外分配一整块分数 tile 的前提下，把 Tensor Core 活动的空档填上。

![](imgs/nvfp4-attention-register-recycling/img-002-cta-timeline-after-register-recycling.jpg)

*视频 2. 优化后 SageAttention3 的 CTA 时间轴*

> 译者注：同上，原页此处为内嵌 YouTube 动画（`youtube.com/watch?v=e7YeQ4QMzTc`），静态档案以视频首帧代替。图中 QK MMA 被拆成 N64 半块（1L/1H、2L/2H），与前一块的 softmax/pack 和 PV MMA 标注为 overlap。

下面的伪代码给出这套优化调度：初始分数计算、稳定态的寄存器回收，以及最后一个 tile 的处理。

与「每个 N128 tile 依次走完 QK、softmax、量化、PV」的原始设计不同，优化后的设计把分数 tile 拆进两个 N64 寄存器槽位。一个半块被量化之后，它的分数寄存器就交给下一个 tile 的 QK 计算复用。于是相邻 tile 的工作得以交织，既不用分配第二块完整的分数 tile，也保持原来的 4 producer / 8 consumer warp 结构。

```python
# 优化后的 CuTe DSL CTA 执行
# N64/N64 跨块乒乓（Cross-Block Ping-Pong）
# CTA 结构：共 12 个 warp（4 个 producer，8 个 consumer）
#
# 8 个 consumer warp 全部保持活跃。
# 每个 N128 分数 tile 由两个 N64 寄存器槽位表示：
#   ScoreSlot0 = 列 [0:64]
#   ScoreSlot1 = 列 [64:128]

# 1. Producer 角色：三级数据流水线
# Q 及其缩放因子每个 M128 query tile 只加载一次。
AsyncLoad(Q, Q_ScaleFactors)

# producer warp 持续预取完整的 N128 K/V tile。
# K 与 V 各自保留独立的三级流水线。
for N_tile in traversal_order:
    AsyncPrefetch(
          K[N_tile],
          V[N_tile],
          K_ScaleFactors[N_tile],
          V_ScaleFactors[N_tile],
          delta_s[N_tile],
      )

# 2. Consumer 前奏：产出第一块分数 tile
CurrentTile = First_N_Tile()

# 把一块完整的 QK 分数 tile 算成两个对称的 N64 半块。
ScoreSlot0 = Execute_QK_OMMA_N64(Q, K[CurrentTile, 0:64], delta_s[CurrentTile, 0:64],)
ScoreSlot1 = Execute_QK_OMMA_N64(Q, K[CurrentTile, 64:128], delta_s[CurrentTile, 64:128],)

  # 3. Consumer 稳定态：跨块乒乓
  while HasNextTile(CurrentTile):
      NextTile = Next_N_Tile(CurrentTile)

      # 在完整的当前 N128 分数 tile 上统一计算最大值、
      # 更新在线 softmax，并缩放输出累加器。
      Update_Online_Softmax_State(ScoreSlot0, ScoreSlot1, OnlineMax, OnlineSum,)
      Rescale_Output_Accumulator(Output, OnlineMax)

      # ---------------------------------------------------------------
      # 处理当前 N64 的第 0 个半块。
      # ---------------------------------------------------------------

      # 把当前的分数半块转成打包好的 NVFP4 概率。
      Probability0 = Exponentiate_And_NVFP4_Quantize(ScoreSlot0)

      # ScoreSlot0 这时已经死了。把这批寄存器复用于属于下一个
      # N tile 的 QK——不需要第二块完整的分数分配。
      ScoreSlot0 = Execute_QK_OMMA_N64(Q, K[NextTile, 0:64], delta_s[NextTile, 0:64],)

      # 把当前 tile 的第一个概率半块累加进输出。
      Output += Execute_PV_OMMA_N64(Probability0, V[CurrentTile, 0:64],)

      # ---------------------------------------------------------------
      # 处理当前 N64 的第 1 个半块。
      # ---------------------------------------------------------------
      Probability1 = Exponentiate_And_NVFP4_Quantize(ScoreSlot1)
      # 用第二个已死的分数槽位承接下一个 tile。
      ScoreSlot1 = Execute_QK_OMMA_N64(Q, K[NextTile, 64:128], delta_s[NextTile, 64:128],)
      Output += Execute_PV_OMMA_N64(Probability1, V[CurrentTile, 64:128],)

      # ScoreSlot0 和 ScoreSlot1 现在装的是 NextTile 的完整分数，
      # 而 CurrentTile 的 PV 已经算完。
      CurrentTile = NextTile

  # 4. 流水线排空：消费最后一块分数 tile

  # 后面没有 tile 了，所以最后的分数槽位不再被新的 QK 操作覆盖。
  Update_Online_Softmax_State(ScoreSlot0, ScoreSlot1, OnlineMax, OnlineSum,)
  Rescale_Output_Accumulator(Output, OnlineMax)
  Probability0 = Exponentiate_And_NVFP4_Quantize(ScoreSlot0)
  Output += Execute_PV_OMMA_N64(Probability0, V[CurrentTile, 0:64],)
  Probability1 = Exponentiate_And_NVFP4_Quantize(ScoreSlot1)
  Output += Execute_PV_OMMA_N64(Probability1, V[CurrentTile, 64:128],)

  # 5. 收尾（Epilogue）
  Output = Output / OnlineSum
  AsyncStore_BF16(Output)
```

## NVFP4 注意力 kernel 集成后的延迟结果

Reactor 在配 96 GB 显存的 [NVIDIA RTX PRO 6000 Blackwell 服务器版](https://www.nvidia.com/en-us/data-center/rtx-pro-6000-blackwell-server-edition/) GPU（SM120）上评测了这个优化后的 kernel，覆盖四类世界模型负载。

### 注意力 kernel 加速比

为了单独隔离调度优化带来的效果，原始与优化后的 NVFP4 kernel 使用完全相同的输入、打包张量（packed tensor）和 `log-sum-exp` 设置做对比。

| **负载 / 掩码** | **原始（ms）** | **优化后（ms）** | **加速比** |
| --- | --- | --- | --- |
| LongLive 7,040 / 非因果 | 0.75052 | 0.63548 | 1.18x |
| LongLive 7,040 / 因果 | 0.44992 | 0.37927 | 1.19x |
| 合成 4,096 / 非因果 | 0.28962 | 0.23190 | 1.25x |
| 合成 4,096 / 因果 | 0.21199 | 0.16087 | 1.32x |
| 合成 8,192 / 非因果 | 1.00177 | 0.85648 | 1.17x |
| 合成 8,192 / 因果 | 0.76466 | 0.46659 | 1.64x |
| 合成 16,384 / 非因果 | 3.80862 | 3.25377 | 1.17x |
| 合成 16,384 / 因果 | 2.20630 | 1.78152 | 1.24x |

**表 1. NVIDIA RTX PRO 6000 Blackwell 上核心 NVFP4 延迟（优化前后）**

所有用例均为 batch size 1、24 个 head、head 维度 128、query 与 key 等长。7,040 token 的输入取自 LongLive，其余输入为合成数据。核心计时不含 Q/K/V 量化与输出步幅恢复（output-stride restoration）。

测量方式：每种实现各起三个全新进程，交替运行顺序，做主动预热（active prewarming），并重复多段 CUDA event 计时。

### 端到端模型推理性能

Reactor 把这个 NVFP4 注意力 kernel 集成进生产服务基础设施，在多个模型上用它承接真实客户流量。表 2 给出它在 NVIDIA RTX PRO 6000 Blackwell 上对端到端推理延迟的影响。

延迟按每个视频 chunk、整段生成或动作预测的完整模型路径测量。表中逐行注明哪些注意力操作使用了 NVFP4；其余注意力操作与模型权重仍为 BF16。*idle*（静止）与 *moving*（移动）指 NVFP4 覆盖范围相同的两种相机场景。

在视频 chunk 与动作预测基准中，BF16 基线使用原生 cuDNN 注意力。计时包含量化、布局转换，以及解码后的 CPU 帧或动作输出，但不含模型加载、预热、网络、排队与客户端节奏控制。

| **模型 / 场景** | **测量输出** | **使用 NVFP4 的注意力** | **BF16 端到端延迟（s）** | **NVFP4 端到端延迟（s）** | **延迟降低** |
| --- | --- | --- | --- | --- | --- |
| LongLive | 32 帧 704 × 1280 | 自注意力 + 缓存历史 | 5.13 | 4.79 | 6.70% |
| Helios | 33 帧 384 × 640 | 仅 11,280 token 的自注意力 | 5.94 | 5.84 | 1.70% |
| Helios | 33 帧 384 × 640 | 全部自注意力调用 | 5.94 | 5.87 | 1.11% |
| OmniDreams – 静止 | 8 帧 704 × 1280 | 自注意力 + 缓存历史 | 0.60 | 0.51 | 14.77% |
| OmniDreams – 移动 | 8 帧 704 × 1280 | 自注意力 + 缓存历史 | 0.60 | 0.51 | 14.95% |
| Cosmos 3 Nano Policy Droid（试运行） | 32 × 8 动作预测 | 仅密集生成器注意力 | 1.72 | 1.69 | 1.70% |
| LongLive（长跑） | 1,021 帧 32 chunk | 自注意力 + 缓存历史 | 162.52 | 151.89 | 6.54% |
| Helios（长跑） | 1,056 帧 32 chunk | 仅最大规模的自注意力调用 | 190.88 | 187.48 | 1.78% |
| Helios（长跑） | 1,056 帧 32 chunk | 全部受支持的自注意力 | 190.88 | 188.36 | 1.32% |
| OmniDreams – 静止（长跑） | 1,021 帧 128 chunk | 自注意力 + 缓存历史 | 77.34 | 65.79 | 14.94% |
| OmniDreams – 移动（长跑） | 1,021 帧 128 chunk | 自注意力 + 缓存历史 | 77.77 | 65.95 | 15.20% |
| OmniDreams – 静止（长跑） | 2,045 帧 256 chunk | 自注意力 + 缓存历史 | 155.44 | 131.84 | 15.18% |
| OmniDreams – 移动（长跑） | 2,045 帧 256 chunk | 自注意力 + 缓存历史 | 155.92 | 132.00 | 15.34% |

**表 2. NVIDIA RTX PRO 6000 Blackwell 上 BF16 与 NVFP4 注意力的端到端推理延迟（按各行所列输出测量）**

长跑各行测的是预热完成后完整生成、直到解出 CPU 帧的过程，不含模型加载与传输。LongLive 与 Helios 报的是每种配置三个独立进程的中位数，采用 eager 执行；OmniDreams 每种配置/场景只跑一个进程。延迟降低比例按未取整的测量值计算。

## 开始加速 NVFP4 注意力

本文描述的调度与分数寄存器复用技术，提升了 NVFP4 注意力在 NVIDIA RTX Blackwell 上的性能，有助于加速世界模型推理。核心优化已[合并进 FlashInfer 主分支](https://github.com/flashinfer-ai/flashinfer/pull/4502)。

想了解 Reactor 如何把这个 kernel 集成进生产、服务真实客户流量，可参阅[《在 Reactor 的实时模型中集成 NVFP4 注意力》](https://www.reactor.inc/blog/nvfp4-attention-world-models)。

准备好开始加速 NVFP4 注意力了吗？

- [克隆 FlashInfer 主分支](https://github.com/flashinfer-ai/flashinfer)（连同其子模块），并按[源码安装指南](https://docs.flashinfer.ai/installation.html#install-from-source)操作。
- 在 NVIDIA RTX Blackwell 上，把 [SM120 NVFP4 注意力 API](https://docs.flashinfer.ai/generated/flashinfer.nvfp4_attention_sm120.nvfp4_attention_sm120_fwd.html) 接入你的模型里受支持的注意力层，然后把端到端延迟和输出质量同你的 BF16 基线做对比。
