---
sourceTitle: "Neuromorphic architectures as numerical solvers for computational neuroscience"
title: "神经形态架构作为计算神经科学的数值求解器"
publishedAt: 2026-08-28
sourceUrl: "https://arxiv.org/abs/2608.28387"
sourceType: "arxiv"
authors: ["Jakob Jordan", "Ole Richter", "Congyang Li", "Mihai A. Petrovici", "Rajit Manohar"]
tags: ["神经形态计算", "硬件架构", "数值求解器", "ODE", "AI加速器"]
pipelineRunId: "batch-20260901-arxiv-2608.28387"
pipelineSource: "translate/batch-20260901-arxiv-2608.28387/works-ready/arxiv-2608-28387-translation.md"
translatedAt: 2026-09-01
sourceFigureCount: 6
---

# 神经形态架构作为计算神经科学的数值求解器

## 神经形态架构作为计算神经科学的数值求解器

Jakob Jordan 单位：耶鲁大学电气与计算机工程系，美国康涅狄格州纽黑文 单位：伯尔尼大学生理学系，瑞士伯尔尼    Ole Richter 单位：耶鲁大学电气与计算机工程系，美国康涅狄格州纽黑文 单位：丹麦技术大学应用数学与计算机科学系，丹麦灵比    Congyang Li 单位：耶鲁大学电气与计算机工程系，美国康涅狄格州纽黑文    Mihai A. Petrovici 注：共同通讯作者。单位：伯尔尼大学生理学系，瑞士伯尔尼    Rajit Manohar

###### 摘要

神经形态计算（neuromorphic computing）通常与脉冲神经网络（spiking neural networks）紧密相关。然而，计算神经科学和机器学习中出现的另一类"基于速率的模型"（rate-based models）放弃了脉冲交互，转而依赖神经元之间的连续耦合。现有神经形态实现围绕基于脉冲的交互设计，并不适合模拟此类模型。本文将这些模型的分布式仿真视为并行硬件上的消息传递（message-passing）算法。借鉴数值算法和分布式仿真领域的先前研究，我们概述了为非脉冲神经元模型设计高效数字神经形态加速器的步骤。特别地，我们证明在分组交换网络（packet-switched network）中，多比特数据包（multi-bit packets）而非脉冲是最高效的通信策略；相比基础数值积分方法，高阶微分方程求解器在降低计算和通信成本的同时实现了更低的数值误差，但这些优势最终受算术精度限制。利用我们提出的设计原则，我们将现有神经形态架构转换为连续耦合神经元模型（continuously-coupled neuronal models）的分布式数值求解器——一个无脉冲神经形态系统（spikeless neuromorphic system）。我们由此证明，理论考量确实转化为实际优势，即降低能耗和延迟。

## 1 引言

神经形态计算围绕生物启发计算的高效实现展开，大脑是其典型范例。该领域最初专注于利用电子电路的模拟特性来高效实现计算原语[^60] [^14]，现代系统包含数百万个模拟电路[^87] [^4] [^69]。在过去十年中，研究人员还开发了全数字神经形态系统[^25] [^61] [^10]，其动机是更好地适应制造技术的改进，以及对工艺变化和噪声具有更强的鲁棒性[^24]。

生物湿件（biological wetware）过于复杂，无法直接模拟[^77] [^92]。因此研究人员构建抽象——忽略目前认为不重要的生理细节的现象学描述（phenomenological descriptions）。聚焦于计算，学术界已基本同意最有趣的动力学可以在神经元和突触建模层面捕获[^13] [^27]。从其他自然科学获得灵感，这些描述通常以常微分方程（ordinary differential equations, ODE）的形式呈现。所得非线性动力系统通常无法解析求解，研究人员使用数值仿真来研究其行为（Fig. 1）。

Figure 1: 神经形态系统是分布式常微分方程求解器。为了仿真大脑动力学和功能，绝大多数生物复杂性得到抽象，形成稀疏的常微分方程系统，每个神经元和突触只有少量方程。这里 $\bm{x}$ 表示神经元状态，例如膜电位（membrane potential），而 $\bm{\theta}$ 表示参数，例如突触权重（synaptic weights）。神经形态系统用于加速动力学仿真和/或降低仿真能耗。右图为典型神经形态众核架构（many-core architecture）示意图，橙色为核心，灰色为路由器和链路。

在此背景下，现代神经形态系统可以被视为分布式微分方程求解器（distributed differential equation solvers），专门设计用于加速大规模神经科学模型的仿真。然而，当前所有神经形态系统都是为脉冲神经网络的仿真而设计的。


# 神经形态架构作为计算神经科学的数值求解器

## 神经形态架构作为计算神经科学的数值求解器

Jakob Jordan 单位：耶鲁大学电气与计算机工程系，美国康涅狄格州纽黑文 单位：伯尔尼大学生理学系，瑞士伯尔尼    Ole Richter 单位：耶鲁大学电气与计算机工程系，美国康涅狄格州纽黑文 单位：丹麦技术大学应用数学与计算机科学系，丹麦灵比    Congyang Li 单位：耶鲁大学电气与计算机工程系，美国康涅狄格州纽黑文    Mihai A. Petrovici 注：共同通讯作者。单位：伯尔尼大学生理学系，瑞士伯尔尼    Rajit Manohar

###### 摘要

神经形态计算（neuromorphic computing）通常与脉冲神经网络（spiking neural networks）紧密相关。然而，计算神经科学和机器学习中出现的另一类"基于速率的模型"（rate-based models）放弃了脉冲交互，转而依赖神经元之间的连续耦合。现有神经形态实现围绕基于脉冲的交互设计，并不适合模拟此类模型。本文将这些模型的分布式仿真视为并行硬件上的消息传递（message-passing）算法。借鉴数值算法和分布式仿真领域的先前研究，我们概述了为非脉冲神经元模型设计高效数字神经形态加速器的步骤。特别地，我们证明在分组交换网络（packet-switched network）中，多比特数据包（multi-bit packets）而非脉冲是最高效的通信策略；相比基础数值积分方法，高阶微分方程求解器在降低计算和通信成本的同时实现了更低的数值误差，但这些优势最终受算术精度限制。利用我们提出的设计原则，我们将现有神经形态架构转换为连续耦合神经元模型（continuously-coupled neuronal models）的分布式数值求解器——一个无脉冲神经形态系统（spikeless neuromorphic system）。我们由此证明，理论考量确实转化为实际优势，即降低能耗和延迟。

## 1 引言

神经形态计算围绕生物启发计算的高效实现展开，大脑是其典型范例。该领域最初专注于利用电子电路的模拟特性来高效实现计算原语[^60] [^14]，现代系统包含数百万个模拟电路[^87] [^4] [^69]。在过去十年中，研究人员还开发了全数字神经形态系统[^25] [^61] [^10]，其动机是更好地适应制造技术的改进，以及对工艺变化和噪声具有更强的鲁棒性[^24]。

生物湿件（biological wetware）过于复杂，无法直接模拟[^77] [^92]。因此研究人员构建抽象——忽略目前认为不重要的生理细节的现象学描述（phenomenological descriptions）。聚焦于计算，学术界已基本同意最有趣的动力学可以在神经元和突触建模层面捕获[^13] [^27]。从其他自然科学获得灵感，这些描述通常以常微分方程（ordinary differential equations, ODE）的形式呈现。所得非线性动力系统通常无法解析求解，研究人员使用数值仿真来研究其行为（Fig. 1）。

Figure 1: 神经形态系统是分布式常微分方程求解器。为了仿真大脑动力学和功能，绝大多数生物复杂性得到抽象，形成稀疏的常微分方程系统，每个神经元和突触只有少量方程。这里 $\bm{x}$ 表示神经元状态，例如膜电位（membrane potential），而 $\bm{\theta}$ 表示参数，例如突触权重（synaptic weights）。神经形态系统用于加速动力学仿真和/或降低仿真能耗。右图为典型神经形态众核架构（many-core architecture）示意图，橙色为核心，灰色为路由器和链路。

在此背景下，现代神经形态系统可以被视为分布式微分方程求解器（distributed differential equation solvers），专门设计用于加速大规模神经科学模型的仿真。然而，当前所有神经形态系统都是为脉冲神经网络的仿真而设计的。

