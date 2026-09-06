---
sourceTitle: "Latent Recurrent Thoughts: Recurrent Refinement of Proposed Latentsfor Reasoning with Frozen LLMs"
sourceUrl: "https://arxiv.org/html/2609.01117v1"
sourceRequestedUrl: "https://arxiv.org/html/2609.01117v1"
sourceAdapter: "generic"
sourceCapturedAt: "2026-09-06T14:17:17.243Z"
sourceConversionMethod: "defuddle"
sourceKind: "generic/article"
sourceLanguage: "en"
sourceFigureCount: 1
title: "Latent Recurrent Thoughts: 利用冻结LLM进行推理的潜在表示循环精化"
translatedBy: "Claude (Opus 5)"
translatedAt: "2026-09-06"
author: "Zhaoliang Chen, Jie Fu"
date: "2026-09-01"
arxivId: "2609.01117"
pipelineRunId: "20260906-221622"
pipelineSource: "translate/20260906-221622/works-ready/2609-01117-translation.md"
---

# Latent Recurrent Thoughts: 利用冻结LLM进行推理的潜在表示循环精化

## Latent Recurrent Thoughts: Recurrent Refinement of Proposed Latents for Reasoning with Frozen LLMs

Zhaoliang Chen Affiliation: Emory University    Jie Fu <sup>†</sup> Affiliation: IQuest Research

###### 摘要

思维链推理在离散token空间中展开：每一步都以文本形式提交，错误会传播，并且激发良好的推理轨迹需要预先存在可模仿的轨迹。而在模型的连续表示空间中进行推理——中间状态是向量而非词汇——可以绕过这些限制，但也留下了一个问题：这些潜在状态应该如何计算。我们从两个角度来解决这一问题。首先，我们保持大语言模型（LLM）*冻结*，仅将其用于它已经擅长的任务——建模和解码序列——而由一个小型辅助网络提供连续的潜在思维作为输入。其次，我们通过*循环机制*生成这些潜在表示：一个微型循环推理器通过多步迭代对其进行精化，从而将计算深度与模型规模解耦，使得潜在表示成为迭代处理的产物，而非单次前向传播的结果。我们将这一方法实例化为 Latent Recurrent Thoughts (LRT) <sup>1</sup>：一个任务专用的提议器（task-dedicated proposer）提供基础潜在表示，一个循环推理器（recurrent reasoner）通过有界残差修正（bounded residual corrections）对其进行精化，然后由冻结的LLM解码答案。在仅有答案监督而无推理轨迹的符号推理任务（Countdown-4、Sudoku）和自然语言推理任务（HumanEval、MBPP、StrategyQA）上，LRT在相同的解码器、提示、数据和训练预算下，显著优于先前的冻结解码器（frozen-decoder）连续空间推理方法，并且在相同的基础模型上以极小的推理计算成本超越了非思考模式的思维链提示方法。

## 1 引言

大语言模型（LLM）通过将中间步骤外化为思维链（Chain-of-thought, CoT）轨迹来解决复杂问题 [^40] [^27] [^32]，近期的系统通过采样、搜索和强化学习进一步推进了这一方法 [^39] [^44] [^4] [^35] [^21]。但CoT在离散token空间中进行推理：每一步都必须从固定词汇表中进行语言化表达，生成过程是自回归的且错误会传播，而且——最受限的是——激发良好的CoT需要预先存在可供模仿的*推理轨迹* [^46] [^5]。这促使研究者探索在模型的连续表示空间中进行推理。

这种*连续空间*推理将潜在向量而非解码的token反馈到模型中 [^22] [^9] [^36] [^34]，现有方法以多种方式实现这一思路。其中一条实用路径——当微调一个强大的LLM成本过高或存在灾难性遗忘风险时尤具吸引力——是保持解码器*冻结*：由一个小型辅助模型生成依赖于实例的潜在表示，并将其作为软token（soft tokens）注入到输入中——这正是前缀调优和提示调优所使用的接口 [^29] [^28]。SoftCoT [^42] 和 EBM-CoT [^8] 采用了这一路径，我们的方法也是如此。

在这种冻结解码器方法中,两个组件决定了质量：提供潜在表示的*提议器*和改进它们的*精化器*。SoftCoT使用一个冻结的*通用*语言助手进行提议，并且完全不进行精化；EBM-CoT保留该提议器，并添加一个沿着学习的标量*能量*场下降的精化器，将潜在表示推向更低能量的"一致"区域。我们发现两者都很脆弱。在偏离自然语言基底的任务上，通用助手提议的潜在表示可能*比没有潜在表示更糟*——它们会主动误导解码器——而针对任务族的小型提议器则有所帮助。而能量精化器仅遵循固定标量场的梯度：它*校准*潜在表示而非对其进行*计算*，对于多步搜索而言过于浅层。

我们引入 Latent Recurrent Thoughts (LRT)，它在两个环节上都进行了增强。一个任务专用的提议器以输入 $x$ 为条件，提供适应任务族的基础潜在表示；然后由一个*循环推理器*对其进行精化——我们使用 TRM [^26]，这是一个微型循环网络，可以迭代更新潜在状态。与能量模型不同，循环推理器应用学习到的*向量值*转换，可以实现约束传播和迭代修正，并且可以在不增加参数成本的情况下展开到更大深度。它预测*有界残差修正*而非重新生成整个潜在表示，从而使精化过程锚定在提议的基础上。这类循环推理器——HRM、TRM、GRAM、EqR [^38] [^26] [^2] [^25]——已被证明是强大且参数高效的计算引擎，但迄今为止它们仅作为*独立求解器*在单一任务上从头训练。而LRT将其与冻结的、预训练的LLM配对：循环推理器承担迭代计算，而LLM贡献从头训练的求解器所缺乏的广泛序列建模和语言能力。据我们所知，这种配对是首次提出。

<svg id="S1.F1.pic1" height="185.94" overflow="visible" version="1.1" viewBox="0 0 339.21 185.94" width="339.21"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,185.94) matrix(1 0 0 -1 0 0) translate(140.34,0) translate(0,177.02)"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -3.95 -2.98)"><foreignObject style="--ltx-fo-width:0.57em;--ltx-fo-height:0.43em;--ltx-fo-depth:0em;font-size:10pt;" height="5.96" overflow="visible" transform="matrix(1 0 0 -1 0 5.96)" width="7.91"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="x"><semantics><mi>x</mi> <annotation encoding="application/x-tex">x</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#6666FF;--ltx-fill-color:#EBEBFF;" fill="#EBEBFF" stroke="#6666FF"><path d="M 70.87 3.14 L -70.87 3.14 C -72.39 3.14 -73.63 1.9 -73.63 0.37 L -73.63 -43.68 C -73.63 -45.21 -72.39 -46.44 -70.87 -46.44 L 70.87 -46.44 C 72.39 -46.44 73.63 -45.21 73.63 -43.68 L 73.63 0.37 C 73.63 1.9 72.39 3.14 70.87 3.14 Z M -73.63 -46.44"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -70.87 -9.78)"><foreignObject style="--ltx-fo-width:10.24em;--ltx-fo-height:0.68em;--ltx-fo-depth:2.4em;font-size:10pt;" height="42.66" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="141.69"><span id="S1.F1.pic1.1" style="width:10.24em;"><span id="S1.F1.pic1.1.2">Proposer <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="g_{\psi}"><semantics><msub><mi>g</mi> <mi>ψ</mi></msub> <annotation encoding="application/x-tex">g_{\psi}</annotation></semantics></math></span> <span id="S1.F1.pic1.1.3">bidirectional encoder <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\cdot"><semantics><mo>⋅</mo> <annotation encoding="application/x-tex">\cdot</annotation></semantics></math> 4.2M</span> </span></foreignObject></g><g style="--ltx-stroke-color:#6666FF;--ltx-fill-color:#EBEBFF;" fill="#EBEBFF" stroke="#6666FF"><path d="M 70.87 -35.97 L -70.87 -35.97 C -72.39 -35.97 -73.63 -37.21 -73.63 -38.73 L -73.63 -103 C -73.63 -104.53 -72.39 -105.77 -70.87 -105.77 L 70.87 -105.77 C 72.39 -105.77 73.63 -104.53 73.63 -103 L 73.63 -38.73 C 73.63 -37.21 72.39 -35.97 70.87 -35.97 Z M -73.63 -105.77"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -70.87 -49.03)"><foreignObject style="--ltx-fo-width:10.24em;--ltx-fo-height:0.69em;--ltx-fo-depth:3.85em;font-size:10pt;" height="62.88" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="141.69"><span id="S1.F1.pic1.2" style="width:10.24em;"><span id="S1.F1.pic1.2.2">Recurrent refiner <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="r_{\phi}"><semantics><msub><mi>r</mi> <mi>ϕ</mi></msub> <annotation encoding="application/x-tex">r_{\phi}</annotation></semantics></math> (TRM)</span> <span id="S1.F1.pic1.2.3"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="z_{L}\!\leftarrow\!f(z_{L},z_{H}{+}u)"><semantics><mrow><msub><mi>z</mi> <mi>L</mi></msub> <mo lspace="0.108em" rspace="0.108em" stretchy="false">←</mo> <mrow><mi>f</mi> <mo>⁡</mo> <mrow><mo stretchy="false">(</mo><msub><mi>z</mi> <mi>L</mi></msub><mo>,</mo><mrow><msub><mi>z</mi> <mi>H</mi></msub> <mo>+</mo> <mi>u</mi></mrow><mo stretchy="false">)</mo></mrow></mrow></mrow> <annotation encoding="application/x-tex">z_{L}\!\leftarrow\!f(z_{L},z_{H}{+}u)</annotation></semantics></math>, <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="z_{H}\!\leftarrow\!f(z_{H},z_{L})"><semantics><mrow><msub><mi>z</mi> <mi>H</mi></msub> <mo lspace="0.108em" rspace="0.108em" stretchy="false">←</mo> <mrow><mi>f</mi> <mo>⁡</mo> <mrow><mo stretchy="false">(</mo><msub><mi>z</mi> <mi>H</mi></msub><mo>,</mo><msub><mi>z</mi> <mi>L</mi></msub><mo stretchy="false">)</mo></mrow></mrow></mrow> <annotation encoding="application/x-tex">z_{H}\!\leftarrow\!f(z_{H},z_{L})</annotation></semantics></math> <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\cdot"><semantics><mo>⋅</mo> <annotation encoding="application/x-tex">\cdot</annotation></semantics></math> 7M</span> </span></foreignObject></g><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D"><path style="fill:none" d="M 8.24 -109.45 C 8.24 -104.9 4.55 -101.21 0 -101.21 C -4.55 -101.21 -8.24 -104.9 -8.24 -109.45 C -8.24 -114 -4.55 -117.69 0 -117.69 C 4.55 -117.69 8.24 -114 8.24 -109.45 Z M 0 -109.45"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -5.38 -112.91)"><foreignObject style="--ltx-fo-width:0.78em;--ltx-fo-height:0.58em;--ltx-fo-depth:0.08em;font-size:10pt;" height="9.22" overflow="visible" transform="matrix(1 0 0 -1 0 8.07)" width="10.76"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="+"><semantics><mo>+</mo> <annotation encoding="application/x-tex">+</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#737373;--ltx-fill-color:#EBEBEB;" fill="#EBEBEB" stroke="#737373"><path d="M 70.87 -115.6 L -70.87 -115.6 C -72.39 -115.6 -73.63 -116.83 -73.63 -118.36 L -73.63 -165.1 C -73.63 -166.63 -72.39 -167.87 -70.87 -167.87 L 70.87 -167.87 C 72.39 -167.87 73.63 -166.63 73.63 -165.1 L 73.63 -118.36 C 73.63 -116.83 72.39 -115.6 70.87 -115.6 Z M -73.63 -167.87"></path></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -70.87 -128.51)"><foreignObject style="--ltx-fo-width:10.24em;--ltx-fo-height:0.68em;--ltx-fo-depth:2.59em;font-size:10pt;" height="45.36" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="141.69"><span id="S1.F1.pic1.3" style="width:10.24em;"><span id="S1.F1.pic1.3.2">Frozen LLM <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\mathcal{M}"><semantics><mi>ℳ</mi> <annotation encoding="application/x-tex">\mathcal{M}</annotation></semantics></math></span> <span id="S1.F1.pic1.3.3">Qwen3-8B <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\cdot"><semantics><mo>⋅</mo> <annotation encoding="application/x-tex">\cdot</annotation></semantics></math> never updated</span> </span></foreignObject></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -3.84 -175.08)"><foreignObject style="--ltx-fo-width:0.56em;--ltx-fo-height:0.72em;--ltx-fo-depth:0em;font-size:10pt;" height="9.99" overflow="visible" transform="matrix(1 0 0 -1 0 9.99)" width="7.69"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\hat{y}"><semantics><mover accent="true"><mi>y</mi> <mo>^</mo></mover> <annotation encoding="application/x-tex">\hat{y}</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.6pt"><path style="fill:none" d="M 0 5.19 L 0 8.51"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 -1.0 1.0 0.0 0 8.51)"><path d="M 3.44 0 C 3.01 0.1 1.16 0.7 0 1.34 L 0 -1.34 C 1.16 -0.7 3.01 -0.1 3.44 0 Z"></path></g></g><g stroke-width="0.6pt"><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D"><path style="fill:none" d="M 0 -46.72 L 0 -40.79"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 1.0 -1.0 0.0 0 -40.79)"><path d="M 3.44 0 C 3.01 0.1 1.16 0.7 0 1.34 L 0 -1.34 C 1.16 -0.7 3.01 -0.1 3.44 0 Z"></path></g></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.35 -44.59)"><foreignObject style="--ltx-fo-width:1.75em;--ltx-fo-height:0.89em;--ltx-fo-depth:0em;font-size:10pt;" height="12.29" overflow="visible" transform="matrix(1 0 0 -1 0 12.29)" width="24.27"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="L^{(0)}"><semantics><msup><mi>L</mi> <mrow><mo stretchy="false">(</mo><mn>0</mn><mo stretchy="false">)</mo></mrow></msup> <annotation encoding="application/x-tex">L^{(0)}</annotation></semantics></math></foreignObject></g></g> <g stroke-width="0.6pt"><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D"><path style="fill:none" d="M 0 -106.04 L 0 -106.03"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 1.0 -1.0 0.0 0 -106.03)"><path d="M 3.44 0 C 3.01 0.1 1.16 0.7 0 1.34 L 0 -1.34 C 1.16 -0.7 3.01 -0.1 3.44 0 Z"></path></g></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.35 -108.22)"><foreignObject style="--ltx-fo-width:0.83em;--ltx-fo-height:0.68em;--ltx-fo-depth:0em;font-size:10pt;" height="9.46" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="11.53"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\Delta"><semantics><mi mathvariant="normal">Δ</mi> <annotation encoding="application/x-tex">\Delta</annotation></semantics></math></foreignObject></g></g> <g stroke-width="0.6pt"><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D"><path style="fill:none" d="M 0 -117.96 L 0 -120.42"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 1.0 -1.0 0.0 0 -120.42)"><path d="M 3.44 0 C 3.01 0.1 1.16 0.7 0 1.34 L 0 -1.34 C 1.16 -0.7 3.01 -0.1 3.44 0 Z"></path></g></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 2.35 -121.41)"><foreignObject style="--ltx-fo-width:1.14em;--ltx-fo-height:0.69em;--ltx-fo-depth:0em;font-size:10pt;" height="9.53" overflow="visible" transform="matrix(1 0 0 -1 0 9.53)" width="15.78"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="L^{\star}"><semantics><msup><mi>L</mi> <mo>⋆</mo></msup> <annotation encoding="application/x-tex">L^{\star}</annotation></semantics></math></foreignObject></g></g> <g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.6pt"><path style="fill:none" d="M 0 -168.15 L 0 -167.97"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.0 1.0 -1.0 0.0 0 -167.97)"><path d="M 3.44 0 C 3.01 0.1 1.16 0.7 0 1.34 L 0 -1.34 C 1.16 -0.7 3.01 -0.1 3.44 0 Z"></path></g></g><g stroke-width="0.6pt"><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D"><path style="fill:none" d="M 0 -39.37 L 89.75 -39.37 C 91.28 -39.37 92.52 -40.61 92.52 -42.14 L 92.52 -106.68 C 92.52 -108.21 91.28 -109.45 89.75 -109.45 L 13.61 -109.45"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(-1.0 0.0 0.0 -1.0 13.61 -109.45)"><path d="M 3.44 0 C 3.01 0.1 1.16 0.7 0 1.34 L 0 -1.34 C 1.16 -0.7 3.01 -0.1 3.44 0 Z"></path></g></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(0.0 1.0 -1.0 0.0 104.48 -120.28)"><foreignObject style="--ltx-fo-width:6.66em;--ltx-fo-height:0.69em;--ltx-fo-depth:0.19em;font-size:10pt;" height="12.3" overflow="visible" transform="matrix(1 0 0 -1 0 9.61)" width="92.13"><span id="S1.F1.pic1.4">residual bypass</span></foreignObject></g></g> <g stroke-width="0.6pt"><g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D"><path style="fill:none" d="M -73.91 -106.04 L -94.47 -86.18 C -95.57 -85.11 -96.46 -83.01 -96.46 -81.48 L -96.46 -60.25 C -96.46 -58.72 -95.57 -56.62 -94.47 -55.56 L -77.58 -39.23"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(0.71906 0.69496 -0.69496 0.71906 -77.58 -39.23)"><path d="M 3.44 0 C 3.01 0.1 1.16 0.7 0 1.34 L 0 -1.34 C 1.16 -0.7 3.01 -0.1 3.44 0 Z"></path></g></g><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -138.4 -75.02)"><foreignObject style="--ltx-fo-width:2.86em;--ltx-fo-height:0.68em;--ltx-fo-depth:0.08em;font-size:10pt;" height="10.61" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="39.59"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\times S{\cdot}H"><semantics><mrow><mo lspace="0.222em" rspace="0.222em">×</mo> <mrow><mi>S</mi> <mo lspace="0.222em" rspace="0.222em">⋅</mo> <mi>H</mi></mrow></mrow> <annotation encoding="application/x-tex">\times S{\cdot}H</annotation></semantics></math></foreignObject></g></g> <g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" transform="matrix(1.0 0.0 0.0 1.0 -117.16 -145.19)"><foreignObject style="--ltx-fo-width:2.42em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="33.53"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="[\,I;\,x\,]"><semantics><mrow><mo rspace="0.170em" stretchy="false">[</mo><mi>I</mi><mo rspace="0.337em">;</mo><mi>x</mi><mo lspace="0.170em" stretchy="false">]</mo></mrow> <annotation encoding="application/x-tex">[\,I;\,x\,]</annotation></semantics></math></foreignObject></g> <g style="--ltx-stroke-color:#4D4D4D;" stroke="#4D4D4D" stroke-width="0.6pt"><path style="fill:none" d="M -81.42 -141.73 L -79.01 -141.73"></path><g style="--ltx-fill-color:#4D4D4D;" fill="#4D4D4D" stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(1.0 0.0 0.0 1.0 -79.01 -141.73)"><path d="M 3.44 0 C 3.01 0.1 1.16 0.7 0 1.34 L 0 -1.34 C 1.16 -0.7 3.01 -0.1 3.44 0 Z"></path></g></g><g stroke-dasharray="3.0pt,2.0pt" stroke-dashoffset="0.0pt"><g style="--ltx-stroke-color:#FF4D4D;" stroke="#FF4D4D"><path style="fill:none" d="M 73.91 -141.73 L 120.08 -141.73 L 120.08 -21.65 L 79.15 -21.65"></path><g stroke-dasharray="none" stroke-dashoffset="0.0pt" stroke-linejoin="miter" transform="matrix(-1.0 0.0 0.0 -1.0 79.15 -21.65)"><path d="M 4.13 0 C 3.62 0.12 1.39 0.82 0 1.59 L 0 -1.59 C 1.39 -0.82 3.62 -0.12 4.13 0 Z"></path></g></g><g style="--ltx-stroke-color:#FF4D4D;--ltx-fill-color:#FF4D4D;" fill="#FF4D4D" stroke="#FF4D4D" transform="matrix(1.0 0.0 0.0 1.0 122.29 -91.83)"><g style="--ltx-fg-color:#FF4D4D;" color="#FF4D4D" transform="matrix(1 0 0 -1 0 39.21)"><g transform="matrix(1 0 0 1 0 21.91)"><g transform="matrix(1 0 0 -1 0 0)"><g transform="matrix(1 0 0 -1 0 25.37)"><g transform="matrix(1 0 0 1 0 9.46)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:2.62em;--ltx-fo-height:0.68em;--ltx-fo-depth:0.15em;font-size:10pt;" height="11.53" overflow="visible" transform="matrix(1 0 0 -1 0 9.46)" width="36.21"><math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="\nabla\mathcal{L}_{\mathrm{CE}}"><semantics><mrow><mo rspace="0.167em">∇</mo> <msub><mi>ℒ</mi> <mi>CE</mi></msub></mrow> <annotation encoding="application/x-tex">\nabla\mathcal{L}_{\mathrm{CE}}</annotation></semantics></math></foreignObject></g></g> <g transform="matrix(1 0 0 1 0 21.91)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:5.42em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="75.03">(activations,</foreignObject></g></g></g></g></g><g transform="matrix(1 0 0 1 0 35.75)"><g transform="matrix(1 0 0 -1 0 0)"><foreignObject style="--ltx-fo-width:5.45em;--ltx-fo-height:0.75em;--ltx-fo-depth:0.25em;font-size:10pt;" height="13.84" overflow="visible" transform="matrix(1 0 0 -1 0 10.38)" width="75.41">not weights)</foreignObject></g></g></g></g></g></g></svg>

