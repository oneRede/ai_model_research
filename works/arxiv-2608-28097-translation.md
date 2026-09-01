---
sourceTitle: "Great Expectations: Benchmarking the Real-World Performance of RVV 1.0 in HPC"
sourceUrl: "https://arxiv.org/html/2608.28097v1"
arxivId: "2608.28097"
sourceLanguage: "en"
title: "超越期待：RVV 1.0 在高性能计算中的真实性能基准测试"
language: "zh-CN"
translator: "Claude"
translationDate: "2026-09-01"
pipelineRunId: "20260901-111212"
pipelineSource: "translate/20260901-111212/works-ready/arxiv-2608-28097-translation.md"
sourceFigureCount: 2
---

# 超越期待：RVV 1.0 在 HPC 中的真实性能基准测试

Stepan Nassyr 单位：于利希超级计算中心 - 于利希研究中心有限公司，于利希，德国    Prateek Chawla 单位：于利希超级计算中心 - 于利希研究中心有限公司，于利希，德国    Daniel Seibel 单位：于利希超级计算中心 - 于利希研究中心有限公司，于利希，德国    Jayesh Badwaik 单位：于利希超级计算中心 - 于利希研究中心有限公司，于利希，德国    Kaveh Haghighi Mood 单位：于利希超级计算中心 - 于利希研究中心有限公司，于利希，德国    Andreas Herten 单位：于利希超级计算中心 - 于利希研究中心有限公司，于利希，德国

###### 摘要

随着 RISC-V 向量扩展（RVV，RISC-V Vector Extension）1.0 的正式批准，新的商用芯片开始采用该扩展。本文通过对最新的 RVV 1.0 兼容硬件（SiFive X280（Tenstorrent Blackhole）、SpacemiT X60（K1）和 X100/A100（K3）以及 T-Head C920v2（Sophon SG2044））进行基准测试，重新审视 RISC-V 在高性能计算（HPC，High-Performance Computing）中的可行性。我们使用标准 HPC 基准测试（BLAS、FFTW、HPL、HPCG）和合成测试负载（STREAM、FMA 吞吐量）对这些平台进行评估，并将它们与最先进的 HPC ARM64 芯片（NVIDIA Grace）进行对比。研究结果表明，虽然 RVV 1.0 相比标量执行带来了显著的性能提升，但硬件特定的实现挑战依然存在。我们详细分析了这些性能特征，并讨论了 RISC-V 及 RVV 成为 HPC 主流架构所面临的挑战。

###### 关键词：

RISC-V RISC-V RVV HPC SIMD/向量指令 BLAS FFT HPL HPCG 基准测试 性能

## 1 引言

RISC-V 是一个相对较新的指令集架构（ISA，Instruction Set Architecture），采用宽松的开源许可证，支持免版税的硬件开发。虽然传统上 RISC-V 与低功耗和嵌入式系统相关，但在过去十年中它已经显著成熟，越来越多的努力开始针对高性能计算系统。

作为这一演进的一部分，RVV 于 2021 年获得批准并纳入 RVA23 配置文件，为未来 RISC-V 系统的向量化提供了标准化基础。RVV 的一个核心设计特性是其向量长度无关（VLA，Vector-Length-Agnostic）编程模型，该模型允许应用程序的表达独立于底层硬件的向量长度。这避免了固定宽度单指令多数据（SIMD，Single Instruction Multiple Data）扩展（如 AVX 和 AVX-512）的可移植性限制，在这些扩展中，软件必须显式地针对特定的向量宽度。通过将软件与硬件向量长度解耦，RVV 在具有不同微架构特征的实现之间实现了可移植性和可扩展性。

RVV 还引入了与 HPC 工作负载直接相关的架构特性。这些特性包括灵活的向量寄存器配置、高效的内存访问机制，以及通过置换和聚集/分散操作支持复杂数据移动模式的能力。这些特性对于以密集线性代数、模板计算和内存受限工作负载为主的计算内核尤为重要。

近年来，首批针对 HPC 工作负载并支持已批准的 RVV 1.0 规范的 RISC-V 处理器开始出现。在批准之前，研究人员已对提议的 RVV 0.7 上的一系列计算工作负载进行了评估。例如，Vizcaíno 等人分析了 RVV 长向量原型实现上多个应用程序的性能。在最近的一项研究中，Banchelli 等人评估了 RISC-V 长向量能力在地球科学应用中的表现。另一项研究使用 NAS 并行基准测试套件评估了 Sophon SG2044，提出了 RISC-V 是否已为 HPC 做好准备的问题。在本工作中，我们考虑了来自不同供应商的四个此类平台。Tenstorrent Blackhole 设备配备了多个 SiFive X280 核心，用于为 Tensix 核心阵列提供辅助任务支持。SpacemiT K1 及其 X60 核心是首批支持 RVV 的 RISC-V CPU 之一。其后继产品 SpacemiT K3 配备 X100 和 A100 核心，尚未商业化，我们通过基于云的测试环境访问。基于玄铁 C920v2 核心的 Sophon SG2044 是截至本文撰写时唯一一款专用的、商业可用的、完全支持 RVV 1.0 的服务器级 RISC-V 处理器，此前的性能研究中也使用过该处理器。

在本工作中，我们重新审视 RISC-V 在 HPC 中的可行性问题，重点关注支持 RVV 的数值库以及更广泛的 RVV 1.0 兼容硬件平台。我们使用标准 HPC 基准测试（BLAS、FFTW、HPL、HPCG）和合成工作负载（STREAM 和浮点吞吐量测试）的组合对所考虑的平台进行基准测试，从而能够表征计算能力和内存子系统行为。此外，我们将这些发现与基于 ARM 的 NVIDIA Grace CPU 进行比较，以建立与知名 CPU 的性能基线，并将新兴 RISC-V 平台的效率置于更广泛的 HPC 格局中。研究结果深入揭示了 RVV 1.0 支持如何在不同实现中转化为性能，并突出了架构设计选择对观察到的性能特征的影响。

本文的其余部分结构如下。第 2 节概述了评估的硬件平台和基准测试方法。第 3 节展示了合成和标准 HPC 基准测试的结果。最后，第 4 节总结了关键发现并概述了未来工作的方向。

## 2 背景

在本节中，我们介绍待测设备和用于评估的基准测试。

### 2.1 硬件

表 1：处理器架构与性能比较。由于某些处理器设计的 L2 缓存是共享的，因此以 "/Nc" 形式标注共享核心数 N。

