---
title: "通过思维链向量投影实现轻量推理迁移：教师侧 CoT 向量投影进残差维度不同的更小学生"
sourceTitle: "Lightweight Reasoning Transfer via Chain-of-Thought Vector Projection"
sourceUrl: "https://arxiv.org/abs/2611.34183"
requestedUrl: "https://arxiv.org/abs/2611.34183"
sourceAuthor: "Yulin Qi, Shuo Xu, Shuxia Lin, Qingjian Ni, Xu Yang, Xin Geng（东南大学计算机科学与工程学院）"
author: "Yulin Qi、Shuo Xu、Shuxia Lin、Qingjian Ni、Xu Yang、Xin Geng"
sourcePublishedAt: "2026-11-25"
publishDate: "2026-11-25"
type: "学术论文"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取摘要页 + arXiv HTML 全文（LaTeXML）→ baoyu-translate refined 全文完整翻译；16 个 Listing 由导出稿的 base64 原始代码重建为代码块，参考文献补回原文作者-年份标签"
translationMode: "refined"
translationQuality: "A-"
translatedAt: "2026-11-30"
sourceFigureCount: 2
tags:
  - 推理能力迁移
  - 激活引导
  - CoT 向量
  - 知识蒸馏
  - 跨模型表征迁移
  - 推理优化
pipelineRunId: "20261130-arxiv-2611-34183"
pipelineSource: "translate/20261130-arxiv-2611-34183/works-ready/cot-vector-projection-reasoning-transfer-translation.md"
---

# 通过思维链向量投影实现轻量推理迁移

Yulin Qi、Shuo Xu、Shuxia Lin、Qingjian Ni、Xu Yang、Xin Geng

单位：东南大学计算机科学与工程学院

## 摘要

把推理能力从大语言模型迁移到更小的模型，通常需要大量教师监督，或对学生模型做代价高昂的适配。我们研究**投影式跨模型思维链（CoT）向量迁移**：一种让教师与学生两个模型全程保持冻结的两阶段方法。第一阶段，我们在教师模型上利用数据集自带的解题轨迹与最终答案监督，学出一个任务级 CoT 向量。第二阶段，我们训练一个轻量的线性投影器，把这个固定向量映射进更小的学生模型的残差空间。学生侧训练只使用少量任务训练样本上的最终答案交叉熵，既不需要教师输出，也不需要中间的解题轨迹。我们在一个带标注的支撑集上选择学生的注入层与干预尺度，并在各评估划分中与之不相交的剩余部分上报告结果。在 GSM8K 与 MATH 上，投影后的向量使基础学生模型在所评估的各组师生设置中提升 10.37–21.98 个准确率点。在四个代码生成基准上，Qwen2.5-7B-Instruct 学生提升 3.23–4.67 个 pass@1 点，而基础 Qwen2.5-7B 学生最多提升 9.65 点。这些结果表明：教师侧的推理向量可以通过"只训练投影器"的方式，被复用到残差维度不同的更小学生模型上。

## 1 引言

大语言模型（LLM）在复杂推理任务上已取得可观的表现，尤其是在模型规模与训练算力同步增长之后。思维链（CoT）提示进一步释放了多步推理能力，而这种能力往往只有在足够大的模型上才充分显现[34]。然而，大模型对显存与算力的巨大需求，使其难以部署在资源受限、隐私敏感或时延关键的场景中[7]。更小的语言模型因而依然不可或缺，这也引出一个根本问题：**如何把一个强大的大模型所具备的推理能力迁移到小得多的模型上，而又不必付出同样昂贵的适配代价？**

知识蒸馏是把能力从教师迁移到学生的常用手段。经典蒸馏训练学生去拟合教师的输出分布[10]，后续方法则进一步对齐中间层表征[17]。在推理任务上，基于推理链的蒸馏把教师生成的解释或 CoT 轨迹当作额外监督[11][12]。这些方法虽然有效，但通常需要生成并存储大量教师监督信号、训练学生模型的很大一部分参数，或同时优化输出、推理链与隐状态等多个目标。也就是说，知识蒸馏确实降低了最终学生的部署成本，但**迁移过程本身**可能依然昂贵。这促使我们去设计一种轻量的迁移机制：既避免全模型适配，也避免反复把教师生成的 CoT 轨迹当作学生侧监督。图 1 对比了常规的学生训练与我们这种"两阶段、教师侧向量可复用"的迁移。

![图 1](imgs/cot-vector-projection-reasoning-transfer/fig1.png)

图 1：经典知识蒸馏与投影式 CoT 向量迁移的示意对比。教师侧向量只需学一次，即可复用于多个冻结的学生模型，每个学生只用一个很小的训练子集做适配。

近期关于**任务向量**的研究提供了另一种视角：模型能力未必只能通过参数或自然语言示例来表达。这些研究表明，与任务相关的信息可以被定位到紧凑的激活空间表征中。[8] 证明上下文示例可以压缩成单个任务向量并恢复任务行为，[30] 则识别出能因果地诱导已学到的输入—输出映射的功能向量。沿着这条基于激活的范式，[20] 提出了 CoT 向量——一种用于编码任务通用的多步推理知识的紧凑表征。他们同时提出了基于激活差的"抽取式 CoT 向量"与经梯度优化的"可学习 CoT 向量"，并证明这些向量可以在语言模型保持冻结的情况下引导推理。他们还测试了两个宽度相同的 Qwen2.5-Math-7B 变体之间的直接跨模型注入：把源模型的向量加到目标模型的激活上。这些发现指向一个自然的可能性：如果一种模型能力可以被嵌入单个激活向量，那么这个向量或许就能充当该能力跨模型传递的轻量载体。

然而，要把这样的向量迁移到残差维度不同的更小学生模型上依然困难：对这类师生对，直接注入向量在定义上就不成立。由此引出本文的核心问题：**在强教师模型中学到的 CoT 向量，能否被变换到残差维度不同的更小学生模型的残差流中使用，同时保持它对推理的有用性？**

本文在数学推理与代码生成基准上研究这个问题——这两类任务都需要多步求解，且可以客观评估。我们提出一个两阶段框架：**教师侧 CoT 向量学习**与**学生侧迁移**。在教师侧 CoT 向量学习中，我们沿用 [20] 的可学习 CoT 向量目标函数，并让教师模型保持冻结。每条训练样本都被教师沿两条路径处理：注入路径只含提示与最终答案、省略中间的解题序列，可学习向量被注入教师；参考路径包含同一提示以及数据集自带的参考解题序列（含最终答案）。我们用注入路径上的最终答案交叉熵，加上两条路径之间表征层面的 KL 对齐，来学习这个向量。在训练集上重复该过程，就为每个数据集、每个候选层得到一个任务级向量，该配置下的所有样本共享这个向量。在学生侧迁移中，一个轻量投影器把这个固定向量转换为与学生兼容的残差向量，再注入学生。整个框架里两个骨干模型始终保持冻结；只有投影器在任务训练数据的一个子集上、用最终答案交叉熵训练，既不访问教师的 logits 或隐状态，也不做师生表征对齐，更不使用中间解题序列的 token。我们在每个基准官方评估划分中一个带标注的小子集上选择注入配置，并在其余问题上报告性能。

在 GSM8K、MATH 与四个代码生成基准上，投影后的 CoT 向量在许多评估设置中改善了更小的冻结学生模型。这些实验使用的师生对同属一个模型家族，但规模与残差维度不同，说明**维度兼容并不是投影迁移的前提**。学生侧迁移只在一小部分任务训练样本上训练投影器。又因为教师侧向量学习与学生无关，同一个向量可以被不同学生复用——每个学生只需训练自己的投影器，此后无需再访问教师。这些结果表明，教师侧 CoT 向量可以提供任务级引导，而学生只需借助有限的自身训练数据即可用上它。

我们的贡献概括如下：

- 我们为规模不同、残差维度不兼容的师生对，形式化了**投影式跨模型 CoT 向量迁移**问题，把此前只适用于同宽度模型之间的直接迁移推广开来。
- 我们提出一个两阶段框架，把教师侧向量学习与学生侧迁移分开：教师向量独立于任何特定学生学习；每个学生通过一个轻量投影器适配这个固定向量，此后无需再访问教师。两个骨干均保持冻结。
- 我们在数学推理与代码生成基准上评估该方法，发现在许多设置下都有提升，而投影器只用一小部分任务样本、仅凭最终答案监督训练。

## 2 相关工作

#### 推理蒸馏

知识蒸馏把教师模型的预测分布或中间特征迁移给学生[10][17]。在推理任务上，基于推理链的方法常用教师生成的解释或 CoT 轨迹来训练更小的模型[22][11][12]。SCOTT 进一步关注蒸馏出的推理链的一致性与忠实性[33]。这些方法都建立在"显式的中间步骤能提升推理表现"这一证据之上[34]。近期的长链推理蒸馏方法还进一步按学生的能力裁剪文本监督：P-ALIGN 用自适应前缀对齐来构造适合学生的推理监督[21]，ORION 则依据学生的推理错误，通过错误感知的自我反思来精炼教师的 CoT 轨迹[35]。不过，基于推理链的推理蒸馏主要通过**针对具体样例的文本轨迹**来传递教师的推理过程。我们考虑的是另一种迁移单元：一个从教师处学到的、固定且任务级的推理表征。