图1: LRT流程。任务专用提议器将问题 $x$ 映射为 $K$ 个基础潜在表示 $L^{(0)}$；循环精化器在每次快速更新时将 $L^{(0)}$ 作为外部信号 $u$ 重新读取，展开 $S{\cdot}H$ 个循环周期并输出有界残差 $\Delta$；精化后的潜在表示 $L^{\star}{=}L^{(0)}{+}\Delta$ 作为软token注入到 $[\,I;x\,]$ 之后。蓝色框为可训练模块（$11.2$M参数）；灰色框为冻结模块。

SoftCoT、EBM-CoT 和 LRT 都通过*相同的*接口将潜在表示注入到*同一个*冻结的 LLM（Qwen3-8B；[^43]）中，因此提议器和精化器是唯一的变量，这使得比较结果可控。我们在两类基底上进行评估。符号任务——Countdown-4 和 Sudoku——具有答案监督但*没有推理轨迹*：求解实例的搜索过程从未被记录，因此无法被模仿，而必须作为潜在计算来执行。自然语言任务——HumanEval、MBPP 和 StrategyQA——是软CoT方法的主场。结果差异显著。在自然语言任务上，SoftCoT 和 EBM-CoT 相对于零样本CoT基线有适度改进，而LRT改进更大；但在 Countdown-4 上，两个基线都*崩溃*了——降至 $5.9\%$ 和 $8.4\%$，远低于零样本CoT的 $30.0\%$——而LRT达到了 $56.7\%$。在偏离自然语言基底的任务上，通用提议器不仅是次优的，而且具有主动破坏性，只有任务专用提议器与循环精化器配对才能将潜在表示注入转变为一致的性能提升。

两个范围说明对这些数字进行了界定,我们在此说明而非仅在局限性中提及。首先，LRT *按任务族*训练其提议器和精化器：它是对冻结解码器的按任务训练的潜在增强，而非单一的零样本通用模型，因此其比较类别是在匹配预算下训练的其他冻结解码器模块。其次，CoT基线是提示驱动且无需训练的，并且在*非思考*模式下运行Qwen3-8B，使其推理预算可比。§4.3 添加了思考模式作为标注的参考点：它在五个基准中的三个上击败了LRT，同时花费大约 $5$ – $450\times$ 的推理计算。我们的主张是关于在固定的、较小的推理成本下，小型循环潜在模块能将冻结解码器推进多远——而非潜在推理在测试时扩展中占据主导地位。

## 2 相关工作

#### 思维链与测试时计算

CoT提示通过让模型输出中间步骤来激发多步推理 [^40] [^27] [^32]，许多方法通过消耗推理计算来改进它：自一致性（self-consistency）聚合采样的轨迹 [^39]，树和图结构的搜索对其进行组织 [^44] [^4]，计算最优或RL训练的推理器进一步扩展该过程 [^35] [^21]。所有这些方法都在离散token空间中推理，并依赖推理轨迹进行监督 [^46] [^5]——正是这种依赖性本身促使研究者将推理转移到token基底之外。

#### 连续空间推理

另一条互补路线将推理转移到模型的潜在空间中，反馈向量而非解码的token。最直接的是*隐藏状态循环*：Coconut将解码器的最后一个隐藏状态反馈作为下一个输入嵌入，使得一个连续思维可以保持多个备选延续的叠加 [^22]；理论表明这使得浅层transformer能够并行探索图可达性问题，而离散CoT必须顺序进行 [^48]。第二类方法将显式CoT*压缩*为稠密向量：沉思token（contemplation tokens）[^9]、自蒸馏到连续空间 [^34]、交错的潜在和文本token [^36]，以及通过强化学习调整压缩率的潜在头 [^37]；一个无需训练的变体将概率加权的token嵌入混合解码为"概念token" [^47]。相关机制添加计算而非将其语言化：隐式CoT通过蒸馏或课程吸收理由 [^12] [^11]，暂停和填充token在不输出内容的情况下提供额外的前向计算 [^20] [^33]，循环深度预训练在推理时展开层 [^17]；[^7] 和 [^49] 对该领域进行了综述。几乎所有这些方法都对主干网络进行预训练或微调，当解码器必须保持冻结时，如何获得有用的潜在表示仍是一个开放问题。

#### 冻结解码器的潜在条件化

与我们的设置最接近的方法是保持解码器*冻结*，仅训练提供潜在表示的小型模块，从而绕过了微调强大LLM的成本以及其带来的灾难性遗忘风险。SoftCoT 使用冻结的*通用*助手 LM 生成软思维，并将其作为输入嵌入注入 [^42]；SoftCoT++ 通过采样和聚合多个这样的思维添加了测试时扩展 [^41]；EBM-CoT 保留该提议器，并通过沿学习的标量能量场下降来校准其软思维 [^8]。可微缓存增强则训练一个离线"协处理器"，在一次前向传播中将潜在嵌入写入冻结解码器的键值缓存 [^30]。所有方法都共享LRT的冻结解码器接口，但在潜在表示的生成方式上有所不同：每种方法都从单次前馈提议获得潜在表示，最多通过能量梯度进行推动，而非通过循环模型展开的多步计算。LRT 正是在这一点上有所不同：用任务专用编码器替换通用提议器，并添加循环推理器，在解码之前通过多次有界残差更新对潜在表示进行精化。
#### 循环与递归推理

潜在循环（latent recurrence）——对持久状态反复应用共享转换——是 Universal 和 Looped Transformers [^10] [^19] 以及深度平衡模型 [^3] 的基础,将计算深度与参数量解耦。最近的递归推理器在结构化任务上重新审视了这一思路：HRM 在不同时间尺度上耦合两个循环模块 [^38]，TRM 将递归简化为单个微型网络 [^26]，GRAM 使其随机化并支持多轨迹 [^2]，EqR 将推理框架化为收敛到任务条件吸引子 [^25]。这些都是**独立求解器**，从头训练于单一任务，自身没有语言能力；而 LRT 将其中一个（TRM）重新用作精化器，条件化一个冻结的预训练大语言模型，使得迭代潜在计算和广泛的序列建模来自独立的组件。

