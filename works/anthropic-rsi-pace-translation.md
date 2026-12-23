---
title: "递归自我改进与 AI 进展的速度"
sourceTitle: "Recursive Self-Improvement and the Pace of AI Progress"
sourceUrl: "https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf"
requestedUrl: "https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf"
sourceAuthor: "Charles I. Jones、Johannes Hermle、Benjamin F. Jones、Anton Korinek、Christopher Tonetti、Peter McCrory（The Anthropic Institute）"
author: "Charles I. Jones, Johannes Hermle, Benjamin F. Jones, Anton Korinek, Christopher Tonetti, Peter McCrory"
publishDate: "2026-12-10"
type: "工作论文（AI 经济学 / 递归自我改进理论建模 / 能力测度与政策模拟）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取 PDF URL 仅得元数据壳；经用户授权 fallback 下载官方 45 页 PDF，pdftotext -layout 重建全文、pdftoppm 300 dpi 渲染裁剪 16 张矢量图 → baoyu-translate refined 全文逐译"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-23"
sourceFigureCount: 16
coverImage: "imgs/anthropic-rsi-pace/fig01-a-eci-frontier.png"
tags:
  - 递归自我改进
  - 智能爆炸
  - AECI
  - AI 能力测度
  - AI 经济学
  - 算力弹性
  - 放慢前沿
  - 工作论文
pipelineRunId: "20261223-anthropic-recursive-self-improvement"
pipelineSource: "translate/20261223-anthropic-recursive-self-improvement/works-ready/anthropic-rsi-pace-translation.md"
---

# 递归自我改进与 AI 进展的速度