在脉冲神经网络中，脉冲非线性（spiking nonlinearity）及随后的重置引入了显著的时间稀疏性（temporal sparsity）[^56]。通过利用（数字）多路复用通信[^53] [^64]，这种时间稀疏性可被直接利用，能够设计出高效架构，尽管生物神经元具有高扇出（high fan-out）[^96]。因此，所得系统非常适合定义在稀疏二进制事件上的算法，例如仓鸮启发的方向听觉[^97]（基于 Jeffress 模型[^40]）、弱电鱼启发的脉冲波处理[^42] [^18]、图搜索的时间实现[^79] [^1] [^11] [^52] [^49]、二次无约束二进制优化的随机方法[^2] [^63]、基于采样的概率推理[^78] [^47]，以及使用时间编码解决分类问题[^65] [^28]。在神经形态系统上执行这些算法，相比通用机器可产生显著的效率提升[^11]。然而，脉冲神经形态系统的特定实现约束给设计带来了挑战，导致缺乏高性能和可扩展的算法[^11] [^88] [^46] [^67]。

这种关于神经元计算的观点及其实现依赖于一个特定的抽象：脉冲被表示为单个时刻的二进制事件（binary events），没有空间或时间延伸。然而，计算神经科学中的许多方法避免这种抽象，转而使用具有连续耦合（continuous coupling）的非线性微分方程系统。这包括开创性的脉冲神经元模型[^39] [^21] [^68]，也包括专注于捕获复合活动的现代方法[^105] [^50] [^86] [^85] [^91] [^62] [^32] [^48] [^20] [^16] [^108]，这些方法在机器学习中也有探索[^7] [^103] [^30] [^37] [^109] [^29]。后一类模型在解决常见信号处理任务方面的显著成功可能促使其在现有脉冲硬件中模拟。

一个显而易见的第一步是简单地将脉冲非线性替换为连续非线性，并且为了保留通过二进制事件的通信范式，实现增量数据流（delta dataflow）的变体[^59]，也称为变化触发编码（send-on-delta）或 Σ-Δ 编码（sigma-delta coding）[^70]，即用事件来表示变化。这自然假设与数字通信假设一致的值量化。如果大多数时间没有变化发生，即当系统组件的速度（混合信号系统中的 ADC 速率；数字系统中的时间步长倒数）远快于模型的相关时间尺度时，这种通信方式确实是一个好选择。这种时间尺度差异与变化触发编码的结合导致了时间稀疏通信（Fig. 2）。

Figure 2: 对于小时间步长，连续模型的交互可以简化为二进制事件。神经元模型，例如神经元群体模型，被表述为具有连续交互的 ODE 系统。在数字实现中减小观察时间尺度允许使用二进制事件进行通信。

然而，为了保持高精度，时间步长需要极小，导致运行时间很长。加速求解时间的一种方法是在保持应用需求定义的误差范围内的同时增加积分步长。然而，在这种情况下，仅传递二进制变化不再足够——因为单个步骤中可能跨越多个量化层级，我们必须传递分辨率高于简单一比特的值。

接下来，我们为专门加速连续耦合模型的神经形态系统开发设计原则。首先，我们证明多比特数据包是分组交换网络中最高效的通信策略。其次，我们展示高阶 ODE 求解器在降低计算和通信成本的同时实现了更低的数值误差，但这些优势最终受到算术精度的限制。最后，利用我们提出的设计原则，我们将现有神经形态架构转换为连续耦合模型的分布式 ODE 求解器，并获得布局前能耗和延迟估算。

## 2 脉冲（仅）是传递二进制事件的好选择

接下来，我们从具有片上网络（network on chip）和时间同步以确保确定性执行的现代数字神经形态众核架构出发[^61] [^10] [^52]。连续耦合 ODE 系统中不同变量之间的交互需要传递多比特值。我们可以将针对该问题的提议解决方案分为两类，这取决于它们相对于资源的扩展方式。由于我们感兴趣的是从一个神经元向另一个神经元传递值，我们仅考虑相对于时间槽（time bins）数量的扩展，并忽略使用跨多个神经元的"空间"编码的代码，包括秩序编码（rank-order coding）[^101]和组神经元（group neurons）[^54]（详见附录 A）。

由于时间同步，核心在共同的时间参考框架上达成一致，时间槽中脉冲的存在或缺失允许传递 $1$ b 信息。因此，线性脉冲编码（linear spiking codes）可以在 $T$ 个时间槽中编码 $T+1$ 个值，所需资源与不同值的数量成正比（Fig. 3）。

Figure 3: 多比特数据包是传递非二进制值最高效的手段。(a) 不同脉冲编码的示例。$N$ 表示神经元数量，$T$ 表示时间槽数量。这里 $N=3,T=7$。右侧数字表示编码值。(b) 作为不同编码方案在群体大小 $N=1$ 时所需时间槽数量与值数量的函数关系。

这种方法的例子包括速率编码（rate codes），传输与编码值成正比的脉冲数量[^84] [^98] [^35] [^5] [^106]；延迟编码（time-to-first-spike codes）或首脉冲时间编码（latency codes），使用从某个全局参考时间的延迟来编码值[^83] [^74] [^22] [^95]；以及利用脉冲间隔的编码[^34]。使用此类线性编码加速网络推理的尝试[^5]无法消除这种基本扩展属性，任何改进都可以追溯到使用更强的量化和量化感知训练[^104]。请注意，我们不考虑随机编码，如泊松速率编码，因为如果不在极端量化设置中操作，它们的性能明显差于线性编码[^101] [^58]。

相反，组合式脉冲编码（combinatorial spiking codes）在资源方面具有更有利的扩展性。例如，相位编码（phase-based codes）[^44] [^107]实现二进制表示的位串行通信，因此可以在 $T$ 个时间槽中编码 $2^{T}$ 个值，实现对数扩展（Fig. 3）。

在工程系统中，我们能否进一步改进组合式脉冲编码？在分组交换通信策略中，例如常用的地址事件表示（address-event representation, AER）[^57]，数据包通常包含 $16$ b- $32$ b 路由信息（"包头"，header）[^26] [^99]。在这些系统中，添加 $B$ 比特的小"有效载荷"（payload）会产生可忽略的额外成本。因此，这允许我们在 $T$ 个时间槽中传递 $2^{BT}$ 个值。与相位编码相比，这自然导致所需资源减少，减少量与有效载荷大小成反比（Fig. 3）。这些理论优势可以直接转化为实际优势——最近的一项研究发现使用多比特数据包，每秒突触操作减少了五倍[^43]。

到目前为止，我们专注于所需的时间槽数量，即与传输多比特值相关的延迟和静态能耗成本。考虑动态能耗成本，基于速率的编码仍然是最差选择。首先，突触操作，即将值与突触权重相乘，变得更加昂贵，因为它涉及重复加法，而不是单次高效乘法[^19] [^11]。其次，基于速率的编码需要产生和路由编码单个值的多个事件[^66]。相反，延迟编码在动态能耗方面最为高效，因为无论传递的值如何，它们最多需要一个事件。最后，多比特数据包相对于相位编码仍然是一种改进，因为由于减少了控制开销，联合路由多个比特通常比单独路由更便宜。由于相位编码/多比特数据包的动态能耗成本相对于需要传递的值数量呈对数扩展，而延迟编码的延迟和静态能耗成本呈线性扩展，因此前者对于在严重量化之外的应用场景仍然可能是最佳选择。

## 3 高阶求解器增加时间稀疏性

前一节关注如何在神经元之间传递多比特值；此外，我们需要决定传递的频率。在脉冲系统中这个问题很容易回答：必要的通信频率由脉冲频率决定。虽然连续模型表面上需要连续通信，但数值方法可以在有限时间网格上创建具有已知误差界限的近似解。在此，我们将神经形态系统视为分布式微分方程求解器的实现。特别是，当前的基于脉冲的数字神经形态硬件对应于使用定点运算（fixed-point arithmetic）[^89] [^6] [^55] [^23] [^72] [^81]实现的前向欧拉求解器（forward Euler solver）[^33]。然而，这不一定是最佳选择。数值方法文献中众所周知，如果保持执行的计算数量不变，更复杂的算法可以实现更高的精度。相反，这对于设计高效系统很重要，它们可以在执行更少计算的同时实现等效精度。然而，这些方法在神经形态系统设计中迄今受到很少关注。

不同的求解器按其阶数（order）分类。阶数描述全局积分误差（global integration error）如何随步长（step size）$h$ 扩展：阶数为 $p$ 的求解器具有全局误差 $\epsilon\sim\mathcal{O}(h^{p})$[^33]。例如，给定微分方程 $\dot{x}=f(t,x(t))$，阶数为 $p=1$ 的前向欧拉方法使用以下更新规则将时间推进 $h$：