<table><tbody><tr><td></td><td></td><td colspan="3">SpacemiT</td><td>Sophon</td><td>TT</td><td>NVIDIA</td></tr><tr><td>指标</td><td>单位     </td><td>K1</td><td>K3</td><td>K3</td><td>SG2044</td><td>Blackhole</td><td>Grace</td></tr><tr><td>架构</td><td></td><td>X60</td><td>X100</td><td>A100</td><td>C920v2</td><td>X280</td><td>Neoverse V2</td></tr><tr><td>发布日期</td><td></td><td>04/2024</td><td>04/2026</td><td>04/2026</td><td>02/2025</td><td>04/2025</td><td>05/2023</td></tr><tr><td>核心数</td><td></td><td>8</td><td>8</td><td>8</td><td>64</td><td>4x4</td><td>72</td></tr><tr><td>VLEN</td><td><math><semantics><mi>bit</mi> <annotation>\mathrm{bit}</annotation></semantics></math>      </td><td>256</td><td>256</td><td>1024</td><td>128</td><td>512</td><td>128</td></tr><tr><td>DLEN</td><td><math><semantics><mi>bit</mi> <annotation>\mathrm{bit}</annotation></semantics></math>      </td><td>256</td><td>256</td><td>256 (FP64) 512 (FP32)</td><td>256</td><td>256</td><td>512</td></tr><tr><td>峰值性能 (FP64)</td><td><math><semantics><mi>G</mi> <annotation>\mathrm{G}</annotation></semantics></math>      </td><td><math><semantics><mn>102.4</mn> <annotation>102.4</annotation></semantics></math></td><td><math><semantics><mn>140.8</mn> <annotation>140.8</annotation></semantics></math></td><td><math><semantics><mn>155.2</mn> <annotation>155.2</annotation></semantics></math></td><td><math><semantics><mn>1331.2</mn> <annotation>1331.2</annotation></semantics></math></td><td><math><semantics><mn>224</mn> <annotation>224</annotation></semantics></math></td><td><math><semantics><mn>3550</mn> <annotation>3550</annotation></semantics></math></td></tr><tr><td>单核峰值性能 (FP64)</td><td><math><semantics><mi>G</mi> <annotation>\mathrm{G}</annotation></semantics></math>      </td><td><math><semantics><mn>12.8</mn> <annotation>12.8</annotation></semantics></math></td><td><math><semantics><mn>17.6</mn> <annotation>17.6</annotation></semantics></math></td><td><math><semantics><mn>14.4</mn> <annotation>14.4</annotation></semantics></math></td><td><math><semantics><mn>20.8</mn> <annotation>20.8</annotation></semantics></math></td><td><math><semantics><mn>14</mn> <annotation>14</annotation></semantics></math></td><td><math><semantics><mn>55.3</mn> <annotation>55.3</annotation></semantics></math></td></tr><tr><td>单核峰值性能 (FP32)</td><td><math><semantics><mi>G</mi> <annotation>\mathrm{G}</annotation></semantics></math>      </td><td><math><semantics><mn>25.6</mn> <annotation>25.6</annotation></semantics></math></td><td><math><semantics><mn>35.2</mn> <annotation>35.2</annotation></semantics></math></td><td><math><semantics><mn>57.6</mn> <annotation>57.6</annotation></semantics></math></td><td><math><semantics><mn>41.6</mn> <annotation>41.6</annotation></semantics></math></td><td><math><semantics><mn>28</mn> <annotation>28</annotation></semantics></math></td><td><math><semantics><mn>110.6</mn> <annotation>110.6</annotation></semantics></math></td></tr><tr><td>L1d 缓存</td><td><math><semantics><mi>KiB</mi> <annotation>\mathrm{KiB}</annotation></semantics></math>      </td><td><math><semantics><mn>32</mn> <annotation>32</annotation></semantics></math></td><td><math><semantics><mn>64</mn> <annotation>64</annotation></semantics></math></td><td><math><semantics><mn>64</mn> <annotation>64</annotation></semantics></math></td><td><math><semantics><mn>64</mn> <annotation>64</annotation></semantics></math></td><td><math><semantics><mn>32</mn> <annotation>32</annotation></semantics></math></td><td><math><semantics><mn>64</mn> <annotation>64</annotation></semantics></math></td></tr><tr><td>L2 缓存</td><td><math><semantics><mi>KiB</mi> <annotation>\mathrm{KiB}</annotation></semantics></math>      </td><td><math><semantics><mn>512</mn> <annotation>512</annotation></semantics></math> /4c</td><td><math><semantics><mn>8192</mn> <annotation>8192</annotation></semantics></math> /8c</td><td><math><semantics><mn>8192</mn> <annotation>8192</annotation></semantics></math> /8c</td><td><math><semantics><mn>2048</mn> <annotation>2048</annotation></semantics></math> /4c</td><td><math><semantics><mn>128</mn> <annotation>128</annotation></semantics></math> /1c</td><td><math><semantics><mn>1024</mn> <annotation>1024</annotation></semantics></math> /1c</td></tr><tr><td>L3 缓存</td><td><math><semantics><mi>MiB</mi> <annotation>\mathrm{MiB}</annotation></semantics></math>      </td><td>-</td><td>-</td><td>-</td><td><math><semantics><mn>64</mn> <annotation>64</annotation></semantics></math> /64c</td><td><math><semantics><mn>2</mn> <annotation>2</annotation></semantics></math> /4c</td><td><math><semantics><mn>114</mn> <annotation>114</annotation></semantics></math> /72c</td></tr><tr><td>时钟频率</td><td><math><semantics><mi>GHz</mi> <annotation>\mathrm{GHz}</annotation></semantics></math>      </td><td><math><semantics><mn>1.6</mn> <annotation>1.6</annotation></semantics></math></td><td><math><semantics><mn>2.2</mn> <annotation>2.2</annotation></semantics></math></td><td><math><semantics><mn>1.8</mn> <annotation>1.8</annotation></semantics></math></td><td><math><semantics><mn>2.6</mn> <annotation>2.6</annotation></semantics></math></td><td><math><semantics><mn>1.75</mn> <annotation>1.75</annotation></semantics></math></td><td><math><semantics><mn>3.1</mn> <annotation>3.1</annotation></semantics></math> (最大 <math><semantics><mn>3.456</mn> <annotation>3.456</annotation></semantics></math>)</td></tr><tr><td>前端</td><td></td><td>2 路顺序执行</td><td>4 路乱序执行</td><td>2 路顺序执行</td><td>3-分发/ 4-提交/ 8-发射 乱序执行</td><td>2 路顺序执行</td><td>6 宽乱序执行</td></tr></tbody></table>

