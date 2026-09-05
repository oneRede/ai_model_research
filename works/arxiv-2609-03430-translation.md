---
sourceTitle: "Random Attention: Rethinking KV Cache Eviction for Efficient Reasoning"
sourceUrl: "https://arxiv.org/html/2609.03430v1"
sourceRequestedUrl: "https://arxiv.org/html/2609.03430v1"
sourceAdapter: "generic"
sourceCapturedAt: "2026-09-05T15:12:01.534Z"
sourceConversionMethod: "defuddle"
sourceKind: "generic/article"
sourceLanguage: "en"
title: "Random Attention：重新审视 KV Cache 驱逐以实现高效推理"
translatedAt: "2026-09-05T23:20:00Z"
targetLanguage: "zh-CN"
arxivId: "2609.03430"
authors: "Heng Wang, Jielin Qiu, Wenting Zhao, Cheng Qian, Liangwei Yang, Jiawei Han, Heng Ji, Silvio Savarese, Shelby Heinecke, Huan Wang"
affiliations: "Salesforce AI Research, University of Illinois Urbana-Champaign"
publishedDate: "2026-09-03"
translationMode: "refined"
pipelineRunId: "batch-20260905-231106"
pipelineSource: "translate/batch-20260905-231106/works-ready/arxiv-2609-03430-translation.md"
sourceFigureCount: 3
---

# Random Attention：重新审视 KV Cache 驱逐以实现高效推理

**作者**：Heng Wang¹'²，Jielin Qiu¹，Wenting Zhao¹，Cheng Qian¹'²，Liangwei Yang¹，Jiawei Han²，Heng Ji²，Silvio Savarese¹，Shelby Heinecke¹，Huan Wang¹

**机构**：¹Salesforce AI Research，²University of Illinois Urbana-Champaign

**论文链接**：https://arxiv.org/abs/2609.03430  
**代码仓库**：https://github.com/SalesforceAIResearch/Random-Attention

---

## 摘要

大语言模型在需要扩展推理的任务上表现优异，但长思维链使得 KV cache（键值缓存）成为严重的内存瓶颈。现有的 KV cache 压缩方法遵循同一范式：根据某种估计为每个缓存 token（标记）打分以评估其后续重要性，并保留得分最高的 token。我们证明**选择信号几乎不贡献任何价值**。

**Random Attention** 保留 prompt（提示）并在每个注意力头内均匀随机驱逐，完全不计算任何得分；在四个模型和六个推理任务上，它与最强的先前驱逐方法性能相当，同时在 vLLM 部署中提供比后者高 32–43% 的吞吐量。

对照实验解释了这一现象：

1. **prompt 是缓存中的脆弱部分**——选择器之间的大部分差异仅在于其选择信号是否恰好保留了 prompt
2. **推理轨迹在两个层面实现自我保护**：
   - 文本层面：模型在工作时重述其仍然需要的内容
   - 跨注意力头层面：每个头保留轨迹的独立副本

因此，一旦 prompt 安全，随机抽样就能保留足够的模型所需副本，无需打分来挑选它们。

---
# Random Attention：重新审视 KV Cache 驱逐以实现高效推理

Heng Wang Affiliation: Salesforce AI Research Affiliation: University of Illinois Urbana-Champaign    Jielin Qiu Affiliation: Salesforce AI Research    Wenting Zhao Affiliation: Salesforce AI Research    Cheng Qian Affiliation: Salesforce AI Research Affiliation: University of Illinois Urbana-Champaign    Liangwei Yang Affiliation: Salesforce AI Research    Jiawei Han Affiliation: University of Illinois Urbana-Champaign    Heng Ji Affiliation: University of Illinois Urbana-Champaign    Silvio Savarese Affiliation: Salesforce AI Research    Shelby Heinecke Affiliation: Salesforce AI Research    Huan Wang Affiliation: Salesforce AI Research

<svg id="p1.pic1" height="317.3" overflow="visible" version="1.1" viewBox="0 0 650 317.3" width="650"><g style="--ltx-stroke-color:#000000;--ltx-fill-color:#000000;" fill="#000000" stroke="#000000" stroke-width="0.4pt" transform="translate(0,317.3) matrix(1 0 0 -1 0 0)"><g style="--ltx-fill-color:#C9DDE8;" fill="#C9DDE8" fill-opacity="1.0"><path style="stroke:none" d="M 0 16.47 L 0 300.83 C 0 309.93 7.37 317.3 16.47 317.3 L 633.53 317.3 C 642.63 317.3 650 309.93 650 300.83 L 650 16.47 C 650 7.37 642.63 0 633.53 0 L 16.47 0 C 7.37 0 0 7.37 0 16.47 Z"></path></g><g style="--ltx-fill-color:#EEF6FA;" fill="#EEF6FA" fill-opacity="1.0"><path style="stroke:none" d="M 1.25 16.47 L 1.25 300.83 C 1.25 309.24 8.06 316.06 16.47 316.06 L 633.53 316.06 C 641.94 316.06 648.75 309.24 648.75 300.83 L 648.75 16.47 C 648.75 8.06 641.94 1.25 633.53 1.25 L 16.47 1.25 C 8.06 1.25 1.25 8.06 1.25 16.47 Z"></path></g><g fill-opacity="1.0" transform="matrix(1.0 0.0 0.0 1.0 23.38 239.55)"><foreignObject style="--ltx-fo-width:37.91em;--ltx-fo-height:4.23em;--ltx-fo-depth:15.82em;font-size:10pt;" height="277.45" overflow="visible" transform="matrix(1 0 0 -1 0 58.52)" width="524.57"><span id="p1.pic1.1" style="width:37.91em;"><span id="p1.pic1.1.1"><span id="p1.pic1.1.1.1" style="font-size:120%;--ltx-fg-color:#275A7A;">摘要</span></span> <span id="p1.pic1.1.2"><span id="p1.pic1.1.2.1" style="--ltx-fg-color:#1B2730;">大语言模型在需要扩展推理的任务上表现优异，但长思维链使得 KV cache（键值缓存）成为严重的内存瓶颈。现有的 KV cache 压缩方法遵循同一范式：根据某种估计为每个缓存 token（标记）打分以评估其后续重要性，并保留得分最高的 token。我们证明选择信号几乎不贡献任何价值。<em id="p1.pic1.1.2.1.1">Random Attention</em> 保留 prompt（提示）并在每个注意力头内均匀随机驱逐，完全不计算任何得分；在四个模型和六个推理任务上，它与最强的先前驱逐方法性能相当，同时在 vLLM 部署中提供比后者高 <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="32"><semantics><mn style="--ltx-fg-color:#1B2730;" mathcolor="#1B2730">32</mn> <annotation encoding="application/x-tex">32</annotation></semantics></math> – <math xmlns="http://www.w3.org/1998/Math/MathML" display="inline" data-latex="43\%"><semantics><mrow><mn style="--ltx-fg-color:#1B2730;" mathcolor="#1B2730">43</mn> <mo style="--ltx-fg-color:#000000;" mathcolor="#000000">%</mo></mrow> <annotation encoding="application/x-tex">43\%</annotation></semantics></math> 的吞吐量。对照实验解释了这一现象：1) prompt 是缓存中的脆弱部分，选择器之间的大部分差异仅在于其选择信号是否恰好保留了 prompt；2) 推理轨迹在两个层面实现自我保护：文本层面（模型在工作时重述其仍然需要的内容）和跨注意力头层面（每个头保留轨迹的独立副本），因此一旦 prompt 安全，随机抽样就能保留足够的模型所需副本，无需打分来挑选它们。我们的代码已公开发布于 <a href="https://github.com/SalesforceAIResearch/Random-Attention" title="">https://github.com/SalesforceAIResearch/Random-Attention</a>。</span></span></span></foreignObject></g></g></svg>

## 1 引言

图 1：(a) 在表 1 和表 5 的六个推理任务上的平均准确率，压缩比为 ${\sim}4\times$：Random Attention 在每个模型上都与最强的先前驱逐方法性能相当（14B 和 32B 模型上与 TriAttention 的小差距主要由代码推理驱动，其中长 prompt 消耗了预算，详见 §4.2）。(b) 在 $32$ k token 生成下的 vLLM 服务吞吐量（表 4）；标签给出了 Random Attention 相对于完整注意力的倍数及其相对于 TriAttention 的优势：由于无需打分过程，它提供了高 $32$ – $43\%$ 的吞吐量。

推理模型 [^9] [^28] [^1] 通过生成长达数万 token 的思维链来解决困难问题。键值（KV）cache 随生成长度线性增长，造成严重的内存瓶颈。为解决这一问题，人们开发了 KV cache 驱逐方法，通过保持固定的 KV cache 条目预算并在解码过程中丢弃其余部分。现有的 KV cache 驱逐方法遵循同一范式：根据某种估计为每个缓存 token 打分以评估其后续重要性，并保留得分最高的 token。这一研究路线是一系列更优打分方法的演进，从累积注意力 [^43]、近期窗口的注意力 [^21]、结合冗余的注意力 [^3]，到值向量幅度 [^5] 和位置相关的键统计量 [^26]。每个新得分都基于与任务准确率相关的启发式观察，所有这些方法背后的前提是得分决定了压缩下的准确率。

我们直接测试了这一前提，并证明选择信号几乎不贡献任何价值。*Random Attention* 保留 prompt 并在每个注意力头内均匀随机驱逐，完全不计算任何得分。在四个模型（Qwen3-4B、14B 和 32B，以及 Phi-4-reasoning）和六个涵盖数学、科学和代码的推理任务上，它与最强基线性能相当（图 1a），甚至在主要结果表的 60 个基线比较中有 31 个显著领先。通过 vLLM 集成提供服务时，在 $32$ k token 生成下，它比最强基线每秒提供多 $32$ – $43\%$ 的 token，因为它从不运行打分过程（图 1b）。该表中唯一一个基线显著领先的单元格是 Qwen3-32B 上的代码推理，§4.2 中追溯到 prompt 长度而非选择信号。换句话说，选择信号在均匀随机选择之外几乎不贡献任何价值。

两个对照实验解释了原因。首先，prompt 是缓存中的脆弱部分。先前的驱逐器在 prompt 是否存活上存在差异，有些通过规则固定它，有些将其留给得分，因此一旦给每个方法相同的规则（保留 prompt），它们之间的大部分差距就消失了，每个方法恰好获得其得分曾经丢失的问题部分（§5.1）。其次，推理轨迹实现自我保护。它在两个层面冗余存储：在文本中，因为模型重述其仍在使用的内容；跨注意力头，因为每个头持有每个 token 的独立副本，驱逐决定按头决定哪些副本消亡。植入事实探测显示模型从仍持有事实的头中读取：一个头保留的事实几乎从未被检索，多个头保留的事实几乎总是被检索，而存活副本的形态无关紧要（§5.2）。一旦 prompt 安全，随机抽样就能保留足够的模型所需副本；信号仍能购买的是罕见的仅陈述一次且从未重述的事实，而推理轨迹很少产生这样的事实（§5.3）。

我们的发现有两个实践意义。首先，Random Attention 本身就是一个可部署的方法。它无需校准、无需调优、无需打分过程，是我们在相同准确率下测量的最快驱逐器，因此是在内存预算下服务推理模型的合理默认选择，也是任何新选择信号在匹配预算和匹配 prompt 保护下必须击败的基线。其次，这些发现重新定向了驱逐研究应优化的内容。驱逐器的准确率由其保护的内容决定，而非其如何对其余部分排序，这将开放问题转移到保护仍然重要的地方：如何为长 prompt 分配预算，尤其是在代码任务中，保护整个 prompt 会消耗缓存预算的相当一部分；以及如何恢复罕见的仅陈述一次的事实，只有依赖内容的信号才能保留这些事实（§5.3）。

## 2 预备知识

#### 设置

我们研究*解码期间的 KV cache 驱逐*。这是推理模型创造的场景：一个回答短（例如 $200$ token）数学问题的模型可能生成非常长的思维链（例如超过 $10{,}000$ token）。驱逐在缓存达到预算后永久丢弃键值对，这限制了内存但有不可恢复损失的风险；因此它不同于稀疏注意力*选择*，后者仅关注子集但将每对保留在内存中，因此仍随序列长度线性增长。下文所有内容都涉及驱逐。

#### 符号表示

令 $t$ 索引解码步骤。在步骤 $t$，一个注意力头持有 $N$ 个缓存的键值对 $(k_{i},v_{i})$，$i=1,\dots,N$，其中 $k_{i},v_{i}\in\mathbb{R}^{d}$，$i$ 是产生该对的 token 的位置；位置 $1,\dots,\ell_{\mathrm{p}}$ 是 prompt。该头从当前查询 $q_{t}\in\mathbb{R}^{d}$ 形成其输出为

$$
o_{t}=\sum_{i\leq N}\alpha^{(t)}_{i}v_{i},\qquad\alpha^{(t)}_{i}=\frac{\exp\!\big(q_{t}^{\top}k_{i}/\sqrt{d}\big)}{\sum_{j\leq N}\exp\!\big(q_{t}^{\top}k_{j}/\sqrt{d}\big)},
$$