$$
\displaystyle k_{0}=
$$

$$
\displaystyle f(t,x(t))
$$

$$
\displaystyle x(t+h)=
$$

$$
\displaystyle x(t)+hk_{0}\;.
$$

另一方面，Ralston 方法（$p=2$）使用以下更新规则[^80]：

$$
\displaystyle k_{0}=
$$

$$
\displaystyle f(t,x(t))
$$

$$
\displaystyle k_{1}=
$$

$$
\displaystyle f(t+\frac{2}{3}h,x(t)+\frac{2}{3}hk_{0})
$$

$$
\displaystyle x(t+h)=
$$

$$
\displaystyle x(t)+h\left(\frac{1}{4}k_{0}+\frac{3}{4}k_{1}\right)\;.
$$

注意，为了达到阶数 $p=2$，需要对 $f$ 进行两次求值（函数求值，function evaluation），用 $k_{i}$ 表示：一次在时间 $t$，另一次在时间 $t+2/3h$。一般来说，这种"龙格-库塔"（Runge-Kutta）方法需要在中间时间点进行额外的函数求值以达到更高阶数。这些中间求值（intermediate evaluations）通常被称为求解器的"级"（stages），因此这些方法也被称为"多级方法"（multistage methods）。

为了比较不同阶数的不同求解器，我们不固定步长，而是固定容许误差 $\epsilon$。对于给定的容许误差和求解器阶数，步长按以下方式扩展：

$$
\displaystyle h(\epsilon,p)\sim\epsilon^{\frac{1}{p}}\;,
$$

即高阶求解器可以采用比低阶求解器更大的时间步长。在微分方程右端项（$f$）的计算显著比求解器的其他操作更昂贵的假设下，我们可以将函数求值次数 $n_{f}$ 作为求解器阶数 $p$ 和容许误差 $\epsilon$ 的函数的扩展表示为（附录 B.3）：

$$
\displaystyle n_{f}(\epsilon,p)\sim pT\epsilon^{-\frac{1}{p}}\;,
$$

其中 $T$ 是积分时间。该函数在 $p=-\log(\epsilon)$ 处有唯一最小值（附录 B.4）。例如，如果 $\epsilon=10^{-4}$，九阶求解器将最小化函数求值次数。因此，对于 $\epsilon=10^{-4}$ 和 $p<9$，增加求解器阶数会减少函数求值总次数，从而降低计算成本。

我们在一个简单的玩具"网络"中研究这种扩展，该网络由两个连续的神经元组成，建模为无非线性的低通滤波器，可以解析求解（附录 B.1）。对于阶数为一到三的求解器（附录 B.2），结果与我们的理论预测相符（Fig. 4）。

Figure 4: 高阶求解器在固定误差下需要更少的函数求值。(a) 玩具网络中神经元的轨迹（上）和相对于真实值的误差（下）。真实值（黑色），前向欧拉（$p=1$，蓝色），Ralston（$p=3$，绿色）。实心圆是整数时间步长处的状态（$h$ 的整数倍），小叉表示中间求值。这里 $\tau=0.5$，$h_{p=1}=0.03$，$h_{p=3}=0.2$。(b) 精度-工作量图。注意这里"精度"指的是积分方法的准确度，而非算术类型的精度。虚线对应不同求解器阶数的公式 4。

考虑上面的例子，对于相对于解析解 $10^{-4}$ 的容许误差，三阶求解器所需的函数求值次数比一阶求解器少两个数量级以上。由于每次函数求值都需要在耦合神经元之间交换信息，这同时降低了通信频率。

为了将此置于透视中，我们可以将示例中的参数 $\tau$ 解释为膜时间常数（membrane time constant），并考虑不同方法在匹配误差时的"事件频率"。对于 $\tau=0.5$ ms，膜时间常数 $\tau=0.5$ ms 时约 $10^{-4}$ 的数值误差需要一阶方法使用时间步长 $h=0.0005$ ms。由于每个状态都需要传递，这导致惊人的事件频率（$\frac{1}{h}$）为 $2$ MHz。三阶方法可以用显著更大的时间步长（$h=0.1$ ms）实现可比的数值精度。即使考虑到必要的中间级通信，这也导致 $30$ kHz 的事件频率——减少超过 $60$ 倍。

请注意，上述结果没有考虑高阶求解器增加的硬件成本，例如存储右端项（$f$）中间求值所需的额外内存以及将神经元状态加载到寄存器的相关增加成本。我们将在第 4 节中考虑这些成本。

## 4 高阶求解器在有限精度下减少所需计算并最小化误差

我们之前的结果忽略了数字表示中有限位宽（bit width）产生的算术误差（arithmetic error）。在有限精度（finite precision）下，状态变量的更新会引入算术误差，例如在前向欧拉中，该误差来自将微分方程右端项的缩放版本加到当前状态：

$$
\displaystyle x(t+h)=x(t)+hf(t)\;.
$$

在长度为 $T$ 的仿真过程中，此操作执行 $\frac{T}{h}$ 次，因此状态累积 $\mathcal{O}(1/h)$ 的全局舍入误差（global rounding error），该误差随步长减小而增加[^41] [^12]。这种扩展与积分误差的扩展相反，后者随步长减小而减小。因此，这两个贡献在某个值处平衡，即对于特定阶数，存在最小化两种误差之和的最优步长。

我们假设这些误差以某些比例因子 $a$ 和 $b$ 线性组合：

$$
\displaystyle\epsilon(h,p)=
$$

$$
\displaystyle a\epsilon_{\text{order}}(h,p)+b\epsilon_{\text{precision}}(h)
$$

$$
\displaystyle=
$$

$$
\displaystyle aTh^{p}+\frac{bT}{h}\;.
$$

该函数相对于 $h$ 的最小值在（附录 B.5）：

$$
\displaystyle h_{\text{min}}(p)=\left(\frac{c}{p}\right)^{\frac{1}{p+1}}\;,
$$

其中我们引入了 $c:=\frac{b}{a}$。此外，$h_{\text{min}}(p)$ 是单调递增函数当（附录 B.6）：

$$
\displaystyle c<pe^{-\frac{1}{p}-1}\;.
$$

由于公式 9 的右端项对于 $\;\forall p\geq 1$ 是 $p$ 的单调递增函数，我们代入 $p=1$ 并得出结论，当

$$
\displaystyle c<e^{-2}\approx 0.135\;,
$$

增加积分方法的阶数会增加最优步长。换句话说，在这种情况下，平衡舍入误差和积分误差贡献所需的计算量对于高阶方法更低。我们还可以证明在最优步长处的误差对于高阶方法更低（附录 B.7）。

虽然 $a$ 取决于 ODE 系统和求解器阶数的属性（例如，前向欧拉的二阶导数），但 $b$ 由所选精度和预期值范围决定。粗略地说，如果状态变量为 $\mathcal{O}(1)$ 量级，它对应于所谓的"机器精度"（machine epsilon），即 $1$ 之后的下一个可表示浮点值。我们将第 3 节玩具仿真的精度降低到单精度浮点数（single-precision floating point）。如预期的那样，我们观察到两种质量不同的情况：对于小步长，误差由舍入误差主导；对于大步长，由积分误差主导（Fig. 5）。最后，我们通过将公式 6 拟合到数值结果来估计系数 $a,b$。我们得到 $a\approx 1,b\approx 10^{-9}$，即 $c\ll 0.135$，这表明在没有严重量化的情况下，高阶方法在减少所需计算量的同时最小化数值误差。

Figure 5: 高阶求解器在固定精度下实现更低的最小误差。(a) 全局误差作为步长的函数。虚线表示求解器阶数预期的误差随步长的扩展。虚线表示算术类型（单精度浮点数，FP32）预期的误差扩展。(b) 有限算术精度下函数求值次数作为全局误差的函数（比较 Fig. 4）。虚线对应不同求解器阶数的公式 4。

## 5 NeuroScale 案例研究

为了说明我们理论结果的实际影响，我们在最近的数字神经形态架构[^52] [^51]中实现了多比特数据包和高阶求解器的神经元动力学传播，并仿真连续耦合模型。NeuroScale 由二维核心阵列组成，通过具有确定性维度顺序路由的分组交换片上网格网络连接。每个核心都有本地内存来存储神经元状态和突触权重，以及用于相应计算的电路。与其他数字神经形态系统类似，突触累积是事件驱动的，而神经元状态，即膜电位，使用类似前向欧拉的求解器在规则时间网格上传播。确定性通过核心之间的成对时间步级同步来确保。