表 1 显示了我们在本工作中评估的处理器的相关架构细节。所有处理器都支持 RVV 1.0，但它们在底层 SIMD/向量配置上有所不同。X60、X100 和 C920v2 核心具有类 SIMD 的设置，理论吞吐量为每周期一条完整向量长度（VLEN）的 RVV 融合乘加（FMA，Fused Multiply-Add）指令，而 X280 和 A100 核心具有不同的 VLEN 和数据路径长度（DLEN，Data Path Length），导致一条完整 VLEN 指令分别需要 2 个和 4 个周期。这使得它们的设计更接近向量单元而非 SIMD。HPC 参考系统是 NVIDIA 的 Grace CPU，基于 ARM Neoverse V2 架构，支持 ARM 最新的 SIMD 扩展可伸缩向量扩展（SVE2，Scalable Vector Extension 2）。选择 Grace 是因为其 SIMD 扩展 SVE 与 RVV 类似，都是向量长度无关的，而 NVIDIA 的 Grace 是目前市场上性能最好的 SVE 实现。

### 2.2 基准测试

为了评估处理器，我们使用了一小组合成和应用基准测试。选择这些测试是为了覆盖峰值计算行为和更真实的 HPC 工作负载，以及暴露执行和内存子系统中的潜在瓶颈。

#### FMA 吞吐量

我们设计了一个合成基准测试，生成包含一系列独立 RVV `vfmacc` 指令的汇编循环。这使我们能够测量每个芯片针对不同数据类型的峰值计算吞吐量。虽然我们测试的应用基准测试主要使用 FP64（双精度浮点）和 FP32（单精度浮点）精度，但我们研究了 FP16（半精度浮点）吞吐量，因为所有处理器都宣传 AI 重点，确定低精度和高精度计算之间的性能行为是否存在差异非常重要。

我们添加了一个选项，以给定比例将 `vle` 指令插入 FMA 链中。插入的加载指令使用不在 `vfmacc` 链中使用的向量寄存器，并始终从同一地址加载。这使我们能够专门研究前端是否存在瓶颈、L1 端口宽度是否不足或向量浮点单元（VFPU，Vector Floating-Point Unit）和向量加载/存储单元（VLSU，Vector Load/Store Unit）之间是否存在某种端口竞争。

#### STREAM

STREAM 基准测试是一个合成基准测试，用于测量计算节点的可持续内存带宽。它仅使用极少或没有计算量，针对每字节与内存之间的传输。

#### BLAS

基础线性代数子程序（BLAS，Basic Linear Algebra Subroutines）是 HPC 应用程序中重要的密集线性代数例程集合。存在不同的 BLAS 实现，我们主要关注 BLIS 和 OpenBLAS 库。对于 BLIS，我们还创建了一种机制，允许在不重新编译的情况下覆盖块大小 $K_{C}$、$M_{C}$ 和 $N_{C}$，并编写了一个自动块大小优化工具，用它为每个核心确定了高性能的块大小配置。

#### FFTW

FFTW 是最广泛使用的离散傅里叶变换库。与 3 级 BLAS 和 HPL 工作负载相比，快速傅里叶变换（FFT，Fast Fourier Transform）本质上是内存受限的操作，因为算术密集度要低得多。对于我们的基准测试，使用了 R. Dolbeau 开发的 RVV 1.0 就绪版本的 FFTW。

#### HPL

高性能 Linpack（HPL，High Performance Linpack）基准测试是一个广泛使用的密集线性代数基准测试，用于评估 HPC 系统的浮点性能。它使用带部分主元选取的 LU 分解求解稠密线性方程组，是 TOP500 排名的基础。

#### HPCG

高性能共轭梯度（HPCG，High Performance Conjugate Gradient）基准测试通过评估代表稀疏迭代求解器的工作负载来补充 HPL。它使用带域分解和几何多重网格预处理的预处理共轭梯度方法求解三维离散化产生的稀疏线性系统。与计算受限的密集线性代数相反，HPCG 强调内存访问模式、通信和不规则计算，从而对关键系统特征（如内存带宽和网络延迟）造成压力。

## 3 评测

在本节中，我们使用合成和应用级基准测试的组合来评估所考虑的 RISC-V 处理器的性能特征。目标是系统地分析架构的理论能力和实际限制，特别关注向量执行、存储层次结构行为及其相互作用。

### 3.1 合成基准测试

#### FMA 吞吐量

表 2 显示了我们对 FMA 吞吐量基准测试的结果。我们选择了 5 种不同的 FMA/加载比例：仅 FMA 基线、1、4、14 和 26。比例 1 代表典型的编译器自动向量化场景。比例 4 代表计算密集型场景的中等程度手动向量化。我们为 SpacemiT X60 调优的最佳性能 GEMM 内核的比例为 14。比例 26 是我们工具中可配置的最大值。

表 2：FMA 链吞吐量（FLOP/周期，测量值）