#### 任务向量与激活引导

Transformer 的激活可以编码任务与行为的紧凑表征。由隐状态导出的任务向量与功能向量，能够捕获上下文示例所诱导的信息，并因果地激发出相应的输入—输出行为[8][30]。这类激活空间表征不同于权重空间的任务向量——后者是预训练模型与任务微调模型之间的参数差，可以通过任务算术组合[15]。更广义的激活引导方法则在推理时修改中间表征，以在不更新参数的情况下控制模型行为[39][31][27]。在这一范式下，[20] 为多步推理提出了抽取式与可学习 CoT 向量，并展示了从 Qwen2.5-Math-7B-Instruct 到 Qwen2.5-Math-7B 的初步直接跨模型迁移——这两个模型的残差维度相同，因此向量可以直接复用。另一条研究路线把推理轨迹压缩为潜在表征：[3] 把文本 CoT 轨迹渲染成图像，并用其视觉特征构建离散的潜在词表来做自回归推理。这与固定的任务级 CoT 向量属于不同粒度的推理信息。我们在可学习 CoT 向量的表述基础上，转而研究把单个固定的任务级向量**投影式迁移**到残差维度不兼容的更小学生模型上——在这种情形下，向量直接复用本身就无法定义。

#### 跨模型表征与激活迁移

基于表征的蒸馏会对齐教师与学生的中间特征，通常借助可学习的投影[28][17]；而模型缝合学的是网络之间的映射，主要目的是比较或组合两者的表征[1]。跨模型迁移在连续提示上也已有研究：或用投影器、或用相对表征空间，在语言模型之间保持任务语义[29][36]。更直接地，近期研究探索了用于概念干预与安全干预的跨模型激活映射[14][24]。[4] 通过仿射残差流映射来迁移引导向量、探针与稀疏自编码器权重；[2] 则研究了用于跨模型规模引导的仿射表征迁移。上述提示迁移与激活映射研究确立了"连续表征与激活空间干预可以跨模型迁移"的可行性，但它们主要关注提示嵌入、概念或行为方向，以及一般的线性特征。我们的设置在**被迁移的表征**与**适配所用的监督**两方面都不同：我们通过一个轻量投影器，把固定的教师侧 CoT 向量迁移到更小的学生模型；学生侧训练期间，投影器只用学生自身的最终答案交叉熵训练，不访问教师 logits，也不做师生隐状态对齐。

## 3 方法

### 3.1 问题设定与概览

记教师与学生模型分别为 $T$ 与 $S$，其残差维度分别为 $d_{T}$ 与 $d_{S}$。在我们的两阶段框架中，两个骨干模型始终保持冻结。首先，我们利用数据集自带的解题轨迹与最终答案监督，在教师模型中学出一个任务级 CoT 向量 $\bm{v}_{T}\in\mathbb{R}^{d_{T}}$，该过程与学生无关（3.2 节）。随后我们冻结 $\bm{v}_{T}$，训练一个轻量的无偏置线性投影器把它映射进学生的残差空间；训练只用任务训练样本中一小部分的最终答案监督（3.3 节）。

在推理之前，我们在一个带标注的支撑集上选择学生的注入层与推理尺度（3.4 节）。图 2 展示了教师侧向量学习、学生侧投影，以及推理时的干预。

对于某个正确答案，记其经教师分词与学生分词后的序列分别为 $\bm{y}_{T}$ 与 $\bm{y}_{S}$，长度分别为 $N_{T}$ 与 $N_{S}$。

![图 2](imgs/cot-vector-projection-reasoning-transfer/fig2.png)

图 2：教师侧 CoT 向量学习、学生侧投影，以及向选定学生层的注入。教师与学生骨干均为冻结；学生侧投影器只用一小部分任务数据训练。图中所示的学生向量 $V_s$ 对应施加缩放之前的 $\bm{z}=P\bm{v}_{T}$。

### 3.2 教师侧 CoT 向量学习

沿用 [20] 的做法，我们在教师的某一层 $L$ 处学习一个独立的、任务级的 CoT 向量 $\bm{v}_{T}^{(L)}\in\mathbb{R}^{d_{T}}$，同时保持教师冻结。对每条训练样本，同一个提示会沿两条路径处理。参考路径包含提示与数据集自带的参考解题序列（含最终答案）；注入路径只包含提示与最终答案。向量 $\bm{v}_{T}^{(L)}$ 只在注入路径上、在每个序列位置被加到解码器第 $L$ 层的输出上，参考路径不做干预。

为对齐两条路径，我们比较它们在补全位置上、经过最终归一化层之后的表征。参考侧的补全包含数据集自带的解题过程与最终答案，注入侧的补全只包含最终答案。设 $N_{\mathrm{ref}}$ 为参考补全中未被掩码的 token 数，我们从两条路径各取最后 $K=\min(N_{\mathrm{ref}},N_{T})$ 个未被掩码的补全位置。于是 $K$ 就是用于对齐的位置对数量，我们按原有的从左到右顺序配对所选位置。这种按位置配对并不要求两条路径上的 token 相互匹配。对 $i=1,\ldots,K$，记 $\bm{h}_{i}^{\mathrm{ref}}\in\mathbb{R}^{d_{T}}$ 与 $\bm{h}_{i}^{\mathrm{inj}}\in\mathbb{R}^{d_{T}}$ 分别为教师最终归一化层在参考路径与注入路径第 $i$ 个保留位置上的输出。我们把这些表征的各坐标当作 logits，在残差维度上做 softmax。教师向量的目标函数为

$$
\mathcal{L}_{\mathrm{vec}}^{(L)}=\frac{\tau^{2}}{K}\sum_{i=1}^{K}D_{\mathrm{KL}}\!\big(q_{i}^{\mathrm{ref}}\,\|\,q_{i}^{\mathrm{inj}}\big)+\lambda_{\mathrm{CE}}\mathrm{CE}\big(\bm{o}^{\mathrm{inj}}_{\mathrm{ans}},\ \bm{y}_{T}\big),
$$

其中 $q_{i}^{\mathrm{ref}}=\operatorname{softmax}(\bm{h}_{i}^{\mathrm{ref}}/\tau)$、$q_{i}^{\mathrm{inj}}=\operatorname{softmax}(\bm{h}_{i}^{\mathrm{inj}}/\tau)$，取 $\tau{=}1$；保留 $\tau^{2}$ 这个系数是为了与原始表述一致。KL 项在残差坐标上对齐参考路径与注入路径的表征，并以参考分布作为第一参数。（**译者注**：KL 项的方向不可写反——参考分布在前、注入分布在后，优化的是"让注入路径的残差坐标分布去逼近参考路径"。）这里 $\bm{o}^{\mathrm{inj}}_{\mathrm{ans}}$ 表示注入路径在最终答案位置上的教师词表 logits；CE 项是教师分词后的真值答案 $\bm{y}_{T}$ 的逐 token 平均负对数似然。我们取 $\lambda_{\mathrm{CE}}{=}0.5$。我们对每个数据集、每个候选教师层各学一个向量；为可读性，公式中省略了数据集下标。训练完成后 $\bm{v}_{T}^{(L)}$ 即被冻结，可在多个学生侧投影器之间复用。

### 3.3 学生侧迁移

给定固定的教师向量 $\bm{v}_{T}$，我们一次只考虑一个候选学生层，并为该层训练一个无偏置的线性投影器 $P$。投影后的向量为

$$
\bm{z}=P\bm{v}_{T},\qquad P\in\mathbb{R}^{d_{S}\times d_{T}}.
$$

记 $\bm{H}\in\mathbb{R}^{n\times d_{S}}$ 为所选层对长度为 $n$ 的序列输出的残差流。我们在每个序列位置上都加上这个投影向量：

$$
\bm{H}_{t,:}\leftarrow\bm{H}_{t,:}+s\bm{z},
$$

其中 $s$ 为干预尺度。同一干预既在提示处理阶段施加，也在自回归解码的每一步施加。

对每个数据集与候选层，我们在任务训练集的一个子集 $\mathcal{D}_{\mathrm{proj}}$ 上训练该层的投影器 $P$，同时保持给定的教师向量与学生骨干冻结。每条样本由提示 $x$ 与在教师强制下经学生分词的正确答案 $\bm{y}_{S}$ 构成。训练时固定 $s=1$，最小化最终答案交叉熵：

$$
\mathcal{L}_{\mathrm{proj}}=-\frac{1}{N_{S}}\sum_{t=1}^{N_{S}}\log p_{S}\!\left(y_{S,t}\mid x,y_{S,<t};\bm{z}\right),
$$

其中 $y_{S,<t}$ 为答案的真值前缀，以 $\bm{z}$ 为条件表示在所选层处注入该向量。此阶段只更新 $P$；既不需要中间解题 token，也不需要教师 logits 或教师隐状态，更不做师生隐状态对齐。

### 3.4 配置选择与推理