> **原文**：[Recursive Self-Improvement and the Pace of AI Progress](https://www.anthropic.com/research/working-papers/2026-04/recursive-self-improvement-and-the-pace-of-ai-progress.pdf)（The Anthropic Institute Working Paper 2026-04，2026-12-10）
> **作者**：Charles I. Jones、Johannes Hermle、Benjamin F. Jones、Anton Korinek、Christopher Tonetti、Peter McCrory
> **机构**：The Anthropic Institute（Tonetti 在 Stanford GSB）

**摘要**：本文使用一个递归自我改进（RSI）的经济模型来解释 Anthropic 版 Epoch 能力指数（AECI）——一个综合衡量 AI 性能的指标——近期的加速。在该模型中，当不断增长的研究投入与 AI 自动化研究带来的反馈之和，超过"想法越来越难发现"这一事实时，能力就会加速提升。如果不采取措施放慢 AI 的进展，我们发现 AECI 今天约为 186，在我们考察的案例中有 69% 到 2028 年底超过 300。作为对比，这至少与今天的前沿高于 GPT-2 的距离一样高——GPT-2 是 2019 年的模型，连几句连贯的话都拼不太出来。

\* C. Jones、Hermle、B. Jones、Korinek 与 McCrory 任职于 Anthropic。Tonetti 任职于 Stanford GSB。C. Jones、B. Jones 与 Korinek 正在学术机构休假。我们感谢 Joel Becker、Brian Calvert、Francesco Mosconi、Jun Shern Chan 以及 Anthropic 经济学团队有益的讨论与意见。我们大量使用 Claude 作为研究与写作助手。本文观点仅代表作者本人，不一定代表 Anthropic 或 The Anthropic Institute 的观点。任何剩余错误由作者负责。

## 1. 引言

Demis Hassabis 最近提出，人类正处于"奇点的山脚"，距离 AI 系统在全部人类认知能力上比肩人类大概只有几年（Hassabis, 2026）。Dario Amodei 警告说，"（AI 能力的）提升速度可能变得快得惊人"，至少在没有实质性干预来"放慢前沿"的情况下是如此（Amodei, 2026a）。这些说法抓住了这样一个观念：世界正越来越接近递归自我改进（RSI）——即 AI 模型自主构建自己的继任者。与这些表态一致，证据表明 Claude 正在日益加速 AI 研究（Favaro and Wright, 2026; METR, 2026; Anthropic, 2026d）。最新估计提示，AI 现在可能正在将 Anthropic 整体的能力进展速度翻倍（Anthropic, 2026a）。

![图 1](imgs/anthropic-rsi-pace/fig01-a-eci-frontier.png)

**图 1：AECI 前沿**

*注：AECI 分数截至 2026 年 12 月 4 日，即 Kaplan (2026) 所用数据。Anthropic (2026a) 中的分数在该日期之后有更新，略有不同。每个模型按其内部发布日期标注日期。模型 2 至 7 是报告中对内部模型的称呼。空心点低于前沿，未计入趋势线。*

衡量进展的一个关键指标是 Anthropic 版 Epoch 能力指数（AECI），如图 1 所示。它是 Anthropic 对一个最初由非营利 AI 研究机构 Epoch AI 开发的指数（Ho et al., 2025）的版本。在 2025 年 10 月之前，该指数大约每年上升 15 点。自那以后，斜率翻了一倍多，达到每年 32 点。最新的内部模型甚至位于这条趋势线之上。

其他证据也指向提速。模型的预训练损失衡量它在预测未参与训练的文本时的错误程度。2026 年这一损失在 Anthropic 和 OpenAI 都比之前下降得更快（Kaplan, 2026; Pachocki, 2026）。基于 AI 智能体团队的一个 AECI 版本显示出更大的斜率变化（Anthropic, 2026a）。

为了给这些数字一个直观感受，不妨看看能力本身。2024 年的模型以不会认钟表时间、数不清"strawberry"里有几个 R 而闻名。两年后，Claude 编写了 Anthropic 代码库新增代码的 90% 以上（Anthropic, 2026b, p. 142），前沿模型正在解决千禧年大奖级别的数学问题，包括黎曼猜想的证明（Alpöge, 2026; Tao, 2026），并在生物学上取得基础性突破（Anthropic, 2026c）。这两年期间，AECI 从 133 升至 186。这就是 53 点进展的样子。现在想象一下再取得同样大的进展，或者再重复两次、四次。

在什么情况下我们应该预期 AI 进展的加速会持续，如果持续又会把世界带向何方？为回答这些问题，我们使用一个先进的 AI 与研发模型。我们所有数字都有不确定性，模型也可能以多种方式出错（我们将在结论部分讨论）。但在研究了广泛的情景后，我们发现具有提示性的证据：如果不放慢进展，人类可能确实正处于 AI 能力急剧加速的山脚。

该模型包含四个影响 AI 能力演化的渠道，由四个参数支配：

- **研究投入（$\lambda$）**：推动 AI 能力向前发展的关键投入是研究者和计算资源（"算力"）的数量。然而，在任何给定时间，这些投入都可能遭遇收益递减，用 $\lambda \le 1$ 表示：翻倍投入带来的 AI 进展可能不到翻倍。
- **想法越来越难发现（$\beta$）**：随着低垂果实先被摘走，进展往往会随时间变得更难（Bloom et al., 2020）。我们的模型允许这一点同样适用于 AI。
- **自动化（$s_K$）**：前沿 AI 模型随时间变得更强，并接管了此前由人类研究者执行的 AI 研究任务中越来越大的份额。这是 AI 发展的关键正反馈回路：随着 AI 模型能力增强，它们承担了更多构建更好 AI 的工作。
- **弱链接（$\theta$）**：研究任务彼此异质。编码和数学之类的一些任务已被证明相对容易改进。但其他任务——例如涉及"研究品味"（即判断哪些新想法有前景的良好鉴赏力）的任务——可能更难取得进展。AI 进展的整体速度最终受限于"最弱的一环"，即最难改进的研究任务。

按照我们的模型，近期的加速可能是一次起飞——AI 进展强烈地反哺自身并导致智能爆炸——也可能是一次向稳定进展速度的转轨。会出现哪种情况、未来几年进展会加速多少，取决于这四个参数。具体而言，更强 AI 带来的反馈效应是否压过 AI 进展日益增加的难度？自动化（$s_K$）是模型中反馈的来源。收益递减（$\lambda$）和弱链接（$\theta$）各自将其缩小，因此反馈强度是乘积 $\lambda s_K \theta$。想法越来越难发现（$\beta$）并不改变这一反馈；它是一股单独减缓进展的力量，反馈必须克服它。因此，关键参数组合是这两者之比：

$$\text{想法带来的反馈：}\quad \frac{\lambda s_K \theta}{\beta}. \tag{1}$$

这个比率是模型中反馈的净强度。如果比率大于 1，反馈效应强到足以产生智能爆炸。如果比率小于 1，增长不会爆炸，但这一反馈效应的强度仍然支配着未来几年的进展速度。

为了估计反馈强度，我们结合了度量与情景分析。对于尚无法精确量化的渠道，我们探索一系列合理的参数值。图 2 总结了在无人为放慢前沿的情况下的结果，展示了一组我们认为与近期证据相容的可能未来路径。¹ 首先看两条虚线，它们分别按照 2025 年和 2026 年的平均速度外推。以 2026 年更快的速度，AECI 预计到 2028 年底达到 254，到 2030 年 6 月达到 300。仅仅是延续既有趋势，就意味着 AI 能力的大幅提升。

¹ 此注为完整性而保留，尽管它只有在论文细节呈现之后才有意义。在前两个面板中，$\lambda$ 在 $[0.1, 1]$ 上均匀分布。108 个上升情形组合了 12 个 $\lambda$ 值、初始算力弹性 0.5、0.75、0.9，以及将 AECI 映射为能力的三个比例因子值。108 个恒定情形使用 36 个 $\lambda$ 值和同样的三个算力弹性。

![图 2](imgs/anthropic-rsi-pace/fig02-paths-to-300.png)

**图 2：AECI 走向 300 的路径**

*注：各面板对应论文其余部分将要解释的不同假设。所有面板都假设不采取措施放慢 AI 进展。在前两个面板中，粗线是中位数，深色带覆盖各日期上中间一半的情形，浅色带覆盖全部情形。色带和百分比反映的是我们的参数取值网格，并非概率。虚线延伸图 1 中的两条趋势，分别从 2025 年 10 月起按每年 15.3 点和从最新模型日期起按每年 32.3 点。第三个面板展示图 11 中的三个示例。*

图 2 有三个面板，各代表我们关于 AI 进展的模型的定性不同版本。三者都允许加速至少持续一段时间。第一个"恒定算力弹性"展示 108 个情景，假设算力在 AI 研究支出中占稳定份额。第二个"上升算力弹性"再展示 108 个情景，其中研究算力随时间变得更加重要。第三个"不均匀进展"考虑如果 AI 研究被最难改进的任务拖住会发生什么。

在图 2 的所有情景中，AI 能力在未来两年的提升都比 2026 年更快。但各情景在人类多久、多突然地发展出强大得多的 AI 系统上有所不同。到 2028 年底，前两个面板中有 69% 的情形 AECI 超过 300，比当前最先进水平高出 110 多点。这一进展速度是过去两年所见 53 点进展的两倍。²

蓝色路径的进展更快，它们假设——在我们看来是合理的——算力对 AI 研究随时间变得更加重要（"上升的算力弹性 $s_{Kt}$"）。在这些情景中，94% 的情形到 2028 年底超过 300 点 AECI。

图 2 中绿色"不均匀进展"曲线展示当 AI 在某些研究任务上改进得比另一些更慢时会发生什么（第 5 节）。那些任务是弱链接，最终会拖慢进展。在这些路径上，AECI 先猛增然后放缓。到 2028 年底，AECI 介于 260 和 335 之间。在三条路径中最慢的那条上，AECI 直到 2030 年才达到 300。

² AECI 本身是有测量误差的。在 12 月 4 日的数据中，其斜率变化的置信区间从 1.7 倍到 2.6 倍。69% 在下端降到 39%，在上端升到 96%（见第 7 节）。

AECI 达到 300 意味着什么？这里有两种思考方式。第一，它高于今天前沿的距离，至少与今天前沿高于 GPT-2 的距离一样大——GPT-2 是 2019 年的模型，连几句连贯的话都拼不太出来。³ 第二，考虑 AI 模型能以 50% 成功率完成的软件任务长度。历史上，每增加 5 点，这一时间跨度大致翻倍（Ho et al., 2025; METR, 2025）。达到 300 时，它将从今天约一周的人类工作量升至超过 10 万年。这个数字显然远远超出当前基准的范围，几乎毫无意义。但从某种意义上说，这正是要点：300 AECI 点对应的智能水平可能甚至超越最优秀的人类专家，令人难以理解。

³ AECI 为 300 比今天的前沿高 114 点。GPT-2 早于该指数，因此它与今天的距离必须估计。考虑 AI 能完成的任务长度。它已从 GPT-2 的 2 秒（METR, 2025）上升到今天 GPT-6 Astra 的约一周人类工作，这是 16 次翻倍，按每次翻倍 5 点计即 80 点。

图 2 中的色带和百分比反映的是我们的参数取值网格，并非概率。但它们向我们暗示，Dario Amodei 所说的"数据中心里的天才之国"（Amodei, 2024）可能即将到来，或许比本文许多作者最初预期的要早得多。

我们的模型揭示的一个洞见是：AI 甚至在实现完全 RSI 之前就能加速进展。当前沿 LLM 协助人类研究者执行任务时，这释放了人类时间，使其专注于瓶颈和弱链接，例如 AI 研究中的构思阶段。进展可以在所有研究任务实现自主之前就大幅加速。

加速是一种选择。它是前沿实验室在规则和监管下所采取行动的结果，实验室和社会可以做出不同选择。如果前沿实验室通过冻结其研究投入水平来放慢前沿，会发生什么？第 6 节表明，在我们的模型中，冻结投入将 AECI 达到 300 的时间中位推迟约一年，但在爆炸情形中只推迟约 3 个月。在模型中通过限制研究投入来阻止智能爆炸，要求这些投入（研究算力和人类研究者）以指数方式萎缩，以抵消自动化的反馈。一次性按比例削减可能不够。另一种方法是在将新模型用于 AI 研究之前等待（Amodei, 2026b）。在我们的模型中，等待 1、2、3 个月分别将 AECI 达到 300 的时间中位推迟约 3、6、9 个月。在爆炸情形中，等待 1 个月产生与永久冻结投入相同的中位延迟。

**近期相关文献。** METR (2026) 强调了图 1 中的提速。这引发了关于未来可能发生什么的种种猜测。一篇与我们密切相关的论文是 Garicano and Imas (2026)。他们推导出了我们的式 (3) 以及其他结果，并得出结论：尚无令人信服的智能爆炸证据。本文有两点主要不同。第一，我们发现无论动态是否爆炸，AI 进展在未来几年都可能很快。第二，我们让算力弹性随着 LLM 承担越来越大的 AI 研究任务份额而上升。上升的弹性增强了自动化的反馈并加快进展。

Cunningham et al. (2026) 发展了一系列 RSI 模型，并推导了"自我维持加速"的条件——即无需研究者与算力等外生投入增长也能持续下去的加速。这对应式 (1) 中反馈比率大于 1。他们在一份粗略校准中逐个弹性地搭建反馈回路，发现它还不够强，但似乎正在增强。AI Futures Project 模拟了一个详细的 AI 研发自动化模型，参数设为其作者自己的估计（Lifland et al., 2026a）。在根据 METR (2026) 更新后，其作者预测，在没有实质性刻意减速的情况下，超级 AI 研究者很可能在 2027 年到来（Lifland et al., 2026b）。相对于这些论文，我们直接从 AECI 的加速中估计反馈的整体强度，而不是从其各组成部分的单独估计中自下而上搭建。

## 2. RSI 的经济模型

我们的框架是 Davidson, Halperin, Houlden, and Korinek (2026) 与 Jones and Tonetti (2026) 中模型的简化版本。它有两个关键方程：一个思想生产函数，以及一个自动化方程——新想法使 AI 更有能力，从而让它承担越来越大的研究任务份额。

**思想生产函数。** 第一个方程让人想起 Romer (1990) 与 Jones (1995)：

$$\frac{\dot{Q}_t}{Q_t} = \bar{q} R_t^\lambda Q_t^{-\beta}. \tag{2}$$

这里 $Q_t$ 是 AI 的能力，$R_t$ 是复合研究投入。AI 能力的增长率取决于研究投入和既有的能力存量。指数 $\lambda \in (0, 1]$ 支配某一时点上的研究回报。小于 1 的值表示收益递减，即研究投入翻倍带来的新想法流量不到翻倍。指数 $\beta$ 刻画 AI 改进越来越难发现的程度，如 Bloom, Jones, Van Reenen, and Webb (2020) 所述。

令 $g_{xt}$ 表示任意变量 $x_t$ 的增长率 $\dot{x}_t / x_t$。对第一个方程取对数并求导，得

$$\frac{d \ln g_{Qt}}{dt} = \lambda g_{Rt} - \beta g_{Qt}. \tag{3}$$

两股力量支配能力的增长率。研究投入增长 $g_{Rt}$ 将其推高，但受"踩到彼此的脚"参数 $\lambda$ 的抑制。"想法越来越难发现"的力量（强度 $\beta$）将其拉低。只有当第一股力量超过第二股时，增长才会加速。

**研究的自动化。** 第二个方程刻画 AI 如何自动化研究：

$$R_t = F(Q_t K_t, L_t). \tag{4}$$

研究投入 $R_t$ 本身是研究算力 $K_t$ 与人类 AI 研究者 $L_t$ 的规模报酬不变函数。AI 能力增强研究算力，因此 $Q_t K_t$ 是用于构建更多能力的"有效算力"。⁴ 附录 A 展示 $F(\cdot)$ 如何从一个标准的、嵌套了许多近期论文的基于任务的方法中产生。⁵

⁴ $Q_t$ 上的一次指数是一种归一化，用以确定 $Q_t$ 的单位。$Q_t$ 翻倍对研究投入的提升与 $K_t$ 翻倍相同。另外，为保持模型简单，我们不区分训练算力与实验算力。

⁵ 例如参见 Aghion et al. (2019)、Jones and Liu (2024)、Davidson et al. (2026) 与 Jones and Tonetti (2026)。

对式 (4) 取对数并求导，得到标准的增长核算方程：

$$g_{Rt} = s_{Kt}(g_{Qt} + g_{Kt}) + (1 - s_{Kt}) g_{Lt}, \tag{5}$$

其中 $s_{Kt} \equiv \partial \ln R_t / \partial \ln K_t$ 是研究投入对算力的弹性，简称"算力弹性"。

**加速方程及其直觉。** 模型的关键结果来自将式 (5) 代入式 (3) 并整理各项：

$$\frac{d \ln g_{Qt}}{dt} = \underbrace{\lambda g_{\kappa t}}_{\text{更多投入}} + \underbrace{(\lambda s_{Kt} - \beta) g_{Qt}}_{\substack{\text{更好 AI}\\\text{更难想法}}}, \tag{6}$$

其中 $g_{\kappa t} \equiv s_{Kt} g_{Kt} + (1 - s_{Kt}) g_{Lt}$ 是实际研究投入（算力与人类研究者）的增长率。

增长是否加速取决于三项。第一项是半内生增长的标准力量。更多算力和更多研究者提高研究投入。在给定能力水平下，研究投入每增加 1%，想法流量增加 $\lambda$%。$-\beta g_{Qt}$ 项是"想法越来越难发现"的力量。当 $s_{Kt} = 0$ 时只剩这两项，于是 $g_Q$ 稳定在半内生速率 $\lambda g_\kappa / \beta$。

新项 $\lambda s_{Kt} g_{Qt}$ 来自自动化研究。回忆 $s_{Kt}$ 是算力弹性。每单位算力随能力改进而变得更有效。$Q_t$ 每增加 1%，每单位算力的有效性就提高 1%，这让研究投入提高 $s_{Kt}$%，想法流量提高 $\lambda s_{Kt}$%。

关键问题是自动化力量是否压过想法越来越难发现。当 $\lambda s_{Kt}$ 持续低于 $\beta$ 时，想法越来越难发现的力量占主导，增长率稳定。当它持续高于 $\beta$ 时，自动化力量占主导，增长爆炸。⁶

⁶ 这一结果在精神上接近 Davidson, Halperin, Houlden, and Korinek (2026)。仅考虑软件研究时，他们的爆炸条件是 $r_S f_S > 1$，其中 $r_S \equiv \lambda/\beta$，$f_S$ 是被自动化的软件研究任务比例；当任务的替代弹性为 1 时它等于 $s_K$。他们更丰富的框架还包括硬件研究、一般研究以及商品与算力生产的自动化。

### 2.1 恒定 $s_K$ 与投入增长

假设 $s_{Kt}$ 和投入增长 $g_{\kappa t} > 0$ 恒定。则 $g_{Qt}$ 遵循一个简单的运动定律：

$$\frac{d \ln g_{Qt}}{dt} = a + b\, g_{Qt}, \qquad a \equiv \lambda g_\kappa, \qquad b \equiv \lambda s_K - \beta \tag{7}$$

其中 $a > 0$，$b$ 可正、可负、可为零。称 $b\,g_{Qt}$ 为反馈项。它是扣除了"想法越来越难发现"力量之后的自动化力量。

动态分为两种主要情形，取决于 $b$ 的符号，如图 3 所示。⁷

⁷ 在临界情形 $b = 0$ 下，增长率本身以速率 $\lambda g_\kappa$ 指数增长。

![图 3](imgs/anthropic-rsi-pace/fig03-growth-rate-two-cases.png)

**图 3：两种情形下的能力增长率**

*注：$b > 0$ 与 $b < 0$ 时能力增长的动态。*

1. **爆炸式增长（$b > 0$）**：更高的 $g_{Qt}$ 使增长率进一步提高，增长爆炸。$Q_t$ 在有限时间内达到无穷。⁸
2. **半内生增长（$b < 0$）**：微分方程稳定，增长收敛到一个恒定的半内生速率：

$$g_Q^* = \frac{\lambda g_\kappa}{\beta - \lambda s_K}. \tag{8}$$

分子是投入增长的贡献，分母是扣除了自动化力量之后的"想法越来越难发现"力量。

⁸ 奇点的日期为

$$t_\infty = \frac{1}{\lambda g_\kappa} \ln\left(1 + \frac{\lambda g_\kappa}{(\lambda s_K - \beta) g_{Q0}}\right),$$

在 $g_\kappa = 0$ 时为 $1/[(\lambda s_K - \beta) g_{Q0}]$。

奇点是模型的数学特征，而不是字面预测。模型没有给能力设定上限，但实践中可能存在上限，来自计算的物理极限或可发现之物的有限存量。我们把奇点解释为这样一个世界：AI 的能力甚至远超天才级别的人类。

即使半内生情形下增长也可以加速。如果 $g_{Q0}$ 起始低于 $g_Q^*$，增长率会沿着转轨路径上升，但会收敛而不是爆炸（图 3）。因此，看到增长加速并不意味着它会爆炸。要区分两种情况，我们需要知道 $b$ 的符号，于是转向数据。

## 3. 度量与实证

### 3.1 从 AECI 到估计方程

**从 AECI 到 $\ln Q$。** AECI 本身已经是"对数"单位，因此恒定的斜率对应能力的恒定指数增长。例如，Epoch 能力指数（Ho et al., 2025）上 5 点在历史上对应 METR 时间跨度翻倍——即模型以 50% 成功率可完成的人类任务长度。这使得假设 AECI 线性于 $\ln Q_t$ 很自然：

$$\text{AECI}_t = \text{常数} + c \ln Q_t \quad\Rightarrow\quad g_{Qt} = \frac{1}{c}\Delta\text{AECI}_t, \quad \text{其中 } \Delta\text{AECI}_t \equiv \frac{d\,\text{AECI}_t}{dt}. \tag{9}$$

模型中的能力 $Q_t$ 不可观测，但 AECI 可观测。借助式 (9)，图 1 中的 AECI 数据让我们可以测量能力增长 $g_{Qt}$，只差一个比例因子 $c$。这个因子是 $\ln Q_t$ 每增加一个对数点对应的 AECI 点数。也就是说，AECI 增加 $c$ 点对研究投入的提升，与研究算力增加一个对数点相同。

**估计方程。** 因此我们可以在 AECI 数据上估计加速方程（仍保持 $s_K$ 和投入增长恒定）。代入 $g_{Qt} = \Delta\text{AECI}_t / c$ 得到与式 (7) 几乎相同的方程，只是以 AECI 为单位：

$$\frac{d \ln \Delta\text{AECI}_t}{dt} = a + \tilde{b}\,\Delta\text{AECI}_t, \qquad \tilde{b} \equiv b/c. \tag{10}$$

两个方程的左侧（加速度）相同，因为 $c$ 在对数导数中消去。注意因为 $c > 0$，$\tilde{b}$ 与 $b$ 同号，所以 AECI 数据无需 $c$ 的值就能识别反馈项的符号。

该微分方程对 AECI 有闭式解，因此我们可以用最小二乘估计其系数。拟合见图 4。在水平值上，均方根误差（RMSE）为 1.66 个 AECI 点，与指数斜率（$\tilde{b} = 0$）相同，而 2025 年 10 月 3 日的单次斜率变化为 1.36。单次斜率变化拟合最好，因为 AECI 在该日期两侧都接近直线。我们把更高的斜率解释为持续加速的一部分，但它也可能是一次性的进展速度跃升；若如此，到 2028 年底 AECI 将只有约 254，并在 2030 年 6 月达到 300。由于许多 $a$ 与 $\tilde{b}$ 的组合都能同样好地拟合数据，最小二乘无法分别确定它们。最佳拟合给出 $\hat{a} = 0.57$ 和略微为负的 $\tilde{b}$，但 $a$ 从 0 到约 2 的值都不能被拒绝。因此我们利用模型结构来约束 $a$。

![图 4](imgs/anthropic-rsi-pace/fig04-a-eci-fitted-curves.png)

**图 4：AECI 前沿与三条拟合曲线**

*注：AECI 截至 2026 年 12 月 4 日。每个模型按其内部发布日期标注日期。曲线由最小二乘拟合到 AECI 水平值。蓝线是 $a$ 与 $\tilde{b}$ 自由取值的式 (10)。它与指数斜率（$\tilde{b} = 0$）曲线几乎相同。估计的斜率变化日期为 2025 年 10 月 3 日。*

### 3.2 用模型结构约束 $a$

在模型中，$a$ 不是自由系数。它等于 $\lambda g_\kappa$，即投入增长对加速的贡献，因此它取决于研究投入回报以及算力和研究者的增长。投入增长在 AECI 之外被度量。因此对于给定的 $\lambda$，我们可以直接计算 $a$，然后只从 AECI 估计 $\tilde{b}$。

数据中的一个关键矩是平均加速度。在全样本上，它约为每年 0.48，因此 AECI 的斜率每年上升约 62%（$e^{0.48} \approx 1.62$）。2025 年 10 月前后的加速相近，分别为每年 0.53 和 0.44，样本太小无法区分二者，因此我们使用一个数字。

在样本上对方程 (10) 取平均，得到一个有助于直觉的方程：

$$0.48 = \lambda g_\kappa + \tilde{b}\,\Delta\text{AECI}, \tag{11}$$

其中 $\Delta\text{AECI}$ 是平均斜率。0.48 的加速度是投入增长（受 $\lambda$ 抑制）与反馈之和。如果投入增长 $g_\kappa$ 很大，那么要么 $\lambda$ 必须小，要么 $\tilde{b}$ 必须为负。这一权衡是实证结果的核心。

回忆 $g_\kappa$ 是算力与研究者增长率的加权平均。METR (2026) 报告，Anthropic 近期的加速并非源于训练算力增长加快。我们接受这一发现，并假设算力每年约增至 5 倍，研究者约 2 倍。⁹ 取对数，这两个增长率分别为 $\ln(5) = 1.6$ 和 $\ln(2) = 0.7$，因此 $g_\kappa$ 介于 0.7 与 1.6 之间；若算力弹性大，则更接近 1.6。

⁹ Epoch AI 估计，前沿语言模型的训练算力自 2020 年以来每年增长 5×（Sevilla and Roldán, 2024; Epoch AI, 2026），OpenAI 的总算力在 2024 和 2025 年每年约增长 4×（You, 2026）。我们找到的公开人数统计未单独区分研究者。在 OpenAI、Google DeepMind 和 Anthropic 合计，员工从 2023 年底约 3,600 人增至 2025 年底约 12,000 人（You et al., 2026），即每年 1.8×。在 Anthropic，员工从 2024 年底的 940 人增至 2026 年 9 月 30 日的 5,300 人（Anthropic, 2026b, p. 67），即每年 2.7×。Wilmers et al. (2026) 报告 Anthropic 去年规模增长了两倍，而技术部门占雇员比例从 61% 降至 56%，因此技术雇员增长了约 2.8×。以 Garicano and Imas (2026) 从登记声明中推断的 2025 年 9 月 30 日 1,960 名员工计，增长了约 2.5×。

回到式 (11)。投入增长与反馈之和必须等于 0.48，而投入增长很快。当 $\lambda$ 小时，投入增长只解释了加速的一部分，正反馈必须解释其余部分。当 $\lambda$ 大时，投入增长足以解释加速有余，因此反馈必须为负。例如，在 $g_\kappa = 1.4$ 时，如果 $\lambda$ 低于约 0.35，我们就处于 $\tilde{b} > 0$ 的爆炸情形。如果 $\lambda$ 高于这个值，我们就处于 $\tilde{b} < 0$ 的半内生增长情形。

### 3.3 恒定算力弹性 $s_K$ 下的结果

我们施加 $a = \lambda g_\kappa$，并通过对整条 AECI 路径做最小二乘拟合来估计 $\tilde{b}$。式 (11) 给出几乎相同的答案。

估计还需要算力弹性 $s_K$ 的值。如果前沿实验室将投入价格视为给定并最小化其研究投入成本，它会令算力和研究者的每美元边际产出相等，因此算力弹性等于算力在研究支出中的份额。Ho and Whitfill (2025) 根据 OpenAI 2024 年预算将该份额估计为 0.59 到 0.75。我们的基线是 $s_K = 0.75$，即该区间上限，理由有二。第一，随着 AI 接管更多研究任务，算力份额自 2024 年以来很可能已上升。第二，更高的 $s_K$ 提高投入增长 $g_\kappa$，留给反馈的加速更少，因此基线偏向更弱的反馈。我们在图 6 和附录 D 中考虑其他值。

**起飞还是转轨？** 图 5 展示拟合模型向前运行五年的结果，保持算力弹性与投入增长恒定。四个 $\lambda$ 值的路径对 2024–26 年数据的拟合程度大致相同，随后迅速分化。当 $\lambda$ 小时，投入增长只解释加速的一部分，因此 $\tilde{b}$ 必须为正。在这些情形（$\lambda = 0.1$ 与 $\lambda = 0.25$）中，AECI 分别在 2028 年 5 月和 2029 年 7 月达到无穷。

当 $\lambda$ 大时，投入增长足以解释加速有余，反馈项为负。当 $\lambda = 0.5$ 或 1 时，AECI 的斜率上升一段时间后稳定。当 $\lambda$ 高于约 0.35 时，$\tilde{b} < 0$，增长稳定在式 (8) 的速率。$\lambda = 0.5$ 时斜率约为每年 5.2 年的 2025 年进展；$\lambda = 1$ 时仅稳定在略高于近期速度的水平。

![图 5](imgs/anthropic-rsi-pace/fig05-project-a-eci-forward.png)

**图 5：AECI 向前投影（恒定 $s_K = 0.75$）**

*注：$\lambda$ 曲线使用 $s_K = 0.75$，算力每年增至约 5 倍，研究者约 2 倍。最佳拟合让 $a$ 与 $\tilde{b}$ 自由取值。路径在 AECI 达到 400 处截断。离开图表的路径在顶部标注，并在达到无穷时标注日期（如达到）。*

![图 6](imgs/anthropic-rsi-pace/fig06-date-reach-300-constant.png)

**图 6：恒定弹性下 AECI 达到 300 的日期**

*注：色带覆盖 $s_K$ 从 0.5 到 1 的所有值，粗线为 $s_K = 0.75$。*

**AECI 何时达到 300？** 从某种意义上说，起飞与转轨之间的区分具有误导性。也许更重要的问题是"AI 能力何时达到大致超人类的水平？"图 6 提供了回答该问题的一种方式，展示不同参数值组合下 AECI 达到 300 的日期。这些日期从 2027 年 11 月到 2030 年 2 月不等。即使最慢的情形也比 2026 年趋势线（2030 年 6 月达到 300）提前几个月。更高的 $\lambda$ 或 $s_K$ 给出更晚的日期，因为投入增长此时解释了更多加速，留给反馈的更少。

## 4. 上升的算力弹性

回忆当实验室最小化成本时，算力弹性等于算力在研究支出中的份额。随着 AI 从人类手中接管越来越多的研究任务，算力弹性可能自然上升。如果 AI 完全自动化 AI 研究，它甚至可能达到 1。第 3 节保持弹性恒定，现在让我们允许它上升。

为这种上升建模的一个简单方法是假设 $F(Q_t K_t, L_t)$ 是一个替代弹性 $\sigma > 1$ 的 CES 生产函数。于是算力弹性取决于每名研究者对应的有效算力，$s_{Kt}/(1 - s_{Kt}) = (Q_t K_t / L_t)^{1 - 1/\sigma}$，并在 $Q_t K_t$ 增长快于 $L_t$ 时升至 1。

这种情形自然出现在基于任务的微观基础中：任务是以小于 1 的替代弹性组合的"弱链接"。互补任务表面上似乎意味着 $\sigma < 1$，此时算力弹性会随有效算力增长而下降。但随着有效算力增长，AI 也从人类手中接管任务。这种再分配使算力和研究者在总量上比任务彼此之间成为更好的替代品。对于某种特定的跨任务比较优势轮廓，$F(Q K, L)$ 恰好是 $\sigma > 1$ 的 CES，因此即使任务互补，算力弹性也会升至 1（附录 B）。

加速方程 (6) 继续成立，只是 $s_{Kt}$ 在变动。在长期，$\lambda s_{Kt} - \beta$ 变为 $\lambda - \beta$，因此增长在以下条件爆炸：

$$\lambda > \beta \iff c\,\tilde{b}_0 + \lambda(1 - s_{K0}) > 0 \tag{12}$$

其中 $\tilde{b}_0$ 与 $s_{K0}$ 是 2026 年 4 月的值。AECI 的加速意味着 $\tilde{b}_0$ 绝对值很小，因此第二项通常占主导。我们在模拟路径上重新估计 $\beta$（附录 B）。

与恒定弹性情形不同，上升弹性情形需要 $c$ 的值，因为弹性随有效算力 $Q_t K_t$ 上升。回忆 $g_{Qt} = \Delta\text{AECI}_t / c$。选择 $c$ 等同于选择 $Q_t$ 增长多快。$c$ 越小，给定 AECI 变化下 $Q_t$ 增长越快。我们没有 $c$ 的直接估计，但提供可以界定它的提示性证据。AECI 上升有两个原因。第一，前沿模型用更多算力训练。第二，算法效率改善，使同样的训练算力产出更强的模型。$c$ 的值取决于这两者中哪些也提高了 $Q_t$，我们考虑两个极端情形。

在第一种情形中，训练算力和算法效率都一对一提高 $Q_t$。那么 $c$ 是在保持算法效率不变时 AECI 对对数训练算力的斜率。对于 Epoch 能力指数（AECI 的公开版本），在共享相同算法的模型家族内，该斜率平均为 4 到 6。¹⁰ 在第二种情形中，只有算法效率提高 $Q_t$。那么 $c$ 是 AECI 的年增量除以算法效率的增长率。算法效率每年增长 10×（Ho, 2026）和 6×（Ho et al., 2025）的估计给出 $c = 6.6$ 或 7.3。¹¹

¹⁰ 在 Ho et al. (2025) 中，三个 LLaMA 模型家族内的平均斜率为 0.168，其单位是 GPT-5 得 2.65、Claude 3.5 Sonnet 得 1.81。该指数将这两个模型置于 150 和 130，因此一个单位为 $20/0.84 = 23.8$ 点，斜率为 4.0 点。将 Epoch 公布的分数（Edelman and Lee, 2025）对参数数量与训练 token 数乘积（训练算力的代理）的对数回归，三个家族分别得到 6.82、7.02 和 3.14，平均 5.7。两个估计都基于大约十几个推理时代之前的模型。Cunningham et al. (2026) 在所有模型上发现 6.5，这可能高估斜率，因为用更多算力训练的模型也往往有更高的算法效率。

¹¹ 即 $15.3/\ln 10$ 与 $13.1/\ln 6$，其中 13.1 是 Ho et al. (2025) 中的前沿趋势。Ho (2026) 的 80% 区间（2× 到 50×）给出 3.9 到 22。

研究算力有两种用途。一部分运行执行研究任务的 AI 智能体。这些智能体随训练算力和算法效率一起改进，如第一种情形。其余部分运行实验，主要获益于算法效率，如第二种情形。因此 $c$ 合理地位于两种情形之间。作为检验，5 点使 METR 时间跨度翻倍。如果时间跨度翻倍对研究投入的提升与研究算力翻倍相同，那么 $c = 5/\ln 2 \approx 7$。

因此我们报告 $c = 4$、6 和 8。按 2025 年每年 15.3 点的速度，这些意味着 $Q_t$ 每年增长 46×、13× 和 6.8×。

**起飞还是转轨？** 从 $\sigma = 1.1$ 与 $s_{K0} = 0.75$ 开始。回忆在恒定 $s_K$ 下，智能爆炸只在 $\lambda$ 小的值时发生。现在让弹性从 2026 年 4 月的 $s_{K0} = 0.75$ 开始上升。图 7 展示了一系列参数值下 12 条弹性上升的样本路径。12 条路径中有 11 条爆炸，最晚的奇点在 2028 年 12 月（表 D2）。

为了看到这一结果如何推广到其他参数值，考虑图 8 以及 AECI 达到 300 的日期。每一行对应一个起始弹性，每个 $c$ 值一条曲线。在基线 $s_{K0} = 0.75$ 下，AECI 在 2027 年 6 月到 2028 年 9 月之间达到 300。在 $s_{K0} = 0.5$ 下，所有情形到 2028 年 1 月达到 300。在 $s_{K0} = 0.9$ 下，所有情形到 2029 年 6 月达到 300。当弹性起始更低、$c$ 更小时日期更早。该图的关键结果是，对广泛的参数值，到 2028 年底都会出现非常迅速的进展。

![图 7](imgs/anthropic-rsi-pace/fig07-paths-rising-elasticity.png)

**图 7：弹性上升下的路径，$s_{K0} = 0.75$，$\sigma = 1.1$**

*注：每条 $\lambda$ 曲线是表 D2 中从最新 AECI 点开始的拟合。路径在 AECI 达到 400 处截断。*

![图 8](imgs/anthropic-rsi-pace/fig08-date-reach-300-rising.png)

**图 8：弹性上升下 AECI 达到 300 的日期**

*注：基于 $\sigma = 1.1$。每一行对应一个起始算力弹性 $s_{K0}$ 的值。*

**$\sigma$ 的作用。** 上升的算力弹性是本节关键的新元素，因此我们问结果对弹性上升速度有多敏感。该速度由 $\sigma$ 支配，即有效算力 $Q_t K_t$ 与研究者 $L_t$ 之间的替代弹性。图 9 在 $s_{K0} = 0.75$、$c = 6$ 下绘制 AECI 达到 300 的日期对 $\sigma$ 的关系。除 $\sigma$ 非常接近 1 外，结果对 $\sigma$ 不敏感。即使在 $\sigma = 1$ 的最极端情形，AECI 也在 2029 年底前达到 300。在基线 1.1 下，四个日期落在 2027 年 12 月到 2028 年 3 月之间。更高的 $\sigma$ 使它们更早。

因此，当算力弹性随 AI 承担越来越大的研究任务份额而上升时，几年内发生智能爆炸是典型结果。图 2 中上升弹性情形有 82% 发生爆炸，其中 94% 到 2028 年底 AECI 达到 300。

![图 9](imgs/anthropic-rsi-pace/fig09-date-reach-300-sigma.png)

**图 9：AECI 达到 300 的日期，$s_{K0} = 0.75$，$c = 6$**

*注：虚线为基线 $\sigma = 1.1$。*

## 5. 研究任务之间的不均匀进展

到目前为止，更强的 AI 以相同比例使算力在每项研究任务上更有效，因此生产函数中只出现一个 $Q_t K_t$。然而任务彼此异质，有些可能比其他任务容易改进得多。例如，与编码和数学相关的可验证任务可能容易改进，而与研究品味和提出新想法相关的任务则可能难得多。现在我们允许这种不均匀进展。于是 AI 能力的长期改进受最弱链接限制。

为探索这一可能，我们在研究中显式引入任务：

$$R_t = \left(\int_0^1 R_{it}^{\frac{\sigma_\tau - 1}{\sigma_\tau}} di\right)^{\frac{\sigma_\tau}{\sigma_\tau - 1}}, \qquad R_{it} = Q_t^{\theta_i} \psi_k(i) K_{it} + \psi_\ell(i) L_{it}. \tag{13}$$

任务是弱链接，$\sigma_\tau < 1$，AI 与人类在任务 $i$ 上的生产率因子 $\psi_k(i)$ 与 $\psi_\ell(i)$ 固定，如附录 A 所述。新元素是任务特定的幂 $\theta_i > 0$，因此更强的 AI 在某些任务上比在另一些任务上更多地提高 AI 生产率。我们保留第 4 节的比较优势轮廓 $\psi_k(i)/\psi_\ell(i)$，因此在每项任务 $\theta_i = 1$ 时，研究投入就是该节的 CES 函数。当 $\theta_i$ 不均匀时，$R_t$ 不再是仅关于 $Q_t K_t$ 与 $L_t$ 的函数（附录 C）。加速方程 (6) 变为

$$\frac{d \ln g_{Qt}}{dt} = \lambda g_{\kappa t} + (\lambda s_{Kt} \bar{\theta}_t - \beta) g_{Qt}, \qquad \bar{\theta}_t \equiv \int_0^1 \theta_i \frac{K_{it}}{K_t} di. \tag{14}$$

反馈项现在取决于 $\bar{\theta}_t$，即按算力加权的 $\theta_i$ 平均值。我们选择单位使 2026 年 4 月时 $Q_t = 1$ 且 $\bar{\theta}_t = 1$，因此 $\psi_k(i)$ 是该日期上 AI 的生产率。

**最慢的任务决定长期。** 在分配算力以最小化成本时，实验室对 AI 执行的任务设置 $K_{it}$ 与 $[Q_t^{\theta_i} \psi_k(i)]^{\sigma_\tau - 1}$ 成正比。指数为负，因此算力流向 AI 改进最慢的任务，这让人想起 Baumol (1967) 以及 Aghion, Jones, and Jones (2019)。这意味着 $\bar{\theta}_t$ 中的权重向最低的 $\theta_i$ 偏移。当 AI 进展被改进最慢的任务瓶颈化时，弱链接逻辑现在适用于增长率。

令 $\theta \le 1$ 表示最低的 $\theta_i$。在式 (14) 中，反馈项现在是 $\lambda s_{Kt} \bar{\theta}_t - \beta$。按第 4 节的轮廓，算力弹性仍然升至 1。但现在乘积 $s_{Kt} \bar{\theta}_t$ 从 $s_{K0}$ 开始，以 $\theta$ 结束。如果 $\theta < s_{K0}$，即使 AI 最终执行所有研究任务，反馈最终也弱于今天。爆炸的条件 (12) 现在变为

$$\lambda \theta - \beta > 0. \tag{15}$$

在长期，自动化力量被最慢任务上的改进 $\theta$ 所缩小。这一条件是一般性的：只要任务是弱链接且 AI 单独最终能执行所有研究任务，它就对任意 $\theta_i$ 分布和任意比较优势轮廓成立（附录 C）。研究投入在长期按 $Q_t^\theta K_t$ 增长，因为它的增长不可能快于最慢任务上的投入，也不可能慢于 AI 在每项任务上都以该速率改进时的增长。¹²

¹² 不均匀进展可以解释为某些任务上的想法比另一些任务上更快变难发现。例如，假设每项任务都有自己的式 (2) 版本，用 $\beta_i = \beta/\theta_i$ 替代 $\beta$，并用任务特定的想法 $Q_{it}$ 以共同的单位指数进入生产。条件 (15) 于是为 $\lambda > \beta_{\max}$，其中 $\beta_{\max}$ 是最大的 $\beta_i$。

当爆炸条件不满足时，增长是半内生的，稳定在

$$g_Q^* = \frac{\lambda g_K}{\beta - \lambda \theta}. \tag{16}$$

量化这一结果的困难在于我们对 $\theta$ 的取值没有很好的把握。目前任何值都是猜测性的。我们对这种猜测采取两种方法。由于长期增长率的条件相对干净且只取决于 $\theta$，我们先刻画这一长期进展速度，然后转向需要更多假设的转轨动态。

**长期速度。** 图 10 展示 $c = 6$ 时每个 $\lambda$ 与 $\theta$ 的长期速度。如果 $\theta$ 高于约 0.75，长期进展速度非常快。0.75 意味着当 AI 在当今其执行的任务上生产率平均上升 1% 时，最慢任务上上升 0.75%。然而如果 $\theta$ 低，长期速度甚至可能慢于 2026 年。

![图 10](imgs/anthropic-rsi-pace/fig10-long-run-uneven.png)

**图 10：不均匀进展下的长期速度**

*注：基于 $s_{K0} = 0.75$ 与 $c = 6$。沿每条曲线的速度恒定，等于其顶部的数字，单位为每年多少年的 2025 年进展。图形使用 $\sigma = 1.1$，对每个 $\sigma_\tau < 1$ 相同。*

**加速可以在放缓之前持续。** 长期取决于 $\theta$，无论慢任务今天在研究支出中的份额多小。但支出只会随 $Q_t$ 上升而逐渐向它们转移。与此同时，$s_{Kt}$ 上升，这意味着进展可以在放缓之前加速。这两股力量在转轨中如何结合需要额外假设。

在本节余下部分，我们假设有两组任务：低 $\theta$ 的"慢"任务与高 $\theta$ 的"快"任务。图 11 进一步设定 $\lambda = 0.5$、$c = 6$、$\sigma_\tau = 0.5$，并展示三个情景，其中慢任务 $\theta = 0.5$，快任务的 $\theta$ 使 2026 年 4 月 $\bar{\theta} = 1$。在前两个情景（实线）中，慢任务占 2026 年 4 月研究支出的 2% 或 10%，并均匀分布在整个任务集合中。在第三个情景（虚线）中，慢任务是最晚被自动化的那 2%。

没有慢任务时，AECI 在 2028 年 4 月达到无穷。有慢任务时，三条路径在长期都稳定在每年仅 2.1 年的 2025 年进展，但它们到达的方式不同。如果慢任务占总量的 2%，AECI 在 2027 和 2028 两年间增加 144 点，即 9.4 年的 2025 年进展。到 2028 年 12 月底，三条路径上的 AECI 分别为 335、290 和 260，而 2026 年趋势线为 254。因此，尽管长期进展被慢任务瓶颈化，上升的 $s_{Kt}$ 与其他任务上的改进仍足以在近期大幅提高 AECI。

![图 11](imgs/anthropic-rsi-pace/fig11-surge-then-slowdown.png)

**图 11：先猛增后放缓：当部分任务 $\theta = 0.5$ 时的 AECI**

*注：基于 $\lambda = 0.5$、$c = 6$、$s_{K0} = 0.75$、$\sigma = 1.1$、$\sigma_\tau = 0.5$。标签是慢任务在 2026 年 4 月研究支出中的份额。其余任务的 $\theta$ 使该日期 $\bar{\theta} = 1$。实线中每组采用附录 B 的轮廓。虚线中慢任务是该轮廓的尾部。圆圈标记峰值速度，单位为每年多少年的 2025 年进展。路径从 2026 年 4 月 21 日的拟合开始，在 400 处截断。虚线延伸图 1 中的两条趋势，如图 2。*

**AECI 何时达到 300？** 图 12 对每个 $\lambda$ 以及从 0.75 到零的四个 $\theta$ 值重复这三个示例。在 $\theta = 0.75$ 时，所有情形到 2029 年 10 月达到 300。如果 $\theta$ 为 0.25 或更低且 $\lambda$ 高，弱链接效应很强，日期会移入 2030 年代。因此，不均匀进展的性质对未来结果尤为重要。

![图 12](imgs/anthropic-rsi-pace/fig12-date-reach-300-uneven.png)

**图 12：不均匀进展下 AECI 达到 300 的日期**

*注：基于 $s_{K0} = 0.75$、$c = 6$、$\sigma = 1.1$、$\sigma_\tau = 0.5$。每一行对应图 11 中的一个示例，按慢任务在 2026 年 4 月研究支出中的份额标注。圆点是图 11 中的三条路径。蓝色为 2028 年底前，橙色为 2029 或 2030 年。*

## 6. 放慢前沿

假设前沿实验室与政策制定者合作响应"放慢前沿"的号召（Amodei, 2026a）。这会把 AECI 达到 300 推迟多少？答案取决于如何放慢，而模型对某些潜在政策的有效性具有启发意义。

我们回到 AI 在所有任务上同等改进的情形，$\theta_i = 1$。模型中放慢的一种选项是从 2027 年 1 月 1 日起同时冻结算力与研究人数，令 $g_K = g_L = 0$。加速方程 (6) 于是变为

$$\frac{d \ln g_{Qt}}{dt} = (\lambda s_{Kt} - \beta) g_{Qt}. \tag{17}$$

冻结移除了投入增长项 $\lambda g_{\kappa t}$，只留下反馈项。因此延迟取决于加速中有多少来自投入。在恒定弹性下，冻结不改变 $\lambda s_K - \beta$ 的符号；在弹性上升时，也不改变式 (12) 中的条件 $\lambda > \beta$。因此冻结可以推迟爆炸，但无法阻止它。

图 13 绘制不同参数值下，达到比冻结日水平高 100 点（即 6.5 年的 2025 年进展）的 AECI 的延迟，这大约对应 AECI 292，接近我们 300 的基准。在恒定算力弹性下，当 $\lambda$ 大于约 0.5 时延迟可能相当大。在算力弹性上升时，延迟更短，往往短很多，因为反馈更强。$c$ 小时延迟最短，因为有效算力 $Q_t K_t$ 此时主要透过 $Q_t$ 增长。在 $c = 4$ 时，若弹性起始于 0.75 或更低，延迟最多 3 个月。当弹性起始更低、有更多上升空间时，延迟也更短。

![图 13](imgs/anthropic-rsi-pace/fig13-delay-from-freeze.png)

**图 13：冻结算力与研究者带来的延迟**

*注：在 2027 年 1 月 1 日冻结算力与研究者后，按起始算力弹性划分的 AECI 再上升 100 点所需多出的时间（比率尺度）。橙色曲线保持弹性恒定。蓝色曲线让弹性上升，$\sigma = 1.1$，$c = 4$、6、8。*

**缩减投入。** 什么能阻止爆炸？假设 2027 年 1 月 1 日算力与研究者都减半，然后以共同速率 $\delta > 0$ 下降，因此 $g_K = g_L = -\delta$。由于规模报酬不变，两个投入都减半使 $R_t$ 减半。AECI 斜率于是下降因子 $2^\lambda$，即 $\lambda = 0.1$ 时下降 7%，$\lambda = 0.5$ 时下降 29%，$\lambda = 1$ 时下降 50%。减半之后，加速方程为

$$\frac{d \ln g_{Qt}}{dt} = -\lambda \delta + (\lambda s_{Kt} - \beta) g_{Qt}. \tag{18}$$

第一项是投入下降带来的拖累。在恒定弹性下，如果这一拖累在减半后立即压过反馈，它就会一直压过，因为 $g_{Qt}$ 下降而反馈进一步减弱。在弹性上升时，动态可能更复杂。

图 14 展示 $\lambda = 0.5$、弹性从 0.75 上升、$c = 6$、$\sigma = 1.1$ 时的 AECI。在基线路径上，AECI 于 2028 年 1 月达到 300。减半 50% 并随后冻结研究投入将达到 300 推迟 15 个月。减半并按每年 40% 下降（略低于阻止爆炸的 46%）将延迟延长到 2030 年 8 月。每年下降 75% 使 AECI 在 246 处趋于平稳。

![图 14](imgs/anthropic-rsi-pace/fig14-cut-and-decline.png)

**图 14：50% 削减及投入下降后的 AECI**

*注：基于 $\lambda = 0.5$ 及从 $s_{K0} = 0.75$ 上升的弹性，$c = 6$、$\sigma = 1.1$，其中阈值是每年下降 46%。除基线外，算力与研究者于 2027 年 1 月 1 日减半，随后冻结或按图示速率下降。蓝色路径达到无穷，橙色路径没有。路径从 2026 年 4 月 21 日的拟合开始，在 400 处截断。虚线延伸图 1 中的两条趋势，如图 2。*

**在将新 AI 模型用于 AI 研究之前等待。** 放慢前沿的另一种方式是缓和反馈本身。例如，Anthropic 已宣布它将试验在将新前沿模型用于能力研究之前设置等待期（Amodei, 2026b）。假设实验室等待时长 $\tau$，而算力与研究者继续增长。思想生产函数 (2) 不变，但研究投入现在取决于 $Q_{t-\tau}$：

$$\frac{\dot{Q}_t}{Q_t} = \bar{q} R_t^\lambda Q_t^{-\beta}, \qquad R_t = F(Q_{t-\tau} K_t, L_t). \tag{19}$$

较旧的模型 $Q_{t-\tau}$ 做研究，但发现下一个想法的难度仍取决于前沿 $Q_t$。加速方程 (6) 现在是

$$\frac{d \ln g_{Qt}}{dt} = \lambda g_{\kappa t} + \underbrace{\lambda s_{Kt} g_{Q,t-\tau}}_{\text{更好 AI，但有滞后}} - \underbrace{\beta g_{Qt}}_{\text{更难想法}}. \tag{20}$$

想法立即变得更难发现，而来自更强 AI 的帮助稍后到达。随着进展加速，使用的模型进一步落后于前沿。因此，政策自动收紧。按近期每年 32 点的速度，等待 1 个月意味着使用落后前沿 2.7 点的模型。按每年 120 点，则落后 10 点。¹³

¹³ 只要想法越来越难发现（$\beta > 0$），任何等待期都会消除奇点。下一个等待期内的研究由已存在的模型完成，因此该期间的进展是有限的。此后每个期间都如此，所以 $Q_t$ 永远不会在有限时间达到无穷。然而在爆炸情形中增长继续加速。当长期 $\lambda s_K > \beta$ 时，式 (20) 意味着 $g_{Qt}/g_{Q,t-\tau} \to \lambda s_K/\beta$。也就是说，进展速度最终等于式 (1) 的反馈比率乘以一个等待期之前的速度。

图 15 展示当等待期适用于 2027 年 1 月 1 日之后开发的模型时，在图 14 相同参数下会发生什么。在基线路径上，AECI 于 2028 年 1 月达到 300，即政策开始后 13 个月。等待 1、2、3 个月分别将这一日期推迟 5、8、11 个月，因此等待 3 个月几乎使达到 300 的时间翻倍。等待 6 个月推迟 17 个月。等待 1 年推迟 27 个月，使达到 300 的时间增至三倍。注意 1 年曲线在 2027 年间变平，因为实验室全年使用同一个模型而想法越来越难发现。这一初始效应在 2028 年消退，此时对更新模型的等待结束，反馈恢复。

为什么延迟长于等待期？实验室始终在使用较旧的模型，因此研究在整条路径上都更慢，损失的时间会累积。然而等待存在收益递减。更长的等待减缓进展，而进展更慢时，给定年龄的模型不会那么落后于前沿。即使无限等待，AECI 也会在 2034 年达到 300，因为实验室继续用其 2027 年 1 月的模型做研究，而算力与研究者持续增长。

表 1 对图 2 中的 216 个情形重复这一练习。中位数上，等待 1、2、3 个月分别将达到 300 推迟 3.5、6.4 和 9.0 个月。到 2028 年底达到 300 的情形比例从 69% 降至 57%、47% 和 39%。

该表还比较了等待与冻结投入带来的延迟。在爆炸情形中，等待 1 个月造成的中位延迟与永久冻结算力与研究者一样多（3.4 个月）。冻结在这些情形中作用甚微，因为反馈无需投入增长也能维持进展，而等待期恰恰通过缓和反馈起作用。等待 3 个月使延迟翻倍以上，达到 7.9 个月。在转轨情形中，进展依赖投入增长，因此冻结将达到 300 推迟 5.6 年，而等待 3 个月仅推迟 9 个月。由于我们不知道身处哪种情形，两种政策一起使用可能有用。冻结加等待 3 个月后，到 2028 年底达到 300 的情形占 20%。

![图 15](imgs/anthropic-rsi-pace/fig15-waiting-period.png)

**图 15：对新模型设等待期的 AECI**

*注：基于 $\lambda = 0.5$ 及从 $s_{K0} = 0.75$ 上升的弹性，$c = 6$、$\sigma = 1.1$。实验室一直使用其 2027 年 1 月 1 日拥有的模型，直到对更新模型的等待结束。圆点旁的数字是相对基线达到 300 的延迟。路径在 400 或 2030 年底截断。只有基线在有限时间达到无穷。*

**表 1：AECI 达到 300：等待与冻结投入的比较**

| 政策 | 2028 年底达到 300 的情形比例（%） | 中位延迟（月）：全部情形 | 爆炸情形 | 转轨情形 |
|---|---|---|---|---|
| 基线 | 69 | – | – | – |
| 等待 1 个月 | 57 | 3.5 | 3.4 | 3.5 |
| 等待 2 个月 | 47 | 6.4 | 5.9 | 6.5 |
| 等待 3 个月 | 39 | 9.0 | 7.9 | 9.1 |
| 冻结投入 | 42 | 12.6 | 3.4 | 67.4 |
| 冻结并等待 3 个月 | 20 | 30.7 | 15.7 | 95.9 |

*注：政策于 2027 年 1 月 1 日开始。即使在恒定弹性下等待的效果也取决于 $c$，因此这些情形中设 $c = 6$。百分比反映我们的参数取值网格，并非概率。*

## 7. AECI 测量的稳健性

到目前为止，我们把 AECI 视为给定。但这些分数本身是估计值，取决于哪些基准进入指数。Anthropic (2026a) 通过对基准重采样并重新估计指数 1,000 次来度量这一不确定性。在我们的基线数据中，AECI 的斜率在 2025 年 10 月增加至 2.1 倍。这一倍数的 95% 置信区间从 1.7 到 2.6。¹⁴

¹⁴ 这一置信区间和本节的重新采样基于截至 2026 年 12 月 4 日的 AECI 分数，是比已发布报告中稍早的数据版本。使用更新后的分数，Anthropic (2026a) 估计倍数为 2.2，95% 置信区间 1.7 到 2.7。

图 16 在该区间的每一端重复图 2。我们平均斜率变化最接近该端的 20 次重采样中的分数，然后重新估计模型。在 216 个情形中，到 2028 年底 AECI 超过 300 的比例在下端为 39%，在上端为 96%，基线为 69%。达到 300 的中位日期在基线为 2028 年 6 月；在下端晚 9 个月，在上端早 7 个月。当我们改为在 1,000 次重采样中的每一次上估计模型时，到 2028 年底超过 300 的情形比例平均为 71%，95% 区间为 34% 到 100%。¹⁵

¹⁵ 本节引用的置信区间保持 AECI 构造方法不变。它们可能低估了考虑额外不确定性来源（包括用于连接不同基准的函数形式）后加速的潜在范围。见 Anthropic (2026a)。

![图 16](imgs/anthropic-rsi-pace/fig16-confidence-interval.png)

**图 16：置信区间两端的 AECI 走向 300 的路径**

*注：见图 2 的注，其中对应数字为 44%、94% 和 3 个中的 1 个。圆点是在平均 Anthropic (2026a) 的 1,000 次重采样中 20 次后的前沿模型。虚线延伸各行的自身趋势：(a) 中为每年 16.9 和 28.5 点，(b) 中为 14.8 和 38.4。(a) 为下端：AECI 斜率增加 1.7 倍；(b) 为上端：AECI 斜率增加 2.6 倍。百分比反映我们的参数取值网格，并非概率。（译注：本图 (a) 为置信区间下端、AECI 斜率增加 1.7 倍；(b) 为上端、斜率增加 2.6 倍，对应原文两个子图标题。）*

## 8. 结论

AECI 近期的加速对未来几年的 AI 能力意味着什么？在我们的模型中，答案涉及一个反馈项的强度，它取决于四个参数：某一时点研究投入的收益递减 $\lambda$、研究的算力弹性 $s_K$、AI 进展如何影响最难改进的研究任务 $\theta$，以及 AI 研究想法越来越难发现的整体程度 $\beta$。AECI 的加速为这一反馈效应的当前强度提供了信息。

若能更好地估计模型的关键参数，将非常有价值。这将帮助我们了解所模拟的众多路径中哪些最相关。除第 6 节外，本文结果假设算力与研究者按恒定速率增长。如果前沿实验室的收入增长反哺投入增长，能力可能增长得更快。

**讨论：这一分析可能如何产生误导？** 第一，AECI 本身可能具有误导性。它组合了许多不同任务的评测（"evals"）。在编码、数学和谜题等可验证领域，进展可能比在其他领域容易得多。我们也缺乏关于评测难度的独立度量，因此构造 AECI 需要同时估计评测难度和模型能力，使用的函数形式可能是错误的（METR, 2026）。此外，评测并非随机选取。由于所有这些原因，加速可能被错误度量，或者对未来进展是一个糟糕的指引。第 7 节的置信区间只捕捉了这一不确定性的一部分。

第二，我们假设思想生产函数稳定，从过去推断其参数并外推。但该函数可能并不稳定。例如，假设该函数在当前能力水平附近发生"平移"，使进展变得困难得多。那么我们的外推就会产生误导。第 5 节的不均匀进展就是其中一种版本。

第三，智能不是 GDP。AECI 可能无法完美追踪人们最终关心的现实世界结果。我们可以有智能爆炸和数据中心里的天才之国，却没有相应迅速的经济整体生产率或预期寿命的近期改善。AI 天才可能为治愈癌症提出许多想法，但我们仍需在现实世界中做实验、证明疗法有效并获得监管批准。天才之国似乎很可能帮助我们克服经济其余部分的瓶颈和弱链接，但这需要多久是一个不同的问题。

最后，社会可以"放慢前沿"。AI 能力的加速来自前沿实验室在规则和监管下做出的选择；它不是自然规律。在我们的模型中，阻止爆炸可能需要的不仅仅是放缓算力增长或冻结。研究投入可能需要萎缩，往往要快于当前算力增长的速度。但也有其他方法，例如在达到安全标准前不训练超过某一能力水平的模型，或延迟将新模型部署到 AI 研究中。例如，Anthropic 最近宣布已将其下一个前沿模型的预训练推迟至少六周，并将试验在将新前沿模型用于能力研究之前设置 14 天等待期（Amodei, 2026b）。在我们的模型中，等待 1 到 3 个月将 AECI 达到 300 的时间中位推迟 3 到 9 个月。我们的基线结果应被解读为在缺少此类减速措施时能力如何进展。

**底线。** 基于这项研究，我们的主观猜测是：在缺乏进一步放慢 AI 进展的努力时，到 2028 年底，AI 在大多数认知任务上远超最优秀人类的概率高于一半。这不仅包括编码和数学，还包括生物学、医学、物理学、材料科学、芯片设计、机器人学、化学和经济学中的认知工作。在科学之外，模型可能在创作娱乐内容、商业决策咨询、个人财务管理、心理健康支持，以及为每个人提供极好且个性化的导师和生活教练方面超人一等。然而在错误的人手中，这些同样的能力可能被用于网络攻击、设计生物武器、自主无人机攻击和社会操纵。确保社会在避免危害的同时获得 AI 的益处至关重要。

我们的分析建立在 Anthropic 已经公开发布的数据之上。它加入了一个使用此类数据研究 AI 进展速度的不断增长的文献。我们希望其他研究者检验我们的假设、挑战我们的结论，并帮助确定哪些进一步的数据最有价值。
## References

> 按原文保留英文参考文献与排版（证据重建过程中对 PDF 断行做了拼接整理）。

- Aghion, Philippe, Benjamin F. Jones, and Charles I. Jones, “Artificial Intelligence and Economic Growth,” in Ajay Agrawal, Joshua Gans, and Avi Goldfarb, eds., The Economics of Artificial Intelligence: An Agenda, University of Chicago Press, 2019, pp. 237–282.
- Alpöge, Levent, “Remark,” November 2026. https://alpo.ge/remark.pdf.
- Amodei, Dario, “Machines of Loving Grace: How AI Could Transform the World for the Better,” October 2024. , “We Must Pace the Frontier,” September 2026a. https://darioamodei.com/post/ we-must-pace-the-frontier. , “We Must Pace the Frontier, Part 2,” November 2026b. https://darioamodei.com/post/ we-must-pace-the-frontier-part-2.
- Anthropic, “AI R&D Risk Update: December 2026,” December 2026a. https://anthropic.com/ dec-2026-aird-risk-update.
- Anthropic, “Amendment No. 3 to Form S-1 Registration Statement,” November 2026b. U.S. Securities and Exchange Commission, https://www.sec.gov/Archives/edgar/data/2130357/ 000162828026074338/anthropicpbc-sx1ax3.htm. , “Science,” 2026c. Accessed November 26, 2026, https://www.anthropic.com/science. , “System Card: Claude Fable 5.2 & Claude Mythos 5.2,” November 2026d. https://assets. claude.com/27d60918d218125e7504bc7354c4b4626ec56b11.pdf.
- Baumol, William J., “Macroeconomics of Unbalanced Growth: The Anatomy of Urban Crisis,” American Economic Review, June 1967, 57, 415–426.
- Bloom, Nicholas, Charles I. Jones, John Van Reenen, and Michael Webb, “Are Ideas Getting Harder to Find?,” American Economic Review, April 2020, 110 (4), 1104–44.
- Cunningham, Tom, Lukas Althoff, Basil Halperin, Brian Jabarian, Andrew Koh, Arjun Ra- mani, Phil Trammell, Parker Whitfill, and Cheryl Wu, “The Economics of Recursive Self- Improvement,” September 2026. arXiv:2609.15802, https://arxiv.org/abs/2609.15802.
- Davidson, Tom, Basil Halperin, Thomas Houlden, and Anton Korinek, “When Does Automating AI Research Produce Explosive Growth? Feedback Loops in Innovation Networks,” October 2026. unpublished manuscript.
- Edelman, Yafah and Jaeho Lee, “AI Capabilities Progress Has Sped Up,” Epoch AI Data Insight, https://epoch.ai/data-insights/ai-capabilities-progress-has-sped-up December 2025.
- Epoch AI, “Trends in Artificial Intelligence,” https://epoch.ai/trends 2026. Accessed August 16, 2026.
- Favaro, Marina and Phillie Wright, “Measurements for Understanding the Pace of AI Devel- opment Inside Frontier Labs,” September 2026. The Anthropic Institute, https://www. anthropic.com/institute/measuring-pace-of-ai-development.
- Garicano, Luis and Alex Imas, “Are We Approaching an Intelligence Explosion?,” November 2026. Ghosts of Electricity, https://aleximas.substack.com/p/ are-we-approaching-an-intelligence.
- Hassabis, Demis, “A Framework for Frontier AI and the Dawning of a New Age,” July 2026. https://demishassabis.substack.com/p/ a-framework-for-frontier-ai-and-the-dawning-of-a-new-age.
- Ho, Anson, “The Least Understood Driver of AI Progress,” Epoch AI Gradient Updates, https: //epoch.ai/gradient-updates/the-least-understood-driver-of-ai-progress February 2026. and Parker Whitfill, “The Software Intelligence Explosion Debate Needs Experiments,” Epoch AI Gradient Updates, https://epoch.ai/gradient-updates/ the-software-intelligence-explosion-debate-needs-experiments November 2025. , Jean-Stanislas Denain, David Atanasov, Samuel Albanie, and Rohin Shah, “A Rosetta Stone for AI Benchmarks,” November 2025. arXiv:2512.00193, https://arxiv.org/abs/2512.00193. See also https://epoch.ai/data/eci-documentation/faq.
- Jones, Benjamin and Xiaojie Liu, “A Framework for Economic Growth with Capital-Embodied Technical Change,” American Economic Review, May 2024, 114 (5), 1448–87.
- Jones, Charles I., “R&D-Based Models of Economic Growth,” Journal of Political Economy, August 1995, 103 (4), 759–784. and Christopher Tonetti, “Past Automation and Future A.I.: How Weak Links Tame the Growth Explosion,” January 2026. unpublished manuscript.
- Kaplan, Jared, “Measuring Model Capabilities for Pacing the Frontier,” December 2026. Anthropic, https://www.anthropic.com/research/measuring-capabilities-pacing-frontier.
- Lifland, Eli, Brendan Halstead, Alex Kastner, and Daniel Kokotajlo, “AI Futures Model: Timelines & Takeoff,” August 2026a. AI Futures Project, first version December 2025, https://www.aifuturesmodel.com/. , , Daniel Kokotajlo, Romeo Dean, Thomas Larsen, and Lukas Finnveden, “Q3.5 Timelines Update: Looks Like the Intelligence Explosion Will Happen in 2027
- After All,” November 2026b. AI Futures Project, https://blog.aifutures.org/p/ q35-timelines-update-looks-like-the.
- METR, “Measuring AI Ability to Complete Long Tasks,” December 2025. https://metr.org/ blog/2025-03-19-measuring-ai-ability-to-complete-long-tasks/. , “Independent Assessment of AI R&D Acceleration at Anthropic in October 2026,” November 2026. https://metr.org/blog/2026-11-05-anthropic-ai-rd-acceleration-assessment/.
- Pachocki, Jakub, “Perplexity and Intelligence,” November 2026. OpenAI, https://openai.com/ index/perplexity-and-intelligence/.
- Romer, Paul M., “Endogenous Technological Change,” Journal of Political Economy, October 1990, 98 (5), S71–S102.
- Sevilla, Jaime and Edu Roldán, “Training Compute of Frontier AI Models Grows by 4–5x per Year,” Epoch AI, https://epoch.ai/blog/ training-compute-of-frontier-ai-models-grows-by-4-5x-per-year May 2024.
- Tao, Terence, “Unforced Euler Singularity, Unforced Navier-Stokes Singularity, and the Generalized Riemann Hypothesis,” November 2026. What’s New, https://terrytao.wordpress.com/2026/11/20/.
- Wilmers, Nathan, Regina Catipon, Maxim Massenkoff, and Peter McCrory, “How Employment Is Changing at Anthropic,” Technical Report, The Anthropic Institute October 2026. https: //anthropic.com/research/employment-at-anthropic.
- You, Josh, “Frontier Labs Don’t Use Most AI Compute (Yet),” Epoch AI Gradient Updates, https://epoch.ai/gradient-updates/frontier-labs-dont-use-most-ai-compute May 2026. , John Croxton, Venkat Somala, and Yafah Edelman, “Data on AI Companies,” Epoch AI, https://epoch.ai/data/ai-companies 2026. Accessed August 16, 2026.

## 附录

### A. $F(\cdot)$ 的任务微观基础

研究是由 AI 与人类研究者在其间分工的连续统任务：

$$R_t = \left(\int_0^1 R_{it}^{\frac{\sigma_\tau - 1}{\sigma_\tau}} di\right)^{\frac{\sigma_\tau}{\sigma_\tau - 1}}, \quad R_{it} = Q_t \psi_k(i) K_{it} + \psi_\ell(i) L_{it}, \quad \int_0^1 K_{it}\, di = K_t, \quad \int_0^1 L_{it}\, di = L_t, \tag{21}$$

其中 $0 < \sigma_\tau < 1$。任务互补，因此每项任务都不可或缺，任务以"弱链接"方式组合。$K_{it}$ 是任务 $i$ 使用的算力，$L_{it}$ 是研究者人数，$\psi_k(i)$ 与 $\psi_\ell(i)$ 是 AI 与人类不随时间变化的生产率。任务按比较优势排序：$f(i) \equiv \psi_k(i)/\psi_\ell(i)$ 递减，因此编号越高的任务对 AI 相对越难。

实验室在任务间分配投入以最大化 $R_t$。算力与研究者在任务内是完全替代品，因此实验室在每项任务上使用较便宜的投入。由于 $f$ 递减，分配是一个分界点：AI 执行任务 $i < i_t^*$，人类执行任务 $i > i_t^*$。给定分界点，令每种投入在其自身任务上的边际产出相等，使 $K_{it}$ 与 $\psi_k(i)^{\sigma_\tau - 1}$ 成正比、$L_{it}$ 与 $\psi_\ell(i)^{\sigma_\tau - 1}$ 成正比。将这些分配代入式 (21) 得

$$R_t = F(Q_t K_t, L_t) \equiv \max_{i^*} \left[ (i^*)^{\frac{1}{\sigma_\tau - 1}} M_k(i^*) (Q_t K_t)^{\frac{\sigma_\tau - 1}{\sigma_\tau}} + (1 - i^*)^{\frac{1}{\sigma_\tau - 1}} M_\ell(i^*) L_t^{\frac{\sigma_\tau - 1}{\sigma_\tau}} \right]^{\frac{\sigma_\tau}{\sigma_\tau - 1}}, \tag{22}$$

其中

$$M_k(i^*) \equiv \left(\frac{1}{i^*} \int_0^{i^*} \psi_k(i)^{\frac{1}{\sigma_\tau - 1}} di\right)^{\sigma_\tau - 1}, \qquad M_\ell(i^*) \equiv \left(\frac{1}{1 - i^*} \int_{i^*}^1 \psi_\ell(i)^{\frac{1}{\sigma_\tau - 1}} di\right)^{\sigma_\tau - 1}.$$

$M_k$ 与 $M_\ell$ 是每种投入在其自身任务上的平均生产率。该平均是阶为 $\sigma_\tau - 1 < 0$ 的幂平均，因此偏向于该投入表现最差的任务。

式 (22) 就是式 (4) 中的函数 $F(\cdot)$。$Q_t$ 与 $K_t$ 仅通过有效算力 $Q_t K_t$ 进入。两个自变量同时翻倍使每个 $i^*$ 处的括号翻倍，因此 $F$ 规模报酬不变。分界点随投入变化而移动，但由于 $i_t^*$ 最大化括号，包络定理将这一移动从 $F$ 的弹性中消去。因此弹性 $s_{Kt}$ 是在 $i_t^*$ 处求值的 CES 份额，而分界点的一阶条件给出

$$\frac{s_{Kt}}{1 - s_{Kt}} = \frac{(i_t^*)^{\frac{1}{\sigma_\tau - 1}} M_k(i_t^*) (Q_t K_t)^{\frac{\sigma_\tau - 1}{\sigma_\tau}}}{(1 - i_t^*)^{\frac{1}{\sigma_\tau - 1}} M_\ell(i_t^*) L_t^{\frac{\sigma_\tau - 1}{\sigma_\tau}}} = f(i_t^*) \frac{Q_t K_t}{L_t}. \tag{23}$$

中间项随 $i_t^*$ 上升，最后一项下降，因此分界点唯一，并随每名研究者的有效算力上升。如果实验室以 $r_t$ 租用算力、以 $w_t$ 雇佣研究者，那么 $s_{Kt}$ 是研究支出中的算力份额。此时 $f(i_t^*) = (r_t/Q_t)/w_t$，因此分界任务无论由 AI 还是研究者执行，成本相同。

$f$ 的形状决定 $s_{Kt}$ 的路径。令 $\omega(i) \equiv \int_i^1 \psi_\ell(j)^{\sigma_\tau - 1} dj$ 表示 $i$ 之后任务的剩余重要性，$\psi_k$ 与 $\psi_\ell$ 的单位选择使 $\omega(0) = 1$，并考虑幂族 $f(i) = \omega(i)^\mu$。则式 (23) 意味着

$$\frac{s_{Kt}}{1 - s_{Kt}} = \frac{1 - \omega(i_t^*)^{\mu(1 - \sigma_\tau) - 1}}{\mu(1 - \sigma_\tau) - 1}. \tag{24}$$

随着自动化推进，$\omega(i_t^*)$ 向零下降。

- 如果 $\mu(1 - \sigma_\tau) > 1$，弹性升至 $1/[\mu(1 - \sigma_\tau)]$，$F$ 趋近于有效算力上具有该指数的 Cobb–Douglas 函数。第 3 节使用的 $s_K = 0.75$ 对应 $\mu(1 - \sigma_\tau) = 4/3$。
- 如果 $\mu(1 - \sigma_\tau) \le 1$，弹性升至 1。附录 B 研究一个相关的特殊情形。

### B. 上升弹性情形的细节

考虑比较优势轮廓的一个特殊函数形式 $f(i) = [\omega(i)^{-m} - 1]^{-\mu/m}$，其中 $m \equiv 1 - \mu(1 - \sigma_\tau) \in (0, 1)$。采用该函数形式后，研究投入恰好是 CES：$R_t = [(Q_t K_t)^\rho + L_t^\rho]^{1/\rho}$，其中 $\rho = 1 - 1/\sigma$，$\sigma = \sigma_\tau + 1/\mu > 1$。

选择 $K$ 的单位以匹配 2026 年 4 月 21 日（2025 年 10 月以来时期的中点）的弹性，系统为

$$\frac{d \ln \Delta\text{AECI}_t}{dt} = \lambda g_{\kappa t} + \frac{(\lambda s_{Kt} - \beta)}{c} \Delta\text{AECI}_t, \qquad \frac{d \ln s_{Kt}/(1 - s_{Kt})}{dt} = \rho \frac{\Delta\text{AECI}_t}{c} + g_K - g_L. \tag{25}$$

我们通过最小二乘拟合整条 AECI 路径，在式 (25) 上估计 $\beta = \lambda s_{K0} - c\,\tilde{b}_0$，且它随时间保持不变。

该路径没有闭式解，因此我们进行模拟。长期确实有闭式解。当 $g_K > g_L$ 时，$s_{Kt} \to 1$ 且 $g_{\kappa t} \to g_K$，因此

$$\Delta\text{AECI}_\infty = \begin{cases} \infty & \text{若 } \lambda > \beta, \\ c\,\lambda g_K / (\beta - \lambda) & \text{若 } \lambda < \beta. \end{cases} \tag{26}$$

### C. 不均匀进展情形的细节

**长期。** 令 $\theta$ 为最低的 $\theta_i$，因此对每个 $\varepsilon > 0$，满足 $\theta_i \le \theta + \varepsilon$ 的任务具有正测度。假设 AI 单独可以执行全部研究，$M_k(1) > 0$，如附录 B。对 $Q_t \ge 1$ 及任意 $\varepsilon > 0$，存在有限常数 $B_\varepsilon$ 使得

$$M_k(1) Q_t^\theta K_t \le R_t \le B_\varepsilon (Q_t^{\theta + \varepsilon} K_t + L_t).$$

下界让 AI 执行每项任务并把每个 $\theta_i$ 降为 $\theta$。上界从式 (13) 中删去 $\theta_i > \theta + \varepsilon$ 的任务，这会提高 $R_t$，因为 $\sigma_\tau < 1$。将界代入式 (2)。如果 $\lambda\theta > \beta$ 且算力不萎缩，$g_{Qt}$ 至少是 $Q_t^{\lambda\theta - \beta}$ 的一个常数倍，因此 $Q_t$ 在有限时间达到无穷。如果 $\lambda\theta < \beta$，上界排除爆炸。当 $g_K \ge g_L$ 时，对每个小 $\varepsilon$，长期平均增长率介于 $\lambda g_K / (\beta - \lambda\theta)$ 与 $\lambda g_K / (\beta - \lambda\theta - \lambda\varepsilon)$ 之间，这给出式 (16)。

**两组。** 假设有两组任务 $j = 1, 2$，第 $j$ 组所有任务 $\theta_i = \theta_j$，且 $\theta_1 = \theta < \theta_2$。令 $\pi_j$ 为第 $j$ 组的重要性，即 $\psi_\ell(i)^{\sigma_\tau - 1}$ 在其任务上的积分，因此 $\pi_1 + \pi_2 = 1$。按比较优势对每组任务排序，令 $\omega_j(i)$ 为该组位于任务 $i$ 之后的重要性份额。两组都有附录 B 的轮廓 $f(i) = [\omega_j(i)^{-m} - 1]^{-\mu/m}$，其中 $m = 1 - \mu(1 - \sigma_\tau) \in (0, 1)$。研究投入于是是嵌套 CES 函数，

$$R_t = \max \left[\sum_j \pi_j^{1/\sigma_\tau} R_{jt}^{\frac{\sigma_\tau - 1}{\sigma_\tau}}\right]^{\frac{\sigma_\tau}{\sigma_\tau - 1}}, \qquad R_{jt} = \left[(Q_t^{\theta_j} K_{jt})^\rho + L_{jt}^\rho\right]^{1/\rho} \tag{27}$$

其中实验室在两组间分配 $K_t$ 与 $L_t$。组内算力与研究者是替代品，弹性 $\sigma = \sigma_\tau + 1/\mu > 1$，$\rho = 1 - 1/\sigma$，如前。组间是弱链接，弹性 $\sigma_\tau < 1$。

**推导。** 令 $r_t$ 与 $w_t$ 为算力和研究者的价格。实验室在每项任务上使用较便宜的投入，因此研究的单位成本满足

$$p_t^{1 - \sigma_\tau} = \int_0^1 \min\left\{\frac{r_t}{Q_t^{\theta_i} \psi_k(i)}, \frac{w_t}{\psi_\ell(i)}\right\}^{1 - \sigma_\tau} di = \sum_j \pi_j p_{jt}^{1 - \sigma_\tau}. \tag{28}$$

第二个等式按组拆分积分并定义 $p_{jt}$。每组有自己的分界点，在该点 $f = r_t/(Q_t^{\theta_j} w_t)$。令 $\omega_{jt}$ 为 $\omega_j$ 在该分界点处的值，即该组仍由人类执行的重要性份额。该轮廓有 $\int_\omega^1 f^{\sigma_\tau - 1} d\omega_j = (1 - \omega^m)^{1/m}$ 且 $m/\mu = \sigma - 1$，因此

$$p_{jt}^{1 - \sigma_\tau} = \underbrace{(r_t / Q_t^{\theta_j})^{1 - \sigma_\tau} (1 - \omega_{jt}^m)^{1/m}}_{\text{AI 任务}} + \underbrace{w_t^{1 - \sigma_\tau} \omega_{jt}}_{\text{人类任务}}, \qquad \omega_{jt}^{-m} - 1 = (Q_t^{\theta_j} w_t / r_t)^{\sigma - 1}. \tag{29}$$

两项分别与第 $j$ 组在算力和研究者上的支出成比例。代入分界点得到该组的算力弹性 $s_{Kjt} = 1 - \omega_{jt}^m$，及其单位成本：

$$\frac{s_{Kjt}}{1 - s_{Kjt}} = (Q_t^{\theta_j} w_t / r_t)^{\sigma - 1}, \qquad p_{jt} = \left[(r_t / Q_t^{\theta_j})^{1 - \sigma} + w_t^{1 - \sigma}\right]^{\frac{1}{1 - \sigma}}. \tag{30}$$

这是式 (27) 内部 CES 的成本函数，而式 (28) 是外部 CES 的成本函数。也就是说，每组都是附录 B 经济体的一个副本，只是用 $Q_t^{\theta_j}$ 代替 $Q_t$。

如果 $\theta_1 = \theta_2 = 1$，两个单位成本相等，$\sigma_\tau$ 从式 (28) 中消去，$R_t$ 即为附录 B 的 CES 函数。在 $Q_t = 1$ 时成本也相等。因此在 2026 年 4 月，$\pi_j$ 是第 $j$ 组在研究支出和算力中的份额，两组都有弹性 $s_{K0}$，而 $\bar{\theta} = 1$ 要求 $\pi_1 \theta_1 + \pi_2 \theta_2 = 1$。在其他日期成本不同，$R_t$ 不再是 $Q_t K_t$ 与 $L_t$ 的函数。

**动态。** 第 $j$ 组的研究支出份额为 $e_{jt} = \pi_j (p_{jt}/p_t)^{1 - \sigma_\tau}$。式 (14) 中的总量是各组的平均，而投入供给决定 $r_t/w_t$：

$$s_{Kt} = \sum_j e_{jt} s_{Kjt}, \qquad s_{Kt}\bar{\theta}_t = \sum_j e_{jt} s_{Kjt} \theta_j, \qquad \frac{s_{Kt}}{1 - s_{Kt}} = \frac{r_t K_t}{w_t L_t}. \tag{31}$$

随着 $Q_t$ 上升，$p_{2t}$ 比 $p_{1t}$ 下降更快，而 $\sigma_\tau < 1$ 使支出流向慢组。在极限中，$s_{Kjt} \to 1$，$e_{1t}/e_{2t}$ 趋近于 $(\pi_1/\pi_2) Q_t^{(\theta_2 - \theta_1)(1 - \sigma_\tau)}$。于是 $e_{1t} \to 1$，$\bar{\theta}_t \to \theta$，$R_t$ 趋近于 $(1/\pi_1)^{1/(1 - \sigma_\tau)} Q_t^\theta K_t$。更低的 $\sigma_\tau$ 使这一再分配更快。为模拟图 11 中的实线，我们将式 (25) 反馈项中的 $s_{Kt}$ 替换为 $s_{Kt}\bar{\theta}_t$，并在每个日期求解式 (30) 与 (31)。$K$ 的单位与 $\beta$ 的值取自附录 B。

**当慢任务是最难的任务时。** 虚线保留附录 B 的单一轮廓，对具有最低 $f(i)$ 的任务设 $\theta_i = \theta$，其余设 $\theta_i = 1$。式 (28) 中的第一个等式仍然成立。在 AI 执行每项快任务之前，路径与第 4 节相同。在那一时刻，AI 的比较优势在最后一个快任务与第一个慢任务之间下降因子 $Q_t^{1 - \theta}$。在 $r_t/w_t$ 降到这一缺口的慢侧之前，没有任务切换。与此同时，$s_{Kt}$ 下降。分界点固定时，式 (23) 中的比值 $s_{Kt}/(1 - s_{Kt})$ 与 $(Q_t K_t/L_t)^{(\sigma_\tau - 1)/\sigma_\tau}$ 成比例，其指数为负。也就是说，更多有效算力只会使 AI 已经执行的任务变得更便宜，而由于任务是弱链接，支出流向人类任务。附录 B 中弹性上升是因为任务切换到 AI，这给 $\sigma_\tau$ 增加了 $1/\mu$。

**$\sigma_\tau$ 的选择。** 在弱链接下，只有当任务从人类切换到 AI 足够快时 $s_{Kt}$ 才上升。在 $\theta_i = 1$ 时，研究者在某项任务上的时间与其重要性成比例，且 $1 - s_{Kt} = \omega_t^m$，因此人类仍执行的工作被自动化的速率为

$$-\frac{d \ln \omega_t}{dt} = s_{Kt} \frac{\sigma - \sigma_\tau}{\sigma}(g_{Qt} + g_K - g_L). \tag{32}$$

截至 2026 年 4 月的一年中，AECI 上升约 24 点。在 $c = 6$ 与 $\sigma_\tau = 0.5$ 下，这一上升对应自动化了研究者 2025 年 4 月工作的 85%，即对那部分工作的 6.6× 加速。在 $\sigma_\tau = 0.75$ 时加速为 3.0×，在 $c = 4$ 时为 13×。Anthropic 的自报加速从 2025 年 2 月的约 1.2× 上升到 2026 年 10 月的约 12×，趋势为每年 3.9×（METR, 2026）。在 $c = 6$ 下，该趋势对应 $\sigma_\tau = 0.7$。自报数据是宽松的证据，可能夸大收益，这将支持更大的 $\sigma_\tau$。

### D. 详细估计

本附录报告我们练习中的各种数值估计，以补充正文中的图形。

**恒定弹性。** 表 D1 报告 $s_K = 0.75$、0.5 和 0.9 下的估计。在三种情况下，$\tilde{b}$ 对 $\lambda = 0.1$ 和 0.25 为正，对 $\lambda = 0.5$ 和 1 为负。

**上升弹性。** 表 D2 是表 D1 的对应物。$c$ 越大，算力弹性移动越慢。在 $\lambda = 0.25$ 时，从 2024 年 3 月到最新 AECI 点，$c = 4$ 下它从 50% 升至 83%，但在 $c = 8$ 下仅从 62% 升至 80%。AECI 在 12 个情形中的 11 个达到无穷。

在表 D3 中，$s_{K0} = 0.5$ 时 AECI 在全部 12 个情形中达到无穷，因为 $\lambda(1 - s_{K0})$ 是在 0.75 时的两倍且 $\tilde{b}_0$ 负得更少。在 $s_{K0} = 0.9$ 时，12 个情形中有 7 个达到无穷。合并三个起始弹性，36 个情形中有 30 个达到无穷。其中 6 个（均在 $\lambda = 0.1$）隐含的 $\beta$ 为负，因此想法变得更容易发现。

**放慢前沿。** 表 D4 报告第 6 节的延迟与半衰期。在表中三个情形下，冻结将 AECI 达到无穷的日期推迟一年以上。在恒定弹性 0.75 或 0.9 且 $\lambda = 0.25$ 时，延迟为 1.6 或 2.6 年。当弹性从 0.75 上升且 $\lambda = 1$ 时，$\gamma \equiv \lambda/\beta$ 仅为 1.08，延迟为 5.0 年。

**表 D1：恒定弹性下的隐含参数与长期**

| $\lambda$ | $a = \lambda g_\kappa$ | $\tilde{b}$ | RMSE | 长期：点/年 | 长期：每年多少年的 2025 年进展 |
|---|---|---|---|---|---|
| **面板 A：$s_K = 0.75$，故 $g_\kappa = 1.38$** | | | | | |
| 0.1 | 0.14 | 0.014 | 1.69 | 2028 年 5 月 ∞ | |
| 0.25 | 0.35 | 0.005 | 1.67 | 2029 年 7 月 ∞ | |
| 0.5 | 0.69 | −0.009 | 1.66 | 80 | 5.2 |
| 1 | 1.38 | −0.036 | 1.75 | 38 | 2.5 |
| **面板 B：$s_K = 0.50$，故 $g_\kappa = 1.15$** | | | | | |
| 0.1 | 0.12 | 0.015 | 1.69 | 2028 年 4 月 ∞ | |
| 0.25 | 0.29 | 0.008 | 1.67 | 2029 年 1 月 ∞ | |
| 0.5 | 0.58 | −0.004 | 1.66 | 145 | 9.4 |
| 1 | 1.15 | −0.027 | 1.71 | 42 | 2.8 |
| **面板 C：$s_K = 0.90$，故 $g_\kappa = 1.52$** | | | | | |
| 0.1 | 0.15 | 0.013 | 1.69 | 2028 年 5 月 ∞ | |
| 0.25 | 0.38 | 0.004 | 1.67 | 2030 年 1 月 ∞ | |
| 0.5 | 0.76 | −0.011 | 1.67 | 66 | 4.3 |
| 1 | 1.52 | −0.042 | 1.77 | 36 | 2.4 |

*近期速度（2025 年 10 月以来）：32 点/年，或每年 2.1 年的 2025 年进展。*

*注：算力每年增至约 5 倍，研究者约 2 倍。拟合施加 $a = \lambda g_\kappa$，并对 18 个 AECI 点用最小二乘估计 $\tilde{b}$。长期是当 $\tilde{b} > 0$ 时 AECI 达到无穷的日期，以及当 $\tilde{b} < 0$ 时稳定下来的斜率 $-a/\tilde{b}$。每年多少年的 2025 年进展将该斜率除以 15.3 点。*

**表 D2：$s_{K0} = 0.75$、$\sigma = 1.1$ 下的隐含参数与长期**

| $\lambda$ | $a$ | $c=4$：$\tilde{b}_0$ | RMSE | 长期 | $c=6$：$\tilde{b}_0$ | RMSE | 长期 | $c=8$：$\tilde{b}_0$ | RMSE | 长期 |
|---|---|---|---|---|---|---|---|---|---|---|
| 0.1 | 0.14 | 0.016 | 1.72 | 2027 年 11 月 ∞ | 0.015 | 1.70 | 2028 年 1 月 ∞ | 0.015 | 1.70 | 2028 年 2 月 ∞ |
| 0.25 | 0.35 | 0.009 | 1.74 | 2027 年 10 月 ∞ | 0.007 | 1.69 | 2028 年 2 月 ∞ | 0.007 | 1.68 | 2028 年 6 月 ∞ |
| 0.5 | 0.69 | −0.001 | 1.76 | 2027 年 8 月 ∞ | −0.005 | 1.69 | 2028 年 4 月 ∞ | −0.006 | 1.67 | 2028 年 12 月 ∞ |
| 1 | 1.38 | −0.023 | 1.82 | 2027 年 7 月 ∞ | −0.029 | 1.68 | 2028 年 7 月 ∞ | −0.032 | 1.68 | 3,435 (225) |

*注：算力每年增至约 5 倍，研究者约 2 倍，因此在 $s_{K0}$ 的日期 2026 年 4 月 21 日 $a = 1.38\lambda$。RMSE 以 AECI 点计，$\beta = 0.75\lambda - c\tilde{b}_0$。*

**表 D3：对算力弹性 $s_{K0}$ 的稳健性，$\sigma = 1.1$**

| $\lambda$ | $a$ | $c=4$：$\tilde{b}_0$ | RMSE | 长期 | $c=6$：$\tilde{b}_0$ | RMSE | 长期 | $c=8$：$\tilde{b}_0$ | RMSE | 长期 |
|---|---|---|---|---|---|---|---|---|---|---|
| **面板 A：$s_{K0} = 0.50$** | | | | | | | | | | |
| 0.1 | 0.12 | 0.017 | 1.73 | 2027 年 9 月 ∞ | 0.016 | 1.71 | 2027 年 12 月 ∞ | 0.016 | 1.70 | 2028 年 1 月 ∞ |
| 0.25 | 0.29 | 0.012 | 1.77 | 2027 年 7 月 ∞ | 0.010 | 1.71 | 2027 年 11 月 ∞ | 0.009 | 1.70 | 2028 年 1 月 ∞ |
| 0.5 | 0.58 | 0.005 | 1.84 | 2027 年 5 月 ∞ | 0.001 | 1.71 | 2027 年 9 月 ∞ | −0.001 | 1.69 | 2028 年 2 月 ∞ |
| 1 | 1.15 | −0.012 | 2.02 | 2027 年 3 月 ∞ | −0.019 | 1.72 | 2027 年 8 月 ∞ | −0.022 | 1.68 | 2028 年 2 月 ∞ |
| **面板 B：$s_{K0} = 0.90$** | | | | | | | | | | |
| 0.1 | 0.15 | 0.014 | 1.70 | 2028 年 2 月 ∞ | 0.014 | 1.69 | 2028 年 4 月 ∞ | 0.014 | 1.69 | 2028 年 4 月 ∞ |
| 0.25 | 0.38 | 0.006 | 1.69 | 2028 年 5 月 ∞ | 0.005 | 1.68 | 2028 年 10 月 ∞ | 0.005 | 1.67 | 2029 年 1 月 ∞ |
| 0.5 | 0.76 | −0.007 | 1.68 | 2029 年 1 月 ∞ | −0.009 | 1.67 | 740 (48) | −0.010 | 1.66 | 205 (13) |
| 1 | 1.52 | −0.034 | 1.68 | 178 (12) | −0.038 | 1.70 | 75 (4.9) | −0.039 | 1.73 | 60 (3.9) |

*注：见表 D2 的注。有限的长期显示稳定斜率（点/年），括号内为每年多少年的 2025 年进展（每 15.3 点）。*

**表 D4：冻结投入的延迟与阻止爆炸的投入减半时间**

| $\lambda$ | 恒定弹性：无穷 | 恒定弹性：100 点 | 恒定弹性：减半时间 | 上升弹性，$c=6$：无穷 | 上升弹性：100 点 | 上升弹性：减半时间 |
|---|---|---|---|---|---|---|
| **面板 A：$s_{K0} = 0.75$** | | | | | | |
| 0.1 | 2 个月 | 1 个月 | 41 天 | 1 个月 | 1 个月 | 32 天 |
| 0.25 | 1.6 年 | 5 个月 | 10 个月 | 4 个月 | 2 个月 | 4 个月 |
| 0.5 | – | 2.1 年 | – | 1.0 年 | 7 个月 | 13 个月 |
| 1 | – | 26.2 年 | – | 5.0 年 | 2.0 年 | 9.1 年 |
| **面板 B：$s_{K0} = 0.50$** | | | | | | |
| 0.1 | 1 个月 | 1 个月 | 38 天 | 1 个月 | 1 个月 | 27 天 |
| 0.25 | 9 个月 | 3 个月 | 7 个月 | 2 个月 | 1 个月 | 2 个月 |
| 0.5 | – | 1.2 年 | – | 3 个月 | 2 个月 | 6 个月 |
| 1 | – | 11.9 年 | – | 4 个月 | 4 个月 | 16 个月 |
| **面板 C：$s_{K0} = 0.90$** | | | | | | |
| 0.1 | 2 个月 | 1 个月 | 43 天 | 2 个月 | 1 个月 | 38 天 |
| 0.25 | 2.6 年 | 6 个月 | 14 个月 | 10 个月 | 4 个月 | 7 个月 |
| 0.5 | – | 2.7 年 | – | – | 1.5 年 | – |
| 1 | – | 41.8 年 | – | – | 12.6 年 | – |

*注：基于 $\sigma = 1.1$ 的上升弹性。"无穷"是达到无穷日期的延迟，"100 点"是达到比 2027 年 1 月 1 日水平高 100 点的 AECI 的延迟。"减半时间"（halving time）指如果算力与研究者先在 2027 年 1 月 1 日减半，阻止爆炸所允许的最长年度减半时长。破折号表示无论是否冻结都永远不会达到无穷。*
