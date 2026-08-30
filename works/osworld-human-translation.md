---
sourceTitle: "OSWorld-Human: Benchmarking the Efficiency of Computer-Use Agents"
sourceUrl: "https://arxiv.org/abs/2506.16042"
sourceUrlFull: "https://arxiv.org/html/2506.16042v2"
authors: "Reyna Abhyankar, Qi Qi, Yiying Zhang"
publishDate: "2026-05-18"
arxivId: "2506.16042"
sourceFigureCount: 2
pipelineRunId: "20260830-140140"
pipelineSource: "translate/20260830-140140/translations/osworld-human/05-revision.md"
title: "OSWorld-Human: 计算机使用代理效率基准测试"
language: "zh-CN"
translationStatus: "完整翻译完成，refined模式，2个翻译块"
subjects: "cs.AI, cs.LG, cs.OS"
---
# 1 引言

OSWorld-Human: 计算机使用代理效率基准测试

Reyna Abhyankar  <sup>*</sup> <sup>1</sup> Qi Qi  <sup>*</sup> <sup>1</sup> Yiying Zhang  <sup>1</sup> <sup>2</sup>

<sup>†</sup>

###### 摘要

生成式AI正被用于解决涉及桌面应用程序的各种计算机使用任务。最先进的系统仅专注于提高领先基准测试上的准确性。然而，这些系统由于极高的端到端延迟（例如数十分钟）而实际上无法使用，而这些任务通常只需要人类几分钟就能完成。为了理解这背后的原因并指导计算机代理的未来发展，我们对计算机使用代理在OSWorld上的时序性能进行了首次研究，OSWorld是计算机使用AI领域的旗舰基准测试。我们发现，用于规划、反思和判断的大模型调用占大部分总体延迟，并且随着代理使用更多步骤来完成任务，每个后续步骤可能比任务开始时的步骤长3倍。然后，我们构建了OSWorld-Human，这是原始OSWorld数据集的手动标注版本，包含每个任务的人类确定的轨迹。我们在OSWorld-Human上评估了16个代理的效率，发现即使是最好的代理也比必要步数多2.7-4.3倍。

## 1 引言

计算机使用代理（Computer-Use Agent, CUA）旨在自主控制计算机系统，具有彻底改变生产力和可访问性的潜力。随着生成式AI（gen-AI）模型变得越来越强大，这些代理的能力大幅提升，现在能够在广泛的计算机应用程序中执行复杂的多步骤任务。生成式AI模型，特别是基于Transformer的大语言模型（LLM）[^28]和视觉语言模型（VLM）[^5]，提供了核心的推理和感知能力，使代理能够理解指令、解释屏幕内容、规划动作，并通过键盘和鼠标输入执行它们。著名的例子包括商业产品，如OpenAI的Operator[^18]、Anthropic的Claude Computer Use[^2]、Google的Project Mariner[^6]，以及开源项目，如ByteDance的UI-TARS[^23]、Agent S2[^1]、GTA1[^33]、InfantAgent[^7]和Jedi[^31]。

尽管这些代理在复杂基准测试的准确性方面显示出令人印象深刻的进步，但一个关键的瓶颈依然存在：请求延迟。我们对现实世界计算机任务的评估表明，计算机使用代理可能需要数十分钟才能完成一项任务，这与人类专家可能只需要几分钟完成同一任务形成鲜明对比。例如，将文档中两段的行距更改为双倍行距，计算机使用代理需要12分钟。然而，对于具有入门级的计算机使用经验的人类用户来说，这项任务应该不到30秒。这种差距限制了这些代理的实际适用性，特别是在交互式或时间敏感的场景中，这阻碍了它们集成到实时工作流程中。

先前的研究主要集中在提高计算机使用代理的准确性和通用性，旨在增加它们能够成功完成的任务百分比。尽管实现高准确性总是有价值的，但这些代理的时序效率对于实际部署和用户体验同样至关重要。

本文首次进行深入研究，分析计算机使用代理的延迟影响。具体来说，我们调查了最先进的代理在OS-World基准测试[^32]上的性能，这是一个现实的基准测试，旨在评估多模态代理在真实计算机环境（Ubuntu、Windows、MacOS）中跨9个应用程序（Chromium[^24]、GIMP[^26]、LibreOffice Suite[^25]、OS、Thunderbird[^15]、VLC[^24]和Visual Studio Code[^14]）的369个任务的表现，通过图形用户界面（GUI）和命令行界面（CLI）进行评估。

为了了解代理执行中延迟的来源，我们使用Agent S2[^1]和GTA1[^33]框架（两个流行且领先的开源计算机使用代理）对39个具有代表性的OS-World任务的代理轨迹进行了详细的步骤分解分析。我们对S2和GTA1所采取的步骤进行了分析，包括信息检索、步骤规划、步骤定位（grounding）（例如查找坐标）、采取动作（例如鼠标点击、文本输入、键盘快捷键）、截图、判断和反思。我们发现，对于S2和GTA1，规划步骤占总任务延迟的一半以上，有时接近75%。判断（GTA1）和反思（S2）步骤是第二大时间消耗，分别占总任务时间的22.5%和33.6%。此外，这些步骤的延迟随着代理采取更多步骤来完成任务而增长。

为了理解影响计算机使用代理效率的其他因素，我们对GTA1进行了令牌、失败和成本分析。我们发现23%的错误是由于视觉定位不佳，导致代理在单个任务上多执行多达30个额外步骤。

总体而言，我们的研究结果提出了三种有前景的加速计算机代理执行的方法：（1）减少规划、判断和反思调用的延迟，（2）最小化任务的步骤数量，（3）改进定位或回退机制。

基于这一洞察，我们构建了OSWorld-Human，这是一个为所有369个OSWorld任务手动构建的人类轨迹集合。对于每个任务，我们基于经过验证的真实来源，精心标注了成功完成任务所需的最少人类感知步骤。此外，我们检查了可以从相同视觉观察（截图）中正确执行的动作。了解哪些动作可以"分组"在一起，意味着对它们来说单个规划、判断和反思步骤可能是足够的，这使得未来的计算机使用代理系统可以使用更少的LLM调用并实现更快的请求延迟。

