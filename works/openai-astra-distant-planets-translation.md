---
title: "用 Astra 搜寻遥远的行星"
sourceTitle: "Searching for distant planets with Astra"
sourceUrl: "https://openai.com/index/searching-for-distant-planets-with-astra/"
requestedUrl: "https://openai.com/index/searching-for-distant-planets-with-astra/"
sourceAuthor: "OpenAI"
author: "OpenAI"
sourcePublishedAt: "2026-11-24"
publishDate: "2026-11-24"
type: "研究博客（AI for Science / 用户故事）"
language: "zh-CN"
sourceLanguage: "en-US"
translationMethod: "baoyu-url-to-markdown 抓取（全文 + 5 张插图 + 脚注 + 11 个外链）→ baoyu-translate refined（分析 → 提示 → 全文翻译 → 审校 → 润色）"
translationMode: "refined"
translationQuality: "A"
translatedAt: "2026-11-28"
sourceFigureCount: 5
coverImage: "imgs/openai-astra-distant-planets/img-006-searching-for-distant-planets-with-astra-social.png"
tags:
  - AI for Science
  - 智能体
  - 模型能力边界
  - 系外行星
  - 公民科学
pipelineRunId: "20261128-openai-astra-distant-planets"
pipelineSource: "translate/20261128-openai-astra-distant-planets/works-ready/openai-astra-distant-planets-translation.md"
---

# 用 Astra 搜寻遥远的行星

![黄昏时分，Kevin Bond 站在屋顶上](imgs/openai-astra-distant-planets/img-001-exoplanets-rooftop-hero-poster-png.webp)

黄昏时分，Kevin Bond 站在屋顶上。