每个局部状态可能受到远程存储状态的影响。因此，计算每个神经元微分方程的右端项 $f_{i}(t,\bm{x})$ 需要核心之间的通信。例如，对于一阶（前向欧拉）求解器，在每个时间步长，神经元首先需要将其状态传递给所有其具有目标的其他核心。然后我们可以计算每个神经元的第一级（也是唯一一级）并相应地更新其局部状态，之后我们继续进行下一个时间步长。高阶求解器需要中间求值（$k_{i}$），类似地需要在计算每一级之前进行通信。为了在不改变现有通信协议的情况下实现具有多级的高阶求解器，我们重新解释原始实现的（整数）步骤如下：对于阶数为 $p$ 的求解器，步骤 $i\!\!\mod p=0$ 处的神经元状态对应于时间步长 $i/p$ 处的神经元状态，而其他步骤用于中间级的计算和相应的中间状态。例如，对于 Ralston 方法（二阶求解器，见公式 2），步骤 $i=0,2,4$ 对应于时间 $t=0,1,2$ 处的神经元状态并用于计算第一级（$k_{0}$），而步骤 $i=1,3,5$ 计算第二级（$k_{1}$）并传播神经元状态。由于后续级可能依赖于先前级的线性组合，我们随级数线性增加神经元状态的内存。

我们使用混合精度（mixed-precision）定点运算，神经元状态使用更高精度（Q $8.24$），通信和计算使用较低精度（Q $4.18$），采用"就近舍入，偶数优先"（round to nearest, ties to even）。我们相应地调整数据包格式以包含额外的有效载荷比特。我们比较了阶数为一（前向欧拉；RK1）、二（Ralston；RK2）和三（Ralston；RK3）的龙格-库塔方法，仿真了具有 ReLU 非线性的泄漏积分器（leaky-integrator）神经元递归网络，使用随机稀疏连接矩阵并采用 Kaiming 初始化[^38]（附录 B.8）。真实轨迹从 SciPy 的"DOP853"求解器获得，其中 $rtol=atol=10^{-12}$[^102]。最后，我们通过综合设计的后端标注仿真（back-annotated simulations）[^93] [^94]获得延迟和能耗估算。

从后端标注仿真获得的轨迹与使用相应求解器的标准顺序实现的定制行为仿真器在比特级别完全相同（Fig. 6a）。

Figure 6: 神经形态系统的后端标注仿真证实了高阶方法的实际优势。(a) 仿真网络中神经元的轨迹。黑色：真实值，符号分别对应行为仿真和 NeuroScale 仿真。仅显示每五十个状态。(b) 全局误差随步长的扩展。虚线表示求解器阶数预期的扩展。(c) 精度-工作量图。对于行为仿真，工作量通过函数求值次数衡量。注意对于每个求解器，每条曲线都归一化到相应 RK1 在最大仿真步长处的值。

对于误差随时间步长的扩展，我们观察到与有限精度玩具示例（第 4 节）类似的结果：减小步长对于高阶方法误差减小得更快，但在某个点，有限精度导致的算术误差开始占主导（Fig. 6b）。（归一化的）延迟遵循与（归一化的）函数求值次数相同的趋势（Fig. 6c）。这可能并不完全令人惊讶：由于不同时间点状态之间的顺序依赖性，更大（更小）数量的函数求值直接线性转化为更长（更短）的可用硬件资源使用，并且系统中的并行性，即同时传播多个状态一步，不会改变这种扩展。对于（归一化的）能耗，高阶求解器所需的更宽内存导致偏移而不改变先前观察到的行为。这些结果共同证明，我们的理论考量直接转化为实际优势。

## 6 结论

#### 总结

我们提出将神经形态系统视为分布式 ODE 求解器。通过这一视角，我们严格研究了复杂性与效率之间的权衡，并将我们的发现转化为针对具有连续交互的模型量身定制的特定设计原则。首先，我们论证了多比特数据包是分组交换网络中最高效的选择；事实上一些最近的神经形态系统已经在向这个方向演进[^72]。其次，我们强调了众所周知的数值方法如何为计算和通信提供显著的减少。最后，我们提供了概念验证实现并获得了支持我们理论论证的经验测量。

#### 精度很重要

高阶方法仅在足够小的误差容限下比低阶方法更高效（Fig. 4）。从这一观察中，问题出现了：小数值误差是否足够必要以证明相应的实现成本是合理的。为了解决这个问题，让我们区分神经形态硬件的两种不同使用场景：(i) 现象学模型的仿真和 (ii) 类机器学习应用。

在第一种情况下，人们旨在使用仿真探索数学模型的属性。小数值误差确保仿真轨迹准确反映数学模型的属性，而不是特定数值实现的属性。相反，大数值误差容易导致违反 ODE 系统的基本属性，如轨迹唯一性[^15] [^73]，或者更糟的是，可能默默导致结果的误解[^75]。

对于第二种情况，可能很容易论证只要任务被成功学习，即某个目标函数被最大化，数值误差就是无关紧要的，从而得出结论：更简单的积分方法是足够的甚至更优的。这种态度忽视了能够在理论和实现之间转移期望和见解的实际好处，特别是为了在整个开发周期中追踪和分离算法故障和实现错误。此外，小数值误差增加了从涉及学习的仿真中获得的参数的可移植性。随着学习算法性能的提高，模型参数过拟合到特定（实现错误）的风险也增加[^31]。虽然小数值误差无法防止这种影响，但可以帮助缓解它。最后，大数值误差可能对学习收敛有害[^71] [^76] [^9]。我们注意到某些优化，例如由 Σ-Δ 编码/变化触发编码引入的额外量化[^8] [^70]，会引入需要测量和控制的额外数值误差。

更广泛地说，当创建人工系统时，我们有机会以允许我们可靠地对其进行推理的方式设计它。实现这一目标的一种方法是通过抽象。小数值误差将建模层与实现细节隔离，允许在制造和部署之前进行可靠的抽象。

#### 对脉冲神经形态硬件设计的影响

在此我们专注于连续耦合的 ODE 系统，并论证高阶求解器降低了通信频率，从而减少了延迟和能耗。相反，在脉冲神经网络中，通信频率不是由积分步长决定的，而是由阈值穿越决定的，即它是模型的属性，而不是其数值解的属性。对于可以闭式求解的模型[^82]，甚至可以完全放弃数值积分，直接实现离散事件仿真[^100] [^28] [^17]。对于非线性阈下动力学的积分，脉冲实现也将享受高阶求解器减少必要计算量的好处。然而，与这种减少相关的更大步长带来了新的挑战，需要插值和求根方法以避免将脉冲时间限制在粗糙的时间网格上[^36]并避免错过阈值穿越[^45]。确定高阶求解器的节省是否超过这些（必要的）复杂性所带来的成本，对于构建更高效的脉冲神经形态硬件至关重要。
#### 展望

连续耦合模型的仿真需要新的神经形态架构，充分考虑它们与脉冲模型的差异。由此产生的系统将非常适合具有连续交互的时间算法，从而补充为稀疏二进制事件定义的算法而定制的脉冲神经形态系统。即使采用了本文讨论的必要变化，最终的实现仍将受益于先前的设计。它们的通信模式——需要路由到整个系统特定部分的小数据包——与现有的神经形态原理密切相关，特别适合异步数字实现。

本文讨论了通信什么以及通信频率，下一步是考虑何时通信。我们假设整个系统使用固定的步长，这要求在空间和时间上都选择最坏的情况。自适应步长可以通过在各自的最优时间网格上传播每个神经元来避免相应的不必要的高计算和通信负载。此外，它们允许在线误差控制。自适应步长带来了新的挑战，因为输入的状态在神经元更新时不一定可用,需要例如插值技术。然而，由此产生的连续模型实现将表现出显著的时间稀疏性，这一特性经常被——但却是错误地——唯一归因于脉冲神经网络。

#### 致谢

我们感谢欧盟根据资助协议 #101147319（EBRAINS 2.0）、瑞士国家科学基金会（资助编号 233569）以及美国国家科学基金会（NSF 奖项编号 2449506）提供的资助。我们特别感谢 Manfred Stärk 基金会的持续支持。我们感谢 Karthi Srinivasan 在电路综合方面提供的全天候支持。