我们依据一个固定的带标注支撑集（取自官方评估划分）上的准确率，来选择学生的注入层 $L^{\star}$ 与推理尺度 $s^{\star}$。每个候选层都配有单独训练的投影器，并且一次只评估一个层。我们在评估划分中剩余的、与支撑集不相交的样本上报告准确率。支撑集样本既不更新投影器，也不更新任何一个骨干。记 $P^{\star}$ 为所选层对应的投影器。随后我们预先算出并存储干预向量

$$
\bm{z}_{\mathrm{inf}}=s^{\star}P^{\star}\bm{v}_{T}.
$$

推理时，该向量在预填充（prefill）阶段被加到学生第 $L^{\star}$ 层在所有提示位置上的输出，并在每个解码步同样加上。此时只需要冻结的学生模型与这个已存储的向量，解码的其他部分与基线配置一致。

## 4 实验

### 4.1 实验设置

**教师侧 CoT 向量学习。** 我们为每个数据集、每个候选教师层各学一个 CoT 向量，使用该数据集完整的训练划分训练两个 epoch。每条训练样本提供提示、数据集自带的解题轨迹与最终答案。如 3.2 节所述，参考路径处理提示与（含最终答案的）解题轨迹，注入路径处理同一提示与最终答案，并在候选层施加该向量。我们用注入路径上的最终答案交叉熵，加上与参考路径的表征层面对齐，来优化这个向量（$\lambda_{\mathrm{CE}}=0.5$，$\tau=1$）。教师骨干保持冻结。向量学习不使用学生模型；一旦学得，向量即固定，可在多次学生侧迁移中复用。

**学生侧迁移。** 我们冻结学生骨干与教师侧向量，只用最终答案交叉熵训练一个无偏置线性投影器（式 4）。我们用固定随机种子打乱任务训练划分，取前 $200$ 条样本为每个投影器训练两个 epoch，并在官方评估划分中与之不相交的支撑子集上选择干预配置。学生侧训练只使用提示与最终答案，不含数据集自带的金牌解题轨迹。它需要那个固定的教师侧向量，但既不加载也不更新教师模型。投影器在注入尺度为 $1$ 时训练；所选尺度在推理时施加。

### 4.2 数学推理结果

我们评估 Qwen2.5-Math 家族[37]的三组师生设置：7B-Instruct 教师配基础的 1.5B 与 1.5B-Instruct 学生，以及 72B-Instruct 教师配基础的 7B 学生。数据集为 GSM8K[6] 与 MATH[9]，其官方训练划分分别含 $7{,}473$ 与 $7{,}500$ 条样本，测试划分分别含 $1{,}319$ 与 $5{,}000$ 道题。对每个候选学生层 $L$，一个投影器把固定的教师侧向量映射到学生残差空间，以便在第 $L$ 层注入。投影器的维度对两个 1.5B 学生均为 $1536\times 3584$，对 7B 学生为 $3584\times 8192$。对每个数学基准，我们从官方评估划分中取 $200$ 道大致等距的题作为固定支撑集，按支撑集准确率选择层与推理尺度，并在剩余 $1{,}119$ 道 GSM8K 或 $4{,}800$ 道 MATH 题上报告准确率。投影器与骨干都没有在支撑集题目上训练过。同一批支撑集 ID 从所有基线与注入模型的评估中被剔除。表 1 中 $\Delta$ 为注入后与学生的准确率之差（百分点），Layer 与 Scale 列出所选学生层与推理尺度。基线与注入模型都使用 Qwen2.5-Math 的思维链提示格式与零样本贪婪解码，不做输入截断，GSM8K 与 MATH 的新生成 token 上限分别为 $1{,}024$ 与 $2{,}048$；答案准确率按 Qwen2.5-Math 的抽取与判定协议计算。

表 1 在每个官方评估划分留出的剩余部分上对比三组师生对。两个基础学生在四个设置中分别提升 $10.37$–$21.98$ 个百分点；其中 1.5B 基础学生在 GSM8K 与 MATH 上都提升超过 $21$ 个点。在零样本 CoT 评估协议下，基础学生的基线准确率本就偏低；投影干预显著改善了它们的任务表现，但仍未追平教师。本就较强的 1.5B-Instruct 学生几乎没有变化（GSM8K 上 $-0.09$ 个点，MATH 上 $+0.34$ 个点），这可能是因为它可受益的空间较小。这些接近零的净变化其实掩盖了双向的成对正确性转移（附录 B，表 10）。附录 A 的表 8 报告了用于选择学生层与推理尺度的支撑集分数；1.5B-Instruct 学生在 GSM8K 上 $5.00$ 个点的支撑集增益，在留出的剩余题目上并未保持。表 2 显示，用于训练每个数学投影器的 $200$ 条样本不足官方训练划分的 $3\%$。参数量与存储的干预向量规模见表 3。

表 1：数学推理准确率（%）。$\Delta$ 为注入后减去学生（百分点）；Layer 为零基的学生层号，Scale 为推理尺度。

| 教师模型 | 学生模型 | 数据集 | 学生准确率 | 教师准确率 | 注入后 | $\Delta$ | Layer | Scale |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 7B-Instruct | 1.5B | GSM8K | 44.95 | 95.89 | 66.93 | +21.98 | 3 | 0.20 |
| 7B-Instruct | 1.5B | MATH | 38.08 | 83.23 | 59.13 | +21.05 | 3 | 0.20 |
| 72B-Instruct | 7B | GSM8K | 61.48 | 96.07 | 71.85 | +10.37 | 8 | 0.10 |
| 72B-Instruct | 7B | MATH | 53.17 | 86.02 | 71.04 | +17.87 | 6 | 0.25 |
| 7B-Instruct | 1.5B-Instruct | GSM8K | 86.33 | 95.89 | 86.24 | \-0.09 | 5 | 0.10 |
| 7B-Instruct | 1.5B-Instruct | MATH | 76.10 | 83.23 | 76.44 | +0.34 | 8 | 0.02 |

表 2：投影器训练数据。Share 指占官方训练划分的百分比。

| 数据集 | 训练划分 | 投影器训练样本 | 占比（%） |
| --- | --- | --- | --- |
| GSM8K | $7{,}473$ | $200$ | $2.68$ |
| MATH | $7{,}500$ | $200$ | $2.67$ |

表 3：学生侧参数与推理开销。$|P|$ 为投影器参数量，$\bm{z}_{\mathrm{inf}}=s^{\star}P^{\star}\bm{v}_{T}$ 为存储的干预向量，$|S|$ 为学生参数量。

| 教师模型 | 学生模型 | $\|P\|$ | $\|\bm{z}_{\mathrm{inf}}\|$ | $\|\bm{z}_{\mathrm{inf}}\|/\|S\|$（%） |
| --- | --- | --- | --- | --- |
| 7B-Instruct | 1.5B | $5.51$ M | $1{,}536$ | $\approx 0.000102$ |
| 72B-Instruct | 7B | $29.36$ M | $3{,}584$ | $\approx 0.000051$ |

### 4.3 与学生侧训练及蒸馏的对比

我们在 MATH 上、在 7B-Instruct→1.5B 设置下，把投影式 CoT 向量迁移与 LoRA[13]、全参数有监督微调（SFT；[25]）以及 DistiLLM[18] 做对比。所有适配方法都从同一个 Qwen2.5-Math-1.5B 学生检查点出发，并使用相同的 $200$ 条训练样本、训练两个 epoch。LoRA 与 SFT 用数据集自带的完整 CoT 解题过程（含最终答案）训练；我们的学生侧迁移只用最终答案监督，且只更新投影器。这一比较对齐了学生侧数据与 epoch 预算，同时各自保留本方法可训练的部分与所用的监督。

所有方法使用相同的评估条件：Qwen2.5-Math 的 CoT 提示格式、零样本贪婪解码（新生成 token 上限 $2{,}048$）、相同的答案抽取与判定协议。我们为所有方法剔除同一批 $200$ 道支撑集题目，在剩余 $4{,}800$ 道 MATH 题上报告准确率。

表 4：在匹配的学生侧训练数据与评估条件下，MATH 上的对比。LoRA 与 SFT 使用完整 CoT 监督；准确率不含支撑集。

| 方法 | 准确率（%） |
| --- | --- |
| 未适配的学生 | 38.08 |
| LoRA | 48.98 |
| SFT | 47.94 |
| DistiLLM | 49.20 |
| 投影式 CoT 向量（本文） | 59.13 |

表 4 显示，投影式 CoT 向量迁移达到 $59.13\%$ 的准确率，而用 CoT 训练的 LoRA 为 $48.98\%$、用 CoT 训练的 SFT 为 $47.94\%$、DistiLLM 为 $49.20\%$。在同样 $200$ 条训练样本、同样两个学生侧训练 epoch 的条件下，我们的方法比最强的对比基线 DistiLLM 高出 $9.93$ 个百分点。这一优势是在学生侧适配时只用最终答案监督、且学生骨干保持冻结的情况下取得的，而 LoRA 与 SFT 基线拿到的是完整的中间解题轨迹。此外，训练好的投影器在推理时可以替换为一个固定的 $1{,}536$ 维向量，从而给出一个紧凑的任务专用干预——部署时既不需要教师模型，也不需要更新骨干权重。

### 4.4 跨数据集泛化

