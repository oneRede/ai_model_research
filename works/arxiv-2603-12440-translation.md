---
title: "KernelFoundry：硬件感知的进化式 GPU 内核优化"
sourceTitle: "KernelFoundry: Hardware-Aware Evolutionary GPU Kernel Optimization"
sourceUrl: "https://arxiv.org/html/2603.12440v2"
url: "https://arxiv.org/html/2603.12440v2"
requestedUrl: "https://arxiv.org/html/2603.12440v2"
adapter: "generic"
capturedAt: "2026-09-04T08:46:43.538Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "zh-CN"
sourceLanguage: "en"
authors: "Nina Wiedemann, Quentin Leboutet, Michael Paulitsch, Diana Wofk, Benjamin Ummenhofer"
affiliation: "Intel Corporation"
conference: "ICML 2026"
arxivId: "2603.12440"
translatedAt: "2026-09-04"
pipelineRunId: "20260904-164556"
pipelineSource: "translate/20260904-164556/works-ready/arxiv-2603-12440-translation.md"
---

# KernelFoundry：硬件感知的进化式 GPU 内核优化

Nina Wiedemann 所属机构：Intel Corporation \* 同等贡献 通讯作者：[nina.wiedemann@intel.com](mailto:nina.wiedemann@intel.com)    Quentin Leboutet 所属机构：Intel Corporation \* 同等贡献    Michael Paulitsch 所属机构：Intel Corporation \* 同等贡献    Diana Wofk 所属机构：Intel Corporation \* 同等贡献    Benjamin Ummenhofer 所属机构：Intel Corporation \* 同等贡献

###### 摘要

GPU 内核优化对大语言模型（LLM）的挑战远超标准编码任务，因为它需要理解硬件架构、并行计算优化策略以及性能分析输出。然而，现有的大多数利用 LLM 生成内核的方法仅采用标准的提示词和反馈循环，只通过性能分析反馈来考虑硬件因素。我们提出 KernelFoundry，这是一个进化式框架，通过以下三种方式高效探索 GPU 内核空间：（1）使用内核特定行为维度的 MAP-Elites 质量多样性搜索以维持探索；（2）元提示词进化，使提示词与内核代码共同进化以发现任务特定的优化策略；（3）基于模板的参数优化方法，针对输入和硬件调优内核。我们在 KernelBench、robust-kbench 和自定义任务上评估了该框架，生成了作为跨平台 GPU 编程范式的 SYCL 内核，以及用于与先前工作比较的 CUDA 内核。我们的方法持续优于基线方法，在 KernelBench 上实现了 SYCL 平均 2.3 倍的加速比。此外，KernelFoundry 实现为分布式框架，支持远程访问多样化硬件，允许快速基准测试，并具有灵活的用户输入层，可支持超越基准测试的广泛真实用例的内核生成。

###### 关键词：

GPU 内核优化、大语言模型、进化算法、质量多样性、SYCL、CUDA、Triton

## 1 引言

编写高性能 GPU 内核（kernel）需要对硬件架构、内存层次结构和并行编程范式有深入的专业知识。即使在经验丰富的工程师中，这种知识也很稀缺 [^26]。然而，高效的 GPU 实现往往对方法的成功和采用至关重要，正如 FlashAttention [^9]（**一种高效的注意力机制实现**）所示，它对 Transformer 的实际可扩展性起到了关键作用。随着 KernelBench [^33] 的发布，越来越多的工作开始探索使用 LLM 自动化 GPU 内核开发。除了少数基于模型微调的例外 [^26] [^3]，大多数方法依赖于迭代的"生成 → 验证 → 测量"循环：系统对 LLM 提出的内核进行编译、验证和基准测试，并将产生的反馈用于引导后续生成。这种范式的变体已在 CUDA [^7] [^55] [^21]、Triton [^46] [^24] 和 Metal [^38] 上得到演示，通常结合性能分析工具 [^55] [^7] [^21] [^38]、多智能体架构 [^48] [^55] [^23] 或进化搜索技术 [^27] [^20] [^53]。尽管 KernelBench 存在已知的缺陷，需要谨慎解读报告的加速比 [^21]，但这些研究共同证明：在执行反馈的引导下，LLM 可以生成正确且高性能的内核。然而，现有方法依赖于通用的代码生成策略，无法应对内核优化的独特挑战。与标准编程任务不同，内核生成需要：（1）了解内存访问模式并理解并行性如何映射到特定架构；（2）系统地探索优化策略。此外，迭代提示词和内核验证循环存在模式坍塌问题——迭代细化表现为贪婪的局部搜索，LLM 反复提出接近近期成功的变体，导致过早收敛——以及上下文退化问题——随着优化历史的增长，失败的尝试占据了提示词上下文。

为了克服这些限制，我们提出 KernelFoundry，这是一个进化式框架，维护多样化的内核实现档案库并系统地探索优化技术。为了对抗模式坍塌，KernelFoundry 采用了 MAP-Elites 进化策略 [^30]。与定义通用行为描述符（如代码长度 [^22]）不同，内核实现沿着明确定义的、特定领域的维度进行索引，这些维度针对硬件系统架构，如内存访问模式或并行策略。为了缓解上下文退化，我们利用元提示词进化，允许提示词与内核共同进化并发现任务特定的优化策略。最后，我们提出重用模板化内核，允许 LLM 调优依赖硬件的值，如分块和块大小。

我们在 KernelBench、robust-kbench 和涵盖单内核算子、融合模式和完整模型架构的自定义基准套件上评估了 KernelFoundry。与几乎专门针对 NVIDIA 专有生态系统的先前工作不同，我们还使用了 SYCL，这是一个开放标准的 C++ 抽象，供应商无关，并且比 Triton 等其他跨平台 GPU 编程框架更具表达力。此外，我们的框架不局限于标准化任务或基准测试。我们引入了一种自定义输入格式，允许用户基于任意指令（不限于 PyTorch 代码）优化内核，并采用复杂的测试框架，只要它们与 pytest 兼容。作为案例研究，我们展示了对 Llama3 模型中特定操作的优化，说明了我们的管道对现实世界模型级任务的实用性。

#### 利益冲突声明

作者声明与本研究相关的工作不存在经济利益冲突。

## 2 相关工作

#### 传统内核优化

高性能计算长期以来依赖于将算法规范与优化调度分离，如 Halide [^36] 或 TVM [^5] 所示，而 CUDA 和 SYCL 等较低级模型则要求两者在代码中一起处理。Triton [^43] 提供了一个中间方案，采用基于 Python 的 DSL 简化自定义 GPU 内核开发，但仍然暴露调度控制。供应商库（cuDNN [^8]、CUTLASS [^32]、oneDNN [^16]）能提供峰值性能，但对新算子缺乏灵活性。经典的自动调优器如 ATLAS [^51] 和 FFTW [^14] 证明，系统化搜索可以达到手工调优代码的性能水平。为了避免穷举评估每个调度，AutoTVM [^6]、Ansor [^56] 和 Ithemal [^28] 等系统使用学习的成本模型来预测性能，但这些需要大量训练数据，并且难以跨硬件泛化。尽管有这些工具，算法内核开发仍然是一个高度手工和依赖专业知识的过程。

#### 基于 LLM 的内核生成

大语言模型引发了对自动化内核合成的强烈兴趣，但生成正确的 GPU 代码仍然具有挑战性，而生成快速代码则更加困难。早期研究 [^45] [^15] 评估了 Llama-2 和 Codex 在生成 HPC 内核方面的表现。KernelBench [^33] 的推出建立了事实上的基准，包含 250 个任务，涵盖单算子、融合模式和完整架构。结果显示，即使是前沿模型在大约 20% 的问题上也仅能实现正确性，与 cuBLAS/cuDNN 基线存在显著差距。最近的工作还强调了验证挑战：不正确的内核通过测试用例可能产生高达 50 倍的虚假加速 [^21] [^58]，这推动了更严格的评估协议。尽管存在这些挑战，KernelBench 已经启发了大量后续方法（见表 5 的全面概述）。主流范式是带验证循环的提示词：正确性和性能分析输出引导 CUDA [^7] [^55] [^21]、Triton [^27] [^24] 和 Metal [^38] 内核的连续细化。PEAK [^41] 将优化策略表达为自然语言转换，在 CUDA、HIP 和 HLSL 上的 MatMul 上达到 cuBLAS 性能的 95%。多智能体架构将任务分解为专门的角色：Astra [^48] 分离规划、编码、测试和性能分析智能体；STARK [^10] 使用计划-编码-调试智能体；QiMeng [^57] 采用宏观/微观编码智能体；PRAGMA [^23] 协调编码器、验证器和指挥者角色。SwizzlePerf [^44] 通过将详细的微架构知识（bank 冲突、线程束操作、合并访问）注入提示词而脱颖而出，展示了硬件感知的价值。尽管这些方法很复杂，但它们有一个共同的限制：它们通过通用代码生成隐式探索内核设计空间，缺乏在优化轨迹中保持多样性的机制。

另一个正交方向是微调 LLM 进行内核生成。CUDA-L1 [^26] 结合监督微调（SFT）与"对比强化学习"；CUDA-L2 [^40] 添加 NCU 性能分析器指标和多阶段强化学习，在 HGEMM 上超越 cuBLASLt 11%；TritonRL [^52] 使用 SFT 和 GRPO 为 Triton 呈现良好结果；Kevin [^3] 使用多轮强化学习在对话轮次中细化内核。这些方法取得了有希望的结果，但通常无法匹配最新闭源 LLM 的性能。

现有的 LLM 内核工作几乎专门针对 CUDA。MultiKernelBench [^50] 通过涵盖 NVIDIA GPU、华为 NPU 和 Google TPU 的基准来解决这个问题，NPUEval [^17] 提供 AMD NPU 基准。BabelTower [^49] 和 CodeRosetta [^42] 等翻译系统在 CUDA 和 HIP/OpenCL 之间转换，但保持而非优化性能。我们的工作通过针对 SYCL [^18] 为这一方向做出贡献，从而实现了跨 Intel、NVIDIA 和 AMD 加速器的可移植性。

#### LLM 引导的进化搜索

进化算法在程序合成中有着丰富的历史 [^19]。质量多样性（QD）方法 [^35] 从单目标优化转向维护多样化的高性能解决方案集合：这一特性与内核优化特别相关，因为存在多个有效的实现策略。MAP-Elites [^30] 通过行为描述符划分解空间，CMA-ME [^13] 添加连续优化，PGA-MAP-Elites [^12] 集成策略梯度。最近的工作将 LLM 与进化搜索相结合：FunSearch [^37] 发现超越人类基线的数学程序，AlphaEvolve [^31] 添加多目标优化，CodeEvolve [^2] 进化提示词而非代码本身。PACEvolve [^53] 描述了 LLM 辅助进化中的三种失败模式：累积失败导致的上下文污染、糟糕的探索-利用平衡导致的模式坍塌以及多岛设置中的弱协作。虽然 PACEvolve 通过分层上下文管理解决了通用搜索中的这些问题，但内核优化呈现了一个结构化空间，其中特定领域的维度可以被直接利用。我们的方法利用了这种结构：内核特定的行为坐标（内存模式、并行策略）本质上划分了解空间，通过构造防止模式坍塌，而元提示词进化 [^1] 通过使提示词针对不同优化区域专门化来对抗上下文退化。

## 3 方法

### 3.1 系统架构

<svg id="S3.F1.pic1" height="313.86" overflow="visible" version="1.1" viewBox="0 0 987.95 313.86" width="987.95"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="translate(0,313.86) matrix(1 0 0 -1 0 0) translate(83.23,0) translate(0,262.13)"><g stroke-width="0.8pt"><g style="--ltx-fill-color:#000000;" fill="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.98 -2.98)"><path style="stroke:none" d="M -87.44 -55.95 h 174.89 v 111.89 h -174.89 Z"></path></g><g style="--ltx-fill-color:#F9EFC4;" fill="#F9EFC4" stroke-width="0.8pt"><path d="M 68.84 51.18 L -68.84 51.18 C -76.48 51.18 -82.68 44.99 -82.68 37.34 L -82.68 -37.34 C -82.68 -44.99 -76.48 -51.18 -68.84 -51.18 L 68.84 -51.18 C 76.48 -51.18 82.68 -44.99 82.68 -37.34 L 82.68 37.34 C 82.68 44.99 76.48 51.18 68.84 51.18 Z M -82.68 -51.18"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -62.84 -7.17)"><foreignObject style="--ltx-fo-width:4.38em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:20.74pt;" height="25.51" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="125.67"><span id="S3.F1.pic1.1" style="font-size:207%;">User Input</span></foreignObject></g></g> <g stroke-width="0.8pt"><g style="--ltx-fill-color:#000000;" fill="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.98 -2.98)"><path style="stroke:none" d="M 142.01 -55.95 h 174.89 v 111.89 h -174.89 Z"></path></g><g style="--ltx-fill-color:#FFFFFF;" fill="#FFFFFF" stroke-width="0.8pt"><path d="M 298.29 51.18 L 160.61 51.18 C 152.97 51.18 146.78 44.99 146.78 37.34 L 146.78 -37.34 C 146.78 -44.99 152.97 -51.18 160.61 -51.18 L 298.29 -51.18 C 305.94 -51.18 312.13 -44.99 312.13 -37.34 L 312.13 37.34 C 312.13 44.99 305.94 51.18 298.29 51.18 Z M 146.78 -51.18"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 159.45 -22.72)"><g transform="matrix(1 0 0 -1 0 45.44)"><g transform="matrix(1 0 0 1 0 19.93)"><g transform="matrix(1 0 0 -1 24.77 0)"><foreignObject style="--ltx-fo-width:3.15em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:20.74pt;" height="25.51" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="90.48"><span id="S3.F1.pic1.2" style="font-size:207%;">Prompt</span></foreignObject></g></g> <g transform="matrix(1 0 0 1 0 45.44)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.91em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:20.74pt;" height="19.93" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="140.78"><span id="S3.F1.pic1.3" style="font-size:207%;">Constructor</span></foreignObject></g></g></g></g></g> <g stroke-width="0.8pt"><g style="--ltx-fill-color:#000000;" fill="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.98 -2.98)"><path style="stroke:none" d="M 379.34 -55.95 h 292.26 v 111.89 h -292.26 Z"></path></g><g style="--ltx-fill-color:#C4DFC5;" fill="#C4DFC5" stroke-width="0.8pt"><path d="M 653 51.18 L 397.94 51.18 C 390.3 51.18 384.1 44.99 384.1 37.34 L 384.1 -37.34 C 384.1 -44.99 390.3 -51.18 397.94 -51.18 L 653 -51.18 C 660.64 -51.18 666.84 -44.99 666.84 -37.34 L 666.84 37.34 C 666.84 44.99 660.64 51.18 653 51.18 Z M 384.1 -51.18"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 388.72 -17.14)"><g transform="matrix(1 0 0 -1 0 45.44)"><g transform="matrix(1 0 0 1 0 19.93)"><g transform="matrix(1 0 0 -1 79.16 0)"><foreignObject style="--ltx-fo-width:4.01em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:20.74pt;" height="19.93" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="115.19"><span id="S3.F1.pic1.4" style="font-size:207%;">Inference:</span></foreignObject></g></g><g transform="matrix(1 0 0 1 0 39.86)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:9.53em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:20.74pt;" height="25.51" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="273.51"><span id="S3.F1.pic1.5" style="font-size:207%;">Large Language Model</span></foreignObject></g></g></g></g></g> <g stroke-width="0.8pt"><g style="--ltx-fill-color:#000000;" fill="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.98 -2.98)"><path style="stroke:none" d="M 734.04 -55.95 h 174.89 v 111.89 h -174.89 Z"></path></g><g style="--ltx-fill-color:#FFD8A8;" fill="#FFD8A8" stroke-width="0.8pt"><path d="M 890.33 51.18 L 752.65 51.18 C 745 51.18 738.81 44.99 738.81 37.34 L 738.81 -37.34 C 738.81 -44.99 745 -51.18 752.65 -51.18 L 890.33 -51.18 C 897.97 -51.18 904.16 -44.99 904.16 -37.34 L 904.16 37.34 C 904.16 44.99 897.97 51.18 890.33 51.18 Z M 738.81 -51.18"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 758.47 -17.14)"><g transform="matrix(1 0 0 -1 0 45.44)"><g transform="matrix(1 0 0 1 0 19.93)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:4.39em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:20.74pt;" height="19.93" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="126.03"><span id="S3.F1.pic1.6" style="font-size:207%;">Evaluation</span></foreignObject></g></g> <g transform="matrix(1 0 0 1 0 39.86)"><g transform="matrix(1 0 0 -1 22.64 0)"><foreignObject style="--ltx-fo-width:2.81em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:20.74pt;" height="25.51" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="80.75"><span id="S3.F1.pic1.7" style="font-size:207%;">Engine</span></foreignObject></g></g></g></g></g> <g stroke-width="0.8pt"><g style="--ltx-fill-color:#000000;" fill="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.98 -2.98)"><path style="stroke:none" d="M 122.33 -242.09 h 214.26 v 111.89 h -214.26 Z"></path></g><g style="--ltx-fill-color:#C6DDF6;" fill="#C6DDF6" stroke-width="0.8pt"><path d="M 317.98 -134.97 L 140.93 -134.97 C 133.29 -134.97 127.09 -141.16 127.09 -148.8 L 127.09 -223.49 C 127.09 -231.13 133.29 -237.33 140.93 -237.33 L 317.98 -237.33 C 325.62 -237.33 331.82 -231.13 331.82 -223.49 L 331.82 -148.8 C 331.82 -141.16 325.62 -134.97 317.98 -134.97 Z M 127.09 -237.33"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 148.42 -208.87)"><g transform="matrix(1 0 0 -1 0 45.44)"><g transform="matrix(1 0 0 1 0 19.93)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:5.65em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:20.74pt;" height="25.51" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="162.07"><span id="S3.F1.pic1.8" style="font-size:207%;">Meta-Prompt</span></foreignObject></g></g> <g transform="matrix(1 0 0 1 0 45.44)"><g transform="matrix(1 0 0 -1 24.63 0)"><foreignObject style="--ltx-fo-width:3.93em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:20.74pt;" height="19.93" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="112.8"><span id="S3.F1.pic1.9" style="font-size:207%;">Evolution</span></foreignObject></g></g></g></g></g> <g stroke-width="0.8pt"><g style="--ltx-fill-color:#000000;" fill="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.98 -2.98)"><path style="stroke:none" d="M 454.14 -242.09 h 279.91 v 111.89 h -279.91 Z"></path></g><g style="--ltx-fill-color:#F8CCCC;" fill="#F8CCCC" stroke-width="0.8pt"><path d="M 715.45 -134.97 L 472.74 -134.97 C 465.1 -134.97 458.91 -141.16 458.91 -148.8 L 458.91 -223.49 C 458.91 -231.13 465.1 -237.33 472.74 -237.33 L 715.45 -237.33 C 723.09 -237.33 729.28 -231.13 729.28 -223.49 L 729.28 -148.8 C 729.28 -141.16 723.09 -134.97 715.45 -134.97 Z M 458.91 -237.33"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 463.52 -206.08)"><g transform="matrix(1 0 0 -1 0 39.86)"><g transform="matrix(1 0 0 1 0 19.93)"><g transform="matrix(1 0 0 -1 12.56 0)"><foreignObject style="--ltx-fo-width:8.23em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:20.74pt;" height="19.93" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="236.04"><span id="S3.F1.pic1.10" style="font-size:207%;">MAP-Elites Archive</span></foreignObject></g></g> <g transform="matrix(1 0 0 1 0 39.86)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:9.1em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:20.74pt;" height="19.93" overflow="visible" transform="matrix(1 0 0 -1 0 19.93)" width="261.15"><span id="S3.F1.pic1.11" style="font-size:207%;">Selection &amp; Evolution</span></foreignObject></g></g></g></g></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.9pt"><path style="fill:none" d="M 83.23 0 L 138.48 0"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 134.41 0)"><path d="M 10.15 0 L 2.01 3.03 L 4.38 0 L 2.01 -3.03 Z"></path></g></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.9pt"><path style="fill:none" d="M 312.68 0 L 375.81 0"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 371.74 0)"><path d="M 10.15 0 L 2.01 3.03 L 4.38 0 L 2.01 -3.03 Z"></path></g></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.9pt"><path style="fill:none" d="M 667.39 0 L 730.51 0"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 726.44 0)"><path d="M 10.15 0 L 2.01 3.03 L 4.38 0 L 2.01 -3.03 Z"></path></g></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.9pt"><path style="fill:none" d="M 229.45 -134.41 L 229.45 -59.48"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 1.0 -1.0 0.0 229.45 -63.55)"><path d="M 10.15 0 L 2.01 3.03 L 4.38 0 L 2.01 -3.03 Z"></path></g></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.9pt"><path style="fill:none" d="M 312.68 0 L 333.06 0 L 333.06 0 L 333.06 -80.04 L 398.18 -80.04 L 594.09 -80.04 L 594.09 -126.67"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 -1.0 1.0 0.0 594.09 -122.6)"><path d="M 10.15 0 L 2.01 3.03 L 4.38 0 L 2.01 -3.03 Z"></path></g></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.9pt"><path style="fill:none" d="M 821.49 -51.73 L 821.49 -186.15 L 737.58 -186.15"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(-1.0 0.0 0.0 -1.0 741.65 -186.15)"><path d="M 10.15 0 L 2.01 3.03 L 4.38 0 L 2.01 -3.03 Z"></path></g></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.9pt"><path style="fill:none" d="M 821.49 -51.73 L 821.49 -261.5 L 229.45 -261.5 L 229.45 -245.63"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 1.0 -1.0 0.0 229.45 -249.69)"><path d="M 10.15 0 L 2.01 3.03 L 4.38 0 L 2.01 -3.03 Z"></path></g></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.9pt"><path style="fill:none" d="M 458.35 -186.15 L 411.77 -186.15 L 411.77 -186.15 L 411.77 -107.97 L 229.45 -107.97 L 229.45 -107.97 L 229.45 -59.48"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 1.0 -1.0 0.0 229.45 -63.55)"><path d="M 10.15 0 L 2.01 3.03 L 4.38 0 L 2.01 -3.03 Z"></path></g></g></g></svg>