#### 专用模型中的迭代推理

另一条研究线构建通过迭代精化进行推理的模型，但不在语言模型范式内。基于能量的推理器将推理视为在学习的能量景观上优化，通过迭代能量最小化 [^14]、退火学习的能量函数序列 [^15]，或组合分别学习的能量项 [^13]。离散扩散推理器如 MGDM [^45] 并行精化整个候选解，而非从左到右。这些模型在结构化符号问题上表现强劲，但每个都是针对单一任务族在固定符号接口上从头训练的；将它们扩展到开放式自然语言推理是一个长期挑战。LRT 保留了其迭代精化原则，同时免费继承语言能力，方法是将循环推理器附加到冻结的预训练大语言模型上，而非从头构建求解器。

## 3 方法

### 3.1 问题设定

我们的目标是使用**冻结**解码器进行推理。令 $\mathcal{M}$ 为一个参数为 $\theta$ 的预训练自回归大语言模型，token 嵌入表为 $E\in\mathbb{R}^{|V|\times d}$（$d{=}4096$；我们使用 Qwen3-8B）。一个问题实例是分词后的问题 $x$ 和金标准答案 $y$。SoftCoT、EBM-CoT 和 LRT 共享一个通用结构：一个小型模型从 $x$ 产生 $K$ 个连续潜在向量 $L\in\mathbb{R}^{K\times d}$，将它们作为软 token 放入 $\mathcal{M}$ 的输入中，紧跟在问题之后，然后让 $\mathcal{M}$ 自回归解码答案。解码器从不更新；只有产生 $L$ 的模块被训练，且仅通过 $\mathcal{M}$ 输出的交叉熵进行训练（§3.5）。

三种方法仅在如何产生 $L$ 上有所不同。SoftCoT 使用（提议器，精化器）$=$（冻结的通用助手语言模型，无）；EBM-CoT 保留该提议器并添加基于能量的精化器；LRT 替换两者，将任务专用编码器与循环推理器配对。我们将 LRT 管道写为

$$
\displaystyle L^{(0)}
$$

$$
\displaystyle=g_{\psi}(x),\qquad L^{\star}=L^{(0)}+r_{\phi}\big(L^{(0)}\big),
$$
$$
\displaystyle\hat{y}
$$

$$
\displaystyle=\mathcal{M}\big(I,\,x,\,L^{\star}\big),
$$

其中 $g_{\psi}$ 是提议器（§3.2），$r_{\phi}$ 是精化器（§3.3），$I$ 是任务指令；图 1 展示了完整管道。因为注入位置和冻结解码器在所有三种方法中都相同，准确率差异隔离了提议器和精化器的影响。所有可训练模块都在一个小的工作维度 $d^{\prime}{=}256$ 中运行。

### 3.2 任务专用提议器

#### 动机

SoftCoT 将 $L$ 获取为冻结的**通用**助手语言模型在 $[\,I_{\text{assist}};\,x;\,\texttt{[UNK]}^{\times K}\,]$ 上运行的最后一层隐藏状态。对于预训练的助手来说，附加到提示后的 $K$ 个占位符 token 块是偏离分布的，因此它充其量只是一个固定的特征提取器——当 $x$ 很短时尤为严重，比如 Countdown 实例中的少量整数，此时占位符占主导地位。因此，我们丢弃通用助手，转而学习一个专门为 $\mathcal{M}$ 生成潜在表示而构建的小型编码器。

#### 架构

提议器 $g_{\psi}$ 是一个双向 Transformer 编码器。它编码纯问题 $x$——没有任务指令，因为从零训练的模型没有可调用的指令遵循先验。$x$ 的 token 使用**冻结**解码器的嵌入表 $E$ 进行嵌入，因此提议器和 $\mathcal{M}$ 在不增加参数成本的情况下共享输入几何；一个可训练的映射 $\mathrm{P}_{\!\downarrow}:\mathbb{R}^{d}\!\to\!\mathbb{R}^{d^{\prime}}$（其输出按 $\sqrt{d^{\prime}}$ 缩放）将这些嵌入降维到工作维度。我们附加 $K$ 个可学习的查询向量，并用两个双向块（自注意力 $+$ SwiGLU）处理长度为 $(|x|{+}K)$ 的序列，使查询能够关注整个问题和彼此，然后读取 $K$ 个查询位置并用可训练的 $\mathrm{P}_{\!\uparrow}:\mathbb{R}^{d^{\prime}}\!\to\!\mathbb{R}^{d}$ 将它们提升回解码器的嵌入空间，得到 $L^{(0)}\in\mathbb{R}^{K\times d}$。在一次双向传递中产生所有 $K$ 个潜在表示，与 SoftCoT 的单次提议保持一致，将提议器架构作为对照变量。

#### 开销

提议器增加了 ${\approx}\,4.2$ M 可训练参数（$\mathrm{P}_{\!\downarrow}$ $1.0$ M，查询向量 $8$ K，两个块 ${\approx}\,2.2$ M，$\mathrm{P}_{\!\uparrow}$ $1.0$ M）——基本上就是 SoftCoT 在其助手到解码器投影上已经花费的预算。

### 3.3 循环精化器

提议器通过单次前向传递生成基础潜在表示 $L^{(0)}$，本身并非多步计算的产物。精化器 $r_{\phi}$ 提供该计算：它是 TRM [^26] 的递归推理模块，被重新用于迭代改进一组潜在表示，而非端到端求解谜题。

#### 状态与更新

精化器在工作维度中维护两个状态——一个快速暂存状态 $z_{L}$ 和一个慢速整合状态 $z_{H}$，两者都在 $\mathbb{R}^{K\times d^{\prime}}$ 中——从学习的、与输入无关的缓冲区初始化。提议的潜在表示作为外部信号 $u=\mathrm{P}^{\prime}_{\!\downarrow}(L^{(0)})\in\mathbb{R}^{K\times d^{\prime}}$ 进入，其中 $\mathrm{P}^{\prime}_{\!\downarrow}$ 是独立于提议器的下投影。一个高层循环执行 $T$ 次快速更新，然后是单次慢速更新（我们写 $T$ 而非 $L$，以避免与潜在表示 $L$ 冲突），

$$
\displaystyle z_{L}
$$

$$
\displaystyle\leftarrow f\big(z_{L},\;z_{H}+u\big)\qquad(\times T),
$$
$$
\displaystyle z_{H}
$$

$$
\displaystyle\leftarrow f\big(z_{H},\;z_{L}\big),
$$

其中 $f$ 是单个转换块——与提议器的类同，具有独立权重——递归应用，如 TRM 中所述。关键是，$u$ 在**每次**快速更新时重新注入——不仅在初始化时——因此精化在 $z_{H}$ 跨循环整合暂存状态时保持锚定于问题。展开后，精化的潜在表示形成为对提议基础的有界残差修正：

$$
\Delta=\mathrm{P}^{\prime}_{\!\uparrow}\big(z_{H}\big)\in\mathbb{R}^{K\times d},\qquad L^{\star}=L^{(0)}+\Delta.
$$

预测修正 $\Delta$ 而非重新生成 $L^{\star}$，使精化器与实例条件的提议保持绑定；一个轻微的惩罚 $\lambda\lVert\Delta\rVert^{2}$（$\lambda{=}0.01$，§3.5）抑制向通用的、与实例无关的潜在表示漂移。

#### 截断梯度展开

遵循 TRM，精化器深度展开但廉价训练（算法 1）。我们运行 $S$ 次外部迭代，每次包含 $H$ 个高层循环；除最后一个外，每个循环都在停止梯度下运行，推进 $z_{L},z_{H}$ 而不构建计算图，因此反向传播仅遍历最后一个循环，而前面的展开仅预热潜在状态。与 TRM 的自适应计算变体（监督每一步）不同，我们仅对最终的 $L^{\star}$ 取**一次**交叉熵。梯度从 $\mathcal{M}$ 的答案 logits 流出——通过冻结的解码器，其激活被微分但权重不被触及——进入 $L^{\star}$、$\Delta$、精化器，以及——在阶段 1 中——提议器。

#### 开销

精化器增加了 ${\approx}\,7$ M 可训练参数，与 EBM-CoT 的能量模块相当。LRT 的两个模块合计 ${\approx}\,11$ M 可训练参数；$8$ B 参数解码器始终冻结，因此 LRT 训练的参数少于其推理所用参数的 $0.2\%$。

算法 1 LRT 前向传递

问题 $x$；冻结解码器 $\mathcal{M}$；提议器 $g_{\psi}$；精化器 $r_{\phi}$，带学习的缓冲区 $z_{L}^{0},z_{H}^{0}$

$L^{(0)}\leftarrow g_{\psi}(x)$ $\triangleright$ $K$ 个基础潜在表示（§3.2）

$u\leftarrow\mathrm{P}^{\prime}_{\!\downarrow}(L^{(0)})$; $z_{L},z_{H}\leftarrow z_{L}^{0},z_{H}^{0}$

for $s=1$ to $S$ do

  for $h=1$ to $H$ do

    $\textit{grad}\leftarrow(s{=}S\,\wedge\,h{=}H)$ $\triangleright$ 否则用 $\mathrm{sg}[\cdot]$ 包装更新

   for $t=1$ to $T$ do

      $z_{L}\leftarrow f(z_{L},\;z_{H}+u)$

   end for

    $z_{H}\leftarrow f(z_{H},\;z_{L})$

  end for

end for

$\Delta\leftarrow\mathrm{P}^{\prime}_{\!\uparrow}(z_{H})$; $L^{\star}\leftarrow L^{(0)}+\Delta$ $\triangleright$ 残差

return $\hat{y}\leftarrow\mathcal{M}(I,x,L^{\star})$

### 3.4 注入与解码

遵循 SoftCoT，$\mathcal{M}$ 接收拼接 $[\,I;\,x;\,L^{\star}\,]$：任务指令 $I$ 和问题 $x$ 通过 $E$ 映射到输入嵌入，然后是 $K$ 个精化的潜在表示作为额外的输入嵌入。因为 $\mathrm{P}^{\prime}_{\!\uparrow}$ 和残差已经在 $\mathbb{R}^{d}$ 中输出，$L^{\star}$ 不需要进一步投影。指令提供解码器的指令遵循先验，$L^{\star}$ 提供实例特定的推理；$\theta$ 从不修改。

### 3.5 训练与推理

#### 两阶段训练

LRT 分两个阶段训练，每个阶段针对冻结解码器的交叉熵优化单个模块；梯度通过 $\mathcal{M}$ 的激活传递，但从不更新 $\theta$。**阶段 1** 单独训练提议器：基础潜在表示 $L^{(0)}$ 直接注入，作为 $[I;x;L^{(0)}]$，并优化 $g_{\psi}$ 使 $\mathcal{M}$ 解码出正确答案。**阶段 2** 冻结 $g_{\psi}$ 并训练精化器，优化

$$
\mathcal{L}=\mathcal{L}_{\text{CE}}\big(\mathcal{M}(I,x,L^{\star}),\,y\big)\;+\;\lambda\,\lVert\Delta\rVert^{2},
$$

即精化潜在表示下的答案交叉熵加上 §3.3 的残差惩罚，$\lambda{=}0.01$。由于 $g_{\psi}$ 被冻结，每个实例的基础潜在表示 $L^{(0)}$ 被预计算一次并缓存，因此阶段 2 不需要通过提议器的前向传递。在两个阶段中，唯一的监督是最终答案——或者对于 StrategyQA，答案及其参考理由——从不是产生它的搜索记录。

#### 精化器展开

我们将精化器展开为 $S{=}3$ 次外部迭代，每次包含 $H{=}3$ 个高层循环；每个循环应用 $T{=}4$ 次快速更新和一次慢速更新——通过转换块五次传递——总共 $3{\times}3{\times}5{=}45$ 次传递。如 §3.3 所述，只有最后一个循环（五次传递）被微分；前面的 $40$ 次在停止梯度下运行，交叉熵仅对 $L^{\star}$ 取一次。

#### 推理

在测试时，提议器发射其查询潜在表示，我们在精化器之前保留前 $K_{\text{infer}}{=}4$ 个——这是从 EBM-CoT 采用的训练/推理不对称性（训练时 $K{=}32$），其潜在表示数量消融在四个附近达到峰值。然后精化器运行完整的 $S{\times}H$ 递归（没有反向传递时不需要停止梯度），$\mathcal{M}$ 从 $[I;x;L^{\star}]$ 贪婪解码答案。优化超参数随实验报告。

## 4 实验

### 4.1 实验设置

#### 基准

我们在两个推理任务族上进行评估。**符号**族强调远离自然语言基础的计算：Countdown-4（CD4），其中必须用算术运算组合四个整数以达到目标值 [^16]，以及 Sudoku，$9{\times}9$ 约束满足谜题 [^45]。两者都提供答案监督，但没有真实搜索轨迹。**自然语言**族包括 HumanEval [^6] 和 MBPP [^1]——从文档字符串合成 Python 函数——以及 StrategyQA [^18]，需要隐式多步推理的是/否问题。

#### 指标

我们在 Countdown-4 和 Sudoku 上报告精确求解率，在 HumanEval 和 MBPP 上报告 pass@1，在 StrategyQA 上报告准确率。所有值均为百分比。表 1 报告三个随机种子的均值 $\pm$ 标准差；消融表报告单种子值。Avg. 是无加权均值，除非标题另有说明，否则为五个基准的平均。

#### 骨干与基线