其中 $\alpha^{(t)}_{i}$ 是步骤 $t$ 的查询在位置 $i$ 上放置的注意力权重（$\sum_{i\leq N}\alpha^{(t)}_{i}=1$）。我们用 $v_{ij}$ 表示 $v_{i}$ 的第 $j$ 个坐标，用 $\|k_{i}\|$ 表示 $k_{i}$ 的范数。驱逐决策在每个层和每个 KV 头中独立做出，这是标准做法；我们通篇省略这两个索引。

#### 具有预算 $K$ 和缓冲区 $r$ 的周期性驱逐

我们采用 [^3] 和 [^5] 的解码阶段框架。缓存保持一个持久的 $K$ 个键值对的预算加上一个 $r\ll K$ 个最近键值对的缓冲区，缓冲区从不打分。每个解码步骤追加一个键值对，因此缓冲区每 $r$ 步填满一次并触发驱逐：候选集 $\mathcal{C}_{t}$ 中的每个候选 $i$（缓冲区外的缓存位置）从策略特定规则接收一个实值得分 $s_{i}$，该规则可能依赖于整个缓存和过去的查询，保留得分最高的 $K$ 个候选，

$$
\mathcal{S}_{t}\;=\;\operatorname{top-}\!K_{\,i\in\mathcal{C}_{t}}\;s_{i},
$$

将每个头的缓存恢复到 $K+r$ 个条目。驱逐是单调的：被丢弃的键值对永久消失，如同在有内存限制的部署中。驱逐方法主要在 $s$ 上有所不同。

#### 作为 $s$ 选择的基线

我们用上述符号表示每个先前方法的 $s$，每个得分在驱逐步骤 $t$ 评估。StreamingLLM [^36] 没有得分：它保留最初几个（注意力汇聚点）位置和最近的缓冲区。H2O [^43] 保留自进入缓存以来接收最多注意力的位置，$s_{i}=\sum_{t^{\prime}=i}^{t}\alpha^{(t^{\prime})}_{i}$。SnapKV [^21] 仅使用最后 $w$ 个查询，$s_{i}=\sum_{t^{\prime}=t-w+1}^{t}\alpha^{(t^{\prime})}_{i}$，在相邻位置上进行最大池化。R-KV [^3] 将 SnapKV 得分与冗余项混合，$s_{i}=\lambda\,s^{\mathrm{Snap}}_{i}+(1-\lambda)\,(1-\bar{c}_{i})$，其中 $\lambda\in[0,1]$，$\bar{c}_{i}=\frac{1}{N-1}\sum_{j\neq i}\cos(k_{i},k_{j})$ 是 $k_{i}$ 与其他缓存键的平均余弦相似度，以避免重复保留重述的事实。VaSE [^5] 对值而非键打分：它保留具有最大值范围 $\max_{j}v_{ij}-\min_{j}v_{ij}$ 的 $n_{\mathrm{large}}<K$ 个位置，并通过按 SnapKV 得分成比例采样位置来填充剩余的 $K-n_{\mathrm{large}}$ 个槽位。TriAttention [^26] 根据位置到当前查询的距离打分，$s_{i}=f(t-i)$，其中 $f$ 是三角级数，其系数根据该头的查询和键的集中度按头校准，并与 $\|k_{i}\|$ 结合。

## 3 Random Attention

Random Attention 是一个无信号的驱逐策略，由两个结构性选择定义。其直觉是将不可替代的输入与模型生成的轨迹分离：问题仅陈述一次，如果被驱逐则无法恢复，而轨迹在生成过程中重新访问并重述其中间结果。我们保护前者并对后者使用随机采样：

1. 保护问题。位置 $1,\dots,\ell_{\mathrm{p}}$，整个预填充（系统 prompt、对话模板和问题），永不被驱逐。
2. 分散其余部分，按头进行。每个剩余的缓存位置接收独立同分布的均匀随机得分，每个 KV 头独立保留其 top-$K$。无信号采样将保留的预算均匀分散在整个轨迹上，并在每个头中以不同方式分散。

在 §2 的符号表示中，完整方法为

$$
s_{i}\;=\;\begin{cases}+\infty,&i\leq\ell_{\mathrm{p}}\quad\text{(prompt)},\\[2.0pt]
u_{i}\sim\mathrm{Uniform}(0,1),&\text{其他情况},\end{cases}
$$

在每次驱逐时按 KV 头独立抽取；方程 2 用四行代码完成其余工作：

算法 1 Random Attention 打分（一次驱逐事件；按层运行）

批大小 $B$；KV 头数量 $H_{\mathrm{kv}}$；缓存位置数量 $S$；prompt 长度 $\ell_{\mathrm{p}}$；预算 $K$

$\mathrm{keep}$，每个 KV 头保留的 $K$ 个位置，形状 $(B,\ H_{\mathrm{kv}},\ K)$

$s\leftarrow\mathrm{rand}(B,\ H_{\mathrm{kv}},\ S)$ $\triangleright$ 每个缓存位置、每个 KV 头的独立同分布均匀得分

$s[\,:,\ :,\ 0\!:\!\ell_{\mathrm{p}}\,]\leftarrow+\infty$ $\triangleright$ 强制保留问题

$\mathrm{keep}\leftarrow\operatorname{topk}(s,\ K)$ $\triangleright$ 每个 KV 头的独立 top-$K$

返回 $\mathrm{keep}$

每次驱逐的成本是一个 $\mathrm{rand}$ 和一个 $\operatorname{topk}$。这是我们能写出的最弱选择信号：Random Attention 既是一个可部署的方法，也是一个零假设。任何在匹配预算下无法击败它的基于信号的选择器都没有从其信号中提取可用信息。

## 4 实验

### 4.1 设置

#### 基线

我们与 §2 的四个驱逐方法进行比较：SnapKV、R-KV、VaSE 和 TriAttention，每个都以相同预算按发布版本运行（详细配置见附录 F）。完整注意力（无驱逐）是上限。§5.1 的诊断额外使用*近期+prompt*（保留对应于 prompt 的 KV cache，用连续的近期窗口填充，StreamingLLM 风格 [^36]）。所有方法都使用 FlashAttention-2 内核 [^8] 评估，不使用 PagedAttention [^19]。

#### 模型和任务

我们在六个涵盖数学、科学和代码的推理任务上评估 Qwen3-4B、Qwen3-14B、Qwen3-32B [^39] 和 Phi-4-reasoning（14B）[^1]：MATH500 [^15] [^22]（$500$ 个问题）、GPQA-Diamond（GPQA-D）[^30]（$198$ 个问题）、AIME 2025 和 2026（各 $30$ 个问题，作为一个合并的 AIME 列报告）和 HMMT（$60$ 个问题）通过 MathArena [^2]，以及 LiveCodeBench-v6 medium [^17]（$383$ 个问题；通过真实测试执行的 pass@1）。生成使用每个模型发布的采样设置（Qwen3 模型的温度为 $0.6$，Phi-4-reasoning 为 $0.8$；所有模型的 nucleus $p{=}0.95$），每个结果重复为独立采样运行：MATH500 重复 $2$ 次，GPQA-D 和 LiveCodeBench 重复 $4$ 次，AIME 和 HMMT 重复 $16$ 次。论文中的每个准确率都是这些重复运行的平均值。主网格将每个任务的预算固定在其典型轨迹的 ${\sim}4\times$ 压缩（LiveCodeBench 为 ${\sim}3\times$）；每个任务的每头预算 $K$ 出现在表 1 的标题中，详见附录 F。我们将最大生成长度设置为 32,768（32k）token。

#### 指标和统计

主要指标是准确率，判断最终框出的答案是否正确（遵循 [^5] 和 [^11]）。每个声称的优势都通过配对的、问题聚类的百分位自助法（$95\%$ 置信区间）加精确符号检验进行验证；显著低于 Random Attention 的网格单元格被灰化。

### 4.2 主要结果

表 1 展示了 Qwen3-4B、Phi-4-reasoning 和 Qwen3-32B 的性能；Qwen3-14B 在附录 A 中在中间规模上复现了该模式。配对检验显示 Random Attention 在表的 $60$ 个基线单元格中有 $31$ 个显著领先，仅在一个单元格中显著落后。

表 1：在每个任务的 ${\sim}4\times$ 压缩（LiveCodeBench：${\sim}3\times$）下的 KV cache 驱逐准确率；标题给出每个任务的每头 KV 预算 $K$（§2）。粗体：每列的最佳驱逐方法；灰化：显著低于 Random Attention（配对聚类自助法 + 符号检验，95%）。

<table><tbody><tr><th></th><td>MATH500</td><td>GPQA-D</td><td>AIME</td><td>HMMT</td><td>LiveCodeBench</td></tr><tr><th></th><td><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>1024</mn></mrow> <annotation>K{=}1024</annotation></semantics></math></td><td><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>2048</mn></mrow> <annotation>K{=}2048</annotation></semantics></math></td><td><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>4096</mn></mrow> <annotation>K{=}4096</annotation></semantics></math></td><td><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>4096</mn></mrow> <annotation>K{=}4096</annotation></semantics></math></td><td><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>3072</mn></mrow> <annotation>K{=}3072</annotation></semantics></math></td></tr><tr><th colspan="6">Qwen3-4B</th></tr><tr><th>Full</th><td>0.939</td><td>0.562</td><td>0.642</td><td>0.462</td><td>0.807</td></tr><tr><th>SnapKV</th><td>0.703</td><td>0.369</td><td>0.418</td><td>0.395</td><td>0.507</td></tr><tr><th>R-KV</th><td>0.810</td><td>0.482</td><td>0.494</td><td>0.371</td><td>0.712</td></tr><tr><th>VaSE</th><td>0.809</td><td>0.461</td><td>0.596</td><td>0.421</td><td>0.700</td></tr><tr><th>TriAttention</th><td>0.864</td><td>0.533</td><td>0.592</td><td>0.437</td><td>0.755</td></tr><tr><th>Random Attention (ours)</th><td>0.874</td><td>0.530</td><td>0.610</td><td>0.438</td><td>0.744</td></tr><tr><th colspan="6">Phi-4-reasoning</th></tr><tr><th>Full</th><td>0.922</td><td>0.707</td><td>0.677</td><td>0.444</td><td>0.697</td></tr><tr><th>SnapKV</th><td>0.844</td><td>0.442</td><td>0.502</td><td>0.343</td><td>0.314</td></tr><tr><th>R-KV</th><td>0.909</td><td>0.636</td><td>0.643</td><td>0.440</td><td>0.621</td></tr><tr><th>VaSE</th><td>0.853</td><td>0.562</td><td>0.520</td><td>0.354</td><td>0.373</td></tr><tr><th>TriAttention</th><td>0.891</td><td>0.684</td><td>0.633</td><td>0.431</td><td>0.652</td></tr><tr><th>Random Attention (ours)</th><td>0.910</td><td>0.678</td><td>0.662</td><td>0.430</td><td>0.667</td></tr><tr><th colspan="6">Qwen3-32B</th></tr><tr><th>Full</th><td>0.950</td><td>0.703</td><td>0.715</td><td>0.559</td><td>0.886</td></tr><tr><th>SnapKV</th><td>0.816</td><td>0.476</td><td>0.541</td><td>0.450</td><td>0.609</td></tr><tr><th>R-KV</th><td>0.857</td><td>0.638</td><td>0.613</td><td>0.472</td><td>0.779</td></tr><tr><th>VaSE</th><td>0.868</td><td>0.597</td><td>0.680</td><td>0.524</td><td>0.797</td></tr><tr><th>TriAttention</th><td>0.887</td><td>0.683</td><td>0.677</td><td>0.508</td><td>0.834</td></tr><tr><th>Random Attention (ours)</th><td>0.891</td><td>0.683</td><td>0.664</td><td>0.509</td><td>0.806</td></tr></tbody></table>

#### 选择信号在数学和科学推理上不带来任何收益

在 MATH500 和 GPQA-D 上，Random Attention 在每个模型上都显著击败 VaSE 和 SnapKV，并在 Qwen3-4B 上显著击败 R-KV。在这些任务上没有选择器显著击败它：确实出现的领先优势（TriAttention 在两个 GPQA-D 单元格上领先 $0.3$ – $0.6$ 点）都在噪声范围内。

#### 在竞赛数学上没有选择器领先

包括 AIME 和 HMMT 在内的竞赛数学任务使得比较依赖于更小且更困难的样本。在每个问题 $16$ 次采样运行下，SnapKV 在每个模型上仍显著落后于 Random Attention，R-KV 在 Qwen3 模型上、VaSE 在 Phi-4-reasoning 上也是如此；表 1 中没有选择器在任一任务上显著高于 Random Attention，名义上的领先双向运行：VaSE 在 Qwen3-32B 上以 $1.7$ 和 $1.5$ 点的优势领先，而对于两种方法在 $30$ 个问题集上的运行间标准差为 $\pm 5$ 点。这些任务仅在预算紧缩时才产生分化（§4.3），并且此时对 Random Attention 有利。

#### 在代码推理上，由于 prompt 更长，大多数基于信号的选择器崩溃

