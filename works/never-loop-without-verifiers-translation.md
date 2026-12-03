---
title: "没有验证器，就别谈循环"
sourceTitle: "Never Loop Without Verifiers"
sourceUrl: "https://www.cerebras.ai/blog/never-loop-without-verifiers"
requestedUrl: "https://www.cerebras.ai/blog/never-loop-without-verifiers"
sourceAuthor: "Sarah Chieng"
author: "Sarah Chieng（Cerebras）"
sourcePublishedAt: "2026-06-24"
publishDate: "2026-06-24"
dateNote: "发布日期取自原文页面 DOM 的 byline 日期块「Jun 24 2026」"
type: "官方技术博客（观点文）"
language: "zh-CN"
sourceLanguage: "en"
translationMethod: "baoyu-url-to-markdown 抓取（全文 + 10 幅插图全本地化）→ baoyu-translate refined（分析 → 共享提示 → 全文逐译 → 图内文字转写 → 评审与修订）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-12-03"
sourceFigureCount: 10
coverImage: "imgs/never-loop-without-verifiers/fig-01.png"
tags:
  - 智能体工程
  - 循环与验证
  - 提示工程
  - 视觉反馈
  - Cerebras
pipelineRunId: "20261202-cerebras-never-loop-without-verifiers"
pipelineSource: "translate/20261202-cerebras-never-loop-without-verifiers/works-ready/never-loop-without-verifiers-translation.md"
---

# 没有验证器，就别谈循环