<table><tbody><tr><td></td><td></td><td colspan="3">SpacemiT</td><td>Sophon     </td><td>TT     </td><td>NVIDIA</td></tr><tr><td>vfmacc/</td><td>数据     </td><td>K1</td><td>K3</td><td>K3     </td><td>SG2044     </td><td>Blackhole     </td><td>Grace</td></tr><tr><td>vle</td><td>类型     </td><td>X60</td><td>X100</td><td>A100     </td><td>C920v2     </td><td>x280     </td><td>Neoverse V2</td></tr><tr><td>基线</td><td>FP64     </td><td><math><semantics><mn>7.999</mn> <annotation>7.999</annotation></semantics></math></td><td><math><semantics><mn>7.999</mn> <annotation>7.999</annotation></semantics></math></td><td><math><semantics><mn>7.999</mn> <annotation>7.999</annotation></semantics></math>      </td><td><math><semantics><mn>7.9965</mn> <annotation>7.9965</annotation></semantics></math>      </td><td><math><semantics><mn>7.9871</mn> <annotation>7.9871</annotation></semantics></math>      </td><td><math><semantics><mn>15.9999</mn> <annotation>15.9999</annotation></semantics></math></td></tr><tr><td>1</td><td>FP64     </td><td><math><semantics><mn>2.6624</mn> <annotation>2.6624</annotation></semantics></math></td><td><math><semantics><mn>4.517</mn> <annotation>4.517</annotation></semantics></math></td><td><math><semantics><mn>0.5593</mn> <annotation>0.5593</annotation></semantics></math>      </td><td><math><semantics><mn>1.9989</mn> <annotation>1.9989</annotation></semantics></math>      </td><td><math><semantics><mn>3.2171</mn> <annotation>3.2171</annotation></semantics></math>      </td><td><math><semantics><mn>9.9426</mn> <annotation>9.9426</annotation></semantics></math></td></tr><tr><td>4</td><td>FP64     </td><td><math><semantics><mn>5.8561</mn> <annotation>5.8561</annotation></semantics></math></td><td><math><semantics><mn>8.0</mn> <annotation>8.0</annotation></semantics></math></td><td><math><semantics><mn>2.6987</mn> <annotation>2.6987</annotation></semantics></math>      </td><td><math><semantics><mn>6.6409</mn> <annotation>6.6409</annotation></semantics></math>      </td><td><math><semantics><mn>7.9873</mn> <annotation>7.9873</annotation></semantics></math>      </td><td><math><semantics><mn>15.9999</mn> <annotation>15.9999</annotation></semantics></math></td></tr><tr><td>14</td><td>FP64     </td><td><math><semantics><mn>7.4184</mn> <annotation>7.4184</annotation></semantics></math></td><td><math><semantics><mn>8.0</mn> <annotation>8.0</annotation></semantics></math></td><td><math><semantics><mn>7.9238</mn> <annotation>7.9238</annotation></semantics></math>      </td><td><math><semantics><mn>7.9968</mn> <annotation>7.9968</annotation></semantics></math>      </td><td><math><semantics><mn>7.9875</mn> <annotation>7.9875</annotation></semantics></math>      </td><td><math><semantics><mn>15.9999</mn> <annotation>15.9999</annotation></semantics></math></td></tr><tr><td>26</td><td>FP64     </td><td><math><semantics><mn>7.4176</mn> <annotation>7.4176</annotation></semantics></math></td><td><math><semantics><mn>8.0</mn> <annotation>8.0</annotation></semantics></math></td><td><math><semantics><mn>7.9238</mn> <annotation>7.9238</annotation></semantics></math>      </td><td><math><semantics><mn>7.9973</mn> <annotation>7.9973</annotation></semantics></math>      </td><td><math><semantics><mn>7.9873</mn> <annotation>7.9873</annotation></semantics></math>      </td><td><math><semantics><mn>15.9999</mn> <annotation>15.9999</annotation></semantics></math></td></tr><tr><td>基线</td><td>FP32     </td><td><math><semantics><mn>15.997</mn> <annotation>15.997</annotation></semantics></math></td><td><math><semantics><mn>15.999</mn> <annotation>15.999</annotation></semantics></math></td><td><math><semantics><mn>32.985</mn> <annotation>32.985</annotation></semantics></math>      </td><td><math><semantics><mn>15.9926</mn> <annotation>15.9926</annotation></semantics></math>      </td><td><math><semantics><mn>15.9742</mn> <annotation>15.9742</annotation></semantics></math>      </td><td><math><semantics><mn>31.9998</mn> <annotation>31.9998</annotation></semantics></math></td></tr><tr><td>1</td><td>FP32     </td><td><math><semantics><mn>5.3256</mn> <annotation>5.3256</annotation></semantics></math></td><td><math><semantics><mn>9.143</mn> <annotation>9.143</annotation></semantics></math></td><td><math><semantics><mn>1.1441</mn> <annotation>1.1441</annotation></semantics></math>      </td><td><math><semantics><mn>3.9979</mn> <annotation>3.9979</annotation></semantics></math>      </td><td><math><semantics><mn>6.3894</mn> <annotation>6.3894</annotation></semantics></math>      </td><td><math><semantics><mn>19.8889</mn> <annotation>19.8889</annotation></semantics></math></td></tr><tr><td>4</td><td>FP32     </td><td><math><semantics><mn>10.8080</mn> <annotation>10.8080</annotation></semantics></math></td><td><math><semantics><mn>15.999</mn> <annotation>15.999</annotation></semantics></math></td><td><math><semantics><mn>5.482</mn> <annotation>5.482</annotation></semantics></math>      </td><td><math><semantics><mn>13.4759</mn> <annotation>13.4759</annotation></semantics></math>      </td><td><math><semantics><mn>15.9746</mn> <annotation>15.9746</annotation></semantics></math>      </td><td><math><semantics><mn>31.9998</mn> <annotation>31.9998</annotation></semantics></math></td></tr><tr><td>14</td><td>FP32     </td><td><math><semantics><mn>12.3996</mn> <annotation>12.3996</annotation></semantics></math></td><td><math><semantics><mn>15.999</mn> <annotation>15.999</annotation></semantics></math></td><td><math><semantics><mn>30.7966</mn> <annotation>30.7966</annotation></semantics></math>      </td><td><math><semantics><mn>15.9918</mn> <annotation>15.9918</annotation></semantics></math>      </td><td><math><semantics><mn>15.9743</mn> <annotation>15.9743</annotation></semantics></math>      </td><td><math><semantics><mn>31.9998</mn> <annotation>31.9998</annotation></semantics></math></td></tr><tr><td>26</td><td>FP32     </td><td><math><semantics><mn>12.3986</mn> <annotation>12.3986</annotation></semantics></math></td><td><math><semantics><mn>15.999</mn> <annotation>15.999</annotation></semantics></math></td><td><math><semantics><mn>27.938</mn> <annotation>27.938</annotation></semantics></math>      </td><td><math><semantics><mn>15.9924</mn> <annotation>15.9924</annotation></semantics></math>      </td><td><math><semantics><mn>15.9742</mn> <annotation>15.9742</annotation></semantics></math>      </td><td><math><semantics><mn>31.9998</mn> <annotation>31.9998</annotation></semantics></math></td></tr><tr><td>基线</td><td>FP16     </td><td><math><semantics><mn>31.9491</mn> <annotation>31.9491</annotation></semantics></math></td><td><math><semantics><mn>31.998</mn> <annotation>31.998</annotation></semantics></math></td><td><math><semantics><mn>63.9966</mn> <annotation>63.9966</annotation></semantics></math>      </td><td><math><semantics><mn>31.9778</mn> <annotation>31.9778</annotation></semantics></math>      </td><td><math><semantics><mn>31.9493</mn> <annotation>31.9493</annotation></semantics></math>      </td><td><math><semantics><mn>63.9997</mn> <annotation>63.9997</annotation></semantics></math></td></tr><tr><td>1</td><td>FP16     </td><td><math><semantics><mn>10.6514</mn> <annotation>10.6514</annotation></semantics></math></td><td><math><semantics><mn>18.286</mn> <annotation>18.286</annotation></semantics></math></td><td><math><semantics><mn>1.4329</mn> <annotation>1.4329</annotation></semantics></math>      </td><td><math><semantics><mn>7.9962</mn> <annotation>7.9962</annotation></semantics></math>      </td><td><math><semantics><mn>12.779</mn> <annotation>12.779</annotation></semantics></math>      </td><td><math><semantics><mn>23.9999</mn> <annotation>23.9999</annotation></semantics></math></td></tr><tr><td>4</td><td>FP16     </td><td><math><semantics><mn>21.6148</mn> <annotation>21.6148</annotation></semantics></math></td><td><math><semantics><mn>31.998</mn> <annotation>31.998</annotation></semantics></math></td><td><math><semantics><mn>7.9228</mn> <annotation>7.9228</annotation></semantics></math>      </td><td><math><semantics><mn>27.1128</mn> <annotation>27.1128</annotation></semantics></math>      </td><td><math><semantics><mn>31.9479</mn> <annotation>31.9479</annotation></semantics></math>      </td><td><math><semantics><mn>63.9997</mn> <annotation>63.9997</annotation></semantics></math></td></tr><tr><td>14</td><td>FP16     </td><td><math><semantics><mn>24.7973</mn> <annotation>24.7973</annotation></semantics></math></td><td><math><semantics><mn>31.998</mn> <annotation>31.998</annotation></semantics></math></td><td><math><semantics><mn>49.4824</mn> <annotation>49.4824</annotation></semantics></math>      </td><td><math><semantics><mn>31.9859</mn> <annotation>31.9859</annotation></semantics></math>      </td><td><math><semantics><mn>31.9482</mn> <annotation>31.9482</annotation></semantics></math>      </td><td><math><semantics><mn>63.9997</mn> <annotation>63.9997</annotation></semantics></math></td></tr><tr><td>26</td><td>FP16     </td><td><math><semantics><mn>24.7967</mn> <annotation>24.7967</annotation></semantics></math></td><td><math><semantics><mn>31.998</mn> <annotation>31.998</annotation></semantics></math></td><td><math><semantics><mn>59.4777</mn> <annotation>59.4777</annotation></semantics></math>      </td><td><math><semantics><mn>31.9882</mn> <annotation>31.9882</annotation></semantics></math>      </td><td><math><semantics><mn>31.948</mn> <annotation>31.948</annotation></semantics></math>      </td><td><math><semantics><mn>63.9997</mn> <annotation>63.9997</annotation></semantics></math></td></tr></tbody></table>

