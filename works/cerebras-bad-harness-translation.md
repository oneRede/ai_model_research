---
title: "再聪明的模型，也救不了一个糟糕的执行框架"
sourceTitle: "A Smarter Model Won't Save Your Bad Harness"
sourceUrl: "https://www.cerebras.ai/blog/a-smarter-model-won-t-save-your-bad-harness"
requestedUrl: "https://www.cerebras.ai/blog/a-smarter-model-won-t-save-your-bad-harness"
sourceAuthor: "Sarah Chieng、William Ryan、Sherif Cherfa"
author: "Sarah Chieng、William Ryan、Sherif Cherfa（Cerebras）"
sourcePublishedAt: null
publishDate: null
dateNote: "原文页面未标注发布日期；2026-12-01 抓取"
type: "官方技术博客（观点 + 对照实验）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取（全文 + 17 幅插图全本地化）→ baoyu-translate refined（分析 → 提示 → 全文逐译 → 图文表格转写、评审与修订）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-01"
sourceFigureCount: 17
coverImage: "imgs/cerebras-bad-harness/fig-01.png"
tags:
  - 智能体工程
  - 执行框架
  - 工具调用
  - 低延迟推理
  - 基准评测
  - 人机协作
pipelineRunId: "20261201-cerebras-bad-harness"
pipelineSource: "translate/20261201-cerebras-bad-harness/works-ready/cerebras-bad-harness-translation.md"
---

# 再聪明的模型，也救不了一个糟糕的执行框架

> Sarah Chieng、William Ryan、Sherif Cherfa · Cerebras 官方博客

一个智能体，粗略地说就是**运行在执行框架（harness）里、作用于某个环境中的模型**。

**模型**提供智能：它推理、决策、写代码，并决定下一步该采取什么动作。**环境**是这些工作真正发生的地方——一台计算机、一个代码仓库、一个浏览器或一个容器；而用户（有时是另一个智能体）负责给出目标，并在需要时提供指引。

**执行框架**（harness）则决定模型能看到什么、能采取哪些动作、结果如何回灌到下一次推理，以及工作究竟何时才算完成。

![智能体的四要素：目标进入执行框架，框架向模型喂入上下文与观测，模型返回决策与工具调用，动作作用于环境，最终产出结果](imgs/cerebras-bad-harness/fig-01.png)

![整合的 AI 智能体流程：目标 → 执行框架 → 模型 → 环境 → 结果](imgs/cerebras-bad-harness/fig-02.png)

可以把「执行框架工程」（harness engineering）理解为：你围绕一个模型搭建的那套系统，目的是让它成为一台能完成真实工作的引擎。模型有多聪明并不重要；没有执行框架，它只是一台生成 token 的机器。恰恰是执行框架让这份智能变得有用——是它把模型变成了智能体。

执行框架有很多种，其中一些是针对特定类型的工作调校的：

- **个人工作**：Openclaw 和 Hermes 主要是个人智能体，它们嵌入在外部应用里（Telegram、Discord、iMessage）。
- **编程**：这类执行框架通常跑在终端或代码编辑器里。此外还有面向强化学习与研究的执行框架，以及面向金融、营销等垂直领域的执行框架。
- **知识工作**：ChatGPT Work 和 Claude 桌面应用是很好的例子。虽然很多人也把它们当编程智能体用，但这些应用带有大量工具和插件，可以把智能体接到 Slack、Notion、Gmail、Sheets、Teams、Clickup 等几十种服务上，目标都是支撑通用的知识工作。

![ChatGPT 的插件管理页：已安装 Gmail、Notion、Slack 等；Featured 区列出 Computer Use、Chrome、表格、演示、Gmail、Google Drive，另有 Notion、Linear、ClickUp、Figma 等分类插件](imgs/cerebras-bad-harness/fig-03.png)

![Codex 的插件管理页（“Work with Codex across your favorite tools”），与上图 ChatGPT 面板对照](imgs/cerebras-bad-harness/fig-04.png)

#### 图为 OpenAI 的 ChatGPT Work——它为通用工作和软件工程提供了丰富的插件生态。

但归根结底，它们的骨架是同一套。今天我们就把智能体执行框架逐层拆开，以便更好地理解我们这门手艺里的工具。

### 什么是执行框架？

大语言模型接收输入，据此生成下一个 token，再把刚生成的 token 追加回输入，循环往复，直到它判定自己完成了。单靠模型自身，它无法：

- 操作计算机
- 维持持久状态
- 搜索网页
- 运行 shell 命令
- 读取、编辑或创建文件
- 执行代码
- 甚至无法验证自己产出的东西是否真的能用

