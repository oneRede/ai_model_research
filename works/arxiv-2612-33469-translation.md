---
title: "一种面向大语言模型推理的可扩展光计算架构"
sourceTitle: "A Scalable Optical Computing Architecture for Large Language Model Inference"
sourceUrl: "https://arxiv.org/abs/2612.33469"
requestedUrl: "https://arxiv.org/abs/2612.33469"
sourceAuthor: "Yuxuan Deng、Lu He、Xiangdong Zhang（北京理工大学物理学院）"
author: "Yuxuan Deng, Lu He, Xiangdong Zhang"
publishDate: "2026-12-20"
type: "学术论文（光计算 / 多芯片 WDM / LLM 推理加速 / 数值精度与系统建模）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取 abs 页；arXiv PDF（20 页）经 tools/build_pdf_source.py 重建全文（5 图 41 文献）→ baoyu-translate refined（分块并行全译 → 术语统一 → 装配核对）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-24"
sourceFigureCount: 5
coverImage: "imgs/arxiv-2612-33469/fig01.png"
tags:
  - 光计算
  - 波分复用 WDM
  - 多芯片
  - LLM 推理加速
  - 数值精度
  - 读出校准
  - 前馈投影
pipelineRunId: "20261224-arxiv-2612-33469"
pipelineSource: "translate/20261224-arxiv-2612-33469/works-ready/arxiv-2612-33469-translation.md"
---

# 一种面向大语言模型推理的可扩展光计算架构

**作者：** Yuxuan Deng、Lu He、Xiangdong Zhang（北京理工大学）

