---
sourceTitle: "Challenges and Research Directions for Large Language Model Inference Hardware"
sourceAuthors: "Xiaoyu Ma, David Patterson"
sourceArxivId: "2601.05047"
sourcePdfUrl: "https://arxiv.org/pdf/2601.05047"
sourceUrl: "https://arxiv.org/abs/2601.05047"
sourceType: "arXiv"
sourceExtractionMethod: "pdftotext"
sourceExtractedAt: "2026-08-31"
title: "大语言模型推理硬件的挑战与研究方向"
translatedAt: "2026-08-31"
translationMode: "refined"
pipelineRunId: "20260831-single"
pipelineSource: "translate/20260831-single/sources/arxiv-2601-05047"
sourceFigureCount: null
---


**作者：** Xiaoyu Ma and David Patterson, Google

**arXiv:** 2601.05047 [cs.AR]

**摘要：** 大语言模型（Large Language Model, LLM）推理是一项艰巨任务。底层 Transformer 模型的自回归解码（Decode）阶段使得 LLM 推理在本质上不同于训练。由于近期 AI 趋势的加剧，主要挑战在于内存和互连，而非计算。为了应对这些挑战，我们重点介绍四个体系结构研究机会：用于 10 倍内存容量且具有 HBM 级带宽的高带宽闪存（High Bandwidth Flash）；用于高内存带宽的近存计算（Processing-Near-Memory）和三维存储-逻辑堆叠（3D memory-logic stacking）；以及用于加速通信的低延迟互连。虽然我们的重点是数据中心 AI，但我们也审视了这些技术在移动设备上的适用性。

---

            ​大语言模型推理硬件的​
     ​挑战与研究方向​
                                        ​Xiaoyu Ma and David Patterson, Google​

​我们重点介绍四个有前景的研究机会，以改进数据中心 AI 的​​大语言模型​​推理：​​高带宽闪存​​可提供 10 倍内存容量​
 ​并具有​​HBM 级带宽；近存计算和三维存储-逻辑堆叠可提供高内存带宽；以及低延迟互连可加速​
  ​通信。我们还审视了这些技术在移动设备上的适用性。​

## 引言

​当一位作者于 1976 年开始职业生涯时，计算机体系结构会议上约 40% 的论文​
 ​来自工业界。然而在 2025 年国际计算机体系结构研讨会（International Symposium on Computer Architecture）上，他们的占比降至​
  ​4% 以下，这表明研究与实践之间几乎脱节。为了帮助恢复两者的历史纽带，我们提出了一些​
   ​研究方向，如果得到推进，将解决 AI 行业​
    ​面临的一些最大硬件挑战。​

​**大语言模型（LLM）推理是一场危机。** ​​快速改进的硬件推动了 AI 的进步。​
 ​推理芯片的年销售额预计在未来 5-8 年内将增长 4-6 倍。​​<sup>1</sup> ​尽管训练展示了​
  ​卓越的 AI 突破，但推理的成本决定了经济可行性。随着这些模型的使用量急剧增加，企业发现​
   ​服务最先进模型的成本高昂。​​<sup>2,3</sup>​

​**新趋势使推理更加困难。** ​​LLM 的最新进展​​需要更多推理资源：​
   ​●​ ​**专家混合模型（Mixture of Experts, MoE）**​。MoE 使用数十到数百个​
             ​专家——DeepSeekv3 使用了 256 个——有选择地调用，而不是单一的密集​​前馈块。这种稀疏性允许模型规模​
              ​显著增长以提高质量，尽管训练成本适度增加。虽然有助于训练，但 MoE​
               ​通过扩大内存和通信需求加剧了推理负担。​
    ​●​ ​**推理模型（Reasoning models）**​。推理是一种先思考后行动​​的技术，用于提高质量。一个额外的"思考"​
                ​步骤在生成最终答案之前生成一长串"思维"，类似于人们逐步解决​
                 ​问题的方式。思考大大增加了生成延迟，而长序列的思维​
                  ​token 对内存造成压力。​
     ​●​ ​**多模态（Multimodal）**​。LLM 已从文本演化为图像、​​音频和视频生成。更大的数据类型​
                   ​需求超过了文本生成。​
      ​●​ ​**长上下文（Long context）**​​。上下文窗口是指 LLM 模型在​​生成答案时可以查看的信息量。更长的上下文有助于提高质量，但会增加计算和内存需求。​
       ​●​ ​**检索增强生成（Retrieval-Augmented Generation, RAG）**​。RAG 访问​​用户特定的知识数据库以​
                     ​获取相关信息作为额外上下文来改进 LLM 结果，从而增加资源需求。​
        ​●​ ​**扩散（Diffusion）**​​。与按顺序生成 token 的自回归方法​​相反，新颖的​
                      ​扩散方法在一步中生成所有 token（例如整个图像），然后迭代去噪​
                       ​图像以达到所需质量。与上述不同，扩散只增加计算需求。​

​LLM 推理市场的增长和挑战表明这是创新的巨大机遇和需求！​

                                                                                                                              ​1​

## 当前 LLM 推理硬件及其低效性

​我们首先回顾 LLM 推理基础知识及其在主流 AI 架构上的主要瓶颈，重点关注​
 ​数据中心的 LLM。移动设备上的 LLM 具有不同的限制，因此有不同的选择（例如，​
  ​HBM 不可行）。​

​LLM 的核心是 Transformer，具有两个特征截然不同的推理阶段：​​预填充（Prefill）​​和​
 ​解码（Decode）​​（图 1）。预填充类似于训练​​，通过同时处理输入序列的所有 token，​
  ​因此本质上是并行的，通常受计算约束。相反，解码本质上是顺序的，因为每一步​
   ​生成一个输出 token（"自回归"），使其成为内存受限。​​键值​​（​KV）缓存​​连接​
    ​这两个阶段，其大小与输入+输出序列长度成正比。尽管在图 1 中放在一起，​
     ​预填充和解码并不紧密耦合，通常在不同的服务器上运行。解耦推理允许​
      ​软件优化（如批处理）使解码不那么内存受限。一项高效 LLM​
       ​推理的综述回顾了许多软件优化。​​<sup>4</sup>​

  ​图 1. LLM 基础 Transformer 模型推理的关键过程。​

​GPU 和 Google 的张量处理单元（Tensor Processing Unit, TPU）是用于训练和​
 ​推理的流行数据中心加速器。历史上，推理版本是从训练系统缩小而来的，例如使用更少的芯片或​
  ​具有更少内存或性能的更小芯片。到目前为止，还没有专门为 LLM​
   ​推理设计的 GPU/TPU。由于预填充类似于训练，而解码有很大不同，两个挑战使得​
    ​GPU/TPU 对解码效率低下。​

### 解码挑战 #1：内存

​自回归解码使推理本质上是内存受限的，而新的软件趋势加剧了​
 ​这一挑战。相反，硬件趋势走向完全不同的方向。​

​**AI 处理器面临内存墙。** ​​当前数据中心​​GPU/TPU 依赖于​​高带宽内存​​（​HBM​），​
 ​并将多个 HBM 堆栈连接到单个单片式加速器专用集成电路（ASIC）​
  ​（见图 2 和表 1）。然而，内存带宽的改进速度慢于计算​
   ​浮点运算次数（FLOPS）。例如，从 2012 年到 2022 年，NVIDIA GPU 的 64 位 FLOPS 增长了 80 倍，​
    ​但带宽仅增长了 17 倍。这一差距将继续扩大。​

                                                                                                                    ​2​

               ​图 2. (a) 高带宽内存（HBM）封装顶视图，(b) HBM 侧视图​.​

                                         ​HBM​       ​HBM2​        ​HBM2E​        ​HBM3​        ​HBM3E​        ​HBM4​

​推出年份​                      ​2013​         ​2016​         ​2019​        ​2022​         ​2023​        ​2026​
 ​最大引脚带宽（千兆比特/秒）​ ​1.0​                  ​2.4​          ​3.6​         ​6.4​          ​9.8​            ​8​
  ​引脚数量​                      ​1024​         ​1024​         ​1024​        ​1024​         ​1024​        ​2048​
   ​堆栈带宽（千兆字节/秒）​              ​128​          ​307​          ​461​         ​819​         ​1254​        ​2048​
    ​每个堆栈最大裸片数​              ​4​             ​8​           ​12​          ​12​           ​16​         ​16​
     ​每个裸片最大容量（吉比字节）​       ​1​             ​1​             ​2​           ​2​            ​3​           ​4​
      ​堆栈最大容量（吉比字节）​         ​4​             ​8​          ​24​          ​24​           ​48​         ​64​
       ​NVIDIA GPU 世代​                    ​Volta V100​ ​Ampere A100​ ​Hopper H100​ ​Blackwell B100​​Rubin R100​
        ​每个 GPU 的 HBM 堆栈数​                                       ​4​            ​5​           ​5​            ​8​           ​8​
                                   ​表 1. 六代 HBM 的关键特性。​

   ​**HBM 成本日益昂贵。** ​​从单个 HBM​​堆栈来看，容量的标准化价格（$/GB）和​
    ​带宽（$/GBps）​​增加​​。图 3(a)​​显示两者从 2023-2025 年均增长了 1.35 倍。​​<sup>5</sup> ​这种​​上升​
     ​是因为随着每个 HBM 堆栈的裸片数和动态随机存取存储器​
      ​（DRAM）密度增长，制造和封装难度增加。相反，图 3(b) 显示标准双倍数据速率​
       ​（DDR4）DRAM 的等效成本​​降低​​。从 2022-2025 年，容量​​成本降至 0.54 倍，带宽成本降至​
        ​0.45 倍。虽然由于意外需求，所有存储和存储设备的价格在 2026 年激增，但我们相信​
         ​从长期来看，HBM 和 DRAM 价格趋势的分歧将持续。​

   ​**DRAM 密度增长正在放缓。** ​​对于单个​​DRAM 裸片，扩展也令人担忧。从 2014 年首次亮相的 8 吉比特 DRAM 裸片实现​
    ​四倍增长将需要 10 年以上。而此前每 3-6 年就能实现四倍增长。​

   ​**纯 SRAM 解决方案不足。** ​Cerebras 和​​Groq 尝试使用充满 SRAM 的全掩模版芯片来​
    ​避免 DRAM 和 HBM 挑战。（Cerebras 甚至使用了晶圆级集成。）虽然在​
     ​公司十年前成立时看似可行，但 LLM 很快就超出了片上 SRAM 容量。两者后来都不得不​
      ​改装外部 DRAM。​

                                                                                                                               ​3​

                           ​(a) HBM 的 $/GB 容量和 $/GBps 带宽成本上升。​

               ​(b) DDR 的 $/GB 容量和 $/GBps 带宽成本下降（来源：见附录）​
      ​图 3. HBM (a) 与 DDR (b) 的单位容量成本和单位带宽成本随时间变化趋势线。​