如果说大语言模型是大脑，那么执行框架就是它的身体。

当你给出这样一句查询：

![一个提示词示例：“Fix the auth bug and make sure tests pass.”](imgs/cerebras-bad-harness/fig-05.png)

你的提示词并不会直接送到模型、然后变戏法似的回来一个改好的补丁。执行框架会把许多次推理调用复合进一个反馈回路，大致长这样：

![执行框架内部处理的伪代码示意：接收提示、注入系统提示、收集工具与历史、拼装上下文窗口、交给 LLM，并流式解析回包中的思考块、正文与工具调用](imgs/cerebras-bad-harness/fig-06.png)

*图内伪代码转写（节选）：*

```text
user request: "Create a portfolio website for me"

Harness:
→ 接收提示词
→ 注入系统提示
→ 收集一份工具清单
→ 收集任何自定义指令
→ 收集过往会话历史
→ 用以上全部内容构造上下文窗口
→ 交给 LLM
→ LLM 输出其响应，其中包含：
  {
    "content": 模型的非推理文本
    "reasoning_content": 模型的思考 token（<think>"用户想让我给他建个网站"</think>）
    "tool_calls": [ { tool, params } ]
  }
→ 执行框架以*流式*接收上述内容
→ 再把流拆解成我们看到的样子：思考块、正文，以及工具调用 + 结果
→ 执行框架通常还会跟踪 token 用量、处理错误、通知用户
→ 执行框架允许我们定义自己的工具、接入插件等
```

**这个回路，就是我们所说的「智能体」。**

而这里标出的每一个步骤，都需要相当多的工程实现：

![执行框架的全部组成：上下文、工具、记忆、规划、控制、验证围绕模型展开](imgs/cerebras-bad-harness/fig-07.png)

执行框架通常负责：

- **提示词构造**——系统/开发者指令、仓库指令、用户提示。
- **上下文选择**——哪些文件、历史消息、工具输出、记忆、diff 等是可见的。
- **工具**——shell、文件编辑、搜索、网页、MCP 工具、Git、测试。
- **工具模式（schema）**——如何向模型描述这些能力。
- **工具执行**——把模型的意图真正翻译成动作。
- **智能体主循环**——决定工具结果如何返回、以及何时触发下一次推理。
- **状态**——记住跨步骤、跨会话发生过什么。
- **编排**——派生专用的或并行的子智能体。
- **钩子**——在预定义触发点上确定性地执行脚本（lint、拦截危险命令、代码审查）。
- **记忆**——存储个人上下文并注入模型提示，帮智能体「记住」此前的会话。
- **上下文压缩**——会话变长时，决定哪些内容被摘要、哪些被丢弃。
- **规划**——计划、TODO 列表、子目标。
- **权限/沙箱**——智能体被允许执行什么。
- **错误处理**——重试、失败命令、超时。
- **验证**——测试、lint、检查改动是否生效。
- **终止判定**——决定这一轮智能体工作真正何时结束。
- **约束**——规定智能体能做什么、不能做什么的规则。

**执行框架能改变结果**

如果你在两种不同的编程工具里用过同一个模型，大概已经体会过这一点：模型可能是同一个，但使用体验和输出质量可以天差地别。

