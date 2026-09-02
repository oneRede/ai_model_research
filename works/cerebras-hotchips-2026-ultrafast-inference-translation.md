---
sourceTitle: "Ultrafast Frontier Inference | Cerebras Hot Chips 2026"
sourceUrl: "https://www.cerebras.ai/blog/ultrafast-frontier-inference-cerebras-deep-dive-at-hot-chips-2026"
sourceRequestedUrl: "https://www.cerebras.ai/blog/ultrafast-frontier-inference-cerebras-deep-dive-at-hot-chips-2026"
sourceAuthor: "Jessica Liu"
sourceCoverImage: "imgs/cerebras-hotchips-2026-ultrafast-inference/img-011-1ea980d3436ec49ee1d44e6183c61c398608b707-3840x21.png"
sourceSummary: "At Hot Chips 2026, Cerebras details CS-4 and Nexus, plus the CS-5 and CS-6 roadmap for faster, more efficient frontier AI inference."
sourceAdapter: "generic"
sourceCapturedAt: "2026-09-02T01:38:12.308Z"
sourceConversionMethod: "defuddle"
sourceKind: "generic/article"
sourceLanguage: "en"
sourceFigureCount: 11
title: "超快前沿推理：Cerebras 在 Hot Chips 2026 的深度技术解析"
author: "Jessica Liu"
translator: "Claude (Opus 5)"
pipelineRunId: "2026-09-02-cerebras-hotchips"
pipelineSource: "translate/2026-09-02-cerebras-hotchips/works-ready/cerebras-hotchips-2026-ultrafast-inference-translation.md"
---

# 超快前沿推理：Cerebras 在 Hot Chips 2026 的深度技术解析

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-001-1ea980d3436ec49ee1d44e6183c61c398608b707-3840x21.png)

上周在 Supernova 2026 大会上，Cerebras [推出了 CS-4](https://www.cerebras.ai/blog/introducing-cerebras-cs-4)：业界最快的 AI 加速器，也是首个基于全新 Cerebras Nexus 机架级平台构建的系统。CS-4 在 token 生成速度、吞吐量、能效和可扩展性方面实现了重大突破，成为前沿 AI 的新基础。

今天在帕洛阿尔托举行的 HOT CHIPS 会议上，我们详细介绍了 CS-4 如何实现这些性能提升，并预览了 CS-5 和 CS-6 的技术路线图。

[CS-4](https://www.cerebras.ai/cs4) 是首个基于 Nexus 构建的系统。Nexus 是可复用的机架级平台，支持三个晶圆级引擎（Wafer-Scale Engine, WSE），每个 WSE 安装在机架后部的模块化计算背包中。其模块化的供电、散热和 I/O 架构使我们能够独立改进系统的各个部分，为未来几年每年实现 token 生成速度翻倍提供了路径，同时大幅提升吞吐量和能效。

每个计算背包包含一个 WSE 及其专用的供电、散热和 I/O 系统。计算背包重新定义了服务器概念，作为模块化单元实现更快的数据中心部署：前端电源机架安装完成后，计算背包可直接在现场插入。

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-002-ac9cad1b008cf46ad8703454eac41bc76d7ee0a2-1920x10.jpg)

### CS-4 系统架构详解

通过 CS-4 在供电、散热和机架集成方面的进展，WSE 能够在数据中心规模上可靠地提供超快 AI 性能。

### 围绕晶圆构建的供电系统

在电路板上传输大电流会产生电阻并以热量形式浪费功率。传统 GPU 系统将电源转换器放置在距硅片约 50 毫米的位置，电流需穿过多层铜层才能到达处理器。

CS-4 的 AC/DC 转换器距晶圆仅约 0.5 毫米（比 GPU 近 100 倍），最终供电路径中不使用印刷电路板。这使 CS-4 能够在电压几乎不变的情况下提供近两倍功率，供电路径中的额外电阻损耗极小。

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-003-c4047af99f8b1d0fdd72b9bda5b8085b4f1f21cd-1920x10.jpg) ![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-004-4f3775fe6cf37401269842dac6f1d5571c126a2a-1920x10.jpg)

### 散热系统内置于每个计算背包

每个 CS-4 计算背包包含自己的水调节系统，加快超大规模数据中心的安装和维护速度。能量计跟踪流量及入口和出口温度，执行器调节流向冷板的流量。干式快速断开阀允许技术人员在不排空系统的情况下连接或移除计算背包。