LiveCodeBench 是唯一存在大差距的任务：SnapKV 在每个模型上比 Random Attention 损失 $20$ – $35$ 点，VaSE 在 Phi-4-reasoning 上崩溃（$0.373$，落后 $29$ 点）并在三个模型中的两个上被灰化，R-KV 也是如此。TriAttention 和 Random Attention 在 Qwen3-4B 和 Phi-4-reasoning 上持平，而 TriAttention 在 Qwen3-32B 上领先约 3 点，这是主网格中唯一的显著基线胜利。prompt 是代码任务的区别所在。LiveCodeBench 的 prompt 平均 $557$ token，在相同分词器下是 MATH500 的六倍，最长的可能消耗 $K{=}3072$ 预算的一半。因此未能捕获 prompt 的选择器在这里比在其他任何地方损失更多；我们在下一节中展示保护 prompt 可以弥合 SnapKV 和 VaSE 的差距（§5.1）。Random Attention 本身固定每个 prompt token，因此在代码推理上，其预算的大部分且可变的份额在选择开始之前就已花费；代码 prompt 的大部分是脚手架（I/O 格式、工具说明），更智能的规则可能会压缩而非整体固定，我们将此留给未来工作，因为 Random Attention 作为零假设的价值在于没有任何需要调优的东西。

图 2：Qwen3-4B 和 Phi-4-reasoning 在四个数学和科学任务上从 $2\times$ 到 $16\times$ 压缩的准确率；虚线标记完整注意力。

### 4.3 压缩压力扩大差距，在每个系列中

图 2 展示了 Qwen3-4B 和 Phi-4-reasoning 在四个数学和科学任务上从 $2\times$ 到 $16\times$ 压缩的性能，两个系列讲述了相同的故事：在 $2\times$ 时，每个方法都接近完整注意力；随着预算紧缩，Random Attention 与 TriAttention 保持持平，而两者与 VaSE 的差距扩大。LiveCodeBench 被排除在扫描之外，因为仅其 prompt 就无法适应小预算。

## 5 为什么选择信号收益如此之少

推理中的 KV cache 内容可以分为两类。prompt 仅陈述一次且永不再次陈述。工作状态（即解决方案所基于的中间推理步骤）在模型推理时不断写入和重写。我们展示第一类是脆弱的，方法在如何处理它上存在差异；第二类具有足够的冗余性，对其进行随机抽样就能保留模型仍需要的内容。

表 2：保护 prompt 前后的性能。R-KV 的增益从未超过 $1.9$ 点，SnapKV 在所有地方都有增益，VaSE 仅在 Phi-4-reasoning 上有实质性增益。

<table><tbody><tr><th></th><td colspan="4">Qwen3-4B</td><td colspan="4">Phi-4-reasoning</td></tr><tr><th></th><td colspan="2">MATH500</td><td colspan="2">GPQA-D</td><td colspan="2">MATH500</td><td colspan="2">GPQA-D</td></tr><tr><th>方法</th><td>仅得分</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td><td>仅得分</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td><td>仅得分</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td><td>仅得分</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td></tr><tr><th>SnapKV</th><td>0.703</td><td>0.829 +12.6</td><td>0.369</td><td>0.492 +12.3</td><td>0.844</td><td>0.889 +4.5</td><td>0.442</td><td>0.667 +22.5</td></tr><tr><th>R-KV</th><td>0.810</td><td>0.812 +0.2</td><td>0.482</td><td>0.471 -1.1</td><td>0.909</td><td>0.902 -0.7</td><td>0.636</td><td>0.655 +1.9</td></tr><tr><th>VaSE</th><td>0.809</td><td>0.812 +0.3</td><td>0.461</td><td>0.470 +0.9</td><td>0.853</td><td>0.895 +4.2</td><td>0.562</td><td>0.664 +10.2</td></tr><tr><th>近期窗口</th><td>0.246</td><td>0.843 +59.7</td><td>0.093</td><td>0.519 +42.6</td><td>0.665</td><td>0.884 +21.9</td><td>0.323</td><td>0.658 +33.5</td></tr><tr><th>Random Attention</th><td>0.459</td><td>0.874 +41.5</td><td>0.231</td><td>0.530 +29.9</td><td>0.759</td><td>0.910 +15.1</td><td>0.434</td><td>0.678 +24.4</td></tr></tbody></table>

### 5.1 Prompt 是脆弱的部分

方法在 prompt 上存在分歧。TriAttention 默认保留整个输入，而 VaSE、R-KV 和 SnapKV 默认仅保留汇聚点 token [^36] [^14]，将每个槽位留给得分，因此跨论文的比较也在比较保护机制 [^6]。给每个方法相同的规则将得分与保护分离（表 2），一个模式决定了结果：*规则根据每个方法的得分曾经丢失的问题数量向其支付回报*，通过按轮次记录每个选择器保留了多少 prompt 来测量（附录 D）。SnapKV 的得分保留的 prompt 最少，总是有增益，在 Phi-4-reasoning GPQA-D 上增益高达 $22.5$ 点；VaSE 仅在其保留失败的地方有增益，在 Qwen3-4B 上增益很少，但在 Phi-4-reasoning 上增益 $+4.2$ 和 $+10.2$ 点，其 prompt 长度是前者的两到三倍；R-KV 保留的最多，增益从未超过 $1.9$ 点（存活率见附录 D）。一旦每个方法都保留 prompt，三个基线在每个设置中都落在彼此 $2.2$ 点以内。在 Phi-4-reasoning 上，它们也落在 Random Attention（不对任何内容排序）约两点以内；在 Qwen3-4B 上，所有三者都残留 $4$ – $6$ 点低于 Random Attention，而 R-KV 和 VaSE 已经保留了那里的大部分 prompt，从规则中几乎没有获得任何收益。两个模型上的代码推理、Qwen3-4B 上的竞赛数学和 32B 上的 GPQA-D（附录 C）显示相同的模式：规则弥合了每个大且方法特定的差距，而残留的差距更小且对 Random Attention 有利。因此基线之间的大部分差异是 prompt。无论它们的得分在此之外添加什么都很小，而残留的差距是赤字：在 prompt 受保护的情况下，每个学习的得分仍落后于不对任何内容排序的策略。

两个无信号行从另一侧说明了同一点。没有规则，近期窗口将所有预算分配给近期轨迹而不分配给 prompt，得分低至 $0.09$，Random Attention 仅以均匀速率保留 prompt，降至 $0.23$ – $0.76$。有了规则，同样的两个策略不会丢失任何重要的东西：Random Attention 在每个设置中都是最佳策略，简单的近期窗口在每个设置中都在最佳基线的两点以内。丢失 prompt 是灾难性的，随机切割轨迹不是，这使得 prompt 成为缓存中的脆弱部分。同样的混淆解释了其他人在先前工作中报告的随机保留与基于信号的选择之间的大差距 [^41] [^23]：他们的随机基线表现不佳，因为 prompt 丢失了。
### 5.2 工作状态实现自我保护

缓存的其余部分是模型自身的推理轨迹（工作状态），它在两个层面上冗余存储。第一层冗余存在于文本中，[^3] 已经证明：推理轨迹会重新陈述它们仍在使用的内容，因此一个重要的值很少只存在于一个位置。第二层冗余是跨注意力头的：每个 KV 头都缓存每个 token 的自己副本，驱逐策略针对每个头决定哪些副本被丢弃。只有当所有 KV 头恰好都丢弃某个 token 时，它才会真正丢失。

我们通过一个植入事实探测实验展示了模型如何利用第二层跨注意力头冗余。将一个合成事实（例如 Let zq = 4729；每次使用全新的变量和值）插入到真实的模型生成的 MATH500 推理轨迹中，并在末尾附加一个需要该值的问题。事实被植入在问题之前 $1{,}536$ 个 token 的位置，因此在两者之间缓存被驱逐 $15$ 次（其他距离见附录 B）；问题本身始终保留。我们控制的是哪些键值头保留该事实：一个*条件*是选定的头集合，在这些头中事实的 token 被固定，而从其他所有头中驱逐该事实，其他所有内容则运行标准的按头均匀驱逐。两个指标衡量存活下来的内容。*检索率*是贪婪解码在问题处重现该值的轨迹比例。由于检索率在最困难的条件下降至零，一个分级的*召回率*在那里进行比较：

$$
R\;=\;\frac{\sum_{i}\bigl(\mathrm{LP}_{i}-\mathrm{LP}_{i}^{\mathrm{del}}\bigr)}{\sum_{i}\bigl(\mathrm{LP}_{i}^{\mathrm{kept}}-\mathrm{LP}_{i}^{\mathrm{del}}\bigr)},
$$

其中 $\mathrm{LP}_{i}$ 是模型在被测试条件下为轨迹 $i$ 的正确值分配的对数概率，$\mathrm{LP}_{i}^{\mathrm{kept}}$ 和 $\mathrm{LP}_{i}^{\mathrm{del}}$ 是在每个缓存中保留该事实和从每个缓存中删除该事实时的相同量。因此 $R{=}1$ 意味着存活的副本与从不驱逐该事实的价值相当，$R{=}0$ 则意味着它们没有任何价值。每个条件在相同的 $250$ – $500$ 个植入轨迹上评分。该探测实验揭示了模型以两种方式利用冗余。

#### 副本在头之间汇聚

注意力头具有专业化：Qwen3-4B 的八个键值头中只有三个能单独保留该事实的可用轨迹，这与 [^35] 的检索头专业化一致，即使这三个头单独也很弱：最佳单个头在 $3\%$ 的试验中产生该值，次优的在 $1\%$ 中。但读取并不依赖任何一个头：同样的两个头一起在 $60\%$ 的试验中产生该事实，三个头在 $83\%$ 中，所有八个头在 $99\%$ 中（图 3a）。因此汇聚是强超加性的，一对头的价值是其单头之和的许多倍，它甚至跨事实工作：两个值保存在*不同*的头中，答案都需要它们时，一起给出 $R{=}0.31$，而单独时为 $0.10$ 和 $0.16$（图 3b）。对于驱逐策略，结果是直接的：只要*某些*头保留副本，值就保持可用，这正是独立的按头抽取所最大化的。在真实的 MATH500 轨迹上，这种额外覆盖甚至不需要：共享抽取（每个头中相同的随机位置）在 $4\times$ 和 $8\times$ 时得分与 Random Attention 相差 $0.3$ 分以内（附录 D），因为文本层面的冗余已经保留了重述的副本；跨注意力头层面承载了文本未重述的内容，这正是探测实验的范围。

#### 副本的形状无关紧要

我们逐 token 地将事实分散到各个头中，使得没有两个连续 token 共享一个头，也没有头持有可读的片段；检索率几乎不变（$0.33$，而在相同保留质量下完整句子为 $0.39$），召回率基本不变（$R{=}0.75$ 对比 $0.76$）。同样的不敏感性在全尺度的真实 MATH500 轨迹上出现：将历史保留为连续块而不是分散的 token 在块从 $1$ 增长到 $64$ token 时没有任何代价；只有在块大小 $256$ 时准确率才下降，此时预算只给一个头留下四个或两个块，而且两个块时下降更多，所以重要的是每个头的块数，而不是块长度（图 3c）。两个发现共同表明，答案取决于所需值的某个可用副本是否*在某处*存活下来，而不是哪个副本、在哪个头中或以什么形状存在。

图 3：（a）一个头中持有的事实几乎从不被检索到；在多个头中持有则可以。（b）*不同*头中的两个事实一起的价值大于各自单独的总和（虚线）。（c）真实 MATH500：连续块在大小 $64$ 之前没有代价；只有当一个头只剩 $4$ 个块（$K{=}1024$）或 $2$ 个块（$K{=}512$）时准确率才下降。

### 5.3 选择信号的剩余空间

表 3：一次陈述的密码，在问题之前 $57$ 轮压缩。

| 策略 | 检索率 | $\log p$ |
| --- | --- | --- |
| Random Attention（本文） | $0.000$ | $-18.35$ |
| VaSE | $0.344$ | $-3.88$ |
| SnapKV | $0.004$ | $-11.11$ |
| R-KV | $0.836$ | $-0.71$ |
| TriAttention | $0.016$ | $-11.11$ |

无信号策略无法覆盖的唯一情况是：一个事实陈述一次，从不重述，且在很久之后才需要。我们宣布一个密码一次，在问题之前 $57$ 轮压缩，让每个策略按其方式保留，并报告两个数字（表 3）：模型重现密码的轨迹比例（检索率），以及它在问题处为正确密码分配的对数概率在轨迹上的平均值（$\log p$）。$\log p$ 为 $0$ 意味着模型会确定地产生密码；像 $-18$ 这样的数字意味着密码实际上已从缓存中消失。Random Attention 从不重现它，而检索率与每个选择信号评分的注意力统计相关：R-KV 的重要性在整个历史上累积注意力，$84\%$ 的时间找到密码；VaSE 的采样注意力三分之一的时间找到；SnapKV 和 TriAttention 的近期窗口信号几乎从不找到。[^33] 证明了当没有冗余时，随机缓存必然在指针追踪中失败。因此针查找是真正的选择技能，但它既不意味着也不来自聚合强度：最佳针查找器 R-KV 仅领先表 1 的一列，而那里最强的基线 TriAttention 在这里几乎什么也没恢复。在真实轨迹上这种情况很少见，因为模型持续重述它仍在使用的内容。

## 6 效率评估

我们在两种设置下评估效率：1）遵循 TriAttention 协议的 vLLM [^19] 与 PagedAttention，以及 2）HuggingFace Transformers 中使用 FlashAttention-2 且无分页的批量解码（§4.1 的设置），其中吞吐量在单个 GPU 上能容纳的最大批次处测量。第一种设置仅将 Random Attention 与 TriAttention 比较，因为只有 TriAttention 和 R-KV 有 vLLM 移植版本，且 [^26] 已经表明在匹配预算下 TriAttention 比 R-KV 更高效。第二种设置比较所有方法。两种协议的详细信息见附录 G。