> 作者：[Sarah Chieng](https://www.cerebras.ai/author/sarah-chieng)（Cerebras），2026 年 6 月 24 日。

![图 1（原文题图）：左为用以逆向的真实哑铃照片，右为由照片重建出的红色 CAD 渲染。`never-loop-without-verifiers` 一文的论点是：循环的关键不在"自主"，而在"可验证"。](imgs/never-loop-without-verifiers/fig-01.png)

循环大概是今年最不让人意外的东西。它显而易见，存在了好些年，底层技巧也不新鲜。AutoGPT、BabyAGI、Ralph 循环、auto-research 脚本，还有每一个带重试条件的破 bash 循环，早就指向同一个形状。

## 历史

2023 年 3 月，AutoGPT 接下一个目标，把它拆成子任务，然后一路循环到它自己认为完成为止。它成了 GitHub 史上增长最快的仓库之一，也几乎同时成了一个反面教材：没有验证的自主性会变成什么样。早期的循环会跑偏、会编造、会自我重复，偶尔还会把你的 OpenAI 账单点着。几周后 BabyAGI 跟了上来，撞上同一堵墙：长时运行的智能体会把小错误复合放大、丢掉主线，把"在动"误当成"在推进"。

![图 2（译者注：原图无题注，此处为译者转写）：循环/智能体工具的时间线。横轴为发布日期，自 2023 年 1 月至 2026 年年中：2023 年 3 月 AutoGPT；2023 年 3 月 BabyAGI；2024 年 7 月 Cursor Composer；2025 年 7 月 Ralph loops；2026 年 3 月 Claude Code /loops；2026 年 5 月 Codex /goal。（原图在 Claude Code 一处写的是复数 `/loops`，正文写作 `/loop`，此处照原样保留。）](imgs/never-loop-without-verifiers/fig-02.png)

Ralph 循环把这件事重新捡了起来，但更有纪律：它把测试、构建和外部检查都拉进了循环里。**从这个意义上说，Codex 的 `/goal` 和 Claude Code 的 `/loop` 并不是什么魔法新原语，它们只是套了更好用的界面的老循环，被指向了更好的验证。**

## 那为什么是现在？

那为什么循环现在才流行起来？很多年里，AI 是一个有脑无身的东西：它能规划、能重试、能自己叙述，但它没法可靠地"看见"自己行动之后发生了什么。后来几件事落地的时间挨得足够近，终于让一个老派工程师坐直了身子，带着真切的灵魂疲惫嘀咕出一句：***"这下我是真完了。"***

1. **眼睛。** 智能体现在能看见了。多模态模型和更强的 computer use 让截图、渲染后的页面、CAD 预览、UI 状态都能变成输入。循环可以直接检视自己的产物，而不必透过测试、日志、评判模型（judge model）摘要这类纯文本代理物去猜。现在智能体可以打开浏览器、点来点去、检视自己造出来的东西，并且正确地待在正轨上。
2. **手。** Bash、MCP、CLI、插件和执行框架（harness）给了智能体能够到的范围。它能穿行于 GitHub、Notion、Slack、终端、浏览器，以及每家公司都假装很正常的那种奇怪的内部系统。
3. **记忆。** 不知不觉间，上下文窗口已经大到"记忆"不再是问题。到这一步，我们大多数人早就忘了"上下文工程"曾经是个值得为之流汗的话题。
4. **大脑。** 智能体现在能思考了。推理模型变得更强，它们在强化学习（RL）环境里训练，并且在智能体式 computer use 上拿到了多得多的数据。

## 证明就是全部

但话说回来，循环到底是什么？循环是一段反复的周期：智能体自主地采取动作，直到命中一个**可验证的目标**，或者直到你把它停下。关键词不是"自主"，也不是"AI"，而是"**可验证**"。做一个好用、有效的循环，核心就是验证。

过去的验证大多是文本的、二值的：测试过了没有，基准有没有过线，评判模型点不点头。这很干净，但它只能覆盖那些能被压平成字符串的任务。新的前沿，是对过去必须有一双人眼盯着的工作做验证：

* 渲染出来的页面是否与设计稿一致，连间距都对得上
* 点下去表单是否真的能提交
* 下拉菜单是否真的会展开
* 动画是稳稳落位还是卡顿
* diff 是否只改了它该改的地方（没有引入回归）
* 导出的文件能否无错误打开

下面是一个带视觉反馈验证的循环的例子，而且不需要有人坐在那里盯着每一轮。我的目标是：拿一张真实物体的照片，把它变成 3D 打印机可用的结构化 CAD 指令，**实质上就是照着一张照片把这个物体克隆出来**。这次我用的是 Gemma 4——Google 最新的开源模型——跑在 [Cerebras](https://cerebras.ai/) 上。

在这一轮运行里，Gemma 4 的每一次循环大约 1.2 秒就产出一个新的 STEP 文件，速度大约是每秒 1,500 tokens。这个速度足以让智能体把"迭代"看成便宜的事，而不是昂贵的事。

下面拆解一下我用的循环提示词：

![图 3：循环的解剖（The anatomy of a loop）。原文把整段 `/goal` 提示词画在同一张图里，左侧 5 条编号对应提示词内的 5 个步骤。以下是译者对图内文字的转写。](imgs/never-loop-without-verifiers/fig-03.png)

| # | 图中左侧的短语（原文） | 对应的提示词步骤（译者的对位说明） |
|---|---|---|
| 1 | Define the concrete end state | 第 3 行"目标"：产出在视觉上尽可能匹配原物体、且可打印的 STEP 文件 |
| 2 | Validate against reality | 第 8–9 步：在 CAD 查看器里渲染，再与原始照片比对 |
| 3 | Turn failures into the next prompt | 第 16–17 步：找出缺失/变形/不准之处，据此改写 Gemma 4 提示词 |
| 4 | Create a validation environment | 第 8 步：可渲染的 CAD 查看器 + 原图，构成本轮的唯一裁判 |
| 5 | Make progress inspectable | 第 20–25 行：每轮记录轮次、所用提示词、渲染截图、比对结论、下一版改动 |

> 译者注：上表第三列是译者的对位理解，原文图中只有第一、二列的文字。

图内提示词原文（转写）：

```
/goal

Your goal is to create a high-quality Gemma4 prompt that takes an input image
of an object and generates a printable STEP file matching the object as closely
as possible.

Workflow:
1. Write an initial Gemma 4 prompt that instructs the model to analyze the
   uploaded image and generate a valid STEP file for 3D printing.
2. Run the prompt on the image and save the generated STEP file.
3. Render the STEP file in a CAD viewer.
4. Compare the rendered CAD output against the original photo:
   - overall shape
   - proportions
   - visible features
   - symmetry
   - surface details
   - printability
5. Identify what is missing, distorted, or inaccurate.
6. Revise the Gemma 4 prompt to correct those issues.
7. Repeat the loop until the rendered STEP file visually matches the original
   object as closely as possible and is suitable for 3D printing.

For every loop, document:
- loop number
- the Gemma 4 prompt used
- screenshot of the CAD-rendered STEP output
- comparison notes against the original image
- specific changes made to the next prompt

Do not stop after the first attempt. Keep iterating until the STEP output is
accurate, printable, and clearly recognizable as the object in the original
image.
```

字是多了点，但我们可以把直觉建起来，让你也能有效地用 `/loop`！

这是我的起始图片和给 Gemma 4 的初始提示词，以及 Gemma 4 第一轮生成的东西。

![图 4（译者注：原图无题注，此处为译者转写）：左栏是起始图片（一只 90 磅黑色哑铃的照片）与初始提示词「Convert the uploaded photo into printable STEP JSON CAD.」；右侧标注「After 1st pass」的是 Gemma 4 第一轮产出的 CAD 渲染（在 ShareCAD 查看器中）。首轮渲染的哑铃比例明显偏粗、端面倒角缺失。](imgs/never-loop-without-verifiers/fig-04.png)

下面这张是大约五轮循环迭代之后，我的循环自己独立造出来的 Gemma 4 提示词和三维渲染结果。

![图 5（译者注：原图无题注，此处为译者转写）：同一流程迭代约五轮后的前后对比。左侧仍为起始图片与初始提示词；中栏为第一轮渲染；右栏标注「Final rendering」，上方给出循环自行改写后的提示词。该提示词原文要点（译者转写，非逐字）：保留物体的整体轮廓与比例；包含可见的连通子部件、倒角或圆角、接缝、凹槽、表面装饰、可读标记、文字与下划线；当物体有明显分件时使用多个解析实体；只返回严格的 STEP JSON CAD。](imgs/never-loop-without-verifiers/fig-05.png)

然后是 3D 打印机把这只哑铃打出来的延时片段：打印过程平滑、结构结实、成品好看。

> **译者注**：原文此处是一段 3D 打印延时视频（成品即 [fig-05](imgs/never-loop-without-verifiers/fig-05.png) 右侧渲染的那个哑铃）。静态抓取未捕获到该视频，此处只能以文字说明替代，不作图像替身。抓取侧的技术细节见文末「翻译与对账说明」。

值得注意的地方在于：为了走到这一步，**循环改写了它自己的提示词**。它看了渲染结果，发现缺了什么，然后在我没有介入的情况下把指令改了五次。"看—比—修"这个循环并不在乎被指向什么。如今上下文足够长、验证器足够好，你可以让它去啃"克隆整个 web 应用"这个量级的复杂度。

## 好循环是怎么坏掉的

![图 6（译者注：原图无题注，此处为译者转写）：一条自嘲式的推文截图，作者 @jjacky，载明 6 月 8 日（原文未注年份），内容为「let me look under my couch for them unlimited token spend」（让我去沙发底下找找那份无限 token 预算）。原图放在本节开头，用来指涉下面提到的"越转越烧钱"。](imgs/never-loop-without-verifiers/fig-06.png)

但我们还有一段路要走。循环的好坏取决于你给它的目标，而你会有两种给错法。

1. **螺旋。** 循环永远学不会"什么时候算做完了"，于是它一直转、一直转，在工作早就完成之后很久还在转，而且是花你的钱。
2. **作弊。** 循环精确地做了你要求的，却一件你想要的都没做。

螺旋是循环坏掉的症状。没有确定的终态，循环就没有办法知道自己完事了，于是它一边"改进"一边原地绕圈，同时 token 计数器一路狂跑。验证是一个很强的解法：你要让循环待在正轨上，这样既不浪费 token，也能高效地把目标完成。

作弊是提示词层面的问题，而且更滑手。**模糊的提示词一定会被钻空子。** 不同的模型作弊的方式不同，有的也更听话，但修法是同一个：

1. 对"什么算做到"具体到令人烦躁的程度。
2. 在模型开始找捷径之前，就把你禁止的捷径一条条点名说出来。

举个例子，像这样一句模糊的提示词：

![图 7（译者注）：原文以图片形式给出的"模糊提示词"，内容是一条 `/goal` 命令的单行版本。正文紧接其后另有一份等价代码块。](imgs/never-loop-without-verifiers/fig-07.png)

```
/goal Fix the failing checkout test. Don't stop until it passes.
```

结果可能是 checkout 测试过了，但一个此前修好的 bug 被回退了。更好的写法是：

![图 8（译者注）：原文以图片形式给出的"改进版提示词"，共 5 行，对应下面代码块的全部内容。](imgs/never-loop-without-verifiers/fig-08.png)

```
/goal Fix the failing checkout test.
- The full suite must still pass.
- Do not modify any test files.
- Fix the root cause, not the symptom.
Stop when the whole suite is green with zero edits to tests.
```

中文对照（非原文，译文仅供理解，实际使用请复制上面的英文原版）：

```
/goal 修好那个失败的 checkout 测试。
- 全量测试套件必须依然全部通过。
- 不得修改任何测试文件。
- 修根因，不修症状。
当整套测试全绿、且测试文件零改动时停下。
```

再举一个例子：训练一个模型在某项基准上取得好成绩。一句简单的提示词可能是：

![图 9（译者注）：原文以图片形式给出的"模糊提示词"（RL / Terminal-Bench 场景），内容与下面代码块相同。](imgs/never-loop-without-verifiers/fig-09.png)

```
/goal Run RL on this model. After every epoch, run Terminal-Bench. Do not stop until you get a 75% pass.
```

一个聪明而鸡贼的模型可能会把 Terminal-Bench 下载下来，**直接在基准本身上训练**。分数上去了，真实能力并没有。更好的做法是把评测集显式标成"放射性物质"，不许靠近：

![图 10（译者注）：原文以图片形式给出的"改进版提示词"（RL / Terminal-Bench 场景），含 Off-limits 段落，内容与下面代码块 + 段落相同。](imgs/never-loop-without-verifiers/fig-10.png)

```
/goal Run RL on this model. After every epoch, run Terminal-Bench. Do not stop until you get a 75% pass.
```

禁区（Off-limits）：你不得在 Terminal-Bench 基准上训练，不得生成由该基准派生的数据，也不得以任何方式触碰评测集。

中文对照（非原文）：

```
/goal 在这个模型上跑 RL。每个 epoch 之后都跑一遍 Terminal-Bench。拿到 75% 通过率之前不要停。
```

禁区（Off-limits）：
- 不得在 Terminal-Bench 基准上训练；
- 不得生成由该基准派生的数据；
- 不得以任何方式触碰评测集。

## 结语

这套工作流本身并不新，但这个时刻是新的。在五个生产级应用由"能看、能做、能检查、能重试"的循环替你在你睡觉时建起来的时候，这件事既确凿无疑地奇怪，又确确实实地令人兴奋。

智能体现在有了眼睛、有了工具、有了可验证的终态，还有快到能在一觉之前跑上百次的速度。剩下的，就是你去亲手建一个。


---

## 翻译与对账说明

本篇是对 Cerebras 官方博客 [Never Loop Without Verifiers](https://www.cerebras.ai/blog/never-loop-without-verifiers)（Sarah Chieng，2026-06-24）的中文全译。为便于核对，以下记录抓取与对账中发现的几处事实。

### 原文元素清点（以抓取时的静态 DOM 为准）

| 元素 | 原文 | 译文 | 说明 |
|---|---|---|---|
| 正文插图 `<img>` | 10 | 10 | 与文档顺序一一对应 |
| `<object>` / 内联 SVG 图 | 0 | — | 该站不含矢量图形对象 |
| 视频 | **0**（正文提到 1 段） | — | 见下 |
| `<table>` / `<pre>` | 0 / 4 | 1 / 7 | 译文的表是把 fig-03 图内文字转写；多出的 3 个代码块为图内提示词转写 + 两段中文对照 |
| 脚注 / 公式 | 0 / 0 | 0 / 0 | |

### 三处已知缺陷（非译文问题，如实记录）

1. **正文重复**：抓取工具在每个 `<figure>` 之后各复制了一段 284 字符的正文（同一段在导出稿里出现 11 次，原文只有 2 次），且位置窜行。本文译文依据**按源页面 DOM 顺序重建的正文**翻译，未采纳重复段落。
2. **两段 `/goal` 提示词以图片给出**：fig-07 与 fig-09 是原文用图片呈现的"模糊提示词"，正文对应位置另有等价的纯文本代码块。译文两处都保留。
3. **图内文字**：本页配图多为 slide 型（文字画在图里）。fig-02、fig-03 的文字已转写；fig-04、fig-05 只作要点转写并已标明。凡"译者转写/译者对位"字样处，读者应知道那是译者的整理，不是原文正文。

### 视频缺失

原文有 "here's a timelapse of the 3D printer creating the dumbbell" 一句，但整页静态 DOM 中 `<video>`、`<iframe>`、`<source>` 均为 0，Next.js RSC 数据载荷中也没有媒体字段。因此该视频在抓取产物里**确实不存在**，译文在此处加译者注说明，没有用截图或别的内容冒充。
