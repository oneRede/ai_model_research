---
sourceTitle: "Introducing Cerebras CS-4: The Fastest AI Gets Faster"
title: "Cerebras CS-4 发布：最快的 AI 加速器再次提速"
sourceUrl: "https://www.cerebras.ai/blog/introducing-cerebras-cs-4-the-fastest-ai-just-got-faster"
requestedUrl: "https://www.cerebras.ai/blog/introducing-cerebras-cs-4"
author: "Angela Yeung, Eric Gardner"
coverImage: "https://cdn.sanity.io/images/e4qjo92p/production/d109d095daa0d697a3929226431d9f206f14e73d-2697x1568.png?rect=0,76,2697,1416&w=1200&h=630&fit=max&auto=format"
sourceSummary: "Cerebras CS-4 delivers up to 30x faster AI inference than GPUs, with a modular rack-scale architecture built for hyperscale AI deployment."
summary: "Cerebras CS-4 推理速度比 GPU 快达 30 倍，采用模块化机架级架构，专为超大规模 AI 部署而设计。"
adapter: "generic"
capturedAt: "2026-08-27T10:59:57.154Z"
conversionMethod: "defuddle"
kind: "generic/article"
sourceLanguage: "en"
language: "zh-CN"
pipelineRunId: "20260827-cerebras-cs4"
pipelineSource: "translate/20260827-cerebras-cs4/works-ready/cerebras-cs4-translation.md"
sourceFigureCount: 11
---

# Cerebras CS-4 发布：最快的 AI 加速器再次提速

## Cerebras CS-4：最快的 AI 加速器再次提速