### 解码挑战 #2：端到端延迟

​**面向用户意味着低延迟。** ​​与需要数周的训练不同，推理与实时请求相关，​
 ​需要在几秒钟或更短时间内响应。低延迟对于面向用户的推理至关重要。（批处理或离线​
  ​推理没有低延迟要求。）根据应用，延迟可以测量为​
   ​所有输出 token 的​​完成时间​​或​​首 token 时间​.​​两者都有挑战：​
        ​●​ ​**完成时间挑战**​。解码一次生成一个​​token，因此输出越长，​
             ​延迟越长。长输出序列会延长延迟，但长输入序列也会更慢​
                                                                                                                     ​4​
        ​因为在解码和预填充期间访问 KV 缓存需要更多时间。每次解码迭代​
         ​具有高内存访问延迟，因为它是内存受限的。​
   ​●​ ​**首 token 时间挑战。** ​​长输入序列​​和 RAG 增加了生成前的工作量，​
          ​从而增加了首 token 时间。推理模型也增加了这一延迟，因为它们​
           ​在第一个用户可见 token 之前生成许多"思维"token。​

​**互连延迟重于带宽。** ​​在 LLM 之前，​​数据中心推理通常在单个芯片上运行，​
 ​而训练需要超级计算机。超级计算机互连可以理解地更注重​
  ​带宽而非延迟。LLM 推理改变了游戏规则：​
      ​●​ ​由于权重很大，LLM 推理现在需要多芯片系统，软件分片意味着​
            ​频繁通信。MoE 和长序列模型进一步增加了系统规模以​
             ​满足更大的内存容量需求。​
       ​●​ ​与训练不同，鉴于解码的小批量大小，网络消息的大小通常很小。​
              ​对于大型网络中频繁的小消息，延迟胜过带宽。​

​表 2 总结了解码推理的主要挑战。只有扩散需要增加​
 ​计算——相对容易实现——因为它在本质上与 Transformer 解码不同。因此，我们专注于​
  ​改进内存和互连延迟的有前景方向，而不是计算。最后四行是​
   ​满足这些需求的研究机会，接下来将介绍。​

                              ​LLM 解码特性与趋势​    ​内存​       ​内存​ ​互连​
                                                                                                       ​计算​
                          ​+ 有前景的研究机会​ ​容量​    ​带宽​    ​延迟​
                         ​传统 Transformer 解码​                       ​✔​            ​✔​
                         ​MoE​                                      ​✔​          ​✔​            ​✔​
                        ​推理模型​                          ​✔​          ​✔​            ​?​

  ​硬件改进的​
                         ​多模态​                               ​✔​          ​✔​            ​?​
   ​驱动因素​
                          ​长上下文​                            ​✔​          ​✔​            ​?​
                         ​RAG​                                      ​✔​          ​✔​            ​?​
                         ​扩散​                                                                         ​✔​

                         ①
                         ​ 高带宽闪存​                    ​✔​                         ​⇧​

  ​有前景的方向​      ​② 近存计算​                                 ​✔​            ​⇧​

                          ​③ 3D 计算-逻辑堆叠​

   ​可以提供帮助​
                                                                                 ​✔​            ​⇧​
                           ​④ 低延迟互连​                                         ​✔​
​表 2. LLM 推理的主要硬件瓶颈和解决方向总结。​​"✔"表示主要瓶颈。在​​表的顶部部分（硬件改进驱动因素）中，​
  ​"?"表示驱动因素派生的互连瓶颈。例如，如果推理模型需要更大的​
   ​系统来满足内存需求，它会通过增加跳数来对互连延迟施加压力。​
    ​同样，如果内存容量或带宽的改进允许用更少的​
     ​加速器芯片进行相同模型的推理，这将有助于降低互连延迟。对于底部部分（有前景的方向），"⇧"​
      ​表示有前景的方向通过缩小整体系统规模来帮助降低互连延迟，​
       ​从而减少跳数。​

                                                                                                                    ​5​

附录：《大语言模型推理硬件的挑战与研究方向》发表于 IEEE Computer。数据来源于 https://jcmit.net/memoryprice，由 John C. McCallum 收集。该网站已不再可用。McCallum 最后一次发布时表示他年纪大了，需要将这项数据收集工作传给下一代。

内存价格历史                                  C:/My Documents/Research/Memprice/memory.xls                                                           copyright 2002, John C. McCallum
X                Y                      日期                      参考文献           页码           公司        容量             成本            速度        内存类型                                   JDR 芯片价格
日期             $/Gbyte                                                                                       KByte            US $            nsec                                                       容量                    US$
                                                                                                                                                                                                           Kbit
         1957        $411,041,792,000          1957               Phister 366           366 C.C.C.                    0.00098            392            10000 Flip-Flop transistor
         1959        $67,947,724,800           1959               Phister 366           366 E.E.Co.                   0.00098            64.8           10000 Flip-Flop - vacuum tube
         1960         $5,242,880,000           1960               Phister 367           367 IBM                       0.00098              5            11500 Core memory for IBM 1401
         1965         $2,642,411,520           1965               Phister 367           367 IBM                       0.00098            2.52            2000 Core Memory for IBM 360/30
         1970           $734,003,200           1970               Phister 367           367 IBM                       0.00098            0.7              770 Core Memory for IBM 370/135
         1973           $399,360,000           1973 Jan           PDP8/e User Price List        DEC                       12             4680                Core memory 8Kwords x 12 bit
         1974           $314,572,800           1974               Phister 367           367 IBM                       0.00098            0.3              800 IC Memory for IBM 370/125
         1975           $421,888,000           1975 Jan           Radio-Electronics             MITS                    0.25             103             1000 Altair 8800 256 Byte Static Board
       1975.08          $180,224,000           1975 Feb                                         MITS                       1             176                 Altair 1K Static Board
       1975.25           $67,584,000           1975 Apr                                         MITS                       4             264                 Altair 4K DRAM Board
       1975.75           $49,920,000           1975 Oct                                         MITS                       4             195                 Altair 4K Static (2102) RAM Board
         1976            $40,704,000           1976 Jan                                         MITS                       4             159                 Altair 4K Static (2102) RAM Board
       1976.17           $48,960,000           1976 Mar                                         MITS                      16             765                 Altair 16K Static RAM Board
       1976.42           $23,040,000           1976 Jun                                         SD Sales                   4              90                 SD Sales 4K Static Board
       1976.58           $32,000,000           1976 Aug                                                                    8             250                 8K Static RAM Board
       1977.08           $36,800,000           1977 Feb                                         TDL                       16             575                 S-100 16K
       1978.17           $28,000,000           1978 Mar                                                                   64             1750                S-100 64K
       1978.25           $29,440,000           1978 Apr                                                                   16             460
       1978.33           $19,200,000           1978 May                                                                   16             300
       1978.5            $24,000,000           1978 Jul                                         Extensis                  64             1500
       1978.58           $16,000,000           1978 Aug                                                                    8             125
       1978.75           $15,200,000           1978 Oct                                                                   32             475
         1979            $10,528,000           1979 Jan           Interface Age         124                               32             329
       1979.75             $6,704,000          1979 Oct                                         SD Sales - Ja             64             419                 S-100, SD Sales/Jade 64K Kit
         1980              $6,480,000          1980 Jan           Interface Age         121                               64             405
         1981              $8,800,000          1981 Jan           Interface Age         141                               64             550
       1981.58             $4,479,200          1981 Aug                                         Jade                      64           279.95
         1982              $3,520,000          1982 Jan           Interface Age         135                              256             880
       1982.17             $4,464,000          1982 Mar           Microsystems                                            64             279
       1982.67             $1,980,000          1982 Sep           BYTE                          California D             256             495
         1983              $2,396,000          1983 Jan           Interface Age         153                              256             599
       1983.67             $1,980,000          1983 Sep           BYTE                          California D             256             495
         1984              $1,378,667          1984 Jan           BYTE                     64                            384             517
       1984.58             $1,330,667          1984 Aug           BYTE                  467 Advanced Comp                384             499                 IBM PC Board, 384K, $199+6*50                                   256          79
         1985               $880,000           1985 Jan           BYTE                  470 Do Kay                       512             440                 IBM 512K $199.95+8*29.97
       1985.33              $720,000           1985 May           BYTE                  507 Do Kay                       512             360                 IBM 512K $199.95+8*19.98                                                    8.95
       1985.42              $550,000           1985 Jun           BYTE                  505 Do Kay                       512             275                 IBM 512K $149+8*15.75                                                       5.95
       1985.5               $420,000           1985 Jul           BYTE                  435 Fortron                      512             210                 IBM 512K $119+7*13                                                          5.95
       1985.58              $349,500           1985 Aug           BYTE                  418 Jade                        2048             699                 2MB J-RAM-2 A&T $699                                            256         3.95
       1985.67              $299,500           1985 Sep           BYTE                  444 Jade                        2048             599                 2MB J-RAM-2 A&T $599                                            256         2.95
       1985.83              $299,500           1985 Nov           BYTE                          Jade                    2048             599                 2MB J-RAM-2 A&T $599                                            256         2.95
       1985.92              $299,500           1985 Dec           BYTE                          Jade                    2048             599                 2MB J-RAM-2 A&T $599                                            256         2.95
         1986               $299,500           1986 Jan           BYTE                          Jade                    2048             599                 2MB J-RAM-2 A&T $599                                            256         2.95
       1986.08              $299,500           1986 Feb           BYTE                          Jade                    2048             599                 2MB J-RAM-2 A&T $599                                            256         2.95
       1986.17              $299,500           1986 Mar           BYTE                          Jade                    2048             599                 2MB J-RAM-2 A&T $599                                            256         2.95
       1986.25              $299,500           1986 Apr           BYTE                          Jade                    2048             599                 2MB J-RAM-2 A&T $599                                            256         2.95
       1986.33              $189,500           1986 May           BYTE                          JDR                     3072            568.5                JDR AT Multifuntion $199.95+49.95+318.60                        256         2.95
       1986.42              $189,500           1986 Jun           BYTE                          JDR                     3072            568.5                JDR AT Multifuntion $199.95+49.95+318.60                        256         2.95
       1986.5               $189,500           1986 Jul           BYTE                          JDR                     3072            568.5                JDR AT Multifuntion $199.95+49.95+318.60                        256         2.95
       1986.58              $189,500           1986 Aug           BYTE                          JDR                     3072            568.5                JDR AT Multifuntion $199.95+49.95+318.60                        256         2.95
       1986.67              $189,500           1986 Sep           BYTE                          JDR                     3072            568.5                JDR AT Multifuntion $199.95+49.95+318.60                        256         2.95
       1986.75              $189,500           1986 Oct           BYTE                          JDR                     3072            568.5                JDR AT Multifuntion $199.95+49.95+318.60                        256         2.95
       1986.92              $189,500           1986 Dec           BYTE                          JDR                     3072            568.5                JDR AT Multifuntion $199.95+49.95+318.60                        256         2.95
         1987               $176,167           1987 Jan           BYTE                  477 JDR                         3072            528.5                JDR AT Multifuntion $139.95+49.95+3*36*2.95                     256         2.95
       1987.08              $176,167           1987 Feb           BYTE                          JDR                     3072            528.5                JDR AT Multifuntion $139.95+49.95+3*36*2.95                     256         2.95
