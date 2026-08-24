---
sourceTitle: "Maximizing AI Factory Performance per Watt with NVIDIA DSX MaxLPS"
sourceUrl: "https://developer.nvidia.com/blog/maximizing-ai-factory-performance-per-watt-with-nvidia-dsx-maxlps/"
requestedUrl: "https://developer.nvidia.com/blog/maximizing-ai-factory-performance-per-watt-with-nvidia-dsx-maxlps/"
sourceAuthor: "Sarah McKenney, Harry Petty"
author: "Sarah McKenney, Harry Petty"
coverImage: "works/imgs/nvidia-dsx-maxlps/img-007-data-center.webp"
siteName: "NVIDIA Technical Blog"
publishedAt: "2026-08-21T15:00:00+00:00"
summary: "AI 工厂是受功率约束的工业系统。核心问题已从'数据中心能装多少 GPU'转变为'每兆瓦功率能创造多少 AI 输出'。"
adapter: "generic"
capturedAt: "2026-08-24T12:21:16.875Z"
conversionMethod: "defuddle"
kind: "generic/article"
language: "zh-CN"
sourceLanguage: "en-US"
pipelineRunId: "20260824-201628"
pipelineSource: "translate/20260824-201628/works-ready/nvidia-dsx-maxlps-translation.md"
sourceFigureCount: 7
---

# 通过 NVIDIA DSX MaxLPS 最大化 AI 工厂每瓦性能

