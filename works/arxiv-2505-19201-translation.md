---
sourceUrl: "https://arxiv.org/html/2505.19201v3"
sourceTitle: "DREAM: Drafting with Refined Target Features and Entropy-Adaptive Cross-Attention Fusion for Multimodal Speculative Decoding"
title: "DREAM：通过精炼目标特征和熵自适应交叉注意力融合实现多模态推测解码"
description: "一个专为视觉-语言模型设计的推测解码框架，通过交叉注意力机制、熵自适应特征选择和视觉压缩实现高达 3.6 倍的推理加速"
author: "Yunhai Hu, Tianhua Xia 等"
date: "2025-05-25"
arxivId: "2505.19201"
language: "zh-CN"
translatedFrom: "en"
sourceFigureCount: 2
pipelineRunId: "20260824-210747"
pipelineSource: "translate/arxiv-2505-19201/works-ready/arxiv-2505-19201-translation.md"
---

# DREAM：通过精炼目标特征和熵自适应交叉注意力融合实现多模态推测解码

Yunhai Hu, Tianhua Xia, Zining Liu, Rahul Raman, Xingyu Liu, Bo Bao, Eric Sather, Vithursan Thangarasa, Sai Qian Zhang

*Courant Institute of Mathematical Sciences, New York University; Tandon School of Engineering, New York University; University of Pennsylvania; Cerebras Systems Inc.*

## 摘要