表 4：在一个 H200 上使用 vLLM 与 PagedAttention 的服务吞吐量（输出 tok/s，以及相对于完整注意力的倍数）（$K{=}2048$，$1$ k-token prompt，$32$ k-token 生成）。

| 方法 | Qwen3-4B | Phi-4-reasoning | Qwen3-14B | Qwen3-32B |
| --- | --- | --- | --- | --- |
| 完整注意力 | 1296 ($1.00\times$) | 780 ($1.00\times$) | 925 ($1.00\times$) | 346 ($1.00\times$) |
| TriAttention | 1494 ($1.15\times$) | 1212 ($1.55\times$) | 1303 ($1.41\times$) | 700 ($2.02\times$) |
| Random Attention（本文） | 2046 ($1.58\times$) | 1737 ($2.23\times$) | 1819 ($1.97\times$) | 923 ($2.67\times$) |
| *本文优于 TriAttention* | $+37\%$ | $+43\%$ | $+40\%$ | $+32\%$ |

#### 在分页服务下，Random Attention 比 TriAttention 快 32–43%

两种方法在一个 H200 上以 $K{=}2048$ 运行，$1$ k-token prompt，$32$ k-token 生成和 $128$ 个请求。当 KV 缓存需求超过其缓存池时，vLLM 会抢占请求，被抢占的请求不能再被压缩，因此在 Qwen3-32B 上，其较大的权重留下较小的池，压缩运行被限制在 $96$ 个并发请求；完整注意力运行没有这样的限制。

在每个请求 $32$ k token 时，KV 缓存而不是计算限制了 GPU 一次可以容纳多少请求，因此更小的缓存意味着更多的飞行中请求和更高的吞吐量。Random Attention 在四个模型上提供 $1.6$ – $2.7\times$ 的完整注意力吞吐量，在相同内核上比 TriAttention 多 $32$ – $43\%$（表 4）。<sup>1</sup> 这个优势不特定于此操作点：它在短生成时也成立（此时压缩本身尚未产生收益），以及在较轻负载时也成立。

#### 在相等内存下，每个驱逐器都获益，打分过程决定其余部分

第二个比较给每个方法在一个 $143$ GB H200 上以 $K{=}3072$ 和 $32$ k 生成能容纳的最大批次（附录 G 中的图 5）。完整注意力容纳 $28$ 个（Qwen3-4B）和 $20$ 个（Qwen3-14B）并发序列；压缩缓存容纳 $109$ – $200$ 个，这个容量是每个方法共享的，也是 $3$ – $10\times$ 加速的来源。剩余的排序是打分过程：Random Attention 不计算分数，以最小的峰值占用（$101$ 和 $89$ GB）容纳最大批次，达到 $10.0\times$ 和 $8.8\times$ 完整注意力吞吐量；在 $16$ k 生成时排序不变，在 MATH500 的更紧 $K{=}1024$ 下相同协议达到 $28.8\times$（附录 G）。表 4 的 $32$ – $43\%$ 是我们声明的优势，而这里与 TriAttention 的三倍差距反映了其打分器的未融合重新实现，而不是方法本身。

#### 为什么跳过打分过程在服务中值 32–43%

单独计时时，该过程很便宜。一轮驱逐在 Random Attention 下耗费 $0.30$ ms（仅压缩缓存），在 TriAttention 下耗费 $1.47$ – $1.64$ ms（首先打分）；在单个流中，额外打分占解码时间的几个百分点。服务以两种方式放大这个小成本。首先，压缩堆积：有 $128$ 个并发请求，每个在其自己的 $64$ 个 token 处压缩，vLLM 几乎在每个解码步骤都压缩某个请求（每个工作负载约 $62$ k 次），并且它在批处理步骤之间的同步点执行每次压缩，因此所有 $128$ 个请求在压缩其中一个时等待。其次，在分页服务下，内容相关的打分比在普通批量解码中更昂贵。缓存统计选择器需要对分页 KV 状态进行额外遍历，注意力权重选择器必须重新计算或显式公开注意力统计，因为融合内核不会实体化它们；Random Attention 两者都不需要，只压缩。在我们的 vLLM 比较中，TriAttention 对候选缓存键进行额外遍历，通过 vLLM 的块表逐层计算其分数，而 Random Attention 仅执行共享的压缩步骤。在 Qwen3-14B 上，TriAttention 的 $32$ k 运行比 Random Attention 多花费的额外 $910$ s 相当于每次压缩约 $15$ ms 的全批次等待，而 Random Attention 远低于一毫秒。

## 7 相关工作

#### 用于长上下文理解的 KV 缓存

KV 缓存的一个主要研究方向针对长输入和短输出：一个或多个文档在预填充时填充缓存，然后是一个短答案。三个家族减少其内存。量化以较低精度保留每个 token [^25] [^16]。驱逐在预算下丢弃 token [^37] [^29] [^20]，通过累积注意力 [^43]、其跨步骤的持久性 [^24]、或来自最近查询窗口的注意力 [^21] 打分，预算按头或按层调整 [^10] [^4]，结构规则保留注意力汇聚点和最近窗口 [^36]，或按头选择策略 [^13]。查询感知选择保留每个 token 并对每个查询的子集进行注意 [^32]，这节省了计算但没有节省内存。随机性也被研究用于 KV 缓存管理。在服务系统层面，[^34] 从前缀共享缓存中随机驱逐未标记的叶子 token，使驱逐对动态或对抗性查询到达更加鲁棒。对于长上下文压缩，[^31] 采样以覆盖输入，[^12] 表明，对于全局缓存上限下的长上下文问答，一旦 prompt 边界 token 被保护，分数的选择就是次要的，随机策略也能分享恢复。我们的设置与这三者都不同：短 prompt 之后是长生成，因此填充缓存的是模型自己的轨迹，必须保护的是整个问题而不是其边界。

#### 用于长推理的 KV 缓存

思维链反转了这个比例：prompt 是几百个 token，缓存在解码期间填充。稀疏注意力选择已被适配到这个范围 [^11] [^40]，但它将完整缓存保留在内存中并对其部分进行注意，因此峰值 GPU 内存仍然随轨迹长度增长；驱逐是限制它的唯一途径。解码时驱逐器通常估计 KV 重要性并使用这些分数来确定保留：R-KV 使用 SnapKV 风格的分数加上冗余惩罚，这样重述的内容不会被保留两次 [^3]，VaSE 通过值幅度打分并随机填充剩余预算 [^5]，遵循早期的分数引导随机驱逐 [^7]，TriAttention 通过校准的三角函数统计按位置为键打分；LazyEviction 从循环注意力模式估计未来重要性 [^42]。SpeContext [^38] 使用轻量级蒸馏模型检索头来预测重要的 KV 条目，使其能够在相应的 LLM 计算之前异步预取。与本工作同时，Prefix Sliding [^27] 仅保留 prompt 和最近 token 的窗口，即 §5.1 的最近性+prompt 策略，并且还探索将 KV 缓存驱逐纳入训练，如 [^18] 所做。关于推理的 KV 压缩评估报告称，驱逐对思维链的伤害比长上下文任务更大，随机或最近性基线远远落后于打分选择 [^23] [^41]，[^6] 表明在保护内容上不同的协议使得跨论文的结果难以比较。我们在匹配预算下运行基线，并表明当 prompt 被保留时，即使随机驱逐也可以与最强基线相媲美，同时更加高效。

## 8 结论

推理的 KV 缓存驱逐一直被视为排序问题：估计哪些缓存的 token 将重要并保留那些。我们发现排序几乎不贡献任何价值。一个保留 prompt 并在每个头内均匀随机驱逐的策略，在四个模型和六个任务上与最强基线匹配，并在 vLLM 部署中提供 $32$ – $43\%$ 的更高吞吐量。我们通过展示以下内容来解释这一点：1）prompt 是缓存的脆弱部分，一旦每个方法都保留它，方法之间的大部分差距就消失了；2）推理轨迹通过冗余实现自我保护，在文本中和跨注意力头，因此一旦 prompt 安全，随机抽取就保留了模型仍需要的足够副本。选择信号的剩余空间是陈述一次且从不重述的罕见事实，而推理很少产生这种情况。

### AI 使用声明

在本工作中，我们使用了生成式 AI 工具（基于 LLM 的编码和写作助手）来协助起草和编辑稿件、实现分析和绘图代码以及排版表格。我们没有使用生成式 AI 工具来设计实验、选择或注册假设和阈值，或产生任何报告的测量结果。所有 AI 辅助的代码和文本都经过作者审查；报告的统计数据从发布的每实例日志中重新计算，每个注册的预测及其判定都在论文中独立于任何 AI 生成的草稿记录。我们对本工作的最终内容负责，包括借助生成式 AI 产生的文本、声明和制品。

### 致谢

作者感谢 Zhiyi Shi 和 Haodong Wen 的有益讨论。

## 参考文献

## 附录 A 泛化性：额外模型

表 5 在 Qwen3-14B 上重复主网格，这是主要模型家族中的中间规模。表 1 的情况复现：Random Attention 在 MATH500 和 GPQA-D 上击败 VaSE 和 SnapKV（两者都显著）。在此规模上有三个基线单元显著领先：TriAttention 在 LiveCodeBench 上（$+2.6$ 分，$p{=}.007$），与其在 Qwen3-32B 上的代码胜利以及 §4.2 的 prompt 长度解释一致；TriAttention 在 MATH500 上（$+2.1$ 分，$p{=}.02$）；VaSE 在 AIME 上（$+2.6$ 分，$p{=}.007$），与其在 Qwen3-32B 上的名义 AIME 优势一致。这里的每个单元使用与表 1 相应单元相同的展开次数（MATH500 上 $R{=}2$，GPQA-D 和 LiveCodeBench 上 $4$，HMMT 上 $16$；Random Attention AIME 单元汇总 $32$），对每个方法都是如此。

表 5：Qwen3-14B 的性能，设置与表 1 相同。

<table><thead><tr><th></th><th>MATH500</th><th>GPQA-D</th><th>AIME</th><th>HMMT</th><th>LiveCodeBench</th></tr><tr><th></th><th><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>1024</mn></mrow> <annotation>K{=}1024</annotation></semantics></math></th><th><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>2048</mn></mrow> <annotation>K{=}2048</annotation></semantics></math></th><th><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>4096</mn></mrow> <annotation>K{=}4096</annotation></semantics></math></th><th><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>4096</mn></mrow> <annotation>K{=}4096</annotation></semantics></math></th><th><math><semantics><mrow><mi>K</mi> <mo>=</mo> <mn>3072</mn></mrow> <annotation>K{=}3072</annotation></semantics></math></th></tr><tr><th colspan="6">Qwen3-14B</th></tr><tr><th>完整注意力</th><th>0.951</th><th>0.645</th><th>0.706</th><th>0.557</th><th>0.856</th></tr></thead><tbody><tr><th>SnapKV</th><td>0.812</td><td>0.506</td><td>0.460</td><td>0.467</td><td>0.622</td></tr><tr><th>R-KV</th><td>0.816</td><td>0.600</td><td>0.571</td><td>0.427</td><td>0.788</td></tr><tr><th>VaSE</th><td>0.852</td><td>0.543</td><td>0.668</td><td>0.495</td><td>0.813</td></tr><tr><th>TriAttention</th><td>0.891</td><td>0.625</td><td>0.654</td><td>0.493</td><td>0.843</td></tr><tr><th>Random Attention（本文）</th><td>0.870</td><td>0.628</td><td>0.642</td><td>0.505</td><td>0.820</td></tr></tbody></table>

## 附录 B 植入事实探测：工具和指标

#### 工具

每个实例是一个短预填充存根（聊天模板加思考开头，23 个 token），后跟通过解码路径逐 token 馈送的完全脚本化主体：真实模型生成的 MATH500 推理作为填充物（筛选后确保从不包含植入的变量或值），一个固定 16-token 框中的事实，256 个 token 之后的第二个事实（除非单元使用它否则惰性），以及作为测量点的终端查询，其值 token。值是 4 位数字，实例间不同，在 Qwen3 的数字分词器下恰好是四个 token。因为每个脚本化 token 都通过真正的解码路径进入，驱逐将其视为与生成推理完全相同，并且模型不能自己重述该事实。固定在指定的（层，头）位置给事实的片段 $+\infty$ 分数，在其他地方给 $-\infty$（在首次合格时被驱逐）；背景驱逐是标准的按头均匀抽取，在任何地方都没有保护规则，并且每个事件的审计日志记录存活集。距离是驱逐事件计数 $E\in\{3,15,39,57\}$，每副本存活率 $(1024/1088)^{E}$。四项检查验证该工具：（i）逐 token 强制在每个测试的探测上在内核容差内匹配一次性预填充；（ii）审计确认固定片段在每个驱逐事件时恰好在指定位置存活；（iii）固定是非扰动的：在驱逐下到处保留的得分至少与无驱逐一样高（$+0.22$ nats）；以及（iv）端点相距甚远（平均值 logprob 在事实到处保留时为 $-0.19$ nats 对比到处删除时为 $-13.59$ nats；精确匹配 $0.986$ 对比 $0.000$）。

#### 召回率指标