泄漏和冷凝传感器可自动将计算背包置于安全状态并切断其电源模块。水路和计算部件位于机架后部，与前端的高压交流设备分离。供水和回水歧管沿两侧布置，受保护的管道将光纤连接保持在维修路径之外。更换计算背包时无需干扰机架的共享水路或网络基础设施。

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-005-1eed0f04f9e5229f59359c2d8a8eff12dd6734b1-1920x10.jpg)

### 电源集中在机架前端

CS-4 机架的前端包含所有三个计算背包的共享电源基础设施。该设计支持多种电源和冗余配置，便于集成到不同的超大规模数据中心环境中。

每个计算背包可从多达 30 个专用风冷 AC/DC 电源模块获取电力。这些模块接受高达 277 伏交流电并输出 54.5 伏直流电，支持 5+1、4+1、3+1 和 4+2 馈电冗余配置，每个模块由独立的 30 安培断路器保护。

多达六条硬接线交流馈线从机架顶部进入。集成互连将电力沿两侧分配到断路器和电源，消除了现场安装期间额外的机架内部电源布线。馈线为每个计算背包共享负载，交流互连完全相位平衡。

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-006-155c207c993d3d8e2e2dd21e97462be0b4749b7b-1920x10.jpg)

Nexus 可支持多代 Cerebras 系统，从 CS-4 开始。其模块化的供电、散热和 I/O 架构使平台的各个部分能够独立演进，因此新技术可更快开发和部署。Nexus 也是与我们的下一代 WSE 协同设计的，该 WSE 将在 CS-5 中首次亮相。

### CS-5：下一个速度标准

CS-5 计划于 2027 年推出，目标是在领先的开源模型（包括 Gemma 4 31B 和 gpt-oss-120b）上为每个用户每秒生成高达 10,000 个输出 token。对于通常需要多次顺序模型调用的 Agent 工作负载，每个步骤更快的输出可显著减少总任务完成时间。

对于最大的前沿模型，包括 Kimi 和 GPT-5.6 Sol 等多万亿参数模型，CS-5 的目标是每个用户每秒高达 5,000 个输出 token，每兆瓦每秒 300 万 token。相同的架构可支持超过 50 万亿参数的模型，同时保持交互式速度。

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-007-632525152b0f4e71a59100361ae0d880113ebce8-1920x10.jpg)

### CS-6：晶圆级走向 3D

晶圆级构建需要重新思考封装、供电、散热、互连和系统设计。Cerebras 在过去十年解决了上述工程挑战，已将全球唯一的晶圆级处理器从概念转化为量产产品。

基于这些积累，Cerebras 进入计算的下一阶段。

晶圆级处理器已占据二维空间中最大的实用面积。大幅增加内存意味着向上构建，同时保持使晶圆级快速的数据局部性。

2024 年，我们开始将这一愿景转化为 CS-6。通过超高带宽连接将晶圆级 SRAM 和计算与 3D 堆叠 DRAM 集成，CS-6 将大幅扩展内存容量，同时不牺牲使晶圆级快速的局部性。

晶圆级 SRAM 已能够经济地扩展以加速最大的模型，包括 GPT-5.6 Sol 及更大模型。通过紧密集成的 DRAM，每个模型的更多部分可驻留在每个系统上，减少运行所需的基础设施。结果是在小一个数量级的系统占地中实现超快推理，使超快 AI 推理速度更加普及。

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-008-bbb62d7a09ef8a980cb377ff8550d46880c11dbe-1920x10.jpg)

### 架构即优势

AI 性能在很大程度上取决于数据在计算核心之间移动的速度。传统系统通过外部链路和交换机连接多个 GPU 并协调它们来扩展。每次传输都需要数据离开一个芯片，穿过系统，并及时到达下一个芯片以进行下一次操作。

序列化、同步、交换和软件协调都消耗功率并增加延迟。在小批次规模下，这种通信开销可能与计算本身耗时相当。

这种规模在当今的机架设计中显而易见。NVIDIA 为整个 72-GPU Rubin 机架指定了 260 TB/s 的机架级 NVLink 带宽，其 NVLink 骨干网包含约 5,000 根内部线缆。单个 Cerebras WSE-3T 提供 53.5 PB/s 的晶圆互连总带宽，是 NVL72 机架横向扩展带宽的 200 多倍。