我们考察为某个数学数据集学到的干预能否迁移到其他数据集。使用 7B-Instruct 教师与基础 1.5B 学生，我们取在 GSM8K 或 MATH 上训练好的投影器，以及在对应源数据集支撑集上选出的学生层与推理尺度；然后在 SVAMP[26] 与 ASDiv[23] 上评估每个固定配置，全程不用任何目标数据集来训练投影器或选择干预配置。表 5 在同一目标数据集上，把每个迁移配置与未注入的学生做对比。

表 5：在 SVAMP 与 ASDiv 上的跨数据集评估（准确率，%）。源数据集决定投影器训练与支撑集选择；准确率与增益在目标数据集上测量。

| 目标数据集 | 源数据集 | 准确率（%） | 增益（百分点） |
| --- | --- | --- | --- |
| SVAMP | 不注入 | 26.20 | — |
| SVAMP | GSM8K | 70.10 | +43.90 |
| SVAMP | MATH | 62.30 | +36.10 |
| ASDiv | 不注入 | 33.90 | — |
| ASDiv | GSM8K | 75.76 | +41.86 |
| ASDiv | MATH | 69.43 | +35.53 |

两种源数据集配置都提升了各自留出目标数据集上的准确率。在 SVAMP 上，用 GSM8K 与 MATH 训练的干预分别达到 $70.10\%$ 与 $62.30\%$，而未注入的基线为 $26.20\%$；在 ASDiv 上分别达到 $75.76\%$ 与 $69.43\%$，基线为 $33.90\%$。在两个目标数据集上，用 GSM8K 训练的配置都给出更大的增益。

### 4.5 代码生成结果

代码生成方面，我们使用 Qwen2.5-32B-Instruct 作教师，Qwen2.5-7B-Instruct 与基础 Qwen2.5-7B 作学生，在 HumanEval[5]、BigCodeBench[38]、LiveCodeBench[16] 与 DS-1000[19] 上评估。每道题用贪婪解码生成一个补全，不截断输入，并设置新生成 token 的上限；pass@1 按各基准对应的执行测试计算。对每个代码基准，我们都从其官方评估划分中取一个支撑子集来选择干预配置，并把同一批支撑题从注入与基线的 pass@1 结果中剔除，只报告不相交的剩余部分。Layer 与 Scale 两列给出所选的学生注入层（零基）与推理尺度。Baseline、Teacher 与 Injected 三列都在相同的剩余题目 ID 上评估。附录 A 的表 9 报告了用于选择配置的支撑集分数。

表 6：代码生成 pass@1（%）。$\Delta$ 为注入后减去基线（百分点）；Layer 为零基的学生层号，Scale 为推理尺度。

| 数据集 | 学生 | 基线 | 教师 | 注入后 | $\Delta$ | Layer | Scale |
| --- | --- | --- | --- | --- | --- | --- | --- |
| HumanEval | 7B-Instruct | 72.81 | 78.07 | 77.19 | +4.38 | 7 | 0.05 |
| HumanEval | 7B | 55.26 | 78.07 | 64.91 | +9.65 | 27 | 0.05 |
| BigCodeBench | 7B-Instruct | 21.20 | 38.00 | 24.80 | +3.60 | 7 | 0.05 |
| BigCodeBench | 7B | 21.60 | 38.00 | 22.40 | +0.80 | 7 | 0.01 |
| LiveCodeBench | 7B-Instruct | 17.74 | 24.19 | 20.97 | +3.23 | 16 | 0.05 |
| LiveCodeBench | 7B | 6.45 | 24.19 | 6.45 | +0.00 | 20 | 0.05 |
| DS-1000 | 7B-Instruct | 50.00 | 57.33 | 54.67 | +4.67 | 12 | 0.01 |
| DS-1000 | 7B | 10.67 | 57.33 | 10.67 | +0.00 | 3 | 0.01 |

表 6 显示，7B-Instruct 学生在四个代码生成基准上都取得了 $3.23$–$4.67$ 个 pass@1 点的提升——这些任务要求可执行的程序，而不是数学评估中的数值答案。基础的 7B 学生在 HumanEval 上提升 $9.65$ 个点、在 BigCodeBench 上提升 $0.80$ 个点，但在 LiveCodeBench 与 DS-1000 上没有变化，其极低的基线 pass@1 说明对这类任务，"单层干预"可能并不足够。

### 4.6 消融：直接训练学生向量与随机向量投影

我们在 MATH 与 HumanEval 上评估两个对照，以检验教师侧 CoT 向量的实际贡献。第一个对照直接在学生的残差空间中用最终答案交叉熵训练一个向量，并把它注入冻结学生的残差流，不经过任何投影器。第二个对照把教师侧 CoT 向量替换为教师残差空间中的一个随机向量，将其重新缩放到与该 CoT 向量相同的欧氏范数，再用一个线性投影器映射到学生残差空间。这个对照保留了"基于投影的适配"，只是换掉了源自教师的向量。

MATH 设置用 Qwen2.5-Math-7B-Instruct 作教师、基础 Qwen2.5-Math-1.5B 作学生；HumanEval 设置分别用 Qwen2.5-32B-Instruct 与 Qwen2.5-7B-Instruct。表 7 把两个对照与未注入的学生、以及投影后的教师 CoT 向量做比较。所有分数都按上述评估协议剔除支撑集样本。

表 7：MATH 与 HumanEval 上"直接训练学生向量"与"随机向量投影"的消融。MATH 的教师为 Qwen2.5-Math-7B-Instruct、学生为 Qwen2.5-Math-1.5B；HumanEval 的教师为 Qwen2.5-32B-Instruct、学生为 Qwen2.5-7B-Instruct。分别报告答案准确率与 pass@1（%），均已剔除支撑集样本。

| 干预方式 | MATH | HumanEval |
| --- | --- | --- |
| 不注入 | 38.08 | 72.81 |
| 直接训练学生向量 | 37.46 | 71.93 |
| 范数匹配的随机向量 + 投影 | 42.63 | 70.18 |
| 教师 CoT 向量 + 投影 | 59.13 | 77.19 |

在 MATH 上，教师 CoT 向量达到 $59.13\%$ 的准确率，而直接训练的学生向量为 $37.46\%$、范数匹配的随机向量加投影为 $42.63\%$。对应的 HumanEval pass@1 分别为 $77.19\%$、$71.93\%$ 与 $70.18\%$，这说明相对于"直接训练学生向量"和"范数匹配的随机向量投影"，源自教师的向量确实有价值。

### 4.7 案例研究

仅看最终答案的准确率，既无法说明模型是如何得出答案的，也无法说明它能否区分有效推理与"看似合理的错误"[32]；因此我们考察一对学生补全，以展示干预带来的具体变化。

我们看 DS-1000 的第 351 题：要求在两样本去除 NaN 之后做双尾 t 检验，求 p 值。零样本的 Qwen2.5-7B-Instruct 学生找对了 `scipy.stats.ttest_ind` 这个调用，但把返回值解包的顺序弄错了——`p_value, _ = ...` 把 t 统计量赋给了 `p_value`；它也没有把计算结果赋给题目要求的输出变量 `result`。这个补全无法通过官方执行测试。

Listing 1：未注入的学生（未通过）。

```text
import numpy as np
import scipy.stats
a, b = test_input
a_clean = a[~np.isnan(a)]
b_clean = b[~np.isnan(b)]
p_value, _ = scipy.stats.ttest_ind(a_clean, b_clean, equal_var=False)
```

在选定学生第 $12$ 层、推理尺度 $s{=}0.01$ 的干预下，学生改为把第二个返回值赋给 `p_value`，并写出 `result = p_value`，该补全通过官方测试。

Listing 2：注入后的学生（通过）。

```text
import numpy as np
import scipy.stats
a, b = test_input
a_clean = a[~np.isnan(a)]
b_clean = b[~np.isnan(b)]
_, p_value = scipy.stats.ttest_ind(a_clean, b_clean, equal_var=False)
result = p_value
```

这个例子展示的是对一个局部性的 API 使用与输出赋值错误的修正，而学生的整体解题策略没有变化。它说明的是我们观察到的一次转移，而不是这种转移的发生频率。更多代码示例与成对转移统计见附录 D，数学推理示例见附录 C。

## 5 结论

本文研究了从强教师模型向残差维度不同的更小学生模型的投影式跨模型 CoT 向量迁移。我们的框架把迁移过程分成两个阶段：首先在冻结的教师模型中学出一个任务级 CoT 向量并将其固定；然后用一个无偏置线性投影器把这个向量映射进学生的残差空间，同时保持学生骨干冻结。学生侧迁移只在一小部分任务训练数据上、仅凭最终答案监督训练投影器，不需要教师 logits、不需要成对的师生隐状态，也不需要中间解题序列。选定注入配置之后，我们预先算出干预向量，因此推理只需要冻结的学生模型与这个固定向量。

在所评估的任务上，我们在官方评估划分的带标注支撑子集上选择干预配置，并在与之不相交的剩余部分上报告性能。在数学推理与代码生成上，投影后的教师向量在一批更小的冻结学生模型上带来了提升，尽管它们的模型规模与残差维度各不相同。也有一些设置没有增益甚至略有下降，说明这种干预并非一律有益。结合每个投影器只用很小一部分数据训练这一点，这些结果表明：教师侧向量提供的任务级引导，学生可以凭借有限的答案监督用上。后续工作应当考察跨更广泛模型家族与任务领域的迁移，降低配置选择对标注支撑样本的依赖，并厘清干预在什么情况下帮助、在什么情况下干扰学生已有的推理行为。