1987.17   $157,000   1987 Mar   BYTE   383 Pine             3072      471       Pine 3MB Multifunction $147+108*3                 256     2.95
1987.25   $153,675   1987 Apr   BYTE         JDR            4096    614.7       JDR MCT-ATRAM 4MB $149.95+39.95+4*36*2.95         256     2.95
1987.33   $153,675   1987 May   BYTE         JDR            4096    614.7       JDR MCT-ATRAM 4MB $149.95+39.95+4*36*2.95         256     2.95
1987.42   $153,675   1987 Jun   BYTE         JDR            4096    614.7       JDR MCT-ATRAM 4MB $149.95+39.95+4*36*2.95         256     2.95
1987.5    $153,675   1987 Jul   BYTE         JDR            4096    614.7       JDR MCT-ATRAM 4MB $149.95+39.95+4*36*2.95         256     2.95
1987.58   $153,675   1987 Aug   BYTE         JDR            4096    614.7       JDR MCT-ATRAM 4MB $149.95+39.95+4*36*2.95         256     2.95
1987.67   $162,823   1987 Sep   BYTE         JDR            3072   488.47       JDR MCT-ATMF 3MB Multifunction                    256     2.95
1987.75   $133,000   1987 Oct   BYTE   322 Advanced Comp    3072      399       AST Advantage AT w/3MB                            256     2.95
1987.83   $162,823   1987 Nov   BYTE         JDR            3072   488.47       JDR MCT-ATMF 3MB Multifunction                    256     2.95
1987.92   $162,823   1987 Dec   BYTE         JDR            3072   488.47       JDR MCT-ATMF 3MB Multifunction                    256     2.95
  1988    $162,823   1988 Jan   BYTE         JDR            3072   488.47       JDR MCT-ATMF 3MB Multifunction                    256     2.95
1988.08   $182,273   1988 Feb   BYTE         JDR            3072   546.82       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*3.49      256     3.49
1988.17   $198,833   1988 Mar   BYTE         JDR            3072    596.5       JDR MCT-ATMF 3MB Multifunc $169.90+426.60         256     3.95
1988.33   $198,833   1988 May   BYTE         JDR            3072    596.5       JDR MCT-ATMF 3MB Multifunc $169.90+426.60         256     3.95
1988.42   $198,833   1988 Jun   BYTE         JDR            3072    596.5       JDR MCT-ATMF 3MB Multifunc $169.90+426.60         256     3.95
1988.5    $504,833   1988 Jul   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1988.58   $504,833   1988 Aug   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1988.67   $504,833   1988 Sep   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1988.75   $504,833   1988 Oct   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1988.83   $504,833   1988 Nov   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1988.92   $504,833   1988 Dec   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
  1989    $504,833   1989 Jan   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1989.08   $504,833   1989 Feb   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1989.17   $504,833   1989 Mar   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1989.25   $504,833   1989 Apr   BYTE         JDR            3072   1514.5       JDR MCT-ATMF 3MB Multifunc $169.90+3*36*12.45     256   12.45
1989.42   $344,273   1989 Jun   BYTE         JDR            3072   1032.82      JDR MCT-ATMF 3MB Multifunc $169.90+3*36*7.99     1024   24.95
1989.5    $197,250   1989 Jul   BYTE   316 Unitex           4096      789       Unitex RAMII-EMS - 4MB $249+36*15.00             1024   19.95
1989.58   $188,250   1989 Aug   BYTE   302 Unitex           4096      753       Everex RAM II 4M-EMS $249+36*14.                 1024   19.95
1989.67   $188,250   1989 Sep   BYTE         Unitex         4096      753       Everex RAM II 4M-EMS $249+36*14.                 1024   13.95
1989.75   $127,875   1989 Oct   BYTE   340 Unitex           8192     1023       Bocaram AT 8MB - $159+72*12                      1024   13.95
1989.83   $116,900   1989 Nov   BYTE         Unitex        10240     1169       Everex RAM 10,000 10MB $179+90*11.               1024   13.95
1989.92   $113,125   1989 Dec   BYTE         Unitex         8192      905       Bocaram AT 8MB - $149+72*10.50                   1024   11.95
  1990    $106,375   1990 Jan   BYTE         Unitex         8192      851       Bocaram AT 8MB - $149+72*9.75                    1024   11.95
1990.17    $98,250   1990 Mar   BYTE         Unitex         8192      786       Bocaram AT 8MB - $149+72*8.50                    1024   11.95
1990.33    $98,250   1990 May   BYTE         Unitex         8192      786       Bocaram AT 8MB - $149+72*8.50                    1024   11.95
1990.42    $89,500   1990 Jun   BYTE         Unitex         8192      716       Bocaram AT 8MB - $140+72*8.00                    1024   11.95
1990.5     $82,750   1990 Jul   BYTE         Unitex         8192      662       Bocaram AT 8MB - $140+72*7.25                    1024   11.95
1990.58    $81,125   1990 Aug   BYTE         Nevada         8192      649       Bocaram AT Plus 8MB - $649                       1024   11.95
1990.67    $71,500   1990 Sep   BYTE   488                  8192      572       Bocaram AT Plus 8MB - $140+72*6.00               1024   11.95
1990.75    $59,000   1990 Oct   BYTE   343 IC Express       1024       59     80 1Mx9-80 SIMM @ $59                              1024   11.95
1990.83    $51,000   1990 Nov   BYTE   453 IC Express       1024       51     80 1Mx9-80 SIMM @ $51                              1024   11.95
1990.92    $45,500   1990 Dec   BYTE   388 IC Express       1024     45.5     80 1Mx9-80 SIMM @ $45.50                           1024     7.95
  1991     $44,500   1991 Jan   BYTE   393 IC Express       1024     44.5     80 1Mx9-80 SIMM @ $44.50                           1024     7.95
1991.08    $44,500   1991 Feb   BYTE   335 IC Express       1024     44.5     80 1Mx9-80 SIMM @ $44.50                           1024     7.95
1991.17    $45,000   1991 Mar   BYTE   374 AMT Internat     1024       45    100 1Mx9-100 SIMM @ $45                             1024     7.95
1991.25    $45,000   1991 Apr   BYTE   373 AMT Internat     1024       45    100 1Mx9-100 SIMM @ $45                             1024     7.95
1991.33    $45,000   1991 May   BYTE   356 AMT Internat     1024       45    100 1Mx9-100 SIMM @ $45                             1024     7.95
1991.42    $43,750   1991 Jun   BYTE   398 IC Express       4096      175     80 4Mx9-80 SIMM @ $175                             1024     6.89
1991.5     $43,750   1991 Jul   BYTE   333 IC Express       4096      175     80 4Mx9-80 SIMM @ $175                             1024     6.89
1991.58    $41,250   1991 Aug   BYTE   321 IC Express       4096      165     80 4Mx9-80 SIMM @ $165                             1024     6.89
1991.67    $46,250   1991 Sep   BYTE   375 Microprocesso    4096      185     80 4Mx9-80 SIMM @ $185                             1024     6.95
1991.75    $45,000   1991 Oct   BYTE   306 Microprocesso    4096      180     80 4Mx9-80 SIMM @ $180                             1024     6.95
1991.83    $39,750   1991 Nov   BYTE   401 Nevada           4096      159     80 4Mx9-80 SIMM @ $159                             1024     5.49
1991.92    $39,750   1991 Dec   BYTE   316 Nevada           4096      159     80 4Mx9-80 SIMM @ $159                             1024     5.49
  1992     $36,250   1992 Jan   BYTE   380 AMT Internat     4096      145     80 4Mx9-80 SIMM @ $145                             1024     5.49
1992.08    $36,250   1992 Feb   BYTE   316 AMT Internat     4096      145     80 4Mx9-80 SIMM @ $145                             1024     5.49
1992.17    $36,250   1992 Mar   BYTE   332 AMT Internat     4096      145     80 4Mx9-80 SIMM @ $145                            36864   179.95
1992.25    $34,750   1992 Apr   BYTE   318 Sii Micros       4096      139       4Mx9-?? SIMM @ $139                             36864   179.95
1992.33    $30,000   1992 May   BYTE   342 AMT Internat     4096      120     80 4Mx9-80 SIMM @ $120                            36864   179.95
1992.42    $32,500   1992 Jun   BYTE   406 AmRam            4096      130     80 4Mx9-80 SIMM @ $130                            36864   179.95
1992.5     $33,500   1992 Jul   BYTE   351 AmRam            4096      134     80 4Mx9-80 SIMM @ $134                            36864   179.95
1992.58   $31,000   1992 Aug   BYTE    324 Worldwide        4096   124    70 4Mx9-70 SIMM @ $124                                        9216   39.95
1992.67   $27,500   1992 Sep   BYTE    350 AMT Internat     4096   110    80 4Mx9-80 SIMM @ $110                                        9216   39.95
1992.75   $26,250   1992 Oct   BYTE    321 AMT Internat     4096   105    80 4Mx9-80 SIMM @ $105                                      36864    149.95
1992.83   $26,250   1992 Nov   BYTE    346 AMT Internat     4096   105    80 4Mx9-80 SIMM @ $105                                      36864    149.95
1992.92   $26,250   1992 Dec   BYTE    302 AMT Internat     4096   105    80 4Mx9-80 SIMM @ $105                                      36864    149.95
  1993    $33,063   1993 Jan   BYTE    307 Cititronics     16384   529      4Mx36-?? SIMM @ $526                                      36864    149.95