召回率 $R$ 在公式 4 中定义：条件相对于可用增益的平均增益的平均对数概率增益，两个端点都按针测量。在检索率分离条件的地方，检索率领先；在检索率触底的地方，$R$ 进行比较，如在双针探测上那样。

#### 统计

置信区间是实例聚类自助法百分位区间，有 $4{,}000$ 次重复；每个条件在相同实例上评分，因此对比是配对的。在新的驱逐随机性下重新运行将报告的值移动一到两个百分点。

## 附录 C 其余设置中的匹配保护

表 6：表 2 未涵盖的设置中的匹配保护（LiveCodeBench：pass@1；其他：准确率；AIME 汇总 2025+2026）。小数字给出规则的增益（以分为单位），至少 $2$ 时为红色；粗体标记每个设置中最佳保护方法。TriAttention 和 Random Attention 按构造保留 prompt，仅出现在保护列中（值如表 1）。

<table><tbody><tr><th></th><td colspan="6">Qwen3-4B</td><td colspan="2">Phi-4-reasoning</td><td colspan="2">Qwen3-32B</td></tr><tr><th></th><td colspan="2">LiveCodeBench</td><td colspan="2">AIME</td><td colspan="2">HMMT</td><td colspan="2">LiveCodeBench</td><td colspan="2">GPQA-D</td></tr><tr><th>方法</th><td>仅分数</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td><td>仅分数</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td><td>仅分数</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td><td>仅分数</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td><td>仅分数</td><td><math><semantics><mo>+</mo> <annotation>+</annotation></semantics></math> prompt</td></tr><tr><th>SnapKV</th><td>0.507</td><td>0.728 +22.1</td><td>0.418</td><td>0.556 +13.9</td><td>0.395</td><td>0.408 +1.3</td><td>0.314</td><td>0.666 +35.2</td><td>0.476</td><td>0.641 +16.5</td></tr><tr><th>R-KV</th><td>0.712</td><td>0.698 -1.4</td><td>0.494</td><td>0.499 +0.5</td><td>0.371</td><td>0.372 +0.1</td><td>0.621</td><td>0.630 +0.9</td><td>0.638</td><td>0.639 +0.1</td></tr><tr><th>VaSE</th><td>0.700</td><td>0.732 +3.2</td><td>0.596</td><td>0.575 -2.1</td><td>0.421</td><td>0.411 -1.0</td><td>0.373</td><td>0.646 +27.3</td><td>0.597</td><td>0.626 +2.9</td></tr><tr><th>TriAttention</th><td>–</td><td>0.755</td><td>–</td><td>0.592</td><td>–</td><td>0.437</td><td>–</td><td>0.652</td><td>–</td><td>0.683</td></tr><tr><th>Random Attention</th><td>–</td><td>0.744</td><td>–</td><td>0.610</td><td>–</td><td>0.438</td><td>–</td><td>0.667</td><td>–</td><td>0.683</td></tr></tbody></table>

表 2 在 Qwen3-4B 和 Phi-4-reasoning 上为 MATH500 和 GPQA-D 给每个方法提供 prompt 保护规则。表 6 将相同控制扩展到表 1 显示最大剩余缺陷的设置：两个模型上的代码、Qwen3-4B 上的竞赛数学以及 32B 上的 GPQA-D。在所有十五个保护模型-任务设置中都成立两个事实。

#### 收益遵循保留缺陷

规则的每项增益都按分数丢失 prompt 的程度排序（附录 D）。SnapKV 保留最少，增益 $+35.2$、$+22.1$、$+16.5$、$+13.9$ 和 $+1.3$ 分；VaSE 在其保留不足的地方增益 $+27.3$、$+3.2$ 和 $+2.9$，在竞赛数学上移动 $-2.1$ 和 $-1.0$（那里它不缺）；R-KV 已经保留了大部分 prompt，在所有五个设置中移动 $-1.4$ 到 $+0.9$ 分，基本为零。SnapKV 最小增益在 HMMT 上，那里其未保护缺陷本身在 $32$ k-token 生成时很小，因此没有多少可以缩小。

#### 保护关闭大部分差距，但不是全部

在缺陷由 prompt 驱动的地方，规则完全关闭它：SnapKV 和 VaSE 在两个模型的代码上成为与 Random Attention 的统计平局，SnapKV 和 VaSE 在 HMMT 上也是。在其他地方，保护后仍存在残差（配对检验如 §4.1）：所有三个保护基线在 32B 上的 GPQA-D 上仍然比 Random Attention 低 $4$ – $6$ 分，而 TriAttention 与其精确平局；SnapKV、R-KV 和 VaSE 在 AIME 上仍然低 $5.4$、$11.1$ 和 $3.5$ 分，R-KV 在 HMMT 上低 $6.6$ 分；R-KV 在两个模型的代码上仍然低 $3.9$ 和 $2.6$ 分，尽管它从未丢失 prompt，这是一个负选择效应，反映了 TriAttention 在 Qwen3-32B 代码上的正效应。由于 TriAttention 和 Random Attention 都按构造保留 prompt，表 1 的每个 TriAttention 对比 Random Attention 单元已经是匹配保护比较；混淆仅适用于其他基线的缺陷。32B GPQA-D 设置的最强解读是最简单的：均匀抽取加规则在那里击败每个保护的学习分数。我们没有在 Qwen3-14B 上运行保护网格。

## 附录 D 保留日志测量

§5.1–§5.3 中描述策略保留内容的数字来自记录真实运行的每一轮驱逐：十九个策略-单元日志，每个 $16$ 条轨迹，每个日志约 $10^{4}$ – $10^{5}$ 轮，记录每轮每个（层，键值头）对的保留集以及每个保留位置的年龄。使用三个量。*槽覆盖率*是一轮后至少一个头保留的候选位置的比例；Random Attention 和 VaSE 为 $0.999$ – $1.000$，TriAttention 为 $0.993$，共享抽取控制为 $0.938$，后者按构造没有跨头多样性。*Prompt 存活率*是任何头和给定头仍持有的 prompt 位置的比例：Random Attention 为 $0.994$ – $0.999$，每个头也相同，而 R-KV 为 $0.55$ – $0.91$（并集）和 $0.26$ – $0.67$（每个头），VaSE 为 $0.56$ – $0.70$ 和 $0.20$ – $0.29$，SnapKV 为 $0.32$ – $0.42$ 和 $0.11$ – $0.22$，在四个模型-任务设置中的每一个上都是最低的。*按年龄存活*是头仍持有的年龄带中位置的比例（图 4）；在 $1$ – $2$ k 时，Random Attention 为 $0.188$，共享抽取为 $0.161$，SnapKV 为 $0.145$，R-KV 为 $0.105$，VaSE 为 $0.086$，该带的跨头并集对于 Random Attention 为 $0.776$，对比 VaSE 的 $0.368$ 和共享抽取的 $0.161$，后者的并集不能超过其每头存活率。TriAttention 在该带每头持有 $0.127$，跨头并集仅为 $0.199$：它完整固定 prompt，其头保留几乎相同的位置，是这里测量的任何按头策略中最少的跨头多样性。

#### 隐式年龄偏差

尽管没有计算分数，该策略并非年龄盲目。一个在一次驱逐中存活的位置在下一次面临新抽取，因此其在 $n$ 次驱逐后仍被缓存的概率是 $\big(\tfrac{K-\ell_{\mathrm{p}}}{K+r-\ell_{\mathrm{p}}}\big)^{n}$，在 $K{=}1024$ 和 $r{=}64$ 时约为 $0.94^{n}$。因此 Random Attention 是一个软最近性窗口：最近位置几乎总是存在，旧位置作为头与头之间不同的细尾存活（图 4）。§5.1 分离了两个成分，一个硬最近性窗口保留 prompt 以及散布添加的尾部。#### 共享抽取的准确性

跨注意力头多样性最直接的任务级测试是将其移除：共享抽取控制保留 prompt 并抽取一个随机保留集供所有注意力头使用，因此其跨头并集等于其单头存活率（在 $1$–$2$ k 区间为 $0.161$，而 Random Attention 为 $0.776$）。在 Qwen3-4B MATH500 上，当 $K{=}1024$ 时得分为 $0.871$，$K{=}512$ 时为 $0.788$，相比 Random Attention 的 $0.874$ 和 $0.789$。因此，移除跨注意力头多样性在这些预算下对真实轨迹没有任何损失：文本级冗余已经保留了模型仍需要内容的重述副本，因此第二层冗余在那里不起承重作用。它在第一层冗余缺失时起承重作用（某个事实只陈述一次且从未重述），这正是植入事实探测（§5.2）和 §5.3 中边界的场景。两种冗余是替代品，而 Random Attention 保留了两者。

图 4：给定年龄位置中某个注意力头仍然保留的比例（对数刻度；Qwen3-4B MATH500，$K{=}1024$）。Random Attention 随年龄几何衰减；VaSE 集中并冻结旧收藏的尾部；TriAttention 在各年龄段几乎均匀花费，保留的近期中间内容少于 Random Attention，但保留的非常旧尾部是其数倍。

## 附录 E 生成长度和运行间变异性

表 7 报告了表 1 和表 5 每个单元格生成 token 的平均数量，表 8 报告了每个单元格独立采样运行中单次运行准确率的标准差。有两点值得注意。首先，§4.1 的预算跟踪了完全注意力的长度：在每个模型上，MATH500 轨迹最短，competition-math 轨迹最长，并且相对于完全注意力，驱逐通常会延长生成，对最弱选择器延长最多。在五个任务上平均，Random Attention 在 Qwen3-4B 和 Qwen3-14B 上生成最短，在其他两个模型上生成长度在最短的约 $5\%$ 以内，因此其准确性持平不是通过更长生成换来的。其次，变异性与正文中的显著性处理相匹配：运行间标准差在 MATH500 上约为 1 个点或更少，在 GPQA-D 和 LiveCodeBench 上为 1 到 3 个点，在 competition math 上为 2 到 5 个点，这就是为什么每个声明都由 §4.1 的配对、问题聚类检验决定，而不是由原始单元格差异决定。MATH500 单元格有 $R{=}2$，因此其标准差是两样本估计。

表 7：表 1 和表 5 每个单元格的平均生成 token 数（千），测量每个单元格的所有运行；Avg = 五个任务的未加权平均。

<table><tbody><tr><th></th><td>MATH500</td><td>GPQA-D</td><td>AIME</td><td>HMMT</td><td>LiveCodeBench</td><td>Avg</td></tr><tr><th colspan="7">Qwen3-4B</th></tr><tr><th>Full</th><td>5.3</td><td>8.6</td><td>17.0</td><td>18.4</td><td>11.1</td><td>12.1</td></tr><tr><th>SnapKV</th><td>14.2</td><td>12.0</td><td>20.1</td><td>22.7</td><td>15.8</td><td>17.0</td></tr><tr><th>R-KV</th><td>9.1</td><td>12.6</td><td>21.5</td><td>23.3</td><td>14.6</td><td>16.2</td></tr><tr><th>VaSE</th><td>8.3</td><td>11.6</td><td>18.9</td><td>21.3</td><td>14.3</td><td>14.9</td></tr><tr><th>TriAttention</th><td>8.0</td><td>11.3</td><td>19.4</td><td>21.2</td><td>13.6</td><td>14.7</td></tr><tr><th>Random Attention (ours)</th><td>7.1</td><td>9.9</td><td>18.6</td><td>20.0</td><td>14.1</td><td>13.9</td></tr><tr><th colspan="7">Phi-4-reasoning</th></tr><tr><th>Full</th><td>2.7</td><td>7.5</td><td>13.0</td><td>16.5</td><td>9.9</td><td>9.9</td></tr><tr><th>SnapKV</th><td>2.9</td><td>8.6</td><td>13.3</td><td>17.0</td><td>10.5</td><td>10.4</td></tr><tr><th>R-KV</th><td>3.1</td><td>10.7</td><td>13.9</td><td>18.1</td><td>11.3</td><td>11.4</td></tr><tr><th>VaSE</th><td>2.8</td><td>9.0</td><td>13.4</td><td>17.0</td><td>10.7</td><td>10.6</td></tr><tr><th>TriAttention</th><td>3.3</td><td>9.4</td><td>13.9</td><td>17.3</td><td>10.5</td><td>10.9</td></tr><tr><th>Random Attention (ours)</th><td>3.4</td><td>9.4</td><td>13.4</td><td>17.3</td><td>10.5</td><td>10.8</td></tr><tr><th colspan="7">Qwen3-32B</th></tr><tr><th>Full</th><td>4.6</td><td>7.0</td><td>14.8</td><td>17.4</td><td>10.3</td><td>10.8</td></tr><tr><th>SnapKV</th><td>7.5</td><td>10.1</td><td>17.2</td><td>20.4</td><td>15.0</td><td>14.0</td></tr><tr><th>R-KV</th><td>7.9</td><td>10.3</td><td>18.6</td><td>22.1</td><td>14.5</td><td>14.7</td></tr><tr><th>VaSE</th><td>7.0</td><td>9.7</td><td>16.8</td><td>20.0</td><td>15.3</td><td>13.7</td></tr><tr><th>TriAttention</th><td>7.2</td><td>8.3</td><td>17.0</td><td>20.0</td><td>12.8</td><td>13.0</td></tr><tr><th>Random Attention (ours)</th><td>6.1</td><td>8.0</td><td>16.7</td><td>19.2</td><td>18.4</td><td>13.7</td></tr><tr><th colspan="7">Qwen3-14B</th></tr><tr><th>Full</th><td>4.8</td><td>7.6</td><td>15.7</td><td>17.9</td><td>9.8</td><td>11.2</td></tr><tr><th>SnapKV</th><td>6.9</td><td>10.4</td><td>18.3</td><td>20.1</td><td>14.2</td><td>14.0</td></tr><tr><th>R-KV</th><td>8.7</td><td>11.1</td><td>19.8</td><td>22.7</td><td>13.3</td><td>15.1</td></tr><tr><th>VaSE</th><td>8.0</td><td>11.1</td><td>17.7</td><td>21.0</td><td>11.7</td><td>13.9</td></tr><tr><th>TriAttention</th><td>7.1</td><td>9.4</td><td>17.8</td><td>20.5</td><td>11.6</td><td>13.3</td></tr><tr><th>Random Attention (ours)</th><td>6.9</td><td>8.8</td><td>17.6</td><td>20.1</td><td>12.3</td><td>13.1</td></tr></tbody></table>