推测解码（Speculative Decoding, SD）已成为加速大型语言模型（Large Language Models, LLMs）自回归生成的有力方法，但其在视觉-语言模型（Vision-Language Models, VLMs）中的应用仍然探索不足。本文提出 DREAM，一个专为 VLM 定制的新型推测解码框架，包含三大核心创新：（1）基于交叉注意力（cross-attention）的机制，将目标模型的中间特征注入草稿模型以改善对齐；（2）基于注意力熵（attention entropy）的自适应中间特征选择，用于指导草稿模型的高效训练；（3）视觉 token 压缩以降低草稿模型延迟。DREAM 实现了高效、准确的并行多模态解码，显著提升了吞吐量。在包括 LLaVA、Pixtral、SmolVLM 和 Gemma3 在内的多种主流 VLM 上的实验表明，相比传统解码方法可实现高达 3.6× 的加速，并且在广泛的多模态基准测试中，无论是推理吞吐量还是推测草稿接受长度都显著优于先前的 SD 基线方法。代码已公开：[https://github.com/SAI-Lab-NYU/DREAM.git](https://github.com/SAI-Lab-NYU/DREAM.git)。

## 1 引言

大型语言模型在各类任务中展现出令人印象深刻的性能，但其推理速度仍然受限于标准的自回归过程，该过程包括预填充（prefilling）和解码（decoding）两个阶段。为克服这一限制，推测解码 [^48] [^5] [^19] 通过将自回归过程分为低成本的草稿阶段和并行验证阶段来加速，使得多个草稿 token 可以在目标 LLM 的单次前向传播中得到验证。这种方法通过接受和拒绝机制在保持目标模型输出质量的同时加速了解码阶段。

虽然研究者已广泛开发这些技术用于加速纯文本 LLM 的推理 [^25] [^24] [^26] [^4] [^2] [^55] [^61] [^40] [^6] [^50] [^15]，但将 SD 集成到多模态语言模型（Multimodal LMs, MLLM）[^20] [^43]，特别是视觉-语言模型 [^10] 中的工作仍然有限。VLM 与纯文本模型的不同之处在于，它们需要无缝整合视觉和文本信息。这一整合过程通常分为两个阶段：首先从图像中提取有意义的表示，然后应用语言推理能力生成合适的响应。例如，在 LLaVA [^29] 中，图像通过 24 层自注意力和前馈层进行转换，然后投影到文本空间并使用文本模型主干与文本嵌入融合。这一过程的有效性在很大程度上取决于模型跨模态维持连贯表示的能力，这对加速技术提出了独特的挑战。

本文提出 DREAM（Drafting with Refined Target Features and Entropy-Adaptive Cross-Attention Fusion for Multimodal Speculative Decoding）。具体而言，DREAM 采用专门的交叉注意力机制来增强视觉和文本特征之间的交互，确保即使在草稿生成阶段也能充分捕获目标模型中的关键信息。DREAM 的另一项关键创新在于其对中间层表示的选择性使用，这些表示封装了来自两种模态的最具信息量的特征，从而高准确度地监督草稿模型。最后，DREAM 引入了由目标模型中间特征指导的草稿模型视觉输入压缩方案，在不牺牲准确性的情况下大幅降低处理延迟。

我们在多种主流 VLM 上评估了 DREAM，包括 LLaVA-v1.6-Vicuna-7B/13B [^29]、SmolVLM-2B [^38]、Pixtral-12B [^1] 和 Gemma3-12B [^3]，涵盖多个多模态任务。我们的广泛实验表明，DREAM 在各种多模态应用中（如表格结构识别、交互式分割、动物关键点检测和图表问答）都显著优于成熟的 SD 方法，同时在各类任务中持续保持高接受率。我们的主要贡献总结如下：
- 评估结果表明，这三种策略使 DREAM 在一系列 VLM 和任务上相比传统解码方法实现了高达 $3.6\times$ 的延迟降低，优于现有的推测解码方法。

## 2 背景与相关工作

### 2.1 推测解码

![Refer to caption](imgs/img-001-intro1.png)

图 1：(a) 标准 VLM。(b) DREAM 概览。

推测解码 [^48] 已被证明能有效缓解语言模型推理中的顺序瓶颈。它分为两个阶段运行：轻量级草稿模型快速生成一系列候选 token，然后由更准确的目标模型并行验证。具体而言，草稿模型生成 token $d_{1},d_{2},\dots,d_{\gamma}$，其中 $\gamma$ 是预定义的 token 数量。这些候选由目标模型并行验证但按顺序接受。具体来说，草稿 token $d_{i}$ 以概率 $\min(1,P_{\text{target}}(d_{i})/P_{\text{draft}}(d_{i}))$ 被接受，其中 $P_{\text{draft}}$ 和 $P_{\text{target}}$ 分别是草稿模型和目标模型分配的概率。否则，该 token 被拒绝。这种接受规则与各种采样温度兼容。如果在 $d_{i}$ 处发生拒绝，则从 $d_{i}$ 开始的所有后续草稿 token 都被丢弃，目标模型的 token $t_{i}$ 被草稿模型用于继续生成。如果所有 token 都被接受，草稿模型继续生成下一批。

在此基础上，研究人员提出了一系列技术来提升草稿-验证过程的效率。对于草稿生成，已经开发了各种方法来消除或改进草稿模型。Medusa [^4] 在目标模型本身上引入轻量级解码头，消除了对独立草稿器的需求。自推测技术包括层跳过 [^14] [^61] [^8] [^28] [^32] [^56]，通过选择性处理更少的 transformer 层来加速草稿生成。其他策略利用 token 蒸馏 [^64]、N-gram 预测 [^42] [^49] [^34] 和检索增强草稿 [^57] [^13] [^54] 来在最小化计算开销的同时提高草稿质量。基于树的验证方法 [^40] [^52] [^6] [^47] [^4] 支持对多个完成路径的并行探索，相比传统的线性验证大幅提升了吞吐量。EAGLE [^25] 引入了基于特征的不确定性估计用于树构建，而 EAGLE-2 [^24] 通过动态上下文感知树进一步改进了这一点。受数值优化启发的方法包括 Jacobi 迭代 [^45] 和 Lookahead 解码 [^9]，它们将自回归生成重新表述为并行优化问题。对于生产部署，各种框架提升了系统级效率。TRIFORCE [^50] 采用层次化推测解码结合稀疏 KV 缓存来支持超过 100,000 个 token 的超长序列。并行调度方法 [^41] [^33] 使草稿生成能够与目标验证并发运行，而像 Dovetail [^62] 这样的异构计算解决方案则在 CPU/GPU 资源间优化分配模型。

虽然上述技术专注于纯语言模型的 SD，但在 MLLM 中对 SD 的探索仍然有限。在语音合成领域，VADUSA [^20] 应用 SD 来加速文本转语音系统的推理，同时提高合成质量。基于 SD 的原理，[^43] 的作者提出了一种多 token 预测机制，显著提升了语音生成的推理效率。在 VLM 背景下，[^10] 将推测解码应用于 LLaVA-7B 模型，在内存受限条件下通过使用轻量级的纯语言草稿模型实现了高达 $2.37\times$ 的加速。IbED [^18] 提出了一种批内集成草稿（In-batch Ensemble Drafting）策略，在批次级别采用集成技术而无需引入额外的模型参数。相比之下，DREAM 引入了新颖的交叉注意力机制和自适应中间特征选择来增强草稿模型训练，从而实现了显著的延迟降低。

### 2.2 视觉-语言模型与计算分析

图 2：VLM 处理纯文本（Txt）和多模态（Img+Txt）输入的计算成本。

视觉-语言模型旨在联合处理视觉和文本输入，使机器能够解释和生成结合两种模态的内容。如图 1 (a) 所示，典型的 VLM 主要由视觉编码器和语言模型组成。输入图像首先由视觉编码器处理以生成视觉 token，然后与文本 token 拼接。这些组合的 token 被传递给语言模型，后者生成最终的文本输出。已经开发了多种 VLM [^23] [^22]。LLaVA [^31]、InstructBLIP [^7] 和 Pixtral [^1] 等最近的工作旨在通过更好地将 VLM 与人类偏好对齐来增强其零样本能力。虽然大模型规模带来了显著的性能改进，但其计算复杂性和存储需求限制了它们在资源受限设备上的部署。像 TinyGPT-V [^59] 和 TinyLLaVA [^63] 这样的轻量级 VLM 探索了小规模模型的潜力，专注于开发高效的 VLM 架构。SmolVLM [^38] 的最新发展引入了一系列参数范围从 256M 到 2B 的紧凑型 VLM，在保持较小模型规模的同时实现了卓越的性能。

为了量化 VLM 中视觉输入处理引入的计算成本，我们分析了各种模型所需的浮点运算（FLOPs），包括 LLaVA-v1.6-Vicuna-7B [^31]、LLaVA-v1.6-Vicuna-7B、Pixtral-12B [^1]、SmolVLM-2B [^38] 和 Gemma3-12B [^11] 在 ScienceQA 数据集上的表现。我们选择了一个典型样本，包含 $480\times 300$ 图像、166 个 token 的提示，并使用模型生成 500 个 token，代表数据集中的平均情况。FLOPs 使用 PyTorch Profiler 测量。图 2 比较了每个模型在处理纯文本（Txt）与多模态（Img+Txt）输入时的 TFLOPs，显示在包含视觉数据时计算量平均增加 $2.1\times$，突显了对更高效视觉处理方法的需求。

### 2.3 中间特征蒸馏

中间特征蒸馏（Intermediate Feature Distillation, IFD）通过不仅使学生模型与教师的最终输出对齐，还与其中间表示对齐，来增强传统的知识蒸馏。FitNets [^44] 引入了使用中间提示（hints）的想法，表明通过轻量级适配器投影选定的教师层可以改进紧凑的学生模型。后续方法通过识别高相似度层 [^60]、使用基于注意力的加权 [^27] 或动态选择任务相关特征（如 TED [^27]）来改进这一点。CoDIR [^51] 进一步引入对比损失以实现更紧密的特征对齐。在多模态背景下，OLA-VLM [^16] 和 VLsI [^17] 将这些想法应用于将视觉嵌入蒸馏到语言表示中。最近，Skean 等人 [^46] 提出使用信息压缩、几何可分性和鲁棒性来评估每层表示，表明中间层特征在多种任务中往往优于最终层特征，揭示了信息丰富性和任务相关性之间的非单调权衡。

## 3 方法

图 1 (b) 提供了 DREAM 的概览，其中草稿模型接收文本输入以及下采样的视觉输入以加速输出生成。此外，中间特征被自适应选择以更好地指导草稿模型的训练。图 3 展示了 DREAM 的详细训练和推理方案。具体而言，设 $M_{ta}$ 和 $M_{da}$ 分别表示目标模型和草稿模型，分别具有 $L$ 和 $M$ 个 transformer 块。设 $t_{n}$ 和 $d_{n}$ 表示 $M_{ta}$ 和 $M_{da}$ 生成的第 $n$ 个 token。对于 $M_{ta}$，假设文本提示由 $q$ 个 token 组成，视觉输入由 $v$ 个 token 组成。我们使用 $s_{n}^{j-1}$ 和 $e_{n}^{j-1}$ 分别表示 $M_{ta}$ 和 $M_{da}$ 在第 $j$ 层的第 $n$ 个中间特征 token。

图 3 (b) 突出了 DREAM 的推理过程。设 $r$ 表示下采样因子，$q$ 和 $v$ 表示提示和视觉 token 的数量。如图 3 (b) 所示，目标模型处理所有 $q+v$ 个输入特征向量 $(s^{0}_{1},\ldots,s^{0}_{q+v})$。相比之下，应用我们的下采样方法后，草稿模型仅处理 $q+\lfloor v/r\rceil$ 个 token，大幅降低了计算负载并提高了草稿模型的解码速度，如第 2.2 节所述。接下来，我们描述 DREAM 的交叉注意力架构（第 3.1 节），然后是用于训练草稿模型的自适应中间特征选择策略（第 3.2 节）。最后，我们介绍用于加速草稿模型的视觉 token 压缩方法（第 3.3 节）。

![Refer to caption](imgs/img-002-pica_overall.png)

图 3：(a) 展示了 DREAM 的训练范式，而 (b) 和 (c) 描绘了其推理工作流程。为简单起见，(b) 和 (c) 中未显示树解码。

### 3.1 用于高效知识注入的交叉注意力机制

为了更有效地从目标模型迁移知识并增强草稿模型的性能，我们引入交叉注意力机制将目标模型的特征融合到草稿模型中。这种机制自然地与双模型设置对齐，使用草稿模型新生成的 token 嵌入作为查询来高效检索缓存的目标特征。这个轻量级注意力层将远程多模态上下文集成到解码过程中。注意力权重充当软门控，实现对精炼的目标视觉和文本线索的自适应选择。关键的是，与 EAGLE 系列方法 [^25] [^24] 不同——后者将草稿 token 嵌入与预计算的目标特征拼接并联合处理——DREAM 采用了更结构化的融合策略。虽然 EAGLE 的拼接方法对纯文本任务有效，但在多模态设置中往往会削弱结构化的视觉表示。相比之下，我们的交叉注意力机制自适应地检索相关的视觉和文本线索，保持了多模态信息的完整性。这导致了更有效的知识迁移和改进的草稿模型性能，如第 4.2 节的评估结果所示。

如图 3 (b) 所示，在初始解码阶段，文本和视觉提示 token $t_{1},\ldots,t_{n}$ 首先被输入到目标模型，然后目标模型开始生成下一个 token $t_{n+1}$，其中 $n=q+v$。草稿模型 $M_{da}$ 随后预测第 $(n+2)$ 个 token，记作 $d_{n+2}$。为了更好地帮助草稿 token 生成，来自目标模型 $M_{ta}$ 的缓存最后层特征（记作 $S^{L}=(s^{L}_{1},s^{L}_{2},\dots,s^{L}_{n})$）和来自草稿模型 $M_{da}$ 的中间特征（记作 $E^{j}=(e^{j}_{1},e^{j}_{2},\dots,e^{j}_{n^{\prime}})$，其中 $n^{\prime}=q+\lfloor\frac{v}{r}\rceil+1$）使用交叉注意力机制集成。在这种设置中，$E^{j}$ 用作查询，而 $S^{L}$ 提供键和值。设 $z$ 表示查询和键的维度，交叉注意力计算如下：

$$
\small Q=E^{j}W_{Q},\hskip 9.24994ptK=S^{L}W_{K},\hskip 9.24994ptV=S^{L}W_{V},\hskip 9.24994ptF=\operatorname{softmax}\left(\frac{QK^{\top}}{\sqrt{z}}\right)V
$$

其中 $W_{Q},W_{K},W_{V}$ 表示草稿模型中的权重矩阵。融合特征 $F$ 替换原始的第一层特征并通过后续的解码块传播。为简单起见，本示例假设单个注意力头。在生成第一个 token $d_{n+2}$ 后，草稿模型在目标模型先前验证的特征和其自身的最后层特征上利用交叉注意力。具体而言，我们将目标特征 $S=(s^{L}_{1},s^{L}_{2},\dots,s^{L}_{n})$ 与最新的草稿特征 $e^{M}_{n^{\prime}}$ 拼接，形成键值集 $S=(s^{L}_{1},s^{L}_{2},\dots,s^{L}_{n},e^{M}_{n^{\prime}})$ 以生成下一个草稿 token $d_{n+3}$，如图 3 (c) 所述。

此外，我们采用 EAGLE-2 [^24] 中引入的 top-$k$ 重排序逻辑和树掩码策略。具体而言，我们使用新生成的第一层草稿标签特征，并执行基于树的宽度为 $k$ 的扩展来构建候选特征集 $E=(e^{1}_{n^{\prime}+1},\dots,e^{1}_{n^{\prime}+k})$。然后应用树掩码来过滤不相关的标签，得到最终表示 $E_{tree}=(e^{M}_{n^{\prime}+1},\dots,e^{M}_{n^{\prime}+k})$，用于同时生成 $k$ 个新的草稿 token。这种方法实现了高效的并行解码，同样的树掩码也在验证期间被利用以减少计算开销。补充材料中提供了关于树的更多细节。

### 3.2 用于草稿训练的自适应中间特征选择

在本节中，我们详细介绍草稿模型的训练策略。为了帮助草稿模型有效学习目标模型 $M_{ta}$ 的行为，我们利用目标模型的中间层特征作为监督信号。为使这些特征能够有效指导草稿模型 $M_{da}$ 的训练，它们必须满足两个关键标准：它们能够提供关键信息并捕获丰富的语义内容，并且它们应该是本质的，在 token 间表现出低变异性，以在草稿模型中实现更快、更稳定的学习。如第 2.3 节所讨论的，具有低 token 级注意力熵的中间特征非常适合蒸馏，因为它们专注于显著内容并提供稳定的指导。DREAM 实现了一种简单而有效的机制，从目标模型的每一层选择此类特征来指导草稿模型的高效训练，如图 3 (a) 所示。对于第 $l$ 个解码块，其输入 token 和输出 token 分别表示为 $S^{\ell-1}=\bigl(s_{1}^{\ell-1},s_{2}^{\ell-1},\dots,s_{n}^{\ell-1}\bigr)$ 和 $S^{\ell}=\bigl(s_{1}^{\ell},s_{2}^{\ell},\dots,s_{n}^{\ell}\bigr)$。设与第 $l$ 层相关的注意力矩阵 $A_{\ell}$ 为 $A_{\ell}=\operatorname{softmax}(\frac{Q_{\ell}K_{\ell}^{\top}}{\sqrt{z}})$，其中 $Q_{\ell}=S^{\ell-1}W_{Q}$ 和 $K_{\ell}=S^{\ell-1}W_{K}$，平均注意力熵（AE）计算为：

$$
\small\text{AE}(\ell)=-\frac{1}{n}\sum_{i=1}^{n}\sum_{j=1}^{n}A_{\ell,i,j}\log A_{\ell,i,j}
$$

其中 $A_{\ell,i,j}$ 表示 $A_{\ell}$ 的第 $(i,j)$ 个元素。在实际应用中具有多个头的情况下，$\text{AE}(\ell)$ 也在所有注意力头上进行平均。在每个解码步骤 $n$ 中，我们动态选择具有最低平均熵的层 $\ell^{\star}$，定义为 $\ell^{*}=\operatorname*{arg\,min}_{\ell\in L}\left[AE(\ell)\right]$。然后，我们使用平滑 $\ell_{1}$ 损失将 $s_{i}^{\ell^{\star}}$ 的信息蒸馏到草稿模型的初始解码块中，引导草稿模型与目标模型最具信息量的中间表示对齐。这种自适应特征蒸馏策略通过最小化草稿模型第 $m$ 层的特征向量 $E^{m}=(e^{m}_{1},...,e^{m}_{n})$ 和 $S^{\ell^{*}}=(s^{\ell^{*}}_{1},...,s^{\ell^{*}}_{n})$ 之间的 $\ell_{1}$ 损失来实现性能改进，即：

$$
\small\mathcal{L}_{intermed}=\mathrm{smoothL1}\bigl(E^{m},\;S^{\ell^{*}}\bigr),
$$

其中，当 $|x-y|<1$ 时 $\mathrm{smoothL1}(x,y)$ 等于 $\dfrac{1}{2}(x-y)^{2}$，否则等于 $|x-y|-\dfrac{1}{2}$ [^12]。

#### 3.2.1 损失函数

如图 3 (a) 所示，DREAM 的损失函数由三个部分组成。首先，我们通过最小化草稿模型的最后层特征 $E^{M}=(e_{1}^{M},\dots,e_{n}^{M})$ 与目标模型的 $S^{L}=(s_{1}^{L},\dots,s_{n}^{L})$ 之间的差异，鼓励草稿模型的输出特征与目标模型紧密匹配，使用平滑 L1 损失：$\mathcal{L}_{feat}=\mathrm{smoothL1}(E^{L},S^{L})$。这将提高草稿 token 的接受率。其次，遵循第 3.2 节描述的自适应特征选择策略，我们最小化早期层特征 $E^{m}$ 与选定的中间目标特征 $S^{\ell^{\star}}$ 之间的差异。对于 DREAM，我们设置 $m=1$，得到损失：$\mathcal{L}_{intermed}=\mathrm{smoothL1}(E^{m},S^{\ell^{\star}})$。最后，为了确保草稿模型 $M_{da}$ 的 token 输出与目标模型 $M_{ta}$ 对齐，我们在它们的 softmax 输出之间应用 KL 散度损失：$\mathcal{L}_{\mathrm{KL}}=\mathrm{KL}\left(\mathrm{softmax}(D),\,\mathrm{softmax}(T)\right)$，其中 $D=(d_{1},\dots,d_{n})$ 和 $T=(t_{1},\dots,t_{n})$ 分别是草稿模型和目标模型的预测 token logits。最终，总体损失函数可以描述为：

$$
\mathcal{L}_{final}=\lambda_{feat}\,\mathcal{L}_{feat}+\lambda_{intermed}\,\mathcal{L}_{intermed}+\lambda_{KL}\,\mathcal{L}_{\mathrm{KL}},
$$

其中 $\lambda_{feat}$、$\lambda_{intermed}$ 和 $\lambda_{KL}$ 表示损失函数之间的相对重要性。

### 3.3 视觉 Token 压缩

鉴于视觉 token 的高计算成本（如第 2.2 节所讨论），DREAM 采用下采样策略来减少这一开销。一种朴素的解决方案是均匀地对视觉 token 进行下采样。然而，这种方法可能会丢弃准确的草稿模型预测所需的关键视觉信息，同时保留可以被激进压缩或移除的冗余区域。为了解决这个问题，DREAM 采用了一种简单而有效的 token 选择机制，如图 3 (b) 的视觉 token 选择块所示。具体而言，它通过对每个 token 在所有其他 token 上的注意力权重求和来计算最后层特征 $(s^{L}_{1},\ldots,s^{L}_{q+v})$ 的重要性分数，这些分数来自注意力矩阵。这些分数反映了每个 token 在最后一层对最终模型准确性的相对重要性。

在注意力分数中，我们分离出对应于视觉输入的部分，并按幅度对这个子集排序。然后，我们根据下采样比率 $r$ 记录得分最高的索引。这些索引用于对视觉 token $(s^{1}_{q+1},\ldots,s^{1}_{q+v})$ 进行下采样，选择得分最高的 token，它们被认为对最终输出至关重要。这种策略在保留最重要的视觉信息的同时显著减少了 token 数量。尽管视觉 token 下采样可能导致草稿模型准确性的轻微下降，但我们在第 4 节的评估表明，它可以有效降低推测解码延迟。
## 4 实验结果

我们在五个代表不同参数规模的视觉-语言模型上进行了实验，包括 LLaVA-v1.6-Vicuna（7B、13B）[^30]、Pixtral（12B）[^1]、SmolVLM（2B）[^38] 和 Gemma3（12B）[^53]。DREAM 在八个不同的基准测试上进行评估：MMT-Bench [^58]、SEED-Bench-2 [^21]、ScienceQA [^37]、OCRBench [^35]、ChartQA [^39] 和 MathVista [^36]。所有评估均在两种 softmax 温度设置下进行：$\text{Temp}=0$ 和 $\text{Temp}=1$。我们报告两个关键指标：(1) 相对于标准自回归生成的加速比，定义为 $t_{\mathrm{AR}}/t_{\mathrm{method}}$，其中 $t_{\mathrm{AR}}$ 是标准解码的平均每 token 墙钟时间，$t_{\mathrm{method}}$ 是各评估方法的相应时间。更大的加速比直接对应实际应用中更低的端到端延迟。(2) 平均 token 接受长度 $\tau$，表示验证模型连续接受的草稿 token 数量。更大的 $\tau$ 意味着更少的验证步骤和更高的有效解码吞吐量。我们实现了六个近期针对 VLM 的推测解码基线方法，包括 SPD [^10]、Kangaroo [^28]、Medusa [^4]、Hydra [^2] 以及 EAGLE 1 和 2 [^25] [^24]。

我们冻结目标 VLM，仅使用 LLaVA mix665k 数据集训练草稿模型，从中抽取 55,000 个训练样本，并从每个对应的评估基准数据集中抽取 1,000 个训练样本。对于没有预定义训练-测试划分的基准（MMT-Bench、SEED-Bench-2、MathVista 和 OCRBench），我们使用 train\_test\_split 进行分层随机采样（设置 random\_state=42 以确保可重复性），每个数据集选择 1,000 个训练样本和最多 3,000 个测试样本。对于已提供官方划分的 ChartQA 和 ScienceQA，我们从各自的训练集中随机采样 1,000 个训练样本。所有选定的训练样本随后通过目标模型处理，生成对话形式的真实响应。

训练使用 AdamW 优化器（$\beta_{1}=0.9$, $\beta_{2}=0.95$）进行 68,000 次迭代，学习率为 $3\times 10^{-5}$，梯度裁剪设置为 0.5。每个草稿模型由一个初始解码器块、一个中间交叉注意力块和一个最终解码器块组成。损失项 $\mathcal{L}_{\mathrm{feat}}$、$\mathcal{L}_{\mathrm{intermed}}$ 和 $\mathcal{L}_{\mathrm{KL}}$ 的权重分别设置为 0.2、0.2 和 1.0。参数规模分别为：LLaVA-v1.6-Vicuna-7B 为 0.65B，LLaVA-v1.6-Vicuna-13B 为 0.98B，Pixtral-12B 为 0.9B，SmolVLM-2B 为 0.28B，Gemma3-12B 为 0.9B。训练在两块 NVIDIA A100 80 GB GPU 上进行，批大小设置为 4。我们的训练流程采用两阶段流水线：(1) 离线校准进行特征选择，(2) 草稿模型训练。在校准阶段，我们对每个样本计算一次注意力熵，以识别最优中间层 $\ell^{*}$，并缓存这些选择以供后续训练使用。

在 DREAM 评估期间，我们按照先前工作使用批大小为 1 的推测采样。树结构配置为 $k=4$ 个子节点，深度为 6，最大草稿长度为 32 个 token。需要注意的是，表 1 中报告的平均接受 token 长度（$\tau$）可能超过深度 6，因为目标模型在所有草稿验证完成后会额外生成一个 token，从而每轮最多产生 7 个 token [^19]。保留 $75\%$ 的视觉 token。这些数值是基于初步实验选择的，以平衡激进推测与验证开销。关于这些超参数的完整敏感性分析和消融研究可在补充材料中找到。所有模型在单块 NVIDIA A100 80GB GPU 上进行评估。

所有模型均基于其官方 Hugging Face 实现。基线方法包括 Kangaroo [^28]、Medusa [^4]、EAGLE [^25] 和 EAGLE-2 [^24]，使用其公开发布的代码和默认配置执行，仅进行最小修改以支持 VLM 输入。在推理过程中，所有模型均启用 KV 缓存以确保高效的自回归解码。为确保公平比较，所有方法使用相同的数据集、训练轮数、学习率、批大小和硬件环境进行训练和评估。我们在所有运行中固定随机种子以减少性能方差，并报告三次运行的平均值。

表 1：通过加速比（S）和平均接受 token 长度（$\tau$）评估推测解码方法。

<table><tbody><tr><td></td><td></td><td colspan="2">MMT</td><td colspan="2">SEED</td><td colspan="2">ScienceQA</td><td colspan="2">OCRBench</td><td colspan="2">ChartQA</td><td colspan="2">MathVista</td><td colspan="2">平均</td></tr><tr><td>模型</td><td>方法</td><td>S</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td>S</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td>S</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td>S</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td>S</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td>S</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td>S</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td></tr><tr><td colspan="16">Temperature = 0</td></tr><tr><td rowspan="7">LLaVA-v1.6 Vicuna-7B</td><td>SPD <sup><a href="#fn:10">10</a></sup></td><td>1.10</td><td>1.88</td><td>0.81</td><td>1.17</td><td>1.08</td><td>1.87</td><td>0.89</td><td>1.25</td><td>0.91</td><td>1.24</td><td>1.06</td><td>1.76</td><td>0.97</td><td>1.53</td></tr><tr><td>Kangaroo <sup><a href="#fn:28">28</a></sup></td><td>1.32</td><td>2.11</td><td>1.33</td><td>2.12</td><td>1.31</td><td>2.09</td><td>1.17</td><td>1.89</td><td>1.18</td><td>1.98</td><td>1.15</td><td>1.86</td><td>1.24</td><td>2.01</td></tr><tr><td>Medusa <sup><a href="#fn:4">4</a></sup></td><td>1.58</td><td>2.88</td><td>1.59</td><td>3.01</td><td>1.44</td><td>2.77</td><td>1.22</td><td>2.33</td><td>1.25</td><td>2.41</td><td>1.22</td><td>2.34</td><td>1.38</td><td>2.62</td></tr><tr><td>Hydra <sup><a href="#fn:2">2</a></sup></td><td>1.78</td><td>3.86</td><td>1.72</td><td>3.88</td><td>1.68</td><td>3.79</td><td>1.41</td><td>3.21</td><td>1.35</td><td>3.11</td><td>1.42</td><td>3.25</td><td>1.56</td><td>3.52</td></tr><tr><td>EAGLE <sup><a href="#fn:25">25</a></sup></td><td>2.10</td><td>5.04</td><td>2.09</td><td>5.01</td><td>1.98</td><td>4.88</td><td>1.72</td><td>4.13</td><td>1.56</td><td>3.98</td><td>1.78</td><td>4.25</td><td>1.87</td><td>4.55</td></tr><tr><td>EAGLE-2 <sup><a href="#fn:24">24</a></sup></td><td>2.31</td><td>5.48</td><td>2.31</td><td>5.61</td><td>2.15</td><td>5.22</td><td>1.92</td><td>4.88</td><td>1.77</td><td>4.22</td><td>1.87</td><td>4.67</td><td>2.05</td><td>5.01</td></tr><tr><td>DREAM</td><td>2.52</td><td>6.40</td><td>2.48</td><td>6.20</td><td>2.33</td><td>5.82</td><td>2.05</td><td>4.88</td><td>1.89</td><td>4.44</td><td>2.11</td><td>5.32</td><td>2.23</td><td>5.51</td></tr><tr><td rowspan="7">LLaVA-v1.6 Vicuna-13B</td><td>SPD</td><td>1.07</td><td>1.78</td><td>1.06</td><td>1.79</td><td>1.09</td><td>1.88</td><td>0.86</td><td>1.12</td><td>0.89</td><td>1.25</td><td>0.87</td><td>1.22</td><td>1.00</td><td>1.58</td></tr><tr><td>Kangaroo</td><td>1.43</td><td>1.77</td><td>1.51</td><td>1.87</td><td>1.22</td><td>1.55</td><td>1.21</td><td>1.54</td><td>1.27</td><td>1.61</td><td>1.53</td><td>2.01</td><td>1.36</td><td>1.72</td></tr><tr><td>Medusa</td><td>1.99</td><td>2.67</td><td>1.96</td><td>2.76</td><td>1.93</td><td>2.77</td><td>1.40</td><td>2.92</td><td>1.51</td><td>2.82</td><td>1.51</td><td>2.62</td><td>1.72</td><td>2.76</td></tr><tr><td>Hydra</td><td>2.12</td><td>2.87</td><td>2.08</td><td>2.99</td><td>2.21</td><td>3.12</td><td>1.49</td><td>3.07</td><td>1.65</td><td>3.03</td><td>1.66</td><td>2.87</td><td>1.87</td><td>2.99</td></tr><tr><td>EAGLE</td><td>2.45</td><td>3.56</td><td>2.19</td><td>3.24</td><td>2.63</td><td>3.98</td><td>1.65</td><td>3.31</td><td>1.85</td><td>3.27</td><td>1.8</td><td>3.09</td><td>2.10</td><td>3.41</td></tr><tr><td>EAGLE-2</td><td>2.89</td><td>4.05</td><td>3.18</td><td>4.33</td><td>3.09</td><td>4.97</td><td>2.20</td><td>4.12</td><td>2.41</td><td>4.15</td><td>2.39</td><td>3.76</td><td>2.69</td><td>4.23</td></tr><tr><td>DREAM</td><td>3.68</td><td>5.58</td><td>3.51</td><td>5.34</td><td>3.36</td><td>5.29</td><td>2.69</td><td>4.64</td><td>2.59</td><td>4.20</td><td>2.53</td><td>4.18</td><td>3.06</td><td>4.87</td></tr><tr><td rowspan="7">Pixtral-12B</td><td>SPD</td><td>1.08</td><td>1.51</td><td>1.03</td><td>1.47</td><td>1.05</td><td>1.49</td><td>1.05</td><td>1.49</td><td>1.04</td><td>1.43</td><td>1.04</td><td>1.46</td><td>1.05</td><td>1.47</td></tr><tr><td>Kangaroo</td><td>1.26</td><td>1.54</td><td>1.09</td><td>1.39</td><td>1.14</td><td>1.51</td><td>1.16</td><td>1.52</td><td>1.12</td><td>1.47</td><td>1.13</td><td>1.49</td><td>1.15</td><td>1.49</td></tr><tr><td>Medusa</td><td>1.37</td><td>1.81</td><td>1.37</td><td>1.81</td><td>1.35</td><td>1.87</td><td>1.24</td><td>1.69</td><td>1.22</td><td>1.68</td><td>1.16</td><td>1.47</td><td>1.28</td><td>1.72</td></tr><tr><td>Hydra</td><td>1.58</td><td>2.24</td><td>1.47</td><td>2.04</td><td>1.53</td><td>2.06</td><td>1.38</td><td>1.81</td><td>1.34</td><td>1.79</td><td>1.36</td><td>1.78</td><td>1.44</td><td>1.95</td></tr><tr><td>EAGLE</td><td>2.38</td><td>3.47</td><td>1.97</td><td>2.53</td><td>2.31</td><td>3.64</td><td>1.69</td><td>2.73</td><td>1.78</td><td>2.84</td><td>1.64</td><td>2.47</td><td>1.96</td><td>2.95</td></tr><tr><td>EAGLE-2</td><td>2.81</td><td>3.95</td><td>2.31</td><td>3.07</td><td>2.64</td><td>4.03</td><td>2.12</td><td>3.25</td><td>2.14</td><td>3.17</td><td>1.81</td><td>2.73</td><td>2.31</td><td>3.37</td></tr><tr><td>DREAM</td><td>2.93</td><td>4.52</td><td>2.61</td><td>3.67</td><td>2.98</td><td>4.33</td><td>2.38</td><td>3.55</td><td>2.35</td><td>3.49</td><td>2.36</td><td>3.42</td><td>2.65</td><td>3.78</td></tr><tr><td rowspan="7">SmolVLM-2B</td><td>SPD</td><td>1.02</td><td>1.33</td><td>1.04</td><td>1.41</td><td>1.06</td><td>1.43</td><td>1.06</td><td>1.42</td><td>1.07</td><td>1.46</td><td>1.02</td><td>1.34</td><td>1.04</td><td>1.40</td></tr><tr><td>Kangaroo</td><td>1.28</td><td>1.48</td><td>1.08</td><td>1.18</td><td>1.03</td><td>1.17</td><td>1.06</td><td>1.22</td><td>1.04</td><td>1.14</td><td>1.08</td><td>1.23</td><td>1.10</td><td>1.24</td></tr><tr><td>Medusa</td><td>2.12</td><td>2.71</td><td>1.51</td><td>2.00</td><td>1.72</td><td>2.22</td><td>1.20</td><td>1.61</td><td>1.15</td><td>1.55</td><td>1.35</td><td>1.75</td><td>1.51</td><td>1.97</td></tr><tr><td>Hydra</td><td>2.33</td><td>3.07</td><td>1.62</td><td>2.08</td><td>1.98</td><td>2.66</td><td>1.32</td><td>1.74</td><td>1.22</td><td>1.58</td><td>1.51</td><td>1.98</td><td>1.66</td><td>2.19</td></tr><tr><td>EAGLE</td><td>2.57</td><td>3.42</td><td>1.85</td><td>2.56</td><td>2.16</td><td>2.76</td><td>1.42</td><td>1.88</td><td>1.34</td><td>1.77</td><td>1.65</td><td>2.22</td><td>1.83</td><td>2.44</td></tr><tr><td>EAGLE-2</td><td>2.96</td><td>3.89</td><td>2.12</td><td>2.93</td><td>2.39</td><td>3.21</td><td>1.65</td><td>2.11</td><td>1.51</td><td>2.13</td><td>1.81</td><td>2.63</td><td>2.07</td><td>2.82</td></tr><tr><td>DREAM</td><td>3.05</td><td>3.97</td><td>2.24</td><td>3.18</td><td>2.85</td><td>3.62</td><td>1.85</td><td>2.56</td><td>1.62</td><td>2.33</td><td>2.01</td><td>2.88</td><td>2.27</td><td>3.09</td></tr><tr><td rowspan="4">Gemma3-12B</td><td>Kangaroo</td><td>1.37</td><td>1.66</td><td>1.47</td><td>1.79</td><td>1.52</td><td>1.57</td><td>3.17</td><td>2.28</td><td>2.28</td><td>1.85</td><td>1.18</td><td>1.64</td><td>1.83</td><td>1.80</td></tr><tr><td>EAGLE</td><td>1.73</td><td>1.98</td><td>1.69</td><td>2.52</td><td>1.72</td><td>1.97</td><td>4.26</td><td>2.42</td><td>3.40</td><td>1.99</td><td>1.42</td><td>1.89</td><td>2.37</td><td>2.13</td></tr><tr><td>EAGLE-2</td><td>2.92</td><td>1.99</td><td>1.74</td><td>2.79</td><td>1.92</td><td>1.98</td><td>4.68</td><td>2.57</td><td>3.48</td><td>2.23</td><td>1.52</td><td>1.91</td><td>2.71</td><td>2.25</td></tr><tr><td>DREAM</td><td>2.99</td><td>2.13</td><td>3.53</td><td>2.84</td><td>2.60</td><td>2.05</td><td>4.81</td><td>2.58</td><td>3.68</td><td>2.56</td><td>1.98</td><td>1.99</td><td>3.27</td><td>2.36</td></tr><tr><td colspan="16">Temperature = 1</td></tr><tr><td rowspan="4">LLaVA-v1.6 Vicuna-7B</td><td>SPD</td><td>0.83</td><td>1.19</td><td>0.81</td><td>1.15</td><td>0.85</td><td>1.18</td><td>0.75</td><td>1.06</td><td>0.72</td><td>1.08</td><td>0.92</td><td>1.48</td><td>0.81</td><td>1.19</td></tr><tr><td>Kangaroo</td><td>1.20</td><td>1.97</td><td>1.26</td><td>2.03</td><td>1.23</td><td>2.01</td><td>1.09</td><td>1.80</td><td>1.11</td><td>1.89</td><td>1.07</td><td>1.77</td><td>1.16</td><td>1.91</td></tr><tr><td>EAGLE-2</td><td>2.19</td><td>5.37</td><td>2.20</td><td>5.48</td><td>2.04</td><td>5.12</td><td>1.82</td><td>4.77</td><td>1.68</td><td>4.13</td><td>1.76</td><td>4.56</td><td>1.95</td><td>4.91</td></tr><tr><td>DREAM</td><td>2.39</td><td>6.29</td><td>2.35</td><td>6.07</td><td>2.25</td><td>5.68</td><td>1.99</td><td>4.88</td><td>1.84</td><td>4.41</td><td>2.02</td><td>5.23</td><td>2.14</td><td>5.43</td></tr><tr><td rowspan="4">LLAVA-v1.6 Vicuna-13B</td><td>SPD</td><td>0.88</td><td>1.22</td><td>0.84</td><td>1.25</td><td>0.84</td><td>1.32</td><td>0.79</td><td>1.18</td><td>0.81</td><td>1.14</td><td>0.88</td><td>1.24</td><td>0.84</td><td>1.22</td></tr><tr><td>Kangaroo</td><td>1.23</td><td>1.57</td><td>1.17</td><td>1.53</td><td>1.07</td><td>1.44</td><td>1.01</td><td>1.24</td><td>1.07</td><td>1.34</td><td>1.21</td><td>1.67</td><td>1.13</td><td>1.46</td></tr><tr><td>EAGLE-2</td><td>2.35</td><td>3.75</td><td>3.02</td><td>4.30</td><td>3.03</td><td>4.67</td><td>2.03</td><td>3.87</td><td>2.18</td><td>3.83</td><td>2.18</td><td>3.41</td><td>2.46</td><td>3.97</td></tr><tr><td>DREAM</td><td>3.34</td><td>5.38</td><td>3.32</td><td>5.06</td><td>3.20</td><td>5.98</td><td>2.22</td><td>3.89</td><td>2.43</td><td>4.04</td><td>2.29</td><td>4.03</td><td>2.80</td><td>4.73</td></tr><tr><td rowspan="4">Pixtral-12B</td><td>SPD</td><td>0.81</td><td>1.15</td><td>0.79</td><td>1.11</td><td>0.80</td><td>1.12</td><td>0.80</td><td>1.13</td><td>0.75</td><td>1.07</td><td>0.77</td><td>1.09</td><td>0.79</td><td>1.11</td></tr><tr><td>Kangaroo</td><td>1.18</td><td>1.41</td><td>1.08</td><td>1.35</td><td>1.03</td><td>1.36</td><td>1.19</td><td>1.48</td><td>1.14</td><td>1.45</td><td>1.09</td><td>1.41</td><td>1.12</td><td>1.41</td></tr><tr><td>EAGLE-2</td><td>2.76</td><td>3.81</td><td>2.24</td><td>3.01</td><td>2.76</td><td>3.87</td><td>2.23</td><td>3.24</td><td>2.03</td><td>3.09</td><td>1.79</td><td>2.69</td><td>2.30</td><td>3.28</td></tr><tr><td>DREAM</td><td>2.90</td><td>4.02</td><td>2.47</td><td>3.57</td><td>2.93</td><td>3.94</td><td>2.29</td><td>3.46</td><td>2.21</td><td>3.21</td><td>2.16</td><td>3.27</td><td>2.49</td><td>3.58</td></tr><tr><td rowspan="4">SmolVLM-2B</td><td>SPD</td><td>1.07</td><td>1.47</td><td>1.01</td><td>1.33</td><td>1.07</td><td>1.46</td><td>0.97</td><td>1.26</td><td>1.06</td><td>1.44</td><td>0.85</td><td>1.20</td><td>1.00</td><td>1.36</td></tr><tr><td>Kangaroo</td><td>1.37</td><td>1.59</td><td>1.12</td><td>1.24</td><td>1.22</td><td>1.41</td><td>1.12</td><td>1.29</td><td>1.18</td><td>1.36</td><td>1.28</td><td>1.42</td><td>1.22</td><td>1.39</td></tr><tr><td>EAGLE-2</td><td>2.62</td><td>3.60</td><td>1.92</td><td>2.67</td><td>2.24</td><td>3.11</td><td>1.41</td><td>1.77</td><td>1.60</td><td>2.18</td><td>1.77</td><td>2.49</td><td>1.93</td><td>2.64</td></tr><tr><td>DREAM</td><td>2.88</td><td>3.66</td><td>2.25</td><td>3.33</td><td>2.91</td><td>3.74</td><td>1.54</td><td>2.12</td><td>1.77</td><td>2.51</td><td>1.97</td><td>2.70</td><td>2.22</td><td>3.01</td></tr><tr><td rowspan="4">Gemma3-12B</td><td>Kangaroo</td><td>1.83</td><td>1.66</td><td>1.23</td><td>2.61</td><td>1.56</td><td>2.29</td><td>3.34</td><td>2.27</td><td>2.23</td><td>1.86</td><td>1.16</td><td>1.65</td><td>1.89</td><td>2.06</td></tr><tr><td>EAGLE</td><td>2.23</td><td>1.96</td><td>1.60</td><td>2.52</td><td>2.16</td><td>1.97</td><td>3.74</td><td>2.65</td><td>3.30</td><td>2.03</td><td>1.59</td><td>1.86</td><td>2.44</td><td>2.16</td></tr><tr><td>EAGLE-2</td><td>2.73</td><td>1.94</td><td>2.13</td><td>2.79</td><td>2.21</td><td>2.07</td><td>4.67</td><td>2.47</td><td>3.35</td><td>2.23</td><td>1.65</td><td>1.89</td><td>2.79</td><td>2.23</td></tr><tr><td>DREAM</td><td>2.88</td><td>2.07</td><td>3.49</td><td>2.84</td><td>2.39</td><td>2.12</td><td>4.79</td><td>2.56</td><td>3.61</td><td>2.43</td><td>1.96</td><td>1.91</td><td>3.19</td><td>2.32</td></tr></tbody></table>

### 4.1 评估结果

表 1 展示了 DREAM 与基线方法的加速比和平均接受长度 $\tau$。在所有任务和目标模型上，DREAM 始终达到最高的加速比和最长的接受长度。值得注意的是，DREAM 实现了相对于目标模型标准自回归解码 $1.5\times$ 至 $3.6\times$ 的加速，并相对于 EAGLE-2 实现了 $20\%$ 至 $40\%$ 的提升。特别地，我们观察到更大的模型从 DREAM 中获得更大的收益。在 $T=0$ 时，DREAM 在 LLaVA-v1.6-Vicuna-7B 上实现了平均 $3.06\times$ 的加速，在 Pixtral-12B 上实现了 $2.65\times$ 的加速，而在较小模型上加速较低，在 SmolVLM-2B 上为 $2.27\times$，在 LLaVA-v1.6-Vicuna-7B 上为 $2.23\times$。这是因为更大的模型存在更严重的解码瓶颈，使草稿模型能够更有效地替代其昂贵的解码过程。此外，像 LLaVA 和 Pixtral 这样将视觉特征直接嵌入语言解码器的模型提供了更清晰的多模态线索。这使得 DREAM 能够达到更高的接受长度，例如在 LLaVA-v1.6-Vicuna-7B 上 $\tau=5.51$。相比之下，像 Gemma 3-12B 这样通过更复杂的处理路径处理跨模态信息的模型达到较低的接受率，其 $\tau=2.36$。

其次，任务层面的分析表明，像 MMT-Bench 和 ScienceQA 这样的长文本问答任务从推测解码中受益最多。这些任务需要生成基于高层视觉语义的结构化答案，DREAM 能够高效捕捉这些语义。例如，在使用 LLaVA-v1.6-Vicuna-7B 的 ScienceQA 上，DREAM 实现了 3.36 $\times$ 的加速，$\tau=5.32$，优于 Kangaroo（1.22 $\times$）和 EAGLE-2（3.09 $\times$）。相比之下，像 MathVista 这样的 OCR 类数据集由于依赖细粒度的字符级识别而带来更大挑战，当前的草稿模型难以复现这些内容。因此，所有方法在该基准上显示出较低的 $\tau$ 和加速比。

最后，温度设置对性能产生重要影响。在低温度（$T=0$）下，确定性解码导致更高的 token 对齐和更长的接受跨度。例如，DREAM 在使用 Pixtral-12B 的 MMT-Bench 上达到 $\tau=4.52$。当启用采样（$T=1$）时，由于 token 方差增加，性能适度下降，但 DREAM 的基于树的架构仍保持稳健的性能。在使用 Pixtral-12B 的 MMT-Bench 上，DREAM 仍然实现了 2.90 $\times$ 的加速和 $\tau=4.02$，在相同温度下优于所有基线。

### 4.2 消融研究##### 草稿模型架构的影响

表 2：不同模型架构的比较。数值已归一化至 DREAM 结果。

<table><tbody><tr><td></td><td colspan="2">MMT-Bench</td><td colspan="2">SEED-Bench</td><td colspan="2">ScienceQA</td></tr><tr><td>基线</td><td>加速比</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td>加速比</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td>加速比</td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td></tr><tr><td>DREAM</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td><td>1</td></tr><tr><td>w/o Initial</td><td>0.60</td><td>0.59</td><td>0.60</td><td>0.58</td><td>0.64</td><td>0.61</td></tr><tr><td>w/o CA</td><td>0.48</td><td>0.44</td><td>0.46</td><td>0.41</td><td>0.41</td><td>0.32</td></tr><tr><td>w/o Final</td><td>0.73</td><td>0.63</td><td>0.71</td><td>0.65</td><td>0.67</td><td>0.71</td></tr><tr><td>2 CA</td><td>0.99</td><td>1.09</td><td>1.02</td><td>1.13</td><td>0.79</td><td>1.10</td></tr><tr><td>E2-1B</td><td>0.82</td><td>0.71</td><td>0.81</td><td>0.77</td><td>0.80</td><td>0.75</td></tr><tr><td>E2-3B</td><td>0.88</td><td>0.86</td><td>0.89</td><td>0.88</td><td>0.91</td><td>0.88</td></tr><tr><td>E2-4B</td><td>0.63</td><td>0.92</td><td>0.63</td><td>0.92</td><td>0.68</td><td>0.93</td></tr></tbody></table>

在本节中，我们评估了草稿模型架构的影响，在多个数据集上对 LLaVA-v1.6-Vicuna-7B 进行测试，所有实验均关闭了视觉 token 压缩（VTC）。我们设计了 DREAM 草稿模型的六个变体来评估架构贡献。在前三个基线配置中，我们每次移除一个组件：初始解码器块（记为 w/o Initial）、交叉注意力块（w/o CA）或最终解码器块（w/o Final）。此外，我们还包含了一个带有额外交叉注意力块的变体，以评估更深层特征融合的效果，记为 2 CA。我们进一步评估了 EAGLE-2，通过改变其草稿模型深度，分别使用一个、三个和四个解码器块，记为 E2-1B（EAGLE-2 的默认设置）、E2-3B 和 E2-4B。表 2 总结了实验结果。值得注意的是，移除交叉注意力块导致了最显著的性能下降，表明其在草稿模型架构中的核心作用。添加额外的交叉注意力块增加了接受序列长度，表明草稿质量得到提升。然而，更大的草稿模型也带来了额外的延迟，这抵消了整体加速增益。类似地，增加 EAGLE-2 草稿模型中的块数量提高了平均接受长度，但当深度达到四个块时，加速效果开始下降。总体而言，DREAM 在加速比和接受长度方面均优于 EAGLE-2，突显了交叉注意力块在 DREAM 中的重要性。

##### 中间特征选择的影响

图 4：归一化加速比 S 和归一化接受 token 长度 $\tau$ 在以下方面的比较：(a) 中间特征选择策略。(b) 链式和树式解码。(c) 视觉 token 压缩比，其中 1 和 3/4 分别表示保留 $100\%$ 和 $75\%$ 的视觉 token。(d) 损失权重设置，其中数值为 $\lambda_{feat}$ 和 $\lambda_{intermed}$ 的值。$\lambda_{KL}$ 固定为 1。

在本节中，我们评估了 DREAM 用于草稿模型训练的中间特征选择策略（称为 Dynamic Entropy，Dyn. Ent.），将其与四种基线方法在 LLaVA-v1.6-Vicuna-7B 模型上进行对比，测试数据集包括 MMT-Bench、SEED-Bench 和 ScienceQA。第一个基线 No Mid Tuning（No Mid）在训练草稿模型时不使用任何中间特征。第二个基线 Static-25%（S-25%）使用目标模型 $25\%$ 深度处的中间特征（LLaVA-v1.6-Vicuna-7B 中的第 10 层）进行训练。类似地，Static-50%（S-50%）和 Static-75%（S-75%）分别使用 $50\%$ 和 $75\%$ 深度的特征，对应第 20 层和第 30 层。图 4 (a) 展示了实验结果。未使用中间特征训练的草稿模型实现的加速有限，因为接受的 token 更少。Static-25% 和 Static-50% 产生了相当的加速效果，而 Static-75% 在静态方法中表现最佳，表明更深层的中间层提供了更有信息量的指导。DREAM 应用的 Dynamic Entropy 以最高的加速比超越了所有基线。

##### 树结构的影响

如先前工作所示，与链式草稿相比，树结构草稿提高了接受序列长度 [^25] [^24] [^6]。图 4 (b) 展示了 DREAM 在 LLaVA-v1.6-Vicuna-7B（LV）和 Pixtral-12B（PX）模型上使用链式和树式草稿的性能，测试数据集为 MMT-Bench（MMT）和 ScienceQA（SQ）。在第 3 节描述的方法基础上，树式解码平均提供了 $1.32\times$ 的额外加速。需要注意的是，除 Kangaroo 外，我们比较的所有基线算法都使用了树结构解码。即使不使用树式解码，与 Kangaroo 相比，DREAM 在 LLaVA 和 Pixtral 上分别实现了平均 $56\%$ 和 $75\%$ 的加速。

##### 视觉 Token 压缩率的影响

为了提高解码效率，DREAM 对来自 ViT 编码器的视觉 token 进行子采样，仅保留一部分，如第 3.3 节所述。在图 4 (c) 中，我们评估了不同视觉 token 压缩比的效果，其中分数 1 表示不压缩，3/4 表示保留 $75\%$ 的 token。在 LLaVA-v1.6-Vicuna-7B 模型上对 MMT-Bench、SEED-Bench 和 ScienceQA 的实验表明，保留 3/4 的 token 可产生 $7\%$ 的加速，而接受长度仅略有下降。然而，当仅保留 1/2 和 1/4 的 token 时，视觉输入的减少导致明显的信息损失，降低了接受长度并削弱了加速效果。

表 3：视觉 Token 压缩率对加速比和 Token 接受的影响

<table><tbody><tr><td>模型</td><td>VTC 比率</td><td colspan="2">MMT-Bench</td><td colspan="2">SEED-Bench</td><td colspan="2">ScienceQA</td></tr><tr><td></td><td></td><td><math><semantics><mi>S</mi> <annotation>S</annotation></semantics></math></td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td><math><semantics><mi>S</mi> <annotation>S</annotation></semantics></math></td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td><td><math><semantics><mi>S</mi> <annotation>S</annotation></semantics></math></td><td><math><semantics><mi>τ</mi> <annotation>\tau</annotation></semantics></math></td></tr><tr><td rowspan="4">LLaVA-v1.6 Vicuna-13B</td><td><math><semantics><mrow><mn>100</mn> <mo>%</mo></mrow> <annotation>100\%</annotation></semantics></math></td><td><math><semantics><mn>3.53</mn> <annotation>3.53</annotation></semantics></math></td><td><math><semantics><mn>5.67</mn> <annotation>5.67</annotation></semantics></math></td><td><math><semantics><mn>3.32</mn> <annotation>3.32</annotation></semantics></math></td><td><math><semantics><mn>5.40</mn> <annotation>5.40</annotation></semantics></math></td><td><math><semantics><mn>3.18</mn> <annotation>3.18</annotation></semantics></math></td><td><math><semantics><mn>5.33</mn> <annotation>5.33</annotation></semantics></math></td></tr><tr><td><math><semantics><mrow><mn>75</mn> <mo>%</mo></mrow> <annotation>75\%</annotation></semantics></math></td><td><math><semantics><mn>3.68</mn> <annotation>3.68</annotation></semantics></math></td><td><math><semantics><mn>5.58</mn> <annotation>5.58</annotation></semantics></math></td><td><math><semantics><mn>3.51</mn> <annotation>3.51</annotation></semantics></math></td><td><math><semantics><mn>5.34</mn> <annotation>5.34</annotation></semantics></math></td><td><math><semantics><mn>3.36</mn> <annotation>3.36</annotation></semantics></math></td><td><math><semantics><mn>5.29</mn> <annotation>5.29</annotation></semantics></math></td></tr><tr><td><math><semantics><mrow><mn>50</mn> <mo>%</mo></mrow> <annotation>50\%</annotation></semantics></math></td><td><math><semantics><mn>3.19</mn> <annotation>3.19</annotation></semantics></math></td><td><math><semantics><mn>4.96</mn> <annotation>4.96</annotation></semantics></math></td><td><math><semantics><mn>3.13</mn> <annotation>3.13</annotation></semantics></math></td><td><math><semantics><mn>5.04</mn> <annotation>5.04</annotation></semantics></math></td><td><math><semantics><mn>3.11</mn> <annotation>3.11</annotation></semantics></math></td><td><math><semantics><mn>4.98</mn> <annotation>4.98</annotation></semantics></math></td></tr><tr><td><math><semantics><mrow><mn>25</mn> <mo>%</mo></mrow> <annotation>25\%</annotation></semantics></math></td><td><math><semantics><mn>2.44</mn> <annotation>2.44</annotation></semantics></math></td><td><math><semantics><mn>4.78</mn> <annotation>4.78</annotation></semantics></math></td><td><math><semantics><mn>2.31</mn> <annotation>2.31</annotation></semantics></math></td><td><math><semantics><mn>4.38</mn> <annotation>4.38</annotation></semantics></math></td><td><math><semantics><mn>2.31</mn> <annotation>2.31</annotation></semantics></math></td><td><math><semantics><mn>4.36</mn> <annotation>4.36</annotation></semantics></math></td></tr><tr><td rowspan="4">Pixtral-12B</td><td><math><semantics><mrow><mn>100</mn> <mo>%</mo></mrow> <annotation>100\%</annotation></semantics></math></td><td><math><semantics><mn>2.88</mn> <annotation>2.88</annotation></semantics></math></td><td><math><semantics><mn>4.48</mn> <annotation>4.48</annotation></semantics></math></td><td><math><semantics><mn>2.55</mn> <annotation>2.55</annotation></semantics></math></td><td><math><semantics><mn>3.87</mn> <annotation>3.87</annotation></semantics></math></td><td><math><semantics><mn>2.91</mn> <annotation>2.91</annotation></semantics></math></td><td><math><semantics><mn>4.52</mn> <annotation>4.52</annotation></semantics></math></td></tr><tr><td><math><semantics><mrow><mn>75</mn> <mo>%</mo></mrow> <annotation>75\%</annotation></semantics></math></td><td><math><semantics><mn>2.93</mn> <annotation>2.93</annotation></semantics></math></td><td><math><semantics><mn>4.52</mn> <annotation>4.52</annotation></semantics></math></td><td><math><semantics><mn>2.61</mn> <annotation>2.61</annotation></semantics></math></td><td><math><semantics><mn>3.67</mn> <annotation>3.67</annotation></semantics></math></td><td><math><semantics><mn>2.98</mn> <annotation>2.98</annotation></semantics></math></td><td><math><semantics><mn>4.03</mn> <annotation>4.03</annotation></semantics></math></td></tr><tr><td><math><semantics><mrow><mn>50</mn> <mo>%</mo></mrow> <annotation>50\%</annotation></semantics></math></td><td><math><semantics><mn>1.51</mn> <annotation>1.51</annotation></semantics></math></td><td><math><semantics><mn>2.68</mn> <annotation>2.68</annotation></semantics></math></td><td><math><semantics><mn>1.58</mn> <annotation>1.58</annotation></semantics></math></td><td><math><semantics><mn>2.83</mn> <annotation>2.83</annotation></semantics></math></td><td><math><semantics><mn>1.53</mn> <annotation>1.53</annotation></semantics></math></td><td><math><semantics><mn>2.77</mn> <annotation>2.77</annotation></semantics></math></td></tr><tr><td><math><semantics><mrow><mn>25</mn> <mo>%</mo></mrow> <annotation>25\%</annotation></semantics></math></td><td><math><semantics><mn>1.24</mn> <annotation>1.24</annotation></semantics></math></td><td><math><semantics><mn>2.18</mn> <annotation>2.18</annotation></semantics></math></td><td><math><semantics><mn>1.51</mn> <annotation>1.51</annotation></semantics></math></td><td><math><semantics><mn>2.35</mn> <annotation>2.35</annotation></semantics></math></td><td><math><semantics><mn>1.33</mn> <annotation>1.33</annotation></semantics></math></td><td><math><semantics><mn>2.64</mn> <annotation>2.64</annotation></semantics></math></td></tr></tbody></table>

具体而言，我们研究了视觉 token 压缩（VTC）率如何影响 DREAM 的推理速度和草稿 token 准确性。我们测试了四个压缩级别（100%、75%、50% 和 25%），并使用两个关键指标评估其效果：加速比（$S$）和平均接受 token 长度（$\tau$），跨越三个基准：MMT-Bench、SEED-Bench 和 ScienceQA。

如表 3 所示，结果表明 75% 的 VTC 率通常在速度和准确性之间提供了最佳平衡。对于 LLaVA-13B 和 Pixtral-12B，该设置实现了最高或次高的加速比（分别在 MMT-Bench 上达到 3.68 $\times$ 和 2.93 $\times$），同时将 $\tau$ 保持在完整 token 基线的约 2% 以内。相比之下，将视觉 token 减少到 50% 或 25% 仅带来轻微的速度提升，但导致 $\tau$ 下降 10–25%，表明过度的视觉压缩由于上下文信息减少而导致更多草稿 token 被拒绝。

##### Lambda 设置的影响

权重 $\lambda_{feat}$、$\lambda_{intermed}$ 和 $\lambda_{KL}$ 平衡了不同的监督信号。由于 $\mathcal{L}_{feat}$ 和 $\mathcal{L}_{intermed}$ 都是尺度相似的平滑 L1 损失，并且在通过促进特征对齐指导模型方面发挥着相似的作用，我们设置 $\lambda_{feat}=\lambda_{intermed}$ 以简化调优。KL 损失通常在量级上较小，固定为 $\lambda_{KL}=1$ 以保持一致的影响。如图 4 (d) 所示，在 LLaVA-v1.6-Vicuna-7B 上，将 $\lambda_{feat}$ 从 0.05 增加到 0.2 提高了加速比和平均接受 token 长度。然而，在 0.4 时，两个指标都下降，表明过度的特征监督可能损害泛化能力。

## 5 结论与局限

我们提出了 DREAM，一个针对视觉-语言模型优化的推测解码框架。通过整合视觉 token 压缩、交叉注意力特征融合和自适应中间蒸馏，DREAM 在保持高准确性的同时实现了相对标准解码高达 $3.6\times$ 的加速，为快速多模态推理提供了可扩展且高效的解决方案。

尽管 DREAM 表现出强劲的性能，但其评估仅限于 NVIDIA GPU。作为未来工作，评估其在更广泛的硬件平台、数据集和视觉-语言模型上的有效性非常重要。此外，虽然 DREAM 提高了 VLM 的效率，使其在辅助技术和交互式智能体等实际应用中能够更快速、更易获得地部署，但应注意防止在生成有害多模态内容方面的滥用。

[^1]: Pravesh Agrawal, Szymon Antoniak, Emma Bou Hanna, Baptiste Bout, Devendra Chaplot, Jessica Chudnovsky, Diogo Costa, Baudouin De Monicault, Saurabh Garg, Theophile Gervet, et al. Pixtral 12b. arXiv preprint arXiv:2410.07073, 2024.

[^2]: Zachary Ankner, Rishab Parthasarathy, Aniruddha Nrusimha, Christopher Rinard, Jonathan Ragan-Kelley, and William Brandon. Hydra: Sequentially-dependent draft heads for medusa decoding. arXiv preprint arXiv:2402.05109, 2024.

[^3]: Lucas Beyer, Andreas Steiner, André Susano Pinto, Alexander Kolesnikov, Xiao Wang, Daniel Salz, Maxim Neumann, Ibrahim Alabdulmohsin, Michael Tschannen, Emanuele Bugliarello, et al. Paligemma: A versatile 3b vlm for transfer. arXiv preprint arXiv:2407.07726, 2024.

[^4]: Tianle Cai, Yuhong Li, Zhengyang Geng, Hongwu Peng, Jason D Lee, Deming Chen, and Tri Dao. Medusa: Simple llm inference acceleration framework with multiple decoding heads. arXiv preprint arXiv:2401.10774, 2024.

[^5]: Charlie Chen, Sebastian Borgeaud, Geoffrey Irving, Jean-Baptiste Lespiau, Laurent Sifre, and John Jumper. Accelerating large language model decoding with speculative sampling. arXiv preprint arXiv:2302.01318, 2023.

[^6]: Zhuoming Chen, Avner May, Ruslan Svirschevski, Yuhsun Huang, Max Ryabinin, Zhihao Jia, and Beidi Chen. Sequoia: Scalable, robust, and hardware-aware speculative decoding. arXiv preprint arXiv:2402.12374, 2024.

[^7]: Wenliang Dai, Junnan Li, Dongxu Li, Anthony Meng Huat Tiong, Junqi Zhao, Weisheng Wang, Boyang Li, Pascale Fung, and Steven Hoi. Instructblip: towards general-purpose vision-language models with instruction tuning. In Proceedings of the 37th International Conference on Neural Information Processing Systems, NIPS '23, Red Hook, NY, USA, 2023. Curran Associates Inc.

[^8]: Mostafa Elhoushi, Akshat Shrivastava, Diana Liskovich, Basil Hosmer, Bram Wasti, Liangzhen Lai, Anas Mahmoud, Bilge Acun, Saurabh Agarwal, Ahmed Roman, et al. Layer skip: Enabling early exit inference and self-speculative decoding. arXiv preprint arXiv:2404.16710, 2024.

[^9]: Yichao Fu, Peter Bailis, Ion Stoica, and Hao Zhang. Break the sequential dependency of llm inference using lookahead decoding. arXiv preprint arXiv:2402.02057, 2024.

[^10]: Mukul Gagrani, Raghavv Goel, Wonseok Jeon, Junyoung Park, Mingu Lee, and Christopher Lott. On speculative decoding for multimodal large language models. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pages 8285–8289, 2024.

[^11]: Gemma Team, Aishwarya Kamath, Johan Ferret, Shreya Pathak, Nino Vieillard, Ramona Merhej, Sarah Perrin, Tatiana Matejovicova, Alexandre Ramé, Morgane Rivière, Louis Rouillard, Thomas Mesnard, Geoffrey Cideron, Jean bastien Grill, Sabela Ramos, Edouard Yvinec, Michelle Casbon, Etienne Pot, Ivo Penchev, Gaël Liu, Francesco Visin, Kathleen Kenealy, Lucas Beyer, Xiaohai Zhai, Anton Tsitsulin, Robert Busa-Fekete, Alex Feng, Noveen Sachdeva, Benjamin Coleman, Yi Gao, Basil Mustafa, Iain Barr, Emilio Parisotto, David Tian, Matan Eyal, Colin Cherry, Jan-Thorsten Peter, Danila Sinopalnikov, Surya Bhupatiraju, Rishabh Agarwal, Mehran Kazemi, Dan Malkin, Ravin Kumar, David Vilar, Idan Brusilovsky, Jiaming Luo, Andreas Steiner, Abe Friesen, Abhanshu Sharma, Abheesht Sharma, Adi Mayrav Gilady, Adrian Goedeckemeyer, Alaa Saade, Alex Feng, Alexander Kolesnikov, Alexei Bendebury, Alvin Abdagic, Amit Vadi, András György, André Susano Pinto, Anil Das, Ankur Bapna, Antoine Miech, Antoine Yang, Antonia Paterson, Ashish Shenoy, Ayan Chakrabarti, Bilal Piot, Bo Wu, Bobak Shahriari, Bryce Petrini, Charlie Chen, Charline Le Lan, Christopher A. Choquette-Choo, CJ Carey, Cormac Brick, Daniel Deutsch, Danielle Eisenbud, Dee Cattle, Derek Cheng, Dimitris Paparas, Divyashree Shivakumar Sreepathihalli, Doug Reid, Dustin Tran, Dustin Zelle, Eric Noland, Erwin Huizenga, Eugene Kharitonov, Frederick Liu, Gagik Amirkhanyan, Glenn Cameron, Hadi Hashemi, Hanna Klimczak-Plucińska, Harman Singh, Harsh Mehta, Harshal Tushar Lehri, Hussein Hazimeh, Ian Ballantyne, Idan Szpektor, Ivan Nardini, Jean Pouget-Abadie, Jetha Chan, Joe Stanton, John Wieting, Jonathan Lai, Jordi Orbay, Joseph Fernandez, Josh Newlan, Ju yeong Ji, Jyotinder Singh, Kat Black, Kathy Yu, Kevin Hui, Kiran Vodrahalli, Klaus Greff, Linhai Qiu, Marcella Valentine, Marina Coelho, Marvin Ritter, Matt Hoffman, Matthew Watson, Mayank Chaturvedi, Michael Moynihan, Min Ma, Nabila Babar, Natasha Noy, Nathan Byrd, Nick Roy, Nikola Momchev, Nilay Chauhan, Noveen Sachdeva, Oskar Bunyan, Pankil Botarda, Paul Caron, Paul Kishan Rubenstein, Phil Culliton, Philipp Schmid, Pier Giuseppe Sessa, Pingmei Xu, Piotr Stanczyk, Pouya Tafti, Rakesh Shivanna, Renjie Wu, Renke Pan, Reza Rokni, Rob Willoughby, Rohith Vallu, Ryan Mullins, Sammy Jerome, Sara Smoot, Sertan Girgin, Shariq Iqbal, Shashir Reddy, Shruti Sheth, Siim Põder, Sijal Bhatnagar, Sindhu Raghuram Panyam, Sivan Eiger, Susan Zhang, Tianqi Liu, Trevor Yacovone, Tyler Liechty, Uday Kalra, Utku Evci, Vedant Misra, Vincent Roseberry, Vlad Feinberg, Vlad Kolesnikov, Woohyun Han, Woosuk Kwon, Xi Chen, Yinlam Chow, Yuvein Zhu, Zichuan Wei, Zoltan Egyed, Victor Cotruta, Minh Giang, Phoebe Kirk, Anand Rao, Kat Black, Nabila Babar, Jessica Lo, Erica Moreira, Luiz Gustavo Martins, Omar Sanseviero, Lucas Gonzalez, Zach Gleicher, Tris Warkentin, Vahab Mirrokni, Evan Senter, Eli Collins, Joelle Barral, Zoubin Ghahramani, Raia Hadsell, Yossi Matias, D. Sculley, Slav Petrov, Noah Fiedel, Noam Shazeer, Oriol Vinyals, Jeff Dean, Demis Hassabis, Koray Kavukcuoglu, Clement Farabet, Elena Buchatskaya, Jean-Baptiste Alayrac, Rohan Anil, Dmitry, Lepikhin, Sebastian Borgeaud, Olivier Bachem, Armand Joulin, Alek Andreev, Cassidy Hardin, Robert Dadashi, and Léonard Hussenot. Gemma 3 technical report, 2025.

[^12]: Ross Girshick. Fast r-cnn. In Proceedings of the IEEE international conference on computer vision, pages 1440–1448, 2015.

[^13]: Zhenyu He, Zexuan Zhong, Tianle Cai, Jason D Lee, and Di He. Rest: Retrieval-based speculative decoding. arXiv preprint arXiv:2311.08252, 2023.

[^14]: Coleman Hooper, Sehoon Kim, Hiva Mohammadzadeh, Hasan Genc, Kurt Keutzer, Amir Gholami, and Sophia Shao. Speed: Speculative pipelined execution for efficient decoding. arXiv preprint arXiv:2310.12072, 2023.

[^15]: Yunhai Hu, Zining Liu, Zhenyuan Dong, Tianfan Peng, Bradley McDanel, and Sai Qian Zhang. Speculative decoding and beyond: An in-depth survey of techniques. arXiv preprint arXiv:2502.19732, 2025.

[^16]: Jitesh Jain, Zhengyuan Yang, Humphrey Shi, Jianfeng Gao, and Jianwei Yang. Ola-vlm: Elevating visual perception in multimodal llms with auxiliary embedding distillation. arXiv preprint arXiv:2412.09585, 2024.

[^17]: Byung-Kwan Lee, Ryo Hachiuma, Yu-Chiang Frank Wang, Yong Man Ro, and Yueh-Hua Wu. Vlsi: Verbalized layers-to-interactions from large to small vision language models. arXiv preprint arXiv:2412.01822, 2024.

[^18]: Minjae Lee, Wonjun Kang, Minghao Yan, Christian Classen, Hyung Il Koo, and Kangwook Lee. In-batch ensemble drafting: Toward fast and robust speculative decoding for multimodal language models.

[^19]: Yaniv Leviathan, Matan Kalman, and Yossi Matias. Fast inference from transformers via speculative decoding. In International Conference on Machine Learning, pages 19274–19286. PMLR, 2023.

[^20]: Bohan Li, Hankun Wang, Situo Zhang, Yiwei Guo, and Kai Yu. Fast and high-quality auto-regressive speech synthesis via speculative decoding. arXiv preprint arXiv:2410.21951, 2024.

[^21]: Bohao Li, Yuying Ge, Yixiao Ge, Guangzhi Wang, Rui Wang, Ruimao Zhang, and Ying Shan. Seed-bench-2: Benchmarking multimodal large language models. arXiv preprint arXiv:2311.17092, 2023.

[^22]: Junnan Li, Dongxu Li, Silvio Savarese, and Steven Hoi. Blip-2: Bootstrapping language-image pre-training with frozen image encoders and large language models. In International conference on machine learning, pages 19730–19742. PMLR, 2023.

[^23]: Junnan Li, Dongxu Li, Caiming Xiong, and Steven Hoi. Blip: Bootstrapping language-image pre-training for unified vision-language understanding and generation. In International conference on machine learning, pages 12888–12900. PMLR, 2022.

[^24]: Yuhui Li, Fangyun Wei, Chao Zhang, and Hongyang Zhang. Eagle-2: Faster inference of language models with dynamic draft trees. arXiv preprint arXiv:2406.16858, 2024.

[^25]: Yuhui Li, Fangyun Wei, Chao Zhang, and Hongyang Zhang. Eagle: Speculative sampling requires rethinking feature uncertainty. arXiv preprint arXiv:2401.15077, 2024.

[^26]: Yuhui Li, Fangyun Wei, Chao Zhang, and Hongyang Zhang. Eagle-3: Scaling up inference acceleration of large language models via training-time test. arXiv preprint arXiv:2503.01840, 2025.

[^27]: Chen Liang, Simiao Zuo, Qingru Zhang, Pengcheng He, Weizhu Chen, and Tuo Zhao. Less is more: task-aware layer-wise distillation for language model compression. In Proceedings of the 40th International Conference on Machine Learning, pages 20852–20867, 2023.

[^28]: Fangcheng Liu, Yehui Tang, Zhenhua Liu, Yunsheng Ni, Kai Han, and Yunhe Wang. Kangaroo: Lossless self-speculative decoding via double early exiting. arXiv preprint arXiv:2404.18911, 2024.

[^29]: Haotian Liu, Chunyuan Li, Yuheng Li, and Yong Jae Lee. Improved baselines with visual instruction tuning, 2023.

[^30]: Haotian Liu, Chunyuan Li, Yuheng Li, Bo Li, Yuanhan Zhang, Sheng Shen, and Yong Jae Lee. Llava-next: Improved reasoning, ocr, and world knowledge, January 2024.

[^31]: Haotian Liu, Chunyuan Li, Qingyang Wu, and Yong Jae Lee. Visual instruction tuning. Advances in neural information processing systems, 36:34892–34916, 2023.

[^32]: Jiahao Liu, Qifan Wang, Jingang Wang, and Xunliang Cai. Speculative decoding via early-exiting for faster llm inference with thompson sampling control mechanism. arXiv preprint arXiv:2406.03853, 2024.

[^33]: Tianyu Liu, Yun Li, Qitan Lv, Kai Liu, Jianchen Zhu, and Winston Hu. Parallel speculative decoding with adaptive draft length. arXiv preprint arXiv:2408.11850, 2024.

[^34]: Xukun Liu, Bowen Lei, Ruqi Zhang, and Dongkuan Xu. Adaptive draft-verification for efficient large language model decoding. arXiv preprint arXiv:2407.12021, 2024.

[^35]: Yuliang Liu, Zhang Li, Mingxin Huang, Biao Yang, Wenwen Yu, Chunyuan Li, Xu-Cheng Yin, Cheng-Lin Liu, Lianwen Jin, and Xiang Bai. Ocrbench: on the hidden mystery of ocr in large multimodal models. Science China Information Sciences, 67(12), December 2024.

[^36]: Pan Lu, Hritik Bansal, Tony Xia, Jiacheng Liu, Chunyuan Li, Hannaneh Hajishirzi, Hao Cheng, Kai-Wei Chang, Michel Galley, and Jianfeng Gao. Mathvista: Evaluating mathematical reasoning of foundation models in visual contexts. In International Conference on Learning Representations (ICLR), 2024.

[^37]: Pan Lu, Swaroop Mishra, Tony Xia, Liang Qiu, Kai-Wei Chang, Song-Chun Zhu, Oyvind Tafjord, Peter Clark, and Ashwin Kalyan. Learn to explain: Multimodal reasoning via thought chains for science question answering. In The 36th Conference on Neural Information Processing Systems (NeurIPS), 2022.

[^38]: Andrés Marafioti, Orr Zohar, Miquel Farré, Merve Noyan, Elie Bakouch, Pedro Cuenca, Cyril Zakka, Loubna Ben Allal, Anton Lozhkov, Nouamane Tazi, Vaibhav Srivastav, Joshua Lochner, Hugo Larcher, Mathieu Morlon, Lewis Tunstall, Leandro von Werra, and Thomas Wolf. Smolvlm: Redefining small and efficient multimodal models. arXiv preprint arXiv:2504.05299, 2025.

[^39]: Ahmed Masry, Do Long, Jia Qing Tan, Shafiq Joty, and Enamul Hoque. ChartQA: A benchmark for question answering about charts with visual and logical reasoning. In Findings of the Association for Computational Linguistics: ACL 2022, pages 2263–2279, Dublin, Ireland, May 2022. Association for Computational Linguistics.

[^40]: Xupeng Miao, Gabriele Oliaro, Zhihao Zhang, Xinhao Cheng, Zeyu Wang, Zhengxin Zhang, Rae Ying Yee Wong, Alan Zhu, Lijie Yang, Xiaoxiang Shi, et al. Specinfer: Accelerating generative large language model serving with tree-based speculative inference and verification. arXiv preprint arXiv:2305.09781, 2023.

[^41]: Giovanni Monea, Armand Joulin, and Edouard Grave. Pass: Parallel speculative sampling. arXiv preprint arXiv:2311.13581, 2023.

[^42]: Jie Ou, Yueming Chen, and Wenhong Tian. Lossless acceleration of large language model via adaptive n-gram parallel decoding. arXiv preprint arXiv:2404.08698, 2024.

[^43]: Desh Raj, Gil Keren, Junteng Jia, Jay Mahadeokar, and Ozlem Kalinli. Faster speech-llama inference with multi-token prediction. arXiv preprint arXiv:2409.08148, 2024.

[^44]: Adriana Romero, Nicolas Ballas, Samira Ebrahimi Kahou, Antoine Chassang, Carlo Gatta, and Yoshua Bengio. Fitnets: Hints for thin deep nets, 2015.

[^45]: Andrea Santilli, Silvio Severino, Emilian Postolache, Valentino Maiorca, Michele Mancusi, Riccardo Marin, and Emanuele Rodolà. Accelerating transformer inference for translation via parallel decoding. arXiv preprint arXiv:2305.10427, 2023.

[^46]: Oscar Skean, Md Rifat Arefin, Dan Zhao, Niket Patel, Jalal Naghiyev, Yann LeCun, and Ravid Shwartz-Ziv. Layer by layer: Uncovering hidden representations in language models, 2025.

[^47]: Benjamin Spector and Chris Re. Accelerating llm inference with staged speculative decoding. arXiv preprint arXiv:2308.04623, 2023.

[^48]: Mitchell Stern, Noam Shazeer, and Jakob Uszkoreit. Blockwise parallel decoding for deep autoregressive models. Advances in Neural Information Processing Systems, 31, 2018.

[^49]: Lawrence Stewart, Matthew Trager, Sujan Kumar Gonugondla, and Stefano Soatto. The n-grammys: Accelerating autoregressive inference with learning-free batched speculation. arXiv preprint arXiv:2411.03786, 2024.

[^50]: Hanshi Sun, Zhuoming Chen, Xinyu Yang, Yuandong Tian, and Beidi Chen. Triforce: Lossless acceleration of long sequence generation with hierarchical speculative decoding. arXiv preprint arXiv:2404.11912, 2024.

[^51]: Siqi Sun, Zhe Gan, Yuwei Fang, Yu Cheng, Shuohang Wang, and Jingjing Liu. Contrastive distillation on intermediate representations for language model compression. In Proceedings of the 2020 Conference on Empirical Methods in Natural Language Processing (EMNLP), pages 498–508, 2020.

[^52]: Ziteng Sun, Ananda Theertha Suresh, Jae Hun Ro, Ahmad Beirami, Himanshu Jain, and Felix Yu. Spectr: Fast speculative decoding via optimal transport. Advances in Neural Information Processing Systems, 36, 2024.

[^53]: Gemma Team, Aishwarya Kamath, Johan Ferret, Shreya Pathak, Nino Vieillard, Ramona Merhej, Sarah Perrin, Tatiana Matejovicova, Alexandre Ramé, Morgane Rivière, et al. Gemma 3 technical report. arXiv preprint arXiv:2503.19786, 2025.

[^54]: Zilong Wang, Zifeng Wang, Long Le, Huaixiu Steven Zheng, Swaroop Mishra, Vincent Perot, Yuwei Zhang, Anush Mattapalli, Ankur Taly, Jingbo Shang, et al. Speculative rag: Enhancing retrieval augmented generation through drafting. arXiv preprint arXiv:2407.08223, 2024.

[^55]: Heming Xia, Tao Ge, Peiyi Wang, Si-Qing Chen, Furu Wei, and Zhifang Sui. Speculative decoding: Exploiting speculative execution for accelerating seq2seq generation. In Findings of the Association for Computational Linguistics: EMNLP 2023, pages 3909–3925, 2023.

[^56]: Heming Xia, Yongqi Li, Jun Zhang, Cunxiao Du, and Wenjie Li. Swift: On-the-fly self-speculative decoding for llm inference acceleration. arXiv preprint arXiv:2410.06916, 2024.

[^57]: Nan Yang, Tao Ge, Liang Wang, Binxing Jiao, Daxin Jiang, Linjun Yang, Rangan Majumder, and Furu Wei. Inference with reference: Lossless acceleration of large language models. arXiv preprint arXiv:2304.04487, 2023.

[^58]: Kaining Ying, Fanqing Meng, Jin Wang, Zhiqian Li, Han Lin, Yue Yang, Hao Zhang, Wenbo Zhang, Yuqi Lin, Shuo Liu, Jiayi Lei, Quanfeng Lu, Runjian Chen, Peng Xu, Renrui Zhang, Haozhe Zhang, Peng Gao, Yali Wang, Yu Qiao, Ping Luo, Kaipeng Zhang, and Wenqi Shao. Mmt-bench: A comprehensive multimodal benchmark for evaluating large vision-language models towards multitask agi, 2024.

[^59]: Zhengqing Yuan, Zhaoxu Li, Weiran Huang, Yanfang Ye, and Lichao Sun. Tinygpt-v: Efficient multimodal large language model via small backbones. arXiv preprint arXiv:2312.16862, 2023.

[^60]: Sergey Zagoruyko and Nikos Komodakis. Paying more attention to attention: Improving the performance of convolutional neural networks via attention transfer. In International Conference on Learning Representations, 2017.

[^61]: Jun Zhang, Jue Wang, Huan Li, Lidan Shou, Ke Chen, Gang Chen, and Sharad Mehrotra. Draft & verify: Lossless large language model acceleration via self-speculative decoding. arXiv preprint arXiv:2309.08168, 2023.

[^62]: Libo Zhang, Zhaoning Zhang, Baizhou Xu, Songzhu Mei, and Dongsheng Li. Dovetail: A cpu/gpu heterogeneous speculative decoding for llm inference. arXiv preprint arXiv:2412.18934, 2024.

[^63]: Baichuan Zhou, Ying Hu, Xi Weng, Junlong Jia, Jie Luo, Xien Liu, Ji Wu, and Lei Huang. Tinyllava: A framework of small-scale large multimodal models. arXiv preprint arXiv:2402.14289, 2024.

[^64]: Yongchao Zhou, Kaifeng Lyu, Ankit Singh Rawat, Aditya Krishna Menon, Afshin Rostamizadeh, Sanjiv Kumar, Jean-François Kagy, and Rishabh Agarwal. Distillspec: Improving speculative decoding via knowledge distillation. arXiv preprint arXiv:2310.08461, 2023.