## 参考文献

## 附录 A 脉冲编码

不同编码方式可编码的值的数量为

- 速率编码/延迟编码: ${(T+1)}^{N}$
- 秩序编码: $N!$（假设 $T\geq N$）
- 相位编码: $2^{TN}$

其中 $T$ 表示时间槽数量，$N$ 表示神经元数量。

在 $N$ 个神经元和 $T$ 个时间槽上信息量最少的分布是均匀分布，其熵为

$$
\displaystyle S=
$$

$$
\displaystyle-\sum_{i}p_{i}\log_{2}p_{i}
$$

$$
\displaystyle=
$$

$$
\displaystyle-\sum_{i}\frac{1}{2^{NT}}\log_{2}\frac{1}{2^{NT}}
$$

$$
\displaystyle=
$$

$$
\displaystyle NT\;.
$$

将其与相位编码的码率（$NT$）进行比较表明，只有相位编码能最优地利用可用资源[^90]。其他编码较低的码率源于冗余表示（速率编码和秩序编码）以及未使用的符号（延迟编码）。

如果我们允许 $B$ 比特的有效载荷，可以编码 $2^{BTN}$ 个不同的值。对于单个神经元，即 $N=1$，通信 $v$ 个不同值所需的时间槽数量为

- 速率编码/延迟编码: $v-1$
- 相位编码: $\log_{2}v$
- 多比特: $\frac{\log_{2}v}{B}$（$B$ 比特有效载荷）

## 附录 B 方法

### B.1 玩具模型

我们假设两个泄漏积分器具有线性前馈耦合

$$
\displaystyle\tau\frac{d}{dt}x_{0}(t)=
$$

$$
\displaystyle-x_{0}(t)+c
$$

$$
\displaystyle\tau\frac{d}{dt}x_{1}(t)=
$$

$$
\displaystyle-x_{1}(t)+x_{0}(t)\;,
$$

其精确解为

$$
\displaystyle x_{0}(t)=
$$

$$
\displaystyle c\left(1-e^{-\frac{t}{\tau}}\right)
$$

$$
\displaystyle x_{1}(t)=
$$

$$
\displaystyle c\left(1-e^{-\frac{t}{\tau}}\right)-t\frac{c}{\tau}e^{-\frac{t}{\tau}}\;.
$$

### B.2 数值求解器

RK1（前向欧拉）

$$
\displaystyle k_{0}=
$$

$$
\displaystyle f(t,x(t))
$$

$$
\displaystyle x(t+h)=
$$

$$
\displaystyle x(t)+hk_{0}
$$

RK2（Ralston）[^80]

$$
\displaystyle k_{0}=
$$

$$
\displaystyle f(t,x(t))
$$

$$
\displaystyle k_{1}=
$$

$$
\displaystyle f(t+\frac{2}{3}h,x(t)+\frac{2}{3}hk_{0})
$$

$$
\displaystyle x(t+h)=
$$

$$
\displaystyle x(t)+h\left(\frac{1}{4}k_{0}+\frac{3}{4}k_{1}\right)
$$

RK3（Ralston）[^80]

$$
\displaystyle k_{0}=
$$

$$
\displaystyle f(t,x(t))
$$

$$
\displaystyle k_{1}=
$$

$$
\displaystyle f(t+\frac{1}{2}h,x(t)+\frac{1}{2}hk_{0})
$$

$$
\displaystyle k_{2}=
$$

$$
\displaystyle f(t+\frac{3}{4}h,x(t)+\frac{3}{4}hk_{1})
$$

$$
\displaystyle x(t+h)=
$$

$$
\displaystyle x(t)+h\left(\frac{2}{9}k_{0}+\frac{1}{3}k_{1}+\frac{4}{9}k_{2}\right)
$$

### B.3 函数求值次数

$$
\displaystyle n_{f}(\epsilon,p)=
$$

$$
\displaystyle s\frac{T}{h(\epsilon,p)}
$$

$$
\displaystyle\sim
$$

$$
\displaystyle pT\epsilon^{-\frac{1}{p}}\;,
$$

从技术上讲，第一项与级数 $s$ 成正比，而不是求解器阶数 $p$。然而 $s$ 几乎与 $p$ 成正比[^33]。

### B.4 给定误差容限的最优阶数

$$
\displaystyle 0=\frac{\partial}{\partial p}\left(pT\epsilon^{-\frac{1}{p}}\right)=
$$

$$
\displaystyle T\epsilon^{-\frac{1}{p}}+pT\epsilon^{-\frac{1}{p}}\log(\epsilon)\frac{1}{p^{2}}
$$

$$
\displaystyle 0=
$$

$$
\displaystyle 1+\log(\epsilon)\frac{1}{p}
$$

$$
\displaystyle\Rightarrow p=
$$

$$
\displaystyle-\log(\epsilon)
$$

### B.5 有限精度下的最优步长

$$
\displaystyle 0=\frac{\partial}{\partial h}\left(aTh^{p}+\frac{bT}{h}\right)=
$$

$$
\displaystyle aTph^{p-1}-\frac{bT}{h^{2}}
$$

$$
\displaystyle h^{p+1}=
$$

$$
\displaystyle\frac{b}{ap}
$$

$$
\displaystyle\Rightarrow h=
$$

$$
\displaystyle\left(\frac{c}{p}\right)^{\frac{1}{p+1}}
$$

### B.6 高阶方法的更大最优步长

$$
\displaystyle\frac{\partial}{\partial p}\left(\frac{c}{p}\right)^{\frac{1}{p+1}}=
$$

$$
\displaystyle\left(\frac{c}{p}\right)^{\frac{1}{p+1}}\left(-\frac{1}{(p+1)^{2}}\log\frac{c}{p}-\frac{1}{(p+1)p}\right)
$$

$$
\displaystyle=
$$

$$
\displaystyle-\left(\frac{c}{p}\right)^{\frac{1}{p+1}}\frac{1}{(p+1)^{2}p}\left(p\log\frac{c}{p}+(p+1)\right)
$$

$$
\displaystyle\Rightarrow 0>
$$

$$
\displaystyle p\log\frac{c}{p}+(p+1)
$$

$$
\displaystyle\log p-\frac{p+1}{p}>
$$

$$
\displaystyle\log c
$$

$$
\displaystyle pe^{-\frac{1}{p}-1}>c
$$

