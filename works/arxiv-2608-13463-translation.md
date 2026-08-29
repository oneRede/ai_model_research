---
sourceTitle: "MLLM‑Routed Heterogeneous Ensembles for Robust Cross‑Dataset Image Classification"
sourceUrl: "https://arxiv.org/html/2608.13463v2"
title: "基于MLLM路由的异构集成模型：实现鲁棒的跨数据集图像分类"
author: "Daniel Perkins, John Squires, Janou Milligan, Chandra Raskoti, Linda Ungerboeck"
date: "2026-08-27"
language: "zh-CN"
translator: "Claude (Opus 5)"
translatedAt: "2026-08-29"
pipelineRunId: "batch-20260829-arxiv-2608-13463"
pipelineSource: "translate/batch-20260829-arxiv-2608-13463/works-ready/arxiv-2608-13463-translation.md"
sourceFigureCount: 4
tags:
  - 多模态大模型
  - 计算机视觉
  - 集成学习
  - 零样本学习
  - 模型路由
  - MLLM
  - 跨域分类
---
# 基于MLLM路由的异构集成模型：实现鲁棒的跨数据集图像分类

Daniel Perkins 邮箱：[dperki16@vols.utk.edu](mailto:dperki16@vols.utk.edu) 单位：美国田纳西大学，田纳西州诺克斯维尔 单位：布雷德森跨学科研究与研究生教育中心    John Squires 邮箱：[jyv397@vols.utk.edu](mailto:jyv397@vols.utk.edu) 单位：美国田纳西大学，田纳西州诺克斯维尔    Janou Milligan 邮箱：[jmillig5@vols.utk.edu](mailto:jmillig5@vols.utk.edu) 单位：美国田纳西大学，田纳西州诺克斯维尔 单位：布雷德森跨学科研究与研究生教育中心    Chandra Raskoti 邮箱：[craskoti@vols.utk.edu](mailto:craskoti@vols.utk.edu) 单位：美国田纳西大学，田纳西州诺克斯维尔    Linda Ungerboeck 邮箱：[lungerbo@vols.utk.edu](mailto:lungerbo@vols.utk.edu) 单位：美国田纳西大学，田纳西州诺克斯维尔 单位：布雷德森跨学科研究与研究生教育中心

###### 摘要

现代图像分类模型在单个特定任务数据集上训练时表现优异，但往往难以在不同域和难度级别上泛化。我们提出了ARMDIL，一个使用大语言模型的自适应多域图像分类路由器。ARMDIL是一个集成系统，使用多模态大语言模型（MLLM，Multi-Modal Large Language Model）智能体动态地将每张图像路由到最合适的视觉骨干网络。我们的多样化集成采用了卷积神经网络（CNN，Convolutional Neural Network）中的ResNet、自监督表示学习（SSL，Self-Supervised Learning）模型和视觉语言模型（VLM，Vision Language Model），每个模型都在由多个具有不同分布和特征的图像数据集构建的统一标签空间上训练。实证评估揭示了每种架构在不同视觉域上的独特能力和脆弱性。我们的研究证明，ARMDIL能够有效平衡这些差异，其性能可与专用的基于训练的路由器相媲美。此外，它通过简单的提示修改来整合新信息，大幅提高了适应性，同时通过自然语言推理过程增强了可解释性。这些跨数据集图像分类方面的进展，为构建更可靠的通用视觉系统（如AI助手和自主机器人）奠定了基础。

###### 关键词

跨域图像分类、智能体路由、大语言模型、集成学习、视觉语言模型、自监督学习

### 1 引言

现代图像分类系统越来越多地部署在广泛的真实世界环境中，从医学影像和农业到人脸识别和自动驾驶。例如，应用于MRI扫描的分类模型帮助临床医生诊断脑肿瘤，而嵌入自动驾驶车辆的模型对于检测道路危险至关重要。尽管当代模型在这些特定、孤立的域内取得了显著的准确率，但视觉问题的巨大多样性带来了一个关键挑战：为一个任务高度优化的模型经常在另一个任务上失败。例如，胸部X光片的结构细微差别与自然图像以物体为中心的特性几乎没有共同特征。

卷积神经网络（CNN）[^37]和视觉Transformer（ViT，Vision Transformer）[^13]是最早在单一任务上取得高度成功的模型，它们用建模空间关系的操作替代了全连接线性层。虽然这些标准深度学习架构在其训练分布内表现优异，但将它们适配到新任务或不断演变的分类目标需要大量重新训练。这种对海量标注数据集和计算资源的持续需求限制了它们在动态真实世界场景中的鲁棒性和适用性。

自监督图像表示学习（SSL）[^11]和视觉语言模型（VLM）[^31]可以通过大规模预训练学习可迁移的图像表示来缓解其中一些问题。当SSL或VLM作为专门分类模型的预训练骨干网络部署时，网络不再需要从头学习那么多基础视觉概念。这加速了整体训练时间，并减少了对大型标注数据集的依赖。然而，微调单个骨干网络往往会将模型锁定在特定任务目标上，阻碍跨域泛化。

![Refer to caption](imgs/img-001-system_overview.png)

Refer to caption

克服这种单模型局限性的常见策略是部署多样化架构的集成。然而，传统的密集集成无法区分专家的专业化能力，而动态路由方法[^2][^10]则是刚性且不可解释的。自然语言处理领域的最新进展提供了一个有前景的替代方案：利用多模态大语言模型（MLLM）作为智能体[^54]。MLLM智能体能够对视觉输入进行智能推理，从而确定哪个专用骨干网络最适合处理特定实例，而不是穷尽地执行所有模型。这有效地消除了集成黑盒，为开发者提供了透明、可解释的控制，以决定每张图像的处理方式。

我们提出了一个通过智能体路由视角执行跨数据集图像分类的框架（图1）。我们的专门"工具包"整合了异构架构族，包括ResNet、SSL和VLM。每个模型在跨越多个不同数据集的统一标签空间上单独训练。在推理时，MLLM智能体动态分析输入图像并选择单个骨干网络。通过用MLLM提示替代黑盒、训练密集型路由，我们的方法提供了一个高度适应性的集成，在性能上与专门的路由器相匹配，同时提供可解释的自然语言推理和控制。

### 2 相关工作

#### 2.1 图像分类的视觉骨干网络

现代图像分类依赖于两种不同的架构范式。CNN随着AlexNet[^26]而流行，并通过ResNet[^21][^38]得到扩展，利用卷积和池化操作。ViT[^13]用基于注意力的Transformer机制替代了卷积。尽管它们可以在特定任务上达到最先进的结果，但ViT通常需要大量数据才能达到最佳性能。

为了减轻对精心标注数据集的依赖，SSL利用未标注数据学习任务无关的表示，编码图像中固有的结构属性。这个领域发展迅速，从SimCLR[^7]和MoCO[^20]等对比框架，到BYOL[^17]、SimSiam[^8]、Barlow Twins[^55]和DINO[^5][^36][^44]等非对比自蒸馏模型。这些模型通常基于ResNet和/或ViT。它们都可以作为带有训练好的分类头的骨干网络来实现。

另一方面，VLM在图像与其自然语言描述之间构建了共享的多模态空间。CLIP[^39]和SigLIP[^56]对齐图像-文本对，将视觉模式与语义理解联系起来。VLM最初设计用于零样本分类；每张图像被分配到文本嵌入与图像嵌入具有最高余弦相似度的标签。然而，它们也被用作监督分类的冻结骨干网络[^57]。

#### 2.2 集成与跨数据集鲁棒性

多项研究探索了结合ViT和/或ResNet用于特定任务的集成[^28][^42][^40][^1][^45][^34][^3]。由于异构架构关注不同的语义特征[^4][^47]，结合它们可以产生更准确和鲁棒的结果。标准融合策略通常连接特征表示或采用多数投票。更高级的方法，如神经Logit控制器（NLC，Neural Logit Controller）[^35]，学习输入相关的温度来动态组合多个骨干网络的logit以形成最终预测。

为了避免执行集成中的每个模型，其他方法使用学习型路由器作为元分类器，将输入动态映射到单个专家[^10]。例如，Expert Gate在每个专家旁边训练自编码器以学习域特定的表示。在测试时，输入被专门路由到其自编码器产生最低重建误差的专家[^2]。通过为每个输入选择单个骨干网络，这些方法成功地规避了标准融合集成所需的穷尽计算。

尽管各有优势，融合和动态路由方法都存在根本的结构刚性问题。使这些系统适应新任务或域非常繁琐；即使引入一个新的专家或域也需要重新训练整个NLC融合控制器或路由器。此外，这两种范式都作为完全的黑盒运行，无法为开发者提供对决策过程的可解释或语义控制。

除了这些结构局限性之外，标准集成几乎完全是为狭窄域设计的。关于多域图像分类挑战的研究工作有限，而多域图像分类要求系统必须处理完全不相交的分布和任务（例如，医学、航空、面部和自然图像）。此外，据我们所知，现有工作没有通过将所有主要深度学习架构族（ResNet、SSL和VLM）整合到统一集成中来解决这种跨数据集异构性问题。

#### 2.3 多模态大语言模型

自然语言处理的最新进展已经将大语言模型（LLM，Large Language Model）从被动文本生成器演变为目标导向的智能体。通过高级推理框架[^18][^49][^50]和外部工具的集成[^14][^48][^54]，现代LLM可以通过评估提示并动态将其路由到最合适的外部软件模块来处理复杂任务。当用户需要AI执行超出其静态训练数据限制的任务时，例如查询实时数据库、执行复杂的数学计算或与外部API交互，这提高了结果质量。

诸如HuggingGPT[^43]、VisProg[^19]、ViperGPT[^46]、PhenoAssistant[^6]和Meng等人开发的少样本规划器[^33]等系统，已经证明了使用LLM作为中央控制器将子任务委托给专门的视觉模型的可行性。然而，这些框架主要将基于文本的指令路由到不同的功能工具（例如，选择目标检测器与OCR模块）。Jiang等人将智能体直接嵌入分类管道[^25]，但专注于生成人类可读的概念，而不是通过异构集成提高准确率。