1993.08   $27,500   1993 Feb   BYTE    269 Memory Super     4096   110    70 4Mx9-70 SIMM @ $110                                      36864    149.95
1993.17   $27,500   1993 Mar   BYTE    239 Memory Super     4096   110    70 4Mx9-70 SIMM @ $110                                      36864    149.95
1993.25   $27,500   1993 Apr   BYTE    245 Memory Super     4096   110    70 4Mx9-70 SIMM @ $110                                      36864    149.95
1993.33   $27,500   1993 May   BYTE    263 Memory Super     4096   110    70 4Mx9-70 SIMM @ $110                                      36864    149.95
1993.42   $30,000   1993 Jun   BYTE    249 AMT Internat     1024   30    100 1Mx9-100 SIMM @ $30                                      36864    149.95
1993.5    $30,000   1993 Jul   BYTE    266 AMT Internat     1024   30    100 1Mx9-100 SIMM @ $30                                      36864    149.95
1993.58   $30,000   1993 Aug   BYTE    245 AMT Internat     1024   30    100 1Mx9-100 SIMM @ $30                                      36864    149.95
1993.67   $30,000   1993 Sep   BYTE    267 AMT Internat     1024   30    100 1Mx9-100 SIMM @ $30                                      36864    149.95
1993.75   $36,000   1993 Oct   BYTE    260 LA Trade         4096   144    80 4Mx9-80 SIMM @ $144                                      36864    159.95
1993.83   $39,750   1993 Nov   BYTE    360 First Source     4096   159    70 4Mx9-70 SIMM @ $159                                      36864    159.95
1993.92   $35,750   1993 Dec   BYTE    280 West Coast M     4096   143    70 4Mx3x3-70 SIMM @ $143                                    36864    159.95
  1994    $35,750   1994 Jan   BYTE    290 West Coast M     4096   143    70 4Mx3x3-70 SIMM @ $143                                    36864    159.95
1994.08   $35,750   1994 Feb   BYTE    250 West Coast M     4096   143    70 4Mx3x3-70 SIMM @ $143                                    36864    159.95
1994.17   $36,000   1994 Mar   BYTE    251 Nevada           4096   144    80 4Mx9-80 SIMM @ $144                                      36864    159.95
1994.25   $37,250   1994 Apr   BYTE    270 La Trade         4096   149    80 4Mx9-80 SIMM @ $149                                      36864    154.95
1994.33   $37,250   1994 May   BYTE    238 La Trade         4096   149    80 4Mx9-80 SIMM @ $149                                      36864    154.95
1994.42   $37,250   1994 Jun   BYTE    320 La Trade         4096   149    80 4Mx9-80 SIMM @ $149                                      36864    169.95
1994.5    $38,500   1994 Jul   BYTE    239 Nevada           4096   154    80 4Mx9-80 SIMM @ $154                                      36864    169.95
1994.58   $37,000   1994 Aug   BYTE    226 Nevada           1024   37    100 1Mx9-100 SIMM @ $37                                      36864    169.95
1994.67   $34,000   1994 Sep   BYTE    244 Pacific Coast    4096   136    70 4Mx9-70 SIMM @ $136                                      36864    169.95
1994.75   $33,500   1994 Oct   BYTE    259 Pacific Coast    4096   134    70 4Mx9-70 SIMM @ $134                                      36864    159.95
1994.83   $32,250   1994 Nov   BYTE    324 Pacific Coast    4096   129    70 4Mx9-70 SIMM @ $129                                      36864    159.95
1994.92   $32,250   1994 Dec   BYTE    264 Pacific Coast    4096   129    70 4Mx9-70 SIMM @ $129                                      36864    159.95
  1995    $32,250   1995 Jan   BYTE    256 Nevada           4096   129    80 4Mx9-80 SIMM @ $129                                      36864    159.95
1995.08   $32,000   1995 Feb   BYTE    202 First Source     4096   128    70 4Mx9-70 SIMM @ $129                                      36864    159.95
1995.17   $32,000   1995 Mar   BYTE    212 First Source     4096   128    70 4Mx9-70 SIMM @ $129                                      36864    159.95
1995.25   $31,188   1995 Apr   BYTE    254 Pacific Coast   16384   499    70 4Mx36-70 SIMM [72 pin] @ $499                              9216   37.95
1995.33   $31,188   1995 May   BYTE    222 Pacific Coast   16384   499    70 4Mx36-70 SIMM [72 pin] @ $499                              9216   37.95
1995.42   $31,125   1995 Jun   BYTE    286 First Source    16384   498    70 4Mx36-70 SIMM [72 pin] @ $498                            36864    135.29
1995.5    $31,188   1995 Jul   BYTE    213 Pacific Coast   16384   499    70 4Mx36-70 SIMM [72 pin] @ $499                            147456      619
1995.58   $30,563   1995 Aug   BYTE    190 Pacific Coast   16384   489    70 4Mx36-70 SIMM [72 pin] @ $489                            147456      619
1995.67   $33,063   1995 Sep   BYTE    306 Future Micro    16384   529    70 4Mx36-70 SIMM [72 pin] @ $529                            147456      619
1995.75   $33,063   1995 Oct   BYTE    214 Future Micro    16384   529    70 4Mx36-70 SIMM [72 pin] @ $529                            294912     1199
1995.83   $30,875   1995 Nov   BYTE    286 First Source    16384   494    70 4Mx36-70 SIMM [72 pin] @ $494                            294912     1199
1995.92   $30,875   1995 Dec   BYTE    244 First Source    16384   494    70 4Mx36-70 SIMM [72 pin] @ $494                            147456      699
  1996    $29,875   1996 Jan   BYTE    186 First Source    16384   478    70 4Mx36-70 SIMM [72 pin] @ $478                            147456      689
1996.08   $28,750   1996 Feb   BYTE    217 Worldwide       16384   460    70 4Mx36-70 SIMM [72 pin] @ $460                            147456      689
1996.17   $26,125   1996 Mar   BYTE    170 First Source     8192   209    70 2Mx36-70 SIMM [72 pin] @ $209                            36864    133.95
1996.25   $24,688   1996 Apr   BYTE    196 Worldwide       16384   395    70 4Mx36-70 SIMM [72 pin] @ $395                            36864    129.95
1996.33   $17,188   1996 May   BYTE    195 Worldwide       32768   550    60 8Mx36-60 SIMM [72 pin] @ $550      no JDR ads anymore
1996.42   $14,875   1996 Jun   BYTE    186 First Source     8192   119    70 2Mx36-70 SIMM [72 pin] @ $119      Byte appears to be
1996.5    $11,250   1996 Jul   BYTE    180 Worldwide       16384   180    60 4Mx32-60 SIMM [72 pin] @ $180      going downhill in
1996.58   $9,063    1996 Aug   BYTE    164 Worldwide       16384   145    60 4Mx36-60 SIMM [72 pin] @ $145      subscriptions, etc.
1996.67   $8,438    1996 Sep   BYTE    192 Worldwide       16384   135    60 4Mx36-60 SIMM [72 pin] @ $135
1996.75   $8,000    1996 Oct   BYTE    181 First Source    16384   128    70 4Mx36-70 SIMM [72 pin] @ $128
1996.83   $5,250    1996 Nov   BYTE    210 First Source     8192   42     70 2Mx32-70 SIMM [72 pin] @ $42
1996.92   $5,250    1996 Dec   BYTE    177 First Source     8192   42     70 2Mx32-70 SIMM [72 pin] @ $42
  1997    $4,625    1997 Jan   BYTE    153 First Source     8192   37     60 2Mx32-60 SIMM EDO [72 pin] @ $37
1997.08   $3,625    1997 Feb   BYTE    169 Memory On-Lin    8192   29     60 2Mx32-60 SIMM EDO [72 pin] @ $29
1997.17   $3,000    1997 Mar   BYTE    167 Memory On-Lin    8192   24     60 2Mx32-60 SIMM EDO [72 pin] @ $24
1997.25   $3,000    1997 Apr   BYTE    166 Memory On-Lin    8192   24     60 2Mx32-60 SIMM EDO [72 pin] @ $24
1997.33   $3,000    1997 May   BYTE    147 Memory On-Lin    8192   24     60 2Mx32-60 SIMM EDO [72 pin] @ $24
1997.42   $3,688    1997 Jun   BYTE    163 Memory On-Lin   16384   59     60 4Mx32-60 SIMM EDO [72 pin] @ $59
1997.5    $4,000    1997 Jul   Pcmag   401 Miami Int'l      8192   32     70 2Mx32-? SIMM EDO [72 pin] @ $32    last Byte
1997.58   $4,125    1997 Aug   Pcmag   416 Bason Memory     8192   33     70 2Mx32-? SIMM FPM [72 pin] @ $33
1997.67   $3,625   1997         Sep23 Pcmag   306 Miami Int'l      16384      58    ???
1997.75   $3,406   1997         Oct21 Pcmag   339 Miami Int'l      32768     109    ???
1997.83   $3,250   1997         Nov18 Pcmag   315 LA Trade         32768     104    8Mx32-? SIMM EDO [72 pin] @ $104
1997.92   $2,156   1997         Dec16 Pcmag   329 Computer Amer    32768      69    8Mx32-? SIMM EDO [72 pin] @ $69
  1998    $2,156   1998         Jan20 Pcmag   277 Computer Amer    32768      69    8Mx32-? SIMM EDO [72 pin] @ $69