我们进一步提出了一个新的基于效率的指标，加权效率分数（Weighted Efficiency Score, WES），它以不同的方式惩罚成功和失败任务的低效轨迹。我们应用这个框架来分析16个流行计算机使用代理的公开发布轨迹，与OSWorld-Human中基于单个和分组的手动步骤轨迹进行对比。在OS-World排行榜上拥有公开发布轨迹的表现最好的代理达到了41.4%的成功率，但在WES上仅为15.6%。我们使用OSWorld-Human的分析表明，领先的代理仍然比完成任务所需的步骤多2.7倍至4.3倍。这种显著的差异突出了对更高效和实用的代理的需求。

总之，我们的工作做出了六项关键贡献：

- 首次使用两个领先的计算机使用代理和OSWorld基准测试对计算机使用代理的时序性能进行系统研究。
- 以逐步方式对令牌计数、成本、观察类型和失败进行详细分析。
- 识别出基于LLM的规划、反思和判断步骤是计算机使用代理请求延迟的关键瓶颈。
- 构建OSWorld-Human基准测试，这是一个手动策划和交叉验证的基准测试，包含所有369个OSWorld任务的最优轨迹。
- 提出分组动作以减少LLM调用，以及对所有OSWorld任务进行人工检查的动作分组轨迹。
- 新的效率指标和对16个最先进代理的全面评估，表明即使是最好的系统也需要比人类轨迹显著更多的步骤。

这些贡献共同建立了第一个用于基准测试、分析和改进计算机使用代理时序效率的统一框架。