MLLM[^30][^53]通过原生集成视觉理解来扩展LLM。然而，最近的研究强调，依赖MLLM作为独立的图像分类器通常会产生次优的准确率，不如专门的骨干网络[^32]。利用MLLM智能路由跨异构基础架构的视觉输入以进行跨域分类的具体扩展，在文献中仍然是一个很大程度上未被探索的空白。

### 3 方法论

我们提出了ARMDIL：一个使用LLM的自适应多域图像分类路由器（图1）。给定一组分类模型（专家），每个都在各自的域中表现出色，ARMDIL利用MLLM预测给定图像的视觉域。然后，我们的框架将图像路由到最优专家进行分类。这种方法为标准集成提供了一个可解释且适应性强的替代方案，产生自然语言推理过程，并允许我们在不重新训练的情况下整合新知识。

#### 3.1 跨域数据集

为了建立ARMDIL的目标域并评估跨域鲁棒性，我们首先定义一个统一数据集，该数据集在四个公开图像分类基准上聚合样本和标签：

这些数据集被刻意选择以跨越不同的视觉域，确保对我们智能体路由能力的严格测试。为了确保稳定的训练，我们选择的数据集在大小、分辨率和类别数量上都相似。然而，它们在域和难度上差异显著，需要使用有效的路由器。

#### 3.2 异构专家

我们集成的候选者从表现最佳的ResNet和ViT（SSL和VLM）中选择。所有模型使用预训练权重，并在统一数据集上进行微调。虽然ARMDIL可以动态路由到任何分类器，但我们特别采用这种联合形式进行评估。共享的标签空间确保如果MLLM将图像路由到次优专家，所选分类器仍然可以输出有效预测。

表1：每种训练场景的数据分布。前四行表示域偏斜（倾斜）配置。例如，第二行说明了训练集严重偏向（70%）CIFAR10时的分布。最后一行表示所有四个域的平衡基线。

| Bias | CIFAR10 | FER2013 | EuroSAT | O-MNIST |
| --- | --- | --- | --- | --- |
| CIFAR10 | 70% | 10% | 10% | 10% |
| FER2013 | 10% | 70% | 10% | 10% |
| EuroSAT | 10% | 10% | 70% | 10% |
| O-MNIST | 10% | 10% | 10% | 70% |
| Balanced | 25% | 25% | 25% | 25% |

虽然所有候选网络都在统一空间上训练，但它们通过加权采样专门化为域专家。通过配置数据加载器以保证目标数据集70%的代表性（表1），我们迫使网络将其学习的特征严重偏向该主要域。这产生了一个高度适应其目标分布但在代表性不足的数据上有意次优的专家。我们还在平衡的均匀分布上训练模型作为基线。

##### 3.2.1 ResNet

ResNet[^21]擅长提取精确的局部特征，与ViT和VLM相比具有高参数效率。这使得它们对于严重依赖独特纹理、形状和边缘的领域（如医学影像）特别有效。然而，它们倾向于过拟合特定的训练分布，在同时建模多个异构域时，其性能往往会下降。对于我们的候选专家，我们使用ImageNet预训练权重[^24]初始化ResNet-50网络，并在表1概述的采样方案下进行微调。

##### 3.2.2 SSL

我们的第二组域专家采用基于SSL的ViT模型。这些模型特别适合复杂的视觉域，例如面部识别，在这些领域获取密集标注的数据具有挑战性，但仍然需要高分辨率的结构理解。我们使用DINO模型，因为它们具有最先进的性能；它们的自蒸馏目标产生高度鲁棒的表示，只需要最小的下游适配。我们的实现利用了DINOv2（ViT-L/14）[^36]和最近推出的DINOv3（ViT-L/16）[^44]。这些模型在Meta的LVD数据集的变体上进行预训练。

##### 3.2.3 VLM

我们的最后一组域专家采用基于VLM的分类器。VLM非常适合广泛的视觉域，其中视觉特征与人类可解释的概念密切对应。此外，由于它们的表示不受限于固定的预定义标签空间，因此它们在不同域上泛化得很鲁棒。我们采用OpenCLIP的ViT-L/14，在LAION-2B[^41]上预训练。我们不依赖余弦相似度进行分类，而是在统一标签空间上附加一个线性分类头。为了进一步使模型适应我们的任务，我们保持CLIP权重冻结，并在视觉Transformer块的MLP层中注入LoRA适配器[^23]。

#### 3.3 ARMDIL

##### 3.3.1 MLLM路由器

在训练异构专家之后，为每个域实现最高验证准确率的专家被部署为工具。ARMDIL采用MLLM作为元分类器和域路由器。为了确保可重复性，我们使用Gemma-4-12B[^16]的Unsloth UD-Q5量化版本，这是一个可以在本地运行的小型模型。给定图像和图像质量评估作为输入，MLLM选择五个域之一，将图像路由到相应的专家进行分类（图1）。

<svg id="S3.F2.pic1" height="671.39" overflow="visible" version="1.1" viewBox="0 0 477.38 671.39" width="477.38"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,671.39) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#404040;" fill="#404040" fill-opacity="1.0"><path style="stroke:none" d="M 0 8.57 L 0 662.83 C 0 667.56 3.84 671.39 8.57 671.39 L 468.81 671.39 C 473.54 671.39 477.38 667.56 477.38 662.83 L 477.38 8.57 C 477.38 3.84 473.54 0 468.81 0 L 8.57 0 C 3.84 0 0 3.84 0 8.57 Z"></path></g><g style="--ltx-fill-color:#F9F9F9;" fill="#F9F9F9" fill-opacity="1.0"><path style="stroke:none" d="M 0.69 8.57 L 0.69 649.95 L 476.68 649.95 L 476.68 8.57 C 476.68 4.22 473.16 0.69 468.81 0.69 L 8.57 0.69 C 4.22 0.69 0.69 4.22 0.69 8.57 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 10.16 657.27)"><foreignObject style="--ltx-fo-width:28.72em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.18" overflow="visible" transform="matrix(1 0 0 -1 0 9.49)" width="397.4"><span id="S3.F2.pic1.1" style="width:28.72em;"><span id="S3.F2.pic1.1.1"><span id="S3.F2.pic1.1.1.1" style="--ltx-fg-color:#FFFFFF;">System Prompt</span></span> </span></foreignObject></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 10.16 12.85)"><foreignObject style="--ltx-fo-width:33.03em;--ltx-fo-height:45.36em;--ltx-fo-depth:0.19em;font-size:10pt;" height="630.32" overflow="visible" transform="matrix(1 0 0 -1 0 627.63)" width="457.04"><span id="S3.F2.pic1.2" style="width:33.03em;"><span id="S3.F2.pic1.2.1"><span id="S3.F2.pic1.2.1.1" style="--ltx-fg-color:#000000;">You are an image domain classifier. You receive an image together with basic image-quality statistics for it. Use both to classify the image into exactly one domain: GENERAL, MEDICAL, GEOGRAPHIC, FACIAL, or UNSURE.</span></span> <span id="S3.F2.pic1.2.2"><span id="S3.F2.pic1.2.2.1" style="--ltx-fg-color:#000000;">Definitions:</span></span> <span id="S3.I2"><span id="S3.I2.i1" style="list-style-type:none;">• <span id="S3.I2.i1.p1"><span id="S3.I2.i1.p1.1"><span id="S3.I2.i1.p1.1.1" style="--ltx-fg-color:#000000;">GENERAL:</span> <span id="S3.I2.i1.p1.1.2" style="--ltx-fg-color:#000000;">Everyday objects, animals, or vehicles (natural-image content).</span></span></span></span> <span id="S3.I2.i2" style="list-style-type:none;">• <span id="S3.I2.i2.p1"><span id="S3.I2.i2.p1.1"><span id="S3.I2.i2.p1.1.1" style="--ltx-fg-color:#000000;">MEDICAL:</span> <span id="S3.I2.i2.p1.1.2" style="--ltx-fg-color:#000000;">Medical scans, pathology slides, organ cross-sections, anatomical imagery.</span></span></span></span> <span id="S3.I2.i3" style="list-style-type:none;">• <span id="S3.I2.i3.p1"><span id="S3.I2.i3.p1.1"><span id="S3.I2.i3.p1.1.1" style="--ltx-fg-color:#000000;">GEOGRAPHIC:</span> <span id="S3.I2.i3.p1.1.2" style="--ltx-fg-color:#000000;">Satellite imagery, aerial views, terrain environments.</span></span></span></span> <span id="S3.I2.i4" style="list-style-type:none;">• <span id="S3.I2.i4.p1"><span id="S3.I2.i4.p1.1"><span id="S3.I2.i4.p1.1.1" style="--ltx-fg-color:#000000;">FACIAL:</span> <span id="S3.I2.i4.p1.1.2" style="--ltx-fg-color:#000000;">Human faces, facial expressions, and portraits.</span></span></span></span> <span id="S3.I2.i5" style="list-style-type:none;">• <span id="S3.I2.i5.p1"><span id="S3.I2.i5.p1.1"><span id="S3.I2.i5.p1.1.1" style="--ltx-fg-color:#000000;">UNSURE:</span> <span id="S3.I2.i5.p1.1.2" style="--ltx-fg-color:#000000;">Use ONLY if the image genuinely does not fit any of the four domains above, or sits on a boundary between them. Do not pick UNSURE as a default; only when you truly cannot choose between GENERAL / MEDICAL / GEOGRAPHIC / FACIAL.</span></span></span></span></span> <span id="S3.F2.pic1.2.3"><span id="S3.F2.pic1.2.3.1" style="--ltx-fg-color:#000000;">Image-quality metric reference ranges <span id="S3.F2.pic1.2.3.1.1">(auxiliary signals, not the sole basis for the decision):</span></span></span> <span id="S3.I3"><span id="S3.I3.i1" style="list-style-type:none;">• <span id="S3.I3.i1.p1"><span id="S3.I3.i1.p1.1"><span id="S3.I3.i1.p1.1.1" style="--ltx-fg-color:#000000;">blur_score:</span> <span id="S3.I3.i1.p1.1.2" style="--ltx-fg-color:#000000;">0.0 = no blur, 1.0 = very blurry</span></span> </span></span><span id="S3.I3.i2" style="list-style-type:none;">• <span id="S3.I3.i2.p1"><span id="S3.I3.i2.p1.1"><span id="S3.I3.i2.p1.1.1" style="--ltx-fg-color:#000000;">mean_brightness:</span> <span id="S3.I3.i2.p1.1.2" style="--ltx-fg-color:#000000;">0.0 = black / very dark, 0.5 = mid-gray, 1.0 = white / very bright</span></span> </span></span><span id="S3.I3.i3" style="list-style-type:none;">• <span id="S3.I3.i3.p1"><span id="S3.I3.i3.p1.1"><span id="S3.I3.i3.p1.1.1" style="--ltx-fg-color:#000000;">contrast:</span> <span id="S3.I3.i3.p1.1.2" style="--ltx-fg-color:#000000;">0.0 = very low contrast, 0.03-0.07 = low contrast, 0.07-0.15 = moderate contrast, 0.15-0.25 = high contrast, 0.25+ = very high contrast</span></span> </span></span><span id="S3.I3.i4" style="list-style-type:none;">• <span id="S3.I3.i4.p1"><span id="S3.I3.i4.p1.1"><span id="S3.I3.i4.p1.1.1" style="--ltx-fg-color:#000000;">noise_estimate:</span> <span id="S3.I3.i4.p1.1.2" style="--ltx-fg-color:#000000;">0.0 = nearly noise free, 0.001-0.01 = low noise, 0.05 = visibly noisy, 0.10+ = very noisy</span></span> </span></span></span><span id="S3.F2.pic1.2.4"><span id="S3.F2.pic1.2.4.1" style="--ltx-fg-color:#000000;">Output ONLY the domain name, nothing else.</span></span></span></foreignObject></g></g></svg>