所有处理器在执行纯 FMA 链时都能够达到其宣传的每种数据类型的峰值性能。在 FMA 与加载指令 1:1 比例时，所有处理器的性能都显著下降，SpacemiT A100 受影响最严重，表明在加载和算术指令之间频繁切换会受到严重性能惩罚。我们观察到 SpacemiT X100 和 SiFive X280 核心能够在每 4 个 FMA 配 1 个向量加载的比例下达到接近峰值的性能。T-Head C920v2 在比例 4 时仍表现出性能下降，但在比例 14 时显示出接近峰值的性能。SpacemiT X60 和 A100 核心在所有比例下都显示出性能下降，证实了 VFPU 和 VLSU 在这些相关核心上存在端口竞争的理论。在这两者中，A100 在比例 1 和 4 时困难得多，但在高比例和高精度下看起来更强，在比例 14 和 26 时 FP64 达到高达 99%。这个数字虽然极高，但仍明显落后于 X100、C920v2 和 X280 核心，表明仍存在一些资源竞争。NVIDIA Grace 展示了 Neoverse V2 ARM64 核心的成熟度，每周期性能更高，并在比例 4 时达到峰值。
#### STREAM

通过对 FP64 数据执行 memcpy 和 axpy 操作来测量每个芯片的有效内存带宽。由于传统的 STREAM 内核无法被现代编译器有效地向量化为 RVV，因此使用带有显式 RVV 1.0 指令和足够高展开因子的汇编内核，以确保在不同平台上获得一致的结果。对于 memcpy，除了使用单位步长向量加载（vle64）和存储（vse64）的常规实现外，还考虑了使用段向量加载（vlseg64）和存储（vsseg64）的实现。这是因为段加载和存储在 FFT 等涉及复数浮点数据的应用中特别重要，其中可以在不需要额外置换指令的情况下提取实部和虚部。axpy 内核分为三个部分实现。首先是使用单位步长向量加载（vle64）x 和 y 数据的读取块，然后是使用融合乘加（FMA，vfmacc.vf）的计算块，最后是使用单位步长向量存储（vse64）将结果写入 y 的存储部分。对于 Grace 上的 SVE，使用类似的内存指令集（单位步长使用 ldp/stp，段操作使用 ld2/st2）和算术指令（fmla）。

在图 1 中，以 GB/s 为单位报告了每个平台上单核的带宽（读取 + 写入）。注意 $x$ 轴采用对数刻度，而 $y$ 轴采用线性刻度。通过常规 memcpy 在 L1 中可达到的峰值带宽在 SpacemiT X60 的 22 GB/s 到 SpacemiT A100 的 80 GB/s 之间，除了 SiFive X280 外，都低于理论峰值带宽。虽然 SiFive X280 和 SpacemiT X100 在可持续带宽方面相对稳定，但 SpacemiT X60 和 A100 以及 Sophon SG2044 在 L1 和 L2 带宽上出现了较大波动，具体取决于特定的消息大小。特别是对于 Sophon SG2044，在某些情况下带宽可下降 75%。Grace 达到了更高的带宽，在 L1 和 L2 中持续超过 150 GB/s，接近理论最大值。考虑到一些 RISC-V 核心（如 SpacemiT A100）具有更高的理论每周期带宽（512 bit vs. Grace 的 378 bit），Grace 的优越带宽并不能完全归因于其更高的频率。

(a) SpacemiT X60

(b) SiFive X280

(c) SpacemiT X100

(d) SpacemiT A100

(e) Sophon SG2044

(f) Grace

图 1: STREAM 内存带宽基准测试。

除了 SiFive X280 外，段加载和存储无法达到与单位步长内存指令相同的带宽。对于 SpacemiT X60 和 X100，可以达到约 50% 的带宽，而 Sophon SG2044 保持约 70% 的带宽。SpacemiT A100 在段指令上经历了显著的减速，只能达到很小百分比的带宽。另一方面，SiFive X280 仅通过段指令就在 L1 和 L2 中达到了理论峰值 32 字节每周期。对于 SVE，段指令被称为带有解交织的 2 元素指令，在 Grace 上可以维持 L1 和 L2 约 75% 的峰值带宽，与 Sophon SG2044 类似。