每个基于大语言模型的方法都使用相同的冻结 Qwen3-8B 解码器 [^43]。表 1 在这一单一受控设置下比较两组。第一组不添加可训练参数：**零样本思维链** [^27]（以下简称零样本 CoT）和**直接**（无 CoT）基线，直接回答而不经过中间步骤。第二组是 LRT 所属的**训练冻结解码器潜在模块**族：**SoftCoT** [^42] 和 **EBM-CoT** [^8]<sup>2</sup>，它们——像 LRT 一样——保持解码器冻结，仅训练小型潜在模块。所有这些都完全共享 LRT 的接口——相同的解码器、相同的提示、相同的训练数据和预算——因此潜在模块是唯一的变量。附录 C 添加了两个参数高效的提示适应对照，在匹配的 ${\approx}11$ M 可训练预算下，**前缀调优** [^29] 和 **P-tuning v2** [^31]，测试任务监督加上可训练软提示是否单独重现 LRT 的增益；它们没有。

#### 什么被故意排除为基线，以及原因

三个族因设计而非疏忽被排除。(i) **更新解码器权重的方法**——Coconut [^22]、CODI [^34]、Token-Assorted [^36]，以及适配器或 LoRA 式调优 [^23] [^24]——离开了定义我们研究的冻结解码器设置，并且已知微调会降低强指令调优骨干的性能 [^42]。(ii) **测试时扩展**，如自洽性 [^39] 和 SoftCoT++ [^41] 是正交的：它们聚合来自任何基础方法的预测，因此与 LRT 组合而非竞争。(iii) **从头符号求解器**（MGDM、TRM、EqR）根本无法处理自然语言，并作为参考点出现在表 2 中。跨越这些边界的比较是有信息的但不受控的，并在全文中被如此标记。

#### 复现与测试工具说明

三个细节影响基线数字应如何解读；附录 B 完整陈述它们。EBM-CoT 没有官方实现，因此其行是我们的复现，针对作者报告的 StrategyQA 结果验证（$70.96$ vs. $71.04$ 我们的）。CoT 基线在非思考模式下运行 Qwen3 以实现预算可比性，这与官方技术报告数字有很大偏离；我们通过在思考模式下复现官方 MBPP 结果来验证测试工具。TRM 本身不是序列到序列模型，因此 Countdown-4 需要我们自己的适配，我们在 §4.3 中说明其局限性。

#### 训练

LRT 按 §3.5 的两个阶段训练；超参数在附录 A 中。

<table><tbody><tr><td></td><td colspan="2">符号</td><td colspan="3">自然语言</td><td></td></tr><tr><td>方法</td><td>CD4</td><td>Sudoku</td><td>HumanEval</td><td>MBPP</td><td>StrategyQA</td><td>Avg.</td></tr><tr><td colspan="7">冻结解码器，无可训练参数</td></tr><tr><td>   直接（无 CoT）</td><td>27.8  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.6</td><td>17.3  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  0.3</td><td>13.4  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.1</td><td>28.7  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.8</td><td>67.4  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  6.1</td><td>30.9</td></tr><tr><td>   零样本 CoT</td><td>30.0  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  0.6</td><td>23.9  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  0.2</td><td>15.9  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  0.5</td><td>35.4  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.6</td><td>69.9  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.4</td><td>35.0</td></tr><tr><td colspan="7">提议后注入（冻结解码器，训练潜在模块）</td></tr><tr><td>   SoftCoT <sup><a href="#fn:42">42</a></sup></td><td>5.9  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  0.2</td><td>10.4  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  0.1</td><td>20.7  <math><semantics><mo>±</mo> <annotation>\pm</semantics></math>  0.9</td><td>40.2  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  2.1</td><td>70.2  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  6.5</td><td>29.5</td></tr><tr><td>   EBM-CoT <sup><a href="#fn:8">8</a></sup></td><td>8.4  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  0.1</td><td>17.2  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  0.4</td><td>25.0  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.6</td><td>46.1  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  3.6</td><td>71.0  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  5.7</td><td>33.5</td></tr><tr><td>   LRT（我们的）</td><td>56.7  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.9</td><td>49.2  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.5</td><td>37.8  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  3.3</td><td>51.5  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  1.7</td><td>75.1  <math><semantics><mo>±</mo> <annotation>\pm</annotation></semantics></math>  2.3</td><td>54.1</td></tr></tbody></table>

表 1：主要结果：单一受控比较，其中每种方法使用**相同的**冻结 Qwen3-8B 解码器、提示、训练数据和预算，因此训练的潜在模块是唯一变量。Countdown-4 和 Sudoku 报告精确求解率，HumanEval 和 MBPP 报告 pass@1，StrategyQA 报告准确率；条目为三个种子的均值 $\pm$ 标准差（百分比），Avg. 是五个基准的无加权均值。提示基线在非思考模式下运行（§4.1）。此设置之外的方法——思考模式提示、从头符号求解器和参数高效提示适应——作为参考点出现在表 2 和附录 C 中。**粗体**：每列最佳。

<table><tbody><tr><td></td><td>CD4</td><td>Sudoku</td><td>HEval</td><td>MBPP</td><td>SQA</td></tr><tr><td>LRT（我们的）</td><td>56.7</td><td>49.2</td><td>37.8</td><td>51.5</td><td>75.1</td></tr><tr><td colspan="6">相同骨干，思考模式（计算不匹配）</td></tr><tr><td>Qwen3-8B</td><td>85.3</td><td>0.5 <sup>†</sup></td><td>92.1</td><td>49.3 <sup>‡</sup></td><td>76.4</td></tr><tr><td>TFLOP/样本</td><td>144.9</td><td>453.9</td><td>63.4</td><td>67.3</td><td>8.9</td></tr><tr><td colspan="6">从头符号求解器（无语言能力）</td></tr><tr><td>MGDM 6M</td><td>52.0</td><td>96.9</td><td colspan="3"><em>未定义</em></td></tr><tr><td>TRM 7M</td><td>1.2</td><td>97.2</td><td colspan="3"><em>未定义</em></td></tr><tr><td>EqR 7M</td><td>–</td><td>99.8</td><td colspan="3"><em>未定义</em></td></tr></tbody></table>

表 2：表 1 受控设置之外的参考点。思考模式**不是**计算匹配的：在每样本 ${\approx}1$ TFLOP 下，LRT 花费大约少 $9\times$（StrategyQA）到 $450\times$（Sudoku）。思考模式行使用固定随机测试子集（Countdown-4/Sudoku/MBPP 为 $n{=}300/200/300$）；所有其他行使用完整评估集。**粗体**：每列最佳；破折号标记原始工作未报告的数字。MGDM [^45]、TRM [^26] 和 EqR [^25] 在单一符号任务上从头训练，没有语言接口，因此其自然语言条目是未定义的而非缺失。<sup>†</sup> 不是截断伪影；<sup>‡</sup> 名称归一化（附录 B）。

### 4.2 主要结果

表 1 报告了所有五个基准的结果。

#### 符号推理

符号基准暴露了现有潜在注入方法的急剧失败。在 Countdown-4 上，SoftCoT 和 EBM-CoT 仅达到 $5.9$ 和 $8.4$——远低于无推理的直接基线（$27.8$）和零样本 CoT（$30.0$）——同样的顺序在 Sudoku 上重现。因此，从通用助手注入潜在表示不仅在远离自然语言基础时无益，而且是主动破坏性的，证实了 §3.2 的诊断。LRT 逆转了这一点：通过任务专用提议器和循环精化器，它在 Countdown-4 上达到 $56.7$，在 Sudoku 上达到 $49.2$，是唯一在两个任务上都优于零样本 CoT 的冻结解码器方法，且幅度很大（$+26.7$ 和 $+25.3$ 点）。在 Countdown-4 上，它甚至超过了 MGDM（$52.0$；表 2），这是一个专门为符号解码从头训练的扩散模型。

#### 自然语言推理

在 HumanEval、MBPP 和 StrategyQA 上——软思维方法设计的基础——潜在注入按预期行为：SoftCoT 和 EBM-CoT 都优于直接提示和零样本 CoT。LRT 在所有三个上都最强（例如 HumanEval 上 $37.8$ vs. EBM-CoT 的 $25.0$），表明即使在通用管道已经工作的地方，任务专用提议器和循环精化器也有帮助。在五个基准的平均值上，LRT 达到 $54.1$，而 EBM-CoT 为 $33.5$，零样本 CoT 为 $35.0$；值得注意的是，SoftCoT 的平均值（$29.5$）低于无推理的直接基线（$30.9$），因为其符号崩溃抵消了其自然语言增益。从经验上看，我们观察到 SoftCoT 和 EBM-CoT 都崩溃到跨实例预测近乎均匀的潜在表示，这可能在一定程度上解释了性能的急剧下降。注意，注入常量潜在表示与直接解码**不同**，因为这些向量仍然在模型的注意力模式中发挥非平凡的作用。

### 4.3 受控设置之外的参考点

表 1 保持解码器、提示、数据和预算固定。三个打破其中一个控制的比较仍然是有信息的，我们分别报告它们，以免被误认为是基线。

#### 思考模式提示

在思考模式下，使用 Qwen3 推荐的采样和 $32{,}768$ token 预算，相同的骨干在 Countdown-4 上达到 $85.3$，在 HumanEval 上达到 $92.1$，远高于 LRT；LRT 在 Sudoku（$49.2$ vs. $0.5$）和 MBPP（$51.5$ vs. $49.3$）上领先，思考模式在 StrategyQA 上略微领先（$76.4$ vs. $75.1\pm 2.3$，在一个标准差内）——而每样本花费 $8.9$ – $453.9$ TFLOP，相比 LRT 的 ${\approx}1$ – $2$。由此得出两点。我们的主张必须被理解为有限定范围的：LRT 以其成本的一小部分优于**提示的、非思考**的 CoT，而不是一般的测试时扩展。但弱提示设置也无法解释主要结果，因为 SoftCoT 和 EBM-CoT 使用与 LRT 相同的解码器、提示、数据和预算，在 Countdown-4 上仅达到 $5.9$ 和 $8.4$。同样值得注意的是，思考模式花费最多计算的任务 Sudoku，正是它失败的地方（$0.5$），而一个 $7$ M 循环精化器达到 $49.2$：token 空间搜索不能替代约束满足基础上的迭代计算。

#### 从头符号求解器

MGDM 和 TRM 几乎完美地求解 Sudoku（$96.9$，$97.2$），EqR 基本上完全求解（$99.8$），远高于 LRT 的 $49.2$。我们坦率地陈述：在 Sudoku 上，专用求解器比 LRT 好得多，冻结解码器路线牺牲了峰值符号准确性，换取一种也能处理语言的方法。两点观察限定了比较而非挽救它。首先，这些模型不迁移：为符号解码从头训练，它们根本没有语言接口。其次，它们的能力不均衡：TRM，LRT 采用的推理器，在 Countdown-4 上得分 $1.2$，尽管几乎完全求解了 Sudoku。我们将此部分归因于任务结构：Countdown-4 允许异常顺序的解决方案，即按顺序应用的算术运算链，这对没有序列建模先验的从头模型来说很难捕获，而 Sudoku 适合 TRM 的网格循环。诚实的警告是 TRM 本身不支持序列到序列任务；我们的适配（附录 B）很简单，可能存在更强的适配。核心要点仍然有效：没有**某种**顺序先验，TRM 在根本上顺序的任务上挣扎，而 LRT 正是围绕这种分工构建的。

#### 参数高效提示适应

在与 LRT 的 ${\approx}11$ M 匹配的可训练预算下，前缀调优在 Countdown-4 上达到 $12.5$，P-tuning v2 达到 $28.4$（附录 C），后者仅匹配无潜在表示的直接基线（$27.8$）：任务监督加上可训练软提示本身不能产生增益。使注入的向量实例条件化增加 $+13.6$（至 $42.0$），循环精化进一步增加 $+14.7$（至 $56.7$）。

### 4.4 扩展循环精化器

在 LRT 中，解码器被冻结，因此所有学习的计算都存在于提议器和精化器中——而在两者中，精化器是迭代推理发生的地方，使其容量成为自然的杠杆。表 1 使用 $7$ M 精化器，选择它是为了与 EBM-CoT 的能量模块保持平等（§3.3）；我们现在扩大它，而**其他一切保持固定**。

图 2：扩展循环精化器。当 TRM 精化器从 $7$ M 增长到 $28$ M 参数时，Countdown-4 和 HumanEval 上的通过率，冻结的 Qwen3-8B 解码器和提议器保持固定（指标如表 1）。两个任务都单调改善，在第一次加倍时增益最大；$7$ M 点是表 1 中报告的配置。

图 2 将 TRM 精化器扩展到 $7$ M、$14$ M 和 $28$ M 参数，并测量 Countdown-4 和 HumanEval。两者都单调改善：Countdown-4 从 $56.7$ 上升到 $66.3$ 再到 $69.1$，HumanEval 从 $37.8$ 上升到 $44.0$ 再到 $46.1$。增益在第一次加倍时最大（$+9.6$ 和 $+6.2$ 点），在 $28$ M 时减小（$+2.8$ 和 $+2.1$）。关键是，改进完全用精化器容量购买：$8$ B 解码器从不改变。因此，推理质量随承载计算的循环推理器扩展，独立于提供序列建模的大语言模型，而其他地方使用的 $7$ M 设置是一个保守的、参数匹配的操作点，具有明显的增长空间。

### 4.5 机制消融

§4.2 中的比较同时改变了两件事：相对于 LRT，SoftCoT 和 EBM-CoT 各自交换了**两者**——提议器（任务专用 $\rightarrow$ 通用）和精化器。我们现在隔离这两个组件。

#### 因子分解