> **原文**：[A Scalable Optical Computing Architecture for Large Language Model Inference](https://arxiv.org/abs/2612.33469)（arXiv:2612.33469v1，2026-12-20）

**摘要：** 光的高带宽与并行性有望加速大语言模型推理，前提是光处理器能够处理大权重矩阵、保持数值精度并缩短每 token 的处理时间。本文提出一种多芯片光计算架构，利用波分复用（WDM）在芯片间共享输入激活。我们在将光分束至各芯片之前，对激活幅度进行一次编码；随后每块芯片独立决定其乘积的符号。该设计将输入调制器的数量与并行计算的输出行数解耦。同一阵列设计可适配四个 Qwen 模型（参数量从约 6 亿到超过 70 亿）中的每一个前馈投影。在 Qwen3-0.6B 的仿真中，针对每个投影校准读出范围后，12 位分辨率下的困惑度与 16 位浮点参考值相差不超过 0.005，且无需重训练或微调。在固定调制器预算下，共享激活可使输出并行度翻倍；配合快速读出与高输入带宽，前馈投影的估计耗时几乎减半。这些结果展示了混合光电系统如何扩展到面向语言建模、路线规划与科学数据分析的大型生成模型。

## 引言

大语言模型（LLM）如今能够规划复杂任务、协助构建科学假设，并依据多模态输入指导机器人决策。这些能力使 LLM 成为具身智能与通向通用人工智能研究的基础 [1–4]。随着部署规模扩大，推理正与训练一道成为计算需求的主要来源。更大的模型与更复杂的推理使每次响应所需的工作量增加，而交互式应用与机器人控制又要求更短的响应时间。在单序列自回归解码中，生成每个 token 都需要访问模型参数的很大一部分，并执行一系列大型矩阵–向量乘法 [5]。在传统电子系统中，内存与互连带宽的增长长期慢于算术吞吐量的增长。因此，更强的算力往往只能带来解码速度的有限提升 [5,6]。

光固有的并行性与高带宽为解决这一瓶颈提供了途径 [7]。光矩阵运算最早在半个多世纪前就已被探索 [8]。此后硅光子学与大规模光子集成的进展重新激发了人们对该方法的兴趣。跨波长与空间通道的复用 [9] 使光信号能够在传播和调制过程中并行地分发数据并执行线性运算 [10–13]。这种组合带来了实现高吞吐、低延迟与高能效计算的前景。集成光子芯片上的推理已从浅层神经网络与单个卷积层，发展到深度卷积网络以及 BERT 等 Transformer 模型 [14–16]。

将这些能力扩展到 LLM 推理面临三方面挑战。第一，单个线性层的权重矩阵可能远超单个集成光核一次所能处理的规模。扩展计算通常需要更多硬件与更复杂的系统。第二，物理噪声与有限的读出分辨率限制了模拟光计算的精度 [17]。误差会逐层传播 [18]，而在自回归生成中，一个 token 的改变可能改变其后的整个序列。硬件感知训练可以缓解这些误差 [19]，但为每个硬件平台重新训练或微调大型预训练模型仍然代价高昂。第三，在光域与电域之间搬移数据和转换信号所耗费的时间，可能抵消并行光计算带来的增益，从而限制端到端推理速度的提升 [20,21]。

本文提出一种多芯片波分复用（WDM）架构，通过跨芯片共享激活，将输入编码与输出并行度解耦。我们将涵盖 0.6B 至 7B 参数的四个 Qwen 模型 [22,23] 的全部前馈投影映射到同一光阵列设计中。对 Qwen3-0.6B 的数值仿真表明，经过校准的 12 位读出无需重训练或微调，即可使推理性能接近数字参考值。在固定调制器预算下，共享激活使并行计算的输出行数翻倍，并在快速读出与高输入带宽的配合下，使前馈投影耗时几乎减半。该阵列实现扩展的关键在于：线性投影的每一输出行都使用同一个输入向量。光广播使我们能够跨芯片利用这种复用。

## 结果

### 1. 跨芯片共享激活以实现带符号计算

我们将每个解码层前馈网络的线性投影映射到光阵列上。在 LLM 广泛采用的 Transformer 架构 [24] 中，自注意力负责跨 token 组合信息，而前馈网络则独立地变换每个 token。注意力分数依赖于输入序列；相比之下，前馈投影使用固定的预训练权重，这些权重可以在推理前划分并分配给阵列。

![Figure 1](imgs/arxiv-2612-33469/fig01.png)

**Figure 1.** 多芯片 WDM 阵列中的激活共享。**a**，Qwen3-0.6B 的一个解码层。光阵列计算 Gate、Up 与 Down 投影。Up 投影的展开视图展示了不同芯片如何对同一输入向量与不同权重行取内积。**b**，分束后独立调制（上）与分束前共享调制（下）。柱状图给出在 20 块芯片与 120 个波长下用于激活（深蓝）与权重（青绿）的马赫–曾德尔干涉仪（MZI）数量。探测器读取时隙 $t_1$ 中正乘积之和，以及时隙 $t_2$ 中负乘积的绝对值之和。

图 1a 说明了光阵列在 Transformer 解码层中的工作方式。将自注意力输出与层输入相加并归一化，得到由 Gate 与 Up 投影共享的向量 $\mathbf{x}$。这两个光投影分别将 $\mathbf{x}$ 扩展为更高维的向量 $\mathbf{g}$ 与 $\mathbf{u}$。电子处理器对 $\mathbf{g}$ 施加 SiLU（Sigmoid 线性单元）激活，并将结果与 $\mathbf{u}$ 逐元素相乘，形成门控向量 $\mathbf{h}$。光 Down 投影将维度恢复到原始大小，电子处理器将其输出 $\mathbf{y}$ 加回残差流。

图 1a 中 Up 投影的展开视图突显了一个数据复用的机会。权重矩阵的每一行都作用于同一向量 $\mathbf{x}$，以产生 $\mathbf{u}$ 的一个分量。我们按芯片数量对输出行分组，并按波长数量将输入向量划分为块。每块芯片处理组中的一行，每个波长承载一个块中的一个元素。在图 1b 上方的传统设计中，无源分束器将激光泵浦微谐振腔产生的频率梳分配给各芯片。随后每块芯片先用激活、再以其权重对光进行调制。尽管不同芯片的权重不同，但每块芯片编码的是相同的输入块。

无源分束器会保留光所承载的调制。因此，我们将激活调制移至分束器上游，使所有芯片共享一组调制器。在图 1b 的下图中，阵列波导光栅（AWG）分离各梳齿。一组共享的马赫–曾德尔干涉仪（MZI）将每个输入元素归一化的幅度编码到对应谱线的强度中。各谱线随后被合波并分束到各芯片，每块芯片接收相同的编码块。在每块芯片上，各波长被分离，由本地 MZI 独立加权后再合波。单个光电探测器对所得光功率进行积分。

在 20 块芯片与 120 个波长下，共享激活将激活 MZI 的数量从 2,400 降至 120，减少 95%。权重 MZI 的数量保持不变。因此总数从 4,800 降至 2,520，减少 47.5%。在固定波长数下，增加并行输出行不需要额外的激活调制器。

光强是非负的 [25]，但同一输入元素在一块芯片上可以贡献正乘积，而在另一块芯片上贡献负乘积。我们将激活幅度的编码与乘积符号的判定分离。共享调制器在分束前编码幅度，而每块芯片在本地决定符号。在图 1b 下图中，每块芯片上的输入强度在两个连续时隙内保持恒定。每块芯片将电子分发来的激活符号与其本地权重符号进行比较。符号相同时，权重 MZI 在时隙 $t_1$ 施加归一化的权重幅度；符号相反时，则在时隙 $t_2$ 施加该幅度。另一时隙的透射率设为零。例如在波长 $\lambda_1$ 处，芯片 1 与芯片 20 接收到相同的激活，但分别将权重施加于时隙 $t_1$ 与 $t_2$。因此，同一输入在一块芯片上贡献正和，在另一块芯片上贡献负和。

借助这种时分方案，每块芯片上的单个探测器即可同时读出正乘积之和与负乘积绝对值之和。对于行 $j$ 与输入块 $b$，将两次读数数字化并归一化其增益，分别得到 $\hat{P}_{jb}$ 与 $\hat{N}_{jb}$。在理想线性传递函数下，数字处理器将这两个部分和相减，恢复各块的尺度并累加结果，得到 Up 投影第 $j$ 个分量的如下表达式：

$$
\begin{aligned}
\hat{P}_{jb} &= \sum_{\substack{d\in\mathcal{I}_b\\ x_d w_{jd}>0}} \frac{|x_d w_{jd}|}{s_b^x s_{jb}^w}, \qquad
\hat{N}_{jb} = \sum_{\substack{d\in\mathcal{I}_b\\ x_d w_{jd}<0}} \frac{|x_d w_{jd}|}{s_b^x s_{jb}^w}, \\[4pt]
u_j &= \sum_b s_b^x s_{jb}^w \left(\hat{P}_{jb} - \hat{N}_{jb}\right) = \sum_d w_{jd} x_d .
\end{aligned}
\tag{1}
$$

其中 $\mathcal{I}_b$ 为块 $b$ 中的输入索引集合，$s_b^x$ 与 $s_{jb}^w$ 分别为该块中输入与对应权重行的最大绝对值。

同一操作即可实现 Gate 与 Down 投影。将不同维度的矩阵划分为块，可使同一阵列依次执行所有前馈投影。在我们的混合推理仿真中，我们将 Qwen3-0.6B 的 28 个解码层中的全部 84 个投影映射到由 20 块芯片与 120 个波长构成的阵列上。因此，光广播将输入向量在矩阵各行间的复用，转化为跨芯片扩展带符号计算的手段。随着输出并行度增长，输入编码器的数量保持固定，而理想运算在数学上仍等价于带符号的矩阵–向量乘积。

### 2. 读出范围与数值保真度

以有限分辨率对光读出进行数字化会引入量化误差。在 Qwen3-0.6B 中，这些误差会在 28 个解码层间累积，同时影响下一 token 预测与自回归生成。为单独考察量化的影响，我们首先在不加入光链路噪声的情况下仿真推理。

Qwen3-0.6B 仅使用了可用读出范围的一部分。图 2a 给出了在来自 WikiText-2 [26] 的校准样本上，各层 Gate、Up 与 Down 投影的最大归一化读数。在 120 个波长下，理论上限为 120。然而 84 个投影的最大值仅在 9.58 至 41.06 之间。即便最大值也只占满量程的约三分之一，且是最小值的 4.3 倍。因此，单一的满量程设置会使模数转换器（ADC）的大多数量化电平在这些样本上未被使用。

我们将每个投影的上限设为校准期间在两个时隙中观测到的最大读数。这样在不增加 ADC 位深的情况下减小了量化步长。在 12 位下，校准使全部 84 个投影的局部误差与经网络累积的误差均有所降低。传播误差的中位数从 6.50% 降至 1.08%（Supplementary Note 1 与 Supplementary Fig. S1）。

这一改进延续到了 token 预测与生成。在测试的每个位深下，校准都提高了最可能下一 token 与数字 32 位浮点（FP32）参考值一致的位置比例（图 2b）。在 12 位下，一致率从 92.3% 升至 97.6%，与满量程读出在 14 位时达到的水平相同。随后我们在 12 位下对 16 个提示各自贪心地生成 16 个 token。图 2c 追踪了每一步仍与参考值一致的续写数量。经过 16 个 token 后，校准将完全一致的比例从 25%（4/16）提高到 75%（12/16）。

![Figure 2](imgs/arxiv-2612-33469/fig02.png)

**Figure 2.** 读出范围对 Qwen3-0.6B 推理保真度的影响。**a**，全部 28 层中 Gate、Up 与 Down 投影的校准上限。**b**，624 个预测位置中排名第一的 token 与 FP32 一致的比例。**c**，12 位下来自 16 个提示的续写中，截至各生成步与 FP32 逐 token 一致的数量。**d**，在完整 WikiText-2 测试集上的仿真困惑度。橙色圆点表示验证集校准，蓝色方块表示满量程 12 位读出，虚线为 BF16 参考值。

为评估语言建模性能，我们在 WikiText-2 验证集的独立样本上校准各投影，并在完整测试集的整个评估过程中保持这些范围固定。在 12 位下，校准将 Qwen3-0.6B 的困惑度从 24.254 降至 23.885，仅比数字 bfloat16（BF16）参考值 23.880 高 0.005（图 2d）。在一项单独的敏感性分析中，对所有前馈投影的权重施加相对标准差为 2% 的乘性高斯扰动，模型困惑度相对未扰动模型增加不到 1%（Supplementary Note 2）。因此，将读出范围与各投影相匹配，可在 12 位下保持语言建模性能，而无需付出针对特定硬件重新训练或微调的代价。

---

### 3. 下游任务与科学数据分析

接下来我们检验同一套校准是否能迁移到基于知识的问答、数学推理、路线规划与科学数据分析。所有仿真均采用 12 位读出，并使用在 WikiText-2 验证集上确定的投影范围，未进行任何任务特定重新校准。我们在三个基准上评估了 Qwen3-0.6B。MMLU [27] 测试知识及其在 57 个学科（包括数学、医学和法学）中的应用。TruthfulQA [28] 评估模型识别真实答案的能力，采用 MC1 和 MC2 指标。GSM8K [29] 要求模型从应用题中提取数量关系，并通过多步推理求解。

在这三个基准上，使用校准后 12 位读出的全部四项分数均与 BF16 参考相差在 0.8 个百分点以内（图 3a，左）。然而，相近的分数可能掩盖模型在具体答对哪些问题上的差异。因此我们逐题比较了二者的答案。在 MMLU 和 TruthfulQA MC1 中，两个模型在超过 97% 的题目上选择了相同答案。在要求模型生成多步解答的 GSM8K 上，二者的最终数值答案在 79.8% 的题目上一致。这一区别在图 3a 右图中尤为清晰。相对于全范围 12 位读出，校准使 GSM8K 准确率提高了 0.30 个百分点，与 BF16 参考的一致率提高了 12.81 个百分点。

![Figure 3](imgs/arxiv-2612-33469/fig03.png)

**Figure 3.** Qwen3-0.6B 的任务性能与生成示例。a，BF16 以及全范围和校准后 12 位读出的分数（左）。任务分数变化（蓝色）及与 BF16 的逐项一致率变化（橙色）由校准值减去全范围值并在取整前计算得出（右）。b，使用校准后 12 位读出的示例。上，一张 BBBC006 显微图像及两条 SQL 查询选出的像素（橙色）[32,33]。中，"机智号"（Ingenuity）及其第四次飞行增强录音的声谱图 [36,37]。青色圆点标出生成的 Python 函数在 1,481 个时间窗中提取的峰值频率。下，从 A 到 F 的最快路线，边上的数字为以分钟计的通行时间。中央循环展示了最终路线 token F 的生成过程。火星图像裁剪自 NASA/JPL-Caltech/ASU/MSSS。音频由 NASA/JPL-Caltech/LANL/CNES/CNRS/ISAE-Supaero 提供。

一个路线规划示例说明了光阵列在自回归生成每一步中的作用。我们用自然语言描述了图 3b 底部六节点网络中的连接与通行时间，并要求给出从 A 到 F 的最快路线。图 3b 的中央循环追溯了对最终路线 token F 的预测。在每一步中，仿真阵列计算每个解码器层中的全部前馈投影。电子处理器将新 token 追加到序列中，用于下一次预测。在所有道路均开放时，模型返回 A → B → D → F，通行时间为 6 分钟。枚举验证表明，这是八条不重复访问节点两次的路径中唯一的最快路线（Supplementary Note 3）。

同样的生成过程可以把自然语言指令转化为可执行程序。我们使用生成的程序分析了荧光显微图像和来自火星的声学录音。为考察肌动蛋白与细胞核之间的空间关系 [30,31]，我们从 BBBC006 数据集 [32,33] 中选取了一张 U2OS 细胞的双通道荧光显微图像。在给定自然语言指令后，模型生成了两条 SQL 查询，将具有强细胞核信号的像素按肌动蛋白荧光强度分组。在 361,920 条像素记录中，查询选出了 6,145 个肌动蛋白强度较低的像素和 29,893 个强度较高的像素。将这些像素映射回显微图像，即可揭示两组的空间分布（图 3b，上）。

我们还使用混合模型生成的 Python 函数分析了"机智号"火星直升机的旋翼声音，其频谱在 84 Hz 附近具有特征峰 [34,35]。毅力号（Perseverance）火星车上的 SuperCam 麦克风在"机智号"第四次飞行期间录制了该声音 [36]。NASA 在此处所用的公开录音中增强了 84 Hz 附近的信号 [37]。按照自然语言指令，生成的函数识别出每个时间窗中 60 至 110 Hz 之间的最大功率频率。图 3b 中间面板的轨迹显示，在 1,481 个时间窗中有 1,074 个的峰值落在 83 至 85 Hz 之间。

两条 SQL 查询和 Python 函数的输出均与 BF16 参考逐 token 一致。在外部软件中执行时，这些程序返回了 36,038 个像素坐标和 1,481 个峰值频率，全部与独立计算结果相符（Supplementary Note 3 和 Supplementary Table S3）。因此，单次校准即可支持基于知识的问答、多步数学推理、路线规划与代码生成。通过生成作用于科学数据的程序，该混合模型把自然语言指令与可验证的图像和声音分析联系了起来。

### 4. 扩展阵列与加速解码

投影的解码速率最初随芯片数量增加而上升，随后在权重供给成为瓶颈时趋于平缓。我们估算了 Qwen3-0.6B 在阵列从 1 芯片扩展到 50 芯片时的单序列解码速率。我们假设 120 个波长、50 GB/s 的有效输入带宽、每个探测器 25 MS/s 的读出速率，以及前馈投影之外的操作每 token 耗时 5 ms。投影速率从单芯片的 5.31 tokens/s 上升到 20 芯片的 62.10 tokens/s（图 4a）。

更多芯片会减少每 token 的串行读出轮数，也会减少同一激活向量必须被传输的次数，如图 4a 上图所示。然而，每 token 的权重数据量保持不变。在 20 芯片时，权重占总输入流量的 95.2%，其供给速率在很大程度上决定了解码速度。将固定的光功率分配给更多芯片也会降低每条支路可用的功率 [38]。从 20 芯片增至 50 芯片，投影解码速率仅提高 2.0%。若假设均匀分光且超额损耗相等，要维持每条支路相同的功率，总发射功率需增至 2.5 倍。在 120 个波长下，计算受限与带宽受限运行之间的转变发生在 17 至 21 芯片之间（图 4b）。在 20 芯片时，将波长数从 120 增加到假设光波段允许的最大值 127，投影速率仍保持 62.10 tokens/s 不变，但标称频谱裕量从 0.763 THz 降至 0.063 THz（Supplementary Note 5）。权衡解码速度、芯片数、发射功率与频谱裕量，我们选择 20 芯片和 120 个波长作为参考配置。

![Figure 4](imgs/arxiv-2612-33469/fig04.png)

**Figure 4.** 解码速度对芯片数与输入带宽的依赖关系。面板 a 和 b 使用 Qwen3-0.6B，输入带宽为 50 GB/s。a，120 个波长、每个探测器 25 MS/s、投影之外每 token 5 ms 条件下，每 token 的权重与激活流量（上）及投影解码速率（下）。b，假设可用波段为 1525–1630 nm、梳齿间隔为 100 GHz 时的计算受限与带宽受限区间。右轴给出标称频谱裕量。阴影区域所需带宽超过可用带宽（≥128 个波长）。在蓝色区间内，每个探测器所需的最低读出速率超过 20 MS/s 且不超过 25 MS/s。橙色圆点标出 20 芯片和 120 个波长。c，该配置下四个模型的投影解码上限。括号内为几何阵列利用率。虚线标出由 5 ms 非投影延迟所施加的上限。d，使所有投影均达到带宽受限所需的每探测器最低读出速率。括号内给出 50 GB/s 时的数值。插图以线性坐标放大了 50–51 GB/s 区间。

仅通过更换输入块和输出行组，我们就把 Qwen3-0.6B、Qwen2.5-1.5B、Qwen2.5-3B 和 Qwen2.5-7B 的全部前馈投影映射到了同一阵列上。图 4c 比较了它们的投影解码速率随输入带宽的变化。几何利用率即所有块中有效权重占据可用权重位置的比例，在四个模型上均超过 95%，并在 Qwen2.5-7B 上达到 99.47%。在给定带宽下，更大的模型需要更多权重传输，因而解码更慢。

从 Qwen3-0.6B 到 Qwen2.5-7B，每个探测器每 token 必须完成的轮数增加了 20.7 倍。权重数据量以几乎相同的比例增加，从而在权重传输期间为读出留出相应更多的时间。因此在固定输入带宽下，所需的探测器读出速率随模型规模变化很小。在 50 GB/s 时，四个模型充分利用可用带宽所需的最低速率仅跨越 19.95–20.98 MS/s（图 4d）。

为确定每条支路的光功率如何影响推理保真度，我们针对 Qwen3-0.6B 在 25 MS/s 下仿真了光链路。在总发射功率固定为 1.2 mW 时，将支路数从 2 增加到 20 会使每条支路的功率降至十分之一。接收机噪声迅速成为读出噪声的主导贡献（图 5a）。WikiText-2 一个子集上的平均困惑度从 24.47 升至 155.90。将 20 条支路的发射功率提高到 12 mW，可使每条支路的功率恢复到两路配置的水平。此时两种配置给出相同的平均困惑度 24.47（图 5b）。在完整测试集上，同样的功率调整使 20 条支路的困惑度从 150.06 降至 24.33，接近 BF16 参考的 23.88（图 5c）。

更高的输入带宽要求对每个块进行更快的读出。将每个探测器的读出速率从 25 提高到 250 MS/s，会使每个时隙的积分时间从 20 ns 缩短至 2 ns。在 20 条支路、发射功率 12 mW 时，完整测试集上的仿真困惑度从 24.33 升至 27.87。将发射功率提高到 120 mW 可恢复每个时隙的入射能量，并使困惑度降至 23.93（Supplementary Table S5）。

![Figure 5](imgs/arxiv-2612-33469/fig05.png)

**Figure 5.** 分光、读出噪声与投影解码性能。所有面板均使用 Qwen3-0.6B 和 120 个波长。功率指分光前的总发射功率。每个探测器的读出速率在 a–c 中为 25 MS/s，在 d 和 e 中为 250 MS/s。a，在 1.2 mW 发射功率和归一化部分和 3.15 时单时隙读数的相对标准差。实线、虚线和点划线分别表示总噪声、接收机噪声和散粒噪声。b，在 16 个 WikiText-2 窗口上的仿真困惑度。蓝色点和误差棒给出三次仿真的均值和样本标准差。橙色菱形与虚线对应每条支路功率相等的条件。c，20 条支路时 293 个测试窗口的仿真困惑度与 BF16 困惑度对比。虚线表示相等。右下角数值给出完整测试集困惑度。d，在相同 2,520 个 MZI 上限和每条支路功率相等的条件下，共享激活（20 行）相对于独立调制（10 行）的每 token 前馈投影时间减少。e，单序列解码速率。实心柱表示 Pie [39] 报告的单 GPU BF16 基准。斜线柱给出在 800 GB/s、前馈投影之外每 token 1 ms 或 0.5 ms 条件下的投影速率。

共享激活为权重腾出了调制器。在 120 个波长下，独立设计中每增加一个输出行都需要一组激活调制器和一组权重调制器，而共享设计只需要后者。因此在相同的 2,520 个 MZI 上限下，阵列可并行计算 20 行而不是 10 行。为维持每条支路功率相等，我们将独立调制的总发射功率设为 60 mW，共享调制设为 120 mW（Supplementary Table S7）。

这种翻倍节省的时间取决于输入带宽（图 5d）。在每个探测器 250 MS/s 时，假设每个投影内数据传输与光计算完全重叠，则在 50 GB/s 下权重供给仍是主要瓶颈。此时共享激活仅使投影时间减少 4.5%。在 800 GB/s 下，读出轮数决定投影时间，共享激活将其从每 token 1.842 ms 降至 0.924 ms，减少 49.8%。这一节省改变了留给解码器其余部分的时间。Pie 报告的在 RTX 4090 上单 GPU BF16 速率 517.52 tokens/s [39] 对应每 token 约 1.93 ms。要在 800 GB/s、250 MS/s 且完全重叠的条件下达到该速率，独立调制仅会给自注意力、其他数字操作、数据交换与同步留下约 0.09 ms。共享激活将这一余量提高到 1.01 ms。

图 5e 将这些估计与单 GPU 基准并列。在完全重叠且数字后端每 token 耗时 1 ms 时，共享架构的投影速率可达 520 tokens/s，接近 A100 SXM 和 RTX 4090 的基准。在后端耗时 0.5 ms 时，投影速率强烈依赖于调度：若数据传输与光计算串行运行则为 472 tokens/s，若完全重叠则为 702 tokens/s。后者比 RTX 4090 基准高 35.7%（Supplementary Note 5 和 Supplementary Table S8）。通过缩短投影时间，激活共享放松了对数字后端的延迟要求，使光阵列的并行性能够惠及 token 生成。

## 总结

我们提出并评估了一种多芯片 WDM 架构，它利用了光广播的一个简单性质：分光保持了编码每个激活幅度的调制，而激活与权重乘积的符号可以在本地确定。因此，单组激活调制器即可服务于不断增加的输出行数，同时保持有符号运算的数学等价性。通过对每个投影分别校准读出范围，12 位下的 Qwen3-0.6B 仿真推理困惑度仅比 BF16 参考高 0.005，且无需重训练或微调。MMLU、TruthfulQA 和 GSM8K 的分数与数字参考保持接近，生成的 SQL 查询和 Python 函数与其逐 token 一致。横跨 0.6B 至 7B 参数的四个 Qwen 模型的全部前馈投影均映射到同一阵列上，几何利用率超过 95%。在 20 芯片、120 个波长的配置下，激活共享在固定调制器预算下使输出并行度翻倍。在 800 GB/s 输入带宽、250 MS/s 读出和完全重叠条件下，前馈投影的每 token 投影时间减少了 49.8%，从 1.842 ms 降至 0.924 ms，从而为数字后端留出更多时间。我们设想一种混合光电系统，其中同一光阵列可服务于一系列生成模型，在无需硬件特定重训练的情况下保持推理精度，同时减少在其最大规模线性运算上花费的时间。制造并集成这样的系统，对于确定链路噪声、可用发射功率与读出速度如何随模型规模增长而制约性能至关重要。

---

## 方法

### 1. 模型映射与数值仿真

我们针对四个预训练模型——Qwen3-0.6B、Qwen2.5-1.5B、Qwen2.5-3B 与 Qwen2.5-7B——分析了阵列映射与时序。在混合推理仿真中，我们使用 Qwen3-0.6B（revision c1899de2）。该模型的隐藏维度为 1,024，前馈中间维度为 3,072。我们保持预训练参数不变。光学阵列实现每个解码器层中的 Gate、Up 与 Down 投影，覆盖 28 层共计 84 个投影。自注意力、非线性激活与残差加法均由数字方式执行。参考阵列包含 $C = 20$ 块并行芯片与 $W = 120$ 个波长。对于投影 $p$，权重矩阵的维度为 $m_p \times k_p$，其中 $m_p$ 与 $k_p$ 分别为输出维度与输入维度。阵列每次处理 $C$ 个输出行与 $W$ 个输入元素。我们将矩阵划分为 $\lceil m_p/C \rceil$ 个行组，并将输入向量与每个权重行划分为 $\lceil k_p/W \rceil$ 个块，必要时用零填充最后一组或最后一块。若某个输入块或其对应的权重块仅包含零，则跳过归一化，并将其对内积的贡献置为零。

对于短文本评估与 16 步贪心生成，我们分离归一化输入与权重的正、负分量，并使用式 (1) 计算两个部分和。对于完整的 WikiText-2 测试集、下游基准与应用示例，我们采用一种代数等价的表述。对于行 $j$ 与输入块 $b$，我们计算输入与权重的内积 $D_{jb}$，以及二者绝对值的内积 $A_{jb}$。两个时隙的归一化部分和由下式给出：

$$
D_{jb} = \sum_{d \in \mathcal{I}_b} x_d w_{jd}, \qquad A_{jb} = \sum_{d \in \mathcal{I}_b} |x_d|\,|w_{jd}|, \tag{2}
$$

$$
\tilde{P}_{jb} = \frac{A_{jb} + D_{jb}}{2 s_b^x s_{jb}^w}, \qquad \tilde{N}_{jb} = \frac{A_{jb} - D_{jb}}{2 s_b^x s_{jb}^w}.
$$

我们对部分和分别进行量化，并对每个块的两次读数做数字相减。将差值乘以 $s_b^x s_{jb}^w$，即可在跨块累加之前恢复尺度，从而得到输出分量 $j$。量化读出仿真使用 BF16 输入与权重，并采用 FP32 累加。

### 2. 读出量化与范围校准

对于投影 $p$，令 $n$ 表示 ADC 位深，$h_p$ 表示其读出范围的上限。我们对每个归一化部分和 $v \in \{\tilde{P}_{jb}, \tilde{N}_{jb}\}$ 分别施加均匀量化：

$$
\Delta_p = \frac{h_p}{2^n - 1}, \qquad Q_n(v; h_p) = \Delta_p \, \mathrm{round}\!\left(\frac{\mathrm{clip}(v, 0, h_p)}{\Delta_p}\right). \tag{3}
$$

此处 $\Delta_p$ 为量化步长。全范围读出对每个投影均使用 $h_p = W = 120$。对于校准读出，我们将 $h_p$ 设为该投影在未量化前向传播中、跨越所有校准位置、输出行、输入块与两个时隙的最大归一化读数。

对于短文本评估与 16 步贪心生成，我们从原始 WikiText-2 测试集中按等间隔抽取 16 篇文章。我们从每篇文章中取 40 个 token（不添加特殊 token），并使用每段摘录的前 39 个输入位置进行校准，共计 624 个位置。校准文章与评估文章互不重叠。

对于完整测试集、下游基准、应用示例与光链路噪声仿真，我们在原始 WikiText-2 验证集的前四个连续窗口上进行校准。每个窗口包含 1,024 个输入位置，共计 4,096 个位置。我们将所得的读出范围固定用于后续所有评估。Supplementary Note 1、Supplementary Fig. S1 与 Supplementary Data 1 报告了各投影的范围与误差。

### 3. 语言建模与下游评估

我们在 WikiText-2 上评估语言建模。在 $N$ 个预测位置上，我们将 top-1 下一 token 一致率定义为

$$
\mathcal{A} = \frac{1}{N} \sum_{i=1}^{N} \mathbf{1}\!\left[\arg\max_v \hat{p}_i(v) = \arg\max_v p_i(v)\right], \tag{4}
$$

其中 $\hat{p}_i(v)$ 与 $p_i(v)$ 分别为混合仿真与数字参考在位置 $i$ 给定相同上下文时赋予 token $v$ 的概率。对于短文本评估，我们使用另一组 16 段各含 40 个 token 的摘录，共 624 个预测位置，并以数字 FP32 模型作为参考。对于自回归生成，我们使用每段摘录的前 24 个 token 作为提示，贪心生成 16 个 token，并统计与参考完全一致的续写数量。

我们在完整 WikiText-2 测试集上计算困惑度，方法是对全部 299,077 个目标 token 的平均负对数似然取指数。数字 BF16 模型作为完整测试集与下游基准的参考。对于 MMLU，我们根据选项 token 的预测概率选择答案，并对所有问题等权处理。对于 TruthfulQA，我们使用候选答案的累积对数似然计算 MC1 准确率，以及分配给真实答案的归一化概率质量（MC2）。对于 GSM8K，若最终数值与标准答案完全一致，则将答案判定为正确。条目级一致率是指在 MMLU 或 TruthfulQA MC1 上仿真与参考选择同一选项、或在 GSM8K 上返回同一数值答案的问题所占比例。Supplementary Note 1 与 Supplementary Table S1 详述了评估设置。

### 4. 路线规划与科学数据分析

我们在 CPU 上以校准的 12 位读出、关闭思考模式并采用贪心解码的方式仿真了全部应用示例。对于科学数据任务，我们向数字 BF16 参考与混合模型提供相同的输入 token，并逐 token 比较其输出序列，直至首个终止 token。我们在外部软件中执行所生成的程序，并独立验证其结果（Supplementary Note 3、Supplementary Table S3 与 Supplementary Code 1）。路线规划。我们将六节点道路网络表示为以行程时间为边权的无向图。对于每组道路条件，我们通过深度优先搜索枚举从 A 到 F 的所有简单路径，并累加边时间，以验证模型返回的路线与用时。

荧光显微。我们使用 BBBC006v1 中 A02 孔第一个视野的最佳焦平面（z16），图像尺寸为 520 × 696 像素。我们将每个像素的坐标及原始细胞核与肌动蛋白荧光强度存入 SQLite 表。两条查询均要求细胞核强度至少为 400。一条筛选肌动蛋白强度低于 800 的像素，另一条筛选强度不低于 800 的像素。我们将每个返回坐标与直接对原始图像施加阈值的结果进行核对。

旋翼声音分析。我们对 48 kHz 录音的两个声道取平均，并将结果降采样至 600 Hz。我们使用 2 s Hann 窗、95% 重叠与 2,048 点快速傅里叶变换估计功率谱密度。对于每个窗，我们将生成的 Python 函数返回的频率与在 60–110 Hz 频段内独立搜索最大功率的结果进行比较。

### 5. 光链路与读出噪声模型

我们假设各波长发射功率相等、光电探测为线性、信道间串扰可忽略，且接收机对光学拍频项进行滤波。为计入两级 MZI 的有限消光比，我们定义归一化激活与权重幅度分别为 $a_d = |x_d|/s_b^x$ 与 $\bar{w}_{jd} = |w_{jd}|/s_{jb}^w$。二值掩码在输入与权重同号时取 $m_{jd} = 1$，否则取 0，其中零归为非负。MZI 的强度透射率以及两个时隙中的归一化光学部分和由下式给出：

$$
T(z) = \epsilon + (1 - \epsilon) z, \qquad \epsilon = 10^{-\mathrm{ER}/10},
$$

$$
v_{jb}^{(+)} = \sum_{d \in \mathcal{I}_b} T(a_d)\, T\!\left(\bar{w}_{jd}\, m_{jd}\right), \tag{5}
$$

$$
v_{jb}^{(-)} = \sum_{d \in \mathcal{I}_b} T(a_d)\, T\!\left(\bar{w}_{jd}\, (1 - m_{jd})\right).
$$

此处 ER 为以分贝表示的消光比。求和遍历全部 $W$ 个波长通道，并计入经由非激活通道与零填充通道的残余透射。令 $P_{\mathrm{tot}}$ 表示分束前的总发射功率，$L_{\mathrm{ex}}$ 表示超出理想分束的光损耗。在单位透射率下，单个波长在每个分支探测器、每个时隙中产生的平均光电子数 $N_0$，以及由接收机噪声引起的等效电子计数标准差 $\sigma_{\mathrm{rx}}$，分别为

$$
N_0 = \frac{\eta_{\mathrm{qe}}\, P_{\mathrm{tot}}\, \lambda\, \tau_{\mathrm{int}}}{C W h c}\, 10^{-L_{\mathrm{ex}}/10}, \qquad \sigma_{\mathrm{rx}} = \frac{i_{\mathrm{in}}}{q}\sqrt{\frac{\tau_{\mathrm{int}}}{2}}. \tag{6}
$$

此处 $\eta_{\mathrm{qe}}$ 为探测器量子效率，$\lambda$ 为代表性波长，$\tau_{\mathrm{int}}$ 为每时隙的积分时间，$i_{\mathrm{in}}$ 为接收机输入端白电流噪声的单边幅度谱密度。常数 $h$、$c$ 与 $q$ 分别表示普朗克常数、真空光速与元电荷。

我们将泊松散粒噪声近似为高斯分布，并将其方差加到接收机噪声方差上。对于任一时隙中的归一化光学部分和 $v \in \{v_{jb}^{(+)}, v_{jb}^{(-)}\}$，含噪归一化读数为

$$
\tilde{v} = v + \sqrt{\frac{v}{N_0} + \left(\frac{\sigma_{\mathrm{rx}}}{N_0}\right)^2}\, \xi, \qquad \xi \sim \mathcal{N}(0, 1). \tag{7}
$$

我们为两个时隙抽取独立的噪声样本，并在不同分支数与发射功率的配对仿真中复用同一组标准化样本。我们使用式 (3) 以及基于 WikiText-2 验证集校准的投影范围，将含噪读数量化为 12 位。每个探测器 25 与 250 MS/s 的读出速率分别对应 20 与 2 ns 的积分时间。我们假设两种速率下输入端白电流噪声的单边幅度谱密度相同。Supplementary Note 4 以及 Supplementary Tables S4 与 S5 给出了光链路参数与仿真设置。

### 6. 调度与解码速度估计

我们对 Qwen3-0.6B 以及 Qwen2.5 的 1.5B、3B 与 7B 变体建模单序列自回归解码。对于投影 $p$ 中维度为 $m_p \times k_p$ 的权重矩阵，我们使用下式计算所有前馈投影的块数 $R_p$ 与几何利用率 $\eta$：

$$
R_p = \left\lceil \frac{m_p}{C} \right\rceil \left\lceil \frac{k_p}{W} \right\rceil, \qquad \eta = \frac{\sum_p m_p k_p}{C W \sum_p R_p}. \tag{8}
$$

每个块需要两个读出时隙。几何利用率是有效权重数与所有块中全部可用权重位置数之比。即使某个位置在其中一个时隙中被掩码，它仍计入总数。我们用每元素 16 位（2 字节）表示激活与权重。每组输出行共享一次激活向量传输。两个时隙复用相同的操作数，且每块芯片生成自己的符号掩码。在有效阵列输入带宽 $B$ 下，投影 $p$ 的输入流量为 $D_p$，而用尽可用带宽所需的每探测器最小读出速率为 $f_{s,\mathrm{req}}$。我们按如下方式计算这些量：

$$
D_p = 2 m_p k_p + 2 k_p \left\lceil \frac{m_p}{C} \right\rceil, \qquad f_{s,\mathrm{req}} = \max_p \frac{2 B R_p}{D_p}. \tag{9}
$$

输入量 $D_p$ 仅计入权重与激活的有效载荷字节，不含填充、协议开销以及输出的返回流量。

令 $f_s$ 表示每探测器读出速率。假设在每个投影内数据传输与光计算完全重叠，我们计算每 token 的总前馈投影时间 $t_{\mathrm{proj}}$、每 token 的解码延迟 $t_{\mathrm{token}}$ 与解码速率 $S$：

$$
t_{\mathrm{proj}} = \sum_p \max\!\left(\frac{D_p}{B}, \frac{2 R_p}{f_s}\right), \qquad t_{\mathrm{token}} = t_{\mathrm{proj}} + t_{\mathrm{other}}, \qquad S = \frac{1}{t_{\mathrm{token}}}. \tag{10}
$$

此处 $t_{\mathrm{other}}$ 计入前馈线性投影之外、无法被重叠所隐藏的时间，包括计算、内存访问、光电转换与同步。所有估计均采用批大小为 1，且不含预填充（prefill）。图 4a 假设每探测器 25 MS/s。图 4c 假设速率至少与式 (9) 中的最小值一样高。两者均对剩余操作采用每 token 5 ms。图 5d 与图 5e 中的估计假设每探测器 250 MS/s。图 5e 中的两个估计对剩余操作分别采用每 token 1 ms 与 0.5 ms。

我们在相同 MZI 预算下，计算了独立调制与共享激活调制所支持的最大并行输出行数。两种设计均在每个行组内复用输入，并具有相同的每分支光功率、每探测器读出速率与有效输入带宽。Supplementary Note 5 与 Supplementary Tables S6–S8 给出了映射参数，以及阵列配置、输入带宽与数字后端延迟预算的依据。

## 注

在准备本稿件期间，我们注意到两项相关研究。Wang 等人 [40] 采用硬件–软件协同设计，将 LLM 推理分布到四块光电计算卡上。Hu 等人 [41] 将矩阵–向量乘法中对误差敏感的部分分配给图形处理器，其余计算则交给 4 位光子处理器。

## 致谢

本工作得到国家重点研发计划（2022YFA1404904）与国家自然科学基金（批准号 12674381、12234004 与 12404355）的支持。

## 利益冲突

作者声明不存在利益冲突。

## 数据可用性声明

支持本研究结论的数据可应合理请求向通讯作者获取。

---

> **译者校勘注**：式 (6) 中 $\sigma_{\mathrm{rx}}$ 的排布在 PDF 文本层中被打乱，译文中按量纲与上下文还原为 $(i_{\mathrm{in}}/q)\sqrt{\tau_{\mathrm{int}}/2}$。

## 参考文献

[1] M. Ahn et al. Do As I Can, Not As I Say: Grounding Language in Robotic Affordances. arXiv:2204.01691 (2022).

[2] J. Gottweis et al. Accelerating scientific discovery with Co-Scientist. Nature 655, 487–496 (2026).

[3] A. Brohan et al. RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control. arXiv:2307.15818 (2023).

[4] S. Bubeck et al. Sparks of Artificial General Intelligence: Early Experiments with GPT-4. arXiv:2303.12712 (2023).

[5] R. Pope et al. Efficiently Scaling Transformer Inference. arXiv:2211.05102 (2022).

[6] A. Gholami et al. AI and Memory Wall. arXiv:2403.14123 (2024).

[7] Z. Xu et al. Large-scale photonic chiplet Taichi empowers 160-TOPS/W artificial general intelligence. Science 384, 202–209 (2024).

[8] R. A. Heinz, J. O. Artman and S. H. Lee. Matrix multiplication by optical methods. Applied Optics 9, 2161–2168 (1970).

[9] X. Xu et al. 11 TOPS photonic convolutional accelerator for optical neural networks. Nature 589, 44–51 (2021).

[10] A. N. Tait et al. Broadcast and Weight: An Integrated Network For Scalable Photonic Spike Processing. Journal of Lightwave Technology 32, 4029–4041 (2014).

[11] A. N. Tait et al. Neuromorphic photonic networks using silicon photonic weight banks. Scientific Reports 7, 7430 (2017).

[12] H. Zhu et al. Lightening-Transformer: A Dynamically-Operated Optically-Interconnected Photonic Transformer Accelerator. HPCA, 686–703 (2024).

[13] S. Hua et al. An integrated large-scale photonic accelerator with ultralow latency. Nature 640, 361–367 (2025).

[14] J. Feldmann et al. Parallel convolutional processing using an integrated photonic tensor core. Nature 589, 52–58 (2021).

[15] Y. Shen et al. Deep learning with coherent nanophotonic circuits. Nature Photonics 11, 441–446 (2017).

[16] S. R. Ahmed et al. Universal photonic artificial intelligence acceleration. Nature 640, 368– 374 (2025).

[17] T. Wang et al. An optical neural network using less than 1 photon per multiplication. Nature Communications 13, 123 (2022).

[18] L. Meyer et al. Deep neural network inference on an integrated, reconfigurable photonic tensor processor. Nature Communications 17, 3396 (2026).

[19] M. J. Rasch et al. Hardware-aware training for large-scale and diverse deep learning inference workloads using in-memory computing-based accelerators. Nature Communications 14, 5282 (2023).

[20] H. Zhang et al. LLMCompass: Enabling Efficient Hardware Design for Large Language Model Inference. ISCA, 1080–1096 (2024).

[21] Z. Yin et al. LightWeave: A Unified Physics-to-Workload Infrastructure for Photonics- Empowered AI Systems at Scale. arXiv:2612.19758 (2026).

[22] A. Yang et al. Qwen3 Technical Report. arXiv:2505.09388 (2025).

[23] Qwen et al. Qwen2.5 Technical Report. arXiv:2412.15115 (2024).

[24] A. Vaswani et al. Attention Is All You Need. arXiv:1706.03762 (2017).

[25] Y. Ren et al. Scalable native signed optical computing enabled by dual-wavelength incoherent multiplexing. arXiv:2605.20864 (2026).

[26] S. Merity et al. Pointer Sentinel Mixture Models. arXiv:1609.07843 (2016).

[27] D. Hendrycks et al. Measuring Massive Multitask Language Understanding. arXiv:2009.03300 (2020).

[28] S. Lin, J. Hilton and O. Evans. TruthfulQA: Measuring How Models Mimic Human Falsehoods. ACL, 3214–3252 (2022).

[29]K. Cobbe et al. Training Verifiers to Solve Math Word Problems. arXiv:2110.14168 (2021).

[30] S. B. Khatau et al. A perinuclear actin cap regulates nuclear shape. PNAS 106, 19017– 19022 (2009).

[31] D. Purushothaman et al. The transcription factor PREP1(PKNOX1) regulates nuclear stiffness, the expression of LINC complex proteins and mechanotransduction. Communications Biology 5, 456 (2022).

[32] V. Ljosa, K. L. Sokolnicki and A. E. Carpenter. Annotated high-throughput microscopy image sets for validation. Nature Methods 9, 637 (2012).

[33] Broad Bioimage Benchmark Collection. BBBC006v1. Human U2OS cells (out of focus).

[34] S. Maurice et al. In situ recording of Mars soundscape. Nature 605, 653–658 (2022).

[35] R. D. Lorenz et al. The sounds of a helicopter on Mars. Planetary and Space Science 230, 105684 (2023).

[36] NASA/JPL-Caltech. Listen to NASA’s Ingenuity Mars Helicopter in Flight. Audio recording (2021).

[37] NASA/JPL. NASA’s Perseverance Captures Video, Audio of Fourth Ingenuity Flight. Audio processing notes (2021).

[38] A. N. Tait. Quantifying Power in Silicon Photonic Neural Networks. Physical Review Applied 17, 054029 (2022).

[39] Pie. Workloads and controls and Qwen benchmarks. Qwen3-0.6B, BF16, raw-512-256, single GPU. A100 SXM d9c9582b6, RTX 4090 e8aeca437, B200 0d857cda6.

[40] Z. Wang et al. Photonic Computing for General Tasks. arXiv:2612.01918 (2026).

[41] F. Hu et al. Photonic-electronic heterogeneous computing server for mixed-precision AI inference. arXiv:2612.21386 (2026).