1998.08     $906   1998         Feb24 Pcmag   261 Computer Amer    32768      29    8Mx32-? SIMM EDO [72 pin] @ $29
1998.17     $969   1998         Mar10 Pcmag   302 Computer Amer    32768      31    8Mx32-? SIMM EDO [72 pin] @ $31
1998.25   $1,219   1998         Apr21 Pcmag   258 Computer Amer    32768      39    8Mx32-? SIMM EDO [72 pin] @ $39
1998.33   $1,188   1998         May26 Pcmag   294 Computer Amer    32768      38    8Mx32-? SIMM EDO [72 pin] @ $38
1998.42     $969   1998         Jun30 Pcmag   296 Computer Amer    32768      31    8Mx32-? SIMM EDO [72 pin] @ $31
1998.58   $1,031   1998 Aug          Pcmag    388 Computer Serv    32768      33    4Mx64-? DIMM SDRAM @ $33
1998.67     $969   1998         Sep22 Pcmag   279 Computer Serv    32768      31    8Mx32-? SIMM EDO [72 pin] @ $31
1998.75   $1,156   1998         Oct20 Pcmag   293 Computer Serv    32768      37    8Mx32-? SIMM EDO [72 pin] @ $37
1998.83     $844   1998         Nov17 Pcmag   286 Discount Memo    32768      27    8Mx32-? SIMM FPM [72 pin] @ $27
1998.92     $844   1998          Dec1 Pcmag   390 Discount Memo    32768      27    8Mx32-? SIMM FPM [72 pin] @ $27
1999.08   $1,438   1999          Feb9 Pcmag   263 Memory Liquid    32768      46    8Mx32-? SIMM FPM [72 pin] @ $46
1999.13     $844   1999         Feb23 Pcmag   226 Discount Memo    32768      27    8Mx32-? SIMM FPM [72 pin] @ $27
1999.17   $1,250   1999         Mar23 Pcmag   261 Tiger System     65536    79.99   64 MB DIMM PC-100 @ $79.99
1999.25   $1,250   1999         Apr20 Pcmag   277 TigerDirect.c    65536    79.99   64 MB DIMM PC-100 @ $79.99
1999.33     $859   1999         May25 Pcmag   273 TigerDirect.c    65536    54.99   64 MB DIMM PC-100 @ $54.99
1999.5      $781   1999 Jul99        Pcmag    323 TigerDirect.c   131072    99.99   128 MB DIMM PC-100 @ $99.99
1999.67     $868   1999         Sep21 Pcmag   222 www.crucial.c   131072   111.14   128 MB DIMM PC-100 @ $111.14
1999.75   $1,039   1999         Oct19 Pcmag   219 www.crucial.c    65536    66.49   64 MB DIMM PC-100 @ $66.49
1999.83   $1,336   1999         Nov16 Pcmag   247 www.crucial.c   131072   170.99   128 MB DIMM PC-100 @ $170.99
1999.92   $2,348   1999          Dec1 Pcmag   287 www.crucial.c   131072   300.59   128 MB DIMM PC-100 @ $300.59
  2000    $1,561   2000         Jan18 Pcmag    14 Crucial Techn    65536    99.89   64 MB DIMM PC-100 @ $99.89
2000.08   $1,476   2000         Feb18 Pcmag    18 Crucial Techn    65536    94.49   64 MB DIMM PC-100 @ $94.49
2000.17   $1,078   2000         Mar21 Pcmag   214 StarSurplus.c    65536      69    64 MB DIMM PC-100 @ $69
2000.25     $844   2000         Apr18 Pcmag    16 Crucial Techn    65536    53.99   64 MB DIMM PC-100 @ $53.99
2000.33     $695   2000          May9 Pcmag   254 StarSurplus.c   131072      89    128 MB DIMM PC-100 @ $89
2000.42     $900   2000         Jun27 Pcmag    18 Crucial Techn    65536    57.59   64 MB DIMM PC-100 @ $57.59
2000.5      $773   2000 Jul          Pcmag    228 StarSurplus.c   131072      99    128 MB DIMM PC-133 @ $99
2000.58     $844   2000 Aug          Pcmag     18 Crucial Techn    65536    53.99   64 MB DIMM PC-100 @ $53.99
2000.67   $1,069   2000          Sep1 Pcmag    18 Crucial Techn    65536    68.39   64 MB DIMM PC-133 @ $68.39         only advert for RAM
2000.75   $1,125   2000          Oct3 Pcmag    18 Crucial Techn    65536    71.99   64 MB DIMM PC-133 @ $71.99         only advert for RAM
2000.83   $1,125   2000          Nov7 Pcmag    18 Crucial Techn    65536    71.99   64 MB DIMM PC-133 @ $71.99         only advert for RAM
2000.92     $900   2000          Dec5 Pcmag    19 Crucial Techn    65536    57.59   64 MB DIMM PC-133 @ $57.59         discount for web purchase
  2001      $745   2001          Jan2 Pcmag    19 Crucial Techn    65536    47.69   64 MB DIMM PC-133 @ $47.69         discount for web purchase
2001.08     $464   2001          Feb6 Pcmag    90 Crucial Techn   131072    59.39   128 MB DIMM PC-133 @ $59.39        discount for web purchase
2001.17     $464   2001          Mar6 Pcmag    99 Crucial Techn   131072    59.39   128 MB DIMM PC-133 @ $59.39        discount for web purchase
2001.25     $383   2001          Apr3 Pcmag   178 StarSurplus.c   131072      49    128 MB DIMM PC-133 @ $49
2001.33     $387   2001          May8 Pcmag    85 Crucial Techn   131072    49.49   128 MB DIMM PC-100 @ $49.49        discount for web purchase
2001.42     $305   2001         Jun12 Pcmag   207 StarSurplus.c   131072      39    128 MB DIMM PC-133 @ $39
2001.5      $352   2001 Jul          Pcmag    143 Crucial Techn   262144    89.99   256 MB DDR PC2100 @ $89.99         discount for web purchase
2001.5      $270   2001 Jul          Pcmag    196 iMemoryMall.c   262144      69    256 MB DIMM PC-133 @ $69
2001.58     $191   2001 Aug          Pcmag    169 StarSurplus.c   262144      49    256 MB DIMM PC-133 @ $49
2001.67     $191   2001          Sep4 Pcmag   215 StarSurplus.c   262144      49    256 MB DIMM PC-133 @ $49
2001.75     $169   2001         Oct16 Pcmag    60 Crucial Techn   131072    21.59   128 MB DIMM PC-133 @ $21.59        discount for web purchase
2001.77     $148   2001         Oct30 Pcmag   161 Crucial Techn   131072    18.89   128 MB DIMM PC-133 @ $18.89        discount for web purchase
2002.08     $134   2002         Feb12 Pcmag    47 Crucial Techn   262144    34.19   256 MB DIMM PC-133 @ $34.19
2002.08     $207   2002         Feb12 Pcmag    47 Crucial Techn   262144    53.09   256 MB DDR PC2100 @ $53.09
2002.25     $193   2002          Apr9 Pcmag   133 StarSurplus.c   524288      99    512 MB DIMM PC-133 @ $99
2002.33     $193   2002          May7 Pcmag   132 StarSurplus.c   524288      99    512 MB DIMM PC-133 @ $99
2002.42     $330   2002         Jun30 Pcmag    68 Crucial Techn   131072    42.29   128 MB DIMM PC-133 @ $42.29
2002.58     $193   2002         Aug02 Pcmag    49 Crucial Techn   262144    49.49   256 MB DIMM PC-133 @ $49.49
2002.75     $193   2002          Oct1 Pcmag   115 Crucial Techn   262144    49.49   256 MB DIMM PC-133 @ $49.49
2003.17     $176   2003         Mar25 Pcmag    95 NewEgg.com      262144      45    256 MB DIMM DDR-2100 @ $45
2003.25     $76    2003         Apr22 Pcmag   133 StarSurplus.c   524288      39    512 MB DIMM PC-133 @ $39
2003.33     $126   2003         May27 Pcmag    95 NewEgg.com      524288     64.5   512 MB DIMM DDR-2700 @ $64.50
2003.42     $115   2003         Jun17 Pcmag   137 HardDrive.com   524288      59    512 MB DIMM PC-133 @ $59
2003.5      $133   2003 July         Pcmag    101 Crucial Techn   262144    33.99   256 MB DIMM DDR-2100 @ $33.99
2003.58   $129   2003          Aug19 Pcmag    54 Crucial Techn   524288     65.99            512 MB DIMM SDRAM @ $65.99                       DDR at $72.99
2003.67   $143   2003          Sep16 Pcmag    64 Crucial Techn   524288     72.99            512 MB DIMM SDRAM @ $72.99                       DDR at $86.99
2003.75   $148   2003           Oct1 Pcmag    54 Crucial Techn   524288     75.99            512 MB DIMM SDRAM @ $75.99                       DDR at $86.99
2003.83   $160   2003          Nov25 Pcmag    82 Crucial Techn   524288     81.99            512 MB DIMM PC-133 @ $81.99                      DDR at $85.99
2003.99   $166   2003          Dec30 Pcmag    37 Crucial Techn   524288     84.99            512 MB DIMM PC-133 @ $84.99                      DDR at $85.99
  2004    $174   2004 Jan           Pcmag    143 NewEgg.com      524288        89            512 MB DIMM DDR-3200 @ $89
2004.08   $148   2004          Feb17 Pcmag    78 NewEgg.com      524288        76            512 MB DIMM DDR-3200 @ $76                       GEIL
2004.17   $146   2004          Mar16 Pcmag   115 NewEgg.com      524288        75            512 MB DIMM DDR-3200 @ $75                       GEIL
2004.33   $156   2004           May4 Pcmag    19 NewEgg.com      524288        80            512 MB DIMM DDR-3200 @ $76                       GEIL
2004.42   $203   2004           Jun8 Pcmag    19 NewEgg.com      524288       104            512 MB DIMM DDR-3200 @ $104                      GEIL
2004.5    $176   2004 July          Pcmag     19 NewEgg.com      524288        90            512 MB DIMM DDR-3200 @ $90                       Kingston
2005.25   $185   2005          Apr12 Pcmag    24 NewEgg.com      1048576      189            2x512 MB DIMM DDR-3200 @ $90                     Mushkin
2005.42   $149   2005           Jun7 Pcmag    20 NewEgg.com      1048576      153            1 GB DIMM DDR PC-3200Pro @ $153                  Corsair
2005.83   $116   2005           Nov8 Pcmag    67 NewEgg.com      1048576      119            1 GB DIMM DDR2-533 @ $119

2005.92   $185   2005           Dec6 Pcmag   139 NewEgg.com      1048576      189            2x512 MB DIMM DDR-4800 @ $189
2006.17   $112   2006          Mar21 Pcmag    66 NewEgg.com      2097152   229.81            2x1 GB DIMM DDR-500 PC4000 @ $229.81             OCZ Gold
2006.33   $73    2006          May25 Web        NewEgg.com       2097152   148.99            2x1 GB DIMM DDR2-667 @ $148.99 free shipping     OCZ Gold
2006.5    $82    2006          Jul23 Web        NewEgg.com       1048576    83.99            1GB DIMM DDR2-667 @$83.99                        Kingston
2006.67   $73    2006           Sep1 Web        NewEgg.com       2097152   149.99            2x1 GB DIMM DDR2-667 @ $179.99-$30 rebate + 4.99 OCZ Gold
2006.75   $88    2006           Oct5 Web        NewEgg.com       2097152   179.98            2x1 GB DIMM DDR2-667 @ $214.99-$40 rebate + 4.99 PQi
2006.83   $98    2006          Nov25 Web        NewEgg.com       2097152   199.99            2x1 GB DIMM DDR2-800 @ $199.99 + free shipping   G. Skill
2006.99   $92    2006          Dec21 Web        NewEgg.com       1048576    93.98            1GB DIMM DDR-400 @$88.99 + 4.99 shipping         Wintec
  2007    $82    2007          Jan28 Web        NewEgg.com       1048576    83.98            1GB DIMM DDR-400 @$78.99 + 4.99 shipping         PQi