图2：ARMDIL域路由器的MLLM提示。该提示简要描述了相关的图像域。它为模型提供了一个不确定的选项（稍后应用具有最佳整体准确率的模型）。它鼓励MLLM考虑模糊度和其他图像细节，以改进其域分类。最后，它要求LLM在末尾只输出域名称。

MLLM的目标和指令在系统提示中定义（图2）。每个数据集被分配一个别名，旨在让MLLM在抽象层次上操作。CIFAR10被称为"GENERAL"，并被描述为通用元素，如动物、车辆或其他"日常物体"。OrganAMNIST被分配为"MEDICAL"，描述为医学扫描。FER2013是"FACIAL"，描述为人脸、表情或肖像。最后，EuroSAT被分配为"GEOGRAPHIC"，描述为卫星图像、航空视图或地形环境。特殊域"UNSURE"作为MLLM在极端情况下的退路，将路由到非专门化的模型。

为了在输出最终域预测之前指导MLLM的决策过程，我们利用链式思考（CoT，Chain-of-Thought）推理[^50]。这既提高了整体分类准确率，又提高了每个域预测的可解释性。

![Refer to caption](imgs/img-002-ex.png)

图3：OrganAMNIST样本的图像质量评估示例。我们计算模糊度、亮度、对比度和噪声。然后将这些统计数据纳入MLLM提示（图2）

此外，为了向MLLM提供其推理的额外上下文，我们在每个提示中提供图像质量评估（图3）。该评估包括图像模糊度、亮度、对比度和噪声的显式指标。模糊分数使用无参考感知模糊度量[^9]计算。亮度和对比度分别计算为转换为灰度图像的均值和标准差。最后，噪声基于小波细节系数的中值绝对偏差估计[^12]。这些低级视觉特征作为域区分的有价值的启发式线索；例如，医学扫描通常表现出独特的模糊轮廓和固有的较低亮度，与动物或人脸的标准照片不同。

##### 3.3.2 集成基线

在ARMDIL旁边评估了两个集成基线，以评估基于MLLM路由的好处。第一个是简单的多数投票（MV，Majority Vote）集成，其中每个骨干网络独立预测给定输入的类别标签，最终输出由多数投票决定。虽然这是一种标准的免训练方法，但它存在许多局限性。首先，由于它天真地将所有专家平等加权，多数投票集成无法利用单个模型的域特定优势。在其专业领域之外表现不佳的专家可能会形成共享偏差，导致它们自信地收敛于相同的错误预测。其次，如果任何专家在受限或不相交的标签空间上训练，这种共识机制将完全崩溃，严重限制了未来的适应性。

第二个基线用神经网络路由器（NN-Router）替换ARMDIL的MLLM。它显式分类每个输入的视觉域，以将其路由到适当的域特定专家。虽然这种学习型路由函数在其训练分布上实现了竞争性的准确率，但与我们的方法相比，它也存在显著的局限性。首先，它作为黑盒运行，缺乏MLLM固有的语言驱动可解释性。其次，由于域分类器必须在预定义的类别集上显式训练，因此它本质上是刚性的；引入或修改输入域需要昂贵的重新训练或微调。
### 4 结果

我们评估了ARMDIL，以确立其动态路由性能与传统基线相当，同时在适应性和可解释性方面具有明显优势。在整个分析过程中，性能通过整体和各数据集的Top-1准确率以及F1分数来衡量。我们首先通过单独评估异构骨干网络来表征它们各自独特的优势和劣势。利用每个域最强的分类模型，我们随后将ARMDIL与传统集成机制进行基准测试。最后，我们进行消融研究以隔离路由器核心组件的影响。

表2：所有骨干网络架构的各数据集跨分布性能。训练分布对应训练期间使用的域偏斜采样（表1）。测试集对应每个训练模型被评估的数据集，其中"Overall"报告统一测试数据集上的全局指标。数值表示Top-1准确率（左）和F1分数（右）。加粗条目表示每个骨干网络内的最优跨分布配置设置。

<table><tbody><tr><td></td><td></td><td colspan="5">训练分布（Top-1准确率% / F1分数%）</td></tr><tr><td>骨干网络</td><td>测试集</td><td>CIFAR10</td><td>EuroSAT</td><td>FER2013</td><td>O-MNIST</td><td>Balanced</td></tr><tr><td rowspan="5">ResNet-50</td><td>CIFAR10</td><td>94.36 / 94.36</td><td>91.54 / 91.53</td><td>88.17 / 88.08</td><td>90.05 / 90.19</td><td>92.90 / 92.94</td></tr><tr><td>EuroSAT</td><td>96.07 / 96.01</td><td>98.17 / 98.14</td><td>95.96 / 96.00</td><td>94.98 / 94.92</td><td>97.17 / 97.18</td></tr><tr><td>FER2013</td><td>60.32 / 55.18</td><td>64.61 / 63.31</td><td>66.40 / 65.57</td><td>58.14 / 53.06</td><td>61.86 / 58.79</td></tr><tr><td>O-MNIST</td><td>96.01 / 95.78</td><td>95.89 / 95.58</td><td>94.48 / 94.11</td><td>97.20 / 96.97</td><td>95.15 / 94.79</td></tr><tr><td>Overall</td><td>86.04 / 85.48</td><td>86.56 / 86.76</td><td>85.55 / 85.68</td><td>84.87 / 84.86</td><td>86.69 / 86.81</td></tr><tr><td rowspan="5">DINOv2 (ViT-L/14)</td><td>CIFAR10</td><td>99.24 / 99.27</td><td>99.06 / 99.17</td><td>99.13 / 99.22</td><td>99.04 / 99.14</td><td>99.24 / 99.28</td></tr><tr><td>EuroSAT</td><td>96.02 / 95.96</td><td>96.65 / 96.55</td><td>95.91 / 95.85</td><td>95.74 / 95.63</td><td>96.30 / 96.20</td></tr><tr><td>FER2013</td><td>64.06 / 60.22</td><td>64.03 / 59.73</td><td>65.32 / 62.56</td><td>63.26 / 58.68</td><td>65.34 / 62.57</td></tr><tr><td>O-MNIST</td><td>90.90 / 90.30</td><td>90.12 / 89.52</td><td>90.18 / 89.47</td><td>92.52 / 92.00</td><td>91.83 / 91.34</td></tr><tr><td>Overall</td><td>87.50 / 87.48</td><td>87.69 / 87.63</td><td>87.95 / 87.96</td><td>87.27 / 87.15</td><td>87.95 / 87.94</td></tr><tr><td rowspan="5">DINOv3 (ViT-L/16)</td><td>CIFAR10</td><td>99.02 / 99.02</td><td>98.97 / 99.02</td><td>99.00 / 99.03</td><td>99.02 / 99.06</td><td>99.05 / 99.06</td></tr><tr><td>EuroSAT</td><td>96.87 / 96.81</td><td>97.48 / 97.42</td><td>96.61 / 96.57</td><td>96.46 / 96.40</td><td>97.24 / 97.19</td></tr><tr><td>FER2013</td><td>68.93 / 64.58</td><td>68.97 / 65.16</td><td>70.49 / 67.75</td><td>67.99 / 63.71</td><td>69.82 / 66.63</td></tr><tr><td>O-MNIST</td><td>91.70 / 91.26</td><td>91.44 / 91.02</td><td>91.10 / 90.52</td><td>93.29 / 93.17</td><td>92.52 / 92.22</td></tr><tr><td>Overall</td><td>88.90 / 88.77</td><td>89.16 / 89.05</td><td>88.90 / 88.83</td><td>89.16 / 89.05</td><td>89.61 / 89.52</td></tr><tr><td rowspan="5">CLIP (ViT-L/16)</td><td>CIFAR10</td><td>98.33 / 98.33</td><td>97.89 / 97.89</td><td>97.20 / 97.20</td><td>97.48 / 97.48</td><td>97.91 / 97.91</td></tr><tr><td>EuroSAT</td><td>98.56 / 98.51</td><td>98.52 / 98.46</td><td>97.85 / 97.78</td><td>98.30 / 98.27</td><td>98.11 / 98.04</td></tr><tr><td>FER2013</td><td>64.43 / 52.03</td><td>64.36 / 51.87</td><td>67.21 / 62.42</td><td>65.20 / 52.33</td><td>67.58 / 56.77</td></tr><tr><td>O-MNIST</td><td>90.31 / 82.99</td><td>90.72 / 83.33</td><td>84.95 / 77.92</td><td>96.59 / 96.34</td><td>96.54 / 96.08</td></tr><tr><td>Overall</td><td>84.12 / 82.19</td><td>83.77 / 81.75</td><td>83.54 / 82.63</td><td>86.49 / 85.21</td><td>87.53 / 86.58</td></tr></tbody></table>