LRT 配对一个提议器和一个精化器（§3.2，§3.3），因此自然消融是提议器 $\in\{$ 通用助手，任务专用 $\}$ 和精化器 $\in\{$ 无，能量，循环 $\}$ 的 $2{\times}3$ 网格。SoftCoT、EBM-CoT 和 LRT 是其六个单元格中的三个；表 3 填充其余部分，三个新单元格中的两个对应于读者可能期望的替代配对：**任务专用 + 无**是用我们的提议器替代的 SoftCoT，**任务专用 + 能量**是用我们的提议器替代的 EBM-CoT。报告所有六个单元格。保持精化器在**无**，将通用助手交换为任务专用提议器将平均值从 $12.3$ 提升到 $37.2$；保持提议器任务专用，循环精化器贡献大约是能量精化器增益的三倍（$+10.7$ vs. $+3.4$）。两者也相互作用——循环精化器在任务专用提议器上增加 $+10.7$，但在通用提议器上只增加 $+9.3$，并且在 Countdown-4 上，无论精化器如何，每个通用提议器单元格都低于直接基线（$27.8$）。单独任何一个组件都无法解释 LRT：提议器必须将基础潜在表示放在可用流形上，精化器才能对它们进行计算。

<table><tbody><tr><th></th><td>CD4</td><td>Sudoku</td><td>HEval</td><td>Avg.</td></tr><tr><th colspan="5">通用提议器</th></tr><tr><th>+ 无精化器</th><td>5.9</td><td>10.4</td><td>20.7</td><td>12.3</td></tr><tr><th>+ 能量精化器</th><td>8.4</td><td>17.2</td><td>25.0</td><td>16.9</td></tr><tr><th>+ 循环精化器</th><td>14.8</td><td>20.6</td><td>29.4</td><td>21.6</td></tr><tr><th colspan="5">任务专用提议器</th></tr><tr><th>+ 无精化器</th><td>42.0</td><td>38.5</td><td>31.2</td><td>37.2</td></tr><tr><th>+ 能量精化器</th><td>46.5</td><td>41.8</td><td>33.4</td><td>40.6</td></tr><tr><th>+ 循环精化器</th><td>56.7</td><td>49.2</td><td>37.8</td><td>47.9</td></tr></tbody></table>

表 3：提议器和精化器的因子消融。通用 + 无精化器是 SoftCoT，通用 + 能量是 EBM-CoT，任务专用 + 循环是 LRT；其他三行是新消融。这里 Avg. 是显示的三列的均值，**不是**表 1 的五个基准平均值。

#### 深度与容量

§4.4 按**参数**扩展了精化器；我们现在在固定参数下改变**深度**（附录 E）。具有**相同** $7$ M 预算但单次前馈传递的非循环精化器在 Countdown-4/HumanEval 上仅达到 $47.5/33.0$，而 LRT 的 $56.7/37.8$；在 $S{=}H{=}3$ 训练但**仅在测试时**展开更深的精化器持续改善，表明是收敛的迭代过程而非固定长度电路。#### 精化是增量式的

在每个高层循环后解码答案（附录G）显示准确率在展开过程中单调上升，而不是仅在最后一步出现，同时残差 $\lVert L^{(t)}-L^{(t-1)}\rVert$ 收缩至不动点：精化器执行的是增量式、收敛式计算，而非一次性校准。附录D确认每个设计选择都发挥了作用——重新生成 $L^{\star}$ 而非残差 $\Delta$，或仅在初始化时注入基础潜在表示，每种都会损失 $3$–$4$ 个平均点数。

### 4.6 计算发生在何处？

LRT结合了循环推理器和冻结的LLM，这自然引发一个担忧：增益是否仅来自TRM，而LLM被简化为转录设备？四项测量从两侧界定了答案。

**TRM单独无法完成工作**。作为独立求解器，它在Countdown-4上得分 $1.2$，而LRT为 $56.7$，并且根本无法处理自然语言基准（表2）：在五个基准中的四个上，TRM单独使用不仅更差，而且不适用，Sudoku是§4.3中提到的例外。**精化器需要流形上的潜在表示**。同一精化器应用于来自**通用**提议器的潜在表示在Countdown-4上仅达到 $14.8$（表3），低于无潜在表示的Direct基线 $27.8$：循环不是独立的引擎，将其锚定在解码器的表示空间才使其有用。**解码器承载负荷**。交换解码器会显著改变结果——Qwen3-8B、Llama-3.1-8B、Qwen3-4B的平均分别为 $54.1$、$51.8$、$49.0$（附录H）——在推理时移除指令 $I$ 损失 $3.4$ 个点（附录F）；如果解码器仅转录完成的答案，这两者都不应有太大影响，因为这些主干中的任何一个都能将答案语言化。**答案并未存储在潜在表示中**。在缓存的 $L^{\star}$ 上使用线性探针预测解码器是否会解决实例，达到 $57.5\%$，相比 $52.5\%$ 的多数类基线，而未精化的潜在表示处于随机水平（附录G）；即使是结果，更不用说答案字符串，也仅具有弱线性可读性。答案也不可能被记忆：Countdown-4评估对目标值进行了留出。

这些证据是收敛的但相关性的：线性探针仅界定**线性**可解码信息，解码器交换论证假设不同主干之间的语言化能力相当。我们声称计算分布在精化器和解码器之间，而非集中在任一方，而不是说我们已经测量了这种分配。

## 5 结论

我们提出了Latent Recurrent Thoughts (LRT)，它通过将任务专用提议器与基于TRM的循环精化器配对，使用冻结的LLM进行推理，训练涉及的参数少于 $0.2\%$：提议器将问题映射到冻结解码器可以使用的基础潜在表示，精化器在其上进行计算，发出有界的残差修正。在符号和自然语言推理中，LRT在相同解码器、提示、数据和预算下，相比先前的冻结解码器潜在注入方法有显著改进，并且优于预算匹配的零样本CoT；任何一个组件单独都不足够，计算分布在精化器和解码器之间，而非由任一方承载（§4.6）。该结果是有范围限制的——模块按任务族训练，大型测试时预算在某些任务上仍然更强——但在其范围内，冻结LLM前的小型循环模块提供了思维链原本外化的大部分计算链。

## 限制

#### 每任务模块及其对声明的成本

LRT保持解码器冻结，但针对每个任务族训练提议器和精化器。因此，它**不是**一个应用于零样本的单一通用模型：每个新任务都需要训练新模块，该方法最好被描述为冻结解码器的每任务训练潜在增强，而非通用推理方法。这界定了公平的比较类别：表1中的对照比较是针对其他训练的冻结解码器潜在模块，与提示方法的比较在匹配的推理预算下报告，思维模式提示作为不匹配的参考点单独报告（§4.3）。训练还依赖于答案监督，对于符号基准，依赖于生成合成训练集的能力——尽管附录C显示 $1{,}000$ 个Countdown-4示例已经达到 $52.7$，因此要求是**某些**答案标注数据，而非大量数据。即使这样的数据也不可用的任务仍然无法触及。

#### 泛化在任务内，而非跨任务

我们的Countdown-4评估对目标值进行了留出，因此报告的准确率确实反映了对未见实例的系统性泛化，而非记忆。但我们尚未测试**跨**任务或难度级别的迁移：在Countdown-4上训练的模块是否有助于更难的Countdown变体，或Sudoku模块是否有助于Kakuro，这些都未经测试，我们对此不作声明。每任务协议与SoftCoT和EBM-CoT一致，这使得比较受控，但跨任务通用性对所有三者都是一个开放问题。

#### 评估范围

我们的实验使用单个 $8$ B参数解码器和五个基准。附录H改变了解码器，但所有主干都具有可比规模；冻结解码器和小型循环推理器之间的分工是否在更大规模或更广泛的任务分布上成立，仍然是开放的。附录C的参数高效对照仅在Countdown-4上运行。

#### 方法注意事项

在Sudoku上，符号专用求解器仍然远远领先于LRT（表2）；冻结解码器路线用峰值符号准确率换取了一个也能处理自然语言的单一方法。精化器的循环展开增加了随深度增长的推理计算（附录E和I）。我们的机制分析（§4.5、§4.6、附录G）是相关性的：单调的中间解码曲线、收缩的潜在残差以及略高于基线的线性探针是关于计算发生位置的证据，而非证明，特别是探针仅界定线性可解码性。

## 参考文献

## 附录A 实现与训练细节

#### 架构

提议器是双向编码器：输入投影 $\mathrm{P}_{\!\downarrow}$ 将 $x$ 的解码器嵌入映射到工作宽度 $d^{\prime}{=}256$，两个预范数变换器块在附加到序列的 $K{=}32$ 个学习查询向量上注意，输出投影 $\mathrm{P}_{\!\uparrow}$ 将 $K$ 个基础潜在表示返回到解码器宽度 $d$。精化器重用同一类的一个转换块（具有独立权重）作为 $f$，以及投影 $\mathrm{P}^{\prime}_{\!\downarrow},\mathrm{P}^{\prime}_{\!\uparrow}$ 和学习的初始缓冲区 $z_{L}^{0},z_{H}^{0}$。表4分解了可训练参数；Qwen3-8B解码器始终冻结，因此LRT训练 $11.2$ M参数，约为其推理模型的 $0.14\%$。

| 组件 | 参数量 |
| --- | --- |
| 提议器 |  |
| 输入投影 $\mathrm{P}_{\!\downarrow}$ | 1.0M |
| 查询嵌入（$K{=}32$） | 0.008M |
| 2个编码器块 | 2.2M |
| 输出投影 $\mathrm{P}_{\!\uparrow}$ | 1.0M |
| 精化器 |  |
| 输入投影 $\mathrm{P}^{\prime}_{\!\downarrow}$ | 1.0M |
| 转换块 $f$ | 4.8M |
| 输出投影 $\mathrm{P}^{\prime}_{\!\uparrow}$ | 1.0M |
| 初始缓冲区 $z_{L}^{0},z_{H}^{0}$ | 0.2M |
| 可训练总计 | 11.2M |
| 冻结解码器（Qwen3-8B） | 8.2B |

表4：可训练参数分解；计数在工作宽度 $d^{\prime}{=}256$ 时为近似值。

#### 优化

两个阶段都使用AdamW（$\beta_{1}{=}0.9$，$\beta_{2}{=}0.999$，$\epsilon{=}10^{-8}$），带余弦学习率调度、$5\%$ 线性预热、权重衰减 $0.01$ 和梯度裁剪 $1.0$，使用bfloat16精度。阶段1以峰值学习率 $3{\times}10^{-4}$ 训练提议器；阶段2以 $2{\times}10^{-4}$ 训练精化器。两者都在单个 $96$ GB GPU上以批大小 $64$ 运行 $30$ 个epoch，使用梯度检查点。表5汇总了超参数。

| 超参数 | 值 |
| --- | --- |
| 优化器 | AdamW |
| 权重衰减 | $0.01$ |
| 学习率调度 | 余弦，$5\%$ 预热 |
| 峰值学习率（阶段1/阶段2） | $3{\times}10^{-4}$ / $2{\times}10^{-4}$ |
| 梯度裁剪 | $1.0$ |
| 批大小 | $64$ |
| 每阶段epoch数 | $30$ |
| 精度 | bfloat16 |
| 工作宽度 $d^{\prime}$ | $256$ |
| 潜在表示数 $K$ / $K_{\text{infer}}$ | $32$ / $4$ |
| 精化器展开 $S,H,T$ | $3,3,4$ |
| 残差惩罚 $\lambda$ | $0.01$ |
| 硬件 | $1{\times}96$ GB GPU |

表5：所有报告结果使用的LRT超参数。

#### 数据集

表6列出了大小和划分。Countdown-4实例按照[^16]生成，Sudoku谜题按照[^45]生成；HumanEval、MBPP和StrategyQA使用其公开划分。Countdown-4评估**对目标值进行留出**：测试集中的目标值不出现在训练中，因此报告的准确率反映了对未见目标的泛化，而非拟合合成分布。

#### 监督内容

LRT在不使用推理轨迹的情况下训练的声明限定于符号基准，我们在此说明完整情况。Countdown-4和Sudoku严格由最终答案监督；产生答案的搜索从未记录和使用。StrategyQA是唯一例外：在主要结果中，其目标文本是答案加上数据集的参考理由，遵循先前工作。评估不受影响——StrategyQA仅通过规范化的是/否答案的精确匹配评分，从不基于理由。为消除任何歧义，我们还用**仅答案**监督训练了StrategyQA：达到 $76.9$，而表1中报告的理由监督设置为 $75.1\pm 2.3$。因此理由对LRT的结果不是必需的，本文中没有基准依赖于轨迹监督。

| 数据集 | 来源 | 训练 | 评估 |
| --- | --- | --- | --- |
| Countdown-4 | 生成 | 100,000 | 1,000 |
| Sudoku | 生成 | 100,000 | 1,000 |
| HumanEval | 公开 | – | 164 |
| MBPP | 公开 | 374 | 500 |
| StrategyQA | 公开 | 2,061 | 229 |

表6：数据集大小。HumanEval仅用于评估；代码模块在MBPP训练划分上训练。

#### 推理

在测试时，提议器发出其 $K{=}32$ 个查询潜在表示，保留前 $K_{\text{infer}}{=}4$ 个（表13）；精化器运行完整的 $S{\times}H$ 递归，不使用停止梯度，解码器从 $[I;x;L^{\star}]$ 贪婪解码答案。

## 附录B 复现与评估注意事项

#### 基线复现

SoftCoT从作者发布的代码复现；EBM-CoT没有公开实现，从[^8]的描述复现。两者都使用相同的冻结Qwen3-8B解码器、相同的助手模型作为其通用提议器，以及与LRT相同的分阶段训练预算，因此差异反映了潜在模块而非主干或计算。为检查EBM-CoT复现的忠实性，我们在StrategyQA上进行比较，这是与原论文共享的唯一基准：[^8]报告的 $70.96$ 与我们复现的 $71.04$。尽管如此，复现的数字在他们未报告的基准上可能偏离作者的预期设置。

#### 思维模式与非思维模式

Qwen3暴露了一个"思维"模式，在回答前发出长内部轨迹。表1的所有行都使用**非思维**模式，以便提示基线和潜在方法花费可比的推理计算；这与官方技术报告数字有显著偏离，特别是在编码任务上。为验证偏差反映模式而非评估错误，我们在启用思维模式的情况下重新运行并复现了官方MBPP数字。这些运行作为参考点出现在表2中，并在§4.3中讨论。