对于 axpy 内核，所有平台的带宽都是充足且稳定的。对于 SpacemiT X60 和 X100 以及 Sophon SG2044，axpy 在 L1 中与 memcpy 相比仅显示出轻微的损失，甚至略有增加。对于 SiFive X280，对带宽的影响更为明显，L1 中损失了 20%，SpacemiT A100 在 L1 中的带宽几乎减少了 50%。在 L2 中，axpy 显示出与 memcpy 相似的性能水平。对于 Grace，axpy 内核表现异常出色，表明它能够持续每周期执行两次向量加载、一次向量存储和一次 FMA。因此，即使在 L3 中，它也能够达到 100 GB/s 的带宽。

### 3.2 HPC 基准测试

#### BLAS

我们使用 BLIS 和 OpenBLAS 库评估 RVV 1.0 CPU 上的 BLAS 性能，并使用 NVPL 25.5 评估 NVIDIA Grace。对于 BLIS，我们评估了一个先前为 X60 核心调优的版本，因为它已被证明在所有处理器上表现非常出色。专门针对 X280 核心，我们还测试了由 SiFive 贡献的上游 `sifive_x280` 配置。对于 OpenBLAS，我们为 X100 和 x60 核心选择了 Zvl256b 配置，为 C920v2 选择了 Zvl128b。A100 和 X280 仅使用 BLIS 进行评估，因为 OpenBLAS 不提供 1024b、512b 或向量长度无关配置。

在 BLIS 框架中，块大小参数决定了如何对矩阵进行分区以最优利用多级存储层次结构（缓存和寄存器）并最大化数据重用。同时，循环并行化参数指定如何在可用线程之间分配嵌套矩阵乘法循环。当使用带有我们 x60 调优的微内核的 BLIS 时，我们通过对参数空间进行粗略的三维扫描，为每个系统单独调优 BLIS 块大小 $M_{C}$、$N_{C}$ 和 $K_{C}$，块大小 $M_{R}$ 和 $N_{R}$ 在微内核中硬编码，该微内核对 $M_{R}$ 使用 2 个向量寄存器，对 $N_{R}$ 使用 14 个元素，即 $M_{R}$ 取决于 RVV 的 VLEN。我们还调优了 BLIS 循环并行化参数 $J_{c}$、$I_{c}$、$J_{r}$ 和 $I_{r}$。线程配置如表 3 所示。

表 3: DGEMM/SGEMM 基准测试的 BLIS 循环线程参数。

| Platform | Total Threads | $J_{C}$ | $I_{C}$ | $J_{R}$ | $I_{R}$ |
|----------|---------------|---------|---------|---------|---------|
| X60 | 8 | 2 | 1 | 4 | 1 |
| X100 | 8 | 2 | 1 | 4 | 1 |
| A100 | 8 | 1 | 1 | 8 | 1 |
| X280 | 4 | 1 | 1 | 4 | 1 |
| SG2044 | 64 | 1 | 4 | 16 | 1 |
| Grace | 72 | NVPL (Auto) | NVPL (Auto) | NVPL (Auto) | NVPL (Auto) |

图 3 显示了我们在每个 RVV 1.0 处理器上的 SGEMM 和 DGEMM 结果，而图 4 显示了使用 NVPL 25.5 在 NVIDIA Grace 上的 GEMM 结果作为 ARM 对比。图 2 显示了作为相对效率达到的峰值性能百分比。我们观察到，虽然 FMA 吞吐量基准测试显示使用我们的 BLIS GEMM 微内核应该能够达到峰值性能的 80-90%，但由于存储层次结构的带宽不足，即使在执行块大小优化后，并非所有处理器都能达到这一性能。这包括 SiFive 为 X280 提供的供应商实现的 BLIS，实际上在更大的问题规模上被我们的 X60 调优实现所超越。就原始数字而言，64 核 Sophon SG2044 领先，FP64 达到 $559.6\text{\,}\mathrm{G}$，FP32 达到 $1369.8\text{\,}\mathrm{G}$。最佳计算效率由 SpacemiT X100（75.8% 峰值 FP64，81.6% 峰值 FP32）和 A100（80% 峰值 FP64，66.18% 峰值 FP32）核心实现。NVIDIA Grace 在绝对数字上击败了所有 RISC-V 平台，表明仍有改进空间，但就大型矩阵的效率而言，A100 和 X100 表现出竞争力，显示了微架构的优势和放大版本的潜力。

图 2: RVV 1.0 平台和 NVIDIA Grace（ARM64）上的 DGEMM 和 SGEMM 效率

(a) X60 上的双精度

(b) X60 上的单精度

(c) X100 上的双精度

(d) X100 上的单精度

(e) A100 上的双精度

(f) A100 上的单精度

(g) SG2044 上的双精度

(h) SG2044 上的单精度

(i) X280 上的双精度

(j) X280 上的单精度

图 3: RVV 1.0 平台上的 DGEMM 和 SGEMM

(a) NVIDIA Grace 上的双精度

(b) NVIDIA Grace 上的单精度

图 4: NVIDIA Grace 上的 DGEMM 和 SGEMM

#### FFTW

图 5 显示了 FFTW 内部 libbench2 基准测试在每个平台单核上的双精度默认规划（FFTW\_MEASURE）结果。左侧绘制了一维 c2c 离散傅里叶变换的近似性能（以 GFLOP/s 为单位）与变换大小 $N$ 的关系，而右侧显示了相对于表 1 中报告的峰值的性能。为了更好的可读性，右图显示了窗口大小为 $5$ 的滚动平均值。请注意，GFLOP/s 数字可能被夸大了，因为 FFTW 使用上限 $5N\log_{2}(N)$ 而不是实际的浮点运算次数。虽然 Sophon SG2044 在适合 L1 缓存的大小 $N$ 上以约 $6\text{\,}\mathrm{G}$ 领先，但 SpacemiT X100 在 L2 受限计算中迎头赶上，两者都达到了 $4\text{\,}\mathrm{G}$ 的性能。由于 SpacemiT X100 拥有最大的 L2 缓存，对于更大的 $N$，它产生了最高的性能，因为其他 RISC-V 系统需要访问 L3 缓存或 RAM。其他平台无法达到超过 $3\text{\,}\mathrm{G}$ 的性能，尽管 SiFive X280 和 SpacemiT A100 具有最高的缓存带宽。就 SiFive X280 而言，这是因为 FFTW 的内核没有实现段加载和存储，尽管它们对于像 SiFive X280 这样的系统是有效的，参见第 3.1 小节。SpacemiT A100 表现出不成比例的低水平性能，与第 3.1 小节的发现一致，其中需要至少 14 个向量 FMA 与每次加载的比率来充分隐藏延迟，而这对于 FFT 内核来说是不可能的。实际上，仔细查看 FFTW 的规划输出揭示，在 A100 的情况下，它会回退到串行非向量化代码单元。再次，Grace 能够以三到五倍的因子超越所有 RISC-V 平台，具体取决于变换大小，并达到 $25\text{\,}\mathrm{G}$。然而，当以峰值性能衡量时，领先优势不那么明显，Grace 达到约 $40\text{\,}\mathrm{\%}$，而 RISC-V 核心中的最大值为 $28\text{\,}\mathrm{\%}$。