#### 4.1 最优分类器性能

为了阐明每个模型的优势和劣势，我们展示了每个架构家族和训练分布的所有已训练专家模型的结果（表2）。

我们的ResNet分类器表现出高度的域特定准确率，在EuroSAT和OrganAMNIST上取得了强劲的结果。然而，它们在组合数据集上的整体性能略低，并且对训练分布的变化表现出敏感性。这种差异表明，虽然对特定任务高度有效，但这些传统卷积架构在跨高度差异化视觉域学习通用共享表示方面面临局限性。

相比之下，DINO架构在广泛泛化方面提供了适度改进。两个DINO变体在CIFAR10上都实现了接近完美的准确率，并且在训练分布改变时表现出更强的鲁棒性。这一改进在DINOv3上尤为显著，它在最具挑战性的数据集FER2013上超越所有其他架构2.91%。这些发现表明，基于注意力的骨干网络和自监督预训练产生的特征表示更能够处理复杂的视觉域，而不会牺牲整体稳定性。

令人惊讶的是，CLIP模型在EuroSAT数据集上的性能超越了所有其他架构。我们假设这是因为航空影像分类更多地依赖于场景级语义，而不是局部纹理和形状。与DINO模型类似，CLIP也表现出对分布偏移的强大鲁棒性，并在CIFAR10上显著优于ResNet基线。

表3展示了所有已训练专家模型中每个数据集的最佳性能分类器。这些模型将作为ARMDIL的域专家模型。最终，每个专家模型在特定任务上表现出色，但在所有域上并不能很好地泛化，这与集成学习的标准前提一致。

表3：每个数据集的最佳性能模型。"Overall"报告在统一测试集上表现最佳的模型。这些是ARMDIL及我们的基线所采用的专家模型。

| 数据集 | 最佳模型 | 偏向 | 准确率 | 宏平均F1 |
| --- | --- | --- | --- | --- |
| CIFAR10 | DINOv2 | Balanced | 99.24 | 99.28 |
| EuroSAT | CLIP | CIFAR10 | 98.56 | 98.51 |
| FER2013 | DINOv3 | FER2013 | 70.49 | 67.75 |
| O-MNIST | ResNet-50 | O-MNIST | 97.20 | 96.97 |
| Overall | DINOv3 | Balanced | 89.61 | 89.52 |

#### 4.2 ARMDIL

##### 4.2.1 域路由

为了评估ARMDIL，我们首先将MLLM的路由预测与真实域进行比较，结果混淆矩阵显示在表4中。MLLM在FER2013上实现了卓越的准确率，真正例率达到$99.82\%$。然而，在EuroSAT上的性能反映出较低的置信度，其中$12.72\%$的图像被路由到UNSURE域。这种不确定性可能源于航空影像的模糊和抽象性质，这些影像通常缺乏明显的视觉特征。

表4：ARMDIL的MLLM的域路由准确率

<table><tbody><tr><td></td><td colspan="5">预测域</td></tr><tr><td>真实域</td><td>通用</td><td>地理</td><td>面部</td><td>医学</td><td>不确定</td></tr><tr><td>CIFAR-10</td><td>97.80</td><td>0.43</td><td>0.61</td><td>0.93</td><td>0.23</td></tr><tr><td>EuroSAT</td><td>5.24</td><td>78.20</td><td>0.06</td><td>3.78</td><td>12.72</td></tr><tr><td>FER2013</td><td>0.10</td><td>0.00</td><td>99.82</td><td>0.01</td><td>0.07</td></tr><tr><td>O-MNIST</td><td>0.69</td><td>0.78</td><td>1.55</td><td>95.21</td><td>1.76</td></tr></tbody></table>

总体而言，这些零样本结果非常令人鼓舞，因为MLLM路由器完全通过基于提示的推理运行，无需特定域的训练。完善提示中的描述或对MLLM进行微调，将可能进一步提高整体路由准确率。

##### 4.2.2 最终分类

表5：最佳单个骨干网络（DINOv3，无偏向）、ARMDIL、两个集成基线以及理论上的预言路由器的各数据集性能。每个单元格报告准确率（上）和该测试集标签集上的各数据集宏平均F1。Overall报告统一数据集上的全局准确率和跨统一数据集域的各数据集宏平均F1值的平均值。

<table><tbody><tr><td></td><td colspan="5">方法</td></tr><tr><td>数据集</td><td>ARMDIL</td><td>DINOv3</td><td>MV</td><td>NN-Router</td><td>Oracle</td></tr><tr><td>CIFAR10</td><td>99.02 99.05</td><td>99.05 99.06</td><td>98.87 98.87</td><td>99.13 99.18</td><td>99.24 99.28</td></tr><tr><td>EuroSAT</td><td>97.91 97.88</td><td>97.24 97.19</td><td>98.42 98.38</td><td>98.56 98.52</td><td>98.56 98.51</td></tr><tr><td>FER2013</td><td>70.49 67.73</td><td>69.82 66.63</td><td>68.35 64.64</td><td>69.81 66.98</td><td>70.49 67.75</td></tr><tr><td>O-MNIST</td><td>96.69 96.38</td><td>92.52 92.22</td><td>96.25 95.84</td><td>97.22 96.95</td><td>97.20 96.97</td></tr><tr><td>Overall</td><td>90.78 90.71</td><td>89.61 89.52</td><td>90.47 89.43</td><td>91.18 90.41</td><td>91.04 90.99</td></tr></tbody></table>

表5报告了ARMDIL（第3.3.1节）、最佳整体专家模型（DINOv3）以及两个标准集成基线（第3.3.2节）的各数据集和整体结果。为了建立性能上限，我们还包括了一个理论上的"预言"路由器，它采用ARMDIL的配置但假设完美的路由准确率。

ARMDIL在统一测试集上实现了令人印象深刻的90.78%准确率，比最强单个骨干网络（均衡的DINOv3专家模型）高出1.17%。它在OrganAMNIST和FER2013上相对DINOv3表现出显著提升，而在CIFAR10上略微落后，这是一个均衡DINOv3模型已经与专门的CIFAR10专家模型达到同等水平的数据集。

ARMDIL在整体准确率上超越多数投票集成$0.31\%$，在宏平均F1分数上超越$1.28\%$。它在除EuroSAT之外的所有数据集上都优于该基线，这一下降与MLLM路由器最低的置信度分数直接一致。这一局限性可能通过完善提示以包含更全面的"地理"域描述并明确指示模型最小化"不确定"预测来缓解。

值得注意的是，ARMDIL在我们评估中最具挑战性的数据集FER2013上以$0.68\%$的优势超越所有集成基线。这一强劲表现表明，ARMDIL的架构灵活性将在高度复杂的域中产生更大优势，在这些域中专门化专业知识是不可或缺的。

最重要的是，ARMDIL即使与完全训练的路由网络相比也极具竞争力。与接近最优的NN-Router相比，ARMDIL实际上将整体F1分数提高了$0.30\%$，而在整体准确率上仅落后$0.40\%$。至关重要的是，ARMDIL在不需要NN-Router所需的昂贵额外训练开销的情况下实现了这一基线。

#### 4.3 适应性和可解释性

![Refer to caption](imgs/img-003-left_kidney.png)

图4：ARMDIL的MLLM的推理轨迹示例。这是针对随机选择的OrganAMNIST左肾图像。

ARMDIL的一个主要优势在于其固有的适应性。集成新域、专家模型或先验知识仅需要对路由提示进行直接修改（图2）。例如，如果操作需求扩展到包括军用车辆，用户只需将"车辆"域附加到提示中，提供简要的语义定义，并分配相应的专家分类器。相比之下，传统集成架构在引入新类别时通常需要进行重大改造，往往需要重新训练整个路由模块。

此外，ARMDIL的路由机制通过为其决策生成明确的自然语言解释提供增强的可解释性。例如，如图4所示，当面对一个OrganAMNIST肾脏图像时，MLLM生成了一个逐步的推理轨迹。它在视觉上将输入识别为医学扫描，尽管将肾脏误识别为肺部，并在最终确定其域选择之前使用辅助图像统计信息验证这一评估。虽然MLLM缺乏细粒度的解剖精度，但其高层推理仍然足够稳健，能够正确地将图像路由到医学域，在该域中专门的专家模型可以准确执行下游分类。

#### 4.4 替代路由配置

为了评估不同MLLM路由策略的有效性，我们分析了替代配置。具体来说，我们研究了链式思考推理[^50]、自洽性[^49]和图像质量统计（图3）之间的权衡。

为了评估自洽性作为替代路由机制，我们通过多数投票聚合来自四个独立MLLM提示的域分类。为了适应跨多个并行运行部署Gemma-4-12B模型的计算开销，我们在这些特定评估中省略了链式思考推理。这使我们能够明确对比多次一致性的好处与单次逻辑推理。

表6：评估的LLM路由消融配置的域分类准确率（%）。测试的集成包括原始ARMDIL模型、带有自洽性且无链式思考推理的ARMDIL，以及带有自洽性且无链式思考推理或图像质量统计的ARMDIL。

| 数据集 | ARMDIL | SC无CoT | SC无CoT & IQ |
| --- | --- | --- | --- |
| CIFAR10 | 97.80 | 97.78 | 97.06 |
| EuroSAT | 78.20 | 82.17 | 83.87 |
| FER2013 | 99.82 | 99.80 | 99.82 |
| O-MNIST | 95.21 | 94.88 | 94.72 |
| 平均 | 92.76 | 93.66 | 93.87 |

每个配置的路由准确率详见表6。虽然自洽性在CIFAR10、FER2013和OrganAMNIST上略微降低了准确率，图像质量统计通常会加剧这些边际下降，但它在EuroSAT上提供了明显的性能提升。具体来说，自洽性将EuroSAT的路由准确率提高了$3.97\%$，当省略图像质量统计时实现了额外$1.70\%$的增益。鉴于EuroSAT是MLLM最不确定的数据集，自洽性通过过滤掉零星的"不确定"预测成功解决了这种犹豫。此外，对于这个特定域，省略图像质量统计是有利的，因为标准质量指标经常将航空影像中的均匀纹理和缺乏突出边缘误判为模糊。