表 8：运行间变异性：每个单元格独立采样运行中单次运行准确率的标准差（点），包括 LiveCodeBench（其运行由测试执行单独评分）。

<table><tbody><tr><th></th><td>MATH500</td><td>GPQA-D</td><td>AIME</td><td>HMMT</td><td>LiveCodeBench</td></tr><tr><th colspan="6">Qwen3-4B</th></tr><tr><th>Full</th><td>0.1</td><td>1.1</td><td>4.3</td><td>4.8</td><td>0.5</td></tr><tr><th>SnapKV</th><td>1.3</td><td>2.9</td><td>2.9</td><td>3.5</td><td>2.0</td></tr><tr><th>R-KV</th><td>0.0</td><td>2.0</td><td>1.9</td><td>3.2</td><td>1.4</td></tr><tr><th>VaSE</th><td>0.1</td><td>1.9</td><td>2.5</td><td>3.3</td><td>1.8</td></tr><tr><th>TriAttention</th><td>0.2</td><td>2.5</td><td>5.2</td><td>3.9</td><td>0.8</td></tr><tr><th>Random Attention (ours)</th><td>0.0</td><td>1.4</td><td>3.7</td><td>2.7</td><td>1.5</td></tr><tr><th colspan="6">Phi-4-reasoning</th></tr><tr><th>Full</th><td>0.4</td><td>2.6</td><td>3.6</td><td>3.1</td><td>1.4</td></tr><tr><th>SnapKV</th><td>0.8</td><td>1.5</td><td>3.2</td><td>3.6</td><td>0.5</td></tr><tr><th>R-KV</th><td>0.1</td><td>3.3</td><td>3.6</td><td>5.5</td><td>1.3</td></tr><tr><th>VaSE</th><td>0.7</td><td>2.4</td><td>3.1</td><td>3.7</td><td>0.9</td></tr><tr><th>TriAttention</th><td>1.3</td><td>1.4</td><td>5.1</td><td>4.6</td><td>2.0</td></tr><tr><th>Random Attention (ours)</th><td>1.0</td><td>2.3</td><td>3.3</td><td>3.5</td><td>1.4</td></tr><tr><th colspan="6">Qwen3-32B</th></tr><tr><th>Full</th><td>0.6</td><td>1.2</td><td>3.3</td><td>4.1</td><td>0.8</td></tr><tr><th>SnapKV</th><td>0.6</td><td>1.8</td><td>3.2</td><td>4.0</td><td>1.7</td></tr><tr><th>R-KV</th><td>0.1</td><td>2.8</td><td>3.0</td><td>2.3</td><td>0.3</td></tr><tr><th>VaSE</th><td>0.2</td><td>1.7</td><td>3.7</td><td>4.4</td><td>0.7</td></tr><tr><th>TriAttention</th><td>0.7</td><td>1.2</td><td>3.7</td><td>3.9</td><td>1.0</td></tr><tr><th>Random Attention (ours)</th><td>0.3</td><td>1.1</td><td>3.8</td><td>4.3</td><td>1.6</td></tr><tr><th colspan="6">Qwen3-14B</th></tr><tr><th>Full</th><td>0.1</td><td>2.2</td><td>2.9</td><td>3.2</td><td>1.2</td></tr><tr><th>SnapKV</th><td>0.4</td><td>2.3</td><td>3.9</td><td>3.2</td><td>1.4</td></tr><tr><th>R-KV</th><td>0.0</td><td>1.8</td><td>3.4</td><td>3.6</td><td>0.6</td></tr><tr><th>VaSE</th><td>0.7</td><td>1.5</td><td>3.8</td><td>3.1</td><td>2.0</td></tr><tr><th>TriAttention</th><td>0.7</td><td>1.6</td><td>4.4</td><td>3.3</td><td>0.8</td></tr><tr><th>Random Attention (ours)</th><td>0.5</td><td>2.6</td><td>3.7</td><td>3.4</td><td>1.3</td></tr></tbody></table>

## 附录 F 引擎细节

我们在 VaSE 引擎上实现了每 KV 头物理驱逐：每 $r{=}64$ 个解码步骤，一旦缓存超过 $K{+}r$，每个 KV 头对其候选槽位（除 $r$ token 近期缓冲区外的所有缓存位置）打分，保留 top-$K$，然后通过 gather 操作压缩 KV 张量。密钥（Keys）以后 RoPE 形式存储，带有累积长度计数器；保留集在压缩前对每种方法按时间顺序排序；分组查询模型按 KV 头驱逐（查询组共享其头的保留集）。驱逐是单调的。采样和 prompting 对每种方法遵循参考仓库默认值；模型解码至序列结束，上限为统一的 $32$ k token 限制。

#### 基线配置

每个基线在此引擎中以相同预算、触发器和缓冲区运行。VaSE 使用 $n_{\mathrm{large}}=K/4$，这是其发布的运行脚本中的设置（在更大预算下固定 $n_{\mathrm{large}}{=}256$ 会使其退化为近期策略）。R-KV 使用 $\lambda{=}0.5$，这是 [^5] 中 R-KV 行背后的设置，我们的单元格在 MATH500 上重现至 $2.3$ 点以内，在 GPQA-D 上重现至 $0.8$ 点以内；推荐的 $\lambda{=}0.1$ 在 Qwen3-4B 上得分低 $7$–$9$ 点，无论在我们的移植还是官方仓库的逐行重新实现中。TriAttention 从官方实现的更强每头变体逐字移植，带有每模型校准统计数据，重现了参考排名（平均倒数排名 $0.99$）；其发布的测试工具对推理模型禁用了聊天模板评估，这就是为什么我们不与论文报告的数字进行比较。我们的完全注意力路径在 Qwen3-4B 上在所有四个共享任务上重现了 [^5] 报告的完全注意力准确率，误差在 $0.5$ 点以内。所有单元格在 $32$ k token 限制下通过最终框答案评分（LiveCodeBench：通过测试执行），没有部分完成的单元格进入任何表格。

#### 硬件

准确率生成在 NVIDIA H200 节点的混合集群上运行。§6 和附录 G 中的每个效率测量都仅在 H200 上进行，每个 GPU 一个作业，节点上没有其他任务。

#### 每任务预算

主网格设置 MATH500 $K{=}1024$，GPQA-D $K{=}2048$，AIME/HMMT $K{=}4096$，LiveCodeBench $K{=}3072$，约为其 ${\sim}9$ k token 完全注意力轨迹的 ${\sim}3\times$ 压缩。

## 附录 G 效率：协议和额外测量

#### vLLM 设置（表）

每次运行都是在一个 H200 上的 bf16，vLLM v0.19.0 带 PagedAttention（禁用 CUDA 图和前缀缓存），预算 $2048$ 和 $1$ k token prompt，在与 TriAttention 一起发布的压缩集成内，我们运行时除了选择器外未修改：Random Attention 作为打分函数添加进去，因此两种方法共享相同的注意力内核、分页、调度器和压缩触发器，仅在保留哪些位置上有所不同，每 $64$ 个生成 token 压缩一次请求。压缩在每次压缩运行中始终处于活动状态（在 $8$ k 点有 $55{,}296$ 次驱逐事件，在 $32$ k 点有 $61{,}568$ 次，两种方法相同，无跳过轮次，无前缀不匹配；Phi-4-reasoning 在 $32$ k 点有 $59{,}008$ 次），相同集成以相同节奏重现了我们的准确率（Qwen3-4B MATH500 在 $K{=}1024$ 时为 $0.864$）。压缩单元格是单次运行；在这些负载点用新种子重复基准测试，早期轮次每个单元格两到三次，使每个臂移动最多 $1.1\%$（Qwen3-14B Random Attention 移动 $0.05\%$），完全注意力单元格（插件从未触及）是两次运行的均值，三次重复一致在 $0.4\%$ 以内；因此运行间变异性约为 1%，比我们报告的边际小两个数量级。Qwen3-32B 运行相同协议；其 $64$ GB 权重收缩了自由 KV 池，这降低了抢占安全上限（见下文），在 $32$ k 生成时，完全长度的完全注意力序列携带超过 $8$ GB 的 KV，完全注意力吞吐量降至 $346$ tok/s。Phi-4-reasoning 也运行相同协议，生成 $31.5$ k token，这是其 $32$ k 上下文在 $1$ k token prompt 后允许的最大值。$128$ 请求点接近分页容量平台，TriAttention 报告其标题倍数的场景：在 Qwen3-4B 上以 Random Attention 的抢占安全上限 $224$ 个常驻序列（已验证，零抢占）提供 $512$ 个请求，将稳态吞吐量从 $2046$ 提高到 $2188$ tok/s，$+7\%$；那里的解码步骤适合 $9.5$ ms $+0.415$ ms 每常驻序列，因此吞吐量在 $128$ 时已经 $85\%$ 批次成比例，在任何批次下不能上升超过 $18\%$。在 Qwen3-14B 上，相同探测使吞吐量保持在 $128$ 请求行的 $1\%$ 以内（$1817$ 对 $1819$ tok/s）。当两种方法都在上限时，边际保持：Qwen3-4B 上 $2117$ 对 $1501$ tok/s（$+41\%$），Qwen3-14B 上 $1817$ 对 $1276$（$+42\%$），相比 $128$ 请求时的 $+37\%$ 和 $+40\%$。在 Qwen3-32B 上，$128$ 请求运行已经在其 $96$ 序列上限运行，因此不需要单独探测。

#### 短生成，压缩不划算的场景

第二个操作点提供 $512$ 个请求，$1$ k 输入，$8$ k 输出，压缩运行在其抢占安全上限（Qwen3-4B 和 14B 为 $224$，Qwen3-32B 为 $96$），完全注意力无上限。那里算术而非缓存限制吞吐量，压缩缓存不带来任何收益：Random Attention 提供完全注意力吞吐量的 $0.52\times$、$0.70\times$ 和 $0.96\times$（Qwen3-4B、14B 和 32B），Phi-4-reasoning 上为 $0.76\times$；TriAttention 为 $0.38\times$、$0.49\times$、$0.70\times$ 和 $0.57\times$。赤字随模型大小缩小，因为每 token KV 随模型增长而权重收缩缓存池，因此相同工作负载随模型增长变得内存受限，在 Qwen3-32B 上接近持平。Phi-4-reasoning 参数量与 Qwen3-14B 相当，但每 token KV 多四分之一（$40$ 层 $10$ 个 KV 头对 $40$ 层 $8$ 个），位于 Qwen3-14B 和 Qwen3-32B 之间，正如这一解释所预测。两种压缩方法之间的边际在那里保持不变：Random Attention 在 Qwen3 模型上领先 TriAttention $+39\%$、$+42\%$ 和 $+36\%$，在 Phi-4-reasoning 上领先 $+35\%$。$64$ 请求和单请求测量保持相同请求形状，将提供负载降至 $64$ 和 $1$。在 $64$ 请求负载下，Random Attention 在 Qwen3-4B 上领先 TriAttention $+35\%$，在 Qwen3-14B 上领先 $+30\%$；在单请求时，两者相差约 1%（Qwen3-4B 上 $115.8$ 对 $117.0$ s，Qwen3-14B 上 $125.8$ 对 $126.9$ s），与表 9 的亚 $2$ ms 轮次一致：服务边际是读取分页缓存状态的屏障乘数成本，而非内核时间差距，异步打分的集成（脱离屏障）可以缩小它；没有发布此类集成，Random Attention 也不需要。发布工具中的两个陷阱会静默地使其测量错误的内容，值得记录：vLLM 自己的吞吐量基准忽略了请求的输出长度（其默认 $128$ token 输出从未达到压缩阈值，因此它计时的是完全注意力解码），集成的去重保护可以在一次良性低于预算的轮次后禁用所有后续压缩。我们通过簿记更改纠正了两者，保持选择和内核语义不变；每个报告的运行都通过其应用事件计数器验证。

TriAttention 报告约 $2.5\times$ 于完全注意力，来自在不同预算和解码长度、不同 GPU 上的容量测量；我们对其方法的 $1.2$–$2.0\times$ 低于它，我们绘制的比较是我们测量的两种方法之间的，而非与其发布数字的比较。

分页表在 $K{=}2048$ 运行，等内存表（表 10）在 $3072$ 运行；$32$ k 点在 $K{=}3072$ 重新运行保留了排序（Qwen3-4B 和 14B 上 Random Attention $2011$ 和 $1696$ tok/s 对 TriAttention 的 $1437$ 和 $1223$，$+40\%$ 和 $+39\%$），因此两表之间的预算差异不驱动任何比较。