2007.08   $78    2007          Feb28 Web        NewEgg.com       1048576    79.98            1GB DIMM DDR2-800 @ $74.99 + $4.99 shipping      Patriot
2007.17   $66    2007          Mar15 Web        NewEgg.com       2097152   134.98            2x1 GB DIMM DDR2-667 @ $129.99 + 4.99 shipping   Wintec
2007.33   $46    2007           May7 Web        NewEgg.com       2097152    94.99 5-5-5-18   2x1 GB DIMM DDR2-800 @ $94.99 + free shipping    A-Data
2007.5    $39    2007          July9 Web        NewEgg.com       2097152    78.98 cas 5      2x1 GB DIMM DDR2-667 @ $73.99 + 4.99 shipping    Super Talent
2007.67   $35    2007 Sept30        Web         NewEgg.com       2097152    71.98 cas 5      2x1 GB DIMM DDR2-800 @ $66.99 + 4.99 shipping    Mushkin
2007.75   $32    2007          Oct16 Web        NewEgg.com       2097152    65.98 5-5-5-18   2x1 GB DIMM DDR2-800 @ $60.99 + 4.99 shipping    A-Data
2007.83   $24    2007          Nov10 Web        NewEgg.com       2097152    49.98            2x1 GB DIMM DDR2-667 @ $44.99 + 4.99 shipping    Kingston
2007.92   $24    2007          Dec05 Web        NewEgg.com       2097152    49.95 5-5-5-15   2x1 GB DIMM DDR2-800 @ $49.95 + free shipping    G.Skill
  2008    $23    2008          Jan18 Web        NewEgg.com       4194304    94.99 5-5-5-15   2x2 GB DIMM DDR2-800 @ $94.99 + free shipping    G.Skill
2008.08   $22    2008          Feb20 Web        NewEgg.com       2097152    44.99 5-5-5-15   2x1 GB DIMM DDR2-800 @ $44.99 + free shipping    G.Skill
2008.33   $22    2008          May18 Web        NewEgg.com       2097152    44.99 5-5-5-15   2x1 GB DIMM DDR2-800 @ $44.99 + free shipping    G.Skill
2008.5    $21    2008          Jul07 Web        NewEgg.com       4194304    84.98 5-5-5-18   2x2 GB DIMM DDR2-800 @ $77.99 + 5.99 shipping    A-Data
2008.58   $18    2008          Aug21 Web        NewEgg.com       2097152    35.99            2x1 GB DIMM DDR2-667 @ $35.99 + free shipping    Crucial
2008.67   $15    2008          Sep25 Web        NewEgg.com       2097152    29.99 cas 5      2x1 GB DIMM DDR2-667 @ $29.99 + free shipping    Crucial
2008.83   $11    2008          Nov14 Web        NewEgg.com       4194304    44.99 5-5-5-15   2x2 GB DIMM DDR2-800 @ $49.99 + free shipping    G.Skill
2008.92   $10    2008          Dec14 Web        NewEgg.com       4194304    39.99 5-5-5-15   2x2 GB DIMM DDR2-800 @ $39.99 + free shipping    G.Skill
  2009    $10    2009          Jan19 Web        NewEgg.com       4194304    39.99 5-5-5-15   2x2 GB DIMM DDR2-800 @ $39.99 + free shipping    G.Skill
2009.08   $11    2009          Feb14 Web        NewEgg.com       2097152    21.99 cas 6      2x1 GB DIMM DDR2-800 @ $21.99 + free shipping    Kingston
2009.25   $10    2009          Apr03 Web        NewEgg.com       4194304    42.99 5-5-5-15   2x2 GB DIMM DDR2-800 @ $42.99 + free shipping    G.Skill
2009.42   $11    2009          Jun03 Web        NewEgg.com       4194304    46.99 5-5-5-18   2x2 GB DIMM DDR2-800 @ $46.99 + free shipping    Corsair
2009.5    $11    2009          Jul02 Web        NewEgg.com       4194304    44.99 5-5-5-18   2x2 GB DIMM DDR2-800 @ $44.99 + free shipping    Corsair
2009.58   $13    2009          Aug20 Web        NewEgg.com       4194304    51.99 5-5-5-15   2x2 GB DIMM DDR2-800 @ $51.99 + free shipping    G.Skill
2009.75   $18    2009          Oct07 Web        NewEgg.com       4194304    74.99 5-5-5-15   2x2 GB DIMM DDR2-1066 @ $74.99 + free shipping   Patriot
2009.92   $21    2009          Dec12 Web        NewEgg.com       2097152    41.99            1x2 GB DIMM DDR2-800 @ $41.99 + free shipping    Crucial
  2010    $19    2010          Jan15 Web        NewEgg.com       4194304    77.99 5-5-5-15   2x2 GB DIMM DDR2-800 @ $77.99 + free shipping    Wintec
2010.08   $20    2010          Feb11 Web        NewEgg.com       4194304    82.78 cas 5      2x2 GB DIMM DDR2-667 @ $79.99 + 2.99 shipping    Patriot
2010.17   $20    2010          Mar10 Web        NewEgg.com       2097152    39.99 cas 5      2x1 GB DIMM DDR2-800 @ $39.99 + free shipping    Wintec
2010.33   $24    2010          May09 Web        NewEgg.com       4194304    98.98 cas 5      2x2 GB DIMM DDR2-800 @ $92.99 + 5.99 shipping    PQi
2010.5    $21    2010          Jul25 Web        NewEgg.com       4194304    85.98 9-9-9-20   2x2 GB DIMM DDR3-1333 @ $84.99 + 0.99 shipping
2010.58   $22    2010          Aug26 Web        NewEgg.com       4194304    89.99 9-9-9-24   2x2 GB DIMM DDR3-1333 @ $89.99 + free shipping   Patriot
2010.75   $17    2010          Oct07 Web        NewEgg.com       4194304    69.99 7-7-7-20   2x2 GB DIMM DDR3-1066 @ $69.99 + free shipping   OCZ Gold
2010.83   $15    2010          Nov16 Web        NewEgg.com       4194304    59.99 9-9-9-24   2x2 GB DIMM DDR3-1333 @ $59.99 + free shipping   Mushkin
2010.92   $12    2010          Dec10 Web        NewEgg.com       8388608    99.99 9-9-9-24   2x4 GB DIMM DDR3-1333 @ $99.99 + free shipping   Mushkin
  2011    $10    2011          Jan21 Web        NewEgg.com       4194304    40.98 cas 9      2x2 GB DIMM DDR3-1333 @ $40.98 + free shipping   A-Data
2011.08   $10    2011          Feb12 Web        NewEgg.com       4194304    41.99 cas 9      1x4 GB DIMM DDR3-1333 @ $41.99 + free shipping   Kingston
2011.33   $10    2011          May06 Web        NewEgg.com       8388608    81.99 9-9-9-24   2x4 GB DIMM DDR3-1333 @ $81.99 + free shipping   GEIL
2011.42    $9    2011          Jun22 Web        NewEgg.com       8388608    69.99 cas 9      2x4 GB DIMM DDR3-1333 @ $69.99 + free shipping   Kingston
2011.67    $5    2011          Sep02 Web        NewEgg.com       4194304    21.99 cas 9      1x4 GB DIMM DDR3-1333 @ $21.99 + free shipping   Crucial
2011.75   $5    2011   Oct17 Web   NewEgg.com    8388608    41.99 cas 9       2x4 GB DIMM DDR3-1333 @ $41.99 + free shipping   PNY Optima
  2012    $5    2012   Jan12 Web   NewEgg.com    8388608    39.99 9-9-9-24    2x4 GB DIMM DDR3-1600 @ $39.99 + free shipping   Corsair
2012.08   $5    2012   Feb13 Web   NewEgg.com    8388608    39.99 cas 9       2x4 GB DIMM DDR3-1600 @ $39.99 + free shipping   Kingston
2012.25   $5    2012   Apr08 Web   NewEgg.com    8388608    40.99 9-9-9-24    2x4 GB DIMM DDR3-1333 @ $40.99 + free shipping   Patriot
2012.33   $5    2012   May24 Web   NewEgg.com    8388608    39.99 9-9-9-24    2x4 GB DIMM DDR3-1333 @ $39.99 + free shipping   Team Elite
2012.58   $5    2012   Aug20 Web   NewEgg.com   1.70E+07    77.99 cas 9       2x8 GB DIMM DDR3-1333 @ $77.99 + free shipping   Kingston
2012.67   $4    2012   Sep21 Web   NewEgg.com   1.70E+07    64.79 10-10-10-28 2x8 GB DIMM DDR3-1600 @ $64.79 + free shipping   GEIL EVO Corsa
2012.83   $4    2012   Nov17 Web   NewEgg.com    8388608    29.99 cas 9       2x4 GB DIMM DDR3-1333 @ $29.99 + free shipping   Crucial Ballistix
  2013    $4    2013   Jan17 Web   NewEgg.com    8388608    34.99 9-9-9-24    2x4 GB DIMM DDR3-1600 @ $34.99 + free shipping   Wintec One