OSWorld-Human可在以下网址获得：[https://github.com/WukLab/osworld-human](https://github.com/WukLab/osworld-human)。

## 2 背景与动机

能够代表人类用户操作计算机系统的自主代理代表了AI研究的一个重要前沿领域。这些计算机使用代理（CUA）旨在弥合高级自然语言指令和低级计算机交互之间的差距，提供自动化复杂数字工作流程和增强可访问性的潜力。本节提供了关于计算机使用代理、它们的常见技术方法以及激发我们工作的延迟挑战的背景。

### 2.1 计算机使用代理（CUA）

计算机使用代理是设计用于感知和与数字环境交互的AI系统，例如操作系统、网络浏览器和应用程序，就像人类用户一样。它们的主要目标是通过标准界面控制计算机来执行任务，通常模拟键盘输入和鼠标动作。计算机使用代理可以通过自动化重复或繁琐的数字任务来提高生产力，使人类用户能够从事更具创造性或战略性的工作。对于残疾人士，计算机使用代理通过允许通过自然语言或其他模态进行交互，提供了增强计算机可访问性的潜在途径。此外，它们作为评估AI系统在复杂、开放式环境中的通用能力的挑战性基准测试。

强大的大语言模型（LLM）和视觉语言模型（VLM）的兴起，如GPT-4V[^17]、Qwen-VL[^4]、Llama-3[^12]和Gemini[^22]，显著提升了计算机使用代理的能力。几个著名的研究项目和新兴产品展示了这一领域的进展。OpenAI的Computer-Using Agent[^19]是一个值得注意的例子，它利用GPT-4o[^16]等模型的视觉能力来解释原始截图以与计算机交互。同样，Anthropic探索了计算机使用能力，使Claude[^2]等模型能够通过定义的工具和代理循环与计算机界面交互[^3]。其他研究专注于改进感知和动作空间，例如Aguvis[^10]，它探索了跨平台GUI代理的纯视觉框架，OmniParser[^11]，它通过结构化屏幕解析改进视觉定位，以及UI-TARS[^23]，这是一个用于定位任务的微调VLM。GTA1[^33]实现了并行推出和判断器以增加生成有效动作的可能性。像Agent S2[^1]和InfantAgent[^7]这样的代理系统利用检索和基于模型的方法的组合来增强计算机使用。

### 2.2 常见的CUA方法

有效的计算机使用代理依赖于用于感知环境和在其中行动的复杂技术。

感知通常通过三种主要模态实现：计算机截图，为模型提供当前状态的直接视觉表示；可访问性树（accessibility tree, A11y tree），这是UI元素的结构化表示，包括它们的角色、名称、值和层次关系的信息，包括不可见元素；以及标记集（Set-of-Marks, SoM）[^9]，它在截图中的交互式UI元素上叠加唯一标识符（标记），并将这些标记发送给模型进行预测。

动作空间定义了代理可以执行的操作集合。对于计算机使用代理，这通常涉及模拟基本的人类交互，如鼠标移动、点击（在特定坐标和频率）、滚动和键盘输入。

计算机使用代理架构通常在规划和推理循环中结合感知和动作生成，通常由基础和微调的LLM/VLM驱动，使用Chain-of-Thought[^30]或ReAct[^34]等技术来分解任务、观察结果和纠正错误。

### 2.3 CUA延迟挑战

为了使计算机使用代理无缝集成到人类工作流程中，并对交互式任务有用，它们的响应时间需要接近人类水平，特别是在时间敏感的场景中，例如快速内容编辑、响应频繁的视觉调整和应用程序执行。

由于几个固有因素，减少计算机使用代理延迟具有挑战性。首先，大多数计算机任务，因此代理轨迹，涉及一系列离散步骤。总延迟在所有这些步骤中累积，包括每个步骤的感知、推理和动作执行。其次，计算机使用代理严重依赖LLM和VLM。这些模型在每个步骤的规划、判断和反思时被调用，它们通常涉及长提示词，进一步增加了它们的计算时间。第三，与通常遵循直接、高效路径的人类专家不同，计算机使用代理可能进行试错、探索界面的无关部分、花费大量时间从错误中恢复，或执行正确但效率较低的动作序列，所有这些都会增加显著的延迟。

在解决延迟低效问题之前，基础步骤是充分了解低效来自哪里以及它们对不同计算机使用任务的严重程度。不幸的是，据我们所知，目前没有现有工作正确研究了计算机使用代理的延迟方面。这项工作直接调查了步骤在广泛应用程序中对计算机使用代理轨迹的影响，提供了基于人类的黄金标准，并直接识别了计算机使用代理的低效来源。

## 3 首次CUA延迟研究

图1：Agent S2（顶行）和GTA1（底行）成功完成的OS任务的时间线视图。

为了理解计算机使用代理的瓶颈，我们研究了Agent S2[^1]和GTA1[^33]的性能，这两个是OSWorld排行榜[^32]上领先的开源系统。应该注意的是，我们的分析是在其继任者Agent S3发布之前进行的。

方法。我们使用Agent S2的默认值，允许它为每个任务执行最多50个步骤。对于GTA1，这个值是100个步骤。原始S2论文对GPT-4o和Claude-3.7作为规划、反思和检索的基础模型进行了评估。在本研究中，我们使用GPT-4.1[^20]作为S2的规划器、反思和检索模型。对于GTA1，我们按照其论文中的描述，使用o3[^21]作为规划器和判断器。对于定位，我们分别为S2和GTA1使用UI-TARS-7B-DPO[^23]和GTA1-7B[^33]。定位模型使用SGLang[^35]（一个最先进的推理引擎）托管在单个NVIDIA A6000 GPU上。我们利用OSWorld提供的39个任务子集，即整个基准测试的10%。然后，我们在每个任务上运行Agent S2和GTA1，并收集详细的时间和令牌跟踪。

S2背景。在每个任务开始时，S2代理执行一次性检索步骤。在此阶段，代理调用大语言模型（LLM）从本地数据库中检索最相似的叙述或先前任务经验，如果提供了search_engine，还会从网络检索外部知识。检索到的信息被纳入初始提示词以形成高级任务计划。在此初始化之后，S2通过迭代的感知-规划-执行循环进行。在每个步骤，代理首先捕获当前环境的截图（非LLM）。然后它调用规划器模型（LLM）基于截图和累积的任务历史生成每步计划。接下来，定位模型（一个较小的视觉模型）将这个文本计划转换为具体的屏幕坐标，之后代理直接在环境中执行相应的动作（鼠标点击、文本输入或按键）（非LLM）。执行后，代理调用反思模型（LLM）分析生成的截图并确定先前的动作是否达到了预期效果，为下一个规划步骤提供信息。这个过程重复直到任务完成、被视为不可行或达到最大步骤限制。总体而言，S2涉及三个主要的基于LLM的操作——检索（一次）、规划（每步）和反思（每步）——而定位和执行由较小的模型或直接系统动作处理。

GTA1背景。相比之下，GTA1省略了初始检索阶段，依赖于并行规划和判断机制。在每个步骤，代理首先捕获当前截图（非LLM），然后通过并行调用将其发送到规划器模型（LLM），产生多个候选动作。然后，这些候选计划由判断器模型（LLM）评估和聚合，该模型选择要执行的单个动作。所选动作被传递给定位模型（一个较小的视觉语言模型），该模型将其转换为精确坐标，生成的动作直接在环境中执行（非LLM），为下一次迭代产生新的截图。GTA1不包括反思阶段；相反，它依靠其重复的判断机制随着时间的推移隐式纠正次优计划。循环继续直到任务完成、失败或达到预定义的步骤限制。因此，GTA1中主要的LLM调用发生在并行规划和判断阶段，而定位和执行保持轻量级操作。

### 3.1 任务延迟分析

图2：Agent S2（顶行）和GTA1（底行）不同类型LLM调用的提示词令牌数、生成令牌数和延迟的比较。

图1展示了S2和GTA1如何在OS域中完成任务的时间线视图。具体来说，任务是使用给定的用户名和密码创建一个SSH用户，该用户只允许访问特定文件夹。顶行显示S2在50个步骤中完成了这项任务，这是允许的最大步骤数。规划、反思和检索都利用了大型基础模型（在本例中为GPT-4.1）。从图中可以看出，每步规划和反思占据了超过40分钟的端到端延迟的大部分。底行显示了GTA1在同一任务上的时间线分解，遵循规划、判断、定位和执行的工作流程。与Agent S2类似，GTA1在54个步骤中成功完成了这项任务，而端到端延迟几乎是Agent S2的两倍。GTA1的并行推出规划阶段和随后的重复判断阶段是其持续时间延长的主要原因。

表1：按代理分组的执行特定子任务所花费时间的平均百分比分解。

| Agent | Screenshot | Action | Planning | Judging | Reflection | Retrieval | Grounding |
| --- | --- | --- | --- | --- | --- | --- | --- |
| GTA1 | $0.36\pm 0.35$ % | $0.7\pm 0.36$ % | $74.59\pm 2.55$ % | $22.53\pm 2.85$ % | \- | \- | $1.82\pm 0.84$ % |
| S2 | $1.72\pm 0.73$ % | $1.61\pm 0.35$ % | $53.47\pm 3.18$ % | \- | $33.56\pm 7.77\%$ | $3.08\pm 2.14\%$ | $3.91\pm 0.83$ % |

我们进一步在表1中按应用程序分解每个阶段花费的平均时间。对于Agent S2，规划和反思占总任务延迟的76%至96%。这些任务涉及通常具有长上下文（数千个令牌）的LLM/VLM调用，解释了它们的长延迟。规划总体上比反思花费更多时间，因为规划在每个步骤和子任务完成后都会进行，而反思只在每个步骤进行。检索占总延迟的0.7%至8.9%。虽然检索确实利用了大模型，但它只在任务开始时发生一次，这意味着它的开销是恒定的。同时，定位调用的是一个小得多的模型，并使用流行且高效的推理引擎SGLang[^35]提供服务。定位模型的吞吐量取决于模型的大小、GPU的性能和服务引擎。

GTA1表现出类似的现象，规划和判断占总任务延迟的91-96%。规划器模型保留了在动作空间内未生成有效计划时重试3次的能力。同时，截图和动作执行对两个代理来说都是最不密集的，因为它们都不需要像大模型那样的大量GPU资源。很明显，生成式AI模型调用主导了任务的延迟，因此我们进行了更彻底的逐步分解。

### 3.2 模型调用分析

![Refer to caption](imgs/img-001-combined_step_cdf_latency_prompt_tokens.png)

图3：单个步骤的延迟和提示词令牌数的概率分布。

![Refer to caption](imgs/img-002-combined_step_cdf_latency_s_prompt_tokens_GTA1.png)

图4：单个步骤的延迟和提示词令牌数的概率分布（GTA1）。

上述延迟分析表明，大模型调用是任务端到端延迟的主要贡献。为了理解计算机使用代理中的LLM/VLM调用，我们在Agent S2的每个任务轨迹的不同步骤对它们进行分析。图3和图4分别显示了Agent S2和GTA1在我们所有39个任务子集中的调用延迟和提示词令牌数分布。每条线表示五个连续步骤的平均值（Agent S2的50个最大步骤总共有十条线，GTA1的100个最大步骤总共有十条线）。在每个图中，当进入后续步骤时，大模型调用需要更长的时间并具有更长的提示词。这是由于大多数计算机使用代理的提示词机制：在每个步骤，发送给LLM的提示词包括所有先前步骤的历史。例如，如果代理在步骤10，提示词将包括步骤1-9的截图，以及规划细节和反思反馈。由于双倍的步骤限制和并行规划调用，GTA1以更大的提示词令牌数范围（高28.5%）和每步更高延迟为代价，实现了更高的整体准确性。

我们进一步研究了不同类型LLM调用（Agent S2的规划、反思、检索和定位；GTA1的规划、判断和定位）之间的比较。图2在CDF中绘制了每种类型LLM调用的提示词令牌数、生成令牌数和延迟的分布。上行显示在Agent S2中，定位保持恒定且较小的提示词和输出令牌数，因为它只接收单个截图，而不是发送给规划、反思和检索模型的整个历史。此外，定位模型的输出是一组坐标，在这个框架中始终固定为12个令牌。底行绘制了GTA1的相同指标，显示出类似的模式，但由于GTA1在每个步骤的并行规划和多次判断尝试，其分布更加平滑。

规划、反思和判断的延迟由于大量的提示词令牌数而由LLM推理的预填充阶段主导。然而，检索不将截图作为输入，因为它发生在任务开始时。相反，LLM只处理从数据库检索的相关文档和用户的问题。因此，它具有稳定且相对较小的提示词令牌数。相反，它的延迟由解码阶段主导，因为模型的任务是将文档集成到执行计划中。由于检索只发生一次，它对任务端到端延迟的总体贡献是最小的。

### 3.3 观察类型

除了研究LLM调用行为外，我们还研究了不同的感知方法，特别是截图、可访问性树（A11y tree）和标记集（SoM）[^9]（§2.2），如何影响任务延迟。我们选择Agent S2进行此分析，因为它对所有三种模态都提供了全面支持，这在所有计算机使用代理中并不常见（例如，GTA1仅使用截图）。

图5：每个应用程序的端到端任务延迟。虚线框表示仅截图的延迟，而彩色条显示包含可访问性树时的分解。

我们对每个应用程序（不包括多应用工作流程）采样了一个任务，并在图5中用10k令牌的A11y tree截断绘制了任务延迟。标记集不会从标记截图中产生显著的开销，因此在图5中被省略。总的来说，包含A11y tree会大大增加每个任务的延迟，原因有两个，尽管这种效果因应用程序而异。首先，生成树本身需要时间，并且取决于当前窗口中存在的元素，包括隐藏和可见元素。这可能需要3秒到26秒不等。具有更多元素的应用程序，例如LibreOffice套件[^25]，从生成树中产生更高的延迟。其他应用程序，如GIMP[^26]，可能会从利用树中受益，以更快地完成任务。其次，令牌化的树包含在每个提示词中，每步可能有数千个额外令牌。这可能会显著影响具有更长轨迹的任务。

表2：每种观察类型的每个应用程序的采样任务的步骤数。粗体突出显示该应用程序任务的最少步骤数。

| Application | SS | SS+A11y | SS+A11y+SoM |
| --- | --- | --- | --- |
| OS | 8 | 5 | 5 |
| Thunderbird | 14 | 20 | 8 |
| VS Code | 9 | 13 | 16 |
| LibreOffice Writer | 21 | 50 | 16 |
| VLC | 3 | 3 | 2 |
| GIMP | 49 | 17 | 12 |
| LibreOffice Impress | 32 | 50 | 50 |
| Chrome | 11 | 8 | 17 |
| LibreOffice Calc | 14 | 50 | 10 |

我们还在表2中显示了每种观察类型的每个任务所采取的步骤数。向截图（SS）添加A11y tree会增加大多数应用程序的步骤数。视觉丰富的应用程序（如LibreOffice Suite[^25]）会看到特别高的增长，因为对于这样的应用程序，树可能包含数千个节点。添加A11y tree会减少OS、GIMP[^26]和Chrome[^24]的步骤数，因为应用程序包含的不同视觉元素较少，或者树帮助计算机使用代理更快地完成任务。除了A11y tree之外添加标记集会总体降低步骤数，并在LibreOffice Writer、VLC[^29]、Thunderbird[^15]和GIMP中实现最少的步骤数。然而，它在Visual Studio Code[^14]和Chrome[^24]中使用了更多步骤，而标记集在LibreOffice Impress中与SS+A11y结果并列最高步骤数。这可能是任务相关的，而不是应用程序相关的。总体而言，标记的截图包含对模型使用更少步骤完成任务有用的信息。

### 3.4 详细的成本和故障分析

虽然第3.1节表明Agent S2和GTA1具有相似的整体结构，即LLM调用是主要的延迟瓶颈，但GTA1的架构更为复杂。它使用并行规划推演和后续的判断步骤，计算密集且成本高昂，旨在提高计划质量。这种复杂性使其成为深入研究复合低效问题的更显著案例。因此，我们将详细的成本和故障分析重点放在GTA1上，因为它代表了最先进的CUA系统中面临挑战的上限。

**成本分析** GTA1进行多次规划模型调用以提高计划质量。尽管有效，但缺点是美元成本增加。为了理解这种权衡，我们对GTA1进行了成本分析。对于GTA1，其规划器由两个阶段组成：规划和判断。表3显示了不同步骤的总成本和提示词数量分解（涵盖所有39个任务）。平均而言，一个任务的成本为2.43美元，其中规划、判断和定位分别占87%、13%和不到1%。规划的成本是判断的6倍以上，因为在每个规划步骤中，GTA1会对o3进行4次并行调用。如果任何调用未能生成有效计划，它们会重试该调用最多3次。因此，对于每次判断调用，可能会有4到12次规划调用。图6显示了步骤上的累积成本增长。二次方增长导致规划和判断模型与定位模型之间的成本差异巨大。

表3：不同类型LLM调用的成本分析。单价使用TogetherAI的计费[^27]

| 模型 | 提示词令牌数 | 提示词价格 | 提示词成本 | 生成令牌数 | 生成价格 | 生成成本 |
| --- | --- | --- | --- | --- | --- | --- |
| Planning (o3) | 87.34 $\times 10^{6}$ | $2 per mil | $174.69 | 10.29 $\times 10^{6}$ | $8 per mil | $82.35 |
| Judging (o3) | 17.94 $\times 10^{6}$ | $2 per mil | $35.89 | 1.59 $\times 10^{6}$ | $8 per mil | $12.76 |
| Grounding (GTA1-7B) | 3.77 $\times 10^{6}$ | $0.30 per mil | $1.13 | 0.02 $\times 10^{6}$ | $0.30 per mil | $0.006 |

图6：GTA1在VS Code任务上的累积和每步成本。

**故障分析** 具体对于GTA1，定位模型无法有效定位执行动作的坐标，这导致相同生成计划需要数十个额外步骤。例如，在Visual Studio Code中打开文件夹的单个动作需要100步才失败；虽然规划器生成了正确的动作（"点击蓝色'打开'按钮"），但定位模型无法生成精确的坐标。这导致代理重复相同的步骤，占所有规划步骤的10%。事实上，GTA1所有故障中有23%表现出这种重复行为，即规划步骤是正确的，但定位模型生成了错误的坐标。也没有有效的回退机制。当采取错误步骤时，规划模型需要几个额外步骤才能意识到走错了路。它不会直接跳回到最后一个正确的步骤，而是尝试执行新动作以返回到之前的状态。

例如，Chrome任务bb5e4c0d要求代理"将Bing设置为默认搜索引擎"。代理因达到100步限制而失败。有10个循环总共浪费了72个步骤。最严重的是从步骤23到41的循环。规划器正确地打算"在设置中点击搜索引擎列表并滚动查找Bing"，但定位模型重复输出锁定在标签栏周围的坐标，而不是设置面板。规划器在连续步骤中的反思反复指出"仍然显示相同的引擎"，但定位模型从未纠正。经过18个这样的步骤后，规划器放弃了其意图。这个循环花费了8.47美元和27分钟的实际耗时。

我们进一步分析了超过50步失败的任务。为了检测代理是否因定位错误而陷入循环，我们要求步骤$i$必须与步骤$i+1$至少共享以下2个标准：规划器生成的文本相似性、动作文本相似性、50像素内的坐标聚类以及截图感知哈希在5%像素内的匹配。基于这些标准，我们检测到66%的步骤因代理陷入定位错误导致的循环而浪费。此外，代理仅在54%的情况下恢复；在其他情况下，它要么完全放弃其方法（37%），要么达到步骤限制（9%）。

当根据定位故障导致的步骤调整表1时，我们看到规划从75%降至67%，判断从23%降至21%，定位从2%上升至12%。

### 3.5 研究的普遍性

虽然我们的研究重点是Agent S2和GTA1，但其影响超越了单个代理。这是因为这两个代理共享相同的通用框架，并且代表了其他代理系统。在每个步骤中，Agent S2和GTA1调用一系列模型，将观察作为提示的一部分，以输出步骤的最终动作。虽然确切的模型调用和提示可能不同，但这种模式在其他CUA系统中很常见。例如，InfantAgent[^7]是截至2025年5月OSWorld排行榜上的前5名解决方案，使用相同的框架：它调用推理并利用之前的历史来输出一组动作。然后，它执行评估（即判断）和总结（即反思），然后开始下一步。另一个系统Jedi[^31]也使用两个模型：一个用于规划的大型模型（例如GPT-4o）和一个用于定位的微调小型模型，同时遵循相同的迭代模式。

使用代理系统的一个更直接的替代方案是对微调模型进行单次调用，例如UI-TARS-1.5[^23]。这项研究仍然适用于调用单个模型，原因有两个。首先，"观察-调用-动作"的框架保持不变。因此，对大型模型的单次调用的行为可以类似于部署多个小型模型的代理系统，无论是在延迟还是消耗的令牌数方面。其次，总体趋势是在这些设置中朝着代理系统发展，因为它们的性能更优。当Claude 3.7于2025年2月发布时，它以28%的成功率使用100步占据了OSWorld排行榜的榜首。三周后，带有Claude 3.7的Agent S2以仅50步34.5%的分数超越了原始模型。

## 4 OSWorld-Human

基于我们研究中的发现，我们构建了OSWorld-Human，这是OSWorld的手动标注版本，列出了成功完成任务所需的最少人类感知步骤。我们现在描述OSWorld-Human的构建。

表4：按应用程序分类的每个轨迹的平均步骤数

| 应用程序 | 单动作 | 分组动作 |
| --- | --- | --- |
| OS | 3.9 | 2.0 |
| Thunderbird | 6.7 | 3.8 |
| VS Code | 3.6 | 2.0 |
| LibreOffice Writer | 7.5 | 3.2 |
| VLC | 5.1 | 3.7 |
| GIMP | 2.8 | 2.0 |
| LibreOffice Impress | 7.8 | 4.0 |
| Chrome | 5.8 | 4.3 |
| LibreOffice Calc | 13.2 | 4.5 |

### 4.1 人类轨迹构建

为了构建OSWorld-Human，我们首先寻找、执行和验证所有OSWorld任务的真值轨迹（即步骤）。在原始OSWorld基准测试中，大多数任务包含一个"来源"，详细说明解决任务的具体真值轨迹。例如，用户可能在在线论坛中询问有关编辑浏览器设置的问题。论坛中给出的回答提供了完成任务所需的一组动作。我们手动将来源给出的步骤映射到OSWorld中定义的动作空间，并在虚拟环境中验证其成功。我们避免列出确切的坐标，因为这些可能在不同环境中变化。

对于没有列出来源或来源模糊的任务，我们手动识别必要的步骤，并与原始基准测试的基准真值进行比较（例如，OSWorld为所有LibreOffice任务提供了黄金文件）。对于除OS之外的所有应用程序，我们避免使用任何程序化方法（除非来源中提到）来解决任务（例如，使用LibreOffice脚本语言修改给定的电子表格），因为这超出了典型用户可以做的事情的预期。但是，我们确实利用应用程序特定的信息，例如键盘快捷键，因为典型用户可能熟悉它们。

该数据集由两名计算机科学研究生使用两轮构建。然后，每个学生交叉验证另一个学生的结果以达成共识。最终数据集通过在OSWorld虚拟机设置中手动执行动作并为每个任务获得成功的评估分数来验证。OSWorld-Human包含与原始OSWorld相同数量的示例（369个）。

### 4.2 动作分组

在检查完成OSWorld任务所采取的基准真值动作时，我们发现多个动作通常可以连续执行，而无需在中间进行任何观察或预测的变化。例如，以下步骤可以连续执行，无需更详细的规划：点击文本字段、输入文本并按下<enter>。这意味着CUA系统可以潜在地对一组动作执行一次观察和模型调用，从而减少步骤数量和整体任务延迟。

为了提供对这一特性的洞察，我们为OSWorld-Human中的每个任务构建了单动作轨迹和分组动作轨迹。单动作轨迹列出完成任务所需的所有动作。分组动作轨迹由可以从相同视觉观察中正确执行的动作组组成。例如，动作列表可能包括点击单元格、输入公式和填充列。这些动作可以组合在一起，因为所有动作所需的UI元素（和坐标）都存在于单个截图中。分组动作轨迹包含的步骤数严格少于或等于单动作轨迹。

表4总结了我们对单动作和分组动作轨迹的构建。对于分组动作轨迹，我们将每个组计为一个步骤，而单动作轨迹每个动作使用一个步骤。总体而言，所有应用程序都受益于分组；步骤总数和因此大型模型调用次数都减少了。对于动作经常触发新窗口、弹出窗口或其他显著UI变化的应用程序，单动作和分组动作轨迹之间的差异较小。另一方面，在同一页面或工作表上操作的应用程序，例如LibreOffice Writer或LibreOffice Calc，干扰要小得多。

## 5 评估

表5：最先进CUA在OSWorld-Human上使用单动作和分组动作轨迹的性能

| 观察方式 | 基线（最大步骤数） | 原始成功率(%) | 单动作WES(%) | 分组动作WES(%) |
| --- | --- | --- | --- | --- |
| Screenshot (SS) | UI-TARS-1.5 (100) | 40.3 | 14.4 | 9.1 |
|  | Agent S2 w/ Gemini 2.5 (50) | 41.4 | 15.6 | 9.6 |
|  | InfantAgent (50) | 35.0 | 8.4 | 5.3 |
|  | Agent S2 w/ Claude 3.7 (50) | 34.5 | 6.6 | 4.4 |
|  | UI-TARS-1.5 7B (100) | 26.5 | 6.6 | 4.3 |
|  | UI-TARS-72B-DPO (50) | 23.7 | 11.0 | 7.4 |
| A11y Tree | GPT-4 (15) | 11.7 | 5.0 | 3.5 |
|  | GPT-4o (15) | 10.6 | 4.3 | 2.8 |
|  | Qwen-Max (15) | 6.3 | 2.6 | 1.5 |
|  | Gemini-Pro-1.5 (15) | 4.5 | 1.3 | 0.9 |
|  | Llama-3-70B (15) | 1.3 | 0.1 | 0.1 |
| SS + A11y Tree | GPT-4V (15) | 11.4 | 4.0 | 2.7 |
|  | GPT-4o (15) | 10.9 | 8.5 | 5.8 |
|  | Gemini-Pro-1.5 (15) | 4.6 | 0.8 | 0.5 |
| Set-of-Mark | GPT-4V (15) | 11.5 | 3.6 | 2.4 |
|  | Gemini-Pro Vision (15) | 0.8 | 0.1 | 0.1 |

本节介绍我们的指标以及对截至撰写本文时OSWorld排行榜上发布轨迹的16个领先CUA的评估，该评估在OSWorld-Human中的所有369个示例上进行。

### 5.1 加权效率分数

由于OSWorld-Human的目标是评估CUA系统的时序性能，我们希望通过测量代理与基准真值人类轨迹相比的表现来近似端到端延迟。一种简单的测量方法是将所有可能轨迹中的最小预期人类执行步骤数（$t_{human}$）与任务的实际代理生成步骤数（$t_{agent}$）进行比较。但是，仅关注效率会使以较少步骤失败任务的代理优于以更多步骤成功的代理。

为了解决这个问题，我们提出了一个用于评估CUA的新指标：加权效率分数（Weighted Efficiency Score, WES）。对于成功完成的任务$t$（$r_{t}=1$），我们根据其效率（即${t_{human}}/{t_{agent}}$）对结果进行加权。这基于以下前提：以较少步骤成功严格优于需要更多步骤的成功。对于不成功的任务$t$（$r_{t}=0$），此效率项为零。我们计算数据集中所有$n$个任务的每个任务效率，以获得$\text{WES}^{+}$：

$$
\displaystyle\text{WES}^{+}
$$

$$
\displaystyle=\frac{1}{n}\sum_{t}^{n}r_{t}\cdot\frac{t_{human}}{t_{agent}}
$$

$\text{WES}^{+}$通常在0到1之间，尽管代理完成任务的速度可能快于人类（即通过利用其潜在能力而不是在屏幕上执行动作）。分数为0可能意味着代理未能完成大多数任务或效率非常低。得分接近1的代理既成功又高效。

为了惩罚在失败任务上浪费步骤的代理，我们应用全局惩罚乘数。设$\bar{t}_{fail}$为所有失败任务的平均步骤数，设$S$为允许的最大步骤数。最终的WES为：

$$
\displaystyle=\text{WES}^{+}\cdot\left(1-\frac{\bar{t}_{fail}}{S}\right)
$$

惩罚乘数$(1-\bar{t}_{fail}/S)$在0到1之间。乘数为1意味着代理成功完成了大多数任务或失败非常快。这是有意设计的，因为低效代理的不切实际性将妨碍其使用。接近0的乘数意味着代理未能完成大多数任务且效率非常低，在失败时耗尽了全部步骤预算。这使得快速失败的代理优于耗尽全部步骤配额的代理。总之，$\text{WES}^{+}$和惩罚乘数清楚地描述了代理的准确性和效率。

值得注意的是，代理系统可能各自具有不同的$S$值，这将导致不同的惩罚乘数。这是因为$S$充当截止点；如果系统将$S$设置为更高的值，它可能会为特定任务采取更多步骤。因此，在惩罚失败时使用每个代理的$S$值是最公平的策略。

### 5.2 结果

表5展示了所有CUA的单动作和分组动作WES分数，以及它们在OSWorld中报告的成功率和失败惩罚乘数。我们按观察类型对CUA进行分段，正如OSWorld排行榜所做的那样。对于每个CUA，我们使用其报告的轨迹和我们对分组动作的定义来确定哪些动作可以分组。

在OSWorld上表现最好的基线在单动作和分组动作WES上也表现最好。相对排序也在很大程度上保持不变。但是，绝对性能值大幅降低。Agent S2 w/ Gemini 2.5在单动作WES（15.6%）和分组动作WES（9.6%）上保持最高分数，与41.4%的OSWorld比较分数相比，分别降低了2.7倍和4.3倍。直观地说，$\text{WES}^{+}$代表代理采取的平均额外步骤数，而惩罚乘数捕获在失败上浪费的步骤预算百分比。如预期的那样，使用多动作轨迹计算预期步骤数时的性能在所有基线中都严格更差。

### 5.3 未来工作

基于我们的研究和基准测试结果，我们提出以下潜在解决方案来提高CUA效率：

- **动作分组** - 将多个动作融合到单个步骤中可减少LLM调用的总数，如第4.2节所述。这具有挑战性，因为屏幕上可能会出现新内容并使未来的动作无效。理想情况下，规划器模型还可以提供条件动作，这些动作可以由下游的定位模型解析。
- **高效回滚** - 能够识别和回滚到无错误状态至关重要，特别是因为代理可能陷入循环。我们在第3.4节中提供了一个可能的循环检测方案。一旦检测到，可以通过提示代理输出"前进"和"后退"动作来回滚循环。
- **定位模型后训练** - 目前，定位模型从整个截图提供坐标。使用强化学习或传统计算机视觉技术（例如项目分割）对定位模型进行后训练可以提高局部性。
- **历史压缩** - 天真地传递整个轨迹会大幅增加请求的成本和延迟。其他技术，例如使用滑动窗口，将使每个步骤的成本保持恒定，但可能会遗漏轨迹中不同步骤的重要信息。在保留重要上下文的同时将历史压缩到固定窗口大小不仅可以提高效率，还可以提高准确性，因为模型需要更少的令牌。
- **LLM服务改进** - 从正交角度来看，更快的LLM服务技术，例如前缀缓存[^35]和推测解码[^8] [^13]，可以减少每步延迟。提供商可以为计算机使用和其他多轮用例提供有保证的前缀缓存，这将允许更大的上下文窗口，同时保持每步延迟恒定。通过前缀缓存、推理令牌的增加和更复杂的动作计划，瓶颈转移到解码，推测可以显著改善延迟。

我们将这些解决方案的实现留给未来的工作。

## 6 结论

本文首次对计算机使用代理的延迟行为进行了研究。我们对Agent S2和GTA1在39个OSWorld任务上进行了详细分析。我们的发现表明LLM调用是主要的延迟瓶颈，并且许多步骤可能在不影响最终结果的情况下被避免。我们还进行了故障和成本分析，发现定位模型有显著的改进空间。相应地，我们构建了OSWorld-Human，这是OSWorld的手动标注版本，包含人类确定的任务轨迹。我们在16个CUA上评估了OSWorld-Human，发现领先的代理效率极低，轨迹比必要长2.7至4.3倍。我们相信这项工作及其开源数据集将促进计算机使用代理的新研究方向。

## 致谢

我们要感谢Zijian He和Vikranth Srivatsa在本文中的宝贵贡献和反馈。本材料基于AWS、Google和Meta的资助支持的工作。本材料中表达的任何意见、发现、结论或建议均为作者的观点，不一定反映这些机构的观点。

[^1]: S. Agashe, K. Wong, V. Tu, J. Yang, A. Li, and X. E. Wang Agent s2: a compositional generalist-specialist framework for computer use agents. arXiv preprint arXiv:2504.00906. Cited by: §1, §1, §2.1, §3.

[^2]: Anthropic Claude, large language model. Note: [https://www.anthropic.com/](https://www.anthropic.com/) Cited by: §1, §2.1.

[^3]: Anthropic Computer use (beta). Note: [https://docs.anthropic.com/en/docs/agents-and-tools/computer-use](https://docs.anthropic.com/en/docs/agents-and-tools/computer-use) Accessed: 2025-05-16 Cited by: §2.1.

[^4]: J. Bai, S. Bai, S. Yang, S. Wang, S. Tan, P. Wang, J. Lin, C. Zhou, and J. Zhou Qwen-VL: a versatile vision-language model for understanding, localization, text reading, and beyond. Note: [https://openreview.net/forum?id=qrGjFJVl3m](https://openreview.net/forum?id=qrGjFJVl3m) Cited by: §2.1.

[^5]: A. Dosovitskiy, L. Beyer, A. Kolesnikov, D. Weissenborn, X. Zhai, T. Unterthiner, M. Dehghani, M. Minderer, G. Heigold, S. Gelly, J. Uszkoreit, and N. Houlsby An image is worth 16x16 words: transformers for image recognition at scale. ICLR. Cited by: §1.

[^6]: Google DeepMind Project mariner. Google DeepMind. Note: A research prototype exploring the future of human-agent interaction, starting with browsers [https://deepmind.google/models/project-mariner/](https://deepmind.google/models/project-mariner/) Cited by: §1.

[^7]: B. Lei Infant agent: a tool-integrated, logic-driven agent with cost-effective api usage. arXiv preprint arXiv:2411.01114. Cited by: §1, §2.1, §3.5.

[^8]: Y. Leviathan, M. Kalman, and Y. Matias Fast inference from transformers via speculative decoding. In International Conference on Machine Learning, pp. 19274–19286. Cited by: 5th item.

[^9]: M. Li, Y. Huang, Y. Zhang, et al. Set-of-mark prompting unleashes extraordinary capabilities of gpt-4v. arXiv preprint arXiv:2310.10601. Cited by: §2.2, §3.3.

[^10]: S. Li X. Yan et al. Aguvis: a unified pure vision-based framework for autonomous gui agents. arXiv preprint arXiv:2501.09884. Cited by: §2.1.

[^11]: Y. Lu, J. Yang, Y. Shen, and A. Awadallah OmniParser for pure vision based gui agent. External Links: 2408.00203, [Link](https://arxiv.org/abs/2408.00203) Cited by: §2.1.

[^12]: Meta Meta llama 3. Note: [https://llama.meta.com/llama3/](https://llama.meta.com/llama3/) Cited by: §2.1.

[^13]: X. Miao, G. Oliaro, Z. Zhang, X. Cheng, Z. Wang, Z. Zhang, R. Y. Y. Wong, A. Zhu, L. Yang, X. Shi, et al. Specinfer: accelerating large language model serving with tree-based speculative inference and verification. In Proceedings of the 29th ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 3, pp. 932–949. Cited by: 5th item.

[^14]: Microsoft Visual Studio Code. Note: [https://code.visualstudio.com/](https://code.visualstudio.com/) Cited by: §1, §3.3.

[^15]: Mozilla Foundation Mozilla Thunderbird. Note: [https://www.thunderbird.net/](https://www.thunderbird.net/) Cited by: §1, §3.3.

[^16]: OpenAI et al. GPT-4o system card. arXiv preprint arXiv:2410.21276. Cited by: §2.1.

[^17]: OpenAI GPT-4V(ision) System Card. System Card / Technical Report OpenAI. Note: Published on September 25, 2023 External Links: [Link](https://openai.com/index/gpt-4v-system-card/) Cited by: §2.1.

[^18]: OpenAI Computer-using agents. Note: Accessed: 2024-05-16 External Links: [Link](https://openai.com/index/computer-using-agent) Cited by: §1.

[^19]: OpenAI Computer-using agent. Note: [https://openai.com/index/computer-using-agent/](https://openai.com/index/computer-using-agent/) Accessed: 2025-05-16 Cited by: §2.1.

[^20]: OpenAI GPT-4.1. Note: [https://openai.com/index/gpt-4-1/](https://openai.com/index/gpt-4-1/) Large language model released April 14, 2025, featuring major improvements in coding, instruction following, and long-context comprehension Cited by: §3.

[^21]: OpenAI Openai o3 and o4-mini system card. System Card OpenAI. Note: Technical Report Cited by: §3.

[^22]: S. Pichai and D. Hassabis Introducing gemini: our largest and most capable ai model. Note: [https://blog.google/technology/ai/google-gemini-ai/](https://blog.google/technology/ai/google-gemini-ai/) Cited by: §2.1.

[^23]: Y. Qin, Y. Ye, J. Fang, H. Wang, S. Liang, S. Tian, J. Zhang, J. Li, Y. Li, S. Huang, et al. UI-tars: pioneering automated gui interaction with native agents. arXiv preprint arXiv:2501.12326. Cited by: §1, §2.1, §3.5, §3.

[^24]: The Chromium Project Chromium. Note: [https://www.chromium.org/](https://www.chromium.org/) Cited by: §1, §3.3.

[^25]: The Document Foundation LibreOffice. Note: [https://www.libreoffice.org/](https://www.libreoffice.org/) Cited by: §1, §3.3, §3.3.

[^26]: The GIMP Development Team GIMP – GNU Image Manipulation Program. Note: [https://www.gimp.org/](https://www.gimp.org/) Cited by: §1, §3.3, §3.3.

[^27]: Together AI Pricing. Note: [https://www.together.ai/pricing](https://www.together.ai/pricing) \[Online; accessed 31-July-2025\] Cited by: Table 3.

[^28]: A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, Ł. Kaiser, and I. Polosukhin Attention is all you need. In Advances in Neural Information Processing Systems, I. Guyon, U. V. Luxburg, S. Bengio, H. Wallach, R. Fergus, S. Vishwanathan, and R. Garnett (Eds.), Vol. 30, Long Beach, CA, pp.. External Links: [Link](https://proceedings.neurips.cc/paper_files/paper/2017/file/3f5ee243547dee91fbd053c1c4a845aa-Paper.pdf) Cited by: §1.

[^29]: VideoLAN VLC Media Player. Note: [https://www.videolan.org/vlc/](https://www.videolan.org/vlc/) Cited by: §3.3.

[^30]: J. Wei, X. Wang, D. Schuurmans, M. Bosma, B. Ichter, F. Xia, E. Chi, Q. Le, and D. Zhou Chain-of-thought prompting elicits reasoning in large language models. arXiv preprint arXiv:2201.11903. Cited by: §2.2.

[^31]: T. Xie, J. Deng, X. Li, J. Yang, H. Wu, J. Chen, W. Hu, X. Wang, Y. Xu, Z. Wang, Y. Xu, J. Wang, D. Sahoo, T. Yu, and C. Xiong Scaling computer-use grounding via user interface decomposition and synthesis. External Links: 2505.13227, [Link](https://arxiv.org/abs/2505.13227) Cited by: §1, §3.5.

[^32]: T. Xie, D. Zhang, J. Chen, X. Li, S. Zhao, R. Cao, T. J. Hua, Z. Cheng, D. Shin, F. Lei, Y. Liu, Y. Xu, S. Zhou, S. Savarese, C. Xiong, V. Zhong, and T. Yu OSWorld: benchmarking multimodal agents for open-ended tasks in real computer environments. Advances in Neural Information Processing Systems 37. Cited by: §1, §3.

[^33]: Y. Yang, D. Li, Y. Dai, Y. Yang, Z. Luo, Z. Zhao, Z. Hu, J. Huang, A. Saha, Z. Chen, R. Xu, L. Pan, C. Xiong, and J. Li GTA1: gui test-time scaling agent. External Links: 2507.05791, [Link](https://arxiv.org/abs/2507.05791) Cited by: §1, §1, §2.1, §3, §3.

[^34]: S. Yao, J. Zhao, D. Yu, N. Du, I. Shafran, K. Narasimhan, and Y. Cao ReAct: synergizing reasoning and acting in language models. In International Conference on Learning Representations (ICLR), External Links: [Link](https://arxiv.org/abs/2210.03629) Cited by: §2.2.

[^35]: L. Zheng, L. Yin, Z. Xie, J. Huang, C. Sun, C. H. Yu, S. Cao, C. Kozyrakis, I. Stoica, J. E. Gonzalez, C. Barrett, and Y. Sheng Efficiently programming large language models using sglang. External Links: 2312.07104 Cited by: §3.1, §3, 5th item.