AI 工厂（**AI Factory**）是受功率约束的工业系统。核心问题已从"数据中心能装多少 GPU"转变为"[每兆瓦功率能创造多少 AI 输出](https://www.nvidia.com/en-us/glossary/energy-efficiency/)"。对于 [AI 推理](https://developer.nvidia.com/topics/ai/ai-inference?size=n_12_n&sort-field=featured&sort-direction=desc)工作负载，[应用级每瓦性能](https://blogs.nvidia.com/blog/performance-per-watt-ai-infrastructure-efficiency/)（**performance per watt**）成为衡量 [AI 工厂](https://www.nvidia.com/en-us/solutions/ai-factories/)效率的关键指标。

并非每一兆瓦都能转化为创造收入的算力。电力分配、冷却、网络、存储、备份和设施开销会在功率到达 GPU 之前消耗一部分。静态机架配置（**static rack provisioning**）加剧了这一问题：这种过时的数据中心设计方法为每个机架分配最大功耗以应对最坏情况的峰值需求，即使实际工作负载的功率需求各不相同，可能会留下部分最大功率未被使用。运维人员还会预留额外容量以应对故障、运维灵活性和扩展需求。

在 NVIDIA 研究的[一个代表性功率预算视角](https://blogs.nvidia.com/blog/performance-per-watt-ai-infrastructure-efficiency/)中，站点交付功率的约 60% 被分配给 AI 输出的计算。

[NVIDIA DSX](https://www.nvidia.com/en-us/data-center/products/dsx/) MaxLPS 是一套芯片、热管理、系统和软件技术，在固定功率预算内最大化 AI 工厂吞吐量。MaxLPS 代表 Maximum Land Power Shell，即土地、功率和建筑这三大场地约束的最大化利用——定义 AI 工厂的站点级限制：土地、公用电力，以及容纳电力、冷却、网络和计算基础设施的物理建筑。

MaxLPS 旨在优化以下三个层面：

- **动态功率分配**：持续监控并将未使用的功率余量分配给 GPU
- **先进的每瓦性能技术**：在固定功率预算下提升作业级性能的软件功率优化技术
- **45°C 热效率与站点设计**：通过温水液冷削减冷却开销，改善电能使用效率（**Power Usage Effectiveness, PUE**），在相同固定容量内直接转化为更多计算资源

## 为什么静态机架配置会造成功率闲置

传统数据中心功率规划会预留足够的电力，假设每个机架都可能同时达到其规定的最大功耗。这保护了设施免受峰值需求的冲击，但它将每个机架视为孤立的功率岛。配置了过剩功率的独立机架，无法将未用的功率分配给其他能将其用于生成 token 的机架。

在 AI 工厂规模下,设施开销、机架损耗以及故障、重启和检查点保存期间的运维低效会减少 AI 负载可用的功率。此外，静态机架配置会导致分配给机架的功率出现闲置余量（**stranded headroom**）——无法被其他机架使用的功率资源。为一个机架峰值需求预留的功率可能闲置未用，而另一个机架本可以使用它。动态功率分配针对的正是这种可回收的机架级功率余量。

图 1 展示了一个 100 MW AI 工厂的功率预算瀑布图。在 100 MW 电网输入中，20 MW 分配给设施开销，10 MW 用于机架损耗，10 MW 因故障、重启和检查点保存期间的运维低效而无法用于 AI 负载。这使得 60 MW 可用于 AI 负载。每项扣减都表示为原始电网输入的份额。

![瀑布图展示了"100 MW AI 工厂：功率预算"的分配情况。100 MW 电网输入在扣除 20 MW 设施开销后降至 80 MW，扣除 10 MW 机架损耗后降至 70 MW，最后扣除 10 MW 因故障、重启和检查点保存导致的运维低效后降至 60 MW 可用于 AI 负载。每项扣减标注了兆瓦数和占原始电网输入的比例。单独标注指出，可回收的静态机架分配余量应与设施开销、机架损耗和运维低效分开量化。](works/imgs/nvidia-dsx-maxlps/img-001-power-budget-100-mw-ai-factory.webp)

图 1. 100 MW AI 工厂功率预算瀑布图示例

训练、后训练和推理会经历计算突发、内存受限执行、同步、检查点保存、预填充、解码、空闲间隙和网络受限通信等阶段。每个阶段的功耗各不相同。为了稳定性，机架必须配置为能够处理工作负载的峰值功耗，尽管实际能耗在相当长的时间内保持在该水平以下。

## NVIDIA DSX MaxLPS 动态功率分配如何工作？

[NVIDIA DSX MaxLPS](https://docs.nvidia.com/dsx#dsx-maxlps) 用动态功率分配取代静态功率配置，使用动态功率软件（**Dynamic Power Software, DPS**）在数据中心的固定功率预算内监控和优化功率利用率。DPS 目前处于开发者预览版，是一个综合功率管理系统，对从公用电力层级到机架、节点和 GPU 的数据中心拓扑进行建模。运维人员定义资源组、功率预算和策略，这些策略控制功率如何分配、约束和执行。

在这些边界内，DPS 持续比较分配的功率与实际消耗。当 GPU 或机架在其预留水平以下运行时，DPS 将该余量提供给同一管理组中的其他资源。站点功率总量保持不变：DPS 从可用功率中提取更多生产力。

DPS 运行一个持续控制循环，如图 2 所示。系统收集 GPU、机架和组级功率遥测数据，识别未使用的功率容量，在策略范围内重新分配功率，验证是否符合批准的组功率预算，并尽力响应功率事件或紧急策略。

![横向流程图展示功率感知 GPU 分配工作流程。收集 GPU、机架和组级功率遥测数据，识别在分配功率以下运行的资源，确定可以使用额外功率的位置。在策略范围内更新 GPU 功率限制和组分配，然后针对批准的功率预算进行验证。如果验证失败，调整分配并重复该过程。如果验证成功，系统尽力响应功率事件或紧急策略，维持数据中心合规性。](works/imgs/nvidia-dsx-maxlps/img-002-power-aware-nvidia-maxlps-gpu-allocation-workflo.webp)

图 2. 功率感知 MaxLPS GPU 分配工作流程

其价值来自于跨集群协调众多功率决策，而不是将每个机架视为一次性配置。当站点预算发生变化，或者电网、维护或紧急事件改变可用功率时，DPS 会在整个数据中心调整运行限制，而无需运维人员手动重新规划每个机架。

图 3 通过比较静态配置与 MaxLPS 动态配置的功率利用率来说明效率提升。静态配置造成 170 kW 功率闲置，而 MaxLPS 动态配置回收了这部分余量，在相同的 540 kW 站点功率预算内实现了额外一个机架的部署。

![并排对比图展示静态配置与 MaxLPS 动态功率配置的差异。静态配置一侧显示总预算为 540 kW，其中 170 kW 闲置，阻止了额外机架部署。MaxLPS 一侧显示相同的 540 kW 预算，消耗 475 kW，展示了回收的余量如何允许部署一个额外机架。](works/imgs/nvidia-dsx-maxlps/img-003-static-versus-dynamic-power-provisioning-ai-data.webp)

图 3. 静态功率配置与 MaxLPS 动态功率配置对比

[DSX Exchange](https://docs.nvidia.com/dsx-exchange/architecture) 是用于 AI 工厂运维的开源事件总线（目前处于开发者预览版）。它添加了一个 IT/OT 事件总线，将 DPS 和其他 DSX 服务连接到楼宇管理系统、电力监控系统、冷却基础设施、电网接口和计算调度器。MaxLPS 不需要 DSX Exchange 即可运行，但该集成暴露了诸如季节性冷却余量和设施功率事件等信号，DPS 可以据此采取行动。

## MaxLPS 先进每瓦性能技术

除了机架级功率调控，MaxLPS 还包括软件功能，优化每个 GPU 如何使用其已有的功率。

DSX MaxLPS 包括针对常见数据中心运行模式优化的工作负载配置功率方案（**Workload Profile Power Solutions, WPPS**），包括推理、训练、内存受限和计算受限配置。运维人员无需为每个作业调整功率、内存、频率和其他节点行为，而是应用经过验证的配置文件，使计算行为与工作负载保持一致。

应用性能与功率管理器（**Application Performance and Power Manager, APPM**）将选定的配置应用于参与的 GPU，而 [NVIDIA Dynamo](https://developer.nvidia.com/dynamo) 等软件可以进一步优化推理服务的跨机架性能和功率行为。其原则是 AI 工厂优化：对齐 GPU 配置、应用程序行为和服务拓扑，以提高集群范围的性能和每瓦输出。

推理提供了一个清晰的例子，因为最大化每瓦每秒 token 数可以将增益直接转化为可测量的工作负载吞吐量。相同的配置文件也适用于训练和后训练。

对于 [NVIDIA Vera Rubin NVL72 AI 工厂](https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/)，NVIDIA 预测 MaxLPS 结合数据中心功率规划，可以在相同功率预算内实现多达 40% 的 Rubin GPU 容量。结合 [NVIDIA GB200 NVL72](https://www.nvidia.com/en-us/data-center/gb200-nvl72/) 的实测结果，这些成果展示了动态功率管理如何提高 AI 工厂每兆瓦的生产力。

图 4 展示了使用代表性推理工作负载评估的 MaxLPS 结果：Vera Rubin NVL72 使用 DeepSeek-R1 进行测试，GB200 NVL72 使用 Kimi-K2.5 进行测试。在 GB200 NVL72 上，MaxLPS 将配置机架功率从 125 kW 降至 90 kW，在相同功率范围内实现 39% 更多机架，同时保持工作负载吞吐量不变。在 Vera Rubin NVL72 上，功率从 136 kW 降至 101 kW，实现 35% 更多机架。每瓦性能在 GB200 NVL72 上提高约 1.5 倍，在 Vera Rubin NVL72 上提高约 1.3-1.4 倍。

![两个面板对比了 NVIDIA GB200 NVL72（Kimi-K2.5 FP4）和 GB300 NVL72（DeepSeek-R1 FP4）上的 MaxP 与 MaxLPS。在 GB200 上，MaxP 将机架功率从 125 kW 降至 90 kW，在相似吞吐量下实现 39% 更多机架和 1.5 倍每瓦性能。在 GB300 上，功率从 136 kW 降至 101 kW，在相似吞吐量下实现 35% 更多机架和 1.3-1.4 倍每瓦性能。](works/imgs/nvidia-dsx-maxlps/img-004-nvidia-maxlps-inference-workload-validation.webp)

图 4. NVIDIA GB200 NVL72 和 GB300 NVL72 系统的代表性推理工作负载验证

## 如何为 MaxLPS 规划 AI 工厂站点规模

MaxLPS 基础设施设计从固定的设施总功率范围开始，向内推算以确定站点在 MaxLPS 运行点可以支持的 GPU 机架位置最大数量。它还为功率、冷却、空间和网络容量确立了长期基础设施目标。

第一天部署可以低于此基础设施限制。以训练或后训练为主的工作负载开始的站点可能在高于 MaxLPS 平均运行点的平均机架功率下运行。由于每个已部署机架消耗更多功率，在固定设施范围内最初可以部署的机架较少。

因此，MaxLPS 定义的是生命周期容量目标，而不是从一开始就部署所有机架的要求。随着工作负载组合在硬件生命周期内转向推理，平均机架功率可以下降到 MaxLPS 平均运行点，从而在不增加设施功率范围的情况下创造余量以部署额外的机架位置。

如图 5 所示，MaxLPS 规模规划从一开始就预期这种演变，通过选择 GPU 产品系列，将站点 PUE 目标设定为 45°C 直接液冷（**Direct Liquid Cooling, DLC**）入口运行，为 MaxLPS GPU 数量规划东西向网络（**east-west network**，机架间横向通信网络），并得出可部署的 GPU 机架位置总数。

![规模规划工作流程从固定的设施总功率开始，应用 PUE 和基础设施开销，为 MaxLPS GPU 数量规划网络，产生可部署的 GPU 机架位置数量。](works/imgs/nvidia-dsx-maxlps/img-005-sizing-ai-factory-nvidia-maxlps.webp)

图 5. 在固定功率范围内为 MaxLPS 规划 AI 工厂规模。流程从站点总功率到 PUE 调整后的 IT 功率，然后是网络扣减、GPU 机架位置数量和第一天部署决策

预期的第一天工作负载组合随后决定最初部署多少个位置。通过为完整的 MaxLPS 容量目标预先配置相关的空间、功率分配、冷却和网络容量，运维人员可以随着工作负载的演变增量添加 GPU 和机架，而无需后续的设施改造。

## 为什么 45°C 液冷很重要？

数据中心级别的软件功率调控是 MaxLPS 故事的最大部分，但不是全部系统。MaxLPS 还依赖于芯片、热管理和系统级的进步，使设施功率预算的更多部分能够到达计算基础设施。

[Vera Rubin NVL72 机架设计用于 45°C 液冷入口运行](https://blogs.nvidia.com/blog/liquid-cooling-ai-factories/)。更高温度的液体可能听起来违反直觉，但目标是在满足性能、可靠性和寿命要求的同时有效散热。更高的冷却液温度可以使设施更频繁地依赖自然冷却（**free cooling**），即使用室外空气或水以最少的机械制冷来排热。

根据气候和站点设计，这种方法可以减少对高能耗冷水机或高水耗绝热（蒸发）冷却器的依赖。冷水机在高温条件下和为了弹性仍然很重要，但仅在需要时使用它们可以降低整体冷却功率和年平均 PUE。

将冷却功率回收用于计算既是设施设计问题，也是运维问题。热排放系统是为最坏情况设计的，但许多站点在典型运行条件下需要的冷水机压缩机功率要少得多，尤其是当干冷却器可以处理更大部分负载时。如果电力分配、干冷却器和控制系统针对这种灵活性进行了规模规划，那么在最热时段为冷却预算的功率在一年中的大部分时间都可用于计算。

## 高效运行技术冷却系统循环

技术冷却系统（**Technology Cooling System, TCS**）循环是技术侧液体循环，在机架、冷板和冷却液分配单元（**Coolant Distribution Unit, CDU**）之间传递热量。它与更广泛的设施冷却循环协同工作，后者通过冷水机、干冷却器、冷却塔或其他站点设备排热。运行良好的 TCS 循环平衡三个约束：

- 调整冷却液流速以匹配 GPU 热需求，允许设施循环在热排放侧吸收变化
- 保持在设计的入口温度和热可靠性限制内
- 响应工作负载驱动的热事件而不造成不稳定

许多设施使用比例-积分-微分（**Proportional-Integral-Derivative, PID**）控制来管理 CDU 行为。PID 控制很常见且有用，但它是被动的——它仅在传感器报告偏差后才响应。大型 AI 工厂会产生快速、同步的热负载变化，因此运维人员通常运行循环温度低于必要水平以保留余量。

如上所述，保守的 PID 控制缓冲浪费了本可以支持计算的冷却功率。AI 智能体控制系统（包括 [Phaidra 的工作](https://www.phaidra.ai/blog/breakthrough-AI-driven-liquid-cooling-management)）使用功率遥测和学习的控制策略来预测热行为。具有 45°C 热效率的机架不需要智能体控制即可运行：硬件和设施设计定义了支持的热范围，智能体控制是在此基础上的优化。

图 6 展示了技术冷却循环与设施冷却循环的对比。TCS 循环将热量从 GPU 冷板传送到 CDU，然后将其传递到设施冷却循环。设施泵、冷水机、干冷却器、冷却塔或其他站点设备随后将热量排放到建筑物外。可选的监控和预测控制可以帮助优化效率。

![图表将技术冷却系统循环与设施冷却循环分开。在 TCS 循环中，冷却液从 GPU 冷板去除热量并将其传送到 CDU，然后返回机架。在 CDU 处，热量传递到设施循环，泵将其通过冷水机和干冷却器或冷却塔排放到建筑物外。](works/imgs/nvidia-dsx-maxlps/img-006-facility-cooling-loop-versus-technology-cooling-.webp)

图 6. 设施冷却循环与技术冷却系统循环对比

## 开始 NVIDIA DSX MaxLPS 验证

物理基础设施一旦建成就很难改变。无论是升级现有设施还是规划 NVIDIA Vera Rubin NVL72 站点，运维人员都应该在站点级别为 [NVIDIA DSX MaxLPS](https://docs.nvidia.com/dsx/maxlps) 进行改造或设计，即使不在第一天部署每个机架。这意味着在基础设施决策固定之前验证功率拓扑、冗余、冷却行为、遥测可用性、策略要求、网络容量、机架位置可选性以及空间或公用设施约束。

对于评估软件路径的团队，[NVIDIA 动态功率软件文档](https://docs.nvidia.com/datacenter/dps/versions/0.8/)和 [NVL72 推理功率试点](https://docs.nvidia.com/datacenter/dps/versions/0.8/guides/runbooks/maxlps-simple-mode-pilot/)提供了一个起点。范围明确的验证使用代表性工作负载比较未管理的静态基线与 MaxLPS 管理的运行，跟踪吞吐量、延迟、服务错误率、功耗、利用率和策略合规性。结果显示运维人员在准备 Vera Rubin NVL72 时何时以及以多快的速度进行扩展。

设施团队应该尽早与 NVIDIA 合作，在基础设施固定之前验证 45°C 入口运行的站点热设计、MaxLPS 机架位置可选性和功率分配灵活性。站点级设计决策应该尽早做出，不依赖于软件验证。软件测试可以并行进行或在后期阶段进行。

要将固定功率转化为更多 AI 输出，功率受限的 AI 工厂需要新的运营模式。静态机架配置使得实际工作负载本可以转化为有用 AI 输出的功率闲置。NVIDIA DSX MaxLPS 从三个方面解决这一问题：解锁闲置机架容量的动态功率分配软件、提高每瓦输出的每瓦性能技术，以及在保留部署更多计算的物理可选性的同时减少冷却开销的 45°C 热和设施设计。对于规划 Vera Rubin NVL72 部署的运维人员，MaxLPS 提供了一条在固定功率预算内配置多达 40% 更多 Rubin GPU 容量的路径。

要开始，请阅读 [MaxLPS 概述](https://docs.nvidia.com/dsx/maxlps)，探索 [NVIDIA 动态功率软件文档](https://docs.nvidia.com/datacenter/dps/versions/0.8/)和 [NVL72 推理功率试点](https://docs.nvidia.com/datacenter/dps/versions/0.8/guides/runbooks/maxlps-simple-mode-pilot/)。尽早与 NVIDIA 合作以验证 45°C 热设计、机架位置可选性和站点级 MaxLPS 就绪性。