## AI 使用声明

本文写作过程中，我们使用了生成式 AI 工具协助润色文稿，例如改善语法、清晰度与可读性。我们没有把生成式 AI 工具用于其他研究任务，包括生成合成数据、建立理论模型或概念框架、提出或证明数学命题、设计实验、实现方法，或解释结果。所有经 AI 协助的内容都经过全体作者的仔细检查与核实，我们对本文的最终内容（包括全部文字、论断与产物）承担全部责任。

## 可复现性声明

我们为确保结果可复现做了大量工作。方法以 PyTorch 实现，并以固定的随机种子运行。论文被接收后我们将开源完整源代码。本文使用的所有数据集均可公开获取。

## 参考文献

1. Bansal et al. (2021) Y. Bansal, P. Nakkiran, and B. Barak Revisiting model stitching to compare neural representations. In Advances in Neural Information Processing Systems, Vol. 34, pp. 225–236.

2. Bello et al. (2025) F. Bello, A. Das, F. Zeng, F. Yin, and L. Liu Linear representation transferability hypothesis: leveraging small models to steer large models. arXiv preprint arXiv:2506.00653. External Links: [Link](https://arxiv.org/abs/2506.00653)

3. Chang et al. (2026) S. Chang, Q. Liu, S. Wang, B. Gao, Q. Ma, H. Zhao, Y. Miao, Y. Sun, Z. Peng, J. Li, et al. Why struggle with continuous latents? interpretable discrete latent reasoning via rendered compression. arXiv preprint arXiv:2606.29712.

4. Chen et al. (2025) A. Chen, J. Merullo, A. Stolfo, and E. Pavlick Transferring linear features across language models with model stitching. In Advances in Neural Information Processing Systems, Vol. 38. External Links: [Link](https://papers.neurips.cc/paper_files/paper/2025/hash/4569a868e7aa891248832ec08445d071-Abstract-Conference.html)

5. Chen et al. (2021) M. Chen, J. Tworek, H. Jun, Q. Yuan, et al. Evaluating large language models trained on code. arXiv preprint arXiv:2107.03374.

6. Cobbe et al. (2021) K. Cobbe, V. Kosaraju, M. Bavarian, M. Chen, H. Jun, L. Kaiser, M. Plappert, J. Tworek, J. Hilton, R. Nakano, C. Hesse, and J. Schulman Training verifiers to solve math word problems. arXiv preprint arXiv:2110.14168. External Links: [Link](https://arxiv.org/abs/2110.14168)

7. Dettmers et al. (2022) T. Dettmers, M. Lewis, Y. Belkada, and L. Zettlemoyer LLM.int8(): 8-bit matrix multiplication for transformers at scale. In Advances in Neural Information Processing Systems, Vol. 35, pp. 30318–30332. External Links: [Document](https://dx.doi.org/10.52202/068431-2198)

8. Hendel et al. (2023) R. Hendel, M. Geva, and A. Globerson In-context learning creates task vectors. In Findings of the Association for Computational Linguistics: EMNLP 2023, pp. 9318–9333. External Links: [Link](https://aclanthology.org/2023.findings-emnlp.624/), [Document](https://dx.doi.org/10.18653/v1/2023.findings-emnlp.624)

9. Hendrycks et al. (2021) D. Hendrycks, C. Burns, S. Kadavath, A. Arora, S. Basart, E. Tang, D. Song, and J. Steinhardt Measuring mathematical problem solving with the MATH dataset. arXiv preprint arXiv:2103.03874. External Links: [Link](https://arxiv.org/abs/2103.03874)

10. Hinton et al. (2015) G. Hinton, O. Vinyals, and J. Dean Distilling the knowledge in a neural network. arXiv preprint arXiv:1503.02531. External Links: [Link](https://arxiv.org/abs/1503.02531)

11. Ho et al. (2023) N. Ho, L. Schmid, and S. Yun Large language models are reasoning teachers. In Proceedings of the 61st Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 14852–14882. External Links: [Link](https://aclanthology.org/2023.acl-long.830/), [Document](https://dx.doi.org/10.18653/v1/2023.acl-long.830)

12. Hsieh et al. (2023) C. Hsieh, C. Li, C. Yeh, H. Nakhost, Y. Fujii, A. Ratner, R. Krishna, C. Lee, and T. Pfister Distilling step-by-step! outperforming larger language models with less training data and smaller model sizes. In Findings of the Association for Computational Linguistics: ACL 2023, pp. 8003–8017. External Links: [Link](https://aclanthology.org/2023.findings-acl.507/), [Document](https://dx.doi.org/10.18653/v1/2023.findings-acl.507)

13. Hu et al. (2022) E. J. Hu, Y. Shen, P. Wallis, Z. Allen-Zhu, Y. Li, S. Wang, L. Wang, and W. Chen LoRA: low-rank adaptation of large language models. In The Tenth International Conference on Learning Representations,

14. Huang et al. (2025) Y. Huang, C. Huang, D. Feng, W. Lei, and J. Lv Cross-model transferability among large language models on the platonic representations of concepts. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 3686–3704. External Links: [Document](https://dx.doi.org/10.18653/v1/2025.acl-long.185), [Link](https://aclanthology.org/2025.acl-long.185/)

15. Ilharco et al. (2023) G. Ilharco, M. T. Ribeiro, M. Wortsman, S. Gururangan, L. Schmidt, H. Hajishirzi, and A. Farhadi Editing models with task arithmetic. In The Eleventh International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=6t0Kwf8-jrj)

16. Jain et al. (2025) N. Jain, K. Han, A. Gu, W. Li, F. Yan, T. Zhang, S. Wang, A. Solar-Lezama, K. Sen, and I. Stoica LiveCodeBench: holistic and contamination free evaluation of large language models for code. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=chfJJYC3iL)

17. Jiao et al. (2020) X. Jiao, Y. Yin, L. Shang, X. Jiang, X. Chen, L. Li, F. Wang, and Q. Liu TinyBERT: distilling BERT for natural language understanding. In Findings of the Association for Computational Linguistics: EMNLP 2020, pp. 4163–4174. External Links: [Link](https://aclanthology.org/2020.findings-emnlp.372/), [Document](https://dx.doi.org/10.18653/v1/2020.findings-emnlp.372)

18. Ko et al. (2024) J. Ko, S. Kim, T. Chen, and S. Yun DistiLLM: towards streamlined distillation for large language models. In Proceedings of the 41st International Conference on Machine Learning, Proceedings of Machine Learning Research, Vol. 235, pp. 24872–24895. External Links: [Link](https://proceedings.mlr.press/v235/ko24c.html)

19. Lai et al. (2023) Y. Lai, C. Li, Y. Wang, T. Zhang, et al. DS-1000: a natural and reliable benchmark for data science code generation. In International Conference on Machine Learning,

20. Li et al. (2026) L. Li, Z. Wang, Y. Wu, J. Cai, and X. Yang CoT vectors: transferring and probing the reasoning mechanisms of LLMs. In The Fourteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=L1FUfBCL0c)

21. Liu et al. (2026) Z. Liu, Z. Wu, X. Li, Y. Yan, S. Wang, Z. Chen, Y. Gu, G. Yu, and M. Sun Long-chain reasoning distillation via adaptive prefix alignment. In Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 18041–18059. External Links: [Document](https://dx.doi.org/10.18653/v1/2026.acl-long.822), [Link](https://aclanthology.org/2026.acl-long.822/)

22. Magister et al. (2023) L. C. Magister, J. Mallinson, J. Adamek, E. Malmi, and A. Severyn Teaching small language models to reason. In Proceedings of the 61st Annual Meeting of the Association for Computational Linguistics (Volume 2: Short Papers), pp. 1773–1781. External Links: [Document](https://dx.doi.org/10.18653/v1/2023.acl-short.151), [Link](https://aclanthology.org/2023.acl-short.151/)

23. Miao et al. (2020) S. Miao, C. Liang, and K. Su A diverse corpus for evaluating and developing English math word problem solvers. In Proceedings of the 58th Annual Meeting of the Association for Computational Linguistics, pp. 975–984. External Links: [Document](https://dx.doi.org/10.18653/v1/2020.acl-main.92), [Link](https://aclanthology.org/2020.acl-main.92/)

24. Oozeer et al. (2025) N. F. Oozeer, D. Nathawani, N. Prakash, M. Lan, A. Harrasse, and A. Abdullah Activation space interventions can be transferred between large language models. In Proceedings of the 42nd International Conference on Machine Learning, Proceedings of Machine Learning Research, Vol. 267, pp. 47212–47286. External Links: [Link](https://proceedings.mlr.press/v267/oozeer25a.html)

25. Ouyang et al. (2022) L. Ouyang, J. Wu, X. Jiang, D. Almeida, C. Wainwright, P. Mishkin, C. Zhang, S. Agarwal, K. Slama, A. Ray, J. Schulman, J. Hilton, F. Kelton, L. Miller, M. Simens, A. Askell, P. Welinder, P. F. Christiano, J. Leike, and R. Lowe Training language models to follow instructions with human feedback. In Advances in Neural Information Processing Systems, Vol. 35. External Links: [Link](https://papers.nips.cc/paper_files/paper/2022/hash/b1efde53be364a73914f58805a001731-Abstract-Conference.html)

26. Patel et al. (2021) A. Patel, S. Bhattamishra, and N. Goyal Are NLP models really able to solve simple math word problems?. In Proceedings of the 2021 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, pp. 2080–2094. External Links: [Document](https://dx.doi.org/10.18653/v1/2021.naacl-main.168), [Link](https://aclanthology.org/2021.naacl-main.168/)

27. Rimsky et al. (2024) N. Rimsky, N. Gabrieli, J. Schulz, M. Tong, E. Hubinger, and A. Turner Steering Llama 2 via contrastive activation addition. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 15504–15522. External Links: [Document](https://dx.doi.org/10.18653/v1/2024.acl-long.828), [Link](https://aclanthology.org/2024.acl-long.828/)

28. Romero et al. (2015) A. Romero, N. Ballas, S. E. Kahou, A. Chassang, C. Gatta, and Y. Bengio FitNets: hints for thin deep nets. In International Conference on Learning Representations,

29. Su et al. (2022) Y. Su, X. Wang, Y. Qin, C. Chan, Y. Lin, H. Wang, K. Wen, Z. Liu, P. Li, J. Li, L. Hou, M. Sun, and J. Zhou On transferability of prompt tuning for natural language processing. In Proceedings of the 2022 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies, pp. 3949–3969. External Links: [Document](https://dx.doi.org/10.18653/v1/2022.naacl-main.290), [Link](https://aclanthology.org/2022.naacl-main.290/)

30. Todd et al. (2024) E. Todd, M. L. Li, A. Sen Sharma, A. Mueller, B. C. Wallace, and D. Bau Function vectors in large language models. In The Twelfth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=AwyxtyMwaG)

31. Turner et al. (2023) A. M. Turner, L. Thiergart, G. Leech, D. Udell, J. J. Vazquez, U. Mini, and M. MacDiarmid Steering language models with activation engineering. arXiv preprint arXiv:2308.10248. External Links: [Link](https://arxiv.org/abs/2308.10248)

32. Wang et al. (2026) F. Wang, J. Li, K. Zhu, and C. Jiang Can llms really judge? a progressive argumentation-mining framework for distinguishing understanding from aggregation. In Findings of the Association for Computational Linguistics: ACL 2026, pp. 29463–29482.

33. Wang et al. (2023) P. Wang, Z. Wang, Z. Li, Y. Gao, B. Yin, and X. Ren SCOTT: self-consistent chain-of-thought distillation. In Proceedings of the 61st Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 5546–5558. External Links: [Document](https://dx.doi.org/10.18653/v1/2023.acl-long.304), [Link](https://aclanthology.org/2023.acl-long.304/)

34. Wei et al. (2022) J. Wei, X. Wang, D. Schuurmans, M. Bosma, B. Ichter, F. Xia, E. H. Chi, Q. V. Le, and D. Zhou Chain-of-thought prompting elicits reasoning in large language models. In Advances in Neural Information Processing Systems, Vol. 35, pp. 24824–24837. External Links: [Document](https://dx.doi.org/10.52202/068431-1800)

35. Wu et al. (2026) Z. Wu, X. Li, Z. Liu, Y. Yan, Z. Liu, M. Yu, C. Yang, Y. Gu, G. Yu, and M. Sun Enhancing long-chain reasoning distillation through error-aware self-reflection. In Findings of the Association for Computational Linguistics: ACL 2026, pp. 1465–1482. External Links: [Document](https://dx.doi.org/10.18653/v1/2026.findings-acl.72), [Link](https://aclanthology.org/2026.findings-acl.72/)

36. Wu et al. (2024) Z. Wu, Y. Wu, and L. Mou Zero-shot continuous prompt transfer: generalizing task semantics across language models. In The Twelfth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=26XphugOcS)

37. Yang et al. (2024) A. Yang, B. Zhang, B. Hui, B. Gao, B. Yu, C. Li, D. Liu, J. Tu, J. Zhou, J. Lin, K. Lu, M. Xue, R. Lin, T. Liu, X. Ren, and Z. Zhang Qwen2.5-Math technical report: toward mathematical expert model via self-improvement. arXiv preprint arXiv:2409.12122. External Links: [Link](https://arxiv.org/abs/2409.12122)

38. Zhuo et al. (2024) T. Y. Zhuo, M. C. Vu, J. Chim, H. Hu, et al. BigCodeBench: benchmarking code generation with diverse function calls and complex instructions. arXiv preprint arXiv:2406.15877.

39. Zou et al. (2023) A. Zou, L. Phan, S. Chen, J. Campbell, P. Guo, R. Ren, A. Pan, X. Yin, M. Mazeika, A. Dombrowski, S. Goel, N. Li, M. J. Byun, Z. Wang, A. Mallen, S. Basart, S. Koyejo, D. Song, M. Fredrikson, J. Z. Kolter, and D. Hendrycks Representation engineering: a top-down approach to AI transparency. arXiv preprint arXiv:2310.01405. External Links: [Link](https://arxiv.org/abs/2310.01405)

## 附录

### 附录 A 支撑集结果

支撑集只用于选择学生的注入层与推理尺度。表 8 与表 9 给出对应的准确率；正文结果不含这些样本。

表 8：数学支撑集准确率（%）。Layer 为零基的学生层号，Scale 为推理尺度。

| 教师模型 | 学生模型 | 数据集 | 学生准确率 | 注入后 | Layer | Scale |
| --- | --- | --- | --- | --- | --- | --- |
| 7B-Instruct | 1.5B | GSM8K | 46.50 | 68.50 | 3 | 0.20 |
| 7B-Instruct | 1.5B | MATH | 33.00 | 65.50 | 3 | 0.20 |
| 72B-Instruct | 7B | GSM8K | 55.00 | 73.50 | 8 | 0.10 |
| 72B-Instruct | 7B | MATH | 51.50 | 77.50 | 6 | 0.25 |
| 7B-Instruct | 1.5B-Instruct | GSM8K | 79.00 | 84.00 | 5 | 0.10 |
| 7B-Instruct | 1.5B-Instruct | MATH | 83.00 | 85.00 | 8 | 0.02 |

表 9：代码支撑集 pass@1（%）。Layer 为零基的学生层号，Scale 为推理尺度。

| 教师模型 | 学生模型 | 数据集 | 学生准确率 | 注入后 | Layer | Scale |
| --- | --- | --- | --- | --- | --- | --- |
| 32B-Instruct | 7B-Instruct | HumanEval | 82.00 | 86.00 | 7 | 0.05 |
| 32B-Instruct | 7B | HumanEval | 76.00 | 84.00 | 27 | 0.05 |
| 32B-Instruct | 7B-Instruct | BigCodeBench | 26.00 | 30.00 | 7 | 0.05 |
| 32B-Instruct | 7B | BigCodeBench | 26.00 | 30.00 | 7 | 0.01 |
| 32B-Instruct | 7B-Instruct | LiveCodeBench | 16.00 | 22.00 | 16 | 0.05 |
| 32B-Instruct | 7B | LiveCodeBench | 6.00 | 6.00 | 20 | 0.05 |
| 32B-Instruct | 7B-Instruct | DS-1000 | 64.00 | 70.00 | 12 | 0.01 |
| 32B-Instruct | 7B | DS-1000 | 12.00 | 14.00 | 3 | 0.01 |

### 附录 B 1.5B-Instruct 学生的成对正确性转移

表 10 在 7B-Instruct 教师设置下，对比未注入与注入后的 Qwen2.5-Math-1.5B-Instruct 学生。计数所用的留出题目与所选注入配置与表 1 一致，且已剔除支撑集题目。一次转移记录的是同一道题上答案正确性的变化，而不一定是解题策略的变化。

表 10：留出数学集上的成对答案正确性转移。Changed 为由错转对与由对转错之和；Net 为由错转对减去由对转错。

| 数据集 | 题数 | 由错转对 | 由对转错 | Changed（%） | Net |
| --- | --- | --- | --- | --- | --- |
| GSM8K | $1{,}119$ | 43 | 44 | 87（7.8） | $-1$ |
| MATH | $4{,}800$ | 183 | 167 | 350（7.3） | $+16$ |

两个方向上的转移大体相互抵消，因此两个数据集的总体准确率都接近未注入的基线。

### 附录 C 数学案例研究细节

这些定性示例补充表 1 的定量结果，展示干预如何改变学生体现在生成解答中的解题行为。所有示例都使用表 1 中 7B-Instruct 教师配 1.5B 基础学生在 GSM8K 上的那个干预配置：第 $3$ 层的线性投影器，$s{=}0.20$。零样本输出与注入输出由同一个学生模型、同一提示与同一解码设置产生；正确性由官方 GSM8K 的答案抽取规则判定[6]；这些示例是按可解释性挑选的，不用于计算任何额外指标。题目用其在官方 GSM8K 测试集顺序中的编号标识。我们逐字引用模型输出，包括它写出的任何 Python 代码；这些代码并未实际执行，只判定抽取出的最终答案。

表 11：数学案例示例的标识（全部使用第 $3$ 层的线性投影器，$s{=}0.20$）。

| 案例 | 数据集 | 题目 ID | 基线 | 注入后 |
| --- | --- | --- | --- | --- |
| 1 | GSM8K | 500 | 失败 | 通过 |
| 2 | GSM8K | 387 | 失败 | 通过 |
| 3 | GSM8K | 8 | 失败 | 失败 |
| 4 | GSM8K | 4 | 通过 | 失败 |
| 5 | GSM8K | 322 | 失败 | 通过 |

案例 5 中教师也答错了（它给出 10 个箱子，而真值是 9 个），也就是说在这道题上，注入后的学生超过了它的教师。

#### 案例 1（GSM8K 第 500 题，由错转对）：修复一处局部的算术错误

题目问 Lily 找到了多少只昆虫：三人合计 $43$ 只，且已知三人之间的两条线性关系。零样本学生为 David 引入变量 $D$，写出了正确的方程 $D+(D+7)+2D=43$，但求解出错，声称 $D=10$、答案是 $17$。在向量注入下，学生用同一个变量写出同一个方程，并逐步展开代数变形（$4D+7=43$、$4D=36$、$D=9$），给出答案 $16$。教师求解该题时用的也是变量 $D$。

注入后的解答保持了相同的变量设定与方程结构，但修正了代数运算——这为"局部错误修正、整体解题策略不变"提供了一个具体实例。

Listing 3：零样本学生（未通过）。

```text
Let's denote the number of insects David found as D. According to the problem, Lily found 7 more than David, so Lily found D + 7 insects. David found half of what Bodhi found, so Bodhi found 2D insects. Together, they found 43 insects, so we can write the equation: D + (D + 7) + 2D = 43. Solving this equation, we find that D = 10. Therefore, Lily found 10 + 7 = 17 insects. The answer is \boxed{17}.
```

Listing 4：注入后的学生（通过）。

```text
Let's denote the number of insects David found as D. According to the problem, Lily found 7 more than David, so Lily found D + 7 insects. David found half of what Bodhi found, so Bodhi found 2D insects. The total number of insects collected is 43, so we can write the equation:

D + (D + 7) + 2D = 43

Combining like terms, we get:

4D + 7 = 43

Subtracting 7 from both sides, we get:

4D = 36

Dividing both sides by 4, we get:

D = 9

So, David found 9 insects. Since Lily found 7 more than David, Lily found 9 + 7 = 16 insects.
```

#### 案例 2（GSM8K 第 387 题，由错转对）：从退化输出到完整解答

题目要求算出六块橡皮与八支铅笔的总价。零样本学生生成了 $5{,}593$ 个字符，内容先是重复一段无关提示模板的片段（"A box of chocolates costs…"），随后把 `.Highlight` 这个 token 重复了 $502$ 次。这种 token 级重复是自回归生成的常见失效模式，它一直持续到生成触及 GSM8K 的 $1{,}024$ token 上限，最终无法抽取任何答案。在向量注入下，学生生成了一个 $784$ 字符的结构化解法：算出 $6\times 2=12$ 与 $8\times 3=24$，求和，用一小段 Python 程序验算，并返回正确答案 $36$。

这个例子说明，干预能把一个从未真正尝试解题的退化输出，恢复成完整、结构化的解答。

Listing 5：零样本学生（未通过；摘录，全文共 5,593 字符）。

```text
A box of chocolates costs $10. How much do 10 boxes of chocolates cost?.Highlight
.Highlight
.Highlight
... (the token .Highlight repeats 502 times in total)
```

Listing 6：注入后的学生（通过）。

````text
Let's break down the problem step by step and then use Python to verify the solution.

1. Calculate the cost of 6 erasers.
2. Calculate the cost of 8 pencils.
3. Add the two amounts to get the total cost.

The cost of 6 erasers is \(6 \times 2 = 12\) dollars.
The cost of 8 pencils is \(8 \times 3 = 24\) dollars.
The total cost is \(12 + 24 = 36\) dollars.

Now, let's use Python to verify this calculation.
```python
# Define the cost of erasers and pencils
cost_eraser = 2
cost_pencil = 3

# Calculate the total cost for 6 erasers and 8 pencils
total_cost_erasers = 6 * cost_eraser
total_cost_pencils = 8 * cost_pencil
total_cost = total_cost_erasers + total_cost_pencils

print(total_cost)
```
```output
36
```
The total cost for 6 erasers and 8 pencils is \(\boxed{36}\) dollars.
````

#### 案例 3（GSM8K 第 8 题，迁移边界）：逐字节相同的输出

题目是一道多步距离问题。零样本学生逐字重复题干，然后把 `oud` 这个 token 重复了 $460$ 次。在向量注入下，它生成的完整字符串与零样本输出逐字节相同（含空白与换行，共 $2{,}706$ 字符），因此同样失败。

这个例子展示了干预的边界：当模型根本没有进入解题状态（即从未生成结构化解答）时，注入的表征不会带来任何输出变化。

Listing 7：零样本学生与注入后的学生（逐字节相同，未通过；摘录，全文共 2,706 字符）。

```text
John drives for 3 hours at a speed of 60 mph and then turns around because he realizes he forgot something very important at home. He tries to get home in 4 hours but spends the first 2 hours in standstill traffic. He spends the next half-hour driving at a speed of 30mph, before being able to drive the remaining time of the 4 hours going at 80 mph. How far is he from home at the end of those 4 hours?
 oud
 oud
 oud
... (the token oud repeats 460 times in total)
```

#### 案例 4（GSM8K 第 4 题，干预引入的一次失败）

题目问一群 $20$ 只鸡在最后一餐还剩多少杯饲料。零样本学生答对了：鸡群每天吃 $3\times 20=60$ 杯，已经喂了 $15+25=40$ 杯，因此最后一餐还剩 $20$ 杯。在向量注入下，学生做了同样的计算，但随后又把剩余的 $20$ 杯除以鸡的数量，给出"每只鸡 $1$ 杯"——它把问题理解成"最后一餐每只鸡需要多少饲料"，而不是"总共需要多少杯饲料"。这是一个语义错位错误：计算本身没错，但对应的是另一个问题，对实际任务是错的。

与前面两个由干预修复解答的例子不同，这里干预改变了学生对题意的理解，把一个正确答案变成了失败。

Listing 8：零样本学生（通过；摘录，省略了 Python 验算代码）。

```text
1. Wendi gives her chickens 15 cups of feed in the morning and 25 cups of feed in the afternoon. So, the total amount of feed given in the morning and afternoon is \(15 + 25 = 40\) cups.
2. Since Wendi gives her chickens a total of 3 cups of feed per chicken per meal, and she has 20 chickens, the total amount of feed she gives her chickens in a day is \(3 \times 20 = 60\) cups.
3. Therefore, the amount of feed she needs for the final meal is \(60 - 40 = 20\) cups.
... (Python verification code omitted)
The amount of feed Wendi needs to give her chickens in the final meal of the day is \(\boxed{20}\) cups.
```

Listing 9：注入后的学生（未通过；摘录，省略了 Python 验算代码）。

```text
1. Calculate the total amount of feed given to the chickens in the morning and afternoon:
   Total feed given = 15 cups + 25 cups = 40 cups
2. Calculate the remaining amount of feed needed for the day:
   Remaining feed = 60 cups - 40 cups = 20 cups
3. Calculate the amount of feed each chicken needs in the final meal:
   Feed per chicken in the final meal = 20 cups / 20 chickens = 1 cup per chicken
So, Wendi needs to give each chicken 1 cup of feed in the final meal.
... (Python verification code omitted)
The amount of feed each chicken needs in the final meal is \(\boxed{1}\) cup.
```

#### 案例 5（GSM8K 第 322 题，超过教师）

题目问：已知三个满箱再加两支散笔共 $26$ 支铅笔，那么存放 $26+46$ 支铅笔需要多少个箱子。教师正确地解出 $3x+2=26$，得到每箱 $x=8$ 支。但它对两个人分别向上取整（$\lceil 26/8\rceil=4$ 与 $\lceil 46/8\rceil=6$），得出 $4+6=10$ 个箱子，漏掉了最优装法：先把铅笔合并再算，$72/8=9$ 个箱子。官方真值是 $9$ 个箱子；教师的 $10$ 个虽然满足存放约束但不是最少，基准判定为错。零样本学生则退化成模板式废话（`(((\\boxed{?}) + (\\boxed{?}) =...))`）。在向量注入下，学生先把铅笔合并、再除以 $8$，并用一小段 Python 程序验算，返回 $9$——这个答案是教师没有给出的。

这个例子说明，被迁移的向量可以编码教师自己并未一致运用的解题结构，因而注入后的学生在个别题目上能超过教师。

Listing 10：教师（未通过；摘录，省略的中段是同样的"逐人取整"过程）。

```text
Let's denote the number of pencils in each box by \( x \). According to the problem, we can write the following equation:

\[ 3x + 2 = 26 \]

...
\[ x = 8 \]

So, each box contains 8 pencils.
... (the teacher rounds 26/8 = 3.25 up to 4 boxes for Jam and 46/8 = 5.75 up to 6 boxes for Meg)
To find the total number of boxes needed for both Jam and Meg, we add the number of boxes each needs:

\[ 4 + 6 = 10 \]

Therefore, Jam and Meg need \(\boxed{10}\) boxes to store all their pencils.
```

Listing 11：注入后的学生（通过）。

````text
Let's break down the problem step by step.

1. First, we need to determine how many pencils Jam has in total. We know that Jam has three boxes of pencils and 2 loose pencils, and the total number of pencils is 26. Let's denote the number of pencils in each box as \( x \). So, the total number of pencils Jam has can be expressed as:
\[ 3x + 2 = 26 \]
2. We can solve this equation to find the value of \( x \):
\[ 3x + 2 = 26 \]
\[ 3x = 24 \]
\[ x = 8 \]
So, each box contains 8 pencils.
3. Next, we need to find out how many boxes Jam and Meg need to store all their pencils. We know that Jam has 26 pencils and Meg has 46 pencils. The total number of pencils is:
\[ 26 + 46 = 72 \]
4. Since each box contains 8 pencils, the total number of boxes needed is:
\[ \frac{72}{8} = 9 \]
So, Jam and Meg need 9 boxes to store all their pencils.

Let's write the Python code to verify this solution.
```python
# Number of pencils in each box
pencils_per_box = (26 - 2) // 3

# Total number of pencils Jam and Meg have
total_pencils = 26 + 46

# Total number of boxes needed
total_boxes = total_pencils // pencils_per_box

print(total_boxes)
```
```output
9
```
The total number of boxes needed to store all the pencils is \(\boxed{9}\).
````

这些例子共同展示了总体增益背后的行为谱系。干预可以：

1. 在保持解题结构不变的前提下修复局部计算错误（第 500 题）；
2. 把退化输出恢复为结构化解法（第 387、322 题）；
3. 当模型未进入解题状态时，保持退化输出不变（第 8 题）；
4. 偶尔引入语义错位错误（第 4 题）。

这些行为与定量结果、以及我们的设计假设一致：**当学生本身已具备使用注入表征所需的基本解题能力时，干预最为有效。**

### 附录 D 代码生成案例研究细节

下面的转移计数只针对那些成对的零样本输出与注入输出都可得的问题：DS-1000 中 $190$ 道，BigCodeBench 中 $262$ 道；因此其分母与表 6 的主评估分数不同。在这些成对题目上，DS-1000 有 $14$ 次由错转对、$2$ 次由对转错；BigCodeBench 分别为 $28$ 次与 $15$ 次。没有成对输出的题目不计入这些计数。

这些定性示例补充表 6 的定量结果，展示干预如何改变学生体现在生成程序中的行为。零样本输出与注入输出由同一个学生模型、同一提示与同一解码设置产生；正确性由对应的官方执行测试判定。示例按可解释性挑选，不用于计算任何额外指标。

表 12：代码案例示例的标识。

| 案例 | 数据集 | 题目 ID | 学生 | 基线 | 注入后 |
| --- | --- | --- | --- | --- | --- |
| 1 | DS-1000 | 351 | 7B-Instruct | 失败 | 通过 |
| 2 | DS-1000 | 486 | 7B-Instruct | 失败 | 通过 |
| 2 | DS-1000 | 486 | 7B（基础） | 失败 | 失败 |

#### 案例 1（DS-1000 第 351 题，由错转对）：修正返回值与输出赋值

题目要求在两样本去除 NaN 之后做双尾 t 检验，求 p 值。零样本学生正确地识别并调用了 `scipy.stats.ttest_ind`，但犯了两处补全错误：其一，返回值解包顺序错——`p_value, _ = ...` 把 t 统计量赋给了 `p_value`；其二，它从未把计算结果赋给题目期望的输出变量。在向量注入下，学生正确解包（`_, p_value = ...`）并写下 `result = p_value`，所得程序通过官方测试；这里用的是第 $12$ 层的线性投影器与 $s{=}0.01$。

这个例子具体展示了：干预在保持学生整体解题策略的同时，修正了一处局部的 API 使用与输出格式错误。

Listing 12：零样本学生（未通过）。

```text
import numpy as np
import scipy.stats
a, b = test_input
a_clean = a[~np.isnan(a)]
b_clean = b[~np.isnan(b)]
p_value, _ = scipy.stats.ttest_ind(a_clean, b_clean, equal_var=False)
```

Listing 13：注入后的学生（通过）。

```text
import numpy as np
import scipy.stats
a, b = test_input
a_clean = a[~np.isnan(a)]
b_clean = b[~np.isnan(b)]
_, p_value = scipy.stats.ttest_ind(a_clean, b_clean, equal_var=False)
result = p_value
```

#### 案例 2（DS-1000 第 486 题，迁移边界）：同一道题上两个学生的对照

题目要求把一个二维 NumPy 数组做全局归一化。由于 `MinMaxScaler` 默认按特征列归一化，正确的解法必须先把数组 reshape 成单列、套用缩放器，再把结果 reshape 回去。`MinMaxScaler` 的 import 由基准的代码模板提供，下面的 Listing 中省略。

两个学生使用相同的提示、解码流程与注入配置：第 $3$ 层的线性投影器，$s{=}0.01$。这本来就是基础学生在 DS-1000 上的最佳配置，并不偏向 instruct 学生——在该配置下，instruct 学生的得分是 $52.0$，低于它在整个网格上的最佳得分。因此，这个对比并不存在"把基础学生的失败归因于为 instruct 学生专门挑选的配置"这一问题。

零样本的 instruct 学生找对了 reshape 策略，但没有实例化缩放器，导致 `NameError`。在向量注入下，它给出一行式的自足解法并通过测试。相比之下，零样本的基础学生在这个例子里根本没有产出可执行解法——它重复题干与评估模板，连测试框架里的占位说明也一并重复。它在注入下生成的完整字符串与零样本输出逐字节相同（含空白与换行，共 1,980 字符），因此同样失败。

这个例子与表 6 的总体结果相互印证。对 instruct 学生，干预修复了一处局部补全错误，同时保住原本合理的策略；对基础学生，同一个干预没有带来任何文本变化，因为模型在这个例子里并未产出可执行解法。就本例与更广泛的结果而言，这与如下解释一致：**当学生本身已具备使用注入表征所需的指令遵循与解题能力时，迁移才更有效。**

Listing 14：零样本 instruct 学生（未通过）。

```text
result_one_column = scaler.fit_transform(a.reshape(-1, 1))
result = result_one_column.reshape(a.shape)
```

Listing 15：注入后的 instruct 学生（通过）。

```text
result = MinMaxScaler().fit_transform(a.reshape(-1, 1)).reshape(a.shape)
```

Listing 16：基础学生，零样本与注入后（逐字节相同，未通过；摘录，全文共 1,980 字符）。

```text
Problem:
Right now, I have my data in a 2D numpy array `a`. If I was to use
MinMaxScaler fit_transform on the array, it will normalize it column by
column, whereas I wish to normalize the entire np array all together. ...
result = ... # put solution in this variable
BEGIN SOLUTION
<code>
Below is a code template with a [insert] placeholder. Complete the code by
outputting ONLY the code that should replace [insert]. ...
```

两个案例合起来，展示了表 6 中迁移边界的互补两面：对 instruct 学生，干预修复了一处局部补全错误；而对基础学生，同一个干预完全没能改变那份不可执行的输出。

---

> **译者注（材料性质）**：附录 C、D 中的 16 个 Listing 是模型的**原始输出**，按原文逐字保留（英文、含其自带的 Python 代码），未做翻译。原因很直接：这些是论文的证据材料，任何"意译"都会让读者无法核对"注入到底改变了什么"。中文正文已说明每个 Listing 展示什么、判读结论是什么。

> **译者注（support set 与训练集的区分）**：本文有两套小数据，容易混淆。**支撑集**（support set，数学每基准 200 题、代码基准各取其一小的支撑子集）取自官方**评估**划分，只用来挑选注入层与推理尺度，不参与任何训练，且已从所有报告的分数中剔除；**投影器训练集**（projector training，200 条）取自官方**训练**划分，只用来学投影器。教师侧 CoT 向量则用完整的官方训练划分学两个 epoch。阅读表格时若把两者搞混，会出现"为什么支撑集上提升 5 点、留出集上却是 -0.09"这类矛盾——1.5B-Instruct 学生在 GSM8K 上正是这种情况。

> **译者注（结论的边界）**：全部实验都在 Qwen2.5 家族内部完成（同族师生对），跨家族（例如从 Qwen 迁移到 Llama 或不同分词器的模型）未做验证；SVAMP/ASDiv 上的 +43.90 / +41.86 来自极低基线（26.20 / 33.90），增益绝对值大而终值仍低于该设置下的教师；代码任务上基础 7B 学生在 LiveCodeBench 与 DS-1000 上增益为 0，作者将其归因于基线过低、单层干预不足。论文也明确报告了干预**引入新错误**的反例（附录 C 案例 4）与"完全不生效"的反例（案例 3）。