#### 并发上限

当 KV 池超额订阅时，vLLM V1 会静默抢占请求，集成的压缩状态不能在抢占中存活：恢复时它在请求不再拥有的块 ID 内压缩，调度器的一致性检查然后杀死引擎。因此，容量测量需要一个保持池欠订阅的上限；我们的上限在 Qwen3-4B 和 14B 上为 $224$ 请求，在 Qwen3-32B 上为 $96$，在 $8$ k 容量点，其 $512$ 提供请求使池保持在持续准入压力下。$32$ k 点总共提供 $128$ 个请求，在 Qwen3-4B 和 14B 上以该并发无抢占运行；在 Qwen3-32B 上上限为 $96$。在此集成中，无法在持续超额订阅下进行无上限的压缩运行。两种压缩方法在相同上限下运行，因此它们之间的比较不受影响。完全注意力容忍抢占（vLLM 重新计算被驱逐的请求）并无上限运行，这在两个较小模型上对其有利；在 Qwen3-32B 上，$512$ 提供请求超额订阅其池，因此其在该规模的赤字部分可能是抢占开销而非单独容量，我们在该规模上依赖的比较是与 TriAttention 的上限匹配比较。$32$ k 完全注意力基线在每个模型上以相同方式超额订阅，因此表 4 的完全注意力倍数将容量与完全注意力的抢占开销捆绑在一起；与 TriAttention 的边际在相同负载下测量，不受影响。

表 9：一次驱逐轮次（打分 $+$ 压缩）的成本，在空闲 H200 上用 CUDA 事件测量：$K{=}1024$，$4096$ 个解码步骤，单流。Random Attention 不执行打分，因此其轮次时间是每个驱逐器支付的压缩下限；超过它的部分是选择信号的价格。排序和每次调用成本在模型大小 $3.5\times$ 变化中保持不变（误差在 $12\%$ 以内）。

<table><thead><tr><th></th><th colspan="2">Qwen3-4B</th><th colspan="2">Qwen3-14B</th></tr><tr><th>Method</th><th>ms / round</th><th>% of decode</th><th>ms / round</th><th>% of decode</th></tr></thead><tbody><tr><th>Random Attention (ours)</th><td>0.30</td><td>0.57%</td><td>0.29</td><td>0.53%</td></tr><tr><th>SnapKV</th><td>0.37</td><td>0.68%</td><td>0.39</td><td>0.68%</td></tr><tr><th>R-KV</th><td>0.58</td><td>1.06%</td><td>0.61</td><td>1.07%</td></tr><tr><th>VaSE</th><td>0.74</td><td>1.35%</td><td>0.77</td><td>1.37%</td></tr><tr><th>TriAttention</th><td>1.47</td><td>2.49%</td><td>1.64</td><td>2.67%</td></tr></tbody></table>

#### 驱逐轮次计时（表）

完整轮次，打分和压缩，在空闲节点上用 CUDA 事件计时，单流，$K{=}1024$，$4096$ 个解码步骤，$1872$（$4$ B）和 $2080$（$14$ B）次驱逐调用。

图 5：等内存服务：在一个 H200 上每种方法最大批次下相对于完全注意力的解码吞吐量（$K{=}3072$，$32$ k 生成）。<sup>∗</sup> 这里的 TriAttention 是其打分器的未融合重新实现，比 vLLM 版本慢得多。

表 10：当每种方法在适合一个 $143$ GB H200 的最大批次下运行时的服务吞吐量，在 $K{=}3072$ 下生成 $32$ k。小缓存是获得批次的原因，因此每个驱逐器都收集了大部分收益；它们之间的排序遵循其打分过程的成本。TriAttention 行是其打分器的未融合重新实现，比作者的内核慢得多，在这两个模型上与 Random Attention 的差距是 $1.4\times$，而非 $2.7$–$3.0\times$（表 4）。其他每一行都在一个共享代码路径上运行。

<table><tbody><tr><td></td><th colspan="3">Qwen3-4B</th><th colspan="3">Qwen3-14B</th></tr><tr><th>Method</th><th>batch</th><th>tok/s</th><th><math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math>  full</th><th>batch</th><th>tok/s</th><th><math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math>  full</th></tr><tr><td>Full (no eviction)</td><td>28</td><td>178</td><td>1.00</td><td>20</td><td>164</td><td>1.00</td></tr><tr><td>SnapKV</td><td>186</td><td>1624</td><td>9.14</td><td>111</td><td>1133</td><td>6.92</td></tr><tr><td>R-KV</td><td>186</td><td>1223</td><td>6.88</td><td>111</td><td>925</td><td>5.65</td></tr><tr><td>VaSE</td><td>190</td><td>1617</td><td>9.10</td><td>114</td><td>1162</td><td>7.10</td></tr><tr><td>TriAttention</td><td>182</td><td>670</td><td>3.77</td><td>109</td><td>483</td><td>2.95</td></tr><tr><td>Random Attention (ours)</td><td>200</td><td>1779</td><td>10.01</td><td>120</td><td>1436</td><td>8.78</td></tr></tbody></table>

#### 等内存比较（表，即带精确吞吐量的图）

每种方法都在相同引擎和代码路径上运行，因此它们之间的比较隔离了打分过程；只有批次不同，通过对每种方法二分查找适合 $143$ GB H200 的最大批次找到。完全注意力需要在每个解码长度下进行自己的搜索（在 $14$ B 和 $32$ k 时，批次 $40$、$38$ 和 $34$ 都耗尽内存，最大可行批次是 $20$，峰值 $129.2$ GB）。一个警告仅适用于 TriAttention 而不适用于任何其他选择器：其行运行我们的 PyTorch 移植，他们的论文指出尚不存在优化内核，因此该行反映的是未融合实现而非 TriAttention 可以达到的速度，这就是为什么 §6 中的方法级比较是 vLLM 比较，在他们发布的内核上运行。本文中没有吞吐量数字来自批量准确率运行，那里几个工作进程共享一个 GPU。

表 11：在 $K{=}1024$ 下的等内存服务（Qwen3-4B，$32$ k 生成，一个 $143$ GB H200）：更紧的预算适合批次 $584$ 对完全注意力的 $28$，Random Attention 达到完全注意力吞吐量的 $28.8\times$。R-KV 和 TriAttention 未在此预算下测量。

<table><tbody><tr><td></td><th colspan="3">Qwen3-4B</th></tr><tr><th>Method</th><th>batch</th><th>tok/s</th><th><math><semantics><mo>×</mo> <annotation>\times</annotation></semantics></math>  full</th></tr><tr><td>Full (no eviction)</td><td>28</td><td>178</td><td>1.00</td></tr><tr><td>SnapKV</td><td>544</td><td>4400</td><td>24.79</td></tr><tr><td>VaSE</td><td>552</td><td>4273</td><td>24.07</td></tr><tr><td>Random Attention (ours)</td><td>584</td><td>5110</td><td>28.79</td></tr></tbody></table>

#### 更紧预算下的等内存

相对于完全注意力的倍数由缓存允许的批次设定，因此随预算收缩而增长。表 11 在 Qwen3-4B 上以 $K{=}1024$（表 1 的 MATH500 预算）重复该协议：压缩缓存现在适合 $544$–$584$ 个序列对 $28$ 个，Random Attention 提供完全注意力吞吐量的 $28.8\times$，比 SnapKV 在其自身最大批次下高 $16\%$，比 VaSE 高 $20\%$。

#### 引用 TriAttention 的 R-KV 比较

我们引用他们的匹配预算行而非标题行。他们报告的吞吐量几乎完全随预算变化，几乎不随选择器变化（在 $K{=}1024$、$2048$、$3072$ 和 $4096$ 时为 $1405$、$760$、$564$ 和 $414$ tok/s），标题 $+85\%$ 于 R-KV 将两种方法置于不同预算（TriAttention 为 $1024$，R-KV 为 $2048$），因此它测量的是预算而非选择信号。在等预算下，他们的表报告 $1405.2$ 对 $1345.5$，这是我们引用的 $+4.4\%$，对我们的目的而言是保守数字。该行在 A100 上测量，在 $16$ k 解码和最大批次，既非我们的硬件也非我们的操作点，因此它仅作为指示与我们自己的测量结合，而非受控比较。
#### 将驱逐器移植到分页运行时涉及的工作

之所以需要两种设置，是因为没有任何已发布的运行时承载了所有方法。TriAttention 提供了一个 vLLM v0.19.0 插件，这就是表 4 所使用的版本。R-KV 也提供了移植版本，但针对的是不同的固定 vLLM 版本，因此两者无法在同一个对比中运行，除非重新移植其中一个；SnapKV 和 VaSE 是作为 HuggingFace 端的实现发布的。连接工作是整个移植的主要部分，且与打分机制无关：分页机制下的物理驱逐必须将每个请求中存活的 KV 重写到其对应的块中，释放尾部空间，在物理槽位缩减的同时保持旋转位置的逻辑正确性，并在抢占过程中保持正确性；R-KV 发布的移植版本跨越 $13$ 个上游文件，包含约 $849$ 行连接代码，并且需要 vLLM 的 V1 模型运行器，而我们所使用的集成在处理抢占时存在错误（如上所述）。打分机制决定了还需要哪些额外工作。仅从缓存中读取的打分机制（VaSE 的值范围、TriAttention 的校准键统计）需要跨块表进行收集操作。从注意力权重中读取的打分机制（SnapKV、R-KV 的重要性项、VaSE 的注意力比例填充）根本无法从融合分页内核中读取，因为该内核从不具体化权重，因此必须要么将其重新计算为针对每个候选键的显式窗口-查询乘积（需要分块，因为每个请求的临时存储为 $\text{heads}\times\text{window}\times\text{cache}$），要么通过修改注意力内核本身来提取。Random Attention 两者都不需要：其保留集是槽位索引的随机排列，因此它不读取任何内容，运行时现有的压缩路径就是整个集成，这就是为什么将其添加到 TriAttention 的插件中只需要一个函数。

#### 为什么两种设置报告了如此不同的倍数

在 Qwen3-14B 上生成 $32$k tokens 时，Random Attention 在本文设置中运行速度为 $1436$ tok/s，在 vLLM 中为 $1819$ tok/s，而完整注意力在本文中为 $164$ tok/s，在 vLLM 中为 $925$ tok/s：压缩方法从更好的引擎获得了约 $1.3\times$ 的提升，而完整注意力基线获得了约 $5.6\times$ 的提升。分页机制是造成这种不对称性的原因：为每个序列预留完整缓存正是压缩所要缓解的约束，而分页分配器也能缓解这一约束，它会在内存释放时接纳请求，而不是将批次上限限制在 $20$。压缩方法在任一分配器下的缓存都很小，因此几乎没有进一步提升的空间。两种设置在预算（本文为 $3072$，vLLM 为 $2048$）和请求数量上也有所不同，因此这种归因是指示性的，而非受控分解；它所解释的是，为什么 $8.8\times$ 的非分页容量倍数和 $1.97\times$ 的分页容量倍数是对同一效应的一致测量。

[^1]: M. Abdin, S. Agarwal, A. Awadallah, V. Balachandran, H. Behl, L. Chen, G. de Rosa, S. Gunasekar, M. Javaheripi, N. Joshi, P. Kauffmann, Y. Lara, C. C. T. Mendes, A. Mitra, B. Nushi, D. Papailiopoulos, O. Saarikivi, S. Shah, V. Shrivastava, V. Vineet, Y. Wu, S. Yousefi, and G. Zheng Phi-4-reasoning technical report. arXiv preprint arXiv:2504.21318. Cited by: §1, §4.1.

[^2]: M. Balunovic, J. Dekoninck, I. Petrov, N. Jovanović, and M. Vechev MathArena: evaluating LLMs on uncontaminated math competitions. In The Thirty-ninth Annual Conference on Neural Information Processing Systems Datasets and Benchmarks Track, External Links: [Link](https://openreview.net/forum?id=y0zL9IZxZ7) Cited by: §4.1.

[^3]: Z. Cai, W. Xiao, H. Sun, C. Luo, Y. Zhang, K. Wan, Y. Li, Y. Zhou, L. Chang, J. Gu, Z. Dong, A. Anandkumar, A. Asi, and J. Hu R-KV: redundancy-aware KV cache compression for reasoning models. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=2jwAjomEDB) Cited by: §1, §2, §2, §5.2, §7.

[^4]: Z. Cai, Y. Zhang, B. Gao, Y. Liu, T. Liu, K. Lu, W. Xiong, Y. Dong, B. Chang, J. Hu, and W. Xiao PyramidKV: dynamic KV cache compression based on pyramidal information funneling. arXiv preprint arXiv:2406.02069. Cited by: §7.

[^5]: T. Chang, H. Y. Fu, D. Fu, C. Yang, J. Thomason, and R. Jia Value-aware stochastic KV cache eviction for reasoning models. arXiv preprint arXiv:2606.03928. Cited by: Appendix F, §1, §2, §2, §4.1, §7.