表7：使用三种Gemma-4-12B LLM路由配置的集成的各数据集性能。每个单元格报告分类准确率（左）和各数据集宏平均F1（右）。Overall报告统一数据集上的全局准确率和跨统一数据集域的各数据集宏平均F1值的平均值。

| 数据集 | ARMDIL | SC无CoT | SC无CoT & IQ |
| --- | --- | --- | --- |
| CIFAR10 | 99.02 / 99.05 | 99.07 / 99.09 | 99.01 / 99.03 |
| EuroSAT | 97.91 / 97.88 | 98.02 / 97.98 | 98.07 / 98.04 |
| FER2013 | 70.49 / 67.73 | 70.51 / 67.77 | 70.49 / 67.76 |
| O-MNIST | 96.69 / 96.38 | 96.67 / 96.21 | 96.59 / 96.04 |
| Overall | 90.78 / 90.71 | 90.71 / 90.65 | 90.75 / 90.68 |

表7详述了每个消融的下游分类准确率和F1分数。虽然自洽性模型实现了更高的整体路由准确率，但它们的分类准确率和F1分数略微落后于ARMDIL。这种差异主要是由于ARMDIL内置的容错能力。MLLM唯一困难的域是EuroSAT，那些误分类的输入随后被导向均衡专家模型，该模型在卫星影像上仍保持稳健的分类能力。

### 5 结论

在本文中，我们介绍了ARMDIL，这是一个用零样本MLLM智能体替代刚性元分类器的集成，用于多域图像分类。ARMDIL有效地在CNN、SSL模型和VLM的异构集成中导航每个专家模型的优势和脆弱性。我们提出的模型优于标准多数投票集成，并且与专门的基于神经网络的路由器高度竞争，所有这些都无需任何路由特定的训练。值得注意的是，ARMDIL在提供适应性和可解释性方面的显著附加好处的同时实现了这些令人印象深刻的结果。

虽然ARMDIL代表了一个重要的进步，但仍有改进空间。由于小型LLM在推理方面存在困难[^29]，未来的工作将用更大的行业标准MLLM替换我们的本地MLLM。此外，修改提示并微调MLLM可能会产生立竿见影的性能提升。最后，在一系列更大、更困难的数据集上评估ARMDIL将进一步展示其能力，为通用视觉系统铺平道路。

### 6 实现细节

#### 6.1 硬件

ResNet和DINO分类模型在NVIDIA A100 GPU上进行训练。OpenCLIP VLM在单个NVIDIA RTX 4090 GPU上进行微调。我们的Gemma-4-12B MLLM在配备16GB显存的本地GPU上运行以进行域路由。

#### 6.2 训练规格和超参数

##### 6.2.1 异构专家模型

我们的ResNet和DINO模型对每个分布保持相同的训练流程和超参数配置（表8）。训练图像使用几何和光度变换进行增强。每个变换随机应用于图像，但对某些域具有更高的概率。

表8：ResNet和DINO骨干网络实验中使用的训练配置。

| 超参数 | 值 |
| --- | --- |
| 批大小 | 32 |
| 最大轮次 | 100 |
| $\eta_{max}$ | $1\times 10^{-4}$ |
| 学习率预热轮次 | 5 |
| 学习率衰减轮次 | 50 |
| 优化器精度 | 混合精度（AMP） |
| 早停耐心 | 3 |
| 早停最小变化 | 0.0 |

模型通过AdamW优化器（默认超参数）和焦点损失与加权类平衡交叉熵（WCB-CE）损失的组合进行优化。

学习率$\eta$使用线性预热进行调度，在5个轮次内从零增加到最大学习率$\eta_{max}$。这种预热之后是50个轮次的余弦衰减到最小学习率$\eta_{min}$，并在剩余训练期间保持：

$$
\eta=\begin{cases}\eta_{\max}\dfrac{t}{T_{w}},&{\scriptsize\text{ }0\leq t<T_{w}},\\[1.49994pt]
{\scriptsize\begin{aligned} \eta_{\min}&+\dfrac{1}{2}\left(1+\cos\left(\pi\dfrac{t-T_{w}}{T_{d}}\right)\right)\\
&\times(\eta_{\max}-\eta_{\min})\end{aligned}}&{\scriptsize\text{ }T_{w}\leq t\leq T_{w}+T_{d}},\\[1.49994pt]
\eta_{\min},&{\scriptsize\text{ }t>T_{w}+T_{d}}\end{cases}
$$

其中，$t$表示训练轮次，$T_{w}=10$是预热期，$T_{d}=50$是余弦衰减期，$\eta_{\max}=10^{-4}$是最大解码器学习率，$\eta_{\min}$是$\eta_{max}$的$10\%$。模型可以训练最多100个轮次。然而，实施了早停机制，如果验证损失没有改进则结束模型训练。

##### 6.2.2 NN-Router基线

我们的NN-Router使用ResNet-18骨干网络进行训练。使用4类头部来确定图像属于四个域（通用、地理空间、医学、面部）中的哪一个。由于这些域表现出明显的视觉差异，这种轻量级架构被证明非常有效，实现了$99.5\%$的域分类准确率。

### 7 额外结果

#### 7.1 异构专家模型

![Refer to caption](imgs/img-004-dino2l_balanced_acc.png)

图5：均衡DINOv3模型在每个轮次的训练和验证准确率。

表9：ResNet-101模型跨训练分布的各数据集性能。每个单元格报告Top-1准确率和宏平均F1分数（%）。最后一列表示均衡训练分布下的性能。

<table><tbody><tr><td></td><td colspan="5">训练分布（Top-1准确率% / F1分数%）</td></tr><tr><td>测试集</td><td>CIFAR10</td><td>EuroSAT</td><td>FER2013</td><td>O-MNIST</td><td>Balanced</td></tr><tr><td>CIFAR10</td><td>94.53 94.55</td><td>92.77 92.80</td><td>90.91 90.99</td><td>91.15 91.24</td><td>92.85 92.90</td></tr><tr><td>EuroSAT</td><td>96.15 96.17</td><td>98.35 98.34</td><td>96.17 96.10</td><td>96.63 96.64</td><td>97.35 97.31</td></tr><tr><td>FER2013</td><td>63.54 59.68</td><td>66.22 65.17</td><td>65.24 63.21</td><td>65.85 63.28</td><td>66.59 65.28</td></tr><tr><td>O-MNIST</td><td>94.54 94.37</td><td>95.76 95.60</td><td>92.09 91.18</td><td>97.02 97.09</td><td>95.87 95.83</td></tr><tr><td>Overall</td><td>86.85 86.75</td><td>87.44 87.51</td><td>85.10 85.17</td><td>87.47 87.44</td><td>87.60 87.60</td></tr></tbody></table>

为了更好地理解每个专家模型的性能（第4.1节），我们分析了损失、准确率和宏平均F1分数。作为示例，我们展示了均衡DINOv3模型在统一数据集上的结果（图5）。

除了训练表2中显示的专家模型外，我们还训练了基于ResNet-101和MobileCLIP-S1的专家模型。这些结果显示在表9和表10中。由于这些架构在特定域上的表现不如ResNet-50和CLIP ViT-L/14专家模型，我们将它们从论文中排除。

表10：MobileCLIP-S1模型跨训练分布的各数据集性能。每个单元格报告Top-1准确率和宏平均F1分数（%）。最后一列表示均衡训练分布下的性能。

<table><tbody><tr><td></td><td colspan="5">训练分布（Top-1准确率% / F1分数%）</td></tr><tr><td>测试集</td><td>CIFAR10</td><td>EuroSAT</td><td>FER2013</td><td>O-MNIST</td><td>Balanced</td></tr><tr><td>CIFAR10</td><td>89.34 81.18</td><td>79.38 71.89</td><td>70.60 63.38</td><td>74.81 67.95</td><td>88.49 80.54</td></tr><tr><td>EuroSAT</td><td>82.83 81.24</td><td>97.70 97.65</td><td>93.41 84.80</td><td>94.61 94.52</td><td>97.11 97.06</td></tr><tr><td>FER2013</td><td>26.08 6.97</td><td>50.18 31.36</td><td>58.60 42.83</td><td>44.05 25.64</td><td>55.46 39.35</td></tr><tr><td>O-MNIST</td><td>75.72 63.33</td><td>90.13 79.30</td><td>83.11 73.22</td><td>95.26 86.69</td><td>93.60 84.62</td></tr><tr><td>Overall</td><td>71.22 66.20</td><td>81.37 78.11</td><td>77.03 75.00</td><td>81.00 77.26</td><td>86.02 83.82</td></tr></tbody></table>

#### 7.2 消融研究

表11：带有自洽性且无链式思考推理的ARMDIL模型跨数据集的平均胜出比率和一致率。

| 数据集 | 胜出投票比率 | %一致 |
| --- | --- | --- |
| CIFAR-10 | 99.80 | 99.37 |
| EuroSAT | 98.81 | 96.44 |
| FER2013 | 100 | 100 |
| O-MNIST | 99.25 | 97.89 |
| 平均 | 99.47 | 98.43 |

为了确定自洽性的影响，我们还研究了ARMDIL模型在无链式思考推理的情况下使用每张图像四次独立运行的域预测方差。如表11所示，$98.43\%$的试验产生了一致的预测，$99.47\%$的单次运行与最终多数投票匹配。这些结果表明，在没有链式思考推理的情况下，自洽性对域预测没有显著影响。

最后，表12扩展了表6的结果，呈现了我们消融研究中域预测的完整混淆矩阵。值得注意的是，引入自洽性并移除链式思考推理导致"不确定"预测显著减少。虽然这在"地理"域中产生了性能增益，但也导致"医学"域的轻微退化。

表12：消融研究的MLLM路由混淆矩阵。行对应真实域，列对应预测域。域缩写表示CIFAR10（通用）、FER2013（面部）、EuroSAT（地理）和O-MNIST（医学）。