思维模式运行使用Qwen3推荐的采样，预算为 $32{,}768$ token（Sudoku为 $38{,}912$），Countdown-4、Sudoku和MBPP使用固定随机测试子集（$n{=}300/200/300$）以限制花费的计算。表2中的两个条目带有脚注。Sudoku结果（$0.5$）**不是**截断伪影：200次生成中只有 $8$ 次在发出答案前被截断，因此思维模式准确率的上界为 ${\leq}4.5\%$，即使这八次全部正确；其余生成产生了完整但违反约束的网格。MBPP结果经过名称规范化，因为裸MBPP提示未固定所需的函数名，因此原始提取会对思维模式评分不足。

#### 将TRM适配到Countdown-4

Countdown-4是序列到序列任务，其中 $x$（四个输入整数和一个目标）和 $y$（算术表达式序列）占据不同空间。这与Sudoku不同，TRM直接在输入网格上操作，输出与输入形状相同。为适配TRM，我们构造填充序列 $[x,\text{PAD}]$，使模型通过双向注意力关注 $x$ token，并将答案写入填充位置。这是自然但不一定最优的构造，TRM的低Countdown-4得分应带着这一警告阅读（§4.3）；原生序列TRM留待未来工作。

## 附录C 参数高效基线与数据效率

#### 软提示单独能否解释增益？

一个自然的替代假设是LRT的改进来自任务监督加上解码器输入中的可训练参数，而非来自实例条件的潜在计算。表7直接在Countdown-4上测试这一点，使用两种参数高效提示适配方法，在相同数据上以匹配的 ${\approx}11$ M可训练预算训练。前缀调优[^29]达到 $12.5$，P-tuning v2[^31]达到 $28.4$——后者基本匹配无潜在表示的Direct基线（$27.8$）。两者都是**实例无关的**：它们学习每个问题共享的一个提示。使注入的向量实例条件化增加 $+13.6$（仅任务专用提议器，$42.0$），循环精化它们进一步增加 $+14.7$（$56.7$）。因此，增益需要对实例进行条件化并在该条件化上进行计算，而不仅仅是在输入处花费参数。

我们仅报告Countdown-4，因为它是最清晰区分这些方法的基准；将这些对照扩展到其余四个基准是直接的，但未运行。

| 方法 | 可训练 | CD4 |
| --- | --- | --- |
| Direct（无CoT） | 0 | 27.8 |
| 前缀调优[^29] | ${\approx}11$ M | 12.5 |
| P-tuning v2[^31] | ${\approx}11$ M | 28.4 |
| 仅任务专用提议器 | 4.2M | 42.0 |
| LRT（提议器+精化器） | 11.2M | 56.7 |

表7：在Countdown-4上以与LRT匹配的可训练预算进行参数高效提示适配。前缀调优和P-tuning v2学习跨实例共享的单一提示；提议器对实例进行条件化，精化器在该条件化上进行计算。

#### 增益是否用100k合成示例购买的？

符号训练集包含 $100{,}000$ 个生成实例，这引发了LRT的符号结果是否为数据规模伪影的问题。表8改变Countdown-4训练集大小，同时保持其他一切固定。曲线接近平坦：$1{,}000$ 个示例时为 $52.7$，$100{,}000$ 个示例时为 $56.7$——数据增加两个数量级换取 $4.0$ 个点。（$1$ k和 $5$ k之间的小非单调性在种子噪声范围内。）两个比较使这一点更清晰。首先，SoftCoT和EBM-CoT在**相同的** $100{,}000$ 个示例上训练，达到 $5.9$ 和 $8.4$：数据对它们可用但没有帮助。其次，LRT在 $1{,}000$ 个示例时（$52.7$）已经超过在 $100{,}000$ 上训练的所有其他冻结解码器方法。自然语言基准本身就是低资源的——MBPP有 $374$ 个训练示例，StrategyQA有 $2{,}061$ 个（表6）——LRT按给定的这些划分训练。

| CD4训练大小 | 1k | 5k | 10k | 100k |
| --- | --- | --- | --- | --- |
| LRT | 52.7 | 51.9 | 53.8 | 56.7 |

表8：Countdown-4精确求解率作为训练集大小的函数，架构、调度和评估保持固定。$100$ k列是表1中使用的设置。作为参考，在完整 $100$ k上训练的SoftCoT和EBM-CoT达到 $5.9$ 和 $8.4$。

## 附录D 精化器设计消融

表9对精化器的设计进行消融；每次运行将提议器、解码器和训练配方固定在表1设置，改变一个组件。用直接重新生成 $L^{\star}$ 替换残差参数化 $L^{\star}{=}L^{(0)}{+}\Delta$ 移除了对实例条件提议的锚定，损失平均 $3.9$ 个点。仅在精化器初始化时注入提议的基础 $u$——而非在每次快速更新时——损失 $3.2$ 个点，因为快速状态偏离了问题。将双时间尺度状态 $(z_{L},z_{H})$ 折叠为单一状态损失 $2.6$ 个点。通过所有 $45$ 次传递的完全反向传播，而非截断到最终循环，准确率基本不变（$-0.1$），同时相对截断变体使训练内存增加 ${\approx}6\times$，步骤时间增加 ${\approx}3\times$；因此截断展开是更好的操作点。

|  | CD4 | Sudoku | HEval | 平均 |
| --- | --- | --- | --- | --- |
| LRT（完整） | 56.7 | 49.2 | 37.8 | 54.1 |
| 重新生成 $L^{\star}$ | 49.3 | 43.0 | 34.1 | 50.2 |
| 仅在初始化时注入 $u$ | 51.0 | 44.5 | 35.0 | 50.9 |
| 单一状态 | 52.4 | 45.6 | 35.7 | 51.5 |
| 完全BPTT | 56.9 | 49.0 | 37.9 | 54.0 |

表9：精化器设计消融。每行相对LRT（完整）改变精化器的一个组件。平均是表1的五基准均值；仅显示三列。

表10扫描§3.5的残差惩罚 $\lambda$。当 $\lambda{=}0$ 时，残差 $\Delta$ 增长很大，精化的潜在表示漂移到通用的、实例无关的点；当 $\lambda{=}1.0$ 时，惩罚几乎完全抑制 $\Delta$，LRT崩溃到仅提议器的结果。贯穿始终使用的值 $\lambda{=}0.01$ 位于最优点。

| $\lambda$ | CD4 | 平均 | 相对 $\lVert\Delta\rVert$ |
| --- | --- | --- | --- |
| $0$ | 53.0 | 51.8 | $3.9\times$ |
| $0.001$ | 55.1 | 53.0 | $1.8\times$ |
| $0.01$ | 56.7 | 54.1 | $1.0\times$ |
| $0.1$ | 55.8 | 53.4 | $0.5\times$ |
| $1.0$ | 48.2 | 49.0 | $0.1\times$ |

表10：残差惩罚扫描。相对 $\lVert\Delta\rVert$ 是相对 $\lambda{=}0.01$ 设置的平均残差范数；平均是表1的五基准均值。

## 附录E 规模与深度

#### 测试时深度外推

表11取在 $S{=}H{=}3$（$9$ 个循环）训练的精化器，**仅在推理时**展开更多循环。准确率继续提高，与学习的转换近似收敛过程一致；我们未在这些深度训练精化器进行比较。

| 推理循环数 | CD4 | HEval |
| --- | --- | --- |
| $9$（= 训练） | 56.7 | 37.8 |
| $12$ | 57.9 | 38.3 |
| $15$ | 58.4 | 38.5 |

表11：测试时深度外推：在 $9$ 个循环训练的精化器，在推理时展开更深，无需重新训练。

#### 非循环对照

表12用等参数量（$7$ M）的非权重共享前馈精化器替换循环精化器。在匹配容量下，它落后循环精化器平均 $6.1$ 个点，将循环——而非参数——隔离为增益来源。

| 精化器 | 参数量 | CD4 | HEval | 平均 |
| --- | --- | --- | --- | --- |
| 循环（LRT） | 7M | 56.7 | 37.8 | 54.1 |
| 非循环 | 7M | 47.5 | 33.0 | 48.0 |

表12：在匹配参数量下的循环与非循环精化器。平均是表1的五基准均值。

#### 潜在表示数量与宽度

表13扫描推理潜在表示数量 $K_{\text{infer}}$（训练时 $K{=}32$ 固定）和工作宽度 $d^{\prime}$。$K_{\text{infer}}{=}4$ 最佳，在我们的设置上确认了从EBM-CoT采用的训练/推理不对称性；准确率在 $d^{\prime}{=}256$ 饱和，$d^{\prime}{=}512$ 增加精化器参数但增益可忽略。

#### 为什么训练时 $K{=}32$ 但测试时 $K_{\text{infer}}{=}4$？

我们从两个方向描述这种不对称性。**训练数量重要，推理数量不太重要**。用 $K{=}4$ 而非 $32$ 训练——匹配训练和测试——使Countdown-4崩溃到 $9.5$。检查显示格式良好但不正确的表达式，而非截断输出，因此这是容量失败，而非解码伪影：$32$ 个查询位置充当提议器双向传递内的草稿空间，塑造被读出的四个，即使其余被丢弃。在另一个方向，在推理时保留更多潜在表示**轻微且单调地**降低五基准平均——$K_{\text{infer}}{=}4,8,16,32$ 时为 $54.1$、$53.8$、$52.9$、$51.8$（表13）——每个设置都远高于SoftCoT（$29.5$）和EBM-CoT（$33.5$）。因此效果是稳健的，而非在LRT有利方向调优的刀刃边缘。**协议是继承的，而非事后选择的**：训练/推理不对称性和值 $4$ 来自EBM-CoT，其潜在表示数量消融在四附近达到峰值，我们对SoftCoT、EBM-CoT和LRT应用相同协议。

<table><tbody><tr><th></th><td>CD4</td><td>HEval</td><td>平均</td></tr><tr><th colspan="4">推理潜在表示数量 <math><semantics><msub><mi>K</mi> <mtext>infer</mtext></msub> <annotation>K_{\text{infer}}</annotation></semantics></math></th></tr><tr><th>    <math><semantics><mn>1</mn> <annotation>1</annotation></semantics></math></th><td>49.0</td><td>33.5</td><td>48.9</td></tr><tr><th>    <math><semantics><mn>2</mn> <annotation>2</annotation></semantics></math></th><td>53.8</td><td>36.0</td><td>52.0</td></tr><tr><th>    <math><semantics><mn>4</mn> <annotation>4</annotation></semantics></math></th><td>56.7</td><td>37.8</td><td>54.1</td></tr><tr><th>    <math><semantics><mn>8</mn> <annotation>8</annotation></semantics></math></th><td>56.2</td><td>37.9</td><td>53.8</td></tr><tr><th>    <math><semantics><mn>16</mn> <annotation>16</annotation></semantics></math></th><td>54.9</td><td>37.1</td><td>52.9</td></tr><tr><th>    <math><semantics><mn>32</mn> <annotation>32</annotation></semantics></math></th><td>53.0</td><td>36.4</td><td>51.8</td></tr><tr><th colspan="4">工作宽度 <math><semantics><msup><mi>d</mi> <mo>′</mo></msup> <annotation>d^{\prime}</annotation></semantics></math></th></tr><tr><th>    <math><semantics><mn>64</mn> <annotation>64</annotation></semantics></math></th><td>45.9</td><td>33.0</td><td>49.5</td></tr><tr><th>    <math><semantics><mn>128</mn> <annotation>128</annotation></semantics></math></th><td>51.4</td><td>35.6</td><td>52.3</td></tr><tr><th>    <math><semantics><mn>256</mn> <annotation>256</annotation></semantics></math></th><td>56.7</td><td>37.8</td><td>54.1</td></tr><tr><th>    <math><semantics><mn>512</mn> <annotation>512</annotation></semantics></math></th><td>57.0</td><td>38.0</td><td>54.3</td></tr></tbody></table>

表13：潜在表示数量 $K_{\text{infer}}$ 和工作宽度 $d^{\prime}$。默认值（$K_{\text{infer}}{=}4$，$d^{\prime}{=}256$）加粗。平均是表1的五基准均值。

## 附录F 训练协议消融

表14对训练协议进行消融。**联合**训练提议器和精化器，而非§3.5的两个阶段，损失平均 $3.1$ 个点且不太稳定，因为精化器适应仍在移动的提议器。在阶段2期间保持提议器**未冻结**变化很小（$-0.5$），因此冻结它——这允许缓存基础潜在表示——基本上是免费的。在推理时移除任务指令 $I$，仅让解码器从 $L^{\star}$ 工作，损失 $3.4$ 个点：潜在表示携带实例特定计算，但不携带解码器的指令遵循先验。

| 设置 | CD4 | 平均 |
| --- | --- | --- |
| LRT（两阶段，冻结提议器，带 $I$） | 56.7 | 54.1 |
| 联合训练 | 50.1 | 51.0 |
| 阶段2提议器未冻结 | 56.0 | 53.6 |
| 推理时无指令 $I$ | 52.0 | 50.7 |

表14：相对LRT的训练协议消融。平均是表1的五基准均值。

## 附录G 机制分析

#### 精化轨迹

图3(a)绘制了每个高层循环后从潜在表示解码的答案的准确率。准确率从提议的基础 $L^{(0)}$ 平滑上升到最终的 $L^{\star}$，而非在最后一步跳跃，因此中间潜在表示是部分正确的，精化器增量改进它们。

#### 潜在表示收敛

图3(b)跟踪残差 $\lVert L^{(t)}-L^{(t-1)}\rVert$，它几何收缩到小值：展开的精化器接近不动点。这是当循环精化被视为向任务条件吸引子松弛时[^3][^17][^25]期望的行为。