(a)

(b)

图 5: 一维 DFT 的 FFTW 单核性能

#### HPL

HPL 使用 X60 调优的 BLIS 内核对 SpacemiT X60、X100 和 A100、SiFive X280 以及 Sophon SG2044 处理器进行评估。尽管 X280 有上游的 sifive\_x280 配置可用，但我们的选择是由使用 x60 调优内核观察到的更高性能驱动的。对于 NVIDIA 的 Grace 芯片，使用 NVIDIA 在 HPC 基准测试容器 v26.02 [^9] 中提供的特定 HPL 实现。基准测试的 MPI/BLIS 线程配置如表 4 所示。

表 4: HPL 基准测试的多线程配置和 BLIS 循环线程参数

| Platform | Total Threads | MPI Ranks | $J_{C}$ | $I_{C}$ | $J_{R}$ | $I_{R}$ |
|----------|---------------|-----------|---------|---------|---------|---------|
| X60 | 8 | 2 | 1 | 1 | 4 | 1 |
| X100 | 8 | 2 | 1 | 1 | 4 | 1 |
| A100 | 8 | 1 | 1 | 1 | 8 | 1 |
| X280 | 4 | 1 | 1 | 1 | 4 | 1 |
| SG2044 | 64 | 4 | 1 | 1 | 16 | 1 |
| Grace | 72 | 4 | NVPL (Auto) | NVPL (Auto) | NVPL (Auto) | NVPL (Auto) |

图 6 显示了我们在每个处理器上的基准测试结果。Sophon SG2044 显示出最低的单线程性能，为 $5.48\text{\,}\mathrm{G}$，原始 DGEMM 计算为 $6.48\text{\,}\mathrm{G}$，约 $12.2\text{\,}\mathrm{\%}$ 的总时间花费在面板分解上。SpacemiT X100 核心总体上显示出最佳的多线程性能，8 线程 HPL 在原始 DGEMM 中达到 83.64 GFLOP/s，同时大约花费 $12.15\text{\,}\mathrm{\%}$ 的总时间在面板分解上。这与 SG2044 芯片形成对比，后者在最大线程数（在本例中为 64 个线程）下在原始 DGEMM 中达到 $417.43\text{\,}\mathrm{G}$，但由于花费 $54.22\text{\,}\mathrm{\%}$ 的时间在面板分解上，整体性能受到严重影响。测试的 RISC-V 芯片完全被 NVIDIA Grace CPU 超越，后者在单线程 HPL 中达到 $46.37\text{\,}\mathrm{G}$，并且在 24 个总线程（跨 2 个 MPI 秩）的测试中达到约 $1084\text{\,}\mathrm{G}$。

![Refer to caption](imgs/img-001-HPL_new.png)

图 6: HPL 基准测试中的性能特征。

#### HPCG

我们使用 HPCG 基准测试中的参考内核评估了 SpacemiT X60、X100、A100 和 SiFive X280。参考内核模拟了（可移植）应用程序所期望的"足够好"的并行化负载，为真实世界科学工作负载提供了一个良好的起点。为了与商业可用的生产芯片进行比较，我们还展示了 NVIDIA Grace CPU 的结果。HPCG 基准测试通过可用的 NVIDIA 容器 [^9] 运行。

图 7 显示了我们在每个处理器上的基准测试结果。内存带宽限制对 X280 处理器的影响相当严重，这在内存密集型内核（如 WAXPBY（$\vec{w}\leftarrow\alpha\vec{x}+\beta\vec{y}$）和 SpMV（稀疏矩阵-向量乘法））中可以看到。A100 核心显示出比 X100 核心更高的计算性能，这与图 6 中的 HPL 结果完全相反。WAXPBY 并非如此，X100 更高的时钟速度仍然使其占据首位。总体而言，SpacemiT A100 核心为参考 HPCG 内核提供了最佳性能。我们还看到 X100 和其前身 X60 之间的显著代际改进。X100 将其 DDOT 性能提高了 $3.43\text{\,}$ 倍，SpMV 提高了 $2.15\text{\,}$ 倍。总内存带宽也提高了 $1.56\text{\,}$ 倍。

然而，与成熟的微架构（在本例中为 ARM）进行真实世界比较暴露出显著的性能差距。A100 作为 DDOT 的最佳表现者，每核达到 $0.34\text{\,}\mathrm{G}$，大约是 Grace 芯片（$0.77\text{\,}\mathrm{G}$）性能的一半。在内存带宽方面，这一差距要大得多，RISC-V 阵容中性能最高的芯片 X100 每核达到 $0.49\text{\,}\mathrm{GB}$，而更优化的 Grace CPU 在我们的测试运行中每核达到 $6.77\text{\,}\mathrm{GB}$。由于集群正在维护，无法获得 Sophon SG2044 的数据。

![Refer to caption](imgs/img-002-hpcg_gflops_riscv.png)

(a) 原始浮点性能

## 4 结论

在本工作中，我们通过评估五款支持 RVV 1.0 的处理器，重新审视了 RISC-V 在高性能计算（HPC）中的就绪性问题，特别关注 RVV 加速数值库的性能。我们的合成计算和内存吞吐量基准测试揭示了当前硬件的物理限制，暴露了微架构瓶颈，如执行端口竞争和存储层次结构约束，这些因素经常阻止工作负载充分利用计算流水线。

这些架构限制在我们的 BLAS 评估中变得明显，大多数平台难以克服内存墙，计算效率在 30% 到 50% 之间。然而，SpacemiT K3 是一个重大例外，代表了相对于前代 K1 的深刻的代际飞跃。通过显著改进其向量前端和内存带宽，K3 在 X100 和 A100 核心上都实现了高达 80% 的计算效率。这直接转化为宏观基准测试的主导地位，K3 在持续的 HPL 和 HPCG 吞吐量方面超越了竞争对手。相反，我们的 FFTW 评估突显了乱序执行的独特优势，有利于 Sophon SG2044 和 SpacemiT X100 核心处理复杂的内存访问模式。