<table><tbody><tr><td></td><td colspan="5">ARMDIL</td></tr><tr><td>真实 / 预测</td><td>通用</td><td>面部</td><td>地理</td><td>医学</td><td>不确定</td></tr><tr><td>通用</td><td>9780</td><td>61</td><td>43</td><td>93</td><td>23</td></tr><tr><td>面部</td><td>7</td><td>7165</td><td>0</td><td>1</td><td>5</td></tr><tr><td>地理</td><td>283</td><td>3</td><td>4223</td><td>204</td><td>687</td></tr><tr><td>医学</td><td>123</td><td>276</td><td>139</td><td>16927</td><td>313</td></tr></tbody></table>

<table><tbody><tr><td></td><td colspan="5">SC无CoT</td></tr><tr><td>真实 / 预测</td><td>通用</td><td>面部</td><td>地理</td><td>医学</td><td>不确定</td></tr><tr><td>通用</td><td>9778</td><td>52</td><td>84</td><td>83</td><td>3</td></tr><tr><td>面部</td><td>5</td><td>7164</td><td>0</td><td>2</td><td>7</td></tr><tr><td>地理</td><td>209</td><td>3</td><td>4437</td><td>233</td><td>518</td></tr><tr><td>医学</td><td>144</td><td>409</td><td>313</td><td>16868</td><td>44</td></tr></tbody></table>

<table><tbody><tr><td></td><td colspan="5">SC无CoT & IQ</td></tr><tr><td>真实 / 预测</td><td>通用</td><td>面部</td><td>地理</td><td>医学</td><td>不确定</td></tr><tr><td>通用</td><td>9706</td><td>50</td><td>139</td><td>104</td><td>1</td></tr><tr><td>面部</td><td>6</td><td>7165</td><td>0</td><td>1</td><td>6</td></tr><tr><td>地理</td><td>301</td><td>1</td><td>4529</td><td>211</td><td>358</td></tr><tr><td>医学</td><td>190</td><td>275</td><td>412</td><td>16840</td><td>61</td></tr></tbody></table>

### 声明

#### 数据和材料可用性

本研究中使用的所有数据集均已引用，公开可用，并在计算机视觉社区中广泛使用。用于数据获取、框架开发和ARMDIL评估的代码可在我们的GitHub仓库中获得：https://github.com/Picktooth/ARMDIL-Adaptive-Router-for-Multi-Domain-Image-classification-with-LLMs。

#### 利益冲突

作者声明他们没有利益冲突。

#### 资助

本研究未获得任何资助。

#### 作者贡献

- Daniel Perkins：指导项目构思、组织和任务委派；进行文献综述；开发DINOv3骨干网络的训练基础设施；并担任手稿的主要作者。
- John Squires：配置计算环境和训练流程；为MLLM路由器设计提示和执行代码；并进行替代路由配置的评估。
- Janou Milligan：训练和评估ResNet和DINO域专家模型；优化和调试模型训练流程；并为手稿起草和编辑做出贡献。
- Chandra Raskoti：实现和训练视觉语言模型（VLM）分类器；并设计架构概览图（图1）。
- Linda Ungerboeck：开发和评估多数投票和神经网络路由器基线。
#### 致谢

我们感谢 Dr. Amir Sadovnik 对本工作提供的宝贵反馈和指导。我们还感谢 Oak Ridge National Laboratory 提供的高性能计算（HPC）资源，我们使用这些资源训练了我们的域专家模型。