图3：精化动态。(a) 每个高层循环后从潜在表示解码的答案的准确率，从提议的基础 $L^{(0)}$（循环 $0$）到最终 $L^{\star}$（循环 $9$）。(b) 相同循环上的归一化潜在残差 $\lVert L^{(t)}-L^{(t-1)}\rVert$。准确率单调上升，而残差收缩到不动点。

#### 潜在表示编码什么

将每个精化的潜在表示解码到其最近的解码器token嵌入，产生与中间推理对齐的片段——Countdown-4的部分算术、Sudoku的候选数字——而非流畅文本，这与 $L^{\star}$ 以解码器消费但不语言化的形式携带计算一致。

#### 精化潜在表示上的线性探针

为更直接测试答案是否已存在于 $L^{\star}$ 中而解码器仅转录它（§4.6），我们缓存Countdown-4测试集的精化潜在表示，并在扁平化的 $K_{\text{infer}}{\times}d$ 表示上拟合逻辑回归探针，以预测二元标签：冻结解码器随后是否解决实例。探针在缓存潜在表示的 $80/20$ 训练/测试划分上拟合，通过在训练部分上交叉验证选择 $\ell_{2}$ 正则化，并在留出的 $20\%$ 上评估。它达到 $57.5\%$ 准确率，相比 $52.5\%$ 的多数类基线；未精化的 $L^{(0)}$ 上的相同探针处于随机水平。因此精化确实将**一些**结果相关信息写入潜在表示，但只有弱线性可读信息——预测实例**是否**会被解决比答案字符串本身容易得多。因为Countdown-4测试目标被留出（附录A），答案也不可能从训练中记忆到潜在表示中。我们将此报告为界定证据，而非证明：线性探针仅测量线性可解码性，非线性读取器可能提取更多。

#### 为什么通用潜在表示崩溃

表15报告了冻结解码器在不同潜在表示来源下对Countdown-4参考答案的负对数似然。来自通用助手提议器的潜在表示将NLL提高到**高于**无潜在表示基线——它们主动误导解码器——而任务专用和精化的潜在表示降低它。每个潜在表示到其最近解码器输入嵌入的平均余弦相似度显示原因：通用潜在表示远离解码器的输入流形，而任务专用和精化的潜在表示保持接近它。

| 潜在表示来源 | NLL $\downarrow$ | 余弦相似度 |
| --- | --- | --- |
| 无（Direct） | 2.41 | – |
| 通用提议器 | 3.07 | 0.07 |
| 任务专用，基础 $L^{(0)}$ | 1.58 | 0.31 |
| LRT，精化 $L^{\star}$ | 1.12 | 0.34 |

表15：冻结解码器在Countdown-4上对参考答案的负对数似然，以及每个潜在表示到其最近解码器输入嵌入的平均余弦相似度。

## 附录H 跨解码器通用性

表16交换冻结解码器。LRT在每个主干上仍远高于表1的冻结解码器基线，更强的解码器产生更强的LRT，这与解码器提供序列先验而训练的模块提供迭代计算的分工一致。

| 冻结解码器 | CD4 | Sudoku | HEval | 平均 |
| --- | --- | --- | --- | --- |
| Qwen3-8B（主要） | 56.7 | 49.2 | 37.8 | 54.1 |
| Llama-3.1-8B | 53.9 | 46.0 | 35.2 | 51.8 |
| Qwen3-4B | 51.2 | 43.1 | 33.0 | 49.0 |

表16：使用不同冻结解码器的LRT。平均是表1的五基准均值。

## 附录I 计算与效率

表17比较推理成本。LRT仅注入 $K_{\text{infer}}{=}4$ 个潜在向量并直接解码答案，相比零样本CoT必须生成 ${\approx}210$ 个思维链token；$45$ 次精化器传递作用于 $7$ M参数块，相对 $8$ B解码器的单次前向传递增加很少。净延迟低于零样本CoT，尽管增加了递归。

| 方法 | 解码 | 精化器 | 延迟 |
| --- | --- | --- | --- |
|  | token数 | 传递次数 |  |
| 零样本CoT | ${\approx}210$ | – | $1.00$ |
| SoftCoT | 仅答案 | – | $0.39$ |
| LRT | 仅答案 | $45$ | $0.34$ |

表17：推理成本。延迟相对同一硬件上的零样本CoT（${\approx}3.2$ 秒/示例；LRT ${\approx}1.1$ 秒/示例）。

#### 训练成本

表18报告训练方面，上述推理表未涵盖。两个阶段都在单个 $96$ GB GPU上以批大小 $64$ 运行 $30$ 个epoch。主要成本是通过冻结的 $8$ B解码器的前向传递，而非 $11$ M可训练模块；因为阶段2冻结提议器，基础潜在表示 $L^{(0)}$ 预先计算一次并缓存，因此阶段2完全跳过提议器的前向传递。截断梯度展开是使深度递归可负担的：通过所有 $45$ 次传递的完全反向传播使峰值训练内存增加 ${\approx}6\times$，步骤时间增加 ${\approx}3\times$，准确率差异为 $0.1$ 个点（附录D），因此截断严格是更好的操作点，而非准确率妥协。

| 阶段2精化器训练 | 峰值内存 | 步骤时间 |
| --- | --- | --- |
| 截断展开（使用） | $1.0\times$ | $1.0\times$ |
| 通过 $45$ 次传递的完全BPTT | ${\approx}6\times$ | ${\approx}3\times$ |

表18：精化器的训练成本，归一化到贯穿始终使用的截断展开配置，在单个 $96$ GB GPU上。通过所有 $45$ 次传递的完全反向传播在数倍内存和步骤时间下不买来准确率（附录D）。

## 附录J 潜在风险

与任何涉及大语言模型的研究一样，我们的工作存在滥用风险：我们提出的技术原则上可能被适配以生成恶意代码或其他有害输出。这一担忧对专门关注增强LLM推理能力的项目更为严重，因为更强的推理也可能放大模型产生复杂有害内容的能力。
## 附录 K 工件的许可证、参数和预期用途

本研究使用了若干现有的科学工件——预训练语言模型、基线代码、软件包和评估数据集——并产生了新的工件。我们在下文记录每个工件的许可证或使用条款、我们依赖的软件包的实现和参数设置，并确认我们的使用符合各工件发布时的预期用途。我们还说明我们创建的工件的预期用途及其与原始访问条件的兼容性。

### K.1 现有工件

#### 预训练模型

冻结解码器在各自的开放权重许可证下使用。Qwen3-8B 和 Qwen3-4B [^43] 在 Apache License 2.0 下发布，Llama-3.1-8B 在 Llama 3.1 Community License Agreement 下使用。TRM 循环推理器 [^26]（我们将其重新用作 LRT 精化器）由其作者在 MIT License 下发布。所有这些许可证都允许出于研究目的的使用、复制、修改和再分发。这些模型作为通用研究工件发布，用于研究和构建语言和推理系统，我们的使用——作为冻结解码器和学术研究中潜在推理的精化器模块——符合所述的预期用途。

#### 基线代码

我们从作者公开发布的实现中复现 SoftCoT [^42]，该实现在 NTUITIVE Dual License Agreement（一种非商业许可证，允许出于学术研究目的使用、复制、修改和分发衍生作品）下分发。我们的使用严格用于非商业学术研究，因此符合这些条款。EBM-CoT [^8] 没有公开实现；我们的结果来自我们根据方法描述编写的独立重新实现，并在与我们自己的代码相同的许可证下发布。

#### 评估数据集

HumanEval [^6] 在 MIT License 下发布，MBPP [^1] 在 Creative Commons Attribution 4.0 International License (CC BY 4.0) 下发布。StrategyQA [^18] 根据其公开发布附带的条款分发用于研究用途；我们仅使用其公开分割。这些数据集的创建和发布都是作为评估 NLP 系统推理能力的基准，我们仅将它们用于学术研究中的基准评估——这正是它们的预期和分发用途。我们通过其标准公开分割使用每个数据集，不再分发底层数据。

#### 生成数据

Countdown-4 和 Sudoku 训练和评估集由我们分别按照 [^16] 和 [^45] 的公开程序综合生成。它们不包含第三方或人工编写的内容，也不是从任何访问受限的来源衍生的。

#### 软件包和参数设置

所有训练在 PyTorch (torch 2.11.0+cu128) 中实现，并基于 Hugging Face transformers 库 (4.57.6)，使用 accelerate 1.10.1、einops 0.8.1 和 xformers 0.0.35；数值和数据工具使用 numpy 2.4.4、scipy 1.16.2、scikit-learn 1.7.2 和 pydantic 2.11.7。Qwen3 和 Llama-3.1 解码器与其官方预训练分词器一起加载，问题使用每个解码器的原生分词器以默认设置进行分词；不应用额外的文本规范化或词干提取。优化使用 PyTorch 的 AdamW 实现，超参数见附录 A（$\beta_{1}{=}0.9$、$\beta_{2}{=}0.999$、$\epsilon{=}10^{-8}$、权重衰减 $0.01$、梯度裁剪 $1.0$、余弦调度，5% 预热）。推理使用 SGLang 提供服务（sglang 0.5.12、flashinfer 0.6.11.post1、flash-attn 4.0.0b14、httpx 0.28.1）；所有报告的结果使用贪婪解码，因此不涉及采样温度、top-$p$ 或 top-$k$ 参数。对于评估，HumanEval 和 MBPP 上的 pass@1 使用官方 human-eval 执行工具 [^6] 计算，$k{=}1$，只有当贪婪解码的函数通过工具沙盒中的所有提供的单元测试时，问题才算解决。Countdown-4 和 Sudoku 的精确求解率由我们自己的检查器计算，该检查器验证解码的答案满足任务约束（达到目标的有效算术表达式，或完整且一致的数独网格）。StrategyQA 准确率是对规范化的 yes/no 答案的精确匹配。我们不使用 ROUGE、BLEU 或其他学习的或 n-gram 评分包。所有包版本在我们代码发布的 requirements 文件中固定。

### K.2 我们创建的工件