在单个 NVIDIA Rubin NVL72 机架中，数千根线缆将所有 GPU 连接在一起。NVIDIA 将此作为优点进行营销，声称这些线缆的横向扩展或互连内存带宽（260 TB/s）超过了整个全球互联网。但所有这些布线在性能、功耗、成本和可靠性方面都有实际代价。

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-009-fdd7a0e16acabb53b11c3a57216742745681f2cb-1137x71.png)

核心间通信在晶圆内完成，Cerebras 无需数千根线缆来使多个独立处理器表现得像一个。这减少了通信延迟、功耗、硬件成本和潜在故障点。

![](imgs/cerebras-hotchips-2026-ultrafast-inference/img-010-a573440c42f1254a6b08ec8271f9f5a93143958f-1278x74.png)

当模型跨越多个 Cerebras 系统时，执行采用流水线方式，将高容量的张量和专家通信保持在每个晶圆内。只有低容量数据（主要是激活值）在晶圆之间移动。随着模型增长、混合专家路由扩展、上下文窗口延长和批次规模缩小，这变得越来越重要。

### 晶圆级优势跨代复合增长

Cerebras 晶圆级架构的优势跨代复合增长。

CS-4 是基于 Nexus 构建的首个系统。

CS-5 将 Nexus 与我们的下一代 WSE 配对，为 token 生成速度设定新标准。

CS-6 将通过在晶圆级堆叠 DRAM 来推动 3D 集成的前沿，实现性能和能效的下一次阶跃变化。

传统架构通过添加更多处理器、交换机和链路来扩展。Cerebras 通过在一个协同设计的集成平台上共同推进计算、内存、供电、散热和 I/O 来扩展。这就是前沿 AI 的架构和路线图。

***前瞻性声明***

*本博客包含适用证券法意义上的"前瞻性声明"。除历史事实陈述外的所有陈述以及与此类陈述相关的任何假设都可能被视为前瞻性声明。"可能"、"将"、"应"、"预期"、"计划"、"预计"、"可以"、"打算"、"目标"、"项目"、"考虑"、"相信"、"估计"、"预测"、"潜在"、"目标"或"继续"等词语，或这些词语的否定形式或其他类似术语或表达方式，旨在识别前瞻性声明，尽管并非所有前瞻性声明都包含这些识别词语。这些前瞻性声明受到许多风险和不确定性的影响，其中许多涉及超出 Cerebras 控制的因素或情况。这些风险和不确定性包括但不限于：Cerebras 维持和管理其增长、以可接受条件获取借款和其他资本来源以及部署可用资本以支持增长的能力；其净亏损历史以及实现和维持盈利能力的能力；其在当前规模下的有限运营历史以及准确预测收入和适当预算和管理费用的能力；其对有限数量重要客户的依赖，包括 OpenAI、Group 42 Holding Ltd、穆罕默德·本·扎耶德人工智能大学和 AWS，以及来自这些客户的需求减少、与这些客户的关系出现重大不利发展或未能履行对这些客户的义务（包括根据其与 OpenAI 的主关系协议）的潜在影响；其战略客户、合作伙伴和融资安排的时间、执行和预期收益；其对硬件系统销售的历史依赖以及其基于云的产品和 AI 基础设施的早期、快速发展市场；其确保足够的数据中心容量和资本以支持其基于云的产品的能力；其推出新产品和添加新产品功能的能力；以及其在快速发展和竞争的 AI 计算解决方案市场中有效竞争的能力。*

*由于多种因素，Cerebras 的实际结果可能与前瞻性声明中陈述或暗示的结果存在重大差异。因此，不应过度依赖此类声明。这些前瞻性声明是在首次发布之日做出的，基于该日期 Cerebras 可获得的信息以及 Cerebras 的预期、估计、预测、预测、信念和假设。这些前瞻性声明不应被视为代表 Cerebras 在本博客发布日期之后任何日期的观点。过去的业绩不一定代表未来结果。除法律要求外，Cerebras 不承担更新或修订任何前瞻性声明的意图或义务，无论是由于新信息、未来事件还是其他原因。*

*有关可能影响实际结果的潜在风险的更多信息包含在 Cerebras 向 SEC 提交的最新文件中，包括 Cerebras 最新的 10-Q 季度报告，副本可通过访问 Cerebras 投资者关系网站 investors.cerebras.ai 或 SEC 网站 www.sec.gov 获取。*