2013.08   $5    2013   Feb23 Web   NewEgg.com   1.70E+07    88.99 9-9-9-28    2x8 GB DIMM DDR3-1600 @ $88.99 + free shipping   GEIL EVO Corsa
2013.33   $7    2013   May18 Web   NewEgg.com   1.70E+07   109.99 9-10-9-28   2x8 GB DIMM DDR3-1866 @ $109.99 + free shipping GEIL
2013.42   $6    2013   Jun30 Web   NewEgg.com    8388608    49.99 cas 9       2x4 GB DIMM DDR3-1333 @ $49.99 + free shipping
2013.58   $7    2013   Aug09 Web   NewEgg.com    8388608    59.99    9-9-2009 2x4 GB DIMM DDR3-1333 @ $59.99 + free shipping   WINTEC value
2013.67   $6    2013   Sep07 Web   NewEgg.com    8388608    52.99 cas 10      1x8 GB DIMM DDR3-1600 @ $52.99 + free shipping   Crucial
2013.75   $8    2013   Oct16 Web   NewEgg.com   1.70E+07   133.99 10-11-10-30 2x8 GB DIMM DDR3-1866 @ $133.99 + free shipping Patriot Intel ExMLE
2013.83   $9    2013   Nov10 Web   NewEgg.com    8388608    69.99 cas 9       1x8 GB DIMM DDR3-1600 @ $69.99 + free shipping   Crucial Ballistix Sport
2013.92   $8    2013   Dec23 Web   NewEgg.com   1.70E+07   129.99 cas 11      2x8 GB DIMM DDR3-1600 @ $129.99 + free shipping Silicon Power
2014.08   $10   2014   Feb08 Web   NewEgg.com    4194304    38.99 cas 10      1x4 GB DIMM DDR3-1600 @ $38.99 + free shipping   Patriot Viper 3
2014.17   $8    2014   Mar13 Web   NewEgg.com    8388608    64.99 cas 9       2x4 GB DIMM DDR3-1600 @ $64.99 + free shipping   HyperX XMP
2014.25   $7    2014   Apr10 Web   NewEgg.com    4194304    29.99 11-11-11-28 1x4 GB DIMM DDR3-1600 @ $29.99 + free shipping   Team
2014.42   $8    2014   Jun19 Web   NewEgg.com    8388608    64.99 9-9-9-24    2x4 GB DIMM DDR3-1333 @ $64.99 + free shipping   Team Elite
2014.58   $9    2014   Aug02 Web   NewEgg.com    8388608    69.99 9-9-9-24    2x4 GB DIMM DDR3-1600 @ $69.99 + free shipping   Team Vulcan
2014.67   $9    2014   Sep13 Web   NewEgg.com    8388608    69.99 9-9-9-24    2x4 GB DIMM DDR3-1600 @ $69.99 + free shipping   Team Vulcan
2014.83   $9    2014   Nov11 Web   NewEgg.com    4194304    34.99 11-11-11-30 1x4 GB DIMM DDR3-1600 @ $34.99 + free shipping   Pareema
  2015    $8    2015   Jan22 Web   NewEgg.com    8388608    63.99 cas 10      1x8 GB DIMM DDR3-1866 @ $63.99 + free shipping   Hypexx Fury
2015.08   $7    2015   Feb15 Web   NewEgg.com    8388608    59.99 cas 11      2x4 GB DIMM DDR3-1600 @ $59.99 + free shipping   Crucial
2015.25   $6    2015   Apr11 Web   NewEgg.com    8388608    49.99 11-11-11-28 2x4 GB DIMM DDR3-1600 @ $49.99 + free shipping   Avexir
2015.33   $6    2015   May15 Web   NewEgg.com   1.70E+07    91.99 9-9-9-24    2x8 GB DIMM DDR3-1600 @ $91.99 + free shipping   Team Vulcan
2015.5    $5    2015   Jul10 Web   NewEgg.com    8388608    39.99 11-11-11-28 1x8 GB DIMM DDR3-1600 @ $39.99 + free shipping   Team Elite
2015.58   $5    2015   Aug23 Web   NewEgg.com   1.70E+07    73.99 9-9-9-24    2x8 GB DIMM DDR3L-1600 @ $73.99 + free shipping Mushkin Enhanced ECO2
2015.67   $4    2015   Sep22 Web   NewEgg.com    8388608    34.99 9-9-9-24    2x4 GB DIMM DDR3-1333 @ $34.99 + free shipping   Team Elite
2015.75   $4    2015   Oct24 Web   NewEgg.com   1.70E+07    68.99 9-9-9-24    2x8 GB DIMM DDR3-1600 @ $68.99 + free shipping   Team Dark
2015.83   $4    2015   Nov21 Web   NewEgg.com   1.70E+07    62.99 9-9-9-24    2x8 GB DIMM DDR3-1600 @ $62.99 + free shipping   V-Color OC
2015.92   $4    2015   Dec18 Web   NewEgg.com   1.70E+07    59.99 10-10-10-27 2x8 GB DIMM DDR3-1600 @ $59.99 + free shipping   Team Vulcan
2016.08   $4    2016   Feb14 Web   NewEgg.com   1.70E+07    58.99 9-9-9-24    2x8 GB DIMM DDR3L-1600 @ $58.99 + free shipping Mushkin Ehanced Essentials
2016.25   $3    2016   Apr11 Web   NewEgg.com   1.70E+07    49.99 9-9-9-24    2x8 GB DIMM DDR3L-1600 @ $49.99 + free shipping Mushkin Ehanced Essentials
2016.33   $3    2016   May18 Web   NewEgg.com   1.70E+07    48.99 15-15-15-35 2x8 GB DIMM DDR4-2133 @ $48.99 + free shipping   Team Elite Plus
2016.42   $3    2016   Jun20 Web   NewEgg.com   1.70E+07    44.99 10-11-10-30 2x8 GB DIMM DDR3-1866 @ $44.99 + free shipping   V-Color OC Series
2016.5    $3    2016   Jul22 Web   NewEgg.com   1.70E+07    49.99 9-9-9-24    2x8 GB DIMM DDR3-1600 @ $49.99 + free shipping   Team Vulcan
2016.58   $4    2016   Aug22 Web   NewEgg.com   1.70E+07    57.99 9-9-9-24    2x8 GB DIMM DDR3-1600 @ $57.99 + free shipping   Team Vulcan
2016.75   $4    2016   Oct15 Web   NewEgg.com   3.40E+07   114.99 15-15-15-35 2x16 GB DIMM DDR4-2133 @ $114.99 + free shipping G. Skill Aegis
2016.83   $4    2016   Nov15 Web   NewEgg.com   1.70E+07    67.99 15-15-15-36 2x8 GB DIMM DDR4-2133 @ $67.99 + free shipping   GEIL EVO Potenza
2016.92   $5    2016   Dec21 Web   NewEgg.com   1.70E+07    74.99 16-16-16-36 2x8 GB DIMM DDR4-3000 @ $74.99 + free shipping   Team Dark
  2017    $5    2017   Jan15 Web   NewEgg.com   1.70E+07    79.99 16-18-18-38 2x8 GB DIMM DDR4-3000 @ $79.99 + free shipping   Team Vulcan
2017.17   $5    2017   Mar12 Web   NewEgg.com   1.70E+07    89.99 11-11-11-27 2x8 GB DIMM DDR3-2133 @ $89.99 + free shipping   Ballistic Elite
2017.33   $6    2017   May05 Web   NewEgg.com   3.40E+07   185.99 15-15-15-36 2x16 GB DIMM DDR4-2133 @ $185.99 + free shipping GEIL Forza
2017.42   $5    2017   Jun22 Web   NewEgg.com   1.70E+07    89.99 9-9-9-24    2x8 GB DIMM DDR3-1600 @ $89.99 + free shipping   Team Dark
2017.5    $6    2017   Jul22 Web   NewEgg.com   1.70E+07    95.99 9-9-9-24    2x8 GB DIMM DDR3-1600 @ $95.99 + free shipping   Adata XPG V1.0
2017.67   $6    2017   Sep19 Web   NewEgg.com    8388608    49.99 9-9-9-24    2x4 GB DIMM DDR3-1600 @ $49.99 + free shipping   Team Vulcan
2017.75   $7    2017   Oct27 Web   NewEgg.com   1.70E+07   109.99             2x8 GB DIMM DDR3-1600 @ $109.99 + free shipping Team Elite Plus
2017.92   $7    2017   Dec12 Web   NewEgg.com   1.70E+07   115.99             2x8 GB DIMM DDR3-1600 @ $115.99 + free shipping Silicon Power
2018.08   $7    2018   Feb14 Web   NewEgg.com   1.70E+07   108.99             2x8 GB DIMM DDR3-1600 @ $108.99 + free shipping Silicon Power
2018.17   $7    2018   Mar23 Web   NewEgg.com   1.70E+07   113.99             2x8 GB DIMM DDR3-1600 @ $113.99 + free shipping Team Dark
2018.33   $7    2018   May11 Web   NewEgg.com   1.70E+07   111.98             2x8 GB DIMM DDR3-1600 @ $110.99 + $0.99 shipping Team Dark
2018.42   $6    2018   Jun19 Web   NewEgg.com   1.70E+07   104.99 11-11-11-28 2x8 GB DIMM DDR3-1600 @ $104.99 + free shipping Adata XPG V1.0
2018.5    $7    2018   Jul08 Web   NewEgg.com   1.70E+07   110.98 9-9-9-24    2x8 GB DIMM DDR3-1600 @ $109.99 + $0.99 shipping Team Vulcan
2018.58   $6    2018   Aug24 Web   NewEgg.com   1.70E+07   100.98             2x8 GB DIMM DDR3-1600 @ $99.99 + $0.99 shipping Team Dark
2018.67   $5    2018   Sep20 Web   NewEgg.com   1.70E+07    89.99 11-11-11-28 2x8 GB DIMM DDR3-1600 @ $89.99 + free shipping   G.Skill
2018.83   $5    2018   Nov11 Web   NewEgg.com   1.70E+07    82.99 11-11-11-28 2x8 GB DIMM DDR3L-1600 @ $82.99 + free shipping Mushkin Enhanced Essentials
2018.92   $5    2018   Dec16 Web   NewEgg.com    8388608    37.99             1x8 GB DIMM DDR3-1333 @ $37.99 + free shipping   G.Skill Value Series
  2019    $4    2019   Jan17 Web   NewEgg.com   1.70E+07    69.99 11-11-11-28 2x8 GB DIMM DDR3L-1600 @ $69.99 + free shipping Mushkin Enhanced Essentials