自 1992 年[首批系外行星公布](https://www.nature.com/articles/355145a0)以来，天文学家已经确认了 [6,400 多颗太阳系之外的行星](https://exoplanetarchive.ipac.caltech.edu/)。一支由业余天文爱好者组成的全球社群，长期以来都是这场搜寻的一部分。有人翻检公开的望远镜数据，寻找恒星亮度中细小而重复的凹陷——那可能是一颗正在绕行的行星。也有人用自己的望远镜守候下一次凹陷的出现，再把观测结果分享给研究者。

\*数据来自 NASA 系外行星档案的[行星系统综合参数表](https://exoplanetarchive.ipac.caltech.edu/cgi-bin/TblView/nph-tblView?app=ExoTbls&config=PSCompPars)。2026 年的数据为年初至今，截至 2026 年 11 月 24 日。

天文学家在这场搜寻中使用 AI 已有多年。2017 年，研究者用 NASA [开普勒空间望远镜](https://science.nasa.gov/mission/kepler/)的 15,000 条信号训练了一个神经网络，这些信号此前的天文学家已经逐一检查过。模型从这些样本中学会了辨认：星光里的哪些模式最可能来自一颗行星。当研究者用它去检查更微弱的信号时，其中一条把他们引向了[一颗名为 Kepler-90 的恒星周围的第八颗行星](https://www.nasa.gov/news-release/artificial-intelligence-nasa-data-used-to-discover-eighth-planet-circling-distant-star/)。

如今，像 Astra 这样的工具正在帮助业余天文爱好者自行设计和运行搜索，而且常常是在那些已经产出过较明显系外行星信号的数据上再做一遍。Kevin Bond 是 OpenAI 的工程师，因为热爱拍摄星空而走进天文学。他用 Codex 检索了开普勒望远镜（一台运行于 2009 年至 2018 年的行星搜寻任务）中大约 10 万颗恒星的观测记录。Ethan Byrd 是邮件基础设施初创公司 Primitive 的创始人，一直热爱天文学。他与 Bond 各自独立工作，试过好几个 AI 模型，最后选择 Astra 帮他分析约 1,900 万颗恒星的望远镜数据。

![日落时分，一个人蹲在屋顶的三脚架相机旁。](imgs/openai-astra-distant-planets/img-002-exoplanets-rooftop-at-sunset-jpg.webp)

日落时分，一个人蹲在屋顶的三脚架相机旁。

两次搜索都找到了可能的系外行星。Bond 与 Byrd 现在把这些结果交给天文学家做独立评估。Bond 联系了 SETI 研究所的一位天文学家，后者独立跑了一遍搜索，在开普勒数据里找到了其中两条相同的信号。Byrd 把自己最有把握的一个候选送交给 NASA 凌星系外行星巡天卫星（TESS）任务的研究者，它已排入进一步分析的队列；另有两个候选正在等待提交。

## 在星光里寻找凹陷

寻找系外行星最常用的方法之一，是盯着它绕行的那颗恒星看。当行星从地球的视角掠过恒星前方，它会挡住极小一部分星光。天文学家把这次穿越称为凌日（transit）。在记录恒星亮度随时间变化的图上——也就是光变曲线（light curve）——凌日表现为一个凹陷。如果这个凹陷以固定间隔反复出现，天文学家就知道下一次该在什么时候守候。

在成千上万颗恒星里寻找这种模式，某种程度上是一个编程问题。天文学家已经发表了不少方法，用来从多年的测量数据里挑出那些微弱而反复出现的凹陷。Bond 用 Codex 比较这些方法，把它们合并成一个搜索程序，并检验改动代码是否让搜索变得更好。一个 AI 智能体负责扫描光变曲线、挑出有希望的信号；另一个对前者标记出的候选做更细致的检查。

![一位摄影师在三脚架相机旁用笔记本电脑工作，屏幕与身后的城市灯光照亮了他。](imgs/openai-astra-distant-planets/img-003-exoplanets-working-at-laptop-square-jpg.webp) ![黑暗中双手放在笔记本电脑键盘上，屏幕上可见一片星空。](imgs/openai-astra-distant-planets/img-004-exoplanets-laptop-in-the-field-jpg.webp)

Bond 在开普勒空间望远镜的公开数据上运行了这个程序。搜索标记出 200 多个信号，其中 10 个来自此前已经确认的行星。找到这些已知行星，让 Bond 对程序能够识别出他正在寻找的那类信号有了信心。

有两颗恒星格外突出。第一颗是 KIC 5689121，一颗相对低温的恒星，个头约为太阳的一半，位于天琴座。Codex 的搜索发现它的亮度每 13.8 天出现一次凹陷。如果这确实由一颗行星造成，那么它遮挡的星光量提示，这颗行星的直径可能约为地球的 2.4 倍。

> 图：这四条曲线展示的是同一组开普勒观测，按 13.77 天的周期对齐。
>
> *译者注：该图为原页面交互式画布渲染，文本快照无法保存图像，此处仅保留图注。*

第二颗恒星是 KIC 6691030，亮度很暗，位于北天。Codex 的搜索发现它的亮度每 4.8 天出现一次凹陷，与一颗比海王星更小的行星相符。SETI 研究所的天文学家独立找到的，正是这两条信号。而确认它们究竟由什么造成，可能需要几个月到几年。

> "Kevin 的工作说明，配备了 AI 的公民科学家可以如何帮助天文学家探索开普勒增补星表（Kepler Bonus Catalog）——那是开普勒原始目标之外一个庞大的恒星集合。他的流水线在传统搜索可能漏掉的数据中，发现了有希望的候选。我们的初步检查令人鼓舞，后续观测会告诉我们更多。"

Vishal Gajjar，SETI 研究所国际 SETI 项目副主管

Byrd 用 Astra 设计了两项搜索。一项大范围寻找系外行星候选；另一项聚焦于恒星的宜居带。宜居带是指距离恒星的一段范围，处于其中的行星若拥有合适的大气，其表面就可能维持液态水。

随后，Byrd 请 Astra 检阅已发表的方法、搭建搜索软件，并对有希望的信号做初步检查。他的搜索动用了 TESS 的观测数据——NASA 于 2018 年发射了这颗卫星——以及其他公开的望远镜档案。

![NASA TESS 拼接图中的恒星铺满 2018–2020 年巡天覆盖的天空。南北两侧观测之间有一道宽阔的缺口。一个圈出的开普勒天区连向一处插图，标出了 KIC 5689121。](imgs/openai-astra-distant-planets/img-005-kepler-tess-orange-marker-dark-png.webp)

开普勒在四年里凝视同一片天区。TESS 在前 26 个观测扇区中扫过了南北两个半球，时间是 2018 到 2020 年。图中的星空取自 NASA 的 TESS 拼接图，截至 2025 年 9 月，并裁剪到最初那次巡天的覆盖范围。较宽的缺口显示的是 TESS 在六个观测扇区里转向更北的位置。插图标记了原始开普勒天区中的 KIC 5689121。参见 NASA 主任务（prime mission）的最终覆盖图与更早的视场动画。

对数据的第一轮扫查找出 49 个候选。Byrd 把自己最有把握的一个候选送交给 TESS 任务的研究者，目前正在等待进一步分析。他的搜索仍在进行。

## 确认一颗行星需要什么？

当天文学家看到一颗恒星变暗，他们必须考虑还有哪些原因能解释它。两颗恒星相互从前方经过，也能造成类似的亮度下降。甚至望远镜内部的温度变化，也足以影响仪器，让一颗恒星看起来变暗。

天文学家可以用统计方法论证：对一连串凹陷而言，系外行星是最可能的解释。他们也可以收集更多观测，有时换用另一种方法。例如，一颗绕行的行星其引力会牵引恒星，使恒星朝我们靠近再远离。这种运动称为径向速度，它表现为恒星光线颜色极微小的偏移。随后，天文学家会把发现发表在同行评议期刊上，供他人检验证据。

对 Bond 和 Byrd 来说，每个候选都是一个可以被检验的问题。如果有一颗行星每 13.8 天从天琴座那颗恒星前方经过一次，天文学家就可以守候下一次穿越。进一步的观测有助于确认凹陷是否如预期重复出现，而更多检查则有助于判断造成凹陷的到底是什么。

摄影：Kevin Bond

没有望远镜也可以参与。NASA 的 [Exoplanet Watch](https://science.nasa.gov/citizen-science/exoplanet-watch/how-to-contribute/) 允许你申请数据，并学习自己绘制光变曲线。它更广泛的[系外行星公民科学项目](https://science.nasa.gov/exoplanets/citizen-science/)提供了其他参与方式。

如果你有望远镜，Exoplanet Watch 会带你一步步学习如何收集凌日系外行星的数据、并参与观测活动。[AAVSO 的系外行星观测项目](https://aavso.org/exoplanet-photometry/)可以教你测量星光中的凹陷，并把观测结果分享给研究该行星的研究者。而 [Unistellar 网络发起的 TESS 系外行星调查（UNITE）](https://science.unistellar.com/exoplanets/unite/)会协调世界各地拥有特定类型望远镜的志愿者观测同一颗恒星，帮助天文学家捕捉那些持续时间超过一夜的凌日。

天文学有着悠久的历史：世界各地的人们追随自己的好奇心，并分享他们的发现。Bond 和 Byrd 属于这一传统。他们的搜索仍在继续，但他们把对夜空的喜爱，变成了其他天文学家可以接着追查的线索。我们希望更多人在天文学、乃至整个科学领域，都能拥有这样的机会。

如果你想跟进新的发现、实用指南，以及用 AI 推进科学的研究者的观点，可以看看 [OpenAI 科学博客](https://openai.com/news/science/)。

## 作者

OpenAI

## 关于这段可视化

开场动画使用了 [NASA 系外行星档案](https://doi.org/10.26133/NEA13)中的行星名称与宿主恒星位置，该档案由 Caltech 为 NASA 的系外行星探索计划运营。星表快照取于 2026 年 11 月 19 日。行星与星系为插画。随着视野不断拉远，距离标签随之增大，直到达到星表中的数值。