![](https://cdn.sanity.io/images/e4qjo92p/production/d109d095daa0d697a3929226431d9f206f14e73d-2697x1568.png?auto=format&dpr=2&fit=max&q=75&w=2000)

今天，我们发布 Cerebras 系统的第四代产品：[CS-4](https://www.cerebras.ai/cs4)。这是业界最快的 AI 加速器，也是前沿 AI 的新基石。CS-4 基于三颗全新的晶圆级引擎 3 Turbo（Wafer Scale Engine 3 Turbo，WSE-3 Turbo）处理器构建，将更强大的处理器与全新设计的机架和系统架构相结合。它的推理速度比 GPU 系统快达 30 倍，经济性更优，并提供了一条部署超大规模算力的简洁路径。

CS-4 的设计理念很简单：AI 基础设施的下一次飞跃不能来自孤立地改进某一个组件。计算、供电、散热和 I/O 必须协同演进。这样设计出的系统既能为高度交互式体验生成快速 token，又能满足大规模运营商所需的总 token 容量。

这种设计组合在 AI 产业各领域都至关重要：

1. 开发者需要响应式推理和智能体应用，速度提升 **30 倍**。
2. 数据中心运营商需要更高的**每千兆瓦**（GW）吞吐量。
3. 新兴云提供商和超大规模提供商需要**模块化**系统，能够在千兆瓦规模下快速制造、安装、扩展和升级。

**（新兴云提供商 Neocloud：区别于传统超大规模云服务商如 AWS/Azure/GCP，指 CoreWeave、Lambda Labs 等专注于 AI 工作负载的新兴云平台。）**

CS-4 在一个机架级平台中实现了这些目标。

![](https://cdn.sanity.io/images/e4qjo92p/production/a1448240457e5cf919840358db36fc6a81c76ec6-1067x480.png?auto=format&dpr=2&fit=max&q=75&w=1067)

### 专为规模化速度设计

CS-4 通过全系统的协同创新实现了最高达 30 倍的性能提升。更快的晶圆间通信、高密度供电，以及模块化的 Nexus 机架级平台，共同构成了统一的架构。

![](https://cdn.sanity.io/images/e4qjo92p/production/e4cf8903fdea829ce2b4c78bff516e5f8dc37c79-1858x449.png?auto=format&dpr=2&fit=max&q=75&w=1858)

### 比 GPU 快达 30 倍

CS-4 创下了生产环境中最快推理的新纪录。如下图所示，CS-4 在多个模型上的 token 生成速度远超 GPU 系统，推理速度最高达 30 倍。

这种速度覆盖了 AI 的全光谱：从小型高效模型到世界上最大的模型，证明提升模型能力不再需要牺牲速度。

![](https://cdn.sanity.io/images/e4qjo92p/production/592b551b872e536b8b698407372310a031ab0a14-1920x1080.png?auto=format&dpr=2&fit=max&q=75&w=1920)

#### CS-4 上的推理速度在所示模型集上最高快达 30 倍。来源：Artificial Analysis 和内部基准测试（2026 年 8 月）

### 10T 参数模型及更大规模达到每秒 1000 个 token

在多个加速器上服务大规模模型需要在这些处理器之间快速传输信息，以保持交互式体验。CS-4 将晶圆间互连延迟降低到 2 微秒。借助这种低延迟通信，CS-4 可以在超过 10 万亿参数（10T）的模型上实现每秒超过 1000 个 token 的生成速度。

![](https://cdn.sanity.io/images/e4qjo92p/production/4c96be619575c231cd8bb9c752be8be8cbecbcfd-1920x1080.png?auto=format&dpr=2&fit=max&q=75&w=1920)

#### 低延迟晶圆间通信在模型规模增长时保持了交互式解码性能。来源：基于内部基准测试的外推（2026 年 8 月）

### 更高的超快吞吐量

AI 基础设施通常迫使运营商在两个有价值的目标之间做出选择：为每个用户提供高交互性，或实现高总吞吐量。CS-4 拓展了这一边界。CS-4 解决方案生成 token 的速度比生产环境中的 GPU 系统快达 30 倍，同时每瓦吞吐量比 CS-3 高达 10 倍。

因为快速 token 比慢速 token 更有价值，CS-4 在给定功耗预算内既提供了更高价值的 token，也提供了更多的总 token——使数据中心的盈利能力大幅提升。用户获得更流畅的体验，运营商获得服务更多工作负载的能力。

CS-4 解决方案在每毫秒都很重要的场景中提供超快推理，在每瓦都很重要的场景中提供高总输出。

![](https://cdn.sanity.io/images/e4qjo92p/production/6a132331880d41c8ea20b584f4fd37c270741692-1920x1080.png?auto=format&dpr=2&fit=max&q=75&w=1920)

#### CS-4 拓展了超快推理边界，token 容量最多提升 10 倍，性能最多提升 2 倍（相比 CS-3）。来源：内部基准测试和预测（2026 年 8 月）

### 原生支持分离式推理

CS-4 的设计目标是成为异构 AI 基础设施解决方案的一部分，通过原生支持分离式推理——一种将推理的两个主要阶段分配给互补计算平台的方法。

首先，专用的预填充引擎处理传入的提示词并准备模型状态。然后将该状态传输到 CS-4，由系统执行超低延迟解码并生成响应。

**（分离式推理：将推理分为预填充和解码两阶段，分别在不同硬件上执行。预填充处理输入提示词并准备 KV 缓存等模型状态；解码逐 token 生成输出。）**

这种架构为运营商提供了将业界领先的 Cerebras 解码性能与互补预填充平台灵活配对的能力，包括 AMD Helios 和 AWS Trainium。提供商可以使用 GPU 或 ASIC 基础设施进行高效预填充，同时使用 CS-4 进行超快解码，构建异构推理系统，提供差异化的高速服务。

![](https://cdn.sanity.io/images/e4qjo92p/production/e5f5f8b59ba7386bbf9a7a79e5cede832d0a8a09-1920x1080.png?auto=format&dpr=2&fit=max&q=75&w=1920)

#### 分离式推理将 GPU 或 ASIC 上的高效预填充与 Cerebras 上的超快解码相结合。

### Nexus 机架级平台：实现快速部署的模块化机架设计

CS-4 是首个基于全新 Cerebras Nexus 平台架构构建的系统。Nexus 围绕三个基础要素重新思考了机架设计：计算、供电和 I/O——在每个要素上都实现了重大创新。

模块化改变了机架级 AI 系统从工厂到数据中心的交付方式。通过将组件数量减少 50%，并为计算、供电和 I/O 提供独立的组件，CS-4 支持更快的制造和快速部署。Nexus 不是将机架视为紧密耦合的零件集合，而是将其转变为一个由专用模块构成的平台。

这种平台方法还为升级创造了更清晰的路径，使系统某一部分的创新能够直接触达客户，而无需等待其他所有部分重新设计。Nexus 不仅为 CS-4 而构建，也为未来更快节奏的系统级进步而构建。

![](https://cdn.sanity.io/images/e4qjo92p/production/5d32931125da37ad72f3a33d48d4a4c389fb0eb0-1419x811.png?auto=format&dpr=2&fit=max&q=75&w=1419)

### 可插拔计算背包设计

Nexus 的核心是一个根本性重新设计的计算子系统。CS-4 使用后置的晶圆级背包（Wafer-Scale Backpack），垂直安装到供电阵列上。

**（晶圆级背包：一个自包含组件，将电源转换、直接液冷、高速 I/O 和控制电路集成在紧凑的三维封装中，直接围绕晶圆构建。）**

每个晶圆级背包都是一个自包含组件，将电源转换、直接液冷、高速 I/O 和控制电路整合到一个紧凑的三维封装中，直接围绕晶圆构建。

通过将计算与电源解耦，晶圆级背包简化了制造流程，将部署时间从数天缩短到数小时。与上一代系统相比，晶圆级背包的组件数量减少了 50%，自动化制造程度提高了 60%。

![](https://cdn.sanity.io/images/e4qjo92p/production/0bae5494747f2a10f515c8a714f5854bd4672da0-1442x836.png?auto=format&dpr=2&fit=max&q=75&w=1442)

### 高密度供电

Nexus 平台架构在供电方面实现了重大改进。与传统 GPU 板卡相比，CS-4 将电源转换的位置移近处理器 100 倍，几乎消除了板级功耗损失。这使得向 WSE-3 Turbo 提供的功率翻倍，实现了更高的工作频率和更快的 token 生成。

![](https://cdn.sanity.io/images/e4qjo92p/production/41dfa7c54517453771770b8510f881239e497c2b-3124x1960.png?auto=format&dpr=2&fit=max&q=75&w=3124)

#### 晶圆周围集成供电组件的当前参考设计。

### 全新模块化 I/O 子系统

CS-4 引入了全新的可编程 I/O 子系统，I/O 带宽翻倍，延迟大幅降低。晶圆 I/O 模块从晶圆边缘延伸出互连结构，旨在支持开放生态系统连接和 Cerebras 系统之间的最快直连。

基于标准的 RoCE v2 RDMA over Ethernet 提供了将 CS-4 与现有基础设施以及异构系统生态系统连接的熟悉方式。直连晶圆链路（Direct Wafer Links）提供机架内和跨机架的无交换机连接。这两种模式共同为运营商提供了构建异构基础设施的灵活性，并将大规模 CS-4 集群扩展到以每秒超过 1000 个 token 的速度服务前沿 AI 模型。

![](https://cdn.sanity.io/images/e4qjo92p/production/34a1d104949a4c39f626a40cc323a688afc5b15c-1353x786.png?auto=format&dpr=2&fit=max&q=75&w=1353)

#### 下一代晶圆 I/O 接口从晶圆边缘延伸出模块化、可编程的互连结构。

### 接下来

首批 CS-4 将在本季度开始发货。最快的 AI 推理系统变得更快——拥有出色的 token 经济性和专为超大规模部署构建的系统架构。

![](https://cdn.sanity.io/images/e4qjo92p/production/affff7f476af2f5078d32e564464cf3c93957209-1920x2038.png?auto=format&dpr=2&fit=max&q=75&w=1920)

在 cerebras.ai/system 了解更多关于 CS-4 的信息

联系我们开始使用