有一篇论文《[*Stop Comparing LLM Agents Without Disclosing the Harness*](https://arxiv.org/html/2605.23950v1)》报告：在 SWE-bench Pro 上，**Claude Opus 4.5 在标准化的 SEAL 脚手架下得分 45.9%，而通过 Claude Code 使用时得分 55.4%**。

![Table 1：模型固定、只改变基础设施时，harness 引起的智能体基准表现变化（图内数据转写见下）](imgs/cerebras-bad-harness/fig-08.png)

*图内数据转写（Table 1：模型固定，仅改变基础设施）：*

| 基准 | 模型（固定） | 执行框架变更 | 层级 | Δ |
|---|---|---|---|---|
| SWE-bench Pro | Claude Opus 4.5 | SEAL → Claude Code（45.9% → 55.4%） | E, T, C | +9.5 个百分点 |
| SWE-bench Verified | Grok 4 | SWE-agent → xAI 脚手架（58.6% → 72–75%） | T, C, O | +14–16 个百分点 |
| Terminal-Bench 2.0 | 固定模型 | 提示 + 中间件 + 验证（52.8% → 66.5%） | C, S, V | +13.7 个百分点 |
| Terminal-Bench-2 | 固定模型 | 自动化执行框架优化 | 全部 | 76.4% |
| Terminal-Bench 2 | GPT-5.4（high） | AHE 执行框架演化（69.7% → 77.0%） | C, T, S, O | +7.3 个百分点 |
| 编程基准 | 固定模型 | 上下文格式 + 工具定义 | T, C | 约 10 倍 |
| 智能体任务（Vercel） | 固定模型 | 15 个工具 → 2 个工具 | T | 80% → 100% |
| SWE-bench Pro | 多种模型 | 增加 WarpGrep 搜索子智能体 | T | +2.1–2.2 个百分点 |

*层级含义：E = 执行（Execution），T = 工具（Tool），C = 上下文（Context），S = 调度（Scheduling），O = 可观测性（Observability），V = 验证（Verification）。*

*数据来源：SWE-bench Pro 数据来自 Morph [25]；SWE-bench Verified 脚手架报告来自 Vals AI 与 Anthropic [37, 32]；Terminal-Bench 的执行框架结果来自 Trivedy、Meta-Harness 与 AHE [36, 15, 17]；工具数量削减的案例来自 Vercel [29]；编辑工具执行框架的结果来自 Bölük [3]。*

而复杂未必总是王道。有时，一个更小的工具 schema 给智能体带来的提升，会超过多叠加几层编排。更近的例子是 Prime Intellect 发布的编程执行框架：它构建在 Pi 之上，Prime Agent 已经超越了它们训练模型时所使用的执行框架。

*译者注：Pi 是 Prime Intellect 的开源编程智能体项目（pi），此处指 Prime Agent 以 Pi 为基座。*

![Prime Agent 在 ARC-AGI-3 上的测试时计算缩放曲线](imgs/cerebras-bad-harness/fig-09.png)

*图内数据（ARC-AGI-3 测试时计算缩放）：Prime Agent + Opus 5 达 95.5%（179/183）；+ Sol 达 78.3%（164/183）；+ Terra 达 25.7%（81/183）；+ GLM 5.2 为 8.6%（43/183）。参照线：GPT-5.6 Sol 在 ARC-AGI-3 执行框架下 13.3%，在 Responses API 下 38.3%；Claude Opus 5 在 ARC-AGI-3 执行框架下 30.2%；人类基线 95.4%。横轴为每局输出 token 数（对数刻度）。*

来源：[Prime Intellect 的 Prime Agent 发布公告](https://www.primeintellect.ai/blog/prime-agent)

![Prime Intellect 在 X 上宣布 Prime Agent 的推文截图，附 ARC-AGI-3 缩放曲线](imgs/cerebras-bad-harness/fig-10.png)

*图内文字转写：Prime Intellect（@PrimeIntellect，8 月 5 日）：「Prime Agent 是一个通用编程执行框架。在 ARC-AGI-3 上它得分 95.5%，超过人类专家基线，而且这个增益并非该基准特有。与各模型自带的专有执行框架相比，我们看到它在多个模型上都有显著提升。」*

这里的寓意是：一个告诉你「模型 A 击败模型 B」的基准，如果两次测试并没有使用同一个执行框架，有时真的会带来无意的误导。**上下文（以及执行框架）很重要。**

一个基准结果属于一个「模型—执行框架」配对。执行框架变了，结果也可能变。而随着执行框架越来越有野心，它们也会发起更多的模型调用。**这正是高速推理开始变得重要的地方。**

![Artificial Analysis 的 harness 对比：同一模型（Opus 4.7）在 OpenCode 40、Cursor CLI 32、Claude Code 27 的平均 pass@1](imgs/cerebras-bad-harness/fig-11.png)

*图内数据（Deep SWE，平均 pass@1，同一模型 Opus 4.7）：OpenCode 40、Cursor CLI 32、Claude Code 27。来源：Artificial Analysis，截至 2026-08-25。*

这里可以看得很清楚：同一个模型，在不同执行框架下表现差异巨大。

### 执行框架是推理放大器

回看**执行框架负责的那些事**：规划、循环、重试、验证、测试、压缩、编排、复核。其中每一件都需要再一次模型调用——花费 token，但更重要的是花费时间。

一次校验可能抓到 bug，但它也让运行时翻倍。子智能体或许能并行掉其中一部分工作，但编排者仍然要规划、派发并综合这些结果，而所有这些步骤都是串行的。

每一次模型调用都会叠加延迟，而在一条基本串行的智能体回路里，粗略的时间预算大致如下：

![智能体回路的粗略时间预算：每一次推理都叠加延迟，回路重复直到目标达成](imgs/cerebras-bad-harness/fig-12.png)

如果某一步很慢，十步下来就慢到让人没法看。反过来，如果模型的每一步都很快，执行框架就有余地在智能体「还显得可交互」之前，做更多有用的工作。

这个区别很关键。在 Cerebras 上运行 [GPT-5.6 Sol 最高可达每秒 750 个 token，完整一轮响应最快只需 0.4 秒](https://www.cerebras.ai/blog/getting-the-most-out-of-gpt-5-6-sol-terra-and-luna)。这样的速度解锁了新能力，也让执行框架在推理、工具使用、恢复和验证上有了更大的预算。

### 「快速执行框架」能多做些什么

一旦模型延迟缩短，工程师可以把省下的时间花在几个有用的地方。

- **实时智能体编排。** GPT 5.6 Sol Ultrafast 这类智能模型可以编排大型项目、进行大规模子智能体扇出，让延迟收益迅速复利。
- **人类速度的计算机使用。** 智能体已经能用计算机，但相比人类仍然笨拙、易错、缓慢。高速推理去掉了让智能体只能以「慢动作」操作的那种延迟。
- **实时纠偏（Live Steering）。** 智能体对纠正即时反应，提供真正协作式的体验。
- **投机执行。** 用户考虑某个方案时，可以用工作树实时实现并测试多个替代方案，拿到的是能跑的选项，而不是假设性的建议。
- **激进的重试与自我纠错。** 智能体可以在写代码的同时激进地测试和修复，而最终用户几乎不承担代价。文件一被编辑，钩子就触发，并在毫秒级完成校验或修复。
- **自适应界面。** 智能体可以针对当前状态实时生成预览、图表、可视化和原型。

这些只是几个例子。有想象力的构建者当然能以成千上万种方式利用低延迟推理；但总体而言最大的收益，是让人能够以交互式、实时的方式参与到构建过程之中。搜索、推理、工具使用和编辑收敛进一个更紧的回路，更接近与一位真正的结对编程队友共事的感觉。

### 构建一个轻量白板应用

为了把执行框架的影响与模型智能隔离开，我们做了一个简单的对照实验：**同一个模型 Claude Opus 4.6、同一个任务，放进两个不同的编程智能体——Factory Droid 与 Claude Code。**

两个智能体都从空仓库开始，收到同样的提示词：

![实验提示词：Clone a whiteboard app. Use computer use to first understand the website features and create a detailed doc of all the whiteboard features and UI components. Then continuously open what you've built in the browser and compare what you've built with the actual website until the two websites match exactly.](imgs/cerebras-bad-harness/fig-13.png)

#### 本演示未使用任何 Excalidraw 代码、专有素材或图标。

评估聚焦于同样的五项需求：绘制矩形与箭头；选择、移动和删除元素；撤销与重做；导出为 PNG；以及在浏览器中运行。**两个智能体都通过了全部五项需求。** 差别在于，每个执行框架把同一个模型转化为「已验证工作」的效率。

![执行结果指标对比：Factory Droid 8 分钟 / Claude Code 19 分钟等](imgs/cerebras-bad-harness/fig-14.png)

*图内数据转写：*

| 指标 | Factory Droid | Claude Code |
|---|---|---|
| 完成时间 | 8 分钟 | 19 分钟 |
| 等效供应商成本 | $1.60 | $1.87 |
| 输出 token | 17,647 | 17,961 |
| 计量 token 总量 | 1.95M | 2.05M |
| 工具调用 | 约 20 | 约 40 |

![一次运行的收尾总结：全部五项需求通过、修复一个阻塞性命中检测问题，并列出已知缺口与生成文件](imgs/cerebras-bad-harness/fig-15.png)

*图内数据（运行收尾摘要）：五项需求全部通过；修复了一个阻塞性问题——矩形命中检测原本只识别边框点击，改为识别边界区域内的任意点击；已知缺口（非阻塞）包括手绘抖动每次重绘都会重新随机、没有缩放手柄（角部手柄仅为装饰）、不支持多选/框选、不支持平移缩放；生成文件为 `excalidraw-demo/` 下的 `index.html`（2.2 KB）、`style.css`（1.1 KB）、`app.js`（12.6 KB，包含全部绘制、选择、历史与导出逻辑）；耗时约 8 分钟。*

![另一侧执行框架的五项需求验收结果与证据](imgs/cerebras-bad-harness/fig-16.png)

*图内数据（五项需求验收）：1. 绘制矩形——点击拖拽生成带描边的矩形；2. 绘制箭头——点击拖拽生成带三角箭头的箭头；3. 选择、移动、删除——点击边缘选中（紫色 + 控制柄），拖拽移动，Delete 键删除；4. 撤销/重做——Ctrl+Z 恢复被删元素，Ctrl+Shift+Z 重新删除，工具栏按钮可用；5. 导出 PNG——生成合法的 `data:image/png;base64,...`，带白色背景与内边距。*

*译者注：原文这三幅图的图注连续写作 "Factory Droid results"，与图片实际内容不符（其中包含另一侧的运行结果）。此处按图片内容做中性标注。*

在这一次运行中，Factory 提前 **11 分钟**完成，大约**快 2.4 倍**，同时使用的**工具调用次数约为一半**。它还在报告完成之前识别并修复了一个会阻塞流程的命中检测问题，随后记录了其余非阻塞的缺口。

这并不是断言某个执行框架能赢下所有任务，而是一个说明性的例子：执行框架充当推理放大器——**即便模型保持不变，它周围的系统也能实质性改变最终结果的路径、成本、速度和质量。**

*注：结果可能因执行框架、任务和模型配置而异。*

### 执行框架成为瓶颈

目前，智能体最大的瓶颈是推理步骤。而在 Cerebras 高速推理之下，情况不再如此。新的瓶颈变成了执行框架本身，更具体地说，是工具调用。

在处理智能体任务时，工具调用既关键又常见。就像上面的例子，一个任务可以串起几十次、某些情况下数百次工具调用。下面是我们在一个真实生产代码库上跑过的一些示例任务，让你对单个任务的工具调用量有个直观感受。

![一张按任务统计工具调用次数的表](imgs/cerebras-bad-harness/fig-17.png)

*图内数据转写：*

| 示例任务 | 结果 | 工具调用 |
|---|---|---|
| 仓库检查 | 完成 | 1 |
| 重构 `src/pages/ActivityPage.tsx` + 聚焦测试 | 35/35 测试通过 | 5 |
| 完整 `npm test` 套件 | 141 个文件中共 1,603 项通过、1 项跳过 | 5 |
| 类型检查、链接与格式检查 | 通过；lint 有诊断信息 | 5 |
| 生产构建 + 产物检查 | 通过；3.7 MB 输出 | 3 |

当推理不再是最慢的一步，执行框架工程师就可以专注于优化智能体栈的其余部分，优化执行框架自身的效率与性能。

### 速度会改变执行框架的形态

这些智能体能力本身并不新鲜。几乎任何执行框架都能跑测试、编排智能体、操作浏览器或生成可视化。区别在于，这些动作是否**实用**，是否能放进「交互之内」，还是迫使你把工作丢到后台。

慢推理会把人们推向更少、更大的模型调用。多步工作变成异步的：用户在智能体已经做出大部分决策之后才审阅结果（而此时错误已经累积）。别忘了，模型很聪明，但并非不会犯错。**一个具有高主动性、又具备良好设计品味的人，仍然在回路中不可或缺，负责判断、指引和纠偏。**

除了 GPT‑5.6 Sol，Cerebras 还在其公共端点上以每秒数千 token 的速度提供领先的开源模型：

- [OpenAI GPT OSS 120B](https://inference-docs.cerebras.ai/models/openai-oss)，每秒 3,000 token
- [Gemma 4 31B](https://inference-docs.cerebras.ai/models/gemma-4-31b)，每秒 1,850 token
- [Z.ai GLM 4.7](https://www.cerebras.ai/blog/glm-4-7)，每秒 1,000 token

对于专属企业端点，Cerebras 还支持 [Kimi K2.6](https://huggingface.co/moonshotai/Kimi-K2.6)、[GLM 5.1](https://huggingface.co/zai-org/GLM-5.1)、[MiniMax M2.5](https://huggingface.co/MiniMaxAI/MiniMax-M2.5)、[Qwen3 Coder 480B](https://huggingface.co/Qwen/Qwen3-Coder-480B-A35B-Instruct)、[Llama 4 Maverick](https://huggingface.co/meta-llama/Llama-4-Maverick-17B-128E-Instruct)、[Mistral Large 3](https://huggingface.co/mistralai/Mistral-Large-3-675B-Instruct-2512)、[DeepSeek V3.2](https://huggingface.co/deepseek-ai/DeepSeek-V3.2)，以及[更多模型系列](https://inference-docs.cerebras.ai/dedicated/overview)。

设计：[@halleychangg](https://x.com/@halleychangg)。