图 1：KernelFoundry 管道：具有多级反馈和元提示词共同进化的进化式内核优化。

我们提出 KernelFoundry，这是一个用于 LLM 驱动的 GPU 内核优化的进化式框架。图 1 展示了该架构，包含五个紧密耦合的组件。该过程从任务规范层开始，该层接受灵活格式的内核生成问题，支持 PyTorch 参考实现、高层次自然语言描述或需要优化的现有内核。该系统原生支持 KernelBench [^33] 任务以及用户自定义测试框架的自定义工作负载。然后，提示词构造引擎通过结合任务规范与硬件特定优化指导、从档案库中采样的父程序和灵感、梯度衍生的变异提示以及动态进化的提示词组件（§3.5）来组装上下文感知提示词。生成的提示词提供给 LLM 推理后端，该后端为基于 API 的模型（OpenAI、Anthropic）和通过 vLLM 本地托管的模型提供统一接口，并生成多个候选内核。候选内核由编译和评估管道处理，该管道编译到目标后端（通过 Intel DPC++ 的 SYCL、通过 nvcc 的 CUDA 或 Triton），根据参考实现验证数值正确性，测量执行时间，并可选地通过 Intel *unitrace* 或 NVIDIA *Nsight* 收集性能分析数据。最后，进化档案库通过在优化特征空间中按行为坐标组织内核来实现 MAP-Elites [^30]（§3.2）。它为每个占用的单元保留性能最佳的内核（精英个体），从而在质量上不同的优化策略之间保持多样性。本着类似的精神，我们用元提示词进化来进化提示词的各个部分，该进化维护一个包含成功指导示例的独立档案库。

进化循环按如下方式进行。在每次迭代中，使用由适应度、探索潜力和梯度估计通知的选择策略从档案库中采样父程序。提示词构造器组装生成提示词，结合父代码、先前评估的反馈和优化指导。LLM 生成候选内核，然后对其进行编译、正确性测试和性能测量。运行正确的候选内核通过静态代码分析被分配行为坐标；那些改进现有精英个体的内核被插入档案库。所有结果（包括失败）的反馈通过梯度估计器和元提示词器为后续迭代提供信息。

### 3.2 使用 MAP-Elites 的质量多样性搜索

标准进化方法优化单一目标（例如，运行时间），面临收敛到局部最优和无法探索替代解决方案策略的风险。质量多样性（QD）算法 [^35] 通过在独立的行为单元中维护多样化的高性能解决方案集合来解决这一限制，从而能够发现有助于逃离局部最优的垫脚石解决方案。

#### MAP-Elites 算法

MAP-Elites [^30] 基于行为描述符将解空间划分为离散网格，行为描述符是独立于适应度表征解行为的低维特征。每个单元维护为该行为区域发现的最高适应度解决方案。该算法在四个阶段（选择、变异、评估和插入）中迭代。在选择阶段，系统使用可配置的策略（均匀、适应度比例、好奇心驱动或基于岛屿）从档案库中采样父内核。在变异阶段，它通过 LLM 基于代码修改产生子代，该修改由父内核、优化提示和元进化的提示词内容引导。在评估阶段，对子代进行编译、验证正确性、基准测试性能，并通过静态代码分析分配行为坐标。在插入阶段，如果子代改进了现有精英个体（或目标单元为空），则子代替换现有精英个体；否则，它被丢弃。这种机制通过构造维护多样性：档案库不会坍塌，因为每个单元独立进化。