[^6]: A. Chen, R. Geh, A. Grover, G. Van Den Broeck, and D. M. Israel The pitfalls of KV cache compression. In Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), M. Liakata, V. P. Moreira, J. Zhang, and D. Jurgens (Eds.), San Diego, California, United States, pp. 41530–41553. External Links: [Link](https://aclanthology.org/2026.acl-long.1926/), [Document](https://dx.doi.org/10.18653/v1/2026.acl-long.1926), ISBN 979-8-89176-390-6 Cited by: §5.1, §7.

[^7]: Y. Chen, G. Wang, J. Shang, S. Cui, Z. Zhang, T. Liu, S. Wang, Y. Sun, D. Yu, and H. Wu NACL: a general and effective KV cache eviction framework for LLM at inference time. In Proceedings of the 62nd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), L. Ku, A. Martins, and V. Srikumar (Eds.), Bangkok, Thailand, pp. 7913–7926. External Links: [Link](https://aclanthology.org/2024.acl-long.428/), [Document](https://dx.doi.org/10.18653/v1/2024.acl-long.428) Cited by: §7.

[^8]: T. Dao FlashAttention-2: faster attention with better parallelism and work partitioning. In The Twelfth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=mZn2Xyh9Ec) Cited by: §4.1.

[^9]: DeepSeek-AI DeepSeek-R1: incentivizing reasoning capability in LLMs via reinforcement learning. arXiv preprint arXiv:2501.12948. Cited by: §1.

[^10]: Y. Feng, J. Lv, Y. Cao, X. Xie, and S. K. Zhou Ada-KV: optimizing KV cache eviction by adaptive budget allocation for efficient LLM inference. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=tcisuhGsQZ) Cited by: §7.

[^11]: Y. Gao, S. Guo, S. Cao, Y. Xia, Y. Cheng, L. Wang, L. Ma, Y. Sun, T. Ye, L. Dong, H. K. So, Y. Hua, T. Cao, F. Yang, and M. Yang Sparse attention adaptation for long reasoning. In The Fourteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=c5BOcHM6J8) Cited by: §4.1, §7.

[^12]: G. Garcia Protection is (nearly) all you need: structural protection dominates scoring in globally capped KV eviction. arXiv preprint arXiv:2605.18053. Cited by: §7.

[^13]: S. Ge, Y. Zhang, L. Liu, M. Zhang, J. Han, and J. Gao Model tells you what to discard: adaptive KV cache compression for LLMs. In International Conference on Learning Representations, Cited by: §7.

[^14]: C. Han, Q. Wang, H. Peng, W. Xiong, Y. Chen, H. Ji, and S. Wang LM-infinite: zero-shot extreme length generalization for large language models. In Proceedings of the 2024 Conference of the North American Chapter of the Association for Computational Linguistics: Human Language Technologies (Volume 1: Long Papers), K. Duh, H. Gomez, and S. Bethard (Eds.), Mexico City, Mexico, pp. 3991–4008. External Links: [Link](https://aclanthology.org/2024.naacl-long.222/), [Document](https://dx.doi.org/10.18653/v1/2024.naacl-long.222) Cited by: §5.1.

[^15]: D. Hendrycks, C. Burns, S. Kadavath, A. Arora, S. Basart, E. Tang, D. Song, and J. Steinhardt Measuring mathematical problem solving with the MATH dataset. In Thirty-fifth Conference on Neural Information Processing Systems Datasets and Benchmarks Track (Round 2), External Links: [Link](https://openreview.net/forum?id=7Bywt2mQsCe) Cited by: §4.1.

[^16]: C. R. C. Hooper, S. Kim, H. Mohammadzadeh, M. W. Mahoney, S. Shao, K. Keutzer, and A. Gholami KVQuant: towards 10 million context length LLM inference with KV cache quantization. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=0LXotew9Du) Cited by: §7.

[^17]: N. Jain, K. Han, A. Gu, W. Li, F. Yan, T. Zhang, S. Wang, A. Solar-Lezama, K. Sen, and I. Stoica LiveCodeBench: holistic and contamination free evaluation of large language models for code. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=chfJJYC3iL) Cited by: §4.1.

[^18]: V. Kontonis, Y. Zeng, S. Garg, L. Chen, H. Tang, Z. Wang, A. H. Awadallah, E. Horvitz, J. Langford, and D. Papailiopoulos MEMENTO: teaching LLMs to manage their context. In Third Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=YaYiQDVsi0) Cited by: §7.

[^19]: W. Kwon, Z. Li, S. Zhuang, Y. Sheng, L. Zheng, C. H. Yu, J. Gonzalez, H. Zhang, and I. Stoica Efficient memory management for large language model serving with pagedattention. In Proceedings of the 29th symposium on operating systems principles, pp. 611–626. Cited by: §4.1, §6.

[^20]: M. Li, Y. Feng, X. Xie, and W. J. Song REAL: REtrieval-reAsoning and logic-constructed attention behaviors for long-context KV cache compression. In Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), M. Liakata, V. P. Moreira, J. Zhang, and D. Jurgens (Eds.), San Diego, California, United States, pp. 39035–39052. External Links: [Link](https://aclanthology.org/2026.acl-long.1811/), [Document](https://dx.doi.org/10.18653/v1/2026.acl-long.1811), ISBN 979-8-89176-390-6 Cited by: §7.

[^21]: Y. Li, Y. Huang, B. Yang, B. Venkitesh, A. Locatelli, H. Ye, T. Cai, P. Lewis, and D. Chen SnapKV: LLM knows what you are looking for before generation. In The Thirty-eighth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=poE54GOq2l) Cited by: §1, §2, §7.

[^22]: H. Lightman, V. Kosaraju, Y. Burda, H. Edwards, B. Baker, T. Lee, J. Leike, J. Schulman, I. Sutskever, and K. Cobbe Let's verify step by step. In The Twelfth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=v8L0pN6EOi) Cited by: §4.1.

[^23]: M. Liu, A. Palnitkar, T. Rabbani, H. Jae, K. R. Sang, D. Yao, S. Shabihi, F. Zhao, T. Li, C. Zhang, F. Huang, and K. Zhang Hold onto that thought: assessing KV cache compression on reasoning. arXiv preprint arXiv:2512.12008. Cited by: §5.1, §7.

[^24]: Z. Liu, A. Desai, F. Liao, W. Wang, V. Xie, Z. Xu, A. Kyrillidis, and A. Shrivastava Scissorhands: exploiting the persistence of importance hypothesis for LLM KV cache compression at test time. In Advances in Neural Information Processing Systems, Cited by: §7.

[^25]: Z. Liu, J. Yuan, H. Jin, S. Zhong, Z. Xu, V. Braverman, B. Chen, and X. Hu KIVI: a tuning-free asymmetric 2bit quantization for KV cache. In Forty-first International Conference on Machine Learning, External Links: [Link](https://openreview.net/forum?id=L057s2Rq8O) Cited by: §7.

[^26]: W. Mao, X. Lin, W. Huang, Y. Xie, T. Fu, B. Zhuang, S. Han, and Y. Chen TriAttention: efficient long reasoning with trigonometric KV compression. In Forty-third International Conference on Machine Learning, External Links: [Link](https://openreview.net/forum?id=0tgzJK50Jz) Cited by: §1, §2, §6.

[^27]: N. Muennighoff, Z. Wang, Z. Chen, W. Shi, B. Hui, J. Yang, D. Jiang, M. Senghaas, F. Obeid, J. Hagemann, S. Jaghouar, L. Schmidt, P. Liang, J. Wei, A. Y. Ng, L. Zettlemoyer, Y. Choi, and M. Lewis Prefix sliding for efficient test-time scaling. arXiv preprint arXiv:2608.26070. Cited by: §7.

[^28]: OpenAI Learning to reason with LLMs. Note: [https://openai.com/index/learning-to-reason-with-llms](https://openai.com/index/learning-to-reason-with-llms) Cited by: §1.

[^29]: J. Park, D. Jones, M. J. Morse, R. Goel, M. Lee, and C. Lott KeyDiff: key similarity-based KV cache eviction for long-context LLM inference in resource-constrained environments. In The Thirty-ninth Annual Conference on Neural Information Processing Systems, External Links: [Link](https://openreview.net/forum?id=uBaFH7aQnC) Cited by: §7.

[^30]: D. Rein, B. L. Hou, A. C. Stickland, J. Petty, R. Y. Pang, J. Dirani, J. Michael, and S. R. Bowman GPQA: a graduate-level google-proof q&a benchmark. In First Conference on Language Modeling, External Links: [Link](https://openreview.net/forum?id=Ti67584b98) Cited by: §4.1.

[^31]: S. Roy, M. Zhai, H. Hajimirsadeghi, and G. Samei Coverage-driven KV cache eviction for efficient and improved inference of LLM. arXiv preprint arXiv:2606.29563. Cited by: §7.

[^32]: J. Tang, Y. Zhao, K. Zhu, G. Xiao, B. Kasikci, and S. Han Quest: query-aware sparsity for efficient long-context LLM inference. In International Conference on Machine Learning, Cited by: §7.

[^33]: X. Wang How much cache does reasoning need? depth-cache tradeoffs in KV-compressed transformers. arXiv preprint arXiv:2604.17935. Cited by: §5.3.

[^34]: F. Wu, S. Silwal, and Q. Zhang Randomization boosts KV caching, learning balances query load: a joint perspective. In The Fourteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=R7fv5NWfMm) Cited by: §7.

[^35]: W. Wu, Y. Wang, G. Xiao, H. Peng, and Y. Fu Retrieval head mechanistically explains long-context factuality. In The Thirteenth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=EytBpUGB1Z) Cited by: §5.2.

[^36]: G. Xiao, Y. Tian, B. Chen, S. Han, and M. Lewis Efficient streaming language models with attention sinks. In The Twelfth International Conference on Learning Representations, External Links: [Link](https://openreview.net/forum?id=NG7sS51zVF) Cited by: §2, §4.1, §5.1, §7.

[^37]: F. Xu, T. Goyal, and E. Choi RefreshKV: updating small KV cache during long-form generation. In Proceedings of the 63rd Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), W. Che, J. Nabende, E. Shutova, and M. T. Pilehvar (Eds.), Vienna, Austria, pp. 24878–24893. External Links: [Link](https://aclanthology.org/2025.acl-long.1211/), [Document](https://dx.doi.org/10.18653/v1/2025.acl-long.1211), ISBN 979-8-89176-251-0 Cited by: §7.

[^38]: J. Xu, J. Pan, H. Wang, Y. Zhou, J. Ye, Y. Wang, and G. Dai SpeContext: enabling efficient long-context reasoning with speculative context sparsity in llms. In Proceedings of the 31st ACM International Conference on Architectural Support for Programming Languages and Operating Systems, Volume 2, ASPLOS '26, New York, NY, USA, pp. 1832–1847. External Links: ISBN 9798400723599, [Link](https://doi.org/10.1145/3779212.3790224), [Document](https://dx.doi.org/10.1145/3779212.3790224) Cited by: §7.

[^39]: A. Yang, A. Li, B. Yang, B. Zhang, B. Hui, B. Zheng, B. Yu, C. Gao, C. Huang, C. Lv, C. Zheng, D. Liu, F. Zhou, F. Huang, F. Hu, H. Ge, H. Wei, H. Lin, J. Tang, J. Yang, J. Tu, J. Zhang, J. Yang, J. Yang, J. Zhou, J. Zhou, J. Lin, K. Dang, K. Bao, K. Yang, L. Yu, L. Deng, M. Li, M. Xue, M. Li, P. Zhang, P. Wang, Q. Zhu, R. Men, R. Gao, S. Liu, S. Luo, T. Li, T. Tang, W. Yin, X. Ren, X. Wang, X. Zhang, X. Ren, Y. Fan, Y. Su, Y. Zhang, Y. Zhang, Y. Wan, Y. Liu, Z. Wang, Z. Cui, Z. Zhang, Z. Zhou, and Z. Qiu Qwen3 technical report. arXiv preprint arXiv:2505.09388. Cited by: §4.1.

[^40]: L. Yang, Z. Zhang, A. Jain, S. Cao, B. Yuan, Y. Chen, Z. Jia, and R. Netravali Less is more: fast and accurate reasoning with cross-head unified sparse attention. In Forty-third International Conference on Machine Learning, External Links: [Link](https://openreview.net/forum?id=trSWJ99WzS) Cited by: §7.

[^41]: A. Yuan, T. Shen, and D. Zhang Not all thoughts need HBM: semantics-aware memory hierarchy for LLM reasoning. arXiv preprint arXiv:2605.09490. Cited by: §5.1, §7.

[^42]: H. Zhang, H. Zhang, X. Ma, J. Zhang, and S. Guo LazyEviction: lagged KV eviction with attention pattern observation for efficient long reasoning. In Proceedings of the 64th Annual Meeting of the Association for Computational Linguistics (Volume 1: Long Papers), M. Liakata, V. P. Moreira, J. Zhang, and D. Jurgens (Eds.), San Diego, California, United States, pp. 36335–36352. External Links: [Link](https://aclanthology.org/2026.acl-long.1683/), [Document](https://dx.doi.org/10.18653/v1/2026.acl-long.1683), ISBN 979-8-89176-390-6 Cited by: §7.

[^43]: Z. Zhang, Y. Sheng, T. Zhou, T. Chen, L. Zheng, R. Cai, Z. Song, Y. Tian, C. Ré, C. Barrett, Z. Wang, and B. Chen H2O: heavy-hitter oracle for efficient generative inference of large language models. In Advances in Neural Information Processing Systems, Cited by: §1, §2, §7.