我们在 MIT License 下发布我们的 LRT 实现，位于 [https://github.com/czl-david/latent-recurrent-thoughts](https://github.com/czl-david/latent-recurrent-thoughts)。这些工件的预期用途是关于潜在推理和冻结解码器方法的非商业研究；这在附带文档中明确说明。这一预期用途与我们的工作所基于的每个工件的访问条件兼容：Qwen3、TRM、HumanEval 和基线代码的宽松许可证允许研究重用和再分发，Llama 3.1 Community License 在其归属和命名要求下允许研究使用，MBPP 的 CC BY 4.0 条款允许归属重用。我们发布的工件不包含或再分发 MBPP、HumanEval 或 StrategyQA 数据本身；它们仅包含我们自己的代码、我们训练的模块权重和我们生成的合成数据。与为研究目的访问的数据的衍生物应保留在研究环境中的原则一致，我们将分发的工件限制为研究用途，并要求任何衍生作品保留兼容的、面向研究的条款。

## 附录 L AI 助手的使用

我们在实现过程中使用了基于 AI 的编码助手进行次要的、非实质性的帮助，仅限于自动补全、样板代码和调试建议等常规任务。我们还使用了 AI 写作助手来检查语法并提高手稿中措辞的清晰度。

[^1]: J. Austin, A. Odena, M. Nye, M. Bosma, H. Michalewski, D. Dohan, E. Jiang, C. Cai, M. Terry, Q. Le, and C. Sutton Program synthesis with large language models. arXiv preprint arXiv:2108.07732. External Links: [Link](https://arxiv.org/abs/2108.07732) Cited by: §K.1, §4.1.

[^2]: J. Baek, M. Jo, M. Kim, M. Ren, Y. Bengio, and S. Ahn Generative recursive reasoning. arXiv preprint arXiv:2605.19376. External Links: [Link](https://arxiv.org/abs/2605.19376) Cited by: §1, §2.

[^3]: S. Bai, J. Z. Kolter, and V. Koltun Deep equilibrium models. In Advances in Neural Information Processing Systems (NeurIPS), External Links: [Link](https://arxiv.org/abs/1909.01377) Cited by: Appendix G, §2.

[^4]: M. Besta, N. Blach, A. Kubicek, R. Gerstenberger, M. Podstawski, L. Gianinazzi, J. Gajda, T. Lehmann, H. Niewiadomski, P. Nyczyk, and T. Hoefler Graph of thoughts: solving elaborate problems with large language models. In Proceedings of the AAAI Conference on Artificial Intelligence, Vol. 38, pp. 17682–17690. External Links: [Link](https://arxiv.org/abs/2308.09687) Cited by: §1, §2.

[^5]: T. B. Brown, B. Mann, N. Ryder, M. Subbiah, J. Kaplan, P. Dhariwal, et al. Language models are few-shot learners. In Advances in Neural Information Processing Systems (NeurIPS), External Links: [Link](https://arxiv.org/abs/2005.14165) Cited by: §1, §2.

[^6]: M. Chen, J. Tworek, H. Jun, Q. Yuan, H. P. d. O. Pinto, J. Kaplan, H. Edwards, Y. Burda, N. Joseph, G. Brockman, et al. Evaluating large language models trained on code. arXiv preprint arXiv:2107.03374. External Links: [Link](https://arxiv.org/abs/2107.03374) Cited by: §K.1, §K.1, §4.1.

[^7]: X. Chen, A. Zhao, H. Xia, X. Lu, H. Wang, Y. Chen, W. Zhang, J. Wang, W. Li, and X. Shen Reasoning beyond language: a comprehensive survey on latent chain-of-thought reasoning. arXiv preprint arXiv:2507.16782. External Links: [Link](https://arxiv.org/abs/2507.16782) Cited by: §2.

[^8]: Z. Chen, S. Cui, D. Ye, Y. Zhang, Y. Bian, and T. Zhu Think consistently, reason efficiently: energy-based calibration for implicit chain-of-thought. arXiv preprint arXiv:2511.07124. External Links: [Link](https://arxiv.org/abs/2511.07124) Cited by: §K.1, Appendix B, §1, §2, §4.1, Table 1, footnote 2.

[^9]: J. Cheng and B. Van Durme Compressed chain of thought: efficient reasoning through dense representations. arXiv preprint arXiv:2412.13171. External Links: [Link](https://arxiv.org/abs/2412.13171) Cited by: §1, §2.

[^10]: M. Dehghani, S. Gouws, O. Vinyals, J. Uszkoreit, and L. Kaiser Universal transformers. In International Conference on Learning Representations (ICLR), External Links: [Link](https://arxiv.org/abs/1807.03819) Cited by: §2.

[^11]: Y. Deng, Y. Choi, and S. Shieber From explicit CoT to implicit CoT: learning to internalize CoT step by step. arXiv preprint arXiv:2405.14838. External Links: [Link](https://arxiv.org/abs/2405.14838) Cited by: §2.

[^12]: Y. Deng, K. Prasad, R. Fernandez, P. Smolensky, V. Chaudhary, and S. Shieber Implicit chain of thought reasoning via knowledge distillation. arXiv preprint arXiv:2311.01460. External Links: [Link](https://arxiv.org/abs/2311.01460) Cited by: §2.

[^13]: Y. Du, S. Li, and I. Mordatch Compositional visual generation with energy based models. In Advances in Neural Information Processing Systems (NeurIPS), External Links: [Link](https://arxiv.org/abs/2004.06030) Cited by: §2.

[^14]: Y. Du, S. Li, J. B. Tenenbaum, and I. Mordatch Learning iterative reasoning through energy minimization. In International Conference on Machine Learning (ICML), External Links: [Link](https://arxiv.org/abs/2206.15448) Cited by: §2.

[^15]: Y. Du, J. Mao, and J. B. Tenenbaum Learning iterative reasoning through energy diffusion. In International Conference on Machine Learning (ICML), External Links: [Link](https://arxiv.org/abs/2406.11179) Cited by: §2.

[^16]: K. Gandhi, D. Lee, G. Grand, M. Liu, W. Cheng, A. Sharma, and N. D. Goodman Stream of search (SoS): learning to search in language. In Conference on Language Modeling (COLM), External Links: [Link](https://arxiv.org/abs/2404.03683) Cited by: Appendix A, §K.1, §4.1.

[^17]: J. Geiping, S. McLeish, N. Jain, J. Kirchenbauer, S. Singh, B. R. Bartoldson, B. Kailkhura, A. Bhatele, and T. Goldstein Scaling up test-time compute with latent reasoning: a recurrent depth approach. In Advances in Neural Information Processing Systems (NeurIPS), pp. 41340–41391. External Links: [Link](https://arxiv.org/abs/2502.05171) Cited by: Appendix G, §2.

[^18]: M. Geva, D. Khashabi, E. Segal, T. Khot, D. Roth, and J. Berant Did Aristotle use a laptop? a question answering benchmark with implicit reasoning strategies. Transactions of the Association for Computational Linguistics (TACL) 9, pp. 346–361. External Links: [Document](https://dx.doi.org/10.1162/tacl%5Fa%5F00370), [Link](https://aclanthology.org/2021.tacl-1.21/) Cited by: §K.1, §4.1.

[^19]: A. Giannou, S. Rajput, J. Sohn, K. Lee, J. D. Lee, and D. Papailiopoulos Looped transformers as programmable computers. In International Conference on Machine Learning (ICML), pp. 11398–11442. External Links: [Link](https://arxiv.org/abs/2301.13196) Cited by: §2.

[^20]: S. Goyal, Z. Ji, A. S. Rawat, A. K. Menon, S. Kumar, and V. Nagarajan Think before you speak: training language models with pause tokens. In International Conference on Learning Representations (ICLR), External Links: [Link](https://arxiv.org/abs/2310.02226) Cited by: §2.

[^21]: D. Guo, D. Yang, H. Zhang, J. Song, R. Zhang, R. Xu, Q. Zhu, et al. DeepSeek-R1 incentivizes reasoning in LLMs through reinforcement learning. Nature 645, pp. 633–638. External Links: [Document](https://dx.doi.org/10.1038/s41586-025-09422-z), [Link](https://doi.org/10.1038/s41586-025-09422-z) Cited by: §1, §2.

[^22]: S. Hao, S. Sukhbaatar, D. Su, X. Li, Z. Hu, J. Weston, and Y. Tian Training large language models to reason in a continuous latent space. In Conference on Language Modeling (COLM), External Links: [Link](https://arxiv.org/abs/2412.06769) Cited by: §1, §2, §4.1.

[^23]: N. Houlsby, A. Giurgiu, S. Jastrzebski, B. Morrone, Q. de Laroussilhe, A. Gesmundo, M. Attariyan, and S. Gelly Parameter-efficient transfer learning for NLP. In International Conference on Machine Learning (ICML), External Links: [Link](https://arxiv.org/abs/1902.00751) Cited by: §4.1.

[^24]: E. J. Hu, Y. Shen, P. Wallis, Z. Allen-Zhu, Y. Li, S. Wang, L. Wang, and W. Chen LoRA: low-rank adaptation of large language models. In International Conference on Learning Representations (ICLR), External Links: [Link](https://arxiv.org/abs/2106.09685) Cited by: §4.1.

[^25]: B. Huang, Z. Geng, and J. Z. Kolter Equilibrium reasoners: learning attractors enables scalable reasoning. In International Conference on Machine Learning (ICML), External Links: [Link](https://arxiv.org/abs/2605.21488) Cited by: Appendix G, §1, §2, Table 2.

[^26]: A. Jolicoeur-Martineau Less is more: recursive reasoning with tiny networks. arXiv preprint arXiv:2510.04871. External Links: [Link](https://arxiv.org/abs/2510.04871) Cited by: §K.1, §1, §2, §3.3, Table 2.

[^27]: T. Kojima, S. S. Gu, M. Reid, Y. Matsuo, and Y. Iwasawa Large language models are zero-shot reasoners. In Advances in Neural Information Processing Systems (NeurIPS), External Links: [Link](https://arxiv.org/abs/2205.11916) Cited by: §1, §2, §4.1.

[^28]: B. Lester, R. Al-Rfou, and N. Constant The power of scale for parameter-efficient prompt tuning. In Proceedings of the 2021 Conference on Empirical Methods in Natural Language Processing (EMNLP), pp. 3045–3059. External Links: [Document](https://dx.doi.org/10.18653/v1/2021.emnlp-main.243), [Link](https://aclanthology.org/2021.emnlp-main.243/) Cited by: §1.

[^29]: X. L. Li and P. Liang Prefix-tuning: optimizing continuous prompts for generation. In Proceedings of the 59th Annual Meeting of the Association for Computational Linguistics (ACL), pp. 4582–4597. External Links: [Document](https://dx.doi.org/10.18653/v1/2021.acl-long.353), [Link](https://aclanthology.org/2021.acl-long.353/) Cited by: Appendix C, Table 7, §1, §4.1.

[^30]: L. Liu, J. Pfeiffer, J. Wu, J. Xie, and A. Szlam Deliberation in latent space via differentiable cache augmentation. In International Conference on Machine Learning (ICML), pp. 39261–39274. External Links: [Link](https://proceedings.mlr.press/v267/liu25bc.html) Cited by: §2.

[^31]: X. Liu, K. Ji, Y. Fu, W. Tam, Z. Du, Z. Yang, and J. Tang P-Tuning: prompt tuning can be comparable to fine-tuning across scales and tasks. In Proceedings of the 60th Annual Meeting of the Association for Computational Linguistics (Volume 2: Short Papers), pp. 61–68. External Links: [Document](https://dx.doi.org/10.18653/v1/2022.acl-short.8), [Link](https://aclanthology.org/2022.acl-short.8/) Cited by: Appendix C, Table 7, §4.1.

[^32]: M. Nye, A. J. Andreassen, G. Gur-Ari, H. Michalewski, J. Austin, D. Bieber, D. Dohan, A. Lewkowycz, M. Bosma, D. Luan, C. Sutton, and A. Odena Show your work: scratchpads for intermediate computation with language models. arXiv preprint arXiv:2112.00114. External Links: [Link](https://arxiv.org/abs/2112.00114) Cited by: §1, §2.

[^33]: J. Pfau, W. Merrill, and S. R. Bowman Let's think dot by dot: hidden computation in transformer language models. In Conference on Language Modeling (COLM), External Links: [Link](https://arxiv.org/abs/2404.15758) Cited by: §2.

[^34]: Z. Shen, H. Yan, L. Zhang, Z. Hu, Y. Du, and Y. He CODI: compressing chain-of-thought into continuous space via self-distillation. In Proceedings of the 2025 Conference on Empirical Methods in Natural Language Processing (EMNLP), pp. 677–693. External Links: [Link](https://aclanthology.org/2025.emnlp-main.36/) Cited by: §1, §2, §4.1.

[^35]: C. Snell, J. Lee, K. Xu, and A. Kumar Scaling LLM test-time compute optimally can be more effective than scaling parameters for reasoning. In International Conference on Learning Representations (ICLR), External Links: [Link](https://arxiv.org/abs/2408.03314) Cited by: §1, §2.

[^36]: D. Su, H. Zhu, Y. Xu, J. Jiao, Y. Tian, and Q. Zheng Token assorted: mixing latent and text tokens for improved language model reasoning. In International Conference on Machine Learning (ICML), pp. 57144–57163. External Links: [Link](https://proceedings.mlr.press/v267/su25g.html) Cited by: §1, §2, §4.1.

[^37]: W. Tan, J. Li, J. Ju, Z. Luo, R. Song, and J. Luan Think silently, think fast: dynamic latent compression of LLM reasoning chains. In Advances in Neural Information Processing Systems (NeurIPS), pp. 4646–4668. External Links: [Link](https://arxiv.org/abs/2505.16552) Cited by: §2.

[^38]: G. Wang, J. Li, Y. Sun, X. Chen, C. Liu, Y. Wu, M. Lu, S. Song, and Y. Abbasi Yadkori Hierarchical reasoning model. arXiv preprint arXiv:2506.21734. External Links: [Link](https://arxiv.org/abs/2506.21734) Cited by: §1, §2.

[^39]: X. Wang, J. Wei, D. Schuurmans, Q. V. Le, E. H. Chi, S. Narang, A. Chowdhery, and D. Zhou Self-consistency improves chain of thought reasoning in language models. In International Conference on Learning Representations (ICLR), External Links: [Link](https://arxiv.org/abs/2203.11171) Cited by: §1, §2, §4.1.

[^40]: J. Wei, X. Wang, D. Schuurmans, M. Bosma, B. Ichter, F. Xia, E. H. Chi, Q. V. Le, and D. Zhou Chain-of-thought prompting elicits reasoning in large language models. In Advances in Neural Information Processing Systems (NeurIPS), External Links: [Link](https://arxiv.org/abs/2201.11903) Cited by: §1, §2.

[^41]: Y. Xu, X. Guo, Z. Zeng, and C. Miao SoftCoT++: test-time scaling with soft chain-of-thought reasoning. arXiv preprint arXiv:2505.11484. External Links: [Link](https://arxiv.org/abs/2505.11484) Cited by: §2, §4.1.

[^42]: Y. Xu, X. Guo, Z. Zeng, and C. Miao SoftCoT: soft chain-of-thought for efficient reasoning with LLMs. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), pp. 23336–23351. External Links: [Link](https://aclanthology.org/2025.acl-long.1137/) Cited by: §K.1, §1, §2, §4.1, §4.1, Table 1.

[^43]: A. Yang, A. Li, B. Yang, B. Zhang, B. Hui, et al. Qwen3 technical report. arXiv preprint arXiv:2505.09388. External Links: [Link](https://arxiv.org/abs/2505.09388) Cited by: §K.1, §1, §4.1.

[^44]: S. Yao, D. Yu, J. Zhao, I. Shafran, T. L. Griffiths, Y. Cao, and K. Narasimhan Tree of thoughts: deliberate problem solving with large language models. In Advances in Neural Information Processing Systems (NeurIPS), External Links: [Link](https://arxiv.org/abs/2305.10601) Cited by: §1, §2.

[^45]: J. Ye, J. Gao, S. Gong, L. Zheng, X. Jiang, Z. Li, and L. Kong Beyond autoregression: discrete diffusion for complex reasoning and planning. In International Conference on Learning Representations (ICLR), External Links: [Link](https://arxiv.org/abs/2410.14157) Cited by: Appendix A, §K.1, §2, §4.1, Table 2.

[^46]: E. Zelikman, Y. Wu, J. Mu, and N. D. Goodman STaR: bootstrapping reasoning with reasoning. In Advances in Neural Information Processing Systems (NeurIPS), External Links: [Link](https://arxiv.org/abs/2203.14465) Cited by: §1, §2.

[^47]: Z. Zhang, X. He, W. Yan, A. Shen, C. Zhao, S. Wang, Y. Shen, and X. E. Wang Soft thinking: unlocking the reasoning potential of LLMs in continuous concept space. In Advances in Neural Information Processing Systems (NeurIPS), pp. 168990–169012. External Links: [Link](https://arxiv.org/abs/2505.15778) Cited by: §2.

[^48]: H. Zhu, S. Hao, Z. Hu, J. Jiao, S. Russell, and Y. Tian Reasoning by superposition: a theoretical perspective on chain of continuous thought. In Advances in Neural Information Processing Systems (NeurIPS), pp. 79931–79963. External Links: [Link](https://arxiv.org/abs/2505.12514) Cited by: §2.

[^49]: R. Zhu, T. Peng, T. Cheng, X. Qu, J. Huang, D. Zhu, H. Wang, K. Xue, X. Zhang, Y. Shan, et al. A survey on latent reasoning. arXiv preprint arXiv:2507.06203. External Links: [Link](https://arxiv.org/abs/2507.06203) Cited by: §2.