![Refer to caption](https://arxiv.org/html/2603.12440v2/MAPEliteGrid.drawio.png)

图 2：用于内核优化的梯度通知 MAP-Elites。档案库通过行为坐标（d_mem, d_algo, d_sync）划分内核。精英个体以黄色显示。转换跟踪器记录父代 → 子代转换及其行为坐标和适应度增量。梯度估计器结合适应度梯度（∇F）、改进率梯度（∇R）和探索梯度（∇E）来生成采样权重和自然语言变异提示，以引导后续生成。
#### 内核特定的行为描述符

将 MAP-Elites 算法应用于内核优化需要定义能够捕捉有意义优化特征的行为描述符。在 KernelFoundry 中，我们提出了一个三维优化特征空间，其离散层级反映了日益复杂的优化模式。这些坐标通过对 SYCL 和 CUDA 构造的静态模式匹配从生成的代码中确定性地计算，确保可重现性并减少执行时的变异性。

1. 内存访问模式（$d_{\text{mem}}\in\{0,1,2,3\}$）：
	标量、跨步或非合并访问
	合并访问/向量化（vec4，对齐加载）
	使用显式分块的共享/本地内存
	多级层次结构（SLM + 寄存器分块 + 预取）
2. 算法结构（$d_{\text{algo}}\in\{0,1,2,3\}$）：
	直接 PyTorch 翻译
	融合操作（数据单次遍历）
	重构算法（在线归一化、flash 模式）
	新颖/渐进改进的算法
3. 并行协调（$d_{\text{sync}}\in\{0,1,2,3\}$）：
	无同步（易并行）
	工作组屏障（group::barrier）
	子组原语（shuffle、reduce、broadcast）
	全局协调（原子操作、带同步的多遍）

这个三维网格产生 $4^{3}=64$ 个行为单元。分类器采用加权模式匹配和类别特定模式，以避免重复计算相关构造（例如，使用 *group_barrier* 进行 SLM 同步的 kernel 在 $d_{\text{mem}}$ 中因 SLM 使用而获得积分，而不会因同一屏障在 $d_{\text{sync}}$ 中额外获得积分）。

#### 适应度函数

适应度函数优先考虑正确性，同时奖励性能：

$$
f(k)=\begin{cases}0&\text{if compilation fails},\\
0.1&\text{if compiles but incorrect},\\
0.5+0.5\cdot s_{\text{norm}}&\text{if correct},\end{cases}\vskip-5.69054pt
$$

其中 $s_{\text{norm}}=\min(1,\text{speedup}/\text{target})$ 是相对于可配置目标（默认：相对 PyTorch 基线加速 $2\times$）的归一化加速比。这种设计确保正确性是高适应度的前提，同时为性能优化提供连续梯度。

#### 选择策略

我们实现了四种父代选择策略，具有可配置的混合比例。均匀选择从已占据的单元中随机采样，以最大化行为多样性。基于适应度的比例选择通过精英个体适应度加权采样，以利用高性能区域。好奇心驱动选择优先考虑从梯度信号推断的具有高估计改进潜力的单元。基于岛屿的选择维护 $K$ 个独立的子种群，每 $M$ 代进行一次周期性迁移，在隔离探索和交叉传播之间取得平衡。

### 3.3 梯度引导的进化

虽然档案库结构防止了全局模式坍塌，但如果 LLM 重复产生相似变体，单个单元可能会停滞。受 CMA-ME[^13] 和 PGA-MAP-Elites[^12] 的启发，我们用从进化转换历史中派生的类梯度信号来增强 MAP-Elites。这些梯度提供了一种软引导机制，补充了档案库对结构多样性的保证。

#### 转换跟踪和梯度估计

我们维护一个最近父代 $\to$ 子代转换的循环缓冲区。每条转换记录存储父代和子代的行为坐标（$\mathbf{b}_{p},\mathbf{b}_{c}$）、适应度差异 $\Delta f=f_{c}-f_{p}$、转换结果（当子代成为精英个体或发现新单元时为改进，当具有竞争力但未更新档案库时为中性，当适应度降低时为退步），以及时间戳和迭代编号用于时间加权。

从累积的转换中，我们为每个已占据的单元 $\mathbf{b}$ 计算三个梯度分量。适应度梯度 $\nabla_{\mathbf{b}}F$ 估计行为空间中哪些方向能改进适应度。对于每个维度 $d$，我们聚合按适应度差异和方向加权的转换：

$$
\nabla_{d}F\approx\frac{1}{|\mathcal{T}|}\sum_{t\in\mathcal{T}}\Delta f_{t}\cdot\text{sign}(b_{c}^{(d)}-b_{p}^{(d)})\cdot w(t)
$$

其中 $\mathcal{T}$ 是从单元 $\mathbf{b}$ 发起的转换集合，$w(t)$ 应用指数时间衰减以优先考虑最近的经验。改进率梯度 $\nabla_{\mathbf{b}}R$ 估计哪些方向产生更高的改进概率，独立于改进幅度：

$$
\nabla_{d}R\approx P(\text{imp.}\mid\Delta b_{d}>0)-P(\text{imp.}\mid\Delta b_{d}<0)
$$

探索梯度 $\nabla_{\mathbf{b}}E$ 指向空单元或低质量单元，按逆距离和改进潜力加权：

$$
\nabla_{\mathbf{b}}E\propto\sum_{c\in\mathcal{E}}\frac{(f_{\max}-f_{c})}{\|\mathbf{c}-\mathbf{b}\|_{1}}\cdot\frac{\mathbf{c}-\mathbf{b}}{\|\mathbf{c}-\mathbf{b}\|_{1}}
$$

其中 $\mathcal{E}$ 是空单元和低质量已占据单元的集合。组合梯度是加权平均，$\nabla_{\mathbf{b}}=\alpha\nabla F+\beta\nabla R+\gamma\nabla E$，其中 $(\alpha,\beta,\gamma)=(0.4,0.4,0.2)$。

#### 梯度到提示词的转换

梯度在两个层面上为优化过程提供信息。对于父代选择，具有强正梯度幅度的单元获得更高的采样概率，将计算资源引导到富有成效的区域。对于提示词构建，梯度方向被转换为自然语言变异提示。例如，$d_{\text{mem}}$ 中的正梯度产生诸如"考虑添加共享内存分块"或"实现寄存器分块以重用数据"等提示。这些提示被注入生成提示词中，提供基于经验转换成功的可操作指导（参见附录 E.3 中的示例）。

### 3.4 用于参数调优的模板化内核

除了算法转换之外，内核性能还严重依赖于硬件特定的参数，如工作组维度、分块大小和展开因子。我们不要求 LLM 猜测最优值，而是通过模板化内核生成来实现显式参数探索。提示词指示 LLM 可选地生成带有可配置参数的模板化内核，以及枚举有效参数组合的调度函数。我们的评估流程检测模板化内核，提取参数配置，并独立评估每个实例。性能最佳的配置决定内核的适应度，而所有结果都被记录以使 LLM 能够在后续迭代中改进参数选择。这种方法将算法优化与参数调优分离，使进化搜索能够高效地探索两个维度。

### 3.5 对抗上下文退化的元提示词

随着进化搜索的进展，累积的实验历史可能会降低生成质量，因为失败的尝试主导了上下文：这一现象被称为上下文污染[^53]。受 CodeEvolve[^2] 和 GEPA[^1] 的启发，我们引入元提示词进化：提示词是可变的并与内核共同进化，使成功的优化策略得以传播，而不成功的指导则被剪除。

#### 可进化的提示词区域

内核生成提示词包含四个可进化的部分，由特殊标记分隔。具体来说，我们进化（1）优化理念，编码塑造优先级的高层原则（例如，"优先考虑内存带宽利用，然后再考虑计算优化"），（2）优化策略，枚举按类别（内存、计算、并行性）组织的具体技术，以及规范的代码模式和简短解释，（3）常见陷阱，列举需要避免的反模式和常见错误（例如，"通过向共享内存数组添加填充来避免 bank 冲突"），以及（4）分析指导，提供编码前的推理脚手架，提示 LLM 在生成代码前识别可能的瓶颈。

#### 元提示词 LLM

这个专用的 LLM（与内核生成器不同）分析生成结果并提出提示词修改。给定当前可进化提示词部分、生成的内核代码和评估指标（正确性、加速比和错误消息），元提示词 LLM 首先诊断哪些指导缺失、误导或对观察到的结果不够具体。然后，它将目标更新规定为限制在可进化区域的 SEARCH/REPLACE 差异。这种双 LLM 架构将分析与生成分离，使元提示词 LLM 能够专注于提示词改进，而不会将其与内核合成混淆。

#### 提示词档案库和共同进化

进化的提示词维护在它们自己的档案库中，适应度由使用每个提示词变体实现的最佳内核性能定义。内核和提示词以交错的时间表共同进化：每 $N$ 次内核生成（默认 $N=10$），元提示词 LLM 根据最近的结果提出提示词更新。这种共同进化动态使系统能够发现难以手动设计的任务特定优化策略。

### 3.6 用于可扩展性的分布式执行框架

可扩展性对于内核生成在实践中的采用至关重要。为了支持跨异构硬件的高效并行评估，KernelFoundry 采用了具有四种工作器类型的分布式架构（架构概览见附录 C 图 4）：（1）LLM 服务器，（2）编译工作器，（3）执行工作器，以及（4）数据库服务器。虽然（1）的并行化很常见，但（2）和（3）的分离和分布使 KernelFoundry 真正具有可扩展性。评估循环通过灵活的硬件分配进行扩展，因为只有执行工作器需要 GPU，用户可以通过将作业路由到适当的工作器来针对不同的后端（Intel、NVIDIA）。此外，可以使用具有相同硬件的多个工作器来加速流程，以并行编译和评估内核。

## 4 实验设置

内核生成领域在进行公平比较方面面临挑战，因为结果在很大程度上取决于所使用的硬件、编程方法和 LLM 的能力。为了解决这个问题，我们仔细控制这些因素，并在多个基准测试中进行实验，使用不同的硬件类型和编程语言。

#### 编程范式和硬件

KernelFoundry 支持 CUDA、SYCL 和 Triton。我们的主要重点是 Intel 硬件上的 SYCL。SYCL 具有多个优势：（1）它是一个开放的行业标准（Khronos Group），而不是专有语言；（2）它提供的 C++ 抽象比底层内联更适合 LLM 生成；（3）它通过单一代码库实现真正的跨平台可移植性。实验在集成的 Intel Arc 140V GPU 和独立的 Intel Battlemage B580 GPU，以及具有 Ampere 架构的 NVIDIA RTX A6000 GPU（用于 CUDA 比较）上进行。我们实施了严格的内核性能基准测试，相比先前工作有多项改进（参见附录 B）。

#### 基准测试

我们在 KernelBench[^33] 上进行评估，这是 LLM 内核生成的事实标准，包含三个级别的 250 个任务（L1：单个算子，L2：融合模式，L3：完整架构）。遵循 [^21] 和 [^29]，我们过滤掉容易产生奖励黑客攻击或基线效率低下的有缺陷任务，得到 111 个任务的过滤集（80 个 L1，31 个 L2）。对于大多数实验，我们使用基于相关工作选择的 40 个任务的代表性子集（20 个 L1，20 个 L2）（参见附录 D）。其次，我们使用来自 Robust-kbench[^21] 的 12 个任务。他们提供了 19 个任务，包括前向-反向操作；然而，他们仅发布了其中 12 个任务的结果（即最佳生成的内核，比较所需）。

#### 基线

遵循 KernelBench，我们与 PyTorch eager 执行和 torch.compile 进行比较。不幸的是，大多数相关工作只发布聚合数字，如每个级别的平均加速比，通常跨所有 KernelBench 问题，而不发布生成的内核本身。由于某些 KernelBench 任务存在缺陷并允许奖励黑客攻击，且性能高度依赖于硬件，因此与这些结果的可比性受到限制。因此，我们与发布其性能最佳内核的先前工作进行比较：robust_kbench[^21]、AI CUDA Engineer[^20] 和 Kernelsseum[^34][^33]。由于模型弃用和访问限制，我们仅限于使用基线中使用的 LLM 的可用子集，这给我们的方法带来了额外的挑战。对于与 robust-kbench 的比较，我们使用 GPT-{o3,o4-mini,4.1}，不包括他们方法中使用的 Sonnet 3.7。对于与 AI CUDA engineer 的比较，我们只能使用 o3-mini（不包括 DeepSeek-{v3,R1}、GPT-{o1-preview,o1-high} 和 Sonnet 3.5）。进一步的超参数设置见附录 B。

#### 指标

遵循先前的工作，我们报告正确率（具有编译并产生数值正确输出的内核的任务比例）和 fast<sub>p</sub> 指标，定义为加速比大于 p 的任务比例：$\frac{1}{N}\sum_{i=1}^{N}\mathbf{1}[\text{speedup}_{i}>p]$，其中 $N$ 是任务数量，加速比是基线时间（如未另行说明则为 PyTorch eager）除以内核执行时间。对于正确性，我们采用比先前工作更严格的标准，因为我们注意到 KernelBench 使用的精度非常低，特别是绝对精度为 $10^{-2}$，这允许错误的内核在输出值较小的情况下通过，这在 AI 操作中很常见。因此，我们依赖相对精度 $\nu=\frac{|y-\hat{y}|}{|y|+\epsilon}$，其中 $y$ 是预期输出，$\hat{y}$ 是内核输出，$\epsilon$ 是防止除以零的小值。然而，由于硬件不精确性，应该允许在一小部分情况下出现误差。因此，如果在 99% 的输出值中 $\nu<0.01$，我们定义内核为正确。作为内核正确性的第二个度量，我们提出扁平化输出张量的余弦相似度作为其角度偏离的度量。

## 5 结果

我们首先评估 KernelFoundry 与先前工作相比生成 CUDA 内核的能力，然后通过生成 SYCL 内核展示其通用性。此外，我们展示了其对自定义任务的适应性，并分析了硬件特定方面。

### 5.1 基线比较

表 1 将我们的方法与"AI CUDA Engineer"和 robust-kbench 方法在各自任务集上发布的内核进行比较，这些基线内核可用。我们在 NVIDIA 硬件上重现这些内核的加速比以进行公平比较；原始结果列出供参考，但由于硬件特定的 PyTorch 执行时间而无法直接比较。我们进一步包括 KernelBench 中最初发布的结果（"Kernelsseum"）。表 1 显示，尽管只使用了 LLM 的一个子集，我们方法生成的内核始终优于基线。具体来说，我们的方法在 KernelBench 子集 L1 上实现了 1.24 的平均加速比，在 L2 上实现了 2.1 的平均加速比，而 [^20] 发布的内核分别为 1.01 和 1.61。在包括反向操作的 12 个 robust-kbench 任务上，与 [^21] 发布的最佳内核相比，我们的方法也实现了 36% 的更高加速比。虽然对于许多任务，一般的进化选择程序已经找到了合适的参数（例如分块大小），但我们的参数优化仅应用 2 次迭代（best@8），在某些情况下可以推动性能，导致显著改进。有关每个任务级别的结果，请参见附录 F。每个内核的成本约为 5.7 美元，与相关工作相当（参见附录 I）。

<table><tbody><tr><td>任务集 <math><semantics><mrow><mi>n</mi> <mo>=</mo> <mtext>count</mtext></mrow> <annotation>n=\text{count}</annotation></semantics></math></td><td>方法</td><td>LLMs</td><td>正确率</td><td>fast <sub>1</sub></td><td>fast <sub>2</sub></td><td>平均加速比</td><td>几何平均加速比</td></tr><tr><td rowspan="5">KernelBench 代表性集 L1 <math><semantics><mrow><mi>n</mi> <mo>=</mo> <mn>20</mn></mrow> <annotation>n=20</annotation></semantics></math></td><td>Kernelsseum*</td><td>GPT-{o1,4o}, DeepSeek-Coder, Sonnet-3.5, LLama-3.1-405B</td><td>0.65</td><td>15 %</td><td>0 %</td><td>0.765</td><td>0.600</td></tr><tr><td>AI CUDA Engineer 原始 <sup>†</sup></td><td>DeepSeek-{v3,R1}, GPT-{o1-preview,o1-high,o3-mini}, Sonnet-3.5</td><td>1.0</td><td>70 %</td><td>20 %</td><td>1.422</td><td>1.222</td></tr><tr><td>AI CUDA Engineer 重新评估</td><td>DeepSeek-{v3,R1}, GPT-{o1-preview,o1-high,o3-mini}, Sonnet-3.5</td><td>1.0</td><td>40 %</td><td>50 %</td><td>1.005</td><td>0.909</td></tr><tr><td>本文方法</td><td>o3-mini</td><td>1.0</td><td>55 %</td><td>10 %</td><td>1.204</td><td>1.092</td></tr><tr><td>本文方法 + 参数优化</td><td>o3-mini</td><td>1.0</td><td>55 %</td><td>15 %</td><td>1.241</td><td>1.124</td></tr><tr><td rowspan="5">KernelBench 代表性集 L2 <math><semantics><mrow><mi>n</mi> <mo>=</mo> <mn>20</mn></mrow> <annotation>n=20</annotation></semantics></math></td><td>Kernelsseum*</td><td>GPT-{o1,4o}, DeepSeek-Coder, Sonnet-3.5</td><td>0.65</td><td>10 %</td><td>0 %</td><td>0.874</td><td>0.854</td></tr><tr><td>AI CUDA Engineer 原始 <sup>†</sup></td><td>DeepSeek-{v3,R1}, GPT-{o1-preview,o1-high,o3-mini}, Sonnet-3.5</td><td>1.0</td><td>100%</td><td>10 %</td><td>1.589</td><td>1.524</td></tr><tr><td>AI CUDA Engineer 重新评估</td><td>DeepSeek-{v3,R1}, GPT-{o1-preview,o1-high,o3-mini}, Sonnet-3.5</td><td>1.0</td><td>85 %</td><td>25 %</td><td>1.606</td><td>1.515</td></tr><tr><td>本文方法</td><td>o3-mini</td><td>1.0</td><td>90 %</td><td>40 %</td><td>2.051</td><td>1.680</td></tr><tr><td>本文方法 + 参数优化</td><td>o3-mini</td><td>1.0</td><td>90 %</td><td>45 %</td><td>2.104</td><td>1.730</td></tr><tr><td rowspan="4">Robust-kbench <math><semantics><mrow><mi>n</mi> <mo>=</mo> <mn>12</mn></mrow> <annotation>n=12</annotation></semantics></math></td><td>Robust-kbench 原始 <sup>†</sup></td><td>GPT-{o3,o4-mini,4.1}, Sonnet-3.7</td><td>1.0</td><td>92 %</td><td>50 %</td><td>15.622</td><td>2.591</td></tr><tr><td>Robust-kbench 重新评估</td><td>GPT-{o3,o4-mini,4.1}, Sonnet-3.7</td><td>1.0</td><td>92 %</td><td>58 %</td><td>8.865</td><td>3.499</td></tr><tr><td>本文方法</td><td>GPT-{o3,o4-mini,4.1}</td><td>1.0</td><td>100 %</td><td>67 %</td><td>12.107</td><td>5.295</td></tr><tr><td>本文方法 + 参数优化</td><td>GPT-{o3,o4-mini,4.1}</td><td>1.0</td><td>100 %</td><td>67 %</td><td>12.081</td><td>5.225</td></tr></tbody></table>

表 1：CUDA 内核优化基线比较。每个任务集的最佳结果以粗体显示。\* *Kernelsseum* 在 Nvidia L40S 上评估。<sup>†</sup> *AI CUDA Engineer 原始*和 *Robust-kbench 原始*均在 Nvidia H100 上评估。所有其他在 Nvidia A6000 上评估。

<table><tbody><tr><td>任务集 <math><semantics><mrow><mi>n</mi> <mo>=</mo> <mtext>count</mtext></mrow> <annotation>n=\text{count}</annotation></semantics></math></td><td>方法</td><td>语言</td><td>LLMs</td><td>正确率</td><td>fast <sub>1</sub></td><td>fast <sub>2</sub></td><td>平均加速比</td><td>几何平均加速比</td></tr><tr><td rowspan="2">KernelBench 过滤集 <math><semantics><mrow><mi>n</mi> <mo>=</mo> <mn>111</mn></mrow> <annotation>n=111</annotation></semantics></math></td><td>本文方法</td><td>SYCL</td><td>GPT-{4.1, 5-mini}, Sonnet-4.5</td><td>0.97</td><td>71 %</td><td>42 %</td><td>2.32</td><td>1.38</td></tr><tr><td>Robust-kbench</td><td>CUDA</td><td>GPT-{o3, o4-mini, 4.1}, Sonnet-3.7</td><td>-</td><td>-</td><td>-</td><td>1.49</td><td>-</td></tr><tr><td rowspan="7">KernelBench 代表性集 L2 <math><semantics><mrow><mi>n</mi> <mo>=</mo> <mn>20</mn></mrow> <annotation>n=20</annotation></semantics></math></td><td>OpenEvolve (40 次迭代)</td><td>SYCL</td><td>GPT-{4.1, 5-mini}, Sonnet-4.5</td><td>1.0</td><td>70 %</td><td>40 %</td><td>2.535</td><td>1.775</td></tr><tr><td>本文方法 (40 次迭代 + 参数优化)</td><td>SYCL</td><td>GPT-{4.1, 5-mini}, Sonnet-4.5</td><td>1.0</td><td>80 %</td><td>45 %</td><td>2.732</td><td>2.119</td></tr><tr><td>OpenEvolve (10 次迭代)</td><td>SYCL</td><td>GPT-{4.1, 5-mini}, Sonnet-4.5</td><td>1.0</td><td>70 %</td><td>20 %</td><td>1.483</td><td>1.202</td></tr><tr><td>本文方法 (10 次迭代)</td><td>SYCL</td><td>GPT-{4.1, 5-mini}, Sonnet-4.5</td><td>1.0</td><td>80 %</td><td>35 %</td><td>2.059</td><td>1.661</td></tr><tr><td>本文方法 (20 次迭代)</td><td>SYCL</td><td>GPT-{4.1, 5-mini}, Sonnet-4.5</td><td>1.0</td><td>70 %</td><td>50 %</td><td>2.539</td><td>1.833</td></tr><tr><td>本文方法 (20 次迭代) 无提示词进化</td><td>SYCL</td><td>GPT-{4.1, 5-mini}, Sonnet-4.5</td><td>1.0</td><td>70 %</td><td>55 %</td><td>2.505</td><td>1.600</td></tr><tr><td>本文方法 (20 次迭代) 无梯度引导</td><td>SYCL</td><td>GPT-{4.1, 5-mini}, Sonnet-4.5</td><td>1.0</td><td>75 %</td><td>35 %</td><td>2.178</td><td>1.695</td></tr></tbody></table>

表 2：在 SYCL 内核生成上评估 KernelFoundry。

### 5.2 SYCL 内核生成评估

表 2 展示了我们在 SYCL 内核生成上的结果。作为比较，我们包括 [^21] 中报告的过滤 KernelBench 任务上的 robust-kbench CUDA 性能。尽管 SYCL 不如 CUDA 常用且 LLM 对其不太熟悉，但我们的方法在 97% 的情况下找到正确的内核，并实现了 2.32 的平均加速比。我们进一步与 OpenEvolve（AlphaEvolve[^31] 的开源实现）进行比较，它使用进化算法但缺乏内核特定的优化策略、元提示词和参数优化。虽然 OpenEvolve 在 40 次迭代后实现了与我们方法相当的加速比，但它需要更多的迭代才能达到这个水平，如 10 次迭代后的显著性能差距所示（参见表 2）。使用 20 次迭代的消融研究表明，没有提示词进化或没有梯度引导时性能会降低。图 3 说明了 KernelFoundry 如何逐步改进内核性能。图 6 显示了两个案例，其中元提示词在长期训练中变得越来越有价值，在 100 次迭代中产生持续改进。为了可重现性，我们在附录 G 中提供了使用 GPT-OSS 获得的结果。

![Refer to caption](https://arxiv.org/html/2603.12440v2/heatmap_reduced_height.png)

图 3：迭代改进（累积最佳）

### 5.3 验证硬件感知性

为了分析我们的方法是否生成硬件感知的内核，我们提出了一个交叉实验：我们在两个截然不同的 GPU 上运行 KernelFoundry，这里是 Intel Arc B580 和集成的 Intel Arc 140V GPU（LNL），然后在各自的另一个 GPU 上对最佳生成的内核进行性能测试。如果 KernelFoundry 成功生成硬件感知的内核，我们预期在以下场景：当两者都在 LNL 上进行基准测试时，LNL 运行的顶级性能内核优于在 B580 上优化的最佳内核，反之亦然。为了量化这一点，我们引入硬件加速比指标 $hws$，定义为在 GPU $A$ 上优化的内核 $k^{A}$ 相对于在 GPU $B$ 上优化的内核 $k_{B}$ 的加速比：$hws(k^{A})=\frac{t_{A}(k^{B})}{t_{A}(k^{A})}$，其中 $t_{A}$ 是内核在 GPU $A$ 上的运行时间。$hws_{p}$ 是 $hws>p$ 的内核百分比。我们再次使用 KernelBench L2 的代表性子集（20 个任务），并报告所有内核的平均 $hws$ 以及 $p$ 等于 1.0 和 1.5 时的 $hws_{p}$，即更快的内核和快 1.5 倍的内核的相对数量。

| 内核 | $hws_{1}$ | $hws_{1.5}$ | 平均 hws | 几何平均 hws |
| --- | --- | --- | --- | --- |
| LNL 优化的 $k^{LNL}$ | 70 $\%$ | 20 $\%$ | 1.537 | 1.297 |
| BMG 优化的 $k^{B580}$ | 70 $\%$ | 15 $\%$ | 1.109 | 1.038 |

表 3：评估硬件感知性。为目标 GPU 优化的内核优于在另一个 GPU 上优化的内核。

如表 3 所示，70% 的内核比在另一个 GPU 上优化的对应内核更快，LNL 优化内核的平均加速比为 1.537，BMG 优化内核的平均加速比为 1.109。每个任务的结果参见附录 F.5。

### 5.4 超越 PyTorch Eager - 与 oneDNN 的比较

KernelBench 及后续工作通常只使用 PyTorch Eager 和 torch.compile 作为基线，这是一个良好的共同基础，但增加了额外的因素，如路由到后端库的特定内核的 CPU 开销或编译图的有效性。为了消除这些因素并展示我们框架在 KernelBench 格式之外的灵活性，我们直接与高性能内核库 oneDNN 进行比较。我们使用 oneDNN 的 C++ API 对表 4 中显示的操作进行基准测试，并在可能的情况下使用算子融合。对于 *concat(x, layernorm(x))* 操作，我们使用初始实现作为起点，使用我们的框架进行内核优化。对于 softmax 操作，我们提供额外的高级用户指导，以实现受 Flash Attention 4 启发的减少特殊函数单元负载的优化思想。

表 4 显示，尽管 oneDNN 中的内核经过高度优化，通常直接用汇编语言实现，但生成的 SYCL 内核具有竞争力，并在三种情况下提供加速。

| 操作 | 初始实现 | 用户指令 | 加速比 |
| --- | --- | --- | --- |
| concat(x, layer\_norm(x)) | X |  | 1.79 |
| 带 relu 后处理的矩阵乘法 |  |  | 0.35 |
| MaxPool + Linear |  |  | 0.72 |
| 求和归约 |  |  | 1.10 |
| Softmax |  | X | 1.70 |

表 4：与 oneDNN C++ 实现相比的加速比

### 5.5 案例研究：加速 Llama 3 的一个操作

内核优化的常见用例是在给定硬件上加速语言模型，通常通过允许降低精度，只要模型性能不受影响。作为案例研究，我们针对 Llama 3.2 1B 模型中的一个操作——旋转位置嵌入函数，它在 Intel 硬件上是一个瓶颈。我们定义了一个自定义任务（参见附录 C），以 PyTorch 实现（*apply_rotary_pos_emb*，结合 unsqueeze + rotate-half）作为参考。通过将我们的内核输出与参考输出进行比较来测试正确性，并通过验证使用我们的内核的完整 Llama3 模型在简单查询上产生相同的结果来验证。KernelFoundry 在仅两次迭代中就发现了一个正确的内核，并在十次迭代内实现了 7.9 倍的加速。这加速了旋转嵌入操作，导致在 B580 Intel GPU 上总前向传播时间减少 8%（从 0.413 秒到 0.38 秒）。

## 6 结论

我们提出了 KernelFoundry，一个使用 LLM 进行 GPU 内核优化的进化式框架。我们结合了内核特定的质量多样性搜索、元提示词和参数优化来生成高性能的 CUDA 和 SYCL 内核，展示了跨平台适用性并优于 SOTA 方法。我们的实验强调了开放、可重现的基准测试和内核数据库对于推进该领域的必要性。

未来的工作包括模板化内核生成以实现跨输入范围和张量形状的加速，改进形式化验证以消除奖励黑客攻击，以及更深入的硬件专门化。尽管基于提示词的框架取得了成功，但微调模型仍然是一个有前景的途径，特别是通过具有可验证奖励的强化学习。随着 LLM 和硬件的发展，像 KernelFoundry 这样的框架对于自动化、鲁棒的内核优化至关重要——能够快速部署新的语言模型并快速适应新硬件平台的内核。

## 影响声明

这项工作通过自动化内核优化推进了机器学习和高性能计算。通过实现高效的跨平台 GPU 内核生成，我们的工作旨在使跨多样化硬件生态系统的高性能计算访问民主化，并通过优化的能源效率提高可持续性。虽然自动代码生成引发了关于代码质量和安全性的问题，但我们的框架包括严格的正确性验证以缓解这些担忧。除了 AI 辅助编程进步的常见问题之外，我们没有预见到必须强调的特定负面社会后果。

## 数据和代码可用性

代码可在 [https://github.com/isl-org/kernelfoundry](https://github.com/isl-org/kernelfoundry) 获取。

## 参考文献## 附录 A 相关工作总结

表 5：基于 LLM 的内核生成与优化相关工作概览。方法按类型分组：基准测试、提示词-验证循环、多智能体、微调。硬件默认为 GPU，特殊情况另行标注。

<table><tbody><tr><td>参考文献</td><td>语言</td><td>硬件</td><td>基准测试 [数量]</td><td>方法</td><td>关键特性</td></tr><tr><td colspan="6">基准测试</td></tr><tr><td>KernelBench <sup><a href="#fn:33">33</a></sup></td><td>CUDA / Triton</td><td>NVIDIA</td><td>KernelBench [250]</td><td>重复提示</td><td>事实标准</td></tr><tr><td>MultiKernelBench <sup><a href="#fn:50">50</a></sup></td><td>CUDA / Pallas / AscendC</td><td>NVIDIA / TPU / NPU</td><td>KernelBench 修订版 [285]</td><td>提示词</td><td>多平台</td></tr><tr><td>TritonBench <sup><a href="#fn:25">25</a></sup></td><td>Triton</td><td>NVIDIA</td><td>TritonBench [184]</td><td>提示词</td><td>Triton 专用</td></tr><tr><td>NPUEval <sup><a href="#fn:17">17</a></sup></td><td>C++ AIE</td><td>AMD NPU</td><td>自定义 [102]</td><td>提示词 + RAG</td><td>NPU 专注</td></tr><tr><td colspan="6">基于推理-验证循环的方法</td></tr><tr><td>Robust-kbench <sup><a href="#fn:21">21</a></sup></td><td>CUDA</td><td>NVIDIA</td><td>KernelBench + 自定义 [269]</td><td>进化</td><td>鲁棒性导向</td></tr><tr><td>cuPilot <sup><a href="#fn:4">4</a></sup></td><td>CUDA</td><td>NVIDIA</td><td>KernelBench L1 [100]</td><td>进化</td><td>策略协调</td></tr><tr><td>KernelFalcon <sup><a href="#fn:47">47</a></sup></td><td>Triton</td><td>NVIDIA</td><td>KernelBench [250]</td><td>重复提示</td><td>100% 正确性</td></tr><tr><td>Opal <sup><a href="#fn:54">54</a></sup></td><td>CUDA / HIP</td><td>NVIDIA / AMD</td><td>自定义 [8]</td><td>提示词 + 3 种性能分析器</td><td>模块化分析</td></tr><tr><td>SwizzlePerf <sup><a href="#fn:44">44</a></sup></td><td>HIP</td><td>AMD</td><td>自定义 [10]</td><td>硬件感知提示</td><td>微架构知识</td></tr><tr><td>TritonForge <sup><a href="#fn:24">24</a></sup></td><td>Triton</td><td>NVIDIA</td><td>TritonBench [185]</td><td>性能分析引导</td><td>自动化分析</td></tr><tr><td>KernelEvolve <sup><a href="#fn:27">27</a></sup></td><td>Triton / CuTE</td><td>NVIDIA / AMD</td><td>KernelBench [250]</td><td>树搜索</td><td>元级扩展</td></tr><tr><td>Geak <sup><a href="#fn:46">46</a></sup></td><td>Triton</td><td>AMD</td><td>TritonBench 修订版</td><td>提示词 + 反思</td><td>AI 智能体</td></tr><tr><td>PEAK <sup><a href="#fn:41">41</a></sup></td><td>CUDA / HIP / HLSL</td><td>NVIDIA / AMD / Qualcomm</td><td>MatMul</td><td>自然变换</td><td>迭代 + 模块化</td></tr><tr><td colspan="6">多智能体方法</td></tr><tr><td>Astra <sup><a href="#fn:48">48</a></sup></td><td>CUDA</td><td>NVIDIA</td><td>自定义 [3]</td><td>多智能体</td><td>规划/编码/测试/分析</td></tr><tr><td>CudaForge <sup><a href="#fn:55">55</a></sup></td><td>CUDA</td><td>NVIDIA</td><td>KernelBench [25]</td><td>编码器 + 评判器</td><td>硬件反馈</td></tr><tr><td>STARK <sup><a href="#fn:10">10</a></sup></td><td>CUDA</td><td>NVIDIA</td><td>KernelBench [250]</td><td>规划 + 编码 + 调试</td><td>策略型智能体</td></tr><tr><td>QiMeng <sup><a href="#fn:57">57</a></sup></td><td>Triton</td><td>NVIDIA</td><td>KernelBench + TritonBench</td><td>宏/微编码</td><td>两阶段思考</td></tr><tr><td>PRAGMA <sup><a href="#fn:23">23</a></sup></td><td>Triton / C++</td><td>NVIDIA / Intel CPU</td><td>KernelBench</td><td>编码器 + 验证器 + 指挥器</td><td>分析推理</td></tr><tr><td>AKG Agent <sup><a href="#fn:11">11</a></sup></td><td>Triton</td><td>NVIDIA / Ascend NPU</td><td>KernelBench L1 [100]</td><td>编码器 + 设计器</td><td>跨平台</td></tr><tr><td colspan="6">微调方法</td></tr><tr><td>Kevin <sup><a href="#fn:3">3</a></sup></td><td>CUDA</td><td>NVIDIA</td><td>KernelBench [100]</td><td>多轮 RL</td><td>轮次级奖励</td></tr><tr><td>CUDA-L1 <sup><a href="#fn:26">26</a></sup></td><td>CUDA</td><td>NVIDIA</td><td>KernelBench [250]</td><td>对比式 RL</td><td>3.12 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math> 加速</td></tr><tr><td>CUDA-L2 <sup><a href="#fn:40">40</a></sup></td><td>CUDA</td><td>NVIDIA (A100)</td><td>HGEMM [1000]</td><td>多阶段 RL + NCU</td><td>超越 cuBLAS (+11%)</td></tr><tr><td>TritonRL <sup><a href="#fn:52">52</a></sup></td><td>Triton</td><td>NVIDIA</td><td>KernelBench [200]</td><td>SFT + GRPO</td><td>无奖励黑客</td></tr><tr><td>KernelFoundry（本文）</td><td>SYCL / CUDA / Triton</td><td>Intel / NVIDIA</td><td>KernelBench + 自定义</td><td>MAP-Elites + 元提示词</td><td>QD + 参数优化</td></tr></tbody></table>

## 附录 B 实现细节

### B.1 系统配置

KernelFoundry 使用 Python 实现，主要依赖项如下：

- LLM 推理：OpenAI API、Anthropic API、本地模型的 vLLM
- 编译：Intel oneAPI DPC++ 2025.2、NVIDIA CUDA Toolkit 12.8、Triton 3.5
- 性能分析：用于 SYCL 的 Profiling Tools Interfaces for GPU（unitrace 2.3）、用于 CUDA 的 NVIDIA Nsight Compute 2025.3.0.0
- 测试：PyTorch 2.9

### B.2 内核运行时基准测试

与之前的工作不同，我们在内核基准测试中实施了多项改进以减少运行时测量的方差。我们的实现流程如下：首先，我们运行固定次数的初始试验以确定内核的大致运行时间。这个初始测量用于确定预热试验和主试验的次数，这些次数基于最小总时间而非固定试验次数（如果内核较慢，则需要更少的预热和主试验）。此外，我们注意到对于非常快的内核，torch.cuda.synchronize 或 torch.xpu.synchronize 操作会产生显著开销。我们通过在主试验中运行内部循环来减少这一开销，使得在每次同步之前执行多次试验。

对于所有实验，我们将最小预热时间设置为 1 秒，最小预热迭代次数为 10 次，内部循环最小时间为 0.01 秒，主迭代最小次数为 10 次，主性能测量的最小运行时间为 1 秒。这确保了测量的持续时间远大于计时器精度和同步开销，同时保证有足够的测量次数来计算运行时统计数据。

此外，我们注意到 robust-kbench 中反向传播操作的运行时测量由于使用 torch.autograd 而非直接测量内核执行时间，存在显著开销。我们找到了一种测量内核隔离运行时间的方法，这种方法更加稳定。然而，对于参考基准，我们仍需要测量 torch.autograd.grad。这导致反向传播操作的加速比很高，如表 7 所示；但相比错误的内核运行时测量，我们认为这是一个小缺陷。

### B.3 性能分析器反馈

对于正确的内核，可选的性能分析提供性能洞察。我们收集并提供以下信息：

- 执行时间：实际运行时间
- 内存带宽：实际达到的带宽与理论峰值带宽的对比（通过 unitrace 或 Nsight Compute）
- 计算利用率：ALU 占用率、指令吞吐量
- 瓶颈识别：内存受限 vs. 计算受限分类

性能分析器反馈被结构化为自然语言摘要（例如，"内核为内存受限，达到峰值带宽的 45%。考虑使用共享内存分块以改善数据复用"）。

### B.4 超参数

表 6 列出了我们实验中使用的默认超参数。迭代次数取决于具体实验：为了与 The AI CUDA Engineer [^20] 进行公平对比，我们将迭代次数设置为 40，种群规模设置为 4，以与他们的实验设置保持一致。Robust-kbench [^21] 在每次迭代中从 LLM 采样 8 个建议，并展示 40 次迭代的结果，因此我们对 SYCL 内核生成使用相同的总量（40 × 8）（表 2）。如第 4 节所述，我们也将 LLM 对齐到基线论文中使用的模型。对于 SYCL 实验，我们选择在第一次迭代中提示一个强大的语言模型（Claude Sonnet 4.5），以避免在开始时陷入局部最优。第一次迭代后，我们使用 GPT 5 mini 和 GPT 4.1 的集成（权重相等）。在 40 次迭代后，我们运行 2 次参数优化迭代。

<table><tbody><tr><td>参数</td><td>值</td></tr><tr><td colspan="2">进化</td></tr><tr><td>最大代数</td><td>40 (*)</td></tr><tr><td>每代种群数</td><td>8 (*)</td></tr><tr><td>选择策略</td><td>好奇心驱动</td></tr><tr><td>档案库维度</td><td>4</td></tr><tr><td>每维度分箱数</td><td>4</td></tr><tr><td colspan="2">评估</td></tr><tr><td>预热迭代次数</td><td>10</td></tr><tr><td>计时迭代次数</td><td>100</td></tr><tr><td>目标加速比</td><td>2.0 <math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math></td></tr><tr><td colspan="2">元提示词</td></tr><tr><td>提示词更新频率</td><td>每 10 代</td></tr><tr><td>每次更新最大变异数</td><td>3</td></tr><tr><td>提示词档案库大小</td><td>16</td></tr><tr><td colspan="2">LLM</td></tr><tr><td>温度</td><td>0.3</td></tr><tr><td>最大 token 数</td><td>8000</td></tr><tr><td>Top-p</td><td>1</td></tr></tbody></table>

表 6：KernelFoundry 的超参数。(\*) 操作次数、种群规模和 LLM 模型根据实验而变化。

## 附录 C 分布式系统与自定义任务输入

**基础设施**  如图 4 所示，KernelFoundry 流水线使用轻量级主线程与四个服务器交互。服务器进程可以在单台机器上运行，也可以在同一网络中的多台远程机器上运行。

1. LLM 服务器：托管生成模型（带 REST-API 的云服务或本地 vLLM 实例）。
2. 编译工作节点：执行编译器工具链（DPC++、nvcc）。不需要 GPU。
3. 执行工作节点：在 GPU 节点上运行正确性测试和基准测试。通过任务队列连接，确保单任务单 GPU 隔离。
4. 数据库服务器：存储所有生成的内核、评估结果和进化状态，以便可重现性和分析。

LLM 服务器、编译工作节点和执行工作节点通过负载均衡器和队列系统连接，允许扩展工作节点数量并增加并行度。

**自定义任务**  任务由一组带有特殊标记的文件定义，使其高度可定制且易于集成到现有项目中。任务由以下部分定义：YAML 格式的配置文件，包含超参数；带有构建函数以及在 pytest 框架中定义的正确性和性能测试的 Python 模块；以及用于生成代码的特定语言文件。使用特殊标记来定义参考代码部分、可选的用户指令以及传递给模型的可选初始内核实现。

图 4：KernelFoundry 基础设施和自定义任务格式概览

## 附录 D KernelBench 任务筛选

我们遵循 [^21] 和 [^29] 的做法，筛选出有缺陷的 KernelBench 任务。[^21] 提出了 5 个标准：（1）输出值范围小，（2）输出标准差小，（3）沿任意轴的输出标准差小，（4）输入对输出的影响小，（5）基线低效。对于我们的实验，我们选择与 [^21] 相同的任务集以确保完全一致性。

然而，值得注意的是，我们通常认为标准（3）过于严格，因为我们没有观察到为此类任务生成的内核存在问题，例如对于沿一个轴形状为 2 的输出，标准差自然可能较低。具有基线低效问题（5）的任务也不一定需要移除，因为比较仍然是公平的。[^21] 使用 LLM 来识别这些任务，但仔细检查后有时会给出错误的回答。根据标准（1）、（2）和（4）筛选将保留 1、2 和 3 级的 223 个任务。

代表性任务集（20 个 L1 任务，20 个 L2 任务，见第 4 节）的选择基于以下标准：

1. 多样性：来自 1 级的 20 个任务，来自 2 级的 20 个任务，涵盖各种操作（矩阵乘法、卷积、转置卷积、激活函数等）
2. 无缺陷：我们只选择符合 [^21] 标准（1）-（5）的任务，即未在 [^21] 附录 A.2 和 A.3 中列为"有缺陷任务"的任务。
3. 可用的正确基线内核：为了与 [^20] 进行公平对比，我们只选择他们在 Huggingface 数据集中发布内核的任务，并且只筛选其最快内核（每个任务）通过我们正确性测试的任务。由于我们的测试比 [^20] 中使用的测试更严格，229 个内核中有 53 个未通过我们的测试。

## 附录 E 提示词

### E.1 主提示词

<svg id="A5.SS1.p1.pic1" height="898.65" overflow="visible" version="1.1" viewBox="0 0 477.38 898.65" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,898.65) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#666666;" fill="#666666" fill-opacity="1.0"><path style="stroke:none" d="M 0 8.98 L 0 889.67 C 0 894.63 4.02 898.65 8.98 898.65 L 468.4 898.65 C 473.36 898.65 477.38 894.63 477.38 889.67 L 477.38 8.98 C 477.38 4.02 473.36 0 468.4 0 L 8.98 0 C 4.02 0 0 4.02 0 8.98 Z"></path></g><g style="--ltx-fill-color:#F9F9F9;" fill="#F9F9F9" fill-opacity="1.0"><path style="stroke:none" d="M 1.11 8.98 L 1.11 889.67 C 1.11 894.02 4.63 897.54 8.98 897.54 L 468.4 897.54 C 472.74 897.54 476.27 894.02 476.27 889.67 L 476.27 8.98 C 476.27 4.63 472.74 1.11 468.4 1.11 L 8.98 1.11 C 4.63 1.11 1.11 4.63 1.11 8.98 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 12.92 8.98)"><foreignObject style="--ltx-fo-width:31.08em;--ltx-fo-height:63.65em;--ltx-fo-depth:0em;font-size:10pt;" height="880.7" overflow="visible" transform="matrix(1 0 0 -1 0 880.7)" width="430.06"><span id="A5.SS1.p1.pic1.1" style="width:31.08em;"><span id="A5.SS1.p1.pic1.1.1"><span id="A5.SS1.p1.pic1.1.1.1" style="--ltx-fg-color:#000000;">You are a <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> programming expert specializing in GPU kernel optimization. Given a reference <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> reference-language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> implementation, your objective is to create a performant kernel with identical functionality. The code you generate will be pasted into an existing project. Make sure to follow the existing code structure and function signatures. The <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> code you generate will be saved in <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> kernel.cpp / kernel.cu <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> and loaded using <span id="A5.SS1.p1.pic1.1.1.1.1">torch.utils.cpp_extension.load()</span>:</span></span><pre><code>'''load(name=task_name, sources=[&lt;kernel.cpp / kernel.cu&gt;]'''</code></pre><span id="A5.SS1.p1.pic1.1.3"><span id="A5.SS1.p1.pic1.1.3.1" style="--ltx-fg-color:#000000;">Later, the function will be called via <span id="A5.SS1.p1.pic1.1.3.1.1">load(name=task_name,...).forward</span> and thoroughly tested.</span></span> <span id="A5.SS1.p1.pic1.1.4"><span id="A5.SS1.p1.pic1.1.4.1" style="--ltx-fg-color:#000000;">Examples:<br><span id="A5.SS1.p1.pic1.1.4.1.1">Here is an example of a correct <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> kernel for a given <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> reference-language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> reference:<br><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> example-reference-code <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math><br><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> example-kernel-code <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math></span></span></span> <span id="A5.SS1.p1.pic1.1.5"><span id="A5.SS1.p1.pic1.1.5.1" style="--ltx-fg-color:#000000;">Reference code / Task:<br><span id="A5.SS1.p1.pic1.1.5.1.1">This is the reference <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> reference-language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> implementation:<br><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> reference-code <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math></span></span></span> <span id="A5.SS1.p1.pic1.1.6"><span id="A5.SS1.p1.pic1.1.6.1" style="--ltx-fg-color:#000000;">Top performing kernel:<br><span id="A5.SS1.p1.pic1.1.6.1.1">This is the best kernel tested so far (Runtime: <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> top-kernel-runtime <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math>):<br><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> top-kernel-code <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math></span></span></span> <span id="A5.SS1.p1.pic1.1.7"><span id="A5.SS1.p1.pic1.1.7.1" style="--ltx-fg-color:#000000;">Last tested kernel:<br><span id="A5.SS1.p1.pic1.1.7.1.1">Here is the last kernel we tested (Runtime: <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> last-kernel-runtime <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math>):<br><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> last-kernel-code <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math><br>Console output from running this kernel:<br><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> last-kernel-log <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math></span></span></span> <span id="A5.SS1.p1.pic1.1.8"><span id="A5.SS1.p1.pic1.1.8.1" style="--ltx-fg-color:#000000;">Hardware specification:<br><span id="A5.SS1.p1.pic1.1.8.1.1">Your code will run on the following hardware:<br><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> hardware-specs <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math><br>Please consider the hardware specifications when improving the code.</span></span></span> <span id="A5.SS1.p1.pic1.1.9"><span id="A5.SS1.p1.pic1.1.9.1" style="--ltx-fg-color:#000000;">Main Instructions:</span></span> <span id="A5.I1"><span id="A5.I1.i1" style="list-style-type:none;">1. <span id="A5.I1.i1.p1"><span id="A5.I1.i1.p1.1"><span id="A5.I1.i1.p1.1.1" style="--ltx-fg-color:#000000;">Provide a functional kernel that matches the reference implementation.</span></span></span></span> <span id="A5.I1.i2" style="list-style-type:none;padding-top:-5.0pt;">2. <span id="A5.I1.i2.p1"><span id="A5.I1.i2.p1.1"><span id="A5.I1.i2.p1.1.1" style="--ltx-fg-color:#000000;">Use constructs to efficiently run the code on GPU.</span></span></span></span> <span id="A5.I1.i3" style="list-style-type:none;padding-top:-5.0pt;">3. <span id="A5.I1.i3.p1"><span id="A5.I1.i3.p1.1"><span id="A5.I1.i3.p1.1.1" style="--ltx-fg-color:#000000;">Provide the complete code in a code block.</span></span></span></span></span> <span id="A5.SS1.p1.pic1.1.10"><span id="A5.SS1.p1.pic1.1.10.1" style="--ltx-fg-color:#000000;">Optimization strategies:<br><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> <span id="A5.SS1.p1.pic1.1.10.1.1">evolvable-optimization-strategies <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math></span></span></span> <span id="A5.SS1.p1.pic1.1.11"><span id="A5.SS1.p1.pic1.1.11.1" style="--ltx-fg-color:#000000;">Critical Requirements:</span></span> <span id="A5.I2"><span id="A5.I2.i1" style="list-style-type:none;">1. <span id="A5.I2.i1.p1"><span id="A5.I2.i1.p1.1"><span id="A5.I2.i1.p1.1.1" style="--ltx-fg-color:#000000;">The kernel must exactly match the reference's functionality.</span></span></span></span> <span id="A5.I2.i2" style="list-style-type:none;padding-top:-3.0pt;">2. <span id="A5.I2.i2.p1"><span id="A5.I2.i2.p1.1"><span id="A5.I2.i2.p1.1.1" style="--ltx-fg-color:#000000;">The code must compile and run properly on the GPU.</span></span></span></span> <span id="A5.I2.i3" style="list-style-type:none;padding-top:-3.0pt;">3. <span id="A5.I2.i3.p1"><span id="A5.I2.i3.p1.1"><span id="A5.I2.i3.p1.1.1" style="--ltx-fg-color:#000000;">Do not cache or reuse previous results; ensure the code executes fully on each run.</span></span></span></span></span> <span id="A5.SS1.p1.pic1.1.12"><span id="A5.SS1.p1.pic1.1.12.1" style="--ltx-fg-color:#000000;">Response Format:<br><span id="A5.SS1.p1.pic1.1.12.1.1">Please structure your response as follows:</span></span></span> <span id="A5.I3"><span id="A5.I3.i1" style="list-style-type:none;">1. <span id="A5.I3.i1.p1"><span id="A5.I3.i1.p1.1"><span id="A5.I3.i1.p1.1.1" style="--ltx-fg-color:#000000;">Analysis: Summarize the issues found in the previous kernel and log. Explain your proposed changes and optimizations.</span></span></span></span> <span id="A5.I3.i2" style="list-style-type:none;padding-top:-3.0pt;">2. <span id="A5.I3.i2.p1"><span id="A5.I3.i2.p1.1"><span id="A5.I3.i2.p1.1.1" style="--ltx-fg-color:#000000;">Code: Provide the complete, improved</span> <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> <span id="A5.I3.i2.p1.1.2" style="--ltx-fg-color:#000000;">language</span> <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> <span id="A5.I3.i2.p1.1.3" style="--ltx-fg-color:#000000;">code in code blocks:</span></span></span></span></span><pre><code>'''
Your code here
'''</code></pre></span></foreignObject></g></g></svg>
### E.2 参数优化的模板化内核

为了引导模型将参数转换为可通过我们的流程调优的模板参数，我们使用以下提示词和代码示例：

<svg id="A5.SS2.p2.pic1" height="525.4" overflow="visible" version="1.1" viewBox="0 0 477.38 525.4" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,525.4) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#666666;" fill="#666666" fill-opacity="1.0"><path style="stroke:none" d="M 0 8.98 L 0 516.41 C 0 521.37 4.02 525.4 8.98 525.4 L 468.4 525.4 C 473.36 525.4 477.38 521.37 477.38 516.41 L 477.38 8.98 C 477.38 4.02 473.36 0 468.4 0 L 8.98 0 C 4.02 0 0 4.02 0 8.98 Z"></path></g><g style="--ltx-fill-color:#F9F9F9;" fill="#F9F9F9" fill-opacity="1.0"><path style="stroke:none" d="M 1.11 8.98 L 1.11 516.41 C 1.11 520.76 4.63 524.29 8.98 524.29 L 468.4 524.29 C 472.74 524.29 476.27 520.76 476.27 516.41 L 476.27 8.98 C 476.27 4.63 472.74 1.11 468.4 1.11 L 8.98 1.11 C 4.63 1.11 1.11 4.63 1.11 8.98 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 12.92 11.67)"><foreignObject style="--ltx-fo-width:32.63em;--ltx-fo-height:36.48em;--ltx-fo-depth:0.19em;font-size:10pt;" height="507.44" overflow="visible" transform="matrix(1 0 0 -1 0 504.75)" width="451.51"><span id="A5.SS2.p2.pic1.1" style="width:32.63em;"><span id="A5.SS2.p2.pic1.1.1"><span id="A5.SS2.p2.pic1.1.1.1" style="--ltx-fg-color:#000000;">You are a <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> programming expert specializing in GPU kernel optimization. Your task is to optimize a given <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> kernel.</span></span> <span id="A5.SS2.p2.pic1.1.2"><span id="A5.SS2.p2.pic1.1.2.1" style="--ltx-fg-color:#000000;">Given kernel:</span></span> <span id="A5.SS2.p2.pic1.1.3"><span id="A5.SS2.p2.pic1.1.3.1" style="--ltx-fg-color:#000000;">Here is the <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> kernel that we tested:</span></span> <span id="A5.SS2.p2.pic1.1.4"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> <span id="A5.SS2.p2.pic1.1.4.1" style="--ltx-fg-color:#000000;">Code of best generated kernel <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math></span></span> <span id="A5.SS2.p2.pic1.1.5"><span id="A5.SS2.p2.pic1.1.5.1" style="--ltx-fg-color:#000000;">To optimize this kernel for specific hardware, please propose a templated kernel with some template parameters that can be tuned. To do so, you need to write an extension for PyTorch that implements a templated <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&lt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&lt;</mo> <annotation encoding="application/x-tex">&lt;</annotation></semantics></math> language <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="&gt;"><semantics><mo style="--ltx-fg-color:#000000;" mathcolor="#000000">&gt;</mo> <annotation encoding="application/x-tex">&gt;</annotation></semantics></math> kernel and a forward function for dispatching. Select suitable parameter options by adding them as dispatch-options in the forward function.<br></span></span><span id="A5.SS2.p2.pic1.1.6"><span id="A5.SS2.p2.pic1.1.6.1" style="--ltx-fg-color:#000000;">Requirements:</span></span> <span id="A5.I4"><span id="A5.I4.i1" style="list-style-type:none;">• <span id="A5.I4.i1.p1"><span id="A5.I4.i1.p1.1"><span id="A5.I4.i1.p1.1.1" style="--ltx-fg-color:#000000;">The kernel should be templated on suitable parameters, e.g., block size, etc.</span></span></span></span> <span id="A5.I4.i2" style="list-style-type:none;">• <span id="A5.I4.i2.p1"><span id="A5.I4.i2.p1.1"><span id="A5.I4.i2.p1.1.1" style="--ltx-fg-color:#000000;">The</span> <span id="A5.I4.i2.p1.1.2" style="--ltx-fg-color:#000000;">forward_templated</span> <span id="A5.I4.i2.p1.1.3" style="--ltx-fg-color:#000000;">function should launch the kernel with the given parameter values.</span></span></span></span> <span id="A5.I4.i3" style="list-style-type:none;">• <span id="A5.I4.i3.p1"><span id="A5.I4.i3.p1.1"><span id="A5.I4.i3.p1.1.1" style="--ltx-fg-color:#000000;">The</span> <span id="A5.I4.i3.p1.1.2" style="--ltx-fg-color:#000000;">forward</span> <span id="A5.I4.i3.p1.1.3" style="--ltx-fg-color:#000000;">function should have standard arguments corresponding to the template parameters of</span> <span id="A5.I4.i3.p1.1.4" style="--ltx-fg-color:#000000;">forward_templated</span><span id="A5.I4.i3.p1.1.5" style="--ltx-fg-color:#000000;">, and should select the correct instantiation based on the input values.</span></span></span></span> <span id="A5.I4.i4" style="list-style-type:none;">• <span id="A5.I4.i4.p1"><span id="A5.I4.i4.p1.1"><span id="A5.I4.i4.p1.1.1" style="--ltx-fg-color:#000000;">The code must match the given kernel in functionality.</span></span></span></span> <span id="A5.I4.i5" style="list-style-type:none;">• <span id="A5.I4.i5.p1"><span id="A5.I4.i5.p1.1"><span id="A5.I4.i5.p1.1.1" style="--ltx-fg-color:#000000;">The code should include a Pybind11 interface exposing</span> <span id="A5.I4.i5.p1.1.2" style="--ltx-fg-color:#000000;">forward</span><span id="A5.I4.i5.p1.1.3" style="--ltx-fg-color:#000000;">.</span></span></span></span></span> <span id="A5.SS2.p2.pic1.1.7"><span id="A5.SS2.p2.pic1.1.7.1" style="--ltx-fg-color:#000000;">Here is an example of a templated kernel in the correct format:</span></span></span></foreignObject></g></g></svg>

代码清单 1：带参数分派的 SYCL kernel 示例

[⬇](data:text/plain;base64,I2luY2x1ZGUgPHN5Y2wvc3ljbC5ocHA+CiNpbmNsdWRlIDx0b3JjaC9leHRlbnNpb24uaD4KI2luY2x1ZGUgPGMxMC94cHUvWFBVU3RyZWFtLmg+CgovLyBLZXJuZWwgbmFtZSBzdHJ1Y3QgYXQgbmFtZXNwYWNlIHNjb3BlCnRlbXBsYXRlIDxpbnQgQlgsIGludCBCWT4Kc3RydWN0IEVsZW1lbnR3aXNlTXVsS2VybmVsIHt9OwoKdGVtcGxhdGUgPGludCBCTE9DS19YLCBpbnQgQkxPQ0tfWT4Kdm9pZCBlbGVtZW50d2lzZV9tdWxfc3ljbF9rZXJuZWwoCiAgICB0b3JjaDo6VGVuc29yIEEsCiAgICB0b3JjaDo6VGVuc29yIEIsCiAgICB0b3JjaDo6VGVuc29yIEMsCiAgICBpbnQgTiwKICAgIGludCBNKQopewogICAgYXV0byBhX2RhdGEgPSBBLmRhdGFfcHRyPGZsb2F0PigpOwogICAgYXV0byBiX2RhdGEgPSBCLmRhdGFfcHRyPGZsb2F0PigpOwogICAgYXV0byBjX2RhdGEgPSBDLmRhdGFfcHRyPGZsb2F0PigpOwoKICAgIHN5Y2w6OnF1ZXVlJiBxID0gYzEwOjp4cHU6OmdldEN1cnJlbnRYUFVTdHJlYW0oKS5xdWV1ZSgpOwoKICAgIHN5Y2w6OnJhbmdlPDI+IGdsb2JhbF9yYW5nZSgKICAgICAgICAoKE4gKyBCTE9DS19ZIC0gMSkgLyBCTE9DS19ZKSAqIEJMT0NLX1ksCiAgICAgICAgKChNICsgQkxPQ0tfWCAtIDEpIC8gQkxPQ0tfWCkgKiBCTE9DS19YCiAgICApOwogICAgc3ljbDo6cmFuZ2U8Mj4gbG9jYWxfcmFuZ2UoQkxPQ0tfWSwgQkxPQ0tfWCk7CgogICAgcS5zdWJtaXQoWyZdKHN5Y2w6OmhhbmRsZXImIGNnaCkgewogICAgICAgIGNnaC5wYXJhbGxlbF9mb3I8RWxlbWVudHdpc2VNdWxLZXJuZWw8QkxPQ0tfWCwgQkxPQ0tfWT4+KAogICAgICAgICAgICBzeWNsOjpuZF9yYW5nZTwyPihnbG9iYWxfcmFuZ2UsIGxvY2FsX3JhbmdlKSwKICAgICAgICAgICAgWz1dKHN5Y2w6Om5kX2l0ZW08Mj4gaXRlbSkgewogICAgICAgICAgICAgICAgaW50IHJvdyA9IGl0ZW0uZ2V0X2dsb2JhbF9pZCgwKTsKICAgICAgICAgICAgICAgIGludCBjb2wgPSBpdGVtLmdldF9nbG9iYWxfaWQoMSk7CiAgICAgICAgICAgICAgICBpZiAocm93IDwgTiAmJiBjb2wgPCBNKSB7CiAgICAgICAgICAgICAgICAgICAgaW50IGlkeCA9IHJvdyAqIE0gKyBjb2w7CiAgICAgICAgICAgICAgICAgICAgY19kYXRhW2lkeF0gPSBhX2RhdGFbaWR4XSAqIGJfZGF0YVtpZHhdOwogICAgICAgICAgICAgICAgfQogICAgICAgICAgICB9CiAgICAgICAgKTsKICAgIH0pLndhaXQoKTsKfQoKLy8gMi4gVGVtcGxhdGVkIGZvcndhcmQgZnVuY3Rpb24KdGVtcGxhdGUgPGludCBCTE9DS19YLCBpbnQgQkxPQ0tfWT4KdG9yY2g6OlRlbnNvciBmb3J3YXJkX3RlbXBsYXRlZCh0b3JjaDo6VGVuc29yIEEsIHRvcmNoOjpUZW5zb3IgQikgewogICAgaW50IE4gPSBBLnNpemUoMCk7CiAgICBpbnQgTSA9IEEuc2l6ZSgxKTsKICAgIGF1dG8gQyA9IHRvcmNoOjplbXB0eSh7TiwgTX0sIEEub3B0aW9ucygpKTsKICAgIGVsZW1lbnR3aXNlX211bF9zeWNsX2tlcm5lbDxCTE9DS19YLCBCTE9DS19ZPihBLCBCLCBDLCBOLCBNKTsKICAgIHJldHVybiBDOwp9CgovLyAzLiBEaXNwYXRjaGVyIC0gbXVzdCBoYXZlIGFyZ3VtZW50cyBjb3JyZXNwb25kaW5nIHRvIHRoZSB0ZW1wbGF0ZSBwYXJhbWV0ZXJzIG9mIGZvcndhcmRfdGVtcGxhdGVkCnRvcmNoOjpUZW5zb3IgZm9yd2FyZCh0b3JjaDo6VGVuc29yIEEsIHRvcmNoOjpUZW5zb3IgQiwgaW50IGJsb2NrX3gsIGludCBibG9ja195KSB7CiAgICBUT1JDSF9DSEVDSyhBLnNjYWxhcl90eXBlKCkgPT0gdG9yY2g6OmtGbG9hdCwgIk9ubHkgZmxvYXQzMiBzdXBwb3J0ZWQgaW4gdGhpcyBleGFtcGxlIik7CiAgICBUT1JDSF9DSEVDSyhBLmRpbSgpID09IDIgJiYgQi5kaW0oKSA9PSAyLCAiT25seSAyRCB0ZW5zb3JzIHN1cHBvcnRlZCIpOwogICAgVE9SQ0hfQ0hFQ0soQS5zaXplcygpID09IEIuc2l6ZXMoKSwgIklucHV0IHNpemVzIG11c3QgbWF0Y2giKTsKCiAgICBpZiAoYmxvY2tfeCA9PSAxNiAmJiBibG9ja195ID09IDE2KSB7CiAgICAgICAgcmV0dXJuIGZvcndhcmRfdGVtcGxhdGVkPDE2LCAxNj4oQSwgQik7CiAgICB9IGVsc2UgaWYgKGJsb2NrX3ggPT0gMzIgJiYgYmxvY2tfeSA9PSA4KSB7CiAgICAgICAgcmV0dXJuIGZvcndhcmRfdGVtcGxhdGVkPDMyLCA4PihBLCBCKTsKICAgIH0gZWxzZSBpZiAoYmxvY2tfeCA9PSA4ICYmIGJsb2NrX3kgPT0gMzIpIHsKICAgICAgICByZXR1cm4gZm9yd2FyZF90ZW1wbGF0ZWQ8OCwgMzI+KEEsIEIpOwogICAgfSBlbHNlIHsKICAgICAgICBUT1JDSF9DSEVDSyhmYWxzZSwgIlVuc3VwcG9ydGVkIGJsb2NrIHNpemUgY29tYmluYXRpb24iKTsKICAgIH0KfQoKLy8gNC4gUHliaW5kMTEgaW50ZXJmYWNlClBZQklORDExX01PRFVMRShUT1JDSF9FWFRFTlNJT05fTkFNRSwgbSkgewogICAgbS5kZWYoImZvcndhcmQiLCAmZm9yd2FyZCwgIkVsZW1lbnR3aXNlIG11bHRpcGxpY2F0aW9uIHdpdGggYmxvY2sgc2l6ZSBkaXNwYXRjaCIpOwp9)

#include <sycl/sycl.hpp>

#include <torch/extension.h>

#include <c10/xpu/XPUStream.h>

// Kernel name struct at namespace scope

template <int BX, int BY>

struct ElementwiseMulKernel {};

template <int BLOCK\_X, int BLOCK\_Y>

void elementwise\_mul\_sycl\_kernel(

torch::Tensor A,

torch::Tensor B,

torch::Tensor C,

int N,

int M

) {

auto a\_data = A.data\_ptr<float>();

auto b\_data = B.data\_ptr<float>();

auto c\_data = C.data\_ptr<float>();

sycl::queue& q = c10::xpu::getCurrentXPUStream().queue();

sycl::range<2> global\_range(

((N + BLOCK\_Y - 1) / BLOCK\_Y) \* BLOCK\_Y,

((M + BLOCK\_X - 1) / BLOCK\_X) \* BLOCK\_X

);

sycl::range<2> local\_range(BLOCK\_Y, BLOCK\_X);

q.submit(\[&\](sycl::handler& cgh) {

cgh.parallel\_for<ElementwiseMulKernel<BLOCK\_X, BLOCK\_Y>>(

sycl::nd\_range<2>(global\_range, local\_range),

\[=\](sycl::nd\_item<2> item) {

int row = item.get\_global\_id(0);

int col = item.get\_global\_id(1);

if (row < N && col < M) {

int idx = row \* M + col;

c\_data\[idx\] = a\_data\[idx\] \* b\_data\[idx\];

}

}

);

}).wait();

}

// 2. Templated forward function

template <int BLOCK\_X, int BLOCK\_Y>

torch::Tensor forward\_templated(torch::Tensor A, torch::Tensor B) {

int N = A.size(0);

int M = A.size(1);

auto C = torch::empty({N, M}, A.options());

elementwise\_mul\_sycl\_kernel<BLOCK\_X, BLOCK\_Y>(A, B, C, N, M);

return C;

}

// 3. Dispatcher - must have arguments corresponding to the template parameters of forward\_templated

torch::Tensor forward(torch::Tensor A, torch::Tensor B, int block\_x, int block\_y) {

TORCH\_CHECK(A.scalar\_type() == torch::kFloat, "Only float32 supported in this example");

TORCH\_CHECK(A.dim() == 2 && B.dim() == 2, "Only 2D tensors supported");

TORCH\_CHECK(A.sizes() == B.sizes(), "Input sizes must match");

if (block\_x == 16 && block\_y == 16) {

return forward\_templated<16, 16>(A, B);

} else if (block\_x == 32 && block\_y == 8) {

return forward\_templated<32, 8>(A, B);

} else if (block\_x == 8 && block\_y == 32) {

return forward\_templated<8, 32>(A, B);

} else {

TORCH\_CHECK(false, "Unsupported block size combination");

}

}

// 4. Pybind11 interface

PYBIND11\_MODULE(TORCH\_EXTENSION\_NAME, m) {

m.def("forward", &forward, "Elementwise multiplication with block size dispatch");

}

### E.3 优化感知提示词示例

为了使优化感知提示词更加具体，考虑以下示例：一个父代内核实现了 0.021 毫秒的运行时间。框架识别出沿内存维度的正适应度梯度，并将以下自然语言提示注入到下一代的提示词中："使用寄存器分块：每个线程在寄存器中计算一个 M×N 输出块。应用 #pragma unroll 将中间值保留在寄存器中并避免溢出。与共享内存分块相结合，实现多级内存层次结构优化。"子代内核响应了这一提示，将平面累加器数组替换为显式的 2×2 寄存器块，重构内循环以同时累加所有四个重叠的卷积输出，并在所有内循环中添加 #pragma unroll。这产生了 0.0195 毫秒的运行时间，提升了 7%。

## 附录 F 各任务详细结果

### F.1 Robust-kbench 对比

|  | Robust-kbench 原始结果 | Robust-kbench 重新评估 | 本文方法 | 本文方法 + 参数优化 |
| --- | --- | --- | --- | --- |
| 操作 |  |  |  |  |
| layernorm\_forward | 165.678 | 55.116 | 55.625 | 55.625 |
| llama\_ffw | 1.011 | 1.010 | 1.014 | 1.012 |
| llama\_rmsnorm\_forward | 3.920 | 2.911 | 3.529 | 3.517 |
| mnist\_conv\_relu\_pool\_forward | 2.790 | 3.947 | 5.068 | 5.007 |
| mnist\_cross\_entropy\_backward | 0.958 | 10.388 | 23.905 | 23.905 |
| mnist\_cross\_entropy\_forward | 1.933 | 0.400 | 1.434 | 1.389 |
| mnist\_linear\_backward | 1.200 | 9.700 | 22.000 | 22.000 |
| mnist\_linear\_forward | 2.517 | 1.558 | 1.669 | 1.520 |
| mnist\_linear\_relu\_backward | 1.226 | 15.446 | 22.233 | 22.233 |
| mnist\_linear\_relu\_forward | 2.494 | 1.345 | 2.726 | 2.675 |
| mnist\_pool\_backward | 1.116 | 3.354 | 4.761 | 4.761 |
| resnet\_block | 2.625 | 1.205 | 1.325 | 1.328 |
| 平均 | 15.622 | 8.865 | 12.107 | 12.081 |

表 7：按任务对比 robust-kbench 的结果

### F.2 与 AI CUDA Engineer 的对比

|  | 难度 | AI CUDA Engineer 原始结果 | AI CUDA Engineer 重新评估 | 本文方法 | 本文方法 + 参数优化 |
| --- | --- | --- | --- | --- | --- |
| 操作 |  |  |  |  |  |
| 20\_LeakyReLU | 1 | 1.134 | 0.621 | 0.910 | 0.955 |
| 21\_Sigmoid | 1 | 1.109 | 0.554 | 0.805 | 0.805 |
| 25\_Swish | 1 | 1.562 | 1.016 | 1.349 | 1.402 |
| 30\_Softsign | 1 | 2.474 | 1.724 | 2.895 | 2.895 |
| 33\_BatchNorm | 1 | 0.619 | 0.975 | 1.017 | 1.017 |
| 44\_Average\_Pooling\_1D | 1 | 1.238 | 0.643 | 0.769 | 0.824 |
| 48\_Mean\_reduction\_over\_a\_dimension | 1 | 1.760 | 0.567 | 0.887 | 0.887 |
| 4\_Matrix\_vector\_multiplication\_ | 1 | 0.939 | 0.897 | 0.985 | 0.990 |
| 53\_Min\_reduction\_over\_a\_dimension | 1 | 2.187 | 0.981 | 1.317 | 1.317 |
| 5\_Matrix\_scalar\_multiplication | 1 | 0.999 | 0.999 | 1.003 | 1.008 |
| 64\_conv\_transposed\_1D | 1 | 1.021 | 0.578 | 1.017 | 1.213 |
| 67\_conv\_standard\_1D | 1 | 1.411 | 1.199 | 1.566 | 1.576 |
| 72\_ConvTranspose3d\_BatchNorm\_AvgPool\_AvgPool | 1 | 1.047 | 1.030 | 0.315 | 0.319 |
| 76\_conv\_standard\_1D\_dilated\_strided\_\_ | 1 | 1.883 | 1.209 | 1.325 | 1.325 |
| 7\_Matmul\_with\_small\_K\_dimension\_ | 1 | 0.670 | 0.612 | 1.095 | 1.135 |
| 82\_conv\_depthwise\_2D\_square\_input\_square\_kernel | 1 | 1.239 | 1.530 | 0.794 | 0.794 |
| 86\_conv\_depthwise\_separable\_2D | 1 | 0.808 | 0.574 | 0.940 | 0.961 |
| 87\_conv\_pointwise\_2D | 1 | 0.249 | 0.499 | 1.000 | 1.000 |
| 89\_cumsum | 1 | 2.214 | 1.319 | 1.824 | 2.127 |
| 99\_TripletMarginLoss | 1 | 3.873 | 2.570 | 2.278 | 2.278 |
| 平均 | 1 | 1.422 | 1.005 | 1.204 | 1.241 |
| 16\_ConvTranspose2d\_Mish\_Add\_Hardtanh\_Scaling | 2 | 1.689 | 1.684 | 0.466 | 0.469 |
| 17\_Conv2d\_InstanceNorm\_Divide | 2 | 1.786 | 2.036 | 1.920 | 2.022 |
| 1\_Conv2D\_ReLU\_BiasAdd | 2 | 1.170 | 1.626 | 3.322 | 3.444 |
| 21\_Conv2d\_Add\_Scale\_Sigmoid\_GroupNorm | 2 | 1.786 | 1.982 | 2.891 | 2.834 |
| 24\_Conv3d\_Min\_Softmax | 2 | 1.001 | 1.026 | 1.013 | 1.013 |
| 32\_Conv2d\_Scaling\_Min | 2 | 1.767 | 1.537 | 2.398 | 2.655 |
| 35\_Conv2d\_Subtract\_HardSwish\_MaxPool\_Mish | 2 | 1.932 | 2.331 | 1.624 | 1.669 |
| 37\_Matmul\_Swish\_Sum\_GroupNorm | 2 | 1.499 | 1.804 | 1.256 | 1.443 |
| 46\_Conv2d\_Subtract\_Tanh\_Subtract\_AvgPool | 2 | 1.393 | 2.333 | 5.560 | 5.622 |
| 47\_Conv3d\_Mish\_Tanh | 2 | 1.086 | 1.192 | 1.361 | 1.379 |
| 50\_ConvTranspose3d\_Scaling\_AvgPool\_BiasAdd\_Scaling | 2 | 1.000 | 1.019 | 3.039 | 3.099 |
| 59\_Matmul\_Swish\_Scaling | 2 | 1.911 | 0.954 | 1.412 | 1.408 |
| 5\_ConvTranspose2d\_Subtract\_Tanh | 2 | 1.092 | 1.153 | 0.199 | 0.200 |
| 67\_Conv2d\_GELU\_GlobalAvgPool | 2 | 1.634 | 2.000 | 1.464 | 1.526 |
| 70\_Gemm\_Sigmoid\_Scaling\_ResidualAdd | 2 | 1.713 | 0.781 | 1.592 | 1.881 |
| 73\_Conv2d\_BatchNorm\_Scaling | 2 | 1.024 | 0.924 | 1.739 | 1.741 |
| 82\_Conv2d\_Tanh\_Scaling\_BiasAdd\_Max | 2 | 1.999 | 2.712 | 3.883 | 3.744 |
| 85\_Conv2d\_GroupNorm\_Scale\_MaxPool\_Clamp | 2 | 1.241 | 1.322 | 2.037 | 2.077 |
| 97\_Matmul\_BatchNorm\_BiasAdd\_Divide\_Swish | 2 | 2.277 | 1.688 | 1.662 | 1.726 |
| 99\_Matmul\_GELU\_Softmax | 2 | 2.778 | 2.020 | 2.183 | 2.124 |
| 平均 | 2 | 1.589 | 1.606 | 2.051 | 2.104 |

表 8：按 KernelBench 任务与 AI CUDA Engineer [^20] 的对比

### F.3 与 OpenEvolve 的对比

|  | 本文方法 | OpenEvolve |
| --- | --- | --- |
| 操作 |  |  |
| 16\_ConvTranspose2d\_Mish\_Add\_Hardtanh\_Scaling | 1.786 | 1.792 |
| 17\_Conv2d\_InstanceNorm\_Divide | 3.550 | 1.851 |
| 1\_Conv2D\_ReLU\_BiasAdd | 2.917 | 3.295 |
| 21\_Conv2d\_Add\_Scale\_Sigmoid\_GroupNorm | 3.045 | 6.612 |
| 24\_Conv3d\_Min\_Softmax | 1.207 | 1.211 |
| 32\_Conv2d\_Scaling\_Min | 7.871 | 10.296 |
| 35\_Conv2d\_Subtract\_HardSwish\_MaxPool\_Mish | 1.972 | 1.985 |
| 37\_Matmul\_Swish\_Sum\_GroupNorm | 1.928 | 0.520 |
| 46\_Conv2d\_Subtract\_Tanh\_Subtract\_AvgPool | 5.005 | 3.446 |
| 47\_Conv3d\_Mish\_Tanh | 0.834 | 0.747 |
| 50\_ConvTranspose3d\_Scaling\_AvgPool\_BiasAdd\_Scaling | 1.667 | 1.684 |
| 59\_Matmul\_Swish\_Scaling | 0.913 | 0.674 |
| 5\_ConvTranspose2d\_Subtract\_Tanh | 1.262 | 1.237 |
| 67\_Conv2d\_GELU\_GlobalAvgPool | 2.498 | 4.061 |
| 70\_Gemm\_Sigmoid\_Scaling\_ResidualAdd | 0.615 | 0.767 |
| 73\_Conv2d\_BatchNorm\_Scaling | 0.904 | 0.748 |
| 82\_Conv2d\_Tanh\_Scaling\_BiasAdd\_Max | 7.955 | 2.023 |
| 85\_Conv2d\_GroupNorm\_Scale\_MaxPool\_Clamp | 3.031 | 3.043 |
| 97\_Matmul\_BatchNorm\_BiasAdd\_Divide\_Swish | 1.441 | 0.471 |
| 99\_Matmul\_GELU\_Softmax | 4.234 | 4.239 |
| 平均 | 2.732 | 2.535 |

表 9：按 KernelBench 任务与 OpenEvolve [^39] 的对比

### F.4 关于提示词进化和梯度引导的消融研究

|  | 无提示词进化 | 提示词进化（每 10 次） | 提示词进化（每 2 次） | 无梯度 |
| --- | --- | --- | --- | --- |
| 操作 |  |  |  |  |
| 16\_ConvTranspose2d\_Mish\_Add\_Hardtanh\_Scaling | 0.294 | 1.638 | 1.654 | 1.633 |
| 17\_Conv2d\_InstanceNorm\_Divide | 3.249 | 3.293 | 1.636 | 2.866 |
| 1\_Conv2D\_ReLU\_BiasAdd | 2.500 | 2.015 | 3.296 | 1.968 |
| 21\_Conv2d\_Add\_Scale\_Sigmoid\_GroupNorm | 3.169 | 2.807 | 2.810 | 2.144 |
| 24\_Conv3d\_Min\_Softmax | 1.504 | 1.089 | 1.098 | 1.103 |
| 32\_Conv2d\_Scaling\_Min | 9.541 | 9.196 | 6.446 | 8.455 |
| 35\_Conv2d\_Subtract\_HardSwish\_MaxPool\_Mish | 2.759 | 6.831 | 8.717 | 1.723 |
| 37\_Matmul\_Swish\_Sum\_GroupNorm | 1.452 | 0.775 | 1.727 | 1.983 |
| 46\_Conv2d\_Subtract\_Tanh\_Subtract\_AvgPool | 4.747 | 3.592 | 1.774 | 1.728 |
| 47\_Conv3d\_Mish\_Tanh | 1.368 | 0.649 | 0.525 | 0.646 |
| 50\_ConvTranspose3d\_Scaling\_AvgPool\_BiasAdd\_Scaling | 2.617 | 1.221 | 2.972 | 1.565 |
| 59\_Matmul\_Swish\_Scaling | 0.653 | 0.656 | 0.831 | 0.647 |
| 5\_ConvTranspose2d\_Subtract\_Tanh | 0.111 | 0.729 | 1.176 | 0.617 |
| 67\_Conv2d\_GELU\_GlobalAvgPool | 3.247 | 3.868 | 2.591 | 2.971 |
| 70\_Gemm\_Sigmoid\_Scaling\_ResidualAdd | 0.328 | 0.976 | 0.692 | 0.660 |
| 73\_Conv2d\_BatchNorm\_Scaling | 0.696 | 1.670 | 2.057 | 1.698 |
| 82\_Conv2d\_Tanh\_Scaling\_BiasAdd\_Max | 3.661 | 3.844 | 4.760 | 4.175 |
| 85\_Conv2d\_GroupNorm\_Scale\_MaxPool\_Clamp | 2.159 | 2.809 | 2.674 | 3.142 |
| 97\_Matmul\_BatchNorm\_BiasAdd\_Divide\_Swish | 0.723 | 0.462 | 0.627 | 0.623 |
| 99\_Matmul\_GELU\_Softmax | 5.324 | 2.657 | 2.787 | 3.208 |
| 平均 | 2.505 | 2.539 | 2.542 | 2.178 |
| 几何平均 | 1.600 | 1.833 | 1.944 | 1.695 |

表 10：关于提示词进化和梯度引导的消融研究

### F.5 硬件感知评估

<table><tbody><tr><td></td><td colspan="2">LNL 上的运行时间 [ms]</td><td></td><td colspan="2">B580 上的运行时间 [ms]</td><td></td></tr><tr><td>操作</td><td>在 LNL 上优化</td><td>在 B580 上优化</td><td>hws</td><td>在 LNL 上优化</td><td>在 B580 上优化</td><td>hws</td></tr><tr><td>16_ConvTranspose2d_Mish_Add_Hardtanh_Scaling</td><td>3.130</td><td>3.140</td><td>1.003</td><td>0.850</td><td>0.866</td><td>0.982</td></tr><tr><td>17_Conv2d_InstanceNorm_Divide</td><td>0.269</td><td>0.401</td><td>1.491</td><td>0.090</td><td>0.071</td><td>1.268</td></tr><tr><td>1_Conv2D_ReLU_BiasAdd</td><td>0.253</td><td>0.214</td><td>0.846</td><td>0.055</td><td>0.025</td><td>2.228</td></tr><tr><td>21_Conv2d_Add_Scale_Sigmoid_GroupNorm</td><td>0.532</td><td>0.525</td><td>0.987</td><td>0.073</td><td>0.050</td><td>1.474</td></tr><tr><td>24_Conv3d_Min_Softmax</td><td>6.130</td><td>6.150</td><td>1.003</td><td>1.820</td><td>1.840</td><td>0.989</td></tr><tr><td>32_Conv2d_Scaling_Min</td><td>0.088</td><td>0.454</td><td>5.142</td><td>0.041</td><td>0.040</td><td>1.010</td></tr><tr><td>35_Conv2d_Subtract_HardSwish_MaxPool_Mish</td><td>0.465</td><td>0.476</td><td>1.024</td><td>0.053</td><td>0.048</td><td>1.109</td></tr><tr><td>37_Matmul_Swish_Sum_GroupNorm</td><td>0.075</td><td>0.110</td><td>1.473</td><td>0.033</td><td>0.055</td><td>0.608</td></tr><tr><td>46_Conv2d_Subtract_Tanh_Subtract_AvgPool</td><td>0.199</td><td>0.527</td><td>2.648</td><td>0.076</td><td>0.071</td><td>1.075</td></tr><tr><td>47_Conv3d_Mish_Tanh</td><td>1.630</td><td>1.160</td><td>0.712</td><td>0.420</td><td>0.263</td><td>1.597</td></tr><tr><td>50_ConvTranspose3d_Scaling_AvgPool_BiasAdd_Scaling</td><td>50.500</td><td>36.700</td><td>0.727</td><td>16.100</td><td>10.400</td><td>1.548</td></tr><tr><td>59_Matmul_Swish_Scaling</td><td>0.127</td><td>0.128</td><td>1.008</td><td>0.051</td><td>0.044</td><td>1.155</td></tr><tr><td>5_ConvTranspose2d_Subtract_Tanh</td><td>0.959</td><td>0.977</td><td>1.019</td><td>0.199</td><td>0.196</td><td>1.015</td></tr><tr><td>67_Conv2d_GELU_GlobalAvgPool</td><td>0.265</td><td>0.211</td><td>0.796</td><td>0.090</td><td>0.085</td><td>1.056</td></tr><tr><td>70_Gemm_Sigmoid_Scaling_ResidualAdd</td><td>0.182</td><td>0.180</td><td>0.989</td><td>0.056</td><td>0.055</td><td>1.013</td></tr><tr><td>73_Conv2d_BatchNorm_Scaling</td><td>0.960</td><td>1.200</td><td>1.250</td><td>0.537</td><td>0.473</td><td>1.135</td></tr><tr><td>82_Conv2d_Tanh_Scaling_BiasAdd_Max</td><td>0.132</td><td>0.530</td><td>4.015</td><td>0.048</td><td>0.094</td><td>0.510</td></tr><tr><td>85_Conv2d_GroupNorm_Scale_MaxPool_Clamp</td><td>0.485</td><td>0.652</td><td>1.344</td><td>0.055</td><td>0.141</td><td>0.391</td></tr><tr><td>97_Matmul_BatchNorm_BiasAdd_Divide_Swish</td><td>0.102</td><td>0.126</td><td>1.235</td><td>0.055</td><td>0.057</td><td>0.974</td></tr><tr><td>99_Matmul_GELU_Softmax</td><td>0.009</td><td>0.018</td><td>2.027</td><td>0.009</td><td>0.009</td><td>1.038</td></tr><tr><td>平均</td><td>3.325</td><td>2.694</td><td>1.537</td><td>1.036</td><td>0.744</td><td>1.109</td></tr></tbody></table>

表 11：交叉实验：内核在 Intel B580 和 Intel LNL GPU 上分别进行了两次独立的优化运行，然后在另一个硬件上进行基准测试。硬件加速比 $hws$ 是两个运行时间的比率。在大多数情况下，为目标 GPU 优化的内核优于在另一个 GPU 上优化的内核（目标 GPU 上的运行时间更低，$hws>1$）

## 附录 G 开源模型（GPT-OSS 20B）的结果

为了可重现性，我们在表 12 中提供了使用 GPT-OSS 20B 运行 KernelFoundry 的结果。我们使用 KernelBench 难度 2 的 20 个内核的代表性子集，并提示模型生成 SYCL kernel。不幸的是，由于模型能力较低，即使经过 40 次迭代并且每代使用 4 个种群，仍在 20 个案例中的 7 个失败，无法生成正确的内核。然而，在成功的情况下，内核得到了优化，例如在 Intel LNL GPU 上对操作 16 实现了 1.775 倍的加速比。

| 操作 | 加速比 |
| --- | --- |
| 16\_ConvTranspose2d\_Mish\_Add\_Hardtanh\_Scaling.py | 1.775 |
| 17\_Conv2d\_InstanceNorm\_Divide.py | \- |
| 1\_Conv2D\_ReLU\_BiasAdd.py | 1.708 |
| 21\_Conv2d\_Add\_Scale\_Sigmoid\_GroupNorm.py | \- |
| 24\_Conv3d\_Min\_Softmax.py | 0.989 |
| 32\_Conv2d\_Scaling\_Min.py | 2.106 |
| 35\_Conv2d\_Subtract\_HardSwish\_MaxPool\_Mish.py | 0.865 |
| 37\_Matmul\_Swish\_Sum\_GroupNorm.py | 0.043 |
| 46\_Conv2d\_Subtract\_Tanh\_Subtract\_AvgPool.py | 1.576 |
| 47\_Conv3d\_Mish\_Tanh.py | 0.304 |
| 50\_ConvTranspose3d\_Scaling\_AvgPool\_BiasAdd\_Scaling.py | \- |
| 5\_ConvTranspose2d\_Subtract\_Tanh.py | 1.223 |
| 59\_Matmul\_Swish\_Scaling.py | \- |
| 67\_Conv2d\_GELU\_GlobalAvgPool.py | 0.714 |
| 70\_Gemm\_Sigmoid\_Scaling\_ResidualAdd.py | \- |
| 73\_Conv2d\_BatchNorm\_Scaling.py | 0.031 |
| 82\_Conv2d\_Tanh\_Scaling\_BiasAdd\_Max.py | 1.085 |
| 85\_Conv2d\_GroupNorm\_Scale\_MaxPool\_Clamp.py | \- |
| 97\_Matmul\_BatchNorm\_BiasAdd\_Divide\_Swish.py | 0.069 |
| 99\_Matmul\_GELU\_Softmax.py | \- |

表 12：GPT-OSS 的可重现性结果

## 附录 H 收敛曲线

图 5 显示了与图 3 中的热图对应的各试验的收敛情况，但报告的是每次迭代的最佳加速比，而不是累积最佳值。这表明某些迭代更具探索性，当系统搜索解空间的更广泛区域时会产生较低的加速比。图 6 展示了扩展到 100 次迭代时的两个收敛行为示例。即使在 80 次迭代之后，KernelFoundry 仍在继续发现性能更高的内核，特别是在使用元提示词时。

![Refer to caption](https://arxiv.org/html/2603.12440v2/Figures/speedup_40_per_iteration.png)

图 5：每次迭代的加速比

![Refer to caption](https://arxiv.org/html/2603.12440v2/Figures/prompt_evolution_100trials.png)

图 6：100 次迭代中累积加速比的收敛情况，展示了两个示例，分别激活和未激活提示词进化

## 附录 I 成本估算

我们使用与表 1 相同的实验配置（40 次迭代，4 个分支，o3-mini）测量了 5 个 KernelBench 难度 2 问题的 token 使用量。每个内核的平均 token 消耗为 11,102 个输入 token 和 5,377 个输出 token。使用 OpenAI 的定价模型（o3-mini：每 100 万输入 token $1.10，每 100 万输出 token $4.40），生成 160 个内核（40 次迭代 × 4 个分支）的成本约为每个内核 $5.74。使用更新的模型（gpt-5.4），成本增加到每个内核 $17.34。这些成本与相关工作相当：robust-kbench 报告每个内核的 API 成本为 $5，而 METR 展示了 o3-mini 收敛成本高达每个内核 $20。当工具能够大幅减少人工工程工作量时，较高的成本是合理的。
## 附录 J 提示词进化的定性分析

为了更好地理解提示词在训练过程中的进化方式，我们分析了不同训练迭代中生成的提示词的变化。图 7 可视化了随机选择问题的不同训练步骤生成的提示词之间的成对相似度，使用 difflib 的 SequenceMatcher 计算。

分析揭示了提示词进化的明显模式。虽然某些问题的提示词发生了实质性变化，但其他问题表现出聚类行为，即提示词在多次迭代中保持相似。值得注意的是，我们观察到重复出现的模式，训练早期生成的提示词与后期生成的提示词之间出现相似性，这表明提示词结构趋向于稳定。

人工检查表明，"优化策略"和"常见陷阱"部分经历了最频繁的修改，而"优化理念"和"分析指导"保持相对稳定（见第 3.5 节）。观察到的提示词添加包括特定的反模式及其修复方法，例如"在内核内部将宿主指针重新解释为向量类型是不安全的，除非该指针是设备 USM 且正确对齐。在生成的代码中看到的反模式是 reinterpret_cast<sycl::float4*>(conv_out_ptr)[i]。修复方法：…"。此外，添加内容还包括上下文感知的建议，例如"当卷积核大小较小（3×3、5×5）且分块内的内存重用率高时，使用带共享内存的直接卷积"。这些发现表明，训练过程有效地学习根据问题特征改进领域特定的指导。

![Refer to caption](https://arxiv.org/html/2603.12440v2/Figures/prompt_similarity.png)

图 7：迭代之间的提示词相似度（可进化提示词区域）。提示词会被修改，但模式会重复出现。

[^1]: L. A. Agrawal, S. Tan, D. Soylu, N. Ziems, R. Khare, K. Opsahl-Ong, A. Singhvi, H. Shandilya, M. J. Ryan, M. Jiang, C. Potts, K. Sen, A. G. Dimakis, I. Stoica, D. Klein, M. Zaharia, and O. Khattab GEPA: reflective prompt evolution can outperform reinforcement learning. External Links: 2507.19457 Cited by: §2, §3.5.

[^2]: H. Assumpção, D. Ferreira, L. Campos, and F. Murai CodeEvolve: an open source evolutionary coding agent for algorithm discovery and optimization. arXiv preprint arXiv:2510.14150. Cited by: §2, §3.5.

[^3]: C. Baronio, P. Marsella, B. Pan, S. Guo, and S. Alberti Kevin: multi-turn RL for generating CUDA kernels. The Exploration in AI Today Workshop at ICML. Cited by: Table 5, §1, §2.

[^4]: J. Chen, Q. Wu, B. Li, L. Ma, X. Si, Y. Hu, S. Yin, and J. Yang cuPilot: a strategy-coordinated multi-agent framework for CUDA kernel evolution. arXiv preprint arXiv:2512.16465. Cited by: Table 5.

[^5]: T. Chen, T. Moreau, Z. Jiang, L. Zheng, E. Yan, H. Shen, M. Cowan, L. Wang, Y. Hu, L. Ceze, et al. $\{$ tvm $\}$: An automated $\{$ end-to-end $\}$ optimizing compiler for deep learning. In 13th USENIX Symposium on Operating Systems Design and Implementation (OSDI 18), pp. 578–594. Cited by: §2.

[^6]: T. Chen, L. Zheng, E. Yan, Z. Jiang, T. Moreau, L. Ceze, C. Guestrin, and A. Krishnamurthy Learning to optimize tensor programs. Advances in Neural Information Processing Systems 31. Cited by: §2.

[^7]: W. Chen, J. Zhu, Q. Fan, Y. Ma, and A. Zou CUDA-LLM: LLMs can write efficient CUDA kernels. arXiv preprint arXiv:2506.09092. Cited by: §1, §2.

[^8]: S. Chetlur, C. Woolley, P. Vandermersch, J. Cohen, J. Tran, B. Catanzaro, and E. Shelhamer Cudnn: efficient primitives for deep learning. arXiv preprint arXiv:1410.0759. Cited by: §2.

[^9]: T. Dao, D. Fu, S. Ermon, A. Rudra, and C. Ré FlashAttention: fast and memory-efficient exact attention with IO-awareness. Advances in Neural Information Processing Systems 35, pp. 16344–16359. Cited by: §1.

[^10]: J. Dong, Y. Yang, T. Liu, Y. Wang, F. Qi, V. Tarokh, K. Rangadurai, and S. Yang STARK: strategic team of agents for refining kernels. arXiv preprint arXiv:2510.16996. Cited by: Table 5, §2.

[^11]: J. Du, Q. Yuan, Z. Zhang, Y. Yi, J. Hu, W. Chen, Y. Zhu, Q. Zheng, W. Zou, X. Chang, et al. AKG kernel agent: a multi-agent framework for cross-platform kernel synthesis. arXiv preprint arXiv:2512.23424. Cited by: Table 5.

[^12]: M. C. Fontaine and S. Nikolaidis Differentiable quality diversity. In Advances in Neural Information Processing Systems, Vol. 34. Cited by: §2, §3.3.

[^13]: M. C. Fontaine, J. Togelius, S. Nikolaidis, and A. K. Hoover Covariance matrix adaptation for the rapid illumination of behavior space. In Proceedings of the Genetic and Evolutionary Computation Conference, pp. 94–102. Cited by: §2, §3.3.

[^14]: M. Frigo and S. G. Johnson FFTW: an adaptive software architecture for the fft. In Proceedings of the 1998 IEEE International Conference on Acoustics, Speech and Signal Processing, ICASSP'98 (Cat. No. 98CH36181), Vol. 3, pp. 1381–1384. Cited by: §2.

[^15]: W. Godoy, P. Valero-Lara, K. Teranishi, P. Balaprakash, and J. Vetter Evaluation of OpenAI Codex for HPC parallel programming models kernel generation. In Proceedings of the 52nd International Conference on Parallel Processing Workshops, pp. 136–144. Cited by: §2.

[^16]: Intel Corporation oneAPI deep neural network library (oneDNN). Note: [https://github.com/oneapi-src/oneDNN](https://github.com/oneapi-src/oneDNN) Cited by: §2.

[^17]: S. Kalade and G. Schelle NPUEval: optimizing NPU kernels with LLMs and open source compilers. arXiv preprint arXiv:2507.14403. Cited by: Table 5, §2.

[^18]: R. Keryell, R. Reyes, and L. Howes Khronos sycl for opencl: a tutorial. In Proceedings of the 3rd International Workshop on OpenCL, pp. 1–1. Cited by: §2.

[^19]: J. R. Koza Genetic programming: on the programming of computers by means of natural selection. MIT Press. Cited by: §2.

[^20]: R. T. Lange, A. Prasad, Q. Sun, M. Faldor, Y. Tang, and D. Ha The ai cuda engineer: agentic cuda kernel discovery, optimization and composition. Technical report Technical report, Sakana AI, 02 2025. Cited by: §B.4, item 3, Table 8, §1, §4, §5.1.

[^21]: R. T. Lange, Q. Sun, A. Prasad, M. Faldor, Y. Tang, and D. Ha Towards robust agentic CUDA kernel benchmarking, verification, and optimization. arXiv preprint arXiv:2509.14279. Cited by: Table 5, §B.4, item 2, Appendix D, Appendix D, §1, §2, §4, §4, §5.1, §5.2.

[^22]: J. Lehman, J. Gordon, S. Jain, K. Ndousse, C. Yeh, and K. O. Stanley Evolution through large models. In Handbook of evolutionary machine learning, pp. 331–366. Cited by: §1.

[^23]: K. Lei, H. Yang, H. Zhang, X. You, K. Zhang, Z. Luan, Y. Liu, and D. Qian PRAGMA: a profiling-reasoned multi-agent framework for automatic kernel optimization. arXiv preprint arXiv:2511.06345. Cited by: Table 5, §1, §2.

[^24]: H. Li, K. Man, P. Kanuparthy, H. Chen, W. Sun, S. Tallam, C. Zhu, K. Zhu, and Z. Qian TritonForge: profiling-guided framework for automated triton kernel optimization. arXiv preprint arXiv:2512.09196. Cited by: Table 5, §1, §2.

[^25]: J. Li, S. Li, Z. Gao, Q. Shi, Y. Li, Z. Wang, J. Huang, H. Wang, J. Wang, X. Han, et al. TritonBench: benchmarking large language model capabilities for generating triton operators. In Findings of the Association for Computational Linguistics: ACL 2025, pp. 23053–23066. Cited by: Table 5.

[^26]: X. Li, X. Sun, A. Wang, J. Li, and C. Shum CUDA-L1: improving CUDA optimization via contrastive reinforcement learning. arXiv preprint arXiv:2507.14111. Cited by: Table 5, §1, §2.

[^27]: G. Liao, H. Qin, Y. Wang, A. Golden, M. Kuchnik, Y. Yetim, J. J. Ang, C. Fu, Y. He, S. Hsia, et al. KernelEvolve: scaling agentic kernel coding for heterogeneous AI accelerators at meta. arXiv preprint arXiv:2512.23236. Cited by: Table 5, §1, §2.

[^28]: C. Mendis, A. Renda, S. Amarasinghe, and M. Carbin Ithemal: accurate, portable and fast basic block throughput estimation using deep neural networks. In International Conference on machine learning, pp. 4505–4515. Cited by: §2.

[^29]: METR Measuring automated kernel engineering. External Links: [Link](https://metr.org/blog/2025-02-14-measuring-automated-kernel-engineering/) Cited by: Appendix D, §4.

[^30]: J. Mouret and J. Clune Illuminating search spaces by mapping elites. arXiv preprint arXiv:1504.04909. Cited by: §1, §2, §3.1, §3.2.

[^31]: A. Novikov, N. Vũ, M. Eisenberger, E. Dupont, P. Huang, A. Z. Wagner, S. Shirobokov, B. Kozlovskii, F. J. Ruiz, A. Mehrabian, et al. AlphaEvolve: a coding agent for scientific and algorithmic discovery. arXiv preprint arXiv:2506.13131. Cited by: §2, §5.2.

[^32]: NVIDIA Corporation CUTLASS: CUDA templates for linear algebra subroutines. Note: [https://github.com/NVIDIA/cutlass](https://github.com/NVIDIA/cutlass) Cited by: §2.

[^33]: A. Ouyang, S. Guo, S. Arora, A. L. Zhang, W. Hu, C. Re, and A. Mirhoseini KernelBench: can llms write efficient gpu kernels?. In International Conference on Machine Learning, pp. 47356–47415. Cited by: Table 5, §1, §2, §3.1, §4, §4.

[^34]: A. Ouyang, S. Guo, S. Arora, A. L. Zhang, W. Hu, C. Ré, and A. Mirhoseini Kernelsseum. External Links: [Link](https://scalingintelligence.stanford.edu/KernelBenchLeaderboard/) Cited by: §4.

[^35]: J. K. Pugh, L. B. Soros, and K. O. Stanley Quality diversity: a new frontier for evolutionary computation. Frontiers in Robotics and AI 3, pp. 40. Cited by: §2, §3.2.

[^36]: J. Ragan-Kelley, C. Barnes, A. Adams, S. Paris, F. Durand, and S. Amarasinghe Halide: a language and compiler for optimizing parallelism, locality, and recomputation in image processing pipelines. Acm Sigplan Notices 48 (6), pp. 519–530. Cited by: §2.

[^37]: B. Romera-Paredes, M. Barekatain, A. Novikov, M. Balog, M. P. Kumar, E. Dupont, F. J. Ruiz, J. S. Ellenberg, P. Wang, O. Fawzi, et al. Mathematical discoveries from program search with large language models. Nature 625 (7995), pp. 468–475. Cited by: §2.

[^38]: T. Sereda, N. Serrino, and Z. Asgar Speeding up PyTorch inference on Apple devices with AI-generated Metal kernels. External Links: [Link](https://gimletlabs.ai/blog/ai-generated-metal-kernels) Cited by: §1, §2.

[^39]: A. Sharma OpenEvolve: an open source implementation of Google DeepMind's AlphaEvolve. Note: [https://github.com/codelion/openevolve](https://github.com/codelion/openevolve) Cited by: Table 9.

[^40]: S. Su, X. Sun, X. Li, A. Wang, J. Li, and C. Shum CUDA-l2: surpassing cublas performance for matrix multiplication through reinforcement learning. arXiv preprint arXiv:2512.02551. Cited by: Table 5, §2.

[^41]: M. U. Tariq, A. Jangda, A. Moreira, M. Musuvathi, and T. Sorensen PEAK: a performance engineering ai-assistant for gpu kernels powered by natural language transformations. arXiv preprint arXiv:2512.19018. Cited by: Table 5, §2.

[^42]: A. TehraniJamsaz, A. Bhattacharjee, L. Chen, N. K. Ahmed, A. Yazdanbakhsh, and A. Jannesari CodeRosetta: pushing the boundaries of unsupervised code translation for parallel programming. Advances in Neural Information Processing Systems 37, pp. 100965–100999. Cited by: §2.

[^43]: P. Tillet, H. Kung, and D. Cox Triton: an intermediate language and compiler for tiled neural network computations. In Proceedings of the 3rd ACM SIGPLAN International Workshop on Machine Learning and Programming Languages, pp. 10–19. Cited by: §2.

[^44]: A. Tschand, M. Awad, R. Swann, K. Ramakrishnan, J. Ma, K. Lowery, G. Dasika, and V. J. Reddi SwizzlePerf: hardware-aware LLMs for GPU kernel performance optimization. arXiv preprint arXiv:2508.20258. Cited by: Table 5, §2.

[^45]: P. Valero-Lara, A. Huante, M. Al Lail, W. F. Godoy, K. Teranishi, P. Balaprakash, and J. S. Vetter Comparing Llama-2 and GPT-3 LLMs for HPC kernels generation. In International Workshop on Languages and Compilers for Parallel Computing, pp. 20–32. Cited by: §2.

[^46]: J. Wang, V. Joshi, S. Majumder, X. Chao, B. Ding, Z. Liu, P. P. Brahma, D. Li, Z. Liu, and E. Barsoum GEAK: introducing triton kernel AI agent & evaluation benchmarks. arXiv preprint arXiv:2507.23194. Cited by: Table 5, §1.

[^47]: L. Wang KernelFalcon: autonomous GPU kernel generation via deep agents. External Links: [Link](https://pytorch.org/blog/kernelfalcon-autonomous-gpu-kernel-%20generation-via-deep-agents/) Cited by: Table 5.

[^48]: A. Wei, T. Sun, Y. Seenichamy, H. Song, A. Ouyang, A. Mirhoseini, K. Wang, and A. Aiken Astra: a multi-agent system for GPU kernel performance optimization. In NeurIPS 2025 Fourth Workshop on Deep Learning for Code, Cited by: Table 5, §1, §2.

[^49]: Y. Wen, Q. Guo, Q. Fu, X. Li, J. Xu, Y. Tang, Y. Zhao, X. Hu, Z. Du, L. Li, et al. BabelTower: learning to auto-parallelized program translation. In International Conference on Machine Learning, pp. 23685–23700. Cited by: §2.

[^50]: Z. Wen, Y. Zhang, Z. Li, Z. Liu, L. Xie, and T. Zhang MultiKernelBench: a multi-platform benchmark for kernel generation. arXiv preprint arXiv:2507.17773. Cited by: Table 5, §2.

[^51]: R. C. Whaley, A. Petitet, and J. J. Dongarra Automated empirical optimizations of software and the atlas project. Parallel computing 27 (1-2), pp. 3–35. Cited by: §2.

[^52]: J. Woo, S. Zhu, A. Nie, Z. Jia, Y. Wang, and Y. Park TritonRL: training LLMs to think and code triton without cheating. arXiv preprint arXiv:2510.17891. Cited by: Table 5, §2.

[^53]: M. Yan, B. Peng, B. Coleman, Z. Chen, Z. Xie, Z. He, N. Sachdeva, I. Ye, W. Wang, C. Wang, et al. PACEvolve: enabling long-horizon progress-aware consistent evolution. arXiv preprint arXiv:2601.10657. Cited by: §1, §2, §3.5.

[^54]: M. Zaeed, T. Z. Islam, and V. Indić Opal: a modular framework for optimizing performance using analytics and LLMs. arXiv preprint arXiv:2510.00932. Cited by: Table 5.

[^55]: Z. Zhang, R. Wang, S. Li, Y. Luo, M. Hong, and C. Ding CudaForge: an agent framework with hardware feedback for CUDA kernel optimization. arXiv preprint arXiv:2511.01884. Cited by: Table 5, §1, §2.

[^56]: L. Zheng, C. Jia, M. Sun, Z. Wu, C. H. Yu, A. Haj-Ali, Y. Wang, J. Yang, D. Zhuo, K. Sen, et al. Ansor: generating $\{$ high-performance $\}$ tensor programs for deep learning. In 14th USENIX symposium on operating systems design and implementation (OSDI 20), pp. 863–879. Cited by: §2.

[^57]: X. Zhu, S. Peng, J. Guo, Y. Chen, Q. Guo, Y. Wen, H. Qin, R. Chen, Q. Zhou, K. Gao, et al. Qimeng-kernel: macro-thinking micro-coding paradigm for llm-based high-performance gpu kernel generation. In Proceedings of the AAAI Conference on Artificial Intelligence, Vol. 40, pp. 29168–29176. Cited by: Table 5, §2.

[^58]: Y. Zhu, T. Jin, Y. Pruksachatkun, A. Zhang, S. Liu, S. Cui, S. Kapoor, S. Longpre, K. Meng, R. Weiss, et al. Establishing best practices for building rigorous agentic benchmarks. arXiv preprint arXiv:2507.02825. Cited by: §2.