[^1]: A. M. Al-Hejri, R. M. Al-Tam, A. H. Sable, B. Almuhaya, S. S. Alshamrani, and K. M. Alshmrany. A hybrid vision transformer with ensemble cnn framework for cervical cancer diagnosis（基于混合视觉Transformer与集成CNN框架的宫颈癌诊断）. BMC Medical Informatics and Decision Making 25 (1), pp. 411. External Links: [Document](https://dx.doi.org/10.1186/s12911-025-03250-x) Cited by: §2.2.

[^2]: R. Aljundi, P. Chakravarty, and T. Tuytelaars. Expert gate: lifelong learning with a network of experts（专家门：基于专家网络的终身学习）. In Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition (CVPR), External Links: 1611.06194 Cited by: §1, §2.2.

[^3]: Anonymous or Authors Not Specified in Abstract. Remote sensing image classification using deep ensemble learning（使用深度集成学习的遥感图像分类）. arXiv preprint arXiv:2603.05844. Note: Version 1: Submitted on 5 March 2026. Proposes CNN-ViT fusion ensemble achieving 98.10% on UC Merced, 94.46% on RSSCN7, 95.45% on MSRSI External Links: [Document](https://dx.doi.org/10.48550/arXiv.2603.05844), [Link](https://arxiv.org/abs/2603.05844) Cited by: §2.2.

[^4]: J. Bernardino. Comparing vision transformers and convolutional neural networks for image classification: a literature review（视觉Transformer与卷积神经网络在图像分类中的比较：文献综述）. Applied Sciences 13 (9), pp. 5521. External Links: [Document](https://dx.doi.org/10.3390/app13095521), [Link](https://www.mdpi.com/2076-3417/13/9/5521) Cited by: §2.2.

[^5]: M. Caron, H. Touvron, I. Misra, H. Jegou, J. Mairal, P. Bojanowski, and A. Joulin. Emerging properties in self-supervised vision transformers（自监督视觉Transformer的涌现属性）. In 2021 IEEE/CVF International Conference on Computer Vision (ICCV), Vol., pp. 9630–9640. External Links: [Document](https://dx.doi.org/10.1109/ICCV48922.2021.00951) Cited by: §2.1.

[^6]: F. Chen, I. Stogiannidis, A. Wood, et al. PhenoAssistant: a conversational multi-agent ai system for automated plant phenotyping（PhenoAssistant：用于自动化植物表型分析的对话式多智能体AI系统）. Nature Communications 17, pp. 1–15. External Links: [Document](https://dx.doi.org/10.1038/s41467-026-71090-y), [Link](https://www.nature.com/articles/s41467-026-71090-y) Cited by: §2.3.

[^7]: T. Chen, S. Kornblith, M. Norouzi, and G. Hinton. A simple framework for contrastive learning of visual representations（视觉表示对比学习的简单框架）. In Proceedings of the 37th International Conference on Machine Learning, ICML'20. Cited by: §2.1.

[^8]: X. Chen and K. He. Exploring simple siamese representation learning（探索简单的孪生表示学习）. In 2021 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Vol., pp. 15745–15753. External Links: [Document](https://dx.doi.org/10.1109/CVPR46437.2021.01549) Cited by: §2.1.

[^9]: F. Crété-Roffet, T. Dolmiere, P. Ladret, and M. Nicolas. The Blur Effect: Perception and Estimation with a New No-Reference Perceptual Blur Metric（模糊效应：基于新型无参考感知模糊度量的感知与估计）. In SPIE Electronic Imaging Symposium Conf Human Vision and Electronic Imaging, Vol. XII, San Jose, United States, pp. EI 6492–16. External Links: [Link](https://hal.science/hal-00232709) Cited by: §3.3.1.

[^10]: R. M. O. Cruz, R. Sabourin, and G. D. C. Cavalcanti. Dynamic classifier selection: recent advances and perspectives（动态分类器选择：最新进展与展望）. Information Fusion 41, pp. 195–216. External Links: [Document](https://dx.doi.org/10.1016/j.inffus.2017.09.010), [Link](https://doi.org/10.1016/j.inffus.2017.09.010) Cited by: §1, §2.2.

[^11]: C. Doersch, A. Gupta, and A. A. Efros. Unsupervised visual representation learning by context prediction（通过上下文预测的无监督视觉表示学习）. In Proceedings of the 2015 IEEE International Conference on Computer Vision (ICCV), ICCV '15, USA, pp. 1422–1430. External Links: ISBN 9781467383912, [Link](https://doi.org/10.1109/ICCV.2015.167), [Document](https://dx.doi.org/10.1109/ICCV.2015.167) Cited by: §1.

[^12]: D. L. Donoho and I. M. Johnstone. Ideal spatial adaptation by wavelet shrinkage（通过小波收缩的理想空间自适应）. Biometrika 81 (3), pp. 425–455. External Links: ISSN 0006-3444, [Document](https://dx.doi.org/10.1093/biomet/81.3.425), [Link](https://doi.org/10.1093/biomet/81.3.425), https://academic.oup.com/biomet/article-pdf/81/3/425/26079146/81.3.425.pdf Cited by: §3.3.1.

[^13]: A. Dosovitskiy, L. Beyer, A. Kolesnikov, D. Weissenborn, X. Zhai, T. Unterthiner, M. Dehghani, M. Minderer, G. Heigold, S. Gelly, J. Uszkoreit, and N. Houlsby. An image is worth 16x16 words: transformers for image recognition at scale（一张图像等于16x16个词：大规模图像识别的Transformer）. In International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=YicbFdNTTy) Cited by: §1, §2.1.

[^14]: L. E. Erdogan, N. Lee, S. Kim, S. Moon, H. Furuta, G. Anumanchipalli, K. Keutzer, and A. Gholami. PLAN-and-act: improving planning of agents for long-horizon tasks（PLAN-and-act：改进智能体在长时程任务中的规划能力）. In Proceedings of the 42nd International Conference on Machine Learning, ICML'25. Cited by: §2.3.

[^15]: I. J. Goodfellow, D. Erhan, P. L. Carrier, A. Courville, M. Mirza, B. Hamner, W. Cukierski, Y. Tang, D. Thaler, D. Lee, et al. Challenges in representation learning: a report on three machine learning contests（表示学习的挑战：三项机器学习竞赛报告）. In International conference on neural information processing, pp. 59–63. Cited by: 2nd item.

[^16]: Google DeepMind. Gemma 4: open models based on gemini research and technology. Note: Google AI for Developers External Links: [Link](https://ai.google.dev/gemma/docs) Cited by: §3.3.1.

[^17]: J. Grill, F. Strub, F. Altché, C. Tallec, P. H. Richemond, E. Buchatskaya, C. Doersch, B. A. Pires, Z. D. Guo, M. G. Azar, B. Piot, K. Kavukcuoglu, R. Munos, and M. Valko. Bootstrap your own latent a new approach to self-supervised learning（自举你的潜在表示：一种新的自监督学习方法）. In Proceedings of the 34th International Conference on Neural Information Processing Systems, NIPS '20, Red Hook, NY, USA. External Links: ISBN 9781713829546 Cited by: §2.1.

[^18]: D. Guo, D. Yang, H. Zhang, J. Song, P. Wang, Q. Zhu, R. Xu, R. Zhang, S. Ma, X. Bi, X. Zhang, X. Yu, Y. Wu, Z. F. Wu, Z. Gou, Z. Shao, Z. Li, Z. Gao, A. Liu, B. Xue, B. Wang, B. Wu, B. Feng, C. Lu, C. Zhao, C. Deng, C. Ruan, D. Dai, D. Chen, D. Ji, E. Li, F. Lin, F. Dai, F. Luo, G. Hao, G. Chen, G. Li, H. Zhang, H. Xu, H. Ding, H. Gao, H. Qu, H. Li, J. Guo, J. Li, J. Chen, J. Yuan, J. Tu, J. Qiu, J. Li, J. L. Cai, J. Ni, J. Liang, J. Chen, K. Dong, K. Hu, K. You, K. Gao, K. Guan, K. Huang, K. Yu, L. Wang, L. Zhang, L. Zhao, L. Wang, L. Zhang, L. Xu, L. Xia, M. Zhang, M. Zhang, M. Tang, M. Zhou, M. Li, M. Wang, M. Li, N. Tian, P. Huang, P. Zhang, Q. Wang, Q. Chen, Q. Du, R. Ge, R. Zhang, R. Pan, R. Wang, R. J. Chen, R. L. Jin, R. Chen, S. Lu, S. Zhou, S. Chen, S. Ye, S. Wang, S. Yu, S. Zhou, S. Pan, S. S. Li, S. Zhou, S. Wu, T. Yun, T. Pei, T. Sun, T. Wang, W. Zeng, W. Liu, W. Liang, W. Gao, W. Yu, W. Zhang, W. L. Xiao, W. An, X. Liu, X. Wang, X. Chen, X. Nie, X. Cheng, X. Liu, X. Xie, X. Liu, X. Yang, X. Li, X. Su, X. Lin, X. Q. Li, X. Jin, X. Shen, X. Chen, X. Sun, X. Wang, X. Song, X. Zhou, X. Wang, X. Shan, Y. K. Li, Y. Q. Wang, Y. X. Wei, Y. Zhang, Y. Xu, Y. Li, Y. Zhao, Y. Sun, Y. Wang, Y. Yu, Y. Zhang, Y. Shi, Y. Xiong, Y. He, Y. Piao, Y. Wang, Y. Tan, Y. Ma, Y. Liu, Y. Guo, Y. Ou, Y. Wang, Y. Gong, Y. Zou, Y. He, Y. Xiong, Y. Luo, Y. You, Y. Liu, Y. Zhou, Y. X. Zhu, Y. Huang, Y. Li, Y. Zheng, Y. Zhu, Y. Ma, Y. Tang, Y. Zha, Y. Yan, Z. Z. Ren, Z. Ren, Z. Sha, Z. Fu, Z. Xu, Z. Xie, Z. Zhang, Z. Hao, Z. Ma, Z. Yan, Z. Wu, Z. Gu, Z. Zhu, Z. Liu, Z. Li, Z. Xie, Z. Song, Z. Pan, Z. Huang, Z. Xu, Z. Zhang, and Z. Zhang. DeepSeek-r1 incentivizes reasoning in llms through reinforcement learning（DeepSeek-r1：通过强化学习激励大语言模型的推理能力）. Nature 645 (8081), pp. 633–638. External Links: ISSN 1476-4687, [Link](http://dx.doi.org/10.1038/s41586-025-09422-z), [Document](https://dx.doi.org/10.1038/s41586-025-09422-z) Cited by: §2.3.

[^19]: T. Gupta and A. Kembhavi. Visual programming: compositional visual reasoning without training（视觉编程：无需训练的组合式视觉推理）. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), External Links: [Link](https://arxiv.org/abs/2211.11559) Cited by: §2.3.

[^20]: K. He, H. Fan, Y. Wu, S. Xie, and R. Girshick. Momentum contrast for unsupervised visual representation learning（无监督视觉表示学习的动量对比）. In 2020 IEEE/CVF Conference on Computer Vision and Pattern Recognition (CVPR), Vol., pp. 9726–9735. External Links: [Document](https://dx.doi.org/10.1109/CVPR42600.2020.00975) Cited by: §2.1.

[^21]: K. He, X. Zhang, S. Ren, and J. Sun. Deep residual learning for image recognition（用于图像识别的深度残差学习）. CoRR abs/1512.03385. External Links: [Link](http://arxiv.org/abs/1512.03385), 1512.03385 Cited by: §2.1, §3.2.1.

[^22]: P. Helber, B. Bischke, A. Dengel, and D. Borth. EuroSAT: a novel dataset and deep learning benchmark for land use and land cover classification（EuroSAT：用于土地利用和土地覆盖分类的新型数据集和深度学习基准）. IEEE Journal of Selected Topics in Applied Earth Observations and Remote Sensing. Cited by: 3rd item.

[^23]: E. J. Hu, Y. Shen, P. Wallis, Z. Allen-Zhu, Y. Li, S. Wang, L. Wang, and W. Chen. LoRA: low-rank adaptation of large language models（LoRA：大语言模型的低秩适配）. In International Conference on Learning Representations (ICLR), External Links: [Link](https://openreview.net/forum?id=nZeVKeeFYf9) Cited by: §3.2.3.

[^24]: P. Iakubovskii. Segmentation models pytorch. GitHub. Note: [https://github.com/qubvel-org/segmentation/_models.pytorch](https://github.com/qubvel-org/segmentation_models.pytorch) Cited by: §3.2.1.

[^25]: Y. Jiang, D. Mehta, W. Feng, and Z. Ge. Enhancing interpretable image classification through llm agents and conditional concept bottleneck models（通过大语言模型智能体和条件概念瓶颈模型增强可解释图像分类）. In Proceedings of the Annual Meeting of the Association for Computational Linguistics (ACL), Cited by: §2.3.

[^26]: A. Krizhevsky, I. Sutskever, and G. E. Hinton. ImageNet classification with deep convolutional neural networks（使用深度卷积神经网络的ImageNet分类）. In Advances in Neural Information Processing Systems 25, F. Pereira, C. J. C. Burges, L. Bottou, and K. Q. Weinberger (Eds.), Vol. 25, pp. 1097–1105. Cited by: §2.1.

[^27]: A. Krizhevsky. Learning multiple layers of features from tiny images（从微小图像学习多层特征）. Technical report University of Toronto. Cited by: 1st item.

[^28]: V. Kumar, C. Prabha, P. Sharma, N. Mittal, S.S. Askar, and M. Abouhawwash. Unified deep learning models for enhanced lung cancer prediction with resnet-50–101 and efficientnet-b3 using dicom images（使用ResNet-50-101和EfficientNet-B3基于DICOM图像的统一深度学习模型增强肺癌预测）. BMC Medical Imaging 24, pp.. External Links: [Document](https://dx.doi.org/10.1186/s12880-024-01241-4) Cited by: §2.2.

[^29]: T. Lanham, A. Chen, A. Radhakrishnan, B. Steiner, C. Denison, D. Hernandez, D. Li, E. Durmus, E. Hubinger, J. Kernion, K. Lukošiūtė, K. Nguyen, N. Cheng, N. Joseph, N. Schiefer, O. Rausch, R. Larson, S. McCandlish, S. Kundu, S. Kadavath, S. Yang, T. Henighan, T. Maxwell, T. Telleen-Lawton, T. Hume, Z. Hatfield-Dodds, J. Kaplan, J. Brauner, S. R. Bowman, and E. Perez. Measuring faithfulness in chain-of-thought reasoning（测量链式思考推理的忠实度）. arXiv preprint arXiv:2307.13702. External Links: [Link](https://arxiv.org/abs/2307.13702), [Document](https://dx.doi.org/10.48550/arXiv.2307.13702) Cited by: §5.

[^30]: H. Liu, C. Li, Q. Wu, and Y. J. Lee. Visual instruction tuning（视觉指令调优）. In Advances in Neural Information Processing Systems, External Links: [Link](https://arxiv.org/abs/2304.08485) Cited by: §2.3.

[^31]: J. Lu, D. Batra, D. Parikh, and S. Lee. ViLBERT: pretraining task-agnostic visiolinguistic representations for vision-and-language tasks（ViLBERT：用于视觉-语言任务的预训练任务无关视觉语言表示）. In Proceedings of the 33rd International Conference on Neural Information Processing Systems, Cited by: §1.

[^32]: S. Lv, R. Zhu, T. Wei, Y. Li, and L. Guo. Unlabeled data vs. pre-trained knowledge: rethinking ssl in the era of large models（未标注数据 vs. 预训练知识：大模型时代对自监督学习的反思）. arXiv preprint arXiv:2505.13317. Cited by: §2.3.

[^33]: T. Meng, Y. Tao, and W. Yin. Few-shot classification & segmentation using large language models agent（使用大语言模型智能体的少样本分类与分割）. External Links: 2311.12065, [Document](https://dx.doi.org/10.48550/arXiv.2311.12065) Cited by: §2.3.

[^34]: A. S. Narasimharaju et al. Exploring vision transformers and xgboost as deep learning ensembles for transforming carcinoma recognition（探索视觉Transformer和XGBoost作为深度学习集成用于癌症识别变革）. Scientific Reports 14 (1), pp. 30052. Note: Published online: 2024-12-03 External Links: [Document](https://dx.doi.org/10.1038/s41598-024-81456-1), [Link](https://www.nature.com/articles/s41598-024-81456-1) Cited by: §2.2.

[^35]: C. R. Opazo, E. Abbasnejad, D. Teney, E. Marrese-Taylor, H. Damirchi, and A. van den Hengel. Synergy and diversity in CLIP: enhancing performance through adaptive backbone ensembling（CLIP中的协同与多样性：通过自适应骨干网络集成提升性能）. CoRR abs/2405.17139. External Links: [Link](https://doi.org/10.48550/arXiv.2405.17139), [Document](https://dx.doi.org/10.48550/ARXIV.2405.17139), 2405.17139 Cited by: §2.2.

[^36]: M. Oquab, T. Darcet, T. Moutakanni, H. V. Vo, M. Szafraniec, V. Khalidov, P. Fernandez, D. HAZIZA, F. Massa, A. El-Nouby, M. Assran, N. Ballas, W. Galuba, R. Howes, P. Huang, S. Li, I. Misra, M. Rabbat, V. Sharma, G. Synnaeve, H. Xu, H. Jegou, J. Mairal, P. Labatut, A. Joulin, and P. Bojanowski. DINOv2: learning robust visual features without supervision（DINOv2：无监督学习鲁棒视觉特征）. Transactions on Machine Learning Research. Note: Featured Certification External Links: ISSN 2835-8856, [Link](https://openreview.net/forum?id=a68SUt6zFt) Cited by: §2.1, §3.2.2.

[^37]: K. O'Shea and R. Nash. An introduction to convolutional neural networks（卷积神经网络简介）. ArXiv abs/1511.08458. External Links: [Link](https://api.semanticscholar.org/CorpusID:9398408) Cited by: §1.

[^38]: R. Pascanu, T. Mikolov, and Y. Bengio. On the difficulty of training recurrent neural networks（关于训练循环神经网络的困难）. In Proceedings of the 30th International Conference on International Conference on Machine Learning - Volume 28, ICML'13, pp. III–1310–III–1318. Cited by: §2.1.

[^39]: A. Radford, J. W. Kim, C. Hallacy, A. Ramesh, G. Goh, S. Agarwal, G. Sastry, A. Askell, P. Mishkin, J. Clark, G. Krueger, and I. Sutskever. Learning transferable visual models from natural language supervision（从自然语言监督学习可迁移的视觉模型）. In International Conference on Machine Learning, External Links: [Link](https://api.semanticscholar.org/CorpusID:231591445) Cited by: §2.1.

[^40]: Rahul, D. Adedigba, R. Hasan, and S. Mahmood. Ensembling vision transformers and resnet-50 for interpretable lung cancer diagnosis with feature fusion and xai techniques（通过特征融合和可解释AI技术集成视觉Transformer和ResNet-50进行可解释肺癌诊断）. Journal of Imaging Informatics in Medicine. Note: Online ahead of print, published November 13, 2025 External Links: [Document](https://dx.doi.org/10.1007/s10278-025-01738-6) Cited by: §2.2.

[^41]: C. Schuhmann, R. Beaumont, R. Vencu, C. W. Gordon, R. Wightman, M. Cherti, T. Coombes, A. Katta, C. Mullis, M. Wortsman, P. Schramowski, S. R. Kundurthy, K. Crowson, L. Schmidt, R. Kaczmarczyk, and J. Jitsev. LAION-5b: an open large-scale dataset for training next generation image-text models（LAION-5B：用于训练下一代图像-文本模型的开放大规模数据集）. In Thirty-sixth Conference on Neural Information Processing Systems Datasets and Benchmarks Track, External Links: [Link](https://openreview.net/forum?id=M3Y74vmsMcY) Cited by: §3.2.3.

[^42]: K. Shanmugam and H. Rajaguru. Enhanced superpixel-guided resnet framework with optimized deep-weighted averaging-based feature fusion for lung cancer detection in histopathological images（基于增强超像素引导ResNet框架和优化深度加权平均特征融合的组织病理学图像肺癌检测）. Diagnostics 15 (7), pp. 805. External Links: [Document](https://dx.doi.org/10.3390/diagnostics15070805) Cited by: §2.2.

[^43]: Y. Shen, K. Song, X. Tan, D. Li, W. Lu, and Y. Zhuang. HuggingGPT: solving ai tasks with chatgpt and its friends in hugging face（HuggingGPT：使用ChatGPT和Hugging Face中的伙伴解决AI任务）. In Advances in Neural Information Processing Systems, External Links: [Link](https://arxiv.org/abs/2303.17580) Cited by: §2.3.

[^44]: O. Siméoni, H. V. Vo, M. Seitzer, F. Baldassarre, M. Oquab, C. Jose, V. Khalidov, M. Szafraniec, S. Yi, M. Ramamonjisoa, F. Massa, D. Haziza, L. Wehrstedt, J. Wang, T. Darcet, T. Moutakanni, L. Sentana, C. Roberts, A. Vedaldi, J. Tolan, J. Brandt, C. Couprie, J. Mairal, H. Jegou, P. Labatut, and P. Bojanowski. DINOv3. External Links: 2508.10104 Cited by: §2.1, §3.2.2.

[^45]: D. N. Sindhura, R. M. Pai, S. N. Bhat, and M. M. M. Pai. Vision transformer and deep learning based weighted ensemble model for automated spine fracture type identification with gan generated ct images（基于视觉Transformer和深度学习的加权集成模型结合GAN生成CT图像进行脊柱骨折类型自动识别）. Scientific Reports 15 (1), pp. 14408. External Links: [Document](https://dx.doi.org/10.1038/s41598-025-98518-7), [Link](https://doi.org/10.1038/s41598-025-98518-7) Cited by: §2.2.

[^46]: D. Surís, S. Menon, and C. Vondrick. ViperGPT: visual inference via python execution for reasoning（ViperGPT：通过Python执行进行视觉推理）. In Proceedings of the IEEE/CVF International Conference on Computer Vision (ICCV), pp. 11854–11864. External Links: [Link](https://arxiv.org/abs/2303.08128) Cited by: §2.3.

[^47]: K. Vishniakov, Z. Shen, and Z. Liu. ConvNet vs transformer, supervised vs clip: beyond imagenet accuracy（卷积网络 vs. Transformer，有监督 vs. CLIP：超越ImageNet准确率）. In Proceedings of the 41st International Conference on Machine Learning, Proceedings of Machine Learning Research, Vol. 235, pp. 49545–49557. External Links: [Link](https://arxiv.org/abs/2311.09215) Cited by: §2.2.

[^48]: L. Wang, W. Xu, Y. Lan, Z. Hu, Y. Lan, R. K. Lee, and E. Lim. Plan-and-solve prompting: improving zero-shot chain-of-thought reasoning by large language models（计划并求解提示：改进大语言模型的零样本链式思考推理）. In Annual Meeting of the Association for Computational Linguistics, External Links: [Link](https://api.semanticscholar.org/CorpusID:258558102) Cited by: §2.3.

[^49]: X. Wang, J. Wei, D. Schuurmans, Q. Le, E. H. Chi, and D. Zhou. Self-consistency improves chain of thought reasoning in language models（自洽性改进语言模型中的链式思考推理）. ArXiv abs/2203.11171. External Links: [Link](https://api.semanticscholar.org/CorpusID:247595263) Cited by: §2.3, §4.4.

[^50]: J. Wei, X. Wang, D. Schuurmans, M. Bosma, B. Ichter, F. Xia, E. H. Chi, Q. V. Le, and D. Zhou. Chain-of-thought prompting elicits reasoning in large language models（链式思考提示激发大语言模型的推理能力）. In Proceedings of the 36th International Conference on Neural Information Processing Systems, NIPS '22, Red Hook, NY, USA. External Links: ISBN 9781713871088 Cited by: §2.3, §3.3.1, §4.4.

[^51]: J. Yang, R. Shi, and B. Ni. MedMNIST classification decathlon: a lightweight automl benchmark for medical image analysis（MedMNIST分类十项全能：用于医学图像分析的轻量级AutoML基准）. In IEEE International Symposium on Biomedical Imaging (ISBI), Cited by: 4th item.

[^52]: J. Yang, R. Shi, D. Wei, Z. Liu, L. Zhao, B. Ke, H. Pfister, and B. Ni. MedMNIST v2 - a large-scale lightweight benchmark for 2d and 3d biomedical image classification（MedMNIST v2 - 用于2D和3D生物医学图像分类的大规模轻量级基准）. arXiv preprint arXiv:2110.14795. Cited by: 4th item.

[^53]: Z. Yang, L. Li, J. Zhang, Z. Wang, F. Ahmed, E. Hazar, Z. Liu, C. Liu, N. Zeng, and L. Wang. MM-react: prompting chatgpt for multimodal reasoning and action（MM-react：提示ChatGPT进行多模态推理和行动）. arXiv preprint arXiv:2303.11381. External Links: [Link](https://arxiv.org/abs/2303.11381) Cited by: §2.3.

[^54]: S. Yao, J. Zhao, D. Yu, N. Du, I. Shafran, K. Narasimhan, and Y. Cao. ReAct: synergizing reasoning and acting in language models（ReAct：协同语言模型中的推理与行动）. International Conference on Learning Representations (ICLR). External Links: [Link](https://par.nsf.gov/biblio/10451467) Cited by: §1, §2.3.

[^55]: J. Zbontar, L. Jing, I. Misra, Y. LeCun, and S. Deny. Barlow twins: self-supervised learning via redundancy reduction（Barlow twins：通过冗余减少的自监督学习）. In Proceedings of the 38th International Conference on Machine Learning, pp. 12310–12320. External Links: [Link](https://proceedings.mlr.press/v139/zbontar21a.html) Cited by: §2.1.

[^56]: X. Zhai, B. Mustafa, A. Kolesnikov, and L. Beyer. Sigmoid loss for language image pre-training（用于语言-图像预训练的Sigmoid损失）. In 2023 IEEE/CVF International Conference on Computer Vision (ICCV), Vol., pp. 11941–11952. External Links: [Document](https://dx.doi.org/10.1109/ICCV51070.2023.01100) Cited by: §2.1.

[^57]: J. Zhang, J. Huang, S. Jin, and S. Lu. Vision-language models for vision tasks: a survey（用于视觉任务的视觉-语言模型：综述）. IEEE Transactions on Pattern Analysis and Machine Intelligence 46 (8), pp. 5625–5644. External Links: [Document](https://dx.doi.org/10.1109/TPAMI.2024.3369699) Cited by: §2.1.