此外，与 NVIDIA 基于 ARM 的 Grace CPU 等成熟设备的更广泛跨架构比较表明，仍然存在相当大的性能差距，这超越了时钟频率和制造工艺的优势。然而，在所评估的 RISC-V 设计中观察到的快速代际改进强烈表明这一性能差距正在缩小。

最终，我们观察到 RVV 硬件在 HPC 中的可行性有一条清晰且快速加速的道路。解决剩余的就绪性差距需要双重方法：积极扩展核心数量（64 核 Sophon SG2044 证明了这一范式非常有能力），同时消除内部流水线和带宽瓶颈（SpacemiT K3 所展示的）。随着这些设计理念的成熟和融合，RISC-V 及其 RVV 扩展有望成为 HPC 领域真正具有竞争力的力量。

#### 致谢

本工作的部分资金来自 EuroHPC 的 DARE SGA 1 项目，资助协议编号 101202459。作者衷心感谢 Monte Cimone 项目提供本工作中使用的 Sophon 计算节点访问权限。

#### 利益披露

[^1]: F. Banchelli, D. Jurado, M. Garcia-Gasulla, and F. Mantovani (2026) Exploring risc-v long vector capabilities: a case study in earth sciences. Future Generation Computer Systems 174, pp. 107932. External Links: ISSN 0167-739X, [Document](https://dx.doi.org/https%3A//doi.org/10.1016/j.future.2025.107932), [Link](https://www.sciencedirect.com/science/article/pii/S0167739X25002274) Cited by: §1.

[^2]: N. Brown (2025) Is risc-v ready for high performance computing? an evaluation of the sophon sg2044. Proceedings of the SC '25 Workshops of the International Conference for High Performance Computing, Networking, Storage and Analysis, pp. 1703–1711. External Links: [Document](https://dx.doi.org/10.1145/3731599.3767531), ISBN 9798400718717, [Link](https://doi/pdf/10.1145/3731599.3767531?download=true) Cited by: §1.

[^3]: Dare-project. External Links: [Link](https://dare-riscv.eu/) Cited by: §1.

[^4]: R. Dolbeau (2025) FFTW3 with RVV 1.0 support. Note: [https://github.com/rdolbeau/fftw3/tree/riscv-v-clean](https://github.com/rdolbeau/fftw3/tree/riscv-v-clean) GitHub repository; accessed 2026-03-31 Cited by: §2.2.

[^5]: J. J. Dongarra, P. Luszczek, and A. Petitet (2003) The linpack benchmark: past, present and future. Concurrency and Computation: Practice and Experience 15 (9), pp. 803–820. External Links: [Document](https://dx.doi.org/https%3A//doi.org/10.1002/cpe.728), [Link](https://onlinelibrary.wiley.com/doi/abs/10.1002/cpe.728), https://onlinelibrary.wiley.com/doi/pdf/10.1002/cpe.728 Cited by: §2.2.

[^6]: M. Frigo and S. G. Johnson (2005) The design and implementation of FFTW3. Proceedings of the IEEE 93 (2), pp. 216–231. Note: Special issue on "Program Generation, Optimization, and Platform Adaptation" External Links: [Document](https://dx.doi.org/10.1109/JPROC.2004.840301) Cited by: §2.2.

[^7]: M. A. Heroux, J. Dongarra, and P. Luszczek (2013) HPCG benchmark technical specification. Technical report Sandia National Laboratories (SNL-NM), Albuquerque, NM (United States). Cited by: §2.2.

[^8]: Intel Corporation (2024) Intel 64 and ia-32 architectures software developer's manual. Intel. External Links: [Link](https://www.intel.com/content/www/us/en/developer/articles/technical/intel-sdm.html) Cited by: §1.

[^9]: NVIDIA hpc-benchmarks(Website) External Links: [Link](https://nvcr.io/nvidia/hpc-benchmarks:26.02) Cited by: §3.2, §3.2.

[^10]: RISC-V International (2021) The risc-v vector extension, version 1.0. Technical report Technical Report v1.0, RISC-V International. External Links: [Link](https://github.com/riscv/riscv-v-spec/releases) Cited by: §1.

[^11]: RISC-V International (2024) RVA23 profile release. Technical report RISC-V International. External Links: [Link](https://docs.riscv.org/reference/profiles/rva23/_attachments/rva23-profile.pdf) Cited by: §1.

[^12]: The eupilot project. External Links: [Link](https://eupilot.eu/) Cited by: §1.

[^13]: F. G. Van Zee and R. A. van de Geijn (2015) BLIS: A Framework for Rapidly Instantiating BLAS Functionality. ACM Trans. Math. Softw. 41 (3). External Links: ISSN 0098-3500, [Document](https://dx.doi.org/10.1145/2764454) Cited by: §2.2.

[^14]: E. Venieri, S. Manoni, G. Ceccolini, G. Madella, F. Ficarelli, D. Gregori, A. Acquaviva, L. Benini, and A. Bartolini (2026) Monte cimone v2: hpc risc-v cluster evaluation and optimization. In High Performance Computing, S. Neuwirth, A. K. Paul, T. Weinzierl, and E. C. Carson (Eds.), Cham, pp. 576–585. External Links: ISBN 978-3-032-07612-0 Cited by: §2.1.

[^15]: P. Vizcaino, F. Mantovani, R. Ferrer, and J. Labarta (2023) Acceleration with long vector architectures: implementation and evaluation of the fft kernel on nec sx-aurora and risc-v vector extension. Concurrency and computation: practice and experience 35 (20, article e7424). External Links: ISSN 1532-0626, [Link](https://hdl.handle.net/2117/376024), [Document](https://dx.doi.org/10.1002/cpe.7424) Cited by: §1.

[^16]: P. Vizcaino, G. Ieronymakis, N. Dimou, V. Papaefstathiou, J. Labarta, and F. Mantovani (2023) Short reasons for long vectors in hpc cpus: a study based on risc-v. ACM International Conference Proceeding Series, pp. 1543–1549. External Links: [Document](https://dx.doi.org/10.1145/3624062.3624231), ISBN 9798400707858, [Link](https://doi.org/10.1145/3624062.3624231) Cited by: §1.

[^17]: Z. Xianyi, W. Qian, and Z. Yunquan (2012) Model-driven level 3 blas performance optimization on loongson 3a processor. In 2012 IEEE 18th International Conference on Parallel and Distributed Systems, Vol., pp. 684–691. External Links: [Document](https://dx.doi.org/10.1109/ICPADS.2012.97) Cited by: §2.2.