![Refer to caption](https://arxiv.org/html/2608.28387v1/hmin.png)

图 7：最优步长（左）和最优步长处的误差（右）。黑色实线表示 $c = 10^{-9}$，黑色虚线表示 $c=0.135$。注意 $p$ 只能在整数值处有意义地解释。

### B.7 高阶方法在最优步长处具有更小误差

$$
\displaystyle\frac{\partial}{\partial p}\Big|_{h_{\text{min}}^{(p)}}\left(aTh^{p}+\frac{bT}{h}\right)=
$$

$$
\displaystyle aTh^{p}\log h\Big|_{h_{\text{min}}^{(p)}}
$$

$$
\displaystyle=
$$

$$
\displaystyle aT\left(\frac{c}{p}\right)^{\frac{p}{p+1}}\frac{1}{p+1}\log\left(\frac{c}{p}\right)
$$

$$
\displaystyle\Rightarrow p>
$$

$$
\displaystyle c
$$

### B.8 NeuroScale 模型

每个神经元被建模为带有非线性激活函数的泄漏积分器

$$
\displaystyle\tau_{i}\frac{d}{dt}x_{i}(t)=-x_{i}(t)+\sum_{j}w_{ij}\varphi(x_{j}(t))+b_{i}
$$

其中 $\varphi(x)=\text{ReLU}(x)$。

我们选择 $N=43, T=9.1$，并为每个核分配 $21$ 个神经元。

每个神经元从以下参数组合中随机分配

$$
\displaystyle\{
$$

$$
\displaystyle[\tau=0.36,b=0.00825]
$$

$$
\displaystyle[\tau=0.66,b=0.024]
$$

$$
\displaystyle[\tau=0.96,b=0.01075]
$$

$$
\displaystyle\}
$$

权重根据 PyTorch 的 Kaiming 初始化抽取，扇入等于神经元总数，偏移 $-0.2$ 并缩放 $4.0$，随机下采样至 $25\%$ 密度，并量化为 Q4.12（由于历史原因，量化程度强于仿真中使用的）。

### B.9 NeuroScale 后端标注仿真

控制元件的能耗和延迟通过 Spice 仿真获得，组合逻辑块的能耗和延迟通过 Cadence Genus 获得。我们使用 AMC[^3] 生成存储器，并通过 Spice 仿真获得读写操作的能耗和延迟。

[^1]: Aimone, J. B., Parekh, O., Phillips, C. A., Pinar, A., Severa, W., and Xu, H. (2019). Dynamic programming with spiking neural computing. In Proceedings of the International Conference on Neuromorphic Systems, pages 1–9.

[^2]: Alom, M. Z., Van Essen, B., Moody, A. T., Widemann, D. P., and Taha, T. M. (2017). Quadratic unconstrained binary optimization (QUBO) on neuromorphic computing system. In 2017 International Joint Conference on Neural Networks (IJCNN), pages 3922–3929. IEEE.

[^3]: Ataei, S. and Manohar, R. (2019). AMC: An asynchronous memory compiler. In 2019 25th IEEE International Symposium on Asynchronous Circuits and Systems (ASYNC), pages 1–8. IEEE.

[^4]: Benjamin, B. V., Gao, P., McQuinn, E., Choudhary, S., Chandrasekaran, A. R., Bussat, J.-M., Alvarez-Icaza, R., Arthur, J. V., Merolla, P. A., and Boahen, K. (2014). Neurogrid: A mixed-analog-digital multichip system for large-scale neural simulations. Proceedings of the IEEE, 102(5):699–716.

[^5]: Bu, T., Fang, W., Ding, J., Dai, P., Yu, Z., and Huang, T. (2023). Optimal ANN-SNN conversion for high-accuracy and ultra-low-latency spiking neural networks. arXiv preprint arXiv:2303.04347.

[^6]: Cassidy, A. S., Merolla, P., Arthur, J. V., Esser, S. K., Jackson, B., Alvarez-Icaza, R., Datta, P., Sawada, J., Wong, T. M., Feldman, V., et al. (2013). Cognitive computing building block: A versatile and efficient digital neuron model for neurosynaptic cores. In The 2013 International Joint Conference on Neural Networks (IJCNN), pages 1–10. IEEE.

[^7]: Chen, R. T., Rubanova, Y., Bettencourt, J., and Duvenaud, D. K. (2018). Neural ordinary differential equations. Advances in Neural Information Processing Systems, 31.

[^8]: Cheung, K. and Tang, P. (1993). Sigma-delta modulation neural networks. In IEEE International Conference on Neural Networks, pages 489–493. IEEE.

[^9]: Creswell, R., Shepherd, K. M., Lambert, B., Mirams, G. R., Lei, C. L., Tavener, S., Robinson, M., and Gavaghan, D. J. (2024). Understanding the impact of numerical solvers on inference for differential equation models. Journal of the Royal Society Interface, 21(212):20230369.

[^10]: Davies, M., Srinivasa, N., Lin, T.-H., Chinya, G., Cao, Y., Choday, S. H., Dimou, G., Joshi, P., Imam, N., Jain, S., et al. (2018). Loihi: A neuromorphic manycore processor with on-chip learning. IEEE Micro, 38(1):82–99.

[^11]: Davies, M., Wild, A., Orchard, G., Sandamirskaya, Y., Guerra, G. A. F., Joshi, P., Plank, P., and Risbud, S. R. (2021). Advancing neuromorphic computing with Loihi: A survey of results and outlook. Proceedings of the IEEE, 109(5):911–934.

[^12]: Dawson, A., Düben, P. D., MacLeod, D. A., and Palmer, T. N. (2018). Reliable low precision simulations in land surface models. Climate Dynamics, 51(7):2657–2666.

[^13]: Dayan, P. and Abbott, L. F. (2005). Theoretical neuroscience: computational and mathematical modeling of neural systems. MIT press.

[^14]: Douglas, R., Mahowald, M., and Mead, C. (1995). Neuromorphic analogue VLSI. Annual Review of Neuroscience, 18(1):255–281.

[^15]: Dupont, E., Doucet, A., and Teh, Y. W. (2019). Augmented neural ODEs. Advances in Neural Information Processing Systems, 32.

[^16]: Ellenberger, B., Haider, P., Benitez, F., Jordan, J., Max, K., Jaras, I., Kriener, L., and Petrovici, M. A. (2025). Backpropagation through space, time and the brain. Nature Communications, 17(1):66.

[^17]: Engelken, R. (2023). SparseProp: Efficient event-based simulation and training of sparse recurrent spiking neural networks. Advances in Neural Information Processing Systems, 36:3638–3657.

[^18]: Engelmann, J., Walther, T., Grant, K., Chicca, E., and Gómez-Sena, L. (2016). Modeling latency code processing in the electric sense: from the biological template to its VLSI implementation. Bioinspiration & Biomimetics, 11(5):055007.

[^19]: Ercegovac, M. D. and Lang, T. (2004). Digital arithmetic. Elsevier.

[^20]: Fayyazi, R., Weilbach, C., and Wood, F. (2024). Prospective messaging: Learning in networks with communication delays. arXiv preprint arXiv:2407.05494.

[^21]: FitzHugh, R. (1961). Impulses and physiological states in theoretical models of nerve membrane. Biophysical journal, 1(6):445–466.

[^22]: Frady, E. P., Orchard, G., Florey, D., Imam, N., Liu, R., Mishra, J., Tse, J., Wild, A., Sommer, F. T., and Davies, M. (2020). Neuromorphic nearest neighbor search using Intel's Pohoiki Springs. In Proceedings of the 2020 Annual Neuro-Inspired Computational Elements Workshop, pages 1–10.

[^23]: Frenkel, C., Legat, J.-D., and Bol, D. (2019). MorphIC: A 65-nm 738k-synapse/mm <sup>2</sup> quad-core binary-weight digital neuromorphic processor with stochastic spike-driven online learning. IEEE Transactions on Biomedical Circuits and Systems, 13(5):999–1010.

[^24]: Furber, S. (2024). Digital neuromorphic technology: current and future prospects. National Science Review, 11(5).

[^25]: Furber, S. B., Galluppi, F., Temple, S., and Plana, L. A. (2014). The SpiNNaker project. Proceedings of the IEEE, 102(5):652–665.

[^26]: Furber, S. B., Lester, D. R., Plana, L. A., Garside, J. D., Painkras, E., Temple, S., and Brown, A. D. (2013). Overview of the SpiNNaker system architecture. IEEE Transactions on Computers, 62(12):2454–2467.

[^27]: Gerstner, W., Kistler, W. M., Naud, R., and Paninski, L. (2014). Neuronal dynamics: From single neurons to networks and models of cognition. Cambridge University Press.

[^28]: Göltz, J., Kriener, L., Baumbach, A., Billaudelle, S., Breitwieser, O., Cramer, B., Dold, D., Kungl, A. F., Senn, W., Schemmel, J., et al. (2021). Fast and energy-efficient neuromorphic deep learning with first-spike times. Nature Machine Intelligence, 3(9):823–835.

[^29]: Gu, A. and Dao, T. (2024). Mamba: Linear-time sequence modeling with selective state spaces. In First Conference on Language Modeling.

[^30]: Gu, A., Dao, T., Ermon, S., Rudra, A., and Ré, C. (2020). HiPPO: Recurrent memory with optimal polynomial projections. Advances in Neural Information Processing Systems, 33:1474–1487.

[^31]: Gusak, J., Katrutsa, A., Daulbaev, T., Cichocki, A., and Oseledets, I. (2021). Meta-solver for neural ordinary differential equations. arXiv preprint arXiv:2103.08561.

[^32]: Haider, P., Ellenberger, B., Kriener, L., Jordan, J., Senn, W., and Petrovici, M. A. (2021). Latent Equilibrium: A unified learning theory for arbitrarily fast computation with arbitrarily slow neurons. Advances in Neural Information Processing Systems, 34:17839–17851.

[^33]: Hairer, E., Nørsett, S., and G., W. (1996). Solving ordinary differential equations I. Springer Series in Computational Mathematics. Springer.

[^34]: Han, B. and Roy, K. (2020). Deep spiking neural network: Energy efficiency through time based coding. In European Conference on Computer Vision, pages 388–404. Springer.

[^35]: Han, B., Srinivasan, G., and Roy, K. (2020). RMP-SNN: Residual membrane potential neuron for enabling deeper high-accuracy and low-latency spiking neural network. In Proceedings of the IEEE/CVF Conference on Computer Vision and Pattern Recognition, pages 13558–13567.

[^36]: Hanuschkin, A., Kunkel, S., Helias, M., Morrison, A., and Diesmann, M. (2010). A general and efficient method for incorporating precise spike times in globally time-driven simulations. Frontiers in Neuroinformatics, 4:113.

[^37]: Hasani, R., Lechner, M., Amini, A., Rus, D., and Grosu, R. (2021). Liquid time-constant networks. In Proceedings of the AAAI Conference on Artificial Intelligence, volume 35, pages 7657–7666.

[^38]: He, K., Zhang, X., Ren, S., and Sun, J. (2016). Deep residual learning for image recognition. In Proceedings of the IEEE Conference on Computer Vision and Pattern Recognition, pages 770–778.

[^39]: Hodgkin, A. L. and Katz, B. (1949). The effect of sodium ions on the electrical activity of the giant axon of the squid. The Journal of physiology, 108(1):37.

[^40]: Jeffress, L. A. (1948). A place theory of sound localization. Journal of Comparative and Physiological Psychology, 41(1):35.

[^41]: Kahan, W. (2013). Floating-point tricks to solve boundary-value problems faster. University of California@ Berkeley.

[^42]: Kawasaki, M., Rose, G., and Heiligenberg, W. (1988). Temporal hyperacuity in single neurons of electric fish. Nature, 336(6195):173–176.

[^43]: Khacef, L., Weidel, P., Hogyoku, S., Liu, H., Bräuer, C. A., Koshino, S., Oyakawa, T., Parret, V., Miyatani, Y., Davies, M., et al. (2025). Privacy-preserving fall detection at the edge using Sony IMX636 event-based vision sensor and Intel Loihi 2 neuromorphic processor. arXiv preprint arXiv:2511.22554.

[^44]: Kim, J., Kim, H., Huh, S., Lee, J., and Choi, K. (2018). Deep neural networks with weighted spikes. Neurocomputing, 311:373–386.

[^45]: Krishnan, J., Porta Mana, P., Helias, M., Diesmann, M., and Di Napoli, E. (2018). Perfect detection of spikes in the linear sub-threshold dynamics of point neurons. Frontiers in Neuroinformatics, 11:75.

[^46]: Kudithipudi, D., Schuman, C., Vineyard, C. M., Pandit, T., Merkel, C., Kubendran, R., Aimone, J. B., Orchard, G., Mayr, C., Benosman, R., et al. (2025). Neuromorphic computing at scale. Nature, 637(8047):801–812.

[^47]: Kungl, A. F., Schmitt, S., Klähn, J., Müller, P., Baumbach, A., Dold, D., Kugele, A., Müller, E., Koke, C., Kleider, M., et al. (2019). Accelerated physical emulation of bayesian inference in spiking neural networks. Frontiers in Neuroscience, 13:1201.

[^48]: Laborieux, A. and Zenke, F. (2022). Holomorphic equilibrium propagation computes exact gradients through finite size oscillations. Advances in Neural Information Processing Systems, 35:12950–12963.

[^49]: LaValle, S. M. (2006). Planning algorithms. Cambridge University Press, Cambridge; New York. OCLC: ocm65301992.

[^50]: Lee, D.-H., Zhang, S., Fischer, A., and Bengio, Y. (2015). Difference target propagation. In Machine Learning and Knowledge Discovery in Databases: European Conference, ECML PKDD 2015, Porto, Portugal, September 7-11, 2015, Proceedings, Part I 15, pages 498–515. Springer.

[^51]: Li, C., Gano, K., and Manohar, R. (2026). A full-stack neuromorphic system implementation for development and benchmarking. In DOE/AFOSR Energy Consequences of Information Workshop.

[^52]: Li, C., Imam, N., and Manohar, R. (2025). A deterministic neuromorphic architecture with scalable time synchronization. Nature Communications, 16(1):10329.

[^53]: Liu, S.-C., Delbruck, T., Indiveri, G., Whatley, A., and Douglas, R. (2014). Event-based neuromorphic systems. John Wiley & Sons.

[^54]: Lv, L., Fang, W., Yuan, L., and Tian, Y. (2024). Optimal ANN-SNN conversion with group neurons. In ICASSP 2024-2024 IEEE International Conference on Acoustics, Speech and Signal Processing (ICASSP), pages 6475–6479. IEEE.

[^55]: Ma, D., Shen, J., Gu, Z., Zhang, M., Zhu, X., Xu, X., Xu, Q., Shen, Y., and Pan, G. (2017). Darwin: A neuromorphic hardware co-processor based on spiking neural networks. Journal of Systems Architecture, 77:43–51.

[^56]: Maass, W. (1997). Networks of spiking neurons: The third generation of neural network models. Neural Networks, 10(9):1659–1671.

[^57]: Mahowald, M. A. (1992). VLSI analogs of neuronal visual processing: a synthesis of form and function. PhD thesis, Computer Science Dept., California Institute of Technology, Pasadena, CA, United States of America.

[^58]: Manohar, R. (2015). Comparing stochastic and deterministic computing. IEEE Computer Architecture Letters, 14(2):119–122.

[^59]: Manohar, R. and Chandy, K. (2004). $\delta$ -dataflow networks for event stream processing. In IASTED International Conference on Parallel and Distributed Computing and Systems, volume 256, page 80.

[^60]: Mead, C. (1990). Neuromorphic electronic systems. Proceedings of the IEEE, 78(10):1629–1636.

[^61]: Merolla, P. A., Arthur, J. V., Alvarez-Icaza, R., Cassidy, A. S., Sawada, J., Akopyan, F., Jackson, B. L., Imam, N., Guo, C., Nakamura, Y., et al. (2014). A million spiking-neuron integrated circuit with a scalable communication network and interface. Science, 345(6197):668–673.

[^62]: Meulemans, A., Tristany Farinha, M., García Ordóñez, J., Vilimelis Aceituno, P., Sacramento, J., and Grewe, B. F. (2021). Credit assignment in neural networks through deep feedback control. Advances in Neural Information Processing Systems, 34:4674–4687.

[^63]: Mniszewski, S. M. (2019). Graph partitioning as quadratic unconstrained binary optimization (QUBO) on spiking neuromorphic hardware. In Proceedings of the International Conference on Neuromorphic Systems, pages 1–5.

[^64]: Moradi, S. and Manohar, R. (2018). The impact of on-chip communication on memory technologies for neuromorphic systems. Journal of Physics D: Applied Physics, 52(1):014003.

[^65]: Mostafa, H. (2017). Supervised learning based on temporal coding in spiking neural networks. IEEE Transactions on Neural Networks and Learning Systems, 29(7):3227–3235.

[^66]: Mostafa, H., Pedroni, B. U., Sheik, S., and Cauwenberghs, G. (2017). Fast classification using sparsely active spiking networks. In 2017 IEEE International Symposium on Circuits and Systems (ISCAS), pages 1–4. IEEE.

[^67]: Muir, D. R. and Sheik, S. (2025). The road to commercial success for neuromorphic technologies. Nature Communications, 16(1):3586.

[^68]: Nagumo, J., Arimoto, S., and Yoshizawa, S. (1962). An active pulse transmission line simulating nerve axon. Proceedings of the IRE, 50(10):2061–2070.

[^69]: Neckar, A., Fok, S., Benjamin, B. V., Stewart, T. C., Oza, N. N., Voelker, A. R., Eliasmith, C., Manohar, R., and Boahen, K. (2018). Braindrop: A mixed-signal neuromorphic architecture with a dynamical systems-based programming model. Proceedings of the IEEE, 107(1):144–164.

[^70]: O'Connor, P. and Welling, M. (2016). Sigma-delta quantized networks. arXiv preprint arXiv:1611.02024.

[^71]: Onken, D. and Ruthotto, L. (2020). Discretize-optimize vs. optimize-discretize for time-series regression and continuous normalizing flows. arXiv preprint arXiv:2005.13420.

[^72]: Orchard, G., Frady, E. P., Rubin, D. B. D., Sanborn, S., Shrestha, S. B., Sommer, F. T., and Davies, M. (2021). Efficient neuromorphic signal processing with Loihi 2. In 2021 IEEE Workshop on Signal Processing Systems (SiPS), pages 254–259. IEEE.

[^73]: Ott, K., Katiyar, P., Hennig, P., and Tiemann, M. (2020). ResNet after all? Neural ODEs and their numerical solution. arXiv preprint arXiv:2007.15386.

[^74]: Park, S., Kim, S., Na, B., and Yoon, S. (2020). T2FSNN: deep spiking neural networks with time-to-first-spike coding. In 2020 57th ACM/IEEE Design Automation Conference (DAC), pages 1–6. IEEE.

[^75]: Pauli, R., Weidel, P., Kunkel, S., and Morrison, A. (2018). Reproducing polychronization: a guide to maximizing the reproducibility of spiking network models. Frontiers in Neuroinformatics, 12:46.

[^76]: Peng, H., Wu, K., Wei, Y., Zhao, G., Yang, Y., Liu, Z., Xiong, Y., Yang, Z., Ni, B., Hu, J., et al. (2023). FP8-LM: Training FP8 large language models. arXiv preprint arXiv:2310.18313.

[^77]: Peters, A., Palay, S. L., and Webster, H. d. (1991). The fine structure of the nervous system: neurons and their supporting cells. Oxford University Press, New York, 3rd ed edition.

[^78]: Petrovici, M. A., Bill, J., Bytschok, I., Schemmel, J., and Meier, K. (2016). Stochastic inference with spiking neurons in the high-conductance state. Physical Review E, 94(4):042312.

[^79]: Ponulak, F. and Hopfield, J. J. (2013). Rapid, parallel path planning by propagating wavefronts of spiking neural activity. Frontiers in Computational Neuroscience, 7:98.

[^80]: Ralston, A. (1962). Runge-Kutta methods with minimum error bounds. Mathematics of Computation, 16(80):431–437.

[^81]: Richter, O., Xing, Y., De Marchi, M., Nielsen, C., Katsimpris, M., Cattaneo, R., Ren, Y., Hu, Y., Liu, Q., Sheik, S., et al. (2023). Speck: A smart event-based vision sensor with a low latency 327k neuron convolutional neuronal network processing pipeline. arXiv preprint arXiv:2304.06793.

[^82]: Rotter, S. and Diesmann, M. (1999). Exact digital simulation of time-invariant linear systems with applications to neuronal modeling. Biological Cybernetics, 81(5):381–402.

[^83]: Rueckauer, B. and Liu, S.-C. (2018). Conversion of analog to spiking neural networks using sparse temporal coding. In 2018 IEEE International Symposium on Circuits and Systems (ISCAS), pages 1–5. IEEE.

[^84]: Rueckauer, B., Lungu, I.-A., Hu, Y., and Pfeiffer, M. (2016). Theory and tools for the conversion of analog to spiking convolutional neural networks. arXiv preprint arXiv:1612.04052.

[^85]: Sacramento, J., Ponte Costa, R., Bengio, Y., and Senn, W. (2018). Dendritic cortical microcircuits approximate the backpropagation algorithm. Advances in Neural Information Processing Systems, 31.

[^86]: Scellier, B. and Bengio, Y. (2017). Equilibrium propagation: Bridging the gap between energy-based models and backpropagation. Frontiers in Computational Neuroscience, 11:24.

[^87]: Schemmel, J., Brüderle, D., Grübl, A., Hock, M., Meier, K., and Millner, S. (2010). A wafer-scale neuromorphic hardware system for large-scale neural modeling. In 2010 IEEE International Symposium on Circuits and Systems (ISCAS), pages 1947–1950. IEEE.

[^88]: Schuman, C. D., Kulkarni, S. R., Parsa, M., Mitchell, J. P., Date, P., and Kay, B. (2022). Opportunities for neuromorphic computing algorithms and applications. Nature Computational Science, 2(1):10–19.

[^89]: Seo, J.-s., Brezzo, B., Liu, Y., Parker, B. D., Esser, S. K., Montoye, R. K., Rajendran, B., Tierno, J. A., Chang, L., Modha, D. S., et al. (2011). A 45nm CMOS neuromorphic chip with a scalable architecture for learning in networks of spiking neurons. In 2011 IEEE Custom Integrated Circuits Conference (CICC), pages 1–4. IEEE.

[^90]: Shannon, C. E. (1948). A mathematical theory of communication. The Bell System Technical Journal, 27(3):379–423.

[^91]: Song, Y., Lukasiewicz, T., Xu, Z., and Bogacz, R. (2020). Can the brain do backpropagation? – exact implementation of backpropagation in predictive coding networks. Advances in Neural Information Processing Systems, 33:22566–22579.

[^92]: Squire, L. R. and Kandel, E. R. (2003). Memory: from mind to molecules. Scientific American Library: Henry Holt and Co., New York.

[^93]: Srinivasan, K. and Manohar, R. (2025). Maelstrom: A logic synthesis technique for asynchronous circuits. IEEE Transactions on Computer-Aided Design of Integrated Circuits and Systems.

[^94]: Srinivasan, K. and Manohar, R. (2026). Improved logic synthesis for asynchronous circuits. In 2026 30th International Symposium on Asynchronous Circuits and Systems (ASYNC), pages 19–27. IEEE.

[^95]: Stanojevic, A., Woźniak, S., Bellec, G., Cherubini, G., Pantazi, A., and Gerstner, W. (2024). High-performance deep spiking neural networks with 0.3 spikes per neuron. Nature Communications, 15(1):6793.

[^96]: Stepanyants, A., Martinez, L. M., Ferecskó, A. S., and Kisvárday, Z. F. (2009). The fractions of short-and long-range connections in the visual cortex. Proceedings of the National Academy of Sciences, 106(9):3555–3560.

[^97]: Sullivan, W. and Konishi, M. (1986). Neural map of interaural phase difference in the owl's brainstem. Proceedings of the National Academy of Sciences, 83(21):8400–8404.

[^98]: Tang, P. T. P., Lin, T.-H., and Davies, M. (2017). Sparse coding by spiking neural networks: Convergence theory and computational results. arXiv preprint arXiv:1705.05475.

[^99]: Thakur, C. S., Molin, J. L., Cauwenberghs, G., Indiveri, G., Kumar, K., Qiao, N., Schemmel, J., Wang, R., Chicca, E., Olson Hasler, J., Seo, J.-s., Yu, S., Cao, Y., Van Schaik, A., and Etienne-Cummings, R. (2018). Large-Scale Neuromorphic Spiking Array Processors: A Quest to Mimic the Brain. Frontiers in Neuroscience, 12:891.

[^100]: Thomas, E. (2000). A parallel algorithm for simulation of large neural networks. Journal of Neuroscience Methods, 98(2):123–134.

[^101]: Thorpe, S. and Gautrais, J. (1998). Rank order coding. In Computational Neuroscience: Trends in Research, 1998, pages 113–118. Springer.

[^102]: Virtanen, P., Gommers, R., Oliphant, T. E., Haberland, M., Reddy, T., Cournapeau, D., Burovski, E., Peterson, P., Weckesser, W., Bright, J., et al. (2020). SciPy 1.0: fundamental algorithms for scientific computing in Python. Nature Methods, 17(3):261–272.

[^103]: Voelker, A., Kajić, I., and Eliasmith, C. (2019). Legendre memory units: Continuous-time representation in recurrent neural networks. Advances in Neural Information Processing Systems, 32.

[^104]: Voelker, A. R., Rasmussen, D., and Eliasmith, C. (2020). A spike in performance: Training hybrid-spiking neural networks with quantized activation functions. arXiv preprint arXiv:2002.03553.

[^105]: Xie, X. and Seung, H. S. (2003). Equivalence of backpropagation and contrastive Hebbian learning in a layered network. Neural Computation, 15(2):441–454.

[^106]: Xu, H., Qiu, X., Xu, Y., Elbtity, M. E., Zhou, P., Tian, Y., Zhu, R.-J., Zhang, J., Gu, S., Pan, Y., et al. (2026). Neuromorphic spike-based large language model. National Science Review, 13(4).

[^107]: Zhang, M., Gu, Z., Zheng, N., Ma, D., and Pan, G. (2020). Efficient spiking neural networks with logarithmic temporal coding. IEEE Access, 8:98156–98167.

[^108]: Zucchet, N., Feng, Q., Laborieux, A., Zenke, F., Senn, W., and Sacramento, J. (2025). Teaching signal synchronization in deep neural networks with prospective neurons. arXiv preprint arXiv:2511.14917.

[^109]: Zucchet, N., Meier, R., Schug, S., Mujika, A., and Sacramento, J. (2023). Online learning of long-range dependencies. Advances in Neural Information Processing Systems, 36:10477–10493.