2019.08      $4    2019   Feb11 Web     NewEgg.com   1.70E+07    69.99 11-11-11-28 2x8 GB DIMM DDR3L-1600 @ $69.99 + free shipping Mushkin Enhanced Essentials
2019.17      $4    2019   Mar17 Web     NewEgg.com   1.70E+07    68.99 11-11-11-28 2x8 GB DIMM DDR3L-1600 @ $68.99 + free shipping Mushkin Enhanced Essentials
2019.25      $4    2019   Apr21 Web     NewEgg.com   1.70E+07    60.98 11-11-11-28 2x8 GB DIMM DDR3-1600 @ $59.99 + $0.99 shipping G.Skill Value
 2019.33     $3    2019   20-May Web    NewEgg.com     8388608    27.99 CL 11         1x 8GB DIMM DDR3-1600 @ $27.99 + free shipping         Patriot Signature Line
 2019.42     $3    2019   19-Jun Web    NewEgg.com     8388608    25.99 17-17-17-39   1x 8GB DIMM DDR4-2400 @ $25.99 + free shipping         OLOy
  2019.5     $3    2019    18-Jul Web   NewEgg.com    16777216    44.99 17-17-17-39   2x 8GB DIMM DDR4-2400 @ $44.99 + free shipping         OLOy
 2019.58     $3    2019   17-Aug Web    NewEgg.com    16777216    44.99 17-17-17-39   2x 8GB DIMM DDR4-2400 @ $44.99 + free shipping         OLOy
 2019.67     $3    2019   16-Sep Web    NewEgg.com    16777216    53.99 16-18-18-35   2x 8GB DIMM DDR4-2666 @ $53.99 + free shipping         OLOy
 2019.75     $3    2019   18-Oct Web    NewEgg.com    33554432    99.99 19-19-19-43   2x 16GB DIMM DDR4-2666 @ $99.99 + free shipping        G. Skill Aegis
 2019.83     $3    2019   14-Nov Web    NewEgg.com    33554432    94.99 16-18-18-36   2x 16GB DIMM DDR4-3000 @ $94.99 + free shipping        Geil EVO Potenza
 2019.92     $3    2019   17-Dec Web    NewEgg.com    33554432    92.99 16-18-18-38   2x 16GB DIMM DDR4-3000 @ $92.99 + free shipping        OLOy
   2020      $3    2020   20-Jan Web    NewEgg.com    16777216    47.99 17-17-17-39   2x 8GB DIMM DDR4-2400 @ $47.99 + free shipping         OLOy
 2020.08   $3.17   2020   17-Feb Web    NewEgg.com    33554432    99.99 17-17-17-39   2x 16GB DIMM DDR4-2400 @ $99.99 + free shipping        OLOy
 2020.17   $3.58   2020   23-Mar Web    NewEgg.com    33554432   114.99 17-17-17-39   2x 16GB DIMM DDR4-2400 @ $114.99 + free shipping       OLOy
 2020.25   $3.58   2020   23-Apr Web    NewEgg.com    16777216    57.99 16-18-18-36   1x 16GB DIMM DDR4-3000 @ $57.99 + free shipping        OLOy
 2020.33   $3.58   2020   23-May Web    NewEgg.com    33554432   114.99 19-19-19-43   2x 16GB DIMM DDR4-2666 @ $114.99 + free shipping       G. Skill
 2020.42   $3.28   2020   21-Jun Web    NewEgg.com    33554432   104.99 15-15-15-39   2x 16GB DIMM DDR4-2400 @ $104.99 + free shipping       G. Skill X series
  2020.5   $2.97   2020    18-Jul Web   NewEgg.com    33554432    94.99 19-19-19-43   2x 16GB DIMM DDR4-2666 @ $94.99 + free shipping        G. Skill Aegis
 2020.58   $2.76   2020   19-Aug Web    NewEgg.com    33554432    89.99 22-22-22-52   1x 32GB DIMM DDR4-3200 @ $89.99 + free shipping        Team Elite
 2020.67   $2.87   2020   20-Sep Web    NewEgg.com    33554432    91.99 16-18-18-36   2x 16GB DIMM DDR4-2666 @ $91.99 + free shipping        OLOy
 2020.75   $2.76   2020   17-Oct Web    NewEgg.com    33554432    89.99 16-18-18-36   2x 16GB DIMM DDR4-3000 @ $89.99 + free shipping        GEIL Evo Potenza
 2020.83   $2.97   2020   19-Nov Web    NewEgg.com    33554432    94.99 20-22-22-46   2x 16GB DIMM DDR4-3200 @ $94.99 + free shipping        Team T-Force
 2020.92   $3.07   2020   21-Dec Web    NewEgg.com    33554432    97.99 16-18-18-38   2x 16GB DIMM DDR4-3000 @ $97.99 + free shipping        OLOy
 2021.08   $3.48   2021   14-Feb Web    NewEgg.com    33554432   109.99 16-18-18-38   2x 16GB DIMM DDR4-3000 @ $109.99 + free shipping       G.Skill Aegis
 2021.25   $4.10   2021   17-Apr Web    NewEgg.com    67108864   259.99 19-19-19-43   2x 32GB DIMM DDR4-2666 @ $259.99 + free shipping       G.Skill Value Series
 2021.33   $3.58   2021   17-May Web    NewEgg.com    67108864   229.99 19-19-19-43   2x 32GB DIMM DDR4-2666 @ $229.99 + free shipping       G.Skill Value Series
  2021.5   $3.99   2021    11-Jul Web   NewEgg.com     8388608    31.99 cas 11        1x 8GB DIMM DDR3-1600 @ $31.99 + free shipping         Patriot Signature Line
 2021.58   $3.79   2021   16-Aug Web    NewEgg.com    33554432   119.99 15-15-15-36   2x 16GB DIMM DDR4-2133 @ $119.99 + free shipping       G.Skill Ripjaws V
 2021.67   $3.28   2021   18-Sep Web    NewEgg.com    16777216    51.99 19-19-19-43   1x 16GB DIMM DDR4-2666 @ $51.99 + free shipping        G.Skill Aegis
 2021.75   $3.07   2021   20-Oct Web    NewEgg.com    16777216    48.99 17-17-17-39   1x 16GB DIMM DDR4-2400 @ $48.99 + free shipping        G.Skill Aegis
 2021.92   $2.66   2021   15-Dec Web    NewEgg.com    33554432    84.99 19-19-19-43   2x 16GB DIMM DDR4-2666 @ $84.99 + free shipping        G.Skill Aegis
   2022    $2.87   2022   19-Jan Web    NewEgg.com    33554432    92.99 19-19-19-43   2x 16GB DIMM DDR4-2666 @ $92.99 + free shipping        G.Skill Aegis
 2022.08   $2.97   2022   17-Feb Web    NewEgg.com    33554432    93.99 19-19-19-43   2x 16GB DIMM DDR4-2666 @ $93.99 + free shipping        G.Skill Aegis
 2022.17   $3.17   2022   18-Mar Web    NewEgg.com    33554432    99.99 16-20-20-40   2x 16GB DIMM DDR4-3200 @ $99.99 + free shipping        Team T-Force Vulcan TUF G.A.
 2022.25   $3.17   2022   23-Apr Web    NewEgg.com    16777216    50.98 17-17-17-39   1x 16GB DIMM DDR4-2400 @ $49.99 + $0.99 shipping       G.Skill Aegis
 2022.33   $2.76   2022   15-May Web    NewEgg.com    33554432    87.99 cas 22        1x 32GB SO-DIMM DDR4-3200 @ $87.99 + free shipping     G.Skill Ripjaws
 2022.42   $2.66   2022   18-Jun Web    NewEgg.com    33554432    84.97 cas 22        2x 16GB SO-DIMM DDR4-3200 @ $84.97 + free shipping     Silicon Power
 2022.58   $2.36   2022   20-Aug Web    NewEgg.com    33554432    74.99 cas 22        1x 32GB SO-DIMM DDR4-3200 @ $74.99 + free shipping     OLOy
 2022.67   $2.25   2022   16-Sep Web    NewEgg.com    33554432    72.99 cas 19        1x 32GB SO-DIMM DDR4-2666 @ $72.99 + free shipping     Silicon Power
 2022.75   $2.25   2022   18-Oct Web    NewEgg.com    33554432    72.99 cas 19        2x 16GB SO-DIMM DDR4-2666 @ $72.99 + free shipping     Silicon Power
 2022.83   $2.15   2022    5-Nov Web    NewEgg.com    33554432    69.99 cas 19        1x 32GB SO-DIMM DDR4-2666 @ $69.99 + free shipping     Silicon Power
 2022.92   $2.15   2022   18-Dec Web    NewEgg.com    33554432    68.99 17-17-17-39   2x 16GB DIMM DDR4-2400 @ $68.99 + free shipping        G.Skill Aegis
   2023    $2.05   2023   18-Jan Web    NewEgg.com    33554432    63.98 cas 19        1x 32GB SO-DIMM DDR4-2666 @ $61.99 + $1.99 shipping    G.Skill Ripjaws
 2023.08   $1.84   2023   18-Feb Web    NewEgg.com    67108864   114.99 cas 22        2x 32GB SO-DIMM DDR4-3200 @ $114.99 + free shipping    Mushkin Enhanced Essentials
 2023.17   $1.84   2023   18-Mar Web    NewEgg.com    67108864   114.99 22-22-22-52   2x 32GB SO-DIMM DDR4-3200 @ $114.99 + free shipping    Mushkin Enhanced Essentials
 2023.33   $1.54   2023   6-May Web     NewEgg.com    67108864    97.99 cas 22        2x 32GB SO-DIMM DDR4-3200 @ $97.99 + free shipping     Team Elite
 2023.42   $1.46   2023   17-Jun Web    NewEgg.com    67108864    93.99 19-19-19-43   2x 32GB DIMM DDR4-2666 @ $93.99 + free shipping        Mushkin Enhanced Essentials
  2023.5   $1.43   2023    18-Jul Web   NewEgg.com    33554432    45.99               2x 16GB SO-DIMM DDR4-3200 @ $45.99 + free shipping     Team T-Create Classic
 2023.67   $1.45   2023   19-Sep Web    NewEgg.com    67108864    92.99 16-19-19-38   2x 32GB DIMM DDR4-3200 @ $92.99 + free shipping        Mushkin Enhanced Redline Stiletto
 2023.75   $1.40   2023   20-Oct Web    NewEgg.com    67108864    89.99 22-22-22-52   2x 32GB SO-DIMM DDR4-3200 @ $89.99 + free shipping     Team T-Create Classic
 2023.83   $1.31   2023   16-Nov Web    NewEgg.com    33554432    41.99 16-17-17-36   2x 16GB SO-DIMM DDR4-2666 @ $41.99 + free shipping     Mushkin Enhanced Redline
2024.00    $1.61   2024   14-Jan Web    NewEgg.com   67108864    102.99 22-22-22-52   2x32 GB SO-DIMM DDR4-3200 @102.99 + free shipping      Team Elite
2024.08    $1.72   2024   21-Feb Web    NewEgg.com   67108864    109.99 22-22-22-52   2x32 GB SO-DIMM DDR4-3200 @109.99 + free shipping      Mushkin Enhanced Essentials
2024.17    $1.57   2024   21-Mar Web    NewEgg.com   67108864     99.99 16-18-18-35   2x32 GB DIMM DDR4-2666 @99.99 + free shipping          Corsair Vengence LPX
2024.33    $1.66   2024   16-May Web    NewEgg.com   33554432     52.99 22-22-22-52   2x16 GB DIMM DDR4-3200 @ $52.99 + free shipping        Team Elite
2024.33    $3.12   2024    28-Jul Web   NewEgg.com   33554432     99.99 20-26-26-46   2x32 GB DIMM DDR4-3600 @99.99 + free shipping          Patriot Viper Elite
2024.33    $1.57   2025   15-Apr Web    NewEgg.com   33554432     49.99 15-20-20      Kingston FURY Beast 32GB DDR4 3200MHz DIMM Memory Modkingston furry

